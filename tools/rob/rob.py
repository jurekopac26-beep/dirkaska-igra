#!/usr/bin/env python3
# Plastni rob ceste (realizem, rob): iz podatkov proge v repozitoriju (tools/<id>/<id>.json, lu.png, lc.png) izpelje tip pokrajine
# ob vsaki strani ceste na 10 m in ga zapiše v js/world-rob-data.js (ROB_DATA). Samo viri, ki so že v repozitoriju:
#   lu.png  OSM land use (tools/proga-podatki.py, LU: 1 residential ... 14 parking), 10 m celice;
#   lc.png  ESA WorldCover 2021 (10 trees, 20 shrubs, 30 grass, 40 crops, 50 built-up, 60 bare, 80 water, 90 wetland), 10 m celice;
#   water   OSM waterway=ditch / drain (črte v <id>.json): jarek samo, kjer ga OSM ima.
# Razredi na stran (en znak na 10 m): '-' brez plasti (naselje: robniki in pločniki so drugih graditeljev), 'b' samo bankina (gola tla,
# skala, pesek, voda), 'p' bankina in pokošen pas (travnik, polja, nasadi, park), 'g' bankina, ozek pokošen pas in grmovje (grmišče,
# gozdni rob), 'j' bankina in jarek (OSM ditch / drain vzporedno s cesto do 10 m od roba).
# Uporaba: python3 tools/rob/rob.py canaries chamarel ella isalo kanaba   (koror ne: črta igre je iz tools/proga, ne iz tools/koror/koror.json)
import json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STEP = 10.0
PROBE = (2.5, 5.0, 8.0)   # m za robom asfalta (halfWidth iz js/tracks/<id>.js)
LU_CLS = {1: '-', 2: '-', 14: '-', 3: 'p', 4: 'p', 5: 'p', 6: 'p', 7: 'p', 10: 'p', 8: 'g', 9: 'g', 11: 'b', 12: 'b', 13: 'b'}
LC_CLS = {50: '-', 30: 'p', 40: 'p', 90: 'p', 20: 'g', 10: 'g', 60: 'b', 80: 'b', 70: 'b'}


def half_width(tid):
    import re
    s = open(os.path.join(ROOT, 'js', 'tracks', tid + '.js'), encoding='utf-8').read()
    m = re.search(r'halfWidth\s*:\s*([0-9.]+)', s)
    return float(m.group(1)) if m else 4.0


