# Promet: Zahodna Evropa (`traffic: 'zev'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.zev`): England, Wales, Scotland, Ireland, France, Belgium, Netherlands, Germany, Austria, Switzerland, Monaco, Andorra.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet zev` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Seznam 12 najpogostejših avtov (posodobitev 3. 12., seja P28)

Naročilo uporabnika 3. 12. (14.20): vozila podobna 12 najbolj prodajanim oziroma najpogostejšim avtom regije. Seznam iz prodaje 2025
(Evropa skupaj in po državah regije) in voznega parka; vpisana samo vrsta po obliki, dolžina in pogoste barve. Brez znamk in modelov.

| # | vrsta (oblika) | dolžina | pogoste barve | vozilo v igri | vir |
|---|---|---|---|---|---|
| 1 | cenovni mali hatchback, 5 vrat, malo višji | ~4,1 m | siva, bela, modra, rdeča | VEVERICA | V1, V2, V4 |
| 2 | mali hatchback, 5 vrat | ~4,05 m | siva, bela, rdeča, modra | VEVERICA | V1, V2 |
| 3 | majhen SUV (crossover) | ~4,2–4,25 m | siva, bela, modra, zelena | ZAJEC | V1, V3 |
| 4 | kompaktni hatchback, 5 vrat | ~4,28 m | siva, bela, modra, srebrna | DIHUR | V1, V4, V5 |
| 5 | kompaktni SUV | ~4,45–4,55 m | siva, bela, modra, srebrna | SRNA | V1, V3 |
| 6 | kompaktni liftback / karavan | ~4,7 m | siva, srebrna, bela, modra | ČAPLJA | V1, V4 |
| 7 | srednji karavan | ~4,75–4,9 m | siva, srebrna, bela, modra | ČAPLJA | V4, V5 |
| 8 | srednji SUV (tudi električni) | ~4,75 m | siva, bela, srebrna, modra | SRAKA | V1, V3 |
| 9 | mestni avto (segment »mini«) | ~3,6–3,7 m | bela, siva, rdeča, modra | KRT | V1, V5 |
| 10 | majhen hatchback, kratek in visok | ~3,95 m | siva, bela, rdeča, modra | VEVERICA | V1 |
| 11 | limuzina srednjega razreda (4 vrata) | ~4,8 m | siva, srebrna, bela, modra | KANJA | V4, V5 |
| 12 | enoprostorec / visok kompakt | ~4,5 m | siva, srebrna, bela, modra | VRABEC | V4, V5 |

Barve (vse države): siva 32,4 % novih v Nemčiji 2025, črna 26,8 % (v igri ni dovoljena), bela 18,6 %, modra 10,2 % (V6); VB 2025: siva
27,6 %, črna, modra, bela 13,1 %, srebrna v prvih petih, zelena 4,9 % (V7). Zato je prva barva vsakega osebnega vozila srednje siva
(svetlost nad 0,3), sledijo bela, modra, srebrna ali rdeča; oranžna, rumena in lila (prej ZAJEC, KRT) niso med pogostimi in so odstranjene.
Mere (dolžina, medosje 2,3–2,87 m, višina) obstoječih vozil že ustrezajo razredom, zato so spremenjene samo barve.
Dostavniki LABOD, GALEB, SOVA niso osebni avti s seznama, so pa pogosti v prometu (lahka gospodarska vozila, S5, S6): ostanejo.
Manjkajoče vrste: nobene; vrsti 1 in 10 (cenovni in kratek visok mali hatchback) pokriva VEVERICA. Možna dopolnitev v predaji PR #1405.

Viri: V1 JATO / best-selling-cars.com, Evropa 2025 po modelih (prvi trije: cenovni mali hatchback, mali hatchback, majhen SUV; kompaktni
hatchback 5.); V2 CCFA prek best-selling-cars.com, Francija 2025 (prvi trije mali hatchbacki); V3 SMMT 2025 (prva dva majhen in kompaktni
SUV); V4 KBA, Neuzulassungen 2025 po modelih in segmentih (kompaktni hatchback, majhen SUV, kompaktni SUV, liftback/karavan);
V5 vozni park: SMMT Motorparc 2024 in KBA Bestand 2025 (S1, S2 spodaj); V6 KBA prek VDA/autohaus.de, barve 2025; V7 SMMT, barve 2025.

