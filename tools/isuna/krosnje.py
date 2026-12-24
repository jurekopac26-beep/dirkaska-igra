# Isuna, Bhutan: the share of tree crowns and of shrubs in each 16 m cell of the track's land cover grid, left of the road over the first
# 1700 m of the race (task B716: the forest there thinned to what the sources show), from the canopy height model (High Resolution Canopy
# Height Maps, Meta and World Resources Institute, 2024, CC BY 4.0: about 1.2 m pixels; README.md, »Zasluge«).
#   python3 -I tools/isuna/krosnje.py            -> the data block of js/world-isuna-redek.js (between »krošnje: začetek« and »krošnje: konec«)
#                                                   and the table by 100 m sections (stdout; docs/proge/isuna.md)
# For every cell of the window: A = the share of its 1 m samples with a canopy of at least 5 m (trees), B = the share with 2 to 5 m (shrubs
# and young trees); each as one character (0..63 = 0..100 percent). Needs numpy, tifffile and imagecodecs (tools/proga/lib.py reads the
# model's tiles straight from its public bucket, only the window round the road).
import json, math, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, os.path.join(ROOT, 'tools', 'proga'))
import lib as L

TRACK = os.path.join(ROOT, 'js', 'tracks', 'isuna.js'); OUT = os.path.join(ROOT, 'js', 'world-isuna-redek.js')
LAT0, LON0 = 27.331833, 89.518573          # the track's origin (js/tracks/isuna.js, »izhodišče«)
START = 200.0                              # the start line: metres along the centre line (docs/proge/isuna.md)
M0, M1, WIDE = -120.0, 1820.0, 216.0       # the window: metres of the race, metres left of the road's middle
TREE, SHRUB = 5.0, 2.0                     # a tree's and a shrub's least height (m)
A64 = L.A64

src = open(TRACK).read()
pts = np.array(json.loads(re.search(r'\n    points: (\[\[.*?\]\]),\n', src).group(1)), float)
lc = json.loads(re.search(r'\n    lc: (\{.*?\}),\n', src).group(1)); C = lc['cell']
seg = np.hypot(*np.diff(pts, axis=0).T); S = np.r_[0, np.cumsum(seg)] - START

def frame(x, z):
    """(metres of the race, metres left of the road's middle) of the points (x, z): the nearest point of the centre line."""
    x = np.asarray(x, float).ravel(); z = np.asarray(z, float).ravel(); m = np.zeros(x.size); o = np.zeros(x.size)
    a = pts[:-1]; d = pts[1:] - a; dl = np.maximum(seg, 1e-9)
    for k in range(0, x.size, 2000):
        px = x[k:k + 2000, None] - a[None, :, 0]; pz = z[k:k + 2000, None] - a[None, :, 1]
        t = np.clip((px * d[None, :, 0] + pz * d[None, :, 1]) / dl ** 2, 0, 1)
        ex = px - t * d[None, :, 0]; ez = pz - t * d[None, :, 1]; dd = ex * ex + ez * ez; i = dd.argmin(1); r = np.arange(i.size)
        m[k:k + 2000] = S[i] + t[r, i] * dl[i]
        # left of a line heading (tx, tz) with x east and z south: (tz, -tx)
        o[k:k + 2000] = (ex[r, i] * d[i, 1] - ez[r, i] * d[i, 0]) / dl[i]
    return m, o

# the cells of the window
I, J = np.meshgrid(np.arange(lc['nx']), np.arange(lc['nz'])); cx = lc['x0'] + (I + 0.5) * C; cz = lc['z0'] + (J + 0.5) * C
m, o = frame(cx, cz); ins = ((m > M0) & (m < M1) & (o > -C) & (o < WIDE)).reshape(I.shape)
i0, i1 = I[ins].min(), I[ins].max() + 1; j0, j1 = J[ins].min(), J[ins].max() + 1; nx, nz = int(i1 - i0), int(j1 - j0)
x0 = lc['x0'] + i0 * C; z0 = lc['z0'] + j0 * C
X, Z = np.meshgrid(x0 + np.arange(nx * C) + 0.5, z0 + np.arange(nz * C) + 0.5)
G = L.Geo(LAT0, LON0); lat, lon = G.to_ll(X, Z); H = L.canopy(lat, lon).astype(float); H[H > 60] = 0   # (as tools/proga-podatki.py: the model's no-data)
blk = lambda a: a.reshape(nz, C, nx, C).mean((1, 3))
A = blk(H >= TREE); B = blk((H >= SHRUB) & (H < TREE))
q = lambda a: ''.join(A64[int(round(v * 63))] for v in a.ravel())
block = ("  // ---- krošnje: začetek (tools/isuna/krosnje.py: ne urejaj ročno)\n"
         "  const CH = { x0: %d, z0: %d, nx: %d, nz: %d, cell: %d,\n    a: '%s',\n    b: '%s' };\n"
         "  // ---- krošnje: konec\n") % (x0, z0, nx, nz, C, q(A), q(B))
if os.path.exists(OUT):
    js = open(OUT).read(); js2 = re.sub(r"  // ---- krošnje: začetek.*?  // ---- krošnje: konec\n", lambda _: block, js, flags=re.S)
    if js2 != js: open(OUT, 'w').write(js2)
    print('js/world-isuna-redek.js:', 'updated' if js2 != js else 'unchanged')
else: print(block)

# the table: 100 m sections, bands of the distance from the road's middle (the 1 m samples themselves)
ms, os_ = frame(X, Z); ms = ms.reshape(X.shape); os_ = os_.reshape(X.shape)
print('section     12-60 m: >=5 m, 2-5 m   60-120 m: >=5 m, 2-5 m   120-200 m: >=5 m, 2-5 m (percent)')
for a in range(0, 1700, 100):
    row = '%4d-%-4d' % (a, a + 100)
    for b0, b1 in ((12, 60), (60, 120), (120, 200)):
        k = (ms >= a) & (ms < a + 100) & (os_ >= b0) & (os_ < b1)
        row += '   %5.1f %5.1f' % (100 * (H[k] >= TREE).mean(), 100 * ((H[k] >= SHRUB) & (H[k] < TREE)).mean())
    print(row)
