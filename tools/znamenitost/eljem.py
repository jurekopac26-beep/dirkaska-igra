"""El Jem: the Roman amphitheatre of the 3rd century, built from its OSM outline and the game's ground under it
(tools/znamenitost/eljem-tla.mjs), written as assets/landmarks/eljem.glb (near) and eljem-far.glb (the far level, from 420 m).
The game reads both with js/znamenitost.js (one draw call each; positions, normals and vertex colours, no textures: the stone's courses
are laid on in js/world-eljem.js, ejKamen).

  node tools/znamenitost/eljem-tla.mjs /tmp/tla.json
  python3 -I tools/znamenitost/eljem.py /tmp/tla.json        (plain Python, nothing to install)

The model: the ellipse fitted to the outline, 64 bays round it (6.8 m each). A whole bay: three storeys of round arches with their
voussoirs, a half-column with its capital on each pier, a two-step entablature over each storey, the gallery behind, the uneven stump of
the attic with its small windows. The wall inside the shell, the slopes of the lost seats, the ring over the arena, the arena with its pit.
What stands where was read off two openly licensed photos (docs/zasluge/eljem.md), to about 15 degrees: the shell whole on the
south, west and east; to the north-east only the inner wall; to the north the breach (stumps of the piers, low radial walls, rubble),
then a piece of the full shell, then a second gap. Heights: 36 m to the top of the attic, the storeys measured on the front photo.
No inscriptions, no statues, no people.
Coordinates: the game's (x, y, z), y up, metres above the sea, about the amphitheatre's centre (x, z) (the game puts the model there).
Budget: one material, <= 60k vertices; the far level well under the near one."""
import sys, os, json, math, random, struct

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'landmarks')
D = json.load(open(sys.argv[1]))
PTS, (CX, CZ) = [tuple(p) for p in D['pts']], D['FC']
if PTS[0] == PTS[-1]: PTS = PTS[:-1]
X0, Z0, ST, NX, NZ, H = D['x0'], D['z0'], D['st'], D['nx'], D['nz'], D['h']

# (albedo; in the day's light a sunlit face comes out about 1.3 times as light, less in blue)
STONE, PALE, OLD, SAND, DARK = (.81, .70, .72), (.89, .775, .79), (.74, .64, .645), (.79, .685, .655), (.19, .155, .135)
UP = (0, 1, 0)


def ground(x, z):
    fx, fz = (x - X0) / ST, (z - Z0) / ST
    i, j = max(0, min(NX - 2, int(math.floor(fx)))), max(0, min(NZ - 2, int(math.floor(fz))))
    u, v = max(0.0, min(1.0, fx - i)), max(0.0, min(1.0, fz - j))
    h = lambda a, b: H[b * NX + a]
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v


# ---- the ellipse: the conic through the outline's points, least squares ----
def conic(P):
    mx, mz = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P)
    R = [[x * x, x * z, z * z, x, z] for x, z in (((a - mx) / 70, (b - mz) / 70) for a, b in P)]
    A = [[sum(r[i] * r[j] for r in R) for j in range(5)] + [sum(r[i] for r in R)] for i in range(5)]
    for i in range(5):
        p = max(range(i, 5), key=lambda k: abs(A[k][i])); A[i], A[p] = A[p], A[i]
        for k in range(5):
            if k != i:
                f = A[k][i] / A[i][i]; A[k] = [u - f * v for u, v in zip(A[k], A[i])]
    a, b, c, d, e = [A[i][5] / A[i][i] for i in range(5)]
    q = 4 * a * c - b * b; x, z = (b * e - 2 * c * d) / q, (b * d - 2 * a * e) / q
    k = 1 + a * x * x + b * x * z + c * z * z; t = 0.5 * math.atan2(b, a - c)
    ax = lambda s: 70 * math.sqrt(k / (a * math.cos(s) ** 2 + b * math.cos(s) * math.sin(s) + c * math.sin(s) ** 2))
    if ax(t) < ax(t + math.pi / 2): t -= math.pi / 2 if t > 0 else -math.pi / 2
    return mx + 70 * x, mz + 70 * z, t, ax(t), ax(t + math.pi / 2)


EX, EZ, ANG, EA, EB = conic(PTS)
EA, EB = EA - 0.6, EB - 0.6                 # (the outline runs round the feet of the half-columns)
UX, UZ, VX, VZ = math.cos(ANG), math.sin(ANG), -math.sin(ANG), math.cos(ANG)
AA, AB = 32.5, 19.5                         # (the arena, 65 by 39 m)
Y0 = sum(ground(x, z) for x, z in PTS) / len(PTS)


