# Arifjan, Kuvajt: the game's track file from the track data (tools/arifjan/arifjan.json and its PNG grids, made by tools/proga-podatki.py,
# and tools/arifjan/osm.json: the circuit's other OSM features).
#   python3 -I tools/arifjan/build.py   -> js/tracks/arifjan.js (centre line, heights, names, pits, terrain, land cover, scenery data, horizon)
# Edit the names, the pits and the text here, not in the generated file. The track: docs/proge/arifjan.md.
import base64, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'arifjan.json'))); O = json.load(open(os.path.join(HERE, 'osm.json')))
STEP = J['step']; RAW = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); NP = len(RAW)
H0 = float(H[0])   # the start line's height above the sea: the game's zero

# ---- the centre line: OSM's raceway (way 807928916, one way: anticlockwise), its nodes' corners rounded a little (sigma 5 m) ----
P = np.stack([ndimage.gaussian_filter1d(RAW[:, 0], 1.0, mode='wrap'), ndimage.gaussian_filter1d(RAW[:, 1], 1.0, mode='wrap')], 1)
SEG = np.hypot(*(np.roll(P, -1, 0) - P).T); LEN = float(SEG.sum()); CUM = np.r_[0, np.cumsum(SEG)[:-1]]

def at(s):   # [x, z] on the line s metres after the start line
    s = s % LEN; i = int(np.searchsorted(CUM, s, 'right') - 1); j = (i + 1) % NP; f = (s - CUM[i]) / SEG[i]
    return [round(float(P[i, 0] + (P[j, 0] - P[i, 0]) * f), 1), round(float(P[i, 1] + (P[j, 1] - P[i, 1]) * f), 1)]

def sd(x, z):   # metres after the start line and to the right of the travel direction (x east, z south)
    d = np.hypot(P[:, 0] - x, P[:, 1] - z); i = int(d.argmin()); j = (i + 1) % NP; tx, tz = P[j] - P[i]; tl = math.hypot(tx, tz)
    return float(CUM[i]), float(((x - P[i, 0]) * -tz + (z - P[i, 1]) * tx) / tl)

# ---- names on the HUD ([label, s, the commentator's lines]): plain descriptions only, no names of people, firms or the circuit (CLAUDE.md, Pravna varnost) ----
NAMES = [
    ('Levi za boksi', 485, ['Left at the end of the pits!', 'The kink after the pit exit, keep it flat!', 'Through the left after the pits!']),
    ('Dolga ravnina', 1000, ['Down the long straight, north into the desert!', 'Flat out on the long straight!', 'The long straight, past the dry basin!']),
    ('Ob vlečni stezi', 1350, ['The drag strip right alongside!', 'Up the straight beside the drag strip!', 'Flat out by the drag strip!']),
    ('Severni levi', 1630, ['Hard on the brakes for the north left!', 'Into the left at the top of the straight!', 'Round the north left!']),
    ('S-zavoj', 1890, ['Left, then right, through the esses!', 'Flicking through the esses!', 'Into the esses!']),
    ('Dolgi levi', 2250, ['The long left, round and round!', 'Holding it through the long left!', 'Round the long left loop!']),
    ('Lasnica', 2580, ['The hairpin, slowest corner of the lap!', 'Hard on the brakes for the hairpin!', 'Round the hairpin!']),
    ('Esi v notranjosti', 3120, ['Through the infield esses!', 'Left, right, across the infield!', 'Into the infield esses!']),
    ('Dvojni desni', 3700, ['The double right, two bites at it!', 'Right, and right again!', 'Round the double right!']),
    ('Ostri desni', 3910, ['The sharp right!', 'Hard right in the infield!', 'Round the sharp right!']),
    ('Zahodni levi', 4560, ['The west left, onto the back straight!', 'Left onto the west side!', 'Round the west left!']),
    ('Zahodna ravnina', 5000, ['Down the west straight!', 'Flat out along the west side!', 'The west straight, south towards the pits!']),
    ('Zadnji ovinek', 5390, ['The last corner, onto the pit straight!', 'Hard left at the last corner!', 'Through the last corner!']),
]
# the 20 corners' apexes (TV towers, photographers, recovery: World.rbring): the left after the pits, the north left, the esses (2), the long left (2),
# the hairpin, the run back south (2), the infield esses (2), the double right (2), the sharp right, the right and the left after it, the two lefts
# on the infield's west, the west left, the last corner
TURNS = [480, 1630, 1850, 1905, 2100, 2350, 2580, 2760, 2860, 3070, 3180, 3520, 3640, 3780, 3910, 4060, 4170, 4300, 4580, 5390]

