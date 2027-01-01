#!/usr/bin/env python3
"""Kotor: the colours of the land beyond the corridor (docs/proge/kotor.md, "Tretji krog videza"): prints FARBE of js/world-kotor.js (its last line, after the log).

  python3 tools/proga/kotor-barve.py > farbe.txt   (needs numpy, tifffile, imagecodecs, pyproj)

For each node of the bay's 62.5 m grid (kotor-zaliv.py) and of the track's far 250 m grid (def.farDem) the mean of Sentinel-2's true colour round it
(the scene the track's own ground colours come from, 22 July 2025, proga.py colours(): the same gamma, the same brightness, the terrain's shading
at the time of the scene divided out), in 16 colours (k-means on the land nodes), 4 bits a node, base64.
Sources: Copernicus Sentinel-2 L2A (contains modified Copernicus Sentinel data 2025), Copernicus DEM GLO-30, ESA WorldCover 2021 (the water).
"""
import base64, json, math, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import lib

LAT0, LON0 = 42.4039866, 18.7795888
S2 = 'sentinel-s2-l2a-cogs/34/T/CM/2025/7/S2C_34TCM_20250722_0_L2A/'
S2N = S2.replace('/CM/', '/CN/').replace('34TCM', '34TCN')   # (the same pass, the next tile north: the scene's own tile ends at 42.43 N, inside the bay)
G = lib.Geo(LAT0, LON0)
META = json.loads(lib.fetch(lib.S2 + S2 + S2.split('/')[-2] + '.json', 's2/' + S2.split('/')[-2] + '.json'))['properties']
AZ, EL = math.radians(META['view:sun_azimuth']), math.radians(META['view:sun_elevation'])


def band(q, la, lo):
    """A band at (la, lo): the northern tile from the start line's latitude up, the scene's own tile south of it (the tiles overlap by 10 km)."""
    out = np.zeros(la.shape); n = la > LAT0
    for m, p in ((n, S2N), (~n, S2)):
        if m.any(): out[m] = lib.s2_band(p, q, la[m], lo[m])
    return out


def picture(XX, ZZ, half, cell):
    """The mean reflectance (R, G, B) within `half` metres of each node, its shading divided out; and the share of water there."""
    acc = np.zeros(XX.shape + (3,)); wat = np.zeros(XX.shape); o = np.linspace(-half, half, 5)
    la, lo = G.to_ll(XX, ZZ); dem = lib.CopDEM(la.min() - .01, lo.min() - .01, la.max() + .01, lo.max() + .01)
    d = cell / 2; h = lambda dx, dz: np.nan_to_num(dem.sample(*G.to_ll(XX + dx, ZZ + dz)))
    n = np.stack([-(h(d, 0) - h(-d, 0)) / cell, np.ones(XX.shape), -(h(0, d) - h(0, -d)) / cell], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    sh = np.clip(n @ np.array([math.sin(AZ) * math.cos(EL), math.sin(EL), -math.cos(AZ) * math.cos(EL)]) / math.sin(EL), 0.35, 1.6)
    for a in o:
        for b in o:
            la, lo = G.to_ll(XX + a, ZZ + b); acc += np.stack([band(q, la, lo) for q in ('B04', 'B03', 'B02')], -1); wat += lib.worldcover(la, lo) == 80
    return acc / 25 / 10000 / sh[..., None], wat / 25


def main():
    t = open(os.path.join(HERE, '../../js/tracks/kotor.js'), encoding='utf-8').read()
    P = np.array(json.loads(re.search(r'points: (\[\[.*?\]\])', t).group(1)))
    # the brightness as proga.py sets it: the median ground within 650 m of the road 0.44
    X, Z = np.meshgrid(np.arange(-576, 928, 32.0), np.arange(-640, 1056, 32.0))
    near = np.min(np.hypot(X[..., None] - P[::4, 0], Z[..., None] - P[::4, 1]), -1) < 650
    c, _ = picture(X, Z, 12, 32); gain = 0.44 / np.median((np.clip(c[near], 0, 1) ** (1 / 2.2)).mean(-1)); lib.log('gain', gain)
    grids = []
    for x0, z0, nx, nz, cell, half in ((-7500.0, -9000.0, 121, 133, 62.5, 25), (-9000.0, -9000.0, 73, 73, 250.0, 100)):
        XX, ZZ = np.meshgrid(x0 + np.arange(nx) * cell, z0 + np.arange(nz) * cell); c, w = picture(XX, ZZ, half, cell)
        grids.append((np.clip(np.clip(c, 0, 1) ** (1 / 2.2) * gain, 0, 1).reshape(-1, 3), w.ravel()))
    L = np.concatenate([c[w < 0.1] for c, w in grids]); R = np.random.default_rng(4700); K = L[R.choice(len(L), 16, replace=False)]
    for _ in range(60):
        k = np.argmin(((L[:, None] - K) ** 2).sum(-1), 1); K = np.array([L[k == i].mean(0) if (k == i).any() else K[i] for i in range(16)])
    K = K[np.argsort(K.sum(1))]; out = {'pal': [[round(float(v), 3) for v in q] for q in K]}
    for name, (c, w) in zip(('zaliv', 'dalec'), grids):
        k = np.argmin(((c[:, None] - K) ** 2).sum(-1), 1); k = np.append(k, 0) if len(k) % 2 else k
        out[name] = base64.b64encode((k[::2] * 16 + k[1::2]).astype(np.uint8).tobytes()).decode()
        lib.log(name, np.bincount(k, minlength=16), 'land p5/p50/p95', *(np.round(np.percentile(c[w < .1], q, 0), 3) for q in (5, 50, 95)))
    print(json.dumps(out, separators=(',', ':')).replace('"pal"', 'pal').replace('"zaliv"', 'zaliv').replace('"dalec"', 'dalec').replace('"', "'"))


main()
