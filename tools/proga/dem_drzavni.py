#!/usr/bin/env python3
"""The terrain beside the road (def.dem) from a national elevation model, in place of Copernicus GLO-30 (package Realizem, 4. 12.).

    python3 tools/proga/dem_drzavni.py <id> [--zapisi]

Only the track file's `dem:` line changes: the same grid (x0, z0, nx, nz, cell), the same rows near the road, the same base (the road's
zero) and the same encoding. The road's heights (*_H), the line (points), the far land (farDem), the land cover and the physics stay as they
are. The grid's place on the globe is found by fitting the old terrain to a model (Copernicus, which it was made from, for the passes; the
new model itself for the Styria circuit, whose old DGM is close to it: checked along the line, 0.2 m RMS against RBR_H): the track files
keep no origin. The national model is smoothed to the grid's cell (a Gaussian of a
third of a cell) and set to the old terrain's level along the road (the median difference within 40 m of the line: the datums differ by
decimetres, and the road's profile was made from the old model), so the road and the ground beside it still meet; what changes is the shape
of the slopes (a bare-earth model: no trees or roofs in the ground) and the detail.

The models (all open data, README.md, »Zasluge«):
  furka   swissALTI3D 2 m (swisstopo, data.geo.admin.ch STAC, 1 km COG tiles, EPSG:2056): free use with the source named, © swisstopo
  izoard  RGE ALTI 1-5 m (IGN, data.geopf.fr WMS-R, ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES, BIL float32): Licence Ouverte Etalab 2.0
  rbring  ALS DTM 1 m (BEV, data.bev.gv.at, 50 km COG tiles, EPSG:3035): CC BY 4.0
Not done on 4. 12. 2026: Sa Calobra (CNIG, centrodedescargas.cnig.es, did not answer) and Livorno (Toscana's geoportale refused the
connection; its terrain is already from Copernicus GLO-30, tools/livorno/build.py).
"""
import io, json, math, os, re, sys, urllib.request
import numpy as np
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import Geo, CopDEM, cog_window, cog, geokeys, http, RAW, HERE, log, b64   # noqa: E402
ROOT = os.path.dirname(os.path.dirname(HERE))
CACHE = os.path.join(RAW, 'drzavni'); os.makedirs(CACHE, exist_ok=True)

# the grid's origin (the start line) near: the passes' `start` in proge.json, the Styria circuit's start line (OpenStreetMap)
START = {'furka': (46.57044, 8.39622), 'izoard': (44.836835, 6.7221912), 'rbring': (47.22000, 14.76512)}
SRC = {'furka': 'swissALTI3D 2 m (swisstopo)', 'izoard': 'RGE ALTI (IGN)', 'rbring': 'ALS DTM 1 m (BEV)'}

def read_dem(tid):
    p = os.path.join(ROOT, 'js', 'tracks', tid + '.js'); src = open(p).read()
    m = re.search(r'^    dem: (\{.*?\}),\n', src, re.M)
    js = m.group(1)
    js = re.sub(r"'([^']*)'", lambda q: json.dumps(q.group(1)), js)   # (the Styria circuit's line: JS, single quotes, bare keys)
    js = re.sub(r'([{,]\s*)([A-Za-z_]\w*)\s*:', r'\1"\2":', js)
    return p, src, m, json.loads(js)

def decode(D):
    """The old terrain's heights (m above the sea) on the grid, and a mask of the cells near the road (the residual rows; all for rbring)."""
    import base64
    if 'tr' in D:
        TR = D['tr']; tb = np.frombuffer(base64.b64decode(TR['b64']), '>u2').astype(np.float64)
        tr = (TR['lo'] + tb * TR['step']).reshape(TR['nz'], TR['nx']); f = TR['f']; nx, nz = D['nx'], D['nz']
        fi = np.arange(nx) / f; ti = np.minimum(TR['nx'] - 2, np.floor(fi).astype(int)); u = fi - ti
        fj = np.arange(nz) / f; tj = np.minimum(TR['nz'] - 2, np.floor(fj).astype(int)); v = fj - tj
        TB = (tr[tj][:, ti] * (1 - u) + tr[tj][:, ti + 1] * u) * (1 - v)[:, None] + (tr[tj + 1][:, ti] * (1 - u) + tr[tj + 1][:, ti + 1] * u) * v[:, None]
        rb = np.frombuffer(base64.b64decode(D['res']), np.uint8).astype(np.float64) - 128; H = TB.copy(); near = np.zeros((nz, nx), bool); q = 0
        for j, (a, n) in enumerate(D['rows']):
            H[j, a:a + n] += rb[q:q + n]; near[j, a:a + n] = True; q += n
        return H, near, TB
    b = np.frombuffer(base64.b64decode(D['b64']), np.uint8).astype(np.float64)
    H = (D['lo'] + b * D['step'] - D.get('base', 0)).reshape(D['nz'], D['nx']) + RB_ZERO
    return H, np.ones(H.shape, bool), None

