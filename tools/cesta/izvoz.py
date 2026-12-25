#!/usr/bin/env python3
"""The roads that meet a track, the street lamps and the bus stops beside it from OpenStreetMap, in the game's coordinates: the data
of the package Realizem E for World.cesta.stranske (docs/realizem/paket-e.md, "E1").

  node tools/cesta/crte.js <id> > crte.json
  python3 -I tools/cesta/osm.py crte.json <id> <raw-dir>              (downloads the tiles; they stay outside the repository)
  python3 -I tools/cesta/izvoz.py crte.json <id> <raw-dir> [--vpisi]  (prints the rows and the count of what was dropped and why;
                                                                       --vpisi writes them into js/tracks/<id>.js)
  python3 -I tools/cesta/izvoz.py --obcestje <id> ...                 (drops the roadside's roads from the rows already written)
  python3 -I tools/cesta/izvoz.py crte.json <id> <raw-dir> --b [--vpisi]  (the widths of the track's own side roads, def.sideRoads:
                                                                       printed; --vpisi writes them into their rows, nothing else)

A junction is a node of the map that a way of the track shares with another road: nothing is invented, a track without such nodes gets
no side roads. The map is laid on the game's line in three steps, because the game's line is smoothed and not everywhere to scale: one
similarity fit of the whole track, a rigid fit of the few hundred metres round each junction, then the junction itself is put on the
centre line. The rules for what stays are those of Livorno (tools/livorno/build.py, side_roads): the first 64 m, on along the way that
continues it; no paths, no junction at the start, on a bridge, in a gallery or in a banked corner, no loops and lay-bys, the weaker of
two mouths that would run into each other, a road that comes back to the lap stops short of it. A way of the map that goes on beyond an
open road's ends is the track where a long stretch of it lies on the game's line (its junctions out there are dropped: far, end), an
open road has no junction from 70 m before its finish line on (the gantry, the crowd, the run-off beyond: finish), and
a road the track's own model has already (def.sideRoads, def.junctions: driven on, with walls of its own; def.views: a view point's
lay-by) gets no road for the look beside it (own), nor does a road or a bus stop the track's roadside from OSM draws already
(js/world-<id>-obcestje.js, obcestje: roadside; until the decision e-obcestje of docs/vprasanja.md). A road stops 1 m short of the
first house of the map its strip would touch beyond the track's edge (OSM's building ways, the road at its drawn width; house where
too little is left: the decision e-stranske-sirina 5, 24. 11. 2026). A junction the game cannot draw (the road would climb the game's
hillside) is left out by hand, per track (PROGE, izpusti: hand).

Rows: stranske [m after the start line, side (1 right, -1 left), class (0 a driveway or a track, 1 a street, 2 tertiary, 3 secondary or
a main road), width (m), one-way, end (0 fades into the terrain, 1 joins another of these roads, 2 sinks into a cross slope), [x, z, ...]]; svetilke [x, z];
postaje [m after the start line, side, distance from the centre line, shelter].

Data: (c) OpenStreetMap contributors, ODbL 1.0. Names are never read (osm.parse drops them). Needs numpy and scipy."""
import sys, os, re, json, glob, math
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import osm

SIDE_CLASS = {'service': 0, 'track': 0, 'residential': 1, 'unclassified': 1, 'living_street': 1, 'tertiary': 2, 'tertiary_link': 2,
              'secondary': 3, 'secondary_link': 3, 'primary': 3, 'primary_link': 3, 'trunk': 3, 'trunk_link': 3}
SIDE_W = [3.5, 5.5, 6.25, 7.25]   # the carriageway's real width by class (m), where OSM gives neither a width nor lanes: the middle of the
                                  # ranges of the decision of 23. 11. 2026 (service, track 3-4; residential, unclassified 5-6; tertiary
                                  # 6-6.5; secondary, primary 7-7.5)
LANE_W = 3.25                     # one lane (m), where OSM gives only lanes: the middle of 3.0-3.5 (docs/vprasanja.md, e-stranske-sirina)
# an unpaved road (OSM surface=*): written as class 0, a track or drive drawn without lines or a stop line (gravel where the builder draws
# it so: Kanaba, group 762a, 18. 11. 2026); its width and its place in the order still by its own class
UNPAVED = {'unpaved', 'gravel', 'fine_gravel', 'compacted', 'dirt', 'earth', 'ground', 'grass', 'mud', 'sand', 'pebblestone', 'rock',
           'woodchips', 'shells'}
