#!/usr/bin/env python3
# Primerjava možnosti za odpadle dele nad 70 % poškodb: iz listov tools/trki/odpadli-slike.mjs (<avto>-odpadli-zdaj, -moznost-2, -moznost-3) vzame
# sliki pri ~72 % (udarci v nos, udarci v zadek) in jih zloži v en list: 2 vrsti x 3 stolpci (možnosti).
#   python3 tools/trki/odpadli-primerjava.py [avto ...]      ->  docs/slike/trki-100/<avto>-odpadli-primerjava.webp
import os, sys
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'slike', 'trki-100')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
COLS = [('zdaj', 'Možnost 1 (zdaj): nad 70 % odpadejo odbijač, pokrov, blatniki, spojler'),
        ('moznost-2', 'Možnost 2: razen vrat in drobnih delov ne odpade nič'),
        ('moznost-3', 'Možnost 3: nad 70 % odpade samo odbijač')]
W, H, HD = 960, 630, 50
for car in sys.argv[1:] or ['kolibri', 'panter']:
    out = Image.new('RGB', (W * 3, HD + H * 2), '#0d1117'); d = ImageDraw.Draw(out)
    for q, (name, title) in enumerate(COLS):
        im = Image.open(os.path.join(D, '%s-odpadli-%s.webp' % (car, name))).convert('RGB')
        f = F
        while d.textlength(title, font=f) > W - 16: f = ImageFont.truetype(F.path, f.size - 1)
        d.text((q * W + 8, 10), title, font=f, fill='#ffd640')
        for r in range(2): out.paste(im.crop((W, r * H, 2 * W, (r + 1) * H)), (q * W, HD + r * H))
    out.save(os.path.join(D, '%s-odpadli-primerjava.webp' % car), quality=88)
    print(car, out.size)
