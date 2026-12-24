# Popis presekov delov, 24. 12. (K168)

Vir: `node tests/deli-pregled.test.js <vozilo>` za vseh 57 vozil z nosilci (`def.mounts`), veja `test/deli-pregled-vsi-pari-2412`. Test zdaj za vrstico »two parts at once« izpiše vsak par, ki pade, v svoji vrstici (`PAIR <vozilo> <del><možnost> + <del><možnost> <mm>`); meje (2 cm, izrezi difuzorja 3 cm) in pogoji so nespremenjeni.

## Pari, ki se sekajo čez mejo

| Vozilo | Del | Možnost | Par | Globina mm |
|---|---|---|---|---|
| (nobenega) | | | | |

**Izid: 0 parov na vseh 57 vozilih.** Vsi pari možnosti, ki se zgrajeni posamič sekajo za več kot 2 cm, so nameščeni skupaj znotraj meje.

## Preverjeni pari po vozilih

»Pari možnosti« = število parov, ki se posamič sekajo za več kot 2 cm in jih je test namestil skupaj.

| Vozilo | Pari možnosti | Pari delov | Izid testa |
|---|---|---|---|
| miska | 524 | krilo x zaluzije, krilo x antena, aero x auspuh, aero x vlecne_kljuke, aero x lovilci_blata, relijske_luci x vlecne_kljuke, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| kolibri | 384 | krilo x antena, krilo x zaluzije, aero x auspuh, aero x vlecne_kljuke, aero x lovilci_blata, relijske_luci x stresna_zajemalka, auspuh x vlecne_kljuke, streha x stresna_zajemalka | OK 15/15 checks |
| raketa | 413 | krilo x antena, krilo x zaluzije, aero x auspuh, aero x lovilci_blata, relijske_luci x vlecne_kljuke, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| jezek | 94 | krilo x antena, krilo x zaluzije, aero x lovilci_blata | OK 15/15 checks |
| sokol | 86 | aero x auspuh, relijske_luci x vlecne_kljuke | OK 15/15 checks |
| panter | 342 | aero x auspuh, aero x vlecne_kljuke, aero x lovilci_blata, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| jelen | 54 | aero x auspuh, aero x vlecne_kljuke | OK 15/15 checks |
| lisica | 141 | krilo x antena, aero x auspuh, aero x lovilci_blata | OK 15/15 checks |
| perun | 353 | aero x auspuh, aero x lovilci_blata, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| skorpijon | 410 | aero x auspuh, relijske_luci x vlecne_kljuke, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| modras | 262 | aero x lovilci_blata, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| jastreb | 305 | krilo x antena, aero x auspuh, aero x lovilci_blata, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| gad | 250 | krilo x antena, aero x auspuh, relijske_luci x vlecne_kljuke, auspuh x vlecne_kljuke | OK 15/15 checks |
| blisk | 0 | – | OK 15/15 checks |
| lev | 136 | krilo x antena, aero x auspuh | OK 15/15 checks |
| zmaj | 167 | aero x auspuh | OK 15/15 checks |
| pescenjak | 67 | aero x vlecne_kljuke | OK 15/15 checks |
| medved | 213 | aero x auspuh | OK 15/15 checks |
| hrosc | 105 | relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| gozdar | 181 | krilo x antena, aero x auspuh, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| kozorog | 96 | aero x auspuh | OK 15/15 checks |
| tiger | 102 | aero x auspuh, aero x lovilci_blata | OK 15/15 checks |
| tornado | 120 | aero x lovilci_blata, relijske_luci x vlecne_kljuke | OK 15/15 checks |
| strelica | 0 | – | OK 15/15 checks |
| mravlja | 0 | – | OK 15/15 checks |
| bizon | 292 | aero x auspuh, aero x vlecne_kljuke, aero x lovilci_blata, auspuh x vlecne_kljuke | OK 15/15 checks |
| titan | 0 | – | OK 15/15 checks |
| kamen | 173 | krilo x antena, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| superkombi | 120 | krilo x antena, krilo x zaluzije, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| predsednik | 359 | aero x auspuh, aero x vlecne_kljuke, aero x lovilci_blata, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | FAIL 13/14 checks |
| goljat | 142 | krilo x antena, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| levs | 251 | krilo x antena, aero x auspuh, aero x lovilci_blata, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| levk | 115 | krilo x antena, aero x auspuh, aero x lovilci_blata | OK 15/15 checks |
| osa | 333 | krilo x antena, krilo x zaluzije, aero x auspuh, aero x vlecne_kljuke, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| sakal | 143 | aero x auspuh | OK 15/15 checks |
| gams | 214 | krilo x antena, krilo x zaluzije, aero x auspuh, relijske_luci x stresna_zajemalka | OK 15/15 checks |
| orel | 84 | aero x lovilci_blata | OK 15/15 checks |
| merjasec | 395 | aero x auspuh, aero x lovilci_blata, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| kuna | 259 | aero x auspuh, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| ris | 240 | aero x auspuh, relijske_luci x stresna_zajemalka, auspuh x vlecne_kljuke, streha x stresna_zajemalka | OK 15/15 checks |
| vidra | 0 | – | OK 15/15 checks |
| tur | 18 | aero x auspuh | OK 15/15 checks |
| vran | 273 | aero x auspuh, streha x stresna_zajemalka | OK 15/15 checks |
| cisterna | 0 | – | OK 15/15 checks |
| zrcalni | 169 | krilo x antena, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |
| kondor | 309 | aero x auspuh, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| zlatica | 260 | krilo x antena, krilo x zaluzije, aero x auspuh, streha x stresna_zajemalka | OK 15/15 checks |
| mrmot | 229 | aero x auspuh, aero x vlecne_kljuke, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| skobec | 271 | aero x auspuh, relijske_luci x stresna_zajemalka, streha x stresna_zajemalka | OK 15/15 checks |
| mrozdirka | 84 | krilo x antena, streha x stresna_zajemalka, stresna_zajemalka x antena | OK 15/15 checks |
| sovadirka | 127 | krilo x antena, aero x vlecne_kljuke, relijske_luci x vlecne_kljuke | OK 15/15 checks |
| hudournik | 55 | aero x vlecne_kljuke | OK 15/15 checks |
| srsen | 60 | aero x vlecne_kljuke | OK 15/15 checks |
| los4x4 | 310 | aero x auspuh, aero x vlecne_kljuke, streha x stresna_zajemalka | OK 15/15 checks |
| mamut | 114 | krilo x antena, streha x stresna_zajemalka | OK 15/15 checks |
| nosorogmt | 101 | streha x stresna_zajemalka, antena x krilo | OK 15/15 checks |
| slonmt | 207 | relijske_luci x stresna_zajemalka, streha x stresna_zajemalka, streha x antena, stresna_zajemalka x antena | OK 15/15 checks |

## Druga najdba (ni par)

- **predsednik**: pade »nothing floats« (13/14): `turbo1` 12 mm, `turbo2` 10 mm, `turbo3` 9 mm od avta (88 trikotnikov, pri 2.55, 0.58, -0.29); test v tej vrstici našteje samo prve tri možnosti. Ni popravljeno (koda avtov se v tej nalogi ne spreminja).
