"""Zürich: the true shape of the roofs and the heights of the buildings of tools/zurich/zurich.json (bld), from swisstopo's open 3D model
swissBUILDINGS3D 3.0 (CityGML, LoD2: https://data.geo.admin.ch, collection ch.swisstopo.swissbuildings3d_3_0; Source: Federal Office of
Topography swisstopo). Per building a planar partition of its roof: the model's triangles merged into planes, its small faces (dormers' cheeks,
chimneys) given to the neighbour they share the longest border with, the borders simplified together, so that no two faces part.

  python3 -I tools/zurich/stavbe.py beri <tile.zip> <out.jsonl>          (a tile's buildings within ~170 m of the race: metres in the game)
  python3 -I tools/zurich/stavbe.py strehe <out.jsonl>...                -> tools/zurich/zurich-stavbe.json
  python3 -I tools/zurich/stavbe.py zapisi                               -> js/data/zurich.js ('rf'; build.py world writes the same)

Needs shapely 2.1+ and, for beri, lxml. Tiles used: swissbuildings3d_3_0_2025_1091-23 and _1091-41 (or the newest of the same sheets).
Encoding: a string per building ('' none), base 90 (characters 35-126 without the backslash), two digits a number: the corner x0, z0 (dm + 4050
from the building's own bld centre), nv, nf, then nv times x, z (dm from the corner), then nf faces: slope x, slope z (1/500 + 4050), the height
at the corner (dm + 4050, over the building's lowest ground), the number of its rings, per ring its length and its
vertices' indices (one digit each in a building of 90 vertices or less)."""
import json, math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); LAKE = 405.9
FAR = 75   # m from the race's axis
AB = [chr(c) for c in range(35, 127) if c != 92][:90]
A, F = 6378137.0, 1 / 298.257223563; E2 = F * (2 - F)

