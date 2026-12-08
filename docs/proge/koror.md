# Koror, Palau (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `koror` (`js/tracks/koror.js`)

Glavna cesta z južnega roba otoka Babeldaob čez most na otok Koror, ob laguni po nasipih in čez gozdnati grič do vzhodnega roba mesta Koror, v pravem merilu. Proga se začne nad mostom (~5 m, 7,3640° S, 134,5082° V), čez most in nasipe ostane tik nad morjem (najnižje ~2,5 m), nato se vzpne čez gozdnati grič do mesta (~56 m, 7,3445° S, 134,4948° V): 3,30 km, 246 °/km, 70 % ravnin (most in nasipi), brez lasnic, najostrejši ovinki na griču. Za ciljem cesta pelje še ~190 m. Desni promet. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Savusavuju):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 90), start nad mostom (štartna mreža za črto), čez most in nasipe ob laguni in vzpon do mesta. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 1:20, srebrna 1:25, bronasta 1:30, v dežju 1:38 / 1:43 / 1:50; pozimi 1:32 / 1:37 / 1:43, v snegu 1:52 / 1:58 / 2:06; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji, tovornjaki; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do Kororja. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Kororja v …«.
- **Imena pod uro**: Most čez kanal, Nasipi ob laguni, Otoček z gozdom, Mangrove v plitvini, Levi ob laguni, Gozdnati grič, Desni na klancu (najostrejši ovinek, ~70°), Zgornji desni in Koror na cilju; komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu.
- **Prelet proge** (`def.fly`, `Render.pkFly`, kot Pikes Peak in Katu-Jaryk): pred kronometrom (ob startu iz menija) TV kamera v 11,5 s preleti progo od starta čez most, nad nasipi in mangrovami v laguni ter nad gozdnatim gričem do cilja, z napisi START, Most čez kanal, Nasipi ob laguni, Mangrove v plitvini, Gozdnati grič in CILJ (z višino). Preskok s tipko ali dotikom.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 10 m, da je prostora za tekmece. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, glajenje, največ 12 %); most je v višinah poravnan (`mostovi` v `tools/proga/proge.json`).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.koror`, tropski kot Savusavu):

- **Laguna**: morje okoli otokov (`def.sea`: ravnina morja na višini 0, dno pod njo; `P.sea` v `js/world-vrsic.js`, teren v `js/world-caracoles.js`). V morju ne stojijo hiše, skale, drevesa ali gledalci (`inSea` v `js/world-prelaz.js`). Galebi in šum valov.
- **Otoček in mangrove** (`js/world-koror.js`, lasten graditelj prek `L.extra`, samo grafika): gozdnati otoček severno od nasipa (~3,2 ha, obala iz OpenStreetMap, tla iz Copernicus DEM, gozd in mangrove iz ESA WorldCover 2021, višina krošenj ETH 2020): blaten rob, mangrove z oporniki po obodu, gozd z debli ob obali; ob cesti so tla položena k cesti (do ~20 m). V plitvini levo od ceste pri 1300–1450 m in 2000 m (50–400 m od ceste) sestoji mangrov na korenikah. Predpostavke: obala 0,35 m nad morjem, tla se dvignejo na višino modela v prvih 14 m, barve po rabi tal. Ni narisano: dva grebena, ki ju WorldCover kaže kot vodo. Obremenitev: +2 klica in +16 tisoč oglišč samo v vzorcu ob startu, drugi vzorci kot na `main`.
- **Most in nasipi**: ob mostu in nasipih nizek zid in jeklena ograja, takoj za njima morsko dno (`def.bridges`, `P.brS`).
- **Tropski gozd**: vlažen tropski gozd na griču, palme in grmovje, trava ob cesti (raba tal iz ESA WorldCover in naklonov višinskega modela). Barve tal so iz satelitskega posnetka Sentinel-2 (24. 4. 2023). Brez snega, brez ovc in brez predora.
- **Stavbe**: hiše s štirikapnimi strehami (vseh 8 stavb z oznako `roof:shape` v OSM v Kororju ima `hipped`) iz valovite pločevine (gola, rdeča, modra, zelena), obrisi iz OpenStreetMap (~60 stavb do 60 m od ceste, brez imen in napisov), gostejše na robu mesta.
- **Obzorje** (`js/world-koror.js`, podatki `tools/koror-obzorje.py`): otoki okoli Kororja do 12 km po površju Copernicus DEM GLO-30: mreža 100 m do 5 km od sredine proge (Rock Islands južno od Kororja, Malakal, Ngerekebesang, jug Babeldaoba), 200 m do 12 km (griči Babeldaoba, otoki južneje), odprto morje v ploskvah 200 in 800 m. Ena mreža v istem klicu risanja kot prej skupni daljni pogled (mreža 250 m, na kateri so bili Rock Islands le vozlišče ali dve): 11 tisoč oglišč namesto 5 tisoč. Mreža se za kamero premakne vsake 4 m (ne vsako sličico). Kamera za avtom med vožnjo obzorja nima v kadru (gleda navzdol na cesto); vidno je v foto načinu in v ponovitvi. Predpostavke (po očesu, brez vira): barva daljnega morja in megla (morje skoraj v barvi megle, otoki 16–76 % z razdaljo: vlažen tropski zrak); globine morja niso uporabljene.
- **Živali in predmeti** (`def.zivali`, `js/world-zivali.js`): čaplje (na obalah lagune pacifiška obrežna čaplja v beli obliki in kravja čaplja; seznam ptic Palaua, Avibase), proste kokoši okoli hiš. Predmetov ob jasah ni (zanje ni javnega vira). Jelenov in opic ni (makaki na Palauu živijo samo na Angaurju). Nobena žival ne stoji v laguni (`dry`). Predpostavka: razporeditev po gozdnih jasah in odprtem svetu ob cesti, ne po resničnih legah.
- **Cesta**: rumena prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena), od sonca in soli zbledel asfalt s krpami; jeklene varnostne ograje, kjer teren pada; nobenih imen podjetij ali znakov služb.
- **Izletna cona** (`docs/proge-po-drzavah.md`): ograja, zid ali prepad do 3 m od roba asfalta na 0 % dolžine (v igri; povprečno 5,7 m do roba proge). Rob proge avto ustavi, zato ne pade čez rob ali v morje (pravilo »Padec čez rob samo na Killarju«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo KOROR (pod njo PALAU), transparent KOROR · PALAU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Približki**: most čez kanal je narisan kot nasip z zidovi in ograjami (brez stebrov in razpona nad vodo). Drevesa, palme, grmovje, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Hiše so generične.
- **Pravno**: samo zemljepisna imena (Koror, Babeldaob, Palau); brez imen mostu, hotelov, trgovin, pristanišč in oseb.

## Ob cesti

Priključki stranskih ulic in dovozov, samo za videz (paket E: `stranske` v `js/tracks/koror.js`, `World.cesta.stranske`, `tools/cesta/izvoz.py`, `docs/realizem/paket-e.md`; potek in razred iz OpenStreetMap):

- **Kateri**: 10 priključkov med startom in ciljem: 9 dovozov (3,6 m) in ena ulica (5,2 m), trak 34–64 m od roba asfalta po poteku s karte; 7 na levi strani. Širina gre po razredu, ker OpenStreetMap tu nima širin.
- **Ob ustju**: ograja in robna črta glavne ceste sta čez ustje prekinjeni, čez odprtino stoji vrsta oranžnih stebričkov (količkov), konec traku zbledi v tla.
- **Površina**: ulica je v tonu asfalta glavne ceste, dovozi so svetel makadam (nobena od poti v OpenStreetMap nima oznake `surface`: predpostavka).
- **Samo grafika**: teren, cesta, njen nevidni rob in vožnja so nespremenjeni (namenoma ne `def.sideRoads`); priključki niso vozni.
- **Odločitev uporabnika 24. 11. 2026**: samo priključki s količki. Ulic in dovozov v celi dolžini kot makadam (11 poti iz OSM, prej v ločeni datoteki obcestja) ni več.
- **Zmogljivost**: na telefonu 148 klicev risanja na sliko (največ 170) in 365 tisoč oglišč (največ 571 tisoč) (`tests/golden/perf.json`); z ulicami v celi dolžini 149 klicev in 370 tisoč oglišč (največ 581 tisoč). Svet ima 1793 mrež kot prej in 26 tisoč oglišč manj (903 tisoč).

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py koror --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.
