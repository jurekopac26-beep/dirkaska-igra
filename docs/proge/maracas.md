# Maracas, Trinidad in Tobago (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `maracas` (`js/tracks/maracas.js`)

Severna obalna cesta (North Coast Road) čez Severno gorovje na severu Trinidada, v pravem merilu. Proga se začne na sedlu nad dolino Maraval (~356 m, 10,754° S, 61,475° Z), pelje mimo razgledišča visoko nad Karibskim morjem, se po obalnih ovinkih skozi tropski deževni gozd spusti mimo zaliva Balata do zaliva Maracas, pelje ob plaži Maracas in konča ob zalivu Tyrico (~2 m). Dolžina dirke ~7,1 km, ~354 m spusta, zavitost 457 °/km (`tools/proge-pregled.js`), najbolj strmo ~16 %. Vozi se po levi (`leftHand`).

- **Dirka**: tekmeci startajo na sedlu, en spust do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, kontrolne točke, duh in medalje (zlata 3:25, srebrna 3:35, bronasta 3:52, v dežju 4:04 / 4:16 / 4:36; pozimi 3:57 / 4:09 / 4:28, v snegu 4:47 / 5:01 / 5:24; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, poltovornjaki, nekaj tovornjakov in motorjev v obe smeri, kolesarji ob cesti).
- **Policija**: beg pred policijo (generične patrulje z napisom POLICE, brez imena ali znaka katere koli službe); v rezultatih »Do Maracasa v …«.
- **Imena pod uro**: Severno gorovje, Razgledišče (~1600 m), Obalni ovinki (~2400 m), Zaliv Balata (~3400 m), Zaliv Maracas (~4900 m), Plaža Maracas (~5400 m), Zaliv Tyrico (~6150 m).
- **Oblika in višine**: sredinska črta iz OpenStreetMap (pot w315106199, zglajena), cesta v igri 8 m (prava ~6 m). Višine iz Copernicus DEM GLO-30, očiščene (največ 16 %).

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.maracas`):

- **Tropski deževni gozd**: gost gozd na strmih pobočjih (raba tal iz ESA WorldCover), grmovje ob cesti; barve tal iz Sentinel-2 (28. 3. 2024). Snega ni.
- **Morje**: Karibsko morje pod cesto (`morje: 0` v `tools/proga/proge.json`: voda WorldCover ob obali je morje), potok Maracas Bay River (cesta ga prečka ~5150 m), plaži Maracas in Tyrico ob cesti.
- **Hiše**: 82 obrisov iz OpenStreetMap (hiše nad zalivom Maracas in ob plaži, posamezne ob cesti), pločevinaste strehe; brez imen in napisov.
- **Obzorje**: pravi teren ~9 km naokoli (mreža 250 m): grebeni Severnega gorovja in morje.
- **Cesta**: bela prekinjena sredinska črta (v ostrih ovinkih neprekinjena), beli robni črti, jeklene ograje, kjer teren pada; obrabljen, krpan asfalt s prahom ob robu (`world-cesta.js`, vrstica `maracas`).
- **Padec čez rob**: ograja zadrži vsak avto na cesti (padec čez rob je samo na Killarju).
- **Izletna cona**: v OpenStreetMap ni zidov, ograj ali hiš do ~3 m od asfalta na znatnem delu proge (1,3 % dolžine, meja je polovica).
- **Živali**: brez.
- **Dirka**: cilj s tablo MARACAS in napisom TRINIDAD, transparent MARACAS / NORTH COAST ROAD (samo zemljepisna imena), redki gledalci.

## Zanimivosti do 60 m (predlog, potrdi uporabnik)

Iz OpenStreetMap, metri od starta:

1. **Razgledišče** (~1600 m): razgledna točka ~18 m od ceste, pod njo ovinek v desno ~130° (ovinek menija), pogled na Karibsko morje.
2. **Obalni ovinki** (~2000–3300 m): zaporedje ovinkov visoko nad morjem v deževnem gozdu.
3. **Zaliv Balata** (~3400 m): zaliv je ~150 m pod cesto, zato samo viden (ni do 60 m).
4. **Hiše nad zalivom Maracas** (~4300–4600 m): hiše ob cesti.
5. **Potok Maracas Bay River** (~5150 m): cesta ga prečka (~10 m).
6. **Plaža Maracas** (~5300–5900 m): pesek ~9 m od ceste, morje na levi.
7. **Zaliv Maracas** (~6050 m, ~23 m) in **zaliv Tyrico** (~6150 m, ~12 m), **plaža Tyrico** (~6200 m, ~25 m); cilj ob zalivu Tyrico.

Brez imen hotelov, gostišč, lokalov in stojnic ob plaži.

## Negotovo

- **Črte na cesti**: pravila Trinidada in Tobaga (bela sredinska in robni črti) niso preverjena s fotografijami z istega mesta.
- **Drevesa**: generična tropska drevesa, razporejena po rabi tal, ne po resničnih legah.
- **Širina**: prava cesta je ožja od 8 m v igri.

Podatke proge pripravi `tools/proga/proga.py` (`python3 tools/proga/proga.py maracas --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
