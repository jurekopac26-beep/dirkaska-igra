# Ouninpohja, Finska (kronometer na makadamu)

[← Vse proge](../../README.md#proge) · proga `ouninpohja` (`js/tracks/ouninpohja.js`)

Najslavnejša hitrostna preizkušnja na Finskem (Jämsä): vožnja proti uri po makadamu, brez nasprotnikov, od Hämepohje do Hassintieja, v smeri, v kateri jo vozijo od leta 1995. Prava preizkušnja je dolga ~33 km in ima več kot 75 skokov, v igri je sorazmerno skrajšana na ~9,7 km z 28 skoki, kraji pa so v pravem vrstnem redu:

- prvi ovinek pri Hämepohji,
- dolg desni ovinek ob jezeru Naarajärvi (jezero je levo, na zunanji strani ovinka) in velik vrh za njim,
- cesta čez dvorišče kmetije Ouni in ovinki med polji,
- skok pri Rumeni hiši (Keltainen talo): hiša stoji levo ob cesti, vrh je ~90 m za njo, avto pristane rahlo navkreber med hišami. Rekord skoka tam je 57 m (leta 2003); v igri je zapisan brez imena voznika. To je najdaljši skok v igri (~50–58 m pri polnem plinu), navijači ob cesti imajo table pri 40, 50 in 57 m,
- »stopnice« (trije skoki navzdol) do križišča Mutanen, kjer se zavije ostro levo (njiva je levo, desno gozd),
- hitra in široka Okskulmantie,
- dodan odsek, ki ga na pravi preizkušnji ni (a je v istem slogu): vrhovi v smrekovem gozdu, ribnik s savno (levo), raztresena vas s šestimi hišami med polji (od 24. 12. 2026 po virih, prej trgovina, dvorana, šola, postaja in gledalci ob ulici) in ostrim levim v križišču, nato vrh za vasjo. Imena teh krajev pove samo komentator, pod uro se ne izpišejo,
- skok Fast Crest čez vrh tik pred levim ovinkom,
- lasnica v križišču Kakaristo med polji (največ gledalcev in šotor z gostilno),
- ozka gozdna cesta mimo Liisanmutke in leteči cilj na Hassintieju.

Obcestna oprema (samo nujno, finske table): modra krajevna tabla z belim napisom in belo obrobo OUNI (kmetija) in KAKARISTO (križišče med polji) s pravima imenoma s preizkušnje. Vas na dodanem odseku nima imena, ki bi ga bilo mogoče preveriti, zato nima table ne omejitev hitrosti. Rumene smerne table s črnimi puščicami in črno obrobo na zunanji strani najostrejših ovinkov (Mutanen, Kakaristo). Vse se podre: krajevna tabla (trči z nogama, med njima avto zapelje pod njo) vzame ~4 % hitrosti in ~0,7 % poškodbe. Ponoči na cesti ni cestnih luči.

Na poti so štiri kontrolne točke (CP1–CP4, modre table kot radijske točke na reliju) z vmesnimi časi, pod uro pa namesto nadmorske višine piše, koliko je še do cilja. Rekordi in lestvica najboljših 10 časov se shranijo kot pri Pikes Peaku, nadgradnje avta veljajo tudi tu. Časi s prejšnje, 5,9 km dolge preizkušnje se s sedanjimi ne primerjajo: nova proga ima svoje rekorde in svojega duha.

- **Dež** (vreme izbereš pod seznamom prog, glej Vreme): na Ouninpohji je v dežju po cesti 46 luž, makadam je temnejši in se sveti, trava ob cesti je temnejša. Luža zavira kolo, ki zapelje vanjo (samo eno kolo v luži malo potegne avto vstran), iz nje pljuskne voda z blatom. Ni prahu, sledi drsenja so temne, avto se hitreje umaže. Vožnja v dežju ima svoje rekorde, lestvico, duha in medalje.
- **Sovoznik**: med vožnjo angleški sovoznik z drugim glasom kot komentator (hitreje, višje) bere opombe za progo ~2,5 s pred ovinki: ovinke od ena (najpočasnejši) do šest, »flat« za skoraj ravne, lasnice in pravokotne ovinke (»square left«), »long«, »tightens«, »opens«, skoke (»jump«, »big jump«), vrhove (»crest«, »over crest«), povezave (»into«, »and«) in dolžine ravnin (»one fifty«). Komentator medtem molči ali ga sovoznik prekine. V Nastavitvah ga lahko izklopiš (Sovoznik na reliju).
- **Skoki**: po vsakem daljšem skoku se na zaslonu izpiše njegova dolžina (npr. SKOK 43 m). Pri Rumeni hiši igra shrani tvoj najdaljši skok in ga primerja z rekordom 57 m (REKORD SKOKA!, NOV REKORD SKOKA!), komentator pa pove dolžino. Na koncu je na rezultatih najdaljši skok vožnje, na lestvici pa tvoj rekord pri Rumeni hiši.
- **Medalje**: zlata, srebrna in bronasta za suho in za dež (zlato je približno čas relijskega avta na avtopilotu). Na rezultatih piše, katero si dobil in koliko ti manjka do naslednje, na kartici proge je ikona medalje tvojega rekorda, na lestvici so časi za medalje.
- **Relief čez cesto** (24. 12. 2026; želja uporabnika: vse makadamske ceste nagubane kot Killar; `js/makadam-relief.js`, `def.cross` v `js/tracks/ouninpohja.js`, moč `K: 0.6`, seme 4801; slika `docs/slike/makadam-relief-2412-ouninpohja.webp`: prej/potem, suho, dež, noč): cesta ima pod kolesi isto vrsto površine kot Killar, **vožnja se zato spremeni prek podatkov proge** (koda fizike je nedotaknjena).
  - Na cesti je 309 kolotekov, kotanj, grebenov in prečnih žlebov: od −0,27 do +0,19 m, prečni nagib v srednjih 60 % širine do 9,0 % (meja kot na Killarju: 0,36 m in 15 %), več kot 5 cm odmika na 71 % dolžine; v ovinkih blag nagib v ovinek (do 1,4 %), v ovinkih s polmerom pod 60 m in tik pred njimi je cesta prečno ravna in brez prečnih žlebov. Rob ceste ostane na svoji višini. Relief se umakne (ravno do 2 mm) na štartu, cilju, kontrolnih točkah in ustjih stranskih cest; skoki (`def.bumps`) ostanejo, kot so. **Na vzponu 8850–9020 m reliefa ni** (`soft`, 15 m prehoda): cisterna ima tam v dežju malo rezerve, zato relief ne doda ne upora ne strmine.
  - Risanje: ista površina kot pod kolesi (merjeno v ogliščih, med njimi in do roba ceste: odmik narisane ceste največ 2,1 cm, nad 2 cm na 0,01 % trikotnikov). Na telefonu (ista meritev kot `tests/browser/perf.test.mjs`) 124 klicev risanja in 244 tisoč oglišč, na najbolj polnem mestu 129 in 299 tisoč; meja 300 klicev in 900 tisoč oglišč.
  - Vožnja (`node tools/makadam-relief.mjs ouninpohja`, 80 avtov, suho in dež): vseh 160 voženj pride na cilj brez reševanja (prej enako), povprečni čas 298,4 s (prej 297,1 s), najdlje čez rob 4,9 m (prej 6,7 m), voženj z več kot 2 m čez rob 5 (prej 4), nobena nova po merilu orodja (s ceste, kjer je avto prej ostal na njej, ali 2 m dlje; orodje konča z 0); padcev 0. Cisterna: suho 465,9 s (prej 463,6 s), dež 712,7 s (prej 703,7 s), brez reševanja.
  - Medalje po meritvi reli avta (231,2 s suho, 284,1 s dež; prej 230,6 in 282,9 s): suho 234 / 245 / 264 s (prej 233 / 244 / 263), dež 287 / 301 / 324 s (prej 286 / 300 / 323). Ključ rekordov `ouninpohja3` ostane (profil z njim še ni na `main`).
  - **Predpostavka brez vira:** moč reliefa (blažja od Killarja: hitra, utrjena in vzdrževana gozdna cesta); številk o globini kolotekov viri ne dajejo.
- **Parkirani avti** (24. 12. 2026, slika `docs/slike/ouninpohja/parkirani-avti-2412-pred-po.webp`): črna barva okrasnih avtov na parkiriščih navijačev in ena zelo temna za ciljem sta zdaj svetlo sivozeleni (pravilo: brez črnih in zelo temnih avtov); lege avtov so enake.
- **Zvok**: hrustanje makadama (glasnejše v drsenju) in kamenčki, ki tolčejo po podvozju; v dežju šumenje vode izpod koles, pljusk v vsaki luži in dež. Navijači ob cesti vzklikajo in trobijo s trobljami, ko pripelješ mimo (glasneje, ko skočiš pred njimi), nad avtom pa brni TV helikopter.

Okolica:

- **Svetloba in makadam**: avgustovsko popoldne, toplo sonce nizko na zahodu, gozd meče dolge sence čez cesto. Makadam je sivo-bež zdrobljen granit s kamenčki. Avtomobili so v njem splužili dve temnejši kolesnici, med njima in ob robovih je rahel gramoz, ki ga je na zunanji strani ovinkov več. Za avtom se dviga velik oblak prahu, ki visi v zraku dvakrat dlje kot na drugih progah.
- **Gozd**: gosto rastejo smreke s štirimi nivoji vej, bori z oranžnimi debli in breze s črno-belimi debli. Globlje v gozdu (več kot 80 m od ceste) so drevesa preprostejša, da igra na telefonih ostane tekoča. Ob cesti so balvani, borovnice in praproti.
- **Rastline in jezera**: ob cesti raste trava, lupine (volčji bob) cvetijo v lisah vijolične in rožnate barve, ob robu gozda so pasovi rožnatega ozkolistnega vrbovca (maitohorsma), vmes kremaste kobulnice in rumeni vratič. V jezerih so lokvanji. Voda je temna, na sredini se v njej zrcali nebo, ob drugem bregu gozd.
- **Kmetije**: rdeče lesene hiše z drvarnicami in poštnimi nabiralniki, skednji, sive senice in bele bale na poljih, savna s pomolom. Vod na lesenih drogovih teče ob polju pri Ouni in ob vasi. Ob gozdni cesti so kupi hlodov.
- **Reli**: navijači s finskimi zastavami stojijo za rdeče-belim trakom. Zelene table YLEISÖALUE označujejo prostor za gledalce, rdeče KIELLETTY ALUE pa zaprte ceste v križiščih (tam se druga cesta nadaljuje naravnost, zaprta z balami slame, stražijo jo redarji v oranžnem). Pred križišči so modre smerne table (Jämsä, Petäjävesi …), pred ostrimi ovinki rumeni opozorilni trikotniki. Na poljih pri Rumeni hiši in v Kakaristu so parkirišča z avtomobili navijačev, za gledalci prenosna stranišča. Fotografi stojijo pri tabli MEDIA, pri Rumeni hiši pa na TV stolpu snemalec.
- **Table preizkušnje**: start z lučmi, CP loki, rumena tabla pred ciljem, rdeča na letečem cilju in STOP 200 m za njim.
- **Helikopter in kamera**: TV helikopter se drži daleč od kamere (prej je v izometričnem pogledu pogosto prekril pol zaslona), njegova senca pa drsi po tleh. Drevesa in hiše med kamero in avtom se sproti razredčijo, da avta ne zakrijejo.
- **Finske podrobnosti**: rumene table z losom ob gozdu, los na robu gozda in drugi, ki brodi po ribniku med trstiko. Na jezerih so čolni z navijači, na velikem jezeru otok z bori. Iz žarov ob taborih navijačev in iz dimnikov savn se vije dim. Na obzorju se dvigajo gozdnati griči.

## Primerjava z resničnim svetom (24. 12. 2026)

Proga je pomanjšana (prava pot od starta do Hassintieja meri po OpenStreetMap 32,1 km, v igri 9,7 km), zato se primerja po imenovanih krajih, ne po metrih. Preslikava igra ↔ resnica: 0–3000 m ↔ 0–12,7 km (Mutanen); 3166–8729 m ↔ 12,7–23,3 km (Kakaristo); 8729–9101 m ↔ 23,3–29,4 km; 9101–9437 m ↔ 29,4–32,1 km (Hassintie). Os, širina in fizika so nespremenjene; višine ceste so od 24. 12. 2026 po javnem višinskem modelu (tabela spodaj).

Viri: © OpenStreetMap contributors (ODbL 1.0; ceste, vode, stavbe, raba tal, daljnovodi, prek OSM API), ESA WorldCover 10 m 2021 v200 (CC BY 4.0; gozd in njive v pasu ob cesti), Copernicus DEM GLO-30 (višine vzdolž prave poti; iz njih profil ceste v igri).

Izmerjeno (razdalje po pravi poti od starta): Naarajärvi 2,3–2,8 km **levo**, obala 16 m od ceste; most čez potok 4,8 km; zaselek Ouninpohja 4,9–5,1 km; skok pri Rumeni hiši 5,9 km (stavba 6 m levo); Mutanen 12,7 km (njiva levo, desno gozd brez stavb); Kakaristo 23,3 km (njive na obeh straneh 22,7–24,7 km, ~20 stavb); Liisanmutka 29,4–32,1 km skoraj ves čas gozd, čez cesto 110 kV daljnovod pri ~31,4 km. Vsa pot je makadam brez cestne razsvetljave; 91 % pasu ±15 m je gozd.

Popravljeno (dokazano z viri, slike pred/po v [`docs/slike/ouninpohja/`](../slike/ouninpohja/)):

| Kaj | Prej | Zdaj | Slike |
| --- | --- | --- | --- |
| Jezero Naarajärvi s savno in otokom | desno od ceste | levo (zunanja stran desnega ovinka), opomba sovoznika »on the left« | `naarajarvi-950m-pred/po`, `-1000m-`, dež in noč |
| Polje v križišču Mutanen | desno | levo, desno gozd | `mutanen-3000m-pred/po`, `-3050m-`, dež in noč |
| Liisanmutka (9100–9416 m) | njive, ograje, daljnovod in dva skednja na obeh straneh | gozd; polja, ograje in daljnovod Kakarista se končajo pri ~9100 m | `liisanmutka-9200m-pred/po`, `-9300m-` |
| Višine ceste (odločitev uporabnika 24. 12.) | ročno narisane (82 točk, −6 … +10 m glede na start) | profil po Copernicus GLO-30 vzdolž prave poti, preslikan na os igre, pomanjšan na četrtino in zglajen na 100 m (197 točk na 50 m; −10,5 … +8,4 m, največja strmina 6,2 %). Nova lestvica (`ouninpohja3`) in medalje (suho 233/244/263 s, dež 286/300/323 s) | `visine-8900m-pred/po` |
| Jezero pri Kakaristu | desno pred Kakaristom (8476–8621 m), kjer so v virih njive | desno za Kakaristom (8945–8995 m, 20 m od ceste, ~34 m široko, gladina 3,2 m pod startom; globina in gladina sta ocena, v virih jezera s tem imenom nismo našli); na starem mestu njiva, njive Kakarista se končajo pri ~8920 m | `jezero-kakaristo-8550m-pred/po`, `-8950m-`, dež in noč |
| Vas (6100–6900 m) | 12 hiš, trgovina, dvorana, šola, postaja, bele ograje, gledalci ob ulici, polja 660 m na obeh straneh | 6 hiš na legah iz OSM, manjša polja po WorldCover, brez gledalcev ob ulici in belih ograj; sovoznik gneče ne omenja več | `vas-6240m-pred/po`, `-6430m-`, `-6590m-`, dež in noč |
| Ribnik s savno in losom (5570–5870 m) | desno | levo (v virih sta jezeri ob tem delu poti levo) | `ribnik-5650m-pred/po`, dež |
| Polja na startu, pri Ouni in pri Rumeni hiši | start: obe strani; Ouni: 480 m na obeh straneh; Rumena hiša: 330 m levo | start: njiva desno, levo samo dvorišče; Ouni: desno 1640–1930 m, levo dvorišče; Rumena hiša: dve dvorišči levo, polje s parkiriščem desno | `polja-start-40m-pred/po`, `polja-ouni-1700m-`, `-1850m-`, `polja-rumena-2250m-` |
| Daljnovodi, ograje, hiša pri Mutanenu | voda ob Kakaristu in Hassintieju, ograje riukuaita ob poljih, hiša desno pri 3100 m | odstranjeno (v virih jih ni) | `kakaristo-8800m-pred/po`, `hassintie-9500m-`, `mutanen-3100m-` |

Meritev na nizki kakovosti (šest stalnih mest, `tools/perf-delez.mjs`): pred posodobitvijo največ 132 klicev risanja in 271 tisoč oglišč, zdaj 129 klicev in 206 tisoč oglišč (meji 300 in 900 tisoč).

Preverjanje višin: vseh 80 avtov na avtopilotu, suho in dež (160 voženj), pride na cilj brez reševanja; najpočasnejša je cisterna v dežju (na vzponu pred Liisanmutko najmanj 12 km/h). Pri tretjini pravih višin in glajenju na 60 m je cisterna v dežju na tem vzponu obstala, zato je merilo četrtina.

Odločitve uporabnika 24. 12. 2026 (prejete prek nadrejene seje, izvedene zgoraj): jezero pri Kakaristu premakni za Kakaristo; vas skrči na ~6 hiš, ribnik in savna levo; polja zmanjšaj; odstrani nedokazana daljnovoda, ograje in hišo pri Mutanenu; višine popravi po javnem višinskem modelu. Rekord skoka je brez imena voznika, izpis je »rekord 57 m«; ime prireditve je odstranjeno iz komentarjev v kodi.

Odprta vprašanja (ni popravljeno, odloči uporabnik):

1. **Merilo višin**: prave višine (start 136 m, Naarajärvi 156–164 m, potok 121 m, Mutanen 125 m, Kakaristo 103 m, začetek Liisanmutke 182 m, Hassintie 120 m) so na trikrat krajši cesti pomanjšane na četrtino, da vsi avti zmorejo vzpone tudi v dežju. A: pusti četrtino; B: večje merilo samo tam, kjer strmina ostane pod ~6 %. Nadrejena seja je 24. 12. potrdila četrtino; vprašanje ostane za uporabnika.
2. **Lega ribnika vzdolž ceste**: v virih sta jezeri levo pri ≈ 6005–6343 m (54 m od ceste) in ≈ 6637–6738 m (32 m); ribnik v igri je pri 5570–5870 m, kjer je v virih gozd. A: pusti; B: premakni ob vas (6000–6340 m, levo).
3. **Voda pri Ouni in ob vasi ter parkirišča navijačev** v OSM niso (vodi nizke napetosti tam pogosto niso vrisani). A: pusti; B: odstrani.
4. **Noč**: dokler je proga testna (`test: true`), se obcestna oprema ne zgradi, zato igra ponoči postavi svetilke na 30 m (`vprasanje-noc-svetilke-300m.webp`) in krajevnih tabel OUNI in KAKARISTO ni. Brez oznake svetilk ni (`vprasanje-noc-brez-svetilk-300m.webp`, začasen poskus), kar se sklada z viri. Polja `test` ta posodobitev ne spreminja.
5. **Speljevanje cisterne v dežju** s stoječega na vzponu pred skokom pri ~8940 m je počasno (3–5 km/h po 10 s). A: pusti; B: omili ta vzpon.

Ni preverjeno: pogled nazaj (orodje za posnetke gleda samo naprej); smer po Hassintieju in lega cilja; prava startna črta; pot med Kakaristom in Liisanmutko je najkrajša pot po cestah OSM, ne potrjena trasa; perf samo na šestih stalnih mestih; lege hiš v vasi so po preslikavi pomanjšane poti (±50 m); odločitev uporabnika 24. 12. ta seja ni videla pri viru, prišle so prek nadrejene seje; slike `vprasanje-*` kažejo stanje pred odločitvami. Strežniki Overpass, ploščice OSM in državne finske karte iz delovnega okolja niso bili dosegljivi (omrežje jih zavrne), zato so podatki samo iz OSM API, WorldCover in GLO-30.
