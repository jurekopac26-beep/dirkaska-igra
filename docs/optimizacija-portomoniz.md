# Optimizacija: Porto Moniz, Portugalska – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 245 klicev risanja (največ 295), 659 tisoč oglišč (največ 815 tisoč). Delež lastnega dela proge (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`): 58 % klicev, 64 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=portomoniz node tests/browser/perf.test.mjs` (telefon), kje so klici in oglišča (gozd in grmovje, skale, ograje in table, zgradbe, obzorje, daljni teren).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Proga uporablja skupni gradnik `buildPrelaz` (`js/world-prelaz.js`), ki ga optimizira #1452: tega in drugih skupnih gradnikov (`js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo risalni del `js/tracks/portomoniz.js` in `tests/portomoniz.test.js`.

**Prekrivanje:** `js/world-portomoniz.js` spreminjata #840 in #982 (croatiadata), #1254 pa `js/tracks/portomoniz.js` in `js/world-portomoniz-obala.js`: teh datotek oz. hunkov ne spreminjaj; pred začetkom preglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/1254/files`. Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/portomoniz.test.js`, golden samo prek `golden.yml` v Actions (O-1-32); commit lokalno, push največ enkrat na uro.

**Rezultat (9. 12.):** lastni del proge (`world-portomoniz.js`) ima samo ~16 klicev / 50k oglišč, zato je sprememba v `buildPrelaz` z dovoljenjem #1162: `L.lineK` (črte in bankina v skupnih mrežah po `lineK` kosov ceste, asfalt in rob ostaneta po 60 vzorcev); privzeto `lineK = 1` = brez spremembe na drugih progah, Porto Moniz `lineK: 99`. Najtežji okvir 295 → 273 klicev (−7 %), oglišča 818 → 859 tisoč (pod 900 tisoč); slika enaka (ista geometrija, manj mrež). Cilj −15 % ni dosežen: vsak nadaljnji prihranjen klic stane 3–5 tisoč oglišč (poskusi `chunkK` 5. 12.), večji prihranek je v #1452 in `world-chase-bt6.js`.

**Prenos v #1254 (18. 12.):** delo te veje (#1459) gre na `main` v #1254 (`dodelava/portomoniz`), ker obalni sloj in dan dirke na #1254 progo potisneta čez mejo telefona (306 klicev / 852 tisoč oglišč na najbolj obremenjenem mestu). `lineK` v `buildPrelaz` kot v #1459 (privzeto 1 = brez spremembe drugod), Porto Moniz `lineK: 99` in `roadChunk: 30` (asfalt in bankine v krajših kosih, prej izločeni iz slike). Meritev (`PERF_ONLY=portomoniz`): `lineK` 99 sam 284 / 893 tisoč, `lineK` 99 + `roadChunk` 90 909 tisoč (čez), + `roadChunk` 40 **288 klicev / 879 tisoč oglišč**, + `roadChunk` 30 295 / 875 tisoč. V kodi je 30 (manj oglišč). Ponovna meritev po spoju `main` 21. 12.: `roadChunk` 30 **276 klicev / 875 tisoč oglišč**, 40 273 / 879 tisoč; ostane 30, rezerva 24 klicev in 25 tisoč oglišč.

**`lineK` 99 → 4 (21. 12.):** 875 tisoč oglišč je bilo čez mejo testa `perf` (referenca 774 tisoč + 10 % + 20 = 871). Črte in bankina v mrežah po 4 kose ceste (120 vzorcev) se izven slike izločijo, ena mreža za vso progo se ne. Meritev (`PERF_ONLY=portomoniz`, `lineK` / `roadChunk`): 4 / 30 **286 klicev / 845 tisoč oglišč** (izbrano), 3 / 40 283 / 849, 6 / 30 290 / 855, 8 / 30 288 / 862, 12 / 30 282 / 855, 5 / 40 287 / 863. Povprečje 240 klicev / 691 tisoč. Geometrija je ista, spremeni se samo delitev na mreže.
