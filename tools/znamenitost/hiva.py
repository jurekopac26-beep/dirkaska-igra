"""Hiva: the walls of the old town (Itchan Kala) with their round towers and four gates, and the two minarets inside, modelled in Blender
(bpy) from OpenStreetMap (tools/hiva/obzidje.py -> js/data/hiva.js) and the game's ground under them (tools/znamenitost/hiva-tla.mjs),
written as assets/landmarks/hiva.glb (near) and hiva-far.glb (the far level, from 700 m).
The game reads both with js/znamenitost.js; js/world-hiva.js then cuts them into sectors and lays its mud and brick textures over them.

  node tools/znamenitost/hiva-tla.mjs /tmp/tla.json
  python -I tools/znamenitost/hiva.py /tmp/tla.json        (python with bpy: pip install bpy)

The model (docs/proge/hiva.md lists the source of each measure): the mud-brick walls along OSM's outlines of their footprints, 9 m high
(OSM's height), their outer faces battered (steeper upwards) and a little uneven, a breastwork with close-set round-headed merlons and narrow
slits between them, the walkway behind it; where the road's barrier stands on OSM's outline, the foot stands just behind the barrier; the round battered towers at OSM's defensive towers; the four gates in baked brick inside their
footprints: a portal with a real pointed arch, the flanking towers where they are known (north, south, west), flat roofs with a low parapet
and the domes over the passages (six in a row on the long east gate); the two minarets after OSM's nodes: the short wide one in belts of
glazed tiles, the tall slender one in brick with bands of tiles, its lantern and small dome. No inscriptions, no flags, no statues.
The far level: the walls, the towers, the gates' blocks and the minarets, nothing smaller.
Coordinates: the game's (x, y, z) with y up and metres above the sea, relative to the walls' centre (x, z) (the game puts the model there).
Budget (docs/proge/hiva.md): <= 8 materials, <= 60k vertices; the far level well under the near one."""
import sys, os, json, math
import bpy
import numpy as np
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'landmarks')
D = json.load(open(sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else sys.argv[1]))
CX, CZ = D['FC']
X0, Z0, ST, NX, NZ, H = D['x0'], D['z0'], D['st'], D['nx'], D['nz'], D['h']
TAU = 2 * math.pi
# the two minarets (OSM nodes, the track's frame, as MINARETS in js/world-hiva.js): x, z, height of the shaft, base radius, kind. Their size
# after the published measurements (UNESCO's Itchan Kala listing and the encyclopaedias): the short one 29 m high, 14.2 m across at its foot;
# the tall one 56.6 m to the tip, 9.5 m across at its foot (its shaft to the gallery 48.8 m: the lantern, the dome and the tip add 7.8 m)
MINARETS = [(153.6, -109.7, 29.0, 7.1, 'short'), (332.6, 84.3, 48.8, 4.75, 'tall')]
# the walls in all (to the merlons' tips): OSM's height=9; the breastwork's top and the walkway behind it, the towers' rim
WALL_H, BREAST, WALK, RIM = 9.0, 7.9, 7.2, 8.5
MER_W, MER_STEP, MER_D = 1.5, 1.8, 0.6      # a merlon's width and depth, their spacing (the slits between them 0.3 m)

MATS = [('mud', (0.80, 0.68, 0.51)), ('mud_top', (0.84, 0.73, 0.57)), ('green', (0.17, 0.43, 0.36)), ('dark', (0.18, 0.14, 0.11)),
        ('turquoise', (0.24, 0.60, 0.58)), ('blue', (0.20, 0.42, 0.66)), ('white', (0.90, 0.88, 0.80)), ('brick', (0.71, 0.57, 0.42))]
M = {n: k for k, (n, _) in enumerate(MATS)}


def ground(x, z):
    fx, fz = (x - X0) / ST, (z - Z0) / ST
    i, j = max(0, min(NX - 2, int(math.floor(fx)))), max(0, min(NZ - 2, int(math.floor(fz))))
    u, v = max(0.0, min(1.0, fx - i)), max(0.0, min(1.0, fz - j))
    h = lambda a, b: H[b * NX + a]
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v


def ground_s(x, z, r=6.0):
    """the ground smoothed over r (the walls' tops follow it, not each bump under one foot)"""
    return sum(ground(x + dx * r, z + dz * r) for dx, dz in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (0.7, 0.7), (-0.7, 0.7), (0.7, -0.7), (-0.7, -0.7))) / 9


def gmin(pts, r=0.0):
    return min(ground(x + dx, z + dz) for (x, z) in pts for dx, dz in ((0, 0), (r, 0), (-r, 0), (0, r), (0, -r)))


BAR = D['bar']                                              # the road's middle every ~4 m: x, z, its right-hand normal, the barriers' distances left and right
KEEP = 0.75                                                 # the model's foot at least so far behind the barrier (docs/proge/hiva.md: the barrier stays)


def free(x, z):
    """does the point stand behind the road's barrier (or far from the road)?"""
    r = min(BAR, key=lambda r: (r[0] - x) ** 2 + (r[1] - z) ** 2); dx, dz = x - r[0], z - r[1]
    if dx * dx + dz * dz > 900: return True
    d = dx * r[2] + dz * r[3]; return abs(d) >= (r[5] if d > 0 else r[4]) + KEEP


def need(pts, v):
    """how far the points have to go along v until all of them stand behind the barrier"""
    t = 0.0
    while t < 8 and not all(free(x + v[0] * t, z + v[1] * t) for x, z in pts): t += 0.1
    return t


def noise(x, y, s=0):
    """a value noise in 0..1, the same on every run"""
    def r(i, j):
        n = math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453
        return n - math.floor(n)
    i, j = math.floor(x), math.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (r(i, j) * (1 - u) + r(i + 1, j) * u) * (1 - v) + (r(i, j + 1) * (1 - u) + r(i + 1, j + 1) * u) * v


def poly_pts(fl):
    """OSM's flat list as points, without the repeated last one of a closed outline; and whether it is closed"""
    P = [(fl[k], fl[k + 1]) for k in range(0, len(fl), 2)]
    closed = len(P) > 3 and math.hypot(P[0][0] - P[-1][0], P[0][1] - P[-1][1]) < 0.5
    return (P[:-1] if closed else P), closed


def area2(P):
    return sum(P[k - 1][0] * P[k][1] - P[k][0] * P[k - 1][1] for k in range(len(P)))


def ccw(P):
    """the outline wound so that (dz, -dx) of an edge points out of it"""
    return P if area2(P) > 0 else P[::-1]


def onormal(a, b):
    l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1.0
    return (b[1] - a[1]) / l, -(b[0] - a[0]) / l


