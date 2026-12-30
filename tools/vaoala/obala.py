#!/usr/bin/env python3
"""Vaoala, Samoa: the north coast of Upolu in the far view (js/world-vaoala.js, COAST).

Reads OpenStreetMap through its own API (the map call, tile by tile; the reef's multipolygon in full) for the strip of coast at Apia that the
far view's grid (def.farDem of js/tracks/vaoala.js: 250 m cells, ~9 km round the start) holds, and sorts the grid's nodes:
  R  the reef flat: a wet node inside a natural=reef polygon (the reef east of Apia harbour, the Palolo Deep reserve, a smaller named reef patch near the harbour);
  S  the surf on the reef's edge: a wet node outside the reef, within 200 m of its edge;
  C  the shallow water inshore: a wet node within 300 m of the coastline (natural=coastline) and not on a mapped reef;
  M  the mangroves: a dry node inside a wetland=mangrove polygon (Vaiusu Bay, Moata'a, Vaiala, Fagali'i).
A wet node is the far grid's own water (def.farDem.lake: Copernicus DEM GLO-30 at sea level). Prints the node indices (j * nx + i) of each
class as the JS constant. Data: (c) OpenStreetMap contributors, ODbL 1.0.

  python3 tools/vaoala/obala.py RAW_DIR      (RAW_DIR: where the downloaded tiles are kept; a second run reads them from there)
"""
import glob, json, math, os, subprocess, sys, urllib.request
import xml.etree.ElementTree as ET

RAW = sys.argv[1] if len(sys.argv) > 1 else 'raw-vaoala-obala'
os.makedirs(RAW, exist_ok=True)
LAT0, LON0 = -13.8788811, -171.7664507   # the start (tools/vaoala/vaoala.json: lat0, lon0); the game's frame is the extract's + (1.1, -1.1)
API = 'https://api.openstreetmap.org/api/0.6/'

def get(url, path):
    if not os.path.exists(path):
        req = urllib.request.Request(url, headers={'User-Agent': 'track-data-tool'})
        with urllib.request.urlopen(req, timeout=120) as r, open(path, 'wb') as f: f.write(r.read())
    return path

for a, la in enumerate((-13.850, -13.825)):
    for b, lo in enumerate((-171.860, -171.830, -171.800, -171.770, -171.740, -171.710)):
        get(API + 'map?bbox=%.3f,%.3f,%.3f,%.3f' % (lo, la, lo + 0.03, la + 0.025), os.path.join(RAW, 't%d%d.xml' % (a, b)))
get(API + 'relation/13288248/full', os.path.join(RAW, 'reef.xml'))   # (the reef east of Apia: a multipolygon, some of its ways off the tiles)

sa = math.sin(math.radians(LAT0)); A_, E2 = 6378137.0, 6.69437999014e-3
M_ = A_ * (1 - E2) / (1 - E2 * sa * sa) ** 1.5; N_ = A_ / math.sqrt(1 - E2 * sa * sa); C_ = math.cos(math.radians(LAT0))
def xz(la, lo): return ((lo - LON0) * math.radians(1) * N_ * C_ + 1.1, -(la - LAT0) * math.radians(1) * M_ - 1.1)

nodes, ways, rels = {}, {}, {}
for f in sorted(glob.glob(os.path.join(RAW, '*.xml'))):
    for e in ET.parse(f).getroot():
        if e.tag == 'node': nodes[e.get('id')] = (float(e.get('lat')), float(e.get('lon')))
        elif e.tag == 'way': ways[e.get('id')] = ([n.get('ref') for n in e.findall('nd')], {x.get('k'): x.get('v') for x in e.findall('tag')})
        elif e.tag == 'relation': rels[e.get('id')] = ({x.get('k'): x.get('v') for x in e.findall('tag')}, [(m.get('type'), m.get('ref'), m.get('role')) for m in e.findall('member')])

def pts(ids): return [xz(*nodes[n]) for n in ids if n in nodes]
def rings(pred):   # closed ways with the tag, and the outer rings of multipolygons with it (their ways chained end to end)
    R = [pts(nd) for nd, t in ways.values() if pred(t) and nd[0] == nd[-1]]
    for t, m in rels.values():
        if not pred(t): continue
        segs = [list(ways[r][0]) for ty, r, ro in m if ty == 'way' and ro == 'outer' and r in ways]
        while segs:
            cur, grew = segs.pop(0), True
            while grew and cur[0] != cur[-1]:
                grew = False
                for k, sg in enumerate(segs):
                    if sg[0] == cur[-1]: cur += sg[1:]
                    elif sg[-1] == cur[-1]: cur += sg[::-1][1:]
                    else: continue
                    segs.pop(k); grew = True; break
            R.append(pts(cur))
    return R
def inside(p, R):
    x, z = p; c = False
    for r in R:
        for k in range(len(r) - 1):
            (x1, z1), (x2, z2) = r[k], r[k + 1]
            if (z1 > z) != (z2 > z) and x < x1 + (z - z1) * (x2 - x1) / (z2 - z1): c = not c
    return c
def dist(p, L):
    m = 1e18
    for ln in L:
        for k in range(len(ln) - 1):
            (x1, z1), (x2, z2) = ln[k], ln[k + 1]; dx, dz = x2 - x1, z2 - z1; l = dx * dx + dz * dz or 1
            t = max(0, min(1, ((p[0] - x1) * dx + (p[1] - z1) * dz) / l)); m = min(m, (p[0] - x1 - t * dx) ** 2 + (p[1] - z1 - t * dz) ** 2)
    return math.sqrt(m)

reef = rings(lambda t: t.get('natural') == 'reef')
mang = rings(lambda t: t.get('wetland') == 'mangrove')
coast = [pts(nd) for nd, t in ways.values() if t.get('natural') == 'coastline']

here = os.path.dirname(os.path.abspath(__file__))
F = json.loads(subprocess.check_output(['node', '-e', "const C=require('./tests/lib/core.js').loadCore();"
    "process.stdout.write(JSON.stringify(C.TRACKS.find(t=>t.id==='vaoala').farDem))"], cwd=os.path.join(here, '..', '..')))
nx, nz = F['nx'], F['nz']; wet = [0] * (nx * nz); p = v = 0
for k in F['lake']:
    if v: wet[p:p + k] = [1] * k
    p += k; v ^= 1
out = {'R': [], 'S': [], 'C': [], 'M': []}
for j in range(nz):
    for i in range(nx):
        k = j * nx + i; q = (F['x0'] + i * F['cell'], F['z0'] + j * F['cell'])
        if q[1] > -1500: continue   # (the coast is all north of the start)
        if wet[k]:
            if inside(q, reef): out['R'].append(k)
            elif dist(q, reef) < 200: out['S'].append(k)
            elif dist(q, coast) < 300: out['C'].append(k)
        elif inside(q, mang): out['M'].append(k)
print('  const COAST = ' + json.dumps(out, separators=(',', ':')) + ';')
print({c: len(v) for c, v in out.items()}, len(reef), 'reefs,', len(mang), 'mangroves,', len(coast), 'coastlines', file=sys.stderr)
