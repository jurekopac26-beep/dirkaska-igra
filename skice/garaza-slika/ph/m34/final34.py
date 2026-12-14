# ph/m34/final34.py: final picture for message 34 (straight back shelves, flat backing above them, no top buttons)
#   by grafting onto the confirmed picture of message 33 (out_ph/final_m33/garaza_*_predali_nagib_20_63.png).
#   'prej'  = the final32.py composite of the confirmed render m33_zt20 (its 2160x4680 is the confirmed 2160x4680 picture),
#   'potem' = the comp34.py composite of the changed render. Where the two are equal the confirmed pixel is taken,
#   elsewhere the pixel of 'potem' (README, 'presaditev'), but only in rows 0..YB-1 (the band of the shelves, the backing
#   above them and the top buttons). Below YB the change of the render is only the shelves' reflection in the car and on
#   the floor (a few levels); it is left out and counted in 'left_out' so the rest stays identical to the pixel.
# usage: venv/bin/python -I ph/m34/final34.py <comp34 dir> <comp34 tag> <render 'potem'> <tag> [out dir] [YB]
#   e.g. ph/m34/final34.py ph/m34/o/a1A _a1A m34_a1 _regali_ravno_1 out_ph/final_m34/
import sys, os, json, glob, hashlib, shutil
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
CD, CT, AFT, TAG = sys.argv[1].rstrip('/') + '/', sys.argv[2], sys.argv[3], sys.argv[4]
OUT = W + (sys.argv[5] if len(sys.argv) > 5 else 'out_ph/final_m34/'); os.makedirs(OUT, exist_ok=True)
YB = int(sys.argv[6]) if len(sys.argv) > 6 else 1200          # 1x: first row left out (a multiple of 16, quiet: <= 2 levels)
assert YB % 16 == 0
BEF, T32, T33 = 'm33_zt20', '_prehod_1_temna_podlaga', '_predali_nagib_20_63'
ICC = open(W + 'ph/out/srgb.icc', 'rb').read()
H1, W1, HDR1, BTN1 = 2340, 1080, 225, 180

def ld8(p): return np.asarray(Image.open(p).convert('RGB'))
def bbox(m):
    ys, xs = np.nonzero(m); return [int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())] if len(ys) else None
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
def shots(name):
    ps = sorted(glob.glob(W + 'ph/m33/f/' + name + '/mon_j*.png')); assert len(ps) == 4, (name, ps); return ps
def erode(m, n):
    m = m.copy()
    for _ in range(n):
        o = m.copy(); o[1:] &= m[:-1]; o[:-1] &= m[1:]; o[:, 1:] &= m[:, :-1]; o[:, :-1] &= m[:, 1:]; m = o
    return m
def lzf(a, s=2):
    return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((a.shape[1] * s, a.shape[0] * s), Image.LANCZOS))
def matteA(dn):
    K = ld8(dn + '/k.png').astype(np.float32); Wt = ld8(dn + '/w.png').astype(np.float32)
    return np.clip(1.0 - (Wt - K) / 255.0, 0, 1)

C1 = ld8(W + 'out_ph/final_m33/garaza_1080x2340' + T33 + '.png'); C2 = ld8(W + 'out_ph/final_m33/garaza_2160x4680' + T33 + '.png')
P1 = ld8(W + 'ph/m33/o/' + BEF + '/garaza_1080x2340' + T32 + '.png'); P2 = ld8(W + 'ph/m33/o/' + BEF + '/garaza_2160x4680' + T32 + '.png')
A1 = ld8(W + CD + 'garaza_1080x2340' + CT + '.png'); A2 = ld8(W + CD + 'garaza_2160x4680' + CT + '.png')
cj = json.load(open(W + CD + 'check' + CT + '.json'))
chk = dict(tag=TAG, composite_after=CD + 'garaza_*' + CT + '.png', render_after='ph/m33/f/' + AFT, render_before='ph/m33/f/' + BEF,
           confirmed='out_ph/final_m33/garaza_*' + T33 + '.png', band_rows_1x=[0, YB - 1], bg=cj.get('bg'), buttons=cj.get('buttons'))
try: chk['q_after'] = {k: v for k, v in json.load(open(W + 'ph/m33/f/' + AFT + '/opt.json'))['q'].items() if k in ('zt', 'ztc', 'ra', 'rs')}
except Exception: pass

