"""Monte Carlo: js/data/monaco.js, the town round the game's road, from OpenStreetMap and the Copernicus DEM GLO-30 (docs/proge/monaco.md).
  python3 tools/monaco/fetch_osm.py <raw>/osm; python3 tools/monaco/osm_merge.py <raw>/osm <raw>/monaco-osm.json
  node tools/monaco/proga.js . <raw>/track.json; python3 tools/monaco/os_osm.py <raw>/monaco-osm.json <raw>/track.json <raw>/os-osm.json
  python3 tools/monaco/build.py <raw> js/data/monaco.js [check.png]        (<raw>/dem/glo30.tif: the DEM tile N43 E007; <raw>/worldcover.tif: tools/monaco/fetch_wc.py)
The game's road follows the circuit's mapped line (os_igra.py), smoothed: at most 3.5 m beside it. The town is shifted by that small
difference (warp.py), so near the road every point keeps its real side of the road and its real distance from it. Houses are moved whole. Nothing may stand in the road: what would is moved off it or left out."""
import base64, json, math, os, sys, zlib
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import griddata
from scipy.ndimage import grey_opening, gaussian_filter
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, MultiLineString, box as sbox
from shapely.strtree import STRtree
from shapely.ops import unary_union
from shapely import affinity
import rasterio
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from warp import Warp

raw, out = sys.argv[1], sys.argv[2]; png = sys.argv[3] if len(sys.argv) > 3 else None
OSM = json.load(open(os.path.join(raw, 'monaco-osm.json'))); TR = json.load(open(os.path.join(raw, 'track.json'))); OS = json.load(open(os.path.join(raw, 'os-osm.json')))
NODES, WAYS, RELS, NT = OSM['nodes'], OSM['ways'], OSM['rels'], OSM['ntags']
G, RL = np.array(OS['game'], float), np.array(OS['real'], float); n = len(G)
PT = np.roll(np.array(TR['pts'], float), -round(TR['startS'] / TR['ds']), axis=0); assert np.abs(PT[:, :2] - G).max() < 0.05
BL, BR, HY = PT[:, 3], PT[:, 4], PT[:, 2]
TUN = [(f * TR['len'] - TR['startS']) % TR['len'] / TR['ds'] for f in TR['tunnel']]      # the tunnel, in samples from the start line
in_tun = lambda i, m=0: TUN[0] - m <= i <= TUN[1] + m
sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
rnd = np.random.RandomState(1929)

class Line:
    def __init__(s, L):
        s.L, s.n = L, len(L); d = np.roll(L, -1, 0) - np.roll(L, 1, 0); s.t = d / np.hypot(d[:, 0], d[:, 1])[:, None]
        s.nm = np.stack([-s.t[:, 1], s.t[:, 0]], 1); s.tree = cKDTree(L); s.ds = float(np.mean(np.hypot(*(np.roll(L, -1, 0) - L).T)))
    def sd(s, P):
        """the sample (fraction) and the signed distance beside the line (+ right, the game's T.nx), and the distance to the nearest other stretch"""
        P = np.atleast_2d(P); dist, j = s.tree.query(P); v = P - s.L[j]; al = (v * s.t[j]).sum(1); la = (v * s.nm[j]).sum(1)
        d = np.sign(la) * dist; d2 = np.full(len(P), 1e4)
        for k, near in enumerate(s.tree.query_ball_point(P, np.minimum(3 * dist + 30, 400))):
            o = [q for q in near if min((q - j[k]) % s.n, (j[k] - q) % s.n) > 60 + dist[k] * 0.8]
            if o: d2[k] = np.hypot(*(s.L[o] - P[k]).T).min()
        return j + np.clip(al / s.ds, -0.5, 0.5), d, d2
    def at(s, i, d):
        i = np.asarray(i, float) % s.n; i0 = np.floor(i).astype(int) % s.n; i1 = (i0 + 1) % s.n; f = (i - np.floor(i))[:, None]
        nm = s.nm[i0] * (1 - f) + s.nm[i1] * f; nm /= np.hypot(nm[:, 0], nm[:, 1])[:, None]
        return s.L[i0] * (1 - f) + s.L[i1] * f + nm * np.asarray(d)[:, None]

W = Warp(G, RL); GL, RLn = Line(G), Line(RL)
def to_game(P):
    """real metres -> the game's: beside the road by the place along it and the distance from it, far from it by the spline"""
    P = np.atleast_2d(np.asarray(P, float)); ir, d, d2 = RLn.sd(P); ig = np.interp(ir % n, W.Jg, np.arange(n))
    w = (1 - sstep(25, 70, np.abs(d))) * sstep(0, 1, (d2 - np.abs(d)) / (np.abs(d) + 10))
    return GL.at(ig, d) * w[:, None] + W(P) * (1 - w)[:, None]
def turn(c, e=4.0):
    a, b = to_game([c + [e, 0], c - [e, 0]]), to_game([c + [0, e], c - [0, e]]); J = np.stack([a[0] - a[1], b[0] - b[1]], 1) / (2 * e)
    return math.atan2(J[1, 0] - J[0, 1], J[0, 0] + J[1, 1])
def dens(P, step=8.0):
    P = np.asarray(P, float); o = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        k = max(1, int(math.ceil(np.hypot(*(b - a)) / step)))
        for q in range(1, k + 1): o.append(a + (b - a) * q / k)
    return np.array(o)
xy = lambda ids: np.array([NODES[str(i)] for i in ids if str(i) in NODES], float)

# the road's corridor in the game (to the barriers and a little more), with and without the tunnel
def corridor(m, tunnel=True):
    from shapely.ops import unary_union
    q = []
    for i in range(n):
        if not tunnel and in_tun(i, 2): continue
        j = (i + 1) % n
        q.append(Polygon([G[i] - GL.nm[i] * (BL[i] + m), G[j] - GL.nm[j] * (BL[j] + m), G[j] + GL.nm[j] * (BR[j] + m), G[i] + GL.nm[i] * (BR[i] + m)]).buffer(0.05))
    return unary_union(q)
COR = corridor(1.5); CORO = corridor(1.5, False); COR4 = corridor(4.0); COR12 = corridor(12.0)   # morje 12 m za ograjo: celica tal (8 m) ob ograji nima oglišča v morju
AX = LineString(np.vstack([G, G[:1]]))
gdist = lambda P: GL.tree.query(np.atleast_2d(P))[0]

