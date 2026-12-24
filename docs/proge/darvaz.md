# Darvaz, Tadžikistan (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `darvaz` (`js/tracks/darvaz.js`)

Slabe štiri kilometre glavne ceste M41 (РБ04) po desnem bregu reke Panj v soteski gorovja Darvaz, ~35 km gorvodno od Kalaikhumba (začetek 38,37293 s. š., 71,17488 v. d.). Cesta je polica, vsekana v vznožje skalnih sten. Panj teče desno spodaj, na drugem bregu so samo stene. Vozi se gorvodno: čez most na stranskem potoku doline Pšiharv, ob stenah in meliščih do ovinka, kjer soteska zavije proti vzhodu. Ena kartica, štirje načini (`def.modes`):

- **Dirka**: s tekmeci na zaprti cesti (13 avtov, en krog).
- **Kronometer**: medalje na suhem 1:46 / 1:51 / 2:00, v dežju 2:12 / 2:18 / 2:28, pozimi in na snegu 2:44 / 2:52 / 3:05 (zlato = samodejni voznik × 1,01; izmerjeno 24. 12. 2026 na makadamu z reliefom, pozimi je makadam zasnežen, zato sta zimska časa enaka).
- **Promet**: dvoboj z enim tekmecem na odprti cesti. V obe smeri vozijo tovornjaki, avtomobili in kombiji ter kolesarji (`def.traffic`, 38 vozil). Na ozki polici pazi na tovornjake.
- **Policija**: beg pred generičnimi patruljnimi avtomobili (`def.police`), cilj »Po soteski«.
- Oblika: 3,94 km, 828° zavijanja, skoraj ravna na ~1505 m (višine 1504–1507 m, največ 3 % naklona), 4 kontrolne točke. Mesta na zaslonu po vrsti: Most čez Pšiharv, Stena nad Panjem, Soteska Darvaz (vsako s komentarjem).
- **Relief čez cesto** (24. 12. 2026; želja uporabnika: vse makadamske ceste nagubane kot Killar; `js/makadam-relief.js`, `def.cross` v `js/tracks/darvaz.js`, moč `K: 1.0`, seme 4901; slika `docs/slike/makadam-relief-2412-darvaz.webp`: prej/potem, suho, dež, noč): cesta ima pod kolesi isto vrsto površine kot Killar, **vožnja se zato spremeni prek podatkov proge** (koda fizike je nedotaknjena).
  - Na cesti je 87 kolotekov, kotanj, grebenov in prečnih žlebov: od −0,36 do +0,21 m, največji nagib površine v srednjih 60 % širine 14,0 % (meja kot na Killarju: 0,36 m in 15 %), več kot 5 cm odmika na 68 % dolžine; prečni nagib se suka okoli sredine ceste, v ovinkih je blag in v ovinek (do 2,3 %), ±10 m ob ovinkih, ostrejših od 60 m, pa raven. Rob ceste ostane na svoji višini.
  - Relief se umakne (ravno do 3 mm): štart, cilj, kontrolne točke in most čez Pšiharv.
  - Risanje: ista površina kot pod kolesi (trikotniki ceste se razdelijo, normale se nagnejo s površino, zato je relief osenčen); na telefonu 112 klicev risanja in 328 tisoč oglišč (na najbolj polnem mestu 131 in 403 tisoč; meja 300 klicev in 900 tisoč oglišč). Odmik narisane ceste od fizike na tej veji ni izmerjen (testu manjka `js/data/drzave.js`); isti modul ima na drugih progah največ 5,3 cm.
  - Vožnja (`node tools/makadam-relief.mjs darvaz`, 80 avtov, suho in dež): vseh 160 voženj pride na cilj brez reševanja, nobena ne zapusti ceste (prej enako), povprečni čas 130,8 s (prej 130,5 s). Dirka 13 avtov in dvoboj v prometu: `tests/darvaz.test.js` (vsi na cilj).
  - Medalje po meritvi reli avta (105,1 s suho, 130,2 s dež, 162,0 s pozimi; prej 105,0, 130,1 in 161,6 s): dež 2:12 / 2:18 / 2:28 (prej 2:11 / 2:18 / 2:28), zima 2:44 / 2:52 / 3:05 (prej 2:43 / 2:51 / 3:04), suho ostane. Proga še ni na `main`, zato ključ rekordov ostane.
  - **Predpostavka brez vira:** moč reliefa (kot Killar, nekoliko blažja); številk o globini kolotekov viri ne dajejo.

