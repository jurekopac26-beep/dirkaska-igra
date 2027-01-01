# Portobelo, Panama: the game's files from the track data (tools/portobelo/portobelo.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/portobelo/build.py track   -> js/tracks/portobelo.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/portobelo/build.py world   -> js/data/portobelo.js (the scenery data for js/world-portobelo.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/portobelo.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'portobelo.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 120.0          # the start line, metres along the road's line (the grid lines up behind it)
S1 = L - 150.0      # the finish line, on the bay road east of the town, 150 m before the end of the line (the road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real roads in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (-S0, 1700, 5.0),      # the coast road along the bay (2 lanes)
    (1700, 2120, 4.7),     # through the old town past the forts (2 lanes, narrower)
    (2120, S1 - S0, 5.0),  # the bay road east of the town and on toward La Guaira (2 lanes)
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Ob zalivu', 40, ['Along the bay of Portobelo!', 'The bay on the left, the jungle on the right!']),
    ('Ravnina ob vodi', 330, ['A straight by the water, flat out!', 'The long straight along the bay, keep it pinned!']),
    ('Obalna cesta', 650, ['The coast road, flowing bends by the water!', 'Down the coast road, the hills all green!']),
    ('Gozdni ovinki', 1080, ['Into the bends under the rainforest!', 'Left, right, left, the jungle right up to the road!']),
    ('Nad zalivom', 1250, ['Up over the bay and down again!', 'A crest above the water, then down to the town!']),
    ('Ovinek pod trdnjavo', 1400, ['The big left-hander under the fort, brake now!', 'Hard left under the old walls!']),
    ('Trdnjava', 1600, ['Past the old coral-stone fort above the road!', 'The fort on the right, its battery down by the water on the left!']),
    ('Staro mesto', 1820, ['Into the old town, houses on both sides!', 'Through the old town, the bay on the left!']),
    ('Carinarnica', 1900, ['The old customs house on the left, where the king counted his gold!', 'Past the arches of the customs house, nearly four centuries old!']),
    ('Most čez potok', 1980, ['Over the stream and on!', 'The little bridge, keep it straight!']),
    ('Cerkev', 2030, ['The white church and its bell tower on the left!', 'Past the church, out of the old town!']),
    ('Šola', 2160, ['Past the school, mind the bus stop!', 'The school on the left, the last of the town!']),
    ('Vzhodni breg', 2250, ['Out along the east of the bay!', 'The last of the town, flat out along the bay!']),
    ('Ruševine', 2440, ['Old stone ruins in the grass by the road!', 'Ruined walls of coral stone, the bay is nearly behind us!']),
    ('Hiše ob cesti', 2830, ['A few houses by the road, keep it tidy!', 'Past the houses at the end of the bay!']),
    ('Dolina Cascajala', 3100, ['Away from the bay, into the valley of the Cascajal!', 'Inland now, meadow on the left and jungle on the right!']),
    ('Desni ovinek', 3315, ['A right-hander in the forest, brake!', 'Turn in right, the trees right up to the road!']),
    ('Proti La Guairi', 3600, ['On toward La Guaira, the finish is near!', 'The road to La Guaira, give it everything!']),
]
EN_NAMES = {'Ob zalivu': 'Along the Bay', 'Obalna cesta': 'The Coast Road', 'Nad zalivom': 'Above the Bay', 'Trdnjava': 'Fortress', 'Staro mesto': 'The Old Town', 'Most čez potok': 'The Stream Bridge', 'Vzhodni breg': 'The East Shore', 'Ravnina ob vodi': 'The Waterside Straight', 'Gozdni ovinki': 'The Forest Bends', 'Ovinek pod trdnjavo': 'The Bend under the Fort', 'Carinarnica': 'The Customs House', 'Cerkev': 'The Church', 'Šola': 'The School', 'Ruševine': 'The Ruins', 'Hiše ob cesti': 'The Roadside Houses', 'Dolina Cascajala': 'The Cascajal Valley', 'Desni ovinek': 'The Right-Hander', 'Proti La Guairi': 'Toward La Guaira'}

