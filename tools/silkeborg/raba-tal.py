#!/usr/bin/env python3
# Silkeborg: forest and scrub by the road from a fresh OpenStreetMap download, written into the track's land cover `lc`
# (js/tracks/silkeborg.js, 16 m cells: 0 open, 1 forest, 2 heath and scrub, 3 built-up). Only `lc.rle` changes; the line, the
# heights and everything else of the track stay as they are (tools/silkeborg/build.py is not run).
#   curl -o map.osm 'https://api.openstreetmap.org/api/0.6/map?bbox=9.652,56.169,9.669,56.180'   (as tools/silkeborg/okolica.py)
#   python3 -I tools/silkeborg/raba-tal.py map.osm [0.5] [--write]      from the repository's root; without --write only the list
# A cell 14-140 m from the centre line that is open (or heath) becomes forest where landuse=forest / natural=wood (closed ways and
# multipolygon relations, inner rings cut out) covers at least the given share of it (0.5; 2 m raster), and an open one becomes
# heath and scrub where natural=scrub / natural=heath does. A forest cell (at any distance) becomes open only where landuse=farmland covers
# at least that share of it and no forest does (a field cleared since the first download); nothing else is removed.
# Source: (c) OpenStreetMap contributors, ODbL 1.0 (README.md, "Zasluge").
import sys, json, math, re, numpy as np
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw
J=json.load(open('tools/silkeborg/silkeborg.json'))
A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
src=open('js/tracks/silkeborg.js').read()
m=re.search(r'lc: (\{"x0".*?\})', src); LC=json.loads(m.group(1))
def dec(rle,n):
    out=[];k=0
    while k<len(rle):
        v=A64.index(rle[k]);cls=v>>4;run=(v&15)+1;k+=1
        if run==16:
            while A64.index(rle[k])==63: run+=63;k+=1
            run+=A64.index(rle[k]);k+=1
        out+= [cls]*run
    return np.array(out[:n],np.uint8)
lc=dec(LC['rle'],LC['nx']*LC['nz']).reshape(LC['nz'],LC['nx'])
P=np.array(J['line'],float).reshape(-1,2); N=len(P); T=np.roll(P,-1,0)-np.roll(P,1,0); T/=np.linalg.norm(T,axis=1)[:,None]
# right of travel: x east, z south; right = (-tz, tx)
R=np.stack([-T[:,1],T[:,0]],1)
LC0 = lc; lc = lc.copy()
la = math.radians(J['lat0']); a = 6378137.0; e2 = 6.69437999014e-3
Mr = a * (1 - e2) / (1 - e2 * math.sin(la) ** 2) ** 1.5; Nr = a / math.sqrt(1 - e2 * math.sin(la) ** 2)
root = ET.parse(sys.argv[1]).getroot()
nodes = {n.get('id'): (math.radians(float(n.get('lon')) - J['lon0']) * Nr * math.cos(la), -math.radians(float(n.get('lat')) - J['lat0']) * Mr) for n in root.iter('node')}
ways = {w.get('id'): ([nd.get('ref') for nd in w.iter('nd')], {t.get('k'): t.get('v') for t in w.iter('tag')}) for w in root.iter('way')}
def kind(t):
    if t.get('landuse') == 'forest' or t.get('natural') == 'wood': return 1
    if t.get('natural') in ('scrub', 'heath'): return 2
    return 0
def rings(ids):
    segs = [list(ways[i][0]) for i in ids if i in ways]; out = []
    while segs:
        r = segs.pop(0)
        while r[0] != r[-1]:
            for k, s in enumerate(segs):
                if s[0] == r[-1]: r += s[1:]; segs.pop(k); break
                if s[-1] == r[-1]: r += s[::-1][1:]; segs.pop(k); break
            else: break
        if r[0] == r[-1] and len(r) > 3: out.append(r)
    return out
