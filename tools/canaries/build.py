# Canaries, Sveta Lucija: the scenery data of the village, the bay and all the side roads, from OpenStreetMap (ODbL 1.0).
#   python3 -I tools/canaries/build.py <map.osm> <track.json> [--vpisi]
# <map.osm>: an extract of the OSM API (api.openstreetmap.org/api/0.6/map) round the track; <track.json>: node tools/canaries/crta.js.
# Both stay outside the repository. --vpisi writes the block CN_DATA into js/world-canaries.js and the rows `stranske` into
# js/tracks/canaries.js. What it reads (names never):
#   every way a car or a person uses (highway but the main road itself) within REACH of the track, cut there; a way of the map that
#   goes on is drawn on until it is out of view, so none stops half way;
#   the pier, the beach, the village's green and its playing field, the cemetery.
import json, math, os, re, sys, xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'proga'))
from lib import Geo
G = Geo(13.905972, -61.0656946)   # the track's origin (its start line), as in its data: x east, z south, metres
REACH = 210.0                     # (m from the centre line; past it the forest and the slopes hide the ends from the chase camera)
MOUTH = 30.0                      # a junction's first metres are World.cesta.stranske's (js/tracks/canaries.js), the ribbon takes over there
# the map has no width tags here: the usual widths of the island's lanes (an assumption, docs/proge/canaries-raziskava.md)
WIDTH = {'unclassified': 4.6, 'residential': 4.0, 'living_street': 3.6, 'service': 3.4, 'track': 3.0, 'footway': 1.8, 'path': 1.1}
SURF = {'asphalt': 0, 'concrete': 1, 'paved': 0, 'unpaved': 2, 'dirt': 2, 'ground': 2, 'gravel': 2}

# the strip's colour over the asphalt's texture (World.cesta.stranske, a row's eighth value): worn asphalt, concrete, the red-brown earth
# with its grassy crown
TONE = [[0.8, 0.79, 0.77], [1.15, 1.13, 1.06], [0.86, 0.69, 0.53, 0.68, 0.8, 0.42]]

def surface(t):
    """0 asphalt, 1 concrete, 2 bare earth with two wheel tracks, 3 a trodden path (4: the coast road)"""
    h, s = t['highway'], SURF.get(t.get('surface'))
    if h == 'path': return 3
    if h == 'footway': return 1
    if s is not None: return s
    if h == 'track': return 2
    return 1 if h == 'service' else 0   # (drives without a tag: concrete, as the island's steep drives are; an assumption)

def walk(pts, u):
    """the point u metres along pts and the index of the next one"""
    for k in range(1, len(pts)):
        l = dist(pts[k - 1], pts[k])
        if u <= l and l > 0: return tuple(pts[k - 1][c] + (pts[k][c] - pts[k - 1][c]) * u / l for c in (0, 1)), k
        u -= l
    return tuple(pts[-1]), len(pts)
def along(pts, near, away=25.0):
    """a lane beside the road: the strip up to `away` m from its centre line, its corners rounded (the kerb's kinks are tighter than the
    lane is wide), and the way cut so that its ribbon begins MOUTH m on, 6 m before the strip's end; None: it never gets that far"""
    k = next((k for k in range(1, len(pts)) if near(pts[k])[0] >= away), None)
    if k is None: return None
    cut = [tuple(p) for p in pts[:k + 1]]; n = round(sum(dist(a, b) for a, b in zip(cut, cut[1:])))
    head = [walk(cut, i * sum(dist(a, b) for a, b in zip(cut, cut[1:])) / n)[0] for i in range(n)] + [cut[-1]]
    for _ in range(2):   # (each point the mean of its neighbours up to 3 m either way, the two ends stay)
        head = [tuple(sum(q[c] for q in head[i - w:i + w + 1]) / (2 * w + 1) for c in (0, 1)) for i in range(n + 1) for w in [min(3, i, n - i)]]
    head = head[:-1:2] + [head[-1]]
    L = sum(dist(a, b) for a, b in zip(head, head[1:]))
    if L < MOUTH + 6: return None
    p, j = walk(head, L - MOUTH - 6)
    return head, [p] + head[j:] + [tuple(p) for p in pts[k + 1:]]
