# STRELA EV (`ev`): hauba in prostor pod njo

Na kratko: stara karoserija iz prerezov (brez kompleta, `js/render.js` `evGeometry`) ima v garaži zamenljivo haubo (16 možnosti kot pri kompletih, `js/deli/spredaj.js` `hauba`) in haubo, ki se odpre.

- **Kje**: samo garaža, `js/garage3d.js`, blok `LOFT_HOOD` (`LOFT_HOOD.ev`, `loftHoodFit`, `loftBonnet`). Dirka, fizika, cene in serijski videz so nespremenjeni.
- **Zamenljiva hauba**: možnost zgradi isti graditelj kot pri kompletih, nad vrhom karoserije iz njenih prerezov (`top`); ena mreža v materialu karoserije (+1 klic risanja). Serijski reži na haubi se pri izbrani možnosti umakneta (na kopiji geometrije tega avta).
- **Odpiranje**: tečaj ob vznožju vetrobranskega stekla, nos gor; trikotniki vrha se zavrtijo, pod njimi temna kad (+1 klic risanja, samo ko je odprta).
- **Pod haubo po resnici (električni)**: ni motorja; pokrov močnostne elektronike, 12-voltni akumulator, krmilnik, vrhova vzmetnih nog, oranžni visokonapetostni vodi (ista postavitev kot pri električnih avtih s kompletom, `bayKind` → `ev`).
- Slike: `docs/slike/garaza-strela-samum/`.
