# Vaoala, Samoa (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `vaoala` (`js/tracks/vaoala.js`)

Cesta čez otok Upolu južno od Apie, od vasi Letava skozi Vaoalo in tropski deževni gozd osrednjega slemena čez Tiapapato do odcepa za Malololelei, v pravem merilu. Proga se začne v Letavi (~306 m, 13,8787° J, 171,7659° Z) in gre ves čas navkreber (do 12 %) skozi Tiapapato (~480 m) in spet skozi gozd do odcepa za Malololelei (~592 m): 3,26 km, 368 °/km, 49 % ravnin, brez lasnic, najostrejši ovinki v gozdu nad Vaoalo. Za ciljem cesta pelje še ~190 m. **Levi promet** (`def.leftHand`). Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Savusavuju):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 39: cesta je ozka, za ciljem pa le ~190 m ceste za parkiranje), start v Letavi (štartna mreža za črto), skozi vas in gozd do vrha. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 1:34, srebrna 1:39, bronasta 1:47, v dežju 1:55 / 2:01 / 2:10; pozimi 1:52 / 1:57 / 2:06, v snegu 2:19 / 2:26 / 2:37; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji, odprti avtobusi med Apio in južno obalo, nekaj tovornjakov in motorjev; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do odcepa za Malololelei. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do odcepa za Malololelei v …«.
- **Imena pod uro**: Letava, Stojnice s sadjem, Vaoala, Igrišče v Vaoali, Gozd nad Vaoalo, Lamosa, Tiapapata (~480 m), Gozd nad Tiapapato in Odcep za Malololelei · 592 m na cilju (vsako ime ima svoje komentatorjeve stavke); komentator ima na tej progi svoje stavke tudi ob startu, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 8 m (ozka gorska cesta). Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana samo navzgor, glajenje, največ 12 %).

Kraj (raziskava za dodelavo; viri OpenStreetMap, Copernicus DEM, ESA WorldCover, Sentinel-2 in splošno poznavanje otoka, brez fotografij z istih mest):

- **Podnebje**: vlažno tropsko (Köppen Af), deževna doba od novembra do aprila; višavje nad Apio dobi precej več dežja kot obala, sleme je pogosto v nizkih oblakih.
- **Kamnina in prst**: Upolu je bazaltni ščitasti vulkan; ob cesti rdečkastorjava lateritna prst.
- **Rastje**: drugotni in gorski deževni gozd; ob robovih gozda in na jasah gosto podrastje z drevesnimi praprotmi, divjimi bananovci in odejami ovijalke (*Merremia peltata*, zelena), ob vaseh vrtovi z bananovci, kruhovcem, taro in kokosovimi palmami, žive meje iz krotona.
- **Vasi**: hiše iz betonskih zidakov s strehami iz valovite pločevine, odprti *fale*, cerkve (brez imen), žive meje ob dvoriščih.
- **Razgled**: z vrha proti severu Apia, laguna in odprto morje za grebenom.

Ob cesti (`js/world-vaoala.js`, samo za Vaoalo, na vrhu skupne okolice prelazov):

