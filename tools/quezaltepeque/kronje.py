"""Quezaltepeque: the crowns' height in the scrub beside the lap, for the trees among it (QZ_CHM in js/world-quezaltepeque.js).

  python3 tools/quezaltepeque/kronje.py            writes QZ_CHM into js/world-quezaltepeque.js
  python3 tools/quezaltepeque/kronje.py --preveri  only says whether it is up to date

Source: tools/quezaltepeque/chm.png, the mean height in m over cells of 10 m of the 1 m map of canopy heights by Meta and WRI (High Resolution
Canopy Height Maps, 2024, CC BY 4.0; README.md, »Zasluge«). Kept: the cells within 80 m of the axis and 30 m of OSM's heath or bare rock
(lu.png 8, 11); everything else is 0. The game's frame is the data's less the start line's place (line[52] of quezaltepeque.json).
Code: a letter of NR_A64 (js/world.js) is a height of 0-31 m, or from 32 on a run of 1-32 zeros."""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parent; R = D.parent.parent; JS = R / 'js' / 'world-quezaltepeque.js'
X0, Z0, C, K0, NEAR, ROUND = -710, -950, 10, 52, 80, 30
A64 = re.search(r"NR_A64 = '([^']{64})'", (R / 'js' / 'world.js').read_text()).group(1)
chm = np.array(Image.open(D / 'chm.png').convert('L')).astype(int); lu = np.array(Image.open(D / 'lu.png').convert('L'))
line = np.array(json.loads((D / 'quezaltepeque.json').read_text())['line'], float).reshape(-1, 2); O = line[K0]
nz, nx = chm.shape
zz, xx = np.mgrid[0:nz, 0:nx]; cx = X0 + (xx + 0.5) * C; cz = Z0 + (zz + 0.5) * C
seg = np.concatenate([line, (line + np.roll(line, -1, 0)) / 2])
near = np.array([[np.min(np.hypot(seg[:, 0] - cx[j, i], seg[:, 1] - cz[j, i])) for i in range(nx)] for j in range(nz)]) < NEAR
wild = np.isin(lu, (8, 11)); r = ROUND // C; W = np.zeros_like(wild)
for dj in range(-r, r + 1):
    for di in range(-r, r + 1):
        if di * di + dj * dj <= r * r: W |= np.roll(np.roll(wild, dj, 0), di, 1)
g = np.where(near & W, np.minimum(chm, 31), 0)
js, iz = np.nonzero(g); j0, j1, i0, i1 = js.min() - 1, js.max() + 2, iz.min() - 1, iz.max() + 2; g = g[j0:j1, i0:i1]
out, run = [], 0
def flush():
    global run
    while run: n = min(run, 32); out.append(A64[31 + n]); run -= n
for v in g.ravel():
    if v: flush(); out.append(A64[v])
    else: run += 1
flush()
code = "const QZ_CHM = { x0: %.2f, z0: %.2f, nx: %d, nz: %d, d: '%s' };" % (X0 + C * i0 - O[0], Z0 + C * j0 - O[1], g.shape[1], g.shape[0], ''.join(out))
src = JS.read_text(); m = re.search(r"const QZ_CHM = \{[^}]*\};", src)
if not m: sys.exit('js/world-quezaltepeque.js nima QZ_CHM')
if '--preveri' in sys.argv: print('QZ_CHM', 'velja' if m.group(0) == code else 'NI IZ TEH PODATKOV'); sys.exit(m.group(0) != code)
JS.write_text(src[:m.start()] + code + src[m.end():]); print('QZ_CHM', g.shape[1], 'x', g.shape[0], 'celic, znakov', len(out), ', celic s krošnjami', int((g > 0).sum()), ', >= 5 m', int((g >= 5).sum()))
