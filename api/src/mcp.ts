import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {
  API_URL, GENRES, MODES, UserError, createUploadUrl, filesFromInput, filesFromUploadToken, gameStats, listMyGames,
  requestListing, submitGame, updateBuild, updateDetails, type InputFile,
} from "./games.js";
import { GUIDE } from "./sdk.js";
import { validate } from "./validate.js";

const fileSchema = z.object({
  path: z.string().describe("Path inside the build, e.g. index.html or assets/hero.png"),
  content: z.string().describe("File content: plain text for code files, base64 for binary files"),
  encoding: z.enum(["utf8", "base64"]).optional().describe("utf8 (default) or base64"),
});
const filesArg = z.array(fileSchema).max(500).optional().describe("The game's files. index.html must be at the root. Use upload_token instead for builds over ~8 MB.");
const keyArg = z.string().optional().describe("Your Rally developer key (rk_...). Can also be sent as an Authorization: Bearer header.");
const detailsShape = {
  title: z.string().describe("Game title, 2-40 characters"),
  description: z.string().describe("What the game is, 10-600 characters, shown on the game page"),
  genre: z.enum(GENRES).describe("Catalog genre"),
  how_to_play: z.string().optional().describe("Short instructions shown under the game"),
  controls: z.array(z.enum(["keyboard", "mouse", "touch"])).optional().describe("Supported inputs"),
  minutes: z.number().optional().describe("Typical session length in minutes"),
  multiplayer: z.enum(MODES).optional().describe("solo, co-op or versus"),
  saves: z.boolean().optional().describe("Whether the game saves progress"),
  made_with: z.string().optional().describe("Tool or engine, e.g. 'Claude', 'Phaser', 'Godot'"),
};

const ok = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  structuredContent: data as Record<string, unknown>,
});
const fail = (message: string) => ({ content: [{ type: "text" as const, text: message }], isError: true });

async function run(fn: () => Promise<unknown>) {
  try {
    return ok(await fn());
  } catch (e) {
    if (e instanceof UserError) return fail(e.message);
    console.error(e);
    return fail("Rally hit an internal error. Try again in a moment.");
  }
}

async function buildFiles(files?: InputFile[], uploadToken?: string) {
  if (uploadToken) return filesFromUploadToken(uploadToken);
  if (!files?.length) throw new UserError("Send the build as files, or as an upload_token from create_upload_url.");
  return filesFromInput(files);
}

