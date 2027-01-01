"""Zürich: what the public aerial image and height models say of the course's surroundings (swisstopo's open data on https://data.geo.admin.ch;
Source: Federal Office of Topography swisstopo): the colour of every pitched roof. Only numbers go into the game, no image.

  python3 tools/zurich/posnetek.py strehe <folder for the tiles>   -> tools/zurich/zurich-strehe.json
  python3 tools/zurich/posnetek.py zapisi                          -> js/data/zurich.js ('fac.rc'; build.py world writes the same)

Needs numpy, pillow and rasterio (it reads only the windows it needs, at 0.4 m; they are kept in the folder).
strehe: SWISSIMAGE 10 cm of 2025, per building of tools/zurich/zurich.json (bld) the pitched faces of its roof (zurich-stavbe.json; beyond it the
outline), 1.2 m in from their edges, the middle half of the pixels by brightness. The sun of the image comes from the roofs themselves (sun) and every
face's colour is brought to a flat one's light; its brightness to the game's by the sunlit asphalt of the race's road (GAIN).
Encoding: two characters a building (code; the alphabet of stavbe.py), two spaces where nothing was measured."""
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

def zapisi():
    p = os.path.join(ROOT, 'js', 'data', 'zurich.js'); t = open(p, encoding='utf8').read(); k = t.index('{', t.index('ZH_DATA')); head, D = t[:k], json.loads(t[k:].rstrip().rstrip(';'))
    D['fac']['rc'] = json.load(open(os.path.join(HERE, 'zurich-strehe.json')))
    open(p, 'w', encoding='utf8').write(head + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'); print('wrote', p, os.path.getsize(p) // 1024, 'KB')

if __name__ == '__main__':
    if sys.argv[1] == 'strehe':
        col = strehe(sys.argv[2])
        json.dump(''.join('  ' if c is None else code(calm(c * GAIN)) for c in col), open(os.path.join(HERE, 'zurich-strehe.json'), 'w')); print('measured', sum(c is not None for c in col), 'of', len(col))
    elif sys.argv[1] == 'zapisi': zapisi()
