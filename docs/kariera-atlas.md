# Kariera Atlas: zemljevid (načrt in slike)

Načrt novega zemljevida kariere Atlas s slikami. **Samo načrt in slike, brez kode igre.** Kariera Atlas 1.0 je že na `main` (#1022; `docs/kariera-1-0.md`, »Atlas Career«). Izvedba: biketraveler po tem PR (O-27-4): svet in pragovi v #1572 (`kariera/atlas-izvedba`), TRUCK DEPOT in AIRFIELD v #1573 (`kariera/atlas-mesta`).

Slike so oblikovni prikazi načrta, ne posnetki igre. Stanje 9. 12.: Matej je ob 12.20 odločil, da Atlas gre zdaj (cilj `main` do 15. 12.); ta načrt je usklajen z odločitvami in pripravljen za pregled.

## Na kratko
- 3D zemljevid z 18 napisi. Napisi so v kapsuli z ikono na levi (F1).
- Štiri kategorije dirk: CIRCUIT, STREET RACE, OPEN ROADS in RALLY.
- Ena garaža. RACE OF THE WEEK in GUEST CARS ostaneta.
- TRUCK DEPOT ima 6 dirk, ki dajo zvezdice in denar.
- AIRFIELD: izbereš helikopter ali letalo. Dotik kartice takoj začne snemanje, gumba START ni.
- Pokali stopenj gredo v Atlas (5. 12.).
- 9. 12.: pragovi stopenj 9/20/33/46 ★, prvenstva po 5, 6 in 7 dirk. Križišče z avtocesto ostane krog do Matejeve odločitve.

## Zemljevid
![Zemljevid kariere Atlas](kariera-atlas/zemljevid.webp)

- Zgoraj so zvezdice do naslednje stopnje (na sliki ★ 7/9 do CLUB) in denar.
- Napisi na zemljevidu (18):
  - OPEN ROADS, CIRCUIT, POLICE, STREET RACE, SCHOOL, AIRFIELD;
  - RACE OF THE WEEK, TROPHIES, TRUCK DEPOT, RALLY, TRAIN, GUEST CARS;
  - CLUB, NATIONAL, ELITE, ATLAS CUP, GARAGE, DEALER.
- Pod imenom je vrstica, kot jo kaže slika: zvezdice mesta (npr. ★ 0/24), prag stopnje (»Opens at 9 ★«), »In development« (TRAIN) ali »55 cars« (DEALER).
- Napisi so oznake vmesnika. 3D svet je brez napisov.

## Kategorije in mesta (25. 11.)
- Štiri kategorije: CIRCUIT, STREET RACE, OPEN ROADS, RALLY.
- Odstranjeno: RACE PADDOCK, GT GALLERY, DRIFT ARENA, OFF-ROAD PARK, RIVAL.
- Ena garaža (GARAGE).
- Ostanejo pokali, RACE OF THE WEEK in GUEST CARS.
- Gorske ceste so različne. Križišča so kot na sliki.

## TRUCK DEPOT
![TRUCK DEPOT](kariera-atlas/truck-depot.webp)

- Ime TRUCK DEPOT (odgovor 6 C).
- 6 dirk, skupaj 18 zvezdic (na začetku ★ 0/18).
- Prej so dirke dale samo zvezdice (1. mesto ★★★, 2. mesto ★★). Po odgovoru 5 B dajo zvezdice in denar, kot druge dirke.

## AIRFIELD
![AIRFIELD: izbira in snemanje](kariera-atlas/airfield.webp)

- Dve kartici: helikopter (»Can hover«) in letalo (»Cannot hover«).
- Dotik kartice takoj začne TV snemanje; gumba START ni (5. 12.).
- Med snemanjem se kaže IN FRAME v odstotkih, z oznakami zvezdic na vrstici.

## Zaslon pri 0 %
![Zaslon pri 0 %](kariera-atlas/zaslon-0.webp)

- 0 % v okvirju: brez plačila in brez zvezdic.
- Odgovor 4 B: poseben zaslon »TV DID NOT BUY THE FOOTAGE« z vrstico »No pay · no stars« in gumboma FILM AGAIN in DONE.

## Križišča T
![Križišče T z zaobljenimi robniki](kariera-atlas/krizisce-t.webp)

- Odgovor 1 B: zaobljeni robniki. Rob se v vogalu zaokroži v lok.
- 6 cest se priključi neposredno na avtocesto, brez priključnih ramp.

### Križišče z avtocesto: krog ali T (odprto)
Do Matejeve odločitve na strani Odločitve ostane **krog** (odločitev 5. 12.). V #1572 je preklop eno stikalo (`KRIZISCE`).
- **Krog** (zdaj): ceste se priključijo na krožno križišče ob avtocesti. Tako je v #1572 (slika `docs/kariera-atlas/primerjava/nacrt-zdaj.webp` na veji `kariera/atlas-izvedba`).
- **T, kot na načrtu**: vsaka cesta se priključi s križiščem T z zaobljenimi robniki (slika zgoraj, odgovor 1 B).
- Vprašanje: P905 na #1625 (9. 12., 12.45).

## Koča na vrhu gorskih cest
![Koča](kariera-atlas/koca.webp)

- Odgovor 2 A: na vrhu vsake od treh gorskih cest je koča, samo na zemljevidu.
- 5. 12.: RALLY, STREET RACE in OPEN ROADS nimajo svojega elementa. Na vrhu proge je samo koča. Kategorijo odpre klik na kočo ali na cesto.
- 6. 12. (A): podrobne koče, ~1,6× stare, barve zmehčane proti zemljevidu. Levo penzion z balkonom (RALLY), v sredini planinska koča s teraso in parkiriščem (OPEN ROADS), desno brunarica v snegu. Avti so splošne škatle, smerokazi brez napisov.
- STREET RACE (6. 12., A): mestne ulice ob CIRCUIT s hiško ob štartu, brez stavb kompleksa.

## Cesta v snegu
![Cesta v snegu](kariera-atlas/cesta-v-snegu.webp)

- Odgovor 3 B: zasnežena cesta zgoraj desno je bila prej samo kulisa. Zdaj dobi dirke OPEN ROADS.

## Predor
![Predor](kariera-atlas/predor.webp)

- Odgovor 8 B: cesta iz predora se zdaj na glavno cesto priključi z zamikom 0,48 m.
- Popravek: ceste se stikajo natančno, kot pravo križišče T.

## Stopnje
- Na zemljevidu se stopnje odprejo pri:
  - CLUB 9 ★;
  - NATIONAL 20 ★;
  - ELITE 33 ★;
  - ATLAS CUP 46 ★.
- 9. 12. (Matej, 12.20): veljajo pragovi Atlasa **9/20/33/46**. Kariera 1.0 na `main` je imela 0, 9, 21, 36 in 54 od 132 zvezdic; #1572 jih v `js/kariera.js` (`PRAG`) zamenja z novimi, zato sta prikaz in odklepanje usklajena.

## Pokali stopenj v Atlasu (5. 12.)
- Pokali stopenj gredo v Atlas, na isto vejo kot zemljevid.
- O-28-2: 5 dirk v pokalih na stopnjah; 44 dogodkov in 132 zvezdic ostane.
- O-28-2 je izvedbo prej dal partyslo. Po odločitvi 5. 12. pokale naredi biketraveler skupaj z Atlasom.
- Atlas se zato podaljša za ~1–2 dni.
- 9. 12. (Matej, 12.20): **prvenstva imajo 5, 6 in 7 dirk** (prvo 5, naslednje 6, nato 7). To nadomesti »5 dirk na stopnjo« iz O-28-2. Izvedba v #1572.

## Odločitve
- 25. 11.: Najprej slika, nato koda. Sprejeti so križišča kot na sliki, različne gorske ceste s kočo na vrhu, 4 kategorije, odstranjena mesta, ena garaža in AIRFIELD.
- 26. 11.: Napisi so manjši, depo ima 6 dirk. Ob 20.52 je bil izbran slog napisov F1.
- 27. 11. (12.18): Odgovori 1 B, 2 A, 3 B, 4 B, 5 B, 6 C in 8 B (zgoraj).
- 5. 12.:
  - AIRFIELD je brez gumba START (01.17).
  - Pokali stopenj gredo v Atlas (01.19).
  - Po »Ok naredi« sta načrt in slike prenesena v ta osnutek.
  - RALLY, STREET RACE, OPEN ROADS: brez elementa, samo koča na vrhu proge; klik na kočo ali cesto odpre kategorijo.
- 6. 12.: podrobne koče v velikosti A; STREET RACE so mestne ulice ob CIRCUIT s hiško ob štartu (A).
- 9. 12. (12.20): Atlas gre zdaj (preklic čakanja na Trke M2/M3), cilj `main` do 15. 12.; pragovi 9/20/33/46; prvenstva 5/6/7 dirk. Izvedba: #1572 (svet), #1573 (kraji).

## Odprto
- Ali letalo prinese svoje 3 ★, še ni odločeno.
- Križišče z avtocesto: krog (zdaj) ali T kot na načrtu (zgoraj).

## Ocena dela
- Zemljevid: ~53 ur (44–62). Matejev čas je ~1 ura.
- Z dvema vzporednima sejama traja 28–40 ur.
- Pokali stopenj dodajo ~1–2 dni.

## Slike elementov
Ena slika za vsak element zemljevida, v `docs/kariera-atlas/elementi/`. Slike so oblikovni prikazi, ne posnetki igre.
- Iz predstavitve 24. 11.: `police`, `club`, `dealer`, `school`, `train`, `trophies`, `guest-cars-national` (GUEST CARS levo, NATIONAL desno), `race-of-the-week`, `atlas-cup`, `elite`, `circuit`, `garage`.
- RALLY, STREET RACE in OPEN ROADS nimajo slike elementa: na zemljevidu je samo koča na vrhu proge (5. 12.).
- AIRFIELD in TRUCK DEPOT imata sliki zgoraj.

## Stanje (veja `kariera/atlas-podrobno`, PR #1744, 12.–14. 12.)
- **Meja telefona za zemljevid** (14. 12., odločitev uporabnika: 250 tisoč narisanih oglišč ob ≥ 30 sličicah/s na šibkem telefonu): `tests/browser/atlas-telefon.test.mjs` (posel »Meja telefona«) na telefonu 844 × 390 z zaslonom 2× preveri ≤ 25 klicev, ≤ 250 tisoč oglišč (209.673) in sličico zemljevida proti najtežji dirki na istem stroju. Zemljevid je risal v ločljivosti zaslona 2× (4× več pikslov kot dirka) in bil enako počasen kot najtežja dirka; zdaj riše v ločljivosti dirke (`Render.pixelRatio`: NORMALNA 1×, VISOKA do 2×) in je ~0,6× dirke, zato LOD na daljavo ni bil potreben.
- **Zemljevid cenejši** (14. 12.): v CI (Hitri krog) je bil zemljevid ~1,05× dirke, zato: sence dreves in stavb pečene v teksturo tal (en vzorec teksture na piksel manj), projekcija načrta v senčilniku oglišč, šum brez sinusa, anizotropija 2; smreke v 4 pasovih × blizu/daleč, oddaljene (nad 260 m od kamere) tristrane (LOD na daljavo, bližnji pogled nespremenjen). 14 klicev, 175.801 narisanih oglišč (prej 8 in 209.673); lokalno ~0,56–0,60× dirke. Slika `primerjava/zemljevid-cenejsi-pred-po.webp` (povprečna razlika 1,2/765, vidne samo oddaljene smreke).
- **POLICE ni več na zemljevidu** (30. 12.): policijske dirke so izbrisane, zato ni več ne kapsule ne stavbe (9 kapsul). Seštevek zvezdic se ne spremeni (POLICE ga ni nikoli štel).
- **Oglišča znova pod mejama** (23. 12., B198): zemljevid po maketi je imel 459.823 narisanih oglišč in 293.897 v geometrijah, od tega tla 256.286. Fina mreža tal ostane za vseke cest, višine in teksturo, izriše pa se redkejša (`thin`: do 0,6 px odstopanja, ob cestah do 4 cm); pri smrekah, krošnjah in kupolah so odstranjena neuporabljena in podvojena oglišča (`weld`). Zdaj 244.392 narisanih in 111.948 v geometrijah (400 px: 236.582 / 105.143; nizka kakovost: 197.673 / 66.234). Slika `primerjava/zemljevid-oglisca-pred-po.webp` (povprečna razlika, izmerjena ob pregledu: 0,05 in 0,13 od 255).
- Tema predana računu partyslo (odločitev uporabnika 12. 12.).
- Izhodišče #1573 (1920×1080, 7/9 ★): 8 klicev risanja, 194.003 narisanih oglišč (vsak primerek), 40.835 v geometrijah (vsaka enkrat); slika `primerjava/pred-1573.webp`.
- **Korak 1 narejen** (12. 12.): mehke sence dreves in stavb na tleh, grbaste krošnje, smreke temne pri dnu; skale svetlo sive z žlebovi po padnici in senčenjem reliefa (sončna stran topla, senčna modra), alpska trava suha in svetla, sneg v zaplatah in po žlebovih, snežna meja nižja na masivu odprtih cest. Vse v teksturi: 8 klicev, 204.663 narisanih oglišč, 40.848 v geometrijah. Slike: `primerjava/korak1-pred-po.webp`, `korak1-nacrt-po.webp`, `korak1-gore-pred-po.webp`. Testi zeleni: 6 povezanih ter brskalniška `kariera-atlas` in `kariera-pot`.
- Oglišča: `MenuAtlas._R()` vrača `verts` (narisana, vsak primerek; 10 tisoč smrek je 120 tisoč) in `geo` (vsaka geometrija enkrat). Odločitev uporabnika 18. 12. (A): meja 120 tisoč velja za `geo` (test `kariera-atlas`, 6. del), test ostane ≤250 tisoč narisanih; videz C (B s filmskimi toni in vinjeto) je že na `main`.
- Posnetek: `node tools/atlas-posnetek.mjs <izhod.webp> [--novo] [--primerjava docs/kariera-atlas/zemljevid.webp]`. Na tej veji `npm run test:related` izbere ves krog (551 datotek #1572/#1573 proti `main`), zato z `--files <spremenjene datoteke>` (in `--brskalnik`).
- **Takojšnje odpiranje** (1. 1. 2027, P3): svet zemljevida nastane po rezinah, ko meni miruje, in se med dirkami in meniji ohrani; če še ni gotov, klik takoj pokaže sliko `assets/menu/atlas-{tla,slika}-{l,p}.webp`. Po spremembi sveta (`kariera-atlas-svet.js`, `-elementi.js`, svet v `-zemljevid.js`) poženi `node tools/atlas-slike.mjs` (~35 s), sicer pade `tests/kariera-atlas-slike.test.js`. Meje časa: `tests/browser/kariera-odziv.test.mjs`.
- **Težavnost na zemljevidu** (1. 1. 2027, P3b): napis pod CAREER je gumb (stopnja in težavnost) in odpre seznam štirih težavnosti; velja od naslednje dirke, začeti pokal ohrani svojo. Napisi so angleški v obeh jezikih igre, kot ves meni. Gumb nazaj je enak kot v Single race. Test `tests/browser/kariera-tezavnost.test.mjs`.
- **Korak 2 narejen za glavna mesta** (12. 12.): CIRCUIT večji (štartna ravnina, boksi z 9 vrati, stavba boksov s steklenim nadstropjem, stolp s kontrolno sobo, dve modri tribuni s streho, reflektorji, štartni portal s 5 lučmi, šotori in tovornjaka v paddocku, avti v boksih in na štartu); RACE OF THE WEEK in NATIONAL šotori in ljudje; GARAGE v merilu načrta, avto in voziček z orodjem; CLUB ljudje; TRUCK DEPOT pet tovornjakov s kolesi in stekli, kontejnerji, delavca; AIRFIELD ploščad, majhno letalo pred hangarjem, večji helikopter na pristajališču. Ljudje kot preproste figure (noge, majica v svetli barvi, glava); oddaljena mesta (zgornja polovica) brez ljudi (LOD). Stene temnejše pri tleh (stična senca v senčilniku). Še vedno 8 klicev: 209.673 narisanih oglišč, 44.850 v geometrijah. Slike: `primerjava/korak2-pred-po.webp` (korak 1 | korak 2), `korak2-nacrt-po.webp` (načrt | korak 2), `korak2-mesta.webp` (izrezi: načrt levo, naše desno). Testi zeleni: 7 povezanih z brskalniškima `kariera-atlas` in `kariera-pot`.
- **Korak 3 narejen** (12. 12.): dotik mesta s prizoriščem odpre bližnji pogled (14 mest: GARAGE, CLUB, CIRCUIT, NATIONAL, RACE OF THE WEEK, POLICE, DEALER, SCHOOL, TRAIN, TROPHIES, GUEST CARS, ATLAS CUP, ELITE, STREET RACE): prizorišče na plošči kot na sliki elementa (isti kot kamere), mehke sence, zelena podlaga, seznam dogodkov desno (na ozkem zaslonu spodaj), oznake mest skrite. `js/kariera-atlas-blizu.js` se naloži šele ob prvem dotiku; prizorišče se zgradi ob dotiku in izgine ob × ali Nazaj. Isti upodabljalnik kot zemljevid (brez drugega WebGL), 3 klici risanja (senca, prizorišče, senca na travi), 642–3.540 oglišč (CLUB 2.642, CIRCUIT 3.540). CLUB ima samo v bližnjem pogledu še robnike v ovinku, senčnik, klopi in ljudi. Brez bližnjega pogleda (samo seznam): koče RALLY, OPEN ROADS in SNOW. Slika: `primerjava/korak3-blizu.webp` (slika elementa levo, bližnji pogled desno: CLUB, CIRCUIT, GARAGE, RACE OF THE WEEK). Testi zeleni: `kariera-atlas` (61, nov del 7: vsa prizorišča, meje, kamera), brskalniški `kariera-atlas` (23: datoteka se naloži šele ob dotiku, Nazaj zapre pogled), `kariera-pot`, `kariera`, `kariera-mesta`, `stamp`, `menu-lens`, `menu-globe`, `menu-corner`, `darktip`, `quick`.
- **Bližnji pogled AIRFIELD in TRUCK DEPOT narejen** (12. 12.): lastni prizorišči samo za bližnji pogled (`near: 1`, na zemljevidu ostaneta stavbi sveta). Dotik odpre okno mesta (#1573) desno, prizorišče je za njim levo; × ali Nazaj zapre oboje, drugi Nazaj zemljevid. AIRFIELD: steza z oznakami in lučmi, obokan hangar, stolp, terminal, belo-modro letalo, belo-modri helikopter (kot na kartici okna) na pristajališču, cisterna, črpalka, vetrna vreča, parkirišče. TRUCK DEPOT: hala s 7 vrati, pisarna, vhod z zapornico, tovornjaki pri vratih, cisterna, avtobus, tovornjak z dvigalom, prekucnik, kontejnerji, viličar, parkirišče. 3.716 in 4.122 oglišč, 3 klici risanja kot pri ostalih mestih. Popravek: sukanje skupin v prizoriščih se zdaj sestavlja (zemljevid enak: 8 klicev, 209.673 / 44.850 oglišč). Slika: `primerjava/korak3-blizu-2.webp` (načrt levo, bližnji pogled desno). Testi: `kariera-atlas` 62, brskalniški `kariera-atlas` 26 (okno in bližnji pogled, ×, Nazaj).
- Pokončen zaslon (800 × 1200): okno spodaj, prizorišče nad njim. Chrome nad drsnim oknom enobarvnega ozadja ni izrisal platna (prizorišče depoja je izginilo); okno ima v bližnjem pogledu zato isto barvo kot preliv (`css/menu.css`). Okno AIRFIELD (#1573) v ozkem stolpcu menija (tablica pokonci) desno kartico odreže: dva stolpca po širini zaslona, ne okna.
- **Videz po načrtu** (13. 12.): ob primerjavi A/B/C je uporabnik želel »točno tako kot je v načrtu«; osnova je C, ki je bila načrtu najbližja: paleta načrta (travniki, tla, stavbe), stične sence (pečena tekstura), daljše mehke sence (sonce ~32°), filmski toni (ACES s kontrastom in nasičenostjo, osvetlitev 0,95), vinjeta. Zemljevid: 8 klicev, 209.673 narisanih oglišč, 44.850 v geometrijah.
- **CLUB v bližnjem pogledu kot na načrtu** (13. 12.): hiša s stolpičem, verando in okni, tribuna s streho, šotor, parkirišča z avti (okna in stebrički v barvi karoserije), ljudje kot preproste figure, nizke žive meje, portal s praznim napisom, stena iz gum; trata in meje v barvah načrta; lastno nizko sonce (~20°, izmerjeno na načrtu) z dolgimi sencami. 3 klici, 18.476 narisanih oglišč, 9.240 v geometrijah (prej 5.288 / 2.646). Slika `primerjava/club-nacrt-pred-po.webp`. Razlike: avti in ljudje preprostejši, tribuna ožja in višja, stena gum v dveh delih, sence svetlejše in manj modre, ozadje svetlejše.
- Rešeno (13. 12.: B): mehka svetloba kot na načrtu, A (slika vnaprej v Blenderju, ~9 min na sliko, 14–16 slik, ob vsaki spremembi znova) ali B (v igri povprečje 100 slik z zamaknjenim soncem in nebom, 6 klicev ~1–2 s, nato 1; pečene stične sence odpadejo). Slika `primerjava/club-nacrt-a-b.webp`: A in B skoraj enaka, priporočilo B, pri uvedbi še temnejše in ostrejše sence sonca in svetla okna. Popravek B in orodja za slike: veja seje `ccr-28754ffe-43x6s0`, mapa `seja-atlas/` (ne združuj). Nato na enak način GARAGE, CIRCUIT, RACE OF THE WEEK, TRUCK DEPOT, AIRFIELD.
- **Svetloba B uvedena** (13. 12., odločitev uporabnika): bližnji pogled povpreči do 100 slik z zamaknjenim soncem in smerjo neba (obe mečeta senco), 6 klicev na sliko (~1–2 s), nato 1 klic. CLUB: temnejše in ostrejše sence sonca (močnejše sonce, modrikasto nebo), okna hiše svetijo toplo (lastna svetloba, brez dodatnih oglišč), temnejša streha, svetlejši asfalt, temnejša stena gum. Zemljevid nespremenjen: 8 klicev, 209.673 narisanih / 44.850 v geometrijah; CLUB 9.240 oglišč v geometrijah (prej 3 klici, 18.476 narisanih; zdaj ~27.700 narisanih na sliko med povprečenjem). Test bližnjih pogledov prilagojen (2 svetlobi s senco, ≤100 slik). Slika `primerjava/club-nacrt-pred-po-b.webp`.
- **CLUB še bližje načrtu** (13. 12.): avti so kombiji v svetlih barvah (kot na načrtu), stena iz gum je ena neprekinjena stena, končna stena tribune manjša in svetlejše siva, kamera kot na načrtu (smer 46°, naklon 23°), ozadje levo zgoraj manj sivo (svetlejši olivni preliv). 8.893 oglišč v geometrijah (prej 9.236); med povprečenjem 6 klicev na sliko, nato 1; zemljevid nespremenjen (8 klicev). Slika `primerjava/club-nacrt-pred-po-b2.webp`. Razlike: sprednji vogal plošče ~1 % bolj desno, sence gum in avtov mehkejše.
- **GARAGE v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): delavnica z ravno streho, rumenim pasom, odprtimi boksi (svetla notranjost, rdeč kombi, gume, zastava), hiša z enokapno streho, sončnimi celicami, temnim zgornjim pasom oken in toplo svetlimi spodnjimi okni, lesen vogal in terasa s senčnikom, dovoz in dvorišče, bel zid z grmi, žive meje in drevesa kot na načrtu; tanka plošča, lastna svetloba B (smer 45°, naklon 24°). 3.429 oglišč v geometrijah (prej 1.528); 6 klicev na sliko med povprečenjem, nato 1. Slika `primerjava/garage-nacrt-pred-po-b.webp`. Razlike: tlakovane površine temnejše, okna manj oranžna, drevesa manjša in manj oglata.
- **CIRCUIT v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): dolga stavba boksov z odprtimi garažami (svetla notranjost, formule), temnim steklenim nadstropjem z dvema toplo svetlima oknoma, turkiznima pasovoma in ravno streho z napravami, stolp s temno kontrolno sobo in belo streho, boksna steza za ograjo, štartna ravnina z mrežo formul in belimi senčniki, portal nad šahovnico, dve modri tribuni s hodniki in belo streho na jamborih z jeklenicami, reflektorja, travni pas med varnostnima ograjama s postojankami redarjev in svetilkami, servisna cesta s kombijem, temna drevesa; tanka plošča, lastna svetloba B (smer 40°, naklon 32°). 13.052 oglišč v geometrijah (prej 3.540); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850). Slika `primerjava/circuit-nacrt-pred-po-b.webp`. Razlike: tribuni nižji in plitvejši, gledalcev manj, sence daljše, modra sedežev temnejša, plošča na zaslonu manjša.
- **RACE OF THE WEEK v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): bel obokan hangar z rebri, magenta obrobo in odprtimi vrati (svetla notranjost, avto), naprave na slemenu, napihljiv magenta-bel portal s šahovnico nad štartno črto, robniki, stena gum, parkirišče s petimi svetlimi avti in prehodom, tovornjak z magenta pasovi, letalo, cisterna in vetrna vreča, velik zaslon s praznimi ploščami in zastavama s šahovnico, pisarna in stolp z osmerokotno kabino, oder s pisanimi ploščami in ograjami, tovornjak s satelitsko anteno, trije šotori, senčniki z mizami in klopmi, prodajni kombi, svetilke, ograja, drevesa in figure; tanka plošča, lastna svetloba B (smer 43°, naklon 25°). 11.991 oglišč v geometrijah (prej 2.962); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850). Slika `primerjava/race-of-the-week-nacrt-pred-po-b.webp`. Razlike: letalo in tovornjaka preprostejša, zaslon in hangar nekoliko manjša, ljudi manj, tlak temnejši, sence nekoliko drugačne.
- **TRUCK DEPOT v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): dolga siva hala s šestimi rolo vrati med svetlimi stebri (ena odprta, temna notranjost z avtom), oranžnim pasom pod napuščem in nizko streho s strešnimi okni; pisarna na koncu hale, bela z dvema vrstama oken, rdečim pasom in temno modro streho z napravami, stopniščni stolp; parkirišče s tremi avti, dovozna cesta z zapornico, nadstrešek nad vratarnico; dve vrsti vozil (zelen tovornjak, mešalnik, avto, palete, kombi; rdeč tovornjak, avtobus, tovornjak z dvigalom, zabojnika, viličar); smreka, drevesa, figure; tanka plošča, lastna svetloba B (smer −3°, naklon 38°). 5.024 oglišč v geometrijah (prej 4.118); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850). Slika `primerjava/truck-depot-nacrt-pred-po-b.webp`. Razlike: načrt temnejši (mrak), več trave ob robu, vozila in dvigalo preprostejša, zabojniki manjši, modra strehe svetlejša, desna cesta krajša, sence daljše.
- **GUEST CARS v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): razstavni salon pod valovito belo streho, ki se dviga v desno, z vijoličnim robom, belimi stebri levo in poševnimi opornicami desno; topla osvetljena zadnja stena in tla, okrogel oder s petimi avti na podstavkih, vijolični prapori; tlakovana ploščad in parkirišče s tremi avti desno; park spredaj z okroglo ploščadjo, vodnjakom (bel rob, voda, curki) in šestimi svetilkami s kroglo, poti, ciprese, okrogla drevesa in grmi; cesta v loku desno in spredaj s črtami, petimi avti in svetilkami; tanka plošča, lastna svetloba B (smer −10°, naklon 32°). 9.282 oglišč v geometrijah (prej 1.470); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850). Slika `primerjava/guest-cars-nacrt-pred-po-b.webp`. Razlike: na načrtu okolica (dirkališče, reka, most, hiše) in daljša cesta, notranjost salona bolj lesena in svetlejša, trata bolj zelena, dreves več, robniki ceste na stikih brez lomov.
- **NATIONAL v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): kupolasta dvorana na tlakovani terasi (obroč stekla in belih stebrov s toplim pasom spodaj, napušč, bela kupola s 16 tankimi zlatimi rebri in zlato laterno), obokan topel vhod z modrima pilastroma nad modro ploščadjo s stopnicami, stranska paviljona z modrim pasom, kioska, avtobus desno; štirje stebri reflektorjev, smreke in okrogla drevesa; dovozna cesta do dvopasovne ceste z ločilnim zidom in avti; spredaj tri postaje avtov (svetla ploščad, modri okvir, vrtljiva plošča, svetlo zelen, rumen in zelen avto) pod nadstreškom s sončnimi celicami, pisarna z modrim pasom, cisterna, kombi, zastavi, svetilki, figure, modra prečka spredaj; tanka plošča, lastna svetloba B (smer 0°, naklon 34°). 8.391 oglišč v geometrijah (prej 1.376); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850). Slika `primerjava/national-nacrt-pred-po-b.webp`. Razlike: na načrtu cesta dvignjena (nadvoz) in dvorana dlje od postaj, med njima več trate, kupola nižja in širša, postaje na temnejšem asfaltu, okolica (hiše, železnica, mesto) ni del mesta.
- **AIRFIELD v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB; odločitev uporabnika: steza, obala in helikopter po načrtu, hangar, stolp, letalo in parkirišče ostanejo): travnik s stezo kot na načrtu (zebri na obeh koncih, robni črti, tri sredinske črte, majhne robne luči), dovozna steza s ploščadi, pristajališče ob desnem koncu z belo-modrim helikopterjem (kartica okna), obala jezera s peskom desno, okrogla drevesa in ciprese spredaj levo; za stezo ploščad z rumenimi črtami, obokan hangar z vrati in modrim pasom, terminal s steklenim pročeljem, stolp s stekleno kabino, rezervoarja s črpalko, parkirišče s tremi svetlimi avti, servisna cesta, cisterna, vlečno vozilo z vozičkom, vetrna vreča, svetilke in nekaj figur; spredaj belo-modro letalo z visokim krilom na travnatem stojišču (kartica PLANE); tanka plošča, lastna svetloba B (smer −25°, naklon 36°), `airfieldNear` z `nearKit`. 5.024 oglišč v geometrijah (prej 3.712); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850), ostala mesta enaka. Slika `primerjava/airfield-nacrt-pred-po-b.webp`. Razlike: načrt temnejši (mrak) in bolj nasičeno zelen, jezero večje in obala mehkejša, na načrtu za stezo ni stavb (so pri RACE OF THE WEEK), letalo manjše od pravega, sence daljše, steza na načrtu bolj levo v kadru.
- **POLICE v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): travnik z ograjo, parkirišče z vrisanimi mesti, prehodom, puščicami in tremi šrafiranimi polji; bela trinadstropna postaja z modrim pasom, modrim vhodnim okvirjem in nadstreškom, sončne celice in naprave na strehi; prizidek z garažo pod nadstreškom (policijski avto v njej), strešnimi okni in vrati; policijska avta in kombi brez znakov in napisov (belo-modri, modra črta, luči na strehi), svetli civilni avti, vratarnica z zapornicama, nizek zid, grmi, prazna modra tabla, dve zastavi brez znakov, svetilke, rešetkast stolp z antenami in krožnikoma, okrogla drevesa, figure; tanka plošča, lastna svetloba B (smer 45°, naklon 36°), `policeNear` z `nearKit`. 6.934 oglišč v geometrijah (prej 1.632); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850), ostala mesta enaka. Slika `primerjava/police-nacrt-pred-po-b.webp`. Razlike: perspektiva šibkejša od načrta (stalno vidno polje 30°), rešetka stolpa preprostejša, avti preprostejši, razporeditev parkirišča približna.
- **DEALER v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): tlakovan plato s fugami, salon s steklenim pročeljem (beli okvirji), notri vrteče plošče s tremi avti in zadnja vrsta štirih avtov (osvetljena notranjost), turkizen pas strehe, okrogla strešna okna in naprave, turkizen portal z vhodom in prazno svetlo tablo, siv prizidek z nadstreškom; spredaj pet svetlih avtov na temnih podstavkih, klopi, tri droge s praznimi tablami, tri žive meje, drevesa zadaj, figure; tanka plošča, lastna svetloba B (smer 0°, naklon 30°), `dealerNear` z `nearKit`. 4.812 oglišč v geometrijah (prej 1.346); 6 klicev na sliko med povprečenjem, nato 1; zemljevid nespremenjen (8 klicev, 209.673 / 44.850), ostala mesta enaka. Slika `primerjava/dealer-nacrt-pred-po-b.webp`. Razlike: steklo prozorno brez odsevov, v kadru več travnika, avti preprostejši.
- **SCHOOL v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): travnik z mrežasto ograjo, asfaltni poligon z belimi robovi in črtkanimi črtami, cesta s prehodom, dve parkirišči z vrisanimi mesti (kombi in svetli avti), klančina, ploščad s stožci, krožni drsni poligon z vijolično-belim robnikom, mokrimi lisami, stožci in belim šolskim avtom z vijolično črto; bela stavba z okni, vijoličnim nadstreškom in vijolično streho s sončnimi celicami, bel rešetkast razgledni stolp s kabino, nadstrešek s klopjo, klopi, semafor, prazna tabla, svetilke, okrogla drevesa, figure; tanka plošča, lastna svetloba B (smer 45°, naklon 30°), `schoolNear` z `nearKit`. 12.708 oglišč v geometrijah (prej 1.430); zemljevid nespremenjen (8 klicev, 209.673 / 44.850), ostala mesta enaka. Slika `primerjava/school-nacrt-pred-po-b.webp`. Razlike: travnik in barve svetlejši (svetloba B), robnik in okna preprostejša, travni pas ob levem robu poenostavljen.
- **TRAIN v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): betonska plošča, tir na gramozu s pragovi in tirnicama, rdeč odbojnik z ograjo; turkizna lokomotiva z rumenim čelom, okni, rumeno črto, ventilatorjema in žarometi, dva svetla potniška vagona s turkizno črto, vrati in pasom oken, cisterna, bel zaprt vagon in turkizen zabojnik, podstavni vozički s kolesi in odbijači; peron s črto, svetilke, prazen avtomat, dve figuri; tanka plošča, lastna svetloba B (smer 34°, naklon 34°), `trainNear` z `nearKit`. 7.386 oglišč v geometrijah (prej 1.710); zemljevid nespremenjen (8 klicev, 209.673 / 44.850), ostala mesta enaka. Slika `primerjava/train-nacrt-pred-po-b.webp`. Razlike: vlak v kadru manjši, peron raven (brez dvignjenega roba), okna vagonov ločena, lokomotiva preprostejša.
- **TROPHIES v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): travnik z lisami zemlje, dovoz z dvema pasovoma in stopnimi ploščami; bela hiša z modrimi polkni, verando, opečnato streho, sončnimi celicami, dimnikom in anteno, klop, smetnjak, drva, grmi; odprta lopa z rebrasto streho, svetel kombi, svetilka, nabiralnik, sodi; okrogel bazen, gol in žoga, dvignjena greda z rastlinami, vrv s perilom, kompostnik, stopnice, figure; živa meja zadaj in levo, deskasta ograja spredaj, letvena desno, okrogla drevesa; tanka plošča, svetloba B (smer 45°, naklon 30°), `trophiesNear` z `nearKit`. 5.881 oglišč (prej 924); zemljevid nespremenjen (8 klicev, 209.673 / 44.850), ostala mesta enaka. Slika `primerjava/trophies-nacrt-pred-po-b.webp`. Razlike: hiša manjša in streha položnejša kot na načrtu, lopa večja, bazen in barve svetlejši (svetloba B).
- **ATLAS CUP v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): okrogla dvorana na dvignjeni ploščadi: toplo osvetljeno pritličje, visoka modra okna med belimi stebri, bel pas, bela kupola z zlatimi rebri in zlata kupolica; bel vhodni blok z zlatim lokom in modrimi pilastri, široke stopnice z modro preprogo in zlatima ograjama, dva okrogla podstavka s svetlima avtoma; kioski z modrimi strešicami, mize z modrimi senčniki, naprave na ploščadi, bel avtobus in tovornjak z modro črto, svetli avti, cesta s prehodom, štirje stebri reflektorjev, svetilke, cipresi in okrogla drevesa, figure; tanka plošča, svetloba B (smer 45°, naklon 28°), `atlasCupNear` z `nearKit`. 7.322 oglišč (prej 1.862); zemljevid in ostala mesta enaki. Slika `primerjava/atlas-cup-nacrt-pred-po-b.webp`. Razlike: kupola v senci sivejša, rebra ploska (barvni pasovi), manj ljudi in kioskov na ploščadi, dvorana relativno manjša.
- **ELITE v bližnjem pogledu kot na načrtu** (13. 12., v slogu CLUB): bel podij z dvema nadstropjema, toplo osvetljeno stekleno preddverje spredaj, temno modri okenski pasovi ob boku, svetlo modra steklena nadstrešnica; strešna terasa s koriti in drevesci, belimi senčniki in napravami; visok stolp iz modrega stekla z belimi pasovi nadstropij in belo krono s poševnim vrhom; krožni dovoz s svetlim avtom na otoku, parkirišče s svetlimi avti, prehod, bazen z ležalniki, nizki beli robniki, svetilke, okrogla drevesa in cipresi, figure; tanka plošča, svetloba B (smer 45°, naklon 33°), `eliteNear` z `nearKit`. 6.232 oglišč (prej 1.400); zemljevid in ostala mesta enaki. Slika `primerjava/elite-nacrt-pred-po-b.webp`. Razlike: kamera zajame cel stolp, zato je plošča na sliki manjša kot na načrtu; pročelje podija preprostejše.
- Testi 13. 12.: `npm run test:related` 20/20, `tests/kariera-atlas.test.js` 62/62, brskalniški `kariera-atlas` 26/26. Po CLUB in GARAGE: povezani 9/9 (`kariera-atlas.test.js` 62/62), brskalniška `kariera-atlas` 26/26 in `kariera-pot` 15/15.
- Za podrobnosti (nato biketraveler): rebra kontejnerjev, repni rotor helikopterja, opornice letala, številke steze, platišča; več drobnih predmetov v bližnjem pogledu CIRCUIT, RACE OF THE WEEK, GARAGE, NATIONAL (kot pri CLUB); helikopter na zemljevidu ima rdeč pas, na kartici in v bližnjem pogledu modrega (poenotiti); pisarna depoja siva ali bela; okno pri ~1024 px širine stisne bližnji pogled.
- **Popravki pregleda #1776** (B361, 23. 12.): testna in prava kariera ločeni tudi pri pokalu, garaži in naslovih (`tdgp-champ-test`); NEXT na prvem odklenjenem cilju; na pokončnem telefonu napisi vsaj 11 px brez prekrivanja; na ležečem puščici avta ne prekrivata zavihkov. Pred (levo) in potem: `docs/kariera-atlas/primerjava/b361-racunalnik-pred-po.webp`, `b361-pokoncno-pred-po.webp`, `b361-dogodek-lezece-pred-po.webp`. Testa: `browser/kariera-testna`, `browser/atlas-pokoncno`.
