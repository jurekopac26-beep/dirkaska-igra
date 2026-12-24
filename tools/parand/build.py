# Parand, Iran: the game's track file from the track data (tools/parand/parand.json and its PNG grids, made by tools/proga-podatki.py; the
# motorways, the main road, the railway, the roads being built, the power lines, the car parks and the tree row round the circuit cut out of
# the same OSM download by tools/parand/obcestje.py: obcestje.json; the far horizon past 12 km, the Alborz to the north, by
# tools/parand/obzorje.py: obzorje.json).
#   python3 -I tools/parand/build.py   -> js/tracks/parand.js (centre line, heights, names, pits, terrain, land cover, scenery data, horizon)
# Edit the names, the pits and the text here, not in the generated file. The track: docs/proge/parand.md.
import base64, json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'parand.json'))); O = json.load(open(os.path.join(HERE, 'obcestje.json')))
STEP = J['step']; RAW = np.array(J['line']).reshape(-1, 2); NP = len(RAW)
# (the finish line: the data's first point and its origin, on the long straight on the south of the grounds: tools/parand/config.json)

# ---- the centre line: OSM's raceway ways of the circuit, as raced, its nodes' corners rounded (sigma 5 m) ----
P = np.stack([ndimage.gaussian_filter1d(RAW[:, 0], 1.0, mode='wrap'), ndimage.gaussian_filter1d(RAW[:, 1], 1.0, mode='wrap')], 1)
SEG = np.hypot(*(np.roll(P, -1, 0) - P).T); LEN = float(SEG.sum()); CUM = np.r_[0, np.cumsum(SEG)[:-1]]
KD = cKDTree(P)

# ---- the heights: the ground model across the road (Copernicus DEM less the canopy and the buildings), its bumps and dips narrower than
# ~150 m and ~100 m taken out (the model's humps by the road are the earth banks and the parked trucks, not the road), smoothed (sigma 30 m):
# the plateau's gentle slope down to the south-east, the west end of the lap the highest (~1108 m), the dip of the east loops the lowest
# (~1091 m); the main straight one even grade, grades at most 3 % ----
def heights():
    h = np.array(J['hRaw'], float); cap = 0.03 * STEP
    h = ndimage.gaussian_filter1d(ndimage.grey_closing(ndimage.grey_opening(h, size=31, mode='wrap'), size=21, mode='wrap'), 6.0, mode='wrap')
    i0 = int(round(-200 / STEP)); i1 = int(round(690 / STEP)); a = h[i0]; b = h[i1]   # the main straight from Turn 17's exit to Turn 1's brakes
    for i in range(i0, i1 + 1): h[i] = a + (b - a) * (i - i0) / (i1 - i0)
    for _ in range(400):
        d = np.roll(h, -1) - h; ex = np.clip(np.abs(d) - cap, 0, None) * np.sign(d) / 2
        if not np.any(ex): break
        h += ex; h -= np.roll(ex, 1)
    return ndimage.gaussian_filter1d(h, 2.0, mode='wrap')
H = heights()
H0 = float(H[0])   # the finish line's height above the sea: the game's zero

def at(s):   # [x, z] on the line s metres after the start line
    s = s % LEN; i = int(np.searchsorted(CUM, s, 'right') - 1); j = (i + 1) % NP; f = (s - CUM[i]) / SEG[i]
    return [round(float(P[i, 0] + (P[j, 0] - P[i, 0]) * f), 1), round(float(P[i, 1] + (P[j, 1] - P[i, 1]) * f), 1)]

def sd(x, z):   # metres after the start line and to the right of the travel direction (x east, z south)
    d = np.hypot(P[:, 0] - x, P[:, 1] - z); i = int(d.argmin()); j = (i + 1) % NP; tx, tz = P[j] - P[i]; tl = math.hypot(tx, tz)
    return float(CUM[i]), float(((x - P[i, 0]) * -tz + (z - P[i, 1]) * tx) / tl)

def dline(x, z): return float(KD.query([x, z])[0])   # metres from the centre line

