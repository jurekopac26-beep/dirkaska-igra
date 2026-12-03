# Promet: Južna Evropa (`traffic: 'jev'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.jev`): Italy, Spain, Portugal, Slovenia.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet jev` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vrste vozil v prometu (viri)

Novi avti 2025: Italija ~1,52 mio. (SUV skoraj 58 %, največ majhni in kompaktni SUV; najbolje prodajan je mali mestni avto segmenta A,
~102 tisoč), Španija 1,15 mio. (SUV ~62 %: kompaktni 37,4 %, majhni 19,1 %; najbolje prodajan je mestni hatchback segmenta B),
Portugalska 225 tisoč osebnih (vodita majhen SUV in mestni hatchback). V voznem parku (vozila na cesti, ne samo nova) je še več
hatchbackov B in C, karavanov ter dostavnikov; v Sloveniji prevladujejo mestni hatchbacki B (doma izdelani), kompaktni hatchbacki C in karavani.

| # | vrsta (po obliki) | dolžina | zakaj v prometu | vir |
|---|---|---|---|---|
| 1 | mestni hatchback, 5 vrat (segment B) | ~4,05 m | največ v voznem parku vseh štirih držav; najbolje prodajan v Španiji 2025 | ANFAC 2025; ACAP 2025; SURS |
| 2 | majhen SUV / crossover (segment B) | ~4,2 m | najhitreje rastoč; 19,1 % trga v Španiji, vodilni v Italiji in Portugalski | ANFAC 2025; UNRAE 2025; ACAP 2025 |
| 3 | mali mestni avto, visok, 5 vrat (segment A) | ~3,65 m | najbolje prodajan avto v Italiji 2025; v Italiji največ v Evropi | UNRAE 2025; ANFIA |
| 4 | kompaktni hatchback, 5 vrat (segment C) | ~4,3 m | veliko v voznem parku (Slovenija, Španija, Italija) | ANFAC; SURS; ACEA |
| 5 | kompaktni SUV (segment C) | ~4,5 m | 37,4 % trga v Španiji 2025, velik delež v Italiji | ANFAC 2025; UNRAE 2025 |
| 6 | karavan (kombilimuzina) segmenta C | ~4,6 m | pogost v Sloveniji in Italiji | SURS; UNRAE |
| 7 | majhen dostavnik / kombi z drsnimi vrati | ~4,4 m | obrtniki in družine; vodilni lahki gospodarski v Italiji in Španiji | UNRAE (LCV); ANFAC (LCV) |
| 8 | velik dostavnik (furgon), visoka streha | ~5,4–6 m | najpogostejše lahko gospodarsko vozilo v Italiji | UNRAE (LCV) |
| 9 | limuzina s štirimi vrati (segment C/D) | ~4,6 m | taksiji v Španiji in Portugalski | ANFAC; ACAP |
| 10 | srednji dostavnik / kombi za potnike | ~5,0 m | dostava, prevozi turistov | UNRAE (LCV); ANFAC (LCV) |
| 11 | dvosedežni mikroavto (in lahki štirikolesnik) | ~2,7 m | mestna središča Italije, Španije, Portugalske | UNRAE; ANFAC |
| 12 | enoprostorec (MPV) | ~4,4 m | še pogost v voznem parku, novih manj | ANFAC; ACAP |

Viri (javni statistični podatki, brez znamk v igri): UNRAE (Italija, registracije 2025, unrae.it), ANFAC (Španija, matriculaciones
2025, anfac.com; segmenti po Autofácil), ACAP (Portugalska, mercado automóvel 2025, acap.pt), SURS (Slovenija, registrirana cestna
vozila), ACEA (EU, segmenti), European Alternative Fuels Observatory (Italija 2025).

