#!/usr/bin/env python3
"""OpenStreetMap's woods and grass laid over a track's land cover (def.lc of the passes' shared world), on the tracks with "osm_raba": true in
tools/proga/proge.json. Where OSM maps the ground by hand (natural=wood, landuse=forest; landuse=grass and meadow, natural=grassland) it is more
exact than WorldCover's 10 m pixels and the canopy map, which break a closed forest up into shrubs and bare spots.

  python3 tools/proga/osm_raba.py <id> --iz map.xml [relation.xml ...]   the areas out of OSM's API exports (api/0.6/map, relation/<n>/full)
                                                                         into tools/<id>/raba.json (latitude, longitude; ODbL)
  python3 tools/proga/osm_raba.py <id> [--zapisi]                        those areas over the lc already in js/tracks/<id>.js (only its rle)

tools/proga/proga.py calls overlay() itself after landcover(), so a new export of the track gives the same."""
import json, os, re, sys
import numpy as np
from shapely import contains_xy
from shapely.geometry import LineString, Polygon, box
from shapely.ops import polygonize, unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import A64, Geo, rle64

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WOOD, GRASS = {('natural', 'wood'), ('landuse', 'forest')}, {('landuse', 'grass'), ('landuse', 'meadow'), ('natural', 'grassland')}
ROAD = 6.0   # (m from the centre line: the road's own cells stay as they are)

def raba_path(tid): return os.path.join(ROOT, 'tools', tid, 'raba.json')

def unrle(rle):
    """The run-length code of rle64 back to the row of classes."""
    out, p = [], 0
    while p < len(rle):
        s = A64.index(rle[p]); p += 1; n = (s & 7) + 1
        if s & 7 == 7:
            while True:
                e = A64.index(rle[p]); p += 1; n += e
                if e < 63: break
        out.append(np.full(n, s >> 3, np.uint8))
    return np.concatenate(out)

def extract(files):
    """The areas of OSM's XML exports: {'gozd': [...], 'trava': [...]}, each {'osm': 'w123', 'zun': [ring, ...], 'not': [ring, ...]}."""
    import xml.etree.ElementTree as ET
    node, way, rel = {}, {}, {}
    tags = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}
    for f in files:
        r = ET.parse(f).getroot()
        for n in r.iter('node'): node[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'): way[w.get('id')] = ([q.get('ref') for q in w.findall('nd')], tags(w))
        for q in r.iter('relation'): rel[q.get('id')] = ([(m.get('role'), m.get('ref')) for m in q.findall('member') if m.get('type') == 'way'], tags(q))
    kind = lambda t: 'gozd' if WOOD & set(t.items()) else 'trava' if GRASS & set(t.items()) else None
    ring = lambda c: [[round(a, 7), round(b, 7)] for a, b in c]
    out = {'gozd': [], 'trava': []}
    for i, (nd, t) in sorted(way.items()):
        if kind(t) and len(nd) > 3 and nd[0] == nd[-1]: out[kind(t)].append({'osm': 'w' + i, 'zun': [ring(node[n] for n in nd)], 'not': []})
    for i, (mem, t) in sorted(rel.items()):
        if not kind(t): continue
        miss = [m for _, m in mem if m not in way]
        if miss: sys.exit('relation %s: ways %s missing, export relation/%s/full too' % (i, ', '.join(miss), i))
        rings = lambda inner: [ring(p.exterior.coords) for p in polygonize(unary_union([LineString([node[n] for n in way[m][0]]) for ro, m in mem if (ro == 'inner') == inner]))]
        out[kind(t)].append({'osm': 'r' + i, 'zun': rings(False), 'not': rings(True)})
    return out

def overlay(cls, x0, z0, c2, G, line, raba):
    """cls (rows by z) with OSM's wood as 1 and OSM's grass, drawn over the wood, as 0; the water, the built-up ground and the road stay."""
    nz, nx = cls.shape; GX, GZ = np.meshgrid(x0 + (np.arange(nx) + 0.5) * c2, z0 + (np.arange(nz) + 0.5) * c2)
    def area(kind):
        m = np.zeros(cls.shape, bool)
        for a in raba[kind]:
            P = [unary_union([Polygon(np.stack(G.to_xz(*np.array(r).T), 1)).buffer(0) for r in a[k]]) for k in ('zun', 'not') if a[k]]
            m |= contains_xy(P[0].difference(P[1]) if len(P) > 1 else P[0], GX, GZ)
        return m
    road = contains_xy(LineString(line).buffer(ROAD), GX, GZ); free = ~road & ~np.isin(cls, [3, 5]); out = cls.copy()
    out[free & area('gozd')] = 1; out[free & area('trava')] = 0
    return out

def main():
    tid, args = sys.argv[1], sys.argv[2:]
    cfg = json.load(open(os.path.join(ROOT, 'tools', 'proga', 'proge.json')))[tid]
    if '--iz' in args:
        raba = extract(args[args.index('--iz') + 1:]); a, b, c, d = cfg['okvir']; B = box(a, b, c, d)
        for k in raba: raba[k] = [q for q in raba[k] if any(Polygon(r).intersects(B) for r in q['zun'])]
        rows = lambda k: ',\n'.join('  ' + json.dumps(q, separators=(',', ':')) for q in raba[k])
        with open(raba_path(tid), 'w') as f: f.write('{"vir": "© OpenStreetMap contributors, ODbL 1.0 (API 0.6)",\n"gozd": [\n%s],\n"trava": [\n%s]}\n' % (rows('gozd'), rows('trava')))
        print('%s: woods %d, grass %d' % (raba_path(tid), len(raba['gozd']), len(raba['trava']))); return
    p = os.path.join(ROOT, 'js', 'tracks', tid + '.js'); src = open(p).read()
    m = re.search(r'\n\s*lc: (\{.*?\}),?\n', src); lc = json.loads(m.group(1))
    line = [q[:2] for q in json.loads(re.search(r'\n\s*points: (\[\[.*?\]\]),', src).group(1))]
    cls = unrle(lc['rle']).reshape(lc['nz'], lc['nx']); assert rle64(cls) == lc['rle']
    new = overlay(cls, lc['x0'], lc['z0'], lc['cell'], Geo(*cfg['start']), line, json.load(open(raba_path(tid))))
    n = lambda c: ' '.join('%d:%d' % (k, int((c == k).sum())) for k in range(8))
    print('before', n(cls)); print('after ', n(new)); print('changed %d of %d cells' % (int((cls != new).sum()), cls.size))
    if '--zapisi' in args: open(p, 'w').write(src.replace(lc['rle'], rle64(new), 1)); print('written', p)

if __name__ == '__main__': main()
