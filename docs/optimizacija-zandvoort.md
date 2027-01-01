# Optimizacija: Zandvoort, Nizozemska – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): največ 253 klicev risanja, 885 tisoč oglišč (blizu meje ~300 / ~900 tisoč). Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `zandvoort`, kje so klici in oglišča (tribune, boksi, ograje, rastje na sipinah, ploskve okolice po 120 m).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete (grmi, ograje, stoli tribun), oddaljene sipine in tribune z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog, ne spreminjaj `js/world-chase-bt*.js` (biketraveler, #982). Samo `js/world-zandvoort.js`, `js/world-zandvoort-obcestje.js`, po potrebi `tools/zandvoort/build.py` in iz njega ustvarjeni `js/tracks/zandvoort.js`, ter povezani testi.

**Prekrivanje:** zbirka #783 (croatiadata, realizem E) spreminja nekaj vrstic `js/tracks/zandvoort.js`; teh vrstic ne spreminjaj, samo risanje in spajanje. `docs/proge/zandvoort.md` (#1323) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Stanje 5. 12. (biketraveler):** veja usklajena z main; lokalna meritev `PERF_ONLY=zandvoort node tests/browser/perf.test.mjs` (brez `--update`): 201 klicev (najv. 234), 408 tisoč oglišč (najv. 513 tisoč); referenca na main 198 (236), 436 tisoč (603 tisoč): −15 % oglišč na najbolj obremenjenem mestu, klici enaki. `perf.json` piše `golden.yml` (zagon 47558440961, v vrsti); nato v PR ostane samo vrstica `zandvoort`.
