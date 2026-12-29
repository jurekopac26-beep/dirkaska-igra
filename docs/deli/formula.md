# FORMULA ORKAN: deli iz garaže

Skupni dogovor in elementi: [`docs/deli.md`](../deli.md), razdelek »Stare karoserije (K110)«. FORMULA ORKAN nima kita (`formulaGeometry` v `js/render.js`); nosilci so v `js/deli/stara.js`, dele rišejo garaža, meni in dirka enako (`Render.oldDeli`). Serijski avto je kot prej. Sliki: `docs/slike/garaza/k110/formula-pred.webp`, `formula-po.webp`.

- **Nosilci (20 od 40; deset novih 28. 12. 2026):** `platisca`, `gume`, `zavore`, `matice`, `celjusti` (kitova kolesa na pestih serijskih), `barva`, `zatemnitev`, `luc_pod_avtom` (`DELI.dress`); `aero` (sprednji rob, dno in difuzor; brez razširitev lokov), `krilo` (namesto serijskega zadnjega, med kolesi); `antena` (na nosu pred kokpitom), `crte` (vrh školjke pred kokpitom, boki stranskih zabojev), `nalepke` (stranska zaboja, vrh školjke), `filter_zraka`, `akumulator`, `turbo`, `cip`, `vzmeti`, `amortizerji`, `stabilizatorji` (zadnjih sedem pod karoserijo: učinek in ključ).
- **Brez nosilca, ker dirkalnik z odprtimi kolesi tega nima:**
  - `hauba`, `ogledala`: nos, pokrov motorja s plavutjo in ogledali na nosilcih so serijski deli.
  - `streha`, `stresna_zajemalka`, `zaluzije`, `soncni_pas`, `vrata`, `prtljaznik`: odprt kokpit, brez strehe, stekel, vrat in prtljažnika.
  - `maska`, `zarometi`, `zmigavci`, `relijske_luci`, `zadnje_luci`: brez maske in cestnih luči; zadaj ena sama serijska deževna luč.
  - `auspuh`: en sam izpuh v sredini pod zadnjim krilom je del menjalnika, drugih postavitev ni.
  - `vlecne_kljuke`: dirkalnik dvigajo za lok nad voznikom, vlečnih ušes nima.
  - `lovilci_blata`: odprta kolesa; `zamasek`: odprtina za gorivo je pod pokrovom, na karoseriji je ni.
  - `dim_gum`: vezan na kitova kolesa v dirki, nepreverjen.
- **Namesto tega:** videz se spreminja s kolesi, `krilo`, `aero`, `barva`, `crte`, `nalepke` in `antena`; učinki skritih delov veljajo kot pri drugih avtih.
- **Trikotniki** (največ med 16 možnostmi, Normalni in Visoki enako): `antena` 120, `crte` 178, `nalepke` 166.
- **Klici risanja:** +1 (ena mreža z materialom karoserije).
