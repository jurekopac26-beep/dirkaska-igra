# ENOPROSTOREC: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/promet.js`, generator `mk()` (vrstica z `deli`), popravki za to vozilo v vrstici (`deli: (m, v) => …`); lastni kosi v `js/cars/pdruzinski-x.js` (antena in loputa goriva se ne rišeta, ko je vgrajen garažni del).

ENOPROSTOREC (prometno vozilo `pdruzinski`): mest prej 0, zdaj vseh 38 kot KOLIBRI. Mesta izračuna skupni generator iz mer vrstice (dolžina, širina, višine nosu, pokrova in zadka, lega vetrobrana in strehe). Serijsko vozilo brez vgrajenega dela je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js`). Pregled `tests/deli-pregled.test.js pdruzinski`: 15/15.

Posebnosti: kratek nos (pokrov 0,7 m): zajemalke skrajšane (`slen`), turbo 12 cm bolj nazaj in 3 cm bolj ven, da stoji ob steni motornega prostora; okno v sprednjih vratih za fiksnim trikotnim oknom; zadnje luči 2,5 cm nižje; pokrovček goriva na mestu serijske lopute nad zadnjim kolesom; plavut antene 38 cm pred koncem strehe; polje nalepk na boku se začne 10 cm bolj spredaj (plameni po bokih ostanejo v meji 300 trikotnikov); garažna vrata so sprednja (drsna zadnja ostanejo serijska).

Nemogočih delov ni: dizelski motor spredaj (turbo, filter, akumulator, čip), izpuh zadaj, dvižna zadnja vrata s steklom.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijske podrobnosti luči (vzvratna in smernik) pod lučjo iz garaže odpadejo (luč ima svoje), serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
