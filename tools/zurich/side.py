"""Zürich: the side streets as OSM has them, whole, as far as the chase camera can see (within 230 m of tools/zurich/zurich.json's line,
each carried on to 250 m: no street ends where the data's 170 m did), with what the race's road draws from OSM: the lanes (lanes,
lanes:forward / backward, oneway), the cycle and bus lanes, the surface, the marked crossings (highway=crossing nodes with crossing=marked,
zebra, uncontrolled, traffic_signals or crossing:markings), the bridges (bridge=*), the tunnels' mouths (where a street goes under:
tunnel=* meeting an open street), the trams' tracks (railway=tram), the footways, pavements, cycle tracks and steps (within 160 m),
the pedestrian areas (highway=pedestrian with area=yes, and their multipolygons) and the street lamps and trees (within 150 m).
The race's own ways are left out (those OSM ways that are not among zurich.json's roads and lie along the line).
    python3 -I tools/zurich/side.py <folder with OSM .osm/.xml extracts of the route>   ->   tools/zurich/zurich-side.json
{"ways": [[highway, lanes, width, surface, flags, backward lanes (-1: none), [x, z, ...], [crossings: metres along the way, ...]], ...],
 "foot": [[kind 0 footway / path / pavement, 1 cycle track, 2 steps, width (0: by kind), surface, [x, z, ...]], ...],
 "ped": [[surface, [x, z, ...]], ...], "portal": [[x, z, dx, dz, half width], ...], "trams": [[x, z, ...], ...],
 "lamps": [[x, z], ...], "trees": [[x, z, kind, crown], ...], "woods": [[kind, [x, z, ...]], ...]}
(metres, the route's frame; surface 0 asphalt, 1 setts, 2 paving slabs, 3 concrete, 4 gravel; flags 1 one way, 2 bridge, 4 a cycle lane on
the left, 8 on the right, 16 a bus lane, 32 a parking aisle or a drive (no markings); a portal's dx, dz: into the tunnel; a tree's kind
l lime, p plane, m maple, k horse chestnut, c conifer, b other broadleaved, '' unknown; its crown: diameter_crown in m, 0 untagged; a wood's
kind by its leaf_type: b broadleaved, c needleleaved, x mixed). Data: © OpenStreetMap contributors (ODbL 1.0)."""
import json, math, os, sys
import xml.etree.ElementTree as ET
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (roof.py's helpers, beside it; -I leaves its folder off the path)
from roof import HERE, radii

DRIVE = ('primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'unclassified', 'residential', 'living_street',
         'service', 'pedestrian', 'track')
FOOT = {'footway': 0, 'path': 0, 'bridleway': 0, 'cycleway': 1, 'steps': 2}
SURF = {'sett': 1, 'cobblestone': 1, 'unhewn_cobblestone': 1, 'stone': 1, 'paving_stones': 2, 'concrete:plates': 2, 'concrete': 3, 'fine_gravel': 4,
        'compacted': 4, 'gravel': 4, 'pebblestone': 4}
MARKED = ('marked', 'zebra', 'uncontrolled', 'traffic_signals')
REACH, CLIP, FREACH, OREACH = 230.0, 250.0, 160.0, 150.0

def wood(t):
    """A wood or forest that says what leaves its trees have."""
    return (t.get('natural') == 'wood' or t.get('landuse') == 'forest') and t.get('leaf_type') in ('broadleaved', 'needleleaved', 'mixed')

def read(raw):
    nodes, ntag, ways, rels = {}, {}, {}, {}
    for f in sorted(os.listdir(raw)):
        if not f.endswith(('.osm', '.xml')): continue
        for _, el in ET.iterparse(os.path.join(raw, f), events=('end',)):
            if el.tag == 'node':
                nid = int(el.get('id')); nodes[nid] = (float(el.get('lat')), float(el.get('lon')))
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if t.get('highway') in ('crossing', 'street_lamp') or t.get('natural') == 'tree': ntag[nid] = t
                el.clear()
            elif el.tag == 'way':
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if 'highway' in t or t.get('railway') == 'tram' or wood(t): ways[int(el.get('id'))] = ([int(c.get('ref')) for c in el if c.tag == 'nd'], t)
                el.clear()
            elif el.tag == 'relation':
                t = {c.get('k'): c.get('v') for c in el if c.tag == 'tag'}
                if t.get('highway') == 'pedestrian' and t.get('type') == 'multipolygon':
                    rels[int(el.get('id'))] = ([int(c.get('ref')) for c in el if c.tag == 'member' and c.get('type') == 'way' and c.get('role') == 'outer'], t)
                el.clear()
    return nodes, ntag, ways, rels

def ring(parts):
    """The outer ways of a multipolygon joined end to end into closed rings (lists of node ids)."""
    parts = [list(p) for p in parts if len(p) > 1]; out = []
    while parts:
        cur = parts.pop(0)
        while cur[0] != cur[-1]:
            for k, p in enumerate(parts):
                if p[0] == cur[-1]: cur += p[1:]; parts.pop(k); break
                if p[-1] == cur[-1]: cur += p[::-1][1:]; parts.pop(k); break
            else: break
        if cur[0] == cur[-1] and len(cur) > 3: out.append(cur)
    return out

def main(raw):
    J = json.load(open(os.path.join(HERE, 'zurich.json')))
    lat0, lon0 = J['lat0'], J['lon0']; M, N = radii(lat0); c = math.cos(math.radians(lat0))
    xy = lambda ll: (math.radians(ll[1] - lon0) * N * c, -math.radians(ll[0] - lat0) * M)
    nodes, ntag, ways, rels = read(raw)
    lat = [v[0] for v in nodes.values()]; lon = [v[1] for v in nodes.values()]
    # the route sampled every 1 m, hashed in 50 m cells: the distance of a point to it
    L = np.asarray(J['line'], float).reshape(-1, 2); dense = []
    for a, b in zip(L, np.roll(L, -1, 0)):
        n = max(1, int(np.hypot(*(b - a)))); dense.append(a + (b - a) * (np.arange(n)[:, None] / n))
    dense = np.concatenate(dense); GR = {}
    for k, (x, z) in enumerate(dense): GR.setdefault((int(x // 50), int(z // 50)), []).append(k)
    GRA = {k: dense[v] for k, v in GR.items()}
    def dist(x, z):
        gi, gj, best = int(x // 50), int(z // 50), 1e9
        for r in range(0, 8):
            for i in range(gi - r, gi + r + 1):
                for j in range(gj - r, gj + r + 1):
                    if max(abs(i - gi), abs(j - gj)) != r or (i, j) not in GRA: continue
                    A = GRA[(i, j)]; best = min(best, float(np.sqrt(((A - (x, z)) ** 2).sum(1)).min()))
            if best < r * 50: break
        return best
    P = {}
    def pos(nid):
        if nid not in P: P[nid] = xy(nodes[nid])
        return P[nid]
    D = {}
    def dn(nid):
        if nid not in D: D[nid] = dist(*pos(nid))
        return D[nid]
    # the extracts must reach 250 m beyond the line
    bx = [pos(n)[0] for n in list(nodes)[::50]]; bz = [pos(n)[1] for n in list(nodes)[::50]]
    ex = (min(bx) - L[:, 0].min(), max(bx) - L[:, 0].max(), min(bz) - L[:, 1].min(), max(bz) - L[:, 1].max())
    print('extracts beyond the line: x %.0f / +%.0f m, z %.0f / +%.0f m' % ex)
    # the race's own ways: OSM's drivable ways that zurich.json's roads leave out (proga-podatki.py: its route's ways) and that lie along the line
    have = set()
    for r in J['roads']:
        fl = r[8]
        for k in range(0, len(fl) - 3, 2): have.add((round(fl[k], 1), round(fl[k + 1], 1), round(fl[k + 2], 1), round(fl[k + 3], 1)))
    def own(refs):
        Q = [pos(n) for n in refs]
        for a, b in zip(Q, Q[1:]):
            if (round(a[0], 1), round(a[1], 1), round(b[0], 1), round(b[1], 1)) in have: return False
        return np.mean([dn(n) < 12 for n in refs]) >= 0.6
    def clip(refs, lim, keep=1):
        inside = [dn(n) <= lim for n in refs]; out, cur = [], []
        for k in range(len(refs)):
            if any(inside[max(0, k - keep):k + keep + 1]): cur.append(refs[k])
            elif cur:
                if len(cur) > 1: out.append(cur)
                cur = []
        if len(cur) > 1: out.append(cur)
        return out
    flat = lambda refs: [round(v, 1) for n in refs for v in pos(n)]
    num = lambda v: v if v and v.replace('.', '', 1).isdigit() else ''
    out = {'ways': [], 'foot': [], 'ped': [], 'portal': [], 'trams': [], 'lamps': [], 'trees': [], 'woods': []}
    nOwn = 0; tunnelEnds = {}
    opened = {}   # node -> the open drivable ways' half widths there (for the tunnels' mouths)
    for wid, (refs, t) in sorted(ways.items()):
        refs = [n for n in refs if n in nodes]; hw = t.get('highway')
        if len(refs) < 2 or not hw: continue
        if t.get('area') == 'yes' or t.get('indoor') == 'yes': continue
        if hw in DRIVE:
            if min(dn(n) for n in refs) > REACH: continue
            if t.get('tunnel') and t.get('tunnel') != 'no' or t.get('covered') == 'yes' and hw == 'service':
                for n in (refs[0], refs[-1]): tunnelEnds.setdefault(n, []).append((wid, refs, t))
                continue
            if own(refs): nOwn += 1; continue
            ow = t.get('oneway') in ('yes', '1', 'true'); rev = t.get('oneway') == '-1'
            if rev: refs = refs[::-1]; ow = True
            fl = 1 if ow else 0
            if t.get('bridge') and t.get('bridge') != 'no': fl |= 2
            cw = (t.get('cycleway'), t.get('cycleway:both'), t.get('cycleway:left'), t.get('cycleway:right'))
            if 'lane' in (cw[0], cw[1]): fl |= 8 if ow else 12
            if cw[2] == 'lane': fl |= 8 if rev else 4
            if cw[3] == 'lane': fl |= 4 if rev else 8
            if 'designated' in (t.get('bus:lanes', '') + t.get('psv:lanes', '') + t.get('bus:lanes:forward', '') + t.get('psv:lanes:forward', '')) or t.get('busway') == 'lane': fl |= 16
            if t.get('service') in ('parking_aisle', 'driveway', 'drive-through', 'emergency_access'): fl |= 32
            sf = SURF.get(t.get('surface', ''), 2 if hw == 'pedestrian' and not t.get('surface') else 0)
            nb = t.get('lanes:backward', ''); nb = int(nb) if nb.isdigit() else -1
            if rev and t.get('lanes:forward', '').isdigit(): nb = int(t['lanes:forward'])
            for part in clip(refs, CLIP):
                Q = [pos(n) for n in part]; acc = [0.0]
                for a, b in zip(Q, Q[1:]): acc.append(acc[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
                cr = []
                for k, n in enumerate(part):
                    ct = ntag.get(n)
                    if not ct or ct.get('highway') != 'crossing' or k in (0, len(part) - 1): continue
                    mk = ct.get('crossing:markings', '')
                    if (ct.get('crossing') in MARKED and mk != 'no' and ct.get('crossing') != 'unmarked') or (mk and mk != 'no'): cr.append(round(acc[k], 1))
                out['ways'].append([hw, num(t.get('lanes', '')), num(t.get('width', '').replace(' m', '')), sf, fl, nb, flat(part), cr])
                for n in (part[0], part[-1]): opened.setdefault(n, []).append(len(out['ways']) - 1)
        elif hw in FOOT or t.get('footway') in ('sidewalk', 'crossing'):
            if t.get('tunnel') and t.get('tunnel') != 'no': continue
            if min(dn(n) for n in refs) > FREACH: continue
            kd = 2 if hw == 'steps' else 1 if hw == 'cycleway' or (hw == 'path' and t.get('bicycle') == 'designated' and t.get('foot') != 'designated') else 0
            if t.get('footway') == 'crossing' or t.get('cycleway') == 'crossing': continue   # (across a street: the street's crossing)
            sf = SURF.get(t.get('surface', ''), 0 if kd == 1 or t.get('footway') == 'sidewalk' else 2)
            wd = num(t.get('width', '').replace(' m', ''))
            for part in clip(refs, FREACH + 15): out['foot'].append([kd, float(wd) if wd else 0, sf, flat(part)])
    # the pedestrian areas: OSM's closed ways (area=yes) and multipolygons, whole if any corner lies within 200 m
    areas = [(refs, t) for refs, t in ways.values() if t.get('highway') == 'pedestrian' and t.get('area') == 'yes' and len(refs) > 3 and refs[0] == refs[-1]]
    for mem, t in rels.values():
        for r in ring([ways[w][0] for w in mem if w in ways]): areas.append((r, t))
    for refs, t in areas:
        refs = [n for n in refs if n in nodes]
        if len(refs) < 4 or min(dn(n) for n in refs) > 200: continue
        out['ped'].append([SURF.get(t.get('surface', ''), 2), flat(refs[:-1])])
    # the tunnels' mouths: a tunnel's end where an open drivable way (one drawn) goes on
    for n, lst in tunnelEnds.items():
        if n not in opened: continue
        for wid, refs, t in lst:
            a = pos(refs[0] if refs[0] == n else refs[-1]); b = pos(refs[1] if refs[0] == n else refs[-2]); l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            ln = t.get('lanes', ''); W = float(num(t.get('width', '')) or 0) or ((int(ln) * 3.2 + 0.6) if ln.isdigit() else 7.0)
            out['portal'].append([round(a[0], 1), round(a[1], 1), round((b[0] - a[0]) / l, 3), round((b[1] - a[1]) / l, 3), round(W / 2, 1)])
    # the trams' tracks (one OSM way one track), off the route (the road draws its own)
    for wid, (refs, t) in sorted(ways.items()):
        if t.get('railway') != 'tram' or (t.get('tunnel') and t.get('tunnel') != 'no') or t.get('service') in ('yard', 'siding'): continue
        refs = [n for n in refs if n in nodes]
        if len(refs) < 2: continue
        Q = [pos(n) for n in refs]; R = [Q[0]]
        for a, b in zip(Q, Q[1:]):
            m = max(1, int(math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / 4)))
            R += [(a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m) for j in range(1, m + 1)]
        run = []
        for q in R:
            d = dist(*q)
            if 7 < d < CLIP: run.append(q)
            else:
                if len(run) > 1: out['trams'].append([round(v, 1) for p in run for v in p])
                run = []
        if len(run) > 1: out['trams'].append([round(v, 1) for p in run for v in p])
    # the street lamps and the trees within 150 m
    for n, t in sorted(ntag.items()):
        x, z = pos(n)
        if t.get('highway') == 'street_lamp' and dn(n) <= OREACH: out['lamps'].append([round(x, 1), round(z, 1)])
        elif t.get('natural') == 'tree' and dn(n) <= OREACH:
            g = (t.get('genus', '') + ' ' + t.get('species', '') + ' ' + t.get('taxon', '')).lower()
            kd = 'l' if 'tilia' in g else 'p' if 'platanus' in g else 'm' if 'acer' in g.split() else 'k' if 'aesculus' in g else 'c' if t.get('leaf_type') == 'needleleaved' else 'b' if t.get('leaf_type') == 'broadleaved' or g.strip() else ''
            try: dc = min(30.0, max(0.0, float(t.get('diameter_crown', '0').replace('m', '').strip())))   # (the crown's width, m: 0 untagged)
            except ValueError: dc = 0.0
            out['trees'].append([round(x, 1), round(z, 1), kd, round(dc, 1)])
    # the woods with their leaf_type, within 150 m
    for wid, (refs, t) in sorted(ways.items()):
        refs = [n for n in refs if n in nodes]
        if wood(t) and len(refs) > 3 and refs[0] == refs[-1] and min(dn(n) for n in refs) <= OREACH:
            out['woods'].append([{'broadleaved': 'b', 'needleleaved': 'c', 'mixed': 'x'}[t['leaf_type']], flat(refs[:-1])])
    path = os.path.join(HERE, 'zurich-side.json'); json.dump(out, open(path, 'w'), separators=(',', ':'))
    tot = lambda rows, k: round(sum(sum(math.hypot(r[k][i + 2] - r[k][i], r[k][i + 3] - r[k][i + 1]) for i in range(0, len(r[k]) - 3, 2)) for r in rows))
    print('wrote', path, os.path.getsize(path) // 1024, 'KB;', len(out['ways']), 'street pieces', tot(out['ways'], 6), 'm (the race\'s own', nOwn, 'left out),',
          sum(len(w[7]) for w in out['ways']), 'crossings;', len(out['foot']), 'footways', tot(out['foot'], 3), 'm;', len(out['ped']), 'pedestrian areas;',
          len(out['portal']), 'tunnel mouths;', len(out['trams']), 'tram pieces;', len(out['lamps']), 'lamps;', len(out['trees']), 'trees')

if __name__ == '__main__':
    main(sys.argv[1])
