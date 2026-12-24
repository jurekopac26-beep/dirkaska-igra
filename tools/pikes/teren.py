# Pikes Peak, ZDA: the ground either side of the real road from the public height model (decision of 24. 12. 2026:
# "teren ob cesti po javnem višinskem modelu, cesta in vožnja ostaneta enaki").
# The real road's centreline (OSM: the "Pikes Peak Highway" secondary ways, chained as in tools/pikes/meri.py; the 19.99 km below
# the summit) is walked every 10 m; at each point the Copernicus DEM GLO-30 is read on the centreline and DIST metres out to the left and to
# the right (in the direction of travel, uphill). The game's road is the same road shortened (6.1 km of 19.99), so a station of the game
# takes the real road's cross-profiles at the same share of the course (as the height profile does, docs/proge/pikes-profil.md), averaged.
# Run: python3 tools/pikes/teren.py tools/proga-podatki.py <map.osm> <out.json> [stations]
#   map.osm: https://api.openstreetmap.org/api/0.6/map?bbox=-105.075,38.835,-105.015,38.935 (© OpenStreetMap contributors, ODbL 1.0)
#   heights: Copernicus DEM GLO-30 (tiles N38 W105 and N38 W106), the attribution in docs/proge/pikes-profil.md
# Writes out.json { dist, n, L: [[...] per station], R: [...] }: metres above (+) or below (-) the road, whole numbers; the table PKDEM in
# js/world-pikes.js is this file's L and R, station by station.
import sys, json, importlib.util, xml.etree.ElementTree as ET, numpy as np
spec = importlib.util.spec_from_file_location('pp', sys.argv[1]); pp = importlib.util.module_from_spec(spec); spec.loader.exec_module(pp)
r = ET.parse(sys.argv[2]).getroot(); out = sys.argv[3]; NS = int(sys.argv[4]) if len(sys.argv) > 4 else 205
DIST = [20, 40, 70, 110, 180, 300]
nodes = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
ways = []
for w in r.iter('way'):
    t = {x.get('k'): x.get('v') for x in w.iter('tag')}
    if t.get('highway') == 'secondary' and t.get('name') == 'Pikes Peak Highway': ways.append([nd.get('ref') for nd in w.iter('nd')])
chains = [ways.pop(0)]
while ways:
    c = chains[-1]; done = False
    for i, w in enumerate(ways):
        if w[0] == c[-1]: c += w[1:]; ways.pop(i); done = True; break
        if w[-1] == c[-1]: c += w[::-1][1:]; ways.pop(i); done = True; break
        if w[-1] == c[0]: c[:0] = w[:-1]; ways.pop(i); done = True; break
        if w[0] == c[0]: c[:0] = w[::-1][:-1]; ways.pop(i); done = True; break
    if not done: chains.append(ways.pop(0))
c = max(chains, key=len); ll = np.array([nodes[i] for i in c])
fi, REAL = (38.8405, -105.0442), 19990.0   # the finish at the summit; the course is 19.99 km long: the start is that far down the road
i1 = int(np.argmin(np.hypot(ll[:, 0] - fi[0], ll[:, 1] - fi[1])))
if i1 < len(ll) / 2: ll = ll[::-1]; i1 = len(ll) - 1 - i1
seg = ll[:i1 + 1]; st = seg[0]
pp.C.update({'closed': False})
F = pp.Frame(st[0], st[1]); x, z = F.xz(seg[:, 0], seg[:, 1]); line, L = pp.resample(np.stack([x, z], 1), 10.0, False)
line = line[-int(round(REAL / 10.0)) - 1:]; L = REAL   # (the last 19.99 km below the summit)
line = pp.smooth(line, 1.5)   # (the mapped line's small kinks do not turn the normals)
print('length', round(L), 'm,', len(line), 'points')
box = (38.83, -105.085, 38.94, -104.975)
dem, T, epsg = pp.read_mosaic(pp.dem_urls(*box), *box)
N = pp.normals(line)   # (x east, z south: the normal (-tz, tx) points to the right of the travel direction)
def H(P): lat, lon = F.ll(P[:, 0], P[:, 1]); return pp.sample_grid(dem, T, epsg, lat, lon)
h0 = H(line); n = len(line); f = np.arange(n) / (n - 1)
prof = {}
for side, sg in (('L', -1.0), ('R', 1.0)):
    prof[side] = np.stack([H(line + N * (sg * d)) - h0 for d in DIST], 1)
print('road', round(float(h0[0])), 'to', round(float(h0[-1])), 'm')
res = {'dist': DIST, 'n': NS, 'len': round(L), 'L': [], 'R': []}
half = 1.0 / (NS - 1)   # a station gathers the real road a whole step either side of it (a triangle's weights): its neighbours share it
for k in range(NS):
    w = np.maximum(0, 1 - np.abs(f - k / (NS - 1)) / half)
    for side in 'LR': res[side].append([int(round(float((prof[side][:, j] * w).sum() / w.sum()))) for j in range(len(DIST))])
json.dump(res, open(out, 'w'), separators=(',', ':'))
# the check against the survey (docs/proge/pikes.md): the mean ground 30 and 60 m out per 1/31 of the course
for a in range(0, 31, 3):
    m = (f >= a / 30.59) & (f < (a + 1) / 30.59); row = []
    for side in 'LR':
        p = prof[side][m].mean(0); row.append('%s %+.0f/%+.0f' % (side, np.interp(30, DIST, p), np.interp(60, DIST, p)))
    print('%4d-%4d m of the game: %s' % (a * 200, a * 200 + 200, ', '.join(row)))
if len(sys.argv) > 5:   # the raw cross-profiles every 100 m of the real road between two kilometres: python3 ... <stations> <km0>-<km1>
    k0, k1 = [float(v) for v in sys.argv[5].split('-')]
    for i in range(int(k0 * 100), min(n, int(k1 * 100)), 10):
        print('%5.1f km  %4.0f m  L %s  R %s' % (i / 100, h0[i], ' '.join('%+4.0f' % v for v in prof['L'][i][:4]), ' '.join('%+4.0f' % v for v in prof['R'][i][:4])))
