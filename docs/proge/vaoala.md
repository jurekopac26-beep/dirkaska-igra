# Vaoala, Samoa (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `vaoala` (`js/tracks/vaoala.js`)

Cesta čez otok Upolu južno od Apie, od vasi Letava skozi Vaoalo in tropski deževni gozd osrednjega slemena do Tiapapate, v pravem merilu. Proga se začne v Letavi (~306 m, 13,8787° J, 171,7659° Z) in gre ves čas navkreber (do 12 %) do Tiapapate (~480 m): 1,92 km, 366 °/km, 48 % ravnin, brez lasnic, najostrejši ovinki v gozdu nad Vaoalo. Za ciljem cesta pelje še ~170 m. **Levi promet** (`def.leftHand`). Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Savusavuju):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 39: cesta je ozka, za ciljem pa le ~150 m prostora za parkiranje), start v Letavi (štartna mreža za črto), skozi vas in gozd do vrha. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 0:56, srebrna 0:59, bronasta 1:03, v dežju 1:10 / 1:13 / 1:18; pozimi 1:06 / 1:09 / 1:14, v snegu 1:25 / 1:29 / 1:35; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji, odprti avtobusi med Apio in južno obalo, nekaj tovornjakov in motorjev; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do Tiapapate. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Tiapapate v …«.
- **Imena pod uro**: Letava, Stojnice s sadjem, Vaoala, Igrišče v Vaoali, Gozd nad Vaoalo, Lamosa in Tiapapata · 480 m na cilju (vsako ime ima svoje komentatorjeve stavke); komentator ima na tej progi svoje stavke tudi ob startu, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 8 m (ozka gorska cesta). Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana samo navzgor, glajenje, največ 12 %).

Kraj (raziskava za dodelavo; viri OpenStreetMap, Copernicus DEM, ESA WorldCover, Sentinel-2 in splošno poznavanje otoka, brez fotografij z istih mest):

- **Podnebje**: vlažno tropsko (Köppen Af), deževna doba od novembra do aprila; višavje nad Apio dobi precej več dežja kot obala, sleme je pogosto v nizkih oblakih.
- **Kamnina in prst**: Upolu je bazaltni ščitasti vulkan; ob cesti rdečkastorjava lateritna prst.
- **Rastje**: drugotni in gorski deževni gozd; ob robovih gozda in na jasah gosto podrastje z drevesnimi praprotmi, divjimi bananovci in odejami ovijalke (*Merremia peltata*, svetlo zelena), ob vaseh vrtovi z bananovci, kruhovcem, taro in kokosovimi palmami, žive meje iz krotona.
- **Vasi**: hiše iz betonskih zidakov s strehami iz valovite pločevine, odprti *fale*, cerkve (brez imen), žive meje ob dvoriščih.
- **Razgled**: z vrha proti severu Apia, laguna in odprto morje za grebenom.

Ob cesti (`js/world-vaoala.js`, samo za Vaoalo, na vrhu skupne okolice prelazov):

