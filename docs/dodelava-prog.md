# Dodelava prog do ravni Pikes Peaka

Matejeve odločitve O-28-6, O-28-6 (dodatek) in O-28-9 (PR #1162): druge prave proge dobijo enako raven kot Pikes Peak, vsaka po svojem kraju in državi. Ta dokument samo analizira, kode igre ne spreminja. Stanje `main` 28. 11. 2026, upoštevane so samo prave proge (brez `test: true` in `pending: true`). Vrstice osvežene 10. 12. 2026 po združitvah 9.–10. 12.: ena vrstica na progo (prej so PR dodajali nove vrstice namesto popravka stare), stolpec »Odprti PR« navaja samo še odprte PR (združeni so v besedilu vrzeli).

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

Kratice: »svet N« je število vrstic v lastnem `world-<theme>.js` in `-obcestje.js`. »Prelaz« je skupni graditelj `world-prelaz.js` oziroma `world-cesta.js`. Stolpec »odprti PR« navaja odprte PR, ki spreminjajo to progo; »tla ob cesti« so skupine #1133–#1171.

Večji sveženj PR, ki ga stolpec ne navaja: #608 (Trki). Spreminja datoteke sveta mnogih prog.

| Proga | Vrzeli | Ocena | Odprti PR | Račun |
|---|---|---|---|---|
| Tapini, Papua Nova Gvineja (`tapini`) | Dodelano v #1691 (podaljšava ~1:30, vsebina #1208 je že na `main`) in #1727 (zvok: 8,42° J, vrste ptic): deževni gozd, drevesne praproti, reka Loloipa v soteski, 4 kraji z vrsticami komentatorja, živali. Ostane skupni graditelj (`world-gore.js`, slog 23 vrstic); oštevilčenih ovinkov ni, v OSM ob cesti ni drugih zanimivosti. | 3 | — | biketraveler |
| Quezaltepeque, Salvador (`quezaltepeque`) | Svet 162 vrstic, 11 zanimivosti z vrsticami, komentator (#1615). Ni ognjeniškega ozadja ne rastja in stavb po kraju, ni `alt`. | 4 | — |  |
| Silkeborg, Danska (`silkeborg`) | Svet 134 vrstic, brez obcestja in komentatorja, 11 zanimivosti brez vrstic. Manjkata jezera in bukov gozd okoli steze. | 5 | — | biketraveler |
| Bathurst, Avstralija (`bathurst`) | Svet 125 vrstic za gorsko stezo; teren gore iz DEM (#1140). 16 zanimivosti z vrsticami in komentator (P935, #1615, 9. 12.), nove zanimivosti #1700. Prelet pred startom odložen v 2.0 (UKAZ 18.12, #1723); daljni razgled nad mestom iz kamere za avtom ni viden, zato ga ni. | 2 | — | biketraveler |
| Koli, Finska (`koli`) | Lasten svet 17 vrstic, le 2 zanimivosti. Zima in jezero sta v skupnem; manjkata gozd tajge in razgled z vrha. | 4 | — | croatiadata |
| Kanaba, Uganda (`kanaba`) | Svet 107 vrstic, 4 zanimivosti, brez obcestja. Manjkajo terase in jezera pod prelazom ter vasi ob cesti. | 4 | — |  |
| Krásna Hôrka, Slovaška (`krasnahorka`) | Svet 236 vrstic, 15 zanimivosti z vrsticami, prelet. Grad na griču, vas (103 hiš), ograja, STOP, kažipot in počivališče so narejeni, travniki v tleh ob cesti (#1235, 10. 12.). Ostane `golden.yml` in širina ceste II/549. | 2 | — | croatiadata |
| Sepang, Malezija (`sepang`) | Svet 218 vrstic. #1201 (10. 12.): raziskava kraja, komentator (tudi `introOne`), vrstice ob 18 zanimivostih, velika tribuna po obrisu iz OSM; nasadi oljnih palm in tropsko rastje v `js/world-sepang.js`. Ostane (grafika): prelet krožne proge, manjše tribune na nasipih, gostejši obod nasadov. | 2 | — | biketraveler |
| Ghoufi, Alžirija (`ghoufi`) | Dodelava #1197 (8.–9. 12.): 5 zanimivosti (vse, kar OSM ima do 60 m), prelet, vklesana bivališča, gola skala, podnebje, komentator po kraju. Ostanejo živali (brez vira). | 4 → 2 | — | croatiadata |
| Aguascalientes, Mehika (`aguascalientes`) | Svet 233 vrstic, brez komentatorja, 6 zanimivosti brez vrstic. Ni sušnega rastja ne mesta za stezo, ni `alt`. | 4 | — |  |
| Ujarrás, Kostarika (`ujarras`) | 8. 12.: lastni svet z razglediščem, daljni pogled (dolina, jezero Cachí, kavni nasadi ob jezeru), ruševine cerkve v bližnjem svetu, 3 zanimivosti ob cesti po OSM; 9. 12.: zvoki kraja (tropi, yigüirro, papige), rastje en pas brez gozdne meje, pozimi brez snega (tropi, `noSnow`). Merilo po virih izpolnjeno; odprto le vprašanje `ujarras-prehod-7-12` (risanje prehoda in pokopališča, ni nujno). | 3 | — | partyslo |
| Nürburg, Nemčija (`nring`) | Svet 515 vrstic, brez komentatorja, 32 zanimivosti brez vrstic, opis 6 vrstic. V pasu ob progi je gozd, v igri trava; od 61 stavb ob progi jih je v igri 19 (`realizem.md`). | 4 | #763 | biketraveler |
| Livorno, Italija (`livorno`) | Mestna proga brez `look` in DEM; komentator (#1615), 19 zanimivosti z vrsticami. Stavbe so škatle, manjkajo svetilke in borovci (`realizem.md`). | 3 | — | biketraveler |
| Hiva, Uzbekistan (`hiva`) | Na `main` DEM (Copernicus), obcestje, 8 krajev z vrsticami, `look`, slike menija. V #1598: komentator (`def.comm`), redek dež (`rainP`), obzidje 10 m in minareta 56,6 in 29 m po virih, 15 krajev z vrsticami (+park, medresa, karavanseraj, stolpi, šola, vzhodno obzidje, igrišče po OSM). Ostane: prelet (`fly`) za krožne proge (vprašanje `hiva-prelet`); svoj veter brez vira. | 2 | #1323, #1534, #1537, #1079 | jure.kopac26, partyslo |
| Buriram, Tajska (`buriram`) | Svet 328 vrstic, brez obcestja, 14 zanimivosti z vrsticami, brez lastnega uvoda komentatorja. #1517: tribune po OSM in »Sezonska trava« (odločitev 6. 12.); #1724: zvok kraja (14,96° N, 165 m). Manjkajo riževa polja okoli in stavbe po obrisih. | 3 | — | biketraveler |
| Sakhir, Bahrajn (`sakhir`) | Svet 391 vrstic, teren, rastje (palme, grmi); komentator in 16 zanimivosti z vrsticami na `main` (#1615, #1669). Prelet pred startom ne gre v 1.0 (UKAZ 18.12, 2.0; #1725). Ostane svetloba nočne dirke. | 2 | — | biketraveler |
| Batangas, Filipini (`batangas`) | Svet 146 + obcestje 222 vrstic, brez komentatorja, 11 zanimivosti brez vrstic. Manjkajo morje, griči in nasadi. | 4 | #1088 |  |
| Kågeröd, Švedska (`kagerod`) | Svet 174 + obcestje 276 vrstic; 12 zanimivosti z vrsticami in komentator (#1615), gozd, polja in stavbe po Skaniji (raziskava `docs/proge/kagerod-raziskava.md`, #1654), zvok kraja (#1726: 55,99° N, 79 m, dve vrsti ptic). Ostane le pregled. | 2 | — | biketraveler |
| Pembrey, Wales (`pembrey`) | Svet 143 + obcestje 326 vrstic; 10 zanimivosti s po 3 vrsticami, komentator (#1615), svoj pozdrav za en krog (#1656). Obzorje v barvah rabe tal (sipine, borov gozd, slano barje; #1656, čaka odločitev). | 2 | — | biketraveler |
| Termas de Río Hondo, Argentina (`riohondo`) | Svet 181 + obcestje 290 vrstic; jezero, trnato grmičevje in 16 zanimivosti z vrsticami na `main`; komentator `comm` (`intro`/`go`, `introOne`) na `main` (#1578, #1671), lega za zvoke okolja (škržati in črički Gran Chaca). Po OSM do 60 m ni drugih stavb ali znamenitosti. Ostane le pregled (#1267 še odprt). | 1 | #1267 | biketraveler |
| Kildare, Irska (`kildare`) | Svet 223 + obcestje 252 vrstic; komentator (`introOne`, #1615) in 9 zanimivosti z vrsticami. Dan dirke v #1719. Manjkajo žive meje in barje. | 3 | — | biketraveler |
| Zandvoort, Nizozemska (`zandvoort`) | Svet 267 + obcestje 406 vrstic. #1217 (10. 12.): komentator, 15 zanimivosti z vrsticami (golf, stolp v sipinah), morje (galebi, veter, valovi), rastje in ograje. Ostane: prelet (pravilo kamer) in senčilniki (Fable). | 2 | — | croatiadata |
| Sosnová, Češka (`sosnova`) | Svet 288 + obcestje 482 vrstic. Komentator, vrstice ob zanimivostih (14), dež in zvok (#1668, #1615); `alt` samo za odprte ceste, številk ovinkov viri nimajo; železnica (OSM, ~82 m) se s kamere ne vidi, zato je ne dodajamo (Matej 9. 12.). | 2 | — | biketraveler |
| Lombok, Indonezija (`lombok`) | Svet 292 vrstic, brez komentatorja, 17 zanimivosti brez vrstic. Manjkajo obala in ognjenik v ozadju. | 4 | — | croatiadata |
| Tuzla, Turčija (`tuzla`) | Lasten svet z obzorjem do 50 km, 16 zanimivosti s po tremi vrsticami; dež po podnebju (`rainP`, videz v dežju), zvok okolja, komentator (en krog, vožnja na čas), `alt` (#1636, 10. 12.). Brez preleta (krožna proga). | 2 | — | croatiadata |
| Isuna, Butan (`isuna`) | Kraj, obcestje, brv, prelet s petimi napisi in 15 imen po OSM (vsebina #1199 je na `main` prek #1688, podaljšava ~1:30). Svet 67 + obcestje 540 vrstic; ostane pregled. Za grafiko pozneje: meglica doline, okna ponoči. Dan dirke v #1716. | 2 | — | biketraveler |
| Cusco, Peru (`cusco`) | Svet 146 + obcestje 592 vrstic. #1605 (10. 12.): daljni pogled na kotlino in dolina pod cesto, 7 zanimivosti; terasasti zidovi trdnjave so v 3D modelu (trdnjava je 113 m od ceste). | 2 | — | biketraveler |
| Biķernieki, Latvija (`bikernieki`) | Obcestje 764 vrstic, svet 166; poti gozdnega parka (#1657), borov gozd; 17 zanimivosti z vrsticami, komentator `comm` (introOne, introTT, goTT; #1615, #1657). | 2 | — | biketraveler |
| Lusail, Katar (`lusail`) | Obcestje 614 vrstic, svet 230; 17 zanimivosti z vrsticami in komentator (#1615). Nočni drogovi čakajo natančnejši vir (`d8-lusail-drogovi`, #1653 na `main`); #1574 je zaprt brez združitve. | 2 | — | biketraveler |
| Spa, Belgija (`spa`) | Svet 763 vrstic, brez komentatorja, 14 zanimivosti brez vrstic, opis 8 vrstic. Stavbe so škatle, manjka gozd ob progi (`realizem.md`). | 3 | #1130, #668 | biketraveler |
| Štajerska, Avstrija (`rbring`) | Velik svet (1529). #1655: raziskava kraja, komentator, 7 zanimivosti z vrsticami, kraj ob progi. Tribune in boksi premaknjeni na obrise iz OSM (»ok« 9. 12., slike v `rbring-raziskava.md`). | 3 | #763 | biketraveler |
| Montréal, Kanada (`montreal`) | Svet 910 vrstic, komentator (#1615) in 14 imen z vrsticami (zavoji po številkah). Brez DEM; paviljoni so poenostavljeni. | 3 | — | biketraveler |
| Katu-Jaryk, Rusija (`katu`) | Svet 944 vrstic, komentator (#1615). Macesni so povsod enako gosti (`realizem.md`). | 3 | — | biketraveler |
| El Jem, Tunizija (`eljem`) | Svet 413 + obcestje 658 vrstic, brez DEM in rastja. Amfiteater je glavna točka, mesto okoli je skopo. | 3 | — | biketraveler |
| Isalo, Madagaskar (`isalo`) | Svet 346 vrstic, brez DEM in rastja, 4 zanimivosti. Manjkajo peščenjaški grebeni in savana. | 3 | — | biketraveler |
| Luanda, Angola (`luanda`) | Svet 466 + obcestje 402 vrstic, brez DEM. Manjkata zaliv z obalo in višina terena. | 3 | — | croatiadata |
| Mombasa, Kenija (`mombasa`) | Svet 477 + obcestje 452 vrstic, brez DEM. Manjkajo staro mesto in obala z otokom. | 3 | — | biketraveler |
| Portobelo, Panama (`portobelo`) | Svet 476 vrstic, brez DEM in rastja. Manjkajo trdnjave ob zalivu in deževni gozd. | 3 | — | biketraveler |
| Seul, Južna Koreja (`seoul`) | Svet 557 vrstic. Gore za mestom narejene 9. 12. (obzorje 3–30 km iz DEM), 13 krajev na HUD-u (`dodelava/seoul-merilo`); manjka še reka v bližini. | 3 | — | biketraveler |
| Bâlea, Romunija (`balea`) | Skupni prelaz in `world-balea.js` (koče, žičnica, jezero po OSM), 15 zanimivosti z vrsticami, prelet, živali (gams, rjavi medved, ovce), svoj zvok (veter po višini, ovce, odmev krnice) in `cloudTh` 0,17 (#1562). Potok Bâlea (OSM `waterway=stream`, trak ~2,2 m s peno na strmih delih) zdaj viden in slišen kot potok. Nič ne manjka. | 1 | #763 | partyslo |
| Canaries, Sveta Lucija (`canaries`) | Svet je skupni prelaz, 4 zanimivosti. Manjkata tropski gozd in vas ob zalivu. | 3 | — | croatiadata |
| Vaoala, Samoa (`vaoala`) | V #1237: lastno obcestje (`js/world-vaoala.js`), 7 zanimivosti, deževni gozd v dveh pasovih, obala pod cesto po OSM (greben, plitvine, mangrove), napisi na preletu (`fly`). Čaka združitev. | 3 | — | biketraveler |
| Mã Pí Lèng, Vietnam (`mapileng`) | Svet je skupni (`world-kratke.js`), 4 zanimivosti. Manjkajo kanjon reke in terase. | 3 | — | croatiadata |
| Pikes Peak (makadam), ZDA (`pikesg`) | Svet je Pikes Peakov. Manjka rastje (paket G), opis je kratek. | 2 | — |  |
| Kotor, Črna gora (`kotor`) | Svet je skupni prelaz brez obcestja, ima 14 zanimivosti z vrsticami. Zaliv in staro mesto spodaj nista po meri. | 2 | — | croatiadata |
| Furka, Švica (`furka`) | Skupni prelaz z obcestjem, 9 zanimivosti z vrsticami. Manjkajo ledenik in lastni zvok višine. | 2 | — |  |
| Gudauri, Gruzija (`gudauri`) | Skupni prelaz z obcestjem (702), 7 zanimivosti z vrsticami. Manjkata lasten teren Kavkaza in zvok. | 2 | #840 |  |
| Izoard, Francija (`izoard`) | Skupni prelaz z obcestjem, 21 zanimivosti z vrsticami. Manjkata melišča pod vrhom in lasten zvok. | 2 | — |  |
| Koror, Palau (`koror`) | Skupni prelaz z obcestjem (512), 4 zanimivosti; otoček z gozdom, mangrove, obzorje otokov do 12 km, štirikapne strehe (OSM `roof:shape`, Koror C), živali (čaplje, kokoši), prelet proge (`def.fly`), zvok okolja (tropsko podnebje, brez zvonov po OSM) na veji `dodelava/koror` (#1260). | 2 | — | partyslo |
| Savusavu, Fidži (`savusavu`) | Skupni prelaz z obcestjem (478), 4 zanimivosti. Manjka zaliv z mangrovami. | 2 | — |  |
| Hakone, Japonska (`hakone`) | Svet 872 vrstic, 21 zanimivosti, vse z vrsticami komentatorja; svoje vrstice za leteči start, promet in policijo; `alt` 97 m in vrh 874 m (na veji `dodelava/hakone`). | 2 | #1079 | croatiadata |
| Harju, Finska (`harju`) | Svet 1056 vrstic, brez komentatorja in DEM. #1098 progo prestavi v test. | 2 | — |  |
| Llogara, Albanija (`llogara`) | Svet 262 vrstic, 13 zanimivosti, vse z vrsticami; borov gozd in obala pod prelazom po meri (#1253, čaka združitev). | 1 | — | biketraveler |
| Medeu, Kazahstan (`medeu`) | Obcestje 872 vrstic, 9 zanimivosti z vrsticami. Manjkata drsališče in jez kot glavni točki. | 2 | — | croatiadata |
| Porto Moniz, Portugalska (`portomoniz`) | Svet in obcestje, 12 zanimivosti. Manjkajo naravni bazeni in pečine po meri. | 2 | #840 |  |
| Sa Calobra, Španija (`sacalobra`) | Svet 313 vrstic, 17 zanimivosti z vrsticami. Manjka »vozel« ceste kot glavna točka. | 2 | — | biketraveler |
| Los Caracoles, Čile (`caracoles`) | Svet 775 vrstic, 32 zanimivosti (14 z vrsticami). Hotel in koče so škatle (`realizem.md`). | 2 | #763 |  |
| El Castaño, Venezuela (`elcastano`) | Na `main` še ni. Svet 49 vrstic, 4 zanimivosti z vrsticami. Oblačni gozd narodnega parka in reka sta le v podatkih rastja, brez obcestja, preleta, lastnega zvoka in številk ovinkov. | 4 | — | biketraveler |
| Tatev, Armenija (`tatev`) | Skupni graditelj `world-kratke.js`, komentator. Dodelano 8.–9. 12. (PR #1371): 16 zanimivosti z vrsticami (OSM, do 60 m), Hudičev most z reko in jamo, samostan na skali in žičnica v daljni pokrajini, prelet, lasten zvok; tablice s številkami 19 serpentin (večje: 1,4 m, ~2 m visoko, brez HUD). | 3 | — | partyslo |
| Trebević, Bosna in Hercegovina (`trebevic`) | Svet 128 vrstic, 6 zanimivosti z vrsticami; na `main` od #1096 (28. 11.). Stara bob steza z brvjo čez cesto, razgled nad Sarajevom in ruševine utrdbe še niso dodelani; brez preleta, zvoka in številk lasnic. | 3 | — | biketraveler |
| Meteora, Grčija (`meteora`) | Na `main` še ni. Svet 133 vrstic, 7 zanimivosti z vrsticami. Skalni stebri in samostani na vrhovih so glavna točka, a brez lastne oblike po DEM; manjka nizek kamnit zid ob prepadu, prelet, zvok in številke ovinkov. | 3 | — | biketraveler |
| Šipka, Bolgarija (`sipka`) | Na `main` še ni. Svet 93 vrstic, 6 zanimivosti z vrsticami. Kamnit stolp spomenika na vrhu ni dodelan, izvir in znamenje manjkata (ni točke v OSM); brez preleta, zvoka in številk serpentin. | 3 | #1095 | biketraveler |
| Stavrovouni, Ciper (`stavrovouni`) | Na `main` še ni. Svet 126 vrstic, 6 zanimivosti z vrsticami. Samostan na vrhu je le zanimivost, manjkajo redki borovci in grmičevje po pasovih, nizek zid ob prepadu, prelet in zvok. | 3 | — | biketraveler |
| Giza, Egipt (`giza`) | Na `main` še ni. Svet 366 vrstic, 7 zanimivosti z vrsticami. Proga ima 9,9 km, več od meje 5 km za nove proge. Manjkajo prelet, lasten zvok (veter, pesek) in številke ovinkov. | 3 | #1212 | biketraveler |
| Envalira, Andora (`envalira`) | Svet 232 vrstic na `world-rbring.js`, obcestje iz OSM (prelaška cesta, smučišča, črpalki, daljnovod). 8 mest z vrsticami (#1692: parkirišče, smučišča, prelaška cesta), lasten uvod komentatorja, gamsi. Dan dirke po odločitvi 9. 12. 17.35 (možnost C: ograja, gledalci, redarji, izvleka, prostor ekip) v #1692; reflektorji (`lit=yes`) in opis `docs/proge/envalira.md` sta že na `main`. | 3 | #1534 | jure.kopac26 |
| Chapman's Peak, Južna Afrika (`chapman`) | Svet 727 vrstic. DEM s 30 m zgladi pečine nad morjem (`realizem.md`). | 2 | #763 | biketraveler |
| Ella, Šrilanka (`ella`) | Dodelano v #1631: prelet, zvok `PLACE.ella`, `cloudTh`, most z ograjo. Čaj po OSM samo 250–650 m od ceste (ob cesti gozd), `ella-dodelava.md`. | 2 | — | croatiadata |
| Rio do Rastro, Brazilija (`rastro`) | Svet 572 vrstic. Pri 3,9 km je trava, v resnici je več kot pol gozda (`realizem.md`). | 2 | #763 | biketraveler |
| Tianmen, Kitajska (`tianmen`) | Svet 673 vrstic, 39 zanimivosti. Pobočja so travnata, v resnici je gost gozd (`realizem.md`). | 2 | #763 |  |
| Santo Antão, Zelenortski otoki (`santoantao`) | Svet 637 vrstic, vse glavne točke. Zvok kraja narejen (#1244, v zbirki #1323). Svetloba po kraju narejena (oblak pasata na grebenu, #1637; jakost čaka Mateja). | 1 | #1190, #1323 | croatiadata |
| Ngorongoro, Tanzanija (`ngorongoro`) | Svet 1049 vrstic. Manjkata pas rastja ob robu kraterja in lasten zvok. | 1 | — | biketraveler |
| Killar, Indija (`killar`) | Svet 1224 + obcestje 388 vrstic. Ima vse razen lastnega zvoka in številk ovinkov. | 1 | #1130 | biketraveler |
| Pikes Peak, ZDA (`pikes`) | Merilo. Manjkata rastje (paket G) in daljši opis. | 1 | #763, #758 |  |

## Čaka PR (nove proge, še niso na `main`)

Tatev, Chamarel in Trebević so na `main` (#1097, #1091, #1096). Spodnjih pet prog na `main` (10. 12. 2026) ni: PR za El Castaño (#1090, #1118, #1241), Meteoro (#1094, #1118, #1241) in Stavrovouni (#1092) so zaprti brez združitve, odprta sta le #1095 (Šipka) in #1212 (Giza). Novih prog ne začenjamo (O-1-14), zato se ocena ponovi, ko je proga na `main`.

| Proga | Odprti PR | Račun |
|---|---|---|
| El Castaño, Venezuela (`elcastano`) | — (#1090, #1118, #1241 zaprti) | biketraveler |
| Stavrovouni, Ciper (`stavrovouni`) | — (#1092 zaprt) | biketraveler |
| Meteora, Grčija (`meteora`) | — (#1094, #1118, #1241 zaprti) | biketraveler |
| Šipka, Bolgarija (`sipka`) | #1095 | biketraveler |
| Giza, Egipt (`giza`) | #1212 | biketraveler |
