# Teren proge na tleh pod gozdom in stavbami (nastavitev `tla` v tools/proga/proge.json, opis v tools/proga/README.md).
#   python3 -I tools/proga/tla.py <id> [--zapisi]
# Mreža terena `dem` (32 m) iz tal, ki jih naredi tools/proga-podatki.py (mapa iz `tla`: <id>.json in dem.png, Copernicus DEM GLO-30
# brez 0,8 × krošenj Meta/WRI in 0,8 × stavb OSM), namesto iz površinskega modela. Zamenja samo vrstico `dem:` v js/tracks/<id>.js;
# sredinska črta, profil ceste, base, obseg mreže in vrstice ostanejo (brez prenosov iz omrežja: dovolj sta datoteki v mapi `tla`).
# Brez --zapisi izpiše samo primerjavo s sedanjim terenom.
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import proga
from lib import Geo, b64

def decode(dem):   # the heights of a `dem` (as js/world-vrsic.js vrPrep reads it), NaN outside the rows' spans
    import base64
    TR = dem['tr']; tb = base64.b64decode(TR['b64']); f = TR['f']
    tr = (TR['lo'] + np.frombuffer(tb, '>u2').astype(np.float64) * TR['step']).reshape(TR['nz'], TR['nx'])
    rb = base64.b64decode(dem['res']); H = np.full((dem['nz'], dem['nx']), np.nan); q = 0
    for j in range(dem['nz']):
        a, n = dem['rows'][j]; tj = min(TR['nz'] - 2, j // f); v = j / f - tj
        for i in range(a, a + n):
            ti = min(TR['nx'] - 2, i // f); u = i / f - ti
            H[j, i] = (tr[tj, ti] * (1 - u) + tr[tj, ti + 1] * u) * (1 - v) + (tr[tj + 1, ti] * (1 - u) + tr[tj + 1, ti + 1] * u) * v + rb[q] - 128; q += 1
    return H

def main():
    tid = sys.argv[1]; C = proga.CFG[tid]
    if not C.get('tla'): sys.exit('%s: no `tla` in tools/proga/proge.json' % tid)
    p = os.path.join(proga.ROOT, 'js', 'tracks', tid + '.js'); src = open(p).read()
    m = re.search(r'^(    dem: )(\{.*\}),$', src, re.M); old = json.loads(m.group(2))
    pts = np.array(json.loads(re.search(r'^    points: (.*),$', src, re.M).group(1)))
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; s1 = np.arange(0, s[-1], 1.0)
    x, z = np.interp(s1, s, pts[:, 0]), np.interp(s1, s, pts[:, 1])   # (the line on ~1 m samples, as proga.py's)
    G = Geo(*C['start'])   # (the game's origin: the start line, within a fraction of a metre of `start`)
    dem, _ = proga.grids(C, G, x, z, proga.Ground(C['tla']), old['base'])
    for k in ('x0', 'z0', 'nx', 'nz', 'cell'):
        if dem[k] != old[k]: sys.exit('%s: the grid differs (%s %s, now %s)' % (tid, k, old[k], dem[k]))
    if dem['rows'] != old['rows']: print('rows: %d of %d differ' % (sum(a != b for a, b in zip(dem['rows'], old['rows'])), len(old['rows'])))
    A, B = decode(old), decode(dem); d = A - B; ok = ~np.isnan(d)
    from scipy.spatial import cKDTree
    GX, GZ = np.meshgrid(old['x0'] + np.arange(old['nx']) * old['cell'], old['z0'] + np.arange(old['nz']) * old['cell'])
    dr = cKDTree(pts).query(np.stack([GX.ravel(), GZ.ravel()], 1))[0].reshape(GX.shape)
    for lim in (60, 150, 650):
        k = ok & (dr < lim)
        print('within %d m of the road: %d nodes, the old terrain above the ground by %.1f m on average (%.1f .. %.1f)' % (lim, k.sum(), d[k].mean(), d[k].min(), d[k].max()))
    if '--zapisi' in sys.argv:
        src = src[:m.start(2)] + proga.jsval(dem) + src[m.end(2):]; open(p, 'w').write(src); print('written', p)

if __name__ == '__main__':
    main()