DESC = ('Stalno dirkališče v kuvajtski puščavi pri Arifjanu, med obalo in avtocesto proti jugu: 5,6 km, 20 ovinkov, v nasprotni smeri urnega kazalca. '
        'Ciljna ravnina z boksi in tribuno, dolga ravnina proti severu ob vlečni stezi in suhem koritu, ostri levi na severu, S-zavoj, dolgi levi in lasnica, '
        'nato esi, dvojni desni in ostri desni v notranjosti ter zahodna ravnina do zadnjega ovinka. Ob progi utrjen prod, pesek in nizko grmičevje, '
        'na kosih trave zalivanje, v daljavi nič kot ravna puščava v prašni izmaglici.')
DESC_EN = ('A permanent circuit in the desert of Kuwait by Arifjan, between the coast and the motorway south: 5.6 km, 20 corners, anticlockwise. '
           'The pit straight with the pits and the grandstand, the long straight north beside the drag strip and the dry basin, the hard north left, '
           'the esses, the long left and the hairpin, then the infield esses, the double right and the sharp right, and the west straight to the last corner. '
           'Compacted gravel, sand and low desert shrubs by the track, a few watered patches of grass, and beyond only the flat desert in its dusty haze.')

# ---- the pits (Core.Track.pitAt): the lane on the right of the pit straight, as in reality (OSM's pit lane, 25 m out: here 16, the game's lane
# by the barrier), from the exit of the last corner to before the left after the pits; the 13 crews' boxes in front of the grandstand building,
# the garages (World's RB_LOOK.arifjan.pitBox) along the race control and the grandstand building (OSM: s -10 .. 265, 34-71 m out) ----
PIT = [16, -160, 440, 125]   # (the player's box: the 7th crew's, 120 .. 130 m: the box centres pitRow[0] + 5 + 10 k)
PIT_ROW = [60, 180]
PIT_BOX = [-5, 255, 1]
WALLS = [[-160, 440, 1, 2.5]]   # the pit wall along the lane
STANDS = []   # (the grandstand is OSM's building behind the pits: js/world-arifjan.js builds it there, with few people)
SECTORS = [1900, 3700]
REAL_KM = 5.61

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):
    g = J['grids'][name]; a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

def sample(g, a, X, Z, heights):
    gx = (X - g['x0']) / g['cell'] - 0.5; gz = (Z - g['z0']) / g['cell'] - 0.5
    v = ndimage.map_coordinates(a.astype(np.float32), [gz, gx], order=1 if heights else 0, mode='nearest')
    return v / 10.0 - 100.0 if heights else v

def rle_lc(c):   # land-cover classes (0-3), run-length coded as World.nrPrep reads them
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

def mask(polys, x0, z0, nx, nz, c):   # OSM outlines rasterised on c-metre cells (1 inside)
    im = Image.new('L', (nx, nz), 0); dr = ImageDraw.Draw(im)
    for q in polys: dr.polygon([((q[k] - x0) / c, (q[k + 1] - z0) / c) for k in range(0, len(q) - 1, 2)], fill=1)
    return np.asarray(im)

def rect(q):   # an outline's smallest box: [x, z, length, width, angle (deg)]
    p = np.array(q).reshape(-1, 2)[:-1]; best = None
    for k in range(len(p)):
        e = p[(k + 1) % len(p)] - p[k]; a = math.atan2(e[1], e[0]); c, s = math.cos(a), math.sin(a)
        u = p @ np.array([c, s]); v = p @ np.array([-s, c]); ar = (u.max() - u.min()) * (v.max() - v.min())
        if best is None or ar < best[0]:
            mu, mv = (u.max() + u.min()) / 2, (v.max() + v.min()) / 2
            best = (ar, [mu * c - mv * s, mu * s + mv * c, u.max() - u.min(), v.max() - v.min(), math.degrees(a)])
    x, z, l, w, a = best[1]; return [round(x, 1), round(z, 1), round(l, 1), round(w, 1), round(a, 1)]