def densify(P, step):
    out = []
    for k in range(len(P)):
        a, b = P[k], P[(k + 1) % len(P)]; n = max(1, math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / step))
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    return out


def insets(P, d):
    """for each corner of P (wound by ccw) the vector that moves it inwards by d (a number, or one per edge), its mitre held where the
    outline is too narrow: every edge keeps a quarter of its length"""
    n = len(P); dd = d if isinstance(d, list) else [d] * n; V = []
    for k in range(n):
        n1, n2 = onormal(P[k - 1], P[k]), onormal(P[k], P[(k + 1) % n]); d1, d2 = dd[k - 1], dd[k]
        det = n1[0] * n2[1] - n1[1] * n2[0]
        if abs(det) > 0.35: x, z = (d1 * n2[1] - d2 * n1[1]) / det, (n1[0] * d2 - n2[0] * d1) / det
        else:
            mx, mz = n1[0] + n2[0], n1[1] + n2[1]; ml = math.hypot(mx, mz) or 1.0; dm = (d1 + d2) / 2
            x, z = mx / ml * dm, mz / ml * dm
        l = math.hypot(x, z); f = min(1.0, 1.6 * max(d1, d2) / l) if l > 1e-6 else 0.0
        V.append([-x * f, -z * f])
    for _ in range(30):
        bad = False
        for k in range(n):
            j = (k + 1) % n; ex, ez = P[j][0] - P[k][0], P[j][1] - P[k][1]; l2 = ex * ex + ez * ez or 1.0
            if ((ex + V[j][0] - V[k][0]) * ex + (ez + V[j][1] - V[k][1]) * ez) / l2 < 0.25:
                for i in (k, j): V[i][0] *= 0.7; V[i][1] *= 0.7
                bad = True
        if not bad: break
    return V


