# ph/m33/board33.py, board for message 33: each row of closed drawers tilted back so that its front faces the camera
#   like the bottom buttons. 'prej' and three tilts, the full pictures, the change maps and, per option, the results
#   of the checks that ph/m33/final33.py wrote to out_ph/final_m33/check_<tag>.json.
# usage: venv/bin/python -I ph/m33/board33.py ['{json options}']
# needs: out_ph/final_m32/ (confirmed 1080x2340), out_ph/final_m33/ (outputs of final33.py for the three tags) and
#   ph/m33/o/m33_prej/ (2160x4680 output of ph/m32/final32.py for the render of the unchanged copy).
import json, os, sys
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
sys.path.insert(0, W + 'ph/scr3/board')
from boardlib import *
from PIL import Image, ImageDraw
o = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
WID = 1516; IN = WID - 2 * 36 - 2 * 22
outd = W + o.get('out', 'out_ph/prev/'); os.makedirs(outd, exist_ok=True)
S1, S2 = (1080, 2340), (2160, 4680)
GREEN = (126, 217, 142); ORANGE = (255, 158, 84); ZEBRA = (33, 41, 62); LINE = (52, 62, 88)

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
def num(n):
    """1234567 -> '1.234.567' (Slovenian thousands separator)"""
    return '{:,}'.format(int(n)).replace(',', '.')
def text_tile(size, text, font, fill=GR, pad=14):
    im = Image.new('RGB', size, CARD); d = ImageDraw.Draw(im)
    text_block(d, pad, pad, text, font, fill, size[0] - 2 * pad)
    return im
def table(head, rows, notes, width, c0=600):
    """head: 3 column titles (text, hot); rows: (name, [(text, ok) x 3]); notes: paragraphs under the table."""
    fh = F(28); fn = F(27, False); fv = F(28); fo = F(26, False)
    cw = (width - c0) // 3; px, py = 14, 13
    hs = [py * 2 + max([measure(name, fn, c0 - 2 * px)] + [measure(t, fv, cw - 2 * px) for t, _ in vals]) for name, vals in rows]
    hh = py * 2 + max(measure(t, fh, cw - 2 * px) for t, _ in head)
    hn = sum(measure(t, fo, width) + 14 for t in notes)
    im = Image.new('RGB', (width, hh + sum(hs) + 18 + hn), CARD); d = ImageDraw.Draw(im)
    for j, (t, hot) in enumerate(head):
        text_block(d, c0 + j * cw + px, py, t, fh, YEL if hot else WH, cw - 2 * px)
    y = hh
    for i, ((name, vals), h) in enumerate(zip(rows, hs)):
        if i % 2 == 0: d.rectangle((0, y, width, y + h), fill=ZEBRA)
        d.line((0, y, width, y), fill=LINE, width=2)
        text_block(d, px, y + py, name, fn, WH, c0 - 2 * px)
        for j, (t, ok) in enumerate(vals):
            text_block(d, c0 + j * cw + px, y + py, t, fv, GREEN if ok else ORANGE, cw - 2 * px)
        y += h
    d.line((0, y, width, y), fill=LINE, width=2); y += 18
    for t in notes: y = text_block(d, 0, y, t, fo, GR, width) + 14
    return im

OPTS = [('20_63', '1: 20,63° (predlog)', '1: 20,63°'), ('12', '2: 12°', '2: 12°'), ('30', '3: 30°', '3: 30°')]
FIN = W + 'out_ph/final_m33/'
conf1 = ld(W + 'out_ph/final_m32/garaza_1080x2340_prehod_1_temna_podlaga.png', S1)
prej2 = ld(W + 'ph/m33/o/m33_prej/garaza_2160x4680_prehod_1_temna_podlaga.png', S2)
small = [ld(FIN + 'garaza_1080x2340_predali_nagib_%s.png' % t, S1) for t, _, _ in OPTS]
big = [ld(FIN + 'garaza_2160x4680_predali_nagib_%s.png' % t, S2) for t, _, _ in OPTS]
maps = [ld(FIN + 'spremembe_predali_nagib_%s.png' % t, S1) for t, _, _ in OPTS]
chk = [json.load(open(FIN + 'check_predali_nagib_%s.json' % t)) for t, _, _ in OPTS]
b0, b1 = chk[0]['band_rows_1x']
for c in chk:
    if c['band_rows_1x'] != [b0, b1]: raise SystemExit('different bands')

