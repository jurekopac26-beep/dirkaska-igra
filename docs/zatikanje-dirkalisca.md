# Zatikanje na dirkališčih na hitri napravi (30. 12. 2026)

Lastnik: jure.kopac26. Veja `zmogljivost/zatikanje-dirkalisca-3012`. Orodje: `node tools/zatikanje-dirkalisce.mjs`. Testa: `tests/zaslon-takt.test.js`, `tests/browser/zatikanje-izrez.test.mjs`. Telefon med dirko: `docs/zatikanje-dirka.md`.

Povod: Suzuka, 1 krog, 8 avtov, suho, dan, na računalniku se zatika, čeprav posnetek ne pokaže nobenega odseka pod 20 sličicami na sekundo.

## Na kratko

- **Takt sličic se na hitrih zaslonih ne preklaplja več.** Na 120, 144, 160, 165 in 200 Hz je igra med vožnjo do 53-krat na minuto preklopila med vsako in vsako drugo (ali tretjo) osvežitvijo. Zdaj nikoli. To je najverjetnejši vzrok občutka zatikanja; preverjeno s simulacijo, na pravem hitrem zaslonu še ne.
- **Grafična kartica dobi manj dela**: na Suzuki na VISOKI 40 % manj oglišč (povprečje 710 → 429 tisoč, največ 1115 → 669 tisoč), slik nad 900 tisoč oglišč 1973 → 0. Slika je ista do pike.
- **Med dirko se ne prevede noben nov senčilnik** (prej eden na Spa in Silkeborgu).
- **Delo procesorja na sliko je praktično enako** (sredina okoli 4 ms, prej in potem). Najdaljše posamezne slike so čiščenja pomnilnika in šum meritve, ki ju ta veja ne odpravi.

## 1. Takt sličic (ločeno od obremenitve grafike)

Igra nad 104 Hz riše vsako k-to osvežitev zaslona (`js/game.js`, `vsync`). Osvežitev je ocenila iz spodnje četrtine razmikov med klici, tudi ko je sama že izpuščala slike; ocena je zato nihala okoli meje in k se je menjal.

Zdaj: ocena je povprečje razmikov blizu spodnje četrtine (daljše slike in neenakomerni klici je ne premaknejo). Ko je k nad 1, štejejo samo razmiki po izpuščenem klicu, k pa se zamenja šele, ko je zaslon jasno drug: kapica se vklopi nad 104 Hz in izklopi pod 101 Hz.

| Zaslon | Preklopov k na minuto prej | potem | Sličic na sekundo potem |
|---|---|---|---|
| 60, 75, 90, 100 Hz | 0 | 0 | kot zaslon |
| 120 Hz | 30 | 0 | 60 |
| 144 Hz | 31 | 0 | 72 |
| 160 Hz | 31 | 0 | 53 |
| 165 Hz | 53 | 0 | 55 |
| 200 Hz | 29 | 0 | 67 |
| 240 Hz | 0 | 0 | 60 |
| 100 Hz, klici ±0,5 ms | 6 | 0 | 100 |
| 102 Hz, klici ±0,5 ms | 105 | 0 | 102 |
| 105 Hz, klici ±0,3 ms | 0 | 0 | 52 |

Simulacija 60 s, klici zaslona ±0,15 ms, kjer ni drugače zapisano; `tests/zaslon-takt.test.js` jo ponovi. Fizika teče ves čas s korakom 1/120 s in se ne spremeni.

## 2. Obremenitev grafike

- **Mreže, ki mirujejo, se zunaj pogleda ne rišejo** (`js/render.js`, `stillList`): three.js jih je preverjal z obsegajočo kroglo, ki je pri dolgih kosih (ograje, robniki, tribune) velika kot pol proge. Zdaj velja škatla. Mreža, ki ji točke premika senčilnik (zastave, valovi), ostane, kot je bila.
- **Rastlinje na VISOKI** se odreže po kosih, kot se je že na nižjih stopnjah.
- **Sence na SREDNJI in VISOKI**: v senčni prehod gredo samo predmeti, katerih senca lahko pade v pogled.
- **Senčilnik kolesnic v zemlji** se na progah s peskom prevede pred startom.

### Meritev: ves krog, 8 avtov, suho, dan

Prej (`main`) in potem sta tekla hkrati, ista dirka sliko za sliko. Čas je delo glavne niti; programski risalnik pik ne riše, zato korist na pravi kartici tu **ni** izmerjena v ms, samo v ogliščih in klicih. Oglišča v tisočih, povprečje / največ.

