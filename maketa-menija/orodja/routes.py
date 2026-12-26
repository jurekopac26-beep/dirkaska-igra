# Mockup only: raw/maps (routemap.mjs, flyover.mjs) -> site/assets/maps/*.webp|webm and site/routes.js (window.ROUTES): for each track
# the route over the top map, the heights along it, the places, and frame by frame where the flyover video shows the start, the finish
# and the places. A track without its map from above yet is left out; one without its flyover yet goes without it (one in the game stays until it is drawn anew). (The intro before
# the race, the helicopter's flight: heli.mjs, intro_data.py, intro_assets.py.)
import hashlib, json, math, os, re, shutil, subprocess, sys
from PIL import Image, ImageEnhance

FLY = '--fly' in sys.argv   # (python3 routes.py <site> vrsic,spa --fly: only these tracks' flyovers again, flyover.mjs; their maps, places and heights kept from <site>/routes.js)
ARGS = [a for a in sys.argv[1:] if a != '--fly']
RAW, SITE = 'raw/maps', ARGS[0] if ARGS else '..'
ONLY = ARGS[1].split(',') if len(ARGS) > 1 else None   # (python3 routes.py <site> vrsic,spa: only these again, the others kept from <site>/routes.js)
try:
    import imageio_ffmpeg; FF0 = imageio_ffmpeg.get_ffmpeg_exe()   # pip install imageio-ffmpeg (has VP9)
except ImportError: FF0 = 'ffmpeg'
FF = os.environ.get('FFMPEG', FF0)
OUT = os.path.join(SITE, 'assets', 'maps')
JS = os.path.join(SITE, 'routes.js') if os.path.exists(os.path.join(SITE, 'routes.js')) or not os.path.isdir(os.path.join(SITE, 'js')) else os.path.join(SITE, 'js', 'routes.js')   # (the game keeps it in js/)
os.makedirs(OUT, exist_ok=True)
TRACKS = [j[0] for j in json.load(open('maps.json'))]   # (every track with a map from above, in maps.json's order)
ROADS = ('vrsic', 'pikes')   # the open roads (the others' corners, by number, name the places of a track that has no names of its own)
# the game's own names of the places along a track, in English where they are Slovenian words (proper names stay)
EN = {'Prvi ovinek': 'First Curve', 'S-zavoji': 'S Curves', 'Pod mostom': 'Under the Bridge', 'Lasnica': 'Hairpin', 'Zadnja ravnina': 'Back Straight',
      'Zadnji ovinek': 'Last Corner', 'Predor': 'Tunnel', 'tržnica': 'Market', 'mestni trg': 'Town Square', 'stari trg': 'Old Square',
      'trg ob mostovih': 'Bridges Square', 'nabrežje': 'Riverside', 'Gozdni vrhovi': 'Forest crests', 'Ribnik': 'Pond', 'Vas': 'Village', 'Vrh za vasjo': 'Crest past the village',
      # (Cusco's places on its longer route: the game has no English of them)
      'Evkaliptov gozd': 'Eucalyptus Wood', 'Vsek v pobočju': 'Hillside Cut', 'Arheološki park': 'Archaeological Park', 'Parkirišče ob cesti': 'Roadside Car Park',
      'Gole skale': 'Bare Rocks', 'Gozdiček': 'Small Wood', 'Igrišča za odbojko': 'Volleyball Courts'}
