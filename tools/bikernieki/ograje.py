#!/usr/bin/env python3
"""Biķernieki, Latvija: the fences, walls, tree rows and small street furniture by the circuit, from OpenStreetMap, into js/world-bikernieki-ograje.js.

Reads the same box of the OSM main API as tools/bikernieki/poti.py, keeps what lies within REACH m of the circuit's centre line
(tools/bikernieki/bikernieki.json) and writes the data block between »// ---- DATA (tools/bikernieki/ograje.py)« and »// ---- END DATA«.

  FENCES  (barrier=fence): [class, x0, z0, x1, z1, ...], class 0 chain link (fence_type=chain_link), 1 metal, 2 no type in OSM;
          open where a highway=* way crosses the fence (GAP), on the asphalt of the complex's other raceways (ROAD) and at the gates
          (barrier=gate: js/world-realizem15-bikernieki.js draws those)
  WALLS   (lines): [class, x0, z0, ...], class 0 a retaining wall, 1 a wall of tyres (wall=tyres, barrier=tyres), 2 concrete blocks (barrier=bollard,
          material=concrete), 3 a crash barrier (barrier=crash_protection)
  ROWS    (natural=tree_row): [class, x0, z0, ...], class 0 no leaf type, 1 broadleaved; TREES (natural=tree): [x, z, ...]
  LAMPS, HYDR, CABS (nodes: highway=street_lamp, emergency=fire_hydrant, man_made=street_cabinet): [x, z, ...]
  ROOFS   (building=roof), BOX (man_made=shipping_container): the outline's points [x0, z0, x1, z1, ...]
Metres, origin = the start line, x east, z south. (The two man_made=tower nodes by the start are left out: OSM has neither their kind nor their height.) No names are kept (OSM name tags are dropped). OSM has no heights for any of these: they are
set, as assumptions, in js/world-bikernieki-ograje.js.

  python3 tools/bikernieki/ograje.py [map.osm]   (without the file it downloads the box itself)
"""
import json, math, os, re, sys, urllib.request, xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
JS = os.path.join(ROOT, 'js', 'world-bikernieki-ograje.js')
REACH = 62.0

A_WGS, F_WGS = 6378137.0, 1 / 298.257223563
E2 = F_WGS * (2 - F_WGS)
def radii(lat):
    s = math.sin(math.radians(lat)); w = 1 - E2 * s * s
    return A_WGS * (1 - E2) / w ** 1.5, A_WGS / math.sqrt(w)

D = json.load(open(os.path.join(HERE, 'bikernieki.json')))
LAT0, LON0 = D['lat0'], D['lon0']
M, N = radii(LAT0); C = math.cos(math.radians(LAT0))
def xz(lat, lon): return (math.radians(lon - LON0) * N * C, -math.radians(lat - LAT0) * M)
def ll(x, z): return (LAT0 - math.degrees(z / M), LON0 + math.degrees(x / (N * C)))
L = D['line']; LINE = [(L[i], L[i + 1]) for i in range(0, len(L), 2)]

# the centre line's points in 20 m buckets: the distance to the circuit
B = {}
for i, (x, z) in enumerate(LINE): B.setdefault((math.floor(x / 20), math.floor(z / 20)), []).append(i)
def seg(px, pz, ax, az, bx, bz):
    dx, dz = bx - ax, bz - az; t = max(0, min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz or 1)))
    return math.hypot(px - ax - dx * t, pz - az - dz * t)
def dist(x, z):
    i0, j0 = math.floor(x / 20), math.floor(z / 20); best = 1e9
    for r in range(1, 8):
        for i in range(i0 - r, i0 + r + 1):
            for j in range(j0 - r, j0 + r + 1):
                for k in B.get((i, j), ()):
                    a, b = LINE[k], LINE[(k + 1) % len(LINE)]
                    best = min(best, seg(x, z, a[0], a[1], b[0], b[1]))
        if best < (r - 1) * 20: break
    return best

def rdp(P, eps):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; dmax, k = -1, 0
    for i in range(1, len(P) - 1):
        d = seg(P[i][0], P[i][1], a[0], a[1], b[0], b[1])
        if d > dmax: dmax, k = d, i
    if dmax <= eps: return [a, b]
    return rdp(P[:k + 1], eps)[:-1] + rdp(P[k:], eps)

