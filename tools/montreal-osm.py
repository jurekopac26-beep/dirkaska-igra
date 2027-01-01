#!/usr/bin/env python3
"""Montréal: predmeti ob progi iz neposrednega izvoza OpenStreetMap (ODbL 1.0) v js/data/montreal.js.

  python3 -I tools/montreal-osm.py <izvoz1.osm> [<izvoz2.osm> ...]

Zapiše: trees (posamezna drevesa), fur.bench/picnic_table/gate/lift_gate/bus_stop/bicycle_parking/bicycle_rental [x, z, smer k poti
ali vzdolž nje] in lines [vrsta, [točke]] (ograje, žive meje, verige). Vse v 400 m od sredinske črte. Zidov in betonskih ograj ob progi ne
prenaša (te so v def.walls), ograj mostov in njihovih klančin tudi ne. Okvir igre: x = X0 + dolžina * KX, z = Z0 - širina * KY, določen iz 331 parov istih točk (srednji odmik 0,26 m).
"""
import json, math, os, re, sys
import xml.etree.ElementTree as ET

LAT0, LON0, KX, KY, X0, Z0 = 45.50178, -73.52325, 78022.74, 110949.81, -1.04, 4.80
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAT = os.path.join(ROOT, 'js', 'data', 'montreal.js')
R_DREVO, R_PREDMET, R_CRTA = 400, 400, 130


def main(files):
    nodes, ways = {}, {}
    for f in files:
        r = ET.parse(f).getroot()
        tags = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}
        for n in r.iter('node'):
            nodes[n.get('id')] = (X0 + (float(n.get('lon')) - LON0) * KX, Z0 - (float(n.get('lat')) - LAT0) * KY, tags(n))
        for w in r.iter('way'):
            ways[w.get('id')] = ([q.get('ref') for q in w.findall('nd')], tags(w))
    src = open(DAT, encoding='utf-8').read()
    a = src.index('var MTL_DATA = ') + len('var MTL_DATA = ')
    b = src.rindex('}') + 1
    D = json.loads(src[a:b])
    line = lambda w: [nodes[q][:2] for q in ways[w][0] if q in nodes]
    race = [line(w) for w in ways if ways[w][1].get('highway') == 'raceway']
    paths = [line(w) for w in ways if ways[w][1].get('highway') and ways[w][1]['highway'] != 'raceway']

    def nearest(x, z, lines):   # (distance, foot x, foot z, the line's direction)
        best = (1e9, 0, 0, 0)
        for p in lines:
            for (ax, az), (bx, bz) in zip(p, p[1:]):
                vx, vz = bx - ax, bz - az
                t = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz or 1e-9)))
                fx, fz = ax + vx * t, az + vz * t
                d = math.hypot(fx - x, fz - z)
                if d < best[0]:
                    best = (d, fx, fz, math.atan2(vz, vx))
        return best

    def add(old, new, r=1.5):   # the points already in the data stay where they are
        return old + [p for p in new if all(math.hypot(p[0] - o[0], p[1] - o[1]) > r for o in old)]

    pick = lambda k, v, R: [[round(x, 1), round(z, 1)] for x, z, t in nodes.values() if t.get(k) == v and nearest(x, z, race)[0] < R]
    # the trees: the extract's (0.1 m), then the data's own beyond it; one within a road's width (its half width is by class) goes to its edge
    def off(p):
        for cl, hw, lvl, pts in D['roads']:
            if lvl or hw < 2:
                continue
            d, fx, fz, al = nearest(p[0], p[1], [pts])
            if 0 < d < hw + 0.65:
                k = (hw + 0.7) / d
                p = [round(fx + (p[0] - fx) * k, 1), round(fz + (p[1] - fz) * k, 1)]
        return p

    raw = pick('natural', 'tree', R_DREVO)
    T = [off(p) for p in raw]
    own = add(raw + T, D['trees'])[2 * len(raw):]   # (compared with both the mapped and the moved spots: a second run changes nothing)
    T += [off(p) for p in own]
    D['trees'] = T
    up = [r[3] for r in D['roads'] if r[2] > 0]
    F = D['fur']
    for cl, k in (('bench', 'amenity'), ('picnic_table', 'leisure'), ('gate', 'barrier'), ('lift_gate', 'barrier'), ('bus_stop', 'highway'), ('bicycle_parking', 'amenity'), ('bicycle_rental', 'amenity')):
        out = []
        for x, z in (p[:2] for p in add(F.get(cl, []), pick(k, cl, R_PREDMET))):
            d, fx, fz, al = nearest(x, z, paths)
            to = math.atan2(fz - z, fx - x) if d > 0.3 else al + math.pi / 2
            out.append([x, z, round(al if cl in ('gate', 'lift_gate', 'picnic_table', 'bicycle_rental') else to, 2)])
        F[cl] = out
    L = []
    for w, (nd, t) in ways.items():
        k = t.get('barrier')
        if k not in ('fence', 'hedge', 'chain') or t.get('material') == 'concrete':
            continue
        p = line(w)
        if len(p) < 2 or min(nearest(x, z, race)[0] for x, z in p) > R_CRTA:
            continue
        if sum(nearest(x, z, up)[0] for x, z in p) / len(p) < 6:   # a bridge's or its ramp's own railing: not on the ground
            continue
        L.append(['railing' if t.get('fence_type') in ('railing', 'metal') else k, [[round(x, 1), round(z, 1)] for x, z in p]])
    D['lines'] = L
    js = json.dumps(D, separators=(',', ':'), ensure_ascii=False)
    open(DAT, 'w', encoding='utf-8').write(src[:a] + js + src[b:])
    print('drevesa', len(D['trees']), {k: len(v) for k, v in F.items()}, 'črte', [(q[0], len(q[1])) for q in L])


if __name__ == '__main__':
    main(sys.argv[1:])
