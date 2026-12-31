# Tatev, Armenija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `tatev` (`js/tracks/tatev.js`)

**Dodelava** (28. 11. 2026, odločitev O-28-42, veja `dodelava/tatev`): v delu po merilu Pikes Peak (`docs/dodelava-prog.md`).

**Potrjena** (26. 11. 2026, ob 4.15): odsek je izbrala seja proge (naročilo uporabnika »naredi vseh 26 prog«), uporabnik ga je potrdil na strani Odločitve (kartica `proga-1097-tatev-pot`, možnost a). Prava proga, brez oznake PENDING.

Cesta H-46 v soteski reke Vorotan (pokrajina Sjunik, jug Armenije), v pravem merilu, ~7,2 km: od vzhodnega roba soteske nad Halidzorjem (1215 m, 39,396° S, 46,266° V) se s tremi serpentinami spusti po pobočju na dno soteske, kjer gre čez naravni skalni most nad reko (Hudičev most, 1013 m, najnižja točka), pelje mimo toplega izvira ob reki in se po serpentinah zahodnega pobočja vzpne proti Tatevu (cilj na 1440 m); skupaj 19 ostrih ovinkov. Najbolj ovinkast kos ceste v soteski; padca čez rob ni (pravilo: samo Killarney).

- **Dirka**: tekmeci (v meniju *Opponents*), leteči start kot na vseh odprtih cestah, ena vožnja do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti; največ 70 tekmecev (za ciljem je ~260 m ozke ceste).
- **Kronometer**: sam proti uri, tri kontrolne točke (CP1 1800 m, CP2 3600 m, CP3 ~5380 m) z vmesnimi časi in višino, lestvica, duh in medalje (zlata 3:50, srebrna 4:01, bronasta 4:19, v dežju 4:33 / 4:47 / 5:08; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti: največ avtomobilov, kombiji, avtobusi in tovornjaki, nekaj motoristov in kolesarjev; v obe smeri.
- **Policija**: beg pred policijo, v rezultatih pobega piše »Do Tateva v …«.
- **Imena v HUD** (po vrsti, 16): Grapi, Melišče, Gozd, Ruševine Cakuta, Jama pod mostom, Hudičev most · 1.016 m, Reka Vorotan, Topli izvir, Serpentina 3 · 1.042 m, Serpentina 7 · 1.135 m, Grapa, Studenec, Drevored, Serpentina 13 · 1.296 m, Zadnja serpentina · 1.379 m, Melišča. Serpentine na pravi cesti niso oštevilčene; igra jih šteje od dna soteske (Hudičev most) navzgor po vrsti ovinkov v `curves` (2616 je prva, 6482 zadnja, 16.). V angleščini prek `js/lang.js`.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (vsakih 5 m, zglajena). Višine iz Copernicus DEM GLO-90 (GLO-30 za Armenijo ni javen; tla brez krošenj in stavb), profil zglajen; največji naklon 12,4 %. Prava cesta je ozka dvopasovnica, v igri 7,6 m.

Okolica (od 26. 12. 2026 lastni graditelj `buildTatev` v `js/world-tatev.js`, slog `KR.tatev` v isti datoteki; prej skupni graditelj kratkih prog v `js/world-kratke.js`; opis novega videza je v zadnjem razdelku):

- **Soteska**: suha poletna trava, grmičevje in listavci, sipari pod skalnimi stenami, skale in balvani v svetlem, toplo sivem kamnu. Barve tal so s satelita (Sentinel-2 L2A), gostota, višina in lega rastja po višinah krošenj (Meta/WRI), raba tal iz ESA WorldCover 2021 in OpenStreetMap.
- **Cesta**: asfalt s črtkano belo sredinsko črto, nizki kamniti zidovi brez barve, kjer teren pada in okoli serpentin (prej tam rdeče-beli bloki), podporni zidovi pod zgornjimi kraki serpentin.
- **Ob cesti**: ruševine nad sotesko (nizki podrti zidovi po tlorisu OSM), kavarna ob cesti, informacijska tabla (lega iz OpenStreetMap; generično, brez imen), redke hiše; nekaj gledalcev pri skalnem mostu.
- **Obzorje**: onstran pasu ob cesti pravi teren ~12 km naokoli (Copernicus DEM, mreža 300 m).
- **Dirka**: portali z napisi v armenščini in angleščini (ՄԵԿՆԱՐԿ · START, ԱՎԱՐՏ · FINISH, ՏԱԹԵՎ · TATEV, ՈՐՈՏԱՆԻ ԿԻՐՃ · Հ-46), table krajev in opozorila (Tatev, Halidzor, Goris, Devil's Bridge, Vorotan, nevarni ovinki, vozi počasi, Հ-46); samo zemljepisna imena in splošne besede.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model) in splošnem poznavanju kraja, od 26. 12. 2026 tudi po satelitskih posnetkih Sentinel-2 in višinah krošenj Meta/WRI, brez Google Maps, Google Earth ali Street View.
- **Približki**: drevesa in grmičevje so razporejeni po višinah krošenj s satelita in rabi tal, skale po rabi tal in naklonu, ne po izmerjenih legah posameznih dreves in skal; ruševine, kavarna in hiše so generični. Topla izvira sta majhni terasi ob vodi, skalni most ima ustji jame pod cesto; oboje je poenostavljeno.

Podatke proge pripravita `tools/proga-podatki.py` (nastavitve v `tools/tatev/config.json`) in `tools/kratke/build.py` (`python3 -I tools/kratke/build.py tatev --osm <surovi OSM>`). Vire glej v `README.md` pod »Zasluge«. Test: `node tests/tatev.test.js`.

## Dodelava 28. 11. 2026: zanimivosti do 60 m (OSM, ODbL)

Iz izvleska OSM (bbox 46.240, 39.383 – 46.270, 39.402), preračunano na točke proge (`d` = metri za startom, razdalja od osi ceste):

| Kraj (HUD) | d | od ceste | Opomba |
|---|---|---|---|
| Ruševine Cakuta | ~2060 | 59–60 m, levo | opuščena vas Cakut, ruševine in bogoslužni prostor |
| Hudičev most · 1.016 m | 2549 | 9 m | naravni skalni most; po OSM (reka pod mostom, way 1188891529 `tunnel=cave`, cesta nad njo pri d 2549); najnižja točka profila 1.013 m pri ~2503 (DEM GLO-90) |
| Reka Vorotan | 2584 | 13 m | reka spet na prostem ob cesti (OSM way 875500141) |
| (vhod v jamo pod mostom) | ~2235 | 53 m | za kulise |
| (bazeni toplega izvira) | ~2230 | 67 m | tik izven 60 m; za kulise |
| Topli izvir | 2674 | 22 m | izvir ob cesti |
| Grapa | 4121 | 55 m, levo | grapa v pobočju |
| Studenec | 4376 | 8 m | pitna voda ob cesti |
| Drevored | 5325 | 8 m, levo | vrsta dreves (še ena pri ~2718, 11 m) |

Izven 60 m: samostan (cilj je pod njim) in žičnica (≥ 576 m; njeno ime v OSM je blagovna znamka, zato brez imena).
Lokal ob 2155 (7 m) je podjetje: brez imena. Vira: OpenStreetMap (ODbL), Copernicus DEM GLO-90 (oba že v README, »Zasluge«).

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js tatev`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,8 m od roba): izletna cona je.

## Dodelava 8. 12. 2026 (partyslo, PR #1371): glavni točki, žičnica, prelet, zvok, številke serpentin

Lastna raziskava kraja, samo OpenStreetMap (ODbL, api.openstreetmap.org, bbox okoli soteske in samostana) in Copernicus DEM (GLO-90, daljna pokrajina `farDem`); brez drugih zemljevidov.

- **Hudičev most** (naravni kamniti most, d 2549): reka Vorotan po OSM do obeh ustij jame pod cesto (gorvodno 13 točk, dolvodno 21), gladina na strugi, nikoli nad bregom; temni ustji v lehnjaku (od 23. 12. nizki sivo-rjavi kamni, posajeni v tla) in nad njima skala mostu; dva topla izvira (OSM `natural=spring`) kot majhne lehnjakove terase ob vodi. Vodo zvok okolja sliši kot reko (`rapids`).
- **Samostan na skali** (izven 60 m, nad ciljem): tlorisi cerkva, stavb in obzidja iz OSM, v daljni pokrajini (`irFar`) na pomolu; višine ocena (glavna cerkev 14 m z bobnom in stožcem, manjša 7 m, stavbe 6 m, obzidje 8 m).
- **Žičnica čez sotesko**: črta, obe postaji in štirje stebri iz OSM (ime v OSM je blagovna znamka, zato brez imena); višina stebrov 40 m in barva kabin (svetlo siva) sta oceni; dve nosilni vrvi 8 m narazen s povesom, dve kabini na dolgem razponu.
- **Prelet** (`fly`): START, Ruševine Cakuta, Hudičev most, Grapa, Drevored, Zadnja serpentina, CILJ (imena iz HUD, prevedena v `js/lang.js`).
- **Zvok**: `js/sfx-okolje.js`, `PLACE.tatev` = 39,39° s. š., 1.013 m (najnižja točka pri mostu); reka iz vode v soteski.
- **Številke 19 serpentin** (`hairpins`): tablice (1,4 m široke, ~2 m visoke, velika številka, tanek rob; brez HUD) s številko 30 m pred vsako na zunanji strani; spust 1–3 od vrha, vzpon 1–16 od reke (kot imena »Serpentina N« v HUD).
- Dodatno: daljna pokrajina +3.204 oglišč, bližnja 5 kosov (`stats.farX`, `stats.extras`).

## Dodelava 9. 12. 2026 (partyslo, PR #1371): zanimivosti do 60 m, 11 → 16

Merilo zahteva 15 poimenovanih krajev; prva 2 km (spust s planote) nista imela nobenega. Lastna raziskava kraja: svež izvleček OpenStreetMap (ODbL, api.openstreetmap.org, bbox 46.240, 39.383 – 46.270, 39.402), razdalja do osi ceste po točkah proge; samo naravni pojavi, brez lokalov in znamk (ime upravljavca pohodniške table je znamka, zato ni med imeni).

| Kraj (HUD) | d | od ceste | OSM |
|---|---|---|---|
| Grapi | 540 | 36–40 m, desno | dve `natural=gully` (way 783549776, 783549777) pri prvi serpentini |
| Melišče | 1071 | 13 m, desno | `natural=scree` (way 783230952) |
| Gozd | 1513 | 45 m, levo | `natural=wood` (way 783063399) |
| Jama pod mostom | 2235 | 52 m, desno | `natural=cave_entrance`, `tourism=attraction` (node 5666581022): ustje jame pod skalnim mostom, vidno z gornjega kraka serpentine |
| Melišča | 6836 | 14–16 m, levo | dve `natural=scree` (way 819731995, 819731996) |

Angleška imena v `js/lang.js`; prelet dobi še Melišče (1071), da ni 2 km praznine. Test `tatev.test.js` zdaj zahteva vsaj 15 imen.

## Dodelava 21. 12. 2026 (biketraveler): lega predmetov, odcepi, drobni predmeti

- **Napaka v legi**: `tools/tatev/extra.json` je bil zapisan že od štartne črte, `build.py` pa je izhodišče odštel še enkrat, zato so bili hiše, poti, gozd, polja, daljnovodi, tabla in kavarna ~200 m od prave lege. Datoteka je na novo iz OSM v pravem okviru; `build.py` zdaj primerja hiše z `tatev.json` in se ob drugem okviru ustavi (`frame_check`).
- **Odcepi** (`stranske`, `tools/cesta/izvoz.py`): 14 krakov, vsi kolovozi razen neuvrščene ceste pri 2745 m.
- **Ruševine** (`def.bld`, vrsta 3): `building=ruins` in ruševine Cakuta kot nizki podrti zidovi brez strehe; višina zidov (0,5–2,5 m) je ocena. Cakuta nima več kapelice z rdečimi stebri.
- **Drevoredi** (`natural=tree_row`, trije): drevo na ~7 m; razmik je ocena. **Grmičevje** (`natural=scrub`) v rabi tal.
- **Pri Hudičevem mostu in ob cesti**: parkirišče po obrisu OSM (2554 m, desno; podlaga v OSM ni zapisana, zato pesek brez črt), ograja nad sotesko (2235 m), stranišče (2505 m), kažipot brez napisa (2448 m), pitnik (4376 m).
- Zmogljivost (telefon, NIZKA): 171 klicev na sliko, največ 210 (prej 170 / 208), 386 tisoč oglišč, največ 457 (prej 371 / 456).
- Vir: svež izvleček OpenStreetMap (ODbL, api.openstreetmap.org), 21. 12. 2026.

## Dodelava 23. 12. 2026 (partyslo): po popisu na 200 m (#2098)

Veja `dodelava/tatev-odgovori` nad `realizem-popravek/tatev` (#1838). Os, širina in višine ceste ter fizika so enake; skupni graditelj ima vse novo za zastavicami, ki jih vklopi samo `KR.tatev`.

- **Svetle plošče ob cesti** (~1,27 km): pas med asfaltom in ograjo ima barvo tal, krona zidu je samo ozek rob ob ograji.
- **Daljnovoda** (`def.power`): stebri in žice stojijo po OSM. Trije stebri tik ob cesti (4 D, 3966 D, 4221 D) so prestavljeni za pregrado; oblika in višina stebrov po napetosti sta približek.
- **Hudičev most, 2400–2700 m**: reka teče po zglajeni strugi s prodnatim bregom in štirimi skalami iz OSM; ustji jame iz nizkih kamnov namesto lebdečih balvanov; parkirišče ima gladek rob (stebričkov ni ne v kodi ne v OSM); dovoz z asfaltom po OSM (samo videz, pregrada ostane).
- **Melišča** (`def.scree`, OSM `natural=scree`): 1071 D, 6119–6160 L in 6814–6853 L imajo golo podlago in drobno kamenje namesto trave in gozda.
- **Raba tal**: brez »pozidanega« od lastnega asfalta (92 celic do 24 m od osi) in brez dreves na 159 celicah po 16 m, kjer jih nimata ne OSM ne WorldCover. Vzrok drugih: `tools/proga-podatki.py` nesklenjen obroč gozda zapre z ravno črto; orodje je skupno in ni spremenjeno, popravek je v `extra.json` (`clear`).
- **Drevoreda** pri 5256–5404 L in 5286–5344 D sta spet vrsti: drevesa preblizu ceste stojijo tik za pregrado (približek).
- **Omejitev**: `lc`, `scree` in `clear` so zapisani neposredno v podatke proge; `tools/kratke/build.py` je usklajen, a z njim proga še ni bila na novo izpisana.
- **Ostane**: grape in strmina pobočij (#2102); ograje in izpuščene hiše (#2119); okna hiš, redkejši gozd pri 2000–2600 m in odprta pregrada ob dovozu so vprašanja za uporabnika.
- Vir: OpenStreetMap (ODbL, api.openstreetmap.org), 23. 12. 2026; ESA WorldCover 2021.

**Drugi krog** (48 mest, kamera za avtom, iste lege pred in potem; `docs/slike/realizem/tatev-<m>m-pred|po.webp`). Ocena odseka je najnižja od ceste, predmetov, stavb ter rastja in tal (5 = kot v virih, 4 = manjša odstopanja, 3 = vidna napaka):

| Odseki (m) | Ocena | Razlog pod 4 |
|---|---|---|
| 0–400, 600–2000 | 4 | |
| 400–600 | 3 | grapi 540, 555 D manjkata (#2102) |
| 2000–2400 | 3 | viri o gozdu se razhajajo (vprašanje); pot 2060 D se konča odrezano; stena 2235 D je kup skal |
| 2400–2800 | 3 | hiše brez oken (vprašanje), stene kot kupi skal |
| 2800–4000 | 4 | |
| 4000–4400 | 3 | grape 4119–4176 L manjkajo (#2102); OSM in WorldCover se pri drevju razhajata |
| 4400–6600 | 4 | |
| 6600–6800 | 3 | grapa 6749 D manjka (#2102) |
| 6800–7200 | 4 | |

- Zmogljivost (telefon, NIZKA): 175 klicev na sliko, največ 215 (prej 171 / 210), 424 tisoč oglišč, največ 486 (prej 386 / 457). Druga proga istega graditelja (Mapileng) je enaka referenci.

## Druga faza, 23. 12. 2026 (partyslo, B369)

Veja `dodelava/tatev-faza-2` nad `dodelava/tatev-odgovori`. Vsa proga s kamero za avtom na vsakih 100 m (72 mest), primerjana z OSM in javnim višinskim modelom. Os, širina, višine ceste in fizika so enake.

**Popravljeno** (slike `docs/slike/realizem/tatev-<m>m-pred|po.webp`):

- **Raztrgana rjava tla ob vznožju zidov in med kraki serpentin** (500, 2900–3500, 3900, 4300–4600, 5400, 5800, 6100, 6400 m): polica ob zidu je imela stalno rjavo barvo, zunanji rob bankine pa svojo, zato se je na 5-metrski mreži terena videla kot zobci. Zdaj imata barvo tal (`footSoil`, vklopi jo samo `KR.tatev`). Slike 500, 2900, 3200, 4500, 5400, 6100.
- **Podstavki stebrov daljnovoda** (`krPower`, uporablja ga samo Tatev): prosto mesto se išče za vse štiri podstavke, ne samo za sredino. Premaknila sta se stebra pri 3966 D (najbližji vogal zdaj 1,04 m za ograjo, prej 0,05) in pri 4221 D (0,68 m, prej 0,26); steber pri 4 D je že stal prosto (1,41 m prej in potem), zato par slik pri 0 m popravka ne pokaže.

**Preverjeno, brez popravka:**

- Os ceste proti OSM: povprečno 0,5 m, največ 2,6 m (445 točk). Skale 2516 D in 2587 D ter vrsti dreves 5323 L in 5350 D so v podatkih na mestih iz OSM.
- Višina ceste proti Terrain Tiles (72 mest, stalni odmik −1,4 m izločen): povprečno 3,8 m. Edino mesto nad 12 m je 2600 m (+14 m), konica serpentine pod steno v soteski, kjer groba mreža modela stene ne loči; višine ceste niso spremenjene.

**Vprašanja za uporabnika** (poleg že odprtih: okna hiš, redkejši gozd 2000–2600 m, odprta pregrada ob dovozu):

1. **Konci stranskih poti**: vseh 14 je po skupnem pravilu (`tools/cesta/izvoz.py`) dolgih 64 m in se konča s temnim odrezanim robom, v OSM pa gredo naprej. Najbolj se vidi pri 1200, 1600 in 2060 m. Podaljšamo kolovoze po OSM ali samo omehčamo konec? Oboje je sprememba skupnega dela za vse proge. Slika `tatev-1200m-vprasanje.webp`.
2. **Drevored 2707–2733 D** (OSM `way 783230314`): stoji med glavno in stransko cesto, v igri pa je tam vozna bankina, tik za ograjo pa stranska cesta. Od petih dreves v podatkih se izriše eno. Ostane tako ali pregrado tam primaknemo k cesti (to spremeni vožnjo)? Slika `tatev-2700m-vprasanje.webp`.

- Zmogljivost (telefon, NIZKA): 175 klicev na sliko, največ 215; 424 tisoč oglišč, največ 486 (enako kot prej).
- Vir: OpenStreetMap (ODbL, api.openstreetmap.org), 23. 12. 2026; Terrain Tiles (AWS Open Data), samo za primerjavo višin.

## Tretja faza, 23. 12. 2026 (biketraveler, K22)

Veja `dodelava/tatev-faza-3` nad `zbirna/faza-2-2312`. Izvedeni odgovori s strani Odločitve (kartice 303–307). Os, širina in višine ceste so enake (zgoščena vrednost višin pred in potem ista); fizika vožnje ni spremenjena. Slike pred/po (kamera za avtom): `docs/slike/tatev-faza-3/tatev-<m>m-pred-po.webp`.

- **303, konci poti (odgovor 3: podaljšamo po zemljevidu)**: 13 od 14 stranskih poti gre naprej po svoji poti iz OSM (387 točk, prej 109): do konca poti, do križišča z drugo potjo, nazaj do 14 m od te ceste ali največ 350 m (meja 350 m je **ocena brez vira**: do kod se pot vidi s ceste). Dolžine: 1141 D 99 m (križišče), 1141 L 350, 1290 L 81 (konec), 1290 D 74 (križišče), 1450 L 249 (konec), 1661 L 350, 2075 D 350, 2157 L 334 (nazaj ob cesti; vrstica gre **delno po OSM `highway=path`**, torej po stezi in ne samo po kolovozu, narisana pa je kot druge stranske poti), 2518 L 64 (enako, takoj nazaj ob cesti), 2745 D, 3037 D, 4332 D, 4456 D, 4723 D po 350. Vrstice so vpisane ročno: `tools/cesta/izvoz.py --vpisi` bi jih spet odrezal na 64 m. Ob daljših poteh je manj rastja (dreves 6900, prej 6936; grmov 7104, prej 7145), razpored rastja ob progi se je zato premešal (popravljeno, glej »Popravek po pregledu«).
- **304, hiše (odgovor 2: okna in vrata)**: stikalo `okna` samo v `KR.tatev.house`: okno 1,2 × 1,3 m na vsakih ~3,5 m na vseh štirih stenah in v vsakem nadstropju (razpored kot pri Mombasi), vrata 1 × 2,1 m na sredini stene proti cesti. Število hiš (40), mere, barve in strehe so enake; ruševina ostane brez. Mere, razmik in mesta oken in vrat so **ocena brez vira** (OSM jih nima).
- **305, dovoz (odgovor 3: ograjo odpremo)**: `wide: [[2530, 2548, 1, 12, 10]]` (po pregledu prehod 20 m, glej spodaj): ograja na desni gre za makadamsko parkirišče (obris iz OSM sega do ~25 m od osi; metri so **ocena** po obrisu). Avto lahko zapelje po dovozu in na parkirišče. Posledica: trije parkirani avti se ne narišejo več, ker so zdaj v voznem pasu in nimajo trka (glej vprašanje spodaj).
- **306, drevored (odgovor 2: ograjo primaknemo, pet dreves)**: `walls: [[2712, 2736, 1, 1.2, 20]]`: ograja 1,2 m za robom asfalta (odmik 1,2 m je **ocena brez vira**: v OSM črte ograje ni). Pet dreves `way 783230314` (prej eno); prvo je premaknjeno na 1,5 m za ograjo. V tretji fazi sta se izrisali samo dve (~2706 in ~2720 m desno), tri je izločilo splošno redčenje dreves ob cesti; vseh pet se izriše od popravka K56 spodaj.
- **307, gozd (odgovor 1)**: ostane kot zdaj.

**Rob trka, desna stran** (metri od osi; leva stran enaka na vsej progi, desna enaka povsod drugje):

| m po startu | prej | zdaj |
|---|---|---|
| 2522 | 14,24 | 15,49 |
| 2530–2540 | 14,3 | 26,3 |
| 2550 | 13,69 | 24,44 |
| 2700 | 14,3 | 11,03 |
| 2710 | 14,3 | 5,26 |
| 2720–2730 | 14,3 | 5,0 |
| 2740 | 14,3 | 5,97 |
| 2750 | 14,3 | 12,29 |
| 2754 | 14,27 | 14,01 |

- Zmogljivost (telefon, NIZKA): 176 klicev na sliko, največ 217 (prej 175 / 215); 428 tisoč oglišč, največ 490 (prej 424 / 486). Pod mejo ~300 / ~900 tisoč.
- Potreben golden (ni osvežen, samo `golden.yml`): za `tatev` `world` (že prej rdeč na osnovi), `perf` in vse, kar meri vožnjo ob robu trka na 2520–2560 m in 2690–2755 m (simulacija, dirke). Druge proge istega graditelja niso spremenjene (stikalo `okna` ima samo Tatev).
- Vir: OpenStreetMap (ODbL, api.openstreetmap.org), 23. 12. 2026.

### Popravek po pregledu B557, 23. 12. 2026 (biketraveler, K45)

Veja `dodelava/tatev-popravek-2312` nad `dodelava/tatev-faza-3`. Os, širina, višine in fizika vožnje enake; trije parkirani avti niso spremenjeni (vprašanje spodaj ostane odprto).

- **Ograja pri ~2520 m**: prehod razširitve je dolg 20 m namesto 10 (`wide: [[2530, 2548, 1, 12, 20]]`), ograja gre ven v blagem loku namesto v ostrem cikcaku (največji odklon ~42° namesto ~61°). Rob trka na desni se zato spremeni samo na prehodih 2512–2528 m in 2550–2566 m (tam je do ~6,5 m bolj zunaj kot v tretji fazi); na 2530–2548 m in drugod je enak.
- **Rastje**: drevesa in grmi iz mreže so že prej imeli stalna mesta. Po celi progi so se premešale **jase z živalmi** (`js/world-zivali.js`), ki drevesa izrežejo: vse so jemale en zaporedni naključni tok, zato je vsaka sprememba ob cesti premaknila vse jase za njo. Tatev ima zdaj `zivali.tok`: koraki ob cesti imajo svoj tok, vsak korak svojega po zaporedni številki. Sprememba ob cesti premakne samo jase ob njej. Preverjeno z isto kodo in stikalom nad stanjem pred tretjo fazo in po njej (K56, VISOKA): drevesa in grmi iz mreže se razlikujejo samo na 1190–4990 m ob podaljšanih poteh, razširitvi in drevoredu (159 mest), od 4990 m do cilja nobeno; od jas se premakne ena (2058 L → 2068 D). Prejšnja trditev »od 4840 m do cilja nobene« ni držala za skale ob cesti, ki so se še premešale po celi progi (popravek K56 spodaj). Druge proge stikala nimajo in so enake.
- **Omejitev**: mest jas pred tretjo fazo ni mogoče vrniti točno, ker je bil stari tok odvisen od vsega pred jaso; jase na Tatevu so zato enkrat na novih mestih, odslej pa stalne. Število se je s tem spremenilo (ni enako kot prej): na VISOKI 26 → 19 mest (skupin živali 19 → 16, živali 42 → 33, panjev 7 → 3), na NIZKI 15 → 13 mest (skupin 9 → 8, živali 15 → 29, panjev 6 → 5).
- Potreben golden kot zgoraj (samo `golden.yml`).

### Popravek po pregledu B589, 23. 12. 2026 (biketraveler, K56)

Ista veja. Os, širina, višine, rob trka in fizika vožnje enaki; parkirani avti niso spremenjeni.

- **Pet dreves (306)**: pet dreves drevoreda ima v `def.trees` oznako `2`: posadijo se ne glede na redčenje dreves ob cesti (`IChunks.add`, `js/world.js`). Na NIZKI in VISOKI se izriše vseh pet (2706, 2714, 2720, 2726 in 2732 m desno, 6,5–14,1 m od osi; prej dve). Oznako ima samo teh pet dreves; druge proge je nimajo.
- **Skale ob cesti**: jemale so en zaporedni naključni tok (`js/world-kratke.js`), zato je vsaka izpuščena skala premaknila vse za njo. Tatev ima zdaj `rocks.tok`: vsako mesto vsake zanke (grušč, kamni ob cesti, bloki, čeri, pečine in gola skala z zemljevida) ima svoj tok po zaporedni številki mesta. Preverjeno z odtisom (mesto, velikost in zasuk vsake skale, VISOKA) nad stanjem pred tretjo fazo in po njej: s starim tokom se razlikuje 5591 vnosov po celi progi (od −196 do 7406 m), z novim 112 (3145 → 3117 skal), vsi na 1190–4754 m ob podaljšanih poteh, razširitvi in drevoredu; drugod so skale enake.
- **Omejitev** (kot pri jasah): mest skal pred tretjo fazo ni mogoče vrniti točno, ker je bil stari tok odvisen od vsega pred skalo; skale na Tatevu so zato enkrat na novih mestih (število enako: 3117), odslej pa stalne.
- Zmogljivost (844 × 390, šest mest kroga): NIZKA 175 klicev na sliko, največ 215; 426 tisoč oglišč, največ 482. VISOKA 226, največ 287; 612 tisoč, največ 708. Pod mejo ~300 / ~900 tisoč.
- Slike pred/po (kamera za avtom): veja `slike/tatev-k56`.
- Potreben golden kot zgoraj (samo `golden.yml`).

### Popravek po pregledu v igri, 23. 12. 2026 (biketraveler, K65)

Veja `popravek/faza-3-najdbe-2312`. Os, širina, višine, rob trka in fizika vožnje enaki.

- **Drevored 5228–5404 m**: vseh 38 dreves obeh vrst (26 levo, 12 desno; `natural=tree_row` iz OSM) ima v `def.trees` oznako `2`, kot pet dreves pri 2700 m (306): posadijo se ne glede na redčenje dreves ob cesti. Drevo z oznako `2`, ki je v podatkih znotraj črte pregrade, se premakne na 1,5 m za pregrado (`js/world-kratke.js`; prej ga je premik pustil manj kot 1 m za njo in je izpadlo: 8 dreves levo pri 5284–5334 m). Pet dreves pri 2700 m je na istih mestih kot prej.
- **Izriše se 32 od 38** (VISOKA; prej ~5): desno vseh 12 (5272–5350 m, 9,5–10,7 m od osi), levo 20 (5228–5354 m in 5390 m, 8,3–10,6 m od osi: 1,5 m za pregrado). **Ne izriše se 6 dreves levo**: štiri pri 5362–5382 m stojijo v izključenem območju portala CP3 (~5380 m), dve pri 5396 in 5404 m sta manj kot 1 m za pregrado ob razširitvi pred serpentino 13.
- **Vmesni časi**: opis zgoraj je imel dve kontrolni točki, v igri in v `cps` so tri; popravljen je opis.
- Potreben golden (samo `golden.yml`): drevored je na posnetkih okoli 5230–5400 m.

**Vprašanje za uporabnika**: parkirani avti na odprtem parkirišču (2530–2550 D). Zdaj jih ni. Jih vrnemo kot oviro s trkom, ali ostane parkirišče prazno?

### Posodobitev proti resničnosti, 25. 12. 2026 (jure.kopac26)

Veja `proge/tatev-posodobitev-2512` nad `main`. Trasa, širina, višine ceste, rob trka, snov ograj in fizika vožnje enake.

- **Rob ceste**: rjavi pas in jarek ob asfaltu sta odstranjena, ob asfaltu je siv prod, ki se izgubi v travi (`gladekRob`, `pal.prod`).
- **Vkopi med ključi**: gladki zidovi so zdaj groba skala do 0,8 m iz lica, konca se spustita v pobočje (`bank.skala`, `bank.konec`).
- **Stene in izdanki**: stene soteske so razčlenjene v skalna rebra, na strmih pobočjih do 110 m od ceste so razpokani izdanki (`rocks.stene`, `rocks.izdanki`).
- **Pobočja**: od ~30° naprej skozi travo gledata skala in grušč (`pal.skala`).
- **Grape**: 9 grap iz OSM, do 5 m globoke, samo za pregrado (`gullies` v `js/tracks/tatev.js`).
- **Rastje ob cesti**: šopi trave in grmi v gručah do ~8 m za pregrado (`obrob`).
- **Ograje**: ali je na robu zid, se bere s terena brez grap in brez spuščenih koncev vkopov, zato `js/data/ograje.js` ostane enak.

**Viri**: OpenStreetMap, © OpenStreetMap contributors, ODbL: grape 783549776, 783549777, 819730057, 819731986–819731989, 819731997, 819731998. Prosto licencirane fotografije (Wikimedia Commons) v tej seji niso bile dosegljive, zato barva skale ni preverjena po fotografiji.

**Golden**: potreben (samo `golden.yml`): spremenjen je ves svet Tateva. Mapileng, druga proga istega graditelja, je enak referenci.

**Zmogljivost** (844 × 390, šest mest kroga, največ): NIZKA 186 klicev in 596 tisoč oglišč (prej 178 / 516), VISOKA 299 in 809 tisoč (prej 300 / 705). Pod mejo ~300 / ~900 tisoč.

**Slike**: veja `slike/tatev-2512`.

**Vprašanje za uporabnika**: barva skale in moč proda ob asfaltu, slike `moznost-1` do `moznost-3` (izvedena je prva: topla skala, močan prod).

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: cesta je široka 9 m, prej 7,6 m; sredinska črta je enaka, ograje ob razširjenih odsekih so ostale na svojem mestu, kjer je bilo prostora.

## Nov videz po virih, 26. 12. 2026 (partyslo, PR #2362)

Veja `proge/tatev-videz-2512`, združena v vejo PR #2362. Trasa, širina, višine ceste, rob trka in fizika vožnje so enaki. Videz je uporabnik potrdil 26. 12. 2026, s kamnitim zidom namesto rdeče-belih blokov; s tem za gozd ne velja več odgovor 307 (»ostane kot zdaj«).

- **Lastni graditelj**: `js/world-tatev.js` (`buildTatev`, slog `KR.tatev`); `KR.tatev` v `js/world-kratke.js` ni več v rabi. Podatki videza so v `def.videz` v `js/tracks/tatev.js`, za blokom, ki ga izpiše `tools/kratke/build.py`.
- **Tla**: barva vsakega mesta s satelita, nova tekstura trave, proda in skale; goli pas ob cesti po satelitu (večinoma do 5 m od sredine ceste), drugje trava do asfalta.
- **Skale, melišča, stene**: svetel, toplo siv kamen s satelita; vrhovi izdankov se iztečejo v travo.
- **Rastje**: višine (večinoma 5–8 m, prej 7–14 m), gostota in lega po višinah krošenj: do 2400 m skoraj golo, ob reki pas dreves, od 5500 m do cilja strnjen gozd; suha trava, brez iglavcev.
- **Hiše**: kamniti ali ometani zidovi, okna, vrata, nizke strehe iz sive pločevine; dve nadstropji samo na velikih tlorisih.
- **Zidovi ob cesti**: kamnit zid brez barve na isti legi; table s puščicami so ostale.
- **Hudičev most (2549 m)**: ustji v lehnjaku s temno odprtino, terase ob izvirih, reka teče do ustja, parkirišče brez temnih lis.
- **Samostan v daljavi**: strehi stolpov sta zdaj narisani (prej je manjkal parameter).

**Brez vira (ocena)**: videz posamezne hiše, vrsta kamna v soteski, videz zidov ob cesti in obcestni stebrički; pod mostom struga na narisanem pobočju pade za ~10 m, ker javni višinski model ozke soteske ne pokaže.

**Viri**: Copernicus Sentinel-2 L2A, mediana sedmih jasnih posnetkov, julij in avgust 2023–2025 (vsebuje spremenjene podatke Copernicus Sentinel); višine krošenj Meta in WRI, 1 m, CC BY 4.0; © OpenStreetMap contributors, ODbL. Navedba: `docs/zasluge/tatev.md`.

**Zmogljivost** (na sliko, po vsej progi, povprečno in največ): telefon NIZKA 156 klicev (195) in 455 tisoč oglišč (578), prej 151 (194) in 512 (622); VISOKA 214 (294) in 586 tisoč (786). Pod mejo ~300 / ~900 tisoč.

**Golden**: osvežen 26. 12. 2026 (`golden.yml`); spremenjen je ves svet Tateva.

## Hitrost, 29. 12. 2026 (K1166, biketraveler)

Veja `proge/tatev-hitrost-2912`; samo `js/world-tatev.js`. Videz, trasa, višine, trkalni predmeti in fizika so enaki.

- **Tla v dveh programih** (`tlaMat(true)`, `tlaRazdeli`): strmo skalo riše teksturo še od strani (dve branji več). Trikotniki, kjer skale ni ali ni strma, teh branj ne delajo več; slika je enaka, ker sta bili tam odveč. Ploščica z obojim je razrezana po robovih trikotnikov, razen če je položnih manj kot 12 odstotkov.
- **Vrstni red**: tla se na SREDNJI in VISOKI narišejo za vsem, kar jih zakriva (na NIZKI to že dela skupna koda).
- **Šopi trave**: vsaka ploskev ima štiri oglišča namesto šestih, skupine so manjše (48 m, prej 96 m), zato jih je zunaj pogleda narisanih manj.
- **Poskušeno in opuščeno** (videz se spremeni ali ni hitreje): tla brez reliefa, ostrina teksture 1, vejitve v senčilniku, obrezane ploskve šopov, izpust daljnih šopov.

**Meritve** (programsko risanje, isti stroj, samo za primerjavo; povprečje šestih mest, suho in dež):

| | ms na sliko prej → potem | mediana parov | klici risanja | oglišča |
|---|---|---|---|---|
| NIZKA | 107,4 → 99,6 | −5,0 % (36 parov) | 91–120 → 97–129 | 289–523 → 269–505 tisoč |
| SREDNJA | 248,0 → 181,8 | −28,2 % (36 parov) | 95–137 → 102–156 | 319–604 → 308–570 tisoč |
| VISOKA (štiri mesta) | 249,1 → 178,6 | −25,4 % (16 parov) | 116–180 → 121–207 | 332–736 → 309–708 tisoč |

Na NIZKI je pridobitev od mesta do mesta različna: na 2700 m nobene (40 parov, 0,1 %), na 5000 m −10,4 % (40 parov).

## Drugi krog videza, 29. 12. 2026 (K1280)

Veja `proge/tatev-videz2-2912`; samo `js/world-tatev.js`. Trasa, višine, trki in fizika se ne spremenijo. Slike (levo prej, desno potem; 1100, 5800, 6400, 6800 m): `docs/slike/tatev-videz2/suho.webp`, `docs/slike/tatev-videz2/dez.webp`.

- **Gozd nad sotesko in ob serpentinah (4000–7000 m)**: zemljevid krošenj (Meta in WRI) kaže sklenjen gozd, narisan je bil redek. Dreves in grmov je zdaj več, v sklenjenem gozdu so krošnje širše (največ 1,5-krat), pod drevesi rastejo grmi. Odprta pobočja pri vasi ostanejo redka, ker je tako tudi na zemljevidu.
- **Izdanki**: pokončne plošče na pobočju (300–2150 m) so zdaj nizke police, ki ležijo v pobočju.

Pokritost s krošnjami v odstotkih (prej → potem / zemljevid), po oddaljenosti od ceste:

| Odsek od | do 48 m | 48–110 m | 110–170 m |
|---|---|---|---|
| 4500 m | 10 → 17 / 46 | 12 → 28 / 46 | 13 → 39 / 51 |
| 6000 m | 15 → 28 / 65 | 27 → 54 / 71 | 10 → 23 / 26 |
| 6500 m | 12 → 22 / 54 | 23 → 56 / 84 | 17 → 43 / 80 |
| 7000 m | 7 → 13 / 44 | 6 → 31 / 47 | 2 → 24 / 40 |

(Pokritost je izmerjena pred popravkom K1292, spodaj; po njem ni izmerjena znova.)

Do zemljevida še manjka: ob cesti višja drevesa redči skupna koda (`js/world.js`), dlje gostoto omejuje meja oglišč.

**Zmogljivost pred popravkom K1292** (za SREDNJO in VISOKO veljajo številke na koncu razdelka; `tests/browser/perf.test.mjs`, šest mest, povprečje in največ): NIZKA 142 klicev (210), nespremenjeno, oglišča 439 (595) → 444 (598) tisoč. S povečavo 1,4 (`--h0`): SREDNJA 198 klicev (313), nespremenjeno, oglišča 558 (713) → 632 (778) tisoč; VISOKA (izmerjeno znova pri pregledu K1284) 225 (349) → 232 (353) klicev, oglišča 576 (804) → 736 (876) tisoč. Največ klicev je bilo na SREDNJI in VISOKI nad 300 že prej.

**Brez vira (ocena)**: oblika posameznega izdanka in vrsta grma. Primerjave s fotografijami ni bilo, ker zbirka prostih fotografij iz te seje ni dosegljiva.

Čas na sliko na NIZKI (`tools/cas-slike.mjs`, programsko risanje, isti stroj, dva kroga): suho 104,4 in 100,8 → 98,0 in 105,8 ms, dež 105,0 in 100,3 → 103,6 in 105,3 ms; razlika je v šumu meritve.

**Golden**: ni osvežen; `browser/world.test.mjs` na Tatevu zato javi spremenjen svet (na `main` je zelen). Spremenjeni so drevesa, izdanki, sence ob tleh in lege živali (razporejajo se po drevesih; število je enako). Po združitvi je potreben `golden.yml`.

**Pregled K1284, 29. 12. 2026**: na VISOKI je prva različica presegla mejo oglišč (šest mest: 921 tisoč; vsakih 150 m po progi: 934 tisoč na 4050 m). Več kot 110 m od ceste je zato na VISOKI dreves manj, krošnje pa so širše (največ 1,7-krat): 876 in 855 tisoč, slika na 4200 in 6400 m se spremeni za največ 0,03 %. NIZKA in SREDNJA sta enaki. Večje skupine dreves bi prihranile le 1–2 klica, oglišč pa bi bilo do 1039 tisoč.

**Popravek K1292 in pregled K1296, 29. 12. 2026**: šest mest ni zajelo najtežjega odseka (5600–6900 m), kjer je bilo na SREDNJI in VISOKI do 1,2 milijona oglišč. SREDNJA in VISOKA imata zato pod drevesi redkejše in širše grmovje, več kot 60 m od ceste redkejša in širša drevesa (največ 1,95- oziroma 2,45-krat), preprostejše krošnje od 28 oziroma 15 m za ograjo in grobo senco grmovja; VISOKA ima večje skupine rastlin. NIZKA je enaka. Neodvisna meritev pregleda: avto postavljen na vsakih 25 m (287 mest), 21 nasprotnikov v koloni pred njim, kamera za avtom, povečava 1,4, sence; `main` → prej (K1284) → zdaj:

| Stopnja | oglišča povprečno (tisoč) | oglišča največ (tisoč) | klici povprečno | klici največ |
|---|---|---|---|---|
| NIZKA | 434 → 442 → 442 | 618 → 622 → 622 | 155 → 155 → 155 | 245 → 244 → 244 |
| SREDNJA | 541 → 618 → 509 | 961 → 1198 → 897 | 202 → 202 → 204 | 329 → 329 → 328 |
| VISOKA | 546 → 681 → 542 | 904 → 1208 → 840 | 221 → 227 → 213 | 382 → 381 → 355 |

Nad 900 tisoč oglišč ni nobeno mesto. Na VISOKI je na 9 od 287 mest (4475–4550 in 6850–7025 m) klicev za 11–16 več kot na `main`, skupaj tam največ 207; oddaljenega gozda, ki jih povzroči, na `main` tam ni. Slike: `docs/slike/tatev-videz2-k1292/`.

## Brez nevidne ograje (31. 12. 2026, K1714)

Ob cesti ni več nevidne pregrade, po odločitvi uporabnika za Isuno (nevidne ograje ni, kjer je v resnici ni; avto, ki gre predaleč, se vrne na cesto).

- **Vir**: v OpenStreetMap ob H-46 ni nobene odbojne ograje, zidu ali ograje ob cesti (`barrier=guard_rail`, `wall`, `fence`); edina ograja v bližini je na razgledišču nad sotesko (way 1188874370), stran od ceste. Nevidna pregrada je bila na ~4,9 km levo in ~5,1 km desno.
- **Vrnitev na cesto** (`unfenced: [10, 0.3, 1]`, kot na progah Isuna in Killar): avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje.
- **Kar je narisano, avto še vedno ustavi** (`rock`): nizki kamniti zidci (videz, potrjen 26. 12. 2026), stebrički pred stranskimi cestami, vkopi in zidovi ceste nad progo, stebri lokov. Kar je več kot 10 m od roba asfalta (npr. za parkiriščem pri 2530 m), ni v seznamu, ker se avto vrne že prej.
- **Prepadi** (`rob`): pod cesto so navpični oporni zidovi do spodnjega zavoja (8–30 m, skupaj ~1,4 km), tam avto ne pade in ne obvisi v zraku: ko gre njegova sredina čez rob (tla 1,5 m ali več pod cesto), se takoj vrne na cesto. Daljši odseki brez zidca: levo 406–504, 2708–2806, 3054–3270, 3612–3712, 4008–4058, 4364–4418, 5842–5970 in 6508–6584 m; desno 2242–2282, 2640–2672, 2856–2924, 3334–3506, 4604–4654, 5478–5518 in 6148–6220 m.
- Obe črti zapiše `tools/tatev-ovire.mjs` iz narisanega sveta. Po spremembi terena, zidcev ali hiš ga je treba znova zagnati.
- **Omejitev**: drevesa, stebri daljnovoda in smerniki ob cesti avta ne ustavijo (smerniki se podrejo), enako kot na Isuni.
