# DLSS 5: preverjanje izvedljivosti (22. 12. 2026, jure.kopac26)

Samo preverjanje, brez kode v igri. Odločitev uporabnika še čaka (stran Odločitve).

**Pravi DLSS v brskalniku ni na voljo**: po javnih virih samo za domorodne DirectX/Vulkan igre, za WebGL/WebGPU uradno ne. Nadomestki z lastnim shaderjem so izvedljivi.

Sliki (izrezi, Jezero, 300 m, 1280×720, Visoka; stolpci: zdaj ×1 | zdaj ×0,8 | A ×0,8 | A ×0,67 | B ×0,8):

- pri miru: ![pri miru](primerjava-still.webp)
- v gibanju: ![v gibanju](primerjava-move.webp)

| Možnost | Ure | ×0,8 | ×0,67 | Tveganje |
|---|---|---|---|---|
| zdaj (dinamična ločljivost, MSAA, CAS) | – | 185 ms, ostrina 81 % | 157 ms, 74 % | – |
| A: povečanje FSR 1 (EASU) z ostrenjem (RCAS) | 10–14 | 255 ms, 98 % | 220 ms, 87 % | srednje nizko |
| A, enoprehodna (EASU + obstoječi CAS) | 10–14 | 233 ms, 90 % | 188 ms, 83 % | srednje nizko |
| B: časovno glajenje (TAA) | 30–40+ | 199 ms, 73 % (v gibanju 56 %) | 186 ms, 67 % | visoko |
| C: samo nastavitev regulatorja (tla ×0,8 v gneči) | 2–4 | kot zdaj | kot zdaj | nizko |

Časi so iz programskega izrisa brez GPU, zato **samo relativni**; ostrina je v odstotkih slike pri ×1 (240 ms). Pri A je slika pri isti ločljivosti dokazano ostrejša, pridobitev sličic **ni dokazana**; potrebna je meritev na pravem telefonu. Vse možnosti: 104–106 klicev risanja, oglišča enaka, fizika in kamera nespremenjeni. Neizmerjeno: gneča z A/B, dež, noč.

Priporočilo: A (enoprehodna, samo Visoka, tla ×0,8 v gneči ostanejo) po meritvi na telefonu; sicer C; B ne.
