"""Zürich: how high the houses stand over their ground (swisstopo's surface model swissSURFACE3D of 2024 over its terrain model swissALTI3D of 2026,
0.5 m, open data on https://data.geo.admin.ch; Source: Federal Office of Topography swisstopo). swissBUILDINGS3D's bodies (stavbe.py) reach into the
ground, mostly 1.8-3.2 m, and the game sets them onto it: without this every house was almost a storey too tall.

  python3 tools/zurich/visine.py <folder for the tiles>   -> tools/zurich/zurich-visine.json (build.py world counts it into 'rf' and 'bld')

Output: {"foot": [one number a house: how many decimetres its model's foot lies under the lowest ground at the house; null: no real roof],
"wall": [one number a house: the height of its walls' top over that ground in decimetres, as measured; null: not in the tiles, or a hut under a tree],
"gone": [the houses without a model that the surface does not show: OSM still has them], "other": [the models that are another house's than the one that stands there]}.
foot: the median of the surface less the model's roof over all its faces, where it fits (70 % of the cells within 1 m of it, a big one within 2.5 m);
else the middle one of all. The ground: a plane laid through the terrain along the outline, at its lowest corner (a light well or a garage's ramp does
not count)."""
import json, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (posnetek.py beside it; -I leaves its folder off the path)
from posnetek import AB, HERE, HEIGHT, Tiles, mask

PX = 0.5

def faces(b, s):   # zurich-stavbe.json's roof (stavbe.py: the encoding): [slope in x, slope in z, height at the game's origin, [ring of points, ...]]
    k = 0
    def nx():
        nonlocal k
        v = AB[s[k]] * 90 + AB[s[k + 1]]; k += 2; return v
    x0, z0 = b[0] + (nx() - 4050) / 10, b[1] + (nx() - 4050) / 10; nv, nf = nx(), nx(); V = [(x0 + nx() / 10, z0 + nx() / 10) for _ in range(nv)]
    for _ in range(nf):
        gx, gz, h, R = (nx() - 4050) / 500, (nx() - 4050) / 500, (nx() - 4050) / 10, []
        for _ in range(nx()):
            r = []
            for _ in range(nx()):
                if nv > 90: r.append(V[nx()])
                else: r.append(V[AB[s[k]]]); k += 1
            R.append(r)
        yield gx, gz, h - gx * x0 - gz * z0, R

