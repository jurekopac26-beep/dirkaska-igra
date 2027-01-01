# Lombok, Indonezija

[← Vse proge](../../README.md#proge) · proga `lombok` (`js/tracks/lombok.js`, okolica `js/world-lombok.js` na skupnem graditelju `js/world-rbring.js`; načrt v [`docs/nove-proge-1-0.md`](../nove-proge-1-0.md), linija A14)

Dirkališče ob plažah južne obale otoka Lombok pri Kuti, v pravi postavitvi in pravem merilu: **4,31 km** (4.291 m na naši črti), v smeri urinega kazalca, **3 krogi**, z boksi. OSM ciljne črte nima, zato sta start in cilj približno na sredini boksarske steze na ciljni ravnini. Potek je iz OpenStreetMap, višine iz višinskega modela Copernicus GLO-30 (brez krošenj dreves in stavb): start je 4,4 m nad morjem, proga leži na obalni ravnici in je skoraj ravna (od 1,6 m pod startom pri 14. ovinku do 2,3 m nad njim pri 5. ovinku, 3,9 m razpona, strmine do 2,5 %). Med vožnjo se pod uro izpišejo opisna imena ovinkov (Desni na koncu ravnine, Desni pred esom, Dvojni levi, Desni pod hribom, Hitri desni, Desni proti zahodu, Levi ob tribunah, Ravnina proti morju, Desni ob morju, Desni pod gričem, Levi na sever, Levi proti zahodu, Desni na zahodni strani, Dolgi desni, Ostri desni, Zadnji levi, Ciljna ravnina).

- **Krog:** s ciljne ravnine v **desni na koncu ravnine**, **desni pred esom** in **dvojni levi** (3. in 4. ovinek), **desni pod hribom**, **hitri desni** in **desni proti zahodu**, **levi ob tribunah** in desni pregib (9. ovinek), nato **ravnina proti morju** do **desnega ob morju** (10. ovinek, ~110°, močno zaviranje); **desni pod gričem**, dva leva (**levi na sever**, **levi proti zahodu**), **desni na zahodni strani**, **dolgi desni** in **ostri desni** (16. ovinek, najožji na krogu, polmer ~25 m, ~165° zavoja), **zadnji levi** na **ciljno ravnino**. 17 ovinkov (11 desnih, 6 levih), dve coni DRS (ravnina proti morju in ciljna ravnina).
- **Cesta in boksi:** asfalt širine 13 m z rdeče-belimi robniki; široke asfaltne izletne cone (vozijo se kot asfalt) z naslikanimi imeni krajev (LOMBOK, KUTA, INDONESIA), med progo in ograjo pokošena trava, za ograjo tla po satelitski sliki (sivo, zeleno ali suha trava); ograje so več kot 3 m od roba ceste povsod razen ob zidu boksov (2,5 m; 88 % dolžine na obeh straneh). Boksarska steza na levi strani ciljne ravnine (od 290 m pred črto do 230 m za njo) je asfaltirana po vsej dolžini; boksarska stavba ob njej po obrisu iz OSM (od 210 m pred črto do 120 m za njo, ~23 m globoka, s sedmimi prizidki na strani padoka), spredaj garaže, 13 boksov ekip, zid boksov z lovilno ograjo, startni portal s semaforjem; številke ovinkov so na rdečih tablah.
- **Okolica (do ~60 m od ceste):** južni Lombok v sušni dobi, tla po satelitski sliki Sentinel-2 (`tools/lombok/s2.py`, `tla.json`): tik ob progi prašna suha trava in grušč, brez zelenih trat, za ograjo na večini kroga siv pas brez rastja (~25–70 m od osi; asfalt ali prod, iz slike se ne loči), drugod slamnata trava; rdeče prsti slika skoraj nima, zato je ni več. Kokosove palme, listavci in grmi po rabi tal in višini krošenj (ob progi mediana 5 m, 90 % pod 9 m), na sivem pasu nič. Osem tlakovanih parkirišč po obrisih iz OSM, parkirišča z avtomobili gledalcev (ESA WorldCover: pozidano), servisne ceste (OSM `highway=service`) in makadamske poti (`highway=track`) kot preproste površine na terenu; dolga stavba za izvozom iz boksov (OSM, 221 × 14 m, z okni po nadstropjih in napuščem) in sedem manjših levo od proge; tri stavbe 22 × 22 m na vzpetini desno od ceste med 1,97 in 2,56 km (OSM, poti 1154505260–62; višine v OSM ni, zato 5,5 m). Potoki (OSM `waterway=stream`) v plitvih koritih, zdaj s suho strugo iz peska in proda z vlažnimi robovi (možnosti a, b, c v [PR #958](https://github.com/jurekopac26-beep/dirkaska-igra/pull/958)), betonske glave prepustov, kjer potok teče pod cesto (`tunnel=culvert`), in nizke betonske ograje na mostovih (`bridge=yes`). Tribune na pravih mestih po OSM, v 36 delih, prednji rob 36–110 m od sredine ceste: LOMBOK (velika, pokrita, ob ciljni ravnini), KUTA (za ciljem), PRAYA (za 1. ovinkom), PUJUT (ob 5. ovinku), SEGER (ob hitrem desnem), SENGKOL (ob levem ob tribunah), GERUPUK (ob 12. ovinku), MERESE (ob 13. ovinku), TANJUNG (ob 14. ovinku) in RINJANI (ob dolgem in ostrem desnem); indonezijske zastave (rdeča nad belo) na drogovih in tribunah, TV stolpi, transparenti samo z imeni krajev (LOMBOK, KUTA, INDONESIA, PRAYA, PUJUT, SEGER, SENGKOL, GERUPUK, MERESE, TANJUNG, RINJANI, START · FINIS), redarji, snemalci, mehaniki in redke mirne skupine gledalcev, kot na drugih pravih progah. V travi makaki, vodni bivoli in čaplje, kolibe s palmovo streho.
- **Dlje od ceste** (poceni za telefon): teren iz višin z obalno ravnico in griči (do ~140 m) vzhodno od proge, morje (Indijski ocean) južno od proge, najbliže ~200 m od 10. ovinka (plaža ~160 m): ravnina vode z valovi in odsevi, morje sega tudi v plimni zaliv zahodno od proge (obala po OSM, pot 127738544; 91 m od ceste pri 2,46 km, levo): blatne plitvine s plitvo vodo v sredini in ustjem proti jugozahodu (višinski model ima tam 0,3–2 m, zato je dno spuščeno v `tools/lombok/build.py`; delež vode po ESA WorldCover, razpored približen); pena ob obali (pas ob vodni črti iz terena), pesek na plažah po obrisih iz OSM (Pantai Seger in plaže proti zahodu; drugod ob vodni črti) in sivo-rjava skala ob klifih iz OSM (`tools/lombok/obala.py`, `tools/lombok/obala.json`); kopno tik nad morjem je dvignjeno na vsaj 0,4 m, da ravnina vode ne utripa; na obzorju griči južnega Lomboka (`rsFar`, kot na Pembreyju), za njimi (`def.far2`, 14–112 km, `tools/lombok/far2.py`) ognjenik Rinjani (3726 m, ~60 km proti severu-severovzhodu; v igri ~3° nad obzorjem) in v daljavi Agung na Baliju, nad gladino modrina morja. S kamere za avtom je morje komaj vidno, vidijo ga TV kamere v posnetku in kamera v meniju.
- **Zvok kraja:** od 2,08 do 2,24 km (10. ovinek, Desni ob morju) se sliši morje; ob morju tudi rahel vetrič (`js/sfx-okolje.js`).
- **Kraj in značaj** (lastna raziskava, OSM prek API OpenStreetMap, 8. 12. 2026, in višinski model): proga leži na obalni ravnici južnega Lomboka (8,9° j. š.), med zaselki Rangkap, Rangkap II in Pongos (OSM `place=hamlet`, 0,3–0,8 km od ceste) in griči, ki se dvigajo vzhodno in zahodno od nje: Gunung Koleh (~0,8 km vzhodno od 5. ovinka), Gunung Batikbantar, Gunung Batuputik, Bukit Tanakbeak (~0,7 km zahodno od 11. ovinka) in Gunung Benjon (OSM `natural=peak`, višin OSM nima). Južno je Indijski ocean s plažami in rtiči (Tanjung Botak, plaža Bongo, skale Batu Payung, otoček Gili Anakanjan, 2–3 km od proge). Do 60 m od ceste OSM nima nobenega zemljepisnega imena (samo boksarsko stezo in stavbe), zato ovinki ostanejo opisni; griča Gunung Koleh in Bukit Tanakbeak omenja komentator pri 5. in 11. ovinku, kjer sta zares na levi. Tropi: snega ni (pozimi dež namesto snega, `world.noSnow`), drevesa ne rumenijo (svet je v vseh letnih časih tak, kot je zgrajen, `world.ownSeason`; zima pri 10. ovinku prej in zdaj: [`lombok-zima-pred.webp`](../slike/dodelava/lombok-zima-pred.webp), [`lombok-zima-po.webp`](../slike/dodelava/lombok-zima-po.webp)). Verjetnost dežja ostane privzeta, ker podatkov o podnebju kraja tu ni bilo mogoče preveriti v javnem viru.
- **Komentator:** lastne vrstice za uvod in start (`def.comm`: `intro`, `introOne`, `go`), za 17 zanimivosti vrstice iz podatkov (potoka s prepustoma, morje ~200 m od 10. ovinka, Rinjani na obzorju).
- **Imena:** samo zemljepisna (otok, mesta, vasi, plaže, griči, okraj, gora Rinjani, država) in opisna. Imen dirkališča, njegovega območja, podjetij, sponzorjev in prireditev v igri ni.
- **Stranske ceste:** servisne ceste in makadamske poti so zaenkrat preproste površine na terenu brez črt in križišč s progo (rišejo se samo za ograjami: dostopi redarjev do proge in obodna cesta za odmaknjeno ograjo ciljne ravnine se tam končajo); prave stranske ceste s križišči in talnimi črtami pridejo s paketom »Cesta in predmeti«.
- **Približki:** cilj je sredi boksarske steze (OSM ga nima). Višine so iz satelitskega modela, od katerega sta odšteti višina krošenj in stavb (±1 m); grbine modela ob progi (tribune, mostovi, grmovje) so zglajene (odpiranje in zapiranje profila), ciljna ravnina poravnana, strmine omejene na 3 %. Morje je v modelu na 0 m, povezano z odprto vodo; teren je tam spuščen 1,8 m pod gladino, da se obala lepo zlije z vodo. Boksarska stavba v OSM nima višine: zadnji del in prizidki so visoki kot streha garaž (8,25 m), prvih 6,7 m stavbe ni (garaže so na 10 m). Tribune so na pravi oddaljenosti (36–110 m), zato so v kadru za avtom redkeje kot prej; število vrst in barve sedežev niso iz virov; drevesa in grmi so po rabi tal, ne po pravih legah. Zavitost na naši zglajeni črti je ~307 °/km. Korita potokov so na terenu z 8-metrsko mrežo približna (širša in položnejša od pravih), ob ograjah ožja, v pasu 1,5 m za ograjami, pod tribunami ter pod sprehajališči, potmi in vhodi za njimi jih ni, ceste jih prečkajo na nizkih nasipih; lega glav prepustov in ograj mostov je iz OSM, videz je splošen.
- **Preverjeno v OSM (4. 12. 2026, API OpenStreetMap):** obris boksarske stavbe (`building=yes`, pot 1041715055, različica 2) je enak kot v podatkih proge (32 točk, odstopanje 0,0 m), zato garaže (od 217 m pred črto do 120 m za njo) in zadnji del s prizidki ostanejo; ločenih stavb garaž (`building=garage(s)`) ali delov stavbe (`building:part`) OSM tam nima. Cesta: proga in boksarska steza imata v OSM samo `surface=asphalt` (asfalt kot zdaj), oznak `width` in `lanes` nimata, zato ostane sedanja širina 13 m. Servisne ceste do 60 m od proge so brez `surface` (ostanejo asfalt) ali `surface=asphalt`, makadamske poti `surface=compacted` (ostanejo utrjena zemlja); `width` in `lanes` nima nobena, ostaneta sedanji širini 5 m in 3,5 m. Potek proge v OSM (pot 942267289, različica 8) je od naše črte oddaljen največ 2,5 m. Sliki s kamere za avtom (zdaj = `main`, potem = ta veja; 190 in 60 m pred črto): [`stavba-osm-zdaj-4100.webp`](../slike/lombok/stavba-osm-zdaj-4100.webp), [`stavba-osm-potem-4100.webp`](../slike/lombok/stavba-osm-potem-4100.webp), [`stavba-osm-zdaj-4230.webp`](../slike/lombok/stavba-osm-zdaj-4230.webp), [`stavba-osm-potem-4230.webp`](../slike/lombok/stavba-osm-potem-4230.webp).
- **Dan dirke** (`js/world-lombok-dan.js`; viri s povezavami v `docs/zasluge/lombok.md`, prebrani samo kot izvlečki iskalnika, ne celi članki):
  - Potrjeno in ostane: domači redarji (2024 nad 300, 2023 in 2026 po 400) z gasilnikom na vsaki postaji; zdravstveni šotori in reševalna vozila (2026: 23 postaj ob progi, 12 vozil); stojnice s hrano v šotorih znotraj dirkališča (2025: 30 šotorov za 60 prodajalcev); parkirišča za avtomobile in skuterje (2023: 17.000 vozil); stojišča brez sedežev na travi, za jekleno ograjo. Grič Seger (ovinki 9–11) je bil leta 2023 za gledalce zaprt, leta 2022 odprt; v igri na njem ni nikogar.
  - Odstranjeno 22. 12. 2026: **senčniki** med gledalci (dežniki so na dirkališču prepovedani), **rdeče-bele vodne zapore** in **stožci** pri postajah redarjev (brez vira) ter **zastave ob progi** (viri jih potrjujejo samo ob cesti do dirkališča). Slike možnosti v `docs/slike/lombok-dan-dirke/` so starejše in jih še kažejo.
  - Naša postavitev, ne iz virov: natančna mesta in število redarjev, šotorov, vozil in skupin ter barve; oranžna oblačila redarjev so iz povzetka iskanja, brez preverjenega članka.
- **Viri:** © OpenStreetMap (ODbL 1.0; svež izvoz 23. 12. 2026), Copernicus DEM GLO-30, Sentinel-2 (sedem posnetkov, september in oktober 2024–2026), ESA WorldCover 2021, višina krošenj Meta in WRI; za dan dirke javna novinarska poročila (glej »Zasluge« v `README.md`). Orodji: `tools/proga-podatki.py` (nastavitve `tools/lombok/config.json`) in `tools/lombok/build.py`.
- **Test:** `tests/lombok.test.js` (ime, dolžina, smer in zavitost, ovinki po vrsti in smeri, najožji 16. ovinek, ravna obalna ravnica in ciljna ravnina, boksi, izletne cone, tribune, morje in obzorje, servisne ceste in poti, potoki in mostovi, imena, dirka v suhem in v dežju).
- **Table razdalj pred ovinki** (300, 200, 100 m; `tableEnkrat` v `js/world-lombok.js`): en niz na ovinek in nobene table čez drug počasen ovinek; ostanejo 4 od 6 tabel skupnega graditelja (2 za ovinek 3.885 m sta stali pred ovinkom 3.687 m oziroma v njem). Tabli 200 in 100 m ob široki asfaltni coni (3.517 in 3.617 m) stojita tik ob stezi, 3,4 m od asfalta, in ne pri ograji (O-23-17). Ostala scena, rob trka in vožnja so enaki.

## Popis po odsekih 200 m (23. 12. 2026)

Metri od ciljne črte v smeri vožnje, oddaljenosti od osi ceste; pregledano do 60 m, dlje samo večje stvari. Viri: OSM (svež izvoz), ESA WorldCover (deleži), višine krošenj Meta in WRI, Copernicus DEM, Sentinel-2. Povsod enako: cesta je asfalt (OSM `surface=asphalt`), brez zidov, svetilk in klifov do 60 m v virih; večina starih hiš ob progi je v OSM že porušenih (`demolished:building`), zato jih ni.

| Odsek (m) | Desno po virih | Desno v igri | Levo po virih | Levo v igri | Ostane drugače |
|---|---|---|---|---|---|
| 0–200 | tribuna od 40 m, beton; golo in njive; krošnje do 13 m | tribuni LOMBOK in KUTA na 41 in 43 m, beton pred njima | boksarska stavba, padok od 20 m siv | boksi, stavba po obrisu, siv padok | višina stavbe neznana |
| 200–400 | trava, pozidano, golo | tribuna KUTA 43 m, beton pred njo | stavba 221 × 14 m na 37–55 m; parkirišči na 49 in 86 m | stavba z okni in napuščem, tlakovani parkirišči | fasada in višina neznani |
| 400–600 | trava 87 %, teren pade 3 m; tribune od 45 m | tribune 45–54 m (PRAYA), trava | siv pas, golo 96 %; parkirišče na 49 m; prepust @365 | siv pas, parkirišče, prepust | – |
| 600–800 | trava in golo, krošnje 5 m; tribuna | tribuna 58 m, trava, nizko drevje | siv pas do ~55 m, golo | siv pas | – |
| 800–1000 | siv pas 20–40 m, za njim vrtovi (od 90 m); krošnje 30 % | tribune 55–59 m (PUJUT), siva lisa, drevje | siv pas | siv pas | – |
| 1000–1200 | trava, pozidano; tribune | tribuni 36 in 52 m | siv pas, krošnje 53 %; parkirišče na 97 m @1151 | siv pas, grmi in drevje zunaj njega, parkirišče | L: krošnje na golem redkejše (siv pas ima prednost) |
| 1200–1400 | trava, pozidano; tribune in beton 40–60 m | tribune 38–50 m (SEGER) | siv pas do ~60 m; parkirne steze 107–126 m; parkirišče na 110 m | siv pas, parkirišče | L: steze med parkirišči izpuščene (nad 60 m) |
| 1400–1600 | trava 60 %, pozidano; tribune | tribuni 42 in 46 m (SENGKOL) | siv pas do ~60 m; potok s prepustom @1451 | siv pas, potok, glavi prepusta | – |
| 1600–1800 | golo 85 %, delno sivo; tribune; servisna cesta @1796 | tribuni 47 in 55 m, beton, cesta | siv pas; podvoz @1601 | siv pas | podvoz namerno izpuščen (odločitev) |
| 1800–2000 | trava, krošnje 44 %, breg +5 m; stavba 22 × 22 m na 94 m @1972 | siva lisa, breg, drevje, stavba na svojem mestu; stojnice dneva dirke | siv pas; tri hišice na 125–140 m (kartirane 2018) | siv pas, tri hišice | hišice so kartirane pred gradnjo proge (niso označene kot porušene), današnje stanje neznano |
| 2000–2200 | trava, krošnje do 9 m; servisna cesta @2096 | drevje, cesta | siv pas, golo, pozidano; hišici na 132–134 m @2161, @2171 | siv pas, hišici | – |
| 2200–2400 | trava, breg +9 m, malo dreves | breg s suho travo | siv pas do ~80 m; zaliv od 2230 m | siv pas, blatne plitvine zaliva | – |
| 2400–2600 | breg +13 m; stavbi na 71 in 68 m @2421, @2564; razgledišče na 109 m | breg, obe stavbi | siv pas; obala zaliva 91 m @2463; temna mokrišča | siv pas, zaliv z vodo in blatom | L: v kadru za avtom je zaliv komaj viden; razgledišča ni (nad 60 m, videz neznan) |
| 2600–2800 | golo 78 %, siv pas od ~2700; servisna cesta @2596; potok @2611 | trava in drevje, naprej siv pas, tribune 55–98 m (GERUPUK), cesta, potok | trava in golo; servisna cesta @2631 | siva lisa in suha trava, cesta | – |
| 2800–3000 | siv pas, golo 100 %; krošnje 28 %; potok @2936 | siv pas, potok | suha trava; makadam na 34 m, mostova @2931 in @2961; servisna cesta 17 m | suha trava, makadam, servisna cesta, mostova | kamp vozil gledalcev levo ni iz OSM |
| 3000–3200 | siv pas, golo; tribune in beton 80–100 m | siv pas, tribune 81–95 m (MERESE) | trava 81 %; stavba 8 × 7 m na 88 m @3146; servisna cesta @3166 | trava, stavba, cesta | – |
| 3200–3400 | trava in golo, krošnje 5 m | siva lisa in trava, nizko drevje, tribuna 81 m | siv pas; tribune in beton 70–100 m | siv pas, tribune 76–89 m (TANJUNG) | – |
| 3400–3600 | trava, golo 38 %, krošnje 32 % | siva lisa, trava, drevje | siv pas zunaj zanke; vrata na 62–66 m; tribune | siv pas, tribuna 99 m (RINJANI) | vrata izpuščena (nad 60 m) |
| 3600–3800 | trava 68 %, brez dreves | trava | siv pas; zdravstveni center 24 × 16 m na 130 m; glavna cesta na 120 m; ograja na 109 m | siv pas, tribune 68–110 m, center | glavna cesta nad 60 m je izpuščena; ravnica je v OSM poplavna, oznaka brez videza |
| 3800–4000 | trava in golo, krošnje 5 m | trava, drevje | trava 39 %, golo, brez dreves | siva in suha tla | – |
| 4000–4200 | golo, pozidano; tribune | tribune 43 in 64 m, beton, siva tla | njive, trava, golo; krošnje 26 %; padok | suha trava, siv padok, palme | – |
| 4200–4291 | tribuna z betonom 40–60 m | tribuna LOMBOK 41 m, beton | boksi (stavba na 49 m); podvoz @145; krošnje 71 % | boksi in stavba, drevje za njo | podvoz namerno izpuščen (odločitev) |

**Ocene (1–5, lastna presoja po slikah za avtom; neodvisen pregled še manjka)**

| | Prej | Zdaj | Zakaj ne 5 |
|---|---|---|---|
| Cesta | 4 | 4 | os, širina in vožnja nespremenjene; robnih pasov, talnih oznak in barv robnikov viri ne opisujejo, izletne cone nimajo obrisa v OSM |
| Predmeti | 3 | 4 | tribune, parkirišča, prepusti in servisne ceste so na pravih mestih; ograj, stebrov in smernikov viri nimajo, so splošni |
| Stavbe | 3 | 4 | tlorisi in lege po OSM; višin, streh in barv v virih ni, sedanje stanje šestih hišic, kartiranih pred gradnjo proge, ni potrjeno |
| Rastje in tla | 2 | 4 | tla po Sentinel-2 (10 m), višine krošenj po podatkih; vrst dreves viri nimajo |

Kamera za avtom, levo prej (`main`), desno zdaj: [0–1400 m](../slike/lombok/odseki-1.webp), [1600–2800 m](../slike/lombok/odseki-2.webp), [3000–4200 m](../slike/lombok/odseki-3.webp).

## Druga faza (23. 12. 2026)

Vožnja v pogledu za avtom na 43 mestih (vsakih 100 m) in primerjava s svežim izpisom OSM (vse značilnosti do 75 m od osi; os igre se od OSM razlikuje do 2,5 m) ter s podatki igre (`def.sk`): vseh 18 tribun, stavbe, servisne ceste, kolovozi, potoki s prepusti in parkirišča do 60 m so na mestih iz OSM; manjkajo samo namerno izpuščeni deli (podvoza, ceste in parkirni pasovi nad 60 m, vrata na 63–67 m). Lukenj, lebdečih predmetov in dreves na dirkalni cesti ni.

**Popravljeno (prekrivanje, dokazano s servisnimi cestami iz OSM):**
- živali jas so stale na servisnih cestah (bivol pri 144 m levo 2,8 m od osi ceste, čaplja pri ~3840 m desno 1,4 m, bivol pri ~3997 m levo 5,1 m): Lombok ima zdaj svoj `lifeAvoid` (servisne ceste, kolovozi, parkirišča), kot Buriram;
- drevesa, grmi in šopi trave na servisnih cestah in kolovozih (npr. drevo pri 3123 m levo in pri 2687 m levo; šopov na narisani cesti po meritvi 23. 12.: 110 → 0): izključitveni krogi so bili vsakih 8 m in so puščali vrzeli, zdaj so vsake 4 m. Ker je seme isto, izid pa drug, je približno polovica dreves in grmov za ograjo na drugih mestih (število in vrste enaki do ~10 %).

**Nadaljnje delo (samo zapisano, koda ni spremenjena):** med koncem narisane ceste in ograjo, kjer ima OSM cesto, igra pa travo, je še 42 šopov več kot 0,5 m znotraj pasu ceste (prej 87). Postavlja jih `lbVeg` v `js/world-lombok.js` (ne skupna koda), ker `lbWays` tam ne doda izključitvenih krogov. Levo: 2138, 2625, 2887–2933 in 3157 m; desno: 100, 740, 768, 1096, 1108, 1166, 1186–1198, 1224, 1594–1620, 2082–2084 in 2599–2605 m. Če se asfalt podaljša do ograje (vprašanje 2, a), jih je treba umakniti.

Meritve: odtisi `px, pz, nx, nz, bl, br, hy, k` (2145 točk) so pred spremembo in po njej enaki, dolžina 4290,92 m; na startu 269 klicev risanja (prej 272). Slike zdaj/potem in slike k vprašanjem: veja `slike/lombok-faza-2`, mapa `slike/lombok-faza-2/`.

**Vprašanja (odloči uporabnik):**
1. **Bivoli na sivem pasu** (`bivoli-420.png`, `bivoli-545.png`): po popravku so vse tri skupine (438, 524 in 566 m levo) na golem sivem pasu za ograjo (Sentinel-2: asfalt ali prod). a) pusti; **b) živali samo na travi in suhi travi (priporočeno; lahko jih ob progi ostane manj ali nič)**; c) brez živali ob progi.
2. **Servisne ceste, ki v OSM prečkajo progo** (pri ~1792, 2096 in 2628 m; pri 3164 m pot pride samo z leve in se konča na osi, proge ne prečka; `cesta-2600.png`): narisane so do ~6,5–9 m pred ograjo in se tam končajo (izmerjeno 23. 12.). **a) podaljšaj asfalt do ograje, brez vrat, ker jih OSM tam nima (priporočeno)**; b) pusti.
3. **Čaplje**: po popravku naključno ni nobene (prej 2 od 5 skupin). a) pusti izid semena (priporočeno skupaj z 1b, ker se mesta tako ali tako znova izberejo); b) določi vsaj eno skupino čapelj ob potokih.

