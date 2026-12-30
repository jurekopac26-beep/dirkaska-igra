# Portobelo, Panama

[← Vse proge](../../README.md#proge) · proga `portobelo` (`js/tracks/portobelo.js`, okolica `js/world-portobelo.js`, podatki `js/data/portobelo.js`)

Odprta cesta ob karibski obali Paname: po obalni cesti od zahoda v zaliv Portobelo, ob južnem bregu zaliva, mimo ruševin stare španske obalne trdnjave iz koralnega kamna, skozi staro mesto in čez potok, po cesti ob vzhodnem delu zaliva in naprej po cesti proti La Guairi (Carretera Portobelo - La Guaira v OSM), ki zapusti zaliv in zavije v gozdnato dolino reke Cascajal, do cilja. Dirka meri 3,88 km (sredinska črta 4,15 km, start 120 m za prvo točko, cilj 150 m pred koncem), z mehkimi tekočimi ovinki, enim prehodom čez rob nad zalivom in nekaj ovinki v gozdu na koncu; višine 1–17 m nad morjem. Zlata medalja (suho) 90 s. Ena karta, štirje načini vožnje kot na Luandi: dirka, vožnja proti uri, dvoboj v prometu in beg pred policijo. V Panami vozijo po desni.

- **Oblika proge:** sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/portobelo/config.json`), proga in podatki okolice iz `python3 -I tools/portobelo/build.py track` (ne urejaj `js/tracks/portobelo.js` in `js/data/portobelo.js` ročno). Širine po pravih cestah, razširjene na dirkalno širino (9,4–10 m; skozi mesto ožja). Višine: Copernicus DEM GLO-30 brez krošenj (Meta / WRI) in stavb (OSM), zglajene.
- **Oznake na cesti:** po uradnem prometnem pravilniku ATTT (*Reglamento de Tránsito Vehicular*, Decreto Ejecutivo 640/2006, čl. 165; besedilo na spletni strani ATTT, izdaja 2025): sredinska črta med smerema **rumena** (prekinjena se sme prečkati, polna ne; dvojna polna = prepovedano prehitevanje), robne črte in črte med pasovoma iste smeri **bele**. Na progi je sredinska črta po odločitvi 4. 12. **dvojna polna rumena** po vsej dolžini (prehitevanje prepovedano; presledki samo na prehodih za pešce in v križiščih). Mere niso v pravilniku: dve črti po 12 cm, 12 cm narazen, po srednjeameriškem priročniku SIECA; priročnika MOP za talne označbe nisem našel (`World.cesta`, vrstica »Panama«; `crte(…, { polna: true })` v `js/world-portobelo.js`).
- **Izletna cona** (pravilo iz `CLAUDE.md`, izmera 2. 12. 2026, podaljšana proga 22. 12.): v igri ograja nikjer ni bliže kot 3 m od roba asfalta (**0 %** dolžine dirke, 3,88 km; vsakih 5 m, `T.bl`/`T.br` manj polovica širine asfalta). Po dodelavi 23. 12. (ograja bliže pred 20 hišami, spodaj) je povprečno 5,7 m od roba in najmanj 3,0 m (`node tools/izletna-cona.js portobelo`: še vedno 0 % do 3 m); pred tem je bilo povprečno 6,3 m levo in 5,6 m desno, najmanj 3,4 m; na 73 % prvih 2,57 km je na ožji strani 3,4–3,5 m (betonske ograje ob obalni cesti), širše je pri jasi pod trdnjavo (~1400–1650 m) in na levi skozi mesto (~1500–2100 m, do ~11 m). Na resnični cesti (OpenStreetMap, prenos 15. 11. 2026, © sodelavci OpenStreetMap, ODbL 1.0; tlorisi 203 stavb, zidovi in ograje do 30 m iz `tools/portobelo/portobelo.json`; polovica ceste 3,5 m) je ovir do 3 m od asfalta **okoli 12 %** dolžine dirke: na prvih 2,57 km 13,8 % (levo 11,3 %, desno 8,2 %, obe strani 5,6 %), na podaljšku 6–7 %. Skoraj vse so hiše starega mesta, ki stojijo tik ob ulici (~1620–2250 m dirke, tam približno polovica dolžine), z mostovoma čez potoka (~1989–1997 m in ~2242–2247 m); zunaj mesta samo posamezne hiše (~775–790 m in ob vzhodnem bregu ~2400–2510 m). Obzidje trdnjave je najbliže ~3,3 m od roba ceste, drugi zid je dlje; ograj in podpornih zidov v OSM ob cesti ni, pečin ni, obala je povsod več kot 6 m od asfalta. Ker je ulica skozi mesto v resnici ožja od 7 m, je delež v mestu spodnja ocena. Pravilo je izpolnjeno (manj kot pol dolžine; skozi mesto velja še izjema za mestne proge).
- **Znamenitost:** stara obalna trdnjava (obris OSM 670927188, nizko obzidje baterije s parapetom, strelnimi linami in okroglimi stražarnicami na ostrih vogalih; dvorišče odprto, brez streh) je pri ~55–64 % dirke (od 1400 do 1650 m), 40–60 m od ceste, na desni (na pobočju južno od ceste; zaliv je na levi). Model je narejen v Blenderju (`tools/znamenitost/portobelo.py`, bpy iz pip) po obrisu iz OSM in višinah terena iz igre (`tools/znamenitost/portobelo-tla.mjs`); samo preproste barve materialov, brez tekstur, napisov, kipov in znakov. Izvoz `assets/landmarks/portobelo.glb` (4.447 oglišč, 1 del) in daljna stopnja `portobelo-far.glb` (992 oglišč); nalaga ju skupni nalagalnik `js/znamenitost.js` (`World.znamenitost.add`), dokler se ne naložita ali če se ne moreta, ostane preprostejša trdnjava iz `js/world-portobelo.js`.
- **Terasa in jasa (odmik od višin):** po DEM ležijo ruševine ~20 m više na gozdnem pobočju, kamera za avtom (gleda navzdol na cesto) pa jih tam nikoli nima v kadru. Zato igra trdnjavo postavi na teraso 2,5 m nad cesto, kjer gre ta najbliže, in med obzidjem in cesto od 1400 do 1650 m izseka jaso (brez hiš in dreves, tla se od terase spustijo do ceste). Trdnjava je tako vidna s kamere za avtom ob robu ali v kotu kadra: ležeče pri ~1475 m in ~1550 m, pokonci pri ~1425 m in ~1450 m dirke.
- **Okolica (do ~60 m od ceste):** hiše mesta po obrisih iz OSM (dodatnih od 23. 12. ni več; pisane stene, nizke strehe iz valovite pločevine), palme, temne krošnje deževnega gozda in visoka drevesa nad zelenimi tlemi, jeklene odbojne ograje na stebričkih ob robovih (od 23. 12.; prej betonske; nevidna ograja prepreči izlet), temne skale ob zalivu, morje do obzorja. Dlje samo teren, morje in zeleni griči.
- **Imena na zaslonu:** samo zemljepisna in opisna (Ob zalivu, Ravnina ob vodi, Obalna cesta, Gozdni ovinki, Nad zalivom, Ovinek pod trdnjavo, Trdnjava, Staro mesto, Carinarnica, Most čez potok, Cerkev, Šola, Vzhodni breg, Ruševine, Hiše ob cesti, Dolina Cascajala, Desni ovinek, Proti La Guairi); prelet pred dirko (`fly`): start, ovinek pod trdnjavo, trdnjava, carinarnica, cerkev, ruševine, dolina Cascajala, cilj.
- **Podaljšava (9. 12. 2026, odločitev Mateja):** proga je bila 2,57 km (zlata 60 s); podaljšana je samo naprej po pravi cesti za ciljem (OSM, Carretera Portobelo - La Guaira), start in vse razdalje do nekdanjega cilja so ostale enake. Ob podaljšku do 60 m od ceste ni imenovanih znamenitosti, samo posamezne hiše, gozd in potoki (OSM); imena na zaslonu so zato opisna, »Dolina Cascajala« po reki Río Cascajal iz OSM.
- **Stavbe starega mesta (dodelava):** cerkev (OSM vrsta 1) bela z rdečo opečno streho in zvonikom na koncu proti cesti (stran zvonika je približek); kraljeva carinarnica (OSM, dve nadstropji) iz svetlega koralnega kamna z arkadami v pritličju proti cesti in majhnimi okni zgoraj; ruševine (OSM `building=ruins`) samo goli zidovi iz koralnega kamna različnih višin, z mahom, brez streh. Koda: `colonial()` v `js/world-portobelo.js`.
- **Približki:** enotna dirkalna širina, ograje namesto pravih robov, razporeditev dreves, terasa in jasa pod trdnjavo (zgoraj), poenostavljeno obzidje (brez topov in notranjih prostorov).
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0); glej `README.md`, »Zasluge«.

- **Izletna cona** (izmerjeno v igri 9. 12. 2026 po podaljšavi: `node tools/izletna-cona.js portobelo`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,1 m od roba): izletna cona je.

## Raziskava (dodelava 2026-11)

Kraj in podnebje, kot ga ima proga (vse iz OSM, javnih višinskih modelov in javnih opisov; brez Googla):

- **Lega in višina:** južni breg zaliva Portobelo na karibski obali province Colón (9,55° N, 79,67° W); cesta teče 4–9 m nad morjem, pobočja nad njo se v nekaj sto metrih dvignejo v gozdnate griče (Copernicus DEM GLO-30).
- **Podnebje:** vroče in vlažno tropsko, deževna doba maj–december (Svetovna banka, Climate Knowledge Portal); okraj Portobelo dobi ~2.800 mm dežja na leto, najbolj mokra avgust (~320 mm), september in maj, najbolj suh januar (~90 mm). Zato tla vedno zelena, kamen temen in moker.
- **Kamnine in tla:** polotok Portobelo je zgornjekredni vulkanski lok: breče, bazalti, andeziti, globočnine, apnenci in kremenasti tufi (EGU2012-7968; formacija Ocú, PanamaLex). Temne skale ob zalivu so torej prave; trdnjave so iz koralnih blokov (javni opis UNESCO WHC 135).
- **Rastje:** nižinski vlažni tropski gozd na pobočjih (ESA WorldCover 2021: drevesa; Meta / WRI višine krošenj 20–35 m), palme in grmovje ob hišah, obalno grmovje ob vodi. Mangrove (WorldCover razred 95, 294 celic po 10 m) so šele 144 m in dlje od ceste (večina 270 m in več, v notranjem delu zaliva), zunaj pasu 60 m, zato jih igra ne riše.
- **Stavbe ob cesti:** 203 obrisi OSM do 60 m; nizke pisane hiše z valovito pločevino, v središču zidane kolonialne stavbe.
- **Zanimivosti do 60 m (OSM, odmik od ceste, L = zaliv, D = pobočje, metri dirke):**
  - trdnjava Santiago de la Gloria (w670927188, leto 1630), D, 42–56 m, ~1630 m (že modelirana);
  - spodnja baterija (`city_wall`, w945302751 in w945302752), D, ~1580–1650 m dirke, 7–18 m od osi (že kot zid; popravljeno 23. 12.: prej zapisano »L, ~1450–1510 m«, to so bile koordinate x, ne metri dirke; od 24. 12. vsak zid v enem kosu po celi črti OSM, prej ločeni kosi);
  - pomol (w670927178), L, 50 m, ~1550 m; razgledišče, D, 59 m, ~1630 m;
  - kraljeva carinarnica (w670927177, dve nadstropji, tloris 58 × 36 m; zgrajena 1630–34 kot hiša za kraljevo zlato), L, 41–55 m, ~1910 m;
  - osrednji trg in park, 22–24 m, ~1920 m;
  - kamniti most za pešce (w1258861071) in tlakovana ulica (w670927182), L, 8–13 m, ~1990 m;
  - cerkev San Felipe (w604025451, bela fasada z zvonikom), L, 55–76 m, ~2010 m;
  - šola (w604025450), 26 m, ~2170 m; avtobusna postaja ~2160 m;
  - ruševine na vzhodnem bregu (`building=ruins` w995989104, w995991933, w995999566), L in D, 21–44 m, 2430–2470 m;
  - potoka čez cesto pri ~1140 in ~2600 m: v OSM sta prepusta (w1348398321, w1348398317), ne mostova; mostova OSM sta pri ~1990 in ~2240 m (popravek 23. 12.).
- **Dlje kot 60 m (samo omemba, ne model):** trdnjava San Jerónimo (rel 10264491, najbolje ohranjena, 1664; 77–135 m), Casa Fuerte (211 m), cerkev San Juan de Dios (103 m), staro pokopališče (155 m).
- **Svetovna dediščina:** UNESCO 135, »Utrdbe na karibski strani Paname: Portobelo–San Lorenzo« (1980, na seznamu ogroženih od 2012). Spletna stran UNESCO iz seje ni bila dosegljiva; podatek iz javnih opisov.
- **Ne spreminjaj tukaj:** oznake na cesti (dvojna rumena) ureja odprti PR #1008 (partyslo) v `js/world-portobelo.js` in `js/world-cesta.js`; ta dodelava jih ne spreminja.
- **Viri raziskave:** © OpenStreetMap contributors (ODbL 1.0); Copernicus DEM GLO-30; ESA WorldCover 2021 (CC BY 4.0); Meta / WRI Canopy Height (CC BY 4.0); World Bank Climate Knowledge Portal (Panama); EGU General Assembly 2012, povzetek EGU2012-7968 (CC BY 3.0); PanamaLex (formacija Ocú); UNESCO WHC 135 (javni opis).

## Dodelava 21. 12. (manjkajoče iz OSM)

- **Hiše ostanejo, kot so bile** (odločitev uporabnika 21. 12.: možnost C, samo dodano iz OSM; nov videz z ločenimi okni, hodniki in pločevino ni sprejet).
- **Dodano iz OSM** (`js/world-realizem15-portobelo.js`): peščeno parkirišče na zalivski strani prvega ovinka (w668843829, `surface=dirt` po dovozni cesti w668843826), betonske stopnice do trdnjave (w113896860; od 24. 12. povezane z robom asfalta: ravna betonska pot čez bankino, za ograjo stopnice), avtobusno postajališče (n5373764526: samo drog s prazno tablo, ker so nadstrešek, klop in koš označeni z »no«), mreža na igrišču za odbojko (w668708899).
- **Ne rišemo:** kamniti most in tlakovana pot (w1258861071, w670927182), klopi in informacijska tabla v parku so znotraj ograje proge; tlakovani most w670927184 je za hišo ob robu obale; telovadnica na prostem nima vrisanih naprav.
- **Približki:** zidova `city_wall` sta tam, kjer ju črta OSM pelje čez ograjo igre, premaknjena do ~2,6 m ven (1,05 m za ograjo), višina 1,1 m; prvi metri stopnic so ravna pot, ker rob trka ostane enak; širina stopnic 1,6 m, velikost in barva table, višina mreže. OSM vodi prvi potok čez parkirišče, zato je tam odprta struga.
- Črta proge, ograje, robniki in fizika so nespremenjeni (`gravelAt`, `curbAt` prav tako).

## Dodelava 23. 12. (odgovori uporabnika)

Izbire uporabnika s strani Odločitve (hiše 3, jasa 2, ograja 3) in odločitev na tabli (»ograja bliže, +20 hiš«). Novejše pred starejšim: zapis »Hiše ostanejo, kot so bile« zgoraj (21. 12.) za okna in vrata ne velja več.

- **Hiše (možnost 3):** višina, lega, barve in strehe kot prej; namesto temnih pasov ima vsako nadstropje posamezna okna z okvirjem (približno eno na 2,9 m stene), na steni proti cesti so ena vrata. Stene, obrnjene stran od ceste, oken nimajo (kamera za avtom jih ne vidi). Število in razporeditev oken sta približek: v virih jih ni (»neznano«).
- **Jasa pod trdnjavo (možnost 2):** trata z nizkim grmovjem (94 grmov, visokih 0,95–1,5 m, v gručah, vsaj 3 m za ograjo in 7 m od obzidja); trdnjava ostane v celoti vidna, drevesa na jasi niso dodana. Vrsta grmovja je v virih neznana (ESA WorldCover: trava in grmičevje).
- **Ograja (možnost 3):** jeklena odbojna ograja z valovitim profilom na stebričkih vsaka 2 m (1822 stebričkov), pod njo se vidi trava. Stoji na isti črti kot prej betonska (`T.bl`/`T.br`); višina in profil sta približek (podatka o pravi ograji v OSM ni).
- **Ograja bliže in +20 hiš (tabla, ločen commit; ROB TRKA SE TU PREMAKNE):** podrobnosti odločitve niso bile zapisane, zato po tlorisih OSM. Hiša iz OSM se nariše samo, če je vsaj 1,2 m za ograjo; 70 jih je zato manjkalo. Na 20 kratkih odsekih (`walls` v `js/tracks/portobelo.js` in `tools/portobelo/build.py`; skupaj ~350 m, 16 levo, 4 desno, med 1612 in 3771 m) je ograja pomaknjena k cesti na 1,45 m pred najbližjo točko hiše, nikjer bliže kot 3,0 m od roba asfalta (prej tam 3,4–11,5 m). Hiš OSM je 169 (prej 149), dodatnih (ki jih v OSM ni) 30 (prej 33; v tretji fazi vse odstranjene). Preostalih 50 hiš OSM stoji bliže kot 3 m od roba dirkalne širine in ostanejo nenarisane (izletna cona). Os, širina in fizika vožnje so enake; drugje je rob trka nespremenjen. Kartica ograje je sicer rekla »na istem mestu«; velja novejša odločitev s table.
- **Napoved pri 3100 m:** »the jungle closing in on both sides« popravljeno (levo je po OSM travnik w1009015672, 2935–3115 m).
- **Meritev (telefon 844×390, kamera za avtom):** prej 130 klicev risanja (največ 143) in 320 tisoč oglišč (največ 410 tisoč); potem 131 (največ 145) in 346 tisoč (največ 423 tisoč); meji 300 in 900 tisoč. `tests/browser/perf.test.mjs` je rdeč samo proti stari referenci proge (382 tisoč, še pred podaljšavo #1684), ki jo osveži golden.
- **Ocene odsekov (1–5):** cesta 3 (enotna dirkalna širina, pločniki pri 1760–1790, 1804–1886 in 2030–2040 m levo manjkajo); obcestje 3 (ograja po izbiri; prava lega ograj neznana); stavbe 3 (169 hiš OSM narisanih, 50 ob robu ne; dodatnih od tretje faze ni več; okna približek); rastje 4; teren 3 (terasa in jasa pod trdnjavo odmik od DEM; 12 kosov okolice do 1,8 m pod tlemi pri −82…−44 m in 274–322 m levo).
- **Odprto (ni v dovoljenih datotekah ali zahteva novo izbiro videza):** potok pri ~2605 m (w1348398308 desno, w1348398316 levo, prepust w1348398317) manjka v `js/world-realizem15-portobelo.js`; napis »STOP« na stranskih cestah bi bil v Panami »ALTO« (`js/world-cesta.js`, skupna koda); (dodatne hiše: odstranjene v tretji fazi); pločniki; zakopani kosi okolice.
- **Ročno urejeno:** `js/tracks/portobelo.js` ima `walls` in napoved vpisana ročno (enako kot v `tools/portobelo/build.py`), ker vnovična izdelava z `build.py track` odstrani blok `stranske` (stranske ceste doda `tools/cesta/izvoz.py`).
- **Viri:** nespremenjeni (© OpenStreetMap contributors, ODbL 1.0; Copernicus DEM GLO-30; ESA WorldCover 2021, CC BY 4.0; Meta / WRI Canopy Height, CC BY 4.0); novega vira ni.

## Druga faza (23. 12., bližje resničnosti)

Vožnja cele proge v pogledu za avtom (40 slik, vsakih 100 m) in primerjava s svežim prenosom OSM (23. 12. 2026) ter višinami. Slike so na veji `slike/portobelo-faza-2` (`docs/slike/portobelo-faza-2/`).

**Popravljeno (dokazano z virom ali očitna napaka):**
- **Zeleni otočki v zalivu** (očitna napaka; `otoki-prej-potem.webp`): 5 otočkov 25–47 m od obale, ki jih v OSM ni (obala w862898929): pri ~800 m (144 in 72 m²), ~1100 m (675 m², videti kot zelen pas v morju), ~1200 m (81 m²) in pri startu (63 m²), visoki do 3 m. Vzrok: dlje kot 25 m od obalne črte je o morju odločal samo višinski model, ta pa ima tam grbine nad 0,6 m. Zdaj je do 90 m na morski strani obale OSM vedno morje (`seaD` v `js/world-portobelo.js`). Meritev na mreži 3 m (±200 m od ceste): 115 celic kopno → morje, vse na teh petih mestih; nobene morje → kopno.
- **Potok pri ~2605 m** (`potok-2600-prej-potem.webp`): w1348398308 (desno) in w1348398316 (levo), pod cesto prepust w1348398317. **Potok ~80 m za ciljem** (~3966 m): w1554289311 (desno), w1554289312 (levo), prepust w1554289313. Oba narisana kot drugi štirje (`STREAMS` v `js/world-realizem15-portobelo.js`: struga za ograjo, brez dreves in lastnih hiš v njej). Zaradi struge odpade 9 dreves in ena dodatna hiša (2609 m levo, 47 m od osi); dodatnih hiš je bilo potem 29 (v tretji fazi odstranjene).
- **Popis:** lega `city_wall` zgoraj popravljena (desno, 1580–1650 m).

**Pregled po odsekih (kar ni popravljeno):**
- **−120–700 m:** gozd desno (OSM `natural=wood` w1134601715 do ~3020 m), obala levo: ujema se. **12 zakopanih kosov** (−82…−44 m in 274–322 m levo, do 1,8 m pod tlemi) v tej fazi niso raziskani (verjetno skupno obcestje, `js/world-chase-bt43.js` in `js/world-chase-bt23.js`); na slikah vožnje se ne vidijo, ostane odprto.
- **1400–1650 m:** trdnjava, jasa, pomol: po odgovorih uporabnika, nespremenjeno.
- **1760–2040 m, pločniki:** v OSM cesta proge nima oznake pločnika; oznake so na stranskih ulicah: w338713002 (1760–1790 m L, beton), w1437021093 (1790–1800 m L), w624771832 (1805–1885 m L, neklesan tlak), w338713122 (~1905 m L), w557131801 (2030–2040 m L). Stranske ceste riše skupna koda (`World.cesta.stranske`, `js/world-cesta.js`), ki pločnikov ne pozna: samo opisano. Ocena »pločniki manjkajo« zgoraj torej velja za stranske ulice, ne za progo.
- **~2000 m, napis »STOP«** na stranski cesti: v Panami je »ALTO«; napis je v skupni `js/world-cesta.js`: samo opisano (predlog: besedilo napisa po državi proge).
- **2270–2345 m, zid w744925773:** narisan (`LD.walls`); v svežem OSM ima še en krak (do x 2168,8, z −705,1), ki ga v podatkih proge ni (podatki so generirani z `tools/portobelo/build.py`; ob naslednji izdelavi).
- **~3000 m, okna hiš** so ob robu slike videti poševna: perspektiva kamere, ni napaka.
- **3215 m:** vrata n11704491474 (desno, 14 m): OSM ne pove vrste, ne rišemo.

**Vprašanja za uporabnika** (odgovorjeni 23. 12.: 1 = B, vse odstranjene; 2 = A, drevesa ostanejo; glej »Tretja faza«):
1. **Dodatne hiše, ki jih v OSM ni (29; `hise-karta.webp`, `hise-2080.webp`, `hise-2340.webp`).** Stojijo med 1670 in 2725 m, 19–58 m od osi (rdeči okvirji na karti; sivo so hiše OSM), 4 še ob startni ravnini pred startom. Možnosti: **A (priporočeno)** odstrani dodatne hiše tam, kjer je v 30 m vsaj ena hiša OSM (mesto je v OSM dobro vrisano; ostanejo samo tiste na praznih mestih); B odstrani vse; C pusti vse (izbira C z 22. 12.).
2. **Travnik ali drevesa pri 2640–2770 m desno (`travnik-2700.webp`).** OSM ima tam travnik (w1009016783; enako levo w1009002737 pri 2735–2935 m in w1009015672 pri 2935–3120 m), igra po višinah krošenj riše posamezna drevesa. Možnosti: **A (priporočeno)** pusti (višine krošenj so izmerjene, travnik v OSM je grobo vrisan); B na travnikih OSM dreves ne riši.

**Meritve:** rob trka in krivulja nespremenjena (`js/tracks/portobelo.js` nedotaknjen; zgoščena vrednost `T.px`, `T.pz`, `T.hy`, `T.hd`, `T.bl`, `T.br` in normal prej in potem enaka, 16 624 vrednosti); fizika nedotaknjena. Risanje (telefon 844×390): prej 131 klicev (največ 145) in 346 tisoč oglišč (največ 423 tisoč), potem 131 (največ 143) in 345 tisoč (največ 422 tisoč); meji 300 in 900 tisoč. `npm run test:related`: 33 od 33. **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30; novega vira ni.

## Tretja faza (23. 12., veja `dodelava/portobelo-faza-3` iz `dodelava/portobelo-faza-2`)

Odgovora uporabnika (#1627): `portobelo-dodatne-hise` **2**, `portobelo-travnik` **1**.

- **Dodatne hiše:** vseh 29, ki jih v OSM ni, je odstranjenih; ostane 169 hiš iz OSM. Na praznih mestih je trava: drevo se tja ne posadi (seznam mest v `js/world-portobelo.js`), zato drevesa, skale, grmi, gledalci, barve hiš in dan dirke ostanejo natanko isti. Spremenijo se samo hiše, njihova senca pri tleh in travni šopi, ki zdaj rastejo tudi tam (`js/world-chase-bt23.js`, koda nespremenjena).
- **Travnik pri 2640–2770 m desno:** drevesa ostanejo, nič spremenjeno.
- **Rob trka** nespremenjen: `js/tracks/portobelo.js` nedotaknjen; `T.px`, `T.pz`, `T.hy`, `T.hd`, `T.bl`, `T.br` in normali prej in potem enaki (16 624 vrednosti).
- **Risanje** (telefon 844×390): prej 131 klicev (največ 143), 345 tisoč oglišč (največ 422 tisoč); potem 131 (143), 344 tisoč (423 tisoč). Meji 300 in 900 tisoč.
- **Testi:** `npm run test:related` 33 od 33. `perf.test.mjs` za progo pade že v drugi fazi: 422 tisoč oglišč (zdaj 423 tisoč) nad dovoljenimi 382 tisoč iz stare reference.
- **Golden** (ni osvežen, naredi Združevanje): `tests/golden/proge/portobelo.json` (del `world`) in `tests/golden/perf.json` (`portobelo`).
- **Slike** (kamera za avtom, levo prej, desno zdaj): veja `slike/portobelo-faza-3`, `docs/slike/portobelo-faza-3/`: `hise-1960.webp`, `hise-2080.webp`, `hise-2700.webp`.
- **Stranski cesti pri 2041 in 2526 m** (popravljeno 24. 12.): prva se konča skoraj natanko tam kot v OSM (do 7 m razlike), drugo ustavi hiša iz OSM, ki stoji na njeni črti; podaljšati ni kaj. Viri: © OpenStreetMap contributors (ODbL 1.0); novega vira ni.

## Tretja faza, podaljšana proga (24. 12., veja `proge/portobelo-faza-3-2412`)

Vsa proga prevožena s kamero za avtom na 50 m v obe smeri (dan), 1000–3800 m tudi v dežju in ponoči; novi del 2570–3880 m primerjan s svežim izvozom OSM (potoki, hiše, gozd, travnik, stranske ceste).

- **Popravljeno, konci potokov:** voda se je za ograjo odrezala sredi trave (~150, 1140, 1990, 2240, 2605 in 3966 m). Zdaj teče do nizkega betonskega čela prepusta z odprtino. V OSM so tam prepusti (poti 1348398317, 1348398321, 1554289313), pri ~1990 in ~2240 m mostova ceste; čelo je tam poenostavitev, ker potok pod cesto zakriva prevozna bankina. Mera čela (debelina 30 cm, 25 cm nad robom struge) je **ocena**, vir ima samo lego. Čelo stoji na strani potoka, najmanj 0,8 m za ograjo, brez trka (`js/world-realizem15-portobelo.js`).
- **Brez napake:** ograja pri 3300 in 3800 m, streha pri 1750 m, stranska cesta 3213 m, gozd in travnik na novem delu. V cesti ni ničesar, lukenj in lebdečih delov ni videti.
- **Odločitvi uporabnika 24. 12.** (slike: `docs/slike/portobelo-faza-3-2412/`):
  - `portobelo-cesta-2260` = **B, narejeno**: leva stranska cesta teče po OSM do konca (78 m, betonska, prej 16 m), široka 4,8 m (**ocena**, prej 9 m), brez napisa in stop črte. Samo videz (`stranske` v `js/tracks/portobelo.js`); zapora in ograja na ustju ostaneta. Slika pred/po: `cesta-2260.webp`.
  - `portobelo-napis` = **A**: STOP ostane, dokler ni zanesljivega vira. Posredni viri navajajo, da je v Panami ALTO; besedila pravilnika (Decreto Ejecutivo 640 iz 2006) nisem mogel odpreti. Za ALTO bi bilo treba spremeniti vrstico Paname v `js/data/drzave.js` in dodati črko L v skupni `js/world-cesta.js`.
- **Vožnja nespremenjena:** v `js/tracks/portobelo.js` je spremenjena samo ena stranska cesta (videz); `T.px`, `T.pz`, `T.hy`, `T.hd`, `T.bl`, `T.br` in normali prej in potem enaki (16 624 vrednosti).
- **Risanje** (telefon 844×390): prej in potem 119 klicev (največ 134); oglišč prej 326 tisoč (največ 407 tisoč), potem 327 tisoč (408 tisoč). Meji 300 in 900 tisoč.
- **Testi:** od 36 povezanih jih je 35 zelenih (`gfx`, `menu` in `fleet` vključeni). `world` pade samo na primerjavi z golden, `perf.test.mjs` pa na stari referenci (408 tisoč nad dovoljenimi 387 tisoč oglišči); oba enako padeta že na izhodišču veje.
- **Golden** ni osvežen (naredi Združevanje): `tests/golden/proge/portobelo.json` (del `world`) in `tests/golden/perf.json` (`portobelo`).
- **Viri:** © OpenStreetMap contributors (ODbL 1.0); novega vira ni.

## Videz, bližje resničnosti (25. 12., veja `proge/portobelo-videz-2512` iz `popravek/portobelo-p307-2412`)

- **Drevje** (`pbTreeGeo`): krošnje iz več listnatih skupkov neenake velikosti in zelene, osvetljene kot celota (prej ena ali dve veliki oglati grudi); dve vrsti gozdnega drevesa, visoko drevo z bledim deblom in široko ploščato krošnjo, palma s 13 usločenimi, na koncu povešenimi listi, podrast brez debla. Visokih dreves ob cesti je 66 manj (327 → 261): `js/world.js` (`treeGeo`) novo, bolj zeleno obliko šteje za drevo in jo ob cesti redči, stare ni; preostala drevesa imajo ista mesta, višine in širine. Vir: tropski deževni gozd z zaprto krošnjo 20–35 m (javni sloj višine krošenj), okoli 2800 mm dežja na leto.
- **Strehe hiš ostanejo, kot so** (možnost 3, 23. 12.). Predlog pločevine v pasovih, brez dimnikov, je samo v commitu `7b4a23fd3` te veje in čaka na odločitev uporabnika (21. 12. pločevina ni bila sprejeta).
- **Carinarnica**: polkrožni loki s svetlim kamnitim robom (prej stopničasti).
- Meritve (844 × 390, NIZKA, sence): klici risanja 119 → 123 (največ 134 → 138), oglišča 327 → 428 tisoč (največ 408 → 580 tisoč); meja 300 klicev in 900 tisoč oglišč.

## Videz, drugi krog (25. 12., veja `proge/portobelo-videz2-2512` iz `proge/portobelo-videz-2512`)

- **Morje** je temno zelenomodro, brez svetlih vijugastih črt in brez valov, ki se lomijo (prej živo modro s svetlimi črtami skupne slike vode). Barva po jasnih posnetkih Copernicus Sentinel-2 L2A (ploščica 17PPL, 2023–2026): sredina zaliva okoli (13–33, 37–69, 38–78), zelena in modra enako močni, rdeča od tretjine do polovice. Zaliv je zaprt (OSM w671305572, `natural=bay`).
- **Tla ob cesti**: bankina prehaja iz ozkega zemeljskega pasu ob asfaltu v travo okolice (prej en olivni odtenek do ograje); zaplate zemlje, trave in odpadlega listja imajo mehak rob (prej ostri večkotniki). Ocena videza, ne podatek iz vira.
- **Igrišče in trga** (OSM): preperel siv beton in rjav tlak s fugami (prej skoraj bela plošča). Odtenek igrišča po Sentinel-2 (okoli 140, 130–150, 107–117); razmik fug je ocena.
- **Pločniki stranskih ulic** pri 1908, 1947 in 2041 m, samo na straneh, ki jih označuje OSM (w338713122, w624771829, w557131801); širina 1,2 m je ocena. Pri 1803 m (w624771832) je pločnik v OSM, a hiše stojijo tik ob robu narisane ulice, zato zanj ni prostora. Glavna cesta v mestu pločnika nima (w745697233, w338713127: `sidewalk:both=no`), zato ga ni.
- **Ostaja**: tlakovane ulice starega mesta (OSM `surface=unhewn_cobblestone`; igra jih riše asfaltne, vrsta podlage je v `js/tracks/portobelo.js` in skupni kodi), telovadno orodje na prostem (w668867044, naprave niso označene), klopi in tabla tik ob ograji, strehe in dimniki (odločitev uporabnika), skale (`d15-skale`).
- Viri: © OpenStreetMap contributors (ODbL 1.0); vsebuje spremenjene podatke Copernicus Sentinel (2023–2026), uporabljene samo za izbiro barv.
- **Meritve** (844 × 390, NIZKA, sence): klici risanja 123 (največ 138), kot prej; oglišča 428 → 431 tisoč (največ 580 tisoč, kot prej); meja 300 klicev in 900 tisoč oglišč. Potek, širine in fizika so nespremenjeni. Golden (`world`, `perf`) osveži Združevanje.

## Videz, tretji krog (25. 12., veja `proge/portobelo-videz3-2512` iz `proge/portobelo-videz2-2512`)

- **Tlakovane ulice starega mesta** pri 1803, 1908 in 1947 m: kamen namesto asfalta (OSM `surface=unhewn_cobblestone`), od roba glavne ceste do konca narisane ulice; v dežju potemnijo. Tekstura tlaka je skupna (`World.api.saCobble`, narisana v igri); velikost (~16 cm) in odtenek kamnov sta oceni, OSM pove samo vrsto podlage. Napis STOP ostane (`portobelo-napis`, A).
- **Ulica pri 2260 m** je siv beton (OSM `surface=concrete`), **dovoz pri 222 m** rjava zemlja (OSM `surface=dirt`); prej oba svetel makadam. Odtenka sta oceni. Dovoz pri 1580 m (`compacted`) ostane, kot je; pri 2432, 2462, 2491, 2526 in 3213 m podlaga v OSM ni označena.
- **Ostaja**: krak obzidja v mestu pri 2300 m (OSM w744925773, veja proti x 2168,8, z −705,1; v podatkih proge ga ni), telovadno orodje (w668867044, naprave niso označene), klopi (n6262245993, n6262245992) in tabla (n13233752536) tik ob ograji ali pred njo, pločnik pri 1803 m (ni prostora). Odločitve uporabnika: drevje, strehe in dimniki, loki carinarnice, skale.
- Viri: © OpenStreetMap contributors (ODbL 1.0).
- **Meritve** (844 × 390, NIZKA, sence): šest vzorcev kroga (`tools/obremenitev.mjs`), prej → potem v isti seriji: klici risanja povprečno 130 → 130, največ 148 → 149; oglišča povprečno 455 → 454 tisoč, največ 597 → 597 tisoč; meja 300 klicev in 900 tisoč oglišč. Mejo oglišč v testu `perf` proga presega že od prej (drevje)., širine in fizika so nespremenjeni. Golden (`world`, `perf`) osveži Združevanje.

## Manj oglišč (26. 12., K551, veja `proge/portobelo-zamain-2612` iz `main`; videz iz `proge/portobelo-videz3-2512`, drevje A)

- **Drevje** (`js/world-portobelo.js`): ploskve listnatih skupkov, obrnjene v notranjost krošnje, niso več narisane; gozdna drevesa nad 18 m za ograjo imajo preprostejšo krošnjo (okoli 100 namesto 184–223 ploskev), nad 34 m jih stoji 55 %, vsako 1,32-krat širše (`FAR_T`). Do 18 m od ograje ostanejo vsa drevesa na svojih mestih, enako posamezna drevesa iz OSM.
- **Meritve** (`perf.test.mjs`, 844 × 390, NIZKA, sence): oglišča povprečno 438 → 372 tisoč, največ 589 → 460 tisoč (meja testa 478 tisoč, referenca ostane); klici največ 138 → 138.
- **Vidna razlika**: krošnje v daljavi so malo preprostejše, posamezno gozdno drevo dlje od ceste manjka (npr. ob modri hiši pri 93 % kroga). Potek, širine, višine in podlaga so enaki kot na `main`; v datoteki proge se razlikuje samo `stranske` (videz stranskih ulic).

## Videz, peti krog (26. 12., K646, veja `proge/portobelo-videz5-2612`)

Spremenjena sta samo `js/world-portobelo.js` in `tests/portobelo-obzidje.test.js`; novejše pred starejšim.

- **Obala brez peska:** svetel peščen pas (do 22 m) je odstranjen; zelenje sega do vode, ob vodni črti je ozek temen moker rob (do 9 m). Vir: OSM ob progi nima `natural=beach`, `sand` ali `shingle`, samo `natural=coastline` (w862898929, w12413416; © OpenStreetMap contributors, ODbL 1.0); temna vulkanska kamnina polotoka po povzetku EGU General Assembly 2012, EGU2012-7968 (CC BY 3.0). Širina in odtenek roba sta oceni.
- **Ruševine in zunanji zidovi trdnjave iz blokov:** namesto gladkih enobarvnih kvadrov zidani bloki koralnega kamna v različnih tonih, vrh neraven in razpadel (ruševine) oziroma obrabljen (zidova, 0,95–1,3 m; prej 1,1 m). Vir: OSM `building=ruins` (w995989104, w995991933, w995999566) in `city_wall` (w945302751, w945302752; ODbL 1.0); koralni kamen po javnem opisu UNESCO WHC 135 (samo dejstvo, brez prevzetega besedila ali slik). Višine, velikost blokov in toni so ocena.
- **Mestni zid pri ~2300 m** (OSM w744925773, © OpenStreetMap contributors, ODbL 1.0): narisan je manjkajoči krak proti vzhodu (61 m, do n6973447948) in odprt vhod (n6973447934, prej zazidan). Širina vhoda (3 m), stebrička in višina (1,5 m) so ocena. Zid stoji za ograjo igre, zato je do 4,8 m od črte na zemljevidu. S tem ne veljata več zapisa zgoraj, da kraka ni v podatkih proge in da ostaja nenarisan (točke zidu so v `js/world-portobelo.js`).
- **Meritve** (844 × 390, NIZKA): `tools/obremenitev.mjs`, najvišji vzorec: klici 148 → 148, oglišča 467,9 → 474,6 tisoč; `perf`, izmerjeno povprečno / največ: klici 125 / 138, oglišča 377 / 460 tisoč; meja testa za največ je 151 klicev in 478 tisoč oglišč. Meje niso spremenjene.
- **Golden** (`world`) ni osvežen; naredi Združevanje po paketu.

## Videz, šesti krog (26. 12., K703, veja `proge/portobelo-videz6-2612` iz `proge/portobelo-videz5-2612`)

Spremenjena sta `js/world-portobelo.js` in `tests/portobelo-obzidje.test.js`. Vir vseh ulic: © OpenStreetMap contributors (ODbL 1.0), izvoz 26. 12. 2026. Hiše starega mesta so prej stale na sami travi; zdaj so med njimi ulice z zemljevida, do 62 m od ceste (`ULICE`).

- **Ulice ob cerkvi in trgu** (1850–2085 m, L): asfalt (w744927422, w624771823, w338542032, w30741516, w624771824, w624771825, w744632081, w744632082, w604025448), tlakovci (w604025449).
- **Tlakovane ulice starega mesta** (1810–1885 m, L; `unhewn_cobblestone`): w624771832, w624771831, w338713003, w624771830, pešpot w670927185.
- **Betonska ulica za hišami** (1610–1800 m, L; `concrete`): w338713127, w338713002, w1437021093 in dovoza w744632084, w744632086.
- **Dovozi**: zemeljska pot ob cerkvi (w744632080, `dirt`), dovozi pri 2405, 2435 in 2460 m (w604025441–w604025443; podlaga ni označena, risani so kot drugi taki dovozi).
- **Štirje stebri z lučmi** ob igrišču (w668708896, `lit=yes`; 1880 m, D). Število, mesta in višina (9 m) so ocena.
- **Pločniki** ob novih ulicah samo na straneh iz OSM in kjer je prostor (217 m; širina 1,2 m je ocena).
- **Približki**: širine v OSM niso označene (ulice 4,8 m, dovozi in poti 2,4–3 m; ob hiši ožje), odtenki so ocena. Ulice stojijo vsaj 0,8 m za ograjo in nimajo trkov. Nekaj grmov ob ograji stoji drugje, ker se je premaknil njihov naključni niz.
- **Slepi konci za ograjo** (približek): tri poti se v OSM priključijo na glavno cesto, v igri pa se začnejo šele za ograjo, brez priključka; vse levo:
  - ~2000 m: w744927422 (18 m, skupno vozlišče n6973367079 z glavno cesto w745697233); skoraj vsa leži pred ograjo, zato je konec ulice ob cerkvi vidno prirezan ~2 m za ograjo;
  - ~1735 m: dovoz w744632084 (n6969191203 na glavni cesti w238396991), začne se ~2–3 m za ograjo. Sosednji w744632086 se v OSM konča na tlakovani ulici w624771832, ne na glavni cesti;
  - ~2405 m: dovoz w604025441 (n5732396459 na glavni cesti w884885391), začne se ~1–2 m za ograjo.
- **Vidnost** (neodvisni pregled 26. 12.): pri ~2000 m so kosi pločnika kratki in prekinjeni; pri 1650 in 2450 m je razlika proti petemu krogu komaj vidna.
- **Ni narisano**: preostanki treh poti, ne cele poti: w744927421 (v OSM 11 m; za ograjo ostanejo ~4 m), w338713001 (15 m; do 62 m od ceste ~7 m) in w604025445 (67 m; prvih ~15 m je narisanih kot stranska cesta pri 2526 m, naprej so v igri na njej hiše); mostiča w670927184 in w1258861071, pot w668843826 pri 135–155 m, ploščad w744632087 (podlaga ni označena).
- **Meritve** (844 × 390, NIZKA, sence): `tools/obremenitev.mjs`, najvišji vzorec, prej → potem: klici 148 → 150, oglišča 474,6 → 482,9 tisoč. `perf`, izmerjeno povprečno / največ: klici 125 / 140, oglišča 379 / 458 tisoč; meja testa za največ je 151 klicev in 478 tisoč oglišč (referenca 133 in 416 tisoč v `tests/golden/perf.json`; `tests/browser/perf.test.mjs`: × 1,1 + 5 oziroma × 1,1 + 20 tisoč). Meje niso spremenjene.
- **Preizkus** `tests/portobelo-obzidje.test.js`: trije preizkusi (stopnice, pločniki, tlak) so že prej padali, ker `tests/lib/svet.js` naloži datoteko proge za `js/world-realizem15-portobelo.js`, ki jo ovije. Test jo zdaj naloži sam; dodana sta dva preizkusa novih ulic (9 od 9).
- **Odprto za uporabnika**: OSM ima na glavni cesti do ~1945 m `lane_markings=no` (w238396991), igra pa po odločitvi 4. 12. dvojno rumeno črto po vsej progi. Nespremenjeno.
- **Golden** (`world`) ni osvežen; naredi Združevanje po paketu.

## Videz, sedmi krog (27. 12., K780, veja `proge/portobelo-videz7-2712` iz `proge/portobelo-videz6-2612`)

Spremenjeni so `js/tracks/portobelo.js` (samo `stranske`, za videz), `js/world-portobelo.js`, `js/world-realizem15-portobelo.js` in `tests/portobelo-obzidje.test.js`. Potek, višine, širine in fizika so enaki. Vir poti in potokov: © OpenStreetMap contributors (ODbL 1.0).

- **Priključki na glavno cesto** pri 1737 m (w744632084), 1996 m (w744927422) in 2402 m (w604025441), vsi levo: poti iz šestega kroga se zdaj začnejo na glavni cesti v svojem vozlišču OSM in imajo zaporo kot druge stranske ceste. Prej so se slepo končale za ograjo.
- **Še slep konec**: betonska ulica w338713127 (~1607 m, L). Po priključku teče kakih 90 m tik ob ograji igre, zato je stranska cesta tam ne more prečkati.
- **Potoki**: rob vode in brežin je nepravilen, brežine so nižje in zemeljske, s šopi trave in kamni; čelne stene prepustov so nižje, ožje in mahovnate. Potok w1348398312 ima čelno steno tudi na začetku.
- **Parkirišče** pri ~130 m: dva para kolesnic, pet plitvih luž, trava ob robu; dovoz pri 222 m se konča tik za robom parkirišča.
- **Popravek po pregledu K799** (K831): dovoza pri 222 m (parkirišče) in 1737 m (betonska ulica) se končata v svoji barvi (`stranske`, konec 1), brez temno zelenega prehoda v travo čez parkirišče oziroma beton.
- **Pločniki** ob ulicah samo v kosih, dolgih vsaj ~6 m (prej kratki prekinjeni kosi); tlak trgov ima bolj različne plošče.
- **Trata** ob cesti ima obrabljene in bolj suhe lise.
- **Cerkev** (w604025451): vrata in okna s polkrožnim vrhom, visoka okna ob straneh. S kamere za avtom pri 1965 in 2125 m se ne vidi.
- **Ocena, ne podatek**: število, mere in lega oken in vrat cerkve, luže, kolesnice, kamni, šopi in lise (OSM jih ne opisuje).
- **Meritve** (844 × 390, NIZKA, sence), prej → potem: `tools/obremenitev.mjs`, najvišji vzorec: klici 150 → 150, oglišča 482,9 → 490,5 tisoč; `perf` potem, povprečno / največ: klici 125 / 140, oglišča 383 / 462 tisoč (meja 151 in 478 tisoč, nespremenjena).
- **Čas sličice** (NIZKA, avto stoji, mediana, programsko risanje v oblaku, dve meritvi v obratnem vrstnem redu), prej → potem: 130 m 85,7 in 86,7 → 88,0 in 86,8 ms; 1975 m 78,3 in 80,1 → 84,2 in 83,1 ms; 2405 m 94,5 in 89,7 → 89,2 in 90,4 ms; 2590 m 69,6 in 68,1 → 71,8 in 68,1 ms. Pri 1975 m je približno 4–7 % več, drugod v okviru raztrosa.
- **Pohitritev** (28. 12., K1030, `js/world-portobelo.js`): edini vzrok, da je bila proga počasnejša od `main`, so bile finejše krošnje. Drevje je zdaj razdeljeno na kose po 128 m namesto 256 m (NIZKA: samo gozdna drevesa, vrsti 1 in 5), zato se zunaj slike in v sencah riše manj ploskev. Vsa drevesa in sence ostanejo, kot so bila.
- **Meritve proti `main`** (88f0078; 480 × 270, kamera 1,4, avto stoji, mediana 15 parov, programsko risanje v oblaku; raztros nekaj odstotkov), 2550 / 3050 / 3350 / 3450 m, v odstotkih:
  - suho: visoko −0,6 / −1,8 / 1,7 / −2,1; normalno 4,8 / 3,7 / 3,5 / 6,0; visoko s cenejšimi sencami 4,9 / 2,5 / 5,1 / 5,7; normalno s cenejšimi sencami 4,7 / 2,8 / 4,8 / 6,7; SREDNJA 3,1 / −0,6 / 2,0 / 3,6; NIZKA 6,1 / 2,6 / 2,0 / 5,0;
  - dež: visoko −0,6 / −4,5 / 2,6 / −2,1; normalno 2,7 / 4,7 / 4,9 / 1,2; visoko s cenejšimi sencami 3,6 / 5,4 / 4,6 / 8,6; normalno s cenejšimi sencami 6,1 / 7,6 / 2,8 / 8,5; SREDNJA 5,6 / −0,4 / 3,2 / 8,1; NIZKA 5,7 / 3,9 / 1,3 / 5,7;
  - cela proga na 100 m (suho, samo 5 parov): normalno s cenejšimi sencami do 8,1; SREDNJA do 10,0 (2050 m); NIZKA do 11,4 (2550 m; s 15 pari 6,1).
- **`perf` po pohitritvi**, povprečno / največ: klici 132 / 146 (meja 151), oglišča 378 / 468 tisoč (meja 486 tisoč). Na VISOKI (normalno, cenejše sence) jih je pri 3350 m 174 (prej 150, `main` 128), največ 256 pri 50 m (prej 249, `main` 242).
- **Gladka trava** (29. 12., K1158, `js/world-portobelo.js`): poligonaste krpe v travi so imele ravno osvetlitev in barvo roba po formuli. Zdaj vzamejo normalo in narisano barvo tal pod seboj (`tlaTu`), zato se rob zlije s travo. Število, mesta in oblike krp so enaki.
- **Hitrost na NIZKI pri 2550 m** (K1158): štiri plasti obcestja z istim materialom so ena, razrezana na kose po 128 m (`robKosi`), in tudi na NIZKI so vsa drevesa v kosih po 128 m. Ploskve so iste (533.508 oglišč obcestja). Pri 2550 m, NIZKA, suho: klici 120 → 116, oglišča 419 → 346 tisoč. `perf`: klici 132 / 149, oglišča 342 / 425 tisoč (meja 156 in 493 tisoč).
- **Meritve K1158 proti `main`** (22 avtov, 15–40 parov, mediana parov v odstotkih), suho / dež / zima: NIZKA 1200 m 1,9 / 1,7 / 0,3; 2550 m 4,1 / 5,7 / 0,6; 2670 m −2,5 / −1,9 / 0,8; VISOKA 1200 m 1,7 / −7,5 / −4,1; 2550 m 2,5 / 0,2 / 0,0. Proti stanju pred popravkom, NIZKA 2550 m: suho −5,0, dež −4,2.
- **Preizkus** `tests/portobelo-obzidje.test.js`: ulic je 14 namesto 15, ker je dovoz w744632084 zdaj v celoti stranska cesta.
- **Rdeč test do uskladitve skupne datoteke**: `tests/browser/ograje.test.mjs`, 7 vzorcev (od vzorca 927, L): v ustjih novih priključkov ni več ograje, `js/data/ograje.js` pa jo še ima. Datoteka je skupna in ustvarjena; uskladi jo `node tools/trki/barkind.mjs portobelo --zapisi`. Trk se zaradi tega ne spremeni, ker mesto brez ograje v fiziki velja za beton kot doslej.
- **Golden** (`world`) ni osvežen; naredi Združevanje po paketu.

## Dodelava 8. 12. (merilo Pikes Peak, O-28-6)

- **Brez snega:** svet ima `noSnow` (9,5° N, 4 m: snega tu ni); zimski meni pomeni sušno dobo (`js/world-portobelo.js`).
- **Dež:** `rainP: 0.5` (~2.800 mm na leto, deževna doba maj–december; Svetovna banka CCKP) namesto privzetih 0,35.
- **Zvok:** lega v `PLACE` (`js/sfx-okolje.js`, 9,55°, 4 m); proga je v `TROP` (samo Portobelo, druge proge nespremenjene): čričke, škržate in ptice skozi vse leto, zima jih ne utiša. Preverja `tests/portobelo.test.js` (6).
- **Živali in obcestje:** belonosi nosati (gozd ob obali), kajmani z naočniki (potoki), čaplje; vodni zbiralniki in podrta drevesa ob hišah (`zivali`).
- **Mangrove:** po WorldCover najbližje 144 m od ceste, ne v pasu 60 m: ne rišemo (9. 12.).
- **Mostova** (`LD.bridges`, 8,6 m in 5,1 m): betonska ograja proge (`T.bl`, `T.br`) teče čez oba na obeh straneh; OSM ograje ali parapeta ne opisuje, zato nič dodatnega.
- **Pomol** (w670927178, ~1550 m, L, 50 m; 9. 12.): obris v obliki črke T (~30 m v zaliv, glava ~13 m) iz OSM (`man_made=pier`, brez imena, površine ali ograje); vozlišča v `tools/portobelo/build.py` (`PIERS`), `LD.piers`. Siv krov 1,4 m nad morjem na okroglih pilotih ob robu na ~5 m, nič na njem (OSM ne opisuje več).

## Dan dirke (9. 12., PR #1684)

- **Stranske ceste** (22. 12.): merilo `tools/cesta/izvoz.py` 1,38 (proga 10 m, prava cesta po razredu OSM 7,25 m), zato so široke 4,8 m (dovozi) in 7,6 m (ulice), pred tem 7 in 11 m; 13 cest, tudi uvoz pri 2491 m, kjer je bil nekdanji cilj. Primerjava z `main`: `docs/slike/portobelo-dan-dirke/pred-po.webp` (levo prej, desno potem: 20, 1880, 2020 in 2480 m; spodaj novi del, 3180 in 3860 m).
- **Hiše, izbira C** (#1821, 22. 12.; **presežena 23. 12.**, stare hiše in seznam `OLD` so odstranjeni, glej »Tretja faza«): stare hiše ostanejo, nove so samo iz OSM (14). Ob podaljšku zato ni hiš po rabi tal (seznam starih krajev `OLD` v `js/world-portobelo.js`); stranski cesti 2041 in 2526 m sta v `stranske` ročno skrajšani pred staro hišo (po novem izvozu iz `izvoz.py` ponovi). Dve stari hiši pri nekdanjem cilju (2718 m) odpadeta, ker tam zdaj teče cesta. Slika: `docs/slike/portobelo-dan-dirke/hise-c.webp` (levo prej, na sredini potem: 2020, 2405 in 2915 m).
- **Popravki po pregledu** (23. 12.): narisanih je vseh 13 stranskih cest (prej 11). Cesta pri 1803 m (OSM w624771832) je manjkala, ker je igra nizek del starega mesta (0,3–0,6 m po višinah) štela za morje; zdaj je tam po obali OSM kopno, na njem pa 23 hiš iz OSM (tri stare izmišljene hiše, ki so stale na istih mestih, so odpadle). Uličica pri 2432 m (w604025442) je široka 2,4 m in za ~0,6 m zamaknjena od osi OSM, da gre mimo hiše. Redarji, ograjice in stožci ne stojijo več v hišah (`vHisi`), temelji hiš iz OSM segajo 0,2 m pod najnižje tlo ob steni (`podTemelj`). Slika: `docs/slike/portobelo-dan-dirke/pregled-pred-po.webp` (levo prej, desno potem: 1780 in 2415 m).
- **Lažno morje vzhodno od mesta** (23. 12., potrdil uporabnik): levo od ceste med ~1960 in 2560 m je igra 60–300 m od nje risala morje, ker so tla po višinah na 0–0,6 m. Po OSM so tam travnik, mokrišče in mangrove, zato je vzhodno od obale OSM zdaj kopno (tla vsaj 0,7 m nad gladino), z 19 hišami iz OSM, ki jih je prej izločilo »morje«; v nizkem delu starega mesta so tla vsaj 0,4 m nad gladino. Zaliv in nasprotni breg sta enaka; reke Cascajal ne rišemo. Slika `docs/slike/portobelo-dan-dirke/morje-pred-po.webp` (1960 in 2080 m; levo prej, desno zdaj).
- `js/world-portobelo-dan.js` (klic v `js/world-portobelo.js` pred drevesi, samo ta proga): zaprte stranske ceste (ograjice 1,8 m, stožci, redar ali policist), redarji v oranžnih jopičih na zunanji strani ovinkov z radijem pod 55 m, rumen trak ob trdnjavi in skozi staro mesto, ob startu in cilju šotori, rešilec (bel kombi z rdečim pasom), policijski pick-up (bel z modrim pasom; Commons, CC0), prenosna stranišča. Vse za ograjo, brez trkov, napisov in znamk.
- Možnosti `World.pbDanMoznost`: A samo služba, B še domačini na stolih pod senčniki in vozički s hrano v mestu, **C** (privzeto, odločitev uporabnika 23. 12.) še gledalci ob ovinkih; slike `docs/slike/portobelo-dan-dirke/`, vprašanje `portobelo-dan-dirke` v `docs/vprasanja.md`.
