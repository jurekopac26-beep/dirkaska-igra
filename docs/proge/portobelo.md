# Portobelo, Panama

[← Vse proge](../../README.md#proge) · proga `portobelo` (`js/tracks/portobelo.js`, okolica `js/world-portobelo.js`, podatki `js/data/portobelo.js`)

Odprta cesta ob karibski obali Paname: po obalni cesti od zahoda v zaliv Portobelo, ob južnem bregu zaliva, mimo ruševin stare španske obalne trdnjave iz koralnega kamna, skozi staro mesto in čez potok ter po cesti ob vzhodnem delu zaliva do cilja. Dirka meri 2,57 km (sredinska črta 2,84 km, start 120 m za prvo točko, cilj 150 m pred koncem), z mehkimi tekočimi ovinki in enim prehodom čez rob nad zalivom; višine 1–13 m nad morjem. Ena karta, štirje načini vožnje kot na Luandi: dirka, vožnja proti uri, dvoboj v prometu in beg pred policijo. V Panami vozijo po desni.

- **Oblika proge:** sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/portobelo/config.json`), proga in podatki okolice iz `python3 -I tools/portobelo/build.py track` (ne urejaj `js/tracks/portobelo.js` in `js/data/portobelo.js` ročno). Širine po pravih cestah, razširjene na dirkalno širino (9,4–10 m; skozi mesto ožja). Višine: Copernicus DEM GLO-30 brez krošenj (Meta / WRI) in stavb (OSM), zglajene.
- **Oznake na cesti:** po uradnem prometnem pravilniku ATTT (*Reglamento de Tránsito Vehicular*, Decreto Ejecutivo 640/2006, čl. 165; besedilo na spletni strani ATTT, izdaja 2025): sredinska črta med smerema **rumena** (prekinjena se sme prečkati, polna ne; dvojna polna = prepovedano prehitevanje), robne črte in črte med pasovoma iste smeri **bele**. Na progi je sredinska črta po odločitvi 4. 12. **dvojna polna rumena** po vsej dolžini (prehitevanje prepovedano; presledki samo na prehodih za pešce in v križiščih). Mere niso v pravilniku: dve črti po 12 cm, 12 cm narazen, po srednjeameriškem priročniku SIECA; priročnika MOP za talne označbe nisem našel (`World.cesta`, vrstica »Panama«; `crte(…, { polna: true })` v `js/world-portobelo.js`).
- **Izletna cona** (pravilo iz `CLAUDE.md`, izmera 2. 12. 2026): v igri ograja nikjer ni bliže kot 3 m od roba asfalta (**0 %** dolžine dirke, 2,57 km; vsakih 5 m, `T.bl`/`T.br` manj polovica širine asfalta). Povprečno je 6,2 m levo in 5,4 m desno, najmanj 3,4 m; na 73 % dolžine je na ožji strani 3,4–3,5 m (betonske ograje ob obalni cesti), širše je pri jasi pod trdnjavo (~1400–1650 m) in na levi skozi mesto (~1500–2100 m, do ~11 m). Na resnični cesti (OpenStreetMap, prenos 15. 11. 2026, © sodelavci OpenStreetMap, ODbL 1.0; tlorisi 203 stavb, zidovi in ograje do 30 m iz `tools/portobelo/portobelo.json`; polovica ceste 3,5 m) je ovir do 3 m od asfalta **13,8 %** dolžine dirke (levo 11,3 %, desno 8,2 %, obe strani 5,6 %). Skoraj vse so hiše starega mesta, ki stojijo tik ob ulici (~1620–2250 m dirke, tam približno polovica dolžine), z mostovoma čez potoka (~1989–1997 m in ~2242–2247 m); zunaj mesta samo posamezne hiše (~775–790 m in ob vzhodnem bregu ~2400–2510 m). Obzidje trdnjave je najbliže ~3,3 m od roba ceste, drugi zid je dlje; ograj in podpornih zidov v OSM ob cesti ni, pečin ni, obala je povsod več kot 6 m od asfalta. Ker je ulica skozi mesto v resnici ožja od 7 m, je delež v mestu spodnja ocena. Pravilo je izpolnjeno (manj kot pol dolžine; skozi mesto velja še izjema za mestne proge).
- **Znamenitost:** stara obalna trdnjava (obris OSM 670927188, nizko obzidje baterije s parapetom, strelnimi linami in okroglimi stražarnicami na ostrih vogalih; dvorišče odprto, brez streh) je pri ~55–64 % dirke (od 1400 do 1650 m), 40–60 m od ceste, na desni (na pobočju južno od ceste; zaliv je na levi). Model je narejen v Blenderju (`tools/znamenitost/portobelo.py`, bpy iz pip) po obrisu iz OSM in višinah terena iz igre (`tools/znamenitost/portobelo-tla.mjs`); samo preproste barve materialov, brez tekstur, napisov, kipov in znakov. Izvoz `assets/landmarks/portobelo.glb` (4.447 oglišč, 1 del) in daljna stopnja `portobelo-far.glb` (992 oglišč); nalaga ju skupni nalagalnik `js/znamenitost.js` (`World.znamenitost.add`), dokler se ne naložita ali če se ne moreta, ostane preprostejša trdnjava iz `js/world-portobelo.js`.
- **Terasa in jasa (odmik od višin):** po DEM ležijo ruševine ~20 m više na gozdnem pobočju, kamera za avtom (gleda navzdol na cesto) pa jih tam nikoli nima v kadru. Zato igra trdnjavo postavi na teraso 2,5 m nad cesto, kjer gre ta najbliže, in med obzidjem in cesto od 1400 do 1650 m izseka jaso (brez hiš in dreves, tla se od terase spustijo do ceste). Trdnjava je tako vidna s kamere za avtom ob robu ali v kotu kadra: ležeče pri ~1475 m in ~1550 m, pokonci pri ~1425 m in ~1450 m dirke.
- **Okolica (do ~60 m od ceste):** hiše mesta po obrisih iz OSM in dodatne enake v pozidanih delih (pisane stene, nizke strehe iz valovite pločevine), palme, temne krošnje deževnega gozda in visoka drevesa nad zelenimi tlemi, betonske ograje ob robovih (nevidna ograja prepreči izlet), temne skale ob zalivu, morje do obzorja. Dlje samo teren, morje in zeleni griči.
- **Imena na zaslonu:** samo zemljepisna in opisna (Ob zalivu, Ravnina ob vodi, Obalna cesta, Gozdni ovinki, Nad zalivom, Ovinek pod trdnjavo, Trdnjava, Staro mesto, Carinarnica, Most čez potok, Cerkev, Šola, Vzhodni breg, Ruševine); prelet pred dirko (`fly`): start, ovinek pod trdnjavo, trdnjava, carinarnica, cerkev, ruševine, cilj.
- **Stavbe starega mesta (dodelava):** cerkev (OSM vrsta 1) bela z rdečo opečno streho in zvonikom na koncu proti cesti (stran zvonika je približek); kraljeva carinarnica (OSM, dve nadstropji) iz svetlega koralnega kamna z arkadami v pritličju proti cesti in majhnimi okni zgoraj; ruševine (OSM `building=ruins`) samo goli zidovi iz koralnega kamna različnih višin, z mahom, brez streh. Koda: `colonial()` v `js/world-portobelo.js`.
- **Približki:** enotna dirkalna širina, ograje namesto pravih robov, razporeditev dodatnih hiš in dreves, terasa in jasa pod trdnjavo (zgoraj), poenostavljeno obzidje (brez topov in notranjih prostorov).
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0); glej `README.md`, »Zasluge«.

## Raziskava (dodelava 2026-11)

Kraj in podnebje, kot ga ima proga (vse iz OSM, javnih višinskih modelov in javnih opisov; brez Googla):

- **Lega in višina:** južni breg zaliva Portobelo na karibski obali province Colón (9,55° S, 79,67° Z); cesta teče 4–9 m nad morjem, pobočja nad njo se v nekaj sto metrih dvignejo v gozdnate griče (Copernicus DEM GLO-30).
- **Podnebje:** vroče in vlažno tropsko, deževna doba maj–december (Svetovna banka, Climate Knowledge Portal); okraj Portobelo dobi ~2.800 mm dežja na leto, najbolj mokra avgust (~320 mm), september in maj, najbolj suh januar (~90 mm). Zato tla vedno zelena, kamen temen in moker.
- **Kamnine in tla:** polotok Portobelo je zgornjekredni vulkanski lok: breče, bazalti, andeziti, globočnine, apnenci in kremenasti tufi (EGU2012-7968; formacija Ocú, PanamaLex). Temne skale ob zalivu so torej prave; trdnjave so iz koralnih blokov (Lonely Planet).
- **Rastje:** nižinski vlažni tropski gozd na pobočjih (ESA WorldCover 2021: drevesa; Meta / WRI višine krošenj 20–35 m), palme in grmovje ob hišah, mangrove in obalno grmovje ob vodi.
- **Stavbe ob cesti:** 203 obrisi OSM do 60 m; nizke pisane hiše z valovito pločevino, v središču zidane kolonialne stavbe.
- **Zanimivosti do 60 m (OSM, odmik od ceste, L = zaliv, D = pobočje, metri dirke):**
  - trdnjava Santiago de la Gloria (w670927188, leto 1630), D, 42–56 m, ~1630 m (že modelirana);
  - spodnja baterija ob vodi (`city_wall`), L, ~1450–1510 m (že kot zid);
  - pomol (w670927178), L, 50 m, ~1550 m; razgledišče, D, 59 m, ~1630 m;
  - kraljeva carinarnica (w670927177, dve nadstropji, tloris 58 × 36 m; zgrajena 1630–34 kot hiša za kraljevo zlato), L, 41–55 m, ~1910 m;
  - osrednji trg in park, 22–24 m, ~1920 m;
  - kamniti most za pešce (w1258861071) in tlakovana ulica (w670927182), L, 8–13 m, ~1990 m;
  - cerkev San Felipe (w604025451, bela fasada z zvonikom), L, 55–76 m, ~2010 m;
  - šola (w604025450), 26 m, ~2170 m; avtobusna postaja ~2160 m;
  - ruševine na vzhodnem bregu (`building=ruins` w995989104, w995991933, w995999566), L in D, 21–44 m, 2430–2470 m;
  - potoka čez cesto pri ~1140 in ~2600 m (mostova OSM).
- **Dlje kot 60 m (samo omemba, ne model):** trdnjava San Jerónimo (rel 10264491, najbolje ohranjena, 1664; 77–135 m), Casa Fuerte (211 m), cerkev San Juan de Dios (103 m), staro pokopališče (155 m).
- **Svetovna dediščina:** UNESCO 135, »Utrdbe na karibski strani Paname: Portobelo–San Lorenzo« (1980, na seznamu ogroženih od 2012). Spletna stran UNESCO iz seje ni bila dosegljiva; podatek iz javnih opisov.
- **Ne spreminjaj tukaj:** oznake na cesti (dvojna rumena) ureja odprti PR #1008 (partyslo) v `js/world-portobelo.js` in `js/world-cesta.js`; ta dodelava jih ne spreminja.
- **Viri raziskave:** © OpenStreetMap contributors (ODbL 1.0); Copernicus DEM GLO-30; ESA WorldCover 2021 (CC BY 4.0); Meta / WRI Canopy Height (CC BY 4.0); World Bank Climate Knowledge Portal (Panama); EGU General Assembly 2012, povzetek EGU2012-7968 (CC BY 3.0); PanamaLex (formacija Ocú); UNESCO WHC 135 (javni opis).
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js portobelo`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,8 m od roba): izletna cona je.

