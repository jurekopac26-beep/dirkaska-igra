# ph/m32/meas32.py: background colour in the gaps around the bottom buttons, before (m31 A) and in versions 1..3,
# against the buttons' own colour (median of the exact photo pixels). Luminance 0.299/0.587/0.114 and WCAG ratio.
import json, numpy as np
from PIL import Image
W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
IMS = {'prej': W + 'out_ph/final_m31/garaza_1080x2340_sesalnik_a_brisalec.png'}
for v, t in ((1, 'temna_podlaga'), (2, 'kovinsko_podnozje'), (3, 'steklena_plosca')):
    IMS[str(v)] = W + f'out_ph/final_m32/garaza_1080x2340_prehod_{v}_{t}.png'
GAPS = {'med_karticama': (1915, 2100, 527, 553), 'pod_karticama': (2108, 2122, 45, 1035),
        'med_nazaj_kupi': (2130, 2310, 344, 375), 'levo': (1915, 2310, 5, 33), 'desno': (1915, 2310, 1047, 1075),
        'spodaj': (2320, 2339, 45, 1035), 'nad_karticama': (1880, 1908, 45, 1035)}
BTN = {'kartica_vortex': (1912, 2104, 39, 523), 'kartica_merjasec': (1912, 2104, 557, 1041),
       'nazaj': (2126, 2315, 39, 340), 'kupi': (2126, 2315, 379, 1041)}
def lum(c): c = np.asarray(c, float); return float(0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2])
def rel(c):
    c = np.asarray(c, float) / 255; c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2])
def ratio(a, b): la, lb = sorted([rel(a), rel(b)], reverse=True); return round((la + 0.05) / (lb + 0.05), 2)
A = np.load(W + 'ph/drw/A_low.npy')
out = {'buttons': {}, 'gaps': {}, 'ratio_vs_nearest_gaps': {}}
P = np.asarray(Image.open(IMS['prej']).convert('RGB')).astype(float)
for k, (y0, y1, x0, x1) in BTN.items():
    m = A[y0:y1, x0:x1] > 0.999
    out['buttons'][k] = [int(v) for v in np.median(P[y0:y1, x0:x1][m], axis=0)]
for name, p in IMS.items():
    F = np.asarray(Image.open(p).convert('RGB')).astype(float); g = {}
    for k, (y0, y1, x0, x1) in GAPS.items():
        m = A[y0:y1, x0:x1] <= 0.5
        c = F[y0:y1, x0:x1][m].mean(0); g[k] = [int(round(v)) for v in c] + [round(lum(c), 1)]
    out['gaps'][name] = g
    near = {'kartica_vortex': ['med_karticama', 'levo', 'pod_karticama', 'nad_karticama'],
            'kartica_merjasec': ['med_karticama', 'desno', 'pod_karticama', 'nad_karticama'],
            'nazaj': ['med_nazaj_kupi', 'levo', 'pod_karticama', 'spodaj'],
            'kupi': ['med_nazaj_kupi', 'desno', 'pod_karticama', 'spodaj']}
    out['ratio_vs_nearest_gaps'][name] = {b: min(ratio(out['buttons'][b], g[k][:3]) for k in ks) for b, ks in near.items()}
for k, c in out['buttons'].items(): out['buttons'][k] = c + [round(lum(c), 1)]
print(json.dumps(out, indent=0))
