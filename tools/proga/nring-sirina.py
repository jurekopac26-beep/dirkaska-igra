# Nürburg, širina ceste in mivka ob progi (js/tracks/nring.js: widths, gravelStrips) po OpenStreetMap (ODbL).
#   widths       [[metri od štarta, polovična širina], ...]: width poti highway=raceway, na katero pade točka proge; cesta v igri je na pol
#                poti med pravo širino in dosedanjimi 11 m, najmanj 9 m (odločitev uporabnika 21. 12., docs/proge/nring.md); kjer OSM širine nima, ostane 11 m; na dolžini štartne vrste najmanj 9,8 m
#   gravelStrips [[od, do, stran (-1 levo, 1 desno), širina od robnika]]: ploskve natural=sand ob progi (v igri do ograje, tudi če je v resnici peska več)
# Poravnava kot pri nring-predmeti.py. Izpiše obe vrstici; v js/tracks/nring.js ju vpiše --pisi.
#   python3 tools/proga/nring-sirina.py <crte.json> <osm-raw mapa> [--pisi]
import sys, os, re, json, math, glob
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import osm
import importlib.util
_sp = importlib.util.spec_from_file_location('nring_rastje', os.path.join(HERE, 'nring-rastje.py')); _rs = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_rs)
POL, MIN, PREHOD, KRATKO, ROBNIK, VRSTA, POLV = 5.5, 9.0, 30.0, 60.0, 1.5, 780.0, 4.9   # polovična širina doslej; najmanjša širina; dolžina prehoda; odseki, krajši od tega, se pridružijo sosedu; robnik v igri (Core curbW); štartna vrsta 100 avtov pred črto in polovična širina, da stojijo vsi (do 2,5 m široki, 3,4 m od sredine) na asfaltu
TRACK = os.path.join(HERE, '..', '..', 'js', 'tracks', 'nring.js')

def main():
    C = json.load(open(sys.argv[1]))['nring']; raw = sys.argv[2]
    g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0)); P = np.column_stack([C['px'], C['pz']]); N, ds = len(P), C['ds']
    nodes, Q, mivka = {}, {}, {}
    for f in sorted(glob.glob(os.path.join(raw, '*'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'): nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'):
            t = {x.get('k'): x.get('v') for x in w.iter('tag')}; nds = [n.get('ref') for n in w.iter('nd')]
            if t.get('highway') == 'raceway': Q[w.get('id')] = (nds, t)
            elif t.get('natural') == 'sand': mivka[w.get('id')] = (nds, t)
    def xz(nds): ll = np.array([nodes[n] for n in nds if n in nodes]); return np.column_stack(geo.to_xz(*ll.T))
    kos = [(k, osm.dense([tuple(q) for q in xz(nds)])) for k, (nds, t) in Q.items() if len([n for n in nds if n in nodes]) > 1]
    Qg = np.array([p for _, d in kos for p in d]); qk = [k for k, d in kos for _ in d]
    qs = np.concatenate([np.gradient(np.array(d), axis=0) if len(d) > 1 else np.zeros((len(d), 2)) for _, d in kos])
    R, t0, d0, d1, sc = osm.fit(P, Qg); print('poravnava OSM:', osm.stats(d1))
    v = _rs.lokalno(P, Qg @ R.T + t0); T = cKDTree(P)
    def igra(X):
        X = X @ R.T + t0; Y = X
        for _ in range(4): Y = X - v[T.query(Y)[1]]
        return Y
    s0 = C['start']; m = lambda i: (i * ds - s0) % (N * ds)
    # širina iz OSM pri vsaki točki (najbližja pot v isti smeri)
    X = igra(Qg); qs = qs @ R.T; qs /= np.maximum(np.hypot(*qs.T), 1e-9)[:, None]; K = cKDTree(X)
    tan = np.roll(P, -1, 0) - np.roll(P, 1, 0); tan /= np.hypot(*tan.T)[:, None]
    ow = np.full(N, np.nan)
    for i in range(N):
        d, j = K.query(P[i], k=40)
        for a, b in zip(d, j):
            if a > 9: break
            if abs(tan[i] @ qs[b]) > 0.9:
                s = Q[qk[b]][1].get('width', ''); ow[i] = float(s.split()[0].replace(',', '.')) if s else np.nan; break
    pol = np.where(np.isnan(ow), POL, np.maximum(MIN, (np.nan_to_num(ow) + 2 * POL) / 2) / 2); pol = np.where([m(i) > N * ds - VRSTA for i in range(N)], np.maximum(pol, POLV), pol); pol = np.round(pol, 2)
    # odseki enake širine, od štarta naprej
    order = np.argsort([m(i) for i in range(N)]); z = pol[order]; sm = np.array([m(i) for i in order]); ods = []
    for a, h in zip(sm, z):
        if not ods or ods[-1][1] != h: ods.append([a, h])
    k = 1
    while k < len(ods):   # kratki odseki
        konec = ods[k + 1][0] if k + 1 < len(ods) else N * ds
        if konec - ods[k][0] < KRATKO: del ods[k]
        elif ods[k][1] == ods[k - 1][1]: del ods[k]
        else: k += 1
    if ods[0][1] != ods[-1][1]: ods.append([N * ds - 330, ods[0][1]])
    kl = [[-315, ods[0][1]]]
    for (a, h), (b, q) in zip(ods, ods[1:]): kl += [[round(b - PREHOD / 2), h], [round(b + PREHOD / 2), q]]
    print('odseki:', [(round(a), 2 * h) for a, h in ods]); print('OSM:', [(round(a), ow[order][int(np.searchsorted(sm, a + 1))].item()) for a, h in ods[:-1]])
    print('povprečje', round(2 * float(np.mean(pol)), 2), 'prej', 2 * POL)
    W = 'widths: ' + json.dumps(kl, separators=(',', ':')) + ','
    kw = np.array(kl); wt = lambda s: float(np.interp(s, kw[:, 0], kw[:, 1]))
    pas = []
    for wid, (nds, t) in mivka.items():
        Y = igra(np.array(osm.dense([tuple(q) for q in xz(nds)]))); d, i = T.query(Y)
        if d.min() > 25: continue
        lat = np.array([tan[a][0] * (p[1] - P[a][1]) - tan[a][1] * (p[0] - P[a][0]) for p, a in zip(Y, i)]); s = np.array([m(a) for a in i]); st = 1 if np.median(lat) > 0 else -1
        a, b = float(s.min()), float(s.max()); sr = (a + b) / 2
        no = np.sort(np.abs(lat)); print('mivka %s: %.0f–%.0f m, stran %d, %.1f–%.1f m od sredine; polovična cesta %.2f' % (wid, a, b, st, no[0], no[-1], wt(sr)))
        zun = np.percentile([np.abs(lat[np.abs(s - q) < 6]).max() for q in np.arange(a, b + 1, 10.0) if (np.abs(s - q) < 6).any()], 75)   # zunanji rob, brez skrajnih izboklin
        pas.append([round(a), round(b), st, round(float(zun) - wt(sr) - ROBNIK, 1)])
    pas.sort(); G = 'gravelStrips: ' + json.dumps(pas, separators=(',', ':')) + ','
    print(W); print(G)
    if '--pisi' in sys.argv:
        src = open(TRACK).read()
        for ime, vr in (('widths', W), ('gravelStrips', G)):
            src, n = re.subn(r'(?m)^(    )' + ime + r': \[\[.*?\]\],', lambda q: q.group(1) + vr, src); print(ime, 'vpisano' if n else 'NI VRSTICE')
        open(TRACK, 'w').write(src)
main()
