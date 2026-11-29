# Minas, Urugvaj: the game's files from the track data (tools/minas/minas.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/minas/build.py track   -> js/tracks/minas.js (centre line, heights, widths, names, the rally stage's keys)
#   python3 -I tools/minas/build.py world   -> js/data/minas.js (the scenery data for js/world-minas.js)
# Edit the stage's names, widths, medals and description here, not in the generated files. The track: docs/proge/minas.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'minas.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 100.0          # the start line: 100 m along the camino from the junction at its south-east end (the run-up behind it)
S1 = L - 110.0      # the finish line: on the way down to the north-west, 110 m before the data's end (the slowing down after it)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths (metres after the start line): the camino vecinal is ~6-7 m of red gravel between its ditches, a little wider at the ford ----
WIDTHS = [  # [from, to, half width]
    (-S0, 1540 - S0, 4.0),        # from the junction over the first hills down into the valley
    (1540 - S0, 1960 - S0, 4.4),  # the valley floor and the ford over the cañada (the concrete strip a little wider)
    (1960 - S0, S1 - S0, 4.0),    # up among the pastures, past the eucalyptus wood, over the ridge under Cerro Bolas and down to the finish
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# the ford: the lowest point of the valley (s along the line), where the cañada crosses under the road
S_FORD = 5.0 * int(np.argmin(H[int(1400 / STEP):int(2000 / STEP)]) + int(1400 / STEP)) * STEP / 5.0
S_EUC = 4165.0      # the eucalyptus wood's nearest edge (OSM landuse=forest, ~95 m to the right)
S_CREST = 5.0 * int(np.argmax(H[int(4500 / STEP):int(5100 / STEP)]) + int(4500 / STEP)) * STEP / 5.0

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Griči Lavalleje', 40, ['Into the hills of Lavalleja, red gravel all the way!', 'Over the rolling hills now, the gravel flying!']),
    ('Prehod čez potok', round(S_FORD - S0 - 60), ['Down into the valley, the crossing at the bottom!', 'Across the stream on the concrete, mind the dip!']),
    ('Med pašniki', round(2700 - S0), ['Up among the pastures, the fences on both sides!', 'Open grassland all round, the cattle watching!']),
    ('Evkaliptov gozdiček', round(S_EUC - S0 - 40), ['Past the eucalyptus wood on the right!', 'The tall eucalyptus over there, keep it tidy!']),
    ('Pod Cerro Bolas', round(S_CREST - S0 - 90), ['Up onto the ridge under Cerro Bolas, the highest point!', 'Over the crest under Cerro Bolas, the granite all round!']),
    ('Sierra de Carapé', round(5250 - S0), ['Down off the ridge, the Sierra de Carapé ahead!', 'The last descent, the sierra in front of you!']),
]
EN_NAMES = {'Griči Lavalleje': 'The Hills of Lavalleja', 'Prehod čez potok': 'The Stream Crossing', 'Med pašniki': 'Among the Pastures',
            'Evkaliptov gozdiček': 'Eucalyptus Wood', 'Pod Cerro Bolas': 'Under Cerro Bolas', 'Sierra de Carapé': 'Sierra de Carapé'}

DESC = ('Makadamska podeželska cesta iz rdečega gramoza po gričih departmaja Lavalleja v Urugvaju, jugozahodno od mesta Minas: z gričev '
        'v dolino in čez potok po betonskem prehodu, nato med pašniki z žičnimi ograjami mimo evkaliptovega gozdička na greben pod Cerro '
        'Bolas in navzdol proti Sierri de Carapé. Vožnja proti uri po makadamu.')
