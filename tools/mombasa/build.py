# Mombasa, Kenija: the game's files from the track data (tools/mombasa/mombasa.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/mombasa/build.py track   -> js/tracks/mombasa.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/mombasa/build.py world   -> js/data/mombasa.js (the scenery data for js/world-mombasa.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/mombasa.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'mombasa.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

# the corners where the route turns from one street into the next (OSM: the ways meet at a node, docs/pregled-voznje/skupina-4.md): OSM's line turns
# there in a few metres, tighter than the asphalt's half width (its inner edge folded over itself, the cars thrown wide). Round the line there to the
# corner of the real junction: the centre line's radius at least the half width plus ~2 m, as little rounding as keeps the edge whole (the line stays
# within ~4 m of OSM's). [s along the line, half width there, metres each side, the radius wanted (None: hw + 2)] The S at 395 (two corners 30 m
# apart): at hw + 2 the racing line still cut it flat and the cars left the road at ~415 (#1339); there 12 m, the least that keeps them on it (5 seeds,
# 12 and 3 AI, dry and wet: no more excursions than with the earlier 20 m, the line ~3 m from OSM's instead of ~10).
CORNERS = [(395, 6.0, 60, 12), (1100, 5.0, 60, None), (1440, 4.6, 60, None)]
def _radii(P):
    a, b, c = P[:-2], P[1:-1], P[2:]
    ab, bc, ca = np.linalg.norm(b - a, axis=1), np.linalg.norm(c - b, axis=1), np.linalg.norm(a - c, axis=1)
    cr = np.abs((b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0])
    return np.where(cr > 1e-9, ab * bc * ca / np.maximum(2 * cr, 1e-9), 1e9)
def _round(P):
    P = P.copy()
    for s, hw, W, rmin in CORNERS:
        i0, i1 = int((s - W) / STEP), int((s + W) / STEP) + 1
        t = np.clip((np.arange(len(P)) * STEP - (s - W)) / (2 * W), 0, 1); wt = np.sin(np.pi * t) ** 2   # (a smooth bump over the corner)
        for sg in np.arange(0.5, 12.01, 0.25):   # (the least rounding that gives the radius: sigma in samples)
            Q = P * (1 - wt[:, None]) + ndimage.gaussian_filter1d(P, sg, axis=0, mode='nearest') * wt[:, None]
            if _radii(Q[i0:i1 + 1]).min() >= (rmin or hw + 2): break
        P = Q
    return P
_R = _round(LINE); _cum = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(_R, axis=0), axis=1))])
_old = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(LINE, axis=0), axis=1))])
def smap(s): return round(float(np.interp(s, _old, _cum)), 1)   # (metres along OSM's line -> along the rounded one: J's s and the keys below)
L = float(_cum[-1]); NP = int(round(L / STEP)) + 1; STEP = L / (NP - 1); _s = np.arange(NP) * STEP   # (resampled evenly again, the heights with it)
LINE = np.stack([np.interp(_s, _cum, _R[:, 0]), np.interp(_s, _cum, _R[:, 1])], 1); H = np.interp(_s, _cum, H)
def dmap(d): return round(smap(d + 120.0) - 120.0, 1)   # (the same for metres after the start line)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 120.0          # the start line, metres along the road's line (the grid lines up behind it)
S1 = L - 150.0      # the finish line, on the shore road above the channel ~150 m before its west end (the road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real roads in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (-S0, 253, 5.4),       # the avenue through the town centre (one way, three lanes)
    (253, 291, 6.0),       # the roundabout at its east end
    (291, 1027, 5.0),      # the street east along the edge of the old town (two lanes)
    (1027, 1320, 4.4),     # the lane under the west wall of the old fortress and the street south of it (narrow)
    (1320, S1 - S0, 5.4),  # the shore road above the channel (two lanes, wide)
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        a, b = (a if a <= -S0 else dmap(a)), (b if b >= S1 - S0 else dmap(b))
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Mestno središče', 40, ['Through the town centre, the avenue wide open!', 'Down the avenue, the old town ahead!']),
    ('Krožišče', 265, ['Into the roundabout, mind the kerbs!', 'Round the roundabout and east!']),
    ('Stolpnice', 340, ['Between the tower blocks, sixteen floors of glass and concrete!', 'The office towers right up against the pavement!']),
    ('Stari del mesta', 520, ['Along the edge of the old town, coral stone and carved balconies!', 'The old town alongside, the harbour ahead!']),
    ('Krožišče', 960, ['Another roundabout, the fortress is close now!', 'Round the roundabout, nearly at the walls!']),
    ('Trdnjava', 1130, ['Under the walls of the old fortress!', 'The fortress on the left, four centuries of coral stone!']),
    ('Krožišče', 1317, ['Round the last roundabout and south!', 'Out of the roundabout, away from the old town!']),
    ('Kizingo', 1700, ['Through Kizingo, villas and gardens behind the walls!', 'Down through the leafy streets of Kizingo!']),
    ('Svetilnik', 2140, ['Past the light tower on the point!', 'The white light tower on the cape, the channel just beyond!']),
    ('Obalna cesta', 2280, ['Onto the shore road, the sea right there!', 'Out to the shore road, flat out now!']),
    ('Golf igrišče', 2450, ['Along the golf course, palms and fairways!', 'The golf course and its ponds, the sea beyond!']),
    ('Kanal Likoni', 2900, ['Above the channel, the ferries cross below!', 'Along the channel to the finish!']),
    ('Park ob obali', 3300, ['The park on the shore, the line in sight!', 'Into the last metres by the shore park!']),
]
EN_NAMES = {'Mestno središče': 'Town Centre', 'Krožišče': 'Roundabout', 'Stari del mesta': 'Old Town', 'Trdnjava': 'Fortress', 'Obalna cesta': 'Shore Road', 'Kanal Likoni': 'Likoni Channel', 'Stolpnice': 'Tower Blocks', 'Kizingo': 'Kizingo', 'Svetilnik': 'Lighthouse', 'Golf igrišče': 'Golf Course', 'Park ob obali': 'Shore Park'}

