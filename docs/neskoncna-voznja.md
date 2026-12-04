# Neskončna vožnja v prometu (načrt)

**Zdaj (12. 11. 2026):** način je na Bathurstu in treh odprtih cestah z navadnim prometom (Chapman's Peak, Caracoles, Bâlea), z uro, ki jo polni prehitevanje, tremi življenji in mehanskimi poškodbami (razdelek »Promet na odprtih cestah« spodaj; prej »Predelava na krožne proge« in »Izvedba predelave«). Razdelki do »Izvedba (#372 …)« opisujejo prvo različico na odprtih cestah; kar je tam drugače, ne velja več (etape, nasprotni pas, gostota po km, konec samo ob trku).

Novost, ki jo je uporabnik izbral 5. 11. 2026: voziš po odprti cesti ali avtocesti, promet je vse gostejši; točke dobiš za hitrost in tesna prehitevanja; vožnja se konča ob trku; rekord se shrani. Ta dokument je načrt (seja session_01WbgGzro2DxnoL3t84r7MaV, koordinacija »VSE SEJE 2«, račun partyslo). Uporabnik je izbral prave odprte ceste (`neskoncna-1` = 1); **koda je v delu v #372** (osnutek, veja `neskoncna-voznja/koda` na #250), **6. 11. je uporabnik način prestavil na krožne proge** (zaenkrat samo Bathurst, ura, ki jo polniš, težavnost po stopnjah): predelava je narejena 6. 11. (razdelka »Predelava na krožne proge« in »Izvedba predelave«); spodnji opis odprtih cest je opis prve različice.

## Na kratko

- Nov način **Endless traffic** v izbiri načina (Single race). Izbereš odprto cesto in avto, štartaš leteče (~80 km/h), okoli tebe je promet obeh smeri: avti, kombiji, avtobusi in tovornjaki (brez motorjev, kolesarjev in pešcev).
- **Točke**: za hitrost (vsak meter nad 60 km/h, več pri večji hitrosti) in za tesna prehitevanja ali srečanja (manj kot 1 m prostora); zaporedna tesna prehitevanja dvigujejo niz (×2 … ×5).
- **Promet se gosti** s prevoženo razdaljo (+20 % na km, do 4-kratne gostote dvoboja v prometu).
- **Konec ob trku** s prometom ali ob hudem udarcu v ograjo ali steno; dotik brez sunka samo prekine niz.
- **Rekord** za vsako cesto (in fiziko) z lestvico 10 najboljših; najboljši rezultat piše na ploščici načina.
- Priporočena izvedba: na **11 pravih odprtih cestah** igre zunaj ZDA, ki že imajo promet (dvoboj v prometu; ceste ZDA postanejo testne, odločitev uporabnika 5. 11.); ena seja, en pull request, **~12–16 h**. Izmišljena neskončna avtocesta je mogoča, a je nova cesta s pokrajino (~35–50 h).

## Kaj že obstaja in kaj se prekriva

- **Promet na odprtih cestah** (`js/core.js`, razred `Traffic`, komentar »THE OPEN ROAD: TRAFFIC AND PEOPLE«): vozila obeh smeri na svoji polovici ceste (na progah z `def.leftHand` zrcalno), model inteligentnega voznika (razdalja do vozila pred sabo, mirna vožnja do 70 km/h, umik dirkalniku), vozilo po močnem sunku zdrsne in obstane, vozila s konca ceste se vrnejo na začetek izven pogleda (`_recycle`). Mešanico vozil brez kolesarjev in pešcev že zna (`opts.tfCars`, misije). Promet ustvari `Race`, ko je `opts.traffic` ali `opts.police` (dvoboj v prometu, beg pred policijo); vsaka druga dirka ga ne vidi.
- **Dvoboj v prometu** (`'traffic'`, v meniju *Traffic duel*, hitri vstop `nacin=promet`) in **beg pred policijo** (`'police'`) imata vse **19 odprtih cest** (`def.modes` v `js/tracks/<id>.js`). **Ceste ZDA razen Pikes Peaka** (Mount Baldy, Beartooth, Big Sur, Mauna Kea, Moki Dugway, Santa Monica Mountains, Palomar Mountain, Uncompahgre) po odločitvi uporabnika 5. 11. postanejo testne in zamrznjene (#355, račun jure.kopac26), zato je neskončna vožnja veljala za ostalih 11; 5. 11. zvečer gresta v test še Mount Buller (#379) in Sani Pass (odločitev uporabnika, sporočilo VSE SEJE 2), zato velja za **9 cest**: Vršič, Medvode, Great Alpine Road, Mount Hotham, Chapman's Peak, Tianmen, Irohazaka, Rio do Rastro, Los Caracoles. Ceste izbira način sam (`modes` v `js/neskoncna.js`: prava proga s prometom, ne testna), zato proga, ki gre v test, iz načina izpade sama. Nadomestne ceste ni: druge prave proge nimajo prometa (Katu-Jaryk bi ga potreboval kot svojo temo, z dvobojem v prometu in begom pred policijo vred). Rekordi načinov so ločeni (`recKey` v `js/game.js`: `id-traffic@cs` …). Dogodke s ceste (trk, povožen pešec) obdela `roadEvent` v `js/game.js`.
- **Izris prometa** (`js/render.js`, `updateRoad`): en instanciran mesh za vsako vrsto vozila (en klic risanja za vse avte iste vrste), vozila dlje od 250 m se ne rišejo. Gostejši promet zato doda oglišča, klicev risanja skoraj ne.
- **#250 Zabava** (račun partyslo, osnutek, 7. v vrsti; še ni na `main`): način *Ti loviš* (`?nacin=lov`, s policijskim avtom loviš begunca po odprti cesti s prometom), *Single race* dobi šest načinov. Prekrivanje: seznam načinov v meniju (`MODES` v `js/menu.js`, `js/menu-data.js`), priklopi v `js/game.js`, rezultati. Zato **koda neskončne vožnje začne na `main` po #250** in doda sedmi način.
- **Nova mapa** (`js/newmap.js`, NEW VERSION · TEST 1) je zgrajena na Toskani (testna proga, zamrznjena, odide pred objavo); prometa na cesti nima. Ni podlaga za ta način.
- **Sovoznik na cestah** (#340, načrt `docs/sovoznik.md`, račun partyslo): napovedi ovinkov na vseh pravih odprtih cestah. Združljivo: ko sta oba v igri, sovoznik bere tudi v neskončni vožnji (če je vklopljen).
- **Lestvica prijateljev** (#343, načrt `docs/lestvica-prijateljev.md`, račun partyslo): primerja čase (kronometer, dvoboj, policija, krog). Neskončna vožnja ima točke, ne časa; ko sta obe v igri, lahko točke dobijo svoj ključ v izmenjavi rekordov (pozneje, ni v tem delu).
- **Odprti pull requesti** (5. 11. 2026): nihče ne dela točkovanja v prometu ali neskončne vožnje. `js/core.js` spreminjajo še #305 (AI po liniji), #202 (fizika, račun jure.kopac26) in #284 (boksi); razred `Traffic` spreminja samo ta tema. Delo se ne prekriva, spajanje pa je treba uskladiti po vrsti.

## Na kateri cesti (vprašanje `neskoncna-1`)

| Možnost | Kaj | Delo | Za in proti |
|---|---|---|---|
| **1 · Prave odprte ceste (priporočeno)** | 11 odprtih cest igre s prometom zunaj ZDA: od položnih (Great Alpine Road, Mount Hotham: 293–309 °/km; Chapman's Peak, Medvode: 406–448 °/km) do serpentin (Tianmen, Irohazaka, Sani Pass, Rio do Rastro). Dve smeri na dveh pasovih: prehitevaš čez nasprotni pas, ko je prost. | ~12–16 h | Promet, pokrajina in obremenitev že obstajajo in so preverjeni; brez nove proge in brez izjem od pravil; rekord za vsako cesto. Cesta je dolga 2,5–12,3 km, zato potrebuje pravilo za konec ceste (`neskoncna-2`). |
| **2 · Izmišljena neskončna avtocesta** | Nova cesta, ki jo igra sproti gradi pred avtom: 2 + 2 pasova, smeri ločeni z ograjo, blagi ovinki, polja, griči, nadvozi. | ~35–50 h (3–4 seje) | Najbližje zvrsti, res brez konca. Nova pokrajina po kosih (gradnja pred avtom, brisanje za njim), promet z menjavo pasov, nove meritve obremenitve; ime brez kraja je izjema od pravila »Kraj, Država« (resnična avtocesta bi bila nova proga in bi po pravilu »Nove proge so vedno zadnje« čakala). |
| **3 · Oboje** | Najprej prave ceste (korak 1), avtocesta pozneje kot svoj korak. | ~12–16 h + ~35–50 h | Igralno hitro, avtocesta po presoji pozneje (vprašanje znova, ko pride na vrsto). |

## Kako se igra

- **Začetek**: Single race → *Endless traffic* → odprta cesta (seznam samo odprtih cest) → avto (kot pri drugih načinih; vsak avto iz voznega parka). Leteči štart ~120 m po štartni črti pri ~80 km/h, brez tekmecev (`nAI` 0), brez duha, zastav, boksov in policije.
- **Promet**: mešanica vozil brez motorjev, kolesarjev in pešcev (avto 67 %, kombi 17 %, avtobus 7 %, tovornjak 9 %; lastna mešanica ceste brez motorjev, sorazmerno; `Traffic._winPool`), zato nihče ni povožen in ni kazni +5 s. Vozila živijo v **oknu okoli igralca** (od 400 m za njim do 1600 m pred njim): kar ostane zadaj, se vrne naprej, novo vozilo se pojavi vsaj 300 m pred igralcem (dlje od risanja, 250 m) in nikoli na drugem vozilu. Število je tako omejeno (pri 4-kratni gostoti ~60 vozil).
- **Gostota**: na začetku kot v dvoboju (navzgor eno vozilo na ~290 m, navzdol na ~250 m), nato +20 % na vsak prevožen km do 4-kratne (pri 15 km); na zaslonu majhen napis *PROMET ×2,2*.
- **Konec ceste** (`neskoncna-2`, priporočena možnost 1): ~60 m pred ciljem kratka zatemnitev (0,5 s), avto se nadaljuje ~120 m po štartni črti iste ceste z isto hitrostjo, promet v oknu se postavi znova (z gostoto, ki jo je vožnja dosegla; nič v 150 m okoli igralca), točke in niz ostanejo, napis *ODSEK 2*. Svet ostane isti, nalaganja ni. Na enosmerni Irohazaki enako.
- **Trk**: vožnja se konča ob dogodku `'crash'` s prometom (sunek nad 3 m/s, isto merilo kot zdaj), ob udarcu v ograjo ali steno nad mejo (`hitWall`, meja se določi v testih, okoli 6 m/s), ob prevrnitvi ali padcu s ceste (reševanje na cesto). Rahel dotik (manjši sunek, drsenje ob ograji) samo prekine niz. Po trku kamera še ~2 s gleda nesrečo, nato rezultati.
- **Rezultati**: točke, prevožena razdalja, tesna prehitevanja, najdaljši niz, najvišja hitrost, čas; *NOV REKORD!* in lestvica 10 najboljših za to cesto; gumbi *Again* (ista cesta in avto), *Change road*, *Menu*.
- **Pavza**, zvok in vreme kot pri drugih načinih (dež je težji, rekord je skupen).

## Točkovanje (začetne vrednosti; uglasitev med testiranjem)

- **Hitrost**: vsak meter nad 60 km/h da (v − 60) / 40 točke (100 km/h: 1 točka na meter, 140 km/h: 2, 180 km/h: 3). Na 4 km pri ~140 km/h je to ~8.000 točk.
- **Tesno prehitevanje ali srečanje**: ko greš mimo vozila (prehitiš ali srečaš), se izmeri najmanjši bočni prostor med karoserijama. Pod 1,0 m pri vsaj 70 km/h in brez dotika: *TESNO!* +200 × (hitrost / 100 km/h); pod 0,5 m: *ZELO TESNO!* +500 × (hitrost / 100 km/h). Pri prehitevanju mora biti razlika hitrosti vsaj 20 km/h (vožnja ob vozilu ne šteje večkrat).
- **Niz**: tesno prehitevanje v 5 s po prejšnjem dvigne množitelj (×2 … ×5) za bonuse tesnih prehitevanj; 5 s brez novega ali rahel dotik ga ponastavi. Napis *NIZ ×3*.
- **Nasprotni pas** (`neskoncna-3`, priporočena možnost 1): ko je sredina avta več kot 0,5 m čez sredinsko črto (na dvosmerni cesti), so točke za hitrost dvojne; na enosmerni Irohazaki tega ni.
- **Zaslon**: točke velike zgoraj na sredini (pokonci pod zemljevidom, po pravilih postavitve v `docs/igra.md`, »Zgoraj levo« in »Napisi med dirko«), niz in kratki zlati napisi bonusov (*TESNO! +240*) z obstoječim `showMsg`; hitrost kot zdaj.
- **Rekord**: `records.tracks` pod ključem `<id>-endless@<fizika>` (`recKey` z novim načinom): `bestScore` in `board` (10 najboljših: ime, avto, točke, razdalja, tesna prehitevanja, najvišja hitrost, datum). Gre v izvoz profila in samodejne kopije kot drugi rekordi (`js/shramba.js`).

## Meni

- **Izbira načina**: nova ploščica *Endless traffic* (podnapis »Denser and denser traffic on the open road. One crash ends the run.«, oznaka *BEST 48 210* ali *NEW*, slika `assets/menu/mode-endless.webp` s kamere za avtom v prometu, brez HUD-a). V `js/menu.js` gre v `MODES` za *Traffic duel* in v preslikavi `GAME_MODE` / `MENU_MODE` (`endless` ↔ `'endless'`).
- **Izbira proge**: v tem načinu samo odprte ceste (kot pri dvoboju). Način ne zahteva sprememb datotek prog: velja za vsako pravo progo z `'traffic'` v `def.modes` in brez `test` (testne proge, tudi ceste ZDA po #355, ga nimajo; manj sporov z razdelitvijo prog, #319).
- **Hitri vstop**: `index.html?proga=<id>&nacin=neskoncno` (testi in orodja; opis v `tests/README.md`).
- Meni mora delovati pokonci in ležeče (360 × 640, 640 × 360): `node tests/browser/menu.test.mjs`.

## Prevodi

Napisi med vožnjo gredo skozi `tr()` s slovenskim ključem in angleškim prevodom v `js/lang.js` (`tests/lang.test.js` jih preveri): *TESNO!* (CLOSE!), *ZELO TESNO!* (VERY CLOSE!), *NIZ ×{n}* (COMBO ×{n}), *ODSEK {n}* (STAGE {n}), *PROMET ×{x}* (TRAFFIC ×{x}), *TRK! KONEC VOŽNJE* (CRASH! RUN OVER), *TOČKE* (SCORE) in vrstice rezultatov. Meni je v angleščini (ploščica, podnapis, oznaka). Komentator govori samo angleško (odločitev uporabnika 5. 11.: vsi zvoki v angleščini): obstoječi `trafficCrash` ob trku, po želji 2–3 nove angleške vrstice (nov rekord, dolg niz).

## Testi

- **Node `tests/neskoncna.test.js`** (samo Core, simulacija, isto seme): na Vršiču (desna stran, dvosmerna), Chapman's Peak (leva stran) in Irohazaki (enosmerna): gostota raste po razdalji do meje; novo vozilo nikoli bližje kot 300 m pred igralcem in nikoli na drugem; število vozil ostane v oknu; tesna prehitevanja z narisanimi mimovoznimi (0,4 / 0,8 / 1,4 m prostora) dajo prave bonuse; niz se dviga in ponastavi; dotik nad mejo konča vožnjo, rahel dotik samo prekine niz; konec ceste ohrani točke, hitrost in niz; rekord pod `<id>-endless@cs`, lestvica urejena; isto seme da isto vožnjo z avtopilotom (3 km).
- **Brskalniški `tests/browser/neskoncna.test.mjs`**: pot v meniju (Single race → Endless traffic → samo odprte ceste → štart), točke in niz na zaslonu pokonci in ležeče, izsiljen trk → rezultati z rekordom, angleščina.
- **Obstoječi**: `tests/traffic.test.js` in `tests/police.test.js` ostaneta zelena (skupni razred `Traffic`: dvoboj in beg pred policijo se ne spremenita), `tests/lang.test.js`, `tests/browser/menu.test.mjs`, `node tools/stamp.js --check` (nova skripta v `index.html`).
- **Obremenitev**: `perf.test.mjs` dobi meritev neskončne vožnje pri 4-kratni gostoti na Vršiču (najtežja odprta cesta, Kranjska Gora) in na Great Alpine Road; reference drugih prog ostanejo, ker način ne spreminja dirk.
- Pred potiskom `npm run test:related`; celotni nabori na GitHubu v pull requestu.

## Obremenitev telefona

- **Risanje**: promet je instanciran (en klic risanja za vsako vrsto vozila), vozila dlje od 250 m se ne rišejo. Pri 4-kratni gostoti je v 250 m okoli igralca ~15–25 vozil: ocena +0–5 klicev risanja in +100–200 tisoč oglišč glede na dvoboj; pešcev in kolesarjev ni (njihovi meshi ostanejo prazni). Meja proge ostane: do ~300 klicev in ~900 tisoč oglišč (`tests/golden/perf.json`), preveri `perf.test.mjs`. Če bi bilo preveč: pri gostoti nad ×3 vozila 150–250 m daleč brez koles in luči.
- **Računanje**: posodobitev prometa je linearna v številu vozil; okno okoli igralca jo omeji na ~60 vozil (v dvoboju je na 12 km Vršiča zdaj ~130 vozil in koles, zato je neskončna vožnja lažja od dvoboja). Brez novih predmetov v vsakem okviru (ponovna uporaba vozil iz okna).
- Druge proge in načini se ne spremenijo (koda se izvaja samo v načinu `endless`).

## Koraki in ocena ur (možnost 1)

| Korak | Kaj | Ure |
|---|---|---|
| 1 | Jedro (`js/core.js`, razred `Traffic` in `Race`): `opts.endless`, okno vozil, gostota po razdalji, nadaljevanje na začetku ceste, merilo trka, zaznava tesnih prehitevanj in nasprotnega pasu | 4–5 |
| 2 | Točke, niz, zaslon, rezultati in rekordi (nova datoteka `js/neskoncna.js`, kratki priklopi v `js/game.js`, `css/`) | 3–4 |
| 3 | Meni (ploščica, slika načina, izbira cest), hitri vstop, prevodi | 2–3 |
| 4 | Testi (Node, brskalnik, obremenitev), `docs/igra.md` (nov razdelek), `README.md` (Nov meni), `docs/kazalo.md`, `tests/README.md` | 3–4 |
| | **Skupaj** | **12–16** |

- Ena seja (Opus, napor max), ena veja `neskoncna-voznja/koda`, en pull request (osnutek ob začetku dela, nato vrsta po `docs/vrsta.md`).
- **Kdaj**: koda od 5. 11. zvečer v #372 na veji, ki stoji na #250 (uporablja njegove priklope načinov, `Zabava.add`); na `main` gre po #250, pred novimi progami.
- Dodatno po izbiri: `neskoncna-1` 2 ali 3 (avtocesta) +35–50 h v 3–4 sejah (svoj načrt pred kodo); `neskoncna-2` 2 (naslednja prava cesta) +4–6 h; `neskoncna-3` 1 (nasprotni pas) +0,5 h.
- Pozneje po želji (ni v tem delu): dosežki za neskončno vožnjo, denar v karieri za točke, izziv s povezavo (»premagaj moje točke«), policija pri preveliki hitrosti.

## Odločitve

**Nova odločitev uporabnika 6. 11. 2026 (v seji #372) nadomesti `neskoncna-1`–`3`:** neskončna vožnja je samo na **krožnih progah**, kjer ni konca in je zares neskončna; **zaenkrat samo Bathurst, Avstralija**. Pritisk je **ura, ki jo polniš** (na začetku 30 s, tesna prehitevanja in hitrost dodajajo čas, prazna ura je konec). **Težavnost po stopnjah** igre: privzeta srednja je zelo težka (začetnik zdrži ~1 minuto), lahka ~2–3 minute, težka in super težka še hitrejši; rekordi ločeno po stopnji. Odprte ceste način izgubijo. Na strani Odločitve je uporabnik malo prej odgovoril `neskoncna-2` = 3 (konec ceste je cilj) in `neskoncna-3` = 1 (dvojne točke na nasprotnem pasu); odgovora sta prebrana, a ju nadomesti odločitev v seji (na krožni progi ni konca ceste ne nasprotnega pasu). Izvedba: razdelek »Predelava na krožne proge«.

Vprašanja na strani Odločitve 3 (https://claude.ai/artifact/1jxNEJ27WiYpCAw3YbRXEV), odgovore prebere ta seja (`docs/vprasanja.md`, razdelek Odgovor):

- `neskoncna-1` **Cesta**: 1 prave odprte ceste (priporočeno) · 2 izmišljena neskončna avtocesta · 3 oboje (najprej prave ceste). **Izbrano: 1** (uporabnik 5. 11. v pogovoru s koordinacijo VSE SEJE 2; 11 cest zunaj ZDA).
- `neskoncna-2` **Konec ceste**: 1 nadaljuješ na začetku iste ceste (priporočeno) · 2 nadaljuješ na drugi pravi cesti (nalaganje nekaj sekund) · 3 konec ceste je cilj (vožnja se konča z bonusom).
- `neskoncna-3` **Nasprotni pas**: 1 dvojne točke za hitrost na nasprotnem pasu (priporočeno) · 2 samo hitrost in tesna prehitevanja.

Privzeto brez vprašanja (pove načrt; uporabnik lahko spremeni): brez kolesarjev, pešcev, policije in tekmecev; vsak avto iz voznega parka; en rekord na cesto in fiziko (suho in dež skupaj); način v Single race; meje in vrednosti točk se uglasijo med testiranjem.

## Izvedba (#372; kar se razlikuje od načrta zgoraj)

- **Štart**: igrin leteči štart odprtih cest; točke štejejo od štartne črte naprej (`race.flyOn`), ne od ~120 m po njej.
- **Okno prometa**: od 150 m za igralcem (nasproti vozeča 60 m) do 1600 m pred njim; novo vozilo vsaj 300 m pred igralcem po cesti in več kot 260 m zračne razdalje (serpentine), v najdaljšem prostem delu okna, nikoli na drugem vozilu. Vozila so iz zaloge, narejene ob štartu (parkirana, `off`), med vožnjo nič novih predmetov. Mešanica vozil je cestina (`def.traffic.mix`, sicer `EN.mix`), brez kolesarjev in pešcev. Promet je samo na delu ceste, kjer ga ima dvoboj (`def.trafficEnd`: na Medvodah je cesta za tem delom prazna).
- **Nova etapa** (`neskoncna-2` = 1 začasno): 60 m pred ciljem na štartno črto (ne 120 m po njej) z isto hitrostjo, kotom do ceste in odmikom od sredine; zatemnitev 0,7 s; napis **ETAPA n** (ne ODSEK: `ODSEK {0}` je že prevod za `SECTION {0}`).
- **Merilo konca**: dogodek `'crash'` s prometom, ograja nad 6 m/s (`EN.wallEnd`), prevrnitev, padec, dve izgubljeni kolesi. Niz prekine dotik ograje nad 1,5 m/s ali vozila nad 0,5 m/s.
- **Tesna prehitevanja**: prostor se meri prečno na cesto (razlika odmikov od sredine minus polovični širini, zato ga ovinek ne popači), najmanjši, dokler sta vozili vzporedno; točke, ko je vozilo za igralcem.
- **Rekordi**: `bestScore` in `enBoard` (10 najboljših: točke, km, etapa, avto, datum), ne `board`, ker nalagalnik rekordov tam pusti samo vnose s časom.
- **Izzivi ob cesti** so v tem načinu izklopljeni (pozneje po želji).
- **Rezultati**: zaslon rezultatov igre z devetimi vrsticami in lestvico 10 najboljših; gumb *Vozi znova* (ista cesta in avto); kartica proge v meniju pokaže *Best score*. Slika ploščice `assets/menu/mode-endless.webp` je v slogu drugih ploščic (izrezi avtov), ne posnetek s kamere za avtom.
- **Obremenitev** se meri v `tests/browser/neskoncna.test.mjs` (ne v `perf.test.mjs`, ki meri dirke vseh prog): nastavitve meritve `perf.test.mjs`, 4-kratna gostota, šest mest. Meritev vseh 11 cest 5. 11. pri 4-kratni gostoti: Tianmen in Rio do Rastro sta v najbolj obremenjenem trenutku potrebovala do 878 tisoč oglišč (meja 900 tisoč; 40–47 vozil v 250 m na serpentinah), zato se v tem načinu (`js/render.js`, samo pri `race.en`) vozila zunaj senčnega okvira rišejo brez sence (dvojčki mrež, zunaj okvira senca ni vidna) in vozila dlje od 90 m kot nekaj kvadrov (`rdFarGeo`: oblika, barva, okna, temen pas koles; ~100 oglišč namesto 1.500–7.500). Mreže vozil imajo v tem načinu toliko mest, kolikor ima bazen okna vozil zanje (`nf` v `setupRoad`, najmanj kot v dirki): s stalnimi mesti dirke (npr. 8 avtobusov) na Tianmenu pri ×4 do 5 vozil v 250 m ni bilo narisanih (do 12 avtobusov v 90 m in 13 dlje), na Great Alpine Roadu bi lahko manjkal kak nadomestek (pregled kode #372, popravljeno 6. 11.). Zdaj, z vsemi vozili narisanimi: Tianmen 828–834 tisoč (povprečje šestih mest 717–735 tisoč), druge ceste do 776 tisoč (Medvode), klicev risanja največ 216 (Irohazaka). Test meri Vršič, Great Alpine Road in Tianmen in preveri, da so narisana vsa vozila do 250 m in ves bazen hkrati.

## Predelava na krožne proge (odločitev 6. 11.)

Seja #372 je ob ~250 tisoč žetonih predala delo (CLAUDE.md, predaja velike seje); nova seja (session_01WbgGzt4Zu4bAFiVJr5wbzd) ga je 6. 11. naredila na veji `neskoncna-voznja/koda` (#372, osnutek; izvedba spodaj). Kar ostane iz izvedbe na odprtih cestah: okno prometa (`Traffic._winPool`, `_winStep`, `_winSpawn`, `_winFill`), točke, niz, tesna prehitevanja (razdalja ob cesti), zaznavanje trka, zaslon, rezultati, rekordi, ploščica v meniju, prevodi in izris (`render.js`: dvojčki brez sence `tw`, nadomestki `rdFarGeo`, mesta mrež po bazenu `nf`).

Pravila:
- Način samo na Bathurstu: `modes` v `js/neskoncna.js` (zdaj `L.indexOf('traffic') >= 0 && !d.test`) postane `d.id === 'bathurst'`; druge krožne proge pozneje po izbiri uporabnika (prave krožne proge: Bathurst, Spa, Nürburg, Suzuka, Štajerska, Montréal, Crystal Palace, Longford, Newcastle, Townsville, Marrakesh, Livorno).
- Zares neskončna: krog za krogom, brez nove etape in brez skoka (`Endless._wrap` se na krožni progi ne kliče). Na krožni progi `Track.idx(s)` računa po modulu, zato lahko okno in promet uporabljata neprekinjen s (s igralca + krogi × dolžina kroga): promet gre čez ciljno črto brez skoka; v `_winSpawn` meji `s0`/`s1` na krožni progi odpadeta.
- Promet v smeri dirke: `Traffic.ow` (zdaj `T.def.oneWay`) je pri `race.en` na krožni progi vedno enosmeren; cestna hitrost 60–110 km/h, pasovi po širini proge (Bathurst `halfWidth` 5,5 m: 2 pasova, kjer je širše 3); vozila menjajo pasove in nenadoma zavirajo, s časom pogosteje. Nasprotnega pasu ni (dvojne točke odpadejo).
- Ura (`over.why` `'time'`): odšteva od začetka; tesna prehitevanja (TESNO, ZELO TESNO, z nizom) dodajo sekunde, hitrost nad mejo upočasni odtekanje; konec tudi ob trku in dotiku vozila (ne le ob trku). Gostota raste s časom (vsakih 30 s) namesto s km.
- Stopnje po `race.opts.difficulty` (`S.difficulty` 0–3: lahka, srednja, težka, super težka). Začetne vrednosti za uglasitev (lahka / srednja / težka / super težka): ura na začetku 15 / 12 / 10 / 8 s (prej 45 / 30 / 25 / 20 s; uporabnik 12. 11. 2026); TESNO +3 / +2 / +1,5 / +1 s; ZELO TESNO +5 / +4 / +3 / +2 s; meja hitrosti za počasnejše odtekanje 100 / 110 / 120 / 130 km/h (pri 50 km/h nad mejo ura odteka pol počasneje); gostota na začetku ×1 / ×1,5 / ×2 / ×2,5, vsakih 30 s +0,25 / +0,5 / +0,5 / +0,75 do ×4. Cilj na srednji: začetnik (brez tesnih prehitevanj, ~100 km/h) zdrži okoli minuto.
- Rekordi in lestvica po stopnji (ključ `bathurst-endless-<stopnja>@<fizika>`).
- Zaslon: velika ura z dodatki (+2 s), KROG namesto ETAPA, PROMET ×; rezultati povedo, zakaj je konec (ura, trk); komentator ob skoraj prazni uri; prevodi v `js/lang.js` (opis načina: krožna proga, ura).

Koraki (ocena 8–12 h):
1. `js/core.js`: `Endless` na krožni progi (neprekinjen s, brez `_wrap`, ura po stopnjah, gostota po času, konec `'time'`, dotik vozila je konec); `Traffic` pri `race.en`: enosmeren, pasovi po širini, menjava pasov, nenadno zaviranje; okno po neprekinjenem s.
2. `js/neskoncna.js`, `css/neskoncna.css`, `js/lang.js`: način samo na Bathurstu, ura na zaslonu, KROG, rezultati in rekordi po stopnji.
3. Obremenitev na Bathurstu pri največji gostoti (nastavitve `perf.test.mjs`; meja 300 klicev in 900 tisoč oglišč; Bathurst ima tribune in gledalce, tekmecev v tem načinu ni).
4. Testi: `tests/neskoncna.test.js` na Bathurstu (enosmerno okno, promet čez ciljno črto brez skoka, ura: začetek, odtekanje, dodatki, konec, stopnje, gostota po času, rekordi po stopnji; odprte ceste brez načina); `tests/browser/neskoncna.test.mjs` na Bathurstu (ura na zaslonu, rezultati, rekord, obremenitev, vsa vozila narisana); `tests/browser/menu.test.mjs` (ploščica samo na Bathurstu).
5. Dokumenti: ta načrt (Izvedba), `docs/igra.md` (razdelek), `README.md` (načini), `tests/README.md`, `docs/kazalo.md`; vrstica #372 v `docs/vrsta.md` je do konca predelave »v delu«.

## Izvedba predelave (6. 11.; kar se razlikuje od pravil zgoraj)

- **Proge načina**: `Core.EN.tracks` (zdaj `['bathurst']`); način (`modes` v `js/neskoncna.js`), hitri vstop (`quickArgs`) in seznam v meniju berejo samo ta seznam. Druga krožna proga pride v seznam, ko jo uporabnik izbere (preveri obremenitev pri ×4 in pasove).
- **Ura**: odteka `min(1, vRef / v)` sekunde na sekundo, `vRef` 35 / 50 / 65 / 80 km/h po stopnji (pri dvakratni `vRef` pol počasneje, stoje sekundo na sekundo). Pravila zgoraj (meja 100–130 km/h, 50 km/h nad mejo pol počasneje) bi začetniku pri 100 km/h na srednji dala 30 s namesto minute; s temi vrednostmi pri 100 km/h brez tesnih prehitevanj ura zdrži 43 / 24 / 15 / 10 s (test; z začetkom 15 / 12 / 10 / 8 s). Na uri je največ trikratni začetek (45 / 36 / 30 / 24 s); tesno prehitevanje doda sekunde stopnje × (1 + 0,25 × (niz − 1)). Pod 5 s ura pordeči in utripa, »ČAS SE IZTEKA!« in komentator.
- **Konec**: prazna ura (`'time'`, »ČAS JE POTEKEL!«), vsak dotik vozila (`'touch'`, »DOTIK! KONEC VOŽNJE«; `win.hit` v `Traffic._hitVeh`), trk (`'crash'`, sunek nad 3 m/s), ograja nad 6 m/s, prevrnitev, padec, dve kolesi. Dotik ograje nad 1,5 m/s prekine niz.
- **Promet na krogu**: neprekinjen s (s štartne črte + `P.dist`; `Traffic._rs`, `_cs`), vozila gredo čez ciljno črto brez skoka; enosmeren v smeri dirke; pasova po širini (`EN.lane3`: 3 pasovi, kjer je polovica ceste vsaj 6,5 m; Bathurst 5,5 m: 2). Bathurst ima `leftHand: true` (Avstralija vozi po levi): pas 0 levo, avtobus in tovornjak samo v njem. Hitrosti po vrsti vozila (avto 70–110, kombi 65–100, avtobus in tovornjak 60–85, motor 80–110 km/h), v ovinkih oprijem ×1,6 odprte ceste.
- **Menjava pasu in nenadno zaviranje** (`Traffic._whim`): vozilo pogleda vsakih 1–3 s; izpelje, da prehiti počasnejšega v 60 m, in se vrne na svojo stran, ko pred njim ni počasnejšega; po muhi z verjetnostjo `EN.lc` 0,02–0,05 na s po stopnji × vročina (1 + čas / 60 s, največ ×3); vedno 1,2 s s smernikom, nato še enkrat preveri pas. Nenadno zaviranje `EN.sb` 0,006–0,02 na s × vročina, 5 m/s² na 40–60 % hitrosti. Pošteno do igralca (`EN.fair` 2 s): ne v pas, kamor igralec pride v 2 s in času premika, ne zaviranje z igralcem do 25 m + 2 s zapiranja za njim; avtopilot vozilo, ki menja pas, vidi čez oba pasova.
- **Okno**: bazen 36 vozil (za ×4), od 150 m za igralcem do 1600 m pred njim, ×1 = vozilo na 200 m; novo vozilo v najdaljšem prostem delu pasu (45 m od drugih v pasu, tudi od tistega, ki se vanj šele premika ali zanj kaže smernik), vsaj 300 m pred igralcem po progi in 260 m zračne razdalje. Gostota ×1 / ×1,5 / ×2 / ×2,5, vsakih 30 s +0,25 / +0,5 / +0,5 / +0,75 do ×4.
- **Rekordi in meni**: ključ `<id>-endless-<stopnja>@<fizika>` (`recKey` v `js/game.js`: med vožnjo stopnja vožnje, sicer nastavitev), `enBoard` z vnosi točke, km, čas, krogi, avto, datum; *Best score* v meniju za izbrano stopnjo, prva celica *Clock* (začetna ura stopnje), podnapis ploščice »Ever denser traffic. Close passes add time.« (skrajšan ob spoju z *Drag race* 9. 11. 2026, da pri osmih načinih na 360 × 640 paše v dve vrstici), oznaka *ONE TOUCH ENDS IT*.
- **Zaslon in rezultati**: velika ura z desetinkami, ob tesnem prehitevanju zelen »+2,5 s«; točke, NIZ, vrstica PROMET ×… · KROG … · km; ob novem krogu »KROG n«. Rezultati: 13 vrstic (dodan čas, krogi, težavnost), lestvica »Najboljših 10 · Bathurst, Avstralija · Srednja«. Kvalifikacij, duha, vmesnih časov in komentarja krogov dirke v tem načinu ni.
- **Simulacija** (avtopilot s stiki, 3 semena; avtopilot redko tesno prehiteva): lahka 25–142 s, srednja 68–93 s, težka 44–51 s, super težka 29–41 s. **Obremenitev** pri ×4 na Bathurstu (`tests/browser/neskoncna.test.mjs`, nastavitve `perf.test.mjs`): povprečno 178 klicev risanja (največ 180) in 687 tisoč oglišč (največ 708), 16 vozil v 250 m, vsa narisana.

## Promet na odprtih cestah (odločitev 12. 11.)

Uporabnik 12. 11. 2026 ob 1.58 prek Mateja (tabla #382, komentarja 6811014558 in 6811211471): Neskončna vožnja še na 3 pravih cestah z normalnim prometom (Bathurst ostane), brez kolesarjev in pešcev, ura se polni s prehitevanjem (+1 s) in vožnjo tik ob vozilu (bliže = več), vsakič velik »+N s« sredi zaslona, promet vedno gostejši, igre ne konča prvi dotik: čelni trk konec, ograja 2–3 trki, trk v vozilo s hitrostjo 2–3 trki, rahel dotik ne šteje; avto se v tem načinu poškoduje tudi mehansko (obstoječa nastavitev poškodb »Vklop«), samo vidne barve vozil, nato grafika prometnih vozil. Seja: osnutek `neskoncna/promet`.

### Izvedba (12. 11., osnutek #666)

- **Proge**: `Core.EN.tracks` = Bathurst, Chapman's Peak (Južna Afrika), Caracoles (Čile), Bâlea (Romunija): prave odprte ceste brez `test`/`pending`, z dvosmernim prometom in brez mestnega jedra ali kolesarske proge (prometna obremenitev in pasovi kot na Bathurstu). Na odprti cesti promet v obe smeri (en pas na smer), brez kolesarjev, pešcev in postaj (`_winPool`). Na koncu ceste (`EN.wrapEnd` 60 m pred ciljem) se vožnja nadaljuje z začetka: zatemnitev 0,6 s, nova **etapa** (»ETAPA n«), hitrost, smer in mesto čez cesto ostanejo, okno prometa se napolni znova.
- **Ura**: vsako prehitevanje (vozilo v isti smeri, enkrat na vozilo, brez dotika) +`EN.passT` 1 s; vožnja tik ob vozilu doda še `closeT` 3 / 2,5 / 2 / 1,5 s po stopnji × (1 − razmik / 1,5 m) × (1 + 0,25 × (niz − 1)); srečanje z nasproti vozečim samo ta del. Točke in niz samo za tesno (pod 1 m; pod 0,5 m »ZELO TESNO«) pri 70 km/h ali več. Na uri največ trikratni začetek (`clockMax`). Vsakič velik »+N s« sredi zaslona (`#h-en-big`).
- **Trki**: tri življenja (srčki na zaslonu). Čelni trk (sunek nad 7 m/s, vozili si nasproti) takoj konec (`'crash'`). Trk v vozilo nad 3 m/s eno življenje, nad 12 m/s dve; ograja nad 4 m/s eno, nad 10 m/s dve; med dvema štetima trkoma 1 s (isti trk). Rahel dotik ne šteje; ograja nad 1,5 m/s prekine niz. Ob trku »TRK! ŠE 2 TRKA« oz. »TRK! ŠE 1 TRK« in »AVTO JE POŠKODOVAN«; brez življenj `'hits'`. Prevrnitev, padec in izgubljeno kolo so konec.
- **Poškodbe**: v tem načinu vedno mehanske (`dmgMode` 2, `damage: 2` v možnostih), ne glede na nastavitev; drugod nespremenjeno. Fizika vožnje in vožnja prometa se ne spreminjata.
- **Brez motorjev, ljudi in kolesarjev** (uporabnik 12. 11. 2026 ob ~3.30 prek Mateja 11: »zbriši motorje ljudi in kolesarje«): `_winPool` motorjem da delež 0 in ga sorazmerno razdeli drugim (tudi na cestah z lastno mešanico, `def.traffic.mix`), pešcev, kolesarjev in vrženih voznikov v tem načinu ni; ostanejo avti, kombi, avtobus in tovornjak. Drugi načini (promet, dvoboj, policija) nespremenjeni.
- **Vozila** (uporabnik 12. 11.: vsako vozilo kot bo končano): avti, kombi, avtobus in tovornjak iz odsekov (`rdShell`) s stekli, lučmi, ogledali in kolesi v lokih (`js/render.js`). Od 24. 11.: barve prometa samo svetle (`RD_CAR`, `RD_VAN`, `RD_TRUCK`, `RD_MOTO`: L\* vsaj 38 in najmočnejši kanal vsaj 160, merilo `tests/barve-avtov.test.js` iz #1033); zaboj prikolice tovornjaka v barvi kabine s temnim okvirjem (bel zaboj z belo streho je bil s kamere za avtom videti kot prazna ploščad), belih tovornjakov ni več; brez znamk, imen in napisov.
- **Meni**: podnapis »Ever denser traffic. Overtakes add time.«, oznaka *THREE HITS AND OUT*; rezultati: Etape ali Krogi, Prehitevanja, razlog konca (Čelni trk, Preveč trkov, Avto je izgubil kolo).

### Pripombe uporabnika 12. 11. ~22.30 (predogled #666, prek Mateja)

1. **Točke in promet pod mini zemljevidom**: okvir `#h-en-map` (točke, vrstica *PROMET ×n*, vrstica etapa ali krog in km) je prvi v stolpcu pod zemljevidom (`game.js` `hudCol`), sporočila pod njim; ob uri ostanejo ura, srčki, niz in bonusi.
2. **Začetna ura 15 s** (srednja 12, težka 10, super težka 8 s: `EN.clock`); na uri največ trikratni začetek (`clockMax` 3).
3. **Bonus usiha s časom vožnje** (`EN.decayT` 90 s): vsak dodatek ure (prehitevanje in tesna vožnja) × 0,5^(čas vožnje / 90 s), zaokrožen na 0,1 s, brez spodnjega praga. Prehitevanje da 1 s na začetku, 0,5 s po 1,5 min, 0,25 s po 3 min, nič po ~6,5 min; največji tesni bonus (lahka, niz ×5, ~8 s) nič po ~11 min. Spodnjega praga ni namenoma: s pragom in gostim prometom bi dober igralec vozil v neskončnost; tako se vsaka vožnja konča, točke pa še štejejo (prehitevanje brez sekund se še zapiše, tesna vožnja še da točke).
4. **Zvok**: vsako vozilo prometa ob mimovožnji šumi (`Sfx.passBy`: pas šuma, ki pade po višini, in nizek brenčeč ton z Dopplerjevim padcem; glasneje tesneje in hitreje, tovornjak in avtobus nižje; enkrat na vozilo, ko je vštric). Dodane sekunde zazvonijo (`Sfx.bonus`): 1 ton pod 1 s, 2 od 1 s, 3 od 2,5 s, 4 od 4 s; tesno višje (+4 poltone) in bogateje, zelo tesno še višje (+7) z iskrico; večji bonus malo višje. Nič sekund, nič zvonca.

Fizika vožnje in vožnja prometa sta nespremenjeni.

### Uskladitev z `main` in pregled (24. 11., #666)

Predaja koordinacije croatiadata 24. 11. ob 20.40 (tabla #382, komentarja 7141502988 in 7141549029); veja `neskoncna/promet` je od 17. 11. pri croatiadata.

- **Svež `main`** spojen (86311154). Spor v `js/core.js` (`_progressOpen`): črte po mestu na cesti z `main`, izjema za neskončno vožnjo (brez cilja) ostane.
- **Pregled 15. 11.** (komentar 6899695700 na #666), točke 1–5 (df8a7a66): stik (`hit`) šteje samo za vozilo, ki ga je igralec zadel (`enH`), ne za vsa vozila ob njem (nov preizkus med dvema voziloma); »TRK! ŠE 2 TRKA« (dvojina) s prevodom; `Sfx.bonus()` samo med vožnjo; komentar v `js/neskoncna.js`; opisi v `tests/README.md` in `docs/igra.md` po sedanjih pravilih (štiri proge, tri življenja, ura 15 / 12 / 10 / 8 s).
- **Obremenitev s prometom** (24. 11., 46574d91): nastavitve `perf.test.mjs`, 844 × 390, šest mest po 15 s na samovozu, štet vsak klic risanja; ista sličica s prometom in s skritim prometom. Povprečje (največ):

| Proga, način | Vozil v 250 m | Klici risanja s prometom | brez | Oglišča s prometom | brez |
|---|---|---|---|---|---|
| Bathurst, neskončna ×4 | 6–21 | 121 (137) | 109 | 435 (496) tisoč | 412 tisoč |
| Chapman's Peak, neskončna ×4 | 11–17 | 154 (179) | 142 | 566 (703) tisoč | 544 tisoč |
| Caracoles, neskončna ×4 | 9–30 | 132 (143) | 120 | 287 (343) tisoč | 251 tisoč |
| Bâlea, neskončna ×4 | 6–30 | 166 (210) | 156 | 428 (577) tisoč | 414 tisoč |
| Chapman's Peak, dvoboj v prometu (`nacin=promet`) | 3–7 | 148 (168) | 137 | 508 (553) tisoč | 492 tisoč |

  Promet doda ~10–15 klicev risanja in ~15–40 tisoč oglišč na sličico. Vse je daleč pod mejo (~300 klicev, ~900 tisoč oglišč), zato poenostavitev ni potrebna. Okvir zaboja doda ~260 oglišč na narisan tovornjak in nobenega klica. Številke veljajo za stanje 46574d91; meritev 6. 11. (zgoraj) je iz takratnega stanja kode. Mejo na Bathurstu pri ×4 preverja tudi `tests/browser/neskoncna.test.mjs`.
- **Barve in #1033**: paleta prometa ustreza merilu #1033 (najnižje: avti L\* 40,5 in kanal 166, kombiji 40,6 in 168, tovornjaki 42,3 in 168, motorji 41,0 in 184). #1033 in #666 spreminjata iste štiri vrstice `js/render.js`; kdor pride na `main` drugi, razreši spor. Paleta prometa je iz te teme (odločitev 12. 11.), `tests/barve-avtov.test.js` mora ostati zelen.
- **Trki #608** (`trki/realizem`): `_hitVeh` je v tej veji nespremenjen (od `main` se loči samo v komentarju). #608 mu doda eno vrstico, ki trk preda novemu `_hitVehR`; oba vrneta sunek ob stiku (m/s) in štejeta `win.hit`, zato pragovi `EN.carHit`, `carHard` in `headOn` ohranijo pomen. Poskusna spojitev `trki/realizem` v to vejo je brez sporov. Kdor pride na `main` drugi, znova požene `tests/neskoncna.test.js` in `tests/browser/neskoncna.test.mjs`.
- **Slike in odločitev**: stran Odločitve croatiadata, kartici `pr666-vozila` (šest vozil zdaj in potem; druga možnost: zaboj ostane bel) in `pr666-predogled` (vožnja s prometom zdaj in potem, koraki za preizkus predogleda). Klik se zapiše v zbirko `odgovori`, vprašanji sta v `vprasanja`. Na `main` šele po uporabnikovem »ok« na predogledu, nato po vrsti (`docs/vrsta.md`).

### Podrobnejša vozila in bel zaboj (29. 11., #666)

Odločitev uporabnika 29. 11. (stran Odločitve): predogled je ok, **tovornjak dobi bel zaboj**, opomba »Vozila naj bodo bolj detajlno narejena«.

- **Vozila** (`js/render.js`, `rdShell`, `rdWheel`, `rdCarGeo`, `rdVanGeo`, `rdBusGeo`, `rdTruckGeo`): lupina z 12 točkami na prerez (zaobljena ramena strehe, pragovi v temnejšem tonu barve), stekla v temnih okvirjih s stebrički v barvi karoserije, reže vrat in kljuke, črte pokrova motorja in prtljažnika, odbijači z vstopom zraka, meglenkami in odsevniki, prazne tablice (brez napisov), sklopi luči (bela, oranžna, rdeča), rešetka s prečkami, ogledala s steklom, kolesa z naperami in robom platišča. Mestni avto: dvoja vrata, strešni spojler, antena; limuzina: štiri vrata, prtljažnik, strešno okno; terenec: sive obrobe in loki, strešni nosilci, brisalec zadaj. Kombi: drsna vrata z vodilom, rebra strehe, zadnja dvokrilna vrata s tečaji, visoke luči. Avtobus: okna v enem temnem pasu, deljeno vetrobransko steklo s praznim poljem nad njim, vrata prtljažnih prostorov, strešna enota z rešetkama in lopute, rešetka motorja zadaj. Tovornjak: senčnik z gabaritnimi lučmi, stopnice, trakovi rezervoarja, prednja tablica in luči; polpriklopnik z **belim zabojem** (`RD_BOX`; kabina obdrži barvo iz `RD_TRUCK`), šivi stranic, spodnja letev z oranžnimi lučmi, rebra strehe, zadnja vrata z zapornimi drogovi in tečaji, podporne noge, zavesice, tablica. Brez znamk, napisov in logotipov; nobene črne ali zelo temne barve karoserije. Tudi oddaljena podoba tovornjaka (`rdFarGeo`) ima bel zaboj.
- **Obremenitev** (Bathurst ×4, 36 vozil v zalogi; lastna meritev, nastavitve testa `normal`/`low`): oglišča vozila: avto 2,3–2,5 tisoč (prej ~1,2), kombi 2,6, avtobus 3,0, tovornjak 6,2 tisoč; klici risanja nespremenjeni (največ 137). Sličice: prej največ 496 tisoč oglišč, potem 506 tisoč; cela zaloga hkrati ob igralcu: 554 → 624 tisoč. Na »Visoka«: sličice 824 → 844 tisoč, cela zaloga ob igralcu 819 → 890 tisoč (umeten najslabši primer, še pod ~900 tisoč). Mejo preverja `tests/browser/neskoncna.test.mjs`.
- **Slike zdaj in potem** (kamera za avtom): `docs/slike/promet/<vozilo>-zdaj.webp` in `-potem.webp` za `mestni`, `limuzina`, `terenec`, `kombi`, `avtobus`, `tovornjak`; orodje `node tools/promet-slike.mjs --tag potem [vozila]` (tri kopije vozila ob igralčevem avtu na Bathurstu: od zadaj, od spredaj, s strani).

## Stanje

- 5. 11. 2026: tema v `docs/vrsta.md` (Načrtovano, #339); načrt in vprašanja `neskoncna-1`–`3` na strani Odločitve 3. Čaka na odgovore uporabnika; koda še ni začeta.
- 5. 11. 2026 popoldne: ceste ZDA razen Pikes Peaka postanejo testne (odločitev uporabnika, #355; sporočilo koordinacije VSE SEJE 2). Seznam cest je zdaj 11 cest zunaj ZDA; vprašanji `neskoncna-1` in `neskoncna-3` imata nove slike (Great Alpine Road, Vršič, Medvode) in besedilo brez cest ZDA. Komentator samo angleško.
- 5. 11. 2026 zvečer: `neskoncna-1` = 1 (prave odprte ceste). Koda se začne v #372 (koordinacija: začni zdaj, Opus, max); do odgovorov na `neskoncna-2` in `neskoncna-3` veljata priporočeni možnosti, ki se ju po odgovoru prilagodi. Vrstica v Načrtovano (`docs/vrsta.md`) je izbrisana, ker je odprt osnutek.
- 5. 11. 2026 ob 22h: koda pripravljena v osnutku #372, povezani testi lokalno zeleni (Node 16, brskalnik 16), v vrsti na 30. mestu (#381). Mount Buller in Sani Pass gresta v test (zgoraj), način ostane na 9 cestah; koda brez sprememb.
- 6. 11. 2026 ponoči: popravljena mesta v mrežah vozil (pregled kode #372, 89750a1). Uporabnik v seji: način samo na krožnih progah, zaenkrat samo Bathurst, ura, ki jo polniš, težavnost po stopnjah (zgoraj). `neskoncna-2` (= 3) in `-3` (= 1) prebrana, nadomesti ju odločitev v seji. Predelava čaka na novo sejo (razdelek Predelava na krožne proge).
- 6. 11. 2026: predelava na Bathurst končana v #372 (izvedba zgoraj); svež `main` spojen, testi `tests/neskoncna.test.js` (39) in `tests/browser/neskoncna.test.mjs` (16) na Bathurstu, v meniju ploščica samo na Bathurstu (`menu.test.mjs`). V vrsti spet »pripravljen«, osnutek do vrste.
- 12. 11. 2026: igranje za odprte ceste narejeno v osnutku #666 (zgoraj); testi `tests/neskoncna.test.js` (52). Sledi grafika prometnih vozil v istem PR.
- 12. 11. 2026 ponoči: nova vozila (slike uporabniku ob 3.20 in 3.42) in brez motorjev, ljudi in kolesarjev v #666.
- 12. 11. 2026 ob ~23h: pripombe uporabnika s predogleda (zgoraj): točke in promet pod zemljevidom, ura 15 s, bonus usiha, zvok mimovožnje in zvonec za sekunde; testi `tests/neskoncna.test.js` (52). Čaka na uporabnikov »ok«.
- 24. 11. 2026 zvečer: svež `main` spojen, popravki iz pregleda 15. 11., svetle barve prometa in tovornjak z barvnim zabojem, obremenitev s prometom izmerjena (zgoraj: največ 210 klicev risanja in 703 tisoč oglišč); povezani testi po spojitvi lokalno zeleni (63 od 63, 86311154), `tests/neskoncna.test.js` (53); izid kroga na končnem stanju kode (46574d91) je v opisu PR #666. Kartici `pr666-vozila` in `pr666-predogled` na strani Odločitve; osnutek z oznako `predogled`, čaka na uporabnikov »ok«.
- 25. 11. 2026: svež `main` spojen (5de9bb93, brez sporov). Z `main` je prišel gumb načina v vrstici, ki kroži brez okna (#755): Chapman's Peak ima na tej veji štiri načine, zato test menija pričakuje krog z *Endless traffic*, preskok načina, ki ga cesta nima, pa preverja Kotor (42f45b42). Povezani testi lokalno zeleni: 64 od 65 na 5de9bb93, `browser/menu.test.mjs` po prilagoditvi ponovljen sam (324 preverjanj). Videz nespremenjen, novih slik ni; kartici `pr666-vozila` in `pr666-predogled` še brez odgovora, čaka na uporabnikov »ok«.
- 26. 11. 2026: Matejeva odločitev »#666 Neskončna vožnja: ok, v vrsto« (kanal #1163, komentar 7203865301, ob 22.35). Svež `main` spojen (8509057a, brez sporov), vrstica 10.21 na koncu vrste v `docs/vrsta.md`; PR ostane osnutek, na `main` ga vodi Združevanje (partyslo). Izid povezanih testov po spojitvi: opis PR.
- 27. 11. 2026: temo prevzame partyslo (Matejeva odločitev 27. 11.; croatiadata do reseta brez porabe). Svež `main` spojen ob 10.53 (a8cde614, brez sporov; z `main` samo trije testi brskalnika); povezani testi lokalno zeleni: 65 od 65 na 8aa93733 (en krog). Odprtih korakov kode ni; PR ostane osnutek in čaka na mesto med prvima dvema v vrsti.
- 29. 11. 2026: odločitev uporabnika (predogled ok, bel zaboj tovornjaka, podrobnejša vozila) izvedena v #666 (croatiadata; razdelek »Podrobnejša vozila in bel zaboj«); svež `main` spojen, slike zdaj in potem v `docs/slike/promet/`. PR ostane osnutek.
- 4. 12. 2026: naloga koordinacije ponovi odločitev 29. 11. (bel zaboj, podrobnejša vozila); ta je že izvedena v 37fc023, zato vozila niso predelana še enkrat (na »Visoka« je zaloga do meje ~900 tisoč oglišč majhna: 844 tisoč v sličicah, 890 tisoč v najslabšem primeru). Svež `main` spojen (b5d1792, brez sporov, z `main` samo `js/comm.js`); slike zdaj in potem ostanejo v `docs/slike/promet/`. Izid povezanih testov: opis PR. PR ostane osnutek.
