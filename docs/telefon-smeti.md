# Telefon: manj smeti v pomnilniku med vožnjo

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): najdaljše sličice in premori čistilca pomnilnika (GC) v profilu Chrome.
2. Glavna zanka, tekmeci (AI), promet in kamera: novi objekti, polja in vektorji vsako sličico zamenjani z vnaprej ustvarjenimi (ponovna uporaba). Obnašanje igre mora ostati enako (zlati testi brez razlike).
3. Ne posega v: pripravo risanja in matrike (#1400), zvok (`telefon/zvok`), HUD (`telefon/hud`), delce (`telefon/delci`), gradnjo sveta ob startu (#1422).
4. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
5. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.

## Izid meritve (3. 12. 2026): ustavljeno, pridobitev premajhna

Telefonski profil (`tools/zatikanje-start.mjs`, 844×390, CPU ×4, 22 avtov, 8 s = 480 sličic; Chrome profil, sled GC in vzorčenje dodeljevanja HeapProfiler):

- Spa: JS sličice 33,2 / p95 51,9 / max 73,4 ms; GC 103 malih (povp. 3,7, max 8 ms) + 1 velik. Pembrey: 31,9 / 54,6 / 76,3 ms; 98 malih (3,1 ms) + 3 veliki.
- Vsi premori GC znotraj sličic: **2,8–2,9 % časa sličice** (0,8–0,9 ms od ~30 ms), že vse skupaj pod mejo 5 %.
- Smeti ~640 KB/sličico: fizika avtov `stepCS` 13 %, `_qMain` 7 %, risanje (three, render.js) ~33 %, zvok ~9 %. V obsegu teme (glavna zanka, AI, promet, kamera) le ~17–25 % → najboljši primer ~0,2 ms/sličico (**~0,7 %**).
- Zatikanje: najdaljše sličice so risanje (43–59 ms) in vrhovi simulacije (do 48 ms), ne GC. Največji premor je velik GC v **1. sličici po zelenem** (97–134 ms): ostanek gradnje sveta ob startu (#1422), ne smeti med vožnjo; drugi veliki GC sredi vožnje 22–24 ms.

Zato brez sprememb kode. Če kdaj: največ smeti ustvarja fizika (`stepCS`, ni v obsegu, fizika se ne spreminja) in priprava risanja (#1400); velik GC na startu sodi k #1422.

## Nadaljevanje (3. 12. 2026): lusail in montreal po #1424, ustavljeno

Orodje #1424 (`tools/telefon-zatikanje.mjs`: Pixel 7, CPU ×4, 30 s, 22 avtov), z dodanim zapisom sličice vsakega MajorGC; po dve meritvi:

| Proga | najdaljša | MajorGC (sličica: ms) | MinorGC / 30 s | najdaljša brez sličic 0–1 |
|---|---|---|---|---|
| lusail | 93 / 167 | – / 0: 110, 453: 24 | 20 / 171 | 93 / 84 |
| montreal | 211 / 227 | 0: 147, 887: 29 / 1: 177, 819: 35 | 159 / 156 | 99 / 87 |

- **Najdaljša sličica je vedno velik MajorGC v 1. ali 2. sličici po zelenem** (110–177 ms): ostanek gradnje sveta in odštevanja (#1422), ne smeti med vožnjo. MajorGC med vožnjo traja 24–35 ms. Brez prvih dveh sličic je najdaljša sličica že **84–99 ms** (cilj < ~100 ms).
- Število MinorGC na isti progi niha med meritvami (lusail 20 ↔ 171): odvisno od velikosti mlade generacije V8, ne od proge. Seznam sedmih »GC-prog« iz #1424 zato ni zanesljiv.
- **Nove geometrije med vožnjo niso nove:** v 10 s sta na montreal nastali le 2 (`marbles`, `rubberline`, ena na krog); ~84 je obstoječih (škatle in ploskve v skupinah), ki se prvič narišejo in jih `Render.info()` šele takrat šteje. To ni vir smeti.
- Smeti v KB/sličico (HeapProfiler, vključno s pobranimi; lusail / montreal; skupaj 537 / 613): `stepCS` 62 / 69, `_qMain` 43 / 42, three (`Yi`, `setup`, `Wi`) 59 / 65, `aiDrive` 29 / 28, `rbAirStep` (world-rbring) 32 / –, zvok `waterGen`+`lay` – / 53, `Math.hypot` 19 / 14, `_step` 18 / 20, `updateCars` 17 / 17, `emitFx` 16 / 17, posadka v boksih (`crArm`, `crPose`, `crRig`, `crewMan`, `updateCrew`) 32 / 32, `pitAt` 9 / 9, `sort` 7 / 7, `_drs` 5 / 11, `_tow` 6 / 6, `wallCollide` 6 / 6, `carFx` 6 / 7.
- Jedro brez risanja v Node (lusail, 22 avtov): 152 KB/sličico, od tega `stepCS` 78, `aiDrive` 15, `hypot` 12, `_drs` 11, `_step` 10.

Zato brez sprememb kode: glavni viri smeti so v izključenih delih (fizika `stepCS`, `aiDrive`, `updateCars`/`emitFx`/`carFx`, priprava risanja v three, `world-*.js`, zvok); dovoljeni deli (`_step`, `pitAt`, `_drs`, `_tow`, posadka) so skupaj ~15 % smeti in ne vplivajo na najdaljšo sličico. Za najdaljšo sličico je prava tema velik GC na startu (#1422).

## Nadaljevanje (3. 12. 2026): kaj sproži stanje »veliko GC«; ustavljeno brez kode

Orodje #1424 (Pixel 7, CPU ×4, 30 s, 22 avtov) s Chromovima zastavicama `--js-flags=--trace-gc --trace-memory-reducer`, vsak GC pripisan sličici.

| Proga | MinorGC / 30 s (po šestinah) | MajorGC (sličica: ms) | V8 pred tem | najdaljša | p95 |
|---|---|---|---|---|---|
| silkeborg | 184 (72 31 33 22 13 13) | 0: 92 (reduce), 745: 15 | memory reducer: low alloc → 175,7 → 77,7 MB | 77 | 40,5 |
| lusail | 179 (73 30 35 20 10 11) | 0: 142 (reduce), 696: 25 | memory reducer: low alloc → 207,2 → 88,0 MB | 227 | 38,2 |
| montreal | 171 (73 31 32 18 7 10) | 0: 124 (reduce), 737: 21 | memory reducer: low alloc → 232,6 → 109,9 MB | 184 | 48,6 |
| caracoles | 15 (4 2 3 2 2 2) | 129: 6, 134: 6 | brez `reduce` v oknu (zasedeno ostane 210 MB) | 71 | 35,4 |

- **Sprožilec ni dogodek v igri, ampak V8 »memory reducer«.** Ko se svet zgradi, ostane razdrobljena stara generacija (zadnji navadni Mark-Compact ob gradnji: 119–164 MB → 73–84 MB živih, zasedeno pa ostane 174–205 MB). ~8 s pozneje V8 presodi, da igra malo dodeljuje (»low alloc«, izkoriščenost > 99,3 %: hitri GC proti ~1 MB na sličico), in zažene `Mark-Compact (reduce)`. Ta zgosti vso staro generacijo (zasedeno 176–233 → 78–110 MB): **premor 92–142 ms** (×4) in to je najdaljša sličica.
- Isti GC **skrči mlado generacijo** na najmanjšo (~2 MB). Zato je potem ≈ 180 MinorGC / 30 s, ki jih je s časom manj (72 → 13 na šestino), ker V8 mlado generacijo spet počasi poveča. Brez tega GC v oknu meritve je MinorGC 15–30 (caracoles zdaj, prej lusail 20), najdaljša sličica pa pod 100 ms.
- Zakaj »niha med vožnjami«: odvisno od tega, ali `reduce` pade v 30-sekundno okno (časovnik V8, hitrost stroja), ne od proge ali vožnje.
- MinorGC v tem stanju (povp. 2,5–2,6 ms, največ 6,9 ms) skupaj stanejo **0,37–0,40 ms na sličico (1,6 %)**; tudi če bi izginile vse, bi bil p95 nižji za največ ~2,5 ms (~6 %), najdaljša sličica pa nespremenjena. Smeti v dovoljenih delih (`_step`, `pitAt`, `_drs`, `_tow`, posadka) so ~15 % vseh → ~0,06 ms na sličico. Zato brez kode.
- **Za #1422 (start dirke):** dolg premor je cena zgoščevanja smeti, ki ostanejo od gradnje sveta. Manjši bo, če gradnja ustvari manj začasnih objektov, ki preživijo v staro generacijo (začasna polja in objekti v dolgih sinhronih zankah gradnje). Ali pa naj zasedeni pomnilnik ob koncu gradnje ostane blizu živega (~80 MB), da `reduce` nima česa zgoščevati.
