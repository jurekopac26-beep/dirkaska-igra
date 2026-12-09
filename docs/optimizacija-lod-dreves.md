# Drevesa: lažja oblika dlje od ~90 m (NIZKA)

Skupna rešitev namesto #1451, #1452, #1456, #1459 in #1481 (vsaka je reševala eno progo ali en del ceste): **en LOD dreves za vse
prelaze (`js/world-prelaz.js`) in gorske svetove (`js/world-gore.js`)**, samo na telefonu (NIZKA, `LOD.tier === 0`).

## Kako deluje
- Drevesa so v kosih `IChunks` (InstancedMesh). Za vsak kos se ob gradnji naredi lažja oblika iz polne: vsak kos drevesa (krošnja,
  deblo, palica) z več kot 8 ploskvami postane oktaeder v svojem okvirju, ×1,17 (enak obris z vseh strani), z barvami lastnih skrajnih
  oglišč. Manjši kosi ostanejo, kot so.
- Vsako sličico (`dyn.afterCam`) kos zamenja samo geometrijo: polno, če je katero njegovo drevo bližje od meje, sicer lažjo. **Isti
  mesh, iste instance, ista senčna kopija: nobenega novega klica risanja.**
- Novi medpomnilniki nastanejo pod Worldovimi števili (`API.ownRnd`), zato dirka s semenom ostane enaka.
- Ni pokrito: kozorogi in mlada drevesa v gori so zliti v kose pokrajine.

## Možnosti in izbira
**Izbrana C (60 m)**: »ok« uporabnika 9. 12. na strani Odločitve (`lod-dreves-1651-0812`); A in B sta iz kode odstranjeni.

| | meja | raven 2 (en oktaeder krošnja + en debla) |
|---|---|---|
| A | 90 m | — |
| **B** | 90 m | dlje od 180 m |
| **C (izbrana)** | 60 m | — |

V kodi: `TREE_LOD_D = 60`; `?lodd=0` LOD izklopi.

## Meritve (`PERF_ONLY=… node tests/browser/perf.test.mjs`, telefon 844×390, NIZKA)
Oglišča na sličico, povprečje / največ (tisoč); klici risanja nespremenjeni povsod (izoard 190, koli 183, kanaba 210, tapini 84, chamarel 171).

| proga | brez (main) | A | B | C |
|---|---|---|---|---|
| Izoard | 428 / 543 | 419 / 526 | 419 / 526 | 409 / 526 |
| Koli | 635 / 754 | 591 / 693 | 589 / 693 | 573 / 687 |
| Kanaba | 620 / 789 | 587 / 762 | 587 / 762 | 554 / 701 |
| Tapini | 246 / 271 | 213 / 239 | 210 / 234 | 205 / 239 |
| Chamarel | 542 / 804 | 501 / 703 | 501 / 703 | 466 / 641 |
| **skupaj povprečje** | 2471 | 2311 (−6,5 %) | 2306 (−6,7 %) | 2207 (−10,7 %) |

Slike pred/po (`tools/shot.mjs koli chamarel --m 400,1500 --nizka --velika --pred origin/main --q lodd=…`): spremenjenih pikslov
A 0–0,02 %, B 0–0,02 %, C 0–0,12 % (samo nekaj daljnih debel na vrhu slike). B skoraj nič ne doda (dlje od 180 m je dreves malo).

Golden `tests/golden/perf.json` samo prek `golden.yml` v Actions.

## Preizkus
`node tests/lod-dreves.test.js`: lažja oblika na izmišljenem drevesu (ploskve, obris, barve, normale) in vrata (samo NIZKA,
`ownRnd`, 60 m, gora tudi).
