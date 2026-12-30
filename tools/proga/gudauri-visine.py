"""Gudauri, the third phase (card 311, 23. 12. 2026): the road's heights at the top follow the public height model.

tools/proga/proga.py made GUDAURI_H monotone up to the top (np.maximum.accumulate): the road stayed flat at its highest point (2213 m)
from ~4640 m to the finish, while Copernicus DEM GLO-30 falls there (~2207 m at the finish line, 4771 m). This tool removes only that
step's effect: new = old + (smooth(median(model*)) - smooth(monotone(median(model)))), the same running median (51 m) and Gaussian (40 m)
as proga.py; before 4200 m the difference stays under 0.05 m and the heights are kept as they are (decimetres).
model*: between 4799 m and 4923 m after the start (past the finish, where the road rounds a nose above a gully before the gallery and the
30 m model shows the gully, up to ~76 m below the road) the model is replaced by a straight line between its two ends: an ESTIMATE.
Source: Copernicus DEM GLO-30 (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the
European Union and ESA (README.md, Zasluge). Never Google.

  python3 -I tools/proga/gudauri-visine.py            the table before and after (nothing is written)
  python3 -I tools/proga/gudauri-visine.py --vpisi    writes GUDAURI_H and alt into js/tracks/gudauri.js (once: refuses when alt is not [1953,2213])
"""
import re, sys, json, os
import numpy as np
from scipy import ndimage
from scipy.ndimage import gaussian_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import proga
from lib import Geo, CopDEM

JS = os.path.join(HERE, '..', '..', 'js', 'tracks', 'gudauri.js'); BASE = 1953; GULLY = (4799, 4923)
src = open(JS).read()
if '    alt: [1953,2213],' not in src: sys.exit('gudauri-visine: alt is not [1953,2213]: the heights are already written')
mH = re.search(r'const GUDAURI_H = (\[.*?\]);', src); H = np.array(json.loads(mH.group(1)), float) / 10
P = np.array(json.loads(re.search(r'\n    points: (\[\[.*?\]\]),', src).group(1)))
x, z, s = proga.resample(P[:, 0], P[:, 1], 1.0); i0 = int(np.argmin(np.hypot(x, z))); d = s - s[i0]
C = proga.CFG['gudauri']; G = Geo(C['start'][0], C['start'][1]) if 'start' in C else Geo(42.45935, 44.48487); la, lo = G.to_ll(x, z)
h = CopDEM(la.min() - .06, lo.min() - .08, la.max() + .06, lo.max() + .08).sample(la, lo)
old = np.interp(s / s[-1], np.linspace(0, 1, len(H)), H)
sm0 = gaussian_filter1d(np.maximum.accumulate(ndimage.median_filter(h, size=51, mode='nearest')), 40, mode='nearest')
hp = h.copy(); a = int(np.argmin(abs(d - GULLY[0]))); b = int(np.argmin(abs(d - GULLY[1]))); hp[a:b + 1] = np.linspace(h[a], h[b], b - a + 1)
sm1 = gaussian_filter1d(ndimage.median_filter(hp, size=51, mode='nearest'), 40, mode='nearest')
dl = sm1 - sm0; new = old + dl
g0 = np.gradient(old, d) * 100; g1 = np.gradient(new, d) * 100; race = (d > 0) & (d < 4771)
print('    m  before   after  change   model | grade before, after (%)')
for t in list(range(0, 4200, 600)) + list(range(4200, 4961, 20)) + [4771]:
    i = int(np.argmin(abs(d - t))); print('%5d  %6.1f  %6.1f  %+5.1f  %6.1f | %5.1f %5.1f' % (t, old[i] + BASE, new[i] + BASE, dl[i], h[i], g0[i], g1[i]))
print('change before 4200 m: at most %.2f m; grade in the race: before %.1f … %.1f %%, after %.1f … %.1f %%' % (np.abs(dl[d < 4200]).max(), g0[race].min(), g0[race].max(), g1[race].min(), g1[race].max()))
for nm, m in (('the race', race), ('4250-4771 m', race & (d > 4250))): print('mean |road - model| %s: before %.2f m, after %.2f m' % (nm, np.abs(old + BASE - h)[m].mean(), np.abs(new + BASE - h)[m].mean()))
Hn = (np.round(H * 10) + np.round(np.interp(np.linspace(0, 1, len(H)), s / s[-1], dl) * 10)).astype(int)
fin = BASE + float(np.interp(4771, d, new)); print('finish line: %.1f m (before %.1f); the highest point %.1f m at %d m' % (fin, BASE + float(np.interp(4771, d, old)), BASE + new[race].max(), d[race][new[race].argmax()]))
if '--vpisi' in sys.argv:
    src = src[:mH.start(1)] + '[' + ','.join(map(str, Hn)) + ']' + src[mH.end(1):]
    open(JS, 'w').write(src.replace('    alt: [1953,2213],', '    alt: [1953,%d],' % round(fin))); print('written:', os.path.normpath(JS))
