# Predaja: Fizika Test V1 (veja `physics-test-v1`)

15. 12. 2026 zvečer: seja na računu biketraveler (prevzem od jure.kopac26); stanje za nadaljevanje iste teme.

1. Veja: `physics-test-v1` (testna stran https://physics-test-v1.dirkaska-test.workers.dev, nova fizika z `/nova`; objavljena koda f1b29d3)
2. PR: ni (osnutek samo na izrecno zahtevo uporabnika; nikoli »Ready for review« ali združitev v `main`)
3. Narejeno: tretja odobritev (15. 12.): lasten profil igralca tudi v koloni letečega starta (9a17689) in novo merilo kroga avtopilota na Bathurstu v `tests/nova.test.js` (9dcaf50); meritve, vsi testi ponovljeni, poročilo 9.6
4. Naslednje: nič odprtega; po vsaki spremembi kode ponovna objava (`tools/nova/testna-stran/objavi.sh --objavi`, nato `smoke.js <naslov>` in `sw-check.js <naslov> <mapa>/site`; skripti imata privzeti stari naslov, zato naslov vedno podaj)
5. Odprte odločitve: predlogi iz razdelka 14 poročila (novo merilo kroga na Bathurstu je uporabnik potrdil 16. 12.)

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
