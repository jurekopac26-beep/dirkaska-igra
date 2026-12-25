# Bâlea, Romunija: raziskava za dodelavo (O-28-36)

[← Bâlea](balea.md) · 28. 11. 2026, dodelava 5. 12. 2026 · graditelj `js/world-balea.js`

## Viri

- **OpenStreetMap** (© OpenStreetMap contributors, ODbL 1.0; prenos prek OSM API 28. 11. 2026, okno okoli jezera in doline): stavbe z vrsto (`building`, `tourism`, `amenity`, `emergency`), zgornja postaja žičnice (`aerialway=station`), vremenska postaja (`man_made=monitoring_station`), oddajnika (`man_made=mast`), križ (`man_made=cross`), zapornica (`barrier=lift_gate`), mize (`leisure=picnic_table`), 17 snežnih ograj (`barrier=fence`, `fence_type=snow_fence`), vrhovi in sedla z višinami (`natural=peak`, `natural=saddle`), razgledišče (`tourism=viewpoint`), smerokaz Căldarea Văiugii.
- **OpenStreetMap, dodelava** (ODbL 1.0; prenos prek OSM API `map` 5. 12. 2026, okno okoli jezera): obrisi stavb po delih (koče, postaja žičnice, kiosk na razgledišču), obris jezera in iztoka, brv (`bridge=yes`, pešpot), portal predora (`tunnel=yes`), konec vrvi in zgornja postaja (`aerialway=station`). Imena objektov, telefoni, spletne strani in povezave na slike (`image=`) niso bili uporabljeni.
- **Copernicus DEM GLO-30** in obstoječi podatki proge (že v README, »Zasluge«).
- Google Maps, Earth in Street View niso bili uporabljeni; fotografije (Wikimedia Commons, Mapillary) iz okolja seje niso bile dosegljive.

## Zanimivosti (razdalja od starta od 24. 12. 2026, najbližja točka ceste)

| Ime | m | Vir |
|---|---|---|
| Râul Bâlea | 588 | OSM reka `Bâlea` pod mostom DN7C, 24. 12. 2026 |
| Șaua Netedu · 2.244 m | 1330 | OSM sedlo, 24. 12. 2026 |
| Netedu · 2.351 m | 2681 | OSM vrh, 740 m od ceste |
| Căldarea Văiugii | 2991 | OSM smerokaz |
| Pârâul Bâlea | 3151 | OSM potok `Bâlea` (`waterway=stream`), 6 m od ceste ob mostu; »pârâul« = potok (vrsta iz OSM), 8. 12. 2026 |
| Piscul Bâlii | 3331 | OSM vrh |
| Văiuga · 2.443 m | 4081 | OSM vrh |
| Șaua Caprei | 4441 | OSM sedlo (2.315 m) |
| Panoramă Transfăgărășan | 4606 | OSM razgledišče, 35 m od ceste |
| Fereastra Bâlei · 2.286 m | 4731 | OSM sedlo |
| Paltinu · 2.399 m | 4851 | OSM vrh |

Izpuščeni: ime z osebnim imenom in imena brez podlage na cesti (pravna varnost). Pregled 8. 12. 2026 (OSM API `map`, do 60 m od ceste med startom in ciljem): drugih zemljepisnih imen ni; imena koč, reševalne baze, spominskih znamenj (z osebnimi imeni), trgovin in naprav niso zemljepisna; prelaz `Transfăgărășan` (2.042 m) je ~190 m za ciljem.

## Živali (viri; v igri od 9. 12.)

- Gams v alpskem pasu, rjavi medved (tudi ob cesti), srnjad in jelenjad: turistična stran okrožja Sibiu (Făgăraș); medvedi ob Transfăgărășanu: poročila 2024 (preselitev v zatočišče). Ovce na cesti: potopisi. V igri (`zivali`, `open: true`, nad gozdno mejo): gams, rjavi medved, ovce; srnjad in jelenjad ne, ker živita niže v gozdu, ki ga na progi ni. Sprememba videza: golden ponovi Združevanje.

## Zvok in nebo (9. 12.)

- Veter po nadmorski višini: `PLACE` v `js/sfx-okolje.js` (45,60° s. g. š. po OSM jezera, izhodišče 1.768 m po uvozu); prej privzetih 300 m in veter samo na 3,0–3,6 km (metri od starta pred 24. 12.).
- Ovce: blejanje ob čredah (samodejno iz `zivali`).
- Odmev motorja od sten ledeniške krnice okrog jezera (`js/sfx.js`, 0,12; manj kot Los Caracoles 0,16).
- `cloudTh` 0,17: jasno alpsko poletje med Vršičem (0,16) in Pikes Peakom (0,18).
- Potok Bâlea (9. 12.): `world-balea.js` riše `streams` iz OSM (`waterway=stream`) kot trak ~2,2 m (širina ocenjena, OSM je nima), 7–600 m od ceste, ne v jezeru; strmi deli (padec > 25 % na ~18 m) svetlejši od pene. Mreža `brook` je v `sfx-okolje.js` vedno potok (ne slap: nagib traku je le posledica grobega DEM-a; ob cesti OSM nima slapa). Pasovi potoka med 0,16 in 3,0 km (od starta pred 24. 12.).

## Predpostavke (viri jih ne pokrijejo)

- **Videz stavb** (OSM ima samo obris in vrsto, nadstropij skoraj nikjer): gorske koče, kot je običajno v Făgărașu: pritličje iz skrilavca (3 m), 1–2 ometani nadstropji po 2,8 m, leseni balkoni na kapni strani proti jezeru, strma pločevinasta dvokapnica (do 6 m), vsak del obrisa svoja streha; postaja žičnice: dvorana iz skrilavca in betona z zastekljenim pasom, stolp z izhodom vrvi na koncu vrvi iz OSM, rdeča kabina; reševalna služba: 2 nadstropji z garažnimi vrati; vremenska postaja: bela pritlična hiša z ravno streho.
- **Ledeni hotel**: stoji samo pozimi (iz ledu jezera); svet letne čase prebarva, ne gradi znova, zato je njegov obris prazen (poleti ga ni).
- **Kiosk na razgledišču**: okrogel (r 4 m), ometan, s steklenim pasom in stožčasto streho; kamnit parapet v loku proti dolini.
- **Nadstrešek pred predorom**: betonska plošča na stebrih (~4,6 m); brv čez iztok 3 m široka, z lesenimi ograjami in betonskima opornikoma (potok narisan od 9. 12.).
- **Balvani ob obali**: na ~11 m po obrisu jezera, ne po resničnih legah; ne na cesti, ob stavbah in pri brvi.
- **Oddajnika**: višina ~18 m (OSM je nima), trikotni jekleni stolp s ploščadjo in krožniki.
- **Merilni prostor**: ograja, vremenska hišica, dežemer, drog 10 m (običajna oprema postaje, ne izmerjena).
- **Zapornica**: rdeče-bela, prečno na cesto ob stranski poti.
- **Snežne ograje**: stebri na ~2,5 m, tri deske; ograje dlje kot 650 m od ceste izpuščene (zaradi obremenitve).
- **Rastje**: meja smrek ~1.780–1.820 m, nad njo ruševje (nad 2.000 m nižje); sleč na ~18 % grmičja. Po splošnem poznavanju Făgăraşa, ne po kartiranju.
- **Kilometrski kamni**: izpuščeni, ker jih viri ne kažejo.
