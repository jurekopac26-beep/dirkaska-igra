# Seul, Južna Koreja: the horizon round Namsan (the mountains beyond the city: Bukhansan, Dobongsan, Suraksan to the north, Inwangsan and
# Bugaksan nearer, Gwanaksan and Cheonggyesan to the south, Achasan and Yongmasan to the east) for Riverside's rsFar (js/world-riverside.js),
# drawn by js/world-seoul.js. The highest ground in 14 rings 2.5-30 km round the track's middle in 2 deg directions, with a class for its
# colour (0 the city in the plain, 1 a wooded hill, 2 the bare granite of the high tops).
#   python3 -I tools/seoul/obzorje.py [dir]   -> tools/seoul/obzorje.json (then: python3 -I tools/seoul/build.py world)
# [dir] (a temporary directory if not given): where the two Copernicus DEM GLO-30 tiles (N37 E126, N37 E127; the AWS open data bucket, public) are or are fetched to.
# Data: Copernicus DEM GLO-30 (© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the
# European Union and ESA; README.md, »Zasluge«). The surface as it is (the woods and the town's blocks with it: the city's skyline).
import base64, json, math, os, sys, tempfile, urllib.request
import numpy as np
from scipy import ndimage
import tifffile

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'seoul.json')))
DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), 'seoul-dem')
URL = 'https://copernicus-dem-30m.s3.amazonaws.com/%s/%s.tif'
RINGS = [3000, 3700, 4500, 5500, 6700, 8000, 9500, 11000, 13000, 15500, 18500, 22000, 26000, 30000]   # the rings' outer distances (m)
R0 = 2500   # the first ring's inner distance: Namsan itself (its slopes reach ~1.8 km from the track's middle) is the world's own ground
NA, STEP = 180, 4   # 2 deg directions; heights in 4 m steps (to 1020 m)

def tile(e):
    n = 'Copernicus_DSM_COG_10_N37_00_E%d_00_DEM' % e; p = os.path.join(DIR, n + '.tif')
    if not os.path.exists(p):
        os.makedirs(DIR, exist_ok=True); urllib.request.urlretrieve(URL % (n, n), p)
    return tifffile.imread(p).astype(np.float32)   # (3600 x 3600, the centre of row 0 = 38 N, of col 0 = e E; 1 arc second)

def main():
    A = np.hstack([tile(126), tile(127)]); A[A < -50] = 0   # lat 37..38, lon 126..128
    # the ground without the town's blocks (the hills stay: they are wide): a 600 m minimum, smoothed
    ground = ndimage.gaussian_filter(ndimage.minimum_filter(A[::3, ::3], size=7), 4)
    lat0, lon0 = J['lat0'], J['lon0']; a_wgs, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f)
    s = math.sin(math.radians(lat0)); w = 1 - e2 * s * s; M = a_wgs * (1 - e2) / w ** 1.5; Nr = a_wgs / math.sqrt(w) * math.cos(math.radians(lat0))
    P = np.array(J['line']).reshape(-1, 2); cx, cz = float(P[:, 0].mean()), float(P[:, 1].mean())
    def at(x, z):   # the tool's frame (x east, z south, from lat0 lon0) to the tiles' rows and columns
        lat = lat0 - math.degrees(z / M); lon = lon0 + math.degrees(x / Nr)
        return math.floor((38 - lat) * 3600 + 0.5), math.floor((lon - 126) * 3600 + 0.5)   # (the nearest pixel's centre)
    hb, cb = bytearray(), bytearray()
    for k, r1 in enumerate(RINGS):
        r0 = RINGS[k - 1] if k else R0
        for a in range(NA):
            m, mi = 0.0, None
            for da in (-0.33, 0, 0.33):   # (a third of a direction's width either side: no peak missed between two)
                az = (a + da) / NA * 2 * math.pi
                for r in np.arange(r0, r1 + 1, 30):
                    i, j = at(cx + math.sin(az) * r, cz - math.cos(az) * r)   # (az clockwise from north)
                    if 0 <= i < A.shape[0] and 0 <= j < A.shape[1] and A[i, j] > m: m, mi = float(A[i, j]), (i, j)
            g = float(ground[mi[0] // 3, mi[1] // 3]) if mi else 0
            hb.append(int(min(255, max(0, round(m / STEP)))))
            cb.append(2 if g > 70 and m > 520 else 1 if g > 70 else 0)
    out = dict(x=round(cx, 1), z=round(cz, 1), base=0, na=NA, r=RINGS, lo=0, step=STEP, b64=base64.b64encode(bytes(hb)).decode(),
               cls=base64.b64encode(bytes(cb)).decode())
    json.dump(out, open(os.path.join(HERE, 'obzorje.json'), 'w'), separators=(',', ':'))
    hs = np.frombuffer(bytes(hb), np.uint8).reshape(len(RINGS), NA).astype(int) * STEP
    for k in range(len(RINGS)): print('ring %5d m: max %4d m at %3d deg; hills %3d, tops %3d' % (RINGS[k], hs[k].max(), hs[k].argmax() * 2, cb[k * NA:(k + 1) * NA].count(1), cb[k * NA:(k + 1) * NA].count(2)))

if __name__ == '__main__':
    main()