class Mesh:
    """vertices in the game's frame (x, y up, z); faces as vertex lists with a material, flat or smooth (smooth ones share their vertices)"""
    def __init__(s): s.v, s.f, s.m, s.sm = [], [], [], []

    def add(s, p): s.v.append(p); return len(s.v) - 1

    def newell(s, ix):
        nx = ny = nz = 0.0
        for k in range(len(ix)):
            (ax, ay, az), (bx, by, bz) = s.v[ix[k]], s.v[ix[(k + 1) % len(ix)]]
            nx += (ay - by) * (az + bz); ny += (az - bz) * (ax + bx); nz += (ax - bx) * (ay + by)
        return nx, ny, nz

    def face(s, ix, mat, d, smooth=False):
        """a face of the vertices ix facing the direction d (its winding turned so: the game draws the front faces only)"""
        ix = [i for k, i in enumerate(ix) if i != ix[k - 1]]
        if len(ix) < 3: return
        n = s.newell(ix)
        if math.hypot(*n) < 2e-4: return
        if n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0: ix = ix[::-1]
        s.f.append(list(ix)); s.m.append(M[mat]); s.sm.append(smooth)

    def flat(s, ps, mat, d): s.face([s.add(p) for p in ps], mat, d)

    def ngon(s, ps, mat, up=1.0):
        """a level (or nearly level) face of any outline, cut into triangles here"""
        ix = [s.add(p) for p in ps]
        for t in tessellate_polygon([[Vector((p[0], p[2], 0.0)) for p in ps]]): s.face([ix[i] for i in t], mat, (0, up, 0), True)

    def strip(s, A, B, mat, d, smooth=True):
        """the skin between two columns of vertices (bottom to top), whatever their numbers of rows"""
        if len(A) == len(B):
            for i in range(len(A) - 1): s.face([A[i], B[i], B[i + 1], A[i + 1]], mat, d, smooth)
            return
        i = j = 0; ya, yb = [s.v[k][1] for k in A], [s.v[k][1] for k in B]
        fa = lambda i: (ya[i] - ya[0]) / ((ya[-1] - ya[0]) or 1.0); fb = lambda j: (yb[j] - yb[0]) / ((yb[-1] - yb[0]) or 1.0)
        while i < len(A) - 1 or j < len(B) - 1:
            if j == len(B) - 1 or (i < len(A) - 1 and fa(i + 1) <= fb(j + 1)): s.face([A[i], B[j], A[i + 1]], mat, d, smooth); i += 1
            else: s.face([A[i], B[j], B[j + 1]], mat, d, smooth); j += 1

    def box(s, c, ux, uz, lu, ln, y0, y1, mat, top=None):
        """an upright box: its middle c, lu long along (ux, uz) and ln across it, without its bottom"""
        nx, nz = -uz, ux; e = [(c[0] + ux * a * lu / 2 + nx * b * ln / 2, c[1] + uz * a * lu / 2 + nz * b * ln / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for k, d in enumerate(((-nx, 0, -nz), (ux, 0, uz), (nx, 0, nz), (-ux, 0, -uz))):
            (ax, az), (bx, bz) = e[k], e[(k + 1) % 4]; s.flat([(ax, y0, az), (bx, y0, bz), (bx, y1, bz), (ax, y1, az)], mat, d)
        s.flat([(x, y1, z) for x, z in e], top or mat, (0, 1, 0))

    def merlon(s, x, y, z, ux, uz, nx, nz, w, h, dep, mat, slit=True):
        """a round-headed merlon standing on y: its middle on the outer face, (ux, uz) along the wall, (nx, nz) out of it; closed, so that
        it throws a whole shadow; a narrow loophole in it"""
        fr = [(-0.5, 0), (-0.5, 0.56), (-0.33, 0.86), (0, 1), (0.33, 0.86), (0.5, 0.56), (0.5, 0)]; bk = [(-0.5, 0), (-0.38, 0.74), (0.38, 0.74), (0.5, 0)]
        F = [s.add((x + ux * a * w, y + b * h, z + uz * a * w)) for a, b in fr]
        B = [s.add((x + ux * a * w - nx * dep, y + b * h, z + uz * a * w - nz * dep)) for a, b in bk]
        o = (nx, 0, nz)
        s.face(F, mat, o); s.face(B, mat, (-nx, 0, -nz), True)     # the front flat, with a crisp edge; the rim rounded
        l, r = (-ux, 0.2, -uz), (ux, 0.2, uz); up = (0, 1, 0)
        s.face([F[0], F[1], B[0]], mat, l, True); s.face([F[1], B[1], B[0]], mat, l, True); s.face([F[1], F[2], B[1]], mat, l, True)
        s.face([F[6], F[5], B[3]], mat, r, True); s.face([F[5], B[2], B[3]], mat, r, True); s.face([F[5], F[4], B[2]], mat, r, True)
        s.face([F[2], F[3], B[1]], mat, up, True); s.face([F[3], F[4], B[2]], mat, up, True); s.face([F[3], B[1], B[2]], mat, up, True)
        if slit:
            q = [(-0.055, 0.2), (0.055, 0.2), (0.055, 0.62), (-0.055, 0.62)]
            s.flat([(x + ux * a * w + nx * 0.03, y + b * h, z + uz * a * w + nz * 0.03) for a, b in q], 'dark', o)

    def round(s, x, z, rows, n, mat, a0=0.0, smooth=True):
        """a round body: rows of (radius, height) from the bottom to the top (in or out, up or down); returns its last ring"""
        prev = None
        for k, (r, y) in enumerate(rows):
            ring = [s.add((x + r * math.cos(a0 + i * TAU / n), y, z + r * math.sin(a0 + i * TAU / n))) for i in range(n)]
            if prev:
                (r0, y0) = rows[k - 1]; dy, dr = y - y0, r - r0
                for i in range(n):
                    a = a0 + (i + 0.5) * TAU / n; j = (i + 1) % n
                    s.face([prev[i], prev[j], ring[j], ring[i]], mat, (math.cos(a) * dy, -dr, math.sin(a) * dy), smooth)
            prev = ring
        return prev

    def disc(s, x, y, z, r, n, mat, a0=0.0):
        c = s.add((x, y, z)); R = [s.add((x + r * math.cos(a0 + i * TAU / n), y, z + r * math.sin(a0 + i * TAU / n))) for i in range(n)]
        for i in range(n): s.face([c, R[i], R[(i + 1) % n]], mat, (0, 1, 0), True)

    def arch(s, cx, y, cz, ux, uz, nx, nz, w, h, mat):
        """a flat pointed arch (a doorway's outline) at cx, cz facing (nx, nz)"""
        c = archline(w, h); P = [(cx + ux * a, y + b, cz + uz * a) for a, b in c]
        ix = [s.add(p) for p in P]; n = len(ix)
        for k in range(n // 2): s.face([ix[k], ix[k + 1], ix[n - 2 - k], ix[n - 1 - k]], mat, (nx, 0, nz))


def archline(w, h, n=5):
    """the outline of a pointed arch (four-centred: its curve full below, straighter to the tip), from the left foot over the tip to the right one"""
    hs = h - w * 0.6; cur = [(w / 2 * (1 - t) ** 1.25 if t < 1 else 0.0, hs + (h - hs) * math.sin(t * math.pi / 2)) for t in [k / n for k in range(n + 1)]]
    left = [(-w / 2, 0.0)] + [(-a, b) for a, b in cur]; return left + [(-a, b) for a, b in left[:-1]][::-1]


# ---- the walls: the line of their outer foot, the thickness behind it, and the towers standing on it ----------------------------------------
def dist(a, b): return math.hypot(a[0] - b[0], a[1] - b[1])


def seg_near(p, a, b):
    """the nearest point to p on the segment a-b, and how far it is"""
    dx, dz = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dz * dz or 1.0
    t = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2)); q = (a[0] + dx * t, a[1] + dz * t); return q, dist(p, q)


def away(Q, c):
    """how much a line's right-hand normals (onormal) point away from c"""
    return sum(dist(a, b) * (onormal(a, b)[0] * ((a[0] + b[0]) / 2 - c[0]) + onormal(a, b)[1] * ((a[1] + b[1]) / 2 - c[1])) for a, b in zip(Q, Q[1:]))


def halves(P):
    """a wall's closed outline cut at its two short ends: the two long sides, each walked as the outline is"""
    n = len(P); L = [dist(P[k], P[(k + 1) % n]) for k in range(n)]; cum = [0.0]
    for l in L: cum.append(cum[-1] + l)
    T = cum[-1]; W = min(25.0, T / 8)
    def at(s):
        s %= T; k = max(i for i in range(n) if cum[i] <= s); t = (s - cum[k]) / (L[k] or 1.0); a, b = P[k], P[(k + 1) % n]
        return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
    ch = [dist(at(s - W), at(s + W)) for s in range(int(T))]; e1 = min(range(len(ch)), key=lambda s: ch[s])
    e2 = min((s for s in range(len(ch)) if min((s - e1) % T, (e1 - s) % T) > T / 4), key=lambda s: ch[s])
    lo, hi = sorted((e1, e2)); mid = [(cum[k] + cum[k + 1]) / 2 for k in range(n)]
    A = [k for k in range(n) if lo < mid[k] < hi]; B = [k for k in range(n) if mid[k] > hi] + [k for k in range(n) if mid[k] < lo]
    return [[P[k] for k in E] + [P[(E[-1] + 1) % n]] for E in (A, B)]


ARK = (150.0, -200.0)      # the middle of the old citadel by the west gate: its own two walls (OSM's lines 2 and 8) look out from it


def bulges(Q, nodes):
    """the line Q without the bulges OSM's outline makes round the towers; and those towers: their middle on the wall, the way they face,
    how far they reach out, sideways and back at the foot"""
    T = []; R = [Q[0]]; i = 0
    while i < len(Q) - 1:
        best = None
        for j in range(i + 2, min(len(Q), i + 8)):
            a, b = Q[i], Q[j]; c = dist(a, b)
            if c > 14 or c < 1: continue
            nx, nz = onormal(a, b); ds = [(p[0] - a[0]) * nx + (p[1] - a[1]) * nz for p in Q[i + 1:j]]; path = sum(dist(p, q) for p, q in zip(Q[i:j], Q[i + 1:j + 1]))
            if min(ds) > -0.6 and max(ds) > 1.9 and path > 1.35 * c and (best is None or c < best[1] * 1.15): best = (j, c, max(ds), (nx, nz))
        if best is None: i += 1; R.append(Q[i]); continue
        j, c, dep, o = best; a, b = Q[i], Q[j]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); tips = Q[i + 1:j]
        tm = (sum(p[0] for p in tips) / len(tips), sum(p[1] for p in tips) / len(tips))
        nd = min(nodes, key=lambda p: min(dist(p, tm), dist(p, m)), default=None)
        if nd and min(dist(nd, tm), dist(nd, m)) > 9: nd = None
        out = (nd[0] - m[0]) * o[0] + (nd[1] - m[1]) * o[1] if nd else 0.0
        if nd and out > 3.8:                                # a corner's bastion: round OSM's node, the wall runs out to it
            r = max(4.2, min(10.5, 0.93 * sum(dist(p, nd) for p in tips) / len(tips))); T.append((nd, o, r, r, r, nd)); R.append(nd)
        else: T.append((m, o, max(3.8, min(7.0, dep)), max(3.7, min(4.8, c / 2 + 0.3)), 2.6, nd))
        R.append(b); i = j
    return R, T