Ni preverjeno v tej fazi: lega temeljev stavb na hribu (1,97–2,56 km) glede na tla, palme med stojnicami dirkalnega dne pri ~800 m. Pas ob obzorju čaka #2100, table 300/200/100 dela #2173. Napaka v skupni kodi (samo opis): `js/world-zivali.js` brez kljuke `lifeAvoid` ne ve za ravne ceste sveta, zato jo mora imeti vsaka proga s servisnimi cestami.

## Tretja faza (23. 12. 2026)

Odgovori uporabnika na vprašanja druge faze (#1627): 1 → c (brez živali ob progi), 2 → a (asfalt do ograje), 3 → b (vsaj ena skupina čapelj ob potokih).

- **Živali:** bivolov (438, 524 in 566 m levo) in naključnih skupin ni več. Ostaneta dve skupini čapelj ob odprtih potokih iz OSM: 7 pri 2641 m desno (9 m za ograjo, 0,2 m od potoka) in 5 pri 768 m desno (14 m za ograjo, 1,3 m od potoka). Potoka sta iz OSM, število in lega čapelj sta ocena. Prizora sta v podatkih proge (`zivali.prizori`); skupna `js/world-zivali.js` ju samo prebere, za druge proge se nič ne spremeni.
- **Servisne ceste:** asfalt sega do ograje in se tam konča; konec je obrezan vzdolž črte ograje, 0,2–0,6 m za njo. Znotraj ograje asfalta ni. Vrat ni, ker jih OSM nima. Mreža cest ima 14.583 oglišč (prej 10.707), klic risanja je isti.
- **Šopi trave:** podaljški imajo izključitvene kroge, zato na asfaltu ni nobenega šopa (izmerjeno; prej 42 v pasu ceste); drevesa in grme odmikajo isti krogi, preverjeno na slikah. Seme rastja je isto, izid pa drug: del rastja in lis trave je na drugih mestih.
- **Ograja in vožnja:** odtisa `px, pz, nx, nz, bl, br, hy, k` (2145 točk) pred spremembo in po njej sta enaka, dolžina 4290,92 m.
- **Meritev** (`perf.test.mjs`, telefon, prej → zdaj): klicev risanja na sliko 204 → 203, največ 230 → 227; oglišč 463 → 473 tisoč, največ 574 → 580 tisoč.
- **Golden:** potreben je `tests/golden/proge/lombok.json` (svet: živali, rastje, mreža cest); `perf.json` ostane v mejah. V tej fazi ni pognan in ne osvežen.

Slike pred/po (kamera za avtom): veja `slike/lombok-faza-3`, mapa `slike/lombok-faza-3/`. Struge potokov (`LB_STR`): potoček z zelenimi bregovi (izbira uporabnika 24. 12. 2026, spodaj).

### Tretja faza, dopolnitev (24. 12. 2026)

Vsa proga pregledana s kamero za avtom (slika na 50 m, v obe smeri; dež in noč na 10 mestih).

**Popravljeno (samo risba, `js/world-lombok.js`):**
- **Ostanki robnikov:** trije robniki, dolgi 2–4 m (1022 in 1550 m levo, 2701 m desno), so lomili zeleno črto. Robnikov pod 8 m ne rišemo (`kerbMin: 8`).
- **Klini trave** med belo črto in asfaltom izletne cone na koncih robnikov (npr. 750 in 850 m) so zaprti (zdaj z `roTaper`, spodaj).
- **Temelj dolge stavbe za boksi** (221 × 14 m): tla so bila sredi stene do 0,87 m pod dnom stavbe. Dno se zdaj ravna po najnižjih tleh vzdolž sten (na ~4 m), enako velja za boksno stavbo. S proge se vrzel ni videla.

**Preverjeno, brez napake:** stavbe na hribu (1,97–2,56 km) stojijo v tleh; na dirkalni cesti ni predmetov; stojnice in parkirana vozila pri ~800 m nimajo dreves v sebi.

**Meritve:** odtisi `px, pz, nx, nz, bl, br, hy, k` (2145 točk) so pred spremembo in po njej enaki, dolžina 4290,92 m. Telefon (`perf.test.mjs`): povprečno 186 klicev risanja in 468 tisoč oglišč na sliko, največ 206 in 565 tisoč, enako kot pred spremembo. **Golden:** potreben je `tests/golden/proge/lombok.json`; ni pognan in ne osvežen.

**Izbiri uporabnika (24. 12. 2026), narejeno;** slike: veja `slike/lombok-faza-3-2412`, mapa `slike/lombok-faza-3-2412/`
1. **Struge potokov** (možnosti `2-struge-a-b-c.webp`, pred/po `4-struge-pred-po.webp`): c) potoček, zeleni bregovi in grmi (`LB_STR = 'c'`). Na dirkalni cesti ni grmov.
2. **Konci izletnih con** (možnosti `3-konci-izletnih-con-a-b.webp`, pred/po `5-konci-izletnih-con-pred-po.webp`): b) klinasti kot na progi Buriram (`roTaper: [14, 10]`, nadomesti `roEnd`). Samo risba: oprijem ostane enak, zato na koncih con nekaj metrov narisane trave še drži kot asfalt.

