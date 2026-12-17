# Maketa OPEN ROADS (po vzoru uporabnika)

Klikljiva maketa menija kariere OPEN ROADS, po sliki `vzor-uporabnik.png`. To ni koda igre.
Zasebna stran: https://claude.ai/artifact/Hk9TuTeM3jRyTUrcrriGKH

- `index.html`: 5 pokalov (39 prog, 48 dirk). Klik na kartico odpre izbiro težavnosti in seznam dirk (km, krogi ali 1 vožnja, vreme, ~min). `#p1`–`#p5` v naslovu odpre pokal neposredno.
- `g/*.webp`: ozadja z avti za vsako regijo, narisana s Three.js in Canvas (`orodja/render.cjs`, `orodja/paint.js`, `orodja/cars.js`). Avti so brez znamk in brez temnih barv.
- `f/`: zastave iz `assets/flags`. `t/`: sličice prog iz `assets/tracks`.
- Krogi: povprečje 70 km/h, cilj 7–10 min. Proga, ki traja 7 min ali več, se odpelje enkrat.
- `posnetki/`: posnetki zaslona telefona (390 × 845).

Ponovni izris ozadij: `node orodja/render.cjs g [regije] `.

## Faza 2 (17. 12.): meni enak kot CIRCUIT
- `index.html`: CSS in zgradba iz CIRCUIT v19o, vsebina OPEN ROADS (5 pokalov, 39 prog), vreme namesto boksov.
- Glava: element OPEN ROADS iz zemljevida kariere (`openroads-3d.webp`); gumb < (glava in pokal) odpre zemljevid (`g/atlas.webp`).
- Višinomer: min–max m in vzpon iz `js/tracks/<id>.js` (Nürburg, Livorno: ni podatka o nadmorski višini).
- Krogi: pokal 3–7 min pri 70 km/h, krog nad 7 min = 1 krog (tudi Koli, Trebević); World Cup kot prej.
- Slike prog: `g/w4`, `k3`, `g/cup4` (render iz igre, `orodja/kartice-or.mjs`, `orodja/sestavi-or.py`); posnetki `posnetki/or2-*.png`.