def E(t, a, b):
    return (EX + UX * a * math.cos(t) + VX * b * math.sin(t), EZ + UZ * a * math.cos(t) + VZ * b * math.sin(t))


def En(t, a, b):
    nx, nz = UX * math.cos(t) / a + VX * math.sin(t) / b, UZ * math.cos(t) / a + VZ * math.sin(t) / b
    l = math.hypot(nx, nz); return nx / l, nz / l


def even_t(n):
    """n parameters round the outer ellipse at equal lengths of its rim (the bays of equal width)"""
    K = 4000; cum = [0.0]; prev = E(0, EA, EB)
    for k in range(1, K + 1):
        p = E(2 * math.pi * k / K, EA, EB); cum.append(cum[-1] + math.hypot(p[0] - prev[0], p[1] - prev[1])); prev = p
    out, j = [], 0
    for q in range(n):
        s = cum[-1] * q / n
        while cum[j + 1] < s: j += 1
        f = (s - cum[j]) / ((cum[j + 1] - cum[j]) or 1); out.append(2 * math.pi * (j + f) / K)
    return out


NB, RING, TW, DC, DI = 64, 42.0, 2.6, 6.2, 8.0   # bays; facade to arena; the shell's thickness; the inner wall's two faces
TS = even_t(NB)
# each storey: foot, top, the sill over the foot, half the opening, the arch's crown over the foot
ST3 = [(0.0, 11.2, 0.06, 1.55, 7.8), (11.2, 21.6, 1.6, 1.5, 7.4), (21.6, 31.0, 1.9, 1.45, 6.6)]


def part(phi):
    """what stands at the angle phi (degrees: 0 east, 90 south, -90 north)"""
    if -58 < phi <= -25: return 'core'
    if -113 < phi <= -58 or -178 <= phi <= -148: return 'gap'
    return 'rest' if -148 < phi <= -113 else 'full'


# ---- noise ----
def h3(i, j, k):
    n = (i * 374761393 + j * 668265263 + k * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1103515245) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535


def vn(x, y, z):
    i, j, k = math.floor(x), math.floor(y), math.floor(z)
    u, v, w = (a * a * (3 - 2 * a) for a in (x - i, y - j, z - k)); r = 0.0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                r += h3(i + a, j + b, k + c) * (u if a else 1 - u) * (v if b else 1 - v) * (w if c else 1 - w)
    return r


lerp = lambda a, b, f: a + (b - a) * f


def tone(p, col, sh):
    """the weathering: large lighter and darker patches, a dusty foot"""
    b, y = vn(p[0] * .13, p[1] * .2, p[2] * .13), p[1] - Y0
    f = sh * (.86 + .28 * b) * (1 if y > 1.5 else .9 + .1 * max(0.0, y) / 1.5)
    return tuple(max(0.0, min(1.0, c * f * q)) for c, q in zip(col, (.985 + .03 * b, 1, 1.03 - .06 * b)))


class G:
    """triangles with a normal and a colour at each corner, equal corners joined"""
    def __init__(s): s.v, s.i, s.key = [], [], {}

    def at(s, p, n, c):
        k = (tuple(round(a, 3) for a in p), tuple(int(round(a * 127)) for a in n), tuple(int(round(a * 255)) for a in c))
        if k not in s.key: s.key[k] = len(s.v); s.v.append(k)
        return s.key[k]

    def poly(s, ps, col, out, sh=1.0, ns=None):
        """a flat polygon (a fan from its first corner) facing along out; sh its shade, one or one per corner; ns its own normals"""
        n = [0.0, 0.0, 0.0]
        for k, a in enumerate(ps):
            b = ps[(k + 1) % len(ps)]
            n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1])
        l = math.sqrt(sum(a * a for a in n))
        if l < 1e-5: return
        n = [a / l for a in n]; idx = list(range(len(ps)))
        sh = list(sh) if isinstance(sh, (list, tuple)) else [sh] * len(ps)
        if sum(a * b for a, b in zip(n, out)) < 0: n = [-a for a in n]; idx = idx[:1] + idx[:0:-1]
        q = [s.at(ps[k], ns[k] if ns else n, tone(ps[k], col, sh[k])) for k in idx]
        for k in range(1, len(q) - 1): s.i += [q[0], q[k], q[k + 1]]


