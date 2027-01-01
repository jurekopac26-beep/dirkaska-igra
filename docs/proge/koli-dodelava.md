# Koli, Finska: dodelava (odločitev O-28-11)

Lastnik: croatiadata. Dodelava proge `koli` proti ravni Pikes Peaka. Gre za lasten graditelj v `js/world-koli.js`, ki deli samo `World.gore.build`.
Ta datoteka dopolnjuje `docs/proge/koli.md`, ki ga spreminja odprti PR #1085, zato ga tukaj ne urejam.

## Raziskava kraja

| Kaj | V resnici | Vir |
|---|---|---|
| Lega | Narodni park Koli, Severna Karelija, Finska. Zgornji del ceste Ylä-Kolintie vodi iz gozda do vasi Ylä-Koli pod vrhom Ukko-Koli. | OSM (cesta, zgradbe, žičnice, smučišča) |
| Višina | Start 156 m, cilj 306 m. Ukko-Koli ima 347 m (ponekod 354 m) in se dviga 253 m nad jezero Pielinen (~94 m). V modelu igre je vrh na 341 m (DEM je zglajen), okoli 240 m JV od cilja (x 1210, z 770). | Copernicus DEM GLO-30, nationalparks.fi/koli |
| Kamnina | Vrhovi Ukko-Koli, Akka-Koli in Paha-Koli so gola **bela kremenčeva kamnina (kvarcit)** v skladih, nagnjenih plasteh. Na grebenu je tla le tanko pokrita, gozd tam redek in nizek. | nationalparks.fi/koli, Wikipedia »Koli, Finland« |
| Podnebje | Celinsko, sever. Sneg leži približno od novembra do aprila. Na vrhu je **tykky**, debel ovoj snega in ivja na krošnjah smrek, ki jih upogne v bele stebre. | nationalparks.fi/koli |
| Rastje | Borealni gozd (tajga): smreka prevladuje na pobočjih, bor na suhih kamnitih grebenih, vmes breza (pozimi gola, bela debla) in trepetlika. Na pobočjih pod vasjo so smučišča. | ESA WorldCover 2021 (razredi gozd, odprto, smučišče), nationalparks.fi/koli |
| Zgradbe | Ylä-Koli: velika zgradba na vrhu ob cilju, center narodnega parka in lesene hiše v rdeči ali rumeni okri. Ob cesti nižje redke lesene hiše. | OSM (`bld`), splošno o finski leseni gradnji |
| Razgled | Nacionalna pokrajina: razgled z Ukko-Kolija čez Pielinen z otoki proti vzhodu. Razgledišče je v OSM (`vistas`, 1184/649). | OSM, koli.fi »national landscape« |

Imen podjetij, lokalov in oseb ni. Uporabljena so samo zemljepisna imena (Koli, Ylä-Koli, Ukko-Koli, Akka-Koli, Paha-Koli, Pielinen, Ylä-Kolintie).

## Kaj nariše lastni graditelj (`js/world-koli.js`)

- **Kvarcit:** sive skrilaste plošče v nagnjenih plasteh, s snežno kapo, kadar so položne. Na grebenu Ukko-Kolija nad ciljem in na razgledišču so na gosto. Ob zgornji polovici ceste so 9–60 m od asfalta, bliže manjše.
- **Tykky:** visoke smreke pod debelim snegom in ivjem, beli stebri z malo zelenja. Rastejo nad ~270 m (vas, greben, vrh), največ 110, najprej 7–45 m od ceste, da se vidijo iz kamere za avtom. Nižje rastejo navadne zasnežene smreke.
- **Tajga:** smreka in bor 1 : 1, gozd 0,4, drevesa visoka 9–19 m, k temu še tykky.
- **Breze:** gola bela debla s temnimi lisami in gosto temno krošnjo vej, v skupinah ob robu gozda ob spodnjem delu ceste.
- **Vas Ylä-Koli:** stene v finski rdeči in rumeni okri, sive in temne pločevinaste strehe.
- **Tla ob cesti:** `S.extra` kliče `World.ext.goreRob(ctx, 'koli')`. Tako se za Koli prvič vključita že pripravljena paketa `js/world-chase-bt19.js` (bilke, smrečice) in `js/world-chase-bt52.js` (zgrnjen sneg, kamni). Na `main` jih Koli ni klical, ker ni imel `S.extra`. Paketov ne spreminjam.
- **Komentator** (`js/tracks/koli.js`): kraji Ylä-Kolintie, Ukko-Koli, Serpentina 1, Ylä-Koli; uvod in cilj omenjata Severno Karelijo in razgled na Pielinen.

Slike (kamera za avtom, pred / po): `docs/slike/koli/dodelava-{pred,po}-{300,1100,1500,1750}m.webp`.

