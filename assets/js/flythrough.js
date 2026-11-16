/*
 * Animated background: a slow fly-through of a deep field. Real galaxies cut
 * out of the Hubble Ultra Deep Field are scattered in a 3D volume and the
 * camera drifts forward through them, in the spirit of the HUDF fly-through
 * visualisations.
 *
 * Galaxy images: assets/images/hudf_galaxies.jpg, built by
 * tools/build_galaxy_atlas.py from the Hubble Ultra Deep Field
 * (NASA, ESA, S. Beckwith (STScI) and the HUDF Team).
 *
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

  // sprite atlas layout, must match tools/build_galaxy_atlas.py
  var ATLAS_SRC = "assets/images/hudf_galaxies.jpg";
  var COLS = 8, ROWS = 6, TILE = 160, N_SPRITES = COLS * ROWS;

  var Z_FAR = 14, Z_NEAR = 0.25;     // depth range in arbitrary units
  var SPEED = 0.22;                  // units per second: ~1 minute to cross the volume
  var FADE_FAR = 3, FADE_NEAR = 1.1;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var W = 0, H = 0, dpr = 1, focal = 1, raf = 0, last = 0;
  var galaxies = [], atlas = new Image(), ready = false;

  // deterministic pseudo-random numbers so the sky is the same on every visit
  var seed = 20251212;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function spawn(g, z) {
    // uniform in the viewing frustum at depth z, slightly wider than the screen
    g.z = z;
    g.x = (rand() * 2 - 1) * 1.15 * (W / 2 / focal) * z;
    g.y = (rand() * 2 - 1) * 1.15 * (H / 2 / focal) * z;
    g.sprite = Math.floor(rand() * N_SPRITES);
    g.size = 0.3 + 0.9 * rand() * rand();     // intrinsic size in scene units
    g.angle = rand() * 6.2832;
    g.spin = (rand() - 0.5) * 0.02;
    g.flip = rand() < 0.5 ? -1 : 1;           // mirror half of them for more variety
    g.a = 0.7 + 0.3 * rand();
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
      galaxies.push(spawn({}, Z_NEAR + (Z_FAR - Z_NEAR) * Math.cbrt(rand())));
    }
  }

  function draw(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready) return;
    ctx.globalCompositeOperation = "lighter";   // the atlas has a black background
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
      var cos = Math.cos(g.angle), sin = Math.sin(g.angle), s = (size / TILE) * dpr;
      ctx.setTransform(s * cos * g.flip, s * sin * g.flip, -s * sin, s * cos, dpr * sx, dpr * sy);
      ctx.globalAlpha = g.a * fade;
      ctx.drawImage(atlas, (g.sprite % COLS) * TILE, Math.floor(g.sprite / COLS) * TILE, TILE, TILE,
        -TILE / 2, -TILE / 2, TILE, TILE);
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
    if (!ready || reduce.matches || document.hidden) { draw(0); return; }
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

  build();
  lastW = W;
  atlas.onload = function () { ready = true; start(); };
  atlas.src = ATLAS_SRC;
})();
