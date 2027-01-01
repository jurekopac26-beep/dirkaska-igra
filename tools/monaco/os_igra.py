"""Monte Carlo: the game's road from the real one (the user's decision of 24. 12. 2026, »B · Prava proga«; docs/proge/monaco.md).
  python3 tools/monaco/os_igra.py <raw>/os-osm.json <raw>/monaco-osm.json <raw>/visine.json
prints the points, elev, start and tunnel of js/tracks/monaco.js. The line: OSM relation 148194 (os_osm.py: 'loop', in metres of js/geo.js's origin),
every metre, the kinks of the mapping smoothed (Gauss, SIGMA m), then as few points as keep the game's Catmull-Rom within TOL m of it.
The heights: the terrain model RGE ALTI of the IGN (Géoplateforme's altimetry service, Licence Ouverte 2.0; the answers kept in visine.json),
the median across the road, in the tunnel a straight ramp between its mouths (the model has the hill above it)."""
import json, math, os, sys, time, urllib.request
import numpy as np
OSM, RAW, CACHE = sys.argv[1:4]
SIGMA, BACK, TOL, ES = float(os.environ.get('SIGMA', 7)), float(os.environ.get('BACK', 1)), 0.35, 14     # ES: the least distance of two height keyframes
O, R = json.load(open(OSM)), json.load(open(RAW))
xy = np.array(O['loop'], float)
# the two short ways by Avenue de Monte-Carlo have no shared node with the rest (os_osm.py: gaps): their three points are left out, the avenue's own go on
bad = [R['nodes'][str(i)] for i in (12571844664, 14109303023)]
xy = np.array([p for p in xy if min(math.hypot(p[0] - b[0], p[1] - b[1]) for b in bad) > 0.05]); 
if np.hypot(*(xy[0] - xy[-1])) > 0.05: xy = np.vstack([xy, xy[:1]])
seg = np.hypot(*np.diff(xy, axis=0).T); keep = np.r_[True, seg > 1e-6]; xy = xy[keep]; seg = np.hypot(*np.diff(xy, axis=0).T); cum = np.r_[0, np.cumsum(seg)]
def per(P, cum, n): s = np.arange(n) * cum[-1] / n; return np.stack([np.interp(s, cum, P[:, k]) for k in (0, 1)], 1)
N = int(round(cum[-1])); P = per(xy, cum, N)
def smooth(a, sig):
    r = int(4 * sig); w = np.exp(-.5 * (np.arange(-r, r + 1) / sig) ** 2); w /= w.sum(); return np.convolve(np.r_[a[-r:], a, a[:r]], w, 'valid')
# smoothing cuts the corners: what it took is given back once (Q + smooth(P - Q)), so a hairpin keeps its radius
Q = np.stack([smooth(P[:, k], SIGMA) for k in (0, 1)], 1); Q += BACK * np.stack([smooth((P - Q)[:, k], SIGMA) for k in (0, 1)], 1)
# from the start line (OSM node 4937755860, the painted line on the boulevard)
st = R['nodes']['4937755860']; j0 = int(np.argmin(np.hypot(*(Q - st).T)))
print('// start: %.1f m from the line' % np.hypot(*(Q[j0] - st))); Q = np.roll(Q, -(j0 - 150), axis=0)   # the first point 150 m before the start line
def cr(pts, n=16):
    m = len(pts); o = []
    for i in range(m):
        p = [np.array(pts[(i + k) % m]) for k in (-1, 0, 1, 2)]; t = [0]
        for k in range(3): t.append(t[-1] + max(1e-6, np.hypot(*(p[k + 1] - p[k]))) ** .5)
        u = t[1] + (t[2] - t[1]) * np.arange(n)[:, None] / n
        A = [((t[k + 1] - u) * p[k] + (u - t[k]) * p[k + 1]) / (t[k + 1] - t[k]) for k in range(3)]
        B = [((t[k + 2] - u) * A[k] + (u - t[k]) * A[k + 1]) / (t[k + 2] - t[k]) for k in range(2)]
        o.append(((t[2] - u) * B[0] + (u - t[1]) * B[1]) / (t[2] - t[1]))
    return np.vstack(o)
