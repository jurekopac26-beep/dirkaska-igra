# Realizem S, Nürburg (docs/realizem/paket-s.md): stavbe v js/tracks/nring.js (bld: [x, z, dolžina, širina, kot, višina, vrsta]) po
# OpenStreetMap (ODbL). Poravnava na raceway (tools/cesta/osm.py fit) je ena za vso progo; proga v igri je ponekod 10-17 m vstran od OSM,
# zato gre stavba iz OSM v igro z lokalnim zamikom proge (nring-rastje.py lokalno): glede na progo v igri stoji tam, kjer stoji ob pravi.
#   brez --prestavi: samo manjkajoče stavbe v pasu 60 m (zamik sosednjih stavb v igri; 9. 12. 2026, 8 stavb)
#   --prestavi: vse stavbe (odločitev B, 9. 12. 2026): stavba v igri s parom v OSM (podobna ploščina in razmerje stranic do 40 m, vsak obris enkrat) dobi
#     tloris (najmanjši pravokotnik okrog obrisa) in položaj iz OSM; brez para se premakne kot mediana 5 najbližjih parov. Višina in vrsta
#     ostaneta; stavba, ki bi segla na cesto (do 1,5 m za ograjo, tu w + 6 m od osi), se odmakne od osi.
# Manjkajoče: tloris iz OSM; višina iz building:levels (2,8 m na nadstropje), sicer kot doslej; vrsta 1 (hala) za industrijo, trgovine,
# garaže in nad 600 m2. Brez gradbišč, ruševin, nadstreškov (building=roof) in stavb pod 30 m2. Imena se ne berejo.
#   python3 tools/proga/nring-stavbe.py <crte.json> <osm-raw mapa> [--prestavi] [--pisi]
import sys, os, re, json, math, glob
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import osm
import importlib.util
_sp = importlib.util.spec_from_file_location('nring_rastje', os.path.join(HERE, 'nring-rastje.py')); _rs = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_rs)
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
    if '--prestavi' in sys.argv: return prestavi(sys.argv, P, C, Q, R, t, B, bld, src, m, pisi)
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