# per track: the start area without junctions (m after the line, m before it: the wall, the fence and the crowd of the start), how
# close to the game's line a way of the map must lie to be the track itself (the median of its points, m) and from how far before
# an open road's finish line there is no junction (cilj, m); izpusti: junctions left out by hand ([m after the start line, side]), where
# the game's ground beside the road is not the map's and World.cesta.stranske cannot draw the road (its edges never cross the barrier's
# line): the data say only what is drawn (the builder's limit for a mouth was 22 m until 24. 11. 2026 and is 30 m since, decision
# e-stranske-sirina 3: the entries were measured at 22 m; at 30 m Porto Moniz 693 m right, Spa 2519 m left and Sepang 1496 m left came back,
# Seoul's two are measured again after #1019; a house of the map needs no
# entry since, decision 5: a road stops 1 m before the first house its drawn strip would touch, HOUSE_GAP); sirina: a side road's width by hand
# ([m after the start line, m]: an estimate, where the road at the track's scale would not pass a house of the map; Gudauri 2981 m: 10.0 m,
# the track's own width, instead of 11.2 m, card 312 of 23. 12. 2026); predmeti=False: a track
# outside the 15 of the packages gets the side roads only (no street lamps, no bus stops: docs/realizem.md)
PROGE = {'nring': dict(start=(230, 290), trk=12.0, kinds={'raceway'}), 'montreal': dict(kinds={'raceway'}),
         # Spa: the service road at the corner after the long straight (2519 m, left) meets the circuit behind an asphalt run-off wider
         # than the 22 m a strip could run inside the barrier's line until 24. 11. 2026; at 30 m it is drawn (under the run-off, out past the fence)
         'spa': dict(kinds={'raceway'}),
         # Vaoala: the drive on the right at 822 m is mapped only ~30 m out; it ends on open ground (end 2: no straight dark edge)
         'vaoala': dict(potoni=[(822, 1)]),
         # Biķernieki and Buriram: the ways that cross a run-off (a sand trap or a pale asphalt apron the game draws from the edge to
         # the barrier's far line, T.gravL/gravR): the strip would lie on it, 2 mm under its surface (most of them stranske drops anyway:
         # the barrier stands more than 22 m out; 2961 m left, 2481 m and 3755 m right it would draw them); Buriram 1728 m left: a 28 m
         # drive that ends before the barrier's line, which steps out to a run-off there; Biķernieki 218 m left: a drive that would run
         # across the pit lane's exit and through the end of the pit wall (def.pit, def.walls)
         'bikernieki': dict(kinds={'raceway'}, predmeti=False, izpusti=[(218, -1), (537, -1), (1920, -1), (2392, -1), (2935, 1), (2961, -1)]),
         'buriram': dict(kinds={'raceway'}, predmeti=False, izpusti=[(1728, -1), (2246, 1), (2481, 1), (2567, 1), (2648, 1), (2716, 1), (3399, -1), (3656, 1), (3755, 1)]),
         # Furka: a farm track that runs along the road just inside the barrier's line (4346 m, left); Gudauri: a drive that runs 20 m along
         # the road inside it (849 m, right) and a street that meets the road at a shallow angle (3660 m, left): their edges cross the
         # barrier's line more than 22 m on; at 30 m (24. 11. 2026) Furka's is still not drawn, and without the entries the exporter now
         # drops Gudauri's two by itself (the entries stay); Gudauri's way at 3994 m, left, never meets the road; its drive at 884 m,
         # right, would run into the house at 844 m (moved off the game's wider road), and the street at 3493 m, right, runs along a slope
         # that tilts more and more: from ~30 m on the strip, level across, would stand 1.5-4 m over it and end in a wall, so it stops at
         # 44 m and sinks into the ground there (potoni: end 2)
         'furka': dict(predmeti=False, izpusti=[(4346, -1)]), 'balea': dict(izpusti=[(267, 1), (2233, 1)]), 'gudauri': dict(predmeti=False, izpusti=[(849, 1), (3660, -1), (3994, -1)], krajsaj=[(884, 1, 54), (3493, 1, 44)], potoni=[(3493, 1)], sirina=[(2981, 10.0)]),
         # Ella: the road into the town (3742 m, left) turns back on itself 40 m on: its two arms, each drawn wider than it is, would
         # leave a sliver of grass between them
         'ella': dict(predmeti=False, krajsaj=[(3742, -1, 38)]),
         # Trebević: the lane under the old bobsleigh track's double bend (2135 m, right) is the track's own landmark (js/world-trebevic.js),
         # drawn there with the bridge over it
         'trebevic': dict(predmeti=False, izpusti=[(2136, 1)]),
         # Rio do Rastro: a farm track that runs along the road inside the barrier's line (3180 m, left) and a 22 m stub that curls back
         # beside the finish's wide verge (4132 m, right); the roads of the plateau past the finish are drawn too (the gantry's circle is 6 m, the
         # run-off is a kilometre long), and the lamps of the viewpoint's car park, 30-60 m off the line
         'rastro': dict(izpusti=[(3180, -1), (4132, 1)], cilj=-200.0, luci=70.0),
         # Chamarel: the other secondary road forks off to the right at a shallow angle in the left-hand bend (3091 m; 7 m from the centre
         # line after 17 m, 14 m after 50 m): dolgi, its side, a length (m) that reaches past the fence line (def.ustje for
         # the builder), and its first corner that many metres before the junction, that far off the centre line to the other side: on the shared
         # carriageway, for the builder's mouth needs both edges of the road on the asphalt.
         # Most of that way (997469072) is not the track, so the track's nodes do not hold the junction at 3067 m, right: vozli adds it
         'chamarel': dict(vozli=[245875611], dolgi={3091: (1, 100.0, 12.0, 1.7)}),
         # Chapman's Peak: two drives on the mountain's side (1749 m and 3307 m, right), where the game's hillside stands 7 m above the road
         # ten metres behind the barrier's line: a strip that follows the ground would climb a bank no car could
         # (metres after the start line: when a track's start moves, these move with it; 16. 11. 2026: Rio do Rastro -782 m, Chapman's Peak -324 m)
         'chapman': dict(izpusti=[(1749, 1), (3307, 1)]),
         # Medeu: the one-way lanes that turn back along the road in front of the rink (226 m and 232 m, left) and a street that runs
         # along the barrier's line 16 m from the road (4098 m, right): built alone, none gives World.cesta.stranske a mouth
         'medeu': dict(izpusti=[(226, -1), (232, -1), (4098, 1)]),
         # the circuits of group 569c: the map's raceway is the track
         'lombok': dict(kinds={'raceway'}), 'lusail': dict(kinds={'raceway'}),
         # Porto Moniz: three streets of the town that leave the road at a slant and run along it inside the game's 16 m verge (268 m, 665 m
         # and 3128 m, left): their edges cross the barrier's line only beyond the builder's limit (22 m, and still at 30 m), so it cannot
         # open the fence for them; the main road at 693 m right (its real width 9.5 m, 23. 11. 2026) draws at 30 m (24. 11. 2026, #1025)
         'portomoniz': dict(izpusti=[(268, -1), (665, -1), (3128, -1)]),
         # Pembrey and Termas de Río Hondo: circuits (the map's raceway is the track)
         'pembrey': dict(kinds={'raceway'}), 'riohondo': dict(kinds={'raceway'}),
         # Kågeröd and Kildare: circuits, fitted to their own line (raceway) as the Nürburgring
         'kagerod': dict(kinds={'raceway'}, predmeti=False), 'kildare': dict(kinds={'raceway'}, predmeti=False),
         # the tracks from pull requests get the side roads only, no street lamps or bus stops (docs/realizem.md: those are for the 15
         # tracks of main; 16. 11. 2026, group 569b)
         # Izoard 3844 m right (3871 m before the loop at 1.1 km was moved, 23. 12. 2026): a track at its real width (4.8 m with the road scale 1.38, 23. 11. 2026, #1025) whose left edge meets the
         # barrier's line 22.5 m in (the verge is 11.7 m deep), beyond the builder's 22 m of the time; it stays left out at 30 m by the
         # decision of 24. 11. 2026 (e-stranske-sirina 3): Izoard has no side road
         'hakone': dict(predmeti=False), 'izoard': dict(predmeti=False, izpusti=[(3844, 1)]),
         # group 569e (17. 11. 2026): the circuits' own roads are not side roads, the same as the other circuits; Sakhir 1816 m right and
         # 4727 m left: service ways that cross a run-off (a pale asphalt apron to the barrier 32 m out, T.gravL/gravR), as Buriram's.
         # Left out too where World.cesta.stranske finds no opening (an edge of the strip not across the fence line within 22 m, 30 m since
         # 24. 11. 2026): Sakhir 1680 m right leaves at a slant of 30 to 50 degrees back and runs on in the run-off (at 30 m still no opening;
         # Sepang 1496 m left, the same, is drawn at 30 m); Seoul 979 m right runs along the fence, 2398 m left beside a fence that bends
         # out with it (measured again after #1019)
         'sakhir': dict(kinds={'raceway'}, predmeti=False, izpusti=[(1680, 1), (1816, 1), (4727, -1)]),
         'sepang': dict(kinds={'raceway'}, predmeti=False),
         'santoantao': dict(predmeti=False), 'seoul': dict(predmeti=False, izpusti=[(1485, 1), (2899, -1)]),
         # group 569f (17. 11. 2026): circuits from pull requests, fitted to their own line (raceway), side roads only; Silkeborg 1781 m
         # left and Zandvoort 2325 m and 2339 m left: service ways that cross a run-off (the apron to the barrier 26-28 m out, T.gravL), as
         # Sakhir's (the one at 2325 m comes in with the real widths of 23. 11. 2026, #1025)
         'silkeborg': dict(kinds={'raceway'}, predmeti=False, izpusti=[(1781, -1)]), 'sosnova': dict(kinds={'raceway'}, predmeti=False),
         'tuzla': dict(kinds={'raceway'}, predmeti=False), 'zandvoort': dict(kinds={'raceway'}, predmeti=False, izpusti=[(2325, -1), (2339, -1)]),
         # group 756a (17. 11. 2026): roads from pull requests, side roads only
         'cusco': dict(predmeti=False), 'eljem': dict(predmeti=False), 'ghoufi': dict(predmeti=False), 'isalo': dict(predmeti=False),
         'isuna': dict(predmeti=False),
         # group 756b (17. 11. 2026): Portobelo: k by hand, 10 m in the game over 7.25 m (a secondary road, two lanes): 2080 m of the road carry
         # no lanes in OSM, the short pieces at the bridges and the road on to La Guaira lanes=1 with oneway=no (one lane each way), which
         # the median over the ways would take for a road 3.25 m wide (k 2.0, streets of 11 m beside a road of 10 m);
         # the drive at 2491 m left is back: the finish it stood at has moved 1.3 km on
         'luanda': dict(predmeti=False), 'portobelo': dict(k=1.38, predmeti=False),
         # Mombasa 2501 m left: the way across the golf course runs beside the road to its end in the map (OSM way 458295170), not cut at 64 m
         # in the open lawn, where the bend before it (2400 m) shows its end (23. 12. 2026)
         'mombasa': dict(predmeti=False, podaljsaj=[(2501, -1, 260.0)]),
         # group 762a (17. 11. 2026): Aguascalientes (a circuit), Canaries, Kanaba and Koli (open roads): the side roads only; Canaries
         # (24. 11. 2026, cut at the houses, no longer by hand): 3476 m left, a service way that passes an OSM house's corner 1.83 m from its
         # centre line (4.8 m wide with the road scale 1.38), stops 1 m before it (48 m); 2604 m left (a street 7.6 m wide) and 2793 m left
         # would stop at a house 3.6 m and 7.4 m beyond the track's edge, too short to draw (dropped: house)
         'aguascalientes': dict(kinds={'raceway'}, predmeti=False), 'canaries': dict(predmeti=False),   # (the rows of canaries are written by tools/canaries/build.py since 21. 12. 2026: do not write over them)
         'kanaba': dict(predmeti=False),
         'koli': dict(predmeti=False),
         # group 762b (18. 11. 2026): the tracks from pull requests get the side roads only, no street lamps or bus stops (docs/realizem.md:
         # those are for the 15 tracks of main); Quezaltepeque a circuit, fitted to its own line (raceway) as the other circuits. Left out:
         # on Savusavu two streets that leave at a slant (22 and 23 degrees) and run on beside the road about the barrier's line (653 m,
         # left; 810 m, right); on Quezaltepeque two service tracks of the venue that end in the run-off short of the fence (1940 m, left;
         # 2119 m, right)
         # Koror (21. 12. 2026): the start's 150 m cut to 50 m (an open road: two streets of Babeldaob join at 62 m and 107 m, clear of the
         # portal) and the finish's 330 m to 200 m (four more at 3.5-3.7 km); 3369 m left leaves at a slant and World.cesta.stranske finds
         # no opening in the barrier for it
         'koror': dict(start=(50, 200), predmeti=False, izpusti=[(3369, -1)]), 'savusavu': dict(predmeti=False, izpusti=[(653, -1), (810, 1)]),
         'quezaltepeque': dict(kinds={'raceway'}, predmeti=False, izpusti=[(1940, -1), (2119, 1)]),
         'rbring': dict(kinds={'raceway'}, izpusti=[(1254, -1)]), 'hiva': dict(start=(20, 40), predmeti=False),   # (the service roads at the start, ~35, 2922 and 2956 m left, open the white wall: the user's decision, 23. 12. 2026)
         # Ma Pi Leng (a track of main since 22. 11. 2026, not among the 15): the side roads only
         'mapileng': dict(predmeti=False),
         # group N11 (19. 11. 2026): six circuits from pull requests (Proge 3), fitted to their own line (raceway), side roads only. Left
         # out: Pärnu's three service ways (401 m left; 565 m and 2698 m right) cross wide run-offs to a barrier 20-27 m out, where
         # World.cesta.stranske finds no opening (as Sakhir's)
         'mogyorod': dict(kinds={'raceway'}, predmeti=False), 'sindia': dict(kinds={'raceway'}, predmeti=False),
         'yahuarcocha': dict(kinds={'raceway'}, predmeti=False), 'houli': dict(kinds={'raceway'}, predmeti=False),
         'parnu': dict(kinds={'raceway'}, predmeti=False, izpusti=[(401, -1), (565, 1), (2698, 1)]), 'tocancipa': dict(kinds={'raceway'}, predmeti=False),
         # the group "lastne" (Kali Gandaki, Musandam, Lima Limo, Darvaz; from #781): tracks from pull requests, the side roads only. Left out
         # where World.cesta.stranske finds no opening: Kali Gandaki 2680 m left and Darvaz 335 m left fork off at about 17 degrees and run
         # inside the barrier's line (15 to 17 m out, the open verge) for some 45 m, beyond the 22 m a strip may run there
         'kaligandaki': dict(predmeti=False, makadam=True, izpusti=[(2680, -1)]), 'musandam': dict(predmeti=False, makadam=True),
         'limalimo': dict(predmeti=False, makadam=True), 'darvaz': dict(predmeti=False, makadam=True, izpusti=[(335, -1)]),
         # group 538 (from #782): the short tracks of that pull request (js/world-kratke.js) get the side roads only, no street lamps or
         # bus stops (docs/realizem.md: those are for the 15 tracks of main)
         'atitlan': dict(predmeti=False), 'mujib': dict(predmeti=False), 'sanssouci': dict(predmeti=False),   # (Sanssouci: the track comes with #538)
         # group Proge 3 (19. 11. 2026): the other tracks of #788, side roads only; Cromwell a circuit, fitted to its own line (raceway)
         'cromwell': dict(kinds={'raceway'}, predmeti=False),
         # livingstone: the service road at 4256 m left is a loop that comes back to the road at 4318 m (OpenStreetMap: both its nodes on the
         # road): the 64 m of the rule cut it off in the grass, so both its mouths by hand, met on the straight after the loop's far corner
         'livingstone': dict(predmeti=False, zanke={(4256, -1): [
             [4256, -1, 0, 5.4, 0, 1, [-1666.3, 1609.9, -1678.6, 1621.3, -1687.9, 1618.1, -1701.3, 1609.0, -1718.7, 1592.0, -1718.1, 1587.8]],
             [4318, -1, 0, 5.4, 0, 1, [-1715.2, 1570.8, -1716.6, 1577.7, -1718.1, 1587.8]]]}), 'atimpoku': dict(predmeti=False, izpusti=[(2141, 1), (2346, 1), (3278, 1)]),
         'hinboun': dict(predmeti=False),
         # Viñales: the main road (secondary, the national road) goes straight on ~110 m after the line, where the race turns right into the valley
         'vinales': dict(start=(100, 330), predmeti=False)}