## Raziskava (dodelava 2026-11)

Kraj in podnebje, kot ga ima proga (vse iz OSM, javnih višinskih modelov in javnih opisov; brez Googla):

- **Lega in višina:** južni breg zaliva Portobelo na karibski obali province Colón (9,55° N, 79,67° W); cesta teče 4–9 m nad morjem, pobočja nad njo se v nekaj sto metrih dvignejo v gozdnate griče (Copernicus DEM GLO-30).
- **Podnebje:** vroče in vlažno tropsko, deževna doba maj–december (Svetovna banka, Climate Knowledge Portal); okraj Portobelo dobi ~2.800 mm dežja na leto, najbolj mokra avgust (~320 mm), september in maj, najbolj suh januar (~90 mm). Zato tla vedno zelena, kamen temen in moker.
- **Kamnine in tla:** polotok Portobelo je zgornjekredni vulkanski lok: breče, bazalti, andeziti, globočnine, apnenci in kremenasti tufi (EGU2012-7968; formacija Ocú, PanamaLex). Temne skale ob zalivu so torej prave; trdnjave so iz koralnih blokov (javni opis UNESCO WHC 135).
- **Rastje:** nižinski vlažni tropski gozd na pobočjih (ESA WorldCover 2021: drevesa; Meta / WRI višine krošenj 20–35 m), palme in grmovje ob hišah, obalno grmovje ob vodi. Mangrove (WorldCover razred 95, 294 celic po 10 m) so šele 144 m in dlje od ceste (večina 270 m in več, v notranjem delu zaliva), zunaj pasu 60 m, zato jih igra ne riše.
- **Stavbe ob cesti:** 203 obrisi OSM do 60 m; nizke pisane hiše z valovito pločevino, v središču zidane kolonialne stavbe.
- **Zanimivosti do 60 m (OSM, odmik od ceste, L = zaliv, D = pobočje, metri dirke):**
  - trdnjava Santiago de la Gloria (w670927188, leto 1630), D, 42–56 m, ~1630 m (že modelirana);
  - spodnja baterija ob vodi (`city_wall`), L, ~1450–1510 m (že kot zid);
  - pomol (w670927178), L, 50 m, ~1550 m; razgledišče, D, 59 m, ~1630 m;
  - kraljeva carinarnica (w670927177, dve nadstropji, tloris 58 × 36 m; zgrajena 1630–34 kot hiša za kraljevo zlato), L, 41–55 m, ~1910 m;
  - osrednji trg in park, 22–24 m, ~1920 m;
  - kamniti most za pešce (w1258861071) in tlakovana ulica (w670927182), L, 8–13 m, ~1990 m;
  - cerkev San Felipe (w604025451, bela fasada z zvonikom), L, 55–76 m, ~2010 m;
  - šola (w604025450), 26 m, ~2170 m; avtobusna postaja ~2160 m;
  - ruševine na vzhodnem bregu (`building=ruins` w995989104, w995991933, w995999566), L in D, 21–44 m, 2430–2470 m;
  - potoka čez cesto pri ~1140 in ~2600 m (mostova OSM).