# ---- the scenery: terrain (dem), land cover (lc), sk (the circuit's other roads, the drag strip, the grass, the basin, the buildings, the fence) ----
def scenery():
    M = 560; c = 16
    x0 = math.floor((P[:, 0].min() - M) / c) * c; z0 = math.floor((P[:, 1].min() - M) / c) * c
    nx = int(math.ceil((P[:, 0].max() + M - x0) / c)) + 1; nz = int(math.ceil((P[:, 1].max() + M - z0) / c)) + 1
    # terrain: Copernicus DEM (20 m) on 16 m cells, 0.25 m steps above the start line from -30 m (the coast's gentle fall to the east)
    gd, ad = grid('dem'); X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True) - H0
    lo, step = -30.0, 0.25; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.06, b64=b64bytes(dem))
    # land cover, 16 m cells, this world's own classes (js/world-arifjan.js): 0 the complex's graded, compacted gravel (WorldCover built-up: the
    # whole fenced ground), 1 watered grass (OSM landuse=grass; WorldCover grass and trees), 2 the open desert's loose sand and gravel (WorldCover
    # bare / sparse and everything farther out), 3 the dry basin's silt (OSM natural=water, water=basin, intermittent); WorldCover's few
    # cropland cells in the infield are not taken (no grass there in OSM)
    g1, a1 = grid('lc'); lnx = nx - 1; lnz = nz - 1; votes = np.zeros((4, lnz, lnx), np.float32)
    F = 2; fx0, fz0 = x0, z0; fnx, fnz = lnx * c // F, lnz * c // F
    mg = mask(O['grass'], fx0, fz0, fnx, fnz, F); mb = mask([O['basin']], fx0, fz0, fnx, fnz, F)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); ix = np.clip(((X - fx0) / F).astype(int), 0, fnx - 1); iz = np.clip(((Z - fz0) / F).astype(int), 0, fnz - 1)
            cls = np.full(wc.shape, 2, np.int8)
            cls[wc == 50] = 0
            cls[(wc == 10) | (wc == 30)] = 1
            cls[mg[iz, ix] > 0] = 1; cls[mb[iz, ix] > 0] = 3
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the drag strip: its south end first (the start: the drag strip's timing building by it, OSM), then its north end
    d = O['drag'][0]; a, b = d[:2], d[2:4]
    if a[1] < b[1]: a, b = b, a
    # the buildings: the race control and the grandstand building behind the pits (the builder's own: rc, gs), the others plain boxes
    B = {i: q for i, q in O['bld']}
    bld = []
    for i, q in O['bld']:
        if i in ('807928892', '807928893'): continue
        r = rect(q); bld += r + [7.5 if i == '807928888' else 4.5]
    pl = lambda q: [round(v * 2) / 2 for v in q]
    SK = dict(alt=[pl(q) for q in O['alt']], drag=pl(a + b), grass=[pl(q) for q in O['grass']], basin=pl(O['basin']),
              rc=rect(B['807928892']), gs=rect(B['807928893']), bld=bld, park=[pl(q) for q in O['park'] + O['area']],
              kart=[pl(q) for q in O['kart']], dirt=[pl(q) for q in O['dirt']], fence=[pl(q) for q in O['fence']], svc=[pl(q) for q in O['svc']])
    return D, LC, SK

# ---- the horizon (def.far, Riverside's rsFar): the highest ground in rings round the circuit, from the far grid (the coast's plain, the
# low ridge to the west, the sea to the east at its level) ----
FAR_R = [1500, 2000, 2700, 3500, 4500, 5600, 7000, 8500, 10000, 11500]
def far_rings(na=180, step=2):
    g, a = grid('far'); A = a.astype(np.float64) / 10 - 100; A[a == 0] = 0.0   # (0: the sea)
    cx, cz = float(P[:, 0].mean()), float(P[:, 1].mean()); lo = math.floor((H0 - 20) / step) * step; out = bytearray(); r0 = 1100
    for r1 in FAR_R:
        rr = np.arange(r0, r1 + 1, 40.0)
        for q in range(na):
            az = (q + np.array([-0.33, 0, 0.33]))[:, None] / na * 2 * math.pi
            i = ((cx + np.sin(az) * rr - g['x0']) / g['cell']).astype(int); j = ((cz - np.cos(az) * rr - g['z0']) / g['cell']).astype(int)
            ok = (i >= 0) & (i < g['nx']) & (j >= 0) & (j < g['nz']); m = max(lo, float(A[j[ok], i[ok]].max())) if ok.any() else lo
            out.append(int(min(255, max(0, round((m - lo) / step)))))
        r0 = r1
    return dict(x=round(cx, 1), z=round(cz, 1), base=round(H0, 1), na=na, r=FAR_R, lo=lo, step=step, b64=base64.b64encode(bytes(out)).decode())

def build_track():
    hk = H[::2]; skh = ','.join(str(int(round((v - H0) * 10))) for v in hk)   # every 10 m from the start line, decimetres above it
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    names = []
    for lab, s, lines in NAMES:
        x, z = at(s); names.append('      [%s, %s, %s, %s],' % (json.dumps(lab, ensure_ascii=False), f1(x), f1(z), json.dumps(lines)))
    turns = '[' + ','.join('[%s,%s]' % tuple(f1(v) for v in at(s)) for s in TURNS) + ']'
    D, LC, SK = scenery(); FAR = far_rings()
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    src = '''/* Track definition 'arifjan'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Arifjan, Kuwait: the permanent circuit in the coastal desert south-east of Arifjan, anticlockwise, in its real layout and scale: the start
  // line on the pit straight (south), the pits on its right with the race control and the grandstand building behind them, the left after
  // the pits, the long straight north beside the drag strip and the dry basin, the north left, the esses, the long left and the hairpin, the
  // infield (esses, the double right, the sharp right), the west straight and the last corner: %(km)s km on our line (5.61 km).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/arifjan/config.json: the raceway's way
  // 807928916 in its one-way direction), the corners at its nodes rounded (sigma 5 m); metres, origin = the start line, x east, z south.
  // GENERATED by tools/arifjan/build.py (edit the names, the pits and the text there).
  // Heights (AJ_H): Copernicus DEM GLO-30 less the buildings (OSM), smoothed; every 10 m from the start line, decimetres above it (%(h0)s m a.s.l.):
  // the desert plain falling gently east towards the sea.
  // Scenery data for the world builder (js/world-arifjan.js on js/world-rbring.js): terrain (dem: the same model, 16 m cells, heights above
  // the start line in 0.25 m steps), land cover (lc, 16 m cells: 0 the complex's compacted gravel, 1 watered grass, 2 the open desert's sand,
  // 3 the dry basin; OSM and ESA WorldCover), sk: the circuit's link roads (alt), the drag strip (drag: its start, its end), the grass
  // (OSM landuse=grass), the basin (OSM water=basin, intermittent: dry), the race control and the grandstand building (rc, gs: [x, z, length,
  // width, angle (deg)]), the other buildings ([x, z, length, width, angle, height]), the car park and the paved area, the karting tracks,
  // the motocross track, the fence and the service roads (OSM); the horizon (far: the highest ground in rings round the circuit, Copernicus DEM).
  // The names: plain descriptions only (no names of people, firms, events or the circuit).
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the land cover:
  // ESA WorldCover 2021 (CC BY 4.0).
  const AJ_H = [%(skh)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xdcd0ba, sun: 0xffe9c6, sunI: 1.2, sky: 0xacc0d4, gnd: 0xb49c76, hemiI: 0.72, tint: [1.03, 1.0, 0.94], sat: 0.97, haze: 0.24, hazeCol: [1, 0.87, 0.68], sunOff: [-66, 68, 48], split: [[0.97, 1.0, 1.04], [1.05, 1.0, 0.93]] },   // the coastal desert of Kuwait in the afternoon: a warm sun from the south-west, the dust's pale haze, a washed-out sky
    say: 'Arifjan', rainP: 0.04,
    grassNat: 0.5, lawn: [0.95, 1.06, 0.82],
    zivali: { a: ['camel', 'fox'], t: [], open: true },
    id: 'arifjan', name: 'Arifjan, Kuvajt', theme: 'arifjan', laps: 3, halfWidth: 6,
    desc: %(desc)s,
    en: { name: 'Arifjan, Kuwait', desc: %(desc_en)s },
    start: [0, 0], runoff: 1.3, inner: 5, side: 8, gradeForce: true, elevSmooth: 12, realKm: %(real)s,
    elev: AJ_H.map((h, i) => [i / AJ_H.length, h / 10]),
    // named places ([HUD label, x, z, the commentator's lines]): the corners and straights by plain descriptions, in their order round the lap
    names: [
%(names)s
    ],
    turns: %(turns)s,   // the 20 corners' apexes
    pit: %(pit)s,   // pit lane on the right of the pit straight: [centre offset to the right, from, to, the player's box] (metres from the start line)
    pitRow: %(row)s,   // the first and the last of the 13 crews' boxes (the garages: RB_LOOK.arifjan.pitBox)
    walls: %(walls)s,   // the pit wall 2.5 m past the road's edge along the lane
    stands: %(stands)s,   // (none by the road: the grandstand is the building behind the pits, js/world-arifjan.js)
    zaslon: { d: 84, side: -1, off: 17.5 },   // the big screen (js/world-zaslon.js) on the left by the start (across from the pits), turned towards the cars coming (node tools/zaslon-mesto.mjs arifjan)
    sectors: %(sectors)s,   // the three sectors of the timing screens: the long straight and the north, the hairpin and the infield, the west and the pit straight
    dem: %(dem)s,
    lc: %(lc)s,
    sk: %(sk)s,
    far: %(far)s,
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % (LEN / 1000), h0='%.1f' % H0, skh=skh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), real=REAL_KM, names='\n'.join(names), turns=turns,
           pit=json.dumps(PIT), row=json.dumps(PIT_ROW), walls=json.dumps(WALLS), stands=json.dumps(STANDS),
           sectors=json.dumps(SECTORS), dem=js(D), lc=js(LC), sk=js(SK), far=js(FAR), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'arifjan.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB;', NP, 'points, %.1f m;' % LEN, len(hk), 'heights; dem', D['nx'], 'x', D['nz'], '; lc', LC['nx'], 'x', LC['nz'], len(LC['rle']), 'chars')
    for k, v in (('dem', D), ('lc', LC), ('sk', SK), ('far', FAR)): print('  %-4s %5d KB' % (k, len(js(v).encode()) // 1024))

if __name__ == '__main__':
    build_track()
