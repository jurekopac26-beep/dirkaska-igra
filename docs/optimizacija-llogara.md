# Optimizacija: Llogara, Albanija – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 168 klicev risanja (največ 180), 476 tisoč oglišč (največ 590 tisoč). Delež lastne datoteke proge `js/world-llogara.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »datoteka proge«): 62 % klicev, 66 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=llogara node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-llogara.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-llogara.js` (risalni del) in `tests/llogara.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-llogara.js`: #783, #1253; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/llogara.js` spreminjajo #783, #1349, #1375 (te datoteke ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/llogara.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Skrajšanje (#1539, 4. 12.):** proga gre na 5 km (start 814 m, vseh 7 serpentin); po #1539 perf 182 klicev, 475 tisoč oglišč. Meritve zgoraj veljajo za staro dolžino: po združitvi #1539 izmeri znova in šele nato začni; podatkov proge iz #1539 ne spreminjaj.
