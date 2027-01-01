# Kanaba, Uganda (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `kanaba` (`js/tracks/kanaba.js`)

Cesta Kabale–Kisoro čez prelaz Kanaba v gorovju Kigezi na jugozahodu Ugande, v pravem merilu. Proga se začne na grebenu zahodno od Kabaleja (2.313 m, 1,2573° J, 29,8005° V), se spusti v kotanjo, spet vzpne na prelaz Kanaba (2.343 m), kjer se odpre pogled proti vulkanom Virunga, in se po ovinkih zahodnega pobočja spusti do 2.174 m (1,2480° J, 29,7797° V): 4,99 km, večinoma navzdol (kot Chapman's Peak). V Ugandi se vozi **po levi** (`leftHand`: promet in tekmeci vozijo po levem pasu). Kartica proge je ena, na njej stikalo **Dirka / Kronometer / Promet / Policija** (kot na Limalimu):

- **Dirka**: 21 tekmecev (v meniju *Opponents* do največ 85: za ciljem je ~190 m ceste, `maxRivals`), start na grebenu, en spust do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, kontrolne točke z vmesnimi časi in višino, duh in medalje (zlata 2:35, srebrna 2:43, bronasta 2:55, v dežju 3:07 / 3:16 / 3:31; zlato je čas relijskega avta na avtopilotu).
- **Rekordi** se od 23. 12. 2026 štejejo na novo (`recId: 'kanaba2'`), ker je cesta dobila višine po javnem modelu. Medalje držijo: avtopilot 153,7 s na suhem, 184,9 s v dežju, 179,5 s pozimi, 218,1 s v snegu.
- **Promet**: dvoboj z enim tekmecem po odprti cesti, na kateri so kombiji in avtobusi, tovornjaki, avtomobili in veliko motorjev (oboje smeri), ob cesti kolesarji.
- **Policija**: beg pred policijo (generične patrulje z napisom POLICE, brez imena ali znaka katere koli službe); v rezultatih »Do Kisora v …«.
- **Imena pod uro**: Kotanja, Prelaz Kanaba · 2.343 m, Razgledišče na Virunge in Serpentina 1 (najostrejši ovinek, ~174°, ~640 m pred ciljem); komentator ima svoje stavke ob startu, prelazu, serpentini in cilju. V angleščini *The Dip*, *Kanaba Gap*, *Virunga Viewpoint* (`js/lang.js`).
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (`highway=primary`, zglajena). Cesta je v igri široka 9 m (prava ~7 m). Višine so iz Copernicus DEM GLO-30, očiščene (drseča mediana, glajenje); ker gre cesta gor in dol, je profil samo obrezan, ne prisiljen navzgor (`"gor": false` v `tools/proga/proge.json`, novo stikalo v `tools/proga/proga.py`).
- **Izletna cona** (pravilo iz `CLAUDE.md`, izmera 2. 12. 2026; merilo v `docs/proge-po-drzavah.md`, »Izletna cona«): pregrade do 3 m od roba asfalta ni nikjer, **0 %** dolžine dirke (5,0 km), na obeh straneh tudi 0 %; pravilo je izpolnjeno. V igri (meja, ob kateri se avto ustavi, `T.bl`/`T.br` manj polovica širine asfalta, na vsakih 5 m) je pas ob asfaltu najmanj 3,4 m, povprečno 7,7 m levo in 8,1 m desno, največ 11,5 m. Na 57 % dolžine je na ožji strani 3,4–4 m (jeklena ograja, kjer teren pada), na 43 % je na obeh straneh širši od 4 m. Po odsekih po 500 m je povprečje 5,5–10,3 m; najožji sta levo 1–1,5 km in 2,5–3 km (povprečno 5,5 m). Kioski v vasi Kanaba stojijo za ograjo. Po OpenStreetMap (© sodelavci OpenStreetMap, ODbL 1.0; cesta Kisoro–Kabale, `highway=primary`, sredinska črta igre je na 98 % dolžine do 5 m od nje; polovica prave ceste 3,5 m): ob dirki je 26 stavb do 60 m od ceste, nobena ni do 3 m od roba prave ceste. Najbližja je hiša v vasi Kanaba (~3,8 m pri ~2,44 km), naslednji dve ~5,8 m in ~6 m (2,40 in 2,47 km). Ograj, zidov, pečin in pregrad OpenStreetMap ob progi nima (`barrier`, `natural=cliff`, `man_made` ob cesti: nič). Višine terena: Copernicus DEM GLO-30.

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.kanaba`):

- **Visokogorje poleti**: zelena polja in pašniki na rdeči prsti, gozdni pasovi in grmičevje (raba tal iz ESA WorldCover, Sentinel-2 in karte višin krošenj), rdeče-rjava preperela kamnina v useku. Barve tal iz satelitskega posnetka Sentinel-2 (30. 7. 2025). Snega ni.
- **Drevesa** (`js/world-kanaba.js`): v gozdnem rezervatu Echuya (meja iz OpenStreetMap; prvi del proge do ~2,6 km) gorski gozd z drevesi širokih krošenj (Hagenia, Rapanea) in gostimi šopi gorskega bambusa (*Arundinaria alpina*, približno tretjina gozda); zunaj rezervata, na kmetijah zahodnega pobočja, nasadi evkaliptusov (štirje od petih) in črne akacije ter nekaj samotnih dreves med polji. Smrek ni; dreves ni več kot prej (nasadi so za desetino redkejši, ker je nekaj grmov med polji zdaj samotnih dreves).
- **Hiše**: obrisi iz OpenStreetMap ob cesti, generične, s pločevinastimi strehami (sive in rjave); brez imen in napisov.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m).
- **Cesta**: rumena prekinjena sredinska črta (v ostrih ovinkih neprekinjena), bele robne črte (po priročniku ministrstva *Traffic Signs Manual*, zv. 1, julij 2004: ločilne črte M01–M03 rumene, robna črta M21 bela; odločitev #1627), jeklene varnostne ograje, kjer teren pada; obrabljen asfalt z rdečim prahom ob robu (`world-cesta.js`, vrstica `kanaba`).
- **Padec čez rob**: ga ni (samo na Killarju); vidna ograja avto zadrži, nevidne ni več.
- **Brez nevidne ograje** (31. 12. 2026, K1724, odločitev uporabnika): ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, enako kot Isuna in Killar). Avto še vedno ustavi, kar je narisano: jeklene ograje, brežine vkopov, hiše, kioski in ograja razgledišča (`rock`, zapiše ga `tools/kanaba-ovire.mjs`). Prosto je 1,3 km levo in 2,3 km desno od 5,0 km dirke.
  - **Vira**: OSM (API, branje 31. 12. 2026, 1351 poti ob progi) nima nobene oznake `barrier`, `embankment` ali `cutting`, torej ne pove, kje resnična ograja stoji; narisane jeklene ograje ostanejo po prejšnjih odločitvah. Teren 10 m za robom je, kjer ograje ni, od −1,7 do +2,8 m glede na cesto (mediana −0,3 m), zato globokega padca ni.
  - **Med krakoma serpentine** (K1782): avto, ki je s spodnjega kraka (d 4360–4592) hitro zapeljal levo v breg, je zapeljal skozi narisani podporni zid in prišel od spodaj za ograjo zgornjega kraka (d ~4150–4320), ker je bila njegova najbližja cesta še spodnja. Meja `rock` zdaj na spodnjem kraku upošteva tudi ta zid z ograjo; nove nevidne pregrade ni.
  - **Desno pri 2380 m** (K1782): konec ograje se je na notranji strani ovinka prepognil za 3,5 m nazaj (ista kljuka kot pri 4330 m); ograja se zdaj konča pri d ≈ 2377 m (`railLess`).
  - **Ni trdno**: stebrički v ustju 4700 D (samo `?dan=0`) in oprema dneva dirke. Fizika vožnje je enaka.
- **Živali**: nekaj tropov drobnice s pastirjem ob cesti; v gozdu modre opice, gvereze in babuni (gl. »Narejeno 9. 12.«).
- **Ob cesti brez dreves** (N1, 1. 1. 2027, odločitev uporabnika, kartica 48): do 15 m od asfalta, kamor avto lahko zapelje, ne stoji nobeno drevo; za zidom, ograjo ali brežino, ki avto ustavi, drevesa ostanejo, grmi, trava in skale tudi. Bambus ob cesti je prestavljen za ta pas. Rob gozda od 15 do 20 m je gost; dlje kot 35 m za pregrado ostane 45 % dreves, vsako 1,4-krat širše (`ZALET` in `THIN_FAR` v `js/world.js`, test `tests/izletna-gozd.test.js`).
- **Dirka**: start z lučmi, kontrolne točke, cilj z rjavo tablo KANABA, transparent KIGEZI / KANABA GAP · 2343 M (samo zemljepisna imena), redki gledalci.

## Negotovo

- **Črte na cesti**: pravila Ugande (rumena sredinska, beli robni črti po priročniku 2004, `'Uganda'` v `js/world-cesta.js`; dolžina črtic 3 m / 6 m je mestna vrednost iz izvlečka) niso preverjena s fotografijami z istega mesta (Wikimedia Commons in Mapillary iz okolja seje nista dosegljiva).
- **Drevesa**: vrste so iz besedilnih virov (`README.md`, »Zasluge«), njihovi deleži so ocenjeni; drevesa so generična, razporejena po rabi tal, ne po resničnih legah. Slike pred in po: `docs/slike/kanaba/`.

Podatke proge pripravi `tools/proga/proga.py` (`python3 tools/proga/proga.py kanaba --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.

## Dodelava do ravni Pikes Peaka (veja `dodelava/kanaba`)

Po merilu `docs/dodelava-prog.md` (O-28-6, O-28-9): terase in jezera pod prelazom, vasi ob cesti, obcestje, več zanimivosti s komentatorjem. Viri samo OpenStreetMap in javni višinski modeli.

Narejeno (O-28-16, 28. 11. 2026):
- **Kioski v vasi Kanaba**: 4 lesene stojnice s pločevinasto streho, nadstreškom in pultom z blagom (`js/world-kanaba.js`, `kioskPlan`, `kioskBuild`), na mestih točk OSM 8273273215–8273273219 (trgovinice ob cesti), 3,4 m za ograjo; prostor zanje rezerviran z `exclPush`, zato so se grmi in rastline ob cesti na novo razporedili.
- **Imeni**: `Gozd Echuya` (d 150, rezervat do d ≈ 2615 po OSM) in `Vas Kanaba` (d 2490) s komentatorjem; Razgledišče na Virunge dobi nevtralna stavka (brez trditev o višinah).
- **Jezera**: daljna jezera iz maske farDem s ceste niso vidna (preverjeno z vidnostjo iz vseh točk proge), zato brez dela.
- **Razgledišče**: po OSM (vozlišče 8537010017, `tourism=viewpoint`) stoji v vasi pri d ≈ 2424, 11 m od osi ceste. Ime `Razgledišče na Virunge` je prestavljeno z d 2600 na d 2424, za odbojno ograjo je izravnana peščena ploščad z leseno ograjo in klopjo (brez daljnogleda in table: nista v viru). Vrstni red imen je zdaj prelaz (d 2340, vrh ceste) → razgledišče (d 2424) → `Vas Kanaba` (d 2490, pri OSM tabli kraja, d 2486).
- **Tabla kraja** (`js/world-kanaba-obcestje.js`, 23. 12. 2026): OSM vozlišče 3959532495 (`traffic_sign=city_limit`, `name=Kanaba`; prebrano prek OSM API 23. 12. 2026) leži na osi ceste pri d ≈ 2486 (izmerjeno po osi proge; ocena ≈ 2499 iz pregleda B219 se s to meritvijo ne ujema). Narisana je levo v smeri vožnje za črto znakov: siv drog in bela tabla v temnem okvirju z napisom KANABA na strani, proti kateri se pripelješ (odločitev uporabnika C, 23. 12. 2026, komentar 7977937918 na #2098: samo zemljepisno ime; črke iz mreže 5 × 7 kot tanki kvadri, barve oglišč, brez teksture in brez novega klica risanja). Približka: stran in videz nista v viru.
- **Terase**: njive po ESA WorldCover 2021 (razred 40, celice 20 m do 190 m od ceste; 241 celic, največ pri d 2200–2700 in 4200–5400) so narisane kot terase po plastnicah višinskega modela (travnata brežina in raven pas na 2,4 m višine; pas je globok ~60 % koraka do naslednje plastnice), vsaka parcela v svoji barvi. Pašniki (WorldCover: travinje, npr. d 2900–3600) ostanejo, kot so. Terasirane njive sledijo opisu pokrajine Kigezi (OSM teras nima); **odločitev Mateja 30. 11.: »Terase iz DEM + WorldCover«**.
- **Hiše vasi**: vse stavbe OSM ob cesti so že v podatkih proge (63 do 130 m od ceste, 37 v vasi); skupni graditelj izpusti samo tiste na cestišču, zato dodatnih ni.
Narejeno (5. 12. 2026):
- **Poti in kolovozi** (`js/world-kanaba-obcestje.js`): 7 poti OSM, ki se stikajo s cesto in jih proga še ni imela (prebrano prek OSM API 5. 12. 2026): steze 1249344224 (d ≈ 639), 1249344227 (d ≈ 1432), 1281978712 (d ≈ 3971), 1281978714 (d ≈ 4368), 1281978710 (d ≈ 4757), kolovoz 1284644179 (`unclassified`, `unpaved`, d ≈ 4545) in neasfaltirana cesta 841185883 (`tertiary`, `unpaved`, križišče v vasi pri d ≈ 2382). Narisane kot trakovi rdeče zemlje (laterit) do ~60 m od ceste, konec se zoži v 6 m; kjer stoji ograja, se trak začne za njo. Samo videz (celice v kosih pokrajine, brez novih klicev risanja, ~5,7 tisoč oglišč); `def.sideRoads`, fizika in vožnja nespremenjeni. Drevesa, grmi in kamni so umaknjeni s poti (samo za črto znakov, bar + 1,6 m). Ceste 1249344225 in 1280824562 sta že `def.sideRoads`.
- **Približki**: širine niso na zemljevidu: steza 1,5 m, kolovoz 3,5 m, cesta 5 m.
- **Odprto**: #1137 in #1018 sta zaprta brez združitve; kamni in jarki ob cesti zunaj vasi ostanejo, kot jih nariše skupni graditelj.

Narejeno (7. 12. 2026):
- **Mokrišče ob startu** (`js/world-kanaba-obcestje.js`, `layMarsh`): OSM pot 1284644176 (`natural=wetland`, `wetland=marsh`, močvirje v gozdu Echuya, ~5,8 km²) je levo od ceste 37–60 m od osi na prvih ~240 m dirke. Narisano kot olivno-slamnate zaplate šaša na tleh, posamezne temne lužice in šopi trave (celice 3 m do 110 m od ceste, 4 m za ograjo); drevesa se v njem redčijo. Videz izhaja iz pomena oznake, ne iz fotografije. Brez novih klicev risanja (~27 tisoč oglišč). Druga jezera s ceste niso vidna (gl. zgoraj), zato je to edina vodna površina ob progi.
- Slike: `docs/slike/kanaba/mokrisce-od-zgoraj-pred-po.webp`, `mokrisce-170m-pred-po.webp`.

Pregled (8. 12. 2026, OSM API, okvir 1,262–1,243° J, 29,775–29,805° V):
- Ob progi (do 120 m) OSM nima jarkov (`waterway=ditch`/`drain`), ležečih policajev, postajališč, prehodov ali ograj: trgovinice in razgledišče so že v igri; kamp v vasi (vozlišče 8273273223, d ≈ 2374) je samo točka brez obrisa in videza, zato ga ni. Drugo mokrišče (w1282364844) ter zajetja vode in cerkev v kraju Kagano so 300–700 m od proge, s ceste niso vidni. Kamni in jarki zunaj vasi zato ostanejo, kot jih nariše skupni graditelj.

Narejeno (9. 12. 2026, partyslo):
- **Živali v gozdu** (`zivali` v `js/tracks/kanaba.js`, skupni `World.life` v `js/world-zivali.js`): na jasah v gozdu ob cesti modre opice (sive, temen obraz), gvereze (črne z belim plaščem in belim repom) in mala skupina babunov, kot jih naštevajo popis biotske raznovrstnosti Echuye 2015 in poročila o rezervatu (velikih sesalcev je malo, zato ni antilop). Predmeti na jasah: ležeči panji iz debla ali bambusa pod slamnato streho (čebelarjenje okoli Echuye), kup drv in štori (nabiranje drv in sekanje drogov). Samo v gozdu, ne na poljih (`open` ni nastavljen); na pašnikih ostanejo tropi drobnice s pastirjem.
- Vrste so iz besedilnih virov (`README.md`, »Zasluge«); modela gvereze in panja sta nova in generična.
- **Zvok** (`js/sfx-okolje.js`, `PLACE` in `VAS`): zvoki okolja so prej računali z zmerno širino (45°, 253 m), zdaj s pravo lego starta (1,2573° J, 2.313 m): nad ~2.200 m ni škržatov, črički so tišji, veter se okrepi na odprtem prelazu in terasah (od ~2,36 km). Vas Kanaba (d 2370–2485, kioski in 37 hiš) in trije zaselki (2,74, 3,99, 4,67 km) iz stavb proge; do 600 m od ceste OSM nima cerkve (prebrano 9. 12. 2026, OSM API), zato zvonov ni (najbližja, 279 m za ciljem, je zunaj proge). Pasovi: `node tools/zvoki-pasovi.mjs kanaba`.

Narejeno (9. 12. 2026, partyslo, popoldne):
- **Prelet proge** (`fly` v `js/tracks/kanaba.js`, skupni `Render.pkFly` kot na Pikes Peaku in Katu-Jaryku): pred svežim kronometrom kamera preleti cesto od starta do cilja in se ustavi pri Kotanji (d 880), prelazu Kanaba (d 2340, vrh ceste) in vasi Kanaba (d 2490); napisi z višino iz `alt` in profila. Razgledišče (d 2424) je med prelazom in vasjo preblizu obema za svoj napis. Samo kamera pred lučmi; dirke, fizike in sveta ne spremeni. (Od 29. 12. 2026 se ne predvaja: dirka se začne takoj, podatki `fly` ostanejo v datoteki proge.)
- **Vreme**: verjetnost dežja (`rainP`) ostane privzeta (0,35): javni podnebni viri za Kabale in Kisoro iz okolja seje niso bili dosegljivi, zato vrednosti po viru ni.

## Primerjava z OSM in DEM (veja `realizem/kanaba-visine`, O-2-12, 3. 12. 2026)

- **Tloris**: črta igre se z OSM (Overture, `tools/kanaba/kanaba.json`) ujema po vsej dolžini; popravkov ni.
- **Višine**: do d ≈ 3600 se igra s Copernicus DEM GLO-30 ujema na ~3 m, nato je previsoko (d 4400: 21 m, cilj 2195 m namesto 2174 m po DEM). Vzrok: `profile()` pri `gor: false` brez `tesno` samo poreže naklon na 12 %, spusta pa ne nadomesti, zato cesta v strmejših odsekih »izgubi« spust.
- **Popravek**: `"do_modela": true` v `tools/proga/proge.json` (kot Kanarski otoki): profil ostane na modelu, naklon omejen na 12 %. Preračunan je samo `KANABA_H` (in `alt`) ob obstoječi črti; pokrajina se ne spremeni.
- Viri: Copernicus DEM GLO-30, OpenStreetMap (ODbL 1.0) prek Overture; oboje že v `README.md`, »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js kanaba`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 7,8 m od roba): izletna cona je.

## Dan dirke (9. 12. 2026)

Cesta je zaprta za en dan dirke (`js/world-kanaba-dan.js`, ovija `PL_LOOK.kanaba.extra` za obcestjem; raziskava in viri: [kanaba-dan-dirke.md](kanaba-dan-dirke.md)).
- **Viri**: javni smernici za varnost relijev (2021, 2026) in ugandska časopisna poročila o relijih in zaporah ceste Kabale–Kisoro (samo opis dejstev, `README.md`, »Zasluge«). Dirke na tej cesti v virih ni.
- **Kaj stoji ob cesti**: zapora pred startom in za ciljem (kovinski kozli, rdeče-beli sodi), bel policijski pikap z modrim pasom, bel rešilec z rdečim pasom brez znakov (start, Vas Kanaba, cilj), redarji v oranžnih in rumenih jopičih z gasilnim aparatom, rdeče-beli trak na evkaliptovih kolih, enobarvni šotori brez napisov; v C še minibusi ekip, boda-bode pri vasi in nekaj majhnih skupin gledalcev.
- **Odločitev** (kartica `dd-kanaba`, `docs/vprasanja.md`): **C** (9. 12. 2026); `?dan=A|B|C` za ogled, `?dan=0` izklopi. Vse statično v kosih pokrajine, brez novih klicev risanja (216 klicev, 608 tisoč oglišč; meja 271 in 789 tisoč). Slike: `docs/slike/kanaba-dan-dirke/`.
- **Prevodi**: dan dirke nima napisov ne imen, zato v `js/lang.js` ni novih nizov.
- **Negotovo**: slike vozil in opreme z istega kraja niso bile dosegljive (Wikimedia Commons zavrnjen v okolju seje); barve policije in rešilca so po besedilnih opisih.
- **Odprto** (A/B/C v kartici `dd-kanaba`): barva traku, barva rešilca; privzeto ostane, kot je.

## Popravki po OSM (21. 12. 2026, jure.kopac26)

- **Poti so narisane enkrat**: 9 od 10 poti OSM v `js/world-realizem15-kanaba.js` je bilo narisanih dvakrat (še v `js/world-kanaba-obcestje.js` ali v podatkih proge, 92–100 % dolžine v pasu 60 m od ceste). Ostane samo w1281978708 (d ≈ 5130, za ciljem), ki je drugje ni. V sliki se razlika skoraj ne vidi (do 0,21 % točk pri d 3950, drugi rob steze). Preizkus: `tests/kanaba.test.js`, 9. del.
- **Krajevna tabla KANABA**: tabla z dne 21. 12. (desno, po znaku G22.1) je nadomeščena s tablo po odločitvi C z dne 23. 12. (levo, d ≈ 2486; opis zgoraj, »Tabla kraja«). V igri je ena sama tabla.
- **Pregled**: ceste, poti in 52 stavb OSM do 60 m od ceste so že v igri. Širina ceste ostane 9 m (ocena prave ~7 m; izbira uporabnika 21. 12. 2026), ker se fizika vožnje ne spreminja; peščenih con in robnikov popravek ne premika. Teren tokrat ni bil primerjan z višinskim modelom.

## Dodelava realizma, B276 (23. 12. 2026)

Veja `dodelava/kanaba-odgovori` nad #2056, po popisu na #1627 (komentar 7974388271). Pregledano samo s kamero za avtom, na 200 m in na sumljivih mestih. Slika: `docs/slike/kanaba/dodelava-2312-pred-po.webp`. L/D = levo/desno v smeri vožnje. Popravki so samo za Kanabo (`sideBank`, `bkEnd`, `bkJoin`, `cragK`, `fade`); os, širina ceste, fizika in nevidna meja vožnje so nespremenjene.

- **Popis #3, breg pod stransko cesto w1280824562 (4540–4690 D)**: namesto temne navpične stene pobočje, ki se spusti na 34 m širšem pasu.
- **#8, konci opornih zidov (4380–4440 L, 4540 L)**: zid se na zadnjih 14 m spusti v brežino.
- **#9, hiše na golih podstavkih (2400 D, 4650–4690 D)**: hiša na strmini stoji na izravnani parceli s travnato brežino 1 : 1,5 (približek, prave višine podstavkov ni v virih).
- **#12, #13, zaplate tal po vsej progi**: ostrorobi mnogokotniki so zdaj mehke lise; na strminah in v ustjih stranskih cest jih ni.
- **#17 in terase**: kratke in ostro prelomljene terase so izpuščene, konci gredo v tla, barve njiv so bolj umirjene.
- **Skale na strmini**: manjše in vraščene v pobočje, da nobena ne visi nad cesto (4600 L).
- **#14 (3400 L)**: rob megle je obris bližnjega grebena, ne dokazana napaka; nespremenjeno.

Popis in ocene po drugem krogu (obcestje do 60 m; cesta je povsod enaka: asfalt, rumena črta na sredini, rdeče bankine):

| d (m) | Levo | Desno | Ocena |
|---|---|---|---|
| 0–200 | mokrišče, drevesa, gledalci | jasa, šotora, gozd | 4 |
| 200–600 | ograja, gozd, grmovje | gozd na bregu | 4 |
| 600–1000 | grmovje, skale, drevesa | grmovje, gozd, ograja | 4 |
| 1000–1600 | gozd, grmovje | ograja, gozd pod cesto | 4 |
| 1600–2200 | gozd, bambus | bambus, jasa, gledalci, gozd | 4 |
| 2200–2400 | stranska cesta (2384), kioski | hiše na parcelah | **3**: ograja prečka ustje pri 2384 L (ograje ureja #2119) |
| 2400–2600 | kioski, tabla KANABA, razgledišče | hiše, kolovoz | 4 |
| 2600–3000 | travnato pobočje, njive v daljavi | travnat breg, grmovje | 4 |
| 3000–3600 | ograja, odprt spust | travnat breg | 4 (strmina vkopa: #2102) |
| 3600–4200 | ograja, grmovje, spodnji krak ceste | travnat breg, skale | 4 (strmina vkopa: #2102) |
| 4200–4440 | zgornji krak ceste, brežina, zid | ograja, spust | 4 |
| 4440–4600 | visok zid zavoja | ograja, spust | 4 (klini pri 4500–4540 L odpravljeni, B314); znova po novih višinah (#2058) |
| 4600–4800 | travnat breg | hiši, stranska cesta (4700), pobočje | 4 (pobočje pri 4600 D je še temno in strmo) |
| 4800–5030 | breg, parkirišče ob cilju | ograja, terase, hiše | 4 |

- **Stranski učinek**: ograja čez ustje pri 4700 D je izginila sama, ker tla tam niso več strma; nevidna meja vožnje je ostala (~15 m od osi). Od B314 je tam vidna: glej spodaj.
- **B314, klini ob zidu (4500–4540 L)**: vrzel ~8 m med zidovoma gornjega kraka je zaprta, teren med razmaknjenimi prerezi na zunanji strani zavoja pa izravnan (`bkJoin`, samo Kanaba). Slika: `docs/slike/kanaba/b314-pred-po.webp`.
- **B314, ustje stranske ceste (4700 D)**: tik za mejo vožnje je napet varnostni trak v dveh vrstah, na kolih ob makadamu. Trk in meja sta nespremenjena. Vir (ugandska pravila relijev 2025, `kanaba-dan-dirke.md`) navaja trak čez križišča kot splošno pravilo, ne za ta kraj; bran je bil samo povzetek iskalnika, ne PDF. Trak je del dneva dirke: z `?dan=0` ga ni.
- **Zmogljivost** (`perf.test.mjs`, NIZKA): povprečno 214 klicev risanja in 576 tisoč oglišč, največ 277 in 718 tisoč.
- **Neznano, vprašanja** (OSM in višinski modeli tega nimajo): videz črt, ograj in bankin; fasade in višina podstavkov hiš; ali je pri 4380–4600 L zid ali zemeljska brežina; ali v ustju pri 4700 D v resnici stoji kaj stalnega (ograja, zapora, količki): dokaza ni, zato brez dneva dirke meja tam ni označena.

## Druga faza realizma, B381 (23. 12. 2026)

Veja `dodelava/kanaba-faza-2` nad `dodelava/kanaba-odgovori`. Vsa proga s kamero za avtom na vsakih 100 m, primerjana z OSM (OSM API) in Copernicus GLO-30. L/D = levo/desno v smeri vožnje.

- **Primerjava z OSM**: os ceste odstopa po sredini 0,6 m (248 točk); vse stavbe OSM do 120 m od osi in vse poti, ki se stikajo s cesto, so v igri. Nova napaka v legi ni dokazana.
- **Popravljeno, ustji stranskih cest (2384 L, 4700 D)**: čez makadam je tekla svetla črta. To je bila špranja med zaobljenim vogalom in trakom odcepa, skozi katero se je videla bankina; vogal zdaj sega 0,6 m pod trak (`mouthLap`, samo Kanaba).
- **Popravljeno, vrzel ~3 m (4681 D)**: varnostni trak se začne pri koncu ograje. Meja vožnje in trki so nespremenjeni.
- Slika: `docs/slike/kanaba/faza-2-pred-po.webp`.
- **Višine, samo zapis (pobočja ureja #2102)**: do 30 m od osi so tla v igri večinoma 2–15 m drugačna od GLO-30 (največ ~21 m), pri 4300–4800 m pa tudi dlje, 60–120 m od osi, do ~34 m. GLO-30 ima celico 30 m in meri tudi krošnje, zato vkopov in nasipov ob sami cesti ne dokaže.

Vprašanja (`docs/slike/kanaba/faza-2-vprasanja.webp`), nič od tega ni spremenjeno:

- **A, 2400 D**: ograja se ob hiši prekine in kolovoz se konča tik za mejo vožnje, brez stika s cesto. Ali je dovoz v resnici speljan do asfalta? (ograje: #2119) **Odgovor 23. 12. (kartica 317): podaljšan do asfalta, glej »Tretja faza«.**
- **B, 4300 L**: ograja med krakoma serpentine se konča na planoti, preden doseže zavoj. Kje se konča v resnici, v virih ni.
- **C, 4400 L**: med zgornjim in spodnjim krakom je del brežina in del zid; kaj stoji v resnici, v virih ni (#2102).
- **D, 4600 D**: pobočje pod cesto je temno in strmo (#2102).
- **Pot OSM w1249344226** (`unclassified`, neasfaltirana, 83 m levo od d ≈ 2132) se ceste ne dotika in je ni v igri. Ali naj se nariše?
- **Stalna ograja ob ustju 4700 D** ostaja odprto vprašanje. **Odgovor 23. 12. (kartica 316): vrsta stebričkov, ko ni dneva dirke, glej »Tretja faza«.**

### Popravek, brežine ob hišah (B484, 23. 12. 2026)

- **2400 D**: brežina parcele je segala čez cestno stojnico (d 2398, 19 m desno). Brežina se zdaj ustavi pred stojnicami, razglediščem in sosednjimi hišami; ista napaka je bila pri več hišah med 2380 in 2480 m.
- Brežine imajo teksturo tal (prej enobarvna ploskev).
- Ostane: pri osmih hišah brežina na posameznih robnih točkah še sega čez sosednji tloris (največ 6 od 90 preverjenih točk, 2478 D). Fizika, os in širina ceste so nespremenjene.

## Tretja faza, K26 (23. 12. 2026)

Veja `dodelava/kanaba-faza-3` nad `zbirna/faza-2b-2312`, brez PR. Izvedena sta odgovora uporabnika na kartici 316 in 317 (stran Odločitve, 23. 12.), nič drugega.

- **316, ustje 4700 D, ko ni dneva dirke** (`?dan=0`): mejo vožnje pokaže vrsta 19 stebričkov čez vrzel v ograji (d 4682–4704, dolžina črte 27,8 m, razmik ~1,5 m), 0,3 m za črto ograje, enak videz kot pri priključkih drugih prog (`js/world-cesta.js`): temna noga, oranžno telo z belima pasovoma, višina ~1 m. Samo izris v kosih pokrajine, se ne podrejo. Na dan dirke (možnosti A, B, C) stebričkov ni; pri B in C ostane trak. Razmik, višina in videz so **ocena** po vzorcu igre; kaj tam stoji v resnici, v virih ni. Odločitev seje: stebrički samo pri 4700 D, ker ustje 2384 L zapira ograja.
- **317, kolovoz v vasi (2385 D, OSM w841185883)**: trak kolovoza zdaj sega čez bankino do asfalta (prej se je končal ~2 m za črto ograje); +34 m traku, +2070 oglišč. Samo videz: voziti se po njem ne da, `def.sideRoads` je nespremenjen. Širina 5 m je **ocena** (OSM širine nima); stik s cesto je v OSM skupno vozlišče obeh poti.
- **Rob trka in naklon, pred = po** (izmerjeno v igri, `?dan=0`): meja vožnje desno 15,87 m (4680), 15,12 m (4700), 14,86 m (4706), levo 7,90 m; pri 2384 nespremenjena; vrsta ograje po vzorcih enaka. Naklon ceste: −2,40 % (2370), −2,97 % (2380), −3,86 % (2390), −4,48 % (2400), −4,57 % (4680), −3,84 % (4700), −3,08 % (4720).
- **Poraba**: novih klicev risanja ni (oboje v obstoječih kosih); oglišč približno +6 tisoč na vso progo (ocena: kolovoz +2070 izmerjeno, stebrički ~4 tisoč) (zadnja meritev `tests/golden/perf.json`: največ 259 klicev, 707 tisoč oglišč; meja ~300 / ~900 tisoč).
- Slike (kamera za avtom, `?dan=0`): `docs/slike/kanaba-faza-3/ustje-4700-d-pred-po.webp`, `kolovoz-2370-d-pred-po.webp`, `kolovoz-2385-d-pred-po.webp`.
- **Golden**: potrebna je osvežitev posnetkov proge Kanaba (kolovoz pri 2385 D je viden v vseh načinih; stebrički samo z `?dan=0`), samo prek `golden.yml`; tukaj ni osvežen.
- Ostane: rob kolovoza ob asfaltu je stopničast (celice traku), barva je svetlejša od odcepa 2384 L.

## Odgovori 23. 12., K39 (mesta 2, 3 in 4)

Veja `dodelava/kanaba-odgovori-2312` nad `dodelava/kanaba-faza-3`, brez PR. Izvedena je odločitev uporabnika `kanaba-mesta` A (vprašanja B, C in D iz »Druge faze«): mesta zgladimo, vožnja enaka. Os, širina, meja vožnje, višine ceste in `stepCS` so nespremenjeni; tla so drugačna samo za ograjo.

- **Mesto 2, 4300 L (ograja)**: ograja na levi teče brez prekinitve do vrha serpentine (`railMore`, d 4300–4336); pod njo je zid do konca planote (d ≈ 4326, prej do 4306), tako da se ograja in zid končata skupaj. **Od K1764 (31. 12.)** se ograja konča pri d ≈ 4322, tik pred mestom, kjer se njena črta v ostrem zavoju prepogne nazaj (`railLess`, d 4325–4345): tam je bila kljuka, v kateri se je avto zagozdil ali prišel za ograjo. **Ostane**: v jami na notranji strani zavoja (R ≈ 8 m) se svetle plošče roba bankine še križajo; to riše skupni graditelj za vse prelaze in ga tu nismo spreminjali.
- **Mesto 3, 4400 L (brežina in zid)**: med krakoma je zdaj en sam zid po vsej dolžini (prag strmine za zid 0,3 namesto 1,2 na d 4255–4345, `bkMore`); temne nazobčane brežine na koncu zidu ni več.
- **Mesto 4, 4600 D (pobočje)**: pod cesto je enakomeren nasip z naklonom ~0,95 : 1 (d 4500–4650, do 110 m od ograje; tla se samo dvignejo, `fillFix` v `js/world-kanaba-obcestje.js`); temne stene ni več. Ograja, gledalci, hiši in stranska cesta pri 4700 so na istem mestu.
- **Skupna koda**: `js/world-prelaz.js` ima dve novi stikali (`bkMore`, `railMore`), vklopljeni samo za Kanabo; druge proge ostanejo enake.
- **Brez vira**: kaj od tega v resnici stoji (zid ali brežina, konec ograje, oblika nasipa), OSM in višinski modeli ne povedo; vse troje je ocena po odločitvi uporabnika.
- **Risanje** (`PERF_ONLY=kanaba`, brez `--update`): 217 klicev na sliko (največ 285), 609 tisoč oglišč (največ 794 tisoč); pred spremembo 218 (285) in 608 tisoč (793 tisoč). Pod mejo 300 / 900 tisoč.
- Slika: `docs/slike/kanaba/odgovori-2312-pred-po.webp`.
- **Kolovoz 2400 D (pripomba B550, OSM w841185883)**: stopničastega konca ob asfaltu ni več; trak kolovoza ima počez 10 polj namesto 4 (po 0,5 m), zato se oblika bankine ne kaže več skozenj. Slika (zgoraj po, spodaj pred): `docs/slike/kanaba/odgovori-2312-kolovoz-po-pred.webp`.
- **Pripombe pregleda B550, nespremenjeno**: stebrički pri 4700 D se vidijo samo z `?dan=0` (v igri je privzet dan dirke C) in so ocena brez vira; kolovoz gre še vedno tik ob nadstrešku hiše (lega po OSM); testa za stebričke in kolovoz ni. Potreben je golden Kanaba (svet, perf).

### Kaj se je ob progi premaknilo (K55, 23. 12. 2026)

Izmerjeno v igri (kamera za avtom, visoka kakovost): lege vseh skal, trave, cvetja in kamnov ob Kanabi na osnovi veje (`e9adf4e`) in na njeni glavi (`019a6e9`), primerjane ena z drugo. Razdalje so metri dirke najbližje točke osi.

- **Skalne gmote na pobočjih** (473 prej, 483 zdaj): premešane po **vsej progi**, nobena ni na istem mestu kot prej.
- **Skalni bloki ob vznožju vsekov** (319 prej, 320 zdaj): prvih 263, do ~4250 m, je bitno enakih; od ~4300 m do cilja je 56 prejšnjih zamenjalo 57 drugih.
- **Trava, cvetje, balvani in kamni ob cesti** (26 501 prej, 26 382 zdaj): spremenjeni samo med ~4264 m in ~4652 m, to je tam, kjer so tla drugačna (zid pri 4300–4345, nasip 4500–4650). 234 jih stoji na istem mestu na drugi višini, 171 šopov trave in cvetja je odpadlo, 52 je novih (od tega 19 kamnov). Zunaj tega odseka, tudi od 4652 m do cilja, je vse bitno enako.
- **Vzrok**: bloki in gmote jemljejo števila iz enega naključnega niza (`js/world-prelaz.js:1356`, `RV`), blok, ki ga strmina tal izloči ali sprejme, pa porabi drugo število števil. Ko so se tla pri ~4300 m spremenila, se je niz zamaknil: za vse bloke od tam naprej in za vse gmote, ker se te rišejo za bloki. Trava in kamni imajo svoja niza s stalno porabo, zato se pri njih pozna samo sprememba tal.
- **Na cesti ni nič**: najbližja skala je 15,6 m od osi (prej 11,5 m), nobena bližje kot 8 m; cesta je široka 9 m.
- Posledica za golden: slike Kanabe se spremenijo po vsej progi, ne samo na mestih 2, 3 in 4.

## Strehe hiš (24. 12. 2026)

- **Svetel pas v senci hiš**, ista napaka kot na Savusavuju (`docs/proge/savusavu.md`): napušč strehe je bil brez spodnje strani, zato je sonce sijalo skozenj. Hiše imajo zdaj spodnjo stran napušča (`eaves` v `PL_LOOK.kanaba`, `js/world-prelaz.js`): svetel pas v senci hiš pri 2531 in 2615 m izgine.
- Hiš s to streho: 143; +858 oglišč v celi progi, klicev risanja nič več. Cesta, trki in teren so isti.
- [Prej/zdaj, 2615 m](../slike/realizem/strehe-kanaba-2615-pred-po.webp). Preverjeno samo na suhem, podnevi, kakovost NIZKA. Golden za `kanaba` je treba osvežiti (`golden.yml`).

## Videz (25. in 26. 12. 2026, veja `proge/kanaba-videz-2512`)

Naročilo 25. 12.: proga naj bo čim bolj podobna resničnemu kraju. Najprej popis razlik z viri, potem popravki od najbolj vidnega s kamere za avtom. Potek, širina ceste, fizika, podlage in kamere so isti.

### Popis: v resnici in v igri prej

»Prej« je `main` 9b109cb92. **Viri v oklepajih so odlomki iz iskalnika, nobeden ni prebran v celoti**; »domneva« pomeni, da odprtega vira ni.

| Kaj | V resnici | V igri prej |
|---|---|---|
| Cestno telo | asfalt, vozišče 6,0 m in 1,5 m bankine na vsaki strani (V1); skupaj 9,0 m, torej toliko, kot je asfalt v igri | širina 9 m je prava; bela robna črta je na robu asfalta, po V1 bi bila ~3,0 m od osi (sklep; črte so skupna datoteka) |
| Vkopi in nasipi | ob širjenju vkopi in nasipi, novi jarki in prepusti, zidovi iz gabionov, ponekod vkop v skalo (V2); plazovi zemlje na cesti med deževjem (V3) | pobočje se je dvignilo šele 6–9 m za ograjo, vmes gladek zelen pas |
| Barva zemlje | terase na jugozahodu Ugande so večinoma na feralsolih, zgornji del vsake terase je revnejši (V4); feralsol je rdečkasto do rumeno rjav (splošno znanje) | zemlje skoraj ni bilo videti, brežine zelene ali sive |
| Skala | WorldCover: gole skale ali gole zemlje praktično ni (3 celice od 13 244) | rjave kraške plošče in skalni bloki iz skupnih prehodov po vsej progi |
| Raba tal ob cesti | WorldCover: do ~2400 m na obeh straneh samo gozd in grmičevje, 2600–3700 m trava 75–100 %, pri 2400–2500, 3800, 4000, 4200 in 4800 m deloma pozidano | po vsej progi enaka svetla trata, tudi v gozdu |
| Gozd Echuya | ~80 % *Macaranga kilimandscharica* in *Hagenia abyssinica*, ~20 % bambus (V5); pred prelazom bambus tako gost, da je cesta kot predor (V6) | krošnje kot gladke krogle, pod drevjem trata |
| Terase in posevki | sirek, krompir, sladki krompir, koruza, fižol, grah, proso, zelenjava, na gričih evkaliptus (V7); robovi teras najpogosteje utrjeni s slonovo travo (59,3 % kmetov, V8); višina brežine terase največ ~2 m (splošno navodilo, V9) | gladki svetli pasovi brez posevkov in brez trave na robu |
| Hiše | starejše iz blata in protja s slamo se umikajo novim, mnoge s streho iz pločevine in ometanimi stenami (V10); 99,0 % gospodinjstev v okrožju Kisoro ima trajno streho (V11, isti vir v besedilu navaja 70 %, neusklajeno) | alpske hiše iz lesa in kamna, na 3–7 m visokih temnih podstavkih |
| Ograje | jeklene ograje so v okolici Kabaleja (V12); za Kanabo vira ni | isto; mesta so uporabnikova izbira in ostanejo |
| Vulkani Virunga | z območja Kanabe se vidi Muhavura (V13) | gore v daljavi segajo ~9 km, vulkani so 18 km in dlje; kamera za avtom gleda navzdol in obzorja sploh ne pokaže |

Brez vira ostanejo (domneve, tako tudi v kodi): odtenek zemlje prav na Kanabi, višine in mesta posameznih vkopov, ali so jarki obloženi, višina in širina teras, kaj je levo pri 4380–4600 m (zid ali brežina), pometena dvorišča, barve ometa. Fotografij ni bilo mogoče dobiti: Wikimedia Commons je trikrat zavrnila zahtevo (HTTP 429), zato nobena stvar ni preverjena po sliki.

Viri: V1 AfDB, Road Sector Support Project, Appraisal Report (www.afdb.org) · V2 constructionreviewonline.com, »Kabale–Kisoro road« · V3 allafrica.com, 7. 10. 2025, in coufamilytv.co.ug (kraj ni imenovan) · V4 Siriri in drugi 2005, terase v jugozahodni Ugandi (researchgate.net), in sciencedirect.com S0167880902000464 · V5 »The status of Biodiversity in Echuya Central Forest Reserve« (researchgate.net 283490334) · V6 wol.jw.org 101976125 (potopis) · V7 scirp.org 62719 · V8 Miiro, ISCO 99 (topsoil.nserl.purdue.edu) · V9 FAO AD083E · V10 newvision.co.ug 1411448 · V11 ubos.org, popis 2014, Kisoro in Kabale · V12 ugandaradionetwork.net (kraje ograj) · V13 monitor.co.ug 7367250 in automag.ug, 18. 8. 2026. Raba tal: ESA WorldCover (`tools/kanaba/`).

### Krog 2: svetloba, sence, drobni detajli (27. 12. 2026, veja `proge/kanaba-videz2-2712`)

Podlaga so slike kroga 1 na sedmih mestih; fotografij tudi tokrat ni bilo mogoče odpreti (Commons in drugi arhivi so v tem okolju zaprti), zato **primerjave s fotografijami ni** in so odtenki svetlobe in listja domneva.

- **Svetloba** (`look` v `js/tracks/kanaba.js`): več odbite svetlobe z neba in tal, malo manj neposrednega sonca (`hemiI` 0,65 → 0,92, `sunI` 1,2 → 1,12). Pobočja v senci niso več skoraj črna.
- **Krošnje, grmi, podrast**: svetlejše listje in notranjost krošnje; listi podrasti različno visoki, da ni ploskih zvezd.
- **Vkopi**: trava raste v jezikih od pete in visi čez vrh, zemlja ni več enakomeren trak z ravnima robovoma. Oblika tal in vkopov je ista.
- **Bankina ob ograji** prehaja v barvo tal za njo, brez vidne črte med mrežama.
- **Razgledišče na prelazu**: tla v barvi murrama namesto svetle plošče (vir: isti kot za poti, domneva).

**NIZKA** (popravek 28. 12.). Prvotna meritev kroga 2 (»1 % več«) je bila napačna: obe primerjani strani sta risali hkrati v istem brskalniku, zato je vsaka čakala še drugo. Pravilna meritev (riše samo merjena stran, izmenično, 844 × 390, programsko risanje, stoječ avto, mediana, dva kroga): krog 2 je bil za 40–75 % počasnejši od `main`. Zdaj:

| Mesto | `main` | krog 2 prej | zdaj | proti `main` |
|---|---|---|---|---|
| 100 m | 133 ms | 233 ms | 144 ms | +8 % |
| 200 m | 130 ms | 216 ms | 134 ms | +3 % |
| 1700 m | 147 ms | 224 ms | 143 ms | −3 % |
| 4000 m | 129 ms | 205 ms | 120 ms | −7 % |
| 4600 m | 128 ms | 179 ms | 103 ms | −20 % |

Samo na NIZKI: tla in bankina bereta teksturo dvakrat namesto pet- do osemkrat (`groundLow`, `vergeLow`), teksture so brez anizotropije, podrast in grmi ob cesti imajo manj listov, za ograjo so na vsaki točki osi trije poskusi sajenja namesto štirih. VISOKA je enaka (razlika slik 0 pri 200, 1700, 4000 in 4600 m).

Ostaja: sence dreves na NIZKI so oglate, tik ob asfaltu je na nekaterih mestih temen raven rob zemlje (oboje je bilo že v krogu 1; vzrok ni raziskan).

### Krog 3: značaj kraja (28. 12. 2026, veja `proge/kanaba-videz3-2712`)

Podlaga je opis v poglavju »Videz« (V5–V8, V10). Arhivi fotografij so v tem okolju še vedno zaprti, zato **primerjave s fotografijami ni**.

- **Bambusov pas** ob cesti od 1480 do 2330 m (V5, V6): gosti šopi na robu gozda. Da je pas v Echuyi, je vir; na kateri strani in kako gosto stoji, je domneva.
- **Njive** (V7, V8): posevki v vrstah in vrste slonje trave po plastnicah od 2640 do 4950 m. Lega in razmik vrst sta domneva; oblika tal je ista.
- **Dvorišča ob hišah**: perilo na vrvi, drva, sodi za vodo z rumenimi ročkami in vrt. Vse je domneva; brez ljudi in napisov, tlorisi hiš so nespremenjeni.
- **Rob asfalta**: temnega ravnega rjavega traku ob asfaltu ni več (`LK.shoulderAt`).
- **Krošnje**: svetlejša notranjost.

**Hitrost.** Vse tri ravni so na vseh osmih mestih, suho in v dežju, največ 10 % nad `main` (izmerjeno največ ×1,06; tabela). Kako (`farLeaves` in `robBuild` v `js/world-kanaba.js`, `tla` v `js/world-kanaba-obcestje.js`):

- drevesa in grmi imajo na VISOKI in SREDNJI tri oblike: ob cesti polno, na VISOKI od 29–37 m (SREDNJA od 24–32 m) lahko brez teksture listja, od okoli 80 m (SREDNJA 68 m) samo jedra krošenj; tam je tudi manj dreves (ostane 50–85 %, na SREDNJI 40–75 %, enakomerno razredčeno);
- slonja trava in bambusov pas imata od okoli 26 m (SREDNJA 22 m) lažjo obliko; podrast se riše do 34 m, trava do 41 m (SREDNJA 29 in 35 m, NIZKA 34 in 40 m);
- rastje se riše pred tlemi (na NIZKI samo trava in podrast) in od bližnjega k daljnemu; tla berejo teksturo dvakrat na vseh ravneh (`groundLow`), bankina dvakrat na NIZKI in SREDNJI (`vergeLow`), štirikrat na VISOKI (`vergeMat`).

Merjeno proti `main` 593f2a6, izmenično, riše samo ena stran, kamera za avtom, 844 × 390, programsko risanje, kakovost slike »normal« (strožja primerjava), mediana 3 krogov (NIZKA 5), v ms (`main` → zdaj):

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 100 m | 135 → 134 ×0,99 | 139 → 138 ×0,99 | 173 → 158 ×0,91 | 176 → 162 ×0,92 | 201 → 200 ×1,00 | 191 → 189 ×0,99 |
| 900 m | 117 → 109 ×0,93 | 118 → 113 ×0,96 | 148 → 141 ×0,95 | 147 → 140 ×0,95 | 181 → 173 ×0,96 | 174 → 165 ×0,95 |
| 1700 m | 145 → 153 ×1,06 | 148 → 155 ×1,05 | 190 → 186 ×0,98 | 186 → 184 ×0,99 | 237 → 231 ×0,97 | 223 → 220 ×0,99 |
| 2280 m | 132 → 133 ×1,01 | 136 → 137 ×1,01 | 168 → 166 ×0,99 | 165 → 166 ×1,01 | 201 → 202 ×1,00 | 189 → 194 ×1,03 |
| 2440 m | 121 → 98 ×0,81 | 118 → 100 ×0,85 | 157 → 118 ×0,75 | 151 → 120 ×0,79 | 187 → 144 ×0,77 | 176 → 138 ×0,78 |
| 3300 m | 136 → 104 ×0,76 | 119 → 97 ×0,82 | 165 → 123 ×0,75 | 132 → 109 ×0,83 | 185 → 162 ×0,88 | 144 → 141 ×0,98 |
| 4000 m | 128 → 110 ×0,86 | 130 → 112 ×0,86 | 164 → 137 ×0,84 | 154 → 138 ×0,90 | 180 → 168 ×0,93 | 170 → 164 ×0,96 |
| 4600 m | 130 → 104 ×0,80 | 130 → 103 ×0,79 | 153 → 130 ×0,85 | 150 → 128 ×0,85 | 174 → 159 ×0,91 | 169 → 154 ×0,91 |

Pri kakovosti slike »high« je razmerje nižje: SREDNJA največ ×0,95, VISOKA največ ×0,97.

**Zid pri 4410–4595 m levo**: vkop je tam segal čez kamniti zid. Teren ostane, kakršen je bil (`noCut`), zid je prost na vseh treh ravneh.

Prva tabela tega kroga (commit cb4dae5) ni veljala: v merilni skripti je višina ceste pod avtom (`P.roadY`) ostala pri štartu, zato je bila kamera 9–70 m previsoko. Meritve v krogih 1 in 2 s popravljeno skripto niso ponovljene.

Ostaja: rjav trikotnik z ravnim robom pri priključku stranske poti okoli 2400 m in lom ograje pri 4350 m (oboje je tudi na `main`).

### Krog 4: njive na pobočjih in pogled v dolino (28. 12. 2026, veja `proge/kanaba-videz4-2712`)

- **Njive na terasah** (V4, V7, V8): kjer ima ESA WorldCover 2021 do 450 m od ceste njive (razred 40, 729 celic po 20 m, `FLD` v `js/world-kanaba-obcestje.js`), senčilnik tal (`groundLow`) riše terase po plastnicah: na vsaka 2,4 m višine travnata brežina, med brežinami krpe v barvah poljščin. Brez novih mrež in branj teksture, na vseh treh ravneh. Lega njiv je po viru; razporeditev poljščin po krpah in višina stopnje sta približek (V9: brežina do ~2 m).
- **Pogled v dolino**: od okoli 2400 m do cilja stoji meglica dvakrat dlje (`out.fogAt`, prehod 2330–2560 m), zato se levo vidijo nasprotno pobočje, spodnji del ceste in hiše. V dežju samo ×1,3. Pred 2330 m je meglica, kakršna je bila.

- **Popravka po pregledu K960**: test sveta je zdaj ponovljiv (brez kamere so kosi rastlin spet celi, `out.dyn.ext` v `farLeaves`, `js/world-kanaba.js`; prej je število primerkov viselo od lege kamere). Kosi rastlin, ki so izpuščeni, gredo z vseh plasti, ker jih je risalnik prej pripravljal tudi z 0 primerki (pri 3300 m 40 klicev manj). SREDNJA in VISOKA: grmovje se izpusti nad 330 m, drevje nad 430 m, trava se od 6 do 32 m redči do 40 %. Meglica se odpre 2330 m od starta (prej je štela od začetka podatkov, torej prezgodaj).

Merjeno proti `main` 35b6786, izmenično, riše samo ena stran, kamera za avtom, 844 × 390, programsko risanje, kakovost slike »normal«, mediana 5 krogov, v ms (`main` → zdaj):

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 100 m | 131 → 133 ×1,02 | 132 → 132 ×1,00 | 178 → 164 ×0,92 | 174 → 158 ×0,90 | 198 → 194 ×0,98 | 192 → 191 ×0,99 |
| 900 m | 114 → 107 ×0,94 | 113 → 109 ×0,96 | 151 → 143 ×0,94 | 146 → 137 ×0,94 | 181 → 169 ×0,93 | 178 → 170 ×0,96 |
| 1700 m | 144 → 150 ×1,04 | 143 → 152 ×1,06 | 197 → 186 ×0,94 | 186 → 177 ×0,96 | 237 → 221 ×0,93 | 230 → 219 ×0,95 |
| 2280 m | 130 → 132 ×1,01 | 131 → 135 ×1,03 | 171 → 175 ×1,02 | 164 → 164 ×1,00 | 202 → 201 ×0,99 | 194 → 198 ×1,02 |
| 2440 m | 118 → 98 ×0,83 | 118 → 99 ×0,84 | 162 → 122 ×0,75 | 148 → 116 ×0,78 | 190 → 148 ×0,78 | 180 → 140 ×0,78 |
| 2800 m | 115 → 91 ×0,79 | 112 → 92 ×0,82 | 152 → 115 ×0,76 | 137 → 111 ×0,81 | 171 → 144 ×0,84 | 159 → 135 ×0,85 |
| 3300 m | 137 → 108 ×0,79 | 117 → 101 ×0,87 | 170 → 129 ×0,76 | 130 → 116 ×0,89 | 185 → 168 ×0,91 | 143 → 149 ×1,04 |
| 3700 m | 131 → 102 ×0,78 | 130 → 97 ×0,75 | 158 → 129 ×0,81 | 149 → 118 ×0,80 | 181 → 163 ×0,90 | 166 → 144 ×0,87 |
| 4000 m | 126 → 111 ×0,88 | 130 → 109 ×0,84 | 167 → 138 ×0,83 | 152 → 131 ×0,86 | 181 → 167 ×0,92 | 168 → 155 ×0,92 |
| 4300 m | 111 → 99 ×0,89 | 115 → 103 ×0,90 | 140 → 114 ×0,82 | 137 → 113 ×0,83 | 152 → 151 ×0,99 | 149 → 145 ×0,97 |
| 4600 m | 125 → 102 ×0,81 | 128 → 100 ×0,79 | 154 → 127 ×0,82 | 149 → 124 ×0,83 | 174 → 158 ×0,91 | 165 → 147 ×0,89 |
| 4900 m | 103 → 82 ×0,79 | 105 → 81 ×0,77 | 125 → 100 ×0,80 | 123 → 97 ×0,79 | 137 → 120 ×0,88 | 133 → 115 ×0,86 |

Ostaja: vulkanov v daljavi kamera za avtom ne pokaže; rjav trikotnik pri 2400 m in lom ograje pri 4350 m sta tudi na `main`.

### Krog 5: materiali od blizu (28. 12. 2026, veja `proge/kanaba-videz5-2712`)

- **Hiše ob cesti niso več narisane dvakrat** (napaka od kroga 2): skupni graditelj je na istem tlorisu narisal še svojo hišo, njena gladka streha pa je zakrila našo pločevino. Hiše do 45 m od ceste zdaj vzamemo s seznama, preden graditelj začne (`LK.pre`). Tlorisi so nespremenjeni.
- **Hiše**: valovita pločevina z rjo in stiki plošč, omet s sledmi dežja in odpadlimi krpami, spodnja stran napušča.
- **Tla**: rdeča zemlja z reliefom in kamenjem; v dežju potemni. Trava ob robu bere dve teksturi namesto štirih.
- **Oporni zid** stoji, kjer je prej, zdaj pa je videti kot zid iz lomljenca (`kanabaZid`).
- **Oddaljeno drevje**: krošnje evkaliptov so nepravilnih oblik, ob hišah pa dlje ostanejo podrobne.
- **Bambus pred prelazom** (1480–2330 m) je zasajen na 2,1 m namesto na 1,7 m, SREDNJA in VISOKA imata manj listnih ploskev v skupini in prej preklopita na lažjo obliko: rezerva za hitrost z najbližjo kamero.
- **Približki, ne po viru**: barve strehe in ometa po posameznih hišah, razpored rje in krp, videz opornega zidu. Viri prostorskih podatkov so isti kot v krogu 4 (OpenStreetMap, javni višinski model, WorldCover, Sentinel-2).
- **Daljno rastje** (SREDNJA in VISOKA): grmi na brežinah se nehajo risati pri 260 m, grmi ob cesti pri 230 m, slonja trava pri 200 m; grmi ob cesti in slonja trava prej preklopijo na lažjo obliko.

Meritve proti `main` 88f0078 (`main` → krog 5 v ms, izmenično, riše samo ena stran, kamera za avtom, 844 × 390, programsko risanje, mediana 5 krogov; »Grafika: Normalno«, razen kjer piše drugače):

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež | VISOKA + »Grafika: Visoko« suho | VISOKA + »Grafika: Visoko« dež |
|---|---|---|---|---|---|---|---|---|
| 100 m | 132 → 132 ×1,00 | 130 → 129 ×0,99 | 175 → 159 ×0,91 | 173 → 157 ×0,91 | 204 → 186 ×0,91 | 195 → 181 ×0,93 | 258 → 220 ×0,85 | 262 → 230 ×0,88 |
| 900 m | 117 → 109 ×0,93 | 111 → 106 ×0,96 | 152 → 141 ×0,93 | 144 → 137 ×0,95 | 181 → 165 ×0,91 | 177 → 162 ×0,91 | 214 → 185 ×0,87 | 220 → 197 ×0,90 |
| 1700 m | 145 → 155 ×1,07 | 142 → 144 ×1,02 | 194 → 173 ×0,89 | 186 → 167 ×0,90 | 243 → 210 ×0,86 | 229 → 203 ×0,89 | 274 → 234 ×0,85 | 272 → 244 ×0,90 |
| 2280 m | 130 → 133 ×1,02 | 125 → 126 ×1,00 | 171 → 163 ×0,95 | 163 → 156 ×0,96 | 206 → 196 ×0,95 | 194 → 182 ×0,94 | 246 → 218 ×0,88 | 249 → 229 ×0,92 |
| 2440 m | 122 → 107 ×0,88 | 111 → 97 ×0,88 | 162 → 129 ×0,80 | 148 → 122 ×0,82 | 194 → 154 ×0,79 | 172 → 144 ×0,84 | 227 → 181 ×0,80 | 221 → 184 ×0,83 |
| 2800 m | 118 → 96 ×0,81 | 105 → 87 ×0,83 | 151 → 118 ×0,78 | 139 → 110 ×0,79 | 177 → 140 ×0,79 | 160 → 126 ×0,78 | 206 → 159 ×0,77 | 199 → 161 ×0,81 |
| 3300 m | 138 → 113 ×0,82 | 113 → 94 ×0,84 | 168 → 130 ×0,77 | 131 → 114 ×0,87 | 190 → 162 ×0,85 | 144 → 137 ×0,95 | 216 → 179 ×0,83 | 177 → 169 ×0,95 |
| 3600 m | 109 → 103 ×0,95 | 105 → 97 ×0,92 | 124 → 119 ×0,96 | 122 → 118 ×0,96 | 130 → 138 ×1,06 | 124 → 128 ×1,03 | 156 → 156 ×1,00 | 158 → 157 ×0,99 |
| 3700 m | 136 → 109 ×0,80 | 127 → 96 ×0,75 | 159 → 125 ×0,79 | 145 → 117 ×0,81 | 186 → 158 ×0,85 | 168 → 135 ×0,80 | 212 → 182 ×0,86 | 201 → 165 ×0,82 |
| 4000 m | 136 → 119 ×0,88 | 125 → 108 ×0,87 | 171 → 141 ×0,82 | 156 → 132 ×0,84 | 190 → 166 ×0,87 | 169 → 146 ×0,86 | 218 → 187 ×0,86 | 210 → 182 ×0,86 |
| 4300 m | 115 → 103 ×0,89 | 109 → 94 ×0,87 | 142 → 119 ×0,84 | 137 → 111 ×0,81 | 155 → 144 ×0,93 | 148 → 133 ×0,90 | 187 → 162 ×0,87 | 187 → 167 ×0,90 |
| 4600 m | 130 → 105 ×0,81 | 123 → 94 ×0,76 | 156 → 130 ×0,84 | 148 → 121 ×0,82 | 179 → 153 ×0,85 | 164 → 138 ×0,84 | 212 → 174 ×0,82 | 209 → 172 ×0,82 |
| 4900 m | 108 → 86 ×0,79 | 102 → 81 ×0,79 | 124 → 101 ×0,82 | 122 → 95 ×0,78 | 137 → 117 ×0,85 | 130 → 109 ×0,83 | 164 → 132 ×0,81 | 167 → 137 ×0,82 |

Najbližja kamera, VISOKA (9 krogov): 2280 m suho ×1,01, dež ×1,04; 3300 m suho ×0,99, dež ×0,98. V 2000 × 960 (5 krogov): 2280 m ×1,09 in ×1,10, 3300 m ×1,07 in ×1,03. Oddaja: #2406.

**Po združitvi z `main` d7b2d5e (28. 12.):** skupni prehod ceste v tla (`js/world-prehod.js`) je na tej progi izklopljen (`prehod: 0`): na VISOKI je ob belih črtah risal temno zelen pas čez rdečo zemljo roba, ki jo proga riše sama. Na NIZKI prehoda ni bilo že prej. Hitrost proti `main` d7b2d5e (640 × 360, kamera 1,4, suho, polne sence, 44 parov; mediana parov): NIZKA 1700 m ×1,02, 2100 m ×1,04, 2300 m ×1,02; VISOKA 3300 m ×0,82. Slike: veja `slike/kanaba-2712`, `k1079/`.

**Belo rastlinje v Ogledu vozila, Fotu in ponovitvi (28. 12.):** rastlinje se riše od bližnjega k daljnemu z `renderOrder`, ki je bil pred nebom (−100). Nebo ne preverja globine, zato ga je v teh kamerah prekrilo. Zdaj je `renderOrder` med −97 in −1: vrstni red po razdalji je enak, vedno za nebom. Slika med vožnjo je do pike enaka kot prej (VISOKA suho in dež, SREDNJA in NIZKA suho; 1100, 1700, 3600, 4600 m). Hitrost proti `main` d7b2d5e (640 × 360, kamera 1,4, mediana parov, 16 parov; 1700, 2300 in 3300 m):

| Nastavitev | suho | dež |
|---|---|---|
| VISOKA, »Grafika: Normalno«, cenejše sence | ×0,85 ×0,84 ×0,81 | ×0,87 ×0,91 ×0,91 |
| VISOKA, »Grafika: Normalno«, polne sence | ×0,87 ×0,89 ×0,87 | ×0,86 ×0,96 ×0,96 |
| VISOKA, »Grafika: Visoko«, cenejše sence | ×0,85 ×0,90 ×0,81 | ×0,88 ×0,95 ×0,90 |
| VISOKA, »Grafika: Visoko«, polne sence | ×0,88 ×0,86 ×0,83 | ×0,89 ×0,85 ×0,93 |
| SREDNJA, polne sence | ×0,90 ×0,89 ×0,79 | ×0,96 ×0,92 ×0,88 |
| NIZKA, polne sence | ×1,03 ×1,02 (44 parov) ×0,78 | ×0,96 ×1,02 ×0,86 |

NIZKA suho je s 16 pari dala ×1,10 pri 1700 m in ×1,07 pri 2300 m, zato ponovitev s 44. Slike: veja `slike/kanaba-2712`, `k1093/`.

### Krog 7: deset najšibkejših mest (29. 12. 2026, veja `proge/kanaba-krog7-2912`)

Mesta so izbrana na slikah NIZKA in VISOKA v suhem, dežju in pozimi. Trasa, višine, fizika in golden so nespremenjeni.

1. **Oddaljene krošnje** (VISOKA, SREDNJA; 1700, 2500, 3100, 4350 m): prej gladki osmerokotniki, zdaj jedro s tremi vejami listja v naravni zeleni.
2. **Zima**: strme brežine in vkopi so zasneženi, zemlja in trava gledata samo ven v krpah. Grmi in bambus pod snegom niso več modri, rožnati in vijolični.
3. **Sence dreves na NIZKI**: namesto ostrega kvadrata neenakomeren obris krošnje, enako klicev risanja. Sence stavb in oddaljenih skupin so še oglate (skupna koda).
4. **Oporni zid** pri 4500 m: siv kamen namesto rumenozelene ploskve.
5. **Poševni ostri rob trave** (2700, 3100, 3300 m): njive in pašnik prehajajo mehko.
6. **Rjav trikotnik pri 2400 m** (levo ob cesti): ustje stranske poti ima isti material kot tla.
7. **Stranska cesta pri 2400 m**: prej oranžen progast trak, zdaj rdeča zemlja z raztrganim robom.
8. **Temen pravokotnik pri 2500 m**: brežina ob hiši je osvetljena in obarvana kot pobočje, na katerem leži.
9. **Vkopi** (1700, 3100, 3300 m): na koncih se zožijo in iztečejo, prej so bili odrezani.
10. **Evkalipti in migotanje listja**: ožji, gostejši listi; listje v daljavi manj izginja in se vrača.

Klici risanja (VISOKA, suho, osnova → veja): 1700 m 245 → 237, 2600 m 339 → 314, 3100 m 344 → 314, 3700 m 326 → 297, 3900 m 351 → 324. Preostanek nad 300 je skupen (teren, stavbe, promet, sence).

**Rastline ob cesti** stojijo ponekod drugje kot prej: sadijo se iz enega naključnega zaporedja, zožen vkop pa ga zamakne. Vrste, gostota in pravila (raba tal, odmik od ceste) so ista.

**Samo zapisano:** lom ograje pri 4300–4350 m, 2400 m desno in 1700 m levo je v `js/data/ograje.js` (skupni podatki, tu nespremenjeni).

**Viri** so isti kot v krogih 4 in 5 (OpenStreetMap, javni višinski model, WorldCover, Sentinel-2). Barva zidu, oblike krošenj in raztrgan rob poti so približki, ne po viru.

Hitrost proti osnovi 94e161b7 (640 × 360, izmenično, riše ena stran, mediana parov; 0 napak WebGL):

| Nastavitev | 1700 m | 2600 m | 3300 m | 3900 m |
|---|---|---|---|---|
| NIZKA suho, polne sence (15 parov) | ×1,02 | ×1,05 | ×1,03 | ×1,00 |
| NIZKA dež, cenejše sence (16) | ×1,01 | ×1,05 | ×1,07 | ×1,01 (44) |
| SREDNJA suho, polne sence (16) | ×1,07 | ×1,00 | | ×1,04 (40) |
| VISOKA suho, polne sence (16) | ×1,04 | ×1,07 | ×1,02 | ×1,04 (30) |
| VISOKA dež, polne sence (16) | ×1,03 | ×0,99 | | ×1,05 |

Pri 3900 m sta NIZKA dež (×1,09) in SREDNJA suho (×1,11) s 16 pari presegli +8 %, zato ponovitev s 44 in 40. Slike: veja `slike/kanaba-k1194-2912`, `k1194/`. Oddaja: #2406.

- **Reševalno vozilo pri 2,5 km (K1874, 31. 12. 2026):** oprema ob progi ne stoji več na mestih, kjer jo prekrije vkopana brežina; vozilo je zdaj na ravnem levo pri okoli 2530 m. Ostane tanka temna guba ob vznožju vkopa (2513–2520 m).
