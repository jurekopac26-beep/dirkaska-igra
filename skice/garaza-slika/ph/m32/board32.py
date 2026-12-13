# ph/m32/board32.py, board for message 32 (from ph/m31/board31.py): three transitions from the drawer chest to the
#   bottom buttons, each with a backing behind the buttons; the m31 picture (vacuum A) as 'prej'.
# usage: venv/bin/python -I ph/m32/board32.py ['{json options}']
import json, os, sys
import numpy as np
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
sys.path.insert(0, W + 'ph/scr3/board')
from boardlib import *
from PIL import Image, ImageDraw
o = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
WID = 1516; IN = WID - 2 * 36 - 2 * 22
outd = W + o.get('out', 'out_ph/prev/'); os.makedirs(outd, exist_ok=True)
M25 = W + 'out_ph/final_m25/garaza_%s%s.png'
M28 = W + 'out_ph/final_m28/garaza_%s%s.png'
S1, S2 = '1080x2340', '2160x4680'

def ld(p, size=None):
    if not os.path.exists(p): raise SystemExit('missing ' + p)
    im = Image.open(p).convert('RGB')
    if size and im.size != size: raise SystemExit('wrong size %s: %s' % (im.size, p))
    return im
def fit(im, w):
    return im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)
def row(ims, width, gap=24, bg=CARD):
    n = len(ims); w = (width - gap * (n - 1)) // n
    rs = [fit(im, w) for im in ims]
    h = max(r.size[1] for r in rs); out = Image.new('RGB', (width, h), bg)
    for i, r in enumerate(rs): out.paste(r, (i * (w + gap), 0))
    return out
def col(ims, width, gap=18, bg=CARD):
    rs = [fit(im, width) for im in ims]
    out = Image.new('RGB', (width, sum(r.size[1] for r in rs) + gap * (len(rs) - 1)), bg); y = 0
    for r in rs: out.paste(r, (0, y)); y += r.size[1] + gap
    return out
def tagged(im, text, shown_w, px=30, hot=False):
    """a tag at the top left whose letters are about px tall once the picture is shown shown_w wide"""
    sz = max(12, round(px * im.size[0] / shown_w)); k = sz / 30
    im = im.copy(); d = ImageDraw.Draw(im, 'RGBA'); f = F(sz)
    w = d.textlength(text, font=f); h = sz + round(18 * k); x0 = y0 = round(14 * k)
    d.rounded_rectangle((x0, y0, x0 + w + round(28 * k), y0 + h), radius=round(14 * k), fill=(10, 14, 24, 215),
                        outline=(255, 214, 92, 255), width=max(2, round((4 if hot else 2) * k)))
    d.text((x0 + round(14 * k), y0 + (h - sz) // 2 - round(2 * k)), text, font=f, fill=YEL if hot else WH)
    return im

res = {}
M31 = W + 'out_ph/final_m31/garaza_%s_sesalnik_a_brisalec.png'
M32 = W + 'out_ph/final_m32/garaza_%s%s.png'
TAGS = ['_prehod_1_temna_podlaga', '_prehod_2_kovinsko_podnozje', '_prehod_3_steklena_plosca']
prej = ld(M31 % S2, (2160, 4680))
big = [ld(M32 % (S2, t), (2160, 4680)) for t in TAGS]
small = [ld(M32 % (S1, t), (1080, 2340)) for t in TAGS]
CR = tuple(o.get('cr', (0, 3280, 2160, 4680)))       # 1x rows 1640..2340: the lower drawers, the chest's base and all four buttons
half = (IN - 16) // 2
three = (IN - 2 * 20) // 3
names = ['1 temna podlaga', '2 kovinsko podnožje', '3 steklena plošča']
SUB = ('Spodnji del slike: omarica, prehod pod njo in štirje gumbi. Gumbi so isti kot prej, zamenjano je samo ozadje za njimi. '
       '1: modra omarica se mehko prelije v temno modro podlago. 2: pod omarico je jeklena letev z zakovicami, gumbi so na temni '
       'gumijasti preprogi z rebri. 3: gumbi so na temni stekleni plošči z modro svetlečim robom, skozi steklo se zabrisano vidijo tla.')
C1 = ('Zgoraj levo prej (gumbi na svetlih tleh garaže), nato različice 1, 2 in 3. Gumb »<« je bil prej skoraj enako svetel kot tla okoli njega.')
C2 = 'Nad omarico je vse enako kot na prejšnji sliki (sesalnik z brisalcem, različica A).'
g1 = row([tagged(prej.crop(CR), 'prej', half, px=24), tagged(big[0].crop(CR), names[0], half, px=24, hot=True)], IN, gap=16)
g2 = row([tagged(big[1].crop(CR), names[1], half, px=24), tagged(big[2].crop(CR), names[2], half, px=24)], IN, gap=16)
cards = [(o.get('c1t', 'Prehod in ozadje za gumbi (povečano)'), o.get('c1', C1), col([g1, g2], IN, gap=16)),
         ('Cele slike', o.get('c2', C2),
          row([tagged(im, n, three, px=22, hot=(i == 0)) for i, (im, n) in enumerate(zip(small, names))], IN, gap=20))]
title = o.get('title', 'Prehod iz omarice na spodnje gumbe: 3 različice')
foot = o.get('foot', 'En »ok« pomeni različico 1 (temna podlaga). Za drugo napiši »2« ali »3«.')
B = board(title, o.get('sub', SUB), cards, WID, chosen=0, foot=foot)
p = outd + o.get('name', 'm32_prehod_gumbi.png'); B.save(p, optimize=True); res['board'] = [p, list(B.size)]
print(json.dumps(res, indent=1))
