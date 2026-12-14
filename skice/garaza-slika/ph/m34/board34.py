# Boards for message 34 (out_ph/prev/): back shelves 1 / 2, background above the shelves A / B, the two removed header
# buttons before / after, and the three states after a tap (spoiler, lights, front right window) for a bought car.
# usage: venv/bin/python -I ph/m34/board34.py [regali,podlaga,gumba,klik]   (default: all four)
# W is derived from this script's location (ph/m34/board34.py -> W); the library is ph/scr3/board/boardlib.py.
# Inputs (all in the repository): out_ph/final_m33/..._predali_nagib_20_63.png (confirmed 14. 12.),
#   out_ph/final_m34/..._regali_ravno_{1A,2A,1B}.png, out_ph/final_m34/..._klik_{spojler,luci,sipa}.png.
import json, os, sys
import numpy as np
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
sys.path.insert(0, W + 'ph/scr3/board')
from boardlib import *
from PIL import Image, ImageDraw

WID = 1516; IN = WID - 2 * 36 - 2 * 22
OUT = W + 'out_ph/prev/'
CONF = 'out_ph/final_m33/garaza_%s_predali_nagib_20_63.png'
FIN = 'out_ph/final_m34/garaza_%s%s.png'
S1, S2 = '1080x2340', '2160x4680'
MSG = ('»Omare vzadej pri desno in levem robu postavi da so naravnost. Zbrisi gumb primerjaj in glasnost. '
       'Nad omaro naj bo enobarvno kot pod omaro da bodo gumbi bolje vidni. Naredi kako je ko kliknes luci, '
       'spredno desno sipo in spojler«')
NAV = 'Rumen okvir = moj predlog (privzeto). Odgovor: ena črka ali številka, ali »ok« za privzeto.'

def ld(rel, size):
    p = W + rel
    if not os.path.exists(p): raise SystemExit('missing ' + rel)
    im = Image.open(p).convert('RGB')
    if im.size != size: raise SystemExit('wrong size %s: %s' % (im.size, rel))
    return im
def conf(s): return ld(CONF % s, (1080, 2340) if s == S1 else (2160, 4680))
def fin(s, tag): return ld(FIN % (s, tag), (1080, 2340) if s == S1 else (2160, 4680))
def fit(im, w): return im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)
def row(ims, width, gap=24, bg=CARD):
    n = len(ims); w = (width - gap * (n - 1)) // n
    rs = [fit(im, w) for im in ims]
    h = max(r.size[1] for r in rs); out = Image.new('RGB', (width, h), bg)
    for i, r in enumerate(rs): out.paste(r, (i * (w + gap), 0))
    return out
def stack(ims, gap=24, bg=CARD):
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
def ring(im, xy, r, w=6):
    im = im.copy(); d = ImageDraw.Draw(im); x, y = xy
    for rr, col in ((r + w, (10, 14, 24)), (r, YEL)):
        d.ellipse((x - rr, y - rr, x + rr, y + rr), outline=col, width=w)
    return im
def save(B, name):
    os.makedirs(OUT, exist_ok=True); p = OUT + name; B.save(p, optimize=True)
    return ['out_ph/prev/' + name, list(B.size)]

res = {}
which = (sys.argv[1] if len(sys.argv) > 1 else 'regali,podlaga,gumba,klik').split(',')

