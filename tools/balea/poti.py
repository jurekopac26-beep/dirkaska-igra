#!/usr/bin/env python3
"""Bâlea: the footpaths and the tracks by the road from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0), for js/world-balea.js (PATHS).

Input: OSM API `map` extracts (XML) round the road (lon 24.596–24.630, lat 45.590–45.615), e.g.
  curl -o map_24.600,45.605,24.625,45.615.osm 'https://api.openstreetmap.org/api/0.6/map?bbox=24.600,45.6050,24.6250,45.6150'
Usage: python3 tools/balea/poti.py <dir with map_*.osm>   (prints the JS constant)

What it takes: highway=path, footway, steps, track and service (not parking aisles; not in a tunnel, not on a bridge), only their parts within 480 m of the road's
centre line (js/tracks/balea.js, points: the near terrain; the rest is the far view's). The kind from the tags, nothing else out (no names):
  0 a path of earth (surface=ground or none: the cirque's paths are worn into the turf and the schist's grit),
  1 a faint path (trail_visibility intermediate, bad, horrible, or informal=yes: a trace in the grass),
  2 a track (highway=track: the gravel of the cirque's old works' roads, grade3-5, two ruts),
  3 a paved footway (surface=paving_stones: by the lake's chalets),
  4 a service road of asphalt (the lake's access lanes: where the paths begin and end),
  5 a service road of gravel (the chalets' driveways).
Game metres: x east, z south from the track's origin (45.6107785 N, 24.6144425 E), to 0.1 m; the lines simplified (Douglas-Peucker) to 1.5 m.
"""
import sys, glob, json, math, re, os, xml.etree.ElementTree as ET

LAT0, LON0 = 45.6107785, 24.6144425
M, N = 6367500, 6389000
C = math.cos(math.radians(LAT0))
NEAR = 480


def xz(la, lo):
    return (math.radians(lo - LON0) * N * C, -math.radians(la - LAT0) * M)


def dp(p, eps):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz) or 1e-9
    k, dm = 0, -1
    for i in range(1, len(p) - 1):
        d = abs((p[i][0] - a[0]) * dz - (p[i][1] - a[1]) * dx) / l
        if d > dm: k, dm = i, d
    if dm <= eps: return [a, b]
    return dp(p[:k + 1], eps)[:-1] + dp(p[k:], eps)


def kind(t):
    if t.get('highway') == 'service': return 4 if t.get('surface', 'asphalt') in ('asphalt', 'concrete', 'paved') else 5
    if t.get('highway') == 'track': return 2
    if t.get('surface') in ('paving_stones', 'sett', 'concrete', 'asphalt'): return 3
    if t.get('trail_visibility') in ('intermediate', 'bad', 'horrible') or t.get('informal') == 'yes': return 1
    return 0


def main(d):
    src = open(os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'tracks', 'balea.js'), encoding='utf-8').read()
    road = json.loads(re.search(r'points: (\[\[.*?\]\])', src).group(1))
    near = lambda x, z: min(math.hypot(x - p[0], z - p[1]) for p in road) < NEAR
    nodes, ways = {}, {}
    for f in sorted(glob.glob(d + '/map_*.osm')):
        for e in ET.parse(f).getroot():
            if e.tag == 'node': nodes[e.get('id')] = (float(e.get('lat')), float(e.get('lon')))
            elif e.tag == 'way': ways[e.get('id')] = ([n.get('ref') for n in e.findall('nd')], {x.get('k'): x.get('v') for x in e.findall('tag')})
    out = []
    for wid, (nds, t) in sorted(ways.items(), key=lambda w: int(w[0])):
        if t.get('highway') not in ('path', 'footway', 'steps', 'track', 'service') or t.get('service') == 'parking_aisle' or t.get('tunnel', 'no') != 'no' or t.get('bridge', 'no') != 'no': continue
        p = [xz(*nodes[n]) for n in nds if n in nodes]
        k, run = kind(t), []
        for a, b in zip(p, p[1:] + [None]):   # (the runs within NEAR, each segment cut in 10 m steps to find where it leaves)
            if b is None:
                if run and near(*a): run.append(a)
                if len(run) > 1: out.append((k, run))
                break
            n = max(1, math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / 10))
            for i in range(n):
                q = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
                if near(*q): run.append(q)
                elif run:
                    if len(run) > 1: out.append((k, run))
                    run = []
    fmt = lambda p: ', '.join('%.1f, %.1f' % (x, z) for x, z in p)
    print('  const PATHS = [\n' + ',\n'.join('    [%d, %s]' % (k, fmt(dp(p, 1.5))) for k, p in out) + '];')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