def load(path):
    if path: return ET.parse(path).getroot()
    xs = [p[0] for p in LINE]; zs = [p[1] for p in LINE]
    la0, lo0 = ll(min(xs) - REACH - 40, max(zs) + REACH + 40); la1, lo1 = ll(max(xs) + REACH + 40, min(zs) - REACH - 40)
    url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%.5f,%.5f,%.5f,%.5f' % (lo0, la0, lo1, la1)
    req = urllib.request.Request(url, headers={'User-Agent': 'dirkaska-igra track tools'})
    return ET.fromstring(urllib.request.urlopen(req, timeout=120).read())

def runs(P):
    """the line's parts within REACH of the circuit (cut at 2 m steps), simplified to 0.2 m"""
    Q = []
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        n = max(1, math.ceil(math.hypot(bx - ax, bz - az) / 2))
        Q += [(ax + (bx - ax) * t / n, az + (bz - az) * t / n) for t in range(n)]
    Q.append(P[-1]); out, cur = [], []
    for p in Q:
        if dist(*p) <= REACH: cur.append(p)
        else:
            if len(cur) > 1: out.append(rdp(cur, 0.2))
            cur = []
    if len(cur) > 1: out.append(rdp(cur, 0.2))
    return out

def gate(P, g, half):
    """a gate's two ends on its fence's line P: half m along it to each side of the node g"""
    k = next(i for i, p in enumerate(P) if p == g); out = []
    for step in (-1, 1):
        i, left, (x, z) = k, half, g
        while 0 <= i + step < len(P):
            bx, bz = P[i + step]; l = math.hypot(bx - x, bz - z)
            if l >= left: x, z = x + (bx - x) * left / l, z + (bz - z) * left / l; break
            left -= l; x, z = bx, bz; i += step
        out += [x, z]
    return out

GAP = {'path': 1.6, 'footway': 1.6, 'steps': 1.6, 'cycleway': 1.8}   # half an opening's width (m) where a way passes a fence; 3 m for the rest (track, service, streets)
ROAD = 6.0, 3.5   # the complex's other raceways (js/world-realizem15-bikernieki.js draws them 11 m wide, 6 m with lanes=1): no fence on their asphalt
def cut(P, gaps, roads):
    """a fence's line without its openings: gaps = [(x, z, half width)], roads = [(a, b, half width)]"""
    Q = []
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        n = max(1, math.ceil(math.hypot(bx - ax, bz - az) / 0.25))
        Q += [(ax + (bx - ax) * t / n, az + (bz - az) * t / n, t == 0) for t in range(n)]
    Q.append((*P[-1], True)); out, cur = [], []
    near = [g for g in gaps if any(abs(g[0] - x) < 6 and abs(g[1] - z) < 6 for x, z, _ in Q)]
    lines = [g for g in roads if any(seg(x, z, *g[0], *g[1]) < g[2] + 1 for x, z, _ in Q[::4])]
    for x, z, _ in Q:
        if any(math.hypot(x - g[0], z - g[1]) < g[2] for g in near) or any(seg(x, z, *a, *b) < h for a, b, h in lines):
            if len(cur) > 1: out.append(rdp(cur, 0.05))
            cur = []
        else: cur.append((x, z))
    if len(cur) > 1: out.append(rdp(cur, 0.05))
    return [r for r in out if sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(r, r[1:])) > 1.5]

def cross(a, b, c, d):
    rx, rz, sx, sz = b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]; k = rx * sz - rz * sx
    if abs(k) < 1e-9: return None
    t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / k; u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / k
    return (a[0] + rx * t, a[1] + rz * t) if -1e-6 <= t <= 1 + 1e-6 and -1e-6 <= u <= 1 + 1e-6 else None

