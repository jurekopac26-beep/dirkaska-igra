# Ronski ledenik od blizu (proga Furka, Švica; dodelava O-28-36): višine in led za js/world-furka-ledenik.js, led na obzorju za js/tracks/furka.js.
# Viri: swissALTI3D 2 m (© swisstopo, ploščice 2024–2025, data.geo.admin.ch, prosti podatki), swissTLM3D 2026-02 (© swisstopo, pokrovnost tal:
# obris ledenika in jezera, revizija 2025), Copernicus DEM GLO-30 (© DLR e.V. 2010–2014 in © Airbus Defence and Space GmbH 2014–2018, licenca
# Copernicus DEM; samo za raven, na katero se postavi blok), ESA WorldCover 2021 v200 (© ESA WorldCover project 2021, CC BY 4.0; gola tla
# in morene). Nič iz Googla. Branje po kosih prek tools/proga/lib.py; swissTLM3D se prebere enkrat (zip po kosih) v tools/proga/raw/.
#
# Mreža je poravnana z oddaljenim pogledom proge (farDem: x0 -9000, z0 -9500, celica 250 m): celica 250/6 m, tako da se robna oglišča
# ujemajo z oglišči oddaljene mreže (world-furka-ledenik.js tam zapolni luknjo brez šiva). Na oglišče: višina (2 bajta: lo + v / 2 m;
# swissALTI3D, glajen na celico in postavljen na raven Copernicusa ob ledeniku, na kateri je oddaljeni pogled), delež ledu (obris
# swissTLM3D, 4 x 4 vzorci: 0–255), voda (jezero pod ledenikom, swissTLM3D) in gola skala ali grušč (WorldCover 60 in tla, s katerih se je
# led umaknil po letu 2021: WorldCover jih ima še za led, swissTLM3D ne). Na obzorju (farDem.ice, farDem.lake) isti obrisi v oknu okoli ledenika.
#   python3 tools/furka-ledenik.py            (zapiše podatkovni del v js/world-furka-ledenik.js ter farDem.ice in farDem.lake v js/tracks/furka.js)
import io, json, math, os, re, struct, sys, urllib.request, zipfile
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proga'))
from lib import Geo, CopDEM, worldcover, cog, cog_window, http, b64, log, RAW   # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'js', 'world-furka-ledenik.js')
TRACK = os.path.join(ROOT, 'js', 'tracks', 'furka.js')
START = (46.57044, 8.39622)   # (izhodišče igre: startna črta, tools/proga/proge.json; nekaj metrov od zglajene črte)
FC = 250.0                    # (celica oddaljene mreže)
SUB = 6                       # (pod-celic na celico oddaljene mreže: 41,7 m)
X0, X1 = -1750.0, 500.0       # (od zahodnega boka doline do vzhodnega; jezik, ledni slap, spodnji del zgornjega ledenika)
Z0, Z1 = -4750.0, -1000.0     # (od ledenega slapu pod Dammastockom do jezera)
WIN = (-4000.0, 4000.0, -10000.0, 1500.0)   # (okno swissTLM3D: x, z; ves Ronski ledenik in ledeniki okoli prelaza)
TLM = 'https://data.geo.admin.ch/ch.swisstopo.swisstlm3d/swisstlm3d_2026-02/swisstlm3d_2026-02_2056_5728.shp.zip'
ICE, WAT = ('Gletscher', 'Schneefeld Toteis'), ('Stehende Gewaesser',)

def lv95(lat, lon):
    """WGS84 -> LV95 (swisstopo's approximate formulas, about 1 m)."""
    p = (np.asarray(lat) * 3600 - 169028.66) / 10000; l = (np.asarray(lon) * 3600 - 26782.5) / 10000
    E = 2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3
    N = 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3
    return E, N

class _Range(io.RawIOBase):   # (a remote file read by HTTP ranges, for zipfile)
    def __init__(s, url):
        s.url = url; s.p = 0
        s.n = int(urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=60).headers['Content-Length'])
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else (s.p + o if w == 1 else s.n + o); return s.p
    def readinto(s, b):
        if s.p >= s.n: return 0
        d = http(s.url, (s.p, min(s.n, s.p + max(len(b), 1 << 20)) - 1)); k = min(len(b), len(d)); b[:k] = d[:k]; s.p += k; return k

