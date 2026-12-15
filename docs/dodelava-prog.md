# Dodelava prog do ravni Pikes Peaka

Matejeve odločitve O-28-6, O-28-6 (dodatek) in O-28-9 (PR #1162): druge prave proge dobijo enako raven kot Pikes Peak, vsaka po svojem kraju in državi. Ta dokument samo analizira, kode igre ne spreminja. Stanje `main` 28. 11. 2026, upoštevane so samo prave proge (brez `test: true` in `pending: true`).

## Merilo (kaj ima Pikes Peak)

Merilo našteva, kaj mora proga imeti. Ne pove, kako to narediti: vsaka proga to doseže s tem, kar je značilno za njen kraj.

1. **Svet in teren po kraju**: lasten graditelj sveta (`js/world-pikes.js`, ~4600 vrstic), višinska mreža terena, daljno ozadje in voda (rezervoar). Ni le skupni graditelj s parametri.
2. **Obcestje**: varovalne ograje, robovi, jarki, odstavna mesta in označbe, kot jih ima ta cesta (`pikesProps` v `js/world.js`).
3. **Zanimivosti do 60 m**: 15 poimenovanih krajev v `names[]`, vsak z vrsticami komentatorja (`say`) in mestom na preletu (seznam PL v `js/render.js`).
4. **Rastje**: pravi pasovi rastja po višini, vključno z gozdno mejo v `render.js` in `sfx-okolje.js`. Pri Pikes Peaku je to še vrzel (`docs/realizem.md`, paket G).
5. **Gradnja ob cesti**: samo tisto, kar ob cesti res stoji.
6. **Svetloba in ura**: `look` z lastnim soncem, razdelitvijo neba in meglico. V `render.js` ima še mehke sence, prah in blesk na avtu.
7. **Vreme**: različica za dež, sneg pozimi, prag oblakov `cloudTh` in svoja inačica podlage (`pikesg`, makadam).
8. **Zvok**: svoj veter in odmev po višini (`atmoUpdate` v `js/sfx.js`), poseben primer v `sfx-okolje.js`.
9. **Komentator**: vrstice za uvod in štart (`comm`) ter vrstice ob zanimivostih.
10. **Dejstva**: `realKm`, `alt`, številke ovinkov (`turnNos`, 156), živali in predmeti (`zivali`).
11. **Meni in slike**: `assets/tracks/<id>.webp` in `<id>-rain.webp`. Vse proge jih že imajo.
12. **Opis in viri**: `docs/proge/<id>.md` in vir z licenco v `README.md`, »Zasluge«. Opis Pikes Peaka ima samo 10 vrstic; drugje naj bo opis bogatejši.

## Ocena vrzeli

Lestvica:

- **5** = skoraj vse manjka: majhen svet, brez komentatorja, zanimivosti brez vrstic.
- **4** = manjka večina točk merila.
- **3** = ima svoj svet, manjkajo pa komentator, zanimivosti ali teren.
- **2** = manjka ena ali dve točki.
- **1** = skoraj na ravni Pikes Peaka.

Kratice: »svet N« je število vrstic v lastnem `world-<theme>.js` in `-obcestje.js`. »Prelaz« je skupni graditelj `world-prelaz.js` oziroma `world-cesta.js`. Stolpec »odprti PR« navaja PR, ki spreminjajo to progo; »tla ob cesti« so skupine #1133–#1171.

Večji sveženj PR, ki ga stolpec ne navaja: #608 (Trki). Spreminja datoteke sveta mnogih prog.

| Proga | Vrzeli | Ocena | Odprti PR | Račun |
|---|---|---|---|---|
| Tapini, Papua Nova Gvineja (`tapini`) | Dodelava v #1208: deževni gozd, drevesne praproti, reka Loloipa v soteski, 4 kraji z vrsticami komentatorja (po podaljšavi 9. 12.), živali. Ostane skupni graditelj (`world-gore.js`, slog 23 vrstic); oštevilčenih ovinkov ni, v OSM ob cesti ni drugih zanimivosti. | 3 | #1208 | biketraveler |
| Quezaltepeque, Salvador (`quezaltepeque`) | Ognjenik na obzorju, komentator in zanimivosti z vrsticami, suha in deževna doba po Sentinel-2 (brez snega), `alt` ni smiseln (krožna). Dež po letnem času (normale 1991–2020). Realizem G iz #1582 (odtenek, izbira A), krošnje listavcev in grmov v suhi dobi in sence oblakov po dobah (`cloudTh` 0,1/0,2, oblačnost Sentinel-2) v #1634. Manjka samo golden `world.json` (samo `golden.yml`). | 2 | #1206, #1634 | jure.kopac26 |
| Silkeborg, Danska (`silkeborg`) | Svet 134 vrstic, brez obcestja in komentatorja, 11 zanimivosti brez vrstic. Manjkata jezera in bukov gozd okoli steze. | 5 | #1087, #1155 | biketraveler |
| Bathurst, Avstralija (`bathurst`) | Svet 125 vrstic za gorsko stezo; teren gore iz DEM. 16 zanimivosti z vrsticami in komentator (P935, 9. 12.). Daljni razgled nad mestom iz kamere za avtom ni viden (kamera gleda pod obzorje), zato ga ni. | 5 | #1140 | biketraveler |
| Bathurst, Avstralija (`bathurst`) | 9. 12.: teren (DEM), 10 zanimivosti z vrsticami, komentator na `main`; prelet pred startom odložen v 2.0 (UKAZ 18.12, #1723); nove zanimivosti #1700, obzorje `grafika/okolica-bathurst`. | 5 | #1723 | biketraveler |
| Koli, Finska (`koli`) | Lasten svet 17 vrstic, le 2 zanimivosti. Zima in jezero sta v skupnem; manjkata gozd tajge in razgled z vrha. | 4 | #1085, #1147 | croatiadata |
| Kanaba, Uganda (`kanaba`) | Na veji `dodelava/kanaba` narejeni kioski, razgledišče, terase, 7 poti in mokrišče OSM ob startu. OSM ob cesti izčrpan (8. 12.: brez jarkov, ležečih policajev, postajališč). `zivali` (9. 12.: opice, gvereze, babuni, panji). Zvok 9. 12.: prava širina in višina (veter na prelazu, brez škržatov), vas in zaselki brez zvonov (OSM nima cerkve ob cesti). Prelet (`fly`, 9. 12.). Ostajajo kamni in jarki zunaj vasi (skupni graditelj); daljna jezera s ceste niso vidna; `rainP` privzet (podnebni vir v seji ni dosegljiv). | 2 | | partyslo |
| Krásna Hôrka, Slovaška (`krasnahorka`) | Svet 236 vrstic, 15 zanimivosti z vrsticami, prelet. Grad na griču, vas (103 hiš), ograja, STOP, kažipot in počivališče so narejeni, travniki v tleh ob cesti (#1150); ostane `golden.yml` in širina ceste II/549. | 4 | #1150 | croatiadata |
| Sepang, Malezija (`sepang`) | Svet 161 vrstic, brez obcestja in komentatorja, 18 zanimivosti brez vrstic. Manjkajo tropsko rastje, nasadi okoli in tribune po obrisih. | 4 | #1133 | biketraveler |
| Krásna Hôrka, Slovaška (`krasnahorka`) | Svet 134 vrstic, 3 zanimivosti. Grad na griču kot glavna točka ni dodelan, manjkata vas in polja. | 4 | #1150 | biketraveler |
| Sepang, Malezija (`sepang`) | #1201: raziskava kraja, komentator (tudi `introOne`, vrstice ob 18 zanimivostih), velika tribuna po obrisu iz OSM; nasadi oljnih palm in tropsko rastje že v `js/world-sepang.js`. Ostane (grafika): prelet krožne proge, manjše tribune na nasipih, gostejši obod nasadov. | 4 | #1133 | biketraveler |
| Ghoufi, Alžirija (`ghoufi`) | Dodelava #1197 (8.–9. 12.): 5 zanimivosti (vse, kar OSM ima do 60 m), prelet, vklesana bivališča, gola skala, podnebje, komentator po kraju. Ostanejo živali (brez vira). | 4 → 2 | #1197 | croatiadata |
| Aguascalientes, Mehika (`aguascalientes`) | Dodelano 4. 12. (veja `dodelava/aguascalientes`): 11 zanimivosti z vrsticami, lasten komentator, `alt` 1859, sušno rastje, industrijski coni s halami (približek). Matej 6. 12. (stran Odločitve, A): potrdil 11 krajev, hale ostanejo. 7. 12.: `rainP` 0,15, lega za zvok ob cesti. 8. 12.: Izhod iz boksov (12. kraj, Matej potrdil 8. 12., A). 9. 12. (partyslo, UKAZ 23.40): `cloudTh` 0,16, odmev motorja od tribun, zima brez snega (`noSnow`). | 4 | #1060, #1139 | partyslo |
| Ujarrás, Kostarika (`ujarras`) | 8. 12.: lastni svet z razglediščem, daljni pogled (dolina, jezero Cachí, kavni nasadi ob jezeru), ruševine cerkve v bližnjem svetu, 3 zanimivosti ob cesti po OSM; 9. 12.: zvoki kraja (tropi, yigüirro, papige), rastje en pas brez gozdne meje, pozimi brez snega (tropi, `noSnow`). Merilo po virih izpolnjeno; odprto le vprašanje `ujarras-prehod-7-12` (risanje prehoda in pokopališča, ni nujno). | 3 | #1060, #1159, #1393, #1607 | partyslo |
| Nürburg, Nemčija (`nring`) | Svet 515 vrstic, brez komentatorja, 32 zanimivosti brez vrstic, opis 6 vrstic. V pasu ob progi je gozd, v igri trava; od 61 stavb ob progi jih je v igri 19 (`realizem.md`). | 4 | #1060, #1052, #763, #678 | biketraveler |
| Livorno, Italija (`livorno`) | Mestna proga brez `look` in DEM, brez komentatorja, 19 zanimivosti brez vrstic. Stavbe so škatle, manjkajo svetilke in borovci (`realizem.md`). | 4 | #1125, #1052, #1016, #763, #657 | biketraveler |
| Hiva, Uzbekistan (`hiva`) | Na `main` DEM (Copernicus), obcestje, 8 krajev z vrsticami, `look`, slike menija. V #1598: komentator (`def.comm`), redek dež (`rainP`), obzidje 10 m in minareta 56,6 in 29 m po virih, 15 krajev z vrsticami (+park, medresa, karavanseraj, stolpi, šola, vzhodno obzidje, igrišče po OSM). Ostane: prelet (`fly`) za krožne proge (vprašanje `hiva-prelet`); svoj veter brez vira. | 2 | #1598, #1323, #1534, #1537, #1079 | jure.kopac26, partyslo |
| Buriram, Tajska (`buriram`) | Dodelava na veji `dodelava/buriram` (#1630): svoj svet (`js/world-buriram.js`, 334 vrstic), riževa polja, ribnik, mokrišča, zidovi iz OSM, glavna tribuna, odprte tribune na razdaljah in globinah iz OSM, »Sezonska trava« (Zima = suha doba, trate rumene po Sentinel-2; vključen #1517), komentator (`comm`) in 14 zanimivosti z vrsticami. Preverjeno z OSM 8. 12.: vse stavbe do 60 m (5, pravokotne) in tribune so v svetu. Ostane: kartodrom in vas za lasnico (dlje od 60 m). | 2 | #1141 | croatiadata |
| Sakhir, Bahrajn (`sakhir`) | Svet 385 vrstic, brez komentatorja, 16 zanimivosti brez vrstic. Puščava in svetloba nočne dirke nista po kraju. | 4 | #1155; dodelava 2 (#1669): lastna raziskava po OSM, komentator na vseh 16 krajih + pozdrav; ostane grafika (tla, nočna svetloba) | biketraveler |
| Sakhir, Bahrajn (`sakhir`) | 9. 12.: svet 391 vrstic, teren, rastje (palme, grmi), komentator in 16 zanimivosti z vrsticami že na `main`; prelet pred startom ne gre v 1.0 (UKAZ 18.12, 2.0). Ostane svetloba nočne dirke. | 2 | #1725 | biketraveler |
| Batangas, Filipini (`batangas`) | 4. 12.: obzorje do 50 km (gore, griči, pas morja), drevesa po višini krošenj; komentator in 11 zanimivosti z vrsticami že na `main`. 6. 12.: svež OSM enak izvlečku, dodani zadnji stavbi šole; 11 zanimivosti, morje in imena gor (5. 12.) potrjeni 6. 12.; imena gor ostanejo (kartica batangas-gore-0612, B). Nasadov v vrstah OSM ne pozna, ostanejo, kot so. 7. 12.: `rainP` brez vira ostaja 0,35. 8. 12.: števec ovinkov `turnNos` (OVINEK n/13); prelet za krog in `cloudTh` čakata sejo grafike (veja `dodelava/batangas`). 9. 12.: zvoki okolja po podnebju kraja (13,8°, 100 m; prej privzeto 45°); cerkve do 600 m OSM nima; pregled (UKAZ 10.10): odprta sta samo prelet kroga in `cloudTh` (grafika) ter `rainP` (S3, vir nedosegljiv). 10. 12.: prelet pred startom ne gre v 1.0 (UKAZ 18.12, 2.0); odprta ostaneta `cloudTh` (privzet) in `rainP` (S3). | 1 | #1088, #1143, #1390 | partyslo |
| Kågeröd, Švedska (`kagerod`) | Svet 174 + obcestje 276 vrstic, brez komentatorja, 12 zanimivosti brez vrstic. Manjkajo gozd in polja Skanije. | 4 | #1087, #1060, #1152, #1147 | biketraveler |
| Pembrey, Wales (`pembrey`) | Svet 143 + obcestje 326 vrstic; 10 zanimivosti s po 3 vrsticami, svoj pozdrav za en krog (#1656). Obzorje v barvah rabe tal (sipine, borov gozd, slano barje; #1656, čaka odločitev). | 4 | #1132, #1146 | biketraveler |
| Termas de Río Hondo, Argentina (`riohondo`) | Svet 181 + obcestje 290 vrstic, brez komentatorja, 16 zanimivosti brez vrstic. Manjka jezero in grmičje ob stezi. | 4 | #1088, #1143, #1133 | biketraveler |
| Kågeröd, Švedska (`kagerod`) | Svet 174 + obcestje 137 vrstic; 12 zanimivosti z vrsticami; gozd, polja in stavbe po Skaniji (raziskava `docs/proge/kagerod-raziskava.md`, #1654); komentator v #1564. | 4 | #1087, #1060, #1152, #1147 | biketraveler |
| Pembrey, Wales (`pembrey`) | Svet 143 + obcestje 326 vrstic, brez komentatorja, 10 zanimivosti brez vrstic. Manjkajo sipine in gozd ob obali. | 4 | #1132, #1146 | biketraveler |
| Termas de Río Hondo, Argentina (`riohondo`) | Stanje 8. 12.: jezero, trnato grmičevje in 16 zanimivosti z vrsticami so že na `main`; komentator `intro`/`go` v #1267, `introOne` v #1578 (en blok `comm`). Po OSM do 60 m ni drugih stavb ali znamenitosti. | 1 (po #1267, #1578) | #1267, #1578, #1088 | biketraveler |
| Termas de Río Hondo, Argentina (`riohondo`) | Svet 181 + obcestje 290 vrstic, 16 zanimivosti z vrsticami, jezero in grmičje na `main`; komentator `comm` v #1578; 9. 12.: lega za zvoke okolja (škržati in črički Gran Chaca). | 4 | #1088, #1143, #1133 | biketraveler (v delu, dodelava/riohondo-2, 9. 12.) |
| Kildare, Irska (`kildare`) | Svet 223 + obcestje 252 vrstic, 9 zanimivosti z vrsticami, lasten uvod komentatorja za en krog (9. 12.). Žive meje po karti krošenj (8. 12.); barja po virih ni. | 4 | #1125, #1123, #1120, #1081, #1142 | biketraveler |
| Zandvoort, Nizozemska (`zandvoort`) | Dodelano 8. 12. (#1217): komentator, 15 zanimivosti z vrsticami (golf, stolp v sipinah), morje (galebi, veter, valovi), rastje in ograje. Ostane: prelet (pravilo kamer) in senčilniki (Fable). | 4 | #1138 | croatiadata |
| Sosnová, Češka (`sosnova`) | Svet 288 + obcestje 482 vrstic, brez komentatorja, 14 zanimivosti brez vrstic, brez `alt`. | 4 | #1081, #1013, #982, #1144 | biketraveler |
| Zandvoort, Nizozemska (`zandvoort`) | Svet 267 + obcestje 406 vrstic, brez komentatorja, 13 zanimivosti brez vrstic. Sipine in morje niso dodelani. | 4 | #1138 | biketraveler |
| Sosnová, Češka (`sosnova`) | Svet 288 + obcestje 482 vrstic. Komentator, vrstice ob zanimivostih, dež in zvok v #1569; `alt` samo za odprte ceste, številk ovinkov viri nimajo; železnica (OSM, ~82 m) se s kamere ne vidi, zato je ne dodajamo (Matej 9. 12.). | 2 | #1081, #1013, #982, #1144 | biketraveler (v delu, `dodelava/sosnova-2`) |
| Sosnová, Češka (`sosnova`) | Svet 288 + obcestje 482 vrstic. Komentator (`introOne`), vrstice ob 14 zanimivostih, `rainP` in podnebje zvokov v #1569; `alt` je samo za odprte ceste. Številk ovinkov (`turnNos`) viri nimajo. | 2 | #1569 | biketraveler |
| Lombok, Indonezija (`lombok`) | Dodelava #1640 (z #1493): obala in morje iz OSM, Rinjani in Agung v ozadju, komentator, 17 zanimivosti z vrsticami, griči iz OSM, tropi brez snega. Manjkata vir za `rainP` in `turnNos`. | 2 | #1640 (v njem #1493); #1552 | croatiadata |
| Tuzla, Turčija (`tuzla`) | Svet 299 vrstic, brez komentatorja, 16 zanimivosti brez vrstic. Manjkajo morje in mesto v ozadju. | 4 | #1099 | croatiadata |
| Isuna, Butan (`isuna`) | Kraj, obcestje, brv, prelet s petimi napisi in 15 imen po OSM (#1199); ostane pregled. Za grafiko pozneje: meglica doline, okna ponoči. | 3 | #1199 | biketraveler |
| Tuzla, Turčija (`tuzla`) | Lasten svet z obzorjem do 50 km, 16 zanimivosti s po tremi vrsticami; 8. 12. še dež po podnebju (`rainP`, videz v dežju), zvok okolja, komentator (en krog, vožnja na čas), `alt` (#1636). Brez preleta (krožna proga). | 2 | #1099, #1636 | croatiadata |
| Isuna, Butan (`isuna`) | Svet 67 + obcestje 540 vrstic, 4 zanimivosti. Manjkajo samostani, molilne zastavice in terase po kraju. | 3 | #1157 | croatiadata |
| Cusco, Peru (`cusco`) | Svet 146 + obcestje 592 vrstic, 3 zanimivosti. Manjkata zidovi iz inkovskih časov in dolina pod mestom. | 3 | #1016, #1152 | biketraveler |
| Biķernieki, Latvija (`bikernieki`) | Obcestje, poti gozdnega parka (#1657), borov gozd; 17 zanimivosti z vrsticami, komentator `comm` (introOne, introTT, goTT, #1657). | 3 | #1085, #1140 | biketraveler |
| Lusail, Katar (`lusail`) | Obcestje 614 vrstic, svet 230, brez komentatorja, 17 zanimivosti brez vrstic. Nočna svetloba ni po kraju. | 3 | #1013, #982, #1153 | biketraveler |
| Cusco, Peru (`cusco`) | Svet 146 + obcestje 592 vrstic, 3 zanimivosti. #1605: daljni pogled na kotlino in dolina pod cesto, 7 zanimivosti; terasasti zidovi trdnjave so v 3D modelu (trdnjava je 113 m od ceste). | 3 | #1016, #1152, #1605 | biketraveler |
| Biķernieki, Latvija (`bikernieki`) | Obcestje 764 vrstic, svet 166, brez komentatorja, 17 zanimivosti brez vrstic. Manjka borov gozd okoli steze. | 3 | #1085, #1140 | biketraveler |
| Lusail, Katar (`lusail`) | Obcestje 614 vrstic, svet 230; 17 zanimivosti z vrsticami, komentator za en krog v #1574. Nočni drogovi čakajo natančnejši vir (d8-lusail-drogovi, #1653). | 2 | #1574, #1624, #1653 | biketraveler |
| Spa, Belgija (`spa`) | Svet 763 vrstic, brez komentatorja, 14 zanimivosti brez vrstic, opis 8 vrstic. Stavbe so škatle, manjka gozd ob progi (`realizem.md`). | 3 | #1132, #1130, #1128, #1124, #1121, #1052, #668 | biketraveler |
| Štajerska, Avstrija (`rbring`) | Velik svet (1529). #1655: raziskava kraja, komentator, 7 zanimivosti z vrsticami, kraj ob progi. Tribune in boksi premaknjeni na obrise iz OSM (»ok« 9. 12., slike v `rbring-raziskava.md`). | 3 | #1052, #763, #1151 | biketraveler |
| Montréal, Kanada (`montreal`) | Svet 910 vrstic, daljni DEM (Copernicus), 22 zanimivosti, 8 z vrsticami. Igralnica po obrisu iz OSM z rebri (#1664). | 3 | #1052, #763 | partyslo |
| Katu-Jaryk, Rusija (`katu`) | Komentator na vseh 12 krajih (dve pečini iz OSM); na stepi in skalah ob robu planote cedre namesto macesnov (Plantarium), število dreves enako. **V delu (biketraveler, 9. 12., #1670).** | 3 | #763 | biketraveler |
| El Jem, Tunizija (`eljem`) | Svet 413 + obcestje 658 vrstic, brez DEM in rastja. Amfiteater je glavna točka, mesto okoli je skopo. | 3 | #1158 | biketraveler |
| Isalo, Madagaskar (`isalo`) | Dodelano (PR #1602): savana, požgane lise, zebuji, stolpi, *Pachypodium*, peščenjaški grebeni v daljavi, 15 imen s `say` (8. 12.: kolovoz po OSM, zadnji zavoji po črti OSM, griči na zahodu po DEM), prelet `fly`, `cloudTh` 0,15 za suho dobo; 9. 12.: zvok zebujev (mukanje brez zvoncev), podnebje zvoka po pravi višini. Menijske slike preverjene 8. 12.: dodelava v diorami ni vidna, novi izris je na `main` in veji enako bled, zato ostaneta obstoječi. | 3 | — | partyslo (8. 12., O-8-7) |
| Luanda, Angola (`luanda`) | Lasten svet (Copernicus DEM, obala OSM, trdnjava, topova, brez zidu O-5-3, barva vode po Sentinel-2) v #1196. Ostane zvok kraja. | 2 | #1196 | biketraveler |
| Mombasa, Kenija (`mombasa`) | DEM in daljna okolica otoka sta; v #1617 ulična fronta starega dela (d 280–1110) in svetilnik Ras Serani (s kamere komaj viden). | 3 | #1617, #1174, #1145 | biketraveler |
| Portobelo, Panama (`portobelo`) | Svet z DEM, rastjem, trdnjavo, carinarnico, cerkvijo; brez snega, dež 0,5, tropski zvok, nosati in kajmani (8. 12.). Tropski zvok samo za Portobelo (9. 12.); mangrove 144 m+ od ceste (ne rišemo), mostova z ograjo; pomol iz OSM (9. 12.). | 2 | #1633 | croatiadata |
| Seul, Južna Koreja (`seoul`) | Svet 557 vrstic. Gore za mestom narejene 9. 12. (obzorje 3–30 km iz DEM), 13 krajev na HUD-u (`dodelava/seoul-merilo`); manjka še reka v bližini. | 3 | #1148 | biketraveler |
| Bâlea, Romunija (`balea`) | Skupni prelaz in `world-balea.js` (koče, žičnica, jezero po OSM), 15 zanimivosti z vrsticami, prelet, živali (gams, rjavi medved, ovce), svoj zvok (veter po višini, ovce, odmev krnice) in `cloudTh` 0,17 (#1562). Potok Bâlea (OSM `waterway=stream`, trak ~2,2 m s peno na strmih delih) zdaj viden in slišen kot potok. Nič ne manjka. | 1 | #1562, #763 | partyslo |
| Canaries, Sveta Lucija (`canaries`) | Lasten svet (`world-canaries.js`): deževni gozd, vas ob zalivu, palme, morje, zvok (#1238); `dodelava/canaries-2` (#1646): 9 imen po OSM (Anse La Verdue na 2,73 km po odločitvi A 6. 12., razgledišče, Nad zalivom), svetla barva avtov, prelet proge (`def.fly`, 9. 12.). | 3 | #1018, #1141, #1238, #1646 | biketraveler, jure.kopac26 |
| Vaoala, Samoa (`vaoala`) | V #1237: lastno obcestje (`js/world-vaoala.js`), 7 zanimivosti, deževni gozd v dveh pasovih, obala pod cesto po OSM (greben, plitvine, mangrove), napisi na preletu (`fly`). Čaka združitev. | 3 | #1237 | biketraveler |
| Mã Pí Lèng, Vietnam (`mapileng`) | Na veji `dodelava/mapileng` (#1236) zaprto: lasten svet `world-mapileng.js`, kanjon Nho Quế, terase, 8 krajev s stavki, prelet (`def.fly`), zapornica (`def.gates`). Manjkajo senčila in svetloba (grafika). Krajev je 8, ne 15: OSM do 60 m od proge drugih krajev nima (9. 12.; jama Pai Lung ~350 m, razgledišče 14304229305 ~100 m). | 2 | #1153 | biketraveler |
| Pikes Peak (makadam), ZDA (`pikesg`) | Svet je Pikes Peakov; rastje po pasovih (skupni gozd + rumeni bor, ta od 6. 12. tudi na asfaltu), opis daljši. Ostane pot (odloči Matej). | 4 | #1166, #1246 | croatiadata |
| Kotor, Črna gora (`kotor`) | Zaliv in staro mesto imata lasten svet (OSM, 2597 hiš, obzidje), 14 zanimivosti (vse do 60 m po OSM) in prelet proge. Lastnega obcestja OSM ne podpira; ostane grafika morja in hiš. | 2 | #1150, #1240 | croatiadata |
| Furka, Švica (`furka`) | Skupni prelaz z obcestjem, 9 zanimivosti z vrsticami. Na veji narejeno: Ronski ledenik od blizu (obrisi OSM, višine swissALTI3D), lasten zvok višine (`js/sfx-furka.js`), Muttbach, jezero iz OSM, stari sneg (preverjeno 8. 12.). Čaka ok. | 1 | #1132, #1154, #1252 | partyslo |
| Gudauri, Gruzija (`gudauri`) | Skupni prelaz z obcestjem (702). Na veji `dodelava/gudauri` (#1259): Kavkaz na obzorju (DEM), zvok tropov in vetra, kilometrski kamni in tabli kraja (OSM), prelet ob startu (`fly`), 12 zanimivosti (postajališče, daljnovod, parkirišče, dva odcepa iz OSM). | 3 | #1018, #840, #1154, #1259 | partyslo |
| Izoard, Francija (`izoard`) | Skupni prelaz z obcestjem, 21 zanimivosti z vrsticami. Manjkata melišča pod vrhom in lasten zvok. | 2 | #1137 | |
| Koror, Palau (`koror`) | Skupni prelaz z obcestjem (512), 4 zanimivosti; otoček z gozdom, mangrove, obzorje otokov do 12 km, štirikapne strehe (OSM `roof:shape`, Koror C), živali (čaplje, kokoši), prelet proge (`def.fly`), zvok okolja (tropsko podnebje, brez zvonov po OSM) na veji `dodelava/koror` (#1260). | 2 | #1142 | partyslo |
| Savusavu, Fidži (`savusavu`) | V #1256 lasten svet, 15 zanimivosti (9. 12.: Ovinki v gozdu, Ovinek v mestu, Potok pod cesto, Naselje na planoti, Ribniki ob cesti po OSM; Glavna cesta prestavljena na 2720 m, kjer so hiše), živali (`zivali`: konji, govedo, prašiči, kokoši), dež `rainP` 0,5 in zvok okolice na −16,8° s pasom mesta (9. 12., po virih podnebja in OSM), obe mangrovi po OSM (1184782367, 1184782368; 400–550 m od ceste, s kamero za avtom za meglico). Podaljšana (Matejev »ok«, 5. 12.) po glavni cesti skozi mesto do obale zaliva: 3,33 km, obala do 60 m zadnjih ~50 m (OSM). Brez gozdne meje (0–82 m) in brez snega (Fidži), opisano v `docs/proge/savusavu.md`. Znak slemena po višinskem modelu 82 m (prej 78 m). | 2 | #1256 (#1148 zaprt, v #1174) | partyslo |
| Hakone, Japonska (`hakone`) | Svet 872 vrstic, 21 zanimivosti, vse z vrsticami komentatorja; svoje vrstice za leteči start, promet in policijo; `alt` 97 m in vrh 874 m (na veji `dodelava/hakone`). | 2 | #1255, #1171, #1079 | croatiadata |
| Harju, Finska (`harju`) | Svet 1056 vrstic, brez komentatorja in DEM. #1098 progo prestavi v test. | 2 | #1098 | |
| Llogara, Albanija (`llogara`) | Svet 262 vrstic, 13 zanimivosti, vse z vrsticami; borov gozd in obala pod prelazom po meri (#1253, čaka združitev). | 1 | #1085, #1018, #1156, #1253 | biketraveler |
| Medeu, Kazahstan (`medeu`) | Obcestje 872 vrstic, 9 zanimivosti z vrsticami. Manjkata drsališče in jez kot glavni točki. | 2 | — | croatiadata |
| Porto Moniz, Portugalska (`portomoniz`) | Svet in obcestje, 12 zanimivosti. Manjkajo naravni bazeni in pečine po meri. | 2 | #1018, #1013, #982, #840 | |
| Sa Calobra, Španija (`sacalobra`) | Svet 313 vrstic, 17 zanimivosti z vrsticami. Manjka »vozel« ceste kot glavna točka. | 2 | #1151 | biketraveler |
| Los Caracoles, Čile (`caracoles`) | Svet 775 vrstic, 32 zanimivosti (14 z vrsticami). Hotel in koče so škatle (`realizem.md`). | 2 | #1052, #763 | |
| El Castaño, Venezuela (`elcastano`) | Na `main` še ni. Dodelava: prelet, števec ovinkov, table ostrih ovinkov, voda v strugah (zvok potoka), čela prepustov, podnebje zvoka (`PLACE`). | 4 | #1241 | biketraveler |
| Kudowa-Zdrój, Poljska (`kudowa`) | Na `main` še ni. Svet 35 vrstic, 5 zanimivosti z vrsticami. Za Cesto stotih ovinkov manjkajo številke ovinkov, smrekov in bukov gozd tik ob cesti ter potok; brez obcestja, preleta in zvoka. | 4 | #1241 | biketraveler |
| Tatev, Armenija (`tatev`) | Skupni graditelj `world-kratke.js`, komentator. Dodelano 8.–9. 12. (PR #1371): 16 zanimivosti z vrsticami (OSM, do 60 m), Hudičev most z reko in jamo, samostan na skali in žičnica v daljni pokrajini, prelet, lasten zvok; tablice s številkami 19 serpentin (večje: 1,4 m, ~2 m visoko, brez HUD). | 3 | PR #1371 | partyslo |
| Chamarel, Mavricij (`chamarel`) | Svet 99 vrstic, 6 zanimivosti z vrsticami, komentator. Manjkajo razgled na laguno in Le Morne, sladkorni trs in rdeča vulkanska prst ob vasi, obcestje, prelet in zvok. Dodeluje druga seja (O-28-42). | 3 | veja `dodelava/chamarel` | biketraveler |
| Trebević, Bosna in Hercegovina (`trebevic`) | Na `main` še ni. Svet 128 vrstic, 6 zanimivosti z vrsticami. Stara bob steza z brvjo čez cesto, razgled nad Sarajevom in ruševine utrdbe še niso dodelani; brez preleta, zvoka in številk lasnic. | 3 | #1241 | biketraveler |
| Meteora, Grčija (`meteora`) | Na `main` še ni. Svet 133 vrstic, 7 zanimivosti z vrsticami. Skalni stebri in samostani na vrhovih so glavna točka, a brez lastne oblike po DEM; manjka nizek kamnit zid ob prepadu, prelet, zvok in številke ovinkov. | 3 | #1241 | biketraveler |
| Šipka, Bolgarija (`sipka`) | Na `main` še ni. Svet 93 vrstic, 6 zanimivosti z vrsticami. Kamnit stolp spomenika na vrhu ni dodelan, izvir in znamenje manjkata (ni točke v OSM); brez preleta, zvoka in številk serpentin. | 3 | #1095 | biketraveler |
| Stavrovouni, Ciper (`stavrovouni`) | Na `main` še ni. Svet 126 vrstic, 6 zanimivosti z vrsticami. Samostan na vrhu je le zanimivost, manjkajo redki borovci in grmičevje po pasovih, nizek zid ob prepadu, prelet in zvok. | 3 | #1092 | biketraveler |
| Giza, Egipt (`giza`) | Na `main` še ni. Svet 366 vrstic, 7 zanimivosti z vrsticami. Proga ima 9,9 km (O-28-5 dovoli 5–10 km). Dodani prelet, lasten zvok (puščavski veter, pesek) in številke ovinkov (33, po vrsti OSM), redek dež, jasno nebo in prah peska; višine na zaslonu do vrha planote (102 m, 9. 12.). | 3 | #1212 | partyslo |
| Envalira, Andora (`envalira`) | Svet 232 vrstic na `world-rbring.js`, obcestje iz OSM (prelaška cesta, smučišča, črpalki, daljnovod). 8 mest z vrsticami (#1692: parkirišče, smučišča, prelaška cesta), lasten uvod komentatorja, gamsi. Dan dirke po odločitvi 9. 12. 17.35 (možnost C: ograja, gledalci, redarji, izvleka, prostor ekip) v #1692; reflektorji (`lit=yes`) in opis `docs/proge/envalira.md` sta že na `main`. | 3 | #1692, #1534 | jure.kopac26 |
| Chapman's Peak, Južna Afrika (`chapman`) | Svet 727 vrstic. DEM s 30 m zgladi pečine nad morjem (`realizem.md`). Zanimivosti 14 iz OSM (več jih OSM do 60 m nima) in prelet (7.–8. 12.); dež po podnebju, odmev od useka, raziskava kamnine (9. 12.). | 2 | #1052, #763, #678 | biketraveler |
| Ella, Šrilanka (`ella`) | Dodelano v #1631: prelet, zvok `PLACE.ella`, `cloudTh`, most z ograjo. Čaj po OSM samo 250–650 m od ceste (ob cesti gozd), `ella-dodelava.md`. | 2 | #1631 | croatiadata |
| Rio do Rastro, Brazilija (`rastro`) | Svet 572 vrstic, zanimivosti, komentator, OVINEK n/17, odmev na serpentinah (#1639). Gozd na planoti ovržen (WorldCover 10 m 4–14 %, OSM 2 %). | 1 | #1060, #1052, #763, #678, #1166 | croatiadata |
| Tianmen, Kitajska (`tianmen`) | Svet 673 vrstic, 39 zanimivosti. Pobočja so travnata, v resnici je gost gozd (`realizem.md`). | 2 | #763, #678 | |
| Santo Antão, Zelenortski otoki (`santoantao`) | Svet 637 vrstic, vse glavne točke. Zvok kraja narejen (#1244, v zbirki #1323). Svetloba po kraju narejena (oblak pasata na grebenu, #1637; jakost čaka Mateja). | 1 | #1190, #1019, #1323, #1637 | croatiadata |
| Ngorongoro, Tanzanija (`ngorongoro`) | Svet 1049 vrstic. Manjkata pas rastja ob robu kraterja in lasten zvok. | 1 | #1164 | biketraveler |
| Killar, Indija (`killar`) | Svet 1224 + obcestje 388 vrstic. Ima vse razen lastnega zvoka in številk ovinkov. | 1 | #1130, #1128, #1124, #1121, #1165 | biketraveler |
| Pikes Peak, ZDA (`pikes`) | Merilo. Rumeni bor v najnižjem pasu (6. 12., #1246); manjka daljši opis. | 1 | #763, #758 | |

## Čaka PR (nove proge, še niso na `main`)

Tatev in Chamarel sta na `main` (#1097, #1091). Ocena ostalih je v tabeli zgoraj po stanju vej PR 28. 11. (O-28-43) in se ponovi, ko so na `main`.

| Proga | Odprti PR | Račun |
|---|---|---|
| El Castaño, Venezuela (`elcastano`) | #1090, #1118, #1241 | biketraveler |
| Stavrovouni, Ciper (`stavrovouni`) | #1092 | biketraveler |
| Meteora, Grčija (`meteora`) | #1094, #1118, #1241 | biketraveler |
| Šipka, Bolgarija (`sipka`) | #1095, #1118 | biketraveler |
| Trebević, Bosna in Hercegovina (`trebevic`) | #1096, #1118, #1241 | biketraveler |
| Giza, Egipt (`giza`) | #1212 | partyslo |
