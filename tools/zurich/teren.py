"""Zürich: the ground beside the road where a retaining wall holds it well above the road (swisstopo's terrain model swissALTI3D of 2026, 0.5 m, open
data on https://data.geo.admin.ch; Source: Federal Office of Topography swisstopo). The game's own ground is smoothed towards the road's height.

  python3 tools/zurich/teren.py <folder for the tiles>   -> tools/zurich/zurich-teren.json (build.py world writes it into js/data/zurich.js, 'ter')

STRETCHES: the walls as measured on the same model: the steepest step beside the road every 5-20 m of the lap, and OpenStreetMap's walls for the turns.
Output, one row a stretch: [side (1 right, -1 left), the wall's line [lap metre, metres from the axis, ...], how far the step is upright there
[lap metre, 0 a slope .. 1 a wall, ...], how far the measured ground counts there [lap metre, 0 .. 1, ...], the first row's lap metre, the offsets of
the columns, rows every 5 m: the ground's height over the road in decimetres]. In front of the wall a row repeats the height just behind it.
STAIRS: the two ways up along Seilergraben's wall, measured on the same model: [side, 1 steps or 0 a ramp, [lap metre, front edge, back edge (metres
from the axis), height over the road in decimetres (99: as high as the street above), ...]].
RELIEF ('tla'): the real ground beside the whole lap, a raster of CELL metres, lifted by as much as the game's road lies above the real street there, so
that the ground, and with it the houses, lies to the road as in Zürich. [x0, z0, cell, columns, rows, the finer nodes, [row, first column, text], ...], three characters
a cell in base 36: the height over the lake (0.2 m steps from -10 m) and how far it counts (0..35): all of it up to NEAR metres from the axis, nothing past
FAR, at the water, at the free side ways (js/tracks/zurich.js, prehodi) and where STRETCHES already holds the ground. The finer nodes, six characters each,
stand half a cell apart where a step or a wall runs through a cell: the node's number in the raster of half the cell (four), its height (two)."""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (posnetek.py beside it; -I leaves its folder off the path)
from posnetek import HERE, HEIGHT, ROOT, Tiles

STEP, COLS = 5, [8, 10, 12, 14, 17, 20, 25, 32, 40, 52]
LAKE, CELL, NEAR, FAR = 405.7, 16, 80, 160
STRETCHES = [
    # Kreuzbühlstrasse, right: a slope, then the wall under the terrace, the side street at 1330 m, a lower wall
    [1, [1140, 11, 1222, 11, 1230, 8.5, 1240, 8.2, 1250, 8, 1260, 7.5, 1270, 7, 1280, 8.5, 1285, 10, 1300, 9, 1320, 12, 1340, 10.5, 1345, 13.2, 1350, 8, 1360, 7.5, 1370, 7, 1380, 10.2, 1440, 10],
     [1140, 0, 1212, 0, 1222, 1, 1284, 1, 1290, 0, 1337, 0, 1341, 1, 1380, 1, 1386, 0, 1440, 0], [1140, 0, 1160, 1, 1416, 1, 1436, 0]],
    # Bergstrasse, right: the wall before and after the side street at 2510 m; it ends before the lane at 2604 m
    [1, [2450, 30, 2466, 30, 2471, 22.2, 2480, 20.5, 2486, 14, 2490, 12.5, 2495, 8, 2515, 8, 2520, 7.2, 2530, 8.5, 2540, 7.2, 2550, 10.2, 2555, 10.2, 2565, 8, 2580, 8.2, 2590, 7.2, 2595, 13, 2600, 19.2, 2604, 28, 2608, 40, 2616, 84],
     [2450, 0, 2488, 0, 2494, 1, 2501, 1, 2504, 0, 2513, 0, 2517, 1, 2600, 1, 2602, 0], [2450, 0, 2466, 1, 2600, 1, 2604, 0]],
    # Bergstrasse, left: gardens that climb from the pavement, one short wall
    [-1, [2606, 8.5, 2870, 8.5], [2606, 0, 2632, 0, 2637, 1, 2650, 1, 2655, 0, 2870, 0], [2606, 0, 2618, 1, 2850, 1, 2870, 0]],
    # Seilergraben, right: the long wall under the upper street, at Central the high one behind the square's corner
    [1, [4080, 11, 4104, 12.5, 4120, 12, 4140, 12.2, 4160, 11.8, 4180, 11.8, 4200, 11.2, 4216, 11.3, 4219, 13.3, 4229, 13.3, 4231, 12.2, 4240, 12, 4260, 11.8, 4280, 11.5, 4300, 11.8, 4320, 12.2, 4328, 12.4, 4350, 12.4, 4357, 9.4, 4360, 9.5, 4380, 9.2, 4400, 9.2,
         4420, 9, 4440, 9.2, 4460, 8.8, 4480, 9, 4500, 9, 4520, 9.8, 4530, 9.4, 4538, 13.2, 4550, 14, 4554, 16.8, 4558, 19.5, 4564, 24, 4568, 25.8, 4580, 27, 4588, 25.5, 4592, 30, 4596, 42, 4604, 84],
     [4080, 0, 4108, 0, 4116, 1, 4604, 1], [4080, 0, 4100, 1, 4604, 1]],
]