class Bay:
    """one of the 64 flat panels of the facade; p(f, y, d): f along it 0..1, y over the ground, d metres in from the face"""
    def __init__(s, k):
        s.k, s.t0, s.t1 = k, TS[k], TS[k + 1] if k < NB - 1 else 2 * math.pi
        t = (s.t0 + s.t1) / 2
        s.a, s.b, s.na, s.nb = E(s.t0, EA, EB), E(s.t1, EA, EB), En(s.t0, EA, EB), En(s.t1, EA, EB)
        dx, dz = s.b[0] - s.a[0], s.b[1] - s.a[1]
        s.W = math.hypot(dx, dz); s.T = (dx / s.W, 0, dz / s.W); s.T_ = (-s.T[0], 0, -s.T[2])
        m = En(t, EA, EB); s.o, s.i = (m[0], 0, m[1]), (-m[0], 0, -m[1])
        x, z = E(t, EA, EB); s.phi = math.degrees(math.atan2(z - EZ, x - EX)); s.part = part(s.phi)
        s.det = -75 < s.phi < 130           # (the sides the road passes)

    def p(s, f, y, d=0.0):
        if d > DI:
            w = d / RING; x, z = E(lerp(s.t0, s.t1, f), lerp(EA, AA, w), lerp(EB, AB, w)); return (x, Y0 + y, z)
        return (lerp(s.a[0] - s.na[0] * d, s.b[0] - s.nb[0] * d, f), Y0 + y, lerp(s.a[1] - s.na[1] * d, s.b[1] - s.nb[1] * d, f))

    def face(s, g, f0, f1, y0, y1, d, col, sh=1.0, inward=False):
        g.poly([s.p(f0, y0, d), s.p(f1, y0, d), s.p(f1, y1, d), s.p(f0, y1, d)], col, s.i if inward else s.o, sh)

    def flat(s, g, f0, f1, y, d0, d1, col, sh=1.0, out=UP):
        g.poly([s.p(f0, y, d0), s.p(f1, y, d0), s.p(f1, y, d1), s.p(f0, y, d1)], col, out, sh)

    def side(s, g, f, y0, y1, d0, d1, col, right, sh=1.0):
        g.poly([s.p(f, y0, d0), s.p(f, y0, d1), s.p(f, y1, d1), s.p(f, y1, d0)], col, s.T if right else s.T_, sh)

    def block(s, g, f0, f1, y0, y1, d0, d1, col, sh=1.0, faces='fbtlr'):
        if 'f' in faces: s.face(g, f0, f1, y0, y1, d0, col, sh)
        if 'b' in faces: s.face(g, f0, f1, y0, y1, d1, col, sh, True)
        if 't' in faces: s.flat(g, f0, f1, y1, d0, d1, col, sh)
        if 'l' in faces: s.side(g, f0, y0, y1, d0, d1, col, False, sh)
        if 'r' in faces: s.side(g, f1, y0, y1, d0, d1, col, True, sh)

    def hole(s, g, hw, y0, yc, d, sh=1.0, inward=False, n=4):
        """a dark arched opening painted on a wall behind"""
        A = [math.pi * k / n for k in range(n + 1)]
        g.poly([s.p(.5 - hw / s.W, y0, d), s.p(.5 + hw / s.W, y0, d)] + [s.p(.5 + hw * math.cos(a) / s.W, yc - hw + hw * math.sin(a), d) for a in A],
               DARK, s.i if inward else s.o, sh)


def arched(g, B, b, top, bs, r, yc, d, th, seg, ring, dk=.42, col=STONE):
    """a wall from b to top pierced by a round arch: its sill bs, half its opening r, its crown yc; its face at d, its reveal th deep"""
    W, o, ys = B.W, B.o, yc - r
    fi, fo, h, p = .5 - r / W, .5 - (r + ring) / W, seg // 2, (lambda f, y, e=0.0: B.p(f, y, d + e))
    b0 = b if bs - b < .1 or b < -.5 else bs
    if b0 == bs: B.face(g, 0, 1, b, bs, d, col, [.9, .9, 1, 1])
    B.flat(g, fi, 1 - fi, bs, d, d + th, col, [1, 1, .6, .6])
    A = [math.pi * k / seg for k in range(seg + 1)]
    inn, ou = [[(.5 - q * math.cos(a) / W, ys + q * math.sin(a)) for a in A] for q in (r, r + ring)]
    for k in range(seg):
        g.poly([p(*ou[k]), p(*ou[k + 1]), p(*inn[k + 1]), p(*inn[k])], PALE, o, 1.05 if k % 2 else .9)
        m = (A[k] + A[k + 1]) / 2; c = (B.T[0] * math.cos(m), -math.sin(m), B.T[2] * math.cos(m))
        g.poly([p(*inn[k]), p(*inn[k + 1]), p(*inn[k + 1], th), p(*inn[k], th)], col, c, [.8, .8, dk, dk])
    for q in (0, 1):
        F = (lambda f: f) if q == 0 else (lambda f: 1 - f)
        O = ou[:h + 1] if q == 0 else ou[:h - 1:-1]
        g.poly([p(F(0), b0), p(F(fo), b0), p(F(fo), ys), p(F(0), ys)], col, o)
        g.poly([p(F(fo), b0), p(F(fi), b0), p(F(fi), ys), p(F(fo), ys)], PALE, o, .95)
        g.poly([p(F(fi), b0), p(F(fi), ys), p(F(fi), ys, th), p(F(fi), b0, th)], col, B.T if q == 0 else B.T_, [.88, .84, .45, .42])
        g.poly([p(F(0), top), p(F(0), ys)] + [p(*w) for w in O] + [p(.5, top)], col, o, [.86, 1] + [1] * (h + 1) + [.86])


