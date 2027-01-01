# Envalira, Andora: the game's track file from the track data (tools/envalira/envalira.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/envalira/build.py   -> js/tracks/envalira.js (centre line, heights, names, terrain, land cover, buildings)
#   Round the ring (def.sk road/mark/park/pist/pow/can/fuel/side): tools/envalira/osm-okolica.json, the OSM API's map call of 24. 11. 2026, read again
#   on 23. 12. 2026 (ODbL).
# Edit the names and the text here, not in the generated file. The track: docs/proge/envalira.md; on ice (def.ice): docs/dez-sneg.md.
import base64, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'envalira.json')))
STEP = J['step']; RAW = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); NP = len(RAW)
H0 = float(H[0])   # the start line's height above the sea (2372.9 m): the game's zero

# ---- the centre line: OSM's raceway (way 330829785, the ice ring under the pass), its nodes' corners rounded (sigma 5 m) ----
P = np.stack([ndimage.gaussian_filter1d(RAW[:, 0], 1.0, mode='wrap'), ndimage.gaussian_filter1d(RAW[:, 1], 1.0, mode='wrap')], 1)
SEG = np.hypot(*(np.roll(P, -1, 0) - P).T); LEN = float(SEG.sum()); CUM = np.r_[0, np.cumsum(SEG)[:-1]]

def at(s):   # [x, z] on the line s metres after the start line
    s = s % LEN; i = int(np.searchsorted(CUM, s, 'right') - 1); j = (i + 1) % NP; f = (s - CUM[i]) / SEG[i]
    return [round(float(P[i, 0] + (P[j, 0] - P[i, 0]) * f), 1), round(float(P[i, 1] + (P[j, 1] - P[i, 1]) * f), 1)]

def sd(x, z):   # metres after the start line and to the right of the travel direction (x east, z south)
    d = np.hypot(P[:, 0] - x, P[:, 1] - z); i = int(d.argmin()); j = (i + 1) % NP; tx, tz = P[j] - P[i]; tl = math.hypot(tx, tz)
    return float(CUM[i]), float(((x - P[i, 0]) * -tz + (z - P[i, 1]) * tx) / tl)

# ---- names on the HUD ([label, s, the commentator's lines]): plain descriptions only, no names of people, firms or the ice circuit (CLAUDE.md, Pravna varnost) ----
NAMES = [
    ('Prva lasnica', 115, ['Into the first hairpin, gently on the ice!', 'The long right hairpin, feather the throttle!', 'Round the first hairpin, sliding wide!']),
    ('Levi lok', 210, ['The left-hand sweep, let it slide!', 'Through the left sweep on the ice!', 'Holding the slide through the left!']),
    ('S-zavoji', 330, ['Right, then left, through the esses!', 'Flicking it through the esses on the ice!', 'Into the esses, sideways!']),
    # (OSM: amenity=parking 15 m off the ring, ploughed for the cars that come up to the pass)
    ('Parkirišče', 405, ['Past the car park, the cars of the pass parked in the snow!', 'By the car park, the snow banks piled high!'], False),
    ('Druga lasnica', 455, ['The second hairpin, the long right!', 'All the way round the second hairpin!', 'Round the long right, between the snow banks!']),
    # (OSM: piste:type=downhill 39-56 m off the ring, the pistes down from the pass to the village)
    ('Smučišče', 505, ['The ski slopes right beside the track!', 'Skiers above us on the slopes!', 'Past the pistes, the skiers watching from the snow!'], False),
    # (OSM and Copernicus DEM: the pass road CG-2, 28-33 m from the ring at s 490-635 and 1-9 m above it (5.5 m at s 560); below the ring only
    # at s 100-300; its signs warn of cattle on the road)
    ('Prelaška cesta', 560, ['The pass road just above us, the highest in the Pyrenees!', "Beside the road over the pass, two thousand four hundred metres!"], False),
    ('Ciljna ravnina', 650, ['Down the straight to the line!', 'Onto the straight, careful on the throttle!', 'The straight, the lap is nearly done!']),
]
# the corners' apexes (World.rbring): the first hairpin, the left sweep, the esses (right, left), the kink left, the second hairpin
TURNS = [115, 210, 305, 360, 425, 455]

