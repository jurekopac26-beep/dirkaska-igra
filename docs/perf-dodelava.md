# Perf dodelave prog (stanje 2. 12. 2026, Tianmen 3. 12.)

Odločitev O-28-43, tema 2, ponovljena meritev O-2-8. Samo merjenje; grafika, koda in reference nespremenjene. Spodaj je ohranjena prva meritev z 28. 11.

## Stanje 3. 12.: Tianmen na #1323

- #1323 (croatiadata) ima zdaj svež `main` že spojen (glava 2afb70d, vsebuje 7642d2a), zato je merjeno neposredno na glavi, brez poskusnega spoja.
- **tianmen: klici 201 (242), oglišča 736 (902) tisoč, še vedno 2 tisoč nad mejo 900 na najbolj obremenjeni točki**; `PERF_ONLY=tianmen node tests/browser/perf.test.mjs` na 2afb70d pade (»over the budget of CLAUDE.md at the busiest place«). Referenca na veji: 233 / 882.
- Samo zapisano, popravek je stvar #1323. Druge veje dodelav 3. 12. niso merjene znova.

## Stanje vej 2. 12.

- Od 61 vej `dodelava/*`, izmerjenih 28. 11.: 27 PR še odprtih, 2 združena na `main` (kanaba #1205, caracoles #1242), 32 zaprtih 2. 12. kot preseženih (veje ostanejo, commiti so v odprtih zbirnih PR).
- Zbirni PR, ki so jih prevzeli: #1267 (6: riohondo, nring, bikernieki, portobelo, mombasa, spa); #1311 (5: sakhir, isalo, livorno, rbring, sosnova); #1323 (21: ujarras, quezaltepeque, batangas, hiva, aguascalientes, eljem, zandvoort, seoul, kagerod, pembrey, kildare, lusail, katu, montreal, cusco, tianmen, chapman, ella, sacalobra, rastro, balea).
- Nova odprta PR po 28. 11.: tatev-main #1371, chamarel #1264, tatev #1262. Skupaj odprtih vej `dodelava/*`: 30.

## Kako je merjeno 2. 12.

- Vsaka odprta veja kot poskusni spoj s svežim `main` (7642d2a) v ločenem delovnem drevesu (`git merge --no-commit`, nič potisnjeno); kjer spoj ni čist, je izmerjena glava veje (stolpec Način: spoj ali veja).
- Postopek meritve enak `tests/browser/perf.test.mjs` (844×390, NIZKA, sence, kamera za avtom, seme 12345, šest točk kroga).
- Posamezne veje: proga veje. Zbirne veje (skupne datoteke `js/game.js`, `js/render.js`, `js/world-*.js`): vse prave proge, ki jih veja pokaže v meniju (na `main` 77; #1311 po O-28-56 iz igre umakne tudi proge z `pending: true`, zato jih ima manj). Zbirne veje imajo z `main` spore v datotekah, ki na risanje ne vplivajo (`README.md`, `docs/`, testi) in v seznamu skript `index.html`; za meritev je vzeta unija obeh seznamov skript, drugo po `main`. To ni predlog razrešitve sporov.
- Primerjava z meritvijo `main` istega dne (`docs/perf-main.md`). Meja: 300 klicev risanja in 900 tisoč oglišč, povprečje in najbolj obremenjena točka.

## Rezultat 2. 12.

**Prekoračitve: tianmen v zbirni veji #1323: 902 tisoč oglišč na najbolj obremenjeni točki (meja 900; na `main` 760, razlika +142; klici 242, povprečje 736 tisoč).** Razlika ustreza dodelavi Tianmen (prej veja `dodelava/tianmen` #1243, 28. 11.: 882 tisoč, +144 proti takratnemu `main`); `main` je od takrat na tej progi zrasel za 22 tisoč, zato je vsota zdaj nad mejo in bi `tests/browser/perf.test.mjs` na #1323 po spoju z `main` padel. Meritev je ponovljena z enakim izidom. Vse drugo ostane pod 300 klici in 900 tisoč oglišči: 30 posameznih vej, zbirni #1267 in #1311 ter preostale proge #1323.

### Blizu meje (največ ≥ 280 klicev ali ≥ 850 tisoč oglišč)

| Proga | PR | Klici povp. (največ) | Oglišča k povp. (največ) | Razlika največ proti `main` (klici / k) |
|---|---|---|---|---|
| koli | #1200 | 182 (290) | 699 (833) | +0 / +85 |
| portomoniz | #1254 | 245 (296) | 697 (855) | +1 / +40 |
| silkeborg | #1202 | 236 (290) | 434 (515) | +0 / −2 |
| silkeborg | #1323 (zbirna) | 236 (290) | 434 (515) | +0 / −2 |
| sacalobra | #1323 (zbirna) | 247 (295) | 672 (877) | +0 / +1 |
| portomoniz | #1323 (zbirna) | 245 (296) | 697 (855) | +1 / +40 |

Proge, ki so blizu meje že na `main` in jih veje ne spremenijo, so v `docs/perf-main.md`.

### Veliki skoki proti `main` (≥ 10 klicev ali ≥ 50 tisoč oglišč)

| Proga | PR | Največ na `main` → na veji (klici) | Največ na `main` → na veji (oglišča k) |
|---|---|---|---|
| mapileng | #1236 | 171 → 178 (+7) | 281 → 583 (+302) |
| tapini | #1208 | 91 → 128 (+37) | 271 → 563 (+292) |
| koli | #1200 | 290 → 290 (+0) | 748 → 833 (+85) |
| savusavu | #1256 | 226 → 232 (+6) | 610 → 665 (+55) |
| llogara | #1253 | 180 → 194 (+14) | 590 → 633 (+43) |
| krasnahorka | #1235 | 124 → 134 (+10) | 239 → 243 (+4) |

### Zbirne veje (vse prave proge)

**#1267** (glava 19d245af, način: poskusni spoj z `main`; spori v `README.md` razrešeni samo za meritev): izmerjenih 77 prog, prekoračitev 0, od `main` se razlikuje 9 prog.

| Proga | Klici povp. (največ) | Oglišča k povp. (največ) | Razlika največ proti `main` (klici / k) |
|---|---|---|---|
| tuzla | 204 (252) | 595 (758) | +0 / +1 |
| rastro | 216 (269) | 629 (754) | +2 / +0 |
| spa | 188 (232) | 500 (619) | +0 / +1 |
| sosnova | 197 (243) | 414 (591) | +0 / +5 |
| isalo | 126 (142) | 417 (480) | +0 / +104 |
| rbring | 216 (269) | 378 (466) | +2 / +0 |
| mombasa | 136 (215) | 335 (382) | +0 / −3 |
| portobelo | 123 (148) | 296 (354) | +0 / +2 |
| krasnahorka | 115 (128) | 204 (243) | +4 / +4 |

**#1311** (glava 6d26fb82, način: poskusni spoj z `main`; spori v `docs/vrsta.md`, `tests/quick.test.js`, `tests/run.js` razrešeni samo za meritev): izmerjenih 69 prog, 8 jih veja nima v meniju (cpalace, hafit, dades, medvode, kudowa, irishtown, marrakesh, london), prekoračitev 0, od `main` se razlikuje 6 prog.

| Proga | Klici povp. (največ) | Oglišča k povp. (največ) | Razlika največ proti `main` (klici / k) |
|---|---|---|---|
| tuzla | 204 (252) | 595 (758) | +0 / +1 |
| rastro | 216 (269) | 629 (754) | +2 / +0 |
| sosnova | 197 (243) | 414 (591) | +0 / +5 |
| livorno | 154 (177) | 375 (484) | +3 / +1 |
| isalo | 126 (142) | 417 (480) | +0 / +104 |
| rbring | 216 (269) | 378 (466) | +2 / +0 |

**#1323** (glava b06f3ad9, način: poskusni spoj z `main`; spori v `README.md`, `index.html`, `tests/golden/world.json` razrešeni samo za meritev): izmerjenih 77 prog, prekoračitev 1, od `main` se razlikuje 26 prog.

| Proga | Klici povp. (največ) | Oglišča k povp. (največ) | Razlika največ proti `main` (klici / k) |
|---|---|---|---|
| tianmen | 201 (242) | 736 (902) | +11 / +142 |
| sacalobra | 247 (295) | 672 (877) | +0 / +1 |
| portomoniz | 245 (296) | 697 (855) | +1 / +40 |
| canaries | 215 (232) | 667 (792) | +9 / −11 |
| tuzla | 204 (252) | 595 (758) | +0 / +1 |
| rastro | 216 (269) | 629 (754) | +2 / +0 |
| koror | 161 (192) | 475 (707) | +0 / +31 |
| savusavu | 194 (232) | 555 (665) | +6 / +55 |
| kildare | 227 (263) | 543 (641) | +1 / +16 |
| llogara | 177 (194) | 536 (633) | +14 / +43 |
| pikesg | 154 (168) | 513 (621) | +7 / +33 |
| mapileng | 149 (178) | 494 (583) | +7 / +302 |
| medeu | 182 (204) | 500 (581) | +4 / +0 |
| tapini | 123 (128) | 493 (563) | +37 / +292 |
| bathurst | 175 (254) | 510 (562) | +0 / +5 |
| furka | 175 (214) | 410 (556) | +3 / +24 |
| izoard | 190 (232) | 433 (549) | +0 / +6 |
| silkeborg | 236 (290) | 434 (515) | +0 / −2 |
| cusco | 151 (183) | 373 (477) | +3 / +9 |
| sepang | 176 (213) | 346 (455) | +2 / −14 |
| balea | 167 (176) | 399 (453) | +1 / +5 |
| luanda | 141 (171) | 326 (436) | +4 / −13 |
| ujarras | 157 (212) | 370 (431) | +1 / +60 |
| ghoufi | 135 (197) | 274 (375) | −4 / +11 |
| hakone | 195 (219) | 302 (353) | +2 / +2 |
| krasnahorka | 116 (134) | 205 (243) | +10 / +4 |

Na #1323 so vrednosti 19 prog, ki imajo še odprt posamezni PR (bathurst, buriram, canaries, furka, ghoufi, hakone, izoard, koror, krasnahorka, llogara, luanda, mapileng, medeu, pikesg, portomoniz, savusavu, sepang, silkeborg, tapini), enake kot na posamezni veji: #1323 te dodelave že vsebuje. Majhne razlike na progah brez lastne dodelave (tuzla, rastro, spa …) pridejo iz skupnih datotek.

### Vse odprte veje `dodelava/*`

| Proga | PR | Način | Klici povp. (največ) | Oglišča k povp. (največ) | Razlika največ proti `main` (klici / k) |
|---|---|---|---|---|---|
| bathurst | #1213 | spoj | 175 (254) | 510 (562) | +0 / +5 |
| buriram | #1239 | spoj | 190 (240) | 369 (489) | +0 / +0 |
| canaries | #1238 | spoj | 215 (232) | 667 (792) | +9 / −11 |
| chamarel | #1264 | spoj | 171 (206) | 542 (804) | +0 / +0 |
| furka | #1252 | spoj | 175 (214) | 410 (556) | +3 / +24 |
| ghoufi | #1197 | spoj | 135 (197) | 274 (375) | −4 / +11 |
| gudauri | #1259 | spoj | 179 (219) | 545 (720) | +0 / +30 |
| hakone | #1255 | spoj | 195 (219) | 302 (353) | +2 / +2 |
| isuna | #1199 | spoj | 157 (179) | 253 (318) | +1 / +31 |
| izoard | #1248 | spoj | 190 (232) | 433 (549) | +0 / +6 |
| killar | #1250 | spoj | 155 (182) | 371 (424) | +0 / +0 |
| koli | #1200 | spoj | 182 (290) | 699 (833) | +0 / +85 |
| koror | #1260 | spoj | 161 (192) | 475 (707) | +0 / +31 |
| kotor | #1240 | spoj | 224 (262) | 599 (835) | −2 / −52 |
| krasnahorka | #1235 | spoj | 116 (134) | 205 (243) | +10 / +4 |
| llogara | #1253 | spoj | 177 (194) | 536 (633) | +14 / +43 |
| luanda | #1196 | spoj | 141 (171) | 326 (436) | +4 / −13 |
| mapileng | #1236 | spoj | 149 (178) | 494 (583) | +7 / +302 |
| medeu | #1203 | spoj | 182 (204) | 500 (581) | +4 / +0 |
| ngorongoro | #1245 | spoj | 159 (184) | 405 (474) | −4 / +24 |
| pikesg | #1246 | spoj | 154 (168) | 513 (621) | +7 / +33 |
| portomoniz | #1254 | spoj | 245 (296) | 697 (855) | +1 / +40 |
| santoantao | #1244 | spoj | 179 (217) | 448 (582) | +0 / +0 |
| savusavu | #1256 | spoj | 194 (232) | 555 (665) | +6 / +55 |
| sepang | #1201 | spoj | 176 (213) | 346 (455) | +2 / −14 |
| silkeborg | #1202 | spoj | 236 (290) | 434 (515) | +0 / −2 |
| tapini | #1208 | spoj | 123 (128) | 493 (563) | +37 / +292 |
| tatev | #1262 | veja | 169 (205) | 364 (455) | +0 / +0 |
| tatev | #1371 | spoj | 169 (205) | 364 (455) | +0 / +0 |
| vaoala | #1237 | spoj | 150 (157) | 372 (484) | +3 / +22 |

---

## Prva meritev (28. 11. 2026)

Odločitev O-28-43, tema 2. Predaja za grafiko po resetu. Samo merjenje; grafika in koda nespremenjeni.

### Kako je merjeno

- Vsaka veja `dodelava/*` z odprtim PR (#1196–#1260, 61 vej) v svojem delovnem drevesu, `PERF_ONLY=<proga> node tests/browser/perf.test.mjs` (844×390, NIZKA, sence, kamera za avtom, seme 12345, šest točk kroga).
- Proga = datoteke `js/tracks/*.js`, ki jih veja spremeni (pri vseh je to proga veje).
- Primerjava s `tests/golden/perf.json` na `main` (28. 11.). Meja CLAUDE.md: 300 klicev, 900 tisoč oglišč (povprečje in najbolj obremenjena točka; test pade šele nad 300 oz. 900).
- `dodelava/analiza` (#1195) spremeni samo `docs/dodelava-prog.md`, zato ni merjena.
- Mapileng (spremeni skupni `js/world-kratke.js`) in Isalo (skupni `js/world-zivali.js`): na veji tudi celoten perf vseh prog, **76/76 OK**, drugih prog ne spremenita.

### Rezultat

**Nobena veja ne prekorači meje; vseh 61 testov perf je zelenih.**

#### Blizu meje (največ ≥ 280 klicev ali ≥ 850 tisoč oglišč)

| Proga | PR | Klici povp. (največ) | Oglišča k povp. (največ) | Verjeten vzrok |
|---|---|---|---|---|
| Silkeborg | #1202 | 246 (**300**) | 661 (738) | **Že na `main` 300** (referenca 290 je zastarela); veja ne doda geometrije. En klic več = rdeč test. |
| Sa Calobra | #1251 | 247 (295) | 672 (877) | enako kot `main`; gosta okolica vozla |
| Porto Moniz | #1254 | 245 (296) | 697 (855) | nova obala `js/world-portomoniz-obala.js` (+40k oglišč, +1 klic) |
| Koli | #1200 | 183 (293) | 683 (807) | lasten graditelj `js/world-koli.js` (+59k oglišč, +3 klici) |
| Batangas | #1207 | 244 (287) | 818 (862) | enako kot `main` |
| Rio Hondo | #1216 | 214 (286) | 676 (833) | enako kot `main` |
| Quezaltepeque | #1206 | 249 (280) | 740 (863) | enako kot `main` |
| Rbring | #1228 | 229 (280) | 545 (689) | +2 klica |
| Sepang | #1201 | 195 (234) | 731 (**899**) | enako kot `main`; 1k pod mejo |
| Lusail | #1225 | 182 (241) | 593 (896) | enako kot `main` |
| Kotor | #1240 | 219 (264) | 699 (893) | lasten svet nad zalivom `js/world-kotor.js` (+6k) |
| Zandvoort | #1217 | 212 (253) | 700 (885) | enako kot `main` |
| Tianmen | #1243 | 194 (233) | 723 (882) | gozd do ceste, podrast (`js/world-tianmen.js`, +144k; veja sama dvigne referenco) |
| Buriram | #1239 | 207 (257) | 719 (880) | enako kot `main` |

#### Veliki skoki proti `main` (veja sama posodobi `perf.json`)

| Proga | PR | Spremembe največ (klici / oglišča k) | Vzrok |
|---|---|---|---|
| Mã Pí Lèng | #1236 | +7 / **+302** (281 → 583) | lasten svet `js/world-mapileng.js` (terase, kanjon Nho Quế) |
| Tapini | #1208 | +9 / +152 (271 → 423) | deževni gozd, reka |
| Tianmen | #1243 | +11 / +144 (738 → 882) | gozd do ceste; ostane 18k do meje |
| Isalo | #1218 | 0 / +104 (376 → 480) | savana, zebuji, stolpi |
| Ujarrás | #1204 | +1 / +60 | okolica |
| Koli | #1200 | +3 / +59 | brez posodobitve `perf.json` (v okviru +10 % +20k) |
| Savusavu | #1256 | +6 / +55 | okolica |

#### Opombe za grafiko

- **Zastarele reference na `main`**: Silkeborg (največ 300, referenca 290) in Kågeröd (262 / 693k, referenca 279 / 730k): enako na `main` in na vseh vejah; ob prvem `npm run golden:update` se popravita. Silkeborg je treba razbremeniti (že na meji), ne glede na dodelavo.
- Canaries (#1238) −72k oglišč, +8 klicev: okolica razdeljena na več manjših mrež.
- Merjeno vsako vejo posebej; veje so 0–2 commita za `main`. Po združitvi več vej skupaj velja ponoviti celoten perf (skupne datoteke: Mapileng `world-kratke.js`, Isalo `world-zivali.js`, Silkeborg `game.js`).

### Vse veje

| Proga | PR | Klici povp. (največ) | Oglišča k povp. (največ) | Razlika največ proti `main` (klici / k) |
|---|---|---|---|---|
| aguascalientes | #1211 | 203 (225) | 463 (604) | +0 / +0 |
| balea | #1258 | 167 (176) | 399 (453) | +1 / +5 |
| batangas | #1207 | 244 (287) | 818 (862) | +0 / +0 |
| bathurst | #1213 | 175 (254) | 508 (557) | +0 / +0 |
| bikernieki | #1227 | 195 (243) | 471 (563) | +0 / +0 |
| buriram | #1239 | 207 (257) | 719 (880) | +0 / +1 |
| canaries | #1238 | 214 (231) | 625 (731) | +8 / -72 |
| caracoles | #1242 | 180 (230) | 379 (555) | +0 / +0 |
| chapman | #1247 | 169 (211) | 515 (586) | +0 / +0 |
| cusco | #1232 | 151 (183) | 373 (477) | +3 / +9 |
| eljem | #1215 | 118 (136) | 347 (496) | +0 / +0 |
| ella | #1249 | 187 (232) | 491 (704) | +0 / +0 |
| furka | #1252 | 174 (212) | 411 (558) | +1 / +26 |
| ghoufi | #1197 | 143 (201) | 265 (365) | +0 / +1 |
| gudauri | #1259 | 179 (219) | 545 (720) | +0 / +30 |
| hakone | #1255 | 200 (220) | 306 (347) | +0 / +2 |
| hiva | #1209 | 167 (206) | 543 (611) | +0 / +0 |
| isalo | #1218 | 126 (142) | 417 (480) | +0 / +104 |
| isuna | #1199 | 154 (175) | 230 (293) | -3 / +6 |
| izoard | #1248 | 190 (232) | 428 (543) | +0 / +0 |
| kagerod | #1221 | 236 (262) | 619 (693) | -17 / -37 |
| kanaba | #1205 | 208 (269) | 615 (779) | +0 / +0 |
| katu | #1226 | 168 (198) | 560 (747) | +0 / +0 |
| kildare | #1223 | 227 (263) | 543 (641) | +1 / +16 |
| killar | #1250 | 155 (182) | 371 (424) | +0 / +0 |
| koli | #1200 | 183 (293) | 683 (807) | +3 / +59 |
| koror | #1260 | 161 (192) | 444 (676) | +0 / +0 |
| kotor | #1240 | 219 (264) | 699 (893) | +0 / +6 |
| krasnahorka | #1235 | 115 (128) | 204 (243) | +4 / +4 |
| livorno | #1220 | 156 (185) | 370 (461) | +0 / +0 |
| llogara | #1253 | 177 (194) | 536 (633) | +14 / +43 |
| luanda | #1196 | 141 (171) | 326 (436) | +4 / -13 |
| lusail | #1225 | 182 (241) | 593 (896) | +0 / +0 |
| mapileng | #1236 | 149 (178) | 494 (583) | +7 / +302 |
| medeu | #1203 | 182 (204) | 499 (581) | +4 / +0 |
| mombasa | #1233 | 136 (215) | 335 (382) | +0 / -3 |
| montreal | #1230 | 209 (272) | 552 (682) | +0 / +0 |
| ngorongoro | #1245 | 159 (184) | 405 (474) | -4 / +24 |
| nring | #1224 | 179 (205) | 388 (419) | +0 / +0 |
| pembrey | #1222 | 225 (251) | 633 (806) | +0 / +0 |
| pikesg | #1246 | 153 (168) | 495 (598) | +7 / +10 |
| portobelo | #1231 | 123 (148) | 296 (354) | +0 / +2 |
| portomoniz | #1254 | 245 (296) | 697 (855) | +1 / +40 |
| quezaltepeque | #1206 | 249 (280) | 740 (863) | +0 / +0 |
| rastro | #1257 | 217 (269) | 629 (754) | -1 / +0 |
| rbring | #1228 | 229 (280) | 545 (689) | +2 / +0 |
| riohondo | #1216 | 214 (286) | 676 (833) | +0 / +0 |
| sacalobra | #1251 | 247 (295) | 672 (877) | +0 / +1 |
| sakhir | #1198 | 209 (236) | 741 (860) | +0 / +0 |
| santoantao | #1244 | 179 (217) | 448 (582) | +0 / +0 |
| savusavu | #1256 | 194 (232) | 555 (665) | +6 / +55 |
| seoul | #1219 | 139 (149) | 593 (721) | +0 / +0 |
| sepang | #1201 | 195 (234) | 731 (899) | +0 / +0 |
| silkeborg | #1202 | 246 (300) | 661 (738) | +10 / -47 |
| sosnova | #1229 | 204 (249) | 659 (835) | +0 / +6 |
| spa | #1234 | 188 (232) | 500 (619) | +0 / +1 |
| tapini | #1208 | 91 (100) | 380 (423) | +9 / +152 |
| tianmen | #1243 | 194 (233) | 723 (882) | +11 / +144 |
| ujarras | #1204 | 157 (212) | 370 (431) | +1 / +60 |
| vaoala | #1237 | 150 (157) | 371 (483) | +3 / +21 |
| zandvoort | #1217 | 212 (253) | 700 (885) | +0 / +0 |
