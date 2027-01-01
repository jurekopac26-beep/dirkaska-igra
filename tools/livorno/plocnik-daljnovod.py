#!/usr/bin/env python3
"""Livorno: pločniki in daljnovodi ob progi iz OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0; API 0.6 map).

  python3 tools/livorno/plocnik-daljnovod.py <mapa za predpomnilnik> [--brez-mreze]

Izpiše JSON (stdout) za blok LV_OBC v js/world-livorno.js, v okviru tools/livorno/livorno.json (x vzhod, z jug, m; d = metri od štartne črte):
  ploc  [d0, d1, stran, kolo]: kjer ima cesta proge v OSM pločnik (stran -1 levo, 1 desno v smeri vožnje). Vir: oznake sidewalk,
        sidewalk:left/right/both na cestah proge in ločene poti highway=footway + footway=sidewalk ob cesti (2-14 m od osi, vzporedne).
        kolo 1: ob pločniku teče še kolesarska steza (cycleway ob cesti; samo zapis, ne riše se).
  op    [x, z, vrsta, razred, kV]: opore nadzemnih vodov (vrsta 1 stolp power=tower, 0 drog power=pole, -1 lom voda brez opore v OSM;
        razred 1 power=line, 0 power=minor_line; kV 0 = napetost v OSM ni zapisana), do 60 m od proge, obe krajni opori vsakega razpona
        čez progo in še sosednja opora na vsako stran (do 260 m), da se žice ne končajo v zraku ob cesti.
  zice  [x0, z0, x1, z1, razred]: razponi med temi oporami.
  precka [d]: kje vodi prečkajo progo.
  luci  [x, z]: cestne svetilke (highway=street_lamp) 30-60 m od osi proge (bližje jih ima že js/data/livorno.js).
  bunker [[x, z, ...]]: tlorisi ostankov bunkerjev (historic=bunker ali abandoned:military=bunker, nad zemljo) do 60 m od osi.
Višin opor OSM ne navaja (neznano): videz določi js/world-livorno.js po razredu in napetosti, kar je zapisano v docs/proge/livorno.md.
"""
import json, math, os, sys, time, urllib.request, urllib.error
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, 'livorno.json')))
LAT0, LON0 = J['lat0'], J['lon0']
A, E2 = 6378137.0, 0.00669437999014
_s = math.sin(math.radians(LAT0))
RN = A / math.sqrt(1 - E2 * _s * _s); RM = A * (1 - E2) / (1 - E2 * _s * _s) ** 1.5
KX = math.radians(1) * RN * math.cos(math.radians(LAT0)); KZ = math.radians(1) * RM
def xz(lat, lon): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)
def ll(x, z): return (LAT0 - z / KZ, LON0 + x / KX)

LINE = [(J['line'][k], J['line'][k + 1]) for k in range(0, len(J['line']), 2)]
STEP, LEN, NL = J['step'], J['length'], len(LINE)

# ---- the route's nearest point: a grid over its segments ----
CELL = 40.0
GRID = {}
for i in range(NL):
    a, b = LINE[i], LINE[(i + 1) % NL]
    for cx in range(int(math.floor(min(a[0], b[0]) / CELL)) - 1, int(math.floor(max(a[0], b[0]) / CELL)) + 2):
        for cz in range(int(math.floor(min(a[1], b[1]) / CELL)) - 1, int(math.floor(max(a[1], b[1]) / CELL)) + 2):
            GRID.setdefault((cx, cz), []).append(i)
def near(x, z, reach=1):
    """(distance, d along the lap, signed lateral: + right of the driving direction, the segment's direction)"""
    best = None
    cx, cz = int(math.floor(x / CELL)), int(math.floor(z / CELL))
    for ix in range(cx - reach, cx + reach + 1):
        for iz in range(cz - reach, cz + reach + 1):
            for i in GRID.get((ix, iz), ()):
                a, b = LINE[i], LINE[(i + 1) % NL]
                dx, dz = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dz * dz or 1e-9
                t = max(0.0, min(1.0, ((x - a[0]) * dx + (z - a[1]) * dz) / l2))
                px, pz = a[0] + dx * t, a[1] + dz * t; d = math.hypot(x - px, z - pz)
                if best is None or d < best[0]:
                    l = math.sqrt(l2); lat = ((x - px) * (-dz) + (z - pz) * dx) / l   # (the right-hand normal of (dx, dz) with z south: (-dz, dx))
                    best = (d, (i + t) * STEP, lat, (dx / l, dz / l))
    return best

# ---- the tiles: 0.006 deg squares that touch the corridor (300 m where the lines may cross, 40 m in the towns) ----
def tiles():
    T = set(); q = 0.006
    for i, (x, z) in enumerate(LINE):
        d = i * STEP; buf = 300.0 if 3000 < d < 15300 else 40.0
        for ox in (-buf, 0, buf):
            for oz in (-buf, 0, buf):
                la, lo = ll(x + ox, z + oz); T.add((math.floor(lo / q), math.floor(la / q)))
    return [(a * q, b * q, (a + 1) * q, (b + 1) * q) for a, b in sorted(T)]

