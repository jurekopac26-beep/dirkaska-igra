# London, Anglija: the game's files from the track data (tools/london/london.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/london/build.py track   -> js/tracks/london.js (centre line, heights, widths, names)
#   python3 -I tools/london/build.py world   -> js/data/london.js (the scenery data for js/world-london.js)
# Edit the track's names, widths and description here, not in the generated files. Description of the track: docs/proge/london.md.
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage, optimize

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'london.json')))
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); L = J['length']; NP = len(LINE)
RIVER = 1.0   # the Thames in the game (m above sea level): about half tide at Westminster (high water ~3.5 m, low water ~-3 m)

def curv(P):
    a = np.roll(P, 1, 0); b = np.roll(P, -1, 0)
    d1 = (b - a) / 2; d2 = b - 2 * P + a
    return (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.maximum(np.hypot(d1[:, 0], d1[:, 1]) ** 3, 1e-9)

# ---- the middle of the street: Whitehall, Parliament Street, much of the Strand and a stretch of Westminster Bridge Road are two one-way
#      carriageways in OSM (the route runs on one of them); the race uses the whole street, its centre line between the two.
#      [s on the tool's line (m), shift to the right of the travel direction (m)], measured once from the OSM download of 8. 11. 2026
#      (the nearest parallel one-way carriageway of the same street, half its offset; on the Strand the route changes carriageway at s ~1050);
#      0 where the street is one two-way road ----
SHIFT = [(0, 6.54), (20, 6.05), (40, 5.81), (60, 5.77), (80, 5.77), (100, 6.04), (120, 6.15), (140, 6.43), (160, 6.25), (180, 5.67), (200, 5.72),
         (220, 5.44), (240, 5.06), (260, 4.85), (280, 4.71), (300, 4.64), (320, 4.29), (340, 0.0),
         (885, 0.0), (905, 4.0), (920, 3.97), (940, 4.0), (960, 3.73), (980, 3.41), (1000, 3.83), (1020, 4.42), (1040, 4.27), (1050, 4.2), (1058, -3.4),
         (1120, -3.39), (1160, -3.42), (1200, -3.16), (1240, -3.08), (1280, -3.16), (1320, -3.4), (1360, -3.47), (1400, -3.51), (1440, -3.24),
         (1480, -3.0), (1520, -3.85), (1560, -4.61), (1580, 0.0),
         (4295, 0.0), (4320, -4.22), (4340, -4.13), (4360, -4.21), (4380, -4.55), (4400, 0.0),
         (6600, 0.0), (6620, 6.16), (6640, 6.64), (6660, 6.59), (6680, 6.63), (6700, 6.51), (6720, 6.93), (6740, 6.93), (6760, 7.36), (6780, 7.72),
         (6800, 7.61), (6820, 7.27), (6840, 6.85)]

def shifted_line():
    s = np.arange(NP) * STEP
    xs = np.array([a for a, b in SHIFT]); vs = np.array([b for a, b in SHIFT])
    sh = np.interp(s, xs, vs, period=L)
    t = np.roll(LINE, -1, 0) - np.roll(LINE, 1, 0); t /= np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-9)[:, None]
    nrm = np.stack([-t[:, 1], t[:, 0]], 1)   # (right of the travel direction: x east, z south)
    P = LINE + nrm * sh[:, None]
    return np.stack([ndimage.gaussian_filter1d(P[:, 0], 2.0, mode='wrap'), ndimage.gaussian_filter1d(P[:, 1], 2.0, mode='wrap')], 1)

# ---- the centre line for the game: the street corners (radius 3-9 m in OSM's lines) rounded to at least RMIN, the rest as it is; the
#      hairpin at the bridge's east end (a U-turn through a side street, the two legs ~12 m apart in OSM) laid out as a bulb: a little
#      swing out, a loop of HP_R round, a little swing back (the lengths of the three arcs solved to meet the return leg in place and
#      direction). GMAP: metres on the tool's line -> metres on the game line, for everything placed by the tool's metres ----
RMIN = 16.0
HP = (4490, 4650); HP_R = 13.0
def _head(P, i): t = P[i + 1] - P[i - 1]; return math.atan2(t[1], t[0])
def _bulb(P, i0, x):
    L1, L2, L3, R1, R3 = np.abs(x); ds = 0.1; n = int((L1 + L2 + L3) / ds) + 1; s = np.arange(n) * ds
    kap = np.where(s < L1, -1 / R1, np.where(s < L1 + L2, 1 / HP_R, -1 / R3))
    kap = ndimage.gaussian_filter1d(np.concatenate([np.zeros(100), kap, np.zeros(100)]), 25, mode='nearest')
    h = _head(P, i0) + np.cumsum(kap) * ds
    return P[i0] + np.cumsum(np.stack([np.cos(h), np.sin(h)], 1) * ds, 0), h
