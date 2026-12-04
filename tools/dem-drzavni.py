#!/usr/bin/env python3
"""Teren ob progi iz državnih višinskih modelov (realizem, 4. 12.).

Prenese digitalni model reliéfa (golo zemljišče, brez dreves in stavb) za okvir proge, ga povpreči na 16 m celice v okviru
proge (x vzhod, z jug, izhodišče lat0/lon0, kot `Frame` v tools/proga-podatki.py) in zapiše tools/<id>/dmr.png v kodiranju
dem.png (uint16 (h + 100) * 10, vrstica 0 = sever) ter vnos 'dmr' v tools/<id>/<id>.json. Gradnja proge (tools/<id>/build.py)
ga uporabi samo za teren ob cesti in pobočja; profil ceste (J['h']) ostane, kot je.

Višinski datum: državni modeli so v svojih datumih (Bpv, NAP, DHHN2016), profil ceste v EGM2008 (Copernicus). Mreža se zato
premakne za mediano razlike (model - profil) vzdolž ceste, da se teren ob cesti ujema s cesto; premik se zapiše v vnos.

Viri (licence v README.md, »Zasluge«):
  cuzk  ČÚZK, DMR 5G (ags.cuzk.cz, ImageServer, S-JTSK / Křovák EPSG:5514, 2 m), CC BY 4.0
  ahn   Rijkswaterstaat / Het Waterschapshuis, AHN4 DTM 0,5 m (service.pdok.nl WCS, RD EPSG:28992), CC0 1.0
  rlp   © GeoBasis-DE / LVermGeoRP 2026, DGM1 (geobasis-rlp.de, ploščice 1 km, UTM 32 EPSG:25832, 1 m, DHHN2016), dl-de/by-2-0

Uporaba:  python3 -I tools/dem-drzavni.py <id> <cuzk|ahn> [--raw MAPA]
          python3 -I tools/dem-drzavni.py nring rlp [--raw MAPA]   (proga brez gradnje: samo vrednosti mreže dem v js/tracks/nring.js,
                                                                     isti okvir, celica in koraki)
"""
import io, json, math, os, sys, urllib.parse, urllib.request
import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy import ndimage
import tifffile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = 16.0          # celica mreže (m), kot dem v js/tracks/<id>.js
SUB = (-6, -2, 2, 6)  # 4 x 4 vzorci na celico: povprečje ploskve 16 x 16 m okrog vozlišča
RES = 2.0         # ločljivost prenosa (m)

SRC = {
    'cuzk': dict(epsg=5514, what='ČÚZK DMR 5G (golo zemljišče, 2 m, Bpv), © ČÚZK, CC BY 4.0'),
    'ahn': dict(epsg=28992, what='AHN4 DTM 0,5 m (golo zemljišče, NAP), Rijkswaterstaat / Het Waterschapshuis, CC0 1.0'),
    'rlp': dict(epsg=25832, what='DGM1 (golo zemljišče, 1 m, DHHN2016), © GeoBasis-DE / LVermGeoRP 2026, dl-de/by-2-0'),
}
# proge brez tools/<id>/build.py: izhodišče okvira (js/geo.js), datoteka proge
JS = {'nring': dict(lat0=50.33792, lon0=6.950668, js='js/tracks/nring.js', h='NRING_H')}


def radii(lat0):   # -> (M, N * cos lat0), kot Frame v tools/proga-podatki.py
    a, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f); s = math.sin(math.radians(lat0)); w = 1 - e2 * s * s
    return a * (1 - e2) / w ** 1.5, a / math.sqrt(w) * math.cos(math.radians(lat0))


def frame(lat0, lon0):
    M, Nc = radii(lat0); N, c = Nc, 1.0
    return lambda x, z: (lat0 - np.degrees(np.asarray(z) / M), lon0 + np.degrees(np.asarray(x) / (N * c)))


def get(url, raw, name):
    p = os.path.join(raw, name)
    if not os.path.exists(p):
        req = urllib.request.Request(url, headers={'User-Agent': 'dem-fetch/1.0'})
        with urllib.request.urlopen(req, timeout=300) as r: data = r.read()
        open(p, 'wb').write(data)
    return open(p, 'rb').read()