def lower(s, d):   # the same roof d decimetres lower
    k = 4; num = lambda v: INV[v // 90] + INV[v % 90]; val = lambda k: AB[s[k]] * 90 + AB[s[k + 1]]; nv, nf = val(4), val(6); k = 8 + 4 * nv; out = [s[:k]]
    for _ in range(nf):
        a = k; h = val(k + 4); nr = val(k + 6); k += 8
        for _ in range(nr): m = val(k); k += 2 + m * (2 if nv > 90 else 1)
        out += [s[a:a + 4], num(max(0, h - d)), s[a + 6:k]]
    return ''.join(out)
INV = {v: c for c, v in AB.items()}

def outline(b, o):
    if o: return [(o[k], o[k + 1]) for k in range(0, len(o), 2)]
    c, s = math.cos(b[4]), math.sin(b[4]); return [(b[0] + c * u - s * v, b[1] + s * u + c * v) for u, v in ((b[2] / 2, b[3] / 2), (-b[2] / 2, b[3] / 2), (-b[2] / 2, -b[3] / 2), (b[2] / 2, -b[3] / 2))]

def ground(TE, P):   # the lowest corner of the plane through the terrain along the outline, within what is there
    E = []
    for (x, z), (u, w) in zip(P, P[1:] + P[:1]):
        k = max(1, int(math.hypot(u - x, w - z))); E += [(x + (u - x) * q / k, z + (w - z) * q / k) for q in range(k)]
    E = np.array(E); h = TE.at(E[:, 0], E[:, 1])[..., 0].reshape(-1).astype(float); ok = np.isfinite(h) & (h > 100)
    if ok.sum() < 4: return None
    M = E.mean(0); A = np.c_[E - M, np.ones(len(E))]
    for _ in range(4):
        p = np.linalg.lstsq(A[ok], h[ok], rcond=None)[0]; r = np.abs(h - A @ p); t = max(0.4, 2 * np.median(r[ok])); n = np.isfinite(h) & (h > 100) & (r < t)
        if n.sum() < 4: break
        ok = n
    f = h[np.isfinite(h) & (h > 100)]; C = np.c_[np.array(P) - M, np.ones(len(P))]; return float(np.clip((C @ p).min(), np.percentile(f, 1), np.percentile(f, 30)))

def main(folder):
    SU, TE = Tiles(folder, HEIGHT('ch.swisstopo.swisssurface3d-raster', 'swisssurface3d-raster_2024'), PX, [1], 'vrh'), Tiles(folder, HEIGHT('ch.swisstopo.swissalti3d', 'swissalti3d_2026'), PX, [1], 'tla')
    J = json.load(open(os.path.join(HERE, 'zurich.json'))); RF = json.load(open(os.path.join(HERE, 'zurich-stavbe.json'))); O = {o[0]: o[1] for o in J.get('bldOutline', [])}
    at = lambda t, x, z: t.at(x, z)[..., 0].reshape(-1).astype(float); top = lambda m: at(SU, m[0], m[1]); foot, wall, gone, off = [], [], [], []
    for n, b in enumerate(J['bld']):
        P = outline(b, O.get(n)); g = ground(TE, P); w = f = None
        if g is not None:
            a, i = mask([[P]], PX, 0.5), mask([[P]], PX, 2.5)   # the walls' top: the roof's outer 2 m
            if a is not None and len(a[0]) > 5:
                h = top(a); k = set(zip(np.round(i[0], 2), np.round(i[1], 2))) if len(i[0]) < 0.8 * len(a[0]) else set(); r = np.array([q not in k for q in zip(np.round(a[0], 2), np.round(a[1], 2))]); h = h[r & (h > 100)]
                if len(h) > 5: w = float(np.percentile(h, 40)) - g
            if a is not None and len(a[0]) > 11 and not RF[n]:   # (no model: is a house there at all, or only the trees over it?)
                h, t = top(a), at(TE, a[0], a[1]); k = (h > 100) & (t > 100); u = (h - t)[k]; r = np.abs(h - sum(at(SU, a[0] + i, a[1] + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))) / 4)[k]
                if len(u) > 11 and np.median(u) < 1.5 and (u < 1.2).mean() >= 0.7: gone.append(n); w = None
                elif len(u) > 11 and np.median(r) > 0.35 and len(u) * PX * PX < 100: w = None
            if RF[n]:
                D = []
                for gx, gz, c, R in faces(b, RF[n]):
                    m = mask([R], PX, 0.5)
                    if m is not None and len(m[0]): h = top(m); D.append((h - gx * m[0] - gz * m[1] - c)[h > 100])
                if D and sum(map(len, D)) > 60:
                    d = np.concatenate(D); m = np.median(d)
                    q, k, f = np.percentile(np.abs(d - m), 70), len(d) > 200, g - float(m)   # (how well the roof fits the surface; a tree over a small roof, or a house built anew, does not count)
                    if not (q < 1 and (-1 < f < 16 or k and -6 < f <= -1) or k and q < 2.5 and -6 < f < 9): f = None; off.append((n, float(m) - g))
        foot.append(f); wall.append(None if w is None else round(w * 10))
    usual = float(np.median([f for f in foot if f is not None])); k = sum(f is not None for f in foot); other = []
    for n, e in off:   # a model of another house than the one that stands there now (rebuilt since, or a part of it only): 4 m and more off, over a smooth surface (rough: trees over a low house, unless they were 12 m over it)
        a, i = mask([[outline(J['bld'][n], O.get(n))]], PX, 0.5), 0; r = np.abs(at(SU, a[0], a[1]) - sum(at(SU, a[0] + i, a[1] + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))) / 4); r = r[np.isfinite(r) & (r < 100)]
        if abs(e + usual) > (4 if len(r) and np.median(r) < 0.35 else 12) and wall[n] is not None: other.append(n)
    foot = [None if not RF[n] else round(10 * (usual if f is None else f)) for n, f in enumerate(foot)]
    json.dump({'foot': foot, 'wall': wall, 'gone': gone, 'other': other}, open(os.path.join(HERE, 'zurich-visine.json'), 'w'), separators=(',', ':'))
    q = [f for f in foot if f is not None]; print(len(q), 'real roofs,', k, 'measured, the others as usual', round(usual, 2), 'm; foot under the ground, dm, pct 2 10 50 90 98:', np.percentile(q, [2, 10, 50, 90, 98]))
    print(len(gone), 'houses no longer there:', gone); print(len(other), 'models of another house:', other)
    print(sum(w is not None for w in wall), 'of', len(wall), 'walls measured, dm, pct 2 10 50 90 98:', np.percentile([w for w in wall if w is not None], [2, 10, 50, 90, 98]))

if __name__ == '__main__': main(sys.argv[1])
