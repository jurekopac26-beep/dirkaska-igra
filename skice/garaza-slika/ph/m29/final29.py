# (m28 copy of ph/m25/final25.py; default out dir out_ph/final_m29/) Message 25/26 finals: the whole 3D frame re-rendered (ph/m25/rend25.mjs, photo camera pinned) composited with the
# phone screenshot's own HUD pixels.
#   2x render = mean of the jittered shots mon_j*.png (2160 x 4680); 1x render = its 2x2 box reduction.
#   Header (1x rows 0..224): photo pixels inside the pills (matte ph/m25/hud/r1 A > 0.999, eroded 1 px at 1x), the HUD
#     matte K + (1 - A) * render on the pills' rim and shadows, render elsewhere.
#   Top buttons (sound left, Primerjaj right): ph/btn/r1 (1x, row 180) / r2 (2x, row 360), K + (1 - A) * render.
#   Bottom bar at its original rows (D = 0): photo pixels where ph/drw/A_low.npy > 0.999 (eroded 1 px), the matte
#     ph/drw/r_matte/m_black.png on the rim / gaps, render elsewhere.
#   1x: everything that is not an exact photo copy goes through a JPEG Q100 4:2:0 round trip (as the earlier finals),
#     then the exact photo copies are put back. 2x: Lanczos-enlarged photo for the copied pixels (eroded 3 px), the 2x
#     header matte (r2), the Lanczos-enlarged bar matte, the native 2x render elsewhere.
# Usage: final25.py <render dir> <tag> [out dir]   (writes garaza_1080x2340<tag>.png, garaza_2160x4680<tag>.png,
#        check<tag>.json in out dir, default out_ph/final_m29/)
import sys, io, os, json, glob
import numpy as np
from PIL import Image
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
RD = W + sys.argv[1].rstrip('/') + '/'
TAG = sys.argv[2]
OUT = W + (sys.argv[3] if len(sys.argv) > 3 else 'out_ph/final_m29/')
os.makedirs(OUT, exist_ok=True)
ICC = open(W + 'ph/out/srgb.icc', 'rb').read()
H1, W1 = 2340, 1080
HDR1, BTN1 = 225, 180                     # header rows (1x), top-button image's first row (1x)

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

# ---- render
shots = sorted(glob.glob(RD + 'mon_j*.png')) or [RD + 'mon.png']
acc = None
for p in shots:
    a = ld(p, np.float64); acc = a if acc is None else acc + a
R2 = (acc / len(shots)).astype(np.float32)
assert R2.shape == (2 * H1, 2 * W1, 3), R2.shape
R1 = R2.reshape(H1, 2, W1, 2, 3).mean(axis=(1, 3))

PH8 = np.asarray(Image.open(W + 'in/phone_1080x2340.jpg').convert('RGB'))
PH = PH8.astype(np.float32)
chk = dict(tag=TAG, render=RD.replace(W, ''), shots=len(shots))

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
# the bar's first fully opaque row per column band (VORTEX card top ~1912 in the phone)
chk['bar_first_opaque_row'] = int(rows.min())
chk['header_rows_changed'] = int((d1[:HDR1].max(1) > 0).sum())
hd = np.abs(PH[:HDR1] - Kh).max(2)
chk['hdr_ph_minus_K_in_copy'] = dict(mean=round(float(hd[Mh1[:HDR1]].mean()), 2), p99=round(float(np.percentile(hd[Mh1[:HDR1]], 99)), 1))
bd = np.abs(PH - Kbar).max(2)
chk['bar_ph_minus_K_in_copy'] = dict(mean=round(float(bd[Mb1].mean()), 2), p99=round(float(np.percentile(bd[Mb1], 99)), 1))
F2r = F2.astype(np.float32).reshape(H1, 2, W1, 2, 3).mean(axis=(1, 3))
dd = np.abs(F2r - F1.astype(np.float32)).max(2)
chk['x2_reduced_vs_x1'] = dict(mean=round(float(dd.mean()), 3), p99=round(float(np.percentile(dd, 99)), 1), max=round(float(dd.max()), 1))
chk['sizes'] = [list(Image.open(p1).size), list(Image.open(p2).size)]
chk['icc'] = [bool(Image.open(p1).info.get('icc_profile')), bool(Image.open(p2).info.get('icc_profile'))]
chk['files'] = [p1.replace(W, ''), p2.replace(W, '')]
json.dump(chk, open(OUT + f'check{TAG}.json', 'w'), indent=1)
print(json.dumps(chk))
