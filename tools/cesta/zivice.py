#!/usr/bin/env python3
"""The hedges and the walls beside a track from OpenStreetMap, in the game's coordinates: the data of js/data/zivice.js for
js/world-zivice.js (docs/realizem.md, the user's choice of 4. 12. 2026 »realizem-zivice: vse«).

  node tools/cesta/crte.js <id> [<id> ...] > crte.json
  python3 -I tools/cesta/zivice.py crte.json <raw-dir> <id> [<id> ...] [--vpisi]
      downloads the map round each track's line (small boxes, kept in <raw-dir> between runs, outside the repository), lays it on the
      game's line (a similarity fit of the map's roads, as tools/cesta/izvoz.py's first step) and prints what it keeps and drops;
      --vpisi writes the rows into js/data/zivice.js (each track's own line, the others kept).

What is read: ways with barrier=hedge, barrier=wall and barrier=dry_stone_wall (their wall=, material= and height= tags); nothing else,
no names. A track whose map does not lie on its line (the fit: under 70 % of the line within 3 m of the map's roads) gets nothing.
What stays: the parts within 60 m of the centre line and not on the road (1.5 m beyond its edge; on a circuit fitted to its raceway 4 m:
the circuit's own walls and fences there are the game's barriers already), runs of 3 m and more, simplified to 0.3 m. By a circuit (fitted
to its raceway) only the hedges and the dry stone walls: its other walls are the circuit's own, the game's barriers and fences. Where a
track's own module draws OSM's hedges and walls already (OWN), only what lies beyond its band; on a track in ZA_OGRAJO only what stands
behind its barrier.

Rows: [kind, height (m), [x, z, ...]] with kind 0 a hedge, 1 a dry stone wall, 2 a wall (stone or not said), 3 a brick wall, 4 a concrete
wall; the height is OSM's height= where it is given (0.3 to 4 m), else 0 (the builder's own height for the kind).

Data: (c) OpenStreetMap contributors, ODbL 1.0 (api.openstreetmap.org/api/0.6/map)."""
import sys, os, re, json, math, time, urllib.error
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import osm, izvoz

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'js', 'data', 'zivice.js')
CELL = 0.008                                  # the boxes downloaded (degrees, both ways; on the grid, so neighbours share them)
REACH, PAD = 60.0, 150.0                      # what is kept (m from the centre line); the corridor downloaded (m)
OFF_ROAD, OFF_CIRCUIT, MIN_RUN, SIMPL = 1.5, 4.0, 3.0, 0.3
# the tracks whose own modules draw OSM's hedges and walls already: kept only beyond the band they draw (m; REACH: none kept)
OWN = {'cusco': REACH, 'harju': REACH, 'isuna': REACH, 'izoard': REACH, 'luanda': REACH, 'lusail': REACH, 'portomoniz': REACH,
       'quezaltepeque': REACH, 'rastro': REACH, 'sacalobra': REACH, 'sakhir': REACH, 'seoul': REACH, 'silkeborg': REACH, 'sosnova': REACH,
       'eljem': 30.0, 'hiva': 30.0, 'livorno': 30.0, 'mombasa': 30.0, 'portobelo': 30.0, 'chapman': 15.0}

# the tracks where only what stands behind the track's barrier is kept (m beyond it: the rail and its posts); the user's choice of 24. 12. 2026
# (Vaoala: OSM's hedges stand 6-12 m from the centre line, before the rail and with no collision; docs/proge/vaoala.md)
ZA_OGRAJO = {'vaoala': 0.8}

def kind_of(t):
    """The kind of a barrier way, or None (not a hedge nor a wall of these)."""
    b = t.get('barrier'); w = (t.get('wall') or '').lower(); m = (t.get('material') or '').lower()
    if b == 'hedge': return 0
    if b == 'dry_stone_wall' or (b == 'wall' and w == 'dry_stone'): return 1
    if b != 'wall': return None
    if w in ('noise_barrier', 'jersey_barrier', 'flood_wall', 'gabion', 'seawall'): return None   # (not a wall standing beside a road as these)
    if m in ('brick', 'bricks') or w == 'brick': return 3
    if m in ('concrete', 'reinforced_concrete', 'concrete_block') or w in ('concrete', 'concrete_block'): return 4
    return 2

def height_of(t):
    v = t.get('height'); m = re.match(r'^\s*(\d+(?:\.\d+)?)\s*(m)?\s*$', v or '')
    if not m: return 0.0
    h = float(m.group(1)); return round(h, 1) if 0.3 <= h <= 4.0 else 0.0

