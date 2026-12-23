# Ngorongoro, Tanzanija: dan dirke

Kratka raziskava za okrasje ob progi na dan dirke (`js/world-ngorongoro-dan.js`, zastavica `DAN`, odločitev `dd-ngorongoro` v `docs/vprasanja.md`).
Proga: [ngorongoro.md](ngorongoro.md).

## Ali obstajajo javni posnetki dirke ali zapore na tej cesti?
- **Ne.** Na cesti ob robu kraterja in na enosmernem spustu (Seneto) nismo našli nobene dirke, hitrostne preizkušnje ali javnih slik zapore za dirko.
- Najdemo samo javna obvestila uprave zavarovanega območja o **zapori ceste v krater zaradi vzdrževanja** in javna pravila območja (omejitev hitrosti, vozila ostanejo na cestah, vstop skozi zapornico s čuvaji). Dirka na tej cesti v resnici ni dovoljena; igra prikazuje izmišljen dan, ko je cesta zaprta.

## Kako bi dan dirke izgledal v Tanzaniji (po virih)
- Reliji v Tanzaniji in vzhodni Afriki tečejo po makadamu in ozkih gorskih cestah; nacionalni avtomobilski klub že leta uri **redarje in uradne osebe** ter piše varnostne načrte; v Dar es Salaamu je bila regionalna delavnica o varnosti relijev (FIA).
- Smernice FIA: gledalci na varni razdalji od roba, **zunanja stran ovinkov in izletne cone so prepovedane** (»No-Go«), prostori za gledalce označeni s trakom (rdeče-bel = prepovedano) ali mrežo; redarji v oranžnih jopičih na vidnih mestih; reševalno vozilo na startu, varnostna vozila pred tekmovalci.
- V zavarovanem območju: **čuvaji** (olivna uniforma) ob zapornici in na nevarnih mestih; namesto ograj **beljeni kamni** in sodi (tako so označene ceste po vzhodni Afriki); spremstvo s safari vozili; ob startu in cilju preprosti šotori, mize, prenosna stranišča, cisterna z vodo.
- **Malo gledalcev**: samo tam, kjer je notranja stran ovinka ravna in dovolj široka; nikoli na zunanji strani ali na robu kraterja.

## Kaj postavimo (možnosti)
Izbrano: **C** (Matej, 9. 12. 2026, #1627); v igri privzeto, `?dan=A|B|0` za primerjavo.

| | A skromno | B srednje | C polno (izbrano) |
|---|---|---|---|
| Redarji | start, lasnica, vsakih 420 m | + šotori na kontrolah, vsakih 300 m | + drugi redar, vsakih 220 m |
| Čuvaji | 1 ob zapornici | + 1 na lasnici | + 1 ob zapornici |
| Lasnica | beljeni kamni + sodi zunaj | + trak znotraj, gosteje sodi | + 8 gledalcev nad uvozom, oder za kamero |
| Start, cilj | stožci, safari vozilo, reševalno vozilo | + šotor, miza, trak | + stranišči, cisterna, drugi šotor |
| Vozila | 3 | 3 | 8 |

Vse je statično v kosih okolja (brez novih klicev risanja), za črto ograje, brez trkov; fizika vožnje nespremenjena.

## Viri (samo dejstva, brez slik)
- © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/): potek ceste, zapornica, lasnica (že v `js/tracks/ngorongoro.js`).
- Višine: Copernicus DEM GLO-30, kot pri progi (`docs/proge/ngorongoro.md`, README »Zasluge«).
- FIA, smernice za varnost na relijih 2026 (javni dokument, citirano dejstvo): [PDF](https://www.fia.com/sites/default/files/rally_safety_guidelines_2026_en_web_0.pdf).
- FIA, varnostni bilten o gledalcih (prepovedane cone, trak, mreža): [PDF](https://www.autourheilu.fi/site/assets/files/49408/fia_safety_bulletin_25.pdf).
- FIA, novica o regionalni delavnici o varnosti v Tanzaniji: [povezava](https://www.fia.com/news/fia-strengthens-rally-safety-across-africa-expert-led-workshop-tanzania).
- Uprava zavarovanega območja, pravila za obiskovalce: [povezava](https://www.ngorongorocrater.org/regulations.html).

Slike: `docs/slike/ngorongoro-dan-dirke/<A|B|C>-<m>.webp` (kamera za avtom, `tools/shot.mjs`).
