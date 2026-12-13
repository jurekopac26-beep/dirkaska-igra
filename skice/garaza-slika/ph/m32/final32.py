# ph/m32/final32.py (copy of ph/m29/final29.py; default out dir out_ph/final_m32/). Message 32: three versions of the
# transition from the drawer chest to the bottom buttons, each with a backing behind the buttons so they stand out.
# The design layer is painted on the 2x render R2 (1x = its 2x2 box reduction) below 1x row Y0, BEFORE the bar matte is
# composited, so the buttons' rims, shadows and the yellow glow around Kupi fall on the new backing, and the exact photo
# copies of the buttons stay exact. Everything above Y0 is the m29 pipeline unchanged.
#   1  dark backing with a fade: the chest's navy melts into a dark navy panel (straight soft fade, rows 1864..1910)
#   2  metal kick plate: a brushed-steel plate with rivets under the chest (rows 1866..1900), a dark ribbed rubber mat below
#   3  glass panel: smoked frosted glass (the blurred scene behind it) with rounded top corners and a glowing blue edge
# Usage: final32.py <render dir> <ver 1|2|3> <tag> [out dir]
import sys, io, os, json, glob
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
RD = W + sys.argv[1].rstrip('/') + '/'
VER = int(sys.argv[2])
TAG = sys.argv[3]
OUT = W + (sys.argv[4] if len(sys.argv) > 4 else 'out_ph/final_m32/')
os.makedirs(OUT, exist_ok=True)
ICC = open(W + 'ph/out/srgb.icc', 'rb').read()
H1, W1 = 2340, 1080
HDR1, BTN1 = 225, 180                     # header rows (1x), top-button image's first row (1x)
Y0 = 1840                                 # 1x row: the design layer starts here, nothing above it changes
REF = W + 'out_ph/final_m32/garaza_%s_prehod_1_temna_podlaga.png'   # potrjena slika (13. 12.); final_m31 v predaji ni

def ld(p, f=np.float32): return np.asarray(Image.open(p).convert('RGB')).astype(f)
def u8(a): return np.clip(np.rint(a), 0, 255).astype(np.uint8)
def jpeg_rt(a8):
    b = io.BytesIO(); Image.fromarray(a8).save(b, 'JPEG', quality=100, subsampling=2); b.seek(0)
    return np.asarray(Image.open(b).convert('RGB'))
def lz(a8, s=2): return np.asarray(Image.fromarray(a8).resize((a8.shape[1] * s, a8.shape[0] * s), Image.LANCZOS))
def lzf(a, s=2):
    return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((a.shape[1] * s, a.shape[0] * s), Image.LANCZOS))
def erode(m, n):
    m = m.copy()
    for _ in range(n):
        o = m.copy(); o[1:] &= m[:-1]; o[:-1] &= m[1:]; o[:, 1:] &= m[:, :-1]; o[:, :-1] &= m[:, 1:]; m = o
    return m
def matte(d):
    K = ld(d + '/k.png'); Wt = ld(d + '/w.png')
    return K, np.clip(1.0 - (Wt - K) / 255.0, 0, 1)
def over(base, K, A):                      # premultiplied K, per-channel A
    return K + (1.0 - A) * base

# ---- design layer (all lengths in 1x px; evaluated at the 2x pixel centres)
def ss(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0.0, 1.0); return t * t * (3.0 - 2.0 * t)
def sms(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0.0, 1.0); return t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
def lerp3(c0, c1, t):                      # t (...) -> (..., 3)
    c0 = np.asarray(c0, np.float32); c1 = np.asarray(c1, np.float32)
    return c0 + (c1 - c0) * np.asarray(t, np.float32)[..., None]