def lines():
    """every wall of OSM as the line of its outer foot (its outside where onormal points), the thickness at each of its points, its height;
    and all the round towers"""
    gates = [poly_pts(fl)[0] for h, fl in D['gates']]
    own = lambda p: any(seg_near(p, P[k - 1], P[k])[1] < 3.0 for P in gates for k in range(len(P)))
    nodes = [tuple(p) for p in D['towers'] if not own(p)]; W, T = [], []
    for w, (h, fl) in enumerate(D['cwall']):
        P, closed = poly_pts(fl); c = ARK if w in (2, 8) else (CX, CZ)
        if closed:
            a, b = halves(ccw(P)); Q, I = (a, b) if away(a, c) > away(b, c) else (b, a)
        else: Q, I = (P if away(P, c) > 0 else P[::-1]), None
        Q, t = bulges(Q, nodes); T += t
        if not closed:                                      # a wall drawn as one line: its middle; the outer foot 3.2 m before it
            V = [mitre(Q, k) for k in range(len(Q))]; Q = [(p[0] - v[0] * 3.2, p[1] - v[1] * 3.2) for p, v in zip(Q, V)]
        S = [Q[0]]                                          # long straight parts in pieces of up to 18 m: the top follows the ground
        for a, b in zip(Q, Q[1:]):
            n = max(1, math.ceil(dist(a, b) / 18)); S += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
        S = [p for k, p in enumerate(S) if k == 0 or dist(p, S[k - 1]) > 0.3]
        S = behind(S)
        th = [6.4 if I is None else max(5.0, min(8.5, min(seg_near(p, a, b)[1] for a, b in zip(I, I[1:])))) for p in S]     # UNESCO: 5-6 m thick
        W.append((S, th))
    for p in nodes:
        if any(t[5] == p for t in T): continue
        S, k = min(((S, k) for S, th in W for k in range(len(S) - 1)), key=lambda e: seg_near(p, e[0][e[1]], e[0][e[1] + 1])[1])
        T.append((seg_near(p, S[k], S[k + 1])[0], onormal(S[k], S[k + 1]), 4.4, 4.2, 2.6, p))
    for k, (c, o, A, B, C, p) in enumerate(T):               # and the towers whose foot would stand on the barrier
        t = need([(c[0] + o[0] * A * u - o[1] * B * v, c[1] + o[1] * A * u + o[0] * B * v) for u, v in ((math.cos(w * math.pi / 12), math.sin(w * math.pi / 12)) for w in range(-6, 7))], (-o[0], -o[1]))
        if t > 0: print('tower (%.0f, %.0f) moved in by %.1f m' % (*c, t)); T[k] = ((c[0] - o[0] * t, c[1] - o[1] * t), o, A, B, C, p)
    return W, T


def behind(S):
    """the line moved into the town where the road's barrier stands on it (the road is wider there than the street): smoothly, over 14 m"""
    if all(free(a[0] + (b[0] - a[0]) * i / 9, a[1] + (b[1] - a[1]) * i / 9) for a, b in zip(S, S[1:]) for i in range(10)): return S
    P = [S[0]]
    for a, b in zip(S, S[1:]):
        n = max(1, math.ceil(dist(a, b) / 4)); P += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    V = [mitre(P, k) for k in range(len(P))]; t = [need([p], v) for p, v in zip(P, V)]; at = [0.0]
    for a, b in zip(P, P[1:]): at.append(at[-1] + dist(a, b))
    bell = lambda d: 0.5 + 0.5 * math.cos(math.pi * min(1.0, abs(d) / 14)); q = [max(u * bell(s - r) for u, r in zip(t, at)) for s in at]
    print('behind the barrier: %d points, up to %.1f m' % (sum(u > 0 for u in t), max(q)))
    M = [(p[0] + v[0] * u, p[1] + v[1] * u) for p, v, u in zip(P, V, q)]; keep = {(round(p[0], 3), round(p[1], 3)) for p in S}
    return [p for k, p in enumerate(M) if q[k] > 0 or (round(P[k][0], 3), round(P[k][1], 3)) in keep]


def mitre(Q, k):
    """at the point k of an open line the vector that goes 1 m inwards from both its neighbours (at most 1.6 m long)"""
    n1 = onormal(Q[max(0, k - 1)], Q[max(1, k)]); n2 = onormal(Q[min(len(Q) - 2, k)], Q[min(len(Q) - 1, k + 1)])
    mx, mz = n1[0] + n2[0], n1[1] + n2[1]; l = math.hypot(mx, mz) or 1.0; f = min(1.6, 2 / l) / l
    return -mx * f, -mz * f


ROWS = [-1.5, 0.3, 1.5, 3.4, 5.5, BREAST]                   # the outer face's rows of vertices (metres above the ground)
BATTER = 1.2                                                # and how far its top stands back from its foot


def lean(h, top): return 1 - (1 - max(0.0, min(1.0, h / top))) ** 1.7


