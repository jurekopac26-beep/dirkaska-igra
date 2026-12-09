# Maputo, Mozambik: the game's track file from the track data (tools/maputo/maputo.json and its PNG grids, made by tools/proga-podatki.py,
# and tools/maputo/okolica.json: the quarter round the circuit, made by tools/maputo/okolica.py).
#   python3 -I tools/maputo/build.py   -> js/tracks/maputo.js (centre line, heights, names, pits, stands, terrain, land cover, sea, houses, horizon)
# Edit the names, the pits, the stands and the text here, not in the generated file. Plan: docs/proge-15.md (3), the track: docs/proge/maputo.md.
import base64, json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'maputo.json'))); O = json.load(open(os.path.join(HERE, 'okolica.json')))
STEP = J['step']; RAW0 = np.array(J['line']).reshape(-1, 2); NP = len(RAW0)

# ---- the finish line: OSM has none; on the main straight by the pit buildings (inside) and the main grandstand (outside), 3.32 km after the
# data's first point. The line and everything else moved so that the finish line is the origin and the first point ----
K0 = 664; OX, OZ = (float(v) for v in RAW0[K0])
RAW = np.roll(RAW0, -K0, 0) - [OX, OZ]
def mv(q): return [round(v - (OX if k % 2 == 0 else OZ), 1) for k, v in enumerate(q)]   # a flat [x, z, x, z, ...] list in the data's frame -> ours

# ---- the centre line: OSM's raceway way of the circuit, clockwise as raced (oneway=yes), its nodes' corners rounded ----
P = np.stack([ndimage.gaussian_filter1d(RAW[:, 0], 1.0, mode='wrap'), ndimage.gaussian_filter1d(RAW[:, 1], 1.0, mode='wrap')], 1)
SEG = np.hypot(*(np.roll(P, -1, 0) - P).T); LEN = float(SEG.sum()); CUM = np.r_[0, np.cumsum(SEG)[:-1]]

# ---- the heights: the ground model across the road (Copernicus DEM less the canopy and the buildings), its bumps and dips narrower than
# ~150 m and ~100 m taken out (the trees and the roofs by the road, not the road), smoothed: a sandy coastal flat 2-4 m above the bay; the main
# straight level, grades at most 3 % ----
def heights():
    h = np.roll(np.array(J['hRaw'], float), -K0); cap = 0.03 * STEP
    h = ndimage.gaussian_filter1d(ndimage.grey_closing(ndimage.grey_opening(h, size=31, mode='wrap'), size=21, mode='wrap'), 6.0, mode='wrap')
    i0 = int(round(-300 / STEP)); i1 = int(round(900 / STEP)); a = h[i0]; b = h[i1]   # the main straight level from Turn 12 to Turn 2's brakes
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

# ---- names on the HUD ([label, s, the commentator's lines]): plain descriptions only, no names of people, firms, races or the circuit
# (CLAUDE.md, Pravna varnost); 12 turns (7 right, 5 left) ----
NAMES = [
    ('Levi pregib na ravnini', 694, ['The left kink, flat out!', 'Through the kink on the long straight!', 'A flick left, still flat!']),
    ('Desni na koncu ravnine', 1024, ['Hard on the brakes at the end of the straight!', 'The right of Turn 2!', 'Down the gears for the first right!']),
    ('Dvojni desni', 1229, ['Right and right again, Turns 3 and 4!', 'Through the double right!', 'Two rights, keep it tidy!']),
    ('Levi proti jugu', 1524, ['The left of Turn 5, heading south!', 'Left, and onto the back straight!', 'Through Turn 5!']),
    ('Ravnina proti jugozahodu', 1700, ['Down the back straight!', 'Flat out, the bay on the left!', 'The run down the back straight!']),
    ('Desni ob hišah', 2064, ['The right by the houses, Turn 6!', 'Right, the rooftops beyond the fence!', 'Round Turn 6!']),
    ('Levi na zahodni strani', 2299, ['The left of Turn 7!', 'Left, on the far side!', 'Through Turn 7!']),
    ('Desno-levi es', 2534, ['Right, then left, Turns 8 and 9!', 'Through the esses!', 'Flick right, flick left!']),
    ('Ravnina proti lasnici', 2700, ['Down the short straight to the hairpin!', 'Flat out, the hairpin ahead!', 'The run to the hairpin!']),
    ('Lasnica', 3029, ['Hard on the brakes for the hairpin!', 'The slowest corner, Turn 10!', 'Round the hairpin right!']),
    ('Levi za lasnico', 3159, ['The left after the hairpin, Turn 11!', 'Left, by the courts!', 'Through Turn 11!']),
    ('Desni na ciljno ravnino', 3274, ['The last right, onto the main straight!', 'Turn 12, the last corner!', 'Through the final right!']),
    ('Ciljna ravnina', 3450, ['Down the main straight past the stand!', 'Flat out along the main straight, the pits on the right!', 'The main straight, the lap is nearly done!']),
]
# the apexes of the circuit's 12 turns (their number boards, TV towers, photographers, recovery: World.rbring): 1 the left kink on the main
# straight, 2 the right at its end, 3 and 4 the double right, 5 the left onto the back straight, 6 the right by the houses, 7 the left, 8 and 9
# the esses, 10 the hairpin, 11 the left after it, 12 the right onto the main straight
TURNS = [709, 1039, 1244, 1369, 1539, 2079, 2314, 2549, 2619, 3044, 3174, 3289]

