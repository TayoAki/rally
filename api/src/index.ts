import express, { type Request, type Response, type NextFunction } from "express";
import { timingSafeEqual } from "node:crypto";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { migrate } from "./db.js";
import {
  API_URL, SITE_URL, UserError, adminGames, adminOverview, catalog, contact, createExternal, gameDetail, liveGames, markMessage, messages,
  payouts, publicGame, receiveUpload, recordEvent, reviewQueue, setFeatured, setSource, setStatus, versionFile, vote,
} from "./games.js";
import {
  adminCampaigns, adminReport, entrants, joinTournament, mediaKit, promos, purgeOldEntrantEmails, readAsset, recordClick, recordView,
  reportByToken, saveAsset, saveCampaign, setCampaignStatus, tournament,
} from "./campaigns.js";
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
  res.setHeader("Access-Control-Allow-Headers", "content-type, authorization, x-admin-token, mcp-session-id, mcp-protocol-version");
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
const handle = (fn: (req: Request) => Promise<unknown>) => async (req: Request, res: Response) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    if (e instanceof UserError) return res.status(400).json({ error: e.message });
    console.error(e);
    res.status(500).json({ error: "Something went wrong." });
  }
};
app.get("/api/catalog", (_req, res, next) => { res.setHeader("Cache-Control", "public, max-age=30"); next(); }, handle(async () => {
  const [c, p] = await Promise.all([catalog(), promos()]);
  return { ...c, promos: p };
}));
app.get("/api/games", handle(async () => ({ games: await liveGames() })));
app.get("/api/games/:id", async (req, res) => {
  const d = await gameDetail(String(req.params.id));
  if (!d) return res.status(404).json({ error: "Game not found." });
  res.json(d);
});
app.post("/api/games/:id/vote", limit(60, 60_000), express.json({ limit: "2kb" }), handle((req) => vote(String(req.params.id), req.body?.voter, req.body?.value)));
app.post("/api/contact", limit(5, 60_000), express.json({ limit: "16kb" }), handle((req) => contact(req.body ?? {})));
app.post("/api/events", limit(600, 60_000), express.json({ type: () => true, limit: "4kb" }), async (req, res) => {
  try {
    await recordEvent(req.body ?? {});
  } catch (e) {
    console.error("event", e);
  }
  res.status(204).end();
});

/* ---------- direct-sold campaigns ---------- */
app.get("/api/promos", handle(() => promos()));
app.post("/api/promos/:id/view", limit(600, 60_000), express.json({ type: () => true, limit: "1kb" }), async (req, res) => {
  try {
    await recordView(String(req.params.id), String(req.body?.placement ?? ""));
  } catch (e) {
    console.error("view", e);
  }
  res.status(204).end();
});
app.get("/go/:id", limit(120, 60_000), async (req, res) => {
  try {
    const to = await recordClick(String(req.params.id), String(req.query.p ?? ""));
    if (!to) return res.redirect(302, SITE_URL);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "origin");
    res.redirect(302, to);
  } catch {
    res.redirect(302, SITE_URL);
  }
});
app.get("/api/tournaments/:slug", async (req, res) => {
  const t = await tournament(String(req.params.slug), String(req.query.pid ?? "")).catch(() => null);
  if (!t) return res.status(404).json({ error: "Tournament not found." });
  res.json(t);
});
app.post("/api/tournaments/:slug/join", limit(10, 60_000), express.json({ limit: "2kb" }), handle((req) => joinTournament(String(req.params.slug), req.body ?? {})));
app.get("/api/report/:token", async (req, res) => {
  const r = await reportByToken(String(req.params.token)).catch(() => null);
  if (!r) return res.status(404).json({ error: "Report not found." });
  res.setHeader("Cache-Control", "no-store");
  res.json(r);
});
app.get("/api/media-kit", (_req, res, next) => { res.setHeader("Cache-Control", "public, max-age=300"); next(); }, handle(() => mediaKit()));
app.get("/assets/:name", async (req, res) => {
  const a = await readAsset(String(req.params.name)).catch(() => null);
  if (!a) return res.status(404).end();
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.type(a.type).send(Buffer.from(a.body));
});
setInterval(() => purgeOldEntrantEmails().catch((e) => console.error("purge", e)), 6 * 60 * 60 * 1000).unref();

