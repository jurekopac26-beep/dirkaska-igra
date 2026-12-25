# Dalbeattie, Škotska: the game's files from the track data (tools/dalbeattie/dalbeattie.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/dalbeattie/build.py track   -> js/tracks/dalbeattie.js (centre line, heights, widths, names, the rally stage's keys)
#   python3 -I tools/dalbeattie/build.py world   -> js/data/dalbeattie.js (the scenery data for js/world-dalbeattie.js)
# Edit the stage's names, widths, medals and description here, not in the generated files. The track: docs/proge/dalbeattie.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'dalbeattie.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 160.0          # the start line: 160 m into the forest road from the farm gate (the run-up behind it)
S1 = L - 190.0      # the finish line: on the forest road above the lower quarry, 190 m before the road's end (the cars' slots after it)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths (metres after the start line): the forest roads are ~4-5 m of gravel, widened to race width, at least 9 m (decision of 25. 12. 2026) ----
WIDTHS = [  # [from, to, half width]
    (-S0, 2900 - S0, 4.5),        # the forest road from the farm north, past the hairpin and down to Plantain Loch
    (2900 - S0, 3560 - S0, 4.6),  # across the stream and up into the old quarry (its floor wider)
    (3560 - S0, S1 - S0, 4.5),    # the forest road round the lower quarry to the finish
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Gozd Dalbeattie', 40, ['Into Dalbeattie Forest, gravel all the way!', 'Under the spruce now, the gravel flying!']),
    ('Ribnika', 140, ['Past the ponds on the right!', 'The little ponds by the road, keep it tidy!']),
    ('Lasnica v smrekah', 1240, ['Hairpin right in the spruce, brake hard!', 'Tight right hairpin, all the way round!']),
    ('Plantain Loch', 2660, ['There is Plantain Loch through the trees on the right!', 'Down by the loch now, the water on the right!']),
    ('Lesen totem', 2768, ['Over the burn by the wooden totem!', 'The little bridge and the totem, mind the bump!']),
    ('Granitni kamnolom', 3140, ['Up into the old granite quarry!', 'The quarry face on the right, grey granite all round!']),
    ('Spodnji kamnolom', 3560, ['Round the lower quarry, the last hairpins!', 'Down past the lower quarry, nearly home!']),
]
EN_NAMES = {'Gozd Dalbeattie': 'Dalbeattie Forest', 'Ribnika': 'The Ponds', 'Lasnica v smrekah': 'Spruce Hairpin', 'Plantain Loch': 'Plantain Loch',
            'Lesen totem': 'Wooden Totem', 'Granitni kamnolom': 'Granite Quarry', 'Spodnji kamnolom': 'Lower Quarry'}

DESC = ('Makadamske gozdne ceste v gozdu Dalbeattie na jugu Škotske, v pokrajini Galloway: od kmetije na robu gozda med temnimi smrekami, '
        'skozi ostro lasnico, mimo jezerca Plantain Loch, čez potok pri lesenem totemu in v star granitni kamnolom nad mestom, nato okoli '
        'spodnjega kamnoloma do cilja. Vožnja proti uri po makadamu.')
