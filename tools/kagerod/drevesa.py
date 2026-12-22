#!/usr/bin/env python3
"""Kågeröd: the trees round the circuit one by one, where they stand and as tall as they are, from the 1 m canopy height map.

  python3 -I tools/kagerod/drevesa.py [cache.npy]   ->  tools/kagerod/drevesa.json (then tools/kagerod/build.py: sk.tree)

The canopy: Meta and World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0; README.md, »Zasluge«), its tile
  https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/120032232.tif   (EPSG:3857, about 0.67 m cells here)
read in the box lon 13.095-13.135, lat 55.978-55.996 (cache.npy: that window as read, so a second run needs no download).
Resampled onto the game's frame (tools/kagerod/kagerod.json: metres from the start line, x east, z south, WGS84 radii as
tools/proga-podatki.py) in 1 m cells, eased (a Gaussian of 1 m), then the trees found as its local maxima: each the highest point within
a window that grows with the height (a crown of a tall beech is wider: 5 m under 10 m, 7 m to 18 m, 9 m above), at least 4 m tall; its
crown the cells round it (a watershed on the canopy over 2 m, and over 45 % of its height) as a circle of the same area. Within 300 m
of the road (the builder's trees go out to 260 m). Each tree [x, z, height, crown radius] to 0.1 m.
What it cannot tell: the species (the map has only the heights): js/world-kagerod.js keeps its own rule (beech, blocks of spruce, birch).
In dense woods the map merges crowns, so fewer tops are found than stand; this script fills the closed canopy (height > 4 m) between them, 6.2 m apart near the road and 8.8 m further out, at the map's height there.
"""
import json, math, os, sys
import numpy as np
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'kagerod.json')))
LAT0, LON0 = J['lat0'], J['lon0']
LINE = np.asarray(J['line'], float).reshape(-1, 2)
URL = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/120032232.tif'
BOX = (13.095, 55.978, 13.135, 55.996)   # lon0, lat0, lon1, lat1
X0, X1, Z0, Z1 = -620, 700, -590, 520   # the frame's window (the road's box and 300 m round it)
NEAR = 300.0


def read_chm(cache):
    if cache and os.path.exists(cache):
        d = np.load(cache, allow_pickle=True).item(); return d['a'], d['T']
    import rasterio
    from rasterio.windows import from_bounds
    from rasterio.warp import transform_bounds
    with rasterio.open('/vsicurl/' + URL) as src:
        b = transform_bounds('EPSG:4326', src.crs, *BOX)
        w = from_bounds(*b, transform=src.transform).round_offsets().round_lengths()
        a = src.read(1, window=w); T = tuple(src.window_transform(w))[:6]
    a = np.where((a > 60) | ~np.isfinite(a), 0, a).astype(np.float32)
    if cache: np.save(cache, {'a': a, 'T': T})
    return a, T


def to_frame(a, T):   # the map (web mercator) onto the game's frame, 1 m cells
    sl = math.sin(math.radians(LAT0)); e2 = 0.00669437999014
    M = 6378137 * (1 - e2) / (1 - e2 * sl * sl) ** 1.5; N = 6378137 / math.sqrt(1 - e2 * sl * sl)
    X, Z = np.meshgrid(np.arange(X0, X1) + 0.5, np.arange(Z0, Z1) + 0.5)
    lon = LON0 + np.degrees(X / (N * math.cos(math.radians(LAT0)))); lat = LAT0 - np.degrees(Z / M)
    R = 6378137.0; mx = np.radians(lon) * R; my = R * np.log(np.tan(math.pi / 4 + np.radians(lat) / 2))
    col = (mx - T[2]) / T[0] - 0.5; row = (my - T[5]) / T[4] - 0.5
    return ndimage.map_coordinates(a, [row, col], order=1, mode='constant', cval=0.0).astype(np.float32)


