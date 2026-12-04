# Zvestoba prog resničnosti (OSM, pas 60 m)

Odločitev Mateja 4. 12. 2026 (»realizem-zvestoba: orodje-test«). Orodje `tools/zvestoba.mjs` za vsako nezamrznjeno progo s pravo lego primerja
predmete in robove v igri z OpenStreetMap v pasu 60 m na vsako stran ceste in izračuna oceno 0–100. Test `tests/zvestoba.test.js` ni nikoli
rdeč zaradi ocene: pod pragom 50 ali brez ocene samo opozori (`WARN`). Koda prog se zaradi tega ne spreminja; ocena pokaže, kje manjka.

## Viri
- **OpenStreetMap** prek `api.openstreetmap.org/api/0.6/map?bbox=…` (ploščice 0,01°, večje razdeli na štiri) in `/relation/<id>/full`
  za večdelne gozdove in vode. © sodelavci OpenStreetMap, licenca ODbL (`README.md`, »Zasluge«). Podatki OSM niso v gitu (predpomnilnik v
  začasni mapi, `--osm <mapa>`).
- **Lega proge** iz repozitorija: `js/geo.js` (lat0, lon0, zasuk), sicer `tools/<id>/<id>.json`, `tools/<id>/config.json` (prva točka poti)
  ali koordinate štarta v komentarju proge. Nato poravnava osi na ceste OSM (premik in zasuk do 1° pri `js/geo.js`, do 3° drugje); premik je v tabeli.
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
- Pomanjšane in izmišljene proge (`js/geo.js`, kind ni `real`) nimajo ocene.

## Tabela
Osveži: `node tools/zvestoba.mjs --zapisi` (vse) ali `node tools/zvestoba.mjs <id> --zapisi`. Podrobnosti (natančnost, priklic, število celic) v
`docs/realizem-zvestoba.json`.

<!-- TABELA -->
<!-- /TABELA -->
