# Bvumba, Zimbabve

[← Vse proge](../../README.md#proge) · proga `bvumba` (`js/tracks/bvumba.js`, okolica `js/world-bvumba.js`, podatki `js/data/bvumba.js`)

Ozka asfaltna cesta skozi gorski gozd Bvumba jugovzhodno od Mutare na vzhodu Zimbabveja, tik ob meji z Mozambikom. Z zavoja v gozdu se vzpenja po pobočju, skozi dolgi levi, mimo stranske ceste, skozi zavoje v gozdu in ostri ovinek do slemena. Dirka meri 4,69 km (sredinska črta 4,96 km, start 120 m za prvo točko, cilj 150 m pred zadnjo), višine 1314–1625 m, vzpon +287 m. Ena karta, štirje načini vožnje kot na Isalu: dirka s 13 avti, vožnja proti uri, dvoboj v prometu in beg pred policijo. V Zimbabveju vozijo **po levi** (`leftHand: true`). Naloga P35 (odločitev Mateja 3. 12. 2026 na #1162: ena nova proga iz Azije, Afrike ali Oceanije v državi brez proge na `main`).

- **Značaj:** megleni gorski gozd na ~1300–1600 m, gosto drevje tik ob cesti, svetlozelena trava na jasah in rjava prst, asfalt brez robnikov. Zavita (423 °/km), 44 % ravnin, brez lasnic, stalen vzpon.
- **Oblika proge:** sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/bvumba/config.json`), proga in podatki okolice iz `python3 -I tools/bvumba/build.py track|world` (ne urejaj `js/tracks/bvumba.js` in `js/data/bvumba.js` ročno). Podlaga asfalt, širina 9 m (prava cesta je ožja, razširjena na dirkalno širino). Višine: Copernicus DEM GLO-30 brez krošenj (Meta / WRI), zglajene.
- **Izletna cona:** v OSM ob cesti ni stavb, zidov, ograj, mostov, predorov ali prepadov (0 % dolžine); drevesa niso ovira.
- **Znamenitosti (potrdi Matej):** OSM ob tej cesti nima poimenovanih znamenitosti, zato so opisne: gorski gozd Bvumba (krošnje Meta / WRI ob vsej progi), stranska cesta pri ~2,8 km (neasfaltirana cesta iz OSM), zavoji v gozdu, ostri ovinek pri ~3,7 km in sleme na koncu vzpona.
- **Okolica (do ~70 m od ceste):** gozd po višini krošenj in rabi tal ESA WorldCover, trava na jasah, zemeljske poti iz OSM, ki se priključijo cesti; ob robovih nizek zemeljski rob (nevidna ograja prepreči izlet). Živali: pavijani, govedo, kokoši; ob cesti kupi drv. Dlje samo teren po višinah.
- **Imena na zaslonu:** samo zemljepisna in opisna (Gozd Bvumba, Vzpon, Dolgi levi, Stranska cesta, Zavoji v gozdu, Ostri ovinek, Sleme).
- **Medalje (vožnja proti uri):** suho 145 / 153 / 164 s, dež 182 / 191 / 205 s (serijski reli avto na avtopilotu 144,0 s × 1,01 / 1,06 / 1,14; dež × 1,25 kot Gako).
- **Približki:** enotna dirkalna širina, zemeljski rob namesto jarkov, razporeditev dreves po krošnjah, svet `js/world-bvumba.js` izhaja iz graditelja Gaka (barve tal, gozd, asfalt in živali so svoji).
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0); glej `README.md`, »Zasluge«.
