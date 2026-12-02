# Parand, Iran: the far horizon past the data tool's far grid (it reaches ~12 km): the Alborz range 40-80 km to the north, the hills of the
# plateau round it, from the Copernicus DEM GLO-90 (four 1 x 1 degree tiles, read at ~360 m), as the highest ground in rings round the circuit
# (the same coding as tools/parand/build.py's far rings, added to them):
#   python3 tools/parand/obzorje.py   -> tools/parand/obzorje.json  {r: [ring outer distances, m], na, h: [[m a.s.l. per direction] per ring]}
# Data: produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS
# by the European Union and ESA; all rights reserved.
import json, math, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'parand.json'))); lat0, lon0 = J['lat0'], J['lon0']
P = np.array(J['line']).reshape(-1, 2); cx, cz = float(P[:, 0].mean()), float(P[:, 1].mean())
R = [14500, 18000, 22500, 28000, 35000, 43000, 52000, 62000, 74000, 88000]   # the rings' outer distances (the first from 12 km)
NA = 180
A_WGS, E2 = 6378137.0, 0.00669437999014
sn = math.sin(math.radians(lat0)); w = 1 - E2 * sn * sn; RM = A_WGS * (1 - E2) / w ** 1.5; RN = A_WGS / math.sqrt(w); CL = math.cos(math.radians(lat0))

def main():
    import rasterio
    from rasterio.merge import merge
    tiles = []
    for la in (34, 35, 36):
        for lo in (49, 50, 51):
            n = 'Copernicus_DSM_COG_30_N%02d_00_E%03d_00_DEM' % (la, lo); tiles.append('/vsicurl/https://copernicus-dem-90m.s3.amazonaws.com/%s/%s.tif' % (n, n))
    dl = R[-1] + 3000; dla = math.degrees(dl / RM); dlo = math.degrees(dl / (RN * CL))
    srcs = [rasterio.open(t) for t in tiles]
    a, T = merge(srcs, bounds=(lon0 - dlo, lat0 - dla, lon0 + dlo, lat0 + dla), res=(abs(srcs[0].res[0]) * 4, abs(srcs[0].res[1]) * 4), nodata=0)
    A = a[0].astype(np.float64); print('grid', A.shape, 'max %.0f m' % A.max())
    lat_c = lat0 - math.degrees(cz / RM); lon_c = lon0 + math.degrees(cx / (RN * CL)); out = []
    for k, r1 in enumerate(R):
        r0 = R[k - 1] if k else 12000; row = []
        for q in range(NA):
            m = 0.0
            for da in (-0.33, 0, 0.33):
                az = (q + da) / NA * 2 * math.pi
                for r in np.arange(r0, r1 + 1, 200):
                    la = lat_c + math.degrees(math.cos(az) * r / RM); lo = lon_c + math.degrees(math.sin(az) * r / (RN * CL))
                    c, rr = ~T * (lo, la); i, j = int(c), int(rr)
                    if 0 <= j < A.shape[0] and 0 <= i < A.shape[1]: m = max(m, A[j, i])
            row.append(int(round(m)))
        out.append(row); print('ring %5d m: max %4d m (az %3d deg)' % (r1, max(row), row.index(max(row)) * 360 // NA))
    json.dump({'about': 'Parand: the highest ground in rings round the circuit past 12 km (Copernicus DEM GLO-90, m a.s.l.), r: the rings\' outer '
               'distances from the circuit\'s middle, h[ring][direction] (na directions clockwise from north); tools/parand/obzorje.py', 'r': R, 'na': NA, 'h': out},
              open(os.path.join(HERE, 'obzorje.json'), 'w'), separators=(',', ':'))

if __name__ == '__main__': main()
