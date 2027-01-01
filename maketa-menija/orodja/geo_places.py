# Mockup only: every track on the Earth -> raw/geo/places.json.
# real: the game's world at real scale, placed by geo_match.py / geo_monaco.py (its origin, turn and height offset: real height = game
# height + offset); scaled: a shortened copy of a real road (its start at the real start, turned towards the real finish, the finish pin
# on the real finish); invented: a made-up track, placed at a chosen real spot (for the journey on the globe only).
import sys, json, math, os
import numpy as np
from geo_lib import RAW, DEM, Geo, track, radii, haversine

M = json.load(open(os.path.join(RAW, 'match.json')))
CFG = {
    'vrsic': dict(kind='real', start='Kranjska Gora', finish='Vršič pass', country='Slovenia', region='Julian Alps', l1='alps'),
    'monaco': dict(kind='real', start='Monaco', country='Monaco', region='Côte d\'Azur', l1='riviera'),
    'rbring': dict(kind='real', start='Spielberg', country='Austria', region='Styria', l1='alps'),
    'suzuka': dict(kind='real', start='Suzuka', country='Japan', region='Mie', l1='japan'),
    'spa': dict(kind='real', start='Francorchamps', country='Belgium', region='Ardennes', l1='benelux'),
    'nring': dict(kind='real', start='Nürburg', country='Germany', region='Eifel', l1='benelux'),
    'pikes': dict(kind='scaled', s=(38.91350, -105.03680), f=(38.84050, -105.04420), start='Crystal Reservoir', finish='Summit', country='USA', region='Colorado', l1='colorado'),
    'ouninpohja': dict(kind='scaled', s=(61.753636, 24.908667), bearing=0.0, start='Hämepohja', finish='Flying finish', country='Finland', region='Jämsä', l1='finland'),
    # (the made-up worlds put where the real land round them fits their own (geo_fit.py): the lake circuit on the dry plain under the
    # Karavanke (its own lake in the infield), the seaside town on the south coast of the Piran peninsula, its shore on the real shore)
    'jezero': dict(kind='invented', c=(46.387448, 14.168398), start='Lesce', country='Slovenia', region='Upper Carniola', l1='alps'),
    'riviera': dict(kind='invented', o=(45.492821, 13.541245, 154.0), start='Piran', country='Slovenia', region='Slovenian coast', l1='alps'),
    'gora': dict(kind='invented', c=(46.3420, 13.9300), start='Pokljuka', country='Slovenia', region='Julian Alps', l1='alps'),
    # (the real roads and circuits added later: placed by their heights (geo_match.py) or by their roads (geo_roads.py))
    'medvode': dict(kind='real', start='Medvode', finish='Smlednik', country='Slovenia', region='Upper Carniola', l1='alps'),
    'baldy': dict(kind='real', start='Mount Baldy', finish='Manker Flat', country='USA', region='California', l1='california'),
    'beartooth': dict(kind='real', start='Rock Creek', finish='Beartooth Plateau', country='USA', region='Montana', l1='montana'),
    'bigsur': dict(kind='real', start='Rocky Creek', finish='Hurricane Point', country='USA', region='California', l1='california'),
    'detroit': dict(kind='real', start='Detroit', country='USA', region='Michigan', l1='greatlakes'),
    'maunakea': dict(kind='real', start='Mauna Kea', finish='Summit', country='USA', region='Hawaii', l1='hawaii'),
    'moki': dict(kind='real', start='Valley of the Gods', finish='Cedar Mesa', country='USA', region='Utah', l1='utah'),
    'longford': dict(kind='real', start='Longford', country='Australia', region='Tasmania', l1='tasmania'),
    'newcastle': dict(kind='real', start='Newcastle', country='Australia', region='New South Wales', l1='nsw'),
    'townsville': dict(kind='real', start='Townsville', country='Australia', region='Queensland', l1='queensland'),
    'chapman': dict(kind='real', start='Hout Bay', finish="Chapman's Peak", country='South Africa', region='Cape Peninsula', l1='cape'),
    'sani': dict(kind='real', start='Mkhomazana', finish='Sani Pass', country='South Africa', region='Drakensberg', l1='drakensberg'),
    'marrakesh': dict(kind='real', start='Marrakesh', country='Morocco', region='Marrakesh-Safi', l1='morocco'),
    'montreal': dict(kind='real', start='Montréal', country='Canada', region='Quebec', l1='quebec'),
    'toronto': dict(kind='real', start='Toronto', country='Canada', region='Ontario', l1='greatlakes'),
    'troisrivieres': dict(kind='real', start='Trois-Rivières', country='Canada', region='Quebec', l1='quebec'),
    'greatalpine': dict(kind='real', start='Tambo River', finish='Ash Range', country='Australia', region='Victoria', l1='victoria'),
    'hotham': dict(kind='real', start='Mount Little Blowhard', finish='Hotham Heights', country='Australia', region='Victoria', l1='victoria'),
    'monterey': dict(kind='real', start='Monterey', country='USA', region='California', l1='california'),
    'mulholland': dict(kind='real', start='Cornell', finish='La Sierra Canyon', country='USA', region='California', l1='california'),
    'palomar': dict(kind='real', start='Pauma Valley', finish='Palomar Mountain', country='USA', region='California', l1='california'),
    'riverside': dict(kind='real', start='Riverside', country='USA', region='California', l1='california'),
    'uncompahgre': dict(kind='real', start='Ouray', finish='Uncompahgre Gorge', country='USA', region='Colorado', l1='colorado'),
    'iroha': dict(kind='real', start='Umagaeshi', finish='Akechidaira', country='Japan', region='Tochigi', l1='japan'),
    'harju': dict(kind='real', start='Jyväskylä', finish='Harju', country='Finland', region='Central Finland', l1='finland'),
    'caracoles': dict(kind='real', start='Juncalillo', finish='Portillo', country='Chile', region='Valparaíso', l1='andes'),
    'rastro': dict(kind='real', start='Rio do Rastro', finish='Bom Jardim da Serra', country='Brazil', region='Santa Catarina', l1='santacatarina'),
    'katu': dict(kind='real', start='Katu-Yaryk Pass', finish='Chulyshman', country='Russia', region='Altai', l1='altai'),
    'tianmen': dict(kind='real', start='Tianmen Mountain', finish='Tianmen Cave', country='China', region='Hunan', l1='hunan'),
    'bangsaen': dict(kind='real', start='Bang Saen', country='Thailand', region='Chonburi', l1='gulfthailand'),
    # (their origins known, the start line of the track's own data: geo_match.py only checks them, match.json keeps the known ones)
    'balea': dict(kind='real', start='Bâlea Valley', finish='Bâlea Lake', country='Romania', region='Făgăraș Mountains', l1='carpathians'),
    'bathurst': dict(kind='real', start='Bathurst', country='Australia', region='New South Wales', l1='nsw'),
    'livorno': dict(kind='real', start='Livorno', country='Italy', region='Tuscany', l1='tuscany'),
    'furka': dict(kind='real', start='Gletsch', finish='Furka Pass', country='Switzerland', region='Valais', l1='alps'),
    'gudauri': dict(kind='real', start='Gudauri', finish='Upper Gudauri', country='Georgia', region='Greater Caucasus', l1='caucasus'),
    'ghoufi': dict(kind='real', start='Ghoufi', country='Algeria', region='Aurès', l1='aures'),
    # (group 3 of the menu's maps, 27. 11.: the origin known, js/tracks/<id>.js or tools/proga/proge.json)
    'izoard': dict(kind='real', start='Le Laus', finish="Col d'Izoard", country='France', region='Hautes-Alpes', l1='riviera'),
    'kanaba': dict(kind='real', start='Kanaba Gap', finish='Kanaba', country='Uganda', region='Kigezi', l1='virunga'),
    'koli': dict(kind='real', start='Koli', finish='Ylä-Koli', country='Finland', region='North Karelia', l1='finland'),
    'isuna': dict(kind='real', start='Chuzom', finish='Isuna', country='Bhutan', region='Paro', l1='himalaya'),
    'hakone': dict(kind='real', start='Hakone', country='Japan', region='Kanagawa', l1='japan'),
    'koror': dict(kind='real', start='Babeldaob', finish='Koror', country='Palau', region='Koror', l1='palau'),
    'kotor': dict(kind='real', start='Kotor', finish='Kotor Serpentines', country='Montenegro', region='Bay of Kotor', l1='balkans'),
    'llogara': dict(kind='real', start='Llogara', finish='Llogara Pass', country='Albania', region='Vlorë', l1='balkans'),
    'aguascalientes': dict(kind='real', start='Aguascalientes', country='Mexico', region='Aguascalientes', l1='mexico'),
    'batangas': dict(kind='real', start='Rosario', country='Philippines', region='Batangas', l1='luzon'),
    'bikernieki': dict(kind='real', start='Biķernieki', country='Latvia', region='Riga', l1='baltic'),
    'buriram': dict(kind='real', start='Buriram', country='Thailand', region='Isan', l1='isan'),
    'canaries': dict(kind='real', start='Canaries', finish='Anse La Raye', country='Saint Lucia', region='West Coast', l1='antilles'),
    'cusco': dict(kind='real', start='Cusco', finish='Sacsayhuamán', country='Peru', region='Cusco', l1='peru'),
    'eljem': dict(kind='real', start='El Jem', country='Tunisia', region='Sahel', l1='tunisia'),
    'ella': dict(kind='real', start='Ella Valley', finish='Ella', country='Sri Lanka', region='Uva', l1='srilanka'),
    # (series 2 of kamera 1, 8. 12.)
    'riohondo': dict(kind='real', start='Termas de Río Hondo', country='Argentina', region='Santiago del Estero', l1='chaco'),
    'sakhir': dict(kind='real', start='Sakhir', country='Bahrain', region='Southern Governorate', l1='gulf'),
    'sepang': dict(kind='real', start='Sepang', country='Malaysia', region='Selangor', l1='malaya'),
    'sosnova': dict(kind='real', start='Sosnová', country='Czechia', region='Liberec', l1='bohemia'),
    'seoul': dict(kind='real', start='Namsan', finish='Seoul', country='South Korea', region='Seoul', l1='korea'),
    'sacalobra': dict(kind='real', start='Coll dels Reis', finish='Sa Calobra', country='Spain', region='Serra de Tramuntana', l1='balearics'),
    'santoantao': dict(kind='real', start='Delgadim', finish='Ribeira Grande', country='Cape Verde', region='Santo Antão', l1='capeverde'),
    'savusavu': dict(kind='real', start='Savusavu airfield', finish='Savusavu', country='Fiji', region='Vanua Levu', l1='fiji'),
    'ujarras': dict(kind='real', start='Ujarrás', finish='Orosi Valley', country='Costa Rica', region='Cartago', l1='costarica'),
    'vaoala': dict(kind='real', start='Letava', finish='Tiapapata', country='Samoa', region='Upolu', l1='samoa'),
    # (croatiadata, kamere serija 1, 8. 12.: the origin from tools/<id>/<id>.json, held by HOLD in geo_match.py)
    'lombok': dict(kind='real', start='Kuta', country='Indonesia', region='Lombok', l1='lombok'),
    'luanda': dict(kind='real', start='Samba Bay', finish='Luanda', country='Angola', region='Luanda', l1='angola'),
    'lusail': dict(kind='real', start='Lusail', country='Qatar', region='Al Daayen', l1='qatar'),
    'mapileng': dict(kind='real', start='Đồng Văn', finish='Mã Pí Lèng', country='Vietnam', region='Hà Giang', l1='hagiang'),
    'mombasa': dict(kind='real', start='Mombasa', finish='Likoni Channel', country='Kenya', region='Coast', l1='kenyacoast'),
    'ngorongoro': dict(kind='real', start='Windy Gap', finish='Ngorongoro Crater', country='Tanzania', region='Arusha', l1='tanzania'),
    'pembrey': dict(kind='real', start='Pembrey', country='Wales', region='Carmarthenshire', l1='wales'),
    'portobelo': dict(kind='real', start='Portobelo Bay', finish='Cascajal Valley', country='Panama', region='Colón', l1='panama'),
    'portomoniz': dict(kind='real', start='Santa', finish='Porto Moniz', country='Portugal', region='Madeira', l1='madeira'),
    'quezaltepeque': dict(kind='real', start='Quezaltepeque', country='El Salvador', region='La Libertad', l1='salvador'),
    # (croatiadata, kamere serija 3, 9. 12.)
    'chamarel': dict(kind='real', start='Chamarel', country='Mauritius', region='Black River', l1='mauritius'),
    'envalira': dict(kind='real', start='Envalira', country='Andorra', region='Canillo', l1='pyrenees'),
    'hiva': dict(kind='real', start='Khiva', country='Uzbekistan', region='Khorezm', l1='khorezm'),
    'isalo': dict(kind='real', start='Ranohira', country='Madagascar', region='Ihorombe', l1='madagascar'),
    'kagerod': dict(kind='real', start='Kågeröd', country='Sweden', region='Skåne', l1='skane'),
    'kildare': dict(kind='real', start='Kildare', country='Ireland', region='Kildare', l1='leinster'),
    'killar': dict(kind='real', start='Killar', country='India', region='Himachal Pradesh', l1='pangi'),
    'krasnahorka': dict(kind='real', start='Krásnohorské Podhradie', finish='Krásna Hôrka', country='Slovakia', region='Košice', l1='slovakia'),
    # (croatiadata, kamere serija 3b, 9. 12.)
    'medeu': dict(kind='real', start='Medeu', country='Kazakhstan', region='Almaty', l1='almaty'),
    'silkeborg': dict(kind='real', start='Silkeborg', country='Denmark', region='Central Denmark', l1='jutland'),
    'tapini': dict(kind='real', start='Tapini', country='Papua New Guinea', region='Central', l1='owenstanley'),
    'tatev': dict(kind='real', start='Tatev', country='Armenia', region='Syunik', l1='syunik'),
    'trebevic': dict(kind='real', start='Trebević', country='Bosnia and Herzegovina', region='Sarajevo', l1='bosnia'),
    # (the last tracks without camera 2, 30. 12.)
    'zurich': dict(kind='real', start='Zürich', country='Switzerland', region='Zürich', l1='swiss'),
    'pikesg': dict(kind='scaled', s=(38.91350, -105.03680), f=(38.84050, -105.04420), start='Crystal Reservoir', finish='Summit', country='USA', region='Colorado', l1='colorado'),
    'london': dict(kind='real', start='London', country='United Kingdom', region='London', l1='thames'),
    'sipka': dict(kind='real', start='Shipka', finish='Shipka Pass', country='Bulgaria', region='Stara Planina', l1='bulgaria'),
    'rio': dict(kind='real', start='Jacarepaguá', country='Brazil', region='Rio de Janeiro', l1='guanabara'),
    'dades': dict(kind='real', start='Dades Gorge', finish='Dades Gorge', country='Morocco', region='High Atlas', l1='morocco'),
    'hafit': dict(kind='real', start='Al Ain', finish='Jebel Hafit', country='United Arab Emirates', region='Al Ain', l1='alain'),
    'kudowa': dict(kind='real', start='Karłów', finish='Kudowa-Zdrój', country='Poland', region='Lower Silesia', l1='bohemia'),
    'sogeri': dict(kind='real', start='Sogeri', finish='Sogeri', country='Papua New Guinea', region='Central Province', l1='owenstanley'),
    'tuzla': dict(kind='real', start='Tuzla', country='Turkey', region='Istanbul', l1='marmara'),
    'zandvoort': dict(kind='real', start='Zandvoort', country='Netherlands', region='North Holland', l1='benelux'),
}
# the regional boxes (centre lat, lon; size km) shared by the tracks near each other
L1 = {'alps': (46.6, 14.2, 760), 'benelux': (50.4, 6.4, 700), 'riviera': (43.9, 7.4, 700), 'japan': (34.9, 136.6, 800), 'colorado': (38.9, -105.1, 800), 'finland': (61.8, 24.9, 800),
      'california': (35.0, -119.3, 900), 'montana': (45.0, -109.4, 700), 'greatlakes': (43.0, -81.2, 800), 'hawaii': (19.7, -155.6, 400), 'utah': (37.6, -110.6, 600),
      'tasmania': (-42.0, 146.6, 500), 'nsw': (-33.0, 150.8, 700), 'queensland': (-19.6, 146.4, 600), 'cape': (-33.7, 19.4, 600), 'drakensberg': (-29.4, 29.5, 600),
      'morocco': (31.7, -7.6, 800),
      'quebec': (45.9, -73.0, 600), 'victoria': (-37.3, 147.4, 600),
      'andes': (-32.9, -70.4, 700), 'santacatarina': (-28.3, -49.8, 700), 'altai': (50.9, 87.9, 800), 'hunan': (29.0, 110.6, 800), 'gulfthailand': (13.3, 100.8, 700),
      'carpathians': (45.6, 24.6, 700), 'tuscany': (43.5, 10.9, 600),
      'caucasus': (42.5, 44.5, 700), 'aures': (35.1, 6.2, 600), 'virunga': (-1.3, 29.8, 700), 'himalaya': (27.4, 89.6, 700),
      'balkans': (41.5, 19.4, 600), 'mexico': (21.9, -102.3, 600), 'luzon': (13.9, 121.2, 500), 'baltic': (57.0, 24.2, 600), 'isan': (15.0, 103.0, 600), 'antilles': (13.9, -61.0, 300), 'peru': (-13.5, -72.0, 600), 'tunisia': (35.4, 10.4, 600), 'srilanka': (7.0, 80.9, 400), 'palau': (7.4, 134.5, 300),
      'chaco': (-27.5, -64.9, 700), 'gulf': (26.0, 50.5, 400), 'malaya': (2.8, 101.7, 500), 'bohemia': (50.6, 14.5, 600), 'korea': (37.5, 127.0, 600),
      'balearics': (39.7, 2.9, 400), 'capeverde': (16.6, -24.3, 400), 'fiji': (-17.2, 179.0, 400), 'costarica': (9.8, -83.9, 500), 'samoa': (-13.9, -171.8, 300),
      'lombok': (-8.8, 116.3, 300), 'angola': (-8.9, 13.3, 500), 'qatar': (25.3, 51.3, 300), 'hagiang': (23.1, 105.2, 500), 'kenyacoast': (-4.0, 39.6, 400),
      'tanzania': (-3.2, 35.6, 500), 'wales': (51.8, -4.2, 400), 'panama': (9.4, -79.7, 400), 'madeira': (32.8, -17.0, 200), 'salvador': (13.8, -89.2, 400),
      'mauritius': (-20.3, 57.6, 300), 'pyrenees': (42.5, 1.7, 300), 'khorezm': (41.4, 60.4, 300), 'madagascar': (-22.6, 45.4, 400), 'skane': (56.0, 13.1, 300),
      'leinster': (53.25, -6.74, 300), 'pangi': (33.1, 76.4, 400), 'slovakia': (48.6, 20.5, 400),
      'almaty': (43.3, 77.0, 300), 'jutland': (56.2, 9.6, 300), 'owenstanley': (-8.5, 147.2, 300), 'syunik': (39.4, 46.2, 300),
      'bosnia': (43.9, 18.3, 300), 'marmara': (40.95, 29.2, 300),
      'swiss': (47.2, 8.5, 300), 'thames': (51.5, -0.3, 300), 'bulgaria': (42.7, 25.3, 400), 'guanabara': (-22.8, -43.3, 300), 'alain': (24.2, 55.7, 300)}