- **Rob gozda in grmovje** (raba tal gozd ali grmovje): drevesne praproti, divji bananovci (en list suh), nizke odeje ovijalke čez grmovje, 1–17 m od črte ograje; tik ob njej, kjer je do 10 m zadaj gozd ali grmovje, še gosta vrsta grmov, praproti in širokolistnega rastja. Grmi so iz dveh do štirih kep različnih velikosti v zadržanih zelenih in rjavkastih odtenkih (prej ena živo pisana krogla). Neenakomerni nizki šopi (do ~0,45 m) ob zunanjem robu bankine so samo videz.
- **Deževni gozd za robom** (raba tal gozd ali grmovje, ne ob hišah): drugi, gostejši pas v dveh vrstah 14–36 m od ceste: velike odeje ovijalke (*Merremia peltata*), drevesne praproti, pionirska drevesa sekundarnega gozda s ploščatimi krošnjami (albicija, makaranga: vrsti sta predpostavka po vrsti gozda, ESA WorldCover vrst ne navaja) in divji bananovci; cesta teče v zeleni zarezi.
- **Vasi** (raba tal pozidano ali hiša iz OpenStreetMap do 30 m): bananovci, kruhovci dlje od ceste, grmi krotona, taro.
- **Odprt svet**: posamezne skupine praproti, bananovcev in grmovja, zaplate visoke trave, redek kruhovec. Lege niso resnične (razporeditev po rabi tal).
- **Žive meje**: sedem živih mej iz OpenStreetMap v Vaoali (`barrier=hedge`) kot vrste krotona (vrsta je predpostavka; OpenStreetMap je ne navaja).
- **Senčnice** (`landuse=greenhouse_horticulture` iz OpenStreetMap, ~345 m, desno): dve vrsti mrež na jeklenih stebrih, 2,6 m nad tlemi (mreža sledi pobočju), s stranicami do tal; drevesa skupne okolice so iz njih umaknjena.
- **Stojnice s sadjem** (`shop=greengrocer` iz OpenStreetMap, ~380 m): mize s pisano streho ob cesti, banane in kokosi (blago je predpostavka).
- **Igrišče v Vaoali** (`leisure=pitch`, košarka, ~900 m, desno): betonska ploščad s črtami in dvema košema.
- **Vrste dreves** (`natural=tree_row`, tri v Vaoali): kruhovci na ~7 m (vrsta je predpostavka; OpenStreetMap je ne navaja).
- **Stranske ceste** (`def.stranske` iz `tools/cesta/crte.js`, `osm.py`, `izvoz.py`; riše skupni svet): 24 ustij na pravih mestih in pod pravim kotom iz OpenStreetMap (levo 75, 477, 686, 2164, 2238, 2446 in 2572 m, desno 568, 686, 737, 820, 907, 1143, 1267, 1531, 1806, 1940, 2050, 2217, 2549, 2577, 2757, 2892 in 3137 m), z oranžnimi stebrički čez zaprto ustje. Izpuščeni: ustji na startni črti (portal) in 815 m levo (vodi na parkirišče, ki že stoji). Fizika in meja proge sta nespremenjeni.
- **Pešpoti in parkirišče** (`js/world-vaoala-poti.js`; `highway=path`, `amenity=parking`): 16 poti iz steptane zemlje (10 med 201 m in ulico pri 737 m, 6 na podaljšku med 1932 in 2620 m) in parkirišče na koncu ulice pri 570 m. Širina 1,2 m, zemlja in svetel makadam so predpostavke (OpenStreetMap jih ne navaja).
- **Lega po OpenStreetMap**: os proge se s cesto v OpenStreetMap ujema na 0,2–0,3 m (mediana), največ 0,7 m; igrišče, senčnici, žive meje in vrste dreves so 21. 12. 2026 poravnani na isti okvir (prej zamik 1–2,8 m).
- **Živali in stvari ob cesti** (`def.zivali`): črni in rožnati prašiči, kokoši, odprti *fale* in vodni zbiralniki ob hišah; oblaki so temnejši (`cloudTh` 0,22: sleme pogosto v nizkih oblakih).
- **Zvoki okolja** (`js/sfx-okolje.js`): podnebje Upolu (13,9° J; murni ponoči, škržati podnevi), vasi Letava, Vaoala in hiše pod Lamoso (stavbe iz OpenStreetMap do 60 m od ceste), zvonova dveh cerkva ob cesti v Vaoali, ptice v gozdu.
- **Morje in obala pod cesto** (obzorje): temno modra odprte vode namesto privzete sivomodre; obala pri Apii po OpenStreetMap (`tools/vaoala/obala.py`, točke mreže obzorja 250 m): greben (`natural=reef`, vzhodno od pristanišča, Palolo Deep) svetlo turkizen, valovi na robu grebena belosivi, plitvine do 300 m od obale (`natural=coastline`) svetlejše, mangrove (`wetland=mangrove`: zaliv Vaiusu, Vaiala) temno zelene. Mreža je groba (250 m), zato so obrisi le približni.
- **Hiše ob cesti** (odločitev »hise-ob-cesti«, možnost 1): 17 hiš, ki jih je širša cesta igre izločila (−44, −28, 272, 300, 368, 388, 412, 588, 616, 764, 784, 852, 1080, 1232, 1640, 1660 in 2272 m), je narisanih in odmaknjenih od ceste za 0,5–7 m; hiša pri 852 m je še za 15 % manjša, ker je med cesto in sosednjo stavbo premalo prostora. Pred prodajalnama pri 272 in 300 m je prostor za stojnici, ki se prej nista narisali.
- **Približki**: lege rastlin niso resnične (raba tal, naklon, naključje); start ±22 m in cilj ±30 m sta prosta (portala, redarji, gledalci).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.vaoala`, tropski kot Savusavu, a bolj oblačno in vlažno višavje):

- **Deževni gozd**: gost tropski gozd na slemenu, palme in grmovje ob vaseh, trava ob cesti (raba tal iz ESA WorldCover, satelitskega posnetka Sentinel-2 z dne 23. 4. 2024 in karte višine krošenj Meta in WRI). Barve tal so iz istega posnetka Sentinel-2. Brez snega, brez ovc in brez predora.
- **Stavbe**: hiše s strehami iz valovite pločevine (gola, rdeča, modra, zelena), obrisi iz OpenStreetMap (627 obrisov v pasu ob cesti, narisanih 438 do 430 m od ceste, brez imen in napisov; pet obrisov, ki so v resnici parcele do 4,8 ha, je izločenih), gostejše v Letavi, Vaoali in Tiapapati.
- **Potoki**: 23 potokov iz OpenStreetMap teče s slemena pod cesto.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): sleme Upolu, obala pri Apii in morje.
- **Cesta**: bela prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena; podatka o oznakah ni, zato privzeta), na robovih rdečkastorjav prah z zemlje, krpe; jeklene varnostne ograje, kjer teren pada; nobenih imen podjetij ali znakov služb.
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js vaoala`, orodje iz #1193; merilo v `docs/proge-po-drzavah.md`, »Izletna cona«): pregrada do 3 m od roba asfalta na 72 % dolžine (levo 33 %, desno 43 %, obe 5 %; povprečno 6,1 m od roba), več kot polovica: **izjema, odločitev uporabnika 9. 12. 2026 (stran Odločitve, vaoala-1237 = B): Vaoala obdrži 72 % izletne cone** in proga ostane. Prejšnji zapis 17,5 % ni bil izmerjen z mejo proge v igri; na `main` je vrednost enaka (72 %), dodelava meje proge ne spreminja. Rob proge avto ustavi, zato ne pade čez rob (pravilo »Padec čez rob samo na Killarju«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo MALOLOLELEI (pod njo UPOLU; cilj je ob odcepu za Malololelei, ~1,35 km za Tiapapato), transparent VAOALA · UPOLU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover, karta krošenj) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Približki**: drevesa, palme, grmovje, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Hiše so generične, cerkve niso posebej narisane.
- **Pravno**: samo zemljepisna imena (Vaoala, Letava, Tiapapata, Malololelei, Upolu, Apia, Samoa); brez imen cerkva, trgovin, prenočišč in oseb.

