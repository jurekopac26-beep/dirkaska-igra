"""Isalo: the Queen of Isalo, the sandstone rock by the RN7 that looks like a seated figure with a crown, modelled in Blender (bpy) on the
game's ground under it (tools/znamenitost/isalo-tla.mjs), written as assets/landmarks/isalo.glb (near) and isalo-far.glb (the far level,
from 420 m). The game reads both with js/znamenitost.js (one draw call each, the colours per vertex, no textures).

  node tools/znamenitost/isalo-tla.mjs /tmp/tla.json
  python -I tools/znamenitost/isalo.py /tmp/tla.json        (python with bpy: pip install bpy)

The model (data: the OSM point, node 726552822, and the public DEM, see below): a weathered plinth of layered sandstone drawn out
towards the rise, its beds tilted, on it the figure: the lap, the body narrowing to the shoulders, the neck, the head and on it a crown
of four knobs, all of the same eroded stone in thin beds (lumps and runnels, ochre and pink, pale and rusty streaks washed down the faces, a grey crust);
a scree of fallen blocks at its foot, most towards the rise. Its shape is the rock's (a rock that looks like a figure), no statue, no inscription.
The far level: the same rock with fewer rings and points, no scree.
Coordinates: the game's (x, y, z) with y up and metres above the sea, relative to the rock's point (x, z) (the game puts the model there).
Budget (docs/proge/isalo.md): <= 8 materials, <= 60k vertices; the far level well under the near one."""
import sys, os, json, math
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'landmarks')
D = json.load(open(sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else sys.argv[1]))
CX, CZ = D['QC']
X0, Z0, ST, NX, NZ, H = D['x0'], D['z0'], D['st'], D['nx'], D['nz'], D['h']

# the stone's colours (one white material; the colour is per vertex, COLOR_0): ochre and pink, pale where the rain washes it, the grey crust
OCHRE, PINK, PALE, CRUST, RUST = (0.70, 0.57, 0.44), (0.70, 0.57, 0.49), (0.80, 0.70, 0.57), (0.54, 0.51, 0.47), (0.62, 0.45, 0.34)


def ground(x, z):
    fx, fz = (x - X0) / ST, (z - Z0) / ST
    i, j = max(0, min(NX - 2, int(math.floor(fx)))), max(0, min(NZ - 2, int(math.floor(fz))))
    u, v = max(0.0, min(1.0, fx - i)), max(0.0, min(1.0, fz - j))
    h = lambda a, b: H[b * NX + a]
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v


def hsh(a, b, c=0):
    v = math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
    return v - math.floor(v)


def vnoise(x, y, seed):
    """value noise, smooth, in [0, 1]"""
    i, j = math.floor(x), math.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    a, b, c, d = hsh(i, j, seed), hsh(i + 1, j, seed), hsh(i, j + 1, seed), hsh(i + 1, j + 1, seed)
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v


def mix(a, b, t):
    t = max(0.0, min(1.0, t)); return tuple(p + (q - p) * t for p, q in zip(a, b))


class Mesh:
    """vertices in the game's frame (x, y up, z) with their colours; faces as vertex lists, the vertices shared"""
    def __init__(s): s.v, s.c, s.f = [], [], []

    def add(s, p, col): s.v.append(p); s.c.append(col); return len(s.v) - 1

    def face(s, ids, ref=None, d=None):
        """a face facing away from the point ref, or along the direction d (the game draws the front faces only)"""
        ps = [s.v[i] for i in ids]; nx = ny = nz = 0.0
        for k in range(len(ps)):
            (ax, ay, az), (bx, by, bz) = ps[k], ps[(k + 1) % len(ps)]
            nx += (ay - by) * (az + bz); ny += (az - bz) * (ax + bx); nz += (ax - bx) * (ay + by)
        cx, cy, cz = (sum(p[i] for p in ps) / len(ps) for i in range(3))
        dx, dy, dz = d if d else (cx - ref[0], cy - ref[1], cz - ref[2])
        s.f.append(tuple(ids[::-1] if nx * dx + ny * dy + nz * dz < 0 else ids))


