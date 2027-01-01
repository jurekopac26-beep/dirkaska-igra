# Biķernieki, Latvija

[← Vse proge](../../README.md#proge) · proga `bikernieki` (`js/tracks/bikernieki.js`, okolica `js/world-bikernieki.js` na skupnem graditelju `js/world-rbring.js`; načrt v [`docs/nove-proge-1-0.md`](../nove-proge-1-0.md), skupina N3)

Dirkališče v gozdnem parku Biķernieki na vzhodnem robu Rige, med četrtmi Mežciems in Purvciems, v pravi postavitvi in pravem merilu: hitri krog (**3,65 km**, 3.654 m na naši črti), v smeri urinega kazalca, **4 krogi**, z boksi. Start in cilj sta na dolgi ciljni ravnini pred boksi. Potek je iz OpenStreetMap, višine iz višinskega modela Copernicus GLO-30 (brez krošenj dreves in stavb): ciljna ravnina leži nizko (start 6,2 m nad morjem), najnižje je ob jezeru Linezers (~1,3 km), za klancem od jezera se proga dvigne na peščene sipine (najvišje ~1,7 km, 21 m nad jezerom), s sipin se spusti po najstrmejšem delu (10,3 %, ~2,97 km). Med vožnjo se pod uro izpišejo opisna imena ovinkov (Desni pregib, Lasnica, Levi za lasnico, Vzpon skozi gozd, Desni v gozdu, Spust k jezeru, Levi ob jezeru, Jezero Linezers, Klanec od jezera, Peščene sipine, Zahodni ovinek, Gozdna ravnina, Severni ovinek, Desni na klancu, Levi na vrhu, Spust, Desni pred ravnino, Levi na ravnino, Ciljna ravnina).

- **Krog:** s ciljne ravnine skozi **desni pregib** v **lasnico** na južnem koncu (najožji polmer na naši črti 25,6 m), **levi za lasnico** in **vzpon skozi gozd**, **desni v gozdu**, **spust k jezeru** in **levi ob jezeru** (jezero Linezers na levi), **klanec od jezera** na sipine, dolgi desni **zahodni ovinek**, **gozdna ravnina**, **severni ovinek**, **desni na klancu**, **levi na vrhu**, **spust** s sipin, **desni pred ravnino** in **levi na ravnino** nazaj na ciljno ravnino. 12 ovinkov, zavitost na naši črti ~242 °/km.
- **Cesta in boksi:** asfalt širine 11 m z rdeče-belimi robniki; sedem peščenih izletnih con po obrisih OSM (glej »Peščene cone«), drugod pokošena trava; ograje so večinoma več kot 3 m od roba ceste (95 % dolžine), bliže samo zid boksov (2,5 m). Boksarska steza je na levi strani ciljne ravnine (od 120 m pred črto do 240 m za njo), 13 garaž od 55 m pred črto do 65 m za njo (igralčev boks 10 m za črto), zid boksov z lovilno ograjo, startni portal s semaforjem.
- **Okolica (do ~60 m od ceste):** borov gozd s smrekovimi sestoji in brezami (po rabi tal in višini krošenj), na odprtem pokošene trate s peščenimi zaplatami, v mokrih kotanjah visoka trava; **jezero Linezers** (OSM `natural=water`) levo ob cesti za levim ovinkom ob jezeru (najbliže ~6 m za ograjo, ~1,5 km), še pet ribnikov in jezerc v gozdu, ob bregovih in v dveh trstiščih (OSM `wetland=reedbed`) šopi trstja; stavbe ob progi iz OSM kot preproste stavbe z ravnimi strehami (beli in sivi omet, rumena opeka, siva obloga); pet tribun (MEŽCIEMS, BIĶERNIEKI, RĪGA, LATVIJA, VIDZEME), latvijske zastave na drogovih, TV stolpi, transparenti samo z imeni krajev in pokrajin (BIĶERNIEKI, RĪGA, STARTS · FINIŠS, LATVIJA, MEŽCIEMS, PURVCIEMS, LINEZERS, VIDZEME), redarji, snemalci, mehaniki in redke mirne skupine gledalcev, kot na drugih pravih progah. V gozdu srne, lisice in zajci, kupi hlodov in podrta drevesa; kmetij ni (mestni gozdni park).
- **Obcestje (do ~165 m od ceste):** ceste iz OSM, kot tečejo in se stikajo (`js/world-bikernieki-obcestje.js`): mestna glavna ulica na jugu (2, 3 in 4 pasovi po OSM `lanes`), ulica na vzhodu (4 pasovi), asfaltna cesta brez razreda, dovozne ceste kompleksa (asfalt, privzeto; ena iz tlakovcev, svetlejša) in vozne poti parkirišč; parkirišča (OSM `amenity=parking`); avtobusno postajališče ~47 m od proge (drog s prazno tablo, klop in koš; OSM `bench=yes`, `bin=yes`, `shelter=no`). Širine (oznak širine OSM tu nima): število pasov krat širina pasu v razponu latvijskih priporočil za projektiranje cest (Latvijas Valsts ceļi 2023 po LVS 190-2: pasovi 3,0–3,75 m) in rob ob robniku na obeh straneh: glavna ulica pas 3,5 m in rob 0,5 m (8, 11,5 in 15 m), ulica na vzhodu 3,25 m in 0,5 m (14 m), cesta brez razreda 3,0 m in 0,25 m (6,5 m); brez oznake pasov po razredu (cesta brez razreda 5,5 m, dovozne ceste 3,5 m, vozne poti parkirišč 5,0 m); kjer se cesta nadaljuje v ožjo, se zoži na do 30 m. Podhodi pod progo (OSM `tunnel=yes`) niso narisani, ceste se ustavijo ob ograjah; pešpoti, kolesarska steza in gozdne poti so v `js/world-bikernieki-poti.js` (spodaj). Kamp navijačev (avtodomi in prikolice) se cestam umika; narisane so samo parcele do 200 m od proge (druge s steze niso vidne, njihove celice ostanejo brez dreves). Perf: glej »Zmogljivost na telefonu«.
- **Poti gozdnega parka (do ~62 m od proge):** steze, gozdne ceste in pešpoti iz OSM (`js/world-bikernieki-poti.js`, `tools/bikernieki/poti.py`, 8. 12. 2026; 85 odsekov, ~6,8 km): steze po tleh (`highway=path`, brez podlage ali `surface=ground`) 0,8 m, slabo vidne (`trail_visibility=bad`) 0,6 m in bledejše, gozdne ceste (`highway=track`) 2,5 m, asfaltne pešpoti in kolesarska steza 2,0 m, utrjena gozdna cesta, po kateri pozimi teče tekaška proga (`surface=compacted`, `piste:type=nordic`), 3,0 m, stopnice 1,2 m (od 25. 12. s posameznimi stopnicami, gl. »Stopnice in vrata«); od spajanja Realizma 15 (`js/world-realizem15-bikernieki.js`, iste poti iz OSM) ta datoteka riše samo slabo vidne steze, stopnice in opremo, ostale poti riše Realizem 15 (brez dvojnega risanja; podatki ostanejo za usmeritev klopi in debel); širine privzete (oznak širine OSM tu nima). Barva peščenih gozdnih tal (borov gozd na pesku), asfalta in utrjenega gramoza. Klopi z naslonom (10, obrnjene proti najbližji poti; tisti ob postajališču ostane obcestju), koši (6), debla čez pot (`barrier=log`, 4; dolžina ~3 m privzeta) in drog za zgibe (`fitness_station=horizontal_bar`; višina 2,2 m privzeta). Znotraj ograj nič: poti se tam prekinejo in v 20 m zbledijo. Zapornic (`barrier=gate`, brez vrste), stolpov, krmilnice in mesta za piknik ni (OSM nima oblike). Drevesa in gledalci se potem umikajo. Perf: 201 klic risanja (največ 250), 475 tisoč oglišč (največ 553 tisoč).
- **Ograje in drobne stvari (do ~62 m od proge)** iz OSM (`js/world-bikernieki-ograje.js`, `tools/bikernieki/ograje.py`, 21. 12. 2026): žične ograje parka z odprtinami, kjer jih sekajo poti, stare dirkalne ceste in vrata (v podatkih 8,5 km; od 25. 12. tudi ograja kroga tik za odbojnikom, gl. »Žična ograja kroga«), podporni zidovi, zidova iz gum (oboje samo za ograjo igre, gl. »Popravki po pregledu«), vrsta betonskih blokov, varovalna ograja, 11 drevoredov z brezami, svetilki, hidranta, omarici in zabojnik. Privzeto (OSM nima mer): ograja 2 m s stebrički na 3 m, zid 0,9 m, breze na 9 m in visoke 9–14 m, svetilka 7 m. Naključni gozd se sadi enako kot prej; ker pa živali (`js/world-zivali.js`) jas ne delajo ob ograjah, je nekaj jas (okrog 150 dreves) drugje. Del brez ob cesti izpusti skupno redčenje dreves. Robniki in izletni pasovi niso spremenjeni.
- **Tribune, stavbe, daljnovod in gozd** po OSM in višini krošenj (`js/world-bikernieki-stavbe.js`, `tools/bikernieki/stavbe.py`, 23. 12. 2026): glavne tribune v treh delih in v pravi oddaljenosti (22–23,5 m od osi ceste), s sivo-rjavo streho z belim robom čez vse sedeže, nagnjeno proti progi (OSM `roof:*`), pred njimi trava in v njej 3–4 m širok gramozni pas (OSM `landuse=grass`, `surface=gravel`; barva gramoza je privzeta), brez tlaka; nizke tribune pri desnem pred ravnino v treh delih in mala ob lasnici; 11 stavb v pravih tlorisih in višinah (prej so bile velike samo kvadri, male so manjkale); podlaga igrišča, močvirje, poseka in trije preseki; daljnovod 330 kV (10 stebrov); 4 avtobusna postajališča; višina dreves po mreži 40 m (P90 krošenj, 5–26 m). Tribuna 87–112 m levo od osi ni narisana (dlje od 60 m).
- **Dan dirke** (`js/world-bikernieki-dan.js`, po vzoru Pikes Peaka): ob štirih zavojih (lasnica, levi ob jezeru, zahodni in severni) kovinske ograje za gledalce in po 3–6 gledalcev na sipinah, oranžni redarji ob osmih zavojih (barva privzeta); ob startu nasproti boksov rdeča gasilska cisterna in rumen rešilec (latvijske barve po virih), drugi rešilec pred lasnico; za boksi paddock s 6 šotori 3 × 3 m in kombiji ali poltovornjaki tekmovalcev, štirje stožci na vhodu; za tribunami prenosna stranišča in stojali za kolesa. Brez imen prireditev, sponzorjev in znamk. Drevesa in gledalci se umikajo. Slike možnosti: `docs/slike/bikernieki-dan-dirke/`.
- **Dlje od ceste** (poceni za telefon): teren iz višin z gozdom in trati po rabi tal; oddaljeni griči.
- **Sneg pozimi** (zima v igri, `js/world-sneg.js`): v Rigi se snežna odeja naredi novembra ali decembra in skopni do aprila, a je pogosto kratkotrajna, število dni s snegom pa se od zime do zime zelo razlikuje (Latvijski center za okolje, geologijo in meteorologijo, poročilo o snežni odeji 2018; satelitska študija snežne odeje v baltskih državah, EUMETRAIN). V igri je sneg na travi, tleh gozda in krošnjah borov in smrek; asfalt kroga ostane čist, nasipov pluga ni (dirkališče ni cesta, ki jo pluži zimska služba). Gozd po OpenStreetMap in ESA WorldCover 2021 (CC BY 4.0). Prej/potem s kamere za avtom: `docs/proge/sneg-bikernieki.webp`.
- **Komentator:** vrstice ob 19 poimenovanih krajih (`names`) in lastne vrstice (`comm`): pozdrav in start dirke (`intro`, `go`), pozdrav dirke z enim krogom (`introOne`) ter pozdrav in start kronometra (`introTT`, `goTT`); samo dejstva iz tega opisa (gozdni park na vzhodu Rige, 3,65 km v smeri urinega kazalca, sipine, jezero).
- **Imena:** samo zemljepisna (gozdni park, četrti, mesto, pokrajina, država, jezero) in opisna. Imena dirkališča, podjetij in prireditev v igri ni.
- **Približki:** ovinki so zglajeni (Gauss 5 m), zato je naša črta 3.654 m; višine so iz satelitskega modela, od katerega sta odšteti višina krošenj in stavb (±1 m), naklon je omejen na 10 % (presežek razdeljen na sosednje točke) in zglajen; gladina jezer je ocenjena (spodnja četrtina višin ob bregu, pod cesto), dno izkopano do 2 m; višine stavb so ocenjene, kjer jih OSM nima; drevesa so po rabi tal, ne po pravih legah; širine cest ob progi so ocenjene (OSM nima oznak širine; razpon pasov iz povzetka spletnega iskanja, izvirne tabele latvijskih priporočil nismo prebrali), asfalt dovoznih cest in parkirišč je privzet, talnih oznak na cestah ob progi ni, zožitve in razcepi so ocenjeni.
- **Zmogljivost na telefonu, meritev pred optimizacijo (3. 12. 2026, `main` 7642d2a):** `tests/browser/perf.test.mjs` (844 × 390, podrobnosti nizke, sence, kamera za avtom, 6 točk kroga): povprečno **195 klicev risanja (največ 243)** in **471 tisoč oglišč (največ 563 tisoč)**. Po točkah (`tools/obremenitev.mjs`; svet / drugo = avti, nebo, učinki): 210 klicev, 526 tisoč (svet 97 / 428 tisoč); 243, 399 tisoč (87 / 263 tisoč; avti 156 klicev); 204, 501 tisoč (90 / 398 tisoč); 154, 399 tisoč (75 / 319 tisoč); 168, 427 tisoč (91 / 351 tisoč); 183, 561 tisoč (102 / 484 tisoč). Največji porabniki sveta: drevesa gozdnega parka (instancirana, s sencami; več kot polovica oglišč dlje od 60 m), ploskve tal s senčnim prehodom, zliti kosi pokrajine (stavbe, trsje) s senco, gladina jezer (12 tisoč oglišč), zastave, obcestni asfalt.
- **Zmogljivost na telefonu, po optimizaciji (3. 12. 2026):** povprečno **196 klicev risanja (največ 236)** in **382 tisoč oglišč (največ 447 tisoč)**: oglišč 19 % manj (največ 21 % manj), klicev enako. Spremembe samo v datotekah proge: (1) kosi pokrajine 192 m namesto 256 m (`ck: 1.5`): manj oglišč zunaj pogleda in v senčnem prehodu, klicev enako (pri 128 m 355 tisoč (največ 395 tisoč) oglišč, a 202 (246) klicev); (2) parcele kampa navijačev dlje od 200 m od proge se ne rišejo (prej 220 parcel po ~480 oglišč 108–420 m od proge, s senco; kamera za avtom jih ne vidi: 13 primerjalnih slik brez razlike), njihove celice ostanejo proste, zato je gozd na istem mestu; (3) trsje ob jezerih v svojih kosih brez metanja sence (320 m kvadrati), dlje od 50 m od proge pol šopov, za 1,6-krat širših; (4) kratki prehodi obcestnih cest v kosih po 480 m. Videz: nekaj dreves in kamnov ob progi je na drugem mestu (drugačni kosi ali manj šopov trsja; kaj od tega, ni preverjeno), gostota in značaj enaka.
- **Viri:** © OpenStreetMap (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021, višina krošenj Meta in WRI (glej »Zasluge« v `README.md`). Orodji: `tools/proga-podatki.py` (nastavitve `tools/bikernieki/config.json`) in `tools/bikernieki/build.py`.
- **Test:** `tests/bikernieki.test.js` (ime, dolžina, smer in zavitost, ovinki po vrsti in smeri, višine in strmine, boksi, izletne cone, okolica, jezero Linezers ob cesti, dirka v suhem in v dežju).

## Dodelava (28. 11. 2026)
Raziskava kraja z viri: [bikernieki-raziskava.md](bikernieki-raziskava.md). Dodano: dve imeni ob progi (Jezero Linezers, Peščene sipine), prelet pred startom po enem krogu (START, Lasnica, Borov gozd, Jezero Linezers, Peščene sipine, Severni ovinek, Spust s sipin, CILJ; prelet zdaj deluje tudi na krožnih progah), vrstice komentatorja (borov gozd, jezero, sipine), parkovna oprema po OSM do 60 m od proge (tri mize s klopmi na prostoru za piknik in krmilnica za ptice, oblika ocenjena; klopi, koše, hlode in drog trim steze riše `js/world-bikernieki-poti.js`). Slike: `docs/slike/dodelava/bikernieki-pred.webp`, `-po.webp`.

## Drugi krog popisa (23. 12. 2026)

Pregledano s kamero za avtom na vsakih 200 m in na spremenjenih mestih. Ocene 1–5; »vožnja« = cesta in rob, »ob cesti« = ograje in objekti.

| Odsek (m) | Vožnja | Ob cesti | Stavbe in tribune | Rastje in tla | Opomba |
|---|---|---|---|---|---|
| 0–400 | 4 | 4 | 4 | 4 | hišici desno v pravem tlorisu |
| 400–1000 | 4 | 4 | 4 | 4 | mala tribuna ob lasnici |
| 1000–1600 | 4 | 4 | – | 4 | nižji gozd desno |
| 1600–2200 | 4 | 4 | – | 4 | močvirje je za gozdom, s ceste se komaj vidi |
| 2200–2900 | 4 | 4 | – | 4 | |
| 2900–3250 | 4 | 4 | 4 | 4 | muzej in dvorana v pravih tlorisih; okna in barve niso dokazani |
| 3250–3654 | 4 | 4 | 4 | 4 | tribune s pravo streho in odmikom |

**Peska** ta ocena ne zajema: odločeno 24. 12. 2026, glej »Peščene cone«. Teren (ocena 2 v prvem popisu) ureja druga naloga (#2102).

**Vprašanja (ni dokazano, zato privzeto):** natančna širina asfalta; višine zidov, ograj in svetilk; barve in okna stavb; višina treh nizkih hišic (3,2 m); barva podlage in oprema igrišča; velikost nadstreška na postajališču; širina presek (5 m); vrste dreves po odsekih.

![Pred in potem: glavne tribune, stavbe](../slike/bikernieki/stavbe-pred-po.webp)

![Pred in potem: tla pred pokritimi tribunami (3390, 3420, 3450 m)](../slike/bikernieki/tla-tribune-pred-po.webp)

## Druga faza realizma (B390, 23. 12. 2026)

Vsa proga pregledana s kamero za avtom na vsakih 100 m in primerjana z OSM in višino krošenj (Meta in WRI).

- **Popravljeno:** objekt levo ob zahodnem ovinku (~1.925 m, OSM `building=roof`) je bil zaprta škatla; zdaj je odprta streha na štirih stebrih v pravem tlorisu. Ograja igre stoji dlje od ceste kot v resnici, zato streha z enim vogalom sega čez njo, stebri pa so za njo. Drevesa so ostala na istih mestih.
- **Preverjeno, brez spremembe:** drevoredi, travniki do 62 m od proge (drevesa v njih so po večini OSM drevoredi), steze, betonski bloki in stavbe.

**Nova vprašanja (ni dokazano ali čaka odločitev):**
1. Druga odprta streha (OSM `building=roof`, 2.861–2.871 m desno, 8–15 m od osi) po OSM leži na mestu, kjer ima igra peščeno izletno cono (ograja je 24 m od osi). **Odločeno 23. 12. (kartica 328, možnost 3): narisana je, stebri imajo trk; glej »Tretja faza«.**
2. Višina strehe (3 m), debelina in barva stebrov ter namen objekta: v OSM jih ni, privzeto.

![Pred in potem: odprta streha ob zahodnem ovinku (kamera pri 1900 m)](../slike/bikernieki/streha-1900m-pred-po.webp)

![Vprašanje 1: mesto druge strehe, desno v pesku (kamera pri 2845 m)](../slike/bikernieki/streha-2845m-vprasanje.webp)

### Popravki po pregledu (B431, 23. 12. 2026)

Ograja igre stoji ponekod dlje od ceste kot v resnici, zato del objektov iz OSM leži na površini, po kateri avti lahko peljejo. Teh delov spodnjih objektov ne rišemo, ker bi avto skoznje peljal brez trka. Trk, vožnja, os in širina ceste so nespremenjeni, drevesa in gledalci so na istih mestih.

- **Odprta streha (~1.925 m levo):** vsak steber sega od svojih tal do strehe (prej so bili vsi enako visoki, tla pod njimi pa niso ravna).
- **Hišica (2.391–2.404 m levo, OSM `building=yes`):** stala je skozi ograjo, do 5,8 m v pesku. Zdaj je na pravem mestu narisan samo del za ograjo.
- **Zabojnik (1.536–1.540 m levo):** zdaj je narisan. Po OSM je 0,1 m za ograjo, v igri 0,5 m, da ne sega v odbojnik.
- **Podporni zid (2.512–2.524 m desno):** narisana sta kraka za ograjo (okrog 4 m in 2 m). Srednji del, vzporeden s cesto, leži 0,3–1,1 m pred ograjo in **ni narisan**.
- **Zid iz gum (2.414–2.444 m levo):** narisan je samo začetek za ograjo (okrog 3 m). Drugo leži do 11,6 m pred ograjo, v izletni coni, in **ni narisano**.

**Najdeno:** tudi 51 × 6 m velika stavba levo pri ~280 m (`sk.bld`, indeks 11) po podatkih sega do 6,4 m pred ograjo. Popravljeno v petem in šestem krogu.

![Pred in potem: hišica (kamera pri 2370 m)](../slike/bikernieki/hisica-2370m-pred-po.webp)

![Pred in potem: zabojnik ob ograji, levo zgoraj (izrez, kamera pri 1505 m)](../slike/bikernieki/zabojnik-1505m-pred-po.webp)

![Pred in potem: kraka podpornega zidu ob ograji (izrez, kamera pri 2490 m)](../slike/bikernieki/zid-2490m-pred-po.webp)

## Strehe tribun in zobci trave (23. 12. 2026)

- **Popravljeno: migotanje reber na strehah tribun** (`js/world-bikernieki.js`, `calmRoofs`). Rebra v sliki pločevine (vsakih 0,5 m, široka 5–10 cm) so bila od daleč ožja od pike in so med vožnjo drobno migotala. Zdaj preidejo v srednji ton pločevine; pri kameri za avtom izginejo tudi na bližnjih strehah, ostala bi samo čisto od blizu. Povprečno nihanje svetlosti pike med tremi zaporednimi slikami (0–255, kamera za avtom, korak 0,5 m): 3400 m 5,25 → 0,43, 3470 m 2,34 → 0,27, 3498 m 1,82 → 0,24.
- **Popravljeno: zeleni zobci ob ograji (~3000 m levo)** (`js/world-bikernieki-obcestje.js`, `offVerge`). Asfalt parkirišča je iz celic 4 × 4 m; ob poševni ograji so bile izpuščene cele celice, zato je bil rob stopničast, ploskev pa se je sekala s skoraj enako visokim travnim robom (`js/world-rbring.js`, `rbVerge`, do 3,2 m za ograjo). Zdaj je asfalt odrezan po črti 3,3 m za ograjo: med njima je enakomeren pas trave. Drevesa, košnja, os, širina ceste in trki so nespremenjeni.

**Popravek 24. 12. 2026:** umirjanje streh se po prehodu na gradnjo po rezinah ni več izvajalo (ovit je bil `World.people`, gradnja kliče `World.peopleSteps`). Zdaj je ovit `World.peopleSteps`; varuje ga `tests/browser/bikernieki-strehe.test.mjs`. Nihanje svetlosti strehe med tremi zaporednimi slikami pred → po: 3400 m 3,99 → 1,66, 3470 m 2,11 → 1,00, 3498 m 2,85 → 0,54. Slika: `docs/slike/bikernieki/strehe-tribun-3470m-pred-po.webp`.

## Tretja faza: streha v izletni coni (kartica 328, 23. 12. 2026)

Uporabnik je izbral možnost 3: streho narišemo v vsakem primeru, tudi pred ograjo, stebri dobijo trk.

- **Narisano:** druga odprta streha (OSM `building=roof`) stoji na pravem mestu v desnem pesku, 2.860–2.868 m za štartom, 7,8–14,5 m desno od osi (rob asfalta je 5,5 m od osi, ograja 24,4 m; streha je torej 2,3 m od asfalta in 9,9 m pred ograjo). Tloris 6,4 × 10,5 m po OSM. Višina 3 m, plošča 0,2 m, stebri s polmerom 7 cm in barva so **ocena** (v OSM jih ni), enako kot pri prvi strehi.
- **Trk:** štirje stebri so trdna ovira za vse avte (`pillars` v `js/tracks/bikernieki.js`, v jedru `Track._pillars`, isti preskus kot za sredino otoka v krožišču). Plošča strehe nima trka, avto pelje pod njo.
- **Prva streha (~1.925 m levo) je nespremenjena:** stebri ostanejo za ograjo, brez trka.

**Izmerjeno pred in po (avto v prostem teku naravnost v steber, pesek):**

| Hitrost | Pred | Po |
|---|---|---|
| 8 m/s | pelje skozi, udarec 0 | ustavi se, udarec 6,3 m/s, škoda 11 % |
| 15 m/s | pelje skozi, udarec 0 | ustavi se, udarec 13,6 m/s, škoda 31 % |
| 30 m/s | pelje skozi, udarec 0 | ustavi se, udarec 28,7 m/s, škoda 73 % |

Dirka 13 avtov na 2 kroga (isto seme): zmagovalec 172,642 s pred in po, zadnji 184,508 s pred in po; noben avto ne pride stebru bliže kot 7,9 m. Rob trka ob ograji, os, širina in naklon ceste so nespremenjeni; fizika vožnje nespremenjena. Avti, ki jih vodi računalnik, stebrov ne obvozijo sami (na idealni črti jih ni).

Risanje: ena plošča in štirje stebri v obstoječem kosu okolice, brez novega klica risanja (pod 200 oglišč). Potreben golden: `tests/golden/proge/bikernieki.json` (svet) in `perf.json`; ni osvežen.

![Pred in potem, kamera pri 2820 m](../slike/bikernieki-faza-3/streha-2820m-pred-po.webp)

![Pred in potem, kamera pri 2845 m](../slike/bikernieki-faza-3/streha-2845m-pred-po.webp)

![Pred in potem, kamera pri 2875 m](../slike/bikernieki-faza-3/streha-2875m-pred-po.webp)

## Peščene cone po OSM (B679, 24. 12. 2026)

Odločitev uporabnika 24. 12. 2026 (stran Odločitve, #2098): peščene izletne cone narišemo po OSM **in avto na pesku slabše drži**. To je izrecna izjema od pravila, da se fizika vožnje ne spreminja, in velja samo za te cone.

- **Vir:** OpenStreetMap, sedem ploskev `shingle=man_made` ob progi (šest z `natural=shingle`, sedma, desno 3.435–3.538 m, pot 554498976, z `landuse=shingle`) (© avtorji OpenStreetMap, ODbL); obrise v `js/tracks/bikernieki.js` (`sand`) vpiše `tools/bikernieki/pesek.py`. OSM jih označuje kot nasut prod; narisane so v barvi peska te proge.
- **Kje (m za štartom):** levo 324–542, 549–647, 1.924–2.032, 2.394–2.522; desno 1.339–1.477, 2.925–2.998, 3.435–3.538. Pesek sega od črte robnika (7 m od osi) do ograje, kolikor ga zajema obris.
- **Mehanizem:** obstoječi `def.sand` (kot Bathurst): znotraj obrisa podlaga 3 (pesek) z obstoječimi vrednostmi oprijema, upora, prahu in zvoka; enačbe in vrednosti niso spremenjene. Narisani pesek in območje slabšega oprijema sta isti lik (`T.sand`); z obrisi OSM se ujemata na 0,5 m (0 od 11.160 preverjenih točk odstopa; razlike so le v koničastih koncih).
- **Prej:** pesek je bil po pravilu povsod, kjer je ograja več kot 11 m od roba. Ti pasovi brez obrisa v OSM so zdaj pokošena trava, v videzu in vožnji (`runoffGrass`, kot Sepang): levo 427 od 643 vzorcev, desno 212 od 275 (npr. levo 900–1.072, 1.188–1.278, 2.696–2.808, 3.184–3.344 m; desno 618–712, 1.588–1.650, 2.808–2.952 m). Odprta streha pri 2.860–2.868 m desno zato stoji na travi, ne več v pesku. Zastavice con v jedru so enake, zato so ostali predmeti na istih mestih.
- **Izmerjeno pred in po:** krog samovoznega avta po idealni liniji enak do zadnjega bita (2 kroga 168,6917 s); ena suha dirka 13 avtov enaka (zmagovalec 174,833 s), v dežju zmagovalec 205,192 → 205,158 s; vsi v cilj. **Popravek (25. 12., pregled K341):** dirke niso vse enake: v testu `races` (`bikernieki/cs/lm`) je zmagovalni čas 150,47 → 150,91 s, ker je prejšnji prodni pas ob cesti, ki v OSM nima obrisa, zdaj trava. Golden za to še ni osvežen, zato ta preizkus do osvežitve pade. V vseh dirkah pridejo vsi v cilj, brez reševanja, noben avto ne zapelje na pesek. Iz sredine vsake cone se avto sam vrne na cesto v 2–3 s. Rekordi ostanejo veljavni (brez novega `recId`), medalj proga nima. Bathurst, Sepang, Zandvoort in Spa so bitno enaki.

| Prej | Potem |
|---|---|
| ![2440 m, prej](../slike/realizem/bikernieki-pesek-2440m-pred.webp) | ![2440 m, potem](../slike/realizem/bikernieki-pesek-2440m-po.webp) |
| ![1390 m, prej](../slike/realizem/bikernieki-pesek-1390m-pred.webp) | ![1390 m, potem](../slike/realizem/bikernieki-pesek-1390m-po.webp) |
| ![1000 m, prej](../slike/realizem/bikernieki-pesek-1000m-pred.webp) | ![1000 m, potem](../slike/realizem/bikernieki-pesek-1000m-po.webp) |

### Prod v izletnih conah (B713, 24. 12. 2026)

Odločitev uporabnika (stran Odločitve, kartica »prod«, #2098): cone, ki so po OSM prodnate, so narisane kot prod.

- **Vir:** vseh sedem con je v OpenStreetMap `shingle=man_made` (nasut prod; šest `natural=shingle`, sedma `landuse=shingle`; © avtorji OpenStreetMap, ODbL); cone z oznako peska ni, zato so kot prod narisane vse.
- **Videz:** drobno sivo kamenje (ista tekstura `rbGravelTex` kot prod na Sakhirju in v Spaju), svetlejše in temnejše lise, temnejši rob zemlje ob travi na obeh straneh, pari kolesnic, ki s strani proge poševno vodijo v cono in zbledijo. Zastavica `sandProd` v `js/world-bikernieki.js`; skupni `js/world-rbring.js` brez zastavice riše kot prej.
- **Prah:** oblak izpod koles na produ je siv (`world.dust`, obstoječa pot v `js/render.js`); leteči kamenčki so obstoječi. Ista barva velja tudi za prah ob trku v ograjo na tej progi.
- **Nespremenjeno:** obrisi con (`def.sand`), višine, oprijem, upor in vse druge vrednosti vožnje; pas brez obrisa OSM ostane trava; 1,5 m trave med asfaltom in cono na 1.386–1.468 m desno ostane. Naključna zaporedja niso tronjena (mesta kolesnic iz številke vzorca).

| Prej | Potem |
|---|---|
| ![430 m, prej](../slike/bikernieki-prod/bikernieki-prod-430m-pred.webp) | ![430 m, potem](../slike/bikernieki-prod/bikernieki-prod-430m-po.webp) |
| ![1400 m, prej](../slike/bikernieki-prod/bikernieki-prod-1400m-pred.webp) | ![1400 m, potem](../slike/bikernieki-prod/bikernieki-prod-1400m-po.webp) |
| ![2460 m, prej](../slike/bikernieki-prod/bikernieki-prod-2460m-pred.webp) | ![2460 m, potem](../slike/bikernieki-prod/bikernieki-prod-2460m-po.webp) |

## Gozdna tla in voda jezera (K279, 25. 12. 2026)

- **Gozdna tla** (`js/world-bikernieki.js`, `colMod` in `bkFloor`): prej ista svetlo zelena trata kot na jasah; zdaj mah in iglice v mehkih zaplatah, na sipinah malo peska, na njih nizke blazine borovnice in brusnice (14–30 cm nad tlemi) v skupinah, 2,5–45 m za ograjami, ne na stranskih krakih in poteh (`lk.onWay` v `js/world-realizem15-bikernieki.js`; test `tests/browser/bikernieki-podrast.test.mjs`). Pokošeni pas ob ograji ostane trava. Viri (prebrani so bili samo povzetki iskanja, strani v seji niso bile dosegljive): Univerza Latvije o borovih gozdovih (Pleurozium schreberi, Vaccinium myrtillus, V. vitis-idaea; drugi kraji Latvije, ne Riga), latvijska agencija za naravo o suhih borovih gozdovih (mah, lišaj, brusnica). Odtenki in gostota so privzeti.
- **Jezera**: temna gozdna voda brez slike s svetlimi vijugami (`waterMat`, `plain`). Vir potrjuje samo jezero brez iztoka sredi kroga; **barva vode je privzeta**.

## Žična ograja kroga (drugi krog realizma, 25. 12. 2026)

- **Razlika od resničnega kraja:** po OSM teče žična ograja 6–13 m od osi skoraj ob vsem krogu (med drugim poti 739607346, 1120100954, 172075075, 1061176464, 256916725, 256916844, 974149439). Odbojnik igre stoji ponekod dlje od ceste kot resnična ograja, zato so bili ti kosi izpuščeni.
- **Popravljeno** (`js/world-bikernieki-ograje.js`): kjer bi ograja stala pred odbojnikom igre ali tik ob njem, stoji 1,5 m za njim (premik naravnost ven, največ 20 m). Lega je tam torej prilagojena igri, potek ob krogu pa je iz OSM. Ni je čez poti, v boksih, pri tribunah in tam, kjer ima zid že svojo mrežo. Višina 2 m in stebri na 3 m so privzeti kot prej. Vožnja, trki, os in širine so nespremenjeni.
- **Izmerjeno** (`tests/browser/bikernieki-ograja.test.mjs`; delež kroga z ograjo do 12 m za odbojnikom, brez boksov, tribun in zidov z mrežo): levo 11 → 77 %, desno 12 → 86 %. Najbližji kos je 1,15 m za odbojnikom, čez poti ob odbojniku ni nobenega.
- **Vir:** OpenStreetMap (`barrier=fence`), © avtorji OpenStreetMap, ODbL. Primerjave z odprto licenciranimi fotografijami v tem krogu ni bilo (Wikimedia Commons iz okolja ni dosegljiv).

**Preostale razlike po tretjem krogu (vir povsod OSM; niso popravljene):**

| Kje | V resnici | V igri |
|---|---|---|
| 0–537, 1.225–1.600, 2.900–3.613 m | proga osvetljena (`lit=yes`) | samo 3 svetilke; leg drugih v OSM ni, zato bi bile izmišljene |
| 3.221 m levo (37115938), 3.228 m (1152971736) | lesene stopnice | v igri ležijo tam, kjer vozijo avti, zato niso narisane |
| 180 m | vrata v ograji | ob izvozu iz boksov igre, niso narisana |
| 3.024 m | vrata med dvema ograjama | niso narisana; ograji ob njih na asfaltu v igri nista narisani, vrata bi stala sama |
| 54 m in 90 m desno | dva stolpa (`man_made=tower`) | nista narisana; vrste in višine v OSM ni |
| 2.415–2.446 m levo, 2.515–2.524 m desno | zid iz gum in podporni zid | samo del za odbojnikom (prej bi avto peljal skoznje) |
| 967–1.316 m desno | travnik (`natural=grassland`) | višja, bolj suha trava, pod njo blagi pasovi kot prej (odločitev 25. 12.; glej »Podlaga ob progi in košnja« in »Sedmi krog«) |
| 565 m | oglasni pano (n8584166041), 67 m od osi | ni narisan; velikosti in smeri v OSM ni |
| 2.520 m; 943 in 1.562 m | stebriček (n11304602038); jarka | stebriček leži tam, kjer vozijo avti; jarka nista narisana; voda jezer ostane, kot je (odločitev 25. 12.) |

## Stopnice in vrata (tretji krog realizma, 25. 12. 2026)

- **Stopnice** (`js/world-bikernieki-poti.js`; OSM `highway=steps`): prej ravna pot, zdaj posamezne stopnice po terenu igre. Od sedmih jih je narisanih pet, 93 stopnic, tri z ograjo za roke na eni strani (OSM `handrail`); betonske, kjer ima OSM beton, druge zemeljske z lesenim robom (privzeto). Na cesti, do katere vodijo (OSM jih začne na njeni srednji črti), jih ni.
- **Podrt betonski drog** čez pot pri 2.728 m desno (1825800833) in **betonski blok** na pešpoti (`barrier=block`).
- **Vrata v ograjah** (`js/world-bikernieki-ograje.js`; OSM `barrier=gate`): prej vrzel, zdaj zaprta dvokrilna mrežna vrata pri 792 in 680 m ter ob igrišču pri 3.060 m. Pri 680 m so z ograjo premaknjena za odbojnik igre, lega je torej prilagojena.
- **Privzeto** (OSM nima mer): stopnice široke 1,2 m, globoke 0,35 m, ograja za roke 0,9 m, drog dolg 8 m, blok 0,8 m, vrata visoka 1,8 m in 2,2 m na vsako stran točke.
- Potek, širine, trki in vožnja so nespremenjeni. Test: `tests/browser/bikernieki-stopnice.test.mjs`.
- **Vir:** OpenStreetMap, © avtorji OpenStreetMap, ODbL. Primerjave s fotografijami ni bilo (Wikimedia Commons iz okolja ni dosegljiv).

## Podlaga ob progi in košnja (četrti krog, 26. 12. 2026)

Odločitve uporabnika na strani Odločitve (25. 12. 2026):

- **`bikernieki-podlaga-2512` = A:** ob progi je trava, prod je samo v sedmih pasteh po obrisih OSM (`sand` in `runoffGrass` v `js/tracks/bikernieki.js`). To spremeni tudi podlago pod kolesi, kar je uporabnik izrecno izbral. Koda je bila na veji že pred odločitvijo (»Peščene cone«), zato v tem krogu ni spremenjena; varuje jo test `sand` v `tests/bikernieki.test.js`.
- **`bikernieki-kosnja-2512` = B:** blagi, komaj vidni pasovi košnje. Moč pasov je `BK_MOW = 0.4` v `js/world-bikernieki.js` (pri 0,2 in 0,3 pasov od zadaj skoraj ni več videti). Ob gradnji proge se nastavi še enkrat, ker jo skupna `js/world-chase-bt60.js` postavi na 1. Spremeni se samo barva; vožnja, oglišča in klici risanja ne.
- **`bikernieki-voda` = A:** voda jezer ostane, kot je.
- **Vir:** obrisi pasti OpenStreetMap, © avtorji OpenStreetMap, ODbL; za smer in moč košnje vira ni.

## Strehe, okna in dolga stavba (peti krog, 26. 12. 2026)

Strehe pokritih tribun v barvi iz OSM (`roof:colour=#6E685C`), okna in vrata na stavbah ob progi, dolga stavba pri ~280 m odrezana za ograjo.

## Sedeži, rob strehe, jarki, krmilnica (šesti krog, 26. 12. 2026)

Popis samo po OpenStreetMap (ODbL); fotografij s prosto licenco ni bilo mogoče pregledati (dostop zavrnjen). Potek ceste, širine, trki in vožnja so nespremenjeni.

1. **Sedeži treh pokritih tribun (3.350–3.550 m levo) so rožnati.** V OSM imajo deli w1486147130, r19704132 in r19704130 barvo `roof:colour=#faa0a9` na strmini, visoki 5,5 m, pod streho. **Sklep, ne podatek:** da ta ploskev pomeni vrste sedežev. Prej je barve žrebala igra (rumena, modra, rdeča). Sprednja stran prve vrste je enake barve, temnejša (privzeto). Odprte tribune so nespremenjene.
2. **Bel rob streh teh tribun.** Relacije r19695209, r19704133 in r19704131 imajo `roof:colour=white` in obris 0,3–0,7 m večji od sivo-rjave pločevine; narisan je 0,5 m širok pas po robovih.
3. **Jarki** (`waterway=ditch`: w740734010, w739406712, w739406775), narisani do 80 m od ceste in za ograjo, skupaj 147 m; najbližji ~20 m desno pri 1.560 m. Širina 2,4 m in rastje sta privzeta, tla niso izkopana.
4. **Dolga stavba pri ~280 m** je med vogaloma še segala čez ograjo, ker ograja zavija. Zdaj je za ograjo po vsej dolžini sten (najmanj 0,44 m).
5. **Krmilnica za ptice** (n11405342797, 1.486 m levo), 12,2 m od osi, 1,2 m za ograjo igre. Videz je privzet.

**Meritve** (telefon, najbolj obremenjeno mesto, prej → potem): 189 → 189 klicev risanja, 441 → 442 tisoč oglišč (meja 545).

**Ni narisano:** prepusta pod cesto (w928939640 pri ~1.531–1.561 m in w740733993), travniki `natural=grassland` (1.025–1.316 m in 3.222 m desno).

Varujeta `tests/browser/bikernieki-stavbe.test.mjs` (stene merjene po vsej dolžini, jarki, krmilnica) in `tests/browser/bikernieki-strehe.test.mjs` (barva sedežev, rob; druga proga nespremenjena).

## Sedmi krog: krošnje, krpe, prod, travnik (29. 12. 2026)

Pregled najšibkejših mest od zadaj, na vsakih 150 m kroga. Vse v `js/world-bikernieki-videz7.js`; potek ceste, širine, trki, vožnja in lega predmetov so nespremenjeni. Fotografij ni bilo mogoče pregledati (Wikimedia Commons iz okolja ni dosegljiv), zato je videz listja, proda in trave **privzet**.

1. **Krošnje in nizko rastje** niso več gladke ploskve: listje in iglice iz ene majhne slike, smreke z vejami v vencih na ~1,4 m, rob krošnje raztrgan. Brez novih oglišč.
2. **Zelene in rjave krpe na tratah in gozdnih tleh** se proti robu razredčijo; prej so bile sedemkotniki z ostrim robom. Tlakovani pasovi ležijo nad njimi, kot prej.
3. **Robovi zemeljskih in makadamskih poti** so neenakomerno zaraščeni. (Popravek 1. 1. 2027: trakovi so bili obrnjeni navzdol in se v igri niso videli; vidni so šele od osmega kroga.)
4. **Prod v pasteh** je enakomeren, brez poševnih svetlih valov (risala sta jih barva graditelja in peščene sipine iz `js/vzmetenje.js`).
5. **Nepokošeni travniki** (OSM `natural=grassland`: w554499898, w554499899, w930687803, w1094957610; najbolj vidno ~1.000–1.300 m desno): bolj suh ton in šopi bilk, visoki 0,4–0,8 m. Moč košnje (`BK_MOW = 0.4`) je nespremenjena.

Na nastavitvi NIZKA ostanejo krpe in robovi poti kot prej, bilk in raztrganih robov krošenj ni.

**Meritve:** telefon, NIZKA, najbolj obremenjeno mesto: 188 klicev risanja (meja 220), 437 tisoč oglišč (meja 541). Čas slike v oblaku (programski WebGL, samo za primerjavo), prej → potem: NIZKA suho 83 → 86 ms, dež 85 → 85 ms (povprečje dveh meritev, znotraj raztrosa); SREDNJA suho 142 → 150 ms, dež 147 → 151 ms (po ena meritev), oglišč 654 → 687 tisoč.

**Slike:** `docs/slike/bikernieki/videz7-pred-po.webp` (suho: 450, 600, 1.050, 2.250, 3.450 m) in `videz7-dez-pred-po.webp` (dež: 450, 1.050, 2.250, 3.450 m); levo prej, desno potem.

**Ostane:** drobne svetle lise na bankini ob asfaltu (450, 2.250 m; izvor ni najden), nekaj svetlih peščenih krp z ostrim robom (1.050 m; 3.450 m za zidom iz gum), enolične servisne ceste (1.050, 3.450 m), migotanje mreže ograj.

Varujeta `tests/browser/bikernieki-videz7.test.mjs` (vse našteto je narisano, bilk ni bliže kot 3 m od asfalta, druga proga nespremenjena) in vrstni red nalaganja v `tests/bikernieki.test.js`.

## Osmi krog: trate po satelitu, bankina, tla, pasti, poti, bližnja drevesa (1. 1. 2027)

Naloga P18, 1. krog. Primerjava igre z dovoljenimi viri na 19 mestih kroga (60, 300, 450, 600, 800, 1.050, 1.250, 1.450, 1.750, 1.925, 2.100, 2.250, 2.420, 2.600, 2.760, 2.860, 3.000, 3.200 in 3.450 m, levo in desno): posnetka Sentinel-2 L2A (27. 6. 2024 in 7. 6. 2026, 10 m), ESA WorldCover 2021, OSM, višina krošenj Meta in WRI, višinski model. Fotografij spet ni bilo mogoče pregledati (Wikimedia Commons zavrača to okolje), zato je vse, kar je manjše od ~10 m (oblika krošenj, zaplate, kolesnice, kamni), **privzeto** po splošnem znanju o borovem gozdu na sipinah. Potek ceste, širine, trki, vožnja in lega predmetov so nespremenjeni.

Največje razlike do resnične proge in kaj je zdaj v igri:

1. **Trate niso bile enake zelene barve.** Satelit kaže na ravnini ob startu napol gole trate (NDVI ~0,3), pri 1.050 m desno 0,42, ob jezeru in gozdu 0,7–0,9; v igri je bila povsod ista živa zelena. Zdaj jih barva mreža suhosti (20 m, 54 × 82 točk, iz obeh posnetkov; samo točke, ki so po WorldCover trava, brez krošenj, dovolj daleč od ceste). Kjer satelit trate ne loči od gozda (ozki pasovi v gozdu), velja srednja suhost.
2. **Bankina** ima ob asfaltu izhojen peščen rob (prej drobne svetle lise), razen ob robnikih, pasteh in boksih.
3. **Tla** imajo svojo podlago: v gozdu iglice, mah in goli pesek sipin, na tratah šopi, suha trava in pesek; robovi krp so mehki.
4. **Pasti**: siv prod (odločitev uporabnika) s kamni, brazdami in plevelom ob robu. Vogali so zaobljeni, rob je neenakomerno zaraščen (na topih koncih zajede do ~1,5 m) v barvi trave ali gozdnih tal ob njem. To je samo videz: območje proda za vožnjo (`T.sand`) je isto.
5. **Poti**: makadam s kolesnicama in travnato sredino, na robovih asfaltnih poti pesek in iglice, pešpoti izhojene po sredini. Robovi netlakovanih poti so zdaj vidno zaraščeni (glej popravek pri sedmem krogu).
6. **Bližnja drevesa** (do ~70 m od proge) imajo svoje oblike: smreka z visečimi vejami, bor z oranžnim zgornjim deblom in ploščatimi blazinami krošnje, breza z belim deblom. Bori in smreke so jeseni zeleni (prej rumeni in rdeči), lubje ohrani svojo barvo (prej je imela približno tretjina borov rdeča ali oranžna debla), breze so zlato rumene (prej rdeče).

Pozimi dobijo zaraščeni robovi in krpe enak sneg kot tla ob njih, poti pa sneg ob kolesnicah in med njima ter ob robovih asfalta; kopni ostaneta kolesnici oziroma shojena steza (skupni sneg iz `js/world-sneg.js` prosojne materiale in ceste izpusti, poti so bile prej pozimi cele rjave).

Na nastavitvi NIZKA ostanejo preprosta tla in drevesa, pasti imajo ravne konce; barve trat, peščeni rob, zeleni iglavci in jesenske barve debel in brez so tudi tam.

**Meritve osmega kroga.** Barva trat na sliki igre (rdeča/zelena in modra/zelena), prej → zdaj: 1.050 m levo 0,70/0,44 → 0,94/0,65; 1.050 m desno 0,86/0,35 → 0,89/0,59; 3.200 m levo 0,71/0,41 → 0,78/0,56. Satelit: suhe trate (NDVI 0,3–0,5) ~1,00/0,88, srednje (0,5–0,7) 0,93–0,99/0,77–0,85, zelene (0,7–0,8) 0,85–0,88/0,75–0,77; igra ostaja nekoliko toplejša. Telefon (NIZKA, `tests/browser/perf.test.mjs`): povprečno 166 klicev risanja (največ 202), 373 tisoč oglišč (največ 452 tisoč), JS 3,07 ms na sličico, brez napak. Robovi pasti in poti se zgradijo enkrat ob nalaganju (~0,2 s na računalniku v oblaku; na NIZKI jih ni), med vožnjo nimajo svojega izračuna. VISOKA, suh dan, tisoč oglišč / klici:

| mesto | prej | zdaj |
|---|---|---|
| 60 m | 473 / 105 | 503 / 106 |
| 450 m | 330 / 113 | 422 / 113 |
| 800 m | 419 / 106 | 613 / 106 |
| 1.050 m | 831 / 147 | 964 / 149 |
| 1.250 m | 505 / 109 | 649 / 110 |
| 1.925 m | 470 / 114 | 653 / 114 |
| 2.250 m | 509 / 125 | 814 / 125 |
| 2.420 m | 524 / 126 | 814 / 126 |
| 3.200 m | 473 / 115 | 575 / 115 |
| 3.450 m | 769 / 134 | 808 / 135 |

**Golden** (osveži jure.kopac26, tu ni spremenjen): `tests/golden/perf.json`, `bikernieki`: `calls` 168 → 166, `kverts` 385 → 373, `maxKverts` 456 → 452, `maxCalls` ostane 202, `jsMs` po stroju. `tests/golden/proge/bikernieki.json`, `world.bikernieki`: `verts` 986.177 → 991.878, `world` in `groups` za `-:MeshLambertMaterial` (57 kosov tal, 12 pasti, 280 množic dreves), `osmWays`, `robMehki` in `robPoti`; do osvežitve je zato `tests/browser/world.test.mjs` pri tej progi rdeč. Število mrež (760), primerkov v množicah (17.266), predmetov (62) in gledalcev (30) ostane, `sim` in `races` tudi (potek, širina in vožnja so isti).

**Slike:** veja `slike/bikernieki-P18-0101`, deset parov prej/potem (60, 450, 800, 1.050, 1.250, 1.925, 2.250, 2.420, 3.200 in 3.450 m), opis v `slike.md`.

**Zasluge** (vrstica za `README.md`, v ločenem PR; WorldCover, OSM, višine in krošnje so tam že): »Barve trat Biķerniekov (`js/world-bikernieki-videz7.js`): Contains modified Copernicus Sentinel data (2024, 2026): Sentinel-2 L2A, posnetka 27. 6. 2024 in 7. 6. 2026 (prek [Sentinel-2 Cloud-Optimized GeoTIFFs na AWS](https://registry.opendata.aws/sentinel-2-l2a-cogs/)).«

**Ostane:** gozdna tla so jeseni toplo oranžno rjava; breze imajo pozimi še liste (tako je bilo že prej); ozki pasovi trave v gozdu imajo privzeto srednjo suhost; oblika dreves, zaplat in kolesnic ni preverjena s fotografijami.

Varuje `tests/browser/bikernieki-videz7.test.mjs` (suha trata ob startu in zelena v zadnjih zavojih, podlaga tal, pasti in poti, zaraščeni robovi gledajo navzgor v barvi tal, pasti so ob robu zaraščene in v sredini gole, oblike bližnjih dreves, zeleni iglavci, oznake iglic, listja in lubja za jesen, enako močan sneg na robovih, krpah in poteh kot na tleh, NIZKA ostane preprosta, druga proga nespremenjena).
