# Optimizacija: Ella, Šrilanka – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): največ 232 klicev risanja, 704 tisoč oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `ella`, kje so klici (statični predmeti po materialu, ograje, rastje, hiše).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene zanimivosti z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog, ne spreminjaj `js/world-chase-bt*.js` (biketraveler, #982). Samo `js/world-ella.js`, `js/tracks/ella.js` (če nujno) in povezani testi.

**Prekrivanje:** zbirka #1323 (croatiadata) spreminja nekaj vrstic `js/tracks/ella.js` (realizem); teh vrstic ne spreminjaj, samo risanje in spajanje.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Rezultat (3. 12.)** — povprečje šestih posnetkov za avtom (pred → po): 187 → 176 klicev (−6 %), 493 → 437 tisoč oglišč (−11 %).
- Cesta (asfalt, črte, bankine, gramoz in zidovi) spojena po vsej dolžini v eno mrežo na material; `js/perf-mesta.js` riše samo vidni odsek (Ella se prijavi med gradnjo). `Math.random` med gradnjo ostane 14332 (ownRnd + porabljena imena).
- Ni pomagalo (izmerjeno): rastje dlje od ceste (že izločeno), spajanje ploščic terena (material ima svoj senčilnik, zato se riše cel), večji kosi pokrajine (več oglišč).
- Ostanek do −15 %: rastje (instance, 105–243 tisoč), oddaljena pokrajina (`irFar`, 38 tisoč, se prepiše vsako sličico) in sledi gum (skupna koda) niso Ellini ali se brez spremembe slike ne dajo zmanjšati.