DESC = ("Krog na ledu pod prelazom Port d'Envalira (2.408 m), najvišjim cestnim prelazom Pirenejev, na 2.370 m nad morjem: 730 m zaledenele ceste med snežnimi nasipi. "
        'Dve dolgi desni lasnici, levi lok in S-zavoji, nato kratka ravnina do cilja. Oprijem je le okoli petine suhega asfalta: '
        'zavore, plin in volan z občutkom, avto drsi. Ob krogu parkirišče, smučišča in prelaška cesta; spodaj vas Pas de la Casa, '
        "nad njim Pic d'Envalira (2.823 m).")
DESC_EN = ("An ice circuit under the Port d'Envalira pass in Andorra (2,408 m), the highest road pass of the Pyrenees, 2,370 m above the sea: 730 m of frozen road between snow banks. "
           'Two long right hairpins, a left sweep and the esses, then a short straight to the line. The grip is only about a fifth of dry tarmac: '
           'brake, throttle and steer with feeling, the car slides. By the ring a car park, the ski pistes and the pass road; '
           "down in the valley the village of Pas de la Casa, above it Pic d'Envalira (2,823 m).")

SECTORS = [245, 490]

# the commentator's welcome and start (def.comm; {track} {laps} {cars} {grid} as in js/comm.js): the pass (2,408 m, OSM), Pas de la Casa
# 1.2 km below (2,080 m), Pic d'Envalira (2,823 m) 2.4 km south: places only
COMM = {
    'intro': ['Welcome to {track}, on the ice under the highest pass of the Pyrenees! {laps} laps, {cars} cars, and you start {grid}.',
              'Good day from two thousand four hundred metres! {track}, {laps} laps on the ice, and you line up {grid}.',
              'Here we are at {track}, the village of Pas de la Casa down below and the peaks all round. {cars} cars, and you start {grid}.'],
    'go': ['Lights out! Gently on the ice!', "And they're off, sliding into the first hairpin!", 'Go! Careful with the throttle, it is all ice!'],
    'introTT': ['Welcome to {track}! Just you, the clock and the ice under the pass.', 'Here we are at {track}, two thousand four hundred metres up. One lap on the ice against the clock.'],
    'goTT': ['Green light! Easy on the throttle!', 'Go! The clock is running, the ice is waiting!'],
}
REAL_KM = 0.73

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