**Meritve po izbirah:** odtisi osi, širine, višin in roba trka enaki kot prej. Telefon: povprečno 187 klicev risanja in 465 tisoč oglišč na sliko, največ 206 in 571 tisoč. Golden: še vedno potreben `tests/golden/proge/lombok.json`.

V skupni kodi (samo opis): ponoči ima snop žarometov na pobočju pri 2700 m oster zgornji rob.

## Videz čim bolj kot v resnici (25. 12. 2026)
Veja `proge/lombok-videz-2512`, slike: veja `slike/lombok-videz-2512`. Potek, širine in fizika nespremenjeni (enak odtis osi, višin in robov). Čaka na pregled in »ok«.

**Vir:** Sentinel-2 (Copernicus, 10 m; mediana petih jasnih posnetkov sušne dobe 2025–2026), že naveden v »Zaslugah«; metri so od štartne črte.

| Razlika | V resnici (Sentinel-2) | V igri zdaj |
|---|---|---|
| Pas ob cesti | skoraj povsod gol in prašen (NDVI 0,03–0,1), zelen samo v pasovih | `lbVerge`: prah, grušč in suha trava, zeleno po razredu 3; prej zalita trata (ocena) |
| Rob ceste | rdeč barvan pas ob obeh straneh skoraj ves krog | `lbPaint`: 1 m rdečega roba namesto zelenega pasu; odprt ob izvozu iz boksov |
| Izletne cone levo | 1740–2010 (od 1740 do 1800 šibkeje) in 2430–2570 rdeče; 2150–2230 in 3450–3870 rdeče-belo | `LB_POLJA`: rdeča polja, pri zadnjih dveh beli cikcaki; prvo samo 1738–1830, do konca asfalta izletne cone |
| Ravnina | medlo bež slama, R:G:B 1,1 : 1 : 0,89 | `lbGround`, `colMod`: brez rumene in brez zelenega roba za ograjami; pesek ni več zelenkast |
| Servisne ceste, kolovozi | svetlo bež, prašni | `lbDust`: topel siv asfalt, prah ob robovih |
| Rastje | zamolklo olivno | `lbTreeGeo`, `lbVeg`; skupne krpe in šopi ob robu prebarvani (`lbSuho`) |

