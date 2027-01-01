#!/usr/bin/env python3
"""Nürburg: steza boksov in startni zid ob štartu glede na os proge v igri (OSM, ODbL). Samo meri in izpiše.
Klic: nring-boksi.py <crte.json> <mapa z OSM> [od do]   (metri od štarta, privzeto -400 500)
Poravnava kot pri nring-ceste.py, le da lokalni zamik računa brez steze boksov in priključkov (ti bi ga ob štartu potegnili k sebi).
Izpis: na 20 m od-do odmika vsake črte od osi (+ desno)."""
import sys, os, json, math, glob, re
import xml.etree.ElementTree as ET
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'cesta'))
import osm, importlib.util
_sp = importlib.util.spec_from_file_location('nring_rastje', os.path.join(HERE, 'nring-rastje.py')); _rs = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_rs)

def main():
    C = json.load(open(sys.argv[1]))['nring']; g = C['geo']; geo = osm.Geo(g['lat0'], g['lon0'], g['rot'], g.get('scale', 1.0))
    A, B = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (-400.0, 500.0)
    P = np.column_stack([C['px'], C['pz']]); nodes, W = {}, {}
    for f in sorted(glob.glob(os.path.join(sys.argv[2], '*'))):
        r = ET.parse(f).getroot()
        for n in r.iter('node'): nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'): W[w.get('id')] = ([n.get('ref') for n in w.iter('nd')], {x.get('k'): x.get('v') for x in w.iter('tag')})
    def xz(nds): ll = np.array([nodes[n] for n in nds if n in nodes]); return np.column_stack(geo.to_xz(*ll.T))
    steza = lambda t: t.get('highway') == 'raceway'
    stran = lambda t: re.search('Boxen|Anbind|pitlane', ' '.join(t.values())) is not None
    def tocke(q): return np.array([p for nds, t in W.values() if q(t) and len([n for n in nds if n in nodes]) > 1 for p in osm.dense([tuple(q) for q in xz(nds)])])
    R, t0, _, d1, _ = osm.fit(P, tocke(steza)); print('poravnava OSM:', osm.stats(d1))
    v = _rs.lokalno(P, tocke(lambda t: steza(t) and not stran(t)) @ R.T + t0); T = cKDTree(P); L = len(P) * C['ds']
    for k, (nds, t) in W.items():
        if not (steza(t) or t.get('barrier') in ('wall', 'guard_rail') or t.get('building')): continue
        if len([n for n in nds if n in nodes]) < 2: continue
        X = np.array(osm.dense([tuple(q) for q in xz(nds)])) @ R.T + t0; Y = X
        for _ in range(4): Y = X - v[T.query(Y)[1]]
        d, i = T.query(Y); u = P[(i + 1) % len(P)] - P[i - 1]; u /= np.hypot(*u.T)[:, None]; q = Y - P[i]
        lat = u[:, 0] * q[:, 1] - u[:, 1] * q[:, 0]; s = (i * C['ds'] - C['start']) % L; s = np.where(s > L / 2, s - L, s)
        m = (s >= A) & (s <= B) & (d < 40)
        if m.sum() < 2: continue
        K = {}
        for a, b in zip(s[m], lat[m]): K.setdefault(int(a // 20) * 20, []).append(b)
        print(k, ' '.join(f'{a}={t[a]}' for a in ('highway', 'name', 'barrier', 'building', 'width') if a in t), f'[{s[m].min():.0f}..{s[m].max():.0f}]', ' '.join(f'{a}:{np.mean(K[a]):.1f}' for a in sorted(K)))

if __name__ == '__main__': main()
