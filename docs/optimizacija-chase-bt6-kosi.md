# Optimizacija: skupni gradnik `world-chase-bt6.js` – kosi `softScen` (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj klicev risanja na vseh progah, ki uporabljajo `softScen`. Po `docs/optimizacija-delez.md` (veja `optimizacija/delez-gradnikov`, PR #1444) ima `softScen` (`js/world-chase-bt6.js`, vrstica 50: šopi in blazine v 256-m kosih) na 55 progah povprečno 21 klicev in 90 tisoč oglišč na progo. Predlog: kosi 512 m namesto 256 m, ~10 klicev manj na progo.

**Kako**
1. Izmeri pred: `PERF_ONLY=<id> node tests/browser/perf.test.mjs` (telefon) na vsaj petih progah z `softScen` (različne dolžine; izberi iz tabele v `docs/optimizacija-delez.md`).
2. Spremeni samo velikost kosa v `softScen` (256 → 512, po potrebi preizkusi 384). Večji kosi = manj klicev, a manj odrezovanja izven pogleda: preveri, da oglišča na zaslonu ne zrastejo za več kot ~5 %.
3. Izmeri po na istih progah; primerjaj sliko iz kamere za avtom (`chase`). Slike zdaj/potem samo v predajo, ne v commit.

**Meje:** samo `js/world-chase-bt6.js`, samo `softScen` (vrstica 50) in povezani testi. Druge vrstice tega gradnika in `js/world-chase-bt*.js` je napisal biketraveler: ne spreminjaj jih. Brez sprememb fizike, zamrznjenih prog, kamer, gledalcev, prometa, `js/render.js`, `js/world.js`, `js/core.js`, `js/world-prelaz.js` (#1452), `js/world-gore.js` (#1451), `js/world-rbring.js` (#1453).

**Prekrivanje:** #982 in #1099 (croatiadata) spreminjata `soil` in štetje poti v `js/world-chase-bt6.js`, ne vrstice 50: njunih hunkov ne spreminjaj.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.
