# OBLI: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/promet.js`, generator `mk()` (vrstica z `deli`), popravki za to vozilo v `dObli`; lastna gradnja `js/cars/pobli-x.js` (serijski kosi se ne rišejo, ko je vgrajen garažni del: `F[id]`).

OBLI (prometno vozilo `pobli`): mest prej 0, zdaj vseh 38 kot KOLIBRI. Mesta izračuna skupni generator iz mer vrstice (dolžina, širina, višine nosu, pokrova in zadka, lega vetrobrana in strehe). Serijsko vozilo brez vgrajenega dela je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js`). Pregled `tests/deli-pregled.test.js pobli`: 15/15.

Posebnosti lastne karoserije: konec strehe pri −1,47 (krilo, žaluzije, prtljažnik in antena po njem); močno nagnjeno zadnje steklo (žaluzije od 5 cm nad vznožjem); zaobljen nos: pokrov za dele sega do 1,62, zajemalke do 42 cm (`slen`), sprednja vlečna kljuka pri z 0,53 med relijskimi lučmi in robom spojlerja; zadnje luči 3 cm nižje (vrh zadka se nagiba naprej); pokrovček goriva na mestu serijskega (−1,6; 0,755); čip 3 cm nižje na pokrovu trivaljnika; mandljasti žarometi, režasta maska, strešni spojler, antena, akumulator in zračni filter so serijski kosi teh mest.

Nemogočih delov ni.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
