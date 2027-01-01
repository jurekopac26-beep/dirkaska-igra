# Optimizacija: Montréal, Kanada – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 209 klicev risanja (največ 272), 552 tisoč oglišč (največ 682 tisoč). Delež lastne datoteke proge `js/world-montreal.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »proga«): 31 % klicev, 50 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=montreal node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-montreal.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-montreal.js` (risalni del) in `tests/montreal.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-montreal.js`: #608, #714, #758, #763, #1061, #1062, #1377, #1391; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/montreal.js` spreminjajo #714, #1377 (te datoteke ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/montreal.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