# ---- names on the HUD ([label, s, the commentator's lines]): plain descriptions only, no names of people, firms, races or the circuit
# (CLAUDE.md, Pravna varnost); the turns by their numbers, counted round the lap as we read them off the line (17: 11 right, 6 left) ----
NAMES = [
    ('Levi na koncu ravnine', 790, ['Hard on the brakes for the long left of Turn 1!', 'Left at the end of the straight, round to the east!', 'Down the gears for Turn 1!']),
    ('Desna lasnica', 1180, ['The right hairpin of Turns 2 and 3!', 'Right, and right again, back to the west!', 'Round the double apex of the hairpin!']),
    ('Levi pregib', 1390, ['The left of Turn 4!', 'A flick to the left!', 'Through Turn 4, the rights ahead!']),
    ('Desni na jugozahodu', 1525, ['The right of Turn 5, at the far south-west of the lap!', 'Right, out by the fields!', 'Through Turn 5!']),
    ('Desni proti severu', 1712, ['The right of Turn 6, up to the north!', 'Right, and climb to the top of the lap!', 'Turn 6, the highest corner!']),
    ('Desni na zadnjo ravnino', 1870, ['The right of Turn 7 onto the back straight!', 'Get it right here: the longest run east follows!', 'Out of Turn 7, foot down!']),
    ('Zadnja ravnina', 2250, ['Flat out down the back straight!', 'The back straight, look for the draft!', 'Side by side down the back straight!']),
    ('Leva lasnica', 2610, ['Hard on the brakes for the left hairpin of Turns 8 and 9!', 'The tight left, back to the west!', 'Round the left hairpin!']),
    ('Ostri desni', 2825, ['The tight right of Turn 10!', 'Right round the hairpin, back to the east!', 'Turn 10, the slowest of the lap!']),
    ('Desni ob dnu', 3201, ['The right of Turn 11, down into the dip!', 'Right, and down the slope!', 'Through Turn 11!']),
    ('Levo desno', 3330, ['The left of Turn 12 and the right of Turn 13!', 'Left, then right, keep it neat!', 'Through the left and right!']),
    ('Desna lasnica na vzhodu', 3640, ['The right hairpin of Turn 14, the far east of the lap!', 'Round the east hairpin, back to the west!', 'Turn 14, the lowest part of the lap!']),
    ('Ostri desni pred koncem', 3976, ['The tight right of Turn 15!', 'Hard on the brakes, very tight!', 'Round Turn 15!']),
    ('Desni in levi na ravnino', 4100, ['The right of Turn 16 and the last left onto the main straight!', 'Right, then the long left of Turn 17!', 'The last corners, onto the straight!']),
    ('Ciljna ravnina', 4440, ['Down the main straight past the pits!', 'Flat out along the main straight, the pits on the left!', 'The main straight, the lap is nearly done!']),
]
# the apexes of the 17 turns (their number boards, TV towers, photographers, recovery: World.rbring): 1 the long left at the end of the main
# straight, 2 and 3 the right hairpin, 4 the left flick, 5 the right at the south-west, 6 the right to the north, 7 the right onto the back
# straight, 8 and 9 the left hairpin, 10 the tight right, 11 the right into the dip, 12 the left, 13 the right, 14 the east hairpin, 15 the
# tight right, 16 the right, 17 the long left onto the main straight
TURNS = [790, 1140, 1230, 1390, 1525, 1712, 1870, 2580, 2635, 2825, 3201, 3320, 3435, 3640, 3976, 4045, 4160]

DESC = ('Dirkališče na suhi planoti jugozahodno od Teherana, zahodno od mesta Parand, okoli 1100 m nad morjem: 4,45 km v smeri urinega '
        'kazalca, 17 zavojev (11 desnih in 6 levih). Skoraj kilometer dolga ciljna ravnina mimo boksov s kontrolnim stolpom na levi, dolgi levi '
        'na koncu, desna lasnica in vijuganje na zahodnem koncu, najvišjem delu kroga, nato zadnja ravnina na vzhod, leva lasnica, ostri desni '
        'in zavoji po rahli kotanji do vzhodne lasnice ter ostri desni in dolgi levi na ciljno ravnino. Bleda puhlica in gramoz brez dreves, '
        'parkirišče in servisne ceste, za ograjo avtocesta s tovornjaki in železnica z vlakom, na obzorju gore Alborz. Boksi: zapelji vanje in '
        'mehaniki ti popravijo avto.')
