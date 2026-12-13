# Board for messages 9 and 10: the colour wells in one row at the back, three placements of the monitors.
# usage: venv/bin/python -I ph/scr3/board/board_row.py '<json>'
#  json: {"cards":[{"img":"<2x png, rel. to W>","lab":"...","cap":"..."}, ...], "chosen":1, "out":"out_ph/prev/x.png",
#         "crop":[0,1980,2160,2900], "title":"...", "sub":"...", "foot":"..."}
import json, os, sys
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
sys.path.insert(0, W + 'ph/scr3/board')
from boardlib import *
from PIL import Image
o = json.loads(sys.argv[1])
CR = tuple(o.get('crop', (0, 1980, 2160, 2900)))
cards = []
for c in o['cards']:
    im = Image.open(W + c['img']).convert('RGB')
    if im.size != (2160, 4680):
        raise SystemExit('not a 2x image: %s %s' % (c['img'], im.size))
    cards.append((c['lab'], c['cap'], im.crop(CR)))
B = board(o['title'], o['sub'], cards, o.get('width', 1516), chosen=o.get('chosen'), foot=o.get('foot'))
out = W + o['out']
os.makedirs(os.path.dirname(out), exist_ok=True)
B.save(out, optimize=True)
print('board', out, B.size)