def fetch(src, bx, raw, tid):
    """bx = (xmin, ymin, xmax, ymax) v CRS vira -> (višine float32, xmin, ymax, ločljivost); vrstica 0 = sever, NaN = ni podatka"""
    xmin, ymin, xmax, ymax = [math.floor(v / RES) * RES if k < 2 else math.ceil(v / RES) * RES for k, v in enumerate(bx)]
    w = int(round((xmax - xmin) / RES)); h = int(round((ymax - ymin) / RES))
    if src == 'cuzk':
        q = dict(bbox='%r,%r,%r,%r' % (xmin, ymin, xmax, ymax), bboxSR=5514, imageSR=5514, size='%d,%d' % (w, h), format='tiff',
                 pixelType='F32', interpolation='RSP_BilinearInterpolation', f='image')
        b = get('https://ags.cuzk.cz/arcgis/rest/services/3D/dmr5g/ImageServer/exportImage?' + urllib.parse.urlencode(q), raw,
                '%s-cuzk.tif' % tid)
    elif src == 'rlp':   # ploščice 1 x 1 km po 1 m (vozlišča na pol metra), povprečje 2 x 2 -> 2 m
        a = np.full((h, w), np.nan, np.float32)
        for ke in range(int(xmin // 1000), int(math.ceil(xmax / 1000))):
            for kn in range(int(ymin // 1000), int(math.ceil(ymax / 1000))):
                name = 'dgm1_32_%d_%d_1_rp_2025.tif' % (ke, kn)
                t = tifffile.imread(io.BytesIO(get('https://geobasis-rlp.de/data/dgm1/current/tif/' + name, raw, name))).astype(np.float32)
                assert t.shape == (1000, 1000), (name, t.shape)
                t = t.reshape(500, 2, 500, 2).mean((1, 3))   # vrstica 0 = sever (N = kn*1000 + 1000)
                c0 = int(round((ke * 1000 - xmin) / RES)); r0 = int(round((ymax - (kn + 1) * 1000) / RES))
                rs, cs = max(0, -r0), max(0, -c0); re_, ce = min(500, h - r0), min(500, w - c0)
                if re_ > rs and ce > cs: a[r0 + rs:r0 + re_, c0 + cs:c0 + ce] = t[rs:re_, cs:ce]
        a[(a < -500) | (a > 9000)] = np.nan
        return a, xmin, ymax, RES
    else:
        q = [('service', 'WCS'), ('request', 'GetCoverage'), ('version', '2.0.1'), ('coverageId', 'dtm_05m'),
             ('subset', 'x(%r,%r)' % (xmin, xmax)), ('subset', 'y(%r,%r)' % (ymin, ymax)), ('format', 'image/tiff'),
             ('scalesize', 'x(%d),y(%d)' % (w, h))]
        b = get('https://service.pdok.nl/rws/ahn/wcs/v1_0?' + urllib.parse.urlencode(q), raw, '%s-ahn.tif' % tid)
    a = tifffile.imread(io.BytesIO(b)).astype(np.float32)
    if a.ndim == 3: a = a[..., 0]
    assert a.shape == (h, w), (a.shape, h, w)
    a[(a < -500) | (a > 9000) | ~np.isfinite(a)] = np.nan
    return a, xmin, ymax, (xmax - xmin) / w


def main_js(tid, src, raw):
    """proga brez gradnje: nove vrednosti v obstoječi mreži dem (isti x0, z0, nx, nz, celica, lo, step), povprečje celice"""
    import base64, re
    cfg = JS[tid]; jp = os.path.join(ROOT, cfg['js']); s = open(jp).read()
    m = re.search(r"dem: \{ x0: (-?[\d.]+), z0: (-?[\d.]+), nx: (\d+), nz: (\d+), cell: ([\d.]+), lo: (-?[\d.]+), step: ([\d.]+), b64: '([^']*)'", s)
    x0, z0, nx, nz, cell, lo, step = [float(v) for v in m.groups()[:7]]; nx, nz = int(nx), int(nz)
    old = lo + np.frombuffer(base64.b64decode(m.group(8)), np.uint8).astype(float).reshape(nz, nx) * step
    ll = frame(cfg['lat0'], cfg['lon0']); tr = Transformer.from_crs(4326, SRC[src]['epsg'], always_xy=True)
    n = int(cell // 4); o = (np.arange(n) + 0.5) * cell / n - cell / 2; ox, oz = np.meshgrid(o, o)
    X, Z = np.broadcast_arrays((x0 + np.arange(nx) * cell)[None, :, None] + ox.ravel()[None, None, :],
                               (z0 + np.arange(nz) * cell)[:, None, None] + oz.ravel()[None, None, :])
    lat, lon = ll(X, Z); E, Nn = tr.transform(lon, lat)
    a, ex, ny, res = fetch(src, (E.min() - 8, Nn.min() - 8, E.max() + 8, Nn.max() + 8), raw, tid)
    gap = np.isnan(a); print(tid, src, a.shape, 'brez podatka %.3f %%' % (100 * gap.mean()))
    if gap.any():
        idx = ndimage.distance_transform_edt(gap, return_distances=False, return_indices=True); a = a[tuple(idx)]
    smp = lambda E, N: ndimage.map_coordinates(a, [(ny - N) / res - 0.5, (E - ex) / res - 0.5], order=1, mode='nearest')
    v = smp(E.ravel(), Nn.ravel()).reshape(X.shape).mean(-1)
    # profil ceste: points (zaprta črta od points[0]), višine vsakih 1/len(h) kroga, decimetri nad 300 m
    Pt = np.array(json.loads(re.search(r'points: (\[\[.*?\]\]),', s).group(1)), float)
    Hr = 300 + np.array(json.loads('[' + re.search(r'const %s = \[([^\]]*)\]' % cfg['h'], s).group(1) + ']'), float) / 10
    Q = np.vstack([Pt, Pt[:1]]); cs = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Q, axis=0).T))])
    sk = np.arange(len(Hr)) * cs[-1] / len(Hr)
    lx = np.interp(sk, cs, Q[:, 0]); lz = np.interp(sk, cs, Q[:, 1])
    lat, lon = ll(lx, lz); E, Nn = tr.transform(lon, lat); d = smp(E, Nn) - Hr; off = float(np.median(d))
    print('model - profil ceste: mediana %.2f m, 10.-90. centil %.2f .. %.2f m' % (off, *np.percentile(d, [10, 90])))
    v = v - off; b = np.clip(np.round((v - lo) / step), 0, 255)
    print('celice zunaj %g..%g: %d; novo - staro: povprečje %.1f m, |.| mediana %.1f, 90. centil %.1f, največ %.1f' % (
        lo, lo + 255 * step, int(((v - lo) / step < -0.5).sum() + ((v - lo) / step > 255.5).sum()), (v - old).mean(),
        np.median(abs(v - old)), np.percentile(abs(v - old), 90), abs(v - old).max()))
    s = s[:m.start(8)] + base64.b64encode(b.astype(np.uint8).tobytes()).decode() + s[m.end(8):]
    open(jp, 'w').write(s)


