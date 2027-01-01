# Pikes Peak (makadam), ZDA (kronometer, dirka)

[← Vse proge](../../README.md#proge) · proga `pikesg` (`js/tracks/pikesg.js`); različica proge [Pikes Peak](pikes.md) (`pikes`)

Zgodovinski vzpon na Pikes Peak po makadamu, kot pred letom 2011, ko je bil večji del ceste na vrh neasfaltiran. Cesta je ista kot na asfaltni različici: postavitev, višine od 2862 m do vrha na 4301 m, kraji, ovinki, kontrolne točke CP1–CP4 in okolica (svet `js/world-pikes.js`). Drugačna je podlaga: rožnato siv granitni gramoz s kolesnicami in valovi, brez robnikov, z manj oprijema; za avtom se dvigata prah in kamenje. Svoje ima tudi rastje ob cesti (prašni pas, `js/world-pikesg.js`), vreme, komentatorja in živali.

- **V meniju** proga nima svoje kartice: izbereš jo na kartici Pikes Peak z možnostjo *Road · Gravel*. Takrat ploščica *Single race* na naslovnici pokaže maketo makadama (`assets/tracks/pikesg.webp`, v dežju `pikesg-rain.webp`); kartica proge kaže zemljevid od zgoraj, skupen obema različicama.
- **Načini** so isti kot na asfaltu (kronometer in dirka z 21 tekmeci), rekordi, duhovi in lestvice razredov pa so ločeni (svoj `id`; od 24. 12. 2026 `recId: 'pikesg3'` (relief čez cesto), prej od 23. 12. 2026 `'pikesg2'`, ker se je z asfaltno cesto spremenil višinski profil).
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
- **Rob vozišča** (`js/world-pikesg.js`): nasip grederja in gol granitni drobir, ki se raztrosi v tla ob cesti (spodaj, »P18, 1. krog videza«); skupni prehod ceste v okolico (`js/world-prehod.js`) je zato na tej progi izključen (`prehod: 0`).
- **Rastje ob cesti** (`js/world-pikesg.js`, samo za `pikesg`): prašni pas, ki ga je makadam pustil na rastju. Pod gozdno mejo nizek brin, medvednica in petoprstnik (od 1. 1. 2027 iz majhnih nizkih šopov), posuti z rožnato sivim prahom (bolj ob cesti, manj stran od nje); nad gozdno mejo blazinaste rastline in šopi trav tundre med grusom; pod cesto, kjer pobočje pada, vršaji odplavljenega gramoza (erozija). V najnižjem pasu, za startnim prostorom, posamični rumeni bori na suhih pobočjih (zgoraj, »Rastje v igri«).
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

## Relief čez cesto (24. 12. 2026)

- **Želja uporabnika:** vse makadamske ceste naj bodo nagubane kot Killar. Makadamska cesta ima zato pod kolesi isto vrsto površine (`js/makadam-relief.js`, `def.cross` v `js/tracks/pikesg.js`, moč `K: 0.85`, seme 4301); asfaltna `pikes` ostane gladka. **Vožnja se spremeni prek podatkov proge**, koda fizike je nedotaknjena.
- **Površina:** 65 kolotekov, kotanj, grebenov in prečnih žlebov; od −0,28 do +0,15 m, prečni nagib v srednjih 60 % širine do 6,7 %, več kot 5 cm odmika na 57 % dolžine. Prečni nagib (do 2 %) se vrti okoli sredine ceste; 10 m pred ovinki s polmerom pod 60 m, v njih in 10 m za njimi je cesta prečno ravna (prej je nizka stran nagiba na notranji strani ostrega ovinka avte nosila ven). Relief se umakne na štartu, cilju, kontrolnih točkah in ustjih stranskih cest (ravno do 2 mm); v ovinkih s polmerom pod 60 m in tik pred njimi ni prečnih žlebov in kotanj.
- **Risanje:** ista površina kot pod kolesi, merjeno v ogliščih, **med njimi in do roba ceste**: odmik narisane ceste največ 5,3 cm (meja testa 6 cm), nad 2 cm na 0,01 % trikotnikov. Trikotniki, ki se končajo na robu ceste, se zdaj razdelijo (prej je bil zunanji pas 3,5 m ena ravna ploskev, do 10 cm nad površino pod kolesi pri 3245 m). Normale ceste sledijo površini, zato relief vidita sonce in žarometi; kotanje in grebeni so dodatno osenčeni z barvo oglišč, na široki cesti z blagim reliefom sorazmerno močneje. Na telefonu 133 klicev risanja in 441 tisoč oglišč (na najbolj polnem mestu 148 in 517 tisoč; meja 300 klicev in 900 tisoč oglišč).
- **Vožnja** (`node tools/makadam-relief.mjs pikesg`, 80 avtov, suho in dež): na cilj pride 159 od 160 voženj (cisterna v dežju ne pride ne prej ne potem), reševanj 24 (prej 25), povprečni čas 260,1 s (prej 259,5 s), največ 10,5 m čez rob (prej 10,5 m), voženj z več kot 2 m čez rob 17 (prej 16), padcev 0, nobene nove zabeležke (orodje konča z 0).
- **Rekordi:** nov ključ `recId: 'pikesg3'`. Proga nima svojih medalj; reli avto na samodejnem pilotu 199,5 s suho (prej 199,2 s) in 253,3 s v dežju (prej 252,6 s).
- **Slika** (kamera za avtom, prej/potem: suho 3240 m, dež 915 m, noč 3240 m): `docs/slike/makadam-relief-2412-pikesg.webp`. Ponoči je relief viden samo v snopu žarometov.
- **Predpostavka brez vira:** moč reliefa (blažja od Killarja: široka, redno gredirana cesta); številk o globini kolotekov viri ne dajejo.

### Površina ceste: trije popravki (24. 12. 2026)

Napake, opažene ob tretji fazi okolice (površina je del te naloge), odpravljene z reliefom vred:

- **Oranžno rjav pas ob robu (0–4650 m):** pas 0,9 m ob robu je bil narisan s surovo teksturo makadama (kamni 5–25 cm, oranžno rjav), zato je ob svetlo rožnati cesti stal kot tlakovan trak. Zdaj je to **nizek greben odrinjenega gramoza** v materialu ceste same (ista tekstura in barva kot vozišče, rahlo svetlejši vrh, temnejše vznožje), visok 5–10 cm, ob ustjih stranskih cest raven. Vir: javni priročnik za vzdrževanje makadamskih cest (zvezna uprava za ceste ZDA, »Gravel Roads: Construction and Maintenance Guide«, 2015): greder pri profiliranju pusti ob robu vozišča »light windrow«. Višina grebena je ocena (vir številke ne daje).
- **Skoraj črne sledi od 4650 m do vrha:** film snežnice in potočki čez cesto so bili narisani z barvo mokrega asfalta (skoraj črna, z zrcalnimi lužami). Na makadamski cesti zdaj samo **potemnijo gramoz pod sabo** (množenje barve, najtemneje približno 0,64 suhega tona, malo topleje), zrcalnih luž čez relief ni. Vir: »Reflectance and albedo differences between wet and dry surfaces« (Applied Optics 25, 1986): moker pesek ali prst je ista snov, opazno temnejša. Faktor 0,64 je ocena v razponu, ki ga vir opisuje, ne izmerjena vrednost te ceste. Asfaltna `pikes` ima film in luže kot prej.
- **Sivi kupi in proge ob robu:** kratke proge drobirja tik ob robu (plast za odbojno ograjo, prvi del) in kupi odrinjenega materiala (plast ob robu) so ležali kot nalepke nad cesto in se z grebenom podvajali, zato so za makadamsko progo odstranjeni; greben jih nadomesti. Prašne travne šope in plast za ograjo ostanejo.
- **Modul reliefa:** mreža, ki množi podlago (vlažen film), se s cesto premakne in razdeli, senčenja kotanj pa ne dobi še enkrat (prej je film pri 4800 m postal skoraj črn).
- **Poraba** (telefon, `tests/browser/perf.test.mjs`): 131 klicev risanja in 389 tisoč oglišč, na najbolj polnem mestu 147 in 463 tisoč (pred popravkom površine 133 in 441 tisoč, največ 148 in 517 tisoč); meja 300 klicev in 900 tisoč oglišč. Asfaltna `pikes`: 133 klicev in 372 tisoč oglišč (največ 169 in 462 tisoč).
- **Slika** (kamera za avtom, prej/potem pri 4800 m: suho, dež, noč): `docs/slike/makadam-relief-2412-pikesg-povrsina.webp`.

## Sedmi krog videza (27. 12. 2026, veja `proge/pikes-demo-7-2712`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Sedmi krog videza«). Na makadamu je najbolj viden grušč s kamni namesto gladkih zelenkastih tal nad gozdno mejo (3700 m), sneg brez belih trikotnikov (5200 m) in pešpot v snovi tal. Viseče skale ob cesti so vsajene v breg (odločitev 27. 12., »Viseče skale« v `docs/proge/pikes.md`).

## Nov krog videza (28. 12. 2026, veja `proge/pikes-videz9-2812`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Nov krog videza: deset najšibkejših mest«). Na makadamu je razlika največja: belih pasov ob robu in ravnih prečnih črt ni več, vozišče je po vsej progi rožnato siv granitni drobir z vidnimi kolesnicami, greben ob robu se zlije s tlemi. Oblika ceste (`cross`, `js/makadam-relief.js`) in s tem vožnja sta enaki. Videz čaka na potrditev uporabnika.

## Dvanajsti krog videza (30. 12. 2026, veja `proge/pikes-videz12-k1396-3012`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Dvanajsti krog videza«). V gneči 22 avtov na NIZKI največ 1002 → 863 tisoč oglišč (meja 900). Videz čaka na potrditev uporabnika.

## Trinajsti krog videza (30. 12. 2026, veja `proge/pikes-videz13-k1438-3012`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Trinajsti krog videza«). Na makadamu je najbolj viden grus: bolj peščen, manj oranžen, z blažjo črto ob robu. Videz čaka na potrditev uporabnika.

## Štirinajsti krog videza (30. 12. 2026, veja `proge/pikes-videz14-k1463-3012`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Štirinajsti krog videza«): rjasta gozdna tla z zelenimi blazinami, zlato zelena alpska trata, rožnat granit in več snega pri vrhu. Makadam sam je enak. Videz čaka na potrditev uporabnika.

## Petnajsti krog videza (30. 12. 2026, veja `proge/pikes-videz15-k1493-3012`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Petnajsti krog videza«): na pobočjih nad gozdno mejo travne stopnje po plastnicah. Makadam sam je enak in ostane brez talnih črt. Videz čaka na potrditev uporabnika.

## Šestnajsti krog videza (30. 12. 2026, veja `proge/pikes-videz16-k1518-3012`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Šestnajsti krog videza«): namesto travnih stopenj tundra v krpah po satelitski karti, manj snega pri vrhu. Makadam sam je enak in ostane brez talnih črt. Videz čaka na potrditev uporabnika.

## Sedemnajsti krog videza (30. 12. 2026, veja `proge/pikes-videz17-k1537-3012`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Sedemnajsti krog videza«): junijsko zelene trepetlike, tanjši travni šopi, razpokana skala in drobnejši grušč, nad 4000 m manj snega (približno 4 % tal). Makadam sam je enak in ostane brez talnih črt. Videz čaka na potrditev uporabnika.

## Osemnajsti krog videza (30. 12. 2026, veja `proge/pikes-videz18-k1582-3012`)

Skupaj z asfaltno cesto (`docs/proge/pikes.md`, »Osemnajsti krog videza«): zamolklo zelena podrast in odprte krošnje borov *Pinus flexilis*. Makadam ima svetlejše zbite kolesnice in temnejši nasuti drobir med njimi in ob robu; ostane brez talnih črt. Videz čaka na potrditev uporabnika.

Neodvisen pregled K1612 (31. 12. 2026): DA; ponoči na VISOKI z 22 avti 304 → 298 klicev (`docs/proge/pikes.md`).

## Brez nevidne ograje (31. 12. 2026, veja `proge/pikes-ograja-K1713-3112`)

Kot na asfaltu (`docs/proge/pikes.md`, »Brez nevidne ograje«): odprtih 2,84 km levo in 1,33 km desno, avto več kot 11,5 m od roba ceste se vrne na progo. Makadam ima svoj `def.rock` (ograje, penaste stene in mreže stojijo malo drugače: 1527,5 m levo, 2387,5 m desno). Trdih je tudi 158 narisanih vozil in stavb (`def.pillars`).

## P18, 1. krog videza (1. 1. 2027, veja `proge/pikesg-P18-0101`)

Primerjano z viri na 13 mestih (300, 950, 1640, 2150, 2640, 3100, 3430, 3700, 4200, 4800, 5290, 5630 in 5900 m od starta): gramoz te ceste je bil rožnato siv zdrobljen granit, ki ga je greder puščal ob robu v svetlem nasipu, nevihte pa so ga odnašale v jarke in po pobočju navzdol (USDA Forest Service in USGS o eroziji ob cesti, priročnik za makadamske ceste 2015); nad gozdno mejo je med travami tundre večina tal gol granitni drobir (Sentinel-2). Popravljeno:

1. **Rob vozišča**: gramoz se ni več končal z ravno, kot z nožem odrezano črto ob zeleni podrasti. Zunaj nasipa je zdaj 0,6–6 m golega drobirja z raztresenimi kamni, neenakomerno širok, tudi ob ustjih stranskih poti; nasip ima neenakomeren greben in razsuto vznožje. Pobarvana so obstoječa oglišča tal, zato ni novih ploskev, »nalepk« ali klicev risanja.
2. **Barva**: drobir ob robu ima odtenek gramoza na cesti (svetlejši zgoraj); cesta nad gozdno mejo je za 5 odstotkov manj modra, da sedi k tlom. Gola tla ob cesti obdržijo svojo barvo, zelene lise trav se začnejo šele za njimi.
3. **Odplavljeni gramoz**: pod vkopi plitev jarek (samo senčenje, višine ostanejo), na nižji strani 48 jezikov odplavljenega gramoza, dolgih 14–45 m.
4. **Nizko rastje**: brin, petoprstnik, lepnice in šaši so iz majhnih šopov pri tleh namesto velikih zvezdastih listov; na NIZKI pol manj šopov.
5. **Dež**: gol drobir in nasip se zmočita skupaj s cesto (prej sta ob temni cesti ostala suha in svetla).

Potek, širina, višine, prečni profil in trki so nespremenjeni. Na NIZKI enako klicev risanja kot prej in do 1 odstotek več oglišč (`tools/obremenitev.mjs`). Videz čaka na potrditev uporabnika.

## P18, 2. krog videza (1. 1. 2027, veja `proge/pikesg-P18-0101`)

Podrobnosti na istih 13 mestih kot v 1. krogu, dodatno vožnja s prahom (1640 m) in dež (680, 2640 in 4450 m). Popravljeno:

1. **Površina ceste**: rebra (»washboard«) skupnega makadama so bila najmočnejša prav v kolesnicah in so bila videti kot sled traktorja; zdaj so tam šibkejša. Raztreseni kamni imajo odtenek ceste (prej sivo vijolični). Na zunanji strani ovinkov leži droben nasut pesek (splošna lastnost makadamskih cest, brez vira prav za to cesto), ton ceste se na 15–60 m rahlo menja.
2. **Nasip in bankina**: nasip grederja je brez svetlega pasu in vijolične črte, njegovo vznožje in bankina imata barvo ceste, tudi na senčni strani in pod vrhom. Drobir ob cesti je drobnejši, ob ustjih stranskih poti je gramoz neenakomerno razsut.
3. **Klanci**: gola pobočja segajo do 32 m od ceste in imajo žlebiče dežja, skala v vkopih ima barvo granita. Pod strmimi vkopi ležijo odpadle granitne plošče, velike 22–60 cm (547 na VISOKI, 290 na NIZKI; brez trkov). Snežne zaplate nimajo več trdega svetlega roba.
4. **Sence** dreves in avta so enako temne na cesti, nasipu in bankini (na NIZKI šele od 4. kroga, glej tam).
5. **Prah** ima barvo preperelega granita (prej rumenkasto zelen), je večji in se počasneje razkadi; samo videz (`dust`).
6. **Dež**: moker makadam, nasip in bankina imajo isti odtenek (prej moder), voda v udarnih jamah in kolesnicah je blatna (prej skoraj črna).

Potek, širina, višine, prečni profil, fizika in trki so nespremenjeni. Na NIZKI (`tools/obremenitev.mjs`) največ 157 klicev risanja in 552 tisoč oglišč, na istih mestih v okviru 1 odstotka glede na stanje pred P18. V `tests/golden/proge/pikesg.json` se spremenijo `world.pikesg.verts` (3460849 → 3652418), `world.pikesg.world` in skupine `-:MeshLambertMaterial`, `-:MeshPhongMaterial`, `ao:MeshBasicMaterial`; posnetkov ta veja ne osvežuje. Viri so isti kot v 1. krogu; samih poročil gozdne službe omrežje seje ni odprlo, zato samo povzetki iskanja. Videz čaka na potrditev uporabnika.

## P18, 3. krog videza (1. 1. 2027, veja `proge/pikesg-P18-0101`)

Največja preostala razlika: cesta je bila z višine kamere videti kot preorana njiva (globoke brazde, grude, prečna rebra po celi širini, bleščeči kamni v sencah). Greder tako cesto zgladi in utrdi, promet pa jo zvozi v svetlejšo sled (FHWA, priročnik za makadamske ceste 2015; EPA, »Gravel Roads Maintenance and Design Manual«; Michigan Tech, »Gravel PASER Manual«). Primerjano na istih 13 mestih, suho, v dežju, ponoči ter na SREDNJI in NIZKI. Popravljeno:

1. **Površina**: zglajen, utrjen makadam z drobnimi vzdolžnimi progami grederja in čisto zvoženo sledjo; grude so skoraj ravne, rebra ostanejo samo v ovinkih (v resnici nastajajo tam, kjer vozila močno zavirajo in pospešujejo). Drobir je rahel le ob robu in na bankini. (Ravnejše grude in rebra samo v ovinkih veljajo v igri šele od 4. kroga, glej tam.)
2. **Sence** na cesti so mirnejše in toplejše, kamni v njih se ne svetijo več; mehke temne lise skupne »neravne podlage« so na cesti in ob njej šibkejše.
3. **Dež**: enakomerno rjav moker makadam brez svetlih prog; voda je v kratkih, plitvih in blatnih lužah namesto v dolgih trakovih. (Kratke luže veljajo v igri šele od 4. kroga.)
4. **NIZKA**: ista zglajena cesta, drobnejši kamenčki, brez močnih prečnih prog; odtenek je enak bankini, nad gozdno mejo bolj siv.

Spremenjen je samo videz ploskve v `js/world-pikesg.js`: brez novih oglišč, slik, materialov in klicev risanja; potek, širina, višine, prečni profil, fizika in trki ostanejo. `tests/pikesg.test.js` na novo preveri, da so vrstice skupnih senčilnikov, na katere se ta videz naslanja, še na svojem mestu. V `tests/golden/proge/pikesg.json` se glede na 2. krog ne spremeni nobeno število oglišč ali mrež. Na NIZKI (`tools/obremenitev.mjs`) enako kot po 2. krogu: največ 157 klicev risanja in 552 tisoč oglišč. Videz čaka na potrditev uporabnika.

## P18, 4. krog videza (1. 1. 2027, veja `proge/pikesg-P18-0101`)

Primerjano z istimi viri na 9 mestih po celi progi (420, 1150, 1900, 2350, 3100, 3800, 4900, 5650 in 6100 m od starta), na startni vrsti in kontrolnih točkah, med vožnjo, v dežju, ponoči, ponoči v dežju ter na SREDNJI in NIZKI. Popravljeno:

1. **Prah** za avtom ni več raven enobarven trak: dviga se od koles, se odpre v mehak oblak barve suhega granitnega peska in je ponoči tako temen kot cesta pod njim (samo videz, `dust`).
2. **Klanci**: žlebiči dežja na golih brežinah tečejo naravnost navzdol po strmini, vsak s svojo širino in globino; prej so bili narisani po plastnicah in so bili videti kot letnice v lesu.
3. **Črte** na startu, cilju in kontrolnih točkah so obrabljene in narisane v površino makadama: robovi so natrgani, v kolesnicah je barva skoraj zbrisana, skoznjo gledajo kamni (splošna lastnost barve na makadamu, brez vira prav za to cesto). Prej so bile čiste, ostre ploskve.
4. **Površina in dež**: grude so skoraj ravne, rebra so samo v ovinkih, luže so blatne, kratke in nepravilnih oblik, brez črnega obrisa; moker rob ob nasipu ni več trda temna črta.
5. **NIZKA**: cesta, nasip in bankina imajo po vsej progi isti ton kot na VISOKI (v gozdu topel, nad gozdno mejo sivkast), v dežju ni več svetlega nazobčanega pasu ob robu, sence tečejo čez cesto in bankino kot ena.

**Popravek prejšnjih zapisov**: dve stvari iz 2. in 3. kroga v igri nista prijeli, čeprav sta bili opisani kot narejeni. Umiritev skupne plasti makadama (grude, rebra, kratke luže) se ni vstavila, ker se skupna plast na material ceste položi šele na koncu gradnje sveta; zdaj se vstavi za njo. Popravek senc ob cesti na NIZKI ni prijel, ker skupni senčilnik NIZKE senco prebere drugače kot VISOKA. Oboje je zdaj preverjeno v končnem senčilniku, `tests/pikesg.test.js` pa lovi vrstni red in obe besedili.

Spremenjen je samo videz v `js/world-pikesg.js` in `dust` v `js/tracks/pikesg.js`: brez novih slik, materialov in klicev risanja; potek, širina, višine, prečni profil, fizika in trki ostanejo. V `tests/golden/proge/pikesg.json` se glede na 3. krog spremenita prstni odtis sveta in skupini `-:MeshLambertMaterial` (2 mreži in 12 oglišč manj, karirana trakova starta in cilja) in `-:MeshPhongMaterial` (24 oglišč manj, ravni beli trakovi kontrolnih točk). Na NIZKI (`tools/obremenitev.mjs`) enako kot po 3. krogu: največ 157 klicev risanja in 551,7 tisoč oglišč (`perf`: največ 154 klicev in 627 tisoč oglišč od dovoljenih 176 in 655 tisoč). Videz čaka na potrditev uporabnika.

## P18, 5. krog videza (1. 1. 2027, veja `proge/pikesg-P18-0101`)

Dokončano, kar je po 4. krogu manjkalo (1640, 2640, 3100 in 3700 m od starta; pregledano tudi na NIZKI in v dežju):

1. **Bolj zelena pobočja**: brežine in nasuta pobočja, ki so več let mirna, so zarasla v krpah (šopaste trave, šaši, nizka zelišča; krpe 5 do 30 m). Gola ostanejo prva dva metra ob nasipu, najstrmejši useki in večina tal pod vrhom; sneg je nespremenjen. Podlaga je pokrovnost Sentinel-2 iz razdelka »Realizem: barve tal«: gozd na 2800–3400 m, ~71 % alpskih trav na 3600–4100 m. Razpored posameznih krp je izmišljen, odtenek pa namenoma zelenejši od tam izmerjenega (posnetka sta poznopoletna, trava je takrat sivo rjava), ker so bolj zelena pobočja želja uporabnika.
2. **Senca pri 3700 m**: pas ob robu ceste v senci ni več temnejši od ceste, tla zunaj njega niso več modrikasta.
3. **Črta pri 1640 m desno**: zunanje vznožje nasipa se v tonu in osvetlitvi zlije z bankino, brez tanke temne črte. Svetlejše je samo v suhem; v dežju bi se videl svetel pas.

Spremenjen je samo videz v `js/world-pikesg.js` (barve obstoječih oglišč in senčilnik): brez novih slik, materialov, oglišč in klicev risanja; potek, širina, prečni profil, fizika in trki ostanejo. Golden ni osvežen. Videz čaka na potrditev uporabnika.

Slike prej/potem (suho, VISOKA): veja `slike/pikesg-P18-0101`, `k5-1640`, `k5-2640`, `k5-3100`, `k5-3700`.

Testi: `pikesg`, `razdelitev`, `stamp` in `tools/stamp.js --check` zeleni. `testne-proge` pade (2 od 3) zaradi datotek zamrznjenih prog, ki se razlikujejo od `main`; enako pade na glavi pred tem krogom.

Manjka: testi v brskalniku in `fleet` (tečejo); na NIZKI ostane pri 3700 m v senci zelo rahel vijoličen odtenek tal zunaj pasu.

## Vir

- **Pot in višine**: postavitev in višine (`points`, `elev` v `js/tracks/pikes.js`) sta ročno narisani, pomanjšana različica (~6,2 km, ~440 m vzpona) resnične ceste; ne uporabljata podatkov OpenStreetMap ne višinskega modela. Resnične številke (19,99 km, 156 ovinkov, start na 2862 m, vrh na 4301 m) so splošno znana zemljepisna dejstva.
- **Kraj** (kamnina, rastje, podnebje, makadam in asfaltiranje): javna dela zveznih ustanov ZDA (geološki zavod USGS, gozdna služba USDA Forest Service), v javni lasti (*public domain*); vpisano v `README.md`, »Zasluge«.
