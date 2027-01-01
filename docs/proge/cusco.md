# Cusco, Peru (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `cusco` (`js/tracks/cusco.js`, svet `js/world-cusco.js` na podatkovnem graditelju `js/world-gore.js`)

Ovinkasta cesta iz Cusca v hrib nad mestom, mimo inkovskih zidov Sacsayhuamána do križišča s cesto PE-28G proti Pisacu, v pravem merilu. Proga 21 sklopa kratkih prog z znamenitostjo (`docs/gorske-proge.md`, `docs/proge-po-drzavah.md`, »Kratke proge z znamenitostjo«). Start nad mestom (3.531 m, 13,5107° J, 71,9823° Z), cilj na križišču s cesto PE-28G (3.686 m, 13,4984° J, 71,9727° Z); dirka je dolga 2,93 km (prej 931 m, podaljšana 9. 12. 2026 po pravi cesti naprej: OSM pot 4819932, asfalt), navzgor (najstrmeje 9,7 %), s sedmimi serpentinami (pri 540, 674, 1008, 1742, 2394, 2472 in 2920 m).

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici). Za ciljem je 158 m ceste, da vsi avtomobili zapeljejo vsak na svoje mesto ob cesti. Medalje kronometra: zlata 86 s, srebrna 90 s, bronasta 97 s (v dežju 105 / 110 / 118 s; pozimi 101 / 106 / 114 s, v snegu 125 / 132 / 141 s); pred podaljšanjem zlata 27 s.
- **Znamenitost**: trije cikcakasti terasni zidovi Sacsayhuamána iz velikih nepravilnih kamnov, zloženih brez malte (potek iz OpenStreetMap, višina 4–6 m, zidovi rahlo nagnjeni nazaj). Najbližji je 30 m od ceste pri 10 % dirke (test proge to preverja), druga dva 50–70 m. Ob zidovih ni dreves, da se vidijo iz kamere za avtom (ležeče na treh mestih ob robu slike, pokonci slabše). Pod uro se izpiše »Sacsayhuamán«, nato serpentine z višino.
- **3D model znamenitosti** (odločitev 7. 12. 2026): `assets/landmarks/cusco.glb` in `cusco-far.glb` iz Blenderja (`tools/znamenitost/cusco.py`, tla `tools/znamenitost/cusco-tla.mjs`). V modelu so trije terasni zidovi in nizki temelji razvalin na hribu: 26 poti `historic=ruins` iz OpenStreetMap do 100 m od ceste, visoki 0,8–1,4 m, ker OSM višine ne podaja. Okrogli temelj na vrhu (w480267375, polmer 12,1 m iz OSM) ima tri koncentrične kroge. Uvoz ga je prej vzel za hišo, zato je odstranjen iz `bld`. Bližnja raven ima 19 tisoč oglišč, daljna od 700 m 4 tisoč. Kamni so v modelu za 30 % večji kot v nadomestnih zidovih, temelji pa so gladki, da proga ostane v telefonskem proračunu (vrh 546 tisoč oglišč na sličico, meja 550 tisoč).
- **Cesta**: cesta nad Cuscom mimo Sacsayhuamána; v igri široka 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m), rumena sredinska črta, beli robni črti (odločitev 23. 12. 2026), brez robnikov.
- **Obcestje** (`js/world-cusco-obcestje.js`, po OpenStreetMap): žive meje, stranska cesta iz krpanega asfalta, betonske poti, steze iz uhojene in gole zemlje, servisna pot in nizke razvaline obzidja s presledki. Poti se ustavijo na robu asfalta na nizkem nasipu čez jarek, drugi konci zbledijo v tla. Žive meje so samo onkraj voznega obcestja (do ~15 m od sredine ceste; brez trkov bi avto peljal skoznje), zato večinoma od cilja naprej. Privzeto (ni v OSM): meje strižene 1,3 × 1 m (možnost b: proste 2,2 × 1,5 m), razvaline do 1,2 m. Vožnja, fizika in hribi se ne spremenijo.
- **Daljni pogled in dolina** (dodelava 7. 12. 2026): kotlina Cusca okoli ~16 km iz Copernicus GLO-30 (mreža 200 m, `def.farDem`, 3.240–4.420 m): dno kotline v barvi opečnatih streh mesta, pobočja z evkaliptusi in travo, višje rjava puna, na strmih stenah skala; dolina pod cesto iz `js/world-dolina-bt.js` se nanj spoji.
- **Zanimivosti** (OpenStreetMap, do 60 m od ceste, z vrsticami komentatorja): evkaliptov gozd (19 m), zidovi Sacsayhuamána (30–51 m), vsek v pobočju, meja arheološkega parka, parkirišče ob cesti; na podaljšku gole skale (38 m), gozdiček (7 m) in igrišča za odbojko ob cesti (3–5 m); vseh sedem serpentin. Razvaline trdnjave na vrhu (Muyuqmarka) so 113–135 m od ceste, zato niso med zanimivostmi; razgledišča so 69–127 m od ceste.
- **Dopolnitev realizma** (`js/world-cusco-realizem.js` in `js/world-cusco-obcestje.js`, po OpenStreetMap, 21. 12. 2026): še 77 stavb do 250 m od ceste, gozdovi in grmičevje v rabi tal (16 m), drevoredi (109 dreves), podporni zidovi z zemljo za njimi ob križišču na cilju (~103 m, visoki 2 m), vrata na betonski poti, avtobusna postaja, naslikana hitrostna grbina (656 m) in trije novi odcepi (1776 m, 2384 m in PE-28G proti severu na cilju). Vrata in postaja sta premaknjena za črto ograje (v resnici 5 in 2 m od sredine ceste). Privzeto (ni v OSM): etaže stavb, razmik in vrsta dreves v drevoredih, kamen zidov, videz vrat in postaje, barva grbine; cesta pod grbino ostane ravna. Ni narisano: počivališče (v OSM samo točka) in zid brez podane višine. Vožnja, fizika in trki se ne spremenijo.
- **Dodelava po popisu na 200 m** (23. 12. 2026): krpe po tleh imajo mehak, prosojen rob in nižji kontrast (`mehkeKrpe` v `js/world-cusco.js`); sive skale so vkopane v pobočje, prej so na spodnji strani visele do ~1 m nad tlemi (`rocksIn`); odcepa w309669615 (1776 m) in w82315404 (2926 m) imata zaobljen priključek, obrabljen rob in ob cesti ton ceste; živa meja je temnejša z neravnim vrhom; servisna pot pri 1000 m je brez ostrega pregiba in manj oranžna; dodani so tabla z zemljevidom brez napisa (1020 m levo, zamaknjena za črto ograje), dve goli skali (w1039912189, w1185062994) in črte treh igrišč za odbojko (2618 m desno). Predpostavke: polmer priključkov 8 m, zaobljitev poti 4 m, višina skal do 0,9 m, velikost table. Telefon (`perf.test.mjs`): 142 klicev na sličico (prej 139), 441 tisoč oglišč (prej 453).
- **Realizem, druga faza** (23. 12. 2026): ustje stranske ceste pri 1490 m nima več luknje, kjer so tla gledala skozi asfalt, in tekstura asfalta tam ni več raztegnjena (`mouthFine`, samo Cusco). Dodane so zemeljske poti iz OpenStreetMap, ki se stikajo s cesto: w691120617 (1357 m), w691120616 (1382 m), w1184905365 (1739 m), w1039912211 (1975 m), w1185064183 in w1039906929 (2859 m) ter w1039912210 ob odcepu 2384 m, in živi meji w1039912188 in w1039912197. Širina 1 m in podlaga poti sta privzeti, ker ju OSM ne navaja. Višina ceste je bila na vsakih 100 m primerjana s Copernicus GLO-30: povprečna razlika 0,1 m, največja 7 m (500 in 1700 m, kjer je profil zglajen); ni spremenjena. Po pregledu: skale, ki je pri ~1900 m delno stala na poti w1039912211, ni več (`rockOff`; druge skale so ostale na mestu), pot w1185064183 pa pri ~2865 m zbledi tik pred zemljo za podpornim zidom, prej je šla pod njo (do 1,8 m); potek poti po OSM je enak. Slike: `docs/slike/cusco/faza2-*` (1900 m s prosto kamero, ker se s kamero za avtom to mesto ne vidi; 2870 m s kamero za avtom).
- **Brez nevidne ograje** (31. 12. 2026, K1700, odločitev uporabnika pri Isuni): ob robu ceste ni več nevidne pregrade; prej je stala ob 76 % leve in 88 % desne strani proge. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje, brez poškodb (`unfenced: [10, 0.3, 1]`, enako kot Isuna in Killar; tretje število deluje z jedrom iz #2477). Avto še vedno ustavi, kar je narisano (`rock`, zapiše ga `tools/cusco-ovire.mjs`): jeklene ograje, kovinske ograje dneva dirke ob startu in cilju ter podporni zid ob križišču za ciljem. Viri: OpenStreetMap (31. 12. 2026) ima do 18 m od osi ceste samo žive meje in vrata, nobene ograje `guard_rail`, `fence` ali `wall`; to še ne dokazuje, da ograj v resnici ni. Jeklenih ograj, ki jih igra riše, OSM ne potrjuje (**domneva**); ostale so. Teren do 10 m od roba je od 2,0 m pod cesto do 1,5 m nad njo (izmerjeno v igri), prepadov ni. Skozi drevesa, žive meje, skale, postajo in tablo avto zapelje kot drugod. Fizika vožnje je enaka.
- **Podatki**: sredinska črta, stavbe in parkirišče iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`, nastavitve v `tools/predogled/proge.json`).
- **Približki**: drevesa (evkaliptusi), trava, skale in ljudje so razporejeni po rabi tal in naklonu, ne po resničnih legah; stavbe so poenostavljene, table generične, brez imen podjetij. Kamni zidov so izmišljeni (oblika in velikost po splošnem poznavanju kraja), ne posnetek resničnih.
- **Pravno**: samo zemljepisna imena (Cusco, Sacsayhuamán). Kipa na hribu nad mestom v igri ni; cesta in ovinki nimajo imen po osebah.

Vire glej v `README.md` pod »Zasluge«.

- **Dan dirke** (`js/world-cusco-dan.js`, odločitev 9. 12. 2026: B): policijska zapora pod startom in za ciljem (križišče s PE-28G), stožci in zapornice, reševalno in gasilsko vozilo; kovinske ograje, stranišča, redarji, rumeni trak okoli serpentin in dve majhni skupini gledalcev na pobočju. Vse stoji za črto ograje, brez trkov in brez napisov; različici A in C ostaneta za primerjavo (`?cuscodan=A|C`, slike `docs/slike/cusco-dan-dirke/`).
- **Izletna cona** (izmerjeno v igri 9. 12. 2026 po podaljšanju: `node tools/izletna-cona.js cusco`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,8 m od roba): izletna cona je.

## Drugi krog ocen (23. 12. 2026)

Kamera za avtom, ležeče, suho, dan; 27 mest po celi progi. Ocene 1–5.

| Odsek (m) | cesta | obcestje | stavbe | rastje | teren | opomba |
|---|---|---|---|---|---|---|
| 0–400 | 4 | 4 | 4 | 4 | 4 | skale v pobočju, brez ostrih krp |
| 400–800 | 4 | 4 | 4 | 4 | 4 | |
| 800–1200 | 4 | 4 | 4 | 4 | 4 | živa meja, servisna pot, tabla |
| 1200–1600 | 4 | 4 | 4 | 4 | 4 | počivališče ni narisano (vprašanje 2) |
| 1600–2000 | 4 | 4 | 4 | 4 | 4 | priključek 1776 m |
| 2000–2360 | 4 | 4 | 4 | 4 | 4 | |
| 2360–2440 | 4 | 3 | 4 | 4 | 3 | izbočena kopa, temne ploskve in stebrički ograje v zraku: klanci #2102 in ograje #2119, tu ni spremenjeno |
| 2440–2800 | 4 | 4 | 4 | 4 | 4 | tri igrišča od sedmih (vprašanje 1) |
| 2800–cilj | 4 | 4 | 4 | 4 | 4 | priključek 2926 m |

Vprašanja (ni dokazano, zato ni spremenjeno):

1. **Širina ceste**: OSM navaja 4 pasove do ~1776 m, širine v metrih ne; v igri je bila 7,6 m, od 25. 12. 2026 je 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m). Štiri igrišča (w1120930475–478) imajo po OSM vogal 3,3–4,6 m od sredine ceste, torej na asfaltu igre ali tik ob njem, zato niso narisana.
2. **Počivališče** n4760950921 (1404 m desno): OSM ne pove, kaj tam stoji.
3. **Robni črti** sta rumeni; ali sta v Peruju beli, je domneva brez preverjenega vira.
4. **Drevored** w1039912209 (2367–2529 m desno) stoji v obcestnem pasu igre, kjer ni trkov; ali ga smemo zamakniti za črto ograje?
5. **Zid** w1185062985 in ograji w462566667, w1184931697: OSM ne navaja višine.
6. **Bankina** ob asfaltu je oranžno rjav pas po celi progi (slika spodaj); za barvo in širino ni vira. Ali naj ostane?

   ![Bankina in poti pri 1340 m](../slike/cusco/faza2-1340m-po.webp)

## Tretja faza (23. 12. 2026): odgovora uporabnika

- **Bankina (kartica 300, izbira 2)**: ob asfaltu je siva utrjena bankina, rjavega pasu ni več (kot pri progi Tianmen). Spremenjena je samo barva 0,6 m širokega pasu (`road.shoulder` v `js/world-cusco.js`); širina 0,6 m je ocena, vira zanjo ni. Rob trka in naklon ceste sta nespremenjena (geometrija ista, zato meritev pred/po ni potrebna).
- **Drevored (kartica 301, izbira 2)**: drevored w1039912209 (OSM, 2367–2529 m desno) je narisan tik za črto ograje, 1,5–2 m za njo (**ocena**, dlje od ceste kot v OSM), drevo na 8 m (domneva, kot pri drugih drevoredih), 14 dreves od 21 mest (glej »Odgovori 23. 12.«). Trkov nimajo; stojijo za ograjo, zunaj vozne površine.
- Klici risanja: brez novih (drevesa so v kosih okolice); oglišča: do 21 dreves več.
- Potreben golden: `cusco` (osveži `golden.yml`).

| | pred | po |
|---|---|---|
| bankina, 1340 m | ![pred](../slike/cusco-faza-3/1340m-pred.webp) | ![po](../slike/cusco-faza-3/1340m-po.webp) |
| drevored, 2450 m | ![pred](../slike/cusco-faza-3/2450m-pred.webp) | ![po](../slike/cusco-faza-3/2450m-po.webp) |

## Odgovori 23. 12. 2026 (`dodelava/cusco-odgovori-2312`)

- **Črte (`cusco-crte`, izbira B: bele črte)**: robni črti sta beli, sredinska črta ostane rumena (`road.edgeC: 'white'` v `js/world-cusco.js`; stikalo v `js/world-gore.js`, druge proge ga nimajo in so enake). Lega in širina črt sta enaki, spremenjena je samo barva.
- **Drevored w1039912209 (pripomba pregleda B549)**: od 21 mest (na 8 m, 2367–2529 m desno) jih je bilo narisanih 13; osem mest med 2367 in 2423 m je v notranjosti serpentine pri 2394 m, kjer se črti ograje obeh krakov ceste skoraj stikata: za obema je največ ~0,8 m prostora, 1,5 m ga ni nikjer. Tam zdaj stoji **eno** drevo, na mestu, ki je najdlje za obema črtama (0,7–0,8 m, manj kot 1,5 m iz odločitve); drugih sedem ne gre za ograjo in niso narisana. Skupaj 14 dreves; test proge zdaj preverja število.
- Vožnja, os, širina in ograje so enake. Klici risanja: brez novih; oglišča: eno drevo več.
- Potreben golden: `cusco` (osveži `golden.yml`).

| | pred | po |
|---|---|---|
| črte, 1340 m | ![pred](../slike/cusco-odgovori-2312/1340m-pred.webp) | ![po](../slike/cusco-odgovori-2312/1340m-po.webp) |
| serpentina, 2380 m | ![pred](../slike/cusco-odgovori-2312/2380m-pred.webp) | ![po](../slike/cusco-odgovori-2312/2380m-po.webp) |

## Videz po virih (25. 12. 2026, `proge/cusco-videz-2512`)

Videz je uporabnik potrdil 25. 12. 2026. Spremenjene so samo datoteke `js/world-cusco*.js`; potek, širina, vožnja, trki in kamere so isti.

| Prej | Zdaj | Vir |
|---|---|---|
| drevesa s široko, nizko krošnjo | evkalipti: ravno deblo, ozka krošnja, viseči listi | OSM `genus=Eucalyptus` 1185062982 |
| agave in trava v zlatih piramidah | drobna trava v šopih, nizki grmi, gole lise | za agave ob tej cesti ni vira |
| zimske palice | odstranjene | OSM jih nima |
| alpske hiše | hiše iz adobe, opečne strehe 24°, lesena vrata in okna | tlorisi iz OSM |
| dve »hiši« na ruševinah | temelj okroglega stolpa in ruševina | OSM 480267375, 480271298 |
| manjkali so štirje zidovi ruševin (1277–1347 m desno) | narisani | OSM 480271229, 480271236, 480271226, 480271233 |
| temen jarek ob ravni bankini, poti kot ravni trakovi | trava mehko prehaja čez rob, zemeljske poti z mehkim robom | OSM: brez robnika in pločnika |

**Domneve, ker vira ni**: višina evkaliptov (12–20 m), barva brežin in suhe trave, višina zidov ruševin, število nadstropij hiš. **Ostane**: okna hiš zvečer še ne svetijo; barva zidov znamenitosti (v resnici siv apnenec) je v skupni datoteki.

## Svetloba, sence, drobni detajli (27. 12. 2026, `proge/cusco-videz2-2712`)

Tretji krog lestvice videza in ostanki prvega. Spremenjeni sta samo datoteki `js/world-cusco.js` in `js/world-cusco-obcestje.js`; potek, širina, višine, vožnja in trki so isti.

| Prej | Zdaj |
|---|---|
| grmi, skale, debla, hiše in žive meje brez stika s tlemi | mehka temna krpa ob vznožju |
| pod evkalipti čista trava | odpadlo lubje in listje okrog debla |
| zunanji rob bankine raven po vsej progi | zemlja in trava neenakomerno segata čez rob |
| stranske ceste in poti z ravnim robom (1850 m desno) | neenakomeren, mehek rob |
| hiše zvečer temne | dve od petih oken svetita (mrak, noč), ob pritličnih tudi šibka lisa na tleh; najbolj se vidi za ciljem |

- **Viri**: lege dreves, hiš, poti in živih mej iz OSM kot prej; novih virov ni. **Domneve**: barva listja in lubja, delež osvetljenih oken.
- **Primerjava s fotografijami (drugi krog) ostane odprta**: strežniki s fotografijami z odprto licenco iz okolja seje niso dosegljivi.
- **Hitrost** (NIZKA, sence izklopljene, 844 × 390, isti stroj, po štiri meritve izmenično): slika 68,1 ms prej, 68,8 ms zdaj (+1 %, posamezne meritve nihajo za ±2 ms); klici 92 → 92 (največ 109 → 109), oglišča 381 → 394 tisoč (največ 464 → 479 tisoč). Na NIZKI je krp ob robovih in grmih manj. Osvetljena okna so ena mreža, ki se riše samo v mraku in ponoči.
- **Ostane**: raztrgan rob ustja 1475–1500 m levo in tla v serpentini pri 2395 m (skupne datoteke).

## Značaj kraja (28. 12. 2026, `proge/cusco-videz4-2712`)

Vse je za črto ograje, brez trkov; trasa, višine in širine so nespremenjene. Koda: `roquedal`, `klada` in `kope` v `js/world-cusco.js`.

- **Izdanki sivega apnenca** v skupinah po 3–7 klad, 5,5–16,5 m za ograjo, vsakih 24–46 m na eni strani ceste: dve plasti, zamaknjena zgornja, dolga os po pobočju. Vir: INGEMMET (P-1158, CPG15-291), apnenci skupine Yuncaypata na planoti Saqsaywaman kot posamezni bloki in izdanki.
- **Grmičevje med skalami in nizke queuñe** (2,3–3,3 m, rdečkasta debla). Vir: načrt upravljanja parka (Ministrstvo za kulturo, 2024), enota »roquedal con matorral« in nizki gozdovi queuñe in chachacoma.
- **Slamnati šopi ichuja** v rahlih zaplatah, 2,5–17,5 m za ograjo. Vir: raziskava spodaj (puna z ichujem).
- **Domneve**: natančne lege, velikosti klad, višine grmov in dreves ter odtenki. Viri opisujejo planoto, ne posameznih mest ob cesti; prebrani so bili samo izvlečki dokumentov.
- **Namenoma ne**: sneg (na tej višini redek), lame in alpake, rdečkasta tla (za noben del ni vira ob cesti).

## Materiali od blizu (28. 12. 2026, `proge/cusco-videz5-2712`)

Peti krog; lege, trasa, višine in širine so nespremenjene. Koda: `listTex`, `klada`, `kepa` in `karta` v `js/world-cusco.js`. Vse je ena risana slika (1024 × 512 px, en material), zato ni nobenega klica risanja več.

- **Apnenec**: klade imajo sliko kamna v merilu 3,5 × 4 m: vodoravne plasti, razpoke, drobne jamice od raztapljanja in lišaj; zaobljena osvetlitev robov in temnejše vznožje namesto ravnih enobarvnih ploskev. Kamen je svetlejši kot v 4. krogu. Vir: INGEMMET (kot zgoraj): sivi plastoviti apnenci s kraškimi oblikami.
- **Lubje evkalipta**: gladko in svetlo, z dolgimi luščečimi se trakovi, razbrazdano pri tleh; prej na 12–20 m visokem deblu ni bilo vidno.
- **Listje**: ozki srpasti listi evkalipta z žilo; grmi, queuñe in žive meje imajo svoje drobne ovalne liste (prej iste kot evkalipt).
- **Trava in ichu**: bilke so ožje, s konico in temnejšim dnom; ichu ima svoje šope s svetlimi klasi.
- **Domneve**: odtenek kamna, delež lišaja, razmik plasti in razpok ter velikost listov; viri jih za mesta ob cesti ne navajajo.

## Deset najšibkejših mest (29. 12. 2026, `proge/cusco-krog7-2912`)

Sedmi krog; lege, trasa, višine, širine in vožnja so nespremenjene. Koda: `js/world-cusco.js`, `js/world-cusco-obcestje.js`, `js/world-cusco-realizem.js`. Podatki: samo OSM (© sodelavci OpenStreetMap, ODbL 1.0), nobenega novega vira.

1. **Skale v senci (1600–2395 m)**: spodnje ploskve klad so bile skoraj črne; barva sence je svetlejša in stranske ploskve ujamejo nekaj neba.
2. **Lise na strmih brežinah (300, 1100, 2200, 2380 m)**: raztegnjene krpe zemlje na strmini zbledijo ali jih ni.
3. **Jarki od vode v brežinah**: ton po tleh ob njih, širijo se od vrha, na obeh koncih se izgubijo.
4. **Temelji najdišča (1300 m)**: namesto gladkih pasov posamezni prilegajoči se kamni različnih dolžin, do 140 m od ceste.
5. **Igrišča za odbojko (2800 m)**: znotraj črt shojena zemlja z neenakim robom; črte niso več utopljene v tla.
6. **Betonska pešpot (800 m)**: ovinki so zaobljeni, križišče nima več konice, konec pri parkirišču je mehak.
7. **Zemeljske poti (2100 m)**: rob vijuga, proti prostemu koncu se pot zoži in izgubi.
8. **Žive meje**: višina in širina nihata, konca sta nižja in zaobljena, nekaj višjih poganjkov in vrzeli.
9. **Hiše (1700, 3200 m)**: okna tudi na čelih, kamnit podzidek in senca pod napuščem; hiše dlje od ceste (do 140 m) imajo zdaj okna in vrata, prej gole stene.
10. **Debla evkaliptov**: lubje je bolj sivo in manj rumeno.

- **Domneve**: podlaga igrišč (OSM je ne navaja), velikost kamnov v temeljih, okna na čelih, podzidek, odtenki in nihanje žive meje.
- **Že popravljeno v osnovi**: raztrgan rob ustja pri 1475–1500 m levo na slikah ni več viden.

## Videz bližje resničnemu kraju (naloga P18, 1. krog; 1. 1. 2027, `proge/cusco-P18-0101`)

Samo videz; potek, višine, širina ceste in vožnja so nespremenjeni. Uporabnik ga še ni potrdil. Koda: `js/world-cusco.js`, `js/world-cusco-obcestje.js`, `js/world-cusco-realizem.js`. Slike prej in potem: veja `slike/cusco-P18-0101`. Viri: fotografije z odprto licenco z Wikimedia Commons (`docs/zasluge/cusco.md`), lege iz OSM kot prej.

- **Evkalipti**: krošnja iz desetih prekrivajočih se gruč, viseči ozki listi, tanjše deblo s široko nogo, vsako drevo svoje oblike. Odtenek je olivno siv: razmerje rdeče in zelene 0,92–1,00 (prej 0,77–0,91, na fotografiji 0,99).
- **Tla od blizu**: popasena trava s slamo, šopi ichuja s temnim vznožjem, lise svetle prsti in drobci apnenca namesto enakega grušča; povprečna barva ostane po Sentinel-2. Razpon odtenkov je manjši, brez modrikastih lis.
- **Strmi bregovi**: rdečkasto rjava zemlja z jeziki ruše, prej enobarvna temna ploskev.
- **Apnenec**: izdanki so plastoviti sivobež bloki, ki se spodaj zlijejo s travo; posamezni balvani so na istih mestih iz istega kamna, prej beli in oglati.
- **Grmi in ichu**: raztrgani okrogli šopi namesto skoraj črnih krp; ichu raste v rozetah, visok 0,5–1 m, v gostejših sestojih.
- **Žive meje (870–1480 m)**: vrsta zraščenih grmov, vsak svoje višine, širine in tona, z listi do trave; prej gladka cev z listi.
- **Podporna zidova pred ciljem**: neenake vrste klesanega apnenca s temnimi fugami in krovnimi kamni, konca se iztečeta v tla, za njima je zemlja, ki se izteče v 12 m. Višina 2 m in potek po OSM.
- **Inkovski zidovi**: tretji zid je bil v modelu obrnjen s hrbtom proti cesti; zdaj ga riše proga sama, iz modela je vzet. Za vsemi tremi je nasuta zemlja, kamen ima sledi dežja, lišaj in obrabo.
- **Poti in priključki**: brez prečnih prog, mehki in neravni robovi, pokrit asfaltni rogelj pri 1490 m, širše ustje ozke poti pri 540 m.
- **Igrišča za odbojko (2618 m)**: obrabljene črte in shojena zemlja. **Rob pri 2400 m**: stopnica je pod travo.
- **Domneve**: višina evkaliptov (12–20 m), mere in obraba črt na igriščih, natančne lege klad, grmov in šopov. Fotografije kažejo okolico Cusca, ne posameznih mest ob cesti.
- **Meritev**: NIZKA 117 klicev risanja (največ 131), 401 tisoč oglišč (največ 493 tisoč), JS 2,6 ms; VISOKA 130 klicev (največ 145), 425 tisoč oglišč (največ 547 tisoč). Brez napak strani.
- **Slike**: 12 mest suho, 420 in 1300 m v dežju in na NIZKI, 420 m ponoči; pregledane, brez vidnih napak.
- **Testi** (`PROGE=cusco`): zeleni stamp, viri, zasluge, cusco, razdelitev, spoji-main, fleet, gfx, ograje. Deli gfx2–6 in world2–4 za eno samo progo ne preverjajo ničesar (vse je v prvem delu). `world` je rdeč samo pri primerjavi z golden posnetkom sveta (589 → 599 mrež, 1,24 → 1,53 milijona oglišč celega sveta); ovire in tla ob cesti so enaki referenci.
- **Manjka**: testi testne-proge, golden, lestvica, races, serpentine, vrste, smoke in memory še tečejo; osvežitev golden (`tests/golden/proge/cusco.json`), preizkus na pravem telefonu, potrditev videza.

## Raziskava za dodelavo (`dodelava/cusco`, 28. 11. 2026)

Dodelava na raven Pikes Peaka (O-28-6, O-28-7, O-28-17; merila `docs/dodelava-prog.md`). Viri: OpenStreetMap (API `map` za okvir 13,5130–13,5035° J, 71,9875–71,9790° Z, prenos 28. 11. 2026; © OpenStreetMap contributors, ODbL 1.0), Copernicus GLO-30 in ESA WorldCover 2021 (že v uvozu proge). Spletni opisi (Wikipedija, UNESCO) v tej seji niso bili dosegljivi: dejstva od tam so označena »za preverbo« in v igri niso uporabljena kot številke.

**Kraj, podnebje, višina.** Cesta se iz zgornjega roba Cusca (3.531 m) vzpne na pobočje nad mestom (3.592 m); najnižja točka terena v okviru proge je 3.413 m (dno mesta proti jugovzhodu, GLO-30). Zgodovinsko središče Cusca je na seznamu svetovne dediščine (za preverbo: UNESCO 1983, št. 273). Podnebje visokogorsko subtropsko (za preverbo: Köppen Cwb): suha doba približno od maja do oktobra z jasnim nebom in mrzlimi nočmi, deževna od decembra do marca s popoldanskimi nevihtami; sneg na tej višini redek, toča pogosta.

**Rastje, kamen, tla** (WorldCover 2021, celice 16 m): v okviru proge 78 % travišče in grmovje, 20 % drevesa, 1 % grmišča, 0,2 % pozidano; v pasu 20–40 m od ceste 90 % trava in 10 % drevje. OSM ob cesti: gozd (listavci) pri 426 m in 696 m dirke, gozdiček pri 200 m. Drevje so nasadi evkaliptov (za preverbo: uvedeni v 19. stoletju); trava je puna z ichujem (šopasta trava, že na progi iz #1152). Zidovi Sacsayhuamána: veliki poligonalni bloki brez malte (za preverbo: večinoma apnenec, finejši deli andezit); OSM pri 83 m od ceste beleži golo skalo (`natural=bare_rock`).

**Gradnja ob cesti** (OSM): cesta terciarna, asfalt, 4 pasovi, omejitev 45 km/h; ob 411 m vsek v pobočje na desni (`cutting=right`). Pri vhodu v arheološki park: prodaja vstopnic (561 m, 5 m od ceste), parkirni pas ob cesti (616 m), zapornica in čuvajnica (631 m, 8 m), stranišče (19 m); druga čuvajnica pri 356 m (36 m), zaklenjena vrata pri 706 m (9 m). Za ciljem žive meje, ograja, pregledna tabla s topografsko karto (1016 m), stanovanjske hiše (`landuse=residential`, 17 m pri 1071 m). Stavbe: hiše iz zidakov in ometa z opečnatimi strehami (za preverbo, splošni opis kraja).

**Zanimivosti do 60 m** (razdalja od starta · od ceste, OSM):

| m dirke | Kaj | Od ceste | OSM |
|---|---|---|---|
| 200 | evkaliptov gozdiček | 19 m | `natural=wood` 640965436 |
| 270–275 | Murallas de Sacsayhuamán, prvi in drugi zid | 30 m, 51 m | 431479257, 431479258 |
| 356 | čuvajnica parka | 36 m | 709383929 |
| 411 | vsek v pobočje | 1 m | 1184931693 |
| 426 | evkaliptov gozd | 4 m | 83127651 |
| 471 | meja arheološkega parka Sacsayhuamán | 1 m | 83130621 |
| 540 | serpentina 1 (3.572 m) | — | uvoz |
| 561 | vhod v park, vstopnice | 5 m | vozlišče 4523568190 |
| 616 | parkirni pas ob cesti | 2 m | 709383928 |
| 631 | zapornica, čuvajnica | 5–8 m | 6668272936, 648585583 |
| 674 | serpentina 2 (3.577 m) | — | uvoz |
| 696–706 | evkaliptov gozd, zaklenjena vrata | 0–9 m | 83127653, 1120930471 |
| 706 | tretji zid Sacsayhuamána | 67 m | 689230841 |
| 896 | ruševine obzidja | 38 m | 480271264 |
| cilj + 24–134 | žive meje, pregledna tabla, ruševine (26 m), hiše | 6–48 m | 1039912186, 13673060468, 480271265 |

Dlje od 60 m (samo v opisu, ne kot zanimivost): stolp Muyuqmarka (113 m), razgledišče nad mestom (69 m), ravnica med zidovi (70 m). **Ne uporabljamo**: ime ceste (po osebi), planetarij, kamp in šolo (ustanove in podjetja).

**Dolina pod mestom** (vrzel iz `docs/dodelava-prog.md`): z obeh serpentin in z razgleda pri 78,8 / −99,2 se vidi Cusco v kotlini proti jugovzhodu (GLO-30: 120–180 m niže). Strehe mesta niso v uvozu (samo 23 stavb ob cesti); za dodelavo jih je treba dobiti iz OSM `building=*` v pasu 300–1.200 m od ceste.

**Živali**: na travnikih Sacsayhuamána se pasejo lame in alpake (za preverbo, splošni opis kraja; OSM jih ne beleži).

**Ne spreminjamo** (odprti PR drugih): stranske ceste, `sideClosed`, `sideRoads` (#1016); šopi trave, kamenje in zaplate zemlje 6–42 m za ograjo (moj #1152).
