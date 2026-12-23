#!/usr/bin/env python3
"""tools/luanda/osm-dec.json from OpenStreetMap (API 0.6, ODbL): the crossings and traffic lights on the lap's own ways, the car parks by
the road, the lawns, parks and woods by the road, the rows of concrete blocks between the carriageways and the road bridges that come down to the lap, in the frame of luanda.json (tools/proga-podatki.py: x = dlon * N cos(lat0), z = -dlat * M, the WGS84 radii at lat0; the first
export, 21. 12. 2026, took the equatorial radius for the latitude too, which put everything up to ~13 m too far north).
    python3 -I tools/luanda/osm-dec.py [folder with .osm files of the API's map call; none: downloaded]"""
import json, math, os, sys, urllib.request, xml.etree.ElementTree as ET
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(os.path.join(HERE, 'luanda.json')))
BOXES = ['13.2140,-8.8275,13.2240,-8.8140', '13.2180,-8.8140,13.2290,-8.8050', '13.2240,-8.8125,13.2400,-8.8060']   # (lon, lat, lon, lat: along the line)
A_WGS, F_WGS = 6378137.0, 1 / 298.257223563
e2 = F_WGS * (2 - F_WGS); sn = math.sin(math.radians(J['lat0'])); w = math.sqrt(1 - e2 * sn * sn); M, N = A_WGS * (1 - e2) / w ** 3, A_WGS / w; C = math.cos(math.radians(J['lat0']))
def proj(lat, lon): return (math.radians(lon - J['lon0']) * N * C, -math.radians(lat - J['lat0']) * M)
LINE = np.array(J['line']).reshape(-1, 2); STEP = J['step']
TRGI, BRVI = ['530916981'], ['371901333']   # (place=square, the outer ring of the pedestrian area's relation 7635415; highway=footway + bridge=yes)

def read():
    if len(sys.argv) > 1: return [open(os.path.join(sys.argv[1], f), 'rb').read() for f in sorted(os.listdir(sys.argv[1])) if f.endswith('.osm')]
    return [urllib.request.urlopen(urllib.request.Request('https://api.openstreetmap.org/api/0.6/map?bbox=' + b, headers={'User-Agent': 'proga-podatki'}), timeout=180).read() for b in BOXES]

def to_line(p):   # metres along the line, distance from it (- = on its left)
    d = np.hypot(*(LINE - p).T); i = int(np.argmin(d)); k = max(0, min(len(LINE) - 2, i if i + 1 < len(LINE) and (i == 0 or d[i + 1] < d[i - 1]) else i - 1))
    a, b = LINE[k], LINE[k + 1]; t = b - a; u = float(np.clip((p - a) @ t / (t @ t), 0, 1)); q = a + t * u; return (k + u) * STEP, math.copysign(float(np.hypot(*(q - p))), t[0] * (p[1] - q[1]) - t[1] * (p[0] - q[0]))

def simplify(P, tol):   # Douglas-Peucker
    if len(P) < 3: return P
    a, b = np.array(P[0]), np.array(P[-1]); d = b - a; l = np.hypot(*d) or 1; dist = [abs(d[0] * (q[1] - a[1]) - d[1] * (q[0] - a[0])) / l if l > 1e-6 else math.hypot(q[0] - a[0], q[1] - a[1]) for q in P[1:-1]]
    k = int(np.argmax(dist)) + 1
    return simplify(P[:k + 1], tol)[:-1] + simplify(P[k:], tol) if dist[k - 1] > tol else [P[0], P[-1]]

