# Savusavu, Fidži (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `savusavu` (`js/tracks/savusavu.js`)

Zahodni konec obalne ceste vzhodno od Savusavuja na južni obali otoka Vanua Levu (glavna cesta po južni strani otoka), v pravem merilu. Proga se začne na planoti pri letališču (~5 m, 16,7984° J, 179,3391° V), gre proti severu čez nizko gozdnato sleme (~82 m) se spusti v mesto in po glavni cesti skozi Savusavu do obale zaliva (~1 m, 16,7764° J, 179,3442° V): 3,33 km, 13 ovinkov, brez lasnic (do 5. 12. 2026 se je končala na robu mesta pri 2,49 km). Za ciljem cesta pelje še ~190 m. **Levi promet** (`def.leftHand`). Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Hải Vânu):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 90: več jih za ciljem ne bi imelo prostora), start na planoti (štartna mreža za črto), vzpon na sleme in spust do mesta. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 1:28, srebrna 1:32, bronasta 1:38, v dežju 1:48 / 1:53 / 2:01, pozimi 1:42 / 1:47 / 1:54, v snegu 2:06 / 2:12 / 2:21; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji in odprti avtobusi med vasmi, tovornjaki, malo motorjev; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do Savusavuja. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Savusavuja v …«.
- **Imena pod uro**: 15 krajev (Planota pri letališču, Mlaka ob cesti, Naselje na planoti, Gozd na pobočju, Ovinki v gozdu, Sleme · 82 m, Spust k zalivu, Nad zalivom Savusavu, Mangrove pri otoku Nawi, Savusavu, Ovinek v mestu, Glavna cesta, Ribniki ob cesti, Potok pod cesto, Obala zaliva), vsak s stavki komentatorja; komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu. Novi trije (9. 12. 2026) po OpenStreetMap in sredinski črti: Ovinki v gozdu (1380 m, štirje ovinki s polmerom 34–43 m med 1325 in 1490 m), Ovinek v mestu (2630 m, desni ovinek s polmerom ~24 m, 53°), Potok pod cesto (3116 m, potok iz OSM 4 m od sredine ceste). Postajališča (740 m) okolica ne riše, zato ni med imeni. Nova dva (9. 12. 2026, po OSM, ki ga okolica tudi riše): Naselje na planoti (680 m, `landuse=residential` čez cesto od ~600 do ~760 m, 26 hiš do 60 m od ceste na obeh straneh med 578 in 817 m) in Ribniki ob cesti (2880 m, dva ribnika `natural=water` 45 m in 29 m levo od ceste pri 2860 in 2946 m). »Glavna cesta« je prestavljena z 2900 na 2720 m, kjer so hiše na obeh straneh (OSM: od 2640 do 2765 m; med 2765 in 3139 m ob cesti ni hiš). Cerkev (`amenity=place_of_worship`, 19 m od ceste pri 2700 m) in nogometno igrišče (10 m pri 1378 m) nista med imeni, ker ju okolica riše kot navadno stavbo oziroma travo (stavbe so v #1492).
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 10 m, da je prostora za tekmece. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, gor in dol, kot gre cesta, glajenje, največ 12 %).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.savusavu`, tropski kot Hải Vân):

- **Tropski gozd in vrtovi**: vlažen tropski gozd na slemenu, kokosove palme in vrtovi ob hišah, trava na planoti (raba tal iz ESA WorldCover in naklonov višinskega modela). Rdečerjava vulkanska prst v usekih, temen bazalt v redkih pečinah. Barve tal so iz satelitskega posnetka Sentinel-2 (21. 7. 2024). Brez snega, brez ovc in brez predora.
- **Stavbe**: hiše s strehami iz valovite pločevine ob cesti (obrisi iz OpenStreetMap, 173 stavb do 60 m od ceste, brez imen in napisov), na robu mesta gostejše; potoki pod cesto.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): hribi notranjosti otoka, obala in zaliv Savusavu.
- **Cesta**: bela prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena), obrabljen asfalt s krpami, rdečerjav prah vulkanske prsti, ki ga dež spere na rob asfalta; jeklene varnostne ograje, kjer teren pada; nobenih imen podjetij ali znakov služb.
- **Izletna cona** (`docs/proge-po-drzavah.md`): ograja, zid ali prepad do 3 m od roba asfalta na 0 % dolžine (v igri; povprečno 6,8 m do roba proge). Rob proge avto ustavi, zato ne pade čez rob (pravilo »Padec čez rob samo na Killarju«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo SAVUSAVU (pod njo VANUA LEVU), transparent SAVUSAVU · VANUA LEVU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: Wikimedia Commons in Mapillary iz okolja seje nista bila dosegljiva, zato je videz narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Živali in predmeti** (`zivali`, `js/world-zivali.js`): konji, govedo, prašiči in kokoši ob hišah in nasadih, slamnata koča (bure) in posoda za deževnico. Predpostavka po splošnem poznavanju podeželja Vanua Levu: divjih sesalcev otok nima (le netopirje, ptice in prinešenega mungosa, ki jih skupni seznam živali nima); konji se pasejo prosto ob vaseh.
- **Vreme** (`rainP: 0.5`, privzeto 0,35): Savusavu ima ~2.350 mm padavin na leto in dež v vsakem mesecu, 9 deževnih dni julija in 20–25 decembra in januarja (climate-data.org, weather-and-climate.com, weatherandclimate.com). Dež je zato enako pogost kot v Spa. Moč oblakov (`cloudTh`) ostaja privzeta, ker za odtenek oblakov ni vira.
- **Zvok okolice** (`js/sfx-okolje.js`): proga je zdaj v `PLACE` z −16,8° in višino nad morjem 0. Prej so se zvoki računali za 45° in 300 m. Mesto ima pas zvoka vasi od 2.300 do 2.650 m, okrog OSM-točke kraja pri 2.500 m in hiš do 60 m od ceste. Pas ima jakost 0,7, torej pod pragom zvonov 0,75, ker v predpomnilniku OSM ob cesti ni cerkve. Morje, gozd, potok in živali že dajejo zvok sami po sebi.
- **Številke ovinkov** (`turnNos`): jih ni. Cesta Hibiscus Highway nima uradno oštevilčenih ovinkov, kot jih ima Pikes Peak (156), zato števec ne bi slonel na viru.
- **Rastje po višini**: cesta je med 0 in 82 m nad morjem, ves čas v nižinskem tropskem pasu, zato gozdne meje ni; rastje se menja po rabi tal (planota, gozd na pobočju, vrtovi v mestu, mangrove ob obali), ne po višini.
- **Sneg**: na Fidžiju ne sneži; zimske medalje in sneg so splošna različica igre, ne podoba kraja.
- **Približki**: drevesa, palme, grmovje, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Hiše so generične.
- **Pravno**: samo zemljepisna imena (Savusavu, Vanua Levu); brez imen letovišč, trgovin, marin, letališča in oseb.

## Ob cesti

Priključki stranskih ulic in dovozov, samo za videz (paket E: `stranske` v `js/tracks/savusavu.js`, `World.cesta.stranske`, `tools/cesta/izvoz.py`, `docs/realizem/paket-e.md`; potek in razred iz OpenStreetMap):

- **Kateri**: 8 priključkov med startom in ciljem: 2 dovoza (3,6 m) in 6 ulic (5,2 m), vsak trak 64 m od roba asfalta po poteku s karte; 4 na levi strani. Širina gre po razredu, ker OpenStreetMap tu nima širin.
- **Ob ustju**: ograja in robna črta glavne ceste sta čez ustje prekinjeni, čez odprtino stoji vrsta oranžnih stebričkov (količkov), konec traku zbledi v tla.
- **Površina**: ulice so v tonu asfalta glavne ceste, dovoza sta svetel makadam (predpostavka po razredu; oznake `surface=unpaved` s karte, ki jo ima 7 od 14 poti ob tej cesti, priključki ne upoštevajo).
- **Samo grafika**: teren, cesta, njen nevidni rob in vožnja so nespremenjeni (namenoma ne `def.sideRoads`); priključki niso vozni.
- **Odločitev uporabnika 24. 11. 2026**: samo priključki s količki. Ulic in dovozov v celi dolžini kot makadam (14 poti iz OSM, prej v ločeni datoteki obcestja) ni več.
- **Zmogljivost**: na telefonu 172 klicev risanja na sliko (največ 209) in 411 tisoč oglišč (največ 503 tisoč) (`tests/golden/perf.json`); z ulicami v celi dolžini 172 klicev (največ 210) in 418 tisoč oglišč (največ 516 tisoč). Svet ima 1636 mrež kot prej in 32 tisoč oglišč manj (733 tisoč).

## Dodelava (lastni svet)

Lasten graditelj `js/world-savusavu.js` (ovije `L.extra` skupnega sveta prelaza, ki ostane za druge proge nespremenjen); slike prej in potem `docs/slike/savusavu/dodelava-<m>m-{pred,po}.webp` (400, 1615, 2150, 2420 m).

- **Zanimivosti**: 15 namesto 4 (`js/tracks/savusavu.js`, imena tudi v `js/lang.js`), samo zemljepisna imena in opisi krajev.
- **Tropsko rastje ob cesti**: kokosove palme (ukrivljeno, tanjšajoče se deblo, del suhih listov), drevesne praproti, bananovci, kruhovci, afriški tulipanovci s cvetovi, hibiskus; v vasi več palm in hibiskusa, v gozdu praproti in bananovci. Delež in razmik po rabi tal ESA WorldCover in naklonu, lega po zgoščevanju, ne po resničnih drevesih.
- **Mangrove**: obe območji po OpenStreetMap (`natural=wetland`, `wetland=mangrove`) na pravi legi, po Matejevi odločitvi 8. 12. (»Vseeno dodaj«): otoček Nawi (1184782367) in manjše zahodno v morju (1184782368), vsako z dvema vrstama ob obrisu in notranjostjo na mreži 16 m; nizke krošnje na koreninah. Od glavne ceste 400–550 m: s kamero za avtom jih skrije meglica sveta. Ob ribnikih trstičje.
- **Daljava**: mokri pas v pogledu v daljavo je modrozelen (zaliv).
- **Predpostavke**: vrste in deleži dreves po splošnem poznavanju obale Vanua Levu (ni fotografij z istih mest); višina mangrov 4–5 m; mangrove s kamero za avtom niso vidne (400–550 m od glavne ceste, za meglico). Meritev po OpenStreetMap 5. 12. 2026: obala Savusavuja pride do 60 m od glavne ceste (`highway=secondary`) šele ~860 m za koncem proge (po krajevnih ulicah ~580 m), mangrove (1184782367, 1184782368) niso nikjer bliže kot ~220 m od katerekoli ceste; vroči izviri v OpenStreetMap niso vrisani kot naravna točka. Zaliva z mangrovami zato ob cesti ne rišemo; uporabnik je 5. 12. 2026 potrdil podaljšanje: proga gre zdaj po glavni cesti skozi mesto do obale zaliva (3,33 km, cilj ~1 m nad morjem, obala na levi do 60 m na zadnjih ~50 m; nove zanimivosti »Glavna cesta« in »Obala zaliva«).
- **Zmogljivost**: vse v obstoječih kosih okolice, brez novih mrež: na sliko največ 232 klicev (prej 226), 665 tisoč oglišč (prej 610 tisoč), meja 300 in 900 tisoč.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py savusavu --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.
