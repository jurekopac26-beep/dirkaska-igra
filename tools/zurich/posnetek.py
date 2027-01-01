"""Zürich: what the public aerial image and height models say of the course's surroundings (swisstopo's open data on https://data.geo.admin.ch;
Source: Federal Office of Topography swisstopo): the colour of every pitched roof and the trees. Only numbers go into the game, no image.

  python3 tools/zurich/posnetek.py strehe <folder for the tiles>   -> tools/zurich/zurich-strehe.json
  python3 tools/zurich/posnetek.py drevesa <folder for the tiles>  -> tools/zurich/zurich-drevesa.json
  python3 tools/zurich/posnetek.py zapisi                          -> js/data/zurich.js ('fac.rc' and 'tm'; build.py world writes the same)

Needs numpy, pillow, scipy and rasterio (the tiles are read once, at 0.4-0.5 m, and kept in the folder).
strehe: SWISSIMAGE 10 cm of 2025, per building of tools/zurich/zurich.json (bld) the pitched faces of its roof (zurich-stavbe.json; beyond it the
outline), 1.2 m in from their edges, the middle half of the pixels by brightness. The sun of the image comes from the roofs themselves (sun) and every
face's colour is brought to a flat one's light; its brightness to the game's by the sunlit asphalt of the race's road (GAIN).
Encoding: two characters a building (code; the alphabet of stavbe.py), two spaces where nothing was measured.
drevesa: what stands over 2.5 m above the ground within 108 m of the course and is no house: the surface model of 2024 (swissSURFACE3D raster) less
the terrain of 2026 (swissALTI3D), both 0.5 m, without the houses (zurich-stavbe.json, OSM's outlines) and 1.5 m around them and without smooth things
(unmapped roofs, bridges: a crown is rough). Every cell climbs to its highest neighbour, a small top on to the highest within 1.5-3.7 m: a top with the
cells under it is a tree, its crown the circle of their area. Left out: masts and cranes (tall and thin), edges of roofs, what stands on the road or
on rails. Evergreen: green and dark in the image of 2025, taken without leaves. OSM's trees give their place and kind to the nearest top within 4 m;
one without a top is a young tree (4.5 m).
Encoding: [x0, z0, text], seven characters a tree: x and z (two each, 0.3 m), height (0.4 m), crown (0.3 m), kind (0 broadleaf, 1 plane, 2 conifer,
3 maple, 4 horse chestnut, 5 a broad evergreen; + 10: OSM's place)."""
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'zurich.json'))); LAT0, LON0 = J['lat0'], J['lon0']
A, E2 = 6378137.0, 0.00669437999014; W_ = 1 - E2 * math.sin(math.radians(LAT0)) ** 2; M, N, C = A * (1 - E2) / W_ ** 1.5, A / math.sqrt(W_), math.cos(math.radians(LAT0))
GAIN = 0.94   # the image's brightness -> a colour in the game: the race road's sunlit asphalt is 0.51 in the image and 0.59 on the game's screen, where a gravel roof of 0.6 shows as 0.74
LUM = np.array([0.3, 0.55, 0.15])

def lv95(x, z):   # the game's metres -> WGS84 -> LV95 (swisstopo's approximate formulas, ~1 m)
    la = LAT0 - np.degrees(np.asarray(z, float) / M); lo = LON0 + np.degrees(np.asarray(x, float) / (N * C)); p = (la * 3600 - 169028.66) / 1e4; l = (lo * 3600 - 26782.5) / 1e4
    return (2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3,
            1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3)

class Tiles:
    """a raster in 1 km tiles of LV95, read once at `px` metres a pixel and kept in `folder`"""
    def __init__(self, folder, url, px, bands, name):
        self.f, self.url, self.px, self.b, self.name, self.t = folder, url, px, bands, name, {}
    def tile(self, e, n):
        if (e, n) not in self.t:
            p = os.path.join(self.f, '%s-%d-%d.npy' % (self.name, e, n))
            if not os.path.exists(p):
                import rasterio
                os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR'); k = int(round(1000 / self.px))
                with rasterio.open('/vsicurl/' + self.url(e, n)) as d: q = d.read(self.b, out_shape=(len(self.b), k, k))
                np.save(p, q)
            self.t[(e, n)] = np.load(p, mmap_mode='r')
        return self.t[(e, n)]
    def at(self, x, z):   # the values at the game's points, [points, bands]
        E, No = lv95(x, z); te, tn = np.floor(E / 1000).astype(int), np.floor(No / 1000).astype(int); out = None
        for e, n in set(zip(te.ravel().tolist(), tn.ravel().tolist())):
            m = (te == e) & (tn == n); q = self.tile(e, n); k = q.shape[1]
            v = q[:, np.clip(((n + 1) * 1000 - No[m]) / self.px, 0, k - 1).astype(int), np.clip((E[m] - e * 1000) / self.px, 0, k - 1).astype(int)].T
            if out is None: out = np.zeros(E.shape + (q.shape[0],), v.dtype)
            out[m] = v
        return out

