"""Zürich: what OSM says of the facades of tools/zurich/zurich.json's buildings (bld), each OSM building (a way or a multipolygon; the
parts left out) matched to the footprint whose centre lies within 4 m of its own, as roof.py: building:colour, roof:colour,
building:material, roof:material, building:levels, roof:levels, start_date (a building whose colours are only on its building:parts: theirs); the town's quarter each house stands in (OSM's admin_level 10 boundaries, else
the nearest quarter's label); the arcades along the streets within 60 m of the route (covered=arcade; a sidewalk covered=yes or under a
building, tunnel=building_passage: not the passages through a house nor the station's halls).
    python3 -I tools/zurich/facade.py <folder with OSM .osm/.xml extracts of the route>   ->   tools/zurich/zurich-facade.json
{"q": a digit a bld row (0 other, 1 the old town: Rathaus, Lindenhof; 2 City; 3 Hochschulen; 4 the lakeside of Kreis 8: Mühlebach, Seefeld;
5 the hill: Hottingen, Fluntern, Hirslanden, Oberstrass), "lv": building:levels a character a bld row (0 untagged, 1-9, a = 10, b = 11 ...),
"rl": roof:levels as lv, "yr": {bld index: start_date's year}, "col": {bld index: building:colour "rrggbb"}, "rcol": {bld index: roof:colour},
"mat": {bld index: building:material code: 1 plaster, 2 stone, 3 concrete, 4 brick, 5 glass, 6 wood, 7 metal}, "rmat": {bld index:
roof:material code: 1 tiles, 2 slate, 3 sheet metal, 4 copper, 5 glass, 6 concrete, tar paper or gravel, 7 grass}, "arc": [[x, z, ...] the
arcades]}. Data: © OpenStreetMap contributors (ODbL 1.0)."""
import json, math, os, re, sys
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (roof.py's helpers, beside it; -I leaves its folder off the path)
from roof import HERE, radii, centroid

QUARTER = {'Rathaus': 1, 'Lindenhof': 1, 'City': 2, 'Hochschulen': 3, 'Mühlebach': 4, 'Seefeld': 4,
           'Hottingen': 5, 'Fluntern': 5, 'Hirslanden': 5, 'Oberstrass': 5}
RMAT = {'roof_tiles': 1, 'tiles': 1, 'clay': 1, 'slate': 2, 'metal': 3, 'tin': 3, 'zinc': 3, 'copper': 4, 'glass': 5, 'concrete': 6,
        'tar_paper': 6, 'gravel': 6, 'asphalt': 6, 'grass': 7, 'plants': 7}
MAT = {'plaster': 1, 'stucco': 1, 'stone': 2, 'sandstone': 2, 'limestone': 2, 'granite': 2, 'concrete': 3, 'brick': 4, 'glass': 5,
       'wood': 6, 'timber_framing': 6, 'metal': 7, 'steel': 7}
NAMED = {'white': 'ffffff', 'beige': 'f5f5dc', 'maroon': '800000', 'grey': '808080', 'gray': '808080', 'silver': 'c0c0c0', 'red': 'b03020',
         'brown': '8b5a2b', 'darkred': '8b0000', 'black': '303030', 'green': '4f7f4f', 'yellow': 'e8d070', 'cream': 'f2ead0', 'ivory': 'fffff0',
         'tan': 'd2b48c', 'pink': 'e8c0c0', 'orange': 'e09040', 'blue': '6080b0', 'lightgrey': 'd3d3d3', 'darkgrey': 'a9a9a9', 'wheat': 'f5deb3'}
COVER_W = ('footway', 'path', 'pedestrian')

def colour(v):
    if not v: return None
    v = v.strip().lower()
    if v in NAMED: return NAMED[v]
    m = re.fullmatch(r'#?([0-9a-f]{3}|[0-9a-f]{6})', v)
    if not m: return None
    h = m.group(1)
    return ''.join(c * 2 for c in h) if len(h) == 3 else h

def lev(v):
    try: n = int(round(float((v or '').split(';')[0])))
    except ValueError: return '0'
    return '0' if n <= 0 else str(n) if n < 10 else chr(ord('a') + min(n - 10, 25))

def read(raw):
    nodes, places, ways, rels = {}, [], {}, {}
    for f in sorted(os.listdir(raw)):
        if not f.endswith(('.osm', '.xml')): continue
        for _, el in ET.iterparse(os.path.join(raw, f), events=('end',)):
            if el.tag == 'node':
                ll = (float(el.get('lat')), float(el.get('lon'))); nodes[int(el.get('id'))] = ll
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if t.get('place') in ('quarter', 'suburb') and t.get('name') in QUARTER: places.append((ll, QUARTER[t['name']]))
                el.clear()
            elif el.tag == 'way':
                ways[int(el.get('id'))] = ([int(c.get('ref')) for c in el if c.tag == 'nd'], {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}); el.clear()
            elif el.tag == 'relation':
                rels[int(el.get('id'))] = ([(c.get('type'), int(c.get('ref')), c.get('role')) for c in el if c.tag == 'member'], {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}); el.clear()
    return nodes, places, ways, rels

def rings(mem, ways):   # a relation's closed outer rings, its member ways joined end to end
    segs = [list(ways[r][0]) for ty, r, role in mem if ty == 'way' and role in ('outer', '') and r in ways]; out = []
    while segs:
        cur = segs.pop(0)
        while cur[0] != cur[-1]:
            for i, s in enumerate(segs):
                if s[0] == cur[-1]: cur += s[1:]; break
                if s[-1] == cur[-1]: cur += s[::-1][1:]; break
            else: break
            segs.pop(i)
        if cur[0] == cur[-1]: out.append(cur)
    return out

def inpoly(P, x, z):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        (xi, zi), (xj, zj) = P[i], P[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi: c = not c
        j = i
    return c

def main(raw):
    J = json.load(open(os.path.join(HERE, 'zurich.json')))
    lat0, lon0 = J['lat0'], J['lon0']; M, N = radii(lat0); c = math.cos(math.radians(lat0))
    xy = lambda ll: (math.radians(ll[1] - lon0) * N * c, -math.radians(ll[0] - lat0) * M)
    nodes, places, ways, rels = read(raw)
    B = J['bld']; G = {}
    for k, b in enumerate(B): G.setdefault((int(b[0] // 10), int(b[1] // 10)), []).append(k)
    # the quarters: their boundaries where OSM's extract closes them, else the nearest label
    QP = []
    for mem, t in rels.values():
        if t.get('boundary') == 'administrative' and t.get('admin_level') == '10' and t.get('name') in QUARTER:
            for r in rings(mem, ways):
                P = [xy(nodes[n]) for n in r if n in nodes]
                if len(P) > 3: QP.append((P, QUARTER[t['name']]))
    PL = [(xy(ll), q) for ll, q in places]
    q = []
    for b in B:
        hit = next((v for P, v in QP if inpoly(P, b[0], b[1])), None)
        if hit is None: hit = min(PL, key=lambda p: math.hypot(p[0][0] - b[0], p[0][1] - b[1]))[1] if PL else 0
        q.append(hit)
    # the buildings' tags
    shapes = []
    for refs, t in ways.values():
        if 'building' in t: shapes.append(([r for r in refs if r in nodes], t))
    for mem, t in rels.values():
        if t.get('type') == 'multipolygon' and 'building' in t:
            outer = [m[1] for m in mem if m[0] == 'way' and m[2] == 'outer' and m[1] in ways]
            if len(outer) == 1: shapes.append(([r for r in ways[outer[0]][0] if r in nodes], t))
    parts = [([r for r in refs if r in nodes], t) for refs, t in ways.values() if 'building:part' in t and 'building' not in t]
    lv, rl, yr, col, rcol, mat, rmat = ['0'] * len(B), ['0'] * len(B), {}, {}, {}, {}, {}
    for refs, t in shapes:
        P = [xy(nodes[r]) for r in refs]
        if len(P) > 1 and P[0] == P[-1]: P = P[:-1]
        if len(P) < 3: continue
        ce = centroid(P)
        if not ce: continue
        best = None
        for i in range(int(ce[0] // 10) - 1, int(ce[0] // 10) + 2):
            for j in range(int(ce[1] // 10) - 1, int(ce[1] // 10) + 2):
                for k in G.get((i, j), ()):
                    d = math.hypot(B[k][0] - ce[0], B[k][1] - ce[1])
                    if d < 4 and (best is None or d < best[0]): best = (d, k)
        if not best: continue
        k = best[1]
        if t.get('building:levels'): lv[k] = lev(t['building:levels'])
        if t.get('roof:levels'): rl[k] = lev(t['roof:levels'])
        m = re.match(r'~?(\d{4})', t.get('start_date', ''))
        if m: yr[k] = int(m.group(1))
        if colour(t.get('building:colour')): col[k] = colour(t['building:colour'])
        if colour(t.get('roof:colour')): rcol[k] = colour(t['roof:colour'])
        if t.get('building:material') in MAT: mat[k] = MAT[t['building:material']]
        if t.get('roof:material') in RMAT: rmat[k] = RMAT[t['roof:material']]
    # a building whose colours are only on its parts: a colour that the parts on at least half of its footprint share
    for tag, D in (('building:colour', col), ('roof:colour', rcol)):
        W = {}
        for refs, tg in parts:
            v = colour(tg.get(tag)); P = [xy(nodes[r]) for r in refs]
            if not v or len(P) < 4: continue
            P = P[:-1]; ce = centroid(P); ar = abs(sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P)))) / 2
            for k, b in enumerate(B):
                dx, dz = ce[0] - b[0], ce[1] - b[1]
                if abs(dx) > 60 or abs(dz) > 60: continue
                u, w = dx * math.cos(b[4]) + dz * math.sin(b[4]), -dx * math.sin(b[4]) + dz * math.cos(b[4])
                if abs(u) < b[2] / 2 and abs(w) < b[3] / 2: W.setdefault(k, {}).setdefault(v, 0); W[k][v] += ar; break
        for k, s in W.items():
            v = max(s, key=s.get)
            if k not in D and s[v] >= B[k][2] * B[k][3] / 2: D[k] = v; print('by its parts', tag, k, v)
    # the arcades along the streets
    L = J['line']; L = [(L[i], L[i + 1]) for i in range(0, len(L), 2)]
    near = lambda x, z: min(math.hypot(x - a, z - b) for a, b in L[::5])
    arc = []
    for refs, t in ways.values():
        if t.get('highway') not in COVER_W: continue
        if not (t.get('covered') == 'arcade' or t.get('footway') == 'sidewalk' and (t.get('covered') == 'yes' or t.get('tunnel') == 'building_passage')): continue
        if t.get('level', '0') != '0' or t.get('layer', '0') != '0': continue
        P = [xy(nodes[r]) for r in refs if r in nodes]
        if len(P) < 2 or min(near(x, z) for x, z in P) > 60: continue
        arc.append([round(v, 1) for p in P for v in p])
    out = os.path.join(HERE, 'zurich-facade.json')
    json.dump({'q': ''.join(map(str, q)), 'lv': ''.join(lv), 'rl': ''.join(rl), 'yr': yr, 'col': col, 'rcol': rcol, 'mat': mat, 'rmat': rmat, 'arc': arc},
              open(out, 'w'), separators=(',', ':'))
    print('wrote', out, '; quarters', [q.count(v) for v in range(6)], '; levels', len(B) - lv.count('0'), '; roof levels', len(B) - rl.count('0'),
          '; years', len(yr), '; colours', len(col), '; roof colours', len(rcol), '; materials', len(mat), '; roof materials', len(rmat), '; arcades', len(arc))

if __name__ == '__main__':
    main(sys.argv[1])