**Podaljšava 9. 12. 2026** (odločitev: proge pod 1:30 vožnje se podaljšajo na ~1:30): prej 1,92 km do Tiapapate (zlata 0:56), zdaj 3,26 km po isti cesti čez otok naprej do odcepa za Malololelei (zlata 1:34). Start je isti; cesta za starim ciljem iz OpenStreetMap (Overture Maps in OSM API, ODbL), višine Copernicus DEM GLO-30. Izletna cona po podaljšavi (`node tools/izletna-cona.js vaoala`): 64 % (levo 3 %, desno 28 %, obe 39 %; povprečno 6,2 m od roba); izjema z dne 9. 12. velja tudi za podaljšano progo (odločitev uporabnika 22. 12. 2026). Rastje iz `js/world-vaoala.js` in pešpoti segajo tudi po podaljšku; žive meje, stojnici in igrišče so samo v Vaoali, ker jih OpenStreetMap na podaljšku ob cesti nima.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py vaoala --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

**Realizem, drugi krog (december 2026)**: popravljeno po popisu na 200 m: stranske ceste, hiše ob cesti, obrisi parcel, žive meje, pešpoti, barve in oblika grmov, gostejši rob gozda. Pas ob cesti do črte ograje (7–14,5 m od osi) je vozen in zato namenoma brez ovir, v resnici so žive meje, zidovi in hiše bliže cesti: tega videz sam ne more popraviti. Odprta vprašanja brez dokaza v odprtih virih: resnična širina in stanje asfalta, talne oznake, varnostne ograje, svetilke, zidovi in ograje vrtov, višine hiš, vrste dreves in živih mej.

**Realizem, druga faza (23. 12. 2026)**: vsa proga pregledana na 100 m s kamero za avtom, os primerjana z OpenStreetMap (mediana odmika 0,2 m, največ 0,6 m), višine s Copernicus DEM GLO-30 (RMS 0,6 m, največ 1,9 m); osi in višin ni bilo treba popravljati. Popravljeno:

- **Manjkajoče stranske ceste** 686 m levo, 2050 m desno in 2238 m levo (dovoz okrog cerkve), cesta 1940 m desno pa ni več odrezana tik za ograjo. Orodje jih je izpustilo ali skrajšalo zaradi »hiše«, ki je v OpenStreetMap v resnici obris cele parcele (0,6–4,8 ha) z oznako `building`; te tri parcele zdaj preskoči (`parcele` v `tools/cesta/izvoz.py`, samo za to progo).
- **Grmi in ovijalke** ne segajo več čez črto ograje: prej 42 krogel, največ 2,3 m (pri 1194 m skoraj do asfalta), zdaj nobena. Nizki šopi trave pred ograjo ostanejo namenoma.
- **Pešpoti** ne tečeta več skozi hišico desno pri ~590 m in pod vogalom hiše desno pri ~760 m (hiši v igri stojita malo drugače kot na zemljevidu, ker je cesta širša).

Novih vprašanj ni; odprta ostajajo zgoraj našteta.

Ocene po drugem krogu (lastna ocena s slik s kamero za avtom na 100–200 m, podnevi in na suhem; ponoči, v dežju in snegu ni pregledano): 0–1000 m 4, 1000–1800 m 4, 1800–2600 m 3, 2600–3260 m 4. Odsek 1800–2600 m ostaja pri 3: raba tal je tam odprta trava, OpenStreetMap ob cesti nima ograj, zidov ali drevoredov, širok vozni pas do črte ograje pa ostane prazen. Meritev za telefon: do 150 klicev risanja in 569 tisoč oglišč (pred drugim krogom 147 in 460 tisoč; meja 300 in 900 tisoč). Po drugi fazi so ocene enake.