def fin(g, B, d0, d1, y0, y1, hw, col=OLD, sh=1.0, faces='fbt', y1b=None):
    """a block on the pier line at the bay's start, d0..d1 in from the face (negative: out of it), its half-width hw"""
    (ax, az), (nx, nz) = B.a, B.na; tx, tz = -nz, nx; e = y1 if y1b is None else y1b; f = [.8 * sh, .8 * sh, sh, sh]
    q = lambda s, d, y: (ax - nx * d + tx * s, Y0 + y, az - nz * d + tz * s)
    if 'f' in faces: g.poly([q(-hw, d0, y0), q(hw, d0, y0), q(hw, d0, y1), q(-hw, d0, y1)], col, (nx, 0, nz), f)
    if 'b' in faces: g.poly([q(-hw, d1, y0), q(hw, d1, y0), q(hw, d1, e), q(-hw, d1, e)], col, (-nx, 0, -nz), f)
    for s in (-1, 1): g.poly([q(s * hw, d0, y0), q(s * hw, d1, y0), q(s * hw, d1, e), q(s * hw, d0, y1)], col, (tx * s, 0, tz * s), f)
    if 't' in faces: g.poly([q(-hw, d0, y1), q(hw, d0, y1), q(hw, d1, e), q(-hw, d1, e)], col, UP, sh)


def column(g, B, y0, ye, n, base):
    """a half-column on the pier line: its pedestal, the shaft, the flared capital and the slab over it"""
    (ax, az), (nx, nz) = B.a, B.na; tx, tz = -nz, nx
    A = [math.pi * (k / n - .5) for k in range(n + 1)]
    P = lambda r, a, y: (ax + r * (nx * math.cos(a) + tx * math.sin(a)), Y0 + y, az + r * (nz * math.cos(a) + tz * math.sin(a)))
    # (the normals turn only two thirds as far as the facets: the edges stay lit like the face and get the face's courses)
    N = lambda a: (nx * math.cos(.66 * a) + tx * math.sin(.66 * a), 0, nz * math.cos(.66 * a) + tz * math.sin(.66 * a))
    if base: fin(g, B, -.76, 0, y0 if y0 else -1.2, y0 + 1.0, .7, PALE, .97, 'ft')
    rows = ([(y0 + 1.0, .64), (y0 + 1.3, .53)] if base else [(y0 if y0 else -1.2, .53)]) + [(ye - 1.05, .46), (ye - .24, .76)]
    for (ya, ra), (yb, rb) in zip(rows, rows[1:]):
        for k in range(n):
            a, b = A[k], A[k + 1]
            g.poly([P(ra, a, ya), P(ra, b, ya), P(rb, b, yb), P(rb, a, yb)], PALE if rb > ra or ra > .6 else STONE, N((a + b) / 2),
                   [.95, .95, .8 if rb > .6 else 1, .8 if rb > .6 else 1], [N(a), N(b), N(b), N(a)])
    fin(g, B, -.86, 0, ye - .24, ye, .82, PALE, 1.0, 'ft' if base else 'f')