- **Dlje kot 60 m (samo omemba, ne model):** trdnjava San Jerónimo (rel 10264491, najbolje ohranjena, 1664; 77–135 m), Casa Fuerte (211 m), cerkev San Juan de Dios (103 m), staro pokopališče (155 m).
- **Svetovna dediščina:** UNESCO 135, »Utrdbe na karibski strani Paname: Portobelo–San Lorenzo« (1980, na seznamu ogroženih od 2012). Spletna stran UNESCO iz seje ni bila dosegljiva; podatek iz javnih opisov.
- **Ne spreminjaj tukaj:** oznake na cesti (dvojna rumena) ureja odprti PR #1008 (partyslo) v `js/world-portobelo.js` in `js/world-cesta.js`; ta dodelava jih ne spreminja.
- **Viri raziskave:** © OpenStreetMap contributors (ODbL 1.0); Copernicus DEM GLO-30; ESA WorldCover 2021 (CC BY 4.0); Meta / WRI Canopy Height (CC BY 4.0); World Bank Climate Knowledge Portal (Panama); EGU General Assembly 2012, povzetek EGU2012-7968 (CC BY 3.0); PanamaLex (formacija Ocú); UNESCO WHC 135 (javni opis).

## Dodelava 8. 12. (merilo Pikes Peak, O-28-6)