Mejne vrednosti: fizika vožnje se ne spremeni. Risanje ostane v mejah `tests/golden/perf.json`: telefon 183 klicev in 683 tisoč oglišč (meji 293 in 807 tisoč), `tools/obremenitev.mjs koli` največ 285 klicev in 806 tisoč oglišč. Vse je zlito v kose scenerije in ne dodaja klicev risanja na predmet.

## Drugi krog (O-28-49): kraji ob cesti po OpenStreetMap

Vir: OpenStreetMap (© sodelavci OpenStreetMap, ODbL 1.0; glavni API `api.openstreetmap.org`, stanje 28. 11. 2026). Mreža je pretvorjena v metre igre z izhodiščem uvoza (`tools/proga-uvoz.mjs`). Narisano je samo tisto, kar je na karti do ~60 m od ceste, brez napisov in imen.

- **Jambor:** 60 m visok paličast stolp (`man_made=mast`) 47 m od ceste ob cilju: tri noge, prečke in križi vsakih 5 m, ploščad z nekaj antenami.
- **Vzpenjača** (`railway=funicular`, `layer=1`): nizek jeklen most s tirnicama na stebrih nad serpentino, od spodnjega parkirišča proti hotelu. Do 7 m od ceste je izpuščena, ker karta ne pove, kako vzpenjača prečka cesto.
- **Stopnice** (`highway=steps`, z ograjo): ob vzpenjači 117 stopnic, od cilja proti vrhu 70 in 58, pri hotelu 10. Betonske, pod snegom, z jekleno ograjo.
- **Prehod za pešce** (`crossing:markings=yes`) pri zgornjem parkirišču (d ~1596) in **stojala za kolesa** (12 mest) ob njem.
- **Oporni zid** pri hotelu (`barrier=retaining_wall`).
- **Tabla z zemljevidom smučin** na startu (`information=map`): bleda tabla na dveh lesenih stebrih s strešico, na njej samo barvne črte.
- **Smučine** (`piste:type=nordic`): drsalni pas in klasična sled po tleh, samo 4–60 m od ceste. Drevesa se jim umaknejo.
- **Goli kvarcit** (`natural=bare_rock`, pet poligonov ob zgornji cesti) in **skalne stene** (`natural=cliff`): dodatne skupine plošč znotraj poligonov 8–60 m od ceste (bliže manjše) in vrsta pokončnih plošč ob stenah.
- **Zvok kraja** (`js/sfx-okolje.js`): Koli ima svojo zemljepisno širino in višino, vas Ylä-Koli pa je zaselek brez cerkvenih zvonov (d 1820–2120).
- **Komentator:** dve novi vrstici, o vzpenjači v serpentini in o jamboru pri cilju.

Slike (kamera za avtom, pred / po): `docs/slike/koli/dodelava2-{pred,po}-{1590,1810,1905}m.webp`.

Risanje: `tools/obremenitev.mjs koli` največ 283 klicev in 811 tisoč oglišč; telefon 182 klicev in 687 tisoč oglišč (meji 292 in 799 tisoč).

**Ostane za Fable (senčilniki in svetloba):** lesk ivja in modrikasta senca na tykky; meglica in daljni razgled na Pielinen (zahteva `fogK` v `js/render.js` oziroma temo, ker kamera ne seže dlje od megle); mehkejše sence v gozdu; bilke iz `world-chase-bt19.js` so od zgoraj videti kot »zvezdice«.

## Tretji krog (O-28-6, 4. 12. 2026): prelet, postajališča, pipa

Vir: OpenStreetMap (glavni API, stanje 28. 11. 2026, isti posnetek kot v drugem krogu). Vse do ~60 m od ceste je zdaj narisano. Napisov in imen ni.

- **Prelet pred dirko** (`fly:` v `js/tracks/koli.js`, Render.pkFly): START, Jerontie, Ukko-Koli, Serpentina 1, Ylä-Koli, CILJ. Le zemljepisna imena. Prelet v meniju (`ROUTES.koli`) ostane orodju `routes.py`. (Od 29. 12. 2026 se ne predvaja: dirka se začne takoj, podatki `fly` ostanejo v datoteki proge.)
- **Jerontie** (`names`, d 331): stranska cesta, ki se priključi 4 m od asfalta, s tremi vrsticami komentatorja.
- **Avtobusna postajališča** (`highway=bus_stop`, `shelter=no`, `bench=no`; vozlišča 6270986172, 801072184, 6270986173): pri odcepu Jerontie (d 265 in 374) in pod Ukko-Koli (d 1565). Na vsakem je siv jeklen drog z modro kvadratno tablo in belim avtobusom na obeh straneh, brez napisa in številke.
- **Pipa s pitno vodo** (`man_made=water_tap`, `amenity=drinking_water`, vozlišče 14077985736): 42 m za ciljem in 11 m od ceste. Nizek lit steber z izlivom, kamnito korito in sneg na vrhu.
- Ognjišče (d 1993, 58 m od ceste, za ciljem) ni narisano, ker je na meji in skrito za drevesi. Razpoka Uhrihalkeama je 80 m od ceste, zato je zunaj meje.
- Prevodi so bili že popolni (`en`, komentator). Moduli realizma že vsebujejo Koli. Daljnovodi (»Koli C«) so na veji `realizem/izvedba-skupina-4` in tu niso ponovljeni.