**Ocena, ne vir:** oblika in korak belih cikcakov (10 m posnetek pokaže samo mešanico rdeče in bele) in širina roba 1 m (posnetek kaže 2–3 m, a je za robom v igri trava).

**Meritve (telefon):** povprečno 191 klicev in 479 tisoč oglišč, največ 211 in 588 tisoč (prej 187 / 465, 206 / 571).

**Ostane:** rdeče polje 1740–2010 m je v igri samo do 1830 m, ker je naprej trava (podaljšek bi spremenil podlago in s tem fiziko) (krošnje, dolga stavba in vozila pri 2000 m: glej drugi krog). V skupni kodi: asfalt ceste je premalo topel in izpran.

## Videz, drugi krog (25. 12. 2026)
Veja `proge/lombok-videz2-2512` (z vrha `proge/lombok-videz-2512`), slike: veja `slike/lombok-videz2-2512`. Potek, širine, višine in robovi nespremenjeni (enak odtis 2145 točk), suhi pas in cikcaki nedotaknjeni (odloča uporabnik). Čaka na pregled in »ok«.

| Razlika | Vir | V igri zdaj |
|---|---|---|
| ~20 belih vozil na travi pri 1990–2050 m | OSM: najbližje parkirišče je 735 m stran | odstranjena; parkirišča po OSM polni skupni kamp |
| Makadam živo rumen | OSM `surface=compacted` (poti 1427920023, 1557311283, 1557311284, most 1427920024) | zbita rjava zemlja |
| Servisne ceste in makadam z ostrimi koti in presledki | OSM: pot je razrezana, kjer se spremeni oznaka; koti so posledica redkih točk | `lbRoads`: stikajoče se poti združene, koti 12–100° zaobljeni (do 9 m) |
| Dolga stavba 221 × 14 m pri 200 m kot gladka škatla | OSM pot 1041715029 (samo obris) | polja, stebri, pasovi stekla, robovi etaž, vrata |
| Palme in krošnje kot krogle | Meta in WRI: krošnje nizke, mediana 5 m, 90 % pod 9 m | pernati listi palm, nizke razvejane krošnje iz mehkih šopov; od 1427 dreves in grmov jih je 1351 na istem mestu, 76 izginilo, 53 novih (zdaj 1404; najbolj pri 770–850, 1430–1440, 2020–2060 in 2930–2940 m; izmerjeno v pregledu K403), ker spremenjena izločena območja zamaknejo naključno zaporedje |

