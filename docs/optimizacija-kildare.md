# Optimizacija: Kildare, Irska – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): največ 262 klicev risanja, 625 tisoč oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `kildare`, kje so klici (statični predmeti po materialu, ograje, rastje, hiše).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene zanimivosti z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog, ne spreminjaj `js/world-chase-bt*.js` (biketraveler, #982). Samo `js/world-kildare.js`, `js/world-kildare-obcestje.js`, `js/tracks/kildare.js` (če nujno) in povezani testi.

**Prekrivanje:** zbirka #1323 (croatiadata) spreminja nekaj vrstic `js/tracks/kildare.js` (realizem); teh vrstic ne spreminjaj, samo risanje in spajanje.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**jsMs (pregled #1433, #1627):** `LK.vStep` (`js/world-rbring.js`, zanka obcestja) in `farSeg` (`js/world-sosnova.js`, `soPower` iz `LK.extra`) tečeta samo ob gradnji sveta, ne na sličico. Lokalno (`PERF_ONLY=kildare`, isti stroj, izmenično): `main` 1,05–1,29 ms, veja 1,08–1,19 ms (en osamelec 2,05). Razlika 0,48 → 1,2 v `perf.json` je od stroja (0,48 iz CI, 1,2 lokalno); jsMs se samo izpiše. Kode ni treba premikati; `perf.json` naj zapiše `golden.yml`.

**Meritev 18. 12.** (`PERF_ONLY=kildare`, po spoju svežega `main`): `main` 230 klicev (največ 265), 634 tisoč oglišč (največ 743). Veja s `ck: 2`: 230 (265), 575 tisoč (679), −9 % oglišč, klici enaki. Poskus `ck: 1`: 240 (288), 516 tisoč (640): manj oglišč, a več klicev, zato `ck: 2` (prostor za bokse #1081). `perf.json` in `world.json` naj zapiše `golden.yml`.