# ---- the ground: Copernicus DEM GLO-30 (a surface model: the houses and the trees opened away), carried to the game's world ----
LAT0, LON0, ROT = 43.73696, 7.42119, 14.4
A_, F_ = 6378137.0, 1 / 298.257223563; E2 = F_ * (2 - F_); s_ = math.sin(math.radians(LAT0)); w_ = 1 - E2 * s_ * s_
M_, N_, c_, r_ = A_ * (1 - E2) / w_ ** 1.5, A_ / math.sqrt(w_), math.cos(math.radians(LAT0)), math.radians(ROT)
def latlon(P):
    P = np.atleast_2d(P); e = P[:, 0] * math.cos(r_) + P[:, 1] * math.sin(r_); so = -P[:, 0] * math.sin(r_) + P[:, 1] * math.cos(r_)
    return LAT0 - np.degrees(so / M_), LON0 + np.degrees(e / (N_ * c_))
ds_ = rasterio.open(os.path.join(raw, 'dem', 'glo30.tif')); DSM = ds_.read(1).astype(float); DSM[DSM < -50] = 0
DTM = gaussian_filter(grey_opening(DSM, size=(4, 5)), 0.8)
def dem(P, src=DTM):
    la, lo = latlon(P); r, c = rasterio.transform.rowcol(ds_.transform, lo, la, op=lambda v: v); r = np.asarray(r) - 0.5; c = np.asarray(c) - 0.5
    r0 = np.clip(np.floor(r).astype(int), 0, src.shape[0] - 2); c0 = np.clip(np.floor(c).astype(int), 0, src.shape[1] - 2); fr, fc = np.clip(r - r0, 0, 1), np.clip(c - c0, 0, 1)
    return (src[r0, c0] * (1 - fc) + src[r0, c0 + 1] * fc) * (1 - fr) + (src[r0 + 1, c0] * (1 - fc) + src[r0 + 1, c0 + 1] * fc) * fr
X0, X1, Z0, Z1 = G[:, 0].min() - 700, G[:, 0].max() + 700, G[:, 1].min() - 700, G[:, 1].max() + 700; CELL = 14
gx, gz = np.arange(X0, X1 + CELL, CELL), np.arange(Z0, Z1 + CELL, CELL)
rx, rz = np.meshgrid(np.arange(RL[:, 0].min() - 1300, RL[:, 0].max() + 1300, 16), np.arange(RL[:, 1].min() - 1300, RL[:, 1].max() + 1300, 16)); RP = np.stack([rx.ravel(), rz.ravel()], 1)
GP = np.vstack([to_game(RP[k:k + 20000]) for k in range(0, len(RP), 20000)]); hv = dem(RP)
MX, MZ = np.meshgrid(gx, gz); DEMG = griddata(GP, hv, (MX, MZ), method='linear'); bad = np.isnan(DEMG)
if bad.any(): DEMG[bad] = griddata(GP, hv, (MX[bad], MZ[bad]), method='nearest')
DEMG = np.clip(DEMG, 0, None)
gh = lambda P: (lambda q: DEMG[np.clip(((q[:, 1] - Z0) / CELL).round().astype(int), 0, len(gz) - 1), np.clip(((q[:, 0] - X0) / CELL).round().astype(int), 0, len(gx) - 1)])(np.atleast_2d(P))

# ---- the sea: the coastline (land on its left), closed far out; kept off the road ----
cw = {k: v for k, v in WAYS.items() if v['t'].get('natural') == 'coastline'}; start = {v['n'][0]: k for k, v in cw.items()}; ends = {v['n'][-1] for v in cw.values()}
k0 = [k for k, v in cw.items() if v['n'][0] not in ends][0]; chain = []
while k0 is not None: chain += cw[k0]['n'] if not chain else cw[k0]['n'][1:]; k0 = start.get(chain[-1])
C = xy(chain); v = C[-1] - C[0]; v = np.array([-v[1], v[0]]) / np.hypot(*v) * 5000        # (the sea is on the coastline's right)
BOXG = sbox(X0 - 400, Z0 - 400, X1 + 400, Z1 + 400)
seaP = Polygon(to_game(dens(np.vstack([C, C[-1] + v, C[0] + v, C[:1]]), 10))).buffer(0).intersection(BOXG).difference(COR12)
if isinstance(seaP, MultiPolygon): seaP = max(seaP.geoms, key=lambda g: g.area)
seaP = seaP.simplify(1.2); SEA_HOLES = len(seaP.interiors); seaP = Polygon(seaP.exterior)
# past the two ends of the mapped coastline (its data stops there) the sea is where the DEM is at the sea's level, not a straight line out from the ends
CG = to_game(dens(C, 10)); _, ce = cKDTree(CG).query(np.stack([MX.ravel(), MZ.ravel()], 1)); past = ((ce < 3) | (ce > len(CG) - 4)).reshape(MX.shape)
DS0 = griddata(GP, dem(RP, DSM), (MX, MZ), method='linear', fill_value=0); wet = past & (DS0 < 0.6); h2 = CELL / 2
cells = lambda m: unary_union([sbox(gx[i] - h2, gz[j] - h2, gx[i] + h2, gz[j] + h2) for j, i in zip(*np.nonzero(m))]) if m.any() else Polygon()
seaF = seaP.difference(cells(past & ~wet)).union(cells(wet)).buffer(12).buffer(-20).buffer(8)
if isinstance(seaF, MultiPolygon): seaF = max(seaF.geoms, key=lambda g: g.area)
zone = cells(past).buffer(30); seaF = seaF.intersection(zone).union(seaP.difference(zone)).buffer(0.5).buffer(-0.5)      # (the mapped coast itself stays as it is)
if isinstance(seaF, MultiPolygon): seaF = max(seaF.geoms, key=lambda g: g.area)
seaF = Polygon(seaF.exterior).simplify(1.2); print('sea past the coastline ends: cells', int(past.sum()), 'wet', int(wet.sum()), 'area km2', round(seaF.area / 1e6, 2))
print('corridor m2', round(COR.area), round(CORO.area)); print('sea', len(seaP.exterior.coords), 'pts, holes', SEA_HOLES, 'area km2', round(seaP.area / 1e6, 2), 'chain', len(chain), 'of', sum(len(v['n']) for v in cw.values()))