def beri(tile, out):
    from lxml import etree
    J = json.load(open(os.path.join(HERE, 'zurich.json'))); lat0, lon0 = J['lat0'], J['lon0']
    w = 1 - E2 * math.sin(math.radians(lat0)) ** 2; M, N, C = A * (1 - E2) / w ** 1.5, A / math.sqrt(w), math.cos(math.radians(lat0))
    def g(E, No):   # LV95 -> WGS84 (swisstopo's approximate formulas, ~1 m) -> the game's metres
        y, x = (E - 2600000) / 1e6, (No - 1200000) / 1e6
        lam = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3
        phi = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x ** 3
        return math.radians(lam * 100 / 36 - lon0) * N * C, -math.radians(phi * 100 / 36 - lat0) * M
    ln = J['line']; cell = set()
    for i in range(0, len(ln), 2):
        a, b = int(ln[i] // 20), int(ln[i + 1] // 20)
        cell |= {(a + p, b + q) for p in range(-8, 9) for q in range(-8, 9) if p * p + q * q <= 64}
    B, G = '{http://www.opengis.net/citygml/building/2.0}', '{http://www.opengis.net/gml}'
    p = subprocess.Popen(['unzip', '-p', tile], stdout=subprocess.PIPE); k = 0
    with open(out, 'w') as fo:
        for _, el in etree.iterparse(p.stdout, tag='{http://www.opengis.net/citygml/2.0}cityObjectMember', huge_tree=True):
            pl = el.find('.//' + G + 'posList')
            if pl is not None:
                v = pl.text.split(None, 2); x, z = g(float(v[0]), float(v[1]))
                if (int(x // 20), int(z // 20)) in cell:
                    r = {'id': el[0].get(G + 'id'), 's': []}
                    for s in el.iter(B + 'RoofSurface', B + 'GroundSurface'):
                        for po in s.iter(G + 'Polygon'):
                            rs = []
                            for l in po.iter(G + 'posList'):
                                t = list(map(float, l.text.split()))
                                rs.append([[*(round(q, 2) for q in g(t[i], t[i + 1])), round(t[i + 2] - LAKE, 2)] for i in range(0, len(t) - 3, 3)])
                            r['s'].append([etree.QName(s).localname[0], rs])
                    fo.write(json.dumps(r) + '\n'); k += 1
            el.clear()
            while el.getprevious() is not None: del el.getparent()[0]
    print(k, 'buildings')

def faces_of(b):
    """the building's roof triangles: (polygon, slope x, slope z, height at 0, 0)"""
    from shapely.geometry import Polygon
    o = []
    for k, rs in b['s']:
        if k != 'R': continue
        r = rs[0]; nx = ny = nz = 0
        for q in range(len(r)):
            a, c = r[q], r[(q + 1) % len(r)]
            nx += (a[1] - c[1]) * (a[2] + c[2]); ny += (a[2] - c[2]) * (a[0] + c[0]); nz += (a[0] - c[0]) * (a[1] + c[1])
        if abs(nz) < 1e-6: continue
        P = Polygon([p[:2] for p in r], [[p[:2] for p in h] for h in rs[1:]])
        if not P.is_valid or P.area < 0.02: continue
        gx, gz = -nx / nz, -ny / nz
        if math.hypot(gx, gz) > 7: continue
        o.append((P, gx, gz, sum(p[2] - gx * p[0] - gz * p[1] for p in r) / len(r)))
    return o

def polys(u): return [q for q in (u.geoms if hasattr(u, 'geoms') else [u]) if q.geom_type == 'Polygon']

def model(fs, clip, Amin, tol):
    """the roof as a planar partition [polygon, plane]: planes, the topmost where two lie over each other, small faces dissolved"""
    import shapely
    from shapely.ops import unary_union, polygonize
    from shapely.strtree import STRtree
    G = []
    for P, gx, gz, d in sorted(fs, key=lambda f: -f[0].area):
        c = P.representative_point(); h = gx * c.x + gz * c.y + d
        for g in G:
            if abs(g[1] - gx) < 0.06 and abs(g[2] - gz) < 0.06 and abs(g[1] * c.x + g[2] * c.y + g[3] - h) < 0.2 and g[0][0].distance(P) < 30: g[0].append(P); break
        else: G.append([[P], gx, gz, d])
    U = []
    for ps, *pl in G:
        u = unary_union([p.buffer(0.01, join_style=2) for p in ps])
        u = shapely.set_precision(u if u.is_valid else u.buffer(0), 0.05)
        if clip is not None: u = shapely.intersection(u, clip, grid_size=0.05)
        U += [(q, pl) for q in polys(u) if q.area > 0.05]
    if not U: return []
    cells = [c for c in polygonize(shapely.union_all([q[0].boundary for q in U], grid_size=0.05)) if c.area > 0.01]
    tr = STRtree([q[0] for q in U]); R = {}; P = []
    for c in cells:
        p = c.representative_point(); hs = [(U[j][1][0] * p.x + U[j][1][1] * p.y + U[j][1][2], int(j)) for j in tr.query(p) if U[j][0].covers(p)]
        if hs: R.setdefault(max(hs)[1], []).append(c)
        elif c.area < Amin: P.append([c, None])   # (a slit between the faces: the neighbour's)
    for l, cs in R.items(): P += [[q if q.is_valid else q.buffer(0), U[l][1]] for q in polys(unary_union(cs))]
    while len(P) > 1:
        k = next((i for i in range(len(P)) if P[i][1] is None), None)
        if k is None:
            k = min(range(len(P)), key=lambda i: P[i][0].area)
            if P[k][0].area >= Amin: break
        q = P.pop(k); b = None
        for i, p in enumerate(P):
            if not p[0].intersects(q[0]): continue
            l = shapely.intersection(p[0].boundary, q[0].boundary, grid_size=0.01).length
            if l > 0.05:
                w = l * (1 + min(1, p[0].area / 40))
                if b is None or w > b[0]: b = (w, i)
        if b:
            u = shapely.union(P[b[1]][0], q[0], grid_size=0.01)
            if u.geom_type == 'Polygon' and u.is_valid: P[b[1]][0] = u
    P = [p for p in P if p[1] and p[0].area >= min(Amin, 3)]
    if not P: return []
    g = shapely.coverage_simplify([p[0] for p in P], tol)
    return [[q, p[1]] for q, p in zip(g, P) if q is not None and q.geom_type == 'Polygon' and q.area > 1]

def num(v):
    v = int(round(v)); assert 0 <= v < 8100, v
    return AB[v // 90] + AB[v % 90]

def encode(b, M, g0):
    x0 = min(q.bounds[0] for q, _ in M); z0 = min(q.bounds[1] for q, _ in M); x0, z0 = math.floor(x0 * 10) / 10, math.floor(z0 * 10) / 10
    ix, V, F = {}, [], []
    for q, (gx, gz, d) in M:
        rings = []
        for r in [q.exterior, *q.interiors]:
            o = []
            for x, z in list(r.coords)[:-1]:
                k = (round((x - x0) * 10), round((z - z0) * 10))
                if k not in ix: ix[k] = len(V); V.append(k)
                if not o or o[-1] != ix[k]: o.append(ix[k])
            if len(o) > 1 and o[0] == o[-1]: o.pop()
            if len(set(o)) > 2: rings.append(o)
        if rings: F.append((gx, gz, gx * x0 + gz * z0 + d - g0, rings))
    s = num((x0 - b[0]) * 10 + 4050) + num((z0 - b[1]) * 10 + 4050) + num(len(V)) + num(len(F)) + ''.join(num(a) + num(c) for a, c in V)
    for gx, gz, h, rings in F: s += num(gx * 500 + 4050) + num(gz * 500 + 4050) + num(h * 10 + 4050) + num(len(rings)) + ''.join(num(len(r)) + ''.join(num(i) if len(V) > 90 else AB[i] for i in r) for r in rings)
    return s, len(V), len(F)

def one(a):
    """the roofs of one house, part by part, and its ground height"""
    import shapely
    b, parts, d = a; g0 = 1e9; M = []
    near = d < 30
    for bb, clip in parts:
        gs = [p[2] for k, rs in bb['s'] if k == 'G' for p in rs[0]]
        try: m = model(faces_of(bb), clip, 2.5 if near else 8, 0.4 if near else 0.8)
        except shapely.errors.GEOSException: print('left out', bb['id']); return [], 0
        if m: M.append(m); g0 = min([g0, *gs])
    return ([], 0) if g0 > 1e8 else (M, g0)

def coded(b, M, g0):
    if not M: return '', 0, 0
    try: return encode(b, [f for m in M for f in m], g0)
    except AssertionError: return '', 0, 0

GAP, LAP = 0.6, 0.12
def joined(R):
    """each outline was simplified on its own, so a row's houses stand up to 0.6 m apart and the sky shows between their roofs: a corner that near to the
    next house goes to its wall and a hand's breadth into it, first the smaller house's corners, then the larger one's"""
    from shapely.geometry import Point, Polygon
    from shapely.ops import nearest_points, unary_union
    from shapely.strtree import STRtree
    ms = [m for M, _ in R for m in M]; hull = lambda m: unary_union([q.buffer(0.01, join_style=2) for q, _ in m])
    U = [hull(m) for m in ms]; A = [u.area for u in U]; tr = STRtree(U); n = 0
    for big in (0, 1):
        for i in sorted(range(len(ms)), key=lambda i: A[i]):
            N = [int(j) for j in tr.query(U[i].buffer(GAP)) if j != i and ((A[j], j) > (A[i], i)) != big and U[j].distance(U[i]) < GAP]
            if not N: continue
            to = {}; rim = U[i].boundary
            for q, _ in ms[i]:
                for r in (q.exterior, *q.interiors):
                    for c in r.coords:
                        if c in to: continue
                        p = Point(c); to[c] = c
                        if rim.distance(p) > 0.05: continue
                        d, j = min((U[j].distance(p), j) for j in N)
                        if d >= GAP or any(U[j].buffer(-LAP / 2).covers(p) for j in N): continue
                        e = nearest_points(U[j], p)[0]; k = LAP / d if d > 0.02 else 0
                        if k: to[c] = (e.x + (e.x - c[0]) * k, e.y + (e.y - c[1]) * k)
                        else:   # (on its wall already: towards the house's inside)
                            f = nearest_points(U[j].buffer(-LAP), p)[0]
                            if f.distance(p) < 3 * LAP: to[c] = (f.x, f.y)
            if all(k == v for k, v in to.items()): continue
            new = [[Polygon([to[c] for c in q.exterior.coords], [[to[c] for c in r.coords] for r in q.interiors]), pl] for q, pl in ms[i]]
            if not all(q.is_valid and q.area > 0.3 for q, _ in new): continue
            ms[i][:] = new; U[i] = hull(new); n += sum(k != v for k, v in to.items())
    print(n, 'corners put to the next house')

def apart(jobs, Ps, B):
    """no ground under two houses at once (their walls would stand in each other's rooms, their roofs flicker): what two of them claim goes to the one
    whose OSM outline holds it (both: the smaller one's), else to the larger; of one house's own parts to the larger"""
    from shapely.ops import unary_union
    from shapely.strtree import STRtree
    W = {id(b): u for b, u in B}; own = lambda q: W[id(q[0])] if q[1] is None else W[id(q[0])].intersection(q[1]).buffer(0)
    for b, parts, _ in jobs:
        parts.sort(key=lambda q: -own(q).area); u = None
        for k, q in enumerate(parts):
            w = own(q)
            if u is not None and w.intersection(u).area > 0.3: parts[k] = (q[0], w.difference(u).buffer(0))
            u = w if u is None else unary_union([u, w])
    ks = [i for i, j in enumerate(jobs) if j[1]]; U = [unary_union([own(q) for q in jobs[i][1]]) for i in ks]; tr = STRtree(U); n = 0; cut = {}
    for a, i in enumerate(ks):
        for c in tr.query(U[a]):
            c = int(c); j = ks[c]
            if j <= i: continue
            X = U[a].intersection(U[c])
            if X.area < 0.3: continue
            n += 1; pi, pj = X.intersection(Ps[i]), X.intersection(Ps[j]); big, sml = ((a, c) if U[a].area >= U[c].area else (c, a)); rest = X.difference(unary_union([pi, pj])); both = pi.intersection(pj)
            cut.setdefault(c, []).append(pi.difference(pj)); cut.setdefault(a, []).append(pj.difference(pi)); cut.setdefault(sml, []).append(rest); cut.setdefault(big, []).append(both)
    for a, xs in cut.items():
        x = unary_union([x.buffer(0.01) for x in xs]).buffer(0); ps = jobs[ks[a]][1]
        for k, q in enumerate(ps):
            w = own(q)
            if w.intersection(x).area > 0.2: ps[k] = (q[0], w.difference(x).buffer(-0.05).buffer(0.05, join_style=2).buffer(0))
        ps[:] = [q for q in ps if q[1] is None or not q[1].is_empty]
    print(n, 'pairs of houses set apart')

def strehe(files):
    import multiprocessing
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    from shapely.strtree import STRtree
    J = json.load(open(os.path.join(HERE, 'zurich.json'))); O = {o[0]: o[1] for o in J.get('bldOutline', [])}; B = []
    for f in files:
        for l in open(f):
            b = json.loads(l); t = [q[0] for q in faces_of(b)]
            if t: B.append((b, unary_union([q.buffer(0.02) for q in t])))
    tr = STRtree([b[1] for b in B]); jobs = []; Ps = []; n = [0, 0]
    for i, b in enumerate(J['bld']):
        if i in O: f = O[i]; P = Polygon([(f[k], f[k + 1]) for k in range(0, len(f), 2)])
        else:
            c, s = math.cos(b[4]), math.sin(b[4]); P = Polygon([(b[0] + c * u - s * v, b[1] + s * u + c * v) for u, v in ((b[2] / 2, b[3] / 2), (-b[2] / 2, b[3] / 2), (-b[2] / 2, -b[3] / 2), (b[2] / 2, -b[3] / 2))])
        if not P.is_valid: P = P.buffer(0)
        parts, cov = [], 0
        for j in tr.query(P):
            a = B[j][1].intersection(P).area
            if a < 0.05 * P.area or a < 4 and P.area > 40: continue
            cov += a / P.area; own = a / B[j][1].area > 0.75; n[own] += 1; parts.append((B[j][0], None if own else P))   # (a model's building over several of OSM's: each its own share)
        jobs.append((b, parts if cov > 0.6 and abs(b[8]) - min(b[2], b[3]) / 2 < FAR else [], abs(b[8]) - min(b[2], b[3]) / 2)); Ps.append(P)
    apart(jobs, Ps, B)
    with multiprocessing.Pool(4) as pool: R = pool.map(one, jobs, 16)
    joined(R); R = [coded(j[0], *r) for j, r in zip(jobs, R)]
    json.dump([r[0] for r in R], open(os.path.join(HERE, 'zurich-stavbe.json'), 'w'), separators=(',', ':'))
    print(len(R), 'buildings,', sum(1 for r in R if r[0]), 'with a roof;', sum(r[1] for r in R), 'vertices,', sum(r[2] for r in R), 'faces,', sum(len(r[0]) for r in R) // 1024, 'KB; shares cut/whole', n)

def zapisi():
    p = os.path.join(ROOT, 'js', 'data', 'zurich.js'); t = open(p, encoding='utf8').read(); k = t.index('{', t.index('ZH_DATA')); head, D = t[:k], json.loads(t[k:].rstrip().rstrip(';'))
    D['rf'] = json.load(open(os.path.join(HERE, 'zurich-stavbe.json')))
    open(p, 'w', encoding='utf8').write(head + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'); print('wrote', p, os.path.getsize(p) // 1024, 'KB')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['beri']: beri(a[1], a[2])
    elif a[:1] == ['strehe']: strehe(a[1:])
    elif a == ['zapisi']: zapisi()
    else: print(__doc__)
