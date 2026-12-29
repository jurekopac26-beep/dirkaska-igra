# MALI X: deli iz garaže

Kategorija: Promet. Skupni dogovor: [`docs/deli.md`](../deli.md); mesta daje skupni graditelj prometnih vozil (`mk()` v `js/cars/promet.js`, zastavica `deli`), vozilo popravi samo svoja.

- **MALI X na ravni KOLIBRIJA** (24. 12. 2026, K112): mest 0 → 38; vseh 38 elementov.
- `krilo`: v svojem delu `spoiler` na robu strehe (svoj spojler je serijska možnost; `deliOwn`).
- `antena`: v svojem delu `aerial`; plavut 20 cm pred robom strehe, palica 30 cm iz sredine, sprednja palica za strešnimi lučmi.
- `zamasek`: na mestu svoje lopute (zadnji desni bok); loputa se umakne.
- Svoje podrobnosti se umaknejo vgrajenim delom: notranjost žarometov (`zarometi`), zadnjih luči (`zadnje_luci`), mreža maske (`maska`), obroč izpuha (`auspuh`), smerniki na ogledalih (`zmigavci`, `ogledala`).
- `relijske_luci`: luči na odbijaču 1 cm globlje, noge na nosu; `aero` z `archIn` 0.
- **Kar ni mogoče**: Nič: bencinski crossover ima vse naštete dele; zaščita spodaj ostane pri vseh možnostih `aero`.

- **Serijsko vozilo** je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js --check`); fizika vožnje, imena in vrednosti so nespremenjeni. Šipe so ločena naloga.
- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
