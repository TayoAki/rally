# Rally — web game portal prototype

Built from `SITE_SPEC.md` (scrape → spec → build). Original brand, art and games; feature patterns from CrazyGames, Poki, Coolmath Games, Playhop, Y8 and itch.io (see the feature map in the spec).

```bash
npm install
npm run dev        # http://localhost:3000, real routes (/game/<slug>/, /c/<genre>/, /developers/, /me/)
npm run build      # static export with real routes in ./out (deploy at a domain root)
npm run preview    # single-page build with #hash navigation in ./preview (works under any path prefix)
```

Playable games: `src/games/` (Orbit Dash, Merge Stack, Neon Snake). Catalog: `src/lib/catalog.ts`. Player state (XP, streak, quests): `src/lib/store.ts`, stored in localStorage.

## Rally Publish (MCP server) — `api/`

An MCP server and game host so anyone building a game with Claude can publish it to Rally.

- MCP endpoint: `https://<rally-api-domain>/mcp` (stateless Streamable HTTP, no sign-in; a developer key is issued on first submit)
- Tools: `get_publishing_guide`, `validate_build`, `submit_game`, `update_build`, `update_game_details`, `request_listing`, `list_my_games`, `get_game_stats`, `create_upload_url`
- Games go live instantly as unlisted previews at `<site>/u/?g=<id>`; `request_listing` puts them in the review queue.
- Review queue: `GET /admin/queue`, `POST /admin/games/<id>/approve|reject|unlist|remove` with header `x-admin-token: $ADMIN_TOKEN`.
- Env: `DATABASE_URL`, `BUCKET`, `ENDPOINT`, `REGION`, `ACCESS_KEY_ID`, `SECRET_ACCESS_KEY`, `PUBLIC_API_URL`, `PUBLIC_SITE_URL`, `ADMIN_TOKEN`.
- Test: `node api/scripts/e2e.mjs <api-url>` acts like Claude and runs the whole publish flow.

The site needs `NEXT_PUBLIC_API_URL` at build time to show creator games.