# ---- the scenery: terrain (dem), land cover (lc), the sand (sk.sand), the burial mounds (sk.mounds), the buildings (sk.bld) ----
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):
    g = J['grids'][name]; a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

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
    M = 700; c = 16
    x0 = math.floor((P[:, 0].min() - M) / c) * c; z0 = math.floor((P[:, 1].min() - M) / c) * c
    nx = int(math.ceil((P[:, 0].max() + M - x0) / c)) + 1; nz = int(math.ceil((P[:, 1].max() + M - z0) / c)) + 1
    # terrain: Copernicus DEM less the canopy and the buildings (20 m) on 16 m cells, above the start line in 1.5 m steps (the mountains
    # round the pass: 190 m below the ring to 150 m above it; World reads one byte a cell)
    gd, ad = grid('dem'); X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True) - H0
    lo, step = -240.0, 1.5; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.12, b64=b64bytes(dem))
    # land cover, 16 m cells: 0 open (the pastures and the bare slopes under the snow), 3 built-up and car parks (OSM, ESA WorldCover);
    # no forest up here (2,370 m, above the mountain pines of the valley)
    g1, a1 = grid('lc'); g2, a2 = grid('lu')
    lnx = nx - 1; lnz = nz - 1; votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[wc == 50] = 3; cls[(lu == 1) | (lu == 2) | (lu == 14)] = 3
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the buildings by the ring (OSM, within 60 m): [x, z, length, width, angle (deg), height]; OSM gives one height (4.5 m), the others by size
    # (an outline that is no box (J.bldOutline: the L-shaped building, OSM w330829778) also goes to sk.bldP: [its index in sk.bld, x, z, ...])
    recs = []; OUT = {k: o for k, o in J.get('bldOutline', [])}
    for k, b in enumerate(J['bld']):
        x, z, l, w, ang, hgt, kind, s, d = b
        hh = hgt if hgt > 0 else 7.0 if l * w > 300 else 4.5 if l * w > 100 else 3.2
        recs.append(([round(x, 1), round(z, 1), round(l, 1), round(w, 1), round(math.degrees(ang)), hh], OUT.get(k)))
    ok, more = okolica()   # (the fuel stations' roofs: on their columns (sk.can), not boxes)
    recs = [r for r in recs if all(math.hypot(r[0][0] - c[0], r[0][1] - c[1]) > 3 for c in ok['can'])]
    bld = [v for r in recs for v in r[0]]; bldP = [[k] + [round(v, 1) for v in r[1]] for k, r in enumerate(recs) if r[1]]
    for f in ok['fuel']: f[0] += len(recs)   # (its place in the whole of sk.bld)
    return D, LC, dict(bld=bld + more, bldP=bldP, **ok)

# ---- by the ring (sk.road, sk.mark, sk.park, sk.pist, sk.pow, sk.can, sk.fuel, sk.side; more of sk.bld): OpenStreetMap through its API
#      (tools/envalira/osm-okolica.json, 24. 11. and 23. 12. 2026), the same projection as the track data (lat0, lon0) ----
OK = json.load(open(os.path.join(HERE, 'osm-okolica.json')))['elements']
ON = {e['id']: e for e in OK if e['type'] == 'node'}; OW = {e['id']: e for e in OK if e['type'] == 'way'}
CX, CZ = float(P[:, 0].mean()), float(P[:, 1].mean())   # (the ring's middle)

def oxy(n):
    e = ON[n]; return (e['lon'] - J['lon0']) * 111320 * math.cos(math.radians(J['lat0'])), -(e['lat'] - J['lat0']) * 110574

def opts(w): return [oxy(n) for n in OW[w]['nodes']]

def ring_d(x, z): return float(np.hypot(P[:, 0] - x, P[:, 1] - z).min())

def clip(pts, R):   # the runs of a line within R m of the ring's middle (the points just past it kept, so a run reaches its edge)
    runs, cur = [], []
    for k, (x, z) in enumerate(pts):
        inside = math.hypot(x - CX, z - CZ) < R
        nb = any(math.hypot(q[0] - CX, q[1] - CZ) < R for q in pts[max(0, k - 1):k + 2])
        if inside or nb: cur.append((x, z))
        elif cur: runs.append(cur); cur = []
    if cur: runs.append(cur)
    return [r for r in runs if len(r) > 1]

def flat(pts): return [round(v, 1) for p in pts for v in p]

def obb(pts):   # the outline's smallest box: [x, z, length, width, angle (deg)]
    a = np.array(pts[:-1] if pts[0] == pts[-1] else pts); best = None
    for i in range(len(a)):
        d = a[(i + 1) % len(a)] - a[i]; t = math.atan2(d[1], d[0]); c, s = math.cos(t), math.sin(t)
        u = a[:, 0] * c + a[:, 1] * s; v = -a[:, 0] * s + a[:, 1] * c; ar = (u.max() - u.min()) * (v.max() - v.min())
        if best is None or ar < best[0]:
            um, vm = (u.max() + u.min()) / 2, (v.max() + v.min()) / 2
            best = (ar, [um * c - vm * s, um * s + vm * c, u.max() - u.min(), v.max() - v.min(), math.degrees(t)])
    return [round(v, 1) for v in best[1][:4]] + [round(best[1][4])]