## Vozila

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | gekon | GEKON | mestni hatchback B, 5 vrat (zaobljena streha, pas oken se dviga, pokončne zadnje luči) | 4.05 m | bela, srebrna, rdeča, svetlo modra | vrsta 1 zgoraj (UNRAE, ANFAC, ACAP) |
| 2 | muflon | MUFLON | majhen SUV B, 5 vrat (zadaj padajoča streha, razdeljeni žarometi, vodoravne luči s trakom) | 4.2 m | bela, srebrna, svetlo modra, rdeča | vrsta 2 zgoraj (ANFAC, UNRAE, ACAP) |
| 3 | polh | POLH | mali mestni avto A, visok, 5 vrat (zaobljena streha, ovalni žarometi, kromirana letev, meglenke, črna zaščitna letev) | 3.65 m | bela, srebrna, mentolna, rdeča | vrsta 3 zgoraj (UNRAE, ANFIA) |
| 4 | geneta | GENETA | kompaktni hatchback C, 5 vrat (streha zadaj pada, nagnjeno zadnje okno, ozki oglati žarometi s svetlim trakom, trapezna maska, vodoravne luči do vrat prtljažnika) | 4.3 m | bela, srebrna, svetlo modra, oranžna | vrsta 4 zgoraj (ANFAC, SURS, ACEA) |
| 5 | kameleon | KAMELEON | kompaktni SUV C, 5 vrat (ozki žarometi s svetlobnim trakom čez nos, nizka maska s tremi letvami, ležeče zadnje luči s trakom, svetla streha druge barve, temne obloge lokov in pragov; iz VIKUNJE, različica B, raztegnjen) | 4.5 m | svetla kaki zelena, peščena bela, opečno rdeča, modra | vrsta 5 zgoraj (ANFAC, UNRAE) |
| 6 | cebelar | ČEBELAR | kompaktni karavan C, 5 vrat (karavanska izvedenka GENETE: dolga ravna streha do skoraj pokončnih zadnjih vrat, tretje stransko okno, strešna nosilca, pokončne zadnje luči ob steklu) | 4.6 m | srebrna, bela, modra, bež | vrsta 6 (SURS, UNRAE) |
| 7 | podlasica | PODLASICA | (prej DIHUR) majhen kombi, osebna izvedenka z drsnimi vrati (iz DROMEDARJA: nižja streha 1,85 m, steklo po vsem boku, vodilo drsnih vrat ob pasu, dvignjena zadnja vrata) | 4.4 m | bela, srebrna, svetlo modra, bež, rdeča | vrsta 7 (UNRAE, ANFAC) |
| 8 | medvedjica | MEDVEDJICA | velik dostavnik (furgon) z visoko streho, 5 vrat (iz ŽIRAFE: streha 2,48 m s poševnim čelom, zaprt tovorni del brez stranskih oken, drsna vrata desno, voznik levo, pregrada s steklom, tovorno dno, zadnja vrata z dvema oknoma in navpično razdelitvijo, vzdolžna rebra na boku) | 5.38 m | bela, srebrna, svetlo siva, svetlo modra, rdeča | vrsta 8 (UNRAE LCV) |
| 9 | delfin | DELFIN | limuzina s štirimi vrati in ločeno prtljažnico C/D, pogosto taksi (iz IBISA, krajša in ožja; na strehi ozek svetlobni modul z zeleno lučjo »prost« namesto rumenega napisa) | 4.6 m | bela, slonokoščena, srebrna, svetlo modra, svetlo siva | vrsta 9 (ANFAC, ACAP) |
| 10 | poskok | POSKOK | srednji kombi za potnike, 5 vrat (iz MROŽA: srednje visoka streha, stranska okna po vsej dolžini, drsna vrata desno, za sprednjima sedežema dve klopi po tri sedeže namesto pregrade) | 5.0 m | bela, srebrna, svetlo modra, bež, svetlo siva | vrsta 10 (UNRAE LCV, ANFAC LCV) |
| 11 | scurek | ŠČUREK | dvosedežni mikro avto, 3 vrata (iz MAKAKA, skrajšan na 2,7 m: dolga vrata, za sedežema prtljažna polica namesto zadnje klopi) | 2.7 m | bela, svetlo meta, rumena, svetlo siva, breskev | vrsta 11 (UNRAE, ANFAC) |
| 12 | zelva | ŽELVA | enoprostorec (MPV) s petimi sedeži, 5 vrat (iz BIVOLA: kratek pokrov, dolga visoka streha, lebdeča streha s črnimi stebrički; ena zadnja klop, za njo prtljažnik) | 4.4 m | srebrna, bela, svetlo modra, bež, svetlo zelenkasta | vrsta 12 (ANFAC, ACAP) |
