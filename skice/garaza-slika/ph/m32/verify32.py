# ph/m32/verify32.py: for each version, the pixels that differ from the m31 final of the same render (vacuum A):
# their row range, how many, the brightest of them, and the pixels >= 250 among them (copies of the photo excluded).
import json, numpy as np
from PIL import Image
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
TAGS = ['_prehod_1_temna_podlaga', '_prehod_2_kovinsko_podnozje', '_prehod_3_steklena_plosca']
res = {}
A1 = np.load(W + 'ph/drw/A_low.npy')
for s, S in ((1, '1080x2340'), (2, '2160x4680')):
    ref = np.asarray(Image.open(W + f'out_ph/final_m31/garaza_{S}_sesalnik_a_brisalec.png').convert('RGB')).astype(np.int16)
    for t in TAGS:
        F = np.asarray(Image.open(W + f'out_ph/final_m32/garaza_{S}{t}.png').convert('RGB')).astype(np.int16)
        ch = np.abs(F - ref).max(2) > 0
        rows = np.nonzero(ch.any(1))[0]; cols = np.nonzero(ch.any(0))[0]
        v = F[ch]
        r = dict(changed_px=int(ch.sum()), rows=[int(rows.min()), int(rows.max())], cols=[int(cols.min()), int(cols.max())],
                 changed_max=int(v.max()), changed_ge250=int((v >= 250).any(1).sum()))
        if s == 1:
            free = ch & (A1 <= 0.002)
            r['changed_outside_bar_matte_max'] = int(F[free].max())
        res.setdefault(t, {})[f'x{s}'] = r
c31 = json.load(open(W + 'out_ph/final_m31/check_sesalnik_a_brisalec.json'))
res['m31_x2_reduced_vs_x1'] = c31.get('x2_reduced_vs_x1')
for t in TAGS:
    c = json.load(open(W + f'out_ph/final_m32/check{t}.json'))
    res[t]['check'] = dict(exact=c['copy1']['exact'], sizes=c['sizes'], icc=c['icc'], x2_vs_x1=c['x2_reduced_vs_x1'],
                           bar_rows=c['bar_rows_opaque'], id_above=[c['design']['x1_identical_above_1824'], c['design']['x2_identical_above_3648']],
                           copies_unchanged=[c['design']['x1_copies_unchanged'], c['design']['x2_copies_unchanged']])
print(json.dumps(res))
