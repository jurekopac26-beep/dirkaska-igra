# Šipe po vozilih

Pravilo: ob vsakem večjem trku poči ena šipa; zadnja ostane cela, **dokler vozilo ni uničeno** (`Core.PANE`, `js/core.js`; glej »Šipe pokajo postopoma«). Vsaka skupina vozil doda samo svoje vrstice. Test: `tests/sipe-vsa-vozila.test.js`.

## Šipe pokajo postopoma (1. 1. 2027, velja)

Odločitev uporabnika: šipe pokajo s trki počasi; dokler avto ni popolnoma uničen, niso počene vse. Nadomešča starejši pravili spodaj (»Zadnje šipe«, »Po ena šipa na večji trk«).

- Večji trk (od 3 povprečnih naprej) razbije natanko eno šipo, tudi če je zelo hud.
- Majhni trki in trdi pristanki največ eno na trk, postopoma od 30 do 72 % škode.
- Zadnja cela šipa ostane do uničenja vozila: 96 % škode ali odtrgano kolo, v prometu razbitina (75 %). Takrat počijo vse.
- Izjema 1: vozilo z eno samo šipo jo izgubi ob prvem večjem trku (drugače nikoli ne bi počila).
- Izjema 2: pri naletu v rep gresta šipi zadnjih vrat (`RL`, `RR`), kadar sta na vrsti, skupaj.

Stare skupine `c.winOut` šip ne razbijajo več; računajo se kot prej (golden posnetki, zvok). Zapis za garažo (`wreckOf`: `wo`, `po`) ima isto obliko; `wo` je 1 samo, kadar je zunaj cela skupina, posamezne šipe so v `po`. Škoda, cone, deli in število trkov do uničenja so enaki (`SIPE_BASE`, 264 vozil in 40 s dirke s trkom).

## Zadnje šipe: vsaj en trk pred uničenjem (25. 12. 2026, ne velja več)