# ---- the shape. What the data say: OSM has the rock as a point (natural=rock, node 726552822); Copernicus DEM GLO-30 has a cell ~5-6 m
#      above its neighbours on that point, on the northern foot of a rocky rise that climbs ~15 m to the south and south-west within 90 m.
#      So: a rock ~10 m high above the ground at its point, on a broad rocky plinth drawn out towards the rise (SPA), its beds tilting up
#      that way (TILT), the fallen blocks mostly on that side. Above the plinth the eroded mass the name comes from: a broad seated body,
#      narrower at the top, leaning, a waist and a knob of a head with a few weathered knobs on it; every section off-centre and lumpy
#      (harmonics with their own phases up the rock), cut by vertical runnels. No statue: all of it the same weathered stone. ----
ANG = 0.6    # the body's long axis (it looks across the road)
SPA = 2.05   # the plinth's long axis: towards the rise (south-south-west in the game's frame, x east, z south)
TILT = (-0.035, 0.07)   # the beds' rise per metre (x, z): up towards the rise
# the sections: (y above the ground at the rock's point, half width along the axis, across, the axis' angle, the centre's offset x, z)
SECT = [
    (-1.6, 8.3, 5.9, SPA, 0.85, 2.3), (0.15, 7.9, 5.7, SPA, 0.85, 2.2),                      # the plinth: its lowest bed under the ground
    (0.55, 7.6, 5.5, SPA, 0.8, 2.1), (1.15, 7.2, 5.2, SPA, 0.7, 1.9),                         # its second bed, a sloping ledge
    (1.6, 5.5, 4.3, SPA, 0.6, 1.5), (2.1, 4.7, 3.8, 1.4, 0.5, 1.2),                           # its third
    (2.6, 4.0, 3.3, ANG, 0.3, 0.6), (3.2, 3.8, 3.1, ANG, 0.25, 0.5),                          # the lap
    (3.7, 3.3, 2.7, ANG, 0.15, 0.4), (4.8, 3.1, 2.45, ANG, 0.0, 0.3), (5.8, 3.5, 2.3, ANG, -0.15, 0.15),   # the body, the shoulders
    (6.3, 3.0, 2.0, ANG, -0.25, 0.05), (6.75, 1.7, 1.35, ANG, -0.4, -0.05),
    (7.05, 1.1, 0.95, ANG, -0.5, -0.12), (7.35, 1.05, 0.92, ANG, -0.55, -0.15),               # the waist (the neck)
    (7.7, 1.45, 1.3, ANG, -0.6, -0.2), (8.3, 1.62, 1.45, ANG, -0.68, -0.24), (8.9, 1.48, 1.32, ANG, -0.72, -0.28),   # the head
    (9.3, 1.1, 1.0, ANG, -0.75, -0.3), (9.5, 0.7, 0.62, ANG, -0.76, -0.3),
]
JOINTS = [0.35, 1.38, 2.35, 3.45, 6.55]   # the bed joints (dark), where the sections step in
YTOP = SECT[-1][0]


def sect(y):
    """the section at the height y: (a, b, angle, ox, oz), smooth between the rows"""
    if y <= SECT[0][0]: return SECT[0][1:]
    for k in range(len(SECT) - 1):
        y0, y1 = SECT[k][0], SECT[k + 1][0]
        if y <= y1:
            t = (y - y0) / (y1 - y0); t = t * t * (3 - 2 * t)
            return tuple(SECT[k][i] + (SECT[k + 1][i] - SECT[k][i]) * t for i in range(1, 6))
    return SECT[-1][1:]


def shape(th, y, seed):
    """the section's radius factor at the angle th: lumps (harmonics whose phases and sizes drift up the rock, each bed its own) and the
    runnels (narrow vertical grooves, deeper up the body)"""
    bed = sum(1 for j in JOINTS if y > j)
    f, low = 1.0, 1.0 + 0.9 * max(0.0, min(1.0, (2.2 - y) / 2.0))   # the plinth broken more than the body
    for h, amp in ((2, 0.09 * low), (3, 0.075 * low), (4, 0.045 * low), (6, 0.025)):
        ph = 2 * math.pi * (hsh(bed, h, seed) + 0.35 * vnoise(y * 0.3, h * 3.1, seed + h))
        f += amp * (0.6 + 0.8 * vnoise(y * 0.45, h * 1.7, seed + 10 + h)) * math.cos(h * th + ph)
    deep = 0.0 if y < 1.5 else min(1.0, (y - 1.5) / 2.0) * (0.0 if y > 6.6 else 1.0)
    for g in range(6):
        gt = 2 * math.pi * hsh(g, 41, seed); dth = (th - gt + math.pi) % (2 * math.pi) - math.pi
        f -= deep * (0.12 + 0.09 * hsh(g, 42, seed)) * (0.35 + 1.1 * vnoise(y * 0.8, g * 2.3, seed + 20)) * math.exp(-(dth / 0.13) ** 2)
    return f


