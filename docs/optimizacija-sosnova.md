# Optimizacija: Sosnová, Češka – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 204 klicev risanja (največ 249), 654 tisoč oglišč (največ 829 tisoč). Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `sosnova`, kje so klici in oglišča (gozd `IChunks` z `nrTreeGeo`, obcestje iz OSM v `js/world-sosnova-obcestje.js`, stavbe ob depoju, daljnovodi, potoki, tribune).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete (drogovi, ograje, stavbe kot škatle), oddaljena drevesa in ploskve z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`) na mestih iz `docs/slike/sosnova/`; razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog. Samo `js/world-sosnova.js`, `js/world-sosnova-obcestje.js` (brez spremembe videza in mer obcestja), po potrebi `tools/sosnova/build.py` (brez sprememb podatkov proge) in povezani testi (`tests/sosnova.test.js`).

**Ne spreminjaj:** `js/world-rbring.js` (skupni gradnik vseh prog; odločitev pri #1432), `js/world-chase-bt*.js` (biketraveler, #982), `js/tracks/sosnova.js`, `docs/proge/sosnova.md`, podatki v `tools/sosnova/*.json` in `*.png`.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
