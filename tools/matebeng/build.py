# Matebeng, Lesoto: the game's files from the track data (tools/matebeng/matebeng.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/matebeng/build.py track   -> js/tracks/matebeng.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/matebeng/build.py world   -> js/data/matebeng.js (the scenery data for js/world-matebeng.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/matebeng.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'matebeng.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 164.0          # the start line, 50 m past the ford of the Matebeng (the grid lines up behind it, through the ford)
S1 = S0 + 4800.0    # the finish line, 4.8 km on, below the last of the eastern hairpins (the user's choice of 29. 11. 2026; ~180 m of road past it)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths (metres after the start line): a single-track stony road (~3.5-4 m), widened to race width; wider in the tight hairpins ----
HAIR = [(221, 5.0), (631, 5.5), (1276, 5.5), (3011, 5.5), (3246, 5.0), (3531, 5.5), (3736, 5.0), (4226, 5.0), (4556, 5.5), (4756, 5.0)]   # (d, hw): the bends under 15 m radius
def widths():
    K = [[-S0, 4.5]]
    for d, hw in HAIR: K += [[d - 34, 4.5], [d - 18, hw], [d + 18, hw], [d + 34, 4.5]]
    K.append([round(L - S0, 1), 4.5])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Brod Matebenga', 0, ['Out of the water and up the stones!', 'Through the water and away up the pass!']),
    ('Zahodni serpentini', 560, ['The western hairpins, tight and stony!', 'Hairpin after hairpin, up the grass slope!']),
    ('Lekhalo la Matebeng', 1926, ['Over the saddle at nearly three thousand metres!', 'The mast and the panels on the saddle, the top of the pass!']),
    ('Vzhodni serpentini', 2980, ['Down the eastern hairpins, the drop on the outside!', 'The valley a long way below, keep it on the stones!']),
]
EN_NAMES = {'Brod Matebenga': 'Matebeng Crossing', 'Zahodni serpentini': 'Western Hairpins', 'Lekhalo la Matebeng': 'Matebeng Saddle', 'Vzhodni serpentini': 'Eastern Hairpins'}

