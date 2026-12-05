# Optimizacija: London, Anglija – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): 169 klicev risanja (največ 205), 321 tisoč oglišč (največ 359 tisoč). Delež lastne datoteke proge `js/world-london.js` v najtežjem okvirju (`docs/optimizacija-delez.md`, veja `optimizacija/delez-gradnikov`, stolpec »datoteka proge«): 49 % klicev, 76 % oglišč. Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `PERF_ONLY=london node tests/browser/perf.test.mjs` (telefon) in razčleni najtežji okvir s `tools/perf-delez.mjs` (veja `optimizacija/delez-gradnikov`): kateri deli `js/world-london.js` rišejo največ.
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete, oddaljene predmete z manj oglišči (LOD), kjer se iz kamere za avtom ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog in prometa. Skupnih gradnikov (`js/world-prelaz.js` #1452, `js/world-gore.js` #1451, `js/world-rbring.js` #1453, `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`) ne spreminjaj. Samo `js/world-london.js` (risalni del) in `tests/london.test.js`.

**Prekrivanje:** `js/world-london.js` ne spreminja noben odprti PR; `js/tracks/london.js` spreminjajo #1149 (te datoteke ne spreminjaj). Podatkov proge (os, višine, zanimivosti) ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `node tests/london.test.js`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

**Izid (5. 12., biketraveler, izjema `--dovoli` po odločitvi lon-1469):** mesto onkraj koridorja samo do dosega kamere; telefon 169 klicev (enako), 238 tisoč oglišč (prej 321 tisoč, −26 %). `perf.json` in `world.json` posodobi `golden.yml` v Actions (O-1-32).
