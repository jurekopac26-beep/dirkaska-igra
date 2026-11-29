# Khubayb ar Rim, Savdova Arabija: the game's track file from the track data (tools/khubayb/khubayb.json and its PNG grids, made by
# tools/proga-podatki.py).
#   python3 -I tools/khubayb/build.py   -> js/tracks/khubayb.js (centre line, heights, names, pits, terrain, land cover, scenery data, horizon)
# Edit the names, the pits and the text here, not in the generated file. The track: docs/proge/khubayb.md (docs/proge-15.md, #4).
import base64, json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'khubayb.json')))
STEP = J['step']; RAW = np.array(J['line']).reshape(-1, 2); NP = len(RAW)

# ---- the centre line: OSM's raceway w332379311, anticlockwise as raced (oneway=yes), its nodes' corners rounded; the start line its first
# node (OSM has no finish line): on the main straight, level with the pit lane, ~150 m before the pit building ----
P = np.stack([ndimage.gaussian_filter1d(RAW[:, 0], 1.0, mode='wrap'), ndimage.gaussian_filter1d(RAW[:, 1], 1.0, mode='wrap')], 1)
SEG = np.hypot(*(np.roll(P, -1, 0) - P).T); LEN = float(SEG.sum()); CUM = np.r_[0, np.cumsum(SEG)[:-1]]
def mv(q): return [round(v, 1) for v in q]   # (the data's frame is ours: the start line its origin)

# ---- the heights: the ground model across the road (Copernicus DEM), its bumps and dips narrower than ~150 m and ~100 m taken out (the
# model's humps of the banks and the buildings by the road, not the road), smoothed: the circuit on the plateau west of Riyadh, ~700 m above
# the sea, nearly level (696-704 m in the model): the main straight level, a gentle rise to the hairpins in the north, grades at most 4.5 % ----
def heights():
    h = np.array(J['hRaw'], float); cap = 0.045 * STEP
    h = ndimage.gaussian_filter1d(ndimage.grey_closing(ndimage.grey_opening(h, size=31, mode='wrap'), size=21, mode='wrap'), 6.0, mode='wrap')
    i0 = int(round(-220 / STEP)); i1 = int(round(600 / STEP)); a = h[i0]; b = h[i1]   # the main straight level from the last left's exit to Turn 1's brakes
    for i in range(i0, i1 + 1): h[i] = a + (b - a) * (i - i0) / (i1 - i0)
    for _ in range(400):
        d = np.roll(h, -1) - h; ex = np.clip(np.abs(d) - cap, 0, None) * np.sign(d) / 2
        if not np.any(ex): break
        h += ex; h -= np.roll(ex, 1)
    return ndimage.gaussian_filter1d(h, 2.0, mode='wrap')
H = heights()
H0 = float(H[0])   # the start line's height above the sea: the game's zero

def at(s):   # [x, z] on the line s metres after the start line
    s = s % LEN; i = int(np.searchsorted(CUM, s, 'right') - 1); j = (i + 1) % NP; f = (s - CUM[i]) / SEG[i]
    return [round(float(P[i, 0] + (P[j, 0] - P[i, 0]) * f), 1), round(float(P[i, 1] + (P[j, 1] - P[i, 1]) * f), 1)]

def sd(x, z):   # metres after the start line and to the right of the travel direction (x east, z south)
    d = np.hypot(P[:, 0] - x, P[:, 1] - z); i = int(d.argmin()); j = (i + 1) % NP; tx, tz = P[j] - P[i]; tl = math.hypot(tx, tz)
    return float(CUM[i]), float(((x - P[i, 0]) * -tz + (z - P[i, 1]) * tx) / tl)

