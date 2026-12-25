# Rio do Rastro, Brazilija — raziskava za dodelavo (`rastro`)

[← Opis proge](rastro.md) · dodelava po merilu Pikes Peak (`docs/dodelava-prog.md`, vrstica `rastro`; odločitve O-28-6, O-28-7, O-28-17, O-28-37)

## Kraj (iz virov)

- **Lega**: cesta SC-390, zvezna država Santa Catarina; od Lauro Müllerja v dolini po steni Serra Geral na planoto Bom Jardim da Serra. Proga je zgornjih 4,2 km, od ~1.097 m do razgledišča (Mirante) na robu planote, ~1.421 m (Copernicus DEM GLO-30; javni opisi (Wikipedija) navajajo za razgledišče do ~1.460 m, razlika je v točki merjenja).
- **Kamnina**: bazalt Serra Geral zgoraj, peščenjak spodaj (že v igri, `js/world-rastro.js`).
- **Rastje po pasovih**:
  - *Pobočje pod pečino*: atlantski deževni gozd (Mata Atlântica), sklenjen.
  - *Planota*: naravna travišča (campos de altitude) z araukarijami, posamezno in v gajih. Mestoma so ob razgledišču zaplate gozda (mozaik).
  - *Podnebje*: pozimi pogoste slane, od maja do avgusta.
- **Zavarovano**: del okolice spada pod narodni park São Joaquim (samo zemljepisno ime).

## Vrzel »pri 3,9 km je trava« (`docs/realizem.md`, vrstica 70)

Meritev v igri 28. 11. 2026 (sonda v brskalniku, `def.lc` dekodiran kot v `js/world-vrsic.js`). Za vsakih 100 m: celice rabe tal 16 m s središčem do 60 m od ceste (trava / gozd / pozidano) in drevesa, višja od 7 m, v istem krogu:

| m po startu | višina | trava / gozd / pozidano (celice) | drevesa > 7 m |
|---|---|---|---|
| 2.600 | ~1.330 m | 16 / 26 / 1 | 43 |
| 2.900 | ~1.363 m | 0 / 43 / 0 | 178 |
| 3.100 | ~1.389 m | 31 / 1 / 11 | 19 |
| 3.400 | ~1.409 m | 24 / 15 / 6 | 123 |
| 3.600 | ~1.415 m | 46 / 1 / 0 | 21 |
| 3.900 | ~1.415 m | 35 / 8 / 1 | 50 |
| 4.100 | ~1.415 m | 37 / 6 / 2 | 7 |
| 4.200 | ~1.421 m | 21 / 0 / 22 | 18 |

- Na pobočju (do ~2.950 m) je raba tal ob cesti pretežno gozd in v igri stoji gost gozd (pri 2.900 m 178 visokih dreves).
- Na planoti (od ~3.050 m) ESA WorldCover 2021 ob cesti kaže 0–35 % gozda, povprečno ~10 % (3.100–4.200 m). Igra tam riše travo z araukarijami in gaji, kar se ujema s tem virom in z javnimi opisi (travišča z araukarijami).
- Trditve »v resnici je ob cesti več kot pol gozda« iz virov, ki so mi bili dosegljivi, **ne morem potrditi**:
  - WorldCover je proti.
  - Opisi omenjajo mozaik, ne sklenjenega gozda.
  - OpenStreetMap (`natural=wood`, `landuse=forest` ob SC-390 med Alto da Serra in razglediščem) ni bil dosegljiv: Overpass je vračal 503, `openstreetmap.org` je iz okolja seje zaprt.
- Po pravilu »vse kot v resnici, samo po virih« gozda na planoti nisem dodajal. Najprej je treba z OSM (ali z izvirnim WorldCover v 10 m) potrditi ali ovreči, kaj raste ob cesti od 3,0 do 4,2 km.
- Mogoč vzrok razhajanja: igra uporablja WorldCover, prevzorčen na 16 m. Ozki pasovi dreves tik ob cesti (ena do dve krošnji) se pri tem lahko izgubijo. To je treba preveriti na izvirnih 10 m (`esa-worldcover.s3.eu-central-1.amazonaws.com`, ploščica S30W051, je dosegljiva; v okolju manjka knjižnica za branje GeoTIFF).

## Dodelava 28. 11. 2026 (prevzem: biketraveler, O-28-45)

Po vzoru Pikes Peak, samo podatki proge (`js/tracks/rastro.js`, `js/lang.js`); gozd, tla, stavbe, luč in zvok nespremenjeni.

