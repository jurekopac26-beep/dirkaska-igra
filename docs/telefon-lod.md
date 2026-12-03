# Telefon: drevesa in stavbe daleč poenostavljeni (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Obcestje (drevesa, stavbe, skale) daleč od kamere v poenostavljeni obliki (THREE.LOD ali manj oglišč na razdalji). Cilj: manj oglišč v `tests/golden/perf.json`, blizu enak videz. Brez gozda Tianmen (#1323/#1271), brez zamrznjenih prog.

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro. `golden:update` in slike menija na koncu.

## Stanje (3. 12.)

Samo NIZKA (telefon); VISOKA nespremenjena. Rastline in skale v kosih (`IChunks`, enotna oblika brez teksture) dobijo ob gradnji grobo kopijo oblike (`World.farGeo`: oglišča združena na mreži 4×5×4 … 2×3×2, zelena posebej od debla, največ 55 % trikotnikov). `Render.cullByDistance` kosu, katerega vsi deli so dlje kot 80 m od kamere, za ta okvir zamenja geometrijo; `unviewCull` jo vrne. Brez novih mrež in klicev risanja.

Meritev (`perf.test.mjs`, povprečje oglišč na okvir, pred → po): Canaries 682k → 596k, Sacalobra 672k → 618k, Portomoniz 659k → 609k, Koli 632k → 587k, Kotor 693k → 659k, Harju 564k → 560k, Jezero in Batangas enako; skupaj −5,7 %. Klici enaki. Ob kameri enaka slika (razlika na slikah ≤ 0,06 % točk, samo v daljavi).

Odprto: stavbe (niso v `IChunks`) in Batangas, kjer oglišča niso rastline.
