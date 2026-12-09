# Ghoufi, Alžirija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · [raziskava kraja](ghoufi-raziskava.md) · proga `ghoufi` (`js/tracks/ghoufi.js`, svet `js/world-ghoufi.js` na podatkovnem graditelju `js/world-gore.js`)

Ghoufi (Alžirija). Proga 17 sklopa kratkih prog (`docs/gorske-proge.md`): kratka proga z znamenitostjo (naloga koordinacije jure.kopac26, 15. 11. 2026; namesto opuščene Krásne Hôrke, PR #704), dirka 0,57 km, rahlo navzgor (724 → 741 m), tekoči ovinki za drsenje po robu kanjona v gorovju Aurès.

- **Znamenitost** (sredina proge, okoli 20–67 % dolžine, najgostejša pri razgledišču na ~43 %): stara kamnita vas na steni kanjona levo pod cesto, 20–60 m od nje in 5–50 m niže; kockaste hiše iz okraste opeke in kamna, zložene po pobočju, ravne strehe z nizkim robom, temna vrata in okna, okoli 40 % razvalin brez streh. Na dnu kanjona (70–80 m pod cesto) reka Oued Labiod (OSM) v prodnati strugi in palme oaze ob njej (OSM: sadovnjak in reka). Razgledišče (OSM) je majhna tlakovana terasa z nizkim kamnitim zidom in dvema klopema; brez tabel in napisov.
- **Kanjon**: ves čas levo od ceste; z dna se vidi s kamero za avtom na prvi polovici proge (čistejši zrak, `fogK` 2,6: dodelava 30. 11. 2026). Ograja skupnega graditelja (`S.rails`) in črta ograje preprečita padec čez rob.

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici).
- **Podatki**: sredinska črta, reka in sadovnjak oaze iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`).
- **Približki**: drevesa, palme, skale in gledalci so razporejeni po rabi tal in naklonu, ne po resničnih legah; hiše vasi so izmišljene in poenostavljene (lega na pobočju pod cesto, ne resnični tlorisi), table generične, brez imen podjetij. Reka teče po najnižji črti terena blizu črte OSM (GLO-30 zgladi kanjon, zato je črta OSM v igri na pobočju), struga in voda ležita na terenu (teren ni izkopan); ESA WorldCover na dnu nima vode (njive, trava, malo golih tal), zato je voda ozek potok (8 m) v strugi 20 m, ne širina OSM 60 m (širini sta približka; 60 m vode je možnost b v PR #1005).

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js ghoufi`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,8 m od roba): izletna cona je.

- **Dodelava** (`docs/dodelava-prog.md`, raziskava v [`ghoufi-raziskava.md`](ghoufi-raziskava.md)): 5 zanimivosti do 60 m (samo, kar označi OSM; 9. 12. odstranjene tri brez vira o legi) z vrsticami komentatorja in prelet (`fly`); vklesana bivališča pod robom (260–385 m); rob gola okrasta skala brez listnatih dreves (palme ostanejo na dnu kanjona), skalne plasti na steni, voda barve mulja, manj gledalcev. Sliki menija (`assets/tracks/ghoufi.webp`, `ghoufi-rain.webp`) narejeni znova z `maketa-menija/orodja/dio2.mjs` in `mkwebp.py` (7. 12. 2026). Privzeto (viri brez mer): velikost, število in lega bivališč, višine plasti. Dodelava 8. 12. 2026 (croatiadata): podnebje po virih (`rainP` 0,18, `cloudTh` 0,16), komentator z vrsticami po kraju; več zanimivosti OSM do 60 m ne ponuja (raziskava, »Dodelava 8. 12.«).
