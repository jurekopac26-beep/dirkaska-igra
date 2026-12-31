# Telefon: start dirke brez zamrznitve (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Gradnja sveta ob startu dirke razdeljena na kose (med sličicami, z napredkom), da se telefon ne zamrzne za več sekund. Izmeri najdaljšo sličico ob startu pred in po na profilu Pixel 7 (CPU ×4). Svet enak (world.test).

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro. `golden:update` in slike menija na koncu.

## Meritve (3. 12. 2026, `node tools/start-dirke.mjs`, Pixel 7 ležeče, CPU ×4, programski WebGL)

Izbor (`--izbor`, brez upočasnitve): najtežje proge livorno, nring, pikes, hakone, lombok. Pri CPU ×4 vzame `World.build` 75–90 % časa (12,5–21,2 s), `precompile` + `attachRace` + `precompile(true)` skupaj 1,8–2,6 s.

| proga | do prve sličice prej → potem (s) | najdaljša sličica prej → potem (s) |
|---|---|---|
| livorno | 24,1 → 17,4 | 23,8 → 15,0 |
| nring | 22,3 → 21,0 | 22,1 → 17,9 |
| pikes | 19,0 → 19,0 | 19,0 → 16,7 |
| hakone | 16,9 → 16,9 | 16,7 → 14,0 |
| lombok | 17,1 → 16,5 | 16,8 → 14,2 |

Spremembe:
- `ensureTrack` (`js/game.js`) v korakih s sličico vmes (getTrack+buildWorld | precompile | priprava dirke) in števcem »k/3« na zaslonu nalaganja. Zanka med nalaganjem ne riše in ne simulira (`ldBusy`).
- `seaD` na Livornu (`js/world-livorno.js`) s številskimi ključi celic namesto nizov. Rezultat je enak, prihranek 6,7 s pri CPU ×4.

Svet je enak (`world.test`: livorno, nring, pikes, hakone, lombok, medvode).

**Sklep:** splošni dobiček je majhen (najdaljša sličica −2,3 do −2,8 s). Zamrznitev ostaja v `World.build`, ki je ena sinhrona funkcija. Graditelji svetov so v okoli 100 datotekah z ovoji (`world-dez`, `world-sneg`, `perf-mesta`, 76 × `world-chase-bt*`).

Prava rešitev zahteva graditelje v fazah, na primer generator `World.ext[tema]`, ki vrne nadzor med deli (teren, obcestno rastje `goreRob`, `finish`). To je predelava po en svet naenkrat; odločitev je na koordinaciji.

Druge vroče točke s profila (brez upočasnitve), ki veljajo za vse proge NR:
- `nrNear`: 0,7–0,85 s;
- `nearest` (world.js:618): 0,35 s;
- `tri`: 0,26–0,43 s;
- `finish`: 1,4 s na nring.

### Po vročih točkah (3. 12. 2026, isti ukaz, `--cpu=4`, drug, hitrejši stroj)

Izhodišče je izmerjeno na tem stroju na isti dan. »Potem« je povprečje dveh meritev, ker je šum ±1 s (Lombok 10,9 in 12,6 s).

| proga | najdaljša sličica prej → po vročih točkah (s) | `World.build` prej → potem (s) |
|---|---|---|
| livorno | 10,5 → 9,9 | 10,5 → 9,9 |
| nring | 13,3 → 12,1 | 13,2 → 11,9 |
| pikes | 13,3 → 10,8 | 13,1 → 10,6 |
| hakone | 11,3 → 10,6 | 11,2 → 10,5 |
| lombok | 11,2 → 11,8 (šum) | 10,1 → 10,6 |

Svet je bit za bitom enak (`world.test`: livorno, nring, pikes, hakone, lombok, medvode, spa, rbring, chamarel, tianmen, killar, sacalobra, llogara).
- `nrNear`, `vrNear`, `pkNear`: zadnji klic je pomnjen (Livorno: 4 od 10 klicev za isto točko), vzorec dlje od (65 m + ds) se izloči brez korena.
- `nearest`: ploska mreža s številskimi indeksi namesto ključev v obliki niza.
- Livorno `seaD`: tabela zadnjih 8192 odgovorov (353 tisoč različnih točk na 612 tisoč klicev).
- Pikes `excluded`: krogi po 16-metrskih celicah namesto pregleda vseh.
- `valueNoise2`: `& 63` namesto dvojnega ostanka pri deljenju.