def fetch(box, cache, offline, depth=0):
    lo0, la0, lo1, la1 = box
    name = os.path.join(cache, 't_%.5f_%.5f_%.5f_%.5f.osm' % box)
    if os.path.exists(name): return [name]
    if offline: return []
    url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%.5f,%.5f,%.5f,%.5f' % box
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'track-data-script/1.0'})
            with urllib.request.urlopen(req, timeout=180) as r: data = r.read()
            open(name, 'wb').write(data); return [name]
        except urllib.error.HTTPError as e:
            if e.code == 400 and depth < 3:   # (too many nodes: four smaller tiles)
                mo, ma = (lo0 + lo1) / 2, (la0 + la1) / 2; out = []
                for b in ((lo0, la0, mo, ma), (mo, la0, lo1, ma), (lo0, ma, mo, la1), (mo, ma, lo1, la1)): out += fetch(b, cache, offline, depth + 1)
                return out
            err = e
        except Exception as e: err = e
        time.sleep(3 * (attempt + 1))
    raise SystemExit('OSM API: %s (%s)' % (err, url))

def main():
    cache = sys.argv[1]; offline = '--brez-mreze' in sys.argv
    os.makedirs(cache, exist_ok=True)
    nodes, ways = {}, {}
    for box in tiles():
        for f in fetch(box, cache, offline):
            for el in ET.parse(f).getroot():
                if el.tag == 'node':
                    tg = {t.get('k'): t.get('v') for t in el.findall('tag')}
                    nodes[el.get('id')] = (float(el.get('lat')), float(el.get('lon')), tg)
                elif el.tag == 'way':
                    tg = {t.get('k'): t.get('v') for t in el.findall('tag')}
                    if 'highway' in tg or 'power' in tg or tg.get('historic') == 'bunker' or tg.get('abandoned:military') == 'bunker': ways[el.get('id')] = ([n.get('ref') for n in el.findall('nd')], tg)
    NS = int(round(LEN / STEP))
    ploc = {-1: bytearray(NS), 1: bytearray(NS)}; kolo = {-1: bytearray(NS), 1: bytearray(NS)}
    def mark(arr, d0, d1):
        a, b = int(math.floor(min(d0, d1) / STEP)), int(math.ceil(max(d0, d1) / STEP))
        if b - a > NS / 2: return
        for k in range(a, b + 1): arr[k % NS] = 1
    CAR = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'primary_link', 'secondary_link', 'tertiary_link', 'trunk_link'}
    stats = {'tagged': 0, 'separate': 0, 'cycle': 0}
    for wid, (nd, tg) in ways.items():
        hw = tg.get('highway'); pts = [xz(*nodes[n][:2]) for n in nd if n in nodes]
        if len(pts) < 2 or not hw: continue
        if hw in CAR:
            sw = {-1: False, 1: False}
            v = tg.get('sidewalk', '')
            if v in ('both', 'yes'): sw[-1] = sw[1] = True
            elif v == 'left': sw[-1] = True
            elif v == 'right': sw[1] = True
            if tg.get('sidewalk:both') in ('yes', 'separate'): sw[-1] = sw[1] = True
            if tg.get('sidewalk:left') in ('yes', 'separate'): sw[-1] = True
            if tg.get('sidewalk:right') in ('yes', 'separate'): sw[1] = True
            if not (sw[-1] or sw[1]): continue
            for k in range(len(pts) - 1):   # (a way of the lap itself: both ends of a segment on the line, the same direction or the opposite)
                a, b = pts[k], pts[k + 1]; na, nb = near(*a), near(*b)
                if not na or not nb or na[0] > 2.5 or nb[0] > 2.5: continue
                l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1e-9; dot = ((b[0] - a[0]) * na[3][0] + (b[1] - a[1]) * na[3][1]) / l
                if abs(dot) < 0.8: continue
                sgn = 1 if dot > 0 else -1
                for side in (-1, 1):
                    if sw[side]: mark(ploc[side * sgn], na[1], nb[1]); stats['tagged'] += 1
        elif hw in ('footway', 'cycleway', 'path'):
            isw = hw == 'footway' and tg.get('footway') == 'sidewalk'
            icy = hw == 'cycleway' or (hw in ('path', 'footway') and tg.get('bicycle') == 'designated')
            if not (isw or icy) or tg.get('bridge') or tg.get('tunnel'): continue
            for k in range(len(pts) - 1):
                a, b = pts[k], pts[k + 1]; l = math.hypot(b[0] - a[0], b[1] - a[1])
                n = max(1, int(l / 2.5))
                for q in range(n + 1):
                    x, z = a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n; nr = near(x, z)
                    if not nr or nr[0] < 2.0 or nr[0] > 14.0: continue
                    dot = ((b[0] - a[0]) * nr[3][0] + (b[1] - a[1]) * nr[3][1]) / (l or 1e-9)
                    if abs(dot) < 0.85: continue
                    side = 1 if nr[2] > 0 else -1
                    if isw: ploc[side][int(nr[1] / STEP) % NS] = 1; stats['separate'] += 1
                    if icy: kolo[side][int(nr[1] / STEP) % NS] = 1; stats['cycle'] += 1
    def runs(arr, gap, mn):
        a = bytearray(arr)
        for v, lim in ((0, gap), (1, mn)):   # (close the gaps under `gap` m, then drop the runs under `mn` m)
            i = 0
            while i < NS:
                if a[i] == v:
                    e = i
                    while e < NS and a[e] == v: e += 1
                    if (e - i) * STEP < lim and i > 0 and e < NS:
                        for k in range(i, e): a[k] = 1 - v
                    i = e
                else: i += 1
        out = []; i = 0
        while i < NS:
            if a[i]:
                e = i
                while e < NS and a[e]: e += 1
                out.append((i, e)); i = e
            else: i += 1
        return out
    PL = []
    for side in (-1, 1):
        for i0, i1 in runs(ploc[side], 20.0, 25.0):
            ky = sum(kolo[side][i0:i1]) > 0.5 * (i1 - i0)
            PL.append([round(i0 * STEP), round(i1 * STEP), side, 1 if ky else 0])
    PL.sort()
    # ---- the overhead lines ----
    OP, ZI, CR = {}, [], []
    def crosses(a, b):
        l = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(l / 4.0)); prev = None
        for q in range(n + 1):
            nr = near(a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n, 2)
            if not nr or nr[0] > 60: prev = None; continue
            if prev is not None and prev[2] * nr[2] < 0 and abs(prev[1] - nr[1]) < 60 and nr[0] < 12: return nr[1]
            prev = nr
        return None
    for wid, (nd, tg) in sorted(ways.items()):
        pw = tg.get('power')
        if pw not in ('line', 'minor_line'): continue
        P = []
        for n in nd:
            if n not in nodes: continue
            la, lo, nt = nodes[n]; x, z = xz(la, lo)
            kind = 1 if nt.get('power') == 'tower' else 0 if nt.get('power') in ('pole', 'portal') else -1
            nr = near(x, z, 2); P.append([x, z, kind, nr[0] if nr else 1e9])
        keep = [p[3] <= 60 and p[2] >= 0 for p in P]; cr = []
        for k in range(len(P) - 1):
            c = crosses(P[k][:2], P[k + 1][:2])
            if c is not None: keep[k] = keep[k + 1] = True; cr.append(round(c))
        if not any(keep): continue
        try: kv = int(round(float(tg.get('voltage', '0').split(';')[0]) / 1000))
        except ValueError: kv = 0
        cls = 1 if pw == 'line' else 0
        keep = [keep[k] or (P[k][3] <= 260 and ((k > 0 and keep[k - 1]) or (k + 1 < len(P) and keep[k + 1]))) for k in range(len(P))]   # (and the next support each way, so that no wire ends in the air by the road)
        for k in range(len(P)):
            if not keep[k]: continue
            key = (round(P[k][0], 1), round(P[k][1], 1)); o = OP.get(key)
            if o is None: OP[key] = [key[0], key[1], P[k][2], cls, kv]
            else: o[2] = max(o[2], P[k][2]); o[3] = max(o[3], cls); o[4] = max(o[4], kv)
            if k + 1 < len(P) and keep[k + 1]: ZI.append([key[0], key[1], round(P[k + 1][0], 1), round(P[k + 1][1], 1), cls])
        CR += cr
    LU = []
    for la, lo, nt in nodes.values():
        if nt.get('highway') != 'street_lamp': continue
        x, z = xz(la, lo); nr = near(x, z, 2)
        if nr and 30 < nr[0] <= 60: LU.append([round(x, 1), round(z, 1)])
    BU = []
    for wid, (nd, tg) in sorted(ways.items()):
        if not (tg.get('historic') == 'bunker' or tg.get('abandoned:military') == 'bunker') or tg.get('location') == 'underground': continue
        pts = [xz(*nodes[n][:2]) for n in nd if n in nodes]
        if len(pts) > 3 and pts[0] == pts[-1]: pts = pts[:-1]
        if len(pts) < 3 or min((near(x, z, 2) or (1e9,))[0] for x, z in pts) > 60: continue
        BU.append([round(v, 1) for p in pts for v in p])
    json.dump({'ploc': PL, 'op': sorted(OP.values()), 'zice': sorted(ZI), 'precka': sorted(set(CR)), 'luci': sorted(LU), 'bunker': sorted(BU)}, sys.stdout, separators=(',', ':'))

if __name__ == '__main__': main()
