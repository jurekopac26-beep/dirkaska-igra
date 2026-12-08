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

## Možnosti (izbira z enim »ok«, stran Odločitve)
| | meja | raven 2 (en oktaeder krošnja + en debla) |
|---|---|---|
| **A** (privzeto) | 90 m | — |
| **B** | 90 m | dlje od 180 m |
| **C** | 60 m | — |

Preizkus: `?lodd=A|B|C`, `?lodd=0` izklopi. Po izbiri ostane samo izbrana (`TREE_LOD_DEF`).

## Meritve (`PERF_ONLY=… node tests/browser/perf.test.mjs`, telefon 844×390, NIZKA)
MERITVE

Golden `tests/golden/perf.json` samo prek `golden.yml` v Actions.

## Preizkus
`node tests/lod-dreves.test.js`: lažja oblika na izmišljenem drevesu (ploskve, obris, barve, normale, raven 2) in vrata (samo NIZKA,
`ownRnd`, privzeta A, gora tudi).