Odločitev uporabnika (#2308, 8071736633): zadnje šipe ne počijo šele z udarcem, ki vozilo uniči. Dokler je kakšna šipa cela, vozila ne konča niti zelo hud trk (`PANE.hard`: 25 povprečnih, približno četrtina vozila): zadnja šipa poči najpozneje tak trk pred mejo 70 %, od katere lahko odpade kolo. Mali trki in trdi pristanki razbijajo šipe postopoma od 30 % škode naprej (prej od 50 %); obrabljenost ob začetku dirke kot prej (50 do 72 %). Letve, luči in okrasni trakovi niso šipe in ne pokajo. Samo videz: škoda in število trkov do uničenja sta enaka.

Najslabši primer (veliko malih trkov, ustavljeno tik pred zadnjo šipo, nato zelo hud trk v nos; konec vozila je lahko od 70 %):

| Vozilo | Prej: razbitih, škoda, po zelo hudem trku | Zdaj |
|---|---|---|
| MIŠKA | 5/6 pri 68 %, 93 % | 5/6 pri 43 %, 68 % |
| PREDSEDNIK | 7/8 pri 69 %, 89 % | 7/8 pri 47 %, 67 % |
| KOLIBRI | 5/6 pri 68 %, 85 % | 5/6 pri 50 %, 66 % |
| BLISK 30 | 2/3 pri 64 %, 95 % | 2/3 pri 36 %, 66 % |
| STRELICA 61 | 2/3 pri 65 %, 97 % | 2/3 pri 35 %, 67 % |

HUDOURNIK 26, SRŠEN 3 in MRAVLJA nimajo stekla, zato pri njih ni česa razbiti. Velja za vseh 261 vozil s steklom in za kombi, avtobus, vlačilec in dostavni tovornjak v prometu. Izjema: šipa ob koncu ostane cela samo, kadar vozilo uniči udarec, ki je močnejši od 25 povprečnih in hkrati od vseh prejšnjih. Merjeno na 6360 naključnih vrstah trkov: pri udarcih do 30 povprečnih nikoli, do 40 v 1,9 % vrst (prej 2,0 %), do 60 v 8,0 % (prej 11,7 %). Tak udarec lahko vozilo uniči tudi z enim samim trkom; tega ne odpravi nobeno pravilo.

## Luči in stekla se res razbijejo (P23, 1. 1. 2027)

Popravek po posnetku (Spa, 6534 in 6573 m). Že prvi večji trk (od 3 povprečnih naprej) v konec vozila razbije **najprej šipo tega konca** (zadaj zadnjo, spredaj vetrobransko), šele nato druge po oddaljenosti od udarca, in **luč na udarjeni strani**; vsak naslednji večji trk v isti konec luč na svoji strani (`PANE.lamp`, `paneStep`, `applyDamage` v `js/core.js`). Število šip na trk, škoda in zapis stanja (`winOut`, `lightOut`, `lamp1`, `pane`) ostanejo enaki.

Videz (`js/render.js`), enako pri igralcu in tekmecih:
- šipa izgine v celoti, brez narisanih razpok in brez motnega stekla; v odprtini se vidi notranjost, pri starih karoserijah brez kabine temna mat odprtina z robom;
- razbita luč ne sveti več, tudi ob zavori in ponoči; druga stran svetlobnega traku sveti naprej;
- razbita luč **poči kot šipa** (odgovor uporabnika 1. 1. 2027): stekla ni več, ostane temna razbita odprtina z odsevnikom in ostrimi ostanki stekla ob robu (spredaj svetlimi, zadaj rdečimi), v obliki luči tega vozila; gre z upognjeno pločevino in z delom, na katerem je (`lampHoles`, `lampHole`, `lampSrc`);
- drobci stekla in luči padejo po tleh; popravilo in »Razveljavi« v garaži vrneta vse.

Testa: `tests/luci-stekla.test.js` (pravilo, vsa vozila s steklom), `tests/browser/luci-stekla.test.mjs` (videz, igralec in tekmec, vseh 16 garažnih zadnjih luči).

Vožnja in izračun trkov sta ista. V golden posnetkih se spremeni samo zapis luči (`lamp1`, `lightOut`): 71 od 518 scenarijev, vsi z namernim trkom (`car`, `crash`, `formula`, `lm`); vsa druga polja avtov in dirke, primerjana vsaki 2 s, so enaka kot prej. Obnovi jih `golden.yml`.

## Po ena šipa na večji trk (25. 12. 2026, ne velja več)

Popravek po pregledu (#2308, 8076688526). Večji trk (od 3 povprečnih naprej) razbije **natanko eno** šipo več, najbližjo udarcu (od 1. 1. 2027 ob udarcu v konec vozila najprej šipo tega konca). Majhen trk vzame največ enakomeren delež preostalih. Več šip naenkrat vzame samo en trk v vrsti, zadnji pred mejo: to je trk, po katerem bi lahko že naslednji enak ali en zelo hud (`PANE.hard`) vozilo končal, zato takrat počijo vse preostale. Po udarcu, močnejšem od 25 povprečnih, šteje za rezervo najmočnejši udarec doslej (`c.pane.s`): nad 30 % škode počijo vse preostale naenkrat že takrat, ko je celih šip več, kot bi jih enako hudi trki do konca še lahko vzeli po eno. KOLIBRI pri enakih udarcih po 10 % škode: prej 1, 2, 3, 4, 6 šip, zdaj 1, 2, 3, 4, 5, 6. Kot prej ostaneta stari pravili: povsem zmečkana stran vozila izgubi vse svoje šipe hkrati, odtrgano kolo pa vse, ki so še cele.

»Ob vsakem večjem trku ena« in »vse vsaj en trk pred uničenjem« se izključita, kadar je trkov do te meje manj kot šip. Meja je pri 70 % škode manj 25 povprečnih udarcev; pri enakih udarcih se to zgodi od moči (0,7 × trkov do uničenja − 25) / (šip − 1) naprej:

| Vozila | Trkov do uničenja | Šip | Vse razbite do | Več šip naenkrat od udarca (povprečnih; škoda) |
|---|---|---|---|---|
| avtobus v prometu (`tf2`) | 100 | 16 | 45 % | 3,0; 3 % |
| vsa druga z 8 šipami (38) | 100 | 8 | 45 % | 6,4; 6,4 % |
| `pelektricni` | 100 | 7 | 45 % | 7,5; 7,5 % |
| PREDSEDNIK | 125,5 | 8 | 50 % | 9,0; 7,2 % |
| vsa druga s 6 šipami (177) | 100 | 6 | 45 % | 9,0; 9 % |
| MAMUT | 140 | 6 | 52 % | 14,6; 10,4 % |
| STRELICA 61 | 77,5 | 3 | 38 % | 14,6; 18,9 % |
| vsa druga s 4 šipami (24) | 100 | 4 | 45 % | 15,0; 15 % |
| KOLIBRI | 150 | 6 | 53 % | 16,0; 10,7 % |
| BLISK 30 | 82,2 | 3 | 40 % | 16,3; 19,8 % |
| `nosorogmt` | 140 | 5 | 52 % | 18,3; 13 % |
| vsa druga s 3 šipami (6) | 100 | 3 | 45 % | 22,5; 22,5 % |
| `titan`, `cisterna`, `slonmt` | 140 | 4 | 52 % | 24,3; 17,4 % |

Preostalih devet (`lisica`, `gad`, `levk`, `gibon`, `pescenjak`, `formula`, `goljat`, `kamen`, `zrcalni`) do 25 povprečnih nikoli ne izgubi več šip naenkrat. Test gre po posameznem trku čez vseh 265 vozil s steklom (261 in 4 vozila prometa) z enakimi, mešanimi in naključnimi trki.

Padec čez rob (Killarney): škodo padca avto dobi, ko ga igra vrne na cesto. Šipa, ki jo ta škoda razbije, je počila že med padanjem, zato ob vrnitvi na cesto ni drobcev ne v zraku ne na tleh (`updateParts`, `js/render.js`; test `padec`).

## Promet: avtobus in tovornjaki (#2098 K225b)

**Vetrobran (K1613).** Je iz laminiranega stekla: ob dotiku od 3 m/s poči in ostane v okvirju (`v.pn[2]`), ven pade ob velikem trku (`PANE.big`) ali v Realistični od približno 40 km/h. Stranske in zadnje šipe so kaljene in se zdrobijo takoj. Vir: razlage ameriškega urada za varnost v prometu o steklu v vozilih (nhtsa.gov/node/120551).

Skupne lupine prometa (`rdBusGeo`, `rdTruckGeo`, `rdBoxTruckGeo`; seznami `PM_GEN[2/5/6].panes` v `js/core.js`): W vetrobran, R zadnja šipa, L1–L6 in D1–D6 stranske šipe od zadaj naprej, VL/VD šipi pri vozniku in vratih. Vsaka je svoj kos lupine (`aPart`), maska razbitih je `v.pn` (`aPane`), brez novega klica risanja. Udrtina spredaj (`v.ud`, #2297) in šipe imajo en seznam: šipa, ki jo v Realistični vzame udrtina, šteje za razbito. Slike: veja `slike/sipe/udrtina-vozila-b-2412`, orodje `tools/trki/sipe-promet-b.mjs`.

| Vozilo | Dolžina (m) | Šip | Šipe in mesta | Vir |
|---|---|---|---|---|
| tf2 (avtobus) | 11.8 | 16 | W 0.98, R -0.98, L1 -0.78, L2 -0.51, L3 -0.24, L4 0.03, L5 0.31, L6 0.58, VL 0.83, D1 -0.78, D2 -0.51, D3 -0.24, D4 0.03, D5 0.31, D6 0.58, VD 0.81 | lupina prometa (PM_GEN) |
| tf5 (vlačilec) | 16.5 | 3 | W 0.96, VL 0.9, VD 0.9 | lupina prometa (PM_GEN) |
| tf6 (dostavni tovornjak) | 8 | 3 | W 1, VL 0.86, VD 0.86 | lupina prometa (PM_GEN) |

## Vsa vozila (merjeno)

Vozil: 264, šip: 1535. Mesto: lx (delež polovice dolžine, 1 nos, -1 rep). Odmik: največja razlika med lx in težiščem stekla (prazno: do 0,04; »–«: ta šipa v meritvi nima svojega stekla). Orodje: `node tools/trki/sipe-seznam.mjs --meri`, nato `--tabela`.

| Vozilo | Ime | Šip | Šipe in mesta | Odmik |
|---|---|---|---|---|
| kaze | KAZE RS | 4 | W 0.3, R -0.31, L -0.01, D -0.01 |  |
| vortex | RIS G | 6 | W 0.25, R -0.62, DL 0.1, DR 0.1, QL -0.27, QR -0.27 |  |
| pico | LEV S | 6 | W 0.3, R -0.79, DL -0.02, DR -0.02, QL -0.44, QR -0.44 |  |
| strega | MERJASEC V8 | 6 | W 0.3, R -0.76, DL 0.14, DR 0.14, QL -0.31, QR -0.31 |  |
| rally | BURJA R7 | 3 | W 0.28, L -0.3, D -0.3 |  |
| p206 | LEV S | 6 | W 0.31, R -0.81, DL -0.02, DR -0.02, QL -0.45, QR -0.45 |  |
| formula | FORMULA ORKAN | 2 | ML 0.13, MR 0.13 | ML MR – |
| lm | TAIFUN LM | 3 | W 0.3, L 0.07, D 0.07 |  |
| muscle | VIHAR V8 | 4 | W 0.11, R -0.63, L -0.13, D -0.13 |  |
| ev | STRELA EV | 4 | W 0.32, R -0.35, L -0.08, D -0.08 |  |
| truck | SAMUM 4x4 | 4 | W 0.26, R -0.33, L 0, D 0 |  |
| miska | MIŠKA | 6 | W 0.3, R -0.53, DL 0.09, DR 0.09, QL -0.32, QR -0.32 | DR 0.05 |
| kolibri | KOLIBRI | 6 | W 0.3, R -0.95, DL 0.05, DR 0.05, QL -0.55, QR -0.55 | QL 0.05 |
| raketa | RAKETA 16V | 6 | W 0.2, R -0.95, DL -0.05, DR -0.05, QL -0.55, QR -0.55 | W 0.10 |
| jezek | JEŽEK E | 6 | W 0.34, R -0.5, DL 0.11, DR 0.11, QL -0.41, QR -0.41 |  |
| sokol | SOKOL R | 6 | W 0.15, R -0.6, DL -0.1, DR -0.1, QL -0.45, QR -0.45 | DR 0.06 |
| panter | PANTER 6 | 6 | W 0.18, R -0.46, DL -0.03, DR -0.03, QL -0.31, QR -0.31 | W 0.10 |
| jelen | JELEN GT | 6 | W -0.08, R -0.63, DL -0.16, DR -0.16, QL -0.49, QR -0.49 |  |
| lisica | LISICA | 1 | W 0.17 |  |
| perun | PERUN V12 | 4 | W 0.04, R -0.53, DL -0.05, DR -0.05 | DL 0.07 |
| skorpijon | ŠKORPIJON H | 6 | W 0.22, R -0.3, DL -0.07, DR -0.07, QL 0.1, QR 0.1 | QL 0.04 |
| modras | MODRAS V10 | 6 | W 0.17, R -0.51, DL 0.11, DR 0.11, QL -0.23, QR -0.23 | DL 0.09 |
| jastreb | JASTREB 6 | 6 | W 0.05, R -0.5, DL -0.15, DR -0.15, QL -0.4, QR -0.4 |  |
| gad | GAD 7L | 1 | W 0.05 |  |
| blisk | BLISK 30 | 3 | W 0.1, SL 0.05, SR 0.05 |  |
| lev | LEV R | 6 | W 0.32, R -0.77, DL 0.07, DR 0.07, QL -0.39, QR -0.39 |  |
| zmaj | ZMAJ 85 | 6 | W 0.1, R -0.51, DL 0, DR 0, QL -0.33, QR -0.33 | DR 0.05 |
| pescenjak | PEŠČENJAK | 1 | W 0.35 |  |
| medved | MEDVED 4x4 | 6 | W 0.39, R -0.9, DL 0.02, DR 0.02, QL -0.62, QR -0.62 |  |
| hrosc | SKAKAČ 1600 | 6 | W 0.35, R -0.53, DL 0.06, DR 0.06, QL -0.19, QR -0.19 |  |
| gozdar | GOZDAR | 4 | W 0.22, R -0.27, DL 0.08, DR 0.08 |  |
| kozorog | KOZOROG TC | 6 | W 0.19, R -0.57, DL 0.05, DR 0.05, QL -0.26, QR -0.26 |  |
| tiger | TIGER GT | 6 | W -0.12, R -0.63, DL -0.28, DR -0.28, QL -0.44, QR -0.44 |  |
| tornado | TORNADO V8 | 6 | W 0.1, R -0.55, DL 0, DR 0, QL -0.4, QR -0.4 | QL 0.07 |
| strelica | STRELICA 61 | 3 | W 0.25, SL 0.2, SR 0.2 |  |
| mravlja | MRAVLJA | 0 | brez stekla |  |
| bizon | BIZON 70 | 3 | W 0.13, QL 0.05, QR 0.05 |  |
| titan | TITAN | 4 | W 0.9, R 0.22, DL 0.69, DR 0.69 |  |
| kamen | KAMEN PUŠČAVA | 3 | W 0.34, DL 0.18, DR 0.18 |  |
| superkombi | SUPERKOMBI | 6 | W 0.37, R -0.95, DL 0.18, DR 0.18, QL -0.22, QR -0.22 |  |
| predsednik | PREDSEDNIK | 8 | W 0.33, R -0.64, DL 0.23, DR 0.23, QL -0.06, QR -0.06, EL -0.34, ER -0.34 |  |
| goljat | GOLJAT | 2 | W 0.27, R -0.18 |  |
| levs | LEV S | 6 | W 0.3, R -0.84, DL -0.02, DR -0.02, QL -0.45, QR -0.45 |  |
| levk | LEV KABRIO | 1 | W 0.35 |  |
| osa | OSA R | 6 | W 0.4, R -0.9, DL 0.05, DR 0.05, QL -0.55, QR -0.55 | W 0.10 |
| sakal | ŠAKAL D | 6 | W 0.24, R -0.64, DL 0.06, DR 0.06, QL -0.28, QR -0.28 |  |
| gams | GAMS RH | 6 | W 0.18, R -0.89, DL 0.1, DR 0.1, QL -0.41, QR -0.41 | DR 0.05 |
| orel | OREL GT3 | 6 | W 0.35, R -0.35, DL 0.05, DR 0.05, QL -0.2, QR -0.2 | W 0.08 |
| merjasec | MERJASEC V8 | 6 | W 0.25, R -0.65, DL 0.12, DR 0.12, QL -0.27, QR -0.27 |  |
| kuna | KUNA S | 6 | W 0.25, R -0.8, DL 0.01, DR 0.01, QL -0.28, QR -0.28 |  |
| ris | RIS G | 6 | W 0.26, R -0.64, DL 0.1, DR 0.1, QL -0.28, QR -0.28 |  |
| vidra | VIDRA E | 6 | W 0.24, R -0.43, DL 0.02, DR 0.02, QL -0.26, QR -0.26 |  |
| tur | TUR 6x6 | 6 | W 0.39, R -0.23, DL 0.23, DR 0.23, QL -0.08, QR -0.08 |  |
| vran | VRAN 01 | 6 | W 0.26, R -0.88, DL -0.04, DR -0.04, QL -0.63, QR -0.63 |  |
| cisterna | TITAN CISTERNA | 4 | W 0.9, R 0.22, DL 0.69, DR 0.69 |  |
| zrcalni | ZRCALNI VLAK | 3 | W 0.34, DL 0.18, DR 0.18 |  |
| kondor | KONDOR GT | 6 | W 0.3, R -0.6, DL 0, DR 0, QL -0.25, QR -0.25 | DR 0.09 |
| zlatica | ZLATICA 90 | 6 | W 0.32, R -0.95, DL 0.12, DR 0.12, QL -0.44, QR -0.44 |  |
| mrmot | MRMOT 02 | 6 | W 0.19, R -0.63, DL 0.07, DR 0.07, QL -0.26, QR -0.26 |  |
| skobec | SKOBEC 98 | 6 | W 0.35, R -0.6, DL 0.05, DR 0.05, D2L -0.4, D2R -0.4 | W 0.09; D2L D2R – |
| mrozdirka | MROŽ E | 6 | W 0.43, R -0.26, DL 0.23, DR 0.23, QL -0.09, QR -0.09 |  |
| sovadirka | SOVA 55 | 3 | W 0.1, QL 0.06, QR 0.06 |  |
| hudournik | HUDOURNIK 26 | 0 | brez stekla |  |
| srsen | SRŠEN 3 | 0 | brez stekla |  |
| los4x4 | LOS 4x4 | 6 | W 0.28, R -1, DL -0.06, DR -0.06, QL -0.73, QR -0.73 |  |
| mamut | MAMUT | 6 | W 0.27, R -1, DL 0.02, DR 0.02, QL -0.54, QR -0.54 |  |
| nosorogmt | NOSOROG MT | 5 | W 0.49, RL -0.99, RR -0.99, DL 0.21, DR 0.21 |  |
| slonmt | SLON MT | 4 | W 0.27, R -0.43, DL -0.05, DR -0.05 |  |
| pmestni | MESTNI | 6 | W 0.35, R -0.96, DL 0.1, DR 0.1, QL -0.56, QR -0.56 | QR 0.09 |
| pobli | OBLI | 6 | W 0.28, R -0.86, DL 0.11, DR 0.11, QL -0.45, QR -0.45 | QL 0.07 |
| pkompaktnix | KOMPAKT X | 6 | W 0.27, R -0.91, DL 0.12, DR 0.12, QL -0.49, QR -0.49 |  |
| pdruzinski | ENOPROSTOREC | 6 | W 0.45, R -0.95, DL 0.15, DR 0.15, QL -0.5, QR -0.5 | QR 0.16 |
| pkompaktni | KARAVAN | 6 | W 0.35, R -0.96, DL 0.12, DR 0.12, QL -0.53, QR -0.53 | QR 0.08 |
| pmalix | MALI X | 6 | W 0.24, R -0.91, DL 0.13, DR 0.13, QL -0.49, QR -0.49 | DR 0.04 |
| postri | OSTRI | 6 | W 0.11, R -0.87, DL 0, DR 0, QL -0.53, QR -0.53 | DL 0.09 |
| pkupex | KUPE X | 6 | W 0.28, R -0.72, DL 0.11, DR 0.11, QL -0.36, QR -0.36 | QR 0.05 |
| pterenec | TERENEC | 6 | W 0.43, R -0.97, DL 0.11, DR 0.11, QL -0.54, QR -0.54 | QR 0.11 |
| pokrogli | OKROGLI | 6 | W 0.29, R -0.93, DL 0.11, DR 0.11, QL -0.53, QR -0.53 | QR 0.05 |
| pelektricni | ELEKTRICNI | 7 | W 0.41, R -0.79, DL 0.16, DR 0.16, QL -0.38, QR -0.38, S -0.21 | R 0.33; S – |
| plimuzina | LIMUZINA | 6 | W 0.29, R -0.59, DL 0.15, DR 0.15, QL -0.29, QR -0.29 | QR 0.04 |
| adaks | ADAKS | 4 | W 0.41, R -0.98, DL 0.29, DR 0.29 |  |
| agama | AGAMA | 4 | W 0.27, R -0.17, DL 0.15, DR 0.15 |  |
| aguti | AGUTI | 6 | W 0.28, R -0.92, DL 0.11, DR 0.11, QL -0.4, QR -0.4 |  |
| aksolotl | AKSOLOTL | 8 | W 0.29, R -1, DL 0.13, DR 0.13, QL -0.79, QR -0.79, EL -0.25, ER -0.25 |  |
| aligator | ALIGATOR | 4 | W 0.41, R -1, DL 0.39, DR 0.39 | R 0.05 |
| alpaka | ALPAKA | 6 | W 0.28, R -0.92, DL 0.11, DR 0.11, QL -0.4, QR -0.4 |  |
| anoa | ANOA | 6 | W 0.26, R -0.39, DL 0.14, DR 0.14, QL -0.2, QR -0.2 |  |
| ara | ARA | 6 | W 0.29, R -0.7, DL 0.13, DR 0.13, EL -0.26, ER -0.26 |  |
| argali | ARGALI | 6 | W 0.21, R -0.86, DL -0.02, DR -0.02, QL -0.48, QR -0.48 |  |
| arui | ARUI | 6 | W 0.26, R -0.39, DL 0.14, DR 0.14, QL -0.2, QR -0.2 |  |
| bandikut | BANDIKUT | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| banteng | BANTENG | 6 | W 0.27, R -0.21, DL 0.15, DR 0.15, QL -0.11, QR -0.11 |  |
| baribal | BARIBAL | 6 | W 0.26, R -0.39, DL 0.14, DR 0.14, QL -0.2, QR -0.2 |  |
| belka | BELKA | 6 | W 0.45, R -0.98, DL 0.14, DR 0.14, QL 0.44, QR 0.44 |  |
| binturong | BINTURONG | 6 | W 0.63, R -0.98, DL 0.5, DR 0.5, QL -0.29, QR -0.29 |  |
| bivol | BIVOL | 6 | W 0.29, R -0.96, DL 0.19, DR 0.19, QL -0.43, QR -0.43 |  |
| bobak | BOBAK | 6 | W 0.3, R -0.62, DL 0.14, DR 0.14, EL -0.23, ER -0.23 |  |
| bober | BOBER | 6 | W 0.23, R -0.95, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| bongo | BONGO | 6 | W 0.28, R -0.38, DL 0.14, DR 0.14, QL -0.19, QR -0.19 |  |
| bubal | BUBAL | 6 | W 0.25, R -0.38, DL 0.14, DR 0.14, QL -0.19, QR -0.19 |  |
| caplja | ČAPLJA | 8 | W 0.3, R -0.96, DL 0.14, DR 0.14, QL -0.67, QR -0.67, EL -0.25, ER -0.25 |  |
| cebelar | ČEBELAR | 8 | W 0.27, R -0.95, DL 0.14, DR 0.14, QL -0.64, QR -0.64, EL -0.23, ER -0.23 |  |
| cital | ČITAL | 8 | W 0.28, R -0.93, DL 0.08, DR 0.08, QL -0.54, QR -0.54, EL -0.39, ER -0.39 |  |
| damjak | DAMJAK | 6 | W 0.28, R -0.59, DL 0.14, DR 0.14, EL -0.19, ER -0.19 |  |
| delfin | DELFIN | 6 | W 0.24, R -0.63, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| detel | DETEL | 6 | W 0.45, R -0.98, DL 0.14, DR 0.14, QL 0.41, QR 0.41 |  |
| dihur | DIHUR | 8 | W 0.3, R -0.9, DL 0.14, DR 0.14, QL -0.57, QR -0.57, EL -0.26, ER -0.26 |  |
| dikdik | DIKDIK | 8 | W 0.3, R -0.94, DL 0.08, DR 0.08, QL -0.62, QR -0.62, EL -0.35, ER -0.35 |  |
| dingo | DINGO | 8 | W 0.27, R -0.94, DL 0.14, DR 0.14, QL -0.62, QR -0.62, EL -0.26, ER -0.26 |  |
| dromedar | DROMEDAR | 6 | W 0.45, R -0.98, DL 0.14, DR 0.14, QL 0.41, QR 0.41 |  |
| droplja | DROPLJA | 6 | W 0.51, R -1, DL 0.49, DR 0.49, QL -0.33, QR -0.33 | R 0.06 |
| dugong | DUGONG | 6 | W 0.78, R -0.98, DL 0.51, DR 0.51, QL -0.17, QR -0.17 | DR 0.12 |
| duhec | DUHEC | 6 | W 0.27, R -0.95, DL 0.11, DR 0.11, QL -0.48, QR -0.48 |  |
| dzejran | DŽEJRAN | 8 | W 0.25, R -0.92, DL 0.13, DR 0.13, QL -0.51, QR -0.51, EL -0.22, ER -0.22 |  |
| dzeren | DZEREN | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.39, QR -0.39 |  |
| ehidna | EHIDNA | 6 | W 0.27, R -0.39, DL 0.15, DR 0.15, QL -0.2, QR -0.2 |  |
| elend | ELEND | 6 | W 0.27, R -0.38, DL 0.15, DR 0.15, QL -0.19, QR -0.19 |  |
| emu | EMU | 6 | W 0.3, R -0.94, DL 0.12, DR 0.12, QL -0.4, QR -0.4 |  |
| fazan | FAZAN | 6 | W 0.21, R -0.62, DL 0.1, DR 0.1, QL -0.28, QR -0.28 |  |
| fenek | FENEK | 8 | W 0.28, R -0.92, DL 0.08, DR 0.08, QL -0.53, QR -0.53, EL -0.39, ER -0.39 |  |
| flamingo | FLAMINGO | 4 | W 0.77, R 0.22, DL 0.54, DR 0.54 |  |
| fosa | FOSA | 8 | W 0.3, R -0.96, DL 0.08, DR 0.08, QL -0.63, QR -0.63, EL -0.35, ER -0.35 |  |
| galago | GALAGO | 8 | W 0.3, R -0.96, DL 0.08, DR 0.08, QL -0.63, QR -0.63, EL -0.35, ER -0.35 |  |
| galeb | GALEB | 6 | W 0.39, R -0.98, DL 0.13, DR 0.13, QL 0.39, QR 0.39 |  |
| gaur | GAUR | 6 | W 0.36, R -0.96, DL 0.17, DR 0.17, QL -0.46, QR -0.46 |  |
| gavial | GAVIAL | 6 | W 0.33, R -0.67, DL 0.13, DR 0.13, QL -0.29, QR -0.29 |  |
| gazela | GAZELA | 6 | W 0.24, R -0.63, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| gekon | GEKON | 8 | W 0.28, R -0.94, DL 0.08, DR 0.08, QL -0.53, QR -0.53, EL -0.39, ER -0.39 |  |
| geneta | GENETA | 8 | W 0.27, R -0.89, DL 0.14, DR 0.14, QL -0.59, QR -0.59, EL -0.26, ER -0.26 |  |
| gepard | GEPARD | 8 | W 0.33, R -0.93, DL 0.09, DR 0.09, QL -0.58, QR -0.58, EL -0.34, ER -0.34 |  |
| gibon | GIBON | 1 | W 0.45 |  |
| gnu | GNU | 4 | W 0.29, R -0.18, DL 0.13, DR 0.13 |  |
| goral | GORAL | 6 | W 0.28, R -0.92, DL 0.11, DR 0.11, QL -0.4, QR -0.4 |  |
| grizli | GRIZLI | 6 | W 0.23, R -0.94, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| gvanako | GVANAKO | 6 | W 0.27, R -0.39, DL 0.15, DR 0.15, QL -0.2, QR -0.2 |  |
| harza | HARZA | 6 | W 0.28, R -0.92, DL 0.11, DR 0.11, QL -0.4, QR -0.4 |  |
| hermelin | HERMELIN | 8 | W 0.28, R -0.92, DL 0.08, DR 0.08, QL -0.54, QR -0.54, EL -0.39, ER -0.39 |  |
| hijena | HIJENA | 6 | W 0.41, R -0.99, DL 0.13, DR 0.13, QL -0.53, QR -0.53 |  |
| hrcek | HRČEK | 6 | W 0.23, R -0.95, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| ibis | IBIS | 6 | W 0.24, R -0.63, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| iguana | IGUANA | 6 | W 0.29, R -0.7, DL 0.13, DR 0.13, EL -0.25, ER -0.25 |  |
| impala | IMPALA | 8 | W 0.3, R -0.96, DL 0.08, DR 0.08, QL -0.63, QR -0.63, EL -0.35, ER -0.35 |  |
| irbis | IRBIS | 6 | W 0.26, R -0.59, DL 0.13, DR 0.13, EL -0.19, ER -0.19 |  |
| irvas | IRVAS | 8 | W 0.28, R -0.96, DL 0.08, DR 0.08, QL -0.64, QR -0.64, EL -0.39, ER -0.39 |  |
| jak | JAK | 4 | W 0.79, R 0.19, DL 0.51, DR 0.51 |  |
| jazbec | JAZBEC | 6 | W 0.32, R -0.89, DL 0.12, DR 0.12, EL -0.36, ER -0.36 |  |
| kajman | KAJMAN | 4 | W 0.3, R -0.09, DL 0.13, DR 0.13 |  |
| kakadu | KAKADU | 6 | W 0.24, R -0.63, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| kameleon | KAMELEON | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| kamosika | KAMOŠIKA | 6 | W 0.27, R -0.95, DL -0.03, DR -0.03, QL -0.51, QR -0.51 |  |
| kanja | KANJA | 6 | W 0.3, R -0.59, DL 0.14, DR 0.14, EL -0.21, ER -0.21 |  |
| kapibara | KAPIBARA | 6 | W 0.3, R -0.96, DL 0.06, DR 0.06, QL -0.5, QR -0.5 |  |
| karakal | KARAKAL | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| karibu | KARIBU | 6 | W 0.23, R -0.6, DL 0.07, DR 0.07, QL -0.29, QR -0.29 |  |
| kazuar | KAZUAR | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| kenguru | KENGURU | 6 | W 0.29, R -0.39, DL 0.15, DR 0.15, QL -0.2, QR -0.2 |  |
| kiang | KIANG | 6 | W 0.23, R -0.94, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| kljunas | KLJUNAŠ | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| klopotaca | KLOPOTAČA | 6 | W 0.23, R -0.95, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| koala | KOALA | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| koati | KOATI | 8 | W 0.25, R -0.94, DL 0.12, DR 0.12, QL -0.56, QR -0.56, EL -0.25, ER -0.25 |  |
| kojot | KOJOT | 6 | W 0.27, R -0.39, DL 0.14, DR 0.14, QL -0.2, QR -0.2 |  |
| korsak | KORSAK | 4 | W 0.8, R 0.08, DL 0.49, DR 0.49 |  |
| krt | KRT | 6 | W 0.25, R -0.9, DL 0.1, DR 0.1, QL -0.38, QR -0.38 |  |
| kudu | KUDU | 6 | W 0.28, R -0.94, DL 0.15, DR 0.15, QL -0.46, QR -0.46 |  |
| kukabura | KUKABURA | 8 | W 0.29, R -1, DL 0.13, DR 0.13, QL -0.8, QR -0.8, EL -0.25, ER -0.25 |  |
| kulan | KULAN | 6 | W 0.28, R -0.59, DL 0.14, DR 0.14, EL -0.19, ER -0.19 |  |
| kuskus | KUSKUS | 6 | W 0.29, R -0.96, DL 0.19, DR 0.19, QL -0.43, QR -0.43 |  |
| kvezal | KVEZAL | 6 | W 0.24, R -0.39, DL 0.14, DR 0.14, QL -0.2, QR -0.2 |  |
| kvol | KVOL | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| labod | LABOD | 4 | W 0.45, R -0.98, DL 0.14, DR 0.14 |  |
| lama | LAMA | 6 | W 0.3, R -0.94, DL 0.09, DR 0.09, QL -0.45, QR -0.45 |  |
| lamantin | LAMANTIN | 6 | W 0.51, R -1, DL 0.49, DR 0.49, QL -0.33, QR -0.33 | R 0.06 |
| langur | LANGUR | 6 | W 0.24, R -0.67, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| lasica | LASICA | 6 | W 0.29, R -0.7, DL 0.13, DR 0.13, EL -0.25, ER -0.25 |  |
| leming | LEMING | 8 | W 0.27, R -0.94, DL 0.14, DR 0.14, QL -0.62, QR -0.62, EL -0.26, ER -0.26 |  |
| lemur | LEMUR | 8 | W 0.37, R -0.93, DL 0.09, DR 0.09, QL -0.59, QR -0.59, EL -0.35, ER -0.35 |  |
| lenivec | LENIVEC | 6 | W 0.31, R -0.96, DL 0.05, DR 0.05, QL -0.52, QR -0.52 |  |
| lori | LORI | 6 | W 0.74, R -0.97, DL 0.56, DR 0.56, QL -0.28, QR -0.28 |  |
| los | LOS | 6 | W 0.21, R -0.89, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| luskavec | LUSKAVEC | 6 | W 0.23, R -0.95, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| magot | MAGOT | 8 | W 0.28, R -0.95, DL 0.08, DR 0.08, QL -0.53, QR -0.53, EL -0.39, ER -0.39 |  |
| makak | MAKAK | 6 | W 0.36, R -0.96, DL 0.17, DR 0.17, QL -0.41, QR -0.41 |  |
| manakin | MANAKIN | 6 | W 0.28, R -0.93, DL 0.11, DR 0.11, QL -0.4, QR -0.4 |  |
| mandarinka | MANDARINKA | 6 | W 0.33, R -0.96, DL 0.16, DR 0.16, QL -0.41, QR -0.41 |  |
| manul | MANUL | 8 | W 0.24, R -0.94, DL 0.12, DR 0.12, QL -0.59, QR -0.59, EL -0.25, ER -0.25 |  |
| marabu | MARABU | 8 | W 0.3, R -0.9, DL 0.08, DR 0.08, QL -0.58, QR -0.58, EL -0.35, ER -0.35 |  |
| maral | MARAL | 6 | W 0.25, R -0.69, DL 0.13, DR 0.13, EL -0.19, ER -0.19 |  |
| medvedjica | MEDVEDJICA | 4 | W 0.54, R -1, DL 0.49, DR 0.49 | R 0.06 |
| mocerad | MOČERAD | 6 | W 0.23, R -0.6, DL 0.07, DR 0.07, QL -0.29, QR -0.29 |  |
| mosusar | MOŠUSAR | 6 | W 0.24, R -0.63, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| mravljincar | MRAVLJINČAR | 8 | W 0.5, R -0.97, DL 0.2, DR 0.2, QL -0.71, QR -0.71, EL -0.23, ER -0.23 |  |
| mroz | MROŽ | 6 | W 0.45, R -0.98, DL 0.14, DR 0.14, QL 0.37, QR 0.37 |  |
| muflon | MUFLON | 6 | W 0.29, R -0.94, DL 0.12, DR 0.12, QL -0.44, QR -0.44 |  |
| mungo | MUNGO | 6 | W 0.28, R -0.92, DL 0.11, DR 0.11, QL -0.45, QR -0.45 |  |
| muntzak | MUNTŽAK | 6 | W 0.29, R -0.7, DL 0.13, DR 0.13, EL -0.26, ER -0.26 |  |
| nandu | NANDU | 8 | W 0.28, R -0.92, DL 0.08, DR 0.08, QL -0.53, QR -0.53, EL -0.39, ER -0.39 |  |
| nilgaj | NILGAJ | 6 | W 0.24, R -0.63, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| njala | NJALA | 6 | W 0.3, R -0.62, DL 0.08, DR 0.08, EL -0.33, ER -0.33 |  |
| nosan | NOSAN | 4 | W 0.79, R 0.19, DL 0.52, DR 0.52 |  |
| nosorog | NOSOROG | 6 | W 0.26, R -0.39, DL 0.14, DR 0.14, QL -0.2, QR -0.2 |  |
| numbat | NUMBAT | 6 | W 0.26, R -0.39, DL 0.14, DR 0.14, QL -0.2, QR -0.2 |  |
| ocelot | OCELOT | 6 | W 0.23, R -0.94, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| okapi | OKAPI | 8 | W 0.33, R -0.93, DL 0.09, DR 0.09, QL -0.58, QR -0.58, EL -0.35, ER -0.35 |  |
| oposum | OPOSUM | 6 | W 0.23, R -0.95, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| oribi | ORIBI | 8 | W 0.3, R -0.95, DL 0.08, DR 0.08, QL -0.63, QR -0.63, EL -0.35, ER -0.35 |  |
| oriks | ORIKS | 6 | W 0.24, R -0.97, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| orka | ORKA | 6 | W 0.23, R -0.95, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| orongo | ORONGO | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| papiga | PAPIGA | 6 | W 0.3, R -0.96, DL 0.16, DR 0.16, QL -0.41, QR -0.41 |  |
| pasavec | PASAVEC | 4 | W 0.32, R -0.19, DL 0.1, DR 0.1 |  |
| pavian | PAVIAN | 8 | W 0.32, R -0.93, DL 0.09, DR 0.09, QL -0.59, QR -0.59, EL -0.35, ER -0.35 |  |
| pekari | PEKARI | 4 | W 0.3, R -0.09, DL 0.13, DR 0.13 |  |
| pizmovka | PIŽMOVKA | 6 | W 0.23, R -0.94, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| podlasica | PODLASICA | 6 | W 0.45, R -0.98, DL 0.14, DR 0.14, QL -0.46, QR -0.46 |  |
| polh | POLH | 6 | W 0.3, R -0.96, DL 0.15, DR 0.15, QL -0.41, QR -0.41 |  |
| poskok | POSKOK | 6 | W 0.45, R -0.98, DL 0.14, DR 0.14, QL -0.49, QR -0.49 |  |
| rakun | RAKUN | 6 | W 0.23, R -0.95, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| ratel | RATEL | 8 | W 0.28, R -0.91, DL 0.08, DR 0.08, QL -0.58, QR -0.58, EL -0.35, ER -0.35 |  |
| rosomah | ROSOMAH | 6 | W 0.29, R -0.94, DL 0.12, DR 0.12, QL -0.45, QR -0.45 |  |
| rusevec | RUŠEVEC | 6 | W 0.27, R -0.39, DL 0.15, DR 0.15, QL -0.2, QR -0.2 |  |
| sajga | SAJGA | 6 | W 0.8, R -0.97, DL 0.48, DR 0.48, QL -0.36, QR -0.36 |  |
| scurek | ŠČUREK | 6 | W 0.28, R -0.95, DL -0.03, DR -0.03, QL -0.51, QR -0.51 |  |
| serau | SERAU | 6 | W 0.36, R -0.96, DL 0.1, DR 0.1, QL -0.41, QR -0.41 |  |
| serval | SERVAL | 8 | W 0.3, R -0.91, DL 0.08, DR 0.08, QL -0.59, QR -0.59, EL -0.35, ER -0.35 |  |
| siamang | SIAMANG | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| sinica | SINICA | 6 | W 0.3, R -0.96, DL 0.16, DR 0.16, QL -0.41, QR -0.41 |  |
| skunk | SKUNK | 6 | W 0.23, R -0.6, DL 0.07, DR 0.07, QL -0.29, QR -0.29 |  |
| slon | SLON | 6 | W 0.29, R -0.94, DL 0.15, DR 0.15, QL -0.46, QR -0.46 |  |
| sobolj | SOBOLJ | 8 | W 0.23, R -0.96, DL 0.12, DR 0.12, QL -0.64, QR -0.64, EL -0.25, ER -0.25 |  |
| sova | SOVA | 4 | W 0.45, R -0.98, DL 0.13, DR 0.13 |  |
| sraka | SRAKA | 6 | W 0.23, R -0.95, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| srna | SRNA | 6 | W 0.23, R -0.92, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| storklja | ŠTORKLJA | 8 | W 0.31, R -0.94, DL 0.12, DR 0.12, QL -0.63, QR -0.63, EL -0.35, ER -0.35 |  |
| surikata | SURIKATA | 8 | W 0.34, R -0.95, DL 0.09, DR 0.09, QL -0.57, QR -0.57, EL -0.39, ER -0.39 |  |
| suslik | SUSLIK | 6 | W 0.3, R -0.96, DL 0.15, DR 0.15, QL -0.41, QR -0.41 |  |
| svizec | SVIZEC | 8 | W 0.32, R -0.94, DL 0.13, DR 0.13, QL -0.51, QR -0.51, EL -0.37, ER -0.37 |  |
| tajpan | TAJPAN | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| takin | TAKIN | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| tanuki | TANUKI | 4 | W 0.79, R 0.19, DL 0.52, DR 0.52 |  |
| tapir | TAPIR | 6 | W 0.29, R -0.94, DL 0.12, DR 0.12, QL -0.45, QR -0.45 |  |
| tekunica | TEKUNICA | 6 | W 0.3, R -0.96, DL 0.16, DR 0.16, QL -0.41, QR -0.41 |  |
| tetrev | TETREV | 6 | W 0.21, R -0.86, DL -0.02, DR -0.02, QL -0.48, QR -0.48 |  |
| tinamu | TINAMU | 8 | W 0.25, R -0.94, DL 0.12, DR 0.12, QL -0.62, QR -0.62, EL -0.25, ER -0.25 |  |
| tjulenj | TJULENJ | 6 | W 0.24, R -0.67, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| topi | TOPI | 6 | W 0.29, R -0.62, DL 0.08, DR 0.08, EL -0.34, ER -0.34 |  |
| tukan | TUKAN | 8 | W 0.27, R -0.94, DL 0.14, DR 0.14, QL -0.62, QR -0.62, EL -0.26, ER -0.26 |  |
| tupaja | TUPAJA | 6 | W 0.28, R -0.59, DL 0.14, DR 0.14, EL -0.19, ER -0.19 |  |
| valabi | VALABI | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| varan | VARAN | 6 | W 0.29, R -0.94, DL 0.12, DR 0.12, QL -0.44, QR -0.44 |  |
| veverica | VEVERICA | 6 | W 0.25, R -0.9, DL 0.1, DR 0.1, QL -0.38, QR -0.38 |  |
| vihuhol | VIHUHOL | 8 | W 0.25, R -0.92, DL 0.12, DR 0.12, QL -0.51, QR -0.51, EL -0.22, ER -0.22 |  |
| vikunja | VIKUNJA | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| vilorog | VILOROG | 4 | W 0.26, R -0.16, DL 0.07, DR 0.07 |  |
| volk | VOLK | 6 | W 0.24, R -0.63, DL 0.13, DR 0.13, EL -0.21, ER -0.21 |  |
| vombat | VOMBAT | 6 | W 0.23, R -0.94, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| vrabec | VRABEC | 6 | W 0.36, R -0.95, DL 0.13, DR 0.13, QL -0.34, QR -0.34 |  |
| wapiti | WAPITI | 6 | W 0.23, R -0.94, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| zajec | ZAJEC | 6 | W 0.24, R -0.94, DL 0.07, DR 0.07, QL -0.45, QR -0.45 |  |
| zebra | ZEBRA | 4 | W 0.58, R -0.92, DL 0.56, DR 0.56 |  |
| zelva | ŽELVA | 6 | W 0.29, R -0.96, DL 0.19, DR 0.19, QL -0.43, QR -0.43 |  |
| zirafa | ŽIRAFA | 6 | W 0.51, R -1, DL 0.49, DR 0.49, QL -0.33, QR -0.33 | R 0.06 |
| zuber | ZUBER | 6 | W 0.23, R -0.93, DL 0.1, DR 0.1, QL -0.4, QR -0.4 |  |
| zvizgac | ŽVIŽGAČ | 6 | W 0.31, R -0.96, DL 0.05, DR 0.05, QL -0.52, QR -0.52 |  |
