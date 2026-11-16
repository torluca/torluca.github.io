#!/usr/bin/env python
"""Build the sprite atlas of real galaxies used by assets/js/flythrough.js.

    python tools/build_galaxy_atlas.py /path/to/heic0406a.jpg

Input: the Hubble Ultra Deep Field, "large" JPEG from
https://esahubble.org/images/heic0406a/ (6200 x 6200 px).
Credit: NASA, ESA, S. Beckwith (STScI) and the HUDF Team.

The largest galaxies are segmented, isolated from their neighbours, background
subtracted and written on a black COLS x ROWS grid of TILE px tiles to
assets/images/hudf_galaxies.jpg. The background script draws the tiles with
additive blending, so black is transparent.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

COLS, ROWS, TILE = 8, 6, 160
Image.MAX_IMAGE_PIXELS = None

img = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(np.float32)
lum = img.max(axis=2)
smooth = ndi.gaussian_filter(lum, 3)
bkg = np.median(smooth)
noise = 1.4826 * np.median(np.abs(smooth - bkg))
labels, n = ndi.label(smooth > bkg + max(6 * noise, 6))
slices = ndi.find_objects(labels)
areas = ndi.sum(np.ones_like(labels, dtype=np.float32), labels, index=np.arange(1, n + 1))

cands = []
H, W = lum.shape
for idx in np.argsort(areas)[::-1]:
    sl = slices[idx]
    h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
    size = max(h, w)
    if size < 45:
        break
    if sl[0].start < 5 or sl[1].start < 5 or sl[0].stop > H - 5 or sl[1].stop > W - 5:
        continue
    obj = labels[sl] == idx + 1
    # reject stars: saturated cores with diffraction spikes fill their bounding box poorly
    fill = obj.sum() / (h * w)
    peak = lum[sl][obj].max()
    if fill < 0.28 or (peak >= 254 and (lum[sl][obj] >= 254).sum() > 0.02 * obj.sum()):
        continue
    cands.append((idx, sl, size))
    if len(cands) == COLS * ROWS:
        break
print(f"{n} detections, kept {len(cands)}, sizes {cands[0][2]}..{cands[-1][2]} px")

atlas = np.zeros((ROWS * TILE, COLS * TILE, 3), dtype=np.float32)
for k, (idx, sl, size) in enumerate(cands):
    cy, cx = ndi.center_of_mass(labels[sl] == idx + 1)
    cy, cx = int(cy + sl[0].start), int(cx + sl[1].start)
    half = int(size * 0.75)
    y0, y1, x0, x1 = cy - half, cy + half, cx - half, cx + half
    pad = [(max(0, -y0), max(0, y1 - H)), (max(0, -x0), max(0, x1 - W))]
    box = (slice(max(0, y0), min(H, y1)), slice(max(0, x0), min(W, x1)))
    cut = np.pad(img[box], pad + [(0, 0)])
    own = np.pad(labels[box] == idx + 1, pad)
    # soft mask: this galaxy's footprint, grown and feathered, times a round vignette
    feather = max(2.0, size * 0.05)
    mask = np.clip(ndi.gaussian_filter(ndi.binary_dilation(own, iterations=int(feather)).astype(np.float32), feather) * 1.6, 0, 1)
    yy, xx = np.mgrid[-1:1:complex(0, cut.shape[0]), -1:1:complex(0, cut.shape[1])]
    mask *= np.clip((1.0 - np.hypot(yy, xx)) / 0.25, 0, 1)
    cut = np.clip(cut - bkg, 0, 255) * mask[..., None]
    tile = np.asarray(Image.fromarray(cut.astype(np.uint8)).resize((TILE, TILE), Image.LANCZOS))
    r, c = divmod(k, COLS)
    atlas[r * TILE:(r + 1) * TILE, c * TILE:(c + 1) * TILE] = tile

out = "assets/images/hudf_galaxies.jpg"
Image.fromarray(atlas.astype(np.uint8)).save(out, quality=86, optimize=True)
print("wrote", out)
