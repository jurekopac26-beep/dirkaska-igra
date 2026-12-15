# Predaja: Fizika Test V1 (veja `physics-test-v1`)

15. 12. 2026 zvečer: seja na računu biketraveler (prevzem od jure.kopac26); stanje za nadaljevanje iste teme.

1. Veja: `physics-test-v1` (testna stran https://physics-test-v1.rra-test.workers.dev, nova fizika z `/nova`; objavljena je še stara koda cca8fb3)
2. PR: ni (osnutek samo na izrecno zahtevo uporabnika; nikoli »Ready for review« ali združitev v `main`)
3. Narejeno: odobren lasten profil igralčevih pomoči (f3bee1f), ponovljene meritve in izvozi (cf00675), vsi testi po §13 na f3bee1f, poročilo ponovno sestavljeno (4e63298)
4. Naslednje: objava testne strani (`tools/nova/testna-stran/objavi.sh --objavi`, čaka delujoč žeton Cloudflare), nato `smoke.js` in `sw-check.js`
5. Odprte odločitve: leteči start z lastnim profilom igralca (zdaj profil dirke do črte); merilo kroga na Bathurstu (§14, predlog 2)

## Stanje
- Koda igre (f3bee1f): v `Race._prof` dobi z novo fiziko na suhem lasten profil (`nv1Prof`) tudi igralčev avto (avtopilot, Samodejno zaviranje, boksni avtopilot); v letečem startu ostane na profilu dirke, dokler kolona ni čez črto (`race._nv1H`, `Race.step`). Orodje: različica `brezIgr` v `tools/nova/v1-tekmeci.js` je prejšnje stanje (igralec na profilu dirke), `igr` lasten profil tudi v letečem startu (ni izmerjeno).
- Enakost igre in orodja: prejšnja različica `igr` na 32839ff in igra na f3bee1f dasta v preizkusu in krogu (Spa, Bathurst, seme 0) enake vrstice: Spa 30 dotikov, Bathurst 20, krog na Bathurstu 161,76 / 160,39 s brez stika z zidom (prej 154,53 / 154,42 s in 190 stikov).
- Meritve (cf00675): `surovo/A-potem`, `B-potem`, `B-brez`, `D-stari`, `tekmeci-veja` (različice `-`, `brezIgr`, `brez`), `tekmeci-brez`, `tekmeci-brezVar`, `tekmeci-brezIgr` so izmerjeni na f3bee1f; prejšnji (koda d1ceff4) so ohranjeni kot `surovo/*-d1ceff4`, njihov izvoz je v `brez-profila-igralca/`. V 12 dirkah `osnova` je stikov igralčevega avtopilota z zidom 2 (pred tem 579).
- Testi na f3bee1f (15. 12. zvečer, nič z `--update`, merila nespremenjena): `nova1` 36/36, varovalo 13/13, golden 546/546, `races` v redu, `cisterna` 21/21, `zrcalni` 22/22, `shards` 18/18, `oblika-avta` 12/12, `stamp --check` v redu; brskalniški `nova` 30/30, `padec` 34/34, `repro` 6/6, `cisterna` 16/16, `zrcalni` 17/17. Rdeče: `nova` 40/41 (krog avtopilota na Bathurstu 160,4 s proti 133,2 s s klasično fiziko, merilo 4 %; merila nisem spreminjal), zato `test:related` 37 od 38; perf 88/89 (gneča na Spa 243 klicev pri meji 238, enako rdeča na `main`).
- Poročilo: `porocilo.md` je sestavljeno iz `predloga.md` s `sestavi.js` na stanju f3bee1f (4e63298); dirke v štirih stanjih (prej, brez, pred profilom igralca, potem). Test zmogljivosti z novo fiziko (začasna kopija testa) na f3bee1f ni ponovljen; številke v 10.4 so z d1ceff4.
- Testna stran: gostitelj je v okolju dovoljen; žeton Cloudflare, shranjen kot omrežna skrivnost za api.cloudflare.com, API zavrne (HTTP 400, »Invalid format for Authorization header«), zato stran NI objavljena. Potreben je goli žeton (brez besede Bearer) v nastavitvah okolja.
- Neizvedeno (označeno v poročilu, 4.4): spletna dirka, Samodejno zaviranje in boksni avtopilot posebej, leteči start z lastnim profilom, ročna vožnja, zmogljivost z novo fiziko na f3bee1f, objava in preverba testne strani.

## Pravila veje
- Delo in push samo na `physics-test-v1`; `main` ne spreminjam, ne združujem in ne rebasam.
- Brez odobritve uporabnika ne spreminjam: klasične fizike (`Car.stepCS`, `CSK`, `CSSURF`, `CSP`, `ARC`), AI, profilov tekmecev (razen odobrenega `Race._prof`), zavornih profilov in profilov pomoči, trkov in škode, dežja, snega in ledu, temperature in pešanja zavor, kariere, menijev, prog in avtov (`js/cars/*.js`). Če kaj od tega potrebujem, najprej vprašam.
- Testov ne oslabim, ne preskočim in ne izbrišem; varovala (golden, varovalo, perf) nikoli z `--update`. Rekorda `id@cs` in `id@nova` ostaneta.
- Nobene izmišljene ali ocenjene meritve kot rezultat: vsako število iz izvozov; česar nisem izmeril, napišem.

## Odprto vprašanje
Ali naj igralec lasten profil dobi že v letečem startu (različica `igr` v orodju; ni izmerjeno)? Brez odgovora ostane profil dirke do črte.