/* ---------- ads ---------- */
const ADSENSE = (process.env.ADSENSE_CLIENT || "").trim(); // ca-pub-XXXXXXXXXXXXXXXX
const ADS_TEST = process.env.ADSENSE_TEST === "on";
app.get("/ads.txt", (_req, res) => {
  const pub = ADSENSE.replace(/^ca-/, "");
  res.type("text/plain").send(pub ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` : "# Ads not configured yet\n");
});
const ADS_HEAD = ADSENSE
  ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" data-ad-frequency-hint="60s"${ADS_TEST ? ' data-adbreak-test="on"' : ""} crossorigin="anonymous"></script>` +
    `<script>window.adsbygoogle=window.adsbygoogle||[];var adBreak=adConfig=function(o){adsbygoogle.push(o);};adConfig({preloadAdBreaks:"on",sound:"on"});window.RALLY_ADS=true;</script>`
  : "";

/* ---------- hosted game files ---------- */
const SDK_TAG = `${ADS_HEAD}<script src="/sdk/rally-sdk.js"></script>`;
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
  if (ADSENSE) {
    res.setHeader("Content-Security-Policy", `frame-ancestors 'self' ${SITE_ORIGIN}; form-action 'none'`);
  } else res.setHeader(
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

/* ---------- admin ---------- */
const ADMIN = process.env.ADMIN_TOKEN || "";
const isAdmin = (req: Request) => {
  const t = String(req.headers["x-admin-token"] || "");
  return !!ADMIN && t.length === ADMIN.length && timingSafeEqual(Buffer.from(t), Buffer.from(ADMIN));
};
const admin = (fn: (req: Request) => Promise<unknown>) => async (req: Request, res: Response) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Unauthorized" });
  return handle(fn)(req, res);
};
app.post("/admin/assets", limit(60, 60_000), express.raw({ type: () => true, limit: "6mb" }), async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Unauthorized" });
  try {
    res.json(await saveAsset(new Uint8Array(req.body as Buffer), API_URL));
  } catch (e) {
    res.status(e instanceof UserError ? 400 : 500).json({ error: e instanceof UserError ? e.message : "Upload failed." });
  }
});
app.use("/admin", limit(300, 60_000), express.json({ limit: "64kb" }));
app.get("/admin/campaigns", admin(async () => ({ campaigns: await adminCampaigns() })));
app.post("/admin/campaigns", admin((req) => saveCampaign(req.body ?? {})));
app.post("/admin/campaigns/:id", admin((req) => saveCampaign(req.body ?? {}, String(req.params.id))));
app.post("/admin/campaigns/:id/status", admin((req) => setCampaignStatus(String(req.params.id), String(req.body?.status ?? ""))));
app.get("/admin/campaigns/:id/report", admin((req) => adminReport(String(req.params.id))));
app.get("/admin/campaigns/:id/entrants", admin((req) => entrants(String(req.params.id))));
app.get("/admin/overview", admin(async () => ({
  ...(await adminOverview()),
  config: { ads: !!ADSENSE, ads_test: ADS_TEST, storage: storageMode, site: SITE_URL, api: API_URL },
})));
app.get("/admin/queue", admin(async () => ({ queue: await reviewQueue() })));
app.get("/admin/games", admin(async () => ({ games: await adminGames() })));
app.post("/admin/games/:id/feature", admin((req) => setFeatured(String(req.params.id), !!req.body?.featured)));
app.post("/admin/games/:id/source", admin((req) => setSource(String(req.params.id), String(req.body?.source ?? ""))));
app.post("/admin/games/:id/:action", admin(async (req) => {
  const map = { approve: "live", reject: "rejected", unlist: "preview", remove: "removed" } as const;
  const status = map[String(req.params.action) as keyof typeof map];
  if (!status) throw new UserError("action must be approve, reject, unlist or remove");
  return setStatus(String(req.params.id), status, String(req.body?.note ?? ""));
}));
app.post("/admin/external", admin((req) => createExternal(req.body ?? {})));
app.get("/admin/messages", admin(async () => ({ messages: await messages() })));
app.post("/admin/messages/:id/handled", admin((req) => markMessage(Number(req.params.id))));
app.get("/admin/payouts", admin((req) => payouts(String(req.query.month || ""), Number(req.query.revenue || 0))));

const port = Number(process.env.PORT || 8080);
migrate()
  .then(() => app.listen(port, "0.0.0.0", () => console.log(`rally-api on :${port} (${storageMode}) site=${SITE_URL} api=${API_URL}`)))
  .catch((e) => {
    console.error("Startup failed", e);
    process.exit(1);
  });
