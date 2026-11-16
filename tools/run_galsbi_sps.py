#!/usr/bin/env python
"""Generate the GalSBI-SPS intrinsic catalogue used by the sampling animation.

    POT_BACKEND_DISABLE_TENSORFLOW=1 python tools/run_galsbi_sps.py /path/to/output/prefix
    python tools/export_galsbi_catalogue.py /path/to/output/prefix

Model: Tortorelli+25 fiducial parameters (model index 0), one HEALPix pixel
(nside 64), with
  - star formation history:  tortorelli25_snorm_trunc
  - dust attenuation:        two_population_diffuse_dust
  - size model:              nedkova21_binned
"""
# scipy and numba have to be imported before torch to avoid an OpenMP clash on macOS
import scipy.special, scipy.linalg, scipy.optimize, scipy.interpolate, scipy.stats  # noqa: E401,F401,I001
import numba  # noqa: F401
import torch  # noqa: F401
import sys

from galsbi import GalSBI

MODELS = dict(
    sfh_population_model="tortorelli25_snorm_trunc",
    dust_attenuation_population_model="two_population_diffuse_dust",
    size_model="nedkova21_binned",
)

if __name__ == "__main__":
    model = GalSBI("Tortorelli+25")
    model.generate_catalog(mode="intrinsic", file_name=sys.argv[1], **MODELS)
