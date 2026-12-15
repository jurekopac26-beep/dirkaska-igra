# Canaries, Sveta Lucija: the scenery data of the village and the bay for js/world-canaries.js, from OpenStreetMap (ODbL 1.0).
#   python3 -I tools/canaries/build.py <map.osm> [--vpisi]
# <map.osm>: an extract of the OSM API (api.openstreetmap.org/api/0.6/map) round the village; it stays outside the repository.
# Prints the block CN_DATA; --vpisi writes it into js/world-canaries.js between its markers. What it reads (names never):
#   the village's and the hamlet's streets and paths (highway residential, unclassified, living_street, service but driveways, footway),
#   the pier (man_made=pier), the beach (natural=beach) and the village's green and its playing field (leisure park, pitch).
# The main road (highway primary) is the track's own and the tracks up the hills are the forest's: neither is drawn here.
import math, os, sys, xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'proga'))
from lib import Geo
G = Geo(13.905972, -61.0656946)   # the track's origin (its start line), as in its data: x east, z south, metres
BOXES = [(-460, -220, -40, 430), (760, -700, 1000, -560)]   # the village of Canaries by the bay, the hamlet of Anse La Verdue
WIDTH = {'unclassified': 4.6, 'residential': 4.0, 'living_street': 3.6, 'service': 3.2, 'footway': 1.8}   # (no width tags here: the lanes' usual widths)

def inside(xz): return any(x0 <= x <= x1 and z0 <= z <= z1 for (x, z) in xz for (x0, z0, x1, z1) in BOXES)
def flat(xz): return [round(float(v), 1) for p in xz for v in p]

def main():
    if len(sys.argv) < 2: sys.exit(__doc__ if __doc__ else 'usage: build.py <map.osm> [--vpisi]')
    r = ET.parse(sys.argv[1]).getroot()
    N = {n.get('id'): G.to_xz(float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
    out = {'streets': [], 'beach': None, 'pier': None, 'greens': []}
    for w in r.iter('way'):
        t = {x.get('k'): x.get('v') for x in w.iter('tag')}
        xz = [N[nd.get('ref')] for nd in w.iter('nd') if nd.get('ref') in N]
        if len(xz) < 2 or not inside(xz): continue
        h = t.get('highway')
        if h in WIDTH and t.get('service') != 'driveway':
            paved = 1 if h == 'footway' else 0   # 0 asphalt, 1 the concrete path
            out['streets'].append([WIDTH[h], paved] + flat(xz))
        elif t.get('man_made') == 'pier': out['pier'] = flat(xz[:-1])
        elif t.get('natural') == 'beach' and out['beach'] is None: out['beach'] = flat(xz[:-1])
        elif t.get('leisure') in ('park', 'pitch'): out['greens'].append([1 if t.get('leisure') == 'pitch' else 0] + flat(xz[:-1]))
    out['streets'].sort(key=lambda s: (s[2], s[3]))
    import json
    body = 'const CN = ' + json.dumps(out, separators=(',', ':')) + ';'
    block = '/* CN_DATA (tools/canaries/build.py from OpenStreetMap, ODbL 1.0, read 15. 12. 2026; not by hand) */\n  ' + body + '\n  /* CN_DATA end */'
    if '--vpisi' in sys.argv:
        p = os.path.join(ROOT, 'js', 'world-canaries.js'); s = open(p, encoding='utf-8').read()
        a = s.index('/* CN_DATA ('); b = s.index('/* CN_DATA end */') + len('/* CN_DATA end */')
        open(p, 'w', encoding='utf-8').write(s[:a] + block + s[b:])
        print('written:', len(out['streets']), 'streets,', 'pier' if out['pier'] else 'no pier,', len(out['greens']), 'greens', file=sys.stderr)
    else: print(block)

if __name__ == '__main__': main()
