# Gudauri, Gruzija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `gudauri` (`js/tracks/gudauri.js`)

Gruzijska vojaška cesta (glavna cesta iz Mchete čez Veliki Kavkaz proti Stepancmindi in meji pri Larsiju) skozi smučarsko naselje Gudauri, v pravem merilu. Proga se začne na spodnjem robu naselja (1.953 m, 42,4594° S, 44,4849° V), gre skozi štiri serpentine na odprtih pobočjih nad globoko dolino Belega Aragvija, nato skozi zgornje naselje s hoteli in apartmajskimi bloki in se konča ~200 m pred prvo plazovno galerijo na poti proti prelazu Džvari (2.207 m, 42,4804° S, 44,4731° V; najvišja točka ceste je ~2.212 m pri 4620 m): 4,77 km in 254 m višinske razlike. Za ciljem cesta pelje še ~196 m do vhoda v galerijo, kjer se v igri konča. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (kot na Bâlei):

- **Dirka**: tekmeci (v meniju *Opponents* od 0 do največ 94 (polje TUR 6x6): za ciljem je do galerije premalo ceste, pri 100 bi parkirani avti stali drug na drugem; `maxRivals`), start na spodnjem robu naselja (štartna mreža za črto), en vzpon do galerije. Pod mestom so prevoženi kilometri in nadmorska višina, po cilju vsak avto zapelje na svoje mesto ob cesti (pred galerijo). Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 2:28, srebrna 2:35, bronasta 2:47, v dežju 2:59 / 3:08 / 3:22; zlato je čas relijskega avta na avtopilotu × 1,01, kot na Bâlei).
- **Promet**: dvoboj z enim tekmecem po odprti cesti. Gruzijska vojaška cesta je glavna cesta čez Kavkaz do mejnega prehoda, zato je med prometom veliko tovornjakov (skoraj četrtina), sicer avtomobili, kombiji in minibusi naselja, avtobusi turistov, malo motoristov in redki kolesarji.
- **Policija**: beg pred policijo do galerije (pregon se začne že na štartu, pobegneš čez cilj). Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do galerije v …«.
- **Zanimivosti ob cesti** (OpenStreetMap, preverjeno prek API OpenStreetMap 9. 12. 2026; do 60 m od ceste): Avtobusno postajališče (~616 m, peron v spodnjem naselju; OSM `public_transport=platform`, `bus=yes`), Pod daljnovodom (~1.217 m, kjer visokonapetostni vod 110 kV prečka cesto; OSM `power=line`, jeklen steber `power=tower` ~15 m od ceste), Parkirišče (~500 m, ob cesti v spodnjem naselju; OSM `amenity=parking` s parkirnimi pasovi, v svetu ploščad `pulls`), Odcep k penzionom (~2.020 m, asfaltna `highway=unclassified` ~110 m do penzionov), Odcep skozi vas (~4.160 m, `highway=residential` skozi zgornji del vasi). Skupaj 12 zanimivosti; več jih do 60 m od ceste ni med stvarmi, ki jih svet nariše (smerokaz, stolp mobilnega omrežja, izvir, bencinski servis kot podjetje ne). Potok pod cesto pred galerijo (~4.663 m, most v OpenStreetMap) ni med zanimivostmi, ker ga svet ob cesti še ne nariše. Pod uro in v vrsticah komentatorja; daljnovod in oba odcepa tudi v preletu ob startu.
- **Serpentine**: na pravi cesti niso oštevilčene; igra jih šteje od spodaj (Serpentina 1–4, zavijejo za 168–192°). 90 m pred vsako stoji opozorilni trikotnik z zavito puščico in številko serpentine, na zunanji strani serpentine table z belimi puščicami na rdečem. Pod uro se izpišejo z višino (Serpentina 1 · 2.012 m … Serpentina 4 · 2.122 m), še razgled na dolino (Razgled na dolino Aragvija), zgornje naselje (Gudauri) in cilj (Pred plazovno galerijo · 2.207 m); komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu.
- **Ostri ovinki**: takoj za Serpentino 1 je še oster levi ovinek (138°, polmer ~12 m; skupaj s serpentino tvori esko), pred ciljem pa levi ovinek za 117°. Načrt (`docs/nove-proge-1-0.md`) ju šteje med »6 lasnic«, pregled prog (`docs/proge-pregled.md`, ovinki nad 130°) prvega med 5 lasnic; igra kot serpentine označi samo ovinke nad 150° (merilo orodja, kot na drugih prelazih), zato table s številko stojijo pri štirih.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (prek Overture Maps; zglajena, najožja serpentina ima polmer ~11 m, kot v resnici). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 10 m (prava dvopasovnica je ožja), da je prostora za štartno mrežo. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, monotono navzgor, glajenje): vzpon je na krakih med serpentinami (do ~10 %), serpentine so položnejše; povprečno 5,5 %.

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.gudauri`; novi gradniki so vklopljeni samo z zastavicami videza `hotels`, `chairs` in `portal: 2`, zato so drugi prelazi nespremenjeni; oprema ob cesti v `js/world-gudauri-obcestje.js`):

- **Pozno poletje**: jasno popoldne, sonce z jugozahoda nad dolino Belega Aragvija. Pobočja so alpski travniki in pašniki, v zaplatah grmovje, niže na pobočjih onstran doline gozd, v strminah pečine in melišča (raba tal iz ESA WorldCover, satelitskih posnetkov Sentinel-2 in karte višin krošenj: grmovje pod 3,5 m). Drevje in grmičevje poleg tega sledi gozdu in grmičevju iz OpenStreetMap v dosegu rastja (240 m od ceste): gozd na pobočju pod spodnjim naseljem (`natural=wood`, od ~60 m od ceste pri ~960 m), grmičevje ob potoku pred galerijo (`natural=scrub`, tudi tik ob cesti, okoli ~4.640 m) in nad ciljem (od ~20 m od ceste). V teh mejah na travi raste, kar kaže karta (v gozdu tudi na grmovju gozd); izmerjeno drevje, skale, melišča in pozidano ostanejo, barve tal so nespremenjene. Barve tal so iz satelitskega posnetka Sentinel-2 (31. 8. 2025), s senčenjem terena ob času posnetka odstranjenim. Ob cesti snega ni; na vrhovih grebena v daljavi je sneg nad ~3.350 m.
- **Naselje**: 319 stavb (242 iz OpenStreetMap, 77 iz Microsoft ML Building Footprints, oboje prek Overture Maps; obrisi, kjer so znani, tudi višina ali število nadstropij), med njimi 78 velikih: hoteli in apartmajski bloki z ometanimi stenami v svetlih barvah, pasovi oken, na velikih balkoni z ograjo, barvne pločevinaste dvokapne strehe (rdeče, zelene, modre, sive, rjave); na pobočju so do 0,75 m vkopane v breg, stene segajo do tal tudi na nižji strani, brez sivega podstavka, tam imajo pod pritličjem še spodnja nadstropja s pasovi oken; manjše stavbe so penzioni, stojnice in lope. Stavbe brez podatka o višini dobijo 2–3 (male) ali 3–6 nadstropij (velike), ob cesti: glej »Stavbe«. Stavbe, ki bi zaradi širše ceste v igri segale nanjo, so odmaknjene do 10 m od nje. Vse so generične, brez imen in napisov.
- **Žičnice**: tri sedežnice in vlečnica s krožniki (potek in postaje iz OpenStreetMap; stebri v lomih trase in vmes na največ ~110 m pri sedežnicah oz. ~70 m pri vlečnici): postaje (hiška in ohišje pogonskega kolesa), jekleni stebri s prečko in kolesci, dve vrvi s povesom, na sedežnicah sedeži v razmiku ~24 m (do 700 m od ceste). Tekoči trak za začetnike je izpuščen.
- **Daljnovod**: visokonapetostni vod prečka cesto (potek in deset jeklenih stebrov iz OpenStreetMap), žice s povesom.
- **Voda in parkirišča**: potoki po grapah (OpenStreetMap); tri parkirišča ob cesti z avtomobili.
- **Plazovna galerija**: za ciljem se cesta konča pri vhodu v betonsko plazovno galerijo (~40 m: stebri na strani doline, zid na strani pobočja, streha z zemljo in travo, temna notranjost).
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): Veliki Kavkaz z grebeni nad naseljem, dolina Belega Aragvija; travniki, gozd do ~1.900 m, skale nad ~2.700 m, sneg nad ~3.350 m.
- **Kavkaz na obzorju** (`js/world-gudauri.js`, `tools/proga/gudauri-kavkaz.py`): onstran ~9 km mreže še obroč Velikega Kavkaza do ~36 km (mreža 500 m, Copernicus DEM; razredi iz ESA WorldCover: voda, gozd, grmovje, trava, gole skale, sneg in led, skale s snegom, pozidano). S ceste se daljni grebeni pokažejo nad bližnjimi predvsem proti vzhodu-jugovzhodu (Gudamakari, Hevsureti); Kazbek in glavni greben na severu zakrivajo bližnji grebeni. Meglica narašča z razdaljo (0,2 + 0,55 · (1 − e^(−(D − 500 m)/10 km))). Brez novih klicev risanja; ~5 tisoč oglišč na nizki in ~20 tisoč na visoki ravni.
- **Cesta**: bela prekinjena sredinska črta (v serpentinah neprekinjena), bele robne črte, jeklene varnostne ograje, kjer teren pada, in na zunanji strani ovinkov, beli smerni stebrički; nobenih imen podjetij ali znakov služb.
- **Ob cesti**: tri zemljene poti od ceste do ~60 m (~58 m, ~79 m in ~58 m; čez jarek ob cesti nizek nasip nad prepustom), bližnjica med krakoma serpentine (~2.310–2.450 m), pot od vrha stopnic naprej (~790 m), pot do stavbe (~1.590–1.630 m desno), ulične svetilke na osvetljenih prvih 304 m (razmik in stran po oceni) in betonske stopnice (~20 m), dva prehoda za pešce (~170 m in ~720 m po startu), betonski peron avtobusnega postajališča (~620 m), dve leseni klopi (~710 m), smerokaz s praznimi tablami (~575 m) in nad zgornjim naseljem stolp mobilnega omrežja (~4.080 m; jekleno paličje s tremi antenami in omarico). Kilometrski kamni Gruzijske vojaške ceste (OSM `highway=milestone`, 89 do 93 km od južnega konca ceste: ~300, ~1.390, ~2.425, ~3.385 in ~4.450 m po startu; nizek bel kamen, prazen, ker oblike in napisov viri nimajo) in tabli začetka in konca kraja (OSM `traffic_sign=city_limit`: ~90 m in ~4.290 m; bela tabla v temnem okvirju na drogu, brez črk). Vsi stojijo za črto znakov (pregrada + 1,9 m), ker je med asfaltom in pregrado vozni prostor: od točke na zemljevidu so zato premaknjeni 9–18 m; samo grafika (`docs/slike/gudauri/obcestje-65m-tabla-*.webp`). Izvira ob cesti (OSM `natural=spring`, ~4.190 m) ni, ker viri o njegovi podobi nimajo nič. Stranske ulice in servisne ceste kaže samo 16 priključkov paketa E (`stranske` v `js/tracks/gudauri.js`, `World.cesta.stranske`, `docs/realizem/paket-e.md`: 5 dovozov po 5,4 m, 10 ulic po 8,5 m, ena državna stranska cesta 11,2 m; širine so ocena, na karti jih ni; z oranžnimi stebrički čez ustje). Ulic in servisnih cest v celi dolžini (21 poti iz OSM) in zapornice čez stransko ulico ni več: odločitev uporabnika 24. 11. 2026 (samo priključki s količki).
- **Dirka**: start z lučmi pod portalom START, modri portali kontrolnih točk z višino, cilj FINISH z rjavo tablo GUDAURI (MTSKHETA-MTIANETI) in višino, transparent GEORGIAN MILITARY ROAD (samo zemljepisna imena), pisane zastavice ob štartni vrsti, redki gledalci ob startu, cilju, kontrolnih točkah in serpentinah.
- **Živali**: tropi ovc s pastirjem na pašnikih ob cesti. **Zvok**: tropi blejajo, ko avto pelje mimo (do ~170 m); veter na prelazu po višini (1.953 m na startu) in odprtosti pobočij, proti galeriji močnejši (`js/sfx-okolje.js`: `FLOCKS`, `PLACE`). Zvoncev ni, ker jih viri za kraj ne omenjajo.
- **Približki**: rastline, skale, ovce in gledalci so razporejeni po rabi tal (drevje in grmičevje tudi po mejah gozda in grmičevja iz OpenStreetMap), višini in naklonu, ne po resničnih legah; vrste v teh mejah na karti niso zapisane. Videz (hoteli, strehe, žičnice, galerija) je narejen po podatkih (OpenStreetMap, Sentinel-2) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest. Oprema ob cesti: lege, vrste in podlage, kjer jih ima, iz OpenStreetMap; širine in druge podlage po vrsti poti (poti 1,2 m, zemlja; stopnice 1,5 m, beton). Prehoda imata bele črte kot drugi prehodi v igri, peron je nizka plošča brez nadstreška, smerokaz stoji na točki s karte in ima prazne table. Klopi stojita na točkah s karte (~8 in ~9 m od sredine ceste, v ravnem prostoru med asfaltom in pregrado kot peron in smerokaz), njuna smer (proti cesti) je privzeta; višina stolpa (~24 m) ni na karti, od jarka je odmaknjen 1,6 m. Kjer ob cesti stoji ograja, se pot začne za njo. Vse to je samo grafika (vožnja, promet in pešci so nespremenjeni); na poteh ni dreves, rastlin in skal.
- **Pravno**: samo zemljepisna imena (Gudauri, Gruzijska vojaška cesta, Beli Aragvi, Mcheta-Mtianeti). Hoteli, apartmajski bloki, žičnice in trgovine so brez imen; spomenik z mozaiki je za galerijo, zunaj odseka proge. Oprema ob cesti je brez napisov, znakov in imen.

Meni: slika proge (`assets/tracks/gudauri.webp`, `gudauri-rain.webp`; maketa z zasukom 1,3 in razširjenim otokom, `extra` v `maketa-menija/orodja/proge_igra.json`, ker je proga dolga in ozka) in video zavoja pri Serpentini 1 (`assets/maps/corner-gudauri.webm`, `tools/menu-corners.json`). Oprema ob cesti (poti, stopnice, prehoda, peron, klopi, smerokaz, stolp) doda ~8 tisoč oglišč v obstoječe kose pokrajine, brez novih mrež (2303); brez ulic v celi dolžini ima svet 63 tisoč oglišč manj (1,02 milijona). Obremenitev telefona: v povprečju 158 klicev risanja in 359 tisoč oglišč, največ 188 in 501 tisoč (`tests/golden/perf.json`). Test: `tests/gudauri.test.js`.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py gudauri --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js gudauri`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 7,7 m od roba): izletna cona je.

