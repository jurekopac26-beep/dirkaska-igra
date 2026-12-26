# Luanda, Angola: the game's files from the track data (tools/luanda/luanda.json and its PNG grids, made by tools/proga-podatki.py).
#   python3 -I tools/luanda/build.py track   -> js/tracks/luanda.js (centre line, heights, widths, names, the open road's four ways to drive it)
#   python3 -I tools/luanda/build.py world   -> js/data/luanda.js (the scenery data for js/world-luanda.js)
# Edit the track's names, widths, medals and description here, not in the generated files. The track: docs/proge/luanda.md.
import base64, json, math, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = json.load(open(os.path.join(HERE, 'luanda.json')))
DEC = json.load(open(os.path.join(HERE, 'osm-dec.json')))   # (fresher OSM data, tools/luanda/osm-dec.py: the crossings and lights on the lap's ways, the car parks, the blocks)
STEP = J['step']; LINE = np.array(J['line']).reshape(-1, 2); H = np.array(J['h']); L = J['length']; NP = len(LINE)

def sidx(s): return max(0, min(NP - 1, int(round(s / STEP))))   # (an open road: no wrap)
def xz(s): i = sidx(s); return [round(float(LINE[i, 0]), 1), round(float(LINE[i, 1]), 1)]

S0 = 120.0          # the start line, metres along the road's line (the grid lines up behind it)
S1 = L - 150.0      # the finish line, on the seafront road ~150 m before the roundabout at its east end (the road past it: a slot for every car of the field, tests/rivals-n.test.js)
def d2s(d): return S0 + d   # metres after the start line -> along the line

# ---- half widths by road (metres after the start line): the real roads in proportion, widened to race width ----
WIDTHS = [  # [from, to, half width]
    (-S0, 1201, 5.4),      # the northbound carriageway along the bays of Samba and Praia do Bispo (3 lanes)
    (1201, 2319, 4.8),     # the one-way street up the west side of the hill (1 lane, wide)
    (2319, 2524, 6.0),     # round the north end of the hill (4 lanes)
    (2524, 2831, 5.4),     # under the fortress (2 lanes)
    (2831, S1 - S0, 6.0),  # the seafront road along the bay (4 lanes)
]
def widths():
    K = []
    for a, b, hw in WIDTHS:
        K.append([round(a + (12 if a > -S0 else 0), 1), hw]); K.append([round(b - (12 if b < S1 - S0 else 0), 1), hw])
    return K

# ---- names on the HUD ({n, d: metres after the start line, say}): places and plain descriptions only (no names of people, events or firms) ----
NAMES = [
    ('Zaliv Samba', 40, ['Along the bay of Samba, the water on the left!', 'The bay of Samba on the left, the long shore road ahead!']),
    ('Praça da República', 460, ['Past the park of the Praça da República on the right!', 'The park on the right, the bay on the left!']),
    ('Zaliv Praia do Bispo', 836, ['Along the bay of Praia do Bispo!', 'The bay on the left, the city ahead!']),
    ('Pod gričem', 1776, ['Up the street under the hill!', 'Under the hill, the old fortress up above!']),
    ('Chicala', 2010, ['Past Chicala, the sea just beyond the houses on the left!', 'Chicala on the left, the hill on the right!']),
    ('Obroč pod gričem', 2321, ['Round the end of the hill, the old cannons on the slope!', 'Round the hill, and the bay opens up!']),
    ('Trdnjava', 2753, ['Past the old fortress on the hill!', 'The fortress above, four centuries of it!']),
    ('Ob zalivu', 3076, ['Onto the seafront by the old square, the bay on the left!', 'Along the bay, flat out now!']),
    ('Marginal', 3676, ['The long seafront road, the lawns and the bay on the left!', 'Down the Marginal to the finish!']),
]
EN_NAMES = {'Zaliv Samba': 'Samba Bay', 'Praça da República': 'Praça da República', 'Zaliv Praia do Bispo': 'Praia do Bispo Bay', 'Pod gričem': 'Under the Hill', 'Obroč pod gričem': 'Round the Hill', 'Trdnjava': 'The Fortress', 'Ob zalivu': 'Along the Bay', 'Chicala': 'Chicala', 'Marginal': 'Marginal'}   # (the game's own: js/lang.js)
# the course flyover (def.fly; js/game.js pkFlyStart): captions at the famous places, d as in NAMES
FLY = [(0, 'START'), (40, 'Zaliv Samba'), (836, 'Zaliv Praia do Bispo'), (2010, 'Chicala'), (2753, 'Trdnjava'), (3676, 'Marginal'), (-1, 'CILJ')]
# the two old cannons on the slope under the fortress, by the road (OSM historic=cannon, nodes 7246393405 and 7246393398; x, z in the frame of LINE)
CANNONS = [[806.0, -2155.3], [784.4, -2171.4]]

