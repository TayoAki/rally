// Publishes built games to a Rally API through its MCP server, then lists them as Rally Originals.
// usage: STUDIO_KEY_FILE=... ADMIN_TOKEN=... node publish.mjs <api-url> [slug ...]
// The developer key lives outside the repo (STUDIO_KEY_FILE); game ids are kept in manifest.<host>.json.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { BY_SLUG } from "./plan.mjs";

const here = new URL(".", import.meta.url).pathname;
const api = (process.argv[2] || "").replace(/\/$/, "");
if (!api) throw new Error("usage: node publish.mjs <api-url> [slug ...]");
const keyFile = process.env.STUDIO_KEY_FILE, admin = process.env.ADMIN_TOKEN;
if (!keyFile || !admin) throw new Error("STUDIO_KEY_FILE and ADMIN_TOKEN are required");
const host = new URL(api).hostname.split(".")[0];
const manPath = `${here}manifest.${host}.json`;
const manifest = existsSync(manPath) ? JSON.parse(readFileSync(manPath, "utf8")) : {};
let key = existsSync(keyFile) ? readFileSync(keyFile, "utf8").trim() : null;
const slugs = process.argv.slice(3).length ? process.argv.slice(3) : readdirSync(`${here}dist`).filter((s) => BY_SLUG[s]);

const TEXT = /\.(html|js|json|css|txt|svg)$/i;
function files(dir, base = dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = `${dir}/${n}`;
    if (statSync(p).isDirectory()) return files(p, base);
    const path = p.slice(base.length + 1);
    return TEXT.test(n) ? [{ path, content: readFileSync(p, "utf8") }] : [{ path, content: readFileSync(p).toString("base64"), encoding: "base64" }];
  });
}
const client = new Client({ name: "rally-studio", version: "1.0.0" });
await client.connect(new StreamableHTTPClientTransport(new URL(api + "/mcp")));
async function call(name, args) {
  const r = await client.callTool({ name, arguments: args });
  const text = r.content?.[0]?.text ?? "";
  if (r.isError) throw new Error(`${name}: ${text}`);
  try { return JSON.parse(text); } catch { return text; }
}
async function adminPost(path, body = {}) {
  const r = await fetch(api + path, { method: "POST", headers: { "content-type": "application/json", "x-admin-token": admin }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
}
let done = 0;
for (const slug of slugs) {
  const g = BY_SLUG[slug];
  const details = {
    title: g.title, description: g.desc, genre: g.genre, how_to_play: g.how, controls: g.controls,
    minutes: g.minutes, multiplayer: g.multiplayer, saves: true, made_with: "Rally Studio",
  };
  const f = files(`${here}dist/${slug}`);
  try {
    if (manifest[slug]) {
      await call("update_build", { game_id: manifest[slug], developer_key: key, files: f });
      await call("update_game_details", { game_id: manifest[slug], developer_key: key, ...details });
    } else {
      const r = await call("submit_game", { ...details, files: f, developer_name: "Rally Studio", ...(key ? { developer_key: key } : {}) });
      if (!r.published) throw new Error(JSON.stringify(r.report || r).slice(0, 400));
      if (r.developer_key) { key = r.developer_key; writeFileSync(keyFile, key, { mode: 0o600 }); }
      manifest[slug] = r.game_id;
      writeFileSync(manPath, JSON.stringify(manifest, null, 2));
      await adminPost(`/admin/games/${r.game_id}/source`, { source: "studio" });
      await adminPost(`/admin/games/${r.game_id}/approve`, { note: "Rally Studio" });
    }
    done++;
    console.log("published", slug, manifest[slug]);
  } catch (e) {
    console.log("FAILED", slug, e.message.slice(0, 300));
  }
}
await client.close();
console.log(`${done}/${slugs.length} published to ${api}`);