# the pass road (CG-2: 3 lanes, 2 below the pass; 3.5 m a lane), the service roads and the driveways (5 m, 3.5 m): [kind, width (dm), x, z, ...]
ROADS = [(779308403, 0), (779306646, 0), (250003483, 0), (28833924, 0), (28833927, 0), (330829779, 1), (330829784, 1), (1102353379, 1), (669899510, 1),
         (275123428, 2), (779304309, 2), (779304308, 2),
         (25014777, 1)] + [(w, 2) for w in range(779303232, 779303243)]   # (the second read: the way and the driveways by the fuel station and the hotel)
PARKS = [330829776, 381187215]   # the car parks (amenity=parking): ploughed
BERM = {330829776: (5, 0, 80)}   # a car park's bank of snow: its height (dm), the edge with the opening by its access and the opening's width (dm): ESTIMATES (neither is in OSM)
PISTES = [143736262, 758397020, 758397024, 758404116, 758404117, 758404119, 758404120, 758404121, 779303231]   # the pistes (piste:type=downhill)
POWER = [(1479410052, 0), (174888964, 1), (174888985, 1), (174888986, 1)]   # the 110 kV line (3 cables) and the lighter lines by the pass
CANOPY = [240501145, 240501143]   # the fuel stations' roofs over the pumps (building=roof; layer 1 over the covered driveways)
MORE_BLD = [240501142, 240501144, 240501146, 240501147]   # the buildings by the pass road past the 60 m of the track data
HGT = {240501144: 10.0}   # (the hotel: OSM gives neither height nor levels; 3 floors, about 10 m, assumed)
FUEL = {240501142: [779303233, 779303235]}   # the fuel station whose outline takes in its roof: the covered driveways under it (OSM covered=yes)
SIDE = [330829780, 330829786, 330829783, 330829781, 330829782]   # the ring's other ways (its modular layouts): under snow, closed off