**Sklep:** povprečno okoli −0,9 s, več na pikes (−2,5 s) in nring (−1,2 s). To je pod mejo ~1 s, zato se ustavim. Ostanejo `tri` (0,25–0,45 s; `Math.hypot` ni dovoljeno zamenjati, ker bi se spremenilo zaokroževanje), `finish` in na Lomboku metanje žarkov three.js (~0,8 s). Večji dobiček prinesejo samo graditelji v fazah.

### Krog 3 (3. 12. 2026, isti ukaz, `--cpu=4`, povprečje dveh meritev)

**(a) Svet po kosih.** `World.build` je zdaj generator (`World.begin` / `World.step`, `Render.buildWorldSteps`). Med graditeljem sveta in koraki `finish` (AO, obraba ceste, trava, table za zaviranje, življenje, ljudje) igra izriše sličico nalaganja. Svet je bit za bitom enak (`world.test`, 13 prog).

| proga | najdaljša sličica prej → potem (s) | do prve sličice prej → potem (s) |
|---|---|---|
| livorno | 11,2 → 9,0 | 13,9 → 13,0 |
| nring | 14,8 → 9,9 | 17,9 → 16,6 |
| pikes | 11,9 → 10,2 | 13,7 → 13,3 |
| hakone | 11,0 → 9,3 | 13,3 → 13,5 |
| lombok | 12,2 → 8,0 | 14,2 → 14,6 |

Znamenitost iz Blenderja (`js/znamenitost.js`), naložena med gradnjo, gre v svet šele po prvi narisani sliki sveta (`World.afterBuild`), na isto mesto med predmeti kot prej (isalo, hiva, luanda, eljem, mombasa, portobelo, isuna, cusco enako referenci).

Najdaljši kos je zdaj sam graditelj sveta (EXT). Nadaljnje deljenje bi zahtevalo `yield` znotraj vsakega graditelja.

**(b) Nočne luči v vzdržljivostni dirki.** `precompile(true, race.endu)` v `newRace` enkrat zaigra noč (`setTodK(1)`), prevede programe in vrne dan, preden se karkoli izriše. Prevede reflektorje, luči boksov, žaromete, okna in sij (`bloomPass`). Žarometi ostanejo zgrajeni (skriti podnevi). Material luči boksov je obdržan (`pcNight`).
- Novi programi med `setTodK` 0 → 1 (Spa, RBRing): prej 2–3 ob k = 0,005, 1 ob 0,2 in 3 ob 0,25; zdaj nobenega. Lombok: ostane en `MeshDepthMaterial` ob 0,54, ki ni povezan s časom dneva.
- `setTodK` nikjer več nad 5 ms (prej 6–8 ms ob 0,2).
- Cena je ~40–90 ms enkrat med nalaganjem (CPU ×4). Vidnih predmetov in `lookInfo` je pred vajo in po njej enako.

**(c) MajorGC po zeleni luči:** ni narejeno, ostaja za naslednji krog.

### Krog 4 (3. 12. 2026, isti ukaz, `--cpu=4`, povprečje dveh meritev)

**(b) `yield` v graditeljih EXT.** `buildLivorno`, `buildNring`, `buildPikes` in `buildHakone` so generatorji (koraki med cesto, zidovi, stavbami, gledalci, drevesi, obalo in pred `goreRob`; ploščice po tretjinah). `World.build` jih teče z `yield*` (`World.api.isGen`, `extThen`; ovoj `pkFix` v `world-realizem1.js`). Svet je bit za bitom enak (`world.test`).

