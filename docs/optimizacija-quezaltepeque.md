# Optimizacija: Quezaltepeque, Salvador – manj klicev risanja in oglišč (O-3-16, partyslo)

Lastnik: partyslo (O-3-16)

**Cilj:** ista slika, manj dela za telefon. Zdaj (`tests/golden/perf.json`): največ 280 klicev risanja, 863 tisoč oglišč (blizu meje ~300 / ~900 tisoč). Cilj: vsaj −15 % klicev ali oglišč, slika enaka.

**Kako**
1. Izmeri: `perf.json` za `quezaltepeque`, kje so klici in oglišča (drevesa doline `qzTreeGeo`, grmovje na lavi, hiše in koče, servisne ceste, obzorje z vulkanom, tribune).
2. Spoji statične mreže istega materiala (`mergeGeometries`), instanciraj ponovljene predmete (drevesa, palme, grmi, koče), oddaljene ploskve in drevesa z manj oglišči (LOD), kjer se ne vidi.
3. Primerjaj sliko pred in po iz kamere za avtom (`chase`); razlike ne sme biti videti. Slike zdaj/potem v predajo, ne v commit.

**Meje:** brez sprememb fizike, brez novih gledalcev ali kamer, brez sprememb zamrznjenih prog. Samo `js/world-quezaltepeque.js`, po potrebi `tools/quezaltepeque/build.py` (brez sprememb podatkov proge) in povezani testi (`tests/quezaltepeque.test.js`).

**Ne spreminjaj:** `js/world-rbring.js` (skupni gradnik vseh prog; odločitev pri #1432), `js/world-chase-bt*.js` (biketraveler, #982), `js/world-realizem15-quezaltepeque.js` (croatiadata, #1080), `js/tracks/quezaltepeque.js` (#1060, #783), `docs/proge/quezaltepeque.md`.

**Konec:** `npm run test:related`, `node tools/stamp.js --check`, `npm run golden:update` na koncu; commit lokalno, push največ enkrat na uro.

## Ugotovitev (3. 12., prevzem biketraveler, seja P2)

Meritev `node tools/obremenitev.mjs quezaltepeque` (telefon, NIZKA, 6 vzorcev na krogu, svež `main` 69ea2be):

| | klici | tisoč oglišč |
|---|---|---|
| `perf.json` (zastarelo) | 245 povprečno, 280 največ | 863 največ |
| zdaj, 6 vzorcev | 231 povprečno, 265 največ | 424 povprečno, 530 največ |

Kje nastane (povprečje vzorcev, klici / tisoč oglišč): `world-rbring.js` 70 / 210, avti in učinki (`render.js`) 116 / 112, `world.js` 15 / 33, `world-chase-bt*` 20 / 42, obzorje 1 / 11, gledalci 2 / 7, **`world-quezaltepeque.js` 1 / 5** (servisne ceste; hiše gredo v skupne kose).

- V dovoljenih datotekah je torej ~1 % oglišč in en klic; −15 % tam ni dosegljivo. `ck: 2` (dvakrat večji kosi) proga že ima.
- Proti zapisanemu v `perf.json` je proga zaradi sprememb drugod že pri −39 % oglišč (530 proti 863 tisoč) in pod mejama ~300 / ~900 tisoč.
- Več bi dal samo skupni graditelj `world-rbring.js` (odločitev pri #1432) ali `rob` iz #982.

**Predlog:** PR brez kode zapreti kot presežen; vrstico `quezaltepeque` v `perf.json` osveži naslednji `golden:update` na zbirni veji.
