# Gako, Ruanda: the game's files from the track data (tools/gako/gako.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/gako/build.py track   -> js/tracks/gako.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/gako/build.py world   -> js/data/gako.js (the scenery data for js/world-gako.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/gako.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'gako.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 120.0          # the start line, metres along the road's line (the grid lines up behind it), in the valley by the lake
S1 = L - 150.0      # the finish line by the lake's northern bay (the user's choice A, 3. 12. 2026: 5-10 km, on from the ridge to the bay; the road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real track in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (-S0, S1 - S0, 4.5),   # one murram track all the way (OSM highway=track, ~5 m of red earth between the fields), widened to race width
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Ob jezeru Rumira', 60, ['Along Lake Rumira on the red earth!', 'The lake on the right, the fields all round!']),
    ('Pod daljnovodom', 1020, ['Under the power line, past the homesteads!', 'The pylon on the right, the wires overhead!']),
    ('Breg jezera', 1500, ['Right down by the water now!', 'The lake just past the fields on the right!']),
    ('Ostri levi', 2150, ['Hard left, the tightest bend of the road!', 'Brake for the sharp left and up the hill!']),
    ('Vzpon', 2400, ['Up the climb away from the lake!', 'Climbing now, the red dust behind!']),
    ('Esa na slemenu', 3220, ['Right then left, the S on the ridge!', 'Through the esses near the top!']),
    ('Razgled na Rumiro', 3500, ['The lake down below on the left!', 'Nearly at the top, the whole lake behind you!']),
    ('Desni na slemenu', 3820, ['Hard right on the top of the ridge!', 'Brake for the right at the junction on the ridge!']),
    ('Spust z grebena', 4300, ['Down off the ridge to the north!', 'Over the top and down the other side!']),
    ('Spet pod daljnovodom', 5760, ['Under the power line again!', 'The wires overhead once more!']),
    ('Levi na križišču', 6060, ['Sharp left at the junction!', 'Hard on the brakes, left at the crossroads!']),
    ('Spust k zalivu', 7150, ['Down to the lake again!', 'The bay below, flat out down the hill!']),
    ('Severni zaliv', 7420, ['The northern bay of Rumira, the line is near!', 'The water ahead, nearly home!']),
]
EN_NAMES = {'Ob jezeru Rumira': 'By Lake Rumira', 'Pod daljnovodom': 'Under the Power Line', 'Breg jezera': 'The Lake Shore', 'Ostri levi': 'The Sharp Left',
            'Vzpon': 'The Climb', 'Esa na slemenu': 'Esses on the Ridge', 'Razgled na Rumiro': 'View of Rumira', 'Desni na slemenu': 'Right on the Ridge',
            'Spust z grebena': 'Down off the Ridge', 'Spet pod daljnovodom': 'Under the Line Again', 'Levi na križišču': 'Left at the Junction',
            'Spust k zalivu': 'Down to the Bay', 'Severni zaliv': 'The Northern Bay'}