DESC = ('Dirkališče ob zalivu v Maputu, v četrti KaMaxaquene: 3,7 km v smeri urinega kazalca, 12 zavojev (7 desnih in 5 levih) na peščeni '
        'obalni ravnici, le nekaj metrov nad morjem. Dolga ciljna ravnina z levim pregibom, desni na koncu ravnine in dvojni desni, nato levi '
        'na zadnjo ravnino. Za njo desni ob hišah, levi in es, kratka ravnina do lasnice in še levi in desni nazaj na ciljno ravnino. Okrog '
        'kroga nizke hiše s pločevinastimi strehami in peščene ulice, kokosove palme in kazuarine, za obalno cesto zaliv. Boksi so na desni '
        'strani ciljne ravnine (zapelji vanje in mehaniki ti popravijo avto).')
DESC_EN = ('A circuit by the bay in Maputo, in the KaMaxaquene quarter: 3.7 km, clockwise, 12 turns (7 right, 5 left) on a sandy coastal flat '
           'only a few metres above the sea. A long main straight with a left kink, the right at its end and the double right, then the left '
           'onto the back straight. After it the right by the houses, a left and the esses, a short straight to the hairpin and a left and a right '
           'back onto the main straight. Round the lap low houses with tin roofs and sandy streets, coconut palms and casuarinas, the bay beyond '
           'the coast road. The pits are on the right of the main straight (drive in and the mechanics fix your car).')

# ---- the pits (Core.Track.pitAt): the lane on the right of the main straight (the inside: OSM's pit buildings there, ~15-20 m from the
# centre line), from after the last corner to past the start; the crews' boxes by the pit buildings, the player's the middle one; the pit
# wall 2.5 m past the road's edge ----
PIT = [15, -230, 120, -55]   # (the player's box -60 .. -50 m: Core's crewBoxes, the box centres pitRow[0] + 5 + 10 k)
PIT_ROW = [-120, 0]
PIT_BOX = [-150, 30, 1]   # (the garages: World's RB_LOOK.maputo.pitBox)
WALLS = [[-230, 120, 1, 2.5]]   # the pit wall along the lane
WIDE = [[-125, -45, -1, 5]]   # the barrier back in front of the main grandstand (OSM: its front ~20 m from the centre line)
# grandstands [from, to, side, rows, roof, sections, orange, name]: the main grandstand on the left of the main straight (OSM's long building
# opposite the pits, ~72 m)
STANDS = [[-122, -50, -1, 8, 1, 2, 0, 'MAPUTO']]
SECTORS = [1250, 2500]
# the two DRS zones (Race._drs): [turn, detection, activation (metres before / after that turn), the next turn]: detection 150 m before Turn
# 12, open from 60 m after it along the main straight to Turn 2; detection 120 m before Turn 5, open from 100 m after it down the back
# straight to Turn 6
DRS = [[12, -150, 60, 2], [5, -120, 100, 6]]
REAL_KM = 3.69

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

# ---- the scenery: terrain (dem), land cover (lc), the sea (sk.sea), the buildings, the houses and the roads (sk), the horizon (far) ----
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):   # a grid of the data, its corner moved to our frame
    g = dict(J['grids'][name]); g['x0'] -= OX; g['z0'] -= OZ; a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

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

