# Promet: Južna Evropa (`traffic: 'jev'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.jev`): Italy, Spain, Portugal, Slovenia.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet jev` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Seznam 12 najpogostejših avtov (posodobitev 3. 12., seja P28)

Naročilo uporabnika 3. 12. (14.20): vozila podobna 12 najbolj prodajanim oziroma najpogostejšim avtom regije. Seznam iz prodaje 2025
(Italija, Španija, Portugalska, Slovenija) in voznega parka; samo vrsta po obliki, dolžina in pogoste barve. Brez znamk in modelov.

| # | vrsta (oblika) | dolžina | pogoste barve | vozilo v igri | vir |
|---|---|---|---|---|---|
| 1 | mali mestni avto A, visok, 5 vrat | ~3,65 m | bela, siva, rdeča, modra | POLH | J1, J2 |
| 2 | cenovni mali hatchback B, 5 vrat | ~4,1 m | siva, bela, rdeča, modra | GEKON | J1, J3 |
| 3 | kratek majhen SUV B | ~4,1 m | siva, bela, modra, rdeča | MUFLON | J2 |
| 4 | mali hatchback B, 5 vrat | ~4,05 m | siva, bela, rdeča, modra | GEKON | J3, J4, J5 |
| 5 | majhen SUV B (crossover) | ~4,2–4,3 m | siva, bela, modra, rdeča | MUFLON | J2, J3, J4 |
| 6 | kompaktni SUV C, oglat | ~4,35–4,5 m | siva, bela, kaki, modra | KAMELEON | J2, J3 |
| 7 | kompaktni hatchback C, 5 vrat | ~4,3 m | siva, bela, modra, srebrna | GENETA | J3, J5 |
| 8 | mali trivratni mestni avto A, zaobljen | ~3,6 m | bela, siva, svetlo modra, rdeča | **ni ga** (predaja) | J2, J6 |
| 9 | kompaktni karavan / liftback C | ~4,6–4,7 m | siva, srebrna, bela, modra | ČEBELAR | J5 |
| 10 | limuzina C/D (taksi) | ~4,6 m | bela, siva, srebrna | DELFIN | J3, J4 |
| 11 | majhen kombi z drsnimi vrati | ~4,4 m | bela, siva, modra | PODLASICA | J2, J3 |
| 12 | enoprostorec | ~4,4 m | siva, srebrna, bela, modra | ŽELVA | J3, J4 |

Barve: siva 27,3 % pri evropskih kupcih (J7); v Španiji med pregledanimi rabljenimi siva 28,7 %, bela 27 %, črna 26,5 % (J8; črna v igri
ni dovoljena). Prva barva osebnih vozil je zato siva ali bela, sledijo rdeča, modra, srebrna; oranžna (prej GENETA), mentolna (POLH), bež
in zelenkasta (ŽELVA, ČEBELAR) niso med pogostimi in so odstranjene. Mere obstoječih vozil (dolžina, medosje 2,4–2,8 m) ustrezajo razredom.
Furgoni MEDVEDJICA, POSKOK in mikroavto ŠČUREK niso na seznamu avtov, so pa pogosti v prometu (lahka gospodarska vozila, mestna središča): ostanejo.

Viri: J1 UNRAE, Italija 2025 po modelih (prvi mali visok mestni avto A, ~102 tisoč; 2. cenovni mali hatchback; 3. kratek majhen SUV),
prek ACI L'Automobile in Motor1 Italia; J2 UNRAE 2025, segmenta A in B; J3 ANFAC, Španija 2025 (1,148 mio; prvi cenovni mali hatchback,
2. mali hatchback, 3. majhen SUV), prek Motor1 España; J4 ACAP, Portugalska 2025; J5 SURS, registrirana cestna vozila (Slovenija:
mali hatchbacki B, kompaktni hatchbacki in karavani C); J6 ANFIA, vozni park Italije (segment A); J7 BASF Color Report 2025 prek
coches.com; J8 carVertical, barve pregledanih rabljenih avtov v Španiji, prek Autofácil.

