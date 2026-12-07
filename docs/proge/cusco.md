# Cusco, Peru (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `cusco` (`js/tracks/cusco.js`, svet `js/world-cusco.js` na podatkovnem graditelju `js/world-gore.js`)

Kratka cesta iz Cusca v hrib nad mestom, mimo inkovskih zidov Sacsayhuamána, v pravem merilu. Proga 21 sklopa kratkih prog z znamenitostjo (`docs/gorske-proge.md`, `docs/proge-po-drzavah.md`, »Kratke proge z znamenitostjo«). Start nad mestom (3.531 m, 13,5107° J, 71,9823° Z), cilj na pobočju nad zidovi (3.592 m, 13,5058° J, 71,9840° Z); dirka je dolga 931 m, rahlo navzgor (najstrmeje 9,5 %), z dvema serpentinama (desna ~160°, leva ~110°).

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici). Za ciljem je 158 m ceste, da vsi avtomobili zapeljejo vsak na svoje mesto ob cesti. Medalje kronometra: zlata 27 s, srebrna 29 s, bronasta 31 s (v dežju 33 / 35 / 38 s).
- **Znamenitost**: trije cikcakasti terasni zidovi Sacsayhuamána iz velikih nepravilnih kamnov, zloženih brez malte (potek iz OpenStreetMap, višina 4–6 m, zidovi rahlo nagnjeni nazaj). Najbližji je 30 m od ceste pri 30 % dirke (test proge to preverja), druga dva 50–70 m. Ob zidovih ni dreves, da se vidijo iz kamere za avtom (ležeče na treh mestih ob robu slike, pokonci slabše). Pod uro se izpiše »Sacsayhuamán«, nato serpentini z višino.
- **Cesta**: cesta nad Cuscom mimo Sacsayhuamána; v igri široka 7,6 m, rumena sredinska črta, brez robnikov.
- **Obcestje** (`js/world-cusco-obcestje.js`, po OpenStreetMap): žive meje, stranska cesta iz krpanega asfalta, betonske poti, steze iz uhojene in gole zemlje, servisna pot in nizke razvaline obzidja s presledki. Poti se ustavijo na robu asfalta na nizkem nasipu čez jarek, drugi konci zbledijo v tla. Žive meje so samo onkraj voznega obcestja (do ~15 m od sredine ceste; brez trkov bi avto peljal skoznje), zato večinoma od cilja naprej. Privzeto (ni v OSM): meje strižene 1,3 × 1 m (možnost b: proste 2,2 × 1,5 m), razvaline do 1,2 m. Vožnja, fizika in hribi se ne spremenijo.
- **Daljni pogled in dolina** (dodelava 7. 12. 2026): kotlina Cusca okoli ~16 km iz Copernicus GLO-30 (mreža 200 m, `def.farDem`, 3.240–4.420 m): dno kotline v barvi opečnatih streh mesta, pobočja z evkaliptusi in travo, višje rjava puna, na strmih stenah skala; dolina pod cesto iz `js/world-dolina-bt.js` se nanj spoji.
- **Zanimivosti** (OpenStreetMap, do 60 m od ceste, z vrsticami komentatorja): evkaliptov gozd (19 m), zidovi Sacsayhuamána (30–51 m), vsek v pobočju, meja arheološkega parka, parkirišče ob cesti in obe serpentini. Razvaline trdnjave na vrhu (Muyuqmarka) so 113–135 m od ceste, zato niso med zanimivostmi; razgledišča so 69–127 m od ceste.
- **Podatki**: sredinska črta, stavbe in parkirišče iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`, nastavitve v `tools/predogled/proge.json`).
- **Približki**: drevesa (evkaliptusi), trava, skale in ljudje so razporejeni po rabi tal in naklonu, ne po resničnih legah; stavbe so poenostavljene, table generične, brez imen podjetij. Kamni zidov so izmišljeni (oblika in velikost po splošnem poznavanju kraja), ne posnetek resničnih.
- **Pravno**: samo zemljepisna imena (Cusco, Sacsayhuamán). Kipa na hribu nad mestom v igri ni; cesta in ovinki nimajo imen po osebah.

Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js cusco`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,3 m od roba): izletna cona je.