def design(R2, ver):
    y0 = 2 * Y0
    Z = R2[y0:].astype(np.float32)
    hz, wz = Z.shape[:2]
    y = ((np.arange(y0, y0 + hz) + 0.5) / 2.0).astype(np.float32)[:, None]     # (hz, 1)
    x = ((np.arange(wz) + 0.5) / 2.0).astype(np.float32)[None, :]              # (1, wz)
    rng = np.random.default_rng(3200 + ver)
    dith = rng.uniform(-0.5, 0.5, (hz, wz, 1)).astype(np.float32)              # against banding in the gradients
    info = {}
    if ver == 1:
        a = sms(1864.0, 1910.0, y)[..., None]                                   # (hz, 1, 1) straight soft fade
        t = np.clip((y - 1880.0) / (2340.0 - 1880.0), 0, 1) ** 0.85
        col = lerp3((17, 25, 50), (7, 9, 17), t)                                # navy (chest 20,29,56) -> near black
        out = Z * (1 - a) + (col + dith) * a
        info = dict(fade_rows=[1864, 1910], panel_top=[17, 25, 50], panel_bottom=[7, 9, 17])
    elif ver == 2:
        P0, P1 = 1866.0, 1900.0                                                 # kick plate rows
        inP = (ss(P0 - 0.5, P0 + 0.5, y) * (1 - ss(P1 - 0.5, P1 + 0.5, y)))[..., None]
        below = ss(P1 - 0.5, P1 + 0.5, y)[..., None]
        g = np.clip((y - P0) / (P1 - P0), 0, 1)
        body = lerp3((134, 140, 150), (76, 81, 90), g ** 0.9)                   # (hz, 1, 3)
        n = rng.normal(0, 1, (hz, wz)).astype(np.float32)
        n = ndi.gaussian_filter1d(n, 80, axis=1, mode='wrap'); n /= n.std() + 1e-6       # horizontal brush streaks
        fine = rng.normal(0, 1, (hz, wz)).astype(np.float32)
        fine = ndi.gaussian_filter1d(fine, 6, axis=1); fine /= fine.std() + 1e-6
        plate = body + (2.4 * n + 1.0 * fine)[..., None]
        bev = np.exp(-((y - (P0 + 1.0)) / 0.9) ** 2)[..., None]                 # bright top bevel
        plate = plate + bev * np.array([62, 62, 60], np.float32)
        lip = np.exp(-((y - (P1 - 1.2)) / 1.0) ** 2)[..., None]                 # dark bottom lip
        plate = plate * (1 - 0.45 * lip)
        yc = 0.5 * (P0 + P1)
        for xc in np.linspace(54.0, 1026.0, 6):                                 # dome rivets
            dx = x - xc; dy = y - yc; d = np.sqrt(dx * dx + dy * dy)
            m = (1 - ss(3.1, 3.9, d))[..., None]
            if not m.any(): continue
            hl = np.clip(-(dx + dy) / 5.0, 0, 1)[..., None]
            rim = np.exp(-((d - 3.4) / 0.6) ** 2)[..., None]
            head = (np.array([92, 97, 106], np.float32) + 44 * hl) * (1 - 0.5 * rim)
            plate = plate * (1 - m) + head * m
        tm = np.clip((y - P1) / (2340.0 - P1), 0, 1)
        mat = lerp3((31, 33, 38), (23, 25, 29), tm)
        ph = np.mod(y - P1, 8.0)                                                # ribs every 8 px
        rib = np.where(ph < 1.0, 5.0, np.where(ph < 2.5, 2.0, np.where(ph < 3.5, -4.0, 0.0))).astype(np.float32)
        mat = mat + rib[..., None] + dith
        mat = mat * (1 - 0.55 * np.exp(-np.maximum(y - P1, 0) / 5.0))[..., None]   # the plate's shadow on the mat
        seam = np.exp(-((y - (P0 - 0.8)) / 0.8) ** 2)[..., None]                # dark seam chest / plate
        out = (Z * (1 - 0.6 * seam)) * (1 - inP - below) + plate * inP + mat * below
        info = dict(plate_rows=[P0, P1], rivets_x=[round(float(v), 1) for v in np.linspace(54.0, 1026.0, 6)],
                    mat_top=[31, 33, 38], mat_bottom=[23, 25, 29], rib_period=8)
    elif ver == 3:
        GX0, GX1, GT, RAD = 12.0, 1068.0, 1878.0, 30.0                          # panel, open at the bottom
        cx, hx = 0.5 * (GX0 + GX1), 0.5 * (GX1 - GX0)
        cyb, hy = 0.5 * (GT + 6000.0), 0.5 * (6000.0 - GT)
        qx = np.abs(x - cx) - (hx - RAD); qy = np.abs(y - cyb) - (hy - RAD)
        d = np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) + np.minimum(np.maximum(qx, qy), 0) - RAD
        a = (1 - ss(-0.5, 0.5, d))[..., None]
        B = np.stack([ndi.gaussian_filter(Z[..., c], 18, mode='nearest') for c in range(3)], 2)   # sigma 9 px at 1x
        glass = B * 0.20 + np.array([6, 12, 30], np.float32)
        glass = glass + (5.0 * np.exp(-np.maximum(y - GT, 0) / 60.0))[..., None] * np.array([0.6, 0.9, 1.3], np.float32)
        glass = glass + dith
        ihl = (0.10 * np.exp(-((d + 2.2) / 0.7) ** 2))[..., None]               # faint inner highlight under the edge
        glass = glass + ihl * (230.0 - glass)
        base = Z * (1 - a) + glass * a
        f = 0.25 + 0.75 * np.exp(-np.maximum(y - (GT + RAD), 0) / 240.0)        # the edge fades down the sides
        k = np.clip((0.95 * np.exp(-(d / 1.0) ** 2) + 0.40 * np.exp(-(d / 6.5) ** 2)) * f, 0, 1)[..., None]
        C = np.array([64, 150, 236], np.float32)
        out = 255.0 - (255.0 - base) * (1 - k * C / 255.0)                      # screen blend of the blue light
        info = dict(panel_x=[GX0, GX1], top=GT, radius=RAD, glass='blur sigma 9 px x0.20 + (6,12,30)', edge=[64, 150, 236])
    else:
        raise SystemExit('ver must be 1, 2 or 3')
    R = R2.copy(); R[y0:] = np.clip(out, 0, 255)
    return R, info

