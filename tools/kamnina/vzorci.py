# Sentinel-2 L2A (2022): povprečna barva golih tal in kamnine v pasu 15-60 m ob cesti, za vsako progo
import json, sys, math, os, urllib.request, numpy as np, rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from pyproj import Transformer
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_MAX_RETRY='3', GDAL_HTTP_RETRY_DELAY='2')
for k in ('CURL_CA_BUNDLE', 'SSL_CERT_FILE'):
    if os.path.exists('/root/.ccr/ca-bundle.crt'): os.environ[k] = '/root/.ccr/ca-bundle.crt'
STAC = 'https://earth-search.aws.element84.com/v1/search'
COG = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/'
P = json.load(open(sys.argv[1])); OUT = sys.argv[2]
def stac(lon0, lat0, lon1, lat1, dt):
    q = {"collections": ["sentinel-2-l2a"], "bbox": [lon0, lat0, lon1, lat1], "datetime": dt, "query": {"eo:cloud_cover": {"lt": 20}},
         "sortby": [{"field": "properties.eo:cloud_cover", "direction": "asc"}], "limit": 12}
    r = urllib.request.Request(STAC, json.dumps(q).encode(), {'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=60))['features']
def disk(m, r):
    o = m.copy(); R = int(math.ceil(r))
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            if dx * dx + dy * dy > r * r: continue
            s = np.roll(np.roll(m, dy, 0), dx, 1); o |= s
    return o
def one(id):
    t = P[id]; ll = np.array(t['ll']); lat, lon = ll[:, 0], ll[:, 1]
    la0, la1, lo0, lo1 = lat.min(), lat.max(), lon.min(), lon.max(); mlat = 0.0012; mlon = mlat / math.cos(math.radians(lat.mean()))
    a = abs(lat.mean()); north = lat.mean() > 0
    if a < 23: dts = ["2022-01-01T00:00:00Z/2022-12-31T23:59:59Z"]
    elif north: dts = ["2022-06-01T00:00:00Z/2022-09-30T23:59:59Z", "2022-01-01T00:00:00Z/2022-12-31T23:59:59Z"]
    else: dts = ["2022-01-01T00:00:00Z/2022-03-31T23:59:59Z", "2022-10-01T00:00:00Z/2022-12-31T23:59:59Z", "2022-01-01T00:00:00Z/2022-12-31T23:59:59Z"]
    feats = []
    for dt in dts:
        try: feats += [f for f in stac(lo0 - mlon, la0 - mlat, lo1 + mlon, la1 + mlat, dt) if f['id'] not in {g['id'] for g in feats}]
        except Exception as e: print(id, 'stac', e, file=sys.stderr)
    best = None
    for f in feats[:10]:
        pr = f['properties']; z, b, sq = pr['mgrs:utm_zone'], pr['mgrs:latitude_band'], pr['mgrs:grid_square']; d = pr['datetime']
        pre = COG + '%d/%s/%s/%s/%d/%s/' % (z, b, sq, d[:4], int(d[5:7]), f['id'])
        try:
            with rasterio.open(pre + 'TCI.tif') as T:
                tr = Transformer.from_crs('EPSG:4326', T.crs, always_xy=True)
                # densify the centreline (3 m) in the scene's UTM
                xs, ys = tr.transform(lon, lat); xs, ys = np.asarray(xs), np.asarray(ys); px, py = [xs[0]], [ys[0]]
                for i in range(1, len(xs)):
                    n = max(1, int(math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]) / 3))
                    px += list(np.linspace(xs[i - 1], xs[i], n + 1)[1:]); py += list(np.linspace(ys[i - 1], ys[i], n + 1)[1:])
                px, py = np.array(px), np.array(py)
                W = from_bounds(px.min() - 80, py.min() - 80, px.max() + 80, py.max() + 80, T.transform).round_offsets().round_lengths()
                tci = T.read(window=W, boundless=True, fill_value=0).astype(np.float64); wt = T.window_transform(W)
            H, Wd = tci.shape[1:]
            def rd(band, rs):
                with rasterio.open(pre + band + '.tif') as S:
                    w2 = from_bounds(*rasterio.windows.bounds(W, T.transform), S.transform)
                    return S.read(1, window=w2, out_shape=(H, Wd), boundless=True, fill_value=0, resampling=rs).astype(np.float64)
            scl = rd('SCL', Resampling.nearest); b4 = rd('B04', Resampling.bilinear); b8 = rd('B08', Resampling.bilinear); b3 = rd('B03', Resampling.bilinear); b2 = rd('B02', Resampling.bilinear)
            off = 1000.0 if str(pr.get('s2:processing_baseline', '04.00')) >= '04.00' and not pr.get('earthsearch:boa_offset_applied', False) else 0.0
        except Exception as e:
            print(id, f['id'], 'cog', str(e)[:120], file=sys.stderr); continue
        c = ((px - wt.c) / wt.a).astype(int); r = ((py - wt.f) / wt.e).astype(int); ok = (c >= 0) & (c < Wd) & (r >= 0) & (r < H)
        road = np.zeros((H, Wd), bool); road[r[ok], c[ok]] = True
        ring = disk(road, 6.0) & ~disk(road, 1.5)   # 15-60 m from the centreline (10 m pixels)
        valid = ring & (tci.sum(0) > 0) & np.isin(scl, [4, 5, 6, 7, 11])
        b8 = b8 - off; b4 = b4 - off; b3 = b3 - off; b2 = b2 - off; ndvi = (b8 - b4) / np.maximum(b8 + b4, 1); RF = np.stack([b4, b3, b2]) / 10000.0
        bare = ring & (scl == 5) & (ndvi < 0.25) & (tci.sum(0) > 0)
        rec = dict(scene=f['id'], date=d[:10], cloud=round(pr['eo:cloud_cover'], 2), ring=int(ring.sum()), valid=int(valid.sum()), bare=int(bare.sum()),
                   snow=int((ring & (scl == 11)).sum()), veg=int((ring & (scl == 4)).sum()), ndvi=round(float(np.median(ndvi[valid])) if valid.any() else -1, 3))
        if bare.sum() >= 20:
            px_ = tci[:, bare].T; L = px_.mean(1); lo, hi = np.percentile(L, [15, 85]); k = (L >= lo) & (L <= hi)
            rec['rgb'] = [round(float(v), 1) for v in px_[k].mean(0)]; rec['refl'] = [round(float(v), 4) for v in RF[:, bare].T[k].mean(0)]; rec['off'] = off; rec['rgb_all'] = [round(float(v), 1) for v in px_.mean(0)]
        if bare.sum() < 50:   # too little bare ground by the road: the wider band (60-200 m), marked as such
            wide = disk(road, 20.0) & ~disk(road, 6.0) & (scl == 5) & (ndvi < 0.25) & (tci.sum(0) > 0); rec['bare_wide'] = int(wide.sum())
            if wide.sum() >= 50:
                px_ = tci[:, wide].T; L = px_.mean(1); lo, hi = np.percentile(L, [15, 85]); k = (L >= lo) & (L <= hi); rec['rgb_wide'] = [round(float(v), 1) for v in px_[k].mean(0)]; rec['refl_wide'] = [round(float(v), 4) for v in RF[:, wide].T[k].mean(0)]
        if valid.any(): rec['ring_rgb'] = [round(float(v), 1) for v in tci[:, valid].mean(1)]
        if best is None or rec['valid'] > best['valid']: best = rec
        if rec['valid'] >= 0.9 * ring.sum(): break
    print(id, best and {k: best[k] for k in ('scene', 'valid', 'bare') if k in best}, best and best.get('rgb'), file=sys.stderr)
    return id, best
ids = sys.argv[3].split(',') if len(sys.argv) > 3 else list(P)
with ThreadPoolExecutor(6) as ex: res = dict(ex.map(one, ids))
old = json.load(open(OUT)) if os.path.exists(OUT) else {}; old.update(res); json.dump(old, open(OUT, 'w'), indent=1)
