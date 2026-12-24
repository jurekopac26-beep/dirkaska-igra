#!/usr/bin/env python3
"""Bâlea made longer downhill (24. 12. 2026): the lower ~1.43 km put before the road that is in js/tracks/balea.js, which stays as it is.

Input: tools/proga/raw/balea.json (tools/proga/proga.py balea, without --zapisi: the whole 4.96 km from OpenStreetMap via Overture Maps, Copernicus DEM
GLO-30, WorldCover, Sentinel-2; settings `drzi_izhodisce`, `mreza` in tools/proga/proge.json keep the old origin and the old terrain's nodes).
Usage: python3 tools/balea/podaljsek.py [--vpisi]   (without it only the report). Once: a track already longer is refused.

What stays to the digit: the old points, the old heights from 240 m after the old points[0] on (420 m before the old start line; the old profile's first
metres are flat, the end of its smoothing: there the new profile, lowered to meet the old one), the old terrain's and land cover's cells, the
old buildings, lakes, streams, car parks, farDem and trees. What is new: the points before the old ones, their heights, the terrain, cover and
ground colours to the north (the colours scaled to the old ones where both have them), and the buildings, streams and pylons that the old lists
do not have, at the lists' ends. The metres after the start line (curves, bridges, names, fly, sideRoads, stranske; js/world-balea.js) grow by ADD.
"""
import sys, os, re, json, base64, numpy as np
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(R, 'tools', 'proga'))
from lib import rle64, b64, A64
ADD = 1431; N0 = 1097; JOIN = 240; FADE = 420
P = os.path.join(R, 'js', 'tracks', 'balea.js'); src = open(P).read(); raw = json.load(open(os.path.join(R, 'tools', 'proga', 'raw', 'balea.json')))
pat = lambda k: re.compile(r'^    %s: (.*?),$' % k, re.M)
get = lambda k: json.loads(pat(k).search(src).group(1))
H0 = json.loads('[' + re.search(r'const BALEA_H = \[(.*?)\];', src, re.S).group(1) + ']')
if len(H0) != N0: raise SystemExit('js/tracks/balea.js is already longer (%d heights): nothing to do' % len(H0))
arc = lambda p: np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
def at(p, s, t): return np.array([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])]).T
def proj(p, s, q):
    a, b = p[:-1], p[1:]; d = b - a; u = np.clip(((q - a) * d).sum(1) / (d * d).sum(1), 0, 1); c = a + d * u[:, None]; e = np.hypot(*(c - q).T); i = int(np.argmin(e))
    return s[i] + u[i] * np.hypot(*d[i]), e[i]

