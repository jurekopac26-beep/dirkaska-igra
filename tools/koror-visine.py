#!/usr/bin/env python3
"""Koror, Palau: the road's heights (KOROR_H and alt in js/tracks/koror.js) out of the ground model in tools/koror/dem.png.

dem.png (tools/proga-podatki.py): the ground, i.e. the Copernicus DEM GLO-30 less 0.8 x the canopy height (Meta / WRI) and 0.8 x the
buildings (OSM), on 20 m cells in the frame of tools/koror/koror.json (lat0, lon0; x east, z south). The raw GLO-30 is a surface model:
on the wooded hill it reads the tree tops, by the lagoon the water. tools/proga/proga.py (profile()) clipped the grade without bringing
the road back to the model, so on the hill the road rose 3-9 m above even the tree tops, and the bridge (the model's land under its ends,
max'ed with an arch) came out as a W.

Here: the ground sampled along def.points (the median of five samples across the road, -6..6 m); the sea and the low causeway bridges
at least 2.5 m up (visine.najnizje, as before); the long bridge (def.bridges) one even deck between the ground's heights at its two
ends with a gentle arch up to 11 m at its middle (visine.mostovi, as before); a running median (35 m) and a Gaussian (15 m), the grade
clipped to 12 % forward and back without leaving the model (as profile_model()), then smoothed 6 m. The same 913 heights (decimetres
above the road's zero, def.dem.base: the terrain, the sea and the far view are measured from it), evenly spaced along the whole line, as js/tracks/koror.js has them.

  python3 -I tools/koror-visine.py            prints the profile against the old one
  python3 -I tools/koror-visine.py --zapisi   writes KOROR_H and alt into js/tracks/koror.js
(tools/proga/proga.py koror --zapisi would write the old profile back.)
"""
import json, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.ndimage import gaussian_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, 'proga'))
from lib import Geo   # noqa: E402

JS = os.path.join(HERE, '..', 'js', 'tracks', 'koror.js')
START = (7.36395, 134.50815)   # (tools/proga/proge.json, koror.start: the game's origin is the line's point nearest it)
LOW, TOP, GRADE = 2.5, 11.0, 0.12


def main():
    src = open(JS, encoding='utf-8').read()
    H0 = np.array(json.loads(re.search(r'KOROR_H = (\[[^\]]*\])', src).group(1)), float) / 10
    pts = np.array(json.loads(re.search(r'\n    points: (\[\[.*?\]\]),\n', src).group(1)), float)
    br = json.loads(re.search(r'\n    bridges: (\[\[.*?\]\]),', src).group(1))
    fin = json.loads(re.search(r'\n    finish: (\[[^\]]*\]),', src).group(1))
    x, z = pts[:, 0], pts[:, 1]
    s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(z)))])
    i0 = int(np.argmin(np.hypot(x, z))); i1 = int(np.argmin(np.hypot(x - fin[0], z - fin[1]))); s0 = s[i0]

    K = json.load(open(os.path.join(HERE, 'koror', 'koror.json'), encoding='utf-8'))
    GK, G = Geo(K['lat0'], K['lon0']), Geo(*START)
    # the origin: koror.json's line (the same OSM road) brought into the game's frame; the median offset to def.points is the start's
    lx, lz = np.array(K['line'], float).reshape(-1, 2).T   # (x, z, x, z, ...)
    gx, gz = G.to_xz(*GK.to_ll(lx, lz))
    d2 = (gx[:, None] - x[None, :]) ** 2 + (gz[:, None] - z[None, :]) ** 2; j = d2.argmin(1); near = d2.min(1) < 30 ** 2
    dx, dz = np.median(gx[near] - x[j[near]]), np.median(gz[near] - z[j[near]])
    G = Geo(*G.to_ll(-dx, -dz))

    meta = K['grids']['dem']; D = np.array(Image.open(os.path.join(HERE, 'koror', meta['file']))).astype(float) / 10 - 100
    def ground(px, pz):
        kx, kz = GK.to_xz(*G.to_ll(px, pz))
        return ndimage.map_coordinates(D, [(kz - meta['z0']) / meta['cell'], (kx - meta['x0']) / meta['cell']], order=1, mode='nearest')
    tx, tz = np.gradient(x), np.gradient(z); n = np.hypot(tx, tz); nx, nz = -tz / n, tx / n
    h = np.median([ground(x + nx * o, z + nz * o) for o in (-6, -3, 0, 3, 6)], 0)

    # the sea and the causeways; the long bridge one even deck
    h = np.maximum(h, LOW); step = s[1] - s[0]
    for a, b in br:
        ia, ib = np.searchsorted(s, s0 + a), np.searchsorted(s, s0 + b)
        ha, hb = np.median(h[max(0, ia - 4):ia + 1]), np.median(h[ib:ib + 5])
        u = (s[ia:ib] - s[ia]) / (s[ib] - s[ia]); lin = ha + (hb - ha) * u
        h[ia:ib] = lin + max(0.0, TOP - (ha + hb) / 2) * (1 - (2 * u - 1) ** 2)
    out = gaussian_filter1d(ndimage.median_filter(h, size=max(3, int(35 / step) | 1), mode='nearest'), 15 / step, mode='nearest')
    c = GRADE * np.diff(s, prepend=s[0] - step)
    for _ in range(3):
        for i in range(1, len(out)): out[i] = min(max(out[i], out[i - 1] - c[i]), out[i - 1] + c[i])
        for i in range(len(out) - 2, -1, -1): out[i] = min(max(out[i], out[i + 1] - c[i + 1]), out[i + 1] + c[i + 1])
    out = gaussian_filter1d(out, 6 / step, mode='nearest')

    # (the road's zero stays def.dem.base, the start line's old height above the sea: the terrain, the sea and the far view hang on it)
    base = float(re.search(r'"base":([0-9.]+)', src).group(1)); alt = [int(round(out[i0])), int(round(out[i1]))]
    fr = np.linspace(0, s[-1], len(H0)); HE = np.round((np.interp(fr, s, out) - base) * 10).astype(int).tolist()
    g = np.gradient(out, s)
    old = np.interp(s, fr, H0) + base
    print('origin moved %.1f, %.1f m; heights %d -> %d m, steepest %.1f %%, off the ground by %.1f m on average (before %.1f)' % (
        -dx, -dz, alt[0], alt[1], np.abs(g[i0:i1]).max() * 100, np.mean(np.abs(out - h)), np.mean(np.abs(old - h))))
    if '--zapisi' in sys.argv:
        src = re.sub(r'KOROR_H = \[[^\]]*\]', 'KOROR_H = ' + json.dumps(HE, separators=(',', ':')), src, count=1)
        src = re.sub(r'\n    alt: \[[^\]]*\],', '\n    alt: [%d,%d],' % tuple(alt), src, count=1)
        open(JS, 'w', encoding='utf-8').write(src)
        print('written', len(HE), 'heights')
    else:
        for i in range(0, len(s), 10):
            print('%6.0f  ground %5.1f  new %5.1f  old %5.1f' % (s[i] - s0, h[i], out[i], old[i]))


main()
