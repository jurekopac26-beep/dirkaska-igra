# Realizem G, Nürburg (docs/realizem/paket-g.md): gozd v pasu ob progi po ESA WorldCover 2021 (10 m, CC BY 4.0).
# Raba tal v js/tracks/nring.js (lc: 16 m celice, 0 odprto, 1 gozd, 2 grmovje, 3 naselje; OSM) ima v pasu 8-60 m od sredine ceste 58 %
# gozda, WorldCover 76 %: OSM gozdne ploskve se ustavijo daleč od ceste in ne poznajo manjših gozdičev in živih mej med polji. Odprta celica
# (razred 0) v pasu MIN-MAX m od sredine postane gozd, kjer je v WorldCover drevje na vsaj 7 od 9 točk (3 x 3, 5 m) celice, ni pozidano (50)
# in je celica v skupini vsaj dveh gozdnih celic (nova ali stara, 8 sosedov). Grmovje, naselje, stavbe (bld do 20 m) ostanejo.
# Georeferenca js/geo.js (nring), poravnava na OSM raceway (tools/cesta/osm.py fit) in lokalni zamik proge (lokalno). Potrebuje: numpy, scipy, tifffile, imagecodecs; OSM ploščice
# (tools/cesta/crte.js nring > crte.json; tools/cesta/osm.py ... raw/).
# --grmovje (tretja faza, odločitev uporabnika): isti pogoji za celice grmovja in naselja (razreda 2 in 3) namesto odprtih: gozd postanejo,
# kjer ga WorldCover vidi na vsaj 7 od 9 točk in do 20 m ni stavbe.
#   python3 tools/proga/nring-rastje.py <crte.json> <osm-raw mapa> [--grmovje] [--pisi]
import sys, os, re, json, math, glob
import xml.etree.ElementTree as ET
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import lib, osm
MIN, MAX, NEED = 14.0, 60.0, 7
TRACK = os.path.join(HERE, '..', '..', 'js', 'tracks', 'nring.js')

def dec(s, n):   # js/world.js (nring): symbol = class * 16 + run - 1; run 16+: 15, then digits of 64 until one below 63
    out = []; p = 0
    while len(out) < n:
        v = lib.A64.index(s[p]); p += 1; m = (v & 15) + 1
        if (v & 15) == 15:
            while True:
                e = lib.A64.index(s[p]); p += 1; m += e
                if e != 63: break
        out += [v >> 4] * m
    return np.array(out[:n])

def enc(v):   # (one row: the runs break at the row's end, as the track's file has them)
    s = []; k = 0
    while k < len(v):
        c = int(v[k]); n = 1
        while k + n < len(v) and v[k + n] == c: n += 1
        k += n
        if n < 16: s.append(lib.A64[c * 16 + n - 1])
        else:
            s.append(lib.A64[c * 16 + 15]); r = n - 16
            while True:
                if r >= 63: s.append(lib.A64[63]); r -= 63
                else: s.append(lib.A64[r]); break
    return ''.join(s)

def lokalno(P, Qg, okno=40, meja=25.0):
    """Lokalni zamik proge: kje je OSM raceway (po poravnavi) glede na točko proge v igri. Proga v igri je ponekod 10-17 m
    vstran od OSM (poravnava je ena za vso progo); pas ob progi se vzorči tam, kjer je ob pravi cesti. Mediana po oknu, največ meja m."""
    dq, j = cKDTree(Qg).query(P); v = Qg[j] - P; n = len(P); out = np.zeros_like(v)
    for i in range(n):
        k = np.arange(i - okno, i + okno + 1) % n; out[i] = np.median(v[k], axis=0)
    L = np.hypot(out[:, 0], out[:, 1]); out *= np.minimum(1, meja / np.maximum(L, 1e-9))[:, None]
    return out

def main():
    C = json.load(open(sys.argv[1]))['nring']; raw = sys.argv[2]; pisi = '--pisi' in sys.argv; grm = '--grmovje' in sys.argv
    g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0)); P = np.column_stack([C['px'], C['pz']])
    nodes, Q = {}, []
    for f in sorted(glob.glob(os.path.join(raw, '*'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'): nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'):
            if not any(x.get('k') == 'highway' and x.get('v') == 'raceway' for x in w.iter('tag')): continue
            ll = [nodes[nd.get('ref')] for nd in w.iter('nd') if nd.get('ref') in nodes]
            if len(ll) < 2: continue
            x, z = geo.to_xz(*np.array(ll).T)
            for k in range(len(x) - 1):
                for u in np.linspace(0, 1, max(2, int(math.hypot(x[k + 1] - x[k], z[k + 1] - z[k]) / 2)), endpoint=False): Q.append((x[k] + u * (x[k + 1] - x[k]), z[k] + u * (z[k + 1] - z[k])))
    R, t, d0, d1, sc = osm.fit(P, np.array(Q)); print('poravnava OSM:', osm.stats(d1))
    V = lokalno(P, np.array(Q) @ R.T + t)
    src = open(TRACK).read()
    m = re.search(r"lc: \{ x0: (-?\d+), z0: (-?\d+), nx: (\d+), nz: (\d+), cell: (\d+), rle: '([^']*)'", src)
    x0, z0, nx, nz, cell = (int(m.group(i)) for i in range(1, 6)); old = m.group(6)
    cls = dec(old, nx * nz).reshape(nz, nx); assert ''.join(enc(r) for r in cls) == old, 'kodiranje se ne ujema'
    J, I = np.mgrid[0:nz, 0:nx]; X = x0 + (I + 0.5) * cell; Z = z0 + (J + 0.5) * cell
    d = cKDTree(P).query(np.column_stack([X.ravel(), Z.ravel()]))[0].reshape(nz, nx)
    band = (d > 8) & (d < MAX); cand = band & (d >= MIN) & ((cls >= 2) if grm else (cls == 0))
    G = np.column_stack([X[cand], Z[cand]]); G = G + V[cKDTree(P).query(G)[1]]   # + lokalni zamik proge (igra proti OSM)
    O = (G - t) @ R   # igra -> OSM xz
    W = np.array([lib.worldcover(*geo.to_ll(O[:, 0] + dx, O[:, 1] + dz)) for dx in (-5, 0, 5) for dz in (-5, 0, 5)])
    ok = ((W == 10).sum(0) >= NEED) & ((W == 50).sum(0) == 0)
    bld = json.loads(re.search(r'bld: (\[\[.*?\]\]),', src).group(1))
    if bld: ok &= cKDTree(np.array([[b[0], b[1]] for b in bld])).query(np.column_stack([X[cand], Z[cand]]))[0] > 20
    add = np.zeros_like(cand); add[cand] = ok
    lab, n = ndimage.label(add | (cls == 1), structure=np.ones((3, 3))); sz = np.bincount(lab.ravel()); add &= sz[lab] >= 2
    new = cls.copy(); new[add] = 1
    sh = lambda c: (c[band] == 1).mean() * 100
    print('pas 8-%d m: gozd %.0f %% -> %.0f %% (celic %d, novih %d)' % (MAX, sh(cls), sh(new), band.sum(), add.sum()))
    if pisi:
        s = ''.join(enc(r) for r in new); assert (dec(s, nx * nz) == new.ravel()).all()
        open(TRACK, 'w').write(src.replace("rle: '" + old + "'", "rle: '" + s + "'", 1)); print('zapisano', TRACK)

if __name__ == '__main__': main()
