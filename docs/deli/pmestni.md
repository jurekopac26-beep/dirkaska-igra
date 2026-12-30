# MESTNI: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/promet.js`, generator `mk()` (vrstica z `deli`), popravki za to vozilo v `dMestni`.

MESTNI (prometno vozilo `pmestni`): mest prej 0, zdaj vseh 38 kot KOLIBRI. Mesta izračuna skupni generator iz mer vrstice (dolžina, širina, višine nosu, pokrova in zadka, lega vetrobrana in strehe). Serijsko vozilo brez vgrajenega dela je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js`). Pregled `tests/deli-pregled.test.js pmestni`: 15/15.

Posebnosti: okno v vratih sega samo do vrha vetrobrana (pred njim je pod dolgim stebrom fiksno trikotno okno, mreža in letve garažnih vrat ne smejo čez steklo; `win`, `netIn`); zajemalke na kratkem pokrovu so skrajšane (`slen`), da ne segajo v vetrobran; antena palica ob robu strehe zadaj, plavut 30 cm pred koncem strehe, da se ne križa s krili; spodnji rob žaluzij 5 cm nad vznožjem stekla, da ostane prostor za rob pokrova prtljažnika; sprednji žmigavci in pokrovček goriva na mestih serijskih (serijski kos se ne riše, ko je vgrajen garažni); akumulator ob pregradi, filter zraka in turbo ob motorju, čip na pokrovu motorja.

Nemogočih delov ni: vozilo ima motor spredaj, izpuh zadaj, dvižna zadnja vrata s steklom in streho, na katero gredo prtljažnik, zajemalka in antena.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred kromirano letvijo med lučmi in 5 mm pred zadnjo steno (prej 1 do 1,5 mm za letvijo); `mounts.zadnje_luci.x` premaknjen za 5 mm nazaj, serijske podrobnosti luči (vzvratna in smernik v Visoki) pod lučjo iz garaže odpadejo (luč ima svoje), serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
