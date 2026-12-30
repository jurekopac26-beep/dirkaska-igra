# Aguascalientes, Mehika: the surroundings from OSM that the generic extract (tools/proga-podatki.py: roads within 120 m) does not hold:
# the access road along the outside of the lap up to the national road, the national road (two carriageways of two lanes) and its two
# links, the road east of the circuit, the pond between them and the one building outline there is (an industrial hall in the north).
#   python3 -I tools/aguascalientes/okolica.py <extract.osm>   -> tools/aguascalientes/okolica.json, then python3 -I tools/aguascalientes/build.py
#   (<extract.osm>: the OSM API's map of the box -102.336,21.7155,-102.319,21.7305)
# The ways are cut where they go farther than 322 m from the lap's line (the world's ground surely reaches 330 m). OSM has no widths here:
# hw (half the width) is an estimate from the class and the lanes. The data's frame, before build.py's shift to the finish line.
# OSM: (c) OpenStreetMap contributors, ODbL 1.0.
import json, math, os, sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__)); FAR = 322.0
CESTE = {   # way: hw; the first three are the access road (highway=service)
    '184905694': 3, '1036679507': 3, '296347024': 3, '296347021': 3.75, '296347025': 3.75, '942562953': 3, '945740649': 3, '444533870': 3.25}
SVC = ('184905694', '1036679507', '296347024')
HALA, RIBNIK = '444533881', '444533874'
r = ET.parse(sys.argv[1]).getroot()
N = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
W = {w.get('id'): [k.get('ref') for k in w.iter('nd')] for w in r.iter('way')}
A = json.load(open(os.path.join(HERE, 'aguascalientes.json')))
lat0, lon0 = A['lat0'], A['lon0']; a = 6378137.0; e2 = 0.00669437999014
s = math.sin(math.radians(lat0)); M = a * (1 - e2) / (1 - e2 * s * s) ** 1.5; Nn = a / math.sqrt(1 - e2 * s * s); c = math.cos(math.radians(lat0))
P = lambda nid: (math.radians(N[nid][1] - lon0) * Nn * c, -math.radians(N[nid][0] - lat0) * M)
l = A['line']; L = [(l[i], l[i + 1]) for i in range(0, len(l), 2)]
dl = lambda p: min(math.hypot(p[0] - x, p[1] - z) for x, z in L)
flat = lambda pl: [round(v, 1) for p in pl for v in p]

ceste = []
for wid, hw in CESTE.items():
    nds = [P(n) for n in W[wid] if n in N]; cur = []
    def end():
        global cur
        if len(cur) > 1: ceste.append([hw, flat(cur), wid in SVC]); print(wid, len(cur), 'points,', round(min(map(dl, cur))), 'm from the line at its closest point')
        cur = []
    for k in range(len(nds) - 1):
        p, q = nds[k], nds[k + 1]; n = max(1, math.ceil(math.dist(p, q) / 5))
        for t in range(n + 1):   # every 5 m; only the way's own nodes and the cuts are kept
            w = (p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n)
            if dl(w) > FAR: end(); continue
            if not cur or t in (0, n):
                if not cur or math.dist(cur[-1], w) > 0.5: cur.append(w)
            elif dl((w[0] + (q[0] - p[0]) / n, w[1] + (q[1] - p[1]) / n)) > FAR: cur.append(w)
    end()

h = [P(n) for n in W[HALA][:-1]]; e = (h[1][0] - h[0][0], h[1][1] - h[0][1]); f = (h[2][0] - h[1][0], h[2][1] - h[1][1])
hala = [round(sum(p[0] for p in h) / 4, 1), round(sum(p[1] for p in h) / 4, 1), round(math.hypot(*e), 1), round(math.hypot(*f), 1), round(math.degrees(math.atan2(e[1], e[0])), 1)]
assert len(h) == 4, 'the hall is no longer a rectangle'
ribnik = flat([P(n) for n in W[RIBNIK][:-1]])
print('hala', hala, '| ribnik', ribnik)
json.dump({'svc': [q for hw, q, sv in ceste if sv], 'ceste': [[hw, q] for hw, q, sv in ceste if not sv], 'hala': hala, 'ribnik': ribnik}, open(os.path.join(HERE, 'okolica.json'), 'w'), separators=(',', ':'))