| proga | najdaljša sličica prej → potem (s) | do prve sličice prej → potem (s) |
|---|---|---|
| livorno | 8,1 → 3,1 | 11,8 → 11,3 |
| nring | 8,8 → 4,5 | 14,8 → 15,9 |
| pikes | 9,2 → 2,4 | 12,2 → 13,6 |
| hakone | 8,0 → 2,4 | 11,9 → 12,9 |
| lombok | 6,6 → 6,8 | 12,5 → 12,6 |

- Do prve sličice je ~1 s dlje (dodatne sličice nalaganja). Pri nring je prva meritev potekala sočasno z drugim brskalnikom.
- Najdaljši kos livorna je zdaj veriga `goreRob` (`world-chase-bt85.js`, tega ne spreminjamo), ~0,9 s pri CPU ×1.
- Lombok: najdaljši kos je `World.people` (tribune, žarki do tal, `js/world-ljudje.js`, gledalci), ne EXT. Potrebna je odločitev za naslednji krog.

**(a) MajorGC po zeleni luči: opuščeno.** V pravi zanki igre ni velikega MajorGC v prvih 2 s po zeleni:
- livorno: brez MajorGC;
- lusail: 5 ms v 3. sličici;
- montreal: 4 ms pri 1,2 s;
- lombok: 5 ms pri 1,7 s.

Najdaljša sličica v prvih 2 s po zeleni:
- lusail: 197 ms;
- montreal: 301 ms;
- lombok: 236 ms;
- livorno: 1572 ms (prva sličica dirke, leteči start: prevajanje programov).

MajorGC 110–177 ms iz #1425 je artefakt orodja `telefon-zatikanje.mjs` (lastna zanka `g.sim`). Po #1425 je »Mark-Compact (reduce)« V8 memory reducer ~8 s po gradnji sveta (zunaj teh 2 s).

**(c) Predprevajanje: ni narejeno, za naslednji krog.**
- Na livornu se ob prvi sličici dirke prevede 7 programov: 3 Lambert, 2 Phong ter svetenje (`bright`, `blur`).
- Noben predmet se takrat ne izriše prvič. To so nove različice materialov, ki so se risali že prej (razlike v ključu: `vertexColors`, `instancing`, `instancingColor`, `doubleSided`, `onBeforeCompile`).
- Svetenje: `precompile` prevaja brez nastavljenega cilja upodabljanja; to je za preveriti.
- Lombokov `MeshDepthMaterial` (ob `setTodK` 0,54) je verjetno globina senc. Te `renderer.compile` ne prevede.

### Krog 5 (3. 12. 2026, isti ukaz, `--cpu=4`, povprečje dveh meritev)

**(a) Programi senčilnikov pred zeleno.** `Render.precompile` zdaj prevede tudi prižgane zadnje luči (`matTailOn`, prižgejo se šele ob prvem zaviranju) in zastavice redarjev (`flagMeshes`, prej jih je naredila šele prva sličica dirke). Videz, sence in kakovost so enaki.

| proga | programov v 2 s po zeleni prej → potem | prva sličica dirke prej → potem (ms) |
|---|---|---|
| livorno | 2 → 0 | 1701 → 1757 |
| nring | 2 → 0 | 1877 → 1914 |
| pikes | 0 → 0 | 1563 → 1678 |
| hakone | 2 → 0 | 1669 → 1549 |
| lombok | 0 → 0 | — (najdaljša v 2 s po zeleni 192 → 230) |

- Prva sličica dirke ostane ~1,5–1,9 s: v brskalniku brez GPU (SwiftShader) je to čakanje na GPU, ne prevajanje. Na telefonu tega ne merimo.

**(b) `yield` v `World.people`.** `World.peopleSteps` je generator (`yield` po vsakem prizoru, pred tribunami in čiščenjem). Tudi `standsOf`, `standBuild` in `standAround` imajo `yield` (po vsaki tribuni in pred vsakim kosom tribune). `World.build` ga teče z `ownRnd` na vsak korak. Gledalci in svet so bit za bitom enaki (`world.test`, 5 prog).

