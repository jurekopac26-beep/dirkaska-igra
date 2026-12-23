# Obcestje: pregled vseh prog (4. 12. 2026, osveženo 9. 12.)

Matejeva odločitev 4. 12. (#382, komentar 7397280663): katere proge na `main` (brez zamrznjenih) še nimajo obcestja (robniki, znaki, prehodi, smerniki) in kaj o njih ve OSM. Samo pregled, brez kode.

**Kako:** 69 nezamrznjenih prog na `main` (osvežitev 9. 12. po `origin/main` e038c49; 4. 12. je bil 69ea2be; zamrznjene proge in njihovo število so enake). Proga **ima obcestje**, če ima svoj `js/world-<id>-obcestje.js` ali obcestje po OSM v svojem svetu (`def.obcestje`, `def.crossings`, robniki in zebre v `world-<id>.js`). Za vsako progo brez obcestja: OSM API (`api.openstreetmap.org/api/0.6/map`, 4. 12. 2026; ne Overpass) v okvirjih po ~700 m vzdolž sredinske črte proge (začetek iz `js/menu-data.js`, prileganje na cesto v OSM 0–3 m), šteto znotraj 30 m od črte: prehodi (`highway=crossing`, `crossing=*`, `footway=crossing`, nivojski prehodi), znaki (`stop`, `give_way`, `traffic_signals`, `traffic_sign=*`), robniki (`kerb=*`, `barrier=kerb`, `sidewalk=*`, `footway=sidewalk`), smerniki (oznake z `delineator`). Proge brez koordinat v igri (caracoles, chapman, katu, rastro): okvir okoli resnične ceste (Ruta 60, M6, 84К-5, SC-390), šteto ob njej. Vir: © OpenStreetMap contributors, ODbL 1.0. Štetja OSM so iz 4. 12. in se niso ponavljala; 9. 12. sta se osvežila samo stolpec »v PR« in seznam prog z obcestjem na `main`.

**Že imajo obcestje (30; 4. 12. jih je bilo 33):** batangas, bikernieki, cusco, furka, gudauri, isuna, izoard, kagerod, kildare, killar, lusail, medeu, mombasa, pembrey, portomoniz, riohondo, sosnova, ujarras, zandvoort (svoja datoteka); ella, hakone, harju, livorno, montreal, nring, rbring, santoantao, seoul, spa, tianmen (v svetu proge).

**Spremembe `main` od 4. 12.:**
- Zbirna Realizem 2–15 (#862) je odstranila svoje datoteke `world-eljem-obcestje.js`, `world-koror-obcestje.js`, `world-luanda-obcestje.js` in `world-savusavu-obcestje.js` (stranske ulice in dovozi, zdaj paket E: `def.stranske`, `World.cesta.stranske`). Po definiciji zgoraj te štiri proge zdaj štejejo med proge brez obcestja (robniki, znaki, prehodi, smerniki); njihove stranske ceste se še rišejo (popravek 21. 12.: na Savusavuju se niso, ker je izvoz paketa E njegove vrstice izpustil; dodane so z vejo `dodelava/savusavu-resnica`).
- Hakone ima od #862 17 označenih prehodov iz OSM (`js/world-realizem15-hakone.js`, Realizem 15), zato je med progami z obcestjem; robnikov in znakov (26 P, 6 Z, 37 R po OSM) še nima. #1537 riše 17 prehodov na cestah 1 in 732 še enkrat: pred združitvijo preveriti podvajanje.

## Proge brez obcestja (39)

»v PR« (stanje 9. 12.; vsi osnutki razen #1619, ki ni več osnutek): **A** #1531 (furka; na #1125), **B** #1537 (hiva, hakone, koli; na `main`, nosi #1125; nadomešča zaprti #1528), **B3** #1540 (harju, kanaba, gudauri; na #1537), **Z** #1619 (samo docs za ghoufi, izoard, kagerod, kildare, isuna, katu, killar, koror; na `main`; nadomešča zaprta #1535 in #1536), **C** #1532 (na #1125), **D** #1529 (samo docs; na #1125). #1125 (osnova, Livorno) je še odprt. Zaprti in zato izpuščeni: #1078, #1528, #1535, #1536. OSM: P prehodi, Z znaki, R robniki (smernikov OSM ne označuje nikjer).

| Proga | v PR | Podatki v OSM | Kaj | Predlog |
|---|---|---|---|---|
| bathurst | A (»nič«) | **da** | 4 »daj prednost« na priključkih, 1 prehod | E |
| llogara | **ne** | **da** | 1 stop na uvozu kolovoza na prelazu (narejen 21. 12., `js/world-llogara-obcestje.js`) | E |
| chapman | A (»nič«) | **da** (okvir) | ob M6 3 P, 5 Z, 1 R (preveriti, ali na odseku proge) | E |
| caracoles | A (»nič«) | **da** (okvir) | 1 znak ob Ruti 60 | E |
| portobelo | C | **da** | pločnik (`sidewalk=left`) na w624771832 ob progi | F |
| kanaba | B3 | **da** | samo tabla kraja (`city_limit`), modul je ne riše | F |
| pikes | C | ni preverljivo | pomanjšana trasa, ne leži na cesti v OSM | F |
| pikesg | C | ni preverljivo | kot pikes | F |
| hiva | B | da | 6 P, 2 Z, 6 R; v B | — (B) |
| koli | B | da | 1 P, 5 R; v B | — (B) |
| luanda | C | da | robniki na vsem krogu in 10 P v C (mestna proga); od #862 brez svoje datoteke | — (C) |
| krasnahorka | C | da | 3 stop, 2 drugi znaki, 1 ograja; v C | — (C) |
| kotor | C | ne | C riše robnike po rabi tal, OSM jih nima | — (C) |
| koror | Z | ne | OSM brez prehodov, stopov in »daj prednost« ob krogu; od #862 brez svoje datoteke | — |
| eljem | A (»nič«) | ni preverjen 4. 12. | od #862 brez svoje datoteke (stranske ceste v paketu E) | — |
| savusavu | D (»nič«) | ne | OSM brez prehodov in znakov; od #862 brez svoje datoteke | — |
| ngorongoro | **ne** | ne | makadam skozi kraterski rob | — |
| aguascalientes, buriram, envalira (A); lombok, quezaltepeque (C); sakhir, sepang, silkeborg, tuzla (D) | A / C / D | ne | dirkališča: robniki že iz proge | — |
| balea, canaries (A); mapileng, rastro (C); sacalobra, tapini, tatev, trebevic, vaoala (D); ghoufi, katu (Z); isalo (B) | A–D, Z | ne | v OSM ni P, Z ali R ob progi | — |
| chamarel | A | delno | dve parkirišči P (~3030 in ~4414 m), razgledišče | parkirišči in odcepi narisani 21. 12. (`realizem-popravek/chamarel`) |

## Predlog skupin po 4

- **E (podatki v OSM, PR pravi »nič« ali proge ni v PR):** bathurst, llogara, chapman, caracoles. Ugotovitve A (#1531: »OSM nima prehodov ali znakov«) se za bathurst, chapman in caracoles ne ujemajo s tem pregledom; llogara ni v nobenem PR.
- **F (najprej odločitev, nato koda):** portobelo (pločnik iz OSM, C ga ne riše), kanaba (tabla kraja: risati ali ne), pikes in pikesg (pomanjšana trasa brez prileganja na OSM: obcestje ostane, kot je, ali se doda po gradniku prelaza).
- Ostale proge brez podatkov v OSM ostanejo brez obcestja, dokler ni drugega vira.
- Odprto zaradi #862: ali eljem, koror, luanda in savusavu štejejo za proge z obcestjem prek paketa E (stranske ceste); ta pregled jih po definiciji šteje med proge brez.

Štetja OSM so iz enkratnega izvoza (4. 12. 2026); ponovljiva z istim postopkom.
