"""Cusco: the zigzag terrace walls of Sacsayhuamán on the hill above the road and the low foundations of the ruined buildings round them,
modelled in Blender (bpy) from OpenStreetMap (the walls' and the foundations' ways, WALLS and FOUND in js/world-cusco.js) and the game's
ground under them (tools/znamenitost/cusco-tla.mjs), written as assets/landmarks/cusco.glb (near) and cusco-far.glb (the far level). The
game reads both with js/znamenitost.js (one draw call each, the materials' base colours as the vertex colours, no textures).

  node tools/znamenitost/cusco-tla.mjs /tmp/tla.json
  python -I tools/znamenitost/cusco.py /tmp/tla.json        (python with bpy: pip install bpy)

The model: the three tiers of terrace walls along their OSM ways, retaining walls of big polygonal stones fitted without mortar (each stone
its own face, tilted a little out of the wall so the light picks the stones apart, the fine dark joints between them), their faces leaning
back, a band of flat coping stones on top and the grassy terrace behind; the low foundation walls (about 1 m high, 0.9 m thick) of the ruined
buildings along their ways; on the hilltop the round foundation of three concentric walls (the outer one's radius from its OSM outline).
No inscriptions, no signs, no people, no flags.
The far level: the walls as plain leaning faces with their coping and terrace, the foundations as plain low bands, the rings coarser.
Coordinates: the game's (x, y, z) with y up, relative to the model's middle (CX, CZ in js/world-cusco.js; the game puts the model there).
Budget (docs/proge/cusco.md): <= 8 materials, <= 60k vertices; the far level well under the near one."""
import sys, os, json, math, re, random
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 'landmarks')
D = json.load(open(sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else sys.argv[1]))
X0, Z0, ST, NX, NZ, H = D['x0'], D['z0'], D['st'], D['nx'], D['nz'], D['h']

