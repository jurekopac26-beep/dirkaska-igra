# Predaja: Fizika Test V1 (veja `physics-test-v1`)

15. 12. 2026 ob 18.35: seja na računu jure.kopac26 predaja delo seji na računu biketraveler (poraba računa).

1. Veja: `physics-test-v1` (testna stran https://physics-test-v1.rra-test.workers.dev, nova fizika z `/nova`)
2. PR: ni (osnutek samo na izrecno zahtevo uporabnika; nikoli »Ready for review« ali združitev v `main`)
3. Narejeno: `Car._nova1`, odobreni `Race._prof`, meritve, poročilo; golden 546/546, varovalo 13/13, nova 39/41
4. Naslednje: odgovor na spodnje vprašanje; ob »Da« lasten profil igralčevih pomoči, nove meritve, poročilo, stran
5. Odprte odločitve: lasten profil igralčevih pomoči (§14, predlog 1); merili Spa in Bathurst (§14, predlog 2)

## Stanje
- Koda igre: proti `main` (38626f2) je spremenjen samo `js/core.js` (+588 −4), od commita 97cba58 nespremenjen. Novi model: `NV1` do `nv1Wheel`, `Car.stepNova`, `Car._nova1`; tekmeci: `Race._prof` (samo `phys === 'nova'` na suhem, brez dežja, snega in ledu). Klasična fizika, dež, sneg, led, AI, trki, škoda, kariera, meniji, proge in avti so enaki kot na `main`.
- Poročilo: `docs/nova-v1/porocilo.md` (§0 na kratko, §9 tekmeci, §10 testi, §11 znane napake, §12 ročni preizkus, §13 ponovitev, §14 priporočila). Sestavi ga `tools/nova/porocilo/sestavi.js` iz `predloga.md`; vsako število pride iz izvozov v `docs/nova-v1/`.
- Testna stran: `tools/nova/testna-stran/` (README.md: objava in preverjanje). Streže commit cca8fb3 (koda igre enaka kot v tej predaji); preverjanje v brskalniku 15. 12. zeleno.
- Testi (zadnji zagon na d1ceff4, koda igre enaka): nova1 36/36; varovalo 13/13; golden 546/546; races 390 dirk; stari model 47522 števil brez razlike od `main`; povezani testi: Node 36 od 37 (rdeč `tests/nova.test.js`), brskalniški zeleni; MD testi zeleni.
- Rdeče, znano (razlage v §10 in §11): `tests/nova.test.js` 2 od 41 (Spa 48 dotikov, meja 39,5; Bathurst krog avtopilota 154,4 s proti 133,2 s klasične, 16,0 %, dovoljeno 4 %; na `main` 33/33); perf klasična 88/89 (gneča Spa 243 klicev, meja 238, rdeča tudi na `main`); perf nova 3/5 (Jezero 691 tisoč oglišč, meja 659 tisoč; Spa s 101 avtom 77,3 avta na korak, meja 72,5).

## Pravila veje
- Delo in push samo na `physics-test-v1`; `main` ne spreminjam, ne združujem in ne rebasam.
- Brez odobritve uporabnika ne spreminjam: klasične fizike (`Car.stepCS`, `CSK`, `CSSURF`, `CSP`, `ARC`), AI, profilov tekmecev (razen odobrenega `Race._prof`), zavornih profilov in profilov pomoči, trkov in škode, dežja, snega in ledu, temperature in pešanja zavor, kariere, menijev, prog in avtov (`js/cars/*.js`). Če kaj od tega potrebujem, najprej vprašam.
- Testov ne oslabim, ne preskočim in ne izbrišem; varovala (golden, varovalo, perf) nikoli z `--update`. Rekorda `id@cs` in `id@nova` ostaneta.
- Nobene izmišljene ali ocenjene meritve kot rezultat: vsako število iz izvozov; česar nisem izmeril, napišem.

## Odprto vprašanje (brez odgovora)
»Ali smem na veji `physics-test-v1` igralčevemu avtopilotu, samodejnemu zaviranju in boksnemu avtopilotu z novo fiziko na suhem dati lasten profil hitrosti iz gum in zavor avta (enako kot tekmecem), nato pa ponoviti meritve dirk, preizkuse s tekmeci in kroge avtopilota? Klasična fizika, dež, sneg in led bi ostali nespremenjeni.«