def shell(g, B, lv):
    """the facade's bay with lv storeys standing (4: with the attic's stump)"""
    det, back = B.det, B.part == 'full'
    for j, (y0, y1, sill, r, crown) in enumerate(ST3[:lv]):
        arched(g, B, y0 if j else -1.2, y1 - 1.9, y0 + sill, r, y0 + crown, 0.0, TW, (8 if j < 2 else 6) if det else 4, .85)
        B.face(g, 0, 1, y1 - 1.9, y1 - .5, -.14, PALE, [.8, .8, .95, .95])
        B.face(g, 0, 1, y1 - .5, y1, -.55, PALE, 1.04)
        B.flat(g, 0, 1, y1 - .5, -.55, -.14, STONE, .6, (0, -1, 0)); B.flat(g, 0, 1, y1, -.55, .05, PALE, 1.0)
        column(g, B, y0, y1 - 1.9, 6 if det and j < 2 else 4 if det else 3, det and j < 2)
        if back and j < 2:
            B.flat(g, 0, 1, y0 + .06, TW, DC, SAND if j == 0 else OLD, [.6, .6, .4, .4])
            B.face(g, 0, 1, y0, y1, DC, STONE, [.5, .5, .2, .2]); B.hole(g, 1.15, y0, y0 + 4.6, DC - .06, .8)
        else:                                # (open to the sky behind: the wall's inner side)
            fi = .5 - r / B.W
            for f0, f1, a, b in ((0, fi, y0, y1), (1 - fi, 1, y0, y1), (fi, 1 - fi, y0 + crown - .3, y1), (fi, 1 - fi, y0, y0 + sill)):
                if b - a > .1: B.face(g, f0, f1, a, b, TW, OLD, .85, True)
    top = TOPS[lv]
    if lv < 4: B.flat(g, 0, 1, top, 0, TW, OLD)
    H_ = lambda f: vn(B.p(f, 0)[0] * .09, 7, B.p(f, 0)[2] * .09)
    for q, (f0, f1) in enumerate(((0, .37), (.37, .63), (.63, 1))):
        r = h3(B.k, q, 5)
        if lv == 4:
            t = top + .5 + 3.8 * H_((f0 + f1) / 2) + 1.1 * r
            if q == 1 and t > top + 2.7 and h3(B.k, 9, 9) < .6:
                B.block(g, f0, f1, top, top + .9, .35, 1.9, STONE, 1, 'fbt'); B.block(g, f0, f1, top + 2.1, t, .35, 1.9, STONE, 1, 'fbtlr'); continue
            B.block(g, f0, f1, top, t, .35, 1.9, STONE)
        elif r < .7: B.block(g, f0 + .04, f1 - .03, top, top + .4 + 2.2 * r, .3, 2.2, OLD)


def ring(g, B, d0, y0, d1, y1, col, sh=(1.0, 1.0), amp=0.0, n=2):
    """a sloping strip of the bowl between two depths, its corners shifted by amp"""
    q = lambda f, y, d: (lambda p: (p[0], p[1] + amp * (vn(p[0] * .45, 3, p[2] * .45) - .5), p[2]))(B.p(f, y, d))
    for k in range(n):
        a, b = k / n, (k + 1) / n; P = [q(a, y0, d0), q(b, y0, d0), q(b, y1, d1), q(a, y1, d1)]
        if amp: g.poly(P[:3], col, UP, [sh[0], sh[0], sh[1]]); g.poly([P[0], P[2], P[3]], col, UP, [sh[0], sh[1], sh[1]])
        else: g.poly(P, col, UP, [sh[0], sh[0], sh[1], sh[1]])


def core_top(B): return 24.6 + 5.2 * vn(B.a[0] * .1, 1, B.a[1] * .1) + 1.2 * h3(B.k, 2, 2)


def bowl(g, B):
    """behind the shell: the inner wall, the slopes of the lost seats, the ring over the arena, the arena's wall"""
    if B.part in ('full', 'core'):
        ct = core_top(B)
        if B.part == 'full': B.block(g, 0, 1, 21.6, ct, DC, DI, OLD, .9, 'ftlr')
        else:
            tiers = ((-1.2, 7.0, 0, 1.3, 5.2), (7.0, 13.6, 8.2, 1.15, 12.2), (13.6, 19.6, 14.6, 1.1, 18.4), (19.6, ct, 20.6, .9, 23.6))
            for b, t, s_, r, c in tiers:
                arched(g, B, b, t, s_, r, c, DC, 1.7, 8 if b < 7 else 6, .5, .4, OLD); B.hole(g, r * .98, s_, c, DI - .1, .9)
                B.face(g, 0, 1, t - .35, t, DC - .16, PALE, .92); B.flat(g, 0, 1, t, DC - .16, DC, PALE)
            B.block(g, 0, 1, ct, ct + .01, DC, DI, OLD, 1, 't'); B.side(g, 0, 17, ct, DC, DI, OLD, False); B.side(g, 1, 17, ct, DC, DI, OLD, True)
        B.face(g, 0, 1, 16.5, ct, DI, OLD, [.8, .8, 1, 1], True); B.hole(g, 1.1, 17.2, 20.6, DI + .05, 1, True)
        ring(g, B, 7.6, 17.0, 17.0, 11.5, OLD, (.8, 1), 1.6)
        B.face(g, 0, 1, 7.4, 11.5, 17.05, STONE, .9, True); B.hole(g, 1.3, 7.6, 10.7, 17.12, 1, True)
    else:
        arched(g, B, -1.0, 7.6, 0, 1.6, 5.4, 17.0, 1.6, 6, .55, .35, OLD); B.hole(g, 1.58, 0, 5.4, 18.5, .8)
    ring(g, B, 17.0, 7.6, 32.0, 4.8, SAND, (.92, 1.02), .3 if B.part != 'gap' else .1); ring(g, B, 32.0, 4.8, 40.5, 3.1, SAND, (.9, .84), .2)
    ring(g, B, 40.5, 3.1, 42.0, 3.1, PALE, n=1); B.face(g, 0, 1, -.3, 3.1, 42.0, STONE, [.8, .8, .95, .95], True)


