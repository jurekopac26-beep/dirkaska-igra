# Isuna, Bhutan: the colours of the ground, fields, woods and river beside the road, measured from space for the second comparison with the
# real place (docs/proge/isuna.md, »šesti oddani krog«): Sentinel-2 L2A, 10 m, bands B04, B03, B02 (Contains modified Copernicus Sentinel
# data 2023-2025), sorted by ESA WorldCover 2021 (CC BY 4.0). Three clear scenes of the season the track shows (the rice cut: November).
#   python3 -I tools/isuna/barve.py <cache folder> [picture.png]
# Prints the median reflectance of each class within 150 m of the road as the game's colour (gamma 1/2.2), the spread (quartiles), and the
# land right of the road by 400 m of the race; writes the ground's hue and brightness, a 40 m grid, between the marks in
# js/world-isuna-faza3.js (the grass, bare soil and scrub only: woods, water, roofs and the road's own 14 m are left out, the gaps filled
# from the nearest cells). The picture: the mean of the scenes with the road over it (for looking only, never in the game).
# Needs numpy, scipy, tifffile, imagecodecs, pyproj (tools/proga/lib.py), Pillow for the picture.
import json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, os.path.join(ROOT, 'tools', 'proga'))
import lib as L
L.RAW = sys.argv[1]; os.makedirs(L.RAW, exist_ok=True)
SCENES = ['2023/11/S2B_45RYL_20231115_0_L2A/', '2024/11/S2B_45RYL_20241129_0_L2A/', '2025/11/S2C_45RYL_20251119_0_L2A/']
LAT0, LON0, START, NEAR = 27.331833, 89.518573, 200.0, 150.0
src = open(os.path.join(ROOT, 'js', 'tracks', 'isuna.js')).read()
pts = np.array(json.loads(re.search(r'\n    points: (\[\[.*?\]\]),\n', src).group(1)), float)[:, :2]
seg = np.hypot(*np.diff(pts, axis=0).T); S = np.r_[0, np.cumsum(seg)] - START
x0, z0 = pts.min(0) - 300; x1, z1 = pts.max(0) + 300
X, Z = np.meshgrid(np.arange(x0, x1, 5), np.arange(z0, z1, 5)); lat, lon = L.Geo(LAT0, LON0).to_ll(X, Z)
D = np.full(X.shape, 1e9); M = np.zeros(X.shape); O = np.zeros(X.shape)
for i in range(len(seg)):
    d = pts[i + 1] - pts[i]; t = np.clip(((X - pts[i, 0]) * d[0] + (Z - pts[i, 1]) * d[1]) / seg[i] ** 2, 0, 1)
    ex = X - pts[i, 0] - t * d[0]; ez = Z - pts[i, 1] - t * d[1]; dd = np.hypot(ex, ez); m = dd < D
    D[m] = dd[m]; M[m] = (S[i] + t * seg[i])[m]; O[m] = ((ez * d[0] - ex * d[1]) / seg[i])[m]   # (O: metres right of the road)
wc = L.worldcover(lat, lon); acc = []; ok = np.ones(X.shape, bool)
g = lambda v: np.round(np.clip(v, 0, 1) ** (1 / 2.2), 3)
for s in SCENES:
    pre = 'sentinel-s2-l2a-cogs/45/R/YL/' + s; b = np.stack([L.s2_band(pre, k, lat, lon) for k in ('B04', 'B03', 'B02')], -1); scl = L.s2_band(pre, 'SCL', lat, lon)
    rf = (b - (1000.0 if np.percentile(b[..., 2], 0.5) > 900 else 0.0)) / 1e4; acc.append(rf); ok &= np.isin(scl, [4, 5, 6])
    print(s, 'clear', round(float(np.isin(scl, [4, 5, 6]).mean()), 3), 'dark pixel', np.round(np.percentile(rf.reshape(-1, 3), 0.5, axis=0), 4))
