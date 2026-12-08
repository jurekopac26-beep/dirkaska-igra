# Bathurst, Avstralija: the horizon round the hill (def.far, drawn by js/world-bathurst.js bhFar), written into the
# hand-edited track file js/tracks/bathurst.js (its 'far:' line, after 'lc:'; the rest of the file is not touched).
#   python3 -I tools/bathurst/build.py   (downloads a window of the two public rasters below; ~20 MB, a minute)
# The data: the highest ground in rings round the circuit from the Copernicus DEM GLO-30 (the surface model: the gum woods and the town's
# roofs in it, as a far silhouette shows them), and in each ring and direction the share of the town (ESA WorldCover 2021: built-up) and of
# the woods (tree cover) for the colours: the town of Bathurst on the plain north and east of the hill, the river's flats, the farmland and
# the wooded ridges round it. Both public (README, Zasluge): Copernicus WorldDEM-30 (DLR, Airbus, under COPERNICUS by the EU and ESA), ESA
# WorldCover 2021 (CC BY 4.0). Plan and track: docs/proge/bathurst.md.
import base64, json, math, os, re
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
TRACK = os.path.join(ROOT, 'js', 'tracks', 'bathurst.js')

# the frame and the rasters as tools/proga-podatki.py has them (Frame, the tiles' names; not imported: its scipy is not needed here)
A_WGS, F_WGS = 6378137.0, 1 / 298.257223563; E2 = F_WGS * (2 - F_WGS)
class Frame:   # metres, origin = the start line; x east, z south: x = dlon * N cos(lat0), z = -dlat * M (WGS84 radii at lat0)
    def __init__(self, lat0, lon0):
        s = math.sin(math.radians(lat0)); w = 1 - E2 * s * s
        self.lat0, self.lon0, self.M, self.N, self.c = lat0, lon0, A_WGS * (1 - E2) / w ** 1.5, A_WGS / math.sqrt(w), math.cos(math.radians(lat0))
    def ll(self, x, z):
        return (self.lat0 - np.degrees(np.asarray(z, float) / self.M), self.lon0 + np.degrees(np.asarray(x, float) / (self.N * self.c)))
DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S34_00_E149_00_DEM/Copernicus_DSM_COG_10_S34_00_E149_00_DEM.tif'   # (lat -34..-33, lon 149..150)
WC = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_S36E147_Map.tif'   # (lat -36..-33, lon 147..150)

LAT0, LON0 = -33.43930, 149.55846   # the start line (the track file's origin)
BASE = 708.0                         # the start line's height a.s.l. in the model (the world's zero)
FR = Frame(LAT0, LON0)
SRC = open(TRACK, encoding='utf-8').read()
PTS = np.array(json.loads(re.search(r'\n\s*points: (\[\[.*?\]\]),', SRC).group(1)))
CX, CZ = float(PTS[:, 0].mean()), float(PTS[:, 1].mean())   # the rings' centre: the middle of the lap

# the rings' outer distances (m from the lap's middle): the near terrain (dem) reaches ~1.5 km; the town 2.5-6 km to the north-east, the
# ridges round the valley to ~17 km (the one GLO-30 tile, S34 E149, covers 40 km round the hill)
FAR_R = [1500, 2000, 2700, 3500, 4500, 5600, 7000, 8500, 10000, 12000, 14500, 17500]
R0 = 1100

def window():
    la, lo = FR.ll(np.array([CX - 18500, CX + 18500]), np.array([CZ + 18500, CZ - 18500]))
    return float(la[0]), float(lo[0]), float(la[1]), float(lo[1])   # south, west, north, east

def raster(url, la0, lo0, la1, lo1, k=1):   # a window of a raster in lat/lon (both are), every k-th cell
    import rasterio
    from rasterio.windows import from_bounds
    with rasterio.open('/vsicurl/' + url) as src:
        win = from_bounds(lo0, la0, lo1, la1, src.transform).round_offsets().round_lengths(); sh = (int(win.height // k), int(win.width // k))
        a = src.read(1, window=win, out_shape=sh); T = src.window_transform(win)
        return np.asarray(a), T * T.scale(win.width / sh[1], win.height / sh[0])

def sampler(a, T):   # (x, z) in the frame -> the raster's value (nearest cell; None outside)
    inv = ~T
    def f(x, z):
        lat, lon = FR.ll(x, z); c, r = inv * (lon, lat); i, j = int(c), int(r)
        return a[j, i] if 0 <= j < a.shape[0] and 0 <= i < a.shape[1] else None
    return f

def far_rings(na=180, step=2):
    la0, lo0, la1, lo1 = window()
    dem, Td = raster(DEM, la0, lo0, la1, lo1)
    wc, Tw = raster(WC, la0, lo0, la1, lo1, 3)   # (30 m cells, as the heights)
    H, W = sampler(dem.astype(np.float64), Td), sampler(wc, Tw)
    lo = math.floor((BASE - 60) / step) * step; out = bytearray(); low = bytearray(); cov = bytearray(); top = []
    for k, r1 in enumerate(FAR_R):
        r0 = FAR_R[k - 1] if k else R0
        for q in range(na):
            m = lo; mn = 1e9; nb = nt = n = 0
            for da in (-0.33, 0, 0.33):   # (a third of a direction's width either side: no peak missed between two)
                az = (q + da) / na * 2 * math.pi
                for r in np.arange(r0, r1 + 1, 40):
                    x, z = CX + math.sin(az) * r, CZ - math.cos(az) * r   # (az clockwise from north: x east, z south)
                    h = H(x, z)
                    if h is not None and h > -100: m = max(m, h); mn = min(mn, h)
                    c = W(x, z)
                    if c is not None: n += 1; nb += c == 50; nt += c == 10
            out.append(int(min(255, max(0, round((m - lo) / step))))); low.append(int(min(255, max(0, round(((mn if mn < 1e9 else m) - lo) / step)))))
            fb, ft = (nb / n, nt / n) if n else (0, 0)
            cov.append(min(15, round(fb * 15)) << 4 | min(15, round(ft * 15)))   # (the town's share in the high four bits, the woods' in the low)
        top.append(lo + max(out[k * na:(k + 1) * na]) * step)
    print('  rings: highest ground a.s.l. per ring:', ' '.join('%d:%.0f' % (r, t) for r, t in zip(FAR_R, top)))
    return dict(x=round(CX, 1), z=round(CZ, 1), base=BASE, na=na, r=FAR_R, lo=lo, step=step, b64=base64.b64encode(bytes(out)).decode(), mn=base64.b64encode(bytes(low)).decode(),
                lc=base64.b64encode(bytes(cov)).decode())

def main():
    F = far_rings()
    line = '    far: ' + json.dumps(F, separators=(',', ':')).replace('"', "'") + ',   // the horizon (tools/bathurst/build.py: Copernicus DEM rings, b64 the highest, mn the lowest; lc: WorldCover, town << 4 | woods, 0-15)\n'
    line = re.sub(r"'(\w+)':", r'\1:', line)
    src = SRC
    if re.search(r'\n    far: \{', src): src = re.sub(r'\n    far: \{[^\n]*\n', '\n' + line, src, count=1)
    else:
        m = re.search(r'\n    lc: \{[^\n]*\n', src); src = src[:m.end()] + line + src[m.end():]
    open(TRACK, 'w', encoding='utf-8').write(src)
    print('  wrote far into', os.path.relpath(TRACK, ROOT), '(%d bytes)' % len(line))

if __name__ == '__main__':
    main()
