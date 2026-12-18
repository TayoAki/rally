import express, { type Request, type Response, type NextFunction } from "express";
import { timingSafeEqual } from "node:crypto";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { migrate } from "./db.js";
import {
  API_URL, SITE_URL, UserError, liveGames, publicGame, receiveUpload, recordEvent, reviewQueue, setStatus, stats, versionFile,
} from "./games.js";
import { createRallyMcp } from "./mcp.js";
import { GUIDE, SDK_JS } from "./sdk.js";
import { storageMode } from "./storage.js";
import { contentType } from "./validate.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);

const SITE_ORIGIN = new URL(SITE_URL).origin;
const cors = (res: Response) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type, authorization, mcp-session-id, mcp-protocol-version");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
};
app.use((req, res, next) => {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});

/* ---------- simple per-IP rate limit ---------- */
const hits = new Map<string, { n: number; t: number }>();
const limit = (max: number, windowMs: number) => (req: Request, res: Response, next: NextFunction) => {
  const k = `${req.path.split("/")[1]}:${req.ip}`;
  const now = Date.now();
  const h = hits.get(k);
  if (!h || now - h.t > windowMs) hits.set(k, { n: 1, t: now });
  else if (++h.n > max) return res.status(429).json({ error: "Too many requests. Slow down." });
  next();
};
setInterval(() => hits.clear(), 10 * 60 * 1000).unref();

/* ---------- landing ---------- */
app.get("/", (_req, res) => {
  res.type("html").send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rally Publish API</title><body style="font:16px/1.6 system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 16px;background:#0d1017;color:#f3f5f9">
<h1>Rally Publish</h1><p>Publish HTML5 games on <a style="color:#2ed3b7" href="${SITE_URL}">Rally</a> straight from Claude.</p>
<p><b>MCP server URL:</b> <code>${API_URL}/mcp</code></p>
<p>Claude Code: <code>claude mcp add --transport http rally ${API_URL}/mcp</code></p>
<p>In Claude: Customize → Connectors → Add custom connector → paste the URL above.</p>
<p><a style="color:#2ed3b7" href="/guide">Publishing guide</a> · <a style="color:#2ed3b7" href="/sdk/rally-sdk.js">rally-sdk.js</a></p></body>`);
});
app.get("/health", (_req, res) => res.json({ ok: true, storage: storageMode }));
app.get("/guide", (_req, res) => res.type("text/markdown; charset=utf-8").send(GUIDE(API_URL)));
app.get("/sdk/rally-sdk.js", (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.type("text/javascript; charset=utf-8").send(SDK_JS);
});

/* ---------- MCP (stateless Streamable HTTP) ---------- */
app.post("/mcp", limit(120, 60_000), express.json({ limit: "12mb" }), async (req, res) => {
  const auth = req.headers.authorization;
  const headerKey = auth?.startsWith("Bearer ") ? auth.slice(7).trim() : null;
  const server = createRallyMcp(headerKey);
  try {
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
      transport.close();
      server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (e) {
    console.error("MCP error", e);
    if (!res.headersSent) res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal server error" }, id: null });
  }
});
const notAllowed = (_req: Request, res: Response) =>
  res.status(405).json({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed." }, id: null });
app.get("/mcp", notAllowed);
app.delete("/mcp", notAllowed);

/* ---------- big uploads ---------- */
app.put("/upload/:token", limit(20, 60_000), express.raw({ type: () => true, limit: "60mb" }), async (req, res) => {
  try {
    await receiveUpload(String(req.params.token), new Uint8Array(req.body as Buffer));
    res.json({ ok: true, message: "Upload received. Pass the upload_token to submit_game or update_build." });
  } catch (e) {
    res.status(e instanceof UserError ? 400 : 500).json({ ok: false, error: e instanceof UserError ? e.message : "Upload failed." });
  }
});

/* ---------- public catalog API (used by the Rally site) ---------- */
app.get("/api/games", async (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=30");
  res.json({ games: await liveGames() });
});
app.get("/api/games/:id", async (req, res) => {
  const g = await publicGame(String(req.params.id), true);
  if (!g) return res.status(404).json({ error: "Game not found." });
  const s = await stats(g.id);
  res.json({ game: g, leaderboard: s.top_scores, plays: s.loads });
});
app.post("/api/events", limit(600, 60_000), express.json({ type: () => true, limit: "4kb" }), async (req, res) => {
  try {
    await recordEvent(req.body ?? {});
  } catch (e) {
    console.error("event", e);
  }
  res.status(204).end();
});

/* ---------- hosted game files ---------- */
const SDK_TAG = `<script src="/sdk/rally-sdk.js"></script>`;
app.get(/^\/g\/([a-z0-9]{10})\/(\d+)\/(.*)$/, async (req, res) => {
  const [gameId, n, rest] = [req.params[0], Number(req.params[1]), req.params[2] || "index.html"];
  const path = rest.endsWith("/") || rest === "" ? `${rest}index.html` : rest;
  if (path.split("/").includes("..")) return res.status(400).end();
  const game = await publicGame(gameId, true);
  if (!game || n < 1 || n > game.version) return res.status(404).type("text").send("Game not found.");
  let body = await versionFile(gameId, n, path);
  if (!body) return res.status(404).type("text").send("File not found.");
  const type = contentType(path);
  if (path === "index.html") {
    let html = new TextDecoder().decode(body);
    if (!html.includes("/sdk/rally-sdk.js")) {
      html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => `${m}${SDK_TAG}`) : `${SDK_TAG}${html}`;
    }
    body = new TextEncoder().encode(html);
    res.setHeader("Cache-Control", "no-cache");
  } else {
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  }
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self' data: blob:",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com",
      "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com",
      "img-src 'self' data: blob:",
      "media-src 'self' data: blob:",
      "connect-src 'self' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com",
      "worker-src 'self' blob:",
      `frame-ancestors 'self' ${SITE_ORIGIN}`,
      "form-action 'none'",
    ].join("; "),
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.type(type).send(Buffer.from(body));
});

/* ---------- admin review queue ---------- */
const ADMIN = process.env.ADMIN_TOKEN || "";
const isAdmin = (req: Request) => {
  const t = String(req.headers["x-admin-token"] || "");
  return !!ADMIN && t.length === ADMIN.length && timingSafeEqual(Buffer.from(t), Buffer.from(ADMIN));
};
app.get("/admin/queue", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Unauthorized" });
  res.json({ queue: await reviewQueue() });
});
app.post("/admin/games/:id/:action", express.json(), async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Unauthorized" });
  const map = { approve: "live", reject: "rejected", unlist: "preview", remove: "removed" } as const;
  const status = map[String(req.params.action) as keyof typeof map];
  if (!status) return res.status(400).json({ error: "action must be approve, reject, unlist or remove" });
  try {
    res.json(await setStatus(String(req.params.id), status, String(req.body?.note ?? "")));
  } catch (e) {
    res.status(400).json({ error: e instanceof Error ? e.message : "failed" });
  }
});

const port = Number(process.env.PORT || 8080);
migrate()
  .then(() => app.listen(port, "0.0.0.0", () => console.log(`rally-api on :${port} (${storageMode}) site=${SITE_URL} api=${API_URL}`)))
  .catch((e) => {
    console.error("Startup failed", e);
    process.exit(1);
  });
