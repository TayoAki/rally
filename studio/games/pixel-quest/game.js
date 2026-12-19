(function () {
  var W = 800, H = 450, T = 40, s, touch = { l: false, r: false, j: false }, usingTouch = false;
  // # ground  = platform  o coin  e critter  ^ spikes  F flag  P start
  var LEVELS = [
    ["                                                            ",
     "                                                            ",
     "                                                            ",
     "                         ooo                                ",
     "                        =====          ooo                  ",
     "              ooo                     =====            F    ",
     "             =====                                    ###   ",
     "   P                  e         o o o         e      ####   ",
     "##########   ###################################   #######  ",
     "##########   ###################################   #######  ",
     "##########   ###################################   #######  "],    ["                                                                ",
     "                                                                ",
     "                                    ooo                         ",
     "                     o             =====                        ",
     "            ooo     ===                     ===          F      ",
     "           =====          ===                     ooo   ###     ",
     "                                  e               ===  ####     ",
     "  P        e         ^^     e          ^^   e         #####     ",
     "########  ######  ######  #######  ######  #######  #########   ",
     "########  ######  ######  #######  ######  #######  #########   ",
     "########  ######  ######  #######  ######  #######  #########   "],    ["                                                                    ",
     "                                         ooooo                      ",
     "                                        =======                     ",
     "                ooo                                                 ",
     "               =====       o   o   o            ===                 ",
     "         ===              === === ===                  ooo      F   ",
     "                   e                       e          =====    ###  ",
     "  P    ^^     e         ^^^^^^^^^^^^^^^                       ####  ",
     "#############################################  ##  ##  ###########  ",
     "#############################################  ##  ##  ###########  ",
     "#############################################  ##  ##  ###########  "],    B(70, [[7, 2, 2, "P"], [8, 0, 65, "#"], [9, 0, 65, "#"], [10, 0, 65, "#"], [7, 11, 60, "^"], [5, 10, 12, "="], [4, 16, 18, "="], [3, 16, 18, "o"], [3, 22, 24, "="], [4, 28, 31, "="], [3, 35, 37, "="], [2, 41, 45, "="], [1, 42, 44, "o"], [3, 49, 51, "="], [4, 55, 57, "="], [5, 61, 63, "#"], [6, 61, 63, "#"], [7, 61, 63, "#"], [4, 62, 62, "F"]]),
    ["                                                                      ",
     "                                                                      ",
     "                          o o o o                                     ",
     "                         =========              ooo                   ",
     "                                         e     =====             F    ",
     "           ooo      ===           ===  =====              ===   ###   ",
     "          =====                                                ####   ",
     "  P    e         e          e       e          e     e    e   #####   ",
     "#######  ###############  #####  ######  #######  ##########  #####   ",
     "#######  ###############  #####  ######  #######  ##########  #####   ",
     "#######  ###############  #####  ######  #######  ##########  #####   "],    B(72, [[7, 2, 2, "P"], [8, 0, 5, "#"], [9, 0, 71, "#"], [10, 0, 71, "#"], [8, 6, 63, "^"], [6, 8, 10, "="], [5, 14, 16, "="], [4, 20, 22, "="], [5, 26, 28, "="], [4, 32, 34, "="], [3, 38, 42, "="], [2, 39, 41, "o"], [4, 46, 48, "="], [5, 52, 54, "="], [5, 58, 60, "="], [5, 64, 67, "#"], [6, 64, 67, "#"], [7, 64, 67, "#"], [8, 64, 67, "#"], [4, 65, 65, "F"]]),
    ["                                                                          ",
     "                                                                          ",
     "                      ooo                         ooo                     ",
     "                     =====                       =====                    ",
     "              e                  e                          e        F    ",
     "            =====             =======          e         ======    ###   ",
     "       ooo                                   =====                ####   ",
     "  P   =====     e    ^^    e       ^^^   e          ^^^    e      #####   ",
     "############  ##############  #########  ##############  ###########     ",
     "############  ##############  #########  ##############  ###########     ",
     "############  ##############  #########  ##############  ###########     "],    B(78, [[7, 2, 2, "P"], [9, 0, 77, "#"], [10, 0, 77, "#"], [8, 0, 5, "#"], [8, 10, 20, "#"], [8, 25, 35, "#"], [8, 40, 50, "#"], [8, 55, 65, "#"], [8, 70, 77, "#"], [8, 6, 9, "^"], [8, 21, 24, "^"], [8, 36, 39, "^"], [8, 51, 54, "^"], [8, 66, 69, "^"], [7, 15, 15, "e"], [7, 30, 30, "e"], [7, 45, 45, "e"], [7, 60, 60, "e"], [5, 12, 15, "="], [4, 12, 15, "o"], [4, 42, 46, "="], [3, 42, 46, "o"], [5, 57, 60, "="], [4, 57, 60, "o"], [7, 74, 74, "F"]]),
  ];
  function B(w, spec) {
    var rows = [];
    for (var r = 0; r < 11; r++) rows.push(new Array(w + 1).join(" ").split(""));
    spec.forEach(function (q) { for (var c = q[1]; c <= q[2]; c++) rows[q[0]][c] = q[3]; });
    return rows.map(function (r) { return r.join(""); });
  }
  function parse(i) {
    var rows = LEVELS[i], w = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    var lv = { tiles: [], coins: [], foes: [], spikes: [], w: w * T, flag: null, start: null };
    rows.forEach(function (row, r) {
      lv.tiles.push([]);
      for (var c = 0; c < w; c++) {
        var ch = row[c] || " ";
        lv.tiles[r].push(ch === "#" ? 1 : ch === "=" ? 2 : 0);
        if (ch === "o") lv.coins.push({ x: c * T + T / 2, y: r * T + T / 2 });
        if (ch === "e") lv.foes.push({ x: c * T + T / 2, y: r * T + T - 18, vx: -70, alive: true, squash: 0 });
        if (ch === "^") lv.spikes.push({ x: c * T, y: r * T });
        if (ch === "F") lv.flag = { x: c * T + T / 2, y: r * T };
        if (ch === "P") lv.start = { x: c * T + T / 2, y: r * T + T - 1 };
      }
    });
    return lv;
  }
  function solid(x, y) { var c = Math.floor(x / T), r = Math.floor(y / T); if (r < 0 || c < 0) return 0; var row = s.lv.tiles[r]; return row ? row[c] || 0 : 0; }
  function start(i) {
    s.li = i; s.lv = parse(i); s.x = s.lv.start.x; s.y = s.lv.start.y; s.vx = 0; s.vy = 0; s.cam = 0; s.ground = false; s.dead = 0; s.levelT = 0; s.face = 1;
  }
  function die() { if (s.dead) return; s.dead = 1; s.lives--; K.sfx("lose"); K.shake(8); }
  var game = {
    title: "Pixel Quest", size: [W, H], bg: ["#7ec8ff", "#c8ecff"], accent: "#ff8a3d",
    how: "Arrows/A,D to run, Up/W/Space to jump. Stomp the critters.",
    init: function () {
      var unlocked = K.load("unlocked", 0);
      s = { score: 0, lives: 3, coyote: 0, buffer: 0, unlocked: unlocked };
      start(Math.min(unlocked, LEVELS.length - 1) && K.state !== "title" ? 0 : 0);
    },
    cont: function () { s.lives = 2; start(s.li); },
    update: function (dt) {
      s.levelT += dt;
      if (s.dead) { s.dead += dt; s.vy += 1800 * dt; s.y += s.vy * dt; if (s.dead > 1.3) { if (s.lives <= 0) return K.over(s.score, { msg: "Level " + (s.li + 1) }); start(s.li); } return; }
      var left = K.keys.arrowleft || K.keys.a || touch.l, right = K.keys.arrowright || K.keys.d || touch.r;
      var want = (right ? 1 : 0) - (left ? 1 : 0);
      if (want) s.face = want;
      var acc = s.ground ? 2400 : 1500;
      s.vx += want * acc * dt;
      if (!want) s.vx *= Math.pow(s.ground ? 0.0005 : 0.2, dt);
      s.vx = K.clamp(s.vx, -270, 270);
      s.coyote -= dt; s.buffer -= dt;
      if (s.buffer > 0 && (s.ground || s.coyote > 0)) { s.vy = -640; s.ground = false; s.coyote = 0; s.buffer = 0; K.sfx("jump"); }
      var jumpHeld = K.keys.arrowup || K.keys.w || K.keys[" "] || touch.j;
      s.vy += (s.vy < 0 && jumpHeld ? 1300 : 2200) * dt; s.vy = Math.min(s.vy, 900);
      // Move X then Y against tiles (player box 26x38, origin bottom-centre).
      var hw = 13, hh = 38;
      s.x += s.vx * dt;
      if (s.vx > 0 && (solid(s.x + hw, s.y - 2) === 1 || solid(s.x + hw, s.y - hh + 2) === 1)) { s.x = Math.floor((s.x + hw) / T) * T - hw - 0.01; s.vx = 0; }
      if (s.vx < 0 && (solid(s.x - hw, s.y - 2) === 1 || solid(s.x - hw, s.y - hh + 2) === 1)) { s.x = Math.floor((s.x - hw) / T + 1) * T + hw + 0.01; s.vx = 0; }
      s.x = K.clamp(s.x, hw, s.lv.w - hw);
      var oy = s.y; s.y += s.vy * dt;
      var was = s.ground; s.ground = false;
      if (s.vy >= 0) {
        [s.x - hw + 2, s.x + hw - 2].forEach(function (fx) {
          var t = solid(fx, s.y);
          if (t && (t === 1 || Math.floor(oy / T) < Math.floor(s.y / T) || oy <= Math.floor(s.y / T) * T + 1)) { s.y = Math.floor(s.y / T) * T; s.vy = 0; s.ground = true; }
        });
      } else if (solid(s.x - hw + 2, s.y - hh) === 1 || solid(s.x + hw - 2, s.y - hh) === 1) { s.y = Math.floor((s.y - hh) / T + 1) * T + hh; s.vy = 0; }
      if (was && !s.ground) s.coyote = 0.09;
      if (!was && s.ground) K.sfx("place", 1.4);
      if (s.y > H + 60) die();
      s.lv.coins.forEach(function (c) { if (!c.got && Math.abs(c.x - s.x) < 22 && Math.abs(c.y - (s.y - 20)) < 26) { c.got = true; s.score += 10; K.sfx("coin"); } });
      s.lv.spikes.forEach(function (sp) { if (s.x + hw > sp.x + 6 && s.x - hw < sp.x + T - 6 && s.y > sp.y + 18 && s.y - hh < sp.y + T) die(); });
      s.lv.foes.forEach(function (f) {
        if (!f.alive) { f.squash += dt; return; }
        var nx = f.x + f.vx * dt, ahead = nx + Math.sign(f.vx) * 16;
        if (solid(ahead, f.y + 10) === 0 || solid(ahead, f.y - 4) === 1) f.vx *= -1; else f.x = nx;
        if (Math.abs(f.x - s.x) < 28 && s.y > f.y - 20 && s.y - hh < f.y + 18) {
          if (s.vy > 0 && s.y < f.y) { f.alive = false; s.vy = -420; s.score += 50; K.sfx("hit", 1.4); K.pop("+50", f.x, f.y - 30, "#ffd166"); K.burst(f.x, f.y, "#b47cff", 12); }
          else die();
        }
      });
      var fl = s.lv.flag;
      if (fl && Math.abs(s.x - fl.x) < 26 && s.y > fl.y - 10 && s.y - hh < fl.y + T) {
        var bonus = 500 + Math.max(0, 300 - Math.floor(s.levelT) * 5); s.score += bonus; K.sfx("win"); K.pop("Level clear +" + bonus, s.x, s.y - 80, "#5ee38b", 26);
        if (s.li + 1 > s.unlocked) { s.unlocked = s.li + 1; K.save("unlocked", Math.min(s.unlocked, LEVELS.length - 1)); }
        if (s.li + 1 >= LEVELS.length) return K.over(s.score + s.lives * 500, { win: true, msg: "Quest complete!" });
        start(s.li + 1);
      }
      s.cam += (K.clamp(s.x - W * 0.4, 0, s.lv.w - W) - s.cam) * Math.min(1, dt * 8);
    },
    draw: function (c) {
      if (!K.bgArt()) {
        for (var h = 0; h < 6; h++) { var hx = ((h * 260 - s.cam * 0.3) % (W + 300) + W + 300) % (W + 300) - 150; K.circle(hx, H + 40, 180, "rgba(110,190,120,.5)"); }
        for (var cl = 0; cl < 5; cl++) { var cx = ((cl * 230 - s.cam * 0.15) % (W + 200) + W + 200) % (W + 200) - 100; c.globalAlpha = 0.8; K.circle(cx, 70 + (cl % 2) * 40, 26, "#fff"); K.circle(cx + 26, 76 + (cl % 2) * 40, 20, "#fff"); c.globalAlpha = 1; }
      }
      c.save(); c.translate(-Math.round(s.cam), 0);
      var c0 = Math.floor(s.cam / T), c1 = c0 + Math.ceil(W / T) + 1;
      s.lv.tiles.forEach(function (row, r) {
        for (var cc = c0; cc <= c1; cc++) {
          var t = row[cc]; if (!t) continue;
          var x = cc * T, y = r * T;
          if (K.spr("tile", x + T / 2, y + T / 2, T, T)) continue;
          if (t === 1) { var top = !s.lv.tiles[r - 1] || !s.lv.tiles[r - 1][cc]; K.rr(x, y, T, T, 0, "#a8703f"); if (top) { K.rr(x, y, T, 12, 0, "#5ec95b"); K.rr(x, y + 10, T, 4, 0, "#3e9a3c"); } K.circle(x + 12, y + 26, 3, "rgba(0,0,0,.15)"); K.circle(x + 28, y + 32, 2, "rgba(0,0,0,.15)"); }
          else { K.rr(x + 1, y, T - 2, 14, 5, "#c98f5a", "#8a5a33", 2); }
        }
      });
      s.lv.spikes.forEach(function (sp) { for (var k = 0; k < 2; k++) K.poly([sp.x + k * 20, sp.y + T, sp.x + 10 + k * 20, sp.y + 16, sp.x + 20 + k * 20, sp.y + T], "#d6dbe6", "#8a92a6", 1.5); });
      s.lv.coins.forEach(function (cn) { if (cn.got) return; var w = Math.abs(Math.sin(K.t * 3 + cn.x)) * 9 + 2; if (!K.spr("coin", cn.x, cn.y, 20, 20)) { c.save(); c.translate(cn.x, cn.y); c.scale(w / 11, 1); K.circle(0, 0, 10, "#ffd166", "#b8860b", 2); c.restore(); } });
      s.lv.foes.forEach(function (f) {
        if (!f.alive && f.squash > 0.4) return;
        if (!K.spr("critter", f.x, f.y, 36, f.alive ? 32 : 12, { flip: f.vx > 0 })) {
          var hgt = f.alive ? 30 : 10;
          K.rr(f.x - 17, f.y + 18 - hgt, 34, hgt, 12, "#b47cff", "#7a4ac8", 2);
          if (f.alive) { K.circle(f.x - 6, f.y + 2, 4, "#fff"); K.circle(f.x + 6, f.y + 2, 4, "#fff"); K.circle(f.x - 6 + Math.sign(f.vx), f.y + 2, 2, "#10131c"); K.circle(f.x + 6 + Math.sign(f.vx), f.y + 2, 2, "#10131c"); }
        }
      });
      var fl = s.lv.flag;
      if (fl && !K.spr("flag", fl.x, fl.y + T / 2 - 20, 36, 80)) { K.rr(fl.x - 2, fl.y - 40, 4, 80, 2, "#e6e6e6"); K.poly([fl.x + 2, fl.y - 40, fl.x + 32, fl.y - 28, fl.x + 2, fl.y - 16], "#ff5c6c"); }
      var run = s.ground && Math.abs(s.vx) > 20 ? Math.sin(K.t * 18) * 5 : 0;
      if (!K.spr("hero", s.x, s.y - 22, 34, 44, { flip: s.face < 0 })) {
        c.save(); c.translate(s.x, s.y); c.scale(s.face, 1);
        K.rr(-9, -10, 7, 10 + run * 0.3, 3, "#3b4a8a"); K.rr(2, -10, 7, 10 - run * 0.3, 3, "#3b4a8a");
        K.rr(-12, -30, 24, 22, 7, "#ff8a3d"); K.circle(0, -34, 11, "#ffcf9e"); K.rr(-12, -46, 24, 9, 4, "#ff5c6c"); K.rr(6, -44, 10, 4, 2, "#ff5c6c");
        K.circle(4, -34, 2.5, "#10131c");
        c.restore();
      }
      c.restore();
      K.text(String(s.score), 16, 26, { size: 22, align: "left", weight: 900, stroke: "#1b2a44", lw: 4 });
      K.text("Level " + (s.li + 1) + "/" + LEVELS.length, W / 2, 26, { size: 18, stroke: "#1b2a44", lw: 4 });
      for (var l = 0; l < s.lives; l++) K.circle(W - 120 + l * 20, 26, 7, "#ff5c6c", "#fff", 2);
      if (usingTouch && K.state === "play") {
        K.circle(70, H - 60, 36, touch.l ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.18)"); K.text("◀", 70, H - 60, { size: 26, shadow: false });
        K.circle(160, H - 60, 36, touch.r ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.18)"); K.text("▶", 160, H - 60, { size: 26, shadow: false });
        K.circle(W - 80, H - 60, 44, touch.j ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.18)"); K.text("▲", W - 80, H - 60, { size: 28, shadow: false });
      }
    },
    down: function (x, y, e) { if (e && e.pointerType === "touch") usingTouch = true; touchAt(x, y, true, e); },
    move: function (x, y, d, e) { if (d) touchAt(x, y, true, e); },
    up: function (x, y, e) { touchAt(x, y, false, e); },
    key: function (k, d) { if (d && (k === " " || k === "arrowup" || k === "w")) s.buffer = 0.12; },
  };
  var ptrs = {};
  function touchAt(x, y, down, e) {
    var id = e ? e.pointerId : 0;
    if (down) ptrs[id] = x < 120 ? "l" : x < 240 ? "r" : x > W / 2 ? "j" : null; else delete ptrs[id];
    var was = touch.j;
    touch = { l: false, r: false, j: false };
    for (var k in ptrs) if (ptrs[k]) touch[ptrs[k]] = true;
    if (!usingTouch && down && !was) { touch = { l: false, r: false, j: false }; s.buffer = 0.12; return; }
    if (touch.j && !was) s.buffer = 0.12;
  }
  K.start(game);
})();