- **Zanimivosti do 60 m** (OpenStreetMap prek Overture Maps 2026-10-21, ODbL): potok Rio do Rastro prečka cesto pri 912 m (novo ime pod uro), most čez potok 1.543–1.551 m (pred 9. ovinkom), razgledišče brez imena 11 m od ceste pri 1.191 m (8. ovinek), Monumento aos tropeiros 5 m od ceste pri 2.155 m (ob slapu), Mirante do Poste 55 13 m od ceste pri 2.567 m (16. ovinek). Lokali, agencije in parki iz istega vira niso uporabljeni (pravna varnost).
- **Komentator**: stavki za vseh 15 ovinkov (3–17) in za nova mesta; smeri (levo/desno) in serpentine po `curves`.
- **Števec ovinkov** (kronometer): `turns: 17`, `turnNos` vrne prave številke iz `curves` (1 in 2 sta pod startom).
- **Prelet proge** (`fly`): START, Rio do Rastro, Lestev serpentin (8. ovinek), Cascata Rio do Rastro, Alto da Serra, CILJ.
- **Višine** ostanejo po Copernicus DEM GLO-30 (`curves`, `RASTRO_H`).
- **Gozd na planoti** (odprto vprašanje zgoraj): OSM rabe tal v pasu 30 m ob cesti od 3,0 do 4,2 km: 81 % travišče (`grassland`), 6 % grmovje, 2 % gozd; na pobočju (0–2,95 km) 73–79 % gozd. To potrjuje WorldCover in sedanjo igro: na planoti gozda ni treba dodajati (za Fable, grafika ostane nespremenjena).

## Dodelava 8. 12. 2026 (croatiadata, Matej 7502425697)

- **Gozd na planoti, izvirni WorldCover 10 m** (merjeno 8. 12. 2026 s `tools/proga/lib.py`, `worldcover`): ob središčnici na vsakih 10 m točke 6–30 m levo in desno od ceste.

| m po startu | drevje | trava | grmovje |
|---|---|---|---|
| 0–1.000 (pobočje) | 95 % | 1 % | 0 % |
| 1.000–2.000 | 81 % | 11 % | 0 % |
| 2.000–2.950 | 51 % | 43 % | 0 % |
| 3.050–3.400 (planota) | 10 % | 72 % | 0 % |
| 3.400–3.800 | 4 % | 89 % | 0 % |
| 3.800–4.204 | 14 % | 75 % | 0 % |