def hairpin(P):
    i0, i1 = HP[0] // 5, HP[1] // 5; B = P[i1]; hb = _head(P, i1)
    def cost(x):
        if min(abs(x[3]), abs(x[4])) < 14: return 1e6
        C, h = _bulb(P, i0, x); dh = (h[-1] - hb + math.pi) % (2 * math.pi) - math.pi
        return (C[-1, 0] - B[0]) ** 2 + (C[-1, 1] - B[1]) ** 2 + (dh * 20) ** 2
    r = optimize.minimize(cost, [15.8, 57.6, 6.0, 14.1, 24.2], method='Nelder-Mead', options={'maxiter': 4000, 'xatol': 1e-4, 'fatol': 1e-8})
    C, h = _bulb(P, i0, r.x); C += np.linspace(0, 1, len(C))[:, None] * (B - C[-1])   # (the last centimetres)
    sg = np.hypot(*np.diff(C, axis=0).T); cs = np.concatenate([[0], np.cumsum(sg)]); m = max(2, int(round(cs[-1] / STEP)))
    u = np.linspace(0, cs[-1], m + 1)[1:-1]
    Cm = np.stack([np.interp(u, cs, C[:, 0]), np.interp(u, cs, C[:, 1])], 1)
    ts = np.arange(len(P)) * STEP; tm = np.linspace(ts[i0], ts[i1], m + 1)[1:-1]
    return np.vstack([P[:i0 + 1], Cm, P[i1:]]), np.concatenate([ts[:i0 + 1], tm, ts[i1:]]), (i0 + 1, i0 + m)
_GL = None
def game_line():
    global _GL
    if _GL: return _GL[0], _GL[1]
    P, ts, (h0, h1) = hairpin(shifted_line())
    for it in range(60):
        k = np.abs(curv(P)); tight = k > 1 / RMIN; tight[h0 - 2:h1 + 2] = False
        if not tight.any(): break
        w = ndimage.gaussian_filter1d(ndimage.maximum_filter1d(tight.astype(float), 9, mode='wrap'), 2, mode='wrap')
        w[h0:h1] = 0
        S = np.stack([ndimage.gaussian_filter1d(P[:, 0], 1.5, mode='wrap'), ndimage.gaussian_filter1d(P[:, 1], 1.5, mode='wrap')], 1)
        P = P * (1 - w[:, None]) + S * w[:, None]
    seg = np.hypot(*np.diff(np.vstack([P, P[:1]]), axis=0).T); cs = np.concatenate([[0], np.cumsum(seg)]); tot = cs[-1]
    n = int(round(tot / STEP)); u = np.arange(n) * tot / n
    Q = np.stack([np.interp(u, cs, np.append(P[:, 0], P[0, 0])), np.interp(u, cs, np.append(P[:, 1], P[0, 1]))], 1)
    tq = np.interp(u, cs, np.append(ts, L))   # (the tool's metres at each game point)
    _GL = (Q, tot, tq)
    return Q, tot
def GMAP(s):
    game_line(); tq, Ln = _GL[2], _GL[1]
    return float(np.interp(s % L, np.append(tq, L), np.append(np.arange(len(tq)) * Ln / len(tq), Ln)))

# ---- heights: the surface model (Copernicus DEM GLO-30) is no ground in the town (the buildings and the plane trees in it: 1-29 m along
#      the road); the real lie of the streets instead (m above sea level, from the tool's lower envelope where it is clean): Whitehall rising
#      gently from ~5 m to ~13 m at Charing Cross, Trafalgar Square's north terrace ~16 m, the Strand and Aldwych on the old river terrace
#      ~14-17 m, the steep street down to the embankment (~5 m), a little up inland behind it, the two bridges' decks ~7 m over the river at
#      half tide (RIVER), the far bank and Millbank low (~3-4.5 m), Parliament Square ~4.5 m ----
H_AT = [(0, 5.5), (150, 7.0), (330, 10.5), (446, 13.0), (520, 13.5), (600, 14.5), (700, 16.0), (790, 15.5), (885, 14.0), (1050, 14.5),
        (1300, 16.0), (1600, 17.0), (1850, 17.5), (2056, 16.5), (2150, 10.5), (2230, 6.5), (2376, 5.0), (2700, 4.8), (3100, 4.8), (3178, 6.0),
        (3260, 8.0), (3410, 7.0), (3525, 5.0), (3900, 4.5), (3971, 5.5), (4095, 7.0), (4220, 5.0), (4500, 3.5), (4714, 3.0), (5200, 3.0),
        (5468, 4.0), (5614, 7.0), (5760, 4.5), (6076, 4.5), (6380, 4.5), (6600, 5.0), (6800, 5.5)]
