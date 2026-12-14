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

**Cel krog** (3. 12. 2026, `--del=1/3`, `2/3`, `3/3` zaporedno, ≈ 70 min vsak del): izmerjenih **69 od 69** prog; chamarel, tatev in envalira dodani posebej (`--proge=chamarel,tatev,envalira`, 3. 12. 2026, ≈ 12 min). Prej še vzorec 20 prog (`--vzorec=20`) in ponovitev eljem, lusail.

## Izidi: vse proge, razvrščeno po p95

Čas v ms (CPU ×4); JS in risanje sta povprečje na sličico. **⚠** = najdaljši MajorGC nad 100 ms (22 od 69 prog; nova tri brez ⚠: najdaljši MajorGC 11–20 ms). Na nobeni progi ni obtičal avto in ni bilo napak strani.

| # | Proga | p95 | najdaljša | > 33 ms | > 50 ms | JS | risanje | klici | minor GC / 30 s | major GC | vzrok najdaljših 5 % |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | hakone | 72,5 | 102,9 | 80,4 % | 25,7 % | 8,8 | 30,6 | 171 | 28 | 10,6 | risanje 34 |
| 2 | nring **⚠** | 63,0 | 189,0 | 71,1 % | 17,2 % | 8,4 | 27,9 | 169 | 19 | 101,2 | risanje 37, GC 1 |
| 3 | portomoniz | 62,1 | 138,7 | 50,0 % | 13,4 % | 5,2 | 26,2 | 264 | 18 | 8,0 | risanje 40, nalaganje 2 |
| 4 | buriram **⚠** | 59,6 | 194,8 | 40,0 % | 10,1 % | 7,3 | 22,8 | 211 | 165 | 143,3 | risanje 44, GC 2 |
| 5 | batangas **⚠** | 57,9 | 110,3 | 34,4 % | 8,3 % | 6,5 | 22,3 | 259 | 170 | 108,1 | risanje 47 |
| 6 | rbring **⚠** | 57,3 | 200,0 | 34,2 % | 7,5 % | 6,2 | 22,5 | 224 | 165 | 137,5 | risanje 46, GC 2 |
| 7 | quezaltepeque **⚠** | 54,8 | 189,6 | 32,9 % | 8,2 % | 6,2 | 21,7 | 251 | 179 | 121,7 | risanje 45, GC 2, JS 1 |
| 8 | canaries | 54,3 | 97,3 | 32,7 % | 7,1 % | 4,4 | 22,1 | 183 | 19 | 12,5 | risanje 48 |
| 9 | savusavu | 53,9 | 90,1 | 25,9 % | 6,8 % | 4,5 | 20,9 | 175 | 20 | 7,6 | risanje 52 |
| 10 | sakhir **⚠** | 53,5 | 215,2 | 34,3 % | 6,6 % | 6,1 | 22,1 | 232 | 170 | 133,6 | risanje 47, GC 1 |
| 11 | kanaba **⚠** | 51,7 | 155,2 | 31,1 % | 6,2 % | 4,4 | 22,2 | 206 | 115 | 126,8 | risanje 46, GC 1, nalaganje 1 |
| 12 | bathurst **⚠** | 51,5 | 254,6 | 27,4 % | 5,8 % | 5,7 | 21,3 | 204 | 167 | 176,8 | risanje 49, GC 2 |
| 13 | riohondo **⚠** | 51,5 | 199,7 | 28,3 % | 6,0 % | 6,0 | 20,8 | 229 | 177 | 138,8 | risanje 49, GC 1, JS 1 |
| 14 | tatev | 51,4 | 194,0 | 37,0 % | 6,0 % | 6,6 | 20,9 | 154 | 16 | 10,7 | risanje 46, JS 2 |
| 15 | sepang **⚠** | 50,9 | 213,5 | 29,4 % | 5,7 % | 6,6 | 20,3 | 222 | 179 | 157,3 | risanje 47, JS 2, GC 1 |
| 16 | tuzla **⚠** | 50,4 | 179,9 | 29,0 % | 5,3 % | 6,2 | 20,9 | 251 | 175 | 124,1 | risanje 49, GC 1 |
| 17 | lombok | 50,1 | 115,3 | 25,0 % | 5,0 % | 5,6 | 20,5 | 235 | 20 | 68,3 | risanje 50, GC 1 |
| 18 | llogara | 49,8 | 108,7 | 33,9 % | 4,8 % | 4,2 | 23,6 | 182 | 30 | 7,9 | risanje 47 |
| 19 | trebevic | 49,5 | 104,9 | 35,9 % | 4,7 % | 5,1 | 21,0 | 153 | 21 | 32,0 | risanje 48, JS 1 |
| 20 | caracoles **⚠** | 49,3 | 103,1 | 21,5 % | 4,1 % | 4,7 | 18,7 | 148 | 78 | 151,0 | risanje 55 |
| 21 | chamarel | 49,1 | 92,8 | 37,3 % | 4,6 % | 5,5 | 21,2 | 152 | 19 | 19,9 | risanje 48 |
| 22 | zandvoort | 49,0 | 73,9 | 23,8 % | 4,2 % | 5,2 | 20,6 | 246 | 22 | 0,0 | risanje 52, JS 1 |
| 23 | vaoala **⚠** | 48,8 | 164,9 | 23,8 % | 4,3 % | 4,5 | 19,3 | 149 | 95 | 129,5 | risanje 52, GC 1 |
| 24 | katu **⚠** | 48,7 | 94,5 | 22,8 % | 4,4 % | 1,6 | 23,7 | 185 | 139 | 202,3 | risanje 53 |
| 25 | lusail **⚠** | 48,1 | 163,3 | 24,4 % | 4,6 % | 5,8 | 20,0 | 233 | 181 | 107,0 | risanje 51, GC 2 |
| 26 | ella | 47,1 | 88,4 | 22,5 % | 2,9 % | 3,5 | 21,3 | 186 | 33 | 8,8 | risanje 52 |
| 27 | spa | 46,7 | 87,0 | 26,0 % | 3,6 % | 5,3 | 21,5 | 241 | 20 | 0,0 | risanje 51 |
| 28 | livorno | 46,0 | 77,7 | 25,0 % | 3,0 % | 6,7 | 19,2 | 165 | 25 | 9,4 | risanje 51, JS 1 |
| 29 | bikernieki | 45,2 | 83,8 | 16,5 % | 2,9 % | 4,4 | 18,9 | 236 | 19 | 0,0 | risanje 55, JS 1, GC 1 |
| 30 | montreal | 44,9 | 105,5 | 19,1 % | 2,3 % | 4,6 | 20,3 | 257 | 19 | 6,0 | risanje 55 |
| 31 | koror | 44,9 | 125,8 | 19,0 % | 3,0 % | 4,2 | 19,3 | 143 | 22 | 8,7 | risanje 54, JS 2 |
| 32 | sacalobra | 44,6 | 76,4 | 19,5 % | 2,8 % | 3,6 | 20,3 | 238 | 31 | 9,1 | risanje 54 |
| 33 | medeu **⚠** | 44,3 | 81,6 | 18,1 % | 2,5 % | 3,6 | 19,9 | 177 | 72 | 158,2 | risanje 54, GC 1 |
| 34 | aguascalientes | 43,3 | 87,5 | 13,6 % | 3,5 % | 4,8 | 16,5 | 203 | 18 | 7,5 | risanje 58, nalaganje 2, JS 1 |
| 35 | chapman | 42,9 | 106,0 | 13,8 % | 2,6 % | 3,9 | 17,1 | 176 | 14 | 7,1 | risanje 59, JS 1 |
| 36 | ngorongoro **⚠** | 42,7 | 86,8 | 15,7 % | 1,8 % | 3,6 | 18,8 | 179 | 134 | 224,8 | risanje 57 |
| 37 | killar | 41,3 | 73,1 | 15,2 % | 1,6 % | 3,8 | 18,5 | 166 | 26 | 11,3 | risanje 58 |
| 38 | santoantao | 41,0 | 66,9 | 14,8 % | 1,1 % | 3,3 | 17,9 | 169 | 33 | 9,4 | risanje 59 |
| 39 | envalira | 40,7 | 64,2 | 15,9 % | 1,0 % | 6,0 | 14,9 | 147 | 15 | 11,8 | risanje 57, JS 4 |
| 40 | pembrey | 39,9 | 83,4 | 12,7 % | 1,2 % | 4,6 | 17,2 | 258 | 20 | 0,0 | risanje 60, nalaganje 1 |
| 41 | silkeborg | 38,9 | 62,6 | 10,6 % | 1,2 % | 4,3 | 17,3 | 235 | 183 | 92,3 | risanje 60, GC 1 |
| 42 | kotor | 38,9 | 129,8 | 11,4 % | 1,3 % | 3,4 | 16,5 | 213 | 25 | 8,7 | risanje 63 |
| 43 | ujarras | 38,7 | 96,0 | 8,0 % | 1,8 % | 3,8 | 13,1 | 165 | 16 | 8,5 | risanje 67, JS 2 |
| 44 | gudauri | 38,4 | 72,9 | 11,4 % | 0,7 % | 3,2 | 17,5 | 177 | 22 | 8,5 | risanje 61 |
| 45 | kagerod **⚠** | 38,0 | 119,6 | 10,3 % | 1,5 % | 4,3 | 17,1 | 232 | 181 | 108,0 | risanje 60, GC 1 |
| 46 | rastro | 36,7 | 87,7 | 7,4 % | 0,8 % | 3,0 | 15,6 | 202 | 15 | 61,6 | risanje 66, JS 1 |
| 47 | kildare | 36,0 | 58,9 | 8,4 % | 0,7 % | 3,4 | 15,3 | 235 | 18 | 5,9 | risanje 68 |
| 48 | isuna | 36,0 | 71,0 | 7,0 % | 1,1 % | 3,5 | 14,0 | 144 | 14 | 10,5 | risanje 68, nalaganje 1 |
| 49 | izoard | 35,8 | 69,3 | 7,2 % | 0,5 % | 3,1 | 16,2 | 185 | 23 | 4,5 | risanje 63, nalaganje 1 |
| 50 | krasnahorka | 35,6 | 79,4 | 6,5 % | 1,0 % | 3,5 | 11,8 | 130 | 15 | 11,3 | risanje 72, JS 2 |
| 51 | harju **⚠** | 35,4 | 96,9 | 6,3 % | 1,0 % | 1,3 | 16,7 | 225 | 170 | 132,4 | risanje 69 |
| 52 | tianmen | 35,0 | 77,7 | 6,0 % | 0,8 % | 2,8 | 15,3 | 192 | 22 | 7,3 | risanje 69 |
| 53 | seoul **⚠** | 35,0 | 149,6 | 6,5 % | 0,7 % | 3,4 | 12,9 | 141 | 12 | 107,5 | risanje 69, GC 1 |
| 54 | furka | 34,0 | 62,5 | 5,9 % | 0,3 % | 2,9 | 15,3 | 159 | 23 | 9,0 | risanje 69 |
| 55 | mombasa | 33,7 | 66,8 | 5,7 % | 0,7 % | 3,2 | 11,5 | 140 | 17 | 9,6 | risanje 73, JS 2 |
| 56 | sosnova **⚠** | 33,4 | 67,1 | 5,3 % | 0,4 % | 3,5 | 14,4 | 214 | 166 | 121,4 | risanje 70, GC 1 |
| 57 | balea | 33,3 | 58,9 | 5,3 % | 0,2 % | 2,8 | 14,9 | 178 | 25 | 13,9 | risanje 71 |
| 58 | mapileng | 33,2 | 61,8 | 5,2 % | 0,5 % | 3,2 | 12,0 | 141 | 17 | 5,7 | risanje 73 |
| 59 | pikesg | 33,0 | 75,0 | 4,9 % | 1,0 % | 2,8 | 13,6 | 138 | 15 | 12,8 | risanje 73 |
| 60 | hiva | 32,4 | 58,1 | 4,6 % | 0,3 % | 3,2 | 12,4 | 201 | 16 | 11,2 | risanje 75 |
| 61 | koli | 32,2 | 77,2 | 4,8 % | 0,7 % | 3,4 | 12,5 | 146 | 15 | 51,4 | risanje 71, JS 3, GC 1 |
| 62 | ghoufi | 31,3 | 86,2 | 3,6 % | 0,6 % | 3,1 | 11,0 | 144 | 15 | 11,7 | risanje 73, JS 3 |
| 63 | pikes | 30,6 | 58,8 | 3,4 % | 0,5 % | 2,7 | 12,7 | 121 | 15 | 8,5 | risanje 76 |
| 64 | eljem | 28,9 | 61,7 | 2,4 % | 0,2 % | 2,9 | 10,2 | 127 | 15 | 75,3 | risanje 79, JS 1 |
| 65 | portobelo | 28,5 | 64,6 | 2,9 % | 0,3 % | 2,6 | 10,6 | 128 | 14 | 8,7 | risanje 81 |
| 66 | luanda | 27,7 | 45,2 | 2,2 % | 0,0 % | 2,6 | 11,0 | 139 | 13 | 11,4 | risanje 81 |
| 67 | cusco | 27,3 | 59,9 | 1,8 % | 0,2 % | 2,8 | 10,4 | 152 | 15 | 70,7 | risanje 76, JS 4, GC 1 |
| 68 | isalo | 25,3 | 116,7 | 1,3 % | 0,3 % | 2,6 | 10,2 | 120 | 113 | 97,2 | risanje 83, GC 1 |
| 69 | tapini **⚠** | 20,2 | 215,8 | 0,5 % | 0,1 % | 1,2 | 7,7 | 77 | 158 | 118,9 | risanje 84, JS 2, GC 2 |