DESC_EN = ('A circuit on the dry plateau south-west of Tehran, west of the town of Parand, about 1,100 m above the sea: 4.45 km, clockwise, '
           '17 turns (11 right, 6 left). The main straight, nearly a kilometre long, past the pits and the control tower on the left, the long '
           'left at its end, the right hairpin and the twists of the west end, the highest part of the lap, then the back straight to the east, '
           'the left hairpin, the tight right and the turns through a shallow dip to the east hairpin, and the tight right and the long left '
           'onto the main straight. Pale loess and gravel without trees, the car park and the service roads, the motorway with its lorries and '
           'the railway with its train past the fence, the Alborz mountains on the horizon. The pits: drive in and the mechanics fix your car.')

# ---- the pits (Core.Track.pitAt): OSM has no pit lane here; the lane on the left of the main straight (the inside, as the car park and the
# service building OSM has there), from after the last corner to before Turn 1's brakes; the 13 crews' boxes after the start line, the
# player's the 7th; the garages along the lane from the start line (clear of the service building, which stands before it, and of the
# service road that comes in from the car park at ~295 m); the pit wall 2.5 m past the road's edge ----
PIT = [-15, -200, 480, 125]   # (the player's box: the 7th crew's, 120 .. 130 m: Core's crewBoxes, the box centres pitRow[0] + 5 + 10 k)
PIT_ROW = [60, 180]
PIT_BOX = [0, 250, -1]   # (the garages: World's RB_LOOK.parand.pitBox; the crews' 13 open)
WALLS = [[-200, 480, -1, 2.5]]   # the pit wall along the lane
STANDS = []   # (no grandstands: a test and club circuit; a few people by the pits)
SECTORS = [1600, 3000]
# the DRS zone (Race._drs): [turn, detection, activation (metres before / after that turn), the next turn]: detection 150 m before Turn 17,
# open from 80 m after it along the main straight to Turn 1
DRS = [[17, -150, 80, 1]]
REAL_KM = 4.45

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

# ---- the scenery: terrain (dem), land cover (lc), the buildings, the roads (sk), the horizon (far) ----
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):   # a grid of the data (its corner in our frame: the data's origin is the finish line)
    g = dict(J['grids'][name]); a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

def sample(g, a, X, Z, heights):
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