# ---- names on the HUD ([label, s, the commentator's lines]): plain descriptions only, no names of people, firms, races or the circuit
# (CLAUDE.md, Pravna varnost); 12 turns (9 left, 3 right: anticlockwise) ----
NAMES = [
    ('Levi na koncu ravnine', 625, ['Turn 1, the left at the end of the main straight!', 'Left at the end of the straight, and the brakes for Turn 2!', 'Through Turn 1!']),
    ('Ostri levi na jugu', 755, ['Hard on the brakes for the tight left of Turn 2!', 'The tight left at the south end of the circuit!', 'Down the gears for Turn 2!']),
    ('Hitri desni', 895, ['The fast right of Turn 3!', 'Right, and flat out to the north!', 'Through Turn 3, foot down!']),
    ('Levi proti severu', 1090, ['The left of Turn 4!', 'Left, and up the long run to the north!', 'Round Turn 4!']),
    ('Hitri levi pregib', 1305, ['Flat through the left kink of Turn 5!', 'The fast kink, past the infield roads!', 'Turn 5, foot down!']),
    ('Dolgi desni', 1465, ['The long right of Turn 6!', 'Right, and the load builds!', 'Through the long right!']),
    ('Desna lasnica', 1725, ['Hard on the brakes for the right hairpin of Turn 7!', 'The tight right hairpin in the north!', 'Round the hairpin, the slowest corner!']),
    ('Leva lasnica', 1995, ['Hard on the brakes for the left hairpin of Turn 8!', 'The left hairpin, back to the south!', 'Round Turn 8!']),
    ('Levi na koncu zadnje ravnine', 2400, ['Turn 9, the left at the end of the back straight!', 'Left, hard on the brakes!', 'Through Turn 9!']),
    ('Desni pregib', 2515, ['The right kink of Turn 10!', 'Right, and the pits ahead!', 'Through Turn 10!']),
    ('Levi pregib', 2650, ['The left of Turn 11, past the pit entry!', 'Left, the pit lane on the right!', 'Through Turn 11!']),
    ('Zadnji levi', 2725, ['The last left, onto the main straight!', 'Turn 12, and the run to the line!', 'Through the final corner!']),
    ('Ciljna ravnina', 2900, ['Down the main straight, the pits on the right!', 'Flat out along the main straight!', 'The main straight, the lap is nearly done!']),
]
# the apexes of the circuit's 12 turns (their number boards, the recovery: World.rbring): 1 the left at the end of the main straight, 2 the
# tight left in the south, 3 the fast right, 4 the left towards the north, 5 the left kink, 6 the long right, 7 the right hairpin, 8 the left
# hairpin, 9 the left at the end of the back straight, 10 the right kink, 11 the left kink, 12 the last left
TURNS = [640, 762, 900, 1095, 1310, 1470, 1730, 2000, 2405, 2520, 2655, 2730]

DESC = ('Stalno dirkališče v puščavi na planoti zahodno od Rijada, pri vasi Khubayb ar Rim: 3,0 km v nasprotni smeri urinega kazalca, '
        '12 zavojev (9 levih in 3 desni). Ciljna ravnina proti jugu mimo trinadstropne stavbe ob boksih na desni, ostri levi na jugu, '
        'hitri desni in dolga pot na sever do desne in leve lasnice, zadnja ravnina, levi, desni in levi pregib in zadnji levi na ciljno '
        'ravnino. Ob progi kartodrom in motokros, parkirišča, servisne ceste med notranjimi križišči. Oranžno-rožnat pesek planote, '
        'gramoz, redko grmičevje in akacije, kamele, suha meglica in nizka obzorja, boksi (zapelji vanje in mehaniki ti popravijo avto).')
DESC_EN = ('A permanent circuit in the desert on the plateau west of Riyadh, by the village of Khubayb ar Rim: 3.0 km, anticlockwise, 12 '
           'turns (9 left, 3 right). The main straight to the south past the three-storey building by the pits on the right, the tight '
           'left in the south, the fast right and the long run to the north to the right and the left hairpins, the back straight, the '
           'left, right and left kinks and the last left onto the main straight. A karting track and a motocross course by the circuit, '
           'car parks, service roads between the infield junctions. The plateau\'s orange-pink sand, gravel, sparse shrubs and acacias, '
           'camels, a dry haze and low horizons, the pits (drive in and the mechanics fix your car).')

