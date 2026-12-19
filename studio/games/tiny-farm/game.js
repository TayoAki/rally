(function () {
  var W = 540, H = 720, PS = 124, GAP = 16, GX = (W - 3 * PS - 2 * GAP) / 2, GY = 196, s;
  var CROPS = [
    { name: "Radish", cost: 2, sell: 5, grow: 8, col: "#ff5a7a" },
    { name: "Carrot", cost: 8, sell: 22, grow: 30, col: "#ff9a3a" },
    { name: "Pumpkin", cost: 40, sell: 130, grow: 120, col: "#ffb52e" },
    { name: "Melon", cost: 200, sell: 750, grow: 420, col: "#6fd16a" },
  ];
  var PLOT_COST = [0, 0, 0, 0, 60, 150, 400, 1000, 2500];
  function now() { return Date.now() / 1000; }
  function persist() { K.save("farm", { coins: s.coins, life: s.life, plots: s.plots, hand: s.hand, sel: s.sel }); }
  function fmt(n) { n = Math.floor(n); return n < 1e4 ? String(n) : n < 1e6 ? (n / 1e3).toFixed(1) + "K" : (n / 1e6).toFixed(2) + "M"; }
  function prog(p) { if (p.crop == null) return 0; return K.clamp((now() - p.t) / (CROPS[p.crop].grow * (s.hand >= 2 ? 0.8 : 1)), 0, 1); }
  function rect(i) { return { x: GX + (i % 3) * (PS + GAP), y: GY + Math.floor(i / 3) * (PS + GAP), w: PS, h: PS }; }
  function harvest(i, auto) {
    var p = s.plots[i], cr = CROPS[p.crop], r = rect(i); s.coins += cr.sell; s.life += cr.sell;
    K.pop("+" + cr.sell, r.x + PS / 2, r.y + 20, "#ffd23d", auto ? 16 : 22); if (!auto) K.sfx("coin", 1 + p.crop * 0.1); K.burst(r.x + PS / 2, r.y + PS / 2, cr.col, 8, 100, 3);
    var again = p.crop; p.crop = null;
    if (auto && s.coins >= CROPS[again].cost) { s.coins -= CROPS[again].cost; p.crop = again; p.t = now(); }
  }
  function cropBtn(i) { return { x: 20 + i * 127, y: 92, w: 117, h: 84 }; }
  var HAND = { x: 20, y: 650, w: 300, h: 50 }, BANK = { x: 340, y: 650, w: 180, h: 50 };
  var game = {
    title: "Tiny Farm", size: [W, H], bg: ["#9fe0ff", "#d9f5ff"], accent: "#5cb85c",
    how: "Pick a seed, tap plots to plant, and tap ripe crops to sell them. Crops keep growing while you're away.",
    init: function () {
      var st = K.load("farm", null);
      s = { coins: 10, life: 0, plots: [], hand: 0, sel: 0, saveT: 5, handT: 0, flash: null };
      for (var i = 0; i < 9; i++) s.plots.push({ open: i < 4, crop: null, t: 0 });
      if (st) { s.coins = st.coins; s.life = st.life || 0; s.plots = st.plots; s.hand = st.hand || 0; s.sel = st.sel || 0; }
      if (K.thumb) { s.coins = 340; s.plots.forEach(function (p, i) { p.open = i < 6; if (i < 6) { p.crop = i % 4; p.t = now() - CROPS[i % 4].grow * (i % 3) * 0.45; } }); }
    },
    update: function (dt) {
      s.saveT -= dt; if (s.saveT <= 0) { s.saveT = 5; persist(); }
      if (s.hand) { s.handT -= dt; if (s.handT <= 0) { s.handT = 1; s.plots.forEach(function (p, i) { if (p.open && p.crop != null && prog(p) >= 1) harvest(i, true); }); } }
      if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
      if (s.coins < CROPS[0].cost && !s.plots.some(function (p) { return p.crop != null; })) { s.coins = CROPS[0].cost; s.flash = { t: 2, m: "A neighbour lent you a few coins" }; }
    },
    draw: function (c) {
      if (!K.bgArt("background")) { K.rr(0, 180, W, H - 180, 0, "#7cc35a"); K.rr(0, 180, W, 12, 0, "#5fa443"); K.circle(420, 44, 26, "#ffe36a"); }
      K.text("🪙 " + fmt(s.coins), 24, 36, { size: 28, weight: 900, align: "left", color: "#3a2a10", shadow: false });
      K.text("Farm value " + fmt(s.life), 26, 66, { size: 13, align: "left", color: "#4a6a7a", shadow: false });
      CROPS.forEach(function (cr, i) {
        var b = cropBtn(i), on = s.sel === i;
        K.rr(b.x, b.y, b.w, b.h, 14, on ? "#fff8e0" : "rgba(255,255,255,.6)", on ? "#5cb85c" : "rgba(0,0,0,.1)", on ? 4 : 2);
        if (!K.spr("crop-" + (i + 1), b.x + 30, b.y + 42, 44, 44)) K.circle(b.x + 30, b.y + 42, 16, cr.col, K.shade(cr.col, -0.3), 2);
        K.text(cr.name, b.x + 82, b.y + 22, { size: 13, weight: 800, color: "#333", shadow: false });
        K.text("🪙" + cr.cost, b.x + 82, b.y + 44, { size: 12, color: "#6a5a30", shadow: false }); K.text("→ " + cr.sell, b.x + 82, b.y + 62, { size: 12, weight: 800, color: "#2e7d32", shadow: false });
      });
      s.plots.forEach(function (p, i) {
        var r = rect(i);
        if (!p.open) { K.rr(r.x, r.y, r.w, r.h, 16, "rgba(80,60,30,.25)", "rgba(80,60,30,.4)", 2); K.text("🔒", r.x + PS / 2, r.y + PS / 2 - 12, { size: 26, shadow: false }); K.text("🪙" + PLOT_COST[i], r.x + PS / 2, r.y + PS / 2 + 22, { size: 15, weight: 800, color: "#3a2a10", shadow: false }); return; }
        if (!K.spr("plot", r.x + PS / 2, r.y + PS / 2, PS, PS)) { K.rr(r.x, r.y, r.w, r.h, 16, "#9b6a3c", "#6e4724", 4); for (var k = 1; k < 4; k++) K.line(r.x + 12, r.y + k * PS / 4, r.x + PS - 12, r.y + k * PS / 4, "#875a30", 3); }
        if (p.crop == null) { K.text("+", r.x + PS / 2, r.y + PS / 2, { size: 34, color: "rgba(255,255,255,.6)", shadow: false }); return; }
        var cr = CROPS[p.crop], g = prog(p), cx = r.x + PS / 2, cy = r.y + PS / 2 + 6;
        if (g < 1) {
          if (!K.spr("sprout", cx, cy + 10 - g * 10, 30 + g * 40, 30 + g * 40)) { K.line(cx, cy + 22, cx, cy + 10 - g * 26, "#2e8b3a", 4); K.circle(cx - 8 - g * 6, cy + 4 - g * 20, 6 + g * 8, "#4cc35a"); K.circle(cx + 8 + g * 6, cy + 4 - g * 20, 6 + g * 8, "#4cc35a"); }
          K.rr(r.x + 14, r.y + PS - 18, PS - 28, 8, 4, "rgba(0,0,0,.3)"); K.rr(r.x + 14, r.y + PS - 18, (PS - 28) * g, 8, 4, "#ffd23d");
        } else {
          var bob = Math.sin(K.t * 4 + i) * 3;
          if (!K.spr("crop-" + (p.crop + 1), cx, cy + bob, 80, 80)) { K.ball(cx, cy + bob, 26, cr.col); K.line(cx, cy - 26 + bob, cx + 6, cy - 38 + bob, "#2e8b3a", 4); }
          K.text("Ready!", cx, r.y + 14, { size: 13, weight: 900, color: "#fff" });
        }
      });
      var hc = s.hand === 0 ? 300 : s.hand === 1 ? 2000 : null;
      if (hc) K.button(s.hand === 0 ? "Hire farmhand (auto-harvest) 🪙" + hc : "Sprinklers (grow 20% faster) 🪙" + hc, HAND.x, HAND.y, HAND.w, HAND.h, { size: 13, fill: s.coins >= hc ? "#5cb85c" : "#9aa" });
      else K.text("Farmhand + sprinklers hired ✔", HAND.x + 150, HAND.y + 25, { size: 14, color: "#1f5a20", shadow: false });
      K.button("Bank", BANK.x, BANK.y, BANK.w, BANK.h, { size: 16 });
      if (s.flash) K.text(s.flash.m, W / 2, 640 - 14, { size: 14, weight: 900, color: "#c0392b" });
    },
    down: function (x, y) {
      for (var i = 0; i < 4; i++) if (K.hit(cropBtn(i), x, y)) { s.sel = i; K.sfx("click"); return; }
      if (K.hit(BANK, x, y)) { persist(); return K.over(Math.floor(Math.sqrt(s.life) * 10), { final: true, msg: "Farm value " + fmt(s.life) + " — progress saved" }); }
      if (K.hit(HAND, x, y)) { var hc = s.hand === 0 ? 300 : s.hand === 1 ? 2000 : null; if (hc && s.coins >= hc) { s.coins -= hc; s.hand++; K.sfx("power"); persist(); } else if (hc) K.sfx("bad"); return; }
      for (i = 0; i < 9; i++) {
        var r = rect(i); if (!K.hit(r, x, y)) continue; var p = s.plots[i];
        if (!p.open) { if (s.coins >= PLOT_COST[i]) { s.coins -= PLOT_COST[i]; p.open = true; K.sfx("power"); persist(); } else { K.sfx("bad"); s.flash = { t: 1, m: "Need 🪙" + PLOT_COST[i] }; } return; }
        if (p.crop == null) { var cr = CROPS[s.sel]; if (s.coins >= cr.cost) { s.coins -= cr.cost; p.crop = s.sel; p.t = now(); K.sfx("place"); } else { K.sfx("bad"); s.flash = { t: 1, m: "Not enough coins for " + cr.name }; } return; }
        if (prog(p) >= 1) return harvest(i, false);
        K.sfx("tick"); return;
      }
    },
  };
  K.start(game);
})();
