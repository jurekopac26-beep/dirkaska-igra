# VIHAR V8: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje v garaži: `Render.oldDeli` (`js/render.js`), `oldDeliFit` (`js/garage3d.js`). Slike pred/po: [`vihar-v8-pred-po.webp`](../slike/garaza-deli-stari/vihar-v8-pred-po.webp).

**VIHAR V8 na ravni KOLIBRIJA** (24. 12. 2026): 37 od 38 elementov (prej 0).

- **Ni mogoče zdaj: `hauba`** (pokrov motorja). Lastni pokrov VIHARJA čaka odgovor uporabnika (naloga K85); do takrat mesta ni.
- Serijski izpušni cevi se ob vgradnji `auspuh` skrijeta (`OLD_HIDE`, K150).
- `zaluzije` ležijo nad serijskimi žaluzijami zadnjega stekla; serijske ostanejo (steklo pod njimi je del lupine).

Velja za vsa tri stara vozila (24. 12. 2026, biketraveler, K109):
- Deli so narisani **samo v garaži** kot sloj nad staro karoserijo; v dirki jih stara karoserija še ne riše, številke delov pa veljajo (odprto vprašanje za uporabnika, #2098).
- `platisca`, `gume`, `zavore`, `matice` imajo mesto (meni, cena, številke), na starih kolesih pa se še ne narišejo: stara kolesa niso kolesa novega kompleta.
- Imena in vrednosti fizike so nespremenjene.
