# Odločitve uporabnika: citati, datumi in podrobnosti pravil

Kratka pravila so v `CLAUDE.md`. Tu so citati odločitev uporabnika, datumi in ure (po ljubljanskem času), številke komentarjev in pull requestov, zgodovina pravil in podrobnosti, ki niso šle v kratka pravila. Razdelki so kot v `CLAUDE.md`. Podrobnosti tu veljajo enako kot pravila; novejša odločitev velja pred starejšo. »Tabla« je issue #2098 »Tabla med računi 2« (do 22. 12. 2026 #382); »prek Mateja« pomeni v pogovoru uporabnika z Matejem (svetovalec uporabnika v pogovoru računa jure.kopac26).

`CLAUDE.md` je bil 12. 11. 2026 ob ~11.45 skrajšan še na pol (14,2 KB → ~6 KB; odločitev uporabnika 12. 11. 2026 ob ~11.45 (»Vse (priporočeno)«, prek Mateja, tabla #382, komentar 6821467471), točka 2: »v njem samo bistvo, podrobnosti v docs/, pravila ostanejo ista«); celotno prejšnje besedilo je v `docs/pravila-podrobno.md`, tam so tudi razdelki, ki jih krajša različica samo povzame. Prej je bil `CLAUDE.md` 11. 11. 2026 skrajšan z ~52 KB na ~18 KB (odločitev uporabnika 11. 11. 2026 ob ~00.40, izbira »Vse štiri ukrepe«, prek Mateja, tabla, komentar 6782294421, točka b2: »Pravila ostanejo ista, zgodovina in citati gredo v `docs/`«). Spremenila so se samo pravila iz istega komentarja (napor, predaja pri ~150 tisoč z oknom 200 tisoč, tabla 4× na dan, pravila enkrat na dan v en PR); vse drugo je tu ali v `CLAUDE.md` z enakim pomenom.

`CLAUDE.md` je bil 12. 11. 2026 znova skrajšan z 18,9 KB na ~14,2 KB (najmanj 25 %; odločitev uporabnika 12. 11. 2026 ob ~1.13, dobesedno »uporabi vse 4«, prek Mateja, tabla, komentar 6810475805, ukrep 4). Pravila ostanejo ista: ostal je en stavek na pravilo, v `docs/` so šli citati, razlage, primeri in podrobnosti (stanje prog: `docs/proge-po-drzavah.md`; ure branja table: `docs/varcevanje.md`, »Tabla«).

## Ime proge: »Kraj, Država«
- **Nova proga:** prevodi v `js/lang.js` in test proge po vzoru obstoječih (do 12. 11. 2026 v `CLAUDE.md`, Postopek; postopek: `README.md`, »Nova proga«).
- Primeri: `Vršič, Slovenija`, `Bathurst, Avstralija`, `Štajerska, Avstrija`. Pravilo velja za vsako progo, ki jo dodamo v igro ali izboljšamo (tudi `README.md`, »Nova proga«).

## Testne proge
- **Zamrznitev testnih prog:** odločitev uporabnika 3. 11. 2026. Velja za vse seje vseh računov.
- **Izbris:** pred izidom 1. 2. 2027, načrtovano ob zamrznitvi funkcij 1. 1. 2027 (O-8-1; prej 23. 12. 2026; odločitev uporabnika 9. 11. 2026 ob 11.36, tabla, komentar 6737933880; zamrznitev prestavljena s 15. 12. na 23. 12. z odločitvijo 9. 11. 2026 ob ~18.30). Sklop 8 orodja za napake (orodje skrito v izdaji) ni več vezan na izbris: o času sklopa 8 odloči uporabnik posebej.
- **Testne proge** (v meniju na koncu pod »Za izbris · samo za testiranje«; seznam v `tests/golden/testne-proge.json`): Jezero Ring, Riviera, Gorski reli, Monte Carlo, Bakreni gozd, Toskana, Gromski rt, Mount Baldy, Beartooth, Big Sur, Monterey, Palomar Mountain, Uncompahgre, Rio de Janeiro, Vršič, Longford, Mount Hotham, Newcastle, Townsville, Santa Monica Mountains, Detroit, Moki Dugway, Riverside, Mauna Kea, Mount Buller, Toronto, Trois-Rivières, Sani Pass, Bang Saen, Ouninpohja in Great Alpine Road (Zürich je bil na seznamu od 7. 11. do 14. 12. 2026, glej spodaj); od 9. 11. 2026 še Suzuka in Irohazaka (»Ena proga na državo«, Japonska). Od 24. 11. 2026 še **Longyearbyen, Norveška** (prošnja uporabnika, tabla #382, komentar 7121179904: »zbrisi progo norveska, proga je prevec ravna prav tako ni na ledu ampak na asfaltu«; `--dovoli longyearbyen`, PR #1057); Norveška nima prave proge.
- **Resnične poti med testnimi** (misije na njih ostanejo, dokler jih uporabnik ne uredi):
  - Monte Carlo: zaradi pravno spornih imen ovinkov in stavb. **Od 28. 12. 2026 ni več testna** (odločitev uporabnika: »Monaco gre v igro«); v novi različici so samo zemljepisna imena.
  - Rio de Janeiro (resnično dirkališče): odločitev 5. 11. 2026 (ena proga na državo).
  - Mount Baldy, Beartooth, Big Sur, Monterey, Palomar Mountain in Uncompahgre: odločitev 5. 11. 2026 (proge iz ZDA razen Pikes Peaka med testne).
  - Vršič: odločitev 6. 11. 2026 (»Vršič, daj v test.«; iz Slovenije ostane Medvode); misija 01. Od 21. 12. 2026 ni več za izbris: ostane zamrznjena proga (O-21-2).
  - Longford, Mount Hotham, Newcastle in Townsville: odločitev 6. 11. 2026 (»Vse ostale daj v test«); misije 02, 19, 35 in 48.
  - Great Alpine Road: izbira uporabnika 9. 11. 2026 ob ~2.15 prek Mateja (iz Avstralije ostane Bathurst); misija 47.
  - Zürich (mestna proga): odločitev uporabnika 7. 11. 2026: »Proga je dobra ampak zgradbe in ceste niso take kot v zurichu. Prestavi progo v test«. **14. 12. 2026 odmrznjena** z novo traso po uporabnikovi risbi (`docs/proge/zurich.md`, PR #1989); vpis v `tests/golden/testne-proge.json` pride z goldnom (uporabnik 22. 12. 2026: »Vpis prek golden.yml«; vhoda `odmrzni` in `razlog`).
  - Santa Monica Mountains, Detroit, Moki Dugway, Riverside in Mauna Kea: uporabnik 4. 11. 2026: »to progo prestavi v kategorijo test«, »na tej progi ne urejaj ničesar več«.
  - Mount Buller (Avstralija) in Sani Pass (Južna Afrika), resnični gorski cesti, ter Toronto in Trois-Rivières (Kanada) in Bang Saen (Tajska), resnične ulične proge: odločitev 5. 11. 2026, Sani Pass ponovno 7. 11. 2026 (iz Kanade ostane samo Montréal, iz Južne Afrike Chapman's Peak, Tajska nima prave proge); misije 07 (Sani Pass), 17 (Trois-Rivières), 34 (Toronto) in 37 (Bang Saen). Mount Buller je šel v test s PR #379.
  - Ouninpohja: odločitev 8. 11. 2026 ob ~21.20, tabla, komentar 6726783939, dobesedno: »ouninpuhja je premalo zavita skoraj vse lahko spolnim gasom vozis ni zanimivo, naredi novo progo za finsko da bo na sneg«. Igra jo gradi kot druge testne proge; kraji ljudi ob progi in video ovinka v meniju so izbrisani, preizkusi obcestne opreme, ljudi in živali so prestavljeni na prave proge; misija 08.
  - Krajša različica resnične poti (npr. Pikes Peak) je prava proga, ne testna; Ouninpohja je testna samo po zgornji odločitvi.
- **Kaj je zamrznjeno:** tudi graditelji testnih prog v `js/world.js` in vnosi v skupnih datotekah, ki jih varovalo ne vidi (tudi Vršičevi deli v `js/world-vrsic.js`); skupni pomočniki gorskih cest v njej niso zamrznjeni, zato jih varovalo izpusti. Testne proge ne popravljaj, tudi ko test pade samo zaradi nje (in je sprememba pravilna za prave proge).
- **Varovalo** `tests/testne-proge.test.js` (GitHub in `npm run test:related`) pokriva `js/tracks/<id>.js`, `docs/proge/<id>.md`, slike, zemljevide, prelete in glasbo testnih prog.
- **Testi čez vse proge:** `trackIds` v `tests/lib/sim.js` in `tests/browser/lib.mjs` (golden, races, world, perf, memory, gfx, smoke). Za slike pred/po, meritve obremenitve in preverjanje: prava proga, ki ni na odločanju, z boksnimi stavbami in tribunami (Spa, Belgija; Suzuka, Japonska, je od 9. 11. 2026 testna).
- **Jezero:** privzeta proga igre, avtošola (Idealna linija in Drift), kratka proga v testih funkcij. **Toskana:** podlaga nove mape (NEW VERSION · TEST 1). Pokala »Domači pokal« in »Kratke proge« sta samo iz testnih prog.
- **Proge na odločanju zamrznjene:** odločitev uporabnika 8. 11. 2026 ob 20.25: »Proge, ki so na odločanju, ne posodabljaj, enako kot proge, ki so v testu.«
- **Urejaj samo prave proge:** odločitev uporabnika 8. 11. 2026 ob ~23.05, prek Mateja, tabla, komentar 6727768260, dobesedno: »Vedno urejaj samo proge, ki niso v pending ali test. Proge v test/pending ne urejaj. Ko napišem 'uredi vse proge', to pomeni vse izbrane proge brez kategorij pending/test.« Izjema ostane izrecna prošnja za točno določeno progo.

## Proge, ki niso na `main` (12. 11. 2026 ob ~3.15)
- Uporabnik (prek Mateja, tabla #382, komentar 6812418930): »prog ne delaj dokler niso potrjene. prav tako ne urejaj nubene proge ki ni na mainu.« Velja za vse tri račune takoj: nobena seja ne začenja novih prog in ne ureja prog, ki niso na `main` (popravki, grafika, podatki, slike, spoji `main`), tudi ne v #569, #494 in drugih PR prog. Napol narejene se ustavijo, predaja v opis PR. Izjema: izrecna potrditev uporabnika za točno to progo. Prave proge na `main` se urejajo naprej. Preizkus v predogledu #569 ostane. Seje Združevanje ne spajajo `main` v PR prog.

## Ena proga na državo
- Na odločanju (stanje 12. 11. 2026): Medvode (ne šteje med 70), Crystal Palace in London, Marrakesh in Dadès; aktualni seznam v `docs/proge-po-drzavah.md`.
- **Pravilo:** odločitev uporabnika 3. 11. 2026. Država s progo v igri: dokler uporabnik ne izbere (vprašanja `ena-proga-<država>` na strani Odločitve), nove proge iz nje ne začni; druge proge iste skupine ali koraka naredi.
- **Država na odločanju:** odločitev uporabnika 8. 11. 2026 ob 22.03, prek Mateja, tabla, komentar 6727185416. **Iz države na odločanju novih prog ne delamo** (8. 11. 2026 ob ~22.00, isti komentar): `pending` že pokriva državo; nova proga, ki je bila ob odločitvi že v delu (London, Dadès), dobi `pending: true`.
- **Potrditve 13. 11. 2026** (v pogovoru z Matejem; seznam v `docs/nove-proge-1-0.md`, »Potrditve 13. 11. 2026«): ob ~4.10 »Potrjujem 9 načrtovanih novih prog« (Barahona, Chachani, Elmenteita, Viñales odpadejo); ob ~4.30 »Naredi samo 1 okroglo progo in to je mehika in jo potrjujem« (Aguascalientes; Rafaela in Klettwitz odpadeta); ob ~4.30 Švica: ostane Furka, Zürich testna od 7. 11. (14. 12. 2026 odmrznjena); ob ~4.35 »Potrjujem finska koli in norveska« (Envalira 1. 12.); ob ~5.00 »Naredi Mujib, Jordanija … Irishtown, Jamajka … ok« (70 od 70, rezervi Chamarel in El Castaño). Proge naredita partyslo in croatiadata.
- **Ovalne proge:** odločitev uporabnika 13. 11. 2026 ob 0.07 in 0.18 v pogovoru z Matejem; podrobnosti v `docs/proge-po-drzavah.md`, »Nove proge za 1.0«. Oval zamenja progo države, ki jo že ima; prva je Aguascalientes, Mehika (namesto Espinaza del Diablo).
- **Proge na odločanju** (`pending: true`, prvič pri Avstraliji, odločitev 6. 11. 2026): meni jih pokaže za pravimi in pred testnimi, z oznako PENDING. Varovalo jih ne preverja, zato velja pravilo. Po izbiri izbrana spet postane prava proga (brez `pending`), ostale dobijo `test: true`.
- **Stanje po državah:**
  - **ZDA:** samo Pikes Peak (asfalt in makadam); druge proge so testne (odločitev 5. 11. 2026).
  - **Brazilija:** samo Rio do Rastro; Rio de Janeiro je testna, nova proga Ouro Preto odpade (odločitev 5. 11. 2026 zvečer: »Od prog iz Brazilije naj ostane samo Rio do Rastro.«).
  - **Slovenija:** Medvode; Vršič je testna (6. 11. 2026: »Vršič, daj v test.«). **Medvode je na odločanju** do uporabnikovih risb cest (odločitev 10. 11. 2026 ob ~23.00 prek Mateja, dobesedno: »Medvode prestavi v pending, dokler ne narisem jaz cest ki jih se moram«): zamrznjena, do vrnitve ne šteje med 70 pravih prog; oznako `pending: true` doda seja na `zbirna/proge` (#494), ker #494 Medvode že spreminja, ne posebej na `main`.
  - **Avstralija:** Bathurst (izbira uporabnika 9. 11. 2026 ob ~2.15 prek Mateja, vprašanje `avstralija-ena-proga`; izbiral je med Bathurstom in Great Alpine Road po odločitvi 6. 11. 2026: »Bathurst in great alpine road prestavi v test na izbiro, kjer se se odlocam med eno izmed teh dveh. Vse ostale daj v test«). Bathurst je spet prava proga (brez `pending`); Great Alpine Road je testna od 9. 11. 2026; Longford, Mount Hotham, Newcastle in Townsville od 6. 11. 2026; Mount Buller s PR #379.
  - **Anglija (na odločanju):** Crystal Palace (v igri) do izbire med njo in Londonom (odločitev 8. 11. 2026 ob ~18.58 prek Mateja); misija 51 in testi boksov ostanejo na njej. London, Anglija (mestna proga po središču velikega mesta, #492, del N3 #500) je na odločanju od 8. 11. 2026 ob 22.03 (ni več izjema od pravila, komentar 6727185416); `pending: true` mu doda seja partyslo na zbirni veji N3 (#500) ali takoj po združitvi (komentar 6727235199); ob spoju Crystal Palace ohrani `pending: true`. Ko je London v igri, uporabnik izbere eno; druga dobi `test: true`.
  - **Maroko (na odločanju):** Marrakesh (v igri) in Dadès (#508, kratka cesta, nova proga v N4) do izbire (odločitev 8. 11. 2026 ob 22.03, komentar 6727185416). Marrakesh je dobil `pending: true` s #519 (`js/tracks/marrakesh.js`), Dadès ga doda seja partyslo (zbirna veja N4, komentar 6727235199).
  - **Japonska:** samo Hakone (nova proga, na `main` z zbirno vejo Proge #494; `pending: true` se v #494 odstrani). 8. 11. 2026 ob ~21.20 je uporabnik Irohazako in Hakone dal na odločanje (»suzuka gre na main ostali dve progi v pending«, komentar 6726783939), 9. 11. je odločil drugače: **Suzuka** gre med testne zaradi pravnega tveganja (9. 11. 2026 ob ~22.45: »Hakone, Japonska prestavi v med izbrane za japonsko, suzuko prestavi v test zaradi pravnega tveganja«), **Irohazaka** prav tako (9. 11. 2026 ob ~22.47: »V test«; ena proga na državo). Oznako `test: true` in vpis v seznam testnih prog dobita z ločenim PR za zbirno vejo C (nova seja, 10. 11.; do njega ima Irohazaka `pending: true` s #519); od odločitve sta zamrznjeni kot testni (za slike, meritve in teste vzemi drugo pravo progo).
  - **Finska (ni na odločanju;** potrdil uporabnik 8. 11. 2026 ob 22.08, komentar 6727185416): Ouninpohja je testna. Nova proga je **Koli, Finska** (izbira uporabnika 8. 11. 2026 ob 22.04, vprašanje `finska-zimska-proga`): zgornji del asfaltne ceste Ylä-Kolintie navzgor na vrh Kolija, 2,0 km, 3 lasnice, +157 m, izletna cona (OSM: pregrada do 3 m od roba na 2 % dolžine), zima privzeta; podatki v `docs/proge-po-drzavah.md`, »Finska: Koli«. Izdelava gre med nove proge (vedno zadnje), v zimski sklop z Longyearbyenom in Envaliro (nova podlaga zbit sneg in led; `docs/proge-po-drzavah.md`, »Proge z ledom«). **Harju** ostane v igri, dokler Koli ni na `main`, potem dobi `test: true`.
  - **Kanada:** samo Montréal; Toronto in Trois-Rivières sta testni (5. 11. 2026).
  - **Južna Afrika:** Chapman's Peak; Sani Pass je testna (5. 11. 2026, ponovno 7. 11. 2026).
  - **Tajska:** brez prave proge; Bang Saen je testna (5. 11. 2026).
  - **Vietnam, Filipini, Papua Nova Gvineja (na odločanju):** Hải Vân (#676) in Mã Pí Lèng (#538), Batangas (#684) in Banaue (#538), Sogeri (#691) in Tapini (#539). Odločitev uporabnika 16. 11. 2026 ob ~4.08 prek Mateja, dobesedno: »naj se dokonca vseh 10 kratkih prog nato se bom odlocil katero progo bom izbral med tistimi ki imajo po 2 drzavi«. Vseh 10 kratkih prog iz #538 in #539 se dokonča; teh šest dobi `pending: true` (doda lastnik PR) in nobena ni prava do izbire (vprašanja `ena-proga-vietnam`, `ena-proga-filipini`, `ena-proga-papua-nova-gvineja`; uporabnik jih pred izbiro preizkusi v predogledu). Preleta za meni do izbire ne dobijo.
  - **Zakaj sta nastali po dve (16. 11. 2026):** seznam `docs/proge-po-drzavah.md` se dopolnjuje v veji vsakega PR; #538 in #539 sta ostala osnutka, zato so seje 13. 11. na `main` videle te države prazne. **Pred novo progo zato preveri tudi sezname prog v odprtih PR** (`js/tracks/` in `docs/proge-po-drzavah.md` v vejah PR), ne samo `main`.
  - **Mehika:** brez prave proge; Espinazo del Diablo (PR #562, zbirna veja N6, #569) je testna (odločitev uporabnika 13. 11. 2026 prek Mateja, dobesedno: »mehiko prestavi v test, čakamo novo progo iz Mehike«). Varovalo jo je sprejelo z `--dovoli espinazo`. Nova proga iz Mehike čaka na uporabnikovo izbiro; do nje se ne začne.
- **Sever v snegu:** odločitev uporabnika 8. 11. 2026 ob ~21.20, komentar 6726783939, dobesedno: »skandinavske države naj imajo proge v snegu«; izbrane vse štiri države (Norveška, Švedska, Danska, Finska). Zima privzeta pomeni: zasnežena pokrajina in snežni zameti ob cesti, na cestah zbit sneg, na dirkališčih zimski asfalt; poletje ostane izbira vremena. Velja za vsako progo teh držav. Longyearbyen je že zimska, Koli bo zimska od začetka; Silkeborg (#469) in Kågeröd (#478) v N1 (#485) dobita zimo v ločenem PR »Zima na severu«, ko je N1 na `main` (N1 gre na `main` brez sprememb; kateri račun PR naredi, predlaga ponedeljkov načrt; `docs/vrsta.md`, »Načrtovano«). Podrobnosti: `docs/proge-po-drzavah.md`, »Sever v snegu«.
- **Nove proge za 1.0:** odločitve uporabnika 7. 11. 2026 (tabla). Cilj je 70 pravih prog (odločitev 9. 11. 2026 ob ~18.30, prej 50; `docs/vrsta.md`, »Različica 1.0«). **Proge so v vrsti za `main` vedno zadnje** (odločitvi 7. 11. 2026 ob 16.39 in 16.48): PR, ki ni proga, se vpiše pred njih (razen novega dela na novi mapi in misijah, ki je še za njimi). Izdelava novih prog teče naprej (odločitev 7. 11. ob 14.40); na konec vrste gre samo njihov PR, in to vse pripravljene proge računa skupaj v enem PR (zbirna veja prog; odločitev 9. 11. 2026 ob ~18.30: »ali lahko daš več prog skupaj naenkrat v en PR«, prej v skupinah po 3–4): ko zbirna veja pride na vrsto, vzame vse proge računa, ki so takrat pripravljene; proga, ki pade na testih, gre iz nje v naslednjo. Prvih 11: 4 dirkališča, 3 gorske, 2 zelo kratki za tovornjake, 1 izvenserijska in 1 po izbiri seje. Prednost ima ovinkasta cesta z malo ravnimi odseki (tudi pri dirkališčih); merili zavitosti in zanimivega do 60 m sta v `docs/proge-pregled.md`. Seznam potrdi uporabnik (vprašanje na strani Odločitve partyslo); nobena nova proga, tudi proga na čakanju iz verig (npr. Medeu), se ne začne pred njegovim odgovorom. Prvih 11 je potrjenih 7. 11. 2026 ob ~21.20 (`docs/nove-proge-1-0.md`), 11 prog s čakanja, med njimi Medeu, 8. 11. 2026 ob 15.59 (isti načrt, »Del 2«); ostanek seznama 70 prog (vprašanje `nove-proge-1-0-50`) še čaka.
- **Vnaprejšnja potrditev 15. 11.:** odločitev uporabnika 15. 11. 2026 ob ~4.40 prek Mateja, dobesedno: »na jure.kopac26 vse dokler ne pridemo do 100% potrjujem ze sedaj vse proge za izdelavo, Start odprte ceste grafika, tako da cakanje na moj ok ni potrebno ampak ze takoj zacni z delom«. Na računu jure.kopac26 do porabe 100 % (tedenski reset) proge s seznamov (TOP 20, kratke proge z znamenitostjo, 5 prog kot Chapman's Peak) ne čakajo na izbiro ali »ok«; seja izbere sama po merilih in seznam zapiše na stran Odločitve kot obvestilo. Tema Start odprte ceste (grafika) gre na `main` brez »ok« na slikah (slike samo za zapis v PR). Ostala pravila (ena proga na državo, izletna cona, pravna varnost, OSM) veljajo. Isti dan ob ~4.45 še: »te proge danes dovoljujem da jih delamo v blenderju ce je to le mozno«, »najdi samo proge kjer jih lahko in dobro naredimo v blenderju glavne znamenitosti ali atrakcije ki so v resnici tam«, »dokler ne pridemo do 100% brez mojega cakanja samo zacni z delom«, »zaupam tvoji presoji«. Za 5 prog kot Chapman's Peak se izberejo samo kraji, kjer je glavna znamenitost resnična in jo je mogoče dobro narediti v Blenderju (`.glb` v `assets/landmarks/`, oblika iz tlorisa OSM in višin; brez kipov, napisov in umetnin; obremenitev v mejah). Pot z `.glb` naredi prva proga, druge jo uporabijo. Po uporabnikovem »zaupam tvoji presoji« (~4.50) je Matej izbral: (1) tudi kratke proge z znamenitostjo (Kuba, Ujarrás, zamenjavi za Učko in Krásno Hôrko) dobijo znamenitost iz Blenderja, ko je pot z `.glb` pripravljena (do takrat zamenljiva geometrija v js); (2) na jure.kopac26 do tedenskega reseta največ 10 sej s kodo hkrati (uporabnik ob ~4.55: »spremeni v do 8 sej hkrati«, ob ~5.05: »spremeni na najvec 10 sej hkrati«), nato spet 2; namesto 5 prog kot Chapman's Peak jih je **10** (uporabnik ob ~4.57: »namesto 5 novih prog naredi 10 novih prog, vse naj imajo uporabo blenderja«): 1.–7. gradi jure.kopac26, 8.–10. biketraveler; (3) države z vojno ali nevarnimi območji (npr. Sudan, Libija, Mali, Afganistan, Jemen, Somalija) se pri izbiri prog izpustijo, vzame se naslednja največja mirna država brez proge. Uporabnik je 15. 11. ob ~4.55 potrdil izbire, dobesedno: »1a, 2, 8 do reseta 3.a bodi pozoren da niso pravno sporne«. Ob ~5.00 dobesedno: »probaj da niso samo stare stavbe, analizeraj se kasne druge moznosti, 50% naj bo starih stavb«. Znamenitost iz Blenderja je zato pri polovici prog stara stavba ali ruševina (avtor umrl pred več kot 70 leti), pri drugi polovici druga vrsta: naravna oblika (skalni lok, stolp, slap, ognjenik, sipine, drevo velikan), star most ali viadukt, svetilnik, jez, terase, solne ali rudniške oblike; vedno brez kipov, napisov, umetnin, logotipov in zaščitenih modernih stavb (tudi v državah brez svobode panorame); ime proge in ovinkov samo zemljepisno.
- **Izletna cona:** odločitev uporabnika 5. 11. 2026. Brez izletne cone so npr. ulične proge, ozke mestne ulice in police v steni. Merilo, meritve in oznake »ne začni«: `docs/proge-po-drzavah.md`, »Izletna cona«.
- **Izletna cona, izjeme (O-2-1, Matej, 2. 12. 2026):** proge, ki so bile na `main` pred meritvijo #1193 (Envalira, Tapini, Mapileng, Sa Calobra, Tianmen), ostanejo kot izjeme (14. 12. še Rio do Rastro, spodaj); pravilo izletne cone velja za nove proge.
- **Mestne proge po središču velikih mest:** odločitev uporabnika 7. 11. 2026 (npr. London): kratka dirka po središču, z ograjami kot na uličnih dirkah; pravilo izletne cone zanje ne velja; stavbe so generične, brez pravno spornih imen in podob (kot pri Monte Carlu).
- **Aguascalientes, Mehika (oval):** izjema od izletne cone, odločitev uporabnika v seji proge (PR #687, 14. 11. 2026): »ta proga je posebna zato ni potrebne izletne cone, naredi ograje točno tam kot so na slikah«. Zid tik ob asfaltu in tribune blizu, kot na fotografijah; padca s proge ni.
- **Montréal, Kanada:** ni izjema od izletne cone (nadomesti izjemo z 2. 12. 2026); odločitev uporabnika 14. 12. 2026 (stran Odločitve, vprašanje `montreal-izletna`, izbira 2): pas ob progi razširjen, pregrade odmaknjene na več kot 3 m od asfalta, kjer je prostor; delež s pregrado do 3 m 87 % → 21 %. PR #1373. Cesta in vožnja se ne spreminjata.
- **Rio do Rastro, Brazilija:** izjema od izletne cone, kot Sa Calobra in Tianmen (gorska cesta s serpentinami na pečini, ograje in zidovi kot v resnici); odločitev uporabnika 14. 12. 2026 (stran Odločitve »rastro-izletna«, izbira 1), PR #1372. Ob vprašanju je bila pregrada do 3 m na 55 % dolžine; po dodelavi #1639 (meja na planoti 4,5 m, »rastro-cona B«) meritev na `main` kaže 31 %. Proga in vožnja se ne spreminjata; `tools/izletna-cona.js` jo ima med izjemami.
- **Padec čez rob samo na Killarju:** odločitev uporabnika 10. 11. 2026 ob ~11.05 prek Mateja, dobesedno: »Padec cez rob naj bo zaenkrat mozen samo na progi killar, da prvo tuki uredimo da bo bilo dobro. drugod naj zaenkrat ostane ograja ki prepreci padec cez rob«. Padec in prevrnitev v prepad na Killarju (#494) ureja tema Trki (#608).

## Mejniki do izida
- Odločitev uporabnika 9. 11. 2026 ob 11.36, tabla, komentar 6737933880; spremembe z odločitvami 9. 11. 2026 ob ~18.30: »naj bo cilj 70 prog in 50 avtov« (prej 50 prog), vseh 70 pravih prog na `main` do 23. 12. 2026 (prej 50 do 1. 12.), »zamrznitev naj bo prestavljena na 23.12.2026« (prej od 15. 12.). Od 23. 12. brez novih funkcij. Veljajo za načrte vseh računov.

## Kamere in grafika
- Kamere izometrična, kino in kokpit so izbrisane; ne dodajaj jih nazaj. V posnetku dirke sta TV kamere ob progi in kamera za avtom; foto način ostane.
- Detajli, ki jih s kamere za avtom ni videti, so odveč: poenostavitev razbremeni telefon.
- Gledalci: `fewFans` v `js/world.js` pusti le redke skupine, mirne (brez skakanja); snemalci so `crowdPut(…, { staff: true })`. Nove proge gledalcev ob cesti ne dodajajo več, kot jih je treba.
- Obremenitev: v `tests/golden/perf.json` polji `maxCalls` in `maxKverts`.
- **Realizem prog in avtov:** odločitve uporabnika 8. 11. 2026 ob ~23.00 in ~23.10 prek Mateja (načrt, paketi in pravna ocena po državah v `docs/realizem.md`). Paketi stavb, cest s predmeti in rastja samo na 15 pravih prog (proge v testu in na odločanju so izvzete), najmanj podobne resnici najprej. Vse prave proge, tudi nove, dobijo stranske ceste s križišči (samo za videz, do ~60 m, za dirko zaprte) in črte na cesti po pravilih države (paket Cesta in predmeti, na `main` prvi). Videz poškodb je čim bolj realističen. Ko trk avtu odtrga kolo, je dirke konec, tudi pri »Samo videz« (odločitev 10. 11. 2026 ob ~23.20 prek Mateja, tabla, komentar 6780917123). Trki dobijo v Nastavitvah gumbe za možnosti, privzeta je najbolj realistična (izbiro možnosti je uporabnik prepustil Mateju; ista odločitev). Stavbe tik ob cesti so po meri; znamenitosti so po pravni oceni države (kjer ni preverjeno, generične).
- **Neskončna vožnja brez motorjev, ljudi in kolesarjev:** uporabnik 12. 11. 2026 ob ~3.30 prek Mateja 11: »zbrisi motorje ljudi in kolesarje«. V neskončni vožnji so samo avti, kombiji, avtobusi in tovornjaki svetlih barv; brez motorjev, pešcev in kolesarjev (`Traffic._winPool`, `docs/neskoncna-voznja.md`). Drugi načini nespremenjeni.
- **Vidne barve avtov:** odločitev uporabnika 12. 11. 2026 ob ~1.45 prek Mateja (tabla #382, komentar 6811014211), dobesedno: »izogibaj ce crnim avtom ker so slabo vidni na cesti, delaj samo vidne barve avtomobilov«. Nobenih črnih ali zelo temnih avtov: novi avti, privzete barve, tekmeci in promet so v vidnih barvah; barva, ki jo igralec izbere sam v garaži, ostane. Črne avte v odprtih PR prebarva tema, ki jih je naredila, v istem PR ob naslednjem krogu popravkov; barve prometa uredi tema Endless traffic, tekmece in privzete barve tema avtov.
- **Vse kot v resnici:** odločitev uporabnika 13. 11. 2026 ob ~0.10 v pogovoru z Matejem, dobesedno: »vedno delaj tako kot je v resnici nic si ne zmisljuj«. Povod so hiše na Spa (#668: hiša na pol v zemlji, postrani hiška; uporabnik še: »hise naj imajo tudi pot do hise ce jo imajo tudi v resnici«). Stavbe, poti do hiš, ceste, predmeti, oblike prog in nagibi samo po virih (OSM, javni višinski modeli, javno objavljeni podatki); česar v virih ni, se ne doda (pot do hiše samo, kjer je v OSM).

## Pravna varnost
- Igra gre na Google Play.
- Resnične osebe so npr. vozniki, kolesarji, športniki, ustanovitelji. Opisna imena ovinkov so enaka kot v meniju (npr. »Dvojni desni«, »Dolgi desni«, »Ovinek ob pristanišču«).
- Od Google Maps, Google Earth in Street View ne vzamemo ne podatkov ne slik.
- Izpeljani podatki v datoteki proge so prav tako pod ODbL 1.0.

## Meni
- Naslovnica, izbira načina in izbira proge so nov meni v angleščini. Meni ime »Kraj, Država« razdeli v ime in državo, opis in angleško ime vzame iz `js/lang.js`.
- Slika za meni je maketa terena (izris v `maketa-menija/orodja/`). Zemljevid od zgoraj, prelet in helikopterski posnetek (`js/routes.js`, `assets/maps/`) so po želji pozneje.
- Meni deluje od 360 × 640 oz. 640 × 360 naprej.
- **Preleti za prave proge brez preleta:** odločitev uporabnika 15. 11. 2026 ob ~21.15 (v pogovoru, dobesedno): »Naredi prosim prelete za vse proge ki se nimajo preletov«. Nadomesti odločitev 10. 11. 2026 ob ~11.30 (preleti ostalih prog počakajo na boljšo grafiko; `docs/vrsta.md`, vrstica 10.12). Velja za 10 pravih prog na `main` brez preleta (Chapman's Peak, Montréal, Harju, Los Caracoles, Rio do Rastro, Katu-Jaryk, Tianmen, Bâlea, Bathurst, Livorno): menijski prelet `fly-<id>` in helikopterski prelet uvoda `heli-<id>`, posneta iz igre na `main`, s stalno hitrostjo brez pospeševanja (odločitev 10. 11. ob ~14.25). Nürburg, Pikes Peak, Štajerska in Spa ostanejo v #246; testne proge, proge na odločanju, Medvode in Suzuka nespremenjene. PR `claude/preleti-prave-proge`.
- **Meni: razstavni prostor** (PR #650): odločitev uporabnika 12. 11. 2026 ob ~11.30 prek Mateja: »S2. Tabla naj bo brez ozadja kot je bilo prej in naj bo na 2 stebrih kot je bila prej.« Pokonci je dvorišče pod vrstico s številkami razstavni prostor (vrsta luči, temna stena, sijoča temna tla z zamegljenim odsevom avta tudi na suhem, toplo siva soba; `css/menu.css`, `js/menu-vreme.js`), avto je 12 px višje, tabla in vrh stebrov z njim (avto zakrije enako kot prej, ime je na sredini); tabla države ostane kot prej (brez plošče za napisom, na dveh stebrih). Ležeče ostane brez spremembe. Do uporabnikovega »ok« na sliki zdaj/potem ne gre na `main`.
- **Meni: razstavni prostor** (PR #650): odločitev uporabnika 12. 11. 2026 ob ~11.30 prek Mateja: »S2. Tabla naj bo brez ozadja kot je bilo prej in naj bo na 2 stebrih kot je bila prej.« Pokonci je dvorišče pod vrstico s številkami razstavni prostor (vrsta luči, temna stena, sijoča temna tla z zamegljenim odsevom avta tudi na suhem, toplo siva soba; `css/menu.css`, `js/menu-vreme.js`), avto je 12 px višje, tabla in vrh stebrov z njim (avto zakrije enako kot prej, ime je na sredini); tabla države ostane kot prej (brez plošče za napisom, na dveh stebrih). Ležeče ostane brez spremembe. Uporabnik je dal »ok« za vse dele A–F 12. 11. 2026 ob ~21.10 (prek Mateja); gre na `main` po vrsti (`docs/vrsta.md`).

## Postopek
- **Žigi:** odločitev uporabnika 3. 11. 2026. Povezave v `index.html` in `garaza.html` so brez žigov; doda jih objava strani (`.github/workflows/stran.yml`: `tools/predogled.mjs` vsako drevo označi s `tools/stamp.js`). `--check` preveri, da vsaka povezava kaže na obstoječo datoteko in nima žiga. `--merge` ob sporu v `index.html` ali `garaza.html` strani spoji brez žigov: kjer sta obe strani na istem mestu dodali skripte (npr. dve novi progi), obdrži obe in ju doda v spoj; kar ostane označeno, je pravi spor (obe strani sta spremenili isto vrstico). `--strip` odstrani žige, ki jih starejša veja prinese brez spora. `--find` najde commit žiga pri poročilih o napakah.
- **`tools/spoji-main.mjs`** sam reši mehanske spore (kazalo, seznami testov, vrstice, ki sta jih dodali obe strani; `index.html` in `garaza.html` prepusti `stamp.js --merge`; žige starejših vej odstrani s `stamp.js --strip`), ostale izpiše z namigom.
- **Commiti in PR brez imen modelov:** odločitev uporabnika 10. 11. 2026 ob ~10.15 prek Mateja; vse seje. Tudi naslovi in opisi PR so brez imen modelov. Starih commitov ne popravljamo (zgodovine javnega `main` ne prepisujemo).
- **Testi:** `npm run test:related` izbere Node in brskalniške teste iz `git diff` proti `main`; hiter vstop v igro `index.html?proga=<id>` (`tests/README.md`). Krog po vrsti spremembe (odločitev uporabnika 9. 11. 2026, `docs/krog-testov.md`): PR samo z dokumenti dobi samo teste dokumentov; samo s progami (lastne datoteke pravih prog in njihovi vnosi v skupnih datotekah, `tests/lib/krog.js`) kratek krog (povezani testi, smoke in testi čez vse proge samo na teh progah, ~20 min); vse ostalo (koda igre, skupna koda prog, testi, orodja, nastavitve) celotne nabore (Node, brskalniški, vozila). Celotni nabori tečejo tudi vsako noč na `main` (2.13). Celoten Node nabor lokalno traja okoli 1 h (`races.test.js` presega privzetih 15 min: `TEST_TIMEOUT_MIN=40`).
- **Združi sam:** uporabnik 2. 11. 2026: »Združuj vedno sam in ne sprašuj, dokler ne spremeniva tega pravila«; velja za vse seje.
- **Skupna vrsta za `main`** (vsi trije računi): pred združitvijo seja pogleda `docs/vrsta.md` na svežem `main`.
- **Svež main pred združitvijo:** varovalka je krog testov na `main` po združitvi (po vrsti spremembe od zadnjega uspešnega kroga na `main`; če je ista koda že prestala svoj krog, samo testi dokumentov: `docs/krog-testov.md`) in nočni krog s celotnimi nabori. Pri rdečem nočnem krogu posel Vzrok v povzetku našteje združitve od zadnjega zelenega nočnega kroga in katera je spremenila, kar padli testi preverjajo. Zakaj in kako: `docs/varcevanje.md`, »Svež main pred združitvijo«.
- **PR ob začetku dela:** z jasnim naslovom; pred novo temo preglej odprte PR (`list_pull_requests`) in ne začni, če nekdo že dela isto ali ima tvoj račun že 6 odprtih tem. Krog testov na GitHubu teče, ko je PR označen »Ready for review«, in ob vsakem nadaljnjem potisku (`.github/workflows/tests.yml`). **Osnutek do vrste:** odločitev uporabnika 4. 11. 2026; ko je delo končano in so povezani testi lokalno zeleni, se PR vpiše v vrsto in ostane osnutek; tako testi na GitHubu tečejo samo za prva dva v vrsti.
- **PR na istih datotekah** (npr. deli KOLIBRIJA): vsaka združitev ostalim sproži nov krog testov. PR, ki zmanjšajo spore med vejami (npr. žigi šele ob objavi), gredo pred drugimi; najprej se izprazni vrsta za `main`, šele nato se začnejo nove verige (znak da »VSE SEJE«).
- **Popravki in posodobitve skupaj:** odločitev uporabnika 9. 11. 2026 (prek Mateja, tabla, komentar 6737552977). Končani PR v vrsti se po dogovoru na tabli združijo v zbirno vejo (en krog testov).
- **Pravila enkrat na dan v en PR:** odločitev uporabnika 11. 11. 2026 ob ~00.40 (komentar 6782294421, točka b4). Če je PR s pravili za ta dan že odprt, gredo nova pravila vanj.
- **Uporabnikovi popravki enkrat na dan:** odločitev uporabnika 12. 11. 2026 ob ~21.50 prek Mateja (izbral predloge 1–8: »Ali ti lahko popravke posiljam cez dan, ampak ti jih vse skupaj pregledas sele vsak dan ob polnoci … 2-8 ok«). (1) Popravke iz testiranja uporabnik pošilja Mateju čez dan; Matej jih do 5.00 zbira in ob 5.00 po ljubljanskem času (sprememba uporabnika 12. 11. ob ~22.05; prej 0.00) zbere v en sveženj in zažene eno sejo s kodo (zbirna veja `popravki/<datum>`, en krog testov, ena združitev). (2) »Ok« na predogledu samo za grafiko, fiziko (trke) in meni; drobni popravki (besedila, gumbi, napake) gredo na `main` po zelenih testih brez »ok«. (3) Predogled, ki čaka »ok« več kot 24 h: Matej enkrat opomni, drugo delo teče naprej. (4) Popravek z besedo »prednost« gre na začetek vrste, pred proge in druge teme. (5) Napake uporabnik pošilja s poročilom iz orodja za napake (`RRA-NAPAKE …`), kjer je mogoče. (6) Več predogledov: zdaj največ 3, ker je stran omejena na ~1 GB (vsak predogled ~200 MB); več mest bo, ko predogledi delijo nespremenjene datoteke z `main` (»Načrtovano« v `docs/vrsta.md`). (7) O dodatnem računu za december odloči uporabnik ~1. 12. po porabi in zaostanku.

## Seje
- **Med čakanjem na »ok« naprej:** odločitev uporabnika 11. 11. 2026 ob ~04.40, dobesedno: »Dokler cakas na moj ok. Zacni ze z naslednim delom nanseznamu, da ne cakas«.
- **Največ 2 seji s kodo:** seje, ki samo čakajo na teste, se ne štejejo. Nove seje zaganja koordinacija (»VSE SEJE«) ali veriga po svojem načrtu, ko je prostor.
- **jure.kopac26: 3 seje s kodo:** odločitev uporabnika 12. 11. 2026 ob ~21.55 prek Mateja (»Na računu jure.kopac26 dvigniva mejo na 3 seje, dokler je pod ciljem. … Ok«). Velja, dokler je račun pod ciljem porabe (`docs/varcevanje.md`, »Poraba«); ko ga doseže, spet največ 2. Namen: porabiti žetone, ki bi sicer ostali neporabljeni.
- **Manj žetonov brez izgube kakovosti:** odločitev uporabnika 12. 11. 2026 ob ~22.00 prek Mateja (»Uporabi vse tvoje predloge razen st. 8«): (1) najprej odločitev, nato koda (seznam, skica ali slika potrjena pred delom); (2) pripombe na predogled v enem sporočilu, en krog popravkov; (3) `docs/vrsta.md` ena kratka vrstica na temo, zgodovina v arhiv; (4) nov Matej vsak dan ob 5.00 s predajo; (5) predaja sej ostane pri ~80 tisoč (strožje od predlaganih 100 tisoč); (6) spori, dokumenti, vrsta in Združevanje na Sonnetu z naporom medium; (7) preverjanje trkov z več agenti samo enkrat, na koncu teme. Točka 8 (slike samo na koncu) ni sprejeta: slike med delom ostanejo po potrebi.
- **Največ 10 sej s kodo (od 16. 11. 2026, vsi računi):** odločitvi uporabnika 16. 11. 2026 ob ~2.00 prek Mateja: »novo pravilo, meja naj bo 10 sej naenkrat, in zoorganizeraj se da pridemo na 100% porabe 24h pred iztekom reseta za vsak racun« in ob ~2.13: »spremeni pravilo da lahko na vseh racunih tece do 10 sej naenkrat s kodo, in da se zoorganiziras da izkoristis vse tokene 24h pred porabo. se vedno pa varcuj s tokeni da ne izgubis na kvaliteto«. Nadomesti prejšnjo mejo 2 sej. Seje, ki samo čakajo na teste, se ne štejejo. 10 je zgornja meja, ne cilj: število sej določa poraba (cilj in pas v `docs/varcevanje.md`, »Poraba«); varčevanje, model in napor po pravilih ostanejo. Dodatne seje najprej vodijo končano delo do `main` (svež `main`, spori, testi, zbirne veje), šele nato nove teme. Ostalo se ne spremeni: največ 6 tem na račun (Matejeva razlaga: ena tema ima lahko več sej za ločene dele), ena seja na progo, več agentov samo za trke, nove proge šele po uporabnikovi potrditvi seznama. Nove seje zaganja koordinacija (»VSE SEJE«) ali veriga po svojem načrtu, ko je prostor.
- **croatiadata 16.–18. 11.: rok torek zvečer in do 20 sej s kodo.** Odločitvi uporabnika 16. 11. 2026 prek Mateja: ob ~2.40 naj croatiadata ta teden porabi vse že do torka, 17. 11., zvečer (dobesedno: »izkoristi tokene do torka zvecer«; za cilj porabe vzeto 20.00), in ob ~2.52: »Do takrat naj bo meja 20 sej s kodo. Nato odlociva za naprej«. Izjema od največ 10 velja samo za croatiadata in samo do odločitve uporabnika v sredo, 18. 11.; cilj in mejo za čas od torka zvečer do reseta (ned. 22. 11. ob 23.00) določi uporabnik takrat. Tudi 20 je zgornja meja, ne cilj; varčevanje in kakovost ostaneta.
- **croatiadata: brez novih Preletov.** Odločitev uporabnika 16. 11. 2026 ob ~2.45 prek Mateja (»da« na Matejev predlog; tabla #382, komentar 6904994209): po koncu tekočih sej croatiadata ne začenja novih Preletov, ampak vodi končane PR do `main`.
- **Več na `main` (4 predlogi, od 16. 11. 2026):** odločitev uporabnika 16. 11. 2026 ob ~2.47 prek Mateja: »uporabi vse 4 predloge«. (1) Ena zbirna veja na temo: Hitro nalaganje en PR, Realizem G, S in E vsak en PR, Svetovna lestvica en PR, proge en PR na račun. (2) Vsak račun ima eno sejo Združevanje, ki vodi njegove PR po vrsti. (3) Vrsto v `docs/vrsta.md` vpiše Matej: najprej majhni PR, ki zmanjšajo spore, nato zbirne veje. (4) Ultracode in delovni tokovi z več agenti samo za Trke. Vrstni red: `docs/vrsta.md`, »Nov vrstni red 16. 11. 2026«.
- **Proge na `main` čim prej (od 16. 11. 2026):** odločitev uporabnika 16. 11. 2026 ob ~2.52 prek Mateja, dobesedno: »Sprememba. Proge naj gredo na main cimprej«. Nadomesti odločitev 11. 11. 2026 ob ~04.35 (»Za Trke, tik pred Prelete«, tabla #382, komentar 6786219871) in pravilo, da so proge v vrsti vedno zadnje (7. 11. ob 16.39, komentar 6709363288): zbirni PR prog (#569 z #494) ne čaka več na Trke (#608) in dobi mesto med prvima dvema v vrsti, takoj ko je pripravljen (Matejeva razlaga odločitve); drugi računi svoje pripravljene proge zberejo v en PR. Nova mapa in misije ostanejo zadnje. Nove proge se še vedno ne začnejo pred potrditvijo seznama.
- **Ostane največ 6 odprtih tem na račun:** odločitev uporabnika 16. 11. 2026 ob ~2.52 prek Mateja (»Ostane 6 tem«), tudi ob meji 10 sej s kodo.
- **Realizem do `main` (jure.kopac26, od 16. 11. 2026):** odločitev uporabnika 16. 11. 2026 ob ~3.25 prek Mateja (»Da, Realizem do main«): tri seje (ena na PR, brez več agentov) pripravijo sestavne dele za vrsto: G0 #669, S0 #668, E #657 (svež `main`, povezani testi, slike zdaj in potem za uporabnika, predaja v opisu PR). PR po progah, ki gradijo na njih, jih ne prehitijo.
- **Prevzem dela 17. 11. 2026 ob ~2.57 (tabla #382):** KOLIBRI #480 (s #661 in #662) prevzame partyslo; Hitro nalaganje #758 (s #767 in #725) prevzame croatiadata; biketraveler dela samo Trke #608. Vpis: `docs/vrsta.md`, »Načrtovano«.
- **Različice treh funkcij (17. 11. 2026 ob ~03.28, klikljiva izbira v pogovoru z Matejem, tabla #382):** Svetovna lestvica #672 → #688 → #743 v 1.0 (potrdi odločitev z 8. 11.); Neskončna vožnja #666 v 1.0 (ne gre za NEUPORABNO); Analiza kroga #511 v 2.0 (delo počaka do izida).
- **Pravila enkrat na dan (17. 11. 2026 ob ~3.00):** #664, #674 in #701 so združeni v en PR (zbirna veja `pravila/zbirna-17-11`); koordinacija računa je zaprla prvotne PR.
- **partyslo: grafika že zdaj (od 16. 11. 2026):** odločitev uporabnika 16. 11. 2026 ob ~3.25 prek Mateja (»Grafika že zdaj«): partyslo začne Realizem na pravih progah, ki še nimajo PR, in vodi svoje končane PR do `main`; novih prog ne začne brez uporabnikove potrditve seznama. Nadomesti »partyslo dela nove proge, nato grafiko« (tabla #382, komentar 6905571863).
- **Predogled Učke in Krásne Hôrke:** uporabnik ju preizkusi v ponedeljek, 16. 11. 2026, ob 23h (»Ponedeljek, 16. 11., ob 23h«); PR #703 in #704 se za to odpreta kot osnutka z oznako »predogled«, samo za preizkus, ne za `main`. Seji prog ostaneta do preizkusa.
- **croatiadata: do 20 sej ves teden (16. 11. 2026 ob ~3.35).** Uporabnik prek Mateja: croatiadata lahko ta teden dela do 20 sej s kodo naenkrat. Velja do nedelje, 22. 11.; nadomesti »do odločitve v sredo, 18. 11.« iz zgornje točke. 20 je zgornja meja, ne cilj; kakovost pred hitrostjo, varčevanje ostane. Mejo po 22. 11. določi uporabnik.
- **Preleti v meniju: croatiadata vse prave proge (16. 11. 2026 ob ~3.45).** Uporabnik: »naj naredi prelete za vse proge tudi vse ki cakajo da pridejo na main«; to nadomesti razdelitev iz komentarja 6905691772 in »brez novih Preletov«. partyslo, #246: Nürburg, Pikes Peak, Štajerska, Spa. croatiadata vse ostale prave proge (75): 11 na `main` (#753), 28 iz #569 (#754, tudi Killar), 9 dirkališč po celinah (#547, #591, #619, #687) in 27 posameznih prog v odprtih PR (nov osnutek); prelet gre na `main` za svojo progo. Snema se samo po navodilih iz #246 (`maketa-menija/README.md`, »Prelet kot zanka«): ista kamera na vseh progah (263 m nad piko, 411 m za njo), 326 m/s od prve do zadnje sličice, zanka brez šiva; 23 že posnetih preletov (staro orodje) se posname znova. Brez preleta: testne proge, proge na odločanju in 10 prog iz #538 in #539, dokler uporabnik ne odloči (krajše od 1 km; Vietnam, Filipini in Papua Nova Gvineja bi imeli dve progi).
- **Občutek hitrosti pri kameri za avtom: zavrnjeno.** Odločitev uporabnika 15. 11. 2026 ob ~1.45 prek Mateja: »ne dajej na main«; PR #680 je zaprt, pogled 58° ostane. Tema je zaprta in izbrisana iz »Načrtovano« (`docs/vrsta.md`); ne začni je znova, dokler uporabnik ne reče drugače.
- **Največ 6 odprtih tem na račun:** odločitev uporabnika 7. 11. 2026. Šteje račun, ki temo vodi (stolpec Račun v `docs/vrsta.md`, sicer dnevno stanje na tabli). Pri 6 ali več račun teme dokončuje po vrsti, dokler ne pride pod 6; osnutke zapre samo po odločitvi uporabnika. Izjema »kratek PR s pravili ali dokumenti« velja za PR, ki gre na `main` isti dan.
- **Pospešitev vrste (Matej 18. 11. 2026 ob 19.15, komentar 6987073576, OWNER):** (1) rdeč krog ali konflikt = preskok, PR na konec vrste, popravi ga nova seja s kodo; (2) najprej majhni PR brez konfliktov, PR s konflikti (#671, #605) pozneje; (3) konflikte takoj, čakajoči PR sam spoji svež `main`; (4) brez ponavljanja krogov, konflikti samo v žigih, seznamih testov in kazalu se spojijo brez novega kroga; (5) dnevno stanje: število združenih PR in povprečen krog v minutah; (6) brez prostega teka: račun v zaostanku brez dela, ki bi prehitelo vrsto, začne sejo na Opusu (partyslo: Ljudje ob progi ali Realizem E), Fable počaka na reset (pet 3.00). Ocena: vse proge (43 + 17 iz #756 + #619) na `main` pet 20. 11. ali sob 21. 11. Zapis: `docs/vrsta.md`, Pravila; `docs/varcevanje.md`, Poraba.
- **Poraba 100 % 25 h pred iztekom, obrazec /143 (Matej 4. 12. 2026 ob ~3.15; nadomeščeno z O-6-3, 6. 12.: spet 24 h, /144):** »Do 25h pred porabo naj pride do 100%«; cilj = 100 × ure od reseta / 143; pod ciljem seje dodajaj (največ 10), dokler poraba ne pride nad cilj. Isti dan: »Umakni pravilo do reseta brez sej s kodo« — jure.kopac26 sme imeti seje s kodo. (Nadomeščeno z O-6-3.)
- **Poraba 100 % 24 h pred iztekom, obrazec /144 (uporabnik 15. 11., potrjeno 19. 11. 2026, v veljavi):** Matej, tabla #382, komentar »Matej (jure.kopac26), čet 19. 11., 2.12« (OWNER): »vsak račun porabi 100 % ~24 h pred resetom (cilj = 100 × ure od reseta / 144), kot je uporabnik odločil že 15. 11. ob ~10.08. Obrazec /156 (12 h) iz komentarja 6985139187 (18. 11.) ne velja več.« **Enkratna izjema samo ta teden: partyslo** porabi 100 % 12 h pred resetom, do čet 19. 11. ob 15.00 (reset pet 3.00); od naslednjega tedna 24 h tudi za partyslo. Pravilo »do 10 sej ob zaostanku več kot 5 točk« ostane, meri se proti /144. Roki tedna in tabela: `docs/varcevanje.md`, »Poraba«.
- **Poraba 100 % 24 h pred iztekom (15. 11.; 18. 11. nadomeščeno z /156, 19. 11. spet v veljavi):** odločitev uporabnika 15. 11. 2026 ob ~10.08 (v pogovoru z Matejem): »Novo pravilo za vse racune. Vse tokene moramo 100% iskoristiti 24h predno pride do reseta.« Cilj = 100 × (ure od reseta) / 144; nadomesti spodnje pravilo 12 h in izjemo 6 h za jure.kopac26. Tabela rokov in luknje: `docs/varcevanje.md`, »Poraba«.
- **Izjema croatiadata 15. 11. (enkratna):** odločitev uporabnika 15. 11. 2026 ob ~10.25: »Croatiadata naj izjemoma ker se ni iskoristila nacrtovanih tokenov danes iskoristi 100% tokenov do 10h pred resetom. Zato odpri na croatiadata se 10 novih sej«. Croatiadata porabi ostanek do ned 15. 11. ob 12.59 (reset ob 22.59) z 10 sejami s kodo hkrati (izjema od največ 2); prevzame proge z znamenitostjo #2–#10 (Livingstone, Isalo, Mombasa, Hiva, Gana, Kambodža/Laos, El Jem, Portobelo, Butan) in dokončanje Luande #711; jure.kopac26 in biketraveler teh ne začneta. Po 12.59 velja spet pravilo 24 h. **Podaljšanje:** odločitev uporabnika 15. 11. 2026 ob ~11.10 (klikljiva izbira): »Podaljšaj do 18.00«, ker seje ob 10.33 še niso tekle; izjema velja do 18.00 (zadnji potisk do 17.45, nato predaja v opis PR), ostanek do reseta croatiadata porabi za svoj Realizem, nedokončane proge prevzame jure.kopac26 po 18.00 (tabla, komentar 6893454360). Livingstone #719: uporabnik je izbral možnost 2 »Čez most v Zimbabve«.
- **Izjema biketraveler 15. 11. (enkratna):** odločitev uporabnika 15. 11. 2026 ob ~10.24 (»10sej«, odgovor na Matejev poziv za biketraveler): biketraveler porabi ostanek do resetu (pon. 16. 11. ob 0.00) z do 10 sejami s kodo hkrati (izjema od največ 2), na Opusu, ker je Fable porabljen. Teme samo iz biketravelerjeve vrste brez podvajanja: KOLIBRI (#480 s #661, #662), Hitro nalaganje (#514, koraki 4, 5, 7 in 9), Garaža (#653, točke predaje 1–4). Ne začne prog z znamenitostjo (El Jem, Portobelo, Butan so za danes croatiadatine), Trkov #608 (samo Fable 5.2) in tujih tem. Po resetu velja spet pravilo 24 h in največ 2 seji.
- **Poraba 100 % 12 h pred iztekom (pravilo 9. 11.; 18. 11. spet v veljavi, 19. 11. nadomeščeno z 24 h / 144, glej zgoraj):** odločitev uporabnika 9. 11. 2026: »Vsak račun vsakič porabi 100 % 12 h pred iztekom porabe.« Pas ±5 točk okoli cilja: račun dela, kot dela; več kot 5 točk nad ciljem nobene nove seje, nezačeto delo prevzame račun pod ciljem. Izjema od 15. 11. 2026 ob ~2.20 (uporabnik v pogovoru z Matejem): »prosim zoorganizeraj da jure.kopac26 izkoristi vse tokene do 6h pred iztekom. Za ostale racune velja se vedno 12h« (jure.kopac26: rok 162 h po resetu, ned 4.00). Reset, rok, predaja, vodenje PR v 12 h luknji in zapis v dnevnem stanju (»<račun>: X % (cilj Y %)«; trenutnih odstotkov ne zapisuj v repozitorij): `docs/varcevanje.md`, »Poraba«.
- **Model in napor:**
  - Opus dela tudi vse delo na progah (nove proge in posodobitve pravih prog); Sonnet opise, spore in manjše popravke, razen kjer je model določen drugje. Grafika Fable 5.2 z eno sejo, fizika trkov Fable 5.2 z ultracode, kakovost pred hitrostjo: odločitev uporabnika 10. 11. 2026 ob ~23.20.
  - Rutinsko delo (spajanje `main`, čakanje na teste, združevanje, posredovanje sporočil) naj bo čim krajše. Koordinacija so »VSE SEJE« in seje, ki samo zaganjajo druge seje ali posredujejo sporočila (Sonnet); z zbiranjem vprašanj in obvestili (Haiku) tečejo v okolju »Koordinacija« z naporom medium (`docs/varcevanje.md`, »Napor«).
  - **Izjema Trki:** odločitev uporabnika 11. 11. 2026 ob ~16.25, dobesedno: »Trke naj dela fable 5.2«; ob ~16.30 je izbral čakanje: ko je Fable 5.2 porabljen, Trki počakajo in ne tečejo na Opusu (prej je seja brez modela ali ob porabljeni omejitvi tekla na Opusu tudi za Trke). Druge teme ob porabljeni omejitvi tečejo na Opusu.
  - **Sredi seje ne menjaj modela ali napora:** odločitev uporabnika 12. 11. 2026 ob ~1.13 (»uporabi vse 4«, tabla, komentar 6810475805, ukrep 3). Za drug model ali napor začni novo sejo s kratko predajo (isti `source_url` in veja PR); menjava sredi seje razveljavi predpomnilnik in podraži vse nadaljnje korake.
  - **Napor:** od 11. 11. 2026 privzeto high, max samo za trke, grafiko, težke napake in novo zasnovo (odločitev uporabnika 11. 11. 2026 ob ~00.40, komentar 6782294421, točka b3; potrditev »kakovost ostane«: »Varčevanje z žetoni« spodaj). Prej: vsa koda z naporom max (odločitvi 31. 10. 2026 in `zetoni-2` 3. 11. 2026; `.claude/settings.json` je imel `env.CLAUDE_CODE_EFFORT_LEVEL` max in `effortLevel` xhigh). Spremenljivka je povozila tudi napor, izbran ob zagonu seje, zato je ni več; način in preverjanje: `docs/varcevanje.md`, »Napor«.
- **Proge in grafika z eno sejo, več agentov samo za trke:** odločitev uporabnika 10. 11. 2026 ob ~00.57: »Samo trki«, to je »Več agentov samo za fiziko trkov in za neodvisno preverjanje pred združitvijo. Grafika na Fable 5.2 z eno sejo; proge, meni, popravki in izbrisi na Opusu z eno sejo.« Vsi računi. Spremeni odločitve 9. 11. 2026 ob ~20.35, ~21.10 in ~21.45, po katerih so proge, grafika in vsa fizika tekle na Fable 5.2 z ultracode.
  - Neodvisno preverjanje pred združitvijo je pregled končane spremembe z agenti, ki je niso pisali; pregledi kode z več agenti samo kot tako preverjanje.
  - Seja za fiziko trkov: koordinacija jo zažene s `create_session`, `model` `claude-fable-5-2`, z besedo »ultracode« na začetku prvega sporočila in ob vsakem nadaljevanju dela (beseda velja za tisto nalogo, ne za vso sejo). Sporočilo vsebuje izrecni stavek »Delaj z delovnimi tokovi z več agenti«: besede v sporočilu, ki ga pošlje druga seja, sistem ne potrdi, delovni tokovi pa na izrecno navodilo delujejo (preverjeno 9. 11. 2026 v seji teme Trki, #608). Taka seja dela z delovnimi tokovi z več agenti (razišči → naredi → neodvisno preveri), srednje velikosti (do 5 agentov na tok od 12. 11. 2026, prej 10; preverjanje z več agenti dvakrat: vmes, ko je narejena prva polovica, in na koncu teme).
  - Druga fizika (tema »Dež in sneg: bolj drsi«) ostane na Fable 5.2 po odločitvi 9. 11. 2026 ob ~21.45, a z eno sejo.
  - Prehod: seja, ki je ob odločitvi tekla z več agenti na drugi temi, dokonča tekoči tok in novega ne zažene (Matej, tabla, komentar 6755119724).
  - Če modela na računu ni ali je njegova tedenska omejitev porabljena, seja teče na Opusu in koordinacija to objavi na tabli.
  - **Več agentov samo za težko delo:** pomožni agenti samo za res ločeno vzporedno delo in za pregled sej pri zbiranju vprašanj (njegov kontekst se ne nabira v seji zbiranja; `docs/vprasanja.md`). Rutinsko delo (spoj `main`, čakanje na teste, združevanje, opisi) ostane brez več agentov.
- **Fizika vožnje se ne spreminja:** odločitev uporabnika 9. 11. 2026 ob ~23.05: »fiziko voznje ne spreminjaj, ker je dobra, samo fiziko trkov«. Oprijem, pnevmatike, zaviranje, pospeševanje, krmiljenje, vzmetenje in vožnja tekmecev ostanejo, kot so na `main`; fizika trkov je trk z avtom, ograjo, zidom in ovirami, odboj, izguba hitrosti in poškodbe. Pravilo velja tudi za spremembo vožnje kot stranski učinek skupne kode.
  - **Dež in sneg: bolj drsi:** izbira uporabnika 5. 11. 2026, potrjena 9. 11. 2026 ob ~23.15: »Dež in sneg bolj drsita«; spremeni vožnjo samo na mokrem in v snegu. Prednost pred vsem ostalim delom: odločitev 10. 11. 2026 ob ~23.10 prek Mateja: »Dež in sneg, po tvojem »ok« na predogledu. Prestavi na prioritetno« (prej »po trkih«). Dela jo biketraveler na Fable 5.2 z eno sejo; na `main` gre po uporabnikovem »ok« na predogledu, v vrsti takoj za PR, ki so takrat v testih.
  - **#605 hitrejši tekmeci:** odločitev uporabnika 13. 11. 2026 ob ~5.00 v pogovoru z Matejem, dobesedno: »605 tekmeci na super tezki naj bodo boljsi toliko dobro da se jaz na super teski borim za 3 mesto ce dobro vozim«. Izjema samo za #605: na Super težki so tekmeci tako hitri, da se dober voznik bori za 3. mesto, na Težki malo hitrejši kot zdaj. Vožnja igralčevega avta se ne spremeni. Pred `main` predogled in uporabnikov »ok«; temo prevzame biketraveler.
  - **#605 prednostno na `main` (17. 11. 2026 ob ~03.20):** uporabnik prek Mateja, dobesedno: »1.0 kot izjema na main damo to prioritetno da sprobam«. #605 gre v 1.0 in prednostno na `main`; pogoj s 15. 11. »ko bodo vse proge imele posnetke« ne velja več (novejša odločitev); temo prevzame jure.kopac26 od biketravelerja. Fizika vožnje igralčevega avta se še vedno ne spremeni.
- **Varčevanje 13. 11. 2026** (ob ~4.40, »Potrjujem 1–4«): nov Matej vsak dan, pomočnik za velike izpise, dnevni sveženj »ok« ob 5.00, popravki naenkrat; podrobnosti v `docs/varcevanje.md`, »Manj sklopov 2. del«.
- **Slike zdaj in potem:** prošnja uporabnika: »naredi v slikah prosim primerjavo kako bo izgledalo kasneje«; Matej jo bere kot stalno prakso. Preverjanje pred začetkom (»da ne delamo dvakrat isto«): odprti PR vseh računov, `docs/vrsta.md` (»Načrtovano«) in tabla.
- **Predaja velike seje:** od 11. 11. 2026 pri ~150 tisoč konteksta (odločitev uporabnika 11. 11. 2026 ob ~00.40, komentar 6782294421, točka b1; prej ~300 tisoč, odločitev »Uporabi vse tvoje predloge 1–8«, PR #277). Samodejni povzetek ostane rezerva: `env.CLAUDE_CODE_AUTO_COMPACT_WINDOW` 200000 (prej 400000, `zetoni-3`); prag in kako ga preveriti: `docs/varcevanje.md`, »Okno za povzetek«. Predaja gre v načrt teme v `docs/` ali v sporočilo; stara seja se ustavi (odjavi PR, izbriše svoja opravila po urniku). Kar mora ostati, so odločitve, stanje in poti.
- **Predaja vseh sej pri ~80 tisoč:** od 12. 11. 2026 ob ~11.45 velja pri ~80 tisoč za vse seje, tudi s kodo (prej ~150 tisoč; odločitev uporabnika 12. 11. 2026 ob ~11.45 (»Vse (priporočeno)«, prek Mateja, tabla #382, komentar 6821467471), točka 1; varčevanje 2. del, cilj ~30–40 % manj porabe brez izgube kakovosti). Drugi ukrepi istega komentarja: tabla 2× na dan (točka 3), pri grafiki in meniju 2–3 možnosti s slikami naenkrat in en »ok« (4), Trki do 5 agentov in preverjanje z več agenti dvakrat: vmes (prva polovica: odtrgano kolo, deformacija) in na koncu teme (5; dopolnjeno 12. 11. ob ~11.55), proge NE po predlogi (6 odpade: vsaka proga svoja raziskava in svoj značaj, komentar 6821811805), rutina samo na Haiku/Sonnet, Opus in Fable samo za kodo (7). Prejšnji ukrep:
- **Rutinske seje predajo pišejo pri ~80 tisoč:** odločitev uporabnika 12. 11. 2026 ob ~1.13 (»uporabi vse 4«, komentar 6810475805, ukrep 1). Velja za koordinacijo, Združevanje in zbiranje (pri ~150 tisoč ostanejo seje s kodo). Koordinacija teče spet na Sonnetu v sveži seji s kratko predajo; stara seja se ustavi (odjavi PR, izbriše svoja opravila). Podrobnosti: `docs/varcevanje.md`, »Dražje seje«.
- **Velikih sej ne budi po več kot 1 h mirovanja:** odločitev uporabnika 12. 11. 2026 ob ~1.13 (»uporabi vse 4«, komentar 6810475805, ukrep 2). Predpomnilnik poteče po 1 h, zato bujenje velike seje prebere ves kontekst na novo; namesto »nadaljuj« začni novo sejo s predajo (isti model in napor, `source_url`, veja PR). Podrobnosti: `docs/varcevanje.md`, »Dražje seje«.
- **Čakanje:** ob vmesnem dogodku CI (del testov zelen, drugi še tečejo) korak konča z eno vrstico, brez branja dnevnikov. Za lokalne teste v ozadju ne nastavljaj opomnikov. Brez rednih preverjanj, ko ni nič novega. Na drug PR ali sejo: kdor tisti PR združi ali zapre, pošlje sporočilo, zbiranje vprašanj je rezerva; rezervno preverjanje (največ enkrat na 8 h) samo na računu brez zbiranja (`docs/varcevanje.md`, »Zbirka `cakanje`«).
- **Vprašanja za uporabnika** (tudi koordinacijske seje): odločitev uporabnika 3. 11. 2026 (klikljiva izbira, `docs/vprasanja.md`). Zbiranje jih pripravi ob 10.30, 14.30 in 23.00. Uporabnika ne obveščaj sproti. Slike grafičnega vprašanja so s kamere za avtom na pravi progi. Seja odgovor ob bujenju prebere z `ArtifactData` `get` in zapiše `prebrano`; neprebrane odgovore zbiranje sporoči seji (`docs/vprasanja.md`, »Odgovor«).
- **Dogovori z uporabnikom** (5. 11. 2026, vsi računi):
  - Pred zagonom nove seje preglej svoje seje (`list_sessions`) in odprte PR vseh računov, da teme ne delata dve seji. Nova seja s kodo dobi `source_url` repozitorija, sicer ne more potisniti.
  - Ko gre tedenska poraba računa h koncu, vsaka seja računa napiše predajo v opis svojega PR (stanje, kaj manjka, kako testirati), končane PR vpiše v vrsto s pripisom »prevzame <ime računa>« in se ustavi; drug račun jih vodi na `main` (`docs/vrsta.md`, »Prevzem zdaj«).
  - Seznam PR za uporabnika: pri vsakem ime računa in 1–3 stavki, kaj prinese v igro (ne samo naslov); ure po ljubljanskem času.
  - Če združitev na GitHubu vrne napako 500, jo ponovi enkrat; pogosto je že uspela.
- **Manj sklopov** (odločitev uporabnika 11. 11. 2026 ob ~12.55, prek Mateja, tabla #382, komentar 6795249505, dobesedno: »Uporabi vse varcevalne ukrepe ki si jih predlagal«): seja s kodo se ob pripravljenem PR ustavi, PR do `main` vodi seja Združevanje računa; pregled z več agenti enkrat na zbirno vejo; vseh 8 ukrepov v `docs/varcevanje.md`, »Manj sklopov«.

- **4 proge s prepadom:** odločitev uporabnika 13. 11. 2026 ob ~4.30 v pogovoru z Matejem: Kali Gandaki (Nepal), Musandam (Oman), Limalimo (Etiopija) in Darvaz (Tadžikistan) so izjema od izletne cone. Padec čez rob ostane samo na Killarju, zato imajo ograjo na strani prepada.

### Tabla med računi (issue #2098)
- **Od 22. 12. 2026 je tabla #2098**, ker je #382 polna (meja GitHuba 2500 komentarjev); #382 ostane samo za branje. Kjer starejše besedilo pravi, da se piše na #382, velja #2098; skupni seznam nalog je povezan v opisu #2098.
- **Tabla:** odločitev uporabnika 5. 11. 2026. Imena računov (5. 11. 2026) so točno del emaila pred @ in veljajo za sporočila uporabniku, tablo, PR in dokumente; računov ne imenuj po številki. Repozitorij in tabla sta javna.
- **Ure branja:** od 12. 11. 2026 2× na dan (biketraveler 6.15 in 18.15, partyslo 7.15 in 19.15, jure.kopac26 8.15 in 20.15; **od 17. 11. 2026 branja jure.kopac26 prevzame croatiadata, ki bere ob 2.15, 8.15, 14.15 in 20.15** (točka 8, komentar 6953506391, glej spodaj); odločitev uporabnika 12. 11. 2026 ob ~11.45 (»Vse (priporočeno)«, prek Mateja, tabla #382, komentar 6821467471), točka 3; vsak račun sam popravi svoja opravila po urniku). Prej od 11. 11. 2026 4× na dan v majhni sveži seji (odločitev uporabnika 11. 11. 2026 ob ~00.40, komentar 6782294421, točka b4; »Koordinacije vseh računov prilagodijo svoje rutine, ko je PR na `main`«). Prej 8× na dan, vsake 3 h, vsak račun eno uro za prejšnjim (odločitev 7. 11. 2026): biketraveler 0.15, 3.15 …, partyslo 1.15, 4.15 …, jure.kopac26 2.15, 5.15 …. Postopek: `docs/varcevanje.md`, »Tabla«.
- **Četrti račun croatiadata** (GitHub croatiadata-blip): odločitev uporabnika 13. 11. 2026 v pogovoru z Matejem. Branje table 4× na dan (3.15, 9.15, 15.15, 21.15; od 17. 11. 2026 ob 2.15, 8.15, 14.15 in 20.15, točka 8); meje kot pri drugih (2 seji s kodo, 6 odprtih tem); dela proge s seznama za 1.0 (ena proga na državo) ter sodeluje pri svetovni lestvici (#672) in Prvem zagonu I2 (#673); stran Odločitve 4 naredi njegova prva seja (`docs/vprasanja.md`).
- **Dnevno stanje, ustavitev, spori med PR:** odločitev uporabnika 5. 11. 2026; ocena »na `main` do <dan, ura>« (~1,5 h na krog testov, dva kroga hkrati) po odločitvi 7. 11. 2026.
- **Matejeve odločitve, tedenski načrt, vrstni red vrste:** odločitve uporabnika 7. 11. 2026. Matej (svetovalec uporabnika v pogovoru računa jure.kopac26) odločitve za biketravelerja in partyslo objavi na tabli; koordinacija jih izvede brez lepljenja uporabnika. Vsak premik vrstnega reda vrste Matej objavi na tabli, uporabnik ga lahko prekliče. Proge so v vrsti zadnje (odločitvi 7. 11. 2026 ob 16.39 in 16.48), nova mapa in misije še za njimi (»Posebne misije«).
- **jure.kopac26 brez sej s kodo do reseta, po njem samo Trki (17. 11. 2026):** odločitev uporabnika 17. 11. 2026 ob 15.51 prek Mateja (tabla #382, komentar 6951568447, Matej 15.52): »vse delo računa jure.kopac26 prevzamejo drugi računi«; na jure.kopac26 ostane samo seja Matej za koordinacijo, opravila po urniku ostanejo izklopljena. **Dopolnjeno ob 17.05 (točka 10, komentar 6953506391):** po resetu v nedeljo 22. 11. ob 10.00 teče na jure.kopac26 največ 2 seji, samo Trki #608 (Fable, napor max), usklajeno z biketravelerjem na tabli; sejo zažene opravilo po urniku, Matej ostane za koordinacijo. To nadomesti vpis »brez sej s kodo, tudi po resetu« in pravilo s 16. 11. o desetih sejah za ta račun (komentar 6951477697, 15.49, o dveh sejah po resetu je s tem potrjen, a samo za Trki). Prevzem dela po računih: biketraveler #569 (s #675; prednost pred vsem, po odločitvi ob 17.55 pred Trki, komentar 6955059541, »#569 (nove proge) združi pred Trki«) in #605, #708 in #671 (v zbirni veji »Grafika B«), #698; partyslo Združevanje ostalih PR jure.kopac26 (#755, #769, #770, #709, #702, #670) ter proge (#756 Proge 2 z eno dodatno sejo s kodo na Opusu ali Sonnetu, #723, #719, #720, #721, #707, #695); croatiadata #679, #663, #688, #672 ter po komentarju 6953330149 (17.00) #657 Realizem E z zbirno vejo (#759, #764–#773 razen #767, ki je I17 Pikes biketravelerja; po resetu 17. 11. zvečer, na `main` po »ok« na slikah zdaj/potem) in #666 Neskončna vožnja kot zadnja tema. V opisu prevzetega PR: »prevzem od jure.kopac26, 17. 11.«. Meja 6 tem velja tudi za prevzete teme; izjema biketraveler: prevzete teme so izjema, novih tem ne začenja, dokler se število ne zniža; najprej zaključi #605 in #569, nato Trki #608.
- **Odločitve uporabnika 17. 11. 2026 ob 17.05 (komentar 6953506391, Matejevi predlogi 1–3, 5–20, brez 4, 13 spremenjen):** (1) biketraveler do ponedeljkovega reseta 3 seje s kodo, tretja je Trki #608 (Fable, max, ultracode); (2) partyslo še ena seja s kodo za proge (#756 Proge 2, Opus ali Sonnet, brez Fabla); (3) #708 in #671 v eno zbirno vejo »Grafika B«; (5) croatiadata po resetu nocoj zbirna veja Realizem E; (6) #569 prednost pred vsem (misije 19, 46, 49, leteči štart); (7) partyslo prešteje prave proge na `main` in v #569, na tablo napiše, koliko jih manjka do 70 do 23. 12. in kateri potrjeni seznam bi to pokril, predlog za ponovni zagon prog na stran Odločitve; (8) croatiadata prevzame branja table jure.kopac26 (2.15, 8.15, 14.15, 20.15); (9) **koordinacija partyslo vsak dan ob 21.00 napiše na stran Odločitve povzetek stanja v 5 vrsticah**; (10) jure.kopac26 po resetu 22. 11. ob 10.00 največ 2 seji, samo Trki #608, sejo zažene opravilo po urniku, Matej za koordinacijo. Varčevanje 11–20: `docs/varcevanje.md`, »Varčevanje 17. 11.«. Zapis partyslo, PR #769 (komentar 6954276035, 17.35).
- **Prevzem:** dogovor 4. 11. 2026, usklajen 5. 11. (`docs/vrsta.md`, »Prevzem zdaj«).

- **Do 10 sej s kodo ob zaostanku s porabo, sicer 2 (18. 11. 2026):** odločitve uporabnika prek Mateja, tabla #382, komentarji 6983068104 (čet 19. 11. ob 4.12), 6983550055 (ob 4.22, popravek točke 2) in 6983921842 (18. 11. ob 19.10, »1–5 vse potrjeno«). Veljavno je po popravku 6983550055: **račun, ki je več kot 5 točk pod ciljem porabe (pravilo »Poraba« v `CLAUDE.md`), ima do 10 sej s kodo hkrati; račun, ki ni v zaostanku, do 2**; ko zaostanek izgine, spet 2. Zdaj sta v zaostanku partyslo (64 %, cilj ~93 %) in biketraveler (15 %, cilj ~46 %). Nadomesti začasne »3 seje do reseta« iz 6983068104 (točka 2) in »biketraveler do reseta 3« iz #769. Meja **6 odprtih tem na račun** ostane (nove seje dokončujejo osnutke, vrsto in novo progo po potrditvi seznama; nove teme samo do 6). Fizika vožnje ostane nespremenjena, več agentov samo za trke. Račun ob prvem branju odgovori v eni vrstici (koliko sej, kateri model, katera tema).
- **Težje delo na Fable 5.2 (18. 11. 2026):** 6983068104 (točka 3) in 6983550055: težje delo (npr. Trki #608, grafika #763 Realizem G; ne kratki popravki testov) teče na Fable 5.2, dokler je Fable več kot 5 točk pod vsemi modeli ali dokler ni blizu 100 %. biketraveler: Fable 15 % / vsi modeli 15 % (Fable naj teče, da se poraba dvigne). partyslo: Matej je v 6983068104 predlagal prosto ponastavitev Fable (glej spodaj: uporabnik jo 18. 11. ni potrdil); seje na Fable 5.2 (grafika, fizika). Weekly ponastavitve ne uporabi, dokler vsi modeli niso ~95 %.
- **18. 11. 2026 ob 19.10 (6983921842), točke 1–3:** (1) partyslo objavi na tabli seznam 17 prog; uporabnik ga potrdi, preden se začne nova proga (nobena nova proga se ne začne pred potrditvijo). (2) **Cromwell (A17)** se začne po potrditvi seznama, v zbirni veji za #756. (3) **#569 in #756 čim prej na `main`** (seja Združevanje); nove proge šele nato, na svežem `main`. Točki 4 in 5 sta zgoraj (do 10 sej ob zaostanku, Fable 5.2, ponastavitev Fable).
- **partyslo: brez proste ponastavitve Fable (18. 11. 2026):** odločitev uporabnika partyslo z dne 18. 11. 2026, dobesedno: »Imamo še Fable na voljo, tako da ni treba, da ponastavim; ko bo zmanjkalo, bo pač zmanjkalo in naslednjič nadaljujemo, ko se resetira.« (sporočilo seje koordinacije partyslo; ni na tabli #382). Račun partyslo prosto ponastavitev Fable ne uporabi; ko Fable zmanjka, težje delo (grafika, fizika) počaka na redni reset. Nadomesti »ob ~95 % uporabi prosto ponastavitev Fable« in točko 1 v 6983068104 (prosta ponastavitev Fable zdaj); ostalo iz 6983068104 in 6983921842 ostane. Kratko tudi v `docs/varcevanje.md`, »Poraba«.
- **Pravila enkrat na dan:** ta zapis je v zbirni veji `pravila/zbirna-17-11` (#769), ker za 18. 11. ni odprtega PR s pravili in #769 še ni na `main`. Skrajšani `CLAUDE.md` iz #778 ima vrstici o številu sej, Porabi in Modelu v drugačni obliki: ob združitvi #778 po #769 se v njem vzame pravilo iz te točke (do 10 sej ob zaostanku, sicer 2; Fable 5.2 za težje delo), brez drugih sprememb pravil.

## Varčevanje z žetoni
- **Varčevanje z žetoni, kakovost ostane:** uporabnik je izbiro »Vse štiri ukrepe« (11. 11. 2026 ob ~00.40) potrdil dobesedno: »Varčevanje z žetoni, kakovost ostane. Naredimo vseh 5 predlogov.« (11. 11. 2026 ponoči, prek Mateja; tabla, komentar 6782506960). Prvi štirje predlogi so ukrepi iz komentarja 6782294421, točka b (predaja pri ~150 tisoč, citati in zgodovina v `docs/`, napor high, tabla 4× na dan); peti so pravila, ki ostanejo: zbirne veje, samo povezani testi, slike samo za odločitve. »Kakovost ostane« pomeni, da napor max ostane za trke, grafiko, težke napake in novo zasnovo (»Seje«, »Model in napor«).
- Odločitve uporabnika 3. 11. 2026 (`zetoni-1` do `zetoni-4`) in pozneje: `docs/varcevanje.md`.
- Odločitev zapiši enkrat v docs (načrt teme), drugje se samo skliči nanjo.
- `tools/proga-podatki.py`: nastavitve v `tools/<id>/config.json`, navodila na vrhu orodja.
- Slike obrezane na bistveno; pri preverjanju grafike 1–2 ključna pogleda namesto serij.
- Kratki izpisi: pri testih beri samo vrstice OK/FAIL (`grep`, `tail`); velike izpise shrani v datoteko (`out_dir`, preusmeritev) in v njej išči.

## Kje je kaj
- `docs/proge-pregled.md` najprej za vprašanja o progah v igri (dolžina, zavitost, kaj je do 60 m ob cesti), šele nato opis proge (odločitev uporabnika 3. 11. 2026).
- Kazalo: po »Na kratko« ime poišči z grepom in preberi samo tisti del. Dokumenti imajo vrstice do ~4.600 znakov.
- Generirani podatki z ogromnimi vrsticami (`js/routes.js` je ena vrstica z 0,4 MB, `assets/maps/`, `maketa-menija/assets/` …) so v `.ignore` (Grep in Glob jih ne vidita, beri jih po poti) in imajo `-diff` (git diff jih ne izpisuje).

## Orodje za napake
- Vsi sklopi so končani; sklopa 0 in 8 ostaneta odložena, dokler uporabnik ne reče drugače.
- Orodje gradi svoj DOM in ne uporablja `tr()`, da ga `tests/lang.test.js` ne zahteva v angleščini.
- V repozitorij ne gredo slike napak, zapiski uporabnika in seznam napak.
- Poročilo `RRA-NAPAKE …` (oblika v načrtu): `s` so metri od štarta, `v_krogu=[…]` so imena iz kode (razlaga v kazalu). Napaka iz starejšega žiga je morda že popravljena: commit žiga najde `node tools/stamp.js --find <žig>`, nato preveri `git log` (`v=lokalno`: igra brez žigov, npr. lokalna).
- Posnetek dirke (`posnetek_<proga>_….rrp`): `node tools/posnetek.mjs <datoteka> [--t <čas>] [--zastavice]` (opis v `tests/README.md`).

## Pred izidom: NEUPORABNO
- Odločitve uporabnika 9. 11. 2026 ob ~21.10 (zbirna veja C, začetek 9. 11. 2026 zvečer; `docs/vrsta.md`, »Načrtovano«): testne proge, pokala »Domači pokal« in »Kratke proge« (»Skrij ju«), vse misije (»Vse misije iz igre«) in nova mapa (»Ne gre v 1.0«).
- Različica 2.0: odločitev uporabnika 9. 11. 2026 ob ~22.30: »nova mapa in misije ter vse kar spada zraven nove mape pusti za kasneje za verzijo 2.0 ta bo izsla sele kasneje, sedaj je prioriteta fizika in grafika« (pri fiziki samo trki, »Seje«).
- **Prelet pred startom v 2.0:** odločitev uporabnika 9. 12. 2026 ob 18.12 prek Mateja (UKAZ 18.12): »Teh preletov pred startom zaenkrat ne rabimo. Pridejo v 2.0. Potrebujemo samo prelete za meni (kamere 1, 2, 3).« Prelet proge pred svežim kronometrom (`def.fly`, `Render.pkFly`) se ne dodaja novim progam; preleti v meniju ostanejo.
- Nove proge tečejo naprej: odločitev uporabnika 9. 11. 2026 ob ~22.47: »Proge tečejo naprej«; partyslo dela nove proge kot doslej, cilj 70 pravih prog do 23. 12. ostane. Po progah partyslo dela grafiko: G Rastje in teren ter predelavo prog (odločitev uporabnika 10. 11. 2026 ob ~22.30 prek Mateja, tabla, komentar 6779831019; razporeditev v `docs/realizem.md`, »Čas in vrsta«).
- Orodje za napake in testni denar (`?denar`, sklop 8) ostaneta do zamrznitve 23. 12. 2026.

## Posebne misije
- **Misije ne gredo v 1.0:** odločitev uporabnika 9. 11. 2026 ob ~21.10: »Vse misije iz igre«; z novo mapo gredo v različico 2.0 (9. 11. 2026 ob ~22.30, zgoraj).
- **Delo ustavljeno:** odločitev uporabnika 9. 11. 2026 ob ~18.40: »zaustavi vse delo ki dela razne misije«. Nobena seja ne začne in ne nadaljuje dela na misijah (nove misije, premik misij s testnih prog, garaže misij na novi mapi, izboljšave misij). Do skritja misije ostanejo, kot so.
- **Na zadnjem mestu, za progami:** odločitev uporabnika 8. 11. 2026 ob 21.25 prek Mateja, tabla, komentar 6726766597, dobesedno: »vse kar je v zvezi z novo mapo, misije itd... naj gre na main kar je ze narejeno. v prihodnje pa gre delo teh stvari na zadnje mesto. tudi za progami«. Kar je narejeno, je na `main` (nova mapa `js/newmap.js` in `js/nvmenu.js`, misije vseh skupin 0–8 s #325). Vrstni red dela vseh treh računov: vse ostalo → nove proge → nova mapa in misije; velja tudi za »Različico 1.0« v `docs/vrsta.md`. Deli drugih PR, ki se dotikajo tudi nove mape (zvoki, avti, sovoznik, analiza kroga), gredo na `main` s svojim PR; nič se ne izreže.
- **Postopek skupin** (`docs/misije.md`: načrt, odločitve, skupine, stanje): vsaka skupina je svoja seja (»Naredi skupino N po docs/misije.md«) in svoja veja (`misije/skupina-<N>`) z enim PR, ki ga seja odpre sama, ko so testi zeleni, in združi sama, ko so zeleni vsi testi na GitHubu.
- Kratki priklopi misij so v `js/newmap.js`, `js/nvmenu.js` in `js/game.js`.

## Verigi prog
- **Gorske proge** (`docs/gorske-proge.md`): načrt, odločitve, podatki OSM in stanje 16 kratkih prog iz 16 držav (4 skozi smučišča, 9 z zanimivostmi ob cesti, 3 dirkališča). Proga 1 je svoja seja; proge 2–16 gredo v 4 skupinah (»Naredi skupino X po docs/gorske-proge.md«), vsaka skupina svoja veja (`gorske-proge/skupina-<X>`) in en PR. Odločitve uporabnika 31. 10. in 1. 11. 2026: vse proge so en sklop; PR gre na `main` brez vprašanja, ko so na GitHubu zeleni vsi testi (združi ga koordinacijska seja), nato se brez vprašanja zažene naslednja proga; uporabnik verigo ustavi z »stop«. Napor je bil: proga 1 max, proge 2–16 xhigh; od 11. 11. 2026 velja »Model in napor« (proge high). Skupni gradniki (žičnice, sneg, živali) so v `js/world-gore.js`, uvoz OSM in višin v `tools/proga-uvoz.mjs`; merilo pasu ~60 m je v načrtu.
- **Nove proge** (`docs/nove-proge.md`): načrt, viri, pravila, Recept in stanje 8 novih prog (Bâlea, Furka, Gudauri, Llogara, Porto Moniz, Yungas, Pau, Ngorongoro). Ostalih prog iz predstavitve »60 kratkih prog« ne delamo (odločitev uporabnika 31. 10. 2026; Ngorongoro, z veliko živalmi, je dodal isti dan). Odločitve uporabnika 31. 10. 2026: proga naj bo čim bolj podobna pravi in grafično čim boljša, v mejah obremenitve telefona in pravne varnosti; viri samo odprti; seje gredo ena za drugo (»Naredi sejo <N><A|B> po docs/nove-proge.md«, model `claude-opus-5-5`, ena seja brez več agentov po odločitvi 10. 11. 2026 ob ~00.57; 9. in 10. 11. `claude-fable-5-2` z besedo »ultracode«), dve seji na progo na veji `nove-proge/<id>`. Seja A odpre PR, seja B ga združi sama, ko so zeleni vsi testi na GitHubu, brez čakanja na preizkus uporabnika na telefonu; nato zažene naslednjo sejo (sama ali prek koordinacijske seje). Verigo ustavi uporabnikov »stop«.

## Promet Južne Amerike
- Odločitev uporabnika 29. 11. 2026 (biketraveler): »Naredi 12 novih vozil, ki se bodo vozila v prometu v državah Južne Amerike, podobna 12 najpopularnejšim vozilom v Južni Ameriki. Vsako vozilo z Opusom v svoji seji. Vozila so v prometu, niso za dirkanje, uporabnik jih ne more izbrati. Detajlno narejena kot KOLIBRI in naj se tudi tako podrobno poškodujejo.« Postopek, vozila in stanje: `docs/promet-juzna-amerika.md`; osnova veja `promet-ja/osnova`, vozila prek zbirne veje `promet-ja/zbirna`.

## Odločitve 4. 12.

Pravila 4. 12. 2026 (seja Pravila, račun jure.kopac26); kratke vrstice so v `CLAUDE.md`.

- **h-01** Združevanje: do 6 pripravljenih PR hkrati na `main`.
- **h-02** golden/perf samo na `main` po združitvi.
- **h-03** novih PR ne odpiramo, dokler je odprtih več kot 100.
- **h-04** največ 15 odprtih PR na račun.
- **h-05** dve seji Združevanje: proge in ostalo.
- **h-06** Združevanje tudi ob 23.30 in 3.30.
- **h-07** posnetki pred/po samo na zbirnih PR, z oznako.
- **h-08** predogled strani samo za zbirne in pripravljene PR.
- **h-09** PR brez lastnika: seznam na kanalih, zapri po 24 h s komentarjem, veja ostane.
- **h-10** ob 5.00 v predaji števec (odprti PR, včeraj na `main`, proge na `main` / 70, napoved datuma); cilj 10 na dan; manj kot 5 na dan dva dni zapored = pomoč Združevanju.
- **p11** namestnik Združevanja je biketraveler, ko Združevanje molči več kot 3 h.
- **p12** golden po progah: naloga za partyslo.
- **p13** osnutke brez commita 14 dni zapremo s komentarjem, veja ostane.
- **p14** pred zagonom vsake seje preveri odprte PR in seje za iste proge (obvezno za vse račune).
- **p15** lokalno `menu.test.mjs` samo za spremenjeno progo; celoten na zbirnih in ponoči.
- **p16** #1468 rok 24 h.
- **p17** podaljšanja Llogara, Dadès, Bâlea, Ella prevzame croatiadata.
- **p18** po resetu 6. 12. druga seja Fable max na ločenem delu trkov (testi in posnetki).
- **p19** `CLAUDE.md` največ 60 vrstic; podrobnosti v razdelku »Pravila iz `CLAUDE.md`« spodaj (dolge vrstice skrajšane, pomen enak).
- **p20** vsako nedeljo po zelenem nočnem krogu oznaka `teden-NN` na `main`.
- **Realizem za vse proge (uporabnik 4. 12. 2026, stran Odločitve realizma):** »Realizem prog - naredi vse predloge«; realizem (`docs/realizem.md`) velja za vse nezamrznjene proge, ne samo za 15; izbrani predlogi: zvestoba (orodje in opozorilni test), presek ceste, sonce na jugu, plastni rob, žive meje in zidovi, sledi gume, oprema dirkališč, snežne zaplate; višinski modeli (21 prog) in kamnina (Sentinel-2) čakajo na razširitev omrežja. Samo po virih; fizika vožnje, potek in dolžina prog ostanejo.
- **Meja vsebine 1.0 (uporabnik 4. 12. 2026):** »Zaenkrat ne delamo vec novih prog in novih avtov. 45 avtov in 70 prog naj bo meja«; novih prog in avtov ne začenjamo, obstoječe se posodablja (realizem); nadomesti cilj 50 avtov.
- **Začeti avti (uporabnik 4. 12. 2026, 19.25):** »Dokončaj še vse avtomobile, ki so načeti, ne glede na to, koliko je omejitev. Ne začenjaj novih, samo dokončaj načete.« Začetih 13 avtov v 7 PR (#685, #1276, #1278, #1293, #1302, #1501, #1502) dokončamo, čeprav preseže mejo 45; novih avtov ne začenjamo.
- **Prenos #1327 (1.–2. 12.)**: v to vejo spojeni O-1-14/15/28/32, O-2-1/2/13–16, V16, `docs/lastniki.md`, `docs/zaloga.md`, predloga PR; pri nasprotju velja 4. 12. (obrazec 25 h /143). Odprto za Mateja: (1) ~~meja sej 30/2 (O-2-2) ali 10/2 iz vrstice 4. 12.~~ rešeno: 30 (uporabnik 4. 12., spodaj); (2) števec h-10 »proge na `main` / 70« proti O-1-14 (obstoječe proge, posodobljene); (3) h-03 (nad 100) proti O-2-13 (cilj pod 80); (4) skrajšanje na ~20 pravil (#1378) nadomešča p19 (največ 60 vrstic).

## Pravila iz `CLAUDE.md`: celotno besedilo (stanje 17. 11. 2026)

Besedilo pravil pred skrajšanjem `CLAUDE.md` na polovico (točka 17, odločitev uporabnika 17. 11. 2026 ob 17.05, komentar 6953506391); pravila se niso spremenila, `CLAUDE.md` ima kratko obliko in sklic sem. Razdelki so enaki kot v `CLAUDE.md`.

### Proge
- **Vse ceste vsaj 9 m** (odločitev uporabnika 25. 12. 2026): vsaka živa proga ima cesto povsod široko najmanj 9 m (`halfWidth` in `widths` ≥ 4,5), tudi kjer je resnična ožja; zamrznjene proge (`test`, `pending`) se ne spreminjajo. Izjema Harju: »Proga gre kasneje v izbris zato teh prog ne urejamo« (uporabnik, 25. 12. 2026). Hiva pri vzhodnih vratih: »Cesta 9 m, proga se tam premakne za približno 1,5 m v levo«; izvedeno 2 m, ker je pri 1,6 m noga vogalnega stolpa vrat še segala 0,2 m na asfalt. Varuje `tests/sirina-cest.test.js`.
- Ime »Kraj, Država« (država v slovenščini; kraj = zemljepisno ime, ne dirkališče, prireditev ali podjetje): `js/tracks/<id>.js`, `js/lang.js`, `README.md`, `docs/proge/`, `docs/igra.md`.
- **O-6-3 Cilj porabe: 100 % 24 h pred resetom, vsi računi** (Matej, 6. 12. 2026 ob ~13.00, klepet koordinacije jure.kopac26, dobesedno »Ne pozabi cilj je na vseh ravunih da pridemo do 100% porabe 24h pred resetom«): cilj = 100 × ure od reseta / 144 (168 h − 24 h). Pod ciljem do 30 sej s kodo hkrati, nad ciljem nobene nove (O-6-1); 30 je zgornja meja, ne cilj; tekočih sej ne ustavljaj. Nadomešča 25 h /143 (4. 12.).
- **O-6-2 Zamrznjene proge niso na seznamih urejanja** (odločitev uporabnika 6. 12. 2026 ob ~12.40, dobesedno: »Preveri vse proge ki so zamrznene, in jih odstrani iz seznama urejanja. Teh prog se ne ureja bodi pozoren da ne delamo tega in izgubljamo tokene po nepotrebnem«): proge s `test: true` ali `pending: true` so odstranjene iz `docs/realizem.md`, `docs/dodelava-prog.md` in `docs/vrsta.md`; nobena seja jih ne ureja, ocenjuje ali zanje odpira PR. Pred zagonom seje za progo preveri `js/tracks/<id>.js` na `main`. Stanje 6. 12. (46): baldy, bangsaen, beartooth, bigsur, cpalace, dades, detroit, espinazo, gora, gozd, greatalpine, grom, hafit, haivan, hotham, irishtown, iroha, jezero, kudowa, london, longford, longyearbyen, marrakesh, maunakea, medvode, moki, monaco, monterey, mountbuller, mulholland, newcastle, ouninpohja, palomar, rio, riverside, riviera, sani, sogeri, suzuka, toronto, toskana, townsville, troisrivieres, uncompahgre, vrsic, zurich. Jezero in Toskana morata še delovati (samo popravek, če se pokvarita).
- **Zamrznjene** do izbrisa pred izidom (1. 1. 2027, O-8-1; prej 23. 12. 2026) oz. izbire: testne (`test: true`) in na odločanju (`pending: true`); nobena seja jih ne spreminja (varovalo `tests/testne-proge.test.js`; `--dovoli` samo ob izrecni prošnji uporabnika). Urejaj samo prave proge. Delovati morata Jezero (privzeta proga, avtošola, testi) in Toskana. Testi čez vse proge testne preskočijo; za slike pred/po vzemi Spa, Belgija.
- Iz države samo **ena** nova proga, preveri `docs/proge-po-drzavah.md` (tudi v odprtih PR); dve ali več brez izbire = na odločanju. Sever (Norveška, Švedska, Danska, Finska): zima; finska je Koli.
- Nova proga: 1–5 km, ovinkasta, zanimivosti do 60 m ob cesti, seznam potrdi uporabnik; **izletna cona**: ograja, zid, hiše ali prepad do ~3 m od asfalta na več kot pol dolžine = se ne začne (izjema mestne proge in 4 proge s prepadom, 13. 11.: Kali Gandaki, Musandam, Limalimo, Darvaz, z ograjo na strani prepada). Padec čez rob samo na Killarju.
- **Nove proge se ne začenjajo več** (O-1-14, Matej, 1. 12. 2026, komentarji na #1160–#1163): začete dokončamo, zdaj posodabljamo obstoječe proge (vsaka svoja raziskava in značaj, po virih); `dodelava/*` zberi na eno stran Odločitve s sliko prej/potem (en »ok«), nato na `main` po eno. Dokončane PR novih prog združuje seja Združevanje po eno.
- **Verigi prog** (`docs/gorske-proge.md`, `docs/nove-proge.md`) sta ustavljeni (O-1-14, 1. 12. 2026; prej PR verige na `main` brez vprašanja ob zelenih testih). OSM prek `api.openstreetmap.org/api/0.6/map?bbox=…`.
- **Avti** (O-1-15, Matej, 1. 12. 2026): novih avtov ne začenjamo; dokončamo začete (#1302), nato samo izboljšave obstoječih.
- Cilj 1.0: **obstoječe proge, posodobljene** (O-1-14, 1. 12. 2026; prej 70 pravih prog), **50 avtov** (preseženo: avtov ne dodajamo več, O-13-1); do 1. 1. 2027 (O-8-1; prej 23. 12. 2026); 15. 1. 2027 kandidat; 1. 2. 2027 izid.

### Grafika
- Samo kamera **za avtom** (`chase`), pokonci in ležeče; ne dodajaj kamer. Grafika za to kamero; česar ni videti, poenostavi. Gledalcev čim manj (`fewFans`).
- Obremenitev: do ~300 klicev risanja in ~900 tisoč oglišč (`tests/golden/perf.json`); ne povečuj drugim progam. V gneči (≥12 avtov) ločljivost ne pod ×0,8 (O-1-13, 1. 12. 2026).
- Realizem (`docs/realizem.md`): paketi samo na 15 pravih prog; poškodbe samo videz, odtrgano kolo = konec dirke.
- **Vse kot v resnici, nič izmišljenega**: stavbe, poti do hiš, ceste, predmeti in proge samo po virih (OSM, javni višinski modeli, javni podatki); česar v virih ni, se ne doda.
- **Vidne barve avtov**: nobenih črnih ali zelo temnih (novi avti, privzete barve, tekmeci, promet); barva, ki jo igralec izbere v garaži, ostane.
- Odločitve za grafiko in meni: 2–3 možnosti s slikami naenkrat, en »ok«. Grafika in fizika pred `main`: slike zdaj in potem. Grafika (S, G) enkrat na progo, šele ko je na `main`.

### Pravna varnost
- Samo zemljepisna imena; brez logotipov, podjetij, lokalov, sponzorjev, prireditev, znamk avtov; **nikoli imen resničnih oseb**. Podatki samo OSM in javni višinski modeli; **nikoli Google Maps, Earth, Street View**. Vir z licenco gre v `README.md`, »Zasluge«.

### Postopek
- Meni (`js/menu.js`): nova proga potrebuje `assets/tracks/<id>.webp` in `<id>-rain.webp`; po spremembi `node tests/browser/menu.test.mjs`, `menu-2.test.mjs`, `menu-3.test.mjs`.
- Žigov (`?v=…`) v repozitoriju ni; po spremembi `node tools/stamp.js --check`. Spoj `main`: `node tools/spoji-main.mjs`. Reference: `npm run golden:update`.
- Commit konča z »Co-Authored-By: Claude <noreply@anthropic.com>« in »Claude-Session: …«; brez imen modelov.
- Lokalno samo `npm run test:related`, uspešnih ne ponavljaj; krog na GitHubu po vrsti spremembe; celoten krog samo na zbirnih vejah in ponoči samo na `main` (ena zbirna veja na temo, en krog, en pregled); če je `main` zjutraj rdeč, ga najprej popravi ena seja, šele nato združevanje (O-1-14, 1. 12. 2026). Nove proge samo prek `tools/proga-podatki.py` in obstoječega vzorca testov.
- PR odpri ob začetku dela kot osnutek; »Ready for review« šele med prvima dvema v `docs/vrsta.md`. **Združevanje vodi seja Združevanje** (po vrsti, svež `main`, zeleni krogi); seja s kodo se ne naroči na PR. Pravila enkrat na dan v en PR.
- Največ 6 odprtih tem (pri 6 nove ne začni, predlagaj, kaj zapreti) in **30 sej s kodo hkrati na račun** (O-1-28, Matej, 1. 12. 2026: »30 naj bo nova zgornja meja«; vsi računi do 30 sej, dokler niso nad ciljem porabe, O-1-27; prej 10 od 16. 11.; 30 je zgornja meja, ne cilj: število določa poraba, kakovost pred hitrostjo; **račun nad pričakovano porabo največ 2**, pod ciljem sme več; biketraveler do reseta 3, tretja je Trki; izjema croatiadata do 20 sej do 22. 11.; jure.kopac26 glej Tabla; dodatne seje najprej vodijo končano delo do `main`); pred zagonom `list_sessions` in odprti PR.
- **Hitri krog CI traja največ 30 minut** (UKAZ 23.40): hitri krog za PR in `main` (O-8-8) ne sme preseči 30 minut.
- **UKAZ 1.45 (Matej, 9. 12. 2026, #1627, komentar 7536135948; izbral vseh 10 predlogov, veljajo takoj):**
  1. **Zaloga z zaklepom:** pred zagonom seje na PR (ali issue) dodaj oznako `v-delu:<račun>`; PR z oznako drugega računa ne jemlji. Partyslo (Združevanje) v dnevni PR s pravili doda tabelo »Zaloga« v `docs/vrsta.md`.
  2. **UKAZ:** vsak ukaz se začne z »UKAZ <ura>« in ima oštevilčene naloge s številkami PR; odgovor: `UKAZ <ura>: tečeš X — <tema>`; ukaz brez odgovora se ob naslednjem urnem preverjanju ponovi.
  3. **Rezervne naloge brez CI**, ko seja čaka: posodobitev lastnih zastarelih osnutkov, raziskava kraja za naslednjo dodelavo, slike za kartice, popravki iz pregleda PR.
  4. **Stalna področja:** biketraveler kariera, grafika, svetovna lestvica in polovica prog; partyslo Združevanje, Trki in polovica prog; croatiadata realizem, garaža, proge po državah.
  5. **Zaloga vsaj 2× preostala poraba:** če nalog zmanjka, javi v pošto »zaloga prazna«; koordinacija Mateja dodeli nove v isti uri, ne šele ob 5.00.
  6. Največ **4 »Ready for review« na račun na dan.
  7. Pred »Ready« lokalno `npm run test:related`; rdeč PR gre iz svežnja ven in ne ustavi drugih.
  8. »Ready« samo za PR **brez sporov z `main`**: vejo pred oznako posodobi seja sama.
  9. CI največ **2 hkratna zagona na račun**; `golden.yml` požene **samo Združevanje**.
  10. **Svežnja ob 5.00 in 17.00** (če je vrsta CI prosta); vprašanja Mateju na kartice v dveh paketih, ob 8.00 in 20.00; med čakanjem na odgovor seja vzame nadomestno nalogo iz zaloge (točka 3).
- Pred združitvijo: spoji svež `main`, povezani testi, zadnji krog na `main` in nočni krog zelena (500 ponovi enkrat); rdeč `main` najprej popravi; po združitvi obvesti seje iz zbirke `cakanje`. PR na istih datotekah gredo drug za drugim; majhne spremembe iste teme v en PR.
- Uporabnikovi popravki: čez dan jih pošilja Mateju, do 5.00 jih zbira, ob 5.00 gredo kot en sveženj v zbirno vejo dneva; »prednost« gre na začetek vrste. »Ok« na predogledu samo za grafiko, trke in meni; drobni popravki gredo na `main` po zelenih testih (`docs/odlocitve.md`, Postopek).
- **Najprej odločitev, nato koda**: proga, meni, grafika ali nova funkcija se začne šele, ko uporabnik potrdi seznam, skico ali sliko na strani Odločitve; pripombe na isti predogled gredo seji v enem sporočilu in se popravijo v enem krogu.

### Seje
- **Nov Matej vsak dan** ob 5.00 s kratko predajo (stari se ustavi; model in napor ostaneta). Velike izpise (`list_sessions`, stanje PR) bere majhen pomočnik in vrne do 5 vrstic; ob 5.00 uporabnik dobi seznam PR s povezavami, po njegovem »ok« PR do `main` pripelje seja Združevanje (`docs/varcevanje.md`, »Manj sklopov 2. del«).
- Ena tema na sejo, samostojno; vprašanja na stran Odločitve (`docs/vprasanja.md`), v pogovoru samo če uporabnik piše v sejo. Ure po ljubljanskem času.
- **Predaja vseh sej (tudi s kodo) pri ~80 tisoč konteksta**; kratka predaja, nova seja, stara se ustavi. Velikih sej ne budi po več kot 1 h mirovanja: nova seja s predajo.
- **Model**: Opus za zasnovo, kodo, proge, meni, popravke (mehanski popravki prog: imena, oznake, slike za meni, dokumenti na Sonnetu); Fable 5.2 za grafiko in fiziko; **Trki samo Fable 5.2** (ko je porabljen, počakajo). **Rutina (koordinacija, Združevanje, obvestila, zbiranje) samo Haiku/Sonnet.** Spori, dokumenti, vrsta in Združevanje: Sonnet, napor medium. Modela in napora sredi seje ne menjaj. Napor high, max samo za trke, grafiko, težke napake, zasnovo. **Varčuj Fable na partyslo, biketraveler, croatiadata** (O-1-11, Matej, 1. 12. 2026): novih Fable sej ni, razen za zatikanje igre z več avtomobili (gneča #1319), dokler ni rešeno; tekoče končajo korak s commitom in predajo.
- **Več agentov samo za trke**: do 5 agentov, preverjanje z več agenti **enkrat**, na koncu teme pred `main`; vmes in drugje en agent. Tok teče **v kosih** (agent do ~30 min, največ 2 hkrati, najdbe sproti v commit; prekinjen tok se ne ponovi enak): `docs/varcevanje.md`, »Tokovi v kosih«.
- **Poraba 100 % 24 h pred iztekom** (vsi računi; O-6-3, 6. 12.; 4.–6. 12. je veljalo 25 h /143; cilj = 100 % × ure od reseta / 144; `docs/varcevanje.md`, »Poraba«): več kot 5 točk pod ciljem seje dodajaj (največ 30), do 5 točk 2, nad ciljem nobene nove (O-1-28, O-2-2; uporabnik 4. 12.: »30 je zgornja meja«, spodaj).
- **30 je zgornja meja (uporabnik 4. 12. 2026 ob ~11.25, klepet koordinacije croatiadata):** dobesedno »Spremeni da je 30 zgorna meja«. Potrdi O-1-28 in O-2-2: zgornja meja sej s kodo hkrati na račun je **30** (ne 10); stara vrstica »največ 10« ne velja več. Pogoji porabe ostanejo (več kot 5 točk pod ciljem do 30, do 5 točk 2, nad ciljem nobene nove); 30 je meja, ne cilj; kakovost in varčevanje ostaneta.
- **Seje pod ciljem porabe (O-2-2, Matej, 2. 12. 2026 ob 8.15, koordinacija jure.kopac26; objavljeno v #1160):** račun, ki je **več kot 5 točk pod ciljem porabe**, sme imeti do **30** sej s kodo hkrati (prej do 10); **do 5 točk pod ciljem** ostaneta 2; **nad ciljem** nobene nove. 30 je zgornja meja, ne cilj. Posodobljeno v `CLAUDE.md`, »Postopek« in »Seje«.
- **Odprte teme pri računih z do 30 sejami (V16, Matej, 2. 12. 2026, koordinacija jure.kopac26):** pri računih, ki smejo imeti do 30 sej s kodo (več kot 5 točk pod ciljem porabe, O-2-2), se omejitev 6 odprtih tem dvigne. Številka še ni potrjena: **predlog 10** (privzeto), Matej jo potrdi ali spremeni na strani Odločitve; do potrditve velja 10 samo za take račune, sicer ostane 6.
- **Varčevanje 2. 12.** (O-1-32, Matej, 2. 12. 2026 ob ~1.20: »1-5, 7, 9, 10«; 6 in 8 ne): ena tema, ena seja; lokalni testi do 20 min, brskalniški v CI; nestabilni testi najprej (#1083); veja nad 3 dni se razdeli; golden samo v Actions (`golden.yml`, #1328); predloga poziva; ponedeljska lestvica 5 najdražjih sej; iskanje in veliki izpisi prek podagenta. Podrobnosti: `docs/varcevanje.md`, »Varčevanje 2. 12.«.
- **Varčevanje s sejami** (17. 11., `docs/varcevanje.md`, »Varčevanje 17. 11.«): koordinacija ob branju table ustavi sejo, ki 2 h ni commitala ali se ponavlja pri povzemanju, in začne svežo s predajo; ob zagonu preveri model in napor (Fable samo trki in grafika, Sonnet združevanje, spori, dokumenti, Haiku obvestila, max samo trki); tabla samo novi komentarji (`since=`); sveže male seje s predajo namesto zbujanja starih velikih; brez preverjanja v zanki (na teste `subscribe_pr_activity`, drugače zbirka `cakanje`).
- **Fizika vožnje se ne spreminja** (samo trki; izjemi po »ok« na predogledu: »Dež in sneg« in #605, hitrejši tekmeci na Super težki in Težki, `docs/odlocitve.md`; #605 tudi v 1.0 in na `main` prednostno, 17. 11.): avto brez dotika vozi enako.
- Čakanje: na teste `subscribe_pr_activity`; drugo v zbirko `cakanje`; brez `sleep`.

### Tabla (issue #2098) in račun
- Račune imenuj **biketraveler**, **jure.kopac26**, **partyslo**, **croatiadata** (nikoli polnega emaila). Tabla se bere **2× na dan** (biketraveler 6.15 in 18.15, partyslo 7.15 in 19.15, jure.kopac26 8.15 in 20.15; croatiadata 4×: 2.15, 8.15, 14.15, 20.15, od 17. 11. tudi branja jure.kopac26), majhna sveža seja; **koordinacija partyslo vsak dan ob 21.00 napiše na stran Odločitve povzetek stanja v 5 vrsticah**; komentar konča z nogo `---` / `_Generated by [Claude Code](https://claude.ai/code)_`.
- **Matejeve odločitve** (komentar »Matej (jure.kopac26)«, lastnik OWNER) izvede koordinacija računa in odgovori v eni vrstici.
- **jure.kopac26** po resetu v nedeljo 22. 11. ob 10.00 teče **največ 2 seji, samo Trki #608** (Fable, max, usklajeno z biketravelerjem na tabli); sejo zažene opravilo po urniku, Matej ostane za koordinacijo (do takrat brez sej s kodo, opravila po urniku izklopljena; to nadomesti vpis »brez sej s kodo« in pravilo desetih sej z 16. 11. za ta račun). Ostalo delo računa so prevzeli drugi računi (partyslo: Združevanje PR jure.kopac26 in proge, biketraveler: #569 pred Trki, grafika in fizika, croatiadata: #679, #663, #688, #672, #657, #666); `docs/odlocitve.md`, Tabla.
- **Proge gredo na `main` čim prej** (od 16. 11.; vse pripravljene proge računa v enem PR, mesto med prvima dvema, ko so pripravljene); za njimi nova mapa in misije (zaustavljene do 2.0). Pred izidom vse nedokončano za gumb **NEUPORABNO**.
- **Prednost: fizika (trki) in grafika** (biketraveler, jure.kopac26 samo Trki #608); partyslo od 16. 11. tudi grafika (Realizem na pravih progah), novih prog ne začne brez potrjenega seznama; croatiadata nove proge s seznama za 1.0, ena proga na državo (croatiadata ima iste meje: 2 seji s kodo, 6 tem; stran Odločitve 4). **Proge ne po predlogi: vsaka proga svoja raziskava in svoj značaj** (da si niso podobne).

### Kje je kaj
- Orodje za napake (`js/napake.js`): samo slovenščina, sklopa 0 in 8 odložena; slik in seznamov napak ne shranjuj.
- `docs/kazalo.md`: samo »Na kratko«, ostalo z grepom; velikih datotek ne beri v celoti. O progah `docs/proge-pregled.md`. Orodje za napake: `docs/orodje-za-napake.md`.
- Žetoni: odločitve enkrat v docs; slike samo za vprašanja in ob koncu (≤300 KB); opis PR do ~20 vrstic. V `docs/vrsta.md` celica do ~2 stavka, starejše v `docs/arhiv/vrsta-zgodovina.md`.

### Dopolnitve 4. 12. (celotno besedilo skrajšanih vrstic)
- **Model**: Opus za zasnovo, kodo, proge, meni; Fable 5.2 za grafiko in fiziko; Trki samo Fable 5.2; rutina samo Haiku/Sonnet; spori, dokumenti, vrsta, Združevanje Sonnet medium. Modela in napora ne menjaj; max samo trki, grafika, težke napake, zasnova. Težje delo na Fable 5.2, dokler je Fable več kot 5 točk pod vsemi modeli (od 18. 11.).
- **jure.kopac26**: po resetu v nedeljo 22. 11. ob 10.00 največ 2 seji, samo Trki #608 (Fable, max; zažene opravilo po urniku). Delo prevzeli: partyslo Združevanje in proge, biketraveler #569 pred Trki, grafika in fizika, croatiadata #679, #663, #688, #672, #657, #666.
- **Tabla**: croatiadata 2.15, 8.15, 14.15, 20.15; komentar konča z nogo `---` / `_Generated by [Claude Code](https://claude.ai/code)_`; koordinacija partyslo ob 21.00 napiše 5-vrstični povzetek na stran Odločitve.

## Prenos iz zaprtih PR (O-2-12): odločitve 27.–28. 11. 2026

Zgodovina; novejša odločitev je pred starejšo (npr. O-1-28, O-2-2 za število sej nadomestita meje 10 in 30 spodaj).

- **Fable do 100 % (26.–27. 11. 2026):** odločitev uporabnika prek Mateja: tudi Fable vsak račun porabi do 100 % 24 h pred resetom (isti cilj /144 kot vsi modeli). »Reset for free« na partyslo klikne samo uporabnik, ko partyslo javi Fable 100 %.
- **Odločitve 27. 11. 2026 (O-27-1 do O-27-9, Matej na #1160–#1163):** O-27-1 Trki #608 samo partyslo (2 seji Fable ned 29. 11. ob 10.05 na jure.kopac26 za grafiko); O-27-2 #1149 ne gre na `main`, ostane osnutek; O-27-3 Sosnová 7 boksov (#1081); O-27-4 nova kariera Atlas z zemljevidom na biketraveler po PR svetovalca; O-27-5 #1174 najprej slike, nato »ok«; O-27-6 gneča: redkejši koraki oddaljenih tekmecev; O-27-7 gneča: najprej napaka zastoja (do 20 stoječih avtov z LOD), nato manjša razdalja (~30 m) z meritvami na telefonu; **izjema pravila »Fizika vožnje se ne spreminja« samo za tekmece**, fizika igralčevega avta ostane enaka, trki pravilni; O-27-8 **gneča je prva prednost**: z veliko vozili se avto odziva kot v time trialu (merilo: odziv na tipko in najdaljša sličica na telefonu, gneča proti time trialu); lastnik biketraveler (#1176), ko mu zmanjka Fable, prevzame partyslo s predajo; Združevanje da #1069 in #1119 na začetek vrste; O-27-9 kanali, spodaj.
- **Kanali računov (O-27-9, 27. 11. 2026):** kanali #1160 jure.kopac26, #1161 partyslo, #1162 biketraveler, #1163 croatiadata; komentar se začne z »ZA: <račun> · OD: <račun>«. (1) Na kanal se piše samo, ko je kaj narejeno ali čaka odločitev; brez »ni novega« in ponovljenih poročil. (2) En komentar na branje, največ 5 vrstic. (3) Poraba v enem komentarju na #1160 (»Poraba računov«), ki ga vsak račun enkrat na dan uredi v svoji vrstici: vsi modeli, Fable, cilj, ura meritve; trenutnih odstotkov ne zapisuj v repozitorij. (4) Cilj = 100 × ure od reseta / 144, ljubljanski čas. (5) Lastnik teme: `docs/vrsta.md`, »Načrtovano« ali odprti PR; tema z lastnikom se ne začne, prevzem samo s predajo. (6) Slike za »ok« samo na strani Odločitve, enkrat na dan zbrane. (7) Vsaka Matejeva odločitev ima oznako »O-<dan>-<n>«, ki jo računi navajajo v commitih in komentarjih. (8) Prva prednost je zapisana v `CLAUDE.md` in na vrhu `docs/vrsta.md`. (9) Seja, ki čaka PR ali »ok«, se naroči na dogodek in ne bere kanala v zanki; Matej bere #1160 ob 8.55, 12.55, 16.55 in 20.55, nujno se začne z »NUJNO«. (10) partyslo ob 21.00 povzetek dneva v 5 vrsticah (na `main`, čaka »ok«, zataknjeno, poraba, prednost jutri); Matej iz njega uporabniku ponudi odločitve s klikom.
- **O-27-10 (27. 11. 2026, gneča #1176):** manjša razdalja (~30 m) se opusti, ker zastoj poslabša; zastoj se popravi z izklopom redkejšega koraka (`k2: 4`), s testom, meritvijo na telefonu in sliko za »ok«.
- **Koordinacija (O-27-11, 27. 11. 2026):** (1) Koordinacija pred zagonom seje sama na hitro preveri, da delo obstaja (odprti PR, vrsta); seja brez dela se ne zažene. (2) Slike, ki čakajo Matejev »ok«, so zbrane na strani Odločitve, en klik na sliko. (3) Gneča dobi stalen test »101 avto, brez zastoja« (semena 9–11), ki ostane po popravku. (4) PR brez lastnika in brez commita več kot 7 dni: Združevanje ga zapre ali preda; lastnik ga lahko odpre znova. (5) Fable delo (gneča, trki, tovornjaki) do resetov drugih računov dobi partyslo, po vrstnem redu prednosti. (6) Ko partyslo javi Fable 100 %, koordinacija jure.kopac26 Mateju takoj ponudi »Reset for free«. (7) Komentar »Poraba računov« ima stolpec »Seje zdaj«. (8) Predaja v opisu PR: stanje, naslednji korak, ukaz za test, kaj manjka za »ok«. (9) Ob 22.49 koordinacija zapiše tempo prog: proge na `main` brez zamrznjenih proti cilju 70 do 23. 12. (10) Koordinacijska seja jure.kopac26 se vsak dan ob 5.00 zamenja s svežo s predajo.
- **O-27-12 (27. 11. 2026, garaža, barvanje):** po plošči `an_barvanje` (veja `nacrti`) se popravita komora in barva: steklena kletka s stebri in lučkami v novi barvi, kamera od zunaj, brez vodoravnih črt čez zaslon; meglica od zgoraj, streha in zgornji del v novi barvi, rob s kapljicami po bokih navzdol. Ime proge na traku, barvni krogi in izbira avta med barvanjem ostanejo, kot so. Grafika na Fable (partyslo, po gneči); pred »ok« slike pred in potem.
## Pretečeno iz `CLAUDE.md` (27. 11. 2026, O-27-23)
- Pravilo sej (vrstica »Največ 6 odprtih tem«), prej: »(od 18. 11.; 10 je zgornja meja, ne cilj; croatiadata do 20 do 22. 11.; jure.kopac26: Tabla)«.
- Prej: **jure.kopac26**: do reseta brez sej s kodo; po resetu v nedeljo 22. 11. ob 10.00 **največ 2 seji, samo Trki #608** (Fable, max; zažene opravilo po urniku). Delo prevzeli: partyslo Združevanje in proge, biketraveler #569 pred Trki, grafika in fizika, croatiadata #679, #663, #688, #672, #657, #666.
## Odločitve 28. 11. 2026 (Matej, klik v klepetu koordinacije jure.kopac26)
- O-28-16: jure.kopac26 do 10 sej s kodo do sobote 28. 11. ob 10.00; dodelava 6 prog (quezaltepeque, kanaba, aguascalientes, ujarras, hiva, batangas).
- O-28-17: biketraveler do 30 sej, vsaka proga v svoji seji (nadomesti »do 20«, O-27-21). O-28-18: croatiadata do 10 sej Opus. O-28-19: partyslo porabi Fable, reset klikne Matej, brez novih sej Opus.
- O-28-22: gneča nadaljuje s popravki (samo tekmeci, O-27-7); Opus pripravi zdaj, Fable pregleda po resetu (nadomesti O-27-23 v delu »koda gneče samo Fable od 29. 11. 10.05«).
- O-28-24: Giza, Egipt v6 potrjena (10,1 km). O-28-25: seja »Pospravljanje PR in vrste« ustavljena, O-27-22 se ne izvaja (ni PR brez lastnika, starejših od 7 dni).
- O-28-26..32 (predlogi 1–5, 7, 9, 10): pravila v dnevni PR; `docs/dodelava-prog.md` (#1195) na `main`; Fable seje takoj po resetu jure.kopac26 (29. 11. 10.05); seja brez commita 2 h se ustavi; slike gneče pred in po za »ok«; `main` zelen pred resetom; slike menija z vsako novo progo.
- Vpis 22. 11. »jure.kopac26 največ 2 seji, samo Trki #608« je pretekel (Trki #608 samo partyslo, O-27-11).

## Odločitve 28. 11. 2026 (O-28-1 do O-28-49, kanali #1160–#1163; dopolnitev k #1177)
- **O-28-1:** ikona igre je »Svet z robom« (cesta okoli Zemlje, veja `slike/ikone`); predlogi iz #1183 odpadejo. Ostale slike (iskre, zavetrje, barve) kasneje.
- **O-28-2:** kariera: 5 dirk v pokalih na stopnjah (44 dogodkov, 132 zvezdic ostane); izvede partyslo (`docs/kariera-1-0.md`). **O-28-3:** skupina Proge ok (#1095, obcestje ostalih prog, nedeljski pregled 70 prog); **po 15. 12. samo proge in popravki**. **O-28-4:** trki in proces ok.
- **O-28-5, 8, 10, 15, 24 (Giza, Egipt):** izjema od 1–5 km po izbiri uporabnika: **5–10 km**, začetek ob sfingi, vzpon, planota s piramidami, nato ovinkasta pot po mestnih ulicah (ne ravnina); v6 potrjena (10,1 km, mesto 4,6 km).
- **O-28-6, 7, 9, 17 (dodelava prog do ravni Pikes Peak):** vsaka prava proga svoja seja z lastnim graditeljem in raziskavo kraja (lega, podnebje, višina, rastje, kamnina); brez skupne predloge; fizika ostane, meje `tests/golden/perf.json`, samo OSM in javni višinski modeli. Račun izbere proge in jih vpiše v stolpec »Račun« v `docs/dodelava-prog.md`. Do reseta se dodelava dokonča, po resetu pregled grafike. Slike pred/po enkrat na skupino na stran Odločitve (O-28-41 C, O-28-49).
- **O-28-11..14:** croatiadata prevzame dodelavo prog, ki jih biketraveler ni vpisal (izbor in 10 sej na O-28-36, O-28-49); Hot lap #1191 po priporočilih seje; Tuzla #1099 in Lombok #1100 dokonča seja pred resetom, po resetu pregled; #783 čaka #955.
- **O-28-20, 21, 23:** vrsta dela po resetih v `docs/vrsta.md` (#1210); Združevanje združi zelene PR pred resetom; grafi porabe ob branjih na #1160.
- **O-28-36, 37, 49:** croatiadata do 10 sej in biketraveler do 30 sej, ena proga na sejo; pred zagonom preveri odprte PR in veje teme, ob podvajanju ne začne in javi.
- **O-28-38, 40, 48:** partyslo brez novih sej, ostane Trki #608 po »Reset for free«. Združevanje #1096, #791, #788 vodi jure.kopac26; ob dosegu meje porabe preda vrsto (#1096, #791, #788, #1243, #1242, dodelave #1204–#1211) Združevanju partyslo; prevzem potrdi na #1161.
- **O-28-41:** biketraveler do 6 sej na eni zbirni veji dodelave z enim pregledom; 12 PR do zelenih testov, brez novih sprememb prog. Rio do Rastro (#1257): gozd počaka na pregled po resetu. **O-28-45:** zeleni osnutki v vrsto (#1266).

## O-2-13 (2. 12. 2026, Matej)
- **1**: podvojene in zastarele PR zapiramo; cilj manj kot 80 odprtih PR.
- **2**: druga seja Združevanje samo za proge; prva vse drugo.
- **5**: nestabilni testi (#1348) imajo prednost pred novimi funkcijami.
- **6**: CI samodejno zavrne imena modelov v commitih in prepovedane izraze.
- **7**: kratka pravila: `CLAUDE.md` skrajšan na ~20 veljavnih pravil, celotno besedilo ostane tukaj (»Pravila iz `CLAUDE.md`«); predlog v veji `pravila/kratka`, Matej potrdi pred združitvijo.
- **8**: tedenska igralna različica: ob nedeljah povzetek sprememb tedna in poziv Mateju, da igra 15 min; napake v orodje za napake.
- **9**: poraba: račun, ki je ob jutranji meritvi več kot 10 točk pod ciljem, prevzame teme računa nad ciljem; razporedi koordinacija jure.kopac26.

## O-2-14 (2. 12. 2026, Matej)
- **2**: samodejna združitev: Združevanje pregledanemu PR vklopi samodejno združitev (squash); združi ga GitHub ob zelenem CI.
- **3**: CI na vsakem PR z grafiko preveri mejo ~300 klicev risanja / ~900 tisoč oglišč (`tests/golden/perf.json`).
- **4**: ena predloga za seje: skupna pravila v `docs/seje/predloga.md`; prompt seje = tema + sklic na predlogo.
- **5**: opravilo po urniku vsako uro: seje brez commita 2 h arhivira in za temo zažene svežo s predajo (isti model in napor).
- **6**: Trki #608 v 4 mejnikih (4 PR, slike prej/potem), prvi na `main` v enem tednu.
- **7**: CI s telefonskim profilom (upočasnjen procesor, majhen zaslon).
- **8**: nočni krog testov zapiše na #2098 eno vrstico (zeleno ali imena padlih testov).
- **10**: kanali računov #1160–#1163 se ukinejo; vsak račun piše en dnevni komentar na tablo #2098.

## O-2-15 (2. 12. 2026, Matej)
- **1–3**: partyslo (Opus) in biketraveler (Fable) dodata seje do skupaj 30; teme: svoj seznam O-2-12, biketraveler še #480, #685, #605 (AI, dovoljena izjema), #668, #678, #713, #673. biketraveler ustavi Trke #608 in seje na #1344, #1264, #1262 (te so croatiadata; #1262 nadomešča #1371). jure.kopac26 doda 2–3 seje Opus za Združevanje in Perf.

## O-2-16 (2. 12. 2026, Matej)
- **Usklajevanje računov (velja takoj)**: PR ima oznako `v-delu:<račun>`, brez commita 2 h je zaklep prost; proste teme v `docs/zaloga.md`, lastniki v `docs/lastniki.md`; vrstice na tabli začnejo z ZAHTEVA / PREVZEMAM / PREDAJAM / KONČANO in številko PR.
- Opis PR ima razdelek »Predaja« (narejeno, testi, ostane; do 5 vrstic). Vsaka koordinacija ima opravilo na 2 h, ki dopolni seje do meje. Proste teme dobi račun z največ rezerve do cilja; velike teme se razdelijo (ena seja = en PR); ob 5.00 teme dneva razdeli koordinacija jure.kopac26.

## Tapini, medalje (3. 12. 2026, Matej)
- **tapini-medalje = 1** (stran Odločitve, 3. 12.; komentar v PR #1208): časi medalj Tapinija se preračunajo iz avtopilota ×1,02. Izvedeno v `js/tracks/tapini.js` (commit 583dc89): suho 44/47/50 s, dež 46/48/51 s; po podaljšavi na 0,98 km (9. 12., PR #1691) isto pravilo: suho 87/91/98 s, dež 88/92/99 s.

## Odločitve 5. 12. 2026 (Matej potrdil 10 predlogov »za delo brez podvajanja in z manj žetoni«)

### O-2-17: pravila dela (seja Pravila, račun jure.kopac26; kratke vrstice so v `CLAUDE.md`)
- **1** `CLAUDE.md` skrajšan na ~40 vrstic (37). Datirane naloge (p16–p20, »4. 12.«) in imena računov pri nalogah so spodaj (»Prenos iz `CLAUDE.md`«); pomen pravil je enak, nadomešča p19 (največ 60 vrstic).
- **2** `docs/vrsta.md` je edini vir lastništva: ena tema = ena vrstica (račun, veja, PR, stanje); seja vrstico zasede, preden začne. `docs/lastniki.md` in `docs/zaloga.md` nista več vir (nadomešča O-2-16 glede lastnikov; oznaka `v-delu:<račun>` na PR ostane).
- **4** Odločitve enkrat na dan, v eni predstavitvi s slikami in kliki (`docs/vprasanja.md`); nadomešča zbiranje ob 10.30, 14.30 in 23.00.
- **5** Predaja v 5 vrsticah: veja, PR, narejeno, naslednje, odprte odločitve; predloga `docs/predaja.md`, orodje `tools/predaja.mjs --kratko`.
- **6** Model se določi ob zagonu seje: rutina Haiku/Sonnet, težko delo Fable/Opus; modela med sejo ne menjamo.
- **8** Testi v treh ravneh: lokalno povezani (`npm run test:related`); v CI brskalniški; ponoči na `main` celoten krog in golden. Rdeč `main` popravi ena seja.
- **9** Združevanje dvakrat na dan v stalnem oknu: rebase, testi, združitev v paketu. Seje s kodo ne rebasajo in ne spremljajo PR (nadomešča `subscribe_pr_activity` pri sejah s kodo). Ure okna Matej ni določil: privzeto obstoječi 23.30 in 3.30 (h-06); koordinacija jih lahko premakne.
- **10** (**nadomeščeno z O-6-1**, 6. 12.: pod ciljem do 30 sej) Največ 4 teme na račun; nova tema šele, ko je prejšnja na `main`. Od 15. 12. samo proge in popravki (O-28-3). Ker je tema = seja s kodo, to nadomešča zgornjo mejo 30 sej (O-1-28, O-2-2), omejitev 6 odprtih tem in predlog 10 (V16); poraba (cilj ure/143) še odloča, ali račun sme začeti novo temo.
- Številke 3 in 7 predlogov v tej veji niso zapisane (orodja).

### O-2-18: Matejeve odločitve 5. 12. (dobesedno povzete)
- **Izid**: priprava po 23. 12.
- **Play**: testerji že so.
- **Realizem**: potrditev po skupinah s slikami 12. 12.
- **Actions**: če ne teče, na `main` z lokalnimi testi kot doslej.
- **Reset**: v petek partyslo (samo tam je Fable, tam tudi trki).
- **Lestvica**: Cloudflare do 9. 12. (#1391 M1).
- **Trki #608**: nova semena, Medvode izjemoma dovoljen.
- **Tapini**: 46 gledalcev sprejeto.
- **Pikes #1526**: »Ovinek pod vrhom«.

### O-5: Matejeve odločitve 5. 12. (ena vrstica na odločitev; nadomeščajo starejše)
- **O-5-1** Dadès: možnost B, podaljšanje na 7,46 km; zamrznjena proga (`pending: true`) se spremeni samo z `--dovoli dades`.
- **O-5-2** Bâlea: možnost A, podaljšanje ~5 km do slapa. Opomba: veja `proge/balea-podaljsanje` ima 4,96 km do jezera, ne do slapa; odprto vprašanje (predaja).
- **O-5-3** Luanda: brez zidu ob obali (Marginal).
- **O-5-4** #666 promet: ok.
- **O-5-5** #1420 (Telefon: LOD dreves in stavb) se zapre; zapre Združevanje ali Matej, ne seja Pravila.
- **O-5-6** Skupina do 30 sej hkrati na račun (30 je zgornja meja, ne cilj).

### O-6: Matejeve odločitve 6. 12. (nadomeščajo starejše)
- **O-6-1** Seje s kodo hkrati na račun (Matej, 6. 12. 2026 ob ~12.45, klepet koordinacije jure.kopac26, dobesedno »Ce je racun pod ciljem dela do 30sej«): račun **pod ciljem porabe** (cilj = 100 × ure od reseta / 144, O-6-3) sme imeti **do 30** sej s kodo hkrati; **nad ciljem** nobene nove. Pasu »do 5 točk pod ciljem 2 seji« ni več. Nadomešča O-1-28, O-2-2, O-2-17 točko 10 (»največ 4 teme«), O-2-23 in V16. 30 je zgornja meja; tekočih sej zaradi porabe ne ustavljamo; ena proga ali tema = ena seja, pred zagonom preveri odprte PR in veje (brez podvajanja).

### O-8: Matejeve odločitve 8. 12.
O-8-1 in O-8-2 sta prenesena iz #1628 (odločitev uporabnika 22. 12. 2026 ob 0.30, stran Odločitve); O-8-3 (število sej s kodo po porabi) je opuščena, velja O-6-1.
- **O-8-1 Rok 1.0 je 1. 1. 2027** (Matej, 8. 12. 2026; prej 23. 12. 2026): do takrat obstoječe proge posodobljene, nato brez novih funkcij; zamrznitev funkcij in izbris testnih prog se premakneta skupaj z rokom. Kandidat 15. 1. 2027 in izid 1. 2. 2027 ostaneta.
  - **Preseženo:** del »50 avtov do roka«: avtov ne dodajamo več, samo izboljšave obstoječih (O-13-1).
  - Novejši odločitvi ostaneta: od 15. 12. samo proge in popravki (O-28-3, s temami iz O-13-6); vse nezamrznjene proge dosežejo oceno 1 do izida (O-13-5).
- **O-8-2 Novo delo gre v odprti PR teme** (Matej, 8. 12. 2026, klik na strani Odločitve; za nove seje od 9. 12. ob 5.00): seja najprej poišče odprti PR svoje teme (zbirna veja teme ali PR za isto progo) in doda commite tja; nov PR samo, če tema še nima odprtega PR. Na eni veji hkrati piše ena seja (vrstica ZAČETEK v pošti računa je zaklep; poleg nje velja oznaka `v-delu:<račun>`, UKAZ 1.45). **Preseženo:** zbirni PR dodelave prog; zdaj velja ena proga = ena seja = en PR (O-22-2, O-19-4).
- **O-8-8** Hitri krog v CI (Matej 8. 12. 2026): pull request in potisk na `main` poženeta samo povezane teste (`tests/run.js --related --files`), celoten nabor ponoči. 9. 12.: hitri krog na 4 dele (odločitev uporabnika 12.39; matrika v `tests.yml`, deli po času SECS). 11. 12. (#1738): 8 delov, ker 4 deli presežejo 30 min (UKAZ 23.40); ne vračati na 4.

### Prenos iz `CLAUDE.md` (celotno besedilo vrstic, premaknjenih ali skrajšanih 5. 12.)
- **Izletna cona, izjeme**: mestne proge, Kali Gandaki, Musandam, Limalimo, Darvaz (z ograjo na strani prepada, 13. 11.); še Envalira, Tapini, Mapileng, Sa Calobra, Tianmen, O-2-1; Rio do Rastro (14. 12.). Padec čez rob samo Killarney.
- **Verigi prog** (`docs/gorske-proge.md`, `docs/nove-proge.md`) ustavljeni (O-1-14, 1. 12.); avti: novih ne začenjamo, dokončaj začete (#1302), nato samo izboljšave obstoječih (O-1-15). Cilj 1.0: obstoječe proge, posodobljene (prej 70 prog), 45 avtov (meja, 4. 12.; začete avte dokončamo ne glede na mejo).
- **Račun jure.kopac26** (4. 12.): seje s kodo dovoljene po pravilu porabe; Trki #608 samo Fable, max (opravilo po urniku). Delo prevzeli: partyslo Združevanje in proge; biketraveler #569, grafika, fizika; croatiadata #679, #663, #688, #672, #657, #666.
- **Rok in naloge 4. 12.**: #1468 24 h (p16); podaljšanja Llogara, Dadès, Bâlea, Ella croatiadata (p17); po resetu 6. 12. druga seja Fable max za trke (testi, posnetki; p18); golden po progah partyslo (p12); vsako nedeljo po zelenem nočnem krogu oznaka `teden-NN` na `main` (p20). Matej 5. 12.: trke vodi partyslo (urnik v `docs/vrsta.md`).
- **Dodelava prog** (O-28-6): ena prava proga = ena seja z lastno raziskavo kraja; stolpec »Račun« v `docs/dodelava-prog.md`; po 15. 12. samo proge in popravki (O-28-3); Giza 5–10 km (O-28-5). Proge na `main` čim prej; nova mapa in misije do 2.0 zaustavljene; vsaka proga svoja raziskava in značaj.
- **Poraba**: 100 % 24 h pred iztekom, cilj = 100 × ure od reseta / 144 (O-6-3, 6. 12.; 4.–6. 12. 25 h /143). Varčuj Fable (O-1-11): gneča #1319, dokler ni rešeno; težje delo na Fable 5.2, dokler je Fable več kot 5 točk pod vsemi modeli (od 18. 11.).
- **Postopek (skrajšano)**: veja nad 3 dni se razdeli (O-1-32); celoten krog samo na zbirnih vejah (ena na temo, en pregled) in ponoči samo na `main`; `menu.test.mjs` samo za spremenjeno progo (p15); nove proge prek `tools/proga-podatki.py`; »Ready for review« med prvima dvema v `docs/vrsta.md`; Združevanje vodi seja Združevanje; namestnik biketraveler, ko Združevanje molči več kot 3 h (p11); števec ob 5.00 (h-10); varčevanje: deset pravil 22. 11. (`zetoni-5`: zastareli PR, slike enkrat na skupino, vprašanja enkrat na dan).

## O-7-22 (7. 12. 2026, Matej)
- **Cisterna in teža vozil** (izjema od »Fizika vožnje se ne spreminja«): »Popravi fiziko cisterne in prikolice zadaj. Vsa vozila med dirko se mi zdijo, kot da so prelahka, naredi v nastavitvah, da lahko izberem še 3 opcije, da je avto težji, da bo bolje za vozit. Splošnih nastavitev ne spreminjaj, edino če v nastavitvah izberem težji, da se potem nastavitve spremenijo.« Izvedba: veja `fizika/cisterna-teza`; cisterna po virih (`docs/titan-cisterna.md`, »Popravek fizike O-7-22«), nastavitev »Teža vozil« (privzeto »Običajna« = fizika bit za bitom kot prej; 3 težje stopnje za igralca in AI enako).

## UKAZ 18.12 (9. 12. 2026, Matej)

- **Preleti proge pred startom gredo v 2.0**: »Teh preletov pred startom zaenkrat ne rabimo. Pridejo v 2.0. Potrebujemo samo prelete za meni (kamere 1, 2, 3).« Prelet Bathursta pred dirko (en krog, napisi START … CILJ, `pkFly` na zaprti progi) je odstranjen iz #1723; za 2.0 ostane v zgodovini veje `dodelava/bathurst-merilo` (commit e907b30c).

## Odločitve 12. 12. 2026 (Matej, 3.50: »naredi 1–10«; pospešitev združevanja; nadomeščajo starejše)

- **O-12-1** Rdeč `main` ima prednost: popravek (#1740) gre prvi v vsakem oknu Združevanja.
- **O-12-2** Poraba: račun nad ciljem ne začenja novih sej s kodo (O-6-1), okna Združevanja pa tečejo vedno. Združevanje je vedno Sonnet (opravilo brez modela je 12. 12. padlo na omejitvi drugega modela).
- **O-12-3** Združevanje v paketu: več zelenih PR brez skupnih datotek gre v eno integracijsko vejo, en krog CI, nato squash-merge vsakega.
- **O-12-4** Štiri okna na dan: 11.30, 17.30, 23.30 in 3.30; do 10 PR na okno. Nadomešča »do 6 PR, dvakrat na dan« (O-2-17 točka 9, `CLAUDE.md`).
- **O-12-5** Hitra pot: PR samo z `docs/` ali `README.md` gre brez `npm run test:related`; dovolj je zelen CI.
- **O-12-6** Samodejna združitev: Združevanje za posodobljen zelen PR vklopi `auto_merge` (squash) in gre naprej.
- **O-12-7** Golden v svežnju: en zagon `golden.yml` za vse PR, ki čakajo golden, čez dan pred oknom (še vedno samo Združevanje).
- **O-12-8** Konflikte čez dan osveži ena seja Združevanja (priprava), da so PR ob oknu pripravljeni.
- **O-12-9** Nestabilne teste popravljamo, ne preskakujemo.
- **O-12-10** Vrsta Actions: `concurrency` z `cancel-in-progress` po veji za `pull_request`; zastarele zagone prekličemo. Do 10 »Ready for review« na račun na dan; nadomešča UKAZ 1.45 točko 6 (4 na dan).

## Odločitve 13. 12. 2026 (Matej; nadomeščajo starejše)

- **O-13-1** »Avtov ne dodajamo več. Samo upgrejtamo«: odgovor na vprašanje 45 ali 50 avtov (#1302 zaprt). Na `main` je 46 avtov; začetih avtov (dihur, skobec, svizec, mroz, sova, jazbec; #1551, #1583, #1278) ne dokončujemo. Nadomešča »45 avtov (meja; začete dokončamo)«.
- **O-13-2** Prednost imajo trki in gneča.
- **O-13-3** Združevanje in nalaganje na `main` prevzame račun jure.kopac26 (okna 11.30, 17.30, 23.30, 3.30). partyslo ne zaganja sej Združevanje in ne združuje; seje za pripravo (spori, rdeč CI) PR pustijo pripravljene.
- **O-13-4** Začeti progi Stavrovouni, Ciper (#1661) in El Castaño, Venezuela (#1701) se dokončata. Delo prevzame croatiadata (postavki 49 in 50 v `docs/zaloga-croatiadata.md`).
- **O-13-5** »Vse do 1.0 izida«: vse nezamrznjene proge dosežejo oceno 1 (merilo `docs/dodelava-prog.md`) do izida 1.0 (1. 2. 2027), ne samo do 23. 12.
- **O-13-6** »Trki in gneča; 30; avti, promet, avti v garaži to naj bo prioritetno delo«. Vrstni red: 1. rdeč `main`; 2. trki in gneča, 30 ur (#1391, #1595, #1596, #608, #1319, #1192); 3. »vsi avti naj se posodobijo«: vseh 46 avtov na `main` na raven kolibrija (#1077 je del tega), novih avtov ni; 4. izboljšave avtov; 5. promet (#1402) in regije; 6. garaža (#1508, #1514–#1516, #1520, #1556, #1583; pri #1699 najprej odločitev). #1583 je »Zbirka: garaža«: začeti avti iz nje se po O-13-1 odstranijo (zaloga croatiadata, postavke 36–38), garaža in izboljšava kolibri ostaneta. Velja tudi po 15. 12. (nadomešča O-28-3 za te teme). Organizira jure.kopac26 (tabla #382).

## Odločitve 21. 12. 2026 (stran Odločitve; izbris zamrznjenih prog, PR #1756)

- **O-21-1** Izbris zamrznjenih prog (`izbris_obseg_2112`, odgovor A): Zürich ostane, avti ostanejo, kot so.
- **O-21-2** »Vrsic naj ostane zamrznena proga« (`vrsic_osvezitev_2112`): Vršič ni več »Za izbris«; ostane v igri zamrznjen (`test: true`), brez sprememb, z misijo 01. PR #1754 (osvežitev Vršiča) počaka.
- **O-21-3** Finska: ena proga (`finska_ena_proga_2112`, odgovor A, 22. 12. ob 0.04): ostane Koli, Harju v izbris v istem PR; misija 10 (Harju) čaka 2.0. Nadomešča »Harju ostane v igri, dokler Koli ni na `main`«.
- **London ostane** (odločitev uporabnika, 22. 12., po seznamu izbrisa v PR #1756): ostane v igri zamrznjen (`pending: true`), brez sprememb, enak kot na `main`.
- **Osem prog ostane, Giza gre v izbris** (odločitev uporabnika, 22. 12. ob 21.10): v igri ostanejo zamrznjene Dadès, Džebel Hafit, Kudowa-Zdrój, Sogeri, Monako, Rio de Janeiro, Suzuka in Ouninpohja, brez sprememb, enake kot na `main`; izbriše se tudi Giza (nadomešča O-28-33 zanjo).
- Po teh odločitvah PR #1756 izbriše 36 prog (seznam v `docs/igra.md` na vrhu), v igri jih ostane 80; zamrznjene ostanejo Jezero, Toskana, Vršič, Zürich, London in zgornjih osem.

## Odločitve 19. 12. 2026 (uporabnik, 14.06; nadomeščajo starejše)
Urnik oken (del O-19-1) in meja »Ready« (O-19-3) sta medtem nadomeščena z odločitvami 22. 12., zato ju tu ni.
- **O-19-1** Združevanje: v paket gredo najprej PR, ki ne spreminjajo istih datotek; prekrivajoči gredo v naslednje okno. Spor samo v ustvarjenih datotekah se reši z vnovičnim ustvarjanjem (`tools/spoji-main.mjs`, `tools/stamp.js`), ne z ročnim spajanjem. Preklican pregled se enkrat znova zažene.
- **O-19-2** Golden posnetki se ne nosijo v PR. Združevanje jih osveži enkrat po paketu (`golden.yml`). Nadomešča O-12-7 (sveženj čez dan pred oknom).
- **O-19-4** Majhni PR: ena proga ali ena sprememba na PR; README »Zasluge« in golden ne v istem PR s kodo; veje nad 3 dni se razdelijo (O-1-32).
## Odločitve 21. 12. 2026 o progah Lusail in Pembrey (po odločitvi uporabnika)

- **Lusail, širina steze:** izbrano »B · po OSM«: 11,4 m namesto 12 m (mediana tlakovane površine v OSM). Vožnja se zato malo spremeni (PR #1809, delo je v #2056).
- **Pembrey, robniki, pesek in izletne cone:** potrjeno po OSM: peščene izletne cone samo tam, kjer jih ima OSM (drugod trava), robniki vsak na svoji strani. Vpliva na vožnjo (PR #1801, delo je v #2056).

## Odločitve 20. 12. 2026 (uporabnik partyslo; nadomeščajo starejše)

- **O-20-1** »Naredi zdaj. Vseh 10–13 sej. Začni«: šola vožnje se vgradi v igro zdaj (izjema od O-28-3 in O-1-14). Zasnova `maketa-sola/ZASNOVA.md`.
- **O-20-2** »Da«: šola vožnje gre na `main` kot **en zbirni PR** z `koncept/sola-voznje` (izjema od meje 100 odprtih PR); privzeti izgled HUD A.

## Odločitve 22. 12. 2026 (uporabnik potrdil 10 predlogov za več PR na `main`; nadomeščajo starejše)

1. Golden v svežnjih po 5–10 PR (en zagon `golden.yml` za vse v svežnju).
2. Okno Združevanja vsako uro (nadomešča štiri okna na dan, O-12-4).
3. Meja 25 »Ready for review« na račun na dan (nadomešča 10, O-12-10).
4. Deli istega avta (notranjost, mašina, podvozje) gredo v eni integracijski veji.
5. `auto_merge` za zelene PR brez skupnih datotek.
6. Hitri CI samo za en avto ali eno progo.
7. Ena seja vsako uro razrešuje spore v `docs/vrsta.md`.
8. Najprej gredo zeleni PR, ki imajo `main` že spojen.
9. Zastareli osnutki nad 24 h in podvojeni PR se zaprejo, veja ostane.
10. partyslo ima za svoje PR drugo Združevanje (izjema od O-13-3).
11. LEV R ima dvignjeno mejo notranjega bloka: 1660 / Visoki 2190 trikotnikov (odločitev uporabnika; samo ta avto, drugi 1400 / 1750), glej `js/cars/lev.js:118`.

## Odločitve 22. 12. 2026, drugi sklop (po odločitvi uporabnika; nadomeščajo starejše, tudi iz prvega sklopa)

1. Pripravljene PR brez skupnih datotek združujemo v paketih po 5–10 z enim krogom testov.
2. V testih je hkrati največ 10 PR vseh računov, drugi čakajo kot osnutki; vrstni red določa Združevanje.
3. Golden se deli na vzporedne dele po progah (velja šele, ko je #2078 na `main`).
4. Ko se en golden konča, takoj začne naslednji; največ 2 hkrati (nadomešča »sveženj 5.00 in 17.00«, UKAZ 1.45).
5. Seznam testov v `tests/run.js` se sestavi sam iz map (velja šele, ko je #2073 na `main`).
6. Ena seja pregleda odprte PR vseh računov in zapre dokazano podvojene ali že vključene; veje ostanejo.
7. Minas, FSR in trki M2/M3 gredo na konec vrste.
8. »Zaščite« preverjajo končno spremembo in sporočilo združitve namesto starih commitov (že velja, #2075).
9. Vprašanja za uporabnika dvakrat na dan v enem paketu s slikami.

## Odločitve 22. 12. 2026, tretji sklop (po odločitvi uporabnika; nadomeščajo starejše)

- **O-22-1 Meja odprtih PR je 300.** Nad 300 odprtimi novih ne odpiramo. Nadomešča mejo 100; največ 15 na račun in zapiranje zastarelih ostaneta.
- **O-22-2 Proge posodablja partyslo.** partyslo posodablja vse nezamrznjene proge; ena proga = ena seja = en PR. biketraveler in jure.kopac26 ne začenjata novih nalog na progah, dokončata samo začete.
- **O-22-3 Deset pravil za do 30 sej** (meja porabe iz O-6-1 in O-6-3 ostane):
  1. En skupni seznam nalog na #2098, vedno vsaj 40 potrjenih.
  2. Kar je na seznamu, je potrjeno in se začne brez vprašanja.
  3. Število sej se preverja vsakih 10 minut na vseh računih.
  4. Sveža koordinacijska seja na partyslo in biketraveler.
  5. Ena naloga = ena seja, največ eno uro.
  6. Seja sama vzame naslednjo nalogo in jo prej označi na #2098.
  7. Dovoljenja so v začetnem navodilu seje.
  8. Končane seje se takoj arhivirajo.
  9. Neodvisen pregled vsakega PR je stalno delo.
  10. jure.kopac26 dopolni seznam, ko ima račun manj kot 10 prostih nalog.

  Nadomešča »največ 4 teme na račun« (O-2-17; že prej nadomeščeno z O-6-1).
- **O-22-4 Osem novih avtov gre na `main`** kot izjema od O-13-1: MROŽ E, SOVA 55 (#1501), LOS 4x4, MAMUT, NOSOROG MT, SLON MT (#1762), HUDOURNIK 26, SRŠEN 3 (#1302), skupaj v svežnju #2068. Cene so 20 odstotkov nižje. Drugih novih avtov ne začenjamo.
- **O-22-5 Izbris prog (#1756): 35 prog in Giza.** Od prej predvidenih za izbris ostanejo dades, hafit, kudowa, sogeri, monaco, rio, suzuka, ouninpohja in london; Koli ostane. Za Gizo nadomešča O-28-5 in O-28-24.
- **O-22-6 MRAVLJA in Trebević.** MRAVLJA: meja 1750 trikotnikov. Trebević: 78 živali ob progi.

## Odločitve 23. 12. 2026

- **O-23-1 Bolj resnične višine ceste na treh progah (#2058): potrjene vse tri** (izbira A, stran Odločitve, `visine_2058_2312`). Pikes Peak, asfalt in makadam (`pikes`, `pikesg`): prvi kilometer skoraj raven, sredina bolj strma, 4,3 km po štartu 48 m više kot prej, nato kratek spust; cilj ostane pri 440 m. Kanaba: zadnjih 1,25 km do 21 m niže. Vožnja se zato na teh treh progah spremeni; pravila fizike ostanejo enaka. Golden za te tri proge posodobi Združevanje.
## Odločitve 23. 12. 2026, drugi sklop (po odločitvi uporabnika; nadomeščajo starejše)
- **O-23-4 Fizika vožnje.** Nastavitev »Fizika vožnje: Klasična / Nova«. »Klasična« se ne spreminja nikoli, izboljšave gredo samo v »Nova«. Za »Nova« je izbrana možnost C: zavore po masi, prenos teže, pravi oprijem, svoji časi medalj in tekmeci.
- **O-23-5 Izlet na travo ali pesek.** Slabši oprijem po izletu samo v »Nova«, moč »malce«. Sledi gum po izletu: možnost C (močne), v obeh fizikah samo videz.
- **O-23-6 Trki: možnost C** (ograje po materialu, novi trki, spletni trki; doskok po skoku samo v »Nova«). Stoječ ali razbit avto: eno pravilo za vse načine (AIF iz #1932).
- **O-23-7 Izrecne izjeme, ki smejo spremeniti vožnjo na progi:**
  - pesek ob progi Spa in Sepang kot v resnici;
  - pesek ob uvozu v bokse Bathurst po OSM;
  - višine Bâlea (bližje modelu), Izoard in Mombasa (kotanja);
  - lažja prikolica cisterne na Fairy Meadows (12 t) in Svalvogarju (16 t) (#1917, čaka #783).
- **O-23-8 Rjava zemlja Batangas in košena trava Zandvoort.** Oprijem je odločen za ti coni. Po potrditvi uporabnika velja samo v »Nova«; »Klasična« ostane nespremenjena (O-23-20).
- **O-23-9 Proge in videz:**
  - Izoard: zidovi do 4 m.
  - Chapman: greben ob cesti odprt za pogled na morje.
  - Portobelo: 20 hiš več bližje ograji.
  - Luanda: 61 hiš na travi odstranjenih.
  - Ella: zid ostane.
  - Savusavu: obe ograji.
  - Kotor: struga pod mostom poglobljena.
  - El Jem: mošeja na pravem mestu, slamnate strehe odstranjene, kamele ostanejo.
  - Buriram: brez bivolov.
  - Silkeborg in 17 prog: pozimi beli travniki.
  - Senca pod šopi trave: brez.
- **O-23-10 Meje trikotnikov.** HUDOURNIK 26: izjema, zunanja lupina do 1575 trikotnikov, samo za ta avto (uporabnik s klikom 23. 12. ob 4.40). STRELICA: meja 1480. MRAVLJA: meja 1750.
- **O-23-11 Združevanje.** V testih hkrati največ 4 PR (nadomešča 10 iz 22. 12.), svežnji po 8–10 pregledanih PR (nadomešča 5–10). jure.kopac26 združuje zelene PR vseh računov, veliki goldni tečejo ponoči. Meja odprtih PR ostane 300.
- **O-23-12 Pet tovornjakov iz #685 gre v igro** (stran Odločitve: »dokončaj in v igro«): TITAN AVTOVOZ, KRILO VETRNICE, HRAST, LASTOVKA in GASILEC so izjema od O-1-14 in O-13-1. Izjema velja samo za teh pet; drugih novih avtov ne začenjamo. Cene vseh petih so 20 odstotkov nižje (520.000, 560.000, 600.000, 720.000 in 760.000 kovančkov). **Novejša odločitev (1. 1. 2027)**: še 15 odstotkov ceneje (442.000, 476.000, 510.000, 612.000 in 646.000), nagrade v karieri ostanejo enake.
- **Cesta ponoči: možnost B** (stran Odločitve, `noc-berljivost-23-12`). Na odprtih progah svetijo lastni žarometi do približno 60 m naprej, samo v mraku in ponoči. Noč ostane temna, luč sveti naravnost (v ovinku ne zavija), novih uličnih svetilk ni; krožne proge ostanejo, kot so. Koda: `js/render.js`, `farShow` in `farBeam`; slike: `docs/slike/noc-berljivost/`. Odrezani rob snopa pred avtom je ločen popravek (#2248).
- **Meni, štiri vprašanja iz #2243** (veja `popravek/meni-odgovori-2312`):
  - Escape zapre posnetek: enako kot Končaj, v »Posnetek do sem« kot Nazaj v dirko, pri uvodu kot Preskoči. V foto načinu Escape najprej zapre foto, nato posnetek; med risanjem oznake in ob odprtem oknu orodja za napake posnetka ne zapre.
  - Rezultati, telefon ležeče: okvir z najboljšim trenutkom je nižji (z 78 na 50 px, manjša slika), v tabeli je vidna ena vrstica več. Pokonci in na namizju enako. Slika: `docs/slike/meni-2312/odgovori-rezultati.webp`.
  - Trak pri progi: Medium ostane med črtami z manjšimi črkami (13,5 px na zaslonih do 429 px širine), enako »65 %« in ime dirke. Širši zasloni in namizje enako. Slika: `docs/slike/meni-2312/odgovori-trak.webp`.
  - Dvojni naslov »Controls« ostane.
- **Garaža, višina vrat** (veja `popravek/garaza-vrata-390-2312`): zavesa vrat je dvignjena s 3,47 na 3,90 m, da gre visoko krilo pod njo. Običajni pogled v garažo je skoraj enak, vožnja je enaka. Sliki: `docs/slike/garaza-visina-vrat/prej-potem-vrata.webp` in `prej-potem-obicajno.webp`.
- **O-23-14 Table, ki jih avto podre.** Na 21 nezamrznjenih dirkališčih stojijo table znotraj ograje, ob cesti, da jih voznik lahko zbije (uporabnik, 23. 12. 2026: »Te table naj bodo znotraj ograje ob cesti da jih voznik lahko zbije«). Vir navedka: `docs/igra.md` (»Znotraj ograje«), commit 5be2376e5; seznam prog: `BB.loose` v `js/core.js`. Zamrznjene proge ostanejo, kot so.
- **O-23-15 Zadnji odgovori za nočni golden** (uporabnik, 23. 12. 2026 zvečer, stran Odločitve).
  - Portobelo: daljša proga (3,88 km, zlata 1:30, novi rekordi `portobelo2`); ostanejo ograja bliže, hiše iz OSM in dan dirke C.
  - Ghoufi: dan dirke C (polno).
  - Hakone: z živalmi, izjema od pravila »dirkališča brez živali«.
  - Buriram: vseh enajst ustij servisnih cest v enaki sivi kot asfalt.
- **O-23-16 Imena tekmecev: vzdevki.** Vseh 100 tekmecev AI ima izmišljen vzdevek iz ene besede (npr. Plazma, Kometar, Bliskavec), brez priimkov, dobro berljiv v rezultatih in stolpcu časov (po odločitvi uporabnika, 23. 12. 2026 ob 23.24, možnost A). Prve tri črke so pri vsakem druge. Vrstni red voznikov, značaji, avti in potek dirk ostanejo; začeto prvenstvo s starimi imeni se nadaljuje (`Core.nameNow`).
- **O-23-17 Table ob širokih asfaltnih conah.** Po odločitvi uporabnika (23. 12. 2026, možnost B: »Tik ob stezo, na rob asfaltne cone, 2 do 3,5 m od steze; avto, ki tam zapelje široko, jo lahko zadene in zbije«): table 100, 200 in 300 m, ki jih postavi gradnja okolice, stojijo tudi ob asfaltni izletni coni tik ob stezi in ne več pri ograji (prej 14–23 m od steze). Notranji rob table je 1,9 do 3,4 m od asfalta. Velja za Batangas, Lombok, Sakhir, rbring in Quezaltepeque; na Tuzli `tableEnkrat` obe taki tabli izpusti. Koda: `Track.looseBoard` v `js/core.js`.
- **O-23-19 Kildare dobi bokse za postanke** (uporabnik, 26. 11. 2026, #1163, in znova 23. 12. 2026 ob 23.41, stran Odločitve, kartica `boksi-kildare`, možnost B »Z boksi«): 13 boksov, steza ob garažah, ekipe in postanki. Ograja `ograja-916` ostane na izbranem mestu, odpre se samo na uvozu (potrjeno 24. 12. 2026, kartica `kildare-uvoz-boksi`, možnost A »Kot prej«: poskus z odmaknjeno ograjo in krajšim uvozom je razveljavljen). Podrobnosti: `docs/proge/kildare.md`.

## Odločitev 24. 12. 2026: ohranjene proge v meniju (po prošnji uporabnika)

- **Ohranjene zamrznjene proge se izbirajo kot prave**: Monako, Suzuka, Rio, Dadès, Hafit, Kudowa, Sogeri, Ouninpohja in Vršič (odgovor `vrsic-meni` A) so v običajnem meniju (naslov, korak proge, hitri seznam, države, Zemlja, spletna soba; Ouninpohja brez spletne sobe, ker je vožnja na čas tam izključena, `netTracks` v `js/game.js`), brez oznak TEST in PENDING. Datoteke prog in njihove oznake `test` ter `pending` ostanejo, zato v kariero, pokale in prvenstva ne gredo. London (#1753) in Zürich (#1989) sta že pravi progi. Posnetka ovinka (kamera 3) Monako, Suzuka, Rio, Sogeri in Ouninpohja nimajo, ker varovalo zamrznjenih prog ne dovoli novih datotek; kamera pokaže maketo. Vršič nima slike makete; meni pokaže sliko od zgoraj.
- **Vožnja na čas** (odgovor `voznja-na-cas-meni` A): Ouninpohja, Katu-Yaryk, Tapini in Pikes Peak se izbirajo v običajnem meniju kot druge proge, z oznako »Time trial«; dirka na njih je vožnja na čas. Pikes Peak ima z enim dotikom na način tudi »Classic race«.
- **Giza in Harju** sta do izbrisa (#1756) samo za gumbom NEUPORABNO. V karieri ostaneta, kjer sta: pokala »Dolge proge« (Giza) in »Kronometri« (Harju), dogodek »Dvoboj · Giza« in misija 10 (Harju); pred izbrisom jih je treba zamenjati. Kdor ima eno od njiju shranjeno, dobi ob vsakem zagonu prvo pravo progo, tudi dosedanji igralci.
- En skupen seznam: `MENU.ohranjene`, `MENU.izbris` in `MENU.stanje(def)` na koncu `js/menu-data.js` (berejo ga igra, meni, orodja in testi). Slike: `docs/slike/meni-ohranjene-proge/`.

## Odločitve 24. 12. 2026 (po odločitvi uporabnika)

- **London, Anglija, gre na `main`** (#1753). Uporabnik: »Ta podalsan london naj gre na main«. To je izrecna odmrznitev Londona (`pending` odpade) in razveljavi »ne« z 21. 12. 2026. Sprejeta znana odstopanja: ostri obrat s polmerom 12 m, brez mostu Waterloo in spomenika, tri znamenitosti dlje od 60 m od ceste. Crystal Palace ostane na odločanju (`pending: true`).
- **Začetna proga** (`zacetna-proga` = A; #2263): nov igralec začne na progi Chapman's Peak, Južna Afrika. Določena je po imenu (`FIRST` v `js/game.js`), ne več po najkrajši dolžini.

## Odločitve 23. in 24. 12. 2026, tretji sklop (po odločitvi uporabnika)

- **O-23-20 Cone slabšega oprijema** (23. 12. 2026, `oprijem-klasicna` = A): delujejo samo v »Nova« fiziki; »Klasična« ostane nespremenjena.
- **O-23-21 Ujarrás, vozilo ob zapori** (24. 12. 2026, `ujarras-vozilo` = B): bel poltovornjak z modro lučjo, brez oznak.
- **O-23-22 Spa, velika zaslona** (24. 12. 2026, `spa-zasloni` = A): oba velika zaslona ostaneta. Za njun položaj ni vira.
- **O-23-23 Ella, hiše z nizkimi stebri** (24. 12. 2026, `ella-nizki-stebri` = B): zidan podstavek do 5 m.
- **O-23-24 Sakhir, kamele** (24. 12. 2026, `sakhir-kamele`): ostane 32 kamel, samo v pesku.
- **O-23-25 Šipe in deli** (24. 12. 2026): vsa vozila, tudi tovornjaki, cisterne in prometna vozila, dobijo zamenljive dele na ravni KOLIBRIJA. Ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem nova; vse so razbite, preden je avto uničen.
- **O-23-26 24-urni zagon** (24. 12. 2026): zagon vseh treh računov je podaljšan do 25. 12. ob 0.30.
- **O-23-27 Llogara, hiša pri 472 m** (23. 12. 2026, `llogara-hisa-472-2312` = 1; vir: tabla #2098): podstavek dobi videz kamnitega zidu.
- **O-23-28 Llogara, podstavek pri 440 m** (23. 12. 2026, `llogara-podstavek-440` = C; vir: tabla #2098): spodnji del hiše dobi nadstropja po 3 m z okni.
- **O-23-29 Udrtina in šipe pri čelnem trku** (23. 12. 2026, kartica 606 = možnost 2 in počene šipe; vir: tabla #2098): udrtina na čelu je globlja, ob trku poči šipa; nadomešča omejitev, da steklo ostane celo.
- **O-23-30 Proge v meniju** (24. 12. 2026 ob približno 0.55). Prošnja uporabnika, dobesedno: »Sedaj vidim da monaco se vedno ni na izbiro v menu. Giza pa je se vedno na voljo. Katere proge se morajo priti v menu in katere so za izbris. Ali lahko to naredia prioritetno?« Izvedba (tabla #2098): v običajni meni gredo ohranjene proge (monaco, london, suzuka, rio, dades, hafit, kudowa, sogeri, ouninpohja, zurich); giza in harju gresta iz njega in sta do izbrisa samo še za gumbom NEUPORABNO; izbris prog (#1756) gre na `main` takoj za #2263. Vršič, Jezero in Toskana ostanejo, kot so; Vršič čaka na odgovor uporabnika.
- **O-23-31 Podaljšani London gre na `main`** (24. 12. 2026 ob približno 1.05, dobesedno: »Ta podalsan london naj gre na main«). London, različica C2 (6,57 km, 2 kroga, #1753), je odmrznjen; to razveljavi »ne« z 21. 12. Odstopanja so s tem sprejeta: obrat s polmerom 12 m, brez mostu Waterloo in spomenika, tri znamenitosti dlje od 60 m. Izvedba: London in Zürich prideta v meni z novima različicama (#1753, #1989), ne s starima.
- **O-23-32 »Nova« fizika zavija kot »Klasična«** (24. 12. 2026): zavijanje v »Nova« naj bo tako kot v »Klasična«; »Klasična« ostane nespremenjena. Dopolnjuje O-23-4.
- **O-23-33 Izoard, parkirišča** (24. 12. 2026, izbira B): ostanejo, kot so zdaj.
- **O-23-34 Canaries, stebri** (24. 12. 2026, izbira A): ostanejo, kot so zdaj.
- **O-23-35 Koror, stranske ceste** (24. 12. 2026, izbira B): podaljšamo jih.
- **O-23-36 Buriram, cesta pri 1606 m** (24. 12. 2026, izbira A): sega do ograje, tam so vrata.
- **O-23-37 Bâlea, rob brežine** (24. 12. 2026, izbira B): rob zabrišemo.
- **O-23-38 Savusavu, dve ulici** (24. 12. 2026, izbira B): dodamo dve ulici; izjema od pravila o križiščih v 150 m.
- **O-23-39 Sa Calobra, skale** (24. 12. 2026, izbira B): razbrazdane skale.
- **O-23-40 Medeu, gozd** (24. 12. 2026, izbira B): mešan gozd do 120 m.
- **O-23-41 Ujarrás, breg** (24. 12. 2026, `ujarras-breg` = B): položnejši breg.
- **O-23-42 Ujarrás, grobnice** (24. 12. 2026, `ujarras-grobnice` = A): ostanejo.
- **O-23-43 Hakone, viadukti** (24. 12. 2026, `hakone-viadukti` = A): narišemo jih.
- **O-23-44 Hakone, nadhod** (24. 12. 2026, `hakone-nadhod` = A): narišemo ga.
- **O-23-45 Chapman's Peak, cestninska postaja** (24. 12. 2026, `chapman-cestninska` = A): ostane.
- **O-23-46 Santo Antão, zid pri 3640 m** (24. 12. 2026, `santoantao-zid-3640` = B): gladek lok.
- **O-23-47 Quezaltepeque, steza** (24. 12. 2026, `quezaltepeque-steza` = B): stezo narišemo, ni vozna.
- **O-23-48 Aguascalientes, tlak** (24. 12. 2026, `aguascalientes-tlak` = B): postopno zoženje.
- **O-23-49 Aguascalientes, črta** (24. 12. 2026, `aguascalientes-crta` = B): gladka krivulja.
- **O-23-50 Grbine na travi** (24. 12. 2026, `trava-grbine` = B; PR #2027): nizke grbine.

## Odločitve 24. 12. 2026, drugi sklop (po odločitvi uporabnika; nadomeščajo starejše)

- **Demo različica:** Monaco, Pikes Peak (asfalt), Zürich in Chapman's Peak. Dodelajo se v več krogih in imajo prednost pred drugimi progami; prva proga za novega igralca je Chapman's Peak.
- **Proge v meniju:** Monaco, Hafit, Rio, Ouninpohja in Vršič se smejo posodobiti; Suzuka, Dadès, Kudowa in Sogeri ostanejo zamrznjene, kot so.
- **Monaco:** prava os in višine po OpenStreetMap; ob progi oprema dneva dirke (šotori in rešilec).
- **Rio:** kartodrom se odstrani.
- **Ouninpohja:** višine po viru.
- **Hafit:** razgledišče B. Spust ima en pas, ker je tako v OSM (uporabnik: dva pasova samo, če je tako v resnici).
- **Pikes Peak:** gledalci v skupinah (127 jih je samo v pasu 2700–3450 m), teren ob cesti po javnem višinskem modelu, ponoči malo več lunine svetlobe.
- **Zürich:** stene B, slika menija B, voda kot zdaj.
- **Chapman's Peak:** rjave skale s plastmi, morje in zaliv se vidita.
- **Vse proge:** kjer je ob cesti hrib, ni ograje (niti nevidnega zidu).
- **Makadam:** vse makadamske ceste dobijo relief čez cesto kot Killar (`js/makadam-relief.js`). Izjema od pravila o fiziki velja samo prek podatkov proge (`def.cross`), koda fizike se ne spreminja; nov `recId` in medalje po meritvi.
- **Garaža:** pri vseh vozilih se odprejo vsa vrata in vse šipe, tudi zadnja vrata in okno nad njimi; vsi deli so zamenljivi na vseh vozilih.
- **Poškodbe po dirki:** avto je v garaži in v meniju poškodovan, tudi če dirko zapustiš pred ciljem; avto v meniju je enak avtu v garaži.
- **Šipe:** tudi na avtobusu, tovornjaku in zabojniku počijo in odpadejo.
- **Boksi:** drugi avto počaka za zasedenim mestom.
- **Skupine gledalcev z dejavnostmi:** samo Pikes Peak, Los Caracoles in Bâlea.
- **Proge iz #1356 in #1369:** vseh sedem iz #1356 in vseh šest iz #1369 gre v igro zdaj (izjema od O-1-14 in O-13-1); #1369 ni več nedotakljiv.
- **Bâlea:** podaljšek na 4,96 km.
- **Río Hondo:** drevesa ob progi ostanejo, zeleni pas ob robnikih je gladek.
- **Hakone:** prvi viadukt ostane, doda se drugi pokriti nadhod pri 90 m.

## Odločitve 24. 12. 2026, četrti sklop (po odločitvi uporabnika; zapisi s table)

Zapisano iz komentarjev, ki jih izrecno navajajo kot odločitev ali odgovor uporabnika; številka v oklepaju je komentar na tabli #2098 (kjer piše #2308, na tabli #2308). Zapisano je samo, česar zgornji razdelki še nimajo; kjer poznejši odgovor spremeni prejšnjega, velja poznejši.

### Postopek

- jure.kopac26 od zdaj vodi samo združevanje in pot PR na `main` (CI, golden, odpiranje in zapiranje PR); vse drugo delo prevzameta biketraveler in partyslo, novih sej s kodo jure ne zaganja (#2308, 8032451348).
- Kdo združuje ob meji računa: za zdaj samo jure.kopac26; drug račun prevzame šele po objavi »PREDAJA ZDRUŽEVANJA« ali ko to uporabnik sam pove v njegovi seji. partyslo (rezerva biketraveler) je v komentarju predlog (#2308, 8032619487).
- Menjava vseh delov na vseh vozilih v garaži gre med prvimi na `main` (8016387709).
- #1275 se zapre, ko je #1756 na `main` (`zapri-1275` 1; 8011174178).

### Garaža, vozila in deli

- Menjava avta: nič ne odpelje (8016313284); prehod je preliv 0,16 s (C; 8020953443).
- Pogled od spodaj: A, kamera pod dvigalom gleda naravnost navzgor, izbrani del je oranžen, drugi zamenljivi deli modri, seznam delov ob strani (8017599341). Prvi tap takoj odpre meni (B), vlečenje pogleda ne obrača (A; 8020953443).
- Vrata brez dela v trgovini se odprejo namerno (8022204208).
- Dvigalo z dvema rokama se dokonča (8019101960).
- TITAN: ob kliku na motor se cela kabina nagne naprej (8019101960); enak nagib dobijo še CISTERNA, AVTOVOZ in VETRNICA (8021757654).
- MRAVLJA: kamera se samo približa motorju (8019101960), brez pokanja (A; 8020953443).
- PREDSEDNIK: dno gre v notranji del (8019101960); novo mesto turba potrjeno (8019128688); vseh 8 šip je posebej (8018473883).
- MRMOT in ZLATICA: meja notranjega bloka 1420, Visoki 1770 (prej 1400 / 1750), za obloge zadnjih vrat; samo za ti dve vozili (8020953443, 8021413434).
- TIGER: stebriček v barvi karoserije zapre ozek pas do roba vrat (B; 8021223198).
- OSTRI in KUPE X: kupljena dela sta vidna oba (B; 8019074616). KUPE X: zavihek ostane, krilo se dvigne (B), krilo 3 s prtljažnikom s spojlerjem kot pri OSTREM (A). MALI X: antena 30 cm desno (B). KARAVAN: tretja zavorna luč in krilo oba vidna (B; 8020953443).
- FORMULA, LM in TRUCK: gume, zavore in aero se pokažejo v meniju (B). BURJA R7, VIHAR V8 in STRELA EV: deli tudi na dirki (B). FORMULA: pokrov se zapre pred servisom (A). BLISK 30: pokrov cel na tečaju (A). MEDVED: skupna imena anten (A). Opis zajemalke v trgovini ostane (A; 8020953443).
- FORMULA: odloženi pokrov leži na podlogi na tleh (8018473883).
- Karbonska hauba je pri vseh avtih temno siva (`burja-hauba` A; 8017592207).
- Dražji avti imajo dražje nadgradnje; vgradijo se cenejši deli po ceni in videz se spremeni (8019101960). Tudi deli samo za videz so pri dražjih avtih dražji (8021757654).
- Vetrovnik se predvaja ob nakupu delov, ki vplivajo na zrak (8019101960), tudi ob zračnem filtru z zajemalko; oglasi se na koncu vgradnje. Aero 2 ne odklene kompleta RACE (8021757654).

### Šipe, trki in fizika

- Vsa vozila so z vsemi šipami razbita en udarec pred uničenjem, ne z istim udarcem (8018473883).
- ORKAN: ščitnik poči ob drugem večjem trku (B). BURJA R7 in TAIFUN LM dobita narisano zadnje steklo (B), SRŠEN in HUDOURNIK majhen vetrobranski ščitnik (B). Kupeji: pri čelnem trku poči zadnje steklo vedno zadnje (B). LEVK, PEŠČENJAK in GOLJAT: po šipah pokajo žarometi ali ogledala (B). Uničujoč prvi udarec razbije samo šipe na strani udarca (B; 8020953443).
- Promet: vsako pravo okno je svoja šipa (B), pri avtobusu vsako od 16 oken posebej (A), ko je udrtina na `main` (8020953443). Šipe avtobusa, tovornjaka in zabojnika se razbijejo, delci padejo na tla kot pri dirkalnih avtih (8019128688).
- Razbito okno se ne spušča (8021757654).
- Tudi 11 starejših avtov ob trku izgubi kolo (konec dirke; 8019101960); tekmecem odtrgano kolo ostane, pri »Samo videz« je prav tako konec dirke (8021757654). Goreča guma pri »Samo videz« ne vpliva na oprijem (8019101960).
- Potiskanje-manj (veja `trki/potiskanje-manj-2412`): potrjeno. Predrtje in prevračanje sta enaka pri vseh ograjah (8019128688).
- »Nova« fizika se začne šele, ko so trki na `main` (8019101960; začetek po trkih potrjen še s kartico `nova-zacetek`, 8021628628).
- Tekmec, rešen iz zastoja na Tianmenu, se postavi približno 10 m nazaj (`zastoj-tianmen` 1; 8011174178).
- #605: eno število po razredih (A), Chapman linija potrjena (A). Razlika med »super težka« in »težka« je v redu (A; 8020953443).

### Proge

- Boksi za postanke: Sosnová 7 (`boksi-sosnova` B; 8011501309), Kildare 13 (`boksi-kildare` B; 8011684285). Kildare: uvoz v bokse kot prej (A; 8016759304).
- Spa: LOD po mediani treh razdalj in ista meja (`lod-spa-merilo` 1; 8011174178), test 101 po mediani treh dirk (`spa-101-test` A; 8011501309). Elektrėnai: medalje se omilijo. rbring: šotori 2,5 m od poti (8011174178).
- Odgovori s kartic (8016759304): soj žarometov leži na cesti (B); Spa servisne ceste po OSM (B); Sosnová zaplate in Ella krpe z mehkim robom (B); Sepang tribuni na nasipih po zemljevidu (B); Río Hondo nižji šopi trave (B); Hinboun jeklena ograja (B); Katu-Yaryk razbrazdana skala ter manjše in temnejše krpe (B); Mapileng narisana voda (B); Pembrey količke odstranimo, fotografe prestavimo na travo (B); Viñales hiše ostanejo 2–3 etaže (A); Darvaz makadam kot v OSM, novi časi medalj (B).
- Ostane, kot je: Luanda zelen blok, Cusco rumena sredinska črta in drevo, Sakhir table, Ghoufi hiše in votline (8019101960); Envalira, Porto Moniz in Silkeborg kot v veji (8019128688).
- Livingstone: ograja za tirom (A). Atimpoku: dvignjen betonski pločnik na mostu. Ghoufi: preprostejša terasa. Trebević: preprostejše sence dreves (8019101960).
- Sakhir: prod v 4. ovinku tudi slabše drži; Biķernieki: pesek tudi slabše drži (8019101960). Biķernieki: stari pas peska ostane trava, izletne cone se narišejo kot prod (8021757654).
- Misija 10 je Tatev, Armenija (namesto Ujarrása; 8019101960).
- Trebević VISOKA: pod približno 0,9 milijona oglišč (8018473883).
- Llogara: nove sence. Dalbeattie ostane v #1356 (8019128688).
- Popravki po odgovorih s kartic (8019128688): Kågeröd dvorana za ograjo; Portobelo cesta 78 m; Lombok potoček in klinaste izletne cone; Tuzla asfalt do ograje; Koli ožje zeleno jedro in brežina; Krasnahorka stebriček; Kotor zidec in puščice; Tapini strmejši breg; Tianmen rob trka k vznožju zidu; Zandvoort stavba in trije podhodi; Pikes (makadam) brez bele črte; Livorno ograja.
- Krasnahorka: stebriček pri 2680 m stoji ob robu ustja servisne ceste (8019349491). Tianmen: rob trka je ob zidu (8019405747). Tuzla: asfalt notranje servisne ceste pri 3,84–3,87 km sega do vznožja ograje (8019338446).
- Los Caracoles: nevidni zid se odstrani še na 6 odsekih brega brez ograje; avto ob mehki meji zdrsne nazaj na cesto (B; 8021223198).
- Šipka: dodajo se parkirišča (km 3,43, 3,51, 3,59, 4,48, 4,61) in dva zidova iz OSM (A), brez klopi, dovozov in pokopališča (8018875480); manjkajočih 9 m zidu se zgradi z oviro (8021757654).
- Isuna: gozd se razredči po virih. Yahuarcocha: trava slamnato olivna (8021757654).
- Rastro: nočne cestne luči (`rastro-luci-2312` 1, `rastro-razmik-luci-2312` 1; 8020775333), videz potrjen (8021674909).
- Killar v dežju: redkejša megla (`killar-megla-dez` B). Spa: raven zid iz gum (`spa-zid-gume` B; 8017592207).

## Odločitve 27. 12. 2026, videz (po odločitvi uporabnika; stran Odločitve)

- **716 A:** nova svetloba, sence in stik s tlemi veljajo na vseh nezamrznjenih progah, tudi v Monte Carlu, Londonu in na Koliju.
- **717 B:** table na štartu, vmesnih točkah in cilju so platno na vrveh; na dirkališčih jih nosi nosilec z ene strani. (Nadomeščeno 1. 1. 2027: videz »mešano«, zadnji razdelek.)
- **715 A:** novi videz Sakhirja gre na `main`.

## Odločitev 28. 12. 2026, Monaco

- **»Monaco gre v igro«**: proga `monaco` je običajna prava proga (brez `test: true`). Druge zamrznjene proge ostanejo zamrznjene.

## Odločitve 29. 12. 2026, sledi zemlje in oprijem

- **O-29-1 (809 A):** zemlja, ki jo avto odnese na cesto, ima barvo tal, po katerih je vozil (trava zelena, pesek rjav), in zbledi v približno 30 m.
- **O-29-2 (810 A):** v fiziki **Nova** se oprijem po vožnji po zemlji vrne po 30 m ceste (prej 150 m). To je potrjena izjema od pravila »fizika vožnje se ne spreminja«; Klasična ostane enaka.

## Odločitev 30. 12. 2026, izbris gumba NEUPORABNO

- Uporabnik, dobesedno: »sedaj pocasi pripravljamo igro za objavo, in brisemo nepotrebne stvari, zbrisi prosim gumb neuporabno in vse kar je v njem«. Zbrisani so gumb in njegov list, NEW VERSION · TEST 1, posebne misije, meni načinov pod SINGLE RACE in Drag race. Pregon in izločanje ostaneta v spletni sobi. Rekordi misij ostanejo v shrambi igralcev. Zbrisanih je tudi 36 prog iz `Core.IZBRIS` (seznam na vrhu `docs/igra.md`), z njimi seznam sam; v igri jih je 81 (78 na izbiro v meniju). Jezero in Toskana ostaneta samo za teste in povezavo `?proga=`. Shranjena izbrisana proga se zamenja s prvo pravo progo, stari rekordi ostanejo v shrambi.

## Odločitve 30. 12. 2026, vrstica izbire proge

- Uporabnik, dobesedno: »prav tako zbrisi police chase in endless trafic, naj bo samo se opcija clasic race in street race, gumb spremeni tako da se bo videlo katere dve moznosti sta kot preklopni gumb. ce je dirkalisce naj bo vidno da nemores zbrati street race, ce pa je proga ki ni dirkalisce pa naj bo na voljo oboje«. Imeni sta *Closed race* in *Open roads*. Rekordi pobegov in neskončne vožnje ostanejo v shrambi igralcev.
- *Open roads* je na voljo tudi na sklenjenih progah po navadnih cestah: Zürich, London, Monako, Hakone, Hiva Oa in Envalira.
- Uporabnik, dobesedno: »zbrisi build 65% in naj bo namesto tega izbira stevilo krogov«: 1, 2, 3, 5 ali 10. *Race length* v nastavitvah (z vzdržljivostno dirko) je izbrisan.
- Videz vrstice potrjen: način v slogu težavnosti z dvema črticama in ključavnico na dirkališčih, krogi levo od tekmecev, okna ocene ni.

## Odločitve 30. 12. 2026, širina, črte, odmrznjene proge, preleti in garaža (po odločitvi uporabnika)

- **Črte:** »Dodaj tudi crte, vse ceste naj imajo crte«: velja za vse asfaltne ceste. Brez sredinske črte ostanejo Izoard, Kotor ter odseka na Šipki in Sa Calobri, ker je tudi v resnici ni (kartica 870, B), in enosmerni Seul. Brez črt ostanejo makadam, kamnit tlak in sneg na Koli.
- **Ghoufi:** cesta široka 11 m, z robnima in sredinsko črto (kartica 869, A).
- **Odmrznjene so** suzuka, rio, dades, hafit, kudowa, sogeri, ouninpohja in vrsic: smejo se urejati (črte, videz; Kudowa in Sogeri na 9 m). Jezero in Toskana ostaneta zamrznjeni.
- **Preleti kamere 2:** vsi z iste višine in po celi progi; na novo ujarras, eljem, aguascalientes, mapileng, savusavu, isalo, sosnova, monaco, suzuka, ouninpohja in vrsic.
- **Garaža:** kamera se nikoli ne premakne zaradi klika ali barvanja, samo ko jo zavrti uporabnik. Ena razdalja velja za avte, druga za tovornjake (kartica 871, A).

## Odločitev 1. 1. 2027, Montréal: robniki in asfalt ob 8. in 9. ovinku (po odločitvi uporabnika)

- Vprašanje: »Robniki so zdaj narisani samo tam, kjer so v resnici, gume pa jih še čutijo na starih mestih. Pri 8. in 9. ovinku je v resnici ob cesti asfalt, v igri pa večinoma trava.« Uporabnik je izbral: »Da, gume čutijo robnike samo na pravih mestih, ob 8. in 9. ovinku je asfalt z več oprijema.«
- To je potrjena izjema od pravila »fizika vožnje se ne spreminja«, **samo za Montréal in samo v teh dveh točkah**: robniki se čutijo tam, kjer so narisani (16 poti iz OpenStreetMap), pas ob progi 2192–2296 m je asfalt. Potek, širina, zidovi in vse druge proge ostanejo enaki do bita. Meritve prej in potem, časi kroga in spremembe goldna: `docs/proge/montreal.md`, »Robniki in asfalt ob 8. in 9. ovinku«.

## Odločitve 21. 12. 2026 (uporabnik, stran Odločitve)

- **Vreme med dirko, proge** (`vreme_seznam_spor_2112`): »B · naj ostane tako kot je: samo 6 prog«: ploha med dirko (#949) samo na progah Hakone, Nordschleife, Livorno, Caracoles, Tatev in Pikes Peak (odločitev 16. 12., tabla #382). Nadomešča »ok« istega dne na seznam iz `docs/vreme-med-dirko.md`, razdelek 8 (`vreme_seznam_2112`). #1769 (cel dan vremena po urniku) ostane zaprt, veja `vreme/nad-10km` ostane.
- **»Zaščite« pri #949** (`vreme_zascite_2112`): squash-merge s čistim sporočilom kljub rdečemu poslu »Zaščite« (podpisi v petih starih commitih). Velja samo za ta PR in ta posel.

## Odločitve 1. 1. 2027, kariera (po odločitvi uporabnika)

- **Videz kariere (P3c do P3h)** je potrjen: kartice CIRCUIT in drugih prizorišč, slike avtov, okno za izbiro avtov in kapsula *Career*.
- **Napisi kariere so vedno angleški**, kot ves meni, ne glede na nastavitev jezika: kartice, gumbi, vreme, okno za izbiro avtov, kapsula *Career · … · continue*, tudi decimalna pika. Napisi v dirki in v nastavitvah ostanejo po izbranem jeziku.
- **Brezplačni del (P3i)** ima sedem dogodkov: tri CIRCUIT, tri OPEN ROADS in en RALLY. Pragovi stopenj štejejo skupni števec zvezdic (stopnje, CIRCUIT, OPEN ROADS, TRUCK DEPOT in šola); kar je že odprto, ostane odprto.

## Odločitev 1. 1. 2027, videz tabel (po odločitvi uporabnika; nadomešča 717 B)

- **Table »mešano«:** vmesne točke na cestah ostanejo rumeno platno na vrveh; štart na cestah je siv mrežni portal z lučkami, cilj na cestah rdeč napihljiv lok; na dirkališčih gre čez progo mrežni most (štart in cilj na isti črti). Napisi so samo START, CILJ (FINISH) in CP, pri CP še višina. Skupna koda: `js/world-table.js`, preverjanje `tests/table.test.js`.
- **Svoj štart obdržijo** Koli, London in Monako ter stolpni portal na začetku ciljne ravnine na Aguascalientesu; testne proge ostanejo, kot so.
- **Videz je potrjen, napis START na portalu pa večji** (kartica 37): ena rdeča tabla čez portal nad lučkami, 8,8 × 2,2 m, s črkami 1,5 m (na prvotnem platnu 1,3 m, na prvih dveh tablicah ob lučkah 0,5 m). Bere se s 110 m pred črto, lučk ne zakriva in ne sega čez stebra niti na najožji cesti.