def boxes(geo, px, pz):
    B = set()
    for dx in (-PAD, 0, PAD):
        for dz in (-PAD, 0, PAD):
            la, lo = geo.to_ll(np.asarray(px) + dx, np.asarray(pz) + dz)
            B |= set(zip(np.floor(lo / CELL).astype(int).tolist(), np.floor(la / CELL).astype(int).tolist()))
    return [(i * CELL, j * CELL, (i + 1) * CELL, (j + 1) * CELL) for i, j in sorted(B)]

def fetch(box, raw):
    """osm.fetch with a wait when the server asks for one (HTTP 429: 20 s, doubled, five times)."""
    for k in range(6):
        try: return osm.fetch(box, raw)
        except urllib.error.HTTPError as e:
            if e.code != 429 or k == 5: raise
            time.sleep(20 * 2 ** k)

def parse(paths):
    nodes, roads, bars = {}, {}, {}
    for p in paths:
        for _, el in ET.iterparse(p, events=('end',)):
            if el.tag == 'node': nodes[int(el.get('id'))] = (float(el.get('lat')), float(el.get('lon'))); el.clear()
            elif el.tag == 'way':
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}; refs = [int(c.get('ref')) for c in el if c.tag == 'nd']
                if 'highway' in t: roads[int(el.get('id'))] = (refs, {'highway': t['highway']})
                elif kind_of(t) is not None: bars[int(el.get('id'))] = (refs, kind_of(t), height_of(t))
                el.clear()
            elif el.tag == 'relation': el.clear()
    return nodes, roads, bars

def simplify(P, eps):
    if len(P) < 3: return P
    a, b = np.asarray(P[0]), np.asarray(P[-1]); ab = b - a; L = float(np.hypot(*ab)); dmax, k = -1.0, 0
    for i in range(1, len(P) - 1):
        q = np.asarray(P[i]) - a
        d = abs(ab[0] * q[1] - ab[1] * q[0]) / L if L > 1e-9 else float(np.hypot(*q))
        if d > dmax: dmax, k = d, i
    if dmax <= eps: return [P[0], P[-1]]
    return simplify(P[:k + 1], eps)[:-1] + simplify(P[k:], eps)