STAIRS = [
    [1, 1, [4208, 11.3, 13.2, 99, 4217.5, 11.3, 13.2, 99, 4218, 11.3, 13.2, 29, 4220, 11.25, 13.2, 26.5, 4222, 11.25, 13.2, 18.5, 4224, 11.25, 13.2, 12.5, 4226, 11.25, 13.2, 6.5, 4228, 11.25, 13.2, 1, 4229, 11.25, 13.2, -2]],
    [1, 0, [4326, 9.9, 12.3, -2, 4328, 9.8, 12.3, 2, 4331, 9.7, 12.3, 6, 4334, 9.7, 12.3, 11, 4337, 9.6, 12.3, 15, 4340, 9.55, 12.3, 20, 4343, 9.5, 12.3, 25, 4346, 9.4, 12.3, 30, 4349, 9.3, 12.3, 34, 4352, 9.2, 12.3, 39,
            4355, 9.3, 12.3, 99, 4364, 9.45, 12.3, 99]],
]

def axis():   # the game's own axis: every 2 m of the lap the point, the normal to the right, the road's height, the barriers; the free side ways' points
    js = ("const C=require(%r).loadCore();const D=C.TRACKS.find(t=>t.id==='zurich');const T=new C.Track(D);const r=[];"
          "for(let i=0;i<T.N;i++)r.push([T.px[i],T.pz[i],T.nx[i],T.nz[i],T.hy[i],T.bl[i],T.br[i]]);process.stdout.write(JSON.stringify([r,(D.prehodi||[]).map(w=>w[10])]))") % os.path.join(ROOT, 'tests', 'lib', 'core.js')
    r, w = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
    return np.array(r), w

step01 = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'

