# Realizem G, Quezaltepeque: the game's land cover (def.lc: 0 grass, 1 trees, 2 scrub, 3 built-up) against the measured band 8–60 m beside the
# road (the key "cover" of quezaltepeque.json: ESA WorldCover 2021 and the Sentinel-2 2021 composite, written by
# python3 -I tools/proga-podatki.py tools/quezaltepeque/config.json <raw> cover), by section and side. Nothing is downloaded here.
#   node tools/quezaltepeque/izvoz.mjs <dir>/qz-game.json ; python3 -I tools/quezaltepeque/meritev.py <dir>/qz-game.json
import sys, json, os, importlib.util
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('pp', REPO + '/tools/proga-podatki.py'); pp = importlib.util.module_from_spec(spec); spec.loader.exec_module(pp)
J = json.load(open(os.path.join(HERE, 'quezaltepeque.json'))); g = json.load(open(sys.argv[1])); cover = J['cover']
pp.C.update({'dist': dict(pp.DIST), 'closed': True})
line = np.array(J['line'], float).reshape(-1, 2); step = J['step']
K0 = int(round(260 / step)); OX, OZ = line[K0]   # build.py: the game's frame is the data's less the point 260 m along (the start line)
A = pp.Along(line, step); lo, hi = cover['band']; n = len(cover['left']['share']); c = 4.0
x0, z0, nx, nz = pp.grid_box(line, hi + c, c)
X, Z = np.meshgrid(x0 + (np.arange(nx) + .5) * c, z0 + (np.arange(nz) + .5) * c); pts = np.stack([X.ravel(), Z.ravel()], 1)
s, d = A.query(pts); m = (np.abs(d) >= lo) & (np.abs(d) <= hi); pts, s, d = pts[m], s[m], d[m]
lc = g['lc']; cls = np.array(g['cls']).reshape(lc['nz'], lc['nx'])
ix = np.floor((pts[:, 0] - OX - lc['x0']) / lc['cell']).astype(int); iz = np.floor((pts[:, 1] - OZ - lc['z0']) / lc['cell']).astype(int)
ok = (ix >= 0) & (ix < lc['nx']) & (iz >= 0) & (iz < lc['nz']); assert ok.all()
k = cls[iz, ix]; sec = np.minimum((s / (A.L / n)).astype(int), n - 1); side = (d > 0).astype(int)   # cover: left is d < 0? checked below by the swap
cn = np.zeros((2, n)); np.add.at(cn, (side, sec), 1)
def game(v):
    f = np.zeros((2, n)); np.add.at(f, (side, sec), (k == v) * 1.0); return 100 * f / np.maximum(cn, 1)
def wc(ids):
    return sum(np.array([np.array(cover['left']['share'])[:, cover['classes'].index(i)], np.array(cover['right']['share'])[:, cover['classes'].index(i)]]) for i in ids)
print('sections', n, 'cells', len(k), 'measured', dict(zip(cover['names'], cover['share'])))
for name, v, ids in (('trees', 1, [10]), ('scrub', 2, [20]), ('grass', 0, [30, 40]), ('built-up', 3, [50])):
    a = game(v); b = wc(ids); r = np.corrcoef(a.ravel(), b.ravel())[0, 1]; sw = np.corrcoef(a[::-1].ravel(), b.ravel())[0, 1]
    best = max((np.corrcoef(np.roll(a, sh, 1).ravel(), b.ravel())[0, 1], sh) for sh in range(-3, 4))
    print('%-9s game %5.1f %%  corr %.3f  best shift %.3f at %d  sides swapped %.3f' % (name, 100 * (k == v).mean(), r, best[0], best[1], sw))
if '-v' in sys.argv:
    for sd, nm in ((0, 'left'), (1, 'right')):
        print(nm, 'game trees ', ' '.join('%3d' % v for v in game(1)[sd])); print(nm, 'WC trees   ', ' '.join('%3d' % v for v in wc([10])[sd]))
        print(nm, 'game scrub ', ' '.join('%3d' % v for v in game(2)[sd])); print(nm, 'game built ', ' '.join('%3d' % v for v in game(3)[sd])); print(nm, 'WC built   ', ' '.join('%3d' % v for v in wc([50])[sd]))