# 1) back shelves: now / 1 / 2 (all with background A and without the two buttons)
if 'regali' in which:
    cr = (0, 0, 2160, 1500)          # 2x rows 0..1499 = 1x 0..749: the shelves and the header
    c2, a2, b2 = conf(S2), fin(S2, '_regali_ravno_1A'), fin(S2, '_regali_ravno_2A')
    cards = [('Zdaj (potrjeno 14. 12.)', 'Krajni regali so zasukani (levo eden, desno dva), gumba »Primerjaj« in zvok sta še v glavi.',
              c2.crop(cr)),
             ('1 – ena ravna vrsta v sedanji velikosti', 'Vseh pet regalov v eni ravni vrsti, velikost ostane; krajna regala odreže rob slike.',
              a2.crop(cr)),
             ('2 – ravna vrsta, pomanjšana', 'Vrsta je pomanjšana (merilo 0,94), da se vidita oba konca; manjša sta tudi srednja regala.',
              b2.crop(cr)),
             ('Cele slike', 'Levo zdaj, sredina 1, desno 2. Spodnji del slike je pri vseh enak potrjeni sliki.',
              row([tagged(conf(S1), 'zdaj', 40), tagged(fin(S1, '_regali_ravno_1A'), '1', 40), tagged(fin(S1, '_regali_ravno_2A'), '2', 40)], IN))]
    B = board('Regali zadaj: 1 ali 2', 'Sporočilo 34 (dobesedno): ' + MSG + '\n' + NAV, cards, WID, chosen=1,
              foot='Ni omenjeno, a se spremeni: v zadnji steni desno je niša s temnim dnom (ravna vrsta sicer seže skozi steno; '
                   'v igri bi morala biti stena ~0,45 m bolj zadaj ali vrsta premaknjena). Pri 2 se vidita konca vrste: levo temna '
                   'stena z orodjem in okvirjem z opozorilnimi črtami, desno siva stena. Obe možnosti imata podlago A in sta brez '
                   'gumbov »Primerjaj« in zvok.')
    res['regali'] = save(B, 'm34_regali.png')

# 2) background above the shelves: A (wings stay) / B (wings with labels on the top shelf removed)
if 'podlaga' in which:
    cr = (0, 0, 2160, 960)           # 2x rows 0..959: header, flat background, top shelf
    zm = (0, 0, 1080, 560)           # 2x zoom of the left half of the top shelf
    a2, b2 = fin(S2, '_regali_ravno_1A'), fin(S2, '_regali_ravno_1B')
    cards = [('Zdaj (potrjeno 14. 12.)', 'Nad regali se vidijo strop, nosilci z lučmi in stena.', conf(S2).crop(cr)),
             ('A – enobarvna podlaga, krila ostanejo', 'Nad zgornjo črto regalov je enobarvna temno modra podlaga (barva podlage pod omarico, 17, 25, 50); '
              'krila z oznakami na zgornji polici ostanejo in segajo v podlago.', a2.crop(cr)),
             ('B – enobarvna podlaga, brez kril na zgornji polici', 'Kot A, le da krila z oznakami in njihova stojala na zgornji polici izginejo; '
              'zgornja črta regalov je čista.', b2.crop(cr)),
             ('A in B od blizu (2×, levi del)', 'Levo A, desno B.',
              row([tagged(a2.crop(zm), 'A', 40), tagged(b2.crop(zm), 'B', 40)], IN))]
    B = board('Podlaga nad regali: A ali B', 'Iz sporočila 34: »Nad omaro naj bo enobarvno kot pod omaro da bodo gumbi bolje vidni.« '
              'Obe možnosti: regali 1, brez gumbov »Primerjaj« in zvok.\n' + NAV, cards, WID, chosen=1,
              foot='Ni omenjeno, a se spremeni: pri B izginejo krila z oznakami na zgornji polici (in njihov odsev na strehi avta). '
                   'Glava (»NAJPREJ KUPI ALI NAJEMI AVTO«, 2.050.900) ostane nespremenjena.')
    res['podlaga'] = save(B, 'm34_podlaga.png')