PRIVZETO = dict(start=(150, 330), trk=6.0, kinds=osm.ROADS - {'raceway'}, cilj=70.0, luci=30.0)   # luci: how far from the centre line a street lamp still counts (m)
RUN, FAR, OWN = 150.0, 25.0, 30.0   # a way that goes on beyond the game's line is the track with this long a stretch on it (m); a junction
                                    # this far off the line is not on the track; no road for the look this near a mouth of the track's own

def tag_width(t):
    """The carriageway's real width from OSM (m): its width, then its lanes, LANE_W each; None where the map gives neither."""
    try:
        f = float(str(t.get('width', '')).replace(',', '.').split()[0])
        if 2.5 <= f <= 30: return f
    except (ValueError, IndexError): pass
    try:
        n = float(str(t.get('lanes', '')).split(';')[0])
        if n >= 1: return n * LANE_W
    except ValueError: pass
    return None

def side_width(cls, t, k=1.0):
    """A side road's width in the game (m): the real one (OSM width, lanes, the class's) at the scale k of the track's own road."""
    ow = t.get('oneway') == 'yes'; f = tag_width(t)
    if f is None: f = SIDE_W[cls] * (0.8 if ow else 1)
    return round(min(16.0, max(3.0, f * k)), 1), ow

def road_scale(C, cfg, ways, trk, W_):
    """The scale of the track's own road (decision of 23. 11. 2026): its width in the game over its real width in OSM (width, lanes,
    the class's), the median over the ways of the track. A circuit is built at its real width (1); so is an open road the game draws
    within a quarter of the map's width (the estimate's own error): only a road widened for the race (Livorno) widens its side roads."""
    if 'k' in cfg: return float(cfg['k']), None
    real = []
    for w in trk:
        tg = ways[w][1]; hw = tg.get('highway'); f = tag_width(tg)
        if f is None and hw in SIDE_CLASS: f = SIDE_W[SIDE_CLASS[hw]]
        if f is None and hw in ('motorway', 'motorway_link'): f = 2 * 3.75
        if f is not None: real.append(f)
    if not real or 'raceway' in cfg['kinds']: return 1.0, None
    r = float(np.median(real)); k = 2 * float(np.median(W_)) / r
    return (round(min(2.0, k), 2) if k >= 1.25 else 1.0), r

