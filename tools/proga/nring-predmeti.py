# Nürburg, predmeti in parkirišča ob progi (js/tracks/nring.js: predmeti, parkirisca) po OpenStreetMap (ODbL), pas PAS m od sredine ceste.
#   predmeti  [vrsta, x, z, kot, dolžina]: 0 zapornica (barrier=lift_gate), 1 vrata (gate) na cestah in poteh ob progi, 2 kamnit križ
#             (historic=wayside_cross ali memorial=cross; dolžina je višina iz OSM), 3 stolp za zveze (man_made=communications_tower, mast), 4 posamezno drevo (natural=tree),
#             5 video stena na drogu (man_made=video_wall)
#   parkirisca [podlaga, [x, z, ...]]: amenity=parking; 0 asfalt ali brez podatka, 1 gramoz (travnata ostanejo travnik)
#   vode      [[x, z, ...], ...]: zadrževalni bazeni do VODA m od sredine (natural=water, water=basin)
#   jarki     [[x, z, ...], ...]: odprti jarki do VODA m od sredine (waterway=ditch brez tunnel)
# Zapornica in vrata stojijo pravokotno na cesto iz OSM, na kateri je njihova točka; dolžina po vrsti ceste. Lega: ena poravnava na raceway
# (tools/cesta/osm.py fit) in lokalni zamik proge (nring-rastje.py lokalno), kot stavbe. Kar bi v igri stalo bliže kot ROB m od ograje, izpade
# (cesta v igri je širša od prave), prav tako zapornice in vrata na že narisanih dostopih (stranske). Imen in opisov orodje ne prepisuje.
#   python3 tools/proga/nring-predmeti.py <crte.json> <osm-raw mapa> [--pisi]
import sys, os, re, json, math, glob
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import osm
import importlib.util
_sp = importlib.util.spec_from_file_location('nring_rastje', os.path.join(HERE, 'nring-rastje.py')); _rs = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_rs)
PAS, ROB, ROBP, OGRAJA, PMIN, VODA = 60.0, 1.5, 3.4, 25.0, 60.0, 30.0   # ROBP: rob parkirišča za bankino (ta sega 3,2 m za ograjo); OGRAJA: zapornice in vrata samo do 25 m od sredine (naprej se s ceste ne vidijo); PMIN: najmanjša ploskev parkirišča, m²
TRACK = os.path.join(HERE, '..', '..', 'js', 'tracks', 'nring.js')
TRAVA = {'grass', 'ground', 'dirt', 'earth'}
GRAMOZ = {'gravel', 'fine_gravel', 'unpaved', 'compacted', 'pebblestone'}
SIRINA = {'track': 4.0, 'service': 4.5, 'path': 2.5, 'footway': 2.5}

def vrsta(t):
    if t.get('barrier') == 'lift_gate': return 0
    if t.get('barrier') == 'gate': return 1
    if t.get('historic') == 'wayside_cross' or t.get('historic') == 'memorial' and t.get('memorial') == 'cross': return 2
    if t.get('man_made') in ('communications_tower', 'mast') or t.get('tower:type') == 'communication': return 3
    if t.get('natural') == 'tree': return 4
    if t.get('man_made') == 'video_wall': return 5
    return None

def poenostavi(X, tol):   # Douglas-Peucker za sklenjen obris (brez ponovljene zadnje točke)
    def dp(Y):
        if len(Y) < 3: return Y
        a, b = Y[0], Y[-1]; u = b - a; L = math.hypot(*u)
        d = np.abs(u[0] * (Y[:, 1] - a[1]) - u[1] * (Y[:, 0] - a[0])) / L if L > 1e-6 else np.hypot(*(Y - a).T)
        k = int(d.argmax())
        return np.vstack([dp(Y[:k + 1])[:-1], dp(Y[k:])]) if d[k] > tol else np.array([a, b])
    k = int(np.hypot(*(X - X[0]).T).argmax()); Z = np.vstack([X, X[:1]])
    return np.vstack([dp(Z[:k + 1])[:-1], dp(Z[k:])[:-1]])

