# KUPE X: deli iz garaže

Kategorija: Promet. Skupni dogovor: [`docs/deli.md`](../deli.md); mesta daje skupni graditelj prometnih vozil (`mk()` v `js/cars/promet.js`, zastavica `deli`), vozilo popravi samo svoja.

- **KUPE X na ravni KOLIBRIJA** (24. 12. 2026, K112): mest 0 → 38; vseh 38 elementov.
- `krilo`: na pokrovu prtljažnika v delu `trunk`, namesto svojega roba pokrova in tretje zavorne luči (`deliOwn`).
- `aero`: svoja srebrna ustnica in difuzor se umakneta; `auspuh`: druga cev se umakne.
- `antena`: plavut na strehi, palica 30 cm iz sredine; `zamasek` na mestu svoje lopute.
- `relijske_luci`: noge na ravnem nosu; notranjost luči in smerniki na ogledalih se umaknejo vgrajenim delom.
- **Kar ni mogoče**: Nič: hibrid ima motor z notranjim zgorevanjem, zato so `auspuh`, `turbo`, `filter_zraka` in `zamasek` resnični.

- **Serijsko vozilo** je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js --check`); fizika vožnje, imena in vrednosti so nespremenjeni. Šipe so ločena naloga.
- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijske podrobnosti luči (tri letve v Visoki) pod lučjo iz garaže odpadejo (luč ima svoje), serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
