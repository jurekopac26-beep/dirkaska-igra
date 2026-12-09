# Optimizacija: delež klicev in oglišč po gradnikih (O-3-16)

Lastnik: partyslo (O-3-14 optimizacija igre).

## Zakaj
Seji #1432 (Aguascalientes) in #1440 (Quezaltepeque) sta pokazali, da datoteka proge v najtežjih okvirjih da le nekaj odstotkov klicev risanja in oglišč; večino dajo skupni gradniki (kosi scenerije in stebrički ograj v `js/world-rbring.js`, travni šopi in drevesa v `js/world-chase-bt*.js`, avti v `js/render.js`, teren, obzorje). Optimizacija po progah je zato pogosto zaman. Ta tema izmeri, kje je kaj, na vseh progah.

## Naloga
1. Orodje `tools/perf-delez.mjs` (novo): za vsako progo iz `tests/golden/perf.json` naloži progo v brskalniku (kot `tests/browser/perf.test.mjs`, mesta iz `js/perf-mesta.js`), v najtežjem okvirju razvrsti vidne mreže po izvoru (datoteka proge, world-rbring, chase-bt*, teren, obzorje, avti, ostalo) in sešteje klice in oglišča po skupinah. Igre ne spreminjaj: izvor ugotovi od zunaj (ime, material, uporabniški podatki, sklad ob ustvarjanju v orodju).
2. `docs/optimizacija-delez.md`: tabela po progah (klici in oglišča skupaj, delež proge, delež vsakega skupnega gradnika), povzetek:
   - proge, kjer ima datoteka proge vsaj 25 % klicev ali oglišč (smiselne za optimizacijo po progah);
   - skupni gradniki z največjim skupnim deležem in ocena prihranka, če bi jih poenostavili (slika enaka);
   - kje so vrednosti v `perf.json` zastarele (npr. Quezaltepeque 280 klicev in 863 tisoč oglišč v datoteki, izmerjeno 234 in 419 tisoč).
3. Brez sprememb `js/*`, `tests/golden/*`, prog in fizike. Brez `golden:update`.

## Meje
Samo `tools/perf-delez.mjs` (novo) in `docs/optimizacija-delez.md`. Če meritev vseh prog traja predolgo, najprej proge z največ klici v `perf.json`, ostale v predajo.

## Rezultati (3. 12. 2026, veja `optimizacija/delez-gradnikov`)
Izmerjeno z `node tools/perf-delez.mjs` na vseh 79 progah iz `perf.json` (~15 s na progo, skupaj ~20 min; JSON z razčlenitvijo po funkcijah gre v `--out`, ne v repozitorij). Merjenje je isto kot v `tests/browser/perf.test.mjs`; okvir je najtežji (največ klicev) od šestih mest, klici vključujejo senčni prehod. Skupine: **proga** = `js/tracks/<id>.js` in `world-*.js` samo te proge; **rbring**, **chase-bt** = `js/world-rbring.js`, `js/world-chase-bt*.js`; **teren**, **obzorje** po pravilih v glavi orodja; **avti** = vse pod avtom (`js/render.js`); **ostalo** = drugi skupni gradniki (`world-prelaz.js`, `world-gore.js`, `world.js` finish, delci, ptice …).

### Povzetek
- Na vseh 79 progah skupaj (16 692 klicev, 40,4 milijona oglišč): **avti 45 % klicev / 13 % oglišč**, proga 13/22, ostalo 26/35 (od tega `world-prelaz.js` 12/18, `world-gore.js` 2/4, `world.js` 5/5), rbring 7/13, chase-bt 7/13, obzorje 1/3, teren 0/1.
- Datoteka proge da vsaj 25 % klicev ali oglišč na **26 progah** (spodaj); na ostalih 53 optimizacija po progah skoraj nič ne prinese.
- Največji porabnik klicev povsod so **avti** (povprečno 95 klicev na progo, 12–76 % klicev): `makeCarMesh` 59 klicev, `render.js:add` 16, `remerge` 7, `farBuild` 6 (daljni tekmeci).
- Največji porabnik oglišč so skupni graditelji gora in krogov: `world-prelaz.js` (19 prog, 108 klicev in 392 tisoč oglišč na progo), `world-rbring.js` (21 prog, 57 in 247 tisoč), `world-chase-bt6.js` (`softScen`, šopi in blazine v 256-m kosih: 55 prog, 21 in 90 tisoč), `world-gore.js` (8 prog, 46 in 198 tisoč).

