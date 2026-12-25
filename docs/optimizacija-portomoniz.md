# Optimizacija: Porto Moniz, Portugalska – klici risanja in oglišča

**Izid (25. 12. 2026): delitev mrež se ne spremeni, proga je v meji telefona.** `PERF_ONLY=portomoniz node tests/browser/perf.test.mjs`:

| | klici povprečno (največ) | oglišča povprečno (največ), tisoč |
|---|---|---|
| pred spustom | 202 (234) | 701 (884) |
| s spustom (`def.descent`) | 209 (240) | 716 (891) |

Svet je v obeh vrsticah isti; tekmeci in avtopilot v spustu prej zavirajo, zato so avti in kamera v merjenih trenutkih drugje. Meja je ~300 klicev in ~900 tisoč oglišč.

Stari PR #1254 je imel `lineK` (črte in bankine v skupnih mrežah) in `roadChunk` (krajši kosi ceste). `lineK` se ne prenese: `js/world-prelaz.js` ima za isto že `roadK` in `roadChunk`, ti stikali pa tu ne pomagata (merjeno brez spusta):

| `roadK` / `roadChunk` | klici povprečno (največ) | oglišča povprečno (največ), tisoč | test `perf` |
|---|---|---|---|
| **zdaj, brez** | **202 (234)** | **701 (884)** | v meji |
| 1 / 30 | 203 (239) | 704 (884) | v meji |
| 1 / 40 | 204 (237) | 700 (884) | v meji |
| 2 / 60 | 203 (236) | 710 (906) | čez |
| 3 / 60 | 207 (241) | 725 (922) | čez |
| 4 / 30 | 203 (237) | 708 (897) | v meji, brez rezerve |

Za naprej: ozko grlo so oglišča (rezerva ~9 tisoč), ne klici. Združevanje mrež jih samo doda, ker se dolge mreže slabše izločijo iz slike. Prihranek je treba iskati v rastju in hišah.