# 3) the two header buttons: before / after (on 1A)
if 'gumba' in which:
    cr = (0, 300, 2160, 840)         # 2x rows 300..839 = 1x 150..419
    cards = [('Prej (potrjeno 14. 12.)', 'Levo gumb za zvok, desno »Primerjaj«.', conf(S2).crop(cr)),
             ('Potem – oba izbrisana', 'Pod gumboma je izris garaže (regali 1, podlaga A); drugih gumbov v glavi ni.', fin(S2, '_regali_ravno_1A').crop(cr))]
    B = board('Gumba »Primerjaj« in zvok: prej in potem', 'Iz sporočila 34: »Zbrisi gumb primerjaj in glasnost.«\n'
              'Samo potrditev: »ok« = oba ostaneta izbrisana.', cards, WID, chosen=1,
              foot='Izbris je narejen v vseh možnostih (1, 2, A, B) in v treh stanjih po kliku.')
    res['gumba'] = save(B, 'm34_gumba.png')

# 4) the three states after a tap, as for a bought car (decision 14. 12.); base 1A
if 'klik' in which:
    base = fin(S1, '_regali_ravno_1A')
    K = 1080 / 384                   # CSS px of the 384 x 832 canvas -> 1x pixels
    st = [('spojler', 'Spojler (dotik na zadnje krilo avta)', (50, 232),
           'Odpre se meni »Zadnje krilo« zgoraj pod glavo (Spojlerji, Krila; izbrano »Rob na pokrovu«, oprijem +1 %, 90 kovancev; '
           '»‹ Nazaj«, »Kupi in namesti · 90«). Garaža se zatemni, osvetljena ostanejo krila na zgornji polici.'),
          ('luci', 'Luči (dotik na sprednji žaromet)', (358, 327),
           'Odpre se meni »Žarometi« zgoraj pod glavo (Halogenski, LED, Bi-LED, Matrični in laserski; '
           '»Kupi in namesti · 80«). Garaža se zatemni, spodaj se predal z žarometi (HEADLAMPS) obarva oranžno.'),
          ('sipa', 'Sprednja desna šipa (dotik na šipo)', (185, 266),
           'Šipa nima svojega dela: dotik zadene desna vrata, ki se odprejo, meni »Vrata« se odpre spodaj '
           '(»Kupi in namesti · 300«). Garaža se zatemni. Ni omenjeno: tla ob avtu ostanejo svetla v obliki '
           'štirikotnika z ostrim, stopničastim robom; tako riše igra (senčna lisa pod avtom se ne zatemni), ni popravljeno. '
           'Rumeno puščico pod avtom zakrijejo odprta vrata (ni izbrisana).')]
    cards = []
    for k, lab, tap, cap in st:
        after = fin(S1, '_klik_' + k)
        cards.append((lab, cap, row([tagged(ring(base, (round(tap[0] * K), round(tap[1] * K)), 34), 'pred dotikom', 40),
                                     tagged(after, 'po dotiku', 40)], IN)))
    B = board('Kaj se zgodi ob dotiku (kot kupljen avto)', 'Iz sporočila 34: »Naredi kako je ko kliknes luci, spredno desno sipo in spojler«. '
              'Odločitev 14. 12.: stanja samo kot za kupljen avto. Levo pred dotikom (rumen krog = mesto dotika), desno po dotiku. '
              'Osnova: regali 1, podlaga A, brez gumbov.\nSamo potrditev: »ok« = tako.', cards, WID, chosen=None,
              foot='Ni omenjeno, a se po dotiku spremeni pri vseh treh: garaža se zatemni na 42 % kot v igri (tudi enobarvna '
                   'podlaga nad regali), avto ostane svetel (igra ga ne zatemni); spodnja vrstica z gumbi in temna podlaga pod njo se skrijeta; na omari se pojavi rumen '
                   'kovček z orodjem (pri kupljenem avtu); meni prekrije del slike (spojler in luči zgoraj, šipa spodaj). '
                   'Glava s posnetka ostane (»NAJPREJ KUPI ALI NAJEMI AVTO«, 2.050.900), čeprav je avto kupljen. '
                   'Pod pasom regalov je izris kopije igre po dotiku, ne potrjena slika. Pri šipi so odprta vrata iz izrisa kopije igre.')
    res['klik'] = save(B, 'm34_klik.png')
print(json.dumps(res, indent=1, ensure_ascii=False))
