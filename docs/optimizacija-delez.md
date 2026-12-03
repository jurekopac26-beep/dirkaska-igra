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

### Ostane
- Pravila teren/obzorje so hevristična (teren skoraj povsod 0: tla so večinoma v kosih graditelja, npr. `world-prelaz.js` @589, in štejejo pod ta graditelj); za mejne primere `--dump`.
- Prihranek je ocena; pred spremembo gradnika izmeri z `tools/perf-delez.mjs <id>` in preveri sliko.
