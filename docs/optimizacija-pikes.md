# Optimizacija: Pikes Peak, ZDA – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 137 klicev risanja (največ 151), 335 tisoč oglišč (največ 402 tisoč). Delež lastne datoteke proge `js/world-pikes.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »datoteka proge«): 50 % klicev, 74 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=pikes node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-pikes.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-pikes.js` (risalni del) in `tests/pikes.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-pikes.js`: #608, #758, #763, #1061, #1062, #1391, #1526 (komentar ovinka), #1581 (`pkTreeline` po meritvah), #1641 (`pkDry`, vrste v `pkForest`/`pkPine`); njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/pikes.js` spreminjata #758 in #1526 (te datoteke ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/pikes.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