rf = np.median(np.stack(acc), 0)
NAME = {10: 'trees', 20: 'shrubs', 30: 'grass', 40: 'fields', 50: 'built', 60: 'bare', 80: 'water', 90: 'wetland'}
def line(t, m):
    if m.sum() < 12: return
    v = rf[m]; md = np.median(v, 0); print('%-22s n=%5d  %s  quartiles %s %s  R/G %.2f' % (t, m.sum(), g(md), g(np.percentile(v, 25, 0)), g(np.percentile(v, 75, 0)), md[0] / md[1]))
near = ok & (D < NEAR) & (D > 14)
for k, n in NAME.items():
    line(n + ' left', near & (wc == k) & (O < 0)); line(n + ' right', near & (wc == k) & (O > 0))
for k in (30, 40):
    for a in range(0, 4070, 400): line('%s right %d-%d' % (NAME[k], a, a + 400), near & (wc == k) & (O > 0) & (M >= a) & (M < a + 400))
# ---- the game's table: r = R/L, b = B/L (L the luminance, all at gamma 1/2.2), k = L over REF, blurred over about 40 m ----
C, REF, WIDE = 40, 0.33, 400.0; A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; RNG = ((0.9, 1.25), (0.6, 1.0), (0.7, 1.2))
v = np.clip(rf, 0, 1) ** (1 / 2.2); lum = v @ np.array([0.3, 0.59, 0.11]); use = ok & (D > 14) & (D < WIDE) & np.isin(wc, [20, 30, 60]) & (lum > 0.2)
from scipy.ndimage import gaussian_filter
nx = int(np.ceil((x1 - x0) / C)); nz = int(np.ceil((z1 - z0) / C)); gx = np.floor(x0); gz = np.floor(z0)
ci = np.minimum(((gx + (np.arange(nx) + 0.5) * C - x0) / 5).astype(int), X.shape[1] - 1); cj = np.minimum(((gz + (np.arange(nz) + 0.5) * C - z0) / 5).astype(int), X.shape[0] - 1)
num = np.zeros(X.shape + (3,)); den = np.zeros(X.shape)
for sg, wt in ((6, 1.0), (20, 0.02), (80, 1e-4)):
    den += wt * gaussian_filter(use * 1.0, sg)
    for q in range(3): num[..., q] += wt * gaussian_filter(np.where(use, v[..., q], 0.0), sg)
a = (num / np.maximum(den, 1e-12)[..., None])[np.ix_(cj, ci)]; l = a @ np.array([0.3, 0.59, 0.11]); t = (a[..., 0] / l, a[..., 2] / l, l / REF)
enc = [''.join(A64[int(round(np.clip((q - lo) / (hi - lo), 0, 1) * 63))] for q in f.ravel()) for f, (lo, hi) in zip(t, RNG)]
print('table %d x %d:' % (nx, nz), ', '.join('%s %.3f..%.3f median %.3f' % (n, f.min(), f.max(), np.median(f)) for n, f in zip('rbk', t)))
block = ("  // ---- barve tal: začetek (tools/isuna/barve.py: ne urejaj ročno)\n  const HU = { x0: %d, z0: %d, nx: %d, nz: %d, cell: %d,\n    r: '%s',\n    b: '%s',\n    k: '%s' };\n"
         "  // ---- barve tal: konec\n") % (gx, gz, nx, nz, C, *enc)
OUT = os.path.join(ROOT, 'js', 'world-isuna-faza3.js'); js = open(OUT).read(); js2 = re.sub(r"  // ---- barve tal: začetek.*?  // ---- barve tal: konec\n", lambda _: block, js, flags=re.S)
if js2 != js: open(OUT, 'w').write(js2)
print('js/world-isuna-faza3.js:', 'updated' if js2 != js else 'unchanged')
if len(sys.argv) > 2:
    from PIL import Image, ImageDraw
    im = Image.fromarray((np.clip(rf * 3, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).resize((X.shape[1] * 2, X.shape[0] * 2)); d = ImageDraw.Draw(im)
    d.line([((p[0] - x0) / 2.5, (p[1] - z0) / 2.5) for p in pts], fill=(255, 0, 0), width=1)
    for q in range(0, 4070, 500): i = int(np.argmin(abs(S - q))); d.text(((pts[i, 0] - x0) / 2.5, (pts[i, 1] - z0) / 2.5), str(q), fill=(255, 255, 0))
    im.save(sys.argv[2])
