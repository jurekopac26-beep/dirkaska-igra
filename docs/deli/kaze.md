# KAZE RS: deli iz garaže

Skupni dogovor in elementi: [`docs/deli.md`](../deli.md), razdelek »Stare karoserije (K110)«. KAZE RS nima kita (`BODIES.coupe` v `js/render.js`); nosilci so v `js/deli/stara.js`, dele riše samo garaža (`Render.oldDeli`, ena mreža čez staro karoserijo). Dirka, meni in serijski avto so kot prej.

- **Nosilci (29 od 38):** `hauba` (riše jo garažni pokrov motorja, `LOFT_HOOD.kaze`), `maska`, `zmigavci`, `relijske_luci`, `zarometi`, `aero`, `krilo`, `prtljaznik` (ustnica na pokrovu), `zadnje_luci`, `auspuh`, `vlecne_kljuke`, `lovilci_blata`, `zaluzije`, `streha`, `stresna_zajemalka`, `antena`, `ogledala`, `vrata`, `soncni_pas`, `crte`, `nalepke`, `zamasek`, `filter_zraka`, `akumulator`, `turbo`, `cip`, `vzmeti`, `amortizerji`, `stabilizatorji` (zadnjih sedem je pod karoserijo: učinek in ključ, na zunanji mreži nič).
- **Brez nosilca, ker stara karoserija tega ne zna:**
  - `platisca`, `zavore`, `matice`, `celjusti`, `gume`: stara kolesa niso kitova kolesa; ostanejo serijska. V meniju se vseeno kupijo vsi (`VEDNO.kaze` v `js/garage.js`), kot pred nosilci.
  - `barva`, `zatemnitev`, `luc_pod_avtom`: delajo samo prek kitovega materiala in kitove svetlobe (`DELI.dress`). Zatemnitev in luč se v meniju kupita (`VEDNO.kaze`); zatemnitev se vidi na steklih v garaži (`winTint` v `js/garage3d.js`), v dirki ne, luč se ne nariše nikjer. Barva avta se izbere kot prej, z barvnim krogom.
  - `dim_gum`: vezan na kitova kolesa; v meniju se kupi (`VEDNO.kaze`), nariše se nič.
- **Serijski deli, ki jih nov nadomesti** (`OLD_STOCK` v `js/garage3d.js`): serijsko krilo, ogledali, žarometa, maska in zadnji luči se skrijejo, ko je na avtu del iz garaže; brez njega so nazaj.
- **Pokrov motorja** se odpre z istim prostorom kot pri STRELI EV in SAMUM 4x4 (`LOFT_HOOD.kaze.open`); črte in nalepke na pokrovu se dvignejo z njim (`open.lay`). Oboje je 2 mm nad karoserijo (`up`).
- **Trikotniki** (en element, največ med 16 možnostmi; Normalni / Visoki, garaža riše Visoki): `hauba` 162 / 308, `maska` 180 / 308, `zmigavci` 88 / 168, `relijske_luci` 220 / 412, `zarometi` 300 / 604, `aero` 296 / 376, `krilo` 220, `prtljaznik` 240 / 248, `zadnje_luci` 244, `auspuh` 288 / 456, `vlecne_kljuke` 174 / 262, `lovilci_blata` 184, `zaluzije` 88 / 112, `streha` 48, `stresna_zajemalka` 96, `antena` 120, `ogledala` 228, `vrata` 166 / 192, `soncni_pas` 168, `crte` 120, `nalepke` 256, `zamasek` 66 / 86.
- **Klici risanja:** +1 (ena mreža z materialom karoserije), z `zadnje_luci` +2 (mreža luči).
