import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

/** Object storage: an S3-compatible bucket in production, a local folder when no bucket is configured. */
const bucket = process.env.BUCKET;
const s3 = bucket
  ? new S3Client({
      endpoint: process.env.ENDPOINT,
      region: process.env.REGION || "auto",
      forcePathStyle: process.env.URL_STYLE === "path",
      credentials: {
        accessKeyId: process.env.ACCESS_KEY_ID || "",
        secretAccessKey: process.env.SECRET_ACCESS_KEY || "",
      },
    })
  : null;
const LOCAL = process.env.LOCAL_STORAGE_DIR || "/tmp/rally-storage";

export const storageMode = s3 ? `bucket:${bucket}` : `local:${LOCAL}`;

export async function put(key: string, body: Uint8Array, contentType: string) {
  if (s3) {
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
    return;
  }
  const p = join(LOCAL, key);
  await mkdir(dirname(p), { recursive: true });
  await writeFile(p, body);
}

export async function get(key: string): Promise<Uint8Array | null> {
  try {
    if (s3) {
      const r = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      return r.Body ? await r.Body.transformToByteArray() : null;
    }
    return new Uint8Array(await readFile(join(LOCAL, key)));
  } catch {
    return null;
  }
}
