# Boards for messages 16 and 17 on the camera-facing placement face4 (finals in out_ph/final_face4/):
#   1) "Klik na 3D": for every style the left screen before and after a tap on the "3D" pill (scene crop from the
#      2x finals) and both screen pictures at full size;
#   2) "Predali": open (today) / closed / after a tap on a drawer, whole phone pictures, then 2x crops of the front shelf.
# usage: venv/bin/python -I ph/scr3/board/boards_new.py '<json>'
#  json: {"fin":"out_ph/final_face4/","out":"out_ph/prev/","styles":["a","b","c"],"rec":"a","lab":{...},
#         "suffix":"_postavitev2b","open":"_a","closed":"_a_zaprti","click":"_a_klik_predal",
#         "sub3d":"...","subdr":"...","cap_dr":[...3 captions...]}
import json, os, sys
import numpy as np
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
sys.path.insert(0, W + 'ph/scr3/board')
from boardlib import *
from PIL import Image, ImageDraw
o = json.loads(sys.argv[1])
FD = W + o['fin']
F2 = FD + 'garaza_2160x4680%s.png'; F1 = FD + 'garaza_1080x2340%s.png'
WID = 1516; IN = WID - 2 * 36 - 2 * 22
S = o['styles']; rec = o.get('rec'); LAB = o['lab']; SUF = o.get('suffix', '')
outd = W + o.get('out', 'out_ph/prev/'); os.makedirs(outd, exist_ok=True)

def need(p):
    if not os.path.exists(p): raise SystemExit('missing ' + p)
    return p
def ld(p, size=None):
    im = Image.open(need(p)).convert('RGB')
    if size and im.size != size: raise SystemExit('wrong size %s: %s' % (im.size, p))
    return im
def tex(k, n):
    return ld(W + 'ph/scr3/%s/out/%s.png' % (k, n))
def fit(im, w):
    return im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)
def row(ims, width, gap=20, bg=CARD):
    n = len(ims); w = (width - gap * (n - 1)) // n
    rs = [fit(im, w) for im in ims]
    h = max(r.size[1] for r in rs); out = Image.new('RGB', (width, h), bg)
    for i, r in enumerate(rs): out.paste(r, (i * (w + gap), 0))
    return out
def stack(ims, gap=20, bg=CARD):
    w = max(i.size[0] for i in ims); h = sum(i.size[1] for i in ims) + gap * (len(ims) - 1)
    out = Image.new('RGB', (w, h), bg); y = 0
    for i in ims: out.paste(i, (0, y)); y += i.size[1] + gap
    return out
def tagged(im, text, sz=30):
    im = im.copy(); d = ImageDraw.Draw(im, 'RGBA'); f = F(sz)
    w = d.textlength(text, font=f); h = sz + 18
    d.rounded_rectangle((14, 14, 14 + w + 28, 14 + h), radius=14, fill=(10, 14, 24, 215), outline=(255, 214, 92, 255), width=2)
    d.text((28, 14 + (h - sz) // 2 - 2), text, font=f, fill=WH)
    return im

# 1) tap on "3D": the crop around the left screen is the box where the two 2x finals differ, padded, and never
#    smaller than the left monitor's usual box
res = {}
box = None
for k in S:
    a = np.asarray(ld(F2 % ('_' + k), (2160, 4680))).astype(np.int16)
    b = np.asarray(ld(F2 % ('_' + k + '_3d'), (2160, 4680))).astype(np.int16)
    dd = np.abs(a - b).max(2)
    # the crop follows the visible change (> thr3d levels): the screen's light on the shelf changes by 1-2 levels
    # far to the right, which would widen the crop to the whole shelf
    m = dd > o.get('thr3d', 2)
    ys, xs = np.nonzero(m)
    res[k] = dict(diff_px_any=int((dd > 0).sum()), diff_px_far_right_max=int(dd[:, 700:].max()),
                  diff_px=int(m.sum()), x=[int(xs.min()), int(xs.max())], y=[int(ys.min()), int(ys.max())]) if len(ys) else dict(diff_px=0)
    if len(ys):
        bb = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        box = bb if box is None else [min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3])]
if box is None: raise SystemExit('the 3D finals do not differ from the normal ones')
pad = o.get('pad3d', [60, 60, 60, 110])
box = [max(0, box[0] - pad[0]), max(0, box[1] - pad[1]), min(2160, box[2] + pad[2]), min(4680, box[3] + pad[3])]
res['crop3d'] = box
cards = []
for k in S:
    pre = ld(F2 % ('_' + k)).crop(box); post = ld(F2 % ('_' + k + '_3d')).crop(box)
    cards.append((LAB[k] + (' – moj predlog' if k == rec else ''),
                  o.get('cap3d', {}).get(k, 'Levo pred klikom (gumb »3D« izklopljen), desno po kliku (gumb »3D« vklopljen, prozoren 3D avto). Spodaj sliki levega zaslona v polni velikosti.'),
                  stack([row([tagged(pre, 'pred klikom'), tagged(post, 'po kliku na 3D')], IN, gap=24),
                         row([tex(k, 'wind_ris'), tex(k, 'wind_ris_3d')], IN, gap=24)])))
B = board('Klik na »3D« na levem ekranu', o.get('sub3d', ''), cards, WID, chosen=(S.index(rec) if rec in S else None),
          foot=o.get('foot3d', 'Slog izbereš na tabli »Trije slogi zaslonov«; gumb »3D« je v vseh treh enak.'))
p1 = outd + 'klik_3d' + SUF + '.png'; B.save(p1, optimize=True); res['board_3d'] = [p1, list(B.size)]

# 2) drawers: whole pictures, then 2x crops of the front shelf and the bottom buttons
op1, cl1, ck1 = (ld(F1 % o[t], (1080, 2340)) for t in ('open', 'closed', 'click'))
op2, cl2, ck2 = (ld(F2 % o[t], (2160, 4680)) for t in ('open', 'closed', 'click'))
cap = o.get('cap_dr', ['', '', ''])
zb = tuple(o.get('zoom_dr', (0, 2620, 2160, 4280)))
cards = [('Odprti, zaprti in klik na predal', cap[0],
          row([tagged(op1, 'zdaj – odprti', 40), tagged(cl1, 'zaprti', 40), tagged(ck1, 'klik na predal', 40)], IN, gap=24)),
         ('Zaprti predali od blizu (2×)', cap[1],
          row([tagged(op2.crop(zb), 'zdaj – odprti', 44), tagged(cl2.crop(zb), 'zaprti, gumbi višje', 44)], IN, gap=24)),
         ('Klik na predal od blizu (2×)', cap[2],
          row([tagged(cl2.crop(zb), 'zaprti', 44), tagged(ck2.crop(zb), 'po kliku na HEADLAMPS', 44)], IN, gap=24))]
B = board('Predali v sprednji polici', o.get('subdr', ''), cards, WID, chosen=None,
          foot=o.get('footdr', ''))
p2 = outd + 'predali' + SUF + '.png'; B.save(p2, optimize=True); res['board_drawers'] = [p2, list(B.size)]
print(json.dumps(res, indent=1))