DESC = ('Makadam iz rdeče zemlje v Bugeseri na jugovzhodu Ruande: iz doline ob jezeru Rumira med njivami in nasadi banan, mimo domačij in pod '
        'daljnovodom, ob bregu jezera, skozi ostri levi ovinek in po vzponu na sleme nad jezerom, nato po makadamu čez greben, še dvakrat pod daljnovodom, '
        'in navzdol do severnega zaliva jezera. '
        'Dirka s tekmeci, vožnja proti uri, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('Red-earth gravel in Bugesera in the south-east of Rwanda: out of the valley by Lake Rumira between the fields and the banana groves, '
           'past the homesteads and under the power line, along the lake shore, through the sharp left and up the climb to the ridge above '
           'the lake, then on over the ridge, twice more under the power line, and down to the northern bay of the lake. A race against rivals, a run against the clock, a duel in the traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [216, 227, 244], 'wet': {'cs': [266, 279, 301]}, 'winter': {'cs': [444, 466, 501], 'wet': {'cs': [444, 466, 501]}}}   # (measured: the stock rally car on the autopilot x 1.01, 1.06, 1.14; as tools/nova-proga.mjs --medalje)

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'gako'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Gako, Ruanda: a red-earth track in Bugesera, Rwanda (docs/proge/gako.md): out of the valley west of Lake Rumira between the fields, past
  // two homesteads and under the 110 kV line, along the shore, through the sharp left and up the climb to the ridge north of the lake, then over
  // the ridge, twice more under the line, and down to the lake's northern bay:
  // %(km)s km of racing on gravel (def.roadSurface 'makadam'). One card, four ways to drive it (def.modes). They drive on the right in Rwanda.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/gako/config.json); metres, origin = the
  // first point of the road (the start line 120 m on), x east, z south. GENERATED by tools/gako/build.py (edit the names, widths and text there).
  // Heights (LU_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height), smoothed; every 5 m from points[0], decimetres above
  // the sea. Widths: the real track in proportion, widened to race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xd8dcd4, sun: 0xfff2dc, sunI: 1.22, sky: 0x93bde2, gnd: 0x9a5c3c, hemiI: 0.62, tint: [1.03, 1.0, 0.96], sat: 1.12, sunOff: [40, 85, 35], split: [[0.97, 1.0, 1.04], [1.05, 1.0, 0.95]] },   // Gako: a bright dry-season day on the equator, the sun nearly overhead, a light haze over the lake
    say: 'Gako',
    zivali: { a: ['cowB', 'goatW', 'egret', 'hen'], t: [], open: true },   // the long-horned brown cattle and goats of the farms, egrets by the lake, the homesteads' hens
    id: 'gako', name: 'Gako, Ruanda', theme: 'gako', open: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    halfWidth: 4.5,
    maxRivals: 60,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~150 m of road past the line, two rows a side
    desc: %(desc)s,
    en: { name: 'Gako, Rwanda', desc: %(desc_en)s, escTo: 'To the bay' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.4, inner: 2.6, side: 3.0, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck], a cyclist every so many metres each way (many bicycles and motorbikes on Rwanda's rural roads)
    traffic: { mix: [0.25, 0.2, 0.08, 0.37, 0.1], bike: 1500 },
    police: { label: 'POLICE', band: '#1d4f91', text: '#ffffff' }, escTo: 'Do zaliva',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, red earth, the lake, the ridge and the lake again, and you start {grid}.", "Here we are by Lake Rumira. Along the shore, over the ridge and down to the bay on the red earth, and you line up {grid}."],
      goPass: ["And away they go along the lake!", "And they're off! The red dust is flying!", "The race is on! Next stop, the northern bay!"],
      introPassTT: ["Welcome to {track}! Just you, the red earth and the clock.", "Here we are by the lake. {cps} checkpoints between you and the bay."],
      goPassTT: ["Green light! The clock is running!", "Go! Along the lake and up the hill!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to the bay wins!", "Here we are on the red earth. A duel with {rival}, mind the bicycles and the motorbikes. Keep right!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get to the bay without getting caught!", "Here we are by the lake, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it to the bay! The police will have to wait for another day!", "Escaped! Over the ridge and away!"],
      summitRecord: ["At the bay! A new personal best, {time}!", "Record run! {time} from lake to lake!"],
      summitEven: ["At the bay in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the bay in {time}, {delta} seconds off your best.", "Across the line by the water. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'gako.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-gako.js (js/data/gako.js: var GK_DATA) ----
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

HEAD = """/* Gako (theme 'gako'): the scenery data for js/world-gako.js (metres, origin = the first point of the road (120 m before the start
   line), x east, z south). GENERATED by tools/gako/build.py world from tools/gako/gako.json (tools/proga-podatki.py; docs/proge/gako.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form: lo 1250 m, 1 m steps); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open (the fields), 1 trees, 2 scrub,
   3 settlement; ESA WorldCover, OSM, the canopy); far: the surface (200 m cells, +-12 km, bytes: 1100 + 2 v m); bld: OSM buildings within 60 m
   [x, z, length, width, angle, height (0 unknown), kind: 0 house]; lakes [name, level m, [x, z, ...]] (OSM's outline of Lake Rumira; the level:
   the ground model's flat water); power [[x, z, ...]]: the towers of the 110 kV line that crosses the road (OSM power=line, its nodes = the
   towers); paths [kind 0 road / 1 track / 2 footpath, [x, z, ...]]: the roads and paths that meet the route and run beside it (OSM);
   trees [x, z, height m, ...] (the canopy map's crowns of 3 m and more); onRoad []. Data: © OpenStreetMap contributors (ODbL 1.0: the derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using
   Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union
   and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and World Resources Institute, High Resolution Canopy Height Maps
   (CC BY 4.0). Only geographic and descriptive labels. */
var GK_DATA = """

# the 110 kV line's towers (OSM way 1245266881, power=line, voltage 110000: its nodes, in this frame; © OpenStreetMap contributors, ODbL),
# the stretch within ~3 km of the road (the towers north of z -3680 added for the road on to the northern bay, 3. 12. 2026) (taken from the OSM extract of tools/proga-podatki.py's scan; fixed here so the build needs no download)
POWER = [[1514, -8068], [1708, -7819], [1887, -7591], [2021, -7419], [2049, -7383], [2192, -7201], [2554, -6752], [2285, -6484], [2066, -6264],
         [1861, -6058], [1797, -5827], [1614, -5198], [1490, -4750], [1395, -4409], [1287, -4026],
         [472, -1388], [543, -1086], [600, -848], [721, -336], [766, -145], [846, 194], [925, 527], [1011, 891],
         [593, -1745], [690, -2036], [785, -2312], [879, -2605], [983, -2959], [1091, -3309], [1190, -3680]]
POWER = sorted(POWER, key=lambda p: p[1])
LAKE_LEVEL = 1328.0   # Lake Rumira: the ground model is flat at 1328 m over the water (the road by the shore at 1332-1339 m)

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
    # terrain: the ground model (20 m) resampled to 32 m cells, 1 m steps from 1250 m (the lake at 1328 m, the ridges up to ~1500 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 1250.0, 1.0; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.25, b64=b64bytes(dem))
    # land cover: 16 m cells, World's classes 0 open (here the fields: WorldCover's crops and grass), 1 trees, 2 scrub, 3 settlement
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
    # the far land: the surface model (100 m cells, +-12 km), 2 m steps from 1100 m (the Akagera valley's lakes ~1320 m, the hills to ~1600 m)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))   # (200 m cells: the hills' tops kept)
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=1100, step=2, b64=b64bytes(np.clip(np.round((fh - 1100) / 2), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    # the trees the canopy map shows (10 m cells with crowns of 3 m or more, within ~150 m of the road): [x, z, height m]
    ch = a3; zz, xx = np.nonzero(ch >= 3); TR = []
    for i, j in zip(zz, xx):
        x = g3['x0'] + (j + 0.5) * g3['cell']; z = g3['z0'] + (i + 0.5) * g3['cell']
        if np.hypot(*(P - [x, z]).T).min() > 8: TR += [round(x, 1), round(z, 1), int(ch[i, j])]
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6]] for b in J['bld']],
        'lakes': [[lk[1], LAKE_LEVEL, pl(lk[3])] for lk in J['lakes']],
        'power': [[v for p in POWER for v in p]],
        'paths': paths(), 'trees': TR,
        'onRoad': [],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'gako.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
