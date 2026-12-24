#!/usr/bin/env python3
"""Envalira, Andora: the roadside data of js/world-envalira-obcestje.js from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0).

  python3 tools/envalira/obcestje.py            prints the constants (EVO_TRACK, EVO_HEATH, EVO_SIGNS) to paste into the module
  python3 tools/envalira/obcestje.py --fetch    reads OSM again (api.openstreetmap.org, the map call) into tools/envalira/osm-obcestje.json

What is taken (read 21. 12. 2026), all in the circuit's metres (origin: the start line, x east, z south, as tools/envalira/build.py):
  - way 250003490 (highway=track): the track south of the pass road, under snow in winter;
  - way 1313522592 (natural=heath, the outer ring of relation 18197531; its inner rings, bare rock, lie 440 m and more to the north):
    the part within 310 m north of the start line;
  - the pass road's signed limits and hazards (ways 28833927: maxspeed 30; 28833924, 779306646, 779308403: maxspeed:forward 70,
    maxspeed:type sign; 250003483: maxspeed 90; 779306646: hazard animal_crossing, cow; 779308403: hazard curve;cattle): one sign where
    the tag changes, for the traffic that meets the change, on its right.
"""
import json, math, os, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'osm-obcestje.json')
LA0, LO0 = 42.539048, 1.720978          # the start line (tools/envalira/config.json, route[0])
BBOX = (1.7180, 42.5368, 1.7240, 42.5405)
WAYS = [250003490, 1313522592, 28833927, 28833924, 779306646, 779308403, 250003483]
KEEP = ('highway', 'natural', 'maxspeed', 'maxspeed:forward', 'maxspeed:backward', 'maxspeed:type', 'hazard', 'hazard:animal', 'lanes', 'cycleway', 'surface', 'ref')


def fetch():
    url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%s' % ','.join('%.4f' % v for v in BBOX)
    d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'Accept': 'application/json'}), timeout=90))
    nodes = {e['id']: e for e in d['elements'] if e['type'] == 'node'}
    out = []
    for e in d['elements']:
        if e['type'] == 'way' and e['id'] in WAYS:
            out.append({'id': e['id'], 'tags': {k: v for k, v in e.get('tags', {}).items() if k in KEEP},
                        'nodes': [[nodes[n]['lat'], nodes[n]['lon']] for n in e['nodes']]})
    out.sort(key=lambda w: WAYS.index(w['id']))
    json.dump({'about': 'Envalira: the OSM ways of js/world-envalira-obcestje.js (© OpenStreetMap contributors, ODbL 1.0), api.openstreetmap.org map call, bbox %s' % (BBOX,),
               'ways': out}, open(SRC, 'w'), ensure_ascii=False, indent=0)


def xy(p):
    return (round((p[1] - LO0) * 111320 * math.cos(math.radians(LA0)), 1), round(-(p[0] - LA0) * 110540, 1))


def flat(P):
    return '[' + ','.join('%g,%g' % p for p in P) + ']'


def main():
    if '--fetch' in sys.argv:
        fetch()
    W = {w['id']: w for w in json.load(open(SRC))['ways']}
    P = {i: [xy(p) for p in w['nodes']] for i, w in W.items()}
    heath = [p for p in P[1313522592] if p[1] > -330 and -260 < p[0] < 300]
    if heath[0] == heath[-1]:
        heath = heath[:-1]
    # the signs: [x, z, dx, dz (the way the traffic that reads it drives), kind]: kind 30, 70, 90 (limits), 'cow', 'curveL', 'curveR' (the bend to the left, to the right)
    def at(way, end, fwd, kind):   # at the way's first (0) or last (-1) node, for the traffic driving along (fwd 1) or against (fwd -1) its nodes
        Q = P[way]; a, b = (Q[0], Q[1]) if end == 0 else (Q[-2], Q[-1])
        L = math.hypot(b[0] - a[0], b[1] - a[1]); d = (fwd * (b[0] - a[0]) / L, fwd * (b[1] - a[1]) / L); o = Q[0] if end == 0 else Q[-1]
        return [o[0], o[1], round(d[0], 3), round(d[1], 3), kind]
    T = lambda i: W[i]['tags']
    signs = []
    assert T(28833927)['maxspeed'] == '30' and T(28833924)['maxspeed:forward'] == '70' and T(28833924)['maxspeed:type'] == 'sign' and T(250003483)['maxspeed'] == '90'
    assert T(779306646)['hazard'] == 'animal_crossing' and T(779306646)['hazard:animal'] == 'cow' and 'curve' in T(779308403)['hazard']
    signs.append(at(28833924, 0, 1, 70))        # out of the 30 at the pass: 70
    signs.append(at(28833927, -1, -1, 30))      # into the 30 at the pass
    signs.append(at(250003483, 0, 1, 90))       # after the long curve: 90
    signs.append(at(779306646, 0, 1, 'cow'))    # the cattle crossing, from each side
    signs.append(at(779306646, -1, -1, 'cow'))
    signs.append(at(779308403, 0, 1, 'curveL'))  # the long curve, from each side
    signs.append(at(779308403, -1, -1, 'curveR'))
    print('  const EVO_TRACK = %s;' % flat(P[250003490]))
    print('  const EVO_HEATH = %s;' % flat(heath))
    print('  const EVO_SIGNS = %s;' % json.dumps(signs, separators=(',', ':')))


if __name__ == '__main__':
    main()