def rubble(g, B, R):
    """the fallen stone of the breach: a mound between the walls and loose blocks on it"""
    rows, env = (-4.0, 0.0, 4.0, 8.0, 12.5, 17.0), (0, .8, 1.3, 1.6, 2.0, 2.3)
    def q(f, k):
        x, _, z = B.p(f, 0, rows[k]); return (x, Y0 - .15 + env[k] * (.35 + 1.1 * vn(x * .55, 1, z * .55)), z)
    F = (0, .5, 1)
    for k in range(5):
        for m in range(2):
            a, b, c, d = q(F[m], k), q(F[m + 1], k), q(F[m + 1], k + 1), q(F[m], k + 1); s = .85 + .3 * R.random()
            g.poly([a, b, c], SAND if R.random() < .5 else OLD, UP, s); g.poly([a, c, d], OLD, UP, s * (.9 + .2 * R.random()))
    for _ in range(9):
        d, f = -6 + 21 * R.random() ** 1.3, R.random(); x, _, z = B.p(f, 0, d)
        y = 0 if d < -3 else 1.1 * min(1, (d + 4) / 12) * (.5 + vn(x * .55, 1, z * .55))
        stone(g, x, Y0 + y, z, .35 + .5 * R.random(), .3 + .5 * R.random(), .3 + .35 * R.random(), R.random() * 6.28, R)


def stone(g, x, y, z, a, h, b, w, R):
    c, s = math.cos(w), math.sin(w); q = lambda u, v, e: (x + c * u - s * v, y + e, z + s * u + c * v); f = .8 + .35 * R.random()
    K = [(-a, -b), (a, -b), (a, b), (-a, b)]; t = h * (.75 + .25 * R.random())
    for k in range(4):
        (u, v), (m, n) = K[k], K[(k + 1) % 4]; e0, e1 = (h if k in (0, 3) else t), (h if (k + 1) % 4 in (0, 3) else t)
        g.poly([q(u, v, -.25), q(m, n, -.25), q(m, n, e1), q(u, v, e0)], STONE, (c * (u + m) - s * (v + n), 0, s * (u + m) + c * (v + n)), [f * .7, f * .7, f, f])
    g.poly([q(*K[0], h), q(*K[1], t), q(*K[2], t), q(*K[3], h)], PALE, UP, f)


BAYS = [Bay(k) for k in range(NB)]


def storeys(B):
    """how many storeys of the shell stand in a bay: stepped down at the broken ends"""
    same = lambda n: BAYS[(B.k + n) % NB].part == B.part
    if B.part == 'full': return 4 if same(-1) and same(1) else 3
    if B.part == 'rest': return 4 if same(-1) and same(1) else 2
    if B.part == 'core':
        for n, lv in ((1, 2), (2, 1)):
            if BAYS[(B.k + n) % NB].part == 'full' or BAYS[(B.k - n) % NB].part == 'full': return lv
    return 0


LV = [storeys(B) for B in BAYS]
TOPS = [-1.2, 11.2, 21.6, 31.0, 31.0]


