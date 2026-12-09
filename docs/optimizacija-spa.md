# Optimizacija: Spa, Belgija – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 186 klicev risanja (največ 232), 494 tisoč oglišč (največ 618 tisoč). Delež lastne datoteke proge `js/world-spa.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »datoteka proge«): 35 % klicev, 55 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=spa node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-spa.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/core.js`) ne spreminjaj. Izjema (odločitev uporabnika na #1479): `pitLaneScenery` v `js/world.js` dobi možnost `lightGarages` (lažje garaže, notranjost v mreži boksov brez sence) in Spa brez sence table »80«; vse samo pod `opt.lightGarages` / `opt.spa`, druge proge ostanejo enake. Sicer samo `js/world-spa.js` (risalni del) in `tests/spa.test.js` (nova datoteka, če test potrebuješ).

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-spa.js`: #1128; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/spa.js` spreminjajo #1128, #1124 (te datoteke ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/spa.test.js` (če obstaja); golden samo prek `golden.yml` (ne lokalno); commit lokalno, push največ enkrat na uro.
