# OSTRI: deli iz garaže

Kategorija: Promet. Skupni dogovor: [`docs/deli.md`](../deli.md); mesta daje skupni graditelj prometnih vozil (`mk()` v `js/cars/promet.js`, zastavica `deli`), vozilo popravi samo svoja.

- **OSTRI na ravni KOLIBRIJA** (24. 12. 2026, K112): mest 0 → 38; vseh 38 elementov.
- `krilo`: na repu, kjer stoji njegovo serijsko krilo (ne na robu strehe), v delu `trunk`; serijsko krilo je možnost brez dela (`deliOwn`, vrstica `wing: 0`, riše ga `postri-x.js`).
- `krilo` 1 in 2 (rob na pokrovu, račji rep) + `prtljaznik` s spojlerjem (2, 6, 8, 10, 14, 16): pokrov je dolg 5 cm, zato stojita na istem robu; spojler pokrova zavzame mesto spojlerja iz krila (ta se ne nariše).
- `aero`: ustnica pod svojim nosom (`lipF`); svoj cepilnik, pragovi in difuzor z rebri se umaknejo; `archIn` 0.
- `hauba`: svoje reže se umaknejo; `zamasek` na mestu svoje lopute; `auspuh`: druga cev se umakne.
- `antena`: plavut na strehi, palica 30 cm iz sredine; notranjost luči, letve maske in smerniki na ogledalih se umaknejo vgrajenim delom.
- `akumulator` / `filter_zraka`: svoja kosa v motornem prostoru se umakneta vgrajenima.
- **Kar ni mogoče**: Nič: kupe z motorjem spredaj ima vse dele. Krilo na robu strehe na tem kupeju ni mogoče (streha se spusti naravnost v šipo prtljažnih vrat); vse možnosti krila zato stojijo na repu.

- **Serijsko vozilo** je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js --check`); fizika vožnje, imena in vrednosti so nespremenjeni. Šipe so ločena naloga.
