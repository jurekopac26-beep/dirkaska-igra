# Meteora: the rock walls of the pillars as OpenStreetMap maps them (natural=cliff: the top on the left of the way's direction, the foot on its
# right), for def.cliffs in js/tracks/meteora.js (js/world-meteora.js builds the walls along them). © OpenStreetMap contributors, ODbL 1.0,
# through the main API (api.openstreetmap.org/api/0.6/map; overpass does not answer from here), cached in tools/proga/raw/.
# The frame: the track's own (x east, z south, metres from the start line), the origin fitted to OSM's buildings against def.bld (762 of 804
# within 3 m): 39.7141513 N, 21.6163010 E. Kept: the walls' points within ~420 m of the road (the detailed ground, caGround < 470 m), the
# lines simplified to ~3 m, split where they leave that band; written as the line »    cliffs: [...],« of the track file.
#   python3 tools/meteora/pecine.py [--zapisi]
import json, os, re, sys, xml.etree.ElementTree as ET
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'proga'))
import numpy as np, lib
from shapely.geometry import LineString

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
TRACK = os.path.join(ROOT, 'js', 'tracks', 'meteora.js')
LAT0, LON0, BOX, NEAR = 39.7141513, 21.6163010, (39.700, 21.605, 39.735, 21.660), 420

def main():
    src = open(TRACK).read()
    pts = np.array(json.loads(re.search(r'\n    points: (\[\[.*?\]\]),\n', src).group(1)))
    dist = lambda x, z: np.sqrt(((pts - [x, z]) ** 2).sum(1)).min()
    G = lib.Geo(LAT0, LON0)
    url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%.3f,%.3f,%.3f,%.3f' % (BOX[1], BOX[0], BOX[3], BOX[2])
    r = ET.fromstring(lib.fetch(url, 'osm/meteora-%.3f-%.3f-%.3f-%.3f.osm' % BOX))
    nodes = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
    out, n0, m = [], 0, 0.0
    for w in r.iter('way'):
        if not any(t.get('k') == 'natural' and t.get('v') == 'cliff' for t in w.findall('tag')): continue
        n0 += 1
        ll = np.array([nodes[g.get('ref')] for g in w.findall('nd') if g.get('ref') in nodes])
        if len(ll) < 2: continue
        x, z = G.to_xz(ll[:, 0], ll[:, 1])
        c = np.array(LineString(np.stack([x, z], 1)).simplify(1.5).coords)
        # (densified to ~6 m, so that the band's cut falls near its edge; then only the runs within it)
        d = [c[0]]
        for a, b in zip(c[:-1], c[1:]):
            k = max(1, int(np.ceil(np.hypot(*(b - a)) / 6)))
            d += [a + (b - a) * (q + 1) / k for q in range(k)]
        d = np.array(d); ok = np.array([dist(u, v) <= NEAR for u, v in d])
        run = []
        for i, (p, o) in enumerate(zip(d, ok)):
            if o: run.append(p)
            if (not o or i == len(d) - 1) and len(run) >= 2:
                q = np.array(LineString(run).simplify(1.5).coords); out.append([round(float(v), 1) for v in q.reshape(-1)]); m += LineString(q).length
            if not o: run = []
    lib.log('cliffs in OSM %d, kept %d lines, %.0f m' % (n0, len(out), m))
    line = '    cliffs: ' + json.dumps(out, separators=(',', ':')) + ',\n'
    if '--zapisi' in sys.argv:
        i = src.index('\n    cliffs: ') + 1; j = src.index('\n', i) + 1
        open(TRACK, 'w').write(src[:i] + line + src[j:]); lib.log('written', TRACK)
    else: print(line[:400])

if __name__ == '__main__':
    main()
