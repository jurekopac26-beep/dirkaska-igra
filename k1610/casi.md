# K1610: neodvisna meritev popravka K1590
Prej = main 26c0c554, potem = 1fc78581 (f6871d75 + navaden merge main). VISOKA, suho, dan, 1900x900, programska kartica (SwiftShader, 4 jedra), izmenično, 6 mest x 5 ponovitev. Časi so primerljivi samo med seboj.

| proga | avtov | povprečje ms | mediana ms | p99 ms | sprememba (95 % interval) |
|---|---|---|---|---|---|
| Tapini | 12 (največ na tej progi) | 627,7 -> 590,6 | 643,3 -> 602,9 | 687,1 -> 677,8 | -6,9 % (-7,5 do -6,1) |
| Zürich | 22 | 658,2 -> 614,3 | 659,7 -> 611,9 | 871,9 -> 700,4 | -6,0 % (-7,0 do -4,9) |

p99 je pri 30 vzorcih skoraj največja vrednost.

Slike (levo prej, desno potem; kjer je tretji stolpec, je razlika x4): p1 Tapini dan s prahom, p2 Tapini dan brez prahu, p3 Zürich dan, p4 Tapini noč s prahom, p5 Zürich noč, p6 prah na Tapiniju od blizu (dan, noč).
