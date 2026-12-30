# OSA: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/osa.js`, polje `mounts`.

**OSA**: vseh 38 mest. Pokrov prtljažnika je pokončna plošča zadka med lučmi in odbijačem, okvir stekla nad njo; maska je svetlobna letev med žarometi (ovoj `K.deli('maska')`); serijski notranji dušilec ostane narisan tudi z drugim auspuhom; pragovi (`ws` 0,9) se končajo pred lovilci blata.

- Zadnje luči iz garaže (24. 12. 2026, B717): steklo je 8 mm pred zadnjo steno, okvir možnosti 9 in 10 pa 1,5 mm pred črnim trakom med lučmi (prej 0,5 mm, na daljavo je utripalo); `mounts.zadnje_luci.x` premaknjen za 1 mm nazaj (več ne: luč bi lebdela, pregled delov), serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
