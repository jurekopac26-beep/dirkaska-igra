# Livorno, Italija: the game's files from the track data (tools/livorno/livorno.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/livorno/build.py track   -> js/tracks/livorno.js (centre line, heights, widths, names, the 100-car race)
#   python3 -I tools/livorno/build.py world   -> js/data/livorno.js (the scenery data for js/world-livorno.js)
# Edit the track's names, widths and description here, not in the generated files. Plan and decisions: docs/proga-livorno.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'livorno.json')))
# OpenStreetMap's stop and give-way signs by the lap and the roundabout's exit to the north (osm-dodatek.json, the decision of 8. 12. 2026, #657)
DOD = json.load(open(os.path.join(HERE, 'osm-dodatek.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return int(round(s / STEP)) % NP
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

# ---- the centre line for the game: the roundabout on Via di Montenero straightened (1922 had none: decision 4 in the plan) ----
def game_line():
    P = LINE.copy()
    S = np.stack([ndimage.gaussian_filter1d(P[:, 0], 8, mode='wrap'), ndimage.gaussian_filter1d(P[:, 1], 8, mode='wrap')], 1)
    s = np.arange(NP) * STEP
    def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
    w = np.minimum(sstep(1800, 1860, s), sstep(1990, 1930, s))
    return P * (1 - w[:, None]) + S * w[:, None]

# ---- half widths by road (metres after the start line): the real roads' widths kept in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (0, 178, 6.0),         # the seafront road (Viale Italia) by the terrace
    (178, 1022, 4.6),      # the streets of Ardenza
    (1022, 3199, 5.0),     # Via di Montenero
    (3199, 11597, 4.6),    # the provincial road SP9: Via del Castellaccio, Via della Porcigliana, Via di Quercianella
    (11597, 17195, 5.4),   # Via del Littorale, the coast road
    (17195, 17437, 4.6),   # Via dei Bagni in Antignano
    (17437, L, 6.0),       # Viale di Antignano, the seafront to the line
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > 0 else 0), 1), hw]); K.append([round(b - (12 if b < L else 0), 1), hw])
    return K

# ---- names on the HUD ([label, s, the commentator's lines]): only places and plain descriptions (docs/proga-livorno.md, Pravna varnost) ----
NAMES = [
    ('Terasa ob morju', 175, ['Right at the seafront terrace, into the streets of Ardenza!', 'Off the seafront and into Ardenza!', 'Past the pines of the seafront park and into town!']),
    ('Ardenza Terra', 860, ['Ardenza Terra, right by the railway!', 'Through Ardenza Terra!']),
    ('Pod železnico', 1120, ['Under the railway and up the hill!', 'Under the railway bridge, the climb begins!', 'Under the coast line, and the road tilts up!']),
    ('Montenero', 3200, ['Montenero, left off the main road!', 'Up to Montenero, past the cemetery!', 'Montenero, the sanctuary up on the hill!']),
    ('Savolano', 4440, ['Savolano, and the hairpins are next!', 'Through Savolano!']),
    ('Lasnice Savolano', 4560, ['Into the hairpins above Savolano!', 'Hairpin after hairpin above Savolano!', 'Tight hairpins through the macchia above Savolano!']),
    ('Stolp Castellaccio', 6700, ['Past the old tower on the ridge!', 'Up on the ridge by the tower!', 'The ridge at two hundred and eighty-seven metres, the sea far below!']),
    ('Castellaccio', 7460, ['Castellaccio, the top of the lap!', 'Over the top at Castellaccio!', 'Castellaccio! Watch for boar on these hill roads!']),
    ('Vzhodna lasnica', 8470, ['The east hairpin, hard on the brakes!', 'Round the east hairpin!']),
    ('Le Piagge', 9276, ['Down through Le Piagge!', 'Le Piagge, flowing downhill now!']),
    ('Pian della Pineta', 9956, ['Through the pines at Pian della Pineta!', 'Pian della Pineta, deep in the woods!', 'Under the umbrella pines at Pian della Pineta!']),
    ('Lasnici nad Romitom', 11040, ['Two hairpins down to the sea at Romito!', 'The Romito hairpins, mind the drop!']),
    ('Romito', 11600, ['Romito! Onto the coast road!', 'Down to the sea at Romito!', 'Romito, sandstone cliffs and the open sea!']),
    ('Calafuria', 13937, ['Calafuria, past the old watchtower!', 'Over the bridge at Calafuria!', 'Calafuria, the old coastal watchtower on its rock!']),
    ('Boccale', 14639, ['Boccale, the castle on the rocks below!', 'Along the cliffs at Boccale!', 'Boccale, the road high above the coves!']),
    ('Miramare', 15161, ['Miramare, the long straight to Antignano!', 'Flat out past Miramare!']),
    ('Antignano', 16852, ['Into Antignano!', 'Antignano, the town by the sea!', 'Antignano, villas and the seafront!']),
    ('Grad Antignano', 17195, ['Left at the old castle in Antignano!', 'Round the castle corner!']),
    ('Ardenza', 18400, ['Along the sea to Ardenza and the line!', 'Back to Ardenza, the finish is near!']),
]
EN_NAMES = {'Terasa ob morju': 'Seafront Terrace', 'Pod železnico': 'Under the Railway', 'Lasnice Savolano': 'Savolano Hairpins', 'Stolp Castellaccio': 'Castellaccio Tower',
            'Vzhodna lasnica': 'East Hairpin', 'Lasnici nad Romitom': 'Romito Hairpins', 'Grad Antignano': 'Antignano Castle'}

