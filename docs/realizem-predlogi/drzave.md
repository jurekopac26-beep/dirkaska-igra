# Paket države: skupni cestni elementi po državah (predlogi)

Naloga: Matej 4. 12. 2026 (»najdi kaj bi lahko dodali našim progam, da bodo čim bolj podobne pravim«), koordinacija jure.kopac26. **Samo raziskava in predlogi, koda igre ni spremenjena.** Matej izbere, koda gre v posebne seje.

## Na kratko

- Na `main` je **67 prog iz 66 držav**, ki niso zamrznjene. 46 prog s `test: true` ali `pending: true` je preskočenih (seznam spodaj).
- Igra že ima tri ločene »pakete«, vsak pokriva samo del:
  1. `CRTE` v `js/world-cesta.js`: barve črt po državah (22 držav, ostale dobijo privzete bele črte). Po njej riše samo Livorno.
  2. `PL_LOOK` v `js/world-prelaz.js` ter `chev`, `warn` in `rail` v `world-llogara.js`, `world-trebevic.js`, `world-medeu.js`, `world-chamarel.js`, `world-portomoniz.js`, `world-hafit.js` in `world-kudowa.js`: barve smernih tabel, oblika opozorilnih znakov in vrsta ograje, za vsako progo posebej. **Oblika znakov je povsod `'tri'`**, rumenega romba igra nima.
  3. `OB` v `js/world.js`: krajevne table, omejitve, smerne table, smerniki in svetilke po `reg` (samo `SI` in `FI`), uporabljen samo na zamrznjenih progah (Vršič, Medvode, Ouninpohja).
- **Predlog:** en podatkovni paket države `js/data/drzave.js`, ki te tri združi in doda manjkajoče: obliko in barvo opozorilnih znakov, smernike, kilometrske kamne, vrsto ograje, drogove in odtenek asfalta. Proge iste države ga dobijo samodejno (država iz imena »Kraj, Država«, kot `CRTE` že dela).
- **Ne podvaja:** #657 (Realizem E) v `docs/realizem/paket-e.md` načrtuje »komplete predmetov po državah« (ograje, smerniki, drogovi). Ta paket je njihov **podatkovni del**: E riše, paket pove kaj in v kateri barvi. Obcestje skupin A–C (#1532, #1537, #1540) postavlja znake in robnike iz OSM za vsako progo; paket jim da barve in obliko države.
- **Vira v tej seji ni bilo mogoče odpreti:** `en.wikipedia.org` in zrcala so v omrežju seje zavrnjena (403 / ENOTFOUND), deloval je samo iskalnik. Zato ima vsaka vrstica oceno: **Z** = zanesljivo (splošno znano pravilo Dunajske konvencije ali MUTCD in uradni vir), **P** = preveriti v navedenem viru, preden gre v kodo. Seja s kodo mora odpreti vir in ga citirati v komentarju (kot `CRTE`).

## Predlog: `js/data/drzave.js`

```js
// ena vrstica na državo; manjkajoče polje = privzeto (Dunajska konvencija, desni promet)
'Peru': {
  promet: 'D',                                   // L / D (zdaj LEVO v world-cesta.js in def.leftHand)
  opozorilo: { oblika: 'romb', ozadje: 'rumena', rob: 'crna' },   // ali 'trikotnik' z rdečim robom in belim/rumenim ozadjem
  smerna: ['#1c1c1c', '#f2d21a'],                // puščice v ovinku (zdaj PL_LOOK.chev)
  crte: { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true },   // (zdaj CRTE, se preseli)
  ograja: 'jeklena',                             // jeklena | jeklena-bela | beton | beton-crno-bel | kamen
  smernik: { telo: 'bela', trak: 'crna', levo: 'bela', desno: 'bela' },   // barve odsevnikov
  km: { oblika: 'kamen', glava: 'rumena' },      // kamen | tabla | brez
  drog: 'beton',                                 // les | beton | jeklo
  asfalt: 0,                                     // odtenek: −1 temnejši, 0, +1 svetlejši, zbledel
  vir: ['https://...'],                          // obvezno
},
```

