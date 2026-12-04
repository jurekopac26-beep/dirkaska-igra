# Realizem prog: predlogi, skupina 2 od 6

Naloga: Matej, 4. 12. 2026 (»posodobi vse proge čim bolj podobne realizmu«). Ta datoteka je samo raziskava: **kode igre ne spreminja**. Matej izbere, koda gre v posebne seje.

Proge: Llogara, Ella, Canaries, Kildare, Harju, Chamarel, Bâlea, Hakone, Kanaba, Tapini, Silkeborg.
**Preskočena:** Hafit (`pending: true`, na odločanju).

## Kako je nastalo

- **Zdaj v igri:** `docs/proge-pregled.md`, `js/tracks/<id>.js`, `js/world-prelaz.js` (`PL_LOOK`: Bâlea, Llogara, Canaries, Chamarel, Kanaba), `js/world-ella.js`, `js/world-llogara.js`, `js/world-realizem15-hakone.js`.
- **OSM:** izvleček z OSM API (`api.openstreetmap.org/api/0.6/map`, 4. 12. 2026; Overpass je v oblačnih sejah blokiran) v pasu **70 m od osi proge** (poti iz `tools/<id>/config.json` in `tools/proga/proge.json`). Harju, Hakone in Tapini nimata poti v orodjih, zato pas okoli približnih točk po glavnih cestah (Hakone 80 m, Harju 150 m, Tapini 200 m). Skripta ni v repozitoriju. Vsak »OSM:« spodaj je štetje iz tega izvlečka. © OpenStreetMap contributors, ODbL.
- **Drugi viri:** Wikipedia in Wikimedia Commons (povezave pri predlogih). Kjer piše **(preveri)**, je trditev iz splošnega znanja in je odprt vir ne potrdi neposredno. Pred kodo jo potrdi slika na Commons.
- **Ne podvajam:** Realizem 15 (Hakone, Kildare in Llogara so na `main`, `js/world-realizem15-hakone.js`), #763 Zbirna Realizem G (rastje in tla), #1534 zbirka croatiadata (Kanaba), #1079 (Hakone #917), veji `realizem/g-balea` in `realizem/kanaba-visine`, #1008 (črte po državah), #657 Realizem E (stranske ceste, črte, predmeti ob cesti), #1052 (hiše brez sivega podstavka). Predlogi spodaj so samo, česar ti ne pokrivajo.
- **Meje:** do ~300 klicev risanja, ~900 tisoč oglišč, kamera za avtom (~60 m ob cesti), gledalcev čim manj, fizika vožnje nespremenjena. **Cena:** malo = do pol dneva in ≤ 2 klica risanja; srednje = dan, ≤ 5 klicev; veliko = več dni ali nov sistem.

---

## 1. Llogara, Albanija (`llogara`)

**Zdaj:** jeklene ograje na padcih in v serpentinah, rdeče-bele table s puščicami, črni bori in jelke na severu, golo apnenčasto skalovje na jugu, bunkerji, korita izvirov, vzletišče padalcev.

