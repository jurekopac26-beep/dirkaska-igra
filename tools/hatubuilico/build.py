# Hatubuilico, Vzhodni Timor: the game's files from the track data (tools/hatubuilico/hatubuilico.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/hatubuilico/build.py track   -> js/tracks/hatubuilico.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/hatubuilico/build.py world   -> js/data/hatubuilico.js (the scenery data for js/world-hatubuilico.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/hatubuilico.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'hatubuilico.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)


# ---- past the finish (from 7300 m on): the road itself round its hairpin (OSM way 43699619, highway=unclassified), not the short cut over the footworn
# tracks inside it (OSM ways 1223169563, 1223169562) that the route's shortest path took: there the road lay over itself, 7 m higher ----
RUNOUT = [(-3438.1, 2547.0), (-3426.3, 2563.6), (-3414.4, 2577.8), (-3409.0, 2594.4), (-3418.8, 2595.7), (-3440.0, 2589.4), (-3453.4, 2583.5), (-3476.2, 2577.7), (-3489.8, 2576.7)]
TAIL = 0.9776   # the points here this much closer: the game's line keeps its length (the heights and widths are given as shares of it), so the race stays exactly as it was
def runout():
    k0 = int(round(7300 / STEP)); P = np.vstack([LINE[k0 - 12:k0 + 2], np.array(RUNOUT)])   # (LINE[k0 + 1]: 7305 m, the last point both share)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); q = np.arange(0, d[-1], 1.0)
    F = np.stack([ndimage.gaussian_filter1d(np.interp(q, d, P[:, c]), 3.0, mode='nearest') for c in (0, 1)], 1)   # (the corners rounded as tools/proga-podatki.py: sigma 3 m)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(F, axis=0).T))]); a = 10; n = NP - (k0 - 12 + a)   # the points up to 7290 m stay as they are
    at = STEP * a + STEP * TAIL * np.arange(n)
    LINE[NP - n:] = np.stack([np.interp(at, d, F[:, c]) for c in (0, 1)], 1)
    g, h = grid('dem'); v = sample(g, h, LINE[:, 0], LINE[:, 1], True); w = np.clip((np.arange(NP) - k0) / 14.0, 0, 1)   # its heights: the ground model along it
    e = ndimage.gaussian_filter1d(H * (1 - w) + v * w, 4, mode='nearest'); H[k0:] = (H + (e - H) * np.clip(w * 4, 0, 1))[k0:]

# ---- the hairpin ~1.44 km along the line (OSM ways 660012584 and 1206300752 meet there in a sharp corner; its radius of 6 m laid the two legs of the widened road
# over each other): opened to a radius of ~9 m, the legs apart (the user's choice of 23. 12. 2026). The smoothest curve (the least bending) between the same
# two points and directions at 1405 m and 1475 m, as long as the road it replaces: everything past it stays where it was; up to 4.3 m off OSM's line ----
HAIRPIN = [(-656.3, 162.9), (-653.5, 158.9), (-650.7, 154.8), (-648.9, 150.3), (-648.7, 145.4), (-650.9, 141.0), (-655.0, 138.4), (-659.9, 138.5), (-664.2, 140.9), (-667.4, 144.6), (-669.6, 149.0), (-671.5, 153.5), (-673.7, 157.9)]
def hairpin(): k0 = int(round(1410 / STEP)); LINE[k0:k0 + len(HAIRPIN)] = HAIRPIN   # (1410-1470 m)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 110.0          # the start line on the ridge above the village (the grid lines up behind it, back along the crest)
S1 = 7260.0         # the finish line below the gate to Ramelau, 7.15 km on (the user's choice of 29. 11. 2026; ~190 m of road past it)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths (metres after the start line): a narrow earth-and-stone road (~3-4 m), widened to race width; wider in the tight bends ----
HAIR = [(915, 5.5), (1270, 5.0), (1330, 6.0), (3385, 5.0), (3470, 5.5), (3700, 5.5), (3990, 5.0), (4220, 5.0), (5235, 5.0), (5385, 5.0),
        (5485, 5.0), (6855, 5.0), (7180, 5.0), (7200, 5.0), (7265, 5.5), (7300, 6.0)]   # (d, hw): the bends under 15 m radius (7180 on: past the line)
