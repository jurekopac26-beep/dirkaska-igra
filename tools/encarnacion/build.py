# Encarnación, Paraguay: the game's files from the track data (tools/encarnacion/encarnacion.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/encarnacion/build.py track   -> js/tracks/encarnacion.js (centre line, heights, widths, names, the time trial)
#   python3 -I tools/encarnacion/build.py world   -> js/data/encarnacion.js (the scenery data for js/world-encarnacion.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/encarnacion.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'encarnacion.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 35.0           # the start line, 35 m up the ridge road from its junction with the Quiteria road (San Antonio Ypecurú)
S1 = 5900.0         # the flying finish at Cuatro Potrero, on the tertiary road north (the line goes on ~105 m past it)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real red-earth roads, graded ~7-9 m wide, at race width, at least 9 m (decision of 25. 12. 2026) ----
WIDTHS = [  # [from, to, half width]
    (-S0, 3075 - S0, 4.5),       # the ridge road (unclassified): one graded lane each way between the fences
    (3075 - S0, 4359.5 - S0, 4.5),   # across the top and down to the hairpin (unclassified, narrower)
    (4359.5 - S0, S1 - S0 + 105, 4.6),   # the tertiary road north to Cuatro Potrero: wider, the main way between the villages
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < WIDTHS[-1][1] else 0), 1), hw])
    return K

# the places by the road (s: metres along the line; side +1 right, -1 left of the way the road is driven): from OSM (the gate node
# n9038163101 on the side track at 4.2 km, the farmyard w285869790, the summit of the ridge road from the ground model)
GATE = dict(s=4222, x=805.4, z=-2156.5)               # barrier=gate on the service track off to the right
FARMYARD = [[1046.8, -2195.8], [1020.8, -2223.3], [1043.2, -2247.6], [1072.9, -2221.2]]   # landuse=farmyard, ~27 m left at 4.6 km
SUMMIT_S = 2900                                      # the top of the ridge road, 141 m above the sea

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Ypecurú', 15, ['Away from Ypecuru, up the ridge on the red earth!', 'Off the junction at Ypecuru and up the ridge road!']),
    ('Greben med potokoma', 1000, ['Along the ridge between the two streams, the woods down in the valleys!', 'The ridge road, flowing bends on the red gravel!']),
    ('Vrh grebena', SUMMIT_S - S0, ['Over the top of the ridge, the whole of Itapua below!', 'The summit of the ridge, a hundred and forty metres up!']),
    ('Desno na vrhu', 3075 - S0 - 50, ['Hard right at the top, onto the road east!', 'The square right at the top of the ridge, brake now!']),
    ('Pašniška vrata', GATE['s'] - S0 - 30, ['Past the pasture gate on the right!', 'Down by the gate into the pastures!']),
    ('Lasnica', 4360 - S0 - 60, ['The hairpin left, hard on the brakes!', 'Round the hairpin and back up north!']),
    ('Kmetija', 4615 - S0 - 40, ['Past the farmyard, watch for the cattle!', 'By the farm, the yard on the left!']),
    ('Cuatro Potrero', S1 - S0 - 120, ['Into Cuatro Potrero and the flying finish!', 'Flat out up to Cuatro Potrero!']),
]
EN_NAMES = {'Ypecurú': 'Ypecurú', 'Greben med potokoma': 'The Ridge between the Streams', 'Vrh grebena': 'Top of the Ridge',
            'Desno na vrhu': 'Right at the Top', 'Pašniška vrata': 'Pasture Gate', 'Lasnica': 'The Hairpin', 'Kmetija': 'The Farm', 'Cuatro Potrero': 'Cuatro Potrero'}

DESC = ('Makadam iz rdeče zemlje v San Antoniu Ypecurú, severno od Encarnacióna v Itapúi, na jugu Paragvaja: vožnja na čas od točke do točke. '
        'Vzpon po vijugastem grebenu med dolinama dveh potokov z gozdnimi pasovi, oster desni na vrhu, čez sleme in navzdol mimo pašniških vrat '
        'do lasnice v levo, mimo kmetije in po široki cesti med pašniki in njivami soje do cilja v Cuatro Potrero.')