### Proge, kjer datoteka proge da ≥ 25 % (klici/oglišča v %, najtežja funkcija)
- montreal 31/50: world-montreal.js:addM @262 15/33k; world-montreal.js @153 13/94k
- rastro 45/46: world-rastro.js @513 43/160k; world-rastro.js:addM @272 42/71k
- marrakesh 20/70: world-marrakesh.js:addM @298 9/73k; world-marrakesh.js:buildMarrakesh @713 8/49k
- harju 67/79: world-harju.js:buildHarju @653 32/58k; world-harju.js:buildHarju @962 30/116k
- spa 35/55: world-spa.js:buildSpa @750 16/140k; world-spa.js:addM @182 10/31k
- ella 56/58: world-ella.js @791 60/282k; world-ella.js:addM @385 22/34k
- tianmen 45/52: world-tianmen.js:addM @283 33/44k; world-tianmen.js @625 23/62k
- caracoles 50/61: world-caracoles.js:addM @376 52/84k; world-caracoles.js:buildCaracoles @730 20/118k
- hakone 39/56: world-hakone.js:buildHakone @853 36/57k; world-hakone.js:part @856 12/72k
- santoantao 39/35: world-santoantao.js:addM @346 21/50k; world-santoantao.js:buildSantoAntao @295 21/50k
- mombasa 25/51: world-mombasa.js:buildMombasa @469 16/25k; world-mombasa.js:buildMombasa @384 10/22k
- chapman 34/59: world-chapman.js:buildChapman @621 22/77k; world-chapman.js:buildChapman @232 14/32k
- hiva 26/36: world-hiva.js:buildHiva @344 18/14k; world-hiva.js:buildHiva @397 10/4k
- london 49/76: world-london.js:buildLondon @415 26/27k; world-london.js:addM @138 12/23k
- nring 27/45: world-nring.js:buildNring @476 17/37k; world-nring.js:addM @84 8/21k
- katu 61/71: world-katu.js:buildKatu @887 32/58k; world-katu.js:addM @575 22/83k
- ngorongoro 40/58: world-ngorongoro.js @983 32/95k; world-ngorongoro.js:buildNgorongoro @673 15/36k
- killar 57/72: world-killar.js:buildUncompahgre @1018 31/77k; world-killar.js:buildUncompahgre @1131 19/104k
- livorno 25/55: world-livorno.js:buildLivorno @379 14/102k; world-livorno.js:buildLivorno @439 8/49k
- dades 41/55: world-dades.js:addM @322 32/39k; world-dades.js:buildDades @256 14/34k
- luanda 26/53: world-luanda.js:buildLuanda @378 10/2k; world-luanda.js:buildLuanda @438 8/32k
- seoul 47/92: world-seoul.js:buildSeoul @483 18/187k; world-seoul.js:buildSeoul @549 9/172k
- portobelo 26/56: world-portobelo.js:buildPortobelo @387 12/21k; world-portobelo.js:buildPortobelo @448 7/26k
- medvode 60/95: world-medvode.js:buildMedvode @1840 16/188k; world-medvode.js:buildMedvode @1822 14/11k
- isalo 30/56: world-isalo.js:buildIsalo @337 10/6k; world-isalo.js:buildIsalo @318 8/43k
- eljem 29/52: world-eljem.js:buildElJem @405 7/12k; world-eljem.js:buildElJem @384 6/37k

### Skupni gradniki in ocena prihranka
Ocena je zgornja meja ob enaki sliki (manj klicev z združevanjem v manj mrež ali instanciranjem; oglišča z nižjo podrobnostjo na daljavo).

| gradnik | prog | klici na progo | oglišča na progo | ocena prihranka |
|---|---|---|---|---|
| avti (`render.js`: `makeCarMesh`, `add`, `remerge`, `farBuild`) | 79 | 95 (45 %) | 66 tisoč (13 %) | dele avta z istim materialom v eno mrežo, daljni avti brez senčnega prehoda: polovica = ~45 klicev na progo (~20 %) |
| `world-prelaz.js` (`buildPrelaz` @1237 drevesa in @1284 rastline: `IChunks` po 96 m; @1350 scenerija; @589 ploščice tal; `addM` @756 kosi ceste po 60 točk, 4 materiali) | 19 | 108 | 392 tisoč | kosi dreves in rastlin 192 m namesto 96 m: ~20 klicev; kosi ceste po 180 točk: ~20 klicev |
| `world-rbring.js` (`buildRbring` @1504 scenerija, @1449 ploščice tal, `addM` @521, @681, @1487) | 21 | 57 | 247 tisoč | večji kosi scenerije in ploščic: ~20 klicev; nižja podrobnost na daljavo: ~100 tisoč oglišč |
| `world-chase-bt6.js` (`softScen` @50) | 55 | 21 | 90 tisoč | kosi 512 m namesto 256 m: ~10 klicev na progo |
| `world-gore.js` | 8 | 46 | 198 tisoč | po zgledu `world-prelaz.js` |
| `world.js` finish (`aoWorld`, `roadWear`, `tyreMarks`, bankine) | 79 | 11 | 28 tisoč | tri prekrivne plasti ceste v eno: ~6 klicev |
| `render.js` delci, ptice, `rubberRoad` | 79 | 7 | 19 tisoč | majhno |

### Zastarel `perf.json` (najtežji okvir: klici/tisoč oglišč v datoteki → izmerjeno)
Stanje 3. 12.; od 9. 12. rešeno (`perf.json` na `main` posodobljen, glej »Ponovna meritev«).
silkeborg 290/785 → 290/517; rbring 278/689 → 267/466; riohondo 286/833 → 265/449; quezaltepeque 280/863 → 262/502; kagerod 279/730 → 247/419; sosnova 249/829 → 243/586; buriram 257/879 → 240/489; zandvoort 253/885 → 235/605; lombok 252/753 → 232/451; lusail 240/613 → 218/382; sepang 234/899 → 211/469; sakhir 236/860 → 205/431; livorno 185/461 → 174/483 (prag: 5 % klicev ali 10 % oglišč). Razen Livorna so vse proge z `world-rbring.js`: tam je bila poraba zmanjšana, `perf.json` pa ne posodobljen (`golden:update` na zbirni veji; tu ne). Ostalih 66 prog se ujema.

