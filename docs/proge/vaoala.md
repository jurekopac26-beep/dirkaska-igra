# Vaoala, Samoa (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `vaoala` (`js/tracks/vaoala.js`)

Cesta čez otok Upolu južno od Apie, od vasi Letava skozi Vaoalo in tropski deževni gozd osrednjega slemena do Tiapapate, v pravem merilu. Proga se začne v Letavi (~306 m, 13,8787° J, 171,7659° Z) in gre ves čas navkreber (do 12 %) do Tiapapate (~480 m): 1,92 km, 366 °/km, 48 % ravnin, brez lasnic, najostrejši ovinki v gozdu nad Vaoalo. Za ciljem cesta pelje še ~170 m. **Levi promet** (`def.leftHand`). Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (`def.modes`, kot na Savusavuju):

- **Dirka**: tekmeci (v meniju *Opponents*, največ 39: cesta je ozka, za ciljem pa le ~150 m prostora za parkiranje), start v Letavi (štartna mreža za črto), skozi vas in gozd do vrha. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 0:56, srebrna 0:59, bronasta 1:03, v dežju 1:10 / 1:13 / 1:18; pozimi 1:06 / 1:09 / 1:14, v snegu 1:25 / 1:29 / 1:35; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti v obe smeri: predvsem avtomobili in poltovornjaki, kombiji, odprti avtobusi med Apio in južno obalo, nekaj tovornjakov in motorjev; ob cesti redki kolesarji.
- **Policija**: beg pred policijo do Tiapapate. Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Tiapapate v …«.
- **Imena pod uro**: Letava, Stojnice s sadjem, Vaoala, Igrišče v Vaoali, Gozd nad Vaoalo, Lamosa in Tiapapata · 480 m na cilju (vsako ime ima svoje komentatorjeve stavke); komentator ima na tej progi svoje stavke tudi ob startu, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena). Širina in pasovi: glej »Cesta po OpenStreetMap« spodaj. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana samo navzgor, glajenje, največ 12 %).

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
- **Žive meje**: iz OpenStreetMap v Vaoali (`barrier=hedge`) jih riše skupni `js/world-zivice.js`; vrste krotona, ki so jih risale še enkrat, so odstranjene.
- **Senčnice** (`landuse=greenhouse_horticulture` iz OpenStreetMap, ~345 m, desno): dve vrsti mrež na jeklenih stebrih, 2,6 m visoko, s stranicami do tal; drevesa skupne okolice so iz njih umaknjena.
- **Stojnice s sadjem** (`shop=greengrocer` iz OpenStreetMap, ~380 m): mize s pisano streho ob cesti, banane in kokosi (blago je predpostavka).
- **Igrišče v Vaoali** (`leisure=pitch`, košarka, ~900 m, desno): betonska ploščad s črtami in dvema košema.
- **Popravek po pregledu v igri, 23. 12. 2026 (biketraveler, K65)**: streha senčnic sledi terenu (2,6 m nad tlemi pri vsakem stebru; prej je bila ravna na višini najnižjega vogala in je na pobočju izginila v tla). Stojnici s sadjem sta spet izrisani (preizkus roba je jemal povprečje obeh strani ceste, leva je tam 14 m široka; zdaj velja 0,9 m za pregrado na svoji strani). »Stavba« čez igrišče (`def.bld`, 92 × 66 m) je v OpenStreetMap obris zemljišča (pot 1416197507, `amenity=place_of_worship` z `building=yes`); stavbe na njem (poti 1458861262–1458861266) in igrišče (pot 1458861267) so vrisani posebej, zato se obris ne izriše več (oznaka `'obris'` v vnosu; vnos ostane, da druge hiše ohranijo barve in višine). Potreben golden (samo `golden.yml`).
- **Vrste dreves** (`natural=tree_row`, tri v Vaoali): kruhovci na ~7 m (vrsta je predpostavka; OpenStreetMap je ne navaja).
- **Živali in stvari ob cesti** (`def.zivali`): črni in rožnati prašiči, kokoši, odprti *fale* in vodni zbiralniki ob hišah; oblaki so temnejši (`cloudTh` 0,22: sleme pogosto v nizkih oblakih).
- **Zvoki okolja** (`js/sfx-okolje.js`): podnebje Upolu (13,9° J; murni ponoči, škržati podnevi), vasi Letava, Vaoala in hiše pod Lamoso (stavbe iz OpenStreetMap do 60 m od ceste), zvonova dveh cerkva ob cesti v Vaoali, ptice v gozdu.
- **Morje in obala pod cesto** (obzorje): temno modra odprte vode namesto privzete sivomodre; obala pri Apii po OpenStreetMap (`tools/vaoala/obala.py`, točke mreže obzorja 250 m): greben (`natural=reef`, vzhodno od pristanišča, Palolo Deep) svetlo turkizen, valovi na robu grebena belosivi, plitvine do 300 m od obale (`natural=coastline`) svetlejše, mangrove (`wetland=mangrove`: zaliv Vaiusu, Vaiala) temno zelene. Mreža je groba (250 m), zato so obrisi le približni.
- **Približki**: lege rastlin niso resnične (raba tal, naklon, naključje); start ±22 m in cilj ±30 m sta prosta (portala, redarji, gledalci).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.vaoala`, tropski kot Savusavu, a bolj oblačno in vlažno višavje):

- **Deževni gozd**: gost tropski gozd na slemenu, palme in grmovje ob vaseh, trava ob cesti (raba tal iz ESA WorldCover, satelitskega posnetka Sentinel-2 z dne 23. 4. 2024 in karte višine krošenj Meta in WRI). Barve tal so iz istega posnetka Sentinel-2. Brez snega, brez ovc in brez predora.
- **Stavbe** (`js/world-vaoala.js`, instancirano): samojske hiše namesto skupnih alpskih koč. Imajo eno nadstropje (OpenStreetMap nima višin ne nadstropij), nevtralno svetle zidove iz zidakov (bela, umazano bela, svetlo siva, bledo krem) s temnimi okni z žaluzijami in vrati ter dvignjena betonska tla, ki na pobočju segajo do najnižjega vogala. Pokriva jih nizka štirikapna streha iz valovite pločevine (gola, rdeča, modra, zelena) s previsom. Obrisi so iz OpenStreetMap (529 stavb v pasu ob cesti, brez imen in napisov) in so gostejši v Letavi in Vaoali; manjše od 30 m² so nižje. Sliki prej/potem (kamera za avtom, pri 620 m in 820 m; prej `main`, 22. 12. 2026; rastje ostane enako, spremenijo se samo hiše): `docs/slike/vaoala-stavbe-620m-pred.webp`, `-po.webp`, `docs/slike/vaoala-stavbe-820m-pred.webp`, `-po.webp`.
- **Potoki**: 12 potokov iz OpenStreetMap teče s slemena pod cesto.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): sleme Upolu, obala pri Apii in morje.
- **Cesta**: bela prekinjena sredinska črta (3 m / 9 m, pred nepreglednimi ovinki neprekinjena; podatka o oznakah ni, zato privzeta), na robovih rdečkastorjav prah z zemlje, krpe; jeklene varnostne ograje, kjer teren pada; nobenih imen podjetij ali znakov služb.
- **Cesta po OpenStreetMap** (realizem, širina ceste in pasovi; prebrano 4. 12. 2026 prek API OpenStreetMap, © OpenStreetMap contributors, ODbL): vsa proga in ~170 m za ciljem je ena pot, `highway=primary` (Falealili Cross Island Road, pot 107470604). Oznake: `surface=asphalt` (v igri asfalt, enako), `oneway=no` (dvosmerna, v igri dva pasova s sredinsko črto, enako); **`width` in `lanes` nista označeni**, zato ostane sedanja vrednost: cesta 8 m (`halfWidth` 4,0), dva pasova. Oznak `lane_markings`, `sidewalk`, `shoulder` ni, zato ostanejo sredinska črta in robovi brez pločnikov, kot zgoraj. Koda se ne spremeni; slika zdaj/potem s kamero za avtom proti `main` pri 1250 m (`docs/proge/vaoala-cesta-1250m.webp`): slika je enaka (22. 12. 2026, 0 % spremenjenih pik).
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js vaoala`, orodje iz #1193; merilo v `docs/proge-po-drzavah.md`, »Izletna cona«): pregrada do 3 m od roba asfalta na 72 % dolžine (levo 33 %, desno 43 %, obe 5 %; povprečno 6,1 m od roba), več kot polovica: **izjema, odločitev uporabnika 9. 12. 2026 (stran Odločitve, vaoala-1237 = B): Vaoala obdrži 72 % izletne cone** in proga ostane. Prejšnji zapis 17,5 % ni bil izmerjen z mejo proge v igri; na `main` je vrednost enaka (72 %), dodelava meje proge ne spreminja. Rob proge avto ustavi, zato ne pade čez rob (pravilo »Padec čez rob samo na Killarju«).
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj z generično tablo TIAPAPATA (pod njo UPOLU), transparent VAOALA · UPOLU (samo zemljepisna imena), redarji in nekaj mirnih gledalcev ob startu in cilju.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover, karta krošenj) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Približki**: drevesa, palme, grmovje, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Hiše so narisane z eno od treh oblik (razmerje dolžina : širina 1,15, 1,6 ali 2,3; ploščina tlorisa ostane ista), stranice so omejene na 34 × 20 m kot v skupnem svetu, tlorise z več krili (L, T) ima 52 hiš (spodaj, »Videz ob cesti«). Zidovi so nevtralno svetli (odločitev 8. 12., »cB«); pastelni bi bili samo tam, kjer barvo pokaže vir (OSM `building:colour`), a 8. 12. je nima nobena od 991 stavb v OpenStreetMap okoli ceste. Cerkvi sta samo višji od hiš, brez zvonika in križa.
- **Pravno**: samo zemljepisna imena (Vaoala, Letava, Tiapapata, Upolu, Apia, Samoa); brez imen cerkva, trgovin, prenočišč in oseb.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py vaoala --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: cesta je široka 9 m, prej 8 m; sredinska črta je enaka, ograje ob razširjenih odsekih so ostale na svojem mestu, kjer je bilo prostora.