# the line: the new points up to the old first one, a whole number of the old heights' steps before it
old = np.array(get('points'), float); so = arc(old); new = np.array(raw['points'], float); sn = arc(new); step = so[-1] / (N0 - 1)
j, off = proj(new, sn, old[0]); K = int(j // step); F = K * step
t = np.arange(j - F, j - 2.5, 5.0); front = np.round(at(new, sn, t), 2)
pts = np.vstack([front, old]); s = arc(pts); F = s[len(front)]; K = int(round(F / step))
hs = np.linspace(0, s[-1], K + N0)   # (the heights' places: the old ones fall on the old ones, to ~cm)
# the heights: the new profile before the join, shifted onto the old one there, the shift faded out downhill
base = float(json.loads(pat('dem').search(src).group(1))['base']); hn = np.array(raw['H']) / 10 + raw['dem']['base']; fn = np.linspace(0, sn[-1], len(hn))
pr = np.array([proj(new, sn, q)[0] for q in at(pts, s, hs[:K + 80])]); up = np.interp(pr, fn, hn); hk = (hs[:K + 80] - F)
jn = K + int(round(JOIN / step)); d = H0[jn - K] / 10 + base - up[jn]
w = np.clip((hk + FADE - JOIN) / FADE, 0, 1); w = w * w * (3 - 2 * w); fr = np.round((up + d * w - base) * 10).astype(int)
H = [int(v) for v in fr[:jn]] + H0[jn - K:]; g = np.diff(H) / 10 / (s[-1] / (len(H) - 1)) * 100
s1 = proj(pts, s, np.array(json.loads(re.search(r'^    start: (\[[^\]]*\])', src, re.M).group(1)), float))[0]; s0 = s1 - ADD; st = at(pts, s, np.array([s0]))[0]; fin = proj(pts, s, np.array(get('finish'), float))[0]
hat = lambda q: float(np.interp(q, hs, H)) / 10 + base
print('points %d + %d, off at the join %.2f m; heights %d + %d; shift at the join %.2f m' % (len(front), len(old), off, K, N0, d))
print('run-up %.1f, race %.1f, past %.1f; start %s, %.1f m; finish %.1f m; steepest %.1f %%, least %.1f %%' % (s0, fin - s0, s[-1] - fin, st.round(2), hat(s0), hat(fin), g.max(), g.min()))
print('grade round the join', g[jn - 12:jn + 12].round(1).tolist())

# the hairpins: the new ones where the new line has them, the old ones ADD metres on (their numbers in the names go by this order)
curves = []
for c in raw['curves']:
    o = float(proj(new, sn, np.array(raw['finish'], float))[0]) - (raw['realKm'] * 1000); q = at(new, sn, np.array([o + c[0]]))[0]; m = proj(pts, s, q)[0] - s0
    if m < ADD - 1 - 20: curves.append([int(round(m)), int(round(hat(s0 + m))), c[2]])
curves += [[c[0] + ADD, c[1], c[2]] for c in get('curves') if c[0] > 0]
hd = np.unwrap(np.arctan2(*np.diff(at(pts, s, np.arange(0, s[-1], 2.0)), axis=0).T[::-1])); k = np.abs(np.convolve(np.gradient(hd) / 2, np.ones(3) / 3, 'same'))
cps = []
for f in (0.2, 0.4, 0.6, 0.8):
    c = s0 + f * (fin - s0); u = np.arange(c - 120, c + 120, 2); u = u[int(np.argmin(np.interp(u, np.arange(len(k)) * 2, k) * 400 + np.abs(u - c) / 60))]; cps.append(at(pts, s, np.array([u]))[0].round(1).tolist())
print('curves', curves); print('cps', cps)

# the terrain: the old cells to the digit; the new trend's rows north of the old ones, new residuals only where the old terrain has none
od, nd = get('dem'), raw['dem']; tr = lambda D: np.frombuffer(base64.b64decode(D['tr']['b64']), '>u2').reshape(D['tr']['nz'], D['tr']['nx']) * D['tr']['step'] + D['tr']['lo']
f = od['tr']['f']; dz = int(round((od['z0'] - nd['z0']) / od['cell']))
if od['x0'] != nd['x0'] or od['nx'] != nd['nx'] or od['nz'] + dz != nd['nz'] or dz % f: raise SystemExit('the grids do not fit')
To, Tn = tr(od), tr(nd); T = Tn.copy(); T[dz // f:] = To
def surf(T, jj, ii):
    i = np.minimum(T.shape[1] - 2, ii // f); m = np.minimum(T.shape[0] - 2, jj // f); u, v = ii / f - i, jj / f - m
    return (T[m, i] * (1 - u) + T[m, i + 1] * u) * (1 - v) + (T[m + 1, i] * (1 - u) + T[m + 1, i + 1] * u) * v
def cells(D, data, n):   # {(row, column): value}
    out = {}; q = 0
    for r, (a, c) in enumerate(D['rows']):
        for i in range(a, a + c): out[r, i] = data[q:q + n]; q += n
    return out
Ro, Rn = cells(od, base64.b64decode(od['res']), 1), cells(nd, base64.b64decode(nd['res']), 1)
Co, Cn = cells(od, base64.b64decode(get('col')['b64']), 2), cells(nd, base64.b64decode(raw['col']['b64']), 2)
rgb = lambda b: np.array([(b[0] >> 3) / 31, (((b[0] & 7) << 3) | (b[1] >> 5)) / 63, (b[1] & 31) / 31])
both = [q for q in Ro if (q[0] + dz, q[1]) in Rn]; sc = np.mean([rgb(Co[q]) for q in both], 0) / np.mean([rgb(Cn[q[0] + dz, q[1]]) for q in both], 0)
rows, res, col, clip = [], bytearray(), bytearray(), 0
for r in range(nd['nz']):
    a, c = nd['rows'][r]; e = a + c
    if r >= dz:
        oa, oc = od['rows'][r - dz]
        if oc: a, e = (min(a, oa), max(e, oa + oc)) if c else (oa, oa + oc)
    if e <= a: rows.append([0, 0]); continue
    rows.append([a, e - a])
    for i in range(a, e):
        o = (r - dz, i)
        if o in Ro: res += Ro[o]; col += Co[o]; continue
        n = Rn.get((r, i)); h = surf(Tn, np.array([r]), np.array([i]))[0] + (n[0] - 128 if n else 0); v = int(round(h - surf(T, np.array([r]), np.array([i]))[0])); clip += abs(v) > 127
        res.append(int(np.clip(v, -128, 127)) + 128); x = np.clip(rgb(Cn[r, i]) * sc, 0, 1) if n else np.zeros(3)
        q = (int(round(x[0] * 31)) << 11) | (int(round(x[1] * 63)) << 5) | int(round(x[2] * 31)); col += bytes([q >> 8, q & 255])
lo = int(np.floor(T.min())) - 1
dem = {**od, 'z0': nd['z0'], 'nz': nd['nz'], 'tr': {**nd['tr'], 'lo': lo, 'b64': b64(np.round((T - lo) / 0.1).astype('>u2').tobytes())}, 'rows': rows, 'res': b64(res)}
def unrle(t, n):
    v = []; i = 0
    while i < len(t):
        c = A64.index(t[i]); i += 1; r = c % 8 + 1
        if r == 8:
            while t[i] == A64[63]: r += 63; i += 1
            r += A64.index(t[i]); i += 1
        v += [c // 8] * r
    assert len(v) == n; return np.array(v, np.uint8)
lo_, ln = get('lc'), raw['lc']; A = unrle(lo_['rle'], lo_['nx'] * lo_['nz']).reshape(lo_['nz'], -1); B = unrle(ln['rle'], ln['nx'] * ln['nz']).reshape(ln['nz'], -1)
same = float((A == B[2 * dz:]).mean()); L = np.vstack([B[:2 * dz], A]); lc = {**ln, 'rle': rle64(L)}
print('terrain: %d cells (%d old), clipped %d; colours scaled by %s; land cover the same in %.1f %% of the old cells; new part by class %s' % (len(res), len(Ro), clip, sc.round(3), same * 100, np.bincount(B[:2 * dz].ravel(), minlength=8).tolist()))

# the things on it: the old lists, the new ones at the ends
mid = lambda o: np.mean(np.array(o['p'] if isinstance(o, dict) else o[:2]).reshape(-1, 2), 0)
def more(a, b): return a + [o for o in b if all(np.abs(mid(o) - mid(q)).max() > 0.8 for q in a)]
tri = lambda p: [p[i:i + 3] for i in range(0, len(p), 3)]
bld, streams = get('bld'), get('streams'); nb = [o for o in more([], raw['bld']) if o[1] < od['z0']]
out = {'alt': [int(round(hat(s0))), get('alt')[1]], 'realKm': round((fin - s0) / 1000, 2), 'cps': cps, 'curves': curves, 'dem': dem, 'lc': lc, 'col': {'b64': b64(col)}, 'bld': bld + nb, 'streams': more(streams, raw['streams']),
       'pylons': sum(more(tri(get('pylons')), tri(raw['pylons'])), []), 'bridges': [[a + ADD, b + ADD] for a, b in get('bridges')], 'points': pts.round(2).tolist()}
print('new: buildings %d, streams %d, pylons %d' % (len(nb), len(out['streams']) - len(streams), (len(out['pylons']) - len(get('pylons'))) // 3), 'alt', out['alt'], 'realKm', out['realKm'])
if '--vpisi' in sys.argv:
    js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    for key, v in out.items(): src, n = pat(key).subn(lambda _: '    %s: %s,' % (key, js(v)), src, count=1); assert n == 1, key
    i = src.index('const BALEA_H = [') + 17; e = src.index('];', i); src = src[:i] + ','.join(map(str, H)) + src[e:]
    src = re.sub(r'^    start: \[[^\]]*\]', '    start: %s' % js(st.round(2).tolist()), src, count=1, flags=re.M)
    open(P, 'w').write(src); print('written', P)
