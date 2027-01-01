# Realizem prog in avtov: paketi S, E, G in P

Ta načrt opisuje, kako proge in avti postanejo bližje resnici. Vsebuje štiri pakete:
- **E** cesta in predmeti, s stranskimi cestami in črtami (na `main` prvi);
- **S** stavbe;
- **G** rastje in teren;
- **P** poškodbe.

Opisuje še skupni postopek za vse proge in vrstni red prog.

Načrt je pripravila seja računa jure.kopac26 8. 11. 2026 kot predstavitev za Mateja (različica 4). Uporabnik ga je potrdil 8. 11. 2026 ob ~23.00 (razdelek »Odločitve«).

Kode še ni. Vsak korak je svoja seja z vejo `realizem/<korak>` in osnutkom pull requesta (»Naredi korak <korak> po docs/realizem.md«).

Viri so samo odprti (razdelek »Viri«), nikoli Google Maps, Google Earth ali Street View.

## Odločitve uporabnika (8. 11. 2026)

Uporabnik je odgovoril v pogovoru z Matejem. Prvih pet odgovorov (~23.00) je zapisanih na strani Odločitve računa jure.kopac26 ob 23.01–23.02. Zadnji dve odločitvi sta objavljeni na tabli #382.

| Vprašanje ali vir | Odločitev |
|---|---|
| `realizem-paketi` | **1 · Vse štiri**: S, E, G in P, ~96 sej |
| `realizem-proge-najprej` | **1 · Najmanj podobne resnici najprej**, v skupinah po 3–4 (razdelek »Proge in vrstni red«) |
| `realizem-stavbe` | **1 · Stavbe ob cesti po meri**: stavbe tik ob cesti dobijo balkone, okna po nadstropjih, napušč in pravo streho |
| `realizem-znamenitosti` | **1 · Po pravni oceni države** (razdelek »Pravna ocena po državah«); kjer ni preverjeno, ostane generično |
| `poskodbe-vpliv-voznja-2` | **1 · Samo videz** (privzeto): avto je zmečkan, vozi pa kot nepoškodovan. V Nastavitvah je izbira **Izklop / Samo videz / Vklop** |
| ~23.05, tabla #382 (komentar 6727768260) | **Urejamo samo prave proge**: proge v testu in na odločanju se ne urejajo. »Uredi vse proge« pomeni vse izbrane proge brez `pending` in `test`. Stavek v `CLAUDE.md` doda #519 |
| ~23.10, tabla #382 (komentar 6727838438) | **Stranske ceste s križišči in črte na cesti** na vseh pravih progah, samo za videz. Gredo v paket E, ki gre zato na `main` **prvi**; sledita S in G, P teče vzporedno |