RB_ZERO = 677.5   # (the Styria circuit's start line above the sea: its dem is above it, base 0)

# ---------------- the national models: each a raster in its own CRS (array, x0, y0, dx, dy: the top-left corner, metres) ----------------
class Raster:
    def __init__(self, a, x0, y0, dx, dy, crs):
        self.a, self.x0, self.y0, self.dx, self.dy, self.crs = a, x0, y0, dx, dy, crs
        from pyproj import Transformer
        self.T = Transformer.from_crs(4326, crs, always_xy=True) if crs != 4326 else None
    def smooth(self, cell):
        s = cell / 3.0 / (abs(self.dy) * 111320.0 if self.crs == 4326 else abs(self.dx))   # (sigma in pixels: a degree raster's pixel in metres)
        if s > 0.5:
            nan = np.isnan(self.a); a = np.where(nan, np.nanmean(self.a), self.a); self.a = ndimage.gaussian_filter(a, s, mode='nearest'); self.a[nan] = np.nan
        return self
    def sample(self, lat, lon):
        lat = np.asarray(lat, np.float64); lon = np.asarray(lon, np.float64)
        X, Y = (lon, lat) if self.T is None else self.T.transform(lon, lat)
        c = (np.asarray(X) - self.x0) / self.dx - 0.5; r = (self.y0 - np.asarray(Y)) / self.dy - 0.5
        ok = (r >= 0) & (c >= 0) & (r < self.a.shape[0] - 1) & (c < self.a.shape[1] - 1)
        r = np.clip(r, 0, self.a.shape[0] - 1.001); c = np.clip(c, 0, self.a.shape[1] - 1.001)
        i = np.floor(r).astype(int); j = np.floor(c).astype(int); u = r - i; v = c - j; a = self.a
        out = (a[i, j] * (1 - v) + a[i, j + 1] * v) * (1 - u) + (a[i + 1, j] * (1 - v) + a[i + 1, j + 1] * v) * u
        out[~ok] = np.nan
        return out

def box_in(crs, la0, lo0, la1, lo1):
    from pyproj import Transformer
    T = Transformer.from_crs(4326, crs, always_xy=True)
    xs, ys = T.transform([lo0, lo1, lo0, lo1], [la0, la0, la1, la1])
    return min(xs), min(ys), max(xs), max(ys)

def swissalti3d(la0, lo0, la1, lo1):
    """swissALTI3D, 2 m: the 1 km tiles over the box (the STAC items' newest 2 m COG each), mosaicked in LV95 (EPSG:2056)."""
    url = 'https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items?bbox=%f,%f,%f,%f&limit=100' % (lo0, la0, lo1, la1)
    tiles = {}
    while url:
        j = json.loads(http(url));
        for it in j['features']:
            for k, a in it['assets'].items():
                m = re.search(r'_(\d{4})_(\d{4})-(\d{4})_2_2056_5728\.tif$', a['href'])
                if m:
                    key = (int(m.group(2)), int(m.group(3)))
                    if key not in tiles or tiles[key][0] < m.group(1): tiles[key] = (m.group(1), a['href'])
        url = next((l['href'] for l in j.get('links', []) if l.get('rel') == 'next'), None)
    E = [k[0] for k in tiles]; N = [k[1] for k in tiles]
    e0, e1, n0, n1 = min(E), max(E) + 1, min(N), max(N) + 1
    A = np.full(((n1 - n0) * 500, (e1 - e0) * 500), np.nan, np.float32)
    for (e, n), (y, href) in tiles.items():
        page, f, t = cog(href); a = cog_window(href, 0, page.imagelength, 0, page.imagewidth).astype(np.float32)
        a[a < -1000] = np.nan; r = (n1 - 1 - n) * 500; c = (e - e0) * 500
        A[r:r + a.shape[0], c:c + a.shape[1]] = a[:500, :500]
    log('swissALTI3D: %d tiles (%s)' % (len(tiles), ', '.join(sorted(set(v[0] for v in tiles.values())))))
    return Raster(A, e0 * 1000.0, n1 * 1000.0, 2.0, 2.0, 2056)