## Najpogostejše vrste vozil (prva raziskava 3. 12. 2026)

Vrstni red: delež v prometu (vozni park) in v prodaji novih vozil; vsota virov spodaj. Opis po obliki, brez znamk in modelov.

| # | vrsta (oblika) | mere razreda | zakaj tako visoko | vir |
|---|---|---|---|---|
| 1 | kompaktni hatchback, 5 vrat | ~4,3 × 1,8 m | VB: »lower medium« 9,5 mio v prometu; DE: kompaktni razred 18,7 % novih; EU: 19 % novih | S1, S2, S3 |
| 2 | mali hatchback, 5 vrat | ~4,05 × 1,75 m | VB: »supermini« 11,9 mio, najpogostejši v prometu; DE: mali avti 12,0 %; EU: 16 % | S1, S2, S3 |
| 3 | kompaktni SUV | ~4,45 × 1,85 m | Evropa: SUV 54 % novih, od tega 42 % kompaktni (~23 % vseh) | S4 |
| 4 | majhen SUV (crossover) | ~4,2 × 1,78 m | Evropa: 36 % SUV (~19 % vseh novih) | S4 |
| 5 | srednji dostavni kombi (furgon) | ~5,0 × 2,0 m | EU: 1,59 mio novih kombijev 2024; FR: 6,5 mio lahkih gospodarskih (14 % voznega parka) | S5, S6 |
| 6 | srednji karavan (kombi, 5 vrat) | ~4,75 × 1,83 m | DE: srednji razred 9 % novih, večinoma karavani (DE, NL, BE, AT, CH) | S2 |
| 7 | velik SUV | ~4,75 × 1,9 m | DE: terenci 11,3 % novih | S2 |
| 8 | mestni avto (mini) | ~3,6 × 1,65 m | VB, FR, NL: mestni promet; EU segment »mini« | S3 |
| 9 | majhen dostavnik (visoka streha na osnovi osebnega) | ~4,4 × 1,85 m | del lahkih gospodarskih vozil (S5, S6) | S5, S6 |
| 10 | velik dostavnik z visoko streho | ~6,0 × 2,0 × 2,6 m | del lahkih gospodarskih vozil; dostave v mestih | S5 |
| 11 | limuzina srednjega razreda (4 vrata) | ~4,8 × 1,83 m | DE: srednji razred 9 % (manjši del limuzine) | S2 |
| 12 | enoprostorec | ~4,5 × 1,82 m | DE: segment »Vans« | S2 |

Viri: S1 SMMT, Motorparc 2024 (vozni park VB, 36,2 mio, superminiji in »lower medium« 59,2 %); S2 KBA, Neuzulassungen 2024 po segmentih
(SUV 30,2 %, kompaktni 18,7 %, mali 12,0 %, terenci 11,3 %, srednji 9 %); S3 ICCT, European Vehicle Market Statistics 2024/25 (SUV 48 %,
»lower medium« 19 %, »small« 16 %); S4 JATO Dynamics, evropski trg 2024 (SUV 54 %, C-SUV 42 %, B-SUV 36 % SUV); S5 ACEA, registracije
gospodarskih vozil 2024 (kombiji 1.586.688, +8,3 %); S6 SDES, vozni park Francije 1. 1. 2024 (39,3 mio osebnih, 6,5 mio lahkih gospodarskih).

## Vozila (najprej 4)

