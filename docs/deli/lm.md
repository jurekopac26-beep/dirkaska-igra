# TAIFUN LM: deli iz garaže

Skupni dogovor in elementi: [`docs/deli.md`](../deli.md), razdelek »Stare karoserije (K110)«. TAIFUN LM nima kita (`lmGeometry` v `js/render.js`); nosilci so v `js/deli/stara.js`, dele riše samo garaža (`Render.oldDeli`). Dirka in serijski avto sta kot prej. Sliki: `docs/slike/garaza/k110/lm-pred.webp`, `lm-po.webp`.

- **Nosilci (17 od 38):** `zmigavci` (pod trakovi luči, na boku, zadaj), `auspuh` (zadaj ob zaščitni strukturi), `vlecne_kljuke` (konica nosu, zadaj), `stresna_zajemalka` (na kabini), `antena`, `soncni_pas`, `crte` (kabina, nos, boki), `nalepke` (boki, nos, streha kabine), `zamasek` (desni bok), `filter_zraka`, `akumulator`, `turbo`, `cip`, `vzmeti`, `amortizerji`, `stabilizatorji`, `zavore`. Pod karoserijo je samo `turbo`; `filter_zraka` (odprta loputa pokrova motorja za strešnim zajemom) in `cip` (odprta loputa na desnem boku) sta od zunaj vidna (B799).
- **Vidni na karoseriji (B775):** `vzmeti` in `amortizerji` (vzmetni nosilci ob sprednjih kolesih, pod odprto servisno loputo v nosu; zadnji ostanejo pod zaprtim pokrovom motorja), `stabilizatorji` (drog v svoji loputi), `akumulator` (v svoji loputi), `zavore` (diski s čeljustmi na vseh štirih kolesih: disk se vrti s kolesom, čeljust miruje; `Render.oldBrakeFit`). Serijski avto teh mrež nima; SERIJSKO jih odstrani.
- **Brez nosilca, ker ima prototip svoj del ali tega nima:**
  - `krilo`, `aero`: svoje veliko krilo z gibljivo loputo, sprednji razdelilnik z usmerjevalniki in difuzor; drugega krila prototip nima (`WINGED` v garaži).
  - `hauba`, `ogledala`, `zaluzije`: nos in pokrov motorja s plavutjo, ogledali na blatnikih in reže nad sprednjimi kolesi so serijski deli karoserije, ki se snamejo v pogledu motorja.
  - `maska` (ni maske hladilnika), `zarometi` (tanka trakova luči v blatnikih), `zadnje_luci` (serijski trak čez vso širino), `relijske_luci` (prototip jih ne nosi).
  - `streha`, `vrata`, `prtljaznik`: kabina je nosilna školjka; strešnega okna, zamenljivih vrat in prtljažnika ni.
  - `lovilci_blata`: kolesa so v zaprtih blatnikih.
  - `platisca` (#2283), `matice`, `celjusti`, `gume`, `dim_gum`: stara kolesa niso kitova.
  - `barva`, `zatemnitev`, `luc_pod_avtom`: samo prek kitovega materiala in svetlobe (preverjeno na sliki: steklo se ne zatemni).
- **Namesto tega:** videz se spreminja s `crte`, `nalepke`, `soncni_pas`, `stresna_zajemalka`, `antena`, `auspuh`, `zmigavci`, `vlecne_kljuke`, `zamasek`; učinki skritih delov veljajo kot pri drugih avtih.
- **Trikotniki** (največ med 16 možnostmi; Normalni / Visoki): `zmigavci` 88 / 168, `auspuh` 288 / 456, `vlecne_kljuke` 174 / 262, `stresna_zajemalka` 96, `antena` 120, `soncni_pas` 170, `crte` 64, `nalepke` 170, `zamasek` 66 / 86, `akumulator` 48, `vzmeti` 364, `amortizerji` 260, `stabilizatorji` 140 (z loputo vred).
- **Klici risanja:** +1 (ena mreža z materialom karoserije).
