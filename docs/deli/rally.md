# BURJA R7: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje v garaži: `Render.oldDeli` (`js/render.js`), `oldDeliFit` (`js/garage3d.js`). Slike pred/po: [`burja-r7-pred-po.webp`](../slike/garaza-deli-stari/burja-r7-pred-po.webp).

**BURJA R7 na ravni KOLIBRIJA** (24. 12. 2026): 37 od 38 elementov (prej 0).

- **Ni mogoče zdaj: `hauba`** (pokrov motorja). Lastni pokrov BURJE čaka odgovor uporabnika (naloga K84); do takrat mesta ni, ponujena pa sta `filter_zraka` in `turbo` v motornem prostoru.
- Serijsko krilo, ogledali, strešna zajemalka, antena, lovilci blata in izpušni cevi se ob vgradnji novega dela skrijejo (`OLD_HIDE`), da dela nista dva; serijski zadnji luči zamenja svetli del nove (`OLD_TAIL`, K150).

Velja za vsa tri stara vozila (24. 12. 2026, biketraveler, K109):
- Deli so narisani **samo v garaži** kot sloj nad staro karoserijo; v dirki jih stara karoserija še ne riše, številke delov pa veljajo (odprto vprašanje za uporabnika, #2098).
- `platisca`, `gume`, `zavore`, `matice` imajo mesto (meni, cena, številke), na starih kolesih pa se še ne narišejo: stara kolesa niso kolesa novega kompleta.
- Imena in vrednosti fizike so nespremenjene.
