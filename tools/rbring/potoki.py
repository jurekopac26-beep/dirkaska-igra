#!/usr/bin/env python3
"""Štajerska, Avstrija: odprti potoki ob progi za js/world-rbring-kraj.js iz OpenStreetMap (ODbL).

Uporaba (glavni API vrne vse predmete okvira v obliki XML):
  curl -o a.osm 'https://api.openstreetmap.org/api/0.6/map?bbox=14.745,47.2115,14.7725,47.2300'
  python3 -I tools/rbring/potoki.py a.osm        # izpiše vrstico POTOKI in popis (meter proge, stran, oddaljenost od osi)

Metri: izhodišče = štartna črta, x vzhod, z jug (ista preslikava kot tools/rbring/obcestje.py). Vzame `waterway=stream|ditch|drain`
brez `tunnel` (cevi pod progo niso voda na površju), kar je do R metrov od osi proge; črte poenostavi na 0,25 m.
Kaj leži znotraj ograj igre, odreže šele igra.
"""
import math, os, re, sys
import xml.etree.ElementTree as ET

R, EPS = 75, 0.25
KX, X0, KZ, Z0 = 75353.15949127, -1112598.04951444, -111274.36060477, 5254375.64618563
HERE = os.path.dirname(os.path.abspath(__file__))


def track():
    s = open(os.path.join(HERE, '../../js/tracks/rbring.js'), encoding='utf-8').read()
    s = s[s.index('points: ['):]
    s = s[:s.index(']]') + 2]
    return [(float(a), float(b)) for a, b in re.findall(r'\[(-?[\d.]+),\s*(-?[\d.]+)', s)]


T = track()
CUM = [0.0]
for k in range(len(T)):
    a, b = T[k], T[(k + 1) % len(T)]
    CUM.append(CUM[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))


def near(p):                       # (oddaljenost od osi, meter proge, stran: +1 desno, -1 levo)
    best = (1e9, 0, 0)
    for k in range(len(T)):
        a, b = T[k], T[(k + 1) % len(T)]
        dx, dz = b[0] - a[0], b[1] - a[1]
        L = dx * dx + dz * dz
        t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) if L else 0
        ex, ez = p[0] - a[0] - t * dx, p[1] - a[1] - t * dz
        d = math.hypot(ex, ez)
        if d < best[0]:
            best = (d, CUM[k] + t * math.sqrt(L), 1 if dx * ez - dz * ex > 0 else -1)
    return best


def simplify(P):
    if len(P) < 3:
        return P
    a, b = P[0], P[-1]
    dx, dz = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dz) or 1
    k, dm = 0, 0
    for i in range(1, len(P) - 1):
        d = abs((P[i][0] - a[0]) * dz - (P[i][1] - a[1]) * dx) / L
        if d > dm:
            k, dm = i, d
    return [a, b] if dm < EPS else simplify(P[:k + 1])[:-1] + simplify(P[k:])


def dense(P, step=4.0):            # točke na največ `step` m, da rez pri R ni grob
    Q = [P[0]]
    for a, b in zip(P, P[1:]):
        n = max(1, int(math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / step)))
        Q += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    return Q


def main():
    r = ET.parse(sys.argv[1]).getroot()
    N = {n.get('id'): (KX * float(n.get('lon')) + X0, KZ * float(n.get('lat')) + Z0) for n in r.iter('node')}
    out = []
    for w in r.iter('way'):
        t = {q.get('k'): q.get('v') for q in w.iter('tag')}
        if t.get('waterway') not in ('stream', 'ditch', 'drain', 'river'):
            continue
        P = [N[n.get('ref')] for n in w.iter('nd') if n.get('ref') in N]
        if len(P) < 2:
            continue
        info = [near(p) for p in P]
        if min(i[0] for i in info) > R:
            continue
        tun = bool(t.get('tunnel')) or int(t.get('layer', 0)) < 0
        print('# w%s %s%s%s: %d točk, od osi %.0f–%.0f m' % (w.get('id'), t.get('waterway'), ' ' + t['name'] if t.get('name') else '', ' (cev)' if tun else '',
              len(P), min(i[0] for i in info), max(i[0] for i in info)), file=sys.stderr)
        if tun:
            continue
        run = []
        for p in dense(P) + [None]:
            if p is not None and near(p)[0] <= R:
                run.append(p)
                continue
            if len(run) > 1:
                S = simplify(run)
                a, b = near(S[0]), near(S[-1])
                print('#   kos: %.0f m %s %.0f m od osi … %.0f m %s %.0f m od osi' % (a[1], 'D' if a[2] > 0 else 'L', a[0], b[1], 'D' if b[2] > 0 else 'L', b[0]), file=sys.stderr)
                out.append((w.get('id'), S))
            run = []
    print('  const POTOKI = [' + ', '.join('[' + ', '.join('%g, %g' % (round(x, 1), round(z, 1)) for x, z in S) + ']' for _, S in out) + '];   // ' + ', '.join('w' + i for i, _ in out))


if __name__ == '__main__':
    main()