def wall(G, S, th, T, holes, detail):
    n = len(S); V = [mitre(S, k) for k in range(n)]; g = [ground_s(*p) for p in S]
    at = lambda k, d, y: (S[k][0] + V[k][0] * d, y, S[k][1] + V[k][1] * d)
    clear = lambda x, z, m: all(((x - c[0]) * o[0] + (z - c[1]) * o[1]) ** 2 / (A * 0.72 + m) ** 2 + ((x - c[0]) * o[1] - (z - c[1]) * o[0]) ** 2 / (B * 0.78 + m) ** 2 > 1 for c, o, A, B, C, _ in T) \
        and not any(inside(P, x, z) for P in holes)
    s = 0.0; last = None
    for k in range(n - 1):
        a, b = S[k], S[k + 1]; l = dist(a, b); ox, oz = onormal(a, b); o, u = (ox, 0.25, oz), ((b[0] - a[0]) / l, (b[1] - a[1]) / l); up = (0, 1, 0); i = (-ox, 0, -oz)
        if not detail:
            G.flat([(a[0], g[k] - 1.5, a[1]), (b[0], g[k + 1] - 1.5, b[1]), at(k + 1, BATTER, g[k + 1] + 8.4), at(k, BATTER, g[k] + 8.4)], 'mud', o)
            G.flat([at(k, BATTER, g[k] + 8.4), at(k + 1, BATTER, g[k + 1] + 8.4), at(k + 1, th[k + 1] - 0.7, g[k + 1] + WALK), at(k, th[k] - 0.7, g[k] + WALK)], 'mud_top', up)
            G.flat([at(k, th[k], g[k] - 1), at(k + 1, th[k + 1], g[k + 1] - 1), at(k + 1, th[k + 1] - 0.7, g[k + 1] + WALK), at(k, th[k] - 0.7, g[k] + WALK)], 'mud', i); continue
        # the outer face: a grid of columns, a little uneven (inwards only), its normals smooth along the wall but for the sharp corners
        m = max(1, round(l / 2.6)); cols = []
        for j in range(m + 1):
            f = j / m; x, z = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f; vx, vz = V[k][0] * (1 - f) + V[k + 1][0] * f, V[k][1] * (1 - f) + V[k + 1][1] * f
            gy, ty = ground(x, z), g[k] * (1 - f) + g[k + 1] * f + BREAST; c = []
            for h in ROWS:
                d = BATTER * lean(h, BREAST) + (0.22 * noise((s + l * f) / 3.3, h / 1.9, 5) * (1 - lean(h, BREAST) * 0.6) if 0 < h < BREAST else 0)
                c.append((x + vx * d, gy + h + (ty - gy - BREAST) * max(0.0, (h - 0.3) / (BREAST - 0.3)), z + vz * d))
            cols.append(c)
        turn = last and last[1][0] * ox + last[1][1] * oz > 0.82; C = [last[0]] if turn else [[G.add(p) for p in cols[0]]]
        C += [[G.add(p) for p in c] for c in cols[1:]]
        for A, B in zip(C, C[1:]): G.strip(A, B, 'mud', o)
        last = (C[-1], (ox, oz)); s += l
        q = [at(k, BATTER, g[k] + BREAST), at(k + 1, BATTER, g[k + 1] + BREAST), at(k + 1, BATTER + MER_D, g[k + 1] + BREAST), at(k, BATTER + MER_D, g[k] + BREAST)]
        G.flat(q, 'mud_top', up); w = [at(k, BATTER + MER_D, g[k] + WALK), at(k + 1, BATTER + MER_D, g[k + 1] + WALK)]; G.flat([q[3], q[2], w[1], w[0]], 'mud', i)
        e = [at(k + 1, th[k + 1] - 0.7, g[k + 1] + WALK), at(k, th[k] - 0.7, g[k] + WALK)]; G.flat([w[0], w[1], e[0], e[1]], 'mud_top', up)
        G.flat([e[1], e[0], at(k + 1, th[k + 1], g[k + 1] - 1), at(k, th[k], g[k] - 1)], 'mud', i)
        A, B = q[0], q[1]; L = dist((A[0], A[2]), (B[0], B[2])); N = int((L + 0.2) / MER_STEP)
        for j in range(N):
            f = (j + 0.5) / N; x, y, z = (A[r] + (B[r] - A[r]) * f for r in range(3))
            if clear(x, z, 0.75): G.merlon(x, y - 0.02, z, u[0], u[1], ox, oz, min(MER_W, L / N - 0.3), WALL_H - BREAST, MER_D, 'mud', noise(j * 3.7, k * 1.3) > 0.5)
    for k, d in ((0, -1), (n - 1, 1)):                      # the two ends (most of them stand against a gate or a tower)
        a, b = (S[0], S[1]) if k == 0 else (S[-2], S[-1]); l = dist(a, b); dr = ((b[0] - a[0]) / l * d, 0, (b[1] - a[1]) / l * d); t = th[k]
        G.flat([at(k, 0, g[k] - 1.5), at(k, BATTER, g[k] + BREAST), at(k, BATTER + MER_D, g[k] + BREAST), at(k, BATTER + MER_D, g[k] + WALK), at(k, t - 0.7, g[k] + WALK), at(k, t, g[k] - 1.5)], 'mud', dr)


def inside(P, x, z):
    c = False
    for k in range(len(P)):
        (ax, az), (bx, bz) = P[k - 1], P[k]
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: c = not c
    return c


def tower(G, t, detail):
    """a round battered tower of mud brick: its foot as far out as OSM's outline, its open platform behind a breastwork with merlons"""
    (x, z), (ox, oz), A, B, C, _ = t; big = A == C; g = ground_s(x + ox * A * 0.5, z + oz * A * 0.5); lx, lz = -oz, ox; n = 8 if not detail else 28 if B > 7 else 20 if B > 5 else 16
    def ring(h, d=0.0):                                     # the outline at a height: half an ellipse outside the wall, a shallower one behind
        f = lean(h, RIM); a = A - (0.13 if big else 0.36) * A * f - d; b = B - (0.13 if big else 0.2) * B * f - d; c = C - (0.13 * C * f if big else 0) - d; P = []
        for i in range(n):
            w = i * TAU / n; u, v = math.cos(w), math.sin(w); r = 0.16 * noise(i * 0.9, h / 2.1 + x, 9) if 0 < h < RIM and detail and not d else 0.0
            P.append((x + ox * u * ((a if u > 0 else c) - r) + lx * v * (b - r), z + oz * u * ((a if u > 0 else c) - r) + lz * v * (b - r), u, v))
        return P
    def skin(R0, R1, mat, s=1, smooth=True):
        for i in range(n):
            j = (i + 1) % n; w = (i + 0.5) * TAU / n; u, v = math.cos(w) * s, math.sin(w) * s; G.face([R0[i], R0[j], R1[j], R1[i]], mat, (ox * u + lx * v, 0.2, oz * u + lz * v), smooth)
    put = lambda h, d=0.0, y=None: [G.add((p[0], g + h if y is None else y, p[1])) for p in ring(h, d)]
    prev = None
    for h in ([-1.5, 0.3, 2.3, 5.0, RIM] if detail else [-1.5, RIM]):
        R = put(h); prev and skin(prev, R, 'mud'); prev = R
    y = g + RIM
    if not detail: c = G.add((x + ox * 0.4, y, z + oz * 0.4)); [G.face([c, prev[i], prev[(i + 1) % n]], 'mud_top', (0, 1, 0)) for i in range(n)]; return
    a, b = put(RIM), put(RIM, 0.55); [G.face([a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]], 'mud_top', (0, 1, 0), True) for i in range(n)]
    e, f = put(RIM, 0.55), put(RIM, 0.55, g + WALK + 0.1); skin(e, f, 'mud', -1); G.ngon([G.v[i] for i in put(RIM, 0.55, g + WALK + 0.1)], 'mud_top')
    P = [p for p in ring(RIM)]; per = [dist(P[i], P[(i + 1) % n]) for i in range(n)]; T = sum(per); half = T / 2 if big else 0.31 * T; N = int(2 * half / MER_STEP); pos = [(-half + (j + 0.5) * 2 * half / N) % T for j in range(N)]
    for j, q in enumerate(pos):
        i = 0
        while q > per[i]: q -= per[i]; i += 1
        p0, p1 = P[i], P[(i + 1) % n]; w = q / per[i]; px, pz = p0[0] + (p1[0] - p0[0]) * w, p0[1] + (p1[1] - p0[1]) * w; ux, uz = (p1[0] - p0[0]) / per[i], (p1[1] - p0[1]) / per[i]; nx, nz = uz, -ux
        if nx * (px - x - ox * 0.3) + nz * (pz - z - oz * 0.3) < 0: nx, nz = -nx, -nz
        G.merlon(px, y - 0.02, pz, ux, uz, nx, nz, 1.4, 1.05, 0.55, 'mud', j % 2 == 0)


