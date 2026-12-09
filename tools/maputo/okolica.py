# Maputo, Mozambik: the surroundings of the circuit from an OpenStreetMap download (© OpenStreetMap contributors, ODbL), in the data's frame
# of tools/maputo/maputo.json (x east, z south, metres from its first point): the houses of the quarter round the circuit (buildings 60-400 m
# from the centre line, as oriented boxes), the coast road and the street to the north (highway=primary / secondary within 500 m), the
# sandy streets of the quarter (highway=residential / unclassified / service within 400 m), the kart track and the infield's link roads
# (highway=raceway but the circuit's own way), the four sports courts outside the hairpin (leisure=pitch, sport=padel: only their outlines).
# No names, operators or contact data are kept.
#   python3 -I tools/maputo/okolica.py <osm.json: {"nodes": {id: [lat, lon]}, "ways": {id: [[node ids], {tags}]}}>  -> tools/maputo/okolica.json
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'maputo.json')))
d = json.load(open(sys.argv[1])); N = d['nodes']; W = d['ways']
lat0, lon0 = J['lat0'], J['lon0']
A = 6378137.0; F = 1 / 298.257223563; E2 = F * (2 - F)
s = math.sin(math.radians(lat0)); w = 1 - E2 * s * s; M = A * (1 - E2) / w ** 1.5; Nn = A / math.sqrt(w); c = math.cos(math.radians(lat0))
def xz(n): la, lo = N[n][:2]; return (math.radians(lo - lon0) * Nn * c, -math.radians(la - lat0) * M)
L = np.array(J['line']).reshape(-1, 2)
def dist(p): return np.min(np.hypot(L[:, 0][None] - p[:, 0][:, None], L[:, 1][None] - p[:, 1][:, None]), 1)
CIRCUIT = '1292822252'   # (the circuit's own raceway way: the centre line)
GROUNDS = '438194959'    # (the outline of the whole grounds: not a road)
houses = []; big = []; roads = []; streets = []; kart = []; courts = []
for wid, (nodes, tags) in W.items():
    if any(n not in N for n in nodes): continue
    p = np.array([xz(n) for n in nodes])
    r2 = lambda q: [round(float(v), 1) for v in q.ravel()]
    if tags.get('building'):
        if len(p) > 3 and np.allclose(p[0], p[-1]): p = p[:-1]
        if len(p) < 3: continue
        cxz = p.mean(0); dd = dist(cxz[None])[0]
        if dd < 60 or dd > 400: continue
        best = None
        for i in range(len(p)):   # (the oriented box of least area over the outline's edge directions)
            e = p[(i + 1) % len(p)] - p[i]; a = math.atan2(e[1], e[0]); ca, sa = math.cos(a), math.sin(a)
            u = (p - cxz) @ [ca, sa]; v = (p - cxz) @ [-sa, ca]; ar = (u.max() - u.min()) * (v.max() - v.min())
            if best is None or ar < best[0]: best = (ar, a, u.min(), u.max(), v.min(), v.max())
        ar, a, u0, u1, v0, v1 = best; ca, sa = math.cos(a), math.sin(a); mu, mv = (u0 + u1) / 2, (v0 + v1) / 2
        l, wd = u1 - u0, v1 - v0
        if l < 2 or wd < 2: continue
        if wd > l: l, wd, a = wd, l, a + math.pi / 2
        lv = tags.get('building:levels', '')
        houses.append([round(cxz[0] + mu * ca - mv * sa, 1), round(cxz[1] + mu * sa + mv * ca, 1), round(l, 1), round(wd, 1),
                       round(math.degrees(a)) % 180, int(lv) if lv.isdigit() else 0])
        continue
    h = tags.get('highway')
    if h == 'raceway' and wid not in (CIRCUIT, GROUNDS):
        if dist(p).min() < 400: kart.append(r2(p))
        continue
    if tags.get('leisure') == 'pitch' and tags.get('sport') == 'padel':
        if dist(p).min() < 120: courts.append(r2(p))
        continue
    if h in ('primary', 'secondary', 'primary_link'):
        if dist(p).min() < 500: roads.append([h, 1 if tags.get('oneway') == 'yes' else 0, r2(p)])
    elif h in ('residential', 'unclassified', 'service'):
        if dist(p).min() < 400 and dist(p).min() > 15:
            srf = tags.get('surface', '')
            streets.append([1 if srf in ('asphalt', 'paved', 'concrete') else 0, r2(p)])
houses.sort(); roads.sort(key=lambda r: r[2][:2]); streets.sort(key=lambda r: r[1][:2]); kart.sort(); courts.sort()
json.dump(dict(houses=houses, roads=roads, streets=streets, kart=kart, courts=courts), open(os.path.join(HERE, 'okolica.json'), 'w'), separators=(',', ':'))
print('houses', len(houses), 'roads', len(roads), 'streets', len(streets), 'kart', len(kart), 'courts', len(courts))
