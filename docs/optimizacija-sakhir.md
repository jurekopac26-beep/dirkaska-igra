# Optimizacija: Sakhir, Bahrajn – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): največ 236 klicev risanja, 860 tisoč oglišč (blizu meje ~300 / ~900 tisoč). Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `sakhir`, kje so klici in oglišča (tribune, boksi, ograje, puščavske ploskve okolice, palme, luči).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete (palme, ograje, stebri luči, stoli tribun), oddaljene ploskve in tribune z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog, ne spreminjaj `js/world-chase-bt*.js` (biketraveler, #982). Samo `js/world-sakhir.js`, po potrebi `tools/sakhir/build.py` in iz njega ustvarjeni `js/tracks/sakhir.js`, ter povezani testi (`tests/sakhir.test.js`).

**Prekrivanje:** #1311, #1267 in zbirka #783 spreminjajo `js/tracks/sakhir.js`; teh vrstic ne spreminjaj, samo risanje in spajanje. `docs/proge/sakhir.md` ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Izid (5. 12.):** poti v celicah ob progi (ena mreža), oddaljene palme (>70 m) preprostejše. Meritev: 189 klicev (največ 208, enako kot `main`), 371 tisoč oglišč (največ 450 tisoč; `main` 378/452), torej −2 % oglišč. Poskus z ločenimi kosi za parkirišča (`campLot`, 96–384 m) je dodal 2–4 klice in ni prinesel opazno manj oglišč, zato je opuščen. Največ dela je v skupnih kosih okolice (`js/world-rbring.js`, parkirišča, oboje v senčnem prehodu). Za cilj −15 % bi bilo treba spremeniti skupni gradnik, ki ga uporabljajo druge proge, zato je to zunaj teme.
