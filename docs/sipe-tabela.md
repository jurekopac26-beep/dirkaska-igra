# Tabela šip vseh vozil (K163)

Meritev 24. 12. 2026 na veji `zbirna/sipe-2412` (e575610), skript `tests/sipe-tabela.js` (samo bere jedro, kode igre ne spreminja).
Izjema: vrstica NOSOROG MT je izmerjena z istim skriptom na veji `sipe/nosorogmt-zadaj-2412` (ab1c40c7, po K227b), kjer ima dve
ločeni zadnji stekli (RL, RR), skupaj 5 šip namesto 4; ostale vrstice so z e575610.
Pravilo uporabnika: »ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem večjem trku še ena; vse šipe vozila so razbite,
preden je vozilo uničeno in ni več vozno«.

## Na kratko

- Izmerjenih **268 vozil**: 80 igralčevih (z njimi tovornjaki TITAN, KAMEN PUŠČAVA, TITAN CISTERNA, ZRCALNI VLAK, GOLJAT, MAMUT,
  NOSOROG MT, SLON MT in 12 vsakdanjih avtov prometa), 184 prometnih avtov z lastnim modelom, 4 prometne lupine (kombi, avtobus,
  vlačilec, dostavni tovornjak).
- **Prvi večji trk razbije natanko eno šipo pri vseh 268; vsak naslednji natanko še eno pri vseh 268.**
- **Pri večjih trkih (3,2 povprečnega udarca) so vse šipe razbite pred uničenjem pri vseh 268** (najpozneje pri 51 % škode, avtobus).
- Neskladja so samo pri **zelo hudih trkih** (zadnje šipe počijo šele z istim udarcem, ki vozilo uniči) in pri **štetju šip**
  (213 vozil nima lastnega seznama). Seznam spodaj; kode nismo popravljali.
- Pet tovornjakov iz #685 (`avtovoz`, `vetrnica`, `hrast`, `lastovka`, `gasilec`) **ni izmerjenih**: so samo na veji tega PR, ki kode
  šip še nima, in nimajo seznama `sipe`.

## Kako je merjeno

- »Večji trk« po kodi: udarec, vreden vsaj 3 povprečne udarce tega vozila (`PANE.big`, `js/core.js:3966`). V prometu je to čelni trk
  z avtom 1300 kg pri skupni hitrosti od ~19 km/h (avto), ~23 (kombi), ~35 (dostavni tovornjak), ~43 (avtobus), ~67 km/h (vlačilec).
- Vrste enakih udarcev do uničenja: večji (3,2), hudi (10) in zelo hudi (25 povprečnih udarcev, približno četrtina vozila naenkrat),
  razporejeni okrog vozila ali vsi v nos; posebej drobni udarci (0,5), ki šipe razbijajo samo po škodi (od 50 do 72 %).
- »Uničeno in ni več vozno«: igralčevo vozilo pri odtrganem kolesu (konec dirke) ali 96 % škode; prometno pri 75 % škode ali
  odtrganem kolesu (`PM_WRECK`, `js/core.js:5717`).
- Stolpci »vse pred uničenjem«: »da (n. udarec, škoda)« = vse šipe so razbite vsaj en udarec pred uničenjem; »ne (a/b pred n.
  udarcem)« = pred udarcem, ki vozilo uniči, je razbitih a od b šip, preostale počijo z njim (hkrati, nikoli pozneje).
- Zvezdica pri številu šip: vozilo nima lastnega seznama, veljajo štiri stare skupine (vetrobran, zadnja, leva, desna).

## Vozila, ki pravilu NE ustrezajo

Nobeno vozilo ne krši prvih dveh delov pravila. Odstopanja pri tretjem delu in pri štetju:

