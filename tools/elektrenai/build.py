# Elektrėnai, Lithuania: the game's files from the track data (tools/elektrenai/elektrenai.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/elektrenai/build.py track   -> js/tracks/elektrenai.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/elektrenai/build.py world   -> js/data/elektrenai.js (the scenery data for js/world-elektrenai.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/elektrenai.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'elektrenai.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 120.0          # the start line, metres along the road's line (the grid lines up behind it, back to the asphalt road at Mazūranka)
S1 = L - 145.0      # the finish line, ~340 m after the last hairpin; the gravel road goes on past it to the next junction (a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths (metres after the start line): the forest road is ~5 m of gravel, widened to race width like the game's other gravel roads ----
WIDTHS = [  # [from, to, half width]
    (-S0, S1 - S0, 4.5),
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Mazūranka', 30, ['Off the tarmac at Mazūranka and into the pines!', 'Gravel from here on, into the forest!']),
    ('Dvojni zavoj', 1110, ['Left, then right, the double bend in the pines!', 'Through the double bend, mind the loose stuff!']),
    ('Lasnica v borih', 2090, ['Hard right, the hairpin among the pines!', 'The first hairpin, slow it right down!']),
    ('Bebrynė', 3330, ['Past the picnic site at Bebrynė, on the left!', 'The tables at Bebrynė on the left, eyes on the road!']),
    ('Potok Vuolasta', 3400, ['Over the Vuolasta, then a tight left!', 'Across the stream and straight into a tight left!']),
    ('Severni zavoj', 5120, ['The northern hairpin, hard left!', 'Round the top of the forest, hard left!']),
    ('Potok V-2', 5610, ['Over the V-2 stream, back through the trees!', 'The little stream, and on through the forest!']),
    ('Zadnja lasnica', 7310, ['The last hairpin, a sharp right!', 'One more hairpin, then the finish!']),
]
EN_NAMES = {'Mazūranka': 'Mazūranka', 'Dvojni zavoj': 'The Double Bend', 'Lasnica v borih': 'Hairpin in the Pines', 'Bebrynė': 'Bebrynė',
            'Potok Vuolasta': 'The Vuolasta Stream', 'Severni zavoj': 'The Northern Hairpin', 'Potok V-2': 'The V-2 Stream', 'Zadnja lasnica': 'The Last Hairpin'}