### Tabela po progah (klici/oglišča v % najtežjega okvirja)
| proga | klici | k oglišč | proga | rbring | chase-bt | teren | obzorje | avti | ostalo |
|---|---|---|---|---|---|---|---|---|---|
| sacalobra | 295 | 755 | 0/0 | 0/0 | 9/17 | 1/14 | 0/4 | 37/9 | 53/56 |
| portomoniz | 295 | 815 | 5/6 | 0/0 | 14/21 | 0/0 | 0/4 | 22/5 | 58/64 |
| silkeborg | 290 | 517 | 0/0 | 24/48 | 1/6 | 0/0 | 0/0 | 65/30 | 10/16 |
| koli | 290 | 713 | 0/0 | 0/0 | 6/13 | 0/0 | 0/0 | 57/15 | 37/72 |
| batangas | 287 | 820 | 0/0 | 37/71 | 0/0 | 0/0 | 0/1 | 49/12 | 13/15 |
| montreal | 272 | 682 | 31/50 | 0/0 | 11/20 | 0/0 | 0/0 | 49/17 | 9/13 |
| kanaba | 271 | 787 | 0/0 | 0/0 | 16/21 | 0/0 | 1/4 | 23/4 | 61/71 |
| rastro | 269 | 754 | 45/46 | 0/0 | 16/40 | 0/0 | 0/0 | 30/7 | 9/8 |
| rbring | 267 | 397 | 0/0 | 26/40 | 3/5 | 0/0 | 0/0 | 60/28 | 11/27 |
| riohondo | 265 | 449 | 2/7 | 25/36 | 6/3 | 0/0 | 0/2 | 58/29 | 9/23 |
| kotor | 264 | 887 | 0/0 | 0/0 | 5/22 | 0/7 | 1/3 | 17/4 | 76/64 |
| quezaltepeque | 262 | 435 | 0/1 | 28/50 | 9/12 | 0/0 | 0/2 | 53/22 | 10/13 |
| kildare | 262 | 625 | 2/9 | 22/45 | 11/14 | 1/5 | 0/2 | 52/16 | 11/10 |
| bathurst | 254 | 506 | 0/0 | 25/54 | 2/6 | 0/0 | 1/11 | 63/22 | 8/7 |
| tuzla | 252 | 665 | 1/12 | 21/49 | 21/16 | 0/0 | 0/0 | 46/12 | 11/12 |
| pembrey | 251 | 806 | 3/2 | 24/59 | 14/15 | 0/0 | 0/1 | 50/15 | 8/8 |
| kagerod | 247 | 386 | 2/2 | 19/39 | 1/4 | 0/0 | 0/0 | 67/36 | 11/19 |
| sosnova | 243 | 586 | 6/6 | 25/58 | 9/11 | 0/0 | 0/0 | 46/12 | 14/13 |
| bikernieki | 243 | 399 | 2/2 | 23/54 | 2/1 | 0/0 | 0/0 | 61/26 | 11/17 |
| buriram | 240 | 489 | 1/2 | 25/41 | 4/1 | 0/0 | 0/2 | 55/31 | 14/23 |
| marrakesh | 237 | 784 | 20/70 | 0/0 | 0/0 | 0/0 | 0/3 | 70/13 | 10/14 |
| cpalace | 236 | 595 | 3/9 | 28/57 | 0/0 | 0/0 | 0/0 | 56/15 | 13/20 |
| zandvoort | 235 | 452 | 9/14 | 24/36 | 6/7 | 0/0 | 0/0 | 49/23 | 12/21 |
| harju | 234 | 825 | 67/79 | 0/0 | 11/13 | 0/0 | 0/0 | 12/1 | 10/7 |
| lombok | 232 | 451 | 1/11 | 21/30 | 10/6 | 0/0 | 0/2 | 56/27 | 11/23 |
| spa | 232 | 618 | 35/55 | 0/0 | 4/5 | 0/0 | 0/0 | 44/14 | 16/26 |
| izoard | 232 | 465 | 0/0 | 0/0 | 5/11 | 0/0 | 1/12 | 44/14 | 50/63 |
| ella | 232 | 704 | 56/58 | 0/0 | 8/22 | 0/3 | 0/5 | 27/6 | 8/5 |
| tianmen | 231 | 694 | 45/52 | 0/0 | 7/20 | 0/4 | 0/0 | 32/7 | 15/17 |
| caracoles | 230 | 555 | 50/61 | 0/0 | 14/23 | 0/0 | 1/1 | 25/6 | 11/9 |
| savusavu | 226 | 405 | 0/0 | 0/0 | 7/14 | 0/0 | 0/8 | 57/20 | 35/59 |
| aguascalientes | 225 | 604 | 0/0 | 27/47 | 4/9 | 0/0 | 0/2 | 58/25 | 11/17 |
| canaries | 223 | 674 | 0/0 | 0/0 | 14/11 | 0/0 | 0/5 | 26/5 | 60/80 |
| gudauri | 219 | 690 | 0/0 | 0/0 | 14/27 | 0/0 | 2/10 | 22/4 | 62/59 |
| lusail | 218 | 382 | 4/11 | 25/36 | 7/5 | 0/3 | 0/3 | 52/20 | 11/23 |
| hakone | 217 | 351 | 39/56 | 0/0 | 6/20 | 0/0 | 0/0 | 47/16 | 7/8 |
| jezero | 217 | 581 | 0/0 | 0/0 | 0/0 | 4/26 | 0/0 | 64/16 | 32/59 |
| santoantao | 217 | 582 | 39/35 | 0/0 | 12/42 | 0/3 | 0/6 | 38/8 | 10/5 |
| mombasa | 215 | 385 | 25/51 | 0/0 | 9/22 | 0/0 | 0/0 | 58/20 | 7/6 |
| sepang | 211 | 469 | 1/2 | 21/34 | 3/0 | 0/6 | 0/0 | 64/35 | 10/22 |
| chapman | 211 | 412 | 34/59 | 0/0 | 7/21 | 0/0 | 0/0 | 53/16 | 6/4 |
| furka | 211 | 460 | 0/0 | 0/0 | 9/19 | 0/0 | 1/7 | 34/9 | 56/65 |
| ujarras | 211 | 310 | 1/2 | 0/0 | 8/14 | 0/0 | 0/0 | 69/31 | 22/54 |
| hiva | 206 | 572 | 26/36 | 0/0 | 12/21 | 0/0 | 0/0 | 51/11 | 10/32 |
| chamarel | 206 | 804 | 0/0 | 0/0 | 0/0 | 0/0 | 1/4 | 23/3 | 75/93 |
| sakhir | 205 | 431 | 2/6 | 24/27 | 1/0 | 0/0 | 0/3 | 56/37 | 16/27 |
| london | 205 | 359 | 49/76 | 0/0 | 0/0 | 0/0 | 0/0 | 43/14 | 8/9 |
| tatev | 205 | 381 | 0/0 | 0/0 | 0/0 | 0/0 | 0/9 | 42/14 | 57/76 |
| nring | 203 | 392 | 27/45 | 0/0 | 13/30 | 0/0 | 1/2 | 49/14 | 10/8 |
| irishtown | 203 | 424 | 0/0 | 0/0 | 0/0 | 0/0 | 0/7 | 35/10 | 65/83 |
| ghoufi | 201 | 229 | 1/11 | 0/0 | 6/17 | 0/0 | 0/0 | 76/43 | 16/29 |
| medeu | 200 | 527 | 0/0 | 0/0 | 10/11 | 0/0 | 2/8 | 30/7 | 58/74 |
| katu | 198 | 747 | 61/71 | 0/0 | 19/22 | 1/4 | 0/0 | 15/2 | 5/2 |
| koror | 192 | 517 | 0/0 | 0/0 | 14/24 | 0/0 | 2/6 | 28/6 | 56/65 |
| kudowa | 192 | 456 | 0/0 | 0/0 | 0/0 | 0/0 | 3/7 | 31/7 | 66/87 |
| trebevic | 190 | 413 | 0/0 | 0/0 | 0/0 | 1/1 | 1/7 | 37/11 | 62/80 |
| ngorongoro | 188 | 450 | 40/58 | 0/0 | 13/31 | 0/0 | 0/0 | 39/9 | 8/3 |
| killar | 182 | 424 | 57/72 | 0/0 | 10/11 | 1/9 | 0/0 | 26/5 | 6/1 |
| llogara | 180 | 480 | 6/2 | 0/0 | 6/17 | 1/5 | 2/6 | 30/6 | 56/64 |
| cusco | 180 | 468 | 6/2 | 0/0 | 13/18 | 0/0 | 0/0 | 37/9 | 44/72 |
| isuna | 178 | 222 | 0/0 | 0/0 | 12/24 | 0/0 | 2/7 | 61/30 | 24/39 |
| balea | 175 | 411 | 0/0 | 0/0 | 13/18 | 0/0 | 1/8 | 19/3 | 67/70 |
| livorno | 174 | 483 | 25/55 | 0/0 | 10/25 | 0/0 | 2/1 | 51/10 | 13/9 |
| mapileng | 171 | 281 | 0/0 | 0/0 | 0/0 | 0/0 | 1/13 | 40/14 | 60/73 |
| dades | 170 | 230 | 41/55 | 0/0 | 0/0 | 0/0 | 1/13 | 51/22 | 7/10 |
| luanda | 167 | 244 | 26/53 | 0/0 | 11/20 | 0/0 | 0/0 | 54/22 | 8/5 |
| hafit | 165 | 632 | 0/0 | 0/0 | 0/0 | 0/0 | 1/5 | 33/5 | 66/90 |
| pikesg | 161 | 509 | 0/0 | 0/0 | 21/44 | 0/0 | 4/2 | 42/9 | 33/45 |
| envalira | 155 | 352 | 0/0 | 21/76 | 0/0 | 0/0 | 0/0 | 72/20 | 8/4 |
| vaoala | 154 | 430 | 0/0 | 0/0 | 0/0 | 0/0 | 1/7 | 31/6 | 68/87 |
| pikes | 151 | 362 | 0/0 | 0/0 | 13/12 | 1/4 | 3/2 | 33/8 | 50/74 |
| seoul | 149 | 721 | 47/92 | 0/0 | 0/0 | 0/0 | 0/0 | 44/5 | 9/4 |
| portobelo | 148 | 223 | 26/56 | 0/0 | 6/15 | 0/0 | 0/0 | 61/24 | 7/5 |
| medvode | 147 | 780 | 60/95 | 0/0 | 0/0 | 0/0 | 0/0 | 31/2 | 9/2 |
| isalo | 142 | 362 | 30/56 | 0/0 | 17/31 | 0/0 | 0/0 | 46/10 | 7/4 |
| eljem | 136 | 496 | 29/52 | 0/0 | 10/14 | 0/0 | 0/0 | 48/8 | 12/27 |
| longyearbyen | 127 | 136 | 0/0 | 0/0 | 0/0 | 0/0 | 3/9 | 75/42 | 22/49 |
| krasnahorka | 124 | 239 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 41/12 | 59/88 |
| tapini | 91 | 271 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 30/3 | 70/97 |

