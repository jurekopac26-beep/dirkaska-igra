#!/usr/bin/env python3
"""Pembrey: the tarmac and the roads beside the lap from OpenStreetMap, for js/world-pembrey-obcestje.js (LINKS, PADS, LAWNS, WAYS) and the
airport road's crossing of the lap for tools/pembrey/build.py (STRANSKE).

  python3 -I tools/pembrey/obcestje.py <map.osm> [--vpisi]

<map.osm>: the main API's extract (https://api.openstreetmap.org/api/0.6/map?bbox=-4.335,51.697,-4.308,51.713), kept outside the
repository. Without --vpisi: a summary only; with it the block between the GENERATED marks of js/world-pembrey-obcestje.js is rewritten
and the rows for build.py are printed.
LINKS: OSM's outlines of the circuit's tarmac off the lap (area:highway=raceway), their shared edges kept shared, each let 0.9 m into the
lap's asphalt (a strip up to 3 m between the two closed); PADS: the paddock less its two lawns (landuse=grass) and the car park; LAWNS: those two; WAYS: the service roads and the car parks' aisles
(no width in OSM: 4 m and 3.5 m, assumed), as far as 130 m from the lap (beyond it nothing is in view of the chase camera).
Data: (c) OpenStreetMap contributors, ODbL 1.0. Names are never read. Needs shapely 2.1+."""
import sys, os, re, json, math, subprocess
import xml.etree.ElementTree as ET
import shapely
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LAT0, LON0 = 51.7058825, -4.3238681   # the start line (tools/pembrey/pembrey.json)
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110540 * 1.0065
VIEW = 130
LINKS = [1546857221, 1546857222, 1546857223, 1546857225, 1546857226, 1546857227, 1546857228, 1546857236, 1546857242]
PADDOCK, LAWNS, CARPARK = 999853086, [999853094, 999853095], 999853080
CROSSING = 177186570   # the service road across the lap, from the paddock towards the airport
SERVICE = [1239995308, 999853085, 999853092, 999853093, 999853098, 999853099, 999853101, 999853102]
AISLES = [999853079, 999853087, 999853088, 999853089, 999853090, 999853091]

JS = """const { loadCore } = require(%s); const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'pembrey'));
console.log(JSON.stringify({ ds: T.ds, s0: T.startS, w: T.w, p: Array.from(T.px, (x, i) => [x, T.pz[i]]) }));"""


def main():
    r = ET.parse([a for a in sys.argv[1:] if not a.startswith('--')][0]).getroot()
    node = {n.get('id'): ((float(n.get('lon')) - LON0) * KX, -(float(n.get('lat')) - LAT0) * KZ) for n in r.iter('node')}
    way = {int(w.get('id')): [node[n.get('ref')] for n in w.iter('nd') if n.get('ref') in node] for w in r.iter('way')}
    L = json.loads(subprocess.check_output(['node', '-e', JS % json.dumps(os.path.join(ROOT, 'tests/lib/core.js'))], text=True))
    lap = LineString(L['p'] + [L['p'][0]]); view = lap.buffer(VIEW)
    flat = lambda pts: [round(v, 1) for p in pts for v in p]
    poly = lambda i: Polygon(way[i]).buffer(0)
    # the links
    cov = shapely.coverage_simplify([poly(i) for i in LINKS], 0.15)
    links = []
    for g in cov:
        # let into the lap's asphalt, and the strip closed that is left where OSM's lap is wider than the game's (up to 3 m), not over another link
        near = unary_union([g, lap.buffer(L['w'])]); near = near.buffer(1.5).buffer(-1.5).difference(lap.buffer(L['w'] - 0.9)).intersection(g.buffer(3.2))
        g = unary_union([g, near.difference(unary_union([o for o in cov if o is not g]))]).buffer(0.05).buffer(-0.05).simplify(0.1)
        for q in (g.geoms if g.geom_type != 'Polygon' else [g]):
            if q.area > 4: assert not q.interiors; links.append(flat(q.exterior.coords[:-1]))
    # the pads
    pads = []
    g = poly(PADDOCK).difference(unary_union([poly(i) for i in LAWNS])).simplify(0.2)
    for q in (g.geoms if g.geom_type != 'Polygon' else [g]):
        if q.area > 4: assert not q.interiors; pads.append([0] + flat(q.exterior.coords[:-1]))
    pads.append([1] + flat(poly(CARPARK).simplify(0.2).exterior.coords[:-1]))
    lawns = [flat(poly(PADDOCK).intersection(poly(i)).simplify(0.2).exterior.coords[:-1]) for i in LAWNS]
    # the roads
    ways = []
    for k, hw, ids in ((1, 2, SERVICE), (2, 1.75, AISLES)):
        for i in ids:
            g = LineString(way[i]).simplify(0.2).intersection(view)
            for q in (g.geoms if hasattr(g, 'geoms') else [g]):
                if q.length > 3: ways.append([k, hw] + flat(q.coords))
    # the crossing: a row each way from the lap's centre line
    c = LineString(way[CROSSING]).simplify(0.2); x = c.intersection(lap); x = x if x.geom_type == 'Point' else list(x.geoms)[0]
    s = round((lap.project(x) - L['s0']) % lap.length, 1); d = c.project(x); P = list(c.coords)
    a = [(x.x, x.y)] + [p for p in reversed(P) if c.project(Point(p)) < d - 0.5]; b = [(x.x, x.y)] + [p for p in P if c.project(Point(p)) > d + 0.5]
    i = int(s / L['ds']); u, v = L['p'][i], L['p'][i + 1]; rows = []
    for q in (a, b):
        side = 1 if (q[1][0] - q[0][0]) * -(v[1] - u[1]) + (q[1][1] - q[0][1]) * (v[0] - u[0]) > 0 else -1
        g = LineString(q).intersection(view); g = g if g.geom_type == 'LineString' else list(g.geoms)[0]
        rows.append([s, side, 0, 4, 0, 0, flat(g.coords), 0, 1])
    print('links', len(links), 'pads', [len(p) // 2 for p in pads], 'ways', len(ways), '%.0f m' % sum(LineString(list(zip(w[2::2], w[3::2]))).length for w in ways))
    print('STRANSKE =', json.dumps(rows))
    if '--vpisi' in sys.argv:
        num = lambda v: ('%g' % v).replace('-0.', '-0.')
        arr = lambda R: '[\n' + ',\n'.join('    [' + ','.join(num(v) for v in q) + ']' for q in R) + '\n  ]'
        path = os.path.join(ROOT, 'js/world-pembrey-obcestje.js'); src = open(path).read()
        block = '// GENERATED by tools/pembrey/obcestje.py: begin\n  const LINKS = %s;\n  const PADS = %s;\n  const LAWNS = %s;\n  const WAYS = %s;\n  // GENERATED: end' % (arr(links), arr(pads), arr(lawns), arr(ways))
        src, n = re.subn(r'// GENERATED by tools/pembrey/obcestje\.py: begin.*?// GENERATED: end', lambda m: block, src, flags=re.S); assert n == 1
        open(path, 'w').write(src); print('wrote', path)


main()