S = 8; c = LC['cell'] / S; W = LC['nx'] * S; H = LC['nz'] * S
img = {k: Image.new('L', (W, H), 0) for k in (1, 2, 4)}   # (4: the fields)
def px(r): return [((nodes[n][0] - LC['x0']) / c, (nodes[n][1] - LC['z0']) / c) for n in r if n in nodes]
polys = []
for wid, (nd, t) in ways.items():
    k = kind(t)
    if k and nd and nd[0] == nd[-1] and len(nd) > 3: polys.append((k, [nd], [], 'w' + wid, t))
for r in root.iter('relation'):
    t = {x.get('k'): x.get('v') for x in r.iter('tag')}; k = kind(t)
    if not k or t.get('type') != 'multipolygon': continue
    mem = [(m.get('ref'), m.get('role')) for m in r.iter('member') if m.get('type') == 'way']
    polys.append((k, rings([i for i, ro in mem if ro != 'inner']), rings([i for i, ro in mem if ro == 'inner']), 'r' + r.get('id'), t))
for k, outer, inner, name, t in polys:
    d = ImageDraw.Draw(img[k])
    for r in outer:
        p = px(r)
        if len(p) > 2: d.polygon(p, fill=1)
    for r in inner:
        p = px(r)
        if len(p) > 2: d.polygon(p, fill=0)
# an inner ring that is itself a tagged way keeps its own class (drawn above as its own polygon only if drawn after: redo the plain ways)
for k, outer, inner, name, t in polys:
    if name[0] == 'w': ImageDraw.Draw(img[k]).polygon(px(outer[0]), fill=1)
for nd, t in ways.values():
    if t.get('landuse') == 'farmland' and nd[0] == nd[-1] and len(nd) > 3: ImageDraw.Draw(img[4]).polygon(px(nd), fill=1)
fr = {k: np.asarray(img[k], np.float32).reshape(LC['nz'], S, LC['nx'], S).mean((1, 3)) for k in img}
def sd(x, z):
    d2 = (P[:, 0] - x) ** 2 + (P[:, 1] - z) ** 2; i = int(d2.argmin()); return i * J['step'], (x - P[i, 0]) * R[i, 0] + (z - P[i, 1]) * R[i, 1]
TH = float(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2][0] != '-' else 0.5; NEAR = 140
ch = []
for cz in range(LC['nz']):
    for cx in range(LC['nx']):
        x = LC['x0'] + (cx + 0.5) * 16; z = LC['z0'] + (cz + 0.5) * 16; s, d = sd(x, z)
        cur = lc[cz, cx]; f1, f2 = fr[1][cz, cx], fr[2][cz, cx]
        new = 1 if f1 >= TH and f1 >= f2 else 2 if f2 >= TH else cur
        if 14 <= abs(d) <= NEAR and cur in (0, 2) and new != cur and not (cur == 2 and new == 2): ch.append((round(s), round(d), cur, new, round(float(f1), 2), round(float(f2), 2), cz, cx))
        if cur == 1 and fr[4][cz, cx] >= TH and f1 == 0: ch.append((round(s), round(d), 1, 0, 0.0, round(float(f2), 2), cz, cx))
ch.sort()
for k in (0, 1, 2): print('to', k, sum(1 for q in ch if q[3] == k), 'cells', sum(1 for q in ch if q[3] == k) * 256 / 1e4, 'ha')
for q in ch: print(q[:6])
print('osm polys', len(polys), 'forest frac in grid', float(fr[1].mean()), 'lc forest', float((LC0 == 1).mean()), 'scrub', float(fr[2].mean()), float((LC0 == 2).mean()))
if '--write' in sys.argv:
    for q in ch: lc[q[6], q[7]] = q[3]
    def rle_lc(cc):
        flatc = cc.ravel(); out = []; k = 0; n = len(flatc)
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
    assert rle_lc(LC0) == LC['rle'], 'the coder does not give the file back'
    src = src; new = rle_lc(lc); assert src.count(LC['rle']) == 1
    open('js/tracks/silkeborg.js', 'w').write(src.replace(LC['rle'], new)); print('written', len(LC['rle']), '->', len(new))