DESC = ('Odprta cesta ob karibski obali Paname: ob zalivu Portobelo med zelenimi griči deževnega gozda, čez greben nad vodo, mimo razvalin španske obalne '
        'trdnjave iz koralnega kamna, skozi staro mesto mimo kraljeve carinarnice z arkadami in bele cerkve z zvonikom ter ob ruševinah ob vzhodnem bregu '
        'zaliva (zgodovinske utrdbe ob zalivu), nato po cesti proti La Guairi stran od morja v gozdnato dolino Cascajala. Dirka s tekmeci, vožnja proti uri, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('An open road on the Caribbean coast of Panama: along the bay of Portobelo between green rainforest hills, over a crest above the water, past the '
           'ruins of a Spanish coastal fort of coral stone, through the old town past the arcaded royal customs house and the white church with its bell '
           'tower, and by old ruins along the east shore of the bay (historic forts along the bay), then on along the road toward La Guaira, '
           'away from the sea into the forested valley of the Cascajal. '
           'A race against rivals, a run against the clock, a duel in the traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [90, 95, 102], 'wet': {'cs': [107, 112, 121]}, 'winter': {'cs': [104, 109, 117], 'wet': {'cs': [127, 133, 143]}}}

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'portobelo'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Portobelo, Panama: an open road on the Caribbean coast (docs/proge/portobelo.md): along the bay of Portobelo between the green hills, over
  // a crest above the water, past the ruins of the Spanish coastal fort of coral stone on the slope to the right (the 17th-18th century fort: the game's
  // model, assets/landmarks/portobelo.glb, World.znamenitost), through the old town and out along the east shore of the bay toward La Guaira: %(km)s km of
  // racing. One card, four ways to drive it (def.modes). They drive on the right in Panama.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/portobelo/config.json); metres, origin = the
  // first point of the road (the start line 120 m on), x east, z south. GENERATED by tools/portobelo/build.py (edit the names, widths and text there).
  // Heights (PB_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height) and the buildings (OSM), smoothed; every 5 m from
  // points[0], decimetres above the sea. Widths: the real roads in proportion, widened to race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const PB_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xcfdcd8, sun: 0xfff3dc, sunI: 1.2, sky: 0x9cc6e4, gnd: 0x4f5f3a, hemiI: 0.66, tint: [1.0, 1.02, 0.97], sat: 1.12, sunOff: [-60, 84, 40], split: [[0.97, 1.0, 1.05], [1.03, 1.0, 0.96]] },   // Portobelo: a humid tropical morning after the rain, the sun high in the south-east
    say: 'Portobelo', rainP: 0.5,   // (Portobelo: ~2800 mm a year, the wet season May-December: World Bank CCKP, README Zasluge)
    zivali: { a: ['egret', 'coati', 'caiman'], t: ['palmHut', 'waterTank', 'fallenTree'] },   // (the white-nosed coati of the coastal forest, the spectacled caiman of the creeks)
    id: 'portobelo', name: 'Portobelo, Panama', theme: 'portobelo', open: true, sea: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    recId: 'portobelo2',   // (the road on toward La Guaira, %(km)s km: its records and ghost apart from the old 2.57 km road's)
    maxRivals: 40,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the 150 m of the narrow road past the line
    halfWidth: 5.0,
    desc: %(desc)s,
    en: { name: 'Portobelo, Panama', desc: %(desc_en)s, escTo: 'Toward La Guaira' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    runoff: 0.55, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    // the guard rail pulled in before 20 houses of OSM that stand nearer the road than the curves' run-off (23. 12.: »ograja bliže, +20 hiš«):
    // [from, to (metres after the start line), side (-1 left, 1 right), metres past the asphalt's edge]: the house's nearest point less 1.45 m,
    // never under 3 m; the widest first, so that where two ease into each other the nearer one holds (Core eases each over 20 m)
    walls: [[1826, 1838, 1, 10.2], [1990, 2006, -1, 9.8], [1612, 1628, -1, 8.85], [1644, 1658, -1, 8.75], [1628, 1646, -1, 8.25], [1672, 1686, -1, 8], [2370, 2384, -1, 5.85], [1816, 1850, -1, 5.75], [1946, 1964, -1, 5.2], [1786, 1806, -1, 4.75],
      [2438, 2458, -1, 4.35], [1888, 1900, -1, 4.15], [3508, 3522, 1, 3.65], [2084, 2104, -1, 3.55], [2462, 2476, -1, 3.55], [3753, 3771, -1, 3.55], [2222, 2244, 1, 3.35], [2338, 2360, -1, 3.25], [2954, 2972, -1, 3.05], [2488, 2506, 1, 3]],
    elev: PB_H.map((h, i) => [i / (PB_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: arcade physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck], a cyclist every so many metres each way
    traffic: { mix: [0.55, 0.2, 0.12, 0.08, 0.05], bike: 3000 },
    police: { label: 'POLICÍA', band: '#1c3f7a', text: '#ffffff' }, escTo: 'Proti La Guairi',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the flyover before the race (render.js places(): [metres after the start line, caption]; -1 the finish)
    fly: [[0, 'START'], [1400, 'Ovinek pod trdnjavo'], [1600, 'Trdnjava'], [1900, 'Carinarnica'], [2030, 'Cerkev'], [2440, 'Ruševine'], [3100, 'Dolina Cascajala'], [-1, 'CILJ']],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, the bay, the jungle and the old fort, and you start {grid}.", "Here we are by the bay of Portobelo. A race along the water and through the old town, and you line up {grid}."],
      goPass: ["And away they go along the bay!", "And they're off! Down the coast road!", "The race is on! Next stop, the road to La Guaira!"],
      introPassTT: ["Welcome to {track}! Just you, the bay and the clock.", "Here we are by the bay. {cps} checkpoints between you and the road to La Guaira."],
      goPassTT: ["Green light! The clock is running!", "Go! Along the bay and through the town!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first past the bay and into the valley wins!", "Here we are by the bay. A duel with {rival} through the traffic. Keep right!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get round the bay and into the valley without getting caught!", "Here we are by the bay, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it out of the bay! The police will have to wait for another day!", "Escaped! Through the old town and away!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} round the bay!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line by the bay. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'portobelo.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-portobelo.js (js/data/portobelo.js: var PB_DATA) ----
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

HEAD = """/* Portobelo (theme 'portobelo'): the scenery data for js/world-portobelo.js (metres, origin = the first point of the road (120 m before the start
   line), x east, z south). GENERATED by tools/portobelo/build.py world from tools/portobelo/portobelo.json (tools/proga-podatki.py; docs/proge/portobelo.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open, 1 forest, 2 scrub, 3 settlement; ESA WorldCover, OSM,
   the canopy); far: the surface (100 m cells, +-12 km, bytes of 2 m); bld: OSM buildings within 60 m [x, z, length, width, angle, height
   (0 unknown), kind: 0 house, 1 church, 2 tower, 3 castle, 4 shed, 5 commercial, 6 public, 7 greenhouse, 8 ruin, 9 flats]; walls [0 wall,
   1 retaining, 2 hedge, 3 fence, 4 guard rail, [x, z, ...]]; coast (the land on the left of each line); cliffs (the lower side on the right);
   rail [bridge, tunnel, [x, z, ...]]; marks [label, kind, s, d, outline]; trees [x, z, kind]; bridges [s0, s1] (the road on a bridge);
   piers [outline]: OSM's piers by the road (man_made=pier, area);
   onRoad [s, kind, x]: OSM's nodes on the lap's own ways (kind 0 a marked pedestrian crossing, x 1 on a primary or secondary road; 1 a stop
   sign, 2 a give-way sign, x the lane the line lies across: 1 the lap's own, -1 the oncoming one). Data: © OpenStreetMap contributors (ODbL 1.0: the
   derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence
   and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and
   World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and descriptive labels. */
var PB_DATA = """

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

# OSM's pier in the bay ~50 m left of the road at ~1550 m (way 670927178: man_made=pier, area=yes; no name, no surface): its nodes [lat, lon],
# closed. The local extract (tools/proga-podatki.py) left it out; taken from OSM's API on 9. 12. 2026 (© OpenStreetMap contributors, ODbL 1.0)
PIERS = [[[9.5537822, -79.6591347], [9.5540021, -79.6592759], [9.5539778, -79.6593194], [9.5540075, -79.6593402], [9.5540444, -79.6592859],
          [9.5540764, -79.6592389], [9.5540413, -79.6592143], [9.554017, -79.6592501], [9.5538048, -79.6591056], [9.5537822, -79.6591347]]]

def frame_xz(lat, lon):   # as tools/proga-podatki.py's Frame: metres from (lat0, lon0), x east, z south (WGS84 radii at lat0)
    a, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f); s = math.sin(math.radians(J['lat0'])); w = 1 - e2 * s * s
    M, N = a * (1 - e2) / w ** 1.5, a / math.sqrt(w)
    return [round(math.radians(lon - J['lon0']) * N * math.cos(math.radians(J['lat0'])), 1), round(-math.radians(lat - J['lat0']) * M, 1)]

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
        'piers': [[v for ll in pr for v in frame_xz(*ll)] for pr in PIERS],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'portobelo.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
