# Savusavu, Fidži (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `savusavu` (`js/tracks/savusavu.js`)

Zahodni konec obalne ceste vzhodno od Savusavuja na južni obali otoka Vanua Levu (glavna cesta po južni strani otoka), v pravem merilu. Proga se začne na planoti pri letališču (~5 m, 16,7984° J, 179,3391° V), gre proti severu čez nizko gozdnato sleme (~82 m) se spusti v mesto in po glavni cesti skozi Savusavu do obale zaliva (~1 m, 16,7764° J, 179,3442° V): 3,33 km, 13 ovinkov, brez lasnic (do 5. 12. 2026 se je končala na robu mesta pri 2,49 km). Za ciljem cesta pelje še ~190 m. **Levi promet** (`def.leftHand`). Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Hải Vânu):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 90: več jih za ciljem ne bi imelo prostora), start na planoti (štartna mreža za črto), vzpon na sleme in spust do mesta. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 1:28, srebrna 1:32, bronasta 1:38, v dežju 1:48 / 1:53 / 2:01, pozimi 1:42 / 1:47 / 1:54, v snegu 2:06 / 2:12 / 2:21; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji in odprti avtobusi med vasmi, tovornjaki, malo motorjev; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do Savusavuja. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Savusavuja v …«.
- **Imena pod uro**: 15 krajev (Planota pri letališču, Mlaka ob cesti, Naselje na planoti, Gozd na pobočju, Ovinki v gozdu, Sleme · 82 m, Spust k zalivu, Nad zalivom Savusavu, Mangrove pri otoku Nawi, Savusavu, Ovinek v mestu, Glavna cesta, Ribniki ob cesti, Potok pod cesto, Obala zaliva), vsak s stavki komentatorja; komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu. Novi trije (9. 12. 2026) po OpenStreetMap in sredinski črti: Ovinki v gozdu (1380 m, štirje ovinki s polmerom 34–43 m med 1325 in 1490 m), Ovinek v mestu (2630 m, desni ovinek s polmerom ~24 m, 53°), Potok pod cesto (3116 m, potok iz OSM 4 m od sredine ceste). Postajališča (740 m) okolica ne riše, zato ni med imeni. Nova dva (9. 12. 2026, po OSM, ki ga okolica tudi riše): Naselje na planoti (680 m, `landuse=residential` čez cesto od ~600 do ~760 m, 26 hiš do 60 m od ceste na obeh straneh med 578 in 817 m) in Ribniki ob cesti (2880 m, dva ribnika `natural=water` 45 m in 29 m levo od ceste pri 2860 in 2946 m). »Glavna cesta« je prestavljena z 2900 na 2720 m, kjer so hiše na obeh straneh (OSM: od 2640 do 2765 m; med 2765 in 3139 m ob cesti ni hiš). Cerkev (`amenity=place_of_worship`, 19 m od ceste pri 2700 m) in nogometno igrišče (10 m pri 1378 m) nista med imeni, ker ju okolica riše kot navadno stavbo oziroma travo (stavbe so v #1492).
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). OpenStreetMap nima podatka o širini ceste (oznake ceste: »Viri stavb in oznake ceste«); v igri je cesta široka 10 m, da je prostora za tekmece. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, gor in dol, kot gre cesta, glajenje, največ 12 %).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.savusavu`, tropski kot Hải Vân):

- **Tropski gozd in vrtovi**: vlažen tropski gozd na slemenu, kokosove palme in vrtovi ob hišah, trava na planoti (raba tal iz ESA WorldCover in naklonov višinskega modela). Temen bazalt v redkih pečinah. Barve tal so iz satelitskega posnetka Sentinel-2 (21. 7. 2024), od 25. 12. 2026 popravljene po letni mediani 2021 (»Videz 25. 12. 2026«). Brez snega, brez ovc in brez predora.
- **Stavbe**: hiše s strehami iz valovite pločevine ob cesti (obrisi iz OpenStreetMap, okoli 850 stavb do 430 m od ceste, 101 na svojem obrisu: »Stavbe po obrisih«; brez imen in napisov), na robu mesta gostejše; potoki pod cesto.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): hribi notranjosti otoka, obala in zaliv Savusavu.
- **Cesta**: bela prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena), obrabljen asfalt s krpami, ob robu asfalta mehak obrabljen pas sivorjave barve (od 25. 12. 2026); jeklena varnostna ograja samo ob prepadu (od 23. 12. 2026: »Popis 23. 12. 2026«); nobenih imen podjetij ali znakov služb.
- **Izletna cona** (`docs/proge-po-drzavah.md`): ograja, zid ali prepad do 3 m od roba asfalta na 0 % dolžine (v igri; povprečno 6,8 m do roba proge). Avto ne pade čez rob (pravilo »Padec čez rob samo na Killarju«): do 10 m od asfalta so tla največ 1,9 m pod cesto, dlje ga igra vrne na cesto (31. 12. 2026, »Brez nevidne ograje«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo SAVUSAVU (pod njo VANUA LEVU), transparent SAVUSAVU · VANUA LEVU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: Wikimedia Commons in Mapillary iz okolja seje nista bila dosegljiva, zato je videz narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Živali in predmeti** (`zivali`, `js/world-zivali.js`): konji, govedo, prašiči in kokoši ob hišah in nasadih, slamnata koča (bure) in posoda za deževnico. Predpostavka po splošnem poznavanju podeželja Vanua Levu: divjih sesalcev otok nima (le netopirje, ptice in prinešenega mungosa, ki jih skupni seznam živali nima); konji se pasejo prosto ob vaseh.
- **Vreme** (`rainP: 0.5`, privzeto 0,35): Savusavu ima ~2.350 mm padavin na leto in dež v vsakem mesecu, 9 deževnih dni julija in 20–25 decembra in januarja (climate-data.org, weather-and-climate.com, weatherandclimate.com). Dež je zato enako pogost kot v Spa. Moč oblakov (`cloudTh`) ostaja privzeta, ker za odtenek oblakov ni vira.
- **Zvok okolice** (`js/sfx-okolje.js`): proga je zdaj v `PLACE` z −16,8° in višino nad morjem 0. Prej so se zvoki računali za 45° in 300 m. Mesto ima pas zvoka vasi od 2.300 do 2.650 m, okrog OSM-točke kraja pri 2.500 m in hiš do 60 m od ceste. Pas ima jakost 0,7, torej pod pragom zvonov 0,75, ker v predpomnilniku OSM ob cesti ni cerkve. Morje, gozd, potok in živali že dajejo zvok sami po sebi.
- **Številke ovinkov** (`turnNos`): jih ni. Cesta Hibiscus Highway nima uradno oštevilčenih ovinkov, kot jih ima Pikes Peak (156), zato števec ne bi slonel na viru.
- **Rastje po višini**: cesta je med 0 in 82 m nad morjem, ves čas v nižinskem tropskem pasu, zato gozdne meje ni; rastje se menja po rabi tal (planota, gozd na pobočju, vrtovi v mestu, mangrove ob obali), ne po višini.
- **Sneg**: na Fidžiju ne sneži; zimske medalje in sneg so splošna različica igre, ne podoba kraja.
- **Približki**: drevesa, palme, grmovje, trava in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah; višine dreves so po karti krošenj za pas ob cesti, ne za posamezno drevo. Hiše so generične.
- **Pravno**: samo zemljepisna imena (Savusavu, Vanua Levu); brez imen letovišč, trgovin, marin, letališča in oseb.

## Ob cesti

Priključki stranskih ulic in dovozov, samo za videz (paket E: `stranske` v `js/tracks/savusavu.js`, `World.cesta.stranske`, `tools/cesta/izvoz.py`, `docs/realizem/paket-e.md`; potek, razred in površina iz OpenStreetMap):

- **Kateri**: 15 priključkov med startom in ciljem (8 na levi, 7 na desni), vsak trak do 64 m od roba asfalta po poteku s karte (enosmerni krak pri 2592 m se po 38 m konča na glavni ulici). Od 25. 11. do 21. 12. 2026 ni bilo nobenega: izvoz jih je izpustil, ker jih je risala `js/world-savusavu-obcestje.js`, ta datoteka pa je bila nato odstranjena.
- **Izjema tik po štartu** (odločitev uporabnika 24. 12. 2026, O-23-38, samo za to progo): izvoz na odprtih cestah v prvih 150 m po štartu ne dovoli križišč, tu pa sta dodani ulici na levi: makadamska pri ~47 m (pot 42164592; kmalu zavije nazaj ob štartno ravnino) in asfaltna pri ~130 m (pot 401685120). Meja 40 m za to progo v `tools/cesta/izvoz.py` je v veji tretje faze.
- **Širina** (pravilo #1025): po razredu ceste × merilo proge (1,54): ulica 8,5 m, dovoz 5,4 m, makadamska terciarna cesta pri 47 m 9,6 m, enosmerni krak trikotnika pri 2592 m 8,9 m, glavna ulica pri 2639 m 8,5 m. OpenStreetMap tu nima širin.
- **Ob ustju**: ograja in robna črta glavne ceste sta čez ustje prekinjeni, čez odprtino stoji vrsta oranžnih stebričkov (količkov), konec traku zbledi v tla.
- **Površina**: 5 ulic je asfaltnih (130, 190 in 525 m levo, 1618 m desno, 2610 m levo), s črtami in oznakami na ustju; 9 cest je svetel makadam brez črt (`surface=unpaved` s karte ali dovoz).
- **Samo grafika**: teren, cesta, njen nevidni rob in vožnja so nespremenjeni (namenoma ne `def.sideRoads`); priključki niso vozni. Noben trak ne seka hiše (najbližja 0,3 m od roba traku; `tests/savusavu.test.js`).
- **Odločitev uporabnika 24. 11. 2026**: samo priključki s količki. Ulic in dovozov v celi dolžini kot makadam (14 poti iz OSM, prej v ločeni datoteki obcestja) ni več.
- **Zmogljivost** (21. 12. 2026, telefon): 179 klicev risanja na sliko (največ 215) in 525 tisoč oglišč (največ 639 tisoč); prej po `tests/golden/perf.json` 184 (218) in 529 tisoč (640 tisoč).
- **Slike** (levo prej, desno potem): [160 m](../slike/savusavu/krizisca-160.webp), [1590 m](../slike/savusavu/krizisca-1590.webp), [2585 m](../slike/savusavu/krizisca-2585.webp).

## Dodelava (lastni svet)

Lasten graditelj `js/world-savusavu.js` (ovije `L.extra` skupnega sveta prelaza, ki ostane za druge proge nespremenjen); slike prej in potem `docs/slike/savusavu/dodelava-<m>m-{pred,po}.webp` (400, 1615, 2150, 2420 m).

- **Zanimivosti**: 15 namesto 4 (`js/tracks/savusavu.js`, imena tudi v `js/lang.js`), samo zemljepisna imena in opisi krajev.
- **Tropsko rastje ob cesti**: kokosove palme (ukrivljeno, tanjšajoče se deblo, del suhih listov), drevesne praproti, bananovci, kruhovci, afriški tulipanovci s cvetovi, hibiskus; v vasi več palm in hibiskusa, v gozdu praproti in bananovci. Delež in razmik po rabi tal ESA WorldCover in naklonu, lega po zgoščevanju, ne po resničnih drevesih.
- **Mangrove**: obe območji po OpenStreetMap (`natural=wetland`, `wetland=mangrove`) na pravi legi, po Matejevi odločitvi 8. 12. (»Vseeno dodaj«): otoček Nawi (1184782367) in manjše zahodno v morju (1184782368), vsako z dvema vrstama ob obrisu in notranjostjo na mreži 16 m; nizke krošnje na koreninah. Od glavne ceste 400–550 m: s kamero za avtom jih skrije meglica sveta. Od 23. 12. 2026 še mangrove ob obali levo od ceste 2800–3290 m po ESA WorldCover (`SHORE`; »Popis 23. 12. 2026«). Ribniki so od 25. 12. 2026 zaraščeni (»Videz 25. 12. 2026«).
- **Daljava**: mokri pas v pogledu v daljavo je modrozelen (zaliv).
- **Predpostavke**: vrste in deleži dreves po splošnem poznavanju obale Vanua Levu (ni fotografij z istih mest); višina mangrov 4–5 m; mangrove iz OpenStreetMap (Nawi in zahodno) s kamero za avtom niso vidne (400–550 m od glavne ceste, za meglico). Meritev po OpenStreetMap 5. 12. 2026: obala Savusavuja pride do 60 m od glavne ceste (`highway=secondary`) šele ~860 m za koncem proge (po krajevnih ulicah ~580 m), mangrove (1184782367, 1184782368) niso nikjer bliže kot ~220 m od katerekoli ceste; vroči izviri v OpenStreetMap niso vrisani kot naravna točka. (Popravek 23. 12. 2026: v OpenStreetMap je obala levo od ceste 58–66 m že pri 2750–2900 m, glej »Popis 23. 12. 2026«.) Zaliva z mangrovami po OpenStreetMap ob cesti ne rišemo; uporabnik je 5. 12. 2026 potrdil podaljšanje: proga gre zdaj po glavni cesti skozi mesto do obale zaliva (3,33 km, cilj ~1 m nad morjem, obala na levi do 60 m na zadnjih ~50 m; nove zanimivosti »Glavna cesta« in »Obala zaliva«).
- **Zmogljivost**: vse v obstoječih kosih okolice, brez novih mrež: na sliko največ 232 klicev (prej 226), 665 tisoč oglišč (prej 610 tisoč), meja 300 in 900 tisoč.

## Stavbe po obrisih (realizem)

`js/world-savusavu.js` (ovije še `L.pre`): 101 od okoli 850 stavb do 430 m od ceste stoji na svojem obrisu iz OpenStreetMap namesto na pravokotniku okoli njega: stavbe v obliki L ali U in druge, ki pokrijejo manj kot 80 % pravokotnika (84), in daljše od 34 m ali širše od 20 m (17; skupni svet jih odreže na 34 × 20 m, npr. 67 m dolgo stavbo ob glavni ulici). Obrisi iz OpenStreetMap, poenostavljeni na 0,3 m (prvič prenešeni prek Overture Maps, izdaja 2026-11-18.0; preverjeni proti OpenStreetMap 4. 12. 2026: »Viri stavb in oznake ceste«). Slike `docs/slike/savusavu/obrisi-<m>m-{pred,po}.webp` (30 m, 2400 m).

- **Videz** od 25. 12. 2026 iz lastnega graditelja (»Videz 25. 12. 2026«): stena v eni barvi do tal, okna v vsakem nadstropju, streha iz valovite pločevine (barva iz `L.roofs`).
- **Predpostavke**: OpenStreetMap tu nima oblike strehe ali barve za nobeno stavbo, število nadstropij pa samo za tri ob cesti (2, 1 in 3); drugod je predpostavljeno (3,1 m na nadstropje, velika hiša dve). Streha je nizka dvokapnica (naklon 1 : 5) na obrisu s 50 cm napušča. Stojnic in lop (manj kot 30 m²) ne spreminja. Stavba, ki bi ji širša cesta v igri ali morje vzela vogal, ostane pravokotna.
- **Ni uporabljeno**: barve streh iz Sentinel-2 (piksel 10 m je za te strehe pregrob, pri približno tretjini stavb prevlada rastje); širina ceste (OpenStreetMap je nima); višinski profil že sledi Copernicus DEM (največ 3,5 m odmika).
- **Zmogljivost**: obrisi v obstoječih kosih okolice: na sliko največ 232 klicev (prej 232), 668 tisoč oglišč (prej 665 tisoč), meja 300 in 900 tisoč.

## Teren iz tal (vidik 5, 5. 12. 2026)

Mreža terena ob cesti (`dem`, 32 m, pas 650 m) je zdaj iz tal, ne iz površinskega modela: Copernicus DEM GLO-30 je površina (vrhovi krošenj in strehe), zato je bil teren pod gozdom na slemenu dvignjen za del višine drevja. `tools/proga-podatki.py` naredi tla (`tools/savusavu/dem.png`, 20 m: Copernicus brez 0,8 × višine krošenj iz karte Meta in WRI in 0,8 × stavb iz OpenStreetMap), `tools/proga/tla.py savusavu --zapisi` (nastavitev `tla` v `tools/proga/proge.json`) iz njih zapiše samo mrežo `dem`; vse drugo v `js/tracks/savusavu.js` ostane (tudi ročno postavljeni stavbi).

- **Razlika**: do 60 m od ceste so tla povprečno 1,8 m nižje od prejšnjega terena (−0,8 do 11,2 m, največ pod gozdom na slemenu), do 650 m 2,2 m (do 15,5 m); mreža je po podaljšku proge (5. 12.) na novo iz tal. Obseg mreže in vrstice pasu so enaki (raba tal `lc` in barve tal `col` sta po celicah v njih).
- **Ostane**: profil ceste (`SAVUSAVU_H`) je že bil očiščen z mediano in je od tal oddaljen −2,4 do +3,1 m, zato se cesta, medalje, kontrolne točke in vožnja ne spremenijo. Daljni teren (`farDem`, 9 km) ostane površina, kot se vidi od daleč (gozdnati hribi).
- **Slike** `docs/slike/savusavu/teren-<m>m-{pred,po}.webp` (900 m gozd ob cesti, 1615 m sleme): rastje in hiše sedijo nižje ob cesti, brez lukenj ali lebdečih predmetov.

## Viri stavb in oznake ceste (4. 12. 2026)

Primerjava z OpenStreetMap neposredno (`api.openstreetmap.org`, okvir proge, 1695 stavb), prej dosegljiv samo prek Overture Maps.

- **Stavbe** (`def.bld`, 1122 do 700 m od ceste; preverjeno 7. 12. 2026 po podaljšku): 1073 se z OpenStreetMap ujema (središče do 0,3 m, enake mere, smer in višina iz `building:levels` pri treh), 47 v podaljšku je zamaknjenih za 0,3 do 1,6 m in je zdaj tam, kjer jih ima OpenStreetMap danes. Dve sta bili v kopiji Overture zamaknjeni (poti 1148279736 in 1148279737, spet ročno po podaljšku) in sta zdaj tam, kjer ju ima OpenStreetMap: pot 1148279736 (7,5 m, 257 m od ceste) in 1148279737 (3,6 m, 165 m od ceste). Obrisi stavb v podaljšku (18 novih) so iz iste poizvedbe.
- **Obrisi** (101, »Stavbe po obrisih«; indeksi v `def.bld` so se po podaljšku preštevilčili, zato so preslikani po koordinatah): vsi se z obrisi iz OpenStreetMap, poenostavljenimi na 0,3 m, ujemajo do 0,26 m, zato ostanejo. Nobena stavba ni samo iz Overture (orodje je že prej vzelo samo stavbe z virom OpenStreetMap).
- **Cesta proge** (vidik 6): ves odsek od starta do cilja je `highway=secondary`, `lanes=2`, `surface=asphalt` (poti 223935821, 508816750, 508816753, 508816755); oznake `width` nima nobena. V igri ostane kot je: dva pasova z belo sredinsko črto, asfalt, širina 10 m (`halfWidth: 5`, prostor za tekmece). ~100 m za ciljem ima OpenStreetMap 50 m ceste razdeljene na dva enosmerna kraka (`oneway=yes`, 2 pasova); v igri ostane ena cesta.
- **Stranske poti** (»Ob cesti«): `surface=unpaved` ima še vedno 7 poti, 7 jih nima oznake; `width` in `lanes` nima nobena, zato ostanejo širine po razredu.
- **Zmogljivost**: števila klicev in oglišč po podaljšku osveži `golden.yml` (`tests/golden/perf.json`).
- Ročni popravek dveh stavb v `js/tracks/savusavu.js` bi ponoven zagon orodja (Overture) povozil; zapisano v komentarju tam.

## Popis 23. 12. 2026

Popis po odsekih 200 m, levo in desno do 60 m (issue #1627, komentar 7974529423). Vožnja je ista: potek, višine, širina in meja vožnje so v igri pred in po številčno enaki. Slike: `docs/slike/popis-2312/`.

- **Ograja** (odločitev uporabnika 23. 12.): vira za jekleno ograjo ni, zato ostane samo ob prepadu, kjer je teren 26 m za robom več kot 8 m pod cesto (`railDrop` v `js/world-prelaz.js`): levo 1770–1806 in 2209–2247 m, desno 1126–1330 m, skupaj ~278 m (prej ~1130 m). Drugje nevidne meje od 31. 12. 2026 ni več (naslednja točka).
- **Brez nevidne ograje** (31. 12. 2026, K1698, odločitev uporabnika): ob robu ceste ni več nevidne pregrade (prej levo 3517 m, desno 3403 m, 94 % proge). Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, ista funkcija, razdalja in čas kot na progah Killar in Isuna). Avto še vedno ustavi, kar je narisano (`rock`, zapiše ga `tools/savusavu-ovire.mjs` iz izrisanega sveta): jeklene ograje levo 1770–1804 in 2153–2277 m ter desno 1126–1376 in 1460–1482 m in zidovi hiš do 24 m od asfalta (K1704: hiter avto pride do 22 m daleč, preden se vrne, prej je šel skozi hiše dlje od 12 m; K1743: pred hišo in za njo se črta odpre 2 : 1 in konča pri zadnji steni, zato na prazni travi ob hiši ni več nevidnega zidu; 1200 izletov: trk več kot 2 m od hiše 14 namesto 47, vdor v hišo nad 0,5 m 17 namesto 50, največ 0,7 namesto 1,3 m). Viri: v OpenStreetMap ob cesti ni ne `barrier=guard_rail` ne `wall`; edini dve ograji (`barrier=fence`, 401648527 in 401648528) sta 891 in 1183 m od ceste; mostov ob progi ni. Tla (izmerjeno v igri na 2,5 m, obe strani): do 10 m od asfalta od 1,9 m pod cesto do 0,4 m nad njo, zato avto ne pade in ne obtiči. Fizika vožnje je enaka.
- **Mangrove ob obali** (odločitev uporabnika 23. 12.): levo 2800–3290 m po ESA WorldCover 2021 (razred 95, celice 10 m, do 125 m od ceste; `SHORE` v `js/world-savusavu.js`). S kamero za avtom so dobro vidne pri ~2900 m, pri 2830, 3000 in 3130 m komaj.
- **Križišče 2592–2639 m levo**: trikotnik po OpenStreetMap, enosmerni krak pri 2592 m in glavna ulica pri 2639 m; prej en sam priključek pri 2610 m.
- **Igrišče 1380–1400 m levo**: trava in gol sta že bila v `js/world-realizem15-savusavu.js`, črt OpenStreetMap ne kartira. Od 25. 12. 2026 je pohojeno (»Videz 25. 12. 2026«).
- **Krak pri 2592 m** (pregled #2098): konec se zdaj priključi glavni ulici (prej je zadnjih 6 m zbledelo v zelen klin), zaplate trave z bankine pa ne štrlijo več skozi asfalt ustij stranskih cest (`js/world-chase-bt30.js`).

Najdeno, a nespremenjeno:
- **Obala** je na večini od 23 merjenih mest med 2670 in 3330 m v igri bliže cesti kot v OpenStreetMap (2700 m: 68 namesto 121 m; 3270 m: 24 namesto 90 m), pri 2880–2910, 3150 in 3210 m pa 7–13 m dlje. Popravljeno isti dan, glej »Obala po zemljevidu«.
- Sredinska črta 0–2628 m: OpenStreetMap jo potrjuje šele od 2628 m, prej podatka ni. Gledalci pri 2650 m desno, oglate krpe trave, velike stavbe brez oken in višine gozdnega pobočja: brez vira ali domneva.

Ocena 1–5 (lastna, brez neodvisnega pregleda): cesta 4, obcestje 4 (prej 3), stavbe 4, rastje 4 (prej 3), teren 3 (obala, zgoraj; stanje pred »Obala po zemljevidu«).

### Druga faza 23. 12. 2026

Po #2129. Cela proga prevožena s kamero za avtom (posnetek na 100 m) in primerjana z OpenStreetMap (stavbe do 60 m, ustja cest, vode) in Copernicus DEM. Samo videz (`js/world-realizem15-savusavu.js`); potek, višine, širina, meja vožnje in teren so isti.

- **Potok pri 3117 m** je v OpenStreetMap (desno pot 401620127, levo 1087123980, prepust pod cesto 1087123981) in v `def.streams`, narisan pa ni bil. Zdaj teče po obeh straneh ceste; ob njem ni dreves, grmov in kamnov. Širina vode 1,1–1,5 m je predpostavka, OpenStreetMap je nima. Slika: [3100 m](../slike/popis-2312/savusavu-3100m-pred-po.webp).
- **Senca ob vznožju sten** je bila obrnjena: temni rob je ležal stran od hiše kot temna krpa v travi (najbolj vidno desno pri 1700 m). Zdaj je temna ob steni in proti travi zbledi. Popravek velja samo za to progo; skupna koda (`aoTex` v `js/world.js`) ima isto napako na drugih progah, razen na Kågerödu. Slika: [1700 m](../slike/popis-2312/savusavu-1700m-pred-po.webp).
- **Zmogljivost** (telefon): 178 klicev in 523 tisoč oglišč na sliko, v meji.

Vprašanje za uporabnika, `savusavu-obala`, **odločeno 23. 12. 2026: B** (slika: [zemljevid A/B](../slike/popis-2312/savusavu-obala-A-B.webp)): kje naj bo obala levo med 2670 in 3330 m?
- **A**: ostane, kot je. Morje je na večini mest 20–85 m bliže cesti kot na karti, vožnja in teren sta ista.
- **B**: obala po OpenStreetMap. Treba je spremeniti teren (`dem`) levo od ceste, zato tudi golden; mangrove (`SHORE`) je treba nato znova preveriti.

Ni potrjeno, zato nespremenjeno: svetel pas v senci hiše pri 500 m levo (vzrok ni ugotovljen).

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py savusavu --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

### Obala po zemljevidu (odločitev uporabnika 23. 12. 2026: B)

Obala levo od ceste med 2670 in 3330 m je zdaj po OpenStreetMap (`natural=coastline`, pot 240617510; ODbL 1.0). Spremenjen je samo teren (`dem.res`: 101 točka mreže 32 m, dvig do 4 m, spust do 3 m). Potek, višine in širina ceste so v igri pred in po številčno enaki.

- **Ujemanje:** od kopnega po karti je pod vodo še 0,2 % površine (prej 24,4 %), od morja po karti je suhega 0,1 % (prej 0,7 %). Najbolj vidno pri 2700 in 3270 m; pri 2850–3150 m skoraj enako. Morje se s ceste še vidi.
- **Mangrove** (`SHORE`, 115 celic ESA WorldCover) preverjene znova: ostanejo na istih mestih, saj so po posnetku, ne po obali v igri. Prej jih je v vodi stalo 59, zdaj 29: 10 na morski strani obale po karti, ostale v ribnikih ob njej. Druge stojijo na bregu, večinoma ~1 m nad morjem, nekaj do 3,2 m.
- **Hiše:** nova tla ob obali dobijo tudi hiše iz OpenStreetMap, ki so bile prej v vodi in zato izpuščene (npr. levo pred 2750 m). Naključne barve streh in šopi trave so se ponekod zamenjali.
- **Obremenitev** (telefon, šest vzorcev, pred → po): klici največ 219 → 218, oglišča največ 635,5k → 613,0k.
- **Slike pred/po:** [2700 m](../slike/popis-2312/savusavu-obala-2700m-pred-po.webp), [3270 m](../slike/popis-2312/savusavu-obala-3270m-pred-po.webp).
- **Golden**: posnetki vožnje se ujemajo; prstni odtis sveta (`world.test.mjs`) se ne (z referenco se ni ujemal že pred to spremembo), posodobi ga `golden.yml`.

### Videz 25. 12. 2026

Naročilo uporabnika 25. 12.: proga naj bo čim bolj podobna resničnemu kraju. Izhodišče je `main` s potrjenimi spremembami tretje faze (ulici tik po štartu, senca pod palmovimi listi). Potek, širina ceste, fizika in kamere so enaki; vse je v `js/world-savusavu.js`.

- **Rob ceste**: namesto širokega bledega pasu s kotnimi zaplatami je ob asfaltu ozek mehak obrabljen pas, za njim kratka in višja trava, plezalke z rumenimi cvetovi, praproti, taro in grmi (tudi na širokih bankinah v ovinkih). Barva pasu je izmerjena na neutrjenih cestah v okolici: sivorjava (R : G : B = 1,03 : 1 : 0,73), ne rdečerjava.
- **Barve tal**: trava, gozd, dvorišča, igrišče in ribniki po letni mediani Sentinel-2 za 2021 (ESA WorldCover composite; gozd ima 0,69 svetlosti trave). Celice razreda 7 (»gola tla«) ob mestu so v resnici trava, dvorišča in strehe, zato tam ni več oranžne prsti; balvanov in skalnih plošč v travi ni več.
- **Drevesa**: krošnje ostajajo mehke krogle, zdaj z listi na površini. Višine so po karti krošenj Meta/WRI: ob cesti 4,6–8 m, 60 m stran 8–14 m (prej 10–22 m); v karti je do 15 m od roba 90 % celic z drevjem nizkih do 4 m, do 30 m 7 m, do 60 m 8 m.
- **Palme, drevesne praproti, banane**: pernati in deljeni listi z lastno senco namesto ploskih vesel.
- **Hiše**: valovita pločevina, napušči, okvirjena okna v vsakem nadstropju, vrata; pri večini hiš ob cesti veranda proti cesti znotraj obrisa s karte (nad njo balkon).
- **Ribniki**: v letni mediani v nobenem od štirih ni proste vode. Ribnik pri 420 m levo je zato vlažen travnik s šašem, trije ob obali (2800–2950 m levo) mangrove in drevje, visoko 1, 6,6 in 11 m.
- **Potoka in stezi** (OpenStreetMap): potok je ozka temna voda med zaraščenima bregovoma, stezi pohojena sled, ki se izgubi v travo (prej svetel turkizen trak z ostrim robom in oranžen pas). V mediani nobena od 84 točk ob potokih ne kaže odprte vode; NDVI je 0,82 in 0,68.
- **Igrišče**: pohojeno, napol golo (v mediani svetlejše in bolj rjavo od trave ob njem).
- **Mangrove ob obali** (2800–3290 m levo): nizke široke krošnje z listi, ki se začnejo tik nad vodo; v mediani imajo 0,8 svetlosti gozda.
- **Predpostavke** (vir jih ne potrdi): naklon streh, globina in delež verand, barve sten, rja, vrata, vrste in velikosti rastlin na bankini in ob potoku, širina stez, kje je rob obrabljen. S fotografijami kraja videz še ni primerjan: Wikimedia Commons je zahteve omejil (HTTP 429), Mapillary omrežje seje ne dovoli.
- **Obremenitev** (`tests/browser/perf.test.mjs`): prej 165 klicev (največ 192) in 570 tisoč oglišč (največ 653), zdaj 150 klicev (največ 167) in 605 tisoč oglišč (največ 702).
- **Ostane v skupnih datotekah**: svetloba (na 16,8° J je sonce opoldne od začetka februarja do začetka novembra na severu, 21. 6. približno 50° visoko; v igri je podnevi na jugozahodu, približno 42° visoko, kot na vseh progah brez polja `sonce`), barva plitvega morja, napis STOP na priključku pri 1620 m, gledalci ob štartu in cilju, drobni kamni ob cesti.

### Videz 27. 12. 2026

Tretji krog videza: svetloba, sence in drobni detajli na veji `proge/savusavu-videz-2512`. Drugi krog (primerjava s fotografijami) čaka, ker zbirke fotografij z odprto licenco iz okolja seje niso dosegljive. Potek, višine, širina ceste, fizika in kamere so enaki; vse je v `js/world-savusavu.js`.

- **Stik s tlemi**: rastline mečejo pravo senco; mehkih temnih lis pod njimi zaradi hitrosti ni več (28. 12.).
- **Hiše**: ob zidovih bližnjih hiš je pod napuščem do 1,9 m širok obrabljen pas zemlje, vznožek zidu je umazan, pod napuščem je zid temnejši. Okna imajo okvir in odsev neba, približno vsako tretje zaveso.
- **Palme**: na tleh pod krošnjo ležijo do trije suhi listi, tik ob cesti nobeden (samo na VISOKI).
- **Predpostavke** (vir jih ne potrdi): širina in barva pasu ob hišah, umazanija zidov, delež zaves, število suhih listov.
- **Hitrost, popravek 28. 12.** Na vseh stopnjah: senco meče polna krošnja brez listnih kartic; rastline sence ne lovijo; slike listov se berejo ceneje; šopi trave so redkejši in samo do 46 m (ob potokih ostanejo vsi, do 60 m). NIZKA in SREDNJA: 2 od 5 šopov, 3 kartice na kroglo krošnje, palma 14 listov, drevesna praprot 8. VISOKA: 3 od 5 šopov, 4 kartice, palma 20 listov, praprot 11, polno obrobje grmov, suhi listi na tleh. Razpredelnica je `FEW` v `js/world-savusavu.js`.
- **Čas sličice** proti `main` 091b87aa (mirujoč avto na mestu, kamera za avtom, programsko risanje, 844 × 390; strani rišeta izmenično, nikoli hkrati, mediana 9–25 krogov):

  | Mesto | VISOKA suho | VISOKA dež | SREDNJA suho | SREDNJA dež | NIZKA suho | NIZKA dež |
  |---|---|---|---|---|---|---|
  | 240 m | +9 % | +10 % (ponovitev +8 %) | +8 % (prvič +11 %, moteni krogi) | +8 % | +7 % | +9 % |
  | 740 m | +9 % | +7 % | +5 % | +4 % | +4 % | +4 % |
  | 1390 m | −4 % | −4 % | −4 % | −4 % | 0 % | 0 % |
  | 2300 m | +4 % | +5 % | +3 % | +4 % | +4 % | +4 % |
  | 3110 m | +3 % | +3 % | +3 % | +4 % | +5 % | +7 % |

  Pred popravkom je bila VISOKA suho pri +47 do +92 %. Proti `main` 593f2a6d (240, 740, 3110 m, suho): VISOKA +2 do +5 %, SREDNJA +2 do +6 %, NIZKA +5 do +8 %.
- **Obremenitev** (`tests/browser/perf.test.mjs`): 145 klicev (največ 159), 483 tisoč oglišč (največ 563; referenca proge 738).
- **Slike prej/potem** (dan in dež): veja `slike/savusavu-2712`.

### Videz 28. 12. 2026 (krog 5: materiali od blizu)

Veja `proge/savusavu-videz5-2712`. Potek, višine, širina ceste, fizika in kamere so enaki; vse je v `js/world-savusavu.js`, v barvah in ogliščih mreže, brez novih slik ali klicev risanja.

- **Trata** ima lise suhe (rumenkaste) in vlažne (temnejše) trave v dveh velikostih (približno 26 in 9 m), tudi v daljavi; v gozdu šibkejše.
- **Stene**: dve od petih pritličnih hiš do 40 m od ceste imata vodoravne deske (26 cm), druge omet s sledmi dežja pod delom oken.
- **Strehe** bližnjih hiš: rebra valovite pločevine, dvokapnice pravokotnih hiš so ob kapu bolj umazane.
- **Palme** do 22 m od ceste: brazgotine odpadlih listov v obročih in širše vznožje debla.
- **Predpostavke** (OpenStreetMap tu nima materiala nobene stene ali strehe, vir jih ne potrdi): delež desk, sledi dežja, rebra, lise trate, obroči debel. Barve ostajajo prejšnje.
- **Vir višin dreves**: stikalo `CANOPY_MAP`. `true` = karta krošenj Meta/WRI (kot doslej); `false` = brez nje: OpenStreetMap višin dreves tu nima, zato predpostavka 6–9 m, dlje od ceste do 40 % več, ribniki 6 m, mangrove ob obali 5–6,5 m. O viru odloči uporabnik; ob »ne« se popravijo tudi `README.md`, `docs/zasluge/savusavu.md` in ta dokument. Stikalo ne zajema mreže tal `dem` v `js/tracks/savusavu.js`, ki je bila s to karto narejena že 5. 12. in je na `main` (»Teren iz tal«).
- **Popravek hitrosti (28. 12.)**: prejšnja tabela je imela samo pet mest in je spregledala slabša. Neodvisni pregled je pri 740 m na NIZKI nameril do +15 %, naša ponovna meritev pa na NIZKI v suhem +7 % točno pri 740 m in do +15 % drugje (640 m, 2740 m). Vzrok so bila tla: njihov senčilnik je najdražji in je računal tudi točke, ki so jih nato zakrile hiše, debla in cesta. Tla se zdaj rišejo za drugimi neprozornimi stvarmi (`renderOrder` 5 v `js/world-savusavu.js`). Slika je enaka: na vseh treh stopnjah, v suhem in v dežju, se pri 340, 700, 1390 in 2740 m razlikuje največ 8 od 1,3 milijona točk.
- **Čas sličice** proti `main` 35b6786d po popravku (vsa proga na 100 m in dodatna mesta, skupaj 41; mediana 5 izmeničnih krogov, ena stran naenkrat; programsko risanje, zato je na telefonu prihranek lahko manjši):

  | Mesto | VISOKA suho | VISOKA dež | SREDNJA suho | SREDNJA dež | NIZKA suho | NIZKA dež |
  |---|---|---|---|---|---|---|
  | 240 m | −9 % | −10 % | −8 % | −11 % | −10 % | −13 % |
  | 700 m | −2 % | −2 % | −2 % | −7 % | −1 % | −2 % |
  | 720 m | −5 % | −9 % | −7 % | −7 % | −3 % | −4 % |
  | 740 m | −7 % | −7 % | −9 % | −11 % | −4 % | −6 % |
  | 760 m | −8 % | −9 % | −12 % | −12 % | −10 % | −12 % |
  | 1390 m | −23 % | −24 % | −23 % | −23 % | −17 % | −18 % |
  | 2300 m | −14 % | −15 % | −12 % | −15 % | −14 % | −12 % |
  | 2540 m | −3 % | −1 % | +2 % | 0 % | 0 % | −1 % |
  | 2740 m | −7 % | −6 % | −7 % | −8 % | −1 % | −3 % |
  | 3110 m | −15 % | −13 % | −15 % | −16 % | −11 % | −14 % |
  | **najslabše od 41 mest** | −2 % | −1 % | +2 % | 0 % | 0 % | −1 % |
  | **povprečje 41 mest** | −15 % | −14 % | −15 % | −16 % | −12 % | −13 % |
- **Obremenitev** (`tests/browser/perf.test.mjs`): 145 klicev (največ 161), 513 tisoč oglišč (največ 595).
- **Slike** (`main` levo, zdaj desno; dan in dež; višine krošenj s karto levo in brez nje desno): veja `slike/savusavu-2712`, mapa `krog5`.

### Videz 28. 12. 2026 (krog 6: druga primerjava z resničnostjo)

Veja `proge/savusavu-videz6-2712`. Primerjava igre od zgoraj s kompozitom Sentinel-2 iz leta 2021 (ESA WorldCover) in z mediano osmih jasnih posnetkov Sentinel-2 L2A iz let 2025 in 2026. Potek, višine, širina ceste, fizika in kamere so enaki; spremenjen je samo `js/world-savusavu.js`, samo barve, brez novih oglišč, slik ali klicev risanja.

| Kaj | Satelit 2021 / 2025–26 | Igra v krogu 5 | Igra zdaj |
|---|---|---|---|
| Strehe (276 večjih hiš do 130 m) | 45 % cinkovih, 17 % belih, 14 % postaranih, 10 % zelenih, 9 % rdečih, 4 % modrih | po četrtina golih, rdečih, modrih in zelenih | vsaka izmerjena hiša ima svojo barvo, druge v enakih deležih |
| Tla do 115 m od ceste | na približno 35 % celic vsaj nekaj golih tal; gola tla 1,03 : 1 : 0,8 | trava skoraj povsod | gola tla po mreži 10 m (`BARE`): dvorišča, mesto, planota |
| Asfalt (R : G : B) | 0,90 : 1 : 0,77 / 0,95 : 1 : 0,77 | 0,85 : 1 : 1,00 (modrikast) | 0,94 : 1 : 0,82 |
| Trava (R : G : B) | 0,72 : 1 : 0,58 / 0,75 : 1 : 0,59 | 0,55 : 1 : 0,37 | 0,61 : 1 : 0,44 |

- **Zanesljivost**: slikovna točka je 10 m. Vrsta strehe se med letoma 2021 in 2025–26 natančno ujema samo pri 47 % hiš (zamenjave so večinoma med svetlo, cinkovo in postarano; rdeče in zelene so večinoma iste). Barva posamezne hiše je zato ocena, zanesljivejši je skupni delež nepobarvanih in belih streh (približno tri četrtine).
- **Ostaja drugače**: morje je v igri precej svetlejše in bolj modro kot na posnetkih; trava je še vedno nekoliko bolj zelena.
- **Čas sličice** proti `main` 35b6786d (kot zgoraj, mediana 7 izmeničnih krogov, pri NIZKI 11):

  | Mesto | VISOKA suho | VISOKA dež | SREDNJA suho | SREDNJA dež | NIZKA suho | NIZKA dež |
  |---|---|---|---|---|---|---|
  | 240 m | +4 % | +5 % | +7 % | +5 % | +7 % | +8 % |
  | 740 m | +5 % | +6 % | +5 % | +4 % | +7 % | +6 % |
  | 1390 m | −8 % | −7 % | −8 % | −8 % | +2 % | +2 % |
  | 2300 m | +3 % | +3 % | +2 % | +2 % | +5 % | +4 % |
  | 3110 m | +2 % | 0 % | +4 % | +6 % | +7 % | +7 % |
- **Obremenitev** (`tests/browser/perf.test.mjs`): 145 klicev (največ 161), 513 tisoč oglišč (največ 595), enako kot v krogu 5.
- **Slike** (`main` levo, zdaj desno; dan in dež; primerjava od zgoraj): veja `slike/savusavu-2712`, mapa `krog6`.

### Videz 28. 12. 2026 (krog 7: zadnji pregled desetih najšibkejših mest)

Veja `proge/savusavu-videz7-2712`. Pregled vse proge na 140 m, v suhem in dežju, s kamero za avtom. Potek, višine, širina ceste, fizika in kamere so enaki; spremenjen je samo `js/world-savusavu.js`.

| Šibko mesto | Prej | Zdaj |
|---|---|---|
| Morje (2720, 2860, 3240–3300 m) | živo modro z risanimi valovi, oster rob | barva po Sentinel-2, drobno valovanje, ob vodni črti pas blata in peska |
| Brežina makadamske ceste (1600 m) | gola in temna | porasla z grmi in šopi |
| Strma brežina (1040 m) | gola | več grmov; najbolj strm del pod cesto v ozadju ostaja gol |
| Makadamske stranske ceste (60, 200, 1600, 3140 m) | enako svetle, oglat rob | kolesnici, travnat greben na sredini, mehek rob |
| Prazne trate (1180, 1460, 2020, 2900–3240 m) | skoraj brez rastlin | skupine nizkega grmičevja in šopov |
| Velike stavbe (60, 340, 480, 2560 m) | gladke stene | ozke police med nadstropji s senco (predpostavka: OSM tega ne pove) |
| Grmi (1040, 1740, 2900, 3240 m) | enake krogle v vrstah | različno visoki, široki in nesomerni |
| Mangrove (2860–2900 m) | enobarven blok, oster rob | različni odtenki, nizko grmičevje na robu proti cesti |

- **Barva morja** (R : G : B, linearno): Sentinel-2 iz leta 2021 na sredini zaliva 0,40 : 1 : 0,94 in ob obali 0,60 : 1 : 0,86; mediana 2025–26 0,38 : 1 : 0,97. Igra na sliki pri 3300 m: `main` 0,10 : 1 : 1,81, zdaj 0,34 : 1 : 0,80.
- **Ostaja**: kratka odbojna ograja pri 1460–1480 m stoji na pobočju stran od ceste (skupno pravilo `railDrop`); kvadratne asfaltne zaplate, nazobčan rob asfalta in skupine gledalcev so skupni gradniki.
- **Čas sličice** proti `main` 35b6786d, »Grafika: Normalno« (41 mest, mediana 5 izmeničnih krogov, programsko risanje):

  | Mesto | VISOKA suho | VISOKA dež | SREDNJA suho | SREDNJA dež | NIZKA suho | NIZKA dež |
  |---|---|---|---|---|---|---|
  | 240 m | −7 % | −6 % | −10 % | −9 % | −8 % | −9 % |
  | 740 m | −4 % | −5 % | −9 % | −11 % | −5 % | −7 % |
  | 1390 m | −20 % | −21 % | −22 % | −24 % | −15 % | −17 % |
  | 1640 m | −17 % | −19 % | −21 % | −20 % | −12 % | −14 % |
  | 2300 m | −11 % | −11 % | −10 % | −14 % | −10 % | −13 % |
  | 2540 m | +2 % | 0 % | +1 % | 0 % | −1 % | −3 % |
  | 2740 m | −5 % | −2 % | −8 % | −4 % | +5 % | +1 % |
  | 3110 m | −10 % | −13 % | −12 % | −14 % | −8 % | −10 % |
  | 3240 m | −18 % | −20 % | −18 % | −24 % | −20 % | −21 % |
  | **najslabše od 41** | +2 % (700 m) | 0 % (2540 m) | +1 % (2540 m) | +3 % (340 m) | +5 % (2740 m) | +3 % (2340 m) |
  | **povprečje 41** | −11 % | −12 % | −14 % | −14 % | −10 % | −11 % |

- **S cenejšimi sencami** (privzeto na telefonu; 41 mest, 3 krogi) je povprečje −8 %, −4 %, −8 %, −7 %, −6 %, −6 % (stolpci kot zgoraj). Vse meritve z +8 % ali več so bile ponovljene; velike razlike so bile šum, najvišja ponovljena vrednost je +8 % (640 m, VISOKA suho):

  | Cenejše sence (stopnja, vreme) | Mesto | 3 krogi | ponovitev, 9 krogov |
  |---|---|---|---|
  | VISOKA dež | 740 m | +19 % | +5 % in +2 % |
  | VISOKA dež | 1840 m | +14 % | −11 % |
  | VISOKA dež | 240 m | +12 % | −1 % |
  | VISOKA dež | 2340 m | +11 % | 0 % |
  | VISOKA dež | 140 m | +8 % | +1 % |
  | VISOKA dež | 840 m | +8 % | 0 % |
  | VISOKA dež | 2740 m | +8 % | −1 % |
  | VISOKA suho | 700 m | +10 % | +7 % |
  | VISOKA suho | 760 m | +10 % | −3 % in +2 % |
  | VISOKA suho | 780 m | +9 % | −1 % |
  | SREDNJA dež | 240 m | +10 % | −3 % |
  | SREDNJA suho | 2640 m | +8 % | −4 % |
  | NIZKA dež | 40 m | +8 % | −7 % |
- **Preverjanje** proti novemu `main` 88f00787 (table ob startu, kontrolnih točkah in cilju) na 6 mestih, suho, 5 krogov: VISOKA od −19 do 0 %, NIZKA od −21 do +1 %.
- **Obremenitev** (`tests/browser/perf.test.mjs`): 161 klicev (največ 176), 545 tisoč oglišč (največ 617).
- **Slike** (`main` levo, zdaj desno; suho in dež): veja `slike/savusavu-2712`, mapa `krog7`.
