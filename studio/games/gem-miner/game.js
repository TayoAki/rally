(function () {
  var W = 540, H = 720, s;
  var UP = [
    { id: "pick", name: "Sharper pick", desc: "+1 gem per tap", base: 15, mult: 1.5, key: null, icon: "⛏" },
    { id: "drill", name: "Drill", desc: "+1 gem / sec", base: 40, mult: 1.15, key: "drill", rate: 1 },
    { id: "cart", name: "Mine cart", desc: "+6 gems / sec", base: 400, mult: 1.15, key: "cart", rate: 6 },
    { id: "excavator", name: "Excavator", desc: "+40 gems / sec", base: 5000, mult: 1.15, key: "excavator", rate: 40 },
    { id: "crew", name: "Mining crew", desc: "+250 gems / sec", base: 60000, mult: 1.15, key: null, rate: 250, icon: "👷" },
  ];
  function cost(u) { return Math.ceil(u.base * Math.pow(u.mult, s.own[u.id] || 0)); }
  function rate() { return UP.reduce(function (a, u) { return a + (u.rate || 0) * (s.own[u.id] || 0); }, 0) * (1 + s.prestige * 0.1); }
  function tapValue() { return (1 + (s.own.pick || 0)) * (1 + s.prestige * 0.1); }
  function fmt(n) { n = Math.floor(n); if (n < 1e4) return String(n); var u = ["K", "M", "B", "T", "Qa"], i = -1; while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; } return n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0) + u[i]; }
  function persist() { K.save("state", { gems: s.gems, life: s.life, own: s.own, prestige: s.prestige, at: Date.now() }); }
  var ROCK = { x: W / 2, y: 250 };
  function rows() { return UP.map(function (u, i) { return { u: u, x: 20, y: 394 + i * 56, w: W - 40, h: 50 }; }); }
  var DONE = { x: W - 150, y: 14, w: 100, h: 34 };
  var game = {
    title: "Gem Miner", size: [W, H], bg: ["#3a2c4f", "#1b1426"], accent: "#ff6ad5",
    how: "Tap the rock for gems and buy machines that dig for you — even while you're away.",
    init: function () {
      var st = K.load("state", null);
      s = { gems: 0, life: 0, own: {}, prestige: 0, bump: 0, saveT: 5, flash: null, chips: [] };
      if (st) { s.gems = st.gems || 0; s.life = st.life || 0; s.own = st.own || {}; s.prestige = st.prestige || 0; var away = Math.min(7200, (Date.now() - (st.at || Date.now())) / 1000); var earned = away * rate() * 0.5; if (earned >= 1) { s.gems += earned; s.life += earned; s.flash = { t: 4, m: "While you were away: +" + fmt(earned) + " gems" }; } }
      if (K.thumb) { s.gems = 12840; s.own = { pick: 4, drill: 6, cart: 2 }; }
    },
    update: function (dt) {
      var r = rate() * dt; s.gems += r; s.life += r; s.bump = Math.max(0, s.bump - dt * 6);
      s.saveT -= dt; if (s.saveT <= 0) { s.saveT = 5; persist(); }
      if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
      s.chips = s.chips.filter(function (c) { c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.t -= dt; return c.t > 0; });
    },
    draw: function (c) {
      if (!K.bgArt("background")) { K.rr(0, 330, W, H - 330, 0, "rgba(0,0,0,.25)"); for (var i = 0; i < 14; i++) { var rg = K.rng(i + 9); K.circle(rg() * W, rg() * 320, 2 + rg() * 3, K.hsl(rg() * 360, 80, 70, 0.5)); } }
      K.text("💎 " + fmt(s.gems), 24, 32, { size: 28, weight: 900, align: "left" });
      K.text(fmt(rate()) + " / sec" + (s.prestige ? "  ·  ★" + s.prestige : ""), 26, 62, { size: 15, align: "left", color: "#e8c8ff" });
      K.button("Bank", DONE.x, DONE.y, DONE.w, DONE.h, { size: 14 });
      var sc = 1 + s.bump * 0.06;
      if (!K.spr("rock", ROCK.x, ROCK.y, 220 * sc, 220 * sc)) {
        K.poly([ROCK.x - 100 * sc, ROCK.y + 60 * sc, ROCK.x - 80 * sc, ROCK.y - 50 * sc, ROCK.x - 10 * sc, ROCK.y - 95 * sc, ROCK.x + 80 * sc, ROCK.y - 60 * sc, ROCK.x + 105 * sc, ROCK.y + 40 * sc, ROCK.x + 40 * sc, ROCK.y + 90 * sc, ROCK.x - 50 * sc, ROCK.y + 92 * sc], "#6d6480", "#463e55", 5);
        [[-40, -20, 300], [30, 10, 190], [-10, 50, 50], [55, -30, 120]].forEach(function (g) { K.poly([ROCK.x + g[0] * sc, ROCK.y + (g[1] - 14) * sc, ROCK.x + (g[0] + 12) * sc, ROCK.y + g[1] * sc, ROCK.x + g[0] * sc, ROCK.y + (g[1] + 14) * sc, ROCK.x + (g[0] - 12) * sc, ROCK.y + g[1] * sc], K.hsl(g[2], 90, 65), "#fff", 1.5); });
      }
      var n = 0; ["drill", "cart", "excavator"].forEach(function (k, j) { var cnt = Math.min(6, s.own[k] || 0); for (var i = 0; i < cnt; i++) { var a = -2.6 + n * 0.34, x = ROCK.x + Math.cos(a) * 150, y = ROCK.y + 40 + Math.sin(a) * 30 + 90; n++; if (!K.spr(k, x, y + Math.sin(K.t * 8 + i) * 2, 40, 40)) K.rr(x - 14, y - 10, 28, 20, 5, ["#ffb84d", "#8fd3ff", "#ffd23d"][j], "#333", 2); } });
      s.chips.forEach(function (ch) { K.poly([ch.x, ch.y - 6, ch.x + 5, ch.y, ch.x, ch.y + 6, ch.x - 5, ch.y], K.hsl(ch.h, 90, 65)); });
      K.text("Tap the rock! +" + fmt(tapValue()), W / 2, 372, { size: 15, color: "#e8c8ff" });
      rows().forEach(function (r) {
        var u = r.u, cst = cost(u), ok = s.gems >= cst;
        K.rr(r.x, r.y, r.w, r.h, 12, ok ? "rgba(255,106,213,.22)" : "rgba(255,255,255,.06)", ok ? "#ff6ad5" : "rgba(255,255,255,.12)", 2);
        if (!u.key || !K.spr(u.key, r.x + 28, r.y + 25, 36, 36)) K.text(u.icon || "⚙", r.x + 28, r.y + 26, { size: 24 });
        K.text(u.name + "  ×" + (s.own[u.id] || 0), r.x + 56, r.y + 17, { size: 16, weight: 800, align: "left" });
        K.text(u.desc, r.x + 56, r.y + 36, { size: 12, align: "left", color: "#cbb" });
        K.text("💎 " + fmt(cst), r.x + r.w - 14, r.y + 25, { size: 16, weight: 900, align: "right", color: ok ? "#fff" : "#887" });
      });
      if (s.life >= 1e6) K.button("Prestige: restart for ★" + (s.prestige + 1) + " (+10% forever)", 20, H - 34, W - 40, 28, { size: 12, fill: "#6a3fa0" });
      if (s.flash) K.text(s.flash.m, W / 2, 100, { size: 16, weight: 800, color: "#ffd23d" });
    },
    down: function (x, y) {
      if (K.hit(DONE, x, y)) { persist(); return K.over(Math.floor(Math.sqrt(s.life) * 10), { final: true, msg: "Lifetime: " + fmt(s.life) + " gems — progress saved" }); }
      if (K.dist(x, y, ROCK.x, ROCK.y) < 115) { var v = tapValue(); s.gems += v; s.life += v; s.bump = 1; K.sfx("tick", 0.9 + Math.random() * 0.3); K.pop("+" + fmt(v), x, y - 20, "#fff", 20); for (var i = 0; i < 3; i++) s.chips.push({ x: x, y: y, vx: K.rand(-160, 160), vy: K.rand(-380, -200), t: 0.8, h: K.ri(0, 360) }); return; }
      if (s.life >= 1e6 && K.hit({ x: 20, y: H - 34, w: W - 40, h: 28 }, x, y)) { s.prestige++; s.gems = 0; s.own = {}; s.life = 0; K.sfx("win"); persist(); return; }
      rows().forEach(function (r) { if (K.hit(r, x, y)) { var cst = cost(r.u); if (s.gems >= cst) { s.gems -= cst; s.own[r.u.id] = (s.own[r.u.id] || 0) + 1; K.sfx("coin"); persist(); } else K.sfx("bad"); } });
    },
  };
  K.start(game);
})();
