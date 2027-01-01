# Drevesa: lažja oblika dlje od 60 m (NIZKA)

Skupna rešitev namesto #1451, #1452, #1456, #1459 in #1481 (vsaka je reševala eno progo ali en del ceste): **en LOD dreves za vse
prelaze (`js/world-prelaz.js`) in gorske svetove (`js/world-gore.js`)**, samo na telefonu (NIZKA, `LOD.tier === 0`). **Zamrznjene proge (`test: true`, `pending: true`) so izključene**: na njih se
`treeLod` vrne takoj (brez medpomnilnikov, brez `ownRnd`), zato ostanejo enake kot na `main`.

## Kako deluje
- Drevesa so v kosih `IChunks` (InstancedMesh). Za vsak kos se ob gradnji naredi lažja oblika iz polne: vsak kos drevesa (krošnja,
  deblo, palica) z več kot 8 ploskvami postane oktaeder v svojem okvirju, ×1,17 (enak obris z vseh strani), z barvami lastnih skrajnih
  oglišč. Manjši kosi ostanejo, kot so.
- Vsako sličico (`dyn.afterCam`) kos zamenja samo geometrijo: polno, če je katero njegovo drevo bližje od meje, sicer lažjo. **Isti
  mesh, iste instance, ista senčna kopija: nobenega novega klica risanja.**
- Novi medpomnilniki nastanejo pod Worldovimi števili (`API.ownRnd`), zato dirka s semenom ostane enaka.
- Ni pokrito: kozorogi in mlada drevesa v gori so zliti v kose pokrajine.

## Izbira: možnost C, meja 60 m
Ponujene so bile tri: A meja 90 m, B meja 90 m in druga raven dlje od 180 m, **C meja 60 m**. Izbrana je C: »ok« uporabnika 9. 12.
na strani Odločitve (`lod-dreves-1651-0812`); v kodi `TREE_LOD_D = 60`, A, B in druga raven so odstranjene. `?lodd=0` LOD izklopi (za slike pred/po).

## Meritve (`PERF_ONLY=… node tests/browser/perf.test.mjs`, telefon 844×390, NIZKA)
Oglišča na sličico, povprečje / največ (tisoč); klici risanja nespremenjeni povsod (izoard 190, koli 183, kanaba 210, tapini 84, chamarel 171).

| proga | brez (main) | A (90 m) | B (90 m + 180 m) | **C (60 m, izbrana)** |
|---|---|---|---|---|
| Izoard | 428 / 543 | 419 / 526 | 419 / 526 | 409 / 526 |
| Koli | 635 / 754 | 591 / 693 | 589 / 693 | 573 / 687 |
| Kanaba | 620 / 789 | 587 / 762 | 587 / 762 | 554 / 701 |
| Tapini | 246 / 271 | 213 / 239 | 210 / 234 | 205 / 239 |
| Chamarel | 542 / 804 | 501 / 703 | 501 / 703 | 466 / 641 |
| **skupaj povprečje** | 2471 | 2311 (−6,5 %) | 2306 (−6,7 %) | 2207 (−10,7 %) |

## Slike pred/po (kamera za avtom, NIZKA, 1280×720)
`node tools/shot.mjs koli chamarel kanaba --m 400,1500 --nizka --velika --lezece --pred origin/main`: spremenjenih pikslov
Koli 0,01 % / 0,12 %, Chamarel 0,01 % / 0 %, Kanaba 0,09 % / 0,38 % (400 m / 1500 m); razlika je samo na daljnih krošnjah na vrhu slike.

| proga, 1500 m | pred · po · razlika |
|---|---|
| Kanaba (največja razlika, 0,38 %) | ![Kanaba](slike/lod-dreves/kanaba-1500m-primerjava.webp) |
| Koli | ![Koli](slike/lod-dreves/koli-1500m-primerjava.webp) |
| Chamarel | ![Chamarel](slike/lod-dreves/chamarel-1500m-primerjava.webp) |

Posamezno: [Kanaba pred](slike/lod-dreves/kanaba-1500m-pred.webp), [Kanaba po](slike/lod-dreves/kanaba-1500m-po.webp).

Golden `tests/golden/perf.json` samo prek `golden.yml` v Actions.

## Preizkus
`node tests/lod-dreves.test.js`: lažja oblika na izmišljenem drevesu (ploskve, obris, barve, normale) in vrata (samo NIZKA, meja 60 m,
`ownRnd`, zamrznjene proge brez LOD, `?lodd=0`, gora tudi).
