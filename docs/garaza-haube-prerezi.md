# Haube starih karoserij iz prerezov: STRELA EV (`ev`) in SAMUM 4x4 (`truck`)

Na kratko: avta brez kompleta (`js/render.js` `evGeometry`, `truckGeometry`) imata v garaži zamenljivo haubo (16 možnosti kot pri kompletih, `js/deli/spredaj.js` `hauba`) in haubo, ki se odpre.

- **Kje**: samo garaža, `js/garage3d.js`, blok `LOFT_HOOD` (`LOFT_HOOD.ev`, `LOFT_HOOD.truck`, `loftHoodFit`, `loftBonnet`). Dirka, fizika, cene in serijski videz so nespremenjeni.
- **Zamenljiva hauba**: možnost zgradi isti graditelj kot pri kompletih, nad vrhom karoserije iz njenih prerezov (`top`); ena mreža v materialu karoserije (+1 klic risanja). Serijski reži se pri izbrani možnosti umakneta (na kopiji geometrije tega avta).
- **Odpiranje**: tečaj ob vznožju vetrobranskega stekla, nos gor; trikotniki vrha se zavrtijo, pod njimi temna kad (+1 klic risanja).
- **STRELA EV, pod haubo po resnici (električni)**: ni motorja; pokrov močnostne elektronike, 12-voltni akumulator, krmilnik, vrhova vzmetnih nog, oranžni visokonapetostni vodi (`bayKind` → `ev`, kot pri električnih avtih s kompletom).
- **SAMUM 4x4**: motorni prostor po razredu avta (`bayKind`), kot pri avtih s kompletom.
- Slike: `docs/slike/garaza-strela-samum/`.
