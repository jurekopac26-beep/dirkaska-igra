# Telefon: teren daleč z manj oglišči (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Mreža terena daleč od proge z redkejšo mrežo (manj oglišč), blizu proge enaka. Cilj: manj oglišč v `tests/golden/perf.json` ob enakem obrisu gora na obzorju (slike zdaj/potem v predaji). Brez spremembe fizike in višin ob progi.

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro. `golden:update` in slike menija na koncu.

## Meritev in rezultat (3. 12.)

- Teren na 68 nezamrznjenih progah: povprečno 48 od 445 tisoč oglišč (10,9 %). Progam blizu proračuna (sepang, kotor, zandvoort, buriram …) prinese teren le 2–5 %; ploščice ob progi že imajo stopnje (`nrTileOn`).
- Največji kos je **daljni teren** (`LD.far`, celice 200 m, ~24 × 24 km, ~84 tisoč oglišč na eljem, isalo, hiva), ki se riše cel, kamera pa ne vidi dlje od 700 m (`render.js`, `camera.far`; med dirko 270–560 m).
- Sprememba: `World.nrFarCut` izpusti celice daljnega terena, ki so dlje od 760 m + pol diagonale celice od vsake točke proge. Celice bližje ostanejo enake; `groundH`, trki in pečeno senčenje se ne spremenijo.
- Oglišča (povprečje 6 vzorcev, tisoč): eljem 343→259, isalo 344→260, hiva 551→467, portobelo 308→265, mombasa 374→327, luanda 319→281, livorno 368→328, seoul 599→591. Povprečje vseh prog le ~1,4 %.
- Slike prej/potem: prizor enak (razlike samo števci, mini zemljevid, veter v listju).
