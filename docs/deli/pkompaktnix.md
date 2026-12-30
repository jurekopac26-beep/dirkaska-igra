# KOMPAKT X: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/promet.js`, generator `mk()` (vrstica z `deli`), popravki za to vozilo v vrstici (`deli: (m, v) => …`); lastni kosi v `js/cars/pkompaktnix-x.js` (plavut antene in loputa goriva se ne rišeta, ko je vgrajen garažni del).

KOMPAKT X (prometno vozilo `pkompaktnix`): mest prej 0, zdaj vseh 38 kot KOLIBRI. Mesta izračuna skupni generator iz mer vrstice (dolžina, širina, višine nosu, pokrova in zadka, lega vetrobrana in strehe). Serijsko vozilo brez vgrajenega dela je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js`). Pregled `tests/deli-pregled.test.js pkompaktnix`: 15/15.

Posebnosti: zadnje luči 2,5 cm nižje (vrh zadka se nagiba naprej); turbo 3,5 cm nižje (višji podvozni odmik, da stoji na nosilcu); pokrovček goriva na mestu serijske lopute (−1,62; 0,9); relijski nosilec luči 1,2 cm v nos; satje široke maske ima 1,6-krat večje celice (`comb`, meja 300 trikotnikov); strešne letve, obrobe blatnikov in zaščitni plošči odbijačev ostanejo (niso zamenljivi deli).

Nemogočih delov ni.

- Zadnje luči iz garaže (29. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