## Ponovljivost (pomembno)

- **p95 in delež nad 33 ms** se med vzorcem in celim krogom razlikujeta do ±35 % (pikesg p95 52,8 → 33,0, portomoniz 46,7 → 62,1, montreal 55,8 → 44,9); stroj v oblaku niha. Razlike pod ≈ 10 ms p95 niso pomenljive; za primerjavo pred in po popravku meri isto progo vsaj dvakrat zapored.
- **Veliko GC ni lastnost proge.** Stanje »≈ 170 MinorGC / 30 s in MajorGC 100–250 ms« se ponovi na bathurst, silkeborg, lusail (3×), a se na drugih menja: montreal, lombok, aguascalientes, canaries ga v celem krogu nimajo več, caracoles, medeu, vaoala pa ga dobijo. Seme je isto, časi sličic pa ne, zato avtopilot in tekmeci vozijo malo drugače. Smeti torej ustvari **dogodek med vožnjo** (npr. trk, zdrs, izlet, delci), ne proga sama.

## Vzroki

1. **GC (najdaljše sličice).** V ≈ 1/3 voženj igra preide v stanje z ≈ 170 MinorGC / 30 s (sicer 13–30) in MajorGC 100–250 ms, ki je skoraj vedno najdaljša sličica (vidno zatikanje). Glej Ponovljivost: sproži ga dogodek, ne proga.
2. **Risanje (p95 in delež nad 33 ms).** `Render.frame` (priprava prizora v three.js) stane 10–31 ms povprečno in je vzrok skoraj vseh najdaljših 5 % sličic na vseh progah; JS (fizika + AI, 22 avtov) 1,5–9 ms. Najslabše po p95: hakone, nring, portomoniz (risanje 26–31 ms).
3. **Nalaganje** je redko (0–2 nova shaderja na progo); na vsaki progi pa v 30 s nastane ≈ 80–520 novih geometrij.

