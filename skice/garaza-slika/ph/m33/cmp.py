# ph/m33/cmp.py: primerjava surovega izrisa (mon.png, 1080x2340) s potrjeno sliko; pasovi po 130 vrstic + slika ob sliki.
#   venv/bin/python -I ph/m33/cmp.py <mapa izrisa> [ime slike]
import sys, os, numpy as np
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
d = sys.argv[1].rstrip('/') + '/'
name = sys.argv[2] if len(sys.argv) > 2 else 'mon.png'
A = np.asarray(Image.open(W + d + name).convert('RGB')).astype(np.int16)
B = np.asarray(Image.open(W + 'out_ph/final_m32/garaza_1080x2340_prehod_1_temna_podlaga.png').convert('RGB')).astype(np.int16)
if A.shape != B.shape:
    A = np.asarray(Image.open(W + d + name).convert('RGB').resize((1080, 2340), Image.BOX)).astype(np.int16)
D = np.abs(A - B).max(axis=2)
for y in range(0, 2340, 130):
    s = D[y:y + 130]
    print('%4d-%4d  mean %6.2f  >8: %5.1f %%  >32: %5.1f %%' % (y, y + 130, s.mean(), 100 * (s > 8).mean(), 100 * (s > 32).mean()))
V = np.concatenate([A, B, np.repeat(np.clip(D * 4, 0, 255)[:, :, None], 3, axis=2)], axis=1).astype(np.uint8)
Image.fromarray(V).resize((V.shape[1] // 3, V.shape[0] // 3), Image.LANCZOS).save(W + d + 'cmp.png')
# izrez okoli avta v polni velikosti
c = np.concatenate([A[520:1100, 150:930], B[520:1100, 150:930]], axis=1).astype(np.uint8)
Image.fromarray(c).save(W + d + 'cmp_car.png')
