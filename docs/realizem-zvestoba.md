# Zvestoba prog resničnosti (OSM, pas 60 m)

Odločitev Mateja 4. 12. 2026 (»realizem-zvestoba: orodje-test«). Orodje `tools/zvestoba.mjs` za vsako nezamrznjeno progo s pravo lego primerja
predmete in robove v igri z OpenStreetMap v pasu 60 m na vsako stran ceste in izračuna oceno 0–100. Test `tests/zvestoba.test.js` ni nikoli
rdeč zaradi ocene: pod pragom 50 ali brez ocene samo opozori (`WARN`). Koda prog se zaradi tega ne spreminja; ocena pokaže, kje manjka.

## Viri
- **OpenStreetMap** prek `api.openstreetmap.org/api/0.6/map?bbox=…` (ploščice 0,01°, večje razdeli na štiri) in `/relation/<id>/full`
  za večdelne gozdove in vode. © sodelavci OpenStreetMap, licenca ODbL (`README.md`, »Zasluge«). Podatki OSM niso v gitu (predpomnilnik v
  začasni mapi, `--osm <mapa>`).
- **Lega proge** iz repozitorija: `js/geo.js` (lat0, lon0, zasuk), sicer `tools/<id>/<id>.json`, `tools/<id>/config.json` (prva točka poti)
  ali koordinate v komentarju proge (`izhodišče` uvoza iz OSM; štart balea, killar, hakone iz `tools/proga/proge.json` in `tools/menu-globe.mjs`). Nato poravnava osi na ceste OSM (premik in zasuk do 1° pri `js/geo.js`, do 3° drugje); premik je v tabeli.