def longest(P, ok):
    """The longest stretch (m) of the polyline P whose points are all ok."""
    best = cur = 0.0
    for i in range(1, len(P)):
        cur = cur + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) if ok[i] and ok[i - 1] else 0.0
        best = max(best, cur)
    return best

def similarity(P, Q, rounds=60, t0=None):
    """The similarity (scale, R, t) of the map's points Q onto the track's centre line P (closest points, trimmed); one that lays less than
    half the line within 3 m starts once more from the coarse shift (osm.coarse: an origin moved by the track's tool) and keeps the better."""
    if t0 is None:
        r = similarity(P, Q, rounds, np.zeros(2)); ok = lambda r: (cKDTree(r[0] * Q @ r[1].T + r[2]).query(P)[0] < 3).mean()
        if ok(r) >= 0.5: return r
        r2 = similarity(P, Q, rounds, osm.coarse(P, Q)); return r2 if ok(r2) > ok(r) else r
    s, R, t = 1.0, np.eye(2), np.asarray(t0, float)
    for k in range(rounds):
        Qk = s * Q @ R.T + t; d, j = cKDTree(Qk).query(P); ok = d < max(4.0, 60.0 * 0.85 ** k)
        if ok.sum() < 20: break
        a, b = Qk[j[ok]], P[ok]; ca, cb = a.mean(0), b.mean(0); A, B = a - ca, b - cb
        U, S, Vt = np.linalg.svd(A.T @ B); D = np.diag([1.0, np.sign(np.linalg.det(Vt.T @ U.T))]); Rk = Vt.T @ D @ U.T
        sk = float((S * np.diag(D)).sum() / (A ** 2).sum()); s, R, t = sk * s, Rk @ R, sk * Rk @ (t - ca) + cb
    return s, R, t

def local(tree, D, Qt, qtree, c):
    """The rigid move (R, t) that lays the map's track points round c on the game's line D: a window wide enough to hold a bend."""
    r = 200.0
    while True:
        idx = qtree.query_ball_point(c, r); S = Qt[idx]
        if len(S) >= 40 and (math.sqrt(max(0.0, float(np.linalg.eigvalsh(np.cov(S.T))[0]))) > 25 or r > 1200): break
        if r > 1200: return np.eye(2), np.zeros(2)
        r *= 1.5
    R, t = np.eye(2), np.zeros(2)
    for k in range(25):
        Sk = S @ R.T + t; d, j = tree.query(Sk); ok = d < max(2.5, 16.0 * 0.8 ** k)
        if ok.sum() < 20: break
        a, b = Sk[ok], D[j[ok]]; ca, cb = a.mean(0), b.mean(0); U, _, Vt = np.linalg.svd((a - ca).T @ (b - cb))
        Dg = np.diag([1.0, np.sign(np.linalg.det(Vt.T @ U.T))]); Rk = Vt.T @ Dg @ U.T; R, t = Rk @ R, Rk @ (t - ca) + cb
    return R, t

JS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js')
HOUSE_GAP = 0.25   # a side road's strip (its drawn width) keeps this clear of a house of the map (m)
RS_D, RS_STOP = 4.0, 25.0   # a side road with half its points or more this near (m) a way of the track's roadside is the roadside's; a bus
                            # stop this near one of the roadside's is the same stop: neither is written again (dropped: roadside)

RS_W = 2.5   # a roadside's way narrower than this (m) is a footway or a path: a side road beside it is not the roadside's
RS_HDR = {'gudauri': 4, 'medeu': 4, 'ella': 3, 'luanda': 3, 'bikernieki': 2, 'pembrey': 2, 'sosnova': 2, 'isuna': 2, 'ujarras': 2,
          'cusco': 1, 'killar': 1, 'zandvoort': 1, 'kagerod': 2}   # the numbers before a roadside way's points in its row (Eljem, Koror,
                                                     # Savusavu: its points a list of their own, last; Rio Hondo's STREETS: points only; Porto
                                                     # Moniz's SIDE are sidewalks along the road: not ways)

def js_array(txt, name):
    """The JS array literal after the first match of the regex name (e.g. r'\\bconst WAYS = '), its comments out, as lists (None: none)."""
    m = re.search(name, txt or '', re.M)
    if not m: return None
    k, d, out = txt.index('[', m.end() - 1), 0, []
    while k < len(txt):
        if txt.startswith('//', k): k = txt.find('\n', k); k = len(txt) if k < 0 else k; continue
        if txt.startswith('/*', k): k = txt.find('*/', k) + 2; continue
        out.append(txt[k]); d += {'[': 1, ']': -1}.get(txt[k], 0); k += 1
        if d == 0: break
    return json.loads(re.sub(r',\s*([\]}])', r'\1', re.sub(r"'([^']*)'", r'"\1"', ''.join(out))))