DESC = ('Kamnita makadamska cesta čez prelaz Matebeng v gorovju Maloti na vzhodu Lesota: od brodu Matebenga na 2.780 m po serpentinah travnatega '
        'pobočja na sedlo Lekhalo la Matebeng (2.960 m) z oddajnikom in sončnimi celicami, nato po vzhodnih serpentinah ob prepadu navzdol do 2.725 m. '
        'Vozi se po levi. Gore brez dreves, šopi trave, bazaltne skale, ovce, koze in poniji. Dirka s tekmeci, vožnja na čas, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('The stony gravel road over the Matebeng Pass in the Maloti Mountains of eastern Lesotho: from the Matebeng river crossing at 2,780 m up the hairpins '
           'of the grass slope to the Matebeng Saddle (2,960 m) with its mast and solar panels, then down the eastern hairpins along the drop to 2,725 m. '
           'Drive on the left. Treeless mountains, tussock grass, basalt rocks, sheep, goats and ponies. A race against rivals, a run against the clock, '
           'a duel in the traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [180, 189, 203], 'wet': {'cs': [221, 232, 250]}}   # (autopilot 178.2 s, wet 219.2 s; no winter set, as on the other gravel tracks: in the snow the autopilot sticks on the stones)

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'matebeng'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Matebeng, Lesoto: the stony track over the Matebeng Pass in the Maloti Mountains of eastern Lesotho (docs/proge/matebeng.md): from the river crossing
  // of the Matebeng (~2780 m) up the western hairpins to the saddle Lekhalo la Matebeng (~2960 m: a lattice mast, two rows of solar panels, a
  // hut in a fence, a bare rock), then down the eastern hairpins along the drop to ~2725 m: %(km)s km of racing. The drop on the valley side: a
  // guardrail and the track's wall keep every car on the road (falling over the edge is Killar's alone; the user's choice of 29. 11. 2026). They
  // drive on the left in Lesotho: def.leftHand. One card, four ways to drive it (def.modes). Only geographic names.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/matebeng/config.json); metres, origin = the
  // first point of the road (the start line 164 m on), x east, z south. GENERATED by tools/matebeng/build.py (edit the names, widths and text there).
  // Heights (LU_H): Copernicus DEM GLO-30, smoothed; every 5 m from points[0], decimetres above the sea. Widths: the single-track road widened to
  // race width, wider in the hairpins. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xd4dce6, sun: 0xfff4e0, sunI: 1.34, sky: 0x7fa9e0, gnd: 0x7a6e4a, hemiI: 0.58, tint: [1.01, 1.0, 0.97], sat: 1.04, sunOff: [-60, 105, -70], split: [[0.96, 1.0, 1.06], [1.05, 1.0, 0.94]] },   // Matebeng: the thin clear air at 2900 m on a dry winter afternoon, the sun high in the north over the blond grass
    say: 'the Matebeng Pass',
    zivali: { a: ['sheep', 'goatW', 'horse'], t: [], open: true },   // the herds of the Maloti: sheep, goats and the Basotho ponies (no herders' huts within 60 m in OSM but the saddle's)
    id: 'matebeng', name: 'Matebeng, Lesoto', theme: 'matebeng', open: true, leftHand: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1, halfWidth: 4.5,
    desc: %(desc)s,
    en: { name: 'Matebeng, Lesotho', desc: %(desc_en)s, escTo: 'To the valley' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    maxRivals: 80,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~180 m of road past the line
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.55, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 6,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): [car, van, bus, motorbike, truck] and a cyclist every so many metres each way;
    // a remote 4x4 track: mostly pick-ups, a few cars and lorries, hardly a bus, no cyclists to speak of
    traffic: { mix: [0.25, 0.45, 0.04, 0.1, 0.16], bike: 8000 },
    // the police of the run (their patrol cars: the label on the band along both sides, its colour, the text's): generic, no agency's name or badge
    police: { label: 'POLICE', band: '#1d4f91', text: '#ffffff' }, escTo: 'V dolino',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines }; the HUD's English: js/lang.js, Lang.place)
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, a stony track at nearly three thousand metres and a drop on the outside, and you start {grid}.", "Here we are at the Matebeng river crossing. Up to the saddle and down the hairpins, and you line up {grid}."],
      goPass: ["And away they go out of the water!", "And they're off! Up the stones!", "The race is on! Next stop, the saddle!"],
      introPassTT: ["Welcome to {track}! Just you, the stones and the clock.", "Here we are at the river crossing. {cps} checkpoints over the pass."],
      goPassTT: ["Green light! The clock is running!", "Go! Up the hairpins to the saddle!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first down into the valley wins!", "Here we are on the Matebeng Pass. A duel with {rival} past the pick-ups. Keep left!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get over the pass without getting caught!", "Here we are at the river crossing, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it over the pass! The police will have to wait for another day!", "Escaped! Over the saddle and away!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} over the pass!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line below the hairpins. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'matebeng.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-matebeng.js (js/data/matebeng.js: var MB_DATA) ----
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

HEAD = """/* Matebeng (theme 'matebeng'): the scenery data for js/world-matebeng.js (metres, origin = the first point of the road (164 m before the start
   line), x east, z south). GENERATED by tools/matebeng/build.py world from tools/matebeng/matebeng.json (tools/proga-podatki.py; docs/proge/matebeng.md).
   dem: the ground (Copernicus DEM GLO-30; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's form: lo 2400 m, 3 m steps); lc: the land
   cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open (grass), 2 scrub, 3 settlement; ESA WorldCover, OSM); far: the surface
   (200 m cells, +-11 km, bytes: 1800 + 7 v m); bld: OSM buildings [x, z, length, width, angle, height (0 unknown), kind]; walls [kind 3 fence,
   [x, z, ...]]; cliffs (OSM natural=cliff, the lower side on the right); rock (OSM natural=bare_rock outlines); water (OSM streams [x, z, ...]);
   fords [s]: where a stream crosses the road (m along the line); mast [x, z] (OSM's lattice communication tower); panels (OSM's solar panel
   rows, outlines); paths (OSM's bridleways and paths off the road); marks [label, kind, s, d, outline]. Data: © OpenStreetMap contributors (ODbL 1.0:
   the derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus
   Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0).
   Only geographic and descriptive labels. */
var MB_DATA = """

def dist_line(pts):
    p = np.array(pts).reshape(-1, 2); return float(np.sqrt(((p[:, None, :] - LINE[None]) ** 2).sum(-1)).min())

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 32 m cells, 3 m steps from 2400 m (the valleys at ~2470 m, the ridges to ~3160 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 2400.0, 3.0; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.3, b64=b64bytes(dem))
    # land cover: 16 m cells; the Maloti above 2700 m: grass and bare ground (class 0), a little low scrub (2), the saddle's compound (3)
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | (lu == 8)] = 2
            cls[(wc == 50) | (lu == 1) | (lu == 2)] = 3
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (100 m cells, +-12 km) max-pooled to 200 m, 7 m steps from 1800 m (the Senqu valleys to the high Drakensberg rim)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=1800, step=7, b64=b64bytes(np.clip(np.round((fh - 1800) / 7), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    # the saddle's compound from OSM (tools/matebeng/config.json marks; the ways w1179822191-4 and the tower node 2983365625)
    panels = [[564.2, 212.1, 566.6, 214.2, 558.8, 222.5, 556.5, 220.3], [561.8, 225.8, 559.3, 223.3, 564.6, 218.3, 567.1, 220.9]]
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6]] for b in J['bld']],
        'walls': [[3, pl(w[3])] for w in J['walls']],
        'cliffs': [pl(c_) for c_ in J['cliffs'] if dist_line(c_) < 320],
        'rock': [pl(r[1]) for r in J['shore'] if r[0] == 'bare_rock' and dist_line(r[1]) < 320],
        'water': [pl(w[3]) for w in J['water'] if dist_line(w[3]) < 400],
        'fords': [114, 3403, 3899],
        'mast': [566.2, 226.9], 'panels': panels,
        'paths': [pl(r[8]) for r in J['roads'] if r[0] in ('bridleway', 'path', 'track') and dist_line(r[8]) < 200],
        'marks': [[m[0], m[2], m[3], m[4], pl(m[5])] for m in J['landmarks']],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'matebeng.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
