/*
 * Animated background: a slowly drifting, twinkling star field with a few
 * faint galaxies, drawn on a fixed canvas behind the page content.
 * Respects prefers-reduced-motion (static frame) and pauses in hidden tabs.
 */
(function () {
  "use strict";
  var canvas = document.createElement("canvas");
  canvas.className = "starfield";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var W = 0, H = 0, dpr = 1, stars = [], galaxies = [], raf = 0;

  // deterministic pseudo-random numbers so the sky is the same on every visit
  var seed = 20251212;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 20251212;
    var n = Math.min(320, Math.round((W * H) / 6500));
    stars = [];
    for (var i = 0; i < n; i++) {
      var depth = 0.25 + 0.75 * rand();          // nearer stars are brighter and move more
      var tint = rand();
      stars.push({
        x: rand() * W, y: rand() * H, depth: depth,
        r: 0.4 + 1.1 * depth * rand(),
        a: 0.25 + 0.6 * depth * rand(),
        phase: rand() * 6.283, speed: 0.4 + 1.2 * rand(),
        color: tint < 0.15 ? "186,230,253" : tint > 0.9 ? "254,215,170" : "229,231,235"
      });
    }
    galaxies = [];
    var ng = Math.max(3, Math.round(n / 45));
    for (i = 0; i < ng; i++) {
      galaxies.push({
        x: rand() * W, y: rand() * H, depth: 0.15 + 0.2 * rand(),
        size: 10 + 22 * rand(), q: 0.3 + 0.6 * rand(), angle: rand() * Math.PI,
        a: 0.10 + 0.12 * rand(),
        color: rand() < 0.5 ? "186,230,253" : "254,215,170"
      });
    }
  }

  function wrap(v, max) {
    v %= max;
    return v < 0 ? v + max : v;
  }

  function draw(t) {
    var time = t / 1000;
    var scroll = window.pageYOffset || 0;
    ctx.clearRect(0, 0, W, H);
    var i, s, g;
    for (i = 0; i < galaxies.length; i++) {
      g = galaxies[i];
      var gx = wrap(g.x + time * 1.2 * g.depth, W + 80) - 40;
      var gy = wrap(g.y - scroll * 0.08 * g.depth, H + 80) - 40;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(g.angle);
      ctx.scale(1, g.q);
      var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, g.size);
      grad.addColorStop(0, "rgba(" + g.color + "," + g.a + ")");
      grad.addColorStop(0.35, "rgba(" + g.color + "," + g.a * 0.35 + ")");
      grad.addColorStop(1, "rgba(" + g.color + ",0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, g.size, 0, 6.283);
      ctx.fill();
      ctx.restore();
    }
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      var x = wrap(s.x + time * 2.5 * s.depth, W);
      var y = wrap(s.y - scroll * 0.12 * s.depth, H);
      var tw = 0.75 + 0.25 * Math.sin(s.phase + time * s.speed);
      ctx.fillStyle = "rgba(" + s.color + "," + (s.a * tw).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, 6.283);
      ctx.fill();
    }
  }

  function loop(t) {
    draw(t);
    raf = window.requestAnimationFrame(loop);
  }

  function start() {
    window.cancelAnimationFrame(raf);
    if (reduce.matches || document.hidden) draw(0);
    else raf = window.requestAnimationFrame(loop);
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { build(); start(); }, 150);
  });
  window.addEventListener("scroll", function () { if (reduce.matches) draw(0); }, { passive: true });
  document.addEventListener("visibilitychange", start);
  if (reduce.addEventListener) reduce.addEventListener("change", start);

  build();
  start();
})();
