# Optimizacija: skupni gradnik `js/world-prelaz.js` (partyslo, O-3-14 / O-3-16)

Lastnik: partyslo · Predaja: v PR (razdelek »Predaja«)

## Cilj
Manj klicev risanja in oglišč na vseh progah, ki jih gradi `js/world-prelaz.js`, brez vidne razlike iz kamere za avtom. Cilj **−15 %** klicev ali oglišč; pod ~5 % pridobitve: predaja brez kode.

## Načrt
1. Izmeri delež gradnika na 4–6 predstavniških progah (`PERF_ONLY=<id> node tests/browser/perf.test.mjs`, telefon).
2. Spajanje statičnih mrež istega materiala, instanciranje ponovljenih predmetov, LOD ali redčenje oddaljenih.
3. Meritve pred/po v predaji; `npm run golden:update` na koncu.

## Izključeno
- Datoteke posameznih prog (`js/world-<id>.js`), `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`.
- Fizika vožnje, trki, zamrznjene proge, kamere, gledalci, promet; kosi, ki jih spreminjajo drugi odprti PR.

## Izid (3. 12. 2026): pod pragom, predaja brez kode
Meritve: telefonske nastavitve, 6 mest kot `tests/browser/perf.test.mjs`; klici povprečje/največ, tisoč oglišč povprečje/največ; »prelaz« = delež gradnika (klici, oglišča).

| proga | pred | prelaz | A: ceste+ploščice+scenerija | B: + rastje 2× celice | C: samo ceste |
|---|---|---|---|---|---|
| sacalobra | 247/295 · 672/876 | 134 · 442k | 218/259 · 744/**963** | 198/243 · 911/**1288** | 235/279 · 684/893 |
| portomoniz | 245/295 · 659/815 | 143 · 461k | 222/265 · 797/**998** | 205/241 · 942/**1218** | 237/282 · 678/848 |
| kanaba | 210/271 · 619/787 | 141 · 520k | 192/239 · 704/892 | 171/213 · 941/**1202** | 205/258 · 634/796 |
| izoard | 190/232 · 428/543 | 100 · 283k | 177/213 · 499/585 | 162/187 · 685/853 | 184/223 · 436/547 |
| savusavu | 191/226 · 507/610 | 66 · 225k | 172/207 · 585/684 | 154/200 · 705/900 | 187/225 · 515/621 |
| trebevic (kontrola) | 161/190 · 364/433 | 99 · 310k | – | 161/190 · 364/433 (enako) | – |

- **B** (−15 do −20 % klicev) in **A** (−7 do −12 %) presežeta tvrdo mejo testa 900k oglišč na najbolj obremenjenem mestu (krepko): spojene mreže izgubijo izločanje po vidnem polju in razdalji, rastline največ (Sacalobra +145k za −9 klicev).
- **C** (spajanje dveh sosednjih kosov ceste) je pod mejo, a prinese le −2 do −5 % klicev: pod pragom ~5 %, zato koda ni v PR.
- Največji porabniki klicev so drevesa, rastline in ploščice terena, ki so že instancirani ali po celicah; brez dodatnih oglišč jih ni mogoče združiti.

## Predaja
- Spajanje v `world-prelaz.js` samem ne doseže −15 % znotraj proračuna oglišč. Pot naprej: **redčenje ali LOD oddaljenih rastlin in ploščic** (npr. ploščice `on === 2` z redkejšo mrežo, rastline nad ~150 m po vsaki drugi), ki sprosti oglišča za spajanje (A/B). To spremeni videz v daljavi: najprej slike zdaj/potem in odločitev uporabnika.
- Tehnična opomba za nadaljevanje: brskalniški testi delijo semenski `Math.random` z dirko; vsaka spojena gradnja mora porabiti enako število UUID-jev (4 žrebi na UUID) kot stara (`generateUUID` za manjkajoče mreže, spojene mreže na zasebnem generatorju). Pazi na lokalni `const big` v bloku jezer (TDZ).
- **Nadaljevanje (9. 12.):** LOD oddaljenih dreves je prevzel ločen PR #1651 (`optimizacija/lod-dreves`, prelazi in gora; izbira A/B/C na strani Odločitve). Ta PR ostane samo dokument; koda `js/world-prelaz.js` je enaka `main`, zato se videz prog ne spremeni.
- Pričakovani spori: **ni jih** (nova datoteka v `docs/`); #1061, #1651 in #1665 spreminjajo `js/world-prelaz.js`, ki ga ta PR ne spreminja.
- Poskusna koda (različice A, B, C) je v zgodovini veje (commiti 58f3dd0, 0f28707, 6248db4, 1e1262a), zadnji commit jo vrne na `main`.
