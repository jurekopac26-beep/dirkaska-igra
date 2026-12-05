# Optimizacija: Bâlea, Romunija – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 166 klicev risanja (največ 175), 396 tisoč oglišč (največ 448 tisoč). Delež lastnega dela proge (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`): 67 % klicev, 70 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=balea node tests/browser/perf.test.mjs` (telefon), kje so klici in oglišča (gozd in grmovje, skale, ograje in table, zgradbe, obzorje, daljni teren).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Proga uporablja skupni gradnik `buildPrelaz` (`js/world-prelaz.js`), ki ga optimizira #1452: tega in drugih skupnih gradnikov (`js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/tracks/balea.js` (risalni del) in `tests/balea.test.js`.

**Prekrivanje:** #1375 spremeni eno vrstico v `js/tracks/balea.js` (tega hunka ne spreminjaj); #1078 dodaja `js/world-balea-obcestje.js`, #1389 `js/lang/balea.js`: teh ne spreminjaj. Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/balea.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