def main():
    C = json.load(open(sys.argv[1]))['nring']; raw = sys.argv[2]
    g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0)); P = np.column_stack([C['px'], C['pz']])
    nodes, tocke, ceste, park, voda, jarek, Q = {}, {}, {}, {}, {}, {}, []
    for f in sorted(glob.glob(os.path.join(raw, '*'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'):
            nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon'))); t = {x.get('k'): x.get('v') for x in n.iter('tag')}
            if vrsta(t) is not None: tocke[n.get('id')] = t
        for w in r.iter('way'):
            t = {x.get('k'): x.get('v') for x in w.iter('tag')}; nds = [n.get('ref') for n in w.iter('nd')]
            if t.get('highway') == 'raceway': Q.append(nds)
            elif 'highway' in t: ceste[w.get('id')] = (nds, t)
            elif t.get('amenity') == 'parking' and len(nds) > 3 and nds[0] == nds[-1]: park[w.get('id')] = (nds, t)
            elif t.get('water') == 'basin' and len(nds) > 3 and nds[0] == nds[-1]: voda[w.get('id')] = nds
            elif t.get('waterway') == 'ditch' and 'tunnel' not in t: jarek[w.get('id')] = nds
    def xz(nds): ll = np.array([nodes[n] for n in nds if n in nodes]); return np.column_stack(geo.to_xz(*ll.T))
    Qg = np.array([p for nds in Q if len([n for n in nds if n in nodes]) > 1 for p in osm.dense([tuple(q) for q in xz(nds)])])
    R, t0, d0, d1, sc = osm.fit(P, Qg); print('poravnava OSM:', osm.stats(d1))
    # (v = OSM - igra pri vsaki točki proge; predmet gre za -v tam, kjer mu je pot najbližja)
    v = _rs.lokalno(P, Qg @ R.T + t0); T = cKDTree(P)
    def igra(X):
        X = X @ R.T + t0; Y = X
        for _ in range(4): Y = X - v[T.query(Y)[1]]
        return Y
    w = np.array(C['w']) if isinstance(C.get('w'), list) else np.full(len(P), float(C.get('w', 5.5)))
    bl, br = (np.array(C[k]) if k in C else w + 4 for k in ('bl', 'br'))
    def rob(p):   # (razdalja od sredine, metri za ograjo v igri, metri od štarta)
        d, i = T.query(p); a, b = P[i - 1], P[(i + 1) % len(P)]; u = (b - a) / math.hypot(*(b - a)); s = u[0] * (p[1] - P[i][1]) - u[1] * (p[0] - P[i][0])
        return d, d - (br[i] if s > 0 else bl[i]), ((i * C['ds'] - C['start']) % (len(P) * C['ds']))
    src = open(TRACK).read(); m = re.search(r'stranske: (\[\[.*?\]\]\]?),?\n', src)
    dost = [np.array(s[6]).reshape(-1, 2) for s in json.loads(m.group(1))] if m else []
    dost = cKDTree(np.array([p for L in dost for p in osm.dense([tuple(q) for q in L])])) if dost else None
    vozl = {}
    for wid in sorted(ceste, key=int):
        for k, n in enumerate(ceste[wid][0]): vozl.setdefault(n, []).append((wid, k))
    out, izp = [], []
    for nid in sorted(tocke, key=int):
        k = vrsta(tocke[nid]); p = igra(xz([nid]))[0]; d, za, s = rob(p)
        if d > PAS or k < 2 and d > OGRAJA: continue
        razlog = 'preblizu ograje' if za < ROB else 'na dostopu' if k < 2 and dost is not None and dost.query(p)[0] < 15 else 'brez ceste' if k < 2 and nid not in vozl else None
        if razlog: izp.append((round(s), k, round(za, 1), razlog)); continue
        kot, L = 0.0, 0.0
        if k < 2:
            wid, j = vozl[nid][0]; nds, t = ceste[wid]; X = xz(nds) @ R.T; a, b = X[max(0, j - 1)], X[min(len(X) - 1, j + 1)]
            kot = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2; kot = (kot + math.pi / 2) % math.pi - math.pi / 2; L = SIRINA.get(t['highway'], 5.0)
        elif k == 2: L = float(tocke[nid].get('height', '2').replace(',', '.'))
        out.append((s, [k, round(float(p[0]), 1), round(float(p[1]), 1), round(kot, 2), L]))
    par = []
    for pid in sorted(park, key=int):
        nds, t = park[pid]; sf = t.get('surface', '')
        if sf in TRAVA or t.get('parking') in ('underground', 'multi-storey', 'rooftop'): continue
        X = igra(xz(nds))[:-1]; D = np.array(osm.dense([tuple(q) for q in np.vstack([X, X[:1]])]))
        dd, ii = T.query(D); n = int(dd.argmin())
        if dd[n] > PAS: continue
        X = np.array(osm.dense([tuple(q) for q in np.vstack([X, X[:1]])]))[:-1]
        for q in X:   # (v igri širša cesta: rob odmaknjen do ROBP m za ograjo)
            d, i = T.query(q); za = rob(q)[1]
            if za < ROBP: q += (q - P[i]) / max(d, 1e-6) * (ROBP - za)
        Y = poenostavi(X, 0.6); x, y = np.array(Y).T
        if abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))) / 2 < PMIN: continue   # (posamezna mesta ob cesti)
        par.append((rob(D[n])[2], [1 if sf in GRAMOZ else 0, [round(float(c), 1) for p in Y for c in p]]))
    vode, jarki = [], []   # (izpade, kar bi v igri segalo bliže ograji kot bankina, ROBP)
    for D, zbir, zaprt in ((voda, vode, True), (jarek, jarki, False)):
        for wid in sorted(D, key=int):
            X = igra(xz(D[wid])); r = [rob(q) for q in osm.dense([tuple(q) for q in X])]
            if min(q[0] for q in r) > VODA or min(q[1] for q in r) < ROBP: continue
            Y = poenostavi(X[:-1], 0.3) if zaprt else X
            zbir.append((min(r)[2], [round(float(c), 1) for p in Y for c in p]))
    vode, jarki = ([e for _, e in sorted(q, key=lambda e: e[0])] for q in (vode, jarki))
    out = [e for _, e in sorted(out, key=lambda e: e[0])]; par = [e for _, e in sorted(par, key=lambda e: e[0])]
    if '--izpis' in sys.argv: print(*out, *[(q[0], len(q[1]) // 2, q[1][:2]) for q in par], sep='\n')
    print('predmeti', [sum(e[0] == k for e in out) for k in range(6)], 'izpadlo', izp); print('parkirisca', len(par), [len(e[1]) // 2 for e in par])
    print('vode', vode, 'jarki', jarki)
    if '--pisi' in sys.argv:
        for k, e in (('predmeti', out), ('parkirisca', par), ('vode', vode), ('jarki', jarki)):
            s = json.dumps(e, separators=(',', ':')); src, n = re.subn(r'(\n    ' + k + r': ).*?(,?\n)', lambda q: q.group(1) + s + ',\n', src, count=1); assert n == 1, k + ': v datoteki proge ni vrstice'
        open(TRACK, 'w').write(src); print('zapisano', TRACK)

if __name__ == '__main__': main()
