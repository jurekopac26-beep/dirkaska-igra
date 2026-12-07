# Seul, Južna Koreja: the view beyond the corridor (SE_DATA.sky in js/data/seoul.js) from the Copernicus DEM GLO-90 surface model:
# the ring of mountains round the city basin (Bukhansan and Dobongsan to the north, Bugaksan and Inwangsan close by, Gwanaksan and
# Cheonggyesan to the south, Achasan and Yongmasan to the east), the Han River and the city's flat land between, out to 32 km.
#   python3 -I tools/seoul/obzorje.py <dir with the DEM tiles>  -> adds or replaces "sky" in js/data/seoul.js
# The tiles (Copernicus_DSM_COG_30_N37_00_E126_00_DEM.tif and ..._E127_...) from https://copernicus-dem-90m.s3.amazonaws.com (public,
# README.md, »Zasluge«). Needs numpy, scipy and rasterio (pip install --break-system-packages rasterio).
# The grid: polar round the corridor's middle, NR rings (geometric, R0 to R1 m) x NA azimuths (clockwise from north, as Rio's skyline);
# per vertex its height (m above the sea, the surface smoothed over the cell, the earth's curve less the refraction taken off) and its class
# (0 open or town, 1 woods on the hills, 2 water). js/world-seoul.js draws it round the camera, the far rings first (no depth test).
import base64, json, math, os, sys
import numpy as np
from scipy import ndimage
import rasterio

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'seoul.json')))
LINE = np.array(J['line']).reshape(-1, 2)
A_WGS, F_WGS = 6378137.0, 1 / 298.257223563
E2 = F_WGS * (2 - F_WGS)
s = math.sin(math.radians(J['lat0'])); w = 1 - E2 * s * s; MR = A_WGS * (1 - E2) / w ** 1.5; NRAD = A_WGS / math.sqrt(w)
def xz_ll(x, z):   # the tool's frame back to degrees
    return J['lat0'] - math.degrees(z / MR), J['lon0'] + math.degrees(x / (NRAD * math.cos(math.radians(J['lat0']))))

NR, NA, R0, R1 = 44, 360, 600.0, 32000.0
K_CURVE = 0.87 / (2 * 6371000.0)   # (the drop of the far ground below the eye's level: d^2 / 2R, less the air's refraction, k = 0.13)

def main(tdir):
    tiles = []
    for e in ('E126', 'E127'):
        with rasterio.open(os.path.join(tdir, 'Copernicus_DSM_COG_30_N37_00_%s_00_DEM.tif' % e)) as ds:
            tiles.append((ds.read(1).astype(np.float32), ds.transform))
    def h_at(lat, lon):
        for a, t in tiles:
            c, r = ~t * (lon, lat)
            if 0 <= c < a.shape[1] - 1 and 0 <= r < a.shape[0] - 1: return a, c, r
        return None, 0, 0
    # each tile smoothed a little (a 90 m cell's surface over the city's blocks: their mass, not each tower)
    tiles = [(ndimage.gaussian_filter(a, 0.6), t) for a, t in tiles]
    cx = float((LINE[:, 0].min() + LINE[:, 0].max()) / 2); cz = float((LINE[:, 1].min() + LINE[:, 1].max()) / 2)
    radii = R0 * (R1 / R0) ** (np.arange(NR) / (NR - 1))
    H = np.zeros((NR, NA), np.float32); W = np.zeros((NR, NA), bool)
    for i, r in enumerate(radii):
        for j in range(NA):
            az = j / NA * 2 * math.pi; x = cx + math.sin(az) * r; z = cz - math.cos(az) * r
            # the cell's footprint: a few samples across it (the ring's step and the azimuth's arc), the highest kept (the skyline's crests)
            dr = r * ((R1 / R0) ** (1 / (NR - 1)) - 1); da = r * 2 * math.pi / NA; vals = []
            for u in (-0.33, 0, 0.33):
                for v in (-0.33, 0, 0.33):
                    xx = x + math.cos(az) * da * u + math.sin(az) * dr * v; zz = z + math.sin(az) * da * u - math.cos(az) * dr * v
                    a, c, rr = h_at(*xz_ll(xx, zz))
                    if a is not None:
                        c0, r0 = int(c), int(rr); fc, fr = c - c0, rr - r0
                        vals.append(a[r0, c0] * (1 - fc) * (1 - fr) + a[r0, c0 + 1] * fc * (1 - fr) + a[r0 + 1, c0] * (1 - fc) * fr + a[r0 + 1, c0 + 1] * fc * fr)
            vals = np.array(vals) if vals else np.array([0.0])
            H[i, j] = max(float(np.median(vals)) * 0.2 + float(vals.max()) * 0.8, 0.0)
            W[i, j] = float(np.median(vals)) < 9.0   # (the Han and the low water: the river's surface at ~2-6 m in the model)
    # the class: water, the woods (the hills above the town: high or steep), the town and the open land
    gr = np.abs(np.gradient(H, axis=0)) / np.maximum(1.0, radii[:, None] * ((R1 / R0) ** (1 / (NR - 1)) - 1))
    C = np.zeros((NR, NA), np.uint8); C[(H > 110) | ((H > 60) & (gr > 0.12))] = 1; C[W] = 2
    d = np.hypot(cx - 0, cz - 0)
    hd = np.clip(np.round(H - (radii[:, None] ** 2) * K_CURVE), 0, 65535).astype('<u2')   # (heights less the curve, from the middle)
    sky = dict(cx=round(cx, 1), cz=round(cz, 1), nr=NR, na=NA, r0=R0, r1=R1, h=base64.b64encode(hd.tobytes()).decode(), c=base64.b64encode(C.tobytes()).decode())
    path = os.path.join(ROOT, 'js', 'data', 'seoul.js'); src = open(path).read()
    k = src.index('var SE_DATA = '); head, body = src[:k + len('var SE_DATA = ')], src[k + len('var SE_DATA = '):].rstrip().rstrip(';')
    data = json.loads(body); data['sky'] = sky
    open(path, 'w').write(head + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('sky: %d x %d, %.0f..%.0f m; heights %d..%d m; woods %d, water %d cells; %d KB' % (NR, NA, R0, R1, hd.min(), hd.max(), (C == 1).sum(), (C == 2).sum(), len(json.dumps(sky)) // 1024))

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