DESC = ('Makadamske gozdne ceste severovzhodno od Elektrėnajev v Litvi: iz zaselka Mazūranka med bori, brezami in smrekami po ravnem '
        'morenskem svetu, skozi tri lasnice, mimo počivališča Bebrynė in čez potoka Vuolasta in V-2, po pesku in prahu do križišča v gozdu. '
        'Dirka s tekmeci, vožnja proti uri, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('The gravel forest roads north-east of Elektrėnai in Lithuania: from the hamlet of Mazūranka among the pines, birches and spruces '
           'across the flat moraine country, through three hairpins, past the picnic site at Bebrynė and over the Vuolasta and V-2 streams, '
           'on sand and dust to a junction deep in the forest. A race against rivals, a run against the clock, a duel in the traffic or a run '
           'from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [231, 243, 261], 'wet': {'cs': [251, 263, 283]}, 'winter': {'cs': [263, 276, 297], 'wet': {'cs': [287, 301, 324]}}}   # gold = the stock rally car on the autopilot x 1.01 (tests/elektrenai.test.js)

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'elektrenai'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Elektrėnai, Lithuania: the gravel forest roads of the Elektrėnai forest north-east of the town (docs/proge/elektrenai.md): from the hamlet
  // of Mazūranka north among the pines, birches and spruces, through three hairpins, past the picnic site Bebrynė and over the Vuolasta and V-2
  // streams: %(km)s km of racing on gravel. One card, four ways to drive it (def.modes). They drive on the right in Lithuania.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/elektrenai/config.json); metres, origin =
  // the first point of the road (the start line 120 m on), x east, z south. GENERATED by tools/elektrenai/build.py (edit the names, widths and
  // text there). Heights (EL_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height), smoothed; every 5 m from points[0],
  // decimetres above the sea. Widths: the real road in proportion, widened to race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const EL_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xd6dde0, sun: 0xfff0d6, sunI: 1.2, sky: 0x93b8de, gnd: 0x7d6c4a, hemiI: 0.64, tint: [1.0, 1.0, 0.97], sat: 1.04, sunOff: [-60, 70, 55], split: [[0.96, 1.0, 1.05], [1.04, 1.0, 0.95]] },   // Elektrėnai: a late-summer afternoon over the pine forest, the sun low in the south-west, a pale northern sky
    say: 'Elektrenai',
    zivali: { a: ['roe', 'moose', 'boar', 'fox'], t: ['huntStand', 'logPile', 'fallenTree'], open: true },   // (the forest's roe deer, elk, wild boar; hunting stands and log piles by the forest roads)
    id: 'elektrenai', name: 'Elektrėnai, Litva', theme: 'elektrenai', open: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    maxRivals: 60,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~125 m of gravel road past the line, two rows a side
    halfWidth: 4.5,
    desc: %(desc)s,
    en: { name: 'Elektrėnai, Lithuania', desc: %(desc_en)s, escTo: 'To the forest' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.55, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    elev: EL_H.map((h, i) => [i / (EL_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // the traffic of the forest road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck] (a timber lorry now and then), a cyclist every so many metres each way
    traffic: { mix: [0.6, 0.22, 0, 0.06, 0.12], bike: 5000 },
    police: { label: 'POLICIJA', band: '#1d4f9c', text: '#ffffff' }, escTo: 'V gozd',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, the pines and the gravel, and you start {grid}.", "Here we are in the forest by Elektrenai. Sand, dust and three hairpins, and you line up {grid}."],
      goPass: ["And away they go into the pines!", "And they're off! Gravel flying!", "The race is on! Into the forest!"],
      introPassTT: ["Welcome to {track}! Just you, the trees and the clock.", "Here we are at Mazuranka. {cps} checkpoints of gravel between you and the finish."],
      goPassTT: ["Green light! The clock is running!", "Go! Into the forest, flat out on the gravel!"],
      introTraffic: ["Welcome to {track}, and the forest road is open today! Just you and {rival}, first to the finish wins!", "Here we are in the forest. A duel with {rival} past the timber lorries. Keep right!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Lose them in the forest!", "Here we are at Mazuranka, and the lights are already flashing. Into the trees!"],
      escaped: ["You lost them in the forest! The police will have to wait for another day!", "Escaped! Gone into the pines!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} through the forest!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Out of the forest at the finish. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN, ensure_ascii=False), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'elektrenai.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-elektrenai.js (js/data/elektrenai.js: var EL_DATA) ----
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):
    g = J['grids'][name]; a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

def sample(g, a, X, Z, heights):
    """the grid's value at world points (bilinear for heights, nearest for classes)"""
    gx = (X - g['x0']) / g['cell'] - 0.5; gz = (Z - g['z0']) / g['cell'] - 0.5
    v = ndimage.map_coordinates(a.astype(np.float32), [gz, gx], order=1 if heights else 0, mode='nearest')
    return v / 10.0 - 100.0 if heights else v

def rle_lc(c):   # World's land-cover classes (0-3), run-length coded as World.nrPrep reads them
    flatc = c.ravel(); out = []; k = 0; n = len(flatc)
    while k < n:
        v = int(flatc[k]); m = k
        while m < n and flatc[m] == v: m += 1
        run = m - k; k = m
        if run <= 15: out.append(A64[v * 16 + run - 1])
        else:
            out.append(A64[v * 16 + 15]); r = run - 16
            while r >= 63: out.append(A64[63]); r -= 63
            out.append(A64[r])
    return ''.join(out)

def b64bytes(a): return base64.b64encode(np.asarray(a, np.uint8).tobytes()).decode()

HEAD = """/* Elektrėnai (theme 'elektrenai'): the scenery data for js/world-elektrenai.js (metres, origin = the first point of the road (120 m before
   the start line), x east, z south). GENERATED by tools/elektrenai/build.py world from tools/elektrenai/elektrenai.json (tools/proga-podatki.py;
   docs/proge/elektrenai.md). dem: the ground (Copernicus DEM GLO-30 less the tree crowns; 32 m cells, bytes: lo + v * step m above the sea,
   World.nrPrep's form: lo 80 m, 1 m steps); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open, 1 forest, 2 young
   forest and scrub (clearings), 3 settlement; ESA WorldCover, OSM, the canopy); far: the surface (200 m cells, +-12 km, bytes: 50 + 2 v m);
   bld: OSM buildings within 60 m [x, z, length, width, angle, height (0 unknown), kind]; water: streams and ditches within 100 m [name (geographic),
   culvert 0 / 1, s, d, [x, z, ...]] (s, d: where it passes nearest the road); lakes: ponds [x, z, ...]; side: the roads and tracks that meet the
   route [s, side (1 right, -1 left), angle (deg, + right), kind 0 track / 1 gravel road / 2 asphalt, [x, z, ...] the first 60 m]; places [label,
   x, z, s, d]; picnic: the picnic site Bebrynė [x, z, s, d] (OSM tourism=picnic_site); board: its information board [x, z]. Data: © OpenStreetMap
   contributors (ODbL 1.0: the derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V.
   2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA
   WorldCover 2021 (CC BY 4.0); Meta and World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and
   descriptive labels. */
var EL_DATA = """

def nearest(pts):
    """(s, d) of a polyline's nearest point to the centre line (d + right of the travel direction)"""
    best = None
    for k in range(0, len(pts), 2):
        p = np.array(pts[k:k + 2]); dd = np.hypot(LINE[:, 0] - p[0], LINE[:, 1] - p[1]); i = int(dd.argmin())
        if best is None or dd[i] < best[0]: best = (dd[i], i, p)
    dist, i, p = best; j = min(i + 1, NP - 1); a = LINE[max(i - 1, 0)]; b = LINE[j]; t = b - a; t = t / (np.hypot(*t) or 1)
    side = 1 if (t[0] * (p[1] - LINE[i, 1]) - t[1] * (p[0] - LINE[i, 0])) > 0 else -1   # x east, z south: (t x r) > 0 = right
    return round(i * STEP), round(float(dist) * side, 1)

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model resampled to 32 m cells, 1 m steps from 80 m (the moraine lies at 95-220 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 80.0, 1.0; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.2, b64=b64bytes(dem))
    # land cover: 16 m cells, World's classes 0 open, 1 forest, 2 young forest / clearing, 3 settlement; from ESA WorldCover, OSM's land use and the canopy
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | ((wc == 10) & (ch <= 5)) | ((wc == 30) & (ch > 1))] = 2   # young forest, clear-cuts grown back
            cls[((wc == 10) & (ch > 5)) | (ch > 8)] = 1
            cls[((wc == 50) | (lu == 1) | (lu == 2) | (lu == 14)) & (ch <= 6)] = 3
            cls[(wc == 80) | (lu == 13) | (lu == 12)] = 0
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (200 m cells, +-12 km), 2 m steps from 50 m (the forest tops to ~270 m)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=50, step=2, b64=b64bytes(np.clip(np.round((fh - 50) / 2), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    water = []
    for w in J['water']:
        s, d = nearest(w[3]); water.append([w[1], 1 if w[2] else 0, s, d, pl(w[3])])
    KIND_S = {'track': 0, 'path': 0, 'service': 1, 'unclassified': 1, 'tertiary': 2, 'secondary': 2, 'primary': 2}
    side = [[s[0], s[1], s[2], KIND_S.get(s[3], 0), pl(s[7])] for s in J['side'] if s[3] not in ('footway', 'path', 'cycleway')]
    # J['places'] holds the nearest point ON the road and OSM's distance d from it (+ right): the site itself stands d off the road there
    pic = next(p for p in J['places'] if p[0] == 'Bebrynė'); i = max(1, min(NP - 2, int(np.hypot(LINE[:, 0] - pic[1], LINE[:, 1] - pic[2]).argmin())))
    t = LINE[i + 1] - LINE[i - 1]; t = t / np.hypot(*t); px, pz = float(LINE[i, 0] - t[1] * pic[4]), float(LINE[i, 1] + t[0] * pic[4])   # (x east, z south: right = (-tz, tx))
    # the information board: OSM node 11818117912 (tourism=information, board_type=nature), 12 m north-west of the picnic site's node
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6]] for b in J['bld']],
        'water': water,
        'lakes': [pl(l[3]) for l in J['lakes']],
        'side': side,
        'places': J['places'],
        'picnic': [round(px, 1), round(pz, 1), pic[3], pic[4]],
        'board': [round(px - 10.6, 1), round(pz - 7.0, 1)],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'elektrenai.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))
    for w in water: print('  water', w[0], 'culvert' if w[1] else '', 's', w[2], 'd', w[3])

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
