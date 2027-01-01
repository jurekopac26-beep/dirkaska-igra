# Predaja koordinacije partyslo, 1. 1. 2027

**STANJE PARTYSLO**, 1. 1. 2027 ob 09.41 (prebrano vse do 09.41). Ta zapis je hkrati predaja in se osveži vsakih 15 minut.

**Združevanje in `main`: do 19.00 partyslo, ena seja.** Drugi računi naj na `zbirna/*` in `main` ne potiskajo. Ob 19.00 prevzame jure.kopac26.
- **`main`** = krog 16 (`9f1cafa6e3`). Krog testov 53098950367: 21 delov zelenih, en še teče; meja klicev na Spa (202 nad 199) ima novo referenco v krogu 17.
- **Krog 17, PR #2489** (`b14557aacb`): popravljeno vse znano rdeče (tekmeci se ne ponavljajo, meritev velikih vozil, test boksov), nov krog testov 53112059713 je v teku (1 del teče, 29 čaka na strežnik). Nato squash in most v krog 18.
- **Krog 18, `zbirna/krog18`** (`7f2b1901ce`): združeni krog 17, P23, P12, P29, P2h s P9 in P16; osvežitev golden 53112487499 teče za vse proge, pregled razlik sledi. Manjkajo testi crash, menu-2, menu-3 in parkirani avti (tečejo lokalno).
- **Krog 19, `zbirna/krog19`** (`7970d51c55`): na krogu 18 še Aguascalientes, Spa 2. krog, Monaco, Mã Pí Lèng 1. krog, Zürich 1. krog, Tapini 1. krog, N2, N3, N4, P2 (gumbi in okvirji šip), P7, P10, P22, P28. Povezani testi tečejo. Še dodati: #685 (seja uskladi vejo), P2j, P30, Table, P2c, Mã Pí Lèng 2. krog.

**Videz potrjen, gre v krog 19:** Aguascalientes (`84b269ac6c` in toplejša tla), Monaco 1. krog (`e9677c81fd`), Mã Pí Lèng 1. krog (`5bec6a2b6d`), Spa 2. krog (`e09459d30d`), okvirji šip in P2h (`021e0f8a53`), velika vozila #685 (`1935430ed9`), P28 (`8f18bd49a7`), P2j (`d32feadb9d`), P7, P22 (`3fde66f42c`; stari `ffad63ae9` ne), P30 (samo pas v meniju), N1 (do 15 m, redkejši gozd zadaj), N3 (`04cd9d751b`). Brez vpliva na videz: N4 (`a25e2a0eac`), P10.

**Potrjeno na novo:** Monaco, velika lasnica in zima (`9828a2a6ce`); Mã Pí Lèng, bližnje pobočje čisto in meglica globoko v kanjonu; Zürich 1. krog (`c6bed0692c`). Pikes 2. krog je potrjen, a pred `main` morajo biti tla še bolj zelena.

**Čaka na potrditev uporabnika (stran Odločitve):** 58 trki s predmeti in drevesi (P11); 60 Buriram 1. krog (`34100f22e8`); 61 Koror 2. krog (`039f70dd0f`); 62 Aguascalientes 3. krog (`61b70198b7`); 63 Zürich 2. krog (`40f2f70fa6`); 64 Biķernieki 1. krog (`85b07faa1a`); 65 redkejši gozd v izletni coni (N1, `3ab1c5c782`); 66 Chapman 2. krog (`bb0b952512`); 67 P6, manj oglišč pri enakem videzu (`51792e80a5`); 68 Tapini 2. krog (`80446adfe0`); 69 Mã Pí Lèng 2. krog (`78f3d1b170`); 70 Spa 3. krog (`502907cf20`, prej še popravek vijoličaste črte ob robu); 71 Aguascalientes, mehkejši robovi luž (`543f392159`); 72 vreme »Changing« med dirko (P30, `e0d07a1cfa`).

**Urnik (velja ta, prejšnje ure odpadejo):** polno delo brez ustavljanja, predaja ob 19.00. Vsaka seja na 15 minut potisne delo in v commit napiše, kaj še manjka. Združevanje ima prednost pred novimi nalogami. Ob 18.45 zapis, kaj je na `main` in kaj čaka.

**Prednost:** popravki, nato demo proge (chapman, monaco, pikes, pikesg, zurich, koror, tapini, spa, mapileng; več krogov grafike), nato 11 prog 1. kroga, Batangas, Bathurst in drugi krogi, nato motorji (največ 3 avti na sejo).

**Nova naloga pri P11 (v delu):** večja drevesa ustavijo avto, manjša drevesa in vsi manjši predmeti ob progi (klopi, znaki, reklame, table) se podrejo.

**Čakajo na začetek:** dades, envalira, gudauri (naročene, še niso stekle), nato hafit, hakone, hiva, isalo. Cusco in ghoufi tečeta. P31 (vremenski urniki za 7 prog, potrjeni) po P30. Table (`b1d910ec7f`): napis START še povečati, nato v krog 19.

**Znano:** `fleet-2` (hudournik, odbijač in kolesa) 2 od 38 rdeča pri P7, verjetno zaradi P1; preverja se na krogu 17, popravek na `testi/fleet2-0101`. perf `spa101` 270 klicev ob meji 265 na krogu 17; `zatikanje-dirka` je rdeč že na izhodišču. Nenaloženo delo imajo še seje za santoantao, kildare, katu, trke in rastje; ostanejo odprte.

Seznam nalog, vej in datotek: `seznam.md` na tej veji.

