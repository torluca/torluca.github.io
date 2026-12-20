#!/usr/bin/env python
"""Export small sky patches of a GalSBI-SPS catalogue for galsbi.html.

    python tools/export_galsbi_catalogue.py /path/to/output/prefix

Reads the per-band intrinsic catalogues written by tools/run_galsbi_sps.py and
writes assets/data/galsbi/patches.json: N_PATCH rectangular patches of
PATCH_W x PATCH_H arcmin with every galaxy the model produced inside them.
"""
import json
import os
import sys

import h5py
import numpy as np

PATCH_W, PATCH_H = 3.0, 2.0   # arcmin
N_SIDE = 3                    # N_SIDE x N_SIDE patches around the pixel centre
PIXSCALE = 0.168              # arcsec / pixel (galsbi.ucat.config.common)
BANDS = ["g", "r", "i", "z", "y"]
MODELS = {
    "model": "Tortorelli+25 (fiducial parameters)",
    "sfh_population_model": "tortorelli25_snorm_trunc",
    "dust_attenuation_population_model": "two_population_diffuse_dust",
    "size_model": "nedkova21_binned",
}

prefix = sys.argv[1]
cat = {b: h5py.File(f"{prefix}_0_{b}_ucat.gal.cat", "r")["data"] for b in BANDS}
ref = cat["i"]
n_total = ref.shape[0]

# gnomonic projection around the mean direction of the catalogue
ra, dec = np.radians(ref["ra"].astype(float)), np.radians(ref["dec"].astype(float))
v = np.stack([np.cos(dec) * np.cos(ra), np.cos(dec) * np.sin(ra), np.sin(dec)], axis=1)
c = v.mean(axis=0)
c /= np.linalg.norm(c)
east = np.cross([0.0, 0.0, 1.0], c)
east /= np.linalg.norm(east)
north = np.cross(c, east)
cosd = v @ c
x = np.degrees((v @ east) / cosd) * 60.0   # arcmin
y = np.degrees((v @ north) / cosd) * 60.0

galaxy_type = ref["galaxy_type"]           # galsbi galaxy_types = ["red", "blue"]
ssfr_all = np.log10(np.maximum(ref["star_formation_rate"], 1e-6)) - ref["log10_stellar_mass"]
assert np.median(ssfr_all[galaxy_type == 0]) < np.median(ssfr_all[galaxy_type == 1])

def rnd(a, d):
    return [round(float(v), d) for v in a]

patches = []
offsets = (np.arange(N_SIDE) - (N_SIDE - 1) / 2.0)
for iy in offsets:
    for ix in offsets:
        x0, y0 = ix * (PATCH_W + 1.0), iy * (PATCH_H + 1.0)
        sel = np.flatnonzero((np.abs(x - x0) < PATCH_W / 2) & (np.abs(y - y0) < PATCH_H / 2))
        d = ref[sel]
        sfr = d["star_formation_rate"]
        patches.append({
            "n": int(sel.size),
            "x": rnd((x[sel] - x0) * 60.0, 2),            # arcsec from patch centre
            "y": rnd((y[sel] - y0) * 60.0, 2),
            "z": rnd(d["z"], 3),
            "logM": rnd(d["log10_stellar_mass"], 3),       # stellar mass formed
            "logMs": rnd(d["log10_surviv_stellar_mass"], 3),
            "logSFR": rnd(np.log10(np.maximum(sfr, 1e-6)), 3),
            "mSFR": [float(f"{v:.4g}") for v in d["mSFR"]],
            "mpeak": rnd(d["mpeak"], 3),
            "mperiod": rnd(d["mperiod"], 3),
            "mskew": rnd(d["mskew"], 3),
            "r50": rnd(d["int_r50"] * PIXSCALE, 3),        # arcsec
            "r50kpc": rnd(d["r50_phys"], 3),
            "n_sersic": rnd(d["sersic_n"], 2),
            "e1": rnd(d["int_e1"], 3),
            "e2": rnd(d["int_e2"], 3),
            "red": [int(t == 0) for t in d["galaxy_type"]],
            "logTauBirth": rnd(d["dust_attenuation"][:, 0], 3),
            "logTauScreen": rnd(d["dust_attenuation"][:, 1], 3),
            "Zgas": [float(f"{v:.3g}") for v in d["gas_metallicity"]],
            "mag": {b: rnd(cat[b][sel]["int_mag"], 2) for b in BANDS},
        })

out = {
    "source": MODELS,
    "nCatalogue": int(n_total),
    "patchArcmin": [PATCH_W, PATCH_H],
    "bands": BANDS,
    "patches": patches,
}
path = os.path.join("assets", "data", "galsbi", "patches.json")
with open(path, "w") as fh:
    json.dump(out, fh, separators=(",", ":"))
print("wrote", path, os.path.getsize(path) // 1024, "kB;", "galaxies per patch:", [p["n"] for p in patches])
