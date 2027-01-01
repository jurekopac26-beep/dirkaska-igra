# Bâlea, Romunija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `balea` (`js/tracks/balea.js`)

Severna stran ceste Transfăgărășan (DN7C) v gorovju Făgăraș, njen zadnji del po ledeniški dolini Bâlea do jezera Bâlea v krnici pod glavnim grebenom, v pravem merilu. Proga se začne nižje na pobočju, na kraku pred spodnjim snopom serpentin (~1.709 m; od 24. 12. 2026, glej »Podaljšek 24. 12.« spodaj), gre skozi devet serpentin in se konča ob ledeniškem jezeru Bâlea (2.034 m, 45,6042° S, 24,6137° V): 4,96 km in ~325 m vzpona (prej 3,53 km od 1.802 m). Za ciljem cesta pelje še ~190 m mimo stojnic in koč do severnega portala predora pod grebenom, kjer se v igri konča. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (kot na Beartoothu):

- **Dirka**: 21 tekmecev (v meniju *Opponents* od 0 do največ 95: za ciljem je premalo ceste, pri 99 bi parkirane formule stale druga na drugi; `maxRivals`), start na kraku pred 1. serpentino (štartna mreža za črto), en vzpon do jezera. Pod mestom so prevoženi kilometri in nadmorska višina, po cilju vsak avto zapelje na svoje mesto ob cesti (pred portalom predora). Kvalifikacij ni (odprta cesta), v karieri je nagrada kot za dirko na 5 km.
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 2:39, srebrna 2:46, bronasta 2:59, v dežju 3:11 / 3:21 / 3:36, pozimi 3:05 / 3:15 / 3:29, v sneženju 3:50 / 4:01 / 4:19; zlato je čas relijskega avta na avtopilotu, kot na Vršiču).
- **Promet**: dvoboj z enim tekmecem po odprti cesti, po kateri poleti vozijo predvsem turisti: avtomobili in kombiji, zelo veliko motoristov, kak avtobus, tovornjakov skoraj ni; ob cesti so kolesarji.
- **Policija**: beg pred policijo do jezera (kot na Beartoothu: pregon se začne že na štartu, pobegneš čez cilj). Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do jezera v …«.
- **Serpentine**: na pravi cesti niso oštevilčene; igra jih šteje od spodaj (Serpentina 1–9). 90 m pred vsako stoji opozorilni trikotnik z zavito puščico in številko serpentine, na zunanji strani serpentine table z belimi puščicami na rdečem. Pod uro se izpišejo z višino (Serpentina 1 · 1.737 m … Serpentina 9 · 1.987 m), še dolina (Valea Bâlii) in jezero na cilju (Lacul Bâlea · 2.034 m); komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena, najožja serpentina ima polmer ~10 m, kot v resnici). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 11 m (prava dvopasovnica je široka ~7 m), da je prostora za 22 avtov. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, monotono navzgor, glajenje), od 23. 12. 2026 z najboljšim prileganjem modelu (glej »Višine bližje modelu« spodaj): vzpon je na krakih med serpentinami (do 11 %), serpentine so položnejše.

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z lastnim videzom in obcestjem Bâlee v `js/world-balea.js` od 28. 11. 2026, O-28-36; teren s pomožnimi funkcijami Vršiča in Los Caracoles; raziskava in predpostavke v [balea-raziskava.md](balea-raziskava.md)):

