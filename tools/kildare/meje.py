# Kildare, Irska: the hedgerows by the circuit's grounds for js/world-kildare-meje.js (its HEDGES line), from the canopy height map
# (High Resolution Canopy Height Maps, Meta and World Resources Institute, 2024, CC BY 4.0: the 1 m tile 031310330.tif,
# https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/031310330.tif, EPSG:3857), kept off the roads by
# OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0: the API's map call
# https://api.openstreetmap.org/api/0.6/map?bbox=-6.758,53.249,-6.734,53.266, downloaded 2026-12-08).
#   python3 -I tools/kildare/meje.py <chm.tif or its URL> <map.osm>   -> rewrites the HEDGES line in js/world-kildare-meje.js
#   needs numpy, scipy, scikit-image and rasterio.
# OSM maps no hedge near the lap (the nearest barrier=hedge is 494 m from it), but the canopy map shows the field boundaries' lines of
# low growth plainly: a hedgerow is a run of canopy at least 1 m high, at most 16 m across on average (the map blurs a hedge with its trees to 5-12 m) (a wider patch is a wood, which the land cover
# already plants), at least 15 m long, up to 250 m from the lap. Its middle line (the mask's skeleton, 1 m cells), simplified to 0.7 m.
# Each hedge: [height in dm (the run's median canopy, 1.4 to 3.5 m: the hedge's body; its taller trees are the land cover's), width in dm
# (twice the run's median distance to its edge, 1.6 to 3.0 m: the map blurs a hedge wider, so most get 3.0 m), x0, z0, x1, z1, ...] (metres: x east and z south of the middle of the start line, as
# tools/kildare/kildare.json's; lat0 53.2570015, lon0 -6.7450997 on WGS84).
# Kept out: 9 m around the lap's middle line, the circuit's other raceways (def.sk.race, 6 m), the buildings (def.sk.bld, 2 m round),
# every OSM highway (its half width + 1.2 m) and the footbridge.
import math, os, re, sys, json
import numpy as np, rasterio
import xml.etree.ElementTree as ET
from scipy import ndimage
from skimage.morphology import skeletonize

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
LAT0, LON0 = 53.2570015, -6.7450997
FAR, LAPK, RACEK, MINH, MAXW, MINL, TOL = 250.0, 9.0, 6.0, 1.0, 16.0, 15.0, 0.7
A, F = 6378137.0, 1 / 298.257223563; E2 = F * (2 - F); S0 = math.sin(math.radians(LAT0)); W0 = 1 - E2 * S0 * S0
MR, NR, C0 = A * (1 - E2) / W0 ** 1.5, A / math.sqrt(W0), math.cos(math.radians(LAT0))
xz = lambda lat, lon: (math.radians(lon - LON0) * NR * C0, -math.radians(lat - LAT0) * MR)
WID = {'secondary': 6.5, 'tertiary': 6.5, 'unclassified': 5.5, 'residential': 5.5, 'service': 3.6, 'track': 3.0, 'footway': 1.8,
       'path': 1.5, 'cycleway': 2.0, 'bridleway': 1.5, 'raceway': 11.0}

src = open(os.path.join(ROOT, 'js', 'tracks', 'kildare.js'), encoding='utf-8').read()
LAP = [(float(a), float(b)) for a, b in re.findall(r'\[(-?[0-9.]+),(-?[0-9.]+)\]', re.search(r'points: \[(\[.*?\])\]', src).group(1))]
SK = json.loads(re.search(r'^\s*sk: (\{.*\}),?\s*$', src, re.M).group(1).rstrip(','))

# the grid: 1 m cells in the game's frame over the lap's box + FAR
xs, zs = [p[0] for p in LAP], [p[1] for p in LAP]
X0, Z0 = math.floor(min(xs) - FAR), math.floor(min(zs) - FAR)
NX, NZ = int(max(xs) + FAR - X0) + 1, int(max(zs) + FAR - Z0) + 1
gx, gz = np.meshgrid(X0 + np.arange(NX) + 0.5, Z0 + np.arange(NZ) + 0.5)