DESC_EN = ('The gravel forest roads of Dalbeattie Forest in Galloway, in the south of Scotland: from the farm at the edge of the woods among '
           'the dark spruce, through a tight hairpin, past Plantain Loch, over the burn by the wooden totem and up into the old granite quarry '
           'above the town, then round the lower quarry to the finish. A time trial on gravel.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [147, 154, 166], 'wet': {'cs': [182, 191, 205]}, 'winter': {'cs': [285, 299, 322], 'wet': {'cs': [288, 302, 325]}}}

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'dalbeattie'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Dalbeattie, Scotland: a rally stage on the gravel forest roads of Dalbeattie Forest in Galloway (docs/proge/dalbeattie.md): from the farm
  // at the forest's south-west edge north among the Sitka spruce, a hairpin, down past Plantain Loch, over the burn by a wooden totem and up
  // into the old granite quarry above the town, round the lower quarry to the finish: %(km)s km against the clock (a time trial, no rivals).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/dalbeattie/config.json); metres, origin =
  // the first point of the road (the start line 160 m on), x east, z south. GENERATED by tools/dalbeattie/build.py (edit the names, widths
  // and text there). Heights (LU_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height), smoothed; every 5 m from
  // points[0], decimetres above the sea. Widths: the real forest roads, widened a little to race width. The names: places and plain
  // descriptions. Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V.
  // 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the
  // canopy: Meta and World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xc6cdcf, sun: 0xf3ecdf, sunI: 1.02, sky: 0xadbbc9, gnd: 0x4d5733, hemiI: 0.66, tint: [0.98, 1.0, 1.02], sat: 0.94, sunOff: [70, 44, 60], split: [[0.97, 1.0, 1.03], [1.02, 1.0, 0.97]] },   // Galloway: a grey, soft Scottish day, the sun low in the south behind thin cloud, the spruce dark
    say: 'Dalbeattie', cloudTh: 0.1, rainP: 0.45,
    zivali: { a: ['stag', 'roe', 'fox', 'hare'], t: ['logPile', 'fallenTree', 'stumps', 'signPost'], open: true },
    id: 'dalbeattie', name: 'Dalbeattie, Škotska', theme: 'dalbeattie', open: true, timeTrial: true, rally: true, laps: 1,
    halfWidth: 4.5,
    desc: %(desc)s,
    en: { name: 'Dalbeattie, Scotland', desc: %(desc_en)s },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.32, inner: 2.6, side: 3.0, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    narrow: %(narrow)s,   // (the timber bridge over the burn with its railings: the barriers close in to them)
    dust: { rate: 1.1, life: 1.8, size: 1.3, s0: 2.1, rise: 1.3, alpha: 0.9, drag: 0.65, col: [0.6, 0.57, 0.52] },   // grey-brown granite grit, damp most days: less dust than on a dry road
    rain: { seed: 53, puddles: 22 },
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the commentator's own lines on this stage
    comm: {
      introPassTT: ["Welcome to {track}! Just you, the spruce and the clock.", "Here we are in the Galloway forest. {cps} checkpoints of gravel between you and the quarry."],
      goPassTT: ["Green light! The clock is running!", "Go! Into the trees, gravel all the way!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} through the forest!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Out of the quarry and across the line. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), narrow=json.dumps([[round(a_ - 3 - S0, 1), round(b_ + 3 - S0, 1)] for a_, b_ in J['bridges']]), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'dalbeattie.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-dalbeattie.js (js/data/dalbeattie.js: var DB_DATA) ----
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

HEAD = """/* Dalbeattie (theme 'dalbeattie'): the scenery data for js/world-dalbeattie.js (metres, origin = the first point of the road (160 m
   before the start line), x east, z south). GENERATED by tools/dalbeattie/build.py world from tools/dalbeattie/dalbeattie.json
   (tools/proga-podatki.py; docs/proge/dalbeattie.md). dem: the ground (Copernicus DEM GLO-30 less the tree crowns; 32 m cells, bytes:
   lo + v * step m above the sea, World.nrPrep's form: lo 0 m, 1 m steps); lc: the land cover (16 m cells, run-length coded as World.nrPrep
   reads it: 0 open (meadow, water, the quarry floor), 1 forest, 2 clearfell and young trees, 3 the farm; ESA WorldCover, OSM, the canopy);
   canopy: the tree heights (16 m cells, bytes: m, Meta / WRI); far: the surface (200 m cells, +-12 km, bytes: 2.5 v m); lakes [name, [x, z, ...]]
   (OSM water areas); streams [[x, z, ...]]; cliffs (the lower side on the right); quarries [label, [x, z, ...]]; paths [kind, [x, z, ...]]
   (the forest tracks and paths that meet the stage, their first 60 m); marks [label, kind, s, d, outline]; totem [x, z, angle] (a wooden
   totem by the burn, OSM's node; the game's own carving, no artwork copied); bridges [s0, s1] (the road on a bridge). Data: © OpenStreetMap
   contributors (ODbL 1.0: the derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V.
   2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA
   WorldCover 2021 (CC BY 4.0); Meta and World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and
   descriptive labels. */
var DB_DATA = """

# the wooden totem by the burn (OSM node 12754199506, a tourism=artwork node: marks take only ways, so it is placed here from its lat / lon)
TOTEM_LL = (54.92418, -3.81111)

def ll2xz(lat, lon):
    lat0 = math.radians(J['lat0']); a = 6378137.0; e2 = 6.69437999014e-3; s = math.sin(lat0)
    N = a / math.sqrt(1 - e2 * s * s); M = a * (1 - e2) / (1 - e2 * s * s) ** 1.5
    return (math.radians(lon - J['lon0']) * N * math.cos(lat0), -math.radians(lat - J['lat0']) * M)

def totem():
    x, z = ll2xz(*TOTEM_LL); d = np.hypot(LINE[:, 0] - x, LINE[:, 1] - z); i = int(d.argmin())
    i0, i1 = max(0, i - 1), min(NP - 1, i + 1); tx, tz = LINE[i1] - LINE[i0]; tl = math.hypot(tx, tz); tx /= tl; tz /= tl
    nx, nz = -tz, tx   # (the right of the travel direction, x east and z south)
    lat = (x - LINE[i, 0]) * nx + (z - LINE[i, 1]) * nz; sd = 1 if lat >= 0 else -1
    off = max(abs(lat), 7.5) * sd   # (OSM's node is ~2 m from the line, inside the game's wider road: set back onto the verge, on its side)
    return [round(float(LINE[i, 0] + nx * off), 1), round(float(LINE[i, 1] + nz * off), 1), round(math.atan2(-nx * sd, -nz * sd), 2)], round(i * STEP, 1)

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 32 m cells, 1 m steps from sea level (the forest lies at 15-60 m, Moyle Hill ~120 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 0.0, 1.0; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.3, b64=b64bytes(dem))
    # land cover: 16 m cells, World's classes 0 open, 1 forest, 2 clearfell / young trees / scrub, 3 the farm; from ESA WorldCover, OSM's land use and the canopy
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32); canopy = np.zeros((lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            far = wc == 0   # (beyond 300 m of the road: the grids hold nothing; the forest goes on, as OSM and the far land show)
            cls[(wc == 20) | (lu == 8) | ((wc == 30) & (ch > 1)) | ((lu == 9) & (ch <= 3)) | ((wc == 10) & (ch <= 3))] = 2   # clearfell, replanting, gorse and birch
            cls[((wc == 10) & (ch > 3)) | ((lu == 9) & (ch > 3)) | (ch > 6) | far] = 1
            cls[((wc == 50) | (lu == 1) | (lu == 2) | (lu == 14)) & (ch <= 6)] = 3
            cls[(wc == 80) | (lu == 13) | (lu == 11) | (lu == 3) | (lu == 4)] = 0   # water, the quarry floor, the farm's fields
            for k in range(4): votes[k] += (cls == k)
            canopy += ch / 4.0
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    CAN = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, b64=b64bytes(np.clip(np.round(canopy), 0, 40)))
    # the far land: the surface model (100 m cells, +-12 km), 2.5 m steps from sea level (Criffel rises to 569 m in the east, the Solway to the south)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))   # (200 m cells: the hills' tops kept)
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=0, step=2.5, b64=b64bytes(np.clip(np.round(fh / 2.5), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    tot, ts = totem()
    data = {
        'dem': D, 'lc': LC, 'canopy': CAN, 'far': FAR,
        'lakes': [[l[1], pl(l[3])] for l in J['lakes']],
        'streams': [pl(w[3]) for w in J['water']],
        'cliffs': [pl(c_) for c_ in J['cliffs']],
        'quarries': [[m[0], pl(m[5])] for m in J['landmarks'] if m[2] == 'quarry'],
        'paths': [[s[3], pl(s[7])] for s in J['side'] if len(s[7]) >= 4],
        'marks': [[m[0], m[2], m[3], m[4], pl(m[5])] for m in J['landmarks']],
        'totem': tot,
        'bridges': [[round(a_, 1), round(b_, 1)] for a_, b_ in J['bridges']],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'dalbeattie.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist(), '; totem', tot, 'at s', ts)
    for k in data: print('  %-8s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