def widths():
    spans = []   # (a, b, hw): each bend's full width from d-18 to d+18; bends whose ramps would overlap share one span
    for d, hw in HAIR:
        if spans and d - 34 <= spans[-1][1] + 16: a, b, w = spans[-1]; spans[-1] = (a, d + 18, max(w, hw))
        else: spans.append((d - 18, d + 18, hw))
    K = [[-S0, 4.5]]
    for a, b, hw in spans: K += [[a - 16, 4.5], [a, hw], [b, hw], [b + 16, 4.5]]
    end = round(L - S0, 1)
    K = [k for k in K if k[0] < end - 1]; K.append([end, K[-1][1] if K[-1][1] > 4.5 and K[-1][0] > end - 30 else 4.5])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Greben nad vasjo', 0, ['Off the ridge and down into the valley!', 'Along the crest, the whole valley below!']),
    ('Serpentine nad dolino', 800, ['The hairpins above the valley, tight and steep!', 'Down the hairpins, the eucalyptus on the slope!']),
    ('Brod', 3200, ['Through the stream at the bottom!', 'Into the water and out the other side!']),
    ('Hatubuilico', 3535, ['Into the village, the church on the left!', 'Through Hatubuilico, mind the pigs and the hens!']),
    ('Vzpon proti Ramelau', 5200, ['Up the mountain road towards Ramelau!', 'Climbing again, the stones loose under the wheels!']),
    ('Pod Ramelau', 6800, ['Under Ramelau, the highest mountain of the island!', 'The last steep bends below the mountain!']),
]
EN_NAMES = {'Greben nad vasjo': 'Ridge above the Village', 'Serpentine nad dolino': 'Hairpins above the Valley', 'Brod': 'Stream Crossing',
            'Hatubuilico': 'Hatubuilico', 'Vzpon proti Ramelau': 'The Climb to Ramelau', 'Pod Ramelau': 'Below Ramelau'}

