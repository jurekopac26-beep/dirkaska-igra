# Isalo: the drawn game against the sources, every 100 m of the race (docs/proge/isalo.md, "Druga faza").
#   node tools/isalo/meri.mjs --out m.json                 (the game: the line, heights, bounds and every tree drawn)
#   python3 -I tools/isalo/primerjaj.py m.json [map.osm]    (map.osm: a fresh extract from api.openstreetmap.org, optional)
# Per 100 m and side (L left, D right of the driving direction), the strip 9-60 m off the centre line:
#   os:      the game's centre line against the track data's line (and against OSM's primary road in map.osm), m
#   visina:  the game's road against the ground model under it (hRaw: Copernicus DEM GLO-30 less the crowns), m
#   krosnje: the share of the strip under crowns: the canopy height map (Meta / WRI, 10 m cells of 2 m and more) -> the game (the
#            drawn palms' and trees' crowns, 2 m samples)
#   OSM:     what map.osm has within 60 m of the line (ways and tagged nodes other than the road itself)
import json, math, os, sys
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'isalo.json')))
M = json.load(open(sys.argv[1])); OSM = sys.argv[2] if len(sys.argv) > 2 else None
LINE = np.array(J['line']).reshape(-1, 2); HRAW = np.array(J['hRaw']); STEP = J['step']
P = np.array(M['os']).reshape(-1, 2); NRM = np.stack([M['nx'], M['nz']], 1); Y = np.array(M['y']); ds = M['ds']; S0 = M['start']; N = len(P)
T = np.array(M['drevesa']).reshape(-1, 4)
g = J['grids']['chm']; CHM = np.asarray(Image.open(os.path.join(HERE, g['file'])))

def chm(x, z):
    i = np.clip(((x - g['x0']) / g['cell']).astype(int), 0, g['nx'] - 1); j = np.clip(((z - g['z0']) / g['cell']).astype(int), 0, g['nz'] - 1); return CHM[j, i]

def near(pts, line):   # for each point: the nearest vertex of line, its index and distance
    d = np.hypot(pts[:, None, 0] - line[None, :, 0], pts[:, None, 1] - line[None, :, 1]); i = d.argmin(1); return i, d[np.arange(len(pts)), i]

def seg_dist(pts, line):   # the distance to the polyline's segments
    a = line[:-1]; b = line[1:]; ab = b - a; out = np.full(len(pts), 1e9)
    for k in range(len(a)):
        t = np.clip(((pts - a[k]) @ ab[k]) / max(1e-9, ab[k] @ ab[k]), 0, 1); out = np.minimum(out, np.hypot(*(pts - (a[k] + t[:, None] * ab[k])).T))
    return out

# the side the game's normal points to (lateral > 0 = right of the driving direction)
tx = np.gradient(P[:, 0]); tz = np.gradient(P[:, 1]); right = np.stack([-tz, tx], 1); right /= np.hypot(*right.T)[:, None]
sgn = 1.0 if float((NRM * right).sum()) > 0 else -1.0

def strip(d0, d1, side):   # the 2 m samples of the strip 9-60 m off the line between d0 and d1 m after the start, on one side
    i0 = int(round((S0 + d0) / ds)); i1 = min(N - 1, int(round((S0 + d1) / ds))); pts = []
    for i in range(i0, i1):
        for lat in np.arange(9, 60.01, 2): pts.append(P[i] + right[i] * lat * side)
    return np.array(pts)

def share_game(pts):
    if not len(T): return 0.0
    c = np.zeros(len(pts), bool)
    for x, z, r, h in T:
        if abs(x - pts[:, 0].mean()) > 400: continue
        c |= np.hypot(pts[:, 0] - x, pts[:, 1] - z) <= r
    return float(c.mean())

osm_road = None; feats = []
if OSM:
    a = 6378137.0; e2 = 0.00669437999014; la0 = math.radians(J['lat0']); w = math.sqrt(1 - e2 * math.sin(la0) ** 2)
    Nr = a / w; Mr = a * (1 - e2) / w ** 3
    xz = lambda lat, lon: ((math.radians(lon - J['lon0'])) * Nr * math.cos(la0), -math.radians(lat - J['lat0']) * Mr)
    root = ET.parse(OSM).getroot(); nodes = {n.get('id'): xz(float(n.get('lat')), float(n.get('lon'))) for n in root.iter('node')}
    prim = []
    for n in root.iter('node'):
        tg = {t.get('k'): t.get('v') for t in n.iter('tag')}
        if tg: feats.append(('node ' + n.get('id'), tg, np.array([nodes[n.get('id')]])))
    for wy in root.iter('way'):
        tg = {t.get('k'): t.get('v') for t in wy.iter('tag')}; pts = np.array([nodes[r.get('ref')] for r in wy.iter('nd') if r.get('ref') in nodes])
        if len(pts) < 2: continue
        if tg.get('highway') == 'primary': prim.append(pts)
        else: feats.append(('way ' + wy.get('id'), tg, pts))
    osm_road = prim