def roadside(id_):
    """What the track's roadside from OSM on main draws already (js/world-<id>-obcestje.js; Ella's obcestje block and Tianmen's obcestje
    object in js/tracks/<id>.js, never the rows of this tool): its ways a car drives on (RS_W) as polylines [[x, z], ...], and its bus stops
    [x, z]. Until the decision of docs/vprasanja.md (e-obcestje) the roadside keeps them and they get no road for the look beside them."""
    p = os.path.join(JS, 'world-%s-obcestje.js' % id_); t = open(os.path.join(JS, 'tracks', id_ + '.js'), encoding='utf-8').read()
    txt = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
    blk = ''.join(m.group(0) for m in re.finditer(r'// ---- obcestje.*?// ---- konec obcestja', t, re.S))   # Ella
    obj = ''.join(m.group(0) for m in re.finditer(r'^    obcestje: .*$', t, re.M))                          # Tianmen
    rows, wk, h = js_array(txt, r'\bconst WAYS = ') or js_array(blk, r'^\s*ways: ') or [], js_array(txt, r'\bconst WK = '), RS_HDR.get(id_)
    rows = rows + [[r] for r in js_array(txt, r'\bconst STREETS = ') or []]                       # Rio Hondo: [x, z, ...], width not given
    ways = []
    for r in rows:
        if isinstance(r[-1], list): pts, w = r[-1], None                                         # [class, ..., [x, z, ...]]
        else:
            assert h is not None, 'the roadside ways of %s: the numbers before their points? (RS_HDR)' % id_
            pts = r[h:]; w = (r[3] / 10 if h == 4 else r[2] / 10 if id_ == 'ella' else 2 * r[1] if id_ in ('pembrey', 'kagerod') else
                              (min(r[0][1::2]) if isinstance(r[0], list) else r[0]) if id_ == 'luanda' else 2 * wk[r[0]][0] if wk and h == 1 else None)
        if (w is None or w >= RS_W) and len(pts) >= 4: ways.append(np.asarray(pts, float).reshape(-1, 2))
    stops = [js_array(obj, r'\bstop: ') or [], js_array(txt, r'\bconst PLATFORM = ') or []]   # [[x, z], ...] (Tianmen); [x, z] (Gudauri's bus platform)
    stops = stops[0] + ([stops[1]] if stops[1] else []); v = js_array(txt, r'\bconst STOP = ') or []   # STOP = [x, z, ...] (Bikernieki, Sosnova)
    return ways, stops + [v[i:i + 2] for i in range(0, len(v) - 1, 2)]

def rs_tree(ways):
    """The roadside's ways, a point each metre (None: the track has no roadside)."""
    return cKDTree(np.asarray([q for w in ways for q in osm.dense([tuple(r) for r in w], 1.0)])) if ways else None

def on_roadside(tr, P):
    """Whether the side road P ([[x, z], ...], a point each metre or closer) is one of the roadside's ways: half its points or more near one."""
    return tr is not None and float(np.mean(tr.query(np.asarray(P))[0] < RS_D)) >= 0.5

def vpisi(id_, data):
    """The block before the track's centre-line points in js/tracks/<id>.js (an earlier block of this tool is replaced, nothing else)."""
    path = os.path.join(JS, 'tracks', id_ + '.js'); src = open(path, encoding='utf-8').read()
    src = re.sub(r'    // roads for the look only .*?\n(?:    //.*\n)*?(?:    (?:stranske|svetilke|postaje): .*\n)+', '', src)
    lamps = any(v for k, v in data if k != 'stranske')
    blk = ('    // roads for the look only (package Realizem E, World.cesta.stranske; tools/cesta/izvoz.py from OpenStreetMap, ODbL): the roads that\n'
           + ('    // meet the track [m after the start line, side, class, width, one-way, end, [x, z, ...]], street lamps [x, z] and bus stops\n'
              '    // [m after the start line, side, distance from the centre line, shelter]; nobody drives there\n' if lamps else
              '    // meet the track [m after the start line, side, class, width, one-way, end, [x, z, ...]]; nobody drives there\n'))
    blk += ''.join('    %s: %s,\n' % (k, json.dumps(v, separators=(',', ':'))) for k, v in data if v)
    m = ([None] + list(re.finditer(r'^    points: ', src, re.M)))[-1]; assert m, 'no points line in ' + path   # (the last: Hakone's own data block has one too)
    # a track whose points lie in a data block written whole (tools/proga, tools/kratke/build.py): this block goes after its end line
    end = '    // ---- konec podatkov ----\n'; at = src.find(end) + len(end) if end in src else m.start()
    if any(v for k, v in data): src = src[:at] + blk + src[at:]
    open(path, 'w', encoding='utf-8').write(src); print('written: js/tracks/%s.js' % id_)

def obcestje(ids):
    """--obcestje <id> ...: the rows already written, without a new download: a side road or a bus stop of the roadside is dropped."""
    for id_ in ids:
        src = open(os.path.join(JS, 'tracks', id_ + '.js'), encoding='utf-8').read(); ways, stops = roadside(id_); tr = rs_tree(ways)
        data = [(k, json.loads(m.group(1)) if m else []) for k in ('stranske', 'svetilke', 'postaje') for m in [re.search(r'^    %s: (.*),$' % k, src, re.M)]]
        rows = data[0][1]; keep = [r for r in rows if not on_roadside(tr, osm.dense([tuple(r[6][i:i + 2]) for i in range(0, len(r[6]), 2)], 1.0))]
        print('%s: %d of %d side roads stay (dropped: roadside %s); the roadside: %d ways, %d stops' % (id_, len(keep), len(rows),
              ' '.join('%d%s' % (r[0], 'D' if r[1] > 0 else 'L') for r in rows if r not in keep) or '-', len(ways), len(stops)))
        if stops and data[2][1]: print('  %s: bus stops beside the roadside\'s own: check them by hand (rows hold no x, z)' % id_)
        if len(keep) < len(rows): data[0] = ('stranske', keep); vpisi(id_, data)

def widths_b(C, ways, xz, at0, trk, k, write):
    """--b: the side roads of the track's own model (def.sideRoads, driven on: Track._buildStubs) at their real width by the rule of
    the roads for the look (decision B2 of 24. 11. 2026, docs/realizem/paket-e.md): each one the map's way along its metres 12-50 from
    the junction (past the road's edge), its half width side_width's (OSM width, lanes, the class's; at the scale k of the track's
    own road) over 2; a road the map does not show there keeps its width. --vpisi writes the half widths into the rows, nothing else."""
    cand = [(refs, tg) for wid, (refs, tg) in ways.items() if wid not in trk and 'highway' in tg and len(refs) > 1]
    pts, lab = [], []
    for j, (refs, tg) in enumerate(cand):
        P = osm.dense([tuple(xz(r)) for r in refs if r in at0], 1.0); pts += P; lab += [j] * len(P)
    if not pts: print('%s: no side road in the map' % C['id']); return
    tr = cKDTree(np.asarray(pts)); lab = np.asarray(lab); new = {}
    TT, TW, N = cKDTree(np.column_stack([C['px'], C['pz']])), np.asarray(C['w']), C['N']
    def room(P, hn, ho):
        """a road that runs on beside the track (its points 25 m and more along the track from its mouth: a lay-by, a carriageway
        alongside, a hairpin's other leg) keeps the room between the two, 6 m from asphalt to asphalt (the roads for the look's rule of
        leaving the track) or its old width's if less (Chapman's Peak, the road on the left beside the start, 24. 11. 2026): the half width
        it may have and the least distance from the track's edge to its centre line there (None: never beside it)"""
        d, i = TT.query(P); g = np.abs(i - i[0])
        if not C['open']: g = np.minimum(g, N - g)
        far = g * C['ds'] >= 25
        if not far.any(): return hn, None
        c = float((d[far] - TW[i[far]]).min()); return min(hn, max(ho, c - 6)), c
    for n, (m, sd, hw, flat) in enumerate(C['sb']):
        P = np.asarray(osm.dense([tuple(flat[i:i + 2]) for i in range(0, len(flat) - 1, 2)], 1.0)); a = 12 if len(P) > 30 else 6
        d, j = tr.query(P[a:51]); ok = d < 6.0; tag = '%d%s' % (round(m), 'D' if sd > 0 else 'L')
        if ok.sum() < max(4, 0.5 * len(d)): print('  %s: not in the map (%d of %d points within 6 m): keeps %.1f m' % (tag, ok.sum(), len(d), 2 * hw)); continue
        tg = cand[int(np.bincount(lab[j[ok]]).argmax())][1]
        if tg['highway'] not in SIDE_CLASS: print('  %s: the map has a %s there: keeps %.1f m' % (tag, tg['highway'], 2 * hw)); continue
        w, ow = side_width(SIDE_CLASS[tg['highway']], tg, k); hn, c = room(P, w / 2, hw)
        why = '' if hn >= w / 2 else ', beside the track %.1f m from its edge: %.1f m' % (c, 2 * hn)
        print('  %s: %s%s%s%s -> %.1f m (was %.1f m)%s' % (tag, tg['highway'], ' width=' + tg['width'] if 'width' in tg else '',
              ' lanes=' + tg['lanes'] if 'lanes' in tg else '', ' one-way' if ow else '', w, 2 * hw, why))
        new[n] = round(hn, 2)
    if not write or not new: return
    path = os.path.join(JS, 'tracks', C['id'] + '.js'); src = open(path, encoding='utf-8').read()
    if re.search(r'^\s*(test|pending): true', src, re.M): print('%s: frozen (test, pending): not written' % C['id']); return
    i = re.search(r'^\s*sideRoads: \[', src, re.M).end(); rep = []; n = 0
    while True:   # the rows of the array: the field 7 (the half width) of each, by the brackets and the strings
        while src[i] in ' \n\t,': i += 1
        if src[i] == ']': break
        p, dep, q, f0, fs = i, 0, False, i + 1, []
        while True:
            c = src[p]
            if q:
                if c == '\\': p += 1
                elif c == '"': q = False
            elif c == '"': q = True
            elif c in '[{': dep += 1
            elif c in ']}':
                dep -= 1
                if dep == 0: break
            elif c == ',' and dep == 1: fs.append((f0, p)); f0 = p + 1
            p += 1
        if n in new:
            a, b = fs[7]; lead = src[a:b][:len(src[a:b]) - len(src[a:b].lstrip())]
            rep.append((a, b, lead + ('%.2f' % new[n]).rstrip('0').rstrip('.')))
        n += 1; i = p + 1
    assert n == len(C['sb']), 'the rows of def.sideRoads: %d, the export %d' % (n, len(C['sb']))
    for a, b, v in sorted(rep, reverse=True): src = src[:a] + v + src[b:]
    open(path, 'w', encoding='utf-8').write(src); print('written: js/tracks/%s.js (%d half widths)' % (C['id'], len(rep)))

