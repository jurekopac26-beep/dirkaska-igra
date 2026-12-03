# Telefon: meritev zatikanja na vseh progah (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Orodje (Playwright, Pixel 7, CPU ×4) odpelje 30 s na vsaki progi in zapiše najdaljše sličice ter delež sličic nad 33 ms. Tabela najslabših prog je spodaj, za nadaljnje teme; ne v CI. Brez spremembe igre.

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro.

## Kako merimo

`node tools/telefon-zatikanje.mjs --vzorec=20` (ali `--proge=lusail,canaries`, `--sek=30`, `--cpu=4`); izid v `test-results/telefon-zatikanje.json`.

- Naprava: Playwright `Pixel 7 landscape` (863×360, DPR 2,625, dotik), CPU ×4 prek CDP (`Emulation.setCPUThrottlingRate`).
- Nastavitve kot telefonski proračun v `tests/browser/perf.test.mjs`: kakovost normalna (pixel ratio 1), podrobnost NIZKA, sence vklopljene, kamera `chase`, privzeto število tekmecev (22 avtov).
- Avtopilot po štartu 30 s »igralnega« časa. Zanka sličice je prepis `frame()` iz `js/game.js` (koraki 1/120 s, `Core.LOD.fs/fm/fb`), zato je čas sličice CPU-čas, ki bi ga telefon porabil: simulacija (fizika + AI), `Render.frame`, zvok in HUD.
- GC: sled CDP (`devtools.timeline,v8`), vsak MinorGC/MajorGC pripišemo sličici, v kateri se je začel.
- Vzrok vsake od najdaljših 5 % sličic: **GC** (≥ 40 % sličice), **nalaganje** (nov shader ali tekstura, ali ≥ 5 novih geometrij), sicer **JS** (simulacija brez GC) ali **risanje** (`Render.frame`, priprava prizora v three.js), kar je večje.
- Meje: GPU je programski (swiftshader), zato čas GPU (`gl.readPixels`) ni del časa sličice in je le okviren. Klicev risanja in oglišč ne preverjamo znova (to dela `perf.test.mjs`), pomnilnika po več dirkah tudi ne (#1346).

**Vzorec 20 od 69 nezamrznjenih prog** (`--vzorec=20`, enakomerno po seznamu): ena proga traja ≈ 3 min (programski GPU), cel krog bi trajal ≈ 3,5 h. Cel krog je predlog za nočni zagon.

## Izidi (3. 12. 2026, vzorec 20 prog, 30 s, CPU ×4)

Čas v ms (CPU ×4). JS in risanje sta povprečje na sličico. »Major GC« je najdaljši posamezni MajorGC. Razvrščeno po najdaljši sličici.

| Proga | najdaljša | p95 | > 33 ms | > 50 ms | JS | risanje | minor GC / 30 s | major GC | vzrok najdaljših 5 % |
|---|---|---|---|---|---|---|---|---|---|
| lusail | 288,0 | 53,0 | 25,4 % | 6,2 % | 6,2 | 20,2 | 187 | 212,8 | risanje 48, GC 2, JS 1 |
| canaries | 227,9 | 57,8 | 29,2 % | 8,2 % | 4,7 | 21,8 | 101 | 179,4 | risanje 48, GC 1 |
| montreal | 222,7 | 55,8 | 33,7 % | 7,7 % | 5,9 | 23,1 | 168 | 186,7 | risanje 44, GC 2, JS 1 |
| aguascalientes | 199,0 | 47,7 | 17,9 % | 4,1 % | 5,5 | 17,7 | 166 | 141,2 | risanje 52, JS 3, GC 2 |
| lombok | 184,4 | 56,9 | 36,4 % | 8,5 % | 7,0 | 21,9 | 174 | 132,3 | risanje 46, GC 1 |
| silkeborg | 167,2 | 46,9 | 22,0 % | 3,6 % | 5,3 | 19,6 | 178 | 110,8 | risanje 51, GC 2, JS 1 |
| bathurst | 158,8 | 54,2 | 27,4 % | 6,6 % | 5,5 | 21,1 | 166 | 114,2 | risanje 50, GC 1, JS 1 |
| pikesg | 104,8 | 52,8 | 23,5 % | 6,0 % | 4,7 | 18,0 | 14 | 7,0 | risanje 54, JS 1 |
| portomoniz | 96,4 | 46,7 | 23,6 % | 3,9 % | 3,8 | 21,7 | 22 | 6,6 | risanje 50, nalaganje 1 |
| caracoles | 95,7 | 45,9 | 18,9 % | 3,4 % | 4,3 | 18,9 | 13 | 6,7 | risanje 56 |
| vaoala | 91,1 | 44,6 | 16,1 % | 2,8 % | 3,8 | 17,6 | 21 | 7,6 | risanje 59 |
| izoard | 87,7 | 45,5 | 17,8 % | 2,7 % | 3,9 | 18,4 | 22 | 9,3 | risanje 56 |
| kotor | 77,7 | 40,8 | 13,2 % | 2,2 % | 3,8 | 17,4 | 23 | 9,7 | risanje 60 |
| furka | 76,2 | 38,9 | 9,2 % | 1,4 % | 3,3 | 16,3 | 22 | 8,4 | risanje 65 |
| mapileng | 70,5 | 35,1 | 6,9 % | 0,8 % | 3,4 | 12,2 | 17 | 7,0 | risanje 71, JS 1 |
| medeu | 67,1 | 42,2 | 14,3 % | 1,9 % | 3,6 | 18,5 | 23 | 10,5 | risanje 58 |
| tatev | 65,7 | 38,3 | 8,8 % | 1,3 % | 3,3 | 15,0 | 17 | 8,8 | risanje 68, nalaganje 1 |
| cusco | 65,6 | 29,3 | 2,8 % | 0,3 % | 2,9 | 11,1 | 15 | 72,1 | risanje 76, GC 1, nalaganje 1 |
| eljem | 61,8 | 26,0 | 2,2 % | 0,3 % | 2,5 | 9,6 | 14 | 7,3 | risanje 80, JS 2 |
| luanda | 61,0 | 31,7 | 4,7 % | 0,8 % | 3,0 | 11,9 | 13 | 64,9 | risanje 76, GC 1 |

Na nobeni progi ni obtičal avto in ni bilo napak strani.

**Ponovljivost** (ponovna meritev eljem in lusail): eljem p95 26,0 → 27,7, nad 33 ms 2,2 → 2,3 %; lusail p95 53,0 → 48,1, nad 33 ms 25,4 → 21,7 %, najdaljša 288 → 216 (MajorGC 213 → 150). P95 in delež nad 33 ms se ponovita v ±10 %; najdaljša sličica na GC-progah niha za ±25 % (kdaj in kako dolg je MajorGC), vrstni red prog pa ostane. Hitre proge na koncu kroga (eljem, cusco, luanda) so res hitre, ne nihanje stroja.

## Vzroki

1. **GC (najdaljše sličice).** Sedem prog (lusail, canaries, montreal, aguascalientes, lombok, silkeborg, bathurst) ima 100–190 MinorGC v 30 s, ostale 13–23. Prav te imajo MajorGC 110–213 ms, ki je vsakič najdaljša sličica (vidno zatikanje). Nekaj na teh progah sproti ustvarja veliko kratkoživih objektov; kaj, še ni znano (predlog A).
2. **Risanje (p95 in delež nad 33 ms).** `Render.frame` (priprava prizora v three.js: matrike, izločanje, senčni prehod) stane 10–23 ms povprečno in 30–47 ms v najdaljših sličicah; je vzrok skoraj vseh najdaljših 5 % sličic na vseh progah. JS (fizika + AI, 22 avtov) je le 3–7 ms. Razlika med progami sledi številu klicev risanja (126–265).
3. **Nalaganje** je redko: 0–1 nov shader na progo, brez novih tekstur. Na vsaki progi pa v 30 s nastane 82–519 novih geometrij (`Render.info()`), kar prispeva k smeti za GC (predlog C).

## Predlogi naslednjih tem

- **A. Smeti na GC-progah:** posnetek dodelitev (CDP `HeapProfiler.startSampling`) na lusail in montreal; poiskati, kaj ustvarja objekte vsako sličico. Največji dobiček za najdaljšo sličico (200–290 ms → < 70 ms).
- **B. Cenejši `Render.frame` na NIZKI podrobnosti:** profil CPU (`Profiler`) ene sličice; manj posodobitev matrik (`matrixAutoUpdate`), manj senčnih predmetov, krajša senčna razdalja. Vpliva na p95 na vseh progah.
- **C. Geometrije sproti:** kateri del (sledi koles, delci, besedila) ustvarja nove geometrije vsako sekundo; ponovna uporaba namesto `new`.
- **D. Cel krog 69 prog ponoči** (≈ 3,5 h), za seznam vseh GC-prog.
