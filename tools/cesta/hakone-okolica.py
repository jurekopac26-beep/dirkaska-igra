#!/usr/bin/env python3
"""Hakone: car parks, streams, waterfalls, steps, footpaths, graveyards and small objects within 60 m of the road,
and the rivers -> window.HK_OKOLICA, the last block of js/data/hakone.js (one lazy data file per theme).

Source: OpenStreetMap (c OpenStreetMap contributors, ODbL 1.0), the map API's JSON tiles (api/0.6/map.json) in a folder.
The road's centre line: geom.json {"points": [[x, z], ...]} in the game's frame (metres from the start line, x east, z south).
Only geometry and kinds are written: no names, no operators, no texts.
  python3 tools/cesta/hakone-okolica.py <folder with osm/*.json and geom.json> [output]
"""
import glob, json, math, sys
import numpy as np

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else 'js/data/hakone.js'
LA0, LO0 = 35.2336134, 139.1046511
A, E2 = 6378137.0, 0.00669437999014
_s = math.sin(math.radians(LA0)); _q = 1 - E2 * _s * _s
M, N, C = A * (1 - E2) / _q ** 1.5, A / math.sqrt(_q), math.cos(math.radians(LA0))
xz = lambda n: (math.radians(n['lon'] - LO0) * N * C, -math.radians(n['lat'] - LA0) * M)

nodes, ways = {}, {}
for f in sorted(glob.glob(SRC + '/osm/*.json')):
    for e in json.load(open(f))['elements']:
        if e['type'] == 'node': nodes[e['id']] = e
        elif e['type'] == 'way': ways[e['id']] = e
P = np.array(json.load(open(SRC + '/geom.json'))['points'])
R = np.roll(P, -1, 0) - P; RL = (R ** 2).sum(1)


def dist(p):
    d = np.array(p) - P
    t = np.clip((d * R).sum(1) / np.where(RL > 0, RL, 1), 0, 1)
    return float(np.sqrt(((d - R * t[:, None]) ** 2).sum(1).min()))


def poly(w): return [xz(nodes[n]) for n in w['nodes'] if n in nodes]


def simplify(q, tol):
    if len(q) < 3: return q
    a, b = np.array(q[0]), np.array(q[-1]); ab = b - a; l = math.hypot(*ab)
    best, k = -1, 0
    for i in range(1, len(q) - 1):
        v = np.array(q[i]) - a
        d = abs(ab[0] * v[1] - ab[1] * v[0]) / l if l > 1e-6 else math.hypot(*v)
        if d > best: best, k = d, i
    return simplify(q[:k + 1], tol)[:-1] + simplify(q[k:], tol) if best > tol else [q[0], q[-1]]


def clip(q, lim=62.0, step=2.0):
    """The parts of a line within lim of the road's centre line, simplified."""
    s = []
    for a, b in zip(q, q[1:]):
        n = max(1, math.ceil(math.dist(a, b) / step))
        s += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n)]
    s.append(q[-1])
    out, cur = [], []
    for p in s:
        if dist(p) <= lim: cur.append(p)
        else:
            if len(cur) > 1: out.append(cur)
            cur = []
    if len(cur) > 1: out.append(cur)
    return [simplify(c, 0.2) for c in out]


I = lambda q: [round(v * 10) for p in q for v in p]
T = lambda w: w.get('tags', {})
park, graves, water, falls, steps, paths = [], [], [], [], [], []
UNP = {'unpaved', 'gravel', 'fine_gravel', 'compacted', 'ground', 'dirt', 'earth', 'pebblestone'}
# the rivers: their centre lines, and how wide they are where OSM has their surface too (natural=water polygons); elsewhere 0 and the game takes HALF,
# an assumption (decimetres; the valley's main river 10 m wide, the two upper ones 6 m)
RIVERS = [90328001, 90329147, 90336976]
HALF = {90328001: 50, 90329147: 30, 90336976: 30}
WPOLY = [poly(ways[i]) for i in (118554600, 702422928, 1160258230) if i in ways]


def inside(p, q):
    r = False
    for (ax, az), (bx, bz) in zip(q, q[1:] + q[:1]):
        if (az > p[1]) != (bz > p[1]) and p[0] < (bx - ax) * (p[1] - az) / (bz - az) + ax: r = not r
    return r


def reach(p, n):
    for q in WPOLY:
        if inside(p, q):
            for k in range(1, 121):
                if not inside((p[0] + n[0] * k * .25, p[1] + n[1] * k * .25), q): return k * .25
    return 0


