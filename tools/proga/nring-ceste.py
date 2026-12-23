# Nürburg, javne ceste ob dolgi ravnini (Döttinger Höhe) in kar stoji ob njih (js/tracks/nring.js: javne), po OpenStreetMap (ODbL).
#   javne [vrsta, širina, [x, z, ...]]:
#     0 javna cesta (highway=primary, secondary, tertiary in njihovi priključki; širina iz oznake width, sicer pasovi × 3,5 m, sicer po razredu)
#     1 betonska ograja ob cesti (barrier=jersey_barrier; širina 0)
#     2 drogovi voda srednje napetosti (power=pole na power=minor_line; točke po vrsti, žice gredo od droga do droga)
#     3 zid ob progi (barrier=wall; širina 0), samo v pasovih ZID: OSM ga ima tik za jekleno ograjo, v igri stoji vsaj ZROB m za njeno črto
#       (cesta v igri je širša od prave); zid na mostu (layer) izpade, ograjo mostu nariše igra sama
# Pas: OD..DO m od štarta, do PAS m od sredine proge. Kar bi v igri seglo bliže kot ROB m za ograjo, se odreže (cesta v igri je širša od
# prave, na asfalt proge in bankino ne gre nič). Lega: ena poravnava na raceway (tools/cesta/osm.py fit) in lokalni zamik proge
# (nring-rastje.py lokalno), kot stavbe in parkirišča. Imen, številk cest in opisov orodje ne prepisuje.
# Mostovi proge čez cesto (brO v datoteki proge): igra tam sama izkoplje usek in položi cesto pod mostom, zato cesta iz OSM, ki se v useku
# konča ali gre pod progo, v pasu useka izpade; cesta, ki gre čez usek (vzdolž proge), ostane in jo igra položi na most.
#   python3 tools/proga/nring-ceste.py <crte.json> <osm-raw mapa> [--pisi] [--izpis]
import sys, os, re, json, math, glob, subprocess
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import osm
import importlib.util
_sp = importlib.util.spec_from_file_location('nring_rastje', os.path.join(HERE, 'nring-rastje.py')); _rs = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_rs)
OD, DO, PAS, ROB, USEK = 17780.0, 20700.0, 90.0, 3.4, 13.0   # USEK: pol širine useka pod mostom proge (js/world.js nrH: dno 12 m, strme brežine)
ZID, ZROB = [(7860.0, 8180.0)], 1.0
# javne ceste drugod ob progi (popis #1627): samo ceste (vrsta 0), ožji pas; cesta na mostu čez progo (bridge) se ne riše
# zasilni izhodi (highway=raceway, kratek krak od osi proge na D): pri dveh samo del za ograjo kot asfaltni trak (ograja zaprta);
# pri treh (ODPRTI, odgovor uporabnika v #1627, nring-odprtine-ograja) je ograja odprta: krak gre v vrstico odcepi (Track.stubs), od osi proge do konca,
# točka na ~6 m, višina najbližje točke proge (iz igre, node), polovična širina OSIR in rob OROB sta oceni
IZHODI, IROB, ISIR = [(6060.0, 6115.0), (6755.0, 6810.0), (7805.0, 7865.0), (8055.0, 8115.0), (8460.0, 8500.0)], 0.6, 5.0
ODPRTI, OSIR, OROB = [(6060.0, 6115.0), (7805.0, 7865.0), (8055.0, 8115.0)], 2.5, 0.6
DRUGOD, DPAS = [(300.0, 900.0), (1700.0, 2100.0), (15100.0, 15500.0)], 60.0   # zid v Breidscheidu, levo
# cesti, ki gresta pod progo pri 1,91 in 17,81 km (brO), in ceste, ki se nanju vežejo: do DPROGA m od proge (teren sega 480 m) in DMOST m od mostu,
# da se s proge ne vidi slepega konca (odgovor uporabnika v #1627, nring-slepi-cesti)
DALJE, DMOST, DPROGA = [1910.0, 17806.0], 900.0, 450.0
TRACK = os.path.join(HERE, '..', '..', 'js', 'tracks', 'nring.js')
RAZRED = {'primary': 7.5, 'secondary': 6.5, 'tertiary': 6.0}

