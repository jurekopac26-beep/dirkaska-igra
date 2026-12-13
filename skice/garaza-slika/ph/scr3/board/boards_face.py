# Style board and compare board for the camera-facing placements (message 11), from the finals in out_ph/final_face<N>/.
# usage: venv/bin/python -I ph/scr3/board/boards_face.py '<json>'
#  json: {"styles":["a","b","c"], "rec":"a", "lab":{...}, "cap":{...}, "fin":"out_ph/final_face2/", "out":"out_ph/prev/",
#         "scn":[40,2330,1170,2880], "sub1":"...", "sub2":"...", "suffix":"_postavitev2"}
import json, os, sys
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
sys.path.insert(0, W + 'ph/scr3/board')
from boardlib import *
from PIL import Image, ImageDraw
o = json.loads(sys.argv[1])
FD = W + o.get('fin', 'out_ph/final_face2/')
F2 = FD + 'garaza_2160x4680%s.png'; F1 = FD + 'garaza_1080x2340%s.png'
SCN = tuple(o.get('scn', (40, 2330, 1170, 2880)))
WID = 1516; IN = WID - 2 * 36 - 2 * 22
S = o['styles']; rec = o.get('rec'); LAB = o['lab']; CAP = o['cap']; SUF = o.get('suffix', '')
outd = W + o.get('out', 'out_ph/prev/'); os.makedirs(outd, exist_ok=True)

def need(p):
    if not os.path.exists(p): raise SystemExit('missing ' + p)
    return p
def scene(tag):
    im = Image.open(need(F2 % tag)).convert('RGB')
    if im.size != (2160, 4680): raise SystemExit('not a 2x final: ' + F2 % tag)
    sc = im.crop(SCN)
    return sc.resize((IN, round(sc.size[1] * IN / sc.size[0])), Image.LANCZOS)
def tex(k, n):
    return Image.open(need(W + 'ph/scr3/%s/out/%s.png' % (k, n))).convert('RGB')
def row(ims, width, gap=20, bg=CARD):
    n = len(ims); w = (width - gap * (n - 1)) // n
    rs = [im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS) for im in ims]
    h = max(r.size[1] for r in rs); out = Image.new('RGB', (width, h), bg)
    for i, r in enumerate(rs): out.paste(r, (i * (w + gap), 0))
    return out
def stack(ims, gap=20, bg=CARD):
    w = max(i.size[0] for i in ims); h = sum(i.size[1] for i in ims) + gap * (len(ims) - 1)
    out = Image.new('RGB', (w, h), bg); y = 0
    for i in ims: out.paste(i, (0, y)); y += i.size[1] + gap
    return out
def tagged(im, text):
    """a label pill in the top-left corner of a picture (drawn on a copy)"""
    im = im.copy(); d = ImageDraw.Draw(im, 'RGBA'); f = F(30)
    w = d.textlength(text, font=f)
    d.rounded_rectangle((14, 14, 14 + w + 28, 14 + 48), radius=14, fill=(10, 14, 24, 215), outline=(255, 214, 92, 255), width=2)
    d.text((28, 22), text, font=f, fill=WH)
    return im

# 1) style board: the normal screens of each style on the shelf + both textures at full size
cards = []
for k in S:
    cards.append((LAB[k] + (' – moj predlog' if k == rec else ''), CAP[k],
                  stack([scene('_' + k), row([tex(k, 'wind_ris'), tex(k, 'below_ris')], IN)])))
B = board('Trije slogi zaslonov', o.get('sub1', ''), cards, WID, chosen=(S.index(rec) if rec in S else None),
          foot='Odgovor z eno črko: ' + ' / '.join(k.upper() for k in S) + '.')
p1 = outd + 'slogi_zaslonov' + SUF + '.png'; B.save(p1, optimize=True); print('slogi', p1, B.size)

# 2) compare board: today's game window vs the proposal, then P1 and P2 for every style
r = rec if rec in S else S[0]
now = Image.open(W + 'ph/cmp/game_cmp_today.png').convert('RGB')
prop = Image.open(need(F1 % ('_' + r + '_primerjava'))).convert('RGB')
cards = [('Klik na ⇄ Primerjaj',
          'Levo: tako je zdaj v igri (okno čez garažo). Desno: predlog – primerjava kar na ekranih na polici; levi ekran ostane '
          'avto v garaži (RIS G), desni pokaže avto za primerjavo (MERJASEC V8). Slog ' + r.upper() + ', možnost P1.',
          row([now, prop], IN, gap=24))]
for k in S:
    cards.append((LAB[k] + ' – primerjava',
                  'Zgoraj P1: na obeh ekranih veter in oprijem (levo RIS G – V GARAŽI, desno MERJASEC V8 – PRIMERJAVA). '
                  'Spodaj P2: na obeh ekranih pogled od spodaj s podatki.',
                  stack([tagged(scene('_' + k + '_primerjava'), 'P1 – veter in oprijem'),
                         tagged(scene('_' + k + '_primerjava_spodaj'), 'P2 – pogled od spodaj')])))
B = board('Primerjava na ekranih', o.get('sub2', ''), cards, WID, chosen=0,
          foot='Odgovor z eno besedo: P1 (veter na obeh ekranih) ali P2 (pogled od spodaj na obeh).')
p2 = outd + 'primerjava_na_ekranih' + SUF + '.png'; B.save(p2, optimize=True); print('primerjava', p2, B.size)
