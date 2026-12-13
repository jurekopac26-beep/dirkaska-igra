# ph/m33/final33.py: final picture for message 33 (tilt of the closed drawer rows) by grafting onto the confirmed picture.
#   'prej'  = render of the unchanged copy, 'potem' = render of the changed copy, both with the same pinned clock.
#   Both are composited by ph/m32/final32.py (version 1, dark backing). 1080x2340: where the two composites are equal the
#   pixel of the confirmed picture is taken, elsewhere the pixel of 'potem' (README, 'presaditev'), so everything the change
#   does not reach stays identical to the confirmed picture to the pixel. The graft is limited to the chest band (BAND):
#   outside it the two composites differ only by the ripple of the JPEG step in final32.py (a few pixels, <= 2 levels;
#   counted in check 'graft'), and there the confirmed pixel is kept. 2160x4680: the final32.py output of 'potem'
#   (no confirmed 2160x4680 picture is stored).
# Checks (README, 'Preverjanje') go to check<tag>.json, each on its own under 'checks': photo copies exact, sizes, ICC,
#   changes only in the chest band, no new pixels >= 250, and how well the reproduced confirmed picture ('prej') matches
#   the confirmed one.
# usage: venv/bin/python -I ph/m33/final33.py <render 'potem'> <tag> [render 'prej' = m33_prej] [out dir = out_ph/final_m33/]
#   renders are names in ph/m33/f/; composites are cached in ph/m33/o/<name>/
import sys, os, io, json, glob, hashlib, shutil, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
AFT = sys.argv[1]; TAG = sys.argv[2]
BEF = sys.argv[3] if len(sys.argv) > 3 else 'm33_prej'
OUT = W + (sys.argv[4] if len(sys.argv) > 4 else 'out_ph/final_m33/')
os.makedirs(OUT, exist_ok=True)
T32 = '_prehod_1_temna_podlaga'
CONF = W + 'out_ph/final_m32/garaza_1080x2340' + T32 + '.png'      # the confirmed picture (13. 12.)
ICC = open(W + 'ph/out/srgb.icc', 'rb').read()
H1, W1, HDR1 = 2340, 1080, 225
BAND = (1599, 1909)   # 1x rows of the chest band: from the top edge of the chest front (the first row the drawers reach)
                      # to the last row above the fully opaque dark backing (final32.py: opaque from row 1910)
CLOCK = (1122, 1142, 642, 670)   # 1x rows and columns of the wall clock's reflection on the turntable (README)

def ld8(p): return np.asarray(Image.open(p).convert('RGB'))
def bbox(m):
    ys, xs = np.nonzero(m); return [int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())] if len(ys) else None
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
def comp(name):
    """the final32.py composite of a render (cached)"""
    d = 'ph/m33/o/' + name + '/'
    ps = [W + d + 'garaza_%s%s.png' % (s, T32) for s in ('1080x2340', '2160x4680')]
    newest = max(os.path.getmtime(p) for p in glob.glob(W + 'ph/m33/f/' + name + '/mon*.png'))
    if not all(os.path.exists(p) and os.path.getmtime(p) > newest for p in ps):
        subprocess.run([sys.executable, '-I', W + 'ph/m32/final32.py', 'ph/m33/f/' + name, '1', T32, d],
                       check=True, stdout=subprocess.DEVNULL)
    return ps
def shots(name):
    ps = sorted(glob.glob(W + 'ph/m33/f/' + name + '/mon_j*.png'))
    assert len(ps) == 4, (name, ps)
    return ps

pb1, pb2 = comp(BEF); pa1, pa2 = comp(AFT)
C = ld8(CONF); P1 = ld8(pb1); A1 = ld8(pa1)
assert C.shape == P1.shape == A1.shape == (H1, W1, 3)
chk = dict(tag=TAG, render_before='ph/m33/f/' + BEF, render_after='ph/m33/f/' + AFT, confirmed=CONF.replace(W, ''), band_rows_1x=list(BAND))
try: chk['q_after'] = {k: v for k, v in json.load(open(W + 'ph/m33/f/' + AFT + '/opt.json'))['q'].items() if k in ('zt', 'ztc', 'ra', 'rs')}
except Exception: pass

# ---- graft (1x), limited to the chest band
ch1 = (P1 != A1).any(2)                                   # the composite changed here
band1 = np.zeros((H1, W1), bool); band1[BAND[0]:BAND[1] + 1] = True
out1 = ch1 & ~band1                                       # the ripple of the JPEG step outside the band: confirmed pixel kept
rr = np.nonzero(ch1.any(1))[0]
chk['graft'] = dict(composite_changed_px=int(ch1.sum()), composite_changed_rows=[int(rr.min()), int(rr.max())] if len(rr) else None,
                    taken_px=int((ch1 & band1).sum()), left_out_px=int(out1.sum()), left_out_bbox=bbox(out1),
                    left_out_max=int(np.abs(A1.astype(np.int16) - P1.astype(np.int16)).max(2)[out1].max()) if out1.any() else 0)