**Ocena, ne vir:** pročelje dolge stavbe, oblika krošenj, polmer zaobljenih kotov.

**Meritve (telefon, `perf.test.mjs`):** povprečno 191 klicev in 490 tisoč oglišč, največ 212 in 587 tisoč (prej 191 / 479, 211 / 588). Golden: potreben `tests/golden/proge/lombok.json`; ni osvežen (`world.test.mjs` zato pade že na izhodiščni veji).

**Ostane:** rdeče polje 1740–2010 m do 1830 m (fizika); druga stavba v padoku (OSM 1041715055) skoraj brez podrobnosti; helikopterska vzletišča, razgledni stolp in ograje iz OSM (1190562136–8, 1041715052, 1041715025–27) niso narisani; zlomi rdečega roba na začetkih izletnih con (480, 1280 m). V skupni kodi: asfalt premoder in pretemen, ponoči oster rob snopa pri 2700 m.

## Videz, tretji krog (25. 12. 2026)
Veja `proge/lombok-videz3-2512` (z vrha `proge/lombok-videz2-2512`), slike: veja `slike/lombok-videz3-2512`. Potek, širine, višine in robovi nespremenjeni (enak odtis 2145 točk), suhi pas in cikcaki nedotaknjeni (odloča uporabnik). Čaka na pregled in »ok«.

