# Maketa OPEN ROADS (po vzoru uporabnika)

Klikljiva maketa menija kariere OPEN ROADS, po sliki `vzor-uporabnik.png`. To ni koda igre.
Zasebna stran: https://claude.ai/artifact/Hk9TuTeM3jRyTUrcrriGKH

- `index.html`: 5 pokalov (39 prog, 48 dirk). Klik na kartico odpre izbiro težavnosti in seznam dirk (km, krogi ali 1 vožnja, vreme, ~min). `#p1`–`#p5` v naslovu odpre pokal neposredno.
- `g/*.webp`: ozadja z avti za vsako regijo, narisana s Three.js in Canvas (`orodja/render.cjs`, `orodja/paint.js`, `orodja/cars.js`). Avti so brez znamk in brez temnih barv.
- `f/`: zastave iz `assets/flags`. `t/`: sličice prog iz `assets/tracks`.
- Krogi: povprečje 70 km/h, cilj 7–10 min. Proga, ki traja 7 min ali več, se odpelje enkrat.
- `posnetki/`: posnetki zaslona telefona (390 × 845).

Ponovni izris ozadij: `node orodja/render.cjs g [regije] `.
