# El Jem's ground and road heights corrected for the town's houses (O-3-3, December 2026; docs/proge/eljem.md, »Primerjava z viri«).
# tools/proga-podatki.py takes the ground as the Copernicus surface model (GLO-30) less 0.8 x the share of each cell under OSM roofs x 9 m
# (untagged): 7.2 m on a cell full of roofs. A regression of the surface model on the roof share (a plane + the share, in windows of 300-600 m,
# 31-88 windows, tools/eljem/visine.py --kalibracija) gives only ~1.3 m for El Jem's low houses on 30 m cells, so the road through the dense
# town came out 3-4 m too low. This adds back (7.2 - K) x the share under houses (OSM buildings up to BIG m², not the amphitheatre and the
# other large ones, whose height the old term underrates anyway) to dem.png and to hRaw, and smooths the road anew as road_heights does.
# Sources: Copernicus DEM GLO-30, OSM buildings (via Overture Maps 2026-10-21, ODbL: only those from OSM), ESA WorldCover 2021 (the calibration).
#   python3 -I tools/eljem/visine.py               (writes tools/eljem/eljem.json and dem.png; then build.py track and world)
#   python3 -I tools/eljem/visine.py --kalibracija (only prints K from the regression)
#   python3 -I tools/eljem/visine.py --suho        (prints the change, writes nothing)
# Run it once on the data from proga-podatki.py: it reads OLD below to know what it is correcting (eljem.json's about.dem says if it was done).
import os, sys, json, pickle
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'proga'))
from lib import Geo, CopDEM, RAW, overture, worldcover
import numpy as np
from scipy import ndimage
from shapely import wkb
from PIL import Image, ImageDraw

OLD = 0.8 * 9.0   # m on a cell full of roofs: what proga-podatki.py took off
K = 1.3           # m on a cell full of roofs: the regression (windows 300 / 450 / 600 m: 1.21 / 1.34 / 1.24, medians 1.27 / 1.30 / 1.22)
BIG = 3000.0      # m²: larger buildings keep the old term (the amphitheatre 14 800 m², 35 m high)
MAXG = 0.12       # as in tools/eljem/config.json (proga-podatki.py's road_heights)
TAG = 'houses corrected: +(7.2 - %.1f) m x the roof share (tools/eljem/visine.py)' % K

J_PATH = os.path.join(HERE, 'eljem.json'); DEM_PATH = os.path.join(HERE, 'dem.png')
J = json.load(open(J_PATH)); CFG = json.load(open(os.path.join(HERE, 'config.json')))
G = Geo(J['lat0'], J['lon0']); STEP = J['step']; LINE = np.array(J['line'], float).reshape(-1, 2)
la0, lo0, la1, lo1 = CFG['box']
S8 = 8   # the roofs rasterised at 1/8 of a cell

def grid():
    """the surface model's 1-arc-second cells over the box (row 0 north) and the share of each under OSM roofs: (small, big) buildings."""
    lats = np.arange(la1, la0, -1 / 3600) - 0.5 / 3600; lons = np.arange(lo0, lo1, 1 / 3600) + 0.5 / 3600
    LA, LO = np.meshgrid(lats, lons, indexing='ij'); H, W = LA.shape
    B = overture('buildings', 'building', CFG['box'], None, 'eljem') if not os.path.exists(os.path.join(RAW, 'ov-eljem-building.pkl')) \
        else pickle.load(open(os.path.join(RAW, 'ov-eljem-building.pkl'), 'rb'))
    imgs = [Image.new('F', (W * S8, H * S8), 0.0) for _ in range(2)]; drs = [ImageDraw.Draw(i) for i in imgs]
    for b in B:
        if (b.get('sources') or [{}])[0].get('dataset') != 'OpenStreetMap': continue   # (not the ML footprints)
        g = wkb.loads(b['geometry'])
        for p in getattr(g, 'geoms', [g]):
            c = np.array(p.exterior.coords); x, z = G.to_xz(c[:, 1], c[:, 0])
            area = 0.5 * abs(np.dot(x, np.roll(z, 1)) - np.dot(z, np.roll(x, 1)))
            drs[int(area > BIG)].polygon([((lo - lo0) * 3600 * S8, (la1 - la) * 3600 * S8) for lo, la in c], fill=1.0)
    sh = [np.asarray(i, np.float32).reshape(H, S8, W, S8).mean(axis=(1, 3)) for i in imgs]
    return LA, LO, sh[0], sh[1]

def sampler(a):
    """bilinear in a grid() array at game x, z."""
    def f(x, z):
        lat, lon = G.to_ll(np.asarray(x, float), np.asarray(z, float))
        r = (la1 - lat) * 3600 - 0.5; c = (lon - lo0) * 3600 - 0.5
        return ndimage.map_coordinates(a, [np.ravel(r), np.ravel(c)], order=1, mode='nearest').reshape(np.shape(x))
    return f

