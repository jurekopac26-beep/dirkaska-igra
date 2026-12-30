#!/usr/bin/env python3
# The ground round the circuit from Sentinel-2 (Copernicus, 10 m; free, with the notice "Contains modified Copernicus Sentinel data 2024-2026"):
# the median of seven clear dry-season scenes (September, October) -> tla.png (10 m classes in the data's frame) + tla.json (its corner, the scenes).
#   python3 tools/lombok/s2.py     (needs numpy, scipy, pillow, tifffile, imagecodecs, pyproj; the downloads in tools/proga/raw, not in git)
# The classes: 0 the dry grass / unknown, 1 bare grey ground (asphalt or gravel: 10 m pixels do not tell them apart), 2 bare red earth, 3 green
# The circuit itself, its kerbs and painted edges (TRACK m from the line, red pixels to PAINT m) are not ground: there the nearest pixel outside them.
import json, math, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'proga'))
import numpy as np
from scipy import ndimage
from PIL import Image
from lib import s2_band
SCENES = ['2026/9/S2C_50LMR_20260913_0_L2A', '2025/10/S2B_50LMR_20251003_0_L2A', '2026/9/S2A_50LMR_20260925_0_L2A', '2025/10/S2C_50LMR_20251008_0_L2A',
          '2026/10/S2C_50LMR_20261013_0_L2A', '2026/10/S2A_50LMR_20261015_0_L2A', '2024/10/S2A_50LMR_20241013_0_L2A']
TRACK = 19; PAINT = 45; CELL = 10
J = json.load(open(os.path.join(HERE, 'lombok.json')))
a, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f); s = math.sin(math.radians(J['lat0'])); w = 1 - e2 * s * s
M = a * (1 - e2) / w ** 1.5; N = a / math.sqrt(w); C = math.cos(math.radians(J['lat0']))
L = np.array(J['line'], float).reshape(-1, 2)
x0, z0, x1, z1 = [round(v / 10) * 10 for v in (L[:, 0].min() - 300, L[:, 1].min() - 300, L[:, 0].max() + 300, L[:, 1].max() + 300)]
X, Z = np.meshgrid(np.arange(x0 + CELL / 2, x1, CELL), np.arange(z0 + CELL / 2, z1, CELL))
la = J['lat0'] - np.degrees(Z / M); lo = J['lon0'] + np.degrees(X / (N * C))
B = np.median([np.stack([s2_band('sentinel-s2-l2a-cogs/50/L/MR/' + q + '/', k, la, lo) for k in ('B04', 'B03', 'B08')], -1) for q in SCENES], 0)   # (reflectance x 10000)
R, G, NIR = B[..., 0], B[..., 1], B[..., 2]; nd = (NIR - R) / (NIR + R); rg = R / G
cls = np.zeros(R.shape, np.uint8)
cls[(nd < 0.1) & (rg < 1.38) & (R < 2000) & (R > 700)] = 1   # (darker: the sea)
cls[(nd < 0.13) & (rg >= 1.38)] = 2
cls[nd > 0.32] = 3
A, E = L, np.roll(L, -1, 0); D = np.full(X.shape, 1e9)
for (ax, az), (bx, bz) in zip(A, E):
    dx, dz = bx - ax, bz - az; t = np.clip(((X - ax) * dx + (Z - az) * dz) / max(dx * dx + dz * dz, 1e-9), 0, 1); D = np.minimum(D, np.hypot(X - ax - dx * t, Z - az - dz * t))
_, (iz, ix) = ndimage.distance_transform_edt((D < TRACK) | ((cls == 2) & (D < PAINT)), return_indices=True); cls = cls[iz, ix]
n = np.stack([ndimage.uniform_filter((cls == k).astype(np.float32), 3) for k in range(4)]); lone = n[0] * 0 + np.take_along_axis(n, cls[None].astype(int), 0)[0] < 0.23
cls[lone] = n.argmax(0)[lone]   # (single pixels: their neighbours' class)
im = Image.fromarray(cls, 'P'); im.putpalette([190, 165, 110, 120, 120, 125, 160, 80, 50, 60, 130, 50]); im.save(os.path.join(HERE, 'tla.png'), optimize=True)
json.dump(dict(file='tla.png', x0=x0, z0=z0, cell=CELL, scenes=SCENES), open(os.path.join(HERE, 'tla.json'), 'w'), indent=0)
near = D < 70
print(cls.shape, 'all', np.bincount(cls.ravel(), minlength=4) / cls.size, 'within 70 m', np.bincount(cls[near], minlength=4) / near.sum())
