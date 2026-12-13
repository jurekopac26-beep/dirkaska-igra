# k11, variant A: the CLUB close view (scene.json + scene.bin from export.mjs) path traced in Cycles (CPU), linear out.
# blender -b --factory-startup --python blend.py -- MODE PCT SAMPLES OUTNAME
#   MODE obj : the diorama, the lawn invisible to the camera (it still bounces and takes shadows) -> premultiplied linear RGBA
#   MODE lawn: the lawn alone seen (the diorama camera-invisible, still casting) -> the lawn's radiance, for its lit fraction F
# axes: three (x, y, z) -> blender (x, -z, y); the camera's world matrix with that change only; vertical sensor fit, fov 30
import bpy, json, array, math, sys, time
from mathutils import Matrix, Vector
K = './'
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
MODE = a[0] if len(a) > 0 else 'obj'; PCT = int(a[1]) if len(a) > 1 else 100; SPP = int(a[2]) if len(a) > 2 else 256
OUT = a[3] if len(a) > 3 else 'a-' + MODE
SUN_DEG = 3.0
J = json.load(open(K + 'scene.json')); raw = open(K + 'scene.bin', 'rb').read()
def arr(name, t):
    o, n = J['binLayout'][name]; x = array.array(t); x.frombytes(raw[o:o + n]); return x
P, N, C, I = arr('position', 'f'), arr('normal', 'f'), arr('color', 'f'), arr('index', 'I')
nv, nt = len(P) // 3, len(I) // 3
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---- the diorama: shared vertices, the exported normals as custom split normals, the vertex colours (linear albedo) ----
# Cycles 4 starts its next rays on the surface with no offset: a face lying exactly on another part's face of the same plane and side
# (the start gantry's beam inside its posts: shared front, back and top faces) then shadows itself black. Coplanar, overlapping patches
# of different parts are therefore stepped back 0.3 mm a level (sub-pixel). The 60 triangles wound against their normals (the window
# panes turned to the sun, two tree cones) keep their winding: Cycles then shades a face seen from behind with the flipped normal, as
# the game's double-sided Lambert does (gl_FrontFacing: vLightBack); turning them lit the panes warm where the game's are dark.
Pl, Cl, Nl = list(P), list(C), list(N)
tris = [[I[3 * t], I[3 * t + 1], I[3 * t + 2]] for t in range(nt) if len({I[3 * t], I[3 * t + 1], I[3 * t + 2]}) == 3]
def V3(i): return (Pl[3 * i], Pl[3 * i + 1], Pl[3 * i + 2])
nflip = 0; TN = []
for tr in tris:
    A, B, Cc = V3(tr[0]), V3(tr[1]), V3(tr[2]); u = [B[k] - A[k] for k in range(3)]; w_ = [Cc[k] - A[k] for k in range(3)]
    g = [u[1] * w_[2] - u[2] * w_[1], u[2] * w_[0] - u[0] * w_[2], u[0] * w_[1] - u[1] * w_[0]]
    ns = [sum(Nl[3 * i + k] for i in tr) for k in range(3)]
    if sum(g[k] * ns[k] for k in range(3)) < 0: nflip += 1   # (counted only)
    l = math.sqrt(sum(x * x for x in g)) or 1.0; n = [x / l for x in g]; TN.append((n, sum(n[k] * A[k] for k in range(3))))
