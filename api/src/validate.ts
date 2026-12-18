/** Automated checks run on every build before it is stored. Errors block; warnings are reported back. */

export type Files = Map<string, Uint8Array>;

export interface Report {
  ok: boolean;
  errors: string[];
  warnings: string[];
  passed: string[];
  fileCount: number;
  totalBytes: number;
}

export const LIMITS = { totalBytes: 50 * 1024 * 1024, files: 500, fileBytes: 20 * 1024 * 1024 };
const ALLOWED_HOSTS = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com", "unpkg.com", "fonts.googleapis.com", "fonts.gstatic.com"];
const BLOCKED = [/coinhive/i, /cryptonight/i, /coin-?imp/i, /webminepool/i, /\bminero\b/i];
const TEXT_EXT = /\.(html?|js|mjs|css|json|txt|svg|xml)$/i;

/** Normalise paths: forward slashes, no leading ./ or /, strip one shared top folder if index.html sits inside it. */
export function normalise(files: Files): { files: Files; errors: string[] } {
  const errors: string[] = [];
  const out: Files = new Map();
  for (const [raw, data] of files) {
    const p = raw.replace(/\\/g, "/").replace(/^\.?\/+/, "");
    if (!p || p.endsWith("/")) continue;
    if (p.split("/").some((s) => s === ".." || s === "") || p.startsWith("/")) {
      errors.push(`Unsafe path rejected: ${raw}`);
      continue;
    }
    if (/(^|\/)(__MACOSX|\.DS_Store)/.test(p)) continue;
    out.set(p, data);
  }
  if (!out.has("index.html")) {
    const tops = new Set([...out.keys()].map((k) => k.split("/")[0]));
    const [top] = [...tops];
    if (tops.size === 1 && out.has(`${top}/index.html`)) {
      const stripped: Files = new Map();
      for (const [k, v] of out) stripped.set(k.slice(top.length + 1), v);
      return { files: stripped, errors };
    }
  }
  return { files: out, errors };
}

export function validate(input: Files): { report: Report; files: Files } {
  const { files, errors } = normalise(input);
  const warnings: string[] = [];
  const passed: string[] = [];
  let total = 0;
  for (const [, v] of files) total += v.byteLength;

  if (files.size === 0) errors.push("The build has no files.");
  if (files.size > LIMITS.files) errors.push(`Too many files: ${files.size} (limit ${LIMITS.files}).`);
  if (total > LIMITS.totalBytes) errors.push(`Build is ${(total / 1048576).toFixed(1)} MB (limit 50 MB).`);
  for (const [k, v] of files) if (v.byteLength > LIMITS.fileBytes) errors.push(`${k} is over 20 MB.`);

  const index = files.get("index.html");
  if (!index) {
    errors.push("index.html must be at the root of the build.");
  } else {
    passed.push("index.html found at the root");
    const html = new TextDecoder().decode(index);
    if (!/<(script|canvas|body|div)/i.test(html)) errors.push("index.html has no script, canvas or body content.");
    if (/name=["']viewport["']/i.test(html)) passed.push("Mobile viewport meta tag present");
    else warnings.push('No <meta name="viewport"> tag: the game may render tiny on phones.');
    if (/Rally\.(roundEnd|gameplayStart)/.test(html) || [...files].some(([k, v]) => /\.m?js$/.test(k) && /Rally\.(roundEnd|gameplayStart)/.test(new TextDecoder().decode(v)))) {
      passed.push("Rally SDK calls found (scores and XP will work)");
    } else {
      warnings.push("No Rally SDK calls found. Call Rally.roundEnd(score) when a round ends so players earn XP and leaderboards work. The SDK is added automatically.");
    }
  }

  const external = new Set<string>();
  for (const [k, v] of files) {
    if (!TEXT_EXT.test(k)) continue;
    const text = new TextDecoder().decode(v);
    for (const re of BLOCKED) if (re.test(text)) errors.push(`${k} contains a blocked pattern (crypto mining).`);
    for (const m of text.matchAll(/(?:src|href)\s*=\s*["'](https?:)?\/\/([^/"']+)/gi)) {
      if (!ALLOWED_HOSTS.includes(m[2].toLowerCase())) external.add(m[2]);
    }
    if (/\balert\s*\(/.test(text)) warnings.push(`${k} calls alert(), which is blocked inside the Rally player.`);
    if (/document\.cookie/.test(text)) warnings.push(`${k} reads document.cookie; games run sandboxed, so cookies will not persist. Use Rally.save() instead.`);
  }
  if (external.size) {
    warnings.push(`Loads files from hosts that the Rally player blocks: ${[...external].slice(0, 5).join(", ")}. Bundle them into the build, or use cdn.jsdelivr.net, cdnjs.cloudflare.com or unpkg.com.`);
  } else if (index) {
    passed.push("No blocked external hosts");
  }
  if (total <= 5 * 1048576 && files.size) passed.push(`Light build: ${(total / 1024).toFixed(0)} KB`);
  else if (files.size) warnings.push(`Build is ${(total / 1048576).toFixed(1)} MB; under 5 MB loads noticeably faster on phones.`);

  return {
    files,
    report: { ok: errors.length === 0, errors: [...new Set(errors)], warnings: [...new Set(warnings)], passed, fileCount: files.size, totalBytes: total },
  };
}

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
  gif: "image/gif", webp: "image/webp", ico: "image/x-icon", mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav", m4a: "audio/mp4",
  mp4: "video/mp4", webm: "video/webm", wasm: "application/wasm", woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf",
  txt: "text/plain; charset=utf-8", xml: "application/xml", data: "application/octet-stream", bin: "application/octet-stream",
};
export const contentType = (p: string) => TYPES[p.split(".").pop()!.toLowerCase()] || "application/octet-stream";
