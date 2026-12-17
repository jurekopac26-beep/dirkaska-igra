# Nova mapa kariere: 10 elementov (maketa, 17. 12.)

Ostanejo OPEN ROADS, CIRCUIT, STREET RACE, RALLY, POLICE, SCHOOL, RACE OF THE WEEK, TRUCK DEPOT, GARAGE in DEALER. Z mape je odstranjena tudi koča `snow`, ki ni imela kapsule. Vsi elementi so v pasu u ≈ 770–1180, zato so vidni tudi pokončno (stara mapa je pokončno odrezala SCHOOL, GARAGE, TRUCK in RACE OF THE WEEK). Za vsako različico sta posnetka `X-pok.png` (390×845) in `X-lez.png` (845×390).

- **A, »reka deli«**: levo od reke so storitve (SCHOOL, POLICE, GARAGE), desno dirke (CIRCUIT, RACE OF THE WEEK, STREET RACE), spodaj TRUCK DEPOT in DEALER.
- **B, »pot kariere«**: od zgoraj navzdol cikcak CIRCUIT → STREET RACE → RACE OF THE WEEK → SCHOOL / POLICE / TRUCK → GARAGE / DEALER.
- **C, »dva stolpca«**: levo so dirke (CIRCUIT, STREET RACE, RACE OF THE WEEK, TRUCK DEPOT), desno storitve (POLICE, SCHOOL, GARAGE, DEALER).

RALLY in OPEN ROADS ostaneta v gorah, ob straneh reke.

Zgoraj ni več »★ 7/9 to CLUB« (CLUB je izbrisan); ostaneta CAREER s stopnjo in kovanci.

Postopek: na veji `kariera/meni-po-maketi` zaženi `python3 var.py A|B|C`. Skript zamenja `PLACES` v `js/kariera-atlas-svet.js`. Nato posnemi z `node mk/snap.mjs out.png 390 845 -` (snap.mjs je v `makete-p858/`). V igri ni kode.
