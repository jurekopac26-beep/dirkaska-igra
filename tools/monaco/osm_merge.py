# merges the downloaded OSM pieces into one JSON (nodes in the game's metres: origin Sainte-Dévote, x east, z south, turned by GEO.rot)
import glob, json, math, os, sys
import xml.etree.ElementTree as ET
raw, out = sys.argv[1], sys.argv[2]
LAT0, LON0, ROT = 43.73696, 7.42119, 14.4
A, F = 6378137.0, 1 / 298.257223563; E2 = F * (2 - F)
s = math.sin(math.radians(LAT0)); w = 1 - E2 * s * s; M = A * (1 - E2) / w ** 1.5; N = A / math.sqrt(w); c = math.cos(math.radians(LAT0)); r = math.radians(ROT)
def xz(lat, lon):
    e = math.radians(lon - LON0) * N * c; so = -math.radians(lat - LAT0) * M
    return round(e * math.cos(r) - so * math.sin(r), 2), round(e * math.sin(r) + so * math.cos(r), 2)
nodes, ways, rels, ntags = {}, {}, {}, {}
for f in sorted(glob.glob(os.path.join(raw, '*.osm'))):
    for el in ET.parse(f).getroot():
        if el.tag == 'node':
            i = int(el.get('id'))
            if i not in nodes:
                nodes[i] = xz(float(el.get('lat')), float(el.get('lon')))
                t = {x.get('k'): x.get('v') for x in el.findall('tag')}
                if t: ntags[i] = t
        elif el.tag == 'way':
            i = int(el.get('id'))
            if i not in ways: ways[i] = {'n': [int(x.get('ref')) for x in el.findall('nd')], 't': {x.get('k'): x.get('v') for x in el.findall('tag')}}
        elif el.tag == 'relation':
            i = int(el.get('id'))
            if i not in rels: rels[i] = {'m': [[x.get('type'), int(x.get('ref')), x.get('role')] for x in el.findall('member')], 't': {x.get('k'): x.get('v') for x in el.findall('tag')}}
json.dump({'nodes': {str(k): v for k, v in nodes.items()}, 'ntags': {str(k): v for k, v in ntags.items()}, 'ways': {str(k): v for k, v in ways.items()}, 'rels': {str(k): v for k, v in rels.items()}}, open(out, 'w'))
print('nodes', len(nodes), 'ways', len(ways), 'rels', len(rels))
from collections import Counter
C = Counter()
for wv in ways.values():
    for k in ('building', 'highway', 'barrier', 'natural', 'man_made', 'leisure', 'waterway', 'tunnel', 'landuse'):
        if k in wv['t']: C[k + '=' + wv['t'][k]] += 1
print(C.most_common(70))
CN = Counter()
for t in ntags.values():
    for k in ('natural', 'highway', 'barrier', 'man_made', 'amenity'):
        if k in t: CN[k + '=' + t[k]] += 1
print(CN.most_common(30))
