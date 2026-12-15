"""Zürich: the street furniture OSM maps along the route (within 62 m of tools/zurich/zurich.json's line): the benches (amenity=bench)
and the drinking fountains (amenity=drinking_water; the town's many troughs with a column).
    python3 -I tools/zurich/street.py <folder with OSM .osm/.xml extracts of the route>   ->   tools/zurich/zurich-street.json
{"bench": [[x, z, a], ...], "fount": [[x, z, a], ...], "canopy": [bld index, ...]} (metres, the route's frame; a: the angle of the bench's long side (x toward z), the
seat facing +90° of it; OSM's direction tag where it has one, else along the nearest path or street within 8 m, facing it; a fountain's
trough along the nearest way). Data: © OpenStreetMap contributors (ODbL 1.0)."""
import json, math, os, sys
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (roof.py's helpers, beside it; -I leaves its folder off the path)
from roof import HERE, radii

WAYS = ('footway', 'path', 'pedestrian', 'living_street', 'residential', 'service', 'unclassified', 'tertiary', 'secondary', 'primary', 'cycleway', 'steps')

def read(raw):
    nodes, tagged, ways, roofs = {}, {}, [], []
    for f in sorted(os.listdir(raw)):
        if not f.endswith(('.osm', '.xml')): continue
        for _, el in ET.iterparse(os.path.join(raw, f), events=('end',)):
            if el.tag == 'node':
                nid = int(el.get('id')); nodes[nid] = (float(el.get('lat')), float(el.get('lon')))
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if t.get('amenity') in ('bench', 'drinking_water'): tagged[nid] = t
                el.clear()
            elif el.tag == 'way':
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if t.get('highway') in WAYS: ways.append([int(c.get('ref')) for c in el if c.tag == 'nd'])
                if t.get('building') == 'roof': roofs.append([int(c.get('ref')) for c in el if c.tag == 'nd'])
                el.clear()
            elif el.tag == 'relation': el.clear()
    return nodes, tagged, ways, roofs

def main(raw):
    J = json.load(open(os.path.join(HERE, 'zurich.json')))
    lat0, lon0 = J['lat0'], J['lon0']; M, N = radii(lat0); c = math.cos(math.radians(lat0))
    xy = lambda ll: (math.radians(ll[1] - lon0) * N * c, -math.radians(ll[0] - lat0) * M)
    nodes, tagged, ways, roofs = read(raw)
    L = J['line']; line = [(L[k], L[k + 1]) for k in range(0, len(L), 2)]
    G = {}   # (the route's points every ~2 m, in 50 m cells)
    for (ax, az), (bx, bz) in zip(line, line[1:] + line[:1]):
        n = max(1, int(math.hypot(bx - ax, bz - az) / 2))
        for q in range(n): x, z = ax + (bx - ax) * q / n, az + (bz - az) * q / n; G.setdefault((int(x // 50), int(z // 50)), []).append((x, z))
    near = lambda x, z: min((math.hypot(px - x, pz - z) for i in (-1, 0, 1) for j in (-1, 0, 1) for px, pz in G.get((int(x // 50) + i, int(z // 50) + j), ())), default=1e9)
    S = {}   # (the ways' segments, in 20 m cells)
    for refs in ways:
        P = [xy(nodes[r]) for r in refs if r in nodes]
        for a, b in zip(P, P[1:]):
            for cell in {(int(a[0] // 20), int(a[1] // 20)), (int(b[0] // 20), int(b[1] // 20))}: S.setdefault(cell, []).append((a, b))
    def seg(x, z):   # the nearest way's segment within 8 m: (its angle, the side it lies on: +1 at +90° of it)
        best = None
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                for (ax, az), (bx, bz) in S.get((int(x // 20) + i, int(z // 20) + j), ()):
                    dx, dz = bx - ax, bz - az; l2 = dx * dx + dz * dz
                    if l2 < 1e-6: continue
                    t = max(0.0, min(1.0, ((x - ax) * dx + (z - az) * dz) / l2)); qx, qz = ax + dx * t - x, az + dz * t - z; d = math.hypot(qx, qz)
                    if d < 8 and (best is None or d < best[0]): best = (d, math.atan2(dz, dx), 1 if (-dz * qx + dx * qz) > 0 else -1)
        return best
    out = {'bench': [], 'fount': []}
    for nid, t in sorted(tagged.items()):
        x, z = xy(nodes[nid])
        if near(x, z) > 62: continue
        sg = seg(x, z); a = 0.0
        if t['amenity'] == 'bench' and t.get('direction', '').replace('.', '', 1).isdigit():
            # OSM's direction: the way the sitter looks, in degrees from north (z grows southwards in the route's frame)
            d = math.radians(float(t['direction'])); a = math.atan2(-math.cos(d), math.sin(d)) - math.pi / 2
        elif sg: a = sg[1] if sg[2] > 0 else sg[1] + math.pi
        out['bench' if t['amenity'] == 'bench' else 'fount'].append([round(x, 1), round(z, 1), round(math.atan2(math.sin(a), math.cos(a)), 2)])
    # the open roofs (building=roof: the tram stops' shelters, the bicycle stands' roofs): their index into zurich.json's bld (the nearest
    # centre within 3 m), the game draws them as a roof on posts instead of a house
    B = J['bld']; out['canopy'] = []
    for refs in roofs:
        P = [xy(nodes[r]) for r in refs if r in nodes]
        if refs and refs[0] == refs[-1]: P = P[:-1]
        if len(P) < 3: continue
        cx, cz = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P)
        d, n = min((math.hypot(b[0] - cx, b[1] - cz), n) for n, b in enumerate(B))
        if d < 3 and n not in out['canopy']: out['canopy'].append(n)
    out['canopy'].sort()
    dst = os.path.join(HERE, 'zurich-street.json')
    json.dump(out, open(dst, 'w'), separators=(',', ':'))
    print('wrote', dst, ';', len(out['bench']), 'benches,', len(out['fount']), 'drinking fountains,', len(out['canopy']), 'open roofs')

if __name__ == '__main__':
    main(sys.argv[1])
