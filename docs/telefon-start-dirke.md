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
