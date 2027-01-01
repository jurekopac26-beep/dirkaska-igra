# LIMUZINA (`plimuzina`): deli iz garaže

Kategorija: Promet (vozila v prometu). Skupni dogovor: [`docs/deli.md`](../deli.md); skupna mesta delov prometnih vozil nastanejo v `mk()` v `js/cars/promet.js` (zastavica `deli` v vrstici vozila), popravki tega vozila so v njegovi vrstici ali v `js/cars/plimuzina-x.js`.

- **Na ravni KOLIBRIJA** (24. 12. 2026, K113): 38 od 38 mest (prej 0). Popravki vrstice (`dLimuzina`): zadnje luči kot ležeč pravokotnik (`shape`), sprednje luči na nosilcu z ožjo ploščo. Njena lastna maska, projektorja z dnevno črto, delitev zadnjih luči in strešna antena (plavut, del `aerial`) so v `js/cars/plimuzina-x.js` in se umaknejo samo, ko je izbran del iz garaže; `antena` se riše v delu `aerial` (odpade z njim).
- **Česa ni**: nič; vsa mesta KOLIBRIJA so na limuzini mogoča (pokrov prtljažnika za `krilo` in `prtljaznik`, polna streha za `streha` in `stresna_zajemalka`).

Pregled (`tests/deli-pregled.test.js`): 15/15; serijsko vozilo (brez delov) je enako kot prej (`tools/deli-odtis.js --check`). Fizika vožnje in imena se ne spremenijo; šipe so ločena naloga.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