# the thin beds of the sandstone: (bottom, how far it stands out, tone, pinkness), 0.26-0.6 m thick, harder and softer by turns
BEDS, _y, _k = [], -1.7, 0
while _y < YTOP + 0.2:
    BEDS.append((_y, (hsh(_k, 51) - 0.5) * 0.05, 0.86 + 0.24 * hsh(_k, 52), hsh(_k, 53))); _y += 0.26 + 0.34 * hsh(_k, 54); _k += 1


def bed(y):
    """the bed at the height y and how near its lower joint is (1 in the joint, 0 inside the bed)"""
    k = max(i for i, b in enumerate(BEDS) if b[0] <= max(y, BEDS[0][0])); top = BEDS[k + 1][0] if k + 1 < len(BEDS) else YTOP + 1
    return BEDS[k], max(0.0, 1 - min(y - BEDS[k][0], top - y) / 0.06)


def stone(y, th, n, joint, b):
    """the colour at the height y, the angle th: each bed its own tone of ochre or pink, pale and rusty streaks drawn out down the faces (the
    wash of the rain), a grey crust growing upwards and on the weather side, darker in the joints and the runnels (n: the radius factor)"""
    c = mix(mix(OCHRE, PINK, b[3] * 1.2 - 0.1), PALE, 1.6 * (vnoise(th * 3.5 + 9, y * 0.22, 5) - 0.55))
    c = mix(c, RUST, 1.8 * (vnoise(th * 6 + 3, y * 0.3, 6) - 0.62))
    c = mix(c, CRUST, 0.12 + 0.07 * max(0.0, y - 3) + 1.5 * (vnoise(math.cos(th) * 2 + 5, y * 0.5 + math.sin(th) * 2, 7) - 0.58))
    k = b[2] * (1 - 0.34 * joint) * (0.93 + 0.14 * vnoise(th * 11 + 40, y * 6, 8)) * max(0.72, min(1.06, 1 + 0.9 * (n - 1)))
    c = mix(c, CRUST, 0.75 * (1.1 - y))   # (the lowest bed greyer, dusty)
    return tuple(v * k for v in c)


def lift(x, z):
    """the beds' tilt at (x, z) (none at the foot: the plinth's lowest ring stays under the ground)"""
    return TILT[0] * (x - CX) + TILT[1] * (z - CZ)


def rock(G, gc, detail):
    """the rock as rings up its height: each ring the section with its lumps and runnels, the thin beds standing out and falling back,
    roughened by noise (the eroded faces); the lowest ring under the ground wherever it stands, the beds tilted"""
    npts, step, rough = (48, 0.3, 0.13) if detail else (14, 0.55, 0.08)
    ys, y = [], SECT[0][0]
    while y < YTOP: ys.append(round(y, 3)); y += step
    if detail: ys = [y for y in ys if min(abs(y - b[0]) for b in BEDS) > 0.09] + [SECT[0][0]] + [b[0] + e for b in BEDS for e in (-0.05, 0.0, 0.06) if SECT[0][0] < b[0] + e < YTOP]
    ys = sorted(set(ys + [YTOP]))
    rings = []
    for q, y in enumerate(ys):
        a, b, ang, ox, oz = sect(y); c, s = math.cos(ang), math.sin(ang); ring = []
        tl = max(0.0, min(1.0, (y + 0.5) / 1.5)); bd, jt = bed(y)
        for k in range(npts):
            th = 2 * math.pi * k / npts; loop = lambda f, sd: vnoise(math.cos(th) * f + 20, math.sin(th) * f + 20 + y * 0.6, sd)
            n = shape(th, y, 3) * (1 + rough * (vnoise(math.cos(th) * 1.6 + 5, y * 0.9 + math.sin(th) * 1.6, 3) - 0.5) + rough * 0.6 * (loop(5.0, 4) - 0.5))
            jk = jt * max(0.0, min(1.0, 3.2 * loop(3.0, 13) - 1.1))   # (a joint opens and closes along the face)
            if detail: n *= 1 + bd[1] * (1 - jt) * (0.2 + 1.6 * loop(2.0, 12)) - 0.028 * jk
            e = th + ANG - ang   # (the same direction on every ring: the axis turns from the plinth to the body, the mesh and its streaks do not)
            u, v = a * math.cos(e) * n, b * math.sin(e) * n
            x, z = CX + ox + c * u - s * v, CZ + oz + s * u + c * v
            if q and y < 2.7:   # (the plinth's beds lie on each other: none hangs out over the one below)
                px, _, pz = G.v[rings[-1][k]]; mx, mz = CX + 0.6, CZ + 1.5; d, e = math.hypot(x - mx, z - mz), math.hypot(px - mx, pz - mz) + 0.02
                if d > e: x, z = mx + (x - mx) * e / d, mz + (z - mz) * e / d
            yy = ground(x, z) - 0.5 + 0.002 * q   # (the skirt: never lower than this, else the rings fold over each other under the higher ground)
            if q: yy = max(yy, gc + y + tl * lift(x, z))
            ring.append(G.add((x, yy, z), stone(y, th, n, jk if detail else 0.3, bd)))
        rings.append(ring)
    for j in range(len(rings) - 1):
        ym = (ys[j] + ys[j + 1]) / 2; a, b, ang, ox, oz = sect(ym); ctr = (CX + ox, gc + ym, CZ + oz)
        for k in range(npts):
            G.face([rings[j][k], rings[j][(k + 1) % npts], rings[j + 1][(k + 1) % npts], rings[j + 1][k]], ctr)
    top = rings[-1]; a, b, ang, ox, oz = sect(YTOP); tc = G.add((CX + ox, gc + YTOP + 0.2 + lift(CX + ox, CZ + oz), CZ + oz), CRUST)
    for k in range(npts): G.face([top[k], top[(k + 1) % npts], tc], d=(0, 1, 0))


