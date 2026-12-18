# Piggs Peak, Esvatini: the game's files from the track data (tools/piggspeak/piggspeak.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/piggspeak/build.py track   -> js/tracks/piggspeak.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/piggspeak/build.py world   -> js/data/piggspeak.js (the scenery data for js/world-piggspeak.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/piggspeak.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'piggspeak.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 150.0          # the start line, metres along the road's line (the grid lines up behind it, on the MR20 ~700 m east of Bulembu)
S1 = 6150.0         # the finish line, 6 km on, on the climb toward Piggs Peak between two bends (the ~440 m of road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real road in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (-S0, S1 - S0 - 1, 4.5),   # the MR20: one two-lane gravel road all the way (~7 m between the banks), widened to race width
    (S1 - S0 - 1, L - S0, 4.5),
]
BRIDGE = J['bridges'][0]   # the bridge over the Nkhomazana (along the line): the gravel road on a narrow concrete deck, its parapets
def widths():
    a, b = BRIDGE[0] - S0, BRIDGE[1] - S0   # the bridge's deck a little narrower than the road (its parapets ~0.5 m inside the road's edge)
    return [[-S0, 4.5], [round(a - 25, 1), 4.5], [round(a - 4, 1), 4.0], [round(b + 4, 1), 4.0], [round(b + 25, 1), 4.5], [round(L - S0, 1), 4.5]]

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, firms or plantations) ----
NAMES = [
    ('Bulembu', 30, ['Out of Bulembu and onto the gravel!', 'The red gravel of the MR20, down from Bulembu!']),
    ('Spust skozi borovce', 380, ['Down through the pines, mind the loose stuff!', 'Into the plantation, the pines left and right!']),
    ('Opekarna', 1880, ['Past the brickyard, the red bricks drying by the road!', 'The brickyard on the right, keep it tidy!']),
    ('Nasad evkaliptov', 1960, ['The tall eucalyptus on the left!', 'Under the eucalyptus, the smell of it!']),
    ('Zaselek', 2060, ['Through the hamlet, slow, slow!', 'The houses of the hamlet, watch for the cattle!']),
    ('Most čez Nkhomazano', 2395, ['Over the Nkho-ma-zah-na bridge, the bottom of the valley!', 'Across the bridge, and now it climbs!']),
    ('Vzpon', 2800, ['Up the other side, twelve per cent!', 'Climbing out of the valley, bend after bend!']),
    ('Skoraj lasnica', 5200, ['The tightest bend of the road, nearly a hairpin!', 'Round the near-hairpin, hard on the brakes!']),
    ('Proti Piggs Peaku', 5500, ['On toward Piggs Peak, the top of the climb!', 'Over the ridge, the last bends to the finish!']),
]
EN_NAMES = {'Bulembu': 'Bulembu', 'Spust skozi borovce': 'Down Through the Pines', 'Opekarna': 'The Brickyard', 'Nasad evkaliptov': 'Eucalyptus Plantation',
            'Zaselek': 'The Hamlet', 'Most čez Nkhomazano': 'Nkhomazana Bridge', 'Vzpon': 'The Climb', 'Skoraj lasnica': 'The Near-Hairpin', 'Proti Piggs Peaku': 'Toward Piggs Peak'}