from scipy.spatial import cKDTree
idx = list(range(0, N - 20, 60))
for _ in range(12):
    pts = np.round(Q[idx], 1); C = cr(pts, 128); d = cKDTree(C).query(Q)[0]; add = []
    for a, b in zip(idx, idx[1:] + [N]):
        if b - a > 9 and d[a:b].max() > TOL: add.append((a + b) // 2)
    if not add: break
    idx = sorted(idx + add)
Ls = np.hypot(*(np.roll(C, -1, 0) - C).T); print('// points %d, length %.1f m, off the OSM line (as mapped): median %.2f, max %.2f m; off the smoothed: max %.2f' % (len(pts), Ls.sum(), np.median(cKDTree(P).query(C)[0]), cKDTree(P).query(C)[0].max(), d.max()))
C2 = per(np.vstack([C, C[:1]]), np.r_[0, np.cumsum(Ls)], int(round(Ls.sum()))); n = len(C2); T = np.roll(C2, -2, 0) - np.roll(C2, 2, 0); T /= np.hypot(*T.T)[:, None]; NM = np.stack([-T[:, 1], T[:, 0]], 1)
h = np.unwrap(np.arctan2(T[:, 1], T[:, 0])); k = (np.roll(h, -3) - np.roll(h, 3) + np.pi) % (2 * np.pi) - np.pi; k /= 6; print('// the smallest radius %.1f m' % (1 / np.abs(k).max()))
# the heights
LAT0, LON0, ROT = 43.73696, 7.42119, 14.4; A_, F_ = 6378137.0, 1 / 298.257223563; E2 = F_ * (2 - F_); s_ = math.sin(math.radians(LAT0)); w_ = 1 - E2 * s_ * s_
M_, N_, c_, r_ = A_ * (1 - E2) / w_ ** 1.5, A_ / math.sqrt(w_), math.cos(math.radians(LAT0)), math.radians(ROT)
def latlon(P): e = P[:, 0] * math.cos(r_) + P[:, 1] * math.sin(r_); so = -P[:, 0] * math.sin(r_) + P[:, 1] * math.cos(r_); return LAT0 - np.degrees(so / M_), LON0 + np.degrees(e / (N_ * c_))
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
off = (-3, 0, 3); ii = np.arange(0, n, 5); ask = np.vstack([C2[ii] + NM[ii] * o for o in off]); la, lo = latlon(ask); key = ['%.6f,%.6f' % p for p in zip(la, lo)]; miss = [q for q in key if q not in cache]
for a in range(0, len(miss), 100):
    m = miss[a:a + 100]; u = 'https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json?lon=%s&lat=%s&resource=ign_rge_alti_wld&delimiter=%%7C&indent=false&measures=false&zonly=true' % ('%7C'.join(q.split(',')[1] for q in m), '%7C'.join(q.split(',')[0] for q in m))
    z = json.load(urllib.request.urlopen(u, timeout=60))['elevations']; assert len(z) == len(m)
    cache.update(zip(m, z)); json.dump(cache, open(CACHE, 'w')); time.sleep(0.3)
Z = np.array([cache[q] for q in key]).reshape(3, -1); assert Z.min() > -50; H = np.median(Z, 0)
# the tunnel's mouths: where the mapped ways with tunnel=yes under the boulevard begin and end (4230891, 1230247123)
ends = [R['nodes'][str(R['ways'][w]['n'][e])] for w in ('4230891', '1230247123') for e in (0, -1)]
at = sorted({int(np.argmin(np.hypot(*(C2 - e).T))) for e in ends}); t0, t1 = at[0], at[-1]
s = ii.astype(float); m = (s < t0 - 6) | (s > t1 + 6); Hr = H.copy(); H = np.interp(s, s[m], H[m])
json.dump({'s': s.tolist(), 'ign': Hr.tolist(), 'h': H.tolist(), 'tun': [t0, t1], 'n': n, 'C': np.round(C2, 2).tolist()}, open(CACHE.replace('.json', '-os.json'), 'w'))
i0 = int(np.argmin(np.hypot(*(C2 - st).T)))
# keyframes: Douglas-Peucker on the profile smoothed by 12 m, to 0.15 m
f = np.interp(np.arange(n), s, H, period=n); f = smooth(f, 6)
kf = {0, n - 1}
def dp(a, b):
    if b - a < 2 * ES: return
    g = np.abs(f[a:b + 1] - np.linspace(f[a], f[b], b - a + 1)); g[:ES] = 0; g[-ES:] = 0; j = a + int(np.argmax(g))
    if g[j - a] > 0.15: kf.add(j); dp(a, j); dp(j, b)
dp(0, n - 1); kf = sorted(kf - {n - 1})
g = np.gradient(f); print('// heights %.1f to %.1f m, steepest +%.1f %% / %.1f %% (at %d and %d m after the start line)' % (f.min(), f.max(), g.max() * 100, g.min() * 100, (g.argmax() - i0) % n, (g.argmin() - i0) % n))
print('points:', json.dumps(pts.tolist(), separators=(',', ':')).replace('.0,', ',').replace('.0]', ']'))
print('start:', C2[i0].round(1).tolist(), ' tunnel:', [round(t0 / n, 4), round(t1 / n, 4)], ' (%d to %d m after the start line)' % (t0 - i0, t1 - i0))
print('elev:', json.dumps([[round(q / n, 4), round(float(f[q]), 1)] for q in kf], separators=(',', ':')))
