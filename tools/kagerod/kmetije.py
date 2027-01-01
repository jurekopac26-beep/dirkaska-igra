#!/usr/bin/env python3
"""Kågeröd: the farms and houses round the circuit (60-470 m from it) on their real OpenStreetMap outlines.

  python3 -I tools/kagerod/kmetije.py <map.osm>   ->  tools/kagerod/kmetije.json (then tools/kagerod/build.py: sk.farm)

<map.osm>: the OSM API's map call for the box 13.100,55.980,13.130,55.994 (lon, lat; it holds the whole band round the circuit):
  https://api.openstreetmap.org/api/0.6/map?bbox=13.100,55.980,13.130,55.994   (© OpenStreetMap contributors, ODbL)
(tools/proga-podatki.py reads Overpass, which this machine could not reach on 15. 12. 2026; the API gives the same ways.)
Each building=* way becomes one or more wings: an L- or U-shaped Skåne farm (its wings round the yard) is cut into rectangles in the
frame of its minimum-area rectangle (rasterised at 0.5 m, the largest rectangle taken in turn), a plain one stays one box.
Coordinates as tools/kagerod/kagerod.json: metres from the start line, x east, z south (its lat0 / lon0, the same projection).
"""
import json, math, os, sys
import xml.etree.ElementTree as ET
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'kagerod.json')))
LAT0, LON0 = J['lat0'], J['lon0']
R = 6371000.0
KX = math.radians(1) * R * math.cos(math.radians(LAT0)); KZ = math.radians(1) * R
LINE = np.asarray(J['line'], float).reshape(-1, 2)
D_MIN, D_MAX = 60.0, 470.0   # (nearer: sk.bld, the buildings by the circuit; farther: the terrain's edge is 560 m out)


def track_dist(x, z):
    a = LINE[:-1]; b = LINE[1:]; ab = b - a; ap = np.array([x, z]) - a
    t = np.clip((ap * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-9), 0, 1)
    return float(np.min(np.hypot(*(a + ab * t[:, None] - [x, z]).T)))


def mar(P):   # the minimum-area rectangle: its angle (along one of the outline's edges)
    best = None
    for i in range(len(P)):
        a = math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); c, s = math.cos(a), math.sin(a)
        u = [x * c + z * s for x, z in P]; v = [-x * s + z * c for x, z in P]; A = (max(u) - min(u)) * (max(v) - min(v))
        if best is None or A < best[0]: best = (A, a)
    return best[1]


def inside(u, v, Q):   # point in polygon (even-odd), arrays
    r = np.zeros(u.shape, bool); n = len(Q)
    for i in range(n):
        (x1, y1), (x2, y2) = Q[i - 1], Q[i]
        m = ((y1 > v) != (y2 > v)) & (u < (x2 - x1) * (v - y1) / ((y2 - y1) or 1e-12) + x1); r ^= m
    return r


def largest_rect(M):   # the largest all-True rectangle in a boolean grid: (area, r0, r1, c0, c1), rows r0..r1-1, columns c0..c1-1
    h = np.zeros(M.shape[1], int); best = (0, 0, 0, 0, 0)
    for r in range(M.shape[0]):
        h = np.where(M[r], h + 1, 0); st = []
        for c in range(len(h) + 1):
            cur = h[c] if c < len(h) else 0; start = c
            while st and st[-1][1] >= cur:
                s0, hh = st.pop(); a = hh * (c - s0)
                if a > best[0]: best = (a, r - hh + 1, r + 1, s0, c)
                start = s0
            st.append((start, cur))
    return best


def wings(P, cell=0.5):
    a = mar(P); c, s = math.cos(a), math.sin(a)
    Q = [(x * c + z * s, -x * s + z * c) for x, z in P]
    us = [q[0] for q in Q]; vs = [q[1] for q in Q]; u0, v0 = min(us), min(vs)
    nu = max(1, int(round((max(us) - u0) / cell))); nv = max(1, int(round((max(vs) - v0) / cell)))
    U, V = np.meshgrid(u0 + (np.arange(nu) + 0.5) * (max(us) - u0) / nu, v0 + (np.arange(nv) + 0.5) * (max(vs) - v0) / nv)
    M = inside(U, V, Q); total = M.sum(); out = []; du = (max(us) - u0) / nu; dv = (max(vs) - v0) / nv
    if M.mean() > 0.9: M[:] = True; total = M.sum()   # (a plain rectangle, its corners a little off: one box)
    while M.sum() > 0.08 * total and len(out) < 4:
        A, r0, r1, c0, c1 = largest_rect(M)
        if A < 0.08 * total or min(r1 - r0, c1 - c0) * cell < 3: break
        M[r0:r1, c0:c1] = False
        lu, lv = (c1 - c0) * du, (r1 - r0) * dv; cu, cv = u0 + (c0 + c1) / 2 * du, v0 + (r0 + r1) / 2 * dv
        ang = a if lu >= lv else a + math.pi / 2; L, W = max(lu, lv), min(lu, lv)   # (the ridge along the wing's length)
        out.append([round(float(cu * c - cv * s), 1), round(float(cu * s + cv * c), 1), round(float(L), 1), round(float(W), 1), round(math.degrees(ang) % 180)])
    return out


def main(path):
    r = ET.parse(path).getroot(); nd = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
    farms = []
    for w in r.iter('way'):
        t = {x.get('k'): x.get('v') for x in w.findall('tag')}
        if 'building' not in t: continue
        ps = [nd[x.get('ref')] for x in w.findall('nd')]
        if ps[0] == ps[-1]: ps = ps[:-1]
        P = [((lo - LON0) * KX, -(la - LAT0) * KZ) for la, lo in ps]
        A = abs(sum(P[i][0] * P[i - 1][1] - P[i - 1][0] * P[i][1] for i in range(len(P)))) / 2
        cx = sum(p[0] for p in P) / len(P); cz = sum(p[1] for p in P) / len(P); d = track_dist(cx, cz)
        if not D_MIN <= d <= D_MAX: continue
        farms.append(dict(way=int(w.get('id')), area=round(A), d=round(d), wings=wings(P)))
    farms.sort(key=lambda f: f['way'])
    out = dict(about='Kågeröd: OSM buildings 60-470 m from the circuit as wings [x, z, length, width, angle (deg, the ridge)]; '
                     'tools/kagerod/kmetije.py from the OSM API (© OpenStreetMap contributors, ODbL)', farms=farms)
    dst = os.path.join(HERE, 'kmetije.json')
    with open(dst, 'w') as f: f.write(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    print('wrote', dst, len(farms), 'buildings,', sum(len(f['wings']) for f in farms), 'wings')
    for f in farms: print(' ', f['way'], f['area'], 'm2', f['d'], 'm', f['wings'])


if __name__ == '__main__':
    main(sys.argv[1])