# ---- the data from the world file (one place for the coordinates: js/world-cusco.js) ----
JS = open(os.path.join(ROOT, 'js', 'world-cusco.js'), encoding='utf8').read()
nums = lambda s: [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', s)]
WALLS = []
for m in re.finditer(r"\{ h: ([\d.]+), big: ([\d.]+), seed: (\d+), p: \[([^\]]+)\] \}", JS):
    p = nums(m.group(4)); WALLS.append(dict(h=float(m.group(1)), big=float(m.group(2)) * 1.3, seed=int(m.group(3)), p=list(zip(p[0::2], p[1::2]))))
# (big x 1.3: the model's stones a third larger than the drawn walls' (js/world-cusco.js), for the phone's budget: 577k vertices a frame at
# the walls against 550k; Sacsayhuamán's lowest courses are larger still)
fb = JS[JS.index('const FOUND = ['):]; fb = fb[:fb.index('];')]
FOUND = []
for m in re.finditer(r"\[(\d+), \[([^\]]+)\]\]", fb):
    p = nums(m.group(2)); FOUND.append((int(m.group(1)), list(zip(p[0::2], p[1::2]))))
CX, CZ = (float(v) for v in re.search(r'const CX = (-?[\d.]+), CZ = (-?[\d.]+);', JS).groups())
BATTER = 0.13; COPE, TERR = 1.6, 3.2   # (as js/world-cusco.js: the face leans back 13 cm a metre; the coping's and the terrace's widths)
RING = 480267375                        # (the round foundation on the hilltop)
assert len(WALLS) == 3 and len(FOUND) > 10, (len(WALLS), len(FOUND))

# the materials: the game's colours (js/world-cusco.js, the fallback walls): the grey andesite and limestone in three tones, the dark joints,
# the coping, the terrace's grass and earth
MATS = [('stone_a', (0.66, 0.64, 0.59)), ('stone_b', (0.59, 0.57, 0.53)), ('stone_c', (0.52, 0.51, 0.48)), ('joint', (0.24, 0.23, 0.21)),
        ('cope', (0.6, 0.58, 0.53)), ('grass', (0.46, 0.5, 0.3)), ('earth', (0.4, 0.38, 0.3))]
M = {n: k for k, (n, _) in enumerate(MATS)}
STONES = ('stone_a', 'stone_a', 'stone_b', 'stone_b', 'stone_c')


def ground(x, z):
    fx, fz = (x - X0) / ST, (z - Z0) / ST
    i, j = max(0, min(NX - 2, int(math.floor(fx)))), max(0, min(NZ - 2, int(math.floor(fz))))
    u, v = max(0.0, min(1.0, fx - i)), max(0.0, min(1.0, fz - j))
    h = lambda a, b: H[b * NX + a]
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v


lerp = lambda a, b, t: a + (b - a) * t
clamp = lambda v, a, b: max(a, min(b, v))


class Mesh:
    """vertices in the game's frame (x, y up, z); faces as vertex lists with a material"""
    def __init__(s): s.v, s.f, s.m = [], [], []

    def quad(s, ps, mat, ref=None, d=None):
        """a face facing away from the point ref, or along the direction d (its winding turned so: the game draws the front faces only)"""
        nx = ny = nz = 0.0
        for k in range(len(ps)):
            (ax, ay, az), (bx, by, bz) = ps[k], ps[(k + 1) % len(ps)]
            nx += (ay - by) * (az + bz); ny += (az - bz) * (ax + bx); nz += (ax - bx) * (ay + by)
        cx, cy, cz = (sum(p[i] for p in ps) / len(ps) for i in range(3))
        dx, dy, dz = d if d else (cx - ref[0], cy - ref[1], cz - ref[2])
        if nx * dx + ny * dy + nz * dz < 0: ps = ps[::-1]
        b = len(s.v); s.v.extend(ps); s.f.append(tuple(range(b, b + len(ps)))); s.m.append(M[mat])


def stone(G, poly, out, tan, R, mat):
    """a fitted stone: its outline on the wall's face drawn in a little (the dark joint shows round it), the face pushed out of the wall and
    tilted a little (a plane: the light picks each stone apart)"""
    n = len(poly)
    cx, cy, cz = (sum(p[i] for p in poly) / n for i in range(3))
    d0, a, b = 0.05 + R.random() * 0.09, (R.random() - 0.5) * 0.12, (R.random() - 0.5) * 0.1
    ps = []
    for (x, y, z) in poly:
        l = math.hypot(x - cx, y - cy, z - cz) or 1; k = min(0.05, l * 0.2) / l
        x, y, z = x + (cx - x) * k, y + (cy - y) * k, z + (cz - z) * k
        du, dv = (x - cx) * tan[0] + (z - cz) * tan[2], y - cy
        o = d0 + a * du + b * dv
        ps.append((x + out[0] * o, y, z + out[2] * o))
    G.quad(ps, mat, d=(out[0], 0.12, out[2]))


# ---- the terrace walls (the same layout as wall() in js/world-cusco.js: the face on the lower side, mitred corners, the top stepping) ----
def wall_rows(W):
    P = W['p']; n = len(P); seg = []
    for i in range(n - 1):
        dx, dz = P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]; L = math.hypot(dx, dz) or 1
        seg.append(dict(L=L, tx=dx / L, tz=dz / L, nx=dz / L, nz=-dx / L))
    lo = 0
    for i, s in enumerate(seg):
        mx, mz = (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2
        lo += ground(mx - s['nx'] * 7, mz - s['nz'] * 7) - ground(mx + s['nx'] * 7, mz + s['nz'] * 7)
    sg = 1 if lo >= 0 else -1
    for s in seg: s['nx'] *= sg; s['nz'] *= sg
    V = []
    for i, p in enumerate(P):
        a, b = seg[max(0, i - 1)], seg[min(len(seg) - 1, i)]
        mx, mz = a['nx'] + b['nx'], a['nz'] + b['nz']; ml = math.hypot(mx, mz) or 1; mx, mz = mx / ml, mz / ml
        m = clamp(1 / max(0.35, mx * b['nx'] + mz * b['nz']), 1, 2.2)
        gF = min(ground(p[0] + mx * 1.2, p[1] + mz * 1.2), ground(*p)); gB = ground(p[0] - mx * 5, p[1] - mz * 5)
        V.append(dict(x=p[0], z=p[1], mx=mx * m, mz=mz * m, foot=gF - 0.7, top=max(gF + W['h'], gB + 0.9)))
    for i in range(1, n): V[i]['top'] = max(V[i]['top'], V[i - 1]['top'] - 1.6 * seg[i - 1]['L'] / 8)
    for i in range(n - 2, -1, -1): V[i]['top'] = max(V[i]['top'], V[i + 1]['top'] - 1.6 * seg[i]['L'] / 8)
    return V, seg


def terrace_wall(G, W, detail):
    V, seg = wall_rows(W); n = len(V); R = random.Random(W['seed'] * 31 + 7); stones = 0
    for i in range(n - 1):
        A, B, s = V[i], V[i + 1], seg[i]; L = s['L']; out = (s['nx'], 0, s['nz']); tan = (s['tx'], 0, s['tz'])

        def at(u, d):
            t = clamp(u / L, 0, 1); mx, mz = lerp(A['mx'], B['mx'], t), lerp(A['mz'], B['mz'], t); o = d * BATTER
            return (lerp(A['x'], B['x'], t) + mx * o, lerp(A['top'], B['top'], t) - d, lerp(A['z'], B['z'], t) + mz * o)
        DA, DB = A['top'] - A['foot'], B['top'] - B['foot']
        # the face behind the stones: the dark joints (the far level: the face itself, one grey stone)
        G.quad([at(0, 0), at(L, 0), at(L, DB), at(0, DA)], 'joint' if detail else 'stone_b', d=(out[0], 0.12, out[2]))
        if detail:
            # the courses: their boundaries broken lines (knots every ~0.7-1.6 m, each up or down a little), shared by the stones above and below
            Dm = max(DA, DB) + 0.2; rows = [0.0]; d = 0.0
            while d < Dm:
                d += W['big'] * (0.6 + R.random() * 0.55) * (1.25 if d > Dm * 0.5 else 1)
                if Dm - d < W['big'] * 0.45: d = Dm
                rows.append(d)
            knots = []
            for r in range(len(rows)):
                K, u = [], 0.0
                while u <= L:
                    K.append([u, 0.0 if r in (0, len(rows) - 1) else (R.random() - 0.5) * W['big'] * 0.36]); u += W['big'] * (0.7 + R.random() * 0.9)
                K[-1][0] = L
                if len(K) < 2: K.append([L, 0.0])
                knots.append(K)

            def bd(r, u):
                K = knots[r]; j = 0
                while j + 1 < len(K) and K[j + 1][0] < u: j += 1
                a, b = K[j], K[min(j + 1, len(K) - 1)]
                return rows[r] + (lerp(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0]), 0, 1)) if b[0] > a[0] else a[1])
            for r in range(len(rows) - 1):
                hg = rows[r + 1] - rows[r]; u0t = u0b = 0.0
                while u0t < L - 0.05 or u0b < L - 0.05:
                    w, sl = hg * (0.9 + R.random() * 1.7), (R.random() - 0.5) * hg * 0.5
                    u1t, u1b = min(L, u0t + w + sl), min(L, u0b + w - sl)
                    if L - u1t < hg * 0.5: u1t = L
                    if L - u1b < hg * 0.5: u1b = L
                    um = (u0t + u1t + u0b + u1b) / 4; t = clamp(um / L, 0, 1)
                    below = lerp(A['top'], B['top'], t) - rows[r] < lerp(A['foot'], B['foot'], t) - 0.3   # (a stone wholly under the ground)
                    lowest = lerp(A['top'], B['top'], t) - rows[r + 1] < lerp(A['foot'], B['foot'], t)
                    if not below:
                        poly = [at(u0b, min(bd(r + 1, u0b), DA if lowest else 1e9))]
                        poly += [at(ku, bd(r + 1, ku)) for ku, _ in knots[r + 1] if u0b + 0.05 < ku < u1b - 0.05] if not lowest else []
                        poly += [at(u1b, min(bd(r + 1, u1b), DB if lowest else 1e9)), at(u1t, bd(r, u1t))]
                        poly += [at(ku, bd(r, ku)) for ku, _ in knots[r] if u0t + 0.05 < ku < u1t - 0.05][::-1]
                        poly.append(at(u0t, bd(r, u0t)))
                        stone(G, poly, out, tan, R, R.choice(STONES)); stones += 1
                    u0t, u0b = u1t, u1b
        # the coping (a band of flat stones), the terrace behind it, its back down into the ground
        tA, tB = (A['x'], A['top'], A['z']), (B['x'], B['top'], B['z'])
        back = lambda p, Q, w: (p[0] - Q['mx'] * w, p[1], p[2] - Q['mz'] * w)
        cA, cB, eA, eB = back(tA, A, COPE), back(tB, B, COPE), back(tA, A, COPE + TERR), back(tB, B, COPE + TERR)
        if detail: tA, tB = (tA[0] + A['mx'] * 0.12, tA[1], tA[2] + A['mz'] * 0.12), (tB[0] + B['mx'] * 0.12, tB[1], tB[2] + B['mz'] * 0.12)
        G.quad([tA, tB, cB, cA], 'cope', d=(0, 1, 0))
        G.quad([cA, cB, eB, eA], 'grass', d=(0, 1, 0))
        gA, gB = min(A['top'], ground(eA[0], eA[2]) - 0.5), min(B['top'], ground(eB[0], eB[2]) - 0.5)
        if gA < A['top'] - 0.05 or gB < B['top'] - 0.05:
            G.quad([eA, eB, (eB[0], gB, eB[2]), (eA[0], gA, eA[2])], 'earth', d=(-out[0], 0, -out[2]))
        # the wall's two ends: the face's end down to the foot, the terrace's edge
        if i == 0 or i == n - 2:
            E, tE, eE, sg = (A, tA, eA, -1) if i == 0 else (B, tB, eB, 1)
            fE = (E['x'] + E['mx'] * (E['top'] - E['foot']) * BATTER, E['foot'], E['z'] + E['mz'] * (E['top'] - E['foot']) * BATTER)
            G.quad([fE, tE, eE, (eE[0], E['foot'], eE[2])], 'stone_b', d=(s['tx'] * sg, 0, s['tz'] * sg))
    return stones


