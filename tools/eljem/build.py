# El Jem, Tunizija: the game's files from the track data (tools/eljem/eljem.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/eljem/build.py track   -> js/tracks/eljem.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/eljem/build.py world   -> js/data/eljem.js (the scenery data for js/world-eljem.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/eljem.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'eljem.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 400.0          # the start line, metres along the road's line: ~20 m past the roundabout south-west of the town (the flying start rolls up behind it)
S1 = L - 150.0      # the finish line, on the regional road north of the town between the fields ~150 m before the end of the line (the road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real roads in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (-S0, 510, 5.2),       # the road from the south-west towards the amphitheatre (2 lanes and verges)
    (510, 760, 5.6),       # round the east side of the amphitheatre (2 lanes, the square in front of the arches)
    (760, 2240, 5.0),      # north through the town (2 lanes between the houses)
    (2240, S1 - S0, 4.8),  # the regional road (RR93) north between the fields (2 lanes, narrow sandy verges)
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Proti amfiteatru', 40, ['The amphitheatre dead ahead, look at it!', 'Straight at the old arena, flat out!']),
    ('Ravnina proti obokom', 200, ['Flat and dusty, the arches growing in the screen!', 'Sandy ochre ground both sides, the Sahel plain!']),
    ('Zid arheološkega območja', 440, ['The wall of the old site on the left, a gentle right!', 'Along the wall of the old site, the arena right behind it!']),
    ('Amfiteater', 470, ['Round the arena, the arches right beside you!', 'Under the walls of the amphitheatre, eighteen centuries of them!',
                         'A hundred and forty-eight metres long, room for some thirty-five thousand!']),
    ('Ostri levi za areno', 515, ['Tight left behind the arena, brake early!', 'Hard left, the stone stands right above you!']),
    ('Trg ob areni', 565, ['The open square on the left, the arches across it!', 'Past the square by the arena, wide open on the left!']),
    ('Levi v mesto', 625, ['Another tight left, into the town!', 'Left again, the arches in the mirrors!']),
    ('Park ob trgu', 695, ['The little park on the left, then down off the rise!', 'Down off the arena\'s rise, some three metres into the town!']),
    ('Glavno križišče', 778, ['The main crossroads, keep it straight and tidy!', 'Across the big junction, north now!']),
    ('Skozi mesto', 870, ['North through the town, the houses flash by!', 'A shallow dip here, between the white walls!']),
    ('Bele hiše na desni', 1000, ['White houses packed tight on the right!', 'Flat roofs and white walls on the right, side streets every few car lengths!']),
    ('Redkejše hiše', 1200, ['The houses thin out on the left for a moment!', 'A bit more sky on the left, keep it flat out!']),
    ('Rahel vzpon', 1330, ['A gentle rise coming, a couple of metres up!', 'A slight rise ahead, then the north edge of the town!']),
    ('Severni izhod', 1420, ['Houses close on the left again, the edge of the town is near!', 'The last stretch of the town, north and flat out!']),
    ('Park na severnem robu', 2130, ['A little park on the right, the last of the town!', 'The park at the north edge, the houses are done!']),
    ('Iz mesta', 2250, ['A gentle left and out of the town, open road now!', 'Out of El Jem, the regional road north!']),
    ('Industrijska cona na levi', 2420, ['Sheds and yards of the industrial zone on the left!', 'The industrial zone on the left, the fields beyond it!']),
    ('Med polji', 2650, ['Fields both sides now, the Sahel wide open!', 'Down off the town\'s low rise, some eight metres, into the fields!']),
    ('Dolga ravnina', 2900, ['A long straight north, keep it pinned!', 'Dead straight between the fields, top gear!']),
    ('Rahel desni', 3150, ['A gentle right, barely a lift!', 'Easy right, flat out through it!']),
    ('Zadnji kilometer', 3520, ['One kilometre to go, all on the plain!', 'The last kilometre, nothing but fields and the road!']),
    ('Rahel levi', 3750, ['A long gentle left, hold the line!', 'Sweeping left across the plain!']),
    ('Rahlo navzdol k cilju', 4150, ['Gently down now, a few metres to the line!', 'A slight drop, the finish in sight!']),
]
EN_NAMES = {'Proti amfiteatru': 'To the Amphitheatre', 'Ravnina proti obokom': 'Plain to the Arches', 'Zid arheološkega območja': 'Old Site Wall',
            'Amfiteater': 'The Amphitheatre', 'Ostri levi za areno': 'Tight Left Behind the Arena', 'Trg ob areni': 'Square by the Arena',
            'Levi v mesto': 'Left into Town', 'Park ob trgu': 'Park by the Square', 'Glavno križišče': 'Main Crossroads', 'Skozi mesto': 'Through the Town',
            'Bele hiše na desni': 'White Houses on the Right', 'Redkejše hiše': 'Thinner Houses', 'Rahel vzpon': 'Gentle Rise', 'Severni izhod': 'North Way Out',
            'Park na severnem robu': 'Park at the North Edge', 'Iz mesta': 'Out of the Town', 'Industrijska cona na levi': 'Industrial Zone on the Left',
            'Med polji': 'Between the Fields', 'Dolga ravnina': 'Long Straight', 'Rahel desni': 'Gentle Right', 'Zadnji kilometer': 'Last Kilometre',
            'Rahel levi': 'Gentle Left', 'Rahlo navzdol k cilju': 'Gently Down to the Finish'}