def main():
    root = load(sys.argv[1] if len(sys.argv) > 1 else None)
    nd = {n.get('id'): xz(float(n.get('lat')), float(n.get('lon'))) for n in root.iter('node')}
    tags = lambda e: {t.get('k'): t.get('v') for t in e.iter('tag')}
    # the gates of the fences that js/world-realizem15-bikernieki.js does not have on its ways (its GATE list: drawn there, or left out on purpose)
    r15 = open(os.path.join(ROOT, 'js', 'world-realizem15-bikernieki.js'), encoding='utf-8').read(); r15 = r15[r15.index('const GATE = ['):]
    has = {w[0] for w in json.loads(r15[len('const GATE = '):r15.index(';')])}
    own = {n.get('id') for n in root.iter('node') if tags(n).get('barrier') == 'gate' and int(n.get('id')) not in has and dist(*nd[n.get('id')]) <= REACH}
    line = {'GATES': [], 'FENCES': [], 'WALLS': [], 'ROWS': []}; pts = {'TREES': [], 'LAMPS': [], 'HYDR': [], 'CABS': []}; poly = {'ROOFS': [], 'BOX': []}
    # the ways that pass the fences (not the ones in a tunnel or on a bridge, not the circuit itself), and the gates on their own
    ways, roads = [], []
    for w in root.iter('way'):
        t = tags(w); h = t.get('highway')
        if h and t.get('tunnel', 'no') == 'no' and t.get('bridge', 'no') == 'no' and t.get('layer', '0') == '0':
            P = [nd[x.get('ref')] for x in w.iter('nd') if x.get('ref') in nd]
            if h == 'raceway': roads += [(a, b, ROAD[t.get('lanes') == '1']) for a, b in zip(P, P[1:]) if min(dist(*a), dist(*b)) <= REACH + 40]
            else: ways += [(a, b, GAP.get(h, 3.0)) for a, b in zip(P, P[1:]) if min(dist(*a), dist(*b)) <= REACH + 40]
    gates = [(*nd[n.get('id')], 2.2) for n in root.iter('node') if tags(n).get('barrier') == 'gate']
    def gaps(P):
        out = list(gates)
        for a, b in zip(P, P[1:]):
            for c, d, h in ways:
                p = cross(a, b, c, d)
                if p: out.append((*p, h))
        return out
    for w in root.iter('way'):
        t = tags(w); P = [nd[x.get('ref')] for x in w.iter('nd') if x.get('ref') in nd]
        if len(P) < 2: continue
        b, key, c = t.get('barrier'), None, 0
        if b == 'fence': key, c = 'FENCES', {'chain_link': 0, None: 2}.get(t.get('fence_type'), 1)
        elif b == 'retaining_wall': key, c = 'WALLS', 0
        elif b == 'tyres' or t.get('wall') == 'tyres': key, c = 'WALLS', 1
        elif b == 'bollard' and t.get('material') == 'concrete': key, c = 'WALLS', 2
        elif b == 'crash_protection': key, c = 'WALLS', 3
        elif t.get('natural') == 'tree_row': key, c = 'ROWS', 1 if t.get('leaf_type') == 'broadleaved' else 0
        if key == 'FENCES':
            for x in w.iter('nd'):
                if x.get('ref') in own: own.discard(x.get('ref')); line['GATES'].append([c] + [round(v, 1) for v in gate(P, nd[x.get('ref')], 2.2)])
        if key: line[key] += [[c] + [round(v, 1) for p in r for v in p] for q in runs(P) for r in (cut(q, gaps(q), roads) if key == 'FENCES' else [q])]
        shape = 'ROOFS' if t.get('building') == 'roof' else 'BOX' if t.get('man_made') == 'shipping_container' else None
        if shape and min(dist(*p) for p in P) <= REACH: poly[shape].append([round(v, 1) for p in P[:-1] for v in p])
    KEY = {('natural', 'tree'): 'TREES', ('highway', 'street_lamp'): 'LAMPS', ('emergency', 'fire_hydrant'): 'HYDR', ('man_made', 'street_cabinet'): 'CABS'}
    for n in root.iter('node'):
        t = tags(n)
        for (k, v), name in KEY.items():
            if t.get(k) == v and dist(*nd[n.get('id')]) <= REACH: pts[name].append(tuple(round(c, 1) for c in nd[n.get('id')]))
    num = lambda v: '%g' % v
    flat = lambda W: '[' + ', '.join(map(num, W)) + ']'
    body = ''
    for name, W in list(line.items()) + list(poly.items()):
        W.sort(key=lambda w: (len(w) % 2 and w[0], w[-2], w[-1]))
        body += '  const %s = [\n' % name + ''.join('    %s,\n' % flat(w) for w in W) + '  ];\n'
    for name, P in pts.items(): body += '  const %s = %s;\n' % (name, flat([c for p in sorted(P) for c in p]))
    src = open(JS, encoding='utf-8').read()
    a, b = '  // ---- DATA (tools/bikernieki/ograje.py)\n', '  // ---- END DATA\n'
    i, j = src.index(a) + len(a), src.index(b)
    open(JS, 'w', encoding='utf-8').write(src[:i] + body + src[j:])
    length = lambda w: sum(math.hypot(w[q + 2] - w[q], w[q + 3] - w[q + 1]) for q in range(1, len(w) - 3, 2))
    for name, W in line.items(): print(name, len(W), 'runs', round(sum(map(length, W))), 'm')
    print({k: len(v) for k, v in {**pts, **poly}.items()})

if __name__ == '__main__': main()
