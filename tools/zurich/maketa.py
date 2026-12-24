#!/usr/bin/env python3
"""Zürich: the houses beyond the 140 m of js/data/zurich.js, for the menu's picture only (assets/tracks/zurich.webp, the diorama of
maketa-menija/orodja/dio2.mjs). The race draws the houses with any part within 140 m of the centre line (ZD.bld); the diorama shows the
whole loop from above, so its inside would stand empty. This reads OpenStreetMap's buildings (ODbL 1.0) over the loop from the
OpenStreetMap API (api 0.6, map, small boxes), keeps those wholly beyond 140 m of the centre line and inside the loop's hull grown by
90 m, and writes their outlines and heights to tools/zurich/zurich-maketa.js (window.ZH_MAKETA), which the diorama tool loads before it
builds the world (proge_igra.json: pre). The game never loads it.

  python3 tools/zurich/maketa.py --fetch <dir>     the API's boxes into <dir> (*.osm; skipped where the file is there)
  python3 tools/zurich/maketa.py <dir>             <dir>/*.osm -> tools/zurich/zurich-maketa.js
"""
import sys, os, json, math, glob, time, urllib.request
import xml.etree.ElementTree as ET
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'zurich.json'), encoding='utf-8'))
A_WGS, F_WGS = 6378137.0, 1 / 298.257223563
E2 = F_WGS * (2 - F_WGS)
s_ = math.sin(math.radians(J['lat0'])); w_ = 1 - E2 * s_ * s_
M, N, C = A_WGS * (1 - E2) / w_ ** 1.5, A_WGS / math.sqrt(w_), math.cos(math.radians(J['lat0']))
xz = lambda lat, lon: (math.radians(lon - J['lon0']) * N * C, -math.radians(lat - J['lat0']) * M)   # (the frame of tools/proga-podatki.py: x east, z south)
ll = lambda x, z: (J['lat0'] - math.degrees(z / M), J['lon0'] + math.degrees(x / (N * C)))
LINE = np.array(J['line'], float).reshape(-1, 2)
NEAR, GROW, DLON, DLAT = 140.0, 90.0, 0.01, 0.007


def fetch(d):
    os.makedirs(d, exist_ok=True)
    la1, lo0 = ll(LINE[:, 0].min() - GROW, LINE[:, 1].min() - GROW); la0, lo1 = ll(LINE[:, 0].max() + GROW, LINE[:, 1].max() + GROW)
    nx, nz = math.ceil((lo1 - lo0) / DLON), math.ceil((la1 - la0) / DLAT)
    for j in range(nz):
        for i in range(nx):
            f = os.path.join(d, 'b-%d-%d.osm' % (j, i))
            if os.path.exists(f) and os.path.getsize(f) > 1000: continue
            box = '%.5f,%.5f,%.5f,%.5f' % (lo0 + i * DLON, la0 + j * DLAT, min(lo1, lo0 + (i + 1) * DLON), min(la1, la0 + (j + 1) * DLAT))
            rq = urllib.request.Request('https://api.openstreetmap.org/api/0.6/map?bbox=' + box, headers={'User-Agent': 'track-data-tool/1.0'})
            with urllib.request.urlopen(rq, timeout=180) as r, open(f, 'wb') as o: o.write(r.read())
            print(f, box, os.path.getsize(f), flush=True); time.sleep(2)


def height(t):   # (as bld_height of tools/proga-podatki.py: 0 = not in OSM)
    for k in ('height', 'building:height'):
        try: return float(str(t[k]).replace('m', '').replace(',', '.').strip())
        except (KeyError, ValueError): pass
    try: return float(t['building:levels']) * 3.0 + 1.5
    except (KeyError, ValueError): return 0.0


def simplify(P, tol):   # Douglas-Peucker on a closed ring (first point repeated at the end taken off before)
    def dp(a, b):
        if b - a < 2: return []
        ax, az = P[a]; bx, bz = P[b % len(P)]; l = math.hypot(bx - ax, bz - az) or 1e-9; best, bk = 0, -1
        for k in range(a + 1, b):
            d = abs((P[k][0] - ax) * (bz - az) - (P[k][1] - az) * (bx - ax)) / l
            if d > best: best, bk = d, k
        return dp(a, bk) + [bk] + dp(bk, b) if best > tol else []
    far = max(range(len(P)), key=lambda k: (P[k][0] - P[0][0]) ** 2 + (P[k][1] - P[0][1]) ** 2)
    return [P[k] for k in [0] + dp(0, far) + [far] + dp(far, len(P))]