# ---- houses: moved whole (the middle by the map, turned by the map's local turn); off the road, or left out ----
def tagh(t):
    for k in ('height', 'building:height'):
        try: return float(str(t[k]).replace('m', '').strip())
        except Exception: pass
    try: return float(t['building:levels']) * 3.1 + 1.2 + float(t.get('roof:levels', 0) or 0) * 2.5
    except Exception: return 0
outl = []
for k, wv in WAYS.items():
    if wv['t'].get('building') and len(wv['n']) > 3 and wv['n'][0] == wv['n'][-1]: outl.append((wv['t'], xy(wv['n'])))
for k, rv in RELS.items():
    if rv['t'].get('building') and rv['t'].get('type') == 'multipolygon':
        for ty, ref, role in rv['m']:
            wv = WAYS.get(str(ref))
            if ty == 'way' and role == 'outer' and wv and len(wv['n']) > 3 and wv['n'][0] == wv['n'][-1]: outl.append((rv['t'], xy(wv['n'])))
RAX = LineString(np.vstack([RL, RL[:1]])); cand = []; stat = dict(far=0, small=0, road=0, moved=0, overlap=0, water=0, tall=0, lev=0, est=0, dflt=0, roof=0)
for t, P in outl:
    if len(P) < 4: continue
    rp = Polygon(P).buffer(0)
    if rp.is_empty or rp.area < 14 or not isinstance(rp, Polygon): stat['small'] += 1; continue
    c = np.array(rp.centroid.coords[0]); cg = to_game(c)[0]; dg = gdist(cg)[0]
    if dg > 620 or (dg > 380 and rp.area < 260): stat['far'] += 1; continue
    over = rp.intersects(RAX) and t.get('building') not in ('roof',)                       # the real road runs under it: the tunnel's houses
    gp = affinity.translate(affinity.rotate(rp, math.degrees(turn(c)), origin=tuple(c), use_radians=False), cg[0] - c[0], cg[1] - c[1])
    cand.append([rp.area, t, rp, gp, over, c])
cand.sort(key=lambda q: -q[0]); kept = []; tree_geoms = []
for area, t, rp, gp, over, c in cand:
    cor = CORO if over else COR; moved = 0
    if gp.intersects(cor):
        cg = np.array(gp.centroid.coords[0]); i = GL.tree.query(cg)[1]; side = np.sign((cg - G[i]) @ GL.nm[i]) or 1
        for q in range(14):
            gp = affinity.translate(gp, *(GL.nm[i] * side)); moved += 1
            if not gp.intersects(cor): break
        if gp.intersects(cor): stat['road'] += 1; continue
        stat['moved'] += 1
    if over and not gp.intersects(COR): over = False
    if gp.intersection(seaP).area > 0.5 * gp.area and not t.get('man_made'): stat['water'] += 1; continue
    hit = [g for g in tree_geoms if g.intersects(gp) and g.intersection(gp).area > 0.25 * gp.area]
    if hit: stat['overlap'] += 1; continue
    h = tagh(t)
    if h: stat['tall' if 'height' in t else 'lev'] += 1
    else:
        est = float(dem(c, DSM)[0] - dem(c, DTM)[0]); dflt = 9.5 if area < 90 else 13 if area < 260 else 19 if area < 700 else 25
        if est > dflt + 8 and area > 200: h = min(est * 0.9, 90); stat['est'] += 1
        else: h = dflt + (hash(round(area * 7)) % 3) * 3.1; stat['dflt'] += 1
    if t.get('building') == 'roof' and not tagh(t): h = 4.5; stat['roof'] += 1   # a canopy on posts, not a house: no height tag, so a plain single storey
    kind = 4 if t.get('tower:type') == 'diving' else 1 if t.get('building') in ('church', 'chapel', 'cathedral') or t.get('amenity') == 'place_of_worship' else 3 if t.get('building') == 'roof' else 2 if h > 45 else 0   # (4: a diving tower by a pool)
    g2 = gp.simplify(0.7)
    if not isinstance(g2, Polygon) or g2.is_empty or len(g2.exterior.coords) < 4: continue
    kept.append((g2, min(h, 170), kind, over)); tree_geoms.append(gp)
print('houses', len(kept), stat)
BT = STRtree([k[0] for k in kept]); in_house = lambda p: len(BT.query(Point(p), predicate='within')) > 0