## Izidi sorodnih osnutkov (zaprti 4. 12.)

Vsi štirje so ustavljeni brez spremembe igre; tu ostanejo samo ugotovitve (zapiski in orodje so v zaprtih PR).
- **#1425 smeti (A + C):** stanje »veliko GC« sproži V8 *memory reducer* (`Mark-Compact (reduce)` ≈ 8 s po gradnji sveta, premor 92–142 ms), ne koda vožnje. MinorGC v tem stanju 0,37–0,48 ms na sličico (~1,6 %), pod mejo 10 %. Nadaljevanje: manj začasnih objektov pri gradnji sveta (#1422).
- **#1447 `Render.frame` (B):** `renderer.render` je ~80 % časa, večinoma klici risanja. Preskok `updateMatrix` prihrani 3–5 %, a spremeni sliko, zato zavržen. Odprto: manj klicev risanja (združevanje statike) — najprej odločitev.
- **#1426 prvi pojav:** ob prvih lučeh, iskrah, delih, dežju ali snegu 0 novih programov in tekstur; `Render.precompile` vse pripravi. Izjema: prehod v noč v vzdržljivostni dirki (`setTodK`).
- **#1421 teksture:** prenos tekstur 0,7–2 % nalaganja, prihranek pod 1,5 %; 1024 px so večinoma napisni atlasi (manjša ločljivost poslabša berljivost).
