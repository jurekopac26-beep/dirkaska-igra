# STRELA EV: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje v garaži: `Render.oldMountDeli` in `Render.oldMountFit` (`js/render.js`), `oldMountFit` (`js/garage3d.js`). Slike pred/po: [`strela-ev-pred-po.webp`](../slike/garaza-deli-stari/strela-ev-pred-po.webp).

**STRELA EV na ravni KOLIBRIJA** (24. 12. 2026): 37 od 38 elementov (prej 0 v `def.mounts`; pokrov je risal samo `LOFT_HOOD`).

- **`auspuh` je hladilna izstopa pogona (B775).** Električni avto nima izpušnih plinov, zato izpušnih cevi ne riše; topel zrak hladilnika baterije in pogona pa v resnici zapušča avto skozi odprtini. Na difuzorju pod zadnjim odbijačem sta ploski izstopi z rebri (višje jih v dirki prekrije škatla odbijača) (`hladilna`, `js/deli/zadaj.js`; mesto `auspuh.cool`), 16 možnosti v barvah in kovinah izpuhov, od 10 naprej še tretja v sredini. Učinek, cena in ime v meniju so nespremenjeni: ime »izpuh« čaka na odločitev uporabnika. Svetovna lestvica čas z njim zavrne kot prej (`tools/lestvica-preveri.mjs`).
- **`filter_zraka` je filter kabine (B799).** Pogon električnega avta ne sesa zraka, zato filtra motorja nima; filter, ki čisti zrak za prezračevanje kabine, pa ima v resnici. Narisan je v odprtem levem zajemu na nosu (`OLD_MOUNTS.ev.filter_zraka`), 16 možnosti. Viden je v garaži; v dirki je loputa zaprta, zato ga tam ni. Ime, cena in učinek so nespremenjeni; lestvica čas z njim zavrne kot prej (`videz: true`).
- **Ne more biti: `turbo`.** Motor ne sesa zraka (enako JEŽEK in VIDRA). Namesto njega: `akumulator` (12-voltni za luči in krmilnike) in `cip` (krmilna enota pogona).
- `hauba` riše `loftHoodFit` (sprednji prtljažnik, garaza/strela-samum-2312); sloj delov je ne podvaja.
- K150: `vzmeti` in `amortizerji` ostanejo pod pokrovom (`top: 0.69`); `zamasek` je pred zadnjim kolesom; `soncni_pas` leži med stebričkoma kupole (`in`); temni serijski gruči zarometov se ob vgradnji `zarometi` skrijeta (`OLD_HIDE`).

Velja za vsa tri stara vozila (24. 12. 2026, biketraveler, K109):
- Deli so narisani kot sloj nad staro karoserijo, v garaži in v dirki (K201): z izgubljenim delom karoserije gredo z avta, po popravilu se vrnejo.
- `platisca`, `gume`, `zavore`, `matice` (B775): ob izbranem kolesnem delu dobi vozilo štiri kolesa novega kompleta (`Render.oldWheelFit`, `OLD_WHEELS`), v garaži in v dirki; SERIJSKO vrne stara. Test: `tests/deli-ostanek.test.js`, `tests/browser/garaza-ostanek-deli.test.mjs`, `tests/browser/garaza-ostanek-dirka.test.mjs`. Nova kolesa stojijo malo bolj navzven (zadnji 2,4 cm; `out`) in brez globoke sklede (platišče 4), da karoserija ne sega skoznje.
- Imena in vrednosti fizike so nespremenjene.
