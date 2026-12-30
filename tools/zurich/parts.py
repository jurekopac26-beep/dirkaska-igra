"""Zürich: the parts (building:part) of the landmarks of tools/zurich/zurich.json (landmarks) as OSM draws them, each with its own height,
the height it starts at and its roof: a part belongs to the landmark whose outline holds its centre; the towers (man_made=tower) are left
out (they are landmarks of their own).
    python3 -I tools/zurich/parts.py <folder with OSM .osm/.xml extracts of the route>   ->   tools/zurich/zurich-parts.json
Each part: [landmark's index, min_height, height, roof code, roof:height, outline x, z, ...] (metres, the route's frame); roof codes as
roof.py (1 gabled, 2 hipped, 3 mansard, 4 flat, 5 pyramidal; 0 none tagged: flat). Data: © OpenStreetMap contributors (ODbL 1.0)."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (roof.py's helpers, beside it; -I leaves its folder off the path)
from roof import CODE, HERE, centroid, radii, read

def num(v, d=0.0):
    try: return float(str(v).split()[0].replace(',', '.'))
    except (TypeError, ValueError): return d

def inpoly(P, x, z):
    c = False
    for (ax, az), (bx, bz) in zip(P, P[1:] + P[:1]):
        if (az > z) != (bz > z) and x < ax + (bx - ax) * (z - az) / (bz - az): c = not c
    return c

def main(raw):
    J = json.load(open(os.path.join(HERE, 'zurich.json')))
    lat0, lon0 = J['lat0'], J['lon0']; M, N = radii(lat0); c = math.cos(math.radians(lat0))
    xy = lambda ll: (math.radians(ll[1] - lon0) * N * c, -math.radians(ll[0] - lat0) * M)
    nodes, ways, rels = read(raw)
    marks = [[(m[5][k], m[5][k + 1]) for k in range(0, len(m[5]), 2)] for m in J['landmarks']]
    out = []
    for refs, t in ways.values():
        if 'building:part' not in t or t.get('man_made') == 'tower' or 'height' not in t: continue
        P = [xy(nodes[r]) for r in refs if r in nodes]
        if len(P) > 1 and P[0] == P[-1]: P = P[:-1]
        if len(P) < 3: continue
        ce = centroid(P)
        if not ce: continue
        for k, MP in enumerate(marks):
            if len(MP) > 2 and inpoly(MP, *ce):
                rh = num(t.get('roof:height')) if t.get('roof:shape') in CODE else 0.0
                out.append([k, num(t.get('min_height')), num(t['height']), CODE.get(t.get('roof:shape'), 0), rh] + [round(v, 1) for p in P for v in p])
                break
    out.sort(key=lambda p: (p[0], p[1], p[2]))
    dst = os.path.join(HERE, 'zurich-parts.json')
    json.dump(out, open(dst, 'w'), separators=(',', ':'))
    print('wrote', dst, ';', len(out), 'parts in', len({p[0] for p in out}), 'landmarks')

if __name__ == '__main__':
    main(sys.argv[1])
