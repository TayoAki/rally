/** rally-sdk.js: injected into every hosted game. Reports play events and talks to the Rally player page. */
export const SDK_JS = `/* Rally SDK v1 */
(function () {
  if (window.Rally) return;
  var m = location.pathname.match(/^\\/g\\/([a-z0-9]+)\\//);
  var gameId = m ? m[1] : "unknown";
  var session = Math.random().toString(36).slice(2) + Date.now().toString(36);
  var started = false, startAt = 0, sent = 0, player = null, pid = null, lastAd = 0;
  var ADS = !!window.RALLY_ADS && typeof window.adBreak === "function";
  function post(type, value) {
    try { if (window.parent !== window) window.parent.postMessage({ source: "rally-sdk", gameId: gameId, type: type, value: value }, "*"); } catch (e) {}
    if (sent++ > 300) return;
    try {
      var body = JSON.stringify({ game_id: gameId, session: session, type: type, value: value == null ? null : Number(value), player: type === "round_end" ? player : null, pid: type === "round_end" ? pid : null });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([body], { type: "text/plain" }));
      else fetch("/api/events", { method: "POST", headers: { "content-type": "text/plain" }, body: body, keepalive: true });
    } catch (e) {}
  }
  function ns(k) { return "rally:" + gameId + ":" + k; }
  var Rally = {
    version: 1,
    gameId: gameId,
    /** Call when real play begins (after menus). Called automatically on the first tap or key press if you forget. */
    gameplayStart: function () { if (started) return; started = true; startAt = Date.now(); post("gameplay_start"); },
    /** Call when play pauses (menu, game over screen). */
    gameplayStop: function () { if (!started) return; started = false; post("gameplay_stop", (Date.now() - startAt) / 1000); },
    /** Call once per finished round with the round's score. Players earn XP and the leaderboard updates. */
    roundEnd: function (score) {
      post("round_end", Number(score) || 0);
      Rally.gameplayStop();
      // Game over is a natural break: offer an interstitial (Google throttles frequency).
      if (ADS && Date.now() - lastAd > 60000) {
        try {
          window.adBreak({ type: "next", name: "round-end",
            beforeAd: function () { lastAd = Date.now(); post("ad_shown", 1); try { Rally.onPause(); } catch (e) {} },
            afterAd: function () { try { Rally.onResume(); } catch (e) {} } });
        } catch (e) {}
      }
    },
    /** Save and load small progress values (JSON-serialisable). */
    save: function (key, value) { try { localStorage.setItem(ns(key), JSON.stringify(value)); return true; } catch (e) { return false; } },
    load: function (key, fallback) { try { var v = localStorage.getItem(ns(key)); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    /** Rewarded ad: resolves true when the player earned the reward, false when no ad was available or it was skipped. */
    rewardedAd: function () {
      post("rewarded_request");
      if (!ADS) return Promise.resolve(true); // ads not configured: grant the reward
      return new Promise(function (resolve) {
        var done = false;
        function finish(v) { if (!done) { done = true; resolve(v); } }
        try {
          window.adBreak({ type: "reward", name: "rewarded",
            beforeAd: function () { try { Rally.onPause(); } catch (e) {} },
            afterAd: function () { try { Rally.onResume(); } catch (e) {} },
            beforeReward: function (showAdFn) { showAdFn(); },
            adDismissed: function () { finish(false); },
            adViewed: function () { post("ad_shown", 2); post("rewarded_complete"); finish(true); },
            adBreakDone: function () { finish(false); } });
        } catch (e) { finish(false); }
      });
    },
    /** Hooks the player page can trigger. */
    onPause: function () {}, onResume: function () {}
  };
  window.Rally = Rally;
  window.addEventListener("message", function (e) {
    var d = e.data || {};
    if (d.source !== "rally-player" || e.source !== window.parent) return;
    if (d.type === "pause") Rally.onPause(); else if (d.type === "resume") Rally.onResume();
    else if (d.type === "player") {
      if (typeof d.name === "string") player = d.name.slice(0, 20);
      if (typeof d.pid === "string" && /^[a-z0-9]{8,32}$/.test(d.pid)) pid = d.pid;
    }
  });
  ["pointerdown", "keydown", "touchstart"].forEach(function (t) { window.addEventListener(t, function () { Rally.gameplayStart(); }, { once: true, capture: true }); });
  window.addEventListener("pagehide", function () { Rally.gameplayStop(); });
  post("loaded");
})();
`;

export const GUIDE = (apiUrl: string) => `# Publishing a game on Rally

Rally hosts HTML5 games. A build is a set of files with index.html at the root. Single-file games (one index.html with inline JS and CSS) are ideal.

## Requirements (checked automatically by validate_build)
- index.html at the root of the build. Up to 500 files and 50 MB; under 5 MB recommended.
- Works on desktop and phones: include <meta name="viewport" content="width=device-width, initial-scale=1"> and support touch as well as keyboard/mouse.
- Fill the window: size the canvas to window.innerWidth/innerHeight and handle resize. The player frame is 16:9 on desktop and 4:5 on phones.
- No external files except from cdn.jsdelivr.net, cdnjs.cloudflare.com, unpkg.com and Google Fonts. Bundle everything else.
- No alert/confirm/prompt (blocked in the player), no cookies (use Rally.save), no crypto mining, nothing sexual, hateful or graphically violent.

## The Rally SDK (added to every game automatically, nothing to install)
\`\`\`js
Rally.gameplayStart();          // real play begins (auto-called on first input if you forget)
Rally.gameplayStop();           // paused / menu / game-over screen
Rally.roundEnd(score);          // REQUIRED: call once per finished round (XP, leaderboards, and the game-over ad break that earns you money)
Rally.save("progress", obj);    // persist small JSON values
Rally.load("progress", {});     // read them back
await Rally.rewardedAd();       // optional: true when the reward is earned (only offer rewards you clearly describe)
Rally.onPause = () => {};       // the player page may pause your game
\`\`\`
Guard calls so the game also runs outside Rally: \`window.Rally && Rally.roundEnd(score)\`.

## Money
Rally shows Google ads at natural breaks (after Rally.roundEnd) and for rewarded ads. Creators earn 70% of the ad revenue their games generate, split by ad impressions. Never show your own ads or ad networks inside the game.

## Thumbnail
Add thumbnail.png (or .jpg/.webp), 512x384 or larger, at the root of the build. It becomes the game's card art.

## Publishing flow
1. Build the game, then call validate_build with its files and fix every error.
2. Call submit_game with the files and details. It goes live at once as an UNLISTED PREVIEW: anyone with the link can play, but it is not in Rally's catalog.
3. Share the preview link, then call request_listing when you want it in the public catalog. A human reviews content and quality first.
4. Use update_build to ship fixes and get_game_stats to see plays, rounds and average session length.

The first submit_game without a developer_key creates a developer account and returns a key. Keep it: every later call for that game needs it (pass it as developer_key, or as an Authorization: Bearer header).

## Big builds
Files are sent inline as text (UTF-8) or base64. For builds over ~8 MB, call create_upload_url, upload a .zip of the build to it with an HTTP PUT, then pass the returned upload_token to submit_game or update_build.

API base: ${apiUrl}
`;
