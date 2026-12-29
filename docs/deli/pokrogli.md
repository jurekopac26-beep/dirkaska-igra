# OKROGLI (`pokrogli`): deli iz garaže

Kategorija: Promet (vozila v prometu). Skupni dogovor: [`docs/deli.md`](../deli.md); skupna mesta delov prometnih vozil nastanejo v `mk()` v `js/cars/promet.js` (zastavica `deli` v vrstici vozila), popravki tega vozila so v njegovi vrstici (`dOkrogli` in `x` v `js/cars/promet.js`).

- **Na ravni KOLIBRIJA** (24. 12. 2026, K113): 37 od 38 mest (prej 0). Popravki vrstice (`dOkrogli`): `maska` med okroglima lučema, sprednji `zmigavci` pod lučema, `zamasek` na mestu serijskega pokrovčka na zadnjem blatniku, zadnje luči kot ležeč pravokotnik (`shape`). Serijska maska, smernika pod lučema, pokrovček goriva in antena na blatniku se umaknejo samo, ko je izbran del iz garaže.
- **Česa ni in zakaj**:
  - `prtljaznik`: zadaj so dvižna vrata s šipo skoraj do luči, pločevine pod šipo je 5 cm; nosilec na pokrovu bi stal na steklu. Ustrezen del vozila: nosilci na strehi (`streha`) in `vlecne_kljuke`.

Pregled (`tests/deli-pregled.test.js`): 15/15; serijsko vozilo (brez delov) je enako kot prej (`tools/deli-odtis.js --check`). Fizika vožnje in imena se ne spremenijo; šipe so ločena naloga.

Popravek po pregledu (24. 12. 2026, K159): serijski jantarni smernik in mreža celic v zadnji luči se umakneta, ko so izbrane zadnje luči iz garaže; svetlobni trak (možnosti 8, 12, 16) je 3 mm za kromirano letvijo nad tablico.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
