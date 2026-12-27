# Vožnja po pesku v fiziki Nova: slike in meritve (27. 12. 2026)

Koda: veja `fizika/nova-pesek-2712`, opis v `docs/nova-fizika-meritve.md`, razdelek 13. Klasična fizika je nespremenjena; kolesnice in curki peska so samo videz in se vidijo v obeh.

**Izbira: kako močno naj pesek zavira in kako globoko se avto vkoplje.** Na veji je zdaj srednja.

Najvišja hitrost na pesku in globina koles po 3 s polnega plina iz mirovanja:

| Moč | Lahek avto (1240 kg) | Terenec (1850 kg) | Tovornjak (5300 kg) |
|---|---|---|---|
| Prej | 176 km/h, 0 cm | 189 km/h, 0 cm | 102 km/h, 0 cm |
| Blaga | 156 km/h, 4 cm | 177 km/h, 1 cm | 67 km/h, 7 cm |
| **Srednja** | 109 km/h, 9 cm | 170 km/h, 2 cm | 32 km/h, 13 cm |
| Močna | 50 km/h, 13 cm | 163 km/h, 3 cm | 26 km/h, 19 cm |

Iz svoje luknje pride na ravnem vseh 80 vozil igre (izmerjeno pri srednji in močni). Najpočasnejše, težki tovornjak, potrebuje pri srednji 6,6 s s polnim plinom, 4,9 s z nežnim in 5,1 s vzvratno; pri močni 9,6, 6,5 in 6,5 s. Na najbolj strmem pesku v igri (15 %) pridejo ven vsa pri vseh treh močeh, samo cisterna vzvratno navzgor ne, kar ni šlo niti prej.

## Slike (kamera za avtom, Zandvoort, peščena past)

Speljevanje s polnim plinom, 3 s po startu:

![Speljevanje: prej, blaga, srednja, močna](moci-speljevanje.jpg)

Vožnja čez pesek, začetek pri 90 km/h, polni plin, po 1,4 s:

![Vožnja: prej, blaga, srednja, močna](moci-voznja.jpg)

Lahek avto, terenec in tovornjak pri srednji moči, 3 s po startu:

![Vozila pri srednji moči](vozila-srednja.jpg)

Kakovost VISOKA in NIZKA (na nizki manj delcev in manj shranjenih kolesnic):

![Visoka in nizka](visoka-nizka.jpg)

Pesek na tem mestu visi 4 % navzdol, zato so hitrosti na slikah malo višje kot v tabeli za ravno ploskev. Cele slike so v mapi `cele/`.

## Meritve (ravna ploskev, suho, pomoč 2)

| Vozilo | Moč | najvišja hitrost, km/h | 0–50 km/h, s | prvih 10 m, s | zaviranje 100–0, m | iztek s 100 km/h, m | globina po 3 s polnega plina, cm | iz luknje 4 m, s: poln plin / nežno / vzvratno |
|---|---|---|---|---|---|---|---|---|
| lahek avto (kaze, 1240 kg) | prej | 176 | 3,0 | 2,4 | 33 | 142 | 0 | 1,6 / 1,6 / 1,9 |
| | blaga | 156 | 5,9 | 3,7 | 33 | 118 | 4 | 2,0 / 2,0 / 2,4 |
| | **srednja** | 109 | 15,0 | 8,4 | 33 | 93 | 9 | 4,2 / 3,2 / 3,4 |
| | močna | 50 | – | 11,6 | 34 | 78 | 13 | 6,6 / 4,3 / 4,5 |
| terenec (truck, 1850 kg) | prej | 189 | 1,6 | 1,7 | 33 | 236 | 0 | 1,1 / 1,1 / 1,5 |
| | blaga | 177 | 2,0 | 1,9 | 33 | 158 | 1 | 1,3 / 1,3 / 1,6 |
| | **srednja** | 170 | 2,3 | 2,1 | 34 | 129 | 2 | 1,4 / 1,4 / 1,7 |
| | močna | 163 | 2,8 | 2,3 | 36 | 107 | 3 | 1,6 / 1,5 / 1,9 |
| tovornjak (titan, 5300 kg) | prej | 102 | 7,2 | 3,8 | 40 | 127 | 0 | 2,4 / 2,4 / 2,7 |
| | blaga | 67 | 21,6 | 6,7 | 40 | 108 | 7 | 3,2 / 3,1 / 3,5 |
| | **srednja** | 32 | – | 11,8 | 40 | 92 | 13 | 6,3 / 4,9 / 5,1 |
| | močna | 26 | – | 15,7 | 39 | 82 | 19 | 9,4 / 6,5 / 6,5 |

»Iz luknje«: 3 s kopanja, ustavitev, nato 4 m vožnje. Zavorna pot je namenoma skoraj enaka kot prej. Na asfaltu ima lahek avto 225 km/h, 0–50 km/h 2,0 s in 24 m zaviranja; terenec 202, 1,6 in 24; tovornjak 158, 3,8 in 32.

Druga vozila pri srednji moči (najvišja hitrost, v oklepaju prej; globina po 3 s polnega plina): perun 126 (203) km/h, 10 cm; formula 81 (179), 7 cm; medved 151 (170), 5 cm; kamen 110 (128), 7 cm; cisterna 20 (57), 15 cm; kolibri 85 (104), 7 cm; mravlja 60 (113), 6 cm; miska 84 (102), 7 cm.
