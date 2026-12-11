# Optimizacija: Hakone, Japonska – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 199 klicev risanja (največ 220), 305 tisoč oglišč (največ 345 tisoč). Delež lastne datoteke proge `js/world-hakone.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »datoteka proge«): 39 % klicev, 56 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=hakone node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-hakone.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-hakone.js` (risalni del) in `tests/hakone.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-hakone.js`: #1255, #1171, #1079; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/hakone.js` spreminjajo #1255 (te datoteke ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/hakone.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Daljni gozd (Matejeva odločitev 5. 12., hakone-1478; kot Kanaba, #1429):** samo NIZKA. Kos gozda, katerega vse rastline so od kamere dlje kot 90 m (bambus 60 m, sasa 50 m), se riše z lažjo obliko iste rastline (`hkPlantGeo(kind, true)`: šop listja osmerec namesto dvajseterca, etaže cedre navadni petstrani stožci, deblo tristrano, stebla bambusa izpuščena); ista mreža, menja se ji geometrija (`dyn.afterCam`, `hkFarLod`), bližnja drevesa in višji stopnji kot prej. Kosi gozda na NIZKA 144 m (višji stopnji 288 m): pri 288 m ima skoraj vsak vidni kos tudi bližnja drevesa in se lažja oblika skoraj ne uporabi (343 → 338 tisoč). Telefon, povprečje (največ): pred 179 (202) klicev, 343 (405) tisoč oglišč; po 183 (208) klicev, 319 (355) tisoč oglišč; `main` 195 (219), 309 (356). Slike chase pri 300, 1500, 3000 m: razlika 0–0,04 % pikslov. Golden se osveži v Actions (`golden.yml`), ne na veji.