def rgealti(la0, lo0, la1, lo1):
    """RGE ALTI through the IGN's raw WMS (data.geopf.fr/wms-r: float32 BIL), in lat/lon at ~2.5 m, in pieces of at most 1600 pixels."""
    d = 2.5 / 111320.0; dl = d / math.cos(math.radians((la0 + la1) / 2))
    W = int(math.ceil((lo1 - lo0) / dl)); H = int(math.ceil((la1 - la0) / d)); A = np.full((H, W), np.nan, np.float32); P = 1600
    for r in range(0, H, P):
        for c in range(0, W, P):
            h, w = min(P, H - r), min(P, W - c)
            a1 = la1 - r * d; a0 = a1 - h * d; b0 = lo0 + c * dl; b1 = b0 + w * dl
            q = ('https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES='
                 '&CRS=EPSG:4326&BBOX=%.7f,%.7f,%.7f,%.7f&WIDTH=%d&HEIGHT=%d&FORMAT=image/x-bil;bits=32' % (a0, b0, a1, b1, w, h))
            key = os.path.join(CACHE, 'ign_%d_%d_%d_%d.bil' % (round(a0 * 1e5), round(b0 * 1e5), w, h))
            if not os.path.exists(key): open(key, 'wb').write(http(q))
            a = np.fromfile(key, '<f4').reshape(h, w); a[a < -1000] = np.nan; A[r:r + h, c:c + w] = a
    log('RGE ALTI: %dx%d pixels' % (W, H))
    # (degrees as the raster's units: x lon, y lat, the cell d x dl)
    return Raster(A, lo0, la1, dl, d, 4326)

