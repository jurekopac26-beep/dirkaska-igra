# Vrstni red združevanja (4. 12. 2026, osvežen)

Za sejo Združevanje (partyslo). Pripravila koordinacija jure.kopac26 brez kode; **nič ni združeno**, `main` je še na 69ea2be (3. 12. 06:33 UTC). Vir: stanje odprtih PR na GitHubu 4. 12. (spor, preverjanje, zaostanek za `main`, skupne datoteke) in poročila na #1160 od 4. 12. 0.00 UTC.

**Prednost:** (1) PR brez skupnih datotek z drugimi odprtimi PR, CI in dokumenti, #1533 prvi; (2) proge (cilj 70 na `main`), najprej zbirke prog, nato posamezne; (3) ostale zbirne veje (grafika, obcestje, garaža), #1548 (golden po progah) zadnji. Rdeči, sporni in čakajoči so v razdelku B.

**Faze:** 1 = mesta 1–70 (72 PR); 2 = mesta 71–113 (47 PR); 3 = mesta 114–274 (155 PR). Zamaknjeni zaradi odvisnosti: #1529, #1077 (mesta 117, 198). Po vsaki skupini `npm run golden:update` na `main` (h-02).

**Opombe:** »Stran« ima `startup_failure` (sprožilec `pull_request_target`); #1533 ga odpravi, zato se ne šteje. Stanje v A: »preverjen 4. 12.« = poročilo seje (svež `main`, `stamp`, `test:related` zeleni); »svež `main`, brez rdečega« = brez spora, brez padlega preverjanja, testi še niso ponovljeni; »zaostaja« = pred združitvijo spoji `main`. Zbirke prog gredo pred PR, ki jih vsebujejo; te po združitvi zapri. Pred vsako združitvijo svež `main` in povezani testi (CLAUDE.md).

**Izključeni dvojniki** (zapira jih druga seja): #1180, #1341, #1382, #1421, #1425, #1426, #1445, #1447, #1460 (večinoma že zaprti). KANAL #1160–#1163 se ne združuje.

**Števila:** 320 odprtih PR; A pripravljenih 274 (od tega 23 zaostaja za `main`), B: čaka odločitev 11, rdečih 10, spor ali zastarelo 6, nepreverjenih 2, predlog za zaprtje ali v zbirki 13, kanali 4.

## Spremembe od prejšnje različice

