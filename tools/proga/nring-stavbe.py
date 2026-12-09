# Realizem S, Nürburg (docs/realizem/paket-s.md): manjkajoče stavbe v pasu 60 m ob progi iz OpenStreetMap (ODbL).
# V js/tracks/nring.js (bld: [x, z, dolžina, širina, kot, višina, vrsta]) je bilo v pasu 60 m 17 od 36 stavb iz OSM. Stavbe v igri so glede na
# OSM (poravnava na raceway, tools/cesta/osm.py fit) lokalno zamaknjene 5-25 m, zato nova stavba dobi zamik sosednjih stavb v igri (mediana
# 5 najbližjih parov stavba v igri : stavba v OSM s podobno ploščino, do 400 m) in se ne prekriva z njimi. Tloris je najmanjši pravokotnik okrog
# obrisa OSM; višina iz building:levels (2,8 m na nadstropje), sicer kot doslej; vrsta 1 (hala) za industrijo, trgovine, garaže in nad 600 m2.
# Brez gradbišč, ruševin, nadstreškov (building=roof) in stavb pod 30 m2. Imena se ne berejo.
#   python3 tools/proga/nring-stavbe.py <crte.json> <osm-raw mapa> [--pisi]
import sys, os, re, json, math, glob
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import osm
PAS, MINA = 60.0, 30.0
TRACK = os.path.join(HERE, '..', '..', 'js', 'tracks', 'nring.js')
HALA = {'industrial', 'commercial', 'retail', 'warehouse', 'garage', 'garages', 'hangar', 'supermarket', 'service', 'transportation'}
BREZ = {'construction', 'roof', 'ruins', 'collapsed', 'destroyed', 'demolished'}

def okvir(XY):   # najmanjši pravokotnik okrog obrisa: središče, dolžina, širina, kot dolge stranice
    best = None
    for k in range(len(XY) - 1):
        d = XY[k + 1] - XY[k]; L = math.hypot(*d)
        if L < 0.5: continue
        u = d / L; w = np.array([-u[1], u[0]]); a = XY @ u; b = XY @ w
        ar = (a.max() - a.min()) * (b.max() - b.min())
        if best is None or ar < best[0]: best = (ar, u, w, a.min(), a.max(), b.min(), b.max())
    ar, u, w, a0, a1, b0, b1 = best; c = u * (a0 + a1) / 2 + w * (b0 + b1) / 2; L, W = a1 - a0, b1 - b0
    if W > L: L, W, u = W, L, w
    return c, L, W, math.atan2(u[1], u[0])

def main():
    C = json.load(open(sys.argv[1]))['nring']; raw = sys.argv[2]; pisi = '--pisi' in sys.argv
    g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0)); P = np.column_stack([C['px'], C['pz']])
    nodes, ways, Q = {}, {}, []
    for f in sorted(glob.glob(os.path.join(raw, '*'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'): nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'):
            t = {x.get('k'): x.get('v') for x in w.iter('tag')}
            if 'building' in t: ways[w.get('id')] = ([nd.get('ref') for nd in w.iter('nd')], t)
            elif t.get('highway') == 'raceway':
                ll = [nodes[nd.get('ref')] for nd in w.iter('nd') if nd.get('ref') in nodes]
                if len(ll) < 2: continue
                x, z = geo.to_xz(*np.array(ll).T)
                for k in range(len(x) - 1):
                    for u in np.linspace(0, 1, max(2, int(math.hypot(x[k + 1] - x[k], z[k + 1] - z[k]) / 2)), endpoint=False): Q.append((x[k] + u * (x[k + 1] - x[k]), z[k] + u * (z[k + 1] - z[k])))
    R, t, d0, d1, sc = osm.fit(P, np.array(Q)); print('poravnava OSM:', osm.stats(d1))
    B = []
    for wid in sorted(ways, key=int):
        nds, tg = ways[wid]; ll = [nodes[n] for n in nds if n in nodes]
        if len(ll) < 4 or ll[0] != ll[-1]: continue
        x, z = geo.to_xz(*np.array(ll).T); XY = np.column_stack([x, z]) @ R.T + t
        a = 0.5 * abs(np.dot(XY[:-1, 0], XY[1:, 1]) - np.dot(XY[1:, 0], XY[:-1, 1]))
        B.append(dict(XY=XY, a=a, c=XY[:-1].mean(0), t=tg))
    src = open(TRACK).read(); m = re.search(r'bld: (\[\[.*?\]\]),', src); bld = json.loads(m.group(1))
    TC = cKDTree(np.array([b['c'] for b in B])); pari, used = [], set()
    for e in bld:   # pari: stavba v igri : stavba v OSM s podobno ploščino do 40 m
        idx = TC.query_ball_point([e[0], e[1]], 40); ar = e[2] * e[3]
        cand = [(abs(math.log(B[i]['a'] / ar)), i) for i in idx if B[i]['a'] > 0]
        if cand and min(cand)[0] < 0.15:
            i = min(cand)[1]; used.add(i); pari.append((B[i]['c'], np.array(e[:2]) - B[i]['c']))
    PC = cKDTree(np.array([p[0] for p in pari])); PO = np.array([p[1] for p in pari]); TP = cKDTree(P)
    BC = cKDTree(np.array([e[:2] for e in bld])); nove = []
    for i, b in enumerate(B):
        tg = b['t']; vr = tg.get('building')
        if i in used or b['a'] < MINA or vr in BREZ or 'ruins' in tg or tg.get('historic') == 'ruins': continue
        dd, jj = PC.query(b['c'], k=5, distance_upper_bound=400.0); jj = jj[np.isfinite(dd)]
        if len(jj) < 3: continue
        o = np.median(PO[jj], axis=0); XY = b['XY'] + o
        if TP.query(XY)[0].min() > PAS: continue
        c, L, W, ang = okvir(XY)
        if BC.query(c)[0] < max(10.0, 0.6 * math.hypot(L, W)): continue   # (v igri je tam že stavba)
        lv = re.match(r'\d+', tg.get('building:levels', '')); H = round(int(lv.group()) * 2.8, 1) if lv and int(lv.group()) > 0 else 0
        k = 1 if vr in HALA or b['a'] > 600 else 0
        nove.append([round(c[0], 1), round(c[1], 1), round(L, 1), round(W, 1), round(ang, 1), H, k])
        print('nova: %s %.0f m2, %.0f m od proge, zamik %.0f m' % (vr, b['a'], TP.query(XY)[0].min(), math.hypot(*o)))
    print('stavb v igri %d, parov z OSM %d, novih %d' % (len(bld), len(pari), len(nove)))
    if pisi and nove:
        s = json.dumps(bld + nove, separators=(',', ':')); open(TRACK, 'w').write(src.replace(m.group(1), s, 1)); print('zapisano', TRACK)

if __name__ == '__main__': main()