**Videz ob cesti (29. 12. 2026)**, samo `js/world-vaoala.js`; proga, dolžina, višine, ograje in fizika so enake. Prvi trije krogi so preneseni z veje podaljšane proge (prilagojeni na 1,92 km), četrti je nov:

- **Hiše**: do 34 m od ceste imajo okna v belih okvirih, vrata, pogosto verando s stebri in streho iz pol pločevine; na pobočju stojijo na stebrih. 52 stavb do 80 m od ceste ima tloris z več krili (`WINGS`) po OpenStreetMap (`building=*`, ODbL, prebrano 25. 12. 2026). Štirje vnosi v `bld` so obrisi zemljišč s stavbami v njih, zato se ne rišejo več kot velika hiša (`GROUNDS`). Velike stavbe ob cesti so višje.
- **Rastline ob cesti**: ovijalka, kruhovci, pionirska drevesa, grmi in krotoni so iz nižjih kop z listi (prej ena oglata kepa); listnati grmi namesto ploščatih blazin gorskega rušja, na parcelah kokosove palme, ob košenem pasu šopi visoke trave.
- **Deževni gozd (četrti krog)**: visoka drevesa imajo bledo deblo s koreninskimi oporami, veje in plastovito krošnjo z listi, ki segajo čez obris (`forestGeo`); prej skupno drevo s šestimi gladkimi kepami. Ovijalka v drugem pasu ima gostejše listje.
- **Tla**: svetlost posnetka je omejena (`L.satL` 0,4; oblačne celice so travo pobelile); parcele vasi so trata. Velikih sivih skal na gozdu, travi in v vasi ni več (OpenStreetMap ob cesti nima `natural=bare_rock`, `scree`, `stone`).
- **Parkirišči** (`amenity=parking`, poti 1458857455 in 1480468707), brez avtov; senčnici, stojnici, igrišče in vrste dreves so premaknjeni za 1–3 m na lego s karte.
- **NIZKA**: manj, a večjih listov in drevo brez vej in opor (meja telefona).
- **Domneve brez vira**: vrste, oblika in gostota rastlin, trata na parcelah, prodnati parkirišči, okna, verande, pole in rja streh, višine velikih stavb.
- **Meritve** (844 × 390, isti stroj, main → veja): NIZKA klicev risanja največ 136 → 134, oglišč največ 469 → 517 tisoč (meja 537), JS 2,12 → 2,37 ms; čas slike v parih NIZKA +4,4 % suho, +6,3 % dež, +4,5 % zima, VISOKA +8,2 % suho (44 parov), +7,4 % dež, +7,8 % zima (po 20 parov).