Isti dan veljajo še te odločitve (pravila v `CLAUDE.md` in `docs/proge-po-drzavah.md` pridejo s #519):
- **20.25:** proge na odločanju so zamrznjene kot testne.
- **22.08 (potrditev):** na odločanju so Avstralija (Bathurst, Great Alpine Road), Anglija (Crystal Palace, London), Maroko (Marrakesh, Dadès) in Japonska (Irohazaka, Hakone). Suzuka ostane prava proga.
- **22.08:** Finska ni na odločanju. Nova proga je Koli. Ouninpohja gre v test, Harju pa, ko je Koli na `main`.
- **~21.20:** Norveška, Švedska, Danska in Finska imajo zimo privzeto.
- **21.25:** nova mapa in misije so v vrsti za progami.

Od 5. 11. 2026 oblika dreves »mehke krogle«. Naročilo 25. 12. 2026 (»veliko boljša grafika, čim bolj kot v resnici«) jo zamenja s prepoznavnimi vrstami z vejami in listnimi ploskvami (veja `grafika/rastje-2512`, `docs/realizem/paket-g.md`, »Vrste rastja«; na `main` po uporabnikovem ok).

## Proge in vrstni red

**Komu so paketi namenjeni.** Paketi gredo na 15 pravih prog z `main`, ki niso na odločanju: 7 s stavbami in 8 gorskih cest. Pikes Peak šteje dvakrat, asfalt in makadam.

**Izvzete proge:**
- **Testne proge.**
- **Proge na odločanju** (`pending: true`). Zamrznjene so in se ne urejajo, tudi ne ocenjujejo (O-6-2).
- **Harju in Ouninpohja.** Gresta v test.
- **Proge v odprtih pull requestih, dokler niso na `main`.** Glej »Čas in vrsta«.

**Slike pred in po** se posnamejo na Spa, Suzuki ali Pikes Peaku s kamere za avtom.

**Ocena 1–5** (8. 11. 2026) ima štiri vidike: cesta, stavbe, predmeti ob cesti in rastje. Vse se gleda v pasu 60 m, ki ga vidi kamera. Povprečje 15 prog je 3,7:

| Vidik | Povprečje |
|---|---|
| Cesta | 4,2 |
| Predmeti | 3,7 |
| Rastje | 3,6 |
| Stavbe (11 prog) | 3,2 |

**Vrstni red** je po izbiri uporabnika: najmanj podobne resnici najprej, v skupinah po 3–4. Stolpec »Kaj najprej« pove, kateri paket proga najbolj potrebuje. Paketa E in G gresta na vseh 15 prog, paket S samo na proge s stavbami.

| Skupina | Proga | Ocena | Kaj najprej | Najbolj odstopa |
|---|---|---|---|---|
| 1 | Nürburg, Nemčija | 3,0 | G → S → E | v igri je 19 od 61 stavb ob progi; v pasu ob progi je 82 % gozda, v igri trava |
| 1 | Pikes Peak, ZDA (asfalt in makadam) | 3,0 | G | rastje; cesta je namenoma skrajšana na 6,3 km in paket tega ne spreminja |
| 1 | Tianmen, Kitajska | 3,3 | G (rastje, teren) | pobočja so travnata, v resnici je do ceste gost gozd |
| 2 | Livorno, Italija | 3,5 | S → E → G | stavbe so pravokotniki, višino ima 20 od 1442; manjkajo svetilke (178), postajališča (48) in robniki; namesto borovcev in makije je gola zemlja |
| 2 | Rio do Rastro, Brazilija | 3,7 | G | pri 3,9 km je enakomerna trava, v resnici je ob cesti več kot pol gozda (8. 12. ovrženo: WorldCover 10 m na planoti 4–14 % drevja, OSM 2 %; 9. 12.: v igri je bilo na planoti 34–52 % krošenj, araukarije na travišču redčene na 10–21 %; `docs/proge/rastro-raziskava.md`) |
| 2 | Spa, Belgija | 3,8 | G → S → E (asfalt) | stavbe so sive škatle brez oken, 85 % brez višine iz podatkov; trava je v pasovih košnje, v resnici je ob progi veliko gozda |
| 3 | Montréal, Kanada | 4,0 | S → E | paviljoni so poenostavljeni; umetnin ob progi ne delamo |
| 3 | Štajerska, Avstrija | 4,0 | S | tribune in boksi niso na pravih obrisih (v OSM je 7 tribun z obrisi) |
| 3 | Chapman's Peak, Južna Afrika | 4,0 | G (teren) → E | višinski model s 30 m zgladi pečine nad morjem |
| 4 | Bâlea, Romunija | 4,3 | S → E | koče in postaja žičnice po obrisih iz OSM (dodelava 5. 12.); E: dva kolovoza s priključkom, parkirišči in počivališča po OSM (21. 12.); svetilk in postajališč ni |
| 4 | Katu-Jaryk, Rusija | 4,3 | G | rešeno: na stepi in skalah ob robu planote posamične cedre (Plantarium), #1670 |
| 4 | Los Caracoles, Čile | 4,3 | S | hotel ob jezeru in koče so preproste škatle |

**Zamrznjene proge** (`test: true` ali `pending: true`; Suzuka, Medvode, Great Alpine Road, Crystal Palace, Marrakesh, Irohazaka in druge) niso na seznamu in se ne urejajo, ker gredo pred izidom v izbris (O-6-2).

## Postopek za vse proge

En postopek velja za predelavo 15 prog in za vse nove proge. Je nov korak v `tools/proga-podatki.py`, nastavitve so v `tools/<id>/config.json`, zato je vsak korak ponovljiv.

**Koraki postopka:**
1. **Podatki.** Iz Overture Maps (javna shramba S3) pridejo ceste, stavbe, ograje in zidovi, infrastruktura (svetilke, postajališča, mostovi) in pokrovnost tal. Stavbe z virom Google (Google Open Buildings) se izločijo. Zraven pridejo ESA WorldCover (10 m) in barve tal iz Sentinel-2.
2. **Poravnava.** Podatki se premaknejo in zasučejo na progo v igri: po cestah, pri dirkališčih po stavbah. Premik se zapiše v `config.json`.
3. **Stavbe v pasu 60 m.**
   - Pravi tlorisi, poenostavljeni.
   - Višina iz `height` ali nadstropij, sicer privzeta za kraj.
   - Streha, barve in material iz OSM.
   - Fasada iz atlasa regije, stavbe tik ob cesti po meri.
   - Ravni podrobnosti: do 60 m podrobno, do 300 m združene škatle, dlje obris na obzorju.
   - **Kamera za avtom obzorja in neba ne vidi** (meritev 20. 11. 2026, `chasePose` v `js/render.js`): gleda 36° navzdol ležeče (39° pokonci), zgornji rob slike je 13° (10°) pod vodoravnico in na ravnem seže ~80 m (~125 m) pred kamero. Obris na obzorju, nebo in daljni griči se zato med vožnjo ne narišejo v kadru; daljava se vidi samo navzdol čez rob na gorskih progah (Killar, Ella, Llogara), kjer je danes bela praznina v barvi megle.
   - **Dolina pod robom** (odločitev `obzorje-chase-1` = 1, 20. 11. 2026; `js/world-dolina-bt.js`): na sedmih pravih gorskih progah (Killar, Tianmen, Katu-Jaryk, Santo Antão, Sa Calobra, Ella, Llogara) je čez rob namesto praznine preprost teren doline iz višin proge v barvi kraja in megle, brez drobnih predmetov; ena mreža, +1 klic risanja na progo. Kjer ima proga daljni pogled, dolina prevzame njegove barve; pri Katu-Jaryku so normale obrnjene navzgor, da osojna stena kanjona ni temna ploskev. Fizika, ograje in druge proge nespremenjene.
4. **Predmeti po državah.** Kompleti so ograje, smerniki, ogledala, jarki, svetilke, postajališča in table brez napisov. Postavijo se po podatkih in po pravilih (npr. ogledalo v ostrem ovinku). Rišejo se kot primerki iste mreže.
5. **Stranske ceste in črte** (odločitev uporabnika 8. 11. ob ~23.10).
   - Iz OSM pride vsak odcep do ~60 m od proge, s pravim križiščem, črtami in znaki.
   - Za dirko je zaprt (ograja, stožci ali redar), zato avto ne more zaviti nanj.
   - Črte na cesti so po pravilih države (barva in vrsta sredinske in robne črte), na dirkališčih kot v resnici.
6. **Rastje po podnebju.** Drevesa, grmi in trava se razporedijo po razredih WorldCover, v pasu v enakem deležu kot v resnici. Tla ob asfaltu, barve in svetloba so po državi.
7. **Zima na severu** (pravilo »Sever v snegu«, s #519). Za Norveško, Švedsko, Dansko in Finsko postopek pripravi zasneženo pokrajino, zamete ob cesti in ograjah ter zbit sneg na cesti. Rastje iz WorldCover dobi sneg, barve tal so iz zimskih posnetkov Sentinel-2.
   - Silkeborg in Kågeröd dobita zimo s svojo temo v »Načrtovano« (`docs/vrsta.md`).
   - Longyearbyen in Koli jo dobita ob izdelavi.
8. **Pravni filter.** Brez imen, logotipov in napisov, brez umetnin in kipov. Znamenitosti so po pravni oceni države (spodaj).
9. **Obremenitev in slike.** `perf.test.mjs` dovoli do ~300 klicev risanja in ~900 tisoč oglišč. Druge proge ne smejo zrasti. Slike pred in po se posnamejo s kamere za avtom.
10. **Pomnilnik.** Kar nastane med gradnjo sveta (mreža, skupina, funkcija; tudi material, katerega senčilnik je nastal v funkciji, ki pozna svet) in ostane v spremenljivki modula, drži v pomnilniku ves svet te proge (50–490 MB) tudi na naslednji: tak kazalec izprazni v `API.sync` (začetek naslednje gradnje) ali na koncu gradnje; to na menjavi prog meri `tests/browser/memory3.test.mjs`.

**Nove proge.** Seja nove proge požene isti korak pri pripravi podatkov, kar doda ~0,75 seje na progo (s stranskimi cestami in črtami). Proge, ki se šele začnejo (A12–A19, Koli …), imajo stranske ceste in črte od začetka. Postopek bo nared ~17. 11. pri dveh računih oziroma ~23. 11. pri enem. Proge, ki se začnejo prej, se zgradijo po starem in gredo med predelave (vsaka +~1 seja).

## Paketi

**E, S in G** spreminjajo svet ob cesti in `js/world.js`. Zato gredo na `main` drug za drugim: **najprej E** (odločitev uporabnika 8. 11. ob ~23.10), nato S in G. Vsak naslednji pred združitvijo spoji svež `main` in razreši spore v `js/world.js`.

**P** (poškodbe: `js/render.js`, `js/core.js`) teče vzporedno z njimi.

Vsak od E, S in G ima najprej korak z orodjem in graditeljem (E0, S0, G0), nato skupine prog po vrstnem redu zgoraj.

- **E · Cesta in predmeti (~23 sej, na `main` prvi)**: `docs/realizem/paket-e.md` (tudi »E0, prvi kos« in »E0, drugi kos«).
- **S · Stavbe (~21 sej, na `main` za E)**: `docs/realizem/paket-s.md`.
- **G · Rastje in teren (~16 sej, na `main` za S)**: `docs/realizem/paket-g.md`.
- **P · Poškodbe (16 sej)**: `docs/realizem/paket-p.md`.

## Pravna ocena po državah

**Ta ocena ni pravni nasvet.** Velja povsod:
- v igri ni imen, logotipov, napisov in znamk;
- umetnin in kipov ne delamo nikjer, tudi kjer bi jih zakon dovolil (izjema: Sfinga v Gizi, odločitev 2. 12. 2026, vrstica Egipt);
- stavbe so samo od zunaj.

Kjer piše »ni preverjeno«, je ocena iz drugotnih virov ali splošnega znanja. Tam znamenitosti ostanejo generične, dokler ni preverjeno.

Mestne proge po središču velikih mest ostanejo generične (`CLAUDE.md`). Stavb po meri (tloris, višina, streha, fasada regije) ta ocena ne zadeva, samo prepoznavne znamenitosti.

| Država | Proge | Zunanjost stavb v prodajni igri | V igri |
|---|---|---|---|
| Belgija | Spa | da: izjema za panoramo od 2016 (čl. XI.190 zakonika o gospodarskem pravu), tudi za prodajo | tribune in boksi po meri, brez imen |
| Japonska | Suzuka (Irohazaka, Hakone na odločanju) | da: čl. 46, arhitektura prosto; izjema je samo gradnja kopije stavbe | stavbe po meri; panoramsko kolo splošne oblike |
| Finska | Koli (nova) | da: §25a, stavbe se smejo upodabljati prosto, tudi za prodajo | po meri |
| Avstrija | Štajerska | da: §54(1) Z5 UrhG, tudi za prodajo; gradnja kopije ne (OGH 4 Ob 51/94) | tribune in boksi po pravih obrisih, brez znakov; kipi in simboli znamk ne |
| Rusija | Katu-Jaryk | da: čl. 1276 civilnega zakonika, arhitektura prosto, tudi za prodajo | redke stavbe po meri |
| Kanada | Montréal | da, z opombo: čl. 32.2(1)(b) zakona o avtorski pravici (slika, risba, fotografija, film); ali zajame 3D igro, ni preverjeno | paviljoni in kupola po meri; umetnin ob progi ne delamo |
| Italija | Livorno | ne: izjeme za panoramo ni; zakonik o kulturni dediščini (čl. 107–108) za prodajno rabo podob javne kulturne dediščine zahteva dovoljenje in plačilo | cerkve, gradova ob obali in obalni stolp generično (tloris in višina, ne prepoznavna kopija) |
| Južna Afrika | Chapman's Peak | ne: izjeme za panoramo ni; ali je dopolnitev zakona že v veljavi, ni preverjeno | cestninska postaja generična |
| Maroko | Marrakesh, Dadès (na odločanju) | ne: za prodajo izjeme ni | generično, če se proga vrne |
| Kostarika | Ujarrás | ni preverjeno | razgledišče generično (terasa, balustrada, nadstrešek, kiosk), na legi iz OpenStreetMap; brez napisov in podob |
| Slovenija | Medvode | ni preverjeno: čl. 55 ZASP; drugotni viri pravijo, da samo nekomercialno; zakon o varstvu kulturne dediščine lahko doda omejitve | generično |
| Nemčija | Nürburg | ni preverjeno: §59 UrhG, pogled z javnega mesta, samo zunanjost, na sliki ali filmu; prostorska kopija ni zajeta | zunanjost poenostavljena ali generična, brez napisov |
| Romunija | Bâlea | ni preverjeno: dovoljeno, če delo ni glavni motiv; za prodajo ni potrjeno | koče in žičnica v ozadju, ledeni hotel generičen |
| Čile | Los Caracoles | ni preverjeno: čl. 71F zakona o avtorski pravici, dela na javnih mestih prosto | hotel ob jezeru brez imena, poenostavljen |
| ZDA | Pikes Peak | ni preverjeno: §120(a), stavbe, vidne z javnega mesta, na slikah prosto; 3D ni potrjeno | stavba na vrhu poenostavljena, brez imena |
| Brazilija | Rio do Rastro | ni preverjeno: čl. 48 zakona 9.610, dela na javnih mestih prosto | razgledišče generično |
| Kitajska | Tianmen | ni preverjeno: čl. 24(10), dopolnitev 2020; prodajna raba ni potrjena | Nebeška vrata so naravna jama, ne delo |
| Slovaška | Krásna Hôrka | ni preverjeno: §42 zakona 185/2015 (dela, trajno postavljena na javnem mestu); prodajna raba ni potrjena. Grad je srednjeveški (avtorske pravice so potekle), obnova po požaru 2012 še traja | grad po obrisu iz OSM in višinah, cel kot pred požarom, samo od zunaj, brez napisov, kipov, grbov in okrasja (odločitev 15. 11. 2026) |
| Peru | Cusco | ni preverjeno: inkovski zidovi Sacsayhuamána (15. st.) niso avtorsko varovani; ali zakon o kulturni dediščini omejuje prodajno rabo podob, ni preverjeno | zidovi po poteku iz OSM, kamni izmišljeni; kipa nad mestom ni |
| Egipt | Giza | ni preverjeno: piramide in Sfinga so stare več kot 4000 let (avtorske pravice ne veljajo); ali zakon o starinah (117/1983) omejuje prodajno rabo podob, ni preverjeno | piramide in Sfinga poenostavljeno po obrisih iz OSM in merah iz meritev, brez napisov in okrasja; **Sfinga ostane** (odločitev Mateja 2. 12. 2026 ob 17.00, #1161) |

Viri (8. 11. 2026):
- zakoni prek WIPO Lex in nacionalnih zbirk predpisov;
- pregled izjem za panoramo po državah na Wikimedia Commons;
- za Italijo, Nemčijo, Slovenijo in Južno Afriko še pravni članki.

Država se premakne iz »ni preverjeno«, ko seja doda vir in uporabnik potrdi.

## Čas in vrsta

**Manj sklopov pri grafiki** (ukrep 1; odločitev uporabnika 11. 11. 2026 ob ~12.55 prek Mateja, tabla #382, komentar 6795249505; velja pred razporeditvijo spodaj; vseh 8 ukrepov v `docs/varcevanje.md`, »Manj sklopov«):
- **E** (#657) ostane en sklop za vse prave proge.
- **S in G**: prvi seji S in G naredita sestavne dele (orodje, graditelje, komplete; S0 in G0), nato gresta S in G **skupaj v enem prehodu na progo** (ena seja na progo naredi stavbe ter rastje in teren).
- **Proge si računa izmenjujeta** po vrstnem redu v razdelku »Proge in vrstni red«: jure.kopac26 vzame 1., 3., 5. …, partyslo 2., 4., 6. …; zamrznjene proge (`test`, `pending`) se preskočijo.
- **Predelava novih prog po #569** ostane pri partyslo.
- Seja dela do ~80 tisoč konteksta, nato predaja (`CLAUDE.md`, Seje).

Vrsta za `main` z ocenami je v `docs/vrsta.md` (»Posodobljen načrt 11. 11. 2026«, »Manj sklopov«); tu se ne ponavlja.

**Razporeditev računov** (odločitev uporabnika 10. 11. 2026 ob ~22.30, prek Mateja, tabla #382, komentar 6779831019; datumi so ocene za `main`, v tedenskem načrtu 16. 11. ga samo še potrdita):
- **biketraveler, fizika in avti** (odločitve uporabnika 10. 11. 2026 ob ~23.10 »Prestavi na prioritetno«, ob ~23.20 »Garazo daj tudi pod prioritetno« in ob ~23.35 »Poskodbe prestavi pred grafiko«, z izbiro »biketraveler takoj po #480«; vse prek Mateja):
  1. **Prednost imata Dež in sneg ter garaža**, ki zasedeta obe mesti za seje s kodo. Na `main` gresta v eni zbirni veji; če uporabnikov »ok« za Dež in sneg zamuja več kot dan, gre garaža sama (odločitev uporabnika 10. 11. 2026 ob ~23.30 prek Mateja, tabla #382). Dež in sneg: Fable 5.2 z eno sejo, na `main` po uporabnikovem »ok« na predogledu, v vrsti takoj za PR, ki so takrat v testih.
  2. **Avti na raven KOLIBRIJA pred Trki**: vseh 13 preostalih v #480 (FORMULA ORKAN in TAIFUN LM ter mesta za dele na 11 avtih iz #460, tudi ZRCALNI VLAK) v prvem prostem mestu za sejo s kodo, ena seja, na `main` ~17. 11. (odločitev uporabnika 11. 11. 2026 ob ~00.15 prek Mateja, tabla #382, komentar 6781978213, datum po komentarju 6782506960; prej 10 avtov iz #460 po garaži, »V #480, pred poškodbami«, komentar 6781849560); vanj gre tudi #626 (partyslo), vodi ga biketraveler, ko je #480 pripravljen (odločitev uporabnika 10. 11. 2026 ob ~23.30 prek Mateja, tabla #382). Takoj po #480 in pred Trki + Poškodbe **30 avtov na raven KOLIBRIJA** z notranjostjo, Visokimi (o njih uporabnik odloči po slikah) in nastavitvami trkov, ~47 h, na `main` ~25. 11. (odločitev uporabnika 11. 11. 2026 ob ~02.40 prek Mateja, tabla #382, komentar 6784505738; `docs/avti-kolibri.md`, »Prednost: 30 avtov«).
  3. Poškodbe P1–P6 takoj po #480, 30 avtih in #569 + #494 (komentar 6784739386), **skupaj s Trki (#608) v enem PR** (prej 4 PR) (odločitev uporabnika 10. 11. 2026 ob ~23.30 prek Mateja, tabla #382); na `main` ~7. 12. (komentar 6784505738; prej ~29. 11., pred tem ~27. 11.; 13 avtov v #480 pred Trki (odločitvi uporabnika 11. 11. 2026 ob ~00.05 in ~00.15 prek Mateja, tabla #382, komentarja 6781849560 in 6781978213)). V vrsti za `main` gredo deli Poškodb pred pakete grafike, ko so pripravljeni hkrati.
  4. 5 tovornjakov (TITAN PLIN, TITAN AVTOVOZ, KRILO VETRNICE, LASTOVKA, HRAST) **za grafiko**: začnejo, ko so paketi grafike na `main` (~9. 12.), na `main` ~20. 12., pred zamrznitvijo 23. 12. (zamik ~2 dni zaradi 30 avtov in #246, Matej, komentar 6784505738), mesta za dele dobijo že ob izdelavi; s tem je 50 avtov (odločitvi uporabnika 11. 11. 2026 ob ~00.15 in ~00.35 prek Mateja, tabla #382, komentarja 6781978213, točka 4, in 6782294421, točka a; prej ~18. 12., pred tem ~2. 12. po Poškodbah). **Videz** (odločitev uporabnika 13. 11. 2026, v pogovoru z Matejem, po maketah na strani Flota tovornjakov): TITAN PLIN odpade, ker cisterno že imamo (CISTERNA); ostanejo 4 tovornjaki, za 50 avtov seja tovornjakov izbere eno posebno vozilo po svoji želji, najprej samo sliko za uporabnikov »ok« (uporabnik 13. 11.); tovornjaki začnejo takoj (ne ~9. 12.); nobeno vozilo nima rezervne gume (velja že pravilo 9. 11. »Na nobenem«, `docs/avti-kolibri.md`); TITAN AVTOVOZ vozi na palubah naše avte iz igre (namesto blokov; oglišča po meji obremenitve, npr. preprostejša različica modela pri tekmecih); LASTOVKA ima na strehi prtljago potnikov (kovčki, torbe, nosilec).
  5. Trki (#608): odpadli deli in slike na Spa; faza 2 »Realistična« začne po predogledu Dež in sneg (~12. 11.), Trki na `main` s Poškodbami v enem PR (~7. 12.); ocena ni trda, kakovost je pred hitrostjo (odločitev uporabnika 10. 11. 2026 ob ~23.20; Fable 5.2, v Nastavitvah gumbi za možnosti trkov, privzeta najbolj realistična).
  6. Po Trkih + Poškodbah (~7. 12.) po tedenskem načrtu teme iz »Načrtovano« (npr. #605, Hitro nalaganje 2) ali pomoč pri grafiki (komentar 6782294421, točka a; prej: pomoč pri predelavi prog).
- **jure.kopac26, grafika:**
  1. #622 (E0, prvi kos) in #638 na `main` zdaj. Vse proge v enem PR (#494 v #569, en krog testov; odločitev uporabnika 10. 11. 2026 ob ~23.30 prek Mateja, tabla #382) gredo na `main` takoj za 30 avtov in pred Trki + Poškodbe, ~26. 11. (odločitev uporabnika 11. 11. 2026 ob ~03.05 prek Mateja, tabla #382, komentar 6784739386, dobesedno: »prestavi Vse proge v enem PR (#569 + #494) na 5 mesto takoj za 30 avtov«); do takrat jih uporabnik preizkuša na stalnem predogledu #569 (`tools/predogled.mjs`, naredi ga jure.kopac26), Združevanje je ustavljeno, posodabljajo se samo prave proge na `main`; pravilo »proge vedno zadnje« zanje ne velja. #246 (preleti) je zadržan: na `main` za Garažo, avti (#480 in 30 avtov) ter Trki + Poškodbe in pred paketi grafike, ~8. 12. (odločitev uporabnika 11. 11. 2026 ob ~00.55 prek Mateja, tabla #382, komentar 6784505738, dobesedno: »Preleti postavi za garazo, fiziko trkov, posodobitve avtomobilov ter pred grafiko«); paketi grafike gredo na `main` za njim, ~9. 12. (zamik ~2 dni); rok 23. 12. ostane.
  2. Ned 15. 11.: Samsungov temni način; Killar (#494) na `main` s #569 ~26. 11. (komentar 6784739386; prej v ponedeljek).
  3. E Cesta in predmeti na vseh pravih progah od 15. 11.; ~22. 11.
  4. S Stavbe ~30. 11., nato predelava prog.
- **partyslo, proge, nato grafika:**
  0. **Od 16. 11. grafika že zdaj** (odločitev uporabnika 16. 11. ob ~3.25, `docs/odlocitve.md`, »Seje«): Realizem na pravih progah, ki še nimajo PR, in lastni končani PR do `main`; novih prog ne začne brez potrjenega seznama. Datumi spodaj so prejšnji načrt.
  1. Prelet Spa (#246) 10. 11.; #569 na `main` ~26. 11., takoj za 30 avtov (komentar 6784739386; prej v sredo); od petka zadnje 3 proge (2 makadamski, 1 ledena) in Koli; preostali 3 preleti po uporabnikovem »ok« na Spa. #246 gre na `main` šele ~8. 12. (zgoraj) in do takrat na njem ni dela; prosti čas porabe gre grafiki po progah (G Rastje in teren, predelava prog) (komentar 6784505738).
  2. Od ~17. 11. G Rastje in teren; na `main` za S, ~1. 12.
  3. Od ~23. 11. predelava prog iz PR, nato nove proge po novem postopku; vse prave proge z novo grafiko ~6. 12.
- Modeli po `CLAUDE.md`: grafika Fable 5.2 z eno sejo; fizika trkov Fable 5.2 z ultracode; proge, meni in popravki Opus.

Tabela spodaj je prvotna ocena (8. 11.); kjer se razlikuje, velja razporeditev zgoraj.

**Seja** je ena seja Opus z naporom max (~3 ure dela). Ena linija naredi ~3 seje na dan. En račun ima dve liniji, dva računa štiri.

**Začetek** je po tedenskem načrtu (pon. 9. 11.), najprej v torek 10. 11. Račune določi tedenski načrt.

| Paket | Obseg | Seje | 1 račun | 2 računa |
|---|---|---|---|---|
| E Cesta in predmeti (na `main` prvi) | orodje za robove, asfalt, stranske ceste in črte, kompleti po državah, 15 prog; E1 počaka na odgovor o slikah | 23 | 10.–21. 11. | 10.–16. 11. |
| S Stavbe | orodje, atlas fasad, 7 prog; na `main` za E | 21 | 10.–19. 11. | 10.–18. 11. |
| G Rastje in teren | WorldCover in Sentinel-2, kompleti po podnebju, svetloba po državah, 15 prog; na `main` za S | 16 | 20.–26. 11. | 10.–16. 11. |
| P Poškodbe | P1–P6 za vse avte, obremenitev | 16 | 22.–28. 11. | 16.–20. 11. |
| Predelava prog iz PR | 14 prog, ko pridejo na `main`, s stranskimi cestami in črtami | 20 | 28. 11.–3. 12. | 19.–23. 11. |
| Nove proge po novem postopku | +~0,75 seje na progo (s stranskimi cestami in črtami), ~17 prog, sproti z izdelavo | 13 | od 23. 11. | od 17. 11. |
| Skupaj | do zadnje skupine prog na `main` | ~109 | ~4. 12. | ~25. 11. |

Stranske ceste in črte (odločitev ob ~23.10) dodajo ~13 sej (prej ~96) in premaknejo konec za 2–3 dni.

**Proge iz PR** (stanje 8. 11.):
- Killar;
- 10 novih prog iz N1–N3: Silkeborg, Kågeröd, Izoard, Sosnová, Pembrey, Kildare, Sa Calobra, Kotor, Biķernieki, Zandvoort;
- Furka, Santo Antão in Gudauri iz N4.

Hakone, London in Dadès so na odločanju in odpadejo. Paketi teh prog ne spreminjajo, dokler njihovi pull requesti (#494, #485, #498, #500 in N4) niso na `main`.

**Poraba** (8. 11.): biketraveler ima od pon. 9. 11. ob 0.00 cel teden. partyslo bo brez porabe od čet. 12. 11. zvečer. Datumi za dva računa veljajo, če drugi račun dela ves čas. Nova mapa in misije so v vrsti za progami in tu niso šteti.

**Vrsta.** Paketi prinesejo ~17 pull requestov:
- 3 za orodja in graditelje (E0, S0, G0);
- 4 za poškodbe;
- ~10 skupin prog po 3–4 (E1–E4, S1–S2, G1–G4).

V vrsti so pred novimi progami (vrstice v »Načrtovano«, `docs/vrsta.md`), E prvi. Predelave prog iz PR pridejo, ko so te proge na `main`.

## Oblaki in sneg v višinah

Skupni mehanizem za proge, ki gredo v hrib (`js/world-visina.js`, naloga 26. 12. 2026, #2308). Oblaki so od 1. 1. 2027 po naročilu uporabnika taki, kot jih je imel Pikes Peak v stari različici: ležijo čez cesto, in to samo na **enem delu** proge. Proga brez polja `visina` ostane enaka do slikovne pike, zamrznjene vnos prezrejo, Pikes Peak ima svoj zapis v `js/world-pikes.js`. Samo videz: fizika, cesta, kamera in megla se ne spremenijo. Oblaki so en klic risanja več, sneg nobenega. Na NIZKI oblakov ni (meritev 27. 12.: brez grafičnega čipa slika z njimi 17 do 46 % počasnejša, z lažjo različico 9 do 23 %), sneg ostane.

**Vnos** v `js/tracks/<id>.js`, ob `dem`:

```js
visina: { oblaki: { pas: [3750, 4250] }, sneg: { jeseni: 2070 } },
```

- `pas: [od, do]`: del ceste z oblakom v metrih od starta, 300 do 600 m v zgornjem delu vzpona, na progi, ki je tam v resnici dovolj visoko (merilo spodaj). Ob koncih se oblak razredči (na dolžini do 110 m). Nad cesto pred pasom in za njim ga ni, tudi na sosednjih serpentinah ne.
- Oblak sta dve tanki plasti, 3,5 in 9 m nad tlemi, do ~75 m od ceste na obe strani; vzorec in hitrost sta kot na Pikesu. Kamera za avtom ga gleda od zgoraj (stoji 18,6 m nad avtom, zato plasti ne smejo više). Ob prepadu leži v višini ceste in ne visi po steni; kjer so kraki ceste drug nad drugim, ima vsak krak svojo višino oblaka.
- `gostota` (privzeto 1): manjše število pomeni redkejši oblak, večje (do 1,6) gostejšega, za zelo svetla tla, na katerih se bel oblak slabo loči (`ngorongoro`, `katu`); lahko po letnih časih `{ poleti, jeseni, pozimi }`, izpuščen letni čas je brez oblakov. V dežju in ponoči je oblaka enako, drugačna je samo barva (sonce, nebo in megla proge).
- `dvig` nad tlemi (3,5 m), `veter` `[x, z]` v m/s, `luknje: [[x, z, polmer], …]`: mesta brez oblaka v koordinatah igre, za hišo, ki bi jo plast presekala.
- `sneg` (ni nujen): `poleti` in `jeseni` sta snežni meji v metrih nad morjem, izpuščen letni čas je brez snega; zimski sneg je del igre (`js/world-sneg.js`). Meja je višina, kjer je bela polovica severnega pobočja; ravnina je bela ~120 m više, južno pobočje več sto metrov više, stena ostane gola (razmerja po posnetkih prvega snega na Bâlei, oktober 2019, 2020 in 2022). `lega: 0` razliko med severom in jugom izklopi, `mehko` je širina raztrganega roba (24 m višine). `zaplate: [[x, z, polmer], …]` so stare poletne krpe v koordinatah igre, samo na mestih, ki jih pokaže posnetek.
- Nov pas: izberi del z vzponom in razgledom, brez predora, galerije in hiš do ~20 m od ceste, nato preveri s slikami za avtom na začetku, v sredini in na koncu pasu. Neba in daljnih vrhov ni v sliki, zato sneg na oddaljenem vrhu ne pomaga.
- Test: `tests/visina.test.js` (oblak čez cesto samo v pasu, nad cesto pod kamero, en klic risanja) in `tests/browser/visina.test.mjs`.
- Golden: oblak je svoja mreža (`visina-oblaki`), zato se ob novem ali spremenjenem pasu spremeni zapis `world` v `tests/golden/proge/<id>.json`; 1. 1. 2027 pri vseh 28 progah s pasom v tabeli spodaj in pri `pikes` (mreža `pkCloudRidge`), `pikesg` ostane enak. `portomoniz` je od iste naloge spet brez mreže, zato njegov zapis ostane, kot je bil pred oblaki.

**Pas na 28 progah.** Kje je oblak, je izbira po naročilu uporabnika (del vzpona pri vrhu, v vseh letnih časih), **ne izmerjena lega oblakov**. Izmerjena je samo oblačnost: delež oblakov v % v višini doline, ceste in vrhov v oknu 12 × 12 km okoli proge (povprečje uporabnih posnetkov 2024 in 2025, 35–96 na letni čas; poleti junij–avgust, jeseni september–november, na južni polobli december–februar in marec–maj); stolpec »Oblaki« je sklep iz nje. 

**Merilo: samo tam, kjer je cesta v resnici dovolj visoko** (kartica 102, 1. 1. 2027; oblaki na vse gorske proge). Pas dobi gorska proga, če velja oboje:

1. pas leži v zgornjem delu proge. Izmerjeno iz višin v igri: sredina pasu je na 56–97 % višinskega razpona proge, 54–96 % ceste je nižje od nje (najmanj `ella`, ker je vrh nad hišami in železnico);
2. cesta je v pasu vsaj ~500 m nad morjem. Na otokih s pasatom se dokumentirani pas oblakov ali meglic začne pri 500–800 m ([Samoa](https://www.oneearth.org/ecoregions/samoan-tropical-moist-forests/) ~650 m, [Mauritius](https://belombrepedia.belombre.com/en/node/17) 600–800 m, [Madeira](https://core.ac.uk/download/516513102.pdf) 800–1600 m na privetrni strani). Nižje pas ostane samo, če zapis proge sam pravi, da je greben pogosto v oblaku.

Viri v točki 2 so prebrani samo v izvlečkih iskalnika, ne v celoti. Številka 500 m je naš sklep iz njih, ne meritev; za vsako progo posebej vira za spodnjo mejo oblakov nimamo.

Spremembe po tem merilu:

- **`envalira` dodana**: celotna cesta je na 2367–2377 m. Krog ima samo 10 m višinske razlike, zato je pas na njegovem najvišjem delu (druga lasnica in izhod iz nje), ne na vzponu.
- **`portomoniz` umaknjen**: cesta je v pasu na 407–448 m, najvišja točka proge na 465 m, dokumentirani pas oblakov na Madeiri pa se začne pri ~800 m. Posnetki kažejo 57 % oblačnosti, a ne povedo, kako visoko je oblak. Povrne se z vrstico `visina: { oblaki: { pas: [150, 560] } },` ob `dem`.
- **Nizki izjemi**: `vaoala` (410–435 m) ostane, ker je greben po zapisu proge pogosto v nizkem oblaku (`docs/proge/vaoala.md`); `chamarel` (303–346 m) ostane, ker je med petimi progami, ki jim videza ne spreminjamo.
- **Prvih pet** (`kotor`, `sipka`, `chamarel`, `killar`, `katu`) je enakih kot na izhodiščni veji `proge/oblaki-visina-0101`. Od zbirne veje kroga 20 se razlikuje samo `killar` (`gostota` 0,8 namesto 0,6).

**Brez pasu**, ker niso gorske ceste ali niso dovolj visoko: `koli` (131–308 m), `krasnahorka` (469–622 m, hrib v dolini), `hiva`, `nring` in `bathurst` (dirkališči) ter nizke, ravne in obalne proge. Zamrznjene proge vnos prezrejo. Kandidat po želji: `bathurst`, kjer je [jutranja megla na vrhu hriba že zadržala vožnje](https://speedcafe.com/fog-forces-delay-to-bathurst-6-hour-track-schedule/); pas bi bil tam pogled na meglo, ne na gorski oblak.

Višine prog in pasov so v tabeli; `pikes` in `pikesg` imata svoj zapis v `js/world-pikes.js`.

| Proga | Cesta (m) | Poleti: dolina/cesta/vrh | Jeseni | Oblaki | Sneg ob cesti (poleti, jeseni) | Pas oblaka (m od starta; višina ceste v njem) | Vir |
|---|---|---|---|---|---|---|---|
| `balea` | 1709–2035 | 31/52/54 | 68/56/57 | da | poleti ne ob cesti (krpe do sredine julija ob jezeru za ciljem); jeseni prvi sneg nad ~2060 m, v 6 od 25 jasnih oktobrskih posnetkov | 3750–4250 (1956–1983 m); sneg `jeseni: 2070` | A, B |
| `gudauri` | 1953–2211 | 37/48/69 | 47/50/56 | da | ne (junij–september 0; oktober 2 od 19 jasnih posnetkov) | 2980–3440 (2121–2148 m), 3 luknje za hiše | A, B |
| `killar` | 2402–2486 | 44/43/67 | 22/22/28 | da, tanki | ne (junij, september, oktober 0; vrhovi od ~4000 m) | 2350–2750 (2467–2486 m), `gostota: 0.8`: redkejši, da se rob ceste vidi | A, B |
| `isuna` | 2135–2174 | 48/47/77 | 26/26/52 | da | ne | 2620–3080 (2154–2169 m) | A |
| `cusco` | 3531–3686 | 63/69/87 | 49/54/73 | da | ne | 2060–2520 (3647–3666 m) | A, C |
| `kanaba` | 2313–2174 | 65/68/68 | 59/68/70 | da | ne | 1720–2180 (2318–2340 m) | A |
| `sipka` | 1063–1307 | 13/17/21 | 58/59/60 | samo jeseni | ne | 3760–4200 (1220–1267 m) | A |
| `medeu` | 1669–1966 | 31/33/57 | 39/37/35 | da | ne ob cesti (jeseni od ~2500 m) | 3900–4400 (1891–1919 m) | A |
| `katu` | 1242–683 | 46/45/48 | 64/64/60 | rahlo, po želji | ne ob cesti (jeseni od ~1600 m) | 680–1080 (1179–1200 m), `gostota: 1.5`: svetla tla | A |
| `tatev` | 1215–1440 | neznano/38/neznano | neznano/41/neznano | neznano | ne | 5900–6400 (1325–1371 m) | A brez višin |
| `ella` | 681–992 | 49/47/49 | 64/71/73 | že v igri | ne | 2040–2400 (847–872 m), 2 luknji za hiši | A, C |
| `ujarras` | 1026–1314 | 71/73/78 | 72/73/82 | že v igri | ne | 2540–2860 (1262–1283 m) | A, C |
| `tapini` | 606–515 | 68/68/58 | 61/61/52 | že v igri | ne | 120–440 (574–593 m) | A, C |
| `santoantao` | 667–333 | neznano/neznano/23 | neznano/neznano/26 | že v igri | ne | 480–900 (677–713 m) | A, C |
| `portomoniz` | 465–29 | 56/57/62 | 50/52/68 | nad cesto | ne | brez: prenizko (pas je bil 150–560, 407–448 m) | A |
| `chamarel` | 34–373 | 52/57/65 | 50/52/59 | že v igri | ne | 4360–4800 (303–346 m) | A, C |
| `hiva` | do 99 | 9/9/9 | 16/16/16 | ne | ne | brez | A |
| `caracoles` | 2200–2866 | 1/2/7 | 25/24/24 | ne | ne ob cesti (vrhovi od ~4100 m) | 8020–8520 (2712–2744 m) | A |
| `envalira` | 2367–2377 | 28/29/35 | 46/44/47 | rahlo, po želji | že v igri (vedno zima) | 340–650 (2372–2377 m), luknja za stavbo ob drugi lasnici | A |
| `tianmen` | 791–1218 | 64/77/81 | 63/65/67 | da | ne | 3450–3950 (1142–1191 m) | A |
| `trebevic` | 813–1114 | 26/28/28 | 63/57/55 | da, več jeseni | ne | 2880–3320 (1141–1155 m) | A |
| `rastro` | 1097–1421 | 61/56/55 | 61/52/51 | že v igri | ne | 2620–3060 (1332–1384 m) | A, C |
| `kotor` | 609–862 | 11/neznano/19 | 50/neznano/55 | samo jeseni | ne | 4020–4420 (807–829 m) | A |
| `llogara` | 574–905 | 6/15/28 | 32/41/47 | da | ne | 4480–4980 (976–1024 m) | A |
| `koli` | 131–308 | 56/57/56 | 66/67/66 | ne | že v igri (pozimi 55 % jasnih tal pod snegom) | brez | A, C |
| `ngorongoro` | 2169–1818 | 43/49/52 | 44/41/53 | da, rahlo | ne | 480–920 (2068–2128 m), `gostota: 1.5`: svetla tla | A |
| `krasnahorka` | 622–469 | 47/47/47 | 59/58/58 | ne | ne | brez | A |
| `vaoala` | 306–480 | 74/88/89 | 45/57/74 | da | ne | 1170–1490 (410–435 m), 3 luknje za hiše | A |
| `izoard` | 1969–2360 | 26/31/43 | 29/32/40 | da | ne ob cesti (od ~2800–2900 m) | 4120–4560 (2300–2331 m) | A |
| `sacalobra` | 679–337 | 16/22/26 | 48/53/65 | rahlo, več jeseni | ne | 380–800 (619–658 m) | A |
| `mapileng` | 1184–1105 | 81/86/88 | 50/55/59 | da | ne | 700–1120 (1241–1256 m) | A |
| `hakone` | 85–873 | ni merjeno | ni merjeno | da | ni preverjeno | 12300–12800 (824–855 m) | brez |

- **Vir A**: Sentinel-2 L2A (razredi oblakov in snega, »Contains modified Copernicus Sentinel data 2024–2025«) po višinah iz Copernicus DEM GLO-30. Omejitve: prelet je okoli 10.30, oblaki so gledani od zgoraj (tudi visoki), svetel oblak in sneg se včasih zamenjata, višine spodnjega roba oblakov ne pove. Za Armenijo javnega GLO-30 ni, zato je pri `tatev` znana samo oblačnost v krogu 1,5 km.
- **Vir B**: snežni indeks (NDSI, mreža 20 m) istih posnetkov do 700 m od ceste: Bâlea 2018–2025, Gudauri in Killar 2022–2025.
- **Vir C**: že zapisano pri progi: `docs/proge/ujarras.md`, `docs/proge/santoantao.md`, `docs/proge/koli-dodelava.md`, `docs/proge/rastro.md`, `js/render.js` (`CLOUD_FOREST`: gozdna megla na `tapini`, `ella`, `ujarras`, `chamarel`), `tools/realizem9/s2barve.py` (Cusco brez snega).
- **Sneg**: poleti ga ob nobeni od teh cest ni. Jeseni ga pokaže samo Bâlea, in to ne vsako leto: ob cesti v 6 od 25 jasnih oktobrskih posnetkov (24 %), do 700 m od nje v 10 od 25 (40 %); vnos `jeseni: 2070` je tak dan (10. 10. 2022), brez njega je Bâlea jeseni gola kot v drugih treh četrtinah posnetkov. Drugje predlog snega ne dodaja. Zimski sneg in stare krpe po posnetkih (»Sneg 2«, 6. 12.) igra že ima. Rahlega naletavanja ni potrdil noben vir.

## Tveganja

- **Obremenitev telefona.** Gozd do ceste in stavbe po meri dodajo oglišča, Razbijanje pa klice risanja (283 od ~300 pri 20 razbitih avtih). Zato so ravni podrobnosti, atlas in polno telo samo za najbližje avte. Vsaka proga gre skozi `perf.test.mjs`.
- **Spori v `js/world.js`.** Spori so med paketi in pull requesti prog. Zato gredo paketi na `main` drug za drugim, proge v odprtih pull requestih pa se ne spreminjajo.
- **Stranske ceste.** Ne smejo spremeniti vožnje in AI: so zaprte (ograja, stožci ali redar), avto ne more zaviti s proge. Skupne pomočnike v `js/world-vrsic.js` uporabljajo tudi zamrznjene proge, zanje mora ostati vse enako.
- **Pravo.** Nepreverjene države ostanejo generične.
- **Zamrznjene proge.** Če se proga z odločanja vrne, gre med predelave.

## Stanje

| Korak | Veja / PR | Stanje |
|---|---|---|
| Načrt in odločitve | `docs/realizem-paketi`, #540 | potrjen 8. 11. 2026; ta dokument |
| E0, prvi kos: obraba asfalta in črte | `realizem/e0-crte-asfalt` | končano 10. 11. 2026; uporabnikov »ok« na slikah (`docs/realizem/e0-*.jpg`) 10. 11. ob ~03.30, na `main` od 11. 11. 2026 s PR #622 (squash `244f7cd7`); jure.kopac26, odločitev uporabnika 10. 11. 2026 ob ~01.40 v pogovoru z Matejem, izbira »Cesta in predmeti E0«; opis v razdelku »E0, prvi kos« |
| E0, drugi kos: rob ceste, oznake čez cesto, Pikes Peak | `realizem/e0-crte-asfalt` (isti PR #622, ločeni commiti) | končano 10. 11. 2026, uporabnikov »ok« na slikah (`docs/realizem/e0-rob.jpg`, `e0-oznake.jpg`, `e0-pikes.jpg`) 10. 11. ob ~12.30; na `main` od 11. 11. 2026 s PR #622 (squash `244f7cd7`); opis v razdelku »E0, drugi kos« |
| S0, prvi kos: sestavni deli stavb (atlas fasad, graditelj, kompleti po državah, hiše na Spaju, dovozi in poti do hiš iz OSM z `tools/dovozi-osm.mjs`; orodje za podatke stavb iz OSM še manjka) | `realizem/s0-stavbe` | PR #668 (osnutek), **popravki videza po odgovoru uporabnika »2 · Popravi videz« (13. 11. 2026) so v kodi** (hiše po pravilu tal, nič izmišljenega, dovozi in poti do hiš samo iz OSM, zavoji poti v loku: `docs/realizem/paket-s.md`, »Predaja 3«); nove slike prej/potem so na strani Odločitve (vprašanje `realizem-s0-spa`), čaka uporabnikov »ok«; jure.kopac26, odločitev uporabnika 12. 11. 2026 ob ~18.00 v pogovoru z Matejem, izbira »Da, S0 Stavbe«; opis in predaja v `docs/realizem/paket-s.md`, »S0, prvi kos« |
| E, stranske ceste samo za videz (Livorno prvi) | `realizem/e-cesta-predmeti`, #657 (osnutek, v vrsti za `main`) | Livorno pripravljen 12. 11. 2026 (jure.kopac26, ena seja): 118 stranskih cest (graditelj `World.cesta.stranske`), 146 svetilk in 47 postaj iz OSM; ob cesti jeklena odbojna ograja z dvojnim valom namesto kamnitega zidu, na ustjih prekinjena, čez odprtine 451 oranžnih stebričkov brez napisov (odločitvi uporabnika 12. 11. 2026 v seji); obremenitev 141 klicev risanja in 311 tisoč oglišč na sličico; uporabnikov »Ok, na main« 12. 11. 2026 ob ~21.05; druge prave proge v novi seji po prenosu OSM (gostitelj je odobren, prenos še ni narejen); opis in predaja v `docs/realizem/paket-e.md`, »E, stranske ceste samo za videz« |
| Kamera za avtom, skupina 1 (Nürburg, Pikes Peak, Tianmen): Tianmen | `realizem-kamera-skupina1`, #798 | osnutek 19. 11. 2026: pod naloženimi kraki betonski oporni zid in brežina do terena namesto golih sten do 126 m, pri ~2200 m (padec 57–64 m) zid samo zgornjih 6 m, pod njim porasla kraška stena; mostova pri ~1090 in ~1690 m (OSM), Pikes Peak sneg in granit nad gozdno mejo (`js/world-realizem1.js`, slike `docs/realizem/kamera1-*.jpg`); pri ~2390 m noga zidu, ki gre naravnost v teren, vsaj 0,6 m pod njim (prej stopničaste temne ploskve mehkega senčenja ob vznožju); 21. 11.: brežina, katere vznožje bi bilo več kot 60 m pod cesto ali bi imela pred spodnjim krakom več kot 20 m široko ravno zasutje, se ne gradi več (nasip ali usek ni gora), zid gre tam naravnost v teren višinskega modela: grapa pri ~1500 m ter pobočja pri ~1000, 1730, 2600, 2716 in 3480 m so spet teren po Copernicus DEM kot na `main` (prej po ena ravna ploskev s krakov 86–94 in 124–133 m nad spodnjim krakom in ravno zasutje čez grapo). Odprto: pri ~2420–2434 m (in drugje na zmernih nasipih, enako na `main`) zareza pod ograjo in greben za njo v osnovnem robu proge (`vProf`, `js/world-tianmen.js`); Nürburg brez spremembe (`nrH`, `js/world.js`). |
| Plastni rob ceste, proge L–Ž (Matej 4. 12. »realizem-rob: vse«) | `realizem/izvedba-rob-2` (brez PR) | osnutek 4. 12. 2026: `js/world-rob.js` (`World.rob`), samo z `?rob=a` (bankina in pokošen pas), `?rob=b` (in jarek), `?rob=c` (in grmovje); privzeto izklopljeno. Tip pokrajine iz `def.lc` (WorldCover 2021, OSM jezera, naklon) v 16-m celicah; samo odprte nezamrznjene proge z `def.lc`, ne čez mostove, samo do ograje; največ +2 klica risanja, +30–75 tisoč oglišč (korak 3 m). Brez `def.lc` (ni po virih): Livorno, Luanda, Mombasa, Montreal, Pikes Peak (obe), Portobelo, Seul. Čaka na izbiro na slikah. |
| Stari sneg poleti na prelazih s snežno mejo videza (Furka, Bâlea, Izoard, Gudauri, Medeu): »Sneg 2« | `realizem/izvedba-sneg` (osnutek) | odločitev uporabnika 6. 12. 2026: sneg samo tam, kjer ga kaže raba tal (jasen poletni posnetek Sentinel-2 L2A, ESA WorldCover; `README.md`, »Zasluge«), zaplat po snežni meji videza ni več, ker zanje ni javnega vira (Bâlea 2120 m). S kamere za avtom razlike ni (Bâlea 36 mest, Furka 12 mest: 0 spremenjenih pikslov); golden osvežen 7. 12. (samo Bâlea, Furka, Katu-Jaryk); slike zdaj/potem `docs/realizem/sneg2-balea-1500m.jpg`, `sneg2-balea-3300m.jpg`, `sneg2-furka-110m.jpg`; pred `main` uporabnikov »ok« na slikah. |
| E0 (ostalo), E1–E4, S0 (ostalo), S1–S2, G0–G4, P1–P6 | `realizem/<korak>` | čaka na tedenski načrt (pon. 9. 11.); E prvi, E1 najprej slike na strani Odločitve; P po #460, #480 in #516 |

## Viri

- **Overture Maps** (izdaja 2026-10-21.0, javna shramba S3): stavbe, ceste, ograje, infrastruktura, pokrovnost tal. Stavbe iz vira Google (Google Open Buildings) so izločene.
- **OpenStreetMap** (ODbL 1.0), tudi prek Overture. Izpeljani podatki v datotekah prog so prav tako pod ODbL 1.0.
- **ESA WorldCover 10 m** (CC BY 4.0) in **Sentinel-2** (Copernicus).
- **Copernicus DEM** in Terrain Tiles za poravnavo podatkov na proge.
- **Fotografije** samo kot zgled za videz: Wikimedia Commons in Mapillary, z licenco preverjeno pri vsaki.
- **Poškodbe:** javni testi trkov (posnetki na Wikimedia Commons) in strokovni članki o steklih in hladilnikih po trku.

Vsak vir, ki pride v igro, gre v `README.md` pod »Zasluge«.
