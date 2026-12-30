#!/usr/bin/env python3
"""Štajerska, Avstrija: podatki za js/world-rbring-obcestje.js iz OpenStreetMap (ODbL).

Uporaba (glavni API vrne vse predmete okvira v obliki XML):
  curl -o a.osm 'https://api.openstreetmap.org/api/0.6/map?bbox=14.735,47.2050,14.7825,47.2365'
  python3 -I tools/rbring/obcestje.py a.osm        # izpiše vrstice WAYS, CESTE, GRAVEL, WALLS, SCRUB, PARK

Metri: izhodišče = štartna črta, x vzhod, z jug. Preslikava iz zemljepisnih koordinat je prilagojena točkam proge
(js/tracks/rbring.js, iste OSM črte; največje odstopanje 0,08 m). Vzame, kar je do R metrov od osi proge; črte poenostavi na 0,25 m.
CESTE so javne ceste od R naprej do roba sveta (teren sega 480 m čez skrajne točke proge, FAR z rezervo): vsaka se začne natanko v
zadnji točki svojega kosa v WAYS, zato med njima ni vrzeli; kje se teren res konča, odreže igra.
Kaj leži znotraj ograj igre, odreže šele igra (ograde so na zidovih iz OSM, kolikor gre: tools/rbring/ograde.mjs).
"""
import math, os, re, sys
import xml.etree.ElementTree as ET

R, EPS, FAR = 72, 0.25, 480
PUBLIC = {'unclassified': 4, 'residential': 4, 'living_street': 4, 'tertiary': 5, 'secondary': 5, 'primary': 5}   # vrsta v WK
KX, X0, KZ, Z0 = 75353.15949127, -1112598.04951444, -111274.36060477, 5254375.64618563
HERE = os.path.dirname(os.path.abspath(__file__))


def track():
    s = open(os.path.join(HERE, '../../js/tracks/rbring.js'), encoding='utf-8').read()
    s = s[s.index('points: ['):]
    s = s[:s.index(']]') + 2]
    return [(float(a), float(b)) for a, b in re.findall(r'\[(-?[\d.]+),\s*(-?[\d.]+)', s)]


def seg(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]
    L = dx * dx + dz * dz
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) if L else 0
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz)


T = track()
dist = lambda p: min(seg(p, T[k], T[(k + 1) % len(T)]) for k in range(len(T)))


def simplify(P):
    if len(P) < 3:
        return P
    k, d = max(((i, seg(P[i], P[0], P[-1])) for i in range(1, len(P) - 1)), key=lambda q: q[1])
    return simplify(P[:k + 1])[:-1] + simplify(P[k:]) if d > EPS else [P[0], P[-1]]


def ring(P):                       # a closed outline: simplified in two halves
    P = P[:-1] if P[0] == P[-1] else P
    h = max(range(len(P)), key=lambda i: math.dist(P[0], P[i]))
    return simplify(P[:h + 1])[:-1] + simplify(P[h:] + P[:1])[:-1]


def dense(P):                      # a point every 4 m at most
    D = [P[0]]
    for a, b in zip(P, P[1:]):
        n = max(1, math.ceil(math.dist(a, b) / 4))
        D += [(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) for t in range(1, n + 1)]
    return D


def outer(P, all_):                # what pieces() leaves out, to the end of the terrain (all_: the way is not in WAYS at all)
    x0, x1, z0, z1 = min(p[0] for p in T) - FAR, max(p[0] for p in T) + FAR, min(p[1] for p in T) - FAR, max(p[1] for p in T) + FAR
    out, cur, last = [], [], None
    for p in dense(P) + [None]:
        inn = p and not all_ and dist(p) <= R
        if p and not inn and x0 <= p[0] <= x1 and z0 <= p[1] <= z1:
            if not cur and last:
                cur = [last]       # from the last point of the piece in WAYS
            cur.append(p)
        else:
            if inn and cur:
                cur.append(p)
            if len(cur) > 1:
                out.append(simplify(cur))
            cur = []
        last = p if inn else None
    return out


def pieces(P):                     # the stretches of a line within R of the road
    D = dense(P)
    out, cur = [], []
    for p in D + [None]:
        if p and dist(p) <= R:
            cur.append(p)
        else:
            if len(cur) > 2:
                out.append(simplify(cur))
            cur = []
    return out


def fmt(k, P):
    return '[' + ','.join([str(k)] + [('%.1f' % v).rstrip('0').rstrip('.').replace('-0', '0') if abs(v) < 0.05 else ('%.1f' % v).rstrip('0').rstrip('.') for p in P for v in p]) + ']'


def main():
    r = ET.parse(sys.argv[1]).getroot()
    N = {n.get('id'): (KX * float(n.get('lon')) + X0, KZ * float(n.get('lat')) + Z0) for n in r.iter('node')}
    out = {k: [] for k in ('WAYS', 'CESTE', 'GRAVEL', 'WALLS', 'SCRUB', 'PARK')}
    for w in r.iter('way'):
        t = {q.get('k'): q.get('v') for q in w.iter('tag')}
        P = [N[n.get('ref')] for n in w.iter('nd') if n.get('ref') in N]
        if len(P) < 2 or t.get('tunnel') or int(t.get('layer', 0)) < 0:
            continue
        hw, near = t.get('highway'), None
        far = min(map(dist, P)) > R
        if hw in PUBLIC and t.get('area') != 'yes':
            out['CESTE'] += [(w.get('id'), PUBLIC[hw], p) for p in outer(P, far or hw not in ('unclassified', 'residential'))]
        if far:
            continue
        if hw in ('service', 'unclassified', 'residential', 'track', 'footway', 'path') and t.get('area') != 'yes':
            k = 2 if t.get('service') == 'emergency_access' else 1 if t.get('surface') == 'gravel' or hw in ('track', 'path') else 3 if hw == 'footway' else 4 if hw in ('unclassified', 'residential') else 0
            out['WAYS'] += [(w.get('id'), k, p) for p in pieces(P)]
        elif t.get('natural') == 'shingle':
            out['GRAVEL'].append((w.get('id'), 0, ring(P)))
        elif t.get('natural') == 'scrub':
            out['SCRUB'].append((w.get('id'), 0, ring(P)))
        elif t.get('amenity') == 'parking':   # (ploskve paddocka, service area=yes, so v boksih: te nariše graditelj)
            out['PARK'].append((w.get('id'), 0, ring(P)))
        elif t.get('barrier') in ('wall', 'tyres', 'fence'):
            out['WALLS'] += [(w.get('id'), ('wall', 'tyres', 'fence').index(t['barrier']), p) for p in pieces(P)]
    for k, v in out.items():
        print('  const %s = [\n    %s];' % (k, ',\n    '.join(fmt(q[1], q[2]) for q in v)))
        print(k, len(v), ' '.join(sorted({q[0] for q in v})), file=sys.stderr)


main()