def main():
    nodes, tags, ways = {}, {}, {}
    for raw in read():
        for el in ET.fromstring(raw):
            t = {x.get('k'): x.get('v') for x in el.findall('tag')}
            if el.tag == 'node': nodes[el.get('id')] = proj(float(el.get('lat')), float(el.get('lon'))); tags[el.get('id')] = t
            elif el.tag == 'way': ways[el.get('id')] = (t, [n.get('ref') for n in el.findall('nd')])
    on, parks, blocks, land = {}, [], [], []
    for wid, (t, nd) in sorted(ways.items(), key=lambda kv: int(kv[0])):
        P = [nodes[n] for n in nd if n in nodes]
        if t.get('highway') and t.get('oneway') == 'yes' and len(P) > 1:
            for n, p, q in zip(nd, P, P[1:] + [P[-2]]):   # a node of a way that lies on the line and runs its way
                k = tags.get(n, {}).get('highway'); s, d = to_line(np.array(p)); s2, d2 = to_line(np.array(q))
                if k in ('crossing', 'traffic_signals', 'stop', 'give_way') and abs(d) < 1.0 and abs(d2) < 1.5: on[n] = [int(round(s)), k, tags[n].get('crossing', '') if k == 'crossing' else '']
        kind = 1 if t.get('landuse') == 'grass' else 2 if t.get('leisure') in ('park', 'garden') else 3 if t.get('landuse') == 'forest' or t.get('natural') == 'wood' else 0
        if kind and len(P) > 3 and nd[0] == nd[-1] and len(P) == len(nd):
            A = np.array(P); dense = np.concatenate([np.linspace(a, b, max(2, int(np.hypot(*(b - a)) / 5) + 1)) for a, b in zip(A[:-1], A[1:])]); near = [to_line(p) for p in dense]
            if min(abs(d) for _, d in near) <= 90:
                S = simplify([tuple(p) for p in A[:-1]], 0.6); land.append((kind, min(near, key=lambda q: abs(q[1]))[0], [kind, wid, [round(float(v), 1) for p in S + [S[0]] for v in p]]))
        if t.get('amenity') == 'parking' and len(P) > 3 and nd[0] == nd[-1]:
            A = np.array(P); area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(A[:-1], A[1:]))) / 2
            dense = np.concatenate([np.linspace(a, b, max(2, int(np.hypot(*(b - a)) / 2) + 1)) for a, b in zip(A[:-1], A[1:])])
            if area > 100 and min(abs(to_line(p)[1]) for p in dense) <= 45:
                S = simplify([tuple(p) for p in A[:-1]], 0.6); parks.append((to_line(A.mean(0))[0], [wid, [round(float(v), 1) for p in S + [S[0]] for v in p]]))
        if t.get('barrier') == 'block' and len(P) > 1:
            R = [to_line(np.array(p)) for p in P]
            if all(-15 < r[1] < 0 for r in R): blocks.append([int(round(min(r[0] for r in R))), int(round(max(r[0] for r in R)))])
    # the road bridges that come down to the lap (highway on a bridge, one way, an end within 40 m of the line), and the roads and paths they cross (not on a bridge themselves)
    def cross(a, b, c, d):
        r, q = b - a, d - c; den = r[0] * q[1] - r[1] * q[0]
        if abs(den) < 1e-9: return None
        t = ((c - a)[0] * q[1] - (c - a)[1] * q[0]) / den; u = ((c - a)[0] * r[1] - (c - a)[1] * r[0]) / den
        return t if 0 < t < 1 and 0 < u < 1 else None
    spans = []
    for wid, (t, nd) in sorted(ways.items(), key=lambda kv: int(kv[0])):
        if not (t.get('bridge') == 'yes' and t.get('highway') in ('primary', 'secondary', 'tertiary') and t.get('oneway') == 'yes') or any(n not in nodes for n in nd): continue
        P = np.array([nodes[n] for n in nd]); cum = np.concatenate([[0], np.cumsum(np.hypot(*(P[1:] - P[:-1]).T))])
        if min(abs(to_line(P[0])[1]), abs(to_line(P[-1])[1])) > 40: continue
        under = []
        for w2, (t2, nd2) in ways.items():
            if w2 == wid or not t2.get('highway') or t2.get('bridge') or any(n not in nodes for n in nd2): continue
            Q = np.array([nodes[n] for n in nd2])
            for k in range(len(P) - 1):
                for c, d in zip(Q[:-1], Q[1:]):
                    x = cross(P[k], P[k + 1], c, d)
                    if x is not None: under.append([round(float(cum[k] + x * (cum[k + 1] - cum[k])), 1), t2['highway']])
        spans.append([wid, int(t.get('lanes', 0) or 0), [round(float(v), 1) for p in P for v in p], sorted(under)])
    # the paved square by the road and the footbridge between two buildings (the user's decision luanda-brv C, 23. 12. 2026): by their OSM ids
    trgi = [[w_, [round(float(v), 1) for p in simplify([nodes[n] for n in ways[w_][1][:-1]], 0.3) + [nodes[ways[w_][1][0]]] for v in p]] for w_ in TRGI if w_ in ways]
    brvi = [[w_, [round(float(v), 1) for n in ways[w_][1] for v in nodes[n]]] for w_ in BRVI if w_ in ways]
    rows = []
    for a, b in sorted(blocks):   # (ways that meet end to end are one row)
        if rows and a <= rows[-1][1] + 2: rows[-1][1] = max(rows[-1][1], b)
        else: rows.append([a, b])
    out = {'vir': '© OpenStreetMap contributors (ODbL 1.0), API 0.6, 22. 12. 2026, v okviru luanda.json (tools/luanda/osm-dec.py). naCesti: vozlišča na voznem pasu proge [m vzdolž črte, vrsta, crossing]; '
                  'parkirisca: amenity=parking do 45 m od proge, nad 100 m2, poenostavljeno na 0,6 m [način OSM, [x, z, …]]; bloki: barrier=block do 15 m levo od proge [od, do, m vzdolž črte]; '
                  'zelenje: 1 landuse=grass, 2 leisure=park/garden, 3 landuse=forest/natural=wood do 90 m od proge [vrsta, način OSM, [x, z, …]]; '
                  'mostovi (23. 12. 2026): cestni mostovi (bridge=yes, enosmerni), ki se končajo do 40 m od proge [način OSM, pasovi, [x, z, …], [[m vzdolž mostu, highway prečkane poti], …]]; '
                  'trgi (23. 12. 2026): place=square, zunanji obroč peš površine (relacija 7635415, highway=pedestrian, area=yes; oznake surface ni) [način OSM, [x, z, …]]; brvi: highway=footway, bridge=yes med stavbama [način OSM, [x, z, …]]',
           'naCesti': sorted(on.values()), 'bloki': rows, 'parkirisca': [p for _, p in sorted(parks, key=lambda q: q[0])], 'zelenje': [p for _, _, p in sorted(land, key=lambda q: q[:2])], 'mostovi': spans, 'trgi': trgi, 'brvi': brvi}
    with open(os.path.join(HERE, 'osm-dec.json'), 'w') as f:
        f.write('{\n  "vir": %s,\n  "naCesti": %s,\n  "bloki": %s,\n  "parkirisca": [\n    %s\n  ],\n  "zelenje": [\n    %s\n  ],\n  "mostovi": [\n    %s\n  ],\n  "trgi": %s,\n  "brvi": %s\n}\n' % (json.dumps(out['vir'], ensure_ascii=False), json.dumps(out['naCesti'], ensure_ascii=False), json.dumps(out['bloki']), ',\n    '.join(json.dumps(p) for p in out['parkirisca']), ',\n    '.join(json.dumps(p) for p in out['zelenje']), ',\n    '.join(json.dumps(p) for p in out['mostovi']), json.dumps(out['trgi']), json.dumps(out['brvi'])))
    print('naCesti', len(out['naCesti']), out['naCesti']); print('bloki', out['bloki']); print('parkirisca', len(out['parkirisca'])); print('zelenje', [p[:2] for p in out['zelenje']]); print('mostovi', [(p[0], p[1], p[3]) for p in out['mostovi']])

if __name__ == '__main__': main()
