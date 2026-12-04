# Realizem: rastje, teren in nebo po podnebjih (predlogi)

Naloga Mateja 4. 12. 2026: »najdi kaj bi lahko dodali našim progam, da bodo čim bolj podobne pravim«. Ta datoteka vsebuje samo raziskavo in predloge, koda igre ostane nespremenjena. Matej izbere, nato vsak izbrani predlog naredi posebna seja: najprej slike zdaj in potem, nato koda.

## Kaj že obstaja (ne podvajamo)

- **#763 Zbirna Realizem G**: barve rastja in tal iz ESA WorldCover in Sentinel-2 za 13 prog: `pikes`, `pikesg`, `nring`, `spa`, `rbring`, `caracoles`, `katu`, `chapman`, `tianmen`, `rastro`, `montreal`, `livorno`, `balea`. Spodnji predlogi barv tal za te proge ne ponavljajo, dodajajo samo oblike rastlin.
- **#1121 Nebo in svetloba** (izbira B 4. 12.): sonce glede na kraj in čas ter višinska meglica, zaenkrat samo `spa` in `killar` (`def.sonce`). Predlog A ga razširi na vse proge, ko bo #1121 na `main`.
- **#1401 Katu**: gostota macesnov po virih. **#1420**: drevesa daleč poenostavljena za telefon.
- **Že na `main`**: `world-realizem1…15`, `world-realizem-bt*` in `world-chase-bt*` (obcestje po OSM). Oblike dreves »mehke krogle« (`docs/drevesa-a.md`) ostanejo.

## Preskočene proge (zamrznjene)

`test: true` ali `pending: true`; samo zapisane, brez predlogov: baldy, bangsaen, beartooth, bigsur, cpalace, dades, detroit, espinazo, gora, gozd, greatalpine, grom, hafit, haivan, hotham, irishtown, iroha, jezero, kudowa, london, longford, longyearbyen, marrakesh, maunakea, medvode, moki, monaco, monterey, mountbuller, mulholland, newcastle, ouninpohja, palomar, rio, riverside, riviera, sani, sogeri, suzuka, toronto, toskana, townsville, troisrivieres, uncompahgre, vrsic, zurich.

## 1. Proge na `main` po biomih (69)

| Biom | Proge |
|---|---|
| **Alpsko in visokogorsko** (gozdna meja, nad njo trava in skala) | furka, izoard, balea, gudauri, envalira, medeu, katu, pikes, pikesg, caracoles, cusco, killar, isuna, tatev |
| **Zmerno-gorski subtropski in vlažni gorski** (mešani zimzeleni gozd) | hakone, tianmen, kanaba, ella, mapileng |
| **Sredozemsko** (makija, hrast, bor, pinija; tudi fynbos in lovorjev gozd) | sacalobra, kotor, llogara, livorno, tuzla, chapman, portomoniz, santoantao |
| **Tropski vlažni gozd** (nižinski in oblačni) | chamarel, canaries, koror, savusavu, vaoala, ujarras, tapini, rastro, portobelo, batangas, sepang, lombok |
| **Tropska savana in suhi tropski gozd** | ngorongoro, isalo, buriram, quezaltepeque, riohondo (suhi Chaco) |
| **Puščava in polpuščava** | ghoufi, lusail, sakhir, aguascalientes (suha planota) |
| **Tajga in boreal** | koli (zima), harju, bikernieki |
| **Zmerni listnati in mešani gozd, travniki, sipine** | spa, nring, rbring, kagerod, sosnova, silkeborg, pembrey, kildare, zandvoort, krasnahorka, trebevic, bathurst (evkaliptusov gozd) |
| **Mesto** | luanda, mombasa, eljem, hiva, seoul, montreal, envalira (del) |