# 1) the chest and the bottom buttons, full width (1x rows 1590..2110), 'prej' and the three options
CR = tuple(o.get('cr', (0, 3180, 2160, 4220)))
c1 = col([tagged(prej2.crop(CR), 'prej', IN, px=28)] +
         [tagged(im.crop(CR), n, IN, px=28, hot=(i == 0)) for i, (im, (_, n, _)) in enumerate(zip(big, OPTS))], IN, gap=16)
# 2) the left end of the chest, enlarged (1x columns 0..560, rows 1590..1930)
CZ = tuple(o.get('cz', (0, 3180, 1120, 3860)))
half = (IN - 16) // 2
z = [tagged(prej2.crop(CZ), 'prej', half, px=24)] + [tagged(im.crop(CZ), n, half, px=24, hot=(i == 0))
                                                    for i, (im, (_, n, _)) in enumerate(zip(big, OPTS))]
c2 = col([row(z[:2], IN, gap=16), row(z[2:], IN, gap=16)], IN, gap=16)
# 3) the full pictures
four = (IN - 3 * 16) // 4
c3 = row([tagged(conf1, 'prej', four, px=20)] + [tagged(im, s, four, px=20, hot=(i == 0))
                                                for i, (im, (_, _, s)) in enumerate(zip(small, OPTS))], IN, gap=16)
# 4) where the picture changes
tile = text_tile(S1, 'Rumeno: piksli, ki so drugačni kot na potrjeni sliki.\n\nSpremeni se samo pas omare, vrstice %d–%d od 2340. '
                     'Vse drugo je enako potrjeni sliki do piksla.' % (b0, b1), F(round(27 * 1080 / four), False), pad=40)
c4 = row([tile] + [tagged(im, s, four, px=20, hot=(i == 0)) for i, (im, (_, _, s)) in enumerate(zip(maps, OPTS))], IN, gap=16)

# 5) the checks, one column per option
def yes(v, extra=''):
    return (('da' if v else 'ne') + extra, bool(v))
def bright(c):
    """groups of 1x pixels >= 250 in the band after the change: the tail-lamp picture, the strip above the lower row, other"""
    icon = strip = other = 0
    for g in c['ge250']['x1_after_groups']:
        r0, r1, c0, c1_ = g['bbox']
        if c0 >= 900 and r1 < 1720: icon += g['px']
        elif 1755 <= r0 and r1 <= 1785: strip += g['px']
        else: other += g['px']
    return icon, strip, other
rows = []
K = [c['checks'] for c in chk]
ph = chk[0]['photo_copies']['px_1x']
rows.append(('Izvirni piksli posnetka točni (%s pikslov na sliki 1080×2340)' % num(ph), [yes(k['photo_pixels_exact']) for k in K]))
rows.append(('Velikosti 1080×2340 in 2160×4680', [yes(k['sizes']) for k in K]))
rows.append(('Barvni profil ICC v obeh slikah', [yes(k['icc']) for k in K]))
rows.append(('Slika 1080×2340: spremembe samo v pasu omare (vrstice %d–%d), vse drugo enako potrjeni sliki do piksla' % (b0, b1),
             [yes(k['changes_only_in_chest_band_1x'] and c['x1_vs_confirmed']['identical_outside_band']) for k, c in zip(K, chk)]))
x2 = chk[0]['x2_vs_before']
rows.append(('Slika 2160×4680: spremembe samo v pasu omare (vrstice %d–%d), primerjano z izrisom »prej«' % (2 * b0, 2 * b1 + 1),
             [yes(k['changes_only_in_chest_band_2x']) for k in K]))
rows.append(('Slika 2160×4680: nič novih pikslov ≥ 250',
             [yes(k['no_new_ge250_2x'], ' (%d)' % c['ge250']['x2_new']) for k, c in zip(K, chk)]))
bef = chk[0]['ge250']['x1_band_before']
rows.append(('Slika 1080×2340: nič novih pikslov ≥ 250 (na potrjeni sliki jih je v pasu omare %d)' % bef,
             [yes(k['no_new_ge250_1x'], ': zdaj %d' % c['ge250']['x1_band_after']) for k, c in zip(K, chk)]))
rv = chk[0]['reproduced_vs_confirmed']
rows.append(('Ponovljen izris potrjene slike enak shranjeni do piksla',
             [yes(k['reproduced_confirmed_identical'], ': %d pikslov' % c['reproduced_vs_confirmed']['changed_px'])
              for k, c in zip(K, chk)]))
