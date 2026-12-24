# VIHAR V8: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje v garaži: `Render.oldMountDeli` in `Render.oldMountFit` (`js/render.js`), `oldMountFit` (`js/garage3d.js`). Slike pred/po: [`vihar-v8-pred-po.webp`](../slike/garaza-deli-stari/vihar-v8-pred-po.webp).

**VIHAR V8 na ravni KOLIBRIJA** (24. 12. 2026): 38 od 38 elementov (prej 0).

- `hauba`: v garaži jo riše lastni pokrov VIHARJA (`HAUBA_OLD`, `js/garage3d.js`), v dirki mesto `OLD_MOUNTS.muscle.hauba` (samo videz, B799). V dirki se serijska plošča pokrova umakne izbranemu pokrovu, črtam in nalepkam (`OLD_PANEL`, `js/render.js`); brez delov ostane.
- Serijski izpušni cevi se ob vgradnji `auspuh` skrijeta (`OLD_HIDE`, K150).
- `zaluzije` ležijo nad serijskimi žaluzijami zadnjega stekla; serijske ostanejo (steklo pod njimi je del lupine).

Velja za vsa tri stara vozila (24. 12. 2026, biketraveler, K109):
- Deli so narisani kot sloj nad staro karoserijo, v garaži in v dirki (K201): z izgubljenim delom karoserije gredo z avta, po popravilu se vrnejo.
- `platisca`, `gume`, `zavore`, `matice` (B775): ob izbranem kolesnem delu dobi vozilo štiri kolesa novega kompleta (`Render.oldWheelFit`, `OLD_WHEELS`), v garaži in v dirki; SERIJSKO vrne stara. Test: `tests/deli-ostanek.test.js`, `tests/browser/garaza-ostanek-deli.test.mjs`, `tests/browser/garaza-ostanek-dirka.test.mjs`. Nova kolesa stojijo malo bolj navzven (sprednji 0,9 cm, zadnji 1 cm; `out`) in brez globoke sklede (platišče 4), da karoserija ne sega skoznje.
- Imena in vrednosti fizike so nespremenjene.