def bevdtm(la0, lo0, la1, lo1):
    """BEV ALS DTM 1 m (Stichtag 15.09.2025): the window over the box of its 50 km tile (EPSG:3035)."""
    x0, y0, x1, y1 = box_in(3035, la0, lo0, la1, lo1); tx, ty = int(x0 // 50000) * 50000, int(y0 // 50000) * 50000
    assert x1 < tx + 50000 and y1 < ty + 50000, 'the box crosses a tile edge'
    url = 'https://data.bev.gv.at/download/ALS/DTM/20250915/ALS_DTM_CRS3035RES50000mN%dE%d.tif' % (ty, tx)
    gx0, gy0, dx, dy = geokeys(url)
    c0, c1 = int((x0 - gx0) / dx), int(math.ceil((x1 - gx0) / dx)); r0, r1 = int((gy0 - y1) / dy), int(math.ceil((gy0 - y0) / dy))
    a = cog_window(url, r0, r1, c0, c1).astype(np.float32); a[a < -1000] = np.nan
    log('BEV ALS DTM: %dx%d pixels of %s' % (a.shape[1], a.shape[0], url.split('/')[-1]))
    return Raster(a, gx0 + c0 * dx, gy0 - r0 * dy, dx, dy, 3035)

MODELS = {'furka': swissalti3d, 'izoard': rgealti, 'rbring': bevdtm}

def grid_ll(D, origin, shift=(0.0, 0.0)):
    G = Geo(*origin); gx = D['x0'] + np.arange(D['nx']) * D['cell'] + shift[0]; gz = D['z0'] + np.arange(D['nz']) * D['cell'] + shift[1]
    GX, GZ = np.meshgrid(gx, gz); return G.to_ll(GX, GZ)

def fit(D, Hold, near, ref, origin):
    """The shift (m, x east and z south) of the grid that fits the old terrain best to the model it was made from."""
    best = None
    for step, rng_ in ((8.0, 96.0), (2.0, 8.0), (0.5, 2.0)):
        c = best[1] if best else (0.0, 0.0)
        for sx in np.arange(-rng_, rng_ + 1e-9, step):
            for sz in np.arange(-rng_, rng_ + 1e-9, step):
                s = (c[0] + sx, c[1] + sz); la, lo = grid_ll(D, origin, s); h = ref.sample(la, lo); d = (h - Hold)[near & ~np.isnan(h)]
                e = float(np.sqrt(np.mean((d - np.median(d)) ** 2)))
                if best is None or e < best[0]: best = (e, s)
    return best

def encode_pass(D, Hn, Hold, TB):
    """def.dem anew, the same grid and rows: the trend (a 128 m Gaussian, every 256 m, 0.1 m steps) and the residuals (1 m) in each row's span."""
    f = D['tr']['f']; nx, nz = D['nx'], D['nz']; tnx, tnz = D['tr']['nx'], D['tr']['nz']
    Hs = ndimage.gaussian_filter(Hn, 4, mode='nearest'); TR = np.zeros((tnz, tnx))
    for j in range(tnz):
        for i in range(tnx): TR[j, i] = Hs[min(nz - 1, j * f), min(nx - 1, i * f)]
    lo_ = math.floor(TR.min()) - 1; tv = np.clip(np.round((TR - lo_) / 0.1), 0, 65535).astype('>u2'); trq = lo_ + tv.astype(np.float64) * 0.1
    fi = np.arange(nx) / f; ti = np.minimum(tnx - 2, np.floor(fi).astype(int)); u = fi - ti
    fj = np.arange(nz) / f; tj = np.minimum(tnz - 2, np.floor(fj).astype(int)); v = fj - tj
    TB = (trq[tj][:, ti] * (1 - u) + trq[tj][:, ti + 1] * u) * (1 - v)[:, None] + (trq[tj + 1][:, ti] * (1 - u) + trq[tj + 1][:, ti + 1] * u) * v[:, None]
    res = bytearray(); clip = 0
    for j, (a, n) in enumerate(D['rows']):
        if not n: continue
        r = np.round(Hn[j, a:a + n] - TB[j, a:a + n]); clip += int(np.sum(np.abs(r) > 127)); res += bytes((np.clip(r, -128, 127) + 128).astype(np.uint8))
    if clip: log('dem: %d residuals clipped to +-127 m' % clip)
    out = dict(D); out['tr'] = dict(D['tr'], lo=lo_, b64=b64(tv.tobytes())); out['res'] = b64(res)
    return out

def main():
    tid = sys.argv[1]; write = '--zapisi' in sys.argv
    p, src, m, D = read_dem(tid); Hold, near, TB = decode(D); cell = D['cell']
    # the box the grid covers (with 150 m to spare for the fit's shifts)
    la, lo = grid_ll(D, START[tid]); la0, la1 = la.min() - 0.0015, la.max() + 0.0015; lo0, lo1 = lo.min() - 0.002, lo.max() + 0.002
    nat = MODELS[tid](la0, lo0, la1, lo1).smooth(cell)
    ref = nat if tid == 'rbring' else CopDEM(la0, lo0, la1, lo1)
    e, s = fit(D, Hold, near, ref, START[tid])
    log('the grid fitted to %s: shifted %.1f m east, %.1f m south; %.2f m RMS left' % ('the new model' if tid == 'rbring' else 'Copernicus', s[0], s[1], e))
    la, lo = grid_ll(D, START[tid], s); Hn = nat.sample(la, lo)
    miss = np.isnan(Hn); Hn[miss] = Hold[miss]   # (outside the model's cover, as the Swiss border on the far edge: the old terrain)
    # the level along the road: the old terrain's (the road's profile was made from it)
    import pyproj  # noqa: F401
    from scipy.spatial import cKDTree
    pts = json.loads(re.search(r'^    points: (\[.*?\]),?\n', src, re.M).group(1)) if tid != 'rbring' else json.loads(re.search(r'points: (\[\[.*?\]\])', src).group(1))
    P = np.array(pts, np.float64); GX, GZ = np.meshgrid(D['x0'] + np.arange(D['nx']) * cell, D['z0'] + np.arange(D['nz']) * cell)
    dr, _ = cKDTree(P).query(np.stack([GX.ravel(), GZ.ravel()], 1)); dr = dr.reshape(GX.shape)
    road = (dr < 40) & ~miss; off = float(np.median((Hn - Hold)[road])); Hn -= off
    d = Hn - Hold; dn = d[near & ~miss]
    log('%s: %.0f %% of the grid in the model; set %.2f m to the old level along the road; the change near the road (+-%d m): mean |d| %.2f m, '
        '95 %% within %.1f m, at most %.1f m' % (SRC[tid], 100 * (1 - miss.mean()), off, 650 if 'tr' in D else 0, np.mean(np.abs(dn)), np.percentile(np.abs(dn), 95), np.abs(dn).max()))
    if 'tr' in D:
        new = encode_pass(D, Hn, Hold, TB)
    else:
        rel = Hn - RB_ZERO + D.get('base', 0); lo_ = min(D['lo'], math.floor((rel.min() - 1) / D['step']) * D['step'])
        v = np.clip(np.round((rel - lo_) / D['step']), 0, 255).astype(np.uint8)
        if np.any(np.round((rel - lo_) / D['step']) > 255): log('rbring: heights clipped at the top')
        new = dict(D, lo=lo_, b64=b64(v.tobytes()))
    if write:
        if 'tr' in D: line = '    dem: %s,\n' % json.dumps(new, ensure_ascii=False, separators=(',', ':'))
        else:
            old = m.group(1); line = '    dem: %s,\n' % re.sub(r"b64: '[^']*'", "b64: '%s'" % new['b64'], re.sub(r'lo: -?[\d.]+', 'lo: %s' % repr(float(new['lo'])), old, count=1), count=1)
        src = src[:m.start()] + line + src[m.end():]; open(p, 'w').write(src); log('written', p)

if __name__ == '__main__':
    main()
