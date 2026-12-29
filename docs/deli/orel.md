# OREL: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/orel.js`, polje `mounts`.

**OREL** 34 od 38 mest: brez prtljažnika (pokrov motorja, na njem nosilci krila), strehe in strešne zajemalke (serijski zajem po hrbtu) ter žaluzij (zajem čez zadnje steklo); trikotniki serijskega avta enaki kot prej (`tools/deli-odtis.js`).

## Mesta delov na raven KOLIBRIJA (K115, 24. 12. 2026)

KOLIBRI ima 38 mest (`def.mounts`). Imena in vrednosti fizike so nespremenjena; serijski avto je enak (odtis `tools/deli-odtis.js`).

- Mest: 34 → 37 od 38.
- Dodano: `streha` (kratka plošča v strehi kabine), `stresna_zajemalka` (na strehi kabine; z njo serijski kanal na hrbtu odpade, zrak gre skozi zajemalko), `prtljaznik` (pokrov motorja za kabino je pokrov).
- Ne more biti: `zaluzije`. Čez sredino zadnjega stekla teče serijski kanal za zrak na hrbtu, steklo je razdeljeno na ozka trakova. Predlog namesto njih (čaka na odločitev): rešetke na pokrovu motorja.
- Zadnje luči iz garaže (24. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej 1 mm); `mounts.zadnje_luci.x` premaknjen za 3 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