- Zaprtih brez združitve: 27 (prej 338 odprtih); novih: 9 (#1544–#1552). Odločitev o #1398, #1539, #788, #1389, #1392 še čaka uporabnika.
- Zamenjave: #1327 in #1378 prehiteva #1545; #1290, #1314, #1315 so v #1317 in #1322; #1295, #1296, #1299 so dvojniki #1369. Odvisnosti #1399 in #1493 (#1100) ter #1330 (#1506) kažejo na zaprte PR: pred združitvijo preveri, ali še veljajo.
- Red prog: #1253 pred #1539; #955 → #1365 → #1208; #788 → #1212 → #1241. Veja `proge/ella-6-7-km` (a8e4c90) nima PR.
- Brskalniški del 9/10 pada na štirih PR (#862, #1199, #1345, #1379): verjeten skupen vzrok, najprej poišči ga, nato popravi vse naenkrat.

## A. Pripravljeni, po vrsti

| # | PR | Naslov | Skupina | Odvisnosti | Stanje |
|---|---|---|---|---|---|
| 1 | #1533 | CI: Stran na main v svoji skupini concurrency | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 2 | #1545 | Pravila 4. 12. | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 3 | #1383 | CI: meja telefona na vsakem PR z grafiko (O-2-14) | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 4 | #1385 | CI: opis PR (Lastnik, Predaja) in oznaka v-delu (O-2-20) | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 5 | #1541 | test:related: nadaljevanje po prekinitvi, razporejanje po jedrih | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 6 | #1536 | Obcestje skupine B, proge 5–8: brez podatkov v OSM (isuna, katu, killar, koror) | obcestje | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 7 | #1271 | Proračun risanja 3. 12.: 77 pravih prog na main brez prekoračitev, tianmen v #1323 nad mejo… | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 8 | #1415 | Telefon: zvok brez odvečnih glasov | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 9 | #1416 | Telefon: HUD in minizemljevid brez odvečnega pisanja | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 10 | #1417 | Telefon: delci po kakovosti | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 11 | #1418 | Telefon: videi v meniju šele, ko so vidni | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 12 | #1444 | Optimizacija: delež klicev in oglišč po gradnikih (O-3-16) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 13 | #1451 | Optimizacija: skupni gradnik world-gore.js (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 14 | #1452 | Optimizacija: skupni gradnik world-prelaz.js (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 15 | #1454 | Optimizacija Bâlea, Romunija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 16 | #1455 | Optimizacija Trebević, Bosna in Hercegovina (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 17 | #1456 | Optimizacija Izoard, Francija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 18 | #1457 | Optimizacija Furka, Švica (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 19 | #1458 | Optimizacija Gudauri, Gruzija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 20 | #1459 | Optimizacija Porto Moniz, Portugalska (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 21 | #1464 | Optimizacija El Jem, Tunizija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 22 | #1465 | Optimizacija Mombasa, Kenija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 23 | #1466 | Optimizacija Harju, Finska (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 24 | #1472 | Optimizacija: Santo Antão, Zelenortski otoki – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 25 | #1473 | Optimizacija: Nürburg, Nemčija – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 26 | #1475 | Optimizacija: Isalo, Madagaskar – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 27 | #1476 | Optimizacija Cusco, Peru (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 28 | #1477 | Optimizacija Pikes Peak, ZDA (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 29 | #1479 | Optimizacija Spa, Belgija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 30 | #1484 | Optimizacija Medeu, Kazahstan (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 31 | #1485 | Optimizacija Llogara, Albanija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 32 | #1486 | Optimizacija Hiva, Uzbekistan (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 33 | #1535 | Obcestje skupine B, 1. del: Ghoufi, Izoard, Kågeröd, Kildare brez podatkov v OSM (P122) | obcestje | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 34 | #1538 | Obcestje: pregled vseh prog in podatkov v OSM | obcestje | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 35 | #1083 | Šibki testi (pregled 23. 11., 4–7): preverjanja ne preidejo brez dokaza | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 36 | #1170 | Testi: menijski test razdeljen na tri dele, vsak pod 900 s | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 37 | #1363 | Test za Spa, Belgija (cela dirka, značilnosti proge) | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 38 | #1366 | Test proge Štajerska, Avstrija (rbring) | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 39 | #1367 | Test proge Nürburg (tests/nring.test.js) | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 40 | #1384 | Test telefona: profil Google Play, Jezero in Toskana (O-2-14, 7) | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 41 | #1386 | Pravni CI: imena oseb v diffu PR (zgoščeni n-grami) | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 42 | #1387 | Test: slike menija in jeziki za vsako progo (O-2-22) | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 43 | #1496 | Test proge Harju | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 44 | #1497 | Test proge Pikes Peak (makadam), pikesg | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 45 | #1499 | Graf cilja 1.0: dnevni napredek prog in avtov | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 46 | #1507 | test:related: testi čez vse proge samo na progah spremembe (PROGE) | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 47 | #1527 | Brez povezave: zastave držav v predpomnilniku (P115) | CI/orodja | — | pripravljen: preverjen 4. 12. |
| 48 | #1113 | Raziskava: grafika in proge bližje resničnim (partyslo) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 49 | #1185 | docs: vrsta pospravljena, 13 starih PR na stran Odločitve (27. 11.) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 50 | #1331 | Pregled vožnje, skupina 2 | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 51 | #1332 | Pregled vožnje, skupina 3 | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 52 | #1333 | Pregled vožnje, skupina 5 | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 53 | #1334 | Pregled vožnje, skupina 4 | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 54 | #1335 | Pregled vožnje, skupina 7 | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 55 | #1336 | Pregled vožnje, skupina 6 | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 56 | #1340 | Zasluge: viri z licenco za vse proge (O-1-31) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 57 | #1358 | Isalo: opis izletne cone (manjkajoče po #1193) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 58 | #1359 | Kanaba: opis izletne cone (0 %, po #1193) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 59 | #1360 | Livorno: opis izletne cone (0 % v igri, OSM 13 %; po #1193) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 60 | #1361 | Pikes Peak (asfalt): opis izletne cone (manjkajoče po #1193) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 61 | #1362 | Portobelo: opis izletne cone (po #1193) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 62 | #1364 | Katu-Jaryk: opis izletne cone (0 %, po pregledu #1193) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 63 | #1380 | Predloga za seje (O-2-14-4) | dokumenti | #1545 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 64 | #1498 | Pregled: zakaj Trki M1 in #1061 stojita (trki-zastoj) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 65 | #1542 | Dokumenti: vrstni red združevanja odprtih PR (4. 12.) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 66 | #1543 | Dokumenti: pregled cilja 70 prog (4. 12.) | dokumenti | — | pripravljen: preverjen 4. 12. |
| 67 | #1544 | Raziskava: predlogi prog 4. 12. (Srbija, Gvatemala, Dominikanska republika) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 68 | #1546 | Dokumenti: vrsta.md po vrstnem redu #1542 (4. 12.) | dokumenti | #1542 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 69 | #1547 | Pregled avtov do cilja 1.0 (50 avtov) | dokumenti | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 70 | #1548 | Golden po progah: tests/golden/proge/<id>.json (p12) | CI/orodja | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 71 | #1320 | Zbirka: nove proge 30. 11. (Minas) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 72 | #1356 | Zbirka proge-15 A: 7 prog (Encarnación, Lahıc, Piggs Peak, Elektrėnai, Dalbeattie, Hatubuili… | proge | #1320 | pripravljen: preverjen 4. 12. |
| 73 | #1369 | Zbirka proge-15 B: 7 prog (Parand, Matebeng, Moldo-Ašuu, Arifjan, Gaub, Gako, Khubayb ar Rim) | proge | — | pripravljen po `golden:update` (30/45; padli samo golden treh podaljšanih prog) |
| 74 | #1241 | Zbirna: proge 28. 11. (El Castaño, Meteora) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 75 | #1267 | Zbirna: dodelava prog biketraveler 28. 11. (O-28-41 A) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 76 | #1311 | Zbirna dodelave 28. 11. (O-28-57) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 77 | #1323 | Zbirka: dodelave prog 30. 11. | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 78 | #1149 | Anglija in Maroko: Crystal Palace in Dadès ostaneta, London in Marrakesh v test | proge | — | pripravljen: popravljen `menu-globe.test.js`, krog Testi v čakalni vrsti |
| 79 | #1122 | Meni: uvod (INTRO) za 11 novih prog na main | proge | — | pripravljen: preverjen 4. 12. |
| 80 | #1526 | Pravno: Pikes Peak, ovinek pod vrhom po OSM (P118) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 81 | #1505 | Nova proga: Galičica, Severna Makedonija (6,6 km, #1162) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 82 | #1503 | Nova proga: Maracas, Trinidad in Tobago (7,1 km) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 83 | #1504 | Nova proga: Bvumba, Zimbabve | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 84 | #1212 | Nova proga: Giza, Egipt (v6) | proge | — | pripravljen: 35/35, Ready for review |
| 85 | #1081 | Boksi na krožnih progah (Kildare, Sosnová, Nürburg) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 86 | #1098 | Harju, Finska: zamrznitev (test: true) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 87 | #1196 | Dodelava proge: Luanda, Angola | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 88 | #1197 | Ghoufi: dodelava – zanimivosti, prelet, vklesana bivališča, raziskava | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 89 | #1200 | Dodelava proge: Koli, Finska | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 90 | #1201 | Dodelava: Sepang, Malezija (raziskava, komentator) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 91 | #1203 | Dodelava proge: Medeu, Kazahstan | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 92 | #1236 | Dodelava proge: Mã Pí Lèng, Vietnam | proge | — | pripravljen: preverjen 4. 12. |
| 93 | #1237 | Dodelava proge: Vaoala, Samoa | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 94 | #1240 | Dodelava proge: Kotor, Črna gora | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 95 | #1245 | Dodelava proge: Ngorongoro, Tanzanija | proge | — | pripravljen: preverjen 4. 12. |
| 96 | #1248 | Dodelava proge: Izoard, Francija | proge | — | pripravljen: preverjen 4. 12. |
| 97 | #1250 | Dodelava: Killar, Indija (raziskava, številke ovinkov, lasten zvok) | proge | — | pripravljen: preverjen 4. 12. |
| 98 | #1252 | Dodelava proge: Furka, Švica | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 99 | #1253 | Dodelava proge: Llogara, Albanija | proge | — | pripravljen; gre pred #1539 (isti datoteki, obala) |
| 100 | #1256 | Dodelava proge: Savusavu, Fidži | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 101 | #1259 | Dodelava proge: Gudauri, Gruzija | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 102 | #1260 | Dodelava proge: Koror, Palau | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 103 | #1264 | Chamarel, Mavricij: dodelava po vzoru Pikes Peak | proge | — | pripravljen: preverjen 4. 12. |
| 104 | #1352 | Bâlea: opis izletne cone (0 %, po pregledu #1193) | proge | — | pripravljen: preverjen 4. 12. |
| 105 | #1353 | Cusco: izletna cona v opisu, omemba v lang.js (po #1193) | proge | — | pripravljen: preverjen 4. 12. |
| 106 | #1354 | Chapman's Peak: opis izletne cone (po #1193) | proge | — | pripravljen: preverjen 4. 12. |
| 107 | #1355 | Envalira: izletna cona v opisu, prevoda ovinkov (po #1193) | proge | — | pripravljen: preverjen 4. 12. |
| 108 | #1371 | Dodelava proge: Tatev, Armenija (samo Tatev na svežem main) | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 109 | #1372 | Pregled: Rio do Rastro, izletna cona v opisu (55 %, odprto) | proge | — | pripravljen: preverjen 4. 12. |
| 110 | #1373 | Montréal: opis izletne cone, vir brez imena osebe (pregled L–Q) | proge | — | pripravljen: preverjen 4. 12. |
| 111 | #1381 | Pregled: Trebević, angleški cilj pobega (en.escTo) | proge | — | pripravljen: preverjen 4. 12. |
| 112 | #1393 | Ujarrás, Kostarika: vsa pot ceste 224 iz OSM in DEM | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 113 | #1517 | Buriram: tribune na razdaljah in globinah iz OSM | proge | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 114 | #754 | Preleti 45 prog iz #569 z orodjem #246 | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 115 | #1131 | Preleti: 6 prog brez preleta | proge | #754 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 116 | #1125 | AAA V4: ograje, varnostne ograje in drevoredi iz OSM (Livorno) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 117 | #1529 | Obcestje, skupina D: pregled po virih, brez novih elementov (P124) | obcestje | #1125 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 118 | #1531 | Obcestje skupina A: Furka po skupnem modulu (#1125) | obcestje | #1125 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 119 | #1532 | Obcestje skupina C: robniki in znaki po virih (P123) | obcestje | #1125 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 120 | #1537 | Obcestje, skupina B: Hiva, Hakone, Koli, robniki in znaki po virih (P122) | obcestje | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 121 | #1540 | Obcestje skupine B, 3. del: Harju z znaki za prehod iz OSM; Kanaba in Gudauri brez novih pod… | obcestje | #1537 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 122 | #1424 | Telefon: meritev zatikanja na vseh progah (O-3-14) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 123 | #1143 | Kamera za avtom, tla ob cesti, skupina 103: Batangas, Río Hondo | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 124 | #1088 | Grafika: rezerva telefonskega proračuna za Batangas in Termas de Río Hondo | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 125 | #657 | Realizem E: Cesta in predmeti na pravih progah (stranske ceste s križišči, črte po državah,… | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 126 | #668 | Realizem S0: sestavni deli stavb (atlas fasad, graditelj, kompleti po državah) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 127 | #678 | Realizem E1: stranske ceste samo za videz na Nürburgu, Tianmenu in Rio do Rastro | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 128 | #714 | Realizem S3: stavbe na Los Caracoles | grafika | #668 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 129 | #713 | Realizem S4: tribune in boksi na obrisih iz OSM (Štajerska) | grafika | #714 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 130 | #783 | Realizem E 539: stranske ceste in črte (fairymeadows, manchewe, svalvogar, yungas) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 131 | #803 | Perf: manj klicev risanja na gorskih in odprtih cestah (perf-gore) + črta na krogih samo v p… | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 132 | #949 | Vreme med dirko: ploha med dirko (jedro in posnetek) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 133 | #1008 | Realizem: oznake na cesti po državah – Portobelo rumena sredinska črta (SIECA) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 134 | #1033 | Barve avtov: brez črnih in zelo temnih (AI, promet, policija) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 135 | #1061 | Fizika 7 velikih vozil: raziskava in zasnova (osnutek, čaka Trke #608) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 136 | #1062 | Zavetrje: tretja možnost »Samo s polnim plinom« | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 137 | #1080 | Realizem 15: Quezaltepeque stolp (ostanek #952, na #976) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 138 | #1087 | Zima na severu: Silkeborg, Kågeröd (zasnežena pokrajina, zameti) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 139 | #1116 | Grafika AAA (Srednji): H0 meritev pri povečavi 1,4, H6 mehak rob senčnega okvirja, H7 | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 140 | #1132 | AAA V3′ | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 141 | #1181 | Garaža: barvanje po plošči an_barvanje (O-27-12) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 142 | #1183 | Ikona igre: Zemlja s cesto okoli (O-28-1) | grafika | — | pripravljen: preverjen 4. 12. |
| 143 | #1192 | Gneča: meritve pri 1, 8, 16 in 24 vozilih in predlog popravkov | obcestje | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 144 | #1214 | Gneča: popravki samo za tekmece, enako do bita (zavetrje z oknom od 9 avtov) | obcestje | #1192 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 145 | #1274 | Luči prometa: vzvratne, meglenke, osvetljen avtobus (O-28-55) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 146 | #1317 | Promet Južne Amerike: vozila samo za promet (zbirna) | obcestje | — | pripravljen: preverjen 4. 12. |
| 147 | #1318 | Gneča: zatikanje v dirki z več avti | obcestje | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 148 | #1319 | Gneča: risanje tekmecev v manj klicih, popravki brez vidne spremembe | obcestje | — | pripravljen: preverjen 4. 12. |
| 149 | #1390 | Perf: meje na vseh progah (batangas, harju, pembrey) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 150 | #1391 | Trki M1: jedro trkov (cv 6, vrstica Trki, barKind, odpadli deli) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 151 | #1395 | Promet: več vrst vozil (O-3-15, partyslo) | obcestje | — | pripravljen: preverjen 4. 12. |
| 152 | #1396 | Promet po pravilih (O-3-15, partyslo) | obcestje | — | pripravljen: preverjen 4. 12. |
| 153 | #1397 | Telefon: samodejna kakovost in sence (O-3-15, partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 154 | #1399 | Lombok za telefon: manj klicev risanja (spoji šele za #1100) | grafika | #1100 (zaprt) | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 155 | #1400 | Perf: manj JS na sličico (matrike, risanje) | grafika | — | pripravljen: preverjen 4. 12. |
| 156 | #1401 | Katu-Jaryk: gostota macesnov po virih (realizem, O-3-3) | grafika | — | pripravljen: preverjen 4. 12. |
| 157 | #1422 | Telefon: start dirke brez zamrznitve (O-3-14) | grafika | — | pripravljen: preverjen 4. 12. |
| 158 | #1423 | Telefon: teren daleč z manj oglišči (O-3-14) | grafika | — | pripravljen: preverjen 4. 12. |
| 159 | #1427 | Telefon: enakomerne sličice (O-3-16, partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 160 | #1428 | Optimizacija: Sa Calobra, Španija – manj klicev risanja (O-3-16, partyslo) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 161 | #1429 | Optimizacija: Kanaba, Uganda – manj klicev risanja (O-3-16, partyslo) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 162 | #1431 | Optimizacija: Lusail, Katar – manj klicev risanja (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 163 | #1433 | Optimizacija: Kildare, Irska – manj klicev risanja (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 164 | #1434 | Optimizacija: Ella, Šrilanka – manj klicev risanja (O-3-16, partyslo) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 165 | #1435 | Optimizacija: Katu-Jaryk, Rusija – manj klicev risanja (O-3-16, partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 166 | #1437 | Optimizacija: Zandvoort – manj klicev risanja in oglišč (O-3-16) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 167 | #1439 | Optimizacija Sakhir: manj klicev risanja in oglišč (O-3-16) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 168 | #1443 | Optimizacija Sosnová: manj klicev risanja in oglišč (O-3-16) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 169 | #1446 | Gneča: manj smeti na sličico v aiDrive in updateCars (O-2-21) | obcestje | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 170 | #1448 | Optimizacija: Pembrey, Wales – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 171 | #1449 | Optimizacija: Rio do Rastro, Brazilija – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 172 | #1450 | Optimizacija: Chapman's Peak, Južna Afrika – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 173 | #1453 | Optimizacija: skupni gradnik world-rbring.js (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 174 | #1461 | Optimizacija Seul, Južna Koreja (partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 175 | #1462 | Optimizacija Luanda, Angola (partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 176 | #1463 | Optimizacija Portobelo, Panama (partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 177 | #1467 | Optimizacija Medvode, Slovenija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 178 | #1468 | Optimizacija Tianmen, Kitajska (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 179 | #1469 | Optimizacija London, Anglija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 180 | #1470 | Optimizacija Killar, Indija (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 181 | #1471 | Optimizacija: Montréal, Kanada – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 182 | #1474 | Optimizacija: Ngorongoro, Tanzanija – manj klicev risanja in oglišč (O-3-16, partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 183 | #1478 | Optimizacija Hakone, Japonska (partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 184 | #1480 | Optimizacija Livorno, Italija (partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 185 | #1481 | Optimizacija Chamarel, Mavricij (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 186 | #1483 | Optimizacija Los Caracoles, Čile (partyslo) | grafika | — | pripravljen: preverjen 4. 12. |
| 187 | #1490 | Realizem: Vaoala, Samoa – stavbe po OSM | grafika | #1237 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 188 | #1492 | Realizem: Savusavu, Fidži – stavbe po OSM | grafika | #1256 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 189 | #1493 | Realizem: Lombok, Indonezija – stavbe po OSM | grafika | #1100 (zaprt) | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 190 | #1276 | Nov avto KONDOR GT (super, FR, V12 spredaj) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 191 | #1500 | Vprašanje: barve KONDOR GT, JAZBEC R, VOLK RS | grafika | #1276 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 192 | #1509 | Grafika: mokra cesta v dežju, tri možnosti videza (O-3-15) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 193 | #1510 | Grafika A: sence na računalniku, 3 možnosti (čaka »ok«) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 194 | #1511 | Bathurst: tla pod evkalipti po virih (možnosti A, B, C) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 195 | #1508 | Garaža: osnova za podrobne modele in poškodbe iz dirke | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 196 | #1512 | Garaža: podrobni modeli, skupina mali (P53) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 197 | #480 | Avti na raven KOLIBRIJA: mesta za dele na 21 avtih in 30 avtov KOLIBRI (zbirna veja) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 198 | #1077 | 30 avtov na raven KOLIBRIJA (po #480) | garaža | #480 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 199 | #1514 | Garaža: podrobni modeli, skupina dirkalni | garaža | #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 200 | #1530 | Garaža: podrobni modeli še za 10 avtov (P114) | garaža | #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 201 | #1518 | Garaža: podrobni modeli super 2 (gad, jastreb, jezek, vidra) | garaža | #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 202 | #1519 | Garaža: podrobni modeli, posebni 2 (P95) | garaža | #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 203 | #1520 | Garaža: test pogodbe podrobnih modelov (P80) | garaža | #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 204 | #1523 | Garaža: podrobni modeli, super skupina | garaža | #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 205 | #1524 | Garaža: podrobni modeli, posebni in tovornjaki (P87) | garaža | #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 206 | #1501 | Nov avto MROŽ E: električni pickup 4x4 | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 207 | #1525 | Garaža: podrobna modela MROŽ in SOVA | garaža | #1501, #1508 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 208 | #955 | Cisterna: def.vehicle (Tapini s TITAN CISTERNO) — nadomesti kodo iz #783 | garaža | — | pripravljen: preverjen 4. 12. |
| 209 | #1365 | Tapini: test proge in nastavitve cisterne iz #951 | CI/orodja | #955 | pripravljen: preverjen 4. 12. |
| 210 | #1208 | Dodelava proge: Tapini, Papua Nova Gvineja | proge | #1365 | pripravljen: preverjen 4. 12. |
| 211 | #1084 | Garaža: animacije 2 (po 8 ploščah, #546) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 212 | #1101 | Garaža: auspuh na Kolibriju viden po montaži | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 213 | #1173 | Tovornjaki: VRTINEC, BIVOL, ŽERJAV in FENIKS v igri, čaka odklop prikolice in VIHAR | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 214 | #1278 | Nov avto: JAZBEC R (športni, zadnji pogon) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 215 | #1293 | Nov avto VOLK RS (športna limuzina AWD) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 216 | #1302 | Tri nove formule: HUDOURNIK 26, KRAGULJ 18, SRŠEN 3 | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 217 | #1502 | Nov avto SOVA 55: dirkalna barchetta iz 50-ih (#1162) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 218 | #1515 | Garaža: podrobni modeli, skupina reli in teren (P86) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 219 | #1516 | Garaža: podrobni modeli, skupina športni (P84) | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 220 | #605 | Hitrejši tekmeci: super težka v dirki svoja raven, težka hitrejša | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 221 | #663 | Najboljše vožnje: 10 najboljših kronometrov na progo in vreme, deljenje | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 222 | #666 | Neskončna vožnja: 3 ceste s prometom, ura, več trkov, mehanske poškodbe in grafika prometnih… | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 223 | #672 | Svetovna lestvica, seja 1: ponovljivost (zapis vnosa, ponovitev v Node, meritev Chrome) | igra/meni | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 224 | #673 | Prvi zagon z novim menijem: preizkus in stikalo jezika | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 225 | #679 | Samodejno zaviranje pred ovinki za začetnike | igra/meni | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 226 | #685 | 4 novi tovornjaki (TITAN AVTOVOZ, KRILO VETRNICE, LASTOVKA, HRAST) + GASILEC = 50 avtov | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 227 | #688 | Svetovna lestvica, seji 2 in 3: strežnik (Worker, D1, R2), test strežnika, skrbnik | igra/meni | — | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 228 | #954 | Meni: graf višine na skupnem merilu, brez dolžine (osnutek) | igra/meni | — | pripravljen: preverjen 4. 12. |
| 229 | #1067 | Kratko prvenstvo: 5 pravih prog zapored s točkami (osnutek) | igra/meni | — | pripravljen: preverjen 4. 12. |
| 230 | #1169 | Meni, kamera 1: proga cela od začetka, šahovska zastava 1,5× (b+c) | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 231 | #1193 | Pregled 70 prog (O-28-3): orodje in popis, kaj manjka progam | igra/meni | — | pripravljen: preverjen 4. 12. |
| 232 | #1357 | Ella: opis izletne cone (po #1193) | dokumenti | #1193 | pripravljen: preverjen 4. 12. |
| 233 | #1273 | Pravno: Caracoles brez imena lokala (Hotel Portillo) | igra/meni | — | pripravljen: preverjen 4. 12. |
| 234 | #1330 | Pregled vožnje, skupina 1 | igra/meni | #1506 (zaprt) | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 235 | #1337 | Seoul: zgladi skok črte na križišču s Sowol-ro (popravek vožnje) | igra/meni | — | pripravljen: preverjen 4. 12. |
| 236 | #1339 | Popravek vožnje: Mombasa, Kenija – zaobljena križišča | igra/meni | — | pripravljen: preverjen 4. 12. |
| 237 | #1342 | Popravek vožnje: sovoznik prvi klic med lučmi (Tapini, skupina 7) | igra/meni | — | pripravljen: preverjen 4. 12. |
| 238 | #1348 | Nestabilni testi 2. 12.: radio.test bere okno za gorivo v zapisu | igra/meni | — | pripravljen: preverjen 4. 12. |
| 239 | #1368 | Pravno: rbring brez imen resničnih oseb | igra/meni | — | pripravljen: preverjen 4. 12. |
| 240 | #1374 | Pravno: Harju brez vira z imenom prireditve in imen šol; Zasluge brez imena osebe | igra/meni | — | pripravljen: preverjen 4. 12. |
| 241 | #1375 | Pravno: fizika brez imena komercialne igre (arkadna fizika) | igra/meni | — | pripravljen (96/97; ena časovna meritev v menu.test nestabilna) |
| 242 | #1377 | Pravno: Montréal brez imena prireditve (prenos iz #1265) | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 243 | #1388 | Predaja: predloga 5 vrstic in --kratko (O-2-22) | igra/meni | #1545 | pripravljen: preverjen 4. 12. |
| 244 | #1394 | AI v dežju (paket): aiPace nring + brez plina pri polnem volanu (#1338) | igra/meni | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 245 | #1549 | Garaža: enako razbit in umazan avto kot na cilju dirke | garaža | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 246 | #763 | Zbirna Realizem G: rastje in tla po meritvah na 12 pravih progah | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 247 | #1023 | Zbirna grafika chase-bt: skupine 2 (#843, #964, #916) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 248 | #1133 | Zbirna grafika chase 4: Rio Hondo in Sepang (skupina 54) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 249 | #1079 | Zbirna Realizem 15 ostali: #917 Hakone, #933 Hiva | grafika | — | pripravljen: preverjen 4. 12. |
| 250 | #1171 | Hakone: tla ob cesti za kamero za avtom, skupina 117 | grafika | #1079 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 251 | #1174 | Zbirna grafika chase 5: tla ob cesti, skupine 88–116 | grafika | #1079, #1088 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 252 | #1190 | Zbirna grafika bt 28. 11.: #1014 manj gledalcev, #1019 Santo Antão | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 253 | #1194 | Zbirna meni: #1012, #1112, #954, #1086 (osnutek) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 254 | #1130 | Zbirka: grafika AAA (partyslo) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 255 | #758 | Zbirna: I17 Hitro nalaganje (koraki 1–9 v enem PR) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 256 | #1078 | Zbirna: obcestje ostale (23. 11.) | obcestje | — | pripravljen: preverjen 4. 12. |
| 257 | #1322 | Zbirka: promet 30. 11. | igra/meni | — | pripravljen: preverjen 4. 12. |
| 258 | #1419 | Promet: vozila v manj klicih risanja (O-3-14) | obcestje | #1322, #1317 | pripravljen: preverjen 4. 12. |
| 259 | #1402 | Promet po regijah: skupna osnova in nalaganje po regiji | obcestje | #1322 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 260 | #1414 | Promet Oceanija: vozila samo za promet | obcestje | #1402 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 261 | #1413 | Promet Južna in Jugovzhodna Azija: vozila samo za promet | obcestje | #1402 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 262 | #1412 | Promet Vzhodna Azija: vozila samo za promet | obcestje | #1402 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 263 | #1411 | Promet Podsaharska Afrika: vozila samo za promet | obcestje | #1402 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 264 | #1410 | Promet Bližnji vzhod in Severna Afrika: vozila samo za promet | obcestje | #1402 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 265 | #1409 | Promet Baltik, Rusija, Kavkaz in Srednja Azija: vozila samo za promet | obcestje | #1402 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 266 | #1408 | Promet Srednja in Vzhodna Evropa: vozila samo za promet | obcestje | #1402 | zelen, a zaostaja za `main` (4): najprej spoj `main` |
| 267 | #1407 | Promet Severna Evropa: vozila samo za promet | obcestje | #1402 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 268 | #1406 | Promet Južna Evropa: vozila samo za promet | obcestje | #1402 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 269 | #1405 | Promet Zahodna Evropa: vozila samo za promet | obcestje | #1402 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 270 | #1404 | Promet Srednja Amerika in Karibi: vozila samo za promet | obcestje | #1402 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 271 | #1403 | Promet Severna Amerika: vozila samo za promet | obcestje | #1402 | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 272 | #1550 | Zbirka vreme in dež/sneg croatiadata (O-4-1) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 273 | #1551 | Zbirka ostalo croatiadata (O-4-1) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |
| 274 | #1552 | Zbirka grafika croatiadata (O-4-1) | grafika | — | pripravljen: svež `main`, brez rdečega; testi še niso ponovljeni |

## B. Čakajo (odločitev, rdeč CI, spor, zbirka, izključeni)

| | PR | Naslov | Skupina | Odvisnosti | Stanje |
|---|---|---|---|---|---|
|  | #788 | Proge 3 (partyslo) | proge | — | čaka odločitev: kariera PRAG[3] 36→32 presega vzvod; končni menu test še ni |
|  | #840 | Grafika: hiše brez visokih temeljev na pravih progah | grafika | — | čaka odločitev uporabnika |
|  | #1048 | Kronometer na vseh progah | igra/meni | — | čaka odločitev: P130: čaka »kronometer-hotlap« |
|  | #1191 | Hot lap: kratek način za najboljši krog brez tekmecev (osnutek) | igra/meni | #1048 | čaka odločitev: P130: čaka »kronometer-hotlap« |
|  | #1389 | Jezik po progah: js/lang/<id>.js | igra/meni | — | rdeč CI (Fizika, AI in dirke) in čaka odločitev; testi niso potrjeni |
|  | #1392 | CI: po dva testa hkrati v brskalniških delih, Fiziki in Vozilih | CI/orodja | — | rdeč CI (brskalniška dela 6/10, 8/10) in čaka odločitev (lokalno 3/3) |
|  | #1398 | Telefon: manj klicev risanja in oglišč (O-3-15, partyslo) | grafika | — | čaka odločitev: meja oglišč na telefonu (perf.test pada 9/88, npr. Caracoles 643k > 631k); pregled risanja ali nov `perf.json` |
|  | #1420 | Telefon: drevesa in stavbe daleč poenostavljeni (O-3-14) | grafika | — | čaka odločitev uporabnika |
|  | #1513 | Garaža: prizorišče – luč, plošča z odsevom, ozadje (možnosti a/b/c, P89) | garaža | #1508 | čaka odločitev: čaka PR po možnosti a |
|  | #1534 | Zbirka: realizem croatiadata (Envalira, Ghoufi, Pikes, Hiva, El Jem, Kanaba, Biķernieki, Tuz… | grafika | — | čaka odločitev: zbirka: ne brez odločitve |
|  | #1539 | Llogara, Albanija: 5 km (od gozda do vzletišča) | proge | #1253 | čaka odločitev: Llogara 5 km (veja zdaj) ali 7,5 km (naloga); po #1253, nato obala znova in `golden:update` |
|  | #608 | Trki: bolj realistični trki, nova različica | grafika | — | rdeč CI (Igra v brskalniku, 5/10) |
|  | #862 | Zbirna: Realizem 2–15 (biketraveler + partyslo) | grafika | — | rdeč CI: pitjoin Bathurst `rob/9852` (vsebina PR, Realizem E/14) |
|  | #1199 | Dodelava proge: Isuna, Butan | proge | — | rdeč CI: brskalniški del 9/10 |
|  | #1238 | Dodelava proge: Canaries, Sveta Lucija | proge | — | rdeč CI (prejšnji zagon); nov zagon v čakalni vrsti |
|  | #1246 | Dodelava proge: Pikes Peak (makadam), ZDA | proge | — | rdeč CI (prejšnji zagon); nov zagon v čakalni vrsti |
|  | #1254 | Dodelava proge: Porto Moniz, Portugalska | proge | — | rdeč CI (prejšnji zagon); nov zagon v čakalni vrsti |
|  | #1255 | Dodelava proge: Hakone, Japonska | proge | — | rdeč CI (prejšnji zagon); nov zagon v čakalni vrsti |
|  | #1345 | Nalaganje prog na telefonu: meritev in kasnejše nalaganje (O-1-31, točka 6) | CI/orodja | — | rdeč CI: brskalniški deli (tudi 9/10) |
|  | #1346 | Test: pomnilnik na telefonu po 10 dirkah (O-1-31, 5) | CI/orodja | — | rdeč CI (prejšnji zagon); nov zagon v čakalni vrsti |
|  | #1379 | CI: nočni zapis izida na tablo #382 | CI/orodja | — | rdeč CI: brskalniški del 9/10 (isti del pada na #862, #1199, #1345) |
|  | #1275 | Testi preskočijo zamrznjene proge, igra kot na main (O-28-56, C) | CI/orodja | — | nepreverjen: 57 od 129 testov ni teklo; celoten krog na zbirni veji ali ponoči |
|  | #1325 | Android: paket za Google Play (Capacitor, ocena po I19) | igra/meni | — | nepreverjen: test:related 10/24, brskalniški del ni končal; čaka CI |
|  | #743 | Svetovna lestvica, seji 4 in 5: igra (World, oddaja, krogi, Duh, Skrij, zasebnost) | igra/meni | #688 | spor z main (zaostaja 4) |
|  | #1010 | Hauba, prtljažnik in vrata: celi deli, ki se odprejo v celoti (vsi avti) | grafika | #608 | spor z main (zaostaja 696) |
|  | #1052 | Realizem S5: hiše na terenu brez sivega podstavka; Chapman's Peak in Rio do Rastro (osnutek,… | grafika | #713 | spor z main (zaostaja 4) |
|  | #1068 | Profil igralca: dosežki, statistika, izvoz, varnostne kopije | igra/meni | — | spor z main (zaostaja 324) |
|  | #1121 | Grafika: nebo in svetloba (Spa, Killar), izbira B | grafika | #1116 | spor z main |
|  | #1124 | Grafika AAA SR4a: pečeno senčenje terena (Spa) | grafika | #1121 | čaka odvisnost #1121 (razdelek B) |
|  | #1202 | Dodelava: Silkeborg, Danska — raziskava kraja in komentator | proge | — | v zbirki #1267: zapri po njeni združitvi |
|  | #1235 | Dodelava: Krásna Hôrka, Slovaška — okolica po virih | proge | — | v zbirki #1267: zapri po njeni združitvi |
|  | #1290 | Promet: osnova (komplet v promet) | garaža | — | predlog za zaprtje: vsebina je v #1317 in #1322 |
|  | #1294 | Nova proga: Khubayb ar Rim, Savdova Arabija (proge-15 #4) | proge | — | v zbirki #1369: zapri po njeni združitvi |
|  | #1295 | Nova proga: Gako, Ruanda | proge | — | v zbirki #1369: zapri po njeni združitvi |
|  | #1296 | Nova proga: Gaub, Namibija (proge 15, #8) | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1297 | Nova proga: Arifjan, Kuvajt | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1298 | Nova proga: Moldo-Ašuu, Kirgizistan | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1299 | Nova proga: Matebeng, Lesoto | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1314 | Promet brez kolesarjev in motoristov (odločitev 29. 11.) | obcestje | — | predlog za zaprtje: vsebina je v #1317 |
|  | #1315 | Promet Južne Amerike: osnova za 12 vozil samo za promet | obcestje | — | predlog za zaprtje: vsebina je v #1317 |
|  | #1327 | Pravila 1.–2. 12. | dokumenti | — | predlog za zaprtje: vsebina je v #1545 |
|  | #1378 | Pravila: CLAUDE.md skrajšan na 20 pravil (O-2-13-7) | igra/meni | #1545 | predlog za zaprtje: prehitena s #1545, spor z main |
|  | #1160 | [KANAL — ne združuj] jure.kopac26 | dokumenti | — | izključen (KANAL) |
|  | #1161 | [KANAL — ne združuj] partyslo | igra/meni | — | izključen (KANAL) |
|  | #1162 | [KANAL — ne združuj] biketraveler | igra/meni | — | izključen (KANAL) |
|  | #1163 | [KANAL — ne združuj] croatiadata | igra/meni | — | izključen (KANAL) |
