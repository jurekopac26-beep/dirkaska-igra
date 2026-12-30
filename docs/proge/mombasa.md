# Mombasa, Kenija

[← Vse proge](../../README.md#proge) · proga `mombasa` (`js/tracks/mombasa.js`, okolica `js/world-mombasa.js`, podatki `js/data/mombasa.js`)

Mestna proga po današnjih cestah otoka Mombasa: od avenije v mestnem središču čez krožišče, ob starem delu mesta, pod zahodnim obzidjem stare portugalske trdnjave (16. stoletje, na koralnem grebenu nad kanalom) in po obalni cesti nad kanalom Likoni. Dirka meri 3,4 km, višine 7–27 m nad morjem. Ena karta, štirje načini vožnje kot na Chapman's Peaku: dirka s 13 avti, vožnja proti uri, dvoboj v prometu in beg pred policijo. V Keniji vozijo po levi.

- **Oblika proge:** sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/mombasa/config.json`; točka poti na cesti tik ob trdnjavi, da je ta pri ~33 % dirke), proga in podatki okolice iz `python3 -I tools/mombasa/build.py track world` (ne urejaj `js/tracks/mombasa.js` in `js/data/mombasa.js` ročno). Širine po pravih cestah, razširjene na dirkalno širino (8,8–12 m). Višine: Copernicus DEM GLO-30 brez krošenj (Meta / WRI) in stavb (OSM), zglajene.
- **Znamenitost:** trdnjava ob cesti (obris iz OSM), na HUD »Trdnjava« pri 1,10 km dirke; s kamere za avtom vidna pred ovinkom ob obzidju in med njim (kamera ovinka v meniju: »Ob trdnjavi«). Model je narejen v Blenderju (`tools/znamenitost/mombasa.py`, bpy iz pip) po obrisu iz OSM in višinah terena (`tools/znamenitost/mombasa-tla.mjs`): visoko poševno obzidje iz okraste koralne skale s štirimi bastijoni, hodnik in parapet z redkimi strelnimi linami, obokana vrata tam, kjer jih ima OSM (vozlišče `barrier=gate` v zarezi severozahodnega zidu), na dvorišču štiri bele stavbe z ravno streho po obrisih iz OSM (višin OSM nima, zato enotne pritlične); samo barve materialov, brez tekstur, napisov, zastav in kipov. Izvoz `assets/landmarks/mombasa.glb` (~11 tisoč oglišč) in daljna stopnja `mombasa-far.glb` (~1,4 tisoč oglišč) od 420 m naprej; nalaga ju skupni nalagalnik `js/znamenitost.js`, dokler se ne naložita, ostane preprostejša trdnjava iz `js/world-mombasa.js` (obzidje in iste štiri stavbe iz OSM, brez stražarnic).
- **Okolica (do ~60 m od ceste):** hiše in bloki po obrisih iz OSM in dodatni v pozidanih delih (svetle stene, ravne strehe), palme in drevesa na rdečkastih tleh, ločilne ograje mestnih cest, obala s kanalom in morjem do obzorja. Na tleh ob cesti po obrisih iz OSM (`js/world-mombasa-obcestje.js`, 22. 11. 2026; od 0,8 m za ograjo do 62 m od sredine ceste, 2 m od morja): šest parkirišč (površine OSM nima, zato obledel in krpan asfalt), trate parka pred trdnjavo, parka ob obali za ciljem in golf igrišča (s suhimi lisami) ter dva ribnika na golf igrišču; dovozne ceste do parkirišč po OSM (P0 in P5 brez poti v OSM: kratek dovoz od ceste) in bele črte parkirnih mest 2,5 × 5 m ob dovozih in robovih (OSM mest nima, zato približno; želja uporabnika 23. 11.); brez prog, zelenic in bunkerjev golfa, tabel parkirišč, spomenika in poti v parkih, ki jih OSM nima ali niso za risanje. Dodatne hiše se umaknejo s parkirišč, ribnikov in trat, drevesa in gledalci s parkirišč in ribnikov. Znotraj zanke ceste groba stopnja terena (brez lukenj daljnega kopnega). Dlje samo teren, morje in daljno kopno.
- **Imena na zaslonu:** samo zemljepisna in opisna (Mestno središče, Krožišče, Stolpnice, Stari del mesta, Trdnjava, Kizingo, Svetilnik, Obalna cesta, Golf igrišče, Kanal Likoni, Park ob obali); napisi preleta: Stolpnice, Trdnjava, Svetilnik, Kanal Likoni.
- **Približki:** enotna dirkalna širina, sredinska črta zaobljena v treh križiščih, kjer OSM zavije v nekaj metrih (čim manj, bližje OSM: polmer vsaj pol širine + ~2 m, v dvojnem zavoju pri ~400 m 12 m, črta največ ~4 m od OSM; odločitev 6. 12., izbira 2; `tools/mombasa/build.py` CORNERS; prej se je notranji rob prepognil in avte zaneslo s ceste), ograje namesto pravih robnikov, razporeditev dodatnih hiš in dreves, poenostavljena trdnjava (brez notranjih prostorov in topov).
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0); glej `README.md`, »Zasluge«.

## Raziskava za dodelavo (28. 11. 2026)

Po virih: OpenStreetMap (ODbL, pobrano 28. 11. 2026 prek `api.openstreetmap.org/api/0.6/map`), Copernicus DEM GLO-30, ESA WorldCover 2021, javni opisi (UNESCO WHC 1295, NGA Pub. 112 *List of Lights*). Razdalje so metri dirke od starta (d) in od sredine ceste.

- **Kraj in podnebje:** otok Mombasa na kenijski obali Indijskega oceana, 4° j. š.; vroče vlažno tropsko podnebje (savanska klima As po Köppnu, deževni dobi april–junij in oktober–november). Teren 7–27 m nad morjem (DEM), otok iz koralnega apnenca (»coral rag«), plitva rdečkasta peščena prst; ob obali nizka koralna stena nad kanalom.
- **Rastlinje:** kokosove palme, baobabi, mangovci in nim drevesa ob cestah (WorldCover: drevesa in pozidano; krošnje Meta/WRI 5–15 m).
- **Mestni del (0–1150):** OSM ima ob avenijah poslovne bloke tik ob pločniku: stolp s 16 nadstropji pri d≈330 (4 m od ceste) in stavba s 14 nadstropji pri d≈390 (3 m), krožišči pri d≈260 in d≈960. Med 410 in 1150 cesta teče po robu starega dela mesta (OSM: četrt pri d≈660; hindujski tempelj pri d≈600, 65 m, mošeja pri d≈650, 45 m — zunaj 60 m, zato samo kot ozadje). Stari del ima po javnih opisih (UNESCO) dvo- do trinadstropne hiše iz koralnega kamna z apnenim ometom, ravnimi strehami, rezljanimi lesenimi vrati in lesenimi balkoni.
- **Trdnjava (d≈1130–1300):** utrdba iz konca 16. stoletja (UNESCO WHC 1295), pred njo park (OSM, d≈1148, 9 m) in spomenik (d≈1058, 31 m; brez napisov in kipov ga ne rišemo). Krožišče pri d≈1317.
- **Kizingo in obala (1300–3400):** stanovanjska četrt Kizingo (d≈1737) z vilami in vrtovi; morje je pri d≈1300 še ~395 m stran (zato »Obalna cesta« pri 1340 ni točna), obala pride do ~20–80 m šele od d≈2280. **Svetilnik Ras Serani**: spodnji navigacijski svetilnik pri d≈2148, 36 m od ceste (luč 26 m nad morjem, hitro belo, doseg 8 milj; NGA Pub. 112), zadnji svetilnik (33 m) pri d≈2488 je 187 m stran. Golf igrišče d≈2418–2748 z ribnikoma (d≈2698, 23 m; d≈2748, 12 m), park ob obali za ciljem, kanal Likoni na jugu. Trajekt je več kot 740 m stran (ne rišemo).
- **Ceste (OSM):** secondary → trunk → tertiary ob starem delu → servisna cesta pod trdnjavo → residential → tertiary obalna cesta (en pas v vsako smer od d≈2140).
- **Pred dodelavo (slike `docs/slike/dodelava/mombasa-pred.webp`):** pri 640 m široki prazni peščeni robovi, hiše daleč zadaj (manjka ulična fronta starega dela); pri 2130 m suha tla s palmami, brez svetilnika. Moji odprti PR #1145 in #1174 (biketraveler) delata drobne predmete ob tleh 7–38 m; ta dodelava jih ne podvaja.
- **Narejeno v dodelavi (`dodelava/mombasa`):** ulična fronta d 280–1110 na obeh straneh (`js/world-mombasa.js`, 58 hiš): hiše tik za pločnikom, pravokotno na cesto, vrzeli tam, kjer pridejo stranske ulice iz OSM (`LD.streets` iz `build.py`); v središču 3–5 nadstropij, v starem delu (od d≈410) 2–3 nadstropja z apnenim ometom (kremna, oker, bleda), ravne strehe, lesena vrata na cesto in na ~60 % hiš lesen balkon v prvem nadstropju s streho. Spodnji svetilnik Ras Serani (OSM n1297508051) kot okrogel bel kovinski stolp ~12 m z galerijo in lanterno (javni seznami svetilnikov: bel okrogel kovinski stolp, 1902; NGA Pub. 112). S kamere za avtom ga skoraj ni videti: stoji 36 m levo od ceste, od zadaj ga zakriva stavba iz OSM. Nova imena na zaslonu in napisi preleta (zgoraj).

## Mesto ob cesti (21. 12. 2026)

Samo videz: sredinska črta, širine, ograje, podlage in fizika so iste (`tests/mombasa.test.js` primerja progo s stranskimi cestami in brez njih). Peščene cone in robniki proge (`gravelAt`, `curbAt`) niso premaknjeni.

- **Stranske ceste (OSM):** 30 pravih priključkov in križišč (`def.stranske`, `tools/cesta/izvoz.py`) z asfaltom, zaobljenimi vogali, prekinjeno robno črto in odprto ograjo z zaporami; prileganje podatkom OSM: mediana 0,3 m, 99 % do 3 m. `tools/mombasa/build.py` vrstice ohrani.
- **Krožišči (OSM):** pri d≈270 (pot 734532819) in d≈1290 (pot 26525638) je narisan tudi del kroga onkraj ograje (`RING` v `js/world-mombasa-obcestje.js`). Trate se umaknejo stranskim cestam.
- **Pločniki in robniki (približek):** v mestnem delu do d = 1350 m (`js/world-mombasa-mesto.js`): meter prahu ob asfaltu, nizek betonski robnik, za njim tlak vse do ograje, odprt pri stranskih cestah in krožiščih (tam ostane pesek). Samo videz: podlaga za avte je ista kot prej. OSM tu pločnikov nima vrisanih; širina, tlak in robnik so ocena.
- **Okna hiš (približek):** posamezna okna (1,2 × 1,3 m na ~3,5 m, po nadstropjih) namesto temnih pasov okoli cele hiše; obrisi in višine hiš so nespremenjeni.
- **Odločitev o pločniku (21. 12. 2026): B**, tlak do ograje (`docs/slike/dodelava/mombasa-plocnik.webp`; A je bil pas 2,2 m ob cesti, C samo pesek kot prej).

## Hiše in tla po odgovorih uporabnika (23. 12., kartica `mombasa-2312`)

- **Hiše 3:** hiše z ravno streho imajo obzidan rob strehe (štirje nizki zidci v barvi hiše), na strani proti cesti balkone v oseh oken od prvega nadstropja navzgor (plošča in zidana ograja) in hiše iz OSM lesena vrata. Hiše starega mesta obdržijo svoj leseni balkon. Koda: `js/world-mombasa-mesto.js` (`mombasaStresniRob`, `mombasaBalkoni`), klic v `js/world-mombasa.js` (`house`). Videz balkonov in vrat OSM ne opisuje: je izbira uporabnika, ne podatek iz vira.
- **Tla 3:** večinoma trava, rdeča zemlja samo v zaplatah; mestni prah je le še sled (`P.colFn` v `js/world-mombasa.js`). Raba tal ostaja po ESA WorldCover 2021.
- **Meritev** (`PERF_ONLY=mombasa node tests/browser/perf.test.mjs`): prej 155 klicev (največ 236), 326 tisoč oglišč (največ 402); potem 155 (236), 339 tisoč (417). Os, širina, trki in vožnja so enaki.

## Kotanja in ostanki popisa (23. 12. 2026, popis na #1627)

Razdalje so metri dirke od starta (d); L in D sta levo in desno v smeri vožnje. Fizika vožnje (koda) je ista; spremenjeni so podatki in videz.

- **Kotanja 270–510 m izravnana** (odločitev uporabnika: napaka višinskega modela, GLO-30 je med visokimi stavbami padel do 7,6 m pod cesto). V `tools/mombasa/mombasa.json` je `h` med d = 270 in 510 m ravna črta 24,5 → 24,3 m, v `tools/mombasa/dem.png` je zapolnjenih 33 celic kotanje; surovi `hRaw` je nedotaknjen, drugje na progi so višine iste (največja razlika zunaj odseka 0 m).

  | d (m) | 250 | 270 | 290 | 310 | 330 | 350 | 370 | 390 | 410 | 430 | 450 | 470 | 490 | 510 | 530 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | prej (m) | 24,1 | 24,5 | 23,3 | 20,9 | 18,5 | 16,9 | 17,1 | 18,3 | 20,2 | 21,1 | 21,5 | 22,4 | 23,6 | 24,3 | 24,7 |
  | potem (m) | 24,1 | 24,5 | 24,5 | 24,5 | 24,4 | 24,4 | 24,4 | 24,4 | 24,4 | 24,4 | 24,4 | 24,3 | 24,3 | 24,3 | 24,7 |

  Medalje znova izmerjene z isto vožnjo kot `tools/nova-proga.mjs --medalje`: spremenili sta se samo zimski vrstici (`MEDALS` v `tools/mombasa/build.py`: zima 95, 100, 107 s; zima v mokrem 116, 121, 130 s), druge so ostale.
- **Izpuščene stavbe iz OSM ob ograji:** od 29 stavb, ki jih je `js/world-mombasa.js` izpustil, ker njihov pravokotnik sega na progo, jih je 26 zdaj narisanih skrajšano, veliko poslopje pri 345–398 D pa po delih (spodaj): obris iz OSM (`bldOutline` → `LD.bldO`, 32 obrisov) se obreže na del, ki leži vsaj 2 m za ograjo, zunaj stranskih cest, krožišč in nasprotnega vozišča, in razdeli v največ tri pravokotnike (`World.ext.mombasaRez`; s poslopjem po delih skupaj 49 kosov; višine iz nadstropij OSM kot prej). Stojijo pri d ≈ 60 D, 208 D, 228 D, 240 L, 324 L, 332 D, 360 L, 396 L, 416 L, 436 L, 460 L, 580 D, 724 L, 812 L, 896 L, 908 D, 1092 L, 1248 L, 2016 D, 2052 L, 2336 D, 2408 D, 2504 D, 2552 D, 2584 D, 2604 D. Dve stavbi (v `LD.bld` 78 in 79) ostaneta izpuščeni: za ograjo od njunega obrisa ne ostane kos s stranico 4 m. Hiše ulične fronte se umaknejo, kjer zdaj stoji stavba iz OSM.
- **Deli poslopja 345–398 D:** namesto enega kvadra deli, kot jih ima OSM (`World.ext.mombasaDeli` v `js/world-mombasa-mesto.js`): relacija 19228874 (7 nadstropij), 19228872 in 19228871 (9 nadstropij), okrogla parkirna hiša 19228873 (9 nadstropij), ovoj 19228875 in trije povezovalni hodniki 19228870, 19228869, 19228868. Številke 19228871, 19228872 in 19228874 so v popisu zapisane kot poti; v OSM so relacije.
- **Nasprotno vozišče:** drugo vozišče dvopasovnice (OSM poti 734532813 do prvega krožišča ter 1253290435 in 99904261 za njim; `OPP` v `js/world-mombasa-obcestje.js`) je asfaltni pas onkraj ograje, brez črt in brez prometa. Levo je od −120 do ~196 m narisano celo (3,3–6,5 m za ograjo) in se pri 216–260 m steče v krožišče; desno je med 288 in 520 m viden pas 2,5–7 m za ograjo; med 536 in 576 m pot teče znotraj ograj proge, zato tam ni narisano nič. OSM širine nima: 3,5 m na vsako stran poti je ocena.
- **Ribnika (2622–2748 L):** namesto enobarvne ploskve slika vode (valovi) v zamolklo modrozeleni barvi, ob bregu 5 m pas temnejše vode. Barva je ocena (vir daje samo obris, OSM 458295171 in 458295172).
- **Vir:** OpenStreetMap (ODbL), glavni API, pobrano 23. 12. 2026; samo številke poti in relacij, brez imen.
- **Meritev** (`PERF_ONLY=mombasa node tests/browser/perf.test.mjs`): prej 155 klicev (največ 236), 339 tisoč oglišč; potem 156 klicev, 352 tisoč oglišč. Cel svet: 471 mrež, 865 tisoč oglišč (meja ~900 tisoč).
- **Posnetki:** `node tools/shot.mjs mombasa --m <d> --lezece --velika --pred 5d52bdd` pri 20 točkah (100–2740 m); po prvem krogu popravljeno: pločnik desno pri 288–576 m (nasprotno vozišče ga je izrinilo) in barva ribnikov (bila je turkizna).
- **Ostane odprto:** stavbi 78 in 79; črte in promet na nasprotnem vozišču; nočni golden (`tests/golden/proge/mombasa.json`, `tests/golden/perf.json`) se bo spremenil.

## Stavbe na nasprotnem vozišču (23. 12. 2026, pregled #2141)

- **Vir:** nasprotno vozišče je OSM pot 734532813 (`highway=secondary`, enosmerna, asfalt; širine in števila pasov nima, zato 3,5 m na vsako stran osi kot doslej). Obrisi šestih stavb so že v OSM bližje osi kot 3,5 m: `LD.bld` 32 (pot 543451554) 3,04 m, 39 (1004087536) 2,14 m, 41 (1004087538) 1,40 m, 49 (1004087552) 1,67 m, 50 (1004087553) 1,52 m; stavba 38 sega na asfalt za 0,15 m. Vir si torej sam nasprotuje (obrisi stavb so narisani čez vozišče).
- **Odločitev: rez, ne zožitev.** Z zožitvijo bi bilo vozišče ob štirih od petih stavb široko samo 2,8–4,3 m, kar za drugo vozišče glavne ceste ni verjetno; os in širina ostaneta, stavbe gredo skozi obstoječi rez (`World.ext.mombasaRez`, isto pravilo kot ob ograji: zunaj proge, stranskih cest, krožišč in 1,5 m od asfalta nasprotnega vozišča, največ trije kosi). Sprožilec: obris iz OSM (ali pravokotnik, če obrisa ni) se dotika asfalta (`naVozu` v `js/world-mombasa.js`, rob na 0,5 m).
- **Izid:** nobena stavba ni odstranjena. Stoji: 32 en kos 40,7 × 16,9 m (89 % tlorisa), 38 en kos (93 %), 39 trije kosi (465 od 709 m² obrisa iz OSM = 66 %; 27 % pravokotnika, ker je obris razčlenjen; sosednja stavba 40 v tem pravokotniku ni njen kos), 41 dva kosa (78 % obrisa, 56 % pravokotnika), 49 en kos (89 %), 50 en kos (83 %); preizkus meri delež obrisa; višina in barva kot prej. Cel tloris ostane zaprt za gledalce, drevesa in zapolnitev. Najbližji narisani tloris je 4,49 m od osi (prej 0,2 m).
- **Izmišljeni hiši:** dve hiši zapolnitve starega mesta (nista iz OSM; pri −74 in 16 m L) sta stali na istem asfaltu; prostora zanju tam ni, zato sta skriti kot zapolnitev na stranskih cestah (`fillOpp` v `stats`).
- **Drogovi zastavic (0–100 m L):** drog stoji 1,6 m za ograjo; kjer je tam asfalt nasprotnega vozišča, se pomakne proti ograji (do 0,4 m za njo). Pri ~98 in ~116 m L je že ograja sama na robu asfalta, zato tam droga ni.
- **Rob asfalta ob ograji (510–520 m D in povsod, kjer vozišče teče ob ograji):** rob je sledil razdalji do vzorcev proge in je bil nazobčan, kjer se ograja širi; zdaj sledi črti ograje (0,8 m za njo, `fBar` v `js/world-mombasa-obcestje.js`). Vozišče se pri 536–576 m še vedno konča ob ograji, ker pot tam teče znotraj ograj proge (dirkalna cesta in ograja ostaneta).
- **Preizkus:** `tests/browser/mombasa-stavbe.test.mjs` (zgrajen svet: noben tloris bližje kot 3,5 m osi, tudi skrajšani in ravnina 270–510 m; šest stavb stoji) in točka 6 v `tests/mombasa.test.js`. Tlorise daje svet v `Render.world.tlorisi`.
- **Nespremenjeno:** dirkalna cesta, višine, ograja, trki, medalje; število dreves, gledalcev in skal.

## Druga faza: bližje resničnosti (23. 12. 2026)

- **Pregled:** cela proga v pogledu za avtom na 34 mestih (0–3300 m po 100 m, `node tools/shot.mjs mombasa --m <d> --lezece`), povečano pri 1000, 1300, 1900, 2400, 2500 in 2700 m; primerjano s svežim izsekom OSM (glavni API, 23. 12. 2026) in z višinami (`h` proti `hRaw` v `tools/mombasa/mombasa.json`). Lukenj, lebdenja, prekrivanja in dreves na cesti ni.
- **Popravljeno (po viru): dve novi stavbi iz OSM.** Po zajemu podatkov so bile 26. 11. 2026 v OSM dodane štiri stavbe pri 925–940 m L; dve imata del bližje kot 60 m od osi (pravilo `tools/proga-podatki.py`) in sta dodani na konec `bld` v `tools/mombasa/mombasa.json` (`LD.bld` 120 in 121; številke starih stavb ostanejo): pot 1584897897 (24,2 × 5,3 m, 49 m od osi) in 1584897898 (10,5 × 6,3 m, 53 m od osi), obe `building=yes` brez višine. Zapis je izračunan z istimi funkcijami kot orodje; `js/data/mombasa.js` je ustvarjen z `build.py track world` in se razlikuje samo v `bld`.
- **Ujema se z OSM, brez spremembe:** šest parkirišč; ribnika pri 2706 in 2750 m L (`golf=water_hazard`, poti 458295171 in 458295172; ribnik do ograje pri 2700 m je po viru); zid 1393460504 (346 m D); dovoz čez golf z zaporo pri 2500 m L. Sprememba oznak trdnjave (pot 94444068, 24. 11. 2026) na igro ne vpliva.
- **Višine:** `h` se od `hRaw` po 100 m razlikuje do ±1 m; več samo pri −120 m (+5,2 m, začetek pred startom), 380 m (+8,6 m, kotanja, izravnana v prvi fazi), 1080 m (+1,5 m) in 1380 m (+1,8 m). Profil ceste se ne spreminja.
- **Dokaz, da proga ostane:** `js/tracks/mombasa.js` se po `build.py track world` ni spremenil (os, širine, višine, rob trka, medalje); `js/world-mombasa*.js` niso spremenjeni.
- **Meritev:** 156 klicev risanja (največ 236), 352 tisoč oglišč na sliko, enako kot prej.
- **Posnetki:** veja `slike/mombasa-faza-2` (`stavbi-900m-primerjava.png`: nova stavba levo zgoraj; drobne razlike ob robu ceste so drugačen razpored madežev na pesku, ker se z dvema stavbama premakne naključno zaporedje).

### Vprašanja (slike na veji `slike/mombasa-faza-2`) – odgovorjeno 23. 12. 2026, glej »Tretja faza«

1. **Koleno betonske ograje na notranji strani ostrih ovinkov** (`koleno-1000m-d.png`, `koleno-1300m-l.png`): pri 1005–1011 m D (do 1,1 m), 251–253 m L (0,7 m) in 1297–1299 m L (0,3 m) gre rob trka (`T.bl`/`T.br`) za kratek kos nazaj in ograja, ki ga riše natančno, ima koleno. Možnosti: **A** pusti (ograja = rob trka); **B** zgladi rob trka na teh treh mestih za največ 1,1 m, ograja mu sledi (sprememba roba trka, zato potrebuje »ok«); **C** zgladi samo sliko ograje (vidna ograja bi bila do 1,1 m stran od roba trka). **Priporočilo: B.** Možnost C je bila preizkušena in umaknjena: isti postopek bi pri 962–984 m L zravnal namerno nišo roba trka (ograja 8,8 m stran od roba).
2. **Novi stavbi onkraj 60 m** (poti 1584897899 in 1584897900, 64 in 68 m L pri 925–940 m): pravilo zajema je 60 m. **A** pusti (priporočeno, s proge se skoraj ne vidita); **B** dodaj kot izjemo.
3. **Siva pot pod drevesom pri 2400 m L** (`pot-2400m-l.jpg`): kratek siv pas v travi se konča ~10 m pred ograjo. Vira zanj nisem preveril. **A** pusti (priporočeno, dokler vir ni preverjen); **B** naslednja seja preveri v OSM in ga podaljša ali odstrani.

- **Ostane odprto iz prve faze:** stavbi `LD.bld` 78 in 79; črte in promet na nasprotnem vozišču; popis navaja, da je cesta pri 1335–1365 in 1650–1875 m 3–6 m pod GLO-30 (model s krošnjami; profil je del fizike in ostane).

## Tretja faza: odgovori uporabnika (23. 12. 2026)

- **Koleno ograje (izbira: zgladi, rob trka se premakne).** `wide` v `js/tracks/mombasa.js` (predloga v `tools/mombasa/build.py`) premakne 52 od 1819 vzorcev roba; os, širine ceste, višine, niša pri 962–984 m L in vsi drugi vzorci so enaki (primerjava `T.bl`/`T.br`/osi pred in po). Koordinate so +0,3 m, ker `T.idx` zaokroži navzdol.

| Mesto | Vzorci | Največji premik | Primer (razdalja od osi) | Izid |
|---|---|---|---|---|
| 251 m L | 238–262 m | 0,69 m | 244 m: 16,17 → 16,86 m; 258 m: 17,37 → 16,72 m | na sliki gladek vogal brez kolena |
| 1005 m D | 984–1020 m | 1,10 m | 992 m: −1,10 m proti cesti; 1010 m: +0,90 m od ceste | na sliki čist vogal, stopnice ni več |
| 1297 m L | 1268–1308 m | 0,30 m | 1282 m: −0,24 m; 1294 m: +0,30 m | na sliki čist vogal, zavihek na konici manjši |

- **Popravek po neodvisnem pregledu (23. 12. 2026).** Prva različica (`a7d783d`) je pri 1005 m D pustila stopnico in rob, ki še teče nazaj (do 0,30 m; tu je pisalo, da ne teče več), pri 1297 m L pa je bil lom ostrejši kot prej (94° → 117°). Zdaj je rob v istih mejah najkrajša možna črta, zato gre ograja naravnost v vogal:

| Mesto | Dolžina roba prej → `a7d783d` → zdaj | Največji lom | Največji tek nazaj |
|---|---|---|---|
| 251 m L (238–262 m) | 88,45 → 88,37 → 88,37 m | 147° → 180° → 180° | 0,72 → 0,76 → 0,76 m |
| 1005 m D | 110,12 → 110,52 → 108,96 m | 154° → 84° → 168° | 0,39 → 0,30 → 0,40 m |
| 1297 m L | 84,08 → 84,08 → 83,69 m | 94° → 117° → 170° | 0,37 → 0,34 → 0,34 m |

- **Zakaj je lom v številkah velik:** pri vogalu se nekaj vzorcev zloži nazaj na isto črto ograje (loma blizu 180°), kar se na sliki vidi samo kot kratek konec zidu (do ~1 m pri 1005 m D). Najmanjši lom v potrjenih mejah (57° pri 1005 m D, 54° pri 1297 m L) je preizkušen v igri in na sliki slabši: pri 1005 m D globlja stopnica, pri 1297 m L daljši kljun. Brez teka nazaj v mejah 1,1 in 0,3 m rešitve ni (iskanje v oknih do ±20 vzorcev).
- **Stavbi 1584897899 in 1584897900 (izbira: ne dodamo):** brez spremembe.
- **Siva pot pri 2400 m L (izbira: preveri in podaljšaj ali odstrani):** v OSM je pot 458295170 čez golf igrišče; stranska cesta pri 2501 m L je bila odrezana pri 64 m in zdaj teče do svojega konca v zemljevidu (202 m; `podaljsaj` v `tools/cesta/izvoz.py`). Rob trka in os sta v vseh 1819 vzorcih enaka.
- **Stranski učinek (samo videz):** naključno zaporedje se premakne, zato so madeži na tleh, grmi in balkoni ene hiše levo pri 232–240 m drugačni.
- **Posnetki pred/po:** veja `slike/mombasa-faza-3`.
- **Golden:** osvežiti je treba samo eno dirko, `mombasa/cs` v `tests/golden/proge/mombasa.json` (zmagovalni čas enak, 86,88 s; spremeni jo premik roba trka, pred njim je bila enaka). Druge štiri dirke, sedem voženj v `golden.test.js` in dirke na 77 drugih progah so enake. Do osvežitve je `races.test.js` pri tej dirki rdeč.
- **Meritev:** 155 klicev risanja (največ 235), 350 tisoč oglišč na sliko (največ 422 tisoč); prej 156, 236 in 352 tisoč.

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: odseki, ki so bili ožji od 9 m, so zdaj široki 9 m; sredinska črta je enaka, ograje ob razširjenih odsekih so ostale na svojem mestu, kjer je bilo prostora.

## Tretja faza: pregled po vsej progi (23. in 24. 12. 2026, postopek na #2098)

- **Pregled:** posnetki za avtom na ~50 m v obe smeri (136 podnevi, 9 v dežju, 9 ponoči), primerjava stranskih cest z OSM. Višine niso merjene znova (primerjava z GLO-30 je v popisu iz prejšnjih faz).
- **Popravljeno, pesek v zobcih na asfaltu za ograjo** (očitna napaka v risanju), dva vzroka:
  1. Bankina je segala do 3,2 m za ograjo in ležala do 8 cm nad asfaltom nasprotnega vozišča, dovozov in parkirišč. Kjer je tam položen asfalt, gre njen zunanji rob zdaj pod tla 1,4 m za ograjo (`vergeRis` v `js/world-mombasa.js`, `polozeno` v `js/world-mombasa-obcestje.js`).
  2. Rob parkirišč je sledil stopničasti razdalji do ograje (najbolj viden desno pri 1034–1100 m). Zdaj sledi črti ograje, kot nasprotno vozišče (`fBar`). Zapora za rastline ostane po starem robu, sicer se premešajo vse rastline za tem mestom.
- **Meritev:** bankina nad asfaltom prej v 3332 od 4069 točk, zdaj v 421 od 4180; večji ostanki so ustja stranskih cest (asfalt na asfaltu), drugje do 5 cm. Skoki roba asfalta nad 0,3 m: prej 18, zdaj 4 (258, 942, 1004 in 1302 m, ob ustjih). Os, višine, širina in rob trka so v vseh vzorcih enaki, drevesa, robne rastline in gledalci prav tako.
- **Preverjeno, ni napaka:** kratka pot s kavljem pri 1162 m L (OSM 1023253389 se tam res konča); balkoni so na pregledanih posnetkih pripeti na stene (v kodi ni preverjeno).
- **Ostane odprto:** stavbi `LD.bld` 78 in 79; črte in promet na nasprotnem vozišču; raven konec tlaka pri 1350 m (približek).
- **Risanje** (telefon, prej in zdaj enako): povprečno 136 klicev na sliko (največ 209), 305 tisoč oglišč (največ 360 tisoč).
- **Posnetki pred/po:** veja `slike/mombasa-faza-3-2412`. Novega vira ni.
- **Golden:** ta pregled spremeni samo svet (`world` v `tests/golden/proge/mombasa.json`: mreži asfalta in bankine; `world.test.mjs` je bil pri progi rdeč že pred tem, od prejšnjih faz). Os in rob trka sta enaka, zato se vožnja in dirke ne spremenijo (golden dirk tu ni pognan). Osveži ga nočni golden.

## Otoček v kanalu (24. 12. 2026, pregled P307)

- Pri 3156 m levo je iz morja gledal otoček, ki ga v OpenStreetMap ni: dlje kot 25 m od obalne črte je o morju in kopnem odločal višinski model, njegov šum (0,6–1,3 m) pa je dal 46 celic kopnega na morski strani, 25–39 m od obale. Do 48 m od črte na njeni morski strani zdaj šteje kot morje vse pod 2 m (`seaD` v `js/world-mombasa.js`).
- Samo videz: os, širina, višine, rob trka in tla do 24 m od osi so enaki kot prej. Preverja `tests/mombasa.test.js`. Novega vira ni.

## Videz 25. 12. 2026 (razlike od resničnega kraja, od najbolj vidne)

Fizika, potek ceste in širine so nespremenjeni. Odprto licenciranih fotografij ni bilo mogoče pogledati (omrežje seje jih ne dovoli); podlaga so OSM in dejstva iz javnih opisov (spodaj).

| Razlika | Vir | Popravek |
|---|---|---|
| hiše v sedmih pastelnih barvah | odredba okrožja 2018: v središču bele stene, modra na robovih in nad okni; veliko hiš prebarvanih, ne vse (sodni spor, izid ni preverjen) | približno tri četrtine sten belih in krem; modra na delu belih hiš do 410 m (delež je ocena) |
| vse ravne strehe enake, kremne | stari del: plošča ali nizka pločevinasta streha, oboje za zidcem | pločevina na delu manjših hiš; ton betona in delež sta oceni, vira za barvo ni |
| sivi pločniki | rdeči tlakovci na mestnih pločnikih | rdečkast tlak; obseg po izbiri uporabnika (B) ostane |
| ob obali gol pesek | s palmami obdano, tlakovano sprehajališče do golf igrišča | tlak na morski strani 2800–3400 m in vrsta palm za ograjo (razmik je ocena) |
| ob cesti po 1350 m širok pesek | »Tla 3« (večinoma trava) | trava v zaplatah čez bankino do ograje |
| ribnika z risanimi valovi | OSM: vodna ovira golf igrišča | mirna temna voda brez vzorca |

Ostane: uličnih svetilk, dreves in drogov OSM tu nima, zato niso dodani; pusto zelenje ob obali, oblika krošenj in robnik na koncu tlaka so v drugem krogu (spodaj).

Viri (samo dejstva, brez prenosa besedil ali slik): bele stene z modro v središču ([Nation](https://nation.africa/kenya/counties/mombasa/paint-town-houses-white-orders-mombasa-county-20600), [Standard](https://standardmedia.co.ke/counties/article/2001287784/court-stops-painting-of-buildings-in-mombasa)), rdeči tlakovci na pločnikih ([Nation](https://www.nation.co.ke/counties/mombasa/Artificial-grass-make-Mombasa-green/1954178-4715226-99mxdcz/index.html)), sprehajališče s palmami ob obali ([Kenyans](https://www.kenyans.co.ke/node/58323)), strehe starega dela ([World Architecture](https://worldarchitecture.org/architecture-projects/hefgh/old-town-mombasa-mud-project-pages.html)).

## Videz, drugi krog (25. 12. 2026)

Os, širine, višine tal, rob trka in mesta vseh 1144 dreves in grmov so enaki kot prej (primerjava zgoščenih vrednosti). Strani virov so bile prebrane samo v povzetkih iskanja, ne v celoti.

| Razlika | Vir | Popravek |
|---|---|---|
| palme z osmimi ravnimi listi, krošnja ~5 m | kokosova palma: krošnja 8–9 m, listi 4,5–5,5 m, sivorjavo deblo 30–40 cm | deset lokastih, nazobčanih listov v dveh legah, krošnja ~8 m, vitko ukrivljeno deblo (pravih listov je 30–35; manj zaradi risanja) |
| baobab z ravno ploščo listja | baobab: močno nabreklo gladko sivo deblo, debele veje | nabreklo deblo, pet debelih vej, šop listja na koncu vsake |
| senčna drevesa kot ena oglata krogla | vira za vrsto dreves ob tej cesti ni: **ocena** | krošnja iz štirih grud na razvejanem deblu |
| tlak pri križiščih odrezan brez robnika | posledica igre, ne kraja; oblika robnika je **ocena** | robnik gre tudi čez 32 koncev tlaka |
| obala gola, skale oranžne | dvignjen koralni apnenec, nizek klif ob kanalu; obiskovalci sedijo na koralni skali | sive skale in 198 nizkih plošč med njimi (gostota je ocena) |

Ostane, od bolj do manj vidnega: velike prazne ravne strehe prvega kilometra (vira za zbiralnike vode ali drugo opremo v Mombasi ni najden); nasprotno vozišče brez črt (OSM 734532813 nima podatka o pasovih); ulične svetilke in drogovi (v OSM jih ob progi ni); raven konec tlaka pri 1350 m; stavbi `LD.bld` 78 in 79.

Ves svet: 899 tisoč oglišč (prej 878 tisoč). Risanje na telefonu: povprečno 140 klicev na sliko (največ 201), 373 tisoč oglišč (največ 433 tisoč; meja proge 438 tisoč). Golden (`world`) osveži nočni krog.

Viri (samo dejstva): kokosova palma ([Agroforestry](https://webarchive.library.unt.edu/web/20090116112216/http:/www.agroforestry.net/tti/Cocos-coconut.pdf), [NParks](https://www.nparks.gov.sg/florafaunaweb/flora/5/6/5618)), baobab ([World Agroforestry](https://apps.worldagroforestry.org/usefultrees/pdflib/Adansonia_digitata_KEN.pdf), [SANBI](https://pza.sanbi.org/node/9652)), koralni apnenec ([VLIZ](https://www.vliz.be/imisdocs/publications/ocrd/246208.pdf), [GSA](https://gsa.confex.com/gsa/inqu/webprogram/Paper52782.html)), klif in koralna skala ob obalni cesti ([Standard](https://www.standardmedia.co.ke/article/2001470553)).

## Videz, tretji krog (25. 12. 2026)

OSM do ~62 m od ceste je bil primerjan znova: stavbe, zidovi, ulice in krožišča so že narisani. Ostala je ena razlika, vidna skoraj ves čas vožnje.

| Razlika | Vir | Popravek |
|---|---|---|
| sredinska črta povsod bela | kenijski priročnik za projektiranje cest, del 5b »Road Markings« (2009): na dvopasovni cesti, široki vsaj 5,5 m, je sredinska črta rumena, robni sta beli; enosmerne ulice po OSM (`oneway`) | rumena na dvosmernih odsekih 576–930, 1002–1212, 1230–1290 in od 1326 m do konca; drugje loči pasova iste smeri in ostane bela (`mombasaCrta` v `js/world-mombasa-mesto.js`); obrabljen ton je **ocena** |

Lega, širina in prekinitve črte, os, širine, tla in drevesa so nespremenjeni. Priročnik je bil prebran samo v povzetku iskanja (omrežje seje strani ne dovoli); nekateri drugi opisi navajajo belo črto, upoštevan je uradni priročnik. Mejo barv na narisani cesti preverja `tests/browser/mombasa-stavbe.test.mjs`.

Ostane: zbiralniki vode na strehah, barvani robniki in svetilke (vira za to cesto ni); nadstrešek OSM 1482048866 (1224 m, 53 m levo) je narisan kot zaprta hiša; stavba OSM 543451531 (488 m, 36 m desno) ima v viru 12 nadstropij na 4 × 2,5 m, verjetno napaka vira.

Viri (samo dejstva): [Road Design Manual, Part 5b](https://transport.go.ke/sites/default/files/2023-07/Part%205b%20-%20Road%20Markings.pdf), © avtorji OpenStreetMap (ODbL).

## Videz, četrti krog (26. 12. 2026)

| Razlika | Vir | Popravek |
|---|---|---|
| okna starega mesta brez polken | World Architecture: v starem mestu lesena okna s polkni, apneni omet | lesena polkna na oknih hiš med 410 in 1110 m, na stenah do 70 m od ceste; delež zaprtih oken (~polovica) in barve so **ocena** |
| stene hiš prečiste | Nation: hiše na obali, tudi v Mombasi, so vlažne in progaste od plesni | temni madeži izpod roba strehe na stenah do 70 m od ceste; gostota, dolžina in temnost so **ocena** |
| nizke betonske ograje povsod istega, čistega tona | SciDev: alge in plesen na poroznem betonu v tropih (splošno, ne za to cesto) | sivozeleno umazani odseki; dolžina in temnost so **ocena** |
| tlakovec pločnika kot plošče ~0,6 × 0,9 m | concrete.co.ke, Capital Blocks: v Keniji so v rabi majhni betonski tlakovci (»cabro«) | kocke ~0,2 × 0,3 m; mera je **ocena**, vira za ta pločnik ni |

Os, širine, tla in rob trka so nespremenjeni. Okna so izpuščena na 201 steni, ki je s ceste ni videti.

Ostane: kar je našteto v tretjem krogu, in preostre rožnate in oker krpe v travi (rišejo jih skupne datoteke, zapisano na #2308).

Ves svet: 892 tisoč oglišč (prej 899 tisoč). Risanje na telefonu: povprečno 140 klicev na sliko (največ 199), 372 tisoč oglišč (največ 436 tisoč; meja proge 438 tisoč): za naslednji krog skoraj ni rezerve. Golden (`world`) je treba osvežiti po združitvi.

Viri (samo dejstva, prebrana v povzetkih iskanja, ne na celih straneh): [World Architecture](https://worldarchitecture.org/architecture-projects/hefgh/old-town-mombasa-mud-project-pages.html), [Nation](https://nation.africa/kenya/climate/how-modern-renovations-are-turning-coastal-ancient-homes-into-heat-traps-8448428), [SciDev](https://www.scidev.net/global/?p=42340), [concrete.co.ke](https://concrete.co.ke/?p=5355), [Capital Blocks](https://capitalblocks.com/paving-blocks-kenya/).

## Videz, šesti krog (26. 12. 2026)

Številka sledi nalogi; opis petega je zgoraj pod »četrti krog«. OSM do ~62 m od ceste je bil primerjan znova.

| Razlika | Vir | Popravek |
|---|---|---|
| peščen pas med asfaltom in robnikom v mestu in ob sprehajališču | OSM: vozišče je tlakovano (`surface=paved`, `asphalt`) do ~291 m, na ~1190–1239 m in od ~1320 m naprej, tudi ob sprehajališču; na ~291–1190 m in ~1239–1320 m oznake `surface` ni, tam je siv pas **ocena** | siv, prašen pas brez krp zemlje (`mombasaBankina`, `naTlaku`); oznaka velja za vozišče, ne za pas ob njem; ton je **ocena** |
| peščeni trikotniki, kjer je tlak pri križiščih odrezan | isto | isti sivi ton |
| bankine zunaj mesta povsod peščene | WorldCover (celice 10 m, vzorci 9 in 12 m od osi): trava prevladuje šele na ~2800–3400 m (približno polovica); na ~1350–2800 m so pretežno pozidano in drevesa, zato je trava tam **ocena** | trava, pesek samo ob robu asfalta in v krpah; delež je **ocena** povsod |
| debla baobabov pretemna | World Agroforestry, SANBI: gladko sivo deblo | svetlejše sivo deblo |
| nadstrešek pri 1224 m narisan kot zaprta hiša | OSM 1482048866, `building=roof`, 19,7 × 4,3 m | odprta streha na desetih stebrih (`mombasaNadstresek`); višina 2,8 m in razmik stebrov sta **oceni** |

Os, širine, tla in rob trka so nespremenjeni.

Ostane: rožnate in oker krpe v travi zunaj mesta (rišejo jih skupne datoteke); zbiralniki vode na strehah, barvani robniki in svetilke (vira za to cesto ni); stavba OSM 543451531.

Ves svet: 861 tisoč oglišč (prej 893 tisoč, isti način štetja). Risanje na telefonu: povprečno 139 klicev na sliko (največ 199), 361 tisoč oglišč (največ 429 tisoč; meja proge 438 tisoč). Golden (`world`) je treba osvežiti po združitvi.

Viri (samo dejstva): © avtorji OpenStreetMap (ODbL), ESA WorldCover, baobab ([World Agroforestry](https://apps.worldagroforestry.org/usefultrees/pdflib/Adansonia_digitata_KEN.pdf), [SANBI](https://pza.sanbi.org/node/9652)).

## Videz, sedmi krog (27. 12. 2026)

Zadnji pregled iz kamere za avtom (18 mest, vsakih ~150 m in 1200 m). Novih virov ni; vsi toni in vzorci v tem krogu so **ocena** in ne trditev o tem, kakšna je posamezna stavba.

| Najšibkejše mesto | Popravek |
|---|---|
| rožnate in oker krpe zemlje z ostrim robom, v mestu in na bankinah | rob krpe ima barvo tal pod njo, sredina je na pol poti do njih (`mehka` v `js/world-mombasa.js`); oglišč ni več |
| rumena krpa na tlaku pri 1200 m | krpe se tlaku izognejo z 1,9 m rezerve (`naTlaku`) |
| velike ravne strehe v enem tonu | streha nad 90 m² v 12 poljih (nad 400 m² v 18) z zračenimi lisami in temnejšim robom (`mombasaStreha`) |
| tlak povsod enako rdeč | prah ob robniku in obledele lise (`mombasaPlocnik`) |
| baobabi kot gladek stožec s kroglami | nagubano deblo s temnejšim dnom, sploščena in nepravilna krošnja (`moTreeGeo`) |
| balkoni kot bele police | temnejša plošča in senca na steni (`mombasaBalkoni`) |
| okna brez globine | preliv v šipi (`mombasaOkna`) |
| rumena črta preveč živa | obledela rumena |
| bankine v pasovih | mirnejši pesek ob asfaltu, bolj neenakomerna trava (`mombasaBankina`) |

Preverjen sklep NE pregleda prejšnjega kroga: zadeval je navedbo virov za siv pas in travnate bankine. Tabela šestega kroga zdaj loči, kaj pove OSM (`surface` na delih) in WorldCover (trava šele od ~2800 m) in kaj je **ocena**.

NIZKA, stoječ avto, isti stroj, mediana časa slike (21 slik na mesto, izmenično prej in potem; programsko risanje, zato velja samo primerjava):

| Mesto | prej | potem | klici | oglišča |
|---|---|---|---|---|
| 200 m | 88,3 ms | 86,6 ms | 104 → 105 | 343 → 360 tisoč |
| 650 m | 76,6 ms | 81,5 ms | 118 → 118 | 393 → 395 tisoč |
| 1250 m | 93,9 ms | 88,8 ms | 114 → 115 | 379 → 382 tisoč |
| 2000 m | 71,9 ms | 72,8 ms | 103 → 103 | 388 → 393 tisoč |

Vožnja po celi progi na telefonu (`perf`): povprečno 140 klicev na sliko (prej 139), največ 199; 363 tisoč oglišč (prej 361 tisoč), največ 429 tisoč (nespremenjeno; meja proge 438 tisoč). Ves svet: 872 tisoč oglišč (prej 861 tisoč). Golden (`world`) je treba osvežiti po združitvi.

Ostane: sedlo ograje pri ~950 m levo (rob trka, se ne spreminja), oster prehod trave za ograjo pri 2600 m levo. Os, širine, tla in rob trka so nespremenjeni.