1. **Zelo hudi trki: zadnje šipe počijo šele z udarcem, ki vozilo uniči (ne prej).** Vzrok: večji trk razbije samo eno šipo, ne glede
   na moč (`js/core.js:3975`, `need = out + 1`); po škodi so vse razbite šele pri 72 % (`PANE.d1`, `js/core.js:3966`), promet pa je
   uničen že pri 75 % (`js/core.js:5717`), igralčevo vozilo lahko izgubi kolo od 70 oziroma 75 % (`js/core.js:4002`, `3949`); ob
   odtrganem kolesu se preostale šipe razbijejo hkrati (`js/core.js:4088`).
   - **Avtobus (`tf2`, 16 šip)**: hudi trki 15/16 pred 8. udarcem; zelo hudi 9/16 (okrog) in **2/16 (v nos)** pred 3. udarcem.
     Primer: trije čelni trki z avtom pri ~100 km/h skupne hitrosti.
   - **Kombi (`tf1`)**: zelo hudi 3/4 (okrog), 2/4 (v nos).
   - **Vlačilec (`tf5`) in dostavni tovornjak (`tf6`)**: zelo hudi v nos 2/3.
   - **Vseh 184 prometnih avtov z lastnim modelom**: zelo hudi 3/4 (okrog), 2/4 (v nos).
   - **Igralčeva vozila, zelo hudi v nos (kolo odtrgano)**: MIŠKA 2/6, PREDSEDNIK 3/6, KOLIBRI 5/6, BLISK 30 2/3, STRELICA 61 2/3.
   - **HUDOURNIK 26 in SRŠEN 3**: 3/4 (tretji udarec jih pripelje čez 96 %); šip na karoseriji sploh nimata (glej 3).
2. **Prometna vozila brez polnega stanja škode nimajo šip po kosih.** Polno stanje ima največ 12 zadetih vozil prometa (`PM_FULL`,
   `js/core.js:5717`); trinajsto in naslednja (če nobeno ni dlje od 120 m) ter motorji in kolesa dobijo samo skupno škodo
   (`js/core.js:6169`–`6170`), brez `pane`. Ali se jim steklo na lupini sploh razbije, tu ni izmerjeno.
3. **Število šip ni prešteto na karoseriji (213 vozil s štirimi starimi skupinami, `PANES0`, `js/core.js:3967`–`3968`)**: pravilo
   se pri njih izide, a »šipa« je skupina (leva stran = vsa leva stekla hkrati):
   - igralčeva (17 + 11 starih oznak): JEŽEK E, LISICA, MEDVED 4x4, SKAKAČ 1600, KOZOROG TC, TIGER GT, MRAVLJA, ŠAKAL D, MERJASEC V8,
     KUNA S, RIS G, VIDRA E, TUR 6x6, ZLATICA 90, MRMOT 02, HUDOURNIK 26, SRŠEN 3 ter `kaze`, `vortex`, `pico`, `strega`, `rally`,
     `p206`, `formula`, `lm`, `muscle`, `ev`, `truck`;
   - HUDOURNIK 26 in SRŠEN 3 stekla nimata (`tests/sipe-vsa-vozila.test.js:245`), jedro jima vseeno šteje 4 šipe; enako velja
     preveriti za MRAVLJO (gokart) in FORMULO ORKAN;
   - vseh 184 prometnih avtov (`js/cars/promet.js`) in kombi `tf1` (`js/core.js:5741`–`5742` opiše samo avtobus in oba tovornjaka).
4. **Avtobus: 16 šip v jedru, na sliki manj korakov.** Šipe avtobusa in tovornjakov nimajo svoje slike (`k`), zato izrisovalnik ob
   prvi šipi skupine razbije slike cele skupine (`js/render.js:7951`–`7954`): vidnih korakov je največ toliko kot skupin (4), ne 16.
   Brez posnetka; potrebna je slika pred/po.
5. **Pet tovornjakov iz #685** (TITAN AVTOVOZ, KRILO VETRNICE, HRAST, LASTOVKA, GASILEC): brez seznama `sipe` v `js/cars/avtovoz.js`,
   `vetrnica.js`, `hrast.js`, `lastovka.js`, `gasilec.js` na veji PR (786364e); ko dobijo kodo šip, bodo imeli štiri stare skupine
   namesto kabine (TITAN ima `W R DL DR`, KAMEN PUŠČAVA `W DL DR`). Izmeriti po spoju.

Vprašanje za uporabnika (ne odločamo sami): ali »vse razbite pred uničenjem« dopušča, da zadnje šipe počijo z istim udarcem, ki
vozilo uniči (točka 1), ali morajo biti razbite vsaj en trk prej.

## Tabele

Stolpci: število šip; seznam (W vetrobran, R zadnja, DL/DR vrata, QL/QR zadnji stranski, VL/VD voznikova in sovoznikova, L1–L6 in
D1–D6 stranska okna avtobusa, SL/SR stranska dela vetrobrana, RL/RR stekli dvojnih zadnjih vrat); šip po prvem večjem trku; ali vsak naslednji razbije natanko eno;
število večjih trkov do vseh razbitih in škoda takrat; nato hudi in zelo hudi trki ter drobni udarci (škoda ob prvi in zadnji šipi).