DESC = ('Mestna proga v Mombasi, pristaniškem mestu na otoku ob obali Kenije: po aveniji skozi mestno središče, ob robu starega dela mesta, pod zahodnim '
        'zidom stare portugalske trdnjave iz 16. stoletja in po obalni cesti nad kanalom Likoni. Vozi se po levi. Dirka s tekmeci, vožnja proti uri, '
        'dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('A city course in Mombasa, the port city on an island off the coast of Kenya: down the avenue through the town centre, along the edge of the '
           'old town, under the west wall of the old Portuguese fortress of the 16th century and along the shore road above the Likoni channel. '
           'Drive on the left. A race against rivals, a run against the clock, a duel in the traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [83, 87, 94], 'wet': {'cs': [98, 102, 110]}, 'winter': {'cs': [95, 100, 107], 'wet': {'cs': [116, 121, 130]}}}   # (the stock rally car on the autopilot x 1.01 / 1.06 / 1.14, as tools/nova-proga.mjs --medalje)

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))
FLY = [(340, 'Stolpnice'), (1130, 'Trdnjava'), (2140, 'Svetilnik'), (2900, 'Kanal Likoni')]   # (the menu's flyover: metres after the start line along OSM's line)
def fly(): return '[' + ', '.join(["[0, 'START']"] + ["[%s, '%s']" % (f1(dmap(d)), n) for d, n in FLY] + ["[-1, 'CILJ']"]) + ']'

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': dmap(d), 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'mombasa'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Mombasa, Kenija: a city course on today's roads (docs/proge/mombasa.md): from the avenue in the town centre east along the edge of the old
  // town, through the lane under the west wall of the old Portuguese fortress (Trdnjava; its model: assets/landmarks/mombasa.glb, World.znamenitost)
  // and south to the shore road above the Likoni channel, then west along it: %(km)s km of racing. One card, four ways to drive it (def.modes).
  // They drive on the left in Kenya: def.leftHand (the traffic keeps left, see Core: tfSide).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/mombasa/config.json); metres, origin = the
  // first point of the road (the start line 120 m on), x east, z south. GENERATED by tools/mombasa/build.py (edit the names, widths and text there).
  // Heights (MO_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height) and the buildings (OSM), smoothed; every 5 m from
  // points[0], decimetres above the sea. Widths: the real roads in proportion, widened to race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const MO_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xd6e1e6, sun: 0xfff3dc, sunI: 1.24, sky: 0x9fc6ea, gnd: 0x66684a, hemiI: 0.64, tint: [1.02, 1.0, 0.96], sat: 1.1, sunOff: [55, 86, 40], sunJ: [[55, 86, -40], [55, 86, -40]], split: [[0.97, 1.0, 1.05], [1.04, 1.0, 0.95]] },   // Mombasa: a humid afternoon on the coast, the sun high in the south
    say: 'Mombasa',
    zivali: { a: ['egret'], t: [], city: true },
    id: 'mombasa', name: 'Mombasa, Kenija', theme: 'mombasa', open: true, leftHand: true, sea: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    maxRivals: 60,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~130 m of road past the line, two rows a side
    halfWidth: 5.4,
    desc: %(desc)s,
    en: { name: 'Mombasa, Kenya', desc: %(desc_en)s, escTo: 'To the shore road' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    runoff: 0.55, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    // the barrier (the collision edge) at the inside of three sharp bends, smoothed sample by sample, where the offset is longer than the
    // bend's radius and the edge ran back on itself (a kink in the wall): at most 0.69 m (251 m left), 1.10 m (1005 m right), 0.30 m (1297 m left)
    // (23. 12. 2026, docs/proge/mombasa.md; the niche at 962-984 m left stays)
    wide: [
      [238.3, 238.3, -1, 0.01, 2], [240.3, 240.3, -1, 0.19, 2], [242.3, 242.3, -1, 0.56, 2], [244.3, 244.3, -1, 0.69, 2], [246.3, 246.3, -1, 0.59, 2], [248.3, 248.3, -1, 0.43, 2], [250.3, 250.3, -1, 0.14, 2], [252.3, 252.3, -1, -0.05, 2], [254.3, 254.3, -1, -0.39, 2], [256.3, 256.3, -1, -0.61, 2], [258.3, 258.3, -1, -0.65, 2], [260.3, 260.3, -1, -0.38, 2], [262.3, 262.3, -1, -0.04, 2],
      [984.2, 984.2, 1, -0.2, 2], [986.2, 986.2, 1, -0.5, 2], [988.2, 988.2, 1, -0.7, 2], [990.2, 990.2, 1, -0.9, 2], [992.2, 992.2, 1, -1.1, 2], [994.2, 994.2, 1, -1.1, 2], [996.2, 996.2, 1, -0.9, 2], [1000.2, 1000.2, 1, 0.2, 2], [1002.2, 1002.2, 1, 0.1, 2], [1004.2, 1004.2, 1, 0.4, 2], [1006.2, 1006.2, 1, 0.7, 2], [1008.2, 1008.2, 1, 0.9, 2], [1010.2, 1010.2, 1, 0.9, 2], [1012.2, 1012.2, 1, 0.9, 2], [1014.2, 1014.2, 1, 0.7, 2], [1016.2, 1016.2, 1, 0.5, 2], [1018.2, 1018.2, 1, 0.4, 2], [1020.2, 1020.2, 1, 0.2, 2],
      [1268.2, 1268.2, -1, -0.09, 2], [1270.2, 1270.2, -1, -0.15, 2], [1272.2, 1272.2, -1, -0.18, 2], [1274.2, 1274.2, -1, -0.18, 2], [1276.2, 1276.2, -1, -0.21, 2], [1278.2, 1278.2, -1, -0.18, 2], [1280.2, 1280.2, -1, -0.15, 2], [1282.2, 1282.2, -1, -0.24, 2], [1284.2, 1284.2, -1, -0.12, 2], [1286.2, 1286.2, -1, -0.06, 2], [1288.2, 1288.2, -1, 0.09, 2], [1290.2, 1290.2, -1, 0.27, 2], [1292.2, 1292.2, -1, 0.3, 2], [1294.2, 1294.2, -1, 0.3, 2], [1296.2, 1296.2, -1, 0.3, 2], [1298.2, 1298.2, -1, 0.27, 2], [1300.2, 1300.2, -1, 0.15, 2], [1302.2, 1302.2, -1, 0.06, 2], [1304.2, 1304.2, -1, 0.03, 2], [1306.2, 1306.2, -1, 0.03, 2], [1308.2, 1308.2, -1, 0.03, 2]],
    elev: MO_H.map((h, i) => [i / (MO_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: arcade physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck], a cyclist every so many metres each way
    traffic: { mix: [0.5, 0.22, 0.08, 0.16, 0.04], bike: 2500 },
    police: { label: 'POLICE', band: '#1d3c78', text: '#ffffff' }, escTo: 'Do obalne ceste',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the flyover of the menu ([metres after the start line, caption]; -1 = the finish)
    fly: %(fly)s,
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, the town centre, the old fortress and the shore road, and you start {grid}.", "Here we are in the heart of the island city. A race past the fortress and along the channel, and you line up {grid}."],
      goPass: ["And away they go down the avenue!", "And they're off! East towards the old town!", "The race is on! Next stop, the shore road!"],
      introPassTT: ["Welcome to {track}! Just you, the old town and the clock.", "Here we are on the avenue. {cps} checkpoints between you and the end of the shore road."],
      goPassTT: ["Green light! The clock is running!", "Go! Past the fortress and along the channel!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to the end of the shore road wins!", "Here we are in the town centre. A duel with {rival} through the city traffic. Keep left!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get out to the shore road without getting caught!", "Here we are on the avenue, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it out to the shore road! The police will have to wait for another day!", "Escaped! Past the fortress and away!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} along the channel!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line above the channel. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts, fly=fly())
    path = os.path.join(ROOT, 'js', 'tracks', 'mombasa.js')
    # keep the side-road rows that tools/cesta/izvoz.py wrote (comment + stranske line) right before points
    if os.path.exists(path):
        old = open(path).read().split('\n'); i = next((k for k, l in enumerate(old) if l.startswith('    stranske: ')), None)
        if i is not None:
            j = i
            while j > 0 and old[j - 1].startswith('    //'): j -= 1
            src = src.replace('    points: [', '\n'.join(old[j:i + 1]) + '\n    points: [', 1)
    open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-mombasa.js (js/data/mombasa.js: var MO_DATA) ----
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

HEAD = """/* Mombasa (theme 'mombasa'): the scenery data for js/world-mombasa.js (metres, origin = the first point of the road (120 m before the start
   line), x east, z south). GENERATED by tools/mombasa/build.py world from tools/mombasa/mombasa.json (tools/proga-podatki.py; docs/proge/mombasa.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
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
var MO_DATA = """

def on_road():
    """the markings across the road, from OSM's nodes on the lap's own ways (J['onRoad']): [s, kind, x]. kind 0: a marked pedestrian crossing
    (crossing = zebra / uncontrolled; one of unknown marking is left out), x 1 on a primary or secondary road (its stripes longer); kind 1 a
    stop sign, 2 a give-way sign: x the lane the line lies across, 1 the lap's own, -1 the oncoming one (OSM has the sign's place, not its
    direction: the junction it stands at is taken to be the nearer end of the route's way there). Speed bumps are not drawn"""
    ends = sorted(set([round(w[0]) for w in J['ways']] + [round(w[1]) for w in J['ways']])); out = []
    for s, kind, det in J['onRoad']:
        if kind == 'crossing' and det in ('zebra', 'uncontrolled'):
            hw = next((w[3] for w in J['ways'] if w[0] <= s <= w[1]), ''); out.append([smap(s), 0, 1 if hw in ('primary', 'secondary', 'trunk') else 0])
        elif kind in ('stop', 'give_way'):
            ahead = min([e - s for e in ends if e >= s] or [1e9]); behind = min([s - e for e in ends if e < s] or [1e9])
            out.append([smap(s), 1 if kind == 'stop' else 2, 1 if ahead <= behind else -1])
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
        'bldO': [[k, pl(p)] for k, p in J['bldOutline']],   # (OSM's outline of a building that is no rectangle, [index in bld, x, z, ...]: what is left of one cut back from the road)
        'walls': [[KIND_W.get(w[0], 3), pl(w[3])] for w in J['walls']],
        'coast': [pl(c_) for c_ in J['coast']],
        'cliffs': [pl(c_) for c_ in J['cliffs']],
        'rail': [[e[1], e[2], pl(e[3])] for e in J['rail'] if e[0] == 'rail'],
        'marks': [[m[0], m[2], smap(m[3]), m[4], pl(m[5])] for m in J['landmarks']],
        'trees': [[t[0], t[1], t[2]] for t in J['trees']],
        'bridges': [[smap(a_), smap(b_)] for a_, b_ in J['bridges']],
        'onRoad': on_road(),
        'streets': [pl(r_[8]) for r_ in J['roads']] + [pl(s_[7]) for s_ in J['side']],   # (the other roads and the side streets of OSM: the gaps in the old town's street front)
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'mombasa.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
