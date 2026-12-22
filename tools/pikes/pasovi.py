# Realizem G · Pikes Peak, ZDA: the vegetation belts along the real road, from tools/pikes/cover.json (tools/pikes/meri.py: ESA WorldCover 2021
# and the Sentinel-2 annual mosaic in the band 8–60 m either side of the OSM road). 20 belts of 5 % of the road's length, start to summit:
# the trees' share (%), the plants' share of the open ground (grass and moss / grass, moss and bare, %), the open ground's and the canopy's colour.
# Run: python3 tools/pikes/pasovi.py tools/pikes/cover.json   → the `pasovi` object of MERITVE.pikes in js/world-pikes.js (pkRastje)
import sys, json
c = json.load(open(sys.argv[1]))['cover']; n = len(c['left']['share']); B = 20; K = {k: i for i, k in enumerate(c['classes'])}
def mean(l):
    l = [x for x in l if x]
    return "''" if not l else "'%02x%02x%02x'" % tuple(round(sum(int(x[i:i + 2], 16) for x in l) / len(l)) for i in (0, 2, 4))
tr, pl, op, ca = [], [], [], []
for b in range(B):
    a, e = b * n // B, (b + 1) * n // B; sh = [0] * len(K)
    for side in ('left', 'right'):
        for s in c[side]['share'][a:e]:
            for k in range(len(K)): sh[k] += s[k]
    tot = sum(sh) or 1; green = sh[K[30]] + sh[K[100]]; openg = green + sh[K[60]]
    tr.append(round(100 * sh[K[10]] / tot)); pl.append(round(100 * green / openg) if openg > 0.02 * tot else -1)
    op.append(mean(c['left']['open'][a:e] + c['right']['open'][a:e])); ca.append(mean(c['left']['canopy'][a:e] + c['right']['canopy'][a:e]))
print('pasovi: { drevesa: %s,\n  rastline: %s,\n  odprto: [%s],\n  krosnje: [%s] }' % (json.dumps(tr), json.dumps(pl), ', '.join(op), ', '.join(ca)))