DESC_EN = ('Red-earth gravel in San Antonio Ypecurú, north of Encarnación in Itapúa, in the south of Paraguay: a point-to-point run against the clock. '
           'Up the winding ridge between two stream valleys lined with strips of forest, a square right at the top, across the ridge and down past '
           'a pasture gate to a hairpin left, past a farm and along the wide road between the pastures and the soy fields to the finish at Cuatro Potrero.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [181, 190, 205], 'wet': {'cs': [225, 236, 254]}, 'winter': {'cs': [369, 387, 416], 'wet': {'cs': [369, 387, 417]}}}

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': int(round(d)), 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    hs = [[int(3075 - S0 - 24), int(3075 - S0 + 12), 'bend'], [int(4360 - S0 - 24), int(4360 - S0 + 12), 'bend']]
    src = '''/* Track definition 'encarnacion'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Encarnación, Paraguay: the red-earth gravel roads of San Antonio Ypecurú, ~8 km north of the city in Itapúa (docs/proge/encarnacion.md):
  // %(km)s km point to point against the clock. Up the ridge road between two stream valleys, a square right at the top, across the ridge and
  // down past a pasture gate to a hairpin left, then north on the wide road past a farm to Cuatro Potrero. They drive on the right in Paraguay.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/encarnacion/config.json); metres, origin =
  // the junction at the foot of the ridge road (the start line 35 m on), x east, z south. GENERATED by tools/encarnacion/build.py (edit there).
  // Heights (LU_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height), smoothed; every 5 m from points[0], decimetres above
  // the sea. Widths: the real graded roads, at race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xd9dcd2, sun: 0xffe2b8, sunI: 1.34, sky: 0x86b4e2, gnd: 0x7a4a30, hemiI: 0.62, tint: [1.04, 1.0, 0.96], sat: 1.12, haze: 0.12, hazeCol: [1, 0.86, 0.7], sunOff: [-70, 55, -60], split: [[0.97, 1.0, 1.04], [1.06, 1.0, 0.93]] },   // Itapúa on a clear late-summer afternoon: the sun low in the north-west, the humid haze of the Paraná valley
    say: 'Encarnacion',
    zivali: { a: ['cow', 'cowB', 'horse', 'egret'], t: ['trough', 'logPile'], open: true },   // the pastures' pale zebu and brown cattle, horses, the cattle egrets that follow them; troughs, eucalyptus logs
    id: 'encarnacion', name: 'Encarnación, Paragvaj', theme: 'encarnacion', open: true, timeTrial: true, rally: true, laps: 1,
    halfWidth: 4.5,
    desc: %(desc)s,
    en: { name: 'Encarnación, Paraguay', desc: %(desc_en)s },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', offSurface: 'gravel', noCurbs: true, noGravel: true, runoff: 0.55, inner: 3.2, side: 3.6, gradeForce: true, elevSmooth: 6,
    // the dust off the dry red earth (the laterite of Itapúa: fine, brick red, it hangs in the air)
    dust: { rate: 1.4, life: 2.4, size: 1.4, s0: 2.4, rise: 1.6, alpha: 1.05, drag: 0.6, col: [0.74, 0.38, 0.24] },
    rain: { seed: 59, puddles: 7 },   // the red earth holds the water in the wheel tracks
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    hudSigns: %(hs)s,   // the corner signs: the square right at the top of the ridge (11 m radius) and the hairpin left (10 m)
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the commentator's own lines on this road
    comm: {
      introPassTT: ["Welcome to {track}! The red earth of Itapua, a ridge, a hairpin and the clock.", "Here we are at Ypecuru. {cps} checkpoints on the red gravel to Cuatro Potrero."],
      goPassTT: ["Green light! The clock is running!", "Go! Up the ridge on the red earth!"],
      summitRecord: ["At Cuatro Potrero! A new personal best, {time}!", "Record run! {time} on the red gravel!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line at Cuatro Potrero. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN, ensure_ascii=False), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           hs=json.dumps(hs).replace('"', "'"), names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'encarnacion.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the stage', round(S1 - S0), 'm')

# ---- the scenery data for js/world-encarnacion.js (js/data/encarnacion.js: var EN_DATA) ----
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):
    g = J['grids'][name]; a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

def sample(g, a, X, Z, heights):
    """the grid's value at world points (bilinear for heights, nearest for classes)"""
    gx = (X - g['x0']) / g['cell'] - 0.5; gz = (Z - g['z0']) / g['cell'] - 0.5
    v = ndimage.map_coordinates(a.astype(np.float32), [gz, gx], order=1 if heights else 0, mode='nearest')
    return v / 10.0 - 100.0 if heights else v

def rle_lc(c):   # the land-cover classes (0-3), run-length coded as World.nrPrep reads them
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

HEAD = """/* Encarnación (theme 'encarnacion'): the scenery data for js/world-encarnacion.js (metres, origin = the junction at the foot of the ridge road
   (35 m before the start line), x east, z south). GENERATED by tools/encarnacion/build.py world from tools/encarnacion/encarnacion.json
   (tools/proga-podatki.py; docs/proge/encarnacion.md). dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells,
   bytes: lo + v * step m above the sea, World.nrPrep's form: lo 60 m, 0.5 m steps); lc: the land cover (16 m cells, run-length coded: 0 pasture,
   1 forest (the strips along the streams, the eucalyptus lots), 2 crop field (soy, wheat, maize), 3 farmstead; ESA WorldCover, OSM's land use,
   the canopy); far: the surface (200 m cells, +-12 km, bytes: v m above the sea: the low hills and the Paraná's valley); bld: OSM buildings
   within 60 m [x, z, length, width, angle, height (0 unknown), kind]; side: the side roads and tracks [s, side, kind (0 track, 1 road),
   [x, z, ...]]; marks: {gate: [s, x, z], farmyard: [x, z, ...], summit: s}. Data: © OpenStreetMap contributors (ODbL 1.0: the derived data here
   under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH
   2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and World
   Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and descriptive labels. */
var EN_DATA = """

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 32 m cells, 0.5 m steps from 60 m (the valleys at ~80 m, the ridge tops at ~160 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 60.0, 0.5; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.12, b64=b64bytes(dem))
    # land cover: 16 m cells, 0 pasture, 1 forest, 2 crop field, 3 farmstead; from ESA WorldCover, OSM's land use and the canopy
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 40) | (lu == 3)] = 2
            cls[(wc == 10) | (lu == 9) | (ch > 4)] = 1
            cls[((wc == 50) | (lu == 1)) & (ch <= 6)] = 3
            cls[(wc == 80) | (lu == 13)] = 1   # (the streams and ponds lie in the forest strips)
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    # beyond the 10 m grids (WorldCover only covers ~900 m either side of the road): the stream valleys in forest (the riparian strips of
    # Itapúa) and a patchwork of fields and pastures in ~250 m lots aligned with the roads (procedural, seeded; the share as near the road)
    X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5) * c, z0 + (np.arange(lnz) + 0.5) * c)
    nod = sample(g1, a1, X, Z, False) == 0
    hl = sample(gd, ad, X, Z, True); vly = hl - ndimage.uniform_filter(hl, 25) < -5.0
    ca, sa = math.cos(0.35), math.sin(0.35); u = (X * ca + Z * sa) // 260; v = (-X * sa + Z * ca) // 190
    r = ((u * 73856093 + v * 19349663) % 1000) / 1000.0
    patch = np.where(r < 0.5, 0, np.where(r < 0.82, 2, 1)).astype(np.uint8)
    lc = np.where(nod, np.where(vly, 1, patch), lc).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (100 m cells, +-12 km), max-pooled to 200 m, 1 m steps from 0 m (the Paraná at ~80 m, hills to ~250 m)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=0, step=1, b64=b64bytes(np.clip(np.round(fh), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6]] for b in J['bld']],
        'side': [[e[0], e[1], 0 if e[3] in ('track', 'path') else 1, pl(e[7])] for e in J['side'] if e[0] > 10],
        'marks': {'gate': [GATE['s'], GATE['x'], GATE['z']], 'farmyard': pl(sum(FARMYARD, [])), 'summit': SUMMIT_S},
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'encarnacion.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
