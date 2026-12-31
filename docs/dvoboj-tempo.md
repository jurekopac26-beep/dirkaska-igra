# Tempo tekmeca v dvoboju (K1664)

Uporabnikova posnetka (30. 12. 2026): Monako, 1 krog, en tekmec, promet: igralec 92,15 s, tekmec 116,08 s; Mã Pí Lèng s prometom: igralec 86,3 s, tekmec več kot 99 m zadaj.

## Vzrok

- Na lahki je tekmec namenoma počasen (spretnost 0,86, `DIFF` v `js/core.js`): v Monaku s prometom 116,5 s, enako kot na posnetku. Promet mu vzame še 5 do 12 s, dohitevanje pa je bilo največ 6 odstotkov.
- Zaviranje pred ograjo ni vzrok: na obeh progah se ni ustavil in se ni poškodoval ob ograji.

## Rešitev

`BOJ` v `js/core.js`, vklop `Race opts.boj`; `js/game.js` ga da dirki z enim tekmecem (dvoboj v karieri in vsaka dirka v prometu, tudi zunaj kariere). Po težavnosti: spretnost, meja tempa, dohitevanje za igralcem in popuščanje pred njim. Super težka nima vrstice in ostane, kot je bila. Fizika, avto in škoda tekmeca so isti; dirke z več tekmeci so nespremenjene.

## Časi pred in po

Sekunde v cilju, en krog. Igralec je avtopilot v nadgrajenem avtu (Monako s prometom formula, drugje reli). S prometom mediana petih dirk (razlika je mediana razlik), brez prometa ena dirka.

| Proga | Težavnost | Igralec prej | Tekmec prej | Razlika prej | Igralec zdaj | Tekmec zdaj | Razlika zdaj |
|---|---|---|---|---|---|---|---|
| Monte Carlo, Monako, promet | lahka | 95,5 | 105,1 | 10,6 | 95,5 | 98,2 | 2,4 |
| Monte Carlo, Monako, promet | srednja | 95,5 | 100,4 | 3,8 | 95,5 | 98,0 | 1,8 |
| Monte Carlo, Monako, promet | težka | 95,5 | 99,2 | 2,8 | 95,5 | 97,7 | 1,4 |
| Monte Carlo, Monako, promet | super težka | 95,5 | 98,3 | 1,6 | 95,5 | 98,3 | 1,6 |
| Monte Carlo, Monako | lahka | 89,2 | 104,6 | 15,4 | 89,2 | 93,3 | 4,1 |
| Monte Carlo, Monako | srednja | 89,2 | 98,5 | 9,4 | 89,2 | 93,2 | 4,0 |
| Monte Carlo, Monako | težka | 89,2 | 97,3 | 8,1 | 89,2 | 93,1 | 3,9 |
| Monte Carlo, Monako | super težka | 89,2 | 91,1 | 1,9 | 89,2 | 91,1 | 1,9 |
| Mã Pí Lèng, Vietnam, promet | lahka | 90,0 | 105,7 | 15,3 | 93,4 | 100,3 | 2,4 |
| Mã Pí Lèng, Vietnam, promet | srednja | 95,2 | 100,2 | 8,7 | 93,8 | 97,6 | 3,7 |
| Mã Pí Lèng, Vietnam, promet | težka | 93,6 | 98,4 | 9,7 | 98,7 | 99,4 | 1,0 |
| Mã Pí Lèng, Vietnam, promet | super težka | 98,2 | 97,6 | 0,6 | 98,2 | 97,6 | 0,6 |
| Mã Pí Lèng, Vietnam | lahka | 82,3 | 97,5 | 15,2 | 82,2 | 83,9 | 1,7 |
| Mã Pí Lèng, Vietnam | srednja | 82,3 | 91,1 | 8,9 | 82,3 | 83,6 | 1,3 |
| Mã Pí Lèng, Vietnam | težka | 82,9 | 89,6 | 6,7 | 82,6 | 83,7 | 1,1 |
| Mã Pí Lèng, Vietnam | super težka | 82,3 | 81,5 | -0,7 | 82,3 | 81,5 | -0,7 |
| Štajerska, Avstrija | lahka | 88,5 | 104,5 | 16,0 | 88,5 | 96,9 | 8,4 |
| Štajerska, Avstrija | srednja | 88,5 | 99,2 | 10,8 | 88,5 | 96,9 | 8,4 |
| Štajerska, Avstrija | težka | 88,5 | 98,0 | 9,5 | 88,5 | 96,6 | 8,1 |
| Štajerska, Avstrija | super težka | 88,5 | 93,6 | 5,2 | 88,5 | 93,6 | 5,2 |

- Dirkališče Štajerska: razlika pade s 16,0 na 8,4 s; več tekmečev avto brez nadgradenj ne zmore.
- Počasen igralec na lahki (avtopilot 0,8, reli brez nadgradenj, promet): tekmec je v cilju največkrat pred njim, a le za 0,2 s (mediana); prej je bilo v Monaku izenačeno, na Mã Pí Lèngu 2,8 s pred njim.
- Posamezna dirka v prometu lahko še vedno odstopa (na Mã Pí Lèngu do 14 s), če tekmeca ustavi promet.

Test: `tests/dvoboj-tempo.test.js`; tabela: `node tests/dvoboj-tempo.test.js --tabela`.

## Neodvisen pregled (K1672, 31. 12. 2026)

Druga semena (21 do 28), ista avtopilotova igralca.

- **Fizika**: vožnja brez tekmeca in dirka z 12 tekmeci na obeh progah sta v `cs` in `nova` do bita enaki kot pred spremembo; `golden.test.js` brez `--update` je zelen (518 od 518).
- **Razlika v cilju s prometom** (mediana petih dirk, lahka / srednja / težka / super težka): Monako 12,2 / 6,2 / 5,7 / 2,5 s prej, 2,7 / 2,3 / 2,2 / 2,5 s zdaj; Mã Pí Lèng 11,1 / 6,1 / 4,9 / −0,5 s prej, 1,4 / 1,5 / 1,0 / −0,5 s zdaj.
- **Poštenost**: tekmec ne gre čez ograjo in ne skozi vozila; dejanski bočni pospešek brez prometa je največ 2,44 g (super težka 2,39 g), saj vozi isti avto z istimi gumami. Hitrost v ovinku je na težavnostih pod super težko višja kot prej.
- **Počasen igralec na lahki** (reli brez nadgradenj, promet, osem dirk; zmage igralca od 8):

| Tempo igralca | Monako prej | Monako zdaj | Monako predlog | Mã Pí Lèng prej | Mã Pí Lèng zdaj | Mã Pí Lèng predlog |
|---|---|---|---|---|---|---|
| 0,65 | 0 | 0 | 8 | 0 | 0 | 8 |
| 0,70 | 0 | 0 | 8 | 0 | 0 | 8 |
| 0,75 | 0 | 0 | 8 | 0 | 0 | 8 |
| 0,80 | 3 | 2 | 8 | 0 | 1 | 7 |
| 0,85 | 6 | 8 | 8 | 2 | 8 | 8 |

Predlog (ni vključen, odloči uporabnik), vrstica lahka v `BOJ`: `z: 25, zd: 50, up: 0.48, p: -25, pd: 30, dn: 0.40`. Tekmec čaka okoli 25 m za počasnim igralcem; za hitrim je v cilju 2,8 s (Monako) in 2,4 s (Mã Pí Lèng) namesto 2,7 in 1,4 s.