### Pet največjih porabnikov na progo (3. 12. zvečer, 69 nezamrznjenih prog)
Svež `main`, `node tools/perf-delez.mjs` na vseh progah brez `test: true` in `pending: true`. Najtežji okvir; porabnik = skupina: datoteka in funkcija, klici/oglišča. Razvrščeno po klicih.

| Proga | Klici | Oglišča | Pet največjih porabnikov |
|---|---|---|---|
| sacalobra | 295 | 876k | ostalo: world-prelaz.js buildPrelaz 93/298k; avti: render.js makeCarMesh 57/32k; ostalo: world-prelaz.js addM 40/59k; avti: render.js farBuild 27/34k; chase-bt: world-chase-bt6.js done 26/128k |
| portomoniz | 295 | 815k | ostalo: world-prelaz.js buildPrelaz 92/387k; ostalo: world-prelaz.js addM 51/74k; chase-bt: world-chase-bt6.js done 42/171k; avti: render.js makeCarMesh 35/26k; proga: world-portomoniz.js LOOK.extra 16/50k |
| silkeborg | 290 | 517k | avti: render.js makeCarMesh 135/113k; rbring: world-rbring.js buildRbring 38/156k; rbring: world-rbring.js addM 26/90k; avti: render.js remerge 18/6k; avti: render.js add 16/1k |
| koli | 290 | 748k | avti: render.js makeCarMesh 127/96k; ostalo: world-gore.js build 56/422k; ostalo: world-gore.js addM 31/48k; chase-bt: world-chase-bt6.js done 18/91k; avti: render.js remerge 17/6k |
| batangas | 287 | 862k | avti: render.js makeCarMesh 98/78k; rbring: world-rbring.js buildRbring 52/209k; rbring: world-rbring.js addM 48/366k; avti: render.js add 16/1k; avti: render.js remerge 12/4k |
| montreal | 272 | 682k | avti: render.js makeCarMesh 73/58k; chase-bt: world-chase-bt6.js done 29/137k; proga: world-montreal.js addM 25/83k; avti: render.js add 16/1k; avti: render.js mk 14/32k |
| kanaba | 271 | 787k | ostalo: world-prelaz.js buildPrelaz 106/469k; chase-bt: world-chase-bt6.js done 43/163k; ostalo: world-prelaz.js addM 33/50k; avti: render.js makeCarMesh 29/17k; avti: render.js add 16/1k |
| rastro | 269 | 754k | avti: render.js makeCarMesh 49/36k; proga: world-rastro.js addM 46/72k; proga: world-rastro.js 43/160k; chase-bt: world-chase-bt6.js done 42/303k; proga: world-rastro.js buildRastro 31/112k |
| rbring | 267 | 466k | avti: render.js makeCarMesh 114/95k; rbring: world-rbring.js buildRbring 36/75k; rbring: world-rbring.js addM 25/80k; avti: render.js add 16/1k; avti: render.js remerge 15/5k |
| riohondo | 265 | 449k | avti: render.js makeCarMesh 98/78k; rbring: world-rbring.js buildRbring 30/77k; rbring: world-rbring.js addM 27/83k; chase-bt: world-chase-bt6.js done 16/14k; avti: render.js add 16/1k |
| kotor | 264 | 887k | ostalo: world-prelaz.js buildPrelaz 88/332k; ostalo: world-prelaz.js addM 81/133k; avti: render.js makeCarMesh 23/17k; avti: render.js add 16/1k; ostalo: render.js rubberRoad 12/55k |
| quezaltepeque | 262 | 502k | avti: render.js makeCarMesh 94/72k; rbring: world-rbring.js buildRbring 43/148k; rbring: world-rbring.js addM 22/63k; chase-bt: world-chase-bt6.js done 19/24k; avti: render.js add 16/1k |
| kildare | 262 | 625k | avti: render.js makeCarMesh 93/69k; rbring: world-rbring.js buildRbring 34/132k; chase-bt: world-chase-bt6.js done 30/90k; rbring: world-rbring.js addM 23/150k; avti: render.js add 16/1k |
| bathurst | 254 | 557k | avti: render.js makeCarMesh 115/94k; rbring: world-rbring.js buildRbring 44/177k; rbring: world-rbring.js addM 16/93k; avti: render.js add 16/1k; avti: render.js remerge 14/5k |
| tuzla | 252 | 757k | avti: render.js makeCarMesh 81/66k; chase-bt: world-chase-bt6.js done 53/109k; rbring: world-rbring.js buildRbring 27/104k; rbring: world-rbring.js addM 23/219k; avti: render.js add 16/1k |
| pembrey | 251 | 806k | avti: render.js makeCarMesh 63/47k; chase-bt: world-chase-bt6.js done 36/119k; rbring: world-rbring.js buildRbring 32/244k; rbring: world-rbring.js addM 26/229k; avti: render.js mk 23/57k |
| kagerod | 247 | 419k | avti: render.js makeCarMesh 114/93k; rbring: world-rbring.js buildRbring 24/102k; rbring: world-rbring.js addM 17/38k; avti: render.js add 16/1k; avti: render.js remerge 15/5k |
| sosnova | 243 | 586k | avti: render.js makeCarMesh 58/34k; rbring: world-rbring.js addM 32/104k; rbring: world-rbring.js buildRbring 28/238k; avti: render.js farBuild 27/34k; chase-bt: world-chase-bt6.js done 22/62k |
| bikernieki | 243 | 563k | avti: render.js makeCarMesh 100/78k; rbring: world-rbring.js buildRbring 34/98k; rbring: world-rbring.js addM 17/118k; avti: render.js add 16/1k; avti: render.js farBuild 15/19k |
| buriram | 240 | 489k | avti: render.js makeCarMesh 69/53k; rbring: world-rbring.js addM 33/84k; rbring: world-rbring.js buildRbring 23/113k; avti: render.js mk 23/80k; avti: render.js add 16/1k |
| zandvoort | 235 | 605k | avti: render.js makeCarMesh 61/52k; rbring: world-rbring.js addM 29/83k; rbring: world-rbring.js buildRbring 21/79k; proga: world-zandvoort-obcestje.js lay 19/23k; avti: render.js add 16/1k |
| harju | 234 | 825k | proga: world-harju.js buildHarju 133/544k; chase-bt: world-chase-bt6.js done 25/108k; proga: world-harju.js addM 20/105k; avti: render.js add 16/1k; avti: render.js makeCarMesh 9/7k |
| lombok | 232 | 451k | avti: render.js makeCarMesh 69/53k; rbring: world-rbring.js buildRbring 27/81k; chase-bt: world-chase-bt6.js done 24/25k; avti: render.js mk 22/52k; rbring: world-rbring.js addM 17/55k |
| spa | 232 | 618k | proga: world-spa.js buildSpa 51/203k; avti: render.js makeCarMesh 47/32k; proga: world-spa.js addM 26/127k; avti: render.js farBuild 16/20k; avti: render.js add 16/1k |
| izoard | 232 | 543k | ostalo: world-prelaz.js buildPrelaz 80/230k; avti: render.js makeCarMesh 66/49k; ostalo: world-prelaz.js addM 19/27k; avti: render.js add 16/1k; chase-bt: world-chase-bt6.js done 12/52k |
| ella | 232 | 704k | proga: world-ella.js 60/282k; proga: world-ella.js buildElla 43/93k; avti: render.js makeCarMesh 34/26k; proga: world-ella.js addM 26/34k; chase-bt: world-chase-bt6.js done 17/93k |
| tianmen | 231 | 760k | avti: render.js makeCarMesh 46/37k; proga: world-tianmen.js buildTianmen 44/256k; proga: world-tianmen.js addM 37/46k; proga: world-tianmen.js 23/62k; chase-bt: world-chase-bt6.js done 16/141k |
| caracoles | 230 | 555k | proga: world-caracoles.js buildCaracoles 58/256k; proga: world-caracoles.js addM 56/86k; chase-bt: world-chase-bt6.js done 32/125k; avti: render.js makeCarMesh 27/18k; avti: render.js add 16/1k |
| savusavu | 226 | 610k | avti: render.js makeCarMesh 90/64k; ostalo: world-prelaz.js buildPrelaz 57/213k; chase-bt: world-chase-bt6.js done 16/58k; avti: render.js add 16/1k; avti: render.js remerge 11/4k |
| aguascalientes | 225 | 604k | avti: render.js makeCarMesh 69/53k; rbring: world-rbring.js buildRbring 31/185k; rbring: world-rbring.js addM 30/101k; avti: render.js mk 23/78k; avti: render.js add 16/1k |
| canaries | 223 | 803k | ostalo: world-prelaz.js buildPrelaz 81/464k; chase-bt: world-chase-bt6.js done 31/74k; avti: render.js makeCarMesh 28/20k; ostalo: world-prelaz.js addM 27/38k; avti: render.js add 16/1k |
| gudauri | 219 | 690k | ostalo: world-prelaz.js buildPrelaz 71/317k; ostalo: world-prelaz.js addM 37/53k; chase-bt: world-chase-bt6.js done 31/184k; avti: render.js makeCarMesh 23/17k; avti: render.js add 16/1k |
| lusail | 218 | 382k | avti: render.js makeCarMesh 83/71k; rbring: world-rbring.js buildRbring 33/76k; rbring: world-rbring.js addM 16/60k; chase-bt: world-chase-bt6.js done 16/17k; avti: render.js add 16/1k |
| hakone | 217 | 351k | avti: render.js makeCarMesh 74/49k; proga: world-hakone.js buildHakone 60/107k; avti: render.js add 16/1k; chase-bt: world-chase-bt6.js done 14/70k; proga: world-hakone.js part 12/72k |
| santoantao | 217 | 582k | avti: render.js makeCarMesh 43/22k; proga: world-santoantao.js buildSantoAntao 41/134k; chase-bt: world-chase-bt6.js done 26/242k; proga: world-santoantao.js addM 26/53k; proga: world-santoantao.js 18/19k |
| mombasa | 215 | 385k | avti: render.js makeCarMesh 92/71k; proga: world-mombasa.js buildMombasa 35/84k; chase-bt: world-chase-bt6.js done 19/86k; avti: render.js add 16/1k; proga: world-mombasa.js addM 14/96k |
| sepang | 211 | 469k | avti: render.js makeCarMesh 70/53k; avti: render.js mk 23/90k; rbring: world-rbring.js addM 22/54k; rbring: world-rbring.js buildRbring 21/106k; avti: render.js add 16/1k |
| chapman | 211 | 586k | avti: render.js makeCarMesh 76/55k; proga: world-chapman.js buildChapman 56/214k; avti: render.js add 16/1k; chase-bt: world-chase-bt6.js done 15/85k; proga: world-chapman.js addM 15/30k |
| furka | 211 | 532k | ostalo: world-prelaz.js buildPrelaz 62/203k; avti: render.js makeCarMesh 46/35k; ostalo: world-prelaz.js addM 26/41k; chase-bt: world-chase-bt6.js done 19/89k; avti: render.js add 16/1k |
| ujarras | 211 | 371k | avti: render.js makeCarMesh 103/77k; ostalo: world-gore.js build 24/137k; chase-bt: world-chase-bt6.js done 16/43k; avti: render.js add 16/1k; avti: render.js remerge 13/4k |
| hiva | 206 | 611k | avti: render.js makeCarMesh 69/48k; proga: world-hiva.js buildHiva 37/68k; chase-bt: world-chase-bt6.js done 25/119k; proga: world-hiva.js addM 17/137k; avti: render.js add 16/1k |
| chamarel | 206 | 804k | ostalo: world-prelaz.js buildPrelaz 100/665k; ostalo: world-prelaz.js addM 29/44k; avti: render.js makeCarMesh 24/17k; avti: render.js add 16/1k; ostalo: render.js rubberRoad 5/23k |
| sakhir | 205 | 431k | avti: render.js makeCarMesh 56/42k; rbring: world-rbring.js buildRbring 24/64k; avti: render.js mk 23/99k; rbring: world-rbring.js addM 21/53k; avti: render.js add 16/1k |
| tatev | 205 | 455k | avti: render.js makeCarMesh 51/35k; ostalo: world-kratke.js addM 43/49k; ostalo: world-kratke.js buildKratke 26/101k; ostalo: world-kratke.js 22/78k; avti: render.js add 16/1k |
| nring | 203 | 428k | avti: render.js makeCarMesh 63/38k; proga: world-nring.js buildNring 35/97k; chase-bt: world-chase-bt6.js done 27/119k; proga: world-nring.js addM 19/77k; avti: render.js add 16/1k |
| ghoufi | 201 | 364k | avti: render.js makeCarMesh 118/91k; ostalo: world-gore.js build 17/50k; avti: render.js add 16/1k; avti: render.js remerge 15/5k; chase-bt: world-chase-bt6.js done 13/38k |
| medeu | 200 | 581k | ostalo: world-prelaz.js buildPrelaz 78/339k; avti: render.js makeCarMesh 37/28k; chase-bt: world-chase-bt6.js done 20/60k; ostalo: world-prelaz.js addM 16/23k; avti: render.js add 16/1k |
| katu | 198 | 747k | proga: world-katu.js buildKatu 96/445k; chase-bt: world-chase-bt6.js done 37/161k; proga: world-katu.js addM 24/83k; avti: render.js add 16/1k; avti: render.js makeCarMesh 9/7k |
| koror | 192 | 676k | ostalo: world-prelaz.js buildPrelaz 74/283k; avti: render.js makeCarMesh 30/23k; chase-bt: world-chase-bt6.js done 27/123k; ostalo: world-prelaz.js addM 20/32k; avti: render.js add 16/1k |
| trebevic | 190 | 433k | ostalo: world-prelaz.js buildPrelaz 79/277k; avti: render.js makeCarMesh 44/39k; ostalo: world-prelaz.js addM 19/27k; avti: render.js add 16/1k; avti: render.js remerge 5/2k |
| ngorongoro | 188 | 450k | avti: render.js makeCarMesh 42/28k; proga: world-ngorongoro.js 32/95k; proga: world-ngorongoro.js buildNgorongoro 28/65k; chase-bt: world-chase-bt6.js done 24/138k; avti: render.js add 16/1k |
| killar | 182 | 424k | proga: world-killar.js buildUncompahgre 87/283k; avti: render.js makeCarMesh 24/18k; chase-bt: world-chase-bt6.js done 18/49k; avti: render.js add 16/1k; proga: world-killar.js addM 15/24k |
| llogara | 180 | 590k | ostalo: world-prelaz.js buildPrelaz 62/245k; avti: render.js makeCarMesh 30/22k; ostalo: world-prelaz.js addM 21/31k; avti: render.js add 16/1k; proga: world-llogara.js LOOK.extra 11/8k |
| cusco | 180 | 468k | avti: render.js makeCarMesh 41/32k; ostalo: world-gore.js build 36/260k; chase-bt: world-chase-bt6.js done 23/83k; ostalo: world-gore.js addM 23/39k; avti: render.js add 16/1k |
| isuna | 178 | 287k | avti: render.js makeCarMesh 69/48k; ostalo: world-gore.js build 24/60k; chase-bt: world-chase-bt6.js done 22/52k; avti: render.js add 16/1k; avti: render.js farBuild 12/15k |
| balea | 175 | 448k | ostalo: world-prelaz.js buildPrelaz 69/202k; ostalo: world-prelaz.js addM 25/39k; chase-bt: world-chase-bt6.js done 22/74k; avti: render.js add 16/1k; avti: render.js makeCarMesh 10/7k |
| livorno | 174 | 483k | avti: render.js makeCarMesh 57/38k; proga: world-livorno.js buildLivorno 25/151k; proga: world-livorno.js addM 18/114k; chase-bt: world-chase-bt6.js done 17/120k; avti: render.js add 16/1k |
| mapileng | 171 | 281k | avti: render.js makeCarMesh 43/34k; ostalo: world-kratke.js buildKratke 30/107k; ostalo: world-kratke.js addM 27/32k; ostalo: world-kratke.js 24/39k; avti: render.js add 16/1k |
| luanda | 167 | 449k | avti: render.js makeCarMesh 65/50k; proga: world-luanda.js buildLuanda 29/54k; chase-bt: world-chase-bt6.js done 19/49k; avti: render.js add 16/1k; proga: world-luanda.js addM 8/59k |
| pikesg | 161 | 588k | avti: render.js makeCarMesh 39/33k; chase-bt: world-chase-bt6.js done 34/226k; ostalo: world-pikes.js buildPikes 20/101k; avti: render.js add 16/1k; ostalo: world-pikes.js add 12/74k |
| envalira | 155 | 352k | avti: render.js makeCarMesh 62/38k; avti: render.js farBuild 21/27k; rbring: world-rbring.js buildRbring 19/186k; avti: render.js add 16/1k; rbring: world-rbring.js addM 13/81k |
| vaoala | 154 | 462k | ostalo: world-prelaz.js buildPrelaz 76/337k; avti: render.js makeCarMesh 24/17k; ostalo: world-prelaz.js addM 14/17k; avti: render.js add 14/1k; ostalo: render.js rubberRoad 2/9k |
| pikes | 151 | 402k | avti: render.js makeCarMesh 24/18k; ostalo: world-pikes.js buildPikes 21/87k; chase-bt: world-chase-bt6.js done 20/43k; ostalo: world-pikes.js add 17/83k; avti: render.js add 16/1k |
| seoul | 149 | 721k | proga: world-seoul.js buildSeoul 47/583k; avti: render.js makeCarMesh 39/28k; proga: world-seoul.js addM 23/77k; avti: render.js add 16/1k; avti: render.js farBuild 4/5k |
| portobelo | 148 | 352k | avti: render.js makeCarMesh 65/50k; proga: world-portobelo.js buildPortobelo 25/56k; avti: render.js add 16/1k; proga: world-portobelo.js addM 13/69k; chase-bt: world-chase-bt6.js done 9/34k |
| isalo | 142 | 376k | avti: render.js makeCarMesh 43/33k; proga: world-isalo.js buildIsalo 25/59k; chase-bt: world-chase-bt6.js done 24/112k; proga: world-isalo.js addM 17/143k; avti: render.js add 16/1k |
| eljem | 136 | 496k | avti: render.js makeCarMesh 36/27k; proga: world-eljem.js buildElJem 19/52k; proga: world-eljem.js addM 17/143k; avti: render.js add 16/1k; chase-bt: world-chase-bt6.js done 14/68k |
| krasnahorka | 124 | 239k | ostalo: world-gore.js build 32/140k; avti: render.js makeCarMesh 26/19k; ostalo: world-gore.js addM 19/39k; avti: render.js add 16/1k; ostalo: render.js rubberRoad 4/18k |
| tapini | 91 | 271k | ostalo: world-gore.js build 44/233k; avti: render.js add 16/1k; ostalo: world-gore.js addM 11/26k; avti: render.js makeCarMesh 9/7k; ostalo: world.js finish>aoWorld 3/0k |

