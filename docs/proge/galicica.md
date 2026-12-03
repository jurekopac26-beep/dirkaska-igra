# Galičica, Severna Makedonija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `galicica` (`js/tracks/galicica.js`)

**Na potrditvi**: odsek je izbrala seja P33 (odločitev #1162, 3. 12. 2026: ena nova proga iz Evrope, iz države brez proge); seznam zanimivosti potrdi uporabnik v pull requestu.

Cesta R2332 v narodnem parku Galičica, na grebenu med Ohridskim in Prespanskim jezerom, v pravem merilu, ~4,9 km: od izvira Korita (1343 m) skozi bukov gozd in čez dve serpentini (1377 m, 1483 m) navzgor po travnatih apnenčastih pašnikih do razgledišča Baba pod prelazom (1600 m, najvišja točka). Vzpon +257 m, največji naklon 12,4 %.

- **Dirka**: tekmeci, leteči start kot na vseh odprtih cestah, ena vožnja do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti (za ciljem je ~250 m ceste); največ 60 tekmecev.
- **Kronometer**: dve kontrolni točki, medalje (zlata 2:11, srebrna 2:18, bronasta 2:28, v dežju 2:38 / 2:46 / 2:59; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj po odprti cesti: največ avtomobilov, nekaj kombijev, avtobusov in tovornjakov, motoristi in kolesarji; v obe smeri.
- **Policija**: beg pred policijo (napis ПОЛИЦИЈА), v rezultatih pobega piše »Do prelaza v …«.
- **Imena v HUD** (po vrsti): Izvir Korita, Serpentina 1 · 1.377 m, Serpentina 2 · 1.483 m, Razgledišče Baba. V angleščini prek `js/lang.js`.
- **Zanimivosti do 60 m** (iz OpenStreetMap; d = metri od starta): izvir Korita s pitno vodo (d ≈ 259, 39 m od ceste), izletniški prostor z nadstreškom in igriščem (≈ 385, ~56 m), vzletišče jadralnih padalcev (≈ 4772, 39 m), parkirišče (≈ 4817, ob cesti), razgledišče Baba z informacijsko tablo (≈ 4828, 17 m), gola skala (≈ 4839, 26 m). Stavb in zidov do 60 m ni.

Okolica (skupni graditelj kratkih prog `buildKratke` v `js/world-kratke.js`, slog `KR.galicica`):

- **Pobočje**: spodaj bukov gozd, zgoraj travnati pašniki s svetlimi apnenčastimi skalami (raba tal iz ESA WorldCover 2021 in OpenStreetMap).
- **Ob cesti**: poti, izletniški prostor, informacijska tabla in nekaj gledalcev pri razgledišču; table v makedonščini (cirilica) in angleščini (СТАРТ, ЦЕЛ, ГАЛИЧИЦА, ОХРИД — ПРЕСПА · R2332; Ohrid, Trpejca, Korita, Baba, Prespa, nevarni ovinki, vozi počasi); samo zemljepisna imena in splošne besede.
- **Obzorje**: pravi teren ~12 km naokoli (Copernicus DEM, mreža 300 m) z Ohridskim in Prespanskim jezerom (vodne površine iz OpenStreetMap).
- **Živali**: ovce, konji in krave na pašnikih, panji.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model) in splošnem poznavanju kraja, brez Google Maps, Google Earth ali Street View.
- **Približki**: drevesa in skale so razporejeni po rabi tal in naklonu, ne po resničnih legah; izvir in vzletišče nimata svojih modelov (samo ime v HUD oziroma tabla).

Meni: slika proge (`assets/tracks/galicica.webp`, `galicica-rain.webp`) in video zavoja pri Serpentini 2 (`assets/maps/corner-galicica.webm`, `tools/menu-corners.json`).

Podatke proge pripravita `tools/proga-podatki.py` (nastavitve v `tools/galicica/config.json`) in `tools/kratke/build.py` (`python3 -I tools/kratke/build.py galicica --osm <surovi OSM>`). Vire glej v `README.md` pod »Zasluge«. Test: `node tests/galicica.test.js`.
