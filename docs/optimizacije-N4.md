# Optimizacije prog iz #2063: kaj je že v igri in kaj še manjka (N4)

Lastnik: partyslo

**Naloga:** iz PR #2063 (veja `zbirna/svezenj-p2-skupna-koda`) prenesti optimizacije šestnajstih prog, a samo tisto, kar v `zbirna/krog16` še manjka in kar v meritvi res pomaga. Videz se ne sme spremeniti.

## Na kratko
- Skoraj vse iz #2063 je v `zbirna/krog16` že narejeno, v enaki ali drugačni obliki.
- `krog16` ima v primerjavi s stanjem, iz katerega je izhajal #2063, v povprečju manj klicev na 16 od 18 prog in manj oglišč na 13 od 18 (razpredelnica spodaj). Vse proge so znotraj meja (okoli 300 klicev risanja, okoli 900 tisoč oglišč).
- Kar je še manjkalo, sem prenesel in izmeril na petih progah. Slike so enake, klicev in oglišč pa ni nič manj, zato ni v kodi nobenega od teh prenosov.
- **Dodano, česar v #2063 ni:** na Sosnovi se sence ograje rišejo po 144 m skupaj. Na VISOKI in SREDNJI je to povprečno 22 klicev manj na sliko (161 → 139), na NIZKI 6 (127 → 121). To je edina sprememba kode v tej veji in ima svoj commit, zato jo je mogoče izpustiti.

## Stanje po progah
Povprečje/največ na posnetek, iz `tests/golden/perf.json`: levo `krog16`, desno izhodišče #2063.

| Proga | Klici, krog16 | Klici, #2063 | Tisoč oglišč, krog16 | Tisoč oglišč, #2063 | Kaj še manjka |
|---|---|---|---|---|---|
| hakone | 163/186 | 203/228 | 346/391 | 367/418 | lažji daljni gozd na NIZKI (sprememba videza, spodaj) |
| hiva | 177/214 | 173/208 | 332/384 | 475/539 | nič, kar bi pomagalo (izmerjeno) |
| isalo | 105/131 | 127/142 | 230/290 | 423/508 | nič, kar bi pomagalo (izmerjeno) |
| kagerod | 200/227 | 226/256 | 370/441 | 406/440 | nič |
| kildare | 187/207 | 230/265 | 483/524 | 634/743 | nič |
| livorno | 139/166 | 152/169 | 342/430 | 386/485 | nič |
| nring | 152/173 | 176/204 | 363/412 | 384/415 | nič, kar bi pomagalo (izmerjeno) |
| pembrey | 182/241 | 224/249 | 389/492 | 653/823 | nič (mreže združuje že krog16 sam, `peZdruzi`) |
| portobelo | 122/139 | 125/149 | 282/347 | 264/329 | nič, kar bi pomagalo (izmerjeno) |
| quezaltepeque | 214/245 | 239/266 | 431/535 | 446/539 | nič |
| rbring | 181/245 | 223/284 | 301/382 | 370/467 | nič |
| sakhir | 145/230 | 189/208 | 385/527 | 350/424 | nič |
| seoul | 117/131 | 139/152 | 535/727 | 668/765 | nič, kar bi pomagalo (izmerjeno) |
| sosnova | 201/224 | 199/245 | 393/456 | 392/561 | nič (sence ograje sem združil sam, spodaj) |
| envalira | 118/134 | 142/158 | 519/574 | 363/376 | nič |
| aguascalientes | 166/187 | 204/225 | 503/558 | 475/629 | nič (ureja jo druga seja) |
| kanaba | 174/244 | 206/262 | 421/499 | 561/708 | spodaj (ureja jo druga seja) |
| rastro | 175/229 | 216/271 | 487/713 | 646/781 | spodaj (ureja jo druga seja) |

## Izmerjeno in opuščeno
Dvanajst mest na progo, kamera za avtom, ista mesta prej in potem; slike primerjane po pikah. Povprečje/največ.