def game_heights(n):
    s = np.arange(NP) * STEP
    h = np.interp(s, [a for a, b in H_AT], [b for a, b in H_AT], period=L)
    h = ndimage.gaussian_filter1d(h, 6, mode='wrap')
    game_line(); tq = _GL[2]   # (n points: the game line's)
    return np.interp(tq, s, h, period=L)

def road_h_tool():   # the same profile at the tool's line points (for the world's ground)
    s = np.arange(NP) * STEP
    return ndimage.gaussian_filter1d(np.interp(s, [a for a, b in H_AT], [b for a, b in H_AT], period=L), 6, mode='wrap')

# ---- half widths by street (metres after the start line, on the tool's line): Whitehall, Parliament Street and Westminster Bridge wide,
#      the square, the Strand, Aldwych, the embankment and the avenues a little narrower, the side streets behind the embankment and down
#      to it narrow ----
WIDTHS = [  # [from, to, half width]
    (0, 446, 7.0),         # Whitehall, northbound
    (446, 885, 6.6),       # round Trafalgar Square (the west side, the north terrace, the east side)
    (885, 2056, 6.6),      # the Strand and Aldwych
    (2056, 2376, 5.2),     # the steep street down to the river and the street along the embankment's gardens
    (2376, 3167, 6.6),     # the embankment
    (3167, 3525, 5.2),     # inland: the avenue's end, the streets behind the riverside blocks
    (3525, 3942, 6.6),     # the embankment
    (3942, 4400, 7.0),     # Westminster Bridge and the road beyond it
    (4400, 4714, 5.6),     # the tight turn at the bridge's east end: out on one carriageway, back on the other (~13 m apart)
    (4714, 5468, 6.0),     # along the far bank
    (5468, 6153, 6.2),     # Lambeth Bridge, Millbank
    (6153, 6606, 6.6),     # round Parliament Square
    (6606, 1e9, 7.0),      # Parliament Street, Whitehall to the line
]
# the two legs of the tight turn run ~12 m apart for ~35 m (metres on the game line): there the road is 9.2 m wide and the barriers between the legs stand
# 1 m past the asphalt (def.walls), back to back, so neither leg's barrier stands on the other one's road
HP_HW = 5.6; PINCH_HW = 4.6
PINCH = [(4282, 4318), (4392, 4428)]
WALLS = [[4274, 4322, 1, 1.0, 14], [4383, 4436, 1, 1.0, 14]]
def widths(Ln, sc):
    K = []
    for a, b, hw in WIDTHS:
        a = GMAP(a) if a > 0 else 0.0; b = GMAP(b) if b < L else Ln
        K.append([round(a + (12 if a > 0 else 0), 1), hw]); K.append([round(b - (12 if b < Ln else 0), 1), hw])
    for a, b in PINCH: K += [[a - 12, HP_HW], [b + 12, HP_HW], [a, PINCH_HW], [b, PINCH_HW]]
    return sorted(K, key=lambda q: q[0])

