# Pikes Peak (makadam), ZDA (kronometer, dirka)

[← Vse proge](../../README.md#proge) · proga `pikesg` (`js/tracks/pikesg.js`); različica proge [Pikes Peak](pikes.md) (`pikes`)

Zgodovinski vzpon na Pikes Peak po makadamu, kot pred letom 2011, ko je bil večji del ceste na vrh neasfaltiran. Cesta je ista kot na asfaltni različici: postavitev, višine od 2862 m do vrha na 4301 m, kraji, ovinki, kontrolne točke CP1–CP4 in okolica (svet `js/world-pikes.js`). Drugačna je podlaga: rožnato siv granitni gramoz s kolesnicami in valovi, brez robnikov, z manj oprijema; za avtom se dvigata prah in kamenje. Svoje ima tudi rastje ob cesti (prašni pas, `js/world-pikesg.js`), vreme, komentatorja in živali.

- **V meniju** proga nima svoje kartice: izbereš jo na kartici Pikes Peak z možnostjo *Road · Gravel*. Takrat ploščica *Single race* na naslovnici pokaže maketo makadama (`assets/tracks/pikesg.webp`, v dežju `pikesg-rain.webp`); kartica proge kaže zemljevid od zgoraj, skupen obema različicama.
- **Načini** so isti kot na asfaltu (kronometer in dirka z 21 tekmeci), rekordi, duhovi in lestvice razredov pa so ločeni (svoj `id`; od 23. 12. 2026 `recId: 'pikesg2'`, ker se je z asfaltno cesto spremenil višinski profil).
- Zemljevid od zgoraj, prelet in uvod so skupni z asfaltno različico.

## Kraj (raziskava)

- **Lega.** Pikes Peak je najvzhodnejši štiritisočak Skalnega gorovja, v pogorju Front Range v Koloradu, ~16 km zahodno od Colorado Springsa, v narodnem gozdu Pike. Cesta na vrh se začne v dolini Ute Pass; dirkalna proga teče od 11. km ceste (2862 m) do vrha (4301 m): 19,99 km in 156 ovinkov.
- **Kamnina.** Vsa gora je iz pikesovskega granita (predkambrij, ~1,1 milijarde let): debelozrnat, rožnat do oranžen zaradi kalijevega glinenca. Na zraku razpada v grus, drobljiv granitni pesek in gramoz. **Iz tega je bil makadam**: rožnato siv, ostrorob, ob suhem vremenu prašen, po dežju blaten in razbrazdan. Nad gozdno mejo stojijo stolpi in balvani iz istega granita (Devil's Playground, Boulder Park).
- **Podnebje in vreme.** Polsuho celinsko gorsko podnebje. Poleti so jutra jasna, popoldne pa skoraj vsak dan nastanejo nevihte s strelami in točo (od tod ime Devil's Playground: strele skačejo med skalami). Na vrhu je povprečna letna temperatura pod lediščem in sneg lahko pade v katerem koli mesecu; piha močan zahodni veter. Dirka je bila konec junija ali v začetku julija, zjutraj.
- **Rastje po višini.** Pasovi gredo po višini in po legi pobočja (suha južna in zahodna pobočja so toplejša od senčnih severnih):
  - **Gorski gozd (pod ~2900–3000 m).** Niže na gori ga sestavlja rumeni bor (ponderosa): visoka ravna debla z oranžno rjavim, v plošče razpokanim lubjem, spodaj brez vej, zgoraj redka krošnja dolgih rumeno zelenih iglic v šopih. Na višini starta (2862 m) je na zgornji meji in raste samo še posamič na suhih južnih in zahodnih pobočjih. Na senčnih pobočjih je duglazija, v vlažnih kotanjah skupine trepetlike.
  - **Subalpski gozd (~3000–3500 m).** Engelmannova smreka, upogljivi bor na suhih skalnatih grebenih in, ob gozdni meji, stari ščetinasti bori: nizki, nagnjeni, z napol golimi, od vetra zvitimi debli.
  - **Gozdna meja (~3500–3600 m).** Drevesa rastejo kot nizko, od vetra skrivljeno grmičje (krummholz).
  - **Alpska tundra (nad gozdno mejo).** Šaši in trave, blazinaste rastline (brezstebelna lepnica), lišaji na granitu, veliko golega grusa.
  - **Ob cesti** še navadni brin, medvednica (gostolistnica) in petoprstnik.
- **Rastje v igri.** Vzpon je v igri skrajšan (~440 m namesto 1439 m), zato so pasovi stisnjeni in gozdna meja je na ~45 % vzpona. Skupni gozd obeh različic (`js/world-pikes.js`) ima duglazijo in trepetliko spodaj, Engelmannovo smreko in upogljivi bor više, ščetinaste bore in krummholz ob gozdni meji ter nekaj ščetinastih borov nad njo. Rumeni bor imata obe različici (`js/world-pikesg.js`; na asfaltni od odločitve 6. 12., brez prašnega rastja in vršajev makadama): ~25 dreves od ~180 m do ~700 m za startom, samo na suhih južnih in zahodnih pobočjih in do ~2950 m (preračunano na vzpon v igri).
- **Makadam in prah.** Cesto so do leta 2011 ravnali z grederji; ob robu je ostajal nasip rahlega gramoza (»windrow«), vozišče je imelo kolesnice in valove (»washboard«). Prah se je nabiral na rastju ob cesti, nalivi pa so gramoz odnašali v jarke, potoke in zbiralnike pod cesto. Zaradi erozije so cesto od leta 1998 do 2011 postopoma asfaltirali; dirka leta 2012 je bila prva povsem po asfaltu.
- **Gradnja ob cesti.** Ob makadamski cesti je bilo manj ograj kot danes; ob njej so jarki, prepusti pod cesto, snežni količki nad gozdno mejo, odstavna mesta in razgledišča. Glavne točke: zbiralnik Crystal, piknik prostor Halfway, Glen Cove, lasnice »W«, Devil's Playground, Bottomless Pit, Boulder Park in vrh. Vse to že postavlja svet `js/world-pikes.js`.
- **Živali.** Jelenjad (wapiti), mulasti jeleni, debelorogi ovni nad gozdno mejo, svizci in žvižgači na balvanih, kojot.

## Kaj ima makadamska proga svoje

- **Podlaga**: svoj material vozišča (`js/world-pikes.js`, `roadSurface: 'makadam'`): granitni gramoz s kolesnicami, nasipom ob robu in valovi; obcestje (`js/world-chase-bt52.js`, `js/world-chase-bt82.js`).
- **Rastje ob cesti** (`js/world-pikesg.js`, samo za `pikesg`): prašni pas, ki ga je makadam pustil na rastju. Pod gozdno mejo nizek brin, medvednica in petoprstnik, posuti z rožnato sivim prahom (bolj ob cesti, manj stran od nje); nad gozdno mejo blazinaste rastline in šopi trav tundre med grusom; pod cesto, kjer pobočje pada, vršaji odplavljenega gramoza (erozija). V najnižjem pasu, za startnim prostorom, posamični rumeni bori na suhih pobočjih (zgoraj, »Rastje v igri«).
- **Vreme**: verjetnost dežja 0,45 (popoldanske nevihte; na asfaltu 0,35, privzeto), prag oblakov skupen s temo.
- **Komentator**: svoje vrstice za uvod in štart dirke ter ob zanimivostih (prah, gramoz, kolesnice, nevihte).
- **Živali in predmeti**: tudi kojot; ob cesti štori in kup hlodov od gradnje.

## Realizem: barve tal (paket G, 9. 12. 2026)

- **Raziskava.** Severno in vzhodno pobočje (38,835–38,935° S, 104,955–105,11° Z), Sentinel-2 L2A 13. 8. in 2. 9. 2025 (ploščica 13SDD, brez oblakov), ESA WorldCover 2021 in Copernicus DEM po višinskih pasovih. Gozd pokriva 93–98 % pasu 2800–3400 m, 3400–3600 m ~77 %; 3600–4100 m je ~71 % alpskih trav, 15–17 % golih tal, 7–10 % mahov in lišajev; nad 4100 m 77 % golega granita.
- **Barve** (srednje, odboj R/G/B): tla med drevesi 0,336/0,315/0,273 (sivo rjava, ne zelena), alpska trava 0,372/0,336/0,29, goli granit 0,457/0,388/0,332.
- **V igri** (`js/world-pikes.js`, `PKS2`): tla obdržijo svojo svetlost, odtenek pa vzamejo iz teh barv (65–75 %); pod gozdno mejo sivo rjava namesto zelene, v tundri sivo rjava namesto rdečkaste, proti vrhu granit. Sneg, prašni rob in senčenje ostanejo. Od odločitve 9. 12. enako tudi asfaltna `pikes` (`docs/proge/pikes.md`). Gostota gozda nespremenjena (proračun risanja).
- **Slike** (kamera za avtom, 300–5900 m): `docs/slike/realizem/pikesg-pred.webp`, `pikesg-po.webp`.

## Dan dirke (makadam, 10. 12. 2026)

- **Raziskava.** V letih makadama (pred 2011) so gledalci stali samo na določenih mestih ob cesti (pri startu, na piknik prostoru na polovici, pri smučišču, na 9. milji, ob vrhu), tam so tudi kampirali; na gramozu je nevarnost leteč kamen, zato redarji gledalce držijo za ograjo iz pregrad. Viri (samo dejstva): stran organizatorja dirke s pogostimi vprašanji (mesta za gledalce in kampiranje), mestni turistični vodnik (asfaltiranje 2002–2011, gramoz), članek lokalnega časopisa 29. 6. 2014 (pravila za gledalce). Brez slik in zemljevidov iz virov.
- **V igri** (`js/world-pikesg.js`, `World.ext.pikesgDan`, kliče ga `pkHistoric` v `js/world-pikes.js`, samo `pikesg`): prenosna stranišča v vrsti, enobarvni šotori, stožci ob robu, redarji v svetlečih jopičih in lesene pregrade (A-noge, deske oranžno-bele). Pri startu za gnečo gledalcev (start in boksi so že polni), pri cilju in na petih mestih za gledalce (1000, 1959, 2620, 3990, 5310 m). Besednjak kot asfaltni dan dirke (#1702, `js/world-pikes-dan.js`), a preprosteje, kot v letih makadama: brez jeklenih ograj, zastavic in modrih oblazinjenih pregrad. Nič ne trči, vse je v obstoječih kosih sveta.
- **Možnosti** (`?pikesgDan=a|b|c|0`, privzeto C): A samo start in cilj (5 stranišč, 2 šotora, 9 stožcev, 5 redarjev); B še mesta za gledalce (18, 7, 18, 10); C kot B in 12 pregrad; 0 brez.
- **Obremenitev** (`tools/obremenitev.mjs pikesg`): klici risanja enaki kot prej (največ 210), oglišč +1,3 tisoč (največ 645 tisoč).
- **Slike možnosti** (66, 950, 3940 in 5250 m): `docs/slike/pikesg-dan-dirke-a.webp`, `-b.webp`, `-c.webp`; vprašanje `pikesg-dan-dirke` v `docs/vprasanja.md`.
- **Slike** (kamera za avtom, ležeče, pred in po): `docs/slike/pikesg-dan-dirke-50m-pred-po.webp` (start: šotor, stranišče, pregrada), `docs/slike/pikesg-dan-dirke-3962m-pred-po.webp` (mesto za gledalce: šotor in stranišča).

## Predmeti makadama na terenu (B299, 23. 12. 2026)

Popis po 200 m: issue #1627 (komentar 7974747015). Popravljeno je samo, kar velja za makadam (`js/world-pikes.js`, `pkHistoric`, in dve vrstici z `K.mk`); `pikes` je enaka.

| Kaj | Prej | Potem |
|---|---|---|
| Stari avti (prej 56, zdaj 54): zakopani na strani proti bregu | do 1,11 m; 26 avtov več kot 0,4 m | kolesa na tleh (odstopanje do 0,04 m), avto nagnjen s pobočjem |
| Avti, v katerih stoji drevo, skala ali drug predmet | 10 | 0 |
| Bale s tujim predmetom | 28 od 513 | 0 od 492 |
| Ograje skozi opazovalnice, agregate in rastje | 25 od 162 | 4 od 143 (posamezen kamen ob nogi) |
| Znaka v skali (5476, 5500 m) | 2 | 0 |
| Prenosna televizija: zakopana na eni strani | 0,87 m | 0,44 m, nagnjena s tlemi |
| Pobarvan prehod za pešce čez gramoz (2190 m) | da | ne; pot in opozorilni znak ostaneta |
| Komentator pri 5854 m | vrstica se ni predvajala (ključ `Olympic`) | `Ovinek pod vrhom`; test preveri vse kraje |
| Komentator pri zbiralniku | »down on the right« | brez strani (vprašanje 2) |

Slike pred in po (1640, 2150, 2640, 5290 m): `docs/slike/pikesg-predmeti-pred-po.webp`. Obremenitev: največ 211 klicev, 645 tisoč oglišč.

**Drugi krog (61 slik, vsakih 100 m).** Ocene 1–5: cesta / predmeti / stavbe / rastje; »–«: tam ni ničesar.

| Odseki (m) | Ocena | Zakaj ne 4 |
|---|---|---|
| 0–200 | 4 / 4 / 4 / 3 | gozd: skupno s `pikes` (#1581) |
| 200–400 | 4 / 3 / – / 3 | zbiralnik ob cesti (skupno s `pikes`), gozd |
| 400–1800 (7 odsekov) | 4 / 4 / 4 / 3 | gozd |
| 1800–2600 (4 odseki) | 4 / 4 / 4 / 3 | gozd |
| 2600–3200 (3 odseki) | 4 / 4 / 4 / 3 | gozd |
| 3200–4000 (4 odseki) | 4 / 4 / – / 4 | |
| 4000–4400 (2 odseka) | 4 / 3 / 4 / 4 | popravljeno 23. 12.: Devil's Playground je desno (`pikes-osm.md`) |
| 4400–5800 (7 odsekov) | 4 / 3 / – / 4 | popravljeno 23. 12.: pešpot je levo in samo tam, kjer je v OSM ob cesti (`pikes-osm.md`) |
| 5800–6000 | 4 / 3 / – / 4 | pešpot; zobata železnica pri 5807 (skupno s `pikes`) |
| 6000–6118 | 4 / 4 / 4 / 4 | |

Teren ob cesti ni ocenjen: na več odsekih je levo in desno obrnjen, odločitev `d12-pikes-teren` čaka uporabnika. Po spremembi terena se predmeti postavijo sami, ker višino in nagib berejo iz tal.

**Vprašanja.**
1. Katero obdobje kaže okolica? Zdaj je mešano: stari avti in hiša na vrhu, a današnje pešpoti, parkirišča in stranišča iz OSM. Predlog: današnje predmete obdržati, za starejše stanje ni vira z odprto licenco.
2. Na kateri strani se s ceste vidi zbiralnik? Po OSM je levo, najmanj 441 m stran, v igri pa je ob cesti desno (skupno s `pikes`).
3. Rumeni bori med 180 in 700 m: vrste drevja v virih ni; ostanejo, dokler ni vira.

## Tretja faza (24. 12. 2026)

Veja `proge/pikesg-faza-3-2412`, slike `slike/pikesg-faza-3-2412`, mapa `pikesg-faza-3/`. Os, višine, širina, oprijem in rob trka so isti; `pikes` je po mreži in podatkih proge enak kot prej.

**Popravljeno: ploščate krpe na snegu in čez pešpot (~4000–4850 m).** Ob cesti so na snežišču ležale rjave, sive in olivne krpe ravne barve, ki so ponekod prekrile tudi pešpot. Prihajale so iz petih slojev: grušč, plazovi in talne krpe obeh prejšnjih krogov, vejevje in listje (`js/world-chase-bt11.js`) ter makadamske pahljače. Na snegu in ob pešpoti se zdaj ne narišejo, pot je neprekinjena; drobno rastje in kamni ostanejo. Pri vseh petih slojih se upošteva tudi polmer krpe, zato ne sega čez rob snega ali na pot. Izmerjeno po ogliščih se je svet spremenil med ~4000 in 4850 m in pri nekaj krpah ob poti v prvih 200 m. Stikalo je `brez` v `goreRob` (`js/world-pikes.js`), nastavljeno samo za `pikesg`. Pogled 4400 in 4500, naprej in nazaj, dan, dež in noč.

**Obremenitev** (`tools/obremenitev.mjs`, 6 točk): do 144 klicev risanja in 499 tisoč oglišč (prej 154 in 511 tisoč). Celoten svet: 815 mrež (prej 814). Golden sveta za `pikesg` je treba osvežiti (spremenjeni sta samo skupini `rob:MeshLambertMaterial`, krpe, in `-:MeshPhongMaterial`, bele črte).

**Najdbe na vozišču, niso v kodi.** Površino ceste ureja naloga za relief makadama (`proge/makadam-relief-2412`), zato so tukaj samo opisane:

1. 0–4650 m: ob obeh robovih je raven oranžno rjav pas z vzorcem, podobnim tlakovcem; na makadamu bi bil nizek greben nasutega grušča.
2. 4650 m do vrha: sledi staljene vode so skoraj črne proge in sivi ovali; vlažen makadam bi bil samo malo temnejši od suhega.
3. Sivi ploščati drobci na robu vozišča (0,15–0,95 m znotraj roba, `js/world-chase-bt82.js`) in posamezni kupčki nasutja (`js/world-chase-bt52.js`) so videti kot nalepke.

**Ostanki, skupni s `pikes`** (ne spreminjano): reševalno vozilo pri 1850 m in rdeče vozilo pri 3050 m stojita na škatlastem podstavku; meglica pri 3050 m; veliki ravni trikotniki in raven rob snega pri 5200 m, oster rob snega pri 4500 m levo; ravne krpe dlje od ceste. Teren čaka #2102 in #1828.

**Bela črta (odločitev uporabnika 24. 12.: B, brez črte, portal ostane).** Barvane črte čez makadam na merilnih točkah (1110, 2360, 3730 in 5090 m) ni več; portali, startna in ciljna črta ter `pikes` so enaki. Slika `5100-brez-crte.jpg`.

## Vir

- **Pot in višine**: postavitev in višine (`points`, `elev` v `js/tracks/pikes.js`) sta ročno narisani, pomanjšana različica (~6,2 km, ~440 m vzpona) resnične ceste; ne uporabljata podatkov OpenStreetMap ne višinskega modela. Resnične številke (19,99 km, 156 ovinkov, start na 2862 m, vrh na 4301 m) so splošno znana zemljepisna dejstva.
- **Kraj** (kamnina, rastje, podnebje, makadam in asfaltiranje): javna dela zveznih ustanov ZDA (geološki zavod USGS, gozdna služba USDA Forest Service), v javni lasti (*public domain*); vpisano v `README.md`, »Zasluge«.