DESC = ('Makadamska cesta MR20 na severozahodu Esvatinija med Bulembujem in Piggs Peakom: 6 km rdečega gramoza s 1.226 m po spustu skozi borove '
        'in evkaliptove nasade, mimo opekarne in zaselka do mostu čez potok Nkhomazana na 1.004 m, nato z naklonom do 12 % po ovinkih in skoraj-lasnici '
        'na 1.260 m proti Piggs Peaku. Vozi se po levi. Dirka s tekmeci, vožnja proti uri, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('The gravel MR20 in the north-west of Eswatini between Bulembu and Piggs Peak: 6 km of red gravel from 1,226 m down through the pine and '
           'eucalyptus plantations, past a brickyard and a hamlet to the bridge over the Nkhomazana stream at 1,004 m, then up grades of 12 % through '
           'the bends and a near-hairpin to 1,260 m toward Piggs Peak. They keep left. A race against rivals, a run against the clock, a duel in the '
           'traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (measured as tools/nova-proga.mjs --medalje does)
MEDALS = {'cs': [194, 203, 219], 'wet': {'cs': [242, 254, 273]}, 'winter': {'cs': [404, 424, 456], 'wet': {'cs': [407, 427, 459]}}}   # (measured: the stock rally car on the autopilot x 1.01, 1.06, 1.14; tools/nova-proga.mjs --medalje)
def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'piggspeak'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Piggs Peak, Eswatini: the gravel MR20 between Bulembu and Piggs Peak (docs/proge/piggspeak.md): from ~700 m east of Bulembu down through the
  // pine and eucalyptus plantations, past a brickyard and a hamlet to the bridge over the Nkhomazana stream (the valley's bottom), then up the
  // bends and a near-hairpin toward Piggs Peak: %(km)s km of racing on red laterite gravel (def.roadSurface 'makadam'). One card, four ways to
  // drive it (def.modes). They drive on the left in Eswatini (def.leftHand).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/piggspeak/config.json); metres, origin = the
  // first point of the road (the start line 150 m on), x east, z south. GENERATED by tools/piggspeak/build.py (edit the names, widths and text there).
  // Heights (LU_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height), smoothed; every 5 m from points[0], decimetres above
  // the sea. Widths: the real road in proportion, widened to race width, a little narrower on the bridge. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xd3d9d6, sun: 0xfff0d6, sunI: 1.22, sky: 0x9fc0e0, gnd: 0x7a4a30, hemiI: 0.62, tint: [1.03, 1.0, 0.96], sat: 1.08, sunOff: [60, 84, -52], split: [[0.96, 1.0, 1.05], [1.05, 1.0, 0.95]] },   // Piggs Peak: a clear winter (dry-season) morning in the highveld, a light haze in the valleys, the sun in the north (the southern hemisphere)
    say: 'Piggs Peak',
    zivali: { a: ['cowK', 'baboon'], t: [], open: true },   // (the cattle on the road's verges, the baboons in the plantations: the open sources' road)
    id: 'piggspeak', name: 'Piggs Peak, Esvatini', theme: 'piggspeak', open: true, leftHand: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    halfWidth: 4.5,
    desc: %(desc)s,
    en: { name: 'Piggs Peak, Eswatini', desc: %(desc_en)s, escTo: 'To Piggs Peak' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.5, inner: 2.6, side: 2.8, gradeForce: true, elevSmooth: 8,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    bridges: %(bridges)s,   // (the bridge over the Nkhomazana: metres after the start line; World draws its deck and parapets)
    // the dust off the dry laterite gravel (Render): a red-brown cloud, the colour of the road
    dust: { rate: 1.3, life: 2.0, size: 1.3, s0: 2.2, rise: 1.4, alpha: 1.0, drag: 0.6, col: [0.72, 0.48, 0.34] },
    // rain (a choice on the track menu): the red mud's puddles in the dips and the ruts (the open sources: after rain often only for four-wheel drives)
    rain: { seed: 53, puddles: 30 },
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck]:
    // pick-ups and cars, the minibuses between the towns, the plantations' timber lorries; a cyclist now and then
    traffic: { mix: [0.42, 0.24, 0.14, 0.04, 0.16], bike: 4500 },
    // the police of the run (their patrol cars: the label on the band along both sides, its colour, the body's): generic, no agency's name or badge
    police: { label: 'POLICE', band: '#1d3f8f', text: '#ffffff' }, escTo: 'Do Piggs Peaka',   // (and the results of an escape: 'Do Piggs Peaka v ...')
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines; spoken in English: Nkho-ma-zah-na })
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, six kilometres of red gravel through the plantations, and you start {grid}.", "Here we are on the MR20 above Bulembu. Down to the bridge and up the other side, and you line up {grid}."],
      goPass: ["And away they go, into the dust!", "And they're off! Down through the pines!", "The race is on! Next stop, the bridge!"],
      introPassTT: ["Welcome to {track}! Just you, the gravel and the clock.", "Here we are above Bulembu. {cps} checkpoints between you and Piggs Peak."],
      goPassTT: ["Green light! The clock is running!", "Go! Down to the bridge and up the other side!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to Piggs Peak wins!", "Here we are on the MR20. A duel with {rival} through the traffic. Keep left!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get to Piggs Peak without getting caught!", "Here we are on the gravel, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it to Piggs Peak! The police will have to wait for another day!", "Escaped! Through the plantations and away!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} over the Nkho-ma-zah-na!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line toward Piggs Peak. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), bridges=json.dumps([[round(BRIDGE[0] - S0, 1), round(BRIDGE[1] - S0, 1)]]), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'piggspeak.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-piggspeak.js (js/data/piggspeak.js: var PP_DATA) ----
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

HEAD = """/* Piggs Peak (theme 'piggspeak'): the scenery data for js/world-piggspeak.js (metres, origin = the first point of the road (150 m before
   the start line), x east, z south). GENERATED by tools/piggspeak/build.py world from tools/piggspeak/piggspeak.json (tools/proga-podatki.py; docs/proge/piggspeak.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form: lo 900 m, 4 m steps); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open, 1 forest, 2 scrub, 3 settlement; ESA WorldCover, OSM,
   the canopy); far: the surface (200 m cells, +-12 km, bytes: 500 + 4 v m); bld: OSM buildings within 60 m [x, z, length, width, angle, height
   (0 unknown), kind: 0 house, 1 church, 2 tower, 3 castle, 4 shed, 5 commercial, 6 public, 7 greenhouse, 8 ruin, 9 flats]; walls [0 wall,
   1 retaining, 2 hedge, 3 fence, 4 guard rail, [x, z, ...]]; coast (the land on the left of each line); cliffs (the lower side on the right);
   rail [bridge, tunnel, [x, z, ...]]; marks [label, kind, s, d, outline]; trees [x, z, kind]; bridges [s0, s1] (the road on a bridge);
   onRoad [s, kind, x]: OSM's nodes on the lap's own ways (kind 0 a marked pedestrian crossing, x 1 on a primary or secondary road; 1 a stop
   sign, 2 a give-way sign, x the lane the line lies across: 1 the lap's own, -1 the oncoming one). Data: © OpenStreetMap contributors (ODbL 1.0: the
   derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence
   and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and
   World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and descriptive labels. */
var PP_DATA = """

def on_road():
    """the markings across the road, from OSM's nodes on the lap's own ways (J['onRoad']): [s, kind, x]. kind 0: a marked pedestrian crossing
    (crossing = zebra / uncontrolled; one of unknown marking is left out), x 1 on a primary or secondary road (its stripes longer); kind 1 a
    stop sign, 2 a give-way sign: x the lane the line lies across, 1 the lap's own, -1 the oncoming one (OSM has the sign's place, not its
    direction: the junction it stands at is taken to be the nearer end of the route's way there). Speed bumps are not drawn"""
    ends = sorted(set([round(w[0]) for w in J['ways']] + [round(w[1]) for w in J['ways']])); out = []
    for s, kind, det in J['onRoad']:
        if kind == 'crossing' and det in ('zebra', 'uncontrolled'):
            hw = next((w[3] for w in J['ways'] if w[0] <= s <= w[1]), ''); out.append([s, 0, 1 if hw in ('primary', 'secondary', 'trunk') else 0])
        elif kind in ('stop', 'give_way'):
            ahead = min([e - s for e in ends if e >= s] or [1e9]); behind = min([s - e for e in ends if e < s] or [1e9])
            out.append([s, 1 if kind == 'stop' else 2, 1 if ahead <= behind else -1])
    return out

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 32 m cells, 4 m steps from 900 m (the valley of the Nkhomazana ~950 m, the ridges to ~1860 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 900.0, 4.0; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.25, b64=b64bytes(dem))
    # land cover: 16 m cells, World's classes 0 open, 1 forest, 2 scrub (macchia), 3 settlement; from ESA WorldCover, OSM's land use and the canopy
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | (lu == 8) | ((wc == 30) & (ch > 1))] = 2
            cls[(wc == 10) | (lu == 9) | (ch > 4)] = 1
            cls[((wc == 50) | (lu == 1) | (lu == 2) | (lu == 14)) & (ch <= 6)] = 3
            cls[(wc == 80) | (lu == 13) | (lu == 12)] = 0
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (100 m cells, +-12 km), 6 m steps from 500 m (the lowveld ~560 m, the mountains to ~1880 m)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))   # (200 m cells: the hills' tops kept)
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=500, step=6, b64=b64bytes(np.clip(np.round((fh - 500) / 6), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    KIND_W = {'wall': 0, 'city_wall': 0, 'retaining_wall': 1, 'hedge': 2, 'fence': 3, 'railing': 3, 'handrail': 3, 'guard_rail': 4, 'jersey_barrier': 4}
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6]] for b in J['bld']],
        'walls': [[KIND_W.get(w[0], 3), pl(w[3])] for w in J['walls']],
        'coast': [pl(c_) for c_ in J['coast']],
        'cliffs': [pl(c_) for c_ in J['cliffs']],
        'rail': [[e[1], e[2], pl(e[3])] for e in J['rail'] if e[0] == 'rail'],
        'marks': [[m[0], m[2], m[3], m[4], pl(m[5])] for m in J['landmarks']],
        'trees': [[t[0], t[1], t[2]] for t in J['trees']],
        'bridges': [[round(a_, 1), round(b_, 1)] for a_, b_ in J['bridges']],
        'onRoad': on_road(),
        'water': [pl(e[3]) for e in J['water']],
        'side': [[e[0], e[1], e[2], e[3], pl(e[7])] for e in J['side']],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'piggspeak.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
