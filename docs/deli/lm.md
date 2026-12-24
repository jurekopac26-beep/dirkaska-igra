# TAIFUN LM: deli iz garaže

Skupni dogovor in elementi: [`docs/deli.md`](../deli.md), razdelek »Stare karoserije (K110)«. TAIFUN LM nima kita (`lmGeometry` v `js/render.js`); nosilci so v `js/deli/stara.js`, dele rišeta garaža in dirka (`Render.oldDeli`). Serijski avto je kot prej. V dirki: `docs/slike/garaza/b834-dirka.webp`. Sliki: `docs/slike/garaza/k110/lm-pred.webp`, `lm-po.webp`.

- **Nosilci (19 od 38):** `platisca` (kitova kolesa z izbranim platiščem na serijskih pestih, v garaži in v dirki), `krilo` (namesto serijskega zadnjega krila, na vrhovih obeh bokov; serijsko z loputo se takrat ne riše), `zmigavci` (pod trakovi luči, na boku, zadaj), `auspuh` (zadaj ob zaščitni strukturi), `vlecne_kljuke` (konica nosu, zadaj), `stresna_zajemalka` (na kabini), `antena`, `soncni_pas`, `crte` (kabina, nos, boki), `nalepke` (boki, nos, streha kabine), `zamasek` (desni bok), `zatemnitev` (samo barva stekla), `filter_zraka`, `akumulator`, `turbo`, `cip`, `vzmeti`, `amortizerji`, `stabilizatorji` (zadnjih sedem pod karoserijo).
- **Brez nosilca, ker ima prototip svoj del ali tega nima:**
  - `aero`: sprednji razdelilnik z usmerjevalniki in difuzor sta serijska.
  - `hauba`, `ogledala`, `zaluzije`: nos in pokrov motorja s plavutjo, ogledali na blatnikih in reže nad sprednjimi kolesi so serijski deli karoserije, ki se snamejo v pogledu motorja.
  - `maska` (ni maske hladilnika), `zarometi` (tanka trakova luči v blatnikih), `zadnje_luci` (serijski trak čez vso širino), `relijske_luci` (prototip jih ne nosi).
  - `streha`, `vrata`, `prtljaznik`: kabina je nosilna školjka; strešnega okna, zamenljivih vrat in prtljažnika ni.
  - `lovilci_blata`: kolesa so v zaprtih blatnikih.
  - `zavore`, `matice`, `celjusti`, `gume`, `dim_gum`: stara kolesa niso kitova.
  - `barva`, `luc_pod_avtom`: samo prek kitovega materiala in svetlobe. (`zatemnitev` je od K224 na voljo: `DELI.dress` steklo najde po barvi.)
- **Namesto tega:** videz se spreminja s `crte`, `nalepke`, `soncni_pas`, `stresna_zajemalka`, `antena`, `auspuh`, `zmigavci`, `vlecne_kljuke`, `zamasek`; učinki skritih delov veljajo kot pri drugih avtih.
- **Trikotniki** (največ med 16 možnostmi; Normalni / Visoki): `zmigavci` 88 / 168, `auspuh` 288 / 456, `vlecne_kljuke` 174 / 262, `stresna_zajemalka` 96, `antena` 120, `soncni_pas` 170, `crte` 64, `nalepke` 170, `zamasek` 66 / 86.
- **Klici risanja:** +1 (ena mreža z materialom karoserije).