# ---- the gates: baked brick inside OSM's footprints, each in its own frame: a metres out of the town, b along the wall -----------------------
class Frame:
    def __init__(s, c, p): l = math.hypot(*p); s.c, s.p = c, (p[0] / l, p[1] / l); s.q = (-s.p[1], s.p[0])
    def __call__(s, a, b): return s.c[0] + a * s.p[0] + b * s.q[0], s.c[1] + a * s.p[1] + b * s.q[1]


NORTH, SOUTH = Frame((423.0, -469.0), (0.391, -0.921)), Frame((296.8, 280.2), (-0.342, 0.94))
WEST, EAST = Frame((82.5, -147.2), (-0.934, -0.358)), Frame((502.7, 20.9), (0.921, 0.391))


def facade(G, A, B, y0, y1, arches=(), mat='brick'):
    """an upright wall from A to B (its outside where onormal points) with pointed arches cut into it, each (a point by its middle, width,
    height, the height of its foot, how deep it goes): the opening's own sides and its dark back
    (depth 0: only the hole, where a portal standing in front of the wall brings the opening through it)"""
    l = dist(A, B); ux, uz = (B[0] - A[0]) / l, (B[1] - A[1]) / l; nx, nz = onormal(A, B); P = lambda s, y, d=0.0: (A[0] + ux * s - nx * d, y, A[1] + uz * s - nz * d)
    L = [[(0, y0), (l, y0), (l, y1), (0, y1)]]
    for m, w, h, f, d in arches:
        s = (m[0] - A[0]) * ux + (m[1] - A[1]) * uz; c = [(s + a, f + b) for a, b in archline(w, h)]; L.append(c); n = len(c)
        if not d: continue
        e = [(G.add(P(a, b)), G.add(P(a, b, d))) for a, b in c]
        for k in range(n - 1):
            v = s - (c[k][0] + c[k + 1][0]) / 2; G.face([e[k][0], e[k + 1][0], e[k + 1][1], e[k][1]], mat, (ux * v, f + h * 0.4 - (c[k][1] + c[k + 1][1]) / 2, uz * v), True)
        G.flat([P(*c[0]), P(*c[-1]), P(*c[-1], d), P(*c[0], d)], 'mud_top', (0, 1, 0)); ix = [G.add(P(a, b, d)) for a, b in c]
        for k in range(n // 2): G.face([ix[k], ix[k + 1], ix[n - 2 - k], ix[n - 1 - k]], 'dark', (nx, 0, nz))
    if len(L) == 1: G.flat([P(a, b) for a, b in L[0]], mat, (nx, 0, nz)); return
    ix = [G.add(P(a, b)) for c in L for a, b in c]
    for t in tessellate_polygon([[Vector((a, b, 0.0)) for a, b in c] for c in L]): G.face([ix[i] for i in t], mat, (nx, 0, nz))


def body(G, F, P, y0, y1, arches=None, mat='brick', par=0.7, t=0.5):
    """a flat-roofed block over the outline P (F's frame, wound by ccw) with a low plain parapet; arches: for the edge from P[k] on"""
    Q = [F(*p) for p in P]; assert area2(Q) > 0; n = len(Q); V = insets(Q, t); I = [(q[0] + v[0], q[1] + v[1]) for q, v in zip(Q, V)]; up = (0, 1, 0)
    for k in range(n):
        j = (k + 1) % n; A, B, a, b = Q[k], Q[j], I[k], I[j]; nx, nz = onormal(A, B)
        facade(G, A, B, y0, y1, [(F(*m), *r) for m, *r in (arches or {}).get(k, ())], mat)
        G.flat([(A[0], y1, A[1]), (B[0], y1, B[1]), (b[0], y1, b[1]), (a[0], y1, a[1])], 'mud_top', up)
        G.flat([(a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y1 - par, b[1]), (a[0], y1 - par, a[1])], mat, (-nx, 0, -nz))
    G.ngon([(x, y1 - par, z) for x, z in I], 'mud_top')


def portal(G, F, a, b0, b1, y0, y1, arch, proud=0.45, side=1, pier=0.75, tiles=False):
    """a portal standing proud of the wall at a (side -1: on the town's side): a rectangular brick frame round a panel with the arch"""
    n = (F.p[0] * side, F.p[1] * side); u = F.q; mid = (b0 + b1) / 2; w = b1 - b0; o = a + side * proud
    A, B = F(o - side * 0.3, b0), F(o - side * 0.3, b1)
    if onormal(A, B)[0] * n[0] + onormal(A, B)[1] * n[1] < 0: A, B = B, A
    facade(G, A, B, y0, y1 - 0.2, [(F(o, mid), *arch)])
    for b, l, lo, hi in ((b0 + pier / 2, pier, y0, y1), (b1 - pier / 2, pier, y0, y1), (mid, w - 2 * pier, y1 - pier, y1)):
        G.box(F(o - side * 0.7, b), u[0], u[1], l, 1.4, lo, hi, 'brick', 'mud_top')
    G.box(F(a - side * 0.95, mid), u[0], u[1], w, 0.9, y1 - 1.6, y1 - 0.2, 'brick', 'mud_top')
    if tiles:                                               # the glazed tiles of the source: one narrow band over the arch
        for lo, hi, m in ((0.62, 0.5, 'blue'), (0.5, 0.26, 'turquoise'), (0.26, 0.14, 'blue')):
            e = [F(o + side * 0.03, b0 + 0.25), F(o + side * 0.03, b1 - 0.25)]; G.flat([(e[0][0], y1 - lo, e[0][1]), (e[1][0], y1 - lo, e[1][1]), (e[1][0], y1 - hi, e[1][1]), (e[0][0], y1 - hi, e[0][1])], m, (n[0], 0, n[1]))


def dome(G, F, a, b, y, r, h=0.72, n=16, hole=0.32):
    """a brick dome over a passage or a room on its low ring, with the opening for light at the top"""
    x, z = F(a, b); R = [(r + 0.22, y - 0.1), (r + 0.22, y + 0.3), (r, y + 0.42)]
    for k in range(1, 6): w = k / 5 * 1.42; R.append((max(hole, r * math.cos(w)), y + 0.42 + r * h * math.sin(w)))
    G.round(x, z, R[:2], n, 'brick'); G.round(x, z, R[1:3], n, 'mud_top'); G.round(x, z, R[2:], n, 'brick'); G.disc(x, R[-1][1] + 0.01, z, hole, 8, 'dark')


def drum(G, F, a, b, r, y0, y1, n=18):
    """a gate's round brick tower: battered, with a plain rim round its open top"""
    x, z = F(a, b); h = y1 - y0; v = (-F.p[0], -F.p[1]); t = need([(x + r * math.cos(k * TAU / 16), z + r * math.sin(k * TAU / 16)) for k in range(16)], v)
    if t > 0: print('gate tower (%.0f, %.0f) moved in by %.1f m' % (x, z, t)); x += v[0] * t; z += v[1] * t
    G.round(x, z, [(r, y0 - 1.5), (r, y0 + 0.3), (r * 0.93, y0 + h * 0.5), (r * 0.88, y1 - 0.75)], n, 'brick')
    G.round(x, z, [(r * 0.88, y1 - 0.75), (r * 0.95, y1 - 0.6), (r * 0.95, y1)], n, 'brick', smooth=False)
    G.round(x, z, [(r * 0.95, y1), (r * 0.95 - 0.42, y1)], n, 'mud_top'); G.round(x, z, [(r * 0.95 - 0.42, y1), (r * 0.95 - 0.42, y1 - 0.75)], n, 'brick'); G.disc(x, y1 - 0.75, z, r * 0.95 - 0.42, n, 'mud_top')


def gates(G, detail):
    if not detail:
        for (h, fl), top in zip(D['gates'], (8.5, 9.5, 9.5, 10.0)):
            P = ccw(poly_pts(fl)[0]); g = gmin(P)
            for k in range(len(P)): facade(G, P[k - 1], P[k], g - 1.5, g + top)
            G.ngon([(x, g + top, z) for x, z in P], 'mud_top')
        return
    floor = lambda F, a, b: ground(*F(a, b))
    # north: 8.5 m high, a gallery over the passage, a tower on each side of it
    F = NORTH; y = gmin([F(a, b) for a, b in ((10, -7), (11, 9), (-5, 9), (-5, -8))]); P = [(9.6, -7.8), (11.5, 9.9), (-5.4, 10.1), (-6.3, 7.1), (-1.8, 5.7), (-2.3, -3.7), (-5.3, -4.0), (-6.2, -9.2)]
    f = floor(F, 11, 1) - 0.25; f2 = floor(F, -2.4, 1) - 0.25; line = lambda b: 9.6 + (b + 7.8) / 17.7 * 1.9
    body(G, F, P, y - 1.5, y + 8.0, {0: [((10.5, 1.0), 4.2, 5.2, f, 3.0)] + [((10.5, b), 1.25, 1.75, y + 5.75, 0.9) for b in (-1.4, 0.2, 1.8, 3.4)], 4: [((-2, 1.0), 4.2, 5.2, f2, 3.0)]})
    for a, b in ((8.5, -5.1), (10.2, 7.3)): drum(G, F, a, b, 2.55, y, y + 8.5)
    # south: 19.7 x 17.0 m in plan, 10.0 m at the towers and 9.3 m on the roof, the arch 4.83 m wide, two domes over the passage; the
    # rest of OSM's footprint is the mud-brick wall on both its sides
    F = SOUTH; y = gmin([F(a, b) for a, b in ((4, 11), (3, -8), (-9, -8), (-9, 9), (6, 7), (6, -4))]); f = floor(F, 5, 1) - 0.25; f2 = floor(F, -10, 1) - 0.25
    P = [(2.65, -8.6), (3.5, -5.6), (4.3, -2.2), (4.4, 4.3), (4.2, 11.1), (-8.75, 11.1), (-9.95, 9.5), (-9.95, -8.6)]
    body(G, F, P, y - 1.5, y + 9.3, {2: [((4.4, 1.05), 4.83, 6.6, f, 3.0)], 6: [((-9.95, 1.05), 4.83, 6.6, f2, 3.0)]})
    for a, b in ((4.5, -3.8), (4.6, 6.7)): drum(G, F, a, b, 2.5, y, y + 10.0)
    for a in (-0.6, -6.4): dome(G, F, a, 1.05, y + 8.6, 2.45)
    for P, E in (([(4.2, 11.1), (4.2, 14.0), (-3.7, 15.2), (-5.4, 15.4), (-8.75, 11.1)], (0,)), ([(2.65, -8.6), (-9.95, -8.6), (-10.0, -9.4), (-7.1, -13.7), (-5.2, -16.5), (-2.6, -17.1), (1.1, -14.1)], (6,))):
        body(G, F, P, y - 1.5, y + BREAST, None, 'mud')
        for k in E:
            A, B = F(*P[k]), F(*P[(k + 1) % len(P)]); l = dist(A, B); n = int(l / MER_STEP); nx, nz = onormal(A, B)
            for i in range(n): t = (i + 0.5) / n; G.merlon(A[0] + (B[0] - A[0]) * t, y + BREAST - 0.02, A[1] + (B[1] - A[1]) * t, (B[0] - A[0]) / l, (B[1] - A[1]) / l, nx, nz, min(MER_W, l / n - 0.3), WALL_H - BREAST, MER_D, 'mud')
    # west: two large domes over the passage, four small ones over the rooms beside it, two round towers with a gallery between them
    F = WEST; y = gmin([F(a, b) for a, b in ((2, 0), (3, 6), (3, -7), (-11, 6), (-11, -6))]); f = floor(F, 2.5, 0) - 0.25; f2 = floor(F, -11.5, 0) - 0.25
    P = [(1.2, -6.85), (2.1, -3.6), (2.1, 3.3), (0.9, 6.55), (-11.35, 6.75), (-11.3, -6.7)]
    body(G, F, P, y - 1.5, y + 9.2, {1: [((2.1, -0.15), 4.4, 5.9, f, 3.0)] + [((2.1, b), 1.2, 1.75, y + 6.55, 0.9) for b in (-2.55, -0.95, 0.65, 2.25)], 4: [((-11.3, -0.15), 4.4, 5.9, f2, 3.0)]})
    for a, b in ((2.55, -5.95), (2.7, 5.3)): drum(G, F, a, b, 2.3, y, y + 10.0)
    for a in (-1.7, -7.9): dome(G, F, a, -0.15, y + 8.5, 2.35)
    for a in (-2.4, -8.6):
        for b in (-4.9, 4.6): dome(G, F, a, b, y + 8.5, 1.25, 0.62, 12, 0.2)
    # east: the long hall (51.8 x 17.5 m in the source, 47 x 16 in OSM) with a portal at each end and six domes in a row over the passage
    F = EAST; y = gmin([F(a, b) for a, b in ((22, -7), (22, 4), (-10, 7), (-22, 0), (-22, -8), (0, 7), (0, -8))]); top = y + 10.0
    P = [(22.4, -8.4), (22.85, 3.9), (20.7, 7.2), (-10.7, 7.85), (-10.6, 2.4), (-23.1, 0.9), (-22.45, -8.45)]; ax = lambda a: -3.8 + (a + 23.1) / 46.3 * 1.7
    f, f2 = floor(F, 24, -2) - 0.25, floor(F, -24, -4) - 0.25
    body(G, F, P, y - 1.5, top, {0: [((22.62, ax(23)), 5.2, 7.5, f, 0)], 5: [((-22.78, ax(-23)), 4.8, 7.1, f2, 0)]}, par=0.9)
    portal(G, F, 22.55, ax(23) - 5.6, ax(23) + 5.6, y - 1.5, top + 0.9, (5.0, 7.4, f, 3.0), 0.6, 1, 0.9, True)
    portal(G, F, -22.85, ax(-23) - 4.1, ax(-23) + 4.1, y - 1.5, top + 0.6, (4.6, 7.0, f2, 3.0), 0.35, -1)
    for k, r in enumerate((2.25, 2.6, 2.6, 2.6, 2.6, 2.25)): a = -18.6 + 7.35 * k; dome(G, F, a, ax(a), top - 0.9, r)


def minaret(G, x, z, h, r0, kind, detail):
    """the short one: belts of glazed tiles, wide and narrow, white, green and turquoise, unfinished flat top; the tall one: brick with bands
    of tiles, narrowing to the gallery, its lantern with arches, the small dome"""
    g = ground(x, z); n = 24 if detail else 12; r1 = r0 * (0.78 if kind == 'short' else 0.5); R = lambda t: r0 + (r1 - r0) * t
    if kind == 'short': S = [(2.7, 'turquoise'), (0.3, 'white'), (0.8, 'green'), (0.3, 'white'), (2.0, 'green'), (0.3, 'white'), (0.6, 'turquoise'), (0.3, 'white')]
    else: S = [(3.4, 'brick'), (0.35, 'blue'), (0.25, 'white'), (0.7, 'turquoise'), (0.25, 'white'), (0.35, 'blue')]
    if not detail: S = [(sum(a for a, _ in S) * 0.6, S[0][1]), (sum(a for a, _ in S) * 0.4, 'green' if kind == 'short' else 'turquoise')]
    y = -1.5; k = 0; end = h - (0.8 if kind == 'short' else 0.4)
    while y < end - 1e-6:
        d, m = S[k % len(S)]; e = min(end, (0.0 if k == 0 else y) + d); G.round(x, z, [(R(max(0.0, y) / h), g + y), (R(e / h), g + e)], n, m); y = e; k += 1
    if kind == 'short': G.round(x, z, [(r1 * 1.03, g + end), (r1 * 1.03, g + h)], n, 'white'); G.disc(x, g + h, z, r1 * 1.03, n, 'mud_top'); return
    G.round(x, z, [(r1, g + end), (r1 * 1.55, g + h), (r1 * 1.55, g + h + 0.9), (r1 * 1.4, g + h + 0.9), (r1 * 1.4, g + h)], n, 'brick', smooth=False); G.disc(x, g + h, z, r1 * 1.4, n, 'mud_top')
    r = r1 * 0.85; G.round(x, z, [(r, g + h), (r, g + h + 4.2), (r * 1.12, g + h + 4.4)], n, 'brick'); G.round(x, z, [(r * 1.12, g + h + 4.4), (r * 1.0, g + h + 5.2), (r * 0.72, g + h + 6.2), (r * 0.36, g + h + 6.9), (0.08, g + h + 7.8)], n, 'turquoise')
    for i in range(8 if detail else 0): w = (i + 0.5) * TAU / 8; u, v = math.cos(w), math.sin(w); G.arch(x + u * (r + 0.03), g + h + 0.6, z + v * (r + 0.03), -v, u, u, v, r * 0.5, 2.8, 'dark')


def build(detail):
    G = Mesh(); W, T = lines(); holes = [poly_pts(fl)[0] for h, fl in D['gates']]
    for S, th in W: wall(G, S, th, T, holes, detail)
    for t in T: tower(G, t, detail)
    gates(G, detail)
    for m in MINARETS: minaret(G, *m, detail)
    return G, len(W), len(T)


def to_blender(G, name):
    import bmesh
    me = bpy.data.meshes.new(name); me.from_pydata([(x - CX, -(z - CZ), y) for x, y, z in G.v], [], G.f)
    for n, col in MATS:
        mt = bpy.data.materials.get(n) or bpy.data.materials.new(n); mt.diffuse_color = (*col, 1.0); mt.use_nodes = True
        bs = mt.node_tree.nodes.get('Principled BSDF')
        if bs: bs.inputs['Base Color'].default_value = (*col, 1.0); bs.inputs['Roughness'].default_value = 0.9
        me.materials.append(mt)
    assert len(me.polygons) == len(G.m)
    for p, m, s in zip(me.polygons, G.m, G.sm): p.material_index = m; p.use_smooth = s
    me.validate(); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3], quad_method='SHORT_EDGE', ngon_method='EAR_CLIP')
    loose = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=loose, context='VERTS'); bm.to_mesh(me); bm.free(); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob


def export(ob, path):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_texcoords=False, export_normals=True, export_tangents=False, export_materials='EXPORT',
                              export_cameras=False, export_lights=False, export_extras=False, export_animations=False)


if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); os.makedirs(OUT, exist_ok=True)
    for detail, fn in ((True, 'hiva.glb'), (False, 'hiva-far.glb')):
        G, nw, nt = build(detail); ob = to_blender(G, 'hiva' if detail else 'hiva_far'); p = os.path.join(OUT, fn); export(ob, p)
        print(fn, 'walls', nw, 'towers', nt, 'vertices', len(ob.data.vertices), 'triangles', len(ob.data.polygons), 'bytes', os.path.getsize(p))
