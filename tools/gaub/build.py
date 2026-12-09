# Gaub, Namibia: the game's files from the track data (tools/gaub/gaub.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/gaub/build.py track   -> js/tracks/gaub.js (centre line, heights, widths, names)
#   python3 -I tools/gaub/build.py world   -> js/data/gaub.js (the scenery data for js/world-gaub.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/gaub.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'gaub.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h'])
# the line ends at the route's last OSM node, ~660 m on along the straight past the Tropic of Capricorn: cut it 150 m past the finish line
CUT = 8650.0
NP = min(len(LINE), int(round(CUT / STEP)) + 1); LINE = LINE[:NP]; H = H[:NP]; L = (NP - 1) * STEP

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 180.0          # the start line, metres along the road's line: on the plateau north of the gorge, 670 m past the small bridge over a stream (the 170 m behind it hold a grid of 22, tests/grid.test.js)
S1 = L - 150.0      # the finish line, on the long straight across the plateau south of the gorge 650 m past the Tropic of Capricorn, 150 m before the end of the line (the road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line
def s2d(s): return round(s - S0, 1)

# ---- half widths (metres after the start line): the graded gravel C14, ~7-8 m between its windrows; the bridge's deck a little narrower ----
BR = J['bridges'][0]   # the bridge over the dry Gaub (OSM: s 5171.1-5233.8 along the line)
WIDTHS = [  # [from, to, half width]
    (-S0, s2d(BR[0]) - 25, 4.0),
    (s2d(BR[0]) - 8, s2d(BR[1]) + 8, 3.7),
    (s2d(BR[1]) + 25, S1 - S0 + 150, 4.0),
]
def widths():
    K = []
    for a, b, hw in WIDTHS: K.append([round(a, 1), hw]); K.append([round(b, 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Severna planota', 10, ['Off across the gravel plain, the gorge is still a long way off!', 'Long fast bends on the plateau, enjoy them while they last!']),
    ('Rob soteske', s2d(3590), ['The edge of the gorge, and the drop is on the left!', 'Down the north wall now, the canyon on the left!']),
    ('Razgledišče', s2d(4154) - 40, ['The viewpoint on the left, no time to stop for the view!', 'Past the viewpoint, the whole gorge below you!']),
    ('Most čez Gaub', s2d(BR[0]) - 10, ['Over the bridge across the dry Gaub!', 'Down at the riverbed, over the bridge!']),
    ('Prelaz Gaub', s2d(5300), ['The Gaub Pass! Now the climb out of the gorge!', 'Up the south side of the pass, hard on the gas!']),
    ('Južna planota', s2d(6290), ['Out of the gorge and onto the plateau, flat out now!', 'Nothing but gravel and sky, and the Tropic ahead!']),
    ('Južni povratnik', s2d(7848) - 40, ['The Tropic of Capricorn! The long straight to the line!', 'Past the board on the Tropic, flat out to the finish!']),
]
EN_NAMES = {'Severna planota': 'Northern Plateau', 'Rob soteske': 'Edge of the Gorge', 'Razgledišče': 'Viewpoint', 'Most čez Gaub': 'Gaub Bridge',
            'Prelaz Gaub': 'Gaub Pass', 'Južna planota': 'Southern Plateau', 'Južni povratnik': 'Tropic of Capricorn'}

DESC = ('Makadamska cesta C14 v osrednji Namibiji čez celoten prelaz Gaub: v dolgih ovinkih čez kamnito planoto, po severni steni soteske reke Gaub navzdol, '
        'ob strmem bregu brez ograje, mimo razgledišča do mostu čez suho strugo, po južni strani prelaza spet na planoto in mimo table na južnem povratniku. '
        'Dirka s tekmeci, vožnja proti uri ali dvoboj v prometu.')
DESC_EN = ('The gravel C14 in central Namibia over the whole Gaub Pass: long bends across the stony plateau, down the north wall of the Gaub river gorge, '
           'along steep unfenced slopes, past the viewpoint to the bridge over the dry riverbed, up the south side of the pass to the plateau again and past the board on the Tropic of Capricorn. '
           'A race against rivals, a run against the clock or a duel in the traffic.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [201, 211, 227], 'wet': {'cs': [245, 258, 277]}, 'winter': {'cs': [409, 429, 462], 'wet': {'cs': [409, 429, 462]}}}
MAXRIV = 30   # tests/rivals-n.test.js: the 150 m of narrow gravel past the line hold 31, 30 with a margin

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = ['      %s,' % json.dumps({'n': lab, 'd': round(d), 'say': lines}, ensure_ascii=False) for lab, d, lines in NAMES]
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    bd = [round(s2d(BR[0]), 1), round(s2d(BR[1]), 1)]
    src = '''/* Track definition 'gaub'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Gaub, Namibia: the gravel C14 over the whole Gaub Pass (docs/proge/gaub.md): across the stony plateau north of the gorge, down its north wall
  // along steep unfenced slopes (in the game an invisible barrier keeps the cars on the road: falling over the edge is Killar's alone), past the
  // viewpoint, over the low bridge across the dry bed of the Gaub, past the pass, up the south side onto the plateau again and past the board
  // on the Tropic of Capricorn: %(km)s km of racing. One card, three ways to drive it (def.modes). They drive on the left in Namibia (def.leftHand).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/gaub/config.json); metres, origin = the
  // first point of the road (the start line 180 m on), x east, z south. GENERATED by tools/gaub/build.py (edit the names, widths and text there).
  // Heights (GAUB_H): Copernicus DEM GLO-30 less the canopy (Meta / WRI), smoothed; every 5 m from points[0], decimetres above the sea.
  // Widths: the graded road between its windrows, a little narrower on the bridge. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const GAUB_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xe8dcc6, sun: 0xfff1d6, sunI: 1.34, sky: 0x86b4e6, gnd: 0x9a7d5a, hemiI: 0.58, tint: [1.05, 1.0, 0.93], sat: 1.06, sunOff: [-60, 85, -45], split: [[0.96, 1.0, 1.06], [1.06, 1.0, 0.92]] },   // Gaub: a cloudless dry-season morning over the gravel, the sun high in the north
    say: 'Gaub',
    zivali: { a: ['baboon', 'dassie'], t: [], open: true },   // chacma baboons and rock hyraxes, the gorge's own (no farms: OSM has no buildings within 60 m)
    id: 'gaub', name: 'Gaub, Namibija', theme: 'gaub', open: true, leftHand: true, modes: ['race', 'tt', 'traffic'], laps: 1,
    halfWidth: 4.0,
    maxRivals: %(maxriv)s,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the road past the line holds no more parked cars
    desc: %(desc)s,
    en: { name: 'Gaub, Namibia', desc: %(desc_en)s },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.25, inner: 2.0, side: 2.2, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 12,
    surf: [[%(b0)s, %(b1)s, 'asphalt']],   // the bridge's concrete deck (OSM: surface asphalt), the rest of the road graded gravel
    bridges: [[%(b0)s, %(b1)s]], narrow: [[%(b0)s, %(b1)s]],   // (narrow: the barriers at the bridge's low kerbs, core.js)
    // the dust off the dry gravel (Render): an ochre-grey cloud, the colour of the gorge's schist and sand
    dust: { rate: 1.3, life: 2.1, size: 1.35, s0: 2.4, rise: 1.2, alpha: 0.9, drag: 0.55, col: [0.78, 0.68, 0.55] },
    rainP: 0.04,   // the Namib's edge: rain on a race here is rare
    elev: GAUB_H.map((h, i) => [i / (GAUB_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel): the share of each kind of vehicle [car, van, bus, motorbike, truck], a cyclist every so many metres each way
    traffic: { mix: [0.42, 0.34, 0.06, 0.06, 0.12], bike: 0 },   // (tourists' 4x4s and pickups, a few lorries; no cyclists in the gorge)
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, the gravel, the gorge and not a tree for shade, and you start {grid}.", "Here we are on the plateau above the Gaub. Down into the gorge and up the other side, and you line up {grid}."],
      goPass: ["And away they go towards the gorge!", "And they're off! The dust is flying already!", "The race is on! Next stop, the bridge over the Gaub!"],
      introPassTT: ["Welcome to {track}! Just you, the gravel and the clock.", "Here we are above the gorge. {cps} checkpoints between you and the southern plateau."],
      goPassTT: ["Green light! The clock is running!", "Go! Down into the gorge and out the other side!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to the southern plateau wins!", "Here we are on the C14. A duel with {rival} through the traffic. Keep left!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} through the gorge!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line on the plateau. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts, maxriv=MAXRIV, b0=bd[0], b1=bd[1])
    path = os.path.join(ROOT, 'js', 'tracks', 'gaub.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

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

HEAD = """/* Gaub (theme 'gaub'): the scenery data for js/world-gaub.js (metres, origin = the first point of the road (180 m before the start line),
   x east, z south). GENERATED by tools/gaub/build.py world from tools/gaub/gaub.json (tools/proga-podatki.py; docs/proge/gaub.md).
   dem: the ground (Copernicus DEM GLO-30 less the canopy; 24 m cells, bytes: lo + v * step m above the sea, World.nrPrep's form: lo 700 m,
   0.8 m steps); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 bare rock and gravel, 1 the sandy bed of the
   Gaub and its side streams, 2 low shrubs and grass tufts, 3 trees (acacias by the riverbed); ESA WorldCover, the canopy, OSM's waterways);
   far: the surface (200 m cells, +-12 km, bytes: 600 + 4 v m); water [kind 0 river, 1 stream, [x, z, ...]] (dry beds: OSM's waterways);
   side [s, side, [x, z, ...]] (the tracks off the road: OSM highway=track); marks [label, kind, s, d, outline]; bridges [s0, s1];
   pois [kind, s, x, z]: OSM's points by the road (0 the viewpoint, 1 a parking area, 2 a picnic table, 3 the pass, 4 the board on the Tropic of Capricorn). Data: © OpenStreetMap
   contributors (ODbL 1.0: the derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V.
   2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA
   WorldCover 2021 (CC BY 4.0); Meta and World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and
   descriptive labels. */
var GAUB_DATA = """

# OSM's points by the road (node ids: the viewpoint 3955850938, the parking areas 5456832985 and 542721980, the picnic table 12895210638,
# the locality 'Gaub Pass' 9962195957, the information board 'Tropic of Capricorn' 974106491): [kind, s along the line, x, z]
POIS = [[0, 4154, -884.5, 3182.8], [1, 5064, -1647.3, 3519.0], [1, 5144, -1718.8, 3569.4], [2, 5144, -1714.2, 3568.8], [3, 5234, -1731.2, 3655.8],
        [4, 7848, -586.3, 5598.1]]

def seg_dist(X, Z, pts):
    """the distance from each point (X, Z) to a polyline [x, z, ...]"""
    p = np.asarray(pts, np.float64).reshape(-1, 2); d = np.full(X.shape, 1e9)
    for (ax, az), (bx, bz) in zip(p[:-1], p[1:]):
        vx, vz = bx - ax, bz - az; l2 = max(vx * vx + vz * vz, 1e-9)
        t = np.clip(((X - ax) * vx + (Z - az) * vz) / l2, 0, 1)
        d = np.minimum(d, np.hypot(X - ax - t * vx, Z - az - t * vz))
    return d

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 24) * 24; z0 = math.floor((P[:, 1].min() - M) / 24) * 24
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 24 m cells, 0.8 m steps from 700 m (the gorge's floor ~720 m, the plateaus ~815-850 m, the hills ~900 m)
    gd, ad = grid('dem'); c = 24; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 700.0, 0.8; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.35, b64=b64bytes(dem))
    # land cover: 16 m cells; 0 bare (WorldCover 60 and the rest), 1 the dry beds (within 22 m of the Gaub's line, 9 m of a stream's),
    # 2 shrubs and grass (WorldCover 20, 30), 3 trees (WorldCover 10 or a canopy over 3 m: the acacias along the beds)
    g1, a1 = grid('lc'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); ch = sample(g3, a3, X, Z, False)
            bed = np.zeros(wc.shape, bool)
            for w in J['water']: bed |= seg_dist(X, Z, w[3]) < (22 if w[0] == 'river' else 9)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | (wc == 30)] = 2
            cls[bed] = 1
            cls[(wc == 10) | (ch > 3)] = 3
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (100 m cells, +-12 km), 4 m steps from 600 m (the land falls west to the Namib, the Khomas hills rise east)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=600, step=4, b64=b64bytes(np.clip(np.round((fh - 600) / 4), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'water': [[0 if w[0] == 'river' else 1, pl(w[3])] for w in J['water']],
        'side': [[e[0], e[1], pl(e[7])] for e in J['side'][:2]],   # (the third is the second's other end: the loop by the parking area)
        'marks': [[m[0], m[2], m[3], m[4], pl(m[5])] for m in J['landmarks']],
        'bridges': [[round(a_, 1), round(b_, 1)] for a_, b_ in J['bridges']],
        'pois': POIS,
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'gaub.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