def main():
    if '--obcestje' in sys.argv: return obcestje([a for a in sys.argv[1:] if not a.startswith('--')])
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; write = '--vpisi' in sys.argv
    C = json.load(open(args[0]))[args[1]]; raw = args[2]; cfg = dict(PRIVZETO, **PROGE.get(C['id'], {}))
    g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0))
    G = np.column_stack([C['px'], C['pz']]); N = C['N']; ds = C['ds']; L = N * ds; op = C['open']; W_ = np.asarray(C['w'])
    houses = {}; nodes, tagged, ways = osm.parse(sorted(glob.glob(os.path.join(raw, '*.osm'))), houses)
    ids = list(nodes.keys()); ll = np.asarray([nodes[i] for i in ids]); x, z = geo.to_xz(ll[:, 0], ll[:, 1])
    # the game's centre line, a point each ~0.4 m (the index is the place along it)
    K = 5; Gn = G if op else np.vstack([G, G[:1]])
    D = np.concatenate([Gn[i] + (Gn[i + 1] - Gn[i]) * (np.arange(K) / K)[:, None] for i in range(len(Gn) - 1)]); st = ds / K; nd = len(D)
    tree = cKDTree(D); Tn = (np.roll(D, -3, 0) - np.roll(D, 3, 0)) if not op else np.gradient(D, axis=0); Tn /= np.hypot(Tn[:, 0], Tn[:, 1])[:, None]
    hs = (G[1, 0] - G[0, 0]) * C['n0'][1] - (G[1, 1] - G[0, 1]) * C['n0'][0]; Nr = np.column_stack([-Tn[:, 1], Tn[:, 0]]) * (1 if hs > 0 else -1)   # the right-hand normal
    # step 1: the whole map onto the line
    xz0 = np.column_stack([x, z]); at0 = dict(zip(ids, range(len(ids))))
    Q = np.asarray([p for refs, t in ways.values() if t.get('highway') in cfg['kinds'] and len(refs) > 1 for p in osm.dense([tuple(xz0[at0[r]]) for r in refs if r in at0])])
    s, R, t = similarity(G, Q); XZ = s * xz0 @ R.T + t; xz = lambda r: XZ[at0[r]]
    # the houses of the map within 150 m of the line, their outlines a point each 0.5 m (the cut at the houses)
    hv = [refs for refs in houses.values() if all(r in at0 for r in refs)]
    if hv: hv = [refs for refs, d in zip(hv, tree.query(np.asarray([xz(refs[0]) for refs in hv]))[0]) if d < 150]
    HP = np.asarray([p for refs in hv for p in osm.dense([tuple(xz(r)) for r in refs], 0.5)]) if hv else np.zeros((0, 2)); HT = cKDTree(HP) if len(HP) else None
    # the ways of the track itself, their nodes and points
    trk = set()
    for wid, (refs, tg) in ways.items():
        if tg.get('highway') not in cfg['kinds'] or len(refs) < 2: continue
        P = osm.dense([tuple(xz(r)) for r in refs if r in at0], 2.0); d, _ = tree.query(np.asarray(P))
        if np.median(d) < cfg['trk'] or op and longest(P, d < cfg['trk']) >= RUN: trk.add(wid)   # (an open road goes on beyond the game's line)
    if not trk: print('%s: no way of the map lies within %.0f m of the game\'s line (the fit failed: a new centre line? PROGE trk, kinds)' % (C['id'], cfg['trk'])); return
    kk_, rw = road_scale(C, cfg, ways, trk, W_)
    print('%s: the scale of the side roads %.2f (the track %.1f m in the game%s)' % (C['id'], kk_, 2 * float(np.median(W_)), ', %.1f m in OSM' % rw if rw else ''))
    if '--b' in sys.argv: return widths_b(C, ways, xz, at0, trk, kk_, write)
    RSW, RSS = roadside(C['id']); RST = rs_tree(RSW)
    tn = {r for w in trk for r in ways[w][0]} | set(cfg.get('vozli', []))
    Qt = np.asarray([p for w in trk for p in osm.dense([tuple(xz(r)) for r in ways[w][0] if r in at0])]); qtree = cKDTree(Qt)
    dq, _ = cKDTree(Qt).query(G)
    print('%s: %d ways of the map are the track; the line after the similarity fit (scale %.4f): %s' % (C['id'], len(trk), s, osm.stats(dq)))
    dist = lambda a, b: float(np.hypot(a[0] - b[0], a[1] - b[1]))
    circ = (lambda a, b: abs(a - b)) if op else (lambda a, b: min(abs(a - b), L - abs(a - b)))
    after = lambda sm: (sm - C['start']) % L if not op else sm - C['start']     # m after the start line
    hw_at = lambda sm: float(W_[int(round(sm / ds)) % N])
    def near(p): d, k = tree.query(p); return float(d), float(k * st)
    plen = lambda P: sum(dist(P[i + 1], P[i]) for i in range(len(P) - 1))
    def clip(P, m):   # the first m metres
        out = [P[0]]; acc = 0.0
        for i in range(1, len(P)):
            l = dist(P[i], P[i - 1])
            if acc + l >= m:
                if m - acc > 0.05: out.append(P[i - 1] + (P[i] - P[i - 1]) * ((m - acc) / max(l, 1e-9)))
                return out
            acc += l; out.append(P[i])
        return out
    def walk(P):   # a point each metre of the way: the index is the metres from the junction
        out = [P[0]]; acc = 0.0; nxt = 1.0
        for i in range(1, len(P)):
            l = dist(P[i], P[i - 1])
            while nxt <= acc + l + 1e-9: out.append(P[i - 1] + (P[i] - P[i - 1]) * ((nxt - acc) / max(l, 1e-9))); nxt += 1.0
            acc += l
        return out
    # OSM splits the ways: a short piece goes on along the way that continues it from its last node (never a bridge or a tunnel); a way
    # that ends on another road (a T, its node inside that way) turns onto it, the branch nearest straight on, never back: a side road
    # that goes on in the map does not end in the open field (Quezaltepeque, the decision of 18. 11. 2026)
    plain = lambda tg: tg.get('highway') in SIDE_CLASS and tg.get('bridge', 'no') == 'no' and tg.get('tunnel', 'no') == 'no'
    ends = {}
    for wid, (refs, tg) in ways.items():
        if wid in trk or not plain(tg) or len(refs) < 2: continue
        for k, r in enumerate(refs):
            if k < len(refs) - 1: ends.setdefault(r, []).append(refs[k:])
            if k > 0: ends.setdefault(r, []).append(refs[k::-1])
    def carry(refs):
        refs = list(refs)
        for _ in range(6):
            P = [xz(r) for r in refs]
            if plen(P) >= 64 or refs[-1] in tn: break
            d0 = P[-1] - P[-2]; d0 = d0 / max(1e-9, float(np.hypot(*d0))); best = None
            for q in ends.get(refs[-1], []):
                if q[1] in refs: continue
                d1 = xz(q[1]) - xz(q[0]); c = float(np.dot(d0, d1)) / max(1e-9, float(np.hypot(*d1)))
                if c > -0.3 and (best is None or c > best[0]): best = (c, q)
            if best is None: break
            refs += best[1][1:]
        return refs
    # the places without junctions: the bridges of the track's data and the banked corners
    br = [near(np.asarray(p))[1] for p in C.get('mostovi', [])]; bank = [(a * ds, b * ds) for a, b in C.get('bank', [])]
    cand = []; why = {}; resid = []
    def drop(k): why[k] = why.get(k, 0) + 1
    for wid, (refs, tg) in ways.items():
        if wid in trk or len(refs) < 2: continue
        for k, r0 in enumerate(refs):
            if r0 not in tn: continue
            for br_ in ([refs[k::-1]] if k else []) + ([refs[k:]] if k < len(refs) - 1 else []):
                if len(br_) < 2 or br_[1] in tn and len(br_) == 2: continue
                hw = tg.get('highway')
                if hw == 'raceway': drop('raceway'); continue                       # another circuit or its pit lane: no public road
                if hw not in SIDE_CLASS: drop('path'); continue
                if not plain(tg): drop('bridge'); continue
                # steps 2 and 3: the surroundings of the junction onto the game's line, the junction onto the line itself
                P0 = np.asarray([xz(r) for r in carry(br_)]); Rl, tl = local(tree, D, Qt, qtree, P0[0]); P1 = P0 @ Rl.T + tl
                d, kk = tree.query(P1[0])
                if d > FAR: drop('far'); continue                                        # on the way's continuation beyond the game's line
                sh = D[kk] - P1[0]; resid.append(float(d)); d0, s0 = near((P1 + sh)[0]); hw0 = hw_at(s0); sa = after(s0)
                q0 = P1[min(len(P1) - 1, 1)] - P1[0]; o0 = 1 if float(Nr[kk] @ q0) > 0 else -1
                dolg = next((v for m, v in cfg.get('dolgi', {}).items() if abs(sa - m) < 4), None)   # (a fork at a shallow angle: by hand, PROGE)
                P = clip([p for p in P1 + sh], dolg[1] if dolg else next((m1 for m, sd, m1 in cfg.get('podaljsaj', []) if sd == o0 and abs(sa - m) < 4), 64.0))   # (longer by hand: PROGE)
                if op and (s0 < 40 or s0 > L - 40): drop('end'); continue                # the road's own continuation beyond the game's line
                if sa < cfg['start'][0] or sa > L - cfg['start'][1]: drop('start'); continue   # the start: the wall, the fence and the crowd
                if op and C.get('cilj') and (abs(sa - C['cilj']) < 8 or sa > C['cilj'] - cfg['cilj']): drop('finish'); continue   # an open road's finish: the gantry, the crowd, the run-off
                if any(circ(s0, b) < 24 for b in br) or any(a - 24 < sa < b + 24 for a, b in C.get('brez', [])): drop('bridge'); continue   # no junction on or under a bridge, nor in a gallery
                if any(a - 30 <= s0 <= b + 30 for a, b in bank): drop('bank'); continue  # nor in a banked corner
                cls = SIDE_CLASS[hw]; w, ow = side_width(cls, tg, kk_)
                w = next((w1 for m, w1 in cfg.get('sirina', []) if abs(sa - m) < 4), w)   # the width by hand (PROGE): an estimate, where the scaled road would not pass a house of the map
                Wk = walk(P); N_ = [near(p) for p in Wk]; left = False; ret = None
                for k2, (d, sm) in enumerate(N_):   # away from the lap (its own width clear of the edge), then back at it
                    if not left: left = d > hw0 + 6 + w / 2
                    elif d < hw_at(sm) + 3 + w / 2: ret = (k2, sm); break
                if ret and circ(ret[1], s0) < 200: drop('loop'); continue                 # a ring, a lay-by, a carriageway alongside
                cut = len(Wk) if ret is None else max(0, ret[0] - 8)                      # a road to another part of the lap stops short of it
                pk = False                                                                # the game's own car parks (def.pulls of World.gore, the pad at most 22 m round,
                for px_, pz_, pr_ in C.get('pulls', []):                                  # its parked cars within ~11 m of it): the road stops at the pad's edge (Koli ~1573 m)
                    rr = max(6.0, min(pr_, 22.0)) + 1.0; hk = next((k2 for k2 in range(cut) if math.hypot(Wk[k2][0] - px_, Wk[k2][1] - pz_) < rr), None)
                    if hk is not None and hk < cut: cut = hk; pk = True
                hs = False                                                                # the houses of the map: beyond the track's edge the strip (its drawn
                k1 = next((k2 for k2, (d, sm) in enumerate(N_[:cut]) if d > hw0), cut)    # width) stops 1 m short of the first it would touch (Canaries 3476 m)
                if HT is not None and k1 < cut:
                    dh, _ = HT.query((np.asarray(Wk[k1:cut]) - sh - tl) @ Rl, distance_upper_bound=w / 2 + HOUSE_GAP); hk = np.flatnonzero(np.isfinite(dh))
                    if len(hk): cut = max(0, k1 + int(hk[0]) - 1); hs = True
                if cut - 1 < 14 or max(d for d, sm in N_[:cut]) < hw0 + 10: drop('house' if hs else 'own' if pk else 'link' if ret else 'short'); continue   # never really leaves the roadside
                k0 = int(round(s0 / st)) % nd; o = 0.0
                for k2 in (12, 20, 30, cut - 1):
                    q = Wk[min(cut - 1, k2)] - D[k0]; o = float(Nr[k0] @ q)
                    if abs(o) > hw0 + 1: break
                if dolg: o = dolg[0]
                if any(sd == (1 if o > 0 else -1) and circ(sa, m if op else m % L) < OWN for m, sd in C.get('ima', [])): drop('own'); continue   # the track's own side road is there
                if any(sd == (1 if o > 0 else -1) and abs(sa - m) < 4 for m, sd in cfg.get('izpusti', [])): drop('hand'); continue   # left out by hand (PROGE)
                if on_roadside(RST, Wk[:cut]): drop('roadside'); continue                # the track's roadside (obcestje) draws it already
                kr = [m1 for m, sd, m1 in cfg.get('krajsaj', []) if sd == (1 if o > 0 else -1) and abs(sa - m) < 4]
                if kr: cut = min(cut, kr[0] + 1)                                          # cut short by hand (PROGE)
                sk = any(sd == (1 if o > 0 else -1) and abs(sa - m) < 4 for m, sd in cfg.get('potoni', []))   # its end sinks into a cross slope (PROGE)
                tk = Tn[k0]; q = Wk[min(cut - 1, 12)] - Wk[0]; sn = abs(float(tk[0] * q[1] - tk[1] * q[0])) / max(1e-9, float(np.hypot(q[0], q[1])))
                cand.append(dict(s=s0, sa=sa, side=1 if o > 0 else -1, cls=cls, razred=0 if tg.get('surface') in UNPAVED else cls, w=w, ow=int(ow), P=P, W=Wk, dolg=dolg, N=N_, hw0=hw0, cut=cut, end=2 if sk else 0, hs=hs, mouth=w / max(0.45, sn),
                                 tags=' '.join('%s=%s' % (a, tg[a]) for a in ('highway', 'service', 'access', 'surface') if a in tg)))
    # the higher class first, then the longer road: two mouths on the same side that would run into each other leave one; a road that runs
    # into another of these roads ends there (end 1), and so does the other one where it is met at its tip
    cand.sort(key=lambda e: (-e['cls'], -e['cut'])); out = []
    for e in cand:
        if any(f['side'] == e['side'] and circ(e['s'], f['s']) < (e['mouth'] + f['mouth']) / 2 + 7 for f in out): drop('pair'); continue
        hit = None
        if out:
            A = [(f, k) for f in out for k in range(8, f['cut'])]; tr = cKDTree(np.array([f['W'][k] for f, k in A]))
            for k in range(8, e['cut']):
                p = e['W'][k]; d, j = tr.query(p); f, kf = A[j]
                if d > f['w'] / 2 + 1.5: continue
                tt = f['W'][min(kf + 1, len(f['W']) - 1)] - f['W'][kf - 1]; tt = tt / max(1e-9, float(np.hypot(tt[0], tt[1]))); q = p - f['W'][kf]
                u = float(tt[0] * q[0] + tt[1] * q[1]); v = float(-tt[1] * q[0] + tt[0] * q[1])
                if abs(v) < f['w'] / 2 - 0.3 and (kf < f['cut'] - 1 or u <= 0.5): hit = (k, f, kf); break   # its centre on the other road
        if hit:
            k, f, kf = hit
            if k < 14 or max(d for d, sm in e['N'][:k + 1]) < e['hw0'] + 10: drop('meet'); continue   # too short to that point
            e['cut'] = k + 1; e['end'] = 1
            if kf >= f['cut'] - 6: f['cut'] = min(f['cut'], kf + int(math.ceil(e['w'] / 2)) + 1); f['end'] = 1
        out.append(e)
    out.sort(key=lambda e: e['sa']); rows = []
    for e in out:
        Pc = clip(e['P'], float(e['cut'] - 1)); keep = [Pc[0]]   # the corners that matter (0.8 m apart), the end always
        for i in range(1, len(Pc)):
            if dist(Pc[i], keep[-1]) >= 0.8 or i == len(Pc) - 1: keep.append(Pc[i])
        if e['dolg']:
            sd, _, back, off = e['dolg']; j = int(round((e['s'] - back) / st)); keep = [D[j] - Nr[j] * sd * off] + keep[1:]; e['sa'] -= back
        rows.append([int(round(e['sa'])), e['side'], e['razred'], e['w'], e['ow'], e['end'], [round(float(v), 1) for p in keep for v in p]])
        print('  %6d m  %s  class %d  %.1f m  %2d m%s  %s' % (e['sa'], 'right' if e['side'] > 0 else 'left ', e['razred'], e['w'], e['cut'] - 1, (' joins' if e['end'] == 1 else ' sinks' if e['end'] else '') + (' at a house' if e['hs'] else ''), e['tags']))
    for (m, sd), zr in cfg.get('zanke', {}).items():   # a short loop with both its mouths, by hand (PROGE)
        rows = [q for q in rows if not (q[1] == sd and any(abs(q[0] - z[0]) < 4 for z in zr))] + zr
    rows.sort(key=lambda q: q[0])
    # street lamps and bus stops within 30 m of the centre line, each laid on the game's line as the junctions are
    lamps, stops = [], []
    for i, tg in tagged.items():
        if tg.get('highway') not in ('street_lamp', 'bus_stop'): continue
        p = xz(i); d, _ = tree.query(p)
        far = cfg['luci'] if tg['highway'] == 'street_lamp' else 30.0
        if d > far + 15: continue
        Rl, tl = local(tree, D, Qt, qtree, p); p = Rl @ p + tl; d, kk = tree.query(p)
        if d > far: continue
        if tg['highway'] == 'street_lamp': lamps.append([round(float(p[0]), 1), round(float(p[1]), 1)])
        elif any(math.hypot(p[0] - a, p[1] - b) < RS_STOP for a, b in RSS): drop('roadside stop')   # the roadside's own
        else: stops.append([int(round(after(kk * st))), 1 if float(Nr[kk] @ (p - D[kk])) > 0 else -1, round(float(d), 1), 1 if tg.get('shelter') == 'yes' else 0])
    lamps.sort(); stops.sort()
    if not cfg.get('predmeti', True): lamps, stops = [], []
    print('%s: %d side roads (dropped: %s); the junctions lay %.1f m (median), %.1f m (most) off the line before the last step; %d lamps, %d stops'
          % (C['id'], len(rows), ', '.join('%s %d' % kv for kv in sorted(why.items())) or 'none', np.median(resid) if resid else 0, max(resid) if resid else 0, len(lamps), len(stops)))
    data = [('stranske', rows), ('svetilke', lamps), ('postaje', stops)]
    # what the builder of a track may draw by hand-written rows (def.izogibalisca, def.vrata): the map's passing places and gates
    for i, tg in tagged.items():
        if tg.get('highway') != 'passing_place' and tg.get('barrier') not in ('gate', 'lift_gate', 'swing_gate'): continue
        p = xz(i); d, _ = tree.query(p)
        if d > 75: continue
        Rl, tl = local(tree, D, Qt, qtree, p); p = Rl @ p + tl; d, kk = tree.query(p)
        if d <= 60: print('  %6d m  %s  %s  %.1f m off  [%.1f, %.1f]' % (after(kk * st), 'right' if float(Nr[kk] @ (p - D[kk])) > 0 else 'left ', tg.get('barrier') or 'passing place', d, p[0], p[1]))
    if not write:
        for k, v in data: print(k + ': ' + json.dumps(v, separators=(',', ':')))
        return
    vpisi(C['id'], data)

if __name__ == '__main__': main()