def tlm_polys():
    """swissTLM3D's land cover in the window: [(kind, revision year, rings in LV95)] (read once, kept in tools/proga/raw/)."""
    key = os.path.join(RAW, 'furka-tlm3d-2026-02.json')
    if os.path.exists(key): return json.load(open(key))
    E0, N0 = lv95(*START); bb = (E0 + WIN[0], N0 - WIN[3], E0 + WIN[1], N0 - WIN[2])
    z = zipfile.ZipFile(io.BufferedReader(_Range(TLM), buffer_size=1 << 20)); out = []
    for part in ('OST', 'WEST'):
        base = 'TLM_BB\\swissTLM3D_TLM_BODENBEDECKUNG_%s' % part
        d = z.read(base + '.dbf'); nrec, hl, rl = struct.unpack('<IHH', d[4:12]); fields = []; o = 32
        while d[o] != 0x0D: fields.append((d[o:o + 11].split(b'\0')[0].decode(), d[o + 16])); o += 32
        def rec(i):
            r = d[hl + i * rl + 1:hl + (i + 1) * rl]; a = {}; p = 0
            for nm, fl in fields: a[nm] = r[p:p + fl].decode('utf-8', 'replace').strip(); p += fl
            return a
        f = z.open(base + '.shp'); f.read(100)
        while True:
            rh = f.read(8)
            if len(rh) < 8: break
            num, ln = struct.unpack('>II', rh); c = f.read(ln * 2)
            st, xa, ya, xb, yb = struct.unpack('<i4d', c[:36])
            if not (xb > bb[0] and xa < bb[2] and yb > bb[1] and ya < bb[3]): continue
            at = rec(num - 1)
            if at['OBJEKTART'] not in ICE + WAT: continue
            npt, n2 = struct.unpack('<ii', c[36:44]); parts = struct.unpack('<%di' % npt, c[44:44 + 4 * npt]); P = 44 + 4 * npt
            pts = struct.unpack('<%dd' % (2 * n2), c[P:P + 16 * n2])
            rings = [[[round(pts[2 * k], 2), round(pts[2 * k + 1], 2)] for k in range(parts[q], parts[q + 1] if q + 1 < npt else n2)] for q in range(npt)]
            out.append([at['OBJEKTART'], at['REVISION_J'], rings])
        log('swissTLM3D %s: %d ploskev v oknu' % (part, len(out)))
    json.dump(out, open(key, 'w')); return out

def inside(E, N, polys, kinds):
    """Whether each point (E, N) lies in one of the polygons of the given kinds (even-odd over each polygon's rings, holes out)."""
    m = np.zeros(E.shape, bool)
    for k, _, rings in polys:
        if k not in kinds: continue
        R = np.concatenate([np.asarray(r) for r in rings])
        sel = (E >= R[:, 0].min()) & (E <= R[:, 0].max()) & (N >= R[:, 1].min()) & (N <= R[:, 1].max())
        if not sel.any(): continue
        e, n = E[sel], N[sel]; odd = np.zeros(e.shape, bool)
        for r in rings:
            r = np.asarray(r); a, b = r, np.roll(r, -1, 0)
            for (ax, ay), (bx, by) in zip(a, b):
                if ay == by: continue
                cr = ((ay > n) != (by > n)) & (e < ax + (n - ay) * (bx - ax) / (by - ay))
                odd ^= cr
        m[sel] |= odd
    return m

