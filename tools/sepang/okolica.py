#!/usr/bin/env python3
"""What OpenStreetMap has round the Sepang circuit within 70 m of the centre line (the buildings: 100 m) that tools/sepang/build.py does not export: the two
link roads of the short circuits, the helipads, the fences, the footpaths, and the service roads, buildings and trees mapped since.

  (track.json: the game's centre line and data, through tests/lib/core.js: loadCore, new Track(def))
  python3 -I tools/sepang/okolica.py <track.json> <osm-dir> [--vpisi]    (prints the counts; --vpisi writes the line `okolica:` into
                                                                          js/tracks/sepang.js, nothing else in it)

track.json: {"c": [[x, z, nx, nz, s], ...], "sk": def.sk, "str": def.stranske}; osm-dir: *.osm tiles of api.openstreetmap.org/api/0.6/map (they stay outside
the repository). The frame is the track's (tools/proga-podatki.py, Frame: WGS84 radii at lat0). Nothing is invented: a way or a node
without coordinates in the map is not here; widths the map does not give are the drawing's (js/world-sepang.js, spOkolica).

okolica: { link: [n, x, z, ...], heli: [x, z, r, ...], fence: [n, x, z, ...], path: [n, x, z, ...], svc: [n, x, z, ...],
           bld: [x, z, length, width, angle (deg), height, ...], tr: [x, z, kind (0 a palm, 1 a broadleaved tree), ...] }

Data: (c) OpenStreetMap contributors, ODbL 1.0. Names are never read."""
import sys, os, re, json, glob, math
import xml.etree.ElementTree as ET

LAT0, LON0, NEAR, NEAR_BLD = 2.76076, 101.73835, 70.0, 100.0   # (the buildings farther out: at 70 m the line cut rows of equal ones in two)
A, F = 6378137.0, 1 / 298.257223563
E2 = F * (2 - F); _s = math.sin(math.radians(LAT0)); _w = 1 - E2 * _s * _s
M, KX = A * (1 - E2) / _w ** 1.5, A / math.sqrt(_w) * math.cos(math.radians(LAT0))
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')

def xz(lat, lon): return (math.radians(lon - LON0) * KX, -math.radians(lat - LAT0) * M)

