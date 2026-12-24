# TUR: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/tur.js`, polje `mounts`.

**TUR na ravni KOLIBRIJA** (22. 12. 2026, `deli/mesta-tur`): 35 od 38 elementov. Brez `krilo` in `prtljaznik` (odprt keson) in `stresna_zajemalka` (za svetlobno letvijo ni prostora, avto ima dihalko). `relijske_luci` zamenjajo serijsko letev ali stojijo na odbijaču in zaščitnem loku; `streha` in `antena` med nosilcema prtljažnika; `zaluzije` na zadnji steni kabine; `crte` samo pokrov in kabina. Šest koles: `aero`, `vzmeti`, `amortizerji`, `stabilizatorji` z manj segmenti (`six` v `build`), da del ostane do +300 trikotnikov. Serijski avto enak (odtis).

## Mesta delov na raven KOLIBRIJA (K115, 24. 12. 2026)

KOLIBRI ima 38 mest (`def.mounts`). Imena in vrednosti fizike so nespremenjena; serijski avto je enak (odtis `tools/deli-odtis.js`).

- Mest: 35 → 36 od 38.
- Dodano: `prtljaznik` (zadnja stranica kesona je pokrov, `face`: njena pokončna ploskev med lučmi).
- Ne more biti: `krilo` (keson je odprt, zgornji rob zadnje stranice je širok 4 cm: noge krila bi visele nad kesonom; streha kabine nosi nosilec) in `stresna_zajemalka`. Na sprednjem robu strehe stoji svetlobna letev, za njo strešni nosilec, zrak za motor zajema dihalka ob desnem stebričku; ustje zajemalke bi stalo tik za letvijo. Predlog namesto nje (čaka na odločitev): različice dihalke (glava, višina, predfilter) in loka za kabino.
