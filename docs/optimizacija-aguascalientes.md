# Optimizacija: Aguascalientes, Mehika – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): največ 225 klicev risanja, 604 tisoč oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `aguascalientes`, kje so klici (statični predmeti po materialu, ograje, rastje, hiše).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene zanimivosti z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog, ne spreminjaj `js/world-chase-bt*.js` (biketraveler, #982). Samo `js/world-aguascalientes.js`, `js/tracks/aguascalientes.js` (če nujno) in povezani testi.

**Prekrivanje:** zbirka #1323 (croatiadata) spreminja nekaj vrstic `js/tracks/aguascalientes.js` (realizem); teh vrstic ne spreminjaj, samo risanje in spajanje.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
