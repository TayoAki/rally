# Rally — web game portal prototype

Built from `SITE_SPEC.md` (scrape → spec → build). Original brand, art and games; feature patterns from CrazyGames, Poki, Coolmath Games, Playhop, Y8 and itch.io (see the feature map in the spec).

```bash
npm install
npm run dev        # http://localhost:3000, real routes (/game/<slug>/, /c/<genre>/, /developers/, /me/)
npm run build      # static export with real routes in ./out (deploy at a domain root)
npm run preview    # single-page build with #hash navigation in ./preview (works under any path prefix)
```

Playable games: `src/games/` (Orbit Dash, Merge Stack, Neon Snake). Catalog: `src/lib/catalog.ts`. Player state (XP, streak, quests): `src/lib/store.ts`, stored in localStorage.