# ---- the pits (Core.Track.pitAt): OSM's pit lane (w332379331) leaves the circuit at Turn 11, loops out round the paddock and runs beside the
# main straight ~18 m to the right of the centre line from 195 m before the start line to ~470 m after it, then out past Turn 1 (the game:
# the lane along the straight, the loop and the way out past Turn 1 drawn as asphalt: sk.alt); the 13 crews' boxes along the three-storey
# pit building (OSM w332636446, s 143-219, its front ~25 m from the centre line), the player's the 7th ----
PIT = [17, -195, 470, 185, 60]
PIT_ROW = [120, 240]
PIT_BOX = [115, 250, 1]
WALLS = [[-195, 470, 1, 2.5]]   # the pit wall along the lane
PIT_BLD = 0   # (J['bld'][0]: the three-storey building behind the garages: sk.pitb)
SECTORS = [1000, 2000]
REAL_KM = 3.0

# ---- from OSM, not in the track data: the circuit's other raceway links (the infield junctions' short cuts: w332379312-17), the pit lane's
# loop and its way out (w332379331), the karting track and its pit lane (w332379339-40), the motocross course (w332379341, dirt) and the car
# parks (amenity=parking); [x, z, ...] in our frame, 0.5 m ----
ALT = [
    [210.0, -80.5, 72.0, -105.0, 60.0, -108.5, 52.0, -113.5, 48.5, -123.0, 49.5, -130.0, 52.0, -136.0, 59.5, -139.5, 79.0, -139.5, 93.0, -144.5,
     99.0, -152.0, 102.5, -162.5, 104.0, -173.0, 100.0, -188.0, 93.0, -196.0, 81.5, -203.5, 70.5, -206.5, 59.5, -206.0, 48.0, -200.5, 36.5, -189.5],   # w332379312
    [238.0, 456.5, 213.5, 291.5],   # w332379313
    [105.0, 120.5, 118.0, 57.5, 120.5, 30.0, 119.0, 5.5, 114.5, -6.5, 106.5, -20.0, 91.0, -31.5, 74.5, -38.5, 56.5, -39.5, 42.0, -37.0, 19.0, -27.0, 11.0, -19.0, 0.0, 0.0],   # w332379314
    [143.0, 99.5, 128.0, 81.0, 118.0, 57.5],   # w332379315
    [-90.0, 447.5, -82.5, 478.0, -67.5, 498.0, -52.0, 509.5, -35.5, 516.0, -18.0, 515.5, -5.5, 511.0, 6.5, 504.5, 16.5, 496.0, 26.5, 483.5,
     32.0, 470.5, 41.5, 434.5, 73.5, 272.0],   # w332379316
    [-108.5, 540.0, -91.5, 565.0, -87.5, 575.5, -85.0, 589.5, -84.0, 628.0, -82.5, 658.5, -79.5, 675.5, -72.5, 693.5],   # w332379317
    [150.4, -198.3, 146.2, -229.0, 120.5, -316.5, 111.5, -330.5, 98.5, -341.0, 78.5, -347.0, 57.5, -346.5, 44.5, -342.0, 35.5, -335.0, 27.0, -325.5,
     24.0, -318.5, 10.5, -251.0, 12.0, -235.0, 18.0, -212.0, 18.8, -194.2],   # w332379331 the pit lane's loop
]
KART = [
    [-333.0, 217.5, -288.5, 8.0, -292.5, -5.5, -302.5, -17.5, -315.5, -19.5, -329.0, -14.0, -336.5, -4.5, -337.0, 9.5, -328.5, 26.5, -328.5, 40.5,
     -338.0, 52.5, -350.0, 61.5, -413.5, 111.0, -426.0, 114.0, -442.0, 115.5, -455.0, 115.5, -473.5, 121.0, -483.0, 135.5, -482.0, 156.0, -484.5, 177.5,
     -496.0, 220.0, -508.0, 235.5, -525.0, 243.5, -544.5, 255.5, -551.5, 271.0, -551.5, 289.5, -538.5, 294.5, -517.0, 288.0, -500.0, 272.0, -483.0, 269.5,
     -472.0, 281.0, -460.0, 296.0, -444.5, 304.5, -429.0, 306.0, -415.0, 304.0, -404.0, 292.0, -401.0, 281.0, -401.0, 275.0, -411.0, 266.5, -422.5, 264.0,
     -431.0, 255.5, -436.5, 245.0, -439.0, 228.5, -436.5, 214.5, -428.0, 203.0, -417.0, 197.5, -401.0, 196.0, -381.5, 201.5, -370.0, 213.0, -358.0, 228.5,
     -348.5, 235.0, -340.0, 231.5, -333.0, 217.5],   # w332379339 the karting track (closed)
    [-348.5, 235.0, -338.5, 237.0, -326.0, 231.5, -316.0, 217.0, -274.5, 30.5, -277.0, 21.0, -288.5, 8.0],   # w332379340 its pit lane
]
MOTO = [-254.5, -28.0, -252.5, -11.0, -251.0, 2.5, -243.5, 17.0, -233.0, 21.0, -218.0, 23.0, -205.0, 25.0, -195.5, 26.5, -188.0, 25.0, -185.0, 14.5,
        -178.0, -17.0, -175.0, -28.5, -171.5, -44.5, -169.0, -56.5, -172.0, -62.0, -177.5, -62.0, -183.0, -44.0, -189.5, -9.5, -191.0, 0.5, -207.0, 3.0,
        -224.0, -6.0, -233.0, -12.5, -236.0, -21.5, -222.0, -28.0, -203.5, -35.5, -199.0, -41.0, -200.5, -49.0, -206.0, -73.5, -206.5, -77.5, -224.5, -103.5,
        -245.0, -111.5, -269.0, -111.0, -272.5, -104.5, -268.5, -99.0, -247.0, -89.0, -244.0, -88.5, -227.0, -77.0, -228.5, -71.5, -247.0, -74.0, -275.0, -87.5,
        -282.5, -91.5, -285.5, -103.5, -289.0, -112.5, -294.0, -114.0, -298.0, -97.0, -291.5, -81.5, -281.5, -73.5, -265.5, -66.5, -241.0, -60.5, -229.0, -56.5,
        -224.0, -50.5, -225.5, -45.5, -231.5, -46.5, -253.5, -50.5, -276.5, -56.0, -281.0, -53.5, -277.5, -51.0, -268.5, -44.5, -259.5, -40.5, -255.0, -34.0,
        -254.5, -28.0]   # w332379341 the motocross course (closed, dirt)
