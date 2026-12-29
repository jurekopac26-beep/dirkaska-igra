# Medeu: zelenost tal ob cesti (NDVI) iz posnetka Sentinel-2 L2A z dne 29. 8. 2025, mreža po 15 m do 110 m od ceste, za barvo trave v js/world-medeu-resnica.js (konstanta GREENMAP).
# Uporaba iz korena repozitorija (potrebuje numpy, tifffile, imagecodecs, pyproj, node):
#   python3 -I tools/medeu/zelenost.py <mapa za predpomnilnik>
# Izpiše {x0, z0, nx, cell, rle}: vrstice od severa proti jugu, znak 0-8 = NDVI v desetinah, '.' = brez podatka, mala črka pred znakom = ponovitve (b = 2 … z = 26).
# Piksli do 10 m od osi ceste ne štejejo (asfalt); celica vzame povprečje pikslov v polmeru 14 m, ob cesti 24 m.
# Contains modified Copernicus Sentinel data (2025).
import sys, os, json, subprocess, itertools
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'proga'))
import numpy as np, lib
lib.RAW = sys.argv[1]; os.makedirs(lib.RAW, exist_ok=True)
C = json.load(open(os.path.join(ROOT, 'tools', 'proga', 'proge.json')))['medeu']; G = lib.Geo(*C['start']); t = C['s2'].split('_')
PRE = 'sentinel-s2-l2a-cogs/%s/%s/%s/%s/%d/%s/' % (t[1][:2], t[1][2], t[1][3:], t[2][:4], int(t[2][4:6]), C['s2'])
P = np.array(json.loads(subprocess.check_output(['node', '-e', "const vm=require('vm');vm.runInThisContext(require('fs').readFileSync('js/tracks/medeu.js','utf8'));console.log(JSON.stringify(TRACK_DEFS.find((d)=>d.id==='medeu').points))"], cwd=ROOT)), float)
CELL, REACH, STEP = 15.0, 110.0, 5.0
def dist(x, z): return np.min(np.stack([np.hypot(x - p[0], z - p[1]) for p in P]), axis=0)
x0, z0 = np.floor((P.min(0) - REACH) / CELL) * CELL; x1, z1 = P.max(0) + REACH
gx = np.arange(x0 - 30, x1 + 30, STEP); gz = np.arange(z0 - 30, z1 + 30, STEP); X, Z = np.meshgrid(gx, gz); la, lo = G.to_ll(X.ravel(), Z.ravel())
r, n = (lib.s2_band(PRE, b, la, lo).reshape(X.shape) for b in ('B04', 'B08')); N = (n - r) / np.maximum(n + r, 1); W = dist(X, Z) > 10
rows = []; nx = int((x1 - x0) / CELL) + 1
for z in np.arange(z0, z1, CELL):
    row = ''
    for x in x0 + np.arange(nx) * CELL:
        d = np.min(np.hypot(P[:, 0] - x, P[:, 1] - z)); c = '.'
        if d < REACH:
            q = np.hypot(X - x, Z - z)
            for rad in (14, 24, 34):
                m = W & (q < rad)
                if m.sum() >= 8: c = str(int(np.clip(round(N[m].mean() * 10), 0, 8))); break
        row += c
    rows.append(row)
rle = ''.join((chr(96 + k) if k > 1 else '') + ch for ch, k in ((c, len(list(g))) for c, g in itertools.groupby(''.join(rows))) for k in [26] * (k // 26) + ([k % 26] if k % 26 else []))
print(json.dumps({'x0': x0, 'z0': z0, 'nx': nx, 'cell': CELL, 'rle': rle}))
