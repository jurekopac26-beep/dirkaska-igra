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

## Popravek (9. 12. 2026): proge iz `js/perf-mesta.js` ostanejo na `RB`
- Pregled je opazil +1–7 klicev draw na 12 progah. Vzrok: `js/perf-mesta.js` (seznam `BY`) pri mreži z vsaj 6000 indeksi izriše samo vidne odseke in kos ceste zunaj pogleda izpusti. Kos 128 vrstic ima z `RB` 9216 indeksov, z `LRB` pa pod 6000, zato se izriše cel in se ne izpusti.
- Popravek: `XRB = RB` tudi na progah iz `World.perfMesta.BY` (rbring, silkeborg, kagerod, sosnova, zandvoort, sepang, lombok, buriram, sakhir, lusail, riohondo, quezaltepeque). Na njih so klici in oglišča enaki kot na `main`.
- Ograje ostanejo na `LRB`. Poskus z ograjami na `RB` je klice zmanjšal le delno, oglišča pa povečal.

## Meritve (`tests/golden/perf.json`, telefon 844×390, NIZKA, sence; povprečje / največ)
| proga | oglišča `main` → zdaj | klici |
|---|---|---|
| batangas | 818k / 862k → 707k / 748k (−13,6 %) | enako (244 / 287) |
| pembrey | 649k / 815k → 595k / 735k (−8,3 %) | enako |
| tuzla | 600k / 765k → 544k / 671k (−9,3 %) | enako |
| bikernieki | 470k / 553k → 416k / 509k (−11,5 %) | enako |
| kildare, aguascalientes, cpalace, envalira | −3 do −7 % | enako (kildare največ −1) |
| 12 prog iz `perf-mesta` | enako kot `main` | enako |

Slike prej/potem iz kamere za avtom (Batangas, Pembrey, Silkeborg): razlikuje se manj kot 0,3 % pikslov, in to le pika na robu ceste in senčenje ograje.

## Kaj ostane
- Envalira, Pembrey in Silkeborg: večino oglišč nosi `scen` (Chunks 128 m, s sencami se riše dvakrat; na Pembreyju en kos 64k oglišč). Polnijo ga `world-<id>.js` in `LK.extra`, ki sta zunaj te teme; tam bi pomagala LOD ali senca samo za bližnje kose (`render.js`).
- Ploščice terena (`nrTileGeo`), 6–9 klicev po ~5k: kandidat za večje ploščice. Za drevesa in stebričke (IChunks) skrbi že `render.js` (izločanje po škatlah).
- `LRB` na progah iz `perf-mesta` bi zahteval, da `perf-mesta` reže tudi manjše mreže (`MIN`). To je zunaj te teme in bi spremenilo klice na drugih progah.
