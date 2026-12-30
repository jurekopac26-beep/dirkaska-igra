# OSTRI: deli iz garaže

Kategorija: Promet. Skupni dogovor: [`docs/deli.md`](../deli.md); mesta daje skupni graditelj prometnih vozil (`mk()` v `js/cars/promet.js`, zastavica `deli`), vozilo popravi samo svoja.

- **OSTRI na ravni KOLIBRIJA** (24. 12. 2026, K112): mest 0 → 38; vseh 38 elementov.
- `krilo`: na repu, kjer stoji njegovo serijsko krilo (ne na robu strehe), v delu `trunk`; serijsko krilo je možnost brez dela (`deliOwn`, vrstica `wing: 0`, riše ga `postri-x.js`).
- `krilo` in `zaluzije` skupaj (29. 12. 2026, K1301): nogi kril 5, 6 in 9–16 stojita ob žaluzijah (`legs` 0,52), ne skoznje; noga žaluzij je 5 cm bolj spredaj in 3 cm više, da je prosta pod krili 7 in 8. Krilo 16 ima zato dve nogi namesto sredinske plavuti. Križanje prej do 47 mm, zdaj do 9 mm (`docs/slike/postri-krila-zaluzije-k1301.webp`).
- `stresna_zajemalka` (30. 12. 2026, K1306): ustje pri x −0,33 (prej −0,43), 10 cm bliže vetrobranskemu steklu; dolge zajemalke 14–16 se z antenami 11, 13 in 14 križajo manj (prej do 24 mm, zdaj do 18 mm, meja 20 mm). Do stekla ostane 57 mm.
- `aero`: ustnica pod svojim nosom (`lipF`); svoj cepilnik, pragovi in difuzor z rebri se umaknejo; `archIn` 0.
- `hauba`: svoje reže se umaknejo; `zamasek` na mestu svoje lopute; `auspuh`: druga cev se umakne.
- `antena`: plavut na strehi, palica 30 cm iz sredine; notranjost luči, letve maske in smerniki na ogledalih se umaknejo vgrajenim delom.
- **Kar ni mogoče**: Nič: kupe z motorjem spredaj ima vse dele. Krilo na robu strehe na tem kupeju ni mogoče (streha se spusti naravnost v šipo prtljažnih vrat); vse možnosti krila zato stojijo na repu.

- **Serijsko vozilo** je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js --check`); fizika vožnje, imena in vrednosti so nespremenjeni. Šipe so ločena naloga.
- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
