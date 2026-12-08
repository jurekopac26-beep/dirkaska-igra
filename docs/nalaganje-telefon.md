# Nalaganje prog na telefonu (O-1-31, točka 6)

Odločitev Mateja 2. 12. 2026 (O-1-31, točka 6): izmeri čas prvega nalaganja vsake proge na `main` na telefonu (od izbire proge do prve sličice dirke); najpočasnejšim progam uvedi kasnejše nalaganje podatkov, grafika ostane enaka.

## Na kratko

- Meritev: `main` 00fe8eb4, 2. 12. 2026, vseh 77 prog (tudi zamrznjene, samo merjene), brez napak. Mediana 5,7 s; 47 prog nad 5 s, 13 nad 10 s.
- Skoraj ves čas je **gradnja sveta** (`World.build`, 75–95 %); senčilniki 0,3–1,4 s, postavitev dirke in prva sličica 1–2,5 s. Omrežje (počasni 4G) ni ozko grlo: podatki prog so majhni, slike in zvoki se nalagajo vzporedno.
- Popravek v tej veji: **Livorno** (najpočasnejša nezamrznjena), na telefonu 17,8 s → 10,9 s; razdalja do obale (`seaD` v `js/world-livorno.js`) hitrejša, rezultat enak bit za bitom; glej spodaj.
- **Kasnejše nalaganje podatkov** (3. 12.): 12 prog z lastno datoteko podatkov okolice (`js/data/<tema>.js`: montreal, livorno, london, seoul, hakone, zurich, luanda, mombasa, isalo, portobelo, eljem, hiva; skupaj 1,63 MB; 8. 12. še livingstone, atimpoku, hinboun, 0,19 MB, #788: 15 prog) teh podatkov ne naloži več ob zagonu igre, ampak šele ob izbiri proge (`js/nalozi-podatke.js`, `ensureTrack` v `js/game.js`; ob zagonu na taki progi pred prvo gradnjo sveta). Telefon ob odprtju igre ne prenese in ne prevede 1,63 MB, ki jih večina dirk ne rabi. Svet je enak: graditelj bere podatke šele v `World.ext[tema]`. Test: `node tests/browser/nalozi-podatke.test.mjs` (telefonski profil 844 × 390). Nova proga s svojimi podatki: v `index.html` `<link rel="x-lazy-script" data-tema="<tema>" href="js/data/<tema>.js">` namesto `<script>`.
- Kasnejša *gradnja* zanimivosti, daljnega terena in okrasja po startu **ni uvedena**: `finish` v `js/world.js` (sence AO na robovih, `aoWorld`) gre čez vse mreže sveta, zato bi gradnja dela sveta po startu spremenila sence ob cesti; grafika ne bi bila ista. Namesto tega pospešitve, ki dajo isti izid.
- Pikes in Pikes G: vnaprejšnji izračun dela zbirna veja #758 (biketraveler), tu nedotaknjeni. #758 v koraku 9 načrtuje tudi Livorno in Nürburgring (samo načrt); Hakone in Lombok v #758 nista; Katu je (`ktNear`, `ktHx`, glej spodaj).
- **Medvode** (25,6 s, najpočasnejša) je zamrznjena (`pending: true`): samo izmerjena.

## Kako je merjeno

`node tools/nalaganje-telefon.mjs [--cpu 4] [--net slow4g|none] [--samo a,b] [--out f.json] [--from f.json]`: Chromium (Playwright), zaslon 844 × 390, dotik, procesor upočasnjen 4× (CDP), omrežje počasni 4G (1,47 Mbit/s, 562,5 ms), 2D platna na procesorju, kakovost Normalna, detajli Srednji. Vsaka proga v svežem zavihku (prvo nalaganje). Ura teče od Start v meniju do prve sličice dirke te proge. Številke so primerjalne (procesor strežnika, upočasnjen), ne čas določenega telefona; ena meritev na progo, razlike do ~10 % so šum.

## Livorno: pred in po

`seaD` (predznačena razdalja do obale, kliče se ~612 tisoč krat med gradnjo terena, morja in obrežja): celice mreže v gostem polju namesto nizov kot ključev, odseki obale v `Float64Array`, odsek se preskoči po kvadratu razdalje, preden se izračuna `Math.hypot`. Isti odseki, isti vrstni red, ista formula za najbližjega: preverjeno s staro funkcijo ob vsakem klicu (0 razlik v 611 931 klicih, `Object.is`). Slike `tools/shot.mjs livorno --m 0,1500,3000 --pokonci --lezece --pred HEAD`: vseh 6 parov enakih bajt za bajtom.

Na telefonu (isti postopek, 3 meritve vsake različice zapored, ista naprava; stara iz commita c27cb9f4 prek `GAME_ROOT`):

| Livorno | izbira → prva sličica | svet (World.build) |
|---|---|---|
| pred | 17,9 s · 17,5 s · 18,0 s | 15,6 s · 15,3 s · 15,6 s |
| po | 11,0 s · 10,8 s · 10,8 s | 8,8 s · 8,6 s · 8,5 s |

Prvo nalaganje Livorna je krajše za ~7 s (~40 %). V celotni meritvi spodaj ima Livorno 23,0 s: tisto je bila ena meritev ob drugem delu na isti napravi; za primerjavo veljajo zgornje, merjene zaporedoma.

## Vse proge (`main` 00fe8eb4, pred popravkom)

| proga | izbira → prva sličica | svet (World.build) | senčilniki | ostalo |
|---|---|---|---|---|
| `medvode` | 25,6 s | 24,0 s | 0,6 s | 0,9 s |
| `livorno` | 23,0 s | 20,0 s | 0,5 s | 2,5 s |
| `nring` | 20,2 s | 16,9 s | 1,2 s | 2,1 s |
| `pikes` | 18,8 s | 16,2 s | 1,4 s | 1,2 s |
| `pikesg` | 17,4 s | 15,3 s | 1,0 s | 1,1 s |
| `hakone` | 15,3 s | 12,7 s | 0,7 s | 1,9 s |
| `katu` | 14,7 s | 13,2 s | 0,7 s | 0,8 s |
| `lombok` | 13,3 s | 11,0 s | 0,6 s | 1,7 s |
| `caracoles` | 12,2 s | 10,2 s | 0,7 s | 1,3 s |
| `chapman` | 12,0 s | 10,2 s | 0,6 s | 1,2 s |
| `spa` | 11,1 s | 9,0 s | 0,7 s | 1,4 s |
| `montreal` | 10,4 s | 8,0 s | 0,6 s | 1,8 s |
| `rbring` | 10,1 s | 7,5 s | 0,9 s | 1,7 s |
| `sepang` | 9,8 s | 7,8 s | 0,6 s | 1,4 s |
| `bathurst` | 9,3 s | 7,2 s | 0,7 s | 1,4 s |
| `tuzla` | 9,1 s | 6,9 s | 0,6 s | 1,6 s |
| `harju` | 8,5 s | 7,3 s | 0,5 s | 0,7 s |
| `medeu` | 8,4 s | 6,9 s | 0,5 s | 1,0 s |
| `killar` | 8,4 s | 7,0 s | 0,5 s | 0,9 s |
| `bikernieki` | 8,0 s | 5,8 s | 0,6 s | 1,6 s |
| `gudauri` | 7,8 s | 6,4 s | 0,4 s | 1,0 s |
| `zandvoort` | 7,7 s | 5,4 s | 0,7 s | 1,6 s |
| `buriram` | 7,7 s | 5,5 s | 0,6 s | 1,6 s |
| `sakhir` | 7,4 s | 5,5 s | 0,7 s | 1,2 s |
| `sacalobra` | 7,3 s | 5,3 s | 0,5 s | 1,5 s |
| `lusail` | 7,3 s | 5,2 s | 0,7 s | 1,4 s |
| `kudowa` | 6,7 s | 5,3 s | 0,5 s | 1,0 s |
| `rastro` | 6,6 s | 5,0 s | 0,5 s | 1,1 s |
| `santoantao` | 6,6 s | 4,9 s | 0,4 s | 1,3 s |
| `luanda` | 6,5 s | 5,4 s | 0,3 s | 0,8 s |
| `portomoniz` | 6,3 s | 4,8 s | 0,4 s | 1,1 s |
| `ella` | 6,2 s | 4,5 s | 0,4 s | 1,3 s |
| `riohondo` | 6,2 s | 4,0 s | 0,7 s | 1,5 s |
| `furka` | 6,1 s | 4,6 s | 0,4 s | 1,1 s |
| `llogara` | 6,1 s | 4,4 s | 0,5 s | 1,2 s |
| `koror` | 6,0 s | 4,8 s | 0,3 s | 0,8 s |
| `izoard` | 5,8 s | 4,4 s | 0,5 s | 0,9 s |
| `pembrey` | 5,8 s | 3,5 s | 0,6 s | 1,7 s |
| `kotor` | 5,7 s | 4,3 s | 0,4 s | 1,0 s |
| `balea` | 5,6 s | 4,1 s | 0,4 s | 1,1 s |
| `tianmen` | 5,5 s | 3,8 s | 0,5 s | 1,2 s |
| `silkeborg` | 5,5 s | 3,1 s | 0,7 s | 1,7 s |
| `kagerod` | 5,5 s | 3,1 s | 0,7 s | 1,7 s |
| `mombasa` | 5,5 s | 4,4 s | 0,3 s | 0,8 s |
| `canaries` | 5,4 s | 4,3 s | 0,3 s | 0,8 s |
| `kanaba` | 5,4 s | 4,1 s | 0,4 s | 0,8 s |
| `batangas` | 5,3 s | 3,6 s | 0,6 s | 1,2 s |
| `sosnova` | 5,0 s | 3,0 s | 0,6 s | 1,4 s |
| `ngorongoro` | 4,8 s | 3,4 s | 0,4 s | 1,0 s |
| `tatev` | 4,7 s | 3,3 s | 0,4 s | 1,0 s |
| `quezaltepeque` | 4,6 s | 2,7 s | 0,6 s | 1,3 s |
| `cpalace` | 4,5 s | 2,7 s | 0,6 s | 1,3 s |
| `aguascalientes` | 4,5 s | 3,0 s | 0,5 s | 1,1 s |
| `chamarel` | 4,5 s | 3,2 s | 0,4 s | 0,9 s |
| `trebevic` | 4,3 s | 2,9 s | 0,5 s | 0,9 s |
| `irishtown` | 4,3 s | 3,0 s | 0,4 s | 0,9 s |
| `savusavu` | 4,2 s | 3,1 s | 0,4 s | 0,8 s |
| `marrakesh` | 4,2 s | 2,8 s | 0,3 s | 1,0 s |
| `kildare` | 4,1 s | 2,2 s | 0,5 s | 1,4 s |
| `portobelo` | 3,9 s | 2,9 s | 0,2 s | 0,8 s |
| `seoul` | 3,8 s | 2,5 s | 0,3 s | 1,0 s |
| `hafit` | 3,7 s | 2,6 s | 0,4 s | 0,8 s |
| `isalo` | 3,7 s | 2,5 s | 0,3 s | 0,9 s |
| `isuna` | 3,3 s | 2,1 s | 0,3 s | 0,8 s |
| `dades` | 3,2 s | 1,9 s | 0,4 s | 1,0 s |
| `vaoala` | 2,9 s | 1,9 s | 0,3 s | 0,7 s |
| `eljem` | 2,8 s | 1,8 s | 0,2 s | 0,8 s |
| `koli` | 2,7 s | 1,5 s | 0,3 s | 0,9 s |
| `krasnahorka` | 2,5 s | 1,4 s | 0,3 s | 0,8 s |
| `hiva` | 2,4 s | 1,3 s | 0,2 s | 0,9 s |
| `ujarras` | 2,4 s | 1,3 s | 0,3 s | 0,8 s |
| `london` | 2,3 s | 1,2 s | 0,3 s | 0,9 s |
| `cusco` | 2,2 s | 0,9 s | 0,4 s | 0,9 s |
| `mapileng` | 2,2 s | 1,1 s | 0,3 s | 0,7 s |
| `envalira` | 2,2 s | 0,7 s | 0,3 s | 1,2 s |
| `ghoufi` | 2,1 s | 1,0 s | 0,3 s | 0,8 s |
| `tapini` | 1,2 s | 0,5 s | 0,2 s | 0,5 s |

## Kandidati za naprej (isti izid, brez spremembe grafike)

- `nrNear` v `js/world.js` (najbližja točka proge; pri Livornu največji preostali del): `js/world.js` spreminja #758 (iskanje najbližje), zato tu ne.
- Lombok: ~0,6 s (brez upočasnitve) v `THREE.Raycaster` v `js/world-ljudje.js` (prostor za gledalce); datoteka je skupna vsem progam.
- Nürburgring, Hakone: čas razpršen po mnogih gradnikih, brez ene vroče funkcije.

## Preostale proge nad 10 s: profil gradnje sveta (2. 12., brez sprememb kode)

Profil CPU (brez upočasnitve, od »Start« do prve sličice; skupaj / `World.build`) za 9 nezamrznjenih prog nad 10 s. Pri nobeni koda ni spremenjena: datoteko sveta vsake spreminja odprti PR drugega računa (#608 Trki pri vseh razen `lombok`, #758 Hitro nalaganje pri šestih), `lombok` in `hakone` sta v dodelavah (#1100, #1255).

| Proga | ms | Kje je čas | Stanje |
|---|---|---|---|
| `katu` | 4412 / 3781 | `world-katu.js` 47 %: `ktHx` 695 ms, `ktNear` 599 ms | oboje že pospeši #758 (`ktPackCells`, `ktPadGrid`) |
| `caracoles` | 3606 / 2879 | `world-caracoles.js` 20 % (`caGH`, `caNear`), `vrNear` 318 ms | #758 (`caNearLt`, `caNearDd`) |
| `chapman` | 3641 / 2816 | `world-chapman.js` 25 % (`chGH` 213 ms, `chGround`), `vrNear` 187 ms | #758 (`chGround` bere mrežo neposredno) |
| `montreal` | 3422 / 2389 | `world-montreal.js` 22 % (`mtGroundMesh` 201 ms), senčilniki 478 ms | #758 |
| `hakone` | 4723 / 3669 | `world-vrsic.js` 20 % (`vrNear` 585 ms), `world.js` 26 % | skupna datoteka zamrznjene proge; #862, #783, #1018, #1132 |
| `nring` | 6069 / 4590 | `world.js` 43 % (`nrNear` 631 ms, `tri` 401 ms) | `js/world.js`: #758 |
| `lombok` | 4849 / 3477 | `THREE.Raycaster` iz `world-ljudje.js` ~1,5 s | skupna datoteka: #758, #668, #713 |
| `spa` | 3739 / 2503 | senčilniki 569 ms, `world.js` 23 %, `world-spa.js` 10 % | #758 |
| `rbring` | 3587 / 2310 | senčilniki 519 ms, `world.js` 20 %, `world-ljudje.js` 13 % | #758 |

Sklep: vroče funkcije teh prog že pospešuje #758; po njegovi združitvi meritev ponovi (`node tools/nalaganje-telefon.mjs --samo katu,caracoles,chapman,montreal,hakone,nring,lombok,spa,rbring`). Ostane `vrNear` v `js/world-vrsic.js` (`hakone`, `caracoles`, `chapman`), ki ga #758 ne spreminja.
