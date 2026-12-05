# Optimizacija: Gudauri, Gruzija – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 179 klicev risanja (največ 219), 515 tisoč oglišč (največ 690 tisoč). Delež lastnega dela proge (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`): 62 % klicev, 59 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=gudauri node tests/browser/perf.test.mjs` (telefon), kje so klici in oglišča (gozd in grmovje, skale, ograje in table, zgradbe, obzorje, daljni teren).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Proga uporablja skupni gradnik `buildPrelaz` (`js/world-prelaz.js`), ki ga optimizira #1452: tega in drugih skupnih gradnikov (`js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo risalni del `js/tracks/gudauri.js` in `tests/gudauri.test.js`.

**Prekrivanje:** #1259 dodaja `js/world-gudauri.js`, #1346 `js/world-gudauri-obcestje.js` (ne spreminjaj, ne ustvarjaj datotek s tema imenoma); #1375, #1349 in #783 spreminjajo posamezne vrstice v `js/tracks/gudauri.js` (teh hunkov ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/gudauri.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
