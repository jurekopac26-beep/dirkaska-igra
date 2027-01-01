"""Barve tal okoli Aguascalientesa iz posnetkov Sentinel-2 L2A (odbojnost pri tleh, 10 m).

Vir: Contains modified Copernicus Sentinel data (2026), javni COG na sentinel-cogs (AWS), ploščica 13QGE, šest posnetkov brez oblakov
(vsi letni časi). Mediana posnetkov; cesta ovala, boksi, strehe, voda in sence izpuščeni in zapolnjeni iz sosednjih tal (znotraj in zunaj
ovala vsako zase), barve v enotah igre (koren 1/2,2; srednja svetlost notranjosti = 1) in skrčene na paleto 64 barv.

  python3 -I tools/aguascalientes/tla.py <mapa za posnetke> [slika.png]  ->  izpiše AG_TLA za js/world-aguascalientes.js
Potrebuje numpy, rasterio, pillow.
"""
import glob, json, os, sys
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_TIMEOUT='30', GDAL_HTTP_MAX_RETRY='2')
import numpy as np

LAT, LON = 21.72177, -102.32857                       # the finish line: (0, 0) in the game, x east, z south
SCENES = ['20260314', '20260411', '20260416', '20260918', '20261207', '20261227']
X0, Z0, NX, NZ, C = -240, -490, 72, 66, 10             # the map: corner, cells, metres
HERE = os.path.dirname(os.path.abspath(__file__))


def scene(folder, day):
    f = glob.glob(f'{folder}/*{day}*.npz')
    if f:
        return np.load(f[0])
    import rasterio
    from rasterio.warp import transform
    from rasterio.windows import from_bounds
    for sat in 'ABC':
        sc = f'S2{sat}_13QGE_{day}_0_L2A'
        try:
            r = {}
            for b in ('B04', 'B03', 'B02', 'B08'):
                with rasterio.open(f'/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/13/Q/GE/{day[:4]}/{int(day[4:6])}/{sc}/{b}.tif') as s:
                    xs, ys = transform('EPSG:4326', s.crs, [LON], [LAT])
                    r[b] = s.read(1, window=from_bounds(xs[0] - 900, ys[0] - 900, xs[0] + 900, ys[0] + 900, s.transform), out_shape=(180, 180), resampling=rasterio.enums.Resampling.nearest)
            np.savez_compressed(f'{folder}/{sc}.npz', **r)
            return r
        except rasterio.errors.RasterioIOError:
            continue
    raise SystemExit('ni posnetka ' + day)


def seg(X, Z, P, closed):
    d = np.full(X.shape, 1e9)
    for a, b in zip(P if closed else P[:-1], np.roll(P, -1, 0) if closed else P[1:]):
        u = b - a; t = np.clip(((X - a[0]) * u[0] + (Z - a[1]) * u[1]) / max(1e-9, (u ** 2).sum()), 0, 1)
        d = np.minimum(d, np.hypot(X - a[0] - t * u[0], Z - a[1] - t * u[1]))
    return d


def main():
    folder, pic = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
    S = [scene(folder, d) for d in SCENES]
    rgb = np.stack([np.median([s[c].astype(float) for s in S], 0) for c in ('B04', 'B03', 'B02')], 2) / 1e4
    g = (np.arange(180) - 89.5) * 10.0; X, Z = np.meshgrid(g, g); W = np.array([0.2126, 0.7152, 0.0722]); lum = rgb @ W
    P = np.array(json.load(open(f'{HERE}/aguascalientes.json'))['line']).reshape(-1, 2)
    d = seg(X, Z, P, True); ins = np.zeros(X.shape, bool); j = len(P) - 1
    for i in range(len(P)):
        c = (P[i, 1] > Z) != (P[j, 1] > Z)
        with np.errstate(all='ignore'):
            ins ^= c & (X < (P[j, 0] - P[i, 0]) * (Z - P[i, 1]) / (P[j, 1] - P[i, 1]) + P[i, 0])
        j = i
    # what is not soil: the oval, the pits' strip, the infield's cross road, the grandstands, the roofs (light), water and deep shade (dark)
    bad = (d < 13) | (seg(X, Z, np.array([(-99., -166.), (170., 52.)]), False) < 12) | (seg(X, Z, np.array([(51., -79.), (170., -216.)]), False) < 8)
    roof = (lum > 0.29) | (lum < 0.07); grow = roof.copy()
    for a, b in ((0, 1), (0, -1), (1, 1), (1, -1)):
        grow |= np.roll(roof, b, a)
    bad |= grow
    out = np.zeros_like(rgb)
    for side in (ins, ~ins):
        ok = side & ~bad; v = np.where(ok[..., None], rgb, 0); w = ok.astype(float); a, n = v.copy(), w.copy()
        for _ in range(60):                               # (the holes filled from their rims, step by step)
            sv = sum(np.roll(a, s, x) for x in (0, 1) for s in (1, -1)) + a; sn = sum(np.roll(n, s, x) for x in (0, 1) for s in (1, -1)) + n
            new = (n == 0) & (sn > 0) & side
            if not new.any(): break
            a[new] = sv[new] / sn[new][:, None]; n[new] = 1
        out[side] = a[side]
    ref = np.median(lum[ins & (d > 15)]); i0 = int(np.searchsorted(g, X0 + 5)); j0 = int(np.searchsorted(g, Z0 + 5))
    T = np.clip(out[j0:j0 + NZ, i0:i0 + NX] / ref, 0.05, 4) ** (1 / 2.2)
    V = T.reshape(-1, 3); R = np.random.default_rng(7); K = V[np.argsort(V @ W)][np.linspace(0, len(V) - 1, 64).astype(int)]
    for _ in range(60):
        q = ((V[:, None] - K[None]) ** 2).sum(2).argmin(1)
        for k in range(64):
            K[k] = V[q == k].mean(0) if (q == k).any() else V[R.integers(len(V))]
    o = np.argsort(K @ W); K = K[o]; q = ((V[:, None] - K[None]) ** 2).sum(2).argmin(1)
    print('ref %.3f' % ref, 'rms %.4f' % np.sqrt(((V - K[q]) ** 2).mean()), 'max', K.max().round(3), file=sys.stderr)
    A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
    print("const AG_TLA = { x: %d, z: %d, n: %d, m: %d, c: %d,\n  p: '%s',\n  t: '%s' };" % (X0, Z0, NX, NZ, C, ''.join('%02x' % int(round(min(255, v * 150))) for v in K.ravel()), ''.join(A[k] for k in q)))
    if pic:
        from PIL import Image
        raw = np.clip(rgb[j0:j0 + NZ, i0:i0 + NX] / ref, 0, 4) ** (1 / 2.2)
        both = np.concatenate([raw, K[q].reshape(NZ, NX, 3)], 1)
        Image.fromarray((np.clip(both * 0.55, 0, 1) * 255).astype(np.uint8)).resize((NX * 2 * 9, NZ * 9), Image.BICUBIC).save(pic)


main()
