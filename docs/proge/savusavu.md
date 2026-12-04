# Savusavu, Fidži (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `savusavu` (`js/tracks/savusavu.js`)

Zahodni konec obalne ceste vzhodno od Savusavuja na južni obali otoka Vanua Levu (glavna cesta po južni strani otoka), v pravem merilu. Proga se začne na planoti pri letališču (~5 m, 16,7984° J, 179,3391° V), gre proti severu čez nizko gozdnato sleme (~78 m) in se spusti do roba mesta nad zalivom (~12 m, 16,7801° J, 179,3380° V): 2,49 km, 431 °/km, 50 % ravnin, brez lasnic. Za ciljem cesta pelje še ~190 m. **Levi promet** (`def.leftHand`). Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Hải Vânu):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 90: več jih za ciljem ne bi imelo prostora), start na planoti (štartna mreža za črto), vzpon na sleme in spust do mesta. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 1:07, srebrna 1:10, bronasta 1:15, v dežju 1:22 / 1:26 / 1:32; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji in odprti avtobusi med vasmi, tovornjaki, malo motorjev; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do Savusavuja. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Savusavuja v …«.
- **Imena pod uro**: Planota pri letališču, Sleme · 78 m, Nad zalivom Savusavu in Savusavu na cilju; komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). OpenStreetMap nima podatka o širini ceste (oznake ceste: »Viri stavb in oznake ceste«); v igri je cesta široka 10 m, da je prostora za tekmece. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, gor in dol, kot gre cesta, glajenje, največ 12 %).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.savusavu`, tropski kot Hải Vân):

- **Tropski gozd in vrtovi**: vlažen tropski gozd na slemenu, kokosove palme in vrtovi ob hišah, trava na planoti (raba tal iz ESA WorldCover in naklonov višinskega modela). Rdečerjava vulkanska prst v usekih, temen bazalt v redkih pečinah. Barve tal so iz satelitskega posnetka Sentinel-2 (21. 7. 2024). Brez snega, brez ovc in brez predora.
- **Stavbe**: hiše s strehami iz valovite pločevine ob cesti (obrisi iz OpenStreetMap, 708 stavb do 430 m od ceste, 83 na svojem obrisu: »Stavbe po obrisih«; brez imen in napisov), na robu mesta gostejše; potoki pod cesto.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): hribi notranjosti otoka, obala in zaliv Savusavu.
- **Cesta**: bela prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena), obrabljen asfalt s krpami, rdečerjav prah vulkanske prsti, ki ga dež spere na rob asfalta; jeklene varnostne ograje, kjer teren pada; nobenih imen podjetij ali znakov služb.
- **Izletna cona** (`docs/proge-po-drzavah.md`): ograja, zid ali prepad do 3 m od roba asfalta na 0 % dolžine (v igri; povprečno 6,8 m do roba proge). Rob proge avto ustavi, zato ne pade čez rob (pravilo »Padec čez rob samo na Killarju«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo SAVUSAVU (pod njo VANUA LEVU), transparent SAVUSAVU · VANUA LEVU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: Wikimedia Commons in Mapillary iz okolja seje nista bila dosegljiva, zato je videz narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Približki**: drevesa, palme, grmovje, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Hiše so generične.
- **Pravno**: samo zemljepisna imena (Savusavu, Vanua Levu); brez imen letovišč, trgovin, marin, letališča in oseb.

## Ob cesti

Stranske ulice in dovozi, ki se priključijo na glavno cesto (`js/world-savusavu-obcestje.js`, potek in razred iz OpenStreetMap, slike prej in potem v `docs/slike/savusavu/`):

- **Katere**: 14 poti med startom in ciljem, od roba asfalta v igri navzven, največ 70 m od ceste (120 m po poti). Terciarna 42164592 (49 m za startom); stanovanjske 401685120 (132 m), 401685119 in 996474499 (189 m, druga nasproti drugi), 401684811 (524 m), 401684810 (654 m), 1101650713 (812 m), 223938129 (1855 m) in 401622110 (2423 m); servisna 401683563 (1534 m); neklasificirana 401683564, stanovanjska 223937585 in dovoz 1065339441 v enem križišču (1618 m, dovoz se od neklasificirane odcepi 9 m od ceste); dovoz 223937775 (1697 m).
- **Samo grafika**: teren, cesta, njen nevidni rob in vožnja so nespremenjeni (namenoma ne `def.sideRoads`, ki bi poti naredil prevozne). Pot se konča, kjer se začne morje, voda iz OpenStreetMap ali hiša, ki jo igra riše; na njej ni palm, dreves, skal ali gledalcev.
- **Ob ustju**: jeklena ograja na zunanji strani ovinka se čez ustje odpre (1,5 m od robov poti, brez ostanka, krajšega od 12 m), pri 401683563, 223937585 in 223938129. Štirje beli smerniki, ki bi stali sredi ustja, so odstranjeni.
- **Površina**: oznako `surface=unpaved` ima 7 poti, preostalih 7 nima oznake `surface` (vse označene ob tej cesti so neasfaltirane). Narisane so kot makadam v teksturi in barvi makadamske bankine glavne ceste (želja uporabnika 2. 11. 2026, `docs/igra.md`, »Makadam«), kolesnice malo svetlejše; v dežju so temnejše kot bankina.
- **Predpostavke** (OpenStreetMap tu nima širin): širina po razredu (terciarna 5,5 m, neklasificirana 5 m, stanovanjska 4,5 m, servisna 3,5 m, dovoz 3 m), ustje 2,5 m širše, ki se zoži v prvih 6 m za asfaltom; čez jarek ob cesti gre pot po nasipu (cev pod njim ni narisana). Cesta v igri je širša od prave, zato se pot začne na robu asfalta v igri.
- **Ni narisano**: poti za ciljem (kraka križišča na koncu mesta) in za startom (steza in ploščadi letališča, zunaj pogleda kamere za avtom); nobenih imen.
- **Odprto vprašanje**: (a) vseh 14 poti kot makadam (`savusavu-177m-po.webp`) ali (b) samo 7 z oznako `unpaved` (`savusavu-177m-b-samo-oznacene.webp`).
- **Zmogljivost**: makadam je v mreži bankine glavne ceste, brežine ob robovih v kosih okolice: brez lastnih klicev risanja. Na telefonu 171 klicev na sliko (največ 210, prej 170 in 209), 405 tisoč oglišč (največ 493 tisoč, prej 398 in 491 tisoč).

## Dodelava (lastni svet)

Lasten graditelj `js/world-savusavu.js` (ovije `L.extra` skupnega sveta prelaza, ki ostane za druge proge nespremenjen); slike prej in potem `docs/slike/savusavu/dodelava-<m>m-{pred,po}.webp` (400, 1615, 2150, 2420 m).

- **Zanimivosti**: 8 namesto 4 (`js/tracks/savusavu.js`, imena tudi v `js/lang.js`), samo zemljepisna imena.
- **Tropsko rastje ob cesti**: kokosove palme (ukrivljeno, tanjšajoče se deblo, del suhih listov), drevesne praproti, bananovci, kruhovci, afriški tulipanovci s cvetovi, hibiskus; v vasi več palm in hibiskusa, v gozdu praproti in bananovci. Delež in razmik po rabi tal ESA WorldCover in naklonu, lega po zgoščevanju, ne po resničnih drevesih.
- **Mangrove**: dve vrsti na robu otočka Nawi po OpenStreetMap (`natural=wetland`, `wetland=mangrove`, 1184782367), nizke krošnje na koreninah. Drugo območje (1184782368, 515 m od ceste) ni narisano. Ob ribnikih trstičje.
- **Daljava**: mokri pas v pogledu v daljavo je modrozelen (zaliv).
- **Predpostavke**: vrste in deleži dreves po splošnem poznavanju obale Vanua Levu (ni fotografij z istih mest); višina mangrov 4–5 m; mangrove in morje s kamero za avtom niso vidni na slikah (313 m od ceste).
- **Zmogljivost**: vse v obstoječih kosih okolice, brez novih mrež: na sliko največ 232 klicev (prej 226), 665 tisoč oglišč (prej 610 tisoč), meja 300 in 900 tisoč.

## Stavbe po obrisih (realizem)

`js/world-savusavu.js` (ovije še `L.pre`): 83 od 708 stavb do 430 m od ceste stoji na svojem obrisu iz OpenStreetMap namesto na pravokotniku okoli njega: stavbe v obliki L ali U in druge, ki pokrijejo manj kot 80 % pravokotnika (69), in daljše od 34 m ali širše od 20 m (14; skupni svet jih odreže na 34 × 20 m, npr. 67 m dolgo stavbo ob glavni ulici). Obrisi iz OpenStreetMap, poenostavljeni na 0,3 m (prvič prenešeni prek Overture Maps, izdaja 2026-11-18.0; preverjeni proti OpenStreetMap 4. 12. 2026: »Viri stavb in oznake ceste«). Slike `docs/slike/savusavu/obrisi-<m>m-{pred,po}.webp` (30 m, 2400 m).

- **Videz** kot pri drugih hišah skupnega sveta: kamnit podstavek, lesena etaža (velika hiša dve), okna na vsake 4 m stene; streha iz valovite pločevine (barva iz `L.roofs`).
- **Predpostavke**: OpenStreetMap tu nima višine, oblike strehe ali barve za nobeno od teh stavb, zato je višina tista iz skupnega sveta (3,2 m, velika hiša 6,2 m), streha nizka in ravna na obrisu s 40 cm napusča. Stojnic in lop (manj kot 30 m²) ne spreminja. Stavba, ki bi ji širša cesta v igri ali morje vzela vogal, ostane pravokotna.
- **Ni uporabljeno**: barve streh iz Sentinel-2 (piksel 10 m je za te strehe pregrob, pri 363 od 960 stavb prevlada rastje); širina ceste (OpenStreetMap je nima); višinski profil že sledi Copernicus DEM (največ 3,5 m odmika).
- **Zmogljivost**: obrisi v obstoječih kosih okolice: na sliko največ 232 klicev (prej 232), 668 tisoč oglišč (prej 665 tisoč), meja 300 in 900 tisoč.

## Viri stavb in oznake ceste (4. 12. 2026)

Primerjava z OpenStreetMap neposredno (`api.openstreetmap.org`, okvir proge, 1695 stavb), prej dosegljiv samo prek Overture Maps.

- **Stavbe** (`def.bld`, 960 do 700 m od ceste): 958 se z OpenStreetMap ujema (središče do 0,3 m, enake mere, smer in višina iz `building:levels` pri treh). Dve sta bili v kopiji Overture zamaknjeni in sta zdaj tam, kjer ju ima OpenStreetMap: pot 1148279736 (7,5 m, 257 m od ceste) in 1148279737 (3,6 m, 165 m od ceste). Novih stavb v OpenStreetMap v pasu ni.
- **Obrisi** (83, »Stavbe po obrisih«): vsi se z obrisi iz OpenStreetMap, poenostavljenimi na 0,3 m, ujemajo do 0,26 m, zato ostanejo. Nobena stavba ni samo iz Overture (orodje je že prej vzelo samo stavbe z virom OpenStreetMap).
- **Cesta proge** (vidik 6): ves odsek od starta do cilja je `highway=secondary`, `lanes=2`, `surface=asphalt` (poti 223935821, 508816750, 508816753, 508816755); oznake `width` nima nobena. V igri ostane kot je: dva pasova z belo sredinsko črto, asfalt, širina 10 m (`halfWidth: 5`, prostor za tekmece). ~100 m za ciljem ima OpenStreetMap 50 m ceste razdeljene na dva enosmerna kraka (`oneway=yes`, 2 pasova); v igri ostane ena cesta.
- **Stranske poti** (»Ob cesti«): `surface=unpaved` ima še vedno 7 poti, 7 jih nima oznake; `width` in `lanes` nima nobena, zato ostanejo širine po razredu.
- **Zmogljivost**: brez sprememb (isto število stavb in obrisov).
- Ročni popravek dveh stavb v `js/tracks/savusavu.js` bi ponoven zagon orodja (Overture) povozil; zapisano v komentarju tam.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py savusavu --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.
