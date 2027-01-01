#!/usr/bin/env python3
"""Livorno, Italija: okolica ob cesti po OpenStreetMap, v js/world-livorno-okolica.js.

Bere samo tools/livorno/livorno.json (izhod tools/proga-podatki.py; metri, x vzhod, z jug, izhodišče štartna črta) in zapiše blok podatkov
med oznaki »// ---- DATA (tools/livorno/okolica.py)« in »// ---- END DATA«:
  OBRIS  [indeks v LV_DATA.bld, x0, z0, x1, z1, ...]: pravi obris stavb, ki niso pravokotnik (OSM building)
  POTI   [razred, širina, x0, z0, ...]: pešpoti, pločniki, stopnice, kolesarske poti, kolovozi in trgi (OSM highway=path/footway/steps/
         cycleway/track/pedestrian; brez mostov in predorov). Razredi: 0 zemlja, 1 drobljenec, 2 asfalt ali beton, 3 tlakovci, 4 stopnice
  POTOKI [x0, z0, ...]: potoki na površju (OSM waterway, brez prepustov)
  OBALA  [0 plaža | 1 skala | 2 kamnolom, x0, z0, ...]: ploskve (OSM natural=beach/bare_rock/rock, landuse=quarry)
  GROB   [x0, z0, ...]: pokopališči (OSM landuse=cemetery)
  BRV    [x0, z0, ...]: brv za pešce nad progo pri gradu na Romitu (OSM highway=footway, bridge=yes)
Imen ne prepiše. Zagon: python3 -I tools/livorno/okolica.py
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'js', 'world-livorno-okolica.js')
J = json.load(open(os.path.join(HERE, 'livorno.json')))
WIDE = {'path': 1.2, 'footway': 1.8, 'steps': 1.8, 'cycleway': 2.4, 'track': 2.6, 'pedestrian': 4.0}
EARTH = {'ground', 'dirt', 'earth', 'mud', 'unpaved', 'grass', 'sand'}
FINE = {'fine_gravel', 'gravel', 'compacted', 'pebblestone', 'grass_paver'}
HARD = {'asphalt', 'concrete', 'paved'}

def flat(P):  # brez podvojenih zaporednih točk
    o = []
    for i in range(0, len(P) - 1, 2):
        q = (round(P[i], 1), round(P[i + 1], 1))
        if not o or o[-1] != q: o.append(q)
    return o

def cls(kind, surf):
    if kind == 'steps': return 4
    if surf in HARD: return 2
    if surf in ('paving_stones', 'sett', 'wood'): return 3
    if surf in FINE: return 1
    if surf in EARTH: return 0
    return {'path': 0, 'track': 0, 'footway': 1, 'cycleway': 2, 'pedestrian': 3}[kind]   # (brez oznake surface: po vrsti poti)

obris = []
for k, P in J['bldOutline']:
    q = flat(P)
    if q[0] == q[-1]: q.pop()
    if len(q) > 2: obris.append([k] + [v for p in q for v in p])
poti, brv = [], []
for kind, lanes, wid, bt, layer, surf, name, par, P in J['roads']:
    if kind not in WIDE: continue
    q = flat(P)
    if len(q) < 2: continue
    row = [v for p in q for v in p]
    if bt == 1 and any(abs(p[0] - 3082) < 20 and abs(p[1] - 5330) < 20 for p in q): brv.append(row)
    if bt: continue
    try: w = max(0.7, min(6.0, float(wid)))
    except (TypeError, ValueError): w = WIDE[kind]
    poti.append([cls(kind, surf), w] + row)
potoki = [[v for p in flat(P) for v in p] for kind, name, cul, P in J['water'] if not cul]
obala = [[0 if k == 'beach' else 1] + [v for p in flat(P) for v in p] for k, P in J['shore']]
grob = []
for m in J['landmarks']:
    if m[2] == 'quarry': obala.append([2] + [v for p in flat(m[5]) for v in p])
    if m[2] == 'cemetery': grob.append([v for p in flat(m[5]) for v in p])

def arr(name, rows): return '  const %s = [\n%s\n  ];\n' % (name, ',\n'.join('    ' + json.dumps(r, separators=(',', ':')) for r in rows))
block = ''.join(arr(n, r) for n, r in (('OBRIS', obris), ('POTI', poti), ('POTOKI', potoki), ('OBALA', obala), ('GROB', grob), ('BRV', brv)))
A, B = '  // ---- DATA (tools/livorno/okolica.py)\n', '  // ---- END DATA'
s = open(JS, encoding='utf-8').read()
i, j = s.index(A) + len(A), s.index(B)
open(JS, 'w', encoding='utf-8').write(s[:i] + block + s[j:])
print('obrisi', len(obris), 'poti', len(poti), 'potoki', len(potoki), 'obala', len(obala), 'grob', len(grob), 'brv', brv, len(block), 'B')