def near():
    g, R = G(), random.Random(238)
    for B in BAYS:
        k, lv, prev = B.k, LV[B.k], LV[B.k - 1]
        if lv: shell(g, B, lv)
        bowl(g, B)
        # the shell's broken end: the wall's section on the pier line
        y0, y1 = sorted((TOPS[lv], TOPS[prev]))
        if y1 > y0 + 1: B.side(g, 0, y0, y1, 0, TW, OLD, TOPS[prev] > TOPS[lv], [.75, .7, .9, 1])
        # the section of the inner wall and the slope behind it, where the bowl ends
        P = BAYS[k - 1]; a, b = (q.part in ('full', 'core') for q in (P, B))
        if a != b:
            ct = core_top(P if a else B); o = B.T if a else B.T_
            g.poly([B.p(0, -1, DC), B.p(0, ct, DC), B.p(0, ct, DI), B.p(0, 17, DI), B.p(0, 11.5, 17), B.p(0, -1, 17)], OLD, o, [.6, 1, 1, 1, 1, .6])
            m = .05 if a else -.05
            for d0, d1, y0, yc in ((9.0, 12.0, 0, 5.2), (13.2, 15.6, 0, 4.4)):
                g.poly([B.p(m / B.W, y0, d0), B.p(m / B.W, y0, d1), B.p(m / B.W, yc - 1, d1), B.p(m / B.W, yc, (d0 + d1) / 2), B.p(m / B.W, yc - 1, d0)], DARK, o)
        if (P.part == 'full') != (B.part == 'full'):          # (the gallery between the two walls, seen from its end)
            o = B.T if P.part == 'full' else B.T_
            for y0, y1 in ((-.5, 9.6), (11.2, 20.2)):
                g.poly([B.p(0, y0, TW), B.p(0, y0, DC), B.p(0, y1 - 1.6, DC), B.p(0, y1, (TW + DC) / 2), B.p(0, y1 - 1.6, TW)], DARK, o)
        r = lambda n: h3(k, n, 77)
        if B.part == 'core' and lv < 2:                       # the radial walls' broken ends before the inner wall
            for y0, y1, d in ((-1.2, 8 + 2 * r(1), 1.0 + 1.6 * r(2)), (8, 14 + 2.5 * r(3), 2.6 + r(4)), (14, 18 + 5 * r(5), 3.8 + 1.2 * r(6))):
                fin(g, B, d, DC, y0, y1, .75, OLD, .95, 'ft', y1 + .8)
        if B.part == 'gap':                                   # the piers' stumps, the low radial walls
            hp = 2.3 + 1.5 * r(1); fin(g, B, -.1, 2.7, -1.2, hp, 1.35, STONE, 1.0, 'fbt', hp - .5 * r(2))
            if r(8) < .4: fin(g, B, .5, 2.2, hp - .6, hp + .5 + .7 * r(9), .8, STONE)
            fin(g, B, 4.0, 9.5, -1.2, 1.7 + 1.8 * r(3), .8, OLD, .95, 'fbt', 2.4 + 2 * r(4))
            fin(g, B, 9.5, 17.2, -1.2, 3.0 + 1.6 * r(5), .85, OLD, .95, 'fbt', 4.6 + 2.6 * r(6))
        if B.part == 'rest' and lv == 4: fin(g, B, TW, 6.0 + 2 * r(1), -1.2, 16 + 5 * r(2), .8, OLD, .9, 'bt', 8 + 5 * r(3))
        if B.part in ('gap', 'core'): rubble(g, B, R)
    # the arena and its pit
    rim = [E(t, AA, AB) for t in TS]; c = (EX, Y0 + .05, EZ)
    for k in range(NB):
        (x0, z0), (x1, z1) = rim[k], rim[(k + 1) % NB]; g.poly([c, (x0, Y0 + .05, z0), (x1, Y0 + .05, z1)], SAND, UP, [1.12, 1.05, 1.05])
    q = lambda u, v: (EX + UX * u + VX * v, Y0 + .09, EZ + UZ * u + VZ * v)
    g.poly([q(-16, -1.5), q(16, -1.5), q(16, 1.5), q(-16, 1.5)], DARK, UP)
    # the cut stones laid out in rows before the breach's east end
    for u in range(5):
        for v in range(13):
            if R.random() < .15: continue
            w = math.radians(-66 + 1.45 * v + .5 * R.random()); d = 15 + 2.5 * u + .7 * R.random()
            x, z = EX + (69 + d) * math.cos(w), EZ + (69 + d) * math.sin(w)
            stone(g, x, ground(x, z), z, .4 + .3 * R.random(), .3 + .3 * R.random(), .3 + .2 * R.random(), w + 1.57 + .3 * R.random(), R)
    return g


