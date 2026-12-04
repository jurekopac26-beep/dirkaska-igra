# Vrstni red združevanja (4. 12. 2026)

Za sejo Združevanje (partyslo); odločitev uporabnika 4. 12. »ok 4«. Pripravila seja brez kode; nič ni združeno.

**Prednost:** CI (#1533) → proge (cilj 70 na `main`) → grafika in obcestje → garaža (#1508 pred podrobnimi modeli) → igra/meni → dokumenti. Rdeči, sporni in čakajoči so na koncu. Vir: seznam odprtih PR, stanje spajanja in preverjanja na GitHubu 4. 12., zapiski na #382, #1162 in `docs/vrsta.md`.

**Opombe:** »Stran« ima `startup_failure` na vseh PR (sprožilec `pull_request_target`); #1533 ga odpravi, zato se pri stanju ne šteje. Osnutki nimajo CI: »pripravljen« pomeni brez spora in brez rdečega preverjanja, pred združitvijo vseeno svež `main` in povezani testi (CLAUDE.md). Zbirke prog (#1320 → #1356, #1369 …) gredo pred posameznimi PR prog, ki jih vsebujejo; vsebovane PR po združitvi zbirke zapri.

**Izključeni dvojniki** (zapira jih druga seja): #1180, #1341, #1382, #1421, #1425, #1426, #1445, #1447, #1460. KANAL #1160–#1163 se ne združuje.

**Števila:** 338 odprtih PR; pripravljenih 306, v sporu 6, rdečih 8, čaka odločitev 6.

## A. Pripravljeni, po vrsti

| # | PR | Naslov | Skupina | Odvisnosti | Stanje |
|---|---|---|---|---|---|
| 1 | #1533 | CI: Stran na main v svoji skupini concurrency | CI/orodja | — | pripravljen |
| 2 | #1379 | CI: nočni zapis izida na tablo #382 | CI/orodja | — | pripravljen |
| 3 | #1383 | CI: meja telefona na vsakem PR z grafiko (O-2-14) | CI/orodja | — | pripravljen |
| 4 | #1385 | CI: opis PR (Lastnik, Predaja) in oznaka v-delu (O-2-20) | CI/orodja | — | pripravljen |
| 5 | #1392 | CI: po dva testa hkrati v brskalniških delih, Fiziki in Vozilih | CI/orodja | — | pripravljen |
| 6 | #1541 | test:related: nadaljevanje po prekinitvi, razporejanje po jedrih | CI/orodja | — | pripravljen |
| 7 | #1320 | Zbirka: nove proge 30. 11. (Minas) | proge | — | pripravljen |
| 8 | #1356 | Zbirka proge-15 A: 7 prog (Encarnación, Lahıc, Piggs Peak, Elektrėnai, | proge | #1320 | pripravljen |
| 9 | #1369 | Zbirka proge-15 B: 7 prog (Parand, Matebeng, Moldo-Ašuu, Arifjan, Gaub | proge | — | pripravljen |
| 10 | #1241 | Zbirna: proge 28. 11. (El Castaño, Meteora) | proge | — | pripravljen |
| 11 | #788 | Proge 3 (partyslo) | proge | — | pripravljen |
| 12 | #1267 | Zbirna: dodelava prog biketraveler 28. 11. (O-28-41 A) | proge | — | pripravljen |
| 13 | #1311 | Zbirna dodelave 28. 11. (O-28-57) | proge | — | pripravljen |
| 14 | #1323 | Zbirka: dodelave prog 30. 11. | proge | — | pripravljen |
| 15 | #1149 | Anglija in Maroko: Crystal Palace in Dadès ostaneta, London in Marrake | proge | — | pripravljen |
| 16 | #1122 | Meni: uvod (INTRO) za 11 novih prog na main | proge | — | pripravljen |
| 17 | #1526 | Pravno: Pikes Peak, ovinek pod vrhom po OSM (P118) | proge | — | pripravljen (ok uporabnika) |
| 18 | #1505 | Nova proga: Galičica, Severna Makedonija (6,6 km, #1162) | proge | — | pripravljen |
| 19 | #1503 | Nova proga: Maracas, Trinidad in Tobago (7,1 km) | proge | — | pripravljen |
| 20 | #1504 | Nova proga: Bvumba, Zimbabve | proge | — | pripravljen (ok uporabnika) |
| 21 | #1212 | Nova proga: Giza, Egipt (v6) | proge | — | pripravljen |
| 22 | #1539 | Llogara, Albanija: podaljšanje na 7,5 km (severna stran) | proge | — | pripravljen |
| 23 | #1081 | Boksi na krožnih progah (Kildare, Sosnová, Nürburg) | proge | — | pripravljen |
| 24 | #1098 | Harju, Finska: zamrznitev (test: true) | proge | — | pripravljen |
| 25 | #754 | Preleti 45 prog iz #569 z orodjem #246 | igra/meni | — | pripravljen |
| 26 | #1131 | Preleti: 6 prog brez preleta | proge | #754 | pripravljen |
| 27 | #1196 | Dodelava proge: Luanda, Angola | proge | — | pripravljen |
| 28 | #1197 | Ghoufi: dodelava – zanimivosti, prelet, vklesana bivališča, raziskava | proge | — | pripravljen |
| 29 | #1199 | Dodelava proge: Isuna, Butan | proge | — | pripravljen |
| 30 | #1200 | Dodelava proge: Koli, Finska | proge | — | pripravljen |
| 31 | #1201 | Dodelava: Sepang, Malezija (raziskava, komentator) | proge | — | pripravljen |
| 32 | #1203 | Dodelava proge: Medeu, Kazahstan | proge | — | pripravljen |
| 33 | #1208 | Dodelava proge: Tapini, Papua Nova Gvineja | proge | — | pripravljen |
| 34 | #1236 | Dodelava proge: Mã Pí Lèng, Vietnam | proge | — | pripravljen |
| 35 | #1237 | Dodelava proge: Vaoala, Samoa | proge | — | pripravljen |
| 36 | #1240 | Dodelava proge: Kotor, Črna gora | proge | — | pripravljen |
| 37 | #1245 | Dodelava proge: Ngorongoro, Tanzanija | proge | — | pripravljen |
| 38 | #1248 | Dodelava proge: Izoard, Francija | proge | — | pripravljen |
| 39 | #1250 | Dodelava: Killar, Indija (raziskava, številke ovinkov, lasten zvok) | proge | — | pripravljen |
| 40 | #1252 | Dodelava proge: Furka, Švica | proge | — | pripravljen |
| 41 | #1253 | Dodelava proge: Llogara, Albanija | proge | — | pripravljen |
| 42 | #1256 | Dodelava proge: Savusavu, Fidži | proge | — | pripravljen |
| 43 | #1259 | Dodelava proge: Gudauri, Gruzija | proge | — | pripravljen |
| 44 | #1260 | Dodelava proge: Koror, Palau | proge | — | pripravljen |
| 45 | #1264 | Chamarel, Mavricij: dodelava po vzoru Pikes Peak | proge | — | pripravljen |
| 46 | #1352 | Bâlea: opis izletne cone (0 %, po pregledu #1193) | proge | — | pripravljen |
| 47 | #1353 | Cusco: izletna cona v opisu, omemba v lang.js (po #1193) | proge | — | pripravljen |
| 48 | #1354 | Chapman's Peak: opis izletne cone (po #1193) | proge | — | pripravljen |
| 49 | #1355 | Envalira: izletna cona v opisu, prevoda ovinkov (po #1193) | proge | — | pripravljen |
| 50 | #1371 | Dodelava proge: Tatev, Armenija (samo Tatev na svežem main) | proge | — | pripravljen |
| 51 | #1372 | Pregled: Rio do Rastro, izletna cona v opisu (55 %, odprto) | proge | — | pripravljen |
| 52 | #1373 | Montréal: opis izletne cone, vir brez imena osebe (pregled L–Q) | proge | — | pripravljen |
| 53 | #1381 | Pregled: Trebević, angleški cilj pobega (en.escTo) | proge | — | pripravljen |
| 54 | #1393 | Ujarrás, Kostarika: vsa pot ceste 224 iz OSM in DEM | proge | — | pripravljen |
| 55 | #1442 | El Jem: višine po virih (stavbni odbitek), primerjava z OSM | proge | — | pripravljen · tudi v zbirki #1534 |
| 56 | #1517 | Buriram: tribune na razdaljah in globinah iz OSM | proge | — | pripravljen |
| 57 | #1125 | AAA V4: ograje, varnostne ograje in drevoredi iz OSM (Livorno) | grafika | — | pripravljen (ok uporabnika) |
| 58 | #1531 | Obcestje skupina A: Furka po skupnem modulu (#1125) | obcestje | #1125 | pripravljen (ok uporabnika) |
| 59 | #1536 | Obcestje skupine B, proge 5–8: brez podatkov v OSM (isuna, katu, killa | obcestje | — | pripravljen (ok uporabnika) |
| 60 | #1529 | Obcestje, skupina D: pregled po virih, brez novih elementov (P124) | obcestje | #1125 | pripravljen (ok uporabnika) |
| 61 | #1532 | Obcestje skupina C: robniki in znaki po virih (P123) | obcestje | #1125 | pripravljen (ok uporabnika) |
| 62 | #1537 | Obcestje, skupina B: Hiva, Hakone, Koli, robniki in znaki po virih (P1 | obcestje | — | pripravljen (ok uporabnika) |
| 63 | #1540 | Obcestje skupine B, 3. del: Harju z znaki za prehod iz OSM; Kanaba in  | obcestje | #1537 | pripravljen |
| 64 | #1424 | Telefon: meritev zatikanja na vseh progah (O-3-14) | grafika | — | pripravljen (ok uporabnika) |
| 65 | #763 | Zbirna Realizem G: rastje in tla po meritvah na 12 pravih progah | grafika | — | pripravljen (ok uporabnika) |
| 66 | #1023 | Zbirna grafika chase-bt: skupine 2 (#843, #964, #916) | grafika | — | pripravljen (ok uporabnika) |
| 67 | #1133 | Zbirna grafika chase 4: Rio Hondo in Sepang (skupina 54) | grafika | — | pripravljen (ok uporabnika) |
| 68 | #1143 | Kamera za avtom, tla ob cesti, skupina 103: Batangas, Río Hondo | grafika | — | pripravljen (ok uporabnika) |
| 69 | #1079 | Zbirna Realizem 15 ostali: #917 Hakone, #933 Hiva | grafika | — | pripravljen |
| 70 | #1171 | Hakone: tla ob cesti za kamero za avtom, skupina 117 | grafika | #1079 | pripravljen (ok uporabnika) |
| 71 | #1088 | Grafika: rezerva telefonskega proračuna za Batangas in Termas de Río H | grafika | — | pripravljen |
| 72 | #1174 | Zbirna grafika chase 5: tla ob cesti, skupine 88–116 | grafika | #1079, #1088 | pripravljen (ok uporabnika) |
| 73 | #1190 | Zbirna grafika bt 28. 11.: #1014 manj gledalcev, #1019 Santo Antão | grafika | — | pripravljen (ok uporabnika) |
| 74 | #1194 | Zbirna meni: #1012, #1112, #954, #1086 (osnutek) | grafika | — | pripravljen (ok uporabnika) |
| 75 | #1130 | Zbirka: grafika AAA (partyslo) | grafika | — | pripravljen |
| 76 | #657 | Realizem E: Cesta in predmeti na pravih progah (stranske ceste s križi | grafika | — | pripravljen |
| 77 | #668 | Realizem S0: sestavni deli stavb (atlas fasad, graditelj, kompleti po  | grafika | — | pripravljen |
| 78 | #678 | Realizem E1: stranske ceste samo za videz na Nürburgu, Tianmenu in Rio | grafika | — | pripravljen |
| 79 | #714 | Realizem S3: stavbe na Los Caracoles | grafika | #668 | pripravljen |
| 80 | #713 | Realizem S4: tribune in boksi na obrisih iz OSM (Štajerska) | grafika | #714 | pripravljen |
| 81 | #758 | Zbirna: I17 Hitro nalaganje (koraki 1–9 v enem PR) | grafika | — | pripravljen |
| 82 | #783 | Realizem E 539: stranske ceste in črte (fairymeadows, manchewe, svalvo | grafika | — | pripravljen |
| 83 | #803 | Perf: manj klicev risanja na gorskih in odprtih cestah (perf-gore) + č | grafika | — | pripravljen |
| 84 | #862 | Zbirna: Realizem 2–15 (biketraveler + partyslo) | grafika | — | pripravljen |
| 85 | #949 | Vreme med dirko: ploha med dirko (jedro in posnetek) | grafika | — | pripravljen |
| 86 | #982 | Zbirna grafika chase 3: Tianmen/Katu, Porto Moniz, Sa Calobra, Lusail, | grafika | — | pripravljen |
| 87 | #1008 | Realizem: oznake na cesti po državah – Portobelo rumena sredinska črta | grafika | — | pripravljen |
| 88 | #1013 | Porto Moniz: manj klicev risanja (robni sloji združeni po 256 m celica | grafika | #982 | pripravljen |
| 89 | #1016 | Odcepi iz OSM: Cusco, Hiva, Livorno | grafika | — | pripravljen |
| 90 | #1030 | grafika: telefon – gumirana linija kroga v enem obsegu risanja (manj o | grafika | — | pripravljen |
| 91 | #1033 | Barve avtov: brez črnih in zelo temnih (AI, promet, policija) | grafika | — | pripravljen |
| 92 | #1060 | Ptice in živali: dirkališča brez živali, podrobnejše ptice po vrstah | grafika | — | pripravljen |
| 93 | #1061 | Fizika 7 velikih vozil: raziskava in zasnova (osnutek, čaka Trke #608) | grafika | — | pripravljen |
| 94 | #1062 | Zavetrje: tretja možnost »Samo s polnim plinom« | grafika | — | pripravljen |
| 95 | #1078 | Zbirna: obcestje ostale (23. 11.) | obcestje | — | pripravljen |
| 96 | #1080 | Realizem 15: Quezaltepeque stolp (ostanek #952, na #976) | grafika | — | pripravljen |
| 97 | #1087 | Zima na severu: Silkeborg, Kågeröd (zasnežena pokrajina, zameti) | grafika | — | pripravljen |
| 98 | #1099 | Tuzla, Turčija: grafika do ravni Pikes Peaka | grafika | — | pripravljen |
| 99 | #1100 | Lombok: grafika do ravni Pikes Peaka | grafika | — | pripravljen |
| 100 | #1116 | Grafika AAA (Srednji): H0 meritev pri povečavi 1,4, H6 mehak rob senčn | grafika | — | pripravljen |
| 101 | #1132 | AAA V3′ | grafika | — | pripravljen |
| 102 | #1181 | Garaža: barvanje po plošči an_barvanje (O-27-12) | grafika | — | pripravljen |
| 103 | #1183 | Ikona igre: Zemlja s cesto okoli (O-28-1) | grafika | — | pripravljen |
| 104 | #1192 | Gneča: meritve pri 1, 8, 16 in 24 vozilih in predlog popravkov | obcestje | — | pripravljen |
| 105 | #1214 | Gneča: popravki samo za tekmece, enako do bita (zavetrje z oknom od 9  | obcestje | #1192 | pripravljen |
| 106 | #1271 | Proračun risanja 3. 12.: 77 pravih prog na main brez prekoračitev, tia | grafika | — | pripravljen |
| 107 | #1274 | Luči prometa: vzvratne, meglenke, osvetljen avtobus (O-28-55) | grafika | — | pripravljen |
| 108 | #1314 | Promet brez kolesarjev in motoristov (odločitev 29. 11.) | obcestje | — | pripravljen |
| 109 | #1315 | Promet Južne Amerike: osnova za 12 vozil samo za promet | obcestje | — | pripravljen |
| 110 | #1317 | Promet Južne Amerike: vozila samo za promet (zbirna) | obcestje | — | pripravljen |
| 111 | #1318 | Gneča: zatikanje v dirki z več avti | obcestje | — | pripravljen |
| 112 | #1319 | Gneča: risanje tekmecev v manj klicih, popravki brez vidne spremembe | obcestje | — | pripravljen |
| 113 | #1343 | Dež in sneg: popis 2. 12. in privzeta zima na severu | grafika | — | pripravljen |
| 114 | #1344 | Dež in sneg na vseh progah: popis, Ngorongoro moker | grafika | — | pripravljen |
| 115 | #1370 | Raziskava: ekstremno vreme po državah (Dež in sneg, V3) | grafika | — | pripravljen |
| 116 | #1376 | Dež in sneg V3 »tropi«: proga brez zime v meniju (noWinter) in mesto z | grafika | — | pripravljen |
| 117 | #1390 | Perf: meje na vseh progah (batangas, harju, pembrey) | grafika | — | pripravljen |
| 118 | #1391 | Trki M1: jedro trkov (cv 6, vrstica Trki, barKind, odpadli deli) | grafika | — | pripravljen |
| 119 | #1395 | Promet: več vrst vozil (O-3-15, partyslo) | obcestje | — | pripravljen |
| 120 | #1396 | Promet po pravilih (O-3-15, partyslo) | obcestje | — | pripravljen |
| 121 | #1397 | Telefon: samodejna kakovost in sence (O-3-15, partyslo) | grafika | — | pripravljen |
| 122 | #1398 | Telefon: manj klicev risanja in oglišč (O-3-15, partyslo) | grafika | — | pripravljen |
| 123 | #1399 | Lombok za telefon: manj klicev risanja (spoji šele za #1100) | grafika | #1100 | pripravljen |
| 124 | #1400 | Perf: manj JS na sličico (matrike, risanje) | grafika | — | pripravljen |
| 125 | #1401 | Katu-Jaryk: gostota macesnov po virih (realizem, O-3-3) | grafika | — | pripravljen |
| 126 | #1322 | Zbirka: promet 30. 11. | igra/meni | — | pripravljen |
| 127 | #1402 | Promet po regijah: skupna osnova in nalaganje po regiji | obcestje | #1322 | pripravljen |
| 128 | #1403 | Promet Severna Amerika: vozila samo za promet | obcestje | #1402 | pripravljen |
| 129 | #1404 | Promet Srednja Amerika in Karibi: vozila samo za promet | obcestje | #1402 | pripravljen |
| 130 | #1405 | Promet Zahodna Evropa: vozila samo za promet | obcestje | #1402 | pripravljen |
| 131 | #1406 | Promet Južna Evropa: vozila samo za promet | obcestje | #1402 | pripravljen |
| 132 | #1407 | Promet Severna Evropa: vozila samo za promet | obcestje | #1402 | pripravljen |
| 133 | #1408 | Promet Srednja in Vzhodna Evropa: vozila samo za promet | obcestje | #1402 | pripravljen |
| 134 | #1409 | Promet Baltik, Rusija, Kavkaz in Srednja Azija: vozila samo za promet | obcestje | #1402 | pripravljen |
| 135 | #1410 | Promet Bližnji vzhod in Severna Afrika: vozila samo za promet | obcestje | #1402 | pripravljen |
| 136 | #1411 | Promet Podsaharska Afrika: vozila samo za promet | obcestje | #1402 | pripravljen |
| 137 | #1412 | Promet Vzhodna Azija: vozila samo za promet | obcestje | #1402 | pripravljen |
| 138 | #1413 | Promet Južna in Jugovzhodna Azija: vozila samo za promet | obcestje | #1402 | pripravljen |
| 139 | #1414 | Promet Oceanija: vozila samo za promet | obcestje | #1402 | pripravljen |
| 140 | #1415 | Telefon: zvok brez odvečnih glasov | grafika | — | pripravljen |
| 141 | #1416 | Telefon: HUD in minizemljevid brez odvečnega pisanja | grafika | — | pripravljen |
| 142 | #1417 | Telefon: delci po kakovosti | grafika | — | pripravljen |
| 143 | #1418 | Telefon: videi v meniju šele, ko so vidni | grafika | — | pripravljen |
| 144 | #1419 | Promet: vozila v manj klicih risanja (O-3-14) | obcestje | #1322 | pripravljen |
| 145 | #1422 | Telefon: start dirke brez zamrznitve (O-3-14) | grafika | — | pripravljen |
| 146 | #1423 | Telefon: teren daleč z manj oglišči (O-3-14) | grafika | — | pripravljen |
| 147 | #1427 | Telefon: enakomerne sličice (O-3-16, partyslo) | grafika | — | pripravljen |
| 148 | #1428 | Optimizacija: Sa Calobra, Španija – manj klicev risanja (O-3-16, party | grafika | — | pripravljen |
| 149 | #1429 | Optimizacija: Kanaba, Uganda – manj klicev risanja (O-3-16, partyslo) | grafika | — | pripravljen |
| 150 | #1430 | Kanaba: višine po Copernicus DEM (O-2-12) | grafika | — | pripravljen · tudi v zbirki #1534 |
| 151 | #1431 | Optimizacija: Lusail, Katar – manj klicev risanja (O-3-16, partyslo) | grafika | — | pripravljen |
| 152 | #1433 | Optimizacija: Kildare, Irska – manj klicev risanja (O-3-16, partyslo) | grafika | — | pripravljen |
| 153 | #1434 | Optimizacija: Ella, Šrilanka – manj klicev risanja (O-3-16, partyslo) | grafika | — | pripravljen |
| 154 | #1435 | Optimizacija: Katu-Jaryk, Rusija – manj klicev risanja (O-3-16, partys | grafika | — | pripravljen |
| 155 | #1436 | Pikes Peak, ZDA: višinski profil po Copernicus DEM (realizem 5, O-3-15 | grafika | — | pripravljen · tudi v zbirki #1534 |
| 156 | #1437 | Optimizacija: Zandvoort – manj klicev risanja in oglišč (O-3-16) | grafika | — | pripravljen |
| 157 | #1438 | Optimizacija: Biķernieki, Latvija – manj oglišč na telefonu (O-3-16, c | grafika | — | pripravljen · tudi v zbirki #1534 |
| 158 | #1439 | Optimizacija Sakhir: manj klicev risanja in oglišč (O-3-16) | grafika | — | pripravljen |
| 159 | #1441 | Hiva, Uzbekistan: stavbe po OSM (obrisi, višine), instancirano (realiz | grafika | — | pripravljen · tudi v zbirki #1534 |
| 160 | #1443 | Optimizacija Sosnová: manj klicev risanja in oglišč (O-3-16) | grafika | — | pripravljen |
| 161 | #1444 | Optimizacija: delež klicev in oglišč po gradnikih (O-3-16) | grafika | — | pripravljen |
| 162 | #1446 | Gneča: manj smeti na sličico v aiDrive in updateCars (O-2-21) | obcestje | — | pripravljen |
| 163 | #1448 | Optimizacija: Pembrey, Wales – manj klicev risanja in oglišč (O-3-16,  | grafika | — | pripravljen |
| 164 | #1449 | Optimizacija: Rio do Rastro, Brazilija – manj klicev risanja in oglišč | grafika | — | pripravljen |
| 165 | #1450 | Optimizacija: Chapman's Peak, Južna Afrika – manj klicev risanja in og | grafika | — | pripravljen |
| 166 | #1451 | Optimizacija: skupni gradnik world-gore.js (partyslo) | grafika | — | pripravljen |
| 167 | #1452 | Optimizacija: skupni gradnik world-prelaz.js (partyslo) | grafika | — | pripravljen |
| 168 | #1453 | Optimizacija: skupni gradnik world-rbring.js (partyslo) | grafika | — | pripravljen |
| 169 | #1454 | Optimizacija Bâlea, Romunija (partyslo) | grafika | — | pripravljen |
| 170 | #1455 | Optimizacija Trebević, Bosna in Hercegovina (partyslo) | grafika | — | pripravljen |
| 171 | #1456 | Optimizacija Izoard, Francija (partyslo) | grafika | — | pripravljen |
| 172 | #1457 | Optimizacija Furka, Švica (partyslo) | grafika | — | pripravljen |
| 173 | #1458 | Optimizacija Gudauri, Gruzija (partyslo) | grafika | — | pripravljen |
| 174 | #1459 | Optimizacija Porto Moniz, Portugalska (partyslo) | grafika | — | pripravljen |
| 175 | #1461 | Optimizacija Seul, Južna Koreja (partyslo) | grafika | — | pripravljen |
| 176 | #1462 | Optimizacija Luanda, Angola (partyslo) | grafika | — | pripravljen |
| 177 | #1463 | Optimizacija Portobelo, Panama (partyslo) | grafika | — | pripravljen |
| 178 | #1464 | Optimizacija El Jem, Tunizija (partyslo) | grafika | — | pripravljen |
| 179 | #1465 | Optimizacija Mombasa, Kenija (partyslo) | grafika | — | pripravljen |
| 180 | #1466 | Optimizacija Harju, Finska (partyslo) | grafika | — | pripravljen |
| 181 | #1467 | Optimizacija Medvode, Slovenija (partyslo) | grafika | — | pripravljen |
| 182 | #1468 | Optimizacija Tianmen, Kitajska (partyslo) | grafika | — | pripravljen |
| 183 | #1469 | Optimizacija London, Anglija (partyslo) | grafika | — | pripravljen |
| 184 | #1470 | Optimizacija Killar, Indija (partyslo) | grafika | — | pripravljen |
| 185 | #1471 | Optimizacija: Montréal, Kanada – manj klicev risanja in oglišč (O-3-16 | grafika | — | pripravljen |
| 186 | #1472 | Optimizacija: Santo Antão, Zelenortski otoki – manj klicev risanja in  | grafika | — | pripravljen |
| 187 | #1473 | Optimizacija: Nürburg, Nemčija – manj klicev risanja in oglišč (O-3-16 | grafika | — | pripravljen |
| 188 | #1474 | Optimizacija: Ngorongoro, Tanzanija – manj klicev risanja in oglišč (O | grafika | — | pripravljen |
| 189 | #1475 | Optimizacija: Isalo, Madagaskar – manj klicev risanja in oglišč (O-3-1 | grafika | — | pripravljen |
| 190 | #1476 | Optimizacija Cusco, Peru (partyslo) | grafika | — | pripravljen |
| 191 | #1477 | Optimizacija Pikes Peak, ZDA (partyslo) | grafika | — | pripravljen |
| 192 | #1478 | Optimizacija Hakone, Japonska (partyslo) | grafika | — | pripravljen |
| 193 | #1479 | Optimizacija Spa, Belgija (partyslo) | grafika | — | pripravljen |
| 194 | #1480 | Optimizacija Livorno, Italija (partyslo) | grafika | — | pripravljen |
| 195 | #1481 | Optimizacija Chamarel, Mavricij (partyslo) | grafika | — | pripravljen |
| 196 | #1483 | Optimizacija Los Caracoles, Čile (partyslo) | grafika | — | pripravljen |
| 197 | #1484 | Optimizacija Medeu, Kazahstan (partyslo) | grafika | — | pripravljen |
| 198 | #1485 | Optimizacija Llogara, Albanija (partyslo) | grafika | — | pripravljen |
| 199 | #1486 | Optimizacija Hiva, Uzbekistan (partyslo) | grafika | — | pripravljen |
| 200 | #1489 | Realizem: Tuzla, Turčija – preverjeni višine, širina in stavbe (5–7) | grafika | #1099 | pripravljen · tudi v zbirki #1534 |
| 201 | #1490 | Realizem: Vaoala, Samoa – stavbe po OSM | grafika | #1237 | pripravljen |
| 202 | #1491 | Realizem: Envalira, Andora – stavbe po OSM | grafika | — | pripravljen · tudi v zbirki #1534 |
| 203 | #1492 | Realizem: Savusavu, Fidži – stavbe po OSM | grafika | #1256 | pripravljen |
| 204 | #1493 | Realizem: Lombok, Indonezija – stavbe po OSM | grafika | #1100 | pripravljen |
| 205 | #1494 | Realizem: Koror, Palau – višinski profil | grafika | #1260 | pripravljen · tudi v zbirki #1534 |
| 206 | #1495 | Realizem: Ghoufi, Alžirija – višinski profil po Copernicus DEM | grafika | — | pripravljen · tudi v zbirki #1534 |
| 207 | #1276 | Nov avto KONDOR GT (super, FR, V12 spredaj) | garaža | — | pripravljen |
| 208 | #1500 | Vprašanje: barve KONDOR GT, JAZBEC R, VOLK RS | grafika | #1276 | pripravljen |
| 209 | #1506 | Kotor: rezanje po vidnem polju (#1330, perf) | grafika | — | pripravljen |
| 210 | #1509 | Grafika: mokra cesta v dežju, tri možnosti videza (O-3-15) | grafika | — | pripravljen |
| 211 | #1510 | Grafika A: sence na računalniku, 3 možnosti (čaka »ok«) | grafika | — | pripravljen |
| 212 | #1511 | Bathurst: tla pod evkalipti po virih (možnosti A, B, C) | grafika | — | pripravljen |
| 213 | #1535 | Obcestje skupine B, 1. del: Ghoufi, Izoard, Kågeröd, Kildare brez poda | obcestje | — | pripravljen |
| 214 | #1538 | Obcestje: pregled vseh prog in podatkov v OSM | obcestje | — | pripravljen |
| 215 | #1508 | Garaža: osnova za podrobne modele in poškodbe iz dirke | garaža | — | pripravljen |
| 216 | #1512 | Garaža: podrobni modeli, skupina mali (P53) | garaža | — | pripravljen (ok uporabnika) |
| 217 | #480 | Avti na raven KOLIBRIJA: mesta za dele na 21 avtih in 30 avtov KOLIBRI | garaža | — | pripravljen |
| 218 | #1077 | 30 avtov na raven KOLIBRIJA (po #480) | garaža | #480 | pripravljen |
| 219 | #1514 | Garaža: podrobni modeli, skupina dirkalni | garaža | #1508 | pripravljen (ok uporabnika) |
| 220 | #1530 | Garaža: podrobni modeli še za 10 avtov (P114) | garaža | #1508 | pripravljen (ok uporabnika) |
| 221 | #1518 | Garaža: podrobni modeli super 2 (gad, jastreb, jezek, vidra) | garaža | #1508 | pripravljen |
| 222 | #1519 | Garaža: podrobni modeli, posebni 2 (P95) | garaža | #1508 | pripravljen |
| 223 | #1520 | Garaža: test pogodbe podrobnih modelov (P80) | garaža | #1508 | pripravljen |
| 224 | #1523 | Garaža: podrobni modeli, super skupina | garaža | #1508 | pripravljen |
| 225 | #1524 | Garaža: podrobni modeli, posebni in tovornjaki (P87) | garaža | #1508 | pripravljen |
| 226 | #1501 | Nov avto MROŽ E: električni pickup 4x4 | garaža | — | pripravljen (ok uporabnika) |
| 227 | #1525 | Garaža: podrobna modela MROŽ in SOVA | garaža | #1501, #1508 | pripravljen |
| 228 | #955 | Cisterna: def.vehicle (Tapini s TITAN CISTERNO) — nadomesti kodo iz #7 | garaža | — | pripravljen |
| 229 | #1084 | Garaža: animacije 2 (po 8 ploščah, #546) | garaža | — | pripravljen |
| 230 | #1101 | Garaža: auspuh na Kolibriju viden po montaži | garaža | — | pripravljen |
| 231 | #1173 | Tovornjaki: VRTINEC, BIVOL, ŽERJAV in FENIKS v igri, čaka odklop priko | garaža | — | pripravljen |
| 232 | #1278 | Nov avto: JAZBEC R (športni, zadnji pogon) | garaža | — | pripravljen |
| 233 | #1290 | Promet: osnova (komplet v promet) | garaža | — | pripravljen |
| 234 | #1293 | Nov avto VOLK RS (športna limuzina AWD) | garaža | — | pripravljen |
| 235 | #1302 | Tri nove formule: HUDOURNIK 26, KRAGULJ 18, SRŠEN 3 | garaža | — | pripravljen |
| 236 | #1502 | Nov avto SOVA 55: dirkalna barchetta iz 50-ih (#1162) | garaža | — | pripravljen |
| 237 | #1515 | Garaža: podrobni modeli, skupina reli in teren (P86) | garaža | — | pripravljen |
| 238 | #1516 | Garaža: podrobni modeli, skupina športni (P84) | garaža | — | pripravljen |
| 239 | #1083 | Šibki testi (pregled 23. 11., 4–7): preverjanja ne preidejo brez dokaz | CI/orodja | — | pripravljen |
| 240 | #1089 | Orodje za prekrivanje: odprti PR z isto progo ali datoteko | CI/orodja | — | pripravljen |
| 241 | #1170 | Testi: menijski test razdeljen na tri dele, vsak pod 900 s | CI/orodja | — | pripravljen |
| 242 | #1275 | Testi preskočijo zamrznjene proge, igra kot na main (O-28-56, C) | CI/orodja | — | pripravljen |
| 243 | #1347 | Test: napredek igralca preživi posodobitev igre (O-1-31) | CI/orodja | — | pripravljen |
| 244 | #1350 | Test upravljanja na dotik: telefon in tablica (O-1-31, 9) | CI/orodja | — | pripravljen |
| 245 | #1363 | Test za Spa, Belgija (cela dirka, značilnosti proge) | CI/orodja | — | pripravljen |
| 246 | #1365 | Tapini: test proge in nastavitve cisterne iz #951 | CI/orodja | — | pripravljen |
| 247 | #1366 | Test proge Štajerska, Avstrija (rbring) | CI/orodja | — | pripravljen |
| 248 | #1367 | Test proge Nürburg (tests/nring.test.js) | CI/orodja | — | pripravljen |
| 249 | #1384 | Test telefona: profil Google Play, Jezero in Toskana (O-2-14, 7) | CI/orodja | — | pripravljen |
| 250 | #1386 | Pravni CI: imena oseb v diffu PR (zgoščeni n-grami) | CI/orodja | — | pripravljen |
| 251 | #1387 | Test: slike menija in jeziki za vsako progo (O-2-22) | CI/orodja | — | pripravljen |
| 252 | #1496 | Test proge Harju | CI/orodja | — | pripravljen |
| 253 | #1497 | Test proge Pikes Peak (makadam), pikesg | CI/orodja | — | pripravljen |
| 254 | #1499 | Graf cilja 1.0: dnevni napredek prog in avtov | CI/orodja | — | pripravljen |
| 255 | #1507 | test:related: testi čez vse proge samo na progah spremembe (PROGE) | CI/orodja | — | pripravljen |
| 256 | #1527 | Brez povezave: zastave držav v predpomnilniku (P115) | CI/orodja | — | pripravljen |
| 257 | #605 | Hitrejši tekmeci: super težka v dirki svoja raven, težka hitrejša | igra/meni | — | pripravljen |
| 258 | #663 | Najboljše vožnje: 10 najboljših kronometrov na progo in vreme, deljenj | igra/meni | — | pripravljen |
| 259 | #666 | Neskončna vožnja: 3 ceste s prometom, ura, več trkov, mehanske poškodb | igra/meni | — | pripravljen |
| 260 | #672 | Svetovna lestvica, seja 1: ponovljivost (zapis vnosa, ponovitev v Node | igra/meni | — | pripravljen |
| 261 | #673 | Prvi zagon z novim menijem: preizkus in stikalo jezika | igra/meni | — | pripravljen |
| 262 | #679 | Samodejno zaviranje pred ovinki za začetnike | igra/meni | — | pripravljen |
| 263 | #685 | 4 novi tovornjaki (TITAN AVTOVOZ, KRILO VETRNICE, LASTOVKA, HRAST) + G | igra/meni | — | pripravljen |
| 264 | #688 | Svetovna lestvica, seji 2 in 3: strežnik (Worker, D1, R2), test strežn | igra/meni | — | pripravljen |
| 265 | #954 | Meni: graf višine na skupnem merilu, brez dolžine (osnutek) | igra/meni | — | pripravljen |
| 266 | #1067 | Kratko prvenstvo: 5 pravih prog zapored s točkami (osnutek) | igra/meni | — | pripravljen |
| 267 | #1068 | Profil igralca: dosežki, statistika, izvoz, varnostne kopije | igra/meni | — | pripravljen |
| 268 | #1082 | Police chase, stran Police: lov kot beg pred policijo z obrnjeno vlogo | igra/meni | — | pripravljen |
| 269 | #1169 | Meni, kamera 1: proga cela od začetka, šahovska zastava 1,5× (b+c) | igra/meni | — | pripravljen |
| 270 | #1193 | Pregled 70 prog (O-28-3): orodje in popis, kaj manjka progam | igra/meni | — | pripravljen |
| 271 | #1273 | Pravno: Caracoles brez imena lokala (Hotel Portillo) | igra/meni | — | pripravljen |
| 272 | #1316 | Reli avti za makadam: DIHUR 90, SKOBEC 98, SVIZEC 02 | igra/meni | — | pripravljen |
| 273 | #1325 | Android: paket za Google Play (Capacitor, ocena po I19) | igra/meni | — | pripravljen |
| 274 | #1330 | Pregled vožnje, skupina 1 | igra/meni | #1506 | pripravljen |
| 275 | #1337 | Seoul: zgladi skok črte na križišču s Sowol-ro (popravek vožnje) | igra/meni | — | pripravljen |
| 276 | #1339 | Popravek vožnje: Mombasa, Kenija – zaobljena križišča | igra/meni | — | pripravljen |
| 277 | #1342 | Popravek vožnje: sovoznik prvi klic med lučmi (Tapini, skupina 7) | igra/meni | — | pripravljen |
| 278 | #1348 | Nestabilni testi 2. 12.: radio.test bere okno za gorivo v zapisu | igra/meni | — | pripravljen |
| 279 | #1349 | Zimske medalje: 15 cest z zimo (O-1-33/7) | igra/meni | — | pripravljen |
| 280 | #1368 | Pravno: rbring brez imen resničnih oseb | igra/meni | — | pripravljen |
| 281 | #1374 | Pravno: Harju brez vira z imenom prireditve in imen šol; Zasluge brez  | igra/meni | — | pripravljen |
| 282 | #1375 | Pravno: fizika brez imena komercialne igre (arkadna fizika) | igra/meni | — | pripravljen |
| 283 | #1377 | Pravno: Montréal brez imena prireditve (prenos iz #1265) | igra/meni | — | pripravljen |
| 284 | #1327 | Pravila 1.–2. 12. | dokumenti | — | pripravljen |
| 285 | #1388 | Predaja: predloga 5 vrstic in --kratko (O-2-22) | igra/meni | #1327 | pripravljen |
| 286 | #1394 | AI v dežju (paket): aiPace nring + brez plina pri polnem volanu (#1338 | igra/meni | — | pripravljen |
| 287 | #1113 | Raziskava: grafika in proge bližje resničnim (partyslo) | dokumenti | — | pripravljen |
| 288 | #1185 | docs: vrsta pospravljena, 13 starih PR na stran Odločitve (27. 11.) | dokumenti | — | pripravljen |
| 289 | #1331 | Pregled vožnje, skupina 2 | dokumenti | — | pripravljen |
| 290 | #1332 | Pregled vožnje, skupina 3 | dokumenti | — | pripravljen |
| 291 | #1333 | Pregled vožnje, skupina 5 | dokumenti | — | pripravljen |
| 292 | #1334 | Pregled vožnje, skupina 4 | dokumenti | — | pripravljen |
| 293 | #1335 | Pregled vožnje, skupina 7 | dokumenti | — | pripravljen |
| 294 | #1336 | Pregled vožnje, skupina 6 | dokumenti | — | pripravljen |
| 295 | #1340 | Zasluge: viri z licenco za vse proge (O-1-31) | dokumenti | — | pripravljen |
| 296 | #1357 | Ella: opis izletne cone (po #1193) | dokumenti | #1193 | pripravljen |
| 297 | #1358 | Isalo: opis izletne cone (manjkajoče po #1193) | dokumenti | — | pripravljen |
| 298 | #1359 | Kanaba: opis izletne cone (0 %, po #1193) | dokumenti | — | pripravljen |
| 299 | #1360 | Livorno: opis izletne cone (0 % v igri, OSM 13 %; po #1193) | dokumenti | — | pripravljen |
| 300 | #1361 | Pikes Peak (asfalt): opis izletne cone (manjkajoče po #1193) | dokumenti | — | pripravljen |
| 301 | #1362 | Portobelo: opis izletne cone (po #1193) | dokumenti | — | pripravljen |
| 302 | #1364 | Katu-Jaryk: opis izletne cone (0 %, po pregledu #1193) | dokumenti | — | pripravljen |
| 303 | #1380 | Predloga za seje (O-2-14-4) | dokumenti | #1327 | pripravljen |
| 304 | #1498 | Pregled: zakaj Trki M1 in #1061 stojita (trki-zastoj) | dokumenti | — | pripravljen |
| 305 | #1542 | Dokumenti: vrstni red združevanja odprtih PR (4. 12.) | dokumenti | — | pripravljen |
| 306 | #1543 | Dokumenti: pregled cilja 70 prog (4. 12.) | dokumenti | — | pripravljen |
| 307 | #840 | Grafika: hiše brez visokih temeljev na pravih progah | grafika | — | čaka odločitev uporabnika |
| 308 | #1420 | Telefon: drevesa in stavbe daleč poenostavljeni (O-3-14) | grafika | — | čaka odločitev uporabnika |
| 309 | #1534 | Zbirka: realizem croatiadata (Envalira, Ghoufi, Pikes, Hiva, El Jem, K | grafika | — | čaka odločitev: zbirka: ne brez odločitve |
| 310 | #1513 | Garaža: prizorišče – luč, plošča z odsevom, ozadje (možnosti a/b/c, P8 | garaža | #1508 | čaka odločitev: čaka PR po možnosti a |
| 311 | #1048 | Kronometer na vseh progah | igra/meni | — | čaka odločitev: P130: čaka »kronometer-hotlap« |
| 312 | #1191 | Hot lap: kratek način za najboljši krog brez tekmecev (osnutek) | igra/meni | #1048 | čaka odločitev: P130: čaka »kronometer-hotlap« |
| 313 | #1238 | Dodelava proge: Canaries, Sveta Lucija | proge | — | rdeč CI |
| 314 | #1246 | Dodelava proge: Pikes Peak (makadam), ZDA | proge | — | rdeč CI |
| 315 | #1254 | Dodelava proge: Porto Moniz, Portugalska | proge | — | rdeč CI |
| 316 | #1255 | Dodelava proge: Hakone, Japonska | proge | — | rdeč CI |
| 317 | #1121 | Grafika AAA G0: sonce iz kraja in časa (H3), višinska meglica (H4) | grafika | #1116 | spor z main |
| 318 | #608 | Trki: bolj realistični trki, nova različica | grafika | — | rdeč CI |
| 319 | #1010 | Hauba, prtljažnik in vrata: celi deli, ki se odprejo v celoti (vsi avt | grafika | #608 | spor z main |
| 320 | #1052 | Realizem S5: hiše na terenu brez sivega podstavka; Chapman's Peak in R | grafika | #713 | spor z main |
| 321 | #1124 | Grafika AAA SR4a: pečeno senčenje terena (Spa) | grafika | #1121 | spor z main |
| 322 | #1345 | Nalaganje prog na telefonu: meritev in kasnejše nalaganje (O-1-31, toč | CI/orodja | — | rdeč CI |
| 323 | #1346 | Test: pomnilnik na telefonu po 10 dirkah (O-1-31, 5) | CI/orodja | — | rdeč CI |
| 324 | #743 | Svetovna lestvica, seji 4 in 5: igra (World, oddaja, krogi, Duh, Skrij | igra/meni | #688 | spor z main |
| 325 | #1378 | Pravila: CLAUDE.md skrajšan na 20 pravil (O-2-13-7) | igra/meni | #1327 | spor z main |
| 326 | #1389 | Jezik po progah: js/lang/<id>.js | igra/meni | — | rdeč CI |
| 327 | #1294 | Nova proga: Khubayb ar Rim, Savdova Arabija (proge-15 #4) | proge | — | v zbirki #1369: zapri po njeni združitvi |
| 328 | #1202 | Dodelava: Silkeborg, Danska — raziskava kraja in komentator | proge | — | v zbirki #1267: zapri po njeni združitvi |
| 329 | #1235 | Dodelava: Krásna Hôrka, Slovaška — okolica po virih | proge | — | v zbirki #1267: zapri po njeni združitvi |
| 330 | #1295 | Nova proga: Gako, Ruanda | proge | — | v zbirki #1369: zapri po njeni združitvi |
| 331 | #1296 | Nova proga: Gaub, Namibija (proge 15, #8) | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
| 332 | #1297 | Nova proga: Arifjan, Kuvajt | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
| 333 | #1298 | Nova proga: Moldo-Ašuu, Kirgizistan | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
| 334 | #1299 | Nova proga: Matebeng, Lesoto | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
| 335 | #1161 | [KANAL — ne združuj] partyslo | igra/meni | — | izključen (KANAL) |
| 336 | #1162 | [KANAL — ne združuj] biketraveler | igra/meni | — | izključen (KANAL) |
| 337 | #1163 | [KANAL — ne združuj] croatiadata | igra/meni | — | izključen (KANAL) |
| 338 | #1160 | [KANAL — ne združuj] jure.kopac26 | dokumenti | — | izključen (KANAL) |

## B. Čakajo (spor, rdeč CI, odločitev, izključeni)

| | PR | Naslov | Skupina | Odvisnosti | Stanje |
|---|---|---|---|---|---|
|  | #840 | Grafika: hiše brez visokih temeljev na pravih progah | grafika | — | čaka odločitev uporabnika |
|  | #1420 | Telefon: drevesa in stavbe daleč poenostavljeni (O-3-14) | grafika | — | čaka odločitev uporabnika |
|  | #1534 | Zbirka: realizem croatiadata (Envalira, Ghoufi, Pikes, Hiva, El Jem, K | grafika | — | čaka odločitev: zbirka: ne brez odločitve |
|  | #1513 | Garaža: prizorišče – luč, plošča z odsevom, ozadje (možnosti a/b/c, P8 | garaža | #1508 | čaka odločitev: čaka PR po možnosti a |
|  | #1048 | Kronometer na vseh progah | igra/meni | — | čaka odločitev: P130: čaka »kronometer-hotlap« |
|  | #1191 | Hot lap: kratek način za najboljši krog brez tekmecev (osnutek) | igra/meni | #1048 | čaka odločitev: P130: čaka »kronometer-hotlap« |
|  | #1238 | Dodelava proge: Canaries, Sveta Lucija | proge | — | rdeč CI |
|  | #1246 | Dodelava proge: Pikes Peak (makadam), ZDA | proge | — | rdeč CI |
|  | #1254 | Dodelava proge: Porto Moniz, Portugalska | proge | — | rdeč CI |
|  | #1255 | Dodelava proge: Hakone, Japonska | proge | — | rdeč CI |
|  | #1121 | Grafika AAA G0: sonce iz kraja in časa (H3), višinska meglica (H4) | grafika | #1116 | spor z main |
|  | #608 | Trki: bolj realistični trki, nova različica | grafika | — | rdeč CI |
|  | #1010 | Hauba, prtljažnik in vrata: celi deli, ki se odprejo v celoti (vsi avt | grafika | #608 | spor z main |
|  | #1052 | Realizem S5: hiše na terenu brez sivega podstavka; Chapman's Peak in R | grafika | #713 | spor z main |
|  | #1124 | Grafika AAA SR4a: pečeno senčenje terena (Spa) | grafika | #1121 | spor z main |
|  | #1345 | Nalaganje prog na telefonu: meritev in kasnejše nalaganje (O-1-31, toč | CI/orodja | — | rdeč CI |
|  | #1346 | Test: pomnilnik na telefonu po 10 dirkah (O-1-31, 5) | CI/orodja | — | rdeč CI |
|  | #743 | Svetovna lestvica, seji 4 in 5: igra (World, oddaja, krogi, Duh, Skrij | igra/meni | #688 | spor z main |
|  | #1378 | Pravila: CLAUDE.md skrajšan na 20 pravil (O-2-13-7) | igra/meni | #1327 | spor z main |
|  | #1389 | Jezik po progah: js/lang/<id>.js | igra/meni | — | rdeč CI |
|  | #1294 | Nova proga: Khubayb ar Rim, Savdova Arabija (proge-15 #4) | proge | — | v zbirki #1369: zapri po njeni združitvi |
|  | #1202 | Dodelava: Silkeborg, Danska — raziskava kraja in komentator | proge | — | v zbirki #1267: zapri po njeni združitvi |
|  | #1235 | Dodelava: Krásna Hôrka, Slovaška — okolica po virih | proge | — | v zbirki #1267: zapri po njeni združitvi |
|  | #1295 | Nova proga: Gako, Ruanda | proge | — | v zbirki #1369: zapri po njeni združitvi |
|  | #1296 | Nova proga: Gaub, Namibija (proge 15, #8) | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1297 | Nova proga: Arifjan, Kuvajt | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1298 | Nova proga: Moldo-Ašuu, Kirgizistan | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1299 | Nova proga: Matebeng, Lesoto | proge | #1369 | v zbirki #1369: zapri po njeni združitvi |
|  | #1161 | [KANAL — ne združuj] partyslo | igra/meni | — | izključen (KANAL) |
|  | #1162 | [KANAL — ne združuj] biketraveler | igra/meni | — | izključen (KANAL) |
|  | #1163 | [KANAL — ne združuj] croatiadata | igra/meni | — | izključen (KANAL) |
|  | #1160 | [KANAL — ne združuj] jure.kopac26 | dokumenti | — | izključen (KANAL) |