| Proga, raven | Klici prej → potem | Tisoč oglišč prej → potem | Čas slike (ms) | Različnih slik |
|---|---|---|---|---|
| isalo, NIZKA | 84/100 → 84/102 | 245/321 → 245/320 | 105 → 109 | 0 od 12 |
| hiva, NIZKA | 102/172 → 103/173 | 289/390 → 289/389 | 96 → 97 | 0 od 12 |
| portobelo, NIZKA | 98/108 → 99/108 | 242/283 → 242/283 | 107 → 106 | 0 od 12 |
| portobelo, VISOKA | 107/121 → 108/122 | 324/368 → 322/368 | 161 → 156 | 0 od 12 |
| nring, NIZKA | 94/112 → 94/112 | 279/373 → 279/373 | 97 → 98 | 0 od 12 |
| nring, VISOKA | 104/125 → 104/125 | 358/456 → 358/456 | 318 → 317 | 0 od 12 |
| seoul, NIZKA | 87/107 → 87/108 | 447/624 → 444/625 | 196 → 179 | 0 od 12 |
| seoul, VISOKA | 96/108 → 97/110 | 514/634 → 516/635 | 302 → 293 | 0 od 12 |

Čas slike je izmerjen na računalniku brez grafične kartice, kjer hkrati tečejo še drugi testi, zato niha za več odstotkov. Merilo so klici in oglišča.

Za primerjavo slik: velikost okvira za sence (`fitShadow` v `js/render.js`) je odvisna tudi od prejšnjih slik, ker se zmanjša šele, ko bi bil lahko za več kot 32 m manjši. Med nalaganjem proge se število slik spreminja, zato se robovi senc na istem mestu lahko razlikujejo tudi pri isti kodi (izmerjeno: 6894 pik na prvem mestu Sosnove). Meritev zato pred vsakim mestom okvir ponastavi.

