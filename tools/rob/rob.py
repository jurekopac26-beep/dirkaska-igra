#!/usr/bin/env python3
# Plastni rob ceste (realizem, rob): iz podatkov proge v repozitoriju (tools/<id>/<id>.json, lu.png, lc.png) izpelje tip pokrajine
# ob vsaki strani ceste na 10 m in ga zapiše v js/world-rob-data.js (ROB_DATA). Samo viri, ki so že v repozitoriju:
#   lu.png  OSM land use (tools/proga-podatki.py, LU: 1 residential ... 14 parking), 10 m celice;
#   lc.png  ESA WorldCover 2021 (10 trees, 20 shrubs, 30 grass, 40 crops, 50 built-up, 60 bare, 80 water, 90 wetland), 10 m celice;
#   water   OSM waterway=ditch / drain (črte v <id>.json): jarek samo, kjer ga OSM ima.
#   walls   OSM barrier=retaining_wall / wall / city_wall ob robu asfalta: betonski ali kamniti rob (koritnica ob zidu);
#   cliffs, shore  OSM natural=cliff, bare_rock, rock, scree ob robu: skala;
#   dem     Copernicus DEM GLO-30 (dem.png): useki (tla ob cesti strmo nad cesto, brez gozda): skala;
#   ways    OSM surface ceste (unpaved, compacted, gravel, dirt, ground ...): makadamski rob.
# Razredi na stran (en znak na 10 m): '-' brez plasti (naselje: robniki in pločniki so drugih graditeljev), 'b' samo bankina (gramoz;
# pesek, voda), 'm' makadam (zemlja in gramoz v barvi tal: gola tla WorldCover 60 na položnem, neutrjena cesta po OSM), 'c' beton
# (koritnica ob opornem zidu OSM), 'k' skala (pečina, gola skala ali melišče OSM ob robu; usek po DEM), 'p' bankina in pokošen pas
# (travnik, polja, nasadi, park), 'g' bankina, ozek pokošen pas in grmovje (grmišče, gozdni rob), 'j' bankina in jarek (OSM ditch /
# drain vzporedno s cesto do 10 m od roba).
# Uporaba: python3 tools/rob/rob.py <id> ...   (zapiše samo te proge, druge v js/world-rob-data.js ostanejo; koror ne: črta igre je iz
# tools/proga, ne iz tools/koror/koror.json)
import json, math, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STEP = 10.0
PROBE = (2.5, 5.0, 8.0)   # m za robom asfalta (halfWidth iz js/tracks/<id>.js)
LU_CLS = {1: '-', 2: '-', 14: '-', 3: 'p', 4: 'p', 5: 'p', 6: 'p', 7: 'p', 10: 'p', 8: 'g', 9: 'g', 11: 'k', 12: 'b', 13: 'b'}
LC_CLS = {50: '-', 30: 'p', 40: 'p', 90: 'p', 20: 'g', 10: 'g', 60: 'm', 80: 'b', 70: 'b'}
UNPAVED = {'unpaved', 'compacted', 'gravel', 'fine_gravel', 'dirt', 'earth', 'ground', 'mud', 'sand', 'pebblestone', 'rock'}
ROCK = {'bare_rock', 'rock', 'scree', 'stone', 'shingle'}
WALL = {'retaining_wall', 'wall', 'city_wall'}
CUT = 5.0     # m: the ground 16 m past the asphalt's edge at least this much above the road (~30 % on average): a cut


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


def dem_at(D, base):
    g = D['grids']['dem']; a = np.asarray(Image.open(os.path.join(base, g['file']))).astype(float) / 10 - 100
    def at(x, z):   # bilinear, m above the sea
        fi, fj = (z - g['z0']) / g['cell'], (x - g['x0']) / g['cell']; i, j = int(fi), int(fj)
        if not (0 <= i < g['nz'] - 1 and 0 <= j < g['nx'] - 1): return None
        u, v = fi - i, fj - j
        return (a[i, j] * (1 - v) + a[i, j + 1] * v) * (1 - u) + (a[i + 1, j] * (1 - v) + a[i + 1, j + 1] * v) * u
    return at


def polylines(L):   # [x, z, ...] lists -> segments array (n, 4)
    S = []
    for P in L:
        P = np.asarray(P, float).reshape(-1, 2)
        if len(P) > 1: S.append(np.c_[P[:-1], P[1:]])
    return np.vstack(S) if S else np.zeros((0, 4))


def seg_side(S, x, z, nx, nz, hw, reach):   # any segment within reach m past the asphalt's edge on this side (and not behind the centre)
    if not len(S): return False
    a, b = S[:, :2], S[:, 2:]; d = b - a; l2 = (d * d).sum(1); l2[l2 == 0] = 1
    t = np.clip(((x - a[:, 0]) * d[:, 0] + (z - a[:, 1]) * d[:, 1]) / l2, 0, 1)
    px, pz = a[:, 0] + d[:, 0] * t - x, a[:, 1] + d[:, 1] * t - z
    dist = np.hypot(px, pz); off = px * nx + pz * nz
    return bool(((dist < hw + reach) & (off > hw * 0.5)).any())


