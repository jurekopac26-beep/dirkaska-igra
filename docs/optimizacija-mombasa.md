# Optimizacija: Mombasa, Kenija – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 135 klicev risanja (največ 215), 337 tisoč oglišč (največ 385 tisoč). Delež lastne datoteke proge `js/world-mombasa.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »datoteka proge«): 25 % klicev, 51 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=mombasa node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-mombasa.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-mombasa.js` (risalni del) in `tests/mombasa.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-mombasa.js`: #608, #783, #1061, #1062, #1174, #1267, #1391, #1423; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/mombasa.js` spreminjajo #783, #1267, #1339, #1375 (te datoteke ne spreminjaj); `js/world-mombasa-obcestje.js` ne spreminjaj. Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/mombasa.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Izid (5. 12.):** telefon, najtežji okvir: 138 → 136 klicev risanja, 362 → 302 tisoč oglišč (−17 %). Kako: daljna pokrajina samo do 1,5 km od ceste (dlje kamera ne vidi, daljna ravnina 700 m), prizorišče v kosih po 96 m namesto 128 m, drevesa v kosih po 384 m namesto 256 m (ista drevesa, manj klicev). Slika enaka; fizika in podatki proge nespremenjeni.
