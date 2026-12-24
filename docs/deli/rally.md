# BURJA R7: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje v garaži: `Render.oldMountDeli` in `Render.oldMountFit` (`js/render.js`), `oldMountFit` (`js/garage3d.js`). Slike pred/po: [`burja-r7-pred-po.webp`](../slike/garaza-deli-stari/burja-r7-pred-po.webp).

**BURJA R7 na ravni KOLIBRIJA** (24. 12. 2026): 37 od 38 elementov (prej 0).

- `hauba`: lastni pokrov BURJE riše v garaži `HAUBA_OLD` (`js/garage3d.js`), v dirki `Render.oldHood`; med mesti (`OLD_MOUNTS`) ga ni. V dirki se serijska plošča pokrova umakne izbranemu pokrovu, črtam in nalepkam (`OLD_PANEL`, `js/render.js`); brez delov ostane. Ponujena sta tudi `filter_zraka` in `turbo` v motornem prostoru.
- Serijsko krilo, ogledali, strešna zajemalka, antena, lovilci blata in izpušni cevi se ob vgradnji novega dela skrijejo (`OLD_HIDE`), da dela nista dva; serijski zadnji luči zamenja svetli del nove (`OLD_TAIL`, K150).

Velja za vsa tri stara vozila (24. 12. 2026, biketraveler, K109):
- Deli so narisani kot sloj nad staro karoserijo, v garaži in v dirki (K201): z izgubljenim delom karoserije gredo z avta, po popravilu se vrnejo.
- `platisca`, `gume`, `zavore`, `matice` (B775): ob izbranem kolesnem delu dobi vozilo štiri kolesa novega kompleta (`Render.oldWheelFit`, `OLD_WHEELS`), v garaži in v dirki; SERIJSKO vrne stara. Test: `tests/deli-ostanek.test.js`, `tests/browser/garaza-ostanek-deli.test.mjs`, `tests/browser/garaza-ostanek-dirka.test.mjs`. Nova kolesa stojijo malo bolj navzven (sprednji 2,9 cm, zadnji 1,6 cm; `out`) in brez globoke sklede (platišče 4), da karoserija ne sega skoznje.
- Imena in vrednosti fizike so nespremenjene.