IMAGE = lambda e, n: 'https://data.geo.admin.ch/ch.swisstopo.swissimage-dop10/swissimage-dop10_2025_%d-%d/swissimage-dop10_2025_%d-%d_0.1_2056.tif' % (e, n, e, n)

CH = [chr(c) for c in range(35, 127) if c != 92][:90]; AB = {c: i for i, c in enumerate(CH)}
def faces(b, s):   # zurich-stavbe.json's roof: [slope in x, slope in z, [ring of points, ...]] (stavbe.py: the encoding)
    k = 0
    def nx():
        nonlocal k
        v = AB[s[k]] * 90 + AB[s[k + 1]]; k += 2; return v
    x0, z0 = b[0] + (nx() - 4050) / 10, b[1] + (nx() - 4050) / 10; nv, nf = nx(), nx(); V = [(x0 + nx() / 10, z0 + nx() / 10) for _ in range(nv)]; F = []
    for _ in range(nf):
        gx, gz = (nx() - 4050) / 500, (nx() - 4050) / 500; nx(); R = []
        for _ in range(nx()):
            r = []
            for _ in range(nx()):
                if nv > 90: r.append(V[nx()])
                else: r.append(V[AB[s[k]]]); k += 1
            R.append(r)
        F.append((gx, gz, R))
    return F

def mask(rings_list, px, edge):   # the points of a px grid inside the polygons, `edge` metres in from their common border
    from PIL import Image, ImageDraw, ImageFilter
    P = [p for R in rings_list for r in R for p in r]; x0, z0 = min(p[0] for p in P) - 2, min(p[1] for p in P) - 2
    w, h = int((max(p[0] for p in P) + 2 - x0) / px) + 1, int((max(p[1] for p in P) + 2 - z0) / px) + 1
    if w * h > 4e6: return None
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); T = lambda r: [((p[0] - x0) / px, (p[1] - z0) / px) for p in r]
    for R in rings_list:
        d.polygon(T(R[0]), fill=255)
        for r in R[1:]: d.polygon(T(r), fill=0)
    k = int(round(edge / px))
    if k: im = im.filter(ImageFilter.MinFilter(2 * k + 1))
    iz, ix = np.nonzero(np.asarray(im)); return x0 + (ix + 0.5) * px, z0 + (iz + 0.5) * px

def face_colour(v):   # the middle half by brightness: no skylights, no gutters, no chimneys' shade
    l = v @ LUM; a, b = np.percentile(l, [25, 75]); return v[(l >= a) & (l <= b)].mean(0)

def light(nr, s, k):   # how bright the image shows a face with the normal nr against a flat one: skylight 1 and the sun k times the cosine
    f = lambda n: 1 + k * np.clip(n @ s, 0, None); return f(nr) / f(np.array([0, 1, 0]))

def sun(B, nr, lum):   # the image's sun: the direction and strength under which the faces of one roof come out alike (most of them: the median)
    best = None; two = np.bincount(B)[B] > 1; B, nr, ll = B[two], nr[two], np.log(lum[two]); u, B = np.unique(B, return_inverse=True); c = np.bincount(B)
    for az in range(90, 275, 5):
        for el in range(20, 66, 5):
            s = np.array([math.sin(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el)), -math.cos(math.radians(az)) * math.cos(math.radians(el))])
            for k in (0.5, 1, 1.5, 2, 3, 4, 6):
                r = ll - np.log(light(nr, s, k)); r = np.median(np.abs(r - (np.bincount(B, r) / c)[B]))
                if best is None or r < best[0]: best = (r, az, el, k, s)
    print('sun: azimuth %d, height %d, %.1f x the sky; faces of a roof apart %.3f (without it %.3f)' % (best[1], best[2], best[3], best[0], np.median(np.abs(ll - (np.bincount(B, ll) / c)[B])))); return best[4], best[3]