# ---- names on the HUD ([label, s on the tool's line, the commentator's lines]): streets, squares and plain descriptions only (no people;
#      the embankment's name and the avenue's are after people, so plain descriptions there). English of the descriptive ones: js/lang.js ----
NAMES = [
    ('Whitehall', 20, ['Up Whitehall, flat out!', 'Along Whitehall, the square ahead!']),
    ('Trafalgarski trg', 450, ['Into Trafalgar Square!', 'Round the west side of the square!']),
    ('Severna terasa', 660, ['Across the north terrace!', 'Past the gallery, flat out!']),
    ('Strand', 890, ['Onto the Strand!', 'East along the Strand!']),
    ('Aldwych', 1600, ['Round Aldwych!', 'Into the crescent!']),
    ('Proti reki', 2060, ['Steeply down to the river!', 'Downhill to the Thames!']),
    ('Nabrežje Temze', 2380, ['Onto the embankment!', 'Along the Thames now!']),
    ('Za nabrežjem', 3167, ['Inland behind the riverside blocks!', 'Tight streets behind the embankment!']),
    ('Nabrežje Temze', 3525, ['Back on the embankment!', 'The clock tower ahead!']),
    ('Westminstrski most', 3942, ['Onto Westminster Bridge, past the clock tower!', 'Across the Thames!']),
    ('Ostri obrat', 4505, ['Tight turn at the end of the bridge!', 'Round the hairpin by the bridge!']),
    ('Južni breg', 4714, ['South along the far bank!', 'The palace across the water!']),
    ('Lambethski most', 5468, ['Over Lambeth Bridge!', 'Back across the Thames!']),
    ('Millbank', 5760, ['North along Millbank!', 'Towards the palace!']),
    ('Parlamentarni trg', 6153, ['Round Parliament Square!', 'Past the abbey!']),
    ('Whitehall', 6610, ['Back onto Whitehall!', 'Onto the straight to the line!']),
]

DESC = ('Mestna proga skozi središče Londona: start na Whitehallu, okrog Trafalgarskega trga in čez njegovo severno teraso, po Strandu do '
        'Aldwycha, strmo navzdol do Temze in ob nabrežju, skozi ulice za nabrežjem, mimo urnega stolpa čez Westminstrski most, ostri obrat '
        'in ob reki do Lambethskega mostu, nazaj čez reko po Millbanku in okrog Parlamentarnega trga na Whitehall. Ograje ulične dirke, 6,6 km.')