def knob(G, x, y, z, hgt, r, lean, seed, detail):
    """a weathered knob on the head: a short irregular column, leaning, rounded at the top"""
    npts, nr = (12, 8) if detail else (5, 2)
    rings = []
    for t in range(nr + 1):
        f = t / nr; rr = r * (1.0 - 0.75 * f ** 2.6) * (1 + 0.25 * (vnoise(f * 3, seed, seed) - 0.5) + (0.05 if t % 3 else -0.05)); ring = []
        for k in range(npts):
            th = 2 * math.pi * k / npts; n = 1 + 0.3 * (vnoise(math.cos(th) * 1.3 + seed, math.sin(th) * 1.3 + f * 2, seed) - 0.5)
            col = tuple(v * (1.0 if t % 3 else 0.8) * (0.7 + 0.5 * n * min(1.0, 0.4 + f)) for v in mix(mix(OCHRE, PINK, hsh(seed, 3)), CRUST, 0.35 + 0.5 * f))
            ring.append(G.add((x + lean[0] * f * hgt + rr * n * math.cos(th), y + f * hgt, z + lean[1] * f * hgt + rr * n * 0.85 * math.sin(th)), col))
        rings.append(ring)
    for j in range(nr):
        ctr = (x + lean[0] * (j + 0.5) / nr * hgt, y + (j + 0.5) / nr * hgt, z + lean[1] * (j + 0.5) / nr * hgt)
        for k in range(npts):
            G.face([rings[j][k], rings[j][(k + 1) % npts], rings[j + 1][(k + 1) % npts], rings[j + 1][k]], ctr)
    tc = G.add((x + lean[0] * hgt, y + hgt + r * 0.12, z + lean[1] * hgt), CRUST)
    for k in range(npts): G.face([rings[-1][k], rings[-1][(k + 1) % npts], tc], d=(0, 1, 0))