def grid(D, base, key):
    g = D['grids'][key]
    a = np.asarray(Image.open(os.path.join(base, g['file'])))
    def at(x, z):
        i, j = int((z - g['z0']) // g['cell']), int((x - g['x0']) // g['cell'])
        return int(a[i, j]) if 0 <= i < g['nz'] and 0 <= j < g['nx'] else 0
    return at


def resample(line, closed, step):
    P = np.asarray(line, float).reshape(-1, 2)
    if closed: P = np.vstack([P, P[:1]])
    seg = np.hypot(*np.diff(P, axis=0).T); cum = np.concatenate([[0], np.cumsum(seg)]); L = cum[-1]
    s = np.arange(0, L + 1e-6, step)
    x = np.interp(s, cum, P[:, 0]); z = np.interp(s, cum, P[:, 1])
    return x, z, L


def game_points(tid):   # the game's own centre line (points of js/tracks/<id>.js, the game's frame)
    import re
    s = open(os.path.join(ROOT, 'js', 'tracks', tid + '.js'), encoding='utf-8').read()
    m = re.search(r'points\s*:\s*(\[\[.*?\]\])', s, re.S)
    return np.asarray(json.loads(m.group(1)), float)


def frame_shift(G, x, z):
    """The game's frame against the data's: some tracks' data have their origin at the first route point (a run-up before the start line,
    tools/<id>/build.py ox, oz), the game's at the start line. A shift only (both x east, z south, the same radii): the one that brings the
    data's line onto the game's points best (nearest points, a few rounds from each start; the least median distance)."""
    def nearest(P, Q):   # each point of Q: the distance to the nearest of P and its index (numpy only)
        D = ((Q[:, None, :] - P[None, :, :]) ** 2).sum(-1); j = D.argmin(1); return np.sqrt(D[np.arange(len(Q)), j]), j
    best = None
    for t0 in (np.zeros(2), G[0] - (x[0], z[0])):
        t = t0.copy()
        for _ in range(12):
            d, j = nearest(np.c_[x + t[0], z + t[1]], G)
            r = G - np.c_[x[j] + t[0], z[j] + t[1]]; ok = d < max(30.0, np.median(d) * 2)
            t = t + r[ok].mean(axis=0)
        d = nearest(np.c_[x + t[0], z + t[1]], G)[0]; md = float(np.median(d))
        if best is None or md < best[0]: best = (md, t)
    return best


def ditches(D):
    return [np.asarray(w[3], float).reshape(-1, 2) for w in D.get('water', []) if w[0] in ('ditch', 'drain')]


def ditch_near(DS, x, z, tx, tz, nx, nz, hw):
    for P in DS:
        for a, b in zip(P[:-1], P[1:]):
            d = b - a; l2 = d @ d or 1.0
            t = max(0.0, min(1.0, ((x - a[0]) * d[0] + (z - a[1]) * d[1]) / l2))
            px, pz = a[0] + d[0] * t - x, a[1] + d[1] * t - z
            off = px * nx + pz * nz   # (m, + na tej strani)
            if hw < off < hw + 10 and abs(px * tx + pz * tz) < 6 and abs(d[0] * tx + d[1] * tz) / math.sqrt(l2) > 0.87:
                return True
    return False


def smooth(c, n=3):   # tekme, krajše od n vzorcev, gredo k sosedu (ne menjaj razreda na vsakih 10 m)
    c = list(c)
    for _ in range(2):
        i = 0
        while i < len(c):
            j = i
            while j < len(c) and c[j] == c[i]: j += 1
            if j - i < n and (i > 0 or j < len(c)):
                fill = c[i - 1] if i > 0 else c[j]
                for k in range(i, j): c[k] = fill
            i = j
    return ''.join(c)


def track(tid):
    base = os.path.join(ROOT, 'tools', tid)
    D = json.load(open(os.path.join(base, tid + '.json'), encoding='utf-8'))
    lu, lc = grid(D, base, 'lu'), grid(D, base, 'lc')
    hw, DS = half_width(tid), ditches(D)
    x, z, L = resample(D['line'], D['closed'], STEP)
    n = len(x); out = {}
    for side, sg in (('L', -1), ('R', 1)):
        cl = []
        for k in range(n):
            a, b = max(0, k - 1), min(n - 1, k + 1)
            tx, tz = x[b] - x[a], z[b] - z[a]; l = math.hypot(tx, tz) or 1; tx /= l; tz /= l
            nx, nz = -tz * sg, tx * sg   # (L: levo v smeri vožnje; x vzhod, z jug)
            if DS and ditch_near(DS, x[k], z[k], tx, tz, nx, nz, hw): cl.append('j'); continue
            votes = {}
            for d in PROBE:
                px, pz = x[k] + nx * (hw + d), z[k] + nz * (hw + d)
                u = lu(px, pz); c = LU_CLS.get(u) or LC_CLS.get(lc(px, pz)) or 'b'
                votes[c] = votes.get(c, 0) + 1
            cl.append(max(votes, key=lambda c: (votes[c], c == '-')))
        out[side] = smooth(cl)
    md, t = frame_shift(game_points(tid), x, z)
    print(tid, 'shift to the game frame', np.round(t, 1), 'median distance %.1f m' % md)
    return dict(step=STEP, len=round(L, 1), L=out['L'], R=out['R'], xz=[int(round(v)) for p in zip(x + t[0], z + t[1]) for v in p])


if __name__ == '__main__':
    ids = sys.argv[1:]
    res = {t: track(t) for t in ids}
    for t, r in res.items():
        cnt = {c: (r['L'] + r['R']).count(c) for c in '-bpgj'}
        print(t, r['len'], ' '.join('%s %d %%' % (c, round(100 * v / (len(r['L']) * 2))) for c, v in cnt.items() if v))
    p = os.path.join(ROOT, 'js', 'world-rob-data.js')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* Plastni rob ceste: tip pokrajine ob cesti na vsakih 10 m, levo (L) in desno (R) v smeri vožnje; izdelal tools/rob/rob.py '
                '(ne urejaj).\n   Viri: OpenStreetMap (© sodelavci OpenStreetMap, ODbL; landuse, natural, waterway=ditch/drain) in ESA WorldCover 2021 '
                '(CC BY 4.0), kot sta v tools/<id>/.\n   xz: točke vzorcev v okviru igre (m, x vzhod, z jug, izhodišče na startni črti; premik podatkov tools/rob/rob.py frame_shift), po njih se vzorci proge poiščejo najbližji.\n   Razredi: - brez, b bankina, p bankina in pokošen pas, g bankina in grmovje, j bankina in jarek. */\n')
        f.write('window.ROB_DATA = ' + json.dumps(res, separators=(',', ':')) + ';\n')
    print('->', p)
