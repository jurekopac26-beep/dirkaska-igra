# Darvaz, Tadžikistan (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `darvaz` (`js/tracks/darvaz.js`)

Slabe štiri kilometre glavne ceste M41 (РБ04) po desnem bregu reke Panj v soteski gorovja Darvaz, ~35 km gorvodno od Kalaikhumba (začetek 38,37293 s. š., 71,17488 v. d.). Cesta je polica, vsekana v vznožje skalnih sten. Panj teče desno spodaj, na drugem bregu so samo stene. Vozi se gorvodno: čez most na stranskem potoku doline Pšiharv, ob stenah in meliščih do ovinka, kjer soteska zavije proti vzhodu. Ena kartica, štirje načini (`def.modes`):

- **Dirka**: s tekmeci na zaprti cesti (13 avtov, en krog).
- **Kronometer**: medalje na suhem 1:46 / 1:51 / 2:00, v dežju 2:11 / 2:18 / 2:28, pozimi in na snegu 2:43 / 2:51 / 3:04 (zlato = samodejni voznik × 1,01; izmerjeno 24. 12. 2026 na makadamu, pozimi je makadam zasnežen, zato sta zimska časa enaka).
- **Promet**: dvoboj z enim tekmecem na odprti cesti. V obe smeri vozijo tovornjaki, avtomobili in kombiji ter kolesarji (`def.traffic`, 38 vozil). Na ozki polici pazi na tovornjake.
- **Policija**: beg pred generičnimi patruljnimi avtomobili (`def.police`), cilj »Po soteski«.
- Oblika: 3,94 km, 828° zavijanja, skoraj ravna na ~1505 m (višine 1504–1507 m, največ 3 % naklona), 4 kontrolne točke. Mesta na zaslonu po vrsti: Most čez Pšiharv, Stena nad Panjem, Soteska Darvaz (vsako s komentarjem).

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
