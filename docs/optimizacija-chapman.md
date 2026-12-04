# Optimizacija: Chapman's Peak, Južna Afrika – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 169 klicev risanja (največ 211), 515 tisoč oglišč (največ 586 tisoč). Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `chapman`, kje so klici in oglišča (gozd in grmovje, skale, ograje in table, zgradbe, obzorje, daljni teren).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljeno obzorje in gozd z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog, ne spreminjaj `js/world-chase-bt*.js` (biketraveler). Samo `js/world-chapman.js`, po potrebi `tools/chapman-hribi.mjs` in risalni del `js/tracks/chapman.js` ter povezani testi.

**Prekrivanje:** #1354 (opis izletne cone) spreminja `docs/proge/chapman.md` in `docs/proge-po-drzavah.md`; teh ne spreminjaj. Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