def relief(TE, P, ways):
    px, pz, nx, nz, hy, bl, br = P.T; N = len(P); o = np.arange(-2, 2.1, 0.5)
    real = np.median(TE.at(px[:, None] + nx[:, None] * o, pz[:, None] + nz[:, None] * o)[..., 0].astype(float), 1) - LAKE
    lift = hy - real; lift[real < 0.7] = np.nan   # (on the bridges the model shows the water)
    win = lambda v, n, f: f(np.stack([np.roll(v, k) for k in range(-n, n + 1)]), 0)   # round the lap
    lift = win(lift, 30, np.nanmedian); ok = ~np.isnan(lift); lift = np.interp(np.arange(N), np.flatnonzero(ok), lift[ok], period=N); lift = win(lift, 10, np.mean)
    x0, z0 = (np.floor((np.array([px.min(), pz.min()]) - FAR) / CELL) * CELL); nc, nr = int((px.max() + FAR - x0) // CELL) + 2, int((pz.max() + FAR - z0) // CELL) + 2
    gx, gz = (v.ravel() for v in np.meshgrid(x0 + CELL * np.arange(nc), z0 + CELL * np.arange(nr))); near = np.zeros(len(gx), bool)
    for k in range(0, N, 8): near |= np.hypot(gx - px[k], gz - pz[k]) < FAR + 8
    ix = np.flatnonzero(near); X, Z = gx[ix], gz[ix]
    def ground(x, z, c):   # the model's mean over a cell of c metres
        q = np.arange(-2, 2.1) * c * 0.2; qx, qz = (v.ravel() for v in np.meshgrid(q, q)); H = TE.at(x[:, None] + qx, z[:, None] + qz)[..., 0].astype(float) - LAKE
        return np.nanmean(np.where((H > -20) & (H < 400), H, np.nan), 1)
    def raised(x, z):   # by how much the game's road lies above the real street, the nearest stretch of the lap by far the most
        out = np.zeros(len(x))
        for a in range(0, len(x), 500):
            dx, dz = x[a:a + 500, None] - px, z[a:a + 500, None] - pz; k = (np.maximum(0, np.hypot(dx, dz) - np.where(dx * nx + dz * nz > 0, br, bl)) + 6) ** -4.; out[a:a + 500] = (k * lift).sum(1) / k.sum(1)
        return out
    G = ground(X, Z, CELL); T = G + raised(X, Z)
    f = np.arange(-60, 61, 6.); wx, wz = (v.ravel() for v in np.meshgrid(f, f)); dw = np.full(len(X), 99.)   # the water: the model's level surface of the lake and the rivers
    for a in range(0, len(X), 500):
        wet = TE.at(X[a:a + 500, None] + wx, Z[a:a + 500, None] + wz)[..., 0].astype(float) - LAKE < 0.7; dw[a:a + 500] = np.where(wet, np.hypot(wx, wz), 99).min(1)
    W = np.zeros(len(X)); WP = np.array([p for w in ways for p in zip(w[0::3], w[1::3])])
    for a in range(0, len(X), 500):
        s = slice(a, a + 500); dx, dz = X[s, None] - px, Z[s, None] - pz; d = np.hypot(dx, dz); lat = dx * nx + dz * nz; i = d.argmin(1); r = np.arange(len(i)); m = i * 2.; side = np.where(lat[r, i] > 0, 1, -1)
        w = (1 - step01(NEAR, FAR, d[r, i])) * step01(6, 50, dw[s]) * step01(16, 44, np.hypot(X[s, None] - WP[:, 0], Z[s, None] - WP[:, 1]).min(1))
        for sd, line, wall, full in STRETCHES:
            on = (side == sd) & (m >= line[0]) & (m <= line[-2]); w = np.where(on, w * (1 - np.interp(m, full[::2], full[1::2]) * (1 - step01(40, 56, d[r, i]))), w)
        W[s] = w
    W[np.isnan(T)] = 0; T = np.nan_to_num(T); w = np.round(W * 35).astype(int); h = np.clip(np.round((T + 10) * 5), 0, 1295).astype(int); rows = []
    for j in range(nr):
        c = np.flatnonzero((ix // nc == j) & (w > 0))
        if not len(c): continue
        i0, i1 = ix[c[0]] % nc, ix[c[-1]] % nc; t = ['000'] * (i1 - i0 + 1)
        for n in c: t[ix[n] % nc - i0] = B36[h[n] // 36] + B36[h[n] % 36] + B36[w[n]]
        rows.append([j, int(i0), ''.join(t)])
    # where a step or a wall runs through a cell: the nodes half a cell apart that the mean of their neighbours misses by more than a metre (number of the node in the finer raster, height)
    C = np.full(nc * nr, np.nan); C[ix] = np.where(W > 0, G, np.nan); C = C.reshape(nr, nc); U = np.full((2 * nr - 1, 2 * nc - 1), np.nan)
    U[::2, ::2] = C; U[::2, 1::2] = (C[:, :-1] + C[:, 1:]) / 2; U[1::2] = (U[:-1:2] + U[2::2]) / 2; n = np.flatnonzero(~np.isnan(U.ravel()))
    x, z = x0 + CELL / 2 * (n % (2 * nc - 1)), z0 + CELL / 2 * (n // (2 * nc - 1)); g = ground(x, z, CELL / 2); far = np.full(len(n), 1e9)
    for k in range(0, N, 4): far = np.minimum(far, np.hypot(x - px[k], z - pz[k]))
    on = (np.abs(g - U.ravel()[n]) > 1) & (g > 0.7) & (far < NEAR + 20); n = n[on]; v = np.clip(np.round((g[on] + raised(x[on], z[on]) + 10) * 5), 0, 1295).astype(int)
    fine = ''.join(B36[a // 46656] + B36[a // 1296 % 36] + B36[a // 36 % 36] + B36[a % 36] + B36[b // 36] + B36[b % 36] for a, b in zip(n, v))
    print('relief: %d finer nodes' % len(n))
    print('relief: %d cells of %d m, the road %.1f to %.1f m (half the lap over %.1f m) above the real street' % ((w > 0).sum(), CELL, lift.min(), lift.max(), np.median(lift)))
    return [float(x0), float(z0), CELL, nc, nr, fine] + rows

def main(folder):
    TE, (P, ways), out = Tiles(folder, HEIGHT('ch.swisstopo.swissalti3d', 'swissalti3d_2026'), 0.5, [1], 'tla'), axis(), []
    def prof(m, o):   # the ground at the offsets o, over the road
        x, z, nx, nz = P[int(round(m / 2)) % len(P)][:4]; h = lambda q: TE.at(x + nx * q, z + nz * q)[..., 0].astype(float)
        return h(o) - np.median(h(np.arange(-2, 2.1, 0.5)))
    for side, line, wall, full in STRETCHES:
        rows = []
        for m in range(line[0], line[-2] + 1, STEP):
            l = float(np.interp(m, line[::2], line[1::2])); o = np.maximum(np.array(COLS, float), l + 1)
            q = np.stack([prof(m + d, side * (o + e)) for d in (-2, 0, 2) for e in (0, 0.5, 1)])
            rows.append([int(v) for v in np.round(np.median(q, 0) * 10)])
        out.append([side, line, wall, full, line[0], COLS, rows])
        print('side %d, %d-%d m: the ground at %d m from the axis %.1f to %.1f m over the road' % (side, line[0], line[-2], COLS[3], min(r[3] for r in rows) / 10, max(r[3] for r in rows) / 10))
    with open(os.path.join(HERE, 'zurich-teren.json'), 'w') as f: json.dump({'ter': out, 'stairs': STAIRS, 'tla': relief(TE, P, ways)}, f, separators=(',', ':'))

if __name__ == '__main__': main(sys.argv[1])