PARK = [
    [-99.0, -168.0, -47.0, -157.5, -82.5, 17.0, -134.5, 6.5],
    [-238.0, 37.0, -276.5, 224.0, -222.5, 234.5, -184.5, 47.5],
    [-147.5, 74.0, -174.0, 200.5, -123.5, 211.0, -97.0, 84.5],
    [-192.5, 302.0, -224.5, 457.0, -181.5, 466.0, -149.0, 311.0],
    [-387.0, -198.5, -268.5, -181.5, -205.5, -239.5, -153.0, -284.5, -125.0, -431.0],
]

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

# ---- the scenery: terrain (dem), land cover (lc), the buildings, the roads, the other tracks and the car parks (sk), the horizon (far) ----
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):
    g = dict(J['grids'][name]); a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

def sample(g, a, X, Z, heights):
    gx = (X - g['x0']) / g['cell'] - 0.5; gz = (Z - g['z0']) / g['cell'] - 0.5
    v = ndimage.map_coordinates(a.astype(np.float32), [gz, gx], order=1 if heights else 0, mode='constant', cval=0 if not heights else 0)
    if heights:
        v = ndimage.map_coordinates(a.astype(np.float32), [gz, gx], order=1, mode='nearest'); return v / 10.0 - 100.0
    return v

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

