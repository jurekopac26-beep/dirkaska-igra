# Piggs Peak, Esvatini (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `piggspeak` (`js/tracks/piggspeak.js`)

**Potrjena** (29. 11. 2026): izsek je predlagala seja proge (proga 15/15 iz `docs/proge-15.md`), uporabnik ga je potrdil na strani Odločitve (kartica `p15-piggspeak`, možnost 1).

Makadamska cesta MR20 na severozahodu Esvatinija med Bulembujem in Piggs Peakom, v pravem merilu, 6,0 km dirke (izsek 6,6 km): od ~700 m vzhodno od Bulembuja (1.226 m) se spusti skozi borove in evkaliptove nasade z naklonom do −13 %, mimo opekarne, nasada evkaliptov in zaselka do mostu čez potok Nkhomazana (1.004 m, najnižja točka, ~40 % dolžine), nato se z naklonom do +12 % vzpne po ovinkih in skozi skoraj-lasnico (R 16 m, 124°) proti Piggs Peaku (cilj na 1.256 m). Pravih lasnic MR20 nima; najdaljša ravnina meri ~140 m. Vozijo po levi. Padca čez rob ni (pravilo: samo Killarney).

- **Podlaga**: rdeč lateritni gramoz (`roadSurface: 'makadam'`), dve kolesnici, rdečerjav prah; v dežju luže rdečega blata v kotanjah in kolesnicah (odprti viri: po dežju pogosto samo za štirikolesnike).
- **Dirka**: tekmeci, leteči start kot na vseh odprtih cestah, ena vožnja do cilja.
- **Kronometer**: štiri kontrolne točke, medalje (zlata 3:14, srebrna 3:23, bronasta 3:39; v dežju 4:02 / 4:14 / 4:33; pozimi 6:44 / 7:04 / 7:36; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti: avtomobili in pickupi, kombiji, avtobusi, tovornjaki za les iz nasadov, redki kolesarji.
- **Policija**: beg pred policijo, v rezultatih pobega piše »Do Piggs Peaka v …«.
- **Imena v HUD** (po vrsti): Bulembu, Spust skozi borovce, Opekarna, Nasad evkaliptov, Zaselek, Most čez Nkhomazano, Vzpon, Skoraj lasnica, Proti Piggs Peaku. V angleščini prek `js/lang.js`.
- **Oblika in višine**: sredinska črta iz OpenStreetMap (vsakih 5 m, zglajena), višine iz Copernicus DEM GLO-30 brez krošenj (Meta / WRI), profil zglajen. Prava cesta je ozka, v igri 9 m, od 25. 12. 2026 tudi na mostu (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m).

Okolica (lasten graditelj `js/world-piggspeak.js`, `World.ext.piggspeak`, podatki `js/data/piggspeak.js`):

- **Nasadi**: bori v ravnih vrstah (oddelki različne starosti, protipožarni pasovi, ponekod posekan in na novo zasajen oddelek), visoki svetli evkaliptusi v nasadu, akacijevo grmičevje in trava na odprtih pobočjih (raba tal iz ESA WorldCover 2021, OSM in višine krošenj).
- **Cesta**: zemeljske brežine usekov iz rdeče prsti s travnatim robom, nizki nasipi, beli smerni stebrički na zunanji strani ovinkov; zid ob cesti na treh kratkih odsekih (OSM).
- **Izletna cona**: pregrada do ~3 m od roba samo zid na treh kratkih odsekih (~0,8 % dolžine po OpenStreetMap, izmerjeno iz `tools/piggspeak/piggspeak.json`); drugod brežina, nasip in nevidna stena proge, od 23. 12. 2026 najmanj 3,2 m od roba (prej 2,8 m; odločitev uporabnika `piggspeak-lahic-pregrada`, možnost 1). Časi na avtopilotu in medalje so enaki. Padca čez rob ni.
- **Ob cesti**: opekarna (odprte lope, sklanice opeke, ki se suši, peč), zaselek z zidanimi hišami in okroglimi kočami s pločevinastimi in slamnatimi strehami (lega iz OSM), dvignjena zapornica kontrolne točke, potok v grapi pod preprostim betonskim mostom; govedo ob robu in paviani v nasadih.
- **Obzorje**: onstran pasu ob cesti pravi teren ~12 km naokoli (Copernicus DEM, mreža 200 m), mozaik nasadov.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model, višine krošenj) in odprtih opisih poti, brez Google Maps, Google Earth ali Street View.
- **Približki**: drevesa so razporejena po rabi tal, ne po resničnih legah; opekarna, hiše in koče so generične; brez napisov, imen podjetij ali oseb.

Podatke proge pripravita `tools/proga-podatki.py` (nastavitve v `tools/piggspeak/config.json`) in `tools/piggspeak/build.py` (`python3 -I tools/piggspeak/build.py track` in `world`). Vire glej v `README.md` pod »Zasluge«. Test: `node tests/piggspeak.test.js`.