def prestavi(argv, P, C, Q, R, t, B, bld, src, m, pisi):
    V = _rs.lokalno(P, np.array(Q) @ R.T + t); TP = cKDTree(P); w = np.array(C['w'])
    def igra(c):   # poravnan OSM -> igra: minus lokalni zamik proge ob točki
        g = c - V[TP.query(c)[1]]
        for _ in range(3): g = c - V[TP.query(g)[1]]
        return c - g   # (zamik)
    TC = cKDTree(np.array([b['c'] for b in B])); cand = []
    for i, e in enumerate(bld):
        ar = e[2] * e[3]
        for j in TC.query_ball_point([e[0], e[1]], 40):
            if 'okv' not in B[j]: B[j]['okv'] = okvir(B[j]['XY'])
            Lo, Wo = B[j]['okv'][1:3]   # (in podobno razmerje stranic: ena ploščina ima lahko več oblik)
            if B[j]['a'] > 0 and abs(math.log(B[j]['a'] / ar)) < 0.15 and abs(math.log((Lo / max(Wo, 0.1)) / (e[2] / max(e[3], 0.1)))) < 0.4: cand.append((abs(math.log(B[j]['a'] / ar)) + math.hypot(e[0] - B[j]['c'][0], e[1] - B[j]['c'][1]) / 100, i, j))
    par, used = {}, set()
    for sc_, i, j in sorted(cand):
        if i in par or j in used: continue
        par[i] = j; used.add(j)
    out, prem = [list(e) for e in bld], {}
    for i, j in par.items():
        XY = B[j]['XY'] - igra(B[j]['c']); c, L, W, ang = okvir(XY); e = bld[i]
        out[i] = [c[0], c[1], L, W, ang, e[5], e[6]]; prem[i] = c - np.array(e[:2])
    ki = sorted(prem); KC = cKDTree(np.array([bld[i][:2] for i in ki])); KO = np.array([prem[i] for i in ki])
    for i, e in enumerate(bld):
        if i in par: continue
        dd, jj = KC.query(e[:2], k=5, distance_upper_bound=400.0); jj = jj[np.isfinite(dd)]
        o = np.median(KO[jj], axis=0) if len(jj) else np.zeros(2); out[i][0] += o[0]; out[i][1] += o[1]; prem[i] = o
    def vog(e):
        ca, sa = math.cos(e[4]), math.sin(e[4]); return np.array([(e[0] + ca * a - sa * b, e[1] + sa * a + ca * b) for a, b in ((-e[2] / 2, -e[3] / 2), (e[2] / 2, -e[3] / 2), (e[2] / 2, e[3] / 2), (-e[2] / 2, e[3] / 2))])
    def pokriva(X, Y):   # (SAT: pravokotnika se prekrivata)
        for Z in (X, Y):
            for q in range(4):
                n = Z[(q + 1) % 4] - Z[q]; n = np.array([-n[1], n[0]]); a, b = X @ n, Y @ n
                if a.max() < b.min() or b.max() < a.min(): return False
        return True
    pre = {(i, j) for i in range(len(bld)) for j in range(i + 1, len(bld)) if math.hypot(bld[i][0] - bld[j][0], bld[i][1] - bld[j][1]) < 80 and pokriva(vog(bld[i]), vog(bld[j]))}
    raz = 0
    for i in range(len(out)):   # novo prekrivanje (ni bilo v igri): umakne se stavba brez para, sicer manjša
        for j in range(i + 1, len(out)):
            if (i, j) in pre or math.hypot(out[i][0] - out[j][0], out[i][1] - out[j][1]) > 80: continue
            u, v = (j, i) if (j not in par, -out[j][2] * out[j][3]) > (i not in par, -out[i][2] * out[i][3]) else (i, j)
            if not pokriva(vog(out[u]), vog(out[v])): continue
            d = np.array(out[u][:2]) - np.array(out[v][:2]); d /= max(1e-6, np.linalg.norm(d)); raz += 1
            for _ in range(40):
                out[u][0] += d[0]; out[u][1] += d[1]
                if not pokriva(vog(out[u]), vog(out[v])): break
    odm = 0
    for e in out:   # ne na cesto: vogali vsaj w + 6 m od osi
        for _ in range(20):
            ca, sa = math.cos(e[4]), math.sin(e[4])
            V4 = [(e[0] + ca * a - sa * b, e[1] + sa * a + ca * b) for a in (-e[2] / 2, e[2] / 2) for b in (-e[3] / 2, e[3] / 2)] + [(e[0], e[1])]
            dq, jq = TP.query(V4); k = int(np.argmin(dq - w[jq] - 6))
            if dq[k] - w[jq[k]] - 6 >= 0: break
            n = np.array(V4[k]) - P[jq[k]]; n /= max(1e-6, np.linalg.norm(n)); s_ = w[jq[k]] + 6 - dq[k] + 0.5
            e[0] += n[0] * s_; e[1] += n[1] * s_; odm += 1
    D = np.array([math.hypot(*prem[i]) for i in range(len(bld))]); dP = TP.query(np.array([e[:2] for e in out]))[0]
    print('stavb %d, s parom v OSM %d, brez para %d; premik mediana %.1f m, p90 %.1f m, največ %.1f m; odmikov od ceste %d, razmaknjenih %d' % (len(bld), len(par), len(bld) - len(par), np.median(D), np.percentile(D, 90), D.max(), odm, raz))
    print('v pasu 60 m: prej %d, zdaj %d' % ((TP.query(np.array([e[:2] for e in bld]))[0] < 60).sum(), (dP < 60).sum()))
    out = [[round(e[0], 1), round(e[1], 1), round(e[2], 1), round(e[3], 1), round(e[4], 1), e[5], e[6]] for e in out]
    if pisi:
        s = json.dumps(out, separators=(',', ':')); open(TRACK, 'w').write(src.replace(m.group(1), s, 1)); print('zapisano', TRACK)

if __name__ == '__main__': main()