br = [bright(c) for c in chk]
n1 = ('Zelo svetli piksli (≥ 250) na sliki 1080×2340: to je bela luč na sličici zadnjih luči (predal TAIL LAMPS). Na potrjeni '
      'sliki jih je %d. Z nagibom se sličica premakne skupaj s predalom, zato so ti piksli na novih mestih (%s). ' %
      (bef, ' / '.join(str(b[0]) for b in br)))
n1 += ('Poleg tega se zelo svetlo zasveti tanek rob nad spodnjo vrsto predalov: %s pikslov' % ' / '.join(str(b[1]) for b in br))
if any(b[2] for b in br): n1 += ', in še %s na ročaju' % ' / '.join(str(b[2]) for b in br)
n1 += ' (različice 1 / 2 / 3). Na sliki 2160×4680 takih pikslov ni.'
n2 = ('Ponovljen izris: od shranjene potrjene slike se razlikuje v %d pikslih, največ za %d stopnji od 255, v odsevu stenske ure '
      'na vrtljivi plošči. V končni sliki so ti piksli vzeti iz potrjene slike, zato je zunaj pasu omare vse enako do piksla. '
      'Potrjene slike 2160×4680 ni shranjene, zato je ta velikost primerjana z izrisom »prej« istega postopka.' %
      (rv['changed_px'], rv['max']))
c5 = table([(n, i == 0) for i, (_, _, n) in enumerate(OPTS)], rows, [n1, n2], IN)

SUB = ('Tvoje sporočilo: »Zaprti predali gledajo prevec navzdol niso v isti poziciji kot gumbi«. Vsaka od obeh vrst zaprtih predalov '
       'je nagnjena nazaj okoli svojega spodnjega sprednjega roba, da njena sprednja stran gleda proti kameri kot spodnji gumbi. '
       '1 (predlog): 20,63°, natanko toliko, kolikor kamera gleda navzdol. 2: 12°, manj. 3: 30°, več. '
       'Spremenjeni sta samo vrsti predalov. Regali, stena, avto, glava in spodnji gumbi so enaki potrjeni sliki.')
C1 = ('Od zgoraj navzdol: prej, 1, 2, 3. Glej okvirčke s sličicami in napise na predalih: prej gledajo navzdol, '
      'pri 1 gledajo naravnost v kamero kot gumbi pod njimi, pri 2 je nagib manjši, pri 3 večji.')
C2 = ('Levi konec omarice, povečan. Nagnjeni predali so svetlejše modri, ker lovijo več svetlobe. Obe vrsti se na '
      'levem in desnem koncu omarice končata prej kot zdaj, spodnja bolj kot zgornja. Tam se zato vidi več temne stranice omare, med '
      'vrstama pa nastane stopnička, tako da sta vrsti videti kot dve ločeni nagnjeni plošči. Svetli rob med vrstama je tanjši; '
      'pri različici 2 je zelo svetel in meče rahel sij na srednji steber. Pri večjem nagibu sta stranica in stopnička '
      'izrazitejši. Zlati rob omarice in srednji steber ostaneta na svojem mestu.')
C3 = 'Levo potrjena slika (prej), nato 1, 2, 3. Nad omarico in pod njo je vse enako do piksla.'
C4 = 'Za vsako različico primerjava končne slike 1080×2340 s potrjeno sliko.'
C5 = 'Zeleno »da« = izpolnjeno, oranžno »ne« = ni izpolnjeno do konca; razlaga je pod tabelo.'
cards = [(o.get('c1t', 'Omarica in spodnji gumbi: prej in tri različice'), o.get('c1', C1), c1),
         (o.get('c2t', 'Povečano: kaj se spremeni poleg nagiba'), o.get('c2', C2), c2),
         ('Cele slike', o.get('c3', C3), c3),
         ('Kje se slika spremeni', o.get('c4', C4), c4),
         ('Preverjanja za vsako različico', o.get('c5', C5), c5)]
title = o.get('title', 'Zaprti predali naravnost proti kameri: 3 različice')
foot = o.get('foot', 'En »ok« pomeni različico 1 (20,63°). Za drugo napiši »2« ali »3«. Ravni regali zadaj in druge točke iz '
                     'naslednjega sporočila pridejo na vrsto po tej izbiri.')
B = board(title, o.get('sub', SUB), cards, WID, foot=foot)
p = outd + o.get('name', 'm33_predali_nagib.png'); B.save(p, optimize=True)
print(json.dumps({'board': [p, list(B.size), os.path.getsize(p)], 'bright_icon_strip_other': br}, indent=1))