# ---- the foundations: a low wall along a way (both faces, the top, the ends) ----
def foundation(G, P, closed, h, wid, seed, stones):
    """a low wall along a ruin's outline; with stones, of single fitted stones (else each face one plain face: the phone's budget, the
    foundations are low and seen from 50 m and more)"""
    R = random.Random(seed); n = len(P); cnt = 0
    if closed and P[0] == P[-1]: P = P[:-1]; n -= 1
    segs = n if closed else n - 1
    nrm = []
    for i in range(segs):
        (ax, az), (bx, bz) = P[i], P[(i + 1) % n]; L = math.hypot(bx - ax, bz - az) or 1
        nrm.append(((bz - az) / L, -(bx - ax) / L))
    off = []
    for i in range(n):
        a = nrm[(i - 1) % segs] if (closed or i > 0) else nrm[0]
        b = nrm[i % segs] if (closed or i < segs) else nrm[-1]
        mx, mz = a[0] + b[0], a[1] + b[1]; ml = math.hypot(mx, mz) or 1; mx, mz = mx / ml, mz / ml
        m = clamp(1 / max(0.4, mx * b[0] + mz * b[1]), 1, 2.2); off.append((mx * m * wid / 2, mz * m * wid / 2))
    top = [ground(*P[i]) + h for i in range(n)]
    foot = [min(ground(P[i][0] + s * off[i][0], P[i][1] + s * off[i][1]) for s in (-1, 1)) - 0.4 for i in range(n)]
    for i in range(segs):
        j = (i + 1) % n; (ax, az), (bx, bz) = P[i], P[j]
        L = math.hypot(bx - ax, bz - az) or 1; tx, tz = (bx - ax) / L, (bz - az) / L
        for sd in (1, -1):
            out = (nrm[i][0] * sd, 0, nrm[i][1] * sd)
            pa, pb = (ax + off[i][0] * sd, az + off[i][1] * sd), (bx + off[j][0] * sd, bz + off[j][1] * sd)
            at = lambda t, y: (lerp(pa[0], pb[0], t), y, lerp(pa[1], pb[1], t))
            G.quad([at(0, foot[i]), at(1, foot[j]), at(1, top[j]), at(0, top[i])], 'joint' if stones else ('stone_a', 'stone_b', 'stone_c')[(i + (sd > 0)) % 3], d=out)
            if stones:
                t0 = 0.0
                while t0 < 1 - 1e-6:
                    t1 = min(1.0, t0 + (0.8 + R.random() * 0.9) / L)
                    if (1 - t1) * L < 0.5: t1 = 1.0
                    y0a, y0b = lerp(foot[i], foot[j], t0), lerp(foot[i], foot[j], t1)
                    ya, yb = lerp(top[i], top[j], t0), lerp(top[i], top[j], t1)
                    mid = lambda y_lo, y_hi: y_lo + (y_hi - y_lo) * (0.42 + R.random() * 0.12)
                    if h > 1.0:   # (two courses on the higher walls)
                        ma, mb = mid(y0a, ya), mid(y0b, yb)
                        stone(G, [at(t0, y0a), at(t1, y0b), at(t1, mb), at(t0, ma)], out, (tx, 0, tz), R, R.choice(STONES))
                        stone(G, [at(t0, ma), at(t1, mb), at(t1, yb), at(t0, ya)], out, (tx, 0, tz), R, R.choice(STONES)); cnt += 2
                    else:
                        stone(G, [at(t0, y0a), at(t1, y0b), at(t1, yb), at(t0, ya)], out, (tx, 0, tz), R, R.choice(STONES)); cnt += 1
                    t0 = t1
        G.quad([(ax + off[i][0], top[i], az + off[i][1]), (bx + off[j][0], top[j], bz + off[j][1]),
                (bx - off[j][0], top[j], bz - off[j][1]), (ax - off[i][0], top[i], az - off[i][1])], 'cope', d=(0, 1, 0))
    if not closed:
        for i, sg in ((0, -1), (n - 1, 1)):
            k = 0 if i == 0 else segs - 1; (ax, az), (bx, bz) = P[k], P[k + 1]; L = math.hypot(bx - ax, bz - az) or 1
            x, z = P[i]
            G.quad([(x + off[i][0], foot[i], z + off[i][1]), (x - off[i][0], foot[i], z - off[i][1]), (x - off[i][0], top[i], z - off[i][1]),
                    (x + off[i][0], top[i], z + off[i][1])], 'stone_b', d=((bx - ax) / L * sg, 0, (bz - az) / L * sg))
    return cnt


