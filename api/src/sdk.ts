/** rally-sdk.js: injected into every hosted game. Reports play events and talks to the Rally player page. */
export const SDK_JS = `/* Rally SDK v1 */
(function () {
  if (window.Rally) return;
  var m = location.pathname.match(/^\\/g\\/([a-z0-9]+)\\//);
  var gameId = m ? m[1] : "unknown";
  var session = Math.random().toString(36).slice(2) + Date.now().toString(36);
  var started = false, startAt = 0, sent = 0;
  function post(type, value) {
    try { if (window.parent !== window) window.parent.postMessage({ source: "rally-sdk", gameId: gameId, type: type, value: value }, "*"); } catch (e) {}
    if (sent++ > 300) return;
    try {
      var body = JSON.stringify({ game_id: gameId, session: session, type: type, value: value == null ? null : Number(value) });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
      else fetch("/api/events", { method: "POST", headers: { "content-type": "application/json" }, body: body, keepalive: true });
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
    roundEnd: function (score) { post("round_end", Number(score) || 0); Rally.gameplayStop(); },
    /** Save and load small progress values (JSON-serialisable). */
    save: function (key, value) { try { localStorage.setItem(ns(key), JSON.stringify(value)); return true; } catch (e) { return false; } },
    load: function (key, fallback) { try { var v = localStorage.getItem(ns(key)); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    /** Rewarded ad: resolves true when the player earned the reward. Placeholder in v1 (no real ads yet). */
    rewardedAd: function () {
      post("rewarded_request");
      return new Promise(function (resolve) {
        var d = document.createElement("div");
        d.setAttribute("style", "position:fixed;inset:0;z-index:2147483647;background:rgba(13,16,23,.92);color:#f3f5f9;display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 16px system-ui,sans-serif;gap:8px");
        d.innerHTML = "<div>Sponsored break</div><div style='font-weight:400;opacity:.7;font-size:13px'>Ad placeholder: your reward arrives in 2 seconds</div>";
        document.body.appendChild(d);
        setTimeout(function () { d.remove(); post("rewarded_complete"); resolve(true); }, 2000);
      });
    },
    /** Hooks the player page can trigger. */
    onPause: function () {}, onResume: function () {}
  };
  window.Rally = Rally;
  window.addEventListener("message", function (e) {
    var d = e.data || {};
    if (d.source !== "rally-player") return;
    if (d.type === "pause") Rally.onPause(); else if (d.type === "resume") Rally.onResume();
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
Rally.roundEnd(score);          // REQUIRED for XP and leaderboards: call once per finished round
Rally.save("progress", obj);    // persist small JSON values
Rally.load("progress", {});     // read them back
await Rally.rewardedAd();       // optional: resolves true when the reward is earned
Rally.onPause = () => {};       // the player page may pause your game
\`\`\`
Guard calls so the game also runs outside Rally: \`window.Rally && Rally.roundEnd(score)\`.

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
