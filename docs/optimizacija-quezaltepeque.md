# Optimizacija: Quezaltepeque, Salvador – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): največ 280 klicev risanja, 863 tisoč oglišč (blizu meje ~300 / ~900 tisoč). Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `quezaltepeque`, kje so klici in oglišča (drevesa doline `qzTreeGeo`, grmovje na lavi, hiše in koče, servisne ceste, obzorje z vulkanom, tribune).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete (drevesa, palme, grmi, koče), oddaljene ploskve in drevesa z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog. Samo `js/world-quezaltepeque.js`, po potrebi `tools/quezaltepeque/build.py` (brez sprememb podatkov proge) in povezani testi (`tests/quezaltepeque.test.js`).

**Ne spreminjaj:** `js/world-rbring.js` (skupni gradnik vseh prog; odločitev pri #1432), `js/world-chase-bt*.js` (biketraveler, #982), `js/world-realizem15-quezaltepeque.js` (croatiadata, #1080), `js/tracks/quezaltepeque.js` (#1060, #783), `docs/proge/quezaltepeque.md`.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
