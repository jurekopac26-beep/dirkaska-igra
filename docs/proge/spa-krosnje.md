# Spa, Belgija: drevesa in stavbe ob progi (raziskava 6. 12. 2026)

[← Spa, Belgija](spa.md) · podatki v `js/tracks/spa.js` (`krosnje`, `bld`), risanje v `js/world-spa.js`

## Viri (samo javni podatki)
- **Relief de la Wallonie, MNS in MNT 2021-2022** (lidar, celica 0,5 m), © Service public de Wallonie (SPW), CC BY 4.0, prebrano točka za točko prek javne storitve `geoservices.wallonie.be` (`RELIEF/WALLONIE_MNS_2021_2022`, `…_MNT_2021_2022`, `identify`). Višina krošnje = MNS − MNT.
- **OpenStreetMap** (© sodelujoči OSM, ODbL): gozd (`landuse=forest`, `natural=wood`), stavbe (446), posamezna drevesa (72) in drevoredi (8) v pasu 300 m.
- Brez Google Maps, Earth ali Street View.

## Postopek
1. Vzorci vzdolž sredinske črte proge vsakih 40 m, levo in desno na več odmikih do 34 m (4024 točk MNS in MNT, vse prebrane).
2. Točka je drevo, če je MNS − MNT več kot 5 m in ne leži v stavbi iz OSM ali na asfaltu.
3. Točke, ki so že v gozdu karte rabe tal igre (`lc`, celice 16 m), izpuščene (tam drevesa že stojijo); ostane 319 dreves, vsako na svoji izmerjeni višini (mediana 13,2 m, največ ~30 m).

## Ugotovitve
- Gozd igre se ujema z gozdom OSM; v pasu 6–15 m od sredine so prave krošnje redke: samo ravnina Kemmel (s ≈ 1360–1560 m, levo, 20–30 m visoke smreke in bukve) in nekaj dreves pri s ≈ 5640–6360 m.
- Na 22–34 m od sredine je zunaj gozda igre več pasov dreves: levo pri s ≈ 240, 1200, 1320–1560, 2080–2280, 3440–3800, 4120–4320, 5640–5960, 6160–6440 m; desno pri 1440–1720, 1960–2240, 2440–2640, 2760, 2920–2960, 3280, 3440–3480, 5000, 5640 in 6800 m (pri Blanchimontu in pred Bus Stopom vrste dreves).
- Šest »hal« pri La Source je en hotelski kompleks: lidar kaže raven strop na ~10,7 m (del ~13–14 m) → trije nizi oken na obeh dolgih straneh.
- Pet majhnih stavb iz OSM (kioski, zabojnik) lidar 2021-2022 ne vidi (začasne): dobile so višino 2,6–3,2 m namesto privzete hale.

## V igri
- Drevesa se rišejo z obstoječimi instanciranimi drevesi (bukev, smreka, breza po naključju), brez novih klicev risanja; nobeno ni bliže kot 3,2 m robu ceste.
- Naključni zaporedji šotorov in parkiranih avtov ostaneta enaki (posnetki pred/po).
