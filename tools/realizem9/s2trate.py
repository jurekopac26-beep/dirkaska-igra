# Katere trate ob progi, zelene na posnetku deževne dobe (NDVI > 0,5, brez drevesne odeje), porumenijo na posnetkih suhe dobe:
# mediane po pasovih razdalje od ceste (6–30, 30–60, 60–120 m) kot barve igre (gama 1/2.2), NDVI in delež še zelenih.
# Isto vzorčenje kot tools/realizem9/s2barve.py. Vir vrednosti BURIRAM_DRY v js/world-realizem9.js. Uporaba (iz korena repozitorija):
#   python3 -I tools/realizem9/s2trate.py <mapa za predpomnilnik> tools/buriram/config.json sentinel-s2-l2a-cogs/48/P/TB/2024/10/S2A_48PTB_20241014_0_L2A/ \
#     sentinel-s2-l2a-cogs/48/P/TB/2025/1/S2C_48PTB_20250122_0_L2A/   (še 2024/11/…20241108…, 2025/2/…20250206…, 2025/3/…20250325…: glej docs/proge/buriram.md)
# Contains modified Copernicus Sentinel data (2024–2025); ESA WorldCover 2021 (CC BY 4.0).
import sys, os, json, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'proga'))
import numpy as np, lib
lib.RAW = sys.argv[1]; os.makedirs(lib.RAW, exist_ok=True)
C = json.load(open(sys.argv[2])); wetp = sys.argv[3]; dmax = 120
R = np.array([[p[0], p[1]] for p in C['route']], float)
la0 = R[:, 0].mean(); my = 111132.0; mx = 111320.0 * math.cos(math.radians(la0))
xy = np.stack([(R[:, 1] - R[0, 1]) * mx, (R[:, 0] - R[0, 0]) * my], -1)
pts = []
for a, b in zip(xy[:-1], xy[1:]):
    L = np.hypot(*(b - a)); n = max(1, int(L / 5))
    for t in np.arange(n) / n: pts.append(a + (b - a) * t)
pts = np.array(pts); tang = np.gradient(pts, axis=0); tang /= np.linalg.norm(tang, axis=1, keepdims=True); nor = np.stack([-tang[:, 1], tang[:, 0]], -1)
S = []
for o in np.arange(6, dmax + 1, 6):
    for sg in (-1, 1): S.append(pts + nor * o * sg)
S = np.concatenate(S); D = np.repeat(np.arange(6, dmax + 1, 6), 2 * len(pts))
dd = np.min(np.hypot(S[:, None, 0] - pts[None, :, 0], S[:, None, 1] - pts[None, :, 1]), axis=1)
ok = dd > 5.5
lat = R[0, 0] + S[ok, 1] / my; lon = R[0, 1] + S[ok, 0] / mx; D = D[ok]
g = lambda v: np.clip(v, 0, 1) ** (1 / 2.2)
def scene(pre):
    B = np.stack([lib.s2_band(pre, b, lat, lon) for b in ['B04', 'B03', 'B02', 'B08']], -1).astype(float)
    scl = lib.s2_band(pre, 'SCL', lat, lon)
    off = 1000.0 if np.percentile(B[:, 2], 0.5) > 900 else 0.0
    rf = (B - off) / 10000.0
    return rf, np.isin(scl, [4, 5])
wc = lib.worldcover(lat, lon)
rw, gw = scene(wetp)
ndw = (rw[:, 3] - rw[:, 0]) / np.maximum(rw[:, 3] + rw[:, 0], 1e-4)
veg = gw & (ndw > 0.5) & (wc != 10)
print('wet', wetp.split('/')[-2], 'green non-tree pixels (NDVI>0.5):', veg.sum(), 'of', gw.sum())
for pre in sys.argv[4:]:
    rd, gd = scene(pre)
    ndd = (rd[:, 3] - rd[:, 0]) / np.maximum(rd[:, 3] + rd[:, 0], 1e-4)
    print(pre.split('/')[-2])
    for lo, hi in ((6, 30), (30, 60), (60, 120), (6, 120)):
        m = veg & gd & (D >= lo) & (D <= hi)
        if m.sum() < 20: continue
        a = np.median(rw[m, :3], axis=0); b = np.median(rd[m, :3], axis=0)
        rg = rd[m, 0] / np.maximum(rd[m, 1], 1e-4)
        print('  %3d-%3d m n=%5d wet game %s NDVI %.2f | dry game %s NDVI %.2f (p25 %.2f p75 %.2f) R/G p50 %.2f | ratio %s | still green (NDVI>0.5) %.0f %%' % (
            lo, hi, m.sum(), np.round(g(a), 3), np.median(ndw[m]), np.round(g(b), 3), np.median(ndd[m]), np.percentile(ndd[m], 25), np.percentile(ndd[m], 75), np.median(rg), np.round(g(b) / g(a), 3), 100 * (ndd[m] > 0.5).mean()))