def cut(mask, pts, r, closed=False):   # mark the cells within r of a polyline
    P = list(pts) + ([pts[0]] if closed else [])
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        i0, i1 = int(min(ax, bx) - r - X0) - 1, int(max(ax, bx) + r - X0) + 2
        j0, j1 = int(min(az, bz) - r - Z0) - 1, int(max(az, bz) + r - Z0) + 2
        i0, j0, i1, j1 = max(i0, 0), max(j0, 0), min(i1, NX), min(j1, NZ)
        if i0 >= i1 or j0 >= j1: continue
        x, z = gx[j0:j1, i0:i1], gz[j0:j1, i0:i1]; dx, dz = bx - ax, bz - az
        t = np.clip(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1), 0, 1)
        mask[j0:j1, i0:i1] |= (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < r * r

# the canopy, sampled at each cell's middle
with rasterio.open(sys.argv[1]) as s:
    lon = LON0 + np.degrees(gx / (NR * C0)); lat = LAT0 - np.degrees(gz / MR)
    mx = np.radians(lon) * A; my = A * np.log(np.tan(np.pi / 4 + np.radians(lat) / 2))
    T = s.transform; col = ((mx - T.c) / T.a).astype(int); row = ((my - T.f) / T.e).astype(int)
    c0, c1, r0, r1 = col.min(), col.max() + 1, row.min(), row.max() + 1
    win = s.read(1, window=((r0, r1), (c0, c1))).astype(float)
    chm = win[row - r0, col - c0]

# kept out
out = np.zeros(chm.shape, bool); far = np.ones(chm.shape, bool)
near = np.zeros(chm.shape, bool); cut(near, LAP, FAR, True); far &= ~near
cut(out, LAP, LAPK, True)
for sf, f in SK['race']: cut(out, list(zip(f[0::2], f[1::2])), RACEK)
for f in SK['foot']: cut(out, list(zip(f[0::2], f[1::2])), 4.0)
for k in range(0, len(SK['bld']), 7):
    x, z, l, w, ang = SK['bld'][k:k + 5]; ang = math.radians(ang); ca, sa = math.cos(ang), math.sin(ang)
    u = (gx - x) * ca + (gz - z) * sa; v = -(gx - x) * sa + (gz - z) * ca
    out |= (abs(u) < l / 2 + 2) & (abs(v) < w / 2 + 2)
root = ET.parse(sys.argv[2]).getroot()
N = {n.get('id'): xz(float(n.get('lat')), float(n.get('lon'))) for n in root.iter('node')}
for w in root.iter('way'):
    tg = {t.get('k'): t.get('v') for t in w.iter('tag')}
    if 'highway' not in tg: continue
    P = [N[r.get('ref')] for r in w.iter('nd') if r.get('ref') in N]
    try: wd = float(tg.get('width', ''))
    except ValueError: wd = WID.get(tg['highway'], 4.0)
    if len(P) > 1: cut(out, P, wd / 2 + 1.2)

# the hedgerows: narrow runs of low growth
mask = (chm >= MINH) & ~far
mask = ndimage.binary_closing(mask, np.ones((5, 5)))   # gaps up to ~4 m in a hedge closed (the map breaks its line where it is thin)
lab, n = ndimage.label(mask, np.ones((3, 3)))
sk = skeletonize(mask)
area = ndimage.sum(mask, lab, range(1, n + 1)); slen = ndimage.sum(sk, lab, range(1, n + 1))
wide = np.zeros(n + 1, bool); wide[1:] = area / np.maximum(slen, 1) > MAXW
dist = ndimage.distance_transform_edt(mask)
sk &= ~wide[lab] & ~out & (dist <= 7)

# trace the skeleton into runs: from its ends, then its loops
D8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
pix = set(zip(*np.nonzero(sk)))
nb = lambda p: [(p[0] + a, p[1] + b) for a, b in D8 if (p[0] + a, p[1] + b) in pix]
deg = {p: len(nb(p)) for p in pix}
seen, runs = set(), []
def walk(p):
    run = [p]; seen.add(p)
    while True:
        nx = [q for q in nb(run[-1]) if q not in seen]
        if not nx or (len(run) > 1 and deg[run[-1]] > 2): break
        nx.sort(key=lambda q: abs(q[0] - run[-1][0]) + abs(q[1] - run[-1][1])); run.append(nx[0]); seen.add(nx[0])
    return run
for p in sorted(pix):
    if deg[p] != 2 and p not in seen:
        for q in nb(p):
            if q not in seen: seen.add(p); r = walk(q); runs.append([p] + r)
        seen.add(p)
for p in sorted(pix):
    if p not in seen: runs.append(walk(p))

def rdp(P, e):
    if len(P) < 3: return P
    (ax, az), (bx, bz) = P[0], P[-1]; dx, dz = bx - ax, bz - az; l = math.hypot(dx, dz) or 1e-9
    d = [abs((x - ax) * dz - (z - az) * dx) / l for x, z in P[1:-1]]; k = int(np.argmax(d)) + 1
    return rdp(P[:k + 1], e)[:-1] + rdp(P[k:], e) if d[k - 1] > e else [P[0], P[-1]]

H = []
for r in runs:
    P = [(X0 + j + 0.5, Z0 + i + 0.5) for i, j in r]
    L = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(P, P[1:]))
    if L < MINL: continue
    ii, jj = np.array([p[0] for p in r]), np.array([p[1] for p in r])
    h = float(np.clip(np.median(chm[ii, jj]), 1.4, 3.5)); w = float(np.clip(2 * np.median(dist[ii, jj]), 1.6, 3.0))
    Q = rdp(P, TOL)
    H.append([round(h * 10), round(w * 10)] + [round(v, 1) for p in Q for v in p])
H.sort(key=lambda h: (h[2], h[3]))
tot = sum(sum(math.hypot(h[k + 2] - h[k], h[k + 3] - h[k + 1]) for k in range(2, len(h) - 3, 2)) for h in H)
dst = os.path.join(ROOT, 'js', 'world-kildare-meje.js'); js = open(dst, encoding='utf-8').read()
js = re.sub(r'const HEDGES = \[.*\];', lambda m: 'const HEDGES = ' + json.dumps(H, separators=(',', ':')) + ';', js, count=1)
open(dst, 'w', encoding='utf-8').write(js)
print(len(H), 'hedges,', round(tot), 'm')