# ---- graft, limited to rows 0..YB-1 (1x) / 0..2*YB-1 (2x)
band1 = np.zeros((H1, W1), bool); band1[:YB] = True
band2 = np.zeros((2 * H1, 2 * W1), bool); band2[:2 * YB] = True
ch1 = (P1 != A1).any(2); ch2 = (P2 != A2).any(2)
def left(ch, band, A, P):
    m = ch & ~band; d = np.abs(A.astype(np.int16) - P.astype(np.int16)).max(2)
    return dict(px=int(m.sum()), bbox=bbox(m), max=int(d[m].max()) if m.any() else 0, px_over_8=int((m & (d > 8)).sum()))
chk['graft'] = dict(taken_px_1x=int((ch1 & band1).sum()), taken_px_2x=int((ch2 & band2).sum()),
                    left_out_1x=left(ch1, band1, A1, P1), left_out_2x=left(ch2, band2, A2, P2),
                    quiet_rows_1x=[YB - 16, YB + 15], quiet_max_1x=int(np.abs(A1[YB - 16:YB + 16].astype(np.int16) - P1[YB - 16:YB + 16]).max()))
G1 = np.where((ch1 & band1)[..., None], A1, C1); G2 = np.where((ch2 & band2)[..., None], A2, C2)
p1 = OUT + 'garaza_1080x2340%s.png' % TAG; p2 = OUT + 'garaza_2160x4680%s.png' % TAG
Image.fromarray(G1).save(p1, 'PNG', icc_profile=ICC, optimize=True)
Image.fromarray(G2).save(p2, 'PNG', icc_profile=ICC, optimize=True)
G1 = ld8(p1); G2 = ld8(p2)                                     # checks run on the files as written

