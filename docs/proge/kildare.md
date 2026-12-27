# Kildare, Irska

[← Vse proge](../../README.md#proge) · proga `kildare` (`js/tracks/kildare.js`, okolica `js/world-kildare.js` na skupnem graditelju `js/world-rbring.js`; načrt v [`docs/nove-proge-1-0.md`](../nove-proge-1-0.md), linija A5)

Kratka proga za reli kros na dirkališču v grofiji Kildare (irsko Cill Dara) na vzhodu Irske, severozahodno od mesta Naas, med pašniki in živimi mejami ravnice: **1,1 km** (1.141 m na naši črti; pravi krog 1,2 km), asfalt in makadam, v smeri urinega kazalca, **8 krogov**, **brez boksov** (dirka reli krosa nima postankov). Izvenserijska proga med prvimi 11 novimi progami za različico 1.0. Proga je skoraj ravna (vse višine v 3,8 m, naklon do 3,4 %), zato šteje zavitost: ~730° na kilometer, dve lasnici.

- **Krog:** s ciljne ravnine na makadam v **dvojni desni na makadamu** (~130°), nazaj na asfalt v **hitri levi**, **južna ravnina**, ostra **zahodna lasnica** (desno, ~120°, najožji ovinek, polmer ~10 m), povezava navkreber v **ostri desni**, **levi na makadam**, **makadamska ravnina** po zahodni strani, **severna lasnica** (desno, ~115°) nazaj na asfalt in **ciljna ravnina**.
- **Postavitev in smer:** krog je v postavitvi in smeri, kot ju ima OSM (enosmerne poti reli krosa z deli dirkališča); novejša postavitev reli krosa vozi v nasprotni smeri in je OSM še nima. Brez jokerja: vsak krog je enak.
- **Cesta in makadam:** cesta široka 11 m; makadam (`def.surf`) od ~58 do 130 m (dvojni desni) in od ~582 do 817 m (od levega na makadam do severne lasnice), na njem brez robnikov in z manj oprijema, drugod asfalt z rdeče-belimi robniki. Izletne cone so trava (`noGravel`: brez peščenih pasov ob makadamu); ograje na notranji strani 3,5 m od roba asfalta, na zunanji 5,5 m (na 89 % kroga več kot 3 m). Na notranji strani petih ostrih ovinkov so ograje bližje (2–14 m, `def.walls`), da se nikjer ne prepognejo vase; zid boksov 1,2 m od roba ciljne ravnine.
- **Ob ciljni ravnini:** desno za zidom boksov boksarska steza z belimi črtami (iz OSM, brez postankov), za njo vrsta garaž (120 m, zelen rob strehe, rolo vrata) in stolp ob ciljni črti (13,5 m, zastekljen vrh); levo tribuna ob dvojnem desnem (ena ravna stavba postrani, 42 × 13 m, po obrisu iz OSM, 48–70 m za črto; brez napisa), tik pred njo **brv čez progo** (46 m za črto, s stopnicami na obeh straneh). Gledalcev ob cesti je malo (`fewFans`), brez letalskega mitinga (`air` false: klubsko dirkališče).
- **Okolica (do ~60 m od ceste):** ceste drugih postavitev dirkališča iz OSM (28 kosov, tudi deli poti kroga, ki jih krog ne prevozi; široke 11 m kot naša cesta, ker OSM nima širine ne pasov, po izbiri uporabnika 23. 11. (b, ne ožje 8,2 m); asfalt z belimi robnimi črtami, makadam čez južno ravnino), regionalna cesta in servisne poti po prizorišču do 250 m od ceste po merah iz OSM (`js/world-kildare-obcestje.js`, 24 kosov, 2,8 km: regionalna cesta 6,5 m z dvema pasovoma in sredinsko črto; 23 servisnih poti 3,6 m: tri z oznako asfalta v OSM kot asfalt, brez oznake podlage kot svetel makadam, predpostavka, ena neutrjena kot zemlja), stavbe depoja in dve hali (OSM); daljnovodi iz OSM (220 kV, 110 kV in trije nižji; jekleni stebri in leseni drogovi, kot jih ima OSM; najbližji 65 m od proge); žive meje po pravih poteh iz 1-m karte višine krošenj (Meta in WRI; `js/world-kildare-meje.js`, `tools/kildare/meje.py`: 37 mej, 1,2 km, 51–250 m od proge; nizko telo gloga in črnega trna 1,4–3,5 m visoko, do 3 m široko; OSM jih ob progi nima; ceste OSM in stavbe ostanejo proste), v njih jesen in javor, smreke v nasadih; pašniki v irskih zelenih tonih, vlažne kotanje, polja; kmetija z belo hišo pod skrilasto streho in sivim skednjem; lisica, zajec, konji, krave in ovce. Zastave Irske na drogovih, transparenti z zemljepisnimi imeni (KILDARE, CILL DARA, ÉIRE, IRELAND, NAAS, CARAGH, LEINSTER).
- **Dlje od ceste** (poceni za telefon): teren iz višin s pašniki, polji in gozdom po rabi tal; **obzorje** v 10 kolobarjih po 180 smeri do 11,5 km (`def.far`): ravnina na 70–130 m, hrib zahodno-jugozahodno (208 m, 8,5 km), vse v meglici. Obzorje riše `API.rsFar` iz `js/world-riverside.js` (testna proga, ki gre v izbris; kot pri Pembreyju naj ob izbrisu Riversida `rsFar` gre v skupno datoteko).
- **Table razdalj pred ovinki** (300, 200, 100 m; `tableEnkrat` v `js/world-kildare.js`): en niz na ovinek in nobene table čez vhod v drug počasen ovinek; ostane 5 od 12 tabel skupnega graditelja.
- **Imena:** samo zemljepisna (grofija, mesto, vas, pokrajina, država) in opisna. Ovinki, ki so v resnici poimenovani po podjetjih, trgovini, znamki pnevmatik in osebah, imajo opisna imena; imena dirkališča, oseb, podjetij in prireditev v igri ni.
- **Približki:** sredinska črta je iz enosmernih poti reli krosa na OSM; trije ostri ovinki, kjer se dve poti stikata v točki, so zaobljeni z lokom (polmeri 9–12 m), vozlišča zglajena (Gauss 5 m), zato je naša črta 1.141 m; višine so iz satelitskega modela, od katerega sta odšteti višina krošenj in stavb, zglajene; višine stavb so ocenjene, kjer jih OSM nima; drevesa so po rabi tal, ne po pravih legah; garaže in stolp so generični (stavbe OSM tam so samo njihova lega in velikost).
- **Meni:** maketa terena `assets/tracks/kildare.webp` in `kildare-rain.webp`, zastava Irske `assets/flags/ireland.svg` (narisana za igro), obris Irske na globusu iz Natural Earth (`tools/menu-globe.mjs`, `SUBUNITS`), video ovinka pri dvojnem desnem na makadamu (`tools/menu-corners.json`, `assets/maps/corner-kildare.*`).
- **Obcestje, skupina B (P122, 4. 12. 2026):** ni podatkov v OSM. API `/api/0.6/map` (6 kosov ob krogu) na dirkalnih poteh kroga nima prehodov, stopov, »daj prednost« ali prometnih znakov (samo zapornica ~16 m od proge); zaprto dirkališče brez naselja. Cestnih robnikov, znakov, smernikov in puščic zato ni.
- **Viri:** © OpenStreetMap (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021, višina krošenj Meta in WRI, Natural Earth (glej »Zasluge« v `README.md`). Orodji: `tools/proga-podatki.py` (nastavitve `tools/kildare/config.json`) in `tools/kildare/build.py` (`--osm`: dodatki iz OSM, daljnovodi, ceste drugih postavitev in brv).
- **Test:** `tests/kildare.test.js` (ime, dolžina, smer in zavitost, največ tekmecev, ovinki po vrsti in smeri, najožji polmer, višine in strmine, makadam, brez boksov in zid boksov, izletne cone brez prepogibov, okolica in obzorje, dirka v suhem in v dežju).
- **Raziskava kraja** (podnebje, kamnina, tla, žive meje, gradnja do 60 m, viri): [`kildare-raziskava.md`](kildare-raziskava.md).

## Dodelava do ravni Pikes Peaka (8. 12. 2026)

- Žive meje: 37 pravih mej na ravnini okoli dirkališča po 1-m karti višine krošenj (pas krošenj nad 1 m, ne širši od 16 m, vsaj 15 m dolg; sredinska črta, poenostavljena na 0,7 m). Barja ni: OSM in raba tal ob progi nimata mokrišča, zato ga ne rišemo (vse kot v resnici).
- Komentator (9. 12.): lasten uvod za dirko na en krog (`comm.introOne`, angleško, kot vse vrstice): grofija Kildare zahodno od Dublina, kratek krog asfalta in makadama, dve lasnici in makadamska ravnina (po OSM, brez imena dirkališča). Za več krogov ostane skupni uvod; vrstice ob 9 zanimivostih so že bile. Preleta (`def.fly`) krog nima: prelet je za proge od starta do cilja.
- Lise ob makadamu (23. 12., odgovor uporabnika: polovica lis): kamnov, blata in detelje med robom makadama in ograjo je pol manj (kamni 449 → 243, blato 72 → 46, detelja 136 → 94), izbrani po mestu, zato v vsaki gradnji isti. So domneva, v virih jih ni. Narejeno v `js/world-kildare.js` (`kdLise`), klic v `js/world-kildare-meje.js`; skupni paket, ki jih riše, je nespremenjen. Zaplate trave ob asfaltu, tribuna (po odločitvi dvobarvni sedeži; od drugega kroga ena stavba, glej spodaj), ravni usek in rumena robna črta ostanejo. Meritev: 230 klicev risanja (največ 266), 556 tisoč oglišč (največ 658); prej 230 (265) in 575 (679).

## Relief na makadamu (24. 12. 2026)

Želja uporabnika: vse makadamske ceste nagubane kot Killar. `js/makadam-relief.js`, `def.cross` v `js/tracks/kildare.js` (moč `K: 1.0`, seme 4501); slika `docs/slike/makadam-relief-2412-kildare.webp` (prej/potem, suho, dež, noč). **Vožnja se spremeni prek podatkov proge**, koda fizike je nedotaknjena.

- Relief je samo na obeh makadamskih odsekih (`def.surf`, 308 m od 1141 m kroga): koloteki po vsej dolžini, na daljšem odseku še 5 kotanj in grebenov (od −0,26 do +0,26 m, prečni nagib do 11,6 %), več kot 5 cm odmika na 38 % makadama. Asfalt ostane gladek (0,0 mm); relief se umakne 15 m pred stikom podlag.
- Risanje: ista površina kot pod kolesi, merjeno tudi med oglišči in do roba ceste (odmik največ 2,2 cm); normale ceste sledijo površini, zato relief vidita sonce in žarometi. Na telefonu 198 klicev risanja in 537 tisoč oglišč (na najbolj polnem mestu 222 in 635 tisoč; meja 300 klicev in 900 tisoč oglišč).
- Vožnja (`node tools/makadam-relief.mjs kildare`, 80 avtov, suho in dež, en krog): vseh 160 voženj na cilj (prej enako), povprečni čas 47,8 s (prej 47,8 s), največ 11,4 m čez rob (prej 12,5 m), voženj z več kot 2 m čez rob 1 (prej 1), padcev 0.
- Rekordi: nov ključ `recId: 'kildare2'`. Medalj proga nima.
- **Predpostavka brez vira:** moč reliefa. Dirka s polnim poljem na reliefu je preverjena samo s `tests/kildare.test.js`.

## Drugi krog po popisu (23. 12. 2026)

Popis po 200 m: #1627, komentar 7975254684. Narejeno v datotekah proge, vsako v svojem commitu; vožnja, os, širina, črta trka in rumena robna črta so enake.

- **Popis 1:** robnih črt drugih postavitev ni več tam, kjer ležijo na asfaltu druge poti (`kdRace`); osamljen kos, krajši od 4 m, med asfaltoma dveh drugih poti (desno pri ~740 m) se ne nariše. **Popis 2:** deli poti kroga, ki jih krog ne prevozi, so narisani (priključki pri 62, 194–254 in 446–505 m se ne odtrgajo več; `tools/kildare/build.py`, 28 kosov). **Popis 6:** servisne poti OSM 87185965, 88611291 in 1323583462 so asfalt (`js/world-kildare-obcestje.js`; prvi dve v notranjih 66 m enako v `js/world-realizem15.js`). **Popis 4:** živali se držijo 6 m od roba asfalta drugih postavitev (`lifeAvoid`). **Popis 7:** posameznih dreves na odprtem ni več (`KD_WOODS.p`); drevesa pri 1000–1141 m levo ostanejo.
- **Tribuna:** ena ravna stavba postrani po obrisu iz OSM (`sk.stand`, riše `kdStand` v `js/world-kildare.js`), po odločitvi dvobarvni sedeži. Na slikah za avtom (20–50 m) so sedeži enobarvno oranžni: barve in njihov razpored izbere skupni `js/world-ljudje.js`, ne ta proga. Višina je neznana (7 m, predpostavka). Južni vogal obrisa je 19,5 m od osi, ograja igre (črta trka) pa 24,4 m: vrste, ki bi segle čez ograjo ali bliže kot 1,5 m od nje, so izpuščene (v štirih od osmih polj 7, 6, 5 in 3 vrste od 13, skupaj 21 od 104 delov vrst, okoli 19 % tlorisa). Napisa, zastav in zvoka gledalcev na tribuni ni več (riše jih skupni graditelj samo za `def.stands`).
- **Samo zapisano (skupne datoteke):** vozila dneva dirke na asfaltu drugih postavitev (popis 5, #1719); dvojni ključ `comm` (popis 10). Popis 8 in 9 (raba tal nad 150 m, stavbe nad 60 m) nista narejena.
- **Neznano (v virih ni):** barva in starost asfalta, črte, robniki, bankine, jarki, ograje, smerniki, svetilke, barve in odprtine stavb, višina tribune, globina useka.

Ocene po drugem krogu (C cesta, P predmeti ob cesti, S stavbe, R rastje in teren; prej → zdaj):

| odsek (m) | C | P | S | R | razlog pod 4 |
|---|---|---|---|---|---|
| 0–200 | 3 → 4 | 3 | 2 → 3 | 3 | P: ograje, table in robniki brez vira, vrat pri 35 m ni; S: višina in barve tribune neznane, vogal odrezan ob ograji; R: teren levo do 3,3 m niže od osi (celica modela 30 m) |
| 200–400 | 3 → 4 | 3 | 4 | 3 | P: brez vira; R: raba tal samo do 150 m |
| 400–600 | 3 → 4 | 3 | 3 | 4 | P: brez vira; S: stavbe brez oken in vrat (neznano) |
| 600–800 | 3 → 4 | 2 | – | 3 | P: živali in vozila na asfaltu drugih postavitev (skupne datoteke); R: raba tal samo do 150 m |
| 800–1000 | 4 | 3 | 3 | 3 | P: vrat ni (prodišče od tretje faze); S: garaže generične; R: usek brez brežine (globina neznana) |
| 1000–1141 | 4 | 3 | 3 | 4 | P: brez vira; S: stolp in hala brez podrobnosti (neznano) |

Meritev (telefon): 230 klicev risanja (največ 266), 559 tisoč oglišč (največ 659); prej 230 (266) in 556 (658). Vir: OSM, znova prenesen 23. 12. 2026 (© OpenStreetMap contributors, ODbL 1.0; že v »Zaslugah«).

## Druga faza: vožnja po 50 m in primerjava z OSM (23. 12. 2026)

Postopek: #1627, komentar 7981880751. Krog prevožen v pogledu za avtom na 23 mestih (po 50 m) in primerjan z OSM do 140 m od osi (znova prenesen 23. 12.). Os, širina, ograje, zidovi, črta trka in vožnja so enaki (`points`, `walls`, `stranske`, `dem`, `lc`, `far` v `js/tracks/kildare.js` brez razlike).

- **Popis 9, stavbe 60–140 m:** dodanih 7 stavb po obrisih OSM (poti 88611295, 88611318, 1323583463 levo ob 67–82 m, 77–129 m od osi; 102640490, 102640508, 102640516, 102640519 levo ob 881–1011 m, 121–136 m od osi). `tools/kildare/build.py --osm-bld` jih zapiše v `tools/kildare/extra.json` (`bld`), gradnja jih doda v `sk.bld` (zdaj 18). Višin OSM nima: 3, 4,5 ali 7 m po tlorisu, kot pri bližnjih. V pogledu za avtom so na robu slike ali zunaj nje.
- **Popis 4, živali:** vsa mesta skupnega `js/world-zivali.js` (do ~30 m od osi) ležijo znotraj meje prizorišča (OSM 86127389), zato so konj, govedo in ovca umaknjeni s seznama proge (`zivali.a`: lisica, zajec). Govedo levo ob 950 m ni več.
- **Popis 10:** mrtvi prvi ključ `comm` (prepisan z drugim) je odstranjen iz predloge v `build.py`; besedila v igri so enaka.
- **Gradnja:** `build.py` ohrani ročno dodani blok `stranske` (prej ga je nova gradnja izbrisala).
- **Samo zapisano:** kombi ob notranji ograji (~140 in ~650 m desno) in poltovornjak na asfaltu druge postavitve (~300 m desno): skupna koda, #1719. Stika servisnih poti desno pri 215 in 245 m segata pod ograjo (ograj ta faza ne spreminja). Popis 8 (raba tal nad 150 m) ni narejen.
- **Meritev** (`node tools/robot.mjs kildare`, telefon, en krog): največ 145 klicev risanja, 530 tisoč oglišč; prej 145 in 531. Pari zdaj/potem na 13 mestih: razlika 0,01–0,59 % slike (živali in drobni predmeti ob njih).

Vprašanja (slike: veja `slike/kildare-faza-2`, mapa `kildare-faza-2/`; odgovori v »Tretji fazi«):

1. **Vrata v ograji** (OSM `barrier=gate`: 35 m levo, 16 m od osi; 838 m levo, 36 m od osi; slika `v1-vrata-prodisce-820m.png`). a) ograja ostane cela (priporočeno, dokler seja trkov ne konča ograj); b) vrata v ograji po predlogi (OSM ima samo točko, videza ne).
2. **Prodišče** (OSM 893740879, levo ob 838–853 m, od 49 m od osi; ista slika). a) ploskev proda po obrisu OSM v barvi makadama (priporočeno; barva je domneva); b) ostane trava.
3. **Konec asfalta drugih postavitev ob ograji kroga** (desno ob 750–820 m in ob 900 m; sliki `v3-konec-asfalta-900m.jpg`, `v3-konec-asfalta-750-820m.jpg`): rob je nazobčan. a) raven rez pol metra pred ograjo v `kdRace` (priporočeno); b) ostane.