def poly_in(q, X, Z):   # a point-in-polygon mask (even-odd) of the flat [x, z, ...] outline q over the grids X, Z
    q = np.array(q).reshape(-1, 2); m = np.zeros(X.shape, bool); n = len(q)
    for k in range(n):
        x1, z1 = q[k]; x2, z2 = q[(k + 1) % n]
        c = ((z1 > Z) != (z2 > Z)) & (X < (x2 - x1) * (Z - z1) / ((z2 - z1) or 1e-9) + x1); m ^= c
    return m

def line_dist(q, X, Z):   # the distance from the polyline q to every point of X, Z
    q = np.array(q).reshape(-1, 2); d = np.full(X.shape, 1e9)
    for k in range(len(q) - 1):
        ax, az = q[k]; bx, bz = q[k + 1]; vx, vz = bx - ax, bz - az; L2 = vx * vx + vz * vz or 1e-9
        t = np.clip(((X - ax) * vx + (Z - az) * vz) / L2, 0, 1); d = np.minimum(d, np.hypot(X - ax - t * vx, Z - az - t * vz))
    return d

def dem_fixed():   # the ground model with the pit building's pit filled (the building taken off the surface model dug a hollow where the
    # ground was level; its footprint and 20 m round filled from the ground round it: a Laplace fill)
    g, a = grid('dem'); A = a.astype(np.float64) / 10 - 100
    X, Z = np.meshgrid(g['x0'] + (np.arange(g['nx']) + 0.5) * g['cell'], g['z0'] + (np.arange(g['nz']) + 0.5) * g['cell'])
    M = np.zeros(A.shape, bool)
    for b in J['bld']:
        x, z, l, w, ang = b[:5]
        if l * w < 1000: continue
        ca, sa = math.cos(ang), math.sin(ang); u = (X - x) * ca + (Z - z) * sa; v = -(X - x) * sa + (Z - z) * ca
        M |= (np.abs(u) < l / 2 + 20) & (np.abs(v) < w / 2 + 20)
    F = A.copy(); F[M] = A[~M].mean() if M.any() else 0
    for _ in range(500):
        F[M] = ((np.roll(F, 1, 0) + np.roll(F, -1, 0) + np.roll(F, 1, 1) + np.roll(F, -1, 1)) / 4)[M]
    return g, np.round((F + 100) * 10)