def sirina(t):
    try: return round(float(t['width'].replace(',', '.').split()[0]), 1)
    except (KeyError, ValueError): pass
    try: return round(int(t['lanes']) * 3.5 + 0.5, 1)
    except (KeyError, ValueError): pass
    return RAZRED[t['highway'].replace('_link', '')]

def poenostavi(Y, tol):   # Douglas-Peucker za odprto črto
    if len(Y) < 3: return Y
    a, b = Y[0], Y[-1]; u = b - a; L = math.hypot(*u)
    d = np.abs(u[0] * (Y[:, 1] - a[1]) - u[1] * (Y[:, 0] - a[0])) / L if L > 1e-6 else np.hypot(*(Y - a).T)
    k = int(d.argmax())
    return np.vstack([poenostavi(Y[:k + 1], tol)[:-1], poenostavi(Y[k:], tol)]) if d[k] > tol else np.array([a, b])

def main():
    C = json.load(open(sys.argv[1]))['nring']; raw = sys.argv[2]
    g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0)); P = np.column_stack([C['px'], C['pz']])
    nodes, ntag, ways, Q, RW = {}, {}, {}, [], {}
    for f in sorted(glob.glob(os.path.join(raw, '*'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'):
            nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
            for x in n.iter('tag'):
                if x.get('k') == 'power': ntag[n.get('id')] = x.get('v')
        for w in r.iter('way'):
            t = {x.get('k'): x.get('v') for x in w.iter('tag')}; nds = [n.get('ref') for n in w.iter('nd')]
            if t.get('highway') == 'raceway': Q.append(nds); RW[w.get('id')] = (nds, t)
            elif t.get('highway', '').replace('_link', '') in RAZRED or t.get('barrier') in ('jersey_barrier', 'wall') or t.get('power') in ('minor_line', 'line'): ways[w.get('id')] = (nds, t)
    def xz(nds): ll = np.array([nodes[n] for n in nds if n in nodes]); return np.column_stack(geo.to_xz(*ll.T))
    Qg = np.array([p for nds in Q if len([n for n in nds if n in nodes]) > 1 for p in osm.dense([tuple(q) for q in xz(nds)])])
    R, t0, d0, d1, sc = osm.fit(P, Qg); print('poravnava OSM:', osm.stats(d1))
    v = _rs.lokalno(P, Qg @ R.T + t0); T = cKDTree(P)
    def igra(X):
        X = X @ R.T + t0; Y = X
        for _ in range(4): Y = X - v[T.query(Y)[1]]
        return Y
    w = np.array(C['w']) if isinstance(C.get('w'), list) else np.full(len(P), float(C.get('w', 5.5)))
    bl, br = (np.array(C[k]) if k in C else w + 4 for k in ('bl', 'br'))
    def rob(p):   # (razdalja od sredine, metri za ograjo v igri, metri od štarta, stran)
        d, i = T.query(p); a, b = P[i - 1], P[(i + 1) % len(P)]; u = (b - a) / math.hypot(*(b - a)); s = u[0] * (p[1] - P[i][1]) - u[1] * (p[0] - P[i][0])
        return d, d - (br[i] if s > 0 else bl[i]), ((i * C['ds'] - C['start']) % (len(P) * C['ds'])), 1 if s > 0 else -1
    def kosi(X, rob0, drugod=False, most=None):   # deli črte v pasu in dovolj daleč za ograjo
        D = np.array(osm.dense([tuple(q) for q in X])); out, cur = [], []
        for p in D:
            d, za, s, _ = rob(p)
            if (OD <= s <= DO and d <= PAS or drugod and d <= DPAS and any(a <= s <= b for a, b in DRUGOD) or most is not None and d <= DPROGA and math.hypot(*(p - most)) <= DMOST) and za >= rob0: cur.append(p)
            else:
                if len(cur) > 1: out.append(np.array(cur))
                cur = []
        if len(cur) > 1: out.append(np.array(cur))
        return [poenostavi(K, 0.4) for K in out]
    src = open(TRACK).read(); N = len(P)
    BR = [int(T.query(np.array(b[:2]))[1]) for b in json.loads(re.search(r'brO: (\[\[.*?\]\])', src).group(1))]
    dalje = {}   # cesta -> most, od katerega se nadaljuje (po skupnih krajiščih)
    for i in BR:
        if min(abs((i * C['ds'] - C['start']) % (N * C['ds']) - m) for m in DALJE) > 30: continue
        W = {k: [n for n in nds if n in nodes] for k, (nds, t) in ways.items() if 'highway' in t}; vrsta = [k for k, n in W.items() if len(n) > 1 and cKDTree(np.array(osm.dense([tuple(q) for q in igra(xz(n))]))).query(P[i])[0] < 25]
        while vrsta:
            k = vrsta.pop()
            if k in dalje: continue
            dalje[k] = P[i]; kr = {W[k][0], W[k][-1]}
            vrsta += [q for q, n in W.items() if q not in dalje and len(n) > 1 and kr & set(n) and np.hypot(*(igra(xz(n)) - P[i]).T).min() <= DMOST]
    def usek(p):   # (vzdolž proge od osi useka, če je točka v pasu useka; sicer None)
        for i in BR:
            u = P[(i + 1) % N] - P[i - 1]; u = u / math.hypot(*u); a = float((p - P[i]) @ u); l = abs(float(u[0] * (p[1] - P[i][1]) - u[1] * (p[0] - P[i][0])))
            if abs(a) < USEK + 6 and l < 95: return i, a
        return None
    def brez_useka(X):   # kosi ceste brez dela v useku, razen kadar gre cesta čezenj
        D = np.array(osm.dense([tuple(q) for q in X])); A = [usek(p) for p in D]; cez = set()
        for i in BR:
            a = [q[1] for q in A if q and q[0] == i]
            if a and min(a) < -USEK and max(a) > USEK: cez.add(i)
        out, cur = [], []
        for p, q in zip(D, A):
            if q and abs(q[1]) < USEK and q[0] not in cez:
                if len(cur) > 1: out.append(np.array(cur))
                cur = []
            else: cur.append(p)
        if len(cur) > 1: out.append(np.array(cur))
        return out
    def odcep(X):   # vrstica odcepi: [m od štarta, stran, kot, vrsta, makadam, dolžina, konec, pol širine, rob, ime, [x, z, y, ...]]
        l = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(X, axis=0).T))]); u = np.linspace(0, l[-1], max(2, round(l[-1] / 6)) + 1)
        K = np.column_stack([np.interp(u, l, X[:, 0]), np.interp(u, l, X[:, 1])])
        return [round(rob(K[0])[2]), rob(X[-1])[3], 145, 1, 0, int(l[-1]), 2, OSIR, OROB, '', [round(float(v), n) for p in K for v, n in ((p[0], 1), (p[1], 1), (HY[T.query(p)[1]], 2))]]
    HY = json.loads(subprocess.run(['node', '-e', "const C=require('./tests/lib/core.js').loadCore(),T=new C.Track(C.TRACKS.find(d=>d.id==='nring'));console.log(JSON.stringify([...T.hy]))"], cwd=os.path.join(HERE, '..', '..'), capture_output=True, text=True, check=True).stdout)
    out, odc = [], []
    for wid in sorted(RW, key=int):   # zasilni izhodi: krak, ki se začne na osi proge in konča za ograjo
        nds, t = RW[wid]; nn = [n for n in nds if n in nodes]
        if len(nn) < 2 or t.get('bridge') or t.get('layer'): continue
        X = igra(xz(nn))
        ra, rb = rob(X[0]), rob(X[-1]); l = sum(math.hypot(*(b - a)) for a, b in zip(X, X[1:]))
        if l > 70 or min(ra[0], rb[0]) > 3 or max(ra[1], rb[1]) < 1.5: continue
        if any(a <= rob(X[0])[2] <= b or a <= rob(X[-1])[2] <= b for a, b in ODPRTI): odc.append(odcep(X if ra[0] < rb[0] else X[::-1])); continue
        D = [p for p in np.array(osm.dense([tuple(q) for q in X])) if rob(p)[1] >= IROB + ISIR / 4 and any(a <= rob(p)[2] <= b for a, b in IZHODI)]
        if len(D) > 1 and math.hypot(*(D[-1] - D[0])) >= 1.5: K = poenostavi(np.array(D), 0.3); out.append((rob(K[0])[2], [0, float(t.get('width', ISIR)), K]))
    for wid in sorted(ways, key=int):
        nds, t = ways[wid]; nn = [n for n in nds if n in nodes]
        if len(nn) < 2: continue
        X = igra(xz(nn))
        if t.get('power'):
            K = [p for n, p in zip(nn, X) if ntag.get(n) in ('pole', 'tower') and OD <= rob(p)[2] <= DO and rob(p)[0] <= PAS and rob(p)[1] >= ROB]
            if len(K) > 1: out.append((rob(K[0])[2], [2, 0, K]))
            continue
        if t.get('barrier') == 'wall':
            if t.get('layer'): continue
            D = np.array(osm.dense([tuple(q) for q in X])); cur = []
            for p in list(D) + [None]:
                r = rob(p) if p is not None else None
                if r and any(a <= r[2] <= b for a, b in ZID) and r[0] <= 25:
                    i = T.query(p)[1]; cur.append(p + (p - P[i]) / max(r[0], 1e-6) * max(0.0, ZROB - r[1]))
                else:
                    if len(cur) > 1: K = poenostavi(np.array(cur), 0.3); out.append((rob(K[0])[2], [3, 0, K]))
                    cur = []
            continue
        if t.get('barrier'):
            for K in kosi(X, ROB): out.append((rob(K[0])[2], [1, 0, K]))
            continue
        sr = sirina(t)
        if t.get('tunnel') in ('yes', 'building_passage') or t.get('covered') == 'yes':
            continue   # (podvoz: pod progo ga igra naredi sama iz brO, pod javno cesto je v useku)
        for Y in brez_useka(X):
            for K in kosi(Y, ROB + sr / 2, t.get('bridge') in (None, 'no'), dalje.get(wid)):
                if sum(math.hypot(*(b - a)) for a, b in zip(K, K[1:])) >= 3: out.append((rob(K[0])[2], [0, sr, K]))
    # betonska ograja stoji ob robu ceste: kjer bi po poravnavi segla na cestišče, se odmakne na njegov rob
    CS = [(np.array(osm.dense([tuple(q) for q in K])), s) for _, (k, s, K) in out if k == 0]
    if CS:
        CT = cKDTree(np.vstack([c for c, _ in CS])); CW = np.concatenate([np.full(len(c), s) for c, s in CS]); CP = CT.data
        for e in out:
            if e[1][0] != 1: continue
            D = np.array(osm.dense([tuple(q) for q in e[1][2]]))
            for q in D:
                d, i = CT.query(q); m = CW[i] / 2 + 0.6
                if d < m: q += (q - CP[i]) / max(d, 1e-6) * (m - d) if d > 0.05 else 0
            e[1][2] = poenostavi(D, 0.3)
    out = [[k, s, [round(float(c), 1) for p in K for c in p]] for _, (k, s, K) in sorted(out, key=lambda e: (e[0], e[1][0]))]
    if '--izpis' in sys.argv:
        for k, s, q in out: a, b = rob(np.array(q[:2])), rob(np.array(q[-2:])); print(k, s, len(q) // 2, 'od %d m, %+.0f m' % (a[2], a[3] * a[0]), 'do %d m, %+.0f m' % (b[2], b[3] * b[0]))
    print('javne', [sum(e[0] == k for e in out) for k in range(4)], 'točk', sum(len(e[2]) // 2 for e in out))
    for q in sorted(odc): print('odcepi', json.dumps(q, separators=(',', ':')))   # (v js/tracks/nring.js: odcepi, ročno)
    if '--pisi' in sys.argv:
        s = json.dumps(out, separators=(',', ':'))
        src, n = re.subn(r'(\n    javne: ).*?(,?\n)', lambda q: q.group(1) + s + ',\n', src, count=1); assert n == 1, 'javne: v datoteki proge ni vrstice'
        open(TRACK, 'w').write(src); print('zapisano', TRACK)

if __name__ == '__main__': main()