- **Brez snega:** svet ima `noSnow` (9,5° N, 4 m: snega tu ni); zimski meni pomeni sušno dobo (`js/world-portobelo.js`).
- **Dež:** `rainP: 0.5` (~2.800 mm na leto, deževna doba maj–december; Svetovna banka CCKP) namesto privzetih 0,35.
- **Zvok:** lega v `PLACE` (`js/sfx-okolje.js`, 9,55°, 4 m); proga je v `TROP` (samo Portobelo, druge proge nespremenjene): čričke, škržate in ptice skozi vse leto, zima jih ne utiša. Preverja `tests/portobelo.test.js` (6).
- **Živali in obcestje:** belonosi nosati (gozd ob obali), kajmani z naočniki (potoki), čaplje; vodni zbiralniki in podrta drevesa ob hišah (`zivali`).
- **Mangrove:** po WorldCover najbližje 144 m od ceste, ne v pasu 60 m: ne rišemo (9. 12.).
- **Mostova** (`LD.bridges`, 8,6 m in 5,1 m): betonska ograja proge (`T.bl`, `T.br`) teče čez oba na obeh straneh; OSM ograje ali parapeta ne opisuje, zato nič dodatnega.
- **Pomol** (w670927178, ~1550 m, L, 50 m; 9. 12.): obris v obliki črke T (~30 m v zaliv, glava ~13 m) iz OSM (`man_made=pier`, brez imena, površine ali ograje); vozlišča v `tools/portobelo/build.py` (`PIERS`), `LD.piers`. Siv krov 1,4 m nad morjem na okroglih pilotih ob robu na ~5 m, nič na njem (OSM ne opisuje več).