| Razlika | Vir | V igri zdaj |
|---|---|---|
| Rdeči rob je na začetkih in koncih robnikov ob izletnih conah skočil za 1,5 m, med belo črto in rdečo pa je ostal pas asfalta (480, 1280, 2960 m) | napaka risanja: rob je sledil oznaki robnika, ne narisanemu robniku | rob sledi narisanim robnikom, se razširi in zoži na 12 m, pas asfalta je zapolnjen (tudi 1 m ob polju pri 3560 m; polje in cikcaki enaki) |
| Oster kot makadama tik ob mostu (2900 m) | OSM poti 1427920023 in 1427920024: kot je posledica redkih točk | zaobljen do mostu, most na istem mestu |
| Druga stavba v padoku kot gladka škatla | OSM pot 1041715055 (samo obris, 15 delov) | proti padoku stebri, rolo vrata, zasteklitev, okna v nadstropju, rob strehe; prizidki z okni na treh straneh |
| Manjkajo helikopterska vzletišča | OSM `aeroway=helipad`, poti 1190562136–38 | tri plošče 28,9 × 28,9 m na mestu iz OSM, s krogom in črko H |
| Manjka razgledni stolp pri 455 m | OSM `man_made=tower`, `tower:type=observation`, `tower:construction=observation_deck`, pot 1041715052 | ploščad v obliki polmeseca iz OSM, na stebrih, z ograjo |
| Manjkajo ograje | OSM `barrier=fence`, poti 1041715025–27 | 196 stebričkov s prečkami po črti iz OSM, odprto na servisnih poteh |

**Ocena, ne vir:** pročelja druge stavbe, videz in višina stolpa (6 m nad najvišjimi tlemi pod njim), oznake in barva vzletišč, vrsta in višina ograje (2 m), dolžina prehoda rdečega roba.

**Kamera za avtom:** vidna sta predvsem rdeči rob in makadam. Stavba, vzletišča, stolp in ograje so 110–310 m od proge ali za boksi, zato jih na preverjenih mestih ni videti ali so komaj opazni.

**Meritve (telefon, `perf.test.mjs`):** povprečno 191 klicev in 493 tisoč oglišč, največ 212 in 587 tisoč (prej 191 / 490, 212 / 587). Dreves 1187 in grmov 252 kot prej; na drugem mestu sta 2 drevesi ali grma in nekaj šopov trave. Golden ni osvežen.

**Ostane:** rdeče polje 1740–2010 m do 1830 m (fizika). V skupni kodi: asfalt premoder in pretemen, ponoči oster rob snopa pri 2700 m.