## Tretja faza: odgovori uporabnika (23. 12. 2026)

Postopek in odgovori: #1627, komentar 7997443878. Slike pred in po: veja `slike/kildare-faza-3`, mapa `kildare-faza-3/`.

- **Konec asfalta drugih postavitev (`asfalt-rob`):** asfalt, makadam in robne črte se končajo v ravni črti pol metra za ograjo kroga; kjer je ograja v loku, se črta lomi le toliko, da ostane 0,3–1,5 m od nje (`kdCut` v `js/world-kildare.js`). Nazobčan je bil zato, ker je konce prekrivala travna bankina skupnega graditelja (do 3,2 m za ograjo); poti ležijo zdaj nad njo (`kdFloor`). Rob trka je enak (primerjava po vsem krogu).
- **Prodišče (`pesek`):** ploskev po obrisu OSM 893740879 (`natural=shingle`, 3404 m², levo ob ~838–853 m, od 49 m od osi), `sk.prod`, riše `kdShingle`. Barva makadama je domneva. V pogledu za avtom je vidna kot ozek rjavkast pas zgoraj levo pri ~820 m. Rob trka je enak.
- **Ograja pred zidom boksov (`ograja-916`), rob trka se premakne:** desno se zoži na 48 m namesto na 20 m (`def.walls`, zid v dveh delih, ker zoženje vnosa velja za oba konca). Bližje je od 889 do 933 m. Metrov od roba asfalta, prej → zdaj: 901 m 9,3 → 7,6; 909 m 11,6 → 7,0; 917 m 13,1 → 5,1 (največ, 8,0 m manj); 925 m 7,9 → 2,7; 931 m 2,6 → 1,5. Leva stran, zid 1,2 m od ceste in njegov konec za črto so enaki.
- **Vrata (`vrata`):** ograja ostane cela, dokler ni končano delo na trkih z ograjami.
- **Ploščad pred garažami boksov (iz #1081):** beton pred vrati sledi tlom v kosih po 2 m, 5 cm nad njimi (`kdBuildings` v `js/world-kildare.js`, vrsta 4). Prej je bil ena ravna plošča v višini najvišjega vogala in je zakrivala spodnji del vrat. Os, ograje in rob trka so enaki. Boksi za postanke iz #1081 niso preneseni.
- **Opis v meniju:** dolžina 1,1 km (naša črta 1,14 km) namesto 1,2 km.
- **Meritev** (`node tools/robot.mjs kildare`): največ 148 klicev risanja, 552 tisoč oglišč; prej 145 in 530. Potreben golden: `kildare` (ni osvežen).