# the game's names of corners that are brands, people or a circuit's famous (some registered) corner names: plain English words in the
# mockup instead, one name for a place everywhere (the game itself is not changed); its villages, mountains, streams and fields stay
NEUTRAL = {'200R': 'Fast Right', 'Spoon': 'Double Left', '130R': 'Fast Left', 'La Source': 'First Hairpin', 'Eau Rouge': 'Steep Climb', 'Raidillon': 'Crest', 'Kemmel': 'Long Straight', 'Les Combes': 'Hilltop Chicane', 'Malmedy': 'Downhill Right', 'Bruxelles': 'Right Hairpin', 'Pouhon': 'Double Left', 'Fagnes': 'Forest Esses', 'Campus': 'Chicane', 'Blanchimont': 'Fast Left', 'Bus Stop': 'Last Chicane', 'Beau Rivage': 'Uphill Run', 'Tabac': 'Harbour Left', 'Piscine': 'Pool Chicane', 'Karussell': 'Banked Hairpin', 'Kleines Karussell': 'Small Banked Turn', 'Schwalbenschwanz': 'Fast Double Right', 'Fuchsröhre': 'Downhill Dip', 'Kesselchen': 'Valley Climb', 'Eiskurve': 'Cold Corner', 'Brünnchen': 'Spring Bend', 'Pflanzgarten': 'Big Jump', 'Sprunghügel': 'Small Jump', 'Wippermann': 'Twisty Section', 'Antoniusbuche': 'Long Straight End', 'Naarajärvi': 'Lake Naarajärvi', 'Jasna': 'Lake Jasna', 'Eriški most': 'Erika Bridge', 'Dunlop': 'Uphill Left', 'Casio Triangle': 'Last Chicane', 'Lasnica Fairmont': 'Lasnica Grand', 'Fairmont Hairpin': 'Grand Hairpin', 'La Rascasse': 'Harbour Corner', 'Mirabeau': 'Downhill Right', 'Massenet': 'Long Left', "Speaker's Corner": 'Short Left', "Hansen's Corner": 'Reservoir Bend', 'Amazon': 'Fast Crest', 'Brewster Road · 544 m': 'Top of the Climb · 544 m'}
# (a game name that is a person's surname is kept only as sha256 of its lower-case form, never as text; it maps to a plain English word)
NEUTRAL_HASH = {'d4bcc50a3a1d419185fca94e10e86e192c56844ceb8a10d80b7b4c02d650d49d': 'Farm Bend'}
SUBST = [["Ruska kapelica", "Russian Chapel"], ["Ruski križ", "Russian Cross"]]
def neutral(n):
    n = NEUTRAL.get(n, NEUTRAL_HASH.get(hashlib.sha256(n.lower().encode()).hexdigest(), n))
    for a, b in SUBST: n = n.replace(a, b)
    return re.sub(r'(\d)\.(\d{3}) m\b', r'\1,\2 m', n)   # (1.158 m, the Slovene way: 1,158 m)
GAME_EN = {}   # (the game's own English of the other names: Lang.place in js/lang.js, filled once per run)
def game_en(names):
    js = "global.window = {}; const L = require(process.argv[1]); L.set('en'); const N = JSON.parse(process.argv[2]); console.log(JSON.stringify(N.map(n => L.place(n))));"
    out = subprocess.run(['node', '-e', js, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'lang.js')), json.dumps(names)], capture_output=True, text=True, check=True).stdout
    GAME_EN.update(zip(names, json.loads(out)))
def en(n):
    m = re.match(r'(Zavoj|Serpentina) (\d+)(.*)$', n)
    if m and n not in GAME_EN: return ('Turn ' if m.group(1) == 'Zavoj' else 'Hairpin ') + m.group(2) + m.group(3)
    if n.startswith('Lasnica ') and not n.startswith('Lasnica · ') and GAME_EN.get(n, n) == n: return n[8:] + ' Hairpin'   # (Lasnica · <place>: the game's own English; so too a name the game translates whole, Lasnica na dnu)
    return EN.get(n, GAME_EN.get(n, n))

def grade(im):   # the rainy grade of the game (less saturated, a little cooler)
    rgb, a = im.convert('RGB'), im.split()[3]
    rgb = ImageEnhance.Color(rgb).enhance(0.8)
    r, g, b = rgb.split()
    rgb = Image.merge('RGB', (r.point(lambda v: int(v * 0.97)), g, b.point(lambda v: min(255, int(v * 1.03)))))
    out = rgb.convert('RGBA'); out.putalpha(a); return out

def thin(pts, n):   # about n points along a polyline (evenly by index)
    if len(pts) <= n: return pts
    k = (len(pts) - 1) / (n - 1)
    return [pts[round(i * k)] for i in range(n)]

