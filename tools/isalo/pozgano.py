# Isalo: where the grass by the road really burnt (docs/proge/isalo.md, "tretji krog"): the table BURN of js/world-isalo.js.
#   node tools/isalo/meri.mjs --out m.json
#   python3 -I tools/isalo/pozgano.py m.json        (needs numpy and rasterio; reads the network)
# Copernicus Sentinel-2 L2A (free use with attribution), tile 38KNV, from the public COGs on AWS: 20 Aug 2025 (before) against 4 and 19 Sep
# 2025 (after two fires of the dry season). A 10 m pixel is burnt where the near infrared (B08) fell below 0.8 of the earlier one and the
# burn ratio NBR = (B08 - B12) / (B08 + B12) by more than 0.06, on either later date.
# Output: per 10 m of the race one group of 4 hex digits, bit k = the 10 m band k across the road (bands from -70 to 70 m, left negative).
import json, math, os, sys
import numpy as np
import rasterio
from rasterio.warp import transform, transform_bounds
from rasterio.windows import from_bounds

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
BOX = (45.31, -22.655, 45.362, -22.612)
URL = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/38/K/NV/2025/%d/%s_0_L2A/%s.tif'
BEFORE, AFTER = (8, 'S2C_38KNV_20250820'), [(9, 'S2B_38KNV_20250904'), (9, 'S2C_38KNV_20250919')]
M = json.load(open(sys.argv[1])); J = json.load(open(os.path.join(HERE, 'isalo.json')))
P = np.array(M['os']).reshape(-1, 2); NX = np.array(M['nx']); NZ = np.array(M['nz'])

a = 6378137.0; e2 = 0.00669437999014; la = math.radians(J['lat0']); w = math.sqrt(1 - e2 * math.sin(la) ** 2)
Nr = a / w; Mr = a * (1 - e2) / w ** 3

def band(scene, name, x, z):   # the band's reflectance at the world points (nearest pixel)
    E, N = transform('EPSG:4326', 'EPSG:32738', list(J['lon0'] + np.degrees(x / (Nr * math.cos(la)))), list(J['lat0'] - np.degrees(z / Mr)))
    with rasterio.open(URL % (scene[0], scene[1], name)) as r:
        win = from_bounds(*transform_bounds('EPSG:4326', r.crs, *BOX), r.transform).round_offsets().round_lengths()
        A = r.read(1, window=win).astype(float); t = r.window_transform(win)
    c = ((np.array(E) - t.c) / t.a).astype(int); q = ((np.array(N) - t.f) / t.e).astype(int)
    v = A[q, c]
    if (v == 0).any(): sys.exit('no data in ' + scene[1])
    return v

O = np.arange(-65, 66, 10); K = np.arange(0, (len(P) - 1) * M['ds'] - M['start'], 10)
I = np.minimum(np.round((M['start'] + K + 5) / M['ds']).astype(int), len(P) - 1)
X = (P[I, 0][:, None] + NX[I][:, None] * O).ravel(); Z = (P[I, 1][:, None] + NZ[I][:, None] * O).ravel()
nbr = lambda n, s: (n - s) / (n + s + 1)
n0 = band(BEFORE, 'B08', X, Z); b0 = nbr(n0, band(BEFORE, 'B12', X, Z)); burnt = np.zeros(len(X), bool)
for sc in AFTER:
    n1 = band(sc, 'B08', X, Z); burnt |= (n1 < 0.8 * n0) & (b0 - nbr(n1, band(sc, 'B12', X, Z)) > 0.06)
burnt = burnt.reshape(len(K), len(O))
for k in range(0, len(K), 10): print('%5d m  %s' % (K[k], ' '.join(''.join('#' if v else '.' for v in r) for r in burnt[k:k + 10:3])), file=sys.stderr)
print('burnt: %.1f %% of the strip up to 2500 m' % (100 * burnt[:250].mean()), file=sys.stderr)
print(''.join('%04x' % sum(1 << k for k in range(len(O)) if r[k]) for r in burnt))