G1 = np.where((ch1 & band1)[..., None], A1, C)
p1 = OUT + 'garaza_1080x2340%s.png' % TAG; p2 = OUT + 'garaza_2160x4680%s.png' % TAG
Image.fromarray(G1).save(p1, 'PNG', icc_profile=ICC, optimize=True)
shutil.copyfile(pa2, p2)
G1 = ld8(p1); G2 = ld8(p2); P2 = ld8(pb2)                   # checks run on the files as written

# ---- the reproduced confirmed picture against the confirmed one (known: the wall clock's reflection on the turntable)
d = np.abs(P1.astype(np.int16) - C.astype(np.int16)).max(2)
clk = np.zeros((H1, W1), bool); clk[CLOCK[0]:CLOCK[1] + 1, CLOCK[2]:CLOCK[3] + 1] = True
chk['reproduced_vs_confirmed'] = dict(changed_px=int((d > 0).sum()), max=int(d.max()), bbox=bbox(d > 0),
                                      changed_outside_clock_reflection_px=int(((d > 0) & ~clk).sum()))

# ---- where the render itself changed (any of the four shots), reduced to 1x
m2 = np.zeros((2 * H1, 2 * W1), bool)
for a, b in zip(shots(BEF), shots(AFT)):
    m2 |= (ld8(a) != ld8(b)).any(2)
m1 = m2.reshape(H1, 2, W1, 2).any(axis=(1, 3))
chk['render_changed'] = dict(px_1x=int(m1.sum()), bbox_1x=bbox(m1), px_2x=int(m2.sum()), bbox_2x=bbox(m2))

# ---- photo copies (the masks of final32.py, recomputed here)
def matteA(dn):
    K = ld8(dn + '/k.png').astype(np.float32); Wt = ld8(dn + '/w.png').astype(np.float32)
    return np.clip(1.0 - (Wt - K) / 255.0, 0, 1)
def erode(m, n):
    m = m.copy()
    for _ in range(n):
        o = m.copy(); o[1:] &= m[:-1]; o[:-1] &= m[1:]; o[:, 1:] &= m[:, :-1]; o[:, :-1] &= m[:, 1:]; m = o
    return m
def lzf(a, s=2):
    return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((a.shape[1] * s, a.shape[0] * s), Image.LANCZOS))
PH8 = ld8(W + 'in/phone_1080x2340.jpg')
ahg = matteA(W + 'ph/m25/hud/r1').mean(2)
Abar = np.load(W + 'ph/drw/A_low.npy').astype(np.float32)
Mh1 = np.zeros((H1, W1), bool); Mh1[:HDR1] = erode(ahg > 0.999, 1)
COPY1 = Mh1 | erode(Abar > 0.999, 1)
ahg2 = matteA(W + 'ph/m25/hud/r2').mean(2)
Abar2 = np.clip(lzf(Abar), 0, 1)
Mh2 = np.zeros((2 * H1, 2 * W1), bool); Mh2[:2 * HDR1] = erode(ahg2 > 0.999, 3)
COPY2 = Mh2 | erode(Abar2 > 0.999, 3)
PH2 = np.asarray(Image.fromarray(PH8).resize((2 * W1, 2 * H1), Image.LANCZOS))
chk['photo_copies'] = dict(px_1x=int(COPY1.sum()), exact_1x=bool(np.array_equal(G1[COPY1], PH8[COPY1])),
                           px_2x=int(COPY2.sum()), exact_2x=bool(np.array_equal(G2[COPY2], PH2[COPY2])))