# the places of the TV sweep over the course (render.js def.fly): [metres after the start line (-1: the finish), caption]
FLY = [[0, 'START'], [200, 'Ravnina proti obokom'], [470, 'Amfiteater'], [515, 'Ostri levi za areno'], [565, 'Trg ob areni'], [778, 'Glavno križišče'],
       [1000, 'Bele hiše na desni'], [2250, 'Iz mesta'], [2650, 'Med polji'], [3520, 'Zadnji kilometer'], [-1, 'CILJ']]

DESC = ('Mestna in podeželska proga v El Jemu v Tuniziji: s ceste z jugozahoda naravnost proti rimskemu amfiteatru iz 3. stoletja (148 × 122 m, okoli 35.000 sedežev), okoli njegove vzhodne strani tik ob '
        'obokih, čez trg, na sever skozi belo mestece mimo parka na njegovem severnem robu in naprej po regionalni cesti RR93 med polji tunizijskega Sahela, rahlo navzdol do cilja. Dirka s tekmeci, vožnja proti uri, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('A town and country course in El Jem, Tunisia: from the road in from the south-west straight at the Roman amphitheatre of the 3rd century (148 × 122 m, some 35,000 seats), round its east side '
           'right by the arches, past the square, north through the white town past the park at its north edge and on along the regional road RR93 between the fields of the Tunisian Sahel, gently down to the finish. '
           'A race against rivals, a run against the clock, a duel in the traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [87, 91, 98], 'wet': {'cs': [97, 102, 110]}, 'winter': {'cs': [95, 100, 107], 'wet': {'cs': [114, 120, 129]}}}

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'eljem'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // El Jem, Tunizija: a town and country course on today's roads (docs/proge/eljem.md): from the road in from the south-west straight at the Roman
  // amphitheatre of the 3rd century (its oval of three tiers of arches, partly fallen on one side: the game's model, assets/landmarks/eljem.glb,
  // World.znamenitost), round its east side right by the arches, north through the town and on along the regional road RR93 between the
  // fields: %(km)s km of racing.
  // One card, four ways to drive it (def.modes). They drive on the right in Tunisia.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/eljem/config.json); metres, origin = the
  // first point of the road (the start line 400 m on), x east, z south. GENERATED by tools/eljem/build.py (edit the names, widths and text there).
  // Heights (EJ_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height) and the buildings (OSM), smoothed (in the town, 795-1315 m
  // and 1485-1755 m after the start, the surface model itself: the low houses took off too much); every 5 m from points[0], decimetres above the sea.
  // Widths: the real roads in proportion, widened to race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const EJ_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xe3d8c4, sun: 0xfff0d0, sunI: 1.28, sky: 0x9fc3e2, gnd: 0x8a7350, hemiI: 0.6, tint: [1.05, 1.0, 0.93], sat: 1.04, sunOff: [-70, 78, 40], split: [[0.97, 1.0, 1.05], [1.05, 1.0, 0.93]] },   // El Jem: a clear dry afternoon on the plain, a warm dusty haze, the sun in the south-west
    say: 'El Jem',
    rainP: 0.1,      // the chance of rain (game.js RAIN_P): ~250-360 mm a year, some 35 rainy days, the summers dry (BSh/BWh; docs/proge/eljem.md)
    cloudTh: 0.15,   // the clouds darken the ground less (world.js CLOUD_TH): mostly a clear, dry sky
    zivali: { a: ['donkey', 'camel', 'stork'], t: [], city: true },
    id: 'eljem', name: 'El Jem, Tunizija', theme: 'eljem', open: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    recId: 'eljem3',   // (the town's heights since 23. 12. 2026: its records and ghost apart from those on the old, lower road, 'eljem2', and the 1.49 km one's)
    maxRivals: 60,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~130 m of road past the line, two rows a side
    halfWidth: 5.2,
    desc: %(desc)s,
    en: { name: 'El Jem, Tunisia', desc: %(desc_en)s, escTo: 'North into the fields' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    runoff: 0.55, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    elev: EJ_H.map((h, i) => [i / (EJ_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: arcade physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck], a cyclist every so many metres each way
    traffic: { mix: [0.6, 0.18, 0.1, 0.08, 0.04], bike: 3000 },
    police: { label: 'POLICE', band: '#1d4f9a', text: '#ffffff' }, escTo: 'Na sever med polja',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the TV sweep over the course (render.js def.fly): [metres after the start line (-1: the finish), caption]
    fly: %(fly)s,
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, round the old arena and out into the fields, and you start {grid}.", "Here we are on the road into El Jem, the amphitheatre ahead. Through the town and north across the plain, and you line up {grid}."],
      goPass: ["And away they go, straight at the amphitheatre!", "And they're off! The arena dead ahead!", "The race is on! Round the arches and through the town!"],
      introPassTT: ["Welcome to {track}! Just you, the old arena and the clock.", "Here we are on the road into El Jem. {cps} checkpoints between you and the fields north of the town."],
      goPassTT: ["Green light! The clock is running!", "Go! Round the arena and north through the town!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to the line in the fields north of the town wins!", "Here we are on the road into El Jem. A duel with {rival} through the town traffic. Keep right!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get through the town and out on the open road without getting caught!", "Here we are on the road into El Jem, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it out of the town! The police will have to wait for another day!", "Escaped! Round the arena and away!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} round the old arena!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line out in the fields. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts, fly=json.dumps(FLY, ensure_ascii=False).replace('"', "'"))
    path = os.path.join(ROOT, 'js', 'tracks', 'eljem.js')
    # keep the side-street mouths that tools/cesta/izvoz.py wrote into the file (stranske: package Realizem E), the block just before points
    if os.path.exists(path):
        prev = open(path).read(); i = prev.find('    // roads for the look only'); j = prev.find('\n    points: [', i)
        if i >= 0 and j > i: src = src.replace('    points: [', prev[i:j + 1] + '    points: [', 1)
    open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-eljem.js (js/data/eljem.js: var EJ_DATA) ----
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

HEAD = """/* El Jem (theme 'eljem'): the scenery data for js/world-eljem.js (metres, origin = the first point of the road (400 m before the start
   line), x east, z south). GENERATED by tools/eljem/build.py world from tools/eljem/eljem.json (tools/proga-podatki.py; docs/proge/eljem.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings, raised with the road in the town; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open, 1 forest, 2 scrub, 3 settlement; ESA WorldCover, OSM,
   the canopy); far: the surface (100 m cells, +-12 km, bytes of 2 m); bld: OSM buildings within 60 m [x, z, length, width, angle, height
   (0 unknown), kind: 0 house, 1 church, 2 tower, 3 castle, 4 shed, 5 commercial, 6 public, 7 greenhouse, 8 ruin, 9 flats]; walls [0 wall,
   1 retaining, 2 hedge, 3 fence, 4 guard rail, [x, z, ...]]; coast (the land on the left of each line); cliffs (the lower side on the right);
   rail [bridge, tunnel, [x, z, ...]]; marks [label, kind, s, d, outline]; trees [x, z, kind]; bridges [s0, s1] (the road on a bridge);
   onRoad [s, kind, x]: OSM's nodes on the lap's own ways (kind 0 a marked pedestrian crossing, x 1 on a primary or secondary road; 1 a stop
   sign, 2 a give-way sign, x the lane the line lies across: 1 the lap's own, -1 the oncoming one). Data: © OpenStreetMap contributors (ODbL 1.0: the
   derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence
   and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and
   World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and descriptive labels. */
var EJ_DATA = """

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
    # terrain: the ground model (20 m) resampled to 32 m cells, 1.5 m steps from -1.5 m (the sea's floor is the builder's)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = -1.5, 1.5; dem = np.clip(np.round((hv - lo) / step), 0, 255)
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
    # the far land: the surface model (100 m cells, +-12 km), 2 m steps
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))   # (200 m cells: the hills' tops kept)
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=0, step=2, b64=b64bytes(np.clip(np.round(fh / 2), 0, 255)))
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
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'eljem.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