- Brez Overpassa, Wikipedije, državnih višinskih modelov, Sentinel-2 in Commons (niso dosegljivi; seznam na #1160).

## Metoda
- Os proge razdeljena na odseke po 10 m; ob vsakem trije pasovi po 20 m levo in desno (do 60 m) = celice.
- Za vsako vrsto je množica celic, kjer je stvar v igri (G), in množica, kjer je v OSM (O). S strpnostjo ene sosednje celice (isti bok ceste):
  natančnost = |G∩O'|/|G|, priklic = |O∩G'|/|O|, ocena = F1 × 100. Če sta obe prazni, vrsta nima podatka (n/a).
- **Ceste**: povprečje ujemanja osi (delež točk osi do 5 m od ceste OSM po poravnavi) in F1 stranskih cest (`sideRoads`, `stranske`, `roads`,
  `ways`, `junctions`; samo dlje kot polovica ceste + 8 m od osi).
- **Stavbe**: `bld` (oglišča in središče) proti `building=*`.
- **Gozd**: razredi `lc`, ki so po legendi v komentarju proge drevje (brez ruševja in grmovja), in `trees` proti `landuse=forest`, `natural=wood`.
  Proga brez legende lc in brez `trees` ima gozd n/a.
- **Voda**: `lakes`, `river`, `streams`, `creeks`, `brook`, `riverBeds` proti `natural=water`, `waterway=*`, `natural=coastline`.
- **Ograje**: `walls`, `fences`, `fence` proti `barrier=fence|wall|guard_rail|retaining_wall|city_wall|jersey_barrier|hedge|handrail`.
- **Skupaj** = povprečje vrst s podatkom. ⚠ = pod pragom 50.

## Omejitve
- Morje (`sea`) je v igri samo zastavica brez oblike, zato obala šteje le na strani OSM.
- Kar postavi koda sveta (`js/world-*.js`: hiše, ograje, varnostne ograje) mimo def proge, ni šteto; tak primer ima nižjo oceno, kot si jo zasluži.
- OSM ni popoln (stavbe in ograje na podeželju pogosto manjkajo); nizek priklic ali natančnost je lahko tudi napaka OSM.
- **Lega negotova**: če se os ceste po poravnavi z OSM ujema manj kot polovično (sidro iz glave proge ali `config.json` ni na začetku proge, druga projekcija), ocena meri napako sidra, ne proge; take vrstice so označene.
- Pomanjšane in izmišljene proge (`js/geo.js`, kind ni `real`; `pikesg` je makadamska kopija `pikes`) nimajo ocene.

## Tabela
Osveži: `node tools/zvestoba.mjs --zapisi` (vse) ali `node tools/zvestoba.mjs <id> --zapisi`. Podrobnosti (natančnost, priklic, število celic) v
`docs/realizem-zvestoba.json`.

<!-- TABELA -->
| Proga | Skupaj | Ceste | Stavbe | Gozd | Voda | Ograje | Poravnava | Lega, opombe |
|---|---|---|---|---|---|---|---|---|
| aguascalientes | **17** ⚠ | 50 | n/a | 0 | n/a | 0 | 0 m, 0° | tools/aguascalientes/aguascalientes.json |
| balea | **86** | 62 | 97 | n/a | 100 | n/a | 0 m, 0° | tools/proga/proge.json (start_opomba) |
| batangas | **13** ⚠ | 50 | 0 | 0 | n/a | 0 | 0 m, 0° | tools/batangas/batangas.json |
| bathurst | **33** ⚠ | 50 | 0 | n/a | 0 | 82 | 4 m, 0° | komentar proge |
| bikernieki | **26** ⚠ | 54 | 0 | 71 | 0 | 7 | 0 m, 0° | tools/bikernieki/bikernieki.json |
| buriram | **4** ⚠ | 20 | 0 | 0 | 0 | 0 | 54 m, 0.25° | tools/buriram/buriram.json; **lega negotova** (os po poravnavi 0.29): ocena je lahko napaka sidra, ne proge |
| canaries | **89** | 75 | 96 | n/a | 96 | n/a | 0 m, 0° | tools/canaries/canaries.json |
| caracoles | **40** ⚠ | 86 | 74 | n/a | 0 | 0 | 0 m, 0° | js/geo.js |
| chamarel | **75** | 50 | 100 | n/a | n/a | n/a | 0 m, 0° | tools/chamarel/chamarel.json |
| chapman | **37** ⚠ | 87 | 93 | 3 | 0 | 0 | 1 m, 0° | js/geo.js; morje brez oblike |
| cusco | **9** ⚠ | 18 | 9 | n/a | n/a | 0 | 256 m, -2° | tools/cusco/config.json; **lega negotova** (os po poravnavi 0.35): ocena je lahko napaka sidra, ne proge |
| eljem | **18** ⚠ | 53 | 0 | n/a | n/a | 0 | 0 m, 0° | tools/eljem/eljem.json |
| ella | **27** ⚠ | 17 | 44 | 45 | 3 | n/a | 87 m, -2° | tools/ella/ella.json; **lega negotova** (os po poravnavi 0.14): ocena je lahko napaka sidra, ne proge |
| envalira | **25** ⚠ | 50 | 0 | n/a | n/a | n/a | 0 m, 0° | tools/envalira/envalira.json |
| furka | **87** | 63 | 100 | n/a | 97 | n/a | 0 m, 0° | tools/furka/config.json |
| ghoufi | **50** | 100 | n/a | n/a | 0 | n/a | 0 m, 0° | js/tracks/ghoufi.js (izhodišče) |
| gudauri | **54** | 70 | 98 | 0 | 100 | 0 | 0 m, 0° | tools/gudauri/config.json |
| hakone | **17** ⚠ | 69 | 0 | n/a | 0 | 0 | 0 m, 0° | tools/menu-globe.mjs (PLACES) |
| harju | **27** ⚠ | 40 | 0 | n/a | n/a | 40 | 4 m, 0.25° | js/geo.js |
| hiva | **27** ⚠ | 79 | 0 | n/a | 0 | 28 | 38 m, 0° | tools/hiva/hiva.json |
| isalo | **71** | 71 | n/a | n/a | n/a | n/a | 0 m, 0° | tools/isalo/isalo.json |
| isuna | **73** | 93 | 100 | n/a | 100 | 0 | 0 m, 0° | js/tracks/isuna.js (izhodišče) |
| izoard | **63** | 48 | 81 | 90 | 98 | 0 | 62 m, 0° | tools/izoard/config.json |
| kagerod | **22** ⚠ | 50 | 0 | 47 | 0 | 11 | 0 m, 0° | tools/kagerod/kagerod.json |
| kanaba | **82** | 70 | 93 | n/a | n/a | n/a | 0 m, 0° | tools/kanaba/kanaba.json |
| katu | **55** | 77 | 100 | 42 | n/a | 0 | 1 m, 0° | js/geo.js |
| kildare | **17** ⚠ | 67 | 0 | 0 | n/a | 0 | 0 m, 0° | tools/kildare/kildare.json |
| killar | **25** ⚠ | 28 | 0 | 0 | 99 | 0 | 44 m, 0.25° | tools/menu-globe.mjs (PLACES) |
| koli | **53** | 72 | 88 | n/a | n/a | 0 | 138 m, 0° | tools/koli/config.json |
| koror | **9** ⚠ | 12 | 13 | n/a | 2 | n/a | 4 m, 0° | tools/koror/koror.json; morje brez oblike; **lega negotova** (os po poravnavi 0.24): ocena je lahko napaka sidra, ne proge |
| kotor | **86** | 47 | 100 | 96 | 100 | n/a | 107 m, -0.25° | tools/kotor/config.json |
| krasnahorka | **42** ⚠ | 80 | 89 | 0 | n/a | 0 | 0 m, 0° | js/tracks/krasnahorka.js (izhodišče) |
| livorno | **13** ⚠ | 50 | 0 | n/a | 0 | 0 | 0 m, 0° | tools/livorno/livorno.json |
| llogara | **67** | 72 | 100 | 96 | n/a | 0 | 0 m, 0° | tools/llogara/config.json |
| lombok | **4** ⚠ | 21 | 0 | 0 | 0 | 0 | 87 m, 0.75° | tools/lombok/lombok.json; **lega negotova** (os po poravnavi 0.41): ocena je lahko napaka sidra, ne proge |
| luanda | **13** ⚠ | 52 | 0 | n/a | 0 | 0 | 0 m, 0° | tools/luanda/luanda.json; morje brez oblike |
| lusail | **19** ⚠ | 50 | 0 | n/a | n/a | 6 | 0 m, 0° | tools/lusail/lusail.json |
| mapileng | **17** ⚠ | 17 | n/a | n/a | n/a | n/a | 84 m, 0° | tools/mapileng/mapileng.json; **lega negotova** (os po poravnavi 0.19): ocena je lahko napaka sidra, ne proge |
| medeu | **62** | 44 | 95 | 89 | 80 | 0 | 67 m, 0° | tools/medeu/config.json |
| mombasa | **21** ⚠ | 85 | 0 | n/a | 0 | 0 | 0 m, 0° | tools/mombasa/mombasa.json; morje brez oblike |
| montreal | **25** ⚠ | 52 | 0 | n/a | 0 | 46 | 0 m, 0° | js/geo.js |
| ngorongoro | **10** ⚠ | 20 | 0 | n/a | 21 | 0 | 104 m, -3° | tools/ngorongoro/ngorongoro.json; **lega negotova** (os po poravnavi 0.18): ocena je lahko napaka sidra, ne proge |
| nring | **32** ⚠ | 30 | 68 | 61 | 0 | 0 | 18 m, -0.25° | js/geo.js |
| pembrey | **18** ⚠ | 50 | 0 | 16 | n/a | 7 | 0 m, 0° | tools/pembrey/pembrey.json |
| pikes | pomanjšana proga (merilo ni 1:1) | | | | | | | |
| pikesg | pomanjšana proga (merilo ni 1:1) | | | | | | | |
| portobelo | **22** ⚠ | 88 | 0 | n/a | 0 | 0 | 0 m, 0° | tools/portobelo/portobelo.json; morje brez oblike |
| portomoniz | **52** | 59 | 100 | 47 | 56 | 0 | 46 m, 0° | tools/portomoniz/config.json; morje brez oblike |
| quezaltepeque | **4** ⚠ | 17 | 0 | 0 | n/a | 0 | 50 m, -1° | tools/quezaltepeque/quezaltepeque.json; **lega negotova** (os po poravnavi 0.34): ocena je lahko napaka sidra, ne proge |
| rastro | **46** ⚠ | 58 | 74 | 98 | 0 | 0 | 3 m, 0° | js/geo.js |
| rbring | **13** ⚠ | 57 | 0 | 9 | 0 | 0 | 0 m, 0° | js/geo.js |
| riohondo | **3** ⚠ | 9 | n/a | 0 | n/a | 0 | 56 m, -1.5° | tools/riohondo/riohondo.json; **lega negotova** (os po poravnavi 0.18): ocena je lahko napaka sidra, ne proge |
| sacalobra | **55** | 50 | 86 | 46 | 95 | 0 | 3 m, 0° | tools/sacalobra/config.json |
| sakhir | **8** ⚠ | 33 | 0 | n/a | 0 | 0 | 76 m, 0.5° | tools/sakhir/sakhir.json; **lega negotova** (os po poravnavi 0.46): ocena je lahko napaka sidra, ne proge |
| santoantao | **3** ⚠ | 6 | n/a | 0 | n/a | n/a | 116 m, -3° | tools/santoantao/santoantao.json; **lega negotova** (os po poravnavi 0.12): ocena je lahko napaka sidra, ne proge |
| savusavu | **83** | 50 | 100 | n/a | 100 | n/a | 0 m, 0° | tools/savusavu/savusavu.json |
| seoul | **24** ⚠ | 71 | 0 | n/a | n/a | 0 | 0 m, 0° | tools/seoul/seoul.json |
| sepang | **18** ⚠ | 55 | 0 | 0 | n/a | 15 | 0 m, 0° | tools/sepang/sepang.json |
| silkeborg | **25** ⚠ | 54 | 0 | 38 | n/a | 8 | 0 m, 0° | tools/silkeborg/silkeborg.json |
| sosnova | **15** ⚠ | 50 | 0 | 6 | 0 | 21 | 0 m, 0° | tools/sosnova/sosnova.json |
| spa | **38** ⚠ | 55 | 77 | 50 | 0 | 6 | 35 m, -0.75° | js/geo.js |
| tapini | **100** | 100 | n/a | n/a | n/a | n/a | 0 m, 0° | js/tracks/tapini.js (izhodišče) |
| tatev | **2** ⚠ | 9 | 0 | 1 | 0 | 0 | 97 m, -0.5° | tools/tatev/tatev.json; **lega negotova** (os po poravnavi 0.18): ocena je lahko napaka sidra, ne proge |
| tianmen | **74** | 97 | 100 | 97 | 0 | n/a | 2 m, -0.25° | js/geo.js |
| trebevic | **49** ⚠ | 48 | 100 | n/a | n/a | 0 | 2 m, 0° | tools/trebevic/trebevic.json |
| tuzla | **13** ⚠ | 50 | 0 | 0 | n/a | 0 | 0 m, 0° | tools/tuzla/tuzla.json |
| ujarras | **80** | 80 | n/a | n/a | n/a | n/a | 0 m, 0° | js/tracks/ujarras.js (izhodišče) |
| vaoala | **50** | 50 | 99 | n/a | n/a | 0 | 0 m, 0° | tools/vaoala/vaoala.json |
| zandvoort | **11** ⚠ | 50 | 0 | 0 | 0 | 6 | 0 m, 0° | tools/zandvoort/zandvoort.json |
<!-- /TABELA -->