Najbližje meji iz `tests/golden/perf.json` (300 klicev, 900 tisoč oglišč): **kotor** 264/887k (99 % oglišč), **sacalobra** 295/876k (98 % klicev, 97 % oglišč), **portomoniz** 295/815k (98 % klicev). Izmerjeno se ujema z `perf.json`.

### Ponovna meritev (9. 12. 2026, svež `main`)
`node tools/perf-delez.mjs` na vseh 78 progah iz `perf.json` (Longyearbyen ni več v `perf.json`), ~20 min. Igra, golden in proge nespremenjeni.
- Skupaj 16 569 klicev in 40,5 milijona oglišč; deleži (klici/oglišča v %) skoraj enaki kot 3. 12.: avti 45/13, proga 13/22, ostalo 26/35, rbring 8/13, chase-bt 7/13, obzorje 1/3, teren 0/1. Avti še vedno ~95 klicev na progo.
- Gradniki na progo: `world-prelaz.js` 19 prog, 105 klicev / 380 tisoč oglišč (prej 108/392); `world-rbring.js` 21 prog, 57/250 tisoč; `world-chase-bt6.js` 55 prog, 21/90 tisoč; `world-gore.js` 7 prog, 48/214 tisoč. Ocene prihranka zgoraj ostanejo.
- Datoteka proge ≥ 25 % klicev ali oglišč: istih **26 prog**.
- `perf.json` se zdaj na vseh 78 progah ujema z meritvijo (razlike pod 5 %); seznam »Zastarel `perf.json`« ne velja več.
- Največje spremembe od 3. 12. (klici/tisoč oglišč najtežjega okvirja): ghoufi 201/229 → 191/191, eljem 136/496 → 131/436, mombasa 215/385 → 220/418, canaries 223/674 → 221/770.
- **Najbližje meji** (300 klicev, 900 tisoč oglišč; največ klicev / največ oglišč): sacalobra 295/894k (98 % klicev, 99 % oglišč), kotor 264/887k (99 % oglišč), portomoniz 295/818k, koli 292/754k, batangas 287/862k, canaries 221/842k. Vse pod mejo.

### Ostane
- Pravila teren/obzorje so hevristična (teren skoraj povsod 0: tla so večinoma v kosih graditelja, npr. `world-prelaz.js` @589, in štejejo pod ta graditelj); za mejne primere `--dump`.
- Prihranek je ocena; pred spremembo gradnika izmeri z `tools/perf-delez.mjs <id>` in preveri sliko.
