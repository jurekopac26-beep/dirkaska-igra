# Optimizacija: skupni gradnik `js/world-rbring.js` (partyslo, O-3-14 / O-3-16)

Lastnik: partyslo · Predaja: v PR (razdelek »Predaja«)

## Cilj
Manj klicev risanja in oglišč na vseh progah, ki jih gradi `js/world-rbring.js`, brez vidne razlike iz kamere za avtom. Cilj **−15 %** klicev ali oglišč; pod ~5 % pridobitve: predaja brez kode.

## Načrt
1. Izmeri delež gradnika na 4–6 predstavniških progah (`PERF_ONLY=<id> node tests/browser/perf.test.mjs`, telefon).
2. Spajanje statičnih mrež istega materiala, instanciranje ponovljenih predmetov, LOD ali redčenje oddaljenih.
3. Meritve pred/po v predaji; `npm run golden:update` na koncu.

## Izključeno
- Datoteke posameznih prog (`js/world-<id>.js`), `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`.
- Fizika vožnje, trki, zamrznjene proge, kamere, gledalci, promet; kosi, ki jih spreminjajo drugi odprti PR.

## Narejeno (3. 12. 2026)
- `LRB` (podrazred `RB` v `js/world-rbring.js`): ob gradnji izpusti vrstico traku, ki leži na premici med sosednjima ohranjenima (točka do 3 cm vodoravno in 1 cm v višino, barva do 3/255, uv do 1/250), če je povezana enkrat noter in enkrat ven z enakimi razponi; do 32 vrstic naenkrat. Uporablja ga cesta (asfalt, črte, robniki, gramoz), ograje (rail, gume) in travnati rob. Bathurst in zamrznjene proge (`test: true`, `pending: true`, npr. Crystal Palace) ostanejo na `RB` (odločitev uporabnika, #1627).
- Mejo 8 mm sem preizkusil, a je dala samo −3 %: zavoji se med vrsticami povesijo za več kot 1 cm. Zato zdaj velja meja 3 cm / 1 cm.

## Meritve (telefon 844×390, NIZKA, sence, najtežja slika; `perf-delez`)
| proga | oglišča prej → potem | od tega world-rbring |
|---|---|---|
| batangas | 820k → 717k (−12,6 %) | 575k → 473k (−17,6 %) |
| pembrey | 806k → 725k (−10,0 %) | 473k → 394k (−16,6 %) |
| rbring | 398k → 370k (−6,8 %) | 158k → 133k (−15,9 %) |
| envalira | 352k → 334k (−4,9 %) | 267k → 251k (−6,1 %) |
| silkeborg, quezaltepeque | druga »najtežja« slika (več kosov ceste v pogledu), primerjava ne velja | |

Klici draw so enaki: kosi ostanejo, manj je samo trikotnikov. Slike prej/potem iz kamere za avtom (Batangas, Pembrey, Silkeborg): pod 0,3 % pikslov se razlikuje, in to samo za piko na robu ceste in v senčenju ograje.

## Kaj ostane
- Envalira, Pembrey in Silkeborg: večino oglišč nosi `scen` (Chunks 128 m, s sencami se riše dvakrat; na Pembreyju en kos 64k oglišč). Polnijo ga `world-<id>.js` in `LK.extra`, ki sta zunaj te teme; tam bi pomagala LOD ali senca samo za bližnje kose (`render.js`).
- Ploščice terena (`nrTileGeo`), 6–9 klicev po ~5k: kandidat za večje ploščice. Za drevesa in stebričke (IChunks) skrbi že `render.js` (izločanje po škatlah).
- `npm run test:related` se v 10 minutah ni končal (prekinjen, brez ponovitve). `perf.test` za 6 izmerjenih prog: OK.
