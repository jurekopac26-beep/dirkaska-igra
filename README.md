# Dolgo potiskanje v trkih, zdaj in potem

Izbor s kartice `trki-potiskanje-2312`: »Naj se zavrti manj. Potiskanje omilimo in znova izmerimo.« Koda: veja `trki/potiskanje-manj-2412`. Samo trki »Realistična«. En sam udarec, drugi načini trkov in vožnja brez dotika so enaki do zadnje števke.

![Zdaj in potem, 60 km/h](potiskanje-60-zdaj-potem.jpg)

Slika: isti trk, isti trenutki, kamera za avtom, Spa. Tekmec zapelje v zadnji bok (6,4 m/s) in rine naprej s plinom. Zasuk po 0,7 s 88 → 66°, po 1,2 s 118 → 83°. Po 2 s avto »potem« stoji ob ograji, »zdaj« pa pelje 25 km/h: na sliki oba ves čas držita plin z ravnim volanom, manj zavrten avto pa ohrani več hitrosti in zapelje v ograjo.

## Meritve

Največji zasuk potiskanega avta v 3 s, ravna podlaga, povprečje štirih ponovitev. V oklepaju: isti dotik brez potiskanja (sam udarec, nespremenjen).

| Dotik | bočno | klasična fizika vožnje | najhitreje vrtenje | nova fizika vožnje | najhitreje vrtenje |
|---|---|---|---|---|---|
| zadnji bok, 60 km/h | 1 m/s | 5 → 2° (1°) | 4 → 4 °/s | 8 → 6° (2°) | 35 → 14 °/s |
| zadnji bok, 60 km/h | 6 m/s | 65 → 36° (19°) | 139 → 92 °/s | 90 → 46° (30°) | 101 → 96 °/s |
| zadnji bok, 60 km/h | 8 m/s | 76 → 44° (33°) | 179 → 132 °/s | 98 → 76° (40°) | 135 → 135 °/s |
| zadnji bok, 100 km/h | 6 m/s | 14 → 10° (6°) | 67 → 67 °/s | 8 → 7° (10°) | 88 → 88 °/s |
| zadnji bok, 100 km/h | 8 m/s | 58 → 48° (29°) | 166 → 132 °/s | 38 → 25° (26°) | 120 → 120 °/s |
| zadnji bok, 160 km/h | 8 m/s | 21 → 13° (9°) | 50 → 50 °/s | 12 → 10° (10°) | 112 → 112 °/s |
| sredina boka, 60 km/h | 8 m/s | 16 → 8° (4°) | 70 → 32 °/s | 15 → 15° (16°) | 33 → 33 °/s |
| sredina boka, 100 km/h | 8 m/s | 4 → 2° (2°) | 21 → 21 °/s | 10 → 10° (10°) | 91 → 87 °/s |
| sprednji bok, 60 km/h | 8 m/s | 7 → 5° (4°) | 23 → 23 °/s | 25 → 27° (18°) | 92 → 92 °/s |
| sprednji bok, 100 km/h | 8 m/s | 8 → 7° (6°) | 33 → 33 °/s | 16 → 16° (18°) | 84 → 84 °/s |
| zadnji vogal od zadaj, 100 km/h | – | 2 → 2° (2°) | 12 → 12 °/s | 2 → 2° (1°) | 21 → 21 °/s |
| počez v stoječ avto, 100 km/h | – | 27 → 26° (28°) | 172 → 172 °/s | 12 → 9° (5°) | 172 → 172 °/s |
| počez v stoječ avto, 160 km/h | – | 103 → 103° (101°) | 263 → 263 °/s | 18 → 13° (8°) | 263 → 263 °/s |

| Premik vstran po 2 s (+ stran od potiskajočega) | klasična | nova |
|---|---|---|
| zadnji bok, 60 km/h, 1 m/s | 2,0 → 2,2 m | 2,0 → 2,9 m |
| zadnji bok, 60 km/h, 6 m/s | −17,2 → −12,2 m | −12,3 → −7,2 m |
| zadnji bok, 60 km/h, 8 m/s | −19,9 → −15,5 m | −9,8 → −10,8 m |
| zadnji bok, 100 km/h, 1 m/s | 2,5 → 2,7 m | 0,6 → 2,2 m |
| zadnji bok, 100 km/h, 6 m/s | 1,9 → 1,7 m | 0,3 → 1,8 m |
| zadnji bok, 100 km/h, 8 m/s | −26,9 → −25,4 m | −9,6 → −3,0 m |

Kjer je vrednost manjša od samega udarca, potiskanje avto celo zadrži.

Kaj ostane:
- 60 km/h, 8 m/s, nova fizika vožnje: še vedno 76° (sam udarec 40°), premik vstran je 1 m večji.
- Sprednji bok pri 60 km/h, nova fizika: 25 → 27°, malenkost več.
- Počez v stoječ avto odloči prvi udarec, zato je pri klasični skoraj enako kot prej.

Močnejša omilitev (0,25 zasuka namesto 0,4) da pri klasični 30/39/42° namesto 36/44/48°, a potem kratek sunek v zadek (PIT, 60 km/h, 8 m/s, brez plina) avto zavrti samo 50°; obstoječi test zahteva nad 60° (zdaj 97°, potem 62°).

Ponovi: `node tools/trki/potiskanje.js`.
