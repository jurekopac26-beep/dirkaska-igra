# FORMULA ORKAN: deli iz garaže

Skupni dogovor in elementi: [`docs/deli.md`](../deli.md), razdelek »Stare karoserije (K110)«. FORMULA ORKAN nima kita (`formulaGeometry` v `js/render.js`); nosilci so v `js/deli/stara.js`, dele riše samo garaža (`Render.oldDeli`). Dirka in serijski avto sta kot prej. Sliki: `docs/slike/garaza/k110/formula-pred.webp`, `formula-po.webp`.

- **Nosilci (10 od 38):** `antena` (na nosu pred kokpitom), `crte` (vrh školjke pred kokpitom, boki stranskih zabojev), `nalepke` (stranska zaboja, vrh školjke), `filter_zraka`, `akumulator`, `turbo`, `cip`, `vzmeti`, `amortizerji`, `stabilizatorji` (zadnjih sedem pod karoserijo: učinek in ključ).
- **Brez nosilca, ker dirkalnik z odprtimi kolesi tega nima:**
  - `krilo`, `aero`, `hauba`, `ogledala`: sprednje in zadnje krilo z gibljivo loputo, dno z difuzorjem, nos, pokrov motorja s plavutjo in ogledali na nosilcih so serijski deli; drugega krila ni (`WINGED`).
  - `streha`, `stresna_zajemalka`, `zaluzije`, `soncni_pas`, `zatemnitev`, `vrata`, `prtljaznik`: odprt kokpit, brez strehe, stekel, vrat in prtljažnika.
  - `maska`, `zarometi`, `zmigavci`, `relijske_luci`, `zadnje_luci`: brez maske in cestnih luči; zadaj ena sama serijska deževna luč.
  - `auspuh`: en sam izpuh v sredini pod zadnjim krilom je del menjalnika, drugih postavitev ni.
  - `vlecne_kljuke`: dirkalnik dvigajo za lok nad voznikom, vlečnih ušes nima.
  - `lovilci_blata`: odprta kolesa; `zamasek`: odprtina za gorivo je pod pokrovom, na karoseriji je ni.
  - `platisca`, `zavore`, `matice`, `celjusti`, `gume`, `dim_gum`: stara kolesa niso kitova.
  - `barva`, `luc_pod_avtom`: samo prek kitovega materiala in svetlobe.
- **Namesto tega:** videz se spreminja s `crte`, `nalepke` in `antena`; učinki skritih delov veljajo kot pri drugih avtih.
- **Trikotniki** (največ med 16 možnostmi, Normalni in Visoki enako): `antena` 120, `crte` 178, `nalepke` 166.
- **Klici risanja:** +1 (ena mreža z materialom karoserije).