## Dodelava 23. 12. 2026 (popis po 200 m, #2098)

Fizika, os in širina ceste so enake. Metri so od starta, L levo, D desno. Slike s kamero za avtom: `docs/slike/gudauri/crpalka-500m-*.webp`, `prikljucek-560m-*`, `prikljucek-2010m-*`, `prikljucek-2960m-*`, `hotel-3620m-*`, po pregledu `prikljucek-860m-*`, `prikljucek-3425m-*`, `prikljucek-3450m-*`, `rastje-4440m-*`.

- **Priključki** (OSM): 16; pregrada se na ustju odpre, čez njo so oranžni stebrički. Prej jih je bilo narisanih 7, čez nje je tekla pregrada. Nenarisani: 476 L, 502 L, 548 L, 850 D, 3660 L in 3994 L (pot teče skoraj vzporedno s cesto, zato odprtine v pregradi ni mogoče narediti).
- **Dva priključka sta krajša kot v OSM** (`krajsaj` v `tools/cesta/izvoz.py`): 884 D na 28 m (od 25. 12.; prej 54 m): naprej se zaleti v vznožje zidu zgornje ceste in je tam puščala koničast kup (točke so skrajšane ročno v `js/tracks/gudauri.js`, `krajsaj` v skupnem orodju ima še 54); 3493 D na 44 m. Ta je v OSM neasfaltirana (`surface=unpaved`) in gre naprej še vsaj 200 m, a pobočje pod njo prečno vse bolj pada. Prej se je pri 28 m končala z vidnim robom ~1,4 m nad tlemi; zdaj sledi OSM do 44 m, na zadnjih ~26 m se spusti na tla in izgine v teren (`potoni` v `izvoz.py`, konec 2 v `js/world-cesta.js`, samo na tej progi).

  ![Konec stranske ceste 3493 D, pred in po: 3445 in 3465 m](../slike/dodelava/gudauri-3493-pred-po.webp)
