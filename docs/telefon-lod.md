# Telefon: drevesa in stavbe daleč poenostavljeni (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Obcestje (drevesa, stavbe, skale) daleč od kamere v poenostavljeni obliki (THREE.LOD ali manj oglišč na razdalji). Cilj: manj oglišč v `tests/golden/perf.json`, blizu enak videz. Brez gozda Tianmen (#1323/#1271), brez zamrznjenih prog.

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro. `golden:update` in slike menija na koncu.

## Stanje (3. 12.)

Samo NIZKA (telefon); VISOKA nespremenjena. Rastline in skale v kosih (`IChunks`, enotna oblika brez teksture) dobijo ob gradnji grobo kopijo oblike (`World.farGeo`: oglišča združena na mreži 4×5×4 … 2×3×2, zelena posebej od debla, največ 55 % trikotnikov). `Render.cullByDistance` kosu, katerega vsi deli so dlje kot 80 m od kamere, za ta okvir zamenja geometrijo; `unviewCull` jo vrne. Brez novih mrež in klicev risanja.

Meritev (`perf.test.mjs`, povprečje oglišč na okvir, osnova = ista veja brez spremembe, ker je bil `perf.json` na `main` zastarel): vseh 83 vnosov skupaj 38,0 M → 36,9 M (**−2,9 %**); proge z gozdom več: Tapini −17 %, Canaries −13 %, Hafit −11 %, Kudowa −11 %, Sacalobra −8 %, Portomoniz −8 %, Koli −7 %; mestne in dirkališča 0. Klici in največje vrednosti enake. Tianmen izločen (#1323/#1271). Ob kameri enaka slika (razlika ≤ 0,06 % točk, samo v daljavi).

Skupna pridobitev pod 5 %: tema ustavljena (navodilo). Odprto: stavbe (niso v `IChunks`) in Batangas, kjer oglišča niso rastline.
