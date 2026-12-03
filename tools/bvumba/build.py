# Bvumba, Zimbabve: the game's files from the track data (tools/bvumba/bvumba.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/bvumba/build.py track   -> js/tracks/bvumba.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/bvumba/build.py world   -> js/data/bvumba.js (the scenery data for js/world-bvumba.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/bvumba.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'bvumba.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 120.0          # the start line, metres along the road's line (the grid lines up behind it), in the forest east of the Laurenceville turn
S1 = L - 150.0      # the finish line on the ridge (the road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real track in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (-S0, S1 - S0, 4.5),   # one narrow asphalt road all the way (OSM Bvumba Road, ~6 m of tar through the forest), widened to race width
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Gozd Bvumba', 60, ['Into the Bvumba forest, the trees close overhead!', 'Tall trees on both sides, the road climbs into the mist!']),
    ('Vzpon', 880, ['The long climb starts here, up through the forest!', 'Climbing now, the tar wet under the trees!']),
    ('Dolgi levi', 2360, ['A long left around the shoulder of the hill!', 'Hold it through the long left!']),
    ('Stranska cesta', 2840, ['A side road on the left, keep to your lane!', 'Past the side road, still climbing!']),
    ('Zavoji v gozdu', 3015, ['Right, right and right again through the trees!', 'Three right-handers in a row in the forest!']),
    ('Ostri ovinek', 3685, ['The tightest bend of the road, brake hard!', 'Hard on the brakes for the sharp bend!']),
    ('Sleme', 4380, ['Up on the ridge now, the border range ahead!', 'Over the top, along the ridge now!']),
    ('Dvojni desni', 4930, ['Two right-handers close together, stay tight!', 'Right and right again along the ridge!']),
    ('Zadnji levi', 5960, ['The last left on the ridge, the finish is close!', 'One more left and then the finish!']),
]
EN_NAMES = {'Gozd Bvumba': 'Bvumba Forest', 'Vzpon': 'The Climb', 'Dolgi levi': 'The Long Left', 'Stranska cesta': 'The Side Road',
            'Zavoji v gozdu': 'Forest Bends', 'Ostri ovinek': 'The Sharp Bend', 'Sleme': 'The Ridge',
            'Dvojni desni': 'Double Right', 'Zadnji levi': 'Last Left'}

DESC = ('Ozka asfaltna cesta skozi gozdnato gorovje Bvumba jugovzhodno od Mutareja na vzhodu Zimbabveja: od odcepa v gozdu navzgor po pobočju, '
        'skozi dolgi levi, tri desne zavoje in ostri ovinek na sleme in po njem do mejnega gorovja. Dirka s tekmeci, vožnja na čas, dvoboj v prometu '
        'ali beg pred policijo.')
DESC_EN = ('A narrow tarred road through the forested Bvumba mountains south-east of Mutare in eastern Zimbabwe: up the hillside from the turn in '
           'the forest, through the long left, three right-handers and the sharp bend up to the ridge and along it into the border range. A race against rivals, '
           'a run against the clock, a duel in the traffic or a run from the police.')