**Sedmi krog (29. 12., K1189): deset najšibkejših mest.** Videz po slikah pred in potem (suho, dež, zima; NIZKA in VISOKA); preperele strehe ostanejo.
- **Okna dveh kril** (440 m): okno je vsaj 1,5 m od stene sosednjega krila; če prostora ni, se premakne za največ 0,9 m ali izpusti.
- **Sence dreves na NIZKI**: namesto skupnega četverokotnika lastna oblika za grm, palmo (zvezda listov) in visoko drevo (neenakomeren obris), 7–20 trikotnikov na istih primerkih, brez novih klicev risanja (`shadeGeo`, `ownShade`).
- **Zelene stene pozimi**: odsev tal v `look` (`gnd`) manj nasičen; stene, okvirji in stebri niso več v odtenku, ki ga barvanje letnih časov vzame za list.
- **Senčnica** (350 m): zamolkla tkanina, povešena med stebri, s šivi. **Pod hišami na stebrih** (60, 160, 1420 m): zid v poljih, spodaj svetlejši, z nosilcem ob robu plošče. **Parkirišče** (820 m): neenakomeren gramoz, razcefran rob.
- **Rastline**: banane s 5–7 neenakimi listi, temnejše banane in drevesne praproti; kruhovec na SREDNJI in VISOKI iz več manjših krošenj; na prazni travi do cilja (1720–1900 m) posamezni kruhovci, banane in grmi (mesta so predpostavka).
- **Meritve** (844 × 390, isti stroj, prej → zdaj): NIZKA klicev risanja največ 134 → 135, oglišč največ 517 → 526 tisoč (meja 537); čas slike v parih: glej oddajo v #2406 (vse razlike pod 2 %).
- **Ostane v skupnih datotekah**: žive meje so ravni kvadri (720 m, `js/world-zivice.js`); širok rjav pas ob asfaltu na NIZKI.

**Hitrost gozda (29. 12., K1228, po pregledu K1210).** Visoka drevesa (`forestGeo`) imajo na SREDNJI in VISOKI od 60 m naprej eno širšo vejico listov namesto treh na vsakem kotu krošnje, od 110 m naprej pol teh vejic in brez vej pod krošnjo (`farForest`, `FAR_D`): 1008 indeksov → 570 → 378. Bližnje drevo je enako, klicev risanja ni nič več. **Meritve** 820 m na VISOKI proti osnovi `94e161b7` (40 parov): suho −4,2 %, dež −6,0 %, zima −5,5 % (prej +15,0, +19,1, +11,4 %); oglišča v sličici 2520 → 1285 tisoč (osnova 1497).
