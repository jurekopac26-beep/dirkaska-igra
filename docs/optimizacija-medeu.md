# Optimizacija: Medeu, Kazahstan – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 181 klicev risanja (največ 200), 492 tisoč oglišč (največ 581 tisoč). Delež lastne datoteke proge `js/world-medeu.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »datoteka proge«): 58 % klicev, 74 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=medeu node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-medeu.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-medeu.js` (risalni del) in `tests/medeu.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-medeu.js`: #1203; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/medeu.js` spreminjajo #783, #1203, #1349, #1375 (te datoteke ne spreminjaj); `js/world-medeu-obcestje.js` ne spreminjaj. Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/medeu.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Razširitev (koordinacija, 5. 12.):** dovoljeno tudi `js/world-medeu-obcestje.js` in Medeujev del `js/world-chase-bt20.js` / `bt35.js` (videz enak, druge proge nedotaknjene). Narejeno: pasovi bt35 in tla bt20 spojeni v eno mrežo na 256-m kos, nizke zaplate brez lastne sence (kot bt20): 181 → 167 klicev, 492 → 480 tisoč oglišč. Do −15 % manjka: preostanek riše skupni `js/world-prelaz.js` (drevesa, skale, tla), zunaj dovoljenega.
