# FORMULA ORKAN: deli iz garaže

Skupni dogovor in elementi: [`docs/deli.md`](../deli.md), razdelek »Stare karoserije (K110)«. FORMULA ORKAN nima kita (`formulaGeometry` v `js/render.js`); nosilci so v `js/deli/stara.js`, dele rišeta garaža (`Render.oldDeli`) in dirka (`oldLupinaFit`, B799). Serijski avto brez delov je v garaži in v dirki tak kot prej. Sliki: `docs/slike/garaza/k110/formula-pred.webp`, `formula-po.webp`.

- **Nosilci (17 od 38):** `antena` (na nosu pred kokpitom), `crte` (vrh školjke pred kokpitom, boki stranskih zabojev), `nalepke` (stranska zaboja, vrh školjke), `filter_zraka`, `akumulator`, `turbo`, `cip`, `vzmeti`, `amortizerji`, `stabilizatorji`, `zavore`, `platisca`, `gume`, `matice`, `celjusti`, `aero`, `krilo`. Pod karoserijo je samo `turbo`; `filter_zraka` (v ohišju za voznikovo glavo, pokrov snet) in `cip` (odprta loputa desnega bočnega zaboja) sta od zunaj vidna (B799).
- **Vidni na karoseriji (B775):** `vzmeti` in `amortizerji` (vzmetni nosilci ob vseh štirih kolesih), `stabilizatorji` (drog spredaj in zadaj), `akumulator` (v odprti servisni loputi na nosu, pred voznikovimi nogami), `zavore` (diski s čeljustmi na vseh štirih kolesih: disk se vrti s kolesom, čeljust miruje; `Render.oldBrakeFit`). Serijski avto teh mrež nima; SERIJSKO jih odstrani.
- **Kolesa, aero in krilo (B799):** `platisca` (štiri nova kolesa na mestu in v velikosti serijskih), `gume` (nov plašč čez serijsko gumo, z novimi platišči na njih), `matice`, `celjusti` (mirujejo, ko se kolo vrti); `aero` leži na serijskem sprednjem krilu, ob dnu in na difuzorju; `krilo` stopi na mesto serijskega zadnjega (`Render.oldWingOff`), SERIJSKO ga vrne. Mesta so samo za videz (`videz: true`): lestvica čas zavrne kot prej.
- **V dirki (B799):** isti deli so tudi na avtu v dirki (kolesa, aero, krilo, nalepke in odprto vzmetenje); z izgubljenim delom karoserije gredo z avta, po popravilu se vrnejo. V dirki se ne narišejo: `cip`, `akumulator` (loputi sta na cesti zaprti), `filter_zraka` (pokrov ohišja je nameščen) in `turbo`.
- **Brez nosilca, ker dirkalnik z odprtimi kolesi tega nima:**
  - `hauba`, `ogledala`: nos, pokrov motorja s plavutjo in ogledali na nosilcih so serijski deli.
  - `streha`, `stresna_zajemalka`, `zaluzije`, `soncni_pas`, `zatemnitev`, `vrata`, `prtljaznik`: odprt kokpit, brez strehe, stekel, vrat in prtljažnika.
  - `maska`, `zarometi`, `zmigavci`, `relijske_luci`, `zadnje_luci`: brez maske in cestnih luči; zadaj ena sama serijska deževna luč.
  - `auspuh`: en sam izpuh v sredini pod zadnjim krilom je del menjalnika, drugih postavitev ni.
  - `vlecne_kljuke`: dirkalnik dvigajo za lok nad voznikom, vlečnih ušes nima.
  - `lovilci_blata`: odprta kolesa; `zamasek`: odprtina za gorivo je pod pokrovom, na karoseriji je ni.
  - `dim_gum`: vezan na kitova kolesa.
  - `barva`, `luc_pod_avtom`: samo prek kitovega materiala in svetlobe.
- **Namesto tega:** videz se spreminja s `crte`, `nalepke` in `antena`; učinki skritih delov veljajo kot pri drugih avtih.
- **Trikotniki** (največ med 16 možnostmi, Normalni in Visoki enako): `antena` 120, `crte` 178, `nalepke` 166, `akumulator` 48, `vzmeti` 712, `amortizerji` 504, `stabilizatorji` 248, `platisca` 1920, `gume` 1344, `matice` 208, `celjusti` 168 (vsa štiri kolesa), `aero` do 286, `krilo` do 212.
- **Klici risanja:** +1 (ena mreža z materialom karoserije). V dirki z vsemi deli hkrati 26 mrež namesto 18 in 6527 trikotnikov namesto 1991.
