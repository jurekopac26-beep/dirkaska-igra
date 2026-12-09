# Optimizacija: Ngorongoro, Tanzanija – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 161 klicev risanja (največ 188), 396 tisoč oglišč (največ 450 tisoč). Delež lastne datoteke proge `js/world-ngorongoro.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »proga«): 40 % klicev, 58 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=ngorongoro node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-ngorongoro.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-ngorongoro.js` (risalni del) in `tests/ngorongoro.test.js`.

**Prekrivanje:** odprti PR, ki spreminjajo `js/world-ngorongoro.js`: #608, #1061, #1062, #1245, #1344, #1346, #1391; njihovih hunkov ne spreminjaj (pred začetkom poglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/<n>/files`); `js/tracks/ngorongoro.js` spreminjajo #1245, #1349, #1375 (te datoteke ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/ngorongoro.test.js`, golden (`tests/golden/*`) samo z `golden.yml` v Actions (O-1-32), ne ročno; commit lokalno, push največ enkrat na uro.

**Meritve 9. 12. (partyslo, telefon 844×390, nizka kakovost, 6 vzorcev)**
- `ngFarCull` (36 azimutnih sektorjev daljnega pogleda `ngFar`): oglišča povprečno 396 → 336 tisoč (−15 %), največ 450 → 399 tisoč; klici nespremenjeni. JS na okvir 0,86–0,93 ms (`main`) → 1,06–1,08 ms (veja), torej +0,15–0,2 ms, ne +0,3 ms.
- Poskusa brez koristi (vrnjena): statične škatle sektorjev (ohlapnejše izločanje, 336 → 374 tisoč) in škatle v glavni zanki oglišč (brez merljivega prihranka JS).
- Najtežji okvir (185 klicev, 398 tisoč): `rob` iz `js/world-chase-bt*.js` 16 klicev / 110 tisoč, instancirana drevesa 24 / 91 tisoč, druge Lambertove mreže 51 / 79 tisoč, senčni prehod 41 / 64 tisoč, `ngFar` 1 / 20 tisoč. Večina ostanka je v skupnih gradnikih (ne spreminjamo); manj senc ali LOD dreves je grafika (za Fable).

**Golden 9. 12.:** ročne spremembe `tests/golden/perf.json` in `world.json` (vnos Ngorongoro) vrnjene na `main` (PREGLED #1474); vrednosti Ngorongoro osveži `golden.yml` pred združitvijo. Do takrat sme biti prstni odtis `world` za Ngorongoro rdeč.
