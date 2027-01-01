# Šipka, Bolgarija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `sipka` (`js/tracks/sipka.js`)

Severna stran ceste čez Šipčenski prelaz v osrednji Stari planini (Balkan), med Gabrovom na severu in dolino Kazanlaka na jugu, in stara ozka cesta od prelaza po grebenu do vrha Šipka, v pravem merilu. Proga se začne na glavni cesti (I-5) v bukovem gozdu na 1.063 m (42,7703° S, 25,3107° V), se v prvi serpentini in dolgih ovinkih vzpne na ~1.197 m, se rahlo spusti do sedla prelaza (1.191 m), nato zavije na staro cesto in se v treh serpentinah po grebenu vzpne tik pod vrh Šipka (cilj na 1.307 m, 42,7486° S, 25,3227° V; zadnjih ~170 m do vrha je za ciljem): 4,84 km, skupaj ~270 m vzpona in ~25 m spusta. V Bolgariji se vozi **po desni**. Kartica proge je ena, na njej stikalo **Dirka / Kronometer / Promet / Policija** (kot na Kanabi):

- **Dirka**: tekmeci (v meniju *Opponents*, privzeto 21, največ 39: za ciljem je le ~150 m ceste za parkiranje), start v gozdu pod prelazom, vzpon do cilja s kratkim spustom na sedlo; po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, kontrolne točke z vmesnimi časi in višino, duh in medalje (zlata 2:39, srebrna 2:47, bronasta 3:00, v dežju 3:14 / 3:23 / 3:39; pozimi 3:08 / 3:17 / 3:32, v snegu 3:51 / 4:03 / 4:21; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti, na kateri so večinoma avtomobili obiskovalcev, nekaj kombijev, avtobusov in motorjev ter redek tovornjak (oboje smeri), ob cesti kolesarji.
- **Policija**: beg pred policijo (generične patrulje z napisom POLICE, brez imena ali znaka katere koli službe); v rezultatih »Na vrh v …«.
- **Imena pod uro** (10, vsa iz OSM in rabe tal): Serpentina 1 · 1077 m, Bukov gozd · 1125 m, Izvir · 1158 m (*natural=spring*, ~6 m desno), Hiše ob cesti · 1196 m (obrisi OSM 13–48 m od ceste, km 3,08–3,16), Šipčenski prelaz · 1191 m, Stara cesta · 1206 m (km 3,64, kjer se konča kocka in OSM nima več pasov), Greben · 1253 m (travniki grebena po ESA WorldCover), Serpentina 2 · 1266 m (ob bateriji topov), Serpentina 3 · 1293 m in Pod vrhom Šipka · 1301 m (zadnja serpentina, ~85 m pred ciljem); komentator ima svoje stavke ob startu, ob vsakem kraju in na cilju. V angleščini *Beech Forest*, *Spring*, *Houses by the Road*, *Shipka Pass*, *Old Road*, *Ridge*, *Below Shipka Peak* (`js/lang.js`).
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (glavna cesta do prelaza, od tam stara cesta proti vrhu; zglajena, najostrejši ovinki odprti na polmer ~9 m). Cesta je v igri široka 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m). Višine so iz Copernicus DEM GLO-30, očiščene (drseča mediana, glajenje, naklon omejen na 12 % samo tam, kjer je model bolj strm); profil gre navzgor in navzdol kot model (`"tesno": true` v `tools/proga/proge.json`; 23. 12. 2026, prej samo navzgor in sedlo do 16 m previsoko): od modela odstopa povprečno 1,3 m, največ 6 m. Model je površinski, zato so višine v gozdu lahko nekaj metrov previsoke.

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
- **Parkirišča in zidova** (24. 12. 2026, odločitev uporabnika; `js/world-sipka.js`, `PARKS`, `WALLS`): pet parkirišč po obrisih iz OpenStreetMap (poti 82651381 ob prelazu desno, km 3,30–3,47, kamnita kocka po oznaki `surface=sett`; 301965552 levo, km 3,47–3,51; 75911253 desno, km 3,56–3,60; 236076420 ob lasnici, km 4,49–4,54; 82651300 levo, km 4,60–4,64). Tlak leži natanko na trikotnikih terena in bankine (5 cm nad njimi), brez posega v teren, os, širino, fiziko in meje vožnje; asfalta in ozkega pasu ob njem ne prekriva, robna črta in odbojnik ostaneta, kot sta bila. Ob spodnjih treh bankina nima jarka (`L.flatV`, samo videz). Zidova iz OSM (poti 228197124 levo, km 3,55–3,60, zgrajenih 50,7 m; 228197120 desno, km 4,60–4,61, zgrajen cel, 29,5 m). Prvi stoji za mejo vožnje (avto ga ne doseže, brez ovire v fiziki); drugi sega v območje, ki ga avto doseže, in je tam prava ovira (spodaj, »Zid pri km 4,61«). Slike prej (zgoraj) in potem (spodaj), kamera za avtom, v obe smeri: `docs/slike/realizem/sipka-parkirisca-prelaz-pred-po.webp`, `sipka-parkirisca-vrh-pred-po.webp`; dež in noč: `sipka-parkirisca-dez-noc.webp`.
- **Skale** (24. 12. 2026): vsaka skala je spuščena toliko, da je njen spodnji rob pod najnižjo točko tal okoli nje (`L.cragSeat`); zaporedje naključnih števil je spet tako kot pred pomanjšanjem skal, zato so drevesa ob skalah in živali razporejene kot prej (živali 96; pred 3. fazo 97, razlika ena je zaradi nove glavne ceste čez sedlo).
- **Brez nevidne ograje** (31. 12. 2026, K1717, odločitev uporabnika): ob robu ceste ni več nevidne pregrade. OpenStreetMap ob tej cesti nima nobene odbojne ograje (`barrier=guard_rail`, prebrano 31. 12. 2026). Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, ista funkcija kot na Killarju in Isuni). Avto še vedno ustavi, kar je narisano: jeklene ograje, kamnita česma (km 2,16), zid (km 4,61, `solids`), jeklena ograja drugega kraka serpentine (tudi od zadaj, čez zemljo med krakoma), hiše (oboje do 27 m od asfalta: hiter avto je v 0,3 s, preden ga vrne, še precej dlje od 10 m) in strma brežina ob cesti (`rock`, zapiše ga `tools/sipka-ovire.mjs`; hiše in brežina so izmerjene v narisanem svetu, `tools/sipka/ovire.json`). Hrib levo pri km 4,45–4,49 (`hillAt`) je kot prej. Fizika vožnje je enaka.
- **Padec čez rob**: ga ni (padec čez rob je samo na Killarneyju); avto zunaj ceste ostane na njeni višini, dokler se ne vrne nanjo. Najgloblje je desno pri km 4,81–4,84 tik pred ciljem, kjer je teren 6,5 do 9 m nižje in ograja ni narisana.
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
- **Parkirišča in zidova, ocene**: OSM za štiri parkirišča ne pove podlage (v igri siv asfalt, ocena); višine zidov v OSM ni (v igri 1,0 m, debelina 0,45 m, kamnito siva: ocena). Tlak pokrije ves obris iz OSM in sledi terenu modela (mreža 5 m), ki ni izravnan. Izjema je pot 82651300: vzhodni del obrisa (~10 m, približno petina ploskve) v modelu pada ~8 m po brežini proti spodnjemu kraku ceste, v resnici pa je parkirišče ravno; tlak se zato konča z ravnim robom na vrhu brežine, teren ostane nespremenjen (drugi popravek, prej zgoraj, potem spodaj: `docs/slike/realizem/sipka-parkirisca-popravek-2-pred-po.webp`). Na parkiriščih ne raste in ne stoji nič (grmi, kamni, skale, drevesa, gledalci; krogi izključitve kot pri stranskih cestah, zaporedje naključnih števil drugod nespremenjeno: 3 drevesa in 15 rastlin manj, živali enake). Pri zidu 228197124 je bližnji konec (do 1,6 m) pomaknjen tik za mejo vožnje. Popravek po pregledu (prej zgoraj, potem spodaj): `docs/slike/realizem/sipka-parkirisca-popravek-pred-po.webp`.
- **Zid pri km 4,61 desno (pot 228197120), cel in z oviro** (24. 12. 2026, odločitev uporabnika »Zgradi, z oviro«): zid stoji pri 4604–4610 m po startu na desni, pravokotno na cesto. Prej je bil zgrajen samo del za mejo vožnje (15,8 m, od 15 do 29 m od osi); manjkalo je 13,7 m: 10,1 m pravokotno proti cesti (od 14,8 do 6,5 m od osi) in 3,6 m dolg zaključek vzdolž ceste (5,8–6,5 m od osi). Zdaj je zgrajen po vseh točkah iz OSM, enak videz, višina 1,0 m in debelina 0,45 m; najbližje lice je 1,6 m od roba asfalta, na cesti ni nič. Na bankini stoji na njenih ploskvah, ne na terenu pod njo. V fiziki so štiri fiksne škatle natanko po točkah poti (`solids` v `js/tracks/sipka.js`; v `js/core.js` samo za progo, ki jih ima: `Track.solids`, `solidCollide`), odziv kot pri zidu stavbe v pobegu pred policijo (odriv, sunek, poškodba). Jeklena ograja ob meji vožnje se konča ob zidu; os, širina, višine, idealna linija in meje vožnje so bitno enake (preverja `tests/sipka.test.js`: 225 trkov dveh avtov s petih mest, vsakih 30°, 10/25/45 m/s: nikoli v kamnu, nikoli skozi; 39 tekmecev pelje mimo, najbližji 3,8 m od zidu). Slike s kamero za avtom: `docs/slike/sipka-zid-9m/sipka-zid-9m-pred.webp`, `-po.webp`, `-po-dez.webp`; stara slika vprašanja: `docs/slike/realizem/sipka-zid-461.webp`.
- **Česar ob cesti ni v igri, v OpenStreetMap pa je**: zid pri km 3,26 (pot 228197122, ~3,3 m za mejo vožnje; ni bil med odločenima zidovoma), kratke dovozne ceste, klopi pri km 4,59 in majhno pokopališče pri km 4,10 levo (po odločitvi 24. 12. se ne dodajo), parkirani avti.

