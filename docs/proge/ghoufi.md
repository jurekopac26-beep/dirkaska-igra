# Ghoufi, Alžirija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · [raziskava kraja](ghoufi-raziskava.md) · proga `ghoufi` (`js/tracks/ghoufi.js`, svet `js/world-ghoufi.js` na podatkovnem graditelju `js/world-gore.js`)

Ghoufi (Alžirija). Proga 17 sklopa kratkih prog (`docs/gorske-proge.md`): kratka proga z znamenitostjo (naloga koordinacije jure.kopac26, 15. 11. 2026; namesto opuščene Krásne Hôrke, PR #704), dirka 2,80 km (podaljšava 9. 12. 2026, prej 0,57 km), skoraj ravno (722 → 729 m, najstrmeje 6,7 %), tekoči ovinki za drsenje po robu kanjona v gorovju Aurès.

- **Znamenitost** (465–735 m, okoli 17–26 % dolžine, najgostejša pri razgledišču na ~615 m): stara kamnita vas na steni kanjona pod cesto, 20–60 m od nje in 5–50 m niže; kockaste hiše iz okraste opeke in kamna, zložene po pobočju, ravne strehe z nizkim robom, temna vrata in okna, okoli 40 % razvalin brez streh. Na dnu kanjona (70–80 m pod cesto) reka Oued Labiod (OSM) v prodnati strugi in palme oaze ob njej (OSM: sadovnjak in reka). Razgledišče (OSM) je majhna tlakovana terasa z nizkim kamnitim zidom in dvema klopema; brez tabel in napisov.
- **Kanjon**: pod cesto; z dna se vidi s kamero za avtom pri razgledišču (čistejši zrak, `fogK` 2,6: dodelava 30. 11. 2026). Ograja skupnega graditelja (`S.rails`) in črta ograje preprečita padec čez rob.

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici).
- **Podatki**: sredinska črta, reka in sadovnjak oaze iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`).
- **Približki**: drevesa, palme, skale in gledalci so razporejeni po rabi tal in naklonu, ne po resničnih legah; hiše vasi so izmišljene in poenostavljene (lega na pobočju pod cesto, ne resnični tlorisi), table generične, brez imen podjetij. Reka teče po najnižji črti terena blizu črte OSM (GLO-30 zgladi kanjon, zato je črta OSM v igri na pobočju), struga in voda ležita na terenu (teren ni izkopan); ESA WorldCover na dnu nima vode (njive, trava, malo golih tal), zato je voda ozek potok (8 m, približek), prodnata struga pa ima širino OSM (`width=60`), kjer je dno terena tako široko, drugje je ožja (21. 12. 2026).
- **Pečini, oporni zid in parkirišči (21. 12. 2026)** po črtah OSM: rob kanjona (way 1130863921) in pečina ob ovinku (1130863922), oporni zid počivališča (1130863923), parkirišči (1130863924, 1130863920). Vir nima višin: višina skale je padec terena na 4–8 m (1,2–7 m), zid sega od tal do ravni parkirišča; podlaga parkirišč (steptan prod) je privzeta. Skalnih polic (651 kvadrov) in snežnih drogov (193) ni več (23. 12.): zanje ni vira. Palm na dnu kanjona je 92 (prej 110): del mesta zdaj zasede širša struga. Suhi potok (way 1130916934, `intermittent=yes`) je prodnata črta ob štartu; širina 3 m je privzeta. Teren ni izkopan, nič ne stoji znotraj črte ograje. **Pečina 1130863922 ni narisana v celoti:** manjka njenih ~75 m najbližje cesti (približno 1306–1375 m od štarta, 12–15 m od osi), tudi ob napisu »Pečina« na 1380 m. Teren GLO-30 tam do 9 m od črte OSM pade večinoma manj kot 1,2 m (mestoma do 1,4 m), črta pa je ponekod tik ob črti ograje; za skalo bi si morali višino ali širino police izmisliti, zato je ni. Slike: ![pred](../slike/realizem/ghoufi-pred.webp) ![po](../slike/realizem/ghoufi-po.webp) (500, 900, 1100 in 2100 m).
- **Obcestje, skupina B (P122, 4. 12. 2026):** ni podatkov v OSM. API `/api/0.6/map` (4 kosi ob krogu) na poti 308263161 (Route Touristique) nima prehodov, stopov, »daj prednost« ali prometnih znakov, ob cesti ni naselja (samo sadovnjak oaze, pečine, oporni zid, parkirišče). Robnikov, znakov, smernikov in puščic zato ni.

- **Izletna cona** (izmerjeno v igri 9. 12. 2026 po podaljšavi: `node tools/izletna-cona.js ghoufi`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,8 m od roba): izletna cona je.

- **Dodelava** (`docs/dodelava-prog.md`, raziskava v [`ghoufi-raziskava.md`](ghoufi-raziskava.md)): 5 zanimivosti do 60 m (samo, kar označi OSM; 9. 12. odstranjene tri brez vira o legi) z vrsticami komentatorja in prelet (`fly`); vklesana bivališča pod robom (610–735 m); rob gola okrasta skala brez listnatih dreves (palme ostanejo na dnu kanjona), skalne plasti na steni, voda barve mulja, manj gledalcev. Sliki menija (`assets/tracks/ghoufi.webp`, `ghoufi-rain.webp`) narejeni znova z `maketa-menija/orodja/dio2.mjs` in `mkwebp.py` (7. 12. 2026, po podaljšavi posodobljeni 9. 12. 2026). Privzeto (viri brez mer): velikost, število in lega bivališč, višine plasti. Dodelava 8. 12. 2026 (croatiadata): podnebje po virih (`rainP` 0,18, `cloudTh` 0,16), komentator z vrsticami po kraju; več zanimivosti OSM do 60 m ne ponuja (raziskava, »Dodelava 8. 12.«).

- **Podaljšava na 2,80 km (zlata 72 s; cilj je bil ~1:30)** (odločitev Mateja 9. 12. 2026; PR #1677, vsebuje #1197): proga sledi isti cesti OSM (way 308263161, Route Touristique, unclassified, 3,25 km) od 235 m za križiščem z RN 31 (prostor za štartno mrežo 175 m) do 3033 m, nato 200 m izteka po isti cesti pred koncem ceste (dolg iztek, da se hitri avti za ciljem ustavijo vsak na svojem mestu). Prej 0,57 km (589–1163 m te ceste), zlata medalja 18 s; zdaj 2,80 km, zlata 72 s. Cesta je na obeh koncih končana (RN 31; po OSM se tudi na drugem koncu z enosmernimi priključki vrne na RN 31, ne konča se s slepo zanko). Vprašanje `ghoufi-podaljsava` (ali še ~600 m po RN 31 pred križiščem): odločitev uporabnika 14. 12. 2026, **izbira 2**: ostane 2,80 km in zlata 72 s (poskusna podaljšava po RN 31 na 3,38 km in 88 s je umaknjena). Nove zanimivosti do 60 m (OSM): rob kanjona (way 1130863921, 36 m, ~1135 m), počivališče (way 1130863924, 4 m, ~1225 m), pečina ob cesti (way 1130863922, 12 m, ~1380 m), zadnje počivališče (way 1130863920, 4 m, ~1960 m). Vas, bivališča, sadovnjak in reka v `js/world-ghoufi.js` premaknjeni za premik izhodišča (+236 m vzhod, +250 m jug).

- **Realizem, druga faza (23. 12. 2026)**: cela proga pregledana s kamero `chase` na vsakih 100 m in primerjana z OSM (višine niso znova merjene: velja primerjava s Copernicus GLO-30 iz popisa). Sredinska črta, reka, sadovnjak, pečini, oporni zid, parkirišči in razgledišče so na svojih mestih. Popravljeno (samo grafika, `js/world-ghoufi.js`; os, širina ceste in fizika so iste):
  - **Križišče z RN 31**: za koncem izteka je bila prazna puščava, po OSM pa se ta cesta konča na RN 31 (way 1130842164, dva pasova) s štirimi enosmernimi kraki (457453460, 457453461, 457453462, 457453464). Zdaj so narisani, z zadnjim delom way 308263161 do križišča in njegovim začetkom pred štartno mrežo. Vidi se od ~2930 m, za ciljem. Širini 7 m (RN 31) in 4,5 m (kraki) sta privzeti, vir ju nima.
  - **Reka**: voda je bila turkizna, čeprav raziskava kraja navaja barvo mulja; zdaj je rjavkasta.
  - Obremenitev (`tools/obremenitev.mjs`): do 177 klicev risanja in 579 tisoč oglišč (prej do 177 in 560 tisoč).

  | Prej (500, 2930, 2950, 2970 m) | Potem |
  |---|---|
  | ![prej](../slike/realizem/ghoufi-faza2-pred.webp) | ![potem](../slike/realizem/ghoufi-faza2-po.webp) |

- **Odprta vprašanja druge faze** (brez vira, zato nespremenjeno; slika: levo 1000 m, desno 1500 m):
  1. Rob pečine 1130863921 (800–1100 m) je videti kot svetel nazobčan trak. Ga ublažimo? OSM nima višine ne oblike skale.
  2. Balvani so modrikasto sivi na okrasti podlagi. Jih obarvamo v okro? Vira za barvo posameznih skal ni.
  3. RN 31: širina, talne označbe in obraba asfalta nimajo vira; zdaj je brez označb.
  4. Daljnovod (way 1130916932, 72 m desno pri 1458 m) in servisna cesta (1014038882, 128 m levo pri 112 m) sta v OSM, v igri ju ni. Ju dodamo? Lege stebrov niso preverjene.
  5. Pri 1400–1600 m stoji ograja tudi tam, kjer je teren višji od ceste: sodi k #2119. Raven teren za ograjo sodi k #2102, hiše pri 465–735 m pa k vprašanju `d12-ghoufi-hise`.

  ![vprašanja](../slike/realizem/ghoufi-faza2-vprasanja.webp)

- **Realizem, tretja faza (23. 12. 2026)**: izvedeni odgovori uporabnika na kartice 308–310 (vprašanja 1, 2 in 4 zgoraj). Samo grafika (`js/world-ghoufi.js`, v `js/world-gore.js` samo izbirna barva balvanov `rockCols`, druge proge so iste); `js/tracks/ghoufi.js` ni spremenjen, zato so os, rob trka (`bl`, `br`) in naklon ceste isti kot prej.
  - **308, rob pečine (izbira 2)**: rob je na istih črtah OSM (way 1130863921, 1130863922), a mehkejši: zamik roba in vrha je zglajen čez pet sosednjih točk, vrh ne štrli več do 1 m nad teren. Barve so vzete iz barve tal na tistem mestu (vrh in stena), brez prejšnjega svetlega traku. Oblika in višina skale ostajata ocena, OSM ju nima.
  - **309, balvani (izbira 2)**: balvani so okrasti, v štirih odtenkih barve tal (prej modrikasto sivi). Lege in velikosti iste. Barva je ocena po barvi okoliških tal, vira za posamezne skale ni.
  - **310, daljnovod in dovozna pot (izbira 3, oboje)**: daljnovod po OSM way 1130916932 (`power=line`, 635 m, 5 točk; razponi 62, 139, 140 in 293 m) in dovozna pot po way 1014038882 (`highway=service`, 601 m). Izmerjeno v igri: najbližji steber je 72 m desno od osi pri 1458 m (drugi 132, 155, 252 in 274 m), pot je najbližje 128 m levo pri 112 m; oboje je daleč za robom trka (6,8–15 m), brez trka. **Ocene** (OSM nima podatka): stebri stojijo na točkah črte, visoki 18 m, jekleni predalčni s prečko in tremi vodniki; pot je široka 3 m in makadamska. S kamero `chase` se pot vidi pri ~100 m, daljnovod pa je zunaj vidnega polja (vidi se le iz višjega pogleda).
  - Obremenitev (`tools/obremenitev.mjs`): do 179 klicev risanja in 587 tisoč oglišč (prej do 177 in 579 tisoč); meja ~300 in ~900 tisoč.
  - Golden: potreben je nov posnetek sveta (in `perf`) za `ghoufi` prek `golden.yml`; tu ni osvežen.

  | Prej (100 m: brez poti) | Potem (pot levo zgoraj) |
  |---|---|
  | ![prej](../slike/ghoufi-faza-3/100m-pred.webp) | ![potem](../slike/ghoufi-faza-3/100m-po.webp) |
  | Prej (1000 m: rob pečine, sivi balvani) | Potem |
  | ![prej](../slike/ghoufi-faza-3/1000m-pred.webp) | ![potem](../slike/ghoufi-faza-3/1000m-po.webp) |
  | Prej (1300 m) | Potem |
  | ![prej](../slike/ghoufi-faza-3/1300m-pred.webp) | ![potem](../slike/ghoufi-faza-3/1300m-po.webp) |
  | Prej (1450 m) | Potem |
  | ![prej](../slike/ghoufi-faza-3/1450m-pred.webp) | ![potem](../slike/ghoufi-faza-3/1450m-po.webp) |
