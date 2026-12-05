#!/usr/bin/env python3
"""Pembrey: the terrain grid (dem.png) from the Welsh Government LiDAR 1 m DTM (2020-2023 tile catalogue, datamap.gov.wales,
Open Government Licence v3.0) instead of Copernicus GLO-30 less the canopy and the buildings.
The same grid (x0, z0, nx, nz, cell from pembrey.json); each 20 m cell = the mean of the 1 m DTM over the cell; where the
tiles have no data the old value stays. The LiDAR heights (ODN) are levelled to the road's profile (h, from Copernicus,
EGM2008) by the median difference along the line (about 1 m), so the ground meets the road as before. Only dem.png changes:
the road's profile (h, hRaw) stays as it is.
Use: python3 -I tools/pembrey/dem_lidar.py <directory with the *dtm.tif 1 km tiles (EPSG:27700)>"""
import glob, json, math, os, re, sys
import numpy as np, tifffile
from scipy import ndimage
from PIL import Image
from pyproj import Transformer

HERE = os.path.dirname(os.path.abspath(__file__))
A_WGS = 6378137.0; E2 = 6.69437999014e-3

def main(tiles):
    J = json.load(open(os.path.join(HERE, 'pembrey.json'))); g = J['grids']['dem']
    lat0, lon0 = J['lat0'], J['lon0']
    s = math.sin(math.radians(lat0)); w = 1 - E2 * s * s; M = A_WGS * (1 - E2) / w ** 1.5; N = A_WGS / math.sqrt(w); c = math.cos(math.radians(lat0))
    old = np.asarray(Image.open(os.path.join(HERE, g['file']))).astype(np.float64) / 10.0 - 100.0
    nx, nz, cell = g['nx'], g['nz'], g['cell']
    # the 1 m mosaic: tiles by their name (ENNN km)
    mos = {}
    for f in glob.glob(os.path.join(tiles, '*dtm.tif')):
        m = re.search(r'_(\d{3})(\d{3})_\d{8}dtm\.tif$', f); e, n = int(m.group(1)), int(m.group(2))
        a = tifffile.imread(f).astype(np.float64); a[a < -1000] = np.nan; mos[(e, n)] = a
    tr = Transformer.from_crs('EPSG:4326', 'EPSG:27700', always_xy=True)
    k = 21; o = (np.arange(k) - (k - 1) / 2) * cell / k   # 21 x 21 samples ~1 m apart over each cell
    new = old.copy(); got = 0
    for j in range(nz):
        for i in range(nx):
            X = g['x0'] + (i + 0.5) * cell + o[None, :]; Z = g['z0'] + (j + 0.5) * cell + o[:, None]
            X, Z = np.broadcast_arrays(X, Z)
            lat = lat0 - np.degrees(Z / M); lon = lon0 + np.degrees(X / (N * c))
            E, Nn = tr.transform(lon.ravel(), lat.ravel())
            ek = np.floor(E / 1000).astype(int); nk = np.floor(Nn / 1000).astype(int); v = np.full(E.size, np.nan)
            for key in set(zip(ek.tolist(), nk.tolist())):
                a = mos.get(key)
                if a is None: continue
                sel = (ek == key[0]) & (nk == key[1])
                col = np.clip(np.floor(E[sel] - key[0] * 1000).astype(int), 0, 999); row = np.clip(np.floor((key[1] + 1) * 1000 - Nn[sel]).astype(int), 0, 999)
                v[sel] = a[row, col]
            if np.isfinite(v).mean() >= 0.5: new[j, i] = np.nanmean(v); got += 1
    L = np.asarray(J['line'], float).reshape(-1, 2); gx = (L[:, 0] - g['x0']) / cell - 0.5; gz = (L[:, 1] - g['z0']) / cell - 0.5
    off = float(np.median(ndimage.map_coordinates(new, [gz, gx], order=1) - np.asarray(J['h'], float))); new -= off
    png = np.clip(np.round((new + 100.0) * 10), 0, 65535).astype(np.uint16); Image.fromarray(png).save(os.path.join(HERE, g['file']), optimize=True)
    d = new - old
    print('levelled by %.2f m' % -off); print('LiDAR cells %d of %d; change m: mean %.2f, median %.2f, min %.2f, max %.2f' % (got, nx * nz, d.mean(), np.median(d), d.min(), d.max()))

if __name__ == '__main__':
    main(sys.argv[1])