def ring(G, P, detail):
    """the round foundation on the hilltop: three concentric walls (the outer one along its OSM outline's circle), low, of fitted stones"""
    P = P[:-1] if P[0] == P[-1] else P
    cx, cz = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P)
    r0 = sum(math.hypot(p[0] - cx, p[1] - cz) for p in P) / len(P)
    st, n = 0, 40 if detail else 16
    for k, (f, h) in enumerate(((1.0, 1.3), (0.66, 1.1), (0.34, 0.9))):
        r = r0 * f - 0.5; m = max(10, int(n * f + 0.5))
        C = [(cx + r * math.cos(2 * math.pi * q / m), cz + r * math.sin(2 * math.pi * q / m)) for q in range(m)]
        st += foundation(G, C + [C[0]], True, h, 1.0, 9000 + k, detail)
    G.quad([(cx + r0 * 0.34 * 0.6 * math.cos(2 * math.pi * q / 12), ground(cx, cz) + 0.08, cz + r0 * 0.34 * 0.6 * math.sin(2 * math.pi * q / 12)) for q in range(12)], 'cope', d=(0, 1, 0))
    return st, (cx, cz, r0)


def build(detail):
    G = Mesh(); st = 0
    for W in WALLS: st += terrace_wall(G, W, detail)
    rg = None
    for wid, P in FOUND:
        if wid == RING:
            s, rg = ring(G, P, detail); st += s; continue
        closed = P[0] == P[-1]
        h = 0.8 + (wid % 7) * 0.1   # (the foundations stand 0.8-1.4 m: OSM gives no height, the ruins on the hill are low)
        if not detail and sum(math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]) for k in range(len(P) - 1)) < 15: continue
        st += foundation(G, P, closed, h, 0.9, wid, False)   # (plain: the phone's budget; the ring keeps its stones)
    return G, st, rg


