/*
 * Minimal in-browser stellar population synthesis engine.
 *
 * A JavaScript port of the core of ProSpect (Robotham et al. 2020):
 *   - BC03 (low-resolution) simple stellar populations
 *   - skewed-normal truncated star formation history (massfunc_snorm_trunc)
 *   - linear mass-mapped metallicity history (Zfunc_massmap_lin)
 *   - Charlot & Fall (2000) birth-cloud + screen attenuation
 *   - energy-balance dust re-emission with Dale et al. (2014) templates
 *
 * Not included: nebular emission lines, AGN, IGM absorption, radio continuum.
 * Templates are exported from ProSpect by tools/export_prospect_templates.R.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SPSEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var LSOL_ERG = 3.828e33;      // ProSpect .lsol_to_erg
  var MPC_CM = 3.08568e24;      // ProSpect .mpc_to_cm
  var C_MPS = 299792458;
  var C_KMS = 299792.458;
  var BIRTH_AGE = 1e7;          // yr, birth-cloud dispersal time

  // Complementary error function (Numerical Recipes erfc, fractional error < 1.2e-7)
  function erfc(x) {
    var z = Math.abs(x);
    var t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 +
      t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 +
      t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function pnorm(x, mean, sd) {
    return 0.5 * erfc(-(x - mean) / (sd * Math.SQRT2));
  }

  function simpson(f, a, b, n) {
    if (b <= a) return 0;
    var h = (b - a) / n, s = f(a) + f(b);
    for (var i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return (s * h) / 3;
  }

  // ---- Flat LCDM cosmology (ProSpect defaults H0 = 67.8, OmegaM = 0.308) ----
  function cosmology(H0, OmegaM) {
    var OmegaL = 1 - OmegaM;
    function E(z) { return Math.sqrt(OmegaM * Math.pow(1 + z, 3) + OmegaL); }
    return {
      lumDistMpc: function (z) {
        return (1 + z) * (C_KMS / H0) * simpson(function (x) { return 1 / E(x); }, 0, z, 400);
      },
      // Light travel time in Gyr. Integrated in ln(1+z) so that high z stays accurate.
      travelTimeGyr: function (z) {
        var hubbleGyr = 977.8131 / H0;
        return hubbleGyr * simpson(function (u) { return 1 / E(Math.exp(u) - 1); },
          0, Math.log(1 + z), 400);
      }
    };
  }

  // ---- Star formation history: ProSpect massfunc_snorm_trunc ----
  // age: lookback time in yr; returns SFR in Msun/yr
  function sfrSnormTrunc(age, p) {
    var mpeak = p.mpeak * 1e9, mperiod = p.mperiod * 1e9, magemax = p.magemax * 1e9;
    if (age < 1e5) age = 1e5;
    if (age > magemax) return 0;
    var X = (age - mpeak) / mperiod;
    var Y = X * Math.pow(Math.exp(p.mskew), Math.asinh(X));
    var v = p.mSFR * Math.exp(-(Y * Y) / 2);
    var timetrunc = Math.abs(magemax - mpeak);
    var mtrunc = p.mtrunc === undefined ? 2 : p.mtrunc;
    if (timetrunc > 0) {
      v *= 1 - pnorm(age, mpeak + timetrunc / mtrunc, timetrunc / (2 * mtrunc));
    }
    return v > 0 ? v : 0;
  }

  // ---- Metallicity history: ProSpect Zfunc_massmap_lin ----
  // Returns a function age[yr] -> Z
  function zfuncMassmapLin(p) {
    var Zagemax = p.magemax * 1e9;
    var sfr = function (a) { return sfrSnormTrunc(a, p); };
    var masssum = simpson(sfr, 0, Zagemax, 4000);
    if (!(masssum > 0)) return function () { return p.Zfinal; };
    var step = 1e8, n = Math.floor((Zagemax + step) / step) + 1;
    var cdf = new Float64Array(n), cum = 0;
    for (var i = 0; i < n; i++) {
      cum += sfr(i * step) * step;
      var c = 1 - cum / masssum;
      cdf[i] = c < 0 ? 0 : c > 1 ? 1 : c;
    }
    return function (age) {
      if (age > Zagemax) return p.Zstart;
      var x = age / step, i0 = Math.floor(x);
      if (i0 >= n - 1) return p.Zstart;
      var f = cdf[i0] + (cdf[i0 + 1] - cdf[i0]) * (x - i0);
      var Z = p.Zstart + f * (p.Zfinal - p.Zstart);
      return Z < p.Zstart ? p.Zstart : Z;
    };
  }

  // log-log interpolation of (x, y) onto xo; 0 outside the range
  function interpLogLog(x, y, xo, out) {
    var j = 0, n = x.length;
    for (var i = 0; i < xo.length; i++) {
      var w = xo[i];
      if (w < x[0] || w > x[n - 1]) { out[i] = 0; continue; }
      while (j < n - 2 && x[j + 1] < w) j++;
      var y0 = y[j], y1 = y[j + 1];
      if (y0 <= 0 || y1 <= 0) {
        out[i] = y0 + ((y1 - y0) * (w - x[j])) / (x[j + 1] - x[j]);
      } else {
        var t = Math.log(w / x[j]) / Math.log(x[j + 1] / x[j]);
        out[i] = y0 * Math.pow(y1 / y0, t);
      }
    }
    return out;
  }

  /**
   * meta: parsed meta.json; sspBuf / daleBuf: ArrayBuffers of the binary files.
   */
  function create(meta, sspBuf, daleBuf) {
    var nZ = meta.Z.length, nAge = meta.age.length, nW = meta.wave.length;
    var nOut = meta.waveOut.length, nAlpha = meta.daleAlpha.length;
    var wave = Float64Array.from(meta.wave);
    var waveOut = Float64Array.from(meta.waveOut);
    var age = meta.age, ageW = meta.ageWeights;

    // decode log-quantised SSPs
    var codes = new Uint16Array(sspBuf);
    if (codes.length !== nZ * nAge * nW) throw new Error("SSP file has unexpected size");
    var ssp = new Float32Array(codes.length);
    for (var k = 0; k < codes.length; k++) {
      ssp[k] = codes[k] === 0 ? 0 : Math.pow(10, meta.sspLogMin + (codes[k] - 1) * meta.sspLogStep);
    }
    var dale = new Float32Array(daleBuf);
    if (dale.length !== nAlpha * nOut) throw new Error("Dale file has unexpected size");

    var logZ = meta.Z.map(Math.log10);
    var qdiff = new Float64Array(nW);
    for (var i = 1; i < nW; i++) qdiff[i] = wave[i] - wave[i - 1];
    var nBirth = 0;
    for (i = 0; i < nAge; i++) if (age[i] <= BIRTH_AGE) nBirth = i + 1;

    function zWeights(Z) {
      var lz = Math.log10(Z);
      if (lz <= logZ[0]) return [0, 0, 1, 0];
      if (lz >= logZ[nZ - 1]) return [nZ - 1, nZ - 1, 1, 0];
      var j = 0;
      while (logZ[j + 1] < lz) j++;
      var t = (lz - logZ[j]) / (logZ[j + 1] - logZ[j]);
      return [j, j + 1, 1 - t, t];
    }

    function daleTemplate(alpha, out) {
      var a = meta.daleAlpha, lo, hi, wlo, whi;
      if (alpha <= a[0]) { lo = hi = 0; wlo = 1; whi = 0; }
      else if (alpha >= a[nAlpha - 1]) { lo = hi = nAlpha - 1; wlo = 1; whi = 0; }
      else {
        lo = 0;
        while (a[lo + 1] < alpha) lo++;
        hi = lo + 1;
        whi = (alpha - a[lo]) / (a[hi] - a[lo]);
        wlo = 1 - whi;
      }
      for (var i = 0; i < nOut; i++) out[i] = wlo * dale[lo * nOut + i] + whi * dale[hi * nOut + i];
      return out;
    }

    var filterNorm = meta.filters.map(function (f) {
      var s = 0;
      for (var i = 1; i < f.wave.length; i++) {
        s += 0.5 * (f.response[i] / f.wave[i] + f.response[i - 1] / f.wave[i - 1]) *
          (f.wave[i] - f.wave[i - 1]);
      }
      return s;
    });

    /**
     * p: { z, mSFR, mpeak, mperiod, mskew, magemax?, Zstart?, Zfinal,
     *      tau_birth, tau_screen, pow_birth?, pow_screen?,
     *      alpha_SF_birth?, alpha_SF_screen?, H0?, OmegaM?, unimax? }
     */
    function compute(p) {
      var cosmo = cosmology(p.H0 || 67.8, p.OmegaM || 0.308);
      var unimax = p.unimax || 13.8e9;
      var z = p.z;
      var agemax = unimax - cosmo.travelTimeGyr(z) * 1e9;
      var q = {
        mSFR: p.mSFR, mpeak: p.mpeak, mperiod: p.mperiod, mskew: p.mskew,
        magemax: p.magemax === undefined ? agemax / 1e9 : p.magemax,
        mtrunc: p.mtrunc,
        Zstart: p.Zstart === undefined ? 1e-4 : p.Zstart, Zfinal: p.Zfinal
      };
      var powB = p.pow_birth === undefined ? -0.7 : p.pow_birth;
      var powS = p.pow_screen === undefined ? -0.7 : p.pow_screen;
      var Zfunc = zfuncMassmapLin(q);

      // mass formed in each SSP age bin, and its metallicity
      var massvec = new Float64Array(nAge), Zvec = new Float64Array(nAge);
      var masstot = 0, mstar = 0, i, k;
      var young = new Float64Array(nW), old = new Float64Array(nW);
      for (i = 0; i < nAge; i++) {
        Zvec[i] = Zfunc(age[i]);
        if (age[i] > agemax) continue;
        var m = sfrSnormTrunc(age[i], q) * ageW[i];
        if (!(m > 0)) continue;
        massvec[i] = m;
        masstot += m;
        var zw = zWeights(Zvec[i]);
        var target = i < nBirth ? young : old;
        for (var s = 0; s < 2; s++) {
          var wt = m * zw[2 + s];
          if (wt === 0) continue;
          var iz = zw[s], off = (iz * nAge + i) * nW;
          for (k = 0; k < nW; k++) target[k] += wt * ssp[off + k];
          mstar += wt * meta.smstar[iz][i];
        }
      }

      // Charlot & Fall attenuation and energy balance
      var lumUn = new Float64Array(nW), lumAtt = new Float64Array(nW);
      var totUn = 0, totAfterBirth = 0, totAtt = 0;
      for (k = 0; k < nW; k++) {
        var x = wave[k] / 5500;
        var cfb = p.tau_birth > 0 ? Math.exp(-p.tau_birth * Math.pow(x, powB)) : 1;
        var cfs = p.tau_screen > 0 ? Math.exp(-p.tau_screen * Math.pow(x, powS)) : 1;
        lumUn[k] = young[k] + old[k];
        var afterBirth = young[k] * cfb + old[k];
        lumAtt[k] = afterBirth * cfs;
        totUn += qdiff[k] * lumUn[k];
        totAfterBirth += qdiff[k] * afterBirth;
        totAtt += qdiff[k] * lumAtt[k];
      }
      var lumBirth = Math.max(0, totUn - totAfterBirth);
      var lumScreen = Math.max(0, totUn - lumBirth - totAtt);

      // dust re-emission on the output grid
      var starsOut = interpLogLog(wave, lumAtt, waveOut, new Float64Array(nOut));
      var unattOut = interpLogLog(wave, lumUn, waveOut, new Float64Array(nOut));
      var dustOut = new Float64Array(nOut), tmp = new Float64Array(nOut);
      daleTemplate(p.alpha_SF_birth === undefined ? 1 : p.alpha_SF_birth, tmp);
      for (k = 0; k < nOut; k++) dustOut[k] = tmp[k] * lumBirth;
      daleTemplate(p.alpha_SF_screen === undefined ? 3 : p.alpha_SF_screen, tmp);
      for (k = 0; k < nOut; k++) dustOut[k] += tmp[k] * lumScreen;

      // observed frame: wavelength in Angstrom, f_nu in Jy
      var dl = cosmo.lumDistMpc(z) * MPC_CM;
      var norm = LSOL_ERG / (4 * Math.PI * dl * dl) / (1 + z);
      var waveObs = new Float64Array(nOut);
      var out = { total: new Float64Array(nOut), stars: new Float64Array(nOut),
                  dust: new Float64Array(nOut), unattenuated: new Float64Array(nOut) };
      for (k = 0; k < nOut; k++) {
        waveObs[k] = waveOut[k] * (1 + z);
        var toJy = norm * (1e-10 * waveObs[k] * waveObs[k]) / C_MPS / 1e-23;
        out.stars[k] = starsOut[k] * toJy;
        out.dust[k] = dustOut[k] * toJy;
        out.unattenuated[k] = unattOut[k] * toJy;
        out.total[k] = out.stars[k] + out.dust[k];
      }

      // photon-weighted AB magnitudes
      var mags = meta.filters.map(function (f, fi) {
        var fnu = interpLogLog(waveObs, out.total, f.wave, new Float64Array(f.wave.length));
        var sum = 0;
        for (var i = 1; i < f.wave.length; i++) {
          sum += 0.5 * (f.response[i] * fnu[i] / f.wave[i] +
            f.response[i - 1] * fnu[i - 1] / f.wave[i - 1]) * (f.wave[i] - f.wave[i - 1]);
        }
        var jy = sum / filterNorm[fi];
        return { name: f.name, cenwave: f.cenwave, jansky: jy,
                 mag: jy > 0 ? -2.5 * Math.log10(jy) + 8.9 : NaN };
      });

      var sfrNow = simpson(function (a) { return sfrSnormTrunc(a, q); }, 0, 1e8, 200) / 1e8;
      var sfh = [];
      for (i = 0; i < nAge; i++) {
        if (age[i] <= agemax) sfh.push({ age: age[i], sfr: massvec[i] / ageW[i], Z: Zvec[i] });
      }

      return {
        wave: waveObs, flux: out, mags: mags, sfh: sfh,
        restWave: wave, lumAtten: lumAtt, lumUnatten: lumUn,
        massFormed: masstot, stellarMass: mstar, sfr: sfrNow,
        lumDustBirth: lumBirth, lumDustScreen: lumScreen, lumBol: totUn,
        ageUniverse: agemax, magemax: q.magemax
      };
    }

    return { compute: compute, meta: meta };
  }

  return { create: create, sfrSnormTrunc: sfrSnormTrunc, cosmology: cosmology };
});