def in_poly(polys, x, z):
    for P in polys:
        P = np.asarray(P, float).reshape(-1, 2); xs, zs = P[:, 0], P[:, 1]
        if not (xs.min() <= x <= xs.max() and zs.min() <= z <= zs.max()): continue
        j = len(P) - 1; c = False
        for i in range(len(P)):
            if (zs[i] > z) != (zs[j] > z) and x < (xs[j] - xs[i]) * (z - zs[i]) / (zs[j] - zs[i] + 1e-12) + xs[i]: c = not c
            j = i
        if c: return True
    return False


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
    dem = dem_at(D, base) if 'dem' in D.get('grids', {}) else None
    Pl = np.asarray(D['line'], float).reshape(-1, 2); cum = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Pl, axis=0).T))])
    hs = np.asarray(D.get('h') or [], float); sH = np.linspace(0, cum[-1], len(hs)) if len(hs) else None
    road_h = (lambda s: float(np.interp(s, sH, hs))) if sH is not None else (lambda s: None)
    s_at = np.arange(n) * STEP
    unp = [(w[0], w[1]) for w in D.get('ways', []) if str(w[7]).lower() in UNPAVED]
    walls = polylines([w[3] for w in D.get('walls', []) if w[0] in WALL])
    rock = polylines(D.get('cliffs', []))
    rockA = [P for k, P in D.get('shore', []) if k in ROCK]
    bridges = D.get('bridges', [])
    why = {}
    for side, sg in (('L', -1), ('R', 1)):
        cl = []
        for k in range(n):
            a, b = max(0, k - 1), min(n - 1, k + 1)
            tx, tz = x[b] - x[a], z[b] - z[a]; l = math.hypot(tx, tz) or 1; tx /= l; tz /= l
            nx, nz = -tz * sg, tx * sg   # (L: levo v smeri vožnje; x vzhod, z jug)
            if any(a <= s_at[k] <= b for a, b in bridges): cl.append('-'); continue   # (the bridge's own deck and railings)
            if seg_side(walls, x[k], z[k], nx, nz, hw, 3.0): cl.append('c'); why['c'] = why.get('c', 0) + 1; continue
            bareish = lc(x[k] + nx * (hw + 4), z[k] + nz * (hw + 4)) in (0, 20, 60, 70)   # (WorldCover: not grass, fields or trees there)
            if seg_side(rock, x[k], z[k], nx, nz, hw, 8.0) or (bareish and any(in_poly(rockA, x[k] + nx * (hw + d), z[k] + nz * (hw + d)) for d in (2.5, 6.0))):
                cl.append('k'); why['k osm'] = why.get('k osm', 0) + 1; continue
            if DS and ditch_near(DS, x[k], z[k], tx, tz, nx, nz, hw): cl.append('j'); continue
            if dem:
                g, g8, h = dem(x[k] + nx * (hw + 16), z[k] + nz * (hw + 16)), dem(x[k] + nx * (hw + 8), z[k] + nz * (hw + 8)), road_h(s_at[k])
                if g is not None and g8 is not None and h is not None and g - h > CUT and g8 - h > CUT * 0.4 and lc(x[k] + nx * (hw + 5), z[k] + nz * (hw + 5)) not in (10, 50) \
                        and lu(x[k] + nx * (hw + 5), z[k] + nz * (hw + 5)) not in (1, 2, 9, 14):
                    cl.append('k'); why['k usek'] = why.get('k usek', 0) + 1; continue
            if any(a <= s_at[k] <= b for a, b in unp): cl.append('m'); why['m osm'] = why.get('m osm', 0) + 1; continue
            votes = {}
            for d in PROBE:
                px, pz = x[k] + nx * (hw + d), z[k] + nz * (hw + d)
                u, w = lu(px, pz), lc(px, pz)
                if u == 11 and w in (10, 30, 40): u = 0   # (OSM bare rock where WorldCover has grass, fields or trees: the land cover's)
                c = LU_CLS.get(u) or LC_CLS.get(w) or 'b'
                votes[c] = votes.get(c, 0) + 1
            cl.append(max(votes, key=lambda c: (votes[c], c == '-')))
        out[side] = smooth(cl)
    md, t = frame_shift(game_points(tid), x, z)
    print(tid, 'shift to the game frame', np.round(t, 1), 'median distance %.1f m' % md, 'sources', why)
    return dict(step=STEP, len=round(L, 1), L=out['L'], R=out['R'], xz=[int(round(v)) for p in zip(x + t[0], z + t[1]) for v in p])


if __name__ == '__main__':
    ids = sys.argv[1:]
    p = os.path.join(ROOT, 'js', 'world-rob-data.js'); res = {}
    if os.path.exists(p):   # the tracks not asked for stay as they are
        m = re.search(r'window\.ROB_DATA = (\{.*\});', open(p, encoding='utf-8').read(), re.S)
        if m: res = json.loads(m.group(1))
    new = {t: track(t) for t in ids}; res.update(new); res = dict(sorted(res.items()))
    for t, r in new.items():
        cnt = {c: (r['L'] + r['R']).count(c) for c in '-bmckpgj'}
        print(t, r['len'], ' '.join('%s %d %%' % (c, round(100 * v / (len(r['L']) * 2))) for c, v in cnt.items() if v))
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* Plastni rob ceste: tip pokrajine ob cesti na vsakih 10 m, levo (L) in desno (R) v smeri vožnje; izdelal tools/rob/rob.py '
                '(ne urejaj).\n   Viri: OpenStreetMap (© sodelavci OpenStreetMap, ODbL; landuse, natural, waterway=ditch/drain) in ESA WorldCover 2021 '
                '(CC BY 4.0), kot sta v tools/<id>/.\n   xz: točke vzorcev v okviru igre (m, x vzhod, z jug, izhodišče na startni črti; premik podatkov tools/rob/rob.py frame_shift), po njih se vzorci proge poiščejo najbližji.\n   Razredi: - brez, b bankina, m makadam, c beton (ob opornem zidu), k skala, p bankina in pokošen pas, g bankina in grmovje, j bankina in jarek.\n'
                '   Dodatni viri: OSM barrier (zidovi), natural=cliff/bare_rock/scree, surface; Copernicus DEM GLO-30 (useki). */\n')
        f.write('window.ROB_DATA = ' + json.dumps(res, separators=(',', ':')) + ';\n')
    print('->', p)