def swissalti3d(E0, N0, E1, N1):
    """swissALTI3D 2 m over the LV95 box: the newest 1 km tile of each, mosaicked; (array, e0, n1) with the top-left corner in metres."""
    la, lo = Geo(*START).to_ll(np.array([X0 - 200, X1 + 200, X0 - 200, X1 + 200]), np.array([Z0 - 200, Z0 - 200, Z1 + 200, Z1 + 200]))
    url = 'https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items?bbox=%f,%f,%f,%f&limit=100' % (lo.min(), la.min(), lo.max(), la.max())
    tiles = {}
    while url:
        j = json.loads(http(url))
        for it in j['features']:
            for a in it['assets'].values():
                m = re.search(r'_(\d{4})_(\d{4})-(\d{4})_2_2056_5728\.tif$', a['href'])
                if m and (lambda k: k not in tiles or tiles[k][0] < m.group(1))((int(m.group(2)), int(m.group(3)))):
                    tiles[(int(m.group(2)), int(m.group(3)))] = (m.group(1), a['href'])
        url = next((l['href'] for l in j.get('links', []) if l.get('rel') == 'next'), None)
    e0 = min(k[0] for k in tiles); e1 = max(k[0] for k in tiles) + 1; n0 = min(k[1] for k in tiles); n1 = max(k[1] for k in tiles) + 1
    A = np.full(((n1 - n0) * 500, (e1 - e0) * 500), np.nan, np.float32)
    for (e, n), (y, href) in tiles.items():
        page = cog(href)[0]; a = cog_window(href, 0, page.imagelength, 0, page.imagewidth).astype(np.float32); a[a < -1000] = np.nan
        r = (n1 - 1 - n) * 500; c = (e - e0) * 500; A[r:r + 500, c:c + 500] = a[:500, :500]
    log('swissALTI3D: %d ploščic (%s)' % (len(tiles), ', '.join(sorted(set(v[0] for v in tiles.values())))))
    return A, e0 * 1000.0, n1 * 1000.0

def sample(A, e0, n1, E, N, cell):
    """The model's height at (E, N), averaged over the node's cell (a Gaussian of a third of the cell), bilinear between its 2 m pixels."""
    from scipy import ndimage
    nan = np.isnan(A); S = ndimage.gaussian_filter(np.where(nan, np.nanmean(A), A), cell / 3 / 2, mode='nearest'); S[nan] = np.nan
    c = (E - e0) / 2 - 0.5; r = (n1 - N) / 2 - 0.5
    r = np.clip(r, 0, S.shape[0] - 1.001); c = np.clip(c, 0, S.shape[1] - 1.001); i = np.floor(r).astype(int); j = np.floor(c).astype(int); u = r - i; v = c - j
    return (S[i, j] * (1 - v) + S[i, j + 1] * v) * (1 - u) + (S[i + 1, j] * (1 - v) + S[i + 1, j + 1] * v) * u

def far_cover(G, polys):
    """farDem.ice and farDem.lake anew in the window (swissTLM3D's glaciers and firn fields, its standing waters at each node), WorldCover's
    as they were outside it."""
    src = open(TRACK, encoding='utf-8').read(); m = re.search(r'^    farDem: (\{.*\}),\n', src, re.M); D = json.loads(m.group(1))
    GX, GZ = np.meshgrid(D['x0'] + np.arange(D['nx']) * D['cell'], D['z0'] + np.arange(D['nz']) * D['cell'])
    E, N = lv95(*G.to_ll(GX, GZ)); win = (GX >= WIN[0]) & (GX <= WIN[1]) & (GZ >= WIN[2]) & (GZ <= WIN[3])
    for key, kinds, name in (('ice', ICE, 'led'), ('lake', WAT, 'voda')):
        old = np.zeros(D['nx'] * D['nz'], bool); p = 0; v = False
        for k in D[key]: old[p:p + k] = v; p += k; v = not v
        old = old.reshape(D['nz'], D['nx'])
        new = np.where(win, inside(E, N, polys, kinds), old)
        runs = []; cur = False; k = 0
        for w in new.ravel():
            if bool(w) != cur: runs.append(k); k = 0; cur = not cur
            k += 1
        runs.append(k)
        log('obzorje: %s na %d -> %d vozliščih v oknu (%d zunaj nespremenjenih)' % (name, int(old[win].sum()), int(new[win].sum()), int(old[~win].sum())))
        D[key] = runs
    src2 = src[:m.start(1)] + json.dumps(D, separators=(',', ':')) + src[m.end(1):]
    open(TRACK, 'w', encoding='utf-8').write(src2)