DESC_EN = ('A city race through the centre of London: the start on Whitehall, round Trafalgar Square and across its north terrace, along the '
           'Strand to Aldwych, steeply down to the Thames and along the embankment, through the streets behind it, past the clock tower over '
           'Westminster Bridge, a tight turn and along the far bank to Lambeth Bridge, back over the river along Millbank and round Parliament '
           'Square onto Whitehall. Street-race barriers, 6.6 km.')

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P, Ln = game_line(); n = len(P); hk = game_heights(n)
    k = curv(P); print('game line %.1f m, %d points, tightest radius %.1f m' % (Ln, n, 1 / np.abs(k).max()))
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    lh = ','.join(str(int(round(v * 10))) for v in hk[::2])   # every 10 m, decimetres above the sea
    sc = Ln / L
    names = []
    for lab, s, lines in NAMES:
        i = int(round(GMAP(s) / (Ln / n))) % n
        names.append('      [%s, %s, %s, %s],' % (json.dumps(lab, ensure_ascii=False), f1(round(P[i, 0], 1)), f1(round(P[i, 1], 1)), json.dumps(lines)))
    src = '''/* Track definition 'london'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // London, England: a city race through the centre (docs/proge/london.md), one lap clockwise: the start on Whitehall (northbound), round
  // Trafalgar Square by its west side and the north terrace (pedestrian today), east along the Strand, round Aldwych, steeply down to the
  // Thames, west along the embankment, inland through the streets behind the riverside blocks, back to the embankment, over Westminster
  // Bridge, a tight turn at its east end, south along the far bank, over Lambeth Bridge, north along Millbank, round Parliament Square by its
  // west side onto Parliament Street and Whitehall: %(km)s km. The streets are closed for the race and lined with the barriers of a street
  // race (concrete blocks and catch fences); the buildings generic (no names, signs, statues or brands).
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/london/config.json), on the streets of
  // two carriageways the middle between them, the corners of the streets rounded to at least %(rmin)s m; metres, origin = the
  // tool's first point (the start line on Whitehall's northbound carriageway: def.start is the line in the middle of the street), x east, z south.
  // GENERATED by tools/london/build.py (edit the names, widths and text there).
  // Heights (LN_H): the lie of the streets (the surface model has the buildings and the plane trees in it), metres above the sea: Whitehall
  // rising to ~13 m at Charing Cross, the Strand and Aldwych ~14-17 m, the embankment and the far bank ~3-5 m, the bridges' decks ~7 m;
  // every 10 m from the start line, decimetres.
  // Data: the OSM-derived data in this file under the ODbL 1.0.
  const LN_H = [%(lh)s];
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xcfd6dd, sun: 0xfff0dc, sunI: 1.1, sky: 0xbdd0e4, gnd: 0x6a6964, hemiI: 0.66, tint: [1.0, 1.0, 1.01], sat: 1.0, sunOff: [-60, 74, 70], split: [[0.97, 1.0, 1.04], [1.03, 1.0, 0.96]] },   // London: a bright spring day with a little haze over the river, the sun from the south-west
    say: 'London',
    id: 'london', name: 'London, Anglija', theme: 'london', laps: 2, halfWidth: 7.0,
    recId: 'london2',   // (the road made longer, %(km)s km: its records and ghost apart from the old 1.81 km road's)
    desc: %(desc)s,
    en: { name: 'London, England', desc: %(desc_en)s },
    start: [%(sx)s, %(sz)s], runoff: 0.32, inner: 1.6, side: 1.6, offSurface: 'paving', noGravel: true, runoffTarmac: true, gradeForce: true, elevSmooth: 14, noBirds: true, realKm: %(km)s,
    rivals: 11,
    maxRivals: 30,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the flying start's column keeps its cars ~0.8 s apart, which on the long fast straights is ~45 m a car, and it is 4/5 of a lap at most: with 34 rivals already two formula cars stand on each other
    elev: LN_H.map((h, i) => [i / LN_H.length, h / 10]),
    widths: %(widths)s,
    walls: %(walls)s,   // (the two legs of the tight turn, ~12 m apart: the barriers between them right by the road, back to back)
    // places and corners on the HUD ([label, x, z, the commentator's lines]; the descriptive labels have their English in js/lang.js)
    names: [
%(names)s
    ],
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % (Ln / 1000), rmin=f1(RMIN), lh=lh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), widths=json.dumps(widths(Ln, sc)), walls=json.dumps(WALLS),
           names='\n'.join(names), pts=pts, sx=f1(round(P[0, 0], 1)), sz=f1(round(P[0, 1], 1)))
    path = os.path.join(ROOT, 'js', 'tracks', 'london.js'); open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB; heights %.1f-%.1f m above the sea' % (hk.min(), hk.max()))

# ---- the scenery data for js/world-london.js (js/data/london.js: var LN_DATA) ----
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'   # (World's NR_A64)

def grid(name):
    g = J['grids'][name]; a = np.asarray(Image.open(os.path.join(HERE, g['file']))); return g, a

def sample(g, a, X, Z, heights):
    gx = (X - g['x0']) / g['cell'] - 0.5; gz = (Z - g['z0']) / g['cell'] - 0.5
    v = ndimage.map_coordinates(a.astype(np.float32), [gz, gx], order=1 if heights else 0, mode='nearest')
    return v / 10.0 - 100.0 if heights else v

def rle_lc(c):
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

def thames():
    """the Thames as one closed ring: OSM's riverbank multipolygon comes cut where the download ends, as two open chains (the north bank
    and the south bank); joined end to start they close straight across the river at both ends, far out of sight"""
    ch = [np.array(fl).reshape(-1, 2) for kind, name, closed, fl in J['lakes'] if kind == 'river' and not closed]
    ring = ch.pop(0)
    while ch:
        k = int(np.argmin([np.hypot(*(c[0] - ring[-1])) for c in ch])); ring = np.vstack([ring, ch.pop(k)])
    Q = [ring[0]]
    for p in ring[1:]:
        if np.hypot(*(p - Q[-1])) >= 1.5: Q.append(p)
    return np.array(Q)

def poly_mask(P, X0, Z0, cell, nx, nz):
    img = Image.new('L', (nx, nz), 0)
    from PIL import ImageDraw
    ImageDraw.Draw(img).polygon([((x - X0) / cell - 0.5, (z - Z0) / cell - 0.5) for x, z in P], fill=1)
    return np.asarray(img).astype(bool)

HEAD = """/* London (theme 'london'): the scenery data for js/world-london.js (metres, origin = the tool's first point, x east, z south). GENERATED by
   tools/london/build.py world from tools/london/london.json (tools/proga-podatki.py; docs/proge/london.md).
   dem: the ground (the streets' lie from the road's heights, the river's bed below the water; 16 m cells, bytes: lo + v * step m above the sea,
   World.nrPrep's form); lc: the land cover (16 m cells, run-length coded: 0 open, 1 trees, 2 park and lawns, 3 town); far: the surface (200 m
   cells, +-12 km, bytes of 1 m above the sea, the town's roofs in it); bld: OSM buildings within 150 m [x, z, length, width, angle, height (0 unknown),
   kind: 0 house, 1 church, 2 tower, 3 castle, 4 shed, 5 commercial, 6 public, 7 greenhouse, 8 ruin, 9 flats, s, d]; out: outlines [index into bld,
   [x, z, ...]]; water: the Thames [name, [x, z, ...] closed ring]; walls [0 wall, 1 retaining, 2 hedge, 3 fence, 4 guard rail, [x, z, ...]];
   roads: the other streets and bridges within 60 m [highway, lanes, width, 1 bridge, [x, z, ...]]; rail: the railway's bridge over the river
   [x, z, ...]; marks [label, kind, s, d, outline]; trees [x, z, kind]; lamps [x, z]; wb: Westminster Bridge's line [x, z, ...]. Data: © OpenStreetMap contributors (ODbL 1.0: the derived
   data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and
   Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and
   World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and descriptive labels. */
var LN_DATA = """

def build_world():
    P, Ln = game_line(); M = 700; sc = Ln / L
    x0 = math.floor((P[:, 0].min() - M) / 16) * 16; z0 = math.floor((P[:, 1].min() - M) / 16) * 16
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    TH = thames()
    # the ground: the road's height of the nearest point of the line (the town is flat round the lap), the river's bed 3 m below the water
    c = 16; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    seed = np.ones((nz, nx), bool); hr = road_h_tool(); hv = np.zeros((nz, nx))
    gi = np.clip(np.round((LINE[:, 0] - x0) / c).astype(int), 0, nx - 1); gj = np.clip(np.round((LINE[:, 1] - z0) / c).astype(int), 0, nz - 1)
    seed[gj, gi] = False; hv[gj, gi] = hr
    d, (ij, ii) = ndimage.distance_transform_edt(seed, return_indices=True)
    rel = hv[ij, ii]
    rel = ndimage.gaussian_filter(rel, 2.0)
    wet = poly_mask(TH, x0 - c / 2, z0 - c / 2, c, nx, nz)   # (the cell's centre: x0 + i * c)
    rel = np.where(wet, RIVER - 3.0, rel)
    lo, step = -4.0, 0.25; dem = np.clip(np.round((rel - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.0, b64=b64bytes(dem))
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.full(wc.shape, 3, np.int8)   # (the town by default)
            cls[(lu == 10) | (lu == 4) | (wc == 30)] = 2
            cls[(ch > 5) & ((lu == 10) | (lu == 4) | (wc == 10) | (wc == 30))] = 1
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).mean(axis=(1, 3))
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=0, step=1, b64=b64bytes(np.clip(np.round(fh), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    KIND_W = {'wall': 0, 'city_wall': 0, 'retaining_wall': 1, 'hedge': 2, 'fence': 3, 'railing': 3, 'handrail': 3, 'guard_rail': 4, 'jersey_barrier': 4}
    oidx = {}
    for k, o in enumerate(J.get('bldOutline', [])): oidx[o[0]] = pl(o[1])
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6], round(GMAP(b[7])), round(b[8], 1)] for b in J['bld']],
        'out': [[k, v] for k, v in oidx.items()],
        'water': [['Temza', [round(float(v), 1) for v in TH.ravel()]]],
        'walls': [[KIND_W.get(w[0], 3), pl(w[3])] for w in J['walls']],
        'roads': [[r[0], r[1], r[2], r[3], pl(r[8])] for r in J['roads'] if r[0] not in ('footway', 'path', 'steps', 'cycleway', 'track') or r[3] == 1],
        'rail': [pl(r[3]) for r in J['rail'] if r[1] == 1 and r[0] == 'rail'],
        'marks': [[m[0], m[2], round(GMAP(m[3])), m[4], pl(m[5])] for m in J['landmarks']],
        'trees': [[t[0], t[1], t[2]] for t in J['trees']],
        'lamps': J['lamps'],
        # Westminster Bridge: its longest OSM way (the bridge's whole length, the lap turns off at its west end), for the arches in the world
        'wb': pl(max((r for r in J['roads'] if r[6] == 'Westminster Bridge' and r[3] == 1), key=lambda r: len(r[8]) and sum(math.hypot(r[8][k + 2] - r[8][k], r[8][k + 3] - r[8][k + 1]) for k in range(0, len(r[8]) - 2, 2)))[8]),
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'london.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, 'classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