## Vrste vozil v prometu (prva raziskava)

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
| 1 | gekon | GEKON | mestni hatchback B, 5 vrat (zaobljena streha, pas oken se dviga, pokončne zadnje luči) | 4.05 m | siva, bela, rdeča, modra | vrsta 1 zgoraj (UNRAE, ANFAC, ACAP) |
| 2 | muflon | MUFLON | majhen SUV B, 5 vrat (zadaj padajoča streha, razdeljeni žarometi, vodoravne luči s trakom) | 4.2 m | siva, bela, modra, rdeča | vrsta 2 zgoraj (ANFAC, UNRAE, ACAP) |
| 3 | polh | POLH | mali mestni avto A, visok, 5 vrat (zaobljena streha, ovalni žarometi, kromirana letev, meglenke, črna zaščitna letev) | 3.65 m | bela, siva, rdeča, modra | vrsta 3 zgoraj (UNRAE, ANFIA) |
| 4 | geneta | GENETA | kompaktni hatchback C, 5 vrat (streha zadaj pada, nagnjeno zadnje okno, ozki oglati žarometi s svetlim trakom, trapezna maska, vodoravne luči do vrat prtljažnika) | 4.3 m | siva, bela, modra, srebrna | vrsta 4 zgoraj (ANFAC, SURS, ACEA) |
| 5 | kameleon | KAMELEON | kompaktni SUV C, 5 vrat (ozki žarometi s svetlobnim trakom čez nos, nizka maska s tremi letvami, ležeče zadnje luči s trakom, svetla streha druge barve, temne obloge lokov in pragov; iz VIKUNJE, različica B, raztegnjen) | 4.5 m | siva, bela, svetla kaki, modra | vrsta 5 zgoraj (ANFAC, UNRAE) |
| 6 | cebelar | ČEBELAR | kompaktni karavan C, 5 vrat (karavanska izvedenka GENETE: dolga ravna streha do skoraj pokončnih zadnjih vrat, tretje stransko okno, strešna nosilca, pokončne zadnje luči ob steklu) | 4.6 m | siva, srebrna, bela, modra | vrsta 6 (SURS, UNRAE) |
| 7 | podlasica | PODLASICA | (prej DIHUR) majhen kombi, osebna izvedenka z drsnimi vrati (iz DROMEDARJA: nižja streha 1,85 m, steklo po vsem boku, vodilo drsnih vrat ob pasu, dvignjena zadnja vrata) | 4.4 m | bela, srebrna, svetlo modra, bež, rdeča | vrsta 7 (UNRAE, ANFAC) |
| 8 | medvedjica | MEDVEDJICA | velik dostavnik (furgon) z visoko streho, 5 vrat (iz ŽIRAFE: streha 2,48 m s poševnim čelom, zaprt tovorni del brez stranskih oken, drsna vrata desno, voznik levo, pregrada s steklom, tovorno dno, zadnja vrata z dvema oknoma in navpično razdelitvijo, vzdolžna rebra na boku) | 5.38 m | bela, srebrna, svetlo siva, svetlo modra, rdeča | vrsta 8 (UNRAE LCV) |
| 9 | delfin | DELFIN | limuzina s štirimi vrati in ločeno prtljažnico C/D, pogosto taksi (iz IBISA, krajša in ožja; na strehi ozek svetlobni modul z zeleno lučjo »prost« namesto rumenega napisa) | 4.6 m | bela, slonokoščena, srebrna, svetlo modra, svetlo siva | vrsta 9 (ANFAC, ACAP) |
| 10 | poskok | POSKOK | srednji kombi za potnike, 5 vrat (iz MROŽA: srednje visoka streha, stranska okna po vsej dolžini, drsna vrata desno, za sprednjima sedežema dve klopi po tri sedeže namesto pregrade) | 5.0 m | bela, srebrna, svetlo modra, bež, svetlo siva | vrsta 10 (UNRAE LCV, ANFAC LCV) |
| 11 | scurek | ŠČUREK | dvosedežni mikro avto, 3 vrata (iz MAKAKA, skrajšan na 2,7 m: dolga vrata, za sedežema prtljažna polica namesto zadnje klopi) | 2.7 m | bela, svetlo meta, rumena, svetlo siva, breskev | vrsta 11 (UNRAE, ANFAC) |
| 12 | zelva | ŽELVA | enoprostorec (MPV) s petimi sedeži, 5 vrat (iz BIVOLA: kratek pokrov, dolga visoka streha, lebdeča streha s črnimi stebrički; ena zadnja klop, za njo prtljažnik) | 4.4 m | siva, srebrna, bela, modra | vrsta 12 (ANFAC, ACAP) |