- **Gora poleti**: jasno popoldne, sonce z jugozahoda. Pobočja ledeniške doline so alpski pašniki s šopi trave (zibljejo se v vetru) in nizkim cvetjem, v zaplatah ruševje in brin (raba tal iz ESA WorldCover, satelitskih posnetkov Sentinel-2 in karte višin krošenj: grmovje pod 3,5 m je ruševje). Sivo-rjav kristalinski skrilavec v pečinah, ploščah in balvanih, melišča pod stenami (golo tla po Sentinel-2). Barve tal so iz satelitskega posnetka Sentinel-2 (26. 7. 2025), s senčenjem terena ob času posnetka odstranjenim.
- **Jezero**: ledeniško jezero Bâlea (obris iz OpenStreetMap, ~4,9 ha), modrozeleno, ob obali svetlejše; koče in stojnice ob cesti pri jezeru (obrisi iz OpenStreetMap, brez imen in napisov), na parkirišču za ciljem avtomobili in ljudje.
- **Žičnica**: vrv iz doline Bâlea Cascadă do jezera (potek, stebri in postaji iz OpenStreetMap): jekleni stebri, dve vrvi s povesom in kabina; nad cesto (asfalt in 2 m ob njem) sta vrvi vsaj 7 m visoko, zato je zadnji steber pred zgornjo postajo visok 34 m, postaja pa 12 m (8. 11. 2026, #526).
- **Predor**: za ciljem se cesta konča pri severnem portalu predora pod grebenom (betonski portal s temnim ustjem, nad njim skala).
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): greben Făgăraș s krnicami, dolina proti severu; pašniki, ruševje in skale po višini in naklonu, sneg v visokih žlebovih.
- **Cesta**: bela prekinjena sredinska črta (v serpentinah neprekinjena), bele robne črte, jeklene varnostne ograje, kjer teren pada, in na zunanji strani ovinkov, kamniti podporni zidovi (zidan skrilavec), beli smerni stebrički; omejitev 40 km/h na startu; nobenih imen podjetij ali znakov služb.
- **Brez nevidne ograje** (31. 12. 2026, K1727, odločitev uporabnika kot pri Isuni): kjer ob cesti ni narisane ograje, ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje, nepoškodovan (`unfenced: [10, 0.3, 1]`, kot Killar in Isuna). OSM ob cesti nima vpisanih varnostnih ograj ali zidov, samo snegolove in propuste; ograje na mostovih so ob vseh 15. Avto zato ustavi samo tisto, kar je narisano (`rock`, zapiše ga `tools/balea-ovire.mjs`): jeklene ograje, ograje mostov, stavbe ob jezeru in breg, kjer se strmo dvigne (izmerjen na narisanem terenu, da avto ne zapelje vanj). Prosti rob med startom in ciljem: 1,6 km levo in 1,0 km desno. Grmi, skale na travi, table, redarji in gledalci avta ne ustavijo. Tla ob prostem robu so na dirkalnem delu največ 2,2 m pod cesto (merjeno v igri do 10 m od roba asfalta), zato padca čez rob ni. Fizika vožnje je enaka.
- **Za ograjo mostu avto ne lebdi** (31. 12. 2026, K1828): avto ima višino ceste, zato je za ograjo mostu visel nad grapo (v vzorcu do 25 m visoko, do 9 s). Zdaj se tam takoj vrne na cesto, nepoškodovan, kot na Caracolesu: na vseh 15 mostovih in na 31 odsekih (3,2 km), kjer so narisana tla za jekleno ograjo več kot 0,7 m pod cesto (`railDrops`; K1833: 24.000 voženj, prej do 27 m visoko, zdaj največ 1,0 m za 0,05 s). Povsod tam je ograja narisana; drugje velja pravilo 10 m.
- **Brežine med kraki serpentin** (21. 12. 2026): cesta v igri je širša od prave, zato so si kraki ob serpentinah bližje kot v resnici. Pod robom zgornjega kraka je travnata zemeljska brežina, ki se konča na terenu ali pred spodnjim krakom; nizek zid iz skrilavca (do ~2,5 m) ostane samo tam, kjer za brežino ni prostora. Prej je tam stal visok kamnit zid. Višina zidu in naklon brežin sta približka: OpenStreetMap ob serpentinah nima ne zidov ne nasipov ne ograj (ima samo 17 snežnih ograj in 5 propustov, ki so narisani). Kosov brežine, krajših od 16 m, ni (22. 12. 2026): pod zgornjim krakom sta pri 1380 in 1395 m stala dva po 2–4 m široka, ~20 m visoka stebra, vidna kot temne lamele desno od ceste pri ~1000–1030 m; tam je zdaj samo naravno pobočje (`js/world-prelaz.js`, samo z `embank`). Zunanja brežina desno od 1625 do 1985 m pada tako kot teren v Copernicus GLO-30 (23. 12. 2026, `SLOPE` v `js/world-balea.js`). Pri 820, 1432, 2452 in 3064 m je sosednji krak po Copernicusu 26–30 m nižje ali višje, v igri 25–32 m (pred dvigom ceste 24–31 m). Slike prej in potem: `docs/slike/balea-chapman-popis-pred-po.webp`.
- **Višine bližje modelu** (23. 12. 2026, odločitev uporabnika »Še bližje modelu«): cesta je bila povprečno 2,0 m pod modelom Copernicus GLO-30, ker je glajenje padce modela rezalo navzdol. Zdaj je dvignjena (povprečno 2,0 m, največ 4,2 m), da se modelu prilega po najmanjših kvadratih, še vedno samo navzgor in do 11 %. Povprečna razlika do modela je 1,4 m (prej 2,4 m), brez zamika navzdol; največ 6 m pod in 7 m nad njim, kjer 30-metrska mreža modela zajame grapo ali breg. Vzdolžni nakloni so bolj gladki: največja sprememba na 10 m je 1,9 odstotne točke (prej 3,0). Os, širina in konstante fizike so enake, teren in objekti sledijo cesti. Časi avtopilota prej → zdaj: suho 110,21 → 110,17 s, dež 133,25 → 133,19 s, zima 129,05 → 129,00 s, sneg 160,01 → 159,92 s, zato so vse medalje po zaokrožitvi enake. `recId` je `balea3`: duh hrani višino vožnje in bi nad staro cesto lebdel ali tonil, zato se rekordi začnejo znova. Obremenitev telefona po vsem krogu (vožnja brez nasprotnikov, 77 mest) je enaka: povprečno 159 klicev in 488 tisoč oglišč, največ 223 in 753 tisoč (prej 159, 489, 224 in 753). Test s šestimi mesti kaže 178 klicev (največ 209) namesto 174 (186), ker zadnje mesto zdaj pade 22 m prej. Slike prej in potem: `docs/slike/balea-visine-pred-po.webp`.
- **Bankina, brežina in table** (23. 12. 2026, pregled vse proge na 100 m, #1627; samo napake v risanju): (1) bankina se zunaj zidov in mostov prilega narisanemu terenu; prej ga je imela za jarek, zato je trava na 94 mestih štrlela skoznjo (zdaj 21, večinoma ob koncih zidov, nobeno večje kot prej; največje 3,3 m pri 472 m levo); (2) v brežini pod zgornjim krakom ni več ~2 m široke luknje (vidna pri 2100 m); (3) table pred ovinki (−114, 1071 in 2795 m) stojijo na bankini in ne več napol v brežini. Ustja cest, mostovi in počivališča se ujemajo s svežim izvozom OpenStreetMap; zidov in ograj ob cesti OSM nima. ![Prej in zdaj](../slike/balea-realizem-pred-po.webp) Odgovori uporabnika 23. 12. 2026 na tri vprašanja o videzu so v točki »Odgovori 23. 12.« spodaj. ![Vprašanja](../slike/balea-realizem-vprasanja.webp)
- **Odgovori 23. 12.** (samo risanje; cesta, bankina, ograje in vožnja so enake): (1) *krpe ob mostovih* – **popravljeno**: bankina na mostu ima barvo bankine ob njem, malo bolj sivo, in se na 10 m za koncema mostu prelije vanjo, brez ravnega roba (`deckTone`); (2) *vzorec na strmih brežinah* – **popravljen**: brežina med krakoma ima sedem vrst namesto treh, pesek na njej je v pravem merilu v obe smeri, lise skal in trave ne tečejo več v progah po brežini navzdol; vrh in vznožje sta ista (`bkFine`); (3) *potok* ostane, kot je. Obe stikali v `js/world-prelaz.js` ima samo Bâlea. Barve in oblika lis so približek, brez vira. ![Prej in zdaj pri 600, 1000 in 2400 m](../slike/balea-odgovori-2312.webp)
- **Faza 3** (24. 12., pregled vse proge na 50 m v obe smeri, dan, dež in noč; cesta, bankina, ograje in vožnja so enake):
  - *Makadam pri jezeru (3.630–3.722 m)* – **popravljeno** (`js/world-balea.js`, `gravel`): trava bankine je štrlela skozi parkirišči v nazobčanem pasu, ker so celice makadama širše od roba bankine, za njo pa je bila stopnica ~0,55 m. Makadam se zdaj od roba bankine spušča z 12 %, ob cesti so celice do 0,4 m, zadnji odsek ob portalu predora upošteva bankino. Meritev (raster 0,2 m od zgoraj, vse, kar gleda iz makadama, skupaj s parkiranimi avti in njihovimi sencami): 35,0 → 20,6 m² in 33,1 → 8,9 m²; trave bankine prej ~15,5 in ~20,6 m², zdaj nič.
  - *Makadam ob portalu predora (3.700–3.722 m)* – **popravljeno** (`js/world-balea.js`, `gravel`): zadnji odsek obrisa ni bil odmaknjen od ceste, zato je makadam segal do 1,55 m čez desni rob asfalta in do 1,95 m v ustje predora. Meritev od zgoraj: na asfaltu 1,82 → 0,16 m² (ostanek so drobci do 0,15 m pri 1.692 in 3.660–3.692 m, ki so bili tam že prej), v ustju 3,29 → 0 m².
  - *Brežina med krakoma serpentin* – **barva zlita s travo** (odločitev uporabnika 24. 12., možnost B; `bkZlit` v `js/world-prelaz.js`, samo Bâlea): brežina ima barvo trave ob cesti, od lastnega vzorca ostane le sled. Oblika je enaka. Povprečna barva pri 880 m: prej (120, 122, 75), zdaj (139, 142, 100), na potrjeni sliki (141, 144, 103). Pri 60 m je brežina v globoki senci in se na levi še vedno vidi kot temen klin.
  - *Makadam v dežju* – **popravljeno**: trikotniki so bili obrnjeni navzdol, zato je bil moker makadam skoraj črn; zdaj je osvetljen po naklonu tal.
  - Obremenitev (`tools/obremenitev.mjs`, 6 mest): klici enaki (156–190), oglišča +1,2 tisoč (največ 528 tisoč).
  - *OpenStreetMap*: vseh pet počivališč (`highway=rest_area`) ob progi je na svojem mestu; šesto je ~450 m pred začetkom narisane ceste.
  - **Odprto za odločitev**: (1) potok pri 1.000 m: teren ga na nekaj mestih prereže (odločitev 23. 12.: ostane, kot je); (2) snop žarometov ponoči ima na klancu raven rob (930, 2.220, 2.950, 3.450 m), vzrok ni preverjen.
  - Ni preverjeno: primerjava s fotografijami in višin s Copernicusom.
- **Dirka**: start z lučmi pod portalom START, modri portali kontrolnih točk z višino, cilj FINISH z rjavo tablo LACUL BÂLEA in višino, transparent TRANSFĂGĂRĂȘAN (samo zemljepisna imena), pisane zastavice ob štartni vrsti, gledalci ob startu, cilju, kontrolnih točkah in serpentinah.
- **Živali**: trije tropi ovc s pastirjem na pašnikih ob cesti.
- **Fotografije**: Wikimedia Commons in Mapillary iz okolja seje nista bila dosegljiva (omrežje), zato je videz (sivi skrilavec, zidani podporni zidovi, ograje, pašniki) narejen po podatkih (OpenStreetMap, Sentinel-2) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Obcestje** (od 28. 11. 2026, lege iz OpenStreetMap; dodelava 5. 12. in 26. 12. 2026): zgornja postaja žičnice po obrisu iz OSM (dvorana s pritličjem iz skrilavca, betonskim nadstropjem in zastekljenim pasom proti jezeru, nizka dvokapnica, stolp z izhodom vrvi in rdečo kabino, ki čaka v njem), tri gorske koče ob jezeru po obrisih delov iz OSM (pritličje iz skrilavca, ometana nadstropja, leseni balkoni proti jezeru, strme pločevinaste strehe), ledeni hotel le pozimi (poleti je njegov prostor prazen), okrogel razgledni kiosk s kamnitim parapetom, betonski nadstrešek pred portalom predora, lesena brv čez iztok jezera, balvani ob obali, stavba gorske reševalne službe z garažo, vremenska postaja (bela hiša, ograjen merilni prostor z vremensko hišico, dežemerom in 10-m drogom), dva oddajniška stolpa s krožniki, kovinski križ, rdeče-bela zapornica, mize za piknik in 17 snežnih ograj na pobočju nad 3. serpentino (stebri z deskami).
- **Mostovi po OSM** (15. 12. 2026): devet mostov ceste čez potoke krnice, kot jih ima OpenStreetMap (DN7C, `bridge=yes`, `layer=1`; poti 284417549–284417562, 336075752, 672807763, 672807765, 672807768, 672807770 in 284417556), so v `def.bridges` (od–do v metrih za startom). Pri šestih je pod mostom struga, ki sledi potoku iz OSM (`def.streams`), ne več ravna grapa pravokotno na cesto. Vsak most ima betonski krov z robnima nosilcema in spodnjo ploščo, opornike na obeh koncih in pri daljših vmesne stebre, ograji ob obeh straneh in tlakovan rob do krova, brez podpornega zidu čez grapo. Potok teče pod mostom naprej. Približki: razmik stebrov ~22 m (OSM ga nima), dno struge široko 4 m, globina 3–6,5 m po dolžini mostu (kot doslej grapa), brežine strme do 1 : 0,35–1,2.
- **Skalovje krnice po OSM** (15. 12. 2026): melišča (`natural=scree`, večina iz uvoza CORINE v OSM), gola skala (`bare_rock`), stene (`cliff`) in grebeni (`arete`) iz OpenStreetMap (`tools/balea/skale.py` → `SCREE`/`CLIFFS` v `js/world-balea.js`). Pokritost tal v meliščih in ob stenah je po naklonu (DEM) gola skala ali grušč, zato so pobočja krnice tam siva namesto zelena; tudi daljni pogled stene in melišča obarva v sivi skrilavec. Skupne vodoravne plošče (`cragFar: -1`), ki so na strmini lebdele, so zamenjali lastni nizki izdanki skrilavca, položeni po plastnici: ob cesti na strmini, po ploščah terena na skali in melišču ter v vrstah ob stenah iz OSM. Približki: meje naklonov (0,35 / 0,4 / 0,75), višina izdankov do polovice dolžine. Risanje v obstoječih svežnjih (brez novih klicev): povprečje 171 klicev (največ 183), 411 tisoč oglišč (največ 486 tisoč); prej 173/187, 417/496 tisoč.
- **Propusti po OSM** (15. 12. 2026): kjer potok iz OpenStreetMap (`waterway=stream`) prečka cesto brez mostu (pri 5. serpentini pot 284417797), gre pod njo po propustu: na obeh straneh betonsko čelo čez potok (~2,8 m, do višine ceste ali ~0,9 m nad bregom) s temnim okroglim ustjem cevi (~1 m; velikosti OSM ne navaja, približek). Od 23. 12. 2026 je čelo visoko 0,5–1,2 m, manj kot 12 m od mostu ga ni (tam po OSM potok teče pod mostom, `bridge=yes`), potok pa pod mostom teče naprej brez prekinitve. Trak vode se konča pred brežino za ograjo (prej se je končal na ograji z belim trikotnikom). V obstoječih svežnjih: 171 klicev (največ 183), 411 tisoč oglišč (največ 485 tisoč), enako kot prej.
- **Poti po OSM** (15. 12. 2026): pohodne poti, stopnice in kolovozi iz OpenStreetMap (`highway=path`, `footway`, `steps`, `track`, do ~480 m od ceste, brez delov v predoru in na mostovih; `tools/balea/poti.py`, Douglas-Peucker 1,5 m) so v Bâleini gradnji trak na tleh (ena mreža): steza ~0,9 m sivo-rjave zemlje, slabo vidna (`trail_visibility`, `informal`) ~0,6 m in bolj travnata, kolovoz ~2,8 m s kolesnicama in travnato sredino, tlakovana pešpot ob jezeru ~1,6 m siva. Širin OSM ne navaja (približek). Trak se ustavi pred cesto z bankino, v jezeru, pri stavbah in dlje od ~380 m (daljni teren). Pred: 171 klicev (največ 183), 411 tisoč oglišč (največ 485 tisoč); po: 174 klicev (največ 185), 442 tisoč oglišč (največ 517 tisoč).
- **Konci poti** (16. 12. 2026, prošnja uporabnika: poti naj vodijo do ceste ali kam drugam in se ne končajo kar naenkrat): od 120 koncev jih je bilo 66 spojev z drugo potjo, 19 slepih v OSM, 11 pri neizrisanih dovozih, 10 pred cesto (prestrog odrez ob bankini), 8 na meji 480 m. Zdaj: (1) dovozi iz OSM (`highway=service`, brez `parking_aisle`): asfaltni dovozi ob jezeru ~3,2 m na asfaltni teksturi (rob ob mostu, koče, zasebni dovoz do stranske ceste), makadamski dovozi do koč ~2,6 m; (2) poti segajo do roba asfalta ceste in stranske ceste; (3) ustavijo jih samo pravi tlorisi stavb, ograja vremenske postaje in kiosk (ne krogi za rastline), zato dovoz ob hiši na severni obali seže do brvi; (4) konec, ki ne sreča ničesar (slepa pot v OSM, rob daljnega terena), se v 12 m zoži na petino (pot izgine v travi); (5) skale ne ležijo na poteh in dovozih; (6) dovozi imajo srednje oglišče in so dvignjeni nad poti (teren ne pokuka skozi, pot gre pod dovozom). Pred: 174 klicev, 442 tisoč oglišč; po: 174 klicev (največ 186), 444 tisoč oglišč (največ 520 tisoč).
- **Stranske ceste** (21. 12. 2026): kolovoza iz OpenStreetMap, ki se dotakneta ceste (`highway=track`, 266 m in 2.234 m za startom), imata pravi priključek (`def.stranske`: makadam 3,6 m, vrzel v ograji, stebrički), za njim pa tečeta naprej po terenu kot kolovoz. Parkirišči ob jezeru (`amenity=parking`) sta po obrisih iz OSM makadamski ploščadi, dovozi med njima asfaltni pasovi s svetlo bankino; pet počivališč ob cesti (`highway=rest_area`, točke) je makadamski žep z mehkima koncema. Na poteh, dovozih in parkiriščih ni več skal in rastlin. Barva zemlje in grušča je sivo-rjava (kristalinski skrilavec), prej oranžno rjava. Približki: OSM širin kolovozov, površine drugega parkirišča (prvo ima `surface=gravel`) ter dolžine in globine počivališč ne navaja; parkirišča brez obrisa niso narisana. Obremenitev telefona: 166 klicev (največ 177), 454 tisoč oglišč (največ 528 tisoč). Model proge za fiziko je nespremenjen (test).
- **Tla in stavbe** (21. 12. 2026): bankina v ostrih ovinkih nima več temnih prog; zaplate zemlje in grušča ob cesti od 26. 12. riše lastna talna tekstura (spodaj, »Videz po resničnem kraju«). Vseh 27 stavb iz OpenStreetMap do 450 m od ceste se v igri ujema po obrisu in legi, zato so ostale nespremenjene, prav tako portal predora, melišča in raba tal. Obremenitev telefona: 174 klicev (največ 185), 468 tisoč oglišč (največ 543 tisoč).
- **Rastje po višini**: v nižjem delu doline pritlikave smreke, više samo ruševje (nad ~2.000 m nižje in širše), med njim brin in v zaplatah sleč (rdečkast). Oblike grmov so od 26. 12. lastne (spodaj, »Videz po resničnem kraju«).
- **Zanimivosti**: 21 imen pod uro: poleg serpentin, doline in jezera še vrhovi in sedla na grebenu (Netedu, Văiuga, Șaua Caprei, Fereastra Bâlei, Paltinu; višine iz OpenStreetMap), krnica Căldarea Văiugii, potok Bâlea pod mostom (Pârâul Bâlea), Piscul Bâlii in razgledišče Panoramă Transfăgărășan, vsako s stavki komentatorja. Pred svežim startom prelet proge z napisi (START, Serpentina 1, Râul Bâlea, Serpentina 6, Valea Bâlii, Căldarea Văiugii, Pârâul Bâlea, Serpentina 9, Panoramă Transfăgărășan, CILJ; `fly`, kot na Pikes Peaku).
- **Približki**: drevesa, ruševje, rastline, skale, snežišča, ovce in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Koče in stojnice ob jezeru so generične (kamnito pritličje, lesen zgornji del, strma pločevinasta streha; lesene s ponjavo).
- **Pravno**: cesta je znana iz televizije; v igri in opisih ni nobene omembe oddaje ali njenih voditeljev. Samo zemljepisna imena (Bâlea, Transfăgărășan, Făgăraș, Valea Bâlii, Lacul Bâlea).

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py balea --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

## Podaljšek 24. 12. 2026

Odločitev uporabnika 24. 12. (možnost A, stran Odločitve): start je 1.431 m nižje po isti cesti, proga je dolga 4,96 km. **Metri in številke serpentin v starejših točkah zgoraj in spodaj so šteti od prejšnjega starta: prištej 1.431 m, serpentinam pa 3** (prejšnja 3. serpentina je zdaj 6.). `recId` je `balea4`, zato se rekordi in duhovi začnejo znova; starih časov ni mogoče primerjati z novimi.

- **Os in višine**: podaljšek je iz istih virov z istim orodjem (`tools/proga/proga.py`, `tools/balea/podaljsek.py`): os DN7C iz OpenStreetMap prek Overture Maps (izdaja 2026-11-18.0; prejšnje izdaje na strežniku ni več), višine iz Copernicus DEM GLO-30. Nova os se od stare na skupnem delu razlikuje povprečno 0,05 m. Točke, višine in teren stare dirkalne proge so do števke enaki; drugačnih je samo prvih 240 m nekdanjega zaleta pred startom, ki jih nihče ni vozil. Na stiku je zamik 0,01 m. Podatkov ne delaj znova z `--zapisi`: prepisal bi tudi ohranjeni del.
- **Ob novem delu** (vse iz OSM): most čez Bâleo (560–608 m), pet manjših mostov in viaduktov (632–647, 790–812, 850–887, 1.034–1.045, 1.196–1.206 m), propust pri 535 m, kolovoz pri 1.698 m, steber žičnice pri 835 m, sedlo Netedu. Sten, melišč in ograj OSM ob njem nima, zato jih ni. Smrek ni: raba tal v pasu 130 m nima gozda.
- **Medalje in tekmeci**: relijski avto na avtopilotu 156,99 s suho, 189,58 s v dežju, 183,64 s pozimi, 227,52 s v sneženju; medalje po istih razmerjih kot prej. V 13 poskusnih dirkah so vsi tekmeci prišli v cilj brez reševanja: suho 163–180 s, dež 197–217 s, sneženje 235–260 s. Čas preizkusa trka v testih (`CRASH_AT`) je 10,5 s.
- **Ograje**: vse ostanejo. Orodje `tools/trki/barkind.mjs` je kot mesto, kjer bi hrib zadoščal, pokazalo samo 332–360 m levo; v poskusu se avto na bregu ustavi šele na črti ograje, sunek pa je bil do 20,5 g, torej neviden zid. Dvomljiva mesta (hrib tik za ograjo) je treba pogledati pri delu na trkih: levo 730–766, 1.048–1.078 (zid), 1.410–1.446, 2.616–2.756, 4.329–4.363, 4.695–4.723 m; desno 420–450, 1.128–1.168, 1.700–1.732, 1.946–2.006, 2.120–2.212, 2.528–2.562, 3.671–3.699, 3.747–3.819, 3.893–3.939 m. Vrstica v `js/data/ograje.js` je narejena na novo z `node tools/trki/barkind.mjs --zapisi` (24. 12.).
- **Gledalci** (24. 12.): 138, prej na novem delu in ob stari progi skupaj 334 (pred podaljškom 106). Zredči jih `CR_KEEPT.balea` = 0,065 v `js/world.js`; `fansK` ne vpliva na start, cilj in kontrolne točke, zato sam ne pride pod ~260. Skupine: start (105), serpentina pri 2.600 m (10), kontrolna točka pri 4.000 m (5), cilj (16), dva pri 1.400 m.
- **Potok desno pri ~535 m** se konča v betonskem čelu propusta (potok po OSM tam prečka cesto brez mostu), na levi teče naprej.
- **Vrzel v potoku levo pri ~535 m** – popravljena: vzrok je bil teren, ne voda. Trak je imel točke na 3 m in samo na robovih, zato je izbočeno pobočje med njimi segalo do 0,3 m nad vodo. Ob podaljšku ima zdaj trak točke na ~0,75 m in še srednjo, vse na tleh (`brook()` v `js/world-balea.js`); črta, širina in barva so iste, teren tudi. V obstoječem delu potok ostane, kot je (odločitev 23. 12.); nad vodo gledajo samo še kamni.
- **Obremenitev** (telefon, nizka kakovost, 6 mest): 151–221 klicev, 339–662 tisoč oglišč.
- **Meni**: karta, otok, široka karta, prelet, model, posnetek vogala in potek so narejeni znova za 4,96 km.
- **Ni preverjeno**: primerjava s fotografijami istih mest (fotografije z licenco niso bile pregledane); videz je primerjan samo s starim delom proge in s podatki.

## Videz po resničnem kraju (26. 12. 2026)

Naročilo uporabnika 25. 12.: veliko boljša grafika in realizem. Veja `proge/balea-videz-2512`, slike na veji `slike/balea-videz-2512`, popis z viri in meritvami na #2308. Potek, širina ceste, fizika, ograje, zidovi in kamera so enaki. Vse je v `js/world-balea.js`.

- **Tla**: lastna talna tekstura (`tlaMap`, `tlaFrag`: ruša, drobir skrilavca, ploskev skale) na terenu, bankini, brežinah in skalah, z reliefom proti soncu. Ruša sega skoraj do asfalta, ob njem je ozek pas peska, na široki bankini so neenakomerne zaplate grušča. Pozimi (`seasonKey`) je na ravnem sneg, strme brežine ostanejo gole.
- **Travnik ob cesti** (`meadow`): tla ob cesti, ki so bila po rabi tal in satelitski barvi siva (celice po 10 m, razreda »pozidano« in do 24 m od ceste »golo«), so travnata, razen v meliščih iz OSM. Domneva: siva je tam asfalt same ceste.
- **Skale**: nizki izdanki skrilavca po plasteh (`outcrops`, `crag`, `slab`) in odlomljeni bloki namesto vodoravnih plošč in okroglih kamnov. Skupni bloki ob vznožju vkopov (odločitev 25. 12., »d15-skale« A, #2319) stojijo, kjer so stali, in so enako veliki, le z lomom in barvo skrilavca (`blocksTo`, `broken`). Na štirih jasah ob cesti (`GLADES`) teh izdankov ni: tam se pasejo ovce, gamsi in medvedi, `js/world-zivali.js` pa mesto z več kot eno skalo pusti prazno.
- **Rastje**: šopi in blazine trave, ruševje, brin in sleč z lastnimi oblikami (`plants`); lege ostajajo po rabi tal, višini in naklonu.
- **Potok** (`brookMat`): kamnita struga, temna bistra voda, pena na brzicah, bloki v strugi. Potek, širina in mesta, kjer ga teren prereže, so enaki (odločitev 23. 12.).
- **Mostovi**: betonski krov s ploščami po 5 m in fugami, oporniki v plasteh, tanjši stebri. **Zidci stavb** iz lomljenega skrilavca.
- **Poti in kolovozi**: neraven rob, zaobljeni vogali, kolovoza iz OSM (1.697 in 3.665 m) z dvema kolesnicama. **Vrvi žičnice** so pol tanjše.
- **Znane razlike, ki ostanejo**: cesta je v igri široka 11 m (prava ~7 m, OSM širine ne navaja); daljnovod (OSM, pot 460422143; trije stebri do 60 m od ceste: 834, 2.144 in 4.585 m) ni narisan, ker vir ne pove, kakšni so stebri; tabla na startu kaže 40 km/h, OSM ima `maxspeed=50`; OSM ima `smoothness=intermediate` na 33 od 36 odsekov, asfalt v igri (skupni) je gladek.
- **Obremenitev** (telefon, `tests/browser/perf.test.mjs`): povprečno 153 klicev in 535 tisoč oglišč, največ 176 in 656 tisoč (prej 171/580 tisoč, 206/722 tisoč).
- **Domneve** (viri jih ne pokrijejo, fotografije z licenco niso bile dosegljive): oblika izdankov in blokov, rob grušča, videz krovov, opornikov in zidcev, barva struge, kolesnice, sneg na poteh.

### Hitrost na NIZKI (27. 12. 2026)

Pregled je oddani videz zavrnil iz enega razloga: tla so bila na NIZKI 2,5- do 3-krat počasnejša. Popravek velja samo za NIZKO; SREDNJA in VISOKA rišeta kot prej (slike pri 500 in 2900 m: razlika 0 %).

- **Tla:** slika se na piksel prebere 2-krat namesto 8- do 9-krat, brez anizotropije. Velike lise so iz dveh lomljenih črt, zimski del in beton se računata samo tam, kjer sta; velikih plasti, mokrih prog, travnatih polic na skali in reliefa proti soncu ni.
- **Potok:** 4 branja namesto 9, brez reliefa valov.
- **Spomin:** po odhodu s proge je ves svet Bâlee ostal v pomnilniku (~100 MB), ker ga je držala spremenljivka za zimo (`WI`). Zdaj se sprosti: Jezero po Bâlei 149 MB (prej 248, `main` 146).
- **Poskušeno in opuščeno:** redkejši skalni izdanki (−10 % njihovih oglišč, nič časa), cenejše filtriranje slike (nič časa).

- **Skupni pesek:** skupni material tal (`pkGroundMat` in bankine) je sliko peska prebral do 5-krat na piksel, naša slika tal pa je rezultat nato prekrila. Na NIZKI se to izpusti; slika je suho in v dežju do piksla enaka, pozimi neopazno drugačna (največ 34 od 255 na posameznem pikslu).

Mediana ms na sliko, NIZKA, stoječ avto, ista naprava, programsko risanje (šteje razmerje). Merjeno na **istih koordinatah**: start na veji je 1431 m nižje, zato je »500 m« na `main` na veji pri 1932 m. Prva tabela (oddaja 27. 12.) je primerjala različne kraje in ne velja. Vmesni popravek (`7bc4a20ad`) je bil na istih krajih še 10–15 % (neodvisni pregled: 17–27 %) počasnejši od `main`:

| mesto na `main` | suho `main` → zdaj | dež `main` → zdaj | klici / tisoč oglišč, suho, `main` → zdaj |
|---|---|---|---|
| 500 m | 64 → 56 (−13 %) | 64 → 55 (−13 %) | 141 / 462 → 126 / 487 |
| 1300 m | 86 → 80 (−7 %) | 80 → 73 (−9 %) | 180 / 648 → 156 / 651 |
| 2100 m | 68 → 63 (−8 %) | 67 → 60 (−10 %) | 146 / 479 → 116 / 455 |
| 2900 m | 63 → 59 (−6 %) | 60 → 55 (−8 %) | 125 / 406 → 105 / 384 |

### Krog 3: svetloba, sence, drobni detajli (28. 12. 2026)

Vse je v `js/world-balea.js`; trasa, višine, širine in fizika so iste, novih klicev risanja ni.

- **Senca reliefa** (`shade`): vsako oglišče tal ve, kolikšen del neba mu zakriva teren (`bgA`). Izračun ob gradnji sveta (~0,25 s) iz istega javnega višinskega modela kot tla: obzorje v osmih smereh do 64 m na mreži 4 m, brez lastnega naklona brežine (ta je že v normali). Vznožja vkopov in vdolbine so temnejše, robovi malo svetlejši; bankina na opornem zidu ne potemni od vznožja pod njo. Med vožnjo stane eno množenje, brez novega branja slike.
- **Svetloba:** sonce na tleh malo toplejše (pozimi ne, da sneg ni krem), svetloba neba malo hladnejša.
- **Skale:** spodnji rob izdankov in plošč je v stiku s travo temnejši (`FOOT`), brez novih oglišč.
- **Nepokošena trava** ob stebričkih ograje: šopi, visoki 0,5–0,9 m, napol suhi; na NIZKI redkejši. Višina in barva sta predpostavki, ne podatek iz vira.
- **Brez vira izpuščeno:** odtočni jarki, kilometrski kamni. Senc oblakov ni, ker cesta (skupni material) z njimi ne bi potemnela.

- **Hitrost na VISOKI:** krog 2 je bil tam 65–83 % počasnejši od `main` (prej ni bilo izmerjeno). Tla zdaj berejo sliko 4-krat namesto 9-krat, brez anizotropije in brez skupnega peska pod njo: velike plasti skale in relief trave si delijo eno branje (kar tam stoji), velike lise so iz prelomljenih črt brez branja, mokrih prog na skali ni več. Isto velja za SREDNJO.
- **Naravni rob ceste** (`js/world-sled.js`, z `main`): kjer ni ograje, bankina obdrži njegovo obliko, naklon in barve, pod sliko tal pa se njegov pesek ne bere. Na Bâlei zajame malo (1,1 % oglišč bankine, enako kot na `main`), ker je ob cesti večinoma zid ali nasip. **Vklopljen bo šele, ko bo vrstica `balea` v `js/data/ograje.js` ustvarjena za 2906 vzorcev** (`node tools/trki/barkind.mjs balea --zapisi`); do takrat je tam vnos stare, krajše proge (2193), ki ga jedro zavrne, in `tests/ograje.test.js` je rdeč.

Mediana ms na sliko, ista naprava, programsko risanje (šteje razmerje), 5 izmeničnih krogov `main` (091b87a) in veje na vsakem mestu, riše ena stran, iste koordinate, stoječ avto, kamera za avtom:

| mesto na `main` | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 500 m | 193 → 175 (−9 %) | 188 → 174 (−8 %) | 202 → 214 (+6 %) | 202 → 213 (+5 %) | 260 → 259 (−1 %) | 260 → 257 (−1 %) |
| 1300 m | 253 → 246 (−3 %) | 243 → 232 (−5 %) | 294 → 296 (+1 %) | 276 → 277 (+1 %) | 362 → 348 (−4 %) | 343 → 328 (−4 %) |
| 2100 m | 207 → 197 (−5 %) | 204 → 195 (−5 %) | 228 → 228 (0 %) | 224 → 224 (0 %) | 291 → 280 (−4 %) | 287 → 277 (−3 %) |
| 2900 m | 200 → 190 (−5 %) | 196 → 188 (−4 %) | 209 → 215 (+3 %) | 208 → 213 (+3 %) | 270 → 262 (−3 %) | 270 → 258 (−4 %) |

Klici / tisoč oglišč v suhem, `main` → veja: NIZKA 136/461 → 126/501, 180/609 → 146/635, 144/446 → 113/485, 130/427 → 104/382; SREDNJA 153/509 → 134/582, 206/789 → 172/789, 161/570 → 123/553, 133/406 → 104/365; VISOKA 181/780 → 166/699, 254/1246 → 211/934, 202/933 → 162/699, 174/718 → 121/477.

### Krog 4: značaj kraja (28. 12. 2026)

Vse je v `js/world-balea.js`; trasa, višine, širine in fizika so iste. Nov je en klic risanja.

- **Barva trave po satelitu** (`hueAt`): trava ima na vsakem mestu odtenek iz `def.col` (Sentinel-2, 26. 7. 2025; samo celice trave več kot 24 m od ceste, povprečje ~160 m). Meritev: razmerje zelene in rdeče je ob začetku proge (~1700 m) ~1,07, na 1800–1850 m ~1,14, pri koncu (~2030 m) ~1,09. Izmerjeni razpon je majhen, zato je v igri **2,4-krat povečan** (`HUE`), da se vidi iz kamere; smer je izmerjena, moč je izbrana.
- **Tanke meglice v dolini** pod serpentinami (`cloudlets`, 42 zaplat, ena mreža): samo nad pobočjem, ki pade pod cesto, vsaj 30 m od osi vsake ceste in vsaj 5 m pod sosednjo, zato nad cesto ne stojijo; z vrha lahko le tanko zastrejo oddaljen nižji ovinek. Premikajo se ~0,2 m/s, barva je barva meglice obzorja. Na NIZKI jih je manj. V dežju se zlijejo z dežno meglo in se skoraj ne vidijo. Lega in gostota sta predpostavki; ali ostanejo, odloči uporabnik.
- **Izpuščeno:** zaplate starega snega ob cesti (odločitev »Sneg 2«: na Bâlei jih posnetek nima; sneg ostane v visokih žlebovih na obzorju), sence oblakov (kot v krogu 3).

Hitrost, merjeno enako kot v krogu 3, proti `main` 35b6786:

| mesto na `main` | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 500 m | 207 → 193 (−7 %) | 196 → 183 (−6 %) | 223 → 240 (+8 %) | 211 → 222 (+5 %) | 289 → 288 (−1 %) | 297 → 292 (−2 %) |
| 1300 m | 257 → 254 (−1 %) | 251 → 244 (−2 %) | 320 → 331 (+2 %) | 285 → 292 (+2 %) | 388 → 371 (−5 %) | 391 → 371 (−4 %) |
| 1800 m | 208 → 196 (−5 %) | 209 → 207 (−3 %) | 229 → 242 (+5 %) | 223 → 238 (+7 %) | 307 → 292 (−5 %) | 326 → 312 (−4 %) |
| 2100 m | 208 → 214 (+2 %) | 206 → 210 (+2 %) | 238 → 246 (+4 %) | 236 → 245 (+5 %) | 307 → 298 (−3 %) | 328 → 320 (−3 %) |
| 2900 m | 200 → 195 (−3 %) | 200 → 196 (−2 %) | 226 → 235 (+7 %) | 227 → 234 (+7 %) | 285 → 273 (−4 %) | 293 → 288 (−4 %) |

Klici / tisoč oglišč v suhem, `main` → veja, po istih mestih: NIZKA 137/462 → 130/509, 180/609 → 150/657, 175/612 → 143/630, 148/448 → 119/497, 131/427 → 107/392; SREDNJA 153/509 → 135/592, 206/789 → 173/799, 199/760 → 150/705, 163/571 → 124/563, 133/406 → 103/374; VISOKA 181/780 → 170/717, 254/1246 → 215/948, 252/1225 → 203/932, 209/963 → 172/739, 174/718 → 126/493.

### Krog 5: materiali od blizu

Vse v `js/world-balea.js`; oblika sveta, cesta in barve palete so iste, nobenega novega oglišča in nobene nove slike.

- **Ruša na strmini** (`tlaFrag()`): slika ruše je bila na vsa pobočja položena od zgoraj, zato se je po strmem bregu raztegnila v črte. Zdaj
  na bregu, strmejšem od približno 40°, leži na njem samem. Naklon da trikotnik (ne zglajena normala, ki je ob robu grape bolj strma od tal).
  Slika se na slikovno piko bere na NIZKA in SREDNJA dvakrat, na VISOKA štirikrat. Na SREDNJA ruša nima več reliefa proti soncu in stena ne
  velikih plasti; velike zaplate, ruša na policah in relief stene ostanejo.
- **Stavbe** (`bldMat()`): koče, postaja, stojnice in njihovi podzidki so bili v eni barvi na ploskev. Zdaj so v svojem svežnju z enim
  materialom, ki snov prebere iz barve palete in naklona: pločevina s stoječimi zgibi in nekaj rje, lesene deske, omet z vremenskimi lisami,
  beton s sledmi opaža, zid iz skrilavca v neravnih vrstah, steklo z nebom. Podrobnost ugasne, ko bi bila drobnejša od slikovne pike
  (na NIZKA in SREDNJA prej, tam se slika bere enkrat). Snov si zapomni vsako oglišče ob gradnji, ker zima barve prebarva; pozimi je na strehah sneg. Snovi stavb so splošne (kot v krogu 1), ne po posamezni stavbi.
- **Vrstni red risanja**: stavbe in skale se narišejo pred tlemi, da se trava, ki jo zid zakrije, ne računa zaman.
- **Čas risanja** (7 mest, suho in dež, mediana izmeničnih zagonov, proti `main`): NIZKA od −6 do +6 %, SREDNJA od −5 do +6 %, VISOKA od −3 do +5 %.
  Najpočasneje je ob postaji pri 3468 m; tam je bil krog 4 na SREDNJA 21 % počasnejši.
- **Popravek hitrosti** (28. 12. 2026): pregled je na VISOKA pri 620–660 m od starta na `main` nameril +11 do +18 %. Senčilnik terena je najdražji
  in se je računal tudi pod cesto, bregovi, skalami in travo, ki ga potem zakrijejo. Zdaj se teren nariše zadnji od neprosojnih stvari
  (`ground()`, `renderOrder` 3); senčilniki, oblika in barve so isti. Pri 844 × 390 je VISOKA proti `main` (7 parov, suho in dež, polne in
  cenejše sence, Normalno in oboje skupaj) pri 600–660 m in 2600 m od −12 do +9 %, mediana cele proge na 100 m od −12 do −5 %.
- Meglice so nespremenjene; odločitev je uporabnikova. Stezice živine iz kroga 4 so odstranjene (odločitev uporabnika, 28. 12. 2026); trava ob ograji ostane.
- **Za krog 7**: temni trikotnik desno za ograjo pri 3532 m (na `main` 2100 m) ni luknja. Tam cesta na mostu prečka grapo, dno je 4,7 m pod
  njo (3540–3550 m) in v senci mostu. Svetlost v senci je 29 od 255 (na `main` 51), brez senčenja reliefa (`shade()`) bi bila 38. Popravek
  spremeni videz na vseh treh ravneh, zato ni v krogu 5.

## Krog 7: deset najšibkejših mest (K1190, 29. 12. 2026)

Slike pred delom: 114, na NIZKA in VISOKA, suho, dež in zima. Metri so od starta na veji. Trasa, višine, vožnja in golden so nespremenjeni; vse je v `js/world-balea.js`.

1. **Temna grapa pri 3532 m**: dno ob mostu ni več skoraj črno. Dobi siv grušč in več svetlobe neba; velja samo 13 m okoli te grape.
2. **Kvadratne sence grmov na NIZKA** (450, 1200, 1500, 1800, 1950, 2550, 3900 m): senco meče nizka neenakomerna blazina namesto osmerca.
3. **Skoraj črni grmi na NIZKA**: osmerec je senčil tudi grm sam; z blazino ga ne več.
4. **Pastelni grmi pozimi** (300, 900, 2550, 3900 m): ostanejo temno zeleni, sneg je na navzgor obrnjenih ploskvah. Pritlikavi bor in brinje sta zimzelena.
5. **Oblačne betonske plošče ob cesti** (600, 1200, 1650, 2100, 3150, 3532, 4350 m): mirnejše lise, stiki ostanejo.
6. **Izrezan rob makadamskih izogibališč** (2850, 4650 m): rob je razjeden, s kamni in travo.
7. **Rožnat rob asfalta in rumenkaste pike šopov pozimi** (cela proga): rob je siv sneg, šopi so zasneženi.
8. **Rumena brežina pozimi pri 2550 m**: sneg jo prekrije, vidna slama je manj nasičena.
9. **Ploske poti pozimi** (3150, 4350 m): svetlejše, z reliefom.
10. **Prazna stena stavbe pri 4900 m**: ostane, kot je bila. OSM nima podatka o oknih teh stavb in odprte fotografije sten nimamo, zato oken ne dodamo (K1227).

Novih zunanjih podatkov ni; lega in tlorisi so iz OSM kot prej. Oglate temne lise pri 600, 900, 1500 in 3900 m so lastna senca pobočij in ostanejo. Meglice in trava so nespremenjene, stezic ni.

**Hitrost** (844 × 390, polne sence, 15 izmeničnih parov na mesto, riše samo ena stran, proti osnovi): suho pri 630, 2060, 2600, 3468, 3630 in
4032 m VISOKA od −1,0 do +0,9 %, NIZKA od −1,5 do +2,2 %; zima pri 630, 2550 in 3630 m VISOKA od −1,2 do +0,9 %, NIZKA od +0,8 do +1,5 %; dež pri 630 in 3532 m VISOKA +0,6 in +0,9 %.
Največ 194 klicev risanja in 809 tisoč oglišč. NIZKA s cenejšimi sencami: cesta je izrisana, 0 napak WebGL.

## Realizem G: rastje po meritvah

Paket G (`docs/realizem.md`, »G«; `docs/realizem/paket-g.md`) samo na Bâlei (Matejeva odločitev 15. 11. 2026 ob 15.45, točka 2b, in ob 19.00). Trava, ruševje in listje dobijo odtenek izmerjene pokrovnosti; nobena rastlina ni dodana ali premaknjena.

**Meritev** (ESA WorldCover 2021 in mozaik Sentinel-2 2021, pas 8–60 m od roba ceste, 12961 celic po 10 m; barve so mediane celic od 15 m naprej):

| razred | delež | barva |
|---|---|---|
| trava (planinski pašniki) | 88,9 % | `#4f5b4d` |
| drevesa (smreka, ruševje) | 4,7 % | `#353e37` |
| pozidano (koče, parkirišče) | 2,6 % | `#737169` |
| golo (skala, melišče) | 1,7 % | `#6f6f68` |
| mah in lišaji | 1,6 % | `#5e6158` |
| voda | 0,4 % | – |

**Okvir:** težišče vodnih celic WorldCover je pri x −87, z 900 m od starta, na jezeru Bâlea v igri, zato je okvir pravilen brez zamika.

**Podnebje:** `ET` (alpska tundra nad gozdno mejo, cesta je večinoma nad 1500 m). To je ocena po višini, ne podatek iz karte Köppen-Geiger. Ker `ET` v `World.rastje.PODNEBJA` nima dreves, ima vnos svoje vrste: smreka, ruševje, brin.

**V igri** (`js/world-prelaz.js`, en ločen blok; graditelj prelazov uporablja okoli 20 prog, ta blok samo Bâlea):
- Tla: množilnik ×0,98/1,00/1,09 (moč 0,35, svetlost ostane). Velja samo za travo in preproge ruševja v barvi terena, ne za tla ob kočah, melišča, skalo ali sneg. Enak množilnik dobijo zelena oglišča šopov trave.
- Listje: ×1,12/0,97/1,14 na zelenih ogliščih smrek in ruševja (`World.rastje.listje`).
- Trava je malo manj rumena, modri kanal je v povprečju +3 do +5 (od 255). Cvetje, skale, kamni, daljni teren in cesta ostanejo enaki.

**Obremenitev** je prej in potem enaka: 156 klicev na sliko (največ 187) in 362 tisoč oglišč (največ 436 tisoč). Število mrež, oglišč in primerkov v referenci sveta je enako (1300 / 652011 / 31948); spremenil se je samo prstni odtis barv.

**Ostane:** stavbe iz #699 sprememba ne zadeva (samo barve, nobene nove postavitve). Vrstico Bâlea v »Zaslugah« (`README.md`, Realizem G) doda seja, ki ureja skupne datoteke.
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js balea`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,7 m od roba): izletna cona je.

## P18: še bolj realistična grafika (1. 1. 2027)

Veja `proge/balea-P18-0101` iz `zbirna/krog16`, slike prej in potem na veji `slike/balea-P18-0101` (`slike.md`). Spremenjena sta samo `js/world-balea.js` in `tests/balea.test.js`. Potek, širina, višine, vožnja, ograje, zidovi, stavbe, gledalci in predmeti ob progi so enaki.

**Viri:** OSM, Sentinel-2 in WorldCover kot prej; za videz prvič tudi fotografija ceste z licenco (Wikimedia Commons, `Pohled na severní stranu.JPG`, 7. 9. 2013, CC BY-SA 3.0). Služi samo kot zgled, v igri je ni. Drugih fotografij z licenco v tej seji ni bilo mogoče prenesti.

### 1. krog: največje razlike

1. **Trava**: živo zelena tla za ograjo in rumena ruša ob cesti sta imeli ostro mejo. Zdaj imata isto barvo, olivno do rumeno zeleno; suha in sveža mesta se prelivajo na 10 do 90 m. Posamezne bilke so svetle v soncu tudi, kadar jih kamera vidi s hrbta. Slamnatih zvezdastih šopov ni več.
2. **Rob asfalta**: namesto enakomernega rožnatega pasu siv pesek z drobnimi kamni, ki se pretrga, kjer trava sega do asfalta. Na fotografiji je pas bolj bled; v igri je malo temnejši, da ob črti ne sveti.
3. **Skale**: stopničasti bloki so zdaj nizki izdanki skrilavca po plasteh, nižji od polovice svoje dolžine, z rušo na nekaterih vrhovih. Plošče v travi so nagnjene, odlomljeni bloki nimajo več skoraj belih ploskev.
4. **Vkopi in stene**: namesto modrikastega proda plastnat skrilavec v rjavo sivi barvi s temnimi razpokami.
5. **Grmi**: ruševje ima listne ploskve z drobnimi iglicami namesto velikih ostrih listov, brinje in sleč prav tako. Barve so temno zelene (ruševje) in olivne (sleč).

**Spoznanja o barvah:**
- Skupna osvetlitev (`js/render-svetloba.js`, `FLOOR` 0,205) posvetli vsako temno barvo, zato temne razpoke in senca med iglicami niso v barvi, ampak v svetlobi (`outgoingLight`). Na NIZKI tega dviga ni.
- Zelene lise v pesku ob cesti so nastale, ker je prodnat drobec podedoval barvo travne plošče pod seboj; zdaj ima svojo barvo.
- Skupni prehod ob robu ceste (`js/world-prehod.js`) računa prah in travo iz barve oglišč. Tla Bâlee odtenek še popravijo, zato si oba odtenka vzame iz `world-balea.js` (`bgPrah`, `bgBarva`).

**Obremenitev** (`node tools/obremenitev.mjs balea`, NIZKA, šest mest): klicev risanja je povsod enako, oglišč 2 do 5 % manj (največ 592 tisoč, prej 605 tisoč).

**Golden:** v `tests/golden/proge/balea.json` se spremenijo skupine mrež `-`, `rob`, `ao` in `vrsta-smreka`; `visina-oblaki` je drugačna že na `zbirna/krog16`.

### 2. krog: podrobnosti

1. **Travnik**: ruša je iz posameznih bilk v šopih namesto iz zrnate podlage. Ploskev ob cesti in pobočje za njo se zlijeta, črte med njima ni več. Strma brezina med dvema cestama na serpentinah je travnata.
2. **Skala**: stena v useku je plastovit skrilavec s policami in razpokami, brez travnatih jezikov in pasov; pozimi je siva, ne rjava. Proste plošče imajo ravne ploskve. Deli skal pod zemljo so odrezani, ker so na travnik metali senco.
3. **Kamni na pašnikih**: od zbirke 13 (`27f809cb8`) se večina ni risala, ker je skupna meja za izločanje prepisala meje posameznih celic (VISOKA 342 od 343 celic, NIZKA vseh 265). Zdaj se rišejo, ležijo po naklonu in imajo sliko skrilavca. Ista zbirka je na napačnih mestih izbrisala 1636 šopov trave (NIZKA 598); spet so tu.
4. **Odstavišča in poti**: prodna odstavišča in parkirišča imajo kolesnici, pešpoti in kolovozi so iz steptane zemlje.
5. **Pogled v dolino**: v suhem vremenu meglica ne zapre več slike pri 230 m: SREDNJA vidi dvakrat, VISOKA dvainpolkrat dlje, dno doline pa se izgubi v zraku. Opazi se na sedmih mestih, kjer pobočje za ograjo pade (1060, 2340, 2850, 3250, 3940, 4450, 4700 m); drugod kamera gleda v pobočje. NIZKA in dež sta enaka kot prej. Da se ponavljajoča slika ruše v daljavi ne pokaže kot mreža, se njene velike lise med 70 in 170 m umirijo: na VISOKI ostane zrno, na SREDNJI je daljna trava bolj enotna (brez dodatnega branja slike).
6. **Sence**: teren v igri ne meče sence, zato je skala ali ograja z zgornje ceste senčila travnik pod seboj skozi hrib. Na tleh teh senc ni več (`hillSun`); na asfaltu, poteh, rastlinah in skalah so še (skupna koda).
7. **Zima**: ob cesti ni več rjavih lis v snegu (ostanek skupnega prehoda `js/world-prehod.js`), ob asfaltu leži svetel splužen pas.
8. **Jesen**: skupni letni čas (`seasonCol` v `js/render.js`) zeleno na tleh, strmejših od ~37°, barva kot listje, tu pa so to travnata pobočja: rdečih in rjastih je bilo okoli 42.000 oglišč (65 % strmih brežin, 72 % strmega terena). Zdaj so slamnata in olivna po isti enačbi kot travnik (`autumnTurf`), enako na vseh kakovostih. Prvi jesenski sneg nad ~2.060 m, krošnje in hiše ostanejo, kot so bili.

**Obremenitev 2. kroga:**
- NIZKA (`node tools/obremenitev.mjs balea`, šest mest): največ 189 klicev risanja in 599 tisoč oglišč (prej 185 in 605 tisoč; meja 192 in 705 tisoč). Klicev je 3 do 10 več, ker se zdaj rišejo kamni na pašnikih.
- Daljši pogled, merjeno na sedmih razglediščih, kjer je najdražji: VISOKA povprečno 239 klicev in 893 tisoč oglišč (največ 295 in 1087 tisoč), SREDNJA 248 in 924 tisoč (največ 300 in 1110 tisoč). Prej je bilo največ 249 in 1028 tisoč na VISOKI ter 264 in 1045 tisoč na SREDNJI. Da klici ostanejo do 300, se šopi trave in cvetje rišejo do 190 m, kamni, črte, ograje in sledi na cesti do 260 m, ruševje do 420 m.

**Golden:** poleg skupin iz 1. kroga (`-`, `rob`, `ao`, `vrsta-smreka`) se spremenijo še `paths`, `tyremarks` in `roadwear`; zadnji dve najbrž samo zato, ker so daleč od kamere izklopljene. Kamni in šopi, ki se spet rišejo, so v skupini `-`. `visina-oblaki` je bila drugačna že prej.

**Ostane (skupna koda):** teren ne meče sence, zato manjka senca celega hriba; na NIZKI ima asfalt ob beli črti oranžno rjave pike; bele robne črte se ponekod pretrgajo v dolge črtice; jesensko barvanje strmih travnatih pobočij v rdeče je skupno pravilo, popravljeno samo za to progo (drugih nisem meril).