def track(C, raw):
    """The rows of one track and a line of what was done."""
    g = C['geo']
    if not g: return None, 'no place on the Earth (js/geo.js, the track\'s own origin)'
    if OWN.get(C['id'], 0.0) >= REACH: return None, 'its own module draws OSM\'s hedges and walls within 60 m already: nothing kept'
    geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0)); px, pz = np.asarray(C['px']), np.asarray(C['pz'])
    paths = []
    for b in boxes(geo, px, pz): paths += fetch(b, raw)
    nodes, roads, bars = parse(paths)
    ids = list(nodes.keys()); ll = np.asarray([nodes[i] for i in ids]); x, z = geo.to_xz(ll[:, 0], ll[:, 1])
    xz0 = np.column_stack([x, z]); at = dict(zip(ids, range(len(ids))))
    G = np.column_stack([px, pz]); N, ds, op = C['N'], C['ds'], C['open']; W = np.asarray(C['w'])
    cfg = dict(izvoz.PRIVZETO, **izvoz.PROGE.get(C['id'], {}))
    best = None
    for kinds in ({'raceway'}, cfg['kinds']):          # a circuit on its own line, a road on the roads round it: the better
        Q = [p for refs, t in roads.values() if t['highway'] in kinds and len(refs) > 1 for p in osm.dense([tuple(xz0[at[r]]) for r in refs if r in at])]
        if len(Q) < 50: continue
        s, R, t = izvoz.similarity(G, np.asarray(Q)); d = cKDTree(s * np.asarray(Q) @ R.T + t).query(G)[0]
        if best is None or (d < 3).mean() > (best[4] < 3).mean(): best = (kinds, s, R, t, d)
    if best is None: return None, 'no roads of the map round the line'
    kinds, s, R, t, d = best; fitq = (d < 3).mean()
    head = 'fit to %s: scale %.4f, line within 3 m %.0f %%, median %.1f m' % ('raceway' if 'raceway' in kinds else 'roads', s, 100 * fitq, np.median(d))
    if fitq < 0.7: return None, head + ': the map does not lie on the line, nothing kept'
    XZ = s * xz0 @ R.T + t
    K = 4; Gn = G if op else np.vstack([G, G[:1]])
    D = np.concatenate([Gn[i] + (Gn[i + 1] - Gn[i]) * (np.arange(K) / K)[:, None] for i in range(len(Gn) - 1)]); tree = cKDTree(D)
    hw = np.repeat(W if op else np.append(W, W[:1]), K)[:len(D)]
    off = OFF_CIRCUIT if 'raceway' in kinds else OFF_ROAD
    bar = None
    if C['id'] in ZA_OGRAJO:   # (the barrier on each side at the dense points; the side by the line's direction: x east, z south, right = (-dz, dx))
        bl, br = (np.repeat(b if op else np.append(b, b[:1]), K)[:len(D)] + ZA_OGRAJO[C['id']] for b in map(np.asarray, C['ograja']))
        dx, dz = np.gradient(D[:, 0]), np.gradient(D[:, 1]); bar = lambda P, j: np.where((P[:, 0] - D[j, 0]) * -dz[j] + (P[:, 1] - D[j, 1]) * dx[j] > 0, br[j], bl[j])
    rows, cnt, drop = [], [0] * 5, {'far': 0, 'road': 0, 'short': 0, 'circuit': 0}
    near = OWN.get(C['id'], 0.0)
    for wid, (refs, kd, h) in sorted(bars.items()):
        if len(refs) < 2 or not all(r in at for r in refs): continue
        if 'raceway' in kinds and kd >= 2: drop['circuit'] += 1; continue
        P = osm.dense([tuple(XZ[at[r]]) for r in refs], 1.0); dd, j = tree.query(np.asarray(P))
        if dd.min() > REACH: continue
        ok = (dd <= REACH) & (dd >= np.maximum(hw[j] + off, near))
        if bar is not None: ok &= dd >= bar(np.asarray(P), j)
        runs, cur = [], []
        for p, k_, di in zip(P, ok, dd):
            if k_: cur.append(p)
            else:
                drop['road' if di < REACH else 'far'] += 1
                if cur: runs.append(cur); cur = []
        if cur: runs.append(cur)
        for r in runs:
            if len(r) < 2 or sum(math.hypot(r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]) for i in range(len(r) - 1)) < MIN_RUN: drop['short'] += 1; continue
            q = simplify([tuple(p) for p in r], SIMPL)
            rows.append([kd, h, [round(float(v), 1) for p in q for v in p]]); cnt[kd] += 1
    m = sum(sum(math.hypot(r[2][i + 2] - r[2][i], r[2][i + 3] - r[2][i + 1]) for i in range(0, len(r[2]) - 2, 2)) for r in rows)
    return rows, head + '; %d hedges, %d dry stone, %d walls, %d brick, %d concrete (%.0f m); dropped points: %d on the road (or the track\'s own band), %d short runs, %d walls by a circuit' % (*cnt, m, drop['road'], drop['short'], drop['circuit'])

def write(res):
    old = {}
    if os.path.exists(OUT):
        for line in open(OUT, encoding='utf-8'):
            mm = re.match(r"^\s{2}'?(\w+)'?: (\[.*\]),?$", line.rstrip())
            if mm: old[mm.group(1)] = mm.group(2)
    for k, rows in res.items():
        if rows: old[k] = json.dumps(rows, separators=(',', ':'))
        else: old.pop(k, None)
    body = ',\n'.join('  %s: %s' % (k, old[k]) for k in sorted(old))
    src = ('/* The hedges and the walls within 60 m of the tracks from OpenStreetMap (tools/cesta/zivice.py; js/world-zivice.js draws them).\n'
           '   Rows: [kind (0 hedge, 1 dry stone wall, 2 wall, 3 brick wall, 4 concrete wall), height (m; 0: the kind\'s own), [x, z, ...]];\n'
           '   x east and z south in the track\'s metres. Data: (c) OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«). */\n'
           '(function (root) {\n  \'use strict\';\n  root.ZIVICE = {\n' + body + '\n  };\n})(typeof window !== \'undefined\' ? window : globalThis);\n')
    open(OUT, 'w', encoding='utf-8').write(src); print('written: js/data/zivice.js (%d tracks)' % len(old))

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    CC = json.load(open(args[0])); raw = args[1]; os.makedirs(raw, exist_ok=True); res = {}
    for id_ in args[2:]:
        try: rows, msg = track(CC[id_], raw)
        except Exception as e: rows, msg = None, 'error: %s' % e
        print('%s: %s' % (id_, msg), flush=True); res[id_] = rows
    if '--vpisi' in sys.argv: write(res)

if __name__ == '__main__': main()