MEDALS = {'cs': [184, 194, 208], 'wet': {'cs': [231, 242, 260]}}   # the stock rally car on the autopilot 182.6 s x 1.01, 1.06, 1.14; wet x 1.25 (as Gako)

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'bvumba'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Bvumba, Zimbabve: the tarred Bvumba Road through the forested Bvumba mountains south-east of Mutare, Zimbabwe (docs/proge/bvumba.md):
  // eastbound and uphill from the turn in the forest to the ridge and along it into the border range, one run.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/bvumba/config.json); metres, origin = the
  // first point of the road (the start line 120 m on), x east, z south. GENERATED by tools/bvumba/build.py (edit the names, widths and text there).
  // Heights (LU_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height), smoothed; every 5 m from points[0], decimetres above
  // the sea. Widths: the real track in proportion, widened to race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xc9d2cc, fogK: 1.5, sun: 0xfff0dc, sunI: 1.12, sky: 0xa9c3d8, gnd: 0x4f5a34, hemiI: 0.64, tint: [1.0, 1.01, 0.98], sat: 1.04, sunOff: [50, 80, 40], split: [[0.96, 1.0, 1.04], [1.04, 1.0, 0.96]] },   // Bvumba: a misty morning in the montane forest, a soft light through the haze
    say: 'Bvumba',
    zivali: { a: ['baboon', 'cowB', 'hen'], t: ['logPile'], open: true },   // baboons in the forest, the cattle and the hens of the smallholdings below the ridge
    id: 'bvumba', name: 'Bvumba, Zimbabve', theme: 'bvumba', open: true, leftHand: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    halfWidth: 4.5,
    maxRivals: 60,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~150 m of road past the line, two rows a side
    desc: %(desc)s,
    en: { name: 'Bvumba, Zimbabwe', desc: %(desc_en)s, escTo: 'To the ridge' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    runoff: 0.4, inner: 2.6, side: 3.0, noCurbs: true, noGravel: true, offSurface: 'grass', gradeForce: true, elevSmooth: 20,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck], a cyclist every so many metres each way (a quiet forest road, cars and pick-ups; the traffic keeps left, def.leftHand)
    traffic: { mix: [0.5, 0.3, 0.05, 0.1, 0.05], bike: 3000 },
    police: { label: 'POLICE', band: '#1d4f91', text: '#ffffff' }, escTo: 'Na sleme',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, the forest and a climb to the ridge, and you start {grid}.", "Here we are in the Bvumba forest. Up the hill to the ridge, and you line up {grid}."],
      goPass: ["And away they go into the forest!", "And they're off! Up the hill!", "The race is on! Next stop, the ridge!"],
      introPassTT: ["Welcome to {track}! Just you, the forest and the clock.", "Here we are in the forest. {cps} checkpoints between you and the ridge."],
      goPassTT: ["Green light! The clock is running!", "Go! Up through the trees!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to the ridge wins!", "Here we are in the forest. A duel with {rival}, mind the oncoming cars. Keep left!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get to the ridge without getting caught!", "Here we are in the forest, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it to the ridge! The police will have to wait for another day!", "Escaped! Up the hill and away!"],
      summitRecord: ["On the ridge! A new personal best, {time}!", "Record run! {time} from the forest to the top!"],
      summitEven: ["On the ridge in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["On the ridge in {time}, {delta} seconds off your best.", "Across the line at the top. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'bvumba.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-bvumba.js (js/data/bvumba.js: var BV_DATA) ----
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

HEAD = """/* Bvumba (theme 'bvumba'): the scenery data for js/world-bvumba.js (metres, origin = the first point of the road (120 m before the start
   line), x east, z south). GENERATED by tools/bvumba/build.py world from tools/bvumba/bvumba.json (tools/proga-podatki.py; docs/proge/bvumba.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form: lo 1150 m, 3 m steps); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open (the clearings), 1 trees, 2 scrub,
   3 settlement; ESA WorldCover, OSM, the canopy); far: the surface (200 m cells, +-12 km, bytes: 600 + 6 v m); bld: OSM buildings within 60 m
   [x, z, length, width, angle, height (0 unknown), kind: 0 house] (none here); lakes [] and power [] (none by this road); paths [kind 0 road / 1 track / 2 footpath, [x, z, ...]]: the roads and paths that meet the route and run beside it (OSM);
   trees [x, z, height m, ...] (the canopy map's crowns of 3 m and more); onRoad []. Data: © OpenStreetMap contributors (ODbL 1.0: the derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using
   Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union
   and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and World Resources Institute, High Resolution Canopy Height Maps
   (CC BY 4.0). Only geographic and descriptive labels. */
var BV_DATA = """


def paths():
    """the roads and paths that meet the route or run near it: [kind 0 road / 1 track / 2 footpath, [x, z, ...]] (OSM)"""
    K = {'unclassified': 0, 'residential': 0, 'track': 1, 'footway': 2, 'path': 2}
    out = []; seen = set()
    for r in J['roads']:
        k = K.get(r[0], 2); pts = [round(v, 1) for v in r[8]]; key = tuple(pts[:4])
        if key in seen: continue
        seen.add(key); out.append([k, pts])
    for e in J['side']:
        pts = [round(v, 1) for v in e[7]]; key = tuple(pts[:4])
        if key in seen or len(pts) < 4: continue
        seen.add(key); out.append([K.get(e[3], 2), pts])
    return out

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model resampled to 32 m cells, 3 m steps from 1150 m (the valleys ~1170 m, the peaks up to ~1860 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 1150.0, 3.0; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.25, b64=b64bytes(dem))
    # land cover: 16 m cells, World's classes 0 open (here the clearings: WorldCover grass and crops), 1 trees, 2 scrub, 3 settlement
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | (lu == 8) | ((wc == 30) & (ch > 2))] = 2
            cls[(wc == 10) | (lu == 9) | (ch > 5)] = 1
            cls[((wc == 50) | (lu == 1) | (lu == 2) | (lu == 14)) & (ch <= 6)] = 3
            cls[(wc == 80) | (lu == 13) | (lu == 12)] = 0
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (100 m cells, +-12 km), 6 m steps from 600 m (the lowlands to the east ~700 m, the peaks to ~1900 m)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))   # (200 m cells: the hills' tops kept)
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=600, step=6, b64=b64bytes(np.clip(np.round((fh - 600) / 6), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    # the trees the canopy map shows (10 m cells with crowns of 3 m or more, within 70 m of the road): [x, z, height m]
    ch = a3; zz, xx = np.nonzero(ch >= 3); TR = []
    for i, j in zip(zz, xx):
        x = g3['x0'] + (j + 0.5) * g3['cell']; z = g3['z0'] + (i + 0.5) * g3['cell']
        d = np.hypot(*(P - [x, z]).T).min()
        if 8 < d <= 70: TR += [round(x, 1), round(z, 1), int(ch[i, j])]   # (the world draws them within 60 m of the road)
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6]] for b in J['bld']],
        'lakes': [], 'power': [],
        'paths': paths(), 'trees': TR,
        'onRoad': [],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'bvumba.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