print('os igre proti podatkom proge: najvec %.2f m' % seg_dist(P, LINE).max())
print('| m | os: podatki / OSM (m) | visina: igra - DEM (m) | krosnje L vir -> igra | krosnje D vir -> igra |\n|---|---|---|---|---|')
tot = {}
for d in range(0, 2500, 100):
    i = int(round((S0 + d) / ds)); pt = P[i:i + 1]
    e1 = seg_dist(pt, LINE)[0]; e2_ = min(seg_dist(pt, r)[0] for r in osm_road) if osm_road else float('nan')
    j = min(len(HRAW) - 1, int(round(i * ds / STEP))); dh = Y[i] - HRAW[j]
    row = []
    for side, nm in ((-sgn, 'L'), (sgn, 'D')):
        pts = strip(d, d + 100, side); src = float((chm(pts[:, 0], pts[:, 1]) >= 2).mean()); gm = share_game(pts); row.append('%2.0f %% -> %2.0f %%' % (src * 100, gm * 100))
        k = (d // 200, nm); tot.setdefault(k, []).append((src, gm))
    print('| %d | %.2f / %.2f | %+.1f | %s | %s |' % (d, e1, e2_, dh, row[0], row[1]))
print('\npo 200 m (vir -> igra):')
for k in sorted(tot): print('  %4d-%4d %s  %2.0f %% -> %2.0f %%' % (k[0] * 200, k[0] * 200 + 200, k[1], 100 * np.mean([v[0] for v in tot[k]]), 100 * np.mean([v[1] for v in tot[k]])))
BANDS = ((9, 20), (20, 30), (30, 40), (40, 50), (50, 60))
def band(d, side, a, b):   # the 2 m samples of one band of the strip over 100 m of the road
    i0 = int(round((S0 + d) / ds)); i1 = min(N - 1, int(round((S0 + d + 100) / ds)))
    return np.array([P[i] + right[i] * lat * side for i in range(i0, i1) for lat in np.arange(a, b, 2)])
print('\npo pasovih od osi (9-20, 20-30, 30-40, 40-50, 50-60 m), vir > igra v %, vrstice z vsaj 5 %:'); rows = []; err = []
for d in range(0, 2500, 100):
    r = []; txt = []
    for side, nm in ((-sgn, 'L'), (sgn, 'D')):
        for a_, b_ in BANDS:
            pts = band(d, side, a_, b_); src = float((chm(pts[:, 0], pts[:, 1]) >= 2).mean()); gm = share_game(pts); r.append(int(round(src * 100))); txt.append('%2d>%2d' % (round(src * 100), round(gm * 100))); err.append(abs(src - gm))
    rows.append(r)
    if max(r) >= 5 or max(int(t.split('>')[1]) for t in txt) >= 5: print('  %4d  L %s   D %s' % (d, ' '.join(txt[:5]), ' '.join(txt[5:])))
print('  srednji odmik vir - igra po pasovih: %.1f odstotne tocke' % (100 * np.mean(err)))
print('\ntabela za js/world-isalo.js (KR_T: vrstica na 100 m, 5 pasov levo, 5 desno, v %):\n[' + ', '.join('[' + ','.join(map(str, r)) + ']' for r in rows) + ']')
# the map's crown cells beside the road, 9-30 m off the axis (the trees right behind the bank: the user's answer isalo-drevesa-nasip, 23. 12. 2026)
kr = []
for j in range(g['nz']):
    for i in range(g['nx']):
        if CHM[j, i] < 2: continue
        x = g['x0'] + (i + 0.5) * g['cell']; z = g['z0'] + (j + 0.5) * g['cell']; dd = np.hypot(P[:, 0] - x, P[:, 1] - z); k = int(dd.argmin()); d = k * ds - S0
        if 9 <= dd[k] <= 30 and 0 <= d <= 2520: kr.append((d, int(x), int(z), int(CHM[j, i])))
print('\ntabela za js/world-isalo.js (KR_C: celice krosenj 9-30 m od osi, x, z, visina v m), %d celic:\n[' % len(kr) + ', '.join('[%d, %d, %d]' % c[1:] for c in sorted(kr)) + ']')
if feats:
    print('\nOSM v 60 m od osi (razen ceste same):'); R = P[int(S0 / ds):int((S0 + 2500) / ds)]
    for name, tg, pts in feats:
        i, dd = near(pts, R); k = dd.argmin()
        if dd[k] <= 60:
            ii = i[k] + int(S0 / ds); lat = float(((pts[k] - P[ii]) * right[ii]).sum()) * sgn
            print('  %s: %s; %d m po startu, %s %.0f m' % (name, ', '.join('%s=%s' % kv for kv in tg.items() if kv[0] not in ('source', 'created_by')), i[k] * ds, 'D' if lat > 0 else 'L', abs(lat)))