def scenery():
    M = 600; c = 16
    x0 = math.floor((P[:, 0].min() - M) / c) * c; z0 = math.floor((P[:, 1].min() - M) / c) * c
    nx = int(math.ceil((P[:, 0].max() + M - x0) / c)) + 1; nz = int(math.ceil((P[:, 1].max() + M - z0) / c)) + 1
    # terrain: Copernicus DEM less the canopy and the buildings (20 m) on 16 m cells, above the finish line in steps of 0.05 m multiples from
    # its lowest point (the plateau sloping gently to the south-east, the motorway's embankments and the dug-out cuts of the new roads)
    gd, ad = grid('dem')
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True) - H0
    lo = math.floor(hv.min() - 2); step = max(0.1, math.ceil((hv.max() + 2 - lo) / 254 * 20) / 20)
    dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.1, b64=b64bytes(dem))
    # land cover, 16 m cells: 0 the bare loess and gravel of the plateau (ESA WorldCover's bare ground, and where it has no data), 1 the sparse
    # steppe (its shrubland and grassland: camelthorn, saltbush), 2 the fields (its cropland: the irrigated plots and the tree nurseries to
    # the south), 3 the paved and built land past 60 m of the centre line (its built-up, OSM's car parks): ESA WorldCover and OSM over it
    g1, a1 = grid('lc'); g2, a2 = grid('lu')
    lnx = nx - 1; lnz = nz - 1; votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False)
            dl = KD.query(np.c_[X.ravel(), Z.ravel()])[0].reshape(X.shape)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | (wc == 30)] = 1; cls[wc == 40] = 2
            cls[((wc == 50) | (lu == 14)) & (dl > 60)] = 3   # (WorldCover's built-up within 60 m is the track's own asphalt and run-offs)
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the buildings by the circuit (OSM, within 60 m): [x, z, length, width, angle (deg), height]: the one service building on the left before
    # the start line
    bld = []
    for b in J['bld']:
        x, z, l, w, ang, hgt, kind, s, d = b
        hh = hgt if hgt > 0 else 3.2 if kind == 4 else 9.0 if l * w > 2000 else 6.5 if l * w > 500 else 5.0 if l * w > 100 else 3.2
        bld += [round(x, 1), round(z, 1), round(l, 1), round(w, 1), round(math.degrees(ang)), hh]
    # the service roads round the circuit (OSM highway=service within 60 m): [n, x0, z0, x1, z1, ...], not their last metres by the pit lane
    # (where they reach the lap the pit lane and its apron are the asphalt)
    svc = []
    for r in J['roads']:
        if r[3] == 2 or r[0] not in ('service', 'unclassified', 'track'): continue
        q = np.array(r[-1], float).reshape(-1, 2); dense = [q[0]]
        for a, b in zip(q, q[1:]):
            m = max(1, int(math.ceil(np.hypot(*(b - a)) / 8))); dense += [a + (b - a) * t / m for t in range(1, m + 1)]
        keep = [p for p in dense if dline(*p) > 34]
        if len(keep) > 1: svc += [len(keep)] + [round(float(v), 1) for p in keep for v in p]
    # the roads past the fence (obcestje.json, OSM): mw the motorways ([lanes, x, z, ...]), pr the main road ([lanes, x, z, ...]), sec the
    # local roads, con the new roads being built (dirt), rail the railway, pow the power lines (their pylons at the nodes, within 2.2 km), park
    # the car parks (outlines), row the tree row
    pow_ = []
    for ln in O['pow']:
        q = np.array(ln).reshape(-1, 2); d = KD.query(q)[0]; idx = np.where(d < 2200)[0]
        if len(idx) < 2: continue
        a, b = max(0, idx.min() - 1), min(len(q) - 1, idx.max() + 1); pow_.append([round(float(v), 1) for v in q[a:b + 1].ravel()])
    SK = dict(bld=bld, svc=svc, mw=O['mw'], pr=O['pr'], sec=O['sec'], con=O['con'], rail=O['rail'], pow=pow_, park=O['park'], row=O['row'])
    return D, LC, SK

# ---- the horizon (def.far for Riverside's rsFar): the highest ground in rings round the circuit: the plateau's low ridges and the towns to
# 12 km (the data's far grid, Copernicus DEM GLO-30), then to 88 km (obzorje.json, GLO-90): the Alborz range along the north, its crest
# 3-4 km above the sea, the hills of the plateau to the south and the west ----
FAR_R = [1500, 2000, 2700, 3500, 4500, 5600, 7000, 8500, 10000, 11500]   # the near rings' outer distances (m from the circuit's middle)
def far_rings(na=180, step=16):
    g, a = grid('far'); A = a.astype(np.float64) / 10 - 100
    Z = json.load(open(os.path.join(HERE, 'obzorje.json'))); assert Z['na'] == na
    cx, cz = float(P[:, 0].mean()), float(P[:, 1].mean()); out = bytearray(); lo = math.floor((H0 - 30) / step) * step
    for k, r1 in enumerate(FAR_R):
        r0 = FAR_R[k - 1] if k else 1100
        for q in range(na):
            m = lo
            for da in (-0.33, 0, 0.33):   # (a third of a direction's width either side: no peak missed between two)
                az = (q + da) / na * 2 * math.pi
                for r in np.arange(r0, r1 + 1, 40):
                    i = int((cx + math.sin(az) * r - g['x0']) / g['cell']); j = int((cz - math.cos(az) * r - g['z0']) / g['cell'])   # (az clockwise from north: x east, z south)
                    if 0 <= i < g['nx'] and 0 <= j < g['nz']: m = max(m, A[j, i])
            out.append(int(min(255, max(0, round((m - lo) / step)))))
    for hr in Z['h']:
        for v in hr: out.append(int(min(255, max(0, round((v - lo) / step)))))
    # the snow on the Alborz by the season (m a.s.l.): the crests white into early summer, the snow down the slopes in winter
    return dict(x=round(cx, 1), z=round(cz, 1), base=round(H0, 1), na=na, r=FAR_R + Z['r'], lo=lo, step=step, snow=dict(summer=3900, autumn=3300, winter=2100),
                b64=base64.b64encode(bytes(out)).decode())

