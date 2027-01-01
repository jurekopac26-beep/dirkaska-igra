# Povezani krog 28. 11. na spojenem drevesu: padec `browser/atmos.test.mjs` (odprta točka atmos-1)

Krog: `npm run test:related` na drevesu `3d59850` (koda igre je od spoja `27eb74b` naprej enaka), 28. 11. ob 21.45 do 29. 11. ob 0.46, enkrat. Izid: 131 od 133. Padla sta `browser/perf.test.mjs` (Lusail, znan padec zmogljivost-1) in `browser/atmos.test.mjs` (nov, opisan tukaj). Test `tests/browser/atmos.test.mjs` je enak kot na `main` (`c913f90`). Seja kode igre in testa ne spreminja.

## Kaj je padlo

Zadnja trditev testa (»dusk: the floodlights on along a real track; summer by day: the colours as built, no lights«), 1 od 7. Pot testa na progi `rbring`: izbira proge, jesen, zima, noč, nočna dirka v dežju, naslov, izbira proge, večer, poletni dan. Na koncu mora biti največji sij (`emissive.r`) mrež z materialom karoserije 0; izmerjen je bil 0,16 (`"emissive":0.16`). Drugi deli trditve so ustrezali.

## Meritve

Skripta `atmos-diag.mjs` (ta mapa) gre po isti poti kot test in na vsakem koraku prešteje mreže po pogoju testa (`emissive`, `vertexColors`, `envMap`), tiste, ki svetijo, in med njimi odpadle dele: mreža sama v skupini, ta sama v skupini v sceni, z lastno kopijo umazanega materiala karoserije.

### Brez posega (veja)

| kaj | zagonov | zeleno | padec |
| --- | --- | --- | --- |
| test v krogu | 1 | 0 | 1 |
| test sam | 3 | 3 | 0 |
| diagnostika, prva različica (brez štetja delov) | 16 | 15 | 1 |
| diagnostika, ta različica, brez stikal | 1 | 1 | 0 |
| skupaj | 21 | 19 | 2 |

Padli zagon diagnostike (`atmos-padec.json`): avti predstavitvene dirke na naslovnem zaslonu so dele izgubili sami.

| korak | mreže | svetijo | predstavitvena dirka: čas, odpadli deli |
| --- | --- | --- | --- |
| izbira proge, dan | 56 | 0 | 6,40 s, 2 |
| noč | 73 | 10 | 6,80 s, 5 |
| nočna dirka | 87 | 43 | 7,33 s, 5 |
| naslov, noč | 73 | 15 | 7,40 s, 5 |
| večer | 73 | 5 | 7,87 s, 5 |
| poletni dan | 45 | 5 | 8,13 s, 5 |
| 1,5 s pozneje | | 5 | 8,73 s, 6 |

Vseh pet mrež, ki svetijo podnevi: sij 0,16, 66 oglišč, brez imena, veriga skupina (1 otrok) < skupina (1 otrok) < scena, material z enotami umazane karoserije (`dirt`, `scr`, `char` …). V zelenem zagonu prve različice s shranjenim polnim izpisom predstavitvena dirka na nobenem koraku ni imela odpadlih delov.

### S prisiljenim odpadlim delom (veja in `main`)

`node atmos-diag.mjs --odtrgaj`: na naslovnem zaslonu pred potjo testa zadnjim trem avtom predstavitvene dirke odtrga zadnji odbijač z igrino funkcijo `Core.detachPart` (klic v strani, koda igre ostane nedotaknjena). En zagon na drevo, oba končata z izhodom 1. Izpisa: `atmos-odtrgaj-veja.json`, `atmos-odtrgaj-main.json`.

Stolpci: mreže / svetijo / odpadli deli / odpadli deli, ki svetijo.

| korak | veja (`b384acc`) | `main` (`c913f90`) |
| --- | --- | --- |
| izbira proge, dan | 23 / 0 / 3 / 0 | 53 / 0 / 3 / 0 |
| noč | 33 / 6 / 3 / 0 | 53 / 10 / 3 / 0 |
| nočna dirka | 87 / 43 / 0 / 0 | 87 / 43 / 0 / 0 |
| naslov, noč | 33 / 9 / 3 / **3** | 55 / 15 / 5 / **5** |
| večer | 43 / 3 / 3 / **3** | 55 / 5 / 5 / **5** |
| poletni dan | 18 / 3 / 3 / **3** | 55 / 5 / 5 / **5** |
| 1,5 s pozneje | svetijo 3, vsi odpadli deli | svetijo 5, vsi odpadli deli |

Na `main` sta med 6,8 in 7,4 s predstavitvene dirke odpadla še dva dela sama (skupaj 5). Število mrež se med zagoni razlikuje, ker predstavitvena dirka ni vsakič enaka: zadnji trije avti so bili na veji `miska`, na `main` `sakal`.

### Kako pogosto predstavitvena dirka sama izgubi del

`node atmos-diag.mjs --pogostost=30`: 30 odpiranj igre na drevo, samo naslovni zaslon; število odpadlih delov, ko predstavitvena dirka doseže 7,5 s (v testu približno čas vrnitve na naslov ponoči) in 12 s. Izpisa: `atmos-pogostost-veja.json`, `atmos-pogostost-main.json`.

