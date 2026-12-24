# Koror, Palau (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `koror` (`js/tracks/koror.js`)

Glavna cesta z južnega roba otoka Babeldaob čez most na otok Koror, ob laguni po nasipih, čez gozdnati grič in pod vrhom Tuker v vzhodni del mesta Koror, v pravem merilu. Proga se začne nad mostom (~5 m, 7,3640° severne širine, 134,5082° V), čez most in nasipe ostane tik nad morjem (najnižje ~2,5 m), nato se vzpne čez gozdnati grič do roba mesta (~56 m pri 3,2 km), po glavni cesti skozi vzhodni del mesta na sedlo pod vrhom Tuker (~67 m) in malo navzdol do cilja (~62 m, 7,3454° severne širine, 134,4904° V): 3,80 km, 234 °/km, 70 % ravnin (most in nasipi), brez lasnic, najostrejši ovinki na griču. Za ciljem cesta pelje še ~190 m. Desni promet. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Savusavuju):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 90), start nad mostom (štartna mreža za črto), čez most in nasipe ob laguni in vzpon do mesta. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 1:31, srebrna 1:36, bronasta 1:43, v dežju 1:48 / 1:53 / 2:02; pozimi 1:45 / 1:50 / 1:58, v snegu 2:08 / 2:14 / 2:24; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji, tovornjaki; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do Kororja. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Kororja v …«.
- **Imena pod uro**: Most čez kanal, Nasipi ob laguni, Otoček z gozdom, Mangrove v plitvini, Levi ob laguni, Gozdnati grič, Desni na klancu (najostrejši ovinek, ~70°), Zgornji desni, Koror (rob mesta pri 3,2 km) in Tuker na cilju (vrh ~58 m od roba ceste, 62 m od sredine; cesta gre čez njegovo sedlo pri ~3,7 km); komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu.
- **Prelet proge** (`def.fly`, `Render.pkFly`, kot Pikes Peak in Katu-Jaryk): pred kronometrom (ob startu iz menija) TV kamera v 11,5 s preleti progo od starta čez most, nad nasipi in mangrovami v laguni ter nad gozdnatim gričem in mestom do cilja, z napisi START, Most čez kanal, Nasipi ob laguni, Mangrove v plitvini, Gozdnati grič, Koror in CILJ (z višino). Preskok s tipko ali dotikom.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 10 m, da je prostora za tekmece. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, glajenje, največ 12 %); most je v višinah poravnan (`mostovi` v `tools/proga/proge.json`).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.koror`, tropski kot Savusavu):

- **Laguna**: morje okoli otokov (`def.sea`: ravnina morja na višini 0, dno pod njo; `P.sea` v `js/world-vrsic.js`, teren v `js/world-caracoles.js`). V morju ne stojijo hiše, skale, drevesa ali gledalci (`inSea` v `js/world-prelaz.js`). Galebi in šum valov.
- **Otoček in mangrove** (`js/world-koror.js`, lasten graditelj prek `L.extra`, samo grafika): gozdnati otoček ob nasipu pri 1,21–1,37 km (~3,2 ha, obala iz OpenStreetMap, tla iz Copernicus DEM, gozd in mangrove iz ESA WorldCover 2021, višina krošenj ETH 2020): blaten rob, mangrove z oporniki po obodu, gozd z debli ob obali; kjer ima igra svoja tla ob cesti, se otoček spusti podnje. Sestoji mangrov na korenikah stojijo v plitvini in na nizkem obrežju (večinoma levo od ceste pri 1,5–2,2 km). GLO-30 je model površja, zato so tla pod mangrovami v njem 3–8 m nad morjem (krošnje); teren igre je ostal tak, sestoji stojijo na njem. Popravek 23. 12. 2026: legi otočka in obzorja sta bili za ~250 m zamaknjeni. Predpostavke: obala 0,35 m nad morjem, tla se dvignejo na višino modela v prvih 14 m, barve po rabi tal. Ni narisano: greben, ki ga WorldCover kaže kot vodo (plitvina, pod 0,7 m).
- **Mali otoček ob nasipu** (1,04–1,08 km levo, ~0,5 ha; 23. 12. 2026): prej je bilo tam odprto morje. Obala (758158356, `place=islet`), dovozna pot (655299344) in grmovje (655299343) iz OpenStreetMap; Copernicus DEM ima na bližnjem delu 1,2–1,4 m, karta krošenj (Meta / WRI, 1 m) rastje 1–10 m. WorldCover (10 m) kaže tam vodo; prevladajo trije drugi viri. Predpostavke: rob 0,35 m in tla 1,4 m nad morjem, peščen pas ob vodi, oblika in gostota grmov, višina 1,2 m, kjer karta krošenj nima podatka.
- **Industrijske hale** (`SHEDS` v `js/world-koror.js`, izbira uporabnika 23. 12. 2026, možnost 1): 14 velikih stavb v območjih `landuse=industrial` iz OpenStreetMap (ob startu in desno pri 1,5–2,0 km): svetle stene, velika vrata, nizka pločevinasta streha. Tlorisi so iz OpenStreetMap; višina sten (4,6 m), naklon strehe, mere in lega vrat so predpostavke. Velika stavba levo pri ~50 m ni v takem območju, zato je ostala hiša.
- **Hiše ob cesti**: 12 stavb, ki jih je razširjena cesta igre prej izrinila, je zdaj narisanih, odmaknjenih od ceste za največ 10 m.
- **Trava** (izbira uporabnika 23. 12. 2026, možnost 2): svetlo zelena, tudi med hišami in v parku ob mostu.
- **Most in nasipi**: ob nasipih nizek zid in jeklena ograja, takoj za njima morsko dno (`def.bridges`, `P.brS`); pod voziščem mostu je od 23. 12. 2026 morsko dno namesto nazobčanega roba tal ob ograji (`openBridge` v `js/world-koror.js`).
- **Most čez kanal** (`js/world-koror-most.js`, samo grafika; 254–665 m za startom): betonski most s poševnimi zategami in tremi razponi 82 + 247 + 82 m (odprt 2002; Structurae, Wikipedia, J-STAGE: samo številke). OpenStreetMap: pot 23035099, `bridge=yes`, 425 m, asfalt, `lit=yes`; obala jo seka 97 in 325 m od severnega konca, zato je med njima globoka voda, pilona pa stojita ob robu vode (336 in 583 m). Narisano: tlakovan pas z regami namesto travnate bankine, betonski venec pod jekleno ograjo, zunanji rob nosilca, dva para stebrov, 72 zateg, svetilke. Predpostavke: stebri 27 m nad voziščem (2 × 3 m), po 9 zateg na stran, nosilec 3,2 m, lega svetilk, barve; pas je širši kot v resnici, ker sta širša tudi cesta in rob proge v igri. Fotografije niso bile dosegljive. Slika prej in potem (420 in 640 m): `docs/slike/koror-most-pred-po.webp`. Rob proge, ograja in vožnja so isti.
- **Park in obala ob mostu** (`js/world-realizem15-koror.js`, samo grafika; 21. 12. 2026): višinski model in most dasta tam morje, zato obala do takrat ni bila narisana (predmeti parka so bili za ~15 m zamaknjeni in v laguni). Zdaj po OpenStreetMap: tla parka (obala 23715425, ob 0,55–0,68 km in naprej ob nasipu) in južni konec Babeldaoba pri mostu (0,13–0,34 km), dovozne poti v parku, šest odprtih paviljonov na svojih obrisih (`shelter_type=gazebo`), tri hiše, šest miz za piknik, fitnes naprava, stranišče in prha. Ena hiša, eno stranišče in dve prhi bi stali na igrini širši cesti ali tik ob njej in niso narisani. Predpostavke: tla 1,4 m nad morjem, trava, oblika paviljonov in opreme, barve streh; dreves v parku ni (v OSM niso vrisana).
- **Tropski gozd**: vlažen tropski gozd na griču, palme in grmovje, trava ob cesti (raba tal iz ESA WorldCover in naklonov višinskega modela). Barve tal so iz satelitskega posnetka Sentinel-2 (24. 4. 2023). Brez ovc in brez predora.
- **Vreme**: pozimi brez snega (`noSnow` v `js/world-koror.js` kot pri Chapmanu; Palau leži na 7,3° severne širine ob morju, najnižje povprečne temperature ~24 °C; zimski oprijem avtov ostane igrin). Verjetnost dežja 0,45 (`rainP`): na Palauu dežuje ~4 dni od 5 (~3200–4200 mm na leto, podnebna povprečja 1990–2020), večinoma kratke močne plohe, zato dirka manj pogosto mokra kot dan.
- **Stavbe**: hiše s štirikapnimi strehami (vseh 8 stavb z oznako `roof:shape` v OSM v Kororju ima `hipped`) iz valovite pločevine (gola, rdeča, modra, zelena), obrisi iz OpenStreetMap (~60 stavb do 60 m od ceste, brez imen in napisov), gostejše na robu mesta.
- **Obzorje** (`js/world-koror.js`, podatki `tools/koror-obzorje.py`): otoki okoli Kororja do 12 km po površju Copernicus DEM GLO-30: mreža 100 m do 5 km od sredine proge (Rock Islands južno od Kororja, Malakal, Ngerekebesang, jug Babeldaoba), 200 m do 12 km (griči Babeldaoba, otoki južneje), odprto morje v ploskvah 200 in 800 m. Ena mreža v istem klicu risanja kot prej skupni daljni pogled (mreža 250 m, na kateri so bili Rock Islands le vozlišče ali dve): 11 tisoč oglišč namesto 5 tisoč. Mreža se za kamero premakne vsake 4 m (ne vsako sličico). Kamera za avtom med vožnjo obzorja nima v kadru (gleda navzdol na cesto); vidno je v foto načinu in v ponovitvi. Predpostavke (po očesu, brez vira): barva daljnega morja in megla (morje skoraj v barvi megle, otoki 16–76 % z razdaljo: vlažen tropski zrak); globine morja niso uporabljene.
- **Živali in predmeti** (`def.zivali`, `js/world-zivali.js`): čaplje (na obalah lagune pacifiška obrežna čaplja v beli obliki in kravja čaplja; seznam ptic Palaua, Avibase), proste kokoši okoli hiš. Predmetov ob jasah ni (zanje ni javnega vira). Jelenov in opic ni (makaki na Palauu živijo samo na Angaurju). Nobena žival ne stoji v laguni (`dry`). Predpostavka: razporeditev po gozdnih jasah in odprtem svetu ob cesti, ne po resničnih legah.
- **Zvok okolja** (`js/sfx-okolje.js`, PLACE): Koror nima zapisa v GEO, zato zemljepisna širina 7,35° (severna) in najnižja točka ~3 m (nasipi, Copernicus GLO-30): tropsko podnebje (škržati in črički v polni meri) namesto privzetih 45° in 327 m. Zvonov ni (`BELLS koror: []`): po OSM (9. 12. 2026) v 600 m ni cerkve in v 400 m ni naselja; najbližji zaselek Ngerbodel je 433 m od ceste pri 2,4 km. Vrh Tibedul (131 m od ceste pri ~3 km) je dlje od 60 m in ni zanimivost.
- **Cesta**: rumena prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena), od sonca in soli zbledel asfalt s krpami; jeklene varnostne ograje, kjer teren pada; nobenih imen podjetij ali znakov služb.
- **Izletna cona** (`docs/proge-po-drzavah.md`): ograja, zid ali prepad do 3 m od roba asfalta na 0 % dolžine (v igri; povprečno 5,7 m do roba proge). Rob proge avto ustavi, zato ne pade čez rob ali v morje (pravilo »Padec čez rob samo na Killarju«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo KOROR (pod njo PALAU), transparent KOROR · PALAU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Približki**: pod nosilcem mostu ostane stena do vode (vidna samo od zunaj, ne s kamero za avtom); svetilke na mostu ponoči ne svetijo. Drevesa, palme, grmovje, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Hiše so generične.
- **Pravno**: samo zemljepisna imena (Koror, Babeldaob, Palau); brez imen mostu, hotelov, trgovin, pristanišč in oseb.

## Ob cesti

Priključki stranskih ulic in dovozov, samo za videz (paket E: `stranske` v `js/tracks/koror.js`, `World.cesta.stranske`, `tools/cesta/izvoz.py`, `docs/realizem/paket-e.md`; potek in razred iz OpenStreetMap):

- **Kateri** (21. 12. 2026): 16 priključkov med 62 m po startu in 3,72 km: 11 dovozov (4,8 m) in 5 ulic (7,6 m), po poteku s karte; 9 na levi strani, 7 na desni. Ulica levo pri 3369 m ni narisana (zavije preveč poševno, v ograji zanjo ni ustja). Širina gre po razredu, ker OpenStreetMap tu nima širin.
- **Ob ustju**: ograja in robna črta glavne ceste sta čez ustje prekinjeni, čez odprtino stoji vrsta oranžnih stebričkov (količkov), konec traku zbledi v tla.
- **Površina**: ulica je v tonu asfalta glavne ceste, dovozi so svetel makadam (nobena od poti v OpenStreetMap nima oznake `surface`: predpostavka).
- **Samo grafika**: teren, cesta, njen nevidni rob in vožnja so nespremenjeni (namenoma ne `def.sideRoads`); priključki niso vozni.
- **Odločitev uporabnika 24. 11. 2026**: samo priključki s količki. Ulic in dovozov v celi dolžini kot makadam (11 poti iz OSM, prej v ločeni datoteki obcestja) ni več. Izjema od 24. 12. 2026: tri podaljšane ceste (spodaj, »Odločeno 24. 12.«).
- **Zmogljivost**: na telefonu 148 klicev risanja na sliko (največ 170) in 365 tisoč oglišč (največ 571 tisoč) (`tests/golden/perf.json`); z ulicami v celi dolžini 149 klicev in 370 tisoč oglišč (največ 581 tisoč). Svet ima 1793 mrež kot prej in 26 tisoč oglišč manj (903 tisoč).
- **Obcestje, skupina B** (odločitev 3. 12. 2026, P122; pregled 4. 12. 2026): **ni podatkov v OSM**. API OSM (`/api/0.6/map`, 6 kosov) na Main Street in mostu ima samo `lit=yes`, `lanes=2` in `surface=asphalt`: nobenih prehodov, znakov stop ali »daj prednost«, semaforjev, robnikov ali pločnikov (`sidewalk`); vira za smernike in puščice ni. Obcestje ostane, kot je.

- **Podaljšava 9. 12. 2026** (odločitev Mateja: proge pod 1:30 podaljšane na ~1:30): cilj premaknjen ~500 m naprej po isti glavni cesti (OpenStreetMap) z roba mesta čez sedlo pod vrhom Tuker v vzhodni del Kororja; začetek in prvih 3,3 km nespremenjeni (višine do 0,2 m enake). Prej 3,30 km in zlata 1:20, zdaj 3,80 km in zlata 1:31. Tuker je vrh iz OpenStreetMap (prek Overture). Pred startom proge ni bilo mogoče podaljšati (cesta se na Babeldaobu razcepi v majhno zanko).

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py koror --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

## Pregled po odsekih 200 m

23. 12. 2026, druga faza (popis na issue #1627): vožnja s kamero za avtom, posnetek vsakih 100 m, primerjava s podatki do 60 m levo in desno. Viri: OpenStreetMap (API, 23. 12. 2026), Copernicus DEM GLO-30, ESA WorldCover 2021, karti krošenj (Meta / WRI, ETH). Fotografij z licenco za ta mesta ni bilo med viri; kar iz podatkov ni razvidno, je »ni znano«.

| Odsek (m) | Levo | Desno | Odstopa ali ni znano |
|---|---|---|---|
| 0–200 | velika stavba pri 30 m, drevje | industrijsko območje, hiše, dva priključka; **pred startom (−152 m) potok OSM 548645036 do ribnika 548645035: dodan** | višine stavb in širina potoka niso znane |
| 200–400 | hiša pri 304 m, obala, od 350 m morje | hiše, trije paviljoni, stranišče, od 350 m morje | trije pomoli in tobogan niso narisani (višina, oblika, smer niso znane); most: stebri niso znani |
| 400–600 | morje | morje | podoba mostu (razpon, zatege, pločnik) ni znana |
| 600–800 | park, paviljona, poti | park, mize, fitnes naprava, igrišče brez naprav | stopnice, pomol in naprave igrišča niso narisani; dreves OSM nima |
| 800–1000 | morje ob nasipu | park do ~0,85 km, morje | **svetilke in kamnit rob: dodano (23. 12., predpostavka)** |
| 1000–1200 | **mali otoček 1,04–1,08 km: dodan** | morje | **svetilke, kamnit rob: dodano** |
| 1200–1400 | gozdnati otoček, stavba pri 1260 m | gozd, stavba pri 1220 m | **svetilke, kamnit rob do 1218 m (levo do 1230 m) in od 1366 m: dodano** |
| 1400–1600 | morje, od 1540 m gozd | morje, od 1540 m industrijsko območje | **svetilke: dodano** |
| 1600–1800 | gozd, mangrove | tri hale, odprta tla | **svetilke: dodano**; višine hal niso znane |
| 1800–2000 | gozd, mangrove | odprta tla, gozd | **svetilke: dodano** |
| 2000–2200 | priključek ulice, gozd | gozd, mangrove, voda | **svetilke: dodano** |
| 2200–2400 | gozd, priključek 2262 m | hiša pri 2208 m, gozd | **svetilke: dodano** |
| 2400–2600 | grmovje, priključek 2525 m, gozd | gozd, njiva, velika stavba pri 2537 m | **svetilke: dodano**; ribnik OSM 548387865 je narisan, 57 m od ceste, za drevjem |
| 2600–2800 | pet hiš 2705–2787 m | velika stavba pri 2737 m, priključek 2717 m | **svetilke: dodano** |
| 2800–3000 | hiše 2800–2905 m, priključka | grmovje, gozd | **svetilke: dodano**; nadstrešek OSM 1057855943 (2843 m) sega na igrin širši rob ceste in ni narisan |
| 3000–3200 | gozd, skale | priključek 3153 m, gozd | **svetilke: dodano**; lege skal so igrine |
| 3200–3400 | priključek 3341 m, grmovje | gozd | **svetilke: dodano**; ulica 3371 m ni narisana (»Ob cesti«) |
| 3400–3600 | hiše, drevje | hiše, priključek 3527 m | **svetilke: dodano** |
| 3600–3800 | hiše, gozd | hiše, dovoz 3719 m | **svetilke: dodano** |
| 3800–3990 | hiše | hiše, tri drevesa OSM | za ciljem, pregledano samo do 3,8 km |

V posnetkih ni lebdečih predmetov, lukenj, predmetov na cesti ali stavb brez tal. Sredinska črta se z OpenStreetMap ujema na ~0,5 m; vse stavbe OSM do 60 m so v podatkih proge (nenarisane so navedene zgoraj in pri parku).

Ocene avtorja pregleda (1–5; neodvisni pregled druge seje še manjka):

- **Cesta 3** (prej 3): potek, asfalt in dva pasova po OSM; širina 10 m je igrina, za črte, robnike, pločnik in podobo mostu vira ni.
- **Predmeti 3** (prej 2): park in priključki po OSM; svetilke 822–3961 m dodane po odločitvi uporabnika (predpostavka, »Odločeno 23. 12.«), lege ograj so igrine.
- **Stavbe 4** (prej 2): obrisi in lege po OSM; višin, barv in fasad v virih ni, zato ne več.
- **Rastje 4** (prej 2): gozd, mangrove in grmovje po WorldCover, OSM in kartah krošenj; posamezna drevesa niso kartirana.
- **Teren 3** (prej 2): otočka in obala po OSM in DEM; rob nasipov je kamnit po odločitvi uporabnika (predpostavka); gradivo in natančna višina tal pod krošnjami iz virov nista razvidna.

Odločeno 23. 12. 2026 (uporabnik; `js/world-realizem15-koror.js`, vožnja enaka):

1. **Ulične svetilke 822–3961 m**: OSM ima `lit=yes`, razmika, strani in oblike ne. **Izbrano A:** 79 svetilk levo, vsakih 40 m (`LAMP`), 1 m za ograjo, splošna oblika igre. Kjer bi svetilka stala v ustju ceste ali v stavbi, je premaknjena za največ 16 m. Razmik, stran in oblika so predpostavka.
2. **Rob nasipov 822–1218 in 1366–1540 m**: OSM ima `embankment=yes`, gradiva ne. **Izbrano B:** nizek kamnit rob na obeh straneh, na črti, kjer breg preide v vodo (`EDGE`), 0,3–0,45 m nad gladino; kjer se kopno nadaljuje, ga ni. Kamen in višina sta predpostavka. Popravljeno 24. 12.: rob sledi narisanim tlom (mreža 6 m), ne računski obali; levo 822–880 m je bil do 1,8 m pred kopnim (sredina 0,7 m), zdaj 0,1 m (en kamen 0,9 m). Levo se nadaljuje čez konec nasipa do ~1230 m, kjer voda ob bregu izgine (prej 12 m brez roba). Odstranjena je osamljena krpa blata ob stavbi pri 1250 m levo: rob otočka se ne riše več čez kopno igre.

Odločeno 24. 12. 2026 (uporabnik; samo videz, vožnja enaka):

- **Konci treh stranskih cest**: prej so se po ~64 m končali na travi. **Izbrano B:** podaljšani so po poteku OpenStreetMap (`podaljsaj` v `tools/cesta/izvoz.py`). Ulica 108 m desno (OSM 181309695) je dolga 97 m (+33 m) in se konča 1 m pred hišo na rtu. Poti v parku 783 m levo (OSM 655297251; 104 m, +40 m) in 799 m desno (OSM 181309698; 126 m, +62 m) segata do roba klanca nad parkom pod mostom, kjer se igrin teren spusti na nizko kopno. Klanec med njima in potmi v parku ostane trava. Slika: `docs/kanali/slike/jure.kopac26/koror-stranske-ceste-a-b.webp`.

## Dan dirke

Svoj graditelj `js/world-koror-dan.js` (kartica `dd-koror` v `docs/vprasanja.md`; privzeto C po odločitvi 9. 12., `?dd=A|B|C|0`). Kot ob zaporah cest v Palau (objave o maratonu in začasnih zaporah: pas zaprt s stožci, policija usmerja peš, policijski avto ob strani): stožci čez cesto pod štartom in na koncu ceste za ciljem (~180 m, za mesti, kjer avti po cilju parkirajo), policist ob robu, bel policijski avto z modrim pasom; rešilec je visok kombi gasilske in reševalne službe (fotografije v javni domeni na Wikimedia Commons). Redarji v odsevnih jopičih ob štartu, cilju in ostrih ovinkih, samo na suhem; v B trak, enobarvni šotori in dežniki (tropsko podnebje s plohami). C doda črtaste pregrade in sode (ameriški vzorec, brez vira za Palau), gasilsko vozilo s kabino nad motorjem, ograje, stranišča in oder za kamero. Nič na mostu in nasipih, nič v morju; vse je mirujoče okolje za črto ograje, brez trkov. Barve vozil niso preverjene na fotografijah (odprto).