# ---- lines and points: every point by the map; what lands in the road is cut away ----
def lines(sel, maxd, cut=COR, step=8, simp=0.6):
    o = []
    for k, wv in WAYS.items():
        v = sel(wv['t'])
        if v is None or len(wv['n']) < 2: continue
        P = xy(wv['n'])
        if len(P) < 2 or gdist(to_game(P[[0, len(P) // 2, -1]])).min() > maxd + 150: continue
        ln = LineString(to_game(dens(P, step))).simplify(simp); ln = ln.difference(cut) if cut is not None else ln
        for g in (ln.geoms if isinstance(ln, (MultiLineString,)) or ln.geom_type == 'GeometryCollection' else [ln]):
            if g.geom_type == 'LineString' and g.length > 2 and g.distance(AX) < maxd: o.append((v, np.array(g.coords), wv['t']))
    return o
circuit = {str(ref) for rv in RELS.values() if rv['t'].get('type') in ('circuit', 'route') and (rv['t'].get('sport') == 'motor' or 'raceway' in str(rv['t'])) for ty, ref, ro in rv['m'] if ty == 'way'}
RW = {'primary': 8, 'secondary': 7.5, 'tertiary': 6.5, 'residential': 5.5, 'unclassified': 5.5, 'living_street': 5, 'pedestrian': 4.5, 'service': 3.6,
      'primary_link': 5, 'secondary_link': 5, 'tertiary_link': 5}
under = lambda t: t.get('tunnel') in ('yes', 'building_passage') or t.get('covered') == 'yes' or t.get('bridge') == 'yes' or t.get('indoor') == 'yes' or str(t.get('layer', '0')).startswith('-') or str(t.get('level', '0')).startswith('-')
def rsel(t):
    hw = t.get('highway')
    if hw not in RW or under(t) or t.get('area') == 'yes': return None
    try: return float(t['width'])
    except Exception: return RW[hw] + (1.5 if t.get('lanes') in ('3', '4') else 0)
circ_r = [LineString(xy(WAYS[k]['n'])) for k in circuit if k in WAYS and len(xy(WAYS[k]['n'])) > 1]
roads = []
for wdt, P, t in lines(rsel, 330, COR):
    ln = LineString(P)
    if ln.distance(AX) < 0.5 and ln.length < 6: continue
    mid = np.array(ln.interpolate(0.5, normalized=True).coords[0]); iq, dq, _ = GL.sd(mid)
    if abs(dq[0]) < (BR if dq[0] > 0 else BL)[int(iq[0]) % n] + 5 and ln.length < 40 and abs(math.remainder(math.atan2(*(P[-1] - P[0])[::-1]) - math.atan2(*GL.t[int(iq[0]) % n][::-1]), math.pi)) < 0.35: continue   # the circuit's own street, drawn again beside the game's
    roads.append((wdt, P))
# (the circuit's own streets are the game's road: the ways of the real circuit are left out by their distance to the real line)
def not_circuit(t, P_real): return True
steps = [(float(t.get('width', 2)) if str(t.get('width', '')).replace('.', '').isdigit() else 2.2, P) for v, P, t in lines(lambda t: 1 if t.get('highway') == 'steps' and not under(t) else None, 230)]
WK = {'wall': 0, 'retaining_wall': 1, 'hedge': 2, 'fence': 3, 'city_wall': 4}
walls = [(v, P) for v, P, t in lines(lambda t: WK.get(t.get('barrier')) if not under(t) else None, 300)] + [(5, P) for v, P, t in lines(lambda t: 5 if t.get('natural') == 'cliff' else None, 400)]
def polys(sel, maxd, simp=0.8, cut=None):
    o = []; areas = [(wv['t'], xy(wv['n']), []) for wv in WAYS.values() if len(wv['n']) > 3 and wv['n'][0] == wv['n'][-1] and sel(wv['t']) is not None]
    for rv in RELS.values():      # multipolygons whose rings are closed ways (Place du Casino): the outer rings with the holes in them
        if rv['t'].get('type') != 'multipolygon' or rv['t'].get('building') or sel(rv['t']) is None: continue
        rg = {'outer': [], 'inner': []}
        for ty, ref, role in rv['m']:
            wv = WAYS.get(str(ref))
            if ty == 'way' and role in rg and wv and len(wv['n']) > 3 and wv['n'][0] == wv['n'][-1]: rg[role].append(xy(wv['n']))
        areas += [(rv['t'], P, rg['inner']) for P in rg['outer']]
    for t, P, holes in areas:
        v = sel(t)
        if len(P) < 4 or gdist(to_game(P[[0, len(P) // 2]])).min() > maxd + 150: continue
        g = Polygon(to_game(dens(P, 8))).buffer(0)
        for h in holes: g = g.difference(Polygon(to_game(dens(h, 8))).buffer(0))
        if cut is not None: g = g.difference(cut)
        for q in (g.geoms if isinstance(g, MultiPolygon) else [g]):
            q = q.simplify(simp)
            if isinstance(q, Polygon) and q.area > 6 and q.distance(AX) < maxd: o.append((v, q, t))
    return o
GK = lambda t: 2 if t.get('natural') in ('wood', 'scrub') or t.get('landuse') == 'forest' else 1 if t.get('leisure') in ('park', 'garden') or t.get('landuse') in ('grass', 'village_green', 'flowerbed', 'recreation_ground') or t.get('natural') in ('grassland', 'shrubbery') else 3 if t.get('natural') in ('beach', 'sand') else 4 if t.get('natural') in ('bare_rock', 'scree') else None
greens = polys(GK, 650, 1.0, COR)
pools = [(v, q) for v, q, t in polys(lambda t: 1 if t.get('leisure') == 'swimming_pool' and not under(t) else None, 330, 0.5, COR4) if not in_house(q.centroid.coords[0]) and q.area > 20]
# the ground's surfaces beside the road: 1 asphalt (car parks, service yards), 2 stone paving (pedestrian areas, squares), 3 sports grounds and playgrounds
def PK(t):
    if under(t) or t.get('building') or t.get('parking') in ('underground', 'multi-storey', 'rooftop'): return None
    if t.get('amenity') == 'parking' or (t.get('highway') in ('service', 'residential', 'unclassified', 'tertiary') and t.get('area') == 'yes'): return 1
    if t.get('highway') in ('pedestrian', 'footway') or t.get('place') == 'square': return 1 if t.get('surface') == 'asphalt' else 2      # (the esplanade by the harbour is asphalt)
    if t.get('leisure') in ('pitch', 'playground'): return 3
    if t.get('landuse') == 'construction': return 4
    return None
paved = []
TUNP = LineString(G[int(TUN[0]) - 4:int(TUN[1]) + 4]).buffer(44, cap_style=2)      # the hill over the tunnel has its own surface
for v, q, t in polys(PK, 230, 0.5, COR):
    q = q.difference(seaP).difference(TUNP)
    for g in (q.geoms if isinstance(q, MultiPolygon) else [q]):
        if isinstance(g, Polygon) and g.area > 25: paved.append((v, Polygon(g.exterior, [h for h in g.interiors if Polygon(h).area > 12])))
# mapped pavements (footway=sidewalk): lines, 2 m wide unless tagged; within 90 m of the road, clear of the streets, the houses, the quay's own strip and what is paved already
walk = []
for wv in WAYS.values():
    t = wv['t']
    if t.get('footway') != 'sidewalk' or t.get('surface') == 'asphalt' or under(t) or len(wv['n']) < 2: continue
    P = to_game(dens(xy(wv['n']), 6))
    if gdist(P).min() < 90: walk.append(LineString(P).buffer((float(t['width']) if str(t.get('width', '')).replace('.', '').isdigit() else 2.0) / 2, cap_style=2, join_style=2))
walk = unary_union(walk).intersection(AX.buffer(90)).difference(COR).difference(seaP.buffer(13)).difference(unary_union([LineString(P).buffer(max(3.2, w) / 2 + 0.2) for w, P in roads] + [k[0].buffer(0.05) for k in kept] + [q for v, q in paved] + [TUNP]))
nw = 0; lone = []; STR_ = unary_union([LineString(P).buffer(max(3.2, w) / 2) for w, P in roads] + [COR] + [q for v, q in paved]).buffer(2.5)      # (a short piece away from every drawn street and paving would lie alone in the ground)
for g in walk.geoms:
    g = g.buffer(-0.3, join_style=2).buffer(0.3, join_style=2).simplify(0.25)
    for q in (g.geoms if isinstance(g, MultiPolygon) else [g]):
        if 8 < q.area < 60 and q.exterior.intersection(STR_).length < 0.5 * q.exterior.length: lone.append(round(q.area)); continue
        if q.area > 8: paved.append((2, Polygon(q.exterior, [h for h in q.interiors if Polygon(h).area > 4]))); nw += q.area
print('sidewalks m2', round(nw), 'alone, left out', lone)
# ---- the bays of the mapped car parks: white lines, laid out by the outline (OSM has the outline, not the lines): kerbside strips under 3.2 m along (5.5 m bays), to 7 m across (2.5 m),
# wider ones in rows 5 m deep along the long sides; motorcycle parks 1 m; as many bays as the tag capacity says, where it is given and fits ----
bays = []
def bay(t, q):
    moto = t.get('amenity') == 'motorcycle_parking' or t.get('parking') == 'motorcycle'; R4 = np.array(q.minimum_rotated_rectangle.exterior.coords)[:4]
    if np.hypot(*(R4[1] - R4[0])) < np.hypot(*(R4[2] - R4[1])): R4 = np.roll(R4, -1, 0)
    o = R4[0]; u = R4[1] - R4[0]; v = R4[3] - R4[0]; Lr = np.hypot(*u); Wr = np.hypot(*v); u, v = u / Lr, v / Wr; fill = q.area / (Lr * Wr); segs = []; q2 = q.buffer(0.15)
    def add(a, b):
        g = LineString([a, b]).intersection(q2)
        for e in (g.geoms if hasattr(g, 'geoms') else [g]):
            if e.geom_type == 'LineString' and e.length > 1.0: segs.append(np.array(e.coords)[[0, -1]])
    if fill < 0.6:      # a strip bent along the road: the lines stand across the road's line
        i, d, _ = GL.sd(np.array(q.exterior.coords)); ref = i[0]; i = ref + (i - ref + n / 2) % n - n / 2; a, b = i.min(), i.max(); Ls = (b - a) * GL.ds; wd = q.area / Ls; st = 5.5 if wd < 3.2 else 2.5
        for k in range(int(Ls / st) + 1): add(GL.at([a + k * st / GL.ds], [d.min() - 1])[0], GL.at([a + k * st / GL.ds], [d.max() + 1])[0])
        return segs
    st = 1.0 if moto else 5.5 if Wr < 3.2 else 2.5; k = max(1, int(round(Lr / st)))
    try:
        cp = int(t.get('capacity', 0)); k = cp if cp and 0.7 * k < cp < 1.3 * k else k
    except ValueError: pass
    rows = [(0, Wr)] if Wr < 7 else [(0, 5.0)] if Wr < 13 else [(0, 5.0), (Wr - 5.0, Wr)]
    for w0, w1 in rows:
        for j in range(k + 1): add(o + u * Lr * min(max(j / k, 0.002), 0.998) + v * w0, o + u * Lr * min(max(j / k, 0.002), 0.998) + v * w1)
    return segs
def PB(t):
    if under(t) or t.get('building') or t.get('parking') in ('underground', 'multi-storey', 'rooftop'): return None
    return 1 if t.get('amenity') in ('parking', 'motorcycle_parking') else None
for v, q, t in polys(PB, 110, 0.5, None):
    if q.area < 12 or q.area > 2000 or q.distance(AX) > 90: continue
    c = np.array(q.centroid.coords[0]); sg = [s_ for s_ in bay(t, q) if not TUNP.intersects(LineString(s_)) and not in_house(s_.mean(0))]; bays += sg
    iq, dq, _ = GL.sd(c); print('bays', t.get('amenity'), t.get('parking'), t.get('capacity'), round(q.area), 'm2 at', round(float(iq[0]) * TR['ds']), 'lat', round(float(dq[0])), 'lines', len(sg))
# basins of fountains and small ponds: water at the ground's level (the square before the casino)
basins = [q for v, q, t in polys(lambda t: 1 if (t.get('amenity') == 'fountain' or t.get('natural') == 'water') and not under(t) else None, 160, 0.3, COR4) if 8 < q.area < 900 and not in_house(q.centroid.coords[0])]
# the paddock side: the outline mapped for the pit building (put up for some weeks a year) and the lines of the pit lane and its exit
pit_h = [Polygon(to_game(xy(wv['n']))) for wv in WAYS.values() if wv['t'].get('line') == 'yes' and 'pit lane' in wv['t'].get('name', '').lower() and wv['n'][0] == wv['n'][-1]]
pit_l = [LineString(to_game(dens(xy(wv['n']), 6))).simplify(0.1) for wv in WAYS.values() if wv['t'].get('highway') == 'raceway' and 'stands' in wv['t'].get('name', '')]
print('basins', [round(b.area) for b in basins], 'pit', [round(p.area) for p in pit_h], [round(l.length) for l in pit_l], 'pit to road', [round(p.distance(COR), 1) for p in pit_h])
paved.sort(key=lambda a: (a[0] != 4, a[0] != 2, -a[1].area))      # drawn in this order: bare ground of building sites, paving, then asphalt and sports grounds over it
if os.environ.get('MC_LIST'):
    for v, q in paved:
        c = np.array(q.centroid.coords[0]); iq, dq, _ = GL.sd(c); print('paved', v, round(q.area), 'm', int(iq[0]) * TR['ds'], 'lat', round(float(dq[0])), 'pts', len(q.exterior.coords))
# the piers: areas as they are, lines by their width; only what stands in the game's sea
piers = []
for k, wv in WAYS.items():
    t = wv['t']
    if t.get('man_made') not in ('pier', 'breakwater', 'groyne', 'quay') or len(wv['n']) < 2: continue
    P = xy(wv['n'])
    if gdist(to_game(P[:1])).min() > 900: continue
    Pg = to_game(dens(P, 8)); closed = wv['n'][0] == wv['n'][-1] and len(P) > 3
    g = Polygon(Pg).buffer(0) if closed else LineString(Pg).buffer((float(t['width']) if str(t.get('width', '')).replace('.', '').isdigit() else 2.6) / 2, cap_style=2)
    g = g.difference(COR12)
    for q in (g.geoms if isinstance(g, MultiPolygon) else [g]):
        q = q.simplify(0.4)
        if isinstance(q, Polygon) and q.area > 8 and q.distance(AX) < 700 and q.intersection(seaP).area > 0.3 * q.area: piers.append((1 if t['man_made'] == 'breakwater' else 0, Polygon(q.exterior)))
print('roads', len(roads), 'steps', len(steps), 'walls', len(walls), 'greens', len(greens), 'pools', len(pools), 'piers', len(piers))

# ---- boats (where they lie changes by the day: moored stern-to along the real piers and the harbour's quays, sizes by the water in front) ----
boats = []; taken = []; pierU = [p for _, p in piers]
def moor(ring, lens, gap, maxd):
    L = LineString(ring); s = rnd.uniform(1, 4)
    while s < L.length - 2:
        p = np.array(L.interpolate(s).coords[0]); q = np.array(L.interpolate(min(s + 1, L.length)).coords[0]); tt = (q - p) / (np.hypot(*(q - p)) or 1)
        ln = float(rnd.choice(lens)) * rnd.uniform(0.85, 1.15); wd = ln * (0.17 if ln > 40 else 0.3); s += wd + gap * rnd.uniform(0.6, 1.6)
        if gdist(p)[0] > maxd: continue
        for nm in (np.array([-tt[1], tt[0]]), np.array([tt[1], -tt[0]])):
            c = p + tt * wd / 2 + nm * (ln / 2 + 0.8); a = math.atan2(nm[1], nm[0])
            hull = affinity.translate(affinity.rotate(sbox(-ln / 2, -wd / 2, ln / 2, wd / 2), a, origin=(0, 0), use_radians=True), c[0], c[1])
            if not seaP.buffer(-0.5).contains(hull.buffer(0.8)) or any(hull.intersects(o) for o in taken) or any(hull.intersects(o) for o in pierU) or gdist(c)[0] < 14: continue
            taken.append(hull.buffer(0.5)); boats.append((c[0], c[1], ln, a)); break
for kind, p in piers:
    if kind == 0: moor(p.exterior.coords, [7, 8, 9, 10, 12, 14], 0.8, 430)
shore = LineString(seaP.exterior.coords)
moor(seaP.exterior.coords, [14, 18, 22, 26, 30, 34, 44, 52], 2.5, 150)
print('boats', len(boats))

# ---- trees: the mapped ones, the rows, and the woods, parks and gardens filled ----
trees = []; lamps = []
def tkind(t, p):
    s = ' '.join(str(t.get(k, '')) for k in ('species', 'genus', 'taxon', 'species:en', 'leaf_type', 'leaf_cycle')).lower()
    if any(q in s for q in ('phoenix', 'palm', 'washingtonia', 'trachycarpus', 'chamaerops')): return 1
    if any(q in s for q in ('pinus', 'needle', 'cupressus', 'cedrus', 'pine', 'cypress')): return 2
    return 0
def tree_ok(p): return gdist(p)[0] < 520 and not COR.buffer(0.6).contains(Point(p)) and not seaP.contains(Point(p)) and not in_house(p)
for k, t in NT.items():
    if t.get('natural') == 'tree':
        p = to_game(NODES[k])[0]
        if tree_ok(p): trees.append((p[0], p[1], tkind(t, p)))
    elif t.get('highway') == 'street_lamp':
        p = to_game(NODES[k])[0]
        if gdist(p)[0] < 400 and not COR.contains(Point(p)): lamps.append((p[0], p[1]))
mapped = len(trees)
# ---- street furniture, mapped points only: 0 bollard, 1 bench, 2 bus shelter, 3 flagpole, 4 fountain, 5 statue on a plinth, 6 litter bin, 7 planter ----
furn = []
def fkind(t):
    if t.get('barrier') == 'bollard': return 0
    if t.get('amenity') == 'bench': return 1
    if t.get('highway') == 'bus_stop' and t.get('shelter') != 'no': return 2
    if t.get('man_made') == 'flagpole': return 3
    if t.get('amenity') == 'fountain': return 4
    if t.get('tourism') == 'artwork' and t.get('artwork_type', 'statue') in ('statue', 'sculpture', 'bust'): return 5
    if t.get('amenity') == 'waste_basket': return 6
    if t.get('man_made') == 'planter': return 7
    if t.get('historic') == 'memorial' and t.get('memorial', 'statue') in ('statue', 'bust', 'stele'): return 5
    return None
for k, t in NT.items():
    fk = fkind(t)
    if fk is None: continue
    p = to_game(NODES[k])[0]
    if gdist(p)[0] < 160 and not COR.buffer(0.5).contains(Point(p)) and not seaP.contains(Point(p)) and not in_house(p): furn.append((p[0], p[1], fk))
print('furniture', len(furn), [sum(1 for f in furn if f[2] == i) for i in range(8)])
# ---- zebra crossings on the circuit's own road: mapped crossing nodes within 4 m of the real axis, as metres along the game's lap from the start line ----
cross = []
for k, t in NT.items():
    if t.get('highway') != 'crossing' or t.get('crossing') in ('no', 'unmarked'): continue
    ir, d, _ = RLn.sd(NODES[k])
    if abs(d[0]) > 4: continue
    sg = float(np.interp(ir[0] % n, W.Jg, np.arange(n))) * GL.ds
    if all(min(abs(sg - c), n * GL.ds - abs(sg - c)) > 12 for c in cross): cross.append(sg)
cross.sort(); print('crossings', len(cross), [round(c) for c in cross])
for v, P, t in lines(lambda t: 1 if t.get('natural') == 'tree_row' else None, 450):
    L = LineString(P)
    for s in np.arange(2, L.length, 8.5):
        p = np.array(L.interpolate(s).coords[0])
        if tree_ok(p): trees.append((p[0], p[1], tkind(t, p)))
for v, q, t in greens:
    if v not in (1, 2): continue
    k = int(q.area / (70 if v == 2 else 190)); x0, z0, x1, z1 = q.bounds; made = 0; tries = 0
    while made < min(k, 60) and tries < k * 12 + 20:
        tries += 1; p = np.array([rnd.uniform(x0, x1), rnd.uniform(z0, z1)])
        if q.contains(Point(p)) and tree_ok(p): trees.append((p[0], p[1], 2 if (v == 2 and rnd.rand() < 0.45) else 0)); made += 1
print('trees', len(trees), 'mapped', mapped, 'lamps', len(lamps))

# ---- land cover (7 m cells) for the ground's colour: 0 town, 1 lawns and gardens, 2 woods, 3 beach, 4 rock ----
LC_ = 7; lw, lh = int((X1 - X0) / LC_) + 1, int((Z1 - Z0) / LC_) + 1; im = Image.new('L', (lw, lh), 0); dr = ImageDraw.Draw(im)
for v, q, t in sorted(greens, key=lambda g: -g[1].area): dr.polygon([((x - X0) / LC_, (z - Z0) / LC_) for x, z in q.exterior.coords], fill=int(v))
LCA = np.array(im, np.uint8)
# where the map says nothing (no green, paving, street, house, sea): ESA WorldCover 2021 v200 (10 m, CC BY 4.0): trees and shrubs 2, grass 1
WCD = rasterio.open(os.path.join(raw, 'worldcover.tif')); WCA = WCD.read(1)
lx, lz = np.meshgrid(X0 + (np.arange(lw) + 0.5) * LC_, Z0 + (np.arange(lh) + 0.5) * LC_); LP = np.stack([lx.ravel(), lz.ravel()], 1)
wr, wc_ = rasterio.transform.rowcol(WCD.transform, *latlon(LP)[::-1]); wr, wc_ = np.asarray(wr, int), np.asarray(wc_, int); okw = (wr >= 0) & (wc_ >= 0) & (wr < WCA.shape[0]) & (wc_ < WCA.shape[1])
cov = np.zeros(len(LP), int); cov[okw] = WCA[wr[okw], wc_[okw]]; veg = np.where((cov == 10) | (cov == 20), 2, np.where(cov == 30, 1, 0))
TOWN = STRtree([k[0] for k in kept] + [q for v, q in paved] + [LineString(P).buffer(max(3.2, w) / 2 + 1) for w, P in roads] + [seaP.buffer(4)])
take = np.nonzero((veg > 0) & (LCA.ravel() == 0) & (gdist(LP) < 650))[0]; take = take[[len(TOWN.query(Point(LP[k]), predicate='intersects')) == 0 for k in take]]
LCA.ravel()[take] = veg[take]; print('land cover from WorldCover: cells', len(take), 'trees and shrubs', int((veg[take] == 2).sum()))
if os.environ.get('MC_LIST'):
    q, dq, _ = GL.sd(LP[take]); near = np.abs(dq) < 60
    for a in range(0, n, 25):
        for sd in (-1, 1):
            m = near & (np.abs(q - a - 12) < 12.5) & (np.sign(dq) == sd)
            if m.any(): print('green', int(a * TR['ds']), 'R' if sd > 0 else 'L', int(m.sum()), end=' | ')
    print()

# trees where WorldCover has tree cover within 120 m of the road: one to about 100 m2
r2 = np.random.RandomState(2021); nt = len(trees); PAV = unary_union([q for v, q in paved] + [LineString(P).buffer(max(3.2, w) / 2 + 0.8) for w, P in roads])
for k in take[(cov[take] == 10) & (gdist(LP[take]) < 120)]:
    p = LP[k] + r2.uniform(-3, 3, 2)
    if r2.rand() < 0.5 and tree_ok(p) and not PAV.contains(Point(p)): trees.append((p[0], p[1], 2 if r2.rand() < 0.35 else 0))
print('trees by WorldCover', len(trees) - nt)

# ---- the horizon: the highest ground seen from the town's middle, by direction (beyond 900 m, to 14 km) ----
ctr = G.mean(0); NA = 96; ring = []
for a in range(NA):
    d = np.arange(900, 14000, 80.0); P = ctr + np.stack([np.cos(a / NA * 2 * math.pi) * d, np.sin(a / NA * 2 * math.pi) * d], 1)
    ring.append(float(np.max((dem(P) - 25) / d)))
ring = [max(0, r) for r in ring]
# the same as rings of heights for the game's horizon curtain (js/world-riverside.js rsFar: na directions clockwise from the game's -z,
# one row per distance band; the height stored keeps the angle seen from 25 m at the band's own distance)
FR = [900, 1200, 1600, 2200, 3000, 4200, 6000, 9000, 14000]; FH = np.zeros((len(FR) - 1, NA))
for k in range(len(FR) - 1):
    for a in range(NA):
        az = a / NA * 2 * math.pi; d = np.arange(FR[k], FR[k + 1], 60.0); P = ctr + np.stack([np.sin(az) * d, -np.cos(az) * d], 1)
        FH[k, a] = max(0.0, 25 + float(np.max((dem(P) - 25) / d)) * FR[k])
fstp = max(1.0, math.ceil(FH.max() / 255 * 10) / 10)

# ---- out ----
q1 = lambda v: int(round(v * 10))
def flat(P, x0=0, z0=0): return [q1(c) - (x0 if i % 2 == 0 else z0) for p in P for i, c in enumerate(p[:2])]
def ring_of(g, ccw=True):
    P = np.array(g.exterior.coords)[:-1]; a = 0.5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1])
    return P if (a > 0) == ccw else P[::-1]
D = {}
hmax = float(DEMG.max()); stp = max(0.5, math.ceil(hmax / 255 * 100) / 100)
D['dem'] = dict(x0=round(X0, 1), z0=round(Z0, 1), nx=len(gx), nz=len(gz), cell=CELL, step=stp, b64=base64.b64encode(np.clip(np.round(DEMG / stp), 0, 255).astype(np.uint8).tobytes()).decode())
rle = []; fl = LCA.ravel(); i = 0
while i < len(fl):
    j = i
    while j < len(fl) and fl[j] == fl[i] and j - i < 9999: j += 1
    rle += [int(fl[i]), j - i]; i = j
D['lc'] = dict(x0=round(X0, 1), z0=round(Z0, 1), nx=lw, nz=lh, cell=LC_, rle=rle)
D['sea'] = flat(ring_of(seaF))
D['bld'] = []
for g, h, kind, over in sorted(kept, key=lambda k: (round(k[0].bounds[0]), round(k[0].bounds[1]))):
    P = ring_of(g); x0, z0 = q1(P[:, 0].min()), q1(P[:, 1].min()); D['bld'].append([x0, z0, q1(h), kind + (8 if over else 0), flat(P, x0, z0)])
D['roads'] = [[q1(w), flat(P)] for w, P in roads]
D['steps'] = [[q1(w), flat(P)] for w, P in steps]
D['walls'] = [[v, flat(P)] for v, P in walls]
D['pools'] = [flat(ring_of(q)) for v, q in pools]
D['paved'] = [[v, flat(ring_of(q))] + [flat(np.array(h.coords)[:-1]) for h in q.interiors] for v, q in paved]
D['bays'] = [q1(c) for s_ in bays for p in s_ for c in p]
D['basins'] = [flat(ring_of(q)) for q in basins]
D['pit'] = dict(h=[flat(ring_of(p)) for p in pit_h], l=[flat(l.coords) for l in pit_l])
D['piers'] = [[k, flat(ring_of(p))] for k, p in piers]
D['boats'] = [v for b in boats for v in (q1(b[0]), q1(b[1]), q1(b[2]), int(round(math.degrees(b[3]))))]
D['trees'] = [v for t in trees for v in (q1(t[0]), q1(t[1]), t[2])]
D['lamps'] = [v for l in lamps for v in (q1(l[0]), q1(l[1]))]
D['furn'] = [v for f in furn for v in (q1(f[0]), q1(f[1]), f[2])]
D['cross'] = [int(round(c)) for c in cross]
D['far'] = dict(na=NA, r=FR[:-1], lo=0, step=fstp, base=0, b64=base64.b64encode(np.clip(np.round(FH / fstp), 0, 255).astype(np.uint8).tobytes()).decode())
D['ring'] = dict(x=round(float(ctr[0]), 1), z=round(float(ctr[1]), 1), na=NA, t=[round(r, 4) for r in ring])
HEAD = """/* Monte Carlo (theme 'monaco'): the town round the road for js/world-monaco.js. GENERATED by tools/monaco/build.py (docs/proge/monaco.md):
   OpenStreetMap (ODbL) shifted by at most a few metres to the game's smoothed road, Copernicus DEM GLO-30 for the ground,
   ESA WorldCover 2021 (CC BY 4.0) for the trees, shrubs and grass that OpenStreetMap does not have. Lengths in decimetres, x east, z south.
   dem: the ground (bytes * step m above the sea, 14 m cells); lc: land cover (7 m cells, run-length: 0 town, 1 lawns and gardens, 2 woods,
   3 beach, 4 rock); sea: the sea's outline; bld [x0, z0, height, kind (0 house, 1 church, 2 tower, 3 roof, 4 diving tower; +8 over the tunnel), outline from
   x0, z0]; roads [width, line]; steps [width, line]; walls [0 wall, 1 retaining, 2 hedge, 3 fence, 4 town wall, 5 cliff, line]; pools; paved [1 asphalt yard or parking, 2 stone paving, 3 pitch or playground, 4 bare ground of a building site, ring, holes...]; bays: the lines of parking bays [x, z, x, z]; piers
   [1 breakwater, outline]; boats x, z, length, heading (degrees); trees x, z, kind (0 broadleaf, 1 palm, 2 pine); lamps x, z; furn x, z, kind (0 bollard, 1 bench, 2 bus shelter, 3 flagpole, 4 fountain, 5 statue, 6 litter bin, 7 planter); basins: water of fountains and ponds; pit: h the outline mapped for the pit building, l the pit lane's lines; cross: zebra crossings, whole metres along the lap from the start line; ring: the
   horizon (the tangent of the highest ground's angle by direction, from x, z). */
"""
open(out, 'w').write(HEAD + 'var MC_DATA = ' + json.dumps(D, separators=(',', ':')) + ';\n')
print('bytes', os.path.getsize(out), {k: (len(v) if isinstance(v, list) else len(json.dumps(v))) for k, v in D.items()}, 'dem max', round(hmax), 'ring max', round(max(ring), 3))
if png:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    f, ax = plt.subplots(figsize=(22, 14)); ax.imshow(DEMG, extent=(X0, X1, Z1, Z0), cmap='terrain', alpha=0.35, vmin=-40, vmax=250)
    ax.fill(*np.array(seaF.exterior.coords).T, color='#8fc4e8', alpha=0.8)
    for v, q, t in greens: ax.fill(*np.array(q.exterior.coords).T, color='#7fbf6a' if v == 1 else '#3f8f3f' if v == 2 else '#e8d8a0', alpha=0.7)
    for k, p in piers: ax.fill(*np.array(p.exterior.coords).T, color='#888')
    for g, h, kind, over in kept: ax.fill(*np.array(g.exterior.coords).T, color='#c0392b' if over else plt.cm.copper_r(min(1, h / 60)), lw=0.2, ec='k')
    for w, P in roads: ax.plot(P[:, 0], P[:, 1], color='#555', lw=w / 4)
    for w, P in steps: ax.plot(P[:, 0], P[:, 1], color='#c08020', lw=1)
    for v, P in walls: ax.plot(P[:, 0], P[:, 1], color='#7a2fa0', lw=0.8)
    for v, q in pools: ax.fill(*np.array(q.exterior.coords).T, color='#20c0ff')
    for b in boats: ax.plot([b[0] - math.cos(b[3]) * b[2] / 2, b[0] + math.cos(b[3]) * b[2] / 2], [b[1] - math.sin(b[3]) * b[2] / 2, b[1] + math.sin(b[3]) * b[2] / 2], color='w', lw=1.2)
    T_ = np.array(trees); ax.scatter(T_[:, 0], T_[:, 1], s=3, c=['#0a6' if k == 0 else '#fa0' if k == 1 else '#063' for k in T_[:, 2]])
    from matplotlib.path import Path; from matplotlib.patches import PathPatch
    for c in ([COR] if isinstance(COR, Polygon) else COR.geoms):
        vs, cs = [], []
        for r in [c.exterior] + list(c.interiors): P_ = np.array(r.coords); vs += list(P_); cs += [Path.MOVETO] + [Path.LINETO] * (len(P_) - 2) + [Path.CLOSEPOLY]
        ax.add_patch(PathPatch(Path(vs, cs), color='#222'))
    ti = np.arange(int(TUN[0]), int(TUN[1])); ax.plot(G[ti, 0], G[ti, 1], color='y', lw=1.5)
    ax.set_xlim(G[:, 0].min() - 420, G[:, 0].max() + 420); ax.set_ylim(G[:, 1].max() + 420, G[:, 1].min() - 420); ax.set_aspect('equal'); f.tight_layout(); f.savefig(png, dpi=70)
if os.environ.get('MC_CHECK'):
    hd = gh(G); print('road hy vs ground (every 100 m): s, hy, dem')
    for i in range(0, n, 50): print(int(i * TR['ds']), round(HY[i], 1), round(float(hd[i]), 1), end=' | ')
    print(); print('diff p50, p90, max', np.percentile(np.abs(hd - HY), [50, 90, 100]).round(1))
