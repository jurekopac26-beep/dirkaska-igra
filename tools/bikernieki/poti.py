#!/usr/bin/env python3
"""Biķernieki, Latvija: the forest park's paths and their furniture by the circuit, from OpenStreetMap, into js/world-bikernieki-poti.js.

Reads the OSM main API (api.openstreetmap.org/api/0.6/map: overpass-api.de is blocked in the cloud sessions) over the box round the circuit,
keeps what lies within REACH m of the circuit's centre line (tools/bikernieki/bikernieki.json: line, lat0/lon0) and writes the data block
between the markers »// ---- DATA (tools/bikernieki/poti.py)« and »// ---- END DATA« in js/world-bikernieki-poti.js.

  The ways (highway=path/footway/track/steps/cycleway), cut to the runs within REACH m, simplified to 0.3 m, as [class, x0, z0, x1, z1, ...]:
    0 a path on the ground (surface=ground/sand/grass or none; trail_visibility good or better, or no tag)
    1 a faint path (trail_visibility=bad/horrible/no, intermittent=yes, fixme): the same, narrower and paler
    2 a forest track (highway=track, surface ground or none)
    3 an asphalt footway or cycle path (surface=asphalt)
    4 the compacted forest track the cross-country ski trail runs on in winter (surface=compacted, piste:type=nordic)
    5 steps (highway=steps): the trodden ground under them; the steps themselves are STEPS:
  The steps again, whole (not cut to REACH), as [step_count or 0, 1 with a handrail, 1 of concrete, x0, z0, x1, z1, ...], 0 = no such tag;
  The furniture (nodes): benches with a backrest (amenity=bench, backrest=yes), waste baskets (amenity=waste_basket), logs across a path
  (barrier=log), the fitness station's horizontal bar (leisure=fitness_station, fitness_station=horizontal_bar), the fallen concrete utility pole (barrier=yes, its note says what it is) and the blocks on the ways (barrier=block): [x, z, ...] each.
Metres, origin = the start line, x east, z south (the same frame as tools/proga-podatki.py: WGS84 radii at lat0).
No names are kept (OSM name tags are dropped).

  python3 tools/bikernieki/poti.py [map.osm]   (without the file it downloads the box itself)
"""
import json, math, os, re, sys, urllib.request, xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
JS = os.path.join(ROOT, 'js', 'world-bikernieki-poti.js')
REACH = 62.0

A_WGS, F_WGS = 6378137.0, 1 / 298.257223563
E2 = F_WGS * (2 - F_WGS)
def radii(lat):
    s = math.sin(math.radians(lat)); w = 1 - E2 * s * s
    return A_WGS * (1 - E2) / w ** 1.5, A_WGS / math.sqrt(w)

D = json.load(open(os.path.join(HERE, 'bikernieki.json')))
LAT0, LON0 = D['lat0'], D['lon0']
M, N = radii(LAT0); C = math.cos(math.radians(LAT0))
def xz(lat, lon): return (math.radians(lon - LON0) * N * C, -math.radians(lat - LAT0) * M)
def ll(x, z): return (LAT0 - math.degrees(z / M), LON0 + math.degrees(x / (N * C)))
L = D['line']; LINE = [(L[i], L[i + 1]) for i in range(0, len(L), 2)]

# the centre line's points in 20 m buckets: the distance to the circuit
B = {}
for i, (x, z) in enumerate(LINE): B.setdefault((math.floor(x / 20), math.floor(z / 20)), []).append(i)
def seg(px, pz, ax, az, bx, bz):
    dx, dz = bx - ax, bz - az; t = max(0, min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz or 1)))
    return math.hypot(px - ax - dx * t, pz - az - dz * t)
def dist(x, z):
    i0, j0 = math.floor(x / 20), math.floor(z / 20); best = 1e9
    for r in range(1, 8):
        for i in range(i0 - r, i0 + r + 1):
            for j in range(j0 - r, j0 + r + 1):
                for k in B.get((i, j), ()):
                    a, b = LINE[k], LINE[(k + 1) % len(LINE)]
                    best = min(best, seg(x, z, a[0], a[1], b[0], b[1]))
        if best < (r - 1) * 20: break
    return best

def rdp(P, eps):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; dmax, k = -1, 0
    for i in range(1, len(P) - 1):
        d = seg(P[i][0], P[i][1], a[0], a[1], b[0], b[1])
        if d > dmax: dmax, k = d, i
    if dmax <= eps: return [a, b]
    return rdp(P[:k + 1], eps)[:-1] + rdp(P[k:], eps)

def load(path):
    if path: return ET.parse(path).getroot()
    xs = [p[0] for p in LINE]; zs = [p[1] for p in LINE]
    la0, lo0 = ll(min(xs) - REACH - 40, max(zs) + REACH + 40); la1, lo1 = ll(max(xs) + REACH + 40, min(zs) - REACH - 40)
    url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%.5f,%.5f,%.5f,%.5f' % (lo0, la0, lo1, la1)
    req = urllib.request.Request(url, headers={'User-Agent': 'dirkaska-igra track tools'})
    return ET.fromstring(urllib.request.urlopen(req, timeout=120).read())

