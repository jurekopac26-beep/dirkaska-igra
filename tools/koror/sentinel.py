#!/usr/bin/env python3
# Koror: barva lagune in gola tla ob cesti iz satelitskih posnetkov Sentinel-2 (docs/proge/koror.md, »Laguna in tla iz Sentinel-2«).
# Vir: Sentinel-2 L2A (Copernicus; »Contains modified Copernicus Sentinel data 2021–2025«), odprti COG na AWS (tools/proga/lib.py).
# Sestavljena slika: 28 posnetkov z najmanj oblaki (2021–2025), oblaki in sence po SCL izločeni, na celico 40. percentil.
#   python3 tools/koror/sentinel.py            zapiše podatke med oznaki v js/world-koror-obala.js
# Potrebuje numpy, tifffile, imagecodecs, pyproj. Koordinate: metri igre (štartna črta 0, 0; x vzhod, z jug); OSM in posnetki so glede na
# izhodišče koror.json zamaknjeni za −230,9 m (x) in +101,4 m (z), kot otoček v js/world-koror.js.
import base64, concurrent.futures as F, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'proga'))
import numpy as np
import lib

SX, SZ = -230.9, 101.4
K = json.load(open(os.path.join(HERE, 'koror.json'))); G = lib.Geo(K['lat0'], K['lon0'])
LAT, LON = 7.355, 134.499
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

def scenes(n=28):
    def one(a):
        return [(s[0], s[1], s[2], s[5]) for s in lib.s2_scenes(LAT, LON, [a[1]], [a[0]])]
    with F.ThreadPoolExecutor(8) as ex: R = [s for r in ex.map(one, [(y, m) for y in range(2021, 2026) for m in range(1, 13)]) for s in r]
    out, seen = [], set()
    for s in sorted((s for s in R if s[2] < 20), key=lambda s: (s[1], s[0])):
        if s[3] not in seen: seen.add(s[3]); out.append(s[0])
    return out[:n]

def composite(x0, z0, nx, nz, c):
    """Median-like cloudless reflectances (R, G, B, NIR; x 10000) at the centres of the grid's cells."""
    x, z = np.meshgrid(x0 + (np.arange(nx) + 0.5) * c, z0 + (np.arange(nz) + 0.5) * c); la, lo = G.to_ll(x - SX, z - SZ)
    def one(p):
        scl = lib.s2_band(p, 'SCL', la, lo); b = np.stack([lib.s2_band(p, q, la, lo) for q in ('B04', 'B03', 'B02', 'B08')], -1)
        return np.where(np.isin(scl, [0, 1, 3, 8, 9, 10])[..., None], np.nan, b)
    with F.ThreadPoolExecutor(7) as ex: return np.nanpercentile(np.stack(list(ex.map(one, scenes()))), 40, axis=0)

def blur(a, n=1):
    for _ in range(n):
        p = np.pad(a, ((1, 1), (1, 1)) + ((0, 0),) * (a.ndim - 2), 'edge'); a = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] + 2 * p[1:-1, 1:-1]) / 6
    return a

def line():
    """The road's centre line in the game's metres (from the game's own core)."""
    js = "const {loadCore}=require('./tests/lib/core.js');const C=loadCore(),T=new C.Track(C.TRACKS.find(q=>q.id==='koror'));const o=[];for(let i=0;i<T.N;i+=4)o.push([T.px[i],T.pz[i]]);console.log(JSON.stringify(o))"
    return np.array(json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout))