## Videz, peti krog (videz5, 26. 12. 2026)
Veja `proge/lombok-videz5-2612` (izhodišče `proge/lombok-zamain-2612` @ `9310f1f`), slike prej/potem pri 440, 1750, 2200, 2460 in 3150 m: veja `slike/lombok-videz5-2612`. Spremenjena sta `js/world-lombok.js` (samo risba) in `tests/lombok.test.js`; potek, širina in fizika nespremenjeni. Neodvisen pregled K659: DA (#2308).

| Razlika | Vir ali presoja | V igri zdaj |
|---|---|---|
| Lise gole prsti in slame na ravnici in bankini so imele trd mnogokoten rob in eno barvo | Sentinel-2 (barva in obseg suhih tal); oblika roba v merilu metra je presoja | `lbLise`: rob se razcefra v tla (na sredi polne, na robu in koncih prozorne) |
| Rdeči pas in rdeča polja izletnih con so bila gladka ploskev | Sentinel-2 (lega polj); zrno in obraba sta presoja | `lbGrain`: zrno asfalta in obrabljena mesta |
| Trdi prašni pasovi ob asfaltu in ob vznožju ograje | presoja, brez vira | pasovi se proti robu in na koncih izgubijo, bela črta ostane čista |

**Viri (licence):** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/); Contains modified Copernicus Sentinel data 2024–2026 (Sentinel-2 L2A; prosta uporaba z navedbo po pogojih programa Copernicus); Copernicus DEM GLO-30, produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Isti viri kot zgoraj, novih ni; celotne navedbe so v [`docs/zasluge/lombok.md`](../zasluge/lombok.md). Novih fotografij ni bilo mogoče pregledati (Wikimedia Commons v seji zaprta, 403).

**Meritve (telefon, `perf.test.mjs`, izhodišče → videz5):** povprečno 191 → 177 klicev risanja, največ 212 → 198; povprečno 493 → 479 tisoč oglišč, največ 587 → 554 tisoč.

**Testi:** `test:related` (`PROGE=lombok`) 5 od 5, v `lombok.test.js` eno novo preverjanje (barva roba lis v skupnih datotekah, po kateri jih `lbLise` prepozna); `perf`, `gfx`, `ograje` v redu. `world`: 1 od 4 pade (»as in the reference«), enako na izhodišču: potreben golden, ni osvežen.

**Ostane:** rdeče polje 1740–2010 m do 1830 m (fizika); konci rdečih polj so ravni (Sentinel-2, 10 m); za pročelja, višine, barve tribun, vrsto ograje in drevesne vrste ni vira; pri 3150 m so ozke proge v travi (`world-chase-bt79.js`) še rahlo vidne. V skupni kodi: mehak rob lis bi bilo bolje narediti v `world-chase-bt6/bt46/bt59/bt79.js` in `world-realizem-bt3.js`; asfalt je premoder in pretemen; ponoči pri ~2700 m ima snop žarometov trd zgornji rob.

## Videz, šesti krog (videz6, 26. 12. 2026)
Veja `proge/lombok-videz6-2612` (izhodišče `proge/lombok-videz5-2612` @ `580a2e460`), slike prej/potem pri 700, 2000 in 2700 m: veja `slike/lombok-videz6-2612`. Spremenjena sta `js/world-lombok.js` (samo risba) in `tests/lombok.test.js`; potek, širina in fizika nespremenjeni (enak odtis 2145 točk). Čaka na neodvisen pregled in »ok«.

| Razlika | Vir ali presoja | V igri zdaj |
|---|---|---|
| Asfalt je bil modrikast | Sentinel-2, 33 točk proge z najmanj rdeče barve: B/G 0,94, torej nevtralno do rahlo toplo siv | `LB_ASF` obarva asfalt samo te proge (na sliki pri 2000 m B/G 1,07 → 0,87, R/G 0,84 → 1,02), tudi suhi pas v dežju |
| Živo zelene lise za ograjo (700, 2700 m), pod drevesi in v bankini | Sentinel-2: najbolj zelena tla 30–60 m od proge so rjavo olivna (R/G 1,16, B/G 0,74, NDVI 0,39), suha 1,19 in 0,81 | suha barva sega do ograje in v notranjost ovinkov, pod drevesi suha stelja, zeleni razred olivno rjav (700 m: R/G 0,82 → 1,26) |
| Siv pas je bil od blizu gladka ploskev | Sentinel-2: barva in obseg (R/G 1,21, B/G 0,82); zrno in lise so presoja | zrno, drobno senčenje in rahlo toplejše lise |
| Gladki petstrani stožci v travi so bili videti kot rjave piramide | presoja, brez vira (napaka risbe) | `lbKupi` jih odstrani; ostanejo šopi z bilkami |

**Viri (licence):** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/); Contains modified Copernicus Sentinel data 2024–2026 (Sentinel-2 L2A; prosta uporaba z navedbo po pogojih programa Copernicus); Copernicus DEM GLO-30, produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Isti viri kot v petem krogu, novih ni; celotne navedbe so v [`docs/zasluge/lombok.md`](../zasluge/lombok.md).

**Meritve (telefon, `perf.test.mjs`, videz5 iz zapisa zgoraj → videz6):** povprečno 177 → 177 klicev risanja, največ 198 → 198; povprečno 479 → 455 tisoč oglišč, največ 554 → 537 tisoč.

**Testi:** `test:related` (`PROGE=lombok`) 5 od 5, v `lombok.test.js` eno novo preverjanje (barva stožcev, po kateri jih `lbKupi` prepozna); `perf`, `gfx`, `ograje` v redu. `world`: 1 od 4 pade (»as in the reference«), kot že v petem krogu: potreben golden, ni osvežen. Pogledano tudi v dežju (2000, 3700 m) in ponoči (700, 3400 m).

**Ostane:** notranjost ovinka pri 3700 m je še olivno zelena (vir barve ni ugotovljen); asfalt je na sliki nekoliko toplejši od meritve (0,87 proti 0,94); rdeče polje 1740–2010 m do 1830 m (fizika); ravni konci rdečih polj; ozke proge v travi pri 3150 m. V skupni kodi: stožci v `world-realizem-bt3.js` so verjetno videti enako tudi na drugih progah; skupni graditelj ima do 3 m za ograjo in v notranjosti ovinkov zeleno trato; ponoči pri ~2700 m ima snop žarometov trd zgornji rob.

## Videz, sedmi krog (videz7, 27. 12. 2026)
Veja `proge/lombok-videz7-2712` (izhodišče `proge/lombok-videz6-2612` in svež `main`), slike prej/potem pri 480, 1200, 2600 in 4000 m, suho in dež: veja `slike/lombok-2712`. Spremenjena sta `js/world-lombok.js` (samo risba) in `tests/lombok.test.js`; potek, višine, širine in fizika nespremenjeni. Čaka na neodvisen pregled in »ok«.