| # | id | IME | vrsta | dolžina | barva | razlika od resničnih vozil razreda |
|---|---|---|---|---|---|---|
| 1 | dihur | DIHUR | kompaktni hatchback (5 vrat) | 4,28 m | siva, bela, modra, srebrna | poenostavljen profil (nagnjeno zadnje steklo, pokončen rep), ozke luči, široke vodoravne zadnje luči s svetlobnim trakom; brez znakov in vzorcev posameznih izdelovalcev |
| 2 | veverica | VEVERICA | mali hatchback (5 vrat) | 4,05 m | siva, bela, rdeča, modra | solzasti zarometi, šestkotna spodnja maska z mrežo in meglenkami, streha zadaj spuščena, zadnje luči v obliki bumeranga do prtljaznika; brez znakov izdelovalcev |
| 3 | srna | SRNA | kompaktni SUV | 4,45 m | siva, bela, modra, srebrna | deljeni zarometi (ozek dnevni pas zgoraj, glavna luč nižje), velika maska s štirimi letvami, streha zadaj spuščena, široke ležeče zadnje luči s pokončnim LED robom; brez znakov izdelovalcev |
| 4 | zajec | ZAJEC | majhen SUV (crossover) | 4,2 m | siva, bela, modra, sivozelena (streha svetla) | dvobarvna svetla streha z ogledali in plavutasto anteno, trapezni zarometi s pasom dnevnih luči pod njimi, okrogle meglenke, D-stebrički v barvi karoserije, ležeče zadnje luči; brez znakov izdelovalcev |
| 5 | labod | LABOD | srednji dostavni furgon (drsna vrata) | 5,0 m | bela, svetlo siva, srebrna, svetlo modra | kratek pokrov, ozka zgornja maska z dvema letvama med visokimi zarometi z LED robom, široka spodnja odprtina z meglenkama, tovorni bok brez oken s širokim zaščitnim trakom, dvokrilna zadnja vrata s sredinskim šivom, visoke pokončne zadnje luči; izhodišče MROŽ (`promet/regija-sev`), brez zimskega videza; brez znakov izdelovalcev |
| 6 | caplja | ČAPLJA | srednji karavan (5 vrat) | 4,75 m | siva, srebrna, bela, modra | dolga ravna streha do skoraj pokončnih zadnjih vrat, tretje stransko okno s črnim okvirjem na D-stebričku, srebrni strešni nosilci na dveh nogah, medosna razdalja 2,83 m; izhodišče DIHUR; brez znakov izdelovalcev |
| 7 | sraka | SRAKA | velik SUV | 4,75 m | siva, bela, srebrna, modra | pokončna maska z gosto mrežo in svetlim okvirjem, enodelni ležeči zarometi z dnevno lučjo v obliki črke L, srebrna ščita, srebrni strešni nosilci, višja streha (1,72 m) do skoraj pokončnih zadnjih vrat, pokončne zadnje luči v vogalih, medosje 2,87 m; izhodišče SRNA; brez znakov izdelovalcev |
| 8 | krt | KRT | mestni avto (segment »mini«, 5 vrat) | 3,6 m | bela, siva, rdeča, modra | kratek in ozek (1,65 m), kratka previsa, visoka pokončna kabina (streha 1,5 m), medosje 2,3 m; izhodišče VEVERICA; brez znakov izdelovalcev |
| 9 | galeb | GALEB | majhen dostavnik z visoko streho (na osnovi osebnega) | 4,4 m | bela, svetlo siva, koralno rdeča, nebesno modra | daljši pokrov in bolj nagnjen vetrobran kot furgon, ravna streha 1,8 m, tovorni bok brez oken z drsnimi vrati, dvokrilna zadnja vrata, medosje 2,66 m; izhodišče LABOD; brez znakov izdelovalcev |
| 10 | sova | SOVA | velik dostavnik z visoko streho | 6,0 m | bela, svetlo siva, peščena, svetlo modra | 6,0 × 2,0 × 2,6 m (fizika zavrne več kot 6,4 m), dolgo medosje, visok tovorni del brez oken, drsna vrata, dvokrilna zadnja vrata; izhodišče LABOD; brez znakov izdelovalcev |
| 11 | kanja | KANJA | limuzina srednjega razreda (4 vrata) | 4,8 m | siva, srebrna, bela, modra | stopničasti zadek s pokrovom prtljažnika in robom na njem, nizka streha 1,46 m, zadnja klop naprej; izhodišče ČAPLJA; brez znakov izdelovalcev |
| 12 | vrabec | VRABEC | enoprostorec | 4,5 m | siva, srebrna, bela, modra | visoka streha 1,7 m, dolg nagnjen vetrobran daleč naprej, kratek pokrov, trikotno okno pred vrati, skoraj pokončna zadnja vrata, brez oblog in meglenk terenca; izhodišče SRNA; brez znakov izdelovalcev |

Trikotniki (Normalni, zunanji plašč, `Render.kitInfo`): DIHUR 1352, VEVERICA 1398, SRNA 1396, ZAJEC 1388 (3. 12.: manj odsekov lokov koles
in strešnega spojlerja, manjše sklede luči; VEVERICA brez senčnega traku pod ramensko črto, ta je stal 88). JAZBEC preimenovan v DIHUR
(JAZBEC je na `promet/regija-vev`; LISICA je avto v `js/cars/`).