# ---- render
shots = sorted(glob.glob(RD + 'mon_j*.png')) or [RD + 'mon.png']
acc = None
for p in shots:
    a = ld(p, np.float64); acc = a if acc is None else acc + a
R2 = (acc / len(shots)).astype(np.float32)
del acc
assert R2.shape == (2 * H1, 2 * W1, 3), R2.shape
R2raw = R2
R2, dinfo = design(R2raw, VER)
R1 = R2.reshape(H1, 2, W1, 2, 3).mean(axis=(1, 3))

PH8 = np.asarray(Image.open(W + 'in/phone_1080x2340.jpg').convert('RGB'))
PH = PH8.astype(np.float32)
chk = dict(tag=TAG, ver=VER, render=RD.replace(W, ''), shots=len(shots))

# ---- mattes (1x)
Kh, Ah = matte(W + 'ph/m25/hud/r1')                       # 1080 x 225
Kb, Ab = matte(W + 'ph/btn/r1')                           # 1080 x 180
Abar = np.load(W + 'ph/drw/A_low.npy').astype(np.float32)[..., None].repeat(3, 2)
Kbar = ld(W + 'ph/drw/r_matte/m_black.png')
assert Kh.shape == (HDR1, W1, 3) and Kb.shape == (180, W1, 3) and Kbar.shape == (H1, W1, 3) and Abar.shape == (H1, W1, 3)
ahg = Ah.mean(2); abg = Abar.mean(2)
Mh1 = np.zeros((H1, W1), bool); Mh1[:HDR1] = erode(ahg > 0.999, 1)
Mb1 = erode(abg > 0.999, 1)
COPY1 = Mh1 | Mb1                                            # exact photo copies at 1x

# ---- 1x composite
o = R1.copy()
o[BTN1:BTN1 + 180] = over(o[BTN1:BTN1 + 180], Kb, Ab)
sl = o[:HDR1]; th = (ahg > 0.002)[..., None]
sl[:] = np.where(th, over(sl, Kh, Ah), sl)
tb = (abg > 0.002)[..., None]
o[:] = np.where(tb, over(o, Kbar, Abar), o)
o8 = jpeg_rt(u8(o)).copy()
o8[COPY1] = PH8[COPY1]
F1 = o8
assert np.array_equal(F1[COPY1], PH8[COPY1])

# ---- 2x composite
Kh2, Ah2 = matte(W + 'ph/m25/hud/r2')                      # 2160 x 450
Kb2, Ab2 = matte(W + 'ph/btn/r2')                          # 2160 x 360
assert Kh2.shape == (2 * HDR1, 2 * W1, 3) and Kb2.shape == (360, 2 * W1, 3)
Abar2 = np.clip(lzf(Abar[..., 0]), 0, 1)[..., None].repeat(3, 2)
Kbar2 = np.stack([np.clip(lzf(Kbar[..., c]), 0, 255) for c in range(3)], 2)
Kbar2 = np.minimum(Kbar2, 255.0 * Abar2)                   # keep the premultiplied colour within its alpha
PH2 = lz(PH8).astype(np.float32)
ahg2 = Ah2.mean(2); abg2 = Abar2.mean(2)
Mh2 = np.zeros((2 * H1, 2 * W1), bool); Mh2[:2 * HDR1] = erode(ahg2 > 0.999, 3)
Mb2 = erode(abg2 > 0.999, 3)
COPY2 = Mh2 | Mb2
o = R2.copy()
o[2 * BTN1:2 * BTN1 + 360] = over(o[2 * BTN1:2 * BTN1 + 360], Kb2, Ab2)
sl = o[:2 * HDR1]; th = (ahg2 > 0.002)[..., None]
sl[:] = np.where(th, over(sl, Kh2, Ah2), sl)
tb = (abg2 > 0.002)[..., None]
o[:] = np.where(tb, over(o, Kbar2, Abar2), o)
o[COPY2] = PH2[COPY2]
F2 = u8(o)

