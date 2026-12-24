# SAMUM 4x4: deli iz garaže

Skupni dogovor in elementi: [`docs/deli.md`](../deli.md), razdelek »Stare karoserije (K110)«. SAMUM 4x4 nima kita (`truckGeometry` v `js/render.js`); nosilci so v `js/deli/stara.js`, dele riše samo garaža (`Render.oldDeli`, ena mreža čez staro karoserijo). Dirka in serijski avto sta kot prej. Sliki: `docs/slike/garaza/k110/truck-pred.webp`, `truck-po.webp`.

- **Nosilci (28 od 38):** `hauba` (riše jo garažni pokrov motorja, `LOFT_HOOD.truck`), `maska`, `zmigavci`, `relijske_luci` (odbijač, nos, streha ob serijski letvi luči), `auspuh` (desno pred zadnjim kolesom, kjer je serijski), `vlecne_kljuke`, `lovilci_blata`, `krilo` (zadnji rob kabine), `zadnje_luci`, `zarometi`, `zaluzije` (zadnje okno kabine), `vrata`, `soncni_pas`, `streha`, `stresna_zajemalka`, `antena`, `ogledala`, `crte`, `nalepke`, `zamasek`, `zatemnitev` (samo barva stekla), `filter_zraka`, `akumulator`, `turbo`, `cip`, `vzmeti`, `amortizerji`, `stabilizatorji` (zadnjih sedem je pod karoserijo: učinek in ključ, na zunanji mreži nič).
- **Brez nosilca, ker tega tak tovornjak nima ali stara karoserija tega ne zna:**
  - `aero`: puščavski dirkalni tovornjak z 0,62 m od tal nima spojlerjev, pragov in difuzorja; namesto tega `lovilci_blata`, `vlecne_kljuke` in serijska zaščitna plošča.
  - `prtljaznik`: zadaj je odprt keson s kletko in rezervnim kolesom, pokrova ni.
  - `krilo` (K152): na zadnjem robu strehe kabine, v njeni širini, pred kletko nad kesonom (na repu kesona so noge kletke šle skozenj); strešni deli (`streha`, `stresna_zajemalka`, `antena`) se končajo pred njim.
  - `crte`, `nalepke` (K152): z vgrajenim garažnim pokrovom so na pokrovu 2 mm višje (`up`), ker je ta tu 2 mm višje kot pri kompletih (`LOFT_HOOD.truck`, `lift`); brez pokrova kot prej.
  - `platisca`, `zavore`, `matice`, `celjusti`, `gume`: stara kolesa niso kitova kolesa (`DELI.wheel` jih ne riše); ostanejo serijska terenska kolesa.
  - `barva`, `luc_pod_avtom`: delajo samo prek kitovega materiala (`DELI.dress`) in kitove svetlobe. (`zatemnitev` je od K224 na voljo: `DELI.dress` steklo najde po barvi.) Barva avta se izbere kot prej.
  - `dim_gum`: vezan na kitova kolesa, nepreverjen, zato brez nosilca.
- **Trikotniki** (en element, največ med 16 možnostmi; Normalni / Visoki, garaža riše Visoki): `hauba` 158 / 296, `maska` 76 / 140, `zmigavci` 88 / 168, `relijske_luci` 220 / 412, `auspuh` 288 / 456, `vlecne_kljuke` 174 / 262, `lovilci_blata` 160, `krilo` 220, `zadnje_luci` 244 (od tega 240 v mreži luči), `zarometi` 300 / 604, `zaluzije` 88 / 112, `vrata` 36 / 52, `soncni_pas` 168, `streha` 48, `stresna_zajemalka` 96, `antena` 120, `ogledala` 204, `crte` 60, `nalepke` 344 (možnost 9, plameni po bokih: 44 nad mejo 300, število je graditeljevo), `zamasek` 66 / 86. Deli so dodani čez serijsko karoserijo (serijski del pod njimi ostane), zato je to čisti prirastek.
- **Klici risanja:** +1 (ena mreža z materialom karoserije), z `zadnje_luci` +2 (mreža luči).
