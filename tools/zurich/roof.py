"""Zürich: the roofs' shapes of OSM (roof:shape) for the buildings of tools/zurich/zurich.json (bld): each OSM building (a way or a
multipolygon) is matched to the footprint whose centre lies within 4 m of its own; the parts (building:part) are left out.
    python3 -I tools/zurich/roof.py <folder with OSM .osm/.xml extracts of the route>   ->   tools/zurich/zurich-roof.json
Codes: 1 gabled (gabled, saltbox, double_saltbox, gambrel), 2 hipped (hipped, half-hipped, side_hipped), 3 mansard (mansard,
quadruple_saltbox), 4 flat (flat, skillion), 5 pyramidal; the rest (dome, onion, round, many) unknown. Data: © OpenStreetMap contributors (ODbL 1.0)."""
import json, math, os, sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
A_WGS, E2 = 6378137.0, 6.69437999014e-3
CODE = {'gabled': 1, 'saltbox': 1, 'double_saltbox': 1, 'gambrel': 1, 'hipped': 2, 'half-hipped': 2, 'side_hipped': 2,
        'mansard': 3, 'quadruple_saltbox': 3, 'flat': 4, 'skillion': 4, 'pyramidal': 5}

def radii(lat):
    s = math.sin(math.radians(lat)); w = 1 - E2 * s * s
    return A_WGS * (1 - E2) / w ** 1.5, A_WGS / math.sqrt(w)

def read(raw):
    nodes, ways, rels = {}, {}, {}
    for f in sorted(os.listdir(raw)):
        if not f.endswith(('.osm', '.xml')): continue
        for _, el in ET.iterparse(os.path.join(raw, f), events=('end',)):
            if el.tag == 'node': nodes[int(el.get('id'))] = (float(el.get('lat')), float(el.get('lon'))); el.clear()
            elif el.tag == 'way':
                ways[int(el.get('id'))] = ([int(c.get('ref')) for c in el if c.tag == 'nd'], {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}); el.clear()
            elif el.tag == 'relation':
                rels[int(el.get('id'))] = ([(c.get('type'), int(c.get('ref')), c.get('role')) for c in el if c.tag == 'member'], {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}); el.clear()
    return nodes, ways, rels

def centroid(P):
    a = cx = cz = 0.0
    for (x0, z0), (x1, z1) in zip(P, P[1:] + P[:1]):
        c = x0 * z1 - x1 * z0; a += c; cx += (x0 + x1) * c; cz += (z0 + z1) * c
    return None if abs(a) < 1e-6 else (cx / (3 * a), cz / (3 * a))

def main(raw):
    J = json.load(open(os.path.join(HERE, 'zurich.json')))
    lat0, lon0 = J['lat0'], J['lon0']; M, N = radii(lat0); c = math.cos(math.radians(lat0))
    xy = lambda ll: (math.radians(ll[1] - lon0) * N * c, -math.radians(ll[0] - lat0) * M)
    nodes, ways, rels = read(raw)
    B = J['bld']; G = {}
    for k, b in enumerate(B): G.setdefault((int(b[0] // 10), int(b[1] // 10)), []).append(k)
    shapes = []   # [outer ring, tags]
    for refs, t in ways.values():
        if 'building' in t and t.get('roof:shape') in CODE: shapes.append(([r for r in refs if r in nodes], t))
    for mem, t in rels.values():
        if t.get('type') == 'multipolygon' and 'building' in t and t.get('roof:shape') in CODE:
            outer = [m[1] for m in mem if m[0] == 'way' and m[2] == 'outer' and m[1] in ways]
            if len(outer) == 1: shapes.append(([r for r in ways[outer[0]][0] if r in nodes], t))
    code = [0] * len(B); n = 0
    for refs, t in shapes:
        P = [xy(nodes[r]) for r in refs]
        if len(P) > 1 and P[0] == P[-1]: P = P[:-1]
        if len(P) < 3: continue
        ce = centroid(P)
        if not ce: continue
        best = None
        for i in range(int(ce[0] // 10) - 1, int(ce[0] // 10) + 2):
            for j in range(int(ce[1] // 10) - 1, int(ce[1] // 10) + 2):
                for k in G.get((i, j), ()):
                    d = math.hypot(B[k][0] - ce[0], B[k][1] - ce[1])
                    if d < 4 and (best is None or d < best[0]): best = (d, k)
        if best: code[best[1]] = CODE[t['roof:shape']]; n += 1
    out = os.path.join(HERE, 'zurich-roof.json')
    json.dump(''.join(map(str, code)), open(out, 'w'))
    print('wrote', out, '; matched', n, 'of', len(shapes), 'tagged; by code', [code.count(v) for v in range(6)])

if __name__ == '__main__':
    main(sys.argv[1])