| Proga | Čas slike p50 / p95 / p99 / največ (ms) | Slik > 25 ms | Klici | Oglišča | Slik nad 900 tisoč |
|---|---|---|---|---|---|
| **VISOKA** | | | | | |
| suzuka | 3,8/7,0/9,2/20,4 → 3,8/7,0/9,2/20,5 | 0 → 0 | 203/264 → 136/182 | 710/1115 → 429/669 | 1973 → 0 |
| spa | 4,4/8,0/10,9/22,2 → 4,1/7,9/11,0/59,0 | 0 → 4 | 210/431 → 132/390 | 757/1527 → 442/1383 | 2373 → 98 |
| silkeborg | 3,9/7,3/10,3/18,2 → 4,0/7,4/9,9/17,9 | 0 → 0 | 194/387 → 149/350 | 645/1350 → 538/1265 | 52 → 50 |
| monaco | 3,5/6,5/8,7/22,9 → 3,4/6,3/8,6/15,6 | 0 → 0 | 170/246 → 154/213 | 668/915 → 561/807 | 29 → 0 |
| **SREDNJA** | | | | | |
| suzuka | 3,0/5,6/8,1/18,6 → 3,0/5,5/8,1/21,8 | 0 → 0 | 167/208 → 137/181 | 523/743 → 425/650 | 0 → 0 |
| spa | 4,0/7,9/11,3/29,3 → 3,8/7,6/10,4/19,2 | 1 → 0 | 155/232 → 128/205 | 531/925 → 430/775 | 23 → 0 |
| silkeborg | 4,1/7,7/10,9/18,1 → 3,8/7,3/9,7/30,7 | 0 → 1 | 166/206 → 147/197 | 552/790 → 525/750 | 0 → 0 |
| monaco | 3,5/6,8/9,2/22,9 → 3,6/7,1/9,4/15,5 | 0 → 0 | 166/243 → 144/218 | 666/913 → 554/809 | 66 → 0 |
| **NIZKA** | | | | | |
| suzuka | 3,9/7,5/10,5/24,0 → 3,7/7,2/9,9/37,0 | 0 → 1 | 143/176 → 129/163 | 458/629 → 385/570 | 0 → 0 |
| spa | 4,4/8,4/11,3/38,9 → 4,0/8,0/11,0/33,5 | 1 → 1 | 145/202 → 121/193 | 412/649 → 336/518 | 0 → 0 |
| silkeborg | 3,8/7,2/9,7/16,3 → 3,6/6,9/9,9/15,2 | 0 → 0 | 144/186 → 136/182 | 391/596 → 373/582 | 0 → 0 |
| monaco | 3,7/6,8/9,6/17,3 → 3,6/6,5/8,5/28,3 | 0 → 1 | 136/194 → 125/183 | 559/789 → 489/714 | 0 → 0 |

Slike nad 25 ms na Spa, VISOKA, potem: 59 ms veliko čiščenje pomnilnika (54 ms), 28,5 ms prvo risanje sledi gume (0,5 MB), dve (37 in 28 ms) brez najdenega vzroka. Čiščenje pade enkrat na krog, trenutek je naključen; zato »največ« ni primerljiv med tekoma.

### Preverba spomina (memory3)

Preverba »GPU geometries do not grow« je na veji padla; vzrok je izmerjen, uhajanja ni:

- Test izmeri stanje po sličici, v kateri je vsem predmetom izklopljen `frustumCulled`. Novo izrezovanje te nastavitve ni upoštevalo, zato 88 od 130 mirujočih mrež in 26 kosov rastlinja ni šlo na kartico; izhodišče je bilo za 115 nižje. Koda jo zdaj upošteva. Teh 88 mrež pozneje ni prišlo (po vsaki dirki enako), torej niso bile tisto, kar je raslo.
- Raslo oziroma nihalo je dvoje: 4 do 7 enkratnih skritih predmetov (blato, kolesnice, črte dežja), ki gredo na kartico postopoma, in nadomestni deli tekmecev (`v.det`, škatle s 24 oglišči), od dirke do dirke 17 do 80. Na kartico jih pošilja postopno ogrevanje (`warmStep`), zato jih je ob štetju enkrat več, drugič manj; po 40 sličicah jih je na `main` in na veji vedno vseh 213. Na `main` je enako: 471, 509, 511, 473, 473, 473, 536, 511, 473; preverba je tam zelena, ker je bila zadnja vrednost nizka.
- Puščanja ni: po 40 sličicah in brez teh delov je v devetih dirkah `main` 469 → 471, veja 468 → 470. Namerno puščanje dveh geometrij na dirko isti način štetja ujame (474 → 492, rdeče). Način štetja v testu je popravljen z #2462 (vse mreže scene gredo na kartico pred štetjem): veja 824 → 826 (z merjenjem na Jezeru, pred združitvijo #2462, 619 → 624 in v drugi noči 622 → 623). Meja 10 ostane.

## Enak videz

- Ista slika z izrezom in brez njega: 0 različnih pik na vseh merjenih progah in stopnjah (suzuka, spa, silkeborg, monaco na vseh treh; katu, santoantao, ngorongoro, pikes, bikernieki na VISOKI). Katu tudi na SREDNJI.
- Enako na desetih progah z novim videzom (#2441, VISOKA): 0 različnih pik. Oglišča v tisočih, največ: aguascalientes 1423 → 1015, vaoala 1563 → 774, santoantao 851 → 651, balea 733 → 486.
- Vozeča dirka, `main` proti veji, 4., 8. in 20. sekunda: Suzuka in Spa na VISOKI 0 različnih pik. Silkeborg na VISOKI in Suzuka na SREDNJI se razlikujeta samo v dimu igralčevega avta, enako kot dva teka iste kode. Monaco na SREDNJI (dež) v 20. sekundi ni primerjan (časovna omejitev).

## Kaj ostaja

- Veliko čiščenje pomnilnika brskalnika, 12–54 ms, enkrat na krog.
- Prvo risanje sledi gume v zavoju (0,5 MB) v prvih sekundah; vnaprej bi jo bilo treba zgraditi že pred startom.
- Štartna vrsta na Spa in Silkeborgu je na VISOKI še okoli sekundo nad 900 tisoč oglišči (podrobni avti).
- Sprememba ločljivosti med vožnjo (`setDynScale`) na novo ustvari slikovne medpomnilnike.
- Medeu na VISOKI: izrez miruje pri 534 od 769 mrež (varovalo jih pusti three.js), zato tam ni prihranka; proga je lahka (največ 355 tisoč oglišč).
- Aguascalientes na VISOKI je na najtežjem mestu še nad 900 tisoč oglišči.
- Potrditev na pravem računalniku s hitrim zaslonom.
