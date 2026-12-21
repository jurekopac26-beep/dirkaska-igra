#!/usr/bin/env python3
"""Biķernieki, Latvija: the fences, tree rows and power line by the circuit, from OpenStreetMap, into js/world-bikernieki-ograje.js.

Reads the same OSM extract as tools/bikernieki/poti.py (its frame, its line and its helpers: metres, origin = the start line, x east, z south)
and writes the data block between »// ---- DATA (tools/bikernieki/ograje.py)« and »// ---- END DATA«:
  FENCES  barrier=fence, the runs within 60 m of the circuit's centre line: [x0, z0, x1, z1, ...], simplified to 0.3 m
  ROWS    natural=tree_row within 166 m: [x0, z0, ...]
  POWER   the towers of the 330 kV line (way 124974566) within 600 m: [x, z, height or 0 (no height in OSM), 1 an anchor tower (line_attachment, or the type У), ...]
No names, operators or numbers are kept.

  python3 tools/bikernieki/ograje.py [map.osm]   (without the file it downloads the box itself)
"""
import json, math, os, sys
import poti as P

JS = os.path.join(P.ROOT, 'js', 'world-bikernieki-ograje.js')
LINE_WAY = '124974566'
far = lambda q: min(math.dist(q, p) for p in P.LINE[::2])   # (P.dist looks 140 m round only)

def cut(Q, reach):
    """the runs of a line within reach m of the circuit, densified to 2 m and simplified again"""
    D = []
    for (ax, az), (bx, bz) in zip(Q, Q[1:]):
        m = max(1, math.ceil(math.hypot(bx - ax, bz - az) / 2))
        for j in range(0 if not D else 1, m + 1): D.append((ax + (bx - ax) * j / m, az + (bz - az) * j / m))
    runs, run = [], []
    for q in D:
        if P.dist(*q) < reach: run.append(q)
        elif run: runs.append(run); run = []
    if run: runs.append(run)
    # (a closed line: the first and the last point the same, so the simplifier gets it in two halves)
    out = []
    for r in runs:
        if len(r) < 2: continue
        h = len(r) // 2; out.append(P.rdp(r[:h + 1], 0.3)[:-1] + P.rdp(r[h:], 0.3))
    return out
length = lambda r: sum(math.dist(a, b) for a, b in zip(r, r[1:]))
flat = lambda r: [round(v, 1) for p in r for v in p]

def main():
    r = P.load(sys.argv[1] if len(sys.argv) > 1 else None)
    N = {n.get('id'): (P.xz(float(n.get('lat')), float(n.get('lon'))), {t.get('k'): t.get('v') for t in n.iter('tag')}) for n in r.iter('node')}
    F, R, W = [], [], []
    for w in r.iter('way'):
        t = {x.get('k'): x.get('v') for x in w.iter('tag')}; ids = [nd.get('ref') for nd in w.iter('nd') if nd.get('ref') in N]; Q = [N[i][0] for i in ids]
        if len(Q) < 2: continue
        if t.get('barrier') == 'fence': F += [flat(q) for q in cut(Q, 60) if length(q) >= 3]
        elif t.get('natural') == 'tree_row' and min(far(q) for q in Q) < 166: R.append(flat(P.rdp(Q, 0.3)))
        elif w.get('id') == LINE_WAY:
            for i in ids:
                (x, z), k = N[i]
                if k.get('power') != 'tower' or far((x, z)) > 600: continue
                anchor = k.get('line_attachment') == 'anchor' or k.get('design:ref', '').startswith('У')
                W += [round(x, 1), round(z, 1), float(k.get('height', 0)), int(anchor)]
    F.sort(); R.sort(); js = lambda v: json.dumps(v, separators=(',', ':'))
    body = ''.join('  const %s = [\n%s\n  ];\n' % (k, ',\n'.join('    ' + js(l) for l in v)) for k, v in (('FENCES', F), ('ROWS', R)))
    body += '  const POWER = %s;\n' % js(W)
    src = open(JS, encoding='utf-8').read(); a, b = '  // ---- DATA (tools/bikernieki/ograje.py)\n', '  // ---- END DATA\n'
    i, j = src.index(a) + len(a), src.index(b)
    open(JS, 'w', encoding='utf-8').write(src[:i] + body + src[j:])
    pair = lambda f: list(zip(f[::2], f[1::2]))
    print('%d fence runs %d m, %d tree rows %d m, %d towers' % (len(F), sum(length(pair(f)) for f in F), len(R), sum(length(pair(f)) for f in R), len(W) // 4))

if __name__ == '__main__': main()