Razlog, da prenosi ne pomagajo: `krog16` daljno pokrajino, rastje, strehe in cesto že izpušča ali združuje v svoji obliki. Okoli 45 % klicev na progi pa so avti (`docs/optimizacija-delez.md` v #2063), nanje datoteke prog ne vplivajo.

Pembrey na VISOKI: megla se konča pri 198 m, za njo pa je na sliko samo 0,1 klica in nič oglišč. Skrivanje daljnih kosov tam zato ne bi prineslo ničesar (izmerjeno v `krog16`, brez prenosa).

## Dodano: sence ograje na Sosnovi (ni iz #2063)
Sosnova je med progami iz #2063 in je zdaj ne ureja nobena druga seja. Ograja ob progi je iz kosov po 24 m (na NIZKI po 48 m) in vsak kos je v sliko senc risal svoj obris, torej en klic na kos. Zdaj so obrisi obeh strani na vsakih 144 m v eni mreži (`senca` v `js/world-sosnova-stavbe.js`); ograja sama je ostala, kot je bila.

Dvanajst mest, kamera za avtom, povprečje/največ:

| Raven | Klici prej → potem | Tisoč oglišč prej → potem | Čas slike (ms) | Različnih slik |
|---|---|---|---|---|
| VISOKA | 161/234 → 139/218 | 353/483 → 359/486 | 138,7 → 137,1 | 4 od 12 |
| SREDNJA | 161/234 → 139/218 | 353/483 → 359/486 | 149,7 → 148,2 | 4 od 12 |
| NIZKA | 127/194 → 121/186 | 347/454 → 352/457 | 98,2 → 97,5 | 1 od 12 |

Različne slike se ločijo v 1 do 6 pikah, vsaka za eno stopnjo od 255, kar se ne vidi. Verjetni vzrok je vrstni red stičnih senc ob ograji (»Golden« spodaj). Oglišč je za 1 do 2 % več, ker se skupni kos nariše v celoti, čim je v dosegu luči katerikoli njegov del. Čas slike je približno 1 % krajši, kar je v okviru nihanja meritve.

## Kaj manjka progam, ki jih urejajo druge seje
- **kanaba** (`js/world-kanaba.js`): 51 vrstic iz #2063, **rastro** (`js/world-rastro.js`): 64 vrstic. Dokumenta #2063 za ti progi imata samo cilj, brez izmerjenega izida, zato naj jih seja, ki progo ureja, najprej izmeri.
- **pikes** (`js/world-pikes.js`): ena vrstica, ki ob menjavi proge počisti zapomnjeno zadnjo točko (`PKNM.P = PKNM.T = null; PKNM.x = NaN`).

## Spremembe videza iz #2063 (niso prenesene)
Naloga videza ne sme spremeniti, zato je tu samo zapisano, kaj bi prenos prinesel.
- **hakone, NIZKA:** kosi gozda, v katerih so vse rastline dlje od 90 m (bambus 60 m, nizki bambus 50 m), imajo lažjo obliko. Po meritvi v #2063: klici 179/202 → 183/208, tisoč oglišč 343/405 → 319/355, na slikah drugačnih do 0,04 % pik. Priporočilo: ne prenašaj, ker je klicev več, oglišč pa je danes že tako manj.
- **pembrey:** travne zaplate se na NIZKI in SREDNJI ne rišejo več v daljavi in nimajo sence.
- **senca trave:** #2063 senco vzame vsem mehkim rastlinam ob progi, `krog16` samo travnim šopom (odločitev O-23-9).

## Ni del te naloge
- Prehodi med makadamom in asfaltom iz #1878 (`js/makadam-prehodi.js` in klici v drugih datotekah) spremenijo videz.
- Enakomernih 30 sličic na šibkem telefonu (`docs/telefon-enakomerne-slicice.md` v #2063) ni v `krog16`; gre za vožnjo na telefonu in ne za posamezno progo.

## Najdeno v skupni kodi (ni popravljeno)
- `js/render.js:5718`: `_wmE` je `Float32Array`, zato primerjava z natančnejšimi števili skoraj vedno pokaže spremembo in prihranka ni; pravilno je `Float64Array` (kot v #2063). Razlika v času slike ni merljiva.
- `js/world-kildare.js:1299`: nastavitev je `ck: 1`, opomba ob njej še zagovarja `ck: 2`.
- `js/render.js:3181`: bočni nalepki pri avtih z `body: 'rally'` bi lahko bili ena mreža (največ en klic manj na avto).
- Zaščita pred hkratnim nalaganjem dveh prog je v `krog16` (`js/game.js`, `ldReq`), nima pa testa; v #2063 je to `tests/browser/nalaganje-dvojno.test.mjs`.
- `js/world-rbring.js` in `js/world-chase-bt6.js`: mreže `rob` imajo vsaka svoj material z enakimi lastnostmi. Z enim skupnim bi bilo na progah rbring in quezaltepeque po oceni okoli 10 klicev manj. Datoteki uporablja veliko prog, ki jih zdaj urejajo druge seje.

## Golden
Spremenita se dve datoteki, v obeh samo `sosnova`; posnetkov nisem osvežil, zato je `tests/browser/world4.test.mjs` do osvežitve rdeč pri `sosnova: world as in the reference` (drugih 59 preverjanj je zelenih).
- `tests/golden/perf.json`: `calls` 201 → 196, `maxCalls` 224 → 219, `kverts` 393 → 398, `maxKverts` 456 → 458; čas JS na sliko je enak (na istem stroju 2,65 ms prej, 2,48 in 2,63 potem). Test `perf` je zelen tudi s starimi vrednostmi.
- `tests/golden/proge/sosnova.json`, `world`: mrež 370 namesto 358, oglišč enako (1 074 538); nova skupina `so-ograja-senca:MeshLambertMaterial`, spremenjeni `so-ograja:MeshLambertMaterial` in `ao:MeshBasicMaterial`. V `ao` (stične sence) so isti pasovi (5659 od 5659 enakih), samo v drugem vrstnem redu.

## Testi
Povezani testi za spremembo na Sosnovi, vsak enkrat.
- Zeleni: `razdelitev`, `sosnova`, `stamp`, `stavbe-osm`; v brskalniku `ograje`, `world`, `world3`, `gfx`, `gfx2` do `gfx6`, `perf` (samo Sosnová).
- Rdeč zaradi te spremembe: `world4`, samo odtis Sosnove (»Golden« zgoraj).
- Enako rdeča tudi v `krog16` brez te spremembe: `stavbe` (štetje oglišč zidov na progi Spa) in `world2` (Killarney, skupina `visina-oblaki:ShaderMaterial`).