- **Rob gozda in grmovje** (raba tal gozd ali grmovje): drevesne praproti, divji bananovci (en list suh), nizke odeje ovijalke čez grmovje, 1–17 m od roba ceste.
- **Deževni gozd za robom** (raba tal gozd ali grmovje, ne ob hišah): drugi, gostejši pas v dveh vrstah 14–36 m od ceste: velike odeje ovijalke (*Merremia peltata*), drevesne praproti, pionirska drevesa sekundarnega gozda s ploščatimi krošnjami (albicija, makaranga: vrsti sta predpostavka po vrsti gozda, ESA WorldCover vrst ne navaja) in divji bananovci; cesta teče v zeleni zarezi.
- **Vasi** (raba tal pozidano ali hiša iz OpenStreetMap do 30 m): bananovci, kruhovci dlje od ceste, grmi krotona.
- **Odprt svet**: posamezne skupine praproti, bananovcev in grmovja.
- **Žive meje**: tri žive meje iz OpenStreetMap v Vaoali (`barrier=hedge`) kot vrste krotona (vrsta je predpostavka; OpenStreetMap je ne navaja).
- **Senčnice** (`landuse=greenhouse_horticulture` iz OpenStreetMap, ~345 m, desno): dve vrsti mrež na jeklenih stebrih, 2,6 m visoko, s stranicami do tal; drevesa skupne okolice so iz njih umaknjena.
- **Stojnice s sadjem** (`shop=greengrocer` iz OpenStreetMap, ~380 m): mize s pisano streho ob cesti, banane in kokosi (blago je predpostavka).
- **Igrišče v Vaoali** (`leisure=pitch`, košarka, ~900 m, desno): betonska ploščad s črtami in dvema košema.
- **Popravek po pregledu v igri, 23. 12. 2026 (biketraveler, K65)**: streha senčnic sledi terenu (2,6 m nad tlemi pri vsakem stebru; prej je bila ravna na višini najnižjega vogala in je na pobočju izginila v tla). Stojnici s sadjem sta spet izrisani (preizkus roba je jemal povprečje obeh strani ceste, leva je tam 14 m široka; zdaj velja 0,9 m za pregrado na svoji strani). »Stavba« čez igrišče (`def.bld`, 92 × 66 m) je v OpenStreetMap obris zemljišča (pot 1416197507, `amenity=place_of_worship` z `building=yes`); stavbe na njem (poti 1458861262–1458861266) in igrišče (pot 1458861267) so vrisani posebej, obris se v igri **ne izriše**: njegov vogal sega na cesto (4,9 m od osi), zato ga izbor stavb v `js/world-prelaz.js` zavrne, tako kot pred K65. Oznaka `'obris'` v vnosu to zapiše izrecno: `js/world-prelaz.js` jo od 23. 12. 2026 (K69) upošteva (vnos ostane v seznamu, oblika se ne nariše), neuporabljena veja v `js/world-kratke.js` je odstranjena. Svet se s tem ni spremenil (posnetki pred/po 0 %), golden ni potreben.
- **Ostanki pregleda, 23. 12. 2026 (biketraveler, K75)**: druga stojnica s sadjem stoji tam, kjer jo ima OpenStreetMap (`shop=greengrocer`, 3,1 m za črto pregrade), ne več 1,4 m za njo ob stebru portala CP1; pravilo velja za trgovino do 4 m od pregrade, prva (10 m) ostane 1,4 m za pregrado. Tudi vnos `def.bld` pri (−216, 501), 281 × 265 m, je obris zemljišča (pot 1416197466, v OSM `building=yes` z okoli 20 posebej vrisanimi stavbami znotraj): oznaka `'obris'`, v seznamu ostane, hiša 34 × 20 m v njegovem središču se ne nariše več.
- **Vrste dreves** (`natural=tree_row`, tri v Vaoali): kruhovci na ~7 m (vrsta je predpostavka; OpenStreetMap je ne navaja).
- **Živali in stvari ob cesti** (`def.zivali`): črni in rožnati prašiči, kokoši, odprti *fale* in vodni zbiralniki ob hišah; oblaki so temnejši (`cloudTh` 0,22: sleme pogosto v nizkih oblakih).
- **Zvoki okolja** (`js/sfx-okolje.js`): podnebje Upolu (13,9° J; murni ponoči, škržati podnevi), vasi Letava, Vaoala in hiše pod Lamoso (stavbe iz OpenStreetMap do 60 m od ceste), zvonova dveh cerkva ob cesti v Vaoali, ptice v gozdu.
- **Morje in obala pod cesto** (obzorje): temno modra odprte vode namesto privzete sivomodre; obala pri Apii po OpenStreetMap (`tools/vaoala/obala.py`, točke mreže obzorja 250 m): greben (`natural=reef`, vzhodno od pristanišča, Palolo Deep) svetlo turkizen, valovi na robu grebena belosivi, plitvine do 300 m od obale (`natural=coastline`) svetlejše, mangrove (`wetland=mangrove`: zaliv Vaiusu, Vaiala) temno zelene. Mreža je groba (250 m), zato so obrisi le približni.
- **Približki**: lege rastlin niso resnične (raba tal, naklon, naključje); start ±22 m in cilj ±30 m sta prosta (portala, redarji, gledalci).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.vaoala`, tropski kot Savusavu, a bolj oblačno in vlažno višavje):

- **Deževni gozd**: gost tropski gozd na slemenu, palme in grmovje ob vaseh, trava ob cesti (raba tal iz ESA WorldCover, satelitskega posnetka Sentinel-2 z dne 23. 4. 2024 in karte višine krošenj Meta in WRI). Barve tal so iz istega posnetka Sentinel-2. Brez snega, brez ovc in brez predora.
- **Stavbe**: hiše s strehami iz valovite pločevine (gola, rdeča, modra, zelena), obrisi iz OpenStreetMap (529 stavb v pasu ob cesti, brez imen in napisov), gostejše v Letavi in Vaoali.
- **Potoki**: 12 potokov iz OpenStreetMap teče s slemena pod cesto.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): sleme Upolu, obala pri Apii in morje.
- **Cesta**: bela prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena; podatka o oznakah ni, zato privzeta), na robovih rdečkastorjav prah z zemlje, krpe; jeklene varnostne ograje, kjer teren pada; nobenih imen podjetij ali znakov služb.
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js vaoala`, orodje iz #1193; merilo v `docs/proge-po-drzavah.md`, »Izletna cona«): pregrada do 3 m od roba asfalta na 72 % dolžine (levo 33 %, desno 43 %, obe 5 %; povprečno 6,1 m od roba), več kot polovica: **izjema, odločitev uporabnika 9. 12. 2026 (stran Odločitve, vaoala-1237 = B): Vaoala obdrži 72 % izletne cone** in proga ostane. Prejšnji zapis 17,5 % ni bil izmerjen z mejo proge v igri; na `main` je vrednost enaka (72 %), dodelava meje proge ne spreminja. Rob proge avto ustavi, zato ne pade čez rob (pravilo »Padec čez rob samo na Killarju«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo TIAPAPATA (pod njo UPOLU), transparent VAOALA · UPOLU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover, karta krošenj) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Približki**: drevesa, palme, grmovje, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Hiše so generične, cerkve niso posebej narisane.
- **Pravno**: samo zemljepisna imena (Vaoala, Letava, Tiapapata, Upolu, Apia, Samoa); brez imen cerkva, trgovin, prenočišč in oseb.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py vaoala --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.
