# KARAVAN: deli iz garaže

Kategorija: Promet. Skupni dogovor: [`docs/deli.md`](../deli.md); mesta daje skupni graditelj prometnih vozil (`mk()` v `js/cars/promet.js`, zastavica `deli`), vozilo popravi samo svoja.

- **KARAVAN na ravni KOLIBRIJA** (24. 12. 2026, K112): mest 0 → 38; pokrov motorja, pogled v motor, podvozje, notranjost: vseh 38 elementov.
- `krilo`: karavan nima pokrova prtljažnika, zato krilo stoji na robu strehe nad steklom prtljažnih vrat, v delu `trunk` (svoj strešni spojler se umakne; vrstica `deliOwn: ['krilo']`); tretja zavorna luč je serijsko pod ustnico svojega spojlerja; ob vgrajenem krilu se preseli na steklo prtljažnih vrat (sredina na višini 1,21 m), tako da kamera za avtom pod vsakim od 16 kril vidi oba; ob vgrajenih žaluzijah (`zaluzije`) stoji na robovih lamel (odločitev 24. 12., K200, K233).
- `zarometi` / `zadnje_luci`: svoja notranjost luči (leče, smernik, dnevna luč, vzvratna luč, prečki) se umakne vgrajenim; temno ohišje ostane.
- `nalepke`: polje na vratih 8,6 cm bolj spredaj, da plameni (9) ostanejo v zalogi enega vozila.
- `akumulator` (desno v motornem prostoru) in `filter_zraka` (boben levo) na mestih svojih kosov; svoja kosa se umakneta.
- `antena`: plavut 20 cm pred robom strehe (prosto ob krilu), palica 30 cm iz sredine; svoja plavut se umakne.
- `zamasek`: na zadnjem desnem boku; svoja narisana loputa se umakne. `zmigavci` / `ogledala`: svoji smerniki na ogledalih se umaknejo.
- `relijske_luci`: noge luči na ravnem nosu (`nose`, `pod`); `aero`: razširitve tesno ob loku (`archIn` 0); `vlecne_kljuke`: zadnja nad ustnico (`behindLamps`, `behindLip`).
- **Kar ni mogoče**: Nič: vsi deli so na karavanu z dizelskim motorjem mogoči (turbo ga ima že serijsko).

- **Serijsko vozilo** je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js --check`); fizika vožnje, imena in vrednosti so nespremenjeni. Šipe so ločena naloga.