def normals(line):
    t = np.gradient(line, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); return np.stack([-t[:, 1], t[:, 0]], 1)

def limit_grade(h, lim):   # (proga-podatki.py's, the open road)
    h = h.copy()
    for _ in range(2000):
        g = np.diff(h) / STEP; ex = np.sign(g) * np.maximum(np.abs(g) - lim, 0) * STEP
        if not len(ex) or np.abs(ex).max() < 0.005: break
        h[:-1] += ex * 0.5; h[1:] -= ex * 0.5
    return h

def smooth(h0):   # (proga-podatki.py's road_heights after the cross samples: no bridges on this road)
    m = 'nearest'
    h1 = ndimage.grey_closing(h0, size=int(60 / STEP) | 1, mode=m)
    h1 = ndimage.median_filter(h1, size=7, mode=m)
    h2 = ndimage.gaussian_filter1d(h1, 15 / STEP, mode=m)
    h2 = limit_grade(h2, MAXG)
    return ndimage.gaussian_filter1d(h2, 5 / STEP, mode=m)

def calibrate(LA, LO, small, big):
    dsm = CopDEM(la0, lo0, la1, lo1).sample(LA.ravel(), LO.ravel()).reshape(LA.shape)
    wc = worldcover(LA.ravel(), LO.ravel()).reshape(LA.shape); x, z = G.to_xz(LA, LO)
    use = (wc != 10) & (big < 0.01); share = small   # (not the trees, not the large buildings)
    for W_ in (300, 450, 600):
        ks = []; ws = []
        for cx in np.arange(x.min(), x.max(), W_ / 2):
            for cz in np.arange(z.min(), z.max(), W_ / 2):
                m = use & (abs(x - cx) < W_ / 2) & (abs(z - cz) < W_ / 2)
                if m.sum() < 40 or share[m].std() < 0.12: continue
                A = np.c_[np.ones(m.sum()), x[m] - cx, z[m] - cz, share[m]]
                c, *_ = np.linalg.lstsq(A, dsm[m], rcond=None); ks.append(c[3]); ws.append(share[m].var() * m.sum())
        ks = np.array(ks); ws = np.array(ws)
        print('window %d m: %d windows, K weighted %.2f, median %.2f' % (W_, len(ks), (ks * ws).sum() / ws.sum(), np.median(ks)))

def main():
    LA, LO, small, big = grid()
    if '--kalibracija' in sys.argv: return calibrate(LA, LO, small, big)
    if TAG in J['grids']['dem'].get('what', ''): sys.exit('already corrected (eljem.json: grids.dem.what); run proga-podatki.py anew first')
    d = sampler((OLD - K) * small)
    # the road: the same 5 cross samples as road_heights, their median added to hRaw
    Nr = normals(LINE); dl = np.median(np.stack([d(*(LINE + Nr * o).T) for o in (-8, -4, 0, 4, 8)]), 0)
    hr0 = np.array(J['hRaw']); hr = hr0 + dl; h = smooth(hr); hold = np.array(J['h']); s = np.arange(len(h)) * STEP
    # the ground near the road
    gi = J['grids']['dem']; img = np.asarray(Image.open(DEM_PATH)).astype(np.float64) / 10 - 100
    X, Z = np.meshgrid(gi['x0'] + (np.arange(gi['nx']) + 0.5) * gi['cell'], gi['z0'] + (np.arange(gi['nz']) + 0.5) * gi['cell'])
    dg = d(X, Z); g = img + dg
    print('road: +%.2f m mean, +%.2f max (s %.0f); h %.1f..%.1f -> %.1f..%.1f' % (dl.mean(), dl.max(), s[dl.argmax()], hold.min(), hold.max(), h.min(), h.max()))
    for k in range(0, len(h), 20): print('  s %5.0f  hRaw %6.1f -> %6.1f   h %6.1f -> %6.1f' % (s[k], hr0[k], hr[k], hold[k], h[k]))
    print('ground: +%.2f m mean, +%.2f max over %d cells' % (dg.mean(), dg.max(), dg.size))
    if '--suho' in sys.argv: return
    Image.fromarray(np.clip(np.round((g + 100) * 10), 0, 65535).astype(np.uint16)).save(DEM_PATH, optimize=True)
    J['h'] = [round(float(v), 1) for v in h]; J['hRaw'] = [round(float(v), 1) for v in hr]
    gi['what'] = gi['what'] + '; ' + TAG
    J['about']['h'] = J['about']['h'] + '; ' + TAG
    with open(J_PATH, 'w') as f:   # (proga-podatki.py's layout: a key a line)
        f.write('{\n' + ',\n'.join(json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in J.items()) + '\n}\n')
    print('wrote', J_PATH, DEM_PATH)

if __name__ == '__main__': main()
