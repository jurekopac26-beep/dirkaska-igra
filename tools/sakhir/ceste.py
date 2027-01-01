# Sakhir: the service roads and the asphalt of the other layouts that the track data cut off 60-110 m from the circuit (tools/proga-podatki.py's
# "roads"; ALT in build.py), carried on along the same OSM ways: the service roads to LIM m from the circuit, the other layouts to the end of
# their way. Writes tools/sakhir/ceste.json ({"svc", "alt": [[x, z, x, z, ...], ...]}: each piece from its cut end outwards, in the frame of
# sakhir.json); build.py joins them to the ends.   python3 -I tools/sakhir/ceste.py <map.osm>   (config.json's box from the OSM API 0.6)
import json, math, os, sys
import xml.etree.ElementTree as ET
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); LIM, CUT = 130, 52
J = json.load(open(os.path.join(HERE, 'sakhir.json'))); LINE = np.array(J['line']).reshape(-1, 2)
src = open(os.path.join(HERE, 'build.py'), encoding='utf-8').read(); g = {}; exec(src[src.index('ALT = ['):src.index('DRAG = ')], g)
f = math.radians(J['lat0']); M = 111132.954 - 559.822 * math.cos(2 * f) + 1.175 * math.cos(4 * f); N = 111412.84 * math.cos(f) - 93.5 * math.cos(3 * f)
root = ET.parse(sys.argv[1]).getroot()
nd = {n.get('id'): ((float(n.get('lon')) - J['lon0']) * N, -(float(n.get('lat')) - J['lat0']) * M) for n in root.iter('node')}
W = []
for w in root.iter('way'):
    t = {k.get('k'): k.get('v') for k in w.iter('tag')}
    if t.get('highway') in ('service', 'raceway') and not t.get('tunnel') and t.get('area') != 'yes':
        W.append((t['highway'], [nd[r.get('ref')] for r in w.iter('nd') if r.get('ref') in nd]))

def dist(p): return float(np.hypot(LINE[:, 0] - p[0], LINE[:, 1] - p[1]).min())
def ext(piece, kind, lim, have):
    """both ends of a piece that lie on a node inside an OSM way's length: the way's nodes on from there, away from the piece,
    up to the first node there already (have: the nodes of all the pieces, these too)"""
    out = []; P = [tuple(piece[k:k + 2]) for k in range(0, len(piece), 2)]
    for e, inner in ((P[0], P[1]), (P[-1], P[-2])):
        if dist(e) < CUT: continue
        for hw, Q in W:
            if hw != kind: continue
            i = min(range(len(Q)), key=lambda i: math.dist(Q[i], e))
            if math.dist(Q[i], e) > 0.6: continue
            nb = [k for k in (i - 1, i + 1) if 0 <= k < len(Q)]; on = [k for k in nb if math.dist(Q[k], inner) < 0.6 or any(math.dist(Q[k], q) < 0.6 for q in P)]
            if not on: continue   # (the piece is not of this way)
            for k in nb:
                if k in on: continue
                st = k - i; q = [e]
                while 0 <= k < len(Q):
                    a, b = q[-1], Q[k]; L = math.dist(a, b); n = max(1, int(L / 5)); cut = None
                    for m in range(1, n + 1):
                        p = (a[0] + (b[0] - a[0]) * m / n, a[1] + (b[1] - a[1]) * m / n)
                        if dist(p) > lim: cut = p; break
                    q.append(cut or b)
                    if cut or any(math.dist(b, h) < 0.6 for h in have): break
                    k += st
                have += q[1:]; out.append([round(v, 1) for p in q for v in p])
    return out

svc = [r[-1] for r in J['roads'] if r[0] == 'service' and r[3] != 2]
def nodes(L): return [tuple(p[k:k + 2]) for p in L for k in range(0, len(p), 2)]
hs, ha = nodes(svc), nodes(g['ALT'])
out = {'svc': [e for p in svc for e in ext(p, 'service', LIM, hs)], 'alt': [e for p in g['ALT'] for e in ext(p, 'raceway', 1e9, ha)]}
def ln(q): return sum(math.dist(q[k:k + 2], q[k + 2:k + 4]) for k in range(0, len(q) - 2, 2))
for k, v in out.items(): print(k, len(v), 'pieces', round(sum(map(ln, v))), 'm', [round(ln(q)) for q in v])
open(os.path.join(HERE, 'ceste.json'), 'w').write('{\n' + ',\n'.join('"%s": [\n%s\n]' % (k, ',\n'.join(json.dumps(q, separators=(',', ':')) for q in v)) for k, v in out.items()) + '\n}\n')