def to_blender(G, name):
    me = bpy.data.meshes.new(name)
    # the game's (x, y up, z) about the model's middle -> Blender's Z-up (x, -z, y); the glTF exporter turns it back to Y-up
    me.from_pydata([(x - CX, -(z - CZ), y) for (x, y, z) in G.v], [], G.f)
    for (n, col) in MATS:
        mt = bpy.data.materials.get(n) or bpy.data.materials.new(n)
        mt.diffuse_color = (*col, 1.0); mt.use_nodes = True
        bs = mt.node_tree.nodes.get('Principled BSDF')
        if bs: bs.inputs['Base Color'].default_value = (*col, 1.0); bs.inputs['Roughness'].default_value = 0.9
        me.materials.append(mt)
    for p, m in zip(me.polygons, G.m): p.material_index = m; p.use_smooth = False
    me.validate(); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob


def export(ob, path):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_texcoords=False, export_normals=True, export_tangents=False, export_materials='EXPORT',
                              export_cameras=False, export_lights=False, export_extras=False, export_animations=False)


bpy.ops.wm.read_factory_settings(use_empty=True)
os.makedirs(OUT, exist_ok=True)
for detail, fn in ((True, 'cusco.glb'), (False, 'cusco-far.glb')):
    G, st, rg = build(detail)
    ob = to_blender(G, 'cusco' if detail else 'cusco_far')
    export(ob, os.path.join(OUT, fn))
    print(fn, len(G.v), 'vertices before the split,', len(G.f), 'faces,', st, 'stones, the ring r', rg and round(rg[2], 1), ',', os.path.getsize(os.path.join(OUT, fn)) // 1024, 'KB')
