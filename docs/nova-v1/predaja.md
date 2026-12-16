# Predaja: Fizika Test V1 (veja `physics-test-v1`)

15. 12. 2026 zvečer: seja na računu biketraveler (prevzem od jure.kopac26); stanje za nadaljevanje iste teme.

1. Veja: `physics-test-v1` (testna stran https://physics-test-v1.dirkaska-test.workers.dev, nova fizika z `/nova`; objavljena koda: commit »Zavijanje in drift« z dne 16. 12.)
2. PR: ni (osnutek samo na izrecno zahtevo uporabnika; nikoli »Ready for review« ali združitev v `main`)
3. Narejeno: tretja odobritev (15. 12.): lasten profil igralca tudi v koloni letečega starta (9a17689) in novo merilo kroga avtopilota na Bathurstu v `tests/nova.test.js` (9dcaf50); meritve, vsi testi ponovljeni, poročilo 9.6
4. Naslednje: uporabnik preizkusi vožnjo na Hakone s Srednjo in Nizko pomočjo (spodaj »Zavijanje in drift«); po njegovem odzivu morebitna nadaljnja nastavitev `balS` po pogonih, vedno z meritvami prej/potem in vsemi testi brez `--update`
5. Odprte odločitve: ali naj se več zasuka občuti tudi na Visoki pomoči (potrebna bi bila ločitev igralčeve Visoke od AI in sprememba pragov v `tests/nova1.test.js`, kar je odločitev uporabnika); predlogi iz razdelka 14 poročila

## Stanje
- Koda igre (9a17689): v `Race._prof` dobi z novo fiziko na suhem lasten profil (`nv1Prof`) tudi igralčev avto, od 9a17689 tudi v koloni letečega starta (zadržanja `_nv1H` ni več). V `tools/nova/v1-tekmeci.js` sta različici `brezIgr` (igralec na profilu dirke) in `brez`; različice `igr` ni več.
- Leteči start (`tools/nova/v1-leteci.js`, 72 voženj na različico; `surovo/leteci-prej-f3bee1f`, `surovo/leteci-potem`): kolona brez dotikov v obeh različicah; z lastnim profilom v 30 s po črti 17 dotikov igralca (prej 29) in 93 tekmecev (prej 104); igra po spremembi je enaka različici »lasten«. Izmerjeno samo z avtopilotom.
- Merilo kroga na Bathurstu: krog čist (brez stika z zidom) in v 4 % od 1,2-kratnika klasičnega; prej v 4 % od klasičnega. Podlaga `tools/nova/v1-krog-iskanje.js` (`surovo/krog-bathurst-iskanje`): najhitrejši čisti krog od 44 profilov je 1,147-kratnik klasičnega, profil igre 1,204-kratnik (160,4 s proti 133,2 s). Število 1,2 je izbrala seja; uporabnik ga je potrdil 16. 12.
- Testi na 9a17689 (15. 12., 20.25 do 21.21, nič z `--update`): `nova1` 36/36, varovalo 13/13, golden 546/546, `races` v redu, `nova` 41/41, `cisterna` 21/21, `zrcalni` 22/22, `shards` 18/18, `oblika-avta` 12/12, `stamp --check` v redu, `npm run test:related` 39 od 39; brskalniški `nova` 30/30, `padec` 34/34, `repro` 6/6, `cisterna` 16/16, `zrcalni` 17/17. Rdeče: zmogljivost 88/89 (gneča `gneca-spa`, 243 klicev risanja pri meji 238; enako na `main`).
- Meritve iz razdelkov 4 do 9 poročila so s kode f3bee1f (surovo `A-potem`, `B-potem`, `tekmeci-*`); po 9a17689 niso ponovljene, prav tako ne stari model proti `main` in zmogljivost z novo fiziko (sprememba deluje samo v letečem startu; to je sklep iz kode).
- Poročilo: `porocilo.md` se sestavi iz `tools/nova/porocilo/predloga.md` s `sestavi.js`; novi pomožni izrazi `LET`, `LETR`, `KI`.
- Testna stran: objavljena 16. 12. (koda f1b29d3) v račun Cloudflare računa biketraveler, nova poddomena `dirkaska-test` (izrecna odločitev uporabnika, ker žeton ne doseže računa s poddomeno `rra-test`; tam ostaja stara koda cca8fb3, Worker `stevec` in baza nedotaknjeni). Preverba: `smoke.js` brez napak (Jezero in Toskana z novo fiziko, vse zahteve 200); `sw-check.js` prvič 855 od 857 shranjenih po 15 s (manjkala ena pisava, ki jo strežnik sicer vrne z 200), ob ponovitvi 857 od 857, `missing 0`, zagon brez povezave uspe. Novi gostitelj je dovoljen v okolju »Koordinacija«.
- Neizvedeno (označeno v poročilu, 4.4 in 10): ročna vožnja, spletna dirka, Samodejno zaviranje in boksni avtopilot posebej, zmogljivost z novo fiziko, ponovitev meritev po 9a17689.

## Pravila veje
- Delo in push samo na `physics-test-v1`; `main` ne spreminjam, ne združujem in ne rebasam.
- Brez odobritve uporabnika ne spreminjam: klasične fizike (`Car.stepCS`, `CSK`, `CSSURF`, `CSP`, `ARC`), AI, profilov tekmecev (razen odobrenega `Race._prof`), zavornih profilov in profilov pomoči, trkov in škode, dežja, snega in ledu, temperature in pešanja zavor, kariere, menijev, prog in avtov (`js/cars/*.js`). Če kaj od tega potrebujem, najprej vprašam.
- Testov ne oslabim, ne preskočim in ne izbrišem; varovala (golden, varovalo, perf) nikoli z `--update`. Rekorda `id@cs` in `id@nova` ostaneta.
- Nobene izmišljene ali ocenjene meritve kot rezultat: vsako število iz izvozov; česar nisem izmeril, napišem.

## Odprto vprašanje
Ni odprtega vprašanja.


## Zavijanje in drift (16. 12.; izvedeno za Srednjo in Nizko pomoč)
- Izvedeno (poročilo, razdelek 7.4): `NV1.drv` in razred `truck` imata drugo ravnotežje `balS` (FF 0,97, FR 1,00, AWD 0,97, MR 1,03, RR 1,05, tovornjak 1,08), ki velja samo pri `NV1A` `bal` (Srednja, Nizka); Visoka in AI ostaneta na `balR`. Vzdolžno velja šele z zasukom volana ali bočnim drsenjem kolesa (`kxS`, `kxO` v `_nova1`), zato sta pospešek in zavorna pot v ravni črti enaka. `rally`, Nizka: spust plina 4,0 → 10,4°, plin 10,1 → 13,9°; Srednja: 3,5 → 4,5° in 5,3 → 7,9°. Surovo: `surovo/Z-prej`, `Z-potem`, zavrnjena `Z-vse-stopnje` in `Z-visoka-pol`.
- Posnetka uporabnika (Hakone, suho, avto `rally`, nista v repozitoriju): z Visoko pomočjo največji zdrs karoserije 10,4°, bočni pospešek p90 1,09 g, nad 0,95 g drs spredaj p50 5,2° in zadaj 4,2°, 9 izletov s ceste, zaviral v 43 od 326 vzorcev v ovinku; z Nizko zdrs do 30,3°, drs zadaj p50 12,5°, bočni p90 0,94 g, 11 izletov. Avto vozi na meji oprijema gum (model: 1,10–1,12 g pri 60–160 km/h), vstopne hitrosti 110–125 km/h.
- Izhodišče modela za `rally` (`v1-meritve.js --del ravnina,drsenje`, 528fec9): slog Običajen, rep ven pri spustu plina 3,4/3,5/4,0° (Visoka/Srednja/Nizka, 110 km/h), zamah volana 2,8/2,5/2,3°, plin 4,2/5,3/10,1°, zavora v ovinek 4,0/6,4/11,0°; ravnotežje na meji +1,76/+2,03/+2,69° (sprednja os popusti prva); zahteva volana je omejena s sprednjo osjo, zato `rr` pri teh avtih ne deluje.
- Testi po spremembi (16. 12., nič z `--update`): `nova1` 36/36, varovalo 13/13, golden 546/546, `races` v redu, `nova` 41/41 (dirki z enakim številom dotikov kot pred spremembo: 30 in 20), `cisterna` 21/21, `zrcalni` 22/22, `shards` 18/18, `oblika-avta` 12/12, `stamp --check` v redu, `npm run test:related` 39 od 39; brskalniški `nova` 30/30, `cisterna` 16/16, `zrcalni` 17/17, `repro` 6/6, `padec` 34/34; zmogljivost 88/89 (rdeča `gneca-spa`, 243 > 238 klicev risanja, enako kot pred spremembo in na `main`).
- Ni ponovljeno: dirke s tekmeci (`tools/nova/v1-tekmeci.js`), ker Visoka pomoč, ki jo vozijo avti AI, ostane na isti poti kode (golden enak, dotiki v dirkah `tests/nova.test.js` enaki); ročna vožnja po spremembi.
- Poskus A (zahteva volana po trenutni obremenitvi osi naprej/nazaj): zavrnjen; krivina po spustu plina ×1,216 → ×1,226, drsenje na plinu v slogu Drseč 11,9 → 9,0°. Umaknjeno.
- Poskus B (začasno, umaknjeno): `NV1.drv.AWD.balR` 1,04 → 0,96: Nizka spust 4,0 → 10,6°, plin 10,1 → 14,3° (bočni 0,88 → 1,02 g), zamah 2,3 → 3,2°; Srednja spust 3,5 → 6,2°, plin 5,3 → 8,1°; Visoka spust 3,4 → 4,3°, največji bočni 1,102 → 1,090 g, ravnotežje +1,76 → +1,19°; brez zavrtitve. Pri 1,00 približno polovica učinka. Vzrok: zadnja os ima pri `rally` okoli 11 % rezerve (`balR` 1,04 × razmerje oprijema osi), prenos obremenitve ob spustu plina premakne okoli 4 %.
- Še neizmerjeno: drugi pogoni in razredi (FR, MR, RR, FF, GT, formula, tovornjak), krogi AI in profili tekmecev po spremembi ravnotežja, testi. Surovi izpisi poskusov so samo v delovni mapi seje (niso v repozitoriju).