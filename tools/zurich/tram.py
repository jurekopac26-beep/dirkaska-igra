"""Zürich: the trams' tracks of OSM (railway=tram) in the side streets within 150 m of the route, for the world's side streets (each OSM way is
one track: two rails 1 m apart, metre gauge). The parts that run along the route itself are left out (the road draws its own tram tracks).
    python3 -I tools/zurich/tram.py <folder with zurich-osm.json>   ->   tools/zurich/zurich-tram.json"""
import json, math, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
A_WGS, E2 = 6378137.0, 6.69437999014e-3

def radii(lat):
    s = math.sin(math.radians(lat)); w = 1 - E2 * s * s
    return A_WGS * (1 - E2) / w ** 1.5, A_WGS / math.sqrt(w)

def main(raw):
    J = json.load(open(os.path.join(HERE, 'zurich.json')))
    lat0, lon0 = J['lat0'], J['lon0']; M, N = radii(lat0); c = math.cos(math.radians(lat0))
    D = json.load(open(os.path.join(raw, 'zurich-osm.json'))); nodes, ways = D['nodes'], D['ways']
    L = np.asarray(J['line'], float).reshape(-1, 2)
    # the route sampled every ~1 m, for the distance to it
    dense = []
    for a, b in zip(L, np.roll(L, -1, 0)):
        n = max(1, int(np.hypot(*(b - a)))); dense.append(a + (b - a) * (np.arange(n)[:, None] / n))
    dense = np.concatenate(dense)
    def dist(P): return np.sqrt(((P[:, None, :] - dense[None, ::2, :]) ** 2).sum(-1)).min(1)
    out = []
    for k, (refs, t) in ways.items():
        if t.get('railway') != 'tram' or t.get('tunnel') or t.get('service') in ('yard', 'siding'): continue
        pts = [nodes[r] for r in refs if r in nodes]
        if len(pts) < 2: continue
        x = np.radians(np.array([p[1] for p in pts]) - lon0) * N * c; z = -np.radians(np.array([p[0] for p in pts]) - lat0) * M
        P = np.stack([x, z], 1)
        # densify to ~4 m so the parts along the route can be cut out precisely
        Q = [P[0]]
        for a, b in zip(P[:-1], P[1:]):
            n = max(1, int(math.ceil(np.hypot(*(b - a)) / 4)))
            Q += [a + (b - a) * (j / n) for j in range(1, n + 1)]
        Q = np.array(Q); d = dist(Q)
        keep = (d < 150) & (d > 7)
        run = []
        for q, kk in zip(Q, keep):
            if kk: run.append(q)
            else:
                if len(run) > 1: out.append(run)
                run = []
        if len(run) > 1: out.append(run)
    res = [[round(float(v), 1) for q in r for v in q] for r in out]
    path = os.path.join(HERE, 'zurich-tram.json'); json.dump(res, open(path, 'w'), separators=(',', ':'))
    print('wrote', path, len(res), 'pieces,', round(sum(np.hypot(*np.diff(np.reshape(r, (-1, 2)), axis=0).T).sum() for r in res)), 'm of track')

if __name__ == '__main__':
    main(sys.argv[1])
