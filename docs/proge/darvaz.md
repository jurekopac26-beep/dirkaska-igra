# Darvaz, Tadžikistan (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `darvaz` (`js/tracks/darvaz.js`)

Slabe štiri kilometre glavne ceste M41 (РБ04) po desnem bregu reke Panj v soteski gorovja Darvaz, ~35 km gorvodno od Kalaikhumba (začetek 38,37293 s. š., 71,17488 v. d.). Cesta je polica, vsekana v vznožje skalnih sten. Panj teče desno spodaj, na drugem bregu so samo stene. Vozi se gorvodno: čez most na stranskem potoku doline Pšiharv, ob stenah in meliščih do ovinka, kjer soteska zavije proti vzhodu. Ena kartica, štirje načini (`def.modes`):

- **Dirka**: s tekmeci na zaprti cesti (13 avtov, en krog).
- **Kronometer**: medalje na suhem 1:38 / 1:43 / 1:51, v dežju 1:57 / 2:02 / 2:12, pozimi 1:53 / 1:59 / 2:08, na snegu 2:18 / 2:25 / 2:36 (zlato = samodejni voznik × 1,01).
- **Promet**: dvoboj z enim tekmecem na odprti cesti. V obe smeri vozijo tovornjaki, avtomobili in kombiji ter kolesarji (`def.traffic`, 38 vozil). Na ozki polici pazi na tovornjake.
- **Policija**: beg pred generičnimi patruljnimi avtomobili (`def.police`), cilj »Po soteski«.
- Oblika: 3,94 km, 828° zavijanja, skoraj ravna na ~1505 m (višine 1504–1507 m, največ 3 % naklona), 4 kontrolne točke. Mesta na zaslonu po vrsti: Most čez Pšiharv, Stena nad Panjem, Soteska Darvaz (vsako s komentarjem).

## Okolica

- Gradi jo skupni svet prelazov (`js/world-prelaz.js`, `buildPrelaz`) iz podatkov orodja. `js/world-darvaz.js` doda videz `PL_LOOK.darvaz`, most čez Pšiharv in njegov potok ter zgladi breg Panja pod cesto. Most (1,27–1,31 km, 38 m) in potok sta iz OpenStreetMap (way 728306138, `bridge=yes`).
- Gore: sivo-rjava in okrasta skala v stenah, rebrih in ploščah nad cesto, melišča in vršaji grušča do ceste, redka suha trava in nekaj grmov na policah, brez gozda in snega ob cesti.
- Voda: Panj (37 ha iz vode OpenStreetMap) v motni sivo-rjavi barvi ledeniške reke. Njegov breg je 44, 55 in 51 m od ceste pri treh imenovanih mestih, torej v pasu, ki ga vidi kamera za avtom.
- Obzorje: daljni teren ~9 km naokoli (celica 250 m), da se soteska vidi v daljavo.
- Cesta: bela prekinjena sredinska črta 3 m / 9 m, polna skozi ostre ovinke. Na strani prepada je jeklena ograja, zid proge drži vsak avto na cesti (padec čez rob je samo na Killarju).
- Dirka: generične table in transparenti (DARVAZ, M41 · PANJ), redarji in snemalci po pravilih vseh prog, gledalcev čim manj.
- Izletna cona (`docs/proge-po-drzavah.md`): ograja, zid ali prepad do 3 m od roba asfalta na 0 % dolžine dirke, na obeh straneh 0 % (v igri 19. 11. 2026; povprečno 6,1 m do roba proge). Na strani prepada ograja (proga s prepadom, izjema v `docs/proge-po-drzavah.md`); rob proge avto ustavi, zato ne pade čez rob ali v Panj (pravilo »Padec čez rob samo na Killarju«).
- Približki: vasi, bližnjice in vodovodi ob cesti niso narisani. Stene so iz višinskega modela 30 m in delno izmišljene.
- Približek, vozišče: OpenStreetMap ima za ta odsek makadam (`surface=gravel`), v igri je asfalt s črtami, širok 10 m. Širine ceste v OpenStreetMap ni.
- Približek, most: OpenStreetMap pove samo lego in dolžino. Betonska plošča, opornika, steber v strugi, širina potoka in globina struge so predpostavljeni.
- Približek, višine: polica ceste je ožja od celice višinskega modela, zato višine ceste niso potrjene z drugim virom.
- Pravno: samo zemljepisna imena. Ni imen trgovin, prevoznikov ali odprav, po katerih je cesta znana. Drugi breg (Afganistan) in meja sta samo teren, brez napisov in brez črte.

Podatki: `python3 tools/proga/proga.py darvaz --zapisi` (nastavitve v `tools/proga/proge.json`, podatki okolice v `tools/darvaz/`, pripravljeni s `tools/proga-podatki.py`). Viri so v [README, »Zasluge«](../../README.md#zasluge).
