# Biķernieki, Latvija: podlaga ob progi (za odločitev uporabnika)

Slike iz igre: kamera za avtom, isto mesto in isti kot, suho, podnevi, 1400 × 788.

- **A**: veja `proge/bikernieki-videz3-2512` @ `5851b3c93`, kot je: ob progi pokošena trava, siv prod samo v pasteh po obrisih z zemljevida.
- **B**: ista veja brez vrstic `sand` in `runoffGrass` v `js/tracks/bikernieki.js`: širok pas ob progi je ves peščen, brez obrisov pasti. Podlaga pod avti je po teh dveh vrsticah takšna kot zdaj na `main`.

| Mesto | A | B |
|---|---|---|
| Pred lasnico (520 m) | `bikernieki-podlaga-A-lasnica.webp` | `bikernieki-podlaga-B-lasnica.webp` |
| Levi ob jezeru (1320 m) | `bikernieki-podlaga-A-levi-ob-jezeru.webp` | `bikernieki-podlaga-B-levi-ob-jezeru.webp` |
| Severni ovinek (2370 m) | `bikernieki-podlaga-A-severni-ovinek.webp` | `bikernieki-podlaga-B-severni-ovinek.webp` |

## Kaj se spremeni pri vožnji

Vrstici vplivata na sliko **in** na podlago pod kolesi. Cesta in robniki so v obeh enaki, razlika je samo zunaj njih.

- Prod pokriva v A približno 12 %, v B približno 52 % površine med cesto in ograjo (vzorec na 2 m po progi in 1 m v širino; na 44 % točk je podlaga različna).
- Bočni oprijem (asfalt = 1): trava 0,66, prod 0,58. Pogon in zaviranje sta na obeh enaka (0,85).
- Upor pri 100 km/h z vsemi štirimi kolesi, privzeta fizika: trava 3,1 m/s² naravnost in do 5,7 m/s² v drsenju, prod 2,4 m/s².
- V A torej avto ob zapeljani cesti bolje drži smer in ga trava bolj upočasni; v B prej odnese in ga podlaga manj upočasni.

Številke so izračunane iz vrednosti v `js/core.js` (`CSSURF`, `grassD`), časi krogov niso merjeni. Pravila fizike se ne spreminjajo, spremeni se samo, katera podlaga leži kje.

## Viri

Obrisi pasti v A: © OpenStreetMap contributors, ODbL (`natural=shingle`). Drugih virov ni.