- **Gozd 4400–4600 m L**: 22 celic po 10 m, ki so po ESA WorldCover 2021 drevesa in imajo krošnje vsaj 3,5 m, igra pa je tam imela travo ali grmovje, je zdaj gozd (`GOZD` v `js/world-gudauri-obcestje.js`). Večina je pod robom pobočja, zato je razlika s ceste majhna. OSM ima tam grmičevje.
- **Stavbe** (`js/world-gudauri-stavbe.js`): 24 velikih na pravih obrisih iz OSM (prej pravokotniki do 34 x 20 m), nadstrešek črpalke 518 L (`building=roof`) odprt na stebrih, 41 najmanjših (pod 62 m²) z eno etažo. Etaže brez podatka: največ 3, nad 400 m² največ 4 (ocena).
- **Kilometrski kamni**: podvojeni odstranjeni, ostane 5 iz OSM.
- **Melišča**: 252 celic rabe tal je po ESA WorldCover 2021 golih (vsaj 60 % celice), vsaj 30 m od ceste in 40 m od stavb.
- **Travnik**: živo zelene zaplate in rumeni šopi so umirjeni (samo Gudauri). Bež ploskev pri 3090 m so tla bankine nad podpornim zidom, ne napaka v `pulls`.
- **Meritve**: 171 klicev risanja in 521 tisoč oglišč na sliko (meja proge 198 in 706 tisoč).

### Ocene po popravkih (1–5; moja presoja iz podatkov in posnetkov)

C cesta, P predmeti, S stavbe, R rastje in tla; »–«: tam ni ničesar.

