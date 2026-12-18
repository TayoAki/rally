// End-to-end test: acts like Claude using the Rally MCP. Usage: node scripts/e2e.mjs <api-url>
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { readFileSync } from "node:fs";

const base = process.argv[2] || "http://localhost:8080";
const client = new Client({ name: "rally-e2e", version: "1.0.0" });
await client.connect(new StreamableHTTPClientTransport(new URL(base + "/mcp")));
const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: args });
  const text = r.content?.[0]?.text ?? "";
  if (r.isError) throw new Error(`${name}: ${text}`);
  try { return JSON.parse(text); } catch { return text; }
};

const tools = await client.listTools();
console.log("tools:", tools.tools.map((t) => t.name).join(", "));
const guide = await call("get_publishing_guide");
console.log("guide chars:", guide.length);

const html = readFileSync(new URL("./demo-game.html", import.meta.url), "utf8");
const bad = await call("validate_build", { files: [{ path: "game.html", content: "<p>hi</p>" }] });
console.log("bad build ok?", bad.ok, "|", bad.errors.join(" "));
const good = await call("validate_build", { files: [{ path: "index.html", content: html }] });
console.log("good build ok?", good.ok, "| passed:", good.passed.length, "| warnings:", good.warnings.length);

const sub = await call("submit_game", {
  title: "Star Catcher", description: "Catch falling stars with your basket. Miss three and the round is over.",
  genre: "action", how_to_play: "Move with the mouse, a finger or the arrow keys.", controls: ["keyboard", "mouse", "touch"],
  minutes: 3, made_with: "Claude", developer_name: "Rally E2E", files: [{ path: "index.html", content: html }],
});
console.log("submitted:", sub.published, sub.game_id, sub.status, "| key issued:", !!sub.developer_key);
console.log("preview_url:", sub.preview_url);
console.log("direct_play_url:", sub.direct_play_url);
const key = sub.developer_key;

const upd = await call("update_build", { game_id: sub.game_id, developer_key: key, files: [{ path: "index.html", content: html.replace("Star Catcher</h1>", "Star Catcher</h1><p>v2</p>") }] });
console.log("updated to version:", upd.version);
const mine = await call("list_my_games", { developer_key: key });
console.log("my games:", mine.games.map((g) => `${g.title} (${g.status}, v${g.version})`).join("; "));
try { await call("get_game_stats", { game_id: sub.game_id, developer_key: "rk_wrong" }); } catch (e) { console.log("wrong key rejected:", e.message); }
const listing = await call("request_listing", { game_id: sub.game_id, developer_key: key, note: "E2E test game" });
console.log("listing:", listing.status);
const st = await call("get_game_stats", { game_id: sub.game_id, developer_key: key });
console.log("stats:", JSON.stringify(st));
console.log(JSON.stringify({ game_id: sub.game_id, key }));
await client.close();
