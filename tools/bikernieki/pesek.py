#!/usr/bin/env python3
"""Biķernieki, Latvija: the sand traps beside the circuit by their outlines in OpenStreetMap, into js/tracks/bikernieki.js (def.sand, the
line between its markers; Core: Track._buildSand, the cars drive on gravel there, js/world-rbring.js draws the same figures).

  SAND   the traps: OSM natural=shingle, shingle=man_made (one of them landuse=shingle; one a multipolygon of four ways, joined into a ring),
         those that reach inside the circuit's barriers. Their numbers below; nothing is drawn without an outline.
  sand   [[from, to (m after the start line), side (-1 left, 1 right), [x, z, ...]], ...]: an outline in 0.1 m, the range along the lap it
         lies beside (6 m more at each end)
Metres, origin = the start line, x east, z south. No names are kept. Data: © OpenStreetMap contributors, ODbL 1.0.

  python3 tools/bikernieki/pesek.py [map.osm]   (without the file it downloads the box itself, as poti.py does)
"""
import json, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from poti import LINE, ROOT, load, rdp, xz
JS = os.path.join(ROOT, 'js', 'tracks', 'bikernieki.js')

# by the lap: the right kink and the hairpin (2), the right before the lake, the west corner (the multipolygon), the north corner, the left
# over the top, the right before the straight
SAND = [['551272254'], ['551272252'], ['554498971'], ['974149442', '974149441', '554498972', '974149440'], ['554498973'], ['555716675'], ['554498976']]

SEG = [math.hypot(LINE[(i + 1) % len(LINE)][0] - p[0], LINE[(i + 1) % len(LINE)][1] - p[1]) for i, p in enumerate(LINE)]
CUM = [0]
for v in SEG[:-1]: CUM.append(CUM[-1] + v)

def sd(x, z):   # metres after the start line and to the right of the travel direction
    i = min(range(len(LINE)), key=lambda k: (LINE[k][0] - x) ** 2 + (LINE[k][1] - z) ** 2); j = (i + 1) % len(LINE)
    tx, tz = LINE[j][0] - LINE[i][0], LINE[j][1] - LINE[i][1]
    return CUM[i], ((x - LINE[i][0]) * -tz + (z - LINE[i][1]) * tx) / math.hypot(tx, tz)

def join(parts):   # ways end to end into one ring
    R = list(parts[0]); rest = [list(p) for p in parts[1:]]
    while rest:
        for k, p in enumerate(rest):
            if p[0] == R[-1]: R += p[1:]; break
            if p[-1] == R[-1]: R += p[::-1][1:]; break
        else: raise SystemExit('the ways do not meet')
        rest.pop(k)
    return R

def main():
    r = load(sys.argv[1] if len(sys.argv) > 1 else None)
    nd = {n.get('id'): xz(float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
    W = {w.get('id'): [n.get('ref') for n in w.iter('nd')] for w in r.iter('way')}
    rows = []
    for ids in SAND:
        ring = join([W[i] for i in ids])
        if ring[0] != ring[-1]: raise SystemExit('%s: not closed' % ids[0])
        P = [nd[q] for q in ring[:-1]]; h = len(P) // 2
        P = rdp(P[:h + 1], 0.15)[:-1] + rdp(P[h:] + P[:1], 0.15)[:-1]
        S = [sd(x, z) for x, z in P]; s0, s1 = min(s for s, _ in S), max(s for s, _ in S); side = 1 if sum(d for _, d in S) > 0 else -1
        rows.append([int(math.floor(s0)) - 6, int(math.ceil(s1)) + 6, side, [round(v, 1) + 0 for p in P for v in p]])
        print(ids[0], 'from %d to %d m, side %d, %d points, %.1f .. %.1f m from the centre line' % (rows[-1][0], rows[-1][1], side, len(P), min(abs(d) for _, d in S), max(abs(d) for _, d in S)))
    txt = json.dumps(rows, separators=(',', ':')).replace('.0,', ',').replace('.0]', ']')
    src = open(JS, encoding='utf-8').read()
    new, n = re.subn(r'(// pesek\.py >>>\n)[^\n]*(\n\s*// <<< pesek\.py)', lambda m: m.group(1) + '    sand: ' + txt + ',' + m.group(2), src)
    if n != 1: raise SystemExit('the markers (// pesek.py >>> ... // <<< pesek.py) are not in ' + JS)
    open(JS, 'w', encoding='utf-8').write(new); print('wrote', JS, len(rows), 'traps')

if __name__ == '__main__':
    main()