## Okolica

- Gradi jo skupni svet prelazov (`js/world-prelaz.js`, `buildPrelaz`) iz podatkov orodja. `js/world-darvaz.js` doda videz `PL_LOOK.darvaz`, most čez Pšiharv in njegov potok ter zgladi breg Panja pod cesto. Most (1,27–1,31 km, 38 m) in potok sta iz OpenStreetMap (way 728306138, `bridge=yes`).
- Gore: sivo-rjava in okrasta skala v stenah, rebrih in ploščah nad cesto, melišča in vršaji grušča do ceste, redka suha trava in nekaj grmov na policah, brez gozda in snega ob cesti.
- Voda: Panj (37 ha iz vode OpenStreetMap) v motni sivo-rjavi barvi ledeniške reke. Njegov breg je 44, 55 in 51 m od ceste pri treh imenovanih mestih, torej v pasu, ki ga vidi kamera za avtom.
- Obzorje: daljni teren ~9 km naokoli (celica 250 m), da se soteska vidi v daljavo.
- Cesta: makadam, kot ga ima OpenStreetMap (`surface=gravel`), brez črt (odločitev »darvaz-vozisce« B, 24. 12. 2026). Podlaga je obstoječi makadam igre (`roadSurface: 'makadam'`, manj oprijema kot asfalt, pozimi zasnežen), fizika ni spremenjena. Kolesnici sta temnejši, robova svetlejša; obrabe in zaplat asfalta ni. Stranska cesta pri 1,32 km je v istem odtenku. Štartna in ciljna črta ostaneta. Na strani prepada je jeklena ograja, zid proge drži vsak avto na cesti (padec čez rob je samo na Killarju).
- Dirka: generične table in transparenti (DARVAZ, M41 · PANJ), redarji in snemalci po pravilih vseh prog, gledalcev čim manj.
- Izletna cona (`docs/proge-po-drzavah.md`): ograja, zid ali prepad do 3 m od roba vozišča na 0 % dolžine dirke, na obeh straneh 0 % (v igri 19. 11. 2026; povprečno 6,1 m do roba proge). Na strani prepada ograja (proga s prepadom, izjema v `docs/proge-po-drzavah.md`); rob proge avto ustavi, zato ne pade čez rob ali v Panj (pravilo »Padec čez rob samo na Killarju«).
- Približki: vasi, bližnjice in vodovodi ob cesti niso narisani. Stene so iz višinskega modela 30 m in delno izmišljene.
- Približek, vozišče: podlaga je po OpenStreetMap (makadam). Širine ceste v OpenStreetMap ni, v igri je vozišče široko 10 m. Odtenek in zrno makadama sta slika igre, ne posnetek kraja.
- Približek, most: OpenStreetMap pove samo lego in dolžino. Betonska plošča, opornika, steber v strugi, širina potoka in globina struge so predpostavljeni.
- Približek, višine: polica ceste je ožja od celice višinskega modela, zato višine ceste niso potrjene z drugim virom.
- Pravno: samo zemljepisna imena. Ni imen trgovin, prevoznikov ali odprav, po katerih je cesta znana. Drugi breg (Afganistan) in meja sta samo teren, brez napisov in brez črte.

Podatki: `python3 tools/proga/proga.py darvaz --zapisi` (nastavitve v `tools/proga/proge.json`, podatki okolice v `tools/darvaz/`, pripravljeni s `tools/proga-podatki.py`). Viri so v [README, »Zasluge«](../../README.md#zasluge).
