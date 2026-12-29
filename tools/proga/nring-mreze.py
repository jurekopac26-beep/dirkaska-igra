# Nürburg, žične mreže za jekleno ograjo (js/tracks/nring.js: mreze), po OpenStreetMap (barrier=fence; ODbL).
#   mreze [[stran (1 desno, -1 levo), višina, [metri od štarta, metri za ograjo, ...]], ...]
# Lega: ena poravnava na raceway (tools/cesta/osm.py fit) in lokalni zamik proge (nring-rastje.py lokalno), kot stavbe, ceste in parkirišča.
# Rob ograje je pravi rob iz igre (Track.bl, Track.br; na izletnih conah do ~14 m od osi), ne ocena. Kjer je izletna cona v igri širša od
# prave (do ~5,6 m) in bi mreža stala pred ograjo ali tik ob njej, stoji OB m za ograjo (kot v resnici: tik za jeklom); kar je več kot
# 6 m pred ograjo (OD), izpade. Višina iz oznake height, sicer 2 m (ocena).
#   python3 tools/proga/nring-mreze.py <crte.json> <osm-raw mapa> [--pisi]
import sys, os, re, json, math, glob, subprocess, importlib.util
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.join(HERE, '..', '..'); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import osm
_sp = importlib.util.spec_from_file_location('nring_rastje', os.path.join(HERE, 'nring-rastje.py')); _rs = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_rs)
OB, OD, DO, KORAK, KONEC, VISINA, NAJMANJ = 1.1, -6.0, 12.5, 5.0, 18080.0, 2.0, 15.0   # KONEC: od tu naprej stoji lesena ograja ravnine
TRACK = os.path.join(REPO, 'js', 'tracks', 'nring.js')
NODE = "const C=require('./tests/lib/core.js').loadCore();const T=new C.Track(C.TRACKS.find(d=>d.id==='nring'));console.log(JSON.stringify([[...T.bl],[...T.br],[...T.nx],[...T.nz],T.startS,T.ds]))"

def poenostavi(q, tol):
    if len(q) < 3: return q
    q = np.asarray(q); a, b = q[0], q[-1]; e = np.abs(q[:, 1] - np.interp(q[:, 0], [a[0], b[0]], [a[1], b[1]])); k = int(e.argmax())
    return np.vstack([poenostavi(q[:k + 1], tol)[:-1], poenostavi(q[k:], tol)]) if e[k] > tol else np.array([a, b])

def main():
    C = json.load(open(sys.argv[1]))['nring']; g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0)); P = np.column_stack([C['px'], C['pz']])
    bl, br, nx, nz, start, ds = json.loads(subprocess.run(['node', '-e', NODE], cwd=REPO, check=True, capture_output=True, text=True).stdout)
    bl, br, nrm = np.array(bl), np.array(br), np.column_stack([nx, nz]); nodes, Q, F = {}, {}, {}
    for f in sorted(glob.glob(os.path.join(sys.argv[2], '*'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'): nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'):
            t = {x.get('k'): x.get('v') for x in w.iter('tag')}; nd = [n.get('ref') for n in w.iter('nd')]
            if t.get('highway') == 'raceway': Q[w.get('id')] = nd
            elif t.get('barrier') == 'fence': F[w.get('id')] = (nd, t)
    def gosto(nd):
        ll = [nodes[n] for n in nd if n in nodes]
        return np.array(osm.dense([tuple(q) for q in np.column_stack(geo.to_xz(*np.array(ll).T))])) if len(ll) > 1 else np.zeros((0, 2))
    Qg = np.vstack([gosto(nd) for nd in Q.values()]); R, t0, *_ = osm.fit(P, Qg); v = _rs.lokalno(P, Qg @ R.T + t0); T = cKDTree(P)
    kos = {}   # (stran, višina) -> {korak: [m za ograjo]}
    for nd, t in F.values():
        X = gosto(nd)
        if not len(X): continue
        X = X @ R.T + t0; Y = X
        for _ in range(4): Y = X - v[T.query(Y)[1]]
        try: h = round(float(t['height'].split()[0]), 1)
        except (KeyError, ValueError): h = VISINA
        i = T.query(Y)[1]; lat = ((Y - P[i]) * nrm[i]).sum(1); d = (i * ds - start) % (len(P) * ds)
        for s, dd, k in zip(lat, d, i):
            za = abs(s) - (br if s > 0 else bl)[k]
            if OD <= za <= DO and dd < KONEC: kos.setdefault((1 if s > 0 else -1, h), {}).setdefault(int(dd // KORAK), []).append(za)
    out, ob, vse = [], 0, 0
    for (s, h), B in sorted(kos.items()):
        ks = sorted(B); a = 0
        for z in range(1, len(ks) + 1):
            if z < len(ks) and ks[z] - ks[z - 1] <= 2: continue
            q = [[(k + 0.5) * KORAK, max(OB, float(np.median(B[k])))] for k in ks[a:z]]; m = [float(np.median(B[k])) for k in ks[a:z]]; a = z
            if q[-1][0] - q[0][0] < NAJMANJ: continue
            vse += len(q); ob += sum(x < OB - 1 for x in m); q = poenostavi(q, 0.3)
            out.append([s, int(h) if h == int(h) else h, [int(x) if n % 2 == 0 else round(float(x), 1) for n, x in enumerate(np.ravel(q))]])
    out.sort(key=lambda r: r[2][0]); km = sum(r[2][-2] - r[2][0] for r in out) / 1000
    print(f'{len(F)} ograj v OSM, {len(out)} kosov, {km:.2f} km, {sum(len(r[2]) for r in out)} števil; več kot 1 m premaknjenih na {OB} m za ograjo: {100 * ob / vse:.0f} %')
    for s, h, q in out: print(s, h, q[0], q[-2], 'za ograjo', min(q[1::2]), max(q[1::2]))
    if '--pisi' in sys.argv:
        src = open(TRACK, encoding='utf-8').read(); new, n = re.subn(r'mreze: \[\[.*?\]\]\]', 'mreze: ' + json.dumps(out, separators=(',', ':')), src, count=1); assert n == 1
        open(TRACK, 'w', encoding='utf-8').write(new)

if __name__ == '__main__': main()
