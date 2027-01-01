"""Monte Carlo: the map from the real town (OpenStreetMap, metres east / south of the track's origin in js/geo.js) to the game's world.
The game's road is a hand-drawn sketch of the circuit (docs/proge/monaco.md: up to ~240 m from the real streets); its line, width and heights
stay as they are, so the town is bent onto it: the real circuit (OSM relation 148194) is matched to the game's line corner by corner
(dynamic time warping of the two headings), and a thin-plate spline carries every real point to the game: the real line onto the game's
line, points beside it at their real distance from the road. Houses are moved whole (their middle and the local turn), never bent."""
import json, math
import numpy as np
from scipy.interpolate import RBFInterpolator

def heading(P):
    d = np.roll(P, -1, axis=0) - np.roll(P, 1, axis=0)
    return np.unwrap(np.arctan2(d[:, 1], d[:, 0]))

def smooth(a, k):
    w = np.ones(2 * k + 1) / (2 * k + 1); return np.convolve(np.concatenate([a[-k:], a, a[:k]]), w, 'valid')

def dtw(hg, hr, band=260, slope=0.35):
    """a monotone match of the real line's samples to the game's (both from the start line, 2 m apart): j(i)"""
    n = len(hg); INF = 1e18; D = np.full((n, n), INF); back = np.zeros((n, n), np.int8)
    c = lambda i, j: abs(math.atan2(math.sin(hg[i] - hr[j]), math.cos(hg[i] - hr[j])))
    D[0, 0] = c(0, 0)
    for i in range(n):
        for j in range(max(0, i - band), min(n, i + band + 1)):
            if i == 0 and j == 0: continue
            best = INF; b = 0
            if i and j and D[i - 1, j - 1] < best: best = D[i - 1, j - 1]; b = 0
            if i and D[i - 1, j] + slope < best: best = D[i - 1, j] + slope; b = 1
            if j and D[i, j - 1] + slope < best: best = D[i, j - 1] + slope; b = 2
            D[i, j] = best + c(i, j); back[i, j] = b
    i = j = n - 1; path = [(i, j)]
    while i or j:
        b = back[i, j]
        if b == 0: i -= 1; j -= 1
        elif b == 1: i -= 1
        else: j -= 1
        path.append((i, j))
    path.reverse(); J = np.zeros(n); cnt = np.zeros(n)
    for i, j in path: J[i] += j; cnt[i] += 1
    return J / cnt

class Warp:
    def __init__(self, G, R, step=12, side=(-40, -18, 18, 40), smoothing=2.0):
        """G, R: the game's and the real line from the start line, the same number of samples (2 m)"""
        self.G, self.R = G, R; n = len(G)
        hg, hr = smooth(heading(G), 6), smooth(heading(R), 6)
        hr = hr + round((hg[0] - hr[0]) / (2 * math.pi)) * 2 * math.pi
        self.J = dtw(hg, hr); self.J = np.maximum.accumulate(self.J)
        Jg = np.interp(np.arange(n), np.arange(n), smooth(self.J, 8)); Jg[:9] = self.J[:9]; Jg[-9:] = self.J[-9:]; self.Jg = np.maximum.accumulate(Jg)
        tg = np.stack([np.cos(heading(G)), np.sin(heading(G))], 1); ng = np.stack([-tg[:, 1], tg[:, 0]], 1)
        src, dst = [], []
        near = lambda L, p: float(np.min(np.hypot(L[:, 0] - p[0], L[:, 1] - p[1])))
        for i in range(0, n, step // 2):
            j = self.Jg[i]; j0 = int(j) % n; j1 = (j0 + 1) % n; f = j - int(j); r = R[j0] * (1 - f) + R[j1] * f
            tr = R[(j0 + 2) % n] - R[(j0 - 2) % n]; tr = tr / (np.hypot(*tr) or 1); nr = np.array([-tr[1], tr[0]])
            src.append(r); dst.append(G[i])
            if i % step: continue
            for o in side:   # a point beside the road, at its real distance from it; left out where another stretch of either line is nearer
                a, b = r + nr * o, G[i] + ng[i] * o   # (inside the hairpins, between the two quays: there the town is stretched or squeezed instead)
                if near(R, a) >= abs(o) * 0.92 and near(G, b) >= abs(o) * 0.92: src.append(a); dst.append(b)
        src, dst = np.array(src), np.array(dst)
        self.src, self.dst = src, dst
        self.f = RBFInterpolator(src, dst, kernel='thin_plate_spline', smoothing=smoothing)
    def __call__(self, P):
        P = np.atleast_2d(np.asarray(P, float)); return self.f(P)
    def jac(self, P, e=1.0):
        P = np.atleast_2d(np.asarray(P, float)); a = self.f(P + [e, 0]) - self.f(P - [e, 0]); b = self.f(P + [0, e]) - self.f(P - [0, e])
        return np.stack([a, b], 2) / (2 * e)   # [:, out, in]
    def turn(self, P):
        """the local turn (radians) and stretch of the map at P"""
        Jm = self.jac(P); a = Jm[:, 0, 0] + Jm[:, 1, 1]; b = Jm[:, 1, 0] - Jm[:, 0, 1]
        det = Jm[:, 0, 0] * Jm[:, 1, 1] - Jm[:, 0, 1] * Jm[:, 1, 0]
        return np.arctan2(b, a), np.sqrt(np.abs(det)), det

def load(os_json):
    d = json.load(open(os_json)); return np.array(d['game']), np.array(d['real'])
