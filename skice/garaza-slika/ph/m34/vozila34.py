# ph/m34/vozila34.py: the two pictures of the button »Avti | Kamioni« (new message of 14. 12. evening), built on the
#   picture 1A of message 34 (out_ph/final_m34/garaza_*_regali_ravno_1A.png).
#   avti    = 1A + the button with »Avti« chosen (ph/m34/menu/vozila_avti_*, captured by ph/m34/vozila34.mjs) where the
#             photo's sound button was. Nothing else changes: the car and the photo's bottom row already are the cars group
#             (ris; VORTEX 4WD / MERJASEC V8; »Kupi · 85.000«; the captured row of the group matches the photo's row matte).
#   kamioni = graft as in final34.py: 'prej' = the comp34 composite of 1A's render (ph/m34/o/a1A), 'potem' = the comp34
#             composite of the lorry render with the lorries' bottom row (ph/m34/o/v_titan, comp34.py bar=). Where the two
#             are equal, 1A's pixel is taken, elsewhere the pixel of 'potem' (all rows: the lorry with its shadow and
#             reflections, the wings on the shelves in the vehicle's colour, the cards and the price); then the button with
#             »Kamioni« chosen.
#   The button: A = 1 - (w - k)/255, out = min(k, 255 A) + (1 - A) * out. At 1x it goes through a JPEG round trip
#   (quality 100, 4:2:0, as final32.py) and only the 16 x 16 blocks it touches are taken from it; at 2x directly (as comp34 menu=).
# usage: venv/bin/python -I ph/m34/vozila34.py [out dir]
#   out: <out dir>/garaza_{1080x2340,2160x4680}_vozila_{avti,kamioni}.png and check_vozila_{avti,kamioni}.json
import sys, os, io, json, hashlib
import numpy as np
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
OUT = W + (sys.argv[1] if len(sys.argv) > 1 else 'out_ph/final_m34/'); os.makedirs(OUT, exist_ok=True)
ICC = open(W + 'ph/out/srgb.icc', 'rb').read()
H1, W1, HDR1 = 2340, 1080, 225
SZ = {1: ('1080x2340', 'lo'), 2: ('2160x4680', 'hi')}
BASE = 'out_ph/final_m34/garaza_%s_regali_ravno_1A.png'
PREJ, POTEM = 'ph/m34/o/a1A/garaza_%s_a1A.png', 'ph/m34/o/v_titan/garaza_%s_v_titan.png'

def ld8(p): return np.asarray(Image.open(W + p).convert('RGB'))
def u8(a): return np.clip(np.rint(a), 0, 255).astype(np.uint8)
def jpeg_rt(a8):
    b = io.BytesIO(); Image.fromarray(a8).save(b, 'JPEG', quality=100, subsampling=2); b.seek(0)
    return np.asarray(Image.open(b).convert('RGB'))
def bbox(m):
    ys, xs = np.nonzero(m); return [int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())] if len(ys) else None
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
def blocks(m, s=16):
    h, w = m.shape; b = np.zeros(((h + s - 1) // s, (w + s - 1) // s), bool); ys, xs = np.nonzero(m); b[ys // s, xs // s] = True
    return b.repeat(s, 0).repeat(s, 1)[:h, :w]
def erode(m, n):
    m = m.copy()
    for _ in range(n):
        o = m.copy(); o[1:] &= m[:-1]; o[:-1] &= m[1:]; o[:, 1:] &= m[:, :-1]; o[:, :-1] &= m[:, 1:]; m = o
    return m
def matteA(d):
    k = ld8(d + 'k.png').astype(np.float32); w = ld8(d + 'w.png').astype(np.float32)
    return k, np.clip(1.0 - (w - k) / 255.0, 0, 1)

def button(o8, group, x):
    k, A = matteA('ph/m34/menu/vozila_%s_%s/' % (group, SZ[x][1]))
    m = A.max(2) > 0
    o = np.minimum(k, 255.0 * A) + (1.0 - A) * o8.astype(np.float32)
    zone = blocks(m) if x == 1 else m
    out = np.where(zone[..., None], jpeg_rt(u8(o)) if x == 1 else u8(o), o8)
    return out, dict(px=int(m.sum()), bbox=bbox(m), zone_px=int(zone.sum()), zone_bbox=bbox(zone)), zone

PH8 = ld8('in/phone_1080x2340.jpg')                                   # header pills of the photo must stay exact (1x)
_, ah = matteA('ph/m25/hud/r1/'); MH1 = np.zeros((H1, W1), bool); MH1[:HDR1] = erode(ah.mean(2) > 0.999, 1)

for group in ('avti', 'kamioni'):
    chk = dict(group=group, base=BASE % '*', button='ph/m34/menu/vozila_%s_{lo,hi}/' % group)
    if group == 'kamioni': chk.update(prej=PREJ % '*', potem=POTEM % '*', potem_check=json.load(open(W + 'ph/m34/o/v_titan/check_v_titan.json')).get('bar'))
    files = []
    for x in (1, 2):
        s = SZ[x][0]; B = ld8(BASE % s); G = B
        if group == 'kamioni':
            P, Q = ld8(PREJ % s), ld8(POTEM % s)
            ch = (P != Q).any(2); G = np.where(ch[..., None], Q, B)
            chk['x%d_graft' % x] = dict(taken_px=int(ch.sum()), taken_bbox=bbox(ch), differs_from_1A_px=int((G != B).any(2).sum()))
        G2, info, zone = button(G, group, x)
        p = OUT + 'garaza_%s_vozila_%s.png' % (s, group)
        Image.fromarray(G2).save(p, 'PNG', icc_profile=ICC, optimize=True); files.append(p)
        F = ld8(p.replace(W, ''))                                    # checks run on the file as written
        c = (F != B).any(2); cg = (F != G).any(2)
        chk['x%d' % x] = dict(button=info, changed_vs_1A_px=int(c.sum()), changed_vs_1A_bbox=bbox(c),
                              button_changed_outside_zone_px=int((cg & ~zone).sum()))
        if x == 1: chk['x1']['header_photo_pixels_exact'] = bool(np.array_equal(F[MH1], PH8[MH1]))
    ims = [Image.open(p) for p in files]
    chk['sizes'] = [list(i.size) for i in ims]; chk['icc'] = [i.info.get('icc_profile') == ICC for i in ims]
    chk['files'] = [p.replace(W, '') for p in files]; chk['sha256_16'] = [sha(p) for p in files]
    chk['checks'] = dict(sizes=chk['sizes'] == [[W1, H1], [2 * W1, 2 * H1]], icc=all(chk['icc']),
                         header_photo_pixels_exact=chk['x1']['header_photo_pixels_exact'],
                         button_only_in_its_zone=chk['x1']['button_changed_outside_zone_px'] == 0 and chk['x2']['button_changed_outside_zone_px'] == 0)
    if group == 'avti':
        chk['checks']['only_the_button_changed'] = all(chk['x%d' % x]['changed_vs_1A_px'] <= chk['x%d' % x]['button']['zone_px'] and
                                                       chk['x%d' % x]['button_changed_outside_zone_px'] == 0 for x in (1, 2))
    json.dump(chk, open(OUT + 'check_vozila_%s.json' % group, 'w'), indent=1)
    print(json.dumps(dict(group=group, checks=chk['checks'], x1=chk['x1'], x2=chk['x2'],
                          graft={k: v for k, v in chk.items() if k.endswith('_graft')})))
