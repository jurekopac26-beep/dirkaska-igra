# Dež in sneg: oprijem in zavore

Načrt teme: fizika za vse proge, svoja seja (biketraveler, Fable 5.2, ena seja brez delovnih tokov z več agenti; `CLAUDE.md`, Seje). Vprašanje `dez-sneg-oprijem` na strani Odločitve 1 je zastavila seja »AI po tvoji liniji« (#305), ki je tudi primerjala igro z resničnostjo in drugimi igrami (spodaj). Izvedba: osnutek #647 (veja `fizika/dez-sneg`, oznaka `predogled`).

## Odločitev uporabnika (5. 11. 2026)
- Opažanje: »obcutek imam da dez in sneg premalo drsita za razliko od soncne«.
- Izbira **3 · Precej bolj, bližje resnici**: dež −35 % oprijema v ovinkih (zavore −30 %), zimski asfalt −30 %, makadam s snegom −55 %; zavore povsod sledijo oprijemu kot v resnici.
- Deleži so glede na isto podlago na suhem (zimski asfalt proti suhemu asfaltu, makadam s snegom proti suhemu makadamu). Ledu izbira ne dodaja.

## Prej in zdaj (`js/core.js`)

| Kaj | Prej | Zdaj (izbira 3) |
|---|---|---|
| Dež, ovinki in speljevanje (`WET`) | 0,80 | 0,65 |
| Dež, zavore (`WET_BRK`) | 0,91 (`0.55 + 0.45 * muSurf`) | 0,70 |
| Zimski asfalt (`COLD.road`, `Race.cold.gk`) | 0,94 (zavore 0,97) | 0,70 (zavore 0,70) |
| Makadam s snegom (`COLD.snow`, `Race.cold.gk`, `mk`) | 0,74 (zavore 0,90) | 0,45 (zavore 0,45) |
| Suhe gume na mokri cesti (`TYRE_GRIP.dry`, `TYRE_BRK.dry`) | 0,62 (zavore 0,83) | 0,50 (zavore 0,55) |

## Izvedba (11. 11. 2026, #647)
- **Suha cesta je do številke enaka** (`CLAUDE.md`, »Fizika vožnje se ne spreminja«): vreme je na avtu v predmetu `Car.wx` = { `k`, `b`, `w`, `r`, `rb` } (delež vremena pri oprijemu `c.wet`, pri zavorah, voda pod avtom, delež samih padavin pri obojem); na suhi poletni cesti je točno 1, 1, 0, 1, 1 in vsi računi se množijo z 1. Dokaz: `tests/golden.test.js` 140/140 scenarijev enakih, v `tests/golden/races.json` se spremenijo samo dirke v dežju (20 ključev `/rain` pravih prog in prog na odločanju), 80 ostalih je enakih.
- **Zavore:** `fb ∝ (0.55 + 0.45 · oprijem podlage kot na suhem) · delež vremena` (`Car.stepCS` in nova fizika, prikolice `tlWxB`). Delež vremena pri zavorah je `Car.wx.b` (dež 0,70, zima kot oprijem) krat sneg na makadamu mešane etape. Vsaka podlaga torej v dežju in pozimi obdrži isti delež svojih suhih zavor. Vrstica iz prvotnega načrta »zavore na travi, pesku in makadamu po oprijemu podlage tudi na suhem« **ni izvedena**, ker bi spremenila suho vožnjo (odločitev uporabnika 9. 11. 2026 ob ~23.05).
- **Zima in padavine skupaj** (v novem meniju izbira Snow = zima + padavine): na asfaltu se deleža množita (0,70 × 0,65 = 0,46, zavore 0,49). **Sneg na snegu se ne množi:** cesta, ki je že zasnežena (makadamska cesta pozimi: `Race.cold.rk` 0; makadam mešane etape: kolesa brez deleža padavin, `snowK / wx.r`), ostane pri 0,45, tudi ko sneži. Razlog: pri zmnožku 0,29 avti z zadnjim pogonom na vzponu makadamskega Pikes Peaka obtičijo (avtopilot: FORMULA ORKAN 5 in STREGA MR 4 vrnitve na cesto, 9,6–11 min namesto 3,5); s pravilom vsi pogoni pridejo na vrh brez vračanja. Profil tekmecev upošteva isto (`Race._prof`, `Track.speedProfile(…, snow, snowB)`).
- **Gume** (dirkališča z boksi): suhe gume na mokri cesti izgubijo polovico oprijema in 45 % zavor (`TYRE_GRIP.dry`, `TYRE_BRK.dry`), dežne v dežju dajo deleža dežja (0,65 in 0,70), dežne na suhem kot prej (0,90 in 0,955). Prag menjave `tyreFor` (0,3) in pragi AI za bokse so nespremenjeni.
- **Tekmeci:** profil hitrosti po istih deležih (ovinki po oprijemu `wst.profW`, zavore po deležu zavor `Race.wxB`); policija dobi isto vreme kot dirkači.
- **Kocke in luže:** vrednosti v `CSSURF` in `settMu` (0,78) so nespremenjene, množijo se z novim deležem dežja: mokre kocke in luža ostanejo pod svojo suho podlago in nad snegom (test).
- **Medalje v dežju** (zlata = serijski reli avto na avtopilotu × 1,01, srebrna × 1,06, bronasta × 1,14): prave etape so izmerjene znova: Bâlea 156/164/177, Los Caracoles 350/368/396, Chapman's Peak 151/159/171, Harju 109/114/123, Katu-Jaryk 160/168/180, Rio do Rastro 212/222/239, Tianmen 242/254/273; razredi Pikes Peaka (`PK_MED_WET`, `PK_MED_G_WET` v `js/game.js`) po vožnjah najhitrejših avtov razredov. **Zamrznjene proge** (testne, na odločanju, Medvode, Irohazaka) obdržijo stare čase v dežju: datotek ne spreminjamo, zlata je tam v dežju za serijski reli avto težje dosegljiva (avtopilot je ~10 % nad njo, bronasta ostane dosegljiva).
- **Test:** `tests/oprijem.test.js` (avto, kot ga obleče dirka prave proge, na ravnini s podlago te proge: deleži v ±3 % izbire, na suhem točno 1; `--meritve` izpiše tabelo, z `GAME_ROOT` tudi za drugo različico igre), `tests/weather.test.js` (zima, gume), meje dežja v testih prog (Katu-Jaryk, Crystal Palace), deleža v brskalniku (`browser/atmos.test.mjs`: zimska nočna dirka, `browser/smoke.test.mjs`: Spa v dežju).

## Zimske medalje in lestvice (11. 11. 2026, #647)
- **Ključi** (`winRec` in `recKey` v `js/game.js`, `keyTable` v `js/lestvica.js`, trener v `js/zabava/trener.js`): kronometer pozimi ima svoj rekord, duha igralca, trenerja in lestvico s ključem `-winter`, v snegu (zima in padavine) `-winter-wet`. Poletni ključi so enaki kot prej, zato stari rekordi in povezave lestvic ostanejo; dirke zime ne ločijo, kot ne dežja. Lestvica ima 372 ključev (meja 600), povezava ~6300 znakov (meja testa 8000).
- **Medalje** (`medals.winter.cs` in `medals.winter.wet.cs` v datotekah prog, `medalSet`): izmerjene kot poletne (serijski reli avto na avtopilotu × 1,01 / 1,06 / 1,14, Harju navzgor), pozimi / v snegu: Bâlea 152/159/171 in 188/197/212, Los Caracoles 340/357/384 in 418/439/472, Chapman's Peak 147/154/165 in 180/189/203, Harju 113/118/127 in 130/136/146, Katu-Jaryk 196/206/221 (makadam je pozimi že zasnežen, zato v snegu enako), Rio do Rastro 206/216/232 in 252/265/285, Tianmen 235/247/266 in 292/306/329. Vse vožnje do cilja brez vrnitve na cesto. V fiziki Nova so časi daljši (`MED_NOVA`, `docs/nova-fizika-meritve.md`, razdelek 15).
- **Pikes Peak:** razredi pozimi `PK_MED_WIN`, v snegu `PK_MED_WIN_WET`, makadam `PK_MED_G_WIN` (v snegu enako) po vožnjah legendnih avtov (× 0,985 / 1,025 / 1,08, kot poleti); legendni duh ima svojo zimsko vožnjo (`pkLegNow`, ključ kot `pkW`).
- **Zamrznjene proge** (testne in na odločanju; `CLAUDE.md`, Testne proge) zimskih medalj nimajo: pozimi pokažejo poletne (v snegu dežne), rekord in lestvica pa sta zimska.
- **Še 9 cest (O-1-33/7; izmerjeno 2. 12. 2026, na svežem `main` preverjeno 22. 12.):** zimske medalje in medalje v snegu (`medals.winter.cs`, `medals.winter.wet.cs`) imajo Izoard, Sa Calobra, Kotor, Santo Antão, Gudauri, Ngorongoro, Medeu, Ella in Tatev (recept kot zgoraj, vse vožnje do cilja). Llogara, Porto Moniz, Seul, Killar in Mã Pí Lèng jih dobijo s PR, ki jim spreminjajo traso ali poletne medalje (#2059, #1254, #2054, #2060, #1681). **Tapini** (cisterna, `vehicle: 'cisterna'`, medalje × 1,02 / 1,15 / 1,40) ni izmerjen: avtopilot s cisterno po istem receptu ne ponovi sedanjih poletnih medalj (31 s proti 72 s zlata), zato ostane brez zimskih.
- **Napisi:** kartica proge in rezultat »kronometer pozimi« / »v snegu« (`condTxt`), lestvica (zima) / (sneg); prevodi v `js/lang.js`.
- **Nova proga:** `tools/nova-proga.mjs` izmeri in vpiše tudi zimo (`winter: { cs, wet: { cs } }`). Tema »Sever v snegu« dobi zimske ključe sama, ker so po izbranem letnem času.
- **Testi:** `tests/balea.test.js` in `katu` (zimska vožnja na avtopilotu proti zlati), `caracoles`, `chapman`, `rastro`, `tianmen` (zimske medalje), `tests/rally.test.js`, `tests/lestvica.test.js` (ključi).

## Meritve (reli avto BURJA R7 na ravnini; delež proti isti podlagi na suhem)

| Podlaga in vreme | Bočni pospešek g (delež) | Zavore g (delež) | 100–0 km/h | 0–100 km/h |
|---|---|---|---|---|
| Asfalt, suho (prej = zdaj) | 2,37 | 1,61 | 23,9 m | 2,87 s |
| Asfalt, dež: prej | 1,90 (0,80) | 1,47 (0,91) | 26,0 m | 3,63 s |
| Asfalt, dež: zdaj | 1,54 (0,65) | 1,13 (0,70) | 32,8 m | 4,53 s |
| Zimski asfalt: prej | 2,23 (0,94) | 1,57 (0,97) | 24,5 m | 3,07 s |
| Zimski asfalt: zdaj | 1,66 (0,70) | 1,13 (0,70) | 32,8 m | 4,18 s |
| Zimski asfalt, sneži: prej | 1,79 (0,75) | 1,43 (0,89) | 26,5 m | 3,87 s |
| Zimski asfalt, sneži: zdaj | 1,08 (0,46) | 0,79 (0,49) | 44,7 m | 6,67 s |
| Suhe gume na mokri cesti: prej | 1,47 (0,62) | 1,34 (0,83) | 28,2 m | 4,76 s |
| Suhe gume na mokri cesti: zdaj | 1,19 (0,50) | 0,89 (0,55) | 40,5 m | 6,01 s |
| Makadam, suho (prej = zdaj) | 1,90 | 1,48 | 23,4 m | 4,12 s |
| Makadam, dež: prej | 1,52 (0,80) | 1,36 (0,92) | 25,1 m | 5,48 s |
| Makadam, dež: zdaj | 1,24 (0,65) | 1,04 (0,70) | 31,1 m | 7,29 s |
| Makadam s snegom: prej | 1,41 (0,74) | 1,33 (0,90) | 25,6 m | 6,08 s |
| Makadam s snegom: zdaj (enako, ko sneži) | 0,86 (0,45) | 0,67 (0,45) | 43,2 m | 13,37 s |

Vožnje na avtopilotu (isti avto; brez stene in vračanja na cesto):

| Vožnja | Suho | Dež: prej → zdaj | Zima: prej → zdaj | Zima, sneži: zdaj |
|---|---|---|---|---|
| Krog Spa (sam) | 155,1 s | 165,2 s (+6,6 %) → 179,6 s (+15,8 %) | 157,6 s (+1,6 %) → 175,0 s (+12,8 %) | |
| Dirka Spa, zmagovalec (13 avtov, 2 kroga) | 309,4 s | 332,3 s → 360,4 s (+16,5 %) | → 350,2 s (+13,2 %) | 430,7 s (+39 %) |
| Katu-Jaryk (makadam) | 132,1 s | 142,8 s (+8,1 %) → 158,3 s (+20,0 %) | 147,3 s (+11,5 %) → 194,0 s (+47 %) | 194,0 s |
| Pikes Peak, makadam | 199,0 s | 222,7 s → 252,1 s (+26,7 %) | → 318,1 s (+60 %) | 318,1 s |

Dirke v dežju na vseh 20 progah (`tests/races.test.js`): vsi avti pridejo do cilja brez vračanja na cesto, zmagovalec je 15–21 % počasnejši kot na suhem (makadam Pikes Peaka 27 %), prej 6–12 %.

## Led (24. 11. 2026, Envalira, #791)
- Proga z `ice: true` (prva: Envalira, Andora) ima v vsakem letnem času in vremenu oprijem in zavore ×0,2 suhega asfalta (`COLD.ice`, `Race.cold = { gk: 0.2, mk: 0, rk: 0 }`), v pasu 11–23 % spodaj (zgornji del: zimske gume na urejenem ledu); dež ne šteje (`rk` 0, kot sneg na snegu), avti imajo zimske gume (`dTy.winter`). Na drugih progah se nič ne spremeni. Dirka z AI na Envaliri je ~2,1-krat počasnejša kot na isti progi z asfaltom (`tests/envalira.test.js`).

## Resničnost in druge igre (deleži suhega asfalta)
- Moker asfalt 67–77, steptan sneg 22–38, led 11–23; zavorna pot se podaljša v istem razmerju, kot pade oprijem.
- Igra prej: moker asfalt 80 / zavore 91, zimski asfalt 94 / 97, makadam s snegom 59 / 82; zavore nikjer pod 55. Čas kroga v dežju +7 % (Bathurst, avtopilot), v resnici (F1) +10–21 %. Zdaj: moker asfalt 65 / 70, zimski asfalt 70 / 70, zasnežen asfalt 46 / 49, makadam s snegom 36 / 42 (0,45 svojega suhega makadama); krog v dežju +16 %.
- Druge igre vrednosti večinoma ne objavljajo. Primeri iz dokumentacije in datotek prog: BeamNG moker asfalt 75 (v drsenju 55), led 40 (v drsenju 20); Assetto Corsa robnik 92, trava 80–88; rFactor 2 makadam 80.
- Viri: [Illinois ECE 101](https://timan.cs.illinois.edu/pdfjs_csintro//static/slides/ECE%20101/Lecture%2023/ECE%20101---Lecture%2023---slide25.pdf), [oprijem trave ob cesti](https://saferroadsconference.com/wp-content/uploads/2016/05/Peter-Cenek-Frictional-Characteristics-Roadside-Grass-Types.pdf), [TriboNet](https://www.tribonet.org/wiki/tire-friction-2/), [koeficient zaviranja](https://tarorigin.com/ARnews/ARnews9-98/0039.html), [BeamNG Ground Models](https://documentation.beamng.com/modding/levels/level_formats/groundmodels/), [Assetto Corsa surfaces.ini](https://site.hagn.io/assettocorsa/modding/tracks/data/surfaces-ini), [rFactor 2](https://docs.studio-397.com/x/lgFDAg).

## Povezano delo drugih tem
- **AI po tvoji liniji (#305):** profili so po vremenu (zdaj samo suh Tianmen), sprememba jih ne zadene; za dež bi ga bilo treba izmeriti znova.
- **Vreme med dirko** (`docs/vreme-med-dirko.md`, partyslo): gre na `main` za to temo. Ta tema spremeni oprijem pri dani mokroti (`WET`, `TYRE_GRIP`, zavore, profil tekmecev), vreme med dirko pa urnik dežja in mokroto ceste po času (`Race._weather`), videz, zvok in posnetek.
- **Nove proge (#569 z #494):** kdor pride na `main` drugi, po spoju znova ustvari reference dirk v dežju (`node tests/races.test.js --update`, stare vnose testnih prog vrni iz prejšnje datoteke) in izmeri čase medalj v dežju in pozimi novih etap (`tools/nova-proga.mjs`); zimske proge severa (privzeta zima) tudi čase na suhem.
- **Misije** (2.0, delo ustavljeno): misiji 37 in 48 tečeta v dežju; testi so zeleni, časi niso uglaševani na novo.

## Zasnežene krpe (P8, kartica 83; 1. 1. 2027)
- **Naloga:** v snegu je tudi 5 do 30 % ceste zasnežene in bele, tam je oprijem slabši; pri progah v višino je to na vrhu; sledi v snegu ostanejo ves čas dirke.
- **Kje** (`SNKRP`, `snkrpPlan` v `js/core.js`): proga z vsaj 100 m višinske razlike (odprta cesta 60 m) ima zasnežen vrh, najvišjih ~20 % dolžine; druge 2 do 8 krp po 70 do 190 m, skupaj ~15 %. Načrt je iz same proge (brez naključja), zato je v vseh dirkah, pri duhu in v ponovitvi enak. Brez krp so start, cilj, zamrznjene proge, led (Envalira) in proge, na katerih ne sneži (`noWinter`, `SNKRP.no`). Krpe ima 39 prog (25 na vrhu), od 13 do 22 % ceste.
- **Kdaj:** samo zima s padavinami (`Race.snp`, postavi `_wet`). Suha zima, dež in suho so enaki kot prej.
- **Oprijem:** po obstoječi poti vremena (`wx`, `snowK`), za vsako kolo posebej: na krpi ostane 0,35 suhega oprijema in zavor (mokra zimska cesta 0,455 in 0,49), na robovih krpe prehod 15 m. Velja v obeh fizikah, za prikolice in za tekmece (profil hitrosti: pred krpo zavirajo, na njej vozijo počasneje). Zaviranje s testne hitrosti: 14,6 m na krpi, 10,8 m zraven.
- **Prikaz in sledi** (`js/sneg-krpe.js`): bela plast nad cesto v kosih po 64 m, vsak s svojo sliko; vsako kolo vsakega avta vanjo vtisne sled (sivo steptan sneg, temnejši z vsakim prevozom), izbriše je nič do konca dirke. Nova dirka se začne na svežem snegu. Potek in širina ceste sta nespremenjena.
- **Časi:** avtopilot v snegu je 1 do 9 s počasnejši (Pikes Peak 262 → 272 s, Štajerska 137 → 140 s, Tianmen 264 → 271 s), brez vrnitev na cesto na krpi.
- **Testi:** `tests/sneg-krpe.test.js` (načrt, samo v snegu, zaviranje v obeh fizikah), `tests/browser/sneg-krpe.test.mjs` (bela cesta, sledi ostanejo, nova dirka; `SLIKE=<mapa>` shrani slike), `tests/weather.test.js` (Katu-Jaryk v snegu je malo počasnejši od suhe zime). Slike prej/potem: veja `slike/sneg-P8-0101`.
- **Manjka / znane meje:** dopolnjeno ob koncu seje (spodaj v zadnjem commitu).

## Odprto (vprašanja na strani Odločitve 1, zapisana 11. 11. 2026)
- `dez-sneg-predogled`: **odgovorjeno** 11. 11. 2026 ob ~10.45, dobesedno »Dez in sneg ok« (prek Mateja, tabla #382, komentar 6792538229): izbira ostane, kot je (brez blažjega snega na asfaltu, blažje izbire 2 ali še več drsenja).
- `dez-sneg-testne-proge`: testi petih testnih prog (`tests/sani.test.js`, `palomar`, `baldy`, `hotham`, `rio`) so preverjali stare čase in meje v dežju in so s spremembo padli (Sani Pass 251,3 s proti zlati 223, Palomar 293,0 / 267, Mount Baldy 263,2 / 239, Mount Hotham 221,2 / 203 in dirka +18,8 %, Rio de Janeiro dirka +17,7 % z eno vrnitvijo na cesto). **Odgovorjeno** 11. 11. 2026 ob ~17.20 v pogovoru s sejo teme, izbira 1, dobesedno »Dovolim --dovoli za sani, palomar, baldy, hotham in rio: popravi samo meje za dež v teh petih testih; datoteke prog ostanejo, kot so (medalje v dežju tam ostanejo stare, kot na drugih zamrznjenih progah)«; isti odgovor je uporabnik potrdil še prek Mateja ob ~19.30 (tabla #382, komentar 6804106830). Izvedeno: v teh petih testih je avtopilot v dežju 5–20 % počasnejši od stare zlate v dežju (prej ±1,5 s), dirka v dežju 10–25 % počasnejša od suhe (prej 3–15 %); dovoljenja z datumom so v `tests/golden/testne-proge.json`, datoteke prog in medalje so nespremenjene.
- `dez-sneg-zima-medalje`: kronometer pozimi ni imel svojih medalj in lestvic (delil jih je s poletjem, ko sneži, pa z dežjem); po novem je zimska vožnja 13–60 % počasnejša, zato poletni časi pozimi niso dosegljivi. **Odgovorjeno** 11. 11. 2026 ob ~17.20 v pogovoru s sejo teme, izbira 2 (»Zdaj, v tej temi«), dobesedno »Naredi zimske medalje in lestvice že v tej temi (svoj nabor časov in svoja lestvica za zimo, kot za dež); na main gre zato pozneje«. Izvedeno: spodaj, »Zimske medalje in lestvice«.

## Vrsta in `main`
- Tema ima prednost pred vsem ostalim delom (odločitev uporabnika 10. 11. 2026 ob ~23.10 v pogovoru z Matejem: »Dež in sneg, po tvojem »ok« na predogledu. Prestavi na prioritetno«). Na `main` gre po uporabnikovem »ok« na predogledu, v vrsti takoj za PR, ki so takrat v testih (sprememba spremeni reference dirk v dežju vseh prog), pred #246 in progami. Na `main` gre sam: po posodobljenem načrtu (potrdil uporabnik 11. 11. 2026 ob ~11.25; Matej, tabla #382, komentar 6793233105) je #647 prvi v vrsti (~12. 11.), garaža pa ima svoj PR (#653, po njenem »ok«); prejšnja odločitev o eni zbirni veji z garažo (10. 11. 2026 ob ~23.30) ne velja več.
- Zimske medalje in lestvice so v tej temi (`dez-sneg-zima-medalje`, izbira 2), zato gre #647 na `main` pozneje: po lokalno zelenih povezanih testih in krogu na GitHubu, ki ga vodi seja Združevanje računa biketraveler.
- Preizkus uporabnika na telefonu (predogled `beta/647/`): dirka v dežju in zimska dirka na pravi progi; slike »zdaj in potem« in graf so pri vprašanju `dez-sneg-predogled`.

## Stanje
- 5. 11. 2026: odločitev zapisana, tema v `docs/vrsta.md` (»Načrtovano«); dela še ni.
- 11. 11. 2026: izvedeno v #647 (osnutek z oznako `predogled`): fizika, test `tests/oprijem.test.js`, reference dirk v dežju, medalje v dežju pravih etap in razredov Pikes Peaka, dokumenti. Lokalno zeleni: povezani testi (58: Node in brskalniški, `npm run test:related`) in širši niz 67 brskalniških testov, ki se dotikajo dežja ali zime (`browser/aipits.test.mjs`, suha dirka, je v nizu enkrat padel ob polno obremenjenem stroju; sam je zelen na veji in na `main`); rdečih ostaja pet testov testnih prog iz celotnega Node nabora (vprašanje `dez-sneg-testne-proge`). Odprta so tri vprašanja zgoraj. Na `main` šele po uporabnikovem »ok«.
- 11. 11. 2026 ob ~5.30: **seja teme stoji** po pravilu »Med čakanjem na »ok« naprej« (`CLAUDE.md`, Seje; odločitev uporabnika 11. 11. 2026 ob ~04.40); odgovore na vprašanja prebere ob 10.50, 14.50 in 23.20, sicer jo zbudi zbiranje. **Predaja** (za to ali novo sejo): veja `fizika/dez-sneg` je na svežem `main` brez sporov. Po uporabnikovem »ok« (`dez-sneg-predogled`): (1) spoji svež `main` (`node tools/spoji-main.mjs`); če so medtem na `main` prišle nove proge ali etape, znova ustvari reference dirk v dežju in izmeri medalje v dežju novih etap (»Povezano delo drugih tem«); (2) izvedi odgovor `dez-sneg-testne-proge` (`node tests/testne-proge.test.js --dovoli <id> "<prošnja, datum>"` samo z uporabnikovim dovoljenjem; brez njega pet testov ostane rdečih in PR osnutek); (3) `npm run test:related`; (4) z Garažo v eno zbirno vejo in en krog testov, vrstica 10.10a v `docs/vrsta.md`. Ob drugi izbiri na predogledu (blažji sneg na asfaltu, blažja izbira 2, še več drsenja) se spremenijo samo `WET`, `WET_BRK`, `COLD` oziroma delež sneženja v `js/core.js` (»Prej in zdaj«), meje v `tests/oprijem.test.js` in `tests/weather.test.js`, deleža v `browser/atmos.test.mjs` in `browser/smoke.test.mjs`, medalje v dežju pravih etap in reference dirk v dežju; nato nov predogled in novo vprašanje.
- 11. 11. 2026 ob ~12.20: **uporabnikov »ok«** (zgoraj, »Odprto«). Seja teme nadaljuje na Opusu (Fable porabljen; tabla #382, komentar 6793128643): spojen svež `main` (spor samo v `docs/kazalo.md`; `main` je prinesel samo dokumente, zato reference dirk v dežju in medalje ostanejo, kot so), povezani testi in `node tools/stamp.js --check` lokalno zeleni; #647 je prvi v vrsti (vrstica 10.10a v `docs/vrsta.md`), do odgovora osnutek. **Predaja:** čaka še odgovor `dez-sneg-testne-proge` (branje ob 14.50, sicer zbiranje); nato korak (2) iz predaje zgoraj, `npm run test:related`, en potisk, celoten krog na GitHubu in združitev, ko je zelen in prvi v vrsti (svež `main`, povezani testi; svojo vrstico v vrsti izbriši).
- 11. 11. 2026 ob ~14.35: spojen svež `main` s pravili »Manj sklopov« (#660; odločitev uporabnika 11. 11. 2026 ob ~12.55, tabla #382, komentar 6795249505), brez sporov, samo dokumenti. Po novem pravilu (`CLAUDE.md`, Seje, »Združevanje vodi PR do `main`«) se seja teme po pripravljenem PR ustavi in se na PR ne naroči; krog na GitHubu, svež `main` pred združitvijo in združitev vodi seja Združevanje računa biketraveler. Predaja je v opisu #647.
- 11. 11. 2026 ob ~21.20: odgovora na `dez-sneg-testne-proge` in `dez-sneg-zima-medalje` (zgoraj, »Odprto«) izvedena: meje dežja v petih testih testnih prog ter zimske medalje in lestvice (zgoraj). Povezani testi in `node tools/stamp.js --check` lokalno zeleni; PR je pripravljen, seja teme se ustavi. Predaja je v opisu #647.

## Popis 2. 12. (dež in sneg na vsaki progi; odločitev O-1-31, točka 7)

Stanje `main` 2. 12. 2026 (`00fe8eb`): 115 prog, od tega 46 zamrznjenih (`test`, `pending`; te se ne spreminjajo in niso v popisu) in **69 prog v popisu**. Kako je popis narejen: polja prog (`js/tracks/<id>.js`), zastavice svetov (`js/world-*.js`), slike menija (`assets/tracks/`) in šest parov slik iz igre (poletje in zima: Harju, Silkeborg, Kågeröd, Koli, Lombok, Sakhir; kamera za avtom).

**Kaj velja za vse proge (ni po progah):**

- **Vreme in letni čas sta nastavitev igralca**, ne proge (`S.weather`, `S.season`; privzeto suho in poletje). »Sneg« v meniju je zima z dežjem. Dež in zimo je torej mogoče izbrati na vsaki progi.
- **Oprijem** v dežju in pozimi je splošen (`Car.wx`, `WET`, `COLD`; #647), enak na vseh progah; na suhem natanko ×1. Številke se s tem popisom ne spreminjajo.
- **Videz dežja** je splošen v `js/render.js` (moker asfalt, megla, kapljice); vseh 69 prog ima obe sliki menija (`<id>.webp`, `<id>-rain.webp`), posneti iz igre.
- **Videz zime** je splošen sneg (`snowy()` v `js/render.js`) na vsaki progi, razen: Chapman's Peak (`noSnow`), Envalira (zima in led vedno), Koli (svet zgrajen zasnežen, `snow: 'all'`).
- **Privzeta zima po progi** je od 2. 12. v kodi (spodaj »Privzeta zima na severu«): Harju, Silkeborg, Kågeröd in Koli se odprejo pozimi, drugod ostane letni čas nastavitev igralca.

**Kaj manjka:**

1. **Sever brez privzete zime**: izvedeno 2. 12. (»Privzeta zima na severu«). Zimski videz Silkeborga in Kågeröda pripravlja #1087, tu se ne podvaja; do takrat imata splošni sneg. Norveška proga na `main` ni odmrznjena.
2. **Sneg v tropih in puščavah** (rešeno z `noWinter` na vseh 30 progah, 29. 12.: `docs/tropi-brez-zime.md`): ob izbiri zime zasneži tudi 26 prog, kjer snega v resnici ni (stolpec »Sneg v resnici«: ne; npr. Lombok, Sakhir, Mombasa), od 4. 12. pa še Pembrey, Livorno in Sa Calobra (»zima ne«). Zgled, kako je prav, je Chapman's Peak (`noSnow`: zima je zelena in deževna).
3. **Zimske medalje** (ni grafika): 16 cest ima samo dežne medalje (Izoard, Sa Calobra, Kotor, Furka, Santo Antão, Gudauri, Ngorongoro, Medeu, Ella, Llogara, Porto Moniz, Seul, Killar, Mã Pí Lèng, Tatev, Tapini); pozimi pokažejo poletne. `tools/nova-proga.mjs <id> --medalje` jih ne zna (proge niso v tabeli `docs/gorske-proge.md`); potrebna je meritev po istem receptu (reli avto na avtopilotu × 1,01, 1,06, 1,14). Še ni narejeno.
4. **Videz dežja po kraju** (megla, svetloba; veja `realizem-dez-prave-proge`, `js/world-dez.js`, 8 prog) in **snežni videz** (veja `grafika-sneg-kamera`, `js/world-sneg.js`) nista na `main`; veji sta stari (21. 11. in 19. 11.) in brez odprtega PR.

**Zima da/ne po progi (odločitev 4. 12. 2026, Matej)**: zima ostane samo tam, kjer viri potrjujejo sneg na sami cesti. Proge z oceno »ne« (27) so **zima ne**; od 9 prog »redko« ostanejo **zima da** Kildare, Bathurst, Rio do Rastro, Cusco, Ghoufi in Mã Pí Lèng, **zima ne** pa Pembrey, Livorno in Sa Calobra (ta z ekstremnim vremenom »gota freda«). Skupaj 30 prog brez zime. Viri: `docs/vreme-ekstremno/pregled.md`, »Odločitev 4. 12.« (#1370). Zastavico `noWinter` ima od 29. 12. 2026 vseh 30 prog; 9 od njih po uporabnikovi odločitvi brez potrjene številke »preveri« (seznam: `docs/tropi-brez-zime.md`).

Stolpec »Sneg v resnici« je **ocena po podnebju kraja** (višina, zemljepisna širina), ne po viru za vsako progo posebej; pred kodo se za proge z oceno »ne« in »redko« preveri po javnih podnebnih podatkih. Povezano delo, ki se ne podvaja: #949 (ploha med dirko), #1338 (tempo tekmecev v dežju, Nürburg), #1087 (zima Silkeborg, Kågeröd).

| Proga | Vrsta | Dež: videz, oprijem, slika `-rain` | Zima in sneg zdaj | Medalje dež / zima / sneg | Sneg v resnici (ocena) | Opomba |
|---|---|---|---|---|---|---|
| Pikes Peak, ZDA | cesta | da, da, da | po izbiri igralca, splošni sneg | lastne tabele razredov | da |  |
| Nürburg, Nemčija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | občasno | `rainP` 0.45 |
| Spa, Belgija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | občasno | `rainP` 0.5 |
| Štajerska, Avstrija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | da |  |
| Pikes Peak (makadam), ZDA | cesta | da, da, da | po izbiri igralca, splošni sneg | lastne tabele razredov | da | makadam: pozimi `COLD.snow` |
| Los Caracoles, Čile | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | da | `rainP` 0.2 |
| Katu-Jaryk, Rusija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | da | makadam: pozimi `COLD.snow` |
| Harju, Finska | cesta | da, da, da | **zima privzeta** (`defSeason`), splošni sneg; poletje po izbiri | da / da / da | da | **sever**: privzeta zima od 2. 12. |
| Bathurst, Avstralija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | redko; **zima da** (4. 12.) |  |
| Chapman's Peak, Južna Afrika | cesta | da, da, da | pozimi brez snega (`noSnow`): zeleno in deževno | da / da / da | ne |  |
| Tianmen, Kitajska | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | občasno |  |
| Rio do Rastro, Brazilija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | redko; **zima da** (4. 12.) | `rainP` 0.4 |
| Montréal, Kanada | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | da |  |
| Livorno, Italija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | redko; **zima ne** (4. 12.) |  |
| Bâlea, Romunija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | da |  |
| Silkeborg, Danska | dirkališče | da, da, da | **zima privzeta** (`defSeason`), splošni sneg; poletje po izbiri | – (dirkališče) | da | **sever**: privzeta zima od 2. 12.; videz v #1087 |
| Kågeröd, Švedska | dirkališče | da, da, da | **zima privzeta** (`defSeason`), splošni sneg; poletje po izbiri | – (dirkališče) | da | **sever**: privzeta zima od 2. 12.; videz v #1087 |
| Sosnová, Češka | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | da |  |
| Izoard, Francija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | da |  |
| Pembrey, Wales | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | redko; **zima ne** (4. 12.) | `rainP` 0.45 |
| Kildare, Irska | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | redko; **zima da** (4. 12.) | `rainP` 0.5 |
| Sa Calobra, Španija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | redko; **zima ne** (4. 12.) |  |
| Kotor, Črna gora | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | občasno |  |
| Biķernieki, Latvija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | da |  |
| Zandvoort, Nizozemska | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | občasno |  |
| Furka, Švica | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | da |  |
| Santo Antão, Zelenortski otoki | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | ne | sneg ob izbiri zime ni resničen; `rainP` 0.15 |
| Gudauri, Gruzija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | da |  |
| Ngorongoro, Tanzanija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | ne | sneg ob izbiri zime ni resničen; `rainP` 0.2 |
| Medeu, Kazahstan | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | da |  |
| Ella, Šrilanka | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | ne | sneg ob izbiri zime ni resničen; `rainP` 0.3 |
| Llogara, Albanija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | občasno |  |
| Porto Moniz, Portugalska | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | ne | sneg ob izbiri zime ni resničen |
| Seul, Južna Koreja | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | da |  |
| Tuzla, Turčija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | občasno |  |
| Sepang, Malezija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen |
| Lombok, Indonezija | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen |
| Buriram, Tajska | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen |
| Sakhir, Bahrajn | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen; `rainP` 0.05 |
| Lusail, Katar | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen; `rainP` 0.04 |
| Termas de Río Hondo, Argentina | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen; `rainP` 0.2 |
| Hakone, Japonska | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | občasno |  |
| Killar, Indija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | da | `rainP` 0.15; makadam: pozimi `COLD.snow` |
| Luanda, Angola | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Ujarrás, Kostarika | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Ghoufi, Alžirija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | redko; **zima da** (4. 12.) |  |
| Cusco, Peru | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | redko; **zima da** (4. 12.) |  |
| Mombasa, Kenija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Isalo, Madagaskar | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Portobelo, Panama | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| El Jem, Tunizija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Isuna, Butan | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | občasno |  |
| Hiva, Uzbekistan | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | občasno |  |
| Mã Pí Lèng, Vietnam | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | redko; **zima da** (4. 12.) | `rainP` 0.3 |
| Batangas, Filipini | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen |
| Quezaltepeque, Salvador | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen |
| Aguascalientes, Mehika | dirkališče | da, da, da | po izbiri igralca, splošni sneg | – (dirkališče) | ne | sneg ob izbiri zime ni resničen |
| Koli, Finska | cesta | da, da, da | **sneg vedno** (videz); **zima privzeta** (`defSeason`), mrzel oprijem z njo | da / da / da | da | **sever**: privzeta zima od 2. 12. |
| Kanaba, Uganda | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Tapini, Papua Nova Gvineja | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | ne | sneg ob izbiri zime ni resničen |
| Canaries, Sveta Lucija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Savusavu, Fidži | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Koror, Palau | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Vaoala, Samoa | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Krásna Hôrka, Slovaška | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | da |  |
| Trebević, Bosna in Hercegovina | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | da |  |
| Chamarel, Mavricij | cesta | da, da, da | po izbiri igralca, splošni sneg | da / da / da | ne | sneg ob izbiri zime ni resničen |
| Tatev, Armenija | cesta | da, da, da | po izbiri igralca, splošni sneg | da / **ne** / **ne** | da | `rainP` 0.25 |
| Envalira, Andora | dirkališče | da, da, da | **zima in led vedno** (`forceSeason`, `ice`) | – (dirkališče) | da |  |

## Privzeta zima na severu (2. 12., odločitev V2 »sever«)

- **Katere proge**: Harju, Silkeborg, Kågeröd, Koli; v datoteki proge `defSeason: 'winter'`. Nova severna proga dobi isto zastavico.
- **Kaj je privzeto**: zima za videz (`Render.setAtmos`, splošni sneg; Koli je zasnežen že po svetu) in za oprijem (`Race.cold`, asfalt ×0,70; številke zgoraj ostanejo). Koli s tem dobi manjkajoči zimski oprijem.
- **Igralec lahko izbere poletje** (ali jesen): v meniju z drugim vremenom namesto »Sneg« ali z letnim časom v nastavitvah. Izbira velja samo za tisto progo (`S.seaN[id]`) in se shrani; letni čas, izbran drugod, ostane za vse druge proge (`S.seaOwn`) in ne seže na sever.
- **Kje v kodi**: `js/game.js` (`seaSync`, `seaKeep`): ob izbiri proge v meniju, ob nalaganju proge (tudi prvenstvo, šola, splet) in ob vrnitvi na naslovnico; ponovitev obdrži svoj posneti letni čas.
- **Testi**: `tests/browser/sever.test.mjs`. Drugi testi so pisani za en letni čas na vseh progah, zato jih `openGame` privzeto pusti tako (`tdgp-nosever`); meritve `perf.json` in `world.json` so še vedno poletne.
- **Odprto**: kartica Harjuja opisuje »poletni večer«; slike menija štirih prog so poletne (Koli zasnežen). Videz Silkeborga in Kågeröda: #1087.