## Vozila 5–8

Imena preverjena 3. 12. na `main`, `promet/regije`, vseh vejah `promet/*` in v opisih PR #1403–#1414. BOBER gradi `promet/regija-sam`
(#1403), zato furgon dobi drugo ime: `labod` LABOD (prost). Ostala: 6 `caplja` ČAPLJA (narejen 3. 12. kot HERMELIN, `ord` 125; preimenovan, ker je HERMELIN prej zasedla `promet/regija-sev`), 7 `sraka` SRAKA (narejen 3. 12. kot DAMJAK, `ord` 127; preimenovan, ker je DAMJAK prej zasedla `promet/regija-vev`),
8 `krt` KRT; furgon in naslednji `ord` 126 naprej. Ne uporabi: LISICA, JELEN, JEŽEK, KUNA, VIDRA, MIŠKA (avti), POLH, MUFLON, ŠTORKLJA,
SVIZEC, ZUBER, JAZBEC, BOBER, KOJOT, RAKUN, HERMELIN, BIVOL, ŽERJAV, PANDA, MAKAK, ORIKS, DAMJAK (druge regije).

ČAPLJA (prej HERMELIN): 1362 zunanjih trikotnikov, notranji blok 1436 (Normalni); kolesa `seg: 16`. Izpeljan iz `dihur.js` s preslikavo (skripta v predaji
PR #1405): osi na `a` 1,41 / `b` 1,42 (loki koles in robovi vrat premaknjeni), nove sekcije strehe, spojler, tečaji, zadnji brisalec, antena.
LABOD: 1398 zunanjih, notranji blok 1364 (Normalni; Visoki 1566 / 1720). Izhodišče `mroz.js` z veje `promet/regija-sev` (isti razred); brez soli in LED letve,
brez strešnih nosilcev, manj odsekov lokov, poenostavljen strešni rob in sedeži; `ord` 126.
SRAKA (prej DAMJAK): 1358 zunanjih, notranji blok 1364 (Normalni; Visoki 1526 / 1720). Izhodišče `srna.js`, raztegnjen na 4,75 × 1,9 m (osi tako, da loki ostanejo na mestu);
poenostavljeni sedeži, volan in merilniki kot pri LABODU; `ord` 127.
Slike: carshots `--no-race` s skripto, ki naloži `js/promet/<id>.js` in kliče `Core.prometAdd()` (vozila regij so v `<template>`).
KRT: 1372 zunanjih, notranji blok 1374 (Normalni; Visoki 1510 / 1730). Izhodišče `veverica.js`, x raztegnjen na 3,6 × 1,65 m (osi sorazmerno), streha +6 cm
(stebrički, tečaji, antena z njo); loki koles n=5, brez stikov odbijačev (stali so 44); `ord` 128.
GALEB: 1358 zunanjih, notranji blok 1366 (Normalni; Visoki 1526 / 1722). Izhodišče `labod.js`, 4,4 × 1,84 m, streha −8 cm, vetrobran 15 cm nazaj
(daljši pokrov), pregrada nižja; brez stikov odbijačev; `ord` 129. Imena KRT, GALEB, SOVA, KANJA, VRABEC preverjena 3. 12. (4. seja) na vseh vejah `promet/*`,
v `js/cars` in opisih PR #1403–#1414: prosta.
SOVA: 1366 zunanjih, notranji blok 1388 (Normalni; Visoki 1542 / 1744). Izhodišče `labod.js`, raztegnjen na 6,0 × 2,0 m, streha 2,6 m; `ord` 130.
KANJA: 1304 zunanjih, notranji blok 1399 (Normalni; Visoki 1432 / 1755). Izhodišče `caplja.js`; nove zadnje sekcije (prtljažnik), brez zadnjega brisalca, četrtinskega
okna in strešnih nosilcev; notranjost poenostavljena (brez ročic oken in reber hladilnika, volan 8 odsekov); `ord` 131.
VRABEC: 1376 zunanjih, notranji blok 1390 (Normalni; Visoki 1548 / 1746). Izhodišče `srna.js`, 4,5 × 1,82 m, streha +13 cm, vetrobran in pokrov 43 cm naprej
(armatura, brisalca, tečaj z njima), brez oblog, meglenk in spodnjih ščitnikov terenca; volan 8 odsekov, zračnika en disk; `ord` 132.
