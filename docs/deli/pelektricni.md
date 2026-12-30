# ELEKTRICNI (`pelektricni`): deli iz garaže

Kategorija: Promet (vozila v prometu). Skupni dogovor: [`docs/deli.md`](../deli.md); skupna mesta delov prometnih vozil nastanejo v `mk()` v `js/cars/promet.js` (zastavica `deli` v vrstici vozila), popravki tega vozila so v njegovi vrstici ali v `js/cars/pelektricni-x.js`.

- **Na ravni KOLIBRIJA, kolikor električno vozilo dopušča** (24. 12. 2026, K113): 30 od 38 mest (prej 0). Popravki vrstice (`dElektricni`): manjše luči v ozki reži, strešne luči na prečki pred stekleno streho, `zamasek` je pokrov polnilnega priključka na levem zadnjem blatniku (pokrovček iz garaže stoji na serijski loputi).
- **Česa ni in zakaj**:
  - `turbo`, `filter_zraka`, `auspuh`: ni motorja z notranjim zgorevanjem, torej ne sesalnega zraka ne izpuha. Ustrezni deli vozila: `akumulator` (12-voltni pod sprednjim pokrovom), `cip` (krmilnik pogona), `zamasek` (polnilna loputa), `aero` (zadnji difuzor brez izreza za cev).
  - `streha`, `stresna_zajemalka`: streha je steklena od vetrobranskega okvirja do zadnje prečke; nosilci in zajemalka bi stali na steklu. Ustrezen del vozila: strešne luči na sprednji prečki (`relijske_luci`).
  - `antena`: na zadnji prečki je njena serijska plavut, drugod je steklo; drugačna antena nima kam. Plavut ostane.
  - `zaluzije`, `prtljaznik`: zadnja šipa prehaja v kratek pokrov; žaluzije bi segale v stojala kril, nosilec na pokrovu pa na steklo. Ustrezen del vozila: `krilo` na robu pokrova.

Pregled (`tests/deli-pregled.test.js`): 15/15; serijsko vozilo (brez delov) je enako kot prej (`tools/deli-odtis.js --check`). Fizika vožnje in imena se ne spremenijo; šipe so ločena naloga.

Popravek po pregledu (24. 12. 2026, K159): serijski jantarni trak in rdeča trakova v zadnji luči se umaknejo, ko so izbrane zadnje luči iz garaže (`fit` se bere iz skupne gradnje, `K2.deliOn`); loputa polnilnega priključka ostane pod pokrovčkom iz garaže, ker ta stoji na njej.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred dimljenim ohišjem luči (prej 1,5 mm za njim); `mounts.zadnje_luci.x` premaknjen za 6 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
