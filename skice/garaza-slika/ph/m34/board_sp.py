# Board for the spoiler tap on Kolibri (decision 14. 12.: »Naredi kako izgleda ko kliknes spojler. 3 razlicne moznosti.«),
# with the straight lit edge (user 14. 12.: »Naj bo tukaj ravna crta«). Output: out_ph/prev/m34_spojler_3.png
# usage: venv/bin/python -I ph/m34/board_sp.py ; inputs: out_ph/final_m34/garaza_*_klik_spojler{,_1,_2,_3}.png
import os, sys
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
sys.path.insert(0, W + 'ph/scr3/board')
from boardlib import *
from PIL import Image, ImageDraw
WID = 1516; IN = WID - 2 * 36 - 2 * 22
def ld(s, tag):
    p = W + 'out_ph/final_m34/garaza_%s_klik_spojler%s.png' % (s, tag); im = Image.open(p).convert('RGB')
    assert im.size == ((1080, 2340) if s == '1080x2340' else (2160, 4680)), p
    return im
def tagged(im, text, sz=30):
    im = im.copy(); d = ImageDraw.Draw(im, 'RGBA'); f = F(sz); w = d.textlength(text, font=f); h = sz + 18
    d.rounded_rectangle((14, 14, 14 + w + 28, 14 + h), radius=14, fill=(10, 14, 24, 215), outline=(255, 214, 92, 255), width=2)
    d.text((28, 14 + (h - sz) // 2 - 2), text, font=f, fill=WH); return im
def cols(items, width, gap=20, fs=24):
    n = len(items); w = (width - gap * (n - 1)) // n; f = F(fs, False); d0 = ImageDraw.Draw(Image.new('RGB', (9, 9)))
    ims = [im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS) for im, _ in items]
    th = max(measure(t, f, w) for _, t in items); ih = max(i.size[1] for i in ims)
    out = Image.new('RGB', (width, ih + 12 + th), CARD); d = ImageDraw.Draw(out)
    for k, (im, (_, t)) in enumerate(zip(ims, items)):
        x = k * (w + gap); out.paste(im, (x, 0)); text_block(d, x, ih + 12, t, f, WH, w)
    return out
S1, S2 = '1080x2340', '2160x4680'
now = tagged(ld(S1, ''), 'zdaj', 44); o = [tagged(ld(S1, '_%d' % k), str(k), 44) for k in (1, 2, 3)]
top = cols([(now, 'Zdaj (igra, modri avto): meni zgoraj, avto ostane cel svetel, svetijo krila na polici.'),
            (o[0], '1 – kamera ostane; sveti samo spojler, meni spodaj.'),
            (o[1], '2 – kamera se približa spojlerju (od zadaj, od strani); brez enobarvne podlage nad regali.'),
            (o[2], '3 – kamera gre za avto; spojler se vidi čez vso širino; brez enobarvne podlage nad regali.')], IN)
cr = {1: (300, 1120, 880, 1420), 2: (480, 960, 1440, 1800), 3: (400, 1260, 1400, 1700)}
zm = cols([(tagged(ld(S2, '_%d' % k).crop(cr[k]), str(k), 36), '') for k in (1, 2, 3)], IN, fs=8)
B = board('Dotik na spojler (Kolibri): 1, 2 ali 3',
          'Odločitev 14. 12. (dobesedno): »Naredi kako izgleda ko kliknes spojler. 3 razlicne moznosti.« Vse tri kot kupljen avto: '
          'sveti samo spojler, garaža in tla so zatemnjeni, meni »Zadnje krilo« je spodaj, izbrani »Rob na pokrovu« (90) je že na avtu. '
          'Rob med spojlerjem in streho je raven (»Naj bo tukaj ravna crta«).\nOdgovor: 1, 2 ali 3, ali »ok« za predlog (3).',
          [('Zdaj, 1, 2, 3', 'Cele slike; pod vsako, kaj se spremeni.', top),
           ('Od blizu (2×): raven rob spojlerja', 'Levo 1, sredina 2, desno 3.', zm)], WID, chosen=None,
          foot='Moj predlog: 3 (spojler se vidi v celoti, avto ostane prepoznaven, meni ga ne zakrije). '
               'Ni omenjeno, a se spremeni: pri 2 in 3 se kamera premakne (pri 1 ne), zato tam ni enobarvne podlage nad regali '
               '(regali so drugje; v igri bi jo bilo treba narisati v 3D); antena na strehi ostane zatemnjena.')
os.makedirs(W + 'out_ph/prev', exist_ok=True); B.save(W + 'out_ph/prev/m34_spojler_3.png', optimize=True); print(B.size)
