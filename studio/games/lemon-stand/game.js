(function () {
  var W = 540, H = 720, DAY = 45, s;
  var WEATHER = [{ n: "Cloudy", icon: "☁️", demand: 0.7, pay: 1.0 }, { n: "Sunny", icon: "☀️", demand: 1, pay: 1.4 }, { n: "Hot", icon: "🔥", demand: 1.4, pay: 2.0 }, { n: "Rainy", icon: "🌧️", demand: 0.4, pay: 0.8 }];
  var UPS = [
    { id: "sign", name: "Bigger sign", desc: "more visitors", base: 25 },
    { id: "helper", name: "Helper", desc: "auto-serves", base: 60 },
    { id: "ice", name: "Ice box", desc: "+pay when warm", base: 90 },
  ];
  function upCost(u) { return Math.round(u.base * Math.pow(2.2, s.up[u.id] || 0)); }
  function money(n) { return "$" + (n / 100).toFixed(2); }
  function persist() { K.save("stand", { cash: s.cash, life: s.life, cups: s.cups, price: s.price, up: s.up, day: s.day }); }
  var STAND = { x: W / 2, y: 330 }, Q0 = { x: W / 2 + 40, y: 470 };
  function spawn() { var fromLeft = Math.random() < 0.5; s.walkers.push({ x: fromLeft ? -40 : W + 40, y: 520 + K.rand(-10, 30), dir: fromLeft ? 1 : -1, sp: K.rand(55, 85), hue: K.ri(0, 360), decided: false, state: "walk", wait: 0 }); }
  function willing(w) {
    var wt = WEATHER[s.weather], maxPay = 80 * wt.pay * (1 + 0.15 * (s.up.ice || 0) * (s.weather >= 1 && s.weather <= 2 ? 1 : 0));
    var p = K.clamp(1.15 - s.price / maxPay, 0, 0.95) * wt.demand;
    return Math.random() < p;
  }
  function serve() {
    var q = s.walkers.filter(function (w) { return w.state === "queue"; }).sort(function (a, b) { return a.qi - b.qi; })[0];
    if (!q) return false;
    if (s.cups <= 0) { s.flash = { t: 1.2, m: "Out of lemonade! Make a batch." }; K.sfx("bad"); return false; }
    s.cups--; s.cash += s.price; s.life += s.price; s.today += s.price; s.sold++; q.state = "leave"; q.happy = 1;
    K.pop("+" + money(s.price), STAND.x, STAND.y - 90, "#2e7d32", 20); K.sfx("coin", 1 + Math.random() * 0.2); return true;
  }
  var BTN = { minus: { x: 30, y: 600, w: 52, h: 46 }, plus: { x: 186, y: 600, w: 52, h: 46 }, make: { x: 260, y: 600, w: 250, h: 46 }, bank: { x: W - 152, y: 12, w: 96, h: 34 } };
  function upRect(i) { return { x: 20 + i * 170, y: 662, w: 160, h: 48 }; }
  var game = {
    title: "Lemon Stand", size: [W, H], bg: ["#bfe9ff", "#fff6c9"], accent: "#ffd23d",
    how: "Set your price, keep lemonade stocked and serve the queue. Hot days pay best.",
    init: function () {
      var st = K.load("stand", null);
      s = { cash: 500, life: 0, cups: 10, price: 50, up: {}, day: 1, t: 0, weather: 1, walkers: [], spawnT: 1, serveT: 0, today: 0, sold: 0, summary: null, flash: null, qn: 0 };
      if (st) { s.cash = st.cash; s.life = st.life; s.cups = st.cups; s.price = st.price; s.up = st.up || {}; s.day = st.day || 1; }
      s.weather = K.ri(0, 3);
      if (K.thumb) { s.weather = 1; for (var i = 0; i < 5; i++) s.walkers.push({ x: 60 + i * 100, y: 530, dir: 1, sp: 0, hue: i * 70, decided: true, state: "walk" }); }
    },
    update: function (dt) {
      if (K.thumb) return;
      if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
      if (s.summary) return;
      if (s.cups <= 0 && s.cash < 25) { s.cash = 250; s.flash = { t: 2.5, m: "Grandma chipped in $2.50!" }; }
      s.t += dt;
      if (s.t >= DAY) { s.summary = { day: s.day, sold: s.sold, earned: s.today, w: WEATHER[s.weather] }; s.day++; s.t = 0; s.today = 0; s.sold = 0; s.weather = K.ri(0, 3); s.walkers = []; persist(); K.sfx("win"); return; }
      s.spawnT -= dt; if (s.spawnT <= 0) { s.spawnT = K.rand(0.9, 1.8) / (WEATHER[s.weather].demand * (1 + 0.35 * (s.up.sign || 0))); spawn(); }
      if (s.up.helper) { s.serveT -= dt; if (s.serveT <= 0) { s.serveT = 1.6 / s.up.helper; serve(); } }
      var queue = s.walkers.filter(function (w) { return w.state === "queue"; });
      s.walkers.forEach(function (w) {
        if (w.state === "walk") { w.x += w.dir * w.sp * dt; if (!w.decided && Math.abs(w.x - STAND.x) < 120) { w.decided = true; if (queue.length < 6 && willing(w)) { w.state = "queue"; w.qi = s.qn++; w.wait = 0; queue.push(w); } } }
        else if (w.state === "queue") { var k = queue.filter(function (o) { return o.qi < w.qi; }).length, tx = Q0.x + k * 44, ty = Q0.y - 20; w.x = K.lerp(w.x, tx, 0.1); w.y = K.lerp(w.y, ty, 0.1); w.wait += dt; if (w.wait > 9) { w.state = "leave"; w.happy = -1; } }
        else { w.y += 60 * dt; w.x += (w.happy > 0 ? 90 : -90) * dt; }
      });
      s.walkers = s.walkers.filter(function (w) { return w.x > -60 && w.x < W + 60 && w.y < H + 40; });
      s.persistT = (s.persistT || 0) - dt; if (s.persistT <= 0) { s.persistT = 5; persist(); }
    },
    draw: function (c) {
      var wt = WEATHER[s.weather];
      if (!K.bgArt("background")) { K.rr(0, 440, W, H - 440, 0, "#9bd66f"); K.rr(0, 490, W, 80, 0, "#d9c9a6"); if (s.weather === 3) for (var i = 0; i < 40; i++) { var rx = (i * 61 + K.t * 200) % W, ry = (i * 37 + K.t * 400) % 440; K.line(rx, ry, rx - 4, ry + 12, "rgba(80,120,200,.5)", 2); } else K.circle(470, 120, 34, s.weather === 2 ? "#ffb02e" : s.weather === 1 ? "#ffe36a" : "rgba(255,255,255,.6)"); }
      if (!K.spr("stand", STAND.x, STAND.y, 240, 200)) {
        K.rr(STAND.x - 110, STAND.y - 20, 220, 110, 8, "#f6e2b3", "#b98a4a", 4); K.rr(STAND.x - 120, STAND.y - 110, 240, 26, 6, "#ffd23d", "#c9a020", 3);
        for (var k = 0; k < 6; k++) K.rr(STAND.x - 120 + k * 40, STAND.y - 110, 20, 26, 0, "#fff3b0"); K.line(STAND.x - 104, STAND.y - 84, STAND.x - 104, STAND.y - 20, "#8a6a3a", 6); K.line(STAND.x + 104, STAND.y - 84, STAND.x + 104, STAND.y - 20, "#8a6a3a", 6);
        K.text("LEMONADE " + money(s.price), STAND.x, STAND.y + 30, { size: 20, weight: 900, color: "#c08a00", shadow: false });
        K.rr(STAND.x - 30, STAND.y - 50, 60, 30, 6, "rgba(255,240,120,.8)", "#c9a020", 2);
      }
      s.walkers.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (w) {
        var bob = Math.abs(Math.sin(K.t * 8 + w.hue)) * (w.state === "queue" ? 0 : 4);
        if (!K.spr("customer", w.x, w.y - 40 - bob, 48, 72, { flip: w.dir < 0 })) { K.rr(w.x - 14, w.y - 50 - bob, 28, 40, 10, K.hsl(w.hue, 60, 60)); K.circle(w.x, w.y - 62 - bob, 13, "#f2c9a0"); }
        if (w.state === "queue") { var frac = K.clamp(w.wait / 9, 0, 1); K.rr(w.x - 18, w.y - 96, 36, 6, 3, "rgba(0,0,0,.25)"); K.rr(w.x - 18, w.y - 96, 36 * (1 - frac), 6, 3, frac > 0.7 ? "#e74c3c" : "#2ecc71"); }
        if (w.happy) K.text(w.happy > 0 ? "😋" : "😠", w.x, w.y - 100, { size: 18, shadow: false });
      });
      K.rr(0, 0, W, 58, 0, "rgba(255,255,255,.55)");
      K.text(money(s.cash), 20, 29, { size: 26, weight: 900, align: "left", color: "#2e7d32", shadow: false });
      K.text("Day " + s.day + "  " + wt.icon + " " + wt.n, 200, 22, { size: 15, weight: 800, align: "left", color: "#333", shadow: false });
      K.rr(200, 38, 170, 8, 4, "rgba(0,0,0,.1)"); K.rr(200, 38, 170 * s.t / DAY, 8, 4, "#ffb02e");
      K.button("Bank", BTN.bank.x, BTN.bank.y, BTN.bank.w, BTN.bank.h, { size: 14 });
      K.text("🍋 " + s.cups + " cups ready", 24, 80, { size: 16, weight: 800, align: "left", color: "#6a5a10", shadow: false });
      K.text("Tap the stand to serve!", W - 24, 80, { size: 14, align: "right", color: "#555", shadow: false });
      K.rr(20, 586, W - 40, 128, 14, "rgba(255,255,255,.75)");
      K.button("−", BTN.minus.x, BTN.minus.y, BTN.minus.w, BTN.minus.h, { size: 24 }); K.button("+", BTN.plus.x, BTN.plus.y, BTN.plus.w, BTN.plus.h, { size: 24 });
      K.text(money(s.price), 134, 614, { size: 22, weight: 900, color: "#333", shadow: false }); K.text("price", 134, 636, { size: 11, color: "#777", shadow: false });
      K.button("Make 10 cups (" + money(250) + ")", BTN.make.x, BTN.make.y, BTN.make.w, BTN.make.h, { size: 15, fill: s.cash >= 25 ? "#f2b705" : "#aaa" });
      UPS.forEach(function (u, i) { var r = upRect(i), cst = upCost(u) * 100; K.rr(r.x, r.y, r.w, r.h, 10, s.cash >= cst ? "#e8f7e0" : "#f1f1f1", s.cash >= cst ? "#5cb85c" : "#ccc", 2); K.text(u.name + " " + (s.up[u.id] ? "L" + s.up[u.id] : ""), r.x + r.w / 2, r.y + 15, { size: 13, weight: 900, color: "#333", shadow: false }); K.text(money(cst) + " · " + u.desc, r.x + r.w / 2, r.y + 34, { size: 10, color: "#555", shadow: false }); });
      if (s.flash) K.text(s.flash.m, W / 2, 110, { size: 18, weight: 900, color: "#c0392b", shadow: false });
      if (s.summary) {
        var sm = s.summary; K.rr(60, 180, W - 120, 260, 18, "rgba(255,255,255,.96)", "#f2b705", 4);
        K.text("Day " + sm.day + " done " + sm.w.icon, W / 2, 220, { size: 24, weight: 900, color: "#333", shadow: false });
        K.text(sm.sold + " cups sold", W / 2, 270, { size: 18, color: "#555", shadow: false }); K.text("Earned " + money(sm.earned), W / 2, 305, { size: 22, weight: 900, color: "#2e7d32", shadow: false });
        K.text("Tomorrow: " + WEATHER[s.weather].icon + " " + WEATHER[s.weather].n, W / 2, 345, { size: 16, color: "#555", shadow: false });
        K.button("Next day", W / 2 - 80, 380, 160, 44, { size: 16 });
      }
    },
    down: function (x, y) {
      if (s.summary) { if (K.hit({ x: W / 2 - 80, y: 380, w: 160, h: 44 }, x, y)) s.summary = null; return; }
      if (K.hit(BTN.bank, x, y)) { persist(); return K.over(Math.floor(Math.sqrt(s.life) * 10), { final: true, msg: "Lifetime sales " + money(s.life) + " — progress saved" }); }
      if (K.hit(BTN.minus, x, y)) { s.price = Math.max(10, s.price - 10); K.sfx("click"); return; }
      if (K.hit(BTN.plus, x, y)) { s.price = Math.min(500, s.price + 10); K.sfx("click"); return; }
      if (K.hit(BTN.make, x, y)) { var n = Math.min(10, Math.floor(s.cash / 25)); if (n > 0) { s.cash -= n * 25; s.cups += n; K.sfx("pop"); } else K.sfx("bad"); return; }
      for (var i = 0; i < UPS.length; i++) if (K.hit(upRect(i), x, y)) { var cst = upCost(UPS[i]) * 100; if (s.cash >= cst) { s.cash -= cst; s.up[UPS[i].id] = (s.up[UPS[i].id] || 0) + 1; K.sfx("power"); persist(); } else K.sfx("bad"); return; }
      if (K.hit({ x: STAND.x - 130, y: STAND.y - 120, w: 260, h: 220 }, x, y) || y > 420 && y < 580) serve();
    },
  };
  K.start(game);
})();
