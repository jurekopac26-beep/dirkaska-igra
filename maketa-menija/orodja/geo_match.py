# Mockup only: where each real track lies on the Earth. The game's worlds are flat (x east, z south, metres from an origin) with the
# road's real heights, so the place and turn that make the real land's heights along the road (geo_lib.DEM) follow the game's own
# heights best are the world's place. A coarse search round a first guess (from the circuit's published coordinates), then a fine one.
# Usage: python3 geo_match.py [vrsic,spa]  -> raw/geo/match.json (lat0, lon0, rot, the height offset, the fit)
import json, math, os, sys
import numpy as np
from geo_lib import DEM, Geo, RAW, track, radii

# first guesses: the origin of each world (lat, lon) and how far round it to look (m)
GUESS = {
    'vrsic': (46.4865, 13.7880, 1500),      # the junction in Kranjska Gora (the pass: 46.4356, 13.7444)
    'monaco': (43.7372, 7.4212, 700),       # Sainte-Devote
    'rbring': (47.2197, 14.7647, 1500),     # the start / finish line
    'suzuka': (34.8431, 136.5406, 1500),
    'spa': (50.4372, 5.9714, 1500),
    'nring': (50.3397, 6.9496, 2000),       # T13
    'medvode': (46.1405, 14.4140, 1500),    # the football ground on Medvoška cesta
    'baldy': (34.2370, -117.6585, 1500),    # Mount Baldy village, by Glendora Ridge Road
    'beartooth': (45.0050, -109.4050, 2500),    # below the Rock Creek Vista
    'bigsur': (36.3880, -121.9050, 1500),   # north of the Rocky Creek Bridge
    'maunakea': (19.7950, -155.4620, 2000), # the end of the gravel above the visitor station
    'moki': (37.2700, -109.9300, 2000),     # by the Valley of the Gods Road
    'monterey': (36.58646, -121.75664, 400),   # the start / finish (OpenStreetMap)
    'mulholland': (34.1080, -118.7830, 2000),  # Cornell, by Cornell School Road
    'palomar': (33.2947, -116.8934, 1000),     # South Grade Road, 0.70 km above State Route 76 (OpenStreetMap)
    'riverside': (33.9367, -117.2726, 1500),   # the old circuit east of the town
    'uncompahgre': (38.0160, -107.6720, 1500), # above Ouray
    'iroha': (36.7345, 139.5310, 1500),        # the second Irohazaka, its lower curves (OpenStreetMap: national road 120 up from Umagaeshi)
    'greatalpine': (-37.5517, 147.8764, 400),  # where the road leaves the Tambo (its shape on the roads of OpenStreetMap)
    'hotham': (-37.0029, 147.0940, 400),       # below Mount Little Blowhard (its shape on the roads of OpenStreetMap)
    'caracoles': (-32.8630, -70.1580, 2500),   # by the Juncalillo river below the curves (from Portillo back along the road)
    'rastro': (-28.3930, -49.5390, 2500),      # below the hairpins (from the viewpoint at the top back along the road)
    'katu': (50.9100, 88.2200, 3000),          # the edge of the Ulagan plateau above the Chulyshman
    'tianmen': (29.0570, 110.4800, 2500),      # bend 54 (from the square below the cave back along the road)
    # (the worlds whose origin is known: the start line of the track's own data, tools/proga/proge.json, the track's header, tools/livorno/livorno.json;
    # the search only checks it: `moved` stays within the heights' own cells)
    'balea': (45.6107785, 24.6144425, 150),
    'bathurst': (-33.43930, 149.55846, 150),
    'livorno': (43.51202, 10.3188882, 150),
    'furka': (46.5704, 8.3962, 300),        # the start above Gletsch by the Muttbach (docs/proge/furka.md)
    'gudauri': (42.4594, 44.4849, 300),     # the start at the lower edge of Gudauri (docs/proge/gudauri.md)
    'koror': (7.363799, 134.508178, 300),   # the start on Babeldaob before the Koror-Babeldaob Bridge (tools/koror/koror.json moved by the shift that lays its line on the game's)
    'kotor': (42.40309, 18.77908, 400),      # the lower serpentines above the bay (tools/kotor/config.json)
    'llogara': (40.230637, 19.574991, 300),   # the start line in the pine forest (tools/llogara/obala.py, ORIGIN)
    'lombok': (-8.8957935, 116.3032175, 300),   # the start / finish (tools/lombok/lombok.json)
    'luanda': (-8.8266423, 13.2148354, 300),    # the road by Samba Bay, 120 m before the start (tools/luanda/luanda.json)
    'lusail': (25.4890496, 51.4497373, 300),    # the start / finish (tools/lusail/lusail.json)
    'mapileng': (23.252294, 105.3888758, 300),  # the QL4C up from Đồng Văn (tools/mapileng/mapileng.json)
    'ghoufi': (35.0566, 6.1627, 300),       # the start on the canyon's rim road (tools/predogled/proge.json, sec); its place held by HOLD
    'izoard': (44.8395148, 6.7234205, 300),   # group 3 of the menu's maps, 27. 11.: the start of tools/proga/proge.json
    # (series 2 of kamera 2, 8. 12.: the origin known, lat0 / lon0 of tools/<id>/<id>.json; Cusco the first point of tools/cusco/config.json)
    'aguascalientes': (21.7217705, -102.3285706, 300),
    'batangas': (13.8201795, 121.2773059, 300),
    'bikernieki': (56.9652094, 24.2288049, 300),
    'buriram': (14.9575086, 103.0868559, 300),
    'canaries': (13.9059485, -61.0656915, 300),
    'cusco': (-13.513035, -71.9793272, 300),
    'eljem': (35.2900942, 10.7008579, 300),
    'ella': (6.8527568, 81.059195, 400),
    # (series 2 of kamera 1, croatiadata 8. 12.: the origin of each game frame, x east, z south: lat0 / lon0 of tools/<id>/<id>.json, shifted
    # where the game's origin is the finish line (Río Hondo, Sakhir) or the start line (Santo Antão) and not the tool's first point; Ujarrás
    # the izhodišče of js/tracks/ujarras.js (tools/proga-uvoz.mjs); Sa Calobra the start of tools/proga/proge.json)
    'riohondo': (-27.5112241, -64.9184831, 150), 'sakhir': (26.0319536, 50.5104695, 150), 'sepang': (2.7607601, 101.7383513, 150),
    'sosnova': (50.6586349, 14.5396599, 150), 'seoul': (37.5492814, 126.9988285, 150), 'sacalobra': (39.83166, 2.81636, 150),
    'santoantao': (17.1488609, -25.0850683, 150), 'savusavu': (-16.798366, 179.3391367, 150), 'ujarras': (9.834159, -83.831094, 150),
    'vaoala': (-13.8788811, -171.7664507, 150),
    'kanaba': (-1.2561077, 29.8021448, 300),
    'koli': (63.116401, 29.784939, 300),       # the origin in js/tracks/<id>.js (tools/proga-uvoz.mjs)
    'isuna': (27.331833, 89.518573, 300),
    # (croatiadata, kamere serija 1, 8. 12.: lat0 / lon0 of tools/<id>/<id>.json; Porto Moniz the first point of tools/portomoniz/config.json)
    'mombasa': (-4.0618471, 39.6680345, 300),
    'ngorongoro': (-3.1558308, 35.4743942, 300),
    'pembrey': (51.7058825, -4.3238681, 300),
    'portobelo': (9.5471944, -79.6718176, 300),
    'portomoniz': (32.85846, -17.17879, 300),
    'quezaltepeque': (13.8095457, -89.3328803, 300),
    # (croatiadata, kamere serija 3, 9. 12.: lat0 / lon0 of tools/<id>/<id>.json; Killar and Krásna Hôrka have no such file: the village and the castle, fitted by heights)
    'chamarel': (-20.4180694, 57.3743498, 300), 'envalira': (42.539048, 1.720978, 300), 'hiva': (41.3776622, 60.3562594, 300),
    'isalo': (-22.6205622, 45.3554222, 300), 'kagerod': (55.9867428, 13.1148394, 300), 'kildare': (53.2570015, -6.7450997, 300),
    'killar': (33.0690, 76.4130, 3000), 'krasnahorka': (48.6790, 20.5370, 3000),
    # (croatiadata, kamere serija 3b, 9. 12.: Medeu and Tapini from MENU.globe.places, no tools json: held by the heights)
    'silkeborg': (56.1762872, 9.6604569, 300), 'tatev': (39.3948874, 46.2673639, 300), 'trebevic': (43.850071, 18.4454987, 300),
    'tuzla': (40.95222, 29.4063884, 300), 'zandvoort': (52.3889948, 4.5408762, 300),
    'medeu': (43.16007, 77.05761, 1000), 'tapini': (-8.424726, 146.957596, 1000),
    # (the last tracks without camera 2, 30. 12.: the origins of the tracks' own files, js/tracks/<id>.js; held by HOLD)
    'zurich': (47.3651559, 8.5456816, 30),
    'london': (51.503316, -0.1262213, 30),
    'sipka': (42.7702918, 25.3106721, 30),
    'rio': (-22.97503, -43.39523, 30),
    'dades': (31.5234001, -5.9274232, 30),
    'hafit': (24.103145, 55.7585139, 30),
    'kudowa': (50.4653028, 16.3469307, 30),
    'sogeri': (-9.4169265, 147.3683503, 30),
    'hakone': (35.2336134, 139.1046511, 30),   # the start line, the origin of the game's frame (docs/proga-hakone.md, »Okvir igre«); held by HOLD
}
# a place held after the fit: on Ghoufi's almost flat road the heights alone put it 18 m off the game's own frame, which lies on OSM's line
# (js/tracks/ghoufi.js, tools/proga-uvoz.mjs; no turn); the height offset stays the fit's
HOLD = {'ghoufi': {'lat0': 35.056613, 'lon0': 6.162668, 'rot': 0.0},
        'koli': {'lat0': 63.116401, 'lon0': 29.784939, 'rot': 0.0},   # (the longer Koli: its origin in js/tracks/koli.js, x east, z south)
        'hakone': {'lat0': 35.2336134, 'lon0': 139.1046511, 'rot': 0.0},   # Hakone's frame known exactly: x east, z south from the start line
        # (series 2, 8. 12.: the game's line is the line of tools/<id>/<id>.json, x east, z south: its lat0 / lon0; Buriram's and Ella's moved
        # by the shift that lays the game's line on it, 265 m and 186 m, no turn; on the flat ground the heights alone cannot place them)
        'aguascalientes': {'lat0': 21.7217705, 'lon0': -102.3285706, 'rot': 0.0}, 'batangas': {'lat0': 13.8201795, 'lon0': 121.2773059, 'rot': 0.0},
        'bikernieki': {'lat0': 56.9652094, 'lon0': 24.2288049, 'rot': 0.0}, 'buriram': {'lat0': 14.9585253, 'lon0': 103.0846388, 'rot': 0.0},
        'canaries': {'lat0': 13.9059485, 'lon0': -61.0656915, 'rot': 0.0}, 'eljem': {'lat0': 35.2900942, 'lon0': 10.7008579, 'rot': 0.0},
        'ella': {'lat0': 6.8544098, 'lon0': 81.0595108, 'rot': 0.0},
        # (Cusco's game line laid on the route of tools/cusco/config.json, 1.27 km of its 2.25 km: 2 m off, turned 0.5°, here not turned)
        'koror': {'lat0': 7.363799, 'lon0': 134.508178, 'rot': 0.0},   # (the game's line on the line of tools/koror/koror.json, 1-3 m off, no turn)
        'cusco': {'lat0': -13.5107232, 'lon0': -71.9822883, 'rot': 0.0},
        # (series 2 of kamera 1, 8. 12.: the game frames known (their GUESS): the game's line on the line of tools/<id>/<id>.json 0.05-0.4 m
        # off, no turn; Sa Calobra's start 0.3 m from Overture's roads (geo_roads.py), Ujarrás's line the same as def.points)
        **{t: {'lat0': GUESS[t][0], 'lon0': GUESS[t][1], 'rot': 0.0} for t in ('chamarel', 'envalira', 'hiva', 'isalo', 'kagerod', 'kildare', 'riohondo', 'sakhir', 'sepang', 'sosnova', 'seoul', 'sacalobra',
                                                                                'santoantao', 'savusavu', 'ujarras', 'vaoala',
                                                                                'silkeborg', 'tatev', 'trebevic', 'tuzla', 'zandvoort',
                                                                                'zurich', 'london', 'sipka', 'rio', 'dades', 'hafit', 'kudowa', 'sogeri')},
        # (croatiadata, kamere serija 1, 8. 12.: the same; Lombok, Mã Pí Lèng, Ngorongoro and Quezaltepeque moved by the shift that lays the game's
        # line on the line of tools/<id>/<id>.json (150, 220, 190 and 260 m, 0.2 m off, no turn); Porto Moniz has no such file: laid on the route
        # of tools/portomoniz/config.json, 10 m off)
        'lombok': {'lat0': -8.8954160, 'lon0': 116.3045765, 'rot': 0.0}, 'luanda': {'lat0': -8.8266423, 'lon0': 13.2148354, 'rot': 0.0},
        'lusail': {'lat0': 25.4890496, 'lon0': 51.4497373, 'rot': 0.0}, 'mapileng': {'lat0': 23.2503916, 'lon0': 105.3895004, 'rot': 0.0},
        'mombasa': {'lat0': -4.0618471, 'lon0': 39.6680345, 'rot': 0.0}, 'ngorongoro': {'lat0': -3.1549614, 'lon0': 35.4758717, 'rot': 0.0},
        'pembrey': {'lat0': 51.7058825, 'lon0': -4.3238681, 'rot': 0.0}, 'portobelo': {'lat0': 9.5471944, 'lon0': -79.6718176, 'rot': 0.0},
        'portomoniz': {'lat0': 32.8586653, 'lon0': -17.1784455, 'rot': 0.0}, 'quezaltepeque': {'lat0': 13.8106763, 'lon0': -89.3307707, 'rot': 0.0}}
