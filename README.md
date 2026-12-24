# Dolgo potiskanje v trkih, zdaj in potem

Izbor s kartice `trki-potiskanje-2312`: »Naj se zavrti manj. Potiskanje omilimo in znova izmerimo.« Koda: veja `trki/potiskanje-manj-2412`. Samo trki »Realistična«. En sam udarec, drugi načini trkov in vožnja brez dotika so enaki do zadnje števke.

![Zdaj in potem, 60 km/h](potiskanje-60-zdaj-potem.jpg)

Slika: isti trk, isti trenutki, kamera za avtom, Spa. Tekmec zapelje v zadnji bok (6,4 m/s) in rine naprej s plinom.

## Meritve

Največji zasuk potiskanega avta v 3 s, ravna podlaga, povprečje štirih ponovitev. V oklepaju: isti dotik brez potiskanja (sam udarec, nespremenjen).

| Dotik | bočno | klasična fizika vožnje | najhitreje vrtenje | nova fizika vožnje | najhitreje vrtenje |
|---|---|---|---|---|---|
| zadnji bok, 60 km/h | 1 m/s | 5 → 2° (1°) | 4 → 5 °/s | 8 → 7° (2°) | 35 → 14 °/s |
| zadnji bok, 60 km/h | 6 m/s | 65 → 30° (19°) | 139 → 92 °/s | 90 → 46° (30°) | 101 → 96 °/s |
| zadnji bok, 60 km/h | 8 m/s | 76 → 39° (33°) | 179 → 132 °/s | 98 → 74° (40°) | 135 → 135 °/s |
| zadnji bok, 100 km/h | 6 m/s | 14 → 9° (6°) | 67 → 67 °/s | 8 → 7° (10°) | 88 → 88 °/s |
| zadnji bok, 100 km/h | 8 m/s | 58 → 42° (29°) | 166 → 131 °/s | 38 → 24° (26°) | 120 → 120 °/s |
| zadnji bok, 160 km/h | 8 m/s | 21 → 11° (9°) | 50 → 50 °/s | 12 → 10° (10°) | 112 → 112 °/s |
| sredina boka, 60 km/h | 8 m/s | 16 → 5° (4°) | 70 → 31 °/s | 15 → 15° (16°) | 33 → 33 °/s |
| sredina boka, 100 km/h | 8 m/s | 4 → 2° (2°) | 21 → 21 °/s | 10 → 10° (10°) | 91 → 86 °/s |
| sprednji bok, 60 km/h | 8 m/s | 7 → 4° (4°) | 23 → 23 °/s | 25 → 27° (18°) | 92 → 92 °/s |
| sprednji bok, 100 km/h | 8 m/s | 8 → 6° (6°) | 33 → 33 °/s | 16 → 15° (18°) | 84 → 84 °/s |
| zadnji vogal od zadaj, 100 km/h | – | 2 → 2° (2°) | 12 → 12 °/s | 2 → 2° (1°) | 21 → 21 °/s |
| počez v stoječ avto, 100 km/h | – | 27 → 26° (28°) | 172 → 172 °/s | 12 → 8° (5°) | 172 → 172 °/s |
| počez v stoječ avto, 160 km/h | – | 103 → 103° (101°) | 263 → 263 °/s | 18 → 11° (8°) | 263 → 263 °/s |

| Premik vstran po 2 s (+ stran od potiskajočega) | klasična | nova |
|---|---|---|
| zadnji bok, 60 km/h, 1 m/s | 2,0 → 2,2 m | 2,0 → 3,0 m |
| zadnji bok, 60 km/h, 6 m/s | −17,2 → −10,1 m | −12,3 → −6,8 m |
| zadnji bok, 60 km/h, 8 m/s | −19,9 → −14,2 m | −9,8 → −9,9 m |
| zadnji bok, 100 km/h, 1 m/s | 2,5 → 2,7 m | 0,6 → 2,4 m |
| zadnji bok, 100 km/h, 6 m/s | 1,9 → 1,6 m | 0,3 → 2,2 m |
| zadnji bok, 100 km/h, 8 m/s | −26,9 → −23,4 m | −9,6 → −2,2 m |

Kjer je vrednost manjša od samega udarca, potiskanje avto celo zadrži. Po omilitvi še ostane: pri 60 km/h in 8 m/s se avto v novi fiziki zavrti za 74° (sam udarec 40°); kjer odloči prvi udarec (počez v stoječ avto), je pri klasični skoraj enako kot prej. Ponovi: `node tools/trki/potiskanje.js`.
