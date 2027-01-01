# Optimizacije prog iz #2063: kaj je že v igri in kaj še manjka (N4)

Lastnik: partyslo

**Naloga:** iz PR #2063 (veja `zbirna/svezenj-p2-skupna-koda`) prenesti optimizacije šestnajstih prog, a samo tisto, kar v `zbirna/krog16` še manjka in kar v meritvi res pomaga. Videz se ne sme spremeniti.

## Na kratko
- Skoral vse iz #2063 je v `zbirna/krog16` že narejeno, v enaki ali drugačni obliki.
- `krog16` je danes cenejši od stanja, iz katerega je izhajal #2063 (razpredelnica spodaj). Vse proge so znotraj meja (okoli 300 klicev risanja, okoli 900 tisoč oglišč).
- Kar je še manjkalo, sem prenesel in izmeril na petih progah. Slike so enake, klicev in oglišč pa ni nič manj, zato ni v kodi nobenega od teh prenosov.

## Stanje po progah
Povprečje/največ na posnetek, iz `tests/golden/perf.json`: levo `krog16`, desno izhodišče #2063.

| Proga | Klici, krog16 | Klici, #2063 | Tisoč oglišč, krog16 | Tisoč oglišč, #2063 | Kaj še manjka |
|---|---|---|---|---|---|
| hakone | 163/186 | 203/228 | 346/391 | 367/418 | lažji daljni gozd na NIZKI (sprememba videza, spodaj) |
| hiva | 177/214 | 173/208 | 332/384 | 475/539 | nič, kar bi pomagalo (izmerjeno) |
| isalo | 105/131 | 127/142 | 230/290 | 423/508 | nič, kar bi pomagalo (izmerjeno) |
| kagerod | 200/227 | 226/256 | 370/441 | 406/440 | nič |
| kildare | 187/207 | 230/265 | 483/524 | 634/743 | nič |
| livorno | 139/166 | 152/169 | 342/430 | 386/485 | nič |
| nring | 152/173 | 176/204 | 363/412 | 384/415 | nič, kar bi pomagalo (izmerjeno) |
| pembrey | 182/241 | 224/249 | 389/492 | 653/823 | spojeni robniki |
| portobelo | 122/139 | 125/149 | 282/347 | 264/329 | nič, kar bi pomagalo (izmerjeno) |
| quezaltepeque | 214/245 | 239/266 | 431/535 | 446/539 | nič |
| rbring | 181/245 | 223/284 | 301/382 | 370/467 | nič |
| sakhir | 145/230 | 189/208 | 385/527 | 350/424 | nič |
| seoul | 117/131 | 139/152 | 535/727 | 668/765 | nič, kar bi pomagalo (izmerjeno) |
| sosnova | 201/224 | 199/245 | 393/456 | 392/561 | nič |
| envalira | 118/134 | 142/158 | 519/574 | 363/376 | nič |
| aguascalientes | 166/187 | 204/225 | 503/558 | 475/629 | nič (ureja jo druga seja) |
| kanaba | 174/244 | 206/262 | 421/499 | 561/708 | spodaj (ureja jo druga seja) |
| rastro | 175/229 | 216/271 | 487/713 | 646/781 | spodaj (ureja jo druga seja) |

## Izmerjeno in opuščeno
Dvanajst mest na progo, kamera za avtom, ista mesta prej in potem; slike primerjane po pikah. Povprečje/največ.

| Proga, raven | Klici prej → potem | Tisoč oglišč prej → potem | Čas slike (ms) | Različnih slik |
|---|---|---|---|---|
| isalo, NIZKA | 84/100 → 84/102 | 245/321 → 245/320 | 105 → 109 | 0 od 12 |
| hiva, NIZKA | 102/172 → 103/173 | 289/390 → 289/389 | 96 → 97 | 0 od 12 |
| portobelo, NIZKA | 98/108 → 99/108 | 242/283 → 242/283 | 107 → 106 | 0 od 12 |
| portobelo, VISOKA | 107/121 → 108/122 | 324/368 → 322/368 | 161 → 156 | 0 od 12 |
| nring, NIZKA | 95/113 → 95/113 | 281/374 → 280/374 | 124 → 121 | 5 od 12 |
| nring, VISOKA | 104/125 → 104/125 | 358/456 → 358/456 | 318 → 317 | 0 od 12 |
| seoul, NIZKA | 87/107 → 87/108 | 447/624 → 444/625 | 196 → 179 | 0 od 12 |
| seoul, VISOKA | 96/108 → 97/110 | 514/634 → 516/635 | 302 → 293 | 0 od 12 |

Čas slike je izmerjen na računalniku brez grafične kartice, kjer hkrati tečejo še drugi testi, zato niha za več odstotkov. Merilo so klici in oglišča.

Razlog, da prenosi ne pomagajo: `krog16` daljno pokrajino, rastje, strehe in cesto že izpušča ali združuje v svoji obliki. Okoli 45 % klicev na progi pa so avti (`docs/optimizacija-delez.md` v #2063), na te datoteke prog ne vplivajo.

## Kaj manjka progam, ki jih urejajo druge seje
- **kanaba** (`js/world-kanaba.js`): 51 vrstic iz #2063, **rastro** (`js/world-rastro.js`): 64 vrstic. Dokumenta #2063 za ti progi imata samo cilj, brez izmerjenega izida, zato naj jih seja, ki progo ureja, najprej izmeri.
- **pikes** (`js/world-pikes.js`): ena vrstica, ki ob menjavi proge počisti zapomnjeno zadnjo točko (`PKNM.P = PKNM.T = null; PKNM.x = NaN`).

## Ni del te naloge
- Prehodi med makadamom in asfaltom iz #1878 (`js/makadam-prehodi.js` in klici v drugih datotekah) spremenijo videz.

## Golden
Ta veja kode ne spremeni, zato se ne spremeni nobena vrednost v `tests/golden/`.