def bearing(la1, lo1, la2, lo2):
    p1, p2, dl = math.radians(la1), math.radians(la2), math.radians(lo2 - lo1)
    return math.degrees(math.atan2(math.sin(dl) * math.cos(p2), math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl))) % 360

ONLY = sys.argv[1].split(',') if len(sys.argv) > 1 else None   # (only these again; the others as they were)
out = json.load(open(os.path.join(RAW, 'places.json')))['tracks'] if ONLY else {}
for tid, c in CFG.items():
    if ONLY and tid not in ONLY: continue
    T = track(tid); P = np.array(T['pts'], dtype=np.float64); n = len(P)
    # the race's start and finish along the road (a closed track: its start line, where the race also ends)
    si = min(n - 1, int(round(T['startS'] / T['step']))); fi = min(n - 1, int(round(T['finishS'] / T['step']))) if T['open'] else si
    if c['kind'] == 'real':
        m = M.get(tid, {}); lat0, lon0, rot = c.get('lat0', m.get('lat0')), c.get('lon0', m.get('lon0')), c.get('rot', m.get('rot', 0.0))
        G = Geo(lat0, lon0, rot)
    elif c['kind'] == 'scaled':
        # the start on the real start, the road's start -> finish turned towards the real finish (or the given bearing)
        sx, sz = P[si, 0], P[si, 1]; fx, fz = P[fi, 0], P[fi, 1]
        game_b = math.degrees(math.atan2(fx - sx, -(fz - sz))) % 360   # (the game's north is -z)
        want = bearing(c['s'][0], c['s'][1], c['f'][0], c['f'][1]) if 'f' in c else c['bearing']
        rot = want - game_b
        G0 = Geo(c['s'][0], c['s'][1], rot); la, lo = G0.to_ll(-sx, -sz)   # the origin such that the start lands on the real start
        lat0, lon0 = float(la), float(lo); G = Geo(lat0, lon0, rot)
    elif 'o' in c:   # the world's origin and turn given
        lat0, lon0, rot = c['o']; G = Geo(lat0, lon0, rot)
    else:
        cx, cz = P[:, 0].mean(), P[:, 1].mean(); G0 = Geo(c['c'][0], c['c'][1], 0.0); la, lo = G0.to_ll(-cx, -cz)
        lat0, lon0, rot = float(la), float(lo), 0.0; G = Geo(lat0, lon0, rot)
    la, lo = G.to_ll(P[:, 0], P[:, 1])
    # the real heights along the road, and the offset of the game's heights from them (the real tracks: from geo_match.py)
    dlat = (la.max() - la.min()) / 2 + 0.05; dlon = (lo.max() - lo.min()) / 2 + 0.07
    dem = DEM(la.min() - 0.05, lo.min() - 0.07, la.max() + 0.05, lo.max() + 0.07, 12)
    h = dem.sample(la, lo)
    off = M[tid]['offset'] if c['kind'] == 'real' and tid in M and 'offset' in M[tid] else float(np.median(h - P[:, 2]))
    start = (float(la[si]), float(lo[si])); finish = (float(la[fi]), float(lo[fi]))
    if c['kind'] == 'scaled' and 'f' in c: finish = c['f']
    alt = lambda p: float(dem.sample(np.array([p[0]]), np.array([p[1]]))[0]) if abs(p[0] - la.mean()) < dlat + 0.04 else float(DEM(p[0] - 0.01, p[1] - 0.01, p[0] + 0.01, p[1] + 0.01, 12).sample(np.array([p[0]]), np.array([p[1]]))[0])
    # the detail boxes: round the track (and both pins), at least 14 km (L3) and 80 km (L2)
    pts_lat = np.r_[la, start[0], finish[0]]; pts_lon = np.r_[lo, start[1], finish[1]]
    cla, clo = (pts_lat.min() + pts_lat.max()) / 2, (pts_lon.min() + pts_lon.max()) / 2
    Mr, Nr = radii(cla); ext = max((pts_lat.max() - pts_lat.min()) * math.pi / 180 * Mr, (pts_lon.max() - pts_lon.min()) * math.pi / 180 * Nr * math.cos(math.radians(cla)))
    l3 = max(14.0, ext / 1000 + 6)
    out[tid] = dict(kind=c['kind'], lat0=round(lat0, 7), lon0=round(lon0, 7), rot=round(float(rot), 3), offset=round(float(off), 1),
        start=[round(start[0], 6), round(start[1], 6), round(alt(start))], finish=[round(finish[0], 6), round(finish[1], 6), round(alt(finish))],
        center=[round(cla, 6), round(clo, 6)], l3km=round(l3, 1), l2km=80, l1=c['l1'], open=bool(T['open']),
        names=dict(start=c['start'], finish=c.get('finish', c['start']), country=c['country'], region=c['region']))
    print(tid, json.dumps(out[tid], ensure_ascii=False))
json.dump(dict(tracks=out, l1={k: dict(lat=v[0], lon=v[1], km=v[2]) for k, v in L1.items()}), open(os.path.join(RAW, 'places.json'), 'w'), indent=1, ensure_ascii=False)