# ---- 1x against the confirmed picture
dc = np.abs(G1.astype(np.int16) - C.astype(np.int16)).max(2)
c1 = dc > 0
rows = np.nonzero(c1.any(1))[0]
# every changed pixel must come from a changed render pixel: the 16x16 JPEG blocks that hold one, plus 1 px (chroma upsampling)
mcu = np.zeros((H1 // 16 + 1, W1 // 16 + 1), bool)
ys, xs = np.nonzero(m1); mcu[ys // 16, xs // 16] = True
reach = np.kron(mcu, np.ones((16, 16), bool))[:H1, :W1]
reach = ndi.binary_dilation(reach, structure=np.ones((3, 3), bool))
chk['x1_vs_confirmed'] = dict(changed_px=int(c1.sum()), bbox=bbox(c1), max=int(dc.max()),
                              first_row=int(rows.min()) if len(rows) else None, last_row=int(rows.max()) if len(rows) else None,
                              changed_outside_band_px=int((c1 & ~band1).sum()), identical_outside_band=bool(not (c1 & ~band1).any()),
                              changed_in_photo_copies_px=int((c1 & COPY1).sum()),
                              changed_outside_reach_of_render_change_px=int((c1 & ~reach).sum()))
# ---- 2x against 'prej' (the same pipeline, the unchanged copy)
d2 = np.abs(G2.astype(np.int16) - P2.astype(np.int16)).max(2)
c2 = d2 > 0
rows2 = np.nonzero(c2.any(1))[0]
band2 = np.zeros((2 * H1, 2 * W1), bool); band2[2 * BAND[0]:2 * BAND[1] + 2] = True
chk['x2_vs_before'] = dict(changed_px=int(c2.sum()), bbox=bbox(c2), max=int(d2.max()),
                           first_row=int(rows2.min()) if len(rows2) else None, last_row=int(rows2.max()) if len(rows2) else None,
                           changed_outside_band_px=int((c2 & ~band2).sum()), identical_outside_band=bool(not (c2 & ~band2).any()),
                           changed_in_photo_copies_px=int((c2 & COPY2).sum()),
                           changed_outside_render_change_px=int((c2 & ~m2).sum()))
# ---- pixels >= 250 (any channel): new ones against the confirmed picture (1x) and against 'prej' (2x)
#      'changed_ge250' is the measure of ph/m32/verify32.py: the changed pixels that are >= 250
def ge(a): return (a >= 250).any(2)
def groups(m, grow=8):
    """the pixels of a mask gathered into nearby groups: how many and where"""
    lab, n = ndi.label(ndi.binary_dilation(m, structure=np.ones((3, 3), bool), iterations=grow))
    return [dict(px=int((m & (lab == i)).sum()), bbox=bbox(m & (lab == i))) for i in range(1, n + 1)]
g1n, g1o = ge(G1), ge(C); g2n, g2o = ge(G2), ge(P2)
chk['ge250'] = dict(x1_band_before=int((g1o & band1).sum()), x1_band_after=int((g1n & band1).sum()), x1_new=int((g1n & ~g1o).sum()),
                    x1_gone=int((g1o & ~g1n).sum()), x1_changed_ge250=int((g1n & c1).sum()),
                    x1_max_in_changed=int(G1[c1].max()) if c1.any() else None,
                    x1_before_groups=groups(g1o & band1), x1_after_groups=groups(g1n & band1),
                    x2_band_before=int((g2o & band2).sum()), x2_band_after=int((g2n & band2).sum()), x2_new=int((g2n & ~g2o).sum()),
                    x2_gone=int((g2o & ~g2n).sum()), x2_changed_ge250=int((g2n & c2).sum()),
                    x2_max_in_changed=int(G2[c2].max()) if c2.any() else None)
# ---- files
i1, i2 = Image.open(p1), Image.open(p2)
chk['sizes'] = [list(i1.size), list(i2.size)]
chk['icc'] = [i1.info.get('icc_profile') == ICC, i2.info.get('icc_profile') == ICC]
chk['files'] = [p1.replace(W, ''), p2.replace(W, '')]
chk['sha256_16'] = [sha(p1), sha(p2)]
# ---- the checks of the README, each on its own (no single flag: a moved bright detail is not the same as a failure)
rc = chk['reproduced_vs_confirmed']
chk['checks'] = dict(
    photo_pixels_exact=bool(chk['photo_copies']['exact_1x'] and chk['photo_copies']['exact_2x']),
    sizes=bool(chk['sizes'] == [[W1, H1], [2 * W1, 2 * H1]]),
    icc=bool(all(chk['icc'])),
    changes_only_in_chest_band_1x=bool(chk['x1_vs_confirmed']['identical_outside_band']),      # against the confirmed picture
    changes_only_in_chest_band_2x=bool(chk['x2_vs_before']['identical_outside_band']),         # against 'prej' of the same pipeline
    changes_explained_by_render=bool(chk['x1_vs_confirmed']['changed_outside_reach_of_render_change_px'] == 0
                                     and chk['x2_vs_before']['changed_outside_render_change_px'] == 0),
    no_new_ge250_1x=bool(chk['ge250']['x1_new'] == 0 and chk['ge250']['x1_changed_ge250'] == 0),
    no_new_ge250_2x=bool(chk['ge250']['x2_new'] == 0 and chk['ge250']['x2_changed_ge250'] == 0),
    reproduced_confirmed_identical=bool(rc['changed_px'] == 0),
    reproduced_confirmed_identical_except_clock_reflection=bool(rc['changed_outside_clock_reflection_px'] == 0 and rc['max'] <= 2))
# a picture of the changed pixels (1x): the confirmed picture dimmed, changed pixels yellow
dim = (C.astype(np.float32) * 0.35 + 18).astype(np.uint8); dim[c1] = (255, 214, 92)
Image.fromarray(dim).save(OUT + 'spremembe%s.png' % TAG, optimize=True)
json.dump(chk, open(OUT + 'check%s.json' % TAG, 'w'), indent=1)
print(json.dumps(chk))