def far():
    g = G()
    for B in BAYS:
        lv = LV[B.k]
        for j, (y0, y1, sill, r, crown) in enumerate(ST3[:lv]):
            fi = .5 - r / B.W; a = y0 if j else -1.2
            B.face(g, 0, fi, a, y1, 0, STONE); B.face(g, 1 - fi, 1, a, y1, 0, STONE); B.face(g, fi, 1 - fi, y0 + crown - .35, y1, 0, STONE)
            if sill > 1: B.face(g, fi, 1 - fi, y0, y0 + sill, 0, STONE)
            if j < 2: B.face(g, fi, 1 - fi, a, y0 + crown, 1.6, DARK, 1.6)
            B.face(g, 0, 1, y1 - 1.2, y1, -.4, PALE); B.flat(g, 0, 1, y1, -.4, TW, PALE)
        if lv == 4: B.block(g, 0, 1, 31.0, 31.6 + 3.8 * vn(B.a[0] * .09, 7, B.a[1] * .09) + h3(B.k, 1, 5), .35, 1.9, STONE)
        if B.part in ('full', 'core'):
            ct = core_top(B); B.block(g, 0, 1, -1.2 if B.part == 'core' else 21.6, ct, DC, DI, OLD, .92)
            ring(g, B, 7.6, 17.0, 17.0, 11.5, OLD, n=1); B.face(g, 0, 1, 7.4, 11.5, 17.05, STONE, .75, True)
            if B.part == 'core':
                for b, c in ((0, 5.2), (8.2, 12.2), (14.6, 18.4)): B.hole(g, 1.2, b, c, DC - .06, 1.4, n=2)
        else: B.face(g, 0, 1, -1.0, 7.6, 17.0, OLD, .8)
        ring(g, B, 17.0, 7.6, 40.5, 3.1, SAND, n=1); B.face(g, 0, 1, -.3, 3.1, 42.0, STONE, .85, True); ring(g, B, 40.5, 3.1, 42.0, 3.1, PALE, n=1)
        if B.part == 'gap':
            fin(g, B, -.1, 2.7, -1.2, 2.9, 1.35, STONE); fin(g, B, 4.0, 17.2, -1.2, 2.4, .8, OLD, 1.0, 't', 5.4); ring(g, B, -3, 0, 17, 1.6, OLD, n=1)
    rim = [E(t, AA, AB) for t in TS]
    for k in range(NB):
        (x0, z0), (x1, z1) = rim[k], rim[(k + 1) % NB]; g.poly([(EX, Y0 + .05, EZ), (x0, Y0 + .05, z0), (x1, Y0 + .05, z1)], SAND, UP, 1.05)
    return g


def write(path, g):
    """a GLB of one mesh: the positions as floats about the centre, normals and colours as bytes, short or long indices"""
    P = [(p[0] - CX, p[1], p[2] - CZ) for p, _, _ in g.v]; wide = len(P) > 65535
    pos = b''.join(struct.pack('<3f', *p) for p in P); nor = b''.join(struct.pack('<4b', *n, 0) for _, n, _ in g.v)
    col = b''.join(struct.pack('<4B', *c, 255) for _, _, c in g.v); idx = struct.pack('<%d%s' % (len(g.i), 'I' if wide else 'H'), *g.i)
    blob, views = b'', []
    for b, stride, target in ((pos, 12, 34962), (nor, 4, 34962), (col, 4, 34962), (idx, 0, 34963)):
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(b), target=target, **({'byteStride': stride} if stride else {})))
        blob += b + b'\0' * (-len(b) % 4)
    n = len(P); f = lambda q: [struct.unpack('<f', struct.pack('<f', a))[0] for a in q]
    acc = [dict(bufferView=0, componentType=5126, count=n, type='VEC3', min=f(map(min, zip(*P))), max=f(map(max, zip(*P)))),
           dict(bufferView=1, componentType=5120, normalized=True, count=n, type='VEC3'), dict(bufferView=2, componentType=5121, normalized=True, count=n, type='VEC3'),
           dict(bufferView=3, componentType=5125 if wide else 5123, count=len(g.i), type='SCALAR')]
    doc = dict(asset=dict(version='2.0', generator='tools/znamenitost/eljem.py'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'],
               scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name='amphitheatre')], buffers=[dict(byteLength=len(blob))], bufferViews=views, accessors=acc,
               materials=[dict(name='stone', pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=0, roughnessFactor=1))],
               meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, COLOR_0=2), indices=3, material=0)])])
    js = json.dumps(doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    out = struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(blob)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(blob), b'BIN\0') + blob
    open(path, 'wb').write(out); print(os.path.basename(path), n, 'vertices,', len(g.i) // 3, 'triangles,', len(out), 'bytes')


if __name__ == '__main__':
    print('ellipse: centre %.1f %.1f, half-axes %.1f %.1f, turned %.1f deg; bay %.2f m; foot %.2f' % (EX, EZ, EA, EB, math.degrees(ANG), BAYS[0].W, Y0))
    print(' '.join('%s%d' % (B.part[0], LV[B.k]) for B in BAYS))
    write(os.path.join(OUT, 'eljem.glb'), near()); write(os.path.join(OUT, 'eljem-far.glb'), far())
