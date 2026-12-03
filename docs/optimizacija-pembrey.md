# Optimizacija: Pembrey, Wales – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 225 klicev risanja (največ 251), 633 tisoč oglišč (največ 806 tisoč). Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `pembrey`, kje so klici in oglišča (gozd, ploskev ob obali, resje in grmičevje, zgradbe in boksi, obzorje, napisne table).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete (drevesa, grmi, ograje), oddaljeno obzorje in gozd z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog, ne spreminjaj `js/world-chase-bt*.js` (biketraveler). Samo `js/world-pembrey.js`, `js/world-pembrey-obcestje.js`, po potrebi `tools/pembrey/build.py` in iz njega ustvarjeni `js/tracks/pembrey.js`, ter povezani testi.

**Prekrivanje:** zbirka #783 (croatiadata, realizem E) in #1132 spreminjata nekaj vrstic `js/tracks/pembrey.js`; teh vrstic ne spreminjaj, samo risanje in spajanje. `docs/proge/pembrey.md` (#783) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
