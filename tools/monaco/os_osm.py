# the real circuit's centre line from the OSM relation 148194 (Circuit de Monaco): member ways chained into one loop, resampled every 2 m,
# starting at the point nearest to the game's start line; then the game's line compared with it (same distance from the start; best similarity fit)
import json, math, sys
import numpy as np
O = json.load(open(sys.argv[1])); T = json.load(open(sys.argv[2])); out = sys.argv[3]
nodes = O['nodes']; R = O['rels']['148194']
ws = [m for m in R['m'] if m[0] == 'way' and str(m[1]) in O['ways']]
print('members', len(R['m']), 'ways present', len(ws), 'roles', sorted(set(m[2] for m in R['m'])))
segs = {m[1]: O['ways'][str(m[1])]['n'] for m in ws}
for m in ws: w = O['ways'][str(m[1])]; print(m[1], m[2], w['t'].get('highway'), w['t'].get('name', ''), w['t'].get('tunnel', ''), w['t'].get('oneway', ''), len(w['n']), w['n'][0], w['n'][-1])
skip = {850261588, 1388331347}
W = {k: v for k, v in segs.items() if k not in skip}
P = lambda n: nodes[str(n)]
# the direction of travel: Boulevard Albert 1er northwards (z falling), chain greedily by shared end nodes, else by the nearest free end
cur = 1019174508; chain = list(W.pop(cur))
if P(chain[0])[1] < P(chain[-1])[1]: chain.reverse()
gaps = []
while W:
    end = chain[-1]; best = None
    for k, n in W.items():
        for rev in (0, 1):
            a = n[-1] if rev else n[0]
            d = 0 if a == end else math.hypot(P(a)[0] - P(end)[0], P(a)[1] - P(end)[1])
            if best is None or d < best[0]: best = (d, k, rev)
    d, k, rev = best; n = W.pop(k)
    if d > 60: print('left out (far):', k, round(d)); continue
    if d > 0: gaps.append((k, round(d, 1)))
    chain += (n[::-1] if rev else n)[(1 if d == 0 else 0):]
print('gaps', gaps)
xy = np.array([P(n) for n in chain]); xy = np.vstack([xy, xy[:1]])
seg = np.hypot(*np.diff(xy, axis=0).T); cum = np.concatenate([[0], np.cumsum(seg)]); L = cum[-1]
print('OSM loop length', round(L, 1), 'game', round(T['len'], 1))
def resample(xy, cum, step, s0=0.0, n=None):
    L = cum[-1]; n = n or int(round(L / step)); s = (s0 + np.arange(n) * (L / n)) % L
    return np.stack([np.interp(s, cum, xy[:, 0]), np.interp(s, cum, xy[:, 1])], 1)
G = np.array(T['pts'])[:, :2]; i0 = int(round(T['startS'] / T['ds'])); G = np.roll(G, -i0, axis=0)   # the game's line from its start line
fine = resample(xy, cum, 0.5)
j = int(np.argmin(np.hypot(fine[:, 0] - G[0, 0], fine[:, 1] - G[0, 1]))); s0 = j * (L / len(fine))
R2 = resample(xy, cum, 2.0, s0, len(G))   # the real line at the same share of the lap from the start line
d = np.hypot(*(R2 - G).T)
print('same share of lap, as georeferenced: median %.1f p90 %.1f max %.1f m' % (np.median(d), np.percentile(d, 90), d.max()))
def fit(src, dst):
    ms, md = src.mean(0), dst.mean(0); S_, D_ = src - ms, dst - md
    a = (S_[:, 0] * D_[:, 0] + S_[:, 1] * D_[:, 1]).sum(); b = (S_[:, 0] * D_[:, 1] - S_[:, 1] * D_[:, 0]).sum(); n2 = (S_ ** 2).sum()
    A, B = a / n2, b / n2; t = md - np.array([A * ms[0] - B * ms[1], B * ms[0] + A * ms[1]])
    return A, B, t, np.stack([A * src[:, 0] - B * src[:, 1], B * src[:, 0] + A * src[:, 1]], 1) + t
A, B, t, M2 = fit(R2, G); d2 = np.hypot(*(M2 - G).T)
print('best similarity fit: scale %.4f turn %.2f deg shift %s -> median %.1f p90 %.1f max %.1f m' % (math.hypot(A, B), math.degrees(math.atan2(B, A)), np.round(t, 1), np.median(d2), np.percentile(d2, 90), d2.max()))
# nearest-distance (shape) error rather than same-share error
def nd(a, b): return np.array([np.min(np.hypot(b[:, 0] - p[0], b[:, 1] - p[1])) for p in a])
e1 = nd(G, fine); print('shape error as georeferenced (game point to nearest real line): median %.1f p90 %.1f max %.1f' % (np.median(e1), np.percentile(e1, 90), e1.max()))
for k in range(0, len(G), 50): print('s %4d game %7.1f %7.1f  real %7.1f %7.1f  d %5.1f  nearest %5.1f' % (k * T['ds'], G[k, 0], G[k, 1], R2[k, 0], R2[k, 1], d[k], e1[k]))
json.dump({'len': float(L), 's0': float(s0), 'real': np.round(R2, 2).tolist(), 'game': np.round(G, 2).tolist(), 'loop': np.round(xy, 2).tolist(), 'fit': [float(A), float(B), float(t[0]), float(t[1])]}, open(out, 'w'))
