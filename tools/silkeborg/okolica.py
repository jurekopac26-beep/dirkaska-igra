# Silkeborg, Danska: the asphalt and the dirt off the lap (OpenStreetMap, ODbL), for the game's track file: sk.pads, sk.poti, sk.vrata, sk.fence, and the scrub and the heath by the lap: sk.grm, sk.resa;
# the car parks, the mown grass, the tree row, the mast: sk.park, sk.trava, sk.drevored, sk.jambor, sk.hise.
#   python3 -I tools/silkeborg/okolica.py <map.osm>   -> tools/silkeborg/okolica.json and the sk of js/tracks/silkeborg.js (nothing else in it)
# the rest of what is seen past them: sk.zid, sk.njive, sk.fence2, sk.ceste.
# <map.osm>: https://api.openstreetmap.org/api/0.6/map?bbox=9.652,56.169,9.669,56.180 (OSM API 0.6; not in the repository).
# tools/silkeborg/build.py reads okolica.json (scenery()), so both write the same sk.
import json, math, os, re, sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
NEAR = 62   # m from the lap's centre line: the strip the chase camera sees (the circuit's own asphalt whole: it lies inside the lap)

# the circuit's asphalt that the lap does not use: OSM way -> half width (m). OSM has no widths here, only lanes: 1 lane 6 m, 2 lanes 9 m, the 4 of
# the old paddock strip 13 m (estimates). Not here: the pit lane (102146041: the game's own), the lap (102145330, 338068116)
RACE = {'102145329': 3, '102145335': 3, '303657519': 3, '102145328': 3, '338068115': 4.5, '102145331': 4.5, '338068128': 4.5, '338068121': 4.5,
        '338068124': 6.5, '102145334': 6.5, '338068129': 6.5, '358560149': 4.5}
SERVICE = {'102146046': 2.5, '338068120': 2.75}   # the service road behind the pits, the public road's end by the car parks
# dirt: tracks 2.6 m, paths 1.4 m wide (estimates). Not here: the side road 102146053 (def.stranske)
DIRT = {'102146056': 1.3, '286929201': 1.3, '443048233': 0.7, '102146044': 0.7, '785571762': 0.7, '292483756': 0.7, '672537575': 0.7, '234013324': 0.7}
RUTS = {'785571761': 0.3}   # the grass track (grade5): two worn ruts 1.5 m apart
GRASS = {'785571763': 0.4}   # the path over the grass (surface=grass): one trodden line
# the roads past the car parks, whole within FAR of the lap: way -> [surface: 0 gravel (surface=gravel), 1 asphalt (a public road; no surface in OSM), half width (m): 2 lanes 5.5 m, estimated]
ROADS = {'102146049': (0, 2.5), '102144578': (1, 2.75), '338068120': (1, 2.75)}
FAR = 220
WALL = ('1278798674', 60)   # the metal wall (barrier=wall, material=metal): the game's shared part (js/world-realizem13.js) has its first 75 m, up to 60 m from the lap; the rest here
FENCE2 = '1278798670'   # the long fence that goes on past the 62 m strip: round the back of the paddock and the car parks
GATE = ('102146053', 1.75)   # the gate on the side road and that road's half width
HISE = {'250344873': 3.2, '250345358': 2.8, '927073498': 2.8,
        '250345387': 3.2, '250343699': 3.6, '250344463': 2.8, '250344840': 2.8}   # buildings missing in silkeborg.json: way -> height (m, estimated): by the car parks, two huts by the mast, four at the camp site past the end of the straight

