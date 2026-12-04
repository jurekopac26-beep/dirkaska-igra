# Pregled avtov do cilja 1.0 (50 avtov)

Stanje 4. 12. 2026 (`main` `69ea2be`, odprti PR ta dan). Štetje: `ROSTER` v `tests/fleet.test.js` (promet in dodatki `-x.js` niso šteti).

## Na kratko

- Na `main`: **45 avtov**; do cilja manjka **5**.
- V odprtih PR: **21 novih avtov** v 9 PR (#1061 podvaja 5 vozil iz #685, ni šteto; #480 doda samo `stari.js` za stare avte, ni nov avto).
- Če pride vse na `main`: **66 avtov** (16 nad ciljem).

## Na `main` (45)

| Kategorija | Število | Avti |
|---|---|---|
| mali | 7 | MIŠKA, KOLIBRI, RAKETA 16V, LEV S, LEV KABRIO, OSA R, KUNA S |
| sportni | 7 | SOKOL R, PANTER 6, JELEN GT, LISICA, ŠAKAL D, MERJASEC V8, RIS G |
| super | 3 | PERUN V12, ŠKORPIJON H, MODRAS V10 |
| klasika | 3 | JASTREB 6, GAD 7L, BLISK 30 |
| reli | 3 | LEV R, ZMAJ 85, GAMS RH |
| teren | 5 | PEŠČENJAK, MEDVED 4x4, SKAKAČ 1600, GOZDAR, TUR 6x6 |
| dirkalni | 7 | KOZOROG TC, TIGER GT, TORNADO V8, STRELICA 61, MRAVLJA, BIZON 70, OREL GT3 |
| tovornjaki | 4 | TITAN, KAMEN PUŠČAVA, TITAN CISTERNA, ZRCALNI VLAK |
| elektricni | 2 | JEŽEK E, VIDRA E |
| posebni | 4 | SUPERKOMBI, PREDSEDNIK, GOLJAT, VRAN 01 |

## V odprtih PR (21)

| PR | Avti | Kategorija | Stanje 4. 12. |
|---|---|---|---|
| #1316 | DIHUR 90, SKOBEC 98, SVIZEC 02 | reli | ni osnutek; O-1-29: na `main` po #1328 in zbirki prog; CI v vrsti |
| #1502 | SOVA 55 | klasika | osnutek, brez sporov, CI zelen |
| #1302 | HUDOURNIK 26, KRAGULJ 18, SRŠEN 3 | dirkalni | osnutek, brez sporov, CI zelen |
| #1501 | MROŽ E | elektricni | osnutek, CI preklican |
| #1293 | VOLK RS | sportni | osnutek, CI preklican |
| #1278 | JAZBEC R | sportni | ni osnutek, CI preklican / v vrsti |
| #1276 | KONDOR GT | super | ni osnutek, CI preklican / v vrsti |
| #1173 | VRTINEC, BIVOL, ŽERJAV, FENIKS, VIHAR | tovornjaki | osnutek, CI zelen; čaka »ok« na slike; v sporu z #685 |
| #685 | TITAN AVTOVOZ, KRILO VETRNICE, HRAST, LASTOVKA, GASILEC | tovornjaki | osnutek, CI preklican; v sporu z #1173 |

## Predlog vrstnega reda

1. **#1316** (3 reli; že odločeno O-1-29) → 48.
2. **#1502** SOVA 55 (en avto, CI zelen) → 49.
3. **#1302** tri formule (CI zelen) → **52, cilj dosežen**.
4. Posamezni avti, po enega na krog CI: **#1501** MROŽ E (manjkajoča kategorija elektricni), **#1276** KONDOR GT (super ima samo 3), **#1293** VOLK RS, **#1278** JAZBEC R → 56.
5. Tovornjaki zadnji (`docs/vrsta.md`: ~20. 12.): **#1173** (CI zelen, čaka »ok«), nato **#685** z razrešitvijo spora → 66.

Razlog: najprej majhni PR brez sporov in z zelenim CI; tovornjaka sta velika, med sabo v sporu in v vrsti zadnja.

## Odprto vprašanje

`avti-50`: je 50 meja (ostale na 2.0) ali najmanj (vse na `main` do 23. 12.)? Priporočilo: najmanj; točke 4 in 5 samo, če ostane čas pred 23. 12.