| drevo | odpiranj | z odpadlimi deli ob odprtju (6,0 s) | ob 7,5 s | ob 12 s |
| --- | --- | --- | --- | --- |
| veja (`b384acc`) | 30 | 1 | 1 | 1 |
| `main` (`c913f90`) | 30 | 1 | 2 | 3 |

Ob vsakem odpiranju je predstavitvena dirka pri 6,0 s. Veja: 29 odpiranj brez odpadlega dela do 12 s; eno s 3 deli že ob odprtju in 5 ob 12 s. `main`: 27 odpiranj brez; eno s 3 deli ob odprtju, 6 ob 7,5 s in 8 ob 12 s; eno brez delov ob odprtju, s 15 ob 7,5 s in 18 ob 12 s; eno s prvim delom šele med 7,5 in 12 s. Vzorca sta majhna (30 na drevo): razlike med drevesoma iz njiju ni mogoče brati.

## Branje

- Ponoči na izbiri proge, pred dirko, odpadli deli ne svetijo (0 od 3 v obeh drevesih), karoserije pa: deli, ki so odpadli podnevi, obdržijo dnevno vrednost.
- Po vrnitvi z nočne dirke na naslov svetijo vsi odpadli deli (3 od 3, 5 od 5), s sijem 0,16. Med dirko mrež teh delov v sceni ni (0 v obeh drevesih), po vrnitvi so spet tam. To se ujema s tem, da se zgradijo na novo: `pieceMat` (`js/render.js`) da vsakemu delu lastno kopijo materiala karoserije s sijem tistega trenutka (`q.emissive.copy(m.emissive)`). Pot v kodi do tja (`syncDebris`, `syncPiece` ali druga) ni prehojena.
- Zvečer, podnevi in 1,5 s pozneje svetijo še vedno: `carGlow` ob menjavi dela dneva nastavi sij karoserije, skupnega materiala oddaljenih avtov in `tlB`, kopij na odpadlih delih pa ne.
- Pogoj testa zajame tudi te kopije, zato zadnja trditev pade, kadar ima predstavitvena dirka ob vrnitvi na naslov ponoči odpadle dele.
- Padec je občasen, ker predstavitvena dirka ni vsakič enaka: razred in vozilo zanjo se ob vsakem odpiranju igre izbereta naključno (`demoField` v `js/game.js`, `crypto.getRandomValues`), od vozila je odvisno tudi polje tekmecev. Dirka sama ima stalno seme (11) in pred prikazom preteče 6 s (`demoMake(6)`), zato je ob odprtju vedno pri 6,0 s. `demoField` je na `main` enak; `demoMake` ima na veji eno vrstico več (avti predstavitvene dirke po udarcu nimajo vleka volana, `noPull`).
- Predstavitvena dirka dele sama izgubi redko in v obeh drevesih: do 7,5 s v 1 od 30 odpiranj na veji in v 2 od 30 na `main`. V testu brez posega: 2 padca v 21 zagonih na veji.
- Vrstica s prepisom sija v `pieceMat` je na `main` enaka; edina razlika te funkcije med drevesoma je na veji prepis še ene enote (`scrL`). `carGlow` je enak. Prisiljeni poskus pade na `main` enako kot na veji, torej napake ne prinese ne spoj ne koda #608.

## Kako je izmerjen `main`

`git archive c913f90 | tar -x` v začasno mapo, skripta prepisana v isto relativno mapo izvoza, brskalnik povezan kot pri testih. Tako tečeta igra in pomožna koda testov (`tests/browser/lib.mjs`) z `main`. Stikalo `GAME_ROOT` bi igro z `main` vozilo s pomožno kodo veje, zato ni uporabljeno.

## Možnosti (odločitev koordinacije; seja ne izvede nobene)

1. Koda igre: sij odpadlih delov sledi delu dneva (`js/render.js`; grafika, napaka je tudi na `main`, zato kot ločena tema s sliko zdaj in potem).
2. Test: odpadlih delov ne šteje. Napaka v igri ostane.
3. Ostane: občasen padec v krogu.

## Ni izmerjeno

- Prisiljeni poskus: po en zagon na drevo.
- Katera mreža je svetila v padlem zagonu testa v krogu (test izpiše samo največji sij); branje je iz padlega zagona diagnostike in iz prisiljenega poskusa.
- Število odpadlih delov v 14 zelenih zagonih prve različice diagnostike v zanki (izpis ni shranjen v celoti) in v treh zelenih zagonih testa (test delov ne izpiše).
- Kje natanko se mreže delov ob vrnitvi na naslov zgradijo na novo (koda ni prehojena, samo izid po korakih).
- Katera vozila predstavitvene dirke dele izgubijo in ali jih isto vozilo izgubi vsakič (meritev pogostosti vozila ne zapiše).
- Druge proge, ravni kakovosti in velikosti okna; ali se sij odpadlih delov pozna tudi zunaj naslovnega zaslona.