def strehe(folder):
    T = Tiles(folder, IMAGE, 0.4, [1, 2, 3], 'posnetek'); RF = json.load(open(os.path.join(HERE, 'zurich-stavbe.json'))); O = {o[0]: o[1] for o in J['bldOutline']}
    RS = json.load(open(os.path.join(HERE, 'zurich-roof.json'))); B, NR, AR, CO, rest = [], [], [], [], {}
    ar = lambda R: abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(R[0], R[0][1:] + R[0][:1]))) / 2
    def look(G, es=(1.2, 0.8, 0.4)):
        for e in es:
            m = mask(G, 0.4, e)
            if m and len(m[0]) >= 25: return face_colour(T.at(*m).astype(float) / 255)
    for n, b in enumerate(J['bld']):
        if RF[n]:
            for gx, gz, R in faces(b, RF[n]):
                g = math.hypot(gx, gz); a = ar(R)
                if g >= 0.08 and a >= 8:
                    c = look([R])
                    if c is not None: q = math.hypot(1, g); B.append(n); NR.append([-gx / q, 1 / q, -gz / q]); AR.append(a); CO.append(c)
        elif RS[n] != '4':
            o = O.get(n); c, s = math.cos(b[4]), math.sin(b[4]); L, W = b[2] / 2, b[3] / 2
            r = list(zip(o[::2], o[1::2])) if o else [(b[0] + c * u * L - s * v * W, b[1] + s * u * L + c * v * W) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            rest[n] = look([[r]])
    B, NR, AR, CO = np.array(B), np.array(NR), np.array(AR), np.array(CO); s, k = sun(B, NR, CO @ LUM); F = CO / light(NR, s, k)[:, None]; col = [None] * len(J['bld'])
    for n in np.unique(B):
        m = B == n; w = AR[m] * (0.05 + np.clip(NR[m] @ s, 0, None)); col[n] = (F[m] * w[:, None]).sum(0) / w.sum()   # (the sunlit faces say more than the shaded ones)
    for n, c in rest.items(): col[n] = c
    return col

def calm(c):   # wet and smooth roofs mirror the sun to an eye straight above them: what is lighter than the asphalt's surroundings counts half
    l = float(c @ LUM); return c if l < 0.42 else c * ((0.42 + (l - 0.42) / 2) / l)

def code(c):   # brightness 0-27 (x 0.025), red less green and green less blue 0-16 (x 0.0125, from -0.075): one number, two characters
    l = min(27, max(0, round(float(c @ LUM) / 0.025))); u, v = (min(16, max(0, round((float(d) + 0.075) / 0.0125))) for d in (c[0] - c[1], c[1] - c[2])); q = (l * 17 + u) * 17 + v
    return CH[q // 90] + CH[q % 90]

HEIGHT = lambda c, f: lambda e, n: 'https://data.geo.admin.ch/%s/%s_%d-%d/%s_%d-%d_0.5_2056_5728.tif' % (c, f, e, n, f, e, n)
def heights(folder, R, PX):   # a PX grid within R of the line: the height of what stands on the ground (houses left out) and the metres to the nearest house
    from PIL import Image, ImageDraw
    import scipy.ndimage as nd
    SU, TE = Tiles(folder, HEIGHT('ch.swisstopo.swisssurface3d-raster', 'swisssurface3d-raster_2024'), PX, [1], 'vrh'), Tiles(folder, HEIGHT('ch.swisstopo.swissalti3d', 'swissalti3d_2026'), PX, [1], 'tla')
    L = np.array(J['line']).reshape(-1, 2); x0, z0 = L.min(0) - R; W, H = ((L.max(0) + R - (x0, z0)) / PX).astype(int); pt = lambda p: ((p[0] - x0) / PX, (p[1] - z0) / PX)
    draw = lambda: (lambda im: (im, ImageDraw.Draw(im)))(Image.new('L', (int(W), int(H))))
    im, d = draw(); d.line([pt(p) for p in np.vstack([L, L[:1]])], fill=1); D = nd.distance_transform_edt(np.asarray(im) == 0) * PX; near = D < R
    iz, ix = np.nonzero(near); gx, gz = x0 + (ix + 0.5) * PX, z0 + (iz + 0.5) * PX; C = np.zeros((H, W), np.float32); C[near] = SU.at(gx, gz)[:, 0] - TE.at(gx, gz)[:, 0]
    im, d = draw(); RF = json.load(open(os.path.join(HERE, 'zurich-stavbe.json'))); O = {o[0]: o[1] for o in J['bldOutline']}
    for n, b in enumerate(J['bld']):
        if RF[n]:
            for _, _, r in faces(b, RF[n]): d.polygon([pt(p) for p in r[0]], fill=1)
        if n in O: d.polygon([pt(p) for p in zip(O[n][::2], O[n][1::2])], fill=1)
        elif not RF[n]:
            c, s = math.cos(b[4]), math.sin(b[4]); d.polygon([pt((b[0] + c * u * b[2] / 2 - s * v * b[3] / 2, b[1] + s * u * b[2] / 2 + c * v * b[3] / 2)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))], fill=1)
    house = np.asarray(im) > 0; hd = nd.distance_transform_edt(~house) * PX; C[(hd <= 1.5) | ~near | (C < 0) | (C > 45)] = 0
    return nd, x0, z0, W, H, pt, draw, D, C, hd

def drevesa(folder, R=108, PX=0.5):
    nd, x0, z0, W, H, pt, draw, D, C, hd = heights(folder, R, PX); near = D < R
    im, d = draw()
    for r in J['rail']:
        if not r[2]: d.line([pt(p) for p in zip(r[3][::2], r[3][1::2])], fill=1)
    rails = nd.distance_transform_edt(np.asarray(im) == 0) * PX
    T = C > 2.5; lab, n = nd.label(T); i = np.arange(1, n + 1); rough = nd.uniform_filter(np.minimum(np.abs(nd.laplace(C)), 4), 9)
    ok = np.zeros(n + 1, bool); ok[1:] = (nd.sum(T, lab, i) * PX * PX > 4) & (nd.mean(rough, lab, i) > 0.35); T &= ok[lab]; F = nd.gaussian_filter(np.where(T, C, 0), 1.4)
    reach = lambda h: 1.5 if h < 6 else 2 if h < 10 else 2.6 if h < 15 else 3.1 if h < 20 else 3.7
    top = np.zeros_like(T)
    for a, b in ((2.5, 6), (6, 10), (10, 15), (15, 20), (20, 50)):
        r = reach(a); k = int(round(r / PX)); yy, xx = np.mgrid[-k:k + 1, -k:k + 1]; top |= (nd.maximum_filter(F, footprint=yy * yy + xx * xx <= (r / PX) ** 2) == F) & (F >= a) & (F < b) & T
    f = np.where(T, F, -1).astype(np.float32); best, to, me = f.copy(), np.arange(H * W).reshape(H, W), np.arange(H * W).reshape(H, W)
    cut = lambda q, n: (slice(max(0, q), n + min(0, q)), slice(max(0, -q), n + min(0, -q)))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            (ya, yb), (xa, xb) = cut(dy, H), cut(dx, W); g = (f[ya, xa] > best[yb, xb]) & T[yb, xb]; best[yb, xb][g] = f[ya, xa][g]; to[yb, xb][g] = me[ya, xa][g]
    p = to.ravel(); tops = np.flatnonzero(top.ravel()); isT = np.zeros(p.size, bool); isT[tops] = True
    for s in np.flatnonzero((p == np.arange(p.size)) & T.ravel() & ~isT):
        y, x = divmod(int(s), int(W)); r = int(round(reach(f[y, x]) / PX)); ya, xa = max(0, y - r), max(0, x - r); q = f[ya:y + r + 1, xa:x + r + 1]; k = int(q.argmax()); p[s] = (ya + k // q.shape[1]) * W + xa + k % q.shape[1]
    while True:
        q = p[p]
        if (q == p).all(): break
        p = q
    no = np.zeros(p.size, np.int32); no[tops] = np.arange(1, len(tops) + 1); cr = np.where(T, no[p].reshape(H, W), 0); i = np.arange(1, len(tops) + 1); ty, tx = np.divmod(tops, int(W))
    h = nd.maximum(C, cr, i); w = 2 * np.sqrt(nd.sum(cr > 0, cr, i) * PX * PX / math.pi); X = np.stack([x0 + (tx + 0.5) * PX, z0 + (ty + 0.5) * PX], 1)
    iz, ix = np.nonzero(cr); v = Tiles(folder, IMAGE, 0.4, [1, 2, 3], 'posnetek').at(x0 + (ix + 0.5) * PX, z0 + (iz + 0.5) * PX).astype(float) / 255; k = cr[iz, ix]
    rgb = np.stack([np.bincount(k, v[:, c], len(tops) + 1)[1:] for c in range(3)], 1) / np.maximum(1, np.bincount(k, minlength=len(tops) + 1)[1:, None])
    return {'X': X, 'h': h, 'w': w, 'axis': D[ty, tx], 'house': hd[ty, tx], 'rails': rails[ty, tx], 'rgb': rgb, 'x0': x0, 'z0': z0, 'C': C, 'cr': cr, 'near': near}

def izberi(q):   # which tops are trees, what kind, and OSM's trees among them: rows [x, z, height, crown, kind + 10 (OSM's place)]
    h, w, a, rgb = q['h'], q['w'], q['axis'], q['rgb']; l = rgb @ LUM; green = (rgb[:, 1] - (rgb[:, 0] + rgb[:, 2]) / 2) / np.maximum(l, 0.02)
    ok = (h > 3) & (w > 1.95) & (a > 4) & ~((h > 10) & (w < 0.22 * h)) & ~((h > 8) & (w < 4) & (q['house'] < 3)) & (q['rails'] > 1.6)
    ever = (green > 0.13) & (l < 0.42); kind = np.where(ever, np.where((h > 6) & (h > 1.3 * w), 2, 5), 0)
    T = [[float(x), float(z), float(hh), float(ww), int(k), 0] for (x, z), hh, ww, k in zip(q['X'][ok], h[ok], w[ok], kind[ok])]; P_ = np.array([t[:2] for t in T])
    O = {(round(t[0]), round(t[1])): (t[0], t[1], t[2]) for t in json.load(open(os.path.join(HERE, 'zurich-side.json')))['trees'] + J['trees']}; O = list(O.values()); C, cr = q['C'], q['cr']
    pair = sorted((float(d), i, j) for i, o in enumerate(O) for d_ in [np.hypot(P_[:, 0] - o[0], P_[:, 1] - o[1])] for j in np.flatnonzero(d_ < 4) for d in [d_[j]]); uo, ut, ct = set(), set(), [0, 0, 0]
    for d, i, j in pair:
        if i in uo or j in ut: continue
        uo.add(i); ut.add(j); k = {'p': 1, 'c': 2, 'm': 3, 'k': 4}.get(O[i][2]); T[j] = [O[i][0], O[i][1], T[j][2], T[j][3], T[j][4] if k is None else k, 1]; ct[0] += 1
    Q = np.array([T[j][:2] for j in sorted(ut)]); T = [t for j, t in enumerate(T) if j in ut or np.hypot(Q[:, 0] - t[0], Q[:, 1] - t[1]).min() > 2]
    for i, o in enumerate(O):   # OSM's trees without a top of their own: one under a neighbour's crown has the height measured there, else it is young
        if i in uo: continue
        y, x = int((o[1] - q['z0']) / 0.5), int((o[0] - q['x0']) / 0.5)
        if not (0 <= y < C.shape[0] and 0 <= x < C.shape[1]) or not q['near'][y, x]: continue
        hh, ww = (max(4.5, float(C[y, x])), max(2.5, 0.45 * float(C[y, x]))) if cr[y, x] else (4.5, 2.5); ct[1 if cr[y, x] else 2] += 1; T.append([o[0], o[1], hh, ww, {'p': 1, 'c': 2, 'm': 3, 'k': 4}.get(o[2], 0), 1])
    print(len(T), 'trees:', ct[0], "of OSM's with a top,", ct[1], 'under a crown,', ct[2], 'young; evergreen', sum(t[4] in (2, 5) for t in T)); return T

def tla(folder, R=96, C=4):   # the ground by cells of C metres within R of the line: 1 paved, 2 grass, 0 neither for certain (soil and leaves under trees, houses, water): [x0, z0, cells in a row, text]
    nd, x0, z0, W, H, pt, draw, D, _, hd = heights(folder, R, 0.5); near = D < R; IM = Tiles(folder, IMAGE, 0.4, [1, 2, 3], 'posnetek')
    im, d = draw()
    for _, f in igra()[1]['water']: d.polygon([pt(q) for q in zip(f[::2], f[1::2])], fill=1)
    hd[np.asarray(im) > 0] = 0; x0, z0 = math.floor(x0), math.floor(z0); nx, nz = W // (2 * C), H // (2 * C); q = (np.arange(10) + 0.5) * C / 10; K = np.zeros((nz, nx), np.uint8)
    at = lambda A, x, z: A[np.clip(((z - z0) * 2).astype(int), 0, H - 1), np.clip(((x - x0) * 2).astype(int), 0, W - 1)]
    jz, jx = np.nonzero(at(near, *[v.ravel() for v in np.meshgrid(x0 + (np.arange(nx) + 0.5) * C, z0 + (np.arange(nz) + 0.5) * C)]).reshape(nz, nx)); S = np.zeros((3, nz, nx))
    for o in range(0, len(jz), 8000):
        x, z = (x0 + jx[o:o + 8000] * C)[:, None, None] + q[None, None], (z0 + jz[o:o + 8000] * C)[:, None, None] + q[None, :, None]; x, z = [np.broadcast_to(v, (len(x), 10, 10)).ravel() for v in (x, z)]
        v = IM.at(x, z).astype(float); s = np.maximum(v.sum(1), 1); e, y = (2 * v[:, 1] - v[:, 0] - v[:, 2]) / s, (v[:, 0] - v[:, 2]) / s; ok = (at(hd, x, z) > 0.4) & (s > 60)   # (e: how green, y: how brown; in shade as in the sun)
        for k, f in enumerate((ok, ok & (e > 0.05), ok & (e < 0.03) & (y < 0.035))): S[k, jz[o:o + 8000], jx[o:o + 8000]] = f.reshape(-1, 100).sum(1)
    n, g, a = [nd.convolve(s, [[0.25, 0.5, 0.25], [0.5, 1, 0.5], [0.25, 0.5, 0.25]]) for s in S]; K[(n > 110) & (a > 0.6 * n)] = 1; K[(n > 110) & (g > 0.5 * n)] = 2; K[S[0] < 20] = 0
    k = K.ravel(); k = np.append(k.astype(int), np.zeros(-len(k) % 3, int)).reshape(-1, 3) @ [1, 4, 16]; out, i = [], 0   # (three cells a character; 64 and on: a run of empty characters, in base 26)
    while i < len(k):
        m = i
        while m < len(k) and not k[m]: m += 1
        if m == i: out.append(CH[k[i]]); i += 1; continue
        n, i = m - i, m
        while n: out.append(CH[64 + n % 26]); n //= 26
    print('cells', len(jz), 'paved', int((K == 1).sum()), 'grass', int((K == 2).sum())); return [x0, z0, int(nx), ''.join(out)], K

def igra(p=os.path.join(ROOT, 'js', 'data', 'zurich.js')):   # the game's own data: the text before them, the data, the file
    t = open(p, encoding='utf8').read(); k = t.index('{', t.index('ZH_DATA')); return t[:k], json.loads(t[k:].rstrip().rstrip(';')), p

def zapisi():
    head, D, p = igra()
    D['fac']['rc'] = json.load(open(os.path.join(HERE, 'zurich-strehe.json'))); D['tm'] = json.load(open(os.path.join(HERE, 'zurich-drevesa.json'))); D['tl'] = json.load(open(os.path.join(HERE, 'zurich-tla.json')))
    open(p, 'w', encoding='utf8').write(head + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'); print('wrote', p, os.path.getsize(p) // 1024, 'KB')

if __name__ == '__main__':
    if sys.argv[1] == 'strehe':
        col = strehe(sys.argv[2])
        json.dump(''.join('  ' if c is None else code(calm(c * GAIN)) for c in col), open(os.path.join(HERE, 'zurich-strehe.json'), 'w')); print('measured', sum(c is not None for c in col), 'of', len(col))
    elif sys.argv[1] == 'drevesa':
        T = izberi(drevesa(sys.argv[2])); x0, z0 = math.floor(min(t[0] for t in T)), math.floor(min(t[1] for t in T)); N2 = lambda v: CH[v // 90] + CH[v % 90]; N1 = lambda v: CH[min(89, max(0, int(round(v))))]
        json.dump([x0, z0, ''.join(N2(int(round((t[0] - x0) / 0.3))) + N2(int(round((t[1] - z0) / 0.3))) + N1(t[2] / 0.4) + N1(t[3] / 0.3) + CH[t[4] + 10 * t[5]] for t in T)], open(os.path.join(HERE, 'zurich-drevesa.json'), 'w'))
    elif sys.argv[1] == 'tla': json.dump(tla(sys.argv[2])[0], open(os.path.join(HERE, 'zurich-tla.json'), 'w'), ensure_ascii=False)
    elif sys.argv[1] == 'zapisi': zapisi()
