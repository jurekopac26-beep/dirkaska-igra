# Obcestje: pregled vseh prog (4. 12. 2026)

Matejeva odločitev 4. 12. (#382, komentar 7397280663): katere proge na `main` (brez zamrznjenih) še nimajo obcestja (robniki, znaki, prehodi, smerniki) in kaj o njih ve OSM. Samo pregled, brez kode.

**Kako:** 69 nezamrznjenih prog na `main` (69ea2be). Proga **ima obcestje**, če ima svoj `js/world-<id>-obcestje.js` ali obcestje po OSM v svojem svetu (`def.obcestje`, `def.crossings`, robniki in zebre v `world-<id>.js`). Za vsako progo brez obcestja: OSM API (`api.openstreetmap.org/api/0.6/map`, 4. 12. 2026; ne Overpass) v okvirjih po ~700 m vzdolž sredinske črte proge (začetek iz `js/menu-data.js`, prileganje na cesto v OSM 0–3 m), šteto znotraj 30 m od črte: prehodi (`highway=crossing`, `crossing=*`, `footway=crossing`, nivojski prehodi), znaki (`stop`, `give_way`, `traffic_signals`, `traffic_sign=*`), robniki (`kerb=*`, `barrier=kerb`, `sidewalk=*`, `footway=sidewalk`), smerniki (oznake z `delineator`). Proge brez koordinat v igri (caracoles, chapman, katu, rastro): okvir okoli resnične ceste (Ruta 60, M6, 84К-5, SC-390), šteto ob njej. Vir: © OpenStreetMap contributors, ODbL 1.0.

**Že imajo obcestje (33):** batangas, bikernieki, cusco, eljem, furka, gudauri, isuna, izoard, kagerod, kildare, killar, koror, luanda, lusail, medeu, mombasa, pembrey, portomoniz, riohondo, savusavu, sosnova, ujarras, zandvoort (svoja datoteka); ella, harju, livorno, montreal, nring, rbring, santoantao, seoul, spa, tianmen (v svetu proge).

## Proge brez obcestja (36)

»v PR«: skupina A #1531, B #1537 (nadomešča zaprti #1528; deli #1535, #1536, #1540), C #1532, D #1529, zbirna #1078. OSM: P prehodi, Z znaki, R robniki (smernikov OSM ne označuje nikjer).

| Proga | v PR | Podatki v OSM | Kaj | Predlog |
|---|---|---|---|---|
| bathurst | A, #1078 | **da** | 4 »daj prednost« na priključkih, 1 prehod | E |
| llogara | **ne** | **da** | 1 stop na priključku SH8 | E |
| chapman | A, #1078 | **da** (okvir) | ob M6 3 P, 5 Z, 1 R (preveriti, ali na odseku proge) | E |
| caracoles | A, #1078 | **da** (okvir) | 1 znak ob Ruti 60 | E |
| portobelo | C | **da** | pločnik (`sidewalk=left`) na w624771832 ob progi | F |
| kanaba | B | **da** | samo tabla kraja (`city_limit`), modul je ne riše | F |
| pikes | C, #1078 | ni preverljivo | pomanjšana trasa, ne leži na cesti v OSM | F |
| pikesg | C | ni preverljivo | kot pikes | F |
| hakone | B, #1078 | da | 26 P, 6 Z, 37 R; v B | — (B) |
| hiva | B | da | 6 P, 2 Z, 6 R; v B | — (B) |
| koli | B, #1078 | da | 1 P, 5 R; v B | — (B) |
| krasnahorka | C, #1078 | da | 3 stop, 2 drugi znaki, 1 ograja; v C | — (C) |
| kotor | C | ne | C riše robnike po rabi tal, OSM jih nima | — (C) |
| ngorongoro | **ne** | ne | makadam skozi kraterski rob | — |
| aguascalientes, buriram, envalira, lombok, quezaltepeque, sakhir, sepang, silkeborg, tuzla | A/C/D, #1078 | ne | dirkališča: robniki že iz proge | — |
| balea, canaries, chamarel, ghoufi, isalo, mapileng, sacalobra, tapini, tatev, trebevic, vaoala, katu, rastro | A–D, #1078 | ne | v OSM ni P, Z ali R ob progi | — |

## Predlog skupin po 4

- **E (podatki v OSM, PR pravi »nič« ali proge ni v PR):** bathurst, llogara, chapman, caracoles. Ugotovitve A (»OSM nima prehodov ali znakov«) se za bathurst, chapman in caracoles ne ujemajo s tem pregledom; llogara ni v nobenem PR.
- **F (najprej odločitev, nato koda):** portobelo (pločnik iz OSM, C ga ne riše), kanaba (tabla kraja: risati ali ne), pikes in pikesg (pomanjšana trasa brez prileganja na OSM: obcestje ostane, kot je, ali se doda po gradniku prelaza).
- Ostale proge brez podatkov v OSM ostanejo brez obcestja, dokler ni drugega vira.

Štetja so iz enkratnega izvoza (4. 12. 2026); ponovljiva z istim postopkom.
