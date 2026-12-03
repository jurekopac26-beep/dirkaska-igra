# Galičica, Severna Makedonija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `galicica` (`js/tracks/galicica.js`)

**Na potrditvi**: odsek je izbrala seja P33 (odločitev #1162, 3. 12. 2026: ena nova proga iz Evrope, iz države brez proge); seznam zanimivosti potrdi uporabnik v pull requestu.

Cesta R2332 v narodnem parku Galičica, na grebenu med Ohridskim in Prespanskim jezerom, v pravem merilu, ~6,6 km (dolžina nove proge 5–10 km po zahtevi uporabnika 3. 12. 2026): od bukovega gozda nizko na ohridskem pobočju (1245 m) skozi prvo serpentino (1260 m) mimo izvira Korita, čez drugo in tretjo serpentino (1377 m, 1483 m) navzgor po travnatih apnenčastih pašnikih do razgledišča Baba pod prelazom (1600 m, najvišja točka). Vzpon +355 m, največji naklon 12,6 %.

- **Dirka**: tekmeci, leteči start kot na vseh odprtih cestah, ena vožnja do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti (za ciljem je ~250 m ceste); največ 60 tekmecev.
- **Kronometer**: dve kontrolni točki, medalje (zlata 2:54, srebrna 3:03, bronasta 3:17, v dežju 3:29 / 3:40 / 3:56; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj po odprti cesti: največ avtomobilov, nekaj kombijev, avtobusov in tovornjakov, motoristi in kolesarji; v obe smeri.
- **Policija**: beg pred policijo (napis ПОЛИЦИЈА), v rezultatih pobega piše »Do prelaza v …«.
- **Imena v HUD** (po vrsti): Serpentina 1 · 1.260 m, Izvir Korita, Serpentina 2 · 1.377 m, Serpentina 3 · 1.483 m, Razgledišče Baba. V angleščini prek `js/lang.js`.
- **Zanimivosti do 60 m** (iz OpenStreetMap; d = metri od starta): izvir Korita s pitno vodo (d ≈ 1947, 39 m od ceste), izletniški prostor z nadstreškom in igriščem (≈ 2073, ~56 m), vzletišče jadralnih padalcev (≈ 6463, 39 m), parkirišče (≈ 6507, ob cesti), razgledišče Baba z informacijsko tablo (≈ 6519, 17 m), gola skala (≈ 6529, 26 m). Na spodnjem odseku (d 0–1900) samo bukov gozd in gozdne poti. Stavb in zidov do 60 m ni.

Okolica (skupni graditelj kratkih prog `buildKratke` v `js/world-kratke.js`, slog `KR.galicica`):

- **Pobočje**: spodaj bukov gozd, zgoraj travnati pašniki s svetlimi apnenčastimi skalami (raba tal iz ESA WorldCover 2021 in OpenStreetMap).
- **Ob cesti**: poti, izletniški prostor, informacijska tabla in nekaj gledalcev pri razgledišču; table v makedonščini (cirilica) in angleščini (СТАРТ, ЦЕЛ, ГАЛИЧИЦА, ОХРИД — ПРЕСПА · R2332; Ohrid, Trpejca, Korita, Baba, Prespa, nevarni ovinki, vozi počasi); samo zemljepisna imena in splošne besede.
- **Obzorje**: pravi teren ~12 km naokoli (Copernicus DEM, mreža 300 m) z Ohridskim in Prespanskim jezerom (vodne površine iz OpenStreetMap).
- **Živali**: ovce, konji in krave na pašnikih, panji.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model) in splošnem poznavanju kraja, brez Google Maps, Google Earth ali Street View.
- **Približki**: drevesa in skale so razporejeni po rabi tal in naklonu, ne po resničnih legah; izvir in vzletišče nimata svojih modelov (samo ime v HUD oziroma tabla).

Meni: slika proge (`assets/tracks/galicica.webp`, `galicica-rain.webp`) in video zavoja pri Serpentini 3 (`assets/maps/corner-galicica.webm`, `tools/menu-corners.json`).

Podatke proge pripravita `tools/proga-podatki.py` (nastavitve v `tools/galicica/config.json`) in `tools/kratke/build.py` (`python3 -I tools/kratke/build.py galicica --osm <surovi OSM>`). Vire glej v `README.md` pod »Zasluge«. Test: `node tests/galicica.test.js`.
