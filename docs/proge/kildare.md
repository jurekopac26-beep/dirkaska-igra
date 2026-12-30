# Kildare, Irska

[← Vse proge](../../README.md#proge) · proga `kildare` (`js/tracks/kildare.js`, okolica `js/world-kildare.js` na skupnem graditelju `js/world-rbring.js`; načrt v [`docs/nove-proge-1-0.md`](../nove-proge-1-0.md), linija A5)

Kratka proga za reli kros na dirkališču v grofiji Kildare (irsko Cill Dara) na vzhodu Irske, severozahodno od mesta Naas, med pašniki in živimi mejami ravnice: **1,1 km** (1.141 m na naši črti; pravi krog 1,2 km), asfalt in makadam, v smeri urinega kazalca, **8 krogov**, s 13 boksi za postanke (v običajni dirki jih tekmeci ne potrebujejo, glej »Boksi za postanke«). Izvenserijska proga med prvimi 11 novimi progami za različico 1.0. Proga je skoraj ravna (vse višine v 3,8 m, naklon do 3,4 %), zato šteje zavitost: ~730° na kilometer, dve lasnici.

- **Krog:** s ciljne ravnine na makadam v **dvojni desni na makadamu** (~130°), nazaj na asfalt v **hitri levi**, **južna ravnina**, ostra **zahodna lasnica** (desno, ~120°, najožji ovinek, polmer ~10 m), povezava navkreber v **ostri desni**, **levi na makadam**, **makadamska ravnina** po zahodni strani, **severna lasnica** (desno, ~115°) nazaj na asfalt in **ciljna ravnina**.
- **Postavitev in smer:** krog je v postavitvi in smeri, kot ju ima OSM (enosmerne poti reli krosa z deli dirkališča); novejša postavitev reli krosa vozi v nasprotni smeri in je OSM še nima. Brez jokerja: vsak krog je enak.
- **Cesta in makadam:** cesta široka 11 m; makadam (`def.surf`) od ~58 do 130 m (dvojni desni) in od ~582 do 817 m (od levega na makadam do severne lasnice), na njem brez robnikov in z manj oprijema, drugod asfalt z rdeče-belimi robniki. Izletne cone so trava (`noGravel`: brez peščenih pasov ob makadamu); ograje na notranji strani 3,5 m od roba asfalta, na zunanji 5,5 m (na 89 % kroga več kot 3 m). Na notranji strani petih ostrih ovinkov so ograje bližje (2–14 m, `def.walls`), da se nikjer ne prepognejo vase; zid boksov 1,2 m od roba ciljne ravnine.
- **Ob ciljni ravnini:** desno za zidom boksov boksarska steza z belimi črtami (iz OSM, s postanki), za njo vrsta garaž (120 m, zelen rob strehe, rolo vrata) in stolp ob ciljni črti (13,5 m, zastekljen vrh); levo tribuna ob dvojnem desnem (ena ravna stavba postrani, 42 × 13 m, po obrisu iz OSM, 48–70 m za črto; brez napisa), tik pred njo **brv čez progo** (46 m za črto, s stopnicami na obeh straneh). Gledalcev ob cesti je malo (`fewFans`), brez letalskega mitinga (`air` false: klubsko dirkališče).
- **Okolica (do ~60 m od ceste):** ceste drugih postavitev dirkališča iz OSM (28 kosov, tudi deli poti kroga, ki jih krog ne prevozi; široke 11 m kot naša cesta, ker OSM nima širine ne pasov, po izbiri uporabnika 23. 11. (b, ne ožje 8,2 m); asfalt z belimi robnimi črtami, makadam čez južno ravnino), regionalna cesta in servisne poti po prizorišču do 250 m od ceste po merah iz OSM (`js/world-kildare-obcestje.js`, 24 kosov, 2,8 km: regionalna cesta 6,5 m z dvema pasovoma in sredinsko črto; 23 servisnih poti 3,6 m: tri z oznako asfalta v OSM kot asfalt, brez oznake podlage kot svetel makadam, predpostavka, ena neutrjena kot zemlja), stavbe depoja in dve hali (OSM); daljnovodi iz OSM (220 kV, 110 kV in trije nižji; jekleni stebri in leseni drogovi, kot jih ima OSM; najbližji 65 m od proge); žive meje po pravih poteh iz 1-m karte višine krošenj (Meta in WRI; `js/world-kildare-meje.js`, `tools/kildare/meje.py`: 37 mej, 1,2 km, 51–250 m od proge; nizko telo gloga in črnega trna 1,4–3,5 m visoko, do 3 m široko; OSM jih ob progi nima; ceste OSM in stavbe ostanejo proste), v njih jesen in javor, smreke v nasadih; pašniki v irskih zelenih tonih, vlažne kotanje, polja; kmetija z belo hišo pod skrilasto streho in sivim skednjem; lisica, zajec, konji, krave in ovce. Zastave Irske na drogovih, transparenti z zemljepisnimi imeni (KILDARE, CILL DARA, ÉIRE, IRELAND, NAAS, CARAGH, LEINSTER).
- **Dlje od ceste** (poceni za telefon): teren iz višin s pašniki, polji in gozdom po rabi tal; **obzorje** v 10 kolobarjih po 180 smeri do 11,5 km (`def.far`): ravnina na 70–130 m, hrib zahodno-jugozahodno (208 m, 8,5 km), vse v meglici. Obzorje riše `API.rsFar` iz `js/world-riverside.js` (testna proga, ki gre v izbris; kot pri Pembreyju naj ob izbrisu Riversida `rsFar` gre v skupno datoteko).
- **Table razdalj pred ovinki** (300, 200, 100 m; `tableEnkrat` v `js/world-kildare.js`): en niz na ovinek in nobene table čez vhod v drug počasen ovinek; ostane 5 od 12 tabel skupnega graditelja.
- **Imena:** samo zemljepisna (grofija, mesto, vas, pokrajina, država) in opisna. Ovinki, ki so v resnici poimenovani po podjetjih, trgovini, znamki pnevmatik in osebah, imajo opisna imena; imena dirkališča, oseb, podjetij in prireditev v igri ni.
- **Približki:** sredinska črta je iz enosmernih poti reli krosa na OSM; trije ostri ovinki, kjer se dve poti stikata v točki, so zaobljeni z lokom (polmeri 9–12 m), vozlišča zglajena (Gauss 5 m), zato je naša črta 1.141 m; višine so iz satelitskega modela, od katerega sta odšteti višina krošenj in stavb, zglajene; višine stavb so ocenjene, kjer jih OSM nima; drevesa so po rabi tal, ne po pravih legah; garaže in stolp so generični (stavbe OSM tam so samo njihova lega in velikost).
- **Meni:** maketa terena `assets/tracks/kildare.webp` in `kildare-rain.webp`, zastava Irske `assets/flags/ireland.svg` (narisana za igro), obris Irske na globusu iz Natural Earth (`tools/menu-globe.mjs`, `SUBUNITS`), video ovinka pri dvojnem desnem na makadamu (`tools/menu-corners.json`, `assets/maps/corner-kildare.*`).
- **Obcestje, skupina B (P122, 4. 12. 2026):** ni podatkov v OSM. API `/api/0.6/map` (6 kosov ob krogu) na dirkalnih poteh kroga nima prehodov, stopov, »daj prednost« ali prometnih znakov (samo zapornica ~16 m od proge); zaprto dirkališče brez naselja. Cestnih robnikov, znakov, smernikov in puščic zato ni.
- **Viri:** © OpenStreetMap (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021, višina krošenj Meta in WRI, Natural Earth (glej »Zasluge« v `README.md`). Orodji: `tools/proga-podatki.py` (nastavitve `tools/kildare/config.json`) in `tools/kildare/build.py` (`--osm`: dodatki iz OSM, daljnovodi, ceste drugih postavitev in brv).
- **Test:** `tests/kildare.test.js` (ime, dolžina, smer in zavitost, največ tekmecev, ovinki po vrsti in smeri, najožji polmer, višine in strmine, makadam, boksi in zid boksov, izletne cone brez prepogibov, okolica in obzorje, dirka v suhem in v dežju).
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
- **Nočna svetloba (25. 12. 2026, izbira uporabnika A, #2308; od 28. 12. s skupnim `floodLook.band`):** namesto svetlih lis pod stebri enakomeren, mehak pas vzdolž proge. `floodLook = { band: [170, 19.8], k: 1.6, off: 0.12 }` v `js/world-kildare.js`: lisa vsakega stebra je vzdolž ceste dolga 170 m in počez 19,8 m, sosednje se prekrivajo. Pas osvetli barvo asfalta samega, zato je temnejši in manj rumen od prvotno izbranega videza A (ta je potreboval svoje stikalo `along` v `js/render.js`, ki ga ni več); **uporabnik je 28. 12. 2026 izbral temnejšo cesto, kot je zdaj** (`docs/slike/vprasanja-447/kildare-noc-B.webp`; prej `kildare-noc-A.webp`), svetli pas odpade. Ob tribuni 38 m za štartom stoji steber več (za ograjo). Položaj in vrsta svetilk v virih nista znana (predpostavka, kot prej).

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
- **Ploščad pred garažami boksov (iz #1081):** beton pred vrati sledi tlom v kosih po 2 m, 5 cm nad njimi (`kdBuildings` v `js/world-kildare.js`, vrsta 4). Prej je bil ena ravna plošča v višini najvišjega vogala in je zakrivala spodnji del vrat. Os, ograje in rob trka so enaki. Boksi za postanke iz #1081 takrat niso bili preneseni (glej spodaj).
- **Opis v meniju:** dolžina 1,1 km (naša črta 1,14 km) namesto 1,2 km.
- **Meritev** (`node tools/robot.mjs kildare`): največ 148 klicev risanja, 552 tisoč oglišč; prej 145 in 530. Potreben golden: `kildare` (ni osvežen).

## Boksi za postanke (23. 12. 2026)

Odločitev uporabnika O-23-19 (kartica `boksi-kildare`, možnost B »Z boksi«). Os, širina in dolžina proge, `def.walls` in fizika vožnje so enaki.

- **Steza:** po boksarski stezi iz OSM desno ob ciljni ravnini (`def.pit`, sredina 11,7 m od osi), od 916 m do 34 m za črto. 13 boksov po 10 m pred garažami (`pitRow`), igralčev je sedmi po vrsti (1021 m; v #1081 peti, a je od uvoza do njega premalo poti, da se kamera postanka obrne na bok). Plitva ploščad (`pitApron` 3,6 m), ker so garaže po OSM 12,15 m za zidom boksov.
- **Uvoz in ograja `ograja-916`:** ograja ostane na izbranem mestu, odprta je samo tam, kjer jo steza prečka (od 914 m naprej, dokler steza ni za zidom boksov). Pred odprtino je takšna, kot jo je izbral uporabnik; med 914 in 933 m premaknjenega dela ni več, ker tam pelje steza. Uvoz je dolg 35 m (od 916 m), zid boksov se začne pri 935 m. **Odločitev »kildare-uvoz-boksi« A »Kot prej« (uporabnik, 24. 12. 2026):** poskus z ograjo, odmaknjeno na 14 m od roba asfalta (891–933 m), in z 18 m dolgim uvozom tik pred zidom (commit 19fa24e25) je v celoti razveljavljen; `def.walls` in `def.pit` sta spet taka kot 23. 12.
- **Izvoz:** steza se konča pri 34 m (v #1081 pri 50 m), sicer konec zidu boksov seže čez njen notranji rob. Navadna desna ograja in desni robnik sta na izvozu odprta.
- **Videz:** garaže in stolp ostanejo iz OSM (`pitOwn`, `pitF` v `js/world-kildare.js`), skupni graditelj doda ploščad, črte, označena mesta in ekipe. Noga startnega portala stoji na zidu boksov, ne ob robu steze (`gantryPit`).
- **Boksi brez garaže (24. 12. 2026, po pregledu):** vrsta garaž po OSM sega od 216 do 102 m pred črto, boksi pa od 185 do 55 m pred črto. Zadnjih pet boksov (sredine 100, 90, 80, 70 in 60 m pred črto; s ≈ 1036–1086 m) zato za seboj nima stavbe (peti od zadaj jo ima samo na prvih 3 m). Tam ni več barvnega pasu ekipe, ki je prej visel v zraku, in ločilne črte boksov se končajo na robu ploščade (prej so segale 5,3 m naprej čez pot na travo). Nastavitev `pitGaps: [[-102, -55]]` v `js/world-kildare.js`; v skupnem graditelju (`js/world-rbring.js`) velja to samo skupaj s `pitOwn`, zato so Batangas in druge proge enaki. Boksi, ekipe, table ekip, steza, ograje in rob trka so enaki. Sliki pred/po (m 1040 in 1070) nista shranjeni v repozitorij. Test: `tests/kildare.test.js` (boksi brez garaže po obrisu stavbe).
- **Pasovi, stena in stebri na pročelju (25. 12. 2026, #2308):** stavba garaž iz OSM stoji 68° poševno, skupni graditelj pa je pasove ekip, igralčevo steno in stebre postavil vzporedno s stezo, zato so viseli 6 do 86 cm pred pročeljem. `kdPitGar` (`LK.pitGar` v `js/world-kildare.js`) jih položi na resnično pročelje: pas na steno nad vrati, igralčevo steno na rolo vrata, stebra vmes, vse v smeri stavbe (`gar.dir`, `crGarSlab` v `js/render.js`). Druge proge kavlja nimajo in so enake. Os, širina, trki in fizika so nespremenjeni. Test `tests/browser/garages.test.mjs`: `GAPS` `kildare: 5`, prag 5 cm ostane; žarki zdaj uporabijo lastno kroglo geometrije palic (krogla ekipe za izrez pogleda je pri boksih daleč od izhodišča sveta skrila vse palice).
- **Meritve (12 tekmecev):** 8 krogov v suhem, 5 dirk: nihče ne gre v bokse, vsi končajo, brez trka ob ograjo; v dežju, 2 dirki: 1–2 tekmeca zavijeta zaradi poškodbe. 16 krogov v suhem, 6 dirk: vsak tekmec en postanek, vsi končajo, brez trka ob ograjo pri boksih, nihče ne obtiči; v dežju, 3 dirke: 1–2 postanka, en dotik ograje ob uvozu (4,1 m/s). 24 krogov v dežju, 1 dirka: 2–3 postanki, vsi končajo, en tekmec se dotakne ograje ob uvozu (8,3 m/s), en čaka 6,9 s ob zasedenem sosednjem boksu in nato odpelje. Čas kroga na prazni progi brez goriva je enak kot prej (suho 37,608 s, dež 44,892 s), medalje enake. Z vklopljenim gorivom je krog v suhem 0,06 s počasnejši (37,667 → 37,725 s): gorivo velja samo na progah z boksi in njegova teža se zdaj pozna.
- **25 tekmecev (največ):** postavitev A »Kot prej«, meritev 24. 12. 2026: 16 krogov, gorivo vklopljeno, semena 1–14, suho in dež, skupaj 28 dirk. Vsi končajo (26 od 26 v vsaki dirki) in nihče ne obtiči. Ograje ali zidu ob uvozu (od 876 do 961 m) se kdo dotakne v 13 od 28 dirk, največ enkrat na dirko: v suhem 6 dotikov v 6 dirkah (do 14,3 m/s), v dežju 7 v 7 (do 14,5 m/s); skoraj vsi so tekmeci na poti v bokse, pri 907–922 m. V sami stezi ob boksih je v suhem 32 dotikov v 10 dirkah (do 7,1 m/s), v dežju nobenega. Vsi peljejo naprej in normalno ustavijo. Poskus z odmaknjeno ograjo (19fa24e25) je imel ob uvozu manj dotikov (11 v 11 od 56 dirk, prej 53 v 34; druga metoda štetja, zato številke niso neposredno primerljive s to meritvijo); uporabnik je izbral postavitev A. Začetna klančina narisanega zidu boksov sega v odprtino steze (`PITJOIN_ONLY=kildare node tests/browser/pitjoin.test.mjs`: 4 kosi pri 939 m); Kildare ni na seznamu tega testa (ni popravljeno).
- **Znano:** tekmeca z istim boksom (12 boksov za tekmece: `i` in `i + 12`) se v boksu lahko prekrivata, ker zasedenost preverja samo ena od poti v `js/core.js`; pri 25 tekmecih se je to zgodilo v vseh 12 merjenih dirkah (ni popravljeno).
- **Predpostavke:** vir za boksarsko stezo je OSM, za postanke v reli krosu vira ni (izbira uporabnika).
- **Poraba** (`node tools/robot.mjs kildare`): največ 168 klicev risanja, 570 tisoč oglišč (24. 12. 2026, postavitev A); pred boksi 148 in 552. Potreben golden: `kildare` (ni osvežen).

## Videz po odprtih virih (25. 12. 2026)

Naročilo uporabnika 25. 12. 2026 (#2308): čim bolj podobno resničnemu kraju. Os, širina, `def.walls`, vožnja in kamere so enaki. Vir za lege in obrise: OSM, znova prenesen 25. 12. 2026 (© OpenStreetMap contributors, ODbL 1.0); za drevesa karta višin krošenj (Meta in World Resources Institute, CC BY 4.0). Oboje je že v »Zaslugah«.

- **Stavbe:** vseh 18 ima par v OSM z isto dolžino in širino (razlika do ~0,1 m); ena (w88611295, 71 m od proge) je v OSM v obliki črke L, v igri pravokotna. Hiše in hale imajo zdaj podstavek, dvokapno streho z napuščem, vrata in okna (`kdHouse`), stolp svoj pravi desetkotni obris in 4 nadstropja (`kdTower`, OSM w88611275), hala ob njem okna in rob strehe (`kdHall`, w88611304), garaže streho v ploščah po 2 m. Oblika streh, vrata, okna, barve in višine so **domneva**: OSM jih nima.
- **Rob makadama:** prvih 2–5 m trate ob makadamu mehko preide v barvo prahu (`kdVerge`), prej je bil rob oster kot rez. Domneva, vira za bankine ni.
- **Trata:** pasovi košnje šibkejši (`mow` 0,6 → 0,35). Vira ni; vprašanje za uporabnika.
- **Drevesa do 150 m od proge:** samo tam, kjer jih ima karta krošenj, in tako visoka kot v njej (`KD_CROWNS`, 65 celic po 10 m iz `tools/kildare/chm.png`): 34 dreves in 31 parov nižjega rastja, 3–12 m. Prej so stala po rabi tal, 13–22 m visoka, tudi smreke. Najbližji je pas levo od ciljne ravnine (1073–1140 m in 0–14 m, 15–45 m za ograjo), ki ga prej ni bilo. Vrste v virih ni: listavci po popisu mej 2022, oblika krošenj je na oko.
- **Parkirani avtomobili** levo pri 250–390 m: prvi dve vrsti v polni obliki (okna, luči), tretja lahka.
- **Preverjeno, v igri že prav:** v OSM do 300 m od proge ni nobene žive meje, ograje, zidu, gozda, vode ali svetilke (najbližji gozd 335 m, ograja 382 m, stebri z lučmi 504 m); odprtost ob progi je resnična. Stebri z lučmi ob progi so v igri zaradi nočne vožnje, vira nimajo. Vrata v OSM so pri 36 m (10 m levo) in 841 m (31 m levo); ograja ostane cela po odločitvi uporabnika.
- **Ograja pred hišami (odgovor 690 z dne 25. 12. 2026, rob trka se premakne):** jeklena ograja desno pri 526–566 m je tekla skozi štiri hiše (njihovi vogali so 17,7–19,8 m od osi, ograja je bila 19,5–24,4 m), zdaj teče 1,0–3,5 m pred njimi (`def.walls`, vnos `[528, 566, 1, 11, 6]`; 530–562 m: 16,5 m od osi). Črta se spremeni samo med 522 in 572 m. Avto, ki zapelje naravnost vanjo, se ustavi prej: 2,8 m pri 530 m, 6,0 m pri 546 m, največ 7,7 m pri 562 m; pred 522 m in po 578 m enako kot prej. **Časi dirk so enaki:** 96 dirk (24 semen po 2 kroga, 6 po 8 krogov, težavnost 2, sam na progi; suho in dež), 1488 vrednosti, 0 razlik. Snov ograje je po vseh vzorcih ista kot prej (beton z mrežo do 532 m, naprej jeklo), zato se odziv na trk in `js/data/ograje.js` nista spremenila. Druga koča redarjev je prej stala pri 560 m za zadnjo hišo in bi bila zdaj v njej, zato stoji na travi pri 636 m (`kdPosts`; mesto je domneva).
- **Meritve, prej → zdaj:** `tools/robot.mjs` največ 168 → 169 klicev risanja in 570 → 590 tisoč oglišč; `perf.test.mjs` (telefon) 221 → 222 klicev (največ 251 → 251) in 599 → 617 tisoč oglišč (največ 648 → 669). `tests/kildare.test.js`: enaki časi in enak zmagovalec kot prej. Potreben golden: `kildare` (ni osvežen).
- **Slike prej in potem:** veja `slike/kildare-videz-2512`.


### Drugi krog (26. 12. 2026)

Naročilo uporabnika (#2308, vprašanje 689, 25. 12. 2026): »Naredi še bolj podrobno (trava, drevesa, hiše), nato nove slike.« Os, širina, podlage, vožnja in kamere so enaki; premaknjena je samo ograja pred hišami (zgoraj, odgovor 690). Vse je v `js/world-kildare.js`, žive meje v `js/world-kildare-meje.js`. Slike za travo, liste in stene nariše koda sama (en skupni atlas 1024 × 1024, na telefonu 512); fotografij ni.

- **Trava** (`kdGround`, `kdTrava`): tla z bilkami in šopi (512 točk na 7,7 m) namesto pikčaste ploske teksture; na njih šopi z izrezanimi listi, ob vznožju ograj višji, z razdaljo prehajajo v ton trate. Na makadamu, asfaltu in poteh jih ni. Trdih krp in temnih stožcev na trati ni več; ob makadamu ostane vsaka druga (odločitev 23. 12.). Cvetje (marjetice, detelja, zlatice) je domneva.
- **Drevesa** (`kdTreeGeo`, `kdLeafMat`): deblo, veje in krošnja iz izrezanih listov jesena in gloga. Mesta in višine so iz karte krošenj kot prej. Jesen je v popisu živih mej okrožja Kildare (2022) polovica dreves; vrsta in oblika posameznega drevesa sta domneva.
- **Žive meje**: listi gloga na strani proti progi in na vrhu, temna notranjost. Mesta, višine in širine so iz karte krošenj (Meta, World Resources Institute) kot prej; v OSM jih ob progi ni. Glog je po popisu 2022 v 88,2 % mej okrožja. Redka mesta in svetlejši grmi so domneva.
- **Hiše** (`kdHouse`, `kdTower`, `kdHall`): omet s podstavkom in sledmi dežja, okna z okvirji, zavesami in kamnitimi policami, barvna vrata s pragom, streha iz skrila z žlebovi in odtoki, dimniki z glinastimi nastavki; stolp s pasovi oken in senčili, garaže z rolo vrati. Obrisi in višine so iz OSM kot prej; odprta streha pri 242 m (`building=carport`) ostane odprta na stebrih, hala pri 1050–1064 m ostane po svojem obrisu z ravno streho (oboje riše `js/world-realizem15.js`). Vzor je državni popis stavbne dediščine (National Inventory of Architectural Heritage, okrožje Kildare: [11900808](https://www.buildingsofireland.ie/buildings-search/building/11900808/carbury-county-kildare), [11811033](https://buildingsofireland.ie/buildings-search/building/11811033/sallins-county-kildare), [11817086](https://www.buildingsofireland.ie/buildings-search/building/11817086/chapel-lane-kildare-kildare-kildare)): pritlične hiše z dvokapno streho iz skrila ali pločevine, ometane stene, kamnite police, opečni ali ometani dimniki. Prebrani so samo izvlečki iz iskanja, slike niso uporabljene. To so značilne hiše okrožja, ne hiše ob progi: da so take tudi te, je domneva, prav tako barve, naklon strehe in razpored oken.
- **Letni časi:** pozimi sneg na trati, strehah, policah in listih; jeseni bolj olivna trata in obarvane krošnje.
- **Stopnje podrobnosti:** na telefonu (NIZKA) ni lastnih šopov in listov na živih mejah, atlas je manjši.
- **Poraba, prvi krog → zdaj:** telefon (`perf.test.mjs`) 222 → 206 klicev risanja (največ 251 → 232) in 617 → 591 tisoč oglišč (največ 669 → 640); srednja stopnja (`--h0`) največ 318 → 298 klicev in 971 → 960 tisoč oglišč, visoka največ 315 → 292 in 968 → 960 tisoč; `tools/robot.mjs` največ 161 → 146 klicev in 597 → 550 tisoč oglišč. Lastnih tekstur je 9; ob odhodu s proge se sprostijo vse, ob ponovnem obisku jih ni več.
- **Slike:** izhodišče, prvi krog in zdaj na istih mestih: veja `slike/kildare-videz2-2512`. Potreben golden: `kildare` (ni osvežen).

### Tretji krog (27. 12. 2026): svetloba, sence, drobni detajli

Tretja stopnica lestvice (#2308). Os, širina, višine, podlage, vožnja, ograje, kamere in odtenek trave so enaki; vse je v `js/world-kildare.js`, brez novih tekstur in brez novih fotografij.

- **Obrabljena trava ob robnikih** (`kdVerge`): ob robnikih in malo pred njimi ter za njimi, kjer kolesa zapeljejo čez rob, je v prvem metru do dveh zemlja, v neenakomernih lisah. Domneva po splošnem videzu dirkališč.
- **Senca ob vznožju ograj**: tla na obeh straneh ograje so ob njej temnejša, prehod je mehak.
- **Garaže** (`kdGarEnds`): konca in zadnja stena iz valovite pločevine s podstavkom, na koncih vrata z lučjo in okno, odtočne cevi, na strehi prosojne plošče, zračniki in sledi rje; ob vznožju pas gramoza (`kdFoot`), ob steni temen. Obris in višina sta kot prej (OSM), podrobnosti so domneva. Na strani vrat ni nič novega, ker tam visijo table igre.
- **Hala in hiše**: gramoz ob hali in odtočne cevi, temnejši notranji rob poti ob hišah.
- **Sosednje steze dirkališča** (`kdRace`): sredina asfalta je temnejša od gume, robova sta v starem tonu. Kjer se dve stezi prekrivata, temnejšega pasu ni, da ni vidnega šiva.
- **Hišici sodnikov** (`kdPosts`): streha s previsom, vrata, okna, stopnica, gasilna aparata, zabojnik.
- **Čas sličice, telefon (NIZKA)**, stoječ avto, 480 × 270, obe različici izmenično na istem stroju, mediana v ms, prej → zdaj: 0 m 104,9 → 103,6; 550 m 141,9 → 138,5; 700 m 104,5 → 106,5; 900 m 110,8 → 110,8 (prva meritev 123,8 → 126,2). Razlika je v šumu.
- **Poraba:** nobenega novega klica risanja in nobene nove mreže (231), oglišč je do 10 tisoč več. Prej → zdaj: telefon (`perf.test.mjs`) povprečno 205 → 205 klicev in 598 → 606 tisoč oglišč (največ 680 → 690); srednja stopnja (`--h0`) največ 295 → 295 klicev in 1001 → 1011 tisoč oglišč, visoka največ 291 → 291 in 1008 → 1018 tisoč. Meja 900 tisoč je na najbolj polnem mestu presežena že od prej (povprečje 843 tisoč).
- **Slike** prej in zdaj na istih mestih: veja `slike/kildare-2712`. Potreben golden: `kildare` (ni osvežen).

### Popravek hitrosti na telefonu (NIZKA, 28. 12. 2026)

- **Vzrok:** senčilnik tal (`kdGround`). Tla so na telefonu večji del slike, na vsak piksel pa so se računali šest šumov, dve branji teksture in relief. Z izklopom tal se je pokazala skoraj vsa razlika do `main`; drevesa, žive meje in hiše so v šumu. V meritvi tretjega kroga (zgoraj) se to ni videlo, ker je bila primerjana z drugim krogom, ki je to že imel.
- **Popravek, samo NIZKA:** isti šumi so enkrat vnaprej narisani v majhno sliko (512 × 512, 2 m na točko, `kdNoisePix`), drugega branja trave in ostrenja pod kotom (`anisotropy`) ni. Srednja in visoka stopnja imata senčilnik kot prej (visoka: vseh 8 primerjanih slik do piksla enakih).
- **Čas sličice** (NIZKA, 844 × 390, stoječ avto, kamera za avtom, izmenično, mediana, programski izris): `main` → pred popravkom → zdaj v ms: 0 m 115,6 → 159,8 → 123,4 (+7 %); 550 m 146,6 → 215,8 → 157,3 (+7 %); 700 m 115,2 → 167,0 → 123,2 (+7 %); 900 m 121,4 → 170,9 → 127,7 (+5 %). Dež: +7, +6, +5, +7 %. Na pravem telefonu ni merjeno.

### Četrti krog (28. 12. 2026): značaj kraja

Četrta stopnica lestvice (#2308): slabo odcedna tla in spremenljivo oceansko vreme (`docs/proge/kildare-raziskava.md`, »Tla« in »Podnebje«). Os, širina, višine, vožnja, ograje in kamere so enaki; brez nove teksture, mreže in klica risanja.

- **Vlažne kotanje** (`kdDol`, `kdMokro`): kjer je teren po višinah proge (`def.dem`) več kot 0,35 m nižji od povprečja okolice (7 × 7 celic, 48 m na vsako stran), je trava temnejša in bolj olivna, v dežju so vmes še blato in luže z barvo neba (v suhem jih ni, glej »Mlake v travi«), nekaj malih je takrat tudi na trati ob progi. Drugod sledijo istim vlažnim lisam kot ločje. Kotanje se začnejo 1,5 m za ograjo; v njih so šopi ločja višji in temnejši. Najbolj vidno levo pri 200, 470 in 950 m. **Lega kotanj je iz višinskega modela; kako mokre so in obrisi luž so domneva.** Barja ni.
- **Sence oblakov** (`cloudTh` 0,08 → 0,2, privzeta vrednost igre): domneva po opisu podnebja.
- Pozimi luž ni (sneg). Luže so samo videz, na vožnjo ne vplivajo.
- `tools/kildare/build.py` je spet usklajen s `js/tracks/kildare.js` (`crewShadow`, `look`, `cloudTh`, `lawn`).
- **Čas sličice** proti `main` 35b6786 (844 × 390, 13 mest, suho in dež, izmenično, mediana, programski izris): NIZKA −23 do −1 %, SREDNJA −15 do +8 %, VISOKA −12 do +10 %. Najpočasnejše je 1025 m: v ponovitvi z 21 krogi +10 % (VISOKA suho in dež, SREDNJA dež). Tretji krog je tam enako počasen (122,0 in 122,1 ms), četrti časa ne doda; velik del razlike so ekipe v boksih. Na pravem telefonu ni merjeno.
- **Slike:** veja `slike/kildare-2712`, mapa `kildare-2812-znacaj`. Potreben golden: `kildare` (ni osvežen).

### Popravek boksov (28. 12. 2026)

- **Napaka:** sosednja steza dirkališča (`kdRace`) je ležala 3 cm nad asfaltom boksov in se prebijala skozenj: temne zaplate, prekinjene in podvojene bele črte.
- **Popravek:** steza se konča ob robu asfalta boksov (`kdPitOut`, `kdCut`); boksi, ograje, drevesa in vožnja so enaki.
- **Čas sličice** proti `main` 88f0078 (844 × 390, 1000 in 1025 m, kamera za avtom 1,4, izmenično, mediana, programski izris), SREDNJA in VISOKA, suho in dež: 1000 m do +5 %, 1025 m do +10 % (»Normalno«, polne sence, dež). Prvi zagon na SREDNJI (9 krogov) je tam pokazal +18 %, ponovitev s 25 krogi +8 % (po parih +10 %). NIZKA ni ponovno merjena.
- **Slike:** veja `slike/kildare-2712`, mapa `kildare-2812-boksi`. Potreben golden: `kildare` (ni osvežen).

### Mlake v travi (28. 12. 2026)

- **Napaka:** v suhem so bile v vlažnih kotanjah (najbolj levo pri 950 m) vidne sive mlake.
- **Popravek** (`kdGround`): blato in mlake se računajo samo v dežju; v suhem ostane temnejša, olivna trava. V dežju so enake kot prej. Nič novega se ne riše.
- **Hitrost v dežju** (`kdTrava`): travni šopi se v dežju rišejo četrtino bliže (do ~46 m namesto 62 m); na slikah pri 100 in 950 m razlike ni videti.
- **Čas sličice** proti `main` 88f0078 (480 × 270, 100, 1000 in 1025 m, kamera za avtom 1,4, štiri nastavitve, suho in dež, izmenično, 7 krogov, mediana, programski izris): NIZKA −17 do −4 %, SREDNJA −3 do +7 %, VISOKA −1 do +9 %. Pri 100 m na VISOKI v dežju z obema cenejšima nastavitvama +4 % (prej +7 do +11 %). Na pravem telefonu ni merjeno.
- **Slike:** veja `slike/kildare-2712`, mapa `kildare-2812-mlake`. Potreben golden: `kildare` (ni osvežen).

### Sedmi krog (29. 12. 2026): deset najšibkejših mest

Pregled slik po 50 m (suho, dež, zima; NIZKA in VISOKA; kamera za avtom). Vse v `js/world-kildare.js`; os, višine, širina, vožnja, ograje in kamere so enaki, brez nove mreže in klica risanja. Kje so poti, dvorišča in sosednje steze, je iz OSM (kot prej); kako so obrabljene in kaj je na njih, je domneva, ne podatek iz vira.

| | Mesto | Prej | Zdaj |
|---|---|---|---|
| 1 | rob makadama (100, 600, 700 m) | bled, rumenkast pas | temnejša, rjava zemlja (`KD_DUST`, `KD_WEAR`) |
| 2 | trata ob makadamu (600, 700 m) | bledi ploski ovali | zaplate samo do 3,5 m od roba (`KD_LISE_W`), razdrobljene na kepe (`kdRobi`); polovica zaplat ostane kot 23. 12. |
| 3 | zemlja v zimi (100, 550, 700 m) | vijoličast in rožnat rob | sivobel, rahlo umazan sneg |
| 4 | poti, dvorišča in sosednje steze v zimi (350, 600 m) | gole sredi snega | zasnežene, tanjše v kolesnicah (`kdPoti`) |
| 5 | makadamske poti v suhem (50, 300, 1100 m) | ploske plošče z ostrim robom | trava leze čez rob, dve kolesnici (`kdPoti`) |
| 6 | šopi v zimi (600, 700 m) | živo slamnati | zamolkli, redkejši |
| 7 | vznožje ograj (50, 300 m) | svetlo zelen, listnat plevel | nižji, ožji, temnejši šopi |
| 8 | mlake v travi v dežju (950 m) | ploske, z ostrim robom | plitev rob, iz katerega gleda trava |
| 9 | trava ob zidu boksov (950 m) | oker pas | temno rjava in zelena |
| 10 | gola zemlja v dežju (100, 600 m) | svetla kot v suhem | temna kot cesta ob njej |

- **Kako:** `kdPoti` enkrat ob gradnji nariše sliko razdalj do roba poti (0,5 m na točko) in jo senčilnik bere; `kdPoti` in `kdRobi` se kličeta po koncu gradnje sveta.
- **Čas sličice** proti osnovi 94e161b7 (640 × 360, kamera za avtom, izmenično, 15 parov na mesto, mediana razmerij, programski izris): NIZKA +1 do +5 % (100, 700, 1000, 1025 m v suhem in dežju; 350 in 700 m pozimi), s cenejšimi sencami +1 do +3 %; SREDNJA 0 do +2 %; VISOKA −3 do +4 %. Pri boksih (1000 in 1025 m) največ +5 %. Na pravem telefonu ni merjeno.
- **Ostaja:** gola površina pri dvorišču ob 300 m ima še trd rob proti trati (levo pred ograjo).
- **Slike:** veja `slike/kildare-k1186-2912`, mapa `k1186`. Potreben golden: `kildare` (ni osvežen).

## Velik zaslon ob startu (K1322, 30. 12. 2026)

- Kildare je prava krožna proga z boksi, v datoteki pa ni imel mesta za velik zaslon, zato je `tests/browser/zaslon.test.mjs` padel (tudi na `main`). Dodano: `zaslon: { d: -7, side: -1, off: 18.6 }` (izbralo `tools/zaslon-mesto.mjs`), v `tools/kildare/build.py` in `js/tracks/kildare.js`. Zaslon stoji na travi levo ob startu, nasproti boksom.
- **Meritev** (VISOKA, 844 × 390, kamera za avtom, 21 tekmecev): od 85 do 10 m pred startom sličice brez žive slike enako kot prej (576 do 645 tisoč oglišč), v vsaki tretji sličici z živo sliko 890 do 954 tisoč in 325 do 422 klicev.
- Slika: `docs/slike/rbring-zaslon-k1322-3012/kildare-zaslon.webp`. Potreben golden: `kildare` (ni osvežen).

### Zaslon pod mejo (K1331, 30. 12. 2026)

- **Mesto:** `zaslon: { d: 16, side: -1, off: 25, cars: 2 }` (prej `d: -7, off: 18.6`): na travi levo, 16 m za črto, med startom in tribuno, nasproti boksom. Na starem mestu je prišel v kadar že 77 m pred črto, kjer je glavna slika najdražja (310 do 319 klicev tudi s poceni živo sliko).
- **Vir:** v OSM so tribuna levo za startom, garaže in stolp ob črti, velikega zaslona ali table pa ne; tudi v javnih opisih ga nismo našli. Da zaslon tam stoji, je domneva.
- **Poceni živa slika** (`cars` v `js/world-zaslon.js`; samo tu, druge proge brez `cars` rišejo kot prej): v njej sta največ 2 avta; mreže, ki v ozkem kadru nimajo ničesar, se izpustijo (slika je na piko enaka); nariše se samo, ko je v kadru sam zaslon; če zanjo v sličici ni prostora (meja 297 klicev, 890 tisoč oglišč), kaže zaslon vsaj 3 s lestvico, potem spet živo.
- **Meritev** (VISOKA, 844 × 390, kamera za avtom, 22 avtov; najvišja sličica z živo sliko): avto stoji, suho 295 klicev in 769 tisoč oglišč, dež 288 in 760 (prej do 428 in 951). Prava vožnja za tekmecem, dva prehoda startne ravnine: suho 247 in 659, dež 297 in 794. V gneči ima že glavna slika do 320 klicev brez žive slike (27 od 299 sličic nad 300); na `main` brez zaslona je v isti vožnji enako (26 sličic, do 317).
- Slike: veja `slike/kildare-zaslon-k1331-3012`. Potreben golden: `kildare` (ni osvežen).

### Gneča na startu pod mejo (K1372, 30. 12. 2026)

- **Združeni kosi sveta** (`kdZdruzi` v `js/world-kildare.js`): navadne mreže z istim materialom, imenom, sencami in vrstnim redom risanja se po gradnji sveta spojijo v večje, 144 jih postane 90. Spoji se vedno par, ki v pogledih kamere za avtom vzdolž kroga (`kdPogledi`, vsakih 10 m, startna ravnina trikrat težja) prihrani največ klicev za najmanj odvečnih oglišč (klic je vreden 4500 oglišč, `KD_KLIC`). Hiše, drevesa, trava, gledalci, zaslon in vse, kar drži drug del sveta, ostanejo sami. Trikotniki, barve, trasa, višine, ograje in trki so enaki.
- **Meritev** (VISOKA, 844 × 390, kamera za avtom, 22 avtov, z zaslonom, 300 sličic od starta, 1 minuta vožnje):

| | klicev največ | sličic nad 300 | oglišč največ |
|---|---|---|---|
| suho prej | 324 | 38 | 820 tisoč |
| suho potem | 289 | 0 | 846 tisoč |
| dež prej | 324 | 42 | 800 tisoč |
| dež potem | 287 | 0 | 832 tisoč |

- **Živa slika na zaslonu** dela kot prej (avto stoji 85 do 0 m pred zaslonom, suho in dež): glavna slika do 216 klicev in 632 tisoč oglišč, živa do 64 in 211 tisoč, skupaj pod mejo 297 in 890 tisoč. Brez zaslona ni posebej merjeno (klicev je lahko samo manj). Če bi združevali močneje (klic vreden 7000), živa slika za oglišča ne bi imela več prostora.
- Slike: veja `slike/kildare-start-k1372-3012`. Potreben golden: `kildare` (ni osvežen).