def flat(xz): return [round(float(v), 1) for p in xz for v in p]
def dist(a, b): return math.hypot(a[0] - b[0], a[1] - b[1])

def main():
    if len(sys.argv) < 3: sys.exit('usage: build.py <map.osm> <track.json> [--vpisi]')
    r = ET.parse(sys.argv[1]).getroot(); J = json.load(open(sys.argv[2])); TR = [tuple(p) for p in J['p']]
    N = {n.get('id'): tuple(map(float, G.to_xz(float(n.get('lat')), float(n.get('lon'))))) for n in r.iter('node')}
    def near(p):
        best = (1e9, 0, 1)
        for i in range(len(TR) - 1):
            (ax, az), (bx, bz) = TR[i], TR[i + 1]; dx, dz = bx - ax, bz - az; l2 = dx * dx + dz * dz or 1
            u = max(0, min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / l2)); d = dist(p, (ax + dx * u, az + dz * u))
            if d < best[0]: best = (d, 5 * (i + u) - J['s0'], 1 if dx * (p[1] - az) - dz * (p[0] - ax) > 0 else -1)
        return best
    out = {'ways': [], 'beach': None, 'pier': None, 'greens': [], 'graves': None}; main_, ways, road = set(), [], []
    for w in r.iter('way'):
        t = {x.get('k'): x.get('v') for x in w.iter('tag')}; refs = [nd.get('ref') for nd in w.iter('nd') if nd.get('ref') in N]; h = t.get('highway')
        if h in ('primary', 'secondary', 'trunk'):
            main_.update(refs); road.append(refs)
        elif h in WIDTH and len(refs) > 1: ways.append((t, refs))
        elif not h and len(refs) > 2:
            xz = [N[k] for k in refs[:-1]]
            if min(near(p)[0] for p in xz[::3]) > 400: continue
            if t.get('man_made') == 'pier' and not out['pier']: out['pier'] = flat(xz)
            elif t.get('natural') == 'beach' and out['beach'] is None: out['beach'] = flat(xz)
            elif t.get('leisure') in ('park', 'pitch'): out['greens'].append([1 if t.get('leisure') == 'pitch' else 0] + flat(xz))
            elif t.get('landuse') == 'cemetery' or t.get('amenity') == 'grave_yard': out['graves'] = flat(xz)
    use = {}
    for t, refs in ways:
        for k in set(refs): use[k] = use.get(k, 0) + 1
    rows = []
    for t, refs in ways:
        wd, sf = WIDTH[t['highway']], surface(t)
        # cut at the main road (a way that crosses it is two side roads), then at the reach
        cuts = [0] + [i for i in range(1, len(refs) - 1) if refs[i] in main_] + [len(refs) - 1]
        for a, b in zip(cuts, cuts[1:]):
            R = refs[a:b + 1]
            if R[-1] in main_ and R[0] not in main_: R = R[::-1]
            both = R[0] in main_ and R[-1] in main_
            P = [N[k] for k in R]; D = [P[0]]; idx = [0]          # a point at least every 5 m
            for i in range(1, len(P)):
                m = max(1, math.ceil(dist(P[i - 1], P[i]) / 5))
                for k in range(1, m + 1): D.append(tuple(P[i - 1][c] + (P[i][c] - P[i - 1][c]) * k / m for c in (0, 1))); idx.append(i if k == m else None)
            ok = [near(p)[0] <= REACH for p in D]; i = 0
            while i < len(D):
                if not ok[i]: i += 1; continue
                j = i
                while j + 1 < len(D) and ok[j + 1]: j += 1
                if j > i:
                    # the ends: 0 the way ends here in the map, 1 it joins another way, 2 it begins at the track, 3 cut at the reach, out of view
                    def end(q, rf): return 3 if q else (2 if near(N[rf])[0] < 4 else 1) if rf in main_ else 1 if use[rf] > 1 else 0
                    e0, e1 = end(i > 0, R[0]), end(j < len(D) - 1, R[-1])
                    pts = [D[k] for k in range(i, j + 1) if idx[k] is not None or k in (i, j)]
                    if e0 == 2 and wd >= 3:
                        d, s, sd = near(pts[1] if dist(pts[0], pts[1]) > 6 else D[min(j, i + 2)]); s = near(pts[0])[1]
                        head, L = [pts[0]], 0.0; cut = None
                        for k in range(1, len(pts)):
                            l = dist(pts[k - 1], pts[k])
                            if L + l >= MOUTH + 6: u = (MOUTH + 6 - L) / l; head.append(tuple(pts[k - 1][c] + (pts[k][c] - pts[k - 1][c]) * u for c in (0, 1))); L = MOUTH + 6; break
                            head.append(pts[k]); L += l
                        # (a lane that runs on beside the coast road, inside its rail: its mouth's strip goes on through the gap in the rail,
                        # the ribbon takes over behind it; one that never leaves has no mouth, its ribbon begins at the verge)
                        ob = along(pts, near) if near(head[-1])[0] < 20 else None
                        if ob: head, pts = ob
                        if near(head[-1])[0] < 20: e0 = 1
                        else: rows.append([round(s), int(sd), 1 if sf < 2 and t['highway'] in ('residential', 'unclassified') else 0, wd, 0, 1, flat(head), TONE[sf]])
                    out['ways'].append([sf, wd, e0, e1] + flat(pts))
                i = j + 1
    # the coast road itself past the track's two ends (the same road drawn on: 9 m, as the track is)
    for refs in road:
        run = []
        for k in refs + [None]:
            q = near(N[k]) if k else None
            if k and q[0] <= REACH + 40 and q[0] > 0.5 and (q[1] < 1 - J['s0'] or q[1] > 5 * (len(TR) - 1) - J['s0'] - 1):
                if not run: run_end = 0 if q[1] < 0 else -1
                run.append(N[k])
            elif run:
                e = TR[run_end]; run = run if dist(run[0], e) < dist(run[-1], e) else run[::-1]
                out['ways'].append([4, 9, 1, 3] + flat(([e] if dist(run[0], e) < 60 else []) + run)); run = []
    out['ways'].sort(key=lambda s: (s[4], s[5])); rows.sort(key=lambda s: (s[0], s[1]))
    L = {}
    for w in out['ways']: q = w[4:]; L[w[0]] = L.get(w[0], 0) + sum(math.hypot(q[i + 2] - q[i], q[i + 3] - q[i + 1]) for i in range(0, len(q) - 3, 2))
    print(len(out['ways']), 'ways, metres by surface', {k: round(v) for k, v in sorted(L.items())}, file=sys.stderr)
    for q in rows: print(q[:6], q[7], q[6][:2], '->', q[6][-2:], file=sys.stderr)
    if '--vpisi' not in sys.argv: return
    body = 'const CN = ' + json.dumps(out, separators=(',', ':')) + ';'
    block = '/* CN_DATA (tools/canaries/build.py from OpenStreetMap, ODbL 1.0, read 21. 12. 2026; not by hand) */\n  ' + body + '\n  /* CN_DATA end */'
    p = os.path.join(ROOT, 'js', 'world-canaries.js'); s = open(p, encoding='utf-8').read()
    a = s.index('/* CN_DATA ('); b = s.index('/* CN_DATA end */') + len('/* CN_DATA end */')
    open(p, 'w', encoding='utf-8').write(s[:a] + block + s[b:])
    p = os.path.join(ROOT, 'js', 'tracks', 'canaries.js'); s = open(p, encoding='utf-8').read()
    s = re.sub(r'^    stranske: .*\n', '', s, flags=re.M); m = list(re.finditer(r'^    points: ', s, re.M))[-1]
    open(p, 'w', encoding='utf-8').write(s[:m.start()] + '    stranske: ' + json.dumps(rows, separators=(',', ':')) + ',\n' + s[m.start():])

if __name__ == '__main__': main()
