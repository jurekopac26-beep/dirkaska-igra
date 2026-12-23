#!/usr/bin/env python3
"""Bâlea: the rock of the cirque from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0), for js/world-balea.js (SCREE, CLIFFS).

Input: OSM API `map` extracts (XML) of the windows round the lake (lon 24.570–24.650, lat 45.585–45.625), e.g.
  curl -o map_24.585,45.585,24.640,45.598.osm 'https://api.openstreetmap.org/api/0.6/map?bbox=24.585,45.585,24.640,45.598'
Usage: python3 tools/balea/skale.py <dir with map_*.osm>   (prints the two JS constants)

What it takes: natural=scree (the CORINE 2006 import's 332, bare rock and scree; ways and multipolygons' outer rings), natural=bare_rock,
natural=cliff and natural=arete (lines; a cliff's face on the way's right side, OSM's convention). Nothing else: no names, no tags out.
Game metres: x east, z south from the track's origin (js/tracks/balea.js: the old start line, 45.6107785 N, 24.6144425 E), rounded to 1 m;
the lines simplified (Douglas-Peucker) to 6 m, the areas to 12 m.
"""
import sys, glob, math, xml.etree.ElementTree as ET

LAT0, LON0 = 45.6107785, 24.6144425
M, N = 6367500, 6389000
C = math.cos(math.radians(LAT0))


def xz(la, lo):
    return (math.radians(lo - LON0) * N * C, -math.radians(la - LAT0) * M)


def dp(p, eps):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz) or 1e-9
    k, dm = 0, -1
    for i in range(1, len(p) - 1):
        d = abs((p[i][0] - a[0]) * dz - (p[i][1] - a[1]) * dx) / l
        if d > dm: k, dm = i, d
    if dm <= eps: return [a, b]
    return dp(p[:k + 1], eps)[:-1] + dp(p[k:], eps)


def rings(parts):   # join a multipolygon's outer ways into closed rings
    parts = [list(p) for p in parts if len(p) > 1]; out = []
    while parts:
        r = parts.pop(0)
        while r[0] != r[-1]:
            for i, q in enumerate(parts):
                if q[0] == r[-1]: r += q[1:]; parts.pop(i); break
                if q[-1] == r[-1]: r += q[::-1][1:]; parts.pop(i); break
            else: break
        if r[0] == r[-1] and len(r) > 3: out.append(r)
    return out


def main(d):
    nodes, ways, rels = {}, {}, {}
    for f in sorted(glob.glob(d + '/map_*.osm')):
        for e in ET.parse(f).getroot():
            t = {x.get('k'): x.get('v') for x in e.findall('tag')}
            if e.tag == 'node': nodes[e.get('id')] = (float(e.get('lat')), float(e.get('lon')))
            elif e.tag == 'way': ways[e.get('id')] = ([n.get('ref') for n in e.findall('nd')], t)
            elif e.tag == 'relation': rels[e.get('id')] = ([(m.get('type'), m.get('ref'), m.get('role')) for m in e.findall('member')], t)
    P = lambda ids: [xz(*nodes[n]) for n in ids if n in nodes]
    areas, lines = [], []
    for wid, (nds, t) in sorted(ways.items()):
        nat = t.get('natural')
        if nat in ('scree', 'bare_rock') and nds[0] == nds[-1]: areas.append(nds)
        elif nat in ('cliff', 'arete'): lines.append((nat, nds))
    for rid, (m, t) in sorted(rels.items()):
        if t.get('natural') in ('scree', 'bare_rock'):
            areas += rings([ways[r][0] for ty, r, role in m if ty == 'way' and role == 'outer' and r in ways])
    fmt = lambda p: '[' + ', '.join('%d, %d' % (round(x), round(z)) for x, z in p) + ']'
    ring = lambda p, e: dp(p[:len(p) // 2 + 1], e)[:-1] + dp(p[len(p) // 2:], e)[:-1]   # (a closed ring in two halves: its ends the same point)
    A = [ring(P(a), 12) for a in areas]; L = [(k, dp(P(n), 6)) for k, n in lines]
    print('  const SCREE = [\n' + ',\n'.join('    ' + fmt(a) for a in A if len(a) > 2) + '];')
    print('  const CLIFFS = [\n' + ',\n'.join('    [%d, %s]' % (k == 'arete', fmt(p)) for k, p in L if len(p) > 1) + '];')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
