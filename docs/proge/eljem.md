# El Jem, Tunizija

[← Vse proge](../../README.md#proge) · proga `eljem` (`js/tracks/eljem.js`, okolica `js/world-eljem.js`, podatki `js/data/eljem.js`)

Mestna in podeželska proga po današnjih cestah El Jema, mesta sredi oljčnih nasadov tunizijskega Sahela: z jugozahoda skozi krožišče proti rimskemu amfiteatru iz 3. stoletja, po vzhodni strani okoli njega nato na sever skozi mesto in naprej po regionalni cesti RR93 med polji (podaljšava 9. 12. 2026, glej spodaj). Dirka meri 4,52 km (sredinska črta 5,07 km, start 400 m za prvo točko, cilj 150 m pred zadnjo). Ravnina, višine 92–110 m. Odprta cesta s štirimi načini vožnje (dirka, kronometer, promet, beg pred policijo).

- **Oblika proge:** sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/eljem/config.json`), proga in podatki okolice iz `python3 -I tools/eljem/build.py track` in `world` (ne urejaj `js/tracks/eljem.js` in `js/data/eljem.js` ročno). Širine po pravih cestah, razširjene na dirkalno širino (9,6–12 m). Višine: Copernicus DEM GLO-30 brez krošenj (Meta / WRI) in stavb (OSM), zglajene; pri d ≈ 795–1315 in 1485–1755 m Copernicus brez odbitka stavb (odločitev 23. 12. 2026, »Odgovori 23. 12.«). Medalje: serijski reli avto na avtopilotu × 1,01 / 1,06 / 1,14 (suho, dež, zima, zima z dežjem; brez snega, `noSnow`).
- **Znamenitost:** rimski amfiteater (obris iz OSM) je ~23 m od sredine ceste pri s ≈ 857 m (d ≈ 470 m, ~10 % dirke; središče elipse ~79 m od ceste), viden s kamere za avtom ob približevanju po ulici proti njemu (s ≈ 760–840 m), ob obvozu po vzhodni strani (s ≈ 880–980 m) in v ogledalih za njim. Model je narejen v Blenderju (`tools/znamenitost/eljem.py`, bpy iz pip) po obrisu iz OSM in višinah terena (`tools/znamenitost/eljem-tla.mjs`): trije nizi arkad, hodniki med nizi, porušen del zunanjega zidu, arena; bližnji in daljni model (`assets/landmarks/eljem.glb`, `eljem-far.glb`). Pod njim ravna terasa (`js/world-eljem.js`). Dokler se model ne naloži ali če se ne more, stoji preprostejši, narejen v igri.
- **Okolica (do ~60 m od ceste):** bele in peščene hiše (od kroga 9 tudi opeka, sivi zidaki in kamen) samo po obrisih iz OSM (ravne strehe s parapeti; brez tlorisov nad 72 m in brez tistih, ki bi segli na cesto), kjer jih OSM nima, jih ni, oljke in palme na suhih okrastih tleh, betonske ločilne ograje mestnih cest (preprečijo padec čez rob; v ostrem ovinku pri s ≈ 915 m je ograja brez zanke). Gledalcev malo (`fewFans`). Dlje samo teren in daljno kopno.
- **Stranske ulice:** 43 priključkov stranskih ulic iz OSM (dolžine in širine od 24. 12.: »Tretja faza« spodaj; 23. 12. dodanih 19 na podaljšavi od d ≈ 1528 do 4389 m; prej se je seznam končal pri 1365 m; prvih 23: 22. 12. vrnjeni: v datoteki proge je od 24. 11. ostal samo eden, ker so bili drugi izločeni kot podvojeni z nekdanjo datoteko obcestja, ki je ni več; slika prej/potem `docs/slike/dodelava/eljem-stranske.webp`), samo za videz (paket E: `stranske` v `js/tracks/eljem.js`, `World.cesta.stranske`, `docs/realizem/paket-e.md`): trak 31–64 m od proge po poteku ulice s karte, ograja proge in robna črta glavne ceste sta čez ustje prekinjeni, čez odprtino stoji vrsta oranžnih stebričkov (količkov), konec traku zbledi v tla. Širina gre po razredu, ker OSM tu nima širine ali števila pasov: ulice 5,2 m (21), glavna cesta 7,2 m (na obe strani, 2); v igri v razmerju s progo, razširjeno na dirkalno širino (9,1 m in 12,0 m). Ulice niso vozne (zaprta mestna proga); vožnja, nevidne meje in teren so nespremenjeni. Ulic v celi dolžini (55 poti iz OSM, prej v ločeni datoteki obcestja) ni več: odločitev uporabnika 24. 11. 2026 (samo priključki s količki).
- **Imena na zaslonu:** samo opisna, 23 krajev z vrsticami komentatorja (d = metri za startom): Proti amfiteatru 40, Ravnina proti obokom 200, Zid arheološkega območja 440, Amfiteater 470, Ostri levi za areno 515, Trg ob areni 565, Levi v mesto 625, Park ob trgu 695, Glavno križišče 778, Skozi mesto 870, Bele hiše na desni 1000, Redkejše hiše 1200, Rahel vzpon 1330, Severni izhod 1420, Park na severnem robu 2130, Iz mesta 2250, Industrijska cona na levi 2420, Med polji 2650, Dolga ravnina 2900, Rahel desni 3150, Zadnji kilometer 3520, Rahel levi 3750, Rahlo navzdol k cilju 4150. Prelet (`fly`) čez 9 krajev od starta do cilja.
- **Meni:** slika `assets/tracks/eljem.webp` in `eljem-rain.webp`, ovinek »Ob amfiteatru« (`assets/maps/corner-eljem.webm`, `tools/menu-corners.json`), kraj na globusu in obris Tunizije (`tools/menu-globe.mjs`), zastava `assets/flags/tunisia.svg`.
- **Približki:** enotna dirkalna širina, ločilne ograje namesto pravih robnikov (robnik in pločnik v mestu sta samo slika, krog 9), višine hiš (OSM jih nima), širine stranskih ulic po razredu ceste, razporeditev dreves po pokrovnosti tal (ESA WorldCover), poenostavljen amfiteater (brez podzemnih hodnikov in notranjih prostorov, brez napisov in kipov).
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0); glej `README.md`, »Zasluge«.

## Raziskava kraja (dodelava do ravni Pikes Peaka, 28. 11. 2026)

Viri: OSM (`tools/eljem/eljem.json`, preneseno 15. 11. 2026), Copernicus DEM GLO-30, ESA WorldCover 2021, Meta / WRI višina krošenj; javni opisi: pregledni članki o amfiteatru (structurae.net, ancient-history-sites.com) in podnebni povprečki (climate-data.org).

- **Lega:** El Jem (antični Thysdrus) leži v notranjosti tunizijskega Sahela, v guvernoratu Mahdia, sredi ravnine z oljčnimi nasadi, ~60 km južno od Sousse in ~65 km severno od Sfaxa. Prvih ~2,1 km dirke je v naselju (WorldCover razred 50, OSM stanovanjska raba); od podaljšave dalje je proga zunaj mesta med travniki in njivami (WorldCover razreda 30 in 40).
- **Višina in teren (mestni del do d ≈ 1490 m, pred podaljšavo):** ravnina 102–111 m (DEM ob cesti); od starta do amfiteatra ~110 m, za trgom in parkom se cesta spusti za ~2 m v mesto (z ~108,5 m pri d ≈ 700 m na ~106,4 m pri d ≈ 880 m), pri d ≈ 1000 m je na ~107,5 m, nato ~106 m (d ≈ 1120–1400 m) in ~108,5 m (d ≈ 1510–1700 m). Brez strmin, brez vode (samo jarek ob dovozu pred startom, OSM `ditch`).
- **Podnebje:** suho, na meji polpuščavskega in puščavskega (Köppen BSh/BWh); padavin ~250–360 mm na leto, največ jeseni in marca; poletja vroča in suha. V igri zato prah, okra tla in medla meglica (`look`), dež redek (`rainP` 0,1 namesto privzetih 0,35: ~35 deževnih dni na leto), oblaki tla le malo zatemnijo (`cloudTh` 0,15) in pozimi ne sneži (`noSnow`: zima je mila, januarja ~10–11 °C, namesto snega dež).
- **Tla in kamnina:** ravnina kvartarnih naplavin in apnenčastih kor; tla svetla, peščena, okrasta. Amfiteater je zgrajen iz rumenkastega peščenjaka oziroma apnenca iz kamnolomov ob obali (pri Salakti in Rejiche); bele hiše so ometane.
- **Rastje:** okoli mesta oljčni nasadi v rednih vrstah; v mestu posamezne oljke in palme na dvoriščih. Ob progi OSM nima posameznih dreves, karta krošenj kaže ob cesti 0–1 m (skoraj nič), zato ostane rastje redko, kot je (razporeditev po pokrovnosti tal). Vrzel: brez vira za posamezna drevesa ob cesti ne dodajamo novih.
- **Gradnja ob cesti:** po OSM 312 stavb do 60 m, skoraj vse hiše (310), ena lopa, ena ruševina; višin OSM nima. Prvih ~450 m dirke (dovoz z jugozahoda) OSM ob cesti nima stavb, zato jih igra nima. Najgosteje je od d ≈ 800 do 1200 m (desno) in od 1400 m do severnega izhoda (levo; hiše do d ≈ 2100 m, glej Podaljšava). Ob amfiteatru zid arheološkega območja (OSM `wall`, ~30 m levo, d ≈ 440–480 m).
- **Ceste in križišča:** dovoz je cesta razreda tertiary; krožišče z dvema cestama razreda secondary ~40 m pred startom; pot za pešce proti amfiteatru pri d ≈ 481 m (levo); glavno križišče v mestu, cesta razreda secondary čez progo, pri d ≈ 778 m; skupaj 44 priključkov (38 stanovanjskih ulic). Najostrejša ovinka: levi za areno pri d ≈ 515 m (polmer ~19 m, 95°) in levi pri d ≈ 625 m (~19 m, 74°).
- **Znamenitost do 60 m:** rimski amfiteater (3. stoletje): osi 148 × 122 m, arena ~65 × 39 m, prostor za ~35.000 gledalcev, trije nizi arkad; zunanji zid na eni strani porušen (preboj v 17. stoletju, nato kamnolom za vas). Najbližja točka je ~23 m od sredine ceste (d ≈ 458 m).
- **Zunaj 60 m (ne gradimo):** arheološki muzej z rimskimi hišami in manjši stari amfiteater ležita južno od mesta, daleč od proge; železnica Sousse–Sfax teče vzhodno od proge, več kot 200 m stran (OSM `rail` do 200 m prazen).
- **Značaj proge:** mestni del po ravnini, nato hitra regionalna cesta med polji (Podaljšava): dolga ravnina naravnost v oboke, tesna leva šikana za areno, nato ozke ulice belega mesta s priključki na vsakih ~40 m. Ni številk ovinkov (ni uradnega štetja, zato brez `turnNos`).

## Dodelava 8. 12. 2026 (merilo Pikes Peaka, O-28-6)

Viri kot zgoraj: raba tal in stavbe iz OSM (`tools/eljem/eljem.json`), višine Copernicus DEM GLO-30; brez novih virov.

- **Zanimivosti:** z 9 na 14 krajev. Novi kraji so iz rabe tal OSM ob cesti (10-metrska mreža `lu`) in štetja stavb na 100 m po straneh:
  - trg levo ob areni (d ≈ 450–700 m, največ 500–600 m);
  - park levo pri d ≈ 700 m;
  - gosto pozidana desna stran (d ≈ 800–1100 m, 30–40 hiš na 100 m, levo 8–15);
  - redkejše hiše levo pri d ≈ 1200 m (2 na 100 m);
  - rahel vzpon proti severu po DEM;
  - spet gosta leva stran od d ≈ 1400 m do severnega izhoda (pred podaljšavo cilj).
- **Popravki:**
  - Vrstica o spustu »sedem metrov proti areni« je bila pri d 440. Po DEM je spust šele za trgom (d ≈ 700–870 m), zato je zdaj pri Parku ob trgu. Od popravka višin 23. 12. 2026 je spust ~2 m, vrstica pravi »some three metres«.
  - »Severni izhod« ne obeta več oljčnikov in konca mesta: OSM ima do cilja stanovanjsko rabo, oljčnikov v okolici proge ni. Opis proge je popravljen enako (»do severnega roba mesta«).
- **Prelet** (`fly`): start, Ravnina proti obokom, Amfiteater, Ostri levi za areno, Trg ob areni, Glavno križišče, Bele hiše na desni, cilj.
- **Vreme:** redek dež, svetlejši oblaki, brez snega (glej Podnebje).
- **Zvok:** rahel odmev motorja ob zunanjem zidu amfiteatra (s ≈ 840–990 m; ločen PR, ker je `js/sfx.js` skupna koda in bi ta PR peljala v celoten krog testov; zasnova v commitu `093bca1`). Ta zid je ~36 m visok in stoji 23–40 m od ceste; druga stran ceste je odprta (trg), zato je odmev šibkejši kot med skalami Los Caracolesa.
- **Ostane (vrzel):**
  - Rastje ostane redko, ker ob cesti ni vira za posamezna drevesa.
  - Višin hiš OSM nima.
  - Ni številk ovinkov (ni uradnega štetja).

## Podaljšava 9. 12. 2026 (odločitev uporabnika: proge pod 1:30 na ~1:30)

Viri: OSM (cesta RR93 severno od mesta, pot 1073080630 in sosednje; preneseno 9. 12. 2026, ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI višina krošenj (CC BY 4.0). Podatki znova iz `tools/proga-podatki.py` (`tools/eljem/config.json`, okvir do 35,342° S).

- **Dolžina:** dirka 1,49 → 4,52 km (sredinska črta 2,04 → 5,07 km), samo po pravi cesti naprej za ciljem: s severnega izhoda mesta po regionalni cesti RR93 proti severu. Start, amfiteater in pogled s starta so nespremenjeni (slike menija ostanejo).
- **Potek po virih:** hiše po OSM do d ≈ 2100 m; park desno pri d ≈ 2130 m (~9 m od ceste); industrijska cona levo pri d ≈ 2420 m (~19 m); od d ≈ 2600 m samo polja (WorldCover trava in njive, OSM brez rabe tal). Po DEM cesta s ~107 m pada na ~99 m (d ≈ 2200–3000 m), nato ravno ~98 m do d ≈ 4000 m in rahlo navzdol na ~93 m do cilja. Ovinki blagi: levi pri ~2250, ravnina 2300–3000, desni ~3100–3300, levi ~3500–4000.
- **Širina:** na RR93 4,8 m polovice (cesta zunaj mesta je ožja od mestnih ulic).
- **Medalje (avtopilot × 1,01 / 1,06 / 1,14):** suho 87 / 91 / 98 s (prej zlata 36 s), dež 97 / 102 / 110, zima 95 / 100 / 107, zima z dežjem 114 / 120 / 129.
- **Vrzel:** karta krošenj na novem delu ne kaže dreves in OSM nima oljčnikov, opis zato govori samo o poljih; `js/world-eljem.js` na odprtih tleh sadi redke oljke po pokrovnosti tal (od 23. 12. po mreži 20 m, glej Popravki po popisu).

## Dan dirke 9. 12. 2026 (UKAZ 15.55, `js/world-eljem-dan.js`)

Viri: fotografije cestnih in mestnih dirk ter vozil služb v Tuniziji na Wikimedia Commons (licence CC, »Zasluge« v `README.md`); samo kot predloga za obliko in barve, nobena slika ni v igri. Brez imen prireditev, sponzorjev, napisov, znakov in oseb.

- **Po virih (možnost A):** kupi starih gum na zunanji strani ostrih ovinkov (d ≈ 515, 625, 778 od starta), rdeče-bel trak na kolih ob ulicah in na odprtem svetu ob areni, prometni stožci, redarji v odsevnih jopičih, redar z zastavo na startu in cilju, navadne rdeče zastave na drogovih (brez znaka), avto nacionalne garde (bel, olivno zelen pas, rdeča luč), policija (bela, moder spodnji pas, modra luč), rešilec civilne zaščite (rdeč, rumen pas) z ekipo v rdečih jopičih. Gledalcev ne dodaja (ostanejo graditeljevi, redki).
- **B (hitrostna preizkušnja, privzeta po odločitvi 9. 12., #1621):** trak, stožci, redarji, avti garde in redarjev, rešilec z ekipo (start, polovica, cilj); brez gum, zastav in policije.
- **C (A in več opreme):** jeklene ograje z gledalci, vodne pregrade, šotori, mize, cisterna, stranišča, zastavice, odr za kamero, redar z zastavo na betonskem bloku. Za Tunizijo v virih niso potrjeni, zato niso privzeti.
- **Postavitev:** vse za črto ograje (`br`/`bl` + odmik), na prostih tleh (ne v hišah, amfiteatru, stranski ulici, med gledalci); drevesa in množica se umaknejo (`exclPush`, `CR.avoid`). Nič ne trka, fizika vožnje je enaka. Kosi so v obstoječih kosih scene (brez novih materialov in klicev risanja).
- **Odločitev:** kartica `eljem-dan-dirke` v `docs/vprasanja.md`; slike `docs/slike/eljem-dan-dirke/` (A, B, C pri d 505, 778 in na cilju). Odločeno 9. 12. 2026: **B** (`dan.look = 'B'`).

## Dodelava 22. 12. 2026 (»kot v resnici«, odločitve uporabnika)
- **Stranske ceste: možnost A.** 43 priključkov (od 24. 12.; prej 42 in 23) po OSM (`stranske` v `js/tracks/eljem.js`), samo videz; slika prej/potem `docs/slike/dodelava/eljem-stranske.webp`.
- **Hiše: možnost A.** Samo hiše s tlorisi iz OSM (312 tlorisov, do 12 m od ceste 34); praznin ob ulicah ne zapolnjujemo z izmišljenimi hišami.
- **Ograji proge: možnost A.** Ostaneta, kjer sta (6–14 m od asfalta); izletna cona, `gravelAt` in `curbAt` nespremenjeni.
- **Vrzeli po virih:** OSM tu nima posameznih dreves, svetilk, postajališč ne višin stavb; ostanejo, kot so.

## Popravki po popisu (23. 12. 2026)

- **Popravljeno po virih (popis na #1627):** 19 manjkajočih priključkov stranskih ulic na podaljšavi (OSM); stavba 71 × 54 m pri d ≈ 1237 m, ~40 m od ceste (OSM; prej izpuščena zaradi meje 70 m); odprta tla brez gostih dreves: posamezne oljke po mreži 20 m, brez palm (karta krošenj 1 m; izmerjeno od d ≈ 2600 m, pravilo velja za vsa odprta tla).
- **Popravljen videz:** hiše imajo posamezna okna in vrata proti cesti namesto neprekinjenega temnega pasu, deblo palme je v enem kosu. Razpored oken, vrat in višine hiš so približek (OSM jih nima).
- **Mošeja (OSM `way` 1266123672, d ≈ 590–674 m levo; odločitev uporabnika 23. 12. 2026, `eljem_mosejja_2312` = A):** stoji na pravem mestu po tlorisu OSM. Pravi tloris (~1090 m²) sega do ~5 m od osi, ograja igre pa je tam ~17 m od osi, zato je del čez ograjo odrezan (ostane ~520 m², stena 1,4 m za ograjo); ograja in vožnja sta nespremenjeni. OSM ima samo obris: višina sten (7 m), okna, kvadratni minaret (~23 m), kupola in njuni mesti so **približek**. Imena v igri ni.
- **Slamnate strehe (odločitev uporabnika 23. 12. 2026, `eljem_strehe_2312` = B):** odstranjene vse štiri (2610 m desno; 2784, 3078 in 4010 m levo; `zivali.t` je prazen). Kamele ostanejo na istih mestih (3730 m levo ena, 4210 m levo tri) kot stalna prizora (`SCENE.eljem` v `js/world-zivali.js`), ker jih graditelj čistin med zdaj redkejšimi oljkami ne postavi več; štorklje in osli so od 23. 12. 2026 spet ob cesti (spodaj, »Odgovori 23. 12.«).

## Druga faza »bolj podobno resnici« (23. 12. 2026)

- **Popravljeno (napaka v risanju):** v ovinkih, tesnejših od odmika ograje, se je odmaknjena črta križala sama s seboj. Kos ograje je zato štrlel iz zidu proti cesti (d ≈ 512 in 625 m levo, manjša zanka d ≈ 600 m desno, dve pred startom), tla pred njim pa so imela gubo. Zid in bankina sta zdaj odrezana v presečišču (`zanke` v `js/world-eljem.js`); `bl`/`br`, trk in vožnja so nespremenjeni. Slika: `docs/slike/eljem-realizem/ograja.webp`.
- **Preverjeno, brez popravka:** vseh 42 stranskih ulic se ujema z OSM (preneseno 23. 12. 2026). Sedem je krajših od 60 m (d ≈ 1528, 1582, 1778, 1816, 1868 desno; 1750, 2120 levo), ker se širina ceste ustavi pred prvo hišo (od 24. 12. podaljšane, »Tretja faza«). Zidovi in tribuna iz OSM ležijo v tlorisu amfiteatra. Na vozišču ni predmetov, hiše in ograji ne lebdijo.
- **Odgovori 23. 12.** (odločitve uporabnika; slika pred in po: `docs/slike/eljem-realizem/odgovori-2312.webp`, vprašanja: `vprasanja.webp`; črta in širina sta enaki, vožnjo spremeni samo zadnja točka, višina):
  - *Trg, vrt in park (B, tlak in zelenje po obrisih OSM):* tlakovan trg ob areni (`way` 218657188, 1507 m², d ≈ 485–570 m levo), vrt (218657207, d ≈ 674–704 m levo) in park (1119186428, d ≈ 2129–2179 m desno; oljke, palmi in grma). OSM ima samo obris in `surface: paved`: velikost in barva plošč, robnik, trava in mesta rastlin so **približek**. Vrt in del trga ležita med cesto in ograjo igre, zato sta tam samo narisana (oprijem ob cesti je enak), vrt pa je brez dreves in robnika. Koda: `PLO` v `js/world-eljem.js`.
  - *Rastje:* oljke in palme ostanejo, drevesa so za okoli tretjino redkejša (na odprti ravnini okoli 4 na hektar). Karta krošenj 1 m (Meta / WRI) kaže do 45 m od ceste samo 35 skupin krošenj, visokih vsaj 3 m; nizkih in mladih dreves lahko ne zazna.
  - *Živali (A, nazaj ob cesto):* štorklje (2960 in 3960 m desno) in osli (3350 m desno, 4480 m levo) kot stalni prizori v `SCENE.eljem` (`js/world-zivali.js`); kamele ostanejo na svojih mestih. Živali drugih prog se ne premaknejo.
  - *Višina ceste (`eljem-visina-23-12` = A, izjema »spremeni vožnjo« samo za El Jem):* cesta je bila pri d ≈ 795–1315 in 1485–1755 m ~2–3,8 m prenizka, ker je priprava višin hišam brez višine v OSM odštela preveč (nizke hiše z ravno streho). Zdaj je tam višina po Copernicus DEM GLO-30, z zveznim prehodom na obeh koncih; spust za trgom (d ≈ 780 m) je bil ~7–8 %, zdaj je najbolj strm del popravljene ceste vzpon ~3,5 % pri d ≈ 1470 m. Tla ob cesti so dvignjena z njo (polno do 60 m, do 240 m v nič). GLO-30 je model površja (v mestu lahko meri tudi strehe), zato je višina **približek**; SRTM je služil samo za grobo primerjavo. Črta in širina sta enaki. Nov `recId` `eljem3` (rekordi in duh ločeno od stare višine), graf višin v meniju posodobljen; medalje so preračunane in ostanejo enake. Kratki videi menija kažejo še staro višino. Slika: `docs/slike/eljem-realizem/visina-2312.webp`.

## Tretja faza »čim bolj podobno resnici« (24. 12. 2026)

Prevožena vsa proga v obe smeri (kamera za avtom, posnetek na ~50 m), izbrana mesta še v dežju in ponoči. Spremenjen je samo seznam `stranske` (videz); os, višina, širina ceste, `bl`/`br` in trki so enaki. Slika pred (levo) in po (desno), d ≈ 1480 in 1770 m: `docs/slike/eljem-realizem/stranske-faza-3.webp`.

- **Odrezane stranske ceste (OSM):** na odprti ravnini so se ceste končale po 64 m, konec je bil v sliki, v OSM pa tečejo naprej. Zdaj so dolge 140–160 m ali do konca v zemljevidu; vse skupaj 5036 m namesto 2433 m.
- **Sedem ulic, ki so se v mestu ustavile po 17–58 m** (d ≈ 1528, 1582, 1778, 1816, 1868 desno; 1750, 2120 levo): zdaj tečejo med hišami 140 m.
- **Ulice pod zidovi hiš:** pri 9,1 m je 11 ulic starega mesta segalo pod zidove hiš iz OSM. Širina 21 ulic je zdaj po razmiku med obrisi hiš (3,5–8 m). OSM širin nima, zato so **ocena**; navadna stanovanjska ulica je v izvozu 8,8 m.
- **Nov priključek** d ≈ 612 m desno: slepa ulica, 31 m (`way` 218665715).
- **Ostanejo krajše od 64 m**, ker jim hiša iz OSM stoji na poti pri vsaki širini: d ≈ 954, 1073, 1359 levo; 984, 1019 desno.
- **Klici risanja in oglišča** (nizka raven, telefon): 122 (največ 135) in 253 tisoč (največ 400 tisoč); prej 122 (134) in 248 tisoč (387 tisoč).
- Nastavitve so v `tools/cesta/izvoz.py` (`PROGE['eljem']`: `podaljsaj`, `sirina`, `nadaljuj`); drugih prog ne spremenijo.

## Videz 25. 12. 2026: popis razlik do resničnega kraja (issue #2308)

Naročilo: proga naj bo čim bolj podobna resničnemu kraju. Popis je narejen pred popravki; oznaka **domneva** pomeni, da vira ni.

Viri: **[Z]** pogled iz zraka »El Djem Amphitheater aerial view.jpg«, **[S]** pogled od spredaj »Amphitheatre el djem.jpg«, **[N]** notranjost »El Jem Amphitheater.jpg« (Wikimedia Commons, samo predloga za obliko in barve, slike niso v igri); **[OSM]** izpis `api.openstreetmap.org` 26. 12. 2026; **[WC]** ESA WorldCover 2021; **[CH]** višine krošenj Meta/WRI.

| Kaj | V resnici | V igri pred popravki |
|---|---|---|
| Kamen amfiteatra | topel bež do rožnat kamen, vidne vrste klesancev, spran in lisast [S], [N] | gladke enobarvne ploskve brez vrst in fug |
| Polstebri | na vsakem slopu okrogel polsteber s kapitelom, v vseh treh nadstropjih [S] | ploščati pravokotni pasovi brez podstavka in kapitela |
| Vrh zidu | neraven, odlomljen, v vrhnjem pasu majhne pravokotne line [S], [N] | raven venec z nekaj štrclji |
| Podrta stran | zunanjega zidu ni, vidni so nizki prečni zidovi; ob vrzeli stoji kos polnega zidu [Z] | enakomerno odrezan rob |
| Hiše | nizke, eno do dve nadstropji, ravne strehe z nizkim zidom ob robu, notranja dvorišča, bela, krem in oker [Z] | škatle s pobarvanimi kvadrati za okna, gladka streha |
| Omet, okna, vrata | omet je lisast in zakrpan [Z]; police, polkna in mreže so **domneva** (nobena odprta fotografija ulice ni bila dosegljiva) | gladka barva, ploskev namesto okna |
| Višine hiš | [OSM] jih nima (ena stavba z oznako `building:levels=1`); ostanejo po površini, **domneva** | enako |
| Zidovi ob ulicah | [OSM] v mestu nima nobenega zidu dvorišča; 30 zidov je samo na arheološkem območju, d ≈ 438–713 m, 27–119 m od ceste | v podatkih proge je en zid |
| Drogovi, svetilke, drevesa | [OSM] jih v 90 m od ceste nima | jih ni; ne dodajam |
| Tla | svetla, peščena, suha zemlja s šopi suhe trave (raziskava zgoraj), v okolici mesta bež [Z] | ena oranžna ploskev, večkotne lise, rumene piramide namesto trave |
| Polja in oljčniki | nasadi v pravilnih vrstah na obdelani zemlji; v deževnem kmetovanju okolice Sfaxa 17–20 oljk na hektar (povzetek iskanja, izvirnika nisem prebral); [WC] kaže ob RR93 polja in redko rastje, [CH] 35 skupin krošenj nad 3 m v pasu 45 m | posamezna drevesa brez reda, tla brez brazd |
| Oblika oljke | nizko razvejano, vozlasto deblo, več srebrno zelenih krošenj; splošna podoba vrste, za ta kraj **domneva** | zelena krogla na palici |
| Oblika palme | hrapavo deblo, povešeni pernati listi; splošna podoba vrste, za ta kraj **domneva** | deblo z nekaj ploskimi trikotniki |
| Rob asfalta | prah in drobir čez rob; [OSM] za pločnik in robnik nima oznak | rumene in sive ploskvice čez robno črto |
| Ločilna ograja | ostane, kjer je in kakršna je (odločitev 24. 11.) | gladka svetla ploskev |

Kamere, potek, širina in fizika ostanejo, kot so.

### Kaj je spremenjeno (25. in 26. 12. 2026; `js/world-eljem.js`, `tools/znamenitost/eljem.py`)

| Kaj | Zdaj v igri | Osnova |
|---|---|---|
| Amfiteater | nov model: elipsa, prilegana obrisu (sredina 554,3, −701,8 m, polosi 73,8 × 63,5 m, zasuk −10,2°), 64 osi po 6,75 m, trije redi obokov s polstebri, vrste klesancev po 0,5 m, slika kamna; podrta stran na severu, druga manjša vrzel na zahodu-severozahodu, med njima kos polne višine. Prej je stal približno 5,6 m preveč južno in bil brez vira podrt na zahodu | [OSM], [Z], [S], [N]; strani podrtja so prebrane z dveh fotografij, natančnost približno 15° |
| Tla | svetla peščena tla z drobnim zrnom, lisami, kamenjem in šopi suhe trave namesto oranžnih ploskev in svetlih klinov ob robu | barve po [Z]; razpored **domneva** |
| Polja | parcele 144 × 96 m z omejki: oljčnik na obdelani zemlji 30 %, preorano 30 %, strnišče 22 %, praha 18 % | **domneva**: [OSM] tam nima parcel |
| Oljke | nasadi 6 × 4 drevesa na 24 m, petina mest praznih, posamezna stara drevesa na prahi, na oranju in strnišču nobenega; povprečno približno 4 na hektar. Krošnje iz neenakih kep z vejicami ozkih listov namesto krogel | gostota [CH] in prejšnja odločitev; oblika drevesa **domneva** |
| Palme | deblo in povešeni listi s sliko, 5,5–9,5 m | **domneva** |
| Hiše | omet, okna, modra vrata, ravne strehe z zidcem; tlorisi ostanejo (312 stavb), praznih mest ne zapolnjujem | tlorisi [OSM]; okna, vrata in barve ometa **domneva** |
| Džamija | kamnit podstavek, šilasta okna z mrežo, venec, streha z zidcem in malo kupolo, minaret z galerijo in svetilnico; stene 7 m, minaret približno 23 m; brez imena | obris [OSM]; višine in odprtine **domneva** |
| Ograja ob cesti | betonski elementi po 3 m s stiki, madeži in prahom, ob startu in cilju pobeljen zid; mesto in višina nespremenjena | videz **domneva** |
| Trg, vrt, park | tlakovci 0,6 m, suha trava | obris [OSM], svetel tlak [S]; velikost plošč **domneva** |

**Katera stran je podrta.** Na [Z] padajo sence proti gledalcu, zato gledalec stoji na severu in gleda proti jugu; daljša os stavbe teče od leve proti desni. Okrogel vrt levo spredaj se ujema z vrtom iz [OSM] pri d ≈ 674–704 m. Podrta stran je torej severna, proti cesti: cesta gre mimo nje med d ≈ 590 in 750 m, oddaljena približno 35–60 m.

Model od blizu ima 39.843 oglišč in 22.689 trikotnikov (934 KB), daljni od 420 m naprej 5.847 oglišč in 3.454 trikotnikov (139 KB). Vejice z listi so prosojne samo na višjih stopnjah podrobnosti; na stopnji NIZKA so krošnje polne in imajo manj kep.

Na `js/world-eljem.js` se zdaj ne navezujejo več deli za El Jem v `js/world-realizem-bt4.js` in `js/world-chase-bt38.js`, `-bt56.js`, `-bt81.js` (`World.ext.eljemRob` nima več klica). Datoteke so skupne, zato ostanejo nespremenjene.

### Meritve (26. 12. 2026)

Klici risanja in oglišča na sliko, povprečje šestih mest kroga (v oklepaju največ); meja je približno 300 klicev in 900 tisoč oglišč. Vse je izmerjeno s programskim risanjem v brskalniku, ne na telefonu.

| Stopnja (`tests/browser/perf.test.mjs`) | Prej | Potem |
|---|---|---|
| NIZKA, 844 × 390, klici | 121 (133) | 98 (109) |
| NIZKA, 844 × 390, oglišča | 260 tisoč (408 tisoč) | 248 tisoč (439 tisoč) |
| NIZKA, čas JS na sliko | 1,70 ms | 1,72 ms |
| VISOKA, 1600 × 900, klici | 144 (154) | 120 (138) |
| VISOKA, 1600 × 900, oglišča | 284 tisoč (452 tisoč) | 345 tisoč (602 tisoč) |
| Cel svet proge (`world.test.mjs`): kosi in oglišča | 510 in 740.533 | 407 in 794.589 |

- NIZKA prej je merjena z že prenesenimi stranskimi ulicami faze 3, VISOKA prej na `main` `556d820ff`.
- Vožnja je nespremenjena: `PROGE=eljem node tests/golden.test.js` se v vseh sedmih primerih ujema z referenco.
- `PROGE=eljem node tests/browser/znamenitost-asfalt.test.mjs`: nobeno oglišče amfiteatra ni nad cesto.
- `PROGE=eljem node tests/browser/world.test.mjs` javi razliko do shranjene reference, ker je svet proge nov; referenca (`tests/golden/proge/eljem.json`) se osveži po združitvi.
- `PROGE=eljem node tests/browser/ograje.test.mjs` javi 43 razlik v zapisu ograj. Povzročijo jih stranske ulice faze 3, ne videz: skupna datoteka `js/data/ograje.js` potrebuje `node tools/trki/barkind.mjs --zapisi eljem`. Veja faze 3 ta zapis že ima.

Slike prej in potem (dan, večer, dež, pokonci) so na veji `slike/eljem-videz-2512`, mapa `eljem/`.

Vpis treh fotografij ([Z], [S], [N]) v `docs/zasluge/eljem.md` in `README.md` gre v ločen PR (pravilo O-19-4). Licence posameznih slik še niso preverjene, ker strani Wikimedia Commons 26. 12. 2026 iz seje niso bile dosegljive; slike so bile samo predloga in niso v igri. (Dopolnjeno 28. 12. 2026: glej krog 5.)

## Videz, krog 3 (27. 12. 2026): svetloba, sence, drobni detajli

Hiše, drevesa in ograja so stali na enako svetlih tleh brez stika, rob asfalta je bil raven kot po ravnilu. Trasa, višine, širine, mesto in višina ograje ter fizika ostanejo, kot so. Novih virov ni; vse spodaj je **domneva** po splošnem videzu, položaji hiš in amfiteatra so iz [OSM].

| Kaj | Zdaj v igri (`js/world-eljem.js`) |
|---|---|
| Senca ob vznožju | ena slika sence od zgoraj za mesto (`ejSenca`; 0,6 m na točko, na NIZKI 1 m), ki jo bere senčilnik tal: hiše 3,2 m, džamija 3,2 m, amfiteater 5 m, drevesa po krošnji; brez dodatnih klicev risanja |
| Vznožje ograje | tla ob betonskih elementih so temnejša na obeh straneh, v odprtih ustjih stranskih ulic ne; ena vrsta točk več na bankini |
| Rob asfalta | prah sega neenakomerno do 0,2 m čez rob, ob ustjih ne; samo risanje, širina ceste je ista |
| Tla | močnejše lise v pesku; polja nespremenjena |
| Strehe | temnejše vznožje sobic na strehi in notranje strani zidca |
| Prag | nizek betonski prag 1,5 × 0,42 m pred vhodnimi vrati |

### Meritve (27. 12. 2026)

Programsko risanje v brskalniku, ne telefon. NIZKA, 480 × 270, avto stoji, štiri različice izmenično v istem brskalniku, mediana 88 slik na mesto (28. 12. 2026):

| Mesto (m od starta) | `main` | Pred krogom 3 | Krog 3 | Po pocenitvi | Proti `main` |
|---|---|---|---|---|---|
| 450 | 54,8 ms | 72,5 ms | 74,8 ms | 54,2 ms | −1 % |
| 778 | 48,0 ms | 62,5 ms | 64,4 ms | 48,3 ms | +1 % |
| 1050 | 46,2 ms | 67,9 ms | 69,7 ms | 50,3 ms | +9 % |
| 2700 | 42,4 ms | 49,1 ms | 50,5 ms | 36,6 ms | −14 % |

Prvotna tabela kroga 3 (27. 12., okoli 131 do 137 ms, »brez razlike«) je bila napačna: strani v ozadju sta ves čas risali in razliko zabrisali. V resnici je bil krog 3 za 3 % počasnejši od stanja pred njim, vse skupaj pa do 51 % počasnejše od `main`.

### Pocenitev na NIZKI (28. 12. 2026)

Samo najnižja raven podrobnosti; na visoki so mreže, slike in senčilniki nespremenjeni.

- **Tla**: svoj senčilnik (`ejTlaMatN`): velike lise in prah se izračunajo enkrat ob gradnji, zrno se bere enkrat na točko, parcele in senca samo tam, kjer so.
- **Slike proge**: navadno filtriranje (brez anizotropije, ena raven pomanjšave).
- **Hiše**: kosi po 96 m namesto 256 m, da se nevidne ne rišejo; hiše s središčem nad 24 m od ceste imajo ravno streho v višini zidca in nimajo dvorišča.
- **Vrstni red**: tla se rišejo za hišami, cesto in avti, zato se skriti deli tal ne računajo. Slika je enaka: od približno 2 milijonov barvnih vrednosti se jih na štirih mestih razlikuje 3 do 23 (robne točke).

Čas ene slike na NIZKI (480 × 270, programsko risanje, kamera za avtom, mediana 200 izmeničnih meritev, riše ena stran naenkrat, veja združena z `main` ace6046):

| Mesto | `main` | pred vrstnim redom | zdaj | zdaj proti `main` |
|---|---|---|---|---|
| 450 m | 54,5 ms | 54,4 ms | 49,1 ms | −10 % |
| 778 m | 48,2 ms | 48,4 ms | 40,4 ms | −16 % |
| 1050 m | 46,3 ms | 50,9 ms | 43,4 ms | −6 % |
| 2700 m | 42,2 ms | 36,6 ms | 33,6 ms | −20 % |

`perf.test.mjs` (NIZKA, 844 × 390): klici 106 (133) prej in potem, oglišča 254 tisoč (439) prej in 260 tisoč (447) potem; po pocenitvi 107 klicev (131) in 222 tisoč oglišč (395). Cel svet proge: 407 kosov, 804.693 oglišč (prej 794.589).

`golden.test.js` se ujema v vseh sedmih primerih. `world.test.mjs` (stara referenca) in `ograje.test.mjs` (43 razlik v skupni `js/data/ograje.js`) sta rdeča enako kot pred tem krogom.

Slike prej in potem (dan, dež) so na veji `slike/eljem-2712`, mapa `eljem/`; NIZKA pred pocenitvijo in po njej: `eljem/nizka-*.jpg`. Pari `main` ace6046 (levo) in veja (desno) z istih mest: `eljem/main-veja/`.

## Videz, krog 4 (28. 12. 2026): značaj kraja

Samo videz (`js/world-eljem.js`); trasa, višine, širine, ograja, prag pred vrati in fizika so nespremenjeni. Vse stoji za ograjo in v obstoječih snoveh; nova je ena mreža (kos trave ob amfiteatru).

| Kaj | Zdaj v igri | Podlaga |
|---|---|---|
| Zeleni pas ob amfiteatru | trava z nizkim kamnitim robom, okoli 430 m od starta na levi; cesta vidi le vzhodni konec, ostalo je za amfiteatrom | obris [OSM] pot 218657206 (`landuse=village_green`); barva trave in rob sta domneva; dreves OSM nima, zato jih ni |
| Mize pred lokali | senčniki, mize in stoli pri štirih točkah: 436, 518 in 536 m na desni, 788 m na levi; brez imen in napisov | lega ob cesti [OSM] (`amenity=cafe`, `restaurant`); oblika, barve in število miz so domneva. Točke so v igri deloma na bankini, zato mize stojijo za ograjo v isti višini ceste |
| Ravne strehe | satelitski krožniki, rezervoarji za vodo in vrvi s perilom na hišah do 24 m od ograje; na NIZKI manj perila in preprostejše oblike | domneva: vira z odprto licenco nisem našel |

Opuščeno: žive meje iz opuncij med parcelami. OSM jih nima in odprtega vira zanje ni bilo.

### Meritve (28. 12. 2026)

NIZKA, 480 × 270, programsko risanje, kamera za avtom, izmenično z `main` ace6046 (veja združena z njim), riše ena stran naenkrat; mediana 304 meritev, pri 520, 900 in 1500 m 256:

| Mesto | `main` | zdaj | zdaj proti `main` |
|---|---|---|---|
| 450 m | 54,5 ms | 49,9 ms | −8 % |
| 520 m | 52,3 ms | 48,1 ms | −8 % |
| 778 m | 48,3 ms | 41,2 ms | −15 % |
| 900 m | 51,0 ms | 44,8 ms | −12 % |
| 1050 m | 46,2 ms | 43,9 ms | −5 % |
| 1500 m | 47,4 ms | 43,8 ms | −8 % |
| 2700 m | 42,3 ms | 33,9 ms | −20 % |

`perf.test.mjs` (NIZKA, 844 × 390): 108 klicev (največ 131), 226 tisoč oglišč (največ 403 tisoč); v krogu 3 je bilo 107 (131) in 222 tisoč (395). Cel svet proge: 408 kosov, 844.667 oglišč (prej 407 in 804.693).

Rdeča ostaneta `world.test.mjs` (stara referenca) in `ograje.test.mjs` (istih 43 razlik kot v krogu 3, čaka `barkind --zapisi eljem`).

Pari `main` ace6046 (levo) in veja (desno), dan in dež, visoka in NIZKA: veja `slike/eljem-2712`, mapa `eljem/krog4/`.

### Pocenitev tal na SREDNJI in VISOKI (28. 12. 2026)

Neodvisni pregled je na SREDNJI nameril +22 do +58 %, na VISOKI +16 do +47 % nad `main`; drago je bilo senčilo tal. Zdaj imajo vse ravni eno senčilo (`ejTlaMat`): velike lise in prah se izračunajo enkrat v ogliščih, zrno se bere enkrat na piksel, tla se rišejo po hišah in cesti. SREDNJA in VISOKA dodatno berejo lise na njivah, da brazde niso ravne; VISOKA ima za tla še anizotropno filtriranje 2. Na SREDNJI se hiše delijo na manjše kose (96 m), kot na NIZKI.

Pogoji: 480 × 270, programsko risanje, kamera za avtom, izmenično z `main` 1c313ed, riše ena stran naenkrat; mediana (NIZKA in VISOKA 35 meritev na mesto, SREDNJA 55), ms `main` → zdaj:

| Mesto | NIZKA | SREDNJA | VISOKA |
|---|---|---|---|
| 410 m | 67,7 → 57,0 (−16 %) | 60,1 → 56,3 (−6 %) | 80,7 → 82,1 (+2 %) |
| 450 m | 59,9 → 55,7 (−7 %) | 57,1 → 56,4 (−1 %) | 76,8 → 80,1 (+4 %) |
| 520 m | 58,3 → 53,8 (−8 %) | 55,3 → 53,0 (−4 %) | 75,8 → 81,7 (+8 %) |
| 778 m | 58,0 → 47,8 (−18 %) | 50,1 → 47,9 (−4 %) | 70,8 → 71,4 (+1 %) |
| 900 m | 56,8 → 49,9 (−12 %) | 54,2 → 52,9 (−2 %) | 74,8 → 76,7 (+3 %) |
| 1050 m | 52,8 → 50,7 (−4 %) | 49,0 → 50,6 (+3 %) | 70,2 → 75,2 (+7 %) |
| 1500 m | 55,2 → 51,2 (−7 %) | 49,2 → 49,2 (0 %) | 73,2 → 76,5 (+5 %) |
| 2700 m | 47,6 → 40,2 (−16 %) | 44,5 → 38,8 (−13 %) | 59,8 → 58,5 (−2 %) |

Razlika v videzu na VISOKI proti krogu 4: zemlja od okoli 50 m naprej je malo mehkejša, pri tleh ob avtu, hišah, zidovih in cesti razlike na slikah ni videti.

Pari slik `main` (levo) in veja (desno) za vse tri ravni ter krog 4 proti zdaj: veja `slike/eljem-2712`, mapa `eljem/krog4b/`.

### VISOKA z rezervo (28. 12. 2026)

Drugi pregled je na VISOKI pri 520 in 1050 m nameril do +13 % nad `main`. Hiše se zdaj na vseh ravneh delijo na kose po 96 m (prej na VISOKI 256 m), slike na hišah se berejo iz najbližje pomanjšave; tla na VISOKI ostanejo ostrejša. Na primerjanih slikah razlike ni videti.

Pogoji kot zgoraj, `main` 593f2a6, suho in dež; mediana 65 do 100 meritev na mesto (13 do 20 izmeničnih krogov), ms `main` → zdaj:

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 410 m | 56,5 → 49,3 (−13 %) | 56,3 → 48,9 (−13 %) | 58,1 → 54,4 (−6 %) | 57,1 → 52,0 (−9 %) | 78,1 → 77,9 (0 %) | 75,5 → 73,6 (−3 %) |
| 450 m | 53,9 → 49,6 (−8 %) | 54,2 → 49,4 (−9 %) | 56,8 → 55,1 (−3 %) | 55,1 → 53,0 (−4 %) | 76,0 → 78,4 (+3 %) | 74,0 → 75,5 (+2 %) |
| 520 m | 51,6 → 47,4 (−8 %) | 49,1 → 46,0 (−6 %) | 53,0 → 51,6 (−3 %) | 49,8 → 48,7 (−2 %) | 71,7 → 75,0 (+5 %) | 68,3 → 70,9 (+4 %) |
| 778 m | 47,5 → 40,2 (−15 %) | 47,4 → 40,3 (−15 %) | 49,2 → 46,2 (−6 %) | 48,1 → 44,5 (−7 %) | 68,3 → 66,8 (−2 %) | 66,4 → 65,0 (−2 %) |
| 900 m | 49,8 → 43,6 (−12 %) | 48,7 → 42,7 (−12 %) | 52,3 → 50,1 (−4 %) | 49,9 → 47,7 (−4 %) | 71,6 → 72,8 (+2 %) | 68,6 → 69,0 (+1 %) |
| 1050 m | 45,5 → 43,3 (−5 %) | 45,8 → 42,8 (−7 %) | 47,8 → 49,1 (+3 %) | 46,4 → 47,0 (+1 %) | 67,0 → 70,5 (+5 %) | 65,9 → 68,6 (+4 %) |
| 1500 m | 46,4 → 42,2 (−9 %) | 46,7 → 42,6 (−9 %) | 48,0 → 46,5 (−3 %) | 46,5 → 45,2 (−3 %) | 69,4 → 71,8 (+3 %) | 68,2 → 69,1 (+1 %) |
| 2700 m | 41,5 → 33,8 (−19 %) | 41,9 → 33,3 (−21 %) | 43,3 → 37,7 (−13 %) | 42,5 → 36,3 (−15 %) | 57,4 → 56,6 (−1 %) | 55,6 → 54,3 (−2 %) |

Pari slik pred to spremembo (levo) in po njej (desno), VISOKA: veja `slike/eljem-2712`, mapa `eljem/krog4c/`.

## Videz, krog 5 (28. 12. 2026): materiali od blizu

Popravljene so površine, ki so bile od blizu gladke ali zabrisane. Relief je narisan v slike, ki jih je proga že imela: novih slik, materialov in klicev risanja ni. Nova geometrija je samo omet na parapetih.

| Kaj | Zdaj | Vir |
|---|---|---|
| Tla | drobne grudice s svetlo in senčno stranjo, več kamenčkov, različno svetli, z izrazitejšo senco | barve [Z], zrnatost **domneva** |
| Omet hiš | neravna, na roko zaglajena površina pod lisami in razpokami | lisast in zakrpan omet [Z], relief **domneva** |
| Parapeti ob cesti | omet s sledovi vode namesto gladke barve; samo pri hišah ob cesti | **domneva** |
| Ravne strehe | hrapav estrih pod zaplatami in razpokami | **domneva** |
| Kamen amfiteatra | razjedena površina klesancev; vrste kamna ostanejo vidne | spran in lisast kamen [S], [N] |
| Betonska ograja | pore, stik opaža, luknje za dviganje s sledjo rje; lega in višina enaki | **domneva** |
| Tlak trga | senca ob robovih plošč, okrušeni vogali, pesek v fugah | svetel tlak [S], podrobnosti **domneva** |

Prag pred vrati je nespremenjen (čaka odločitev uporabnika).

**Licence treh fotografij.** [Z]: avtor Hp.Baumeler (izrez Moumou82), CC BY-SA 4.0; [S]: avtor Mrabet.amir, CC BY-SA 4.0; [N]: avtor Trsqr, CC BY-SA 1.0. Vpisane so v `README.md`, »Zasluge«. Strani Wikimedia Commons iz seje niso dosegljive, zato so podatki iz povzetkov spletnega iskanja; pred `main` naj jih nekdo potrdi na straneh datotek.

### Meritve (28. 12. 2026)

`main` 35b6786d4 proti tej veji, 480 × 270, programsko risanje; mediana 60 do 100 meritev na mesto (12 do 20 izmeničnih krogov), ms `main` → zdaj:

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 410 m | 56,4 → 50,1 (−11 %) | 56,7 → 49,0 (−14 %) | 58,8 → 54,5 (−7 %) | 56,8 → 52,1 (−8 %) | 81,3 → 80,2 (−1 %) | 79,0 → 76,6 (−3 %) |
| 450 m | 54,1 → 49,9 (−8 %) | 53,9 → 49,6 (−8 %) | 57,3 → 54,8 (−4 %) | 55,3 → 53,5 (−3 %) | 79,1 → 79,8 (+1 %) | 75,9 → 77,6 (+2 %) |
| 520 m | 51,5 → 47,5 (−8 %) | 49,3 → 46,0 (−7 %) | 53,2 → 51,3 (−4 %) | 50,4 → 48,7 (−3 %) | 75,0 → 77,3 (+3 %) | 69,9 → 72,6 (+4 %) |
| 778 m | 47,9 → 41,2 (−14 %) | 47,3 → 40,6 (−14 %) | 49,8 → 46,4 (−7 %) | 48,4 → 44,9 (−7 %) | 71,2 → 69,8 (−2 %) | 67,8 → 66,6 (−2 %) |
| 900 m | 50,0 → 44,2 (−12 %) | 49,3 → 43,6 (−12 %) | 52,5 → 50,2 (−4 %) | 50,1 → 48,2 (−4 %) | 76,1 → 75,7 (−1 %) | 70,5 → 71,0 (+1 %) |
| 1050 m | 46,1 → 44,2 (−4 %) | 46,1 → 43,6 (−5 %) | 48,2 → 49,6 (+3 %) | 46,7 → 47,9 (+3 %) | 70,4 → 73,9 (+5 %) | 67,2 → 70,1 (+4 %) |
| 1500 m | 46,8 → 42,9 (−8 %) | 47,0 → 42,5 (−10 %) | 48,2 → 46,8 (−3 %) | 46,9 → 45,5 (−3 %) | 73,9 → 74,7 (+1 %) | 70,7 → 72,1 (+2 %) |
| 2700 m | 42,3 → 33,9 (−20 %) | 41,8 → 33,5 (−20 %) | 43,6 → 37,8 (−13 %) | 42,3 → 36,5 (−14 %) | 60,2 → 59,5 (−1 %) | 57,5 → 56,6 (−2 %) |

Šteje razmerje, ne ms: na pravi grafični kartici so časi drugačni. Pari slik (levo `main`, desno veja), suho in dež: veja `slike/eljem-2712`, mapa `eljem/krog5/`.

## Videz, krog 6 (28. 12. 2026): druga primerjava z resničnostjo

Prva primerjava (krog 2) je barve brala s treh fotografij. Tokrat je merilo izmerjena barva s satelita, da ni odvisna od luči in obdelave posamezne fotografije.

**Vir**: Sentinel-2 L2A, ploščica 32SPE, 10 m na točko, 14 jasnih posnetkov (januar, april, julij, avgust, oktober 2025 in 2026); mediana poletja in jeseni. Tla so vzeta 25 do 90 m od ceste. Razmerja so v linearni svetlobi: R/B pove, kako rumena ali rdeča je barva. Meritev v igri: ista razmerja na slikah kamere za avtom, VISOKA, suho.

| Kaj | V resnici (R/B) | Igra prej, krog 5 | Zdaj | Kaj še ostaja |
|---|---|---|---|---|
| Tla v mestu | sivkasto bež, 1,50–1,61 | peščeno rumena, 2,1–2,8 | 1,5–1,7 | po dodatku kroga 7 |
| Tla ob amfiteatru | 1,56–1,67 | 2,5–2,6 | 1,7–1,8 | po dodatku kroga 7 malo pretopla |
| Njive | temnejša, bolj rdeče rjava, 1,85–2,28 | 3,5–3,8 | 1,9–2,2 | svetlost proti mestu 0,66: v igri 0,65 |
| Kamen amfiteatra | 1,72 | 2,5 | 2,2 | malo pretopel |
| Hiše z okolico (141 stavb, nad 9 m) | 1,57 (1,39–1,71) | oker stene nad 2,5 | oker svetlejši in manj nasičen, strehe svetlejše | 10-metrska točka zajame streho in dvorišče, zato je mera groba |
| Parcele | različno velike in obrnjene | mreža 144 × 96 m | nespremenjeno | mreža je **domneva** |
| Drevesne vrste na poljih | pozimi vidne pike v vrstah (verjetno oljke) | jih ni | nespremenjeno | brez vira za posamezna drevesa jih ne dodajamo |
| Višine hiš, oprema ulic | javni viri jih nimajo | približek | nespremenjeno | **domneva** |

- Popravek tal velja samo na toplem soncu. V dežju je luč nevtralna in barve tal ostanejo take kot v krogu 5; z istim popravkom bi bila tla v dežju siva brez rjavega odtenka (R/B 1,0).
- **Cena**: na njivah je drugo branje slike na vsaki točki zaslona zamenjano z računom v ogliščih. VISOKA ima namesto dvojne anizotropije ostrejšo raven slike. Nove geometrije, slik, materialov in klicev risanja ni.
- Prag pred vrati je nespremenjen (čaka odločitev uporabnika).

### Meritve kroga 6 (28. 12. 2026)

`main` 35b6786d4 proti tej veji, 480 × 270, programsko risanje; mediana 60 do 95 meritev na mesto v izmeničnih krogih, ms `main` → zdaj:

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 410 m | 59,4 → 51,6 (−13 %) | 57,2 → 50,2 (−12 %) | 60,0 → 55,5 (−7 %) | 57,6 → 53,4 (−7 %) | 82,4 → 81,3 (−1 %) | 79,4 → 77,5 (−2 %) |
| 450 m | 56,3 → 51,9 (−8 %) | 55,0 → 50,1 (−9 %) | 58,0 → 56,4 (−3 %) | 56,8 → 54,8 (−4 %) | 79,6 → 80,9 (+2 %) | 77,0 → 78,0 (+1 %) |
| 520 m | 54,2 → 49,3 (−9 %) | 50,5 → 46,8 (−7 %) | 54,5 → 52,9 (−3 %) | 50,6 → 49,7 (−2 %) | 74,3 → 77,6 (+4 %) | 70,7 → 74,2 (+5 %) |
| 778 m | 49,7 → 42,2 (−15 %) | 48,2 → 40,9 (−15 %) | 50,5 → 47,8 (−5 %) | 48,8 → 45,8 (−6 %) | 71,2 → 70,4 (−1 %) | 69,2 → 67,7 (−2 %) |
| 900 m | 52,2 → 46,2 (−11 %) | 50,2 → 43,8 (−13 %) | 53,8 → 51,8 (−4 %) | 50,4 → 49,2 (−2 %) | 75,9 → 74,9 (−1 %) | 72,2 → 72,1 (0 %) |
| 1050 m | 47,7 → 45,6 (−4 %) | 47,4 → 44,5 (−6 %) | 49,2 → 50,9 (+3 %) | 47,7 → 49,1 (+3 %) | 69,8 → 73,8 (+6 %) | 67,8 → 71,2 (+5 %) |
| 1500 m | 49,6 → 45,0 (−9 %) | 48,0 → 43,8 (−9 %) | 49,1 → 48,6 (−1 %) | 47,7 → 47,1 (−1 %) | 73,3 → 75,4 (+3 %) | 72,2 → 72,9 (+1 %) |
| 2700 m | 44,1 → 34,9 (−21 %) | 43,5 → 34,0 (−22 %) | 44,7 → 37,8 (−15 %) | 42,6 → 36,3 (−15 %) | 61,1 → 56,8 (−7 %) | 58,1 → 55,5 (−4 %) |

**Najslabše mesto: 1050 m, VISOKA, suho, +6 %** (dež +5 %). Na 2700 m je zdaj hitreje kot `main` na vseh ravneh (VISOKA −7 % suho, −4 % dež).

Pri 960 × 540 (VISOKA, 90 do 95 meritev): 1050 m +2 % suho in +1 % dež; 2700 m −4 % suho in −5 % dež. Pregled kroga 5 je na 2700 m v dežju nameril +9 do +11 %; tu se tega ni dalo ponoviti (tudi s kodo kroga 5 ne), stroški pa so tam vseeno zmanjšani.

Šteje razmerje, ne ms. Pari slik (levo `main`, desno veja), suho in dež: veja `slike/eljem-2712`, mapa `eljem/krog6/`.

## Videz, krog 7 (28. 12. 2026): zadnji pregled desetih najšibkejših mest

Cela proga je bila pregledana s kamero za avtom na 24 mestih (vsakih 230 m), VISOKA in NIZKA. Izbranih je deset najšibkejših mest. Spremenjene so samo barve; novih teles, slik in klicev risanja ni.

| # | Mesto | Kaj je bilo narobe | Zdaj | Vir |
|---|---|---|---|---|
| 1 | vsa proga, NIZKA | tla presiva: mesto R/B 1,11–1,20, ob amfiteatru 1,26, njive 1,58–1,69 | 1,33–1,45; 1,63–1,70; 2,07–2,22 | Sentinel-2: 1,50–1,61; 1,56–1,67; 1,85–2,28 |
| 2 | 4389 m, neasfaltirana stranska cesta | bled, zelenkast gramoz | rjava uhojena zemlja | OSM (kolovoz); odtenek **domneva** |
| 3 | 690 m, zeleni pas ob amfiteatru | rumeno olivna | bolj siva, suha zelena | obris OSM; odtenek **domneva** |
| 4 | 2130 m, park | rumeno olivna | enako kot zeleni pas | obris OSM; odtenek **domneva** |
| 5 | robniki zelenic in trga | bledo rumeni | siv beton | **domneva** |
| 6 | konec proge, betonski bloki | rumeni | siv beton kot ograja | po ograji na progi |
| 7 | 0 m, portal starta | rumenkast, živo rdeča črta | hladnejša bela, temnejša rdeča, sivi stebri | **domneva** |
| 8 | oljke, najbolj 2070 m | svetle in ploske krošnje | temnejše, spodaj in znotraj bolj v senci | **domneva** |
| 9 | 3220 m, njive | enakomerna ploskev | močnejše počasne lise svetlosti | različna svetlost njiv: Sentinel-2; oblika lis **domneva** |
| 10 | bankina med asfaltom in ograjo | svetel, enakomeren pas | temnejši, uhojeni odseki, dolgi nekaj deset metrov | **domneva** |

- Dodatek po pregledu kroga 7: tla na SREDNJI in VISOKI so manj topla (samo barvni množitelj v `ejTlaMat`): mesto 1,54–1,65, ob amfiteatru 1,72–1,81, njive 1,94–2,15; dež in čas risanja se nista opazno spremenila (najslabše 1050 m, VISOKA, +6 % proti `main`).
- Vrste kock pri 700 m levo so klesanci iz modela amfiteatra (`tools/znamenitost/eljem.py`) in ostanejo.
- Barva neasfaltirane ceste je podana v `js/world-eljem.js`, ker se `js/tracks/eljem.js` ne ureja ročno.
- Prag pred vrati je nespremenjen (čaka odločitev uporabnika).

### Meritve kroga 7 (28. 12. 2026)

`main` 35b6786d4 proti tej veji, 480 × 270, programsko risanje; mediana 65 do 95 meritev na mesto v izmeničnih krogih, ms `main` → zdaj:

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 410 m | 58,2 → 51,1 (−12 %) | 56,8 → 49,3 (−13 %) | 59,4 → 55,1 (−7 %) | 57,2 → 52,5 (−8 %) | 80,0 → 79,4 (−1 %) | 78,3 → 76,7 (−2 %) |
| 450 m | 55,3 → 50,9 (−8 %) | 55,0 → 49,9 (−9 %) | 57,3 → 55,8 (−3 %) | 55,5 → 53,9 (−3 %) | 77,5 → 79,4 (+2 %) | 75,8 → 78,5 (+4 %) |
| 520 m | 52,5 → 48,6 (−7 %) | 49,8 → 46,7 (−6 %) | 53,8 → 52,2 (−3 %) | 50,1 → 49,1 (−2 %) | 73,3 → 76,4 (+4 %) | 69,6 → 73,0 (+5 %) |
| 778 m | 48,8 → 42,1 (−14 %) | 48,2 → 41,2 (−15 %) | 50,2 → 47,3 (−6 %) | 48,4 → 45,0 (−7 %) | 70,0 → 68,9 (−2 %) | 68,3 → 66,5 (−3 %) |
| 900 m | 51,3 → 45,3 (−12 %) | 49,3 → 43,9 (−11 %) | 53,2 → 51,2 (−4 %) | 49,9 → 48,5 (−3 %) | 73,7 → 74,3 (+1 %) | 71,2 → 71,5 (0 %) |
| 1050 m | 47,1 → 45,3 (−4 %) | 46,2 → 44,3 (−4 %) | 48,1 → 50,2 (+4 %) | 46,7 → 48,1 (+3 %) | 69,0 → 72,3 (+5 %) | 66,9 → 71,0 (+6 %) |
| 1500 m | 47,9 → 44,3 (−8 %) | 47,2 → 43,4 (−8 %) | 48,5 → 47,9 (−1 %) | 46,9 → 46,1 (−2 %) | 72,0 → 74,1 (+3 %) | 70,6 → 72,2 (+2 %) |
| 2700 m | 42,9 → 35,1 (−18 %) | 42,5 → 34,2 (−20 %) | 43,9 → 37,5 (−15 %) | 42,4 → 35,7 (−16 %) | 58,5 → 55,9 (−4 %) | 57,7 → 54,6 (−5 %) |

**Najslabše mesto: 1050 m, VISOKA, dež, +6 %** (suho +5 %). Pri 960 × 540 (VISOKA, 90 meritev): 1050 m +2 %, 2700 m −5 %, suho in dež enako.

Šteje razmerje, ne ms. Pari slik (levo `main`, desno veja): veja `slike/eljem-2712`, mapa `eljem/krog7/` (`suho-`, `dez-`, `nizka-suho-`).

### VISOKA in SREDNJA po nastavitvah (28. 12. 2026)

Meja je do 10 % počasneje od `main` na vsakem mestu, tudi z »Grafika: Normalno« in s cenejšimi sencami. Videz je ostal, delo je manjše (`js/world-eljem.js`):

- **tla v kosih po 128 m** namesto 256 m na SREDNJI in VISOKI (`cetrt`; iste točke in normale): kar je zunaj kadra, se ne računa;
- **material tal za vsak kos posebej** (`gMatZa`): brez njiv, kjer njiv ni, in brez senc ob stenah, kjer jih ni;
- **zvarjena oglišča** (`ejZvari`), palme v kosih po 64 m, lise tal izračunane vnaprej, za ograjo manj in širše bilke;
- **senca ob vznožju sten** v kosih po 128 m (`out.aoCell`).

`main` 7e7b1196a (z #2409) proti veji, 844 × 390, kamera za avtom, programsko risanje; mediana izmeničnih krogov (najmanj 40 meritev na mesto in nastavitev). V celici so razlike v % po vrsti: Visoko / Normalno / Visoko s cenejšimi sencami / Normalno s cenejšimi sencami. Šteje razmerje, ne ms.

| Mesto | NIZKA | SREDNJA | VISOKA |
|---|---|---|---|
| 410 m, suho | −14 / −17 / −12 / −15 | −14 / −16 / −12 / −13 | −11 / −12 / −10 / −5 |
| 450 m, suho | −9 / −13 / −10 / −11 | −10 / −12 / −10 / −9 | −8 / −6 / −8 / −8 |
| 800 m, suho | −4 / −4 / −4 / −4 | 0 / −2 / −1 / 0 | −6 / 0 / +1 / +6 |
| 1050 m, suho | −7 / −5 / −3 / −5 | −6 / −6 / −2 / −2 | −1 / 0 / 0 / −9 |
| 1200 m, suho | −6 / −6 / −8 / −8 | −8 / −8 / −6 / −9 | −13 / −7 / −4 / −6 |
| 1700 m, suho | 0 / +2 / +1 / +1 | −4 / −6 / −3 / −2 | −14 / −3 / −2 / +1 |
| 2700 m, suho | −14 / −22 / −15 / −19 | −14 / −20 / −13 / −19 | −12 / −14 / −13 / −13 |
| 4500 m, suho | −10 / −14 / −10 / −14 | −6 / −6 / −4 / −7 | +2 / −1 / −1 / −3 |
| 410 m, dež | −12 / −16 / −9 / −15 | −14 / −15 / −12 / −13 | −9 / −9 / −10 / −4 |
| 450 m, dež | −9 / −11 / −9 / −12 | −9 / −12 / −11 / −8 | −8 / −6 / −9 / −3 |
| 800 m, dež | −4 / −6 / +1 / −4 | −2 / −4 / −2 / −3 | −2 / −5 / −1 / +4 |
| 1050 m, dež | −7 / −6 / −8 / −2 | −5 / −5 / −3 / −3 | −4 / 0 / −1 / +1 |
| 1200 m, dež | −5 / −7 / −9 / −8 | −8 / −9 / −7 / −10 | −2 / −6 / −4 / −1 |
| 1700 m, dež | −2 / −1 / −2 / 0 | −6 / −5 / −1 / −4 | −5 / −3 / 0 / −1 |
| 2700 m, dež | −14 / −21 / −13 / −18 | −15 / −18 / −10 / −18 | −14 / −11 / −11 / −14 |
| 4500 m, dež | −9 / −13 / −5 / −12 | −3 / −6 / −6 / −9 | +5 / +2 / −3 / −2 |

Cela proga vsakih 100 m (Normalno s cenejšimi sencami, suho): **najslabše +8 %, VISOKA, 800 in 1200 m** (25 meritev); s 120 meritvami +4 in −1 %. SREDNJA je imela v tem pregledu dva skoka (800 m +21 %, 1400 m +13 %), ko je bil stroj počasnejši; ponovitev s 125 meritvami: +2 in −8 %.

Pari slik (levo `main`, desno veja): veja `slike/eljem-2712`, mapa `eljem/krog7c/`.

## Videz, krog 8 (28. 12. 2026): toplejša tla in drevesa ob cesti nazaj

Odločitev uporabnika (770 C): nov videz ostane, vendar s toplejšimi barvami. Spremenjene so samo barve tal in drevesa.

- **Tla:** barvni množitelj v `ejTlaMat` jih ne hladi več (VISOKA in SREDNJA `0,885 / 0,97 / 1,13` → `1 / 1 / 0,96`, NIZKA `0,98 / 0,99 / 1,02` → `1,02 / 1 / 0,97`), v dežju in mraku so malo toplejša (`1,03 / 1 / 0,93`); njive, kamenčki in prah ob cesti so bolj peščeni.
- **Vir:** Sentinel-2 (krog 6: mesto R/B 1,50–1,61, njive 1,85–2,28) kaže sivkasta tla, fotografije z odprto licenco (kroga 2 in 5) toplejši pesek: mesto 2,1–2,8, njive 3,5–3,8. Po odločitvi uporabnika se tla zdaj ravnajo po fotografijah; satelitska vrednost je hladnejša.
- **Izmerjeno na slikah** (VISOKA, R/B v linearnih barvah, del slike s tlemi ob cesti; drugačen izsek kot v krogu 6, zato se številke primerjajo samo med seboj):

| Mesto | `main` | krog 7 | krog 8 |
|---|---|---|---|
| 450 m, suho | 6,28 | 1,72 | 3,05 |
| 2700 m (njive), suho | 6,59 | 1,91 | 3,86 |
| 4500 m (njive), suho | 6,11 | 2,12 | 4,08 |
| 450 / 2700 / 4500 m, dež | 2,60 / 2,62 / 2,71 | ni merjeno | 1,67 / 1,93 / 1,98 |

- **Drevesa** (do 60 m od ceste 383, na `main` 305): oljke ob cesti stojijo spet na mestih kot na `main` (mreža 20 m, šestina mest, okoli 4 na hektar; višinska karta krošenj kaže 3–7), na vseh parcelah brez lastnega nasada; nasadi v vrstah ostanejo. Palme so enake kot v krogu 7 (5,5–9,5 m; **domneva**). Trka drevesa nimajo, tako kot na `main`; vsa so za ograjo, najmanj 2,5 m od nje. Material ima `userData.noVz`.

### Meritve kroga 8 (28. 12. 2026)

`main` f3789594a proti veji, 844 × 390, kamera za avtom, programsko risanje, naenkrat riše ena stran; mediana 15 izmeničnih parov. Razlika v %, v celici suho / dež:

| Mesto | NIZKA | SREDNJA | VISOKA, Visoko | VISOKA, Normalno s cenejšimi sencami |
|---|---|---|---|---|
| 500 m | −9 / −8 | −6 / −6 | −8 / −6 | −2 / −5 |
| 1700 m | +3 / +3 | −5 / −5 | −4 / −8 | −1 / −3 |
| 2100 m | −14 / −17 | −9 / −4 | −5 / −4 | −5 / −6 |
| 4500 m | −14 / −15 | −8 / −8 | −1 / 0 | 0 / −3 |
| 5100 m | −14 / −12 | −14 / −13 | −3 / −6 | −2 / −4 |

Cela proga vsakih 200 m (VISOKA, Normalno s cenejšimi sencami, suho, 10 parov): najslabše +3 % (5100 m), drugje do +1 %.

Slike (levo `main`, desno veja): veja `slike/eljem-2712`, mapa `eljem/k1132/`.

## Videz, krog 9 (1. 1. 2027): tla, pločnik, hiše, krošnje in zelenice po fotografijah

Naloga P18, 1. krog. Primerjava z dvema fotografijama z odprto licenco (spodaj, **Vira**) na štirinajstih mestih s kamero za avtom; izbranih in popravljenih je pet največjih razlik. Spremenjen je samo `js/world-eljem.js`, in to samo videz: fizika, širina in potek ceste, ograje, mesta dreves, hiš in predmetov ob progi so enaki.

1. **Tla** (`ejTla`, `ejTlaMat`, `colFn`): prej enakomerno rumen pesek, na fotografiji rjavkasto siva zemlja s kamenčki in suho travo. Nova slika tal (512 točk na 16 m: zemlja, 2600 kamenčkov, 420 šopov), bolj sivkasti toni, manj rumene. Odločitev 770 C velja: mesto ostaja v razponu R/B 2,1–2,8, njive okoli 3,5–3,8.
2. **Pločnik z robnikom** (`ejPlocnik`, `PLOC`): od 430 do 1335 m na obeh straneh namesto peska ob asfaltu; robnik iz metrskih kosov, plošče 0,4 m, krpe in razpoke. Je samo slika: ne dvigne se in ne spremeni vožnje. Kjer je robnik, je rob asfalta cel (`out.cestaCelo`, bere ga `js/world-cesta.js`), trava, kamenje in prah pa ne sežejo na pločnik. Pločnik ob amfiteatru je na fotografiji ulice; da se nadaljuje po drugih pozidanih ulicah, je **domneva**. Od 1335 m naprej ga ni, čeprav so hiše ponekod še ob cesti.
3. **Hiše** (`ejAtlas`, `WALL`, `snov`): prej skoraj vse iz enakega svetlega ometa, na obeh fotografijah mešano. Zdaj je 63 % ometanih (deset odtenkov), 14 % z zgornjim nadstropjem iz rdeče opeke med betonskimi stebri, 13 % iz sivih zidakov, 10 % iz lomljenega kamna; strehe so temnejše od stene na soncu, kot na posnetku iz zraka. Da so v kraju vse štiri vrste, kažeta fotografiji; deleži in katera hiša je iz česa, so **domneva**. Obrisi, višine in vrata so enaki; v stenah iz golih zidakov in opeke so okna prazne odprtine.
4. **Krošnje** (`ejTreeGeo`, `ejListje`): prej svetlo zelene ploskve, na fotografijah temne gmote z drobnimi svetlejšimi vejicami. Oljke in grmi imajo zdaj temno jedro, drobne vejice in temno vznožje, deblo ima lubje, palme so sivkasto zelene. Oljke in datljeve palme so zimzelene, zato jih letni čas »jesen« ne obarva več oranžno (`noSeason`).
5. **Zelenice in prazne parcele** (`ejTrava`, `rob`): zelenice imajo otoke nizke suhe trave z golimi mesti namesto enakomerne barve; na praznih parcelah in ob cesti so otoki plevela (663, do 60 cm) in majhni kupi kamenja (168). Oboje je na posnetku iz zraka; mesta so **domneva**.

**Trava po 1. krogu (popravek):** prva različica je bila preveč živo zelena (park pri 2130 m: 39 % zelenih točk, nasičenost 0,40). Predloga je vrt ob amfiteatru na posnetku iz zraka: otoki nizke trave med golo zemljo, 9 % zelenih točk, nasičenost 0,33, R/B 2,28. Zdaj so v igri otoki sivkasto zelene, olivne in slamnate trave na shojeni zemlji: 9 %, 0,35, R/B 2,51. Koordinate slike se z mestom rahlo ukrivijo (`n1`, `n2` pri `uv`), ker se je vzorec 5 m na NIZKI videl kot mreža. Isto sliko imajo vse tri zelenice (pas ob amfiteatru pri 430 m, vrt pri 690 m, park pri 2130 m), zato so bolj suhe vse tri. Da je trava v parku enaka kot v vrtu ob amfiteatru, je **domneva**. Število kosov in oglišč je enako.

**Izmerjeno** na istih izsekih slik prej in zdaj (SREDNJA, sonce, 1688 × 780; sRGB, v oklepaju R/B v linearnih barvah). Stolpec »V resnici« je izmerjen na fotografijah; osvetlitev ni enaka, zato velja razmerje, ne svetlost.

| Mesto | Kaj | V resnici | Prej | Zdaj |
|---|---|---|---|---|
| 300 m | tla levo | prazne parcele 1,75–1,93 | 199/162/114 (3,38) | 163/135/102 (2,77) |
| 470 m | tla desno | zemlja ob amfiteatru 1,72 | 235/198/137 (3,29) | 202/170/128 (2,73) |
| 470 m | pas ob asfaltu | svetel pločnik, sivkast | 235/196/134 (3,44), pesek | 192/172/145 (1,85), pločnik |
| 545 m | trg pred amfiteatrom | 1,64 | 223/199/169 (1,85) | 223/199/169 (1,85), brez spremembe |
| 690 m | vrt | vrt ob amfiteatru 2,28 | 180/161/118 (2,50) | 160/137/99 (2,80) |
| 778 m | zgornje nadstropje iz opeke | 3,23–4,25 | 201/192/178 (1,42), omet | 195/135/100 (3,86) |
| 1000 m | tla levo | zemlja med hišami 1,41 | 233/198/138 (3,18) | 198/167/126 (2,71) |
| 1000 m | krošnja oljke | 1,98–2,66, temna | 118/132/92 (1,73) | 83/88/61 (1,86) |
| 1237 m | streha | 1,59–1,77, temnejša od stene | 232/206/176 (1,85) | 208/181/151 (2,01) |
| 1800 m | stranska ulica | okoli 1,5 | 121/118/104 (1,40) | 130/118/99 (1,81) |
| 2130 m | park | vrt ob amfiteatru 2,28 | 171/160/112 (2,51) | 144/132/94 (2,51) |
| 2130 m | krošnja oljke | 1,98–2,66, temna | 151/165/102 (2,36) | 105/109/66 (2,66) |
| 2420 m | tla levo | prazne parcele 1,75–1,93 | 220/182/128 (3,31) | 192/159/118 (2,90) |
| 2900 m | njiva desno | ni na fotografijah (770 C: 3,5–3,8) | 217/171/114 (4,10) | 189/147/103 (3,80) |
| 3750 m | njiva desno | ni na fotografijah (770 C: 3,5–3,8) | 224/178/119 (4,03) | 203/159/108 (3,95) |

**Kaj še ostaja:** tla so po odločitvi 770 C toplejša kot na teh dveh fotografijah; strehe so še malo pretople (2,01 namesto 1,59–1,77); kamen amfiteatra je malo pretopel (krog 6). Stranske ulice so zdaj toplejše kot na fotografiji (1,8 namesto okoli 1,5), ker se morajo ujemati s tlemi, in imajo oster rob. Na fotografiji ulice ob amfiteatru ni črt na cesti; črte ostanejo po odločitvi uporabnika (»vse ceste naj imajo črte«).

**Za vzdrževanje:** skupna senca dreves na NIZKI (`treeShadow` v `js/world.js`) prepozna krošnjo po zeleni barvi (zelena več kot 8 % nad rdečo in modro). Sivkasto zelene krošnje bi izgubile pravo senco, zato so barve dreves zgrajene za `EJ_ZEL` (1,1) bolj zelene, material pa to vrne; na sliki se ne vidi.

**Vira** (samo predloga za videz in barve, sliki nista v igri; prenos drugih fotografij je Wikimedia Commons samodejnemu odjemalcu zavrnila, zato sta samo dve):

- iz zraka: [Amphithéâtre d’El Jem vue aerienne (2023) 2.jpg](https://commons.wikimedia.org/wiki/File:Amphith%C3%A9%C3%A2tre_d%E2%80%99El_Jem_vue_aerienne_(2023)_2.jpg), avtor Skander zarrad, 15. 9. 2023, licenca [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/);
- ulica ob amfiteatru: [El Jem street.jpg](https://commons.wikimedia.org/wiki/File:El_Jem_street.jpg), avtor Andrew Skudder, 17. 2. 2009, licenca [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).

**Pred združitvijo na `main`** morata v »Zasluge« (ločen PR, `docs/zasluge/eljem.md` in `node tools/zasluge.mjs`). Besedilo za konec vrstice »Videz El Jema«: »; od 1. 1. 2027 še za tla, pločnik z robnikom, stene, strehe, krošnje in zelenice:« in obe zgornji navedbi.

### Meritve kroga 9 (1. 1. 2027)

Izhodišče `2664cb22` (`zbirna/krog16`) proti veji, 844 × 390, kamera za avtom, programsko risanje, izmenično prej/zdaj/prej/zdaj, boljša od dveh meritev na mesto. Razlika v %, v celici suho / dež:

| Mesto | NIZKA | SREDNJA |
|---|---|---|
| po 28 s vožnje | −3 / +3 | −2 / −1 |
| po 56 s | −3 / +2 | −1 / −1 |
| po 84 s | +3 / −4 | −1 / +5 |
| po 112 s | −7 / +1 | +3 / +1 |

Klici risanja na sliko (povprečje mest) na NIZKI 108 → 109, na SREDNJI 120 → 120; oglišča 166 → 177 tisoč in 208 → 235 tisoč. `perf.test.mjs` (NIZKA, 844 × 390): zelen, 115 klicev (meja 160), 212 tisoč oglišč (meja 389 tisoč).

**Referenčne vrednosti**, ki se spremenijo (ne osvežene): v `tests/golden/proge/eljem.json` odtis sveta (`world`): kosi 761 → 768, oglišča 772.332 → 939.009, skupini `-:MeshLambertMaterial` in `ao:MeshBasicMaterial` (senca pri tleh ob novem kamenju). Zato je `world.test.mjs` do osvežitve rdeč; na izhodišču je zelen. Dirke in simulacija (`golden.test.js`) so enake.

Slike prej/zdaj: veja `slike/eljem-P18-0101`.