Podatke proge pripravi `tools/proga/proga.py` (`python3 tools/proga/proga.py sipka --zapisi`, samo višine `--visine`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.

## Strehe hiš (24. 12. 2026)

- **Svetel pas v senci hiš**, ista napaka kot na Savusavuju (`docs/proge/savusavu.md`): napušč strehe je bil brez spodnje strani, zato je sonce sijalo skozenj. Hiše imajo zdaj spodnjo stran napušča (`eaves` v `PL_LOOK.sipka`, `js/world-sipka.js`): svetel pas v senci hiš pri 2775 m izgine.
- Hiš s to streho: 19; +114 oglišč v celi progi, klicev risanja nič več. Cesta, trki in teren so isti.
- [Prej/zdaj, 2775 m](../slike/realizem/strehe-sipka-2775-pred-po.webp). Preverjeno samo na suhem, podnevi, kakovost NIZKA. Golden za `sipka` je treba osvežiti (`golden.yml`).

## Videz kot v resnici (25. 12. 2026, #2308)

Veja `proge/sipka-videz-2512` (izhodišče `main` 9b109cb92), slike prej in potem `slike/sipka-videz-2512`. Samo grafika v eni datoteki, `js/world-sipka.js`; potek, širina, relief in višine ceste, podlage, trki, ograje in kamere so enaki. Metri od starta, L levo, D desno.

**Viri.** OSM (API, 26. 12. 2026, ODbL): lastnosti cest, tlaka, travnikov, grmovja, zidov in stavb. Pet fotografij z Wikimedia Commons, **samo za zgled videza** (nobena slika ali njen del ni ne v igri ne v repozitoriju; licence v `docs/zasluge/sipka.md`): [F1](https://commons.wikimedia.org/wiki/File:Shipka_Pass_Contemporary.jpg) sedlo poleti 2009, [F2](https://commons.wikimedia.org/wiki/File:Shipka_pass.jpg) sedlo z vrha avgusta 2008, [F3](https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B4_%D1%81_%D0%BF%D0%B5%D1%80%D0%B5%D0%B2%D0%B0%D0%BB%D0%B0_%D0%A8%D0%B8%D0%BF%D0%BA%D0%B0_-_panoramio.jpg) ovinek pri belem spomeniku (Serpentina 2) avgusta 2013, [F4](https://commons.wikimedia.org/wiki/File:%D0%9F%D1%8A%D1%82%D1%8F%D1%82_%D0%BA%D1%8A%D0%BC_%D0%A8%D0%B8%D0%BF%D0%BA%D0%B0.JPG) zadnji kilometer z vrha spomenika, september, [F5](https://commons.wikimedia.org/wiki/File:Shipka_National_Monument_-_panoramio_(4).jpg) cesta na vrh junija 2008. Besedila: [Park Balgarka](https://en.wikipedia.org/wiki/Bulgarka_Nature_Park) (bukve ~65 % gozda), [spomenik](https://en.wikipedia.org/wiki/Shipka_Monument) (31,5 m, 890 stopnic).

| Kaj | V resnici (vir) | V igri prej | Zdaj |
|---|---|---|---|
| Cestišče | do sedla OSM w794426267, w164333623: `surface=asphalt`, `smoothness=good` in `excellent`, svetlo siv asfalt (F1, F2); od sedla OSM w844356103 kocka in w844356104 asfalt, oba **`smoothness=bad`**, brez sredinske črte (F4) | po vsej progi enako gladek asfalt | **nespremenjeno** (cestno površino dela druga naloga); potreba je zapisana spodaj |
| Rob stare ceste (3646–cilj) | vzdolž obeh robov **nizek svetel kamnit robnik** skozi vse ovinke (F4) | brez robnika | robnik ob obeh robovih, širok 26 cm, nekaj cm nad asfaltom (**višina je ocena**), prekinjen ob parkiriščih in priključkih, tu in tam manjka kamen; skupaj 2164 m; v fiziki ga ni |
| Tla ob cesti | trava do asfalta, brez rjavega pasu (F1, F4, F5); v gozdu listje | enobarven peščen pas s temnimi pikami, rjava črta ob asfaltu | trava do roba, prašen rob; pod bukvami listje z zelenimi zaplatami |
| Travniki na grebenu | OSM w227882763 `natural=grassland` čez ves greben; zlato rumeni in olivni, vmes gola zemlja (F1, F2, F4) | gladka nasičeno zelena ploskev | od zelene pri sedlu do slamnate na grebenu, s teksturo trave in golimi zaplatami |
| Trava in zelišča | visoka poletna trava z belimi kobulnicami in vijoličnimi cvetovi (F1), visoko vijolično ciprje (F3), zelo visoka zlata trava do roba (F5) | redki enaki šopi | osem vrst: nizka suha, nizka zelena, trava v klasju, bele kobulnice, zelišča z vijoličnimi in rumenimi cvetovi, praprot, mlade bukve, visoka suha |
| Grmi | OSM w458854440 `natural=scrub` zahodno od vrha; na travnikih raztreseni temni grmi in mlade smreke (F2, F3, F4) | temne ploščate zvezde, na grebenu nič | zaobljeni grmi; na grebenu od ~1195 m 613 temnih grmov (0,45–1,4 m) in mladih smrek (1,1–3,3 m) v skupinah |
| Gozd | gost temno zelen listnat gozd z zaobljenimi krošnjami, vmes plastovite modrozelene smreke (F1, F2); bukve ~65 % (Park Balgarka) | krošnje iz nekaj ravnih ploskev, iglavci tanki nagnjeni stožci | bukve z golim sivim deblom in krošnjo iz listnatih kep, ob cesti podrobnejše; smreke v devetih povešenih etažah; odtenek se menja po zaplatah; sence z listi namesto mnogokotnikov |
| Skale | na travnikih ob cesti na vrh jih ni videti (F4) | oglate skale po travnikih | na travnikih jih ni več (odstranjenih 413 balvanov iz skupne zasaditve, `balvani`); ostali so bloki ob vkopih, ti nosijo mehko mejo vožnje (skupna koda); prej so bili v sredini najširši in so viseli nad travo, zdaj se podnožje razširi in gre v tla, senčna stran ni več črna (`bloki`, 351 skal, nobenega oglišča več) |
| Oporni in kamniti zidovi | OSM w228197120, w228197122, w228197124 `barrier=wall`; svetli, skoraj beli zidovi ob stopnicah in ploščadih (F1, F2) | temno rjav opečni vzorec | svetel lomljenec z malto; **gradivo opornih zidov ob cesti je domneva** (viri kažejo samo zidove ob sedlu in vrhu) |
| Parkirišča | OSM: 82651381 `surface=sett`, drugim štirim podlage nihče ni zapisal; velike svetlo sive tlakovane površine ob sedlu (F1, F2) | ravna siva ploskev | kocka oziroma obrabljen asfalt z razpokami in krpami (**asfalt je še vedno ocena**) |
| Hiše ob sedlu | nizke in široke stavbe s svetlo sivimi in zbledelo rdečimi strehami, svetle stene (F1, F2); etaže iz OSM (1–3) | nasičeno oranžne strehe, rjave stene, dve okenci | svetle stene, siva pločevina ali zbledeli rdeči strešniki, okna v vrstah, vrata, napušči, dimniki (`World.stavbe`) |
| Spomenik in topovi | svetel kamen, obris trdnjave (F1, F3; besedilo), šest topov in spominski kamni iz OSM | majhni in temni kamni | svetlejši kamen; oblika stolpa ostaja splošna, brez napisov in kipov (prejšnja odločitev) |

**Krog 3: svetloba, sence, drobni detajli** (27. 12. 2026; samo slika: trasa, višine, širine, fizika in trki so enaki; slike prej in potem: veja `slike/sipka-2712`).

- Senca na cesti in gozdnih tleh je bila skoraj črno-modra. Zdaj vanjo pride topla svetloba, odbita od osončene trave in listja, v sorazmerju z močjo sonca (v dežju malo, ponoči in pozimi nič: senca na snegu ostane modrikasta).
- Debla bukev so svetlo siva (prej temno modra) z lisami lubja; krošnje so manj živo zelene, smreke ostanejo modro-zelene; v senci krošenj je več svetlih peg.
- Oporni zid je siv (prej vijoličast), z madeži vlage, sledmi vode in mahom. Robnik je temnejši in se ne bere več kot druga bela črta.
- NIZKA: tla berejo eno združeno sliko (trava, drobir, počasne lise) namesto do desetih; travnate rože do 70 m (prej 90 m).

**Krog 4: značaj kraja** (28. 12. 2026; samo slika: trasa, višine, širine, fizika in trki so enaki; slike `krog4-…` na veji `slike/sipka-2712`, »prej« je `main`).

- **Shojene steze** čez sedlo in po grebenu do vrha, po OSM (`highway=path` in `footway`; po njih teče označena pot Kom–Emine, relacija `osmc:symbol=red:white:red_bar`, na w30089946 in stari cesti w78415331): 1089 m, zemljate, z mehkim robom in neenakomerno širino, do asfalta. Pozimi so pod snegom. Obraba in barva sta ocena; w750316342 (12 stopnic) je risana kot steza.
- **Dolge stopnice** iznad sedla (OSM w82651302, `highway=steps`): svetel obrabljen kamen; širina 2,4 m je ocena.
- **Tabla z zemljevidom** in **smerokaz** (OSM `tourism=information`): na tabli ni besedila, na smerokazu samo oznaka poti, brez izmišljenih krajev. Tabla je okrog 1 m bolj od ceste kot v OSM.
- **Ni dodano:** avtobusna postaja, stranišče, okrepčevalnica in trgovina s spominki (v OSM samo točke, velikost ni znana); oblaki in sneg na višini (vir za poletni sneg na 1063–1307 m ni znan, višinsko vreme je v skupni kodi, veja `grafika/visinsko-vreme-2612`; pas oblaka je od 1. 1. 2027, glej »Oblaki pod prelazom« spodaj).
- **Hitrost na VISOKI** je na ravni `main` (krošnje iz kroga 3 so bile na 150 m šestkrat dražje). Krošnje in trava samo na VISOKI, tla na obeh; gostota dreves je ista:
  - krošnje: na daljavo preprostejša oblika iz istega seznama oglišč (drevesa od 50 in 130 m, grmi od 25 in 75 m, po kosih); listnate sence mečejo samo bukve do 12 m od ceste, polno obliko sence drevesa do 30 m od ceste, drugi preprosto;
  - trava: vidna do 78 m (prej 130 m), v kosih po 40 m, tretja ploskev šopa samo blizu;
  - tla: narisana zadnja med neprozornimi, relief bilk do 28 m, daleč povprečje namesto slike; mehka senca trave, krošenj in tal s 5 branji.
- **Trava na NIZKI** zdaj sprejema sence; prej so šopi pod drevesi svetili.

| Mesto | NIZKA `main` → krog 4 (ms) | razlika | VISOKA `main` → krog 4 (ms) | razlika |
|---|---|---|---|---|
| 150 m | 138,0 → 119,0 | −14 % | 247,0 → 255,6 | +3 % |
| 1500 m | 134,4 → 117,6 | −13 % | 250,0 → 257,8 | +3 % |
| 3420 m | 150,5 → 122,9 | −18 % | 260,6 → 241,1 | −7 % |
| 3500 m | 135,8 → 117,1 | −14 % | 233,3 → 225,2 | −3 % |
| 4042 m | 120,9 → 110,9 | −8 % | 198,4 → 211,9 | +7 % |
| 4200 m | 146,6 → 130,0 | −11 % | 231,4 → 236,8 | +2 % |
| 4700 m | 145,6 → 123,6 | −15 % | 211,3 → 229,9 | +9 % |

Mediana izmeničnih zagonov (riše vedno samo ena stran), 844 × 390, stoječ avto, kamera za avtom, risanje s procesorjem (brez grafične kartice: velja samo razmerje). Pri 4700 m je druga meritev iste kode dala +9,5 %. Oglišč je na VISOKI povsod manj kot na `main` (na 150 m 2330 → 1652 tisoč), klicev največ 12 več (4700 m).

Moč odbite svetlobe je ocena po fotografijah iz razdelka Viri. Čas slike na NIZKI (isti računalnik, avto stoji, mediana ms; `main` / prej / zdaj): 150 m 57,1 / 110,4 / 58,7; 1500 m 26,8 / 51,6 / 26,7; 3420 m 22,5 / 37,5 / 18,9; 4700 m 19,9 / 38,1 / 24,5; vsota 126,3 / 237,6 / 128,8 (+2 % proti `main`). Klicev risanja in oglišč ni več kot prej (na 1500 m 36 → 34 in 252 → 237 tisoč).

**Krog 5: materiali od blizu** (28. 12. 2026; samo slika: trasa, višine, širine, fizika in trki so enaki; slike `krog5-…` na veji `slike/sipka-2712`, »prej« je vedno `main`):

- **Šopi trave v senci** (VISOKA, 1440–1500 m): edini niso dobili svetlobe, ki jo odbijejo tla, zato so bili skoraj črni; zdaj jo dobijo kot tla pod njimi.
- **Skale**: zrno, plasti, razpoke, lišaj in mah na ravnih ploskvah; prej gole sive ploskve.
- **Oporni in kamniti zidovi**: neenaki bloki v grobih vrstah, nekateri čez dve vrsti, z zagozdenimi kamni; prej enakomerno kot opeka. Velja za zidove te proge, skupna tekstura ni spremenjena.
- **Kocka na parkirišču pri sedlu** (OSM `surface=sett`): kocke po ~11 cm, vsaka malo drugačna, pesek in mah v stikih, na VISOKI še obrabljene, vlažne in peščene lise; prej enakomerna mreža.
- **Debla**: lišaj v lisah, komaj vidni kolobarji, mah ob vznožju.
- **Ocena, ne vir**: način polaganja kock, vrsta in barva kamna v zidovih, količina mahu in lišaja.
- **Manj risanja, ista slika**: senčilniki tal, skal in kocke podatke za barvo zdaj izračunajo za postavitvijo točk, zato skupna koda (`js/perf-mesta.js`) spet izpusti dele mreže zunaj pogleda. Telefon (NIZKA, `perf.test.mjs`): 148 → 142 klicev, 563 → 475 tisoč oglišč na sliko (največ 667 → 572; meja 675).
- **SREDNJA** (popravka po dveh pregledih): šopov trave je 0,6 toliko kot na VISOKI, zunaj kosa ob avtu imajo dve ploskvi namesto treh, vidni so do 55 m (VISOKA 78 m). Drugi vzrok (+15 % na 150 m v dežju) so bile krošnje: SREDNJA je imela enake razdalje kot VISOKA. Zdaj krošnje preidejo v preprostejšo obliko pri 22 in 75 m (grmi 15 in 45 m), drobno listje se riše do 55 m, posamezne bilke na tleh do 45 m in brez reliefa.
- **VISOKA**: krošnje preidejo v preprostejšo obliko pri 35 in 100 m (prej 50 in 130 m), kosi trave so dolgi 20 m. NIZKA je enaka kot prej.

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 150 m | 144,0 → 122,6 (−15 %) | 139,8 → 115,8 (−17 %) | 216,4 → 215,9 (0 %) | 213,4 → 215,8 (+1 %) | 385,1 → 405,0 (+5 %) | 364,8 → 394,4 (+8 %) |
| 165 m | – | – | 216,9 → 220,9 (+2 %) | 212,5 → 217,0 (+2 %) | 392,5 → 410,4 (+5 %) | 372,6 → 401,9 (+8 %) |
| 180 m | – | – | 216,6 → 220,5 (+2 %) | 207,1 → 217,5 (+5 %) | 392,0 → 410,6 (+5 %) | 376,2 → 402,0 (+7 %) |
| 1450 m | 136,7 → 101,3 (−26 %) | 121,7 → 94,7 (−22 %) | 210,6 → 182,8 (−13 %) | 203,9 → 182,6 (−10 %) | 377,8 → 364,5 (−4 %) | 362,3 → 353,3 (−2 %) |
| 1500 m | 117,6 → 90,8 (−23 %) | 122,2 → 95,3 (−22 %) | 160,5 → 154,1 (−4 %) | 162,7 → 154,0 (−5 %) | 308,9 → 326,6 (+6 %) | 303,5 → 315,2 (+4 %) |
| 3420 m | 126,4 → 97,0 (−23 %) | 122,4 → 83,9 (−31 %) | 173,0 → 153,8 (−11 %) | 169,9 → 151,1 (−11 %) | 268,3 → 245,0 (−9 %) | 246,2 → 229,0 (−7 %) |
| 3500 m | 125,8 → 97,3 (−23 %) | 125,3 → 93,6 (−25 %) | 183,2 → 152,9 (−17 %) | 182,2 → 154,2 (−15 %) | 301,0 → 270,3 (−10 %) | 291,9 → 261,3 (−10 %) |
| 4042 m | 117,0 → 101,9 (−13 %) | 110,9 → 93,4 (−16 %) | 169,9 → 159,0 (−6 %) | 165,7 → 159,8 (−4 %) | 302,2 → 289,2 (−4 %) | 291,2 → 281,5 (−3 %) |
| 4200 m | 97,1 → 91,4 (−6 %) | 100,7 → 89,0 (−12 %) | 130,7 → 130,3 (0 %) | 125,9 → 129,6 (+3 %) | 206,0 → 209,7 (+2 %) | 197,7 → 204,2 (+3 %) |
| 4700 m | 123,1 → 118,6 (−4 %) | 132,0 → 111,9 (−15 %) | 181,6 → 185,9 (+2 %) | 177,6 → 184,5 (+4 %) | 308,8 → 302,9 (−2 %) | 296,7 → 292,9 (−1 %) |

Čas slike v ms, `main` (35b6786d4) → krog 5. Mediana izmeničnih zagonov (SREDNJA 24, VISOKA 16, oba vrstna reda strani po pol; NIZKA 10 v enem vrstnem redu, 165 in 180 m nista merjena), 844 × 390, stoječ avto, drugi avti na startu, kamera za avtom, risanje s procesorjem (velja samo razmerje). Najtesneje: VISOKA v dežju na 150 m (posamezna vrstna reda +9 in +8 %) in SREDNJA v dežju na 180 m (+6 in +4 %). Pozimi (150, 1500 in 4200 m, po 12 zagonov): VISOKA sneženje +1, −5, −14 %, VISOKA jasno −2, −5, −15 %, SREDNJA sneženje −7, −16, −14 %, NIZKA jasno −27, −35, −34 %.

**Krog 5, popravek hitrosti** (28. 12. 2026; samo `js/world-sipka.js`; slike `krog5-hitrost-…`): prejšnja tabela je bila merjena samo pri polnih sencah in na desetih mestih. Zdaj je izmerjena cela proga na 100 m (48 mest) pri štirih nastavitvah.

- **Cenejše sence**: tla berejo senco trikrat namesto petkrat, krošnje in šopi enkrat; tla nimajo reliefa in mešajo eno stransko sliko manj; drobno listje se riše na krajši razdalji.
- **SREDNJA**: krošnje imajo vedno cenejši izračun počasnih sprememb svetlobe (na ogliščih). Vzorec listja je zato malo bolj raven in enakomeren kot prej.
- **SREDNJA in VISOKA**: slika tal in šopov ima cenejše filtriranje. Barve so enake; na snegu je pri cenejših sencah rob sence listja malo bolj nazobčan.

| Nastavitev | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|
| Polne sence | −5 % / +6 % (1850 m) | −5 % / +10 % (1150 m) | −4 % / +9 % (3750 m) | −2 % / +5 % (1800 m) |
| »Normalno« | −10 % / +3 % (3950 m) | −9 % / +3 % (4450 m) | −6 % / +8 % (4250 m) | −3 % / +8 % (250 m) |
| Cenejše sence | 0 % / +10 % (3850 m) | 0 % / +10 % (1050 m) | −2 % / +4 % (2950 m) | 0 % / **+14 %** (3000 m) |
| »Normalno« + cenejše sence | −1 % / **+11 %** (3150 m) | 0 % / +10 % (2350 m) | −3 % / +8 % (150 m) | 0 % / +9 % (1650 m) |

V celici: sredina vseh 48 mest / najdražje mesto, čas slike proti `main` (88f007878). En zagon na mesto; mesta nad 10 % in znana draga mesta so zamenjana z mediano šestih izmeničnih zagonov. Posamezen zagon niha za ±10 % in več (SREDNJA dež, 4150 m: +24 % v enem zagonu, −6 % v mediani). Nad 10 % ostaneta dve mesti: VISOKA dež s cenejšimi sencami na 3000 m (tri mediane +14, +7 in +9 %, zadnja na skoraj končni kodi) in SREDNJA suho, »Normalno« s cenejšimi sencami na 3150 m. NIZKA ni na novo merjena; proračun telefona drži (141 klicev, 475 tisoč oglišč na sliko).

### Obraba ceste (28. 12. 2026)

Skupna obraba ceste (`js/world-cesta.js`, #2409: razpoke, kolesnice, krpe, zdrobljen rob, obrabljene črte) je na SREDNJI in VISOKI manjkala, ker je `VIDEZ.nebo` asfaltu prej dal svoj senčilnik in `World.cesta.finish` tako cesto preskoči. Zdaj dobi cesta `nebo` šele, ko `finish` odda obrabljeni material (`out.cestaMat`). Kosov z obrabo je toliko kot na `main`: asfalt 43, barva 45, rob 100.

Čas slike proti `main` (d7b2d5e), 22 avtov, 44 izmeničnih parov, mediana parov:

| Mesto | VISOKA, cenejše sence | SREDNJA |
|---|---|---|
| 1500 m suho | +3,1 % | −12,8 % |
| 1500 m dež | +2,2 % | −13,6 % |
| 3000 m dež | −1,8 % | −8,3 % |

### Zima in jesen

Pozimi trava in cvetovi izginejo, sneg leži na tleh, drevesih in grmih. Krošnje, debla in grmi imajo pozimi svoje barve (zamolkla sivozelena, sivo lubje, malo snega od zgoraj). Skupno barvanje (`seasonCol`) listje in lubje na ogliščih skoraj pobeli, odtenka posamezne rastline pa skoraj ne, zato je barvo določal samo ta: krošnje so bile turkizne, debla zelena, grmi pisani. Jeseni so bile rdeče tudi smreke (skupno barvanje letnih časov iglavcev ne loči); na tej progi zdaj ostanejo zelene, bukve in grmi se obarvajo kot prej.

### Česar viri ne potrdijo

- Delež iglavcev ob cesti, višina robnika, gradivo opornih zidov ob cesti, asfalt štirih parkirišč, smer topov: ocena.
- Odbojne ograje: OSM ob cesti nima nobene (`barrier=guard_rail`); ostale so, kjer so bile (del trkov).
- Oblaki pod prelazom in sneg v višinah: vir zanju ni najden, zato vnosa ni; poleti snega na tej višini (1063–1307 m) ni. (Od 1. 1. 2027 po naročilu uporabnika leži pas oblaka čez cesto med 3760 in 4200 m proge, na 1220–1267 m višine, `js/world-visina.js`; lega je izbrana za videz, ne izmerjena; snega ni.)
- Klopi, pokopališče, znamenje, kratki dovozi: ostajajo zunaj igre (odločitev 24. 12.).

### Meritve

Telefon 844×390, NIZKA, `perf.test.mjs` samo za to progo: klicev risanja povprečno 149 → 148 (največ 159 → 157, meja 180), oglišč povprečno 477 → 564 tisoč (največ 595 → 673 tisoč, meja 675). Lastnih tekstur je 9 in se ob menjavi proge sprostijo (trije zaporedni obiski: 9, 9, 9; vseh tekstur na grafični kartici 27, 27, 27). Odtis sveta je enak na štirih mestih proge (0, 1500, 3550, 4460 m), torej neodvisen od kamere.

### Testi

`sipka.test.js`, `sipka.test.mjs`, `stavbe.test.mjs`, `ograje.test.mjs`, `perf.test.mjs`: uspešni. `world.test.mjs`: vse razen primerjave s starim odtisom sveta; ta se spremeni namenoma, **golden za `sipka` je treba osvežiti** (`golden.yml`, samo Združevanje).

### Za skupne datoteke (tu niso spremenjene)

- `js/data/vrste.js` (veja `grafika/rastje-2512`): ključa te proge sta še za stari obliki dreves. Nove oblike: `f136v118` in `f702v514` bukev, `f178v150` samotno drevo (bukev ali hrast), `f154v163` smreka, `f140v120` grm. Na VISOKI so v istem seznamu še daljne oblike, zato so ključi tam `f244v202`, `f810v598`, `f286v234`, `f238v256` in `f150v120`.
- `js/render.js`, `seasonCol` in `seasonWorld`: pozimi vsako barvo pobelita posebej (oglišča in odtenek primerka), čeprav se v sliki množita; rastline s pisanim odtenkom zato postanejo pisane. Skupna rešitev bi odtenek primerka pozimi približala sivi. Tu je obvod samo za Šipko (`World.ext.sipka`).
- `js/render.js`, `seasonCol`: jeseni pordečijo tudi iglavci, na vseh progah; tu je rešeno samo za Šipko.
- `js/world-prelaz.js`: temna tekstura opornih zidov (`plWallTex`) je skupna, tu zamenjana z lastno; globoka senca pod drevesi je zelo temna.
- Pogled v daljavo: bela megla na bližnjih drevesih se pri 4750 m ostro stika z ravno zeleno oddaljeno strmino; enako kot prej.
- Cestna površina: stara cesta na vrh (3600 m–cilj) je v OSM `smoothness=bad`, na fotografijah siva in obrabljena; skupna obraba (0,95) je po vsej progi enaka, tudi na novejšem delu.
- Robnik se lahko prekrije s skupno nalogo »rob ceste«; če ta doda svojega, je treba odstraniti samo klic `VIDEZ.robnik` v `parks()`.

## Krog 7 (29. 12. 2026, #2406)

Deset najšibkejših mest, potrjenih na slikah pred popravkom (osnova `94e161b7`). Spremenjena je samo `js/world-sipka.js`; trasa, višine, ograje, trki in fizika so enaki, oglišč ni več.

1. **NIZKA, krošnje**: ploskve brez vzorca, v senci skoraj črne. Zdaj imajo isto sliko listja kot višji ravni (eno branje, brez izrezov) in svetlejšo senco.
2. **NIZKA, sence dreves na cesti**: veliki koničasti trikotniki. Bukve do 20 m od ceste mečejo senco z luknjicami med listi; gozd zadaj in dež ohranita staro, cenejšo senco. Odstranjeno ali podrto drevo izgubi tudi senco.
3. **NIZKA pozimi, oddaljena drevesa**: ostala so poletno zelena (daljna oblika pride na vrsto šele med vožnjo); zdaj dobijo barve letnega časa.
4. **NIZKA pozimi, gozdna tla**: brez snega na strmini; zdaj tanek sneg.
5. **4250 m, brežina**: temni in svetli zobje po mreži tal; osvetlitev je zglajena, višine niso spremenjene.
6. **VISOKA pozimi, rob ceste**: rjave in rožnate lise prahu na snegu; zdaj siva brozga.
7. **Stopnice in tlakovci pozimi**: brez snega oziroma poletno rjavi; zdaj sneg na stopnicah, tlak siv.
8. **2450 m, pešpot**: svetel trak, ki ni sprejemal senc; zdaj jih.
9. **NIZKA, šopi trave**: enobarvni; zdaj spodaj temnejši.
10. **SREDNJA in VISOKA, 1440–1500 m**: grmi so v globoki senci svetili; njihova posredna svetloba je za tretjino manjša. Velja za vse grme na progi, zato so v dežju temnejši tudi na odprtem (4250 m).

Viri: isti kot prej (OpenStreetMap, javni višinski model, fotografije z odprto licenco v `docs/zasluge/sipka.md`); novih ni. Barva tlakovcev v virih ni potrjena, zato poletna ostane.

Čas slike proti osnovi, NIZKA, 844×390, mediana izmeničnih parov (15–41 parov). Osnova sama proti sebi niha od −1,8 do +4,7 %.

| Mesto | suho | dež | zima |
|---|---|---|---|
| 1450 m | +5,3 % | | |
| 1500 m | +6,1 % | −1,5 % | +5,3 % |
| 2150 m | +6,3 % | +7,0 % | +7,9 % |
| 3000 m | +6,1 % | +7,0 % | +6,9 % |
| 3500 m | +1,2 % | | |
| 4250 m | | | −1,9 % |

VISOKA (15 parov): suho 1500 m −2,1 %, 3000 m +2,0 %, 4250 m −2,6 %; zima −0,2, +3,8 in −2,0 %. Klicev risanja je na NIZKI do 6 več (največ 135), v dežju in na VISOKI enako.

Preverjeno: povezani testi, `sipka`, vzmetenje (`PROGE=sipka:grass`) in telefonska meja (144 klicev od 150, 470 tisoč oglišč od 589 tisoč) so zeleni; NIZKA, SREDNJA, VISOKA in cenejše sence brez napak WebGL; po koncu dežja se sence z luknjicami vrnejo. Slike: veja `slike/sipka-k1193-2912`, mapa `k1193/`.

**2150 m (31. 12. 2026, K1868)**: prijavljena vidna napaka se na VISOKI poleti, pozimi in v dežju ni ponovila (kamera za avtom); nič ni spremenjeno.
