// Test rabe tal v tools/proga-podatki.py (rel_rings, raster_lu, step_osm): OSM multipolygon z jaso ali otokom (notranji krog ostane
// prazen, pod njim ostane prej narisana raba), krog, ki mu na robu prenesenega kosa manjka pot (nesklenjen se ne zapolni čez tetivo;
// step_osm prenese manjkajoče poti v ločen ključ »more«), in stara datoteka <id>-osm.json brez »more«. Izmišljeni podatki, brez omrežja.
// Potrebuje python3 z numpy in pillow (kot orodje samo); brez njiju preverjanja NE stečejo in test to izpiše.
//   node tests/raba-tal.test.js
// @run 5 s
// @run with ^tools/proga-podatki\.py$
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const TOOL = path.join(__dirname, '..', 'tools', 'proga-podatki.py');

const PY = String.raw`
import sys
try: import numpy as np, PIL
except ImportError as e: print('BREZ ' + str(e)); sys.exit(0)
import importlib.util, json, os, tempfile
sp = importlib.util.spec_from_file_location('pp', sys.argv[1]); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
def check(name, ok, detail=''): print(('OK  ' if ok else 'FAIL') + ' ' + name + (' — ' + str(detail) if detail != '' else ''))

class F:   # metres straight from "degrees" (z to the south, as in the tool's Frame)
    @staticmethod
    def xz(lat, lon): return lon, -lat
NX = 40
def cells(D): return m.raster_lu(D, F, 0.0, 0.0, NX, NX, 10.0)
def data(ways, rels):   # ways: {id: ([(x, z), ...], tags)}; the same point = the same node
    N = {}; W = {}
    for w, (pts, t) in ways.items():
        for x, z in pts: N['%g_%g' % (x, z)] = [-z, x]
        W[w] = [['%g_%g' % p for p in pts], t]
    return {'box': [0, 0, 1, 1], 'nodes': N, 'ways': W, 'rels': rels}
def box(x0, z0, x1, z1): return [(x0, z0), (x1, z0), (x1, z1), (x0, z1), (x0, z0)]
FOREST = {'type': 'multipolygon', 'natural': 'wood'}
out, clear = box(52, 52, 348, 348), box(152, 152, 248, 248)
rel = lambda *mem: [[['way', w, r] for w, r in mem], FOREST]

# 1. a clearing in a forest
A = cells(data({'o': (out, {}), 'i': (clear, {})}, {'1': rel(('o', 'outer'), ('i', 'inner'))}))
check('jasa v gozdu (notranji krog) ni gozd', (A[16:24, 16:24] == 0).all(), '%d celic jase narisanih kot gozd' % (A[16:24, 16:24] != 0).sum())
check('gozd okoli jase je gozd, zunaj ga ni', (A[6:14, 6:34] == 9).all() and (A[26:34, 6:34] == 9).all() and (A[:4] == 0).all() and (A[36:] == 0).all())
P = cells(data({'o': (out, {}), 'i': (clear, {}), 'm': (box(102, 102, 298, 298), {'landuse': 'meadow'})}, {'1': rel(('o', 'outer'), ('i', 'inner'))}))
check('v jasi ostane raba, narisana prej (travnik)', (P[16:24, 16:24] == 4).all() and (P[11:14, 11:29] == 9).all(), sorted(set(P[16:24, 16:24].ravel().tolist())))
Q = cells(data({'o': (out, {}), 'i': (clear, {'natural': 'wood'})}, {'1': rel(('o', 'outer'), ('i', 'inner'))}))
check('jasa z lastno oznako gozda (svoja pot) ostane gozd', (Q[16:24, 16:24] == 9).all())
isl = box(172, 172, 228, 228)
for name, order in (('na koncu', ('o', 'i', 's')), ('na začetku', ('s', 'i', 'o'))):
    I = cells(data({'o': (out, {}), 'i': (clear, {}), 's': (isl, {})}, {'1': rel(*[(w, 'inner' if w == 'i' else 'outer') for w in order])}))
    check('gozdnat otok v luknji ostane gozd, luknja okoli njega prazna (otok v relaciji %s)' % name,
        (I[18:22, 18:22] == 9).all() and (I[16, 16:24] == 0).all() and (I[23, 16:24] == 0).all() and (I[16:24, 16] == 0).all() and (I[16:24, 23] == 0).all(), '%d od 16 celic otoka' % (I[18:22, 18:22] == 9).sum())
S2 = cells(data({'a': (out[:3], {}), 'b': (out[2:], {}), 'c': (clear[:3], {}), 'd': (clear[2:][::-1], {})},
    {'1': rel(('a', 'outer'), ('b', ''), ('c', 'inner'), ('d', 'inner'))}))
check('kroga iz več poti (tudi obrnjenih) dasta isto', (S2 == A).all(), '%d drugačnih celic' % (S2 != A).sum())

# a harder one against an independent reference (even-odd by cell centres; cells within 10 m of an edge are left out): two separate
# outer rings with slanted edges, two holes in the first, a wooded island in the hole of the second, every ring from two ways,
# and another wood of its own over a part of one hole
def seen(rings):
    c = (np.arange(NX) + 0.5) * 10; X, Z = np.meshgrid(c, c); odd = np.zeros((NX, NX), bool); d = np.full((NX, NX), 1e9)
    for r in rings:
        for (x0, z0), (x1, z1) in zip(r, r[1:]):
            if z0 != z1: odd ^= ((Z < z0) != (Z < z1)) & (X < x0 + (Z - z0) * (x1 - x0) / (z1 - z0))
            t = np.clip(((X - x0) * (x1 - x0) + (Z - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2), 0, 1)
            d = np.minimum(d, np.hypot(X - x0 - t * (x1 - x0), Z - z0 - t * (z1 - z0)))
    return odd, d < 10
RG = {'o1': [(20, 30), (200, 15), (215, 205), (35, 190)], 'i1': [(50, 60), (110, 50), (105, 150), (60, 140)], 'i2': [(135, 60), (190, 55), (185, 170), (130, 160)],
    'o2': [(240, 60), (385, 90), (360, 370), (230, 340)], 'i3': [(262, 115), (358, 130), (340, 320), (255, 305)], 'o3': [(285, 165), (335, 170), (322, 275), (280, 270)]}
RG = {k: r + r[:1] for k, r in RG.items()}; own = [(40, 90), (120, 95), (115, 175), (45, 170), (40, 90)]
HW = {k + h: (r[:3] if h == 'a' else r[2:][::-1], {}) for k, r in RG.items() for h in 'ab'}
H = cells(data({**HW, 'own': (own, {'landuse': 'forest'})}, {'1': rel(*[(w, 'inner' if w[0] == 'i' else 'outer') for w in sorted(HW)])})) == 9
(r1, e1), (r2, e2) = seen(RG.values()), seen([own]); want, sure = r1 | r2, ~(e1 | e2)
hole = ~want & sure & np.any([seen([RG[k]])[0] for k in ('i1', 'i2', 'i3')], axis=0)
check('dva ločena zunanja kroga z luknjami, otokom in drugim gozdom čez del luknje: kot neodvisni izračun',
    (H == want)[sure].all() and (want & sure).sum() > 150 and hole.sum() > 70,
    '%d drugačnih od %d celic (%d gozda, %d v luknjah)' % ((H != want)[sure].sum(), sure.sum(), (want & sure).sum(), hole.sum()))

# 2. an outer ring with a member way missing (the edge of the downloaded box)
cut = {'a': (out[:3], {})}; R1 = {'1': rel(('a', 'outer'), ('b', 'outer'))}
D = data(cut, R1); D['nodes'].update(data({'b': (out[2:4], {})}, {})['nodes'])
cut4 = data({'a': (out[:4], {})}, R1)
check('nesklenjen krog se ne zapolni čez tetivo', (cells(cut4) == 0).all(), '%d celic' % (cells(cut4) != 0).sum())
full = dict(cut4, more={k: data({'a': (out[:4], {}), 'b': (out[3:], {})}, {})[k] for k in ('nodes', 'ways')})
whole = cells(data({'o': (out, {})}, {'1': rel(('o', 'outer'))}))
check('z manjkajočo potjo v »more« je krog cel', (cells(full) == whole).all() and (whole == 9).sum() > 800, '%d celic gozda' % (whole == 9).sum())
check('stara datoteka brez »more« teče', 'more' not in cut4 and cells(cut4).shape == (NX, NX))
check('rel_rings brez vlog: samo zunanji krogi (jezera, obala, stavbe kot prej)',
    len(m.rel_rings(data({'o': (out, {}), 'i': (clear, {})}, {}), rel(('o', 'outer'), ('i', 'inner'))[0])) == 1)

# 3. step_osm downloads the missing ways of the land use relations, only those, once
def xml(nodes, ways, rels):
    s = '<osm>' + ''.join('<node id="%s" lat="%s" lon="%s"/>' % n for n in nodes)
    s += ''.join('<way id="%s">%s</way>' % (w, ''.join('<nd ref="%s"/>' % r for r in refs)) for w, refs in ways)
    for i, mem, t in rels:
        s += '<relation id="%s">%s%s</relation>' % (i, ''.join('<member type="way" ref="%s" role="outer"/>' % r for r in mem), ''.join('<tag k="%s" v="%s"/>' % kv for kv in t.items()))
    return (s + '</osm>').encode()
n4 = [('1', 0, 0), ('2', 0, 1), ('3', 1, 1), ('4', 1, 0)]
tile = xml(n4[:3], [('10', '123')], [('7', ['10', '11'], FOREST), ('8', ['10', '12'], {'type': 'multipolygon', 'building': 'yes'}), ('9', ['10'], FOREST), ('6', ['10', '13'], {'type': 'route', 'natural': 'wood'})])
asked = []
def get(url, *a, **k):
    asked.append(url)
    if '/map?' in url: return tile
    if url.endswith('/relation/7/full'): return xml(n4, [('10', '123'), ('11', '341')], [])
    raise RuntimeError('unexpected ' + url)
m.http_get = get; m.time.sleep = lambda s: None
m.C.update({'id': 't', 'box': [0, 0, 1, 1], 'osmStep': [1, 1]})
sys.stdout, keep = open(os.devnull, 'w'), sys.stdout
try:
    with tempfile.TemporaryDirectory() as raw:
        m.step_osm(raw); J = json.load(open(os.path.join(raw, 't-osm.json'))); first = len(asked); m.step_osm(raw); again = len(asked) - first
    def gone(url, *a, **k):
        if '/map?' in url: return tile
        raise m.urllib.error.HTTPError(url, code, 'x', {}, None)
    m.http_get = gone; res = {}
    for code in (410, 404, 500):
        with tempfile.TemporaryDirectory() as raw:
            try: m.step_osm(raw); res[code] = json.load(open(os.path.join(raw, 't-osm.json')))['more']
            except m.urllib.error.HTTPError as e: res[code] = 'HTTP %d' % e.code
finally: sys.stdout = keep
check('step_osm prenese manjkajoče poti samo za rabo tal (ne za stavbe, poti in cele kroge)', [u.split('/0.6/')[1] for u in asked if '/map?' not in u] == ['relation/7/full'], asked)
check('prenesene poti so v »more«, »ways« in »nodes« ostaneta samo iz kosa', '11' in J.get('more', {'ways': {}})['ways'] and sorted(J['ways']) == ['10'] and sorted(J['nodes']) == ['1', '2', '3'])
check('v OSM izbrisana relacija (410, 404) ne ustavi koraka, druge napake ga', res == {410: {'nodes': {}, 'ways': {}}, 404: {'nodes': {}, 'ways': {}}, 500: 'HTTP 500'}, res)
check('ponovni zagon ne prenaša znova', again == 0, again)
`;

const r = spawnSync('python3', ['-I', '-', TOOL], { input: PY, encoding: 'utf8' });
const out = (r.stdout || '').trim(), vrste = out.split('\n');
if (r.error && r.error.code === 'ENOENT') { console.log('IZPUŠČENO: ni python3; raba tal NI preverjena'); process.exit(0); }
if (/^BREZ /.test(out)) { console.log(`IZPUŠČENO: ${out.slice(5)} (pip install numpy pillow); raba tal NI preverjena`); process.exit(0); }
console.log(out);
const n = vrste.filter(l => /^(OK  |FAIL) /.test(l)).length, bad = vrste.filter(l => /^FAIL /.test(l)).length;
if (r.status !== 0) console.log(`FAIL python3 se je ustavil (izhod ${r.status})\n${r.stderr || r.error || ''}`);
console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad || r.status !== 0 || !n ? 1 : 0);
