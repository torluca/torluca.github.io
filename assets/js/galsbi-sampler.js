/*
 * GalSBI-SPS sampling animation (galsbi.html).
 * Replays, step by step, how a galaxy catalogue drawn from the GalSBI-SPS
 * model is built. The galaxies are real model output, exported by
 * tools/export_galsbi_catalogue.py into assets/data/galsbi/patches.json.
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------- i18n
  var I18N = {
    en: {
      "nav.about": "About", "nav.research": "Research", "nav.codes": "Codes",
      "nav.publications": "Publications", "nav.outreach": "Outreach", "nav.contact": "Contact",
      "kicker": "Interactive · Galaxy population model",
      "title": "Sampling a universe of galaxies with GalSBI-SPS",
      "intro": "GalSBI-SPS does not simulate galaxies one physical process at a time: it draws them from probability distributions, each property conditioned on the ones drawn before. Watch a patch of sky being built step by step. Every point is a galaxy produced by the actual model.",
      "loading": "Loading the galaxy catalogue…",
      "error": "The galaxy catalogue could not be loaded. Please reload the page.",
      "btn.new": "Draw a new patch", "btn.replay": "Replay", "btn.pause": "Pause", "btn.play": "Play",
      "step1.t": "Redshift and stellar mass", "step1.d": "Galaxies are drawn from the stellar mass function of the blue and red populations, which evolves with redshift.",
      "step2.t": "Star formation history", "step2.d": "Each galaxy receives a skewed-normal star formation history conditioned on its mass and redshift, which sets its current star formation rate.",
      "step3.t": "Size and shape", "step3.d": "Physical sizes follow the observed size–mass relation in bins of redshift; Sérsic indices and ellipticities set the light profile.",
      "step4.t": "Dust", "step4.d": "The optical depth of the diffuse dust screen is drawn from a mixture of a dust-poor and a dust-rich population, depending on redshift, mass and specific star formation rate.",
      "step5.t": "Light", "step5.d": "Stellar population synthesis turns the physical properties into a spectrum and into magnitudes in the survey bands.",
      "step6.t": "The sky", "step6.d": "With positions, sizes, shapes and colours, the galaxies can be placed on the sky.",
      "p.zm": "Stellar mass vs redshift", "p.sfr": "Star formation rate vs stellar mass",
      "p.size": "Half-light radius vs stellar mass", "p.dust": "Dust optical depth vs stellar mass",
      "p.cm": "Colour vs magnitude", "p.sky": "Mock sky, {w}′ × {h}′",
      "ax.z": "Redshift", "ax.logm": "log M★ [M☉]", "ax.sfr": "log SFR [M☉/yr]", "ax.r50": "log r₅₀ [kpc]",
      "ax.tau": "log τ screen", "ax.i": "i magnitude", "ax.gi": "g − i",
      "lg.blue": "Blue population", "lg.red": "Red population",
      "count": "{n} of {N} galaxies in this patch",
      "tip.pop.blue": "Blue population", "tip.pop.red": "Red population",
      "tip.z": "Redshift", "tip.m": "log M★", "tip.sfr": "SFR", "tip.r50": "r₅₀", "tip.n": "Sérsic n",
      "tip.tau": "τ screen", "tip.i": "i", "tip.gi": "g − i",
      "about.title": "About this catalogue",
      "about.p1": "The galaxies shown here were generated with the public <a href=\"https://cosmo-docs.phys.ethz.ch/galsbi/index.html\" target=\"_blank\" rel=\"noopener\"><em>GalSBI</em></a> Python package, using the <a href=\"https://arxiv.org/abs/2505.21610\" target=\"_blank\" rel=\"noopener\"><em>GalSBI-SPS</em></a> model with its fiducial parameters, the <code>tortorelli25_snorm_trunc</code> star formation history model, the two-population diffuse-screen dust model and the <code>nedkova21_binned</code> size model. Magnitudes in the HSC g, r, i, z, y bands come from the <em>ProMage</em> emulator of <em>ProSpect</em>.",
      "about.p2": "The full catalogue contains {N} galaxies with stellar masses above 10⁸ M☉ over about 0.8 square degrees; the page shows nine patches of {w}′ × {h}′ taken from it. Positions are drawn uniformly at random, without galaxy clustering. The sky image is an illustration drawn in the browser from the catalogue sizes, shapes and g, r, i magnitudes, not a simulated telescope image."
    },
    it: {
      "nav.about": "Chi sono", "nav.research": "Ricerca", "nav.codes": "Codici",
      "nav.publications": "Pubblicazioni", "nav.outreach": "Divulgazione", "nav.contact": "Contatti",
      "kicker": "Interattivo · Modello di popolazione di galassie",
      "title": "Estrarre un universo di galassie con GalSBI-SPS",
      "intro": "GalSBI-SPS non simula le galassie un processo fisico alla volta: le estrae da distribuzioni di probabilità, in cui ogni proprietà è condizionata a quelle estratte in precedenza. Osserva come viene costruita, passo dopo passo, una porzione di cielo. Ogni punto è una galassia prodotta dal modello vero e proprio.",
      "loading": "Caricamento del catalogo di galassie…",
      "error": "Non è stato possibile caricare il catalogo di galassie. Ricarica la pagina.",
      "btn.new": "Estrai una nuova porzione", "btn.replay": "Rivedi", "btn.pause": "Pausa", "btn.play": "Riprendi",
      "step1.t": "Redshift e massa stellare", "step1.d": "Le galassie sono estratte dalla funzione di massa stellare delle popolazioni blu e rossa, che evolve con il redshift.",
      "step2.t": "Storia di formazione stellare", "step2.d": "Ogni galassia riceve una storia di formazione stellare a forma di gaussiana asimmetrica, condizionata a massa e redshift, che ne fissa il tasso di formazione stellare attuale.",
      "step3.t": "Dimensione e forma", "step3.d": "Le dimensioni fisiche seguono la relazione massa–dimensione osservata in intervalli di redshift; indice di Sérsic ed ellitticità definiscono il profilo di luce.",
      "step4.t": "Polvere", "step4.d": "La profondità ottica della polvere diffusa è estratta da una miscela di una popolazione povera e una ricca di polvere, in funzione di redshift, massa e tasso specifico di formazione stellare.",
      "step5.t": "Luce", "step5.d": "La sintesi di popolazioni stellari trasforma le proprietà fisiche in uno spettro e in magnitudini nelle bande della survey.",
      "step6.t": "Il cielo", "step6.d": "Con posizioni, dimensioni, forme e colori, le galassie possono essere collocate in cielo.",
      "p.zm": "Massa stellare e redshift", "p.sfr": "Formazione stellare e massa stellare",
      "p.size": "Raggio di metà luce e massa stellare", "p.dust": "Profondità ottica della polvere e massa stellare",
      "p.cm": "Colore e magnitudine", "p.sky": "Cielo simulato, {w}′ × {h}′",
      "ax.z": "Redshift", "ax.logm": "log M★ [M☉]", "ax.sfr": "log SFR [M☉/anno]", "ax.r50": "log r₅₀ [kpc]",
      "ax.tau": "log τ diffusa", "ax.i": "magnitudine i", "ax.gi": "g − i",
      "lg.blue": "Popolazione blu", "lg.red": "Popolazione rossa",
      "count": "{n} di {N} galassie in questa porzione",
      "tip.pop.blue": "Popolazione blu", "tip.pop.red": "Popolazione rossa",
      "tip.z": "Redshift", "tip.m": "log M★", "tip.sfr": "SFR", "tip.r50": "r₅₀", "tip.n": "n di Sérsic",
      "tip.tau": "τ diffusa", "tip.i": "i", "tip.gi": "g − i",
      "about.title": "Informazioni sul catalogo",
      "about.p1": "Le galassie mostrate qui sono state generate con il pacchetto Python pubblico <a href=\"https://cosmo-docs.phys.ethz.ch/galsbi/index.html\" target=\"_blank\" rel=\"noopener\"><em>GalSBI</em></a>, usando il modello <a href=\"https://arxiv.org/abs/2505.21610\" target=\"_blank\" rel=\"noopener\"><em>GalSBI-SPS</em></a> con i suoi parametri di riferimento, il modello di storia di formazione stellare <code>tortorelli25_snorm_trunc</code>, il modello di polvere diffusa a due popolazioni e il modello di dimensioni <code>nedkova21_binned</code>. Le magnitudini nelle bande g, r, i, z, y di HSC provengono dall'emulatore <em>ProMage</em> di <em>ProSpect</em>.",
      "about.p2": "Il catalogo completo contiene {N} galassie con massa stellare superiore a 10⁸ M☉ su circa 0,8 gradi quadrati; la pagina ne mostra nove porzioni di {w}′ × {h}′. Le posizioni sono estratte in modo uniforme e casuale, senza clustering delle galassie. L'immagine del cielo è un'illustrazione disegnata nel browser a partire da dimensioni, forme e magnitudini g, r, i del catalogo, non un'immagine telescopica simulata."
    }
  };
  var lang = "en";
  try {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (q === "it" || q === "en") lang = q;
  } catch (e) { /* keep default */ }
  var vars = { w: "3", h: "2", N: "", n: "" };
  function t(key, extra) {
    var s = I18N[lang][key] || I18N.en[key] || key;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return extra && k in extra ? extra[k] : vars[k]; });
  }
  function applyLanguage() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    var home = lang === "it" ? "index_it.html" : "index.html";
    document.querySelectorAll("[data-home]").forEach(function (a) {
      var hash = a.getAttribute("href").split("#")[1];
      a.setAttribute("href", home + (hash ? "#" + hash : ""));
    });
    var other = lang === "it" ? "en" : "it";
    var btn = document.getElementById("lang-btn");
    btn.setAttribute("href", "?lang=" + other);
    btn.setAttribute("aria-label", other === "it" ? "Italiano" : "English");
    document.getElementById("lang-flag").textContent = other === "it" ? "🇮🇹" : "🇬🇧";
    document.getElementById("lang-code").textContent = other.toUpperCase();
  }
  applyLanguage();

  document.getElementById("year").textContent = new Date().getFullYear();
  var navToggle = document.querySelector(".nav-toggle");
  var header = document.querySelector(".site-header");
  navToggle.addEventListener("click", function () {
    var open = header.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // ---------------------------------------------------------------- setup
  var BLUE = "#2f95d6", RED = "#e0524d";
  var STEP_MS = 2600;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  // scatter panels: which step reveals them and how a galaxy maps to (x, y)
  var PANELS = [
    { id: "p-zm", step: 0, xl: "ax.z", yl: "ax.logm", x: [0, 5], y: [8, 12], xt: [0, 1, 2, 3, 4, 5], yt: [8, 9, 10, 11, 12],
      fx: function (g, i) { return g.z[i]; }, fy: function (g, i) { return g.logM[i]; } },
    { id: "p-sfr", step: 1, xl: "ax.logm", yl: "ax.sfr", x: [8, 12], y: [-3, 3], xt: [8, 9, 10, 11, 12], yt: [-3, -2, -1, 0, 1, 2, 3],
      fx: function (g, i) { return g.logM[i]; }, fy: function (g, i) { return g.logSFR[i]; } },
    { id: "p-size", step: 2, xl: "ax.logm", yl: "ax.r50", x: [8, 12], y: [-0.8, 1.4], xt: [8, 9, 10, 11, 12], yt: [-0.5, 0, 0.5, 1],
      fx: function (g, i) { return g.logM[i]; }, fy: function (g, i) { return Math.log10(g.r50kpc[i]); } },
    { id: "p-dust", step: 3, xl: "ax.logm", yl: "ax.tau", x: [8, 12], y: [-5.2, 1], xt: [8, 9, 10, 11, 12], yt: [-5, -4, -3, -2, -1, 0, 1],
      fx: function (g, i) { return g.logM[i]; }, fy: function (g, i) { return g.logTauScreen[i]; } },
    { id: "p-cm", step: 4, xl: "ax.i", yl: "ax.gi", x: [18, 30.5], y: [-0.5, 4], xt: [18, 20, 22, 24, 26, 28, 30], yt: [0, 1, 2, 3, 4],
      fx: function (g, i) { return g.mag.i[i]; }, fy: function (g, i) { return g.mag.g[i] - g.mag.i[i]; } }
  ];
  var SKY_STEP = 5, N_STEPS = 6;
  var PW = 340, PH = 240, PM = { l: 44, r: 10, t: 12, b: 38 };

  function makeLayers(host, w, h) {
    host.innerHTML = "";
    var out = [];
    for (var k = 0; k < 2; k++) {
      var c = document.createElement("canvas");
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      if (k === 1) c.className = "gs-overlay";
      c.setAttribute("aria-hidden", "true");
      host.appendChild(c);
      var ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      out.push(ctx);
    }
    return out;
  }

  PANELS.forEach(function (p) {
    p.host = document.getElementById(p.id);
    var l = makeLayers(p.host, PW, PH);
    p.ctx = l[0]; p.over = l[1];
    p.px = function (v) { return PM.l + ((v - p.x[0]) / (p.x[1] - p.x[0])) * (PW - PM.l - PM.r); };
    p.py = function (v) {
      v = Math.max(p.y[0], Math.min(p.y[1], v));   // out-of-range values sit on the frame
      return PH - PM.b - ((v - p.y[0]) / (p.y[1] - p.y[0])) * (PH - PM.t - PM.b);
    };
  });

  function drawAxes(p) {
    var c = p.ctx;
    c.clearRect(0, 0, PW, PH);
    c.font = "11px Inter, system-ui, sans-serif";
    c.lineWidth = 1;
    c.textBaseline = "middle";
    p.yt.forEach(function (v) {
      var y = Math.round(p.py(v)) + 0.5;
      c.strokeStyle = "rgba(229,231,235,0.1)";
      c.beginPath(); c.moveTo(PM.l, y); c.lineTo(PW - PM.r, y); c.stroke();
      c.fillStyle = "#9ca3af"; c.textAlign = "right";
      c.fillText(String(v).replace("-", "−"), PM.l - 6, y);
    });
    c.textBaseline = "top"; c.textAlign = "center";
    p.xt.forEach(function (v) { c.fillStyle = "#9ca3af"; c.fillText(String(v), p.px(v), PH - PM.b + 6); });
    c.strokeStyle = "rgba(229,231,235,0.35)";
    c.beginPath(); c.moveTo(PM.l, PH - PM.b + 0.5); c.lineTo(PW - PM.r, PH - PM.b + 0.5); c.stroke();
    c.fillStyle = "#9ca3af";
    c.fillText(t(p.xl), (PM.l + PW - PM.r) / 2, PH - 15);
    c.save();
    c.translate(11, (PM.t + PH - PM.b) / 2); c.rotate(-Math.PI / 2);
    c.textBaseline = "middle";
    c.fillText(t(p.yl), 0, 0);
    c.restore();
  }

  // ---------------------------------------------------------------- sky
  var skyHost = document.getElementById("gs-sky");
  var sky = { W: 0, H: 0, scale: 1, ctx: null, over: null };
  function setupSky(data) {
    var w = Math.max(300, Math.round(skyHost.clientWidth));
    sky.W = w;
    sky.H = Math.round((w * data.patchArcmin[1]) / data.patchArcmin[0]);
    sky.scale = w / (data.patchArcmin[0] * 60);          // pixels per arcsec
    var l = makeLayers(skyHost, sky.W, sky.H);
    sky.ctx = l[0]; sky.over = l[1];
  }
  function skyXY(g, i) {
    return [sky.W / 2 - g.x[i] * sky.scale, sky.H / 2 - g.y[i] * sky.scale];   // east to the left
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // Draw one galaxy as an elliptical Sersic-like blob coloured from its g, r, i fluxes.
  function drawGalaxy(g, i) {
    var c = sky.ctx, xy = skyXY(g, i);
    var mi = g.mag.i[i], mr = g.mag.r[i], mg = g.mag.g[i];
    // i, r, g -> red, green, blue, white-balanced on a galaxy with g-r = 0.75 and r-i = 0.6
    var fr = Math.pow(10, 0.4 * (mr - mi - 0.6)), fg = 1, fb = Math.pow(10, -0.4 * (mg - mr - 0.75));
    var mx = Math.max(fr, fg, fb);
    var R = Math.round(255 * Math.pow(fr / mx, 0.6)), G = Math.round(255 * Math.pow(fg / mx, 0.6)), B = Math.round(255 * Math.pow(fb / mx, 0.6));
    var bright = clamp01(1.08 - (mi - 21) / 10.5);        // i = 21 -> 1, i = 30 -> ~0.2
    bright = 0.1 + 0.9 * Math.pow(bright, 1.5);
    var re = Math.max(g.r50[i] * sky.scale, 1.1);
    // ufig convention: |e| = (a^2 - b^2) / (a^2 + b^2)
    var e = Math.min(0.95, Math.hypot(g.e1[i], g.e2[i]));
    var qAxis = Math.sqrt((1 - e) / (1 + e)), ang = 0.5 * Math.atan2(g.e2[i], g.e1[i]);
    var n = Math.max(0.5, Math.min(4, g.n_sersic[i])), bn = 2 * n - 1 / 3;
    var rmax = re * (2.2 + 0.9 * n);
    c.save();
    c.translate(xy[0], xy[1]);
    c.rotate(-ang);
    c.scale(1 / Math.sqrt(qAxis), Math.sqrt(qAxis));
    var grad = c.createRadialGradient(0, 0, 0, 0, 0, rmax);
    [0, 0.08, 0.2, 0.4, 0.7, 1].forEach(function (f) {
      var I = Math.exp(-bn * Math.pow((f * rmax) / re, 1 / n)) * (1 - f * f);
      grad.addColorStop(f, "rgba(" + R + "," + G + "," + B + "," + (bright * I).toFixed(4) + ")");
    });
    c.fillStyle = grad;
    c.globalCompositeOperation = "lighter";
    c.beginPath(); c.arc(0, 0, rmax, 0, 6.2832); c.fill();
    c.restore();
  }

  // ---------------------------------------------------------------- animation
  var data = null, gal = null, patchIndex = 0, order = [];
  var clock = 0, lastT = 0, playing = false, raf = 0, shown = [];
  var stepEls = [], countEl = document.getElementById("gs-count");
  var btnPause = document.getElementById("gs-pause");

  function resetPatch() {
    gal = data.patches[patchIndex];
    order = [];
    for (var i = 0; i < gal.n; i++) order.push(i);
    shown = [0, 0, 0, 0, 0, 0];
    PANELS.forEach(function (p) { drawAxes(p); p.over.clearRect(0, 0, PW, PH); });
    sky.ctx.globalCompositeOperation = "source-over";
    sky.ctx.fillStyle = "#000";
    sky.ctx.fillRect(0, 0, sky.W, sky.H);
    sky.over.clearRect(0, 0, sky.W, sky.H);
    clock = 0;
    hideTip();
  }

  function reveal(step, upto) {
    var from = shown[step], k, i;
    if (upto <= from) return;
    if (step === SKY_STEP) {
      for (k = from; k < upto; k++) drawGalaxy(gal, order[k]);
    } else {
      var p = PANELS[step], c = p.ctx;
      c.globalAlpha = 0.75;
      for (k = from; k < upto; k++) {
        i = order[k];
        c.fillStyle = gal.red[i] ? RED : BLUE;
        c.beginPath(); c.arc(p.px(p.fx(gal, i)), p.py(p.fy(gal, i)), 1.9, 0, 6.2832); c.fill();
      }
      c.globalAlpha = 1;
    }
    shown[step] = upto;
  }

  function render() {
    var total = N_STEPS * STEP_MS;
    if (clock > total) clock = total;
    var active = Math.min(N_STEPS - 1, Math.floor(clock / STEP_MS));
    for (var s = 0; s < N_STEPS; s++) {
      var f = clamp01((clock - s * STEP_MS) / (STEP_MS * 0.85));
      reveal(s, Math.round(f * f * (3 - 2 * f) * gal.n));
      stepEls[s].classList.toggle("is-active", s === active);
      stepEls[s].classList.toggle("is-done", s < active || clock >= total);
      if (s === active) stepEls[s].setAttribute("aria-current", "step"); else stepEls[s].removeAttribute("aria-current");
      if (s < PANELS.length) PANELS[s].host.parentNode.classList.toggle("is-pending", shown[s] === 0);
    }
    skyHost.parentNode.classList.toggle("is-pending", shown[SKY_STEP] === 0);
    countEl.textContent = t("count", { n: String(shown[0]), N: String(gal.n) });
    return clock >= total;
  }

  function frame(now) {
    clock += Math.min(100, now - lastT);
    lastT = now;
    if (render()) { playing = false; updateButtons(); return; }
    raf = window.requestAnimationFrame(frame);
  }
  function play() {
    window.cancelAnimationFrame(raf);
    if (reduce.matches) { clock = N_STEPS * STEP_MS; render(); playing = false; updateButtons(); return; }
    playing = true;
    lastT = window.performance.now();
    raf = window.requestAnimationFrame(frame);
    updateButtons();
  }
  function pause() { playing = false; window.cancelAnimationFrame(raf); updateButtons(); }
  function finished() { return clock >= N_STEPS * STEP_MS; }
  function updateButtons() {
    btnPause.textContent = t(playing ? "btn.pause" : "btn.play");
    btnPause.setAttribute("data-i18n", playing ? "btn.pause" : "btn.play");
    btnPause.disabled = finished();
  }

  document.getElementById("gs-new").addEventListener("click", function () {
    patchIndex = (patchIndex + 1) % data.patches.length;
    resetPatch(); play();
  });
  document.getElementById("gs-replay").addEventListener("click", function () { resetPatch(); play(); });
  btnPause.addEventListener("click", function () { if (playing) pause(); else if (!finished()) play(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && playing) pause(); });

  // ---------------------------------------------------------------- hover
  var tip = document.getElementById("gs-tip");
  function hideTip() {
    tip.hidden = true;
    if (sky.over) sky.over.clearRect(0, 0, sky.W, sky.H);
    PANELS.forEach(function (p) { p.over.clearRect(0, 0, PW, PH); });
  }
  function row(k, v) { return "<div class=\"sps-tip-row\"><span>" + t(k) + "</span><strong>" + v + "</strong></div>"; }
  function highlight(i, anchorHost, ax, ay) {
    sky.over.clearRect(0, 0, sky.W, sky.H);
    if (shown[SKY_STEP] > 0) {
      var xy = skyXY(gal, i);
      sky.over.strokeStyle = "#e5e7eb"; sky.over.lineWidth = 1.5;
      sky.over.beginPath(); sky.over.arc(xy[0], xy[1], Math.max(8, gal.r50[i] * sky.scale * 3), 0, 6.2832); sky.over.stroke();
    }
    PANELS.forEach(function (p) {
      p.over.clearRect(0, 0, PW, PH);
      if (shown[p.step] === 0) return;
      var x = p.px(p.fx(gal, i)), y = p.py(p.fy(gal, i));
      p.over.fillStyle = gal.red[i] ? RED : BLUE;
      p.over.strokeStyle = "#e5e7eb"; p.over.lineWidth = 2;
      p.over.beginPath(); p.over.arc(x, y, 5, 0, 6.2832); p.over.fill(); p.over.stroke();
    });
    var sfr = Math.pow(10, gal.logSFR[i]);
    tip.innerHTML = "<div class=\"sps-tip-head\"><span class=\"sps-swatch gs-dot\" style=\"background:" + (gal.red[i] ? RED : BLUE) + "\"></span> " +
      t(gal.red[i] ? "tip.pop.red" : "tip.pop.blue") + "</div>" +
      row("tip.z", gal.z[i].toFixed(2)) + row("tip.m", gal.logM[i].toFixed(2)) +
      row("tip.sfr", (sfr < 0.01 ? sfr.toExponential(1) : sfr.toFixed(2)) + " M☉/yr") +
      row("tip.r50", gal.r50kpc[i].toFixed(2) + " kpc · " + gal.r50[i].toFixed(2) + "″") +
      row("tip.n", gal.n_sersic[i].toFixed(1)) +
      row("tip.tau", Math.pow(10, gal.logTauScreen[i]).toPrecision(2)) +
      row("tip.i", gal.mag.i[i].toFixed(2)) + row("tip.gi", (gal.mag.g[i] - gal.mag.i[i]).toFixed(2));
    tip.hidden = false;
    var wrap = document.getElementById("gs-stage").getBoundingClientRect();
    var hr = anchorHost.getBoundingClientRect();
    var left = hr.left - wrap.left + ax, top = hr.top - wrap.top + ay;
    var flip = left > wrap.width * 0.6;
    tip.style.left = flip ? "" : left + 14 + "px";
    tip.style.right = flip ? wrap.width - left + 14 + "px" : "";
    tip.style.top = Math.max(0, top - 20) + "px";
  }
  function nearest(nShown, fx, fy, mx, my, maxDist) {
    var best = -1, bd = maxDist * maxDist;
    for (var k = 0; k < nShown; k++) {
      var i = order[k], dx = fx(i) - mx, dy = fy(i) - my, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function bindHover(host, logicalW, getShown, fx, fy) {
    function move(ev) {
      if (!gal) return;
      var r = host.getBoundingClientRect(), s = logicalW() / r.width;
      var mx = (ev.clientX - r.left) * s, my = (ev.clientY - r.top) * s;
      var i = nearest(getShown(), fx, fy, mx, my, 14);
      if (i < 0) { hideTip(); return; }
      highlight(i, host, (ev.clientX - r.left), (ev.clientY - r.top));
    }
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", move);
    host.addEventListener("pointerleave", hideTip);
  }
  bindHover(skyHost, function () { return sky.W; }, function () { return shown[SKY_STEP]; },
    function (i) { return skyXY(gal, i)[0]; }, function (i) { return skyXY(gal, i)[1]; });
  PANELS.forEach(function (p) {
    bindHover(p.host, function () { return PW; }, function () { return shown[p.step]; },
      function (i) { return p.px(p.fx(gal, i)); }, function (i) { return p.py(p.fy(gal, i)); });
  });

  // ---------------------------------------------------------------- load
  fetch("assets/data/galsbi/patches.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      data = d;
      vars.w = String(d.patchArcmin[0]); vars.h = String(d.patchArcmin[1]);
      vars.N = d.nCatalogue.toLocaleString(lang === "it" ? "it-IT" : "en-GB");
      applyLanguage();
      document.getElementById("gs-status").hidden = true;
      document.getElementById("gs-stage").hidden = false;
      for (var s = 0; s < N_STEPS; s++) stepEls.push(document.getElementById("gs-step-" + (s + 1)));
      setupSky(d);
      resetPatch();
      play();
    })
    .catch(function (err) {
      var s = document.getElementById("gs-status");
      s.setAttribute("data-i18n", "error");
      s.textContent = t("error");
      if (window.console) console.error(err);
    });
})();