Slike (kamera za avtom, pred / po): `docs/slike/koli/dodelava3-{pred,po}-{250,1550}m.webp`. Spremenjenih je 0,06 % in 0,04 % pikslov.

Risanje: `tools/obremenitev.mjs koli` največ 283 klicev in 779 tisoč oglišč. Vse je zlito v kose scenerije.

## Četrti krog (O-28-6, 5. 12. 2026): lasten svet spet narisan, polja

- **Napaka v skupnem graditelju:** `js/world-gore.js` na `main` ni več klical `S.keepOut`. Klic je izginil ob spoju v #1011 (23. 11.), popravek 650150350 iz #1029 pa ni prišel na `main`. Zato Koli od takrat ni risal nič iz svojega načrta: tykky, kvarcit, breze, goli kvarcit in stene iz OSM. Ostali so le predmeti iz OSM, ki jih `extra` nariše neposredno. Vrnjena je samo ta ena vrstica (po `stubExcl`). Na isti kavelj računajo tudi Cusco (obzidje), Ghoufi (struga), `isuna-`, `ujarras-` in `cusco-obcestje`; njihove zlate slike se zato spremenijo.
- **Polja** (OSM, glavni API, stanje 5. 12. 2026): `landuse=farmland` w665923079 ob spodnji cesti (9 m od ceste, d 0–215) in `landuse=meadow` w665922939 pri startu (49 m). Pozimi so to odprta bela polja brez dreves. Tam ni dreves ne smrečic iz obcestja.
- **Mlad gozd ni narisan:** `natural=scrub` w965431977 pri spodnjem parkirišču leži na smučišču. Prvih 70 m poseke w466180910 za ciljem pa prečka vlečnica, zato po pravilih načrta (8 m od vlečnice, nič na smučišču) ni prostora.
- **Komentator:** pri Ylä-Kolintie nova vrstica o belem polju.
- Daljni razgled na Pielinen še vedno ostaja za Fable (`fogK` v `js/render.js`, glej drugi krog).

Slike (kamera za avtom, pred / po): `docs/slike/koli/dodelava4-{pred,po}-{100,1550}m.webp`. Spremenjenih je 8,9 % (polje) in 13,6 % (tykky) pikslov.

Risanje: `tools/obremenitev.mjs koli` največ 286 klicev in 832 tisoč oglišč (prej 283 in 779 tisoč). Vse je zlito v kose scenerije.

## Peti krog (O-28-6, 8. 12. 2026): razgled z vrha

Vrzel iz `docs/dodelava-prog.md` je bila »razgled z vrha« čez Pielinen. Preveril sem, ali se jezero v resnici vidi s ceste.

- **Vir:** višinski model proge (`dem` v `js/tracks/koli.js`, Copernicus DEM GLO-30, mreža 32 m, x −640…1888, z −672…1248). Pielinen leži na ~94 m vzhodno od grebena Ukko-Koli (341 m v modelu), zunaj te mreže.
- **Izračun:** na 151 točkah ceste (vsaka 3. točka sredinske črte) je oko 4 m nad tlemi, žarki na 5° do roba mreže. Jezero bi se videlo, če bi bil kot do 94 m na robu mreže nad vsem terenom vmes. To je zgornja meja, ker drevesa (tajga 9–19 m) niso upoštevana.
- **Rezultat:** jezero je zakrito s 147 od 151 točk. Odprto je le s štirih točk 55–100 m za ciljem (313–314 m), samo v smeri 305–315° (proti severovzhodu). Cesta tam pelje na 223°, zato je to 80–90° desno od smeri vožnje, zunaj kamere za avtom.
- **Prelet** (`Render.pkFly`) gleda ~55° navzdol z meglo 80 m, zato ga tudi tam ni.
- **Razgledišče** na Ukko-Koliju (OSM `vistas`, 1184/649) je 119 m od ceste, torej zunaj meje 60 m.

Sklep: daljnega razgleda na Pielinen ne rišem, ker se v resnici s ceste ne vidi. Enako velja za daljne vrhove na Pikes Peaku (`js/world-pikes.js`). Komentator ga omenja samo na cilju, kot v resnici: do razgleda na vrhu je treba nekaj sto metrov peš. Fizike, kode in slik ta krog ne spreminja.
