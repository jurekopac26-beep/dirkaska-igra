# Optimizacija: Furka, Švica – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 173 klicev risanja (največ 211), 384 tisoč oglišč (največ 532 tisoč). Delež lastnega dela proge (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`): 56 % klicev, 65 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=furka node tests/browser/perf.test.mjs` (telefon), kje so klici in oglišča (gozd in grmovje, skale, ograje in table, zgradbe, obzorje, daljni teren).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Proga uporablja skupni gradnik `buildPrelaz` (`js/world-prelaz.js`), ki ga optimizira #1452: tega in drugih skupnih gradnikov (`js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo risalni del `js/tracks/furka.js` in `tests/furka.test.js`.

**Prekrivanje:** #1252 (ledenik, Muttbach) spreminja `js/tracks/furka.js` in dodaja `js/world-furka-*.js`; #1132, #1375, #1349 in #783 spreminjajo posamezne vrstice v `js/tracks/furka.js`. Teh hunkov in datotek ne spreminjaj; pred začetkom preglej `gh api repos/jurekopac26-beep/dirkaska-igra/pulls/1252/files`. Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/furka.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**#1531 (obcestje skupina A):** doda na Furki mrežo `obcestje-a` (smerniki, +1 klic risanja, `js/world-obcestje-a.js`, ovoj okoli `World.cesta.finish`). Ta optimizacija te datoteke in mreže ne spreminja; meritve zgoraj so pred #1531, po njem pričakuj 174 klicev (največ 212), še vedno pod mejo 300 / 900 tisoč. Če se #1531 združi prej, ponovi meritev pred primerjavo.

**Izid (5. 12., odločitev #1162, 5. 12. 18.23: dovoljen `js/world-prelaz.js`):** samo novi parametri v `PL_LOOK.furka`, drugi prelazi nespremenjeni: `shrubR: 120` (grmičevje dlje od 120 m izpuščeno, kot pri drugih prelazih), `plantR: [140, 45]` (doseg drobnih rastlin namesto 220/70 m), `plantLo: 1` (na NIZKI lažji blazinici cvetja in kamenčki na istih mestih, kot Beartooth: 168 namesto 600 in 207 namesto 297 oglišč). Telefon (NIZKA): 174 → 167 klicev (največ 211 → 198), 384 → 324 tisoč oglišč (−16 %, največ 532 → 468 tisoč). Slike `tools/shot.mjs furka --m 300,1500,3000 --nizka --pred origin/main`: razlika 0,16–0,4 %. Golden: world in perf samo Furka.