def rivers(q):
    s, acc = [], 0
    for a, b in zip(q, q[1:]):
        l = math.dist(a, b); d = ((b[0] - a[0]) / (l or 1), (b[1] - a[1]) / (l or 1))
        while acc < l: s.append((a[0] + d[0] * acc, a[1] + d[1] * acc)); acc += 5
        acc -= l
    out, cur = [], []
    for k, p in enumerate(s):
        if dist(p) > 66:
            if len(cur) > 2: out.append(cur)
            cur = []; continue
        a, b = s[max(0, k - 1)], s[min(len(s) - 1, k + 1)]; l = math.dist(a, b) or 1; n = (-(b[1] - a[1]) / l, (b[0] - a[0]) / l)
        cur.append((p, (reach(p, (-n[0], -n[1])), reach(p, n))))
    if len(cur) > 2: out.append(cur)
    return [[round(v * 10) for p, w in c for v in (*p, *w)] for c in out]


for i in sorted(ways):
    w = ways[i]; t = T(w); q = poly(w)
    if len(q) < 2 or t.get('indoor') == 'yes' or t.get('level', '0') not in ('0', ''): continue
    closed = w['nodes'][0] == w['nodes'][-1]
    if closed and t.get('amenity') == 'parking' and 'building' not in t and t.get('parking', 'surface') == 'surface':
        if min(map(dist, q)) < 60: park.append([1 if t.get('surface') in UNP else 0] + I(simplify(q[:len(q) // 2 + 1], .2)[:-1] + simplify(q[len(q) // 2:], .2)[:-1]))
    elif closed and (t.get('landuse') == 'cemetery' or t.get('amenity') == 'grave_yard'):
        if min(map(dist, q)) < 60: graves.append(I(q[:-1]))
    elif t.get('waterway') in ('stream', 'river') and i not in RIVERS and i != 90331299:
        if t.get('tunnel', 'no') != 'no' or t.get('covered', 'no') != 'no': continue
        water += [I(c) for c in clip(q)]
    elif t.get('highway') in ('steps', 'path', 'footway'):
        if t.get('bridge', 'no') != 'no' or t.get('tunnel', 'no') != 'no' or t.get('covered', 'no') != 'no': continue
        if t.get('footway') in ('crossing', 'sidewalk'): continue
        for c in clip(q):
            if t['highway'] == 'steps': steps.append([1 if any(t.get(k, 'no') != 'no' for k in ('handrail', 'handrail:left', 'handrail:right', 'handrail:center')) else 0] + I(c))
            else: paths.append([1 if t.get('surface') in ('asphalt', 'concrete', 'paved', 'paving_stones', 'sett') or (t['highway'] == 'footway' and t.get('surface') not in UNP) else 0] + I(c))
river = [[HALF[i]] + r for i in RIVERS for r in rivers(poly(ways[i]))]
KIND = [('board', lambda t: t.get('information') == 'board'), ('guide', lambda t: t.get('information') == 'guidepost'), ('map', lambda t: t.get('information') == 'map'),
        ('phone', lambda t: t.get('amenity') == 'telephone'), ('vend', lambda t: t.get('amenity') == 'vending_machine' and 'ticket' not in t.get('vending', '')),
        ('post', lambda t: t.get('amenity') == 'post_box'), ('bench', lambda t: t.get('amenity') == 'bench'),
        ('stone', lambda t: t.get('historic') in ('memorial', 'milestone', 'wayside_shrine')), ('gazebo', lambda t: t.get('shelter_type') == 'gazebo'),
        ('signal', lambda t: t.get('highway') == 'traffic_signals'), ('lamp', lambda t: t.get('highway') == 'street_lamp'), ('hydrant', lambda t: t.get('emergency') == 'fire_hydrant' and t.get('fire_hydrant:type') == 'pillar'),
        ('fall', lambda t: t.get('waterway') == 'waterfall')]
pts = {}
for i in sorted(nodes):
    t = T(nodes[i])
    if not t or t.get('indoor') == 'yes': continue
    for k, f in KIND:
        if f(t):
            p = xz(nodes[i])
            if dist(p) < 60: pts.setdefault(k, []).extend(I([p]))
            break
J = lambda o: json.dumps(o, separators=(',', ':'))
D = dict(park=park, graves=graves, river=river, water=water, steps=steps, paths=paths, pts=pts)
MARK = '/* Hakone beside the road'
old = open(OUT).read().split(MARK)[0].rstrip('\n')
open(OUT, 'w').write(old + '\n' + MARK + ', for js/world-hakone-okolica.js (decimetres, origin = the start line, x east, z south), made by tools/cesta/hakone-okolica.py\n'
    '   (not by hand). Car parks [1 = unpaved, x, z, ...], graveyards, rivers downstream [half width where not mapped, x, z, width to the left, to the right (0 = not mapped), ...], open streams, steps\n'
    '   [1 = handrail, ...], footpaths [1 = paved, ...], small objects by kind: OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0), 21. 12. 2026. No names. */\n'
    'window.HK_OKOLICA = {\n' + ',\n'.join('%s: %s' % (k, J(v)) for k, v in D.items()) + '\n};\n')
print({k: len(v) for k, v in D.items() if k != 'pts'}, {k: len(v) // 2 for k, v in pts.items()})
