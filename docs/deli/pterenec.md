# TERENEC (`pterenec`): deli iz garaže

Kategorija: Promet (vozila v prometu). Skupni dogovor: [`docs/deli.md`](../deli.md); skupna mesta delov prometnih vozil nastanejo v `mk()` v `js/cars/promet.js` (zastavica `deli` v vrstici vozila), popravki tega vozila so v njegovi vrstici ali v `js/cars/pterenec-x.js`.

- **Na ravni KOLIBRIJA** (24. 12. 2026, K113): 34 od 38 mest (prej 0). Mesta so zapisana po meri karoserije v `js/cars/pterenec-x.js` (pokončna maska, okrogle luči v ogliščnem okviru, jekleni odbijači, stopnice, izpuh pod levim delom zadnjega odbijača).
- **Česa ni in zakaj**:
  - `streha`, `stresna_zajemalka`: streho po vsej dolžini zaseda njegov serijski jekleni prtljažnik z nogami; drug nosilec ali zajemalka bi šla skozenj. Ustrezen del vozila: serijski strešni prtljažnik ostane, nanj sedejo strešne luči (`relijske_luci`, letev pred prtljažnikom).
  - `krilo`, `prtljaznik`: zadaj so pokončna vrata z rezervnim kolesom, pokrova prtljažnika ni; krilo in nosilec na pokrovu nimata kam. Ustrezen del vozila: rezervno kolo na vratih ostane; zadaj so na voljo `vlecne_kljuke`, `lovilci_blata`, `auspuh`, `zadnje_luci`.
- **Pogled v motor in podvozje**: `filter_zraka`, `akumulator`, `turbo` (en polž, ob bloku), `cip` so ob vzdolžnem motorju med nosilcema; `vzmeti`, `amortizerji`, `stabilizatorji`, `zavore`, `celjusti` pri kolesih; `luc_pod_avtom` pod pragovi.

Pregled (`tests/deli-pregled.test.js`): 15/15; serijsko vozilo (brez delov) je enako kot prej (`tools/deli-odtis.js --check`). Fizika vožnje in imena se ne spremenijo; šipe so ločena naloga.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej 1 mm, na daljavo je utripalo); `mounts.zadnje_luci.x` premaknjen za 3 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
