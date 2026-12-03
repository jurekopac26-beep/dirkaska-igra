# Maracas, Trinidad in Tobago (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `maracas` (`js/tracks/maracas.js`)

Severna obalna cesta (North Coast Road) čez Severno gorovje na severu Trinidada, v pravem merilu. Proga se začne na sedlu nad dolino Maraval (~356 m, 10,754° S, 61,475° Z), pelje mimo razgledišča visoko nad Karibskim morjem, se po obalnih ovinkih skozi tropski deževni gozd spusti nad zaliv Balata in konča ~57 m nad zalivom Maracas. Dolžina dirke ~4,6 km, ~300 m spusta, zavitost 517 °/km, najbolj strmo ~16 %. Vozi se po levi (`leftHand`).

- **Dirka**: tekmeci startajo na sedlu, en spust do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, kontrolne točke, duh in medalje (zlata 2:20, srebrna 2:27, bronasta 2:38, v dežju 2:46 / 2:55 / 3:08; pozimi 2:42 / 2:50 / 3:03, v snegu 3:15 / 3:25 / 3:41; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, poltovornjaki, nekaj tovornjakov in motorjev v obe smeri, kolesarji ob cesti).
- **Policija**: beg pred policijo (generične patrulje z napisom POLICE, brez imena ali znaka katere koli službe); v rezultatih »Do Maracasa v …«.
- **Imena pod uro**: Severno gorovje, Razgledišče (~1600 m), Obalni ovinki (~2400 m), Zaliv Balata (~3400 m), Zaliv Maracas (~4550 m).
- **Oblika in višine**: sredinska črta iz OpenStreetMap (pot w315106199, zglajena), cesta v igri 8 m (prava ~6 m). Višine iz Copernicus DEM GLO-30, očiščene (največ 16 %).

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.maracas`):

- **Tropski deževni gozd**: gost gozd na strmih pobočjih (raba tal iz ESA WorldCover; 71 % celic gozd), grmovje ob cesti; barve tal iz Sentinel-2 (28. 3. 2024). Snega ni.
- **Morje**: Karibsko morje pod cesto (`morje: 0` v `tools/proga/proge.json`: voda WorldCover ob obali je morje), potok v zalivu Maracas.
- **Hiše**: 67 obrisov iz OpenStreetMap (hiše nad zalivom Maracas, posamezne ob cesti), pločevinaste strehe; brez imen in napisov.
- **Obzorje**: pravi teren ~9 km naokoli (mreža 250 m): grebeni Severnega gorovja in morje.
- **Cesta**: bela prekinjena sredinska črta (v ostrih ovinkih neprekinjena), beli robni črti, jeklene ograje, kjer teren pada; obrabljen, krpan asfalt s prahom ob robu (`world-cesta.js`, vrstica `maracas`).
- **Padec čez rob**: ograja zadrži vsak avto na cesti (padec čez rob je samo na Killarju).
- **Izletna cona**: v OpenStreetMap ni zidov, ograj ali hiš do ~3 m od asfalta na znatnem delu proge (0 %).
- **Živali**: brez.
- **Dirka**: cilj s tablo MARACAS in napisom TRINIDAD, transparent MARACAS / NORTH COAST ROAD (samo zemljepisna imena), redki gledalci.

## Zanimivosti do 60 m (predlog, potrdi uporabnik)

Iz OpenStreetMap, metri od starta:

1. **Razgledišče** (~1600 m): razgledna točka ~18 m od ceste, pod njo ovinek v desno ~130° (ovinek menija), pogled na Karibsko morje.
2. **Obalni ovinki** (~2000–3300 m): zaporedje ovinkov visoko nad morjem v deževnem gozdu.
3. **Zaliv Balata** (~3400 m): zaliv je ~150 m pod cesto, zato samo viden (ni do 60 m).
4. **Hiše nad zalivom Maracas** (~4300–4600 m): hiše ob cesti pred ciljem.
5. **Zaliv Maracas in potok** (za ciljem, ~260 m od ciljne črte): viden s ceste, ni do 60 m.

Brez imen hotelov, gostišč, lokalov in stojnic ob plaži.

## Negotovo

- **Črte na cesti**: pravila Trinidada in Tobaga (bela sredinska in robni črti) niso preverjena s fotografijami z istega mesta.
- **Drevesa**: generična tropska drevesa, razporejena po rabi tal, ne po resničnih legah.
- **Širina**: prava cesta je ožja od 8 m v igri.

Podatke proge pripravi `tools/proga/proga.py` (`python3 tools/proga/proga.py maracas --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