par = list(range(len(tris)))
def fd(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
def same(a, b): return abs(TN[a][1] - TN[b][1]) < 2e-4 and sum(TN[a][0][k] * TN[b][0][k] for k in range(3)) > 0.9999
em = {}
for t, tr in enumerate(tris):
    for k in range(3):
        e = (min(tr[k], tr[(k + 1) % 3]), max(tr[k], tr[(k + 1) % 3]))
        for o in em.get(e, []):
            if same(t, o): par[fd(t)] = fd(o)
        em.setdefault(e, []).append(t)
patch = {}
for t in range(len(tris)): patch.setdefault(fd(t), []).append(t)
groups = {}
for r_, ts in patch.items():
    n, dd = TN[r_]
    if sum(x * x for x in n) > 0.5: groups.setdefault(tuple(round(x, 3) for x in n), []).append((dd, r_))
def frame(n):
    a = (0.0, 1.0, 0.0) if abs(n[1]) < 0.9 else (1.0, 0.0, 0.0)
    u = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; l = math.sqrt(sum(x * x for x in u)); u = [x / l for x in u]
    return u, [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]
EPS = 3e-4; npush = 0; maxlev = 0; ndiff = 0
for nk, lst in groups.items():
    lst.sort(); cl = [[lst[0]]]
    for it in lst[1:]:
        if it[0] - cl[-1][-1][0] < 2e-4: cl[-1].append(it)
        else: cl.append([it])
    for c_ in cl:
        if len(c_) < 2: continue
        n = TN[c_[0][1]][0]; u, w_ = frame(n); bb = []
        for dd, r_ in c_:
            vs = {i for t in patch[r_] for i in tris[t]}; pu = [sum(V3(i)[k] * u[k] for k in range(3)) for i in vs]; pw = [sum(V3(i)[k] * w_[k] for k in range(3)) for i in vs]
            bb.append([min(pu), max(pu), min(pw), max(pw), (max(pu) - min(pu)) * (max(pw) - min(pw)), r_, 0, vs])
        bb.sort(key=lambda q: -max(patch[q[5]])); done = []   # the game draws one merged mesh with depth LEQUAL: the last-drawn patch shows
        for q in bb:
            used = {o[6] for o in done if min(q[1], o[1]) - max(q[0], o[0]) > 1e-4 and min(q[3], o[3]) - max(q[2], o[2]) > 1e-4}
            lv = 0
            while lv in used: lv += 1
            q[6] = lv; done.append(q)
            if lv:
                ov = [o for o in done[:-1] if min(q[1], o[1]) - max(q[0], o[0]) > 1e-4 and min(q[3], o[3]) - max(q[2], o[2]) > 1e-4]
                ci = next(iter(q[7])); co_ = next(iter(ov[0][7]))
                if max(abs(Cl[3 * ci + k] - Cl[3 * co_ + k]) for k in range(3)) > 0.02: ndiff += 1
                remap = {}
                for i in q[7]:
                    remap[i] = len(Pl) // 3
                    Pl.extend([Pl[3 * i + k] - n[k] * EPS * lv for k in range(3)]); Cl.extend(Cl[3 * i:3 * i + 3]); Nl.extend(Nl[3 * i:3 * i + 3])
                for t in patch[q[5]]: tris[t] = [remap[i] for i in tris[t]]
                npush += 1; maxlev = max(maxlev, lv)
print('GEOFIX against their normals (kept)', nflip, 'pushed patches', npush, 'max level', maxlev, 'colour-differing pushes', ndiff, 'patches', len(patch))
# The slab's green skirt is a vertical band whose normals the game points up, so the game lights it like the lawn (sun on it although
# the sun is behind it). A path tracer cannot light a face from behind; for the camera pass the band is laid flat instead, just above
# the slab's top layers, each corner slid along its own camera ray: the same pixels, the game's lighting, real shadows.
if MODE == 'obj':
    ce = J['cam']['matrix']; CAM = (ce[12], ce[13], ce[14])
    ytop = max(V3(i)[1] for t, tr in enumerate(tris) if abs(TN[t][0][1]) > 0.99 for i in tr if all(V3(j)[1] < 0.3 for j in tr)) + 5e-4
    sk = [t for t, tr in enumerate(tris) if abs(TN[t][0][1]) < 0.05 and sum(Nl[3 * i + 1] for i in tr) / 3 > 0.95]
    remap = {}
    for t in sk:
        for i in tris[t]:
            if i in remap: continue
            p_ = V3(i); s_ = (ytop - p_[1]) / (CAM[1] - p_[1]); remap[i] = len(Pl) // 3
            Pl.extend([p_[k] + (CAM[k] - p_[k]) * s_ for k in range(3)]); Cl.extend(Cl[3 * i:3 * i + 3]); Nl.extend([0.0, 1.0, 0.0])
        tris[t] = [remap[i] for i in tris[t]]
        A_, B_, C_ = (V3(i) for i in tris[t])   # (wound to face up, so the camera sees its front)
        if (B_[2] - A_[2]) * (C_[0] - A_[0]) - (B_[0] - A_[0]) * (C_[2] - A_[2]) < 0: tris[t][1], tris[t][2] = tris[t][2], tris[t][1]
    print('SKIRT laid flat', len(sk), 'tris at y', round(ytop, 4))
P, C, N = Pl, Cl, Nl; nv = len(P) // 3
verts = [(P[3 * i], -P[3 * i + 2], P[3 * i + 1]) for i in range(nv)]
faces = [tuple(tr) for tr in tris]
me = bpy.data.meshes.new('dio'); me.from_pydata(verts, [], faces); me.update()
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
rgba = array.array('f', [0.0]) * (4 * nv)
for i in range(nv): rgba[4 * i:4 * i + 4] = array.array('f', (C[3 * i], C[3 * i + 1], C[3 * i + 2], 1.0))
ca.data.foreach_set('color', rgba)
me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
if hasattr(me, 'use_auto_smooth'): me.use_auto_smooth = True; me.auto_smooth_angle = math.pi
me.normals_split_custom_set_from_vertices([(N[3 * i], -N[3 * i + 2], N[3 * i + 1]) for i in range(nv)])
dio = bpy.data.objects.new('dio', me); sc.collection.objects.link(dio)
m = bpy.data.materials.new('dio'); m.use_nodes = True; nd = m.node_tree.nodes; lk = m.node_tree.links; nd.clear()
at = nd.new('ShaderNodeAttribute'); at.attribute_name = 'Col'; at.attribute_type = 'GEOMETRY'
df = nd.new('ShaderNodeBsdfDiffuse'); df.inputs['Roughness'].default_value = 0.0
mo = nd.new('ShaderNodeOutputMaterial'); lk.new(at.outputs['Color'], df.inputs['Color']); lk.new(df.outputs['BSDF'], mo.inputs['Surface'])
dio.data.materials.append(m)

# ---- light: the sun (pi * intensity: Cycles' strength is irradiance) and the world (three's hemisphere: sky above, ground below) ----
sun = J['sun']; sp, st = Vector(sun['wpos']), Vector(sun['wtgt']); d3 = (sp - st).normalized(); dB = Vector((d3.x, -d3.z, d3.y))
hm = J['hemi']; hi = hm['intensity']; sky = [c * hi for c in hm['sky']]; grd = [c * hi for c in hm['ground']]
E0 = [sun['color'][c] * sun['intensity'] * d3.y + sky[c] for c in range(3)]   # the lit lawn's irradiance (three's units: radiance per albedo)
RHO = [grd[c] / E0[c] for c in range(3)]   # the lawn's albedo: lit, it gives back three's ground colour (the hemisphere's lower half)
ld = bpy.data.lights.new('sun', 'SUN'); ld.energy = math.pi * sun['intensity']; ld.color = sun['color'][:3]; ld.angle = math.radians(SUN_DEG)
lo = bpy.data.objects.new('sun', ld); lo.rotation_mode = 'QUATERNION'; lo.rotation_quaternion = dB.to_track_quat('Z', 'Y'); sc.collection.objects.link(lo)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wn = w.node_tree.nodes; wl = w.node_tree.links; wn.clear()
tc = wn.new('ShaderNodeTexCoord'); sx = wn.new('ShaderNodeSeparateXYZ'); gt = wn.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.0
mx = wn.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = grd + [1]; mx.inputs['B'].default_value = sky + [1]
bg = wn.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 1.0; wo = wn.new('ShaderNodeOutputWorld')
wl.new(tc.outputs['Generated'], sx.inputs[0]); wl.new(sx.outputs['Z'], gt.inputs[0]); wl.new(gt.outputs[0], mx.inputs['Factor'])
wl.new(mx.outputs['Result'], bg.inputs['Color']); wl.new(bg.outputs[0], wo.inputs['Surface'])

# ---- the lawn: the game's plane (111 m), a plain diffuse of albedo RHO ----
L = J['lawn']; lm = L['matrix']; cx, cy, cz = lm[12], lm[13], lm[14]; hw = L['w'] / 2
lme = bpy.data.meshes.new('lawn'); lme.from_pydata([(cx - hw, -(cz - hw), cy), (cx + hw, -(cz - hw), cy), (cx + hw, -(cz + hw), cy), (cx - hw, -(cz + hw), cy)], [], [(0, 1, 2, 3)])
lawn = bpy.data.objects.new('lawn', lme); sc.collection.objects.link(lawn)
lmat = bpy.data.materials.new('lawn'); lmat.use_nodes = True; ln = lmat.node_tree.nodes; ln.clear()
ld2 = ln.new('ShaderNodeBsdfDiffuse'); ld2.inputs['Color'].default_value = RHO + [1]; ld2.inputs['Roughness'].default_value = 0.0
lo2 = ln.new('ShaderNodeOutputMaterial'); lmat.node_tree.links.new(ld2.outputs['BSDF'], lo2.inputs['Surface']); lawn.data.materials.append(lmat)
if MODE == 'obj': lawn.visible_camera = False
else: dio.visible_camera = False

# ---- the camera: three's world matrix with the axis change; vertical fit, fov 30; the view offset as a lens shift ----
cm = J['cam']; e = cm['matrix']; M3 = Matrix([[e[0], e[4], e[8], e[12]], [e[1], e[5], e[9], e[13]], [e[2], e[6], e[10], e[14]], [e[3], e[7], e[11], e[15]]])
AX = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
cd = bpy.data.cameras.new('cam'); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24.0; cd.lens = 12.0 / math.tan(math.radians(cm['fov'] / 2))
v = cm['view']; cd.shift_x = v['offsetX'] / v['fullHeight']; cd.shift_y = -v['offsetY'] / v['fullHeight']   # (shift in units of the fitted side: the height)
cd.clip_start = 0.5; cd.clip_end = 1000.0
co = bpy.data.objects.new('cam', cd); co.matrix_world = AX @ M3; sc.collection.objects.link(co); sc.camera = co

# ---- render: CPU, 4 threads, linear Standard, transparent film, no denoiser (this Blender has none) ----
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = J['ren']['buf']; r.resolution_percentage = PCT
r.film_transparent = True; r.threads_mode = 'FIXED'; r.threads = 4
cy_ = sc.cycles; cy_.device = 'CPU'; cy_.samples = SPP; cy_.use_adaptive_sampling = True; cy_.adaptive_threshold = 0.005; cy_.use_denoising = False
cy_.max_bounces = 4; cy_.diffuse_bounces = 4; cy_.glossy_bounces = 0; cy_.transmission_bounces = 0; cy_.volume_bounces = 0; cy_.transparent_max_bounces = 2
cy_.caustics_reflective = False; cy_.caustics_refractive = False; cy_.seed = 1 if MODE == 'obj' else 7
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; sc.view_settings.gamma = 1
im = r.image_settings; im.file_format = 'OPEN_EXR'; im.color_mode = 'RGBA'; im.color_depth = '32'; im.exr_codec = 'ZIP'
r.filepath = K + OUT + '.exr'
if '--check' in a:   # the slab's corners and the camera, as three projects them
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    for p3 in [(-6.9, .1796, 10.23), (6.85, .1796, 10.23), (6.85, .1796, -1.56), (0, 3.066, 4.5)]:
        q = world_to_camera_view(sc, co, Vector((p3[0], -p3[2], p3[1]))); print('CHK', p3, round(q.x * 1920, 2), round((1 - q.y) * 1080, 2))
    sys.exit(0)
t0 = time.time(); bpy.ops.render.render(write_still=True); t1 = time.time()
img = bpy.data.images.load(r.filepath); W_, H_ = img.size; px = array.array('f', [0.0]) * (W_ * H_ * 4); img.pixels.foreach_get(px)
open(K + OUT + '.f32', 'wb').write(px.tobytes())
json.dump({'mode': MODE, 'w': W_, 'h': H_, 'spp': SPP, 'sec': round(t1 - t0, 1), 'E0': E0, 'rho': RHO, 'sun_deg': SUN_DEG, 'tris': len(faces)}, open(K + OUT + '.json', 'w'))
print('DONE', MODE, W_, H_, 'render s', round(t1 - t0, 1), 'E0', E0, 'rho', RHO)
