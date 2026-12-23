# Optimizacija: Isalo, Madagaskar – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 126 klicev risanja (največ 142), 354 tisoč oglišč (največ 376 tisoč). Delež lastne datoteke proge `js/world-isalo.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »proga«): 30 % klicev, 56 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=isalo node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-isalo.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-isalo.js` (risalni del) in `tests/isalo.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-isalo.js`: #608, #783, #1061, #1062, #1078, #1267, #1391, #1423; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/isalo.js` spreminjajo #783, #1078, #1267, #1375 (te datoteke ne spreminjaj). #1423 (partyslo, teren daleč) spreminja teren v `js/world-isalo.js`: tistih hunkov ne podvajaj. `js/tracks/isalo.js` je ustvarjen s `tools/isalo/build.py`: ne spreminjaj. Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/isalo.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
