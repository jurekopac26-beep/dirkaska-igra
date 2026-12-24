# Parand, Iran: the roadside features round the circuit from the OSM download of tools/proga-podatki.py (its RAW/parand-osm.json), for
# tools/parand/build.py: the motorways and the main road south and west of the circuit, the railway to the north, the new roads being built
# to the south-west, the power lines, the car parks, the planted woods and tree rows, the reservoirs:
#   python3 -I tools/parand/obcestje.py RAW/parand-osm.json   -> tools/parand/obcestje.json
# Every line as [x, z, ...] (0.1 m) in the data's frame (tools/parand/parand.json: x east, z south, origin the finish line), cut to what
# lies within R m of the centre line; the areas as closed outlines. Data: © OpenStreetMap contributors (ODbL 1.0); the file derived from it
# is under the ODbL 1.0 too.
import json, math, os, sys
import numpy as np
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'parand.json'))); lat0, lon0 = J['lat0'], J['lon0']
D = json.load(open(sys.argv[1])); NODES, WAYS = D['nodes'], D['ways']
A_WGS, E2 = 6378137.0, 0.00669437999014   # (the data tool's frame: x = dlon N cos(lat0), z = -dlat M, WGS84 radii at lat0)
sn = math.sin(math.radians(lat0)); w = 1 - E2 * sn * sn; RM = A_WGS * (1 - E2) / w ** 1.5; RN = A_WGS / math.sqrt(w); CL = math.cos(math.radians(lat0))
def xz(n): la, lo = NODES[n][0], NODES[n][1]; return (math.radians(lo - lon0) * RN * CL, -math.radians(la - lat0) * RM)
KD = cKDTree(np.array(J['line']).reshape(-1, 2))

def cut(pts, R, step=None):   # the parts of a line within R m of the centre line (densified to step m first, so a long segment is cut where it leaves)
    if step:
        q = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            m = max(1, int(math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / step)))
            q += [(a[0] + (b[0] - a[0]) * t / m, a[1] + (b[1] - a[1]) * t / m) for t in range(1, m + 1)]
        pts = q
    d = KD.query(np.array(pts))[0]; out = []; cur = []
    for p, dd in zip(pts, d):
        if dd <= R: cur.append(p)
        elif cur: out.append(cur); cur = []
    if cur: out.append(cur)
    return [c for c in out if len(c) > 1]

def flat(c): return [round(v, 1) for p in c for v in p]

O = {k: [] for k in ('mw', 'pr', 'sec', 'rail', 'con', 'pow', 'park', 'wood', 'row', 'water')}
for wid, (refs, t) in WAYS.items():
    pts = [xz(n) for n in refs if n in NODES]
    if len(pts) < 2: continue
    hw = t.get('highway'); closed = refs[0] == refs[-1]
    if hw in ('motorway', 'motorway_link'):
        for c in cut(pts, 1600, 40): O['mw'].append([int(t.get('lanes', '3' if hw == 'motorway' else '1'))] + flat(c))
    elif hw in ('primary', 'primary_link'):
        for c in cut(pts, 1600, 40): O['pr'].append([int(t.get('lanes', '2'))] + flat(c))
    elif hw in ('secondary', 'tertiary'):
        for c in cut(pts, 900, 40): O['sec'].append(flat(c))
    elif hw == 'construction':
        for c in cut(pts, 700, 20): O['con'].append(flat(c))
    elif t.get('railway') == 'rail':
        for c in cut(pts, 1600, 40): O['rail'].append(flat(c))
    elif t.get('power') == 'line':
        if KD.query(np.array(pts))[0].min() < 1600: O['pow'].append(flat(pts))   # (whole: the pylons stand at its nodes)
    elif closed and len(pts) > 3 and KD.query(np.array(pts))[0].min() < 900:
        if t.get('amenity') == 'parking': O['park'].append(flat(pts[:-1]))
        elif t.get('landuse') == 'forest' or t.get('natural') == 'wood': O['wood'].append(flat(pts[:-1]))
        elif t.get('natural') == 'water' or t.get('landuse') == 'reservoir': O['water'].append(flat(pts[:-1]))
    if t.get('natural') == 'tree_row':
        for c in cut(pts, 900): O['row'].append(flat(c))
json.dump(O, open(os.path.join(HERE, 'obcestje.json'), 'w'), separators=(',', ':'))
print({k: (len(v), sum(len(x) for x in v) // 2) for k, v in O.items()})