DESC = ('Mestna proga v Luandi, glavnem mestu Angole: po obalni cesti ob zalivih Samba in Praia do Bispo, po ulici pod gričem in okoli njega, mimo stare portugalske trdnjave '
        'na griču iz 16. stoletja in po obalni cesti ob zalivu do konca nabrežja. Dirka s tekmeci, vožnja proti uri, dvoboj v prometu ali beg pred policijo.')
DESC_EN = ('A city course in Luanda, the capital of Angola: along the shore road by the bays of Samba and Praia do Bispo, up the street under the hill and round it, past the old '
           'Portuguese fortress of the 16th century on the hilltop, and along the seafront road by the bay to the end of the waterfront. '
           'A race against rivals, a run against the clock, a duel in the traffic or a run from the police.')
# medal times (s): the stock rally car on the autopilot x 1.01, 1.06, 1.14 (the medal run of tools/nova-proga.mjs --medalje)
MEDALS = {'cs': [86, 90, 97], 'wet': {'cs': [98, 103, 111]}, 'winter': {'cs': [96, 100, 108], 'wet': {'cs': [116, 122, 131]}}}

def f1(v): return ('%.1f' % v).rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))

def build_track():
    P = LINE
    pts = ','.join('[%s,%s]' % (f1(round(x, 1)), f1(round(z, 1))) for x, z in P)
    luh = ','.join(str(int(round(v * 10))) for v in H)   # every 5 m from points[0], decimetres above the sea
    names = []
    for lab, d, lines in NAMES:
        names.append('      %s,' % json.dumps({'n': lab, 'd': d, 'say': lines}, ensure_ascii=False))
    span = S1 - S0; cps = [xz(d2s(span * k / 5)) for k in range(1, 5)]
    src = '''/* Track definition 'luanda'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Luanda, Angola: a city course on today's roads (docs/proge/luanda.md): along the bays of Samba and Praia do Bispo, up the one-way street on the west side
  // of the hill, round its north end, under the old fortress on the hilltop (the 16th-17th century walls and bastions: the game's model,
  // assets/landmarks/luanda.glb, World.znamenitost) and along the seafront road by the bay of Luanda to the end of the waterfront: %(km)s km of
  // racing. One card, four ways to drive it (def.modes). They drive on the right in Angola.
  // Centre line: OpenStreetMap (© OpenStreetMap contributors, ODbL) by tools/proga-podatki.py (tools/luanda/config.json); metres, origin = the
  // first point of the road (the start line 120 m on), x east, z south. GENERATED by tools/luanda/build.py (edit the names, widths and text there).
  // Heights (LU_H): Copernicus DEM GLO-30 less the tree crowns (Meta / WRI canopy height) and the buildings (OSM), smoothed; every 5 m from
  // points[0], decimetres above the sea. Widths: the real roads in proportion, widened to race width. The names: places and plain descriptions.
  // Data: the OSM-derived data in this file under the ODbL 1.0; the heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  // © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved; the canopy: Meta and
  // World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0).
  const LU_H = [%(luh)s];
  TRACK_DEFS.push({
    look: { fog: 0xd3dde2, sun: 0xfff1d8, sunI: 1.22, sky: 0xa8c9e6, gnd: 0x6b6047, hemiI: 0.62, tint: [1.03, 1.0, 0.96], sat: 1.08, sunOff: [60, 82, -48], split: [[0.97, 1.0, 1.05], [1.04, 1.0, 0.95]] },   // Luanda: a hazy dry-season afternoon, the sun high in the north
    say: 'Luanda',
    zivali: { a: ['egret'], t: ['palmHut'], city: true },
    id: 'luanda', name: 'Luanda, Angola', theme: 'luanda', open: true, sea: true, modes: ['race', 'tt', 'traffic', 'police'], laps: 1,
    maxRivals: 60,   // the most rivals the menu's Opponents gives a race here (game.js rivSet; tests/rivals-n.test.js): the ~130 m of road past the line, two rows a side
    halfWidth: 5.4,
    desc: %(desc)s,
    en: { name: 'Luanda, Angola', desc: %(desc_en)s, escTo: 'To the end of the bay' },
    realKm: %(km)s, alt: [%(a0)s, %(a1)s],
    start: %(start)s, finish: %(finish)s, cps: %(cps)s,
    runoff: 0.55, inner: 3.0, side: 3.4, noCurbs: true, noGravel: true, offSurface: 'gravel', gradeForce: true, elevSmooth: 20,
    elev: LU_H.map((h, i) => [i / (LU_H.length - 1), h / 10]),
    widths: %(widths)s,
    // medal times of the time trial (s), dry and in the rain, in summer and in winter: the stock rally car on the autopilot x 1.01 (gold), 1.06 (silver), 1.14 (bronze) (cs: arcade physics)
    medals: %(medals)s,
    // the traffic of the open road (the duel, the run from the police): the share of each kind of vehicle [car, van, bus, motorbike, truck], a cyclist every so many metres each way
    traffic: { mix: [0.6, 0.18, 0.1, 0.08, 0.04], bike: 3000 },
    oneWay: true,   // (the whole course is one-way in OSM, oneway=yes on every way of its line: every vehicle goes the race's way, on two lanes, the slower one on the right)
    police: { label: 'POLÍCIA', band: '#1b3f8f', text: '#ffffff' }, escTo: 'Do konca zaliva',
    // named places ({ n: HUD label, d: metres after the start line, say: the commentator's lines })
    names: [
%(names)s
    ],
    // the course flyover before the lights (js/game.js pkFlyStart): [metres after the start line (-1: the finish), caption]
    fly: %(fly)s,
    // the commentator's own lines on this road
    comm: {
      introPass: ["Welcome to {track}! {cars} cars, the bay, the hill and the old fortress, and you start {grid}.", "Here we are by the bay of Samba. A race along the shore, round the hill and along the seafront, and you line up {grid}."],
      goPass: ["And away they go along the bay!", "And they're off! Along the shore to the hill!", "The race is on! Next stop, the end of the bay!"],
      introPassTT: ["Welcome to {track}! Just you, the bay and the clock.", "Here we are by the bay. {cps} checkpoints between you and the end of the seafront."],
      goPassTT: ["Green light! The clock is running!", "Go! Round the hill and down the seafront!"],
      introTraffic: ["Welcome to {track}, and the road is open today! Just you and {rival}, first to the end of the bay wins!", "Here we are by the bay. A duel with {rival} through the city traffic. Keep right!"],
      introPolice: ["Welcome to {track}! The police want a word with you, and they are right behind. Get to the end of the bay without getting caught!", "Here we are by the bay, and the lights are already flashing. Do not stop!"],
      escaped: ["You made it to the end of the bay! The police will have to wait for another day!", "Escaped! Round the hill and away!"],
      summitRecord: ["At the finish! A new personal best, {time}!", "Record run! {time} along the bay!"],
      summitEven: ["At the finish in {time}. That is your record to the thousandth!", "{time}, dead level with your best!"],
      summit: ["At the finish in {time}, {delta} seconds off your best.", "Across the line by the bay. {time}, just {delta} short of the record."],
    },
    points: [%(pts)s]
  });
})();
''' % dict(km='%.2f' % ((S1 - S0) / 1000), luh=luh, desc=json.dumps(DESC, ensure_ascii=False), desc_en=json.dumps(DESC_EN), a0=int(round(H[sidx(S0)])), a1=int(round(H[sidx(S1)])),
           start=json.dumps(xz(S0)), finish=json.dumps(xz(S1)), cps=json.dumps(cps), widths=json.dumps(widths()), medals=json.dumps(MEDALS, separators=(',', ':')).replace('"', ''),
           names='\n'.join(names), pts=pts, fly='[' + ', '.join('[%d, %s]' % (d, json.dumps(t, ensure_ascii=False).replace('"', "'")) for d, t in FLY) + ']')
    path = os.path.join(ROOT, 'js', 'tracks', 'luanda.js')
    # the rows another tool keeps in this file (tools/cesta/izvoz.py: stranske, svetilke, postaje, with their comment) stay as they are
    kept = re.search(r'    // roads for the look only .*?\n(?:    //.*\n)*?(?:    (?:stranske|svetilke|postaje): .*\n)+', open(path).read()) if os.path.exists(path) else None
    if kept: src = src.replace('    points: [', kept.group(0) + '    points: [', 1)
    open(path, 'w').write(src)
    print('wrote', path, len(src) // 1024, 'KB;', NP, 'points, the race', round(S1 - S0), 'm')

# ---- the scenery data for js/world-luanda.js (js/data/luanda.js: var LU_DATA) ----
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

HEAD = """/* Luanda (theme 'luanda'): the scenery data for js/world-luanda.js (metres, origin = the first point of the road (120 m before the start
   line), x east, z south). GENERATED by tools/luanda/build.py world from tools/luanda/luanda.json (tools/proga-podatki.py; docs/proge/luanda.md).
   dem: the ground (Copernicus DEM GLO-30 less the tree crowns and the buildings; 32 m cells, bytes: lo + v * step m above the sea, World.nrPrep's
   form); lc: the land cover (16 m cells, run-length coded as World.nrPrep reads it: 0 open, 1 forest, 2 scrub, 3 settlement; ESA WorldCover, OSM,
   the canopy); far: the surface (100 m cells, +-12 km, bytes of 2 m); bld: OSM buildings within 60 m [x, z, length, width, angle, height
   (0 unknown), kind: 0 house, 1 church, 2 tower, 3 castle, 4 shed, 5 commercial, 6 public, 7 greenhouse, 8 ruin, 9 flats]; walls [0 wall,
   1 retaining, 2 hedge, 3 fence, 4 guard rail, [x, z, ...]]; coast (the land on the left of each line); cliffs (the lower side on the right);
   rail [bridge, tunnel, [x, z, ...]]; marks [label, kind, s, d, outline]; trees [x, z, kind]; bridges [s0, s1] (the road on a bridge);
   onRoad [d after the start, kind, x]: OSM's nodes on the lap's own ways (kind 0 a marked pedestrian crossing, x 1 on a primary or secondary road; 1 a stop
   sign, 2 a give-way sign, x the lane the line lies across: 1 the lap's own, -1 the oncoming one); zel [kind, [x, z, ...]]: OSM's
   lawns (1), parks (2) and woods (3) within 90 m of the road. Data: © OpenStreetMap contributors (ODbL 1.0: the
   derived data here under the ODbL 1.0); Copernicus DEM GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence
   and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); ESA WorldCover 2021 (CC BY 4.0); Meta and
   World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0). Only geographic and descriptive labels. */
var LU_DATA = """

def on_road():
    """the markings across the road, from OSM's nodes on the lap's own ways (DEC['naCesti']): [d, kind, x], d metres after the start line. kind 0: a marked pedestrian crossing
    (crossing = zebra / uncontrolled / marked; one of unknown marking is left out), x 1 on a primary or secondary road (its stripes longer); kind 1 a
    stop sign, 2 a give-way sign: x the lane the line lies across, 1 the lap's own, -1 the oncoming one (OSM has the sign's place, not its
    direction: the junction it stands at is taken to be the nearer end of the route's way there). Speed bumps are not drawn"""
    ends = sorted(set([round(w[0]) for w in J['ways']] + [round(w[1]) for w in J['ways']])); out = []
    for s, kind, det in DEC['naCesti']:
        if kind == 'crossing' and det in ('zebra', 'uncontrolled', 'marked'):
            hw = next((w[3] for w in J['ways'] if w[0] <= s <= w[1]), ''); out.append([round(s - S0), 0, 1 if hw in ('primary', 'secondary', 'trunk') else 0])
        elif kind in ('stop', 'give_way'):
            ahead = min([e - s for e in ends if e >= s] or [1e9]); behind = min([s - e for e in ends if e < s] or [1e9])
            out.append([round(s - S0), 1 if kind == 'stop' else 2, 1 if ahead <= behind else -1])
    return out

def lanes():
    """the lanes of the lap's own (one-way) carriageway: [s, lanes] where they change; 0 where OSM has none (the last 75 m)"""
    out = []
    for w in J['ways']:
        n = int(w[4] or 0)
        if not out or out[-1][1] != n: out.append([round(w[0], 1), n])
    return out

def opposite():
    """the road's other carriageway (J['roads']: a primary or tertiary road one way against the race): every 10 m the crossing of the line's
    normal with it, runs of [s, offset (- = left), lanes], the points that lie on a straight line between their neighbours left out; a run goes
    from one way of OSM on to another only where the two meet"""
    cand = [(np.array(r[8], float).reshape(-1, 2), int(r[1] or 0)) for r in J['roads'] if r[0] in ('primary', 'tertiary')]
    runs, run, last, way = [], [], None, None
    meet = lambda a, b: a == b or min(np.hypot(*(p - q)) for p in cand[a][0][[0, -1]] for q in cand[b][0][[0, -1]]) < 0.5
    for s in np.arange(0, L, 10.0):
        i = min(NP - 2, max(1, sidx(s))); p = LINE[i]; t = LINE[i + 1] - LINE[i - 1]; t = t / np.hypot(*t); n = np.array([-t[1], t[0]]); hit = []
        for w_, (c, ln) in enumerate(cand):
            for a, b in zip(c[:-1], c[1:]):
                d = b - a; det = n[1] * d[0] - n[0] * d[1]
                if abs(det) < 1e-9 or (d @ t) > -0.7 * np.hypot(*d): continue
                w = a - p; u = (w[1] * d[0] - w[0] * d[1]) / det; v = (n[0] * w[1] - n[1] * w[0]) / det
                if 0 <= v <= 1 and -38 < u < -5: hit.append((u, ln, w_))
        best = min(hit, key=lambda h: abs(h[0] - last) if last is not None else -h[0]) if hit else None
        if best is None or (last is not None and (abs(best[0] - last) > 6 or not meet(way, best[2]))):
            if len(run) > 4: runs.append(run)
            run = []; last = None
            if best is None: continue
        run.append([float(s), round(float(best[0]), 1), best[1]]); last, way = best[0], best[2]
    if len(run) > 4: runs.append(run)
    out = []
    for r in runs:
        k = [r[0]]
        for j in range(1, len(r) - 1):
            a, b = k[-1], r[j + 1]
            if r[j][2] != k[-1][2] or any(abs(a[1] + (b[1] - a[1]) * (q[0] - a[0]) / (b[0] - a[0]) - q[1]) > 0.3 for q in r if a[0] < q[0] < b[0]): k.append(r[j])
        out.append(k + [r[-1]])
    return out

def opposite_ends(runs):
    """where the other carriageway leaves the lap (a run's end that is not the lap's own): the rest of it as OSM has it, from the run's end on, to
    where luanda.json's roads end (80 m from the line): [run, 0 its start / 1 its end, [x, z, lanes, ...]]"""
    cand = [(np.array(r[8], float).reshape(-1, 2), int(r[1] or 0)) for r in J['roads'] if r[0] == 'primary']; out = []
    for k, run in enumerate(runs):
        for e, (s, o, _) in ((0, run[0]), (1, run[-1])):
            if s < S0 or s > S1: continue
            i = sidx(s); t = LINE[i + 1] - LINE[i - 1]; t = t / np.hypot(*t); p = LINE[i] + o * np.array([-t[1], t[0]]); best = None
            for w, (c, _) in enumerate(cand):
                for j, (a, b) in enumerate(zip(c[:-1], c[1:])):
                    d = b - a; v = min(1, max(0, (p - a) @ d / (d @ d))); q = np.hypot(*(p - a - v * d))
                    if q < 1 and (best is None or q < best[0]): best = (q, w, j)
            if best is None: continue
            _, w, j = best; seen = {w}   # (the road runs against the race: past a run's end is back along the way, before its start on along it)
            c, ln = cand[w]; pts = [[*q, ln] for q in (c[j + 1:] if e == 0 else c[:j + 1][::-1])]
            while pts:
                nx = next((w for w, (c, _) in enumerate(cand) if w not in seen and np.hypot(*(c[0 if e == 0 else -1] - pts[-1][:2])) < 0.5), None)
                if nx is None: break
                seen.add(nx); c, ln = cand[nx]; pts += [[*q, ln] for q in (c[1:] if e == 0 else c[:-1][::-1])]
            if pts: out.append([k, e, [v for x, z, ln in pts for v in (round(float(x), 1), round(float(z), 1), ln)]])
    return out

def bridge_ends(runs):
    """the road bridge the other carriageway comes down from (DEC['mostovi']: OSM's bridge=yes ways that end by the lap): where a run's end lies on one,
    [run, 0 its start / 1 its end, metres from the bridge's end by the lap to the run's end, [x, z, lanes, ...] the rest of the bridge from the run's
    end on, [[metres from the bridge's end by the lap, highway of the way that goes under], ...], OSM's way]. OSM has no height for it."""
    out = []
    for wid, ln, fl, under in DEC.get('mostovi', []):
        c0 = np.array(fl, float).reshape(-1, 2)
        for k, run in enumerate(runs):
            for e, (s, o, _) in ((0, run[0]), (1, run[-1])):
                if s < S0 or s > S1: continue
                i = sidx(s); t = LINE[i + 1] - LINE[i - 1]; t = t / np.hypot(*t); p = LINE[i] + o * np.array([-t[1], t[0]])
                c = c0 if e == 0 else c0[::-1]; cum = np.concatenate([[0], np.cumsum(np.hypot(*(c[1:] - c[:-1]).T))]); best = None
                for j, (a, b) in enumerate(zip(c[:-1], c[1:])):
                    d = b - a; v = min(1, max(0, (p - a) @ d / (d @ d))); q = np.hypot(*(p - a - v * d))
                    if q < 1.5 and (best is None or q < best[0]): best = (q, j, cum[j] + v * (cum[j + 1] - cum[j]))
                if best is None: continue
                _, j, u0 = best; und = sorted([round(m if e == 0 else cum[-1] - m, 1), h] for m, h in under)
                out.append([k, e, round(float(u0), 1), [v for x, z in c[j + 1:] for v in (round(float(x), 1), round(float(z), 1), ln)], und, wid])
    return out

def car_parks():
    """OSM's car parks by the road (DEC['parkirisca']: outlines within 45 m of the line)"""
    return [[round(v, 1) for v in np.array(xy, float).ravel()] for _, xy in DEC['parkirisca']]

# the row of concrete blocks between the two carriageways (OSM barrier=block, ways 530916963 and 530916950), metres along the road's line
BLOCKS = DEC['bloki']

LONG_BLD = [4, 0]   # (luanda.json's bld: OSM way 371901332, building=office, 86 m; and the building at the footbridge's other end, 151 m)


def build_world():
    P = LINE; M = 800
    x0 = math.floor((P[:, 0].min() - M) / 32) * 32; z0 = math.floor((P[:, 1].min() - M) / 32) * 32
    x1 = P[:, 0].max() + M; z1 = P[:, 1].max() + M
    # terrain: the ground model (20 m) resampled to 32 m cells, 1.5 m steps from -1.5 m (the sea's floor is the builder's)
    gd, ad = grid('dem'); c = 32; nx = int(math.ceil((x1 - x0) / c)) + 1; nz = int(math.ceil((z1 - z0) / c)) + 1
    X, Z = np.meshgrid(x0 + np.arange(nx) * c, z0 + np.arange(nz) * c); hv = sample(gd, ad, X, Z, True)
    lo, step = -1.5, 1.5; dem = np.clip(np.round((hv - lo) / step), 0, 255)
    D = dict(x0=x0, z0=z0, nx=nx, nz=nz, cell=c, lo=lo, step=step, base=0, noise=0.25, b64=b64bytes(dem))
    # land cover: 16 m cells, World's classes 0 open, 1 forest, 2 scrub (macchia), 3 settlement; from ESA WorldCover, OSM's land use and the canopy
    g1, a1 = grid('lc'); g2, a2 = grid('lu'); g3, a3 = grid('chm'); c = 16
    lnx = int(math.ceil((x1 - x0) / c)); lnz = int(math.ceil((z1 - z0) / c))
    votes = np.zeros((4, lnz, lnx), np.float32)
    for fz in (-0.25, 0.25):
        for fx in (-0.25, 0.25):
            X, Z = np.meshgrid(x0 + (np.arange(lnx) + 0.5 + fx) * c, z0 + (np.arange(lnz) + 0.5 + fz) * c)
            wc = sample(g1, a1, X, Z, False); lu = sample(g2, a2, X, Z, False); ch = sample(g3, a3, X, Z, False)
            cls = np.zeros(wc.shape, np.int8)
            cls[(wc == 20) | (lu == 8) | ((wc == 30) & (ch > 1))] = 2
            cls[(wc == 10) | (lu == 9) | (ch > 4)] = 1
            cls[((wc == 50) | (lu == 1) | (lu == 2) | (lu == 14)) & (ch <= 6)] = 3
            cls[(wc == 80) | (lu == 13) | (lu == 12)] = 0
            for k in range(4): votes[k] += (cls == k)
    lc = votes.argmax(0).astype(np.uint8)
    LC = dict(x0=x0, z0=z0, nx=lnx, nz=lnz, cell=c, rle=rle_lc(lc))
    # the far land: the surface model (100 m cells, +-12 km), 2 m steps
    gf, af = grid('far'); fh = af.astype(np.float32) / 10.0 - 100.0
    n2 = gf['nx'] // 2; fh = fh[:n2 * 2, :n2 * 2].reshape(n2, 2, n2, 2).max(axis=(1, 3))   # (200 m cells: the hills' tops kept)
    FAR = dict(x0=gf['x0'], z0=gf['z0'], n=n2, cell=gf['cell'] * 2, lo=0, step=2, b64=b64bytes(np.clip(np.round(fh / 2), 0, 255)))
    pl = lambda fl: [round(v, 1) for v in fl]
    KIND_W = {'wall': 0, 'city_wall': 0, 'retaining_wall': 1, 'hedge': 2, 'fence': 3, 'railing': 3, 'handrail': 3, 'guard_rail': 4, 'jersey_barrier': 4}
    nas = opposite()
    data = {
        'dem': D, 'lc': LC, 'far': FAR,
        'bld': [[b[0], b[1], b[2], b[3], round(b[4], 2), b[5], b[6]] for b in J['bld']],
        'walls': [[KIND_W.get(w[0], 3), pl(w[3])] for w in J['walls']],
        'coast': [pl(c_) for c_ in J['coast']],
        'cliffs': [pl(c_) for c_ in J['cliffs']],
        'rail': [[e[1], e[2], pl(e[3])] for e in J['rail'] if e[0] == 'rail'],
        'marks': [[m[0], m[2], m[3], m[4], pl(m[5])] for m in J['landmarks']],
        'trees': [[t[0], t[1], t[2]] for t in J['trees']],
        'bridges': [[round(a_, 1), round(b_, 1)] for a_, b_ in J['bridges']],
        'onRoad': on_road(),
        'cannons': CANNONS,
        'pas': lanes(), 'nas': nas, 'nasK': opposite_ends(nas), 'most': bridge_ends(nas), 'loc': BLOCKS,
        'sem': [r[0] for r in DEC['naCesti'] if r[1] == 'traffic_signals'],
        'park': car_parks(), 'zel': [[k, [round(v, 1) for v in xy]] for k, _, xy in DEC['zelenje']],
        # the user's decision luanda-brv C (23. 12. 2026): trg: the square's outline (OSM place=square, the pedestrian area's outer ring; its lawns are in zel);
        # brv: the footbridge between two buildings [x, z, x, z]; dol: the two buildings it joins, both longer than 70 m [index in bld, outline or 0 (a rectangle)]
        'trg': [xy for _, xy in DEC.get('trgi', [])], 'brv': [xy for _, xy in DEC.get('brvi', [])],
        'dol': [[i, next((pl(o[1]) for o in J['bldOutline'] if o[0] == i), 0)] for i in LONG_BLD],
    }
    src = HEAD + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    path = os.path.join(ROOT, 'js', 'data', 'luanda.js'); open(path, 'w').write(src)
    print('wrote', path, len(src.encode()) // 1024, 'KB; dem', D['nx'], 'x', D['nz'], '; lc', lnx, 'x', lnz, len(LC['rle']), 'chars; classes', np.bincount(lc.ravel(), minlength=4).tolist())
    for k in data: print('  %-7s %6d KB' % (k, len(json.dumps(data[k], ensure_ascii=False, separators=(',', ':')).encode()) // 1024))

if __name__ == '__main__':
    what = sys.argv[1:] or ['track']
    if 'track' in what: build_track()
    if 'world' in what: build_world()