def read(d):
    N, W, T = {}, {}, {}
    for f in sorted(glob.glob(os.path.join(d, '*.osm'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'):
            if n.get('lat') is None: continue
            N[n.get('id')] = xz(float(n.get('lat')), float(n.get('lon')))
            t = {k.get('k'): k.get('v') for k in n.findall('tag') if not k.get('k').startswith('name')}
            if t: T[n.get('id')] = t
        for w in r.iter('way'):
            t = {k.get('k'): k.get('v') for k in w.findall('tag') if not k.get('k').startswith('name')}
            W[w.get('id')] = ([x.get('ref') for x in w.findall('nd')], t)
    return N, {k: ([N[i] for i in nd if i in N], t) for k, (nd, t) in W.items()}, T

def dense(P, st=5.0):
    out = []
    for a, b in zip(P, P[1:]):
        m = max(1, math.ceil(math.dist(a, b) / st)); out += [(a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m) for k in range(m)]
    return out + [P[-1]]

def lines(flat):
    k = 0
    while k < len(flat):
        n = flat[k]; yield [(flat[k + 1 + 2 * q], flat[k + 2 + 2 * q]) for q in range(n)]; k += 1 + 2 * n

def runs(P, keep):
    """the pieces of the line P whose points pass keep, at least 12 m long"""
    out, cur = [], []
    for p in dense(P):
        if keep(p): cur.append(p); continue
        out.append(cur); cur = []
    out.append(cur)
    return [thin(r) for r in out if len(r) > 1 and sum(math.dist(a, b) for a, b in zip(r, r[1:])) >= 12]

def thin(P, tol=0.25):   # (Douglas-Peucker: the points dense() put in go again)
    if len(P) < 3: return P
    a, b = P[0], P[-1]; L = math.dist(a, b) or 1e-9
    d = [abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / L if L > 1e-6 else math.dist(p, a) for p in P]
    k = max(range(len(P)), key=d.__getitem__)
    return [a, b] if d[k] < tol else thin(P[:k + 1], tol)[:-1] + thin(P[k:], tol)

def rect(P):   # the smallest rectangle round an outline: its middle, sides (the longer first) and the longer side's angle
    best = None; Q = P[:-1] if P[0] == P[-1] else P
    for a, b in zip(Q, Q[1:] + Q[:1]):
        L = math.dist(a, b)
        if L < 0.5: continue
        c, s = (b[0] - a[0]) / L, (b[1] - a[1]) / L; u = [x * c + z * s for x, z in Q]; v = [-x * s + z * c for x, z in Q]
        l, w = max(u) - min(u), max(v) - min(v); um, vm = (max(u) + min(u)) / 2, (max(v) + min(v)) / 2
        if best is None or l * w < best[0]: best = (l * w, um * c - vm * s, um * s + vm * c, l, w, math.degrees(math.atan2(s, c)))
    _, x, z, l, w, g = best
    if w > l: l, w, g = w, l, g + 90
    return x, z, l, w, (g + 90) % 180 - 90

def main():
    J = json.load(open(sys.argv[1])); C = J['c']; sk = J['sk']; N, W, T = read(sys.argv[2])
    dist = lambda p: min(math.hypot(c[0] - p[0], c[1] - p[1]) for c in C)
    near = lambda P, m=NEAR: any(dist(p) <= m for p in dense(P, 10))
    o = {k: [] for k in ('link', 'heli', 'fence', 'path', 'svc', 'bld', 'tr')}; cnt = dict.fromkeys(o, 0)
    def line(key, P): o[key].extend([len(P)] + [round(v, 1) for p in P for v in p]); cnt[key] += 1
    have = [q for P in lines(sk['svc']) for q in dense(P, 2.0)] + [q for r in J['str'] for q in dense(list(zip(r[6][::2], r[6][1::2])), 2.0)]
    hb = [sk['bld'][k:k + 6] for k in range(0, len(sk['bld']), 6)]
    LEN = max(c[4] for c in C); link = []
    def gamepit(p): c = min(C, key=lambda c: math.dist(c[:2], p)); return c[4] > LEN - 275 or c[4] < 480
    for P, t in W.values():
        if t.get('highway') == 'raceway' and len(P) > 1 and near(P):
            link += [thin(r) for r in runs(P, lambda p: dist(p) > 9 and not (dist(p) < 26 and gamepit(p)))]   # (what of the raceway is not the lap itself nor the pit lane the track has, def.pit; the real pit entry road stays)
    for r in link: line('link', r)
    lk = [q for r in link for q in dense(r, 2.0)]
    for i, (P, t) in sorted(W.items()):
        if len(P) < 2 or not near(P, NEAR_BLD if 'building' in t else NEAR): continue
        if t.get('aeroway') == 'helipad':
            x, z, l, w, _ = rect(P); o['heli'] += [round(x, 1), round(z, 1), round((l + w) / 4, 1)]; cnt['heli'] += 1
        elif t.get('barrier') == 'fence': line('fence', thin(P))
        elif t.get('highway') in ('footway', 'pedestrian', 'path', 'steps') and t.get('area') != 'yes' and 'tunnel' not in t and 'bridge' not in t and t.get('layer', '0') == '0': line('path', thin(P))
        elif t.get('highway') in ('service', 'track') and 'tunnel' not in t and 'bridge' not in t:
            for r in runs(P, lambda p: dist(p) <= 140 and min(math.dist(p, q) for q in have) > 6 and min([math.dist(p, q) for q in lk] or [99]) > 9): line('svc', r)
        elif 'building' in t and t['building'] not in ('grandstand', 'roof') and len(P) > 3:
            x, z, l, w, g = rect(P)
            if l * w < 12 or dist((x, z)) < 24 or l * w > 6000: continue
            if any(math.dist((x, z), b[:2]) < max(8, b[2] / 2) for b in hb): continue
            h = float(re.sub(r'[^0-9.]', '', t.get('height', '')) or 0) or 3.6 * float(t.get('building:levels', 0) or 0) or (3.2 if l * w < 60 else 5.5)
            o['bld'] += [round(x, 1), round(z, 1), round(l, 1), round(w, 1), round(g), round(h, 1)]; cnt['bld'] += 1
    ht = [sk['tr'][k:k + 3] for k in range(0, len(sk['tr']), 3)]
    for i, t in sorted(T.items()):
        if t.get('natural') != 'tree' or dist(N[i]) > NEAR or any(math.dist(N[i], q[:2]) < 5 for q in ht): continue
        near3 = min(ht, key=lambda q: math.dist(N[i], q[:2]))   # (the map gives no species: as the nearest tree the track has already)
        o['tr'] += [round(N[i][0], 1), round(N[i][1], 1), near3[2]]; cnt['tr'] += 1
    row = '    okolica: ' + '{ ' + ', '.join('%s: %s' % (k, json.dumps(v, separators=(',', ':'))) for k, v in o.items()) + ' },'
    print(cnt, len(row), 'chars')
    if '--vpisi' in sys.argv:
        f = os.path.join(ROOT, 'js', 'tracks', 'sepang.js'); s = open(f, encoding='utf8').read()
        s2, n = re.subn(r'(?m)^    okolica: .*$', lambda _: row, s)
        if not n:
            s2, n = re.subn(r'(?m)^(    stranske: .*)$', lambda m: m.group(1) + '\n    // round the circuit (tools/sepang/okolica.py from OpenStreetMap, ODbL): the link roads of the short circuits, the helipads [x, z, r],\n    // the fences, the footpaths, the service roads, buildings and trees that sk does not have; drawn by js/world-sepang.js (spOkolica)\n' + row, s)
        assert n == 1; open(f, 'w', encoding='utf8').write(s2); print('written', f)

if __name__ == '__main__': main()
