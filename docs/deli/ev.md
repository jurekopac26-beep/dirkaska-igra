# STRELA EV: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje v garaži: `Render.oldMountDeli` in `Render.oldMountFit` (`js/render.js`), `oldMountFit` (`js/garage3d.js`). Slike pred/po: [`strela-ev-pred-po.webp`](../slike/garaza-deli-stari/strela-ev-pred-po.webp).

**STRELA EV na ravni KOLIBRIJA** (24. 12. 2026): 35 od 38 elementov (prej 0 v `def.mounts`; pokrov je risal samo `LOFT_HOOD`).

- **Ne more biti: `auspuh`, `filter_zraka`, `turbo`.** Električni avto nima izpušnih plinov ne sesalnega zraka motorja (enako JEŽEK in VIDRA). Namesto njih: `akumulator` (12-voltni za luči in krmilnike) in `cip` (krmilna enota pogona).
- `hauba` riše `loftHoodFit` (sprednji prtljažnik, garaza/strela-samum-2312); sloj delov je ne podvaja.
- K150: `vzmeti` in `amortizerji` ostanejo pod pokrovom (`top: 0.69`); `zamasek` je pred zadnjim kolesom; `soncni_pas` leži med stebričkoma kupole (`in`); temni serijski gruči zarometov se ob vgradnji `zarometi` skrijeta (`OLD_HIDE`).

Velja za vsa tri stara vozila (24. 12. 2026, biketraveler, K109):
- Deli so narisani kot sloj nad staro karoserijo, v garaži in v dirki (K201): z izgubljenim delom karoserije gredo z avta, po popravilu se vrnejo.
- `platisca`, `gume`, `zavore`, `matice` imajo mesto (meni, cena, številke), na starih kolesih pa se še ne narišejo: stara kolesa niso kolesa novega kompleta.
- Imena in vrednosti fizike so nespremenjene.
