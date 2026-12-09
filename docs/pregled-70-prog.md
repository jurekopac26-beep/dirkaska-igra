# Pregled 70 prog (sobota 28. 11. 2026, za nedeljo 29. 11.)

Matejeva odločitev O-28-3 (28. 11.): »nedeljski pregled 70 prog« je ok; izvedeta biketraveler in croatiadata. Ta dokument je **samo popis**: na progah v tej veji ni nič spremenjeno, zamrznjene (`test: true`, `pending: true`) so samo zapisane.

## Kako

`node tools/pregled-70-prog.js` (samo bere, `git show` / `git ls-tree`) izpiše tabelo za `origin/main` in odprte PR prog (seznam `PRS` v orodju, stanje 2. 12.); `--zapisi` prepiše tabelo spodaj, `--pr 1234:veja` doda PR. Veje PR morajo biti pridobljene (`git fetch origin <veja>:refs/remotes/origin/<veja>`). PR, ki samo spremeni datoteko proge, ki je že na `main` (#1149), orodje ne šteje; zapisan je spodaj.

Preverbe so po besedilu datotek in zato približne:
- **dolžina**: `window.MENU.lens` v `js/menu-data.js`;
- **slike**: `assets/tracks/<id>.webp` in `<id>-rain.webp`;
- **en**: `en: { name, desc }` v datoteki proge;
- **lang.js**: v `js/lang.js` je omenjen kraj ali `id` (imena ovinkov, HUD). Za proge brez posebnih nizov je »ne« lahko pravilno;
- **README**: seznam = povezava na `docs/proge/<id>.md`; Zasluge = vrstica proge pod `## Zasluge` z besedo licence (ODbL, CC …);
- **izletna cona**: izrecna vrstica v `docs/proge/<id>.md` – alineja z naslovom o izletni coni (»**Izletna cona**«, »**Cesta in izletne cone:**«, »**Izletne površine:**«), stavek o pravilu izletne cone ali mera pravila (ograje, zidovi, ovire »3 m od roba«, »več kot 3 m«); sama beseda »izletn…« ne šteje (prej lažni zadetki: Montréal »izletniška ladja«, Rio do Rastro in Los Caracoles »izletniki«). Izjeme iz `CLAUDE.md`: Kali Gandaki, Musandam, Limalimo, Darvaz, mestne proge. »Ni omenjena« pomeni, da opis o njej molči, ne da cona manjka;
- **test**: `tests/<id>.test.js`. **CI**: na vseh odprtih PR prog so testni krogi »skipped« (osnutki, krog ni tekel); uspešna je samo gradnja Pages (#1212, #1241). Stanje testov PR je zato neznano, dokler PR ni »Ready for review« ali se krog ne zažene.

## Ugotovitve (2. 12. 2026, O-1-31, točke 2, 3, 10)

Prevzel jure.kopac26 (O-1-31) od biketraveler; popis in orodje, nobena proga ni spremenjena. Podatki: `origin/main` 2. 12. + odprti PR prog (seznam `PRS` v orodju).

- **Točka 2, slike menija**: vsaka proga na `main` ima `assets/tracks/<id>.webp` in `<id>-rain.webp` (stolpca `.webp` in `-rain`: povsod »da« za 68 prog v igri). Manjkata samo pri zamrznjeni `vrsic` (`test: true`), ki se ne spreminja.
- **Točka 3, Zasluge**: vir z licenco (OSM ODbL; višinski model, WorldCover, krošnje CC BY) je v stolpcu `Zasluge` »da« za vse proge v igri; manjkajoče višinske modele pri 12 progah dodaja #1340 (samo `README.md`), tu se README ne dotika. Brez Zaslug so le zamrznjene longford, ouninpohja, toronto, toskana. Kar ni dokazano, je odprto: orodje preverja samo besedo licence v vrstici, ne pravilnosti vira.
- **Točka 10, štetje**: na `main` je **68** prog v igri po štetju orodja (46 zamrznjenih ne šteje). Harju bo po #1098 `test: true` (67); #1275 zamrzne še druge, zato po obeh štetje ponovi. Do 70 manjka na `main` vsaj **2–3**; v odprtih PR je **34** novih (brez podvojenih): #788 17, #1135 2 (+ podvojeno z #788), #1241, #1212 Giza, #1320 Minas, 14 posameznih proge-15 (#1294–#1301, #1305–#1310), #1149 2 (Crystal Palace, Dadès).
- **Prekrivanje**: #1118, #791 in #1090, #1092–#1096 so zaprti ali že na `main` (Kudowa #1093, Trebević #1096, Envalira #791 so na `main`); Meteora, Šipka, Stavrovouni so na odločitev in ne štejejo. Zbirka #1320 (Minas) še ni na `main`.
- **Kaj manjka pri progah na `main`** (približno, po besedilu): izletna cona v opisu na `main` ni omenjena pri 40 progah (izrecna vrstica, popravek 2. 12.; prej 33 z lažnimi zadetki); 35 od njih opiše ta PR (caracoles in rbring 3. 12.), ostanejo bathurst (#1213), hakone (#1255), montreal (#1373), rastro (#1372) in silkeborg (#1202), ki jih opiše PR proge; brez testa harju, nring, rbring, spa, tapini; brez omembe v `js/lang.js` bathurst, caracoles, chapman, cusco, envalira, ghoufi, krasnahorka, tapini, ujarras. Slike, `en`, README in `docs/proge/` so v redu.
- **Zamrznjene (samo zapis, ne spreminjaj)**: Vršič brez slik menija; Gora, Gozd, Grom in Jezero Ring brez imena »Kraj, Država«, README in `docs/proge/`; Monaco, Riviera brez README in `docs/proge/`; Big Sur, Jezero brez `en`.

### Osvežitev štetja po združitvi zbirke #1320 (in drugih PR)

Po združitvi enega ali več PR izvedi **en ukaz**: `git fetch origin && node tools/pregled-70-prog.js --zapisi && node tools/proge-pregled.js` (prvi prepiše tabelo in vrstico »Skupaj« v tem dokumentu, drugi meritve v `docs/proge-pregled.md`). Združen PR odstrani iz seznama `PRS` v `tools/pregled-70-prog.js` (sicer je njegova proga že na `main`, zato je orodje ne šteje dvakrat, a seznam postane dolg); nov odprti PR doda z `--pr številka:veja`.

## Tabela

<!-- tabela:začetek -->
| # | Proga | `id` | Stanje | Dolžina | .webp | -rain | en | lang.js | README seznam | Zasluge | docs/proge | Izletna cona | Test | Manjka |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Aguascalientes, Mehika | `aguascalientes` | main | 1,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 2 | Mount Baldy, ZDA | `baldy` | zamrznjena (test) | 7,2 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 3 | Bâlea, Romunija | `balea` | main | 3,5 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 4 | Bang Saen, Tajska | `bangsaen` | zamrznjena (test) | 3,6 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 5 | Batangas, Filipini | `batangas` | main | 3,6 km | da | da | da | da | da | da | da | v opisu | da | — |
| 6 | Bathurst, Avstralija | `bathurst` | main | 6,2 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 7 | Beartooth, ZDA | `beartooth` | zamrznjena (test) | 4,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 8 | Big Sur, ZDA | `bigsur` | zamrznjena (test) | 4,0 km | da | da | **ne** | da | da | da | da | ni omenjena | da | en v progi; izletna cona ni opisana |
| 9 | Biķernieki, Latvija | `bikernieki` | main | 3,7 km | da | da | da | da | da | da | da | v opisu | da | — |
| 10 | Buriram, Tajska | `buriram` | main | 4,5 km | da | da | da | da | da | da | da | v opisu | da | — |
| 11 | Canaries, Sveta Lucija | `canaries` | main | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 12 | Los Caracoles, Čile | `caracoles` | main | 10,8 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 13 | Chamarel, Mavricij | `chamarel` | main | 5,0 km | da | da | da | da | da | da | da | v opisu | da | — |
| 14 | Chapman's Peak, Južna Afrika | `chapman` | main | 4,7 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 15 | Crystal Palace, Anglija | `cpalace` | zamrznjena (na odločitev) | 3,2 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 16 | Cusco, Peru | `cusco` | main | 0,9 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 17 | Dadès, Maroko | `dades` | zamrznjena (na odločitev) | 3,2 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 18 | Detroit, ZDA | `detroit` | zamrznjena (test) | 2,6 km | da | da | da | **ne** | da | da | da | mestna? | da | lang.js |
| 19 | El Jem, Tunizija | `eljem` | main | 1,5 km | da | da | da | da | da | da | da | mestna? | da | — |
| 20 | Ella, Šrilanka | `ella` | main | 4,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 21 | Envalira, Andora | `envalira` | main | 0,7 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 22 | Espinazo del Diablo, Mehika | `espinazo` | zamrznjena (test) | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 23 | Furka, Švica | `furka` | main | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 24 | Ghoufi, Alžirija | `ghoufi` | main | 0,6 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 25 | Gorski reli | `gora` | zamrznjena (test) | 1,6 km | da | da | da | da | **ne** | **ne** | **ne** | — | **ne** | README seznam; README Zasluge; docs/proge; test; ime ni »Kraj, Država« |
| 26 | Bakreni gozd | `gozd` | zamrznjena (test) | 1,5 km | da | da | da | da | **ne** | **ne** | **ne** | — | **ne** | README seznam; README Zasluge; docs/proge; test; ime ni »Kraj, Država« |
| 27 | Great Alpine Road, Avstralija | `greatalpine` | zamrznjena (test) | 8,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 28 | Gromski rt | `grom` | zamrznjena (test) | 1,0 km | da | da | da | da | **ne** | **ne** | **ne** | — | **ne** | README seznam; README Zasluge; docs/proge; test; ime ni »Kraj, Država« |
| 29 | Gudauri, Gruzija | `gudauri` | main | 4,8 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 30 | Džebel Hafit, Združeni arabski emirati | `hafit` | zamrznjena (na odločitev) | 4,8 km | da | da | da | **ne** | da | da | da | v opisu | da | lang.js |
| 31 | Hải Vân, Vietnam | `haivan` | zamrznjena (test) | 2,0 km | da | da | da | da | da | da | da | v opisu | da | — |
| 32 | Hakone, Japonska | `hakone` | main | 26,7 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 33 | Harju, Finska | `harju` | main | 2,5 km | da | da | da | da | da | da | da | mestna? | **ne** | test |
| 34 | Hiva, Uzbekistan | `hiva` | main | 3,0 km | da | da | da | da | da | da | da | mestna? | da | — |
| 35 | Mount Hotham, Avstralija | `hotham` | zamrznjena (test) | 7,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 36 | Irishtown, Jamajka | `irishtown` | zamrznjena (na odločitev) | 4,2 km | da | da | da | da | da | da | da | v opisu | da | — |
| 37 | Irohazaka, Japonska | `iroha` | zamrznjena (test) | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 38 | Isalo, Madagaskar | `isalo` | main | 2,5 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 39 | Isuna, Butan | `isuna` | main | 4,1 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 40 | Izoard, Francija | `izoard` | main | 4,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 41 | Jezero Ring | `jezero` | zamrznjena (test) | 1,8 km | da | da | **ne** | da | **ne** | **ne** | **ne** | — | **ne** | en v progi; README seznam; README Zasluge; docs/proge; test; ime ni »Kraj, Država« |
| 42 | Kågeröd, Švedska | `kagerod` | main | 2,1 km | da | da | da | da | da | da | da | v opisu | da | — |
| 43 | Kanaba, Uganda | `kanaba` | main | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 44 | Katu-Jaryk, Rusija | `katu` | main | 4,7 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 45 | Kildare, Irska | `kildare` | main | 1,1 km | da | da | da | da | da | da | da | v opisu | da | — |
| 46 | Killar, Indija | `killar` | main | 4,4 km | da | da | da | da | da | da | da | v opisu | da | — |
| 47 | Koli, Finska | `koli` | main | 2,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 48 | Koror, Palau | `koror` | main | 3,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 49 | Kotor, Črna gora | `kotor` | main | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 50 | Krásna Hôrka, Slovaška | `krasnahorka` | main | 3,4 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 51 | Kudowa-Zdrój, Poljska | `kudowa` | zamrznjena (na odločitev) | 7,5 km | da | da | da | da | da | da | da | v opisu | da | — |
| 52 | Livorno, Italija | `livorno` | main | 19,1 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 53 | Llogara, Albanija | `llogara` | main | 4,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 54 | Lombok, Indonezija | `lombok` | main | 4,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 55 | London, Anglija | `london` | zamrznjena (na odločitev) | 1,8 km | da | da | da | da | da | da | da | v opisu | da | — |
| 56 | Longford, Avstralija | `longford` | zamrznjena (test) | 7,0 km | da | da | da | da | da | **ne** | da | ni omenjena | da | README Zasluge; izletna cona ni opisana |
| 57 | Longyearbyen, Norveška | `longyearbyen` | zamrznjena (test) | 4,3 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 58 | Luanda, Angola | `luanda` | main | 3,5 km | da | da | da | da | da | da | da | mestna? | da | — |
| 59 | Lusail, Katar | `lusail` | main | 5,4 km | da | da | da | da | da | da | da | v opisu | da | — |
| 60 | Mã Pí Lèng, Vietnam | `mapileng` | main | 1,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 61 | Marrakesh, Maroko | `marrakesh` | zamrznjena (na odločitev) | 3,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 62 | Mauna Kea, ZDA | `maunakea` | zamrznjena (test) | 5,7 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 63 | Medeu, Kazahstan | `medeu` | main | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 64 | Medvode, Slovenija | `medvode` | zamrznjena (na odločitev) | 6,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 65 | Moki Dugway, ZDA | `moki` | zamrznjena (test) | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 66 | Mombasa, Kenija | `mombasa` | main | 3,4 km | da | da | da | da | da | da | da | mestna? | da | — |
| 67 | Monte Carlo, Monako | `monaco` | zamrznjena (test) | 3,3 km | da | da | da | da | **ne** | **ne** | **ne** | — | **ne** | README seznam; README Zasluge; docs/proge; test |
| 68 | Monterey, ZDA | `monterey` | zamrznjena (test) | 3,6 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 69 | Montréal, Kanada | `montreal` | main | 4,4 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 70 | Mount Buller, Avstralija | `mountbuller` | zamrznjena (test) | 2,5 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 71 | Santa Monica Mountains, ZDA | `mulholland` | zamrznjena (test) | 4,2 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 72 | Newcastle, Avstralija | `newcastle` | zamrznjena (test) | 2,6 km | da | da | da | da | da | da | da | mestna? | da | — |
| 73 | Ngorongoro, Tanzanija | `ngorongoro` | main | 3,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 74 | Nürburg, Nemčija | `nring` | main | 20,7 km | da | da | da | da | da | da | da | ni omenjena | **ne** | test; izletna cona ni opisana |
| 75 | Ouninpohja, Finska | `ouninpohja` | zamrznjena (test) | 9,7 km | da | da | da | **ne** | da | **ne** | da | ni omenjena | **ne** | lang.js; README Zasluge; test; izletna cona ni opisana |
| 76 | Palomar Mountain, ZDA | `palomar` | zamrznjena (test) | 8,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 77 | Pembrey, Wales | `pembrey` | main | 2,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 78 | Pikes Peak, ZDA | `pikes` | main | 6,1 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 79 | Portobelo, Panama | `portobelo` | main | 2,6 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 80 | Porto Moniz, Portugalska | `portomoniz` | main | 4,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 81 | Quezaltepeque, Salvador | `quezaltepeque` | main | 3,2 km | da | da | da | da | da | da | da | v opisu | da | — |
| 82 | Rio do Rastro, Brazilija | `rastro` | main | 4,2 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 83 | Štajerska, Avstrija | `rbring` | main | 4,3 km | da | da | da | da | da | da | da | ni omenjena | **ne** | test; izletna cona ni opisana |
| 84 | Rio de Janeiro, Brazilija | `rio` | zamrznjena (test) | 4,9 km | da | da | da | da | da | da | da | v opisu | da | — |
| 85 | Termas de Río Hondo, Argentina | `riohondo` | main | 4,8 km | da | da | da | da | da | da | da | v opisu | da | — |
| 86 | Riverside, ZDA | `riverside` | zamrznjena (test) | 5,3 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 87 | Riviera, Francija | `riviera` | zamrznjena (test) | 1,3 km | da | da | da | **ne** | **ne** | **ne** | **ne** | — | **ne** | lang.js; README seznam; README Zasluge; docs/proge; test |
| 88 | Sa Calobra, Španija | `sacalobra` | main | 4,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 89 | Sakhir, Bahrajn | `sakhir` | main | 5,4 km | da | da | da | da | da | da | da | v opisu | da | — |
| 90 | Sani Pass, Južna Afrika | `sani` | zamrznjena (test) | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 91 | Santo Antão, Zelenortski otoki | `santoantao` | main | 5,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 92 | Savusavu, Fidži | `savusavu` | main | 2,5 km | da | da | da | da | da | da | da | v opisu | da | — |
| 93 | Seul, Južna Koreja | `seoul` | main | 2,5 km | da | da | da | da | da | da | da | v opisu | da | — |
| 94 | Sepang, Malezija | `sepang` | main | 5,5 km | da | da | da | da | da | da | da | v opisu | da | — |
| 95 | Silkeborg, Danska | `silkeborg` | main | 2,3 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 96 | Sogeri, Papua Nova Gvineja | `sogeri` | zamrznjena (test) | 2,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 97 | Sosnová, Češka | `sosnova` | main | 1,7 km | da | da | da | da | da | da | da | v opisu | da | — |
| 98 | Spa, Belgija | `spa` | main | 7,0 km | da | da | da | da | da | da | da | ni omenjena | **ne** | test; izletna cona ni opisana |
| 99 | Suzuka, Japonska | `suzuka` | zamrznjena (test) | 5,8 km | da | da | da | da | da | da | da | ni omenjena | **ne** | test; izletna cona ni opisana |
| 100 | Tapini, Papua Nova Gvineja | `tapini` | main | 0,5 km | da | da | da | **ne** | da | da | da | ni omenjena | **ne** | lang.js; test; izletna cona ni opisana |
| 101 | Tatev, Armenija | `tatev` | main | 7,2 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 102 | Tianmen, Kitajska | `tianmen` | main | 4,2 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 103 | Toronto, Kanada | `toronto` | zamrznjena (test) | 2,9 km | da | da | da | **ne** | da | **ne** | da | mestna? | da | lang.js; README Zasluge |
| 104 | Toskana, Italija | `toskana` | zamrznjena (test) | 1,4 km | da | da | da | **ne** | da | **ne** | da | ni omenjena | **ne** | lang.js; README Zasluge; test; izletna cona ni opisana |
| 105 | Townsville, Avstralija | `townsville` | zamrznjena (test) | 2,8 km | da | da | da | **ne** | da | da | da | mestna? | da | lang.js |
| 106 | Trebević, Bosna in Hercegovina | `trebevic` | main | 4,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 107 | Trois-Rivières, Kanada | `troisrivieres` | zamrznjena (test) | 2,4 km | da | da | da | **ne** | da | da | da | mestna? | da | lang.js |
| 108 | Tuzla, Turčija | `tuzla` | main | 5,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 109 | Ujarrás, Kostarika | `ujarras` | main | 0,7 km | da | da | da | **ne** | da | da | da | ni omenjena | da | lang.js; izletna cona ni opisana |
| 110 | Uncompahgre, ZDA | `uncompahgre` | zamrznjena (test) | 4,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 111 | Vaoala, Samoa | `vaoala` | main | 1,9 km | da | da | da | da | da | da | da | v opisu | da | — |
| 112 | Vršič, Slovenija | `vrsic` | zamrznjena (test) | 12,3 km | **ne** | **ne** | da | da | da | da | da | ni omenjena | da | slika; slika v dežju; izletna cona ni opisana |
| 113 | Zandvoort, Nizozemska | `zandvoort` | main | 4,3 km | da | da | da | da | da | da | da | v opisu | da | — |
| 114 | Zürich, Švica | `zurich` | zamrznjena (test) | 4,5 km | da | da | da | **ne** | da | da | da | v opisu | da | lang.js |
| 115 | Atimpoku, Gana | `atimpoku` | #788 | 4,0 km | da | da | da | da | da | da | da | v opisu | da | — |
| 116 | Atitlán, Gvatemala | `atitlan` | #788 | 1,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 117 | Cromwell, Nova Zelandija | `cromwell` | #788 | 4,1 km | da | da | da | da | da | da | da | v opisu | da | — |
| 118 | Darvaz, Tadžikistan | `darvaz` | #788 | 3,9 km | da | da | da | da | da | da | da | izjema | da | — |
| 119 | Phou Hin Boun, Laos | `hinboun` | #788 | 4,8 km | da | da | da | da | da | da | da | v opisu | da | — |
| 120 | Houli, Tajvan | `houli` | #788 | 3,5 km | da | da | da | da | da | da | da | v opisu | da | — |
| 121 | Kali Gandaki, Nepal | `kaligandaki` | #788 | 3,0 km | da | da | da | da | da | da | da | izjema | da | — |
| 122 | Limalimo, Etiopija | `limalimo` | #788 | 4,0 km | da | da | da | da | da | da | da | izjema | da | — |
| 123 | Livingstone, Zambija | `livingstone` | #788 | 4,4 km | da | da | da | da | da | da | da | v opisu | da | — |
| 124 | Mogyoród, Madžarska | `mogyorod` | #788 | 4,4 km | da | da | da | da | da | da | da | v opisu | da | — |
| 125 | Wadi Mujib, Jordanija | `mujib` | #788 | 1,0 km | da | da | da | da | da | da | da | v opisu | da | — |
| 126 | Musandam, Oman | `musandam` | #788 | 3,9 km | da | da | da | da | da | da | da | izjema | da | — |
| 127 | Pärnu, Estonija | `parnu` | #788 | 3,2 km | da | da | da | da | da | da | da | v opisu | da | — |
| 128 | Sindia, Senegal | `sindia` | #788 | 4,6 km | da | da | da | da | da | da | da | v opisu | da | — |
| 129 | Tocancipá, Kolumbija | `tocancipa` | #788 | 2,7 km | da | da | da | da | da | da | da | v opisu | da | — |
| 130 | Viñales, Kuba | `vinales` | #788 | 1,3 km | da | da | da | **ne** | da | da | da | v opisu | da | lang.js |
| 131 | Yahuarcocha, Ekvador | `yahuarcocha` | #788 | 3,6 km | da | da | da | da | da | da | da | v opisu | da | — |
| 132 | El Castaño, Venezuela | `elcastano` | #1241 | 7,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 133 | Meteora, Grčija | `meteora` | #1241, na odločitev | 5,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 134 | Atimpoku, Gana | `atimpoku` | #1135 (tudi v drugem PR) | 4,0 km | da | da | da | da | da | da | da | v opisu | da | — |
| 135 | Atitlán, Gvatemala | `atitlan` | #1135 (tudi v drugem PR) | 1,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 136 | Cromwell, Nova Zelandija | `cromwell` | #1135 (tudi v drugem PR) | 4,1 km | da | da | da | da | da | da | da | v opisu | da | — |
| 137 | Darvaz, Tadžikistan | `darvaz` | #1135 (tudi v drugem PR) | 3,9 km | da | da | da | da | da | da | da | izjema | da | — |
| 138 | El Castaño, Venezuela | `elcastano` | #1135 (tudi v drugem PR) | 7,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 139 | Phou Hin Boun, Laos | `hinboun` | #1135 (tudi v drugem PR) | 4,8 km | da | da | da | da | da | da | da | v opisu | da | — |
| 140 | Houli, Tajvan | `houli` | #1135 (tudi v drugem PR) | 3,5 km | da | da | da | da | da | da | da | v opisu | da | — |
| 141 | Kali Gandaki, Nepal | `kaligandaki` | #1135 (tudi v drugem PR) | 3,0 km | da | da | da | da | da | da | da | izjema | da | — |
| 142 | Limalimo, Etiopija | `limalimo` | #1135 (tudi v drugem PR) | 4,0 km | da | da | da | da | da | da | da | izjema | da | — |
| 143 | Livingstone, Zambija | `livingstone` | #1135 (tudi v drugem PR) | 4,4 km | da | da | da | da | da | da | da | v opisu | da | — |
| 144 | Meteora, Grčija | `meteora` | #1135 (tudi v drugem PR), na odločitev | 5,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 145 | Mogyoród, Madžarska | `mogyorod` | #1135 (tudi v drugem PR) | 4,4 km | da | da | da | da | da | da | da | v opisu | da | — |
| 146 | Wadi Mujib, Jordanija | `mujib` | #1135 (tudi v drugem PR) | 1,0 km | da | da | da | da | da | da | da | v opisu | da | — |
| 147 | Musandam, Oman | `musandam` | #1135 (tudi v drugem PR) | 3,9 km | da | da | da | da | da | da | da | izjema | da | — |
| 148 | Pärnu, Estonija | `parnu` | #1135 (tudi v drugem PR) | 3,2 km | da | da | da | da | da | da | da | v opisu | da | — |
| 149 | Sindia, Senegal | `sindia` | #1135 (tudi v drugem PR) | 4,6 km | da | da | da | da | da | da | da | v opisu | da | — |
| 150 | Šipka, Bolgarija | `sipka` | #1135, na odločitev | 4,8 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 151 | Stavrovouni, Ciper | `stavrovouni` | #1135, na odločitev | 4,5 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 152 | Tocancipá, Kolumbija | `tocancipa` | #1135 (tudi v drugem PR) | 2,7 km | da | da | da | da | da | da | da | v opisu | da | — |
| 153 | Viñales, Kuba | `vinales` | #1135 (tudi v drugem PR) | 1,3 km | da | da | da | **ne** | da | da | da | v opisu | da | lang.js |
| 154 | Yahuarcocha, Ekvador | `yahuarcocha` | #1135 (tudi v drugem PR) | 3,6 km | da | da | da | da | da | da | da | v opisu | da | — |
| 155 | Giza, Egipt | `giza` | #1212 | 9,9 km | da | da | da | da | da | da | da | mestna? | da | — |
| 156 | Minas, Urugvaj | `minas` | #1320 | 5,6 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 157 | Khubayb ar Rim, Savdova Arabija | `khubayb` | #1294 | 3,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 158 | Gako, Ruanda | `gako` | #1295 | 3,7 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 159 | Gaub, Namibija | `gaub` | #1296 | 3,4 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 160 | Arifjan, Kuvajt | `arifjan` | #1297 | 5,6 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 161 | Moldo-Ašuu, Kirgizistan | `moldoashuu` | #1298 | 8,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 162 | Matebeng, Lesoto | `matebeng` | #1299 | 4,8 km | da | da | da | da | da | da | da | v opisu | da | — |
| 163 | Parand, Iran | `parand` | #1300 | 4,5 km | da | da | da | **ne** | da | da | da | v opisu | da | lang.js |
| 164 | Maputo, Mozambik | `maputo` | #1301 | 3,7 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 165 | Hatubuilico, Vzhodni Timor | `hatubuilico` | #1305 | 7,1 km | da | da | da | da | da | da | da | v opisu | da | — |
| 166 | Dalbeattie, Škotska | `dalbeattie` | #1306 | 3,8 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 167 | Elektrėnai, Litva | `elektrenai` | #1307 | 7,7 km | da | da | da | da | da | da | da | v opisu | da | — |
| 168 | Piggs Peak, Esvatini | `piggspeak` | #1308 | 6,0 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 169 | Lahıc, Azerbajdžan | `lahic` | #1309 | 7,3 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |
| 170 | Encarnación, Paragvaj | `encarnacion` | #1310 | 5,9 km | da | da | da | da | da | da | da | ni omenjena | da | izletna cona ni opisana |

Skupaj: 68 prog v igri na main, 46 zamrznjenih, 34 novih v odprtih PR (brez podvojenih); v igri in v PR: 102 od 70.
<!-- tabela:konec -->