SEA_FLOOR = -1.8   # (m a.s.l.: the sea's cells of the ground model lowered under the water, the shore between them and the land)

def sea_mask(A):   # the ground model's sea: its cells at 0 m (Copernicus DEM's sea) joined to the grid's edge
    lab, n = ndimage.label(A <= 0.05); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    return np.isin(lab, list(edge))

def dp(pts, tol):   # Douglas-Peucker on an open polyline [[x, z], ...]
    if len(pts) < 3: return pts
    a, b = np.array(pts[0]), np.array(pts[-1]); ab = b - a; L = np.hypot(*ab) or 1.0
    dd = [abs((p[0] - a[0]) * ab[1] - (p[1] - a[1]) * ab[0]) / L for p in pts[1:-1]]
    k = int(np.argmax(dd)) + 1
    if dd[k - 1] <= tol: return [pts[0], pts[-1]]
    return dp(pts[:k + 1], tol)[:-1] + dp(pts[k:], tol)

def sea_poly():
    # the bay's outline from the far grid (Copernicus DEM's sea, 100 m cells, joined to the edge): in each row within 5.5 km of the circuit's
    # middle the west edge of its westmost sea cell (the coast runs north-east to south-west, the bay to the south-east), 60 m inland (the land
    # above the water hides the strip; near the circuit the ground model's shore draws the coast), simplified, closed round the east
    g, a = grid('far'); A = a.astype(np.float64) / 10 - 100; S = sea_mask(A)
    cx, cz = float(P[:, 0].mean()), float(P[:, 1].mean()); jc = int((cz - g['z0']) / g['cell']); ic = int((cx - g['x0']) / g['cell'])
    W = []
    for j in range(jc - 55, jc + 56):
        row = np.nonzero(S[j, max(0, ic - 60):ic + 60])[0]
        if not len(row): continue
        i = int(row[0]) + max(0, ic - 60)
        W.append([g['x0'] + i * g['cell'] - 60, g['z0'] + (j + 0.5) * g['cell']])
    W[0][1] = g['z0'] + (jc - 55) * g['cell']; W[-1][1] = g['z0'] + (jc + 56) * g['cell']
    W = dp(W, 45); xe = cx + 6500
    ring = W + [[xe, W[-1][1]], [xe, W[0][1]]]
    return [round(float(v), 1) for p in ring for v in p]

