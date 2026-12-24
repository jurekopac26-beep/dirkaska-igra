# Šipka, Bolgarija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `sipka` (`js/tracks/sipka.js`)

Severna stran ceste čez Šipčenski prelaz v osrednji Stari planini (Balkan), med Gabrovom na severu in dolino Kazanlaka na jugu, in stara ozka cesta od prelaza po grebenu do vrha Šipka, v pravem merilu. Proga se začne na glavni cesti (I-5) v bukovem gozdu na 1.063 m (42,7703° S, 25,3107° V), se v prvi serpentini in dolgih ovinkih vzpne na ~1.197 m, se rahlo spusti do sedla prelaza (1.191 m), nato zavije na staro cesto in se v treh serpentinah po grebenu vzpne tik pod vrh Šipka (cilj na 1.307 m, 42,7486° S, 25,3227° V; zadnjih ~170 m do vrha je za ciljem): 4,84 km, skupaj ~270 m vzpona in ~25 m spusta. V Bolgariji se vozi **po desni**. Kartica proge je ena, na njej stikalo **Dirka / Kronometer / Promet / Policija** (kot na Kanabi):

- **Dirka**: tekmeci (v meniju *Opponents*, privzeto 21, največ 39: za ciljem je le ~150 m ceste za parkiranje), start v gozdu pod prelazom, vzpon do cilja s kratkim spustom na sedlo; po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, kontrolne točke z vmesnimi časi in višino, duh in medalje (zlata 2:39, srebrna 2:47, bronasta 3:00, v dežju 3:14 / 3:23 / 3:39; pozimi 3:08 / 3:17 / 3:32, v snegu 3:51 / 4:03 / 4:21; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti, na kateri so večinoma avtomobili obiskovalcev, nekaj kombijev, avtobusov in motorjev ter redek tovornjak (oboje smeri), ob cesti kolesarji.
- **Policija**: beg pred policijo (generične patrulje z napisom POLICE, brez imena ali znaka katere koli službe); v rezultatih »Na vrh v …«.
- **Imena pod uro** (10, vsa iz OSM in rabe tal): Serpentina 1 · 1077 m, Bukov gozd · 1125 m, Izvir · 1158 m (*natural=spring*, ~6 m desno), Hiše ob cesti · 1196 m (obrisi OSM 13–48 m od ceste, km 3,08–3,16), Šipčenski prelaz · 1191 m, Stara cesta · 1206 m (km 3,64, kjer se konča kocka in OSM nima več pasov), Greben · 1253 m (travniki grebena po ESA WorldCover), Serpentina 2 · 1266 m (ob bateriji topov), Serpentina 3 · 1293 m in Pod vrhom Šipka · 1301 m (zadnja serpentina, ~85 m pred ciljem); komentator ima svoje stavke ob startu, ob vsakem kraju in na cilju. V angleščini *Beech Forest*, *Spring*, *Houses by the Road*, *Shipka Pass*, *Old Road*, *Ridge*, *Below Shipka Peak* (`js/lang.js`).
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (glavna cesta do prelaza, od tam stara cesta proti vrhu; zglajena, najostrejši ovinki odprti na polmer ~9 m). Cesta je v igri široka 8 m. Višine so iz Copernicus DEM GLO-30, očiščene (drseča mediana, glajenje, naklon omejen na 12 % samo tam, kjer je model bolj strm); profil gre navzgor in navzdol kot model (`"tesno": true` v `tools/proga/proge.json`; 23. 12. 2026, prej samo navzgor in sedlo do 16 m previsoko): od modela odstopa povprečno 1,3 m, največ 6 m. Model je površinski, zato so višine v gozdu lahko nekaj metrov previsoke.

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.sipka` v `js/world-sipka.js`):

- **Stara planina poleti**: temno zelen bukov gozd na severnih pobočjih, travniki na grebenu, sivi peščenjak in skrilavec v usekih (raba tal iz ESA WorldCover, Sentinel-2 in karte višin krošenj). Barve tal iz satelitskega posnetka Sentinel-2 (3. 7. 2025). Snega poleti ni.
- **Drevesa** (`js/world-sipka.js`): v gozdu visoke bukve (*Fagus sylvatica*, gladka siva debla pod ovalnimi krošnjami), približno vsako sedmo drevo je iglavec iz nasadov (v zaplatah); na travnikih grebena nekaj samotnih bukev z nizko široko krošnjo. Lege dreves so iz rabe tal.
- **Stolp na vrhu**: nad ciljem kamnit stolp spomenika na stopničastem podstavku po obrisu iz OpenStreetMap (~16 m), visok ~31 m: ozke line oken v zgornjih vrstah kamna, vrata na severni strani (tja vodijo stopnice iz OSM), venec, ograja razgledne ploščadi in strelovod; samo oblika, brez napisa, kipa in imena.
- **Okoli stolpa in pri drugi serpentini** (točke iz OpenStreetMap): stopnice do vrat, dva topova na vrhu, drog z bolgarsko trobojnico (bela, zelena, rdeča), pod vrhom baterija štirih topov in dva spominska kamna (*historic=cannon*, *historic=memorial*); topovi stojijo nagnjeni po pobočju; vse 19–53 m od ceste.
- **Izvir** (km 2,2, *natural=spring* iz OSM, ~6 m od ceste v bukovem gozdu): kamnit zid s koritom in cevjo proti cesti. Meja ceste je ob njem 1,45 m od asfalta (`def.walls`), da avto ne seže v kamen.
- **Hiše**: obrisi iz OpenStreetMap ob prelazu, generične; brez imen in napisov.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m), spodaj v meglici ravnina proti Gabrovu.
- **Cesta**: bela prekinjena sredinska črta (3 m / 6 m, v ostrih ovinkih neprekinjena) na glavni cesti in na dvopasovnem začetku stare ceste za prelazom; ~88 m kamnite kocke tik za prelazom (km 3,51–3,60, OSM `surface=sett`; samo videz, oprijem ostane cestni) brez črt; naprej od km 3,64 (v OSM stranska cesta brez pasov) samo robne črte. Opozorilni trikotniki in rdeče-bele table s puščicami v ostrih ovinkih, jeklene varnostne ograje, kjer teren pada.
- **Glavna cesta naprej čez sedlo** (24. 12. 2026): kjer proga pri km 3,48 zavije na staro cesto, gre glavna cesta (iz OpenStreetMap, `def.sideRoads`, `tools/stranske-ceste.mjs`) naprej proti jugu, samo za videz in za pregrado (`sideClosed`, `sideLook`); robna črta je ob ustju odprta, odbojnik se konča pred njo (`L.mouthLine`).
- **Bankine v lasnicah in skale** (24. 12. 2026): bankina je osvetljena kot teren ob njej, brez svetlih nazobčanih lis (`L.vergeN`); skale na strminah so manjše in pogreznjene v pobočje (`L.cragK`).
- **Padec čez rob**: ograja (vidna ali nevidna) zadrži vsak avto na cesti (padec čez rob je samo na Killarneyju).
- **Izletna cona** (izmerjeno v igri 9. 12. 2026: `node tools/izletna-cona.js sipka`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 7,7 m od roba): izletna cona je. V OpenStreetMap ni stavbe do 3 m od asfalta (najbližja ~4 m, ob prelazu).
- **Živali**: srne in lisice v gozdu, zajci, konji na pašnikih grebena.
- **Prelet**: pred kronometrom kamera preleti progo (START, Serpentina 1, Izvir, Šipčenski prelaz, Serpentina 2, CILJ).
- **Zvok**: zvoki okolja ob cesti, izbrani po zemljepisni širini in višini starta (`js/sfx-okolje.js`).
- **Dirka**: start z lučmi, kontrolne točke, cilj s tablo SHIPKA, transparent SHIPKA PASS / 4 HAIRPINS · SHIPKA PEAK (samo zemljepisna imena), redki gledalci.
- **Dolžina in lasnice** (preverjeno 8. 12. na sredinski črti iz OSM): od starta do vrha 5,0 km s 6 lasnicami (zavoj nad 150° na ~80 m), kot na potrjeni kartici; dirka se konča ~170 m pod vrhom, zato v igri 4,84 km in 4 lasnice (km 0,66, 4,16, 4,54, 4,75), zadnji dve (km 4,87 in 4,96) sta za ciljem.

## Negotovo

- **Črte na cesti in kocka**: da stara cesta od km 3,64 nima sredinske črte, je sklep iz OSM (stranska cesta brez oznake pasov), ne iz fotografije; ali ima robne črte, ni znano (v igri jih ima). Barva kocke (siv granit) v virih ni zapisana.
- **Drevesa**: delež iglavcev med bukvami je ocenjen; drevesa so generična, razporejena po rabi tal, ne po resničnih legah.
- **Stolp**: višina (~31 m) je iz besedilnih virov, oblika poenostavljena (kvadraten stolp, rahlo ožji proti vrhu).
- **Obcestno znamenje (km 4,2)**: na potrjenem seznamu zanimivosti, a OpenStreetMap ob cesti nima nobenega (*wayside_shrine*, *wayside_cross*), zato ga v svetu ni (ni izmišljeno). Izvir je zdaj iz OSM (točka ob cesti km 2,2; drug izvir je 72 m od ceste, predaleč).
- **Topovi baterije**: smer cevi (proti zahodu) je ocenjena; OSM smeri nima.
- **Česar ob cesti ni v igri, v OpenStreetMap pa je**: parkirišča ob prelazu in pod vrhom (km 3,43, 3,51, 3,59, 4,48, 4,61), kratke dovozne ceste, dva zidova (km 3,54 levo, km 4,61 desno), klopi pri km 4,59 in majhno pokopališče pri km 4,10 levo. O tem odloči uporabnik.

Podatke proge pripravi `tools/proga/proga.py` (`python3 tools/proga/proga.py sipka --zapisi`, samo višine `--visine`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