DESC = ('Stara cestna proga ob Livornu (1922–1930) po današnjih cestah: od morja v Ardenzi skozi Montenero in Savolano na greben pri Castellacciu (287 m), '
        'skozi borov gozd navzdol do morja pri Romitu in ob pečinah skozi Calafurio in Antignano nazaj. En krog, 19,1 km, 100 avtov z letečim štartom.')
DESC_EN = ('The old road course by Livorno (1922-1930) on today\'s roads: from the sea at Ardenza through Montenero and Savolano up to the ridge at Castellaccio (287 m), '
           'down through the pines to the sea at Romito and back along the cliffs through Calafuria and Antignano. One lap, 19.1 km, 100 cars from a flying start.')

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = game_line()
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    hk = H[::2]; lvh = ','.join(str(int(round(v * 10))) for v in hk)   # every 10 m, decimetres above the sea
    names = []
    for lab, s, lines in NAMES:
        x, z = float(P[sidx(s), 0]), float(P[sidx(s), 1])
        names.append('      [%s, %s, %s, %s],' % (json.dumps(lab, ensure_ascii=False), f1(round(x, 1)), f1(round(z, 1)), json.dumps(lines)))
    brO = [xz((a + b) / 2) for a, b in J['bridges'] if b - a > 20]
    brU = [xz(e[0]) for e in J['over'] if e[1] == 'rail'][:1]
    src = '''/* Track definition 'livorno'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Livorno, Italy: the old road course of 1922-1930 by Livorno on today's roads, one lap clockwise (docs/proga-livorno.md): the start on the seafront
  // road on the bridge over the Rio Ardenza by the seafront terrace (Ardenza Mare), the streets of Ardenza, under the railway, Via di Montenero, the
  // provincial road SP9 (Via del Castellaccio, Via della Porcigliana past Savolano and its hairpins, Via di Quercianella over the ridge at
  // Castellaccio and down through the pines to the coast at Romito), the coast road along the cliffs (Via del Littorale: Calafuria, Boccale,
  // Miramare), Antignano past its castle and the seafront back to the line: %(km)s km (the reports of the time said 22.5 km: the roads have changed).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/livorno/config.json), the corners rounded
  // (sigma 3 m), the roundabout of today on Via di Montenero straightened; metres, origin = the start line, x east, z south. GENERATED by
  // tools/livorno/build.py (edit the names, widths and text there).
  // Heights (LV_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height) and the buildings (OSM), smoothed, the grades at most
  // 12 %%, the bridges straight from bank to bank; every 10 m from the start line, decimetres above the sea (the start 3.8 m, the ridge 287 m).
  // Widths: the real roads' in proportion, widened to race width (the seafront 12 m, the coast road 10.8 m, Via di Montenero 10 m, the provincial
  // road and the streets 9.2 m). The names: places and plain descriptions only (no names of people, events or firms).
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const LV_H = [%(lvh)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xcad8e2, sun: 0xfff0d6, sunI: 1.26, sky: 0x98c0ea, gnd: 0x5a5a3a, hemiI: 0.64, tint: [1.02, 1.0, 0.96], sat: 1.08, haze: 0.18, hazeCol: [1, 0.86, 0.66], sunOff: [-88, 80, 36], split: [[0.96, 1.0, 1.05], [1.04, 1.0, 0.95]] },   // the Tuscan coast on a clear summer afternoon: the sun over the sea in the west-south-west (the ridge's pines throw their shadows across the road down to Romito), a warm sea haze along the cliffs, the dark green of the pines and the macchia
    say: 'Livorno', rainP: 0.2,
    cloudTh: 0.14,   // (as the Italian circuits: a dry summer, few clouds; rainP: about 75 days of rain a year, most in October and November: docs/proge/livorno.md)
    id: 'livorno', name: 'Livorno, Italija', theme: 'livorno', laps: 1, halfWidth: 5.0,
    desc: %(desc)s,
    en: { name: 'Livorno, Italy', desc: %(desc_en)s },
    // (Monti Livornesi: boar on the hill roads, fox; magpies; picnic spots and signposts in the park; not a town course: no city, the decision of
    // 4. 12. on #1311, so no town's traffic and pigeons heard the whole 19 km and the animals as on any road)
    zivali: { a: ['boar', 'fox', 'magpie'], t: ['picnic', 'signPost', 'logPile'] },
    start: [0, 0], runoff: 0.42, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, gradeForce: true, elevSmooth: 16, realKm: %(km)s,   // (an old road: no kerbs, no gravel traps)
    rivals: 20,   // a full field (Core: 20 rivals at least, the tests' races)
    raceRivals: 99, flyStart: true,   // the game's Circuit race here: 99 rivals (100 cars) from a flying start along the seafront, as at Nürburg (game.js newRace)
    // the commentator's own welcome (game.js ownLine: one lap, not an open road)
    comm: {
      introOne: ["Welcome to {track}! One lap of nineteen kilometres, from the sea up to the ridge and back along the cliffs, and you start {grid}.", "Here we are on the seafront at Ardenza. One lap of the old road course by Livorno, {cars} cars, and you line up {grid}.", "Welcome to {track}! Up through Montenero to the ridge at Castellaccio, down through the pines to the coast. One lap, and you start {grid}."],
    },
    elev: LV_H.map((h, i) => [i / LV_H.length, h / 10]),
    widths: %(widths)s,
    // the bridges: the road over the coves of the coast and the streams (brO), the railway over the road in Ardenza (brU); the world builder draws them
    brO: %(brO)s, brU: %(brU)s,
    // places and corners on the HUD ([label, x, z, the commentator's lines]; the descriptive labels have their English in js/lang.js)
    names: [
%(names)s
    ],
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % (L / 1000), lvh=lvh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), widths=json.dumps(widths()),
           brO=json.dumps(brO), brU=json.dumps(brU), names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'livorno.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points,', len(hk), 'heights')

# ---- the scenery data for js/world-livorno.js (js/data/livorno.js: var LV_DATA) ----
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

HEAD = """/* Livorno (theme 'livorno'): the scenery data for js/world-livorno.js (metres, origin = the start line, x east, z south). GENERATED by
   tools/livorno/build.py world from tools/livorno/livorno.json (tools/proga-podatki.py; docs/proga-livorno.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open, 1 forest, 2 scrub, 3 settlement; ESA WorldCover, OSM,
   the canopy); far: the surface (100 m cells, +-12 km, bytes of 2 m); bld: OSM buildings within 60 m [x, z, length, width, angle, height
   (0 unknown), kind: 0 house, 1 church, 2 tower, 3 castle, 4 shed, 5 commercial, 6 public, 7 greenhouse, 8 ruin, 9 flats]; walls [0 wall,
   1 retaining, 2 hedge, 3 fence, 4 guard rail, [x, z, ...]]; coast (the land on the left of each line); cliffs (the lower side on the right);
   rail [bridge, tunnel, [x, z, ...]]; marks [label, kind, s, d, outline]; trees [x, z, kind]; bridges [s0, s1] (the road on a bridge);
   onRoad [s, kind, x]: OSM's nodes on the lap's own ways (kind 0 a marked pedestrian crossing, x 1 on a primary or secondary road; 1 a stop
   sign, 2 a give-way sign, x the lane the line lies across: 1 the lap's own, -1 the oncoming one);
   side [s, side (1 right, -1 left), class (0 service or track, 1 residential or unclassified, 2 tertiary, 3 secondary or primary), width (m), one
   way, end (0 fades into the ground, 1 joins another of these roads), [x, z, ...]]: the roads that meet the lap, their first ~60 m from the
   junction (OSM; no names), for World.cesta.stranske (appearance only);
   lamps [x, z]: OSM's street lamps within 30 m; stops [s, side, distance from the centre line, shelter]: OSM's bus stops within 30 m.
   Data: © OpenStreetMap contributors (ODbL 1.0: the
   derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence
   and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and
   World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and descriptive labels. */
var LV_DATA = """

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

# ---- the roads that meet the lap (OSM, the track data's `side`): appearance only, for World.cesta.stranske (docs/realizem.md, package E) ----
SIDE_CLASS = {'service': 0, 'track': 0, 'residential': 1, 'unclassified': 1, 'living_street': 1, 'tertiary': 2, 'tertiary_link': 2,
              'secondary': 3, 'secondary_link': 3, 'primary': 3, 'primary_link': 3, 'trunk': 3, 'trunk_link': 3}
SIDE_W = [3.5, 5.5, 6.25, 7.25]   # the carriageway's real width by class (m), where OSM gives neither lanes nor a width, and one lane
LANE_W = 3.25                     # (m): as tools/cesta/izvoz.py (the decision of 23. 11. 2026, docs/realizem/paket-e.md)
def real_width(lanes, width):   # the lap's own way in OSM (tools/cesta/izvoz.py tag_width): its width, then its lanes, else None
    try:
        f = float(str(width).replace(',', '.').split()[0])
        if 2.5 <= f <= 30: return f
    except (ValueError, IndexError): pass
    try:
        n = float(str(lanes).split(';')[0])
        if n >= 1: return n * LANE_W
    except ValueError: pass
    return None
def lap_scale():
    """The lap's width in the game (WIDTHS) over its real width in OSM, the median over its ways (tools/cesta/izvoz.py road_scale): the
    road widened for the race widens its side roads by as much, from 1.25 on and at most twice."""
    real = [f for f in ((real_width(w[4], w[5]) or SIDE_W[SIDE_CLASS[w[3]]] if w[3] in SIDE_CLASS else None) for w in J['ways']) if f]
    hw = [next((h for a, b, h in WIDTHS if a <= s < b), WIDTHS[-1][2]) for s in np.arange(0, L, STEP)]
    k = 2 * float(np.median(hw)) / float(np.median(real))
    return round(min(2.0, k), 2) if k >= 1.25 else 1.0
SIDE_K = lap_scale()
def side_width(cls, v, oneway):
    try: f = float(str(v).replace(',', '.'))
    except ValueError: f = 0
    if f >= 3 and (cls <= 1 or f > 4): w = f               # a width in metres (the field is OSM's lanes, or its width where there are none)
    elif f >= 1: w = f * LANE_W                            # lanes
    else: w = SIDE_W[cls] * (0.8 if oneway else 1)
    return round(min(16.0, max(3.0, w * SIDE_K)), 1)

def sign_at(P):
    """OpenStreetMap's sign at a side road's mouth: 1 a stop, 2 a give way, 0 none (the nearest of DOD['signs'] within 2 m of the road's
    line and 12 m of the lap's junction along it; a sign farther up the road belongs to another junction)"""
    best = (2.0, 0)
    for x, z, k in DOD['signs']:
        acc = 0.0
        for i in range(len(P) - 1):
            a, b = P[i], P[i + 1]; ex, ez = b[0] - a[0], b[1] - a[1]; l = math.hypot(ex, ez) or 1e-9
            t = max(0.0, min(1.0, ((x - a[0]) * ex + (z - a[1]) * ez) / (l * l))); d = math.hypot(a[0] + ex * t - x, a[1] + ez * t - z)
            if d < best[0] and acc + t * l <= 12.0: best = (d, k)
            acc += l
            if acc > 12.0: break
    return best[1]

def side_roads(stats=None):
    from scipy.spatial import cKDTree
    G = game_line(); K = 5; Gn = np.vstack([G, G[:1]])
    D = np.concatenate([Gn[i] + (Gn[i + 1] - Gn[i]) * (np.arange(K) / K)[:, None] for i in range(NP)])   # the game's centre line, a point each metre
    tree = cKDTree(D); nd = len(D); st = STEP / K
    Tn = np.roll(D, -3, 0) - np.roll(D, 3, 0); Tn /= np.hypot(Tn[:, 0], Tn[:, 1])[:, None]
    hw_at = lambda s: next((w for a, b, w in WIDTHS if a <= s < b), 5.0)
    dist = lambda a, b: float(np.hypot(a[0] - b[0], a[1] - b[1]))
    circ = lambda a, b: min(abs(a - b), L - abs(a - b))
    def near(p):   # the distance from the centre line and the metres after the start line there
        d, k = tree.query(p); return float(d), float(k * st)
    plen = lambda P: sum(dist(P[i + 1], P[i]) for i in range(len(P) - 1))
    def clip(P, m):   # the first m metres
        out = [P[0]]; acc = 0.0
        for i in range(1, len(P)):
            l = dist(P[i], P[i - 1])
            if acc + l >= m:
                if m - acc > 0.05: out.append(P[i - 1] + (P[i] - P[i - 1]) * ((m - acc) / max(l, 1e-9)))
                return out
            acc += l; out.append(P[i])
        return out
    def walk(P):   # a point each metre of the way: the index is the metres from the junction
        out = [P[0]]; acc = 0.0; nxt = 1.0
        for i in range(1, len(P)):
            l = dist(P[i], P[i - 1])
            while nxt <= acc + l + 1e-9: out.append(P[i - 1] + (P[i] - P[i - 1]) * ((nxt - acc) / max(l, 1e-9))); nxt += 1.0
            acc += l
        return out
    # OSM splits the ways: a short piece goes on along the way that continues it (the other roads within 60 m, never a carriageway alongside)
    ends = {}
    for r in J['roads']:
        if r[0] not in SIDE_CLASS or r[7] or r[3]: continue
        Q = np.array(r[8], float).reshape(-1, 2)
        if len(Q) < 2: continue
        for rev in (0, 1):
            e = Q[-1] if rev else Q[0]; ends.setdefault((int(round(e[0] * 5)), int(round(e[1] * 5))), []).append(Q[::-1] if rev else Q)
    def carry(P):
        for _ in range(6):
            if plen(P) >= 64: break
            e = P[-1]; d0 = P[-1] - P[-2]; d0 = d0 / max(1e-9, float(np.hypot(*d0))); best = None; kx, kz = int(round(e[0] * 5)), int(round(e[1] * 5))
            for ax in (-1, 0, 1):
                for az in (-1, 0, 1):
                    for Q in ends.get((kx + ax, kz + az), []):
                        if dist(Q[0], e) > 0.25: continue
                        d1 = Q[1] - Q[0]; c = float(np.dot(d0, d1)) / max(1e-9, float(np.hypot(*d1)))
                        if c > 0.5 and (best is None or c > best[0]): best = (c, Q)
            if best is None: break
            P = P + [q for q in best[1][1:]]
        return P
    cand = []; why = {}
    def drop(k): why[k] = why.get(k, 0) + 1
    # the roundabout's exit to the north: OSM's ring from the lap's junction, then the exit (one-way, away from the ring: nobody comes to the
    # lap from it, no paint at its mouth); it is the only road off the ring the straightened lap keeps
    RX = DOD['ring_exit']; extra = [(None, None, None, RX['hw'], RX['lanes'], RX['oneway'], '', RX['flat'])]
    for s_, sd_, ang_, hw, lw, ow, name, fl in list(J['side']) + extra:
        ring_exit = s_ is None
        if hw not in SIDE_CLASS: drop('path'); continue
        P = clip(carry([np.array(p) for p in np.array(fl, float).reshape(-1, 2)]), 64.0); d0, s0 = near(P[0]); hw0 = hw_at(s0)
        if s0 < 150 or s0 > L - 330: drop('start'); continue                              # the start: the white wall, the fence and the crowd
        if any(a - 6 <= s0 <= b + 6 for a, b in J['bridges']): drop('bridge'); continue   # no junction on a bridge
        if 1800 < s0 < 1990 and not ring_exit: drop('ring'); continue                                       # the roundabout that game_line() straightens (1922 had none): its ring goes
        cls = SIDE_CLASS[hw]; w = side_width(cls, lw, ow)
        W = walk(P); N_ = [near(p) for p in W]; left = False; ret = None
        for k, (d, s) in enumerate(N_):   # away from the lap (its own width clear of the edge), then back at it
            if not left: left = d > hw0 + 6 + w / 2
            elif d < hw_at(s) + 3 + w / 2: ret = (k, s); break
        if ret and circ(ret[1], s0) < 200: drop('loop'); continue                         # a ring, a lay-by, a carriageway alongside
        cut = len(W) if ret is None else max(0, ret[0] - 8)                               # a road to another part of the lap stops short of it
        if cut - 1 < 14 or max(d for d, s in N_[:cut]) < hw0 + 10: drop('link' if ret else 'short'); continue   # never really leaves the roadside
        # the side and the mouth's length along the lap, in the lap's own frame at the junction
        k0 = int(round(s0 / st)) % nd; tk = Tn[k0]; o = 0.0
        for k in (12, 20, 30, cut - 1):
            q = W[min(cut - 1, k)] - D[k0]; o = float(-tk[1] * q[0] + tk[0] * q[1])
            if abs(o) > hw0 + 1: break
        q = W[min(cut - 1, 12)] - W[0]; sn = abs(float(tk[0] * q[1] - tk[1] * q[0])) / max(1e-9, float(np.hypot(q[0], q[1])))
        sd = 1 if o > 0 else -1
        cand.append(dict(s=s0, side=sd, osm=sd if ring_exit else int(sd_), rx=ring_exit, cls=cls, w=w, ow=int(ow), P=P, W=W, N=N_, hw0=hw0, cut=cut, cut0=cut, end=0, mouth=w / max(0.45, sn)))
    # the higher class first, then the longer road: two mouths on the same side that would run into each other leave one; a road that runs into
    # another of these roads ends there (end 1), and so does the other one where it is met at its tip
    cand.sort(key=lambda e: (-e['cls'], -e['cut'])); out = []
    for e in cand:
        if any(f['side'] == e['side'] and circ(e['s'], f['s']) < (e['mouth'] + f['mouth']) / 2 + 7 for f in out): drop('pair'); continue
        hit = None
        if out:
            A = [(f, k) for f in out for k in range(8, f['cut'])]; tr = cKDTree(np.array([f['W'][k] for f, k in A]))
            for k in range(8, e['cut']):
                p = e['W'][k]; d, j = tr.query(p); f, kf = A[j]
                if d > f['w'] / 2 + 1.5: continue
                t = f['W'][min(kf + 1, len(f['W']) - 1)] - f['W'][kf - 1]; t = t / max(1e-9, float(np.hypot(t[0], t[1]))); q = p - f['W'][kf]
                u = float(t[0] * q[0] + t[1] * q[1]); v = float(-t[1] * q[0] + t[0] * q[1])
                if abs(v) < f['w'] / 2 - 0.3 and (kf < f['cut'] - 1 or u <= 0.5): hit = (k, f, kf); break   # its centre on the other road (a square end past the tip is none)
        if hit:
            k, f, kf = hit
            if k < 14 or max(d for d, s in e['N'][:k + 1]) < e['hw0'] + 10: drop('meet'); continue   # too short to that point
            e['cut'] = k + 1; e['end'] = 1
            if kf >= f['cut'] - 6: f['cut'] = min(f['cut'], kf + int(math.ceil(e['w'] / 2)) + 1); f['end'] = 1   # met in its last metres: a corner, no fading end beyond it
        out.append(e)
    out.sort(key=lambda e: e['s']); rows = []
    for e in out:
        Pc = clip(e['P'], float(e['cut'] - 1)); keep = [Pc[0]]   # the corners that matter (0.8 m apart), the end always
        for i in range(1, len(Pc)):
            if dist(Pc[i], keep[-1]) >= 0.8: keep.append(Pc[i])
            elif i == len(Pc) - 1 and len(keep) > 1: keep[-1] = Pc[i]
        row = [round(e['s'], 1), e['side'], e['cls'], e['w'], e['ow'], e['end'], [round(float(v), 1) for p in keep for v in p]]
        z = 3 if e['rx'] else sign_at(keep)
        if z: row.append(z)
        rows.append(row)
    if stats is not None:
        stats.update(dict(signs=[sum(1 for r in rows if len(r) > 7 and r[7] == z) for z in (1, 2, 3)], kept=len(out), dropped=why, classes=[sum(1 for e in out if e['cls'] == c) for c in range(4)], metres=sum(e['cut'] - 1 for e in out),
                          joined=sum(e['end'] for e in out), shortened=sum(1 for e in out if e['cut'] < e['cut0']), side_differs=sum(1 for e in out if e['side'] != e['osm'])))
    return rows

def build_world():
    P = game_line(); M = 800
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
    SS = {}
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
        'side': side_roads(SS),
        'lamps': [[round(float(x), 1), round(float(z), 1)] for x, z in J['lamps']],
        'stops': [[int(e[0]), int(e[1]), round(float(e[2]), 1), int(e[3])] for e in J['stops']],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'livorno.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    print('  side roads', SS)
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
