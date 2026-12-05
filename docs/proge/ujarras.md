# Ujarrás, Kostarika (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `ujarras` (`js/tracks/ujarras.js`, svet `js/world-ujarras.js` na podatkovnem graditelju `js/world-gore.js`)

Cesta nad dolino Orosi v osrednji Kostariki, v pravem merilu: **po vsej poti ceste 224 v OpenStreetMap: od spodnjega konca skozi tropski gozd v tekočih ovinkih navkreber, v prvi tretjini (~860 m od starta) tik mimo razgledišča nad dolino, čez desno lasnico pod vrhom do cilja na zgornjem koncu**: 2,49 km in ~170 m vzpona (~1145–1314 m). Do 2. 12. 2026 je bila dirka le 0,71 km te poti (okoli razgledišča); zdaj je vsa pot, kot v resnici (podatki znova iz OSM in Copernicus DEM). Proga 20 sklopa kratkih prog (`docs/gorske-proge.md`), odločitev uporabnika 15. 11. 2026 (kratka proga z znamenitostjo, ki jo prevoziš med dirko). Kartica proge je ena, s stikalom **Dirka / Kronometer / Promet / Policija**, kot na Vršiču:

- **Dirka**: tekmeci, start spodaj, en vzpon do cilja, mimo razgledišča v prvi tretjini.
- **Kronometer**: sam proti uri, štiri kontrolne točke, medalje zlata 1:05, srebrna 1:08, bronasta 1:13 (v dežju 1:18 / 1:22 / 1:28).
- **Promet** in **Policija**: kot na Vršiču, po desni; pobegneš čez cilj (»Do cilja«).

Okolica:

- **Razgledišče** (`js/world-ujarras.js`, na legi razgledišča iz OpenStreetMap, ~35 % dolžine dirke): terasa iz opečnatih ploščic na podpornem zidu ob zunanji strani ovinka, bela balustrada s stebrički proti dolini, nadstrešek s štirikapno streho iz korcev in dvema mizama s klopmi, klopi z razgledom, daljnogled na kovance, majhen pastelni kiosk s pločevinasto streho, korita z bugenvilijami, dve cvetoči drevesi, palma in skale. Vse generično, brez napisov, imen in podob; drevesa gozda razgledišču puščajo prostor (`clear` graditelja gorskih cest).
- **Obcestje** (`js/world-ujarras-obcestje.js`, po OpenStreetMap, 22. 11. 2026): obe stranski cesti se nadaljujeta do pravih koncev, kjer sta prej zbledeli v tla – cesta nad progo po pobočju (~500 m) in cesta v dolino (~205 m); križišče 584 m od starta (od 2. 12. 2026 stranski cesti igre) se nadaljuje z ulicama proti jugu (224 m) in severu (165 m); južno od ceste ulica (455 m) in na njej makadam (80 m). Širina po razredu kot pri stranskih cestah (residential brez oznake širine: 6 m), asfalt; makadam (surface=unpaved) 6 m. Kjer poti prečkajo bankino, mehki rob leži na njej. Vožnja, fizika in hribi se ne spremenijo (brez novih `def.sideRoads`). Slike: `docs/slike/ujarras/`.
- **Pogled v dolino** (`js/world-ujarras.js`, `far`/`farDem` v `js/tracks/ujarras.js`, 28. 11. 2026): za koridorjem ceste (dlje od ~470 m) se do ~7,5 km vidi dolina Orosi – teren iz Copernicus GLO-30 (mreža 150 m), barve po rabi tal ESA WorldCover, **akumulacijsko jezero** v dolini (gladina 987,8 m, obseg po OpenStreetMap), **kavni nasadi** ob jezeru (sadovnjaki iz OpenStreetMap, eden označen s kavo) in **ruševine cerkve Ujarrás** (obris iz OpenStreetMap, ~1,1 km od razgledišča in ~520 m od ceste; zidovi ~7 m z odprtinami so približek, OSM višine nima; celice terena okoli njih so vrnjene v daljni pogled in brez meglice roba, 5. 12. 2026). Vidi se z razgledišča in med vožnjo kot grebeni v ozadju.
- **Imena** (`names`, `fly`): napovedovalec ob razgledišču v prvi tretjini (860 m od starta; Mirador de Ujarrás, zemljepisno ime iz OpenStreetMap) omeni dolino, jezero in ruševine; preletna kamera se ustavi tam.
- **Gozd**: tropski listavci (10–18 m) po rabi tal ESA WorldCover, papige; ob cesti trava.
- **Cesta**: ozka (6,6 m), rumene črte (`road.line: 'yellow'`), kot na kostariških cestah. **Padca čez rob ni**: kjer teren pada in na zunanji strani ostrejših ovinkov stoji odbojna ograja (`rails` graditelja gorskih cest).
- **Ljudje**: gledalcev je čim manj (redke mirne skupine), redarji in snemalci ob startu in cilju.
- **Podatki**: sredinska črta, stranske ceste, razgledišče in parkirišča iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`). Viri so v `README.md`, »Zasluge«.
- **Približki**: drevesa, skale, živali in gledalci so razporejeni po rabi tal in naklonu, ne po resničnih legah; razgledišče je poenostavljeno in generično, ruševine in kavni nasadi samo v daljnem pogledu (ob cesti po WorldCover ni nasadov), table generične (START, FINISH, HILL CLIMB), brez imen podjetij in prireditev.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js ujarras`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,8 m od roba): izletna cona je.