### Igralčeva vozila (uničeno: 96 % škode ali odtrgano kolo)

| Vozilo | Šip | Seznam | Po 1. večjem trku (okrog / v nos) | Vsak naslednji natanko +1 | Udarcev do vseh (okrog / v nos) | Škoda, ko so vse razbite | Hudi trki (10): vse pred uničenjem | Zelo hudi (25), okrog | Zelo hudi (25), v nos | Drobni udarci: prva → zadnja šipa |
|---|---|---|---|---|---|---|---|---|---|---|
| KAZE RS (`kaze`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| RIS G (`vortex`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| LEV S (`pico`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| MERJASEC V8 (`strega`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| BURJA R7 (`rally`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| LEV S (`p206`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| FORMULA ORKAN (`formula`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| TAIFUN LM (`lm`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| VIHAR V8 (`muscle`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| STRELA EV (`ev`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| SAMUM 4x4 (`truck`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| MIŠKA (`miska`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | **ne** (2/6 pred 3. udarcem, kolo) | 51 % → 69 % |
| KOLIBRI (`kolibri`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 13 % / 13 % | da (6. udarec, 40 %) | da (5. udarec, 83 %) | **ne** (5/6 pred 5. udarcem, kolo) | 50 % → 69 % |
| RAKETA 16V (`raketa`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| JEŽEK E (`jezek`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| SOKOL R (`sokol`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| PANTER 6 (`panter`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| JELEN GT (`jelen`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| LISICA (`lisica`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| PERUN V12 (`perun`) | 4 | W R DL DR | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| ŠKORPIJON H (`skorpijon`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| MODRAS V10 (`modras`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| JASTREB 6 (`jastreb`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| GAD 7L (`gad`) | 1 | W | 1 / 1 | da | 1 / 1 | 3 % / 3 % | da (1. udarec, 10 %) | da (1. udarec, 25 %) | da (1. udarec, 25 %) | 51 % → 51 % |
| BLISK 30 (`blisk`) | 3 | W SL SR | 1 / 1 | da | 3 / 3 | 12 % / 12 % | da (3. udarec, 36 %) | da (2. udarec, 61 %) | **ne** (2/3 pred 3. udarcem, kolo) | 50 % → 65 % |
| LEV R (`lev`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| ZMAJ 85 (`zmaj`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| PEŠČENJAK (`pescenjak`) | 1 | W | 1 / 1 | da | 1 / 1 | 2 % / 2 % | da (1. udarec, 7 %) | da (1. udarec, 18 %) | da (1. udarec, 18 %) | 50 % → 50 % |
| MEDVED 4x4 (`medved`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| SKAKAČ 1600 (`hrosc`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| GOZDAR (`gozdar`) | 4 | W R DL DR | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| KOZOROG TC (`kozorog`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| TIGER GT (`tiger`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| TORNADO V8 (`tornado`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| STRELICA 61 (`strelica`) | 3 | W SL SR | 1 / 1 | da | 3 / 3 | 12 % / 12 % | da (3. udarec, 39 %) | da (2. udarec, 65 %) | **ne** (2/3 pred 3. udarcem, kolo) | 50 % → 65 % |
| MRAVLJA (`mravlja`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 18 % / 18 % | da (4. udarec, 57 %) | da (2. udarec, 71 %) | da (2. udarec, 71 %) | 51 % → 67 % |
| BIZON 70 (`bizon`) | 3 | W QL QR | 1 / 1 | da | 3 / 3 | 10 % / 10 % | da (3. udarec, 30 %) | da (2. udarec, 50 %) | da (3. udarec, 75 %) | 51 % → 65 % |
| TITAN (`titan`) | 4 | W R DL DR | 1 / 1 | da | 4 / 4 | 9 % / 9 % | da (4. udarec, 29 %) | da (3. udarec, 54 %) | da (4. udarec, 71 %) | 50 % → 67 % |
| KAMEN PUŠČAVA (`kamen`) | 3 | W DL DR | 1 / 1 | da | 3 / 3 | 7 % / 7 % | da (3. udarec, 21 %) | da (3. udarec, 54 %) | da (3. udarec, 54 %) | 50 % → 65 % |
| SUPERKOMBI (`superkombi`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| PREDSEDNIK (`predsednik`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 15 % / 15 % | da (6. udarec, 48 %) | da (4. udarec, 80 %) | **ne** (3/6 pred 4. udarcem, kolo) | 50 % → 68 % |
| GOLJAT (`goljat`) | 2 | W R | 1 / 1 | da | 2 / 2 | 5 % / 5 % | da (2. udarec, 14 %) | da (2. udarec, 36 %) | da (2. udarec, 36 %) | 50 % → 61 % |
| LEV S (`levs`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| LEV KABRIO (`levk`) | 1 | W | 1 / 1 | da | 1 / 1 | 3 % / 3 % | da (1. udarec, 10 %) | da (1. udarec, 25 %) | da (1. udarec, 25 %) | 51 % → 51 % |
| OSA R (`osa`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| ŠAKAL D (`sakal`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| GAMS RH (`gams`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| OREL GT3 (`orel`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| MERJASEC V8 (`merjasec`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| KUNA S (`kuna`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| RIS G (`ris`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| VIDRA E (`vidra`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| TUR 6x6 (`tur`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| VRAN 01 (`vran`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| TITAN CISTERNA (`cisterna`) | 4 | W R DL DR | 1 / 1 | da | 4 / 4 | 9 % / 9 % | da (4. udarec, 29 %) | da (3. udarec, 54 %) | da (4. udarec, 71 %) | 50 % → 67 % |
| ZRCALNI VLAK (`zrcalni`) | 3 | W DL DR | 1 / 1 | da | 3 / 3 | 7 % / 7 % | da (3. udarec, 21 %) | da (3. udarec, 54 %) | da (3. udarec, 54 %) | 50 % → 65 % |
| KONDOR GT (`kondor`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| ZLATICA 90 (`zlatica`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| MRMOT 02 (`mrmot`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 67 % |
| SKOBEC 98 (`skobec`) | 6 | W R DL DR D2L D2R | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| MROŽ E (`mrozdirka`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| SOVA 55 (`sovadirka`) | 3 | W QL QR | 1 / 1 | da | 3 / 3 | 10 % / 10 % | da (3. udarec, 30 %) | da (2. udarec, 50 %) | da (3. udarec, 75 %) | 51 % → 65 % |
| HUDOURNIK 26 (`hudournik`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 17 % / 17 % | da (4. udarec, 52 %) | **ne** (3/4 pred 3. udarcem, škoda) | **ne** (3/4 pred 3. udarcem, kolo) | 50 % → 67 % |
| SRŠEN 3 (`srsen`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 17 % / 17 % | da (4. udarec, 52 %) | **ne** (3/4 pred 3. udarcem, škoda) | **ne** (3/4 pred 3. udarcem, kolo) | 50 % → 67 % |
| LOS 4x4 (`los4x4`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| MAMUT (`mamut`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 14 % / 14 % | da (6. udarec, 43 %) | da (4. udarec, 71 %) | da (4. udarec, 71 %) | 50 % → 69 % |
| NOSOROG MT (`nosorogmt`) | 5 | W RL RR DL DR | 1 / 1 | da | 5 / 5 | 11 % / 11 % | da (5. udarec, 36 %) | da (3. udarec, 54 %) | da (3. udarec, 54 %) | 50 % → 68 % |
| SLON MT (`slonmt`) | 4 | W R DL DR | 1 / 1 | da | 4 / 4 | 9 % / 9 % | da (4. udarec, 29 %) | da (4. udarec, 71 %) | da (4. udarec, 71 %) | 50 % → 67 % |
| MESTNI (`pmestni`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| OBLI (`pobli`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| KOMPAKT X (`pkompaktnix`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| ENOPROSTOREC (`pdruzinski`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| KARAVAN (`pkompaktni`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| MALI X (`pmalix`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| OSTRI (`postri`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| KUPE X (`pkupex`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| TERENEC (`pterenec`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| OKROGLI (`pokrogli`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| ELEKTRICNI (`pelektricni`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |
| LIMUZINA (`plimuzina`) | 6 | W R DL DR QL QR | 1 / 1 | da | 6 / 6 | 19 % / 19 % | da (6. udarec, 60 %) | da (3. udarec, 75 %) | da (3. udarec, 75 %) | 51 % → 69 % |

### Promet: kombi, avtobus, vlačilec, dostavni tovornjak (lupine PM_GEN; uničeno: 75 % ali odtrgano kolo)

| Vozilo | Šip | Seznam | Po 1. večjem trku (okrog / v nos) | Vsak naslednji natanko +1 | Udarcev do vseh (okrog / v nos) | Škoda, ko so vse razbite | Hudi trki (10): vse pred uničenjem | Zelo hudi (25), okrog | Zelo hudi (25), v nos | Drobni udarci: prva → zadnja šipa |
|---|---|---|---|---|---|---|---|---|---|---|
| kombi (`tf1`) | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | **ne** (3/4 pred 3. udarcem, škoda) | **ne** (2/4 pred 3. udarcem, škoda) | 51 % → 67 % |
| avtobus (`tf2`) | 16 | W R L1 L2 L3 L4 L5 L6 VL D1 D2 D3 D4 D5 D6 VD | 1 / 1 | da | 16 / 16 | 51 % / 51 % | **ne** (15/16 pred 8. udarcem, škoda) | **ne** (9/16 pred 3. udarcem, škoda) | **ne** (2/16 pred 3. udarcem, škoda) | 51 % → 71 % |
| vlačilec (`tf5`) | 3 | W VL VD | 1 / 1 | da | 3 / 3 | 10 % / 10 % | da (3. udarec, 30 %) | da (2. udarec, 50 %) | **ne** (2/3 pred 3. udarcem, škoda) | 51 % → 65 % |
| dostavni tovornjak (`tf6`) | 3 | W VL VD | 1 / 1 | da | 3 / 3 | 10 % / 10 % | da (3. udarec, 30 %) | da (2. udarec, 50 %) | **ne** (2/3 pred 3. udarcem, škoda) | 51 % → 65 % |

### Promet: avti z lastnim modelom (Core.PROMET, 184; uničeno: 75 % ali odtrgano kolo)

| Vozilo | Šip | Seznam | Po 1. večjem trku (okrog / v nos) | Vsak naslednji natanko +1 | Udarcev do vseh (okrog / v nos) | Škoda, ko so vse razbite | Hudi trki (10): vse pred uničenjem | Zelo hudi (25), okrog | Zelo hudi (25), v nos | Drobni udarci: prva → zadnja šipa |
|---|---|---|---|---|---|---|---|---|---|---|
| 27 vozil: `gvanako`, `kojot`, `aligator`, `kvezal`, `lamantin`, `kajman` … | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | **ne** (3/4 pred 3. udarcem, škoda) | **ne** (2/4 pred 3. udarcem, kolo) | 51 % → 67 % |
| 157 vozil: `tukan`, `kapibara`, `tapir`, `vikunja`, `ocelot`, `alpaka` … | 4* | W R L D | 1 / 1 | da | 4 / 4 | 13 % / 13 % | da (4. udarec, 40 %) | **ne** (3/4 pred 3. udarcem, škoda) | **ne** (2/4 pred 3. udarcem, škoda) | 51 % → 67 % |

### Povzetek meritve

- vozil: 268 (igralčevih 80, prometnih avtov 184, prometnih lupin 4)
- prvi večji trk ne razbije nobene šipe: 0
- naslednji večji trk ne razbije vsaj še ene: 0
- večji trki (3,2): niso vse razbite pred uničenjem: 0
- hudi trki (10): zadnje šipe počijo šele z udarcem, ki vozilo uniči: 1 (tf2)
- zelo hudi trki (25), okrog: zadnje šipe šele z udarcem, ki vozilo uniči: 188 (hudournik, srsen, gvanako, tukan, kapibara, tapir, vikunja, ocelot, alpaka, nandu, lenivec, pasavec, papiga, lama, ko
- zelo hudi trki (25), v nos: zadnje šipe šele z udarcem, ki vozilo uniči: 195 (miska, kolibri, blisk, strelica, predsednik, hudournik, srsen, gvanako, tukan, kapibara, tapir, vikunja, ocelot, alpa
- brez lastnega seznama šip (štiri stare skupine, *): 213 (kaze, vortex, pico, strega, rally, p206, formula, lm, muscle, ev, truck, jezek, lisica, medved, hrosc, kozorog, tiger, mravlja, sakal, merj
