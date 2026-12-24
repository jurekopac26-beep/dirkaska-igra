# KUPE X: deli iz garaže

Kategorija: Promet. Skupni dogovor: [`docs/deli.md`](../deli.md); mesta daje skupni graditelj prometnih vozil (`mk()` v `js/cars/promet.js`, zastavica `deli`), vozilo popravi samo svoja.

- **KUPE X na ravni KOLIBRIJA** (24. 12. 2026, K112): mest 0 → 38; vseh 38 elementov.
- `krilo`: na pokrovu prtljažnika v delu `trunk`, namesto svojega roba pokrova in tretje zavorne luči (`deliOwn`).
- `aero`: svoja srebrna ustnica in difuzor se umakneta; `auspuh`: druga cev se umakne.
- `antena`: plavut na strehi, palica 30 cm iz sredine; `zamasek` na mestu svoje lopute.
- **Oba dela vidna** (24. 12. 2026, K182, odločitev B): z `zaluzije` stojita nosilca krila ob robu (`krilo.zal` 0,5 m; prototipno krilo 16 dobi dva nosilca namesto plavuti po sredini, ki je šla skozi žaluzije); s `stresna_zajemalka` stojijo zadnje antene 30 cm desno, ob zajemalki (`antena.scoop`). Krilo ali antena sama sta kot prej.
- **Lok in pokrov s spojlerjem** (24. 12. 2026, K194): s `prtljaznik` 2, 6, 8, 10, 14, 16 stojita nogi loka (`krilo` 3, 4) ob robu pokrova, na ramenih zadka (`krilo.spoj.z` 0,67 m), list je 5,5 cm višje (`spoj.dy`), nad spojlerjem pokrova; križanje 34 mm → 0. Lok sam je kot prej.
- **Krila in pokrov s spojlerjem** (24. 12. 2026, K205, pravilo K180 in K194): s `prtljaznik` 2, 6, 8, 10, 14, 16 stojijo noge kril (`krilo` 5, 6, 9–15), labodja vratova (11) in plavut (16) na pokrovu za njegovim spojlerjem, list je 5,5 cm višje (`krilo.spoj.dy`); križanje 22–75 mm → največ 12 mm (meja 20). Krilo samo in spojler pokrova sta kot prej.
- `relijske_luci`: noge na ravnem nosu; notranjost luči in smerniki na ogledalih se umaknejo vgrajenim delom.
- **Kar ni mogoče**: Nič: hibrid ima motor z notranjim zgorevanjem, zato so `auspuh`, `turbo`, `filter_zraka` in `zamasek` resnični.

- **Serijsko vozilo** je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js --check`); fizika vožnje, imena in vrednosti so nespremenjeni. Šipe so ločena naloga.
