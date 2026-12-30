# Proračun risanja na `main` (2. 12. 2026, preverjeno 3. 12., stanje 8. 12.)

Naloga T5, ponovljena meritev (O-2-8). Samo merjenje: koda, grafika in reference nespremenjene. Prejšnja meritev: 28. 11. 2026, `main` pri 721ed76, 74 prog.

## Stanje 8. 12. 2026 (`main` pri ea27ade)

- Vir: zadnji krog Testi na `main` (7. 12., ea27ade, posel »Igra v brskalniku (2/10)«, `perf.test.mjs` zelen): 83 referenc iz `tests/golden/perf.json`, vse izmerjene.
- **Nobena prava proga ne preseže meje** (300 klicev, 900 tisoč oglišč, povprečje in najbolj obremenjena točka). Najbližje: sacalobra 295 / 894, portomoniz 295 / 818, koli 292 / 754, silkeborg 290 / 519, kotor 264 / 887, batangas 287 / 862.
- Nad mejo sta samo vnosa, za katera meja ne velja: `newmap` (nova mapa, izbrisana 30. 12. 2026; vnos odide ob prvem celem krogu golden; samo rob reference; 344 / 1516) in `izjema-gneca-spa-visoka` (zapis izjeme uporabnika 26. 11., se ne meri).
- Tianmen na `main`: 231 / 760 (pod mejo); prekoračitev 902 tisoč je samo na veji dodelave (#1561), tam se tudi popravlja.
- **17 različnih referenc iz 3. 12. ne velja več**: `perf.json` je bil osvežen na `main` 4. 12. (79680d2, »Golden in perf po združitvi #862«). Zdaj se od meritve razlikuje 5 referenc, 4 za največ 1 klic ali 5 tisoč oglišč (katu, rastro, hakone, vaoala), gneca-spa je pod referenco (210 / 573 proti 242 / 591). **Osvežitev golden ni potrebna**, golden.yml zato ni zagnan.
- **Dopolnilo 9. 12.** (`main` pri e038c49, spoj v vejo brez sporov): od ea27ade je `perf.json` osvežen samo za katu (167 klicev / 547 tisoč oglišč, prej 168 / 560, #1401) in za mejne vrednosti ene reference gneče. Nobena prava proga ni nad mejo, zaključek velja.
- **Dopolnilo 10. 12.** (`main` pri 2ebae18, spoj brez sporov): `perf.json` osvežen za 20 referenc (optimizacija 9 prog #1624, Tapini #1691, #1735); največji premiki tapini 91 / 271 → 138 / 614, chamarel 804 → 676 tisoč oglišč. Nobena prava proga ni nad mejo (najvišje sacalobra 295 / 894), nad mejo samo `newmap` in izjema gneče. Zaključek velja.

## Ponovna meritev 3. 12. 2026

- `main` je še vedno pri 7642d2a (od 2. 12. brez novih commitov); spoj v vejo ni prinesel sprememb.
- Ponovno izmerjenih vseh 77 pravih prog in Jezero (isti postopek): **nobena prava proga ne preseže** 300 klicev ali 900 tisoč oglišč.
- Odstopanja od 2. 12. so največ 3 klici oziroma 1 tisoč oglišč (rastro največ 267 → 270 klicev, zdaj enako referenci in zato ni več med različnimi referencami: 17 namesto 18; tuzla, pikesg, caracoles, jezero ±1); spodnje tabele so popravljene.
- 37 zamrznjenih prog brez Jezera ni merjenih znova (`main` nespremenjen, proge zamrznjene): veljajo vrednosti z 2. 12.

## Kako je merjeno

- `main` pri 7642d2a, postopek `tests/browser/perf.test.mjs` (844×390, kakovost normal, podrobnosti NIZKA, sence, kamera za avtom, seme 12345, šest točk kroga; štejejo se vsi klici risanja in oglišča vseh prehodov).
- Vseh 115 prog: 77 pravih (brez `test: true`), zanje velja meja; 38 zamrznjenih (`test: true`) je izmerjenih z istim postopkom samo za pregled, meja zanje ne velja in se ne spreminjajo.
- Meja CLAUDE.md: 300 klicev risanja in 900 tisoč oglišč, na povprečje in na najbolj obremenjeni točki; test pade šele nad 300 oziroma 900.
- Primerjava s `tests/golden/perf.json` na `main` in z meritvijo 28. 11.

## Rezultat

**Nobena od 77 pravih prog meje ne preseže, zato ni popravkov.** Vse so tudi v dovoljenem odstopanju od referenc (`perf.test.mjs` za proge zelen).

### Prekoračitve

- Prave proge: nobene.
- Zamrznjene proge (meja ne velja, samo za pregled; po pravilu se ne spreminjajo): 3.

| Zamrznjena proga | Klici povp. (največ) | Oglišča v tisočih povp. (največ) | Preseženo |
|---|---|---|---|
| gozd | 224 (253) | 1132 (1328) | oglišča povprečje, oglišča največ |
| toskana | 213 (253) | 951 (1116) | oglišča povprečje, oglišča največ |
| grom | 214 (251) | 839 (977) | oglišča največ |

### Blizu meje (največ ≥ 280 klicev ali ≥ 850 tisoč oglišč)

| Proga | Klici povp. (največ) | Oglišča v tisočih povp. (največ) | Do meje |
|---|---|---|---|
| kotor | 219 (264) | 693 (887) | 13 tisoč oglišč |
| sacalobra | 247 (295) | 672 (876) | 5 klicev, 24 tisoč oglišč |
| batangas | 244 (287) | 818 (862) | 13 klicev, 38 tisoč oglišč |
| portomoniz | 245 (295) | 659 (815) | 5 klicev |
| koli | 181 (290) | 632 (748) | 10 klicev |
| silkeborg | 236 (290) | 435 (517) | 10 klicev |

### Spremembe od 28. 11. (največ; razlika ≥ 5 klicev ali ≥ 20 tisoč oglišč)

| Proga | Klici 28. 11. → 2. 12. | Oglišča v tisočih 28. 11. → 2. 12. |
|---|---|---|
| lusail | 241 → 218 (−23) | 896 → 382 (−514) |
| sepang | 234 → 211 (−23) | 899 → 469 (−430) |
| sakhir | 236 → 205 (−31) | 860 → 431 (−429) |
| buriram | 257 → 240 (−17) | 879 → 489 (−390) |
| riohondo | 286 → 265 (−21) | 833 → 449 (−384) |
| quezaltepeque | 280 → 262 (−18) | 863 → 502 (−361) |
| lombok | 252 → 232 (−20) | 753 → 451 (−302) |
| zandvoort | 253 → 235 (−18) | 885 → 605 (−280) |
| kagerod | 262 → 247 (−15) | 693 → 419 (−274) |
| sosnova | 249 → 243 (−6) | 829 → 586 (−243) |
| rbring | 278 → 267 (−11) | 689 → 466 (−223) |
| silkeborg | 300 → 290 (−10) | 738 → 517 (−221) |
| tianmen | 222 → 231 (+9) | 738 → 760 (+22) |
| livorno | 185 → 174 (−11) | 461 → 483 (+22) |

- Brez spremembe ali pod pragom: 60 od 74 prog, izmerjenih obakrat.
- Nove prave proge od 28. 11. (3): kudowa 192 klicev, 456 tisoč; trebevic 190 klicev, 433 tisoč; envalira 155 klicev, 352 tisoč.
- Padci so največji na dirkališčih. Od 28. 11. sta bila na `main` združena grafična PR #1313 (zmogljivost-1, lažji prizor) in #1069 (zmogljivost v gneči); kateri je vzrok, ni preverjeno z razpolovitvijo (naloga je samo meritev).

### Reference, ki se od meritve razlikujejo (3. 12.; razrešeno z osvežitvijo 4. 12., glej »Stanje 8. 12.«)

V dovoljenem odstopanju testa (+10 % in 5 klicev oziroma 20 tisoč oglišč), zato je test zelen; `tests/golden/perf.json` ni spremenjen. Pri 12 progah je referenca vsaj 100 tisoč oglišč nad meritvijo, zato test tam ne bi opazil ponovne rasti do stare vrednosti: predlog za `npm run golden:update` v ločeni temi.

| Proga | Izmerjeno največ (klici, oglišča v tisočih) | Referenca največ |
|---|---|---|
| sepang | 211, 469 | 234, 899 |
| sakhir | 205, 431 | 236, 860 |
| buriram | 240, 489 | 257, 879 |
| riohondo | 265, 449 | 286, 833 |
| quezaltepeque | 262, 502 | 280, 863 |
| kagerod | 247, 419 | 279, 730 |
| lombok | 232, 451 | 252, 753 |
| zandvoort | 235, 605 | 253, 885 |
| silkeborg | 290, 517 | 290, 785 |
| sosnova | 243, 586 | 249, 829 |
| lusail | 218, 382 | 240, 613 |
| rbring | 267, 466 | 278, 689 |
| hakone | 217, 351 | 220, 345 |
| kanaba | 271, 787 | 269, 779 |
| nring | 203, 428 | 205, 419 |
| tianmen | 231, 760 | 222, 738 |
| livorno | 174, 483 | 185, 461 |

## Vse prave proge (77, urejeno po največ ogliščih)

| Proga | Klici povp. (največ) | Oglišča v tisočih povp. (največ) |
|---|---|---|
| kotor | 219 (264) | 693 (887) |
| sacalobra | 247 (295) | 672 (876) |
| batangas | 244 (287) | 818 (862) |
| harju | 193 (234) | 564 (825) |
| portomoniz | 245 (295) | 659 (815) |
| pembrey | 225 (251) | 633 (806) |
| chamarel | 171 (206) | 542 (804) |
| canaries | 210 (223) | 682 (803) |
| kanaba | 210 (271) | 619 (787) |
| marrakesh | 183 (237) | 667 (784) |
| medvode | 132 (147) | 533 (780) |
| tianmen | 195 (231) | 622 (760) |
| tuzla | 204 (252) | 595 (758) |
| rastro | 216 (270) | 629 (754) |
| koli | 181 (290) | 632 (748) |
| katu | 168 (198) | 560 (747) |
| seoul | 137 (149) | 593 (721) |
| ella | 187 (232) | 491 (704) |
| gudauri | 179 (219) | 515 (690) |
| montreal | 209 (272) | 552 (682) |
| koror | 161 (192) | 441 (676) |
| cpalace | 206 (236) | 548 (635) |
| hafit | 133 (165) | 426 (632) |
| kildare | 227 (262) | 536 (625) |
| spa | 188 (232) | 499 (618) |
| hiva | 167 (206) | 543 (611) |
| savusavu | 191 (226) | 507 (610) |
| zandvoort | 198 (235) | 434 (605) |
| aguascalientes | 203 (225) | 463 (604) |
| irishtown | 175 (203) | 488 (592) |
| llogara | 168 (180) | 476 (590) |
| pikesg | 147 (161) | 488 (588) |
| sosnova | 197 (243) | 405 (586) |
| chapman | 169 (211) | 515 (586) |
| santoantao | 179 (217) | 448 (582) |
| medeu | 181 (200) | 492 (581) |
| bikernieki | 195 (243) | 471 (563) |
| bathurst | 175 (254) | 508 (557) |
| caracoles | 180 (230) | 379 (555) |
| izoard | 190 (232) | 428 (543) |
| furka | 173 (211) | 384 (532) |
| silkeborg | 236 (290) | 435 (517) |
| quezaltepeque | 234 (262) | 419 (502) |
| eljem | 118 (136) | 347 (496) |
| buriram | 192 (240) | 374 (489) |
| livorno | 154 (174) | 374 (483) |
| sepang | 174 (211) | 349 (469) |
| cusco | 149 (180) | 368 (468) |
| rbring | 215 (267) | 378 (466) |
| vaoala | 147 (154) | 348 (462) |
| kudowa | 165 (192) | 416 (456) |
| tatev | 169 (205) | 364 (455) |
| lombok | 205 (232) | 395 (451) |
| ngorongoro | 161 (188) | 396 (450) |
| riohondo | 197 (265) | 362 (449) |
| luanda | 140 (167) | 328 (449) |
| balea | 166 (175) | 396 (448) |
| trebevic | 161 (190) | 364 (433) |
| sakhir | 185 (205) | 357 (431) |
| nring | 176 (203) | 387 (428) |
| killar | 155 (182) | 371 (424) |
| kagerod | 223 (247) | 374 (419) |
| pikes | 137 (151) | 335 (402) |
| mombasa | 135 (215) | 337 (385) |
| lusail | 173 (218) | 289 (382) |
| isalo | 126 (142) | 354 (376) |
| ujarras | 156 (211) | 310 (371) |
| ghoufi | 143 (201) | 264 (364) |
| london | 169 (205) | 321 (359) |
| envalira | 140 (155) | 338 (352) |
| portobelo | 123 (148) | 295 (352) |
| hakone | 195 (217) | 302 (351) |
| isuna | 155 (178) | 226 (287) |
| mapileng | 141 (171) | 242 (281) |
| tapini | 84 (91) | 246 (271) |
| krasnahorka | 113 (124) | 200 (239) |
| dades | 140 (170) | 201 (230) |

## Zamrznjene proge (38, samo za pregled)

| Proga | Klici povp. (največ) | Oglišča v tisočih povp. (največ) |
|---|---|---|
| gozd | 224 (253) | 1132 (1328) |
| toskana | 213 (253) | 951 (1116) |
| grom | 214 (251) | 839 (977) |
| newcastle | 235 (270) | 764 (843) |
| bangsaen | 218 (257) | 667 (800) |
| troisrivieres | 208 (247) | 668 (767) |
| rio | 201 (264) | 557 (766) |
| detroit | 202 (219) | 637 (763) |
| townsville | 205 (241) | 626 (758) |
| monaco | 160 (211) | 666 (754) |
| toronto | 201 (250) | 673 (739) |
| mulholland | 147 (170) | 438 (707) |
| monterey | 203 (247) | 548 (643) |
| haivan | 162 (190) | 507 (639) |
| greatalpine | 142 (167) | 464 (583) |
| jezero | 174 (217) | 448 (581) |
| gora | 163 (186) | 492 (577) |
| suzuka | 187 (230) | 444 (557) |
| iroha | 187 (226) | 430 (554) |
| baldy | 148 (175) | 452 (546) |
| longford | 160 (192) | 417 (536) |
| hotham | 148 (162) | 445 (495) |
| riviera | 177 (194) | 421 (472) |
| palomar | 148 (170) | 419 (465) |
| espinazo | 160 (185) | 350 (428) |
| sogeri | 147 (157) | 319 (420) |
| uncompahgre | 154 (185) | 318 (415) |
| beartooth | 169 (244) | 303 (406) |
| riverside | 144 (197) | 274 (390) |
| bigsur | 139 (152) | 331 (389) |
| mountbuller | 133 (158) | 302 (363) |
| zurich | 127 (167) | 318 (357) |
| ouninpohja | 145 (159) | 301 (352) |
| moki | 147 (204) | 229 (314) |
| maunakea | 114 (130) | 193 (269) |
| vrsic | 153 (169) | 229 (255) |
| sani | 100 (113) | 180 (214) |
| longyearbyen | 115 (127) | 165 (213) |