export function createRallyMcp(headerKey: string | null) {
  const server = new McpServer(
    { name: "rally-publish", version: "1.0.0" },
    {
      instructions:
        "Rally Publish lets you put HTML5 games on Rally (a browser game portal). Read get_publishing_guide before building a game for Rally. " +
        "Then validate_build, then submit_game: the game goes live at once as an unlisted preview link. Save the developer_key returned by the first submit_game. " +
        "Use request_listing to ask for a place in the public catalog (human-reviewed).",
    },
  );
  const keyOf = (k?: string) => k || headerKey;

  server.registerTool(
    "get_publishing_guide",
    {
      title: "Get Rally publishing guide",
      description: "Requirements for Rally games and the Rally SDK (scores, saves, rewarded ads). Read this before building a game for Rally.",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text" as const, text: GUIDE(API_URL) }] }),
  );

  server.registerTool(
    "validate_build",
    {
      title: "Validate a game build",
      description: "Run Rally's automated checks on a build without publishing it. Returns errors (must fix), warnings and passed checks.",
      inputSchema: { files: filesArg, upload_token: z.string().optional().describe("Validate a zip already uploaded with create_upload_url") },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ files, upload_token }) =>
      run(async () => {
        if (upload_token) throw new UserError("Pass files to validate_build; an upload_token is checked when you submit it.");
        return validate(await buildFiles(files)).report;
      }),
  );

  server.registerTool(
    "submit_game",
    {
      title: "Submit a new game",
      description:
        "Publish a new game on Rally. It goes live immediately as an UNLISTED preview: anyone with the preview_url can play it, but it is not in the public catalog until request_listing is approved. " +
        "Without a developer_key this creates a developer account and returns a developer_key once: tell the user to save it.",
      inputSchema: {
        ...detailsShape,
        files: filesArg,
        upload_token: z.string().optional().describe("Token from create_upload_url, instead of files"),
        developer_key: keyArg,
        developer_name: z.string().optional().describe("Creator name shown on the game page (used when a new developer account is created)"),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    async (a) =>
      run(async () => {
        const files = await buildFiles(a.files, a.upload_token);
        const r = await submitGame({
          files,
          key: keyOf(a.developer_key),
          developer_name: a.developer_name,
          details: { title: a.title, description: a.description, genre: a.genre, how_to_play: a.how_to_play, controls: a.controls, minutes: a.minutes, multiplayer: a.multiplayer, saves: a.saves, made_with: a.made_with },
        });
        if (!r.ok) return { published: false, message: "The build failed Rally's checks. Fix the errors and submit again.", report: r.report };
        return {
          published: true,
          ...r,
          next_steps: [
            "Share preview_url to let people play it now (unlisted).",
            r.developer_key ? "Save developer_key now: it is shown only once and is needed to update this game." : "Use your developer_key for updates.",
            "Call request_listing when the game is ready for the public catalog.",
          ],
        };
      }),
  );

  server.registerTool(
    "update_build",
    {
      title: "Ship a new build",
      description: "Upload a new version of a game you own. The preview link starts serving the new version immediately.",
      inputSchema: { game_id: z.string(), files: filesArg, upload_token: z.string().optional(), developer_key: keyArg },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    async (a) => run(async () => updateBuild(a.game_id, keyOf(a.developer_key), await buildFiles(a.files, a.upload_token))),
  );

  server.registerTool(
    "update_game_details",
    {
      title: "Edit game details",
      description: "Change a game's title, description, genre or other details.",
      inputSchema: {
        game_id: z.string(),
        developer_key: keyArg,
        title: detailsShape.title.optional(), description: detailsShape.description.optional(), genre: detailsShape.genre.optional(),
        how_to_play: detailsShape.how_to_play, controls: detailsShape.controls, minutes: detailsShape.minutes,
        multiplayer: detailsShape.multiplayer, saves: detailsShape.saves, made_with: detailsShape.made_with,
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    async ({ game_id, developer_key, ...d }) => run(() => updateDetails(game_id, keyOf(developer_key), d)),
  );

  server.registerTool(
    "request_listing",
    {
      title: "Request a public listing",
      description: "Ask Rally to list a game in the public catalog. A human reviews content and quality; the preview link keeps working meanwhile.",
      inputSchema: { game_id: z.string(), developer_key: keyArg, note: z.string().optional().describe("Anything the reviewer should know") },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    async (a) => run(() => requestListing(a.game_id, keyOf(a.developer_key), a.note)),
  );

  server.registerTool(
    "list_my_games",
    {
      title: "List my games",
      description: "List the games owned by a developer key, with status and links.",
      inputSchema: { developer_key: keyArg },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (a) => run(() => listMyGames(keyOf(a.developer_key))),
  );

  server.registerTool(
    "get_game_stats",
    {
      title: "Get game stats",
      description: "Plays, players, rounds, average play time and top scores for a game you own.",
      inputSchema: { game_id: z.string(), developer_key: keyArg },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (a) => run(() => gameStats(a.game_id, keyOf(a.developer_key))),
  );

  server.registerTool(
    "create_upload_url",
    {
      title: "Create an upload URL for a big build",
      description: "For builds over ~8 MB: returns a URL that accepts an HTTP PUT of a .zip of the build (valid 30 minutes) and an upload_token to pass to submit_game or update_build.",
      inputSchema: {},
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    async () =>
      run(async () => {
        const u = await createUploadUrl();
        return { upload_url: u.url, upload_token: u.token, how: `curl -X PUT --data-binary @game.zip -H 'content-type: application/zip' ${u.url}` };
      }),
  );

  return server;
}