def pace(route, d, mpp):   # the corners of a track from its route on the top map: [metres, side (-1 left, 1 right), grade 1 (hairpin) .. 6 (flat kink)]
    P = [(x * mpp, y * mpp) for x, y in route]
    n = len(P); head = []
    for i in range(n):
        a, b = P[max(0, i - 2)], P[min(n - 1, i + 2)]
        head.append(math.atan2(b[1] - a[1], b[0] - a[0]))
    kap = [0.0] * n
    for i in range(1, n - 1):
        dh = head[i + 1] - head[i - 1]
        while dh > math.pi: dh -= 2 * math.pi
        while dh < -math.pi: dh += 2 * math.pi
        ds = max(1e-3, d[i + 1] - d[i - 1]); kap[i] = dh / ds
    out, i = [], 0
    while i < n:
        if abs(kap[i]) > 1 / 320:
            j, s = i, 1 if kap[i] > 0 else -1
            while j < n and abs(kap[j]) > 1 / 420 and (1 if kap[j] > 0 else -1) == s: j += 1
            ang = sum(kap[k] * max(1, (d[min(n - 1, k + 1)] - d[max(0, k - 1)]) / 2) for k in range(i, j))
            rmin = 1 / max(abs(kap[k]) for k in range(i, j))
            if abs(ang) > 0.35:
                g = 1 if rmin < 22 else 2 if rmin < 45 else 3 if rmin < 80 else 4 if rmin < 140 else 5 if rmin < 230 else 6
                out.append([d[(i + j) // 2], s, g])
            i = j
        else: i += 1
    return out

def fly(t, R, L):   # the flyover (map version 1) of a track whose map R (its places) and length L are known (flyover.mjs drew it)
    # the video, its first frame, and per frame [metres, start, finish, 0, places] where the menu shows them
    # (the start near the start, the finish near the end, a place near it; elsewhere 0: the menu hides it there anyway; a circuit's flyover
    # made as a loop, flyover.mjs loop: its start line also before the lap's end, the one name the menu keeps over the line as the video goes
    # straight on into the next lap, and no finish; fly.loop tells the menu so)
    fj = os.path.join(RAW, 'fly-%s.json' % t)
    if os.path.exists(fj):
        F = json.load(open(fj)); F['places'] = [neutral(x) for x in F['places']]
        src, dst = os.path.join(RAW, 'fly-%s.webm' % t), os.path.join(OUT, 'fly-%s.webm' % t)
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
            if F['W'] <= 720: shutil.copyfile(src, dst)   # drawn at the menu's size already
            else:   # smaller for a phone: 660 px wide (the names still use the frame's own size)
                subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-vf', 'scale=660:-2', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '42',
                                '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-pix_fmt', 'yuv420p', '-an', dst], check=True)
        Image.open(os.path.join(RAW, 'fly-%s-poster.jpg' % t)).convert('RGB').save(os.path.join(OUT, 'fly-%s.webp' % t), 'WEBP', quality=72, method=6)
        pd = []
        for nm in F['places']:
            q = next((x for x in R['places'] if x[0] == nm), None) or next((x for x in R['places'] if nm in x[0]), None)   # (the same name first, as the menu)
            pd.append(q[1] if q else L / 3 if nm == 'Split 1' else 2 * L / 3 if nm == 'Split 2' else -1e9)
        keep = lambda P, on: P if on and P and P[2] else 0
        ring = bool(F.get('loop')) and not R.get('open')
        fr = [[f[0], keep(f[1], f[0] < L * 0.14 or (ring and f[0] > L * 0.78)), keep(f[2], not ring and f[0] > L * 0.78), 0, [keep(P, abs(f[0] - pd[i]) < L * 0.09) for i, P in enumerate(f[4])]] for f in F['frames']]
        R['fly'] = dict({ 'fps': F['fps'], 'W': F['W'], 'H': F['H'] }, **({ 'loop': 1 } if F.get('loop') else {}), places=F['places'], frames=fr)

def old_routes():
    p = JS
    if not os.path.exists(p): return {}
    s = open(p, encoding='utf-8').read(); return json.loads(s[s.index('{'):s.rstrip().rindex(';')])
OLD = old_routes() if ONLY else {}
data = {}
for t in TRACKS:
    if ONLY and t not in ONLY:
        if t in OLD: data[t] = OLD[t]
        continue
    if FLY:
        if t not in OLD: print(t, 'not in', JS, 'yet'); continue
        R = OLD[t]; fly(t, R, R['len']); data[t] = R; print(t, 'flyover', 'fly' in R); continue
    R = {}
    if not os.path.exists(os.path.join(RAW, 'top-%s.json' % t)): print(t, 'no map yet'); continue
    # the map from above (map version 2): the land fills it (no transparency)
    J = json.load(open(os.path.join(RAW, 'top-%s.json' % t)))
    for sfx in ('', '-rain'):
        im = Image.open(os.path.join(RAW, 'top-%s%s.png' % (t, sfx))).convert('RGBA')
        if sfx: im = grade(im)
        bg = Image.new('RGB', im.size, (26, 38, 52)); bg.paste(im, (0, 0), im)
        bg.save(os.path.join(OUT, 'top-%s%s.webp' % (t, sfx)), 'WEBP', quality=78, method=6)
    pts = [(round(x, 1), round(y, 1)) for x, y in J['route']]
    R['top'] = { 'W': J['W'], 'H': J['H'], 'route': thin(pts, 220), 'mpp': J['mPerPx'] }
    L = J['raceLen']; R['len'] = L; R['open'] = J['open']
    # the height along the run (every ~1/120 of it)
    d, h = J['d'], J['h']; prof = []
    for k in range(121):
        s = L * k / 120; i = min(len(d) - 1, max(0, next((q for q in range(len(d)) if d[q] >= s), len(d) - 1)))
        prof.append(round(h[i], 1))
    R['prof'] = prof
    R['places'] = [[neutral(q['n']), round(q['d'])] for q in J['names'] if q.get('hud', True)]
    if ONLY:   # (the tracks added later: their places in English as the game says them, as the flyover's labels name them)
        game_en([q[0] for q in R['places']]); R['places'] = [[en(q[0]), q[1]] for q in R['places']]
    # the places the flyover's corner shows (the menu's own list in data.js comes first): the game's names, or the corners by number
    H = [[0, 'Start' if R['open'] else 'Start · finish']] + [[max(1, q[1] - 40), en(q[0])] for q in R['places']]
    if len(H) == 1 and t not in ROADS: H += [[max(1, round(c[0]) - 40), 'Turn %d' % (k + 1)] for k, c in enumerate(pace(J['route'], J['d'], J['mPerPx']))]
    if not R['open']: H.append([round(L - 150), 'Start · finish'])
    R['hud'] = H
    fly(t, R, L)
    if 'fly' not in R and (OLD.get(t) or {}).get('fly'):   # (no new flyover drawn: the one in the game stays; the point on the map goes by its frames' metres,
        # or by itself if the flyover is of an older course: js/menu.js flySame)
        R['fly'] = OLD[t]['fly']; a = R['fly']['frames'][-1][0]
        if abs(a - L) > max(60, 0.02 * L): print(t, 'NOTE: its flyover is still of the old course (%d m, now %d m): draw it (preleti.mjs %s)' % (a, L, t))
    data[t] = R
    print(t, 'len', L, 'places', len(R['places']), 'hud', len(H), 'fly', 'fly' in R)

for t in OLD:   # (a track not in maps.json here: kept as it was)
    if t not in data: data[t] = OLD[t]
with open(JS, 'w', encoding='utf-8') as f:
    f.write('/* The tracks: routes over the maps, heights, places and flyover frames (made by routes.py, do not edit). */\n')
    f.write('window.ROUTES = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('routes.js', os.path.getsize(JS) // 1024, 'KB')