def klass(t):
    h, s = t.get('highway'), t.get('surface', '')
    if h == 'steps': return 5
    if t.get('piste:type') == 'nordic' and s == 'compacted': return 4
    if s == 'asphalt' and h in ('footway', 'cycleway', 'path'): return 3
    if h == 'track' and s in ('', 'ground', 'dirt', 'earth', 'sand'): return 2
    if h in ('path', 'footway', 'bridleway') and s in ('', 'ground', 'dirt', 'earth', 'sand', 'grass'):
        faint = t.get('trail_visibility') in ('bad', 'horrible', 'no') or t.get('intermittent') == 'yes' or 'fixme' in t
        return 1 if faint else 0
    return None

def main():
    r = load(sys.argv[1] if len(sys.argv) > 1 else None)
    nodes = {}
    for n in r.iter('node'):
        nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')), {t.get('k'): t.get('v') for t in n.iter('tag')})
    ways, seen, steps = [], set(), []
    for w in r.iter('way'):
        t = {x.get('k'): x.get('v') for x in w.iter('tag')}
        if t.get('highway') not in ('path', 'footway', 'track', 'steps', 'cycleway', 'bridleway') or t.get('tunnel') or t.get('bridge') or t.get('area') == 'yes': continue
        k = klass(t)
        if k is None or w.get('id') in seen: continue
        seen.add(w.get('id'))
        P = [xz(*nodes[nd.get('ref')][:2]) for nd in w.iter('nd') if nd.get('ref') in nodes]
        if k == 5 and len(P) > 1 and min(dist(*p) for p in P) < REACH:
            steps.append([int(t.get('step_count', 0)), int(t.get('handrail') == 'yes'), int(t.get('surface') == 'concrete')] + [round(v, 1) for p in P for v in p])
        # densify to 2 m, keep the runs within REACH m (a run's last point just past it, so it fades out there)
        Q = []
        for i in range(len(P) - 1):
            (ax, az), (bx, bz) = P[i], P[i + 1]; m = max(1, math.ceil(math.hypot(bx - ax, bz - az) / 2))
            for j in range(0 if i == 0 else 1, m + 1): Q.append((ax + (bx - ax) * j / m, az + (bz - az) * j / m))
        inn = [dist(x, z) < REACH for x, z in Q]
        run = []
        for i, q in enumerate(Q):
            if inn[i]: run.append(q)
            elif run: run.append(q); ways.append((k, run)); run = []
        if run: ways.append((k, run))
    out = []
    for k, run in ways:
        if len(run) < 2: continue
        l = sum(math.hypot(run[i + 1][0] - run[i][0], run[i + 1][1] - run[i][1]) for i in range(len(run) - 1))
        if l < 4: continue
        S = rdp(run, 0.3)
        out.append([k] + [round(v, 1) for p in S for v in p])
    furn = {'bench': [], 'bins': [], 'logs': [], 'bars': [], 'poles': [], 'blocks': []}
    for la, lo, t in nodes.values():
        if not t: continue
        x, z = xz(la, lo)
        if dist(x, z) >= REACH: continue
        key = ('bench' if t.get('amenity') == 'bench' and t.get('backrest') == 'yes' else 'bins' if t.get('amenity') == 'waste_basket' else
               'logs' if t.get('barrier') == 'log' else 'bars' if t.get('fitness_station') == 'horizontal_bar' else
               'poles' if t.get('barrier') == 'yes' and 'fallen' in t.get('note', '') and 'pole' in t.get('note', '') else 'blocks' if t.get('barrier') == 'block' else None)
        if key: furn[key] += [round(x, 1), round(z, 1)]
    out.sort(key=lambda w: (w[0], w[1], w[2]))
    steps.sort(key=lambda w: (w[3], w[4], w[5]))
    body = ('  const WAYS = [\n' + ',\n'.join('    ' + json.dumps(w, separators=(',', ':')) for w in out) + '\n  ];\n'
            + '  const STEPS = [\n' + ',\n'.join('    ' + json.dumps(w, separators=(',', ':')) for w in steps) + '\n  ];\n'
            + ''.join('  const %s = %s;\n' % (k.upper(), json.dumps(sorted_pairs(v), separators=(',', ':'))) for k, v in furn.items()))
    src = open(JS, encoding='utf-8').read()
    a, b = '  // ---- DATA (tools/bikernieki/poti.py)\n', '  // ---- END DATA\n'
    i, j = src.index(a) + len(a), src.index(b)
    open(JS, 'w', encoding='utf-8').write(src[:i] + body + src[j:])
    tot = {}
    for w in out:
        l = sum(math.hypot(w[q + 2] - w[q], w[q + 3] - w[q + 1]) for q in range(1, len(w) - 3, 2)); tot[w[0]] = tot.get(w[0], 0) + l
    print('%d runs; metres by class %s; %s' % (len(out), {k: round(v) for k, v in sorted(tot.items())}, {k: len(v) // 2 for k, v in furn.items()}))

def sorted_pairs(v):
    P = sorted((v[i], v[i + 1]) for i in range(0, len(v), 2)); return [c for p in P for c in p]

if __name__ == '__main__': main()