DESC_EN = ('A red-gravel country road over the hills of the Lavalleja department in Uruguay, south-west of the town of Minas: down from the '
           'hills into the valley and across the stream on a concrete crossing, then up among the fenced pastures past a eucalyptus wood onto '
           'the ridge under Cerro Bolas and down towards the Sierra de Carapé. A time trial on gravel.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [191, 201, 216], 'wet': {'cs': [238, 250, 268]}, 'winter': {'cs': [389, 408, 439], 'wet': {'cs': [406, 426, 458]}}}   # (measured: the stock rally car on the autopilot x 1.01, 1.06, 1.14, as tools/nova-proga.mjs --medalje)

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'minas'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Minas, Uruguay: a rally stage on a red-gravel country road (camino vecinal) over the hills of Lavalleja south-west of Minas
  // (docs/proge/minas.md): from the south-east over the first hills down into a valley and across the stream (a cañada) on a concrete
  // stream crossing, up among the fenced pastures past a eucalyptus wood onto the ridge under Cerro Bolas and down towards the Sierra de Carapé:
  // %(km)s km against the clock (a time trial, no rivals).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/minas/config.json); metres, origin =
  // the first point of the road (the start line 100 m on), x east, z south. GENERATED by tools/minas/build.py (edit the names, widths and
  // text there). Heights (LU_H): Copernicus DEM GLO-30, smoothed; every 5 m from points[0], decimetres above the sea. Widths: the real
  // road, widened a little to race width. The names: places and plain descriptions. Data: the OSM-derived data in this file under the
  // ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018
  // provided under COPERNICUS by the European Union and ESA; all rights reserved.
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xd3dbe2, sun: 0xfff1d8, sunI: 1.22, sky: 0x8fb4dc, gnd: 0x7d8a45, hemiI: 0.6, tint: [1.02, 1.0, 0.97], sat: 1.0, sunOff: [-40, 78, -55], split: [[1.03, 1.0, 0.96], [0.98, 1.0, 1.03]] },   // Lavalleja in late spring: a clear, warm day, the sun high in the north, the grass golden-green
    say: 'Minas', cloudTh: 0.35, rainP: 0.25,
    zivali: { a: ['cowB', 'cow', 'horse', 'sheep', 'hare'], t: ['eucalyptus', 'waterTank', 'signPost'], open: true },
    id: 'minas', name: 'Minas, Urugvaj', theme: 'minas', open: true, timeTrial: true, rally: true, laps: 1,
    halfWidth: 4.0,
    desc: %(desc)s,
    en: { name: 'Minas, Uruguay', desc: %(desc_en)s },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    roadSurface: 'makadam', runoff: 0.32, inner: 2.6, side: 3.2, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    dust: { rate: 1.5, life: 2.4, size: 1.5, s0: 2.3, rise: 1.5, alpha: 0.95, drag: 0.6, col: [0.72, 0.5, 0.38] },   // the dry red-ochre tosca of Lavalleja: a long reddish cloud behind the car
    rain: { seed: 61, puddles: 18 },
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: Circuit Superstars physics)
    medals: %(medals)s,
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the commentator's own lines on this stage
    comm: {
      introPassTT: ["Welcome to {track}! Just you, the red gravel and the clock.", "Here we are in the hills of Lavalleja. {cps} checkpoints of gravel between you and the sierra."],
      goPassTT: ["Green light! The clock is running!", "Go! Down into the valley, gravel all the way!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} over the hills!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Down off the ridge and across the line. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'minas.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm; ford at s', S_FORD, 'crest at s', S_CREST)

# ---- the scenery data for js/world-minas.js (js/data/minas.js: var MN_DATA) ----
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

HEAD = """/* Minas (theme 'minas'): the scenery data for js/world-minas.js (metres, origin = the first point of the road (100 m before the start
   line), x east, z south). GENERATED by tools/minas/build.py world from tools/minas/minas.json (tools/proga-podatki.py; docs/proge/minas.md).
   dem: the ground (Copernicus DEM GLO-30; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's form: lo 100 m, 1.2 m steps);
   lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 the open campo (natural grassland and pasture), 1 the
   eucalyptus (OSM's planted wood, the tall crowns), 2 the native monte (low dense woodland along the streams and on the slopes), 3 scrub
   (chirca); ESA WorldCover, OSM, the canopy); canopy: the tree heights (16 m cells, bytes: m, Meta / WRI); far: the surface (200 m cells,
   +-13 km, bytes: lo + 2.5 v m); cañada: the stream through the valley at the ford ([x, z, ...], down the valley; traced on the ground model:
   OSM maps no stream there), ford: its s along the line; paths [kind, [x, z, ...]] (the roads and tracks that meet the stage, their first
   60 m). Data: © OpenStreetMap contributors (ODbL 1.0: the derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using
   Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union
   and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and World Resources Institute, High Resolution Canopy Height Maps
   (CC BY 4.0). Only geographic and descriptive labels. */
var MN_DATA = """

def trace_canada():
    """the stream at the ford: D8 flow over the 20 m ground model; from the cell under the road's lowest point 260 m downstream along the flow
    and 260 m upstream along the inflowing cell that drains the most"""
    g, a = grid('dem'); h = a.astype(np.float64) / 10.0 - 100.0; nz, nx = h.shape
    hs = ndimage.gaussian_filter(h, 0.8)
    nb = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
    order = np.argsort(-hs.ravel()); acc = np.ones(nz * nx); down = -np.ones(nz * nx, np.int64)
    for k in order:
        j, i = divmod(int(k), nx); best = 0.0; bk = -1
        for dj, di in nb:
            jj, ii = j + dj, i + di
            if 0 <= jj < nz and 0 <= ii < nx:
                dr = (hs[j, i] - hs[jj, ii]) / math.hypot(dj, di)
                if dr > best: best = dr; bk = jj * nx + ii
        down[k] = bk
        if bk >= 0: acc[bk] += acc[k]
    sx, sz = xz(S_FORD); ci = int((sx - g['x0']) / g['cell']); cj = int((sz - g['z0']) / g['cell'])
    # the channel cell nearest the ford: the highest flow within 2 cells
    best = None
    for dj in range(-2, 3):
        for di in range(-2, 3):
            k = (cj + dj) * nx + ci + di
            if best is None or acc[k] > acc[best]: best = k
    cell = g['cell']; pt = lambda k: (g['x0'] + (k % nx + 0.5) * cell, g['z0'] + (k // nx + 0.5) * cell)
    dn = [best]; n = 0
    while down[dn[-1]] >= 0 and n < 13: dn.append(int(down[dn[-1]])); n += 1
    up = [best]; n = 0
    ins = {}
    for k in range(nz * nx):
        if down[k] >= 0: ins.setdefault(int(down[k]), []).append(k)
    while n < 13 and ins.get(up[-1]): up.append(max(ins[up[-1]], key=lambda q: acc[q])); n += 1
    cells = up[::-1] + dn[1:]
    p = np.array([pt(k) for k in cells])
    p = ndimage.gaussian_filter1d(p, 1.2, axis=0, mode='nearest')   # (the cell steps rounded off)
    return [round(float(v), 1) for v in p.ravel()], float(acc[best]) * cell * cell / 1e6

def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 32 m cells, 1.2 m steps from 100 m (the valleys at ~150 m, the hills to ~400 m)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = 100.0, 1.2; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.3, b64=b64bytes(dem))
    # land cover: 16 m cells, World's classes 0 campo, 1 eucalyptus, 2 native monte, 3 scrub; from ESA WorldCover, OSM's land use and the canopy
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32); canopy = np.zeros((lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)   # (beyond 300 m of the road the grids hold nothing: the campo goes on, as the far land shows)
            cls[(wc == 20) | ((wc == 30) & (ch >= 2))] = 3   # chirca and the scattered shrubs in the grass
            cls[(wc == 10) & (lu != 9)] = 2   # the native monte: low, dense (its canopy mostly 2-6 m)
            cls[(lu == 9) | (ch >= 9)] = 1   # the eucalyptus: OSM's planted wood, and the few tall crowns elsewhere (shelter belts by the estancias)
            for k in range(4): votes[k] += (cls == k)
            canopy += ch / 4.0
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    CAN = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, b64=b64bytes(np.clip(np.round(canopy), 0, 40)))
    # the far land: the surface model (100 m cells, +-12 km), 2.5 m steps from 50 m (the Sierra de Carapé to the south-east rises past 400 m)
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))   # (200 m cells: the hills' tops kept)
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=50, step=2.5, b64=b64bytes(np.clip(np.round((fh - 50) / 2.5), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    can, area = trace_canada()
    data = {
        'dem': D, 'lc': LC, 'canopy': CAN, 'far': FAR,
        'canada': can, 'ford': round(S_FORD, 1),
        'paths': [[s[3], pl(s[7])] for s in J['side'] if len(s[7]) >= 4],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'minas.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], 'range', round(float(hv.min())), '-', round(float(hv.max())),
          '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist(), '; cañada', len(can) // 2, 'points, catchment', round(area, 2), 'km2; far', round(float(fh.min())), '-', round(float(fh.max())))
    for k in data: print('  %-8s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