def inside(poly, x, z):
    c = False
    for k in range(len(poly)):
        a, b = poly[k], poly[k - 1]
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c


def hull(P):
    P = sorted(set(map(tuple, P))); cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); lo, up = [], []
    for p in P:
        while len(lo) > 1 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(P):
        while len(up) > 1 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def build(d):
    nodes, ways, seen, rows = {}, {}, set(), []
    rel = []
    for f in sorted(glob.glob(os.path.join(d, '*.osm'))):
        for e in ET.parse(f).getroot():
            if e.tag == 'node': nodes[e.get('id')] = xz(float(e.get('lat')), float(e.get('lon')))
            elif e.tag == 'way': ways[e.get('id')] = ([n.get('ref') for n in e.findall('nd')], {t.get('k'): t.get('v') for t in e.findall('tag')})
            elif e.tag == 'relation':
                t = {x.get('k'): x.get('v') for x in e.findall('tag')}
                if t.get('building') and t.get('type') == 'multipolygon': rel.append((e.get('id'), [m.get('ref') for m in e.findall('member') if m.get('type') == 'way' and m.get('role') in ('outer', '')], t))
    H = hull(LINE.tolist()); cx = sum(p[0] for p in H) / len(H); cz = sum(p[1] for p in H) / len(H)
    HG = [(p[0] + (p[0] - cx) / math.hypot(p[0] - cx, p[1] - cz) * GROW, p[1] + (p[1] - cz) / math.hypot(p[0] - cx, p[1] - cz) * GROW) for p in H]
    A, B = LINE, np.roll(LINE, -1, axis=0); AB = B - A; L2 = (AB ** 2).sum(1) + 1e-9

    def dist(P):
        P = np.array(P, float)[:, None, :]; t = np.clip(((P - A) * AB).sum(2) / L2, 0, 1); return float(np.sqrt((((A + t[..., None] * AB) - P) ** 2).sum(2)).min())

    def add(key, refs, t):
        if key in seen or t.get('building') in (None, 'no') or t.get('location') == 'underground' or len(refs) < 4 or refs[0] != refs[-1]: return
        if t.get('building') in ('roof', 'carport', 'shed', 'garage', 'garages', 'kiosk', 'hut') or any(r not in nodes for r in refs): return   # (a box cut a way: its whole copy comes from the next box)
        seen.add(key); P = [nodes[r] for r in refs[:-1]]
        ar = sum(P[k - 1][0] * P[k][1] - P[k][0] * P[k - 1][1] for k in range(len(P))) / 2
        if abs(ar) < 45: return
        mx, mz = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P)
        if not inside(HG, mx, mz) or dist(P) <= NEAR: return
        S = simplify(P, 0.7)
        if len(S) < 3: return
        if ar < 0: S = S[::-1]
        rows.append([round(height(t), 1)] + [round(v, 1) for p in S for v in p])

    for k, (refs, t) in ways.items(): add('w' + k, refs, t)
    for k, mem, t in rel:
        for m in mem:
            if m in ways: add('r' + k + '/' + m, ways[m][0], dict(t, **{'building': t.get('building')}))
    rows.sort(key=lambda r: (r[1], r[2]))
    src = 'OpenStreetMap contributors (ODbL 1.0), OpenStreetMap API 0.6 (map), %s; the buildings wholly beyond %d m of the centre line, inside the loop: [height (0 = not in OSM), x, z, ...]' % (time.strftime('%Y-%m-%d'), NEAR)
    out = os.path.join(HERE, 'zurich-maketa.js')
    with open(out, 'w', encoding='utf-8') as o:
        o.write('// Made by tools/zurich/maketa.py: do not edit. Loaded only by the menu picture\'s tool (maketa-menija/orodja/dio2.mjs, pre), never by the game.\n')
        o.write('window.ZH_MAKETA = ' + json.dumps({'src': src, 'bld': rows}, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print('buildings', len(rows), 'with a height', sum(1 for r in rows if r[0] > 0), 'points', sum((len(r) - 1) // 2 for r in rows), 'bytes', os.path.getsize(out))


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--fetch': fetch(sys.argv[2])
    else: build(sys.argv[1])
