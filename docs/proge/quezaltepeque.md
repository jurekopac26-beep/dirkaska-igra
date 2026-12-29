# Quezaltepeque, Salvador

[← Vse proge](../../README.md#proge) · proga `quezaltepeque` (`js/tracks/quezaltepeque.js`, okolica `js/world-quezaltepeque.js` na skupnem graditelju `js/world-rbring.js`; načrt v [`docs/nove-proge-1-0.md`](../nove-proge-1-0.md), linija A)

Dirkališče v gričih med Quezaltepequejem in San Juan Opicom severozahodno od San Salvadorja, v pravi postavitvi in pravem merilu: **3,22 km** (3.219 m na naši črti; uradno 3,21 km), v smeri urinega kazalca, **3 krogi**, z boksi in ciljno črto po OSM. Okoli 500 m nad morjem (višine v krogu 502–519 m, največ 6 % naklona), 11 ovinkov (8 desnih, 3 levi), najožji je ostri desni (8. ovinek, polmer ~21 m); v drugi polovici kroga trije lasnični.

- **Krog:** s ciljne ravnine (glavna tribuna levo, boksi desno) v **desni na koncu ravnine** (1. ovinek), **dva desna** (2. in 3.), **desni pred levimi** (4.), **dolgi levi pri tribuni** (5.), **levi in desni** (6. in 7.), **ostri desni** (8.), **ravnina ob lavi**, **dolgi lasnični** (9.), **levi lasnični** (10.) in **zadnji lasnični** (11.) na ciljno ravnino.
- **Cesta in boksi:** asfalt z rdeče-belimi robniki; asfaltne izletne cone z naslikanimi imeni krajev (QUEZALTEPEQUE, EL SALVADOR, OPICO), drugod pokošena trava. Ograje so več kot 3 m od roba ceste na 93 % kroga (najmanj 2,5 m ob zidu boksov). Boksarska steza desno od ciljne ravnine, 13 boksov in jambori z modro-belimi zastavami.
- **Okolica (do ~60 m od ceste):** zelen hribovit svet: trate z rjavkastimi, bolj golimi mesti (lega po satelitu), gosto grmičevje, gaji listavcev in palm (po rabi tal in višini krošenj), levo od 290 do 900 m in od 1200 do 1340 m stara lava (razbita siva in rjavkasta skala z nizkim grmovjem). Tri tribune za ograjo (QUEZALTEPEQUE s streho ob ciljni ravnini, OPICO, LA LIBERTAD), 18 stavb in servisne ceste iz OSM, table s kraji (Quezaltepeque, Opico, Apopa, Nejapa, Lourdes, El Playón …), krave in čaplje na travnikih.
- **Dlje od ceste** (poceni za telefon): teren iz višin in obzorje v desetih obročih do ~11,5 km (griči doline in ognjenik nad San Salvadorjem); morja s proge ni videti.
- **Imena in komentator:** poleg enajstih ovinkov še **pogled na ognjenik** (za 1. ovinkom cesta pelje proti jugovzhodu, naravnost proti ognjeniku), **razgledna točka** (odprta tribuna na bregu pred zadnjim lasničnim), **uvoz v bokse** in **glavna tribuna**; vsako ime ima tri vrstice komentatorja. Lastne vrstice za uvod, štart in dež (`comm`) ter prelet s petimi kraji (`fly`).
- **Imena:** samo zemljepisna (mesta, vasi, lavino polje, pokrajina, država) in opisna. Imen dirkališča, podjetij, sponzorjev in prireditev v igri ni.
- **Stranske ceste:** servisne in neklasificirane ceste so preproste površine na terenu brez črt, za ograjami (dostopi do tribun in boksov). Podlaga servisnih cest (21. 12.) je po oznaki `surface` iz OSM (`sk.svs`): 3 od 12 so tlakovane, 5 neutrjenih (zemlja), 4 brez oznake ostanejo asfalt.
- **Približki:** višine so iz satelitskega modela, od katerega sta odšteti višina krošenj in stavb, zglajene in omejene na 6 % naklona. Stavbe so po tlorisu iz OSM (brez velikih hal nad 100 m); nizka dvokapna pločevinasta streha z napuščem, okna in vrata (21. 12.) so **predpostavka** po preprosti gradnji v državi, ker OSM zanje tu nima oznak. Razgledni stolp ostane, kot je bil. Lava je iz OSM (gola skala) in rabe tal; višina in velikost skal, vrste in oblike grmov so predpostavka (glej 25. 12. spodaj).
- **Viri:** © OpenStreetMap (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021, višina krošenj Meta in WRI (glej »Zasluge« v `README.md`). Orodji: `tools/proga-podatki.py` (nastavitve `tools/quezaltepeque/config.json`) in `tools/quezaltepeque/build.py`.
- **Test:** `tests/quezaltepeque.test.js` (ime, dolžina, smer in zavitost, ovinki po vrsti in smeri, najožji 8. ovinek, razdalja med kraki, višine in nakloni, boksi, izletne cone, tribune za ograjo, teren, raba tal in lava, stavbe in servisne ceste, obzorje, imena, dirka v suhem in v dežju).

## Raziskava kraja

- **Ognjenik:** San Salvador (domače ime tudi Quezaltepeque) stoji ~10 km jugovzhodno od dirkališča. Najvišji vrh je El Picacho (~1.960 m), osrednji stožec Boquerón (~1.890 m) ima velik krater. Zadnji izbruh je bil leta 1917 (junij–november, VEI 3): lava je iz razpoke na severnem pobočju tekla proti severu in pretrgala železnico jugozahodno od Quezaltepequeja, jezero v kraterju je izparelo (Smithsonian GVP, USGS, Wikipedija). Ali je gola skala ob ravnini za 8. ovinkom (OSM) prav ta tok, viri ne potrjujejo; v igri je le »stara lava«.
- **Obzorje:** do 28. 11. je bilo obzorje ravno, ker je zapis višin segal le do 510 m n. m. (pod 518 m ciljne črte) in so bili vsi vrhovi odrezani. Zdaj ima obzorje svoj spodnji rob in korak (380 m, po 7 m), zato se ognjenik na jugovzhodu dvigne do ~1.950 m (Copernicus DEM).
- **Podnebje in rastje:** tropska savana z deževno dobo od maja do oktobra; ob progi trate, grmovje, gaji listavcev in palm (raba tal ESA WorldCover, višina krošenj).
- **Letni časi (5. 12.):** dolina leži na 13,8° S in ~450 m: deževna doba (maj–oktober) je v igri poletje in jesen (zelena), suha doba (november–april) zima: trava, grmovje, pas ob robu, šopi ob ograjah in dolina na obzorju porjavijo v barvah iz Sentinel-2 (12. 2. 2026; deževna 1. 8. 2025), snega ni nikoli (prej je pozimi padal sneg, napaka). **Sence oblakov (9. 12.):** v suhi dobi pol šibkejše (`cloudTh` 0,1 namesto 0,2): po metapodatkih posnetkov Sentinel-2 L2A (ploščica 16PBA, 2021–2025, 741 dni) je oblačnost v deževni dobi ~52 %, v suhi ~26 % (razmerje 0,5); nastavi `World.ext.quezaltepeque` (`out.cloudTh`, ki ga `js/world.js` vzame pred `CLOUD_TH`). Pobočja ognjenika nad 600 m (kava pod senčnimi drevesi, gozd) ostanejo zelena. **Krošnje (9. 12.):** listavci in grmi ob progi v suhi dobi olivno rjavi po razmerju suho/deževno iz Sentinel-2 (7. 2. 2025 in 1. 8. 2025, razred dreves ~28 tisoč točk: R/G 0,98 proti 0,70; grmovje podobno); palme ostanejo zelene (zimzelene, svojega razreda za meritev nimajo).
- **Dež (8. 12.):** verjetnost dežja pri naključnem vremenu je po letnem času: poleti (maj–avgust) 0,49, jeseni (september–oktober) 0,51, pozimi (suha doba, november–april) 0,06; čez leto 0,28. Po dnevih z vsaj 1 mm padavin v normalah 1991–2020 postaje Ilopango (~25 km vzhodno, dolina San Salvadorja): 101 na leto, od tega le 10 od novembra do aprila (NOAA, svetovne podnebne normale). `rainSeason` v `js/tracks/quezaltepeque.js`, uporaba v `js/game.js` (`RAIN_S`), ki velja za vsako progo s tem poljem.
- **Brez `alt`:** proga je krožna (cilj = štart), zato bi meni pokazal »+0 m vzpona«; nadmorsko višino (518 m) meni že kaže iz `base`.
- **Viri:** [Smithsonian GVP, San Salvador](https://volcano.si.edu/volcano.cfm?vn=343050) (dejstva), [USGS, Volcano hazards of the San Salvador region](https://www.usgs.gov/publications/volcano-hazards-san-salvador-region-el-salvador) (javna domena), [Wikipedija, San Salvador (volcano)](https://en.wikipedia.org/wiki/San_Salvador_(volcano)) (CC BY-SA 4.0).

## Realizem G: rastje po meritvah

Odtenek rastja po meritvah (vzorec `docs/realizem/paket-g.md`, moč 0,35 iz `World.rastje.MOC`); nobeno drevo, oglišče ali klic risanja več. Prevzeto iz #1582 (9. 12.). **Vklopljen je od 25. 12. 2026** (uporabnik: »Da, vklopi izmerjeni odtenek«, kartica `realizem-g-quezaltepeque-ok`).

- **Meritev** pasu 8–60 m od ceste (`tools/proga-podatki.py`, korak `cover`, ESA WorldCover 2021 in letni mozaik Sentinel-2 2021; 65 odsekov po 50 m, ključ `cover` v `tools/quezaltepeque/quezaltepeque.json`): trava 50,6 % (`4d4d40`), drevesa 42,4 % (`364435`), pozidano 4,5 % (`65615b`), grmovje 2,2 % (`42483a`). Vpisana je v `World.rastje.MERITVE.quezaltepeque` na vrhu `js/world-quezaltepeque.js`.
- **Okvir** je okvir podatkov proge: trava v `def.lc` se s travo WorldCover po odsekih in straneh ujema s korelacijo **0,95**, pozidano 0,94, brez zamika (`tools/quezaltepeque/meritev.py`). Drevesa se ne ujemajo (0,36): v igri jih je v pasu 7,4 %, grmičevja 39,5 %, ker OSM-ovo grmičevje in lava v `build.py` prekrijeta drevesa WorldCover.
- **Tla:** množilnik ×1,113 / 0,967 / 1,293 je na celem materialu tal (skupni graditelj `js/world-rbring.js`), zato sta stara lava in bleda tla ob hišah, ki nista rastje, v `colMod` vnaprej deljena z njim (`QZ_TLA`) in ostaneta, kot sta bila; `tools/quezaltepeque/izvoz.mjs` opozori, če se konstanta razide z graditeljevo. **Listje:** ×1,045 / 0,979 / 1,355 na zelenih ogliščih palme, listavca in grma; debla in kokosi ostanejo.
- **Izbira A** (Odločitve, kartica `realizem-g-quezaltepeque-0712`, 8. 12. 2026): izmerjeni odtenek, brez stikala (vklop potrjen 25. 12. s kartico `realizem-g-quezaltepeque-ok`). Možnost B (drevesa po izmerjeni višini krošenj v grmičevju, 56 % ob progi, 24 % dlje; `meritev.py -k`) je 9. 12. odstranjena iz igre; meritev ostane v orodju. **Glede dreves izbiro A nadomešča uporabnikov odgovor 25. 12.** (vprašanje 697): med grmovje pridejo drevesa, visoka 5 m in več (spodaj, »Drevesa med grmovjem«); odtenek tal ostane.
- **Česar ni:** kave ob progi (proga je na ~500 m; po izsekih virov so nasadi na pobočjih od ~800 m), pasov rastja na obzorju (suha in deževna doba: »Letni časi« zgoraj; odtenek suhe dobe je deljen z množilnikom suhe dobe, ×0,954 / 1,018 / 0,977, zato Realizem G ne zamakne barve iz Sentinel-2; `tools/quezaltepeque/mnozilnik.mjs` obe vrednosti primerja z graditeljem). Opisi pasov (do ~800 m suhi listopadni gozd, 800–1800 m senčna kava ter hrast in bor, nad ~1800 m megleni gozd) so iz izsekov iskalnika, nepreverjeni, zato po njih ni nastavljeno nič. Podnebni razred `Aw` je sklep, ne odčitek rastra (glej »Zasluge«).
- **Obremenitev** (`PERF_ONLY=quezaltepeque node tests/browser/perf.test.mjs`, 6. 12. 2026): prej in z odtenkom 235 klicev, 424 tisoč oglišč (meja 300 / 900 tisoč). Fizika vožnje nespremenjena.
- **Slike zdaj in potem:** `docs/realizem/g-quezaltepeque.jpg` (9. 12., 400 m in 1500 m, prej | izbira A; trava iz 98/151/59 v 108/148/75). Ukaz tistega dne je primerjal z zbirno vejo `origin/zbirna/realizem-g`. Merilo razlike v orodju odtenka skoraj ne zazna (0,04–0,1 %): poglej sliko `…-primerjava.png`.

## Dan dirke

`js/world-quezaltepeque-dan.js` (samo ta proga, 9. 12. 2026, PR #1634; po fotografijah El Jabalíja na Wikimedia Commons, samo za zgled): paddock za boksi, stožci in redarji ob uvozu in izvozu boksov, gasilsko vozilo in rešilec ob 1. ovinku, ljudje za ograjo zunaj 1. ovinka, parkirišče na travi levo od ravnine za boksi (d 330–470 m). Vse za ograjo, brez trkov, brez napisov in znamk; vse v skupnih kosih pokrajine in skupni množici (brez lastnih klicev risanja). Izbira A (privzeta; `?qzdan=b|c` za slike): 6 ekip, 12 ljudi, 24 avtov; 266 klicev, 572 tisoč oglišč (meja 300 / 900 tisoč; golden osveži `golden.yml`). Vprašanje in slike: `docs/vprasanja.md`, `quezaltepeque-dan-dirke`.

## Hiše in podlaga stranskih cest (21. 12. 2026)

- **Prej:** hiše gladke škatle z ravno streho, vse servisne ceste asfalt. **Zdaj:** hiše z dvokapno streho, okni, vrati in temnejšim podnožjem (`qzHouse`, v skupnih kosih pokrajine, brez lastnega klica risanja); ceste s podlago iz OSM (`qzWays`, en klic risanja več: tlakovane).
- **Obremenitev** (`PERF_ONLY=quezaltepeque node tests/browser/perf.test.mjs`): 240 klicev, 443 tisoč oglišč (meja 300 / 900 tisoč). Fizika, trasa, robniki in peščene cone nespremenjeni.
- **Stranski učinek:** nova oblika hiš premakne nekaj palm, drobne opreme in živali tudi drugje ob progi (verjetno iskanje prostih mest, ki bere že postavljeno geometrijo; ceste tega ne povzročijo); razlika je v vsakem zagonu enaka.
- **Slike** (levo prej, desno zdaj): `docs/slike/quezaltepeque/hise-ceste-pred-po.webp`.

## Krak za boksi brez travnatega nasipa (21. 12. 2026)

- **Napaka (tudi na `main`):** ravnina boksov (`pitBox`, do 70 m desno od ciljne ravnine) je segla do kraka po 4. ovinku, ki teče 55–70 m od ravnine in okoli 6 m nižje, in ga pri 1008–1046 m prekrila s travnatim nasipom do 4 m nad asfaltom; avto je vozil pod travo.
- **Zdaj** (`pad` v videzu proge, `js/world-quezaltepeque.js`; skupni graditelj nespremenjen): med ograjama kraka so tla spet cestna; za desno ograjo (950–1030 m) ostanejo 8 m ravna in se do 18 m dvignejo na raven boksov, zato rob travnika ne sega več čez asfaltno izletno cono. Ob ograji ciljne ravnine in ob stavbi boksov (od ~1030 m) so tla, kot so bila.
- **Fizika, trasa, ograje nespremenjene;** spremeni se samo višina tal pokrajine (golden sveta osveži `golden.yml`). Obremenitev: 239 klicev, 446 tisoč oglišč (meja 300 / 900 tisoč).
- **Stranski učinek:** svet ima 423 kosov namesto 432 (571 tisoč oglišč namesto 575 tisoč): nekaj živali in drobne opreme, ki je stala na nasipu ali se razporeja po tleh, odpade ali se premakne; tribune, hišica redarjev in stavba boksov ostanejo. Preverjeno: brskalniški testi sveta (razen pričakovane razlike golden), grafike, ceste, realizma in obremenitve ter povezani testi.
- **Slike** (levo prej, desno zdaj, 1015 m in 1030 m): `docs/slike/quezaltepeque/krak-boksi-pred-po.webp`.

## Popravki iz popisa (23. 12. 2026)

Popis na #1627; samo videz (`js/world-quezaltepeque.js`).

- **Grma na boksih** (2996 in 3006 m): na uvozu v bokse in njegovi zunanji črti ni več rastja (`qzPit`); vse drugo rastje ostane, kjer je bilo. Slika (levo prej, desno zdaj, 2980 m): `docs/slike/quezaltepeque/grma-boksi-pred-po.webp`.
- **Ni dodano, ker podatek ne zadošča**: parkirišča so v OSM samo točke brez obsega (n1543738870, n1543738889, n1543738954, n1700981325; od 25. 12. stojijo avti gledalcev pri prvi); vrata v OSM so ob progi pri 58, 188 in ~2410 m, 27–33 m od osi, ne pri metrih iz popisa; portala podvoza (w141016353) s kamere za avtom pri 2640 in 2680 m nista prepoznavna.
- **V skupni kodi** (`js/world-rbring.js`, `js/world-realizem13.js`; druga seja): lebdeče in potopljene ograje, stebri mreže, zelena črta izletne cone, nazobčana mrežna ograja 1636–1730 m.

## Tabla razdalje ob asfaltni coni (23. 12. 2026)

Tabla 200 m (1.194 m) stoji tik ob stezi, 3,4 m od asfalta, in ne pri ograji (O-23-17); avto jo lahko zbije.

## Asfaltna izletna cona brez zaplat trave (23. 12. 2026)

- **Napaka v risanju (tudi na `main`):** kjer teče ob izletni coni višji sosednji krak (do ~10 m višje), so trikotniki terena (mreža 8 m) in travnata bankina segli čez asfalt cone in del ograje, do 4,3 m nad asfaltom: 7 mest (1194–1222, 1892–1898 in 1930–1944 m levo; 1618–1620, 1638–1646, 1670–1686 in 1730–1744 m desno), skupaj ~1370 m².
- **Zdaj** (`qzRunoffCap` v `pad`, `js/world-quezaltepeque.js`; skupni graditelj nespremenjen): teren pod cono in tik za njeno ograjo ne sega nad cesto; 0 zaplat (izmerjeno na 1225 točkah). Ograje in napis na coni pri 1200 m so spet vidni v celoti; zelena črta in napisi niso spremenjeni.
- **Fizika, trasa, ograje nespremenjene** (test proge: isti časi). Obremenitev: 239 klicev, 446 tisoč oglišč (meja 300 / 900 tisoč). Golden sveta osveži `golden.yml`: nekaj drobne opreme in gledalcev ob brežini odpade ali se premakne.
- **Primerjava z OSM do 60 m od osi** (23. 12. 2026): vseh 8 dreves in vse hiše so v podatkih proge (odmik središč do 2,1 m); nič novega za dodati.
- **Slika** (levo prej, desno zdaj, 1200 m in 1650 m): `docs/slike/quezaltepeque/zaplate-pred-po.webp`.

## Tretja faza: karting in mala tribuna (24. 12. 2026)

Vsa proga pregledana s kamero za avtom na 50 m v obe smeri podnevi, izbrana mesta ponoči v dežju; popravljeno po OSM, samo videz (`js/world-realizem15-quezaltepeque.js`).

- **Karting steza** (w142175509, w1227923930): prej se je risala samo, kjer je bila njena os več kot 7,5 m za ograjo, zato so bile od nje pretrgane krpe (166 m). Zdaj teče zvezno ob progi od 1200 do 1520 m desno in se konča ob ograji (317 m); koti so zaobljeni (rez do 2 m). Ostalo je v igri pod izletnimi conami.
- **Mala odprta tribuna** med 5. ovinkom in zadnjim lasničnim (w1161786564, 15,8 × 5,7 m) je manjkala; vidna je pri 1125 m (nazaj) in 2325–2350 m. Štiri betonske stopnice po 0,4 m in pogled k 5. ovinku so **predpostavka**: OSM ima samo obris.
- **Steza čez notranjost 10. ovinka** (w142175514, 83 m; odločitev uporabnika `quezaltepeque-steza` B, 24. 12. 2026): lega po OSM; asfalt in širina 7 m sta **ocena** (OSM nima ne podlage ne širine). Od nje je viden 21 m dolg pas čez travo med ograjama (okoli 2300 m od starta, na drugi strani okoli 1140 m), ostalih ~62 m leži v že asfaltnih izletnih conah in na cesti. Obe ograji ostaneta zaprti, steza ni vozna. Slike (levo prej, desno zdaj; suho, dež, noč): `docs/slike/quezaltepeque/steza-pred-po.webp`.
- **Obremenitev** (`PERF_ONLY=quezaltepeque node tests/browser/perf.test.mjs`): 207 klicev, 424 tisoč oglišč (meja 300 / 900 tisoč). Trasa, višina in širina ceste, ograje in fizika nespremenjene; nekaj drobnega rastja se umakne stezi. Golden sveta osveži `golden.yml`.
- **Slike** (levo prej, desno zdaj; 1250 m, 1450 m nazaj, 2350 m): `docs/slike/quezaltepeque/karting-tribuna-pred-po.webp`.

## Videz po virih: lava, grmičevje, travniki (25. 12. 2026)

Cilj: proga čim bolj podobna resničnemu kraju. Spremenjen je samo videz (`js/world-quezaltepeque.js`, `js/world-quezaltepeque-dan.js`); potek, širina ceste, ograje, kamera in fizika so isti. Celoten popis razlik med krajem in igro z viri: komentar na #2308.

- **Stara lava** (levo 290–900 m in 1200–1340 m; OSM `natural=bare_rock` r4210800, r5846102, w390555501). **Prej:** ravna temna trata z nekaj kamni, pobočje toka pri 1200 m gladko zeleno. **Zdaj:** razbita sivo-rjava skala z žepi prsti, nizkim grmovjem, lišaji in mahom. Svetlost po satelitu (Sentinel-2: lava 0,79 × odprta tla); grmovje ni povsod, v podatkih o višini krošenj je rastje nad 1 m na 43 % tal ob 320–900 m in na 53 % ob 1200–1340 m. Lišaji in mahovi kot prve rastline te lave: raziskava Univerze v Salvadorju »Análisis de la sucesión primaria en las lavas de Quezaltepeque, La Libertad« (2005, https://ri.ues.edu.sv/id/eprint/8720/; prebran samo povzetek v iskalniku). **Predpostavka:** višina in velikost skal, odtenki, količina in lega lišajev in mahu.
- **Grmičevje** (OSM `natural=heath` r6184590, r6028884: desno 160–980 m, levo 160–300 m in 2720–3010 m). **Prej:** videti kot pokošena trata z okroglimi grmi. **Zdaj:** gosto listnato grmovje, visoko 1,5–3,5 m, temnejše po satelitu (0,68 × odprta tla). **Predpostavka:** vrste in oblike. Podatki kažejo tam na 51–70 % površine rastje, visoko 5 m in več; od 26. 12. so tam tudi drevesa (spodaj, »Drevesa med grmovjem«). Redke palme in listavci skupnega graditelja (v prvem krogu do 80 m od osi 49 in 119) se umaknejo tam, kjer stoji novo drevo, drugod so na istih mestih.
- **Travniki in rob ceste.** **Prej:** svetli in temni kosilni pasovi, ki jih noben vir ne kaže, in rumene lise iz šuma. **Zdaj:** brez pasov, povprečna barva roba ceste ista na 1 %; rjavkasta, bolj gola mesta so tam, kjer jih vidi Sentinel-2 (15 % celic 16–75 m od osi), z njihovo barvo glede na zelene trate. Odtenek trave, ki ga je izbral uporabnik, je isti: množilnik 1,110 / 0,968 / 1,290 proti zapisanemu 1,113 / 0,967 / 1,293 (`tools/quezaltepeque/mnozilnik.mjs`, dovoljena razlika 0,005). Mehke lise na bankini so **predpostavka**.
- **Tla med hišami** (desno 3060 m): **prej** dvakrat svetlejša od sosednje trate (žareče rumenozelena), **zdaj** 1,2-krat; barva iz pozidanih celic satelita, polovica razlike, ker strehe in tlak igra riše posebej.
- **Avti gledalcev** stojijo ob točki parkirišča iz OSM (n1543738870, levo 3095 m); prej so stali na lavi pri 330–470 m. **Predpostavka:** 24 avtov v dveh vrstah (OSM ima samo točko).
- **Obremenitev** (`PERF_ONLY=quezaltepeque node tests/browser/perf.test.mjs`): v povprečju 210 klicev in 456 tisoč oglišč, v najbolj obremenjeni sliki 235 in 564 tisoč (prej 207 in 433 tisoč, v najbolj obremenjeni sliki 231 in 550 tisoč; meja 300 / 900 tisoč). Po krogu na vsakih 100 m: povprečno 159 klicev in 419 tisoč oglišč (prej 158 in 393 tisoč), največ 217 klicev (0 m) in 568 tisoč oglišč (800 m).
- **Slike** (prej | potem, ista mesta; dan, večer, dež): veja `slike/quezaltepeque-videz-2512`.

## Drevesa med grmovjem (26. 12. 2026)

Uporabnikov odgovor 25. 12. (vprašanje 697): »Da, dodajte pa še drevesa, visoka 5 m in več, med grmovje.« Na `main` gre šele po njegovem »ok« novih slik. Spremenjen je samo videz (`js/world-quezaltepeque.js`: `qzTreeList`, `qzTrees`, `qzCeil`, `qzShade`; grmi ob robnih drevesih v `qzScrub`).

- **Kje in kako visoka.** Po odprti karti višin krošenj (Meta in WRI, High Resolution Canopy Height Maps, 2024, CC BY 4.0), povprečje 10-metrskih celic do 80 m od osi; v igro jih zapiše `tools/quezaltepeque/kronje.py` (`QZ_CHM`). Drevo stoji samo v grmičevju iz OSM, ne na lavi. 1862 dreves, od tega 1249 visokih vsaj 5 m; srednja višina 7,9 m, največja 22,6 m.
- **Delež** (grmičevje do 60 m za ograjo, krošnje 5 m in več, `tools/quezaltepeque/drevesa.mjs`): kjer drevo sme stati, 56 % (podatki 62 %; naročeno 51–70 %); v celem pasu skupaj z robom ob ograji 43 % (podatki 58 %). Razlika je ob ograji: krošnja se konča za njo, notri v ovinku desno pri 420–700 m so drevesa nižja zaradi pogleda, levo pri 2720–3010 m so vmes dovozi in hiše.
- **Oblike.** Štiri: okrogla, široka in ploščata, ozka, dvodelna; polmer do 5,2 m, neenaki šopi listja, veje ob robu goščave, pet odtenkov listja. Proti robu so drevesa nižja (od 3,7 m) in redkejša, ob vznožju robnih rastejo grmi. V suhi dobi se listje obarva po Sentinel-2 kot drugo rastje (»Letni časi« zgoraj).
- **Prost pogled.** Nobeno drevo ni višje, kot kamera za avtom (ležeče in pokonci) vidi čezenj do obeh robov ceste 125–130 m naprej. Izmerjeno na vsakih 20 m kroga: drevesa in grmi zakrijejo 0 % ceste.
- **Trki in vožnja** so isti: vsa drevesa so za ograjo (najbližja točka krošnje 0,8 m, deblo 2,5 m za njo), nobeno na cesti, izteku, dovozu ali v hiši; `tests/golden.test.js --only=quezaltepeque` da istih 7 dirk.
- **Barva.** Krošnje proti trati 0,70 / 0,85 / 0,81 (rdeča, zelena, modra), satelit 0,70 / 0,88 / 0,83.
- **Sence** krošenj so listnate: za karto senc se nariše en štirikotnik na krošnjo, obrezan s sliko listja; na sliki ga ni. Zvečer segajo čez izteke, pri 760 in 2800 m do ceste.
- **Predpostavke:** vrste dreves (viri jih ne povedo, zato niso imenovane), oblike krošenj, veje, razmiki in odtenki; vrh drevesa 1,25 × povprečje celice + 1,6 m (± 16 %), ker je povprečje 10 m nižje od vrhov.
- **Obremenitev** (`PERF_ONLY=quezaltepeque node tests/browser/perf.test.mjs`): v povprečju 212 klicev in 510 tisoč oglišč, v najbolj obremenjeni sliki 238 in 597 tisoč (prvi krog 210 in 456, 235 in 564; meja 300 / 900 tisoč, v testu za to progo 259 / 625 tisoč). Ob ponovnem obisku proge število tekstur ne raste (četrtič 63, drugič 63).
- **Slike** (`main` | prvi krog | zdaj, ista mesta; dan, večer, dež, suha doba): veja `slike/quezaltepeque-videz2-2512`.

## Svetloba, sence in drobni detajli (27. 12. 2026)

Tretji krog po lestvici na #2308. Spremenjen je samo videz (`js/world-quezaltepeque.js`, `js/world-realizem15-quezaltepeque.js`); trasa, višine, širine, ograje, kamera in fizika so iste. Novih virov ni: lege rastja in dreves so iz prejšnjih krogov (OSM). Na `main` gre šele po neodvisnem pregledu in uporabnikovem »ok« slik.

- **Krpe tal ob cesti.** **Prej:** ploskve z ostrimi robovi (svetlo rumene, zelene, sive), najbolj pri 60, 900, 1200, 2100 in 2800 m. **Zdaj:** iste krpe v zrnu in barvi okoliških tal, ki proti robu izginejo (`qzPatches`).
- **Šopi in nizki grmi.** **Prej:** stožci. **Zdaj:** šopi nagnjenih listov in nizki listnati grmi na istih mestih, približno tretjina jih odpade (`qzSnop`, `qzGrm`); v suhi dobi porumenijo (prej zeleni). Riše jih skupna plast, oblika je zamenjana samo med gradnjo te proge.
- **Samostojna drevesa** (OSM). **Prej:** gladke krogle. **Zdaj:** listnata krošnja kot pri drevesih med grmovjem; lega in višina 6 m sta isti (izbira uporabnika 25. 11.). Tudi druge samostojne krošnje in temni grmi na tratah (1200, 1420, 1860, 2800 m) so iz listov.
- **Mehke sence.** Trava ob vznožju ograj je temnejša (do 26–38 %, izgine v 1,6 m); pod robnimi in samostojnimi krošnjami je mehka temna lisa, vidna tudi brez karte senc (NIZKA). Jakost je **predpostavka**.
- **Odtenek trave** je isti: množilnik znotraj dovoljene razlike 0,005 (`tools/quezaltepeque/mnozilnik.mjs`).

## Značaj kraja: stara lava in suha doba (28. 12. 2026)

Četrti krog po lestvici na #2308. Spremenjen je samo videz (`js/world-quezaltepeque.js`); trasa, višine, širine, ograje, kamera in fizika so iste. Ognjenik s kamere za avtom ni viden, zato je značaj ob cesti. Na `main` gre šele po neodvisnem pregledu in uporabnikovem »ok« slik.

- **Bloki lave.** **Prej:** lava ob progi je bila gladka ploskev s sliko kamenja. **Zdaj:** iz nje štrlijo oglati bloki, visoki do ~2,5 m, najbolj pri 480, 600 in 1200 m (`qzBlocks`); lege lave so iz OSM. Da so v okolici tokovi grobe lave aa, povedo opisi ognjenika San Salvador (Smithsonian, VolcanoDiscovery), prebrani samo v izsekih iskalnika. **Predpostavke:** velikost, gostota in barva blokov; da je lava ob progi iz istega toka, ni potrjeno.
- **Suha doba.** **Prej:** vse krošnje enako olivne. **Zdaj:** del dreves in grmov odvrže liste ali jih ima svetlo rjave, drugi ostanejo zeleni (`qzGol`, `qzSuh`). **Predpostavka:** delež (36 %) in katere rastline; vrst viri ne povedo.
- **Tla pod krošnjami** so temnejša tudi brez karte senc (`colMod`).
- **Hitrost.** Listje ne sprejema več senc iz karte, sence mečejo samo krošnje ob robu goščave, slike lave in listja so brez anizotropije, na NIZKI je šopov manj. Tretji krog je bil proti `main` počasnejši do 42 % (NIZKA) in 46 % (VISOKA), zdaj do 9 % in 11 % (programsko risanje, osem mest kroga).
- **Obremenitev** (`PERF_ONLY=quezaltepeque`): v povprečju 203 klice in 506 tisoč oglišč, v najbolj obremenjeni sliki 227 in 593 tisoč.

## Hitrejše risanje, slika ista (28. 12. 2026)

- **Vzrok.** Krošnje, grmovje in lava so v velikih mrežah po 160 m, trikotniki v njih pa so bili po naključnem redu gradnje. `js/perf-mesta.js` od velike mreže nariše samo odsek seznama od prvega do zadnjega vidnega trikotnika; pri naključnem redu je bil to skoraj ves seznam. Pri cenejših sencah je bil ta delež največji (300 m: +14 do +17 % proti `main`).
- **Popravek** (`qzOrder`): isti trikotniki, urejeni po vrsti ob krogu. Nič ni odstranjeno, zato velja za vse kamere. Trasa, višine, ograje in fizika so iste.
- **Neodvisni pregled (28. 12.):** krošnje in grmovje so v kosih po 80 m (lava še po 160 m): isti trikotniki in barve, na 900 m do 23 tisoč manj narisanih. NIZKA s cenejšimi sencami (Normalno, suho, 900 m) prej +13 do +14 %, zdaj +10 do +11 % nad `main`; SREDNJA na 300 m ostane +10 do +14 %.
- **Meritev** (programsko risanje, 844 × 390, kamera za avtom 1,4, 15 parov, čas slike proti svežemu `main`; mesta 300, 700, 900, 2700, 2800 m; šum nekaj odstotkov; razpon po mestih; pred drugim popravkom):

| | prej | zdaj |
|---|---|---|
| VISOKA, Visoko, cenejše sence, suho | +5 do +14 % | +3 do +10 % |
| VISOKA, Normalno, cenejše sence, suho | +8 do +14 % | +6 do +8 % |
| VISOKA, Visoko, cenejše sence, dež | +7 do +12 % | +6 do +9 % |
| VISOKA, Normalno, cenejše sence, dež | +7 do +14 % | +6 do +7 % |
| VISOKA, polne sence (Visoko in Normalno), suho in dež | +2 do +10 % | 0 do +9 % |
| SREDNJA (300, 700, 2700 m; Visoko, suho) | +7 do +17 % | +4 do +10 % |
| NIZKA (300, 700, 2700 m; Visoko, suho) | +6 do +16 % | +2 do +11 % |

- **Slika:** razlikujejo se samo posamezne točke, kjer se dve ploskvi sekata na isti globini (do 186 od 329 tisoč, največ 26 od 255). Slike prej | potem (300, 700, 2800 m; suho in dež, dan in večer): veja `slike/quezaltepeque-hitrost-2812`.
- **Drugi popravek (K1110, 28. 12.):** krošnje, grmovje in les v kosih po 60 m; od vsakega kosa in od lave se nariše samo vidni odsek (`markOne`); sence krošenj so v svoji mreži samo za karto senc; materiali, na katere senca ne pada, so brez kode senc. Trikotniki, barve in koordinate slike so na vseh treh ravneh enaki kot prej (preverjeno za vse). Najslabše zdaj +8,3 % (SREDNJA, cenejše sence, dež, 300 m; 41 parov). 15 parov, nad +7 % 41; 300, 900, 1500, 2700 m, proti `main`, razpon po mestih:

| | suho | dež |
|---|---|---|
| VISOKA, Visoko, polne sence | −3,0 do +5,8 % | −2,6 do +5,4 % |
| VISOKA, Visoko, cenejše sence | +2,4 do +5,6 % | +1,9 do +5,5 % |
| VISOKA, Normalno, polne sence | −0,1 do +4,2 % | −0,9 do +4,3 % |
| VISOKA, Normalno, cenejše sence | +2,9 do +6,2 % | +1,6 do +5,7 % |
| SREDNJA, Visoko, polne sence | +2,0 do +5,5 % | +1,4 do +5,3 % |
| SREDNJA, Visoko, cenejše sence | +1,1 do +6,0 % | +2,0 do +8,3 % |
| NIZKA, Visoko, polne sence | −3,3 do +6,7 % | −1,5 do +7,0 % |
| NIZKA, Visoko, cenejše sence | +0,6 do +5,3 % | +0,4 do +6,5 % |

- **Slike K1110** (`main` | veja prej | veja zdaj; 300, 900, 2700 m, suho in dež; prej in zdaj 0 % razlike): veja `slike/quezaltepeque-hitrost-2812`, mapa `k1110/`.

## Sedmi krog: deset najšibkejših mest (29. 12. 2026)

- **Kako izbrano.** Slike kamere za avtom na vsakih 100 m (NIZKA in VISOKA; suho, dež, zima) in znana mesta iz prejšnjih krogov.
- **Zima, zelene krpe** (1840, 2650–2750, 2950 m) in **zelen pas ob ograjah** (250, 1250, 1850, 2550, 2850–3050 m). Prej: gozdna in pozidana tla so bila v suhi dobi živo zelena sredi rjave trave. Zdaj: vsi razredi pokrova dobijo suhi odtenek (`QZ_DRY.tree`, `colMod`, `verge`).
- **Vijolična lisa ob dovozu** (vidna od 1860 in 2500 m, zima): konec dovoza se preliva v barvo tal, ta pa je množilnik za sliko trave in je na sliki asfalta postal vijoličen. Zdaj se preračuna na sliko asfalta (`qzUvoz`, `LK.stranskaBarva`), zato se dovoz konča v rjavi (zima) oziroma zeleni (poletje).
- **Kvadratne sence dreves na NIZKI** (2700, 2850 m): obris sence ima devet stranic namesto štirih (`qzSenceLo`), samo v svetu te proge.
- **Oglati listavci gozda** (250, 1350, 1840, 2650–2850, 3050 m): drevesa do 70 m od proge imajo iste krošnje z listi kot drevesa v goščavi (`qzSam`, `qzTrees`). Mesta so ista, višina največ taka, da kamera vidi cesto. Kjer za krošnjo s polmerom 1,3 m in višino 3,4 m med ograjo in pogledom ni prostora, drevesa ni več (na primer tik za ograjo pri 2850 m, kjer je krošnja prej segala čez ograjo).
- **Drevo čez cesto pri 1840 m:** zakrivalo je posamezno drevo iz OSM pri 1900 m, 2,9 m za ograjo, narisano 6 m visoko (višine OSM ne pove). Zdaj je visoko toliko, kot dovoli pogled kamere (2,8 m, `qzCeil`), mesto je isto. Pri 1840 m je bilo zakrite 8,4 % ceste 60–130 m naprej, zdaj 0 % (`tools/quezaltepeque/drevesa.mjs`).
- **Palme** (400, 2450, 2700–2850, 3000 m): pernati listi s parnimi lističi namesto ravnih trikotnikov.
- **Sence brez predmeta** (100, 2450, 2950 m): bile so sence prejšnjih palm in dreves; na novih slikah jih ni.
- **Ostane v skupni kodi (samo zapis):** pregib zelenega pasu ob robniku (750–850, 1450–1550, 2050–2100, 2900 m), temna kvadrata na pobočju pri 1700 m (dve ploskvi tal ena tik nad drugo), odrezani konci asfalta kart steze (1250–1450 m, `js/world-realizem15-quezaltepeque.js`).
- **Hitrost** (osnova → veja, po 16 parov, računalnik brez grafične kartice): SREDNJA 300 m −0,9 %; NIZKA 1840 m +3,2 %, 2700 m +5,4 % (dež +6,4 %, zima +2,2 %), zima 250 m −2,6 %; VISOKA 2800 m −1,7 %, zima 2700 m −4,1 %. Klici risanja so enaki na ±3, oglišč je enako ali manj (NIZKA 2700 m 296 → 285 tisoč, VISOKA 2800 m 340 → 283 tisoč). Proračun telefona: 202 klicev, 447 tisoč oglišč (meji 236 in 539).
- **NIZKA s cenejšimi sencami** (250, 1840, 2700, 2850 m; suho, dež, zima): cesta je izrisana, 0 napak WebGL.
- **Slike** (osnova | veja; suho, dež, zima; NIZKA in VISOKA): veja `slike/quezaltepeque-k1188-2912`, mapa `k1188/`.
- **Predpostavke:** oblika krošenj in listov je splošna (vrste na mestu iz odprtih virov niso znane); odtenek suhe dobe je iz že uporabljenih satelitskih posnetkov. Novih virov ni. Trasa, višine, ograje in fizika so iste.