- Trditev »pri 3,9 km je v resnici ob cesti več kot pol gozda« je s tem **ovržena** tudi na izvirnih 10 m (ne le na 16 m v igri) in se ujema z OSM (2 % gozda, zgoraj). Igra (travišče z araukarijami in gaji) je pravilna, sveta ne spreminjam.
- Karta višine krošenj (1 m, `canopy`) je tu povsod vrnila 0, tudi v sklenjenem deževnem gozdu, zato je ne uporabljam.
- Overpass (OSM) iz okolja seje še vedno ni dosegljiv (prekinjena povezava, zrcala zaprta). OSM raba tal v razdelku 28. 11. (2 % gozda) je iz zbirke Overture Maps 2026-10-21 (izpis OSM), ne iz Overpass; neposredno v OSM ni preverjena, ujema pa se z WorldCover.
- **Lasten zvok** (`js/sfx.js`, odmev): motor odmeva od bazaltne stene Serra Geral na serpentinah do 17. ovinka (~1.344 m), na odprti planoti ne (kot pri Los Caracoles, jakost 0,16). Slapovi, ptice v gozdu in veter po višini in odprtosti so že iz skupnih zvokov okolja (`js/sfx-okolje.js`: `falls`, gozd iz `lc`).
- **Zima**: sneg pozimi ostane (gorska Santa Catarina ima redke snežne dni in pogoste slane od maja do avgusta; Chapman's Peak ima `noSnow`, Rio do Rastro ne).

## Realizem G 9. 12. 2026 (partyslo, Matej 7551989921)

- **Merjeno v igri** (krošnje dreves nad 5 m, iste točke 6–30 m od ceste kot WorldCover zgoraj): pred popravkom pobočje 53/48/30 %, planota **45/34/52 %**, WorldCover pa 10/4/14 %. Delež rabe tal v igri (`lc`) se z WorldCover ujema; presežek so dale araukarije v travnih celicah (verjetnost do 0,44 v »gajih« `grove`).
- **Popravek** (`js/world-rastro.js`, ena vrstica za `if (r1 > p) continue;`): na odprti planoti (trava in pozidano, nad 1.370 m) ostane 5 % araukarij; grmovje ostane, gaji v gozdnih celicah (`lc` 1) ostanejo. Zaporedje naključnih števil je enako, zato se drugje nič ne premakne. Po popravku planota **19/10/21 %** (ostanek so krošnje gajev ob cesti).
- **Pobočje ostane**: igra ima tam 30–53 % proti 51–95 % v WorldCover, ker skoraj vse prazne točke ležijo v pasu do ograje (`dd` < 4 m), ki je del vozne površine (fizika), zato ga ne spreminjam.
- Slike za kamero za avtom (3,9 km, planota): `docs/slike/realizem/rastro-pred.webp`, `rastro-po.webp`.

## Izletna cona 9. 12. 2026 (partyslo, odločitev rastro-cona B)

- **Po OpenStreetMap** (Overture 2026-10-21.0, do 3 m od roba asfalta): odbojnih ograj in zidov ob cesti ni (velja za takratni izpis Overture; OSM ima ob cesti betonske zidove `barrier=wall`, `height=1`, glej »Druga faza« v `rastro.md`), most čez potok pri ~1,54 km; stavbe najmanj 12,6 m od osi (≥7 m od roba). Skalni robovi (`natural=cliff`) tečejo vzporedno s cesto 4,5 in 6 m od osi, torej 1–2,5 m od roba 7 m široke ceste, na obeh straneh od starta do ~2,9 km (66 % dolžine na vsaj eni strani); na planoti (2,9–4,2 km) le kos skale pri 3,33 km (6 m od osi).
- **V igri pred popravkom** (`tools/izletna-cona.js`): 55 % vsaj ena stran, 17 % obe, povprečno 6,3 m. Na serpentinah 38 % (ograje so tam dlje kot skala), na planoti **94 %**: ravnine so imele mejo 2,2 m od roba (`side`), čeprav ovir ni.
- **Popravek** (`js/tracks/rastro.js`, `walls`): na planoti (levo 3215–3255, 3435–3720, 3865–4230 m; desno 2980–4005, 4185–4230 m za štartno črto) je meja 4,5 m od roba asfalta. Bankina, jarek, smerniki, ograje in drevesa sledijo meji sami (`world-rastro.js`). Fizika vožnje ni spremenjena.
- **Po popravku**: 31 % vsaj ena stran (levo 18 %, desno 22 %), obe 8 %, povprečno 6,6 m; planota 0 %, serpentine nespremenjene.
- **Odprto**: serpentine ostanejo bolj odprte kot skala po OSM (vprašanje A/B v KONEC na #1627).
- Slike za kamero za avtom (3,6 km, planota): `docs/slike/realizem/rastro-cona-pred.webp`, `rastro-cona-po.webp`.

## Prekrivanja z odprtimi PR (teh delov ne spreminjam)

- **#763** (croatiadata, Realizem G): barva tal `rrCol` (RRT) in `World.rastje.tla/listje` okoli zanke gozda, vrstica o deževnem gozdu v `rastro.md`. Če se gostota gozda spremeni, mora biti to majhen poseg samo v verjetnost `p`.
- **#1052**: blok stavb v `js/world-rastro.js`.
- **#1060**: ptice (`ptice: 'jastreb'`).
- **#678**: luč in zvok (`render.js`, `sfx*.js`, 5 vrstic v `rastro.js`).
- **#1166** (moj): tla ob cesti za kamero za avtom (`js/world-chase-bt108.js`). Tal ob cesti tu ne podvajam.

## Viri

- ESA WorldCover 2021 v200 — © ESA WorldCover project / Copernicus Sentinel data, CC BY 4.0 (že v `README.md`, »Zasluge«); 8. 12. tudi izvirne ploščice 10 m (S30W051).
- Copernicus DEM GLO-30 — © DLR/Airbus, Copernicus programme, licenca Copernicus DEM (že v »Zasluge«).
- OpenStreetMap — © sodelavci OpenStreetMap, ODbL, prek Overture Maps (središčnica, stavbe, slapovi, zanimivosti ob cesti, raba tal; že v »Zasluge«).
- Javni opisi kraja (rastje na planoti, slana, višina razgledišča):
  - angleška Wikipedija, »Serra do Rio do Rastro«, CC BY-SA 4.0.