def main():
    # one 10 m composite over the lagoon round the road
    X0, Z0, NX, NZ = -2300, -500, 270, 300
    M = composite(X0, Z0, NX, NZ, 10); R, Gr, B, N = (M[..., k] for k in range(4))
    # the water: green over near infrared (McFeeters' NDWI), a cell off the shore, the holes (land) filled from the nearest water
    wet = (Gr - N) / (Gr + N) > 0.12; w = wet.copy()
    for ax in (0, 1):
        for d in (-1, 1): w &= np.roll(wet, d, ax)
    C3 = M[..., :3] * w[..., None]; W = w.astype(float)
    for _ in range(60):
        hole = W <= 0
        if not hole.any(): break
        s, t = np.zeros_like(C3), np.zeros_like(W)
        for ax in (0, 1):
            for d in (-1, 1): s += np.roll(C3, d, ax) * (np.roll(W, d, ax) > 0)[..., None]; t += np.roll(W, d, ax) > 0
        f = hole & (t > 0); C3[f] = s[f] / t[f][:, None]; W[f] = 1
    C3[W <= 0] = [390, 842, 645]
    C3 = blur(C3, 1); r, g, b = (np.clip(C3[..., k], 1, None) for k in range(3))
    # the water's colour in the game: the reflectances on one curve; the deep channel (as blue as green, little left of it but the sun's glint) dark blue
    out = np.stack([r / 1500, (g / 2600) ** 0.62, (b / 2600) ** 0.62], -1)
    deep = np.clip((b / g - 0.86) / 0.1, 0, 1) * np.clip((0.74 - (g - r) / g) / 0.1, 0, 1) * np.clip((900 - g) / 200, 0, 1)
    out = out * (1 - deep[..., None]) + np.array([0.04, 0.17, 0.31]) * deep[..., None]
    out = np.clip(blur(out, 1), 0, 1)[::1]
    S = (out[0::2, 0::2] + out[1::2, 0::2] + out[0::2, 1::2] + out[1::2, 1::2]) / 4; P = S.reshape(-1, 3)   # (20 m cells)
    rng = np.random.default_rng(7340); pal = P[rng.choice(len(P), 64, replace=False)]
    for _ in range(40):
        q = ((P[:, None] - pal[None]) ** 2).sum(-1).argmin(1)
        for k in range(64):
            if (q == k).any(): pal[k] = P[q == k].mean(0)
    pal = pal[np.argsort(pal.sum(1))]; q = ((P[:, None] - pal[None]) ** 2).sum(-1).argmin(1)
    sea = ''.join(A64[k] for k in q); ph = ''.join('%02x%02x%02x' % tuple((c * 255).round().astype(int)) for c in pal)
    # the bare ground within 110 m of the road: 0 (green) to 7 (bare) by the vegetation index (NDVI), water left out; the cells in order, a digit each
    L = line(); cx, cz = np.meshgrid(X0 + (np.arange(NX) + 0.5) * 10, Z0 + (np.arange(NZ) + 0.5) * 10)
    near = np.zeros(cx.shape, bool)
    for a, c in L: near |= (cx - a) ** 2 + (cz - c) ** 2 < 110 ** 2
    ndvi = (N - R) / (N + R); lev = np.where(wet, 0, np.clip((0.62 - ndvi) / 0.42 * 7, 0, 7).round()).astype(int)
    spans, digits = [], ''
    for j in range(NZ):
        k = np.nonzero(near[j])[0]
        if len(k): spans += [int(k[0]), int(k[-1] - k[0] + 1)]; digits += ''.join(str(v) for v in lev[j, k[0]:k[-1] + 1])
        else: spans += [0, 0]
    bits = ''.join(format(int(d), '03b') for d in digits); bits += '0' * (-len(bits) % 6)
    bare = ''.join(A64[int(bits[i:i + 6], 2)] for i in range(0, len(bits), 6))
    block = ("  const SEA = { x0: %d, z0: %d, cell: 20, nx: %d, nz: %d, pal: '%s',\n    d: '%s' };\n  const BARE = { x0: %d, z0: %d, cell: 10, nx: %d, nz: %d, rows: %s,\n    d: '%s' };\n"
             % (X0, Z0, NX // 2, NZ // 2, ph, sea, X0, Z0, NX, NZ, json.dumps(spans, separators=(',', ':')), bare))
    p = os.path.join(ROOT, 'js', 'world-koror-obala.js'); s = open(p).read()
    s = re.sub(r"(// podatki \(tools/koror/sentinel\.py\)\n).*?(  // konec podatkov)", lambda m: m.group(1) + block + m.group(2), s, flags=re.S); open(p, 'w').write(s)
    print('laguna', len(sea), 'tla', len(digits), 'povprečna golost', round(np.mean([int(d) for d in digits]), 2), 'znakov', len(block))
    if len(sys.argv) > 1:
        from PIL import Image
        Image.fromarray((S * 255).astype('uint8')).resize((NX * 3, NZ * 3)).save(sys.argv[1] + '/laguna.png'); Image.fromarray((lev * near * 36).astype('uint8')).resize((NX * 3, NZ * 3)).save(sys.argv[1] + '/tla.png')

if __name__ == '__main__': main()
