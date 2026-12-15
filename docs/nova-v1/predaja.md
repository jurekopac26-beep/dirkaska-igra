# Predaja: Fizika Test V1 (veja `physics-test-v1`)

15. 12. 2026 zvečer: seja na računu biketraveler (prevzem od jure.kopac26); stanje za nadaljevanje iste teme.

1. Veja: `physics-test-v1` (testna stran https://physics-test-v1.rra-test.workers.dev, nova fizika z `/nova`; objavljena je še stara koda cca8fb3)
2. PR: ni (osnutek samo na izrecno zahtevo uporabnika; nikoli »Ready for review« ali združitev v `main`)
3. Narejeno: odobren lasten profil igralčevih pomoči (f3bee1f), ponovljene meritve in izvozi (cf00675); stari model proti `main` 0 razlik od 47522
4. Naslednje: izidi testov po §13, predloga in poročilo (`sestavi.js`), objava strani (čaka delujoč žeton Cloudflare), `smoke.js`, `sw-check.js`
5. Odprte odločitve: leteči start z lastnim profilom igralca (zdaj profil dirke do črte); merilo kroga na Bathurstu (§14, predlog 2)

## Stanje
- Koda igre (f3bee1f): v `Race._prof` dobi z novo fiziko na suhem lasten profil (`nv1Prof`) tudi igralčev avto (avtopilot, Samodejno zaviranje, boksni avtopilot); v letečem startu ostane na profilu dirke, dokler kolona ni čez črto (`race._nv1H`, `Race.step`). Orodje: različica `brezIgr` v `tools/nova/v1-tekmeci.js` je prejšnje stanje (igralec na profilu dirke), `igr` lasten profil tudi v letečem startu (ni izmerjeno).
- Enakost igre in orodja: prejšnja različica `igr` na 32839ff in igra na f3bee1f dasta v preizkusu in krogu (Spa, Bathurst, seme 0) enake vrstice: Spa 30 dotikov, Bathurst 20, krog na Bathurstu 161,76 / 160,39 s brez stika z zidom (prej 154,53 / 154,42 s in 190 stikov).
- Meritve (cf00675): `surovo/A-potem`, `B-potem`, `B-brez`, `D-stari`, `tekmeci-veja` (različice `-`, `brezIgr`, `brez`), `tekmeci-brez`, `tekmeci-brezVar`, `tekmeci-brezIgr` so izmerjeni na f3bee1f; prejšnji (koda d1ceff4) so ohranjeni kot `surovo/*-d1ceff4`, njihov izvoz je v `brez-profila-igralca/`. V 12 dirkah `osnova` je stikov igralčevega avtopilota z zidom 2 (pred tem 579).
- Testi po spremembi (f3bee1f): `nova1` 36/36, varovalo 13/13, golden 546/546, `stamp --check` v redu. Drugi testi iz §13 (races, nova, cisterna, zrcalni, shards, oblika-avta, brskalniški, `test:related`, perf) v času tega zapisa še tečejo: izid ni zapisan, treba jih je ponoviti ali prebrati dnevnik seje.
- Poročilo: `porocilo.md` še opisuje stanje d1ceff4 in NI ponovno sestavljeno. V `sestavi.js` (nevpisano v tej točki ali v naslednjem commitu) je dodano četrto stanje dirk `brezIgr` (`DJ`, `S4`) in vrstica `brezIgr` v tabelah preizkusov; v `predloga.md` je treba zamenjati rabe različice `igr` (vrstice okoli 703–732, 784–798: `-` je zdaj lasten profil igralca, `brezIgr` prejšnje stanje), slovnično varovalo »zavrtenji« (§9.2, §9.5), besedilo o igralcu na profilu dirke (§9.1–9.5, §0, §11, §14), izide testov (§10, §0) in commite (§13).
- Testna stran: gostitelj je v okolju dovoljen; žeton Cloudflare, shranjen kot omrežna skrivnost za api.cloudflare.com, API zavrne (HTTP 400, »Invalid format for Authorization header«), zato stran NI objavljena. Potreben je goli žeton (brez besede Bearer) v nastavitvah okolja.
- Neizvedeno (jasno označiti v poročilu): spletna dirka, Samodejno zaviranje posebej, leteči start (`igr` proti `-`), ročna vožnja.

## Pravila veje
- Delo in push samo na `physics-test-v1`; `main` ne spreminjam, ne združujem in ne rebasam.
- Brez odobritve uporabnika ne spreminjam: klasične fizike (`Car.stepCS`, `CSK`, `CSSURF`, `CSP`, `ARC`), AI, profilov tekmecev (razen odobrenega `Race._prof`), zavornih profilov in profilov pomoči, trkov in škode, dežja, snega in ledu, temperature in pešanja zavor, kariere, menijev, prog in avtov (`js/cars/*.js`). Če kaj od tega potrebujem, najprej vprašam.
- Testov ne oslabim, ne preskočim in ne izbrišem; varovala (golden, varovalo, perf) nikoli z `--update`. Rekorda `id@cs` in `id@nova` ostaneta.
- Nobene izmišljene ali ocenjene meritve kot rezultat: vsako število iz izvozov; česar nisem izmeril, napišem.

## Odprto vprašanje
Ali naj igralec lasten profil dobi že v letečem startu (različica `igr` v orodju; ni izmerjeno)? Brez odgovora ostane profil dirke do črte.
