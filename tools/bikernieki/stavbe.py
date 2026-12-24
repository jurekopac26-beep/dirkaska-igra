#!/usr/bin/env python3
"""Biķernieki, Latvija: the buildings' true outlines, the small open areas and the 330 kV line by the circuit, from OpenStreetMap, and the
woods' height from the canopy raster, into js/world-bikernieki-stavbe.js (the data block between its markers).

  BLD     [kind, height, walls' height, levels, x, z, ...]: kind 0 a flat roof, 1 a barrel roof (roof:shape=round, along the longer side)
          The heights: OSM height; without it levels x 3.5 m; without both 3.2 m (assumed, as tools/bikernieki/build.py does)
  BOXES   the boxes of def.sk.bld (js/tracks/bikernieki.js) these outlines stand for: their numbers
  OPEN    the box of def.sk.bld that is an open roof (building=roof): its number
  PLAY    the playground's surface (leisure=playground, surface=rubber); SWAMP natural=wetland, wetland=swamp; CLEAR landuse=grass, a clearing
          along the road; CUTS man_made=cutline: the cuttings through the woods
  GRAVEL  area=yes, surface=gravel: the strip in the grass in front of the covered stands
  POWER   the towers of the 330 kV line within 600 m: [x, z, height or 0 (none in OSM), 1 an anchor tower, ...]
  TREEH   the woods' height, one letter per 40 m cell ('0' + m; '.' no woods): the 90th percentile of tools/bikernieki/chm.png (Meta / WRI)
          in the 60 m round it
Metres, origin = the start line, x east, z south. No names are kept.

  python3 tools/bikernieki/stavbe.py [map.osm]   (without the file it downloads the box itself, as poti.py does)
"""
import json, math, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from poti import D, LINE as LAP, ROOT, dist, load, rdp, xz
JS = os.path.join(ROOT, 'js', 'world-bikernieki-stavbe.js')

# the museum, the hall, the office at the paddock and the small ones by the straight; the two halls behind them; the covered stands' back parts
BUILD = ['627730712', '93218066', '93229448', '93230759', '964935170', '964935172', '1436268533', '1436268534', '1436750502', '1441704020', '1441704023']
PLAY, SWAMP, CLEAR, LINE, GRAVEL = '591407750', '740734019', '555968452', '124974566', '554498975'
OPEN = ['256828532']   # building=roof: an open roof, not a box (js/world-bikernieki-ograje.js draws it on posts)
CUTS = ['740734013', '740734014', '740734015']

def num(v):
    m = re.match(r'[\d.]+', v or ''); return float(m.group()) if m else 0

def inside(P, x, z):
    c = False
    for (ax, az), (bx, bz) in zip(P, P[1:] + P[:1]):
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: c = not c
    return c

def main():
    r = load(sys.argv[1] if len(sys.argv) > 1 else None)
    nd = {n.get('id'): (xz(float(n.get('lat')), float(n.get('lon'))), {t.get('k'): t.get('v') for t in n.iter('tag')}) for n in r.iter('node')}
    W = {w.get('id'): ([n.get('ref') for n in w.iter('nd') if n.get('ref') in nd], {t.get('k'): t.get('v') for t in w.iter('tag')}) for w in r.iter('way')}
    pts = lambda i: [nd[q][0] for q in W[i][0]]
    ring = lambda i, e=0.3: (lambda P: rdp(P[:len(P) // 2 + 1], e)[:-1] + rdp(P[len(P) // 2:-1] + P[:1], e)[:-1])(pts(i))
    flat = lambda P: [round(v, 1) + 0 for p in P for v in p]
    js = lambda v: json.dumps(v, separators=(', ', ': ')).replace('.0,', ',').replace('.0]', ']')
    bld, polys = [], []
    for i in BUILD:
        P, t = ring(i), W[i][1]
        if i == '93229448': P = [p for p in P if dist(*p) > 45]   # (its wing towards the straight: the game's garages stand there, PIT_BOX)
        lv = int(num(t.get('building:levels'))); h = num(t.get('height')) or (lv * 3.5 if lv > 1 else 3.2)
        arch = t.get('roof:shape') == 'round'
        bld.append([1 if arch else 0, round(h, 1), round(h - num(t.get('roof:height')), 1) if arch else round(h, 1), max(1, lv)] + flat(P)); polys.append(P)
        print(i, 'min. distance from the centre line %.1f m' % min(dist(*p) for p in P), bld[-1][:4], len(P))
    b6 = json.loads('[' + re.search(r'\bbld"?\s*:\s*\[([^\]]*)\]', open(os.path.join(ROOT, 'js', 'tracks', 'bikernieki.js'), encoding='utf-8').read()).group(1) + ']')
    boxes = [k // 6 for k in range(0, len(b6), 6) if any(inside(P, b6[k], b6[k + 1]) for P in polys)]
    roofs = [k // 6 for k in range(0, len(b6), 6) if any(inside(pts(i)[:-1], b6[k], b6[k + 1]) for i in OPEN)]
    power = []
    for q in W[LINE][0]:
        (x, z), t = nd[q]
        if t.get('power') == 'tower' and min(math.hypot(x - a, z - b) for a, b in LAP) <= 600: power += [round(x, 1), round(z, 1), num(t.get('height')), 1 if 'line_attachment' in t and t['line_attachment'] == 'anchor' or 'У' in t.get('design:ref', '') + t.get('ref:type', '') else 0]
    g = D['grids']['chm']; a = np.asarray(Image.open(os.path.join(HERE, g['file']))); st = 4; rows = []
    for i in range(0, g['nz'], st):
        s = ''
        for j in range(0, g['nx'], st):
            c = a[max(0, i - 1):i + st + 1, max(0, j - 1):j + st + 1]; c = c[c > 3]
            s += chr(48 + min(30, round(float(np.percentile(c, 90))))) if len(c) > 5 else '.'
        rows.append(s)
    for b in bld:   # the hut by the start line: its corner reached 0.2 m over the game's barrier (11 m from the middle), so it stands 0.9 m further out
        if b[4:6] == [-9.9, 32.9]: b[4::2] = [round(x - 0.8, 1) for x in b[4::2]]; b[5::2] = [round(z + 0.4, 1) for z in b[5::2]]
    body = '  const BLD = [\n' + ''.join('    %s,\n' % js(b) for b in bld) + '  ];\n  const BOXES = %s;\n  const OPEN = %s;\n' % (js(boxes), js(roofs))
    body += '  const PLAY = %s;\n  const SWAMP = %s;\n  const CLEAR = %s;\n' % (js(flat(ring(PLAY))), js(flat(ring(SWAMP, 1))), js(flat(ring(CLEAR, 1))))
    body += '  const GRAVEL = %s;\n' % js(flat(ring(GRAVEL)))
    body += '  const CUTS = %s;\n  const POWER = %s;\n' % (js([flat(pts(i)) for i in CUTS]), js(power))
    body += '  const TREEH = { x0: %d, z0: %d, cell: %d, rows: [\n' % (g['x0'], g['z0'], g['cell'] * st) + ''.join("    '%s',\n" % s for s in rows) + '  ] };\n'
    src = open(JS, encoding='utf-8').read(); A, B = '  // ---- DATA (tools/bikernieki/stavbe.py)\n', '  // ---- END DATA\n'
    i, j = src.index(A) + len(A), src.index(B)
    open(JS, 'w', encoding='utf-8').write(src[:i] + body + src[j:])
    print('boxes', boxes, 'towers', len(power) // 4)

if __name__ == '__main__': main()
