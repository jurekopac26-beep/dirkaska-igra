#!/usr/bin/env python3
# Ngorongoro, the slope right of the road 1100-1700 m after the start (the user's decision ngorongoro-pobocje B, 23. 12. 2026): the difference
# between the public surface model (Copernicus DEM GLO-30, the tile Copernicus_DSM_COG_10_S04_00_E035_00_DEM.tif of
# https://copernicus-dem-30m.s3.amazonaws.com) and the game's own terrain (def.dem of js/tracks/ngorongoro.js: the same model less the canopy,
# on 20 m cells) on a 10 m grid round that stretch, in the track's frame, as the table NG_POB of js/world-ngorongoro.js (0.5 m steps).
#   python3 -I tools/ngorongoro/pobocje.py TILE.tif          -> prints the table (paste it over NG_POB)
#   python3 -I tools/ngorongoro/pobocje.py TILE.tif --check  -> exit 1 if the table in js/world-ngorongoro.js differs
import base64, json, math, os, re, sys
import numpy as np, rasterio

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
S0, S1, OUT, CELL = 1040.0, 1760.0, 240.0, 10.0   # the stretch (m after the start line) with its fades, how far right of the road, the grid's cell

def key(src, name):   # the JSON value of `name: ...` in the track's file
    m = re.search(r'\n\s*' + name + r': ', src); return json.JSONDecoder().raw_decode(src, m.end())[0]

def main():
    src = open(os.path.join(ROOT, 'js', 'tracks', 'ngorongoro.js'), encoding='utf-8').read()
    D = key(src, 'dem'); P = np.array(key(src, 'points'), float)
    d = json.load(open(os.path.join(HERE, 'ngorongoro.json')))
    # the game's terrain (as vrPrep, js/world-vrsic.js): a trend (2 bytes a node) and 1 m residuals in each row's span
    TR = D['tr']; tb = base64.b64decode(TR['b64']); tr = (np.frombuffer(tb, '>u2').astype(float) * TR['step'] + TR['lo']).reshape(TR['nz'], TR['nx'])
    rb = base64.b64decode(D['res']); dem = np.zeros((D['nz'], D['nx'])); q = 0
    for j in range(D['nz']):
        a, n = D['rows'][j]; fj = j / TR['f']; tj = min(TR['nz'] - 2, int(fj)); v = fj - tj
        for i in range(D['nx']):
            fi = i / TR['f']; ti = min(TR['nx'] - 2, int(fi)); u = fi - ti
            h = (tr[tj, ti] * (1 - u) + tr[tj, ti + 1] * u) * (1 - v) + (tr[tj + 1, ti] * (1 - u) + tr[tj + 1, ti + 1] * u) * v
            if a <= i < a + n: h += rb[q] - 128; q += 1
            dem[j, i] = h
    def bil(g, gx, gz):
        gx = min(max(gx, 0), g.shape[1] - 1.001); gz = min(max(gz, 0), g.shape[0] - 1.001); i, j = int(gx), int(gz); u, v = gx - i, gz - j
        return (g[j, i] * (1 - u) + g[j, i + 1] * u) * (1 - v) + (g[j + 1, i] * (1 - u) + g[j + 1, i + 1] * u) * v
    game = lambda x, z: bil(dem, (x - D['x0']) / D['cell'], (z - D['z0']) / D['cell'])   # metres above the sea
    # the track's frame (origin the start line) -> latitude, longitude (tools/proga-podatki.py: the frame of ngorongoro.json from its first route point)
    off = (d['line'][0] - P[0, 0], d['line'][1] - P[0, 1]); lat0, lon0 = d['lat0'], d['lon0']
    a, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f); s = math.sin(math.radians(lat0))
    M = a * (1 - e2) / (1 - e2 * s * s) ** 1.5; N = a / math.sqrt(1 - e2 * s * s)
    ds = rasterio.open(sys.argv[1]); band = ds.read(1).astype(float); T = ds.transform
    def glo(x, z):
        la = lat0 - math.degrees((z + off[1]) / M); lo = lon0 + math.degrees((x + off[0]) / (N * math.cos(math.radians(lat0))))
        return bil(band, (lo - T.c) / T.a - 0.5, (la - T.f) / T.e - 0.5)
    # the grid: the box of the stretch and OUT m to its right (the right: +normal, the normal = the tangent turned as T.nx, T.nz: (-tz, tx))
    i0 = int(np.argmin(np.hypot(P[:, 0], P[:, 1]))); cum = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); sa = cum - cum[i0]
    k = np.where((sa >= S0) & (sa <= S1))[0]; t = np.gradient(P, axis=0); t /= np.hypot(t[:, 0], t[:, 1])[:, None]
    sgn = float(sys.argv[sys.argv.index('--sign') + 1]) if '--sign' in sys.argv else 1.0
    nrm = np.stack([-t[:, 1], t[:, 0]], 1) * sgn
    pts = np.concatenate([P[k], P[k] + nrm[k] * OUT])
    x0 = math.floor(pts[:, 0].min() / CELL) * CELL; z0 = math.floor(pts[:, 1].min() / CELL) * CELL
    nx = int(math.ceil((pts[:, 0].max() - x0) / CELL)) + 1; nz = int(math.ceil((pts[:, 1].max() - z0) / CELL)) + 1
    v = [int(max(-127, min(127, round((glo(x0 + i * CELL, z0 + j * CELL) - game(x0 + i * CELL, z0 + j * CELL)) * 2)))) for j in range(nz) for i in range(nx)]
    line = "  const NG_POB = { x0: %g, z0: %g, nx: %d, nz: %d, cell: %g, b64: '%s' };" % (x0, z0, nx, nz, CELL, base64.b64encode(bytes((b + 128) for b in v)).decode())
    if '--check' in sys.argv:
        ok = line in open(os.path.join(ROOT, 'js', 'world-ngorongoro.js'), encoding='utf-8').read(); print('NG_POB', 'the same' if ok else 'DIFFERS'); sys.exit(0 if ok else 1)
    print(line); print('// %d x %d nodes, the difference %.1f to %.1f m, mean %.1f m' % (nx, nz, min(v) / 2, max(v) / 2, sum(v) / len(v) / 2), file=sys.stderr)

main()
