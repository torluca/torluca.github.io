/*
 * Animated background: a slow fly-through of a deep field. Galaxies are
 * scattered in a 3D volume and the camera drifts forward through them, in the
 * spirit of the Hubble Ultra Deep Field fly-through visualisations.
 * Drawn on a fixed canvas behind the page content. Respects
 * prefers-reduced-motion (static frame) and pauses in hidden tabs.
 */
(function () {
  "use strict";
  var canvas = document.createElement("canvas");
  canvas.className = "bg-flythrough";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var W = 0, H = 0, dpr = 1, focal = 1, raf = 0, last = 0;
  var galaxies = [], sprites = [];

  var Z_FAR = 14, Z_NEAR = 0.25;     // depth range in arbitrary units
  var SPEED = 0.22;                  // units per second: ~1 minute to cross the volume
  var FADE_FAR = 3, FADE_NEAR = 1.1;
  var SPRITE = 256, K = SPRITE / 128;   // sprite resolution, and its scale relative to 128 px

  // deterministic pseudo-random numbers so the sky is the same on every visit
  var seed = 20251212;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function gauss() { return (rand() + rand() + rand() + rand() - 2) * 0.87; }

  // ------------------------------------------------------------ sprites
  function blankSprite() {
    var c = document.createElement("canvas");
    c.width = c.height = SPRITE;
    var g = c.getContext("2d");
    g.translate(SPRITE / 2, SPRITE / 2);
    g.globalCompositeOperation = "lighter";
    return g;
  }
  function glow(g, x, y, r, rgb, a) {
    var grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    grad.addColorStop(0.3, "rgba(" + rgb + "," + a * 0.35 + ")");
    grad.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, 6.2832);
    g.fill();
  }
  var WARM = "255,214,170", CORE = "255,238,214", BLUE = "170,205,255", PINK = "255,170,190";

  function elliptical() {
    var g = blankSprite();
    glow(g, 0, 0, SPRITE * 0.48, WARM, 0.55);
    glow(g, 0, 0, SPRITE * 0.2, CORE, 0.9);
    return g.canvas;
  }
  function spiral(arms, wind) {
    var g = blankSprite();
    glow(g, 0, 0, SPRITE * 0.46, BLUE, 0.22);
    for (var a = 0; a < arms; a++) {
      var phase = (a / arms) * 6.2832;
      for (var k = 0; k < 150; k++) {
        var f = k / 150;
        var r = SPRITE * (0.06 + 0.38 * f);
        var th = phase + wind * Math.log(1 + 6 * f) + gauss() * 0.16;
        var x = r * Math.cos(th) + gauss() * 2 * K, y = r * Math.sin(th) + gauss() * 2 * K;
        var hot = rand() < 0.07;
        glow(g, x, y, (hot ? 3.2 : 2.2 + 3 * (1 - f)) * K, hot ? PINK : BLUE, (hot ? 0.6 : 0.3) * (1 - 0.6 * f));
      }
    }
    glow(g, 0, 0, SPRITE * 0.15, CORE, 0.9);
    return g.canvas;
  }
  function irregular() {
    var g = blankSprite();
    for (var k = 0; k < 9; k++) {
      glow(g, gauss() * SPRITE * 0.14, gauss() * SPRITE * 0.1, SPRITE * (0.1 + 0.12 * rand()), rand() < 0.25 ? PINK : BLUE, 0.3);
    }
    return g.canvas;
  }
  function buildSprites() {
    seed = 7;
    sprites = [elliptical(), spiral(2, 2.6), spiral(2, 3.4), spiral(3, 2.2), spiral(4, 2.0), irregular(), irregular()];
  }

  // ------------------------------------------------------------ scene
  function spawn(g, z) {
    // uniform in the viewing frustum at depth z, slightly wider than the screen
    g.z = z;
    g.x = (rand() * 2 - 1) * 1.15 * (W / 2 / focal) * z;
    g.y = (rand() * 2 - 1) * 1.15 * (H / 2 / focal) * z;
    var type = rand();
    g.sprite = type < 0.22 ? 0 : type < 0.8 ? 1 + Math.floor(rand() * 4) : 5 + Math.floor(rand() * 2);
    g.size = 0.22 + 0.75 * rand() * rand();            // intrinsic size in scene units
    g.q = g.sprite === 0 ? 0.55 + 0.45 * rand() : 0.18 + 0.82 * rand();   // inclination
    g.angle = rand() * 6.2832;
    g.spin = (rand() - 0.5) * 0.02;
    g.a = 0.65 + 0.35 * rand();
    return g;
  }

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    focal = Math.max(W, H) * 0.9;
    seed = 20251212;
    var n = Math.max(110, Math.min(320, Math.round((W * H) / 4200)));
    galaxies = [];
    for (var i = 0; i < n; i++) {
      // uniform in volume of the frustum: more galaxies far away
      var z = Z_NEAR + (Z_FAR - Z_NEAR) * Math.cbrt(rand());
      galaxies.push(spawn({}, z));
    }
  }

  function draw(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    var cx = W / 2, cy = H / 2;
    for (var i = 0; i < galaxies.length; i++) {
      var g = galaxies[i];
      g.z -= SPEED * dt;
      g.angle += g.spin * dt;
      if (g.z <= Z_NEAR) spawn(g, Z_FAR);
      var sx = cx + (g.x / g.z) * focal, sy = cy + (g.y / g.z) * focal;
      var size = (g.size / g.z) * focal;
      if (sx < -size || sx > W + size || sy < -size || sy > H + size) {
        // left the field of view: recycle at the far end
        if (g.z < Z_FAR * 0.6) spawn(g, Z_FAR);
        continue;
      }
      var fade = Math.min(1, (Z_FAR - g.z) / FADE_FAR) * Math.min(1, (g.z - Z_NEAR) / FADE_NEAR);
      if (fade <= 0) continue;
      var cos = Math.cos(g.angle), sin = Math.sin(g.angle), s = size / SPRITE;
      ctx.setTransform(dpr * s * cos, dpr * s * sin, -dpr * s * g.q * sin, dpr * s * g.q * cos, dpr * sx, dpr * sy);
      ctx.globalAlpha = g.a * fade;
      if (size < 3) {
        // far away: a soft dot is enough and much cheaper than a scaled sprite
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = g.sprite === 0 ? "rgb(" + WARM + ")" : "rgb(" + BLUE + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.5, size / 2.4), 0, 6.2832);
        ctx.fill();
      } else {
        ctx.drawImage(sprites[g.sprite], -SPRITE / 2, -SPRITE / 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop(t) {
    var dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    draw(dt);
    raf = window.requestAnimationFrame(loop);
  }

  function start() {
    window.cancelAnimationFrame(raf);
    if (reduce.matches || document.hidden) { draw(0); return; }
    last = window.performance.now();
    raf = window.requestAnimationFrame(loop);
  }

  var resizeTimer = 0, lastW = 0;
  window.addEventListener("resize", function () {
    // mobile browsers fire resize when the address bar hides: only rebuild on width changes
    if (window.innerWidth === lastW) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { lastW = window.innerWidth; build(); start(); }, 150);
  });
  document.addEventListener("visibilitychange", start);
  if (reduce.addEventListener) reduce.addEventListener("change", start);

  buildSprites();
  build();
  lastW = W;
  start();
})();