def main(path):
    J = json.load(open(os.path.join(HERE, 'silkeborg.json'))); tp = os.path.join(ROOT, 'js', 'tracks', 'silkeborg.js'); src = open(tp).read()
    P = json.loads('[' + re.search(r'points: \[(.*?)\]\n', src).group(1) + ']')
    la = math.radians(J['lat0']); a = 6378137.0; e2 = 6.69437999014e-3
    Mr = a * (1 - e2) / (1 - e2 * math.sin(la) ** 2) ** 1.5; Nr = a / math.sqrt(1 - e2 * math.sin(la) ** 2)
    root = ET.parse(path).getroot(); tags = lambda e: {t.get('k'): t.get('v') for t in e.iter('tag')}
    N = {n.get('id'): (math.radians(float(n.get('lon')) - J['lon0']) * Nr * math.cos(la), -math.radians(float(n.get('lat')) - J['lat0']) * Mr) for n in root.iter('node')}
    W = {w.get('id'): w for w in root.iter('way')}; line = lambda i: [N[n.get('ref')] for n in W[i].iter('nd')]
    off = lambda p: min(math.dist(p, q) for q in P)
    r1 = lambda run: [round(v, 1) for p in run for v in p]

    def near(g, NEAR=NEAR):   # the runs of a line within NEAR of the lap: cut every 2 m, then only its own corners and the runs' ends kept
        D = [((p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n), k == 0) for p, q in zip(g, g[1:]) for n in [max(1, math.ceil(math.dist(p, q) / 2))] for k in range(n)] + [(g[-1], True)]
        runs, cur = [], []
        for d in D + [None]:
            if d and off(d[0]) <= NEAR: cur.append(d); continue
            if len(cur) > 2: runs.append([p for j, (p, corner) in enumerate(cur) if corner or j in (0, len(cur) - 1)])
            cur = []
        return runs

    O = dict(pads=[[0, hw, r1(line(i))] for i, hw in RACE.items()] + [[1, hw, r1(r)] for i, hw in SERVICE.items() for r in near(line(i))],
             poti=[[0, hw, r1(r)] for i, hw in DIRT.items() for r in near(line(i))] + [[1, hw, r1(r)] for i, hw in RUTS.items() for r in near(line(i))]
                  + [[2, hw, r1(r)] for i, hw in GRASS.items() for r in near(line(i))])
    road = line(GATE[0]); O['vrata'] = []
    for n in root.iter('node'):   # the gate on the side road: [x, z, the road's direction (deg), its half width]
        p = N[n.get('id')]
        if tags(n).get('barrier') == 'gate' and off(p) < NEAR:
            k = min(range(len(road) - 1), key=lambda k: math.dist(road[k], p) + math.dist(road[k + 1], p) - math.dist(road[k], road[k + 1]))
            O['vrata'].append([round(p[0], 1), round(p[1], 1), round(math.degrees(math.atan2(road[k + 1][1] - road[k][1], road[k + 1][0] - road[k][0]))), GATE[1]])
    half = lambda run: [round(v * 2) / 2 for p in run for v in p]
    O['fence'] = [half(r) for i, w in W.items() if tags(w).get('barrier') == 'fence' for r in near(line(i))]
    O['fence2'] = []   # the same fence farther off: its corners from the strip's edge on (the corner before the cut too, so the two meet)
    g = line(FENCE2); cut = []
    for p, q in zip(g, g[1:]):
        n = max(1, math.ceil(math.dist(p, q) / 2))
        for k in range(n + 1):
            v = (p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n)
            if off(v) <= NEAR or off(v) > FAR:
                if len(cut) > 1: O['fence2'].append(half([c for j, (c, corner) in enumerate(cut) if corner or j in (0, len(cut) - 1)]))
                cut = []
            elif not cut or math.dist(cut[-1][0], v) > 0.1: cut.append((v, k in (0, n)))
    if len(cut) > 1: O['fence2'].append(half([c for j, (c, corner) in enumerate(cut) if corner or j in (0, len(cut) - 1)]))
    g = line(WALL[0]); k = next(k for k, p in enumerate(g) if off(p) > WALL[1]); O['zid'] = [r1(g[k - 1:])]
    O['ceste'] = [[kind, hw, r1(r)] for i, (kind, hw) in ROADS.items() for r in near(line(i), FAR)]
    O['njive'] = [half(line(i)[:-1]) for i, w in W.items() if tags(w).get('landuse') == 'farmland' and min(off(p) for p in line(i)) < 200]   # the fields
    # the scrub and the heath by the lap as OSM draws them (closed ways with a corner within 95 m of the lap, whole): sk.grm (natural=scrub:
    # the bushes stand in them), sk.resa (natural=heath: the heather's own edge, finer than the land cover's 16 m cells)
    area = lambda v: [half(line(i)) for i, w in W.items() if tags(w).get('natural') == v and min(off(p) for p in line(i)) < 95]
    O['grm'] = area('scrub'); O['resa'] = area('heath')
    # the ground and the marks a little farther off (seen over the barriers): sk.park (the surface car parks and the paddock over 900 m2, amenity=parking
    # parking=surface; OSM has no surface there, the road to them, way 102146049, is surface=gravel), sk.trava (landuse=grass, a corner within 95 m: the
    # mown grass), sk.drevored (natural=tree_row), sk.jambor (man_made=mast), sk.hise (buildings that build.py does not have: x, z, L, W, deg, h; h estimated)
    size = lambda p: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2
    shut = lambda i: line(i)[:-1] if W[i].find('nd').get('ref') == W[i].findall('nd')[-1].get('ref') else line(i)
    ways = lambda k, v, d: [i for i, w in W.items() if tags(w).get(k) == v and min(off(p) for p in line(i)) < d]
    O['park'] = [half(shut(i)) for i in ways('amenity', 'parking', 180) if tags(W[i]).get('parking') == 'surface' and size(shut(i)) > 900]
    O['trava'] = [half(shut(i)) for i in ways('landuse', 'grass', 95) if size(shut(i)) > 60]
    O['drevored'] = [half(line(i)) for i in ways('natural', 'tree_row', 180)]
    O['jambor'] = [[round(v, 1) for v in N[n.get('id')]] for n in root.iter('node') if tags(n).get('man_made') == 'mast' and off(N[n.get('id')]) < 250]
    O['hise'] = []
    for i, h in HISE.items():
        p = shut(i); e = max(zip(p, p[1:] + p[:1]), key=lambda e: math.dist(*e)); L = math.dist(*e); u = ((e[1][0] - e[0][0]) / L, (e[1][1] - e[0][1]) / L)
        O['hise'] += [round(sum(q[0] for q in p) / len(p), 1), round(sum(q[1] for q in p) / len(p), 1), round(L, 1), round(size(p) / L, 1), round(math.degrees(math.atan2(u[1], u[0]))), h]
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(HERE, 'okolica.json'), 'w').write('{\n' + ',\n'.join('"%s": %s' % (k, js(v)) for k, v in O.items()) + '\n}\n')
    at = src.index('    sk: {') + 8; sk, end = json.JSONDecoder().raw_decode(src[at:]); sk.update(O)
    open(tp, 'w').write(src[:at] + js(sk) + src[at + end:])
    for k, v in O.items(): print(k, len(v), 'pieces')

if __name__ == '__main__':
    main(sys.argv[1])
