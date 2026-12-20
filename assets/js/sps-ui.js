/* UI for the SED playground (sps.html). Depends on sps-engine.js. */
(function () {
  "use strict";

  // ---------------------------------------------------------------- i18n
  var I18N = {
    en: {
      "nav.about": "About", "nav.research": "Research", "nav.codes": "Codes",
      "nav.publications": "Publications", "nav.outreach": "Outreach", "nav.contact": "Contact",
      "kicker": "Interactive · Stellar population synthesis",
      "title": "Build a galaxy, watch its light change",
      "intro": "The light of a galaxy is the sum of the light of all its stars, reddened and partly absorbed by dust, which then glows in the infrared. Move the sliders to change when the galaxy formed its stars, how enriched in heavy elements they are, how much dust it contains and how far away it is, and see how its spectral energy distribution (SED) responds.",
      "loading": "Loading stellar templates…",
      "error": "The stellar templates could not be loaded. Please reload the page.",
      "presets": "Start from",
      "preset.starforming": "Star-forming spiral", "preset.quiescent": "Quiescent elliptical",
      "preset.starburst": "Dusty starburst", "preset.highz": "Young galaxy at z = 3",
      "group.distance": "Distance", "group.sfh": "Star formation history",
      "group.metal": "Chemical enrichment", "group.dust": "Dust",
      "p.z": "Redshift", "p.mSFR": "Peak star formation rate", "p.mpeak": "Time of peak (lookback)",
      "p.mperiod": "Duration of star formation", "p.mskew": "Skewness",
      "p.Zfinal": "Final metallicity", "p.tau_birth": "Birth-cloud optical depth",
      "p.tau_screen": "Diffuse dust optical depth", "p.alpha_SF_birth": "Birth-cloud dust heating (α)",
      "p.alpha_SF_screen": "Diffuse dust heating (α)",
      "u.msunyr": "M☉/yr", "u.gyr": "Gyr", "u.zsun": "Z☉",
      "tile.mstar": "Stellar mass", "tile.mformed": "Mass ever formed",
      "tile.sfr": "Star formation rate", "tile.ldust": "Dust luminosity",
      "tile.age": "Age of the Universe at z", "tile.rmag": "r-band magnitude",
      "sed.title": "Spectral energy distribution (observed frame)",
      "sfh.title": "Star formation history", "zh.title": "Metallicity history",
      "s.total": "Total", "s.stars": "Stars (attenuated)", "s.dust": "Dust emission",
      "s.unatt": "Stars without dust", "s.bands": "Survey bands",
      "ax.wave": "Observed wavelength [µm]", "ax.flux": "Flux density [Jy]",
      "ax.lookback": "Lookback time [Gyr]", "ax.sfr": "SFR [M☉/yr]", "ax.z": "Metallicity [Z☉]",
      "table.summary": "Magnitudes in survey bands (table)", "table.band": "Band",
      "table.wave": "Wavelength [µm]", "table.mag": "AB magnitude", "table.flux": "Flux density [µJy]",
      "how.title": "How it works",
      "how.p1": "This page runs a JavaScript port of the core of <a href=\"https://github.com/asgr/ProSpect\" target=\"_blank\" rel=\"noopener\"><em>ProSpect</em></a> (Robotham et al. 2020), the generative SED code used by <a href=\"https://arxiv.org/abs/2505.21610\" target=\"_blank\" rel=\"noopener\"><em>GalSBI-SPS</em></a>. It combines Bruzual &amp; Charlot (2003) simple stellar populations with a skewed-normal star formation history, a metallicity that grows with the stellar mass formed, the Charlot &amp; Fall (2000) two-component dust attenuation, and Dale et al. (2014) templates for the dust re-emission, with energy balance between the two.",
      "how.p2": "The stellar and dust templates are exported directly from <em>ProSpect</em>, and the attenuated stellar spectrum agrees with <em>ProSpect</em> to better than 0.1%. Magnitudes agree to within a few hundredths of a magnitude, except when a sharp spectral break falls inside a band, where the two codes sample the spectrum differently. Nebular emission lines, AGN, and absorption by the intergalactic medium are not included here."
    },
    it: {
      "nav.about": "Chi sono", "nav.research": "Ricerca", "nav.codes": "Codici",
      "nav.publications": "Pubblicazioni", "nav.outreach": "Divulgazione", "nav.contact": "Contatti",
      "kicker": "Interattivo · Sintesi di popolazioni stellari",
      "title": "Costruisci una galassia e osserva come cambia la sua luce",
      "intro": "La luce di una galassia è la somma della luce di tutte le sue stelle, arrossata e in parte assorbita dalla polvere, che a sua volta brilla nell'infrarosso. Muovi i cursori per cambiare quando la galassia ha formato le sue stelle, quanto sono ricche di elementi pesanti, quanta polvere contiene e quanto è lontana, e osserva come risponde la sua distribuzione spettrale di energia (SED).",
      "loading": "Caricamento dei modelli stellari…",
      "error": "Non è stato possibile caricare i modelli stellari. Ricarica la pagina.",
      "presets": "Parti da",
      "preset.starforming": "Spirale che forma stelle", "preset.quiescent": "Ellittica quiescente",
      "preset.starburst": "Starburst polveroso", "preset.highz": "Galassia giovane a z = 3",
      "group.distance": "Distanza", "group.sfh": "Storia di formazione stellare",
      "group.metal": "Arricchimento chimico", "group.dust": "Polvere",
      "p.z": "Redshift", "p.mSFR": "Tasso di formazione stellare al picco", "p.mpeak": "Epoca del picco (tempo di lookback)",
      "p.mperiod": "Durata della formazione stellare", "p.mskew": "Asimmetria",
      "p.Zfinal": "Metallicità finale", "p.tau_birth": "Profondità ottica delle nubi natali",
      "p.tau_screen": "Profondità ottica della polvere diffusa", "p.alpha_SF_birth": "Riscaldamento della polvere nelle nubi natali (α)",
      "p.alpha_SF_screen": "Riscaldamento della polvere diffusa (α)",
      "u.msunyr": "M☉/anno", "u.gyr": "Gyr", "u.zsun": "Z☉",
      "tile.mstar": "Massa stellare", "tile.mformed": "Massa formata in totale",
      "tile.sfr": "Tasso di formazione stellare", "tile.ldust": "Luminosità della polvere",
      "tile.age": "Età dell'Universo a z", "tile.rmag": "Magnitudine in banda r",
      "sed.title": "Distribuzione spettrale di energia (sistema dell'osservatore)",
      "sfh.title": "Storia di formazione stellare", "zh.title": "Storia della metallicità",
      "s.total": "Totale", "s.stars": "Stelle (attenuate)", "s.dust": "Emissione della polvere",
      "s.unatt": "Stelle senza polvere", "s.bands": "Bande delle survey",
      "ax.wave": "Lunghezza d'onda osservata [µm]", "ax.flux": "Densità di flusso [Jy]",
      "ax.lookback": "Tempo di lookback [Gyr]", "ax.sfr": "SFR [M☉/anno]", "ax.z": "Metallicità [Z☉]",
      "table.summary": "Magnitudini nelle bande delle survey (tabella)", "table.band": "Banda",
      "table.wave": "Lunghezza d'onda [µm]", "table.mag": "Magnitudine AB", "table.flux": "Densità di flusso [µJy]",
      "how.title": "Come funziona",
      "how.p1": "Questa pagina esegue una versione JavaScript del nucleo di <a href=\"https://github.com/asgr/ProSpect\" target=\"_blank\" rel=\"noopener\"><em>ProSpect</em></a> (Robotham et al. 2020), il codice generativo di SED usato da <a href=\"https://arxiv.org/abs/2505.21610\" target=\"_blank\" rel=\"noopener\"><em>GalSBI-SPS</em></a>. Combina le popolazioni stellari semplici di Bruzual &amp; Charlot (2003) con una storia di formazione stellare a forma di gaussiana asimmetrica, una metallicità che cresce con la massa stellare formata, l'attenuazione da polvere a due componenti di Charlot &amp; Fall (2000) e i modelli di Dale et al. (2014) per la riemissione della polvere, con bilancio energetico tra le due.",
      "how.p2": "I modelli stellari e della polvere sono esportati direttamente da <em>ProSpect</em>, e lo spettro stellare attenuato concorda con <em>ProSpect</em> entro lo 0,1%. Le magnitudini concordano entro pochi centesimi di magnitudine, tranne quando una discontinuità spettrale netta cade all'interno di una banda, dove i due codici campionano lo spettro in modo diverso. Le righe di emissione nebulare, gli AGN e l'assorbimento del mezzo intergalattico non sono inclusi."
    }
  };

  var lang = "en";
  try {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (q === "it" || q === "en") lang = q;
  } catch (e) { /* keep default */ }
  function t(key) { return I18N[lang][key] || I18N.en[key] || key; }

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

  // ---------------------------------------------------------------- parameters
  var ZSUN = 0.02;
  var PARAMS = [
    { group: "group.distance", items: [
      { id: "z", min: 0.01, max: 6, step: 0.01, fmt: function (v) { return v.toFixed(2); } }
    ] },
    { group: "group.sfh", items: [
      { id: "mSFR", log: true, min: 0.1, max: 500, unit: "u.msunyr", fmt: function (v) { return sig(v, 2); } },
      { id: "mpeak", min: 0, max: 13, step: 0.1, unit: "u.gyr", fmt: function (v) { return v.toFixed(1); } },
      { id: "mperiod", min: 0.2, max: 6, step: 0.1, unit: "u.gyr", fmt: function (v) { return v.toFixed(1); } },
      { id: "mskew", min: -1, max: 1, step: 0.05, fmt: function (v) { return v.toFixed(2); } }
    ] },
    { group: "group.metal", items: [
      { id: "Zfinal", log: true, min: 0.001, max: 0.05, unit: "u.zsun", fmt: function (v) { return sig(v / ZSUN, 2); } }
    ] },
    { group: "group.dust", items: [
      { id: "tau_birth", min: 0, max: 4, step: 0.05, fmt: function (v) { return v.toFixed(2); } },
      { id: "tau_screen", min: 0, max: 2, step: 0.01, fmt: function (v) { return v.toFixed(2); } },
      { id: "alpha_SF_birth", min: 0.1, max: 4, step: 0.05, fmt: function (v) { return v.toFixed(2); } },
      { id: "alpha_SF_screen", min: 0.1, max: 4, step: 0.05, fmt: function (v) { return v.toFixed(2); } }
    ] }
  ];
  var PRESETS = {
    starforming: { z: 0.1, mSFR: 8, mpeak: 6, mperiod: 4, mskew: 0.3, Zfinal: 0.02, tau_birth: 1, tau_screen: 0.3, alpha_SF_birth: 1, alpha_SF_screen: 3 },
    quiescent: { z: 0.1, mSFR: 60, mpeak: 11, mperiod: 1, mskew: 0, Zfinal: 0.03, tau_birth: 0.5, tau_screen: 0.05, alpha_SF_birth: 1, alpha_SF_screen: 3 },
    starburst: { z: 0.5, mSFR: 150, mpeak: 0.1, mperiod: 0.5, mskew: 0, Zfinal: 0.02, tau_birth: 3, tau_screen: 1, alpha_SF_birth: 0.8, alpha_SF_screen: 2 },
    highz: { z: 3, mSFR: 40, mpeak: 0.2, mperiod: 0.6, mskew: 0.2, Zfinal: 0.004, tau_birth: 1, tau_screen: 0.2, alpha_SF_birth: 1, alpha_SF_screen: 2.5 }
  };
  var state = Object.assign({}, PRESETS.starforming);
  var inputs = {};

  function sig(v, n) {
    if (!isFinite(v)) return "–";
    if (v === 0) return "0";
    var d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
    return v.toFixed(Math.min(d, 6));
  }
  function sci(v, n) {
    if (!(v > 0)) return "0";
    var e = Math.floor(Math.log10(v));
    if (e >= -2 && e < 4) return sig(v, n);
    return (v / Math.pow(10, e)).toFixed(n - 1) + " × 10" + sup(e);
  }
  function sup(e) {
    var map = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
    return String(e).split("").map(function (c) { return map[c]; }).join("");
  }

  function toSlider(p, v) { return p.log ? Math.log10(v) : v; }
  function fromSlider(p, s) { return p.log ? Math.pow(10, s) : s; }

  function buildControls() {
    var host = document.getElementById("sps-sliders");
    PARAMS.forEach(function (g) {
      var fs = document.createElement("fieldset");
      fs.className = "sps-group";
      var lg = document.createElement("legend");
      lg.className = "sps-group-title";
      lg.setAttribute("data-i18n", g.group);
      lg.textContent = t(g.group);
      fs.appendChild(lg);
      g.items.forEach(function (p) {
        var row = document.createElement("div");
        row.className = "sps-slider";
        var label = document.createElement("label");
        label.setAttribute("for", "sl-" + p.id);
        var name = document.createElement("span");
        name.setAttribute("data-i18n", "p." + p.id);
        name.textContent = t("p." + p.id);
        var out = document.createElement("output");
        out.setAttribute("for", "sl-" + p.id);
        label.appendChild(name);
        label.appendChild(out);
        var input = document.createElement("input");
        input.type = "range";
        input.id = "sl-" + p.id;
        input.min = toSlider(p, p.min);
        input.max = toSlider(p, p.max);
        input.step = p.log ? 0.01 : p.step;
        input.addEventListener("input", function () {
          state[p.id] = fromSlider(p, parseFloat(input.value));
          schedule();
        });
        row.appendChild(label);
        row.appendChild(input);
        fs.appendChild(row);
        inputs[p.id] = { p: p, input: input, out: out };
      });
      host.appendChild(fs);
    });
    document.querySelectorAll("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        state = Object.assign({}, PRESETS[b.getAttribute("data-preset")]);
        syncControls();
        schedule();
      });
    });
  }

  function syncControls() {
    Object.keys(inputs).forEach(function (id) {
      var c = inputs[id];
      c.input.value = toSlider(c.p, state[id]);
    });
  }
  function updateReadouts() {
    Object.keys(inputs).forEach(function (id) {
      var c = inputs[id];
      var txt = c.p.fmt(state[id]) + (c.p.unit ? " " + t(c.p.unit) : "");
      c.out.textContent = txt;
      c.input.setAttribute("aria-valuetext", txt);
    });
  }

  // ---------------------------------------------------------------- charts
  var NS = "http://www.w3.org/2000/svg";
  var SERIES = [
    { key: "unattenuated", label: "s.unatt", color: "#a06be0", dash: "5 4", width: 1.5 },
    { key: "stars", label: "s.stars", color: "#2f95d6", width: 2 },
    { key: "dust", label: "s.dust", color: "#d9741f", width: 2 },
    { key: "total", label: "s.total", color: "#e5e7eb", width: 2 }
  ];
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /** A small SVG line chart with axes, crosshair and tooltip. */
  function Chart(host, opt) {
    var self = this;
    this.host = host;
    this.opt = opt;
    this.W = opt.width; this.H = opt.height;
    this.m = opt.margin;
    this.svg = el("svg", { viewBox: "0 0 " + this.W + " " + this.H, role: "img", "aria-label": opt.ariaLabel() }, null);
    host.appendChild(this.svg);
    var id = "clip-" + host.id;
    var defs = el("defs", {}, this.svg);
    var cp = el("clipPath", { id: id }, defs);
    el("rect", { x: this.m.l, y: this.m.t, width: this.W - this.m.l - this.m.r, height: this.H - this.m.t - this.m.b }, cp);
    this.gAxes = el("g", { class: "sps-axes" }, this.svg);
    this.gData = el("g", { "clip-path": "url(#" + id + ")" }, this.svg);
    this.cross = el("line", { class: "sps-cross", y1: this.m.t, y2: this.H - this.m.b, visibility: "hidden" }, this.svg);
    this.tip = document.createElement("div");
    this.tip.className = "sps-tip";
    this.tip.hidden = true;
    host.appendChild(this.tip);
    var hit = el("rect", { x: this.m.l, y: this.m.t, width: this.W - this.m.l - this.m.r, height: this.H - this.m.t - this.m.b, fill: "transparent" }, this.svg);
    function move(ev) {
      var r = self.svg.getBoundingClientRect();
      var px = ((ev.clientX - r.left) / r.width) * self.W;
      if (!self.hover) return;
      var info = self.hover(self.xInv(px));
      if (!info) return;
      var cx = self.xPix(info.x);
      self.cross.setAttribute("x1", cx); self.cross.setAttribute("x2", cx);
      self.cross.setAttribute("visibility", "visible");
      self.tip.innerHTML = info.html;
      self.tip.hidden = false;
      var left = (cx / self.W) * r.width;
      var flip = left > r.width * 0.6;
      self.tip.style.left = flip ? "" : left + 12 + "px";
      self.tip.style.right = flip ? r.width - left + 12 + "px" : "";
    }
    function leave() { self.cross.setAttribute("visibility", "hidden"); self.tip.hidden = true; }
    hit.addEventListener("pointermove", move);
    hit.addEventListener("pointerdown", move);
    hit.addEventListener("pointerleave", leave);
  }
  Chart.prototype.setScales = function (x0, x1, y0, y1) {
    this.x0 = x0; this.x1 = x1; this.y0 = y0; this.y1 = y1;
  };
  Chart.prototype.xPix = function (x) { return this.m.l + ((x - this.x0) / (this.x1 - this.x0)) * (this.W - this.m.l - this.m.r); };
  Chart.prototype.yPix = function (y) { return this.H - this.m.b - ((y - this.y0) / (this.y1 - this.y0)) * (this.H - this.m.t - this.m.b); };
  Chart.prototype.xInv = function (px) { return this.x0 + ((px - this.m.l) / (this.W - this.m.l - this.m.r)) * (this.x1 - this.x0); };
  Chart.prototype.axes = function (xticks, yticks, xlabel, ylabel) {
    var g = this.gAxes, m = this.m, self = this;
    while (g.firstChild) g.removeChild(g.firstChild);
    yticks.forEach(function (tk) {
      var y = self.yPix(tk.v);
      el("line", { class: "sps-grid", x1: m.l, x2: self.W - m.r, y1: y, y2: y }, g);
      el("text", { class: "sps-tick", x: m.l - 8, y: y + 4, "text-anchor": "end" }, g).textContent = tk.label;
    });
    xticks.forEach(function (tk) {
      var x = self.xPix(tk.v);
      el("line", { class: "sps-grid", x1: x, x2: x, y1: self.H - m.b, y2: self.H - m.b + 5 }, g);
      el("text", { class: "sps-tick", x: x, y: self.H - m.b + 19, "text-anchor": "middle" }, g).textContent = tk.label;
    });
    el("line", { class: "sps-axis", x1: m.l, x2: self.W - m.r, y1: self.H - m.b, y2: self.H - m.b }, g);
    el("text", { class: "sps-axis-label", x: (m.l + self.W - m.r) / 2, y: self.H - 6, "text-anchor": "middle" }, g).textContent = xlabel;
    el("text", { class: "sps-axis-label", x: m.l - 8, y: m.t - 10, "text-anchor": "start" }, g).textContent = ylabel;
  };
  Chart.prototype.path = function (key, xs, ys, style) {
    this.paths = this.paths || {};
    var p = this.paths[key];
    if (!p) {
      p = this.paths[key] = el("path", { fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round" }, this.gData);
    }
    p.setAttribute("stroke", style.color);
    p.setAttribute("stroke-width", style.width || 2);
    if (style.dash) p.setAttribute("stroke-dasharray", style.dash);
    var d = "", pen = false, lo = this.y0 - (this.y1 - this.y0);
    for (var i = 0; i < xs.length; i++) {
      var x = xs[i], y = ys[i];
      if (!isFinite(x) || !isFinite(y)) { pen = false; continue; }
      if (y < lo) y = lo;
      d += (pen ? "L" : "M") + this.xPix(x).toFixed(1) + " " + this.yPix(y).toFixed(1);
      pen = true;
    }
    p.setAttribute("d", d);
  };

  var sedChart, sfhChart, zhChart, engine, last;

  function buildCharts() {
    // size the viewBox to the rendered width so axis text stays legible on phones
    function hostWidth(id, fallback) {
      var w = Math.round(document.getElementById(id).clientWidth);
      return w > 0 ? Math.max(320, Math.min(w, 900)) : fallback;
    }
    var sedW = hostWidth("sed-plot", 760), smallW = hostWidth("sfh-plot", 370);
    sedChart = new Chart(document.getElementById("sed-plot"), {
      width: sedW, height: Math.max(280, Math.round(sedW * 0.53)), margin: { l: 56, r: 16, t: 30, b: 46 },
      ariaLabel: function () { return t("sed.title"); }
    });
    sedChart.gBands = el("g", { "clip-path": "url(#clip-sed-plot)" }, sedChart.svg);
    sedChart.svg.insertBefore(sedChart.gBands, sedChart.cross);
    sfhChart = new Chart(document.getElementById("sfh-plot"), {
      width: smallW, height: 230, margin: { l: 50, r: 14, t: 30, b: 46 },
      ariaLabel: function () { return t("sfh.title"); }
    });
    zhChart = new Chart(document.getElementById("zh-plot"), {
      width: smallW, height: 230, margin: { l: 50, r: 14, t: 30, b: 46 },
      ariaLabel: function () { return t("zh.title"); }
    });

    sedChart.hover = function (lx) {
      if (!last) return null;
      var w = last.logWave, i = 0, best = Infinity;
      for (var k = 0; k < w.length; k++) { var d = Math.abs(w[k] - lx); if (d < best) { best = d; i = k; } }
      var um = Math.pow(10, w[i]);
      var rows = SERIES.slice().reverse().map(function (s) {
        var v = last.res.flux[s.key][i];
        return "<div class=\"sps-tip-row\"><span class=\"sps-swatch\" style=\"background:" + s.color + "\"></span>" +
          "<span>" + t(s.label) + "</span><strong>" + sci(v, 3) + " Jy</strong></div>";
      }).join("");
      var tot = last.res.flux.total[i];
      var mag = tot > 0 ? (-2.5 * Math.log10(tot) + 8.9).toFixed(2) : "–";
      return { x: w[i], html: "<div class=\"sps-tip-head\">λ = " + sig(um, 3) + " µm · AB " + mag + "</div>" + rows };
    };
    sfhChart.hover = function (x) {
      if (!last) return null;
      x = Math.max(0, Math.min(last.res.ageUniverse / 1e9, x));
      var v = SPSEngine.sfrSnormTrunc(x * 1e9, last.q);
      return { x: x, html: "<div class=\"sps-tip-head\">" + x.toFixed(2) + " Gyr</div><div class=\"sps-tip-row\"><span>SFR</span><strong>" + sig(v, 3) + " " + t("u.msunyr") + "</strong></div>" };
    };
    zhChart.hover = function (x) {
      if (!last) return null;
      var s = last.res.sfh, i = 0, best = Infinity;
      for (var k = 0; k < s.length; k++) { var d = Math.abs(s[k].age / 1e9 - x); if (d < best) { best = d; i = k; } }
      return { x: s[i].age / 1e9, html: "<div class=\"sps-tip-head\">" + (s[i].age / 1e9).toFixed(2) + " Gyr</div><div class=\"sps-tip-row\"><span>Z</span><strong>" + sig(s[i].Z / ZSUN, 2) + " " + t("u.zsun") + "</strong></div>" };
    };

    var legend = document.getElementById("sps-legend");
    SERIES.slice().reverse().forEach(function (s) {
      var item = document.createElement("span");
      item.className = "sps-legend-item";
      item.innerHTML = "<span class=\"sps-swatch" + (s.dash ? " sps-swatch-dash" : "") + "\" style=\"--c:" + s.color + ";background:" + (s.dash ? "none" : s.color) + "\"></span><span data-i18n=\"" + s.label + "\">" + t(s.label) + "</span>";
      legend.appendChild(item);
    });
    var b = document.createElement("span");
    b.className = "sps-legend-item";
    b.innerHTML = "<span class=\"sps-swatch sps-swatch-dot\"></span><span data-i18n=\"s.bands\">" + t("s.bands") + "</span>";
    legend.appendChild(b);
  }

  function niceMax(v) {
    if (!(v > 0)) return 1;
    var e = Math.pow(10, Math.floor(Math.log10(v)));
    var f = v / e;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e;
  }
  function linTicks(max, n, fmt) {
    var out = [];
    for (var i = 0; i <= n; i++) out.push({ v: (max * i) / n, label: fmt((max * i) / n) });
    return out;
  }

  var TILES = [
    { key: "tile.mstar", get: function (r) { return sci(r.stellarMass, 2) + " M☉"; } },
    { key: "tile.mformed", get: function (r) { return sci(r.massFormed, 2) + " M☉"; } },
    { key: "tile.sfr", get: function (r) { return sci(r.sfr, 2) + " " + t("u.msunyr"); } },
    { key: "tile.ldust", get: function (r) { return sci(r.lumDustBirth + r.lumDustScreen, 2) + " L☉"; } },
    { key: "tile.age", get: function (r) { return (r.ageUniverse / 1e9).toFixed(2) + " " + t("u.gyr"); } },
    { key: "tile.rmag", get: function (r) {
      var m = r.mags.filter(function (x) { return x.name === "r_LSST"; })[0];
      return m && isFinite(m.mag) ? m.mag.toFixed(2) : "–";
    } }
  ];
  function buildTiles() {
    var host = document.getElementById("sps-tiles");
    TILES.forEach(function (tile) {
      var d = document.createElement("div");
      d.className = "sps-tile";
      d.innerHTML = "<span class=\"sps-tile-label\" data-i18n=\"" + tile.key + "\">" + t(tile.key) + "</span><span class=\"sps-tile-value\"></span>";
      host.appendChild(d);
      tile.el = d.querySelector(".sps-tile-value");
    });
  }

  function render() {
    var res = engine.compute(state);
    var n = res.wave.length, logWave = new Float64Array(n), k;
    for (k = 0; k < n; k++) logWave[k] = Math.log10(res.wave[k] / 1e4);
    last = { res: res, logWave: logWave,
      q: { mSFR: state.mSFR, mpeak: state.mpeak, mperiod: state.mperiod, mskew: state.mskew, magemax: res.magemax } };

    // --- SED: log-log, x fixed at 0.1-1000 micron, y spans 6 decades below the peak
    var peak = 0;
    for (k = 0; k < n; k++) if (logWave[k] >= -1 && logWave[k] <= 3 && res.flux.total[k] > peak) peak = res.flux.total[k];
    var yTop = Math.ceil(Math.log10(peak || 1e-9) + 0.15);
    sedChart.setScales(-1, 3, yTop - 6, yTop);
    var yt = [];
    for (var e = yTop - 6; e <= yTop; e++) yt.push({ v: e, label: "10" + sup(e) });
    sedChart.axes([{ v: -1, label: "0.1" }, { v: 0, label: "1" }, { v: 1, label: "10" }, { v: 2, label: "100" }, { v: 3, label: "1000" }],
      yt, t("ax.wave"), t("ax.flux"));
    SERIES.forEach(function (s) {
      var ys = new Float64Array(n), f = res.flux[s.key];
      for (var k = 0; k < n; k++) ys[k] = f[k] > 0 ? Math.log10(f[k]) : NaN;
      sedChart.path(s.key, logWave, ys, s);
    });
    var gb = sedChart.gBands;
    while (gb.firstChild) gb.removeChild(gb.firstChild);
    var tbody = document.getElementById("sps-mag-body");
    tbody.innerHTML = "";
    res.mags.forEach(function (m) {
      var label = m.name.replace("_", " ");
      if (m.jansky > 0) {
        var c = el("circle", { class: "sps-band", cx: sedChart.xPix(Math.log10(m.cenwave / 1e4)), cy: sedChart.yPix(Math.log10(m.jansky)), r: 4.5 }, gb);
        el("title", {}, c).textContent = label + ": AB " + m.mag.toFixed(2);
      }
      var tr = document.createElement("tr");
      tr.innerHTML = "<td>" + label + "</td><td>" + sig(m.cenwave / 1e4, 3) + "</td><td>" +
        (isFinite(m.mag) ? m.mag.toFixed(2) : "–") + "</td><td>" + sci(m.jansky * 1e6, 3) + "</td>";
      tbody.appendChild(tr);
    });

    // --- SFH and metallicity history against lookback time
    var tmax = res.ageUniverse / 1e9, N = 240, xs = new Float64Array(N + 1), ys = new Float64Array(N + 1), smax = 0;
    for (k = 0; k <= N; k++) {
      xs[k] = (tmax * k) / N;
      ys[k] = SPSEngine.sfrSnormTrunc(xs[k] * 1e9, last.q);
      if (ys[k] > smax) smax = ys[k];
    }
    var xmaxNice = Math.ceil(tmax);
    var xt = linTicks(xmaxNice, xmaxNice <= 7 ? xmaxNice : Math.ceil(xmaxNice / 2), function (v) { return String(Math.round(v * 10) / 10); });
    if (xmaxNice > 7) xt = xt.map(function (tk, i) { return { v: i * 2, label: String(i * 2) }; }).filter(function (tk) { return tk.v <= xmaxNice; });
    var sTop = niceMax(smax * 1.05);
    sfhChart.setScales(0, xmaxNice, 0, sTop);
    sfhChart.axes(xt, linTicks(sTop, 4, function (v) { return sig(v, 2); }), t("ax.lookback"), t("ax.sfr"));
    sfhChart.path("sfr", xs, ys, { color: "#2f95d6", width: 2 });

    var zx = res.sfh.map(function (s) { return s.age / 1e9; });
    var zy = res.sfh.map(function (s) { return s.Z / ZSUN; });
    var zTop = niceMax(Math.max.apply(null, zy) * 1.05);
    zhChart.setScales(0, xmaxNice, 0, zTop);
    zhChart.axes(xt, linTicks(zTop, 4, function (v) { return sig(v, 2); }), t("ax.lookback"), t("ax.z"));
    zhChart.path("z", zx, zy, { color: "#2f95d6", width: 2 });

    TILES.forEach(function (tile) { tile.el.textContent = tile.get(res); });
    updateReadouts();
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(function () { pending = false; render(); });
  }

  // ---------------------------------------------------------------- load
  var base = "assets/data/sps/";
  function get(url, type) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ": " + r.status);
      return type === "json" ? r.json() : r.arrayBuffer();
    });
  }
  Promise.all([get(base + "meta.json", "json"), get(base + "ssp_bc03lr.u16"), get(base + "dale.f32")])
    .then(function (d) {
      engine = SPSEngine.create(d[0], d[1], d[2]);
      buildControls();
      buildTiles();
      document.getElementById("sps-status").hidden = true;
      document.getElementById("sps-layout").hidden = false;
      buildCharts();
      syncControls();
      render();
    })
    .catch(function (err) {
      var s = document.getElementById("sps-status");
      s.setAttribute("data-i18n", "error");
      s.textContent = t("error");
      if (window.console) console.error(err);
    });
})();