| Razlika | Vir ali presoja | V igri zdaj |
|---|---|---|
| Mreža ob ograji se je pri 666 m desno in na drugih koncih končala brez stebra, z razcefranim robom | presoja (napaka risbe): skupni graditelj postavi steber samo na vsako tretjo oznako | `lbKonci` na vsak prost konec postavi steber in poševno oporo (en klic risanja) |
| Olivno zelena tla za tribuno (1200 m) in v ovinku (3700 m) | Sentinel-2: R/G 1,10–1,16, B/G 0,74–0,80. Vzrok: senčilnik tal je pri tem razmerju barv delno pokazal zeleno sliko trave | zeleni razred je toplejši, prag suhe trave nižji: tla so rjavo olivna (na sliki pri 3700 m R/G 1,00 → 1,05, B/G 0,63 → 0,69, torej bližje viru, ne še enako) |
| Rdeče rjave proge ob robnikih zunaj rdeče prsti | Sentinel-2: tam ni razreda rdeče prsti | barva prahu; na rdeči prsti nespremenjeno |
| Temno zelene ozke proge v travi (3150 m) | presoja, brez vira | bolj suhe in mehkejše |
| Trd raven prehod med sivim pasom in suho travo | presoja (Sentinel-2 ima točke 10 m, oblike roba ne pokaže) | nazobčan rob z zrnom |
| Tla od blizu kot tlakovec | presoja, brez vira | nižji relief in mehkejše grude |
| Slepi konci servisnih cest z ravnim rezom (4000 m levo) | OSM: pot se tam konča; oblika konca je presoja | zaobljen konec, ki preide v prah; stiki s stezo in boksi ostanejo |

**Luknje v mrežah pri 676–684 m (pregled šestega kroga):** vsi neprosojni trikotniki med 655 in 700 m, preslikani na mrežo 0,2 m (101.250 celic), ne kažejo nobene luknje in nobenega skoka nad 0,12 m; vsako polje ograje ima oba trikotnika. Manjkajočih trikotnikov torej ni; kot luknja je bil najverjetneje videti prosti konec mreže pri 666 m, ki ima zdaj steber. Barva asfalta (`LB_ASF`) je ostala: hladnejša vrednost je na sliki dala B/G 0,99–1,02, prejšnja 0,94–0,96, vir ima 0,94. Zapisa o zelenem robu za ograjo (3 m tu, 5 m v oddaji) se nista ujemala; v `js/world-rbring.js` se temnejši pasovi trate začnejo 3,5 m za ograjo.

**Viri (licence):** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/); Contains modified Copernicus Sentinel data 2024–2026 (Sentinel-2 L2A; prosta uporaba z navedbo po pogojih programa Copernicus); Copernicus DEM GLO-30, produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Isti viri kot v šestem krogu, novih ni; celotne navedbe so v [`docs/zasluge/lombok.md`](../zasluge/lombok.md).

**Meritve (telefon, `perf.test.mjs`, videz6 iz zapisa zgoraj → videz7):** povprečno 177 → 178 klicev risanja, največ 198 → 199; povprečno 455 → 457 tisoč oglišč, največ 537 → 539 tisoč. **Čas slike na NIZKA** (isti brskalnik, izhodišče in ta veja izmenično, mediana; programsko risanje brez grafične kartice, zato štejejo razmerja): 480 m 231,6 → 232,3 ms, 1200 m 216,5 → 214,9, 2600 m 267,1 → 276,2, 3700 m 263,4 → 252,6 (razmerja 1,00, 0,99, 1,03, 0,96): razlike ni mogoče izmeriti.

**Testi:** `test:related` (`PROGE=lombok`) 5 od 5, v `lombok.test.js` eno novo preverjanje (mreža, po kateri `lbKonci` najde proste konce); `perf`, `gfx`, `ograje` v redu. `world`: 1 od 4 pade (»as in the reference«), enako tudi na izhodišču: potreben golden, ni osvežen.

**Ostane:** zeleni bregovi potokov (760, 2600 m) so odločitev uporabnika 24. 12. in ostanejo (delež zelene na izrezu pri 2600 m 35 → 33 %); obrabljene lise na mokrem asfaltu so še rahlo modrikaste; rdeče polje 1740–2010 m do 1830 m (fizika); ravni konci rdečih polj (Sentinel-2 10 m). V skupni kodi: stebri na koncih mrež (`world-rbring.js`), stožci v `world-realizem-bt3.js`, trdi robovi lis v datotekah `world-chase-bt*.js`, trd zgornji rob snopa žarometov ponoči pri ~2700 m.

## Hitrost tal (K1167, 29. 12. 2026)
Naročilo #2406, točka A: igra zatika. Veja `proge/lombok-hitrost-2912` (izhodišče `grafika/proge-8-2912`), slike osnova/veja: veja `slike/lombok-k1167-2912`, mapa `k1167/`. Spremenjen je samo `js/world-lombok.js` (risba); trasa, višine in fizika nespremenjene. Čaka na neodvisen pregled in »ok«.

| Sprememba | Kje | Videz |
|---|---|---|
| `lbGround`: široke lise in drobno zrno za 60 m se berejo iz kopije teksture brez anizotropije; dodatni branji za relief samo tam, kjer se relief vidi | NIZKA, SREDNJA (ključ `lbGroundnN`); VISOKA ima isti račun kot prej | v preskusu na istem kadru največ 6/255, nad 2/255 pod 0,1 % točk |
| `lbKosi`: servisne ceste in poti razrezane na kvadrate 640 m (prej ena mreža po vsej ravnini, narisana vedno) | vse stopnje | enak |
| `lbVeg`: krogla in razdalja šopov po njihovem pravem dosegu | vse stopnje | enak (dlje so šopi že skrčeni na nič) |

**Meritve** (osnova in veja izmenično v istem brskalniku, 15 parov na mesto, 600, 1500, 2600 in 3700 m; programsko risanje brez grafične kartice, zato štejejo razmerja): NIZKA suho in dež −7,5 % (120 parov; suho 600 m 150,6 → 140,1 ms, 3700 m 127,8 → 113,9), zima −7,3 % (60); SREDNJA suho in dež −6,8 % (120; 600 m 240,0 → 223,2 ms), zima −6,6 % (60); VISOKA −1,4 … +0,5 % na sedmih mestih (brez razlike; osmo ni izmerjeno). Oglišča na sliko −22 do −47 tisoč, klici risanja −2 do +2.

**Preskušeno in opuščeno:** anizotropija 2 namesto 4 da še okoli 4 %, a se spremeni 3–5 % točk; brez anizotropije na drobnem zrnu še okoli 8 %, a 3–12 % točk (tla se zameglijo). Ves lastni del senčilnika je 10–18 % slike, ostalo je skupno (senca, luč, trava).

**Testi:** `test:related` (`PROGE=lombok`) 5 od 5; `ograje`, `gfx`, `tla-nizka` v redu. `world`: 1 od 4 pade (»as in the reference«: mreže servisnih cest in poti), potreben golden. `vzmetenje` (`PROGE=lombok:grass`): 2 od 38 padeta (kolesa −5,3 … 6,1 cm), enako na osnovi.
