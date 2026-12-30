#!/usr/bin/env python3
"""Batangas: trees by the canopy map close behind the barriers (js/world-batangas.js, BT_NEAR).

The builder scatters its trees by 16 m land-cover cells, so right behind the barrier they come out thinner than the 10 m canopy-height
map (tools/batangas/chm.png, Meta/WRI) shows. This lists one tree for every canopy cell of 5 m or more whose middle lies up to 16 m
behind a barrier and has no tree of the game within 6 m; the middle never nearer than 5 m behind the barrier (the game shifts each by up to 2 m, so no trunk nearer than 3 m).

  python3 tools/batangas/ob-ograji.py <svet.json>     -> prints BT_NEAR's numbers (x, z, canopy height in m; whole metres)

<svet.json>: the game's own lap and trees, read in the browser: {"line": [[x, z, _, barrier left, barrier right, nx, nz], ...],
"trees": [[x, z, height, ...], ...]} (every 2 m of the lap; nx, nz point to the right).
"""
import json, sys, os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
s = json.load(open(sys.argv[1])); g = json.load(open(os.path.join(D, 'batangas.json')))['grids']['chm']
chm = np.array(Image.open(os.path.join(D, 'chm.png'))).astype(float)
L = np.array([[p[0], p[1], p[3], p[4], p[5], p[6]] for p in s['line']])
T = np.array([[t[0], t[1]] for t in s['trees'] if t[2] >= 4])
out = []
for r in range(g['nz']):
    for c in range(g['nx']):
        h = chm[r, c]
        if h < 5: continue
        x = g['x0'] + (c + 0.5) * g['cell']; z = g['z0'] + (r + 0.5) * g['cell']
        i = int(((L[:, 0] - x) ** 2 + (L[:, 1] - z) ** 2).argmin()); lat = (x - L[i, 0]) * L[i, 4] + (z - L[i, 1]) * L[i, 5]
        side = 1 if lat > 0 else -1; o = abs(lat) - (L[i, 3] if side > 0 else L[i, 2])
        if o < 0 or o >= 16: continue
        if ((T[:, 0] - x) ** 2 + (T[:, 1] - z) ** 2).min() < 36: continue
        if o < 5: x += L[i, 4] * side * (5 - o); z += L[i, 5] * side * (5 - o)
        out.append((i * 2, 'D' if side > 0 else 'L', round(x), round(z), int(h)))
out.sort()
if '--odseki' in sys.argv:
    for k in range(37): print(k * 100, sum(1 for q in out if q[0] // 100 == k and q[1] == 'L'), sum(1 for q in out if q[0] // 100 == k and q[1] == 'D'))
print(len(out)); print(','.join('%d,%d,%d' % q[2:] for q in out))