SKIP = {'monaco': [(0.52, 0.65)]}   # parts of the lap whose road is not on the land (the tunnel)

def fit(T, g0, R, z=13, coarse=30, rots=np.arange(-3, 3.01, 0.5)):
    P = np.array(T['pts'], dtype=np.float64); x, zz, y = P[:, 0], P[:, 1], P[:, 2]
    keep = np.ones(len(P), bool); n = len(P)
    for a, b in SKIP.get(T['id'], []): keep[int(a * n):int(b * n)] = False
    x, zz, y = x[keep], zz[keep], y[keep]
    ext = max(np.abs(x).max(), np.abs(zz).max()) + R + 400
    M, N = radii(g0[0]); dlat = math.degrees(ext / M); dlon = math.degrees(ext / (N * math.cos(math.radians(g0[0]))))
    dem = DEM(g0[0] - dlat, g0[1] - dlon, g0[0] + dlat, g0[1] + dlon, z)
    def score(lat0, lon0, rot):
        G = Geo(lat0, lon0, rot); la, lo = G.to_ll(x, zz); h = dem.sample(la, lo); d = h - y; c = np.median(d)
        return np.mean(np.abs(d - c)), c
    best = (1e9, 0, 0, 0, 0)
    for rot in rots:
        for dx in np.arange(-R, R + 0.1, coarse):
            for dz in np.arange(-R, R + 0.1, coarse):
                lat0 = g0[0] - math.degrees(dz / M); lon0 = g0[1] + math.degrees(dx / (N * math.cos(math.radians(g0[0]))))
                s, c = score(lat0, lon0, rot)
                if s < best[0]: best = (s, lat0, lon0, rot, c)
    # fine: 5 m and 0.1 degree round the best, then 1 m and 0.02
    for step, rstep, span in ((5, 0.1, 3), (1, 0.02, 3)):
        s0, la0, lo0, r0, c0 = best
        for rot in np.arange(r0 - span * rstep * 3, r0 + span * rstep * 3 + 1e-9, rstep):
            for dx in np.arange(-span * step * 6, span * step * 6 + 0.1, step):
                for dz in np.arange(-span * step * 6, span * step * 6 + 0.1, step):
                    lat0 = la0 - math.degrees(dz / M); lon0 = lo0 + math.degrees(dx / (N * math.cos(math.radians(la0))))
                    s, c = score(lat0, lon0, rot)
                    if s < best[0]: best = (s, lat0, lon0, rot, c)
    s, lat0, lon0, rot, c = best
    G = Geo(lat0, lon0, rot); la, lo = G.to_ll(x, zz); d = dem.sample(la, lo) - y - c
    # how sharp the fit is: the score 100 m away in each direction
    return { 'lat0': round(lat0, 6), 'lon0': round(lon0, 6), 'rot': round(rot, 2), 'offset': round(float(c), 1), 'mad': round(float(s), 2),
             'p90': round(float(np.percentile(np.abs(d), 90)), 1), 'range': round(float(y.max() - y.min()), 1),
             'moved': round(math.hypot((lat0 - g0[0]) * M * math.pi / 180, (lon0 - g0[1]) * N * math.cos(math.radians(g0[0])) * math.pi / 180), 1),
             'away100': round(float(np.mean([score(lat0 + a * 100 / M * 180 / math.pi, lon0 + b * 100 / (N * math.cos(math.radians(lat0))) * 180 / math.pi, rot)[0] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))])), 2) }

out_p = os.path.join(RAW, 'match.json')
out = json.load(open(out_p)) if os.path.exists(out_p) else {}
ids = sys.argv[1].split(',') if len(sys.argv) > 1 else list(GUESS)
for tid in ids:
    T = track(tid); g = GUESS[tid]
    r = fit(T, g[:2], g[2]); r.update(HOLD.get(tid, {}))
    out[tid] = r; print(tid, json.dumps(r), flush=True)
    json.dump(out, open(out_p, 'w'), indent=1)
