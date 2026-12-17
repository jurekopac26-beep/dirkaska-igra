# Nova mapa kariere: 10 elementov (maketa, 17. 12.)

Ostanejo OPEN ROADS, CIRCUIT, STREET RACE, RALLY, POLICE, SCHOOL, RACE OF THE WEEK, TRUCK DEPOT, GARAGE in DEALER. Z mape je odstranjena tudi koča `snow`, ki ni imela kapsule. Vsi elementi so v pasu u ≈ 770–1180, zato so vidni tudi pokončno (stara mapa je pokončno odrezala SCHOOL, GARAGE, TRUCK in RACE OF THE WEEK). Za vsako različico sta posnetka `X-pok.png` (390×845) in `X-lez.png` (845×390).

- **A, »reka deli«**: levo od reke so storitve (SCHOOL, POLICE, GARAGE), desno dirke (CIRCUIT, RACE OF THE WEEK, STREET RACE), spodaj TRUCK DEPOT in DEALER.
- **B, »pot kariere«**: od zgoraj navzdol cikcak CIRCUIT → STREET RACE → RACE OF THE WEEK → SCHOOL / POLICE / TRUCK → GARAGE / DEALER.
- **C, »dva stolpca«**: levo so dirke (CIRCUIT, STREET RACE, RACE OF THE WEEK, TRUCK DEPOT), desno storitve (POLICE, SCHOOL, GARAGE, DEALER).

RALLY in OPEN ROADS ostaneta v gorah, ob straneh reke.

Zgoraj ni več »★ 7/9 to CLUB« (CLUB je izbrisan); ostaneta CAREER s stopnjo in kovanci.

Postopek: na veji `kariera/meni-po-maketi` zaženi `python3 var.py A|B|C`. Skript zamenja `PLACES` v `js/kariera-atlas-svet.js`. Nato posnemi z `node mk/snap.mjs out.png 390 845 -` (snap.mjs je v `makete-p858/`). V igri ni kode.

## C v2 (17. 12., izbrana C)
- `C-lez-v2.png` (845×390): različica `Cl`, kraji po vsej širini (u 310–1390), vseh 10 kapsul vidnih, brez prekrivanja.
- `C-pok-v2.png` (390×845), `C-pok-v2-360.png` (360×800), `C-pok-v2-430.png` (430×932): različica `Cp`, pokončno kamera bolj od zgoraj (naklon 55°), zoom ×1,5, zatiči ×0,55; vseh 10 kapsul in vse proge v sliki brez drsenja, gore zgoraj ~20 % višine; gramozna serpentina (RALLY) in gorska (OPEN ROADS) gresta s kočo in vrhom, zato nista odrezani; krožna proga pri SCHOOL je cela.
- Napis »to CLUB« je odstranjen iz glave.
- Za igro: en svet ne more imeti hkrati širokega ležečega in ozkega pokončnega razporeda, zato potrebuje **ločena položaja krajev (in serpentin) za vsako usmeritev** (svet se ob obratu zgradi znova).
- Ukaz: `python3 var.py Cl` oziroma `PITCH=55 FOVK=1.5 python3 var.py Cp` (v delovni kopiji igre, nato `git checkout js/`).