def main():
    G = Geo(*START); cell = FC / SUB; polys = tlm_polys()
    nx = int(round((X1 - X0) / cell)) + 1; nz = int(round((Z1 - Z0) / cell)) + 1
    GX, GZ = np.meshgrid(X0 + np.arange(nx) * cell, Z0 + np.arange(nz) * cell)
    la, lo = G.to_ll(GX, GZ); E, N = lv95(la, lo)
    D = CopDEM(float(la.min()) - 0.005, float(lo.min()) - 0.005, float(la.max()) + 0.005, float(lo.max()) + 0.005)
    Hc = np.nan_to_num(D.sample(la, lo), nan=0.0)
    A, e0, n1 = swissalti3d(E.min(), N.min(), E.max(), N.max()); Ha = sample(A, e0, n1, E, N, cell)
    ice = np.zeros(GX.shape); wat = np.zeros(GX.shape); bare = np.zeros(GX.shape); was = np.zeros(GX.shape)
    for a in range(4):
        for b in range(4):
            ox, oz = (a - 1.5) * cell / 4, (b - 1.5) * cell / 4
            sa, so = G.to_ll(GX + ox, GZ + oz); se, sn = lv95(sa, so); wc = worldcover(sa, so)
            i_ = inside(se, sn, polys, ICE); w_ = inside(se, sn, polys, WAT)
            ice += i_ / 16; wat += w_ / 16; was += (wc == 70) / 16
            bare += ((wc == 60) | ((wc == 70) & ~i_ & ~w_)) / 16
    # (the level: swissALTI3D set onto Copernicus's, which the far view round the block has, by the median over the ground the ice left alone)
    firm = (ice < 0.02) & (was < 0.02) & (wat < 0.02) & ~np.isnan(Ha)
    off = float(np.median((Ha - Hc)[firm])); H = np.where(np.isnan(Ha), Hc, Ha - off)
    dI = (Ha - off - Hc)[ice > 0.5]
    log('raven: swissALTI3D %.2f m nad Copernicusom (mediana na %d vozliščih brez ledu, razpon 5–95 %% %.1f do %.1f m); na ledu po tem %.1f m '
        '(mediana; led se je tanjšal)' % (off, int(firm.sum()), *np.percentile((Ha - Hc)[firm] - off, [5, 95]), float(np.median(dI))))
    lo_ = int(math.floor(H.min() / 10) * 10)
    v = np.clip(np.round((H - lo_) * 2), 0, 65535).astype('>u2')
    q = lambda m: np.clip(np.round(m * 255), 0, 255).astype(np.uint8)
    data = {'x0': X0, 'z0': Z0, 'nx': nx, 'nz': nz, 'cell': cell, 'lo': lo_, 'h': b64(v.tobytes()), 'ice': b64(q(ice).tobytes()),
            'wat': b64(q(wat).tobytes()), 'bare': b64(q(bare).tobytes())}
    # (the glacier as a whole, for the record: its area, its length north to south and the tongue's front)
    ar = lambda r: 0.5 * abs(sum(r[i][0] * r[i - 1][1] - r[i - 1][0] * r[i][1] for i in range(len(r))))
    big = max((p for p in polys if p[0] == 'Gletscher'), key=lambda p: ar(p[2][0]))
    E0, N0 = lv95(*START); R0 = np.asarray(big[2][0])
    log('Ronski ledenik (swissTLM3D, revizija %s): %.2f km2, od z %.0f do %.0f m (%.1f km), jezero %.0f ha' % (
        big[1], (ar(big[2][0]) - sum(ar(r) for r in big[2][1:])) / 1e6, N0 - R0[:, 1].max(), N0 - R0[:, 1].min(), (R0[:, 1].max() - R0[:, 1].min()) / 1000,
        max(ar(p[2][0]) for p in polys if p[0] in WAT and abs(np.mean(np.asarray(p[2][0])[:, 0]) - E0 + 1000) < 800) / 1e4))
    log('ledenik: %d x %d oglišč, %.0f–%.0f m, led %.0f %% (prej WorldCover %.0f %%), voda %.1f %%' % (
        nx, nz, H.min(), H.max(), 100 * (ice > 0.5).mean(), 100 * (was > 0.5).mean(), 100 * (wat > 0.5).mean()))
    js = '  const LD = ' + str(data).replace("'", '"') + ';'
    src = open(OUT, encoding='utf-8').read()
    src2 = re.sub(r'(// podatki \(tools/furka-ledenik\.py\)\n).*?(\n  // konec podatkov)', lambda m: m.group(1) + js + m.group(2), src, flags=re.S)
    if src2 == src and js not in src: sys.exit('ni oznak podatkov v ' + OUT)
    open(OUT, 'w', encoding='utf-8').write(src2); log('zapisano', OUT)
    far_cover(G, polys); log('zapisano', TRACK)

if __name__ == '__main__':
    main()
