#!/usr/bin/env node
// Compare assets/js/sps-engine.js against reference SEDs produced by
// tools/validate_sps_engine.R (see that file for usage).
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const SPS = require(path.join(root, "assets/js/sps-engine.js"));
const dir = path.join(root, "assets/data/sps");
const buf = (f) => { const b = fs.readFileSync(path.join(dir, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const engine = SPS.create(JSON.parse(fs.readFileSync(path.join(dir, "meta.json"))), buf("ssp_bc03lr.u16"), buf("dale.f32"));
const ref = JSON.parse(fs.readFileSync(process.argv[2]));
const pct = (a) => (100 * a).toFixed(3) + "%";
const interp = (x, y, xo) => { let j = 0; while (j < x.length - 2 && x[j + 1] < xo) j++; const t = (xo - x[j]) / (x[j + 1] - x[j]); return y[j] + t * (y[j + 1] - y[j]); };
let worst = 0;
ref.forEach((c, n) => {
  const t0 = process.hrtime.bigint();
  const r = engine.compute(c.params);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  let maxRest = 0;
  for (let k = 0; k < c.restWave.length; k++) {
    if (c.restWave[k] !== r.restWave[k]) throw new Error("wavelength grids differ");
    if (c.lumAtten[k] > 0) maxRest = Math.max(maxRest, Math.abs(r.lumAtten[k] / c.lumAtten[k] - 1));
  }
  // total observed SED, compared between 0.1 and 500 micron (observed frame)
  let maxTot = 0, sum = 0, cnt = 0;
  for (let k = 0; k < r.wave.length; k++) {
    const w = r.wave[k];
    if (w < 1e3 || w > 5e6 || w < c.finalWave[0] || r.flux.total[k] <= 0) continue;
    const f = interp(c.finalWave, c.finalFlux, w);
    if (!(f > 0)) continue;
    const d = Math.abs(r.flux.total[k] / f - 1);
    maxTot = Math.max(maxTot, d); sum += d; cnt++;
  }
  const dm = r.mags.map((m, i) => m.jansky > 0 && c.photom[i] > 0 ? -2.5 * Math.log10(m.jansky / c.photom[i]) : 0);
  const maxDm = Math.max(...dm.map(Math.abs));
  worst = Math.max(worst, maxDm);
  console.log(`case ${n + 1} (z=${c.params.z}): ${ms.toFixed(1)} ms | rest-frame attenuated stars max dev ${pct(maxRest)}` +
    ` | mass formed ${pct(r.massFormed / c.masstot - 1)} | L_dust birth ${pct(c.lumtotBirth ? r.lumDustBirth / c.lumtotBirth - 1 : 0)}` +
    ` screen ${pct(c.lumtotScreen ? r.lumDustScreen / c.lumtotScreen - 1 : 0)} | SFR ${pct(r.sfr / c.SFRburst - 1)}` +
    ` | total SED mean/max dev ${pct(sum / cnt)}/${pct(maxTot)} | max |dmag| ${maxDm.toFixed(4)}`);
});
console.log("worst magnitude difference over all cases and bands:", worst.toFixed(4), "mag");
