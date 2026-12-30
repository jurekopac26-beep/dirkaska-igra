# K1590: zatikanje v dirki, meritve (8 avtov, 1900×900, kakovost »visoka«)

Čas ene sličice v ms (povprečje / 99. percentil). Izmerjeno s **programsko** kartico (SwiftShader, 4 jedra): številke so primerljive med seboj, niso pa časi na uporabnikovi kartici. Ponovitev iste meritve niha za 5–8 %, na zagon je bilo 4–12 mest, zato je 99. percentil skoraj največja vrednost. »Prej« na Tapiniju in v Zürichu je povprečje dveh zagonov (za 99. percentil slabši).

| proga | različica | prej | potem |
|---|---|---|---|
| Tapini | vse | 608 / 641 | 573 / 614 |
| Tapini | brez prahu | 624 / 660 | 560 / 602 |
| Tapini | brez 3D-gramoza | 595 / 643 | 553 / 584 |
| Tapini | brez obojega | 580 / 618 | 546 / 605 |
| Zürich | vse | 563 / 611 | 516 / 573 |
| Zürich | brez prahu | 557 / 608 | 514 / 574 |
| Zürich | brez plasti gramoza | 566 / 605 | 512 / 578 |
| Zürich | brez obojega | 554 / 608 | 512 / 578 |
| Ouninpohja (samo meritev) | vse | 487 / 499 | ni spremembe |
| Ouninpohja | brez prahu | 489 / 490 | ni spremembe |
| Ouninpohja | plasti 3D-gramoza nima | – | – |

Zürich in Ouninpohja plasti 3D-gramoza nimata: tamkajšnje razlike so šum.

Izmenično v istem zagonu, samo sence: Tapini 683 → 637 ms (−7 %), Zürich 512 → 479 ms (−6,5 %). Povprečna razlika slike je pod 0,11 od 255.

Prah na Tapiniju: povprečno prebarvane površine 0,66 → 0,35 zaslona, živih oblačkov 521 → 344.

## Kaj stane

| del sličice | Tapini | Zürich | Ouninpohja |
|---|---|---|---|
| prah | ~3 % | ~2 % | do ~3 % |
| 3D-gramoz | ~3 % | – | – |
| filter sence (17 branj na piko) | ~9 % | ~12 % | ~20 % |
| 4-kratno glajenje robov | ~17 % | ~13 % | ~14 % |

## Predlogi za js/render.js (ni spremenjeno)

1. Isti cenejši filter sence za vse materiale in vse proge (`World.cesta.sence6`); največ bi pridobila Ouninpohja (zgornja meja ~20 %, dosegljivo manj).
2. 4-kratno glajenje robov na 2-kratno, kadar sličice padejo pod cilj.
3. Oblački prahu tik pred kamero naj zbledijo: vrstica za to je v veji, ki se za prah nikoli ne izvede.