DESC = ('Strma ozka cesta iz zemlje in kamenja v gorah Vzhodnega Timorja: z grebena na 2.100 m po serpentinah med evkalipti navzdol do brodu na dnu doline '
        '(1.875 m), skozi vas Hatubuilico s cerkvijo in hišami s pločevinastimi strehami, mimo pokopališča in nato strmo navzgor proti vratom pod Ramelau, '
        'najvišjo goro otoka, do 2.230 m. Vozi se po levi. Svetli gozd evkaliptov, trava, rdeča zemlja, bivoli, konji, prašiči in koze. '
        'Dirka s tekmeci, vožnja na čas, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('A steep, narrow road of earth and stone in the mountains of Timor-Leste: from the ridge at 2,100 m down the hairpins through the eucalyptus to the stream crossing '
           'at the bottom of the valley (1,875 m), through the village of Hatubuilico with its church and tin-roofed houses, past the cemetery and then '
           'steeply up towards the gate below Ramelau, the highest mountain of the island, to 2,230 m. Drive on the left. Open eucalyptus woods, grass, red earth, '
           'buffalo, horses, pigs and goats. A race against rivals, a run against the clock, a duel in the traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [282, 296, 319], 'wet': {'cs': [348, 366, 393]}}   # (the stock rally car on the autopilot x 1.01, 1.06, 1.14; tools/nova-proga.mjs's run)

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'hatubuilico'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Hatubuilico, Vzhodni Timor: the steep earth-and-stone road through the village of Hatubuilico below Ramelau in the mountains of Timor-Leste
  // (docs/proge/hatubuilico.md): from the ridge above the village (~2100 m) down the hairpins through the eucalyptus to the stream crossing at the bottom of
  // the valley (~1875 m), through Hatubuilico (the church, the houses, the cemetery), then up to the gate below Ramelau (~2230 m): %(km)s km of
  // racing. Where the slope falls away from the road: a guardrail or an earth berm keeps every car on it (falling over the edge is Killar's alone).
  // They drive on the left in Timor-Leste: def.leftHand. One card, four ways to drive it (def.modes). Only geographic names.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/hatubuilico/config.json); metres, origin = the
  // first point of the road (the start line 110 m on), x east, z south. GENERATED by tools/hatubuilico/build.py (edit the names, widths and text there).
  // Heights (LU_H): Copernicus DEM GLO-30, smoothed; every 5 m from points[0], decimetres above the sea. Widths: the narrow road widened to race
  // width, wider in the hairpins. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xcdd6d6, sun: 0xfff0d6, sunI: 1.22, sky: 0x8db2d8, gnd: 0x6b6440, hemiI: 0.64, tint: [1.02, 1.0, 0.96], sat: 1.06, sunOff: [45, 120, -40], split: [[0.97, 1.0, 1.04], [1.04, 1.0, 0.95]] },   // Hatubuilico: a dry-season morning at 2000 m in the tropics, the sun high, a thin haze rising from the valleys
    say: 'Hatubuilico',
    zivali: { a: ['buffalo', 'horse', 'goatW', 'pig', 'hen'], t: ['pigsty', 'trough'], open: true },   // the village's animals: water buffalo, the small Timor ponies, goats, pigs and hens
    id: 'hatubuilico', name: 'Hatubuilico, Vzhodni Timor', theme: 'hatubuilico', open: true, leftHand: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1, halfWidth: 4.5,
    desc: %(desc)s,
    en: { name: 'Hatubuilico, Timor-Leste', desc: %(desc_en)s, escTo: 'To Ramelau' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    maxRivals: 80,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~190 m of road past the line
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.55, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 6,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): [car, van, bus, motorbike, truck] and a cyclist every so many metres each way;
    // a mountain road in Timor-Leste: motorbikes and pick-ups, the minibuses of the villages, a few lorries
    traffic: { mix: [0.14, 0.38, 0.08, 0.3, 0.1], bike: 9000 },
    // the police of the run (their patrol cars: the label on the band along both sides, its colour, the text's): generic, no agency's name or badge
    police: { label: 'POLICE', band: '#1d4f91', text: '#ffffff' }, escTo: 'Proti Ramelau',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines }; the HUD's English: js/lang.js, Lang.place)
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, a steep road of earth and stone in the mountains of Timor, and you start {grid}.", "Here we are on the ridge above Hatubuilico. Down to the stream crossing, up to Ramelau, and you line up {grid}."],
      goPass: ["And away they go down the ridge!", "And they're off! Down into the valley!", "The race is on! Next stop, the stream crossing!"],
      introPassTT: ["Welcome to {track}! Just you, the stones and the clock.", "Here we are on the ridge. {cps} checkpoints down the valley and up to Ramelau."],
      goPassTT: ["Green light! The clock is running!", "Go! Down the hairpins to the stream crossing!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to the gate below Ramelau wins!", "Here we are above Hatubuilico. A duel with {rival} past the pick-ups and the motorbikes. Keep left!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get to the mountain without getting caught!", "Here we are on the ridge, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it to the mountain! The police will have to wait for another day!", "Escaped! Through the village and away up the mountain!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} from the ridge to Ramelau!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line below the mountain. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'hatubuilico.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm; widths', widths())

# ---- the scenery data for js/world-hatubuilico.js (js/data/hatubuilico.js: var HB_DATA) ----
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

HEAD = """/* Hatubuilico (theme 'hatubuilico'): the scenery data for js/world-hatubuilico.js (metres, origin = the first point of the road (110 m before the
   start line), x east, z south). GENERATED by tools/hatubuilico/build.py world from tools/hatubuilico/hatubuilico.json (tools/proga-podatki.py;
   docs/proge/hatubuilico.md). dem: the ground (Copernicus DEM GLO-30 less the canopy; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form: lo 1640 m, 5 m steps); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open (grass, fields), 1 trees (the
   eucalyptus woods: ESA WorldCover trees or a canopy over 3 m), 2 scrub, 3 the village; ESA WorldCover, the Meta / WRI canopy height, OSM); far:
   the surface (200 m cells, +-12 km, bytes: 400 + 10 v m); bld: OSM buildings [x, z, length, width, angle, s, d]; church: the church's [x, z,
   length, width, angle, outline]; water (OSM streams [x, z, ...]); fords [s]: where a stream crosses the road (m along the line); bridge [s0, s1];
   paths (OSM's tracks and lanes off the road); marks [label, kind, s, d, outline]. Data: © OpenStreetMap contributors (ODbL 1.0: the derived data
   here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH
   2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); the canopy height:
   Meta and the World Resources Institute (CC BY 4.0). Only geographic and descriptive labels. */
var HB_DATA = """

def dist_line(pts):
    p = np.array(pts).reshape(-1, 2); return float(np.sqrt(((p[:, None, :] - LINE[None]) ** 2).sum(-1)).min())

CHURCH = 9   # (J['bld'][9]: the church of Hatubuilico, its outline in J['bldOutline'])

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 32 m cells, 5 m steps from 1640 m (the valleys at ~1670 m, Ramelau's shoulders to ~2870 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 1640.0, 5.0; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.35, b64=b64bytes(dem))
    # land cover: 16 m cells; the open eucalyptus woods (1) where WorldCover has trees or the canopy stands over 3 m, scrub (2), the village (3), grass (0)
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | (lu == 8)] = 2
            cls[(wc == 10) | (ch > 3) | (lu == 9)] = 1
            cls[(wc == 50) | (lu == 1) | (lu == 2)] = 3
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (100 m cells, +-12 km) max-pooled to 200 m, 10 m steps from 400 m (the low valleys to the top of Ramelau)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=400, step=10, b64=b64bytes(np.clip(np.round((fh - 400) / 10), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    ol = {o[0]: o[1] for o in J['bldOutline']}
    cb = J['bld'][CHURCH]
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[7], b[8]] for k, b in enumerate(J['bld']) if k != CHURCH],
        'church': [cb[0], cb[1], cb[2], cb[3], round(cb[4], 3), pl(ol[CHURCH])],
        'water': [pl(w[3]) for w in J['water'] if dist_line(w[3]) < 400],
        'fords': [3310], 'bridge': [round(v, 1) for v in J['bridges'][0]],
        'paths': [pl(r[8]) for r in J['roads'] if r[0] in ('track', 'path', 'residential', 'unclassified', 'tertiary', 'service') and dist_line(r[8]) < 200],
        'marks': [[m[0], m[2], m[3], m[4], pl(m[5])] for m in J['landmarks']],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'hatubuilico.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    runout(); hairpin()
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