Biom je določen po opisu proge (`docs/proge-pregled.md`) in Köppnovi razvrstitvi kraja ([Köppen](https://en.wikipedia.org/wiki/K%C3%B6ppen_climate_classification)). Pred kodo vsako progo preveri z OSM `landuse=forest` / `natural=wood` + [`leaf_type`](https://wiki.openstreetmap.org/wiki/Key:leaf_type), [`leaf_cycle`](https://wiki.openstreetmap.org/wiki/Key:leaf_cycle), [`genus`](https://wiki.openstreetmap.org/wiki/Key:genus), [`natural=scrub`](https://wiki.openstreetmap.org/wiki/Tag:natural%3Dscrub), [`natural=heath`](https://wiki.openstreetmap.org/wiki/Tag:natural%3Dheath) in z [ESA WorldCover](https://esa-worldcover.org/en), ki ga `tools/proga-podatki.py` že bere (#763). Te seje Overpassa ni poganjala po progah.

## 2. Biomi po virih (kaj vidi kamera do ~60 m)

**Alpsko.** Do gozdne meje (Alpe ~1800–2300 m, Himalaja in Ande višje) rastejo smreka, macesen, cemprin in bor, nad mejo ruševje in nizko grmičevje, nato trava, melišča in gola skala. Gozd je pod mejo gost, pri meji redek, drevesa so nizka in posamezna. Tla so siva do rjava, skala apnenec ali gnajs (barva po progi), trava je poleti živo zelena, jeseni rjavo rumena. Nebo je zaradi redkega zraka temneje modro, popoldne se nad grebeni dvigajo kopasti oblaki, zjutraj je v dolini megla. Viri: [Tree line](https://en.wikipedia.org/wiki/Tree_line), [Alpine tundra](https://en.wikipedia.org/wiki/Alpine_tundra), [Montane ecosystems](https://en.wikipedia.org/wiki/Montane_ecosystems), [Rayleigh scattering](https://en.wikipedia.org/wiki/Rayleigh_scattering).

**Sredozemsko.** Raste zimzelena makija (pasja jagoda, mastika, brin), črničevje, alepski in črni bor, pinija s krošnjo kot dežnik, cipresa in oljka v nasadih. Grmovje je gosto in do 3 m visoko, drevesa stojijo posamezno. Na apnencu je rdeča prst (terra rossa), skala svetlo siva. Trava je poleti rumena in suha, pozimi zelena. Poleti je nebo bledo z meglico, svetloba trda. V Južni Afriki je namesto makije fynbos (nizki sivozeleni grmi, protee), na Madeiri lovorjev gozd. Viri: [Mediterranean forests](https://en.wikipedia.org/wiki/Mediterranean_forests,_woodlands,_and_scrub), [Maquis](https://en.wikipedia.org/wiki/Maquis_shrubland), [Stone pine](https://en.wikipedia.org/wiki/Stone_pine), [Terra rossa](https://en.wikipedia.org/wiki/Terra_rossa_(soil)), [Fynbos](https://en.wikipedia.org/wiki/Fynbos), [Laurisilva](https://en.wikipedia.org/wiki/Laurisilva).

**Tropski vlažni gozd.** Gozd ima več plasti: visoka drevesa s široko krošnjo, pod njimi palme, drevesne praproti in bananovci (ob hišah), ob cesti trava in praprot. Gozd je zelo gost in sega do roba ceste. Prst je rdeča (laterit) in se vidi v usekih. Zelenje je temno in nasičeno. Nebo je zaradi vlage belkasto, nad hribi visijo kopasti oblaki, popoldne pada ploha, v oblačnem gozdu (Tapini, Ella, Ujarrás) se megla vleče med drevesi. Viri: [Tropical moist broadleaf forests](https://en.wikipedia.org/wiki/Tropical_and_subtropical_moist_broadleaf_forests), [Cloud forest](https://en.wikipedia.org/wiki/Cloud_forest), [Tree fern](https://en.wikipedia.org/wiki/Tree_fern), [Laterite](https://en.wikipedia.org/wiki/Laterite), [Araucaria moist forests](https://en.wikipedia.org/wiki/Araucaria_moist_forests) (Rio do Rastro zgoraj).

**Savana in suhi tropski gozd.** Travo prekinjajo posamezna drevesa: akacije s ploščato krošnjo, baobab, na Madagaskarju pahljačaste palme. Drevesa so redka (pod 30 % pokritosti). Prst je rdeča ali okrasta, trava v suhi dobi zlata, v deževni zelena. V suhi dobi je nebo prašno in motno. Chaco (Río Hondo) je nizek trnat gozd s kaktusi. Viri: [Savannas](https://en.wikipedia.org/wiki/Tropical_and_subtropical_grasslands,_savannas,_and_shrublands), [Vachellia tortilis](https://en.wikipedia.org/wiki/Vachellia_tortilis), [Gran Chaco](https://en.wikipedia.org/wiki/Gran_Chaco), [Ngorongoro](https://en.wikipedia.org/wiki/Ngorongoro_Conservation_Area) (gorski gozd na robu kraterja, trava na dnu).

**Puščava.** Raste malo: datljeve palme v oazah, ghaf in nizek grm, vse redko, ob cesti zasajene palme. Tla so peščena, svetlo okrasta ali sivo bež, kamenje temno. Nebo je bledo, skoraj belo pri obzorju, v zraku je prah, ob vetru shamal peščena meglica, poleti nad cesto migeta vroč zrak. Viri: [Deserts and xeric shrublands](https://en.wikipedia.org/wiki/Deserts_and_xeric_shrublands), [Phoenix dactylifera](https://en.wikipedia.org/wiki/Phoenix_dactylifera), [Prosopis cineraria](https://en.wikipedia.org/wiki/Prosopis_cineraria), [Shamal](https://en.wikipedia.org/wiki/Shamal_(wind)), [Haze](https://en.wikipedia.org/wiki/Haze).

**Tajga.** Rastejo smreka, rdeči bor in breza, tla prekrivajo brusnice in mah, gozd je gost do ceste. Skala je siva (kvarcit na Koliju), prst temna. Pozimi sonce ostane nizko (pri 63° S decembra manj kot 4° nad obzorjem), svetloba je rožnato modra, smreke so obtežene s snegom in ivjem, kar je značilno za Koli. Viri: [Taiga](https://en.wikipedia.org/wiki/Taiga), [Koli National Park](https://en.wikipedia.org/wiki/Koli_National_Park), [Rime ice](https://en.wikipedia.org/wiki/Rime_ice), [Sun path](https://en.wikipedia.org/wiki/Sun_path).

**Zmerni listnati gozd, travniki in sipine.** Rastejo bukev, hrast, gaber, smreka in macesen v nasadih, ob cesti žive meje (Irska, Wales). Na sipinah (Zandvoort, Pembrey) raste pesek z bilnico (Ammophila), rakitovec in nasajen bor. Tla so temna, trava sočno zelena. Nebo je pogosto oblačno in sivo z atlantsko pršico. V Bathurstu namesto tega raste evkaliptusov gozd s poleti zlato travo. Viri: [Temperate broadleaf forests](https://en.wikipedia.org/wiki/Temperate_broadleaf_and_mixed_forests), [Ammophila](https://en.wikipedia.org/wiki/Ammophila_(plant)), [Hippophae rhamnoides](https://en.wikipedia.org/wiki/Hippophae_rhamnoides), [Eucalyptus](https://en.wikipedia.org/wiki/Eucalyptus).

**Posebne vrste po progah.** Na Hakoneju so pobočja v nasadih japonske kriptomerije: visok, ozek, temen stožec ([Cryptomeria](https://en.wikipedia.org/wiki/Cryptomeria)). Na vrhu Rio do Rastra raste brazilska araukarija s krošnjo kot svečnik ([Araucaria angustifolia](https://en.wikipedia.org/wiki/Araucaria_angustifolia)). V Cuscu in Kanabi so nasajeni evkaliptusi ([Eucalyptus](https://en.wikipedia.org/wiki/Eucalyptus)).

## 3. Kaj ima igra zdaj (grep po `js/`, brez branja velikih datotek)

- **Nebo:** vsaka proga ima `sky` in `fog` v `js/tracks/<id>.js`. Sedem prog ima **isto privzeto nebo `0xb4cff0`**: cusco, ghoufi, isuna, koli, krasnahorka, tapini, ujarras. Le pikes, harju, tianmen in lusail imajo `haze`, le buriram in lombok `season`. Sonce glede na kraj in čas ima samo #1121 (spa, killar).
- **Graditelji:** Prelazi (`world-prelaz.js`) imajo `forest: 'larch'` (izoard), `'med'` (sacalobra, kotor), `trop: 1` (canaries, savusavu, koror, vaoala), drugi (furka, balea, kanaba) privzeti gozd. Kratke ceste (`world-gore.js`) imajo `trees.kinds`: `broad` (tapini, ujarras, krasnahorka), `gum` (cusco, pravilno), `palm` (ghoufi).
- **Vrste po progah** (besede v `world-<id>.js` in `-obcestje.js`):
  - **Ujema se:** cusco (evkaliptus), isuna (bor), izoard (macesen), katu (macesen, breza), koli (smreka, bor), harju, pembrey (bor), hiva (topol), ngorongoro (akacija), santoantao, ella (čaj, banana, praprot), luanda in mombasa (baobab).
  - **Ni nobene vrste:** chamarel, envalira, gudauri, krasnahorka, sacalobra, tapini, tatev, mapileng, koror, savusavu, vaoala, canaries. Imajo samo splošne krošnje ali oznako `trop`.
  - **Nobena proga nima:** kriptomerije, araukarije, drevesne praproti kot samostojne oblike, makije ali fynbosa kot grmov svoje oblike, snega na krošnjah, trnatega gozda Chaco.

## 4. Največje neujemanje (sum iz kode in virov; pred kodo potrdi s sliko kamere)

| # | Proga | Kaj je v igri | Kaj je v resnici | Predlog |
|---|---|---|---|---|
| 1 | Tapini | `broad`, privzeto modro nebo | oblačni gozd, megla med drevesi, belkasto nebo | A, C, F |
| 2 | Hakone | bukev, hrast, bambus | večinoma nasadi kriptomerije | E |
| 3 | Koli (zima) | smreka, bor, privzeto nebo | smreke s snegom in ivjem, nizko rožnato sonce | B, A |
| 4 | Río Hondo | samo trava | suh trnat gozd Chaco za ograjo | D2 |
| 5 | Kanaba | privzeti gozd prelazov (smreka) | evkaliptus, terase, bambus | C (gorski), preveri realizem10 |
| 6 | Ujarrás | `broad`, privzeto nebo | vlažni gorski gozd, kavni nasadi z drevesi za senco | A, C |
| 7 | Rio do Rastro (zgoraj) | praprot, bambus, palma | araukarije na planoti | E |
| 8 | Chapman's Peak | bor (+ barve iz #763) | fynbos: nizki sivozeleni grmi | D |
| 9 | Ghoufi, Sakhir, Lusail | palme, privzeto ali toplo nebo | prašno bledo nebo, meglica | A |
| 10 | Canaries, Koror, Savusavu, Vaoala, Chamarel | `trop` brez vrst | plasti: palme, drevesne praproti, visoka drevesa | C |

## 5. Predlogi (ena koda za več prog)

Meje: do ~300 klicev, ~900 tisoč oglišč (`tests/golden/perf.json`); največja zdaj izmerjena proga ima ~228 klicev in ~629 tisoč oglišč (#763). Ocene so okvirne: nova oblika drevesa z instanciranjem pomeni +1 klic na vrsto in kos sveta, oglišča pa šteje samo ena oblika.

| Predlog | Proge | Kaj | Cena | Klici / oglišča | Vir |
|---|---|---|---|---|---|
| **A. Nebo in meglica po biomu** | 7 s privzetim nebom + puščava, tropi, tajga (~25) | Tabela biom → barva zenita in obzorja, `haze`, toplota svetlobe. Visokogorje: temnejši zenit. Puščava: belkasto obzorje, prah. Tropi: vlažna belina. Tajga pozimi: nizko rožnato sonce. Gradi na #1121 (`def.sonce`). | malo | 0 / 0 | Rayleigh, Haze, Shamal, Sun path |
| **B. Sneg in ivje na krošnjah (Koli)** | koli (pozneje vse zimske proge) | Bela zgornja stran obstoječih krošenj (barva oglišč ali senčilnik po normali), brez novih mrež | malo | 0 / 0 | Koli NP, Rime ice |
| **C. Tropski komplet v plasteh** | canaries, koror, savusavu, vaoala, chamarel, ujarras, tapini, portobelo, ella, kanaba | Tri nove oblike: drevesna praprot, bananovec (samo ob hišah), visoko drevo s krošnjo kot dežnik. Ob cesti praprot na mestu trave. Gostota po WorldCover. | srednje | +2–3 / +30–50 tis. | Tropical moist forests, Tree fern, Cloud forest |
| **D. Makija in fynbos** | sacalobra, kotor, llogara, tuzla, livorno (brez barv #763), chapman | Grm makije (gost, temno zelen, 1–3 m) in pinija. Za Chapman's Peak sivozelen nizek grm. Isti graditelj, dve paleti. | srednje | +1–2 / +15–25 tis. | Maquis, Stone pine, Fynbos |
| **D2. Suh trnat gozd** | riohondo (in aguascalientes, če OSM pokaže grmovje) | Nizka sivozelena trnata drevesa za ograjo, obstoječa oblika `acacia` v sivkasti paleti | malo | +1 / +5–10 tis. | Gran Chaco |
| **E. Posamezne vrste po progah** | hakone (kriptomerija), rastro (araukarija) | Kriptomerija = obstoječi stožec iglavca z drugačnim razmerjem in temnejšo barvo. Araukarija = nova oblika svečnika. | malo | 0–1 / +5 tis. | Cryptomeria, Araucaria angustifolia |
| **F. Megla v oblačnem gozdu** | tapini, ella, ujarras, chamarel | Nizka plast megle med drevesi (obstoječi `valleyFog` v `render.js`), ob dežju gostejša | malo | 0–1 / ~0 | Cloud forest |
| **G. Sezonska trava** | isalo, bathurst, ngorongoro, buriram, quezaltepeque, aguascalientes | Zlata trava suhe dobe namesto zelene (samo barva; za proge #763 že rešeno) | malo | 0 / 0 | Savannas, Eucalyptus |

**Tveganja:** C in D dodata največ oglišč na telefonu. Do 60 m naj bodo podrobne oblike, dlje samo ploskve krošenj (kot v paketu G, `docs/realizem/paket-g.md`). Vsaka sprememba barv potrebuje slike `gfx` zdaj in potem, da se druge proge ne spremenijo. Fizike vožnje predlogi ne spreminjajo.

## Top 5

1. **A. Nebo in meglica po biomu**: 0 klicev, popravi 7 prog s privzetim nebom in ~25 drugih, gradi na #1121.
2. **C. Tropski komplet v plasteh**: največ prog z največjim neujemanjem (10). Cena je srednja, zato najprej preveri na eni progi (Tapini ali Canaries).
3. **B. Sneg in ivje na krošnjah (Koli)**: 0 klicev, zelo prepoznavno, pozneje za vse zimske proge.
4. **D. Makija in fynbos**: 6 sredozemskih prog, en graditelj z dvema paletama.
5. **E + F. Kriptomerija in araukarija ter megla v oblačnem gozdu**: majhna cena, popravi posebnosti Hakoneja, Rio do Rastra in oblačnih gozdov.
