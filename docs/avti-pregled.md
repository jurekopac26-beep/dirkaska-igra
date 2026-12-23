# Pregled avtov do cilja 1.0 (45 avtov)

Stanje 4. 12. 2026 (`main` `69ea2be`, odprti PR ta dan); cilj 5. 12. znižan s 50 na **45** (Matej, #1547). Štetje: `ROSTER` v `tests/fleet.test.js` (promet in dodatki `-x.js` niso šteti).

## Na kratko

- Na `main` (22. 12., z zbirko osmih novih avtov #1501, #1302, #1762): **57 avtov** v `ROSTER`, s sedmimi prvotnimi (štiri so upokojeni) **64 vozil** v igri; cilj 45 je dosežen. Kariera mora vsebovati vsakega vsaj enkrat (veja `kariera/vsi-avti`, test `tests/kariera-avti.test.js`).
- V odprtih PR (4. 12.): **21 novih avtov** v 9 PR (#1061 podvaja 5 vozil iz #685, ni šteto; #480 doda samo `stari.js` za stare avte, ni nov avto).
- Če pride vse na `main`: **66 avtov** (21 nad ciljem).

## Na `main` (57)

| Kategorija | Število | Avti (`id`) |
|---|---|---|
| mali | 7 | MIŠKA (`miska`), KOLIBRI (`kolibri`), RAKETA 16V (`raketa`), LEV S (`levs`), LEV KABRIO (`levk`), OSA R (`osa`), KUNA S (`kuna`) |
| sportni | 7 | SOKOL R (`sokol`), PANTER 6 (`panter`), JELEN GT (`jelen`), LISICA (`lisica`), ŠAKAL D (`sakal`), MERJASEC V8 (`merjasec`), RIS G (`ris`) |
| super | 4 | PERUN V12 (`perun`), ŠKORPIJON H (`skorpijon`), MODRAS V10 (`modras`), KONDOR GT (`kondor`) |
| klasika | 4 | JASTREB 6 (`jastreb`), GAD 7L (`gad`), BLISK 30 (`blisk`), SOVA 55 (`sovadirka`) |
| reli | 6 | LEV R (`lev`), ZMAJ 85 (`zmaj`), GAMS RH (`gams`), ZLATICA 90 (`zlatica`), MRMOT 02 (`mrmot`), SKOBEC 98 (`skobec`) |
| teren | 5 | PEŠČENJAK (`pescenjak`), MEDVED 4x4 (`medved`), SKAKAČ 1600 (`hrosc`), GOZDAR (`gozdar`), TUR 6x6 (`tur`) |
| dirkalni | 9 | KOZOROG TC (`kozorog`), TIGER GT (`tiger`), TORNADO V8 (`tornado`), STRELICA 61 (`strelica`), MRAVLJA (`mravlja`), BIZON 70 (`bizon`), OREL GT3 (`orel`), HUDOURNIK 26 (`hudournik`), SRŠEN 3 (`srsen`) |
| tovornjaki | 4 | TITAN (`titan`), KAMEN PUŠČAVA (`kamen`), TITAN CISTERNA (`cisterna`), ZRCALNI VLAK (`zrcalni`) |
| elektricni | 3 | JEŽEK E (`jezek`), VIDRA E (`vidra`), MROŽ E (`mrozdirka`) |
| posebni | 8 | SUPERKOMBI (`superkombi`), PREDSEDNIK (`predsednik`), GOLJAT (`goljat`), VRAN 01 (`vran`), LOS 4x4 (`los4x4`), MAMUT (`mamut`), NOSOROG MT (`nosorogmt`), SLON MT (`slonmt`) |
| **skupaj** | **57** | |

## V odprtih PR (stanje 4. 12.; #1501, #1502 in #1302 so v zbirki 22. 12.)

| PR | Avti | Kategorija | Stanje 4. 12. |
|---|---|---|---|
| #1316 | DIHUR 90, SKOBEC 98, SVIZEC 02 | reli | ni osnutek; O-1-29: na `main` po #1328 in zbirki prog; CI v vrsti |
| #1293 | VOLK RS | sportni | osnutek, CI preklican |
| #1278 | JAZBEC R | sportni | ni osnutek, CI preklican / v vrsti |
| #1276 | KONDOR GT | super | ni osnutek, CI preklican / v vrsti |
| #1173 | VRTINEC, BIVOL, ŽERJAV, FENIKS, VIHAR | tovornjaki | osnutek, CI zelen; čaka »ok« na slike; v sporu z #685 |
| #685 | TITAN AVTOVOZ, KRILO VETRNICE, HRAST, LASTOVKA, GASILEC | tovornjaki | osnutek, CI preklican; v sporu z #1173 |

## Predlog vrstnega reda

Cilj je dosežen; novi avti iz PR so dodatek, ne pogoj za 1.0 (O-1-15: novih ne začenjamo, začete dokončamo).

1. **#1316** (3 reli; že odločeno O-1-29) → 48.
2. **#1502** SOVA 55 (en avto, CI zelen) → 49.
3. **#1302** tri formule (CI zelen) → 52.
4. Posamezni avti, po enega na krog CI: **#1501** MROŽ E (manjkajoča kategorija elektricni), **#1276** KONDOR GT (super ima samo 3), **#1293** VOLK RS, **#1278** JAZBEC R → 56.
5. Tovornjaki zadnji (`docs/vrsta.md`: ~20. 12.): **#1173** (CI zelen, čaka »ok«), nato **#685** z razrešitvijo spora → 66.

Razlog: najprej majhni PR brez sporov in z zelenim CI; tovornjaka sta velika, med sabo v sporu in v vrsti zadnja.

## Odločeno

`avti-50` (5. 12., Matej): cilj 1.0 je **45 avtov**, kolikor jih je na `main`. Vsak nov avt na `main` mora dobiti mesto v karieri (test `tests/kariera-avti.test.js`).