# ---- save
def save(a8, p): Image.fromarray(a8).save(p, 'PNG', icc_profile=ICC, optimize=True)
p1 = OUT + f'garaza_1080x2340{TAG}.png'; p2 = OUT + f'garaza_2160x4680{TAG}.png'
save(F1, p1); save(F2, p2)

# ---- checks
def bbox(m):
    ys, xs = np.nonzero(m); return [int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())] if len(ys) else None
d1 = np.abs(F1.astype(np.int16) - PH8.astype(np.int16)).max(2)
chk['copy1'] = dict(header_px=int(Mh1.sum()), bar_px=int(Mb1.sum()), exact=bool(np.array_equal(F1[COPY1], PH8[COPY1])),
                    header_bbox=bbox(Mh1), bar_bbox=bbox(Mb1))
full = abg > 0.999
chk['bar_opaque_1x'] = dict(px=int(full.sum()), equal_px=int((d1[full] == 0).sum()),
                            rim_px=int((full & ~Mb1).sum()), rim_maxdiff=int(d1[full & ~Mb1].max()) if (full & ~Mb1).any() else 0)
rows = np.nonzero(abg.max(1) > 0.999)[0]
chk['bar_rows_opaque'] = [int(rows.min()), int(rows.max())]
chk['bar_first_opaque_row'] = int(rows.min())
chk['header_rows_changed'] = int((d1[:HDR1].max(1) > 0).sum())
F2r = F2.astype(np.float32).reshape(H1, 2, W1, 2, 3).mean(axis=(1, 3))
dd = np.abs(F2r - F1.astype(np.float32)).max(2)
chk['x2_reduced_vs_x1'] = dict(mean=round(float(dd.mean()), 3), p99=round(float(np.percentile(dd, 99)), 1), max=round(float(dd.max()), 1))
# the design zone: what changed against the m31 final of the same render, and its brightest pixel
dz = dict(info=dinfo, y0_1x=Y0)
for s, F, CP, sc in ((1, F1, COPY1, 1), (2, F2, COPY2, 2)):
    ref = REF % ('1080x2340' if s == 1 else '2160x4680')
    if os.path.exists(ref):
        Rf = np.asarray(Image.open(ref).convert('RGB'))
        ch = np.abs(F.astype(np.int16) - Rf.astype(np.int16)).max(2) > 0
        cr = np.nonzero(ch.any(1))[0]
        dz[f'x{s}_first_changed_row'] = int(cr.min()) if len(cr) else None
        dz[f'x{s}_changed_px'] = int(ch.sum())
        dz[f'x{s}_identical_above_{Y0 * sc - 16 * sc}'] = bool(not ch[:Y0 * sc - 16 * sc].any())
        dz[f'x{s}_copies_unchanged'] = bool(not ch[CP].any())
    zone = np.zeros(F.shape[:2], bool); zone[Y0 * sc:] = True; zone &= ~CP
    v = F[zone]
    dz[f'x{s}_zone_max'] = int(v.max()); dz[f'x{s}_zone_px_ge250'] = int((v >= 250).any(1).sum())
    free = zone.copy(); free[:] &= ((abg if s == 1 else abg2) <= 0.002)          # pure design, no bar matte
    dz[f'x{s}_design_only_max'] = int(F[free].max())
chk['design'] = dz
chk['sizes'] = [list(Image.open(p1).size), list(Image.open(p2).size)]
chk['icc'] = [bool(Image.open(p1).info.get('icc_profile')), bool(Image.open(p2).info.get('icc_profile'))]
chk['files'] = [p1.replace(W, ''), p2.replace(W, '')]
json.dump(chk, open(OUT + f'check{TAG}.json', 'w'), indent=1)
print(json.dumps(chk))