def okolica():
    # (sk.mark: the pass road's lanes where OSM gives cycleway=lane: [its index in sk.road, lanes forward (on the right of the points' order), lanes backward])
    road, mark = [], []
    for w, kind in ROADS:
        t = OW[w]['tags']; wd = 35 * int(t.get('lanes', 2)) if kind == 0 else 50 if kind == 1 else 35
        for r in clip(opts(w), 520):
            if kind == 0 and t.get('cycleway') == 'lane':
                n = int(t.get('lanes', 2)); fw = int(t.get('lanes:forward', n // 2)); mark.append([len(road), fw, int(t.get('lanes:backward', n - fw))])
            road.append([kind, wd] + flat(r))
    park = [flat(opts(w)[:-1]) for w in PARKS]
    # (sk.berm: [index in sk.park, the bank's height (dm), the opening's middle x, z (the middle of its edge), its width (dm)])
    berm = []
    for w, (h, e, wd) in BERM.items():
        a, b = opts(w)[e:e + 2]; berm.append([PARKS.index(w), h, round((a[0] + b[0]) / 2, 1), round((a[1] + b[1]) / 2, 1), wd])
    DIF = {'novice': 0, 'easy': 1, 'intermediate': 2, 'advanced': 3, 'expert': 3}
    pist = []
    for w in PISTES:
        t = OW[w]['tags']; area = t.get('area') == 'yes' or OW[w]['nodes'][0] == OW[w]['nodes'][-1]
        for r in clip(opts(w), 330): pist.append([DIF.get(t.get('piste:difficulty'), 1), 1 if area else 0] + flat(r))
    pw = []
    for w, kind in POWER:
        tw = [oxy(n) for n in OW[w]['nodes'] if ON[n].get('tags', {}).get('power') in ('tower', 'pole')] or opts(w)
        for r in clip(tw, 1000 if kind == 0 else 450): pw.append([kind] + flat(r))
    can = [obb(opts(w)) for w in CANOPY]
    # (sk.fuel: [index in sk.bld, the roof's box x, z, length, width, the kiosk's box x, z, length, width, angle (deg)]: the roof over the covered
    # driveways and 2 m past the inner one, the kiosk in the rest of the outline; where the two meet is not in OSM)
    more, fuel = [], []
    for k, w in enumerate(MORE_BLD):
        b = obb(opts(w)); more += b + [HGT.get(w, 4.5)]
        if w in FUEL:
            x, z, L, W, deg = b; c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
            q = np.array([p for d in FUEL[w] for p in opts(d)]) - [x, z]; u = q[:, 0] * c + q[:, 1] * s; v = -q[:, 0] * s + q[:, 1] * c
            along = np.ptp(u) > np.ptp(v); o = v if along else u; half = (W if along else L) / 2; sd = 1 if o.mean() > 0 else -1
            wc = min(2 * half - 3, half - float((sd * o).min()) + 2.0); oc = sd * (half - wc / 2); ok_ = -sd * wc / 2   # (the roof's width, its middle, the kiosk's)
            pt = lambda t: (x + (0 if along else t) * c - (t if along else 0) * s, z + (0 if along else t) * s + (t if along else 0) * c)
            cx, cz = pt(oc); kx, kz = pt(ok_)
            fuel.append([k] + [round(float(t), 1) for t in ((cx, cz, L, wc, kx, kz, L, 2 * half - wc) if along else (cx, cz, wc, W, kx, kz, 2 * half - wc, W))] + [deg])
    side = []
    for w in SIDE:
        pts = [p for p in opts(w) if ring_d(*p) > 8.0]
        if len(pts) > 1: side.append(flat(pts))
    return dict(road=road, mark=mark, park=park, berm=berm, pist=pist, pow=pw, can=can, fuel=fuel, side=side), more

def build_track():
    hk = H[::2]; skh = ','.join(str(int(round((v - H0) * 10))) for v in hk)   # every 10 m from the start line, decimetres above it
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    names = []
    for lab, s, lines, *hud in NAMES:
        if hud and not hud[0]: names.append('      { n: %s, d: %s, say: %s, hud: false },' % (json.dumps(lab, ensure_ascii=False), s, json.dumps(lines))); continue   # (said only: metres after the start line)
        x, z = at(s); names.append('      [%s, %s, %s, %s],' % (json.dumps(lab, ensure_ascii=False), f1(x), f1(z), json.dumps(lines)))
    turns = '[' + ','.join('[%s,%s]' % tuple(f1(v) for v in at(s)) for s in TURNS) + ']'
    D, LC, SK = scenery()
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    src = """/* Track definition 'envalira'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Envalira, Andorra: the ice ring under the pass of Port d'Envalira (2,408 m), on the shoulder above the pass road, clockwise, in its real
  // layout and scale: the start line where OSM's way begins, the first long right hairpin, the left sweep, the esses, the second long right
  // hairpin and the straight back to the line: %(km)s km on our line (0.73 km). On ice in every season (def.ice: Core's COLD.ice, docs/dez-sneg.md),
  // between snow banks 2.5 m past the road's edge (def.edgeBar), no kerbs, no gravel, no pits.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/envalira/config.json: the raceway's way
  // 330829785 in its node order), the corners at its nodes rounded (sigma 5 m); metres, origin = the start line, x east, z south.
  // GENERATED by tools/envalira/build.py (edit the names and the text there).
  // Heights (EV_H): Copernicus DEM GLO-30 less the buildings (OSM), smoothed; every 10 m from the start line, decimetres above it (2,372.9 m
  // a.s.l.): nearly level, 10 m between the lowest and the highest point.
  // Scenery data for the world builder (js/world-envalira.js on js/world-rbring.js): terrain (dem: the same model, 16 m cells, heights above the
  // start line in 1.5 m steps), land cover (lc, 16 m cells: 0 open, 3 built-up and car parks: OSM, ESA WorldCover), and sk: the buildings by
  // the ring ([x, z, length, width, angle (deg), height]: OSM outlines as boxes; bldP: an outline that is no box), and round it the roads (road;
  // mark: the pass road's lanes), car parks (berm: a bank's height and opening), pistes, power lines, the fuel stations' roofs (can; fuel: a station's roof and kiosk) and side ways.
  // The names: plain descriptions only (no names of people, firms, events or the circuit).
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the land cover:
  // ESA WorldCover 2021 (CC BY 4.0); the canopy: Meta and World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const EV_H = [%(skh)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xdfe8f2, sun: 0xfff6ea, sunI: 1.12, sky: 0x8fb6e6, gnd: 0xd8dde6, hemiI: 0.72, tint: [0.98, 1.0, 1.03], sat: 0.96, sunOff: [60, 58, 80], split: [[0.97, 1.0, 1.05], [1.03, 1.0, 0.97]] },   // the Pyrenees in winter at 2,400 m: a deep blue sky, the low sun from the south, bright snow, clear air
    say: 'Envalira',
    zivali: { a: ['fox', 'chamois'], t: [], open: true },   // (the fox and the chamois, the isard of the Pyrenees: Coll dels Isards is 2.5 km south)
    id: 'envalira', name: 'Envalira, Andora', theme: 'envalira', laps: 8, halfWidth: 5, ice: true,
    roadWear: 0,   // (ice: no sealed cracks, patches of asphalt or black rubber on it, js/world.js roadWear)
    brakeBoards: false,   // (no braking boards: a 0.73 km ice circuit between snow banks, no straight long enough for a heavy braking zone, Track.brakeBoards)
    desc: %(desc)s,
    en: { name: 'Envalira, Andorra', desc: %(desc_en)s },
    maxRivals: 21,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the shortest circuit (0.72 km): with more its flying start's column would stand car on car
    start: [0, 0], edgeBar: 2.5, noCurbs: true, noGravel: true, gradeForce: true, elevSmooth: 10, realKm: %(real)s,
    elev: EV_H.map((h, i) => [i / EV_H.length, h / 10]),
    // the commentator's own welcome and start (game.js ownLine): the pass, the village below, the peaks round it
    comm: %(comm)s,
    // named places ([HUD label, x, z, the commentator's lines]): the corners; { n, d, say, hud: false }: said only, what is by the ring within 60 m (OSM)
    names: [
%(names)s
    ],
    turns: %(turns)s,   // the corners' apexes: the first hairpin, the left sweep, the esses (2), the kink, the second hairpin
    stands: [],
    sectors: %(sectors)s,   // the three sectors of the timing screens: to the left sweep, the esses and the second hairpin, the straight
    visina: { oblaki: { pas: [340, 650], luknje: [[-15.6, 131.5, 20]] } },   // the second hairpin and the way out of it, the ring's highest part (2,372 to 2,377 m); the building by it stays clear
    dem: %(dem)s,
    lc: %(lc)s,
    sk: %(sk)s,
    points: [%(pts)s]
  });
})();
""" % dict(km='%.2f' % (LEN / 1000), skh=skh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), real=REAL_KM, names='\n'.join(names), turns=turns,
           sectors=json.dumps(SECTORS), comm=json.dumps(COMM), dem=js(D), lc=js(LC), sk=js(SK), pts=pts)
    path = os.path.join(ROOT, 'js', 'tracks', 'envalira.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB;', NP, 'points, %.1f m;' % LEN, len(hk), 'heights; dem', D['nx'], 'x', D['nz'], '; lc', LC['nx'], 'x', LC['nz'],
          len(LC['rle']), 'chars; buildings', len(SK['bld']) // 6)

if __name__ == '__main__':
    build_track()