def scenery():
    M = 560; c = 16
    x0 = math.floor((P[:, 0].min() - M) / c) * c; z0 = math.floor((P[:, 1].min() - M) / c) * c
    nx = int(math.ceil((P[:, 0].max() + M - x0) / c)) + 1; nz = int(math.ceil((P[:, 1].max() + M - z0) / c)) + 1
    # terrain: Copernicus DEM less the canopy and the buildings (20 m) on 16 m cells, above the finish line in steps of 0.05 m multiples from
    # its lowest point; the sea (the model's 0 m joined to the open water) lowered to SEA_FLOOR under the water
    gd, ad = grid('dem'); A = ad.astype(np.float64) / 10 - 100; A[sea_mask(A)] = SEA_FLOOR; ad2 = np.round((A + 100) * 10)
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad2, X, Z, True) - H0
    lo = math.floor(hv.min() - 2); step = max(0.25, math.ceil((hv.max() + 2 - lo) / 254 * 20) / 20)
    dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.08, b64=b64bytes(dem))
    # land cover, 16 m cells: 0 open (the sandy grass of the coastal flat, the bare sand), 1 the trees (the palms and the casuarinas, the mango
    # trees in the yards), 2 the scrub, 3 built-up (the quarter's houses and yards, the car parks): ESA WorldCover, the canopy height (Meta /
    # WRI: bushes 2-5 m, trees over 5 m) and OSM's woods, scrub, car parks and residential land over it
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm')
    lnx = nx - 1; lnz = nz - 1; votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(ch >= 2) & (ch < 5)] = 2; cls[ch >= 5] = 1; cls[wc == 10] = 1; cls[wc == 20] = 2
            cls[(wc == 50) & (lu != 10)] = 3   # (built-up inside the circuit's grounds: its paved paddock and roads, the builder's own: sand)
            cls[lu == 9] = 1; cls[lu == 8] = 2; cls[(lu == 1) | (lu == 2) | (lu == 14)] = 3
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the buildings by the circuit (OSM, within 60 m): [x, z, length, width, angle (deg), height]: not the pit buildings (World's pitBox) nor
    # the main grandstand (def.stands)
    bld = []
    for b in J['bld']:
        x, z, l, w, ang, hgt, kind, s, d = b; x -= OX; z -= OZ; sn, dn = sd(x, z)
        if (sn > LEN - 40 or sn < 40) and 10 < dn < 65: continue   # (the pit buildings)
        if l > 60 and w < 14 and -40 < dn < -15: continue   # (the main grandstand)
        hh = hgt if hgt > 0 else 7.5 if l * w > 1500 else 5.5 if l * w > 100 else 3.0
        bld += [round(x, 1), round(z, 1), round(l, 1), round(w, 1), round(math.degrees(ang)), hh]
    # the paved service roads and the residential streets by the circuit (OSM within 120 m): [n, x0, z0, x1, z1, ...]
    svc = []
    for r in J['roads']:
        q = mv(r[-1]); svc += [len(q) // 2] + q
    # the kart track and the infield's link roads (OSM highway=raceway, not the circuit's own way): [n, x0, z0, ...]
    kart = []
    for q in O['kart']:
        q = mv(q); kart += [len(q) // 2] + q
    # the coast road (the Marginal, two carriageways, oneway) and the street to the north (OSM primary / secondary): [width code (0 primary
    # carriageway, 1 secondary, 2 slip road), n, x0, z0, ...]
    mar = []
    for hw, one, q in O['roads']:
        q = mv(q); mar += [{'primary': 0, 'secondary': 1}.get(hw, 2), len(q) // 2] + q
    # the sandy streets of the quarter (OSM residential / unclassified / service, 15-400 m from the line): [paved, n, x0, z0, ...]
    st = []
    for pv, q in O['streets']:
        q = mv(q); st += [pv, len(q) // 2] + q
    # the sports courts outside the hairpin (OSM leisure=pitch): [n, x0, z0, ...] outlines
    pad = []
    for q in O['courts']:
        q = mv(q); pad += [len(q) // 2] + q
    # the houses of the quarter (OSM buildings 60-400 m from the line as oriented boxes): int16 [x, z, length, width] in decimetres, angle in
    # degrees, base64 (World: houses)
    hs = []
    for x, z, l, w, a, lv in O['houses']:
        if l > 60: continue
        hs += [int(round((x - OX) * 10)), int(round((z - OZ) * 10)), int(round(l * 10)), int(round(w * 10)), int(a) % 180]
    hsb = base64.b64encode(np.asarray(hs, '<i2').tobytes()).decode()
    # the sea: its level (the finish line's zero: the sea at -H0) and the bay's outline
    SEA = dict(y=round(-H0, 2), p=sea_poly())
    return D, LC, dict(bld=bld, svc=svc, kart=kart, mar=mar, st=st, pad=pad, hs=hsb, sea=SEA)

# ---- the horizon (def.far for Riverside's rsFar): the highest ground in rings round the circuit (the town, the bay at 0) ----
FAR_R = [1500, 2000, 2700, 3500, 4500, 5600, 7000, 8500, 10000, 11500]   # the rings' outer distances (m from the circuit's middle; the far grid reaches ~12 km)
def far_rings(na=180, step=2):
    g, a = grid('far'); A = np.clip(a.astype(np.float64) / 10 - 100, 0, None)   # (m above the sea; the sea 0)
    cx, cz = float(P[:, 0].mean()), float(P[:, 1].mean()); out = bytearray()
    for k, r1 in enumerate(FAR_R):
        r0 = FAR_R[k - 1] if k else 1100
        for q in range(na):
            m = 0.0
            for da in (-0.33, 0, 0.33):   # (a third of a direction's width either side: no peak missed between two)
                az = (q + da) / na * 2 * math.pi
                for r in np.arange(r0, r1 + 1, 40):
                    i = int((cx + math.sin(az) * r - g['x0']) / g['cell']); j = int((cz - math.cos(az) * r - g['z0']) / g['cell'])   # (az clockwise from north: x east, z south)
                    if 0 <= i < g['nx'] and 0 <= j < g['nz']: m = max(m, A[j, i])
            out.append(int(min(255, max(0, round(m / step)))))
    return dict(x=round(cx, 1), z=round(cz, 1), base=round(H0, 1), na=na, r=FAR_R, lo=0, step=step, b64=base64.b64encode(bytes(out)).decode())

def info():
    d1 = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) / 2; d2 = np.roll(P, -1, 0) - 2 * P + np.roll(P, 1, 0)
    k = (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.hypot(*d1.T) ** 3; ks = ndimage.uniform_filter1d(k, 3, mode='wrap')
    print('  tightest: R %.1f m at %.0f m' % (1 / np.abs(ks).max(), CUM[np.abs(ks).argmax()]))
    hd = lambda s: (math.degrees(math.atan2(at(s + 3)[0] - at(s - 3)[0], -(at(s + 3)[1] - at(s - 3)[1]))) + 360) % 360   # (compass: 0 north, 90 east)
    print('  turns (heading in -> out):', ' '.join('%d:%.0f>%.0f' % (n + 1, hd(s - 60), hd(s + 60)) for n, s in enumerate(TURNS)))

def build_track():
    hk = H[::2]; mph = ','.join(str(int(round((v - H0) * 10))) for v in hk)   # every 10 m from the finish line, decimetres above it
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    names = []
    for lab, s, lines in NAMES:
        x, z = at(s); names.append('      [%s, %s, %s, %s],' % (json.dumps(lab, ensure_ascii=False), f1(x), f1(z), json.dumps(lines)))
    turns = '[' + ','.join('[%s,%s]' % tuple(f1(v) for v in at(s)) for s in TURNS) + ']'
    D, LC, SK = scenery(); FAR = far_rings()
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    src = '''/* Track definition 'maputo'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Maputo, Mozambique: the permanent circuit by the bay in the KaMaxaquene quarter of Maputo, clockwise, in its real layout and scale: the
  // finish line on the long main straight (no finish line in OSM: by the pit buildings on the right and the main grandstand on the left),
  // the left kink of Turn 1, the right of Turn 2 at the end of the straight, the double right of Turns 3 and 4, the left of Turn 5 onto the
  // back straight, the right of Turn 6 by the houses, the left of Turn 7, the esses of Turns 8 and 9, the short straight to the hairpin of
  // Turn 10, the left of Turn 11 and the right of Turn 12 onto the main straight: %(km)s km on our line (3.69 km).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/maputo/config.json: the raceway way of
  // the circuit, oneway=yes in the race direction), the corners at its nodes rounded; metres, origin = the finish line, x east, z south.
  // GENERATED by tools/maputo/build.py (edit the names, the pits, the stands and the text there).
  // Heights (MP_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height) and the buildings (OSM), its spikes taken out,
  // smoothed, grades at most 3 %%, the main straight level; every 10 m from the finish line, decimetres above it (%(h0)s m a.s.l.): the
  // sandy coastal flat, %(hmin)s .. %(hmax)s m round the lap.
  // Scenery data for the world builder (js/world-maputo.js on js/world-rbring.js): terrain (dem: the same model, 16 m cells, heights above
  // the finish line, the sea's cells lowered under the water), land cover (lc, 16 m cells: 0 the sandy grass, 1 the trees, 2 the scrub, 3 the
  // houses and the yards: ESA WorldCover, the canopy height and OSM), and sk: the buildings by the circuit (bld: [x, z, length, width, angle
  // (deg), height]: OSM), the service roads (svc: [points, x, z, ...]), the kart track and the infield's link roads (kart), the coast road and
  // the street to the north (mar: [kind, points, x, z, ...]), the quarter's sandy streets (st: [paved, points, x, z, ...]), the sports courts
  // (pad: outlines), the quarter's houses (hs: int16 x, z, length, width in decimetres and the angle in degrees, base64: OSM buildings), the
  // sea (sea: its level and the bay's outline: Copernicus DEM's sea); the horizon (far: the highest ground in rings round the circuit,
  // Copernicus DEM, for Riverside's rsFar).
  // The names: plain descriptions and places only (no names of people, firms, races or the circuit).
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the land cover:
  // ESA WorldCover 2021 (CC BY 4.0); the canopy: Meta and World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const MP_H = [%(mph)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xd9e2e6, sun: 0xfff1d8, sunI: 1.2, sky: 0x86b6e4, gnd: 0x8a8558, hemiI: 0.68, tint: [1.02, 1.0, 0.96], sat: 1.02, sunOff: [58, 86, 44], split: [[0.97, 1.0, 1.04], [1.04, 1.01, 0.95]] },   // the bay of Maputo in the dry winter: a high sun from the north, a light sea haze, the grass of the sandy flat pale and dry
    say: 'Maputo',
    grassNat: 0.7, lawn: [1.06, 1.03, 0.82],
    zivali: { a: ['goatW', 'hen', 'egret'], t: ['palmHut'], open: true },
    id: 'maputo', name: 'Maputo, Mozambik', theme: 'maputo', laps: 3, halfWidth: 6.5,
    desc: %(desc)s,
    en: { name: 'Maputo, Mozambique', desc: %(desc_en)s },
    start: [0, 0], runoff: 1.1, inner: 4.2, side: 6, gradeForce: true, elevSmooth: 10, realKm: %(real)s, runoffTarmac: true,
    elev: MP_H.map((h, i) => [i / MP_H.length, h / 10]),
    // named places ([HUD label, x, z, the commentator's lines]): the corners by plain descriptions, in their order round the lap
    names: [
%(names)s
    ],
    turns: %(turns)s,   // the apexes of Turns 1-12 (their number boards): the left kink, the right at the end of the straight, the double right (2), the left onto the back straight, the right by the houses, the left, the esses (2), the hairpin, the left after it, the last right
    pit: %(pit)s,   // pit lane on the right of the main straight: [centre offset to the right, from, to, the player's box] (metres from the finish line)
    pitRow: %(row)s,   // the first and the last of the crews' boxes (the garages: RB_LOOK.maputo.pitBox)
    walls: %(walls)s,   // the pit wall 2.5 m past the road's edge along the lane
    wide: %(wide)s,   // the barrier back in front of the main grandstand
    // grandstands [from, to, side (-1 left, 1 right), rows, roof, sections, orange, name]: the main grandstand on the left of the main straight
    stands: %(stands)s,
    zaslon: { d: -126, side: -1, off: 22.4 },   // the big screen (js/world-zaslon.js) by the main grandstand (node tools/zaslon-mesto.mjs maputo)
    drs: %(drs)s,   // the DRS zones: [turn, detection, activation (metres from that turn), the next turn]: the main straight from Turn 12 to Turn 2, the back straight from Turn 5 to Turn 6
    sectors: %(sectors)s,   // the three sectors of the timing screens: the main straight and Turns 1-4, Turns 5-8, the esses, the hairpin and the last corners
    dem: %(dem)s,
    lc: %(lc)s,
    sk: %(sk)s,
    far: %(far)s,
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % (LEN / 1000), mph=mph, h0='%.1f' % H0, hmin='%.0f' % H.min(), hmax='%.0f' % H.max(), desc=json.dumps(DESC, ensure_ascii=False),
           desc_en=json.dumps(DESC_EN, ensure_ascii=False), real=REAL_KM, names='\n'.join(names), turns=turns,
           pit=json.dumps(PIT), row=json.dumps(PIT_ROW), walls=json.dumps(WALLS), wide=json.dumps(WIDE), stands=js(STANDS).replace(',', ', '), drs=json.dumps(DRS),
           sectors=json.dumps(SECTORS), dem=js(D), lc=js(LC), sk=js(SK), far=js(FAR), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'maputo.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB;', NP, 'points, %.1f m;' % LEN, len(hk), 'heights (%.1f .. %.1f m above the finish line, %.1f m a.s.l.);' % (hk.min() - H0, hk.max() - H0, H0),
          'dem', D['nx'], 'x', D['nz'], 'lo %.1f step %.2f' % (D['lo'], D['step']), '; lc', LC['nx'], 'x', LC['nz'], len(LC['rle']), 'chars; buildings', len(SK['bld']) // 6,
          '; houses', len(O['houses']), '; sea outline', len(SK['sea']['p']) // 2, 'points')
    g = np.abs(np.roll(H, -2) - np.roll(H, 2)) / (4 * STEP); print('  steepest grade %.1f %% at s %.0f' % (g.max() * 100, CUM[int(g.argmax())]))
    for k, v in (('dem', D), ('lc', LC), ('sk', SK), ('far', FAR)): print('  %-4s %5d KB' % (k, len(js(v).encode()) // 1024))
    info()

if __name__ == '__main__':
    build_track()
