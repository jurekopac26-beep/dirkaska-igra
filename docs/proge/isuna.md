# Isuna, Butan (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `isuna` (`js/tracks/isuna.js`, svet `js/world-isuna.js` na podatkovnem graditelju `js/world-gore.js`)

Kratka proga v dolini reke Paro Chhu v Butanu, po cesti od Chuzoma proti Paru (PNH 6) skozi vas Isuna: ob reki, pod gozdom modrega bora, mimo starega železnega verižnega mostu čez reko. Dirka meri 4,07 km (sredinska črta 4,51 km, start 200 m za prvo točko, iztek za ciljem 250 m), od 2135 do 2174 m; cilj je tik pred cestnim mostom čez Paro Chhu. Proga z znamenitostjo #10 (namesto Trongse, odločitev uporabnika 15. 11. 2026). Vozi se po levi.

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici).
- **Oblika proge:** sredinska črta, stranske ceste, stavbe, voda in reka iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`, nastavitve v `tools/predogled/proge.json`; reka Paro Chhu gre v `def.riverBeds`). Cesta gre po dnu doline in nima ostrih ovinkov (najostrejši ~49° na 80 m, pri ~2,1 km dirke), zato test proge uporabi `valley` in daljšo dirko (`km: [3, 4.2]`, `tests/lib/gore.js`).
- **Znamenitost:** železni verižni most za pešce čez Paro Chhu (OSM 452848825) je pri ~39 % dirke, bližji stolp vrat ~41 m od sredine ceste (najbližje pri s ≈ 1792 m), viden s kamere za avtom na desni pri ~1520–1560 m dirke. Model je narejen v Blenderju (`tools/znamenitost/isuna.py`, višine terena iz `tools/znamenitost/isuna-tla.mjs`; `assets/landmarks/isuna.glb` in `isuna-far.glb`, `World.znamenitost`): beljena kamnita stolpa vrat na obeh bregovih (poševne stene, rdeče-rjavi pas pod strešnim robom, temna skodlasta streha, majhen pozlačen vršiček, vrata z lesenim okvirjem), viseča lesena brv na dveh parih verig, obešala, ograja in nizi enobarvnih zastavic (brez napisov). Do nalaganja ali brez njega preprostejši most iz `js/world-isuna.js` (iste mere). Okoli mostu ni stavb in drevja (`S.excl`).
- **Obcestje** (`js/world-isuna-obcestje.js`, po OpenStreetMap, 22. 11. 2026): obe stranski cesti se nadaljujeta do pravih koncev, kjer sta prej zbledeli v tla – servisna cesta v serpentinah po pobočju (~260 m) in cesta do parkirišča ob mostu; širina kot pri stranskih cestah po razredu (service brez oznake širine: 4,8 m), asfalt. Poti od parkirišča do brvi in na drugem bregu: 1,2 m zemlje (highway=path brez širine). Zid ob parkirišču na strani reke (barrier=wall brez višine: kamnit, 1 m visok, 0,45 m debel; a narisan, b ne – vprašanje v PR). Brv za pešce ob verižnem mostu riše `js/world-isuna-kraj.js` (tretja dodelava). Vožnja, fizika in hribi se ne spremenijo (brez novih `def.sideRoads`). Slike: `docs/slike/isuna/`.
- **Kraj** (`js/world-isuna-kraj.js`, dodelava 28. 11. 2026, lastni graditelj na kavljih `ownHouse`, `keepOut`, `extra`): stavbe iz OSM, od tega 71 butanskih hiš (nizek kamnit podstavek, belo pritličje, širše nadstropje z lesenim pasom, rabsel z okni proti cesti, temno podstrešje pod dvokapno streho s sivo, zeleno ali rdečo pločevino, na polovici drog z zastavico); čorten (OSM) in lhakang (OSM) v vasi Isuna pred ciljem (od 9. 12. 2026); samostan Tamchog Lhakhang (OSM 4502255223) ~180 m nad mostom pri ~1700 m dirke, z rdečim pasom kemar, lanterno in zlatim serto, nizi molilnih zastavic in 11 belimi zastavami manidar; 6 zastav darchor in 2 niza ob parkirišču pri mostu, 4 niza od čortena; njive po ESA WorldCover (razred 40) od ~2780 m dirke do vasi (na strmem terase po plastnicah z višino 1,5 m, na ravnem krpe z mehkim robom). Slike: `docs/slike/isuna/` (`svetisce-1480m`, `terase-3000m`, `vas-3250m`, `dodelava-*-primerjava`).
- **Druga dodelava (28. 11. 2026):** 12 belih zastav manidar ob cesti na strani reke od ~1500 do ~1660 m dirke (vidne s kamere za avtom; lege približne, nobena na parkirišču ali poti do mostu); nizko grmovje do 50 m od ceste na travi in robu gozda (`young`, v kosih pokrajine, brez novih klicev risanja); ob kravah še konji in pašne krave, kupi drv in stojala za seno (`zivali`); prelet (START, Verižni most, Svetišče nad mostom, Terase, CILJ); 10 imen s po tremi vrsticami komentatorja in tretji uvod; zvok kraja: Paro Chhu ob cesti ves čas, glasneje pri verižnem mostu, in veter v zastavah od ~1380 do ~1820 m dirke (`js/sfx-okolje.js`). Slike: `docs/slike/isuna/zvok-*-primerjava.webp`.
- **Tretja dodelava (4. 12. 2026):** novejša viseča brv za pešce ob verižnem mostu (OSM w452848827, ~44 m, ~10 m od verižnega mostu; od poti s parkirišča na drugi breg): betonska opornika, jeklena portala, dve nosilni vrvi z obešali na 2 m, lesen pod 1,2 m, ki se rahlo poveša, dve ograjni vrvi, ob obeh nosilnih vrveh nizi molilnih zastavic v petih barvah; okoli nje ni drevja (`keepOut`). Slika: `docs/slike/isuna/brv-1540m-primerjava.webp`.
- **Četrta dodelava (5. 12. 2026):** 15 imen kot pri merilu (Pikes Peak), 5 novih po OSM, vsa do 60 m od ceste in s po tremi vrsticami komentatorja: Cesta na pobočje (~1310 m dirke, levo, servisna cesta w1173883697), Parkirišče ob mostu (~1635 m, desno ~22 m, w1476784171 z zidom w1476784170 in brvjo w452848827), Kmetije (~2665 m, levo, hiše 44–66 m), Njive ob cesti (~2750 m, desno, njive do ~4 m od asfalta), Hiše ob cesti (~3330 m, levo, 10–22 m). Angleška imena v `js/lang.js`. Videz, prelet, vožnja in perf se ne spremenijo. Svetišče nad mostom ostaja ~180 m od ceste (sprejeto ob drugi dodelavi).
- **Podaljšava (9. 12. 2026, odločitev uporabnika):** cilj prestavljen po PNH 6 (OSM w76821986, w615398502) naprej proti zahodu, skozi vas Isuna (OSM n4532932559) do zadnjega vozlišča pred cestnim mostom čez Paro Chhu (most je v izteku): 3,44 → 4,07 km, zlata 76 → 92 s. Nova imena do 60 m od ceste, s po tremi vrsticami komentatorja: Čorten (~3640 m dirke, levo ~6 m), Isuna (~3700 m, levo, dovozna cesta v vas), Most čez potok (~3870 m, mali most čez potok), Zadnje hiše (~3940 m, hiše ob cesti), Pred mostom (~4010 m, pred cestnim mostom). Imena lokalov in trgovin ob cesti namenoma niso uporabljena. Start, slike menija in prelet se ne spremenijo.
- **Okolica (do ~60 m od ceste):** reka ob cesti, gozd modrega bora na pobočjih (lasten model bora v dveh oblikah), brv ob verižnem mostu, grmovje ob cesti, butanske hiše po OSM, molilne zastavice pri mostu in ob cesti, terasaste njive pred vasjo, krave in konji, drva in seno.
- **Prelet pred štartom** (`def.fly`, 7. 12. 2026): napisi Pod gozdom, Verižni most, Svetišče nad mostom, Ovinek ob reki, Terase (prej trije); Zastave ob cesti in Vas izpuščeni, ker sta preblizu mostu in cilja.
- **Imena na zaslonu:** samo opisna (Ob reki, Pod gozdom, Dolina, Cesta na pobočje, Zastave ob cesti, Verižni most, Parkirišče ob mostu, Svetišče nad mostom, Ovinek ob reki, Proti Paru, Kmetije, Njive ob cesti, Terase, Vas, Hiše ob cesti, Čorten, Isuna, Most čez potok, Zadnje hiše, Pred mostom).
- **Dodelava realizma (23. 12. 2026)**, po popisu na 200 m (levo prej, desno potem: `docs/slike/isuna/realizem-1312m-`, `-2800m-`, `-3220m-`, `-3390m-`, `-3870m-primerjava.webp`):
  - Hiše: skupni graditelj je na istih mestih risal splošne hiše na visokih sivih podstavkih; zdaj stoji 71 butanskih hiš z nizkim kamnitim podstavkom, na strmem s pobeljeno spodnjo etažo z okni (zastavica `ownHouse`, samo Isuna).
  - Ustja priključkov: travnat klin med cesto in priključkom je asfaltiran (~1312, ~1732, ~3695 m).
  - Njive: na strmem terase po plastnicah s položnimi travnatimi brežinami, na ravnem krpe z mehkim robom (prej plošče s temnimi robovi). Višina terase 1,5 m in barve posevkov so približek.
  - Drugi krog, ocene po odsekih (1–5, ogled slik s kamero za avtom na 200 m): 0–1200 m 4; 1200–1400 m 4 (prej 3, ustje); 1400–1600 m 4; 1600–1800 m 4 (prej 3, ustje); 1800–2600 m 4; 2600–3000 m 4 (prej 3, njive); 3000–3200 m 4; 3200–3600 m 4 (prej 3, hiše, njive); 3600–3800 m 4 (prej 3, hiše, ustje); 3800–4070 m 4 (prej 3, potok). Teren je na vseh odsekih ločeno 2: prepoložna pobočja ureja #2102. Ocene in slika `realizem-3870m-` že vključujejo potok in mostiček (#2056).
  - Odprta vprašanja: ograja pri ~1570 m na desni (popis: preide na rob brežine; na slikah ni potrjeno), videz črt, količkov in bankin, deleži drevesnih vrst (ni vira).
  - Svetle proge na travi v senci hiš so odpravljene: širše nadstropje in venec imata tudi spodnjo ploskev. Slika (levo prej, desno potem, ~3970 m): `docs/slike/isuna/sence-3970m-primerjava.webp`.
- **Realizem, druga faza (23. 12. 2026)**, pregled cele proge s kamero za avtom na ~100 m, primerjan z OSM, Copernicus GLO-30 in ESA WorldCover. Popravljeno je samo dokazano (levo prej, desno potem: `docs/slike/isuna/reka-300m-`, `-1500m-`, `-1600m-primerjava.webp`):
  - Paro Chhu ima vodo (`js/world-isuna-reka.js`): struga in gladina sta bili izračunani, voda pa ni bila narisana, zato sta brvi prečkali suh prod. Lega in 18 m širine po OSM w28800199; barva in valovi so kot pri jezerih v igri (približek). En klic risanja in ~5300 trikotnikov več.
  - Temna plošča, ki je lebdela ~4 m nad tlemi desno pri ~1640 m, je odpravljena: bila je podaljšek stranske ceste w452848829, ki je skočil na višino glavne ceste (zastavica `stubRep`, samo Isuna; vožnja se ne spremeni).
  - Vprašanja (viri si nasprotujejo ali gre za višine, zato ni spremenjeno):
    1. Most PNH 6 čez Paro Chhu v izteku za ciljem (OSM w76821979, ~70 m, `bridge=yes`): v igri je tam nasip, reka se na ~80 m skrije pod njim. Narišemo most (posega v višine tal)? Slika: `vprasanje-most-pnh6.webp`.
    2. Gozd levo od 0 do ~1700 m: OSM ima gozd (w1110361445, w1110361446) od ~12 m od ceste, WorldCover na istem mestu večinoma travo (drevja 0–20 %). Igra sledi WorldCover. Kateri vir velja? Slika: `vprasanje-drevje-700m.webp`.
    3. Parkirišče ob mostu je v igri na ~21 m, dovozna cesta se konča ob njegovi brežini na ~15–17,5 m; v OSM pelje na parkirišče (w1476784171). Višini z GLO-30 še nista primerjani, podlaga v OSM ni označena. Izravnamo? Slika: `vprasanje-parkirisce.webp`.
    4. Ograja iz temnih količkov desno od ~1530 m: v OSM je ni, vira zanjo ni. Ostane? Slika: `vprasanje-ograja-1500m.webp`.
- **Realizem, tretja faza (23. 12. 2026)** (`js/world-isuna-faza3.js`), odgovori uporabnika na štiri vprašanja druge faze; samo okolica, `def` proge ni spremenjen. Slike pred/po (kamera za avtom): `docs/slike/isuna-faza-3/`.
  - **Most (odgovor 2):** cestni most čez Paro Chhu v izteku (OSM w76821979, 70,8 m, ~4098–4169 m dirke) je narisan, reka teče pod njim. Tla pod njim so iz javnega višinskega modela s strugo namesto nasipa (pri barierah do 10,7 m nižje, na koncih 6 m prehoda). Ocene, ker OSM nima širine, gradiva in ograje: plošča je široka kot iztek med črtama trka (16–24 m), robni nosilec 1,3 m, robnik 22 cm in jeklena ograja 1,1 m tik zunaj roba trka (brez lastnega trka), dva stenska stebra na bregovih (~4126 in ~4152 m).
  - **Gozd (odgovor 2):** gozd po OSM (natural=wood, w1110361445 in w1110361446) namesto po WorldCover: 8775 celic rabe tal (16 m) postane gozd, 526 ne več; pozidano, skale in voda ostanejo. Drevesa stojijo od 12 m od sredine ceste (4 m za črto trka; prej od 2,4 m za njo, velja za vso progo). Dreves 2276 → 4972. Omejitev: rob gozda je na 16 m natančno (mreža rabe tal).
  - **Parkirišče (odgovor 2):** plošča parkirišča (OSM w1476784171) je spuščena z 21,10 na 15,66 m, na višino konca dovozne ceste (w452848829, višine iz GLO-30, nakloni do 15 %), zato dovoz pripelje nanjo; brežina proti glavni cesti se konča zunaj črte trka. Ocena: GLO-30 (mreža 30 m na strmem bregu) ima samo ploščo še nižje, na ~7 m; vozni del dovoza (60 m) ni spremenjen. Posledica: graditelj ob glavni cesti pri ~1600–1650 m desno sam nariše odbojno ograjo, ker so tla za robom nižja.
  - **Ograja (odgovor 1):** ostane, brez spremembe.
  - **Meritve pred/po:** višine vozišča (`T.hy`), lega sredinske črte in odmika črt trka (`T.bl`, `T.br`) na vseh 2254 točkah: razlika 0. Višine vseh štirih stranskih cest: razlika 0. Tla na črti trka: pri parkirišču (~1620 m, desno) 0 do −0,15 m, pod mostom do −10,7 m (vidna površina med črtama je obcestni pas graditelja na višini vozišča, ne teren). Risanje na telefonu: 144 klicev (prej 143), 270 tisoč oglišč (prej 244).
  - **Potreben golden (ni osvežen, samo `golden.yml`):** `tests/golden/perf.json` (isuna: klici 144, oglišča 270 tisoč), `tests/golden/proge/isuna.json` (število dreves) in slike sveta Isune.
  - **Popravek po pregledu B555 (23. 12. 2026)**, samo okolica; os, širina, rob trka in vožnja enaki (višine vozišča, sredinska črta in odmika črt trka na vseh 2254 točkah: razlika 0). Slike pred/po (kamera za avtom): `docs/slike/isuna-faza-3/voda-4105m-`, `-4125m-`, `-300m-pred-po.webp`.
    - Voda levo ob mostu (4110–4135 m): svetlo modra ploskev je bil odsev sonca na gladini (lesk kot pri jezerih), ostri rob pa črta, kjer gladina seka breg. Reka Paro Chhu ima zdaj po vsej progi tretjino leska in mehak rob: voda se na zadnjih ~2 m pred bregom razredči (prozorna pri globini pod 5 cm, polna od 0,5 m; `js/world-isuna-reka.js`). Lega in 18 m širine po OSM ostaneta; vidna gladina je zaradi plitvine ob bregu ožja (približek). Trikotnikov vode 5280 → 7920, klic risanja isti.
    - Tretji gozd po OSM (natural=wood, w1110632902): dodan je njegov vzhodni konec, ki sega v mrežo rabe tal (~1,1 ha na zahodnem robu, ~560 m od mostu; preostanek leži zahodno od mreže). Celic, ki postanejo gozd, 8775 → 8794; ne več gozd 526 → 502.
    - Risanje na telefonu: 144 klicev (največ 153), 278 tisoč oglišč (največ 367 tisoč); golden ni osvežen (samo `golden.yml`).
  - **Vprašanje:** širina mostu sledi sedanjemu robu trka (16–24 m, iztek); resničen most je ožji. Zožimo iztek na mostu (spremeni rob trka)?
- **Videz kot v resnici, prvi krog (25. 12. 2026)** (`js/world-isuna-faza3.js`): tla suhe doline (skope suhe trave, gola prst, kamni), nizko trnasto grmovje, šopi in kamni ob cesti, lasten model modrega bora v dveh oblikah. Vir za suho dolino: Würmli 1977, Erdkunde 31(1), 69–71. Razpored je približek po rabi tal in naklonu.
- **Videz kot v resnici, drugi oddani krog (27. 12. 2026; stopnja 3 lestvice: svetloba, sence, drobnarije)**, samo okolica: os, širina, višine, rob trka in fizika enaki.
  - **Gozd levo, 0–1700 m, razredčen po virih** (odločitev uporabnika 24. 12. »Razredči po virih«; podatki `tools/isuna/krosnje.py`): višina krošenj z mrežo ~1 m (High Resolution Canopy Height Maps, Meta in World Resources Institute, 2024, CC BY 4.0), povzeta na celice 16 m. Verjetnost drevesa na mestu je delež krošenj, visokih vsaj 5 m; celice brez krošenj so trava, z rastjem nad 30 % grmišče. Polna teža velja 10–120 m levo od sredine, do 200 m pojenja, na koncih odseka je prehod 100 m; dlje ostane gozd po OSM. Drevesa se samo izpustijo (`S.trees.omit`), nobeno se ne doda, zato ostala stojijo, kjer so. Približek: lege v celici so naključne, delež je zato zadet samo približno.
  - **Bankina:** oranžno rjavi pas ob asfaltu je bil skupna barva makadama. Zdaj je sivo bež kot prah in kamenje doline, tudi ob stranskih cestah, s svetlejšimi in temnejšimi zaplatami.
  - **Prah na robu asfalta** in **suhe iglice pod bori**: vpisano v barve oglišč, ki so že v igri (brez novega klica, oglišča ali slike). Količina je ocena.
  - **Svetloba:** toplejše in močnejše sonce, malo manj svetlobe neba, meglica manj siva. Smer sonca je ostala.
  - **Pomnilnik na nizki kakovosti:** obe obliki vsakega sestoja borov in gradivo sence se sprostijo skupaj s progo (prej je druga oblika ostala).
  - **Meritve** (nizka kakovost, 844 × 390, avto stoji, isti računalnik brez grafične kartice, prej in potem izmenoma po dvakrat, mediana 25 sličic):

    | mesto | klici | oglišča (tisoč) | čas sličice (ms) |
    |---|---|---|---|
    | 700 m | 84 → 79 | 253 → 212 | 166, 184 → 155, 151 |
    | 1560 m | 93 → 87 | 365 → 317 | 202, 226 → 173, 180 |
    | 2100 m | 85 → 85 | 265 → 265 | 216, 220 → 229, 198 |
    | 3640 m | 97 → 97 | 272 → 272 | 185, 181 → 201, 160 |

    Pri 2100 in 3640 m se riše enako, razlika je šum meritve. Oblike v pomnilniku po treh zaporednih obiskih (vmes Jezero): prej 366 → 390 → 408, zdaj 341 → 343 → 343; na Jezeru prej 140 → 161 → 180, zdaj ves čas 117.
  - **Druga stopnja (primerjava s fotografijami) ni narejena:** strežniki prosto licenciranih fotografij iz okolja seje niso dosegljivi.
  - **Vprašanje:** sonce v igri sije s severozahoda, na 27° severne širine pa sije z juga. S pravilnim soncem je levo pobočje na delu proge temno. Ostane ali ga prestavimo? **Odločeno 28. 12. 2026:** sonce z juga, glej »Sonce z juga«.
- **Videz kot v resnici, tretji oddani krog (28. 12. 2026; stopnja 4 lestvice: značaj kraja)**, samo okolica: os, širina, višine, rob trka in fizika enaki.
  - **Skalni izdanki** na strmih pobočjih: police plastnate kamnine, zložene ena nad drugo v smeri plastnic, pod njimi nekaj odpadlih kamnov. Vrsta kamnine (Paro Formation: kvarcit, skrilavec, marmor) je po USGS, Open-File Report 2010-1099. **Domneva:** lege, velikost in nagib plasti; OSM na tem odseku nima zapisanih skal, zato stojijo tam, kjer je pobočje po višinskem modelu najbolj strmo. Vsi so za črto trka, stran od stranskih cest, vode in hiš.
  - **Grmi** ostanejo, kot so na `main`: dve ločeni vrsti sta bili odstranjeni, ker za vrste grmov ob tej cesti ni preverljivega vira.
  - **Čili, ki se suši na pločevinastih strehah** dela kmečkih hiš: jesenski običaj, ki se ujema z že požetimi polji. Viri: FAO, BBS in potopisi. Domneva: katere hiše in koliko.
  - **Izpuščeno, ker za ta odsek ni vira:** vrbe, topoli, sadovnjaki, zidki ob njivah, nove molilne zastave. Oblakov in snega na višini tu ni: skupna veja za višinsko vreme je drugje, cesta pa leži na 2135–2174 m.
  - **Čili v dežju:** ob mokri cesti ga na strehah ni (pred dežjem ga pospravijo), na suhi spet leži (`out.dyn.wet` v `js/world-isuna-kraj.js`).
  - **Meritve** (844 × 390, avto stoji, računalnik brez grafične kartice, `main` `091b87aa` in ta krog izmenoma, mediana, 7 krogov):

    | kakovost | mesto | čas sličice (ms), main → zdaj | razlika | klici | oglišča (tisoč) |
    |---|---|---|---|---|---|
    | NIZKA | 700 m | 148 → 147 | −1,1 % | 92 → 83 | 285 → 262 |
    | NIZKA | 1560 m | 170 → 158 | −7,0 % | 97 → 90 | 395 → 363 |
    | NIZKA | 2100 m | 170 → 172 | +1,3 % | 86 → 86 | 284 → 313 |
    | NIZKA | 2900 m | 163 → 167 | +2,5 % | 89 → 89 | 264 → 286 |
    | NIZKA | 3200 m | 152 → 153 | +0,7 % | 89 → 89 | 240 → 260 |
    | NIZKA | 3640 m | 155 → 159 | +2,5 % | 99 → 99 | 281 → 347 |
    | NIZKA | 3735 m | 158 → 157 | −0,5 % | 98 → 98 | 260 → 321 |
    | VISOKA | 700 m | 220 → 224 | +2,1 % | 121 → 103 | 525 → 399 |
    | VISOKA | 1560 m | 257 → 214 | −16,9 % | 128 → 109 | 659 → 518 |
    | VISOKA | 2100 m | 230 → 239 | +3,9 % | 104 → 104 | 478 → 539 |
    | VISOKA | 3640 m | 211 → 214 | +1,4 % | 117 → 117 | 394 → 481 |
    | VISOKA | 3735 m | 213 → 219 | +2,8 % | 114 → 114 | 360 → 438 |
- **Videz kot v resnici, četrti oddani krog (28. 12. 2026; stopnja 4 lestvice: značaj kraja)**, samo okolica: os, širina, višine, rob trka in fizika enaki.
  - **Njive in terase** desno od ceste (vidne pri 2750–3420 m) so berljive iz avta: strnišče, preorana zemlja in zeleni posevek se ločijo po barvi in vrstah, med krpami so travnate meje, brežine teras so bolj zelene. Lege njiv in število klicev so enaki. **Domneva:** kateri posevek je na kateri njivi in kako močne so vrste.
  - **Skalni izdanki** (iste lege kot v tretjem krogu) so ena povezana gruda z dvema do štirimi plastmi v stopnicah, prej so bile police ločene. **Domneva:** debelina in nagib plasti.
  - **Meritve** (844 × 390, kamera za avtom, avto stoji, računalnik brez grafične kartice, `main` `593f2a6d` in ta krog izmenoma, mediana, 5 krogov):

    | kakovost | mesto | suho: ms, main → zdaj | razlika | dež: ms | razlika | klici (suho) | oglišča, tisoč (suho) |
    |---|---|---|---|---|---|---|---|
    | NIZKA | 700 m | 152 → 150 | −1,4 % | 154 → 151 | −2,0 % | 95 → 84 | 288 → 259 |
    | NIZKA | 1560 m | 175 → 159 | −9,2 % | 176 → 159 | −9,7 % | 99 → 91 | 402 → 388 |
    | NIZKA | 2100 m | 174 → 175 | +0,8 % | 171 → 177 | +3,4 % | 86 → 86 | 284 → 309 |
    | NIZKA | 2750 m | 153 → 154 | +0,8 % | 154 → 158 | +2,1 % | 90 → 90 | 256 → 277 |
    | NIZKA | 3100 m | 161 → 162 | +1,0 % | 161 → 162 | +0,9 % | 85 → 85 | 231 → 257 |
    | NIZKA | 3420 m | 161 → 162 | +0,9 % | 163 → 164 | +0,9 % | 77 → 77 | 230 → 246 |
    | NIZKA | 3640 m | 159 → 159 | +0,1 % | 158 → 161 | +1,5 % | 99 → 99 | 281 → 345 |
    | SREDNJA | 700 m | 166 → 165 | −0,1 % | 165 → 168 | +1,6 % | 90 → 87 | 301 → 323 |
    | SREDNJA | 1560 m | 189 → 170 | −9,9 % | 189 → 168 | −10,9 % | 103 → 96 | 457 → 448 |
    | SREDNJA | 2100 m | 195 → 203 | +3,8 % | 196 → 198 | +1,0 % | 87 → 87 | 344 → 389 |
    | SREDNJA | 2750 m | 167 → 171 | +2,5 % | 167 → 170 | +2,1 % | 90 → 90 | 330 → 369 |
    | SREDNJA | 3100 m | 175 → 177 | +1,1 % | 174 → 176 | +1,4 % | 87 → 87 | 280 → 321 |
    | SREDNJA | 3420 m | 174 → 177 | +1,7 % | 173 → 182 | +5,1 % | 81 → 81 | 280 → 310 |
    | SREDNJA | 3640 m | 173 → 174 | +0,8 % | 172 → 173 | +0,6 % | 105 → 105 | 334 → 411 |
    | VISOKA | 700 m | 211 → 198 | −6,3 % | 208 → 195 | −6,3 % | 115 → 99 | 521 → 373 |
    | VISOKA | 1560 m | 257 → 210 | −18,1 % | 250 → 210 | −16,3 % | 129 → 111 | 661 → 558 |
    | VISOKA | 2100 m | 234 → 237 | +1,3 % | 227 → 229 | +1,1 % | 104 → 104 | 478 → 524 |
    | VISOKA | 2750 m | 209 → 214 | +2,4 % | 207 → 210 | +1,3 % | 109 → 109 | 491 → 529 |
    | VISOKA | 3100 m | 209 → 210 | +0,4 % | 199 → 201 | +0,8 % | 103 → 103 | 355 → 396 |
    | VISOKA | 3420 m | 206 → 206 | +0,3 % | 205 → 204 | −0,2 % | 94 → 94 | 336 → 362 |
    | VISOKA | 3640 m | 208 → 207 | −0,3 % | 201 → 203 | +0,8 % | 118 → 118 | 395 → 472 |
- **Videz kot v resnici, peti oddani krog (28. 12. 2026; stopnja 5 lestvice: materiali od blizu)**, samo okolica: os, širina, višine, rob trka in fizika enaki.
  - **Skala** izdankov, balvanov in kamnov ima svojo ostro sliko (4 mm na slikovno točko, ploščica 2 m): tanke plasti, razpoke, zrno, bled lišaj, osvetljene s sončne strani. Lege, oblike in število klicev so enaki. Vir za plastnato skalo: formacija Paro (USGS OFR 2010-1099). **Domneva:** velikost blokov, razpoke in lišaj.
  - **Strnišče** ni več živo rumeno, ampak bledo slamnato, z golo zemljo med slamo; od blizu (do 30 m) so vidne vrste na 0,24 m. Preorana zemlja ima grude in je manj rdeča. **Domneva:** odtenek, razmik vrst in delež gole zemlje; prosto licencirane fotografije iz okolja seje niso dosegljive, zato primerjave z njimi ni.
  - **Meritve** (844 × 390, kamera za avtom, avto stoji, računalnik brez grafične kartice, `main` `593f2a6d` in ta krog izmenoma, mediana, 5 krogov):

    | kakovost | mesto | suho: ms, main → zdaj | razlika | dež: ms | razlika | klici (suho) | oglišča, tisoč (suho) |
    |---|---|---|---|---|---|---|---|
    | NIZKA | 700 m | 149 → 154 | +3,3 % | 150 → 154 | +2,7 % | 93 → 86 | 287 → 260 |
    | NIZKA | 1560 m | 172 → 161 | −6,3 % | 172 → 159 | −7,4 % | 99 → 91 | 402 → 388 |
    | NIZKA | 2100 m | 171 → 179 | +4,5 % | 170 → 179 | +5,2 % | 86 → 86 | 284 → 309 |
    | NIZKA | 2750 m | 152 → 160 | +4,8 % | 150 → 161 | +7,2 % | 90 → 90 | 256 → 277 |
    | NIZKA | 3100 m | 158 → 161 | +2,4 % | 158 → 166 | +4,8 % | 85 → 85 | 231 → 257 |
    | NIZKA | 3420 m | 159 → 168 | +6,0 % | 160 → 166 | +3,9 % | 77 → 77 | 230 → 246 |
    | NIZKA | 3640 m | 155 → 162 | +4,6 % | 157 → 162 | +3,3 % | 99 → 99 | 281 → 345 |
    | SREDNJA | 700 m | 164 → 172 | +4,8 % | 163 → 170 | +4,5 % | 90 → 87 | 301 → 323 |
    | SREDNJA | 1560 m | 190 → 176 | −7,7 % | 186 → 174 | −6,4 % | 103 → 96 | 457 → 448 |
    | SREDNJA | 2100 m | 194 → 207 | +6,7 % | 192 → 204 | +6,5 % | 87 → 87 | 344 → 389 |
    | SREDNJA | 2750 m | 166 → 176 | +6,0 % | 165 → 177 | +7,1 % | 90 → 90 | 330 → 369 |
    | SREDNJA | 3100 m | 172 → 184 | +6,8 % | 172 → 182 | +5,2 % | 87 → 87 | 280 → 321 |
    | SREDNJA | 3420 m | 171 → 183 | +7,2 % | 172 → 182 | +5,9 % | 81 → 81 | 280 → 310 |
    | SREDNJA | 3640 m | 169 → 179 | +6,2 % | 168 → 177 | +5,6 % | 105 → 105 | 334 → 411 |
    | VISOKA | 700 m | 211 → 205 | −2,7 % | 210 → 204 | −2,6 % | 115 → 99 | 521 → 373 |
    | VISOKA | 1560 m | 254 → 222 | −12,8 % | 253 → 218 | −13,7 % | 129 → 111 | 661 → 558 |
    | VISOKA | 2100 m | 230 → 248 | +7,7 % | 230 → 248 | +7,4 % | 104 → 104 | 478 → 524 |
    | VISOKA | 2750 m | 209 → 222 | +6,3 % | 209 → 225 | +7,6 % | 109 → 109 | 491 → 529 |
    | VISOKA | 3100 m | 204 → 217 | +6,6 % | 206 → 218 | +6,0 % | 103 → 103 | 355 → 396 |
    | VISOKA | 3420 m | 204 → 218 | +6,9 % | 205 → 215 | +4,8 % | 94 → 94 | 336 → 362 |
    | VISOKA | 3640 m | 206 → 216 | +4,9 % | 206 → 217 | +5,3 % | 118 → 118 | 395 → 472 |
- **Videz kot v resnici, sedmi oddani krog (28. 12. 2026; stopnja 7 lestvice: deset najšibkejših mest)**, samo okolica: os, širina, višine, rob trka in fizika enaki. Vsa proga je pregledana na slikah vsakih 120 m.
  1. **Rdečkasta tla** (240–1080 m, najbolj 900 m): sonce v igri je že samo toplo, zato so bila najbolj rdeča pobočja na zaslonu bolj rdeča kot v posnetkih. Presežek rdeče nad 1,05 je prepolovljen (**ocena**; tabela `barve.py` je enaka).
  2. **Izdanki skal** (240–1200, 2600 m): bili so svetle, progaste zaplate. Zdaj so temnejši, z odtenkom pobočja okoli njih in šibkejšimi plastmi.
  3. **Pena na reki** (120, 480, 2280 m): trde bele zaplate so razlomljene in prehajajo v vodo; pena za skalami je prosojnejša.
  4. **Čili na strehah** (3720, 3840 m): temno rdeč namesto živo rdeč.
  5. **Zelena in rdeča streha** (3800 m): manj nasičeni, kot obledela pločevina.
  6. **Beljene stene** (3700 m): vodoravne črte so za polovico šibkejše, sledi dežja tudi.
  7. **Potok pod cesto** (3840 m): dno in voda sta svetlejša, ni več temnega traku.
  8. **Šopi trave ob cesti** (3120, 3480 m): redkejši in v zaplatah, ne v enakomerni vrsti.
  9. **Senčilnik skal** bere sliko skale samo tam, kjer je skala, in ne pri vsaki rastlini.
  10. **Senčilnik tal** zadnje branje slike opusti nad 80 m, kjer ni imelo več učinka. Točki 9 in 10 videza ne spremenita, zmanjšata samo delo pri risanju.
  - **Ostaja:** grmi so od zgoraj še ploščati (bolj polni bi dodali oglišča tudi na 2600 m). Prvih 200 m je po satelitu bolj zelenkastih od ostale proge (krog 6, nespremenjeno).
  - **Meritve** (844 × 390, kamera za avtom, avto stoji, računalnik brez grafične kartice, `main` `35b6786d4` in ta krog izmenoma, mediana, 5 krogov).

    | kakovost | mesto | suho: ms, main → zdaj | razlika | dež: ms | razlika | klici (suho) | oglišča, tisoč (suho) |
    |---|---|---|---|---|---|---|---|
    | NIZKA | 700 m | 150 → 150 | −0,3 % | 148 → 146 | −1,6 % | 93 → 83 | 287 → 246 |
    | NIZKA | 900 m | 149 → 148 | −0,2 % | 145 → 144 | −1,1 % | 90 → 77 | 302 → 247 |
    | NIZKA | 1200 m | 160 → 156 | −2,3 % | 158 → 149 | −5,3 % | 97 → 89 | 358 → 325 |
    | NIZKA | 1560 m | 177 → 160 | −9,7 % | 172 → 154 | −10,1 % | 101 → 91 | 408 → 377 |
    | NIZKA | 2100 m | 175 → 172 | −1,7 % | 170 → 169 | −0,8 % | 89 → 88 | 297 → 311 |
    | NIZKA | 2600 m | 150 → 152 | +1,9 % | 146 → 149 | +2,1 % | 85 → 84 | 264 → 279 |
    | NIZKA | 2750 m | 155 → 155 | −0,3 % | 152 → 154 | +1,7 % | 90 → 89 | 256 → 263 |
    | NIZKA | 3100 m | 160 → 160 | −0,2 % | 156 → 157 | +0,5 % | 85 → 84 | 231 → 243 |
    | NIZKA | 3420 m | 163 → 162 | −0,7 % | 158 → 157 | −1,0 % | 77 → 78 | 230 → 238 |
    | NIZKA | 3640 m | 157 → 160 | +1,9 % | 155 → 155 | +0,1 % | 99 → 99 | 281 → 338 |
    | SREDNJA | 700 m | 166 → 166 | −0,2 % | 158 → 159 | +0,9 % | 90 → 87 | 301 → 315 |
    | SREDNJA | 900 m | 167 → 161 | −3,6 % | 160 → 156 | −2,5 % | 92 → 82 | 355 → 325 |
    | SREDNJA | 1200 m | 173 → 164 | −5,2 % | 169 → 158 | −6,6 % | 97 → 93 | 439 → 428 |
    | SREDNJA | 1560 m | 186 → 170 | −8,7 % | 179 → 161 | −10,3 % | 103 → 96 | 457 → 439 |
    | SREDNJA | 2100 m | 192 → 193 | +0,1 % | 184 → 185 | +0,4 % | 87 → 87 | 344 → 379 |
    | SREDNJA | 2600 m | 162 → 165 | +1,8 % | 156 → 159 | +2,2 % | 86 → 86 | 315 → 340 |
    | SREDNJA | 2750 m | 164 → 164 | +0,1 % | 160 → 163 | +2,0 % | 90 → 90 | 330 → 359 |
    | SREDNJA | 3100 m | 170 → 168 | −1,1 % | 167 → 167 | +0,0 % | 87 → 87 | 280 → 309 |
    | SREDNJA | 3420 m | 168 → 170 | +1,3 % | 168 → 167 | −0,4 % | 81 → 81 | 280 → 300 |
    | SREDNJA | 3640 m | 172 → 172 | +0,5 % | 165 → 168 | +1,3 % | 105 → 105 | 334 → 403 |
    | VISOKA | 700 m | 208 → 194 | −6,7 % | 210 → 194 | −7,4 % | 115 → 97 | 521 → 362 |
    | VISOKA | 900 m | 206 → 189 | −8,1 % | 206 → 189 | −8,3 % | 113 → 89 | 569 → 368 |
    | VISOKA | 1200 m | 234 → 198 | −15,4 % | 230 → 200 | −12,8 % | 119 → 104 | 620 → 481 |
    | VISOKA | 1560 m | 252 → 209 | −16,9 % | 251 → 205 | −18,3 % | 129 → 111 | 661 → 546 |
    | VISOKA | 2100 m | 234 → 233 | −0,6 % | 229 → 226 | −1,4 % | 107 → 107 | 506 → 537 |
    | VISOKA | 2600 m | 193 → 196 | +1,6 % | 193 → 195 | +1,1 % | 109 → 109 | 457 → 478 |
    | VISOKA | 2750 m | 207 → 210 | +1,1 % | 208 → 211 | +1,3 % | 109 → 109 | 491 → 516 |
    | VISOKA | 3100 m | 203 → 204 | +0,1 % | 203 → 201 | −0,9 % | 103 → 103 | 355 → 381 |
    | VISOKA | 3420 m | 204 → 205 | +0,4 % | 202 → 203 | +0,6 % | 94 → 94 | 336 → 348 |
    | VISOKA | 3640 m | 203 → 204 | +0,3 % | 202 → 204 | +1,2 % | 118 → 118 | 395 → 460 |
- **Videz kot v resnici, šesti oddani krog (28. 12. 2026; stopnja 6 lestvice: druga primerjava z resničnostjo)**, samo okolica: os, širina, višine, rob trka in fizika enaki.
  - **Barva tal po satelitu.** Tla so bila povsod enako zlato rumena. Zdaj imata odtenek in svetlost pobočij krajevno vrednost: mediana treh jasnih novembrskih posnetkov Sentinel-2 (15. 11. 2023, 29. 11. 2024, 19. 11. 2025; 10 m), samo trava, grmišče in golo (ESA WorldCover), mreža 40 m do 400 m od ceste (`tools/isuna/barve.py`). Začetek proge je rdečkasto rjav, sredina bolj siva in zelenkasta, pobočja so temnejša od njiv. Enak odtenek dobijo bankina in delno rastline.
  - **Strnišče, suha trava in listje** so manj rumeni: njive so v posnetkih sivkasto slamnate (R : G : B približno 1 : 0,92 : 0,8). **Ocena:** delež odtenka pri bankini (75 %) in rastlinah (35 %).
  - **Omejitve:** posnetek vidi 10 m naenkrat, zato drobni vzorec (šopi, zemlja med travo) ostaja domneva; barva reke ni spremenjena, ker je v pasu ob cesti premalo celic vode.
  - **Meritve** (844 × 390, kamera za avtom, avto stoji, računalnik brez grafične kartice, `main` `35b6786d4` in ta krog izmenoma, mediana, 5 krogov). Odstopanje +15,2 % (SREDNJA, 2100 m, dež) je bilo šum: dve ponovitvi po 11 krogov sta dali +6,4 in +7,0 %. Na 2600 m so ponovitve SREDNJE dale od +9,6 do +10,2 %.

    | kakovost | mesto | suho: ms, main → zdaj | razlika | dež: ms | razlika | klici (suho) | oglišča, tisoč (suho) |
    |---|---|---|---|---|---|---|---|
    | NIZKA | 700 m | 148 → 152 | +2,4 % | 152 → 160 | +4,9 % | 95 → 83 | 288 → 251 |
    | NIZKA | 900 m | 146 → 147 | +1,3 % | 151 → 157 | +3,6 % | 90 → 77 | 302 → 252 |
    | NIZKA | 1200 m | 154 → 155 | +0,6 % | 162 → 158 | −2,0 % | 97 → 89 | 358 → 331 |
    | NIZKA | 1560 m | 172 → 161 | −6,3 % | 179 → 168 | −6,0 % | 101 → 91 | 408 → 383 |
    | NIZKA | 2100 m | 172 → 181 | +5,0 % | 177 → 184 | +4,1 % | 89 → 88 | 297 → 318 |
    | NIZKA | 2600 m | 145 → 157 | +8,2 % | 153 → 163 | +6,1 % | 85 → 84 | 264 → 287 |
    | NIZKA | 2750 m | 150 → 159 | +5,6 % | 158 → 166 | +5,5 % | 90 → 89 | 256 → 269 |
    | NIZKA | 3100 m | 159 → 165 | +3,6 % | 166 → 173 | +4,6 % | 85 → 84 | 231 → 250 |
    | NIZKA | 3420 m | 157 → 165 | +5,1 % | 162 → 172 | +5,5 % | 77 → 78 | 230 → 245 |
    | NIZKA | 3640 m | 154 → 161 | +4,9 % | 160 → 168 | +5,5 % | 99 → 99 | 281 → 344 |
    | SREDNJA | 700 m | 165 → 174 | +5,3 % | 169 → 179 | +6,0 % | 90 → 87 | 301 → 323 |
    | SREDNJA | 900 m | 163 → 167 | +2,3 % | 169 → 170 | +0,8 % | 90 → 82 | 354 → 333 |
    | SREDNJA | 1200 m | 170 → 173 | +1,5 % | 184 → 180 | −2,3 % | 97 → 95 | 439 → 437 |
    | SREDNJA | 1560 m | 190 → 178 | −6,0 % | 198 → 184 | −7,3 % | 103 → 96 | 457 → 448 |
    | SREDNJA | 2100 m | 191 → 207 | +8,2 % | 201 → 232 | +15,2 % | 87 → 87 | 344 → 389 |
    | SREDNJA | 2600 m | 164 → 180 | +10,0 % | 172 → 182 | +6,4 % | 86 → 86 | 315 → 353 |
    | SREDNJA | 2750 m | 165 → 176 | +6,8 % | 173 → 183 | +5,8 % | 90 → 90 | 330 → 369 |
    | SREDNJA | 3100 m | 174 → 186 | +6,7 % | 179 → 190 | +6,1 % | 87 → 87 | 280 → 321 |
    | SREDNJA | 3420 m | 175 → 188 | +7,8 % | 177 → 192 | +8,1 % | 81 → 81 | 280 → 310 |
    | SREDNJA | 3640 m | 170 → 182 | +7,0 % | 176 → 191 | +8,2 % | 105 → 105 | 334 → 411 |
    | VISOKA | 700 m | 214 → 210 | −2,0 % | 211 → 212 | +0,4 % | 115 → 97 | 521 → 373 |
    | VISOKA | 900 m | 208 → 202 | −3,3 % | 207 → 198 | −4,5 % | 113 → 89 | 569 → 379 |
    | VISOKA | 1200 m | 232 → 212 | −8,5 % | 231 → 210 | −9,1 % | 119 → 104 | 620 → 492 |
    | VISOKA | 1560 m | 258 → 221 | −14,4 % | 252 → 219 | −13,0 % | 129 → 111 | 661 → 558 |
    | VISOKA | 2100 m | 233 → 253 | +8,6 % | 231 → 249 | +7,7 % | 107 → 107 | 506 → 551 |
    | VISOKA | 2600 m | 196 → 213 | +8,8 % | 189 → 205 | +8,4 % | 109 → 109 | 457 → 495 |
    | VISOKA | 2750 m | 212 → 225 | +6,3 % | 207 → 223 | +7,7 % | 109 → 109 | 491 → 529 |
    | VISOKA | 3100 m | 208 → 220 | +6,0 % | 204 → 220 | +7,6 % | 103 → 103 | 355 → 396 |
    | VISOKA | 3420 m | 210 → 224 | +6,3 % | 202 → 215 | +6,7 % | 94 → 94 | 336 → 362 |
    | VISOKA | 3640 m | 210 → 228 | +8,8 % | 207 → 217 | +5,2 % | 118 → 118 | 395 → 472 |

- **Sonce z juga in blažja rja (28. 12. 2026)** (odločitev uporabnika; `js/tracks/isuna.js`, `js/world-isuna-kraj.js`, `js/world-isuna-faza3.js`):
  - **Sonce:** prej s severozahoda, zdaj z juga: višina 47°, azimut 196°, izračunano za 27,33° N, 89,5° E, 1. november ob 12.30 (UTC+6). Dan in ura sta **privzeta** (suha doba, ko se na strehah sušijo čiliji). Sence in svetloba berejo isto smer (`sunOff`).
  - **Senčna pobočja:** s pravilnim soncem so bila skoraj črna, zato je svetlobe neba več (`hemiI` 0,58 → 0,82) in sonca malo manj (`sunI` 1,6 → 1,5); **ocena** po slikah.
  - **Rja na zeleni strehi:** proge rje so pol šibkejše in bolj rjave. Živo rdeče lise niso bile rja, ampak čiliji, ki se sušijo; na zelenih strehah jih je manj in so bledejši, na drugih strehah so enaki kot prej.
  - **Sence borov:** novo sonce jih je podražilo (2300 m, VISOKA, suho: 29 → 63 ms). V senci se zato riše vsaka druga veja (41 ms); bori sami so enaki, NIZKA tudi.
  - **Hitrost** proti `main` 88f007878 (ms na sličico, programsko risanje; cela proga na 100 m enkrat, nato najslabša mesta s 5 pari):

    | Nastavitev | Vreme | Mediana cele proge | 2200 m | 2300 m | 2400 m | Največ od premerjenih |
    |---|---|---|---|---|---|---|
    | VISOKA, polne sence | suho | −3,0 % | 219 → 239 (+7,7 %) | 218 → 233 (+8,1 %) | 199 → 210 (+5,7 %) | 2300 m: +8,1 % |
    | VISOKA, polne sence | dež | −6,1 % | 228 → 246 (+8,4 %) | 222 → 242 (+9,3 %) | 205 → 216 (+6,2 %) | 2300 m: +9,3 % |
    | Normalno | suho | −2,2 % | 186 → 193 (+3,7 %) | 189 → 191 (+0,3 %) | 178 → 177 (−0,6 %) | 2200 m: +3,7 % |
    | Normalno | dež | −1,6 % | 193 → 194 (+2,5 %) | 190 → 192 (+0,8 %) | 182 → 181 (−4,8 %) | 4100 m: +2,7 % |
    | VISOKA, cenejše sence | suho | −0,7 % | 191 → 213 (+11,4 %) | 185 → 202 (+10,5 %) | 168 → 178 (+7,1 %) | 2200 m: +11,4 % |
    | VISOKA, cenejše sence | dež | −2,0 % | 169 → 178 (+5,5 %) | 167 → 175 (+4,8 %) | 156 → 159 (+2,6 %) | 2200 m: +5,5 % |
    | Normalno, cenejše sence | suho | −1,7 % | 157 → 165 (+4,8 %) | 159 → 163 (+2,4 %) | 154 → 153 (−1,0 %) | 2200 m: +4,8 % |
    | Normalno, cenejše sence | dež | −2,8 % | 157 → 167 (+4,7 %) | 158 → 162 (+2,3 %) | 154 → 153 (−1,0 %) | 2200 m: +4,7 % |

    Cenejše sence, suho, sta bili na 2200 in 2300 m nad 10 %; ponovitev z 12 pari je dala +3,2 % in +5,0 %.

- **Hitrost pri 2400–2600 m in zima (28. 12. 2026)** (`js/world-isuna-faza3.js`):
  - **Hitrost:** senca vsake borove veje je sliko rastja brala z anizotropijo (štiri poševna branja), to je bila približno desetina sličice. Senca jo zdaj bere z eno, enako sliko (`shTex`); oblika senc in bori so enaki.
  - **Sneg:** satelitska barva tal je barva golih novembrskih tal in je sneg obarvala rumeno. Pozimi se zdaj ne uporabi (`isSn`, `isT4`), sneg je bel; poleti ostane, kot je bila.
  - **Bankina:** modri odtenek, ki poleti posivi rjavo sliko proda, je na zimski beli sliki dal turkizno. Pozimi je barva proda siva, enako svetla (`dust`).
  - **Hitrost** proti `main` 7e7b1196 (programsko risanje, kamera 1,4, mediana 15 parov, riše ena stran naenkrat); meja je približno +10 %:

    | Nastavitev | Vreme | 2200 m | 2300 m | 2400 m | 2500 m | 2600 m | 3000 m | 3200 m |
    |---|---|---|---|---|---|---|---|---|
    | VISOKA, polne sence | suho | −4,7 % | −0,1 % | −2,3 % | −0,5 % | +2,6 % | −5,7 % | +2,9 % |
    | VISOKA, polne sence | dež | −5,0 % | +1,3 % | −2,8 % | +0,4 % | +3,8 % | −6,1 % | +2,7 % |
    | VISOKA Normalno | suho | −4,1 % | −2,1 % | +0,1 % | −2,1 % | −4,7 % | −4,0 % | −1,0 % |
    | VISOKA Normalno | dež | −3,8 % | −1,9 % | −1,1 % | −1,4 % | −4,7 % | −3,6 % | +0,5 % |
    | VISOKA, cenejše sence | suho | −1,9 % | +0,6 % | +1,2 % | +2,0 % | −1,5 % | −0,5 % | +2,7 % |
    | VISOKA, cenejše sence | dež | −2,3 % | +1,4 % | −0,4 % | +0,6 % | +1,4 % | −1,2 % | +1,6 % |
    | VISOKA Normalno, cenejše sence | suho | −4,1 % | −3,0 % | +0,0 % | −1,8 % | −5,0 % | −4,5 % | −2,9 % |
    | VISOKA Normalno, cenejše sence | dež | −4,2 % | −2,7 % | −0,0 % | −2,0 % | −4,6 % | −3,5 % | −1,4 % |
    | SREDNJA | suho | −0,3 % | −1,7 % | +7,7 % | +1,6 % | +5,7 % | +2,4 % | +1,1 % |
    | SREDNJA | dež | −1,7 % | −2,9 % | +6,5 % | −0,1 % | +4,5 % | +1,2 % | +1,0 % |
    | NIZKA | suho | +0,2 % | +1,7 % | +2,5 % | +4,8 % | +4,7 % | +1,0 % | +3,3 % |
    | NIZKA | dež | +0,2 % | +1,3 % | +2,2 % | +3,4 % | +2,7 % | +1,7 % | +1,2 % |

- **Potok in mostiček pred zadnjimi hišami (21. 12. 2026)** (`js/world-isuna-potok.js`, po OpenStreetMap): potok OSM w560265854 priteče s pobočja na levi, gre pri ~3873 m dirke pod cesto in se ob njej na desni spusti v Paro Chhu (186 m narisanih; širina ni označena: 1,5 m vode v 3 m prodnate struge je privzeto). Most w615398503 (cesta sama, ~24 m, brez širine in ograje v OSM) ima nizek kamnit zidec ob asfaltu od ~3867 do ~3903 m, prekinjen pri ustju stranske ceste. Možnosti `?isunaMost=`: a) rob 14 cm, b) kamnit zidec 50 cm (narisan, odločitev 21. 12.), c) brez roba; zidec še nima trka, avto pelje skozenj; po odločitvi 21. 12. se bo od njega odbil (ločena naloga za trke, `docs/vrsta.md`). Samo okolica: brez novih `def.riverBeds` in `def.bridges`, zato vožnja, fizika in pregrade ostanejo iste. Pot za ciljnimi hišami (w1117014045, prvih 115 m, od ~3640 m dirke levo, 41–108 m od ceste in 5–17 m višje) riše `js/world-isuna-obcestje.js`; s ceste je skoraj ni videti. Komentator pri ~3890 m zdaj pove »levo« (cesta je na levi). Slike: `docs/slike/isuna/potok-*.webp`, možnosti `most-3870m-a|b|c.webp`.
- **Približki:** drevesa, grmovje, skale in živali so razporejeni po rabi tal in naklonu, ne po resničnih legah; stavbe so poenostavljene, table generične, brez imen podjetij; most poenostavljen (brez notranjosti stolpov in molilnih koles); oblika brvi je privzeta (OSM ima samo črto: portala, vrvi, širina in zastavice po navadi butanskih visečih brvi); daljnovod 66 kV (OSM w371631982) ni narisan, njegovi stebri so 88–297 m od ceste, žice najbližje ~39 m (levo pri ~2976 m), ceste ne prečka; število nadstropij hiš je ocenjeno po tlorisu, obris Tamchoga je privzet (OSM ima samo točko), lege zastavic (tudi manidar ob cesti) in polja teras so približne (nizi med svetišči in drogovi, polja po rastrskih pasovih WorldCover, ne po resničnih mejah); glasnost reke in vetra je ocena.
- **Obcestje, skupina B** (odločitev 3. 12. 2026, P122; pregled 4. 12. 2026): **ni podatkov v OSM**. API OSM (`/api/0.6/map`, 8 kosov okoli proge) na cesti PNH 6 in ob njej nima prehodov, znakov stop ali »daj prednost«, semaforjev, robnikov (`kerb`, `barrier=kerb`, `sidewalk`) ne prometnih znakov; vira za smernike in puščice ni. Obcestje ostane, kot je.
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), High Resolution Canopy Height Maps (Meta in World Resources Institute, CC BY 4.0); glej `README.md`, »Zasluge«.

- **Hitrost tal in rastja na NIZKI in SREDNJI** (29. 12. 2026, K1168, `js/world-isuna-faza3.js`): slika tal se bere brez anizotropije, slika rastja z 2 namesto 4; relief tal se konča pri 50 m (prej 80), relief skupnih tal pri 60 m; tla se rišejo za vsem, kar jih zakriva (`renderOrder` 1); smer ploskve se pri rastju računa samo za kamen (vse stopnje). Izmerjeno v programskem risanju, 844 × 390, po 15 parov na 3 mestih: NIZKA suho 134–139 → 98–103 ms (−26 do −28 %), dež 137–142 → 99–107 ms (−25 do −28 %); SREDNJA suho 204–215 → 153–160 ms (−24 do −26 %), dež 204–215 → 150–156 ms (−26 do −28 %); VISOKA 239 in 253 ms, brez razlike. Klici risanja in trikotniki enaki (±1 klic, ±32 trikotnikov). Na telefonu ni izmerjeno.

- **Brez nevidne ograje** (31. 12. 2026, K1652, odločitev uporabnika): ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, ista funkcija, razdalja in čas kot na progi Killar; tretje število: za tanko ograjo avto ostane, če je več kot 1 m za njo). Avto še vedno ustavi, kar je narisano: jeklene ograje, ograja cestnega mostu za ciljem in zidovi hiš (`rock`, zapiše ga `tools/isuna-ovire.mjs`). Tudi ob stranskih cestah ni nevidnega roba (K1659): avta na njih igra ne vrača, vrne ga, ko je več kot 3 m čez njihov nekdanji rob; ustavi ga samo, kar je narisano na koncu (`Track.stubStop`; cesta pri hišah konča brez ograje, tam avto pelje naprej in ga igra vrne). Avto, ki pride do tanke ograje od zadaj, ostane za njo. Veje v `js/core.js` veljajo samo za proge brez pregrade s stranskimi cestami. Fizika vožnje je enaka.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js isuna`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,5 m od roba): izletna cona je.
