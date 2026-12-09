# Tatev, Armenija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `tatev` (`js/tracks/tatev.js`)

**Dodelava** (28. 11. 2026, odločitev O-28-42, veja `dodelava/tatev`): v delu po merilu Pikes Peak (`docs/dodelava-prog.md`).

**Potrjena** (26. 11. 2026, ob 4.15): odsek je izbrala seja proge (naročilo uporabnika »naredi vseh 26 prog«), uporabnik ga je potrdil na strani Odločitve (kartica `proga-1097-tatev-pot`, možnost a). Prava proga, brez oznake PENDING.

Cesta H-46 v soteski reke Vorotan (pokrajina Sjunik, jug Armenije), v pravem merilu, ~7,2 km: od zahodnega roba soteske nad Halidzorjem (1215 m, 39,396° S, 46,266° V) se s tremi serpentinami spusti po pobočju na dno soteske, kjer gre čez naravni skalni most nad reko (Hudičev most, 1013 m, najnižja točka), pelje mimo toplega izvira ob reki in se po serpentinah zahodnega pobočja vzpne proti Tatevu (cilj na 1440 m); skupaj 19 ostrih ovinkov. Najbolj ovinkast kos ceste v soteski; padca čez rob ni (pravilo: samo Killarney).

- **Dirka**: tekmeci (v meniju *Opponents*), leteči start kot na vseh odprtih cestah, ena vožnja do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti; največ 70 tekmecev (za ciljem je ~260 m ozke ceste).
- **Kronometer**: sam proti uri, dve kontrolni točki z vmesnimi časi in višino, lestvica, duh in medalje (zlata 3:50, srebrna 4:01, bronasta 4:19, v dežju 4:33 / 4:47 / 5:08; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti: največ avtomobilov, kombiji, avtobusi in tovornjaki, nekaj motoristov in kolesarjev; v obe smeri.
- **Policija**: beg pred policijo, v rezultatih pobega piše »Do Tateva v …«.
- **Imena v HUD** (po vrsti, 16): Grapi, Melišče, Gozd, Ruševine Cakuta, Jama pod mostom, Hudičev most · 1.016 m, Reka Vorotan, Topli izvir, Serpentina 3 · 1.042 m, Serpentina 7 · 1.135 m, Grapa, Studenec, Drevored, Serpentina 13 · 1.296 m, Zadnja serpentina · 1.379 m, Melišča. Serpentine na pravi cesti niso oštevilčene; igra jih šteje od dna soteske (Hudičev most) navzgor po vrsti ovinkov v `curves` (2616 je prva, 6482 zadnja, 16.). V angleščini prek `js/lang.js`.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (vsakih 5 m, zglajena). Višine iz Copernicus DEM GLO-90 (GLO-30 za Armenijo ni javen; tla brez krošenj in stavb), profil zglajen; največji naklon 12,4 %. Prava cesta je ozka dvopasovnica, v igri 7,6 m.

Okolica (skupni graditelj kratkih prog `buildKratke` v `js/world-kratke.js`, slog `KR.tatev`):

- **Soteska**: suha poletna trava slamnate barve, grmičevje in skupine listavcev na policah in ob potokih, sipari pod skalnimi stenami, skale in balvani (raba tal iz ESA WorldCover 2021 in OpenStreetMap, barve po rabi tal in naklonu).
- **Cesta**: asfalt s črtkano belo sredinsko črto, nizki kamniti parapeti, kjer teren pada (rdeči in beli okoli serpentin), podporni zidovi pod zgornjimi kraki serpentin.
- **Ob cesti**: ruševine nad sotesko (generično svetišče, ~80 m nad cesto), kavarna ob cesti, informacijska tabla (lega iz OpenStreetMap; generično, brez imen), redke hiše; nekaj gledalcev pri skalnem mostu.
- **Obzorje**: onstran pasu ob cesti pravi teren ~12 km naokoli (Copernicus DEM, mreža 300 m).
- **Dirka**: portali z napisi v armenščini in angleščini (ՄԵԿՆԱՐԿ · START, ԱՎԱՐՏ · FINISH, ՏԱԹԵՎ · TATEV, ՈՐՈՏԱՆԻ ԿԻՐՃ · Հ-46), table krajev in opozorila (Tatev, Halidzor, Goris, Devil's Bridge, Vorotan, nevarni ovinki, vozi počasi, Հ-46); samo zemljepisna imena in splošne besede.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model) in splošnem poznavanju kraja, brez Google Maps, Google Earth ali Street View.
- **Približki**: drevesa, grmičevje in skale so razporejeni po rabi tal in naklonu, ne po resničnih legah; svetišče, kavarna in hiše so generični. Topli izvir in skalni most nimata svojih modelov (samo imeni v HUD in tabli).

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

- **Hudičev most** (naravni kamniti most, d 2549): reka Vorotan po OSM do obeh ustij jame pod cesto (gorvodno 13 točk, dolvodno 21), gladina na strugi, nikoli nad bregom; temni ustji v lehnjaku (kremast in rjast, usedline toplih izvirov) in nad njima skala mostu; dva topla izvira (OSM `natural=spring`) kot majhne lehnjakove terase ob vodi. Vodo zvok okolja sliši kot reko (`rapids`).
- **Samostan na skali** (izven 60 m, nad ciljem): tlorisi cerkva, stavb in obzidja iz OSM, v daljni pokrajini (`irFar`) na pomolu; višine ocena (glavna cerkev 14 m z bobnom in stožcem, manjša 7 m, stavbe 6 m, obzidje 8 m).
- **Žičnica čez sotesko**: črta, obe postaji in štirje stebri iz OSM (ime v OSM je blagovna znamka, zato brez imena); višina stebrov 40 m in barva kabin (svetlo siva) sta oceni; dve nosilni vrvi 8 m narazen s povesom, dve kabini na dolgem razponu.
- **Prelet** (`fly`): START, Ruševine Cakuta, Hudičev most, Grapa, Drevored, Zadnja serpentina, CILJ (imena iz HUD, prevedena v `js/lang.js`).
- **Zvok**: `js/sfx-okolje.js`, `PLACE.tatev` = 39,39° s. š., 1.013 m (najnižja točka pri mostu); reka iz vode v soteski.
- **Številke 19 serpentin** (9. 12., popravljeno po virih): prava cesta tablic s številkami nima (OSM na H-46 nima nobenega znaka s številko, samo pohodniške kažipote in table), zato so tablice ob cesti iz 8. 12. odstranjene. Številka je v HUD kronometra kot pri Pikes Peaku: »OVINEK n/19« (`turnNos`, vseh 19 od starta po vrsti, šteje se ob temenu); imena »Serpentina N« v HUD ostanejo štetje vzpona od reke. Tabla »upočasni« spet stoji pred prvo serpentino vzpona v imenih (Serpentina 3, d 2828), ne pred Serpentino 13. Slika pred/po: `docs/kanali/slike/partyslo/tatev-brez-tablic-3870m-pred-po.webp` (0,03 % pik).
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