def road_dist():   # each cell's distance from the road's centre line (a distance transform of the line, rasterised)
    m = np.ones((Z1 - Z0, X1 - X0), bool)
    for (ax, az), (bx, bz) in zip(LINE[:-1], LINE[1:]):
        n = int(math.hypot(bx - ax, bz - az) * 2) + 1
        for t in np.linspace(0, 1, n): m[int(az + (bz - az) * t - Z0), int(ax + (bx - ax) * t - X0)] = False
    return ndimage.distance_transform_edt(m)


def crown(c, i, j, h):   # a crown's radius: the mean, over 8 directions, of the distance out to where the canopy is under half the tree's height
    d = []
    for a in range(8):
        dx, dz = math.cos(a * math.pi / 4), math.sin(a * math.pi / 4); r = 1
        while r < 12 and 0 <= i + dz * r < c.shape[0] - 1 and 0 <= j + dx * r < c.shape[1] - 1 and c[int(round(i + dz * r)), int(round(j + dx * r))] > 0.5 * h: r += 1
        d.append(r)
    return float(np.mean(d))


def main():
    a, T = read_chm(sys.argv[1] if len(sys.argv) > 1 else None)
    c = ndimage.gaussian_filter(to_frame(a, T), 1.0); rd = road_dist()
    # 1. the crowns' tops: the local maxima (the lone trees, the rows, the edges' and the groups' tallest), each where it is
    peak = np.zeros(c.shape, bool)
    for lo, hi, w in ((4, 10, 5), (10, 18, 7), (18, 99, 9)):
        peak |= (c >= lo) & (c < hi) & (c == ndimage.maximum_filter(c, size=w))
    peak &= rd < NEAR
    lab, n = ndimage.label(peak)   # (a flat top: one tree in its middle)
    P = np.round(np.array(ndimage.center_of_mass(peak, lab, range(1, n + 1)))).astype(int)
    # 2. the rest of the trees under the canopy (over 4 m), which the map merges into one: as close as the shared builder's woods (a tree
    # in 6.2 m within 70 m of the road, in 8.8 m farther out), each as tall as the canopy's top within 2 m of it; candidates every 2 m
    # (jittered, a fixed seed), the peaks first
    top = ndimage.maximum_filter(c, size=5)
    rs = np.random.default_rng(5711); cand = []
    for i in range(1, c.shape[0] - 1, 2):
        for j in range(1, c.shape[1] - 1, 2):
            ii, jj = i + rs.integers(-1, 2), j + rs.integers(-1, 2)
            if c[ii, jj] > 4 and rd[ii, jj] < NEAR: cand.append((ii, jj))
    rs.shuffle(cand)
    CELL = 9; grid = {}; out = []; npk = 0
    def free(i, j, s):
        for a in range(i // CELL - 1, i // CELL + 2):
            for b in range(j // CELL - 1, j // CELL + 2):
                for (pi, pj) in grid.get((a, b), ()):
                    if (pi - i) ** 2 + (pj - j) ** 2 < s * s: return False
        return True
    for k, (i, j) in enumerate([tuple(p) for p in P] + cand):
        pk = k < n; s = 6.2 if rd[i, j] < 70 else 8.8
        if not free(i, j, s * (0.6 if pk else 1)): continue
        grid.setdefault((i // CELL, j // CELL), []).append((i, j))
        h = float(c[i, j] if pk else top[i, j]); r = crown(c, i, j, h) if pk else s * 0.6
        out += [round(j + X0 + 0.5, 1), round(i + Z0 + 0.5, 1), round(h, 1), round(min(r, 0.55 * h), 1)]; npk += pk
    json.dump({'about': __doc__.split('\n')[0], 'src': URL, 'trees': out}, open(os.path.join(HERE, 'drevesa.json'), 'w'), separators=(',', ':'))
    H = np.array(out[2::4]); Rr = np.array(out[3::4])
    print('trees', len(out) // 4, '(%d crowns\' tops); height mean %.1f, max %.1f; crown radius mean %.1f' % (npk, H.mean(), H.max(), Rr.mean()))


if __name__ == '__main__':
    main()