**Prava cesta (OSM, 70 m):** 1 podporni zid, 14 stavb (od tega 4 bunkerji), 2 razgledišči, 5 parkirišč, 3 restavracije, pitna voda in izvir, znamenje (`wayside_shrine`), cesta `primary`, 2 pasova, brez pločnika in brez luči. Wikipedia: veter ukrivi drevesa v zastavo (»Pisha e Flamurit«).

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Ob prelazu bori v obliki zastave:** krošnja samo na zavetrni strani. 5–10 posebnih modelov na grebenu, drugod nespremenjeno. | Wikipedia, [Llogara National Park](https://en.wikipedia.org/wiki/Llogara_National_Park) (vetrovi ukrivijo drevesa); [Krummholz](https://en.wikipedia.org/wiki/Krummholz) | malo | Bâlea (ruševje), Tapini ne |
| 2 | **Stojnice ob cesti pod prelazom:** miza z nadstreškom, kozarci medu, šopi čaja, brez napisov. 2–4 kosi na parkiriščih. | OSM: 5 parkirišč, 3 restavracije v pasu 70 m; stojnice z medom in gorskim čajem (preveri na [Commons: Llogara Pass](https://commons.wikimedia.org/wiki/Category:Llogara_Pass)) | malo | Ella, Kanaba (stojnice) |
| 3 | **Obrabljene oznake in krpe asfalta**, na južnih serpentinah robna črta ponekod izbrisana. | Stara SH8 ([Wikipedia SH8](https://en.wikipedia.org/wiki/SH8_(Albania))); stanje (preveri) na [Commons](https://commons.wikimedia.org/wiki/Category:Llogara_Pass) | malo | Canaries, Kanaba, Ella (skupni predlog G) |
| 4 | **Podporni zid na izmerjenem mestu** iz OSM (`barrier=retaining_wall`), apnenčast, suh zid. | OSM: 1 `retaining_wall` | malo | – |
| 5 | **Znamenje ob cesti** (majhna kamnita kapelica, brez napisov in podob). | OSM: `historic=wayside_shrine` 1× | malo | Hakone (jizō, ne delamo podob) |

## 2. Ella, Šrilanka (`ella`)

**Zdaj:** bela robna in sredinska črta, odtočni jarek in pas laterita, črno-beli parapeti, kamniti podporni zidovi, čajni vrtovi, pastelne hiše, avtobusne postaje, rikše na cilju.

**Prava cesta (OSM, 70 m):** 116 stavb (11 gostišč, 8 hotelov, 15 restavracij), 7 avtobusnih postaj, 3 mostovi, 3 potoki, 8 kmetijskih površin, A23 kot `trunk`, 2 pasova.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Betonski električni drogovi z več žicami** ob vasi in mestu (na Šrilanki betonski, (preveri)). | Gostota stavb (116 v pasu 70 m) pomeni napeljave ob cesti; [Commons: Ella](https://commons.wikimedia.org/wiki/Category:Ella,_Sri_Lanka) | srednje | **da**: Canaries, Chamarel, Kanaba (skupni A) |
| 2 | **Kilometrski kamni A23** (betonski steber, bel, ob levem robu). | [Wikipedia: Roads in Sri Lanka](https://en.wikipedia.org/wiki/Roads_in_Sri_Lanka) (številčenje A-cest); oblika (preveri) | malo | **da**: Bâlea, Llogara, Hakone (skupni F) |
| 3 | **Megla in nizki oblaki v dolini** ob monsunu, večja vlaga v barvah. | [Wikipedia: Ella](https://en.wikipedia.org/wiki/Ella,_Sri_Lanka) (gorsko podnebje, ~1.000 m) | srednje | **da**: Bâlea, Hakone, Tapini, Kanaba (skupni E) |
| 4 | **Stojnice s sadjem in čajem** pri avtobusnih postajah (brez napisov). | OSM: 7 `bus_stop` | malo | Llogara, Kanaba |
| 5 | **Zaprti betonski prepusti** pod cesto pri 3 potokih, z belim čelom. | OSM: 3 `waterway=stream`, 3 mostovi | malo | Canaries, Bâlea (skupni B) |

## 3. Canaries, Sveta Lucija (`canaries`)

**Zdaj:** jeklena ograja nad prepadi, bele črte, sprana prst in zakrpan asfalt, tropski gozd, palme, andezit, pisane hiše s pločevino, morje na levi.

**Prava cesta (OSM, 70 m):** 134 stavb (101 `house`), 7 potokov in 2 prepusta (`tunnel=culvert`), 7 gozdnih zaplat, 10 kolovozov, 2 razgledišči, plaža.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Odprti betonski jarki (korita) ob robu ceste** v vasi in na pobočni strani. | OSM: 7 potokov, 2 prepusta; Karibi (preveri) na [Commons: Canaries](https://commons.wikimedia.org/wiki/Category:Canaries,_Saint_Lucia) | srednje | **da**: Chamarel, Kanaba, Ella, Hakone, Bâlea (skupni B) |
| 2 | **Hiše na pobočju na betonskih stebrih** (spodnja stran odprta), ne na sivem podstavku. | 101 `house` na strmem pobočju; [Wikipedia: Canaries](https://en.wikipedia.org/wiki/Canaries,_Saint_Lucia) | srednje | Chamarel, Kanaba; povezano z #1052 (hiše brez sivega podstavka) |
| 3 | **Električni drogovi z žicami** skozi vas. | gostota hiš (OSM) | srednje | **da** (skupni A) |
| 4 | **Bananovci v zaplatah** ob hišah in kolovozih (pridelek otoka). | [Wikipedia: Agriculture in Saint Lucia](https://en.wikipedia.org/wiki/Saint_Lucia#Economy) (banane) | malo | Ella, Kanaba |
| 5 | **Mokra cesta po plohi** (kratke tropske plohe, mokre lise pri prepustih). | podnebje ([Wikipedia: Saint Lucia](https://en.wikipedia.org/wiki/Saint_Lucia#Climate)) | srednje | skupni E |

## 4. Kildare, Irska (`kildare`)

**Zdaj:** makadam in asfalt, rdeče-beli robniki, pokošena trava, ograje 3,5 in 5,5 m od ceste, zid boksov, garaže, stolp, brv, tribuna, pašniki z živimi mejami, daljnovod.

**Prava proga (OSM, 70 m):** 21 kosov `raceway`, 24 servisnih cest, 3 mostovi, 1 tribuna, garaže, 2 vrati, 1 daljnovod s stebrom, 1 vsek (`cutting`), prod (`shingle`).

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Stene iz starih gum pred ograjami** na zunanji strani ostrih ovinkov in pri koncih zidov. | [Wikipedia: Mondello Park](https://en.wikipedia.org/wiki/Mondello_Park) (rallycross); [Commons](https://commons.wikimedia.org/wiki/Category:Mondello_Park) | malo | **da**: Silkeborg (skupni D) |
| 2 | **Lovilna mreža nad zidom boksov** in na zunanji strani hitrih ovinkov. | Commons, isto | malo | **da**: Silkeborg (skupni D) |
| 3 | **Irsko vreme:** nizka oblačnost, rahlo pršenje, mokra trava; mehka svetloba. | [Wikipedia: Climate of Ireland](https://en.wikipedia.org/wiki/Climate_of_Ireland) | malo | Silkeborg |
| 4 | **Zemljeni nasipi za gledalce** namesto ravnih trat, brez ljudi. | OSM `cutting=yes`; Commons | srednje | Silkeborg |
| 5 | **Žive meje iz gloga** (gost nizek grm, spomladi bel) poleg jesenov in javorjev. | [Wikipedia: Hedgerows in Ireland](https://en.wikipedia.org/wiki/Hedge#Ireland) (preveri) | malo | – |

## 5. Harju, Finska (`harju`)

**Zdaj:** asfalt, makadam, tlakovci, jeklene ograje v mestu, oranžna mreža v parku, bale, ~620 stavb, vodni stolp, pločniki z granitnimi robniki, prehodi, luči, semaforji, park z bori, smrekami in brezami. (`docs/realizem.md` pravi »gre v test«, datoteka proge pa ni `test`, zato vključena.)

**Prava cesta (OSM, 150 m):** 66 cestnih luči, 146 prehodov, znaki `FI:511` 45×, `FI:423` 13×, `FI:531` 8×; 217 posameznih dreves (86 listavcev), 49 drevoredov (`denotation=avenue`); stavbe 4–8 nadstropij, strehe dvokapne (25) in rdeče (8); 11 podpornih zidov, 87 ograj.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Finski znaki:** opozorilni trikotniki z **rumenim** poljem in rdečim robom, modri kvadratni znak prehoda (FI:511) na vsakem prehodu. | [Wikipedia: Road signs in Finland](https://en.wikipedia.org/wiki/Road_signs_in_Finland); OSM `FI:511` 45× | malo | **da**: znaki po državi (skupni C), Silkeborg (danski) |
| 2 | **Drevoredi listavcev** ob ulicah (lipe, javorji v vrsti) po OSM `denotation=avenue`. | OSM: 49 drevoredov, 86 listavcev | srednje | – |
| 3 | **Podporni zidovi iz granita** na pobočju grebena na 11 mestih iz OSM. | OSM: 11 `retaining_wall`; [Wikipedia (fi): Harju](https://fi.wikipedia.org/wiki/Harju_(Jyv%C3%A4skyl%C3%A4)) | malo | Llogara, Bâlea |
| 4 | **Barve fasad po OSM:** bela, rumena, bež omet, rdeča opeka; rdeče in črne strehe. | OSM `building:colour`, `roof:colour` | malo | – |
| 5 | **Stopnice na greben ob progi** (dolge kamnite stopnice v parku). | OSM `highway=steps`; Wikipedia (fi), isto | malo | – |

## 6. Chamarel, Mavricij (`chamarel`)

**Zdaj:** jeklene ograje, levi promet, bela sredinska črta, tropski gozd, rdeče-rjava prst, razgledišče z bazaltnim zidcem, sladkorni trs, hiše s pločevino.

**Prava cesta (OSM, 70 m):** cesta `secondary` (6), 9 servisnih cest, 7 stavb, razgledišče, 1 grmišče, bogoslužni prostor, parkirišče. OSM je tu redek.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Bazaltni kamni na robu polj trsa** (zložene kupe in nizki zidovi iz črnega bazalta). | [Wikipedia: Geology of Mauritius](https://en.wikipedia.org/wiki/Geology_of_Mauritius) (bazalt); kupi v poljih (preveri: [Commons: Fields in Mauritius](https://commons.wikimedia.org/wiki/Category:Fields_in_Mauritius)) | malo | – |
| 2 | **Odprti betonski jarki** ob robu ceste. | Tropski nalivi; preveri na Commons | srednje | **da** (skupni B) |
| 3 | **Polja trsa ob cesti na več kot pol dolžine** (zdaj samo ob vasi), visok trs (~3 m) ob robu. | [Wikipedia: Sugar industry of Mauritius](https://en.wikipedia.org/wiki/Sugar_industry_of_Mauritius) | srednje | – |
| 4 | **Električni drogovi z žicami** ob vasi. | – (preveri) | srednje | **da** (skupni A) |
| 5 | **Gozd z invazivno guavo in drevesi popotnikov** v gozdnem delu (nižji, gost podrast). | [Wikipedia: Black River Gorges National Park](https://en.wikipedia.org/wiki/Black_River_Gorges_National_Park) | srednje | povezano z #763 (rastje) |

## 7. Bâlea, Romunija (`balea`)

**Zdaj:** jeklene ograje, beli smerni stebrički, trikotniki 90 m pred serpentinami, rdeče table z belimi puščicami, visok podporni zid iz skrilavca, pašniki, ruševje, brin, melišča, snežišča, ovce, žičnica, koče, portal predora.

**Prava cesta (OSM, 70 m):** DN7C `primary` 2 pasova, brez luči; 3 mostovi, 2 prepusta, 6 potokov, 18 stavb, 2 razgledišči, merilna postaja, križ, spomenik, zapornica.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Oblaki in megla v krnici pod cesto** (pogosto poleti dopoldne). | [Wikipedia: Transfăgărășan](https://en.wikipedia.org/wiki/DN7C); [Commons](https://commons.wikimedia.org/wiki/Category:Transf%C4%83g%C4%83r%C4%83%C8%99an) | srednje | **da** (skupni E) |
| 2 | **Kamnito tlakovan jarek (rigola) na pobočni strani** in prepusti pod cesto pri 6 potokih. | OSM: 6 potokov, 2 `culvert`; (preveri na Commons) | srednje | **da** (skupni B) |
| 3 | **Kilometrski kamni DN7C** (romunska oblika, (preveri)). | [Wikipedia (ro): Bornă kilometrică](https://ro.wikipedia.org/wiki/Born%C4%83_kilometric%C4%83) | malo | **da** (skupni F) |
| 4 | **Križ in spomenik na izmerjenih mestih** iz OSM (kovinski križ, preprost kamen, brez napisov). | OSM: `man_made=cross`, `historic=memorial` | malo | – |
| 5 | **Plazovi:** sledi plazov in balvanov v žlebovih nad cesto (pred julijem tudi snežni ostanki ob cesti). | Commons: plaz v dolini Capra, april 2005 ([kategorija](https://commons.wikimedia.org/wiki/Category:Transf%C4%83g%C4%83r%C4%83%C8%99an)) | malo | – |

## 8. Hakone, Japonska (`hakone`)

**Zdaj:** bele jeklene ograje, betonski parapeti na mostovih, vasi s toplicami, opečne strehe, električni drogovi, gorska železnica, torii, gozd s kriptomerijami, bambus, sasa, avtomati za pijačo (`vending`), daljnovod.

**Prava cesta (OSM, 80 m):** 21 mostov, 23 kosov železnice, 4 nivojski prehodi, 6 vrat (`ceremonial_gate`), 487 stavb (1–3 nadstropja), 18 avtobusnih postaj, 6 avtomatov, 10 potokov, širine 4–6 m.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Rumena sredinska črta** (neprekinjena = prepoved prehitevanja) na ovinkastih odsekih namesto bele. | [Wikipedia: Road signs in Japan](https://en.wikipedia.org/wiki/Road_signs_in_Japan) (oznake na cesti) | malo | povezano z #1008 (črte po državah) |
| 2 | **Okrogla ogledala v ostrih ovinkih** na oranžnem drogu. | [Wikipedia: Traffic mirror](https://en.wikipedia.org/wiki/Traffic_mirror) (pogosta na Japonskem) | malo | – |
| 3 | **Betonske mreže na brežinah usekov** (kvadratni okvirji s travo) in brizgani beton na skalnih usekih. | (preveri na [Commons: Hakone](https://commons.wikimedia.org/wiki/Category:Hakone,_Kanagawa)) | srednje | – |
| 4 | **Odprti betonski žlebovi (U-jarki) z rešetkami** ob robu v vaseh. | (preveri, Commons) | srednje | **da** (skupni B) |
| 5 | **Japonski znaki:** modri krogi in rdeče-beli trikotniki obrnjeni navzdol (»ustavi«), rumeni romboidni opozorilni. | [Wikipedia: Road signs in Japan](https://en.wikipedia.org/wiki/Road_signs_in_Japan) | malo | **da** (skupni C) |

## 9. Kanaba, Uganda (`kanaba`)

**Zdaj:** jeklene ograje na padcih, bela prekinjena sredinska in rumeni robni črti, trikotniki in črno-rumene table, polja in pašniki na rdeči prsti, gozdni pasovi, hiše s pločevino, ovce in koze s pastirjem.

**Prava cesta (OSM, 70 m):** 26 stavb, 7 neasfaltiranih stranskih poti, 3 trgovine, hotel, kamp, razgledišče, znak meje naselja.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Terase na pobočjih** (ozke stopnice polj po plastnicah; zdaj so polja ravne ploskve). | [Wikipedia: Kabale District](https://en.wikipedia.org/wiki/Kabale_District) (terasirana pobočja Kigezija) | srednje | – |
| 2 | **Nasadi evkaliptov** (visoka svetla debla, ozke krošnje) v pasovih ob cesti. | [Wikipedia: Kisoro District](https://en.wikipedia.org/wiki/Kisoro_District); opis proge sam omenja evkalipte | malo | povezano z #763 |
| 3 | **Kamnito obložen odprt jarek** ob pobočni strani. | (preveri na Commons) | srednje | **da** (skupni B) |
| 4 | **Stojnice in ljudje ob cesti v vaseh** (pešci s tovorom, kolesa; malo ljudi). | OSM: 3 trgovine, meja naselja | malo | Ella, Llogara |
| 5 | **Električni drogovi (leseni) z žicami.** | (preveri) | srednje | **da** (skupni A) |

## 10. Tapini, Papua Nova Gvineja (`tapini`)

**Zdaj:** zemljena cesta brez ograj, prepad na desni, lomljena skalna stopnica na levi, grbine v rjavi zemlji, deževni gozd, trava na grebenih, papige.

**Prava cesta (OSM, 200 m):** samo cesta (`secondary`, `surface=dirt`). Drugih podatkov ni.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Sveži zemeljski plazovi** na pobočju (gola rdeče-rjava glina v pasu, podrta drevesa). | [Wikipedia: Tapini](https://en.wikipedia.org/wiki/Tapini) (strmo gorovje, veliko dežja) | malo | – |
| 2 | **Megla v dolini in nizki oblaki** (nadmorska višina ~900 m). | Wikipedia, isto | srednje | **da** (skupni E) |
| 3 | **Visoka trava na grebenih** (kunai) namesto nizke. | (preveri na [Commons: Papua New Guinea](https://commons.wikimedia.org/wiki/Category:Central_Province_(Papua_New_Guinea))) | malo | – |

Opomba: hlodi čez blato že so (`relief.logs` v `js/tracks/tapini.js`), zato jih ne predlagam. OSM in Commons za ta odsek nimata skoraj ničesar; več predlogov po virih ni mogoče.

## 11. Silkeborg, Danska (`silkeborg`)

**Zdaj:** rdeče-beli robniki, peščeni izletni pasovi, nizke ograje iz mreže, boksi, zid boksov z lovilno ograjo, portal, dve tribuni, TV stolpi, tri gomile, nasadi bora in smreke, resava.

**Prava proga (OSM, 70 m):** 16 kosov `raceway`, 18 ograj, 6 tribun, 9 peščenih površin, 5 grmišč, 2 resavi, 28 trat, arheološko najdišče.

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Stene iz starih gum pred ograjami** na zunanji strani ovinkov. | [Wikipedia: Jyllandsringen](https://en.wikipedia.org/wiki/Jyllandsringen) | malo | **da**: Kildare (skupni D) |
| 2 | **Število tribun po OSM** (6 tribun ali delov namesto 2). | OSM: `building=grandstand` 6× | malo | – |
| 3 | **Resa po letnem času** (avgust–september vijolična). | [Wikipedia: Calluna](https://en.wikipedia.org/wiki/Calluna) | malo | – |
| 4 | **Lovilne mreže tudi na zunanji strani hitrih ovinkov** (zdaj samo na zidu boksov). | Wikipedia, isto | malo | **da**: Kildare (skupni D) |
| 5 | **Danski znaki in zastave brez napisov** (opozorilni trikotnik z belim poljem). | [Wikipedia: Road signs in Denmark](https://en.wikipedia.org/wiki/Road_signs_in_Denmark) | malo | **da** (skupni C) |

---

## Skupni predlogi (prvi kandidati: ena koda izboljša več prog)

| Oznaka | Kaj | Proge iz te skupine | Cena | Opomba |
|---|---|---|---|---|
| **A** | **Električni drogovi z žicami** ob vaseh (betonski ali leseni po državi), instancirani | Ella, Canaries, Chamarel, Kanaba (Hakone že ima) | srednje (1–2 klica) | koda drogov je že v `js/world-realizem15-hakone.js`; samo v `world-prelaz.js` in `world-ella.js` |
| **B** | **Odvodnjavanje ob robu:** odprt betonski jarek, kamnita rigola, U-jarek z rešetko, prepusti s čelom | Canaries, Chamarel, Kanaba, Bâlea, Hakone, Ella (ima jarek) | srednje (1 klic, trak ob robu) | en trak v `PL_LOOK` z vrsto in barvo po proge |
| **C** | **Znaki po državi** (oblika, barva polja) za proge zunaj `world-prelaz.js` | Harju (rumeni trikotniki), Hakone, Silkeborg | malo | prelazi to že imajo v `PL_LOOK` |
| **D** | **Stene iz gum in lovilne mreže** na dirkališčih | Kildare, Silkeborg | malo | velja tudi za druga dirkališča (skupine 1, 3–6) |
| **E** | **Megla v dolini pod cesto** (ploskev oblaka pod robom, ne megla na cesti) | Bâlea, Ella, Tapini, Hakone, Kanaba | srednje (+1 klic) | dopolni dolino pod robom (`js/world-dolina-bt.js`) |
| **F** | **Kilometrski kamni** po državi | Bâlea, Ella, Llogara, Hakone | malo | `world-prelaz.js` že ima kilometre; oblika po državi |
| **G** | **Obrabljene oznake in krpe asfalta** | Llogara, Canaries, Kanaba, Ella | malo | samo tekstura ceste |

## Top 5 te skupine

1. **B – odvodnjavanje ob robu** (6 prog): največja razlika med pravimi gorskimi cestami v tropih in gorah in našim čistim robom. Srednja cena.
2. **Hakone – rumena sredinska črta in ogledala v ovinkih**: obe stvari takoj povesta »Japonska«, obe poceni.
3. **A – drogovi z žicami** (4 proge): koda že obstaja pri Hakone, samo razširitev.
4. **Kanaba – terase in evkalipti**: polja so zdaj ravne ploskve, prava pokrajina so stopnice po plastnicah.
5. **D – stene iz gum in lovilne mreže** (Kildare, Silkeborg in druga dirkališča): majhna cena, velja za vse kroge.