def main():
    tid, src = sys.argv[1], sys.argv[2]
    raw = sys.argv[sys.argv.index('--raw') + 1] if '--raw' in sys.argv else os.path.join(ROOT, 'raw')
    os.makedirs(raw, exist_ok=True)
    if tid in JS: return main_js(tid, src, raw)
    jp = os.path.join(ROOT, 'tools', tid, tid + '.json'); J = json.load(open(jp))
    g = J['grids']['dem']   # isti okvir kot stari teren, poravnan na 16 m
    x0 = math.floor(g['x0'] / C) * C; z0 = math.floor(g['z0'] / C) * C
    x1 = g['x0'] + (g['nx'] - 1) * g['cell']; z1 = g['z0'] + (g['nz'] - 1) * g['cell']
    nx = int(math.ceil((x1 - x0) / C)) + 1; nz = int(math.ceil((z1 - z0) / C)) + 1
    ll = frame(J['lat0'], J['lon0']); fr_m, fr_n = radii(J['lat0'])
    gold = np.asarray(Image.open(os.path.join(ROOT, 'tools', tid, g['file']))).astype(np.float32)
    old_h = lambda g, x, z: ndimage.map_coordinates(gold, [(z - g['z0']) / g['cell'] - 0.5, (x - g['x0']) / g['cell'] - 0.5], order=1,
                                                    mode='nearest') / 10.0 - 100.0   # (kot sample() v build.py)
    tr = Transformer.from_crs(4326, SRC[src]['epsg'], always_xy=True)
    # vzorčne točke: vozlišča +- 6 / 2 m
    ox, oz = np.meshgrid(np.array(SUB, float), np.array(SUB, float))
    X = (x0 + np.arange(nx) * C)[None, :, None] + ox.ravel()[None, None, :]
    Z = (z0 + np.arange(nz) * C)[:, None, None] + oz.ravel()[None, None, :]
    X, Z = np.broadcast_arrays(X, Z)
    lat, lon = ll(X, Z); E, Nn = tr.transform(lon, lat)
    a, ex, ny, res = fetch(src, (E.min() - 8, Nn.min() - 8, E.max() + 8, Nn.max() + 8), raw, tid)
    gap = np.isnan(a); print(tid, src, a.shape, 'brez podatka %.2f %%' % (100 * gap.mean()))
    if gap.any():   # stavbe, voda (morje): stari model (Copernicus brez krošenj in stavb), premaknjen za mediano razlike ob robu vrzeli
        r, c = np.nonzero(gap); bk = Transformer.from_crs(SRC[src]['epsg'], 4326, always_xy=True)
        lon, lat = bk.transform(ex + (c + 0.5) * res, ny - (r + 0.5) * res)
        xz = lambda la, lo: (np.radians(lo - J['lon0']) * fr_n, -np.radians(la - J['lat0']) * fr_m)
        old = lambda la, lo: old_h(g, *xz(la, lo))
        a_old = old(lat, lon)
        edge = ndimage.binary_dilation(gap, iterations=2) & ~gap; er, ec = np.nonzero(edge)
        lon, lat = bk.transform(ex + (ec + 0.5) * res, ny - (er + 0.5) * res)
        b = float(np.median(a[er, ec] - old(lat, lon))); print('vrzeli: stari model + %.2f m' % b)
        a[r, c] = a_old + b
    col = (E - ex) / res - 0.5; row = (ny - Nn) / res - 0.5
    v = ndimage.map_coordinates(a, [row.ravel(), col.ravel()], order=1, mode='nearest').reshape(X.shape).mean(-1)
    # premik datuma: mediana (model - profil ceste) vzdolž ceste
    L = np.array(J['line'], float).reshape(-1, 2); Hr = np.array(J['h'], float)
    lat, lon = ll(L[:, 0], L[:, 1]); E, Nn = tr.transform(lon, lat)
    vr = ndimage.map_coordinates(a, [(ny - Nn) / res - 0.5, (E - ex) / res - 0.5], order=1, mode='nearest')
    d = vr - Hr; off = float(np.median(d))
    print('model - profil ceste: mediana %.2f m, 10.-90. centil %.2f .. %.2f m' % (off, *np.percentile(d, [10, 90])))
    v = v - off
    png = np.clip(np.round((v + 100) * 10), 0, 65535).astype(np.uint16)
    Image.fromarray(png).save(os.path.join(ROOT, 'tools', tid, 'dmr.png'), optimize=True)
    J['grids']['dmr'] = dict(file='dmr.png', x0=x0, z0=z0, nx=nx, nz=nz, cell=C, offset=round(off, 2),
                             what='ground: ' + SRC[src]['what'] + ', area mean of 16 m cells, less the median offset to the '
                                  'road profile (h) along the line; tools/dem-drzavni.py')
    open(jp, 'w').write('{\n' + ',\n'.join('%s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False, separators=(',', ':')))
                                            for k, v in J.items()) + '\n}\n')
    print('dmr.png', nx, 'x', nz, 'višine %.1f .. %.1f m' % (v.min(), v.max()))


if __name__ == '__main__':
    main()