def scree(G, n):
    """the fallen blocks: weathered pieces of the same stone, between a block and a boulder (a rounded box, its faces uneven), as high as they are
    wide, tilted, a third in the ground; the big ones few and at the foot, the small ones further out, most on the side of the rise"""
    for q in range(n):
        a = SPA + (hsh(q, 11) - 0.5) * (2.6 if q % 3 else 6.2); big = q < n // 4
        c0, s0 = math.cos(a - SPA), math.sin(a - SPA); foot = 1 / math.hypot(c0 / 9.0, s0 / 6.4)   # (the plinth's rim that way)
        d = foot + (0.2 + hsh(q, 12) * 1.4 if big else hsh(q, 12) ** 1.6 * 3.6); r = 0.65 + hsh(q, 13) * 0.45 if big else 0.18 + hsh(q, 13) ** 2 * 0.42
        x, z = CX + 0.9 + math.cos(a) * d, CZ + 2.4 + math.sin(a) * d
        ang, tl = hsh(q, 14) * math.pi, (hsh(q, 15) - 0.5) * 0.7; c, s, ct, st = math.cos(ang), math.sin(ang), math.cos(tl), math.sin(tl)
        lx, ly, lz = r * (1.0 + hsh(q, 16) * 0.5), r * (0.7 + hsh(q, 17) * 0.4), r * (0.8 + hsh(q, 18) * 0.35)
        y = min(ground(x, z), ground(x + r, z), ground(x - r, z), ground(x, z + r), ground(x, z - r)) + ly * 0.3
        base = mix(mix(OCHRE, PINK, hsh(q, 19)), PALE, hsh(q, 20) * 0.4); nu, nv = (12, 8) if big else (7, 6); rows = []
        for j in range(nv + 1):
            f = math.pi * (j / nv) - math.pi / 2; row = []
            for k in range(nu if 0 < j < nv else 1):
                t = 2 * math.pi * k / nu; p = (math.cos(f) * math.cos(t), math.sin(f), math.cos(f) * math.sin(t))
                m = 1 / sum(abs(v) ** 5 for v in p) ** 0.2; m = 0.35 + 0.65 * m   # (a rounded box)
                m *= 0.84 + 0.32 * vnoise(p[0] * 1.7 + q * 3.1, p[2] * 1.7 + p[1] * 2.3, 30)
                u, h, v = p[0] * m * lx, p[1] * m * ly, p[2] * m * lz; u, h = ct * u - st * h, st * u + ct * h
                lay = 0.86 + 0.22 * hsh(math.floor((p[1] * m + 1) * 3.2), q, 31)
                col = tuple(w * lay * (0.68 + 0.32 * min(1.0, max(0.0, (h / ly + 0.7)))) for w in mix(base, CRUST, 0.15 + 0.55 * max(0.0, p[1])))
                row.append(G.add((x + c * u - s * v, y + h, z + s * u + c * v), col))
            rows.append(row)
        for j in range(nv // 2 - 1, nv):   # (none of the underside, in the ground)
            A, B = rows[j], rows[j + 1]
            for k in range(nu):
                ids = [A[k % len(A)], A[(k + 1) % len(A)], B[(k + 1) % len(B)], B[k % len(B)]]; G.face(list(dict.fromkeys(ids)), (x, y, z))


def build(detail):
    G = Mesh()
    gc = ground(CX, CZ)
    rock(G, gc, detail)
    # the knobs on the head (the "crown"): four of different heights, not in a row, leaning out
    a, b, ang, ox, oz = sect(YTOP - 0.3); c, s = math.cos(ang), math.sin(ang)
    for k, (u, v, hgt, r) in enumerate(((-0.55, 0.15, 0.95, 0.36), (0.05, -0.2, 1.25, 0.42), (0.6, 0.25, 0.8, 0.33), (0.1, 0.45, 0.55, 0.3))):
        kx, kz = CX + ox + c * u - s * v, CZ + oz + s * u + c * v
        knob(G, kx, gc + YTOP - 0.45 + lift(kx, kz), kz, hgt, r, (0.12 * u, 0.12 * v), 20 + k, detail)
    if detail: scree(G, 26)
    return G

def to_blender(G, name):
    me = bpy.data.meshes.new(name)
    # the game's (x, y up, z) about the rock's point -> Blender's Z-up (x, -z, y); the glTF exporter turns it back to Y-up
    me.from_pydata([(x - CX, -(z - CZ), y) for (x, y, z) in G.v], [], G.f)
    mt = bpy.data.materials.get('stone') or bpy.data.materials.new('stone')
    mt.use_nodes = True; bs = mt.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Roughness'].default_value = 0.95
    me.materials.append(mt)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for k, c in enumerate(G.c): at.data[k].color = (*c, 1.0)
    me.color_attributes.active_color = at
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38))   # (rounded by the weather, the beds' edges sharp)
    me.validate(); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob


def export(ob, path):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_texcoords=False, export_normals=True, export_tangents=False, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=False,
                              export_cameras=False, export_lights=False, export_extras=False, export_animations=False)


bpy.ops.wm.read_factory_settings(use_empty=True)
os.makedirs(OUT, exist_ok=True)
for detail, fn in ((True, 'isalo.glb'), (False, 'isalo-far.glb')):
    G = build(detail)
    ob = to_blender(G, 'isalo' if detail else 'isalo_far')
    export(ob, os.path.join(OUT, fn))
    print(fn, len(G.v), 'vertices before the split,', len(G.f), 'faces,', os.path.getsize(os.path.join(OUT, fn)) // 1024, 'KB')