| proga | najdaljša sličica prej → potem (s) | do prve sličice prej → potem (s) |
|---|---|---|
| livorno | 3,3 → 3,1 | 12,2 → 11,2 |
| nring | 4,9 → 4,3 | 15,2 → 15,1 |
| pikes | 2,5 → 2,4 | 12,5 → 12,1 |
| hakone | 2,4 → 2,2 | 13,2 → 12,0 |
| lombok | 7,6 → 2,7 | 13,3 → 13,7 |

- Lombok: najdaljši kos je bil `standAround` (21 kosov tribun, vsak do ~0,7 s). Zdaj je najdaljši kos drug korak sveta (~2,2–2,9 s), ne gledalci.
- Pri drugih progah gledalci niso bili najdaljši kos; razlike so šum meritve.

### Krog 6 (3. 12. 2026, isti ukaz, `--cpu=4`, povprečje dveh meritev)

**`yield` v gradnji sveta tam, kjer je en korak trajal nad ~2 s.** Videz, število in postavitev predmetov so enaki (`world.test`: 26 prog, 74 preverjanj OK).
- Lombok in 21 drugih prog iste družine: `buildRbring` (`js/world-rbring.js`) je generator s premori med deli (jame, ploščice, cesta, ograje, tribune, gozd ...). Ovoji aguascalientes, sakhir in envalira prek `API.extThen`.
- Pikes: gradnja ceste je razdeljena na nalepke in štiri skupine kosov.
- Hakone: ploščice tal (4 skupine), voda, robni pas in kosi ceste (4 skupine).

| proga | najdaljša sličica prej → potem (s) | do prve sličice prej → potem (s) | najdaljši kos zdaj |
|---|---|---|---|
| livorno | 4,2 → 3,9 | 13,1 → 14,2 | `goreRob` (~3,5–4,9 s) |
| nring | 4,7 → 5,2 | 15,7 → 16,5 | `goreRob` (~4,4–5,0 s) |
| pikes | 2,3 → 1,5 | 12,8 → 13,8 | ~1,1–1,4 s (dokončanje kulis, `goreRob`) |
| hakone | 3,0 → 2,7 | 14,2 → 14,9 | `hakoneRob` (~2,6 s) |
| lombok | 2,9 → 1,6 | 15,1 → 15,0 | ~0,8–1,4 s |

- Livorno in nring sta nespremenjena; razlike so šum stroja (tudi pri časih do prve sličice drugih prog).
- Ostanek nad ~2 s je samo še ob `goreRob` (livorno, nring) in `hakoneRob` (hakone). Oba sta v `js/world-chase-bt*.js`, ki jih ta naloga ne sme spreminjati.

### Popravek (23. 12. 2026): nova izbira med nalaganjem

- Ker se svet gradi po korakih, je lahko sredi gradnje prišel nov klic `ensureTrack`: druga proga je pomešala svetova, ista proga je takoj javila »pripravljeno«.
- Zdaj velja samo zadnja izbira: začeta gradnja se konča (nikoli se ne prekine), nato pride na vrsto zadnja izbira. Prejšnja izbira ne začne dirke. Isto velja med nalaganjem podatkov proge in prometa. Po neuspeli gradnji se svet zgradi znova.
- Test: `tests/browser/nalaganje-vmes.test.mjs`.

### Odstotki na nalagalnem zaslonu (31. 12. 2026, K1844)

- `js/nalaganje.js`: pod napisom je napredek v odstotkih (namesto števca »1/4«). Premakne ga samo opravljeno delo: skripte ob zagonu, koraki gradnje sveta, senčilniki, tla, priprava dirke.
- Teža koraka je njegovo trajanje ob zadnjem nalaganju na tej napravi (`tdgp-nalaganje`); pred prvim tabela `TEZE` (`node tools/nalaganje-teze.mjs`).
- Tudi prvi svet ob zagonu se zdaj gradi v korakih (`boot`), sličica na ~100 ms dela.
- Graditelj sveta, ki ni razdeljen (npr. `buildChapman`, `buildMonaco`), je en sam korak: številka med njim stoji, ker brskalnik takrat ne more risati. To odpravi samo graditelj v kosih.
- Testa: `tests/nalaganje-odstotki.test.js`, `tests/browser/nalaganje-odstotki.test.mjs`.