- **Bralci:** `World.cesta.crte` (namesto `CRTE`), `PL_LOOK[theme]` in svetovi posameznih prog (`chev`, `warn`, `rail`, ki ostanejo samo kot izjema proge), `obAtlas` v `js/world.js` (`reg` → država).
- **Grafika:** znaki in table so v obstoječem atlasu (`obAtlas`, 1024 × 1024), smerniki in kamni kot primerki v obstoječih kosih sveta (barve oglišč). **0 novih klicev risanja**, do ~2–5 tisoč oglišč na progo (kamen na 100 m, smernik na 50 m, ~4 km). Meje 300 klicev in 900 tisoč oglišč (`tests/golden/perf.json`) se ne premaknejo.
- **Kamera za avtom** vidi ~60 m ob cesti: opozorilni znaki, smerniki, ograje in robne črte so točno to, kar se vidi. Kilometrski kamni so majhni, zato manj vidni.
- **Dirkališča** (krogi s FIA opremo: robniki, gume, ograje) se po državi skoraj ne razlikujejo. Paket velja samo za stranske ceste (#657), dovoze in javne ceste na progi (Bathurst, Hakone, Livorno, Nürburg, Spa, Montréal, mestne proge).
- **Cena paketa:** tabela in branje v `crte`: **malo** (1 seja, Sonnet/Opus, brez slik). Priklop v `PL_LOOK`, `obAtlas` in svetove prog: **srednje** (2–3 seje, slike prej in potem, ker se vidi). Novi predmeti (kamni, smerniki po državi): **srednje** (2 seji).

## Kar sem našel med pregledom (napake, ki jih paket popravi)

1. **Rumeni romb manjka:** Koror (Palau) ima v `PL_LOOK` `warn: 'tri'`, `CRTE` pa zanj pravi »ameriške oznake«. V ZDA, Kanadi, Latinski Ameriki, Avstraliji, na Japonskem, Irskem in v jugovzhodni Aziji so opozorilni znaki rumeni rombi. Prizadete odprte ceste: Pikes Peak, Rio do Rastro, Los Caracoles, Cusco, Ujarrás, Portobelo, Koror, Ella (P), Tapini, Hakone (javna cesta), Bathurst (javna cesta).
2. **Sredinska črta je bela, kjer bi morala biti rumena:** Peru, Kostarika, Panama, Južna Koreja, Mehika, Argentina, Salvador manjkajo v `CRTE` in dobijo privzeto belo. V Ameriki (MUTCD in SIECA) in Koreji ločuje smeri rumena črta. Odprte ceste: Cusco, Ujarrás, Portobelo, Seul.
3. **`LEVO` nima Mavricija:** Chamarel ima `def.leftHand: true`, zato vožnja ni prizadeta, nabor `LEVO` pa je nepopoln (stranske ceste po njem izbirajo pas).
4. **Hakone in Tapini nimata `def.leftHand`:** država je v `LEVO`, zato stranske ceste delujejo. Preveriti, ali promet (način `traffic`) bere `def.leftHand` ali `LEVO`; to je vprašanje za sejo s kodo, ne sprememba fizike.

## Tabela po državah

Okrajšave: **T** = bel trikotnik z rdečim robom (Dunajska konvencija), **TR** = trikotnik z rumenim ozadjem in rdečim robom, **R** = rumen romb s črnim robom, **D/L** = desni/levi promet. »Ima« = kar igra že riše. Cena: malo / srednje / veliko. Z/P = zanesljivost (glej zgoraj).

| Država | Proge | Kaj manjka (pravilo države) | Cena | Z/P |
|---|---|---|---|---|
| Albanija | Llogara | ima T, smerne table, jekleno ograjo; manjka vrstica v `CRTE` (bele črte), smerniki bel stebriček s črnim trakom | malo | P |
| Alžirija | Ghoufi | T (francoski vzor), bele črte; kilometrski kamen bel z rdečo glavo (nacionalna cesta, francoski vzor) | srednje | P |
| Andora | Envalira | ledeni krog: samo okolica; T, bele črte | malo | Z |
| Angola | Luanda | mestna proga: T (portugalski vzor), D; betonske ločilne ograje že ima | malo | Z |
| Argentina | Río Hondo | dirkališče; mešano R in T, rumena sredinska črta na dovozih | malo | P |
| Armenija | Tatev | T (GOST, postsovjetsko), bele črte, betonski parapet bel s črnimi polji, smernik bel s črnim trakom, km tabla na stebričku | srednje | P |
| Avstralija | Bathurst | javna cesta Mount Panorama: R, L, smerniki beli z rdečim odsevnikom levo in belim desno | srednje | Z |
| Avstrija | Štajerska | dirkališče; T, smernik bel s črnim trakom | malo | Z |
| Bahrajn | Sakhir | dirkališče; T | malo | Z |
| Belgija | Spa | dirkališče na delu javnih cest; T, bele črte (`CRTE` ima) | malo | Z |
| BiH | Trebević | ima T, jekleno ograjo; manjka `CRTE` (bele), smernik | malo | P |
| Brazilija | Rio do Rastro | **R namesto T**; rumena sredinska (`CRTE` ima); betonski parapeti »New Jersey« na serpentinah | malo | Z |
| Butan | Isuna | L; T (indijski vzor), rumeno-črni kamni ob robu, km kamen | srednje | P |
| Češka | Sosnová | dirkališče; T | malo | Z |
| Čile | Los Caracoles | **R namesto T**; rumena sredinska (`CRTE` ima), jeklena ograja | malo | Z |
| Črna gora | Kotor | ima kamniti zidek; T, `CRTE` (bele) | malo | P |
| Danska | Silkeborg | dirkališče; T | malo | Z |
| Fidži | Savusavu | L; oblika znakov **ni potrjena** (vir: Traffic Act Cap 176, PacLII) | malo | P |
| Filipini | Batangas | dirkališče; mešano T in R (avtoceste R) | malo | P |
| Finska | Koli, Harju | TR (rumeno ozadje); `OB.reg 'FI'` že zna barve (modre table, rumene omejitve), uporabi ga na Koliju; snežni količki oranžni (ima) | malo | Z |
| Francija | Izoard | ima T in številke serpentin; **robna črta je na podeželju prekinjena** (T'3), km kamen bel z **rumeno** glavo (departmajska cesta D902) | srednje | Z |
| Gruzija | Gudauri | T, bele črte, betonski parapet bel s črnimi polji, km tabla | srednje | P |
| Indija | Killar | L; T; makadam brez črt (ima); km kamen z glavo po razredu ceste | srednje | P |
| Indonezija | Lombok | dirkališče; R, L | malo | P |
| Irska | Kildare | dirkališče; R (Irska ima rumene rombe), L | malo | Z |
| Italija | Livorno | `CRTE` popolna; km kamen (cippo), T | malo | Z |
| Japonska | Hakone | javna cesta: **R**, L, **bele jeklene ograje** (ima), oranžni krogi odsevnikov na drogovih | srednje | Z |
| Južna Afrika | Chapman's Peak | ima rumene robne črte (`CRTE`), kamnite zidke; T, L | malo | Z |
| Južna Koreja | Seul | **rumena sredinska** (manjka v `CRTE`), TR (rumeno ozadje, rdeč rob) | malo | P |
| Kanada | Montréal | otoške ceste: R, rumena sredinska (`CRTE` ima) | malo | Z |
| Katar | Lusail | dirkališče; T | malo | Z |
| Kazahstan | Medeu | ima T, jekleno ograjo; betonski parapet bel s črnimi polji, smernik bel s črnim trakom, km tabla | srednje | P |
| Kenija | Mombasa | mestna proga, L; T | malo | Z |
| Kitajska | Tianmen | ima rumeno sredinsko; **TR: rumen trikotnik s črnim robom**, betonski parapeti, km kamen | srednje | Z |
| Kostarika | Ujarrás | **R**, **rumena sredinska** (manjka v `CRTE`) | malo | Z |
| Latvija | Biķernieki | dirkališče; T | malo | Z |
| Madagaskar | Isalo | T (francoski vzor), D; km kamen bel z rdečo glavo (RN7) | srednje | P |
| Malezija | Sepang | dirkališče; R, L | malo | P |
| Mavricij | Chamarel | ima L in jekleno ograjo; T (britanski vzor), dodaj Mavricij v `LEVO` | malo | P |
| Mehika | Aguascalientes | dirkališče; R, rumena sredinska na dovozih | malo | Z |
| Nemčija | Nürburg | javna cesta s cestnino: T, smernik bel s črnim trakom (pravokotni odsevnik desno, dva kroga levo) | srednje | P |
| Nizozemska | Zandvoort | dirkališče; T | malo | Z |
| Palau | Koror | **R namesto T** (`CRTE` že pravi »ameriške oznake«) | malo | P |
| Panama | Portobelo | **R**, **rumena sredinska** (manjka v `CRTE`) | malo | Z |
| Papua Nova Gvineja | Tapini | R (avstralski vzor), L | malo | P |
| Peru | Cusco | **R**, **rumena sredinska** (manjka v `CRTE`) | malo | Z |
| Portugalska | Porto Moniz | ima T, jekleno ograjo; km kamen, bele črte v `CRTE` | malo | Z |
| Romunija | Bâlea | ima T, rdeče-bele smerne table; km kamen bel z rdečo glavo (DN7C), smernik | srednje | P |
| Rusija | Katu-Jaryk | makadam; T, betonski parapet bel s črnimi polji (ima), km tabla | malo | Z |
| Salvador | Quezaltepeque | dirkališče; R | malo | P |
| Samoa | Vaoala | L od 2009; oblika znakov **ni potrjena** (vir: Samoa National Road Code, LTA) | malo | P |
| Slovaška | Krásna Hôrka | T, bele črte, smernik bel s črnim trakom, km tabla | srednje | Z |
| Španija | Sa Calobra | ima kamnite zidke; T, km kamen (hito), bele črte | malo | Z |
| Sveta Lucija | Canaries | ima L in bele črte; oblika znakov **ni potrjena** | malo | P |
| Šrilanka | Ella | L; **R** po enem viru (vodnik za izpit; potrditi v »Manual on Traffic Control Devices«); km kamen | malo | P |
| Švedska | Kågeröd | dirkališče; TR (rumeno ozadje) | malo | Z |
| Švica | Furka | ima T, črne smerne table, km kamen (staro, ima); smernik bel s črnim trakom | malo | Z |
| Tajska | Buriram | dirkališče; R, L | malo | P |
| Tanzanija | Ngorongoro | L, T; makadamski rob, rdeča prst | malo | Z |
| Tunizija | El Jem | mestna proga; T | malo | Z |
| Turčija | Tuzla | dirkališče; T | malo | Z |
| Uganda | Kanaba | ima rumene robne (`CRTE`), T, L | malo | Z |
| Uzbekistan | Hiva | mestna proga; T | malo | Z |
| Vietnam | Mã Pí Lèng | ima rumeno sredinsko, rdeče-bele bloke; **TR** (QCVN 41: rumeno ozadje, rdeč rob), km kamen bel z rdečo glavo (nacionalna cesta QL4C) | srednje | P |
| Wales | Pembrey | dirkališče; T, L | malo | Z |
| ZDA | Pikes Peak (2) | **R namesto T**, rumena sredinska (`CRTE` ima), km tabla zelena (»mile marker«) | malo | Z |
| Zelenortski otoki | Santo Antão | T (portugalski vzor), tlakovana cesta iz kamna | malo | P |

## Preskočene proge (zamrznjene)

`test: true` ali `pending: true`, po `CLAUDE.md` se ne spreminjajo: baldy, bangsaen, beartooth, bigsur, cpalace, dades, detroit, espinazo, gora, gozd, greatalpine, grom, hafit, haivan, hotham, irishtown, iroha, jezero, kudowa, london, longford, longyearbyen, marrakesh, maunakea, medvode, moki, monaco, monterey, mountbuller, mulholland, newcastle, ouninpohja, palomar, rio, riverside, riviera, sani, sogeri, suzuka, toronto, toskana, townsville, troisrivieres, uncompahgre, vrsic, zurich. Ko pridejo na `main`, dobijo paket svoje države brez dodatnega dela.

## Top 5

1. **Rumeni romb** (`opozorilo.oblika: 'romb'` v `obAtlas` in `PL_LOOK`): 11 odprtih cest v Ameriki, Oceaniji in na Japonskem dobi pravo obliko. Ena nova oblika v obstoječem atlasu, 0 klicev, 0 oglišč. **Cena: malo.** Najbolj viden popravek.
2. **Manjkajoče vrstice v `CRTE`** (Peru, Kostarika, Panama, Južna Koreja, Mehika, Argentina, Salvador z rumeno sredinsko črto; Albanija, BiH, Črna gora, Slovaška in druge z belo): popravi sredinsko črto na Cuscu, Ujarrásu, Portobelu in Seulu. **Cena: malo.**
3. **`js/data/drzave.js` kot en vir** za `CRTE`, `PL_LOOK.chev/warn/rail` in `OB.reg`, s poljem `vir` v vsaki vrstici; nova proga dobi videz države sama. **Cena: srednje** (2–3 seje, slike prej in potem).
4. **Smerniki po državah** (bel stebriček s črnim trakom v Evropi, rdeč odsevnik levo v Avstraliji in na levem prometu, oranžni krogi na Japonskem) kot primerki v obstoječih kosih. **Cena: srednje.** Vidni ob vsakem ovinku.
5. **Postsovjetski betonski parapeti, bele s črnimi polji** (Tatev, Gudauri, Medeu, Katu) in **kilometrski kamni** z barvo glave po razredu ceste (Izoard rumena, Bâlea, Mã Pí Lèng, Isalo rdeča). **Cena: srednje.**

Za vse: pred kodo odpreti vir pri vrsticah **P** (Wikipedija mora biti v omrežju seje dovoljena ali vir prebran drugje); znaki brez napisov in znamk, samo oblike in barve.

## Viri (odprti; v tej seji niso bili odprti, razen iskalnih zadetkov)

- Dunajska konvencija o prometnih znakih in signalizaciji (1968), UNECE: https://unece.org/transport/road-traffic-and-road-signs-and-signals-agreements-and-conventions
- Pregled opozorilnih znakov po državah: https://en.wikipedia.org/wiki/Warning_sign ; https://en.wikipedia.org/wiki/Comparison_of_MUTCD-influenced_traffic_signs ; https://commons.wikimedia.org/wiki/File:Road_Warning_signs_around_the_World.svg
- Po državah: https://en.wikipedia.org/wiki/Traffic_signs_by_country (povezave na »Road signs in …«), npr. https://en.wikipedia.org/wiki/Road_signs_in_Sri_Lanka , https://en.wikipedia.org/wiki/Road_signs_in_Mauritius , https://en.wikipedia.org/wiki/Road_signs_in_Japan , https://en.wikipedia.org/wiki/Road_signs_in_France , https://en.wikipedia.org/wiki/Road_signs_in_Vietnam , https://en.wikipedia.org/wiki/Road_signs_in_China , https://en.wikipedia.org/wiki/Road_signs_in_Russia , https://en.wikipedia.org/wiki/Road_signs_in_the_Republic_of_Ireland
- Talne oznake: https://en.wikipedia.org/wiki/Road_surface_marking ; levi in desni promet: https://en.wikipedia.org/wiki/Left-_and_right-hand_traffic
- Uradni: Samoa National Road Code (LTA): https://lta.gov.ws/wp-content/uploads/2023/12/SAMOA-NATIONAL-ROAD-CODE.pdf ; Fidži, Traffic Act Cap 176 (PacLII): https://paclii.org/fj/legis/consol_act/tap2128 ; Avstralija (opozorilni znaki, Queensland): https://www.qld.gov.au/transport/safety/signs/warning ; ZDA MUTCD: https://mutcd.fhwa.dot.gov/
- OSM wiki (oznake za postavitev iz podatkov): https://wiki.openstreetmap.org/wiki/Key:traffic_sign , https://wiki.openstreetmap.org/wiki/Tag:highway%3Dmilestone , https://wiki.openstreetmap.org/wiki/Key:barrier