def svc_iter(a):
    k = 0
    while k < len(a): n = a[k]; yield a[k + 1:k + 1 + 2 * n]; k += 1 + 2 * n

def info():
    d1 = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) / 2; d2 = np.roll(P, -1, 0) - 2 * P + np.roll(P, 1, 0)
    k = (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.hypot(*d1.T) ** 3; ks = ndimage.uniform_filter1d(k, 3, mode='wrap')
    print('  tightest: R %.1f m at %.0f m' % (1 / np.abs(ks).max(), CUM[np.abs(ks).argmax()]))
    hd = lambda s: (math.degrees(math.atan2(at(s + 3)[0] - at(s - 3)[0], -(at(s + 3)[1] - at(s - 3)[1]))) + 360) % 360   # (compass: 0 north, 90 east)
    print('  turns (heading in -> out):', ' '.join('%d:%.0f>%.0f' % (n + 1, hd(s - 60), hd(s + 60)) for n, s in enumerate(TURNS)))
    ar = 0.5 * float(np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]))
    print('  area %.0f m2: %s on the map' % (abs(ar), 'clockwise' if ar > 0 else 'anticlockwise'))

def build_track():
    hk = H[::2]; ph = ','.join(str(int(round((v - H0) * 10))) for v in hk)   # every 10 m from the finish line, decimetres above it
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    names = []
    for lab, s, lines in NAMES:
        x, z = at(s); names.append('      [%s, %s, %s, %s],' % (json.dumps(lab, ensure_ascii=False), f1(x), f1(z), json.dumps(lines)))
    turns = '[' + ','.join('[%s,%s]' % tuple(f1(v) for v in at(s)) for s in TURNS) + ']'
    D, LC, SK = scenery(); FAR = far_rings()
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    src = '''/* Track definition 'parand'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Parand, Iran: the circuit on the dry plateau south-west of Tehran, west of the town of Parand, about 1,100 m above the sea, clockwise, in
  // its real layout and scale: the finish line on the main straight (the pits on the left), the long left of Turn 1 at its end, the right
  // hairpin of Turns 2 and 3, the left flick of Turn 4, the rights of Turns 5, 6 and 7 round the west end onto the back straight, the left
  // hairpin of Turns 8 and 9, the tight right of Turn 10, the right of Turn 11 into the dip, the left and right of Turns 12 and 13, the east
  // hairpin of Turn 14, the tight right of Turn 15, the right of Turn 16 and the long left of Turn 17 onto the main straight: %(km)s km on
  // our line.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/parand/config.json: the raceway ways of
  // the circuit), the corners at its nodes rounded (sigma 5 m); metres, origin = the finish line, x east, z south. GENERATED by
  // tools/parand/build.py (edit the names, the pits and the text there).
  // Heights (PA_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height) and the buildings (OSM), its bumps taken out,
  // smoothed, grades at most 3 %%, the main straight one grade; every 10 m from the finish line, decimetres above it (%(h0)s m a.s.l.): the
  // plateau, %(hmin)s .. %(hmax)s m round the lap.
  // Scenery data for the world builder (js/world-parand.js on js/world-rbring.js): terrain (dem: the same model, 16 m cells, heights above
  // the finish line), land cover (lc, 16 m cells: 0 the bare loess and gravel, 1 the sparse steppe, 2 the fields, 3 the paved and built
  // land: ESA WorldCover and OSM), and sk: the service building (bld: [x, z, length, width, angle (deg), height]), the service roads (svc:
  // [points, x, z, ...]), the motorways (mw: [lanes, x, z, ...]), the main road (pr), the local roads (sec), the new roads being built (con),
  // the railway (rail), the power lines (pow: their pylons at the points), the car parks (park: outlines) and the tree row (row): OSM,
  // tools/parand/obcestje.py; the horizon (far: the highest ground in rings round the circuit to 88 km, Copernicus DEM GLO-30 and GLO-90,
  // tools/parand/obzorje.py, for Riverside's rsFar).
  // The names: plain descriptions only (no names of people, firms, races or the circuit).
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 and WorldDEM-90 © DLR
  // e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights
  // reserved; the land cover: ESA WorldCover 2021 (CC BY 4.0); the canopy: Meta and World Resources Institute, High Resolution Canopy
  // Height Maps (CC BY 4.0).
  const PA_H = [%(ph)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xd8d2c4, sun: 0xfff0d6, sunI: 1.22, sky: 0x93b4d4, gnd: 0xb3a183, hemiI: 0.68, tint: [1.02, 1.0, 0.96], sat: 0.94, haze: 0.2, hazeCol: [0.94, 0.88, 0.78], sunOff: [-70, 66, 38], split: [[0.98, 1.0, 1.03], [1.04, 1.0, 0.94]] },   // the plateau south-west of Tehran in the afternoon: a strong sun through the city's dusty haze, a pale sky, the loess bleached
    say: 'Parand', rainP: 0.07,
    grassNat: 0.3, lawn: [1.08, 1.0, 0.78],
    zivali: { a: ['fox', 'hare', 'sheep'], t: [], open: true },
    id: 'parand', name: 'Parand, Iran', theme: 'parand', laps: 2, halfWidth: 6,
    desc: %(desc)s,
    en: { name: 'Parand, Iran', desc: %(desc_en)s },
    start: [0, 0], runoff: 1.3, inner: 5, side: 7, gradeForce: true, elevSmooth: 10, realKm: %(real)s, runoffTarmac: true, offSurface: 'gravel',
    elev: PA_H.map((h, i) => [i / PA_H.length, h / 10]),
    // named places ([HUD label, x, z, the commentator's lines]): the corners by plain descriptions, in their order round the lap
    names: [
%(names)s
    ],
    turns: %(turns)s,   // the apexes of Turns 1-17 (their number boards): the long left, the right hairpin (2, 3), the left flick, the three rights round the west end, the left hairpin (8, 9), the tight right, the right into the dip, the left and right, the east hairpin, the tight right, the right and the long left onto the main straight
    pit: %(pit)s,   // pit lane on the left of the main straight: [centre offset to the right (negative: the left), from, to, the player's box] (metres from the finish line)
    pitRow: %(row)s,   // the first and the last of the 13 crews' boxes (the garages: RB_LOOK.parand.pitBox)
    walls: %(walls)s,   // the pit wall 2.5 m past the road's edge along the lane
    stands: %(stands)s,   // (no grandstands: a few people by the pits)
    drs: %(drs)s,   // the DRS zone: [turn, detection, activation (metres from that turn), the next turn]: the main straight from Turn 17 to Turn 1
    sectors: %(sectors)s,   // the three sectors of the timing screens: the west end, the back straight to the dip, the east loops and the main straight
    dem: %(dem)s,
    lc: %(lc)s,
    sk: %(sk)s,
    far: %(far)s,
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % (LEN / 1000), ph=ph, h0='%.1f' % H0, hmin='%.0f' % H.min(), hmax='%.0f' % H.max(), desc=json.dumps(DESC, ensure_ascii=False),
           desc_en=json.dumps(DESC_EN, ensure_ascii=False), real=REAL_KM, names='\n'.join(names), turns=turns,
           pit=json.dumps(PIT), row=json.dumps(PIT_ROW), walls=json.dumps(WALLS), stands=json.dumps(STANDS), drs=json.dumps(DRS),
           sectors=json.dumps(SECTORS), dem=js(D), lc=js(LC), sk=js(SK), far=js(FAR), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'parand.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB;', NP, 'points, %.1f m;' % LEN, len(hk), 'heights (%.1f .. %.1f m above the finish line, %.1f m a.s.l.);' % (hk.min() - H0, hk.max() - H0, H0),
          'dem', D['nx'], 'x', D['nz'], 'lo %.1f step %.2f' % (D['lo'], D['step']), '; lc', LC['nx'], 'x', LC['nz'], len(LC['rle']), 'chars; buildings', len(SK['bld']) // 6,
          '; service roads', sum(1 for _ in svc_iter(SK['svc'])))
    g = np.abs(np.roll(H, -2) - np.roll(H, 2)) / (4 * STEP); print('  steepest grade %.1f %% at s %.0f' % (g.max() * 100, CUM[int(g.argmax())]))
    for k, v in (('dem', D), ('lc', LC), ('sk', SK), ('far', FAR)): print('  %-4s %5d KB' % (k, len(js(v).encode()) // 1024))
    info()

if __name__ == '__main__':
    build_track()
