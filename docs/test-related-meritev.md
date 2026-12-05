# Meritev `npm run test:related` (5. 12. 2026)

Naročilo 5. 12.: `npm run test:related` mora ostati pod 20 min (CLAUDE.md). Izmeri, poišči najpočasnejše korake in izbiro, izboljšaj izbiro
ali vzporednost brez izgube pokritosti. Veja `orodja/hitrejsi-related`.

## Prekrivanje: `tests/run.js` ni spremenjen

Orodje za izbiro testov (`tests/run.js`) spreminjajo odprti osnutki **#1507** (testi čez vse proge samo na progah spremembe), **#1541**
(vsa jedra, nadaljevanje po prekinitvi), **#1392** (po dva brskalniška testa hkrati na GitHubu) in **#1170** (menijski test v treh delih,
tudi `tests/browser/menu.test.mjs`). Po pravilu prekrivanja te datoteke tu niso spremenjene; ta veja doda samo meritev in orodje
`tools/related-pregled.js`, ki tabele iz `tests/run.js` bere, ne spreminja.

## Meritev (oblak, 4 jedra, svež `main` 3422e6f)

| Primer | Testov | Skupaj | Najdaljši koraki |
|---|---:|---:|---|
| `npm run test:related`, sveža veja brez sprememb | 0 | 0,5 s | — |
| sprememba ene proge (`--related --quiet --files js/tracks/kotor.js`) | 17 (17 zelenih) | **1250 s (20,8 min)** | `browser/menu` 1096 s, `browser/ljudje` 154 s, `rivals-n` 38 s, `grid` 31 s; ostalih 13 vozliščnih skupaj ~60 s |

Vozliščni testi (2 hkrati) so končani v ~2 min, ves preostali čas sta brskalniška testa **drug za drugim** (`TEST_BROWSER_JOBS` 1):
1096 + 154 = 1250 s = ves čas. Menijski test je v oblaku hitrejši od `SECS` (1096 proti 1374 s). Meritev »po« ni, ker koda ni spremenjena.

## Izbira: katere datoteke sprožijo katere teste

`node tools/related-pregled.js` (ocena iz `SECS` za GitHub, vse proge; v oblaku ~2–2,5× dlje; ocena = daljše od »brskalniški po vrsti« in
»vsi čez 2 procesa«):

| Datoteke | Število | Testov (mediana) | Ocena, mediana (min) | Največ (min) | Nad 20 min |
|---|---:|---:|---:|---:|---:|
| assets/* | 1056 | 1 | 1 | 23 | 152 |
| tools/* | 495 | 0 | 0 | 23 | 6 |
| docs/ (ostalo) | 425 | 0 | 0 | 8 | 0 |
| ostalo | 423 | 1 | 1 | 8 | 0 |
| tests/ (ostalo) | 254 | 1 | 1 | 44 | 4 |
| js/world-*.js | 221 | 7 | 63 | 72 | 221 |
| tests/browser/* | 187 | 2 | 2 | 56 | 7 |
| docs/proge/*.md | 121 | 3 | 2 | 5 | 0 |
| js/tracks/*.js | 115 | 17 | 26 | 31 | 115 |
| js/ (ostalo) | 87 | 4 | 2 | 79 | 14 |
| js/cars/*.js | 55 | 8 | 20 | 28 | 55 |
| js/missions/* | 34 | 6 | 2 | 25 | 1 |
| css/, *.html | 13 | 4 | 3 | 25 | 1 |
| **vse** | 3486 | 1 | 1 | 79 | 576 |

`node tools/related-pregled.js --testi`: 576 datotek ima oceno nad 20 min; skoraj vse zaradi petih brskalniških testov:

| Test | `SECS` | Datotek, ki ga izberejo | Zakaj ga izberejo | Odprti PR |
|---|---:|---:|---|---|
| `browser/menu.test.mjs` | 1374 s | 285 | vsaka `js/tracks/*.js`, `assets/maps/corner-*` (RELATED) | #1170 (3 deli) |
| `browser/world`, `world2`, `gfx`, `gfx2` | 830–1030 s | 224 | vsak `js/world-*.js` (del imena »world«), čez vse proge | #1507 (samo proge spremembe) |
| `browser/garage.test.mjs` + `deli.test.js` | 1021 + 484 s | 55 | vsak `js/cars/*.js` | — |

## Ugotovitve in priporočila

1. Na sveži veji brez sprememb `npm run test:related` izbere 0 testov (0,5 s). Čas je odvisen samo od izbire za spremenjene datoteke.
2. Pod 20 min je **mediana vseh datotek** (~1 min), nad oceno 20 min pa je **576 od 3486 datotek**: vse `js/world-*.js` (221, mediana
   ~63 min), vse `js/tracks/*.js` (115, ~26 min), vse `js/cars/*.js` (55, ~20 min) in 152 posnetkov ovinkov `assets/maps/corner-*`.
3. #1507 (PROGE) odpravi največji del: `world`/`gfx` na eni progi ~2 min namesto ~62 min (`PROGA_SECS`).
4. Menijski test je pri spremembi proge vedno izbran in sam traja 1096 s v oblaku (meritev zgoraj): sprememba ene proge je že zdaj nad
   20 min. Delitev #1170 sama ne skrajša časa, dokler brskalniški testi tečejo po eden; po #1170 je smiseln
   `TEST_BROWSER_JOBS=2 npm run test:related` (spremenljivka že obstaja, brez spremembe kode). Ni izmerjeno.
5. Za `js/cars/*.js` (`garage` + `deli`) ni odprtega PR; predlog za sejo, ki ima `tests/run.js`: ne naročam, samo zapisano.
6. Vrstni red združevanja: #1507 → #1541 → #1170; nato meritev »po« z `node tools/related-pregled.js` (brez zagona testov).
