# VIHAR V8: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje v garaži: `Render.oldMountDeli` in `Render.oldMountFit` (`js/render.js`), `oldMountFit` (`js/garage3d.js`). Slike pred/po: [`vihar-v8-pred-po.webp`](../slike/garaza-deli-stari/vihar-v8-pred-po.webp).

**VIHAR V8 na ravni KOLIBRIJA** (24. 12. 2026): 37 od 38 elementov (prej 0).

- `hauba`: lastni pokrov VIHARJA riše samo garaža (`HAUBA_OLD`, `js/garage3d.js`); med mesti (`OLD_MOUNTS`) ga ni, v dirki se ne riše.
- Serijski izpušni cevi se ob vgradnji `auspuh` skrijeta (`OLD_HIDE`, K150).
- `zaluzije` ležijo nad serijskimi žaluzijami zadnjega stekla; serijske ostanejo (steklo pod njimi je del lupine).

Velja za vsa tri stara vozila (24. 12. 2026, biketraveler, K109):
- Deli so narisani kot sloj nad staro karoserijo, v garaži in v dirki (K201): z izgubljenim delom karoserije gredo z avta, po popravilu se vrnejo.
- `platisca`, `gume`, `zavore`, `matice` imajo mesto (meni, cena, številke), na starih kolesih pa se še ne narišejo: stara kolesa niso kolesa novega kompleta.
- Imena in vrednosti fizike so nespremenjene.