def scenery():
    M = 560; c = 16
    x0 = math.floor((P[:, 0].min() - M) / c) * c; z0 = math.floor((P[:, 1].min() - M) / c) * c
    nx = int(math.ceil((P[:, 0].max() + M - x0) / c)) + 1; nz = int(math.ceil((P[:, 1].max() + M - z0) / c)) + 1
    # terrain: Copernicus DEM less the buildings (20 m, the pit building's hollow filled) on 16 m cells, above the start line in steps of
    # 0.05 m multiples from its lowest point
    gd, ad2 = dem_fixed()
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad2, X, Z, True) - H0
    lo = math.floor(hv.min() - 2); step = max(0.25, math.ceil((hv.max() + 2 - lo) / 254 * 20) / 20)
    dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.1, b64=b64bytes(dem))
    # land cover, 16 m cells: 0 the circuit's own ground (graded sand and grit: the infield and 150 m round the circuit, round the karting
    # track and the motocross course), 1 none (no lawns here), 2 the open desert of the plateau (ESA WorldCover's bare and sparse: sand,
    # stones, a few shrubs), 3 paved (the car parks: OSM amenity=parking; WorldCover's built-up off the road: the paddock and the buildings)
    g1, a1 = grid('lc'); g2, a2 = grid('lu')
    lnx = nx - 1; lnz = nz - 1; votes = np.zeros((4, lnz, lnx), np.float32)
    line = np.vstack([P, P[:1]]).ravel()
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); dl = line_dist(line, X, Z)
            near = (dl < 150) | poly_in(line, X, Z) | (line_dist(KART[0], X, Z) < 40) | (line_dist(MOTO, X, Z) < 30)
            cls = np.full(wc.shape, 2, np.int8); cls[near] = 0
            cls[(wc == 50) & (dl > 14)] = 3
            cls[lu == 14] = 3
            for q in PARK: cls[poly_in(q, X, Z)] = 3
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the buildings by the circuit (OSM, within 60 m): [x, z, length, width, angle (deg), height]: not the pit building (the builder's garages and pitb)
    bld = []
    for k, b in enumerate(J['bld']):
        if k == PIT_BLD: continue
        x, z, l, w, ang, hgt, kind, s, d = b
        hh = hgt if hgt > 0 else 12.0 if l * w > 4000 else 7.5 if l * w > 500 else 5.0 if l * w > 100 else 3.0
        bld += [round(x, 1), round(z, 1), round(l, 1), round(w, 1), round(math.degrees(ang)), hh]
    # the pit building behind the garages: a box from 9.3 m behind the garages' front (the builder's: 18 m past the pit wall) to the outline's
    # back, along the building (OSM: three storeys, 10.5 m)
    x, z, l, w, ang, hgt = J['bld'][PIT_BLD][:6]; s0, d0 = sd(x, z); back = d0 + w / 2; f0 = 7 + 2.5 + 18 + 9.3
    a = at(s0 - l / 2); b = at(s0 + l / 2); hd = math.atan2(b[1] - a[1], b[0] - a[0]); mx = (a[0] + b[0]) / 2; mz = (a[1] + b[1]) / 2; dm = (f0 + back) / 2
    pitb = [round(mx - math.sin(hd) * dm, 1), round(mz + math.cos(hd) * dm, 1), round(math.hypot(b[0] - a[0], b[1] - a[1]), 1), round(max(4.0, back - f0), 1), round(math.degrees(hd), 1), hgt]
    # the service roads round the circuit (OSM highway=service within 60 m, not in a tunnel): [n, x0, z0, x1, z1, ...]
    svc = []
    for r in J['roads']:
        if r[3] == 2 or r[0] != 'service': continue
        q = mv(r[-1]); svc += [len(q) // 2] + q
    alt = []
    for r in ALT: q = [round(v * 2) / 2 for v in r]; alt += [len(q) // 2] + q
    kart = []
    for r in KART: q = [round(v * 2) / 2 for v in r]; kart += [len(q) // 2] + q
    park = []
    for r in PARK: q = [round(v * 2) / 2 for v in r]; park += [len(q) // 2] + q
    return D, LC, dict(bld=bld, pitb=pitb, svc=svc, alt=alt, kart=kart, moto=[round(v * 2) / 2 for v in MOTO], park=park)

# ---- the horizon (def.far for Riverside's rsFar): the highest ground in rings round the circuit (the plateau's low ridges and wadis) ----
FAR_R = [1500, 2000, 2700, 3500, 4500, 5600, 7000, 8500, 10000, 11500]
def far_rings(na=180, step=2):
    g, a = grid('far'); A = a.astype(np.float64) / 10 - 100
    cx, cz = float(P[:, 0].mean()), float(P[:, 1].mean()); out = bytearray(); lo = math.floor((H0 - 20) / step) * step
    for k, r1 in enumerate(FAR_R):
        r0 = FAR_R[k - 1] if k else 1100
        for q in range(na):
            m = lo
            for da in (-0.33, 0, 0.33):
                az = (q + da) / na * 2 * math.pi
                for r in np.arange(r0, r1 + 1, 40):
                    i = int((cx + math.sin(az) * r - g['x0']) / g['cell']); j = int((cz - math.cos(az) * r - g['z0']) / g['cell'])
                    if 0 <= i < g['nx'] and 0 <= j < g['nz']: m = max(m, A[j, i])
            out.append(int(min(255, max(0, round((m - lo) / step)))))
    return dict(x=round(cx, 1), z=round(cz, 1), base=round(H0, 1), na=na, r=FAR_R, lo=lo, step=step, b64=base64.b64encode(bytes(out)).decode())

def svc_iter(a):
    k = 0
    while k < len(a): n = abs(a[k]); yield a[k + 1:k + 1 + 2 * n]; k += 1 + 2 * n

def info():
    d1 = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) / 2; d2 = np.roll(P, -1, 0) - 2 * P + np.roll(P, 1, 0)
    k = (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.hypot(*d1.T) ** 3; ks = ndimage.uniform_filter1d(k, 3, mode='wrap')
    print('  tightest: R %.1f m at %.0f m' % (1 / np.abs(ks).max(), CUM[np.abs(ks).argmax()]))
    hd = lambda s: (math.degrees(math.atan2(at(s + 3)[0] - at(s - 3)[0], -(at(s + 3)[1] - at(s - 3)[1]))) + 360) % 360
    print('  turns (heading in -> out):', ' '.join('%d:%.0f>%.0f' % (n + 1, hd(s - 60), hd(s + 60)) for n, s in enumerate(TURNS)))

def build_track():
    hk = H[::2]; skh = ','.join(str(int(round((v - H0) * 10))) for v in hk)   # every 10 m from the start line, decimetres above it
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    names = []
    for lab, s, lines in NAMES:
        x, z = at(s); names.append('      [%s, %s, %s, %s],' % (json.dumps(lab, ensure_ascii=False), f1(x), f1(z), json.dumps(lines)))
    turns = '[' + ','.join('[%s,%s]' % tuple(f1(v) for v in at(s)) for s in TURNS) + ']'
    D, LC, SK = scenery(); FAR = far_rings()
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    src = '''/* Track definition 'khubayb'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Khubayb ar Rim, Saudi Arabia: the permanent circuit in the desert on the plateau ~80 km west of Riyadh, 6 km south-east of the village of
  // Khubayb ar Rim, anticlockwise, in its real layout and scale: the start line on the main straight (no finish line in OSM: the raceway's
  // first node, level with the pit lane; the pits and the three-storey building on the right), the left of Turn 1 at the end of the straight,
  // the tight left of Turn 2 in the south, the fast right of Turn 3, the left of Turn 4 and the long run north through the left kink of
  // Turn 5 and the long right of Turn 6 to the right hairpin of Turn 7 and the left hairpin of Turn 8, the back straight to the left of
  // Turn 9, the right and the left kinks of Turns 10 and 11 and the last left of Turn 12 onto the main straight: %(km)s km on our line.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/khubayb/config.json: the raceway
  // w332379311, oneway=yes in the race direction), the corners at its nodes rounded; metres, origin = the start line, x east, z south.
  // GENERATED by tools/khubayb/build.py (edit the names, the pits and the text there).
  // Heights (SK_H): Copernicus DEM GLO-30 less the buildings (OSM), its bumps taken out, smoothed, grades at most 4.5 %%, the main straight
  // level; every 10 m from the start line, decimetres above it (%(h0)s m a.s.l.): the plateau, %(hmin)s .. %(hmax)s m round the lap.
  // Scenery data for the world builder (js/world-khubayb.js on js/world-rbring.js): terrain (dem: the same model, the pit building's hollow
  // filled, 16 m cells, heights above the start line), land cover (lc, 16 m cells: 0 the circuit's graded sand, 2 the open desert, 3 the car
  // parks and the paddock: ESA WorldCover and OSM), and sk: the buildings by the circuit (bld: OSM), the pit building behind the garages
  // (pitb: a box), the service roads (svc: [points, x, z, ...]: OSM), the circuit's other raceway links and the pit lane's loop (alt: OSM),
  // the karting track and its pit lane (kart: OSM), the motocross course (moto: OSM), the car parks (park: OSM); the horizon (far: the
  // highest ground in rings round the circuit, Copernicus DEM, for Riverside's rsFar).
  // The names: plain descriptions only (no names of people, firms, races or the circuit).
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the land cover:
  // ESA WorldCover 2021 (CC BY 4.0).
  const SK_H = [%(skh)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xe8d2bc, sun: 0xffe6c4, sunI: 1.25, sky: 0xa9c4dc, gnd: 0xc49a76, hemiI: 0.68, tint: [1.05, 0.99, 0.93], sat: 1.02, sunOff: [62, 64, -44], split: [[0.96, 1.0, 1.05], [1.06, 0.99, 0.91]] },   // the plateau west of Riyadh in the late afternoon: a low sun from the south-west, a dusty pale haze, the orange-pink sand's warm light from below
    say: 'Khubayb', rainP: 0.03,
    grassNat: 0.35, lawn: [1.0, 1.0, 0.82],
    zivali: { a: ['camel'], t: [], open: true },
    id: 'khubayb', name: 'Khubayb ar Rim, Savdova Arabija', theme: 'khubayb', laps: 3, halfWidth: 7,
    desc: %(desc)s,
    en: { name: 'Khubayb ar Rim, Saudi Arabia', desc: %(desc_en)s },
    start: [0, 0], runoff: 1.2, inner: 4.6, side: 6.5, gradeForce: true, elevSmooth: 10, realKm: %(real)s, runoffTarmac: true, offSurface: 'gravel',
    elev: SK_H.map((h, i) => [i / SK_H.length, h / 10]),
    // named places ([HUD label, x, z, the commentator's lines]): the corners by plain descriptions, in their order round the lap
    names: [
%(names)s
    ],
    turns: %(turns)s,   // the apexes of Turns 1-12 (their number boards)
    pit: %(pit)s,   // pit lane on the right of the main straight: [centre offset to the right, from, to, the player's box, the way in] (metres from the start line)
    pitRow: %(row)s,   // the first and the last of the 13 crews' boxes (the garages: RB_LOOK.khubayb.pitBox)
    walls: %(walls)s,   // the pit wall 2.5 m past the road's edge along the lane
    zaslon: { d: 26, side: -1, off: 18.5 },   // the big screen (js/world-zaslon.js) on the left past the start (across from the pits) (node tools/zaslon-mesto.mjs khubayb)
    sectors: %(sectors)s,   // the three sectors of the timing screens: the south and the run north, the hairpins and the back straight, the kinks and the main straight
    dem: %(dem)s,
    lc: %(lc)s,
    sk: %(sk)s,
    far: %(far)s,
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % (LEN / 1000), skh=skh, h0='%.1f' % H0, hmin='%.0f' % H.min(), hmax='%.0f' % H.max(), desc=json.dumps(DESC, ensure_ascii=False),
           desc_en=json.dumps(DESC_EN, ensure_ascii=False), real=REAL_KM, names='\n'.join(names), turns=turns,
           pit=json.dumps(PIT), row=json.dumps(PIT_ROW), walls=json.dumps(WALLS), sectors=json.dumps(SECTORS), dem=js(D), lc=js(LC), sk=js(SK),
           far=js(FAR), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'khubayb.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB;', NP, 'points, %.1f m;' % LEN, len(hk), 'heights (%.1f .. %.1f m above the start line, %.1f m a.s.l.);' % (hk.min() - H0, hk.max() - H0, H0),
          'dem', D['nx'], 'x', D['nz'], 'lo %.1f step %.2f' % (D['lo'], D['step']), '; lc', LC['nx'], 'x', LC['nz'], len(LC['rle']), 'chars; buildings', len(SK['bld']) // 6,
          '; service roads', sum(1 for _ in svc_iter(SK['svc'])), '; links', sum(1 for _ in svc_iter(SK['alt'])), '; car parks', sum(1 for _ in svc_iter(SK['park'])))
    g = np.abs(np.roll(H, -2) - np.roll(H, 2)) / (4 * STEP); print('  steepest grade %.1f %% at s %.0f' % (g.max() * 100, CUM[int(g.argmax())]))
    for k, v in (('dem', D), ('lc', LC), ('sk', SK), ('far', FAR)): print('  %-4s %5d KB' % (k, len(js(v).encode()) // 1024))
    print('  pitb', SK['pitb'])
    info()

if __name__ == '__main__':
    build_track()