| Odsek (m) | C | P | S | R | Zakaj ne 4 |
|---|---|---|---|---|---|
| 0–200 | 4 | 3 | 3 | 4 | luči po oceni (razmik in stran nista na karti); videz stavb neznan |
| 200–400 | 4 | 3 | 3 | 4 | luči po oceni (razmik in stran nista na karti); podstavek 260 L (#2058) |
| 400–600 | 3 | 4 | 4 | 4 | uvozi 476, 502, 548 L niso narisani |
| 600–800 | 4 | 4 | 4 | 4 | |
| 800–1000 | 3 | 4 | 3 | 4 | priključek 850 D ni narisan; videz stavb neznan |
| 1000–1200 | 4 | 4 | 3 | 4 | podstavek 1096 D (#2058) |
| 1200–1400 | 4 | 4 | – | 4 | |
| 1400–1600 | 4 | 4 | 3 | 4 | podstavka 1574 in 1596 D (#2058) |
| 1600–1800 | 4 | 4 | 3 | 4 | etaže 1784 D neznane |
| 1800–2000 | 4 | 4 | 3 | 4 | etaže 1878 D neznane |
| 2000–2200 | 4 | 4 | 4 | 4 | |
| 2200–2400 | 4 | 4 | – | 4 | |
| 2400–2600 | 4 | 4 | – | 4 | |
| 2600–2800 | 4 | 4 | – | 4 | |
| 2800–3000 | 4 | 4 | 3 | 4 | videz stavb neznan |
| 3000–3200 | 4 | 4 | 4 | 4 | |
| 3200–3400 | 4 | 4 | 3 | 4 | podstavek 3260 L (#2058) |
| 3400–3600 | 4 | 4 | 3 | 4 | videz stavb neznan |
| 3600–3800 | 3 | 4 | 3 | 4 | priključek 3660 L ni narisan; podstavek 3660 D (#2058) |
| 3800–4000 | 3 | 4 | 3 | 4 | priključek 3994 L ni narisan; podstavek 3880 D (#2058) |
| 4000–4200 | 4 | 3 | 3 | 4 | videz izvira 4198 L neznan; podstavek 4030 L (#2058) |
| 4200–4400 | 4 | 4 | 3 | 4 | videz stavb neznan |
| 4400–4600 | 4 | 4 | 3 | 3 | videz stavb neznan; gozd L dopolnjen po WorldCover, s ceste je razlika majhna |
| 4600–4770 | 2 | 2 | – | 3 | most 4658–4674 in potok 4666 nista vidna: teren je previsok (#2102) |

### Odprta vprašanja

1. ~~Kje stojijo drogovi luči na 0–304 m (OSM pove samo `lit=yes`)?~~ Odločeno 23. 12. (`gudauri-pot-luci` C): luči stojijo, razmik in stran sta ocena (spodaj).
2. Kakšna je ograja mostu 4658–4674 in kakšen je izvir 4198 L?
3. Etaže, barve in oblike streh pri večini stavb niso na karti: ostanejo ocena.
4. Videz (stavbe, melišča, travnik) čaka na uporabnikov »ok« po slikah.
5. ~~Priključek 2981 D se konča tik za stebrički, v OSM se cesta nadaljuje.~~ Rešeno v tretji fazi (kartica 312).
6. Rešeno v tretji fazi (kartica 311); številke v tem vprašanju so bile izmerjene z zamaknjeno osjo in ne držijo, prave so spodaj. Prvotno besedilo: Višina ceste na koncu: od 0 do 4300 m se z modelom Copernicus GLO-30 ujema na ±5 m, na 4400–4600 m je cesta 8–10 m nad modelom, na 4700 m ~9 m pod njim (`visina-4500m.webp`, `visina-4700m.webp`). Vzrok je zglajen profil, ki se samo vzpenja; del razlike je lahko napaka modela, ker teren prečno na cesto pada za ~0,7 m na meter. Popravek bi spremenil naklon in s tem vožnjo, zato ni narejen. Ali naj ostane?
7. ~~Pot w390817589 (OSM, ~1600 m D, 27 m od ceste) na karti teče skozi stavbo, vrisano pozneje (2025).~~ Odločeno 23. 12. (`gudauri-pot-luci` C): narisana do stavbe (spodaj). Ali pot v resnici še obstaja, viri ne povedo.
8. Na kateri strani ceste stojijo kilometrski kamni in krajevni tabli? OSM jih ima na sredini ceste. Kamni so ostali na dosedanji strani, tabli stojita na desni v smeri v kraj.

### Druga faza (23. 12. 2026, B368)

Primerjava vse proge s kamero za avtom na ~100 m z OSM (API, 23. 12. 2026) in Copernicus GLO-30. Ploskev brez podlage, lebdečih predmetov ali lukenj na posnetkih ni bilo. Os ceste se z OSM ujema na ~0,4 m.

- **Dve poti dodani** (OSM `highway=path`): bližnjica w1322573249 med krakoma serpentine, 2313 m L do 2448 m D, na drugi strani ceste se nadaljuje v že narisano w1322573247; pot w205388852 od vrha stopnic 783 D naprej. Prva se pred ograjo zgornjega kraka konča. Slike `pot-2300m-*`, `pot-2425m-*`, `pot-775m-*`.
- **Kilometrski kamni in krajevni tabli** so bili glede na OSM zamaknjeni za ~6 m (drugo izhodišče kot vse drugo ob cesti); zdaj stojijo pri svojih točkah: 304, 1389, 2426, 3387, 4448 m ter 91 in 4294 m. Premik je majhen in s ceste komaj viden.
- Ker so na novih poteh rastline in skale umaknjene, je nekaj okrasnih skal in šopov drugje ob progi na drugih mestih.
- Smetnjaki in ograja polja (OSM) so že bili narisani (`js/world-realizem11.js`). Pločnik w1424986581 teče ob priključku 2981 D in sodi k vprašanju 5.

### Tretja faza (23. 12. 2026, K24; kartici 311 in 312)

Uporabnik je 23. 12. izbral: 311 = 2 (višino popravimo po javnem višinskem modelu), 312 = 2 (cesto za stebrički podaljšamo po zemljevidu, samo za videz). Slike pred in po (kamera za avtom): `docs/slike/gudauri-faza-3/`.

**311, višina ceste.** Nova meritev osi ceste proti Copernicus GLO-30 (vsak meter): od starta do 4600 m se je cesta z modelom že ujemala na 0–1,8 m (povprečno 0,8 m), ne ±5 m ali 8–10 m, kot piše v vprašanju 6. Prava razlika je bila samo na koncu: profil se je smel samo vzpenjati, zato je bila cesta od ~4640 m do cilja ravna na 2213,4 m, model pa tam pada. Orodje `tools/proga/gudauri-visine.py` odstrani samo učinek tega koraka (enaka mediana in glajenje kot prej); pred 4200 m je sprememba pod 0,05 m.

| Mesto | Prej | Zdaj | Model |
|---|---|---|---|
| 4400 m | 2200,9 m | 2200,5 m | – |
| 4600 m | 2212,0 m | 2211,3 m | – |
| 4660 m | 2213,3 m | 2210,7 m | 2208,9 m |
| 4700 m | 2213,4 m | 2209,6 m | 2208,9 m |
| 4740 m | 2213,4 m | 2208,3 m | 2207,7 m |
| cilj 4771 m | 2213,4 m | 2207,4 m | 2206,7 m |
| 4800 m | 2213,4 m | 2207,2 m | 2203,5 m |

- Naklon v dirki: prej 0,0 do 10,0 %, zdaj −3,5 do 10,0 % (vrh ~2211,6 m pri ~4620 m, nato ~3 % navzdol do cilja). Za ciljem se cesta do ~4960 m znova dvigne (do 11 %, prej do 7,5 %).
- Povprečna razlika cesta – model na 4250–4771 m: prej 2,0 m, zdaj 1,0 m.
- **Ocena**: na 4799–4923 m (za ciljem, pred galerijo) cesta obide rob nad grapo, model s 30 m celicami pa tam kaže grapo (do ~76 m pod cesto). Tam je model zamenjan z ravno črto med koncema. Tudi padec 4640–4771 m je negotov na nekaj metrov: SRTM se od GLO-30 tam razlikuje za 2–10 m.
- Čas avtopilota na uro (serijski reli avto): suho 146,35 s → 146,32 s, dež 177,56 s → 177,50 s. Medalje ostanejo. Hitrost čez cilj v dežju 34,0 → 28,8 m/s, v suhem 34,8 → 35,1 m/s.
- **Rekordi** se od 23. 12. 2026 štejejo na novo (`recId: 'gudauri2'`), ker so višine ceste od ~4200 m naprej drugačne.
- Rob trka (`T.bl`, `T.br`) in os ceste sta enaka kot prej (preverjeno z zgoščeno vrednostjo). Fizika vožnje ni spremenjena; spremenil se je samo naklon ceste.
- Napis na cilju, opis proge in komentator: 2.207 m namesto 2.213 m.
- Most 4658–4674 in potok 4666 (#2102) nista bila na novo preverjena.

**312, priključek 2981 D.** Cesta OSM w104266907 (`highway=secondary`) je bila v igri dolga 21 m, ker bi se trak v merilu proge (11,2 m) za 0,1 m dotaknil hiše iz karte. Širina je zdaj ročno 10,0 m (**ocena**: širina same proge; `sirina` v `tools/cesta/izvoz.py`), zato gre trak mimo hiše in je dolg 64 m (meja orodja), po osi iz OSM. Samo videz: stebrički ostanejo, rob trka je enak, avti tja ne vozijo. Stranski poti w929555642 in w104267283 ter pločnik w1424986581 niso narisani.

**Meja telefona** (844×390, NIZKA): 171 klicev risanja (največ 199), 523 tisoč oglišč (največ 710 tisoč); prej 170 (198) in 523 (719).

**Potreben golden** (samo `golden.yml`): svet proge `gudauri` (višine ceste in trak priključka) in posnetki proge; `tests/golden/perf.json` ostane v mejah.

### Odgovori 23. 12. 2026 (K36; pregled B553 in odločitev `gudauri-pot-luci` C)

Veja `dodelava/gudauri-odgovori-2312` (iz tretje faze). Vožnja, os, širina in višine ceste so enake. Slike pred in po (kamera za avtom; pred = tretja faza): `docs/slike/gudauri-odgovori-2312/`.

**B553, velike okrasne skale.** Po tretji fazi so velike skale (čeri) stale drugje po vsej progi (1700, 1800, 4575 m). Vzrok ni bil daljši priključek 2981, ampak nove višine pri cilju: graditelj prelazov (`js/world-prelaz.js`) iz istega zaporedja naključnih števil najprej postavi bloke ob usekih, nato čeri; za ciljem je zaradi novega terena en blok porabil drugačno število števil, zato so se čeri premešale povsod. Popravek: čeri Gudaurija začnejo pri istem številu kot pred tretjo fazo (`cragDraws` v `PL_LOOK.gudauri`; stikalo samo za to progo, drugi prelazi enaki). Število je po stopnji grafike (B576): NIZKA 12960, SREDNJA in VISOKA 16398, ker je bilo že pred tretjo fazo pri NIZKI blokov manj. Izmerjeno na vseh treh stopnjah: vse čeri do ~4530 m po startu so spet na mestih izpred tretje faze (0 razlik); drugačne so samo v zadnjih ~240 m pred ciljem in za njim, kjer se je teren namerno spremenil (34 jih je odpadlo, 39 novih; 5 blokov za ciljem). Sliki `skale-1800m-*`, `skale-4575m-*`.

**`gudauri-pot-luci` C: luči in pot do stavbe.** Kartice z besedilom možnosti ta seja ni našla (ne v `docs/vprasanja.md`, ne na #2098); C je razumljen po vprašanjih 1 in 7.

- **Pot w390817589** (OSM `highway=path`, API 23. 12. 2026; ~1590–1630 m D, 27–63 m od ceste): narisan je del do ~60 m od ceste, zemljena, 1,2 m. Na karti teče 27 m skozi stavbo w1389724930; v igri se na obeh straneh konča ob steni te stavbe (znotraj nje je ni). Ceste se ne dotakne. Sliki `pot-1580m-*`.
- **Luči na 0–304 m** (OSM `lit=yes`): 8 uličnih svetilk (`World.cesta.svetilka`, kot na Medeu), vsakih 40 m na desni strani, 2 m za črto pregrade; kjer je tam priključek, pot ali drug predmet, se svetilka zamakne do 9 m ali stoji na levi. **Razmik in stran sta ocena** (na karti nista). Samo grafika, brez trkov, v kosih pokrajine (brez novih klicev risanja). Slike `luci-140m-*`, `luci-260m-*`.
- Ob novi poti in svetilkah so trave in drobne rastline umaknjene; velike skale zaradi tega niso premaknjene (izmerjeno: 0 razlik). Tudi drobni material ob robu drugje ostane na mestu (B576): žrebi se izvedejo kot prej, kar bi stalo v novih krogih, se samo ne nariše (izmerjeno na treh stopnjah: odpadejo 4 trikotniki ob poti, nič se ne premakne).
- Golden: `tests/golden/proge/gudauri.json` (svet) se z namerno spremembo razlikuje; osveži ga Združevanje.

## Videz kot v resnici (25. 12. 2026, #2308)

Veja `proge/gudauri-videz-2512` (izhodišče `main` b4d5c62bf), slike prej in potem `slike/gudauri-videz-2512`. Samo grafika v treh datotekah te proge (`js/world-gudauri.js`, `js/world-gudauri-obcestje.js`, `js/world-gudauri-stavbe.js`) in ena krajša stranska pot v `js/tracks/gudauri.js`; os, širina, višine ceste, trki, fizika in kamere so enaki. Metri od starta, L levo, D desno.

**Viri.** OSM (API 25. 12. 2026, ODbL): lastnosti ceste, potok, prepust, grmovje, gozd, stavbe z etažami, poti, oprema. Copernicus GLO-30: nakloni brežin (tla v igri). Sentinel-2 L2A (2. 9. 2024, 31. 7., 3. 8., 30. 8. in 31. 8. 2025; vsebuje spremenjene podatke Copernicus Sentinel): barva tal in streh. Splet: samo **izvlečki iskalnika** (strani omrežje seje ni odprlo; uporabljena so dejstva, nobena slika ali daljše besedilo): [lavni tok Gudauri–Mleti](https://repository.geologyscience.ru/bitstreams/e0ba0028-6aeb-4af0-9130-d62484344d6e/download), [cesta po toku, rdečkasti andezit](https://bibliotekar.ru/2-7-29-geologiya-kavkaza/52.htm), [subalpska zelišča](https://www.researchgate.net/publication/358384621), [travniki, EBRD Dariali](https://www.ebrd.com/english/pages/project/eia/45542atbc.pdf), [brezovo krivulje na 2240 m](https://aj.tubitak.gov.tr/botany/issues/bot-13-37-6/bot-37-6-12-1301-38.pdf), [krivulje do 3 m, ADB Kvešeti–Kobi](https://www.adb.org/sites/default/files/project-documents/51257/51257-001-dpta-en.pdf) (pri zadnjem eden od dveh dokumentov ADB).

| Kaj | V resnici (vir) | V igri prej | Zdaj |
|---|---|---|---|
| Tla ob cesti | paša in senožeti, trava do vozišča, vmes golo in gramoz (Sentinel-2 31. 8. 2025; subalpski travniki z *Bromopsis variegata*, *Agrostis*: študija EBRD za Dariali) | enobarvna bež-olivna ploskev z raztegnjenim vzorcem in ostrimi zaplatami, rjava črta ob asfaltu | trava, gramoz in skala s svojimi teksturami po barvi in naklonu tal, brez ponavljanja in brez črte ob robu |
| Trava in zelišča | visoka zelišča subalpskega pasu (*Trollius*, *Geranium*, *Betonica*: pregled rastja gruzijskega Kavkaza) | rumene piramide na redko | šopi trav in listov, ki se redčijo na golem; redki cvetovi |
| Grmi in drevesa | gozdna meja: brezovo krivulje *Betula litwinowii*, »up to 3m tall«, z jerebiko in kavkaškim rododendronom (presoji vplivov ceste Kvešeti–Kobi, ADB); grmovje OSM w846666874 4316–4644 D do ceste, w846666597 4848–4882 L | temni šestkotniki, visoka drevesa | nizke večdebelne breze (do 3,3 m), preproge rododendrona, grmi; **iglavcev in brina ni** (noben vir) |
| Skale ob strminah | cesta teče po lavnem toku Gudauri–Mleti: temno siv masiven andezit in trahiandezit (članek 2006, repository.geologyscience.ru); nižje proti Mleti rdečkasti andezit skozi zeleno grmovje (vodnik, bibliotekar.ru) | gladke olivne ploskve; stoječe plošče; ogromne sive krogle ob cesti (860 L, 1300 D, 1800 D, 2900 D, 3300 L, 4700 D) | kjer ima višinski model naklon nad ~36°, razpokane skalne stene s policami trave (najbolj 4400–4720 D, 1300 L, 3900 D), pod robom ceste samo posamezni grebeni; temno, oglato kamenje v skupinah; velikih krogel in plošč ni |
| Zidovi | vira ni; po lavi ob cesti | svetel bež zidak v ravnih vrstah | na istih mestih lomljen temen andezit z malto |
| Odbojne ograje | vira ni (OSM nima nobene) | tanka cev | na istih mestih jeklena ograja z W-profilom na stebričkih |
| Potok 4666 m | OSM w571729386 (pobočje D), prepust w571729385 (`tunnel=culvert`), w571729393 (L čez rob, 7,1 m od osi) | ni bil narisan | struga s kamni in tekočo vodo do obeh glav prepusta; **širina (~1,2 m vode) je ocena**; most w170403209 ima v OSM samo `bridge=yes`, zato ograja mostu ni narisana |
| Stavbe | obrisi in etaže OSM; hoteli opisujejo kamen, les, omet in balkone (izvlečki; imen ni v igri); strehe temno sive, nekaj rdečih (Sentinel-2) | črni pasovi oken, sivi podstavki, enake strehe | okna v okvirih po etažah, balkoni, les in kamen, napušči; barva strehe nad 120 m² izmerjena; podstavkov ni |
| Oprema | OSM: 2 prehoda (176 in 722 m), postajališče 625 L, klopi, smerokaz, stolp, 5 kilometrskih kamnov, poljska ograja w1018915805 (118–166 L), zabojniki | narisano, zabojniki in ograja v skupni datoteki | isto, zabojniki in ograja prerisani v datoteki proge; postajališče iz preperelih betonskih plošč |
| Cesta | OSM: glavna cesta (`trunk`), `lanes=2`, `surface=asphalt`, brez pločnika (w104267735), osvetljena od 0 do 304 m (w1270834030, w1270828860); širine, bankin in črt nima | dvopasovni asfalt, široko 10 m, luči na 0–304 m | enako: širina, asfalt in črte niso del te naloge; nov je samo rob proti tlom |
| Svetloba | 31. 8. ob 15.34 po krajevnem času je sonce nad Gudaurijem v azimutu 236° in na višini 43° (izračun po enačbah NOAA); barve neba ne potrdi noben vir | azimut 236°, višina 42° | enako: lega sonca se ujema; nebo in luč sta skupna |

### Rastje

Kje kaj raste, določa raba tal (ESA WorldCover, višina krošenj) in OSM: na »gozdu« breze krivulje (72 %), grmi in rododendron, na »grmovju« rododendron in grmi, na travniku skoraj nič. Drevesa so visoka 1,5–3,3 m, široka 1,8–3,9 m (izmerjeno v igri). Oblika ostaja »mehke krogle« (5. 11. 2026).

### Česar viri ne potrdijo

Širina vozišča, bankine, jarki, robniki, barva in vrsta črt, odbojne ograje, podporni zidovi, ograja mostu, širina potoka, dimniki in frčade. To je ostalo, kjer je bilo (lepše narisano), ali pa ni narisano. Niso narisani: rdečkasti stebri andezita (vir jih navaja samo med Križevim prelazom in Mleto), stebrasti bazalt (najnižji ovinek spusta proti Mleti, zunaj te proge) in izvir pri 4198 L (OSM samo `natural=spring`, brez podatka o videzu). Galerija w104267185 (od ~4964 m) je za ciljem (4772 m) in se z dirke ne vidi.

### Zima in jesen

Sneg leže po naklonu tal: na strmem ostane skala, na njenih policah je sneg, šopi trave so skriti. Jeseni je trava slamnata in olivna. Tla, bankine in skale to rišejo same (`noSeason`), da jih skupno barvanje letnih časov ne prebarva še enkrat.

### Meritve

| | Prej (`main` b4d5c62bf) | Zdaj |
|---|---|---|
| Klici risanja, 6 mest (`tools/obremenitev.mjs`) | povprečno 178, največ 219 | povprečno 145, največ 177 |
| Oglišča, ista mesta | povprečno 549 tisoč, največ 689 tisoč | povprečno 379 tisoč, največ 493 tisoč |
| Telefon (`perf.test.mjs`) | 156 klicev (največ 176), 597 tisoč oglišč (največ 727), JS 1,61 ms | 131 (143), 455 tisoč (563), 1,51 in 1,72 ms (v mejah šuma enako) |
| Od »Start« do prve slike dirke (`tools/start-dirke.mjs`, telefon ležeče, procesor ×4 počasnejši, po dve meritvi) | 7,8 in 7,0 s | 9,2 in 9,1 s |

Zgradba proge je bila sprva za polovico daljša od sedanje (13,8 s do prve slike); talne slike, skale in šopi trave se zdaj računajo hitreje, vsote oglišč in slike so ostale enake. Pomnilnik se ob ponovnih obiskih proge ne polni.

### Testi

`npm run test:related` 26 od 26 (`tests/gudauri.test.js` 18 od 18); golden vožnje (7 scenarijev) in dirke (5) te proge enaki kot na `main`; v brskalniku `world2`, `gfx`, `stavbe`, `ograje`, `okolje`, `perf` in meni zeleni. V `browser/world` se razlikuje samo prstni odtis sveta (1802 mrež, 933.005 oglišč, 79.559 primerkov); ovire (122) in gledalci (140) so enaki.

### Za skupne datoteke (tu niso spremenjene)

- `tools/cesta/izvoz.py`, `krajsaj` za Gudauri: `(884, 1, 54)` v `(884, 1, 28)`, sicer naslednji izvoz vrne kup pod zidom.
- `js/world-sneg.js`: tabela `LOOK` nima Gudaurija; potrebna sta samo `x` (strehe, kamni) in `t` (drevesa), **brez `g`**, ker tla sneg rišejo sama.
- `js/world-realizem11.js`: del za Gudauri se ne kliče več (zabojniki in poljska ograja so v `js/world-gudauri-obcestje.js`) in se lahko odstrani.
- `js/world-prelaz.js`: bankina je ena ravna ploskev z ostrim robom proti tlom; podporni zid pri ~1470 L se konča v konici nad jarkom.
- Prstni odtis sveta (golden) te proge se zaradi nove grafike razlikuje; osveži ga Združevanje.

### Zasluge (za ločen PR z dokumenti, O-19-4)

V `docs/zasluge/gudauri.md` je treba dodati (nato `node tools/zasluge.mjs`), najpozneje hkrati s to vejo; OSM, Copernicus DEM in ESA WorldCover so že navedeni:

- Barve streh Gudaurija (stavbe nad 120 m² ob cesti; `js/world-gudauri-stavbe.js`): Contains modified Copernicus Sentinel data (2024–2025): Sentinel-2 L2A, posnetki 2. 9. 2024, 31. 7., 3. 8. in 30. 8. 2025 (prek [Sentinel-2 Cloud-Optimized GeoTIFFs na AWS](https://registry.opendata.aws/sentinel-2-l2a-cogs/)).

## Svetloba, sence in drobni detajli (27. 12. 2026, krog 3, #2308)

Veja `proge/gudauri-videz3-2712` (izhodišče `proge/gudauri-videz-2512` + `main` 82df0a97a), slike prej in potem `slike/gudauri-2712`. Spremenjena je samo grafika v `js/world-gudauri.js`; os, širine, višine, trki, fizika in kamera so enaki. Novih podatkov o kraju ni: lega rastlin, skal in kamnov ostaja po virih zgoraj, videz listja, lišaja in jakost senc pa sta moja presoja iz posnetkov.

| Kaj | Prej | Zdaj |
|---|---|---|
| Grmi, breze, rododendron | gladke zelene krogle z oglatim robom | listje s temnimi vrzelmi, ob robu krošnje raztrgan obris (na NIZKI samo listje, obris ostane) |
| Kamni | gladki, sivi, brez sence | zrnat kamen s svetlejšim lišajem; mečejo senco (na NIZKI ne) |
| Stik s tlemi | kamni, grmi in šopi trave so »lebdeli« na tleh | mehka temna lisa pod vsakim, položena po naklonu tal; do 125 m od kamere, v snegu skrita |
| Trava | nekateri šopi pretemni | barva bližje tlom |
| Skale na NIZKI | mreža 1,2 m | mreža 1,7 m, da nove lise ne podaljšajo nalaganja |

Jeseni in pozimi: listje in kamni dobijo skupne barve letnega časa, lis v snegu ni.

| Meritev | Prej | Zdaj |
|---|---|---|
| Telefon (`perf.test.mjs`, NIZKA) | 131 klicev (največ 143), 455 tisoč oglišč (563) | 135 (146), 456 tisoč (565), JS 1,26 ms |
| Gradnja sveta na NIZKI (brez upočasnitve, povprečje treh) | 1060 ms | 1062 ms |
| Gradnja sveta na SREDNJI (enako) | 1311 ms | 1351 ms (+3 %) |
| Od »Start« do prve slike na VISOKI (`tools/start-dirke.mjs`, procesor ×4 počasnejši, po dve meritvi) | 7,6 in 8,2 s | 8,4 in 8,5 s (okoli pol sekunde več; meritvi se precej razlikujeta) |

`tests/gudauri.test.js` 18 od 18. V `browser/world` se razlikuje samo prstni odtis sveta (1879 mrež, 996.004 oglišč); ovire (122), gledalci (140) in primerki (79.559) so enaki.

Ostaja: iskanje slike zidu v `ground()` še vedno vzame prvo sliko 256×256 iz `ownTex`; deluje, a je krhko.

### Popravek po pregledu K862: čas sličice na NIZKI (28. 12. 2026)

Senčilnik tal je na NIZKI bral teksturo večkrat na piksel, razlika proti `main` je prišla iz krogov 1 in 2. Zdaj na NIZKI bere sliko trave enkrat od blizu in enkrat od daleč, strmina dobi samo sliko s strani, kamor najbolj gleda, široke lise računa po ogliščih, odvečna branja skupnega materiala tal (`pkGroundMat`) pa so izpuščena. SREDNJA in VISOKA sta enaki. Videz na NIZKI je skoraj enak; v snegu ni več drobne zrnatosti, trava je malo bolj enakomerna.

Mediana časa sličice v ms (844×390, sence, stoječ avto, izmenične sličice v istem brskalniku; programski izris brez grafične kartice, zato šteje razmerje; telefon ni izmerjen):

| | 860 m | 1300 m | 3300 m | 4600 m | Povprečje |
|---|---|---|---|---|---|
| `main` (ace604630) | 112,5 | 98,0 | 103,3 | 101,5 | 103,8 |
| krog 3 pred popravkom | 149,2 | 137,2 | 138,0 | 157,9 | 145,6 (+40 %) |
| krog 3 po popravku | 97,4 | 93,0 | 93,0 | 102,4 | 96,5 (−7 %) |

## Značaj kraja (28. 12. 2026, krog 4, #2308)

Veja `proge/gudauri-videz4-2712` (izhodišče krog 3 s popravkom, 435c910), slike prej in potem `slike/gudauri-2712`. Dodano je samo tisto, kar je ob cesti v OSM; os, širine, višine, trki, fizika in kamera so enaki. Imen podjetij ni.

| Kaj | Vir (OSM) | Prej | Zdaj |
|---|---|---|---|
| Bencinska črpalka pri ~480–540 m | w1196723874 | nadstrešek nad travo | ploščad do roba asfalta, dva otoka s po dvema črpalkama, parkirana vozila; trava in šopi tam ne rastejo |
| Zapornica pri ~2010 m | zapornica v OSM | samo cesta | drog z rdečimi in belimi polji |
| Parkirišče pri ~2950 m | n8620768497 | prazno | trije parkirani avtomobili |
| Pločnik | w1424986581 | ga ni bilo | 1,5 m širok |
| Plačilna terminala in peti zabojnik | točke v OSM | jih ni bilo | narisani; iz kamere za avtom komaj opazni |

Moja presoja (OSM tega ne pove): barva ploščadi in pločnika, oblika črpalk in terminalov, tip, barva in lega parkiranih vozil. Obrobe ploščadi tečejo do 0,25 m od asfalta, da bela črta ostane čista.

NIZKA: ploščad ima redkejšo mrežo, mreža skal je 2 m (krog 3: 1,7 m), iskanje hiš najprej izloči oddaljene (velja za vse nastavitve, izid je enak).

Ni narisano: oblaki in sneg na višini (delo računa partyslo, `js/world-visina.js`), pomladni videz, kilometrske številke, stranišča (v OSM ležijo v tlorisu hiše), druga zapornica (njena cesta ni narisana).

Mediane (gradnja sveta: 7 izmeničnih zagonov na vsako stran; čas sličice: kot v tabeli zgoraj):

| Meritev na NIZKI | `main` | Krog 4 |
|---|---|---|
| Gradnja sveta | 1021 ms | 1058 ms (+3,6 %; prejšnji niz +9,1 %) |
| Čas sličice, povprečje štirih mest | 105,0 ms | 97,2 ms (−7 %; krog 3 po popravku 97,1 ms) |
| Klici risanja na sličico (največ) | ni merjeno | 135 (147) |
| Oglišča na sličico (največ) | ni merjeno | 456 tisoč (563 tisoč) |

### Hitrost na VISOKI (28. 12. 2026, K1063)

Spremenjen je samo `js/world-gudauri.js`; videz, os, trki in fizika so enaki. Pred popravkom je bila veja pri 860–4700 m (VISOKA, polne sence, suho) 14–45 % počasnejša od `main`. Čas gre skoraj ves za slikovne pike (~65 % časa sličice), klici risanja in oglišča so postranski.

| Vzrok | Popravek |
|---|---|
| Teren se je risal pred krošnjami, šopi, kamni in cesto (vrstni red ni zajel gnezdenih mrež) | teren, bankina in skala se rišejo zadnji med neprozornimi: zakrite pike se ne računajo (največji prihranek) |
| Senčilnik tal in bankine je bral slike, ki jih je potem prepisal | odvečna branja so izpuščena, slike s strani se berejo le, kjer imajo delež |
| Krošnje in kamni so brali sliko z vseh strani; ploskve grmov so tičale v sosednjih | branje po deležu; ploskve, ki so cele znotraj krošnje, so odstranjene (−13 %) |
| Šopi in krošnje: 17 branj sence in fina (anizotropna) slika | 5 branj sence, navadna slika |

Mediana 15 izmeničnih parov proti `main` d7b2d5e (844×390, kamera 1,4, stoječ avto, programski izris brez grafične kartice, zato šteje razmerje; telefon ni izmerjen):

| Nastavitev | Suho: 4400 / 4500 / 4700 m | Dež: 4400 / 4500 / 4700 m |
|---|---|---|
| VISOKA, polna kakovost, polne sence | +6,8 / +6,5 / +3,7 % | +6,8 / +7,5 / +6,4 % |
| VISOKA, navadna kakovost, polne sence | +18,6 / +7,1 / +7,2 % | +9,5 / +8,9 / +7,7 % |
| VISOKA, polna kakovost, cenejše sence | +15,0 / +19,5 / +10,8 % | +14,4 / +15,4 / +11,8 % |
| VISOKA, navadna kakovost, cenejše sence | +22,7 / +20,2 / +20,5 % | +16,0 / +17,8 / +19,9 % |
| SREDNJA | +11,8 / +12,9 / +13,9 % | +11,5 / +16,5 / +10,8 % |
| NIZKA | −19,2 / −11,3 / −8,9 % | −20,4 / −6,5 / −12,3 % |

Pri polni kakovosti in polnih sencah še 860 m −6,7 / −9,5 %, 1800 m −6,4 / −5,3 %, 4600 m +3,7 / +2,0 % (suho / dež). **Cilj +10 % torej drži pri polnih sencah (razen 4400 m, navadna kakovost, suho), pri cenejših sencah in na SREDNJI ne.** Pribitek je tam v ms podoben (~20–45 ms), `main` pa je hitrejši. Pri 4500 m ga nosijo predvsem šopi trave (~22 ms) in tla s skalami (~22 ms), torej potrjeni videz.

Preizkušeno in zavrženo (prihranek do ~2 %): razvrščanje krošenj in šopov po razdalji, cenejše branje srednjega vzorca tal, senca samo na osvetljenih pikah. Šopi do 85 m namesto 135 m prihranijo 1–3 % in se vidijo (ni vključeno).

### Redkejša trava na najpočasnejših odsekih (29. 12. 2026, K1155)

Po odločitvi uporabnika (»poenostavi travo samo tam, kjer je prepočasno«) stoji na treh odsekih manj gruč trave (`TUFT.redko` v `js/world-gudauri.js`, metri od starta): 840–1060 m četrtina, 1185–1430 m 40 %, 4170–4880 m četrtina, s prehodom ~30 m. Z gručo odpade tudi njena senca. Skupaj 48 289 → 39 899 šopov. Drugje je vsak šop bitno enak kot prej (preverjeno), NIZKA je nespremenjena; pozimi trave ni.

Čas sličice proti `main` 63aa277 (844×390, kamera 1,4, stoječ avto, programski izris; mediana 15 izmeničnih parov, nad +8 % 41 parov; prej → potem v %):

| Nastavitev | 900 m | 1200 m | 1300 m | 4300 m | 4400 m | 4500 m | 4600 m | 4700 m |
|---|---|---|---|---|---|---|---|---|
| VISOKA, navadna kakovost, cenejše sence, suho | 23 → **16** | 17 → **14** | 13 → 6 | 22 → **17** | 21 → **15** | 18 → 10 | 20 → **11** | 22 → **15** |
| enako, dež | 17 → 8 | 14 → 6 | 14 → 6 | 28 → **17** | 21 → **12** | 19 → **10** | 21 → **11** | 21 → **12** |
| VISOKA, polna kakovost, cenejše sence, suho / dež | 19 → **13** / 13 → 5 | 14 → 8 / – | | | 18 → **12** / 17 → **11** | | | 18 → **12** / 16 → **12** |
| VISOKA, navadna kakovost, polne sence, suho / dež | 15 → 7 / 10 → 4 | 8 → 5 / – | | | 14 → 8 / 11 → 5 | | | 13 → 10 / 16 → 8 |
| VISOKA, polna kakovost, polne sence, suho / dež | 9 → 5 / 8 → 0 | 4 → 0 / – | | | 10 → 4 / 6 → 3 | | | 12 → 8 / 9 → 6 |
| SREDNJA, cenejše sence, suho | 19 → 9 | 16 → 8 | 19 → **11** | | 23 → **15** | 24 → **14** | | 23 → **17** |

Krepko: nad mejo 10 %. Še: 800 m 13 → 10, 4200 m 10 → 5, 4800 m 12 → 9 (prva vrstica). VISOKA pozimi −17 … +3 %, NIZKA s cenejšimi sencami v suhem, dežju in pozimi −11 … −37 %.

**Meja 10 % torej drži pri polnih sencah, pozimi in na NIZKI, pri cenejših sencah na VISOKI in na SREDNJI pa ne povsod.** Trava sama je ne more doseči: tudi povsem brez nje ostane na VISOKI (navadna kakovost, cenejše sence, suho) 900 m +12, 4300 m +14, 4400 m +17 in 4700 m +13 %, četrtina pa je v mejah napake enako hitra kot nič. Preostanek nosi drugi potrjeni videz (tla, skale, krošnje). Raztros posameznih parov je ±5–8 odstotnih točk.

### Krog 7: deset najšibkejših mest (29. 12. 2026, K1184)

Vse v datotekah te proge; trasa, višine, fizika in trava so nespremenjene.

1. **Skale 4300–4700 m pozimi:** prej oglati trikotniki, zdaj gladka smer ploskve po ogliščih in sneg po naklonu z raztrganim robom (`skale()`, `groundShader`).
2. **Skale 1350, 1600, 2100 in 3100 m pozimi:** enako.
3. **Rob snega na pobočjih:** prej cikcak po mreži tal, zdaj raztrgan po vzorcu.
4. **Pešpoti poleti:** prej svetli ravni trakovi, zdaj kolesnici, trava med njima in raztrgan rob (`poti()`).
5. **Pešpoti pozimi:** poteptan sneg namesto kremastega traku.
6. **Lopi pri 350 in ~4100 m:** lesene deske, vrata, okence in pločevinasta streha namesto gole škatle z modro streho.
7. **Potok pri 4600 m:** pozimi zasnežen rob struge.
8. **Grmi pozimi:** zasneženi, prej zelenkasto rumeni.
9. **Galerija pri 5100 m:** čez streho nasip s podlago terena in skalnima čelnima stenama (`nasip()`), prej enobarvna plošča.
10. **Rob ob cesti pozimi (VISOKA):** umazan posip v snegu namesto zeleno-rumenega pasu; brez sivih ploščic senc ob skalah.
    Dopolnitev (31. 12. 2026, K1868): pri 4600 m in cilju je bil del pasu še rjast z zelenimi lisami, ker prehod asfalta v tla (`js/world-prehod.js`) barvo tal ogreje v suho zemljo. Pozimi je zdaj siva brozga (`World.prehod.zimski`), drugi letni časi so enaki. Temna ploskev za parkiriščem pri cilju je podporni zid, enaka je poleti.

Nasip ima svoj material z varčnim senčilom tal (različica za NIZKO) in se nariše pred terenom, ki ga zakriva: s senčilom terena je bil pribitek pri 5050 m na VISOKI 10–15 %, zdaj 4–7 %, na videz enako.

Čas sličice proti osnovi 8a5b5291b (prejšnja veja s skupno osnovo grafike; 844×390, kamera 1,4, stoječ avto, programski izris; mediana 15 izmeničnih parov, v %; suho / dež / zima):

| Nastavitev | 350 m | 1350 m | 1600 m | 4400 m | 4600 m | 5050 m |
|---|---|---|---|---|---|---|
| VISOKA, navadna kakovost, cenejše sence | 2 / −1 / 1 | 0 / 0 / 0 | 1 / 2 / 2 | 1 / 1 / 1 | 1 / 1 / 1 | 6 / 6 / 7 |
| VISOKA, polna kakovost, polne sence | 0 / 1 / 0 | 0 / 1 / 0 | 1 / 1 / 0 | −2 / 0 / −1 | 0 / −1 / 0 | 4 / 7 / 6 |
| SREDNJA, cenejše sence | −1 / 0 / −5 | 2 / −2 / −6 | −2 / 1 / 4 | 4 / 1 / −1 | 0 / −3 / −4 | 2 / 5 / 3 |
| NIZKA, cenejše sence | 2 / 2 / 1 | 2 / 1 / 0 | 1 / 2 / 1 | 2 / 0 / −1 | 0 / 0 / 0 | 4 / 7* / 3* |

\* 41 parov (s 15 pari 8,5 in 8,3 %). Vrednosti za 350–4600 m so izmerjene pred pocenitvijo nasipa, ki se tam ne vidi. Raztros na SREDNJI in pri 5050 m je večji (četrtini tudi −17 in +32 %).

## Hitrost na VISOKI (P6) in podlaga po fotografijah (P18, 1. krog) – 1. 1. 2027

Veja `proge/gudauri-P18-0101` (izhodišče `zbirna/krog16`, 2664cb22). Samo `js/world-gudauri.js`, `js/world-gudauri-obcestje.js`, videz v `js/tracks/gudauri.js` in test `tests/gudauri-vid.test.js`; potek, širina ceste in fizika so isti. Koda je končana, golden še ni osvežen (spodaj).

**Viri.** Fotografije z Wikimedia Commons samo kot zgled za videz, v igri ni nobene: »Gudauri August 2013 01« in »04« (17. 8. 2013), »Gudauri Blick auf die Heerstraße 26« in »32« ter »Gudauri Landschaft 37« (2. 6. 2018), »Gudauri, summer - panoramio« (19. 7. 2010), vse CC BY-SA 3.0. Ceste in obris bencinske postaje: OSM (1. 1. 2027, ODbL). Barve so izmerjene glede na asfalt iste fotografije: zelen travnik 0,35/0,47/0,13, rjast 0,53/0,53/0,21, pas zemlje ob asfaltu 0,58–0,70 (nevtralno siv), skale okrog 0,5, približno četrtina rdečkastih.

**P6, narejeno.** Tisoč oglišč na VISOKI, prej → po P6 (pred P18): z nasprotniki 2286 m 1032 → 615, 1135 m 829 → 520; vožnja 900 m 1320 → 541, 4400 m 1256 → 572; največ 607 (4530 m), klicev največ 210. SREDNJA največ 872 → 661.

**P18, narejeno.** Travnik in rob ceste, šopi trave (6 namesto 18 indeksov; deleži K1155 so isti, na golih krpah šopov ni), kamni (okrog 4290 namesto 7555, tri oblike), grmi, gola tla v dveh vrstah, 16 stranskih cest in tla bencinske postaje. Podlago v OSM imata samo cesti 2022 D (asfalt) in 3493 D (neutrjena), pri drugih je ocenjena po razredu. Lastna ocena brez vira: obrabljeni robovi, kolesnice, razpoke, uhojen sneg, madeži in goli pasovi na postaji.

**Popravljeno v drugem koraku (051b37d4).**
- Dež: mokri film in mokra barva asfalta sta prekrila tudi peščene stranske ceste. Zdaj ju `gdMo` v `groundShader` (samo `cesta`) omeji na delež asfalta; pesek ostane pesek, asfalt in tla postaje so mokri.
- Postaja, NIZKA: trava je na dveh mestih gledala skozi tla. `lift` v `js/world-gudauri-obcestje.js` zdaj preveri še četrtini stranice, ne samo sredine.

**Meritve po P18.** Vse v oblaku s programskim WebGL: čas velja samo za primerjavo z izhodiščem, ne za telefon.

| Stopnja | Čas slike suho, ms (prej → potem) | Dež, ms | Tisoč oglišč, povprečje 4 mest | Največ z 21 nasprotniki, 26 mest: klici / tisoč oglišč | Šopi |
|---|---|---|---|---|---|
| NIZKA | 89 → 82 | 90 → 79 | 387 → 330 | 207 / 518 | 21.938 |
| SREDNJA | 242 → 196 | 252 → 193 | 663 → 353 | 278 / 572 | 36.028 |
| VISOKA | 255 → 213 | 250 → 209 | 741 → 386 | 278 / 593 | 36.028 |

Prvi trije stolpci: `tools/cas-slike.mjs --n=5`, en zagon; izhodišče 2664cb22. Največ je bilo izmerjeno z vsemi nasprotniki tik pred igralcem, na vsakih 200 m (največ pri 1400 in 4600 m).

**Pregledano na slikah.** VISOKA: suho, dež, jesen, jesen v dežju, sneg, noč, noč v dežju in pokončno; NIZKA: suho, dež, jesen, noč in pokončno. Novih napak ni. Slike prej in potem: veja `slike/gudauri-P18-0101`, mapa `p18/`.

**Testi.** `npm run test:related` 30 od 30 lokalnih, `tests/shards.test.js`, `node tools/stamp.js --check`: v redu. Brskalniški `cesta`, `promet-kav` in `okolje` še tečejo.

**Manjka.** Osvežitev golden in ostali brskalniški testi na GitHubu. SREDNJA je samo izmerjena, na slikah ni pregledana. Posnetki v meniju (`assets/tracks/gudauri*.webp`) kažejo še stari videz.

**Golden.** Posnetki niso osveženi in niso pognani. P6 jih po pričakovanju ne spremeni, P18 spremeni odtis proge: širina prehoda, število šopov in kamnov, barve, barvni podatek stranskih cest, tla postaje kot svoja mreža.

**Za skupno kodo** (ni spremenjeno): film dežja prekrije vse s sliko asfalta; `js/vzmetenje.js` na golih tleh blizu kamere riše temne lise (tu oslabljene samo za to progo). Popravka nevidne ograje (`popravek/gudauri-K1732-3112`, `proge/gudauri-ograja-K1715-3112`) v `zbirna/krog16` nista vključena.