# ---- what may change: the render change (any of the four shots, 16x16 JPEG blocks + 1 px), the flat backing, the top buttons
m2 = np.zeros((2 * H1, 2 * W1), bool)
for a, b in zip(shots(BEF), shots(AFT)): m2 |= (ld8(a) != ld8(b)).any(2)
m1 = m2.reshape(H1, 2, W1, 2).any(axis=(1, 3))
def reach(m, s):
    h, w = m.shape; mcu = np.zeros((h // s + 1, w // s + 1), bool); ys, xs = np.nonzero(m); mcu[ys // s, xs // s] = True
    return ndi.binary_dilation(np.kron(mcu, np.ones((s, s), bool))[:h, :w], structure=np.ones((3, 3), bool))
bgr2 = (cj.get('bg') or {}).get('region_rows_2x') or [0, -1]
def expl(scale):
    h, w = H1 * scale, W1 * scale
    e = reach(m1 if scale == 1 else m2, 16 * scale)
    e[:(bgr2[1] + 2) // (2 // scale)] = True                      # the flat backing above the shelves' top line
    Ab = matteA(W + 'ph/btn/r%d' % scale).mean(2)
    bt = np.zeros((h, w), bool); bt[BTN1 * scale:BTN1 * scale + 180 * scale] = Ab > 0
    return e | reach(bt, 16 * scale), bt                         # final32 sends the 1x through a JPEG round trip: 16x16 blocks
E1, BT1 = expl(1); E2, BT2 = expl(2)
chk['render_changed'] = dict(px_1x=int(m1.sum()), bbox_1x=bbox(m1), px_2x=int(m2.sum()), bbox_2x=bbox(m2))

# ---- photo copies (the masks of final32.py, recomputed here)
PH8 = ld8(W + 'in/phone_1080x2340.jpg')
ahg = matteA(W + 'ph/m25/hud/r1').mean(2); Abar = np.load(W + 'ph/drw/A_low.npy').astype(np.float32)
Mh1 = np.zeros((H1, W1), bool); Mh1[:HDR1] = erode(ahg > 0.999, 1); COPY1 = Mh1 | erode(Abar > 0.999, 1)
ahg2 = matteA(W + 'ph/m25/hud/r2').mean(2); Abar2 = np.clip(lzf(Abar), 0, 1)
Mh2 = np.zeros((2 * H1, 2 * W1), bool); Mh2[:2 * HDR1] = erode(ahg2 > 0.999, 3); COPY2 = Mh2 | erode(Abar2 > 0.999, 3)
PH2 = np.asarray(Image.fromarray(PH8).resize((2 * W1, 2 * H1), Image.LANCZOS))
chk['photo_copies'] = dict(px_1x=int(COPY1.sum()), exact_1x=bool(np.array_equal(G1[COPY1], PH8[COPY1])),
                           px_2x=int(COPY2.sum()), exact_2x=bool(np.array_equal(G2[COPY2], PH2[COPY2])))

# ---- against the confirmed pictures
def vs(G, C, band, E, COPY):
    d = np.abs(G.astype(np.int16) - C.astype(np.int16)).max(2); c = d > 0; r = np.nonzero(c.any(1))[0]
    return c, dict(changed_px=int(c.sum()), bbox=bbox(c), max=int(d.max()), first_row=int(r.min()) if len(r) else None,
                   last_row=int(r.max()) if len(r) else None, changed_outside_band_px=int((c & ~band).sum()),
                   changed_in_photo_copies_px=int((c & COPY).sum()), changed_unexplained_px=int((c & ~E).sum()),
                   unexplained_bbox=bbox(c & ~E))
c1, chk['x1_vs_confirmed'] = vs(G1, C1, band1, E1, COPY1)
c2, chk['x2_vs_confirmed'] = vs(G2, C2, band2, E2, COPY2)
chk['buttons_removed_px'] = [int((c1 & BT1).sum()), int((c2 & BT2).sum())]
# ---- pixels >= 250 (any channel) against the confirmed pictures
def ge(a): return (a >= 250).any(2)
def groups(m, grow=8):
    lab, n = ndi.label(ndi.binary_dilation(m, structure=np.ones((3, 3), bool), iterations=grow))
    return [dict(px=int((m & (lab == i)).sum()), bbox=bbox(m & (lab == i))) for i in range(1, n + 1)]
g1n, g1o, g2n, g2o = ge(G1), ge(C1), ge(G2), ge(C2)
n1 = g1n & ~g1o; g2at1 = g2n.reshape(H1, 2, W1, 2).any(axis=(1, 3))   # 1x specks that the 2x does not have = JPEG overshoot
gr1 = groups(n1)
chk['ge250'] = dict(x1_new=int(n1.sum()), x1_gone=int((g1o & ~g1n).sum()), x1_new_groups=gr1[:12],
                    x1_new_max_group_px=max([g['px'] for g in gr1] or [0]), x1_new_also_ge250_in_2x=int((n1 & g2at1).sum()),
                    x1_gone_in_buttons=int((g1o & ~g1n & BT1).sum()),
                    x2_new=int((g2n & ~g2o).sum()), x2_gone=int((g2o & ~g2n).sum()))
# ---- files
i1, i2 = Image.open(p1), Image.open(p2)
chk['sizes'] = [list(i1.size), list(i2.size)]
chk['icc'] = [i1.info.get('icc_profile') == ICC, i2.info.get('icc_profile') == ICC]
chk['files'] = [p1.replace(W, ''), p2.replace(W, '')]
chk['sha256_16'] = [sha(p1), sha(p2)]
chk['checks'] = dict(
    photo_pixels_exact=bool(chk['photo_copies']['exact_1x'] and chk['photo_copies']['exact_2x']),
    sizes=bool(chk['sizes'] == [[W1, H1], [2 * W1, 2 * H1]]), icc=bool(all(chk['icc'])),
    before_2x_is_confirmed_2x=bool(np.array_equal(P2, C2)),
    changes_only_in_band_1x=bool(chk['x1_vs_confirmed']['changed_outside_band_px'] == 0),
    changes_only_in_band_2x=bool(chk['x2_vs_confirmed']['changed_outside_band_px'] == 0),
    changes_explained=bool(chk['x1_vs_confirmed']['changed_unexplained_px'] == 0 and chk['x2_vs_confirmed']['changed_unexplained_px'] == 0),
    left_out_small=bool(chk['graft']['left_out_1x']['max'] <= 60 and chk['graft']['quiet_max_1x'] <= 4),
    no_new_ge250_1x=bool(chk['ge250']['x1_new'] == 0), no_new_ge250_2x=bool(chk['ge250']['x2_new'] == 0))
dim = (C1.astype(np.float32) * 0.35 + 18).astype(np.uint8); dim[c1] = (255, 214, 92)
Image.fromarray(dim).save(OUT + 'spremembe%s.png' % TAG, optimize=True)
json.dump(chk, open(OUT + 'check%s.json' % TAG, 'w'), indent=1)
print(json.dumps(dict(checks=chk['checks'], graft=chk['graft'], x1=chk['x1_vs_confirmed'], ge250={k: v for k, v in chk['ge250'].items() if 'groups' not in k},
                      buttons_removed_px=chk['buttons_removed_px'])))
