#!/usr/bin/env python3
"""Nürburg: the walls, hedges and fences beyond the barriers from OpenStreetMap (barrier=wall, hedge, fence), as `meje` of js/tracks/nring.js.

  node tools/cesta/crte.js nring > crte.json
  python3 -I tools/cesta/osm.py crte.json nring <raw-dir>          (the tiles round the track)
  python3 -I tools/cesta/nring-meje.py crte.json <raw-dir>         (prints the line `meje: [...]`)

Each way is moved by the local median offset between the game's line and the OSM raceway (+-120 m along, at most 25 m), so it lies
where it lies against the track. Left out: the T13 wall and the bridge parapets (layer=1: the game draws both), the fences along
Döttinger Höhe (the game's farm fence), barrier=yes (unknown kind), ways farther than 60 m. The game (js/world-nring.js) draws only
what is beyond the barrier and its catch fence. [kind, height, x, z, x, z, ...]: kind 0 a hedge, 1 a wall, 2 a fence.

Data: (c) OpenStreetMap contributors, ODbL 1.0 (api.openstreetmap.org/api/0.6/map). Names are never read."""
import sys, os, glob, json, xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import osm

SKIP = {367658600}                      # the T13 wall (drawn by the game: the start straight)
DOTT = (17930, 19560)                   # Döttinger Höhe, metres after the line: the game's farm fence
KIND = {'hedge': 0, 'wall': 1, 'fence': 2}
HDEF = {0: 1.4, 1: 1.6, 2: 2.0}

def main():
    crte, raw = sys.argv[1], sys.argv[2]
    C = json.load(open(crte))['nring']; g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0))
    nodes, ways = {}, []
    for p in sorted(glob.glob(os.path.join(raw, '*.osm'))):
        for _, el in ET.iterparse(p, events=('end',)):
            if el.tag == 'node': nodes[int(el.get('id'))] = (float(el.get('lat')), float(el.get('lon'))); el.clear()
            elif el.tag == 'way':
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if 'barrier' in t or t.get('highway') == 'raceway': ways.append((int(el.get('id')), [int(c.get('ref')) for c in el if c.tag == 'nd'], t))
                el.clear()
            elif el.tag == 'relation': el.clear()
    ways = sorted({w[0]: w for w in ways}.values())
    def xz(refs):
        ll = np.array([nodes[r] for r in refs if r in nodes]); x, z = geo.to_xz(ll[:, 0], ll[:, 1]); return np.column_stack([x, z])
    P = np.column_stack([C['px'], C['pz']]); N = len(P); ds = C['ds']; kd = cKDTree(P)
    Q = []
    for wid, refs, t in ways:
        if t.get('highway') == 'raceway' and len(refs) > 1: Q += osm.dense([tuple(p) for p in xz(refs)])
    Q = np.asarray(Q); d, j = cKDTree(Q).query(P); off = P - Q[j]; off[d > 30] = np.nan
    sh = np.zeros_like(P)
    for i in range(N):
        o = off[np.arange(i - 60, i + 61) % N]; o = o[~np.isnan(o[:, 0])]
        sh[i] = np.median(o, axis=0) if len(o) > 10 else 0
    L = np.hypot(sh[:, 0], sh[:, 1]); sh *= np.minimum(1, 25 / np.maximum(L, 1e-9))[:, None]
    out, n, m = [], {0: 0, 1: 0, 2: 0}, {0: 0.0, 1: 0.0, 2: 0.0}
    for wid, refs, t in ways:
        k = KIND.get(t.get('barrier'))
        if k is None or wid in SKIP or t.get('layer') not in (None, '0'): continue
        X = xz(refs)
        if len(X) < 2: continue
        _, i0 = kd.query(X); X = X + sh[i0]
        dd, ii = kd.query(X)
        if dd.min() > 60: continue
        s = (ii * ds - C['start']) % (N * ds)
        if k == 2 and np.all((s > DOTT[0]) & (s < DOTT[1])): continue
        try: h = float(t.get('height', '').replace('m', '').strip())
        except ValueError: h = HDEF[k]
        out.append([k, round(min(max(h, 0.8), 4.0), 1)] + [round(float(v), 1) for p in X for v in p])
        n[k] += 1; m[k] += float(np.hypot(*np.diff(X, axis=0).T).sum())
    print('meje: ' + json.dumps(out, separators=(',', ':')) + ',')
    print('# hedges %d (%.0f m), walls %d (%.0f m), fences %d (%.0f m)' % (n[0], m[0], n[1], m[1], n[2], m[2]), file=sys.stderr)

if __name__ == '__main__': main()
