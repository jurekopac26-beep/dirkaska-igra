"""Zürich: the street furniture OSM maps along the route (within REACH = 150 m of tools/zurich/zurich.json's line: the side streets' to the
edge of the chase camera's view, as their lamps and trees; 62 m until 15. 12.): the benches (amenity=bench)
and the drinking fountains (amenity=drinking_water; the town's many troughs with a column), the lamps hung on wires across the street
(highway=street_lamp with lamp_mount=suspended or support=wire), the traffic signals (highway=traffic_signals), the bollards
(barrier=bollard, the nodes and the rows of them), the bicycle stands (amenity=bicycle_parking) and the tram stops' platforms
(public_transport=platform or railway=platform, the areas and the lines); since the fifth round of 15. 12. also the waste baskets
(amenity=waste_basket), the post boxes (amenity=post_box), the give way and stop signs (highway=give_way, highway=stop: the way the traffic
they face goes, by OSM's direction=forward/backward on the way, else toward the junction next to them) and the walls, hedges, fences and
railings (barrier=wall, city_wall, retaining_wall, hedge, fence, railing, handrail: the parts of them within REACH, OSM's height where it has one);
since the sixth round the fire hydrants (emergency=fire_hydrant; the pillar ones, fire_hydrant:type=underground left out: only a lid) and the
lamps on the walls of the houses (highway=street_lamp with lamp_mount=wall or support=wall_mounted).
    python3 -I tools/zurich/street.py <folder with OSM .osm/.xml extracts of the route>   ->   tools/zurich/zurich-street.json
{"bench": [[x, z, a], ...], "fount": [[x, z, a], ...], "canopy": [bld index, ...], "hang": [[x, z, a], ...], "sig": [[x, z, a], ...],
"boll": [x, z, x, z, ...], "bike": [[x, z, a, stands], ...], "plat": [[closed 1 / 0, x, z, x, z, ...], ...], "bin": [x, z, x, z, ...],
"post": [[x, z, a], ...], "sign": [[x, z, 0 give way / 1 stop, the traffic's angle], ...], "barr": [[0 wall, 1 retaining wall, 2 hedge, 3 fence,
5 railing, OSM's height or 0, x, z, x, z, ...], ...], "hyd": [[x, z, a, 0 grey / 1 light grey], ...], "wall": [[x, z], ...] the lamps on a wall} (metres, the route's frame; a: the
angle of the bench's long side (x toward z), the seat facing +90° of it; OSM's direction tag where it has one, else along the nearest path or
street within 8 m, facing it; a fountain's trough, a hung lamp's street, a signal's street and a row of bicycle stands along the nearest way;
the stands: OSM's capacity / 2, 2-8, else 4; the signals within 8 m of each other one; a hydrant's outlets along the nearest way; its colour
OSM's colour, untagged as the tagged ones: grey). Data: © OpenStreetMap contributors (ODbL 1.0)."""
import json, math, os, sys
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (roof.py's helpers, beside it; -I leaves its folder off the path)
from roof import HERE, radii

REACH = 150
BARR = {'wall': 0, 'city_wall': 0, 'retaining_wall': 1, 'hedge': 2, 'fence': 3, 'railing': 5, 'handrail': 5}
WAYS = ('footway', 'path', 'pedestrian', 'living_street', 'residential', 'service', 'unclassified', 'tertiary', 'secondary', 'primary', 'cycleway', 'steps')

def read(raw):
    nodes, tagged, ways, roofs, other = {}, {}, [], [], []; seen = set()
    for f in sorted(os.listdir(raw)):
        if not f.endswith(('.osm', '.xml')): continue
        for _, el in ET.iterparse(os.path.join(raw, f), events=('end',)):
            if el.tag == 'node':
                nid = int(el.get('id')); nodes[nid] = (float(el.get('lat')), float(el.get('lon')))
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if t.get('amenity') in ('bench', 'drinking_water', 'bicycle_parking', 'waste_basket', 'post_box') or t.get('highway') in ('street_lamp', 'traffic_signals', 'give_way', 'stop') or t.get('barrier') == 'bollard' or t.get('emergency') == 'fire_hydrant': tagged[nid] = t
                el.clear()
            elif el.tag == 'way':
                if el.get('id') in seen: el.clear(); continue   # (the extracts overlap: each way once)
                seen.add(el.get('id')); t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if t.get('highway') in WAYS: ways.append([int(c.get('ref')) for c in el if c.tag == 'nd'])
                if t.get('barrier') in BARR: other.append((t, [int(c.get('ref')) for c in el if c.tag == 'nd']))
                if t.get('building') == 'roof': roofs.append([int(c.get('ref')) for c in el if c.tag == 'nd'])
                if t.get('barrier') == 'bollard' or t.get('amenity') == 'bicycle_parking' or t.get('public_transport') == 'platform' or t.get('railway') == 'platform':
                    other.append((t, [int(c.get('ref')) for c in el if c.tag == 'nd']))
                el.clear()
            elif el.tag == 'relation': el.clear()
    return nodes, tagged, ways, roofs, other

def main(raw):
    J = json.load(open(os.path.join(HERE, 'zurich.json')))
    lat0, lon0 = J['lat0'], J['lon0']; M, N = radii(lat0); c = math.cos(math.radians(lat0))
    xy = lambda ll: (math.radians(ll[1] - lon0) * N * c, -math.radians(ll[0] - lat0) * M)
    nodes, tagged, ways, roofs, other = read(raw)
    L = J['line']; line = [(L[k], L[k + 1]) for k in range(0, len(L), 2)]
    G = {}   # (the route's points every ~2 m, in 50 m cells)
    for (ax, az), (bx, bz) in zip(line, line[1:] + line[:1]):
        n = max(1, int(math.hypot(bx - ax, bz - az) / 2))
        for q in range(n): x, z = ax + (bx - ax) * q / n, az + (bz - az) * q / n; G.setdefault((int(x // 50), int(z // 50)), []).append((x, z))
    R = range(-(REACH // 50 + 1), REACH // 50 + 2)   # (the cells to look in: all within REACH)
    near = lambda x, z: min((math.hypot(px - x, pz - z) for i in R for j in R for px, pz in G.get((int(x // 50) + i, int(z // 50) + j), ())), default=1e9)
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
    out = {'bench': [], 'fount': [], 'hang': [], 'sig': [], 'boll': [], 'bike': [], 'plat': [], 'bin': [], 'post': [], 'sign': [], 'barr': [], 'hyd': [], 'wall': []}
    W = {}   # (the ways each node is on: a sign's way, the junctions)
    for w, refs in enumerate(ways):
        for r in refs: W.setdefault(r, set()).add(w)
    def travel(nid, t):   # (the angle the traffic a give way or stop sign faces goes: OSM's direction on the way, else toward the junction)
        for w in sorted(W.get(nid, ())):
            refs = ways[w]; k = refs.index(nid); prv = refs[k - 1] if k > 0 else None; nxt = refs[k + 1] if k + 1 < len(refs) else None
            d = t.get('direction'); src = prv if d == 'forward' else nxt if d == 'backward' else None
            if d not in ('forward', 'backward'):
                for nb, other_ in ((nxt, prv), (prv, nxt)):
                    if nb is not None and len(W.get(nb, ())) > 1: src = other_ if other_ is not None else None; tgt = nb; break
                else: continue
                if src is None and tgt in nodes: (ax, az), (bx, bz) = xy(nodes[nid]), xy(nodes[tgt]); return math.atan2(bz - az, bx - ax)
            if src is None or src not in nodes: continue
            (ax, az), (bx, bz) = xy(nodes[src]), xy(nodes[nid]); return math.atan2(bz - az, bx - ax)
        return None
    r1, r2 = (lambda v: round(v, 1)), (lambda a: round(math.atan2(math.sin(a), math.cos(a)), 2))
    cap = lambda t: max(2, min(8, round(int(t['capacity']) / 2))) if t.get('capacity', '').isdigit() else 4
    for nid, t in sorted(tagged.items()):
        x, z = xy(nodes[nid])
        if near(x, z) > REACH: continue
        sg = seg(x, z); a = 0.0
        if t.get('highway') == 'street_lamp':
            if (t.get('lamp_mount') == 'suspended' or t.get('support') in ('wire', 'suspended')) and sg: out['hang'].append([r1(x), r1(z), r2(sg[1])])
            elif t.get('lamp_mount') == 'wall' or t.get('support') == 'wall_mounted': out['wall'].append([r1(x), r1(z)])
            continue
        if t.get('highway') == 'traffic_signals':
            if sg and all(math.hypot(x - q[0], z - q[1]) > 8 for q in out['sig']): out['sig'].append([r1(x), r1(z), r2(sg[1])])
            continue
        if t.get('emergency') == 'fire_hydrant':
            if t.get('fire_hydrant:type') != 'underground': out['hyd'].append([r1(x), r1(z), r2(sg[1] if sg else 0), 1 if t.get('colour') in ('lightgrey', 'lightgray', 'silver') else 0])
            continue
        if t.get('barrier') == 'bollard': out['boll'] += [r1(x), r1(z)]; continue
        if t.get('amenity') == 'waste_basket': out['bin'] += [r1(x), r1(z)]; continue
        if t.get('highway') in ('give_way', 'stop'):
            a = travel(nid, t)
            if a is not None: out['sign'].append([r1(x), r1(z), 1 if t['highway'] == 'stop' else 0, r2(a)])
            continue
        if t.get('amenity') == 'post_box': out['post'].append([r1(x), r1(z), r2((sg[1] if sg[2] > 0 else sg[1] + math.pi) if sg else 0)]); continue
        if t.get('amenity') == 'bicycle_parking': out['bike'].append([r1(x), r1(z), r2(sg[1] if sg else 0), cap(t)]); continue
        if t['amenity'] == 'bench' and t.get('direction', '').replace('.', '', 1).isdigit():
            # OSM's direction: the way the sitter looks, in degrees from north (z grows southwards in the route's frame)
            d = math.radians(float(t['direction'])); a = math.atan2(-math.cos(d), math.sin(d)) - math.pi / 2
        elif sg: a = sg[1] if sg[2] > 0 else sg[1] + math.pi
        out['bench' if t['amenity'] == 'bench' else 'fount'].append([round(x, 1), round(z, 1), round(math.atan2(math.sin(a), math.cos(a)), 2)])
    # the rows of bollards (every 1.6 m along the line), the bicycle parkings mapped as areas (their stands along the longest side, at the
    # centre), the platforms (an area's outline; a line's points, the game gives it its width)
    for t, refs in other:
        P = [xy(nodes[r]) for r in refs if r in nodes]
        if len(P) < 2 or min(near(x, z) for x, z in P) > REACH: continue
        closed = refs[0] == refs[-1] and len(P) > 3
        if t.get('barrier') in BARR:   # (the runs of it within REACH; a fence of railings, bars or metal is a railing)
            k = BARR[t['barrier']]; k = 5 if k == 3 and t.get('fence_type') in ('railing', 'bars', 'metal') else k
            try: h = min(4.0, max(0.0, float(t.get('height', '0').replace('m', '').strip())))
            except ValueError: h = 0.0
            run = []
            for p in P + [None]:
                if p is not None and near(*p) <= REACH + 10: run.append(p); continue
                if len(run) > 1: out['barr'].append([k, round(h, 1)] + [v for q in run for v in (r1(q[0]), r1(q[1]))])
                run = []
            continue
        if t.get('barrier') == 'bollard':
            for (ax, az), (bx, bz) in zip(P, P[1:]):
                n = max(1, round(math.hypot(bx - ax, bz - az) / 1.6))
                for q in range(n + 1): out['boll'] += [r1(ax + (bx - ax) * q / n), r1(az + (bz - az) * q / n)]
        elif t.get('amenity') == 'bicycle_parking':
            Q = P[:-1] if closed else P; cx, cz = sum(p[0] for p in Q) / len(Q), sum(p[1] for p in Q) / len(Q)
            a = max(((math.hypot(b[0] - a_[0], b[1] - a_[1]), math.atan2(b[1] - a_[1], b[0] - a_[0])) for a_, b in zip(P, P[1:])))[1]
            out['bike'].append([r1(cx), r1(cz), r2(a), cap(t)])
        else:
            out['plat'].append([1 if closed else 0] + [v for p in (P[:-1] if closed else P) for v in (r1(p[0]), r1(p[1]))])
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
    print('wrote', dst, ';', len(out['bench']), 'benches,', len(out['fount']), 'drinking fountains,', len(out['canopy']), 'open roofs,', len(out['hang']), 'hung lamps,', len(out['wall']), 'wall lamps,',
          len(out['sig']), 'signals,', len(out['boll']) // 2, 'bollards,', len(out['bike']), 'bicycle parkings,', len(out['plat']), 'platforms,',
          len(out['bin']) // 2, 'waste baskets,', len(out['post']), 'post boxes,', len(out['sign']), 'signs,', len(out['hyd']), 'hydrants,', len(out['barr']), 'walls and fences (',
          sum(len(b) // 2 - 2 for b in out['barr']), 'points)')

if __name__ == '__main__':
    main(sys.argv[1])
