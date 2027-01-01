# Hiva, Uzbekistan

[← Vse proge](../../README.md#proge) · proga `hiva` (`js/tracks/hiva.js`, okolica `js/world-hiva.js`, podatki `js/data/hiva.js`)

Mestna proga po današnjih ulicah Hive v Uzbekistanu, krog okoli obzidja Ičan Kale, starega mesta za zidovi iz blatne opeke (proga z znamenitostjo, `docs/proge-z-znamenitostjo.md`). V smeri urinega kazalca: start na ulici ob zahodnem obzidju, čez trg pred zahodnimi vrati, po ulici tik ob severozahodnem obzidju, mimo severnih vrat, po ulicah zunanjega mesta na vzhodu, nazaj do vzhodnih vrat, ob vzhodni strani in ob južnem obzidju mimo južnih vrat do cilja. Krog meri 3,0 km (realKm 3,05), 3 krogi; proga je ravna kot oaza (višine 93–99 m, nagib pod 6 %). Vozi se po desni.

- **Oblika proge:** sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/hiva/config.json`, podatki `tools/hiva/hiva.json`), zaprt krog, vogali zaobljeni (sigma 6 m), dva pravokotna zamika čez trg pred zahodnimi vrati zaobljena v hitra ovinka. Proga in podatki okolice iz `python3 -I tools/hiva/build.py track world` (ne urejaj `js/tracks/hiva.js` in `js/data/hiva.js` ročno). Širine po pravih ulicah, razširjene na dirkalno širino (9–10,4 m). Višine: Copernicus DEM GLO-30 brez krošenj (Meta / WRI) in stavb (OSM), zglajene.
- **Obvoza:** zahodni obvoz je prečkanje trga pred zahodnimi vrati (dovoljene poti čez trg v `config.json`), vzhodni obvoz so ulice zunanjega mesta (Zunanje mesto); notranjost Ičan Kale (peš cona) ostane zunaj proge.
- **Znamenitost:** obzidje Ičan Kale ob cesti na zahodu, severozahodu in jugu, vse po OSM (`tools/hiva/obzidje.py` → `tools/hiva/obzidje.json`, iz API OSM): zidovi po obrisih `barrier=city_wall` (cele, ne odrezane pri 30 m kot v skupnem `tools/proga-podatki.py`; nagnjeno vznožje, zobci na zunanjih robovih), okrogli stolpi na mestih obrambnih stolpov iz OSM (`tower:type=defensive`, 44 do 90 m od ceste), štiri vrata v svojih tlorisih iz OSM (`historic=city_gate`; mere v tabeli spodaj), ter dva minareta znotraj obzidja (nizek debel, obložen z modrimi ploščicami, in visok vitek s pasovi ploščic), vidna nad zidovi. Model iz Blenderja: `assets/landmarks/hiva.glb` (od 25. 12. nov: 58.874 oglišč, 8 snovi; ometani zidovi s prsobranom, hodnikom in gostimi zaobljenimi zobci, okrogli stolpi, opečna vrata s portali, galerijami in kupolami, minareta s pasovi ploščic, lanterno in kupolico) in `hiva-far.glb` (5.449 oglišč, brez zobcev; obzidje je ~600 × 800 m in cesta 200–630 m od njegove sredine, zato `far: 700` v `js/world-hiva.js` namesto skupnih 420 m: na progi je vedno bližnja raven), iz `tools/znamenitost/hiva-tla.mjs` (tla igre pod obzidjem) in `tools/znamenitost/hiva.py` (bpy); gradnik sveta v `js/world-hiva.js` (`HAS_GLB`) je rezerva, dokler se model ne naloži.
- **Okolica (do ~60 m od ceste):** hiše iz blatne opeke z ravnimi strehami in nizkim zidcem samo po obrisih iz OSM (pravi obrisi, višine iz OSM; okna z lesenimi okvirji in rezljana vrata na strani proti cesti; kjer jih OSM nima, hiš ni), topoli, murve, bresti, oljčice in tamariske, bleda meljasta tla s solno skorjo in suho travo, nizki zidovi iz OSM, betonske ločilne ograje ob ulicah, beli zidovi in lovilna ograja ob startu. Živali ni: dirkališča so brez živali (odločitev 24. 11.). Dlje samo teren. Po oznakah OSM še (`js/world-realizem15-hiva.js`): ribnik severno od ceste (dno oblikovano v tleh), park s suhim vodnjakom, asfaltno parkirišče pod obzidjem, vrtovi, travnate površine, tlakovana ulica, zidovi, ograje, nadstreški in klopi; stavba ob ribniku je kot vse druge narisana po svojem obrisu (`js/world-hiva.js`).
- **Stavbe po OSM (realizem 7, O-3-15):** tlorisi iz OSM (`building=*`, 76 stavb v `tools/hiva/hiva.json`, 27 z obrisom, ki ni pravokotnik), dvignjeni po pravem obrisu (kjer ga ni, po pravokotniku iz OSM); višina iz oznake `height` ali `building:levels` (nadstropje 3 m + 1,5 m), 51 stavb jo ima, ostale po vrsti stavbe (`building=house` pritlične, `commercial`/`public` 2–3 nadstropja). Ravne strehe z nizkim zidcem (tipično za Horezm), okna in rezljana lesena vrata instancirano (`IChunks`, malo klicev risanja). Brez imen lokalov in podjetij na stavbah. Vir: © OpenStreetMap contributors (ODbL 1.0).
- **Podlaga, poti in vod po OSM (21. 12.):** cesta je tlakovana čez trg pred zahodnimi vrati (s 71–236 m; `surface=paving_stones`), neasfaltirana na s 391–541 m (`surface=unpaved`), drugod asfalt; samo videz, oprijem je enak. Ob cesti pešpoti do 60 m, grmičevje ob vznožju obzidja, trolejbusni vod (`trolley_wire=yes`, s 541–1089 m) z odcepom na avtobusni postaji, tri postajališča, igrišče in podstavek spomenika (brez kipa in napisa).
- **Imena na zaslonu:** samo opisna (Zahodna vrata, Ob obzidju, Park s spomenikom, Severna vrata, Zunanje mesto, Stara medresa, Karavanseraj, Vzhodna vrata, Pod minaretom, Južna vrata, Ob južnem obzidju, Severovzhodni stolpi, Ob šoli, Ob vzhodnem obzidju, Otroško igrišče); ulice in spomeniki Hive nosijo imena oseb, zato njihovih imen ni. Tri imena dodana pri dodelavi (9. 12.) po OSM, vsa do 60 m od ceste: park ob severnem obzidju (`leisure=park`, v njem spomenik `historic=memorial`, ribnik malo naprej), medresa in grobovi v zunanjem mestu, ki jih domačini imenujejo »štirje bojevniki« (ob mošeji majhen minaret), ter karavanseraj s pokritim bazarjem pred vzhodnimi vrati (`historic=building`, `historic=monument`). Še štiri po OSM, vidna s ceste (zunaj obzidja): okrogli obrambni stolpi severovzhodnega obzidja (`man_made=tower`, 38–43 m), šola v zunanjem mestu (`amenity=school`, 47 m), stolpi vzhodnega obzidja (15–18 m) ter igrišče in vrtec na zadnji ravnini (`leisure=playground`, 22 m). Grobnica in pokopališča do 60 m so znotraj obzidja in s ceste skrita, zato niso na zaslonu.
- **Značaj in komentator:** ravna, prašna krožna proga v puščavski oazi, kjer so večji del kroga ob cesti zidovi starega mesta. Komentator ima svoje vrstice (`def.comm` iz `tools/hiva/build.py`: uvod, start, krog, zadnji krog, zmaga): obzidje, štiri vrata, minareti, oaza; brez imen oseb. Ob vseh 15 imenih na zaslonu ima svoje vrstice. Dež je redek (`rainP: 0.06`, okoli 100 mm na leto).
- **Razmerja obzidja in minaretov (dodelava):** po objavljenih merah (UNESCO, vpis Ičan Kale; enciklopedije), položaji ostanejo po OSM (`tools/znamenitost/hiva.py`): obzidje 9 m do vrha zobcev (OSM, `height=9`), rob stolpov 8,5 m; visoki minaret 56,6 m do konice (steblo do galerije 48,8 m), premer ob vznožju 9,5 m; nizki minaret 29 m, premer ob vznožju 14,2 m. Rezervni gradnik v `js/world-hiva.js` (če se model ne naloži) je preprostejši: obzidje 9 m, minareta 48,8 in 29 m do galerije, vrata kot bloki s prejšnjimi višinami.
- **Zvok ob cesti:** skupni mestni (daljni promet, golobi), štorklje; svojega vetra Hiva nima, ker zanj ni najti zanesljivega vira (podnebje celinsko, puščavsko; povprečne hitrosti vetra za Hivo ali Urgenč v javnih virih ni).
- **Popravki po popisu (23. 12.):** meje neasfaltiranega dela in trolejbusnega voda po točkah poti v OSM; tri manjkajoče stranske poti (1.075 m in 1.218 m desno, 2.860 m levo; takrat skupaj 20 vrstic `stranske`); vitki, visoki topoli namesto okroglih krošenj; betonska ograja se v tesnih notranjih ovinkih (~216, ~542, ~2.778 m desno) ne prepogne več čez sebe; ostre ploskve golih tal ob cesti se zlijejo z barvo tal. **Brez vira v OSM:** neprekinjena betonska ograja ob cesti (približek).
- **Druga faza, risanje (23. 12.):** pešpoti iz OSM tečejo čez bankino do ograje in se ob hišah, stranskih poteh in obzidju čisto odrežejo (prej nazobčan rob, vrzeli in trikotniki; `js/world-realizem15-hiva.js`); stična senca ob zidovih leži ob vznožju (skupna slika senc je obrnjena na glavo, tu obrnjena samo za Hivo, kot pri Kagerödu: `hvFoot` v `js/world-hiva.js`); deblo topola sega v krošnjo, grmi ne lebdijo več. **Preverjeno, brez popravka:** os proti OSM (mediana 0,3 m, 90 % pod 0,8 m); višine ceste proti Copernicus DEM (90 % pod 1,2 m, največ 2,3 m pri 325 m, razlika je glajenje); ustja cest proti OSM. **Ni dodano:** ulica pri 2.747–2.783 m levo (OSM w108576062) teče ~33 m vzporedno in se na črto igre ne priključi.
- **Tretja faza, risanje (23. 12.):** krpe gole prsti ob cesti (0,04–0,08 m nad tlemi) so prebadale ploskve iz OSM (0,04 m: tlak trga, park, vrtovi, trava, grmičevje, parkirišče, vodnjak) in bile videti kot luknje; 609 krp, ki bi se takih ploskev dotaknile, ni več narisanih (s podaljšano stransko cesto spodaj 628), suhi šopi pa ne rastejo več iz tlaka, parkirišča in vodnjaka (`hvTrdo` v `js/world-realizem15-hiva.js`, ovoj okrog `hivaRob` v `js/world-hiva.js`; od 25. 12. ni narisana nobena taka krpa več, ker ima teren svoje lise). Vožnja, cesta in druge krpe so nespremenjene. **Stranska cesta pri 2.252 m levo** se je pri meji 64 m končala sredi peska, ~44 m pred križiščem iz OSM; zdaj je dolga 108 m, do vozlišča pri (475,2; 200,3), kjer se `way` 185398351 stika z 185398366 in 1038066654 (samo videz; točke iz `tools/cesta/izvoz.py` brez `--vpisi`; ob poznejšem `--vpisi` je treba v `PROGE` dodati `podaljsaj=[(2252, -1, 120.0)]`, sicer se podaljšek izgubi). **Potok** iz OSM severno od obzidja ostane nenarisan, dokler ni preverjeno, ali teče pod zemljo. **Odprto:** ob notranjem robu ovinka pri ~200 m desno je v bankini tanka guba.
- **Križišča ob štartu (odločitev uporabnika 23. 12. 2026, B):** servisni dovozi pri ~35 m, 2.922 m in 2.956 m levo so narisani po OSM (`highway=service`, širina 3,6 m je predpostavka); skupaj 23 vrstic `stranske`. Beli zid se ob ustjih odpre, tam stojijo oranžni stebrički; lovilna ograja nad ustji je nespremenjena, vožnja tudi. Območje izvoza v `tools/cesta/izvoz.py` zdaj seže do zadnjih metrov kroga (`start=(20, 40)`).
- **Betonska ograja ob cesti (odločitev uporabnika 23. 12. 2026, `hiva-ograja-23-12`, B):** nizka betonska ograja ostane, koda je nespremenjena. V OSM zanjo ni vira, zato je približek.
- **Približki:** enotna dirkalna širina, ločilne ograje namesto pravih robnikov, razporeditev dreves (po pokrovnosti tal) in vrsta posameznega drevesa, melj čez rob asfalta, opeka ali omet po vrsti stavbe (OSM snovi ne navaja), vzorec, barva in velikost opeke, obzidje, vrata in minareta brez drobnega okrasja (mere brez vira so v tabeli spodaj označene), notranjost starega mesta prazna (kamera je ne vidi); gladina in barva ribnika, višina nizkih zidov in opornega zidu ter oblike ograj, nadstreškov in klopi, širina pešpoti, gostota grmičevja, stebri (na 34 m) in višina trolejbusnega voda, videz igrišča in podstavka spomenika (OSM jih ne navaja). Izpuščeno: kip na spomeniku (kipov ne delamo, `docs/realizem.md`), betonski blok in grbine na cesti (fizika), stopnice, pokopališča, vodni zbiralnik.
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0); glej `README.md`, »Zasluge«. Viri dejstev o obzidju, vratih, tleh in rastju so pri popisu razlik spodaj; besedila in slik iz njih v igri ni.

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: odseki, ki so bili ožji od 9 m, so zdaj široki 9 m. Pri vzhodnih vratih med drevesi (s ~1906–1994 m) je sredinska črta z mehkim prehodom premaknjena do 2 m v levo, stran od vrat (odločitev uporabnika; `GATE` v `tools/hiva/build.py`); drugod je enaka. Ograje ob tem odseku so izmerjene na novo, časi se štejejo posebej (`recId: 'hiva2'`).

## Popis razlik do resničnega kraja in popravki (25. 12. 2026)

Dejstva so iz OSM (obrisi, višine, podlage) in iz povzetkov iskalnika 25. 12. 2026; samih strani nismo odprli, ker omrežje tega okolja zavrača `commons.wikimedia.org`, `en.wikipedia.org` in `whc.unesco.org` (drugih nismo poskušali). Zato **nobena fotografija z odprto licenco ni bila zgled za videz**: oblike, barve in vzorci, ki jih besedilo ne pove, so približek in so v tabeli tako označeni. Številke v oklepajih kažejo na vire pod tabelo.

| Kaj | V resnici | V igri prej | Zdaj |
|---|---|---|---|
| Obzidje, višina | 9 m (OSM, `height=9` na petih obrisih); 8–10 m [1][2] | 10 m in zobci še 1,55 m | 9,0 m do vrha zobcev, prsobran 7,9 m, hodnik 7,2 m |
| Obzidje, gradnja | sušena blatna opeka 40 × 40 × 10 cm, zid pri tleh debel 5–6 m, zunaj nagnjen, zobci z ozkimi strelnimi linami, za njimi hodnik [1][3] | gladke enobarvne ploskve, redki oglati zobci | nagnjen, rahlo neraven zid z ilovnatim ometom v vrstah, kjer je obrabljen, se vidi opeka; gosti zaobljeni zobci z linami (njihova velikost, barva in vzorec so približek) |
| Stolpi | 44 obrambnih stolpov do 90 m od ceste (OSM); polkrožni, na okoli 30 m, malo pred zidom [1] | oglati, 1,8 m nad zidom | okrogli, nagnjeni, rob 8,5 m, zobci samo na zunanji strani |
| Severna vrata | visoka 8,5 m, nad prehodom galerija, na vsaki strani stolp; obnovljena 1959–1960 [4] | enoten blok s portalom in dvema stolpoma, visok 12 m | 8,0 m, stolpa 8,5 m, galerija s štirimi loki; lok prehoda 4,2 × 5,2 m je približek |
| Zahodna vrata | tloris 17,5 × 15,4 m, žgana opeka, dve veliki kupoli, štirje stranski prostori z malimi kupolami, dva okrogla stolpa, galeriji; na novo zgrajena 1974–1978 [5] | enak blok, visok 12 m, brez kupol | dve veliki in štiri male kupole, stolpa, galerija, opeka; višina 9,2 m (stolpa 10,0 m), lok in mere kupol so približek |
| Južna vrata | tloris 19,7 × 17,0 m, visoka 9,3–10,0 m, širina loka 4,83 m, masivna stolpa na južni strani, dve kupoli, gola opeka [6] | enak blok, visok 10,5 m, brez kupol | 9,3 m, stolpa 10,0 m, lok širok 4,83 m, dve kupoli; ostanek tlorisa iz OSM je ilovnat zid z zobci |
| Vzhodna vrata | dolg prehod 51,76 × 17,5 m s portalom na obeh koncih, šest kupol v vrsti, žgana opeka, glazirane ploščice [7] | enak blok s stolpoma, visok 12 m, brez kupol | portala na obeh koncih, ozek pas ploščic, šest kupol, brez stolpov (vir jih ne potrdi); višina 10,0 m je približek |
| Minareta | nizki 29 m, ob vznožju 14,2 m, pasovi belih, zelenih in turkiznih ploščic [8]; visoki 56,6 m, ob vznožju 9,5 m [2] | iste mere | mere iste; pasovi, lanterna in kupolica modelirani na novo |
| Hiše | v mestu lesen skelet, zapolnjen z blatom, na podeželju butana ilovica; omet iz gline in slame, ravne strehe [9] | gladke enobarvne škatle | ilovnat omet s sledmi obrabe, strehe iz steptane ilovice; mošeji in velike stavbe iz žgane opeke (delitev po vrsti stavbe je približek, OSM snovi ne navaja) |
| Rob ceste | asfalt v dobrem stanju, robnikov v OSM ni | oster rob asfalta, ob njem ploščate krpe prsti | melj sega neenakomerno čez zadnjih 20 cm asfalta in na bankino (približek); potek, širina in oprijem so enaki |
| Poti in trgi | na delu poti in trgov `surface=paving_stones`, drugje podlaga ni označena (OSM) | enobarven bled trak z ostrim robom | tlakovci, kjer jih navaja OSM, drugod uhojena zemlja z mehkim robom |
| Tla | meljasta ilovica, močno slana, bleda skorja, brez kamnov [10] | enakomerno oranžno rumena | bled melj s solno skorjo, uhojenimi mesti in suho travo; zelene površine imajo mehak rob |
| Drevesa | murva, brest, stebrasti topol, oljčica (*Elaeagnus*) [12] | oglate zelene krošnje | te vrste z listnatimi krošnjami; mesta po pokrovnosti tal, vrsta posameznega drevesa je približek |
| Grmi in zel | tamariska, na slanih tleh kamelji trn [11] | temno zelene oglate krogle, rumeni stožci | tamariske, nizke sivozelene blazine, šopi suhe trave |
| Nizki zidovi in oporni zid | obrisi iz OSM, višin in snovi ne navaja | oglati zidovi, visoki 1,4 m; oporni zid narisan kot blaten, visok 1,8 m | zaobljeni ilovnati zidovi, visoki 1,4 m; oporni zid nizek (0,5 m) in svetel (višine in kamen so približek) |

**Odmik od obrisov OSM:** kjer betonska ograja stoji na obrisu obzidja ali tik ob njem, je model umaknjen za ograjo (ta po odločitvi uporabnika ostane): stolp pri (78, −143) za 2,0 m, pri (82, −153) za 1,3 m, pri (449, 96) za 0,6 m, zid južno od vzhodnih vrat (s ~2006–2025 m) do 3,7 m.

**Ni potrjeno, zato ni narisano:** namakalni jarki ob cesti, stavba carine in zelene ploščice pri severnih vratih, grobovi na pobočju zidu, trstičje, razpokana suha glina, ajvani in dvorišča pri posameznih hišah, robniki. **Manjka, čeprav je v OSM:** minaret v zunanjem mestu pri (540,6; 84,5), 27 m levo od ceste pri 1951 m; višine zanj ni v nobenem viru.

**Nespremenjeno, ker je v skupnih datotekah:** svetloba, nebo, voda ribnika, površina asfalta.

**Viri dejstev** (samo številke in opisi, ne besedilo in ne slike): [1] en.wikipedia.org/wiki/Itchan_Kala (CC BY-SA 4.0); [2] whc.unesco.org/en/list/543 in objave o visokem minaretu; [3] factsanddetails.com (Hiva); [4] en.wikipedia.org/wiki/Bogcha_Gate; [5] en.wikipedia.org/wiki/Ota_Darvaza, `building:material` v OSM; [6] khivamuseum.uz/en/node/82 in /node/472, en.wikipedia.org/wiki/Tosh_Gate; [7] khivamuseum.uz/en/node/79 in /node/568; [8] en.wikipedia.org/wiki/Kaltaminor; [9] khivamuseum.uz/en/node/49, hrcak.srce.hr/file/348956, en.wikivoyage.org (Khiva); [10] doi.org/10.1007/978-94-007-1963-7_3, fao.org/3/y4711e; [11] diplomsko delo Univerze v Algarveju, repozitorij 10400.1/547; [12] gov.uz/en/eco/news/view/159526, doi.org/10.1007/s10457-005-4677-1, qcat.wocat.net (tehnologija 1534). Velikosti žgane opeke za Hivo nismo našli.

**Čaka na svoj PR (skupni `README.md`, »Zasluge«, `docs/zasluge/hiva.md`):** vrstica o merah obzidja je zastarela (»obzidje okoli 10 m … ker jih OSM ne navaja«). Predlog: »Mere obzidja, vrat in minaretov Hive: višina obzidja 9 m po OpenStreetMap (`height=9`); sestava zidu ter mere štirih vrat in minaretov po objavljenih merah (vpis Ičan Kale na seznamu Unesca, članki o obzidju in vratih v en.wikipedia.org (CC BY-SA 4.0), strani muzeja khivamuseum.uz; prevzeta so samo dejstva, ne besedilo in ne slike); visoki minaret 56,6 m do konice, nizki 29 m, premera ob vznožju 9,5 m in 14,2 m; višini zahodnih in vzhodnih vrat ter mere kupol in zobcev so približek; položaji in tlorisi po OSM.«

### Meritve, testi in potrebe v skupnih datotekah (26. 12. 2026)

**Obremenitev** (`node tools/obremenitev.mjs hiva`: šest vzorcev okoli kroga, telefon 844 × 390, običajna kakovost, nizka stopnja podrobnosti, sence; klici risanja / tisoč oglišč; prej `72558bf00`, zdaj `5080dfde3`):

| Kraj (x, z) | Prej | Zdaj |
|---|---|---|
| (−15, 46), štart | 196 / 538 | 208 / 599 |
| (137, −290) | 157 / 534 | 167 / 505 |
| (451, −486) | 175 / 552 | 187 / 480 |
| (830, −188) | 134 / 383 | 146 / 433 |
| (680, −62) | 164 / 585 | 167 / 511 |
| (467, 61) | 169 / 523 | 164 / 466 |

Na 48 mestih okoli kroga je klicev povprečno 188 (prej 181), največ 259 (prej 250). Meje: `tests/browser/perf.test.mjs` pri Hivi pade nad 215 klici ali 662 tisoč oglišči (na svojih šestih vzorcih), splošna meja je ~300 klicev in ~900 tisoč oglišč. Drevesa so v kosih po 160 m, zamaknjenih s štarta, zeli pa na nizki stopnji ne mečejo sence; brez tega je bilo na štartu 225 klicev.

**Testi:** `tests/hiva.test.js` 10/10, `perf` in `znamenitost-asfalt` samo za Hivo zelena, `tools/stamp.js --check` zelen. Povezani testi Node (`PROGE=hiva npm run test:related`): 119 od 122 zelenih. Ostali trije niso iz datotek Hive: `police-cv6-2` je ustavila časovna meja (sam zase 3/3), `traffic` (Trebević) pada tudi na `main` `b4d5c62bf` in je tam že popravljen (#2358), `skale-tla` (`sacalobra`) pa je opisan spodaj. Brskalniški `cesta` (vse proge) 55 od 56: pade `koli`, enako število stranskih cest je na `main` `b4d5c62bf`.

**Potrebe v skupnih datotekah (tu nespremenjeno):**
- `js/world-prelaz.js`: s spremembami iz `zbirna/faza-3-jure-d-2512` ima ena od 746 skal pri progi `sacalobra` (746 m, 32 m levo) 0,8 m zraka pod seboj in `tests/skale-tla.test.js` pade; z datoteko z `main` je zelen.
- `tests/browser/cesta.test.mjs`: pri `koli` pričakuje 9 stranskih cest, zgradi se jih 10.
- Zunanji rob ceste in ograja sta v ostrem ovinku pri 1800 m vidno oglata.
- Zvečer ob cesti gorijo ulične svetilke iz skupne datoteke, OSM tam ne navaja nobene.
- `js/data/vrste.js` (skupno rastje, veja `grafika/rastje-2512` pri `28b631b1f`, še ne na `main`): vnos `hiva` pozna samo stare oblike dreves. V poskusni združitvi (brez konfliktov, nikjer objavljena) zato vsa štiri nova drevesa po obrisu dobijo vrsto `listavec`, tudi ozki topoli; grmi tamariske ostanejo, kot so. Nove oblike: topol `f793v497` (skupna vrsta `topol` obstaja), murva `f809v508`, brest `f922v579`, oljčica `f697v438`. Odločiti je treba, ali Hiva dobi skupne vrste ali obdrži svoje krošnje. S skupnim rastjem bi bilo na štartu 183 klicev in 467 tisoč oglišč.

### Krog 3: svetloba, sence, drobni detajli (27. 12. 2026)

**Kaj je drugače iz kamere za avtom:**
- Betonska ograja: stiki med kosi po 4 m, umazano vznožje, sledi dežja, praske (dolžina kosov in obraba sta približek).
- Mehka senca na tleh ob vznožju ograje (na obeh straneh) ter pod drevesi in grmi. Je v isti mreži kot melj, zato ni novih klicev risanja.
- Vznožje ilovnatih in opečnih zidov je temno od vlage, ob nazobčanem robu je bleda sled soli. Da vlaga in sol ogrožata zidove v Hivi, navajata zapis o ohranjenosti Unesca (whc.unesco.org/document/163487) in članek doi.org/10.1108/S0196-1152(2012)0000020030; prebran je bil samo izvleček v iskalniku, strani nista bili dosegljivi. Višina (okoli 0,6 m) in barva pasu sta približek.
- Strehe hiš: ob notranjem robu zidca temnejše, sredina svetlejša.
- Krošnje: spodaj temnejše, zgoraj svetlejše.

**Ni narisano:** leseni žlebovi za vodo s streh (vira nismo našli). Potek, širine, višine, fizika, barvne vrednosti v `js/tracks/hiva.js` in skupne datoteke so nespremenjeni.

**Obremenitev** (`tools/obremenitev.mjs`, šest vzorcev, klici / tisoč oglišč): prej 208 / 599, 167 / 505, 187 / 480, 146 / 433, 167 / 511, 164 / 466; zdaj 208 / 616, 167 / 518, 187 / 497, 146 / 447, 167 / 523, 164 / 486 (meja v `perf.test.mjs` 215 / 662).

**Čas sličice na NIZKI proti `main`** (28. 12. 2026; stoječ avto, 480 × 270, sence, programsko risanje brez grafične kartice, izmenični zagoni, mediana 48 sličic, `main` = 82df0a97a, veja združena z njim; ms). Prejšnja tabela tega kroga (razlika do 1,3 %) je bila napačna: igri v obeh oknih sta med meritvijo v ozadju risali naprej in si delili procesor. Pri merjenju je zato treba zanko igre ustaviti.

| Kraj | `main` | Pred popravkom | `main` | S popravkom |
|---|---|---|---|---|
| 330 m | 49,4 | 68,4 (+38 %) | 49,1 | 48,6 (−1 %) |
| 900 m | 51,7 | 70,7 (+37 %) | 48,5 | 50,2 (+4 %) |
| 1500 m | 50,5 | 62,0 (+23 %) | 50,6 | 47,4 (−6 %) |
| 1950 m | 51,8 | 70,2 (+36 %) | 51,7 | 46,9 (−9 %) |
| 2700 m | 49,6 | 76,5 (+54 %) | 48,2 | 52,4 (+9 %; štirje teki 5 do 9 %) |

»Pred popravkom« je mediana 30 sličic. Na telefonu ni merjeno.

**Samo na NIZKI** (`LOD.tier === 0`; SREDNJA in VISOKA kot prej, slike na visoki nastavitvi so na petih krajih do pike enake):
- zidovi: vzorec se prebere enkrat namesto štirikrat, vlažno vznožje brez nazobčanega roba in brez soli;
- nanos ob robu ceste in mehke sence: brez teksture, s povprečno barvo tal; pod grmi in živo mejo mehkih senc ni;
- krošnje: grude z 12 oglišči namesto 42, listje se prebere enkrat, brez izrezanega roba; grmi in zelišča brez vzorca listja;
- tamariska s 4 metlicami namesto 8, zelišča s 3 blazinicami namesto 6, grmičevje pod obzidjem redkejše (trije grmi od petih, 1,2-krat širši);
- teksture proge brez anizotropnega filtriranja.

**Testi:** povezani 27/27 in `tests/hiva.test.js` 10/10. Od brskalniških je rdeč samo `world` (golden odtis; enako rdeč, z istimi skupinami mrež, je na osnovi te veje; posodobi ga `golden.yml`), izidi drugih so v oddaji na tabli.

### Krog 4: značaj kraja (28. 12. 2026)

**Kaj je drugače iz kamere za avtom:**
- Zemljen nasip ob zunanjem vznožju mestnega obzidja, po obrisu zidu iz OSM: visok okoli 1,5 do 3,2 m, širok do okoli 6,5 m, neenakomeren, s temnejšimi in svetlejšimi progami, kot jih spere dež. Pri cesti, vratih, poteh in hišah se izteče. Najbolj se vidi na 330 in 2400 m; na 2100 m ga ni, ker je zid tik ob cesti.
- Glinene peči za kruh (tandir) pri vratih 10 ilovnatih hiš.
- Shojena, svetlejša tla pred vrati hiš, ob pečeh temnejša od pepela. Ta sprememba je majhna.

**Viri** (brani samo povzetki v iskalniku, strani niso bile odprte): da obzidje stoji na visokem strmem zemljenem nasipu, turkestantravel.com (stran o obzidju Ičan Kale); da družine v Hivi pečejo v glinenih pečeh na prostem, euronews.com (23. 12. 2014, 9. 6. 2026) in aramcoworld.com (2015). **Približek:** višina in širina nasipa, katera hiša ima peč, velikost peči, oblika shojenih tal.

**Ni narisano:** ajvani pri navadnih hišah, namakalni jarki in grobovi na pobočju zidu (vir jih potrjuje samo drugje ali brez lege).

**Izvedba:** nasip in tla so v obstoječi mreži tal, peči v mreži hiš. Drevesa, grmi in zeli na nasipu stojijo na njem, vlažno vznožje zidu se začne nad njim. Potek, širine, višine ceste, fizika in skupne datoteke so nespremenjeni.

**Pohitritev VISOKE** (prej je bila proti `main` počasnejša za 26 do 76 %, večinoma že iz krogov 1 do 3):
- Tla se rišejo zadnja med neprosojnimi, zato se skriti del tal ne barva (slika je enaka); teksture proge so brez anizotropnega filtra, zid bere teksturo največ dvakrat namesto štirikrat.
- Rastline, ki stojijo dlje od ceste (drevesa 9 m, grmi 6 m, zeli 4 m), imajo preprostejšo obliko; grmov dlje kot 15 m od ceste je manj, so pa širši. Mehke senčice pod grmi so samo do 12 m od ceste.
- Skupine rastlin in kosi zidu so manjši, zato se riše manj tega, česar kamera ne vidi (samo VISOKA; na NIZKI bi bilo klicev preveč).
- **Cena v sliki:** oddaljene krošnje so nekoliko bolj oglate, tla v daljavi malo mehkejša.

**Čas sličice, klici in oglišča** (stoječ avto brez drugih avtov, kamera za avtom, 480 × 270, sence, programsko risanje, zanka igre ustavljena, vedno riše samo ena stran, izmenični zagoni: VISOKA 13, NIZKA 11, mediana; `main` = 1c313ed; na telefonu ni merjeno):

| Kraj | NIZKA `main` → zdaj, ms | Razlika | VISOKA `main` → zdaj, ms | Razlika | Klici NIZKA; VISOKA | Tisoč oglišč NIZKA; VISOKA |
|---|---|---|---|---|---|---|
| 0 m | 58,1 → 60,1 | +3,4 % | 75,9 → 79,2 | +4,3 % | 127 → 139; 143 → 173 | 522 → 431; 598 → 456 |
| 330 m | 53,5 → 52,4 | −2,1 % | 71,4 → 75,6 | +5,9 % | 94 → 111; 120 → 159 | 467 → 397; 535 → 464 |
| 900 m | 53,1 → 50,8 | −4,3 % | 75,5 → 76,4 | +1,2 % | 95 → 114; 120 → 150 | 473 → 369; 574 → 467 |
| 1240 m | 49,3 → 49,5 | +0,4 % | 68,6 → 72,6 | +5,8 % | 99 → 102; 117 → 133 | 398 → 318; 457 → 410 |
| 1500 m | 53,9 → 49,7 | −7,8 % | 74,3 → 73,7 | −0,8 % | 107 → 112; 134 → 140 | 453 → 306; 533 → 402 |
| 1950 m | 61,7 → 51,8 | −16,0 % | 79,7 → 71,5 | −10,3 % | 109 → 121; 138 → 153 | 434 → 357; 569 → 431 |
| 2100 m | 58,2 → 50,6 | −13,1 % | 69,6 → 69,7 | +0,1 % | 87 → 96; 114 → 133 | 381 → 292; 458 → 358 |
| 2400 m | 56,5 → 56,6 | +0,2 % | 74,8 → 78,4 | +4,8 % | 117 → 131; 137 → 178 | 504 → 480; 591 → 527 |
| 2700 m | 55,7 → 57,1 | +2,5 % | 75,3 → 78,4 | +4,1 % | 99 → 111; 117 → 137 | 423 → 385; 505 → 393 |

**Testi:** povezani 27/27, `tests/hiva.test.js` 10/10, `perf` pri Hivi zelen (največ 205 klicev, 474 tisoč oglišč). `world` je rdeč samo zaradi odtisa sveta (posodobi ga `golden.yml`). Drugi brskalniški izidi so v oddaji na tabli.

### Krog 5: materiali od blizu (28. 12. 2026)

**Kaj je drugače iz kamere za avtom:**
- Tla: v nižjih delih, kjer je zastajala voda, je skorja razpokana v mnogokotnike s svetlejšim, slanim robom; vmes ostane zbit melj. Najbolj se vidi ob cesti na 330, 1240 in 1500 m.
- Glineni zidovi: v ometu slama in drobne razpoke, zakrpana mesta; kjer je omet tanek, se vidijo posamezne opeke 40 × 10 cm.
- Ravne ilovnate strehe: razpoke, krpe in neenakomerni odtenki namesto enobarvne ploskve.
- Žgana opeka: večje razlike med opekami. Betonske ograje: drobne pore. Krošnje: manjši listi (6 do 13 cm), manj lis.

**Viri** (brani samo povzetki v iskalniku, strani niso bile odprte): takirji v delti Amu Darje so trdi in mnogokotno razpokani, slana skorja je debela 1 do 2 cm (Mitt. IAG BOKU 13, 99–116); omet iz blata in sesekljane slame na srednjeazijskih zemljenih stavbah (UCL, projekt Merv; **velja za Merv, ne posebej za Hivo**). **Približek:** da so prav ta tla ob progi razpokana, lega in velikost razpok (okoli 40 cm), lega krp in razpok na zidovih in strehah, pore v betonu.

**Izvedba:** vse je narisano v obstoječe teksture proge, brez novih branj teksture. Na SREDNJI in VISOKI imajo mehke senčice pod rastlinami in ob ograji svojo preprosto snov, za katero se sonce in senca ne računata; to prihrani okoli 2 ms in doda do 5 klicev. Potek, širine, višine, fizika in skupne datoteke so nespremenjeni.

**Čas sličice, `main` (593f2a6db) → zdaj** (stoječ avto brez drugih avtov, kamera za avtom, 480 × 270, sence, programsko risanje, izmenični zagoni, vedno riše samo ena stran, mediana 7 krogov, kjer je bilo zdaj več kot 5 % počasneje, pa 21; na telefonu ni merjeno):

| Suho | NIZKA, ms | SREDNJA, ms | VISOKA, ms | Klici na VISOKI |
|---|---|---|---|---|
| 0 m | 54,8 → 55,7 (+1,6 %) | 60,7 → 60,5 (−0,3 %) | 75,8 → 77,4 (+2,1 %) | 143 → 177 |
| 330 m | 52,8 → 54,2 (+2,7 %) | 57,3 → 57,4 (+0,2 %) | 73,3 → 75,6 (+3,1 %) | 119 → 164 |
| 900 m | 54,3 → 52,0 (−4,2 %) | 56,5 → 53,7 (−5,0 %) | 72,0 → 71,9 (−0,1 %) | 123 → 157 |
| 1240 m | 52,0 → 48,2 (−7,3 %) | 55,0 → 53,2 (−3,3 %) | 70,0 → 72,0 (+2,9 %) | 123 → 139 |
| 1500 m | 52,2 → 47,0 (−10,0 %) | 56,6 → 53,2 (−6,0 %) | 72,2 → 72,7 (+0,7 %) | 134 → 144 |
| 1950 m | 55,0 → 48,6 (−11,6 %) | 60,3 → 54,1 (−10,3 %) | 76,6 → 71,9 (−6,1 %) | 138 → 158 |
| 2100 m | 49,0 → 46,9 (−4,3 %) | 53,7 → 50,7 (−5,6 %) | 73,5 → 74,5 (+1,4 %) | 115 → 140 |
| 2400 m | 52,4 → 54,1 (+3,2 %) | 58,8 → 57,9 (−1,5 %) | 77,8 → 80,9 (+4,0 %) | 136 → 183 |
| 2700 m | 50,2 → 52,8 (+5,2 %) | 57,8 → 58,5 (+1,2 %) | 78,4 → 80,4 (+2,6 %) | 118 → 143 |

| Dež | NIZKA, ms | SREDNJA, ms | VISOKA, ms | Klici na VISOKI |
|---|---|---|---|---|
| 0 m | 56,9 → 59,5 (+4,6 %) | 59,7 → 59,6 (−0,2 %) | 78,2 → 78,7 (+0,6 %) | 138 → 173 |
| 330 m | 55,9 → 56,1 (+0,4 %) | 52,9 → 53,9 (+1,9 %) | 80,8 → 81,7 (+1,1 %) | 118 → 163 |
| 900 m | 54,9 → 52,7 (−4,0 %) | 50,6 → 49,4 (−2,4 %) | 80,5 → 78,9 (−2,0 %) | 112 → 142 |
| 1240 m | 53,4 → 50,4 (−5,6 %) | 51,8 → 51,1 (−1,4 %) | 79,4 → 82,1 (+3,4 %) | 125 → 142 |
| 1500 m | 52,8 → 49,1 (−7,0 %) | 55,5 → 52,9 (−4,7 %) | 77,7 → 79,2 (+1,9 %) | 124 → 136 |
| 1950 m | 58,8 → 51,3 (−12,8 %) | 60,2 → 54,3 (−9,8 %) | 84,9 → 77,2 (−9,1 %) | 133 → 150 |
| 2100 m | 51,3 → 49,5 (−3,5 %) | 52,8 → 49,4 (−6,4 %) | 76,3 → 76,5 (+0,3 %) | 118 → 143 |
| 2400 m | 53,8 → 55,1 (+2,4 %) | 55,2 → 55,2 (+0,0 %) | 77,7 → 78,8 (+1,4 %) | 126 → 168 |
| 2700 m | 54,9 → 56,8 (+3,5 %) | 57,8 → 58,8 (+1,7 %) | 76,5 → 76,9 (+0,5 %) | 121 → 146 |

**Testi:** povezani 27/27, `tests/hiva.test.js` 10/10, `perf` pri Hivi zelen (največ 205 klicev, 477 tisoč oglišč). `world` je rdeč samo zaradi odtisa sveta (posodobi ga `golden.yml`).

### Krog 6: druga primerjava z resničnostjo (28. 12. 2026)

| V resnici | V igri do zdaj | Popravek |
|---|---|---|
| Tamariska: rdečkasta stebla, pernato modrozeleno listje, drobni rožnati cvetovi, ohlapna rast | okrogel zelen grm z listi | tanke vejice z rdečkastim dnom, modrozelene, vsaka četrta z rožnato konico |
| Na poljih Horezma rasteta tudi kamelji trn in tamariska | enaka zelena kepa | kamelji trn iz drobnih vejic (oblika in barva **približek**) |
| Topol je ozek steber | razcefran obris | gladek steber (**približek**) |
| Mokra ilovica je temnejša, razpoke se v njej zaprejo | razpoke v dežju vidnejše kot na soncu, zidovi in hiše svetlejši od tal | tla do 17 % temnejša in brez razpok, zidovi in hiše 14 % temnejši in brez odboja sonca od tal (**približek**) |

**Še drugače iz kamere za avtom:** okrogle krošnje so osvetljene kot eno telo, murve in bresti manj rumeni. Senca murve, bresta in oljčice zunaj ceste pride iz preprostega okroglega telesa s 24 ploskvami; na NIZKI je bila prej kvadratna, tudi na `main`.

**Viri** (brani samo povzetki v iskalniku, strani niso bile odprte): tamariska: plants.ces.ncsu.edu, en.wikipedia.org (Tamarix ramosissima), gardenia.net; rastline horezmskih polj: magistrska naloga (Univerza v Algarveju, sapientia.ualg.pt) in opis ramsarskega mokrišča UZ1108. **Fotografij ni bilo mogoče primerjati**, ker omrežje seje zavrne Wikimedia Commons in Openverse.

**Ni potrjeno, zato ni narisano:** plinske cevi nad ulicami, pobeljena debla, obglavljene murve, jarki ob cesti (lega ni znana), ajvani na posameznih hišah, grobovi na pobočju. Minaret v zunanjem mestu (27 m levo od ceste pri 1951 m) je v OSM brez višine.

**Izvedba:** samo `js/world-hiva.js`; druga tekstura tal za dež, zamenjana pri polovični moči dežja. Potek, širine, višine, fizika in skupne datoteke so nespremenjeni.

**Čas sličice, `main` (35b6786d4) → zdaj** (stoječ avto brez drugih avtov, kamera za avtom, 480 × 270, sence, programsko risanje, izmenični zagoni, vedno riše samo ena stran, mediana 13 krogov, kjer je bilo zdaj več kot 5 % počasneje, pa 39; na telefonu ni merjeno):

| Suho | NIZKA, ms | SREDNJA, ms | VISOKA, ms | Klici na VISOKI |
|---|---|---|---|---|
| 0 m | 57,2 → 57,9 (+1,2 %) | 61,2 → 61,0 (−0,3 %) | 79,1 → 82,0 (+3,7 %) | 143 → 176 |
| 330 m | 54,5 → 54,3 (−0,4 %) | 54,6 → 55,3 (+1,3 %) | 76,1 → 79,9 (+5,0 %) | 119 → 162 |
| 900 m | 53,4 → 52,2 (−2,2 %) | 56,9 → 54,9 (−3,5 %) | 76,6 → 78,1 (+2,0 %) | 123 → 156 |
| 1240 m | 50,9 → 49,6 (−2,6 %) | 55,4 → 53,3 (−3,8 %) | 74,2 → 76,8 (+3,5 %) | 123 → 138 |
| 1500 m | 52,1 → 48,7 (−6,5 %) | 55,9 → 51,8 (−7,3 %) | 75,2 → 75,2 (+0,0 %) | 134 → 143 |
| 1950 m | 55,4 → 49,8 (−10,1 %) | 61,8 → 54,5 (−11,8 %) | 80,6 → 75,5 (−6,3 %) | 138 → 157 |
| 2100 m | 50,0 → 47,9 (−4,2 %) | 53,9 → 50,6 (−6,1 %) | 71,8 → 72,5 (+1,0 %) | 115 → 137 |
| 2400 m | 53,2 → 54,3 (+2,1 %) | 58,6 → 58,1 (−0,9 %) | 77,9 → 80,0 (+2,7 %) | 136 → 181 |
| 2700 m | 53,4 → 55,3 (+3,6 %) | 57,1 → 59,1 (+3,5 %) | 77,0 → 76,8 (−0,3 %) | 118 → 141 |

| Dež | NIZKA, ms | SREDNJA, ms | VISOKA, ms | Klici na VISOKI |
|---|---|---|---|---|
| 0 m | 57,3 → 59,5 (+3,8 %) | 59,3 → 59,1 (−0,3 %) | 82,4 → 84,0 (+1,9 %) | 138 → 172 |
| 330 m | 55,8 → 55,5 (−0,5 %) | 56,0 → 57,5 (+2,7 %) | 77,5 → 79,8 (+3,0 %) | 118 → 161 |
| 900 m | 53,3 → 51,5 (−3,4 %) | 52,7 → 52,4 (−0,6 %) | 78,8 → 77,5 (−1,6 %) | 112 → 141 |
| 1240 m | 53,8 → 52,2 (−3,0 %) | 54,4 → 52,5 (−3,5 %) | 76,2 → 78,7 (+3,3 %) | 125 → 141 |
| 1500 m | 54,9 → 51,6 (−6,0 %) | 55,5 → 53,3 (−4,0 %) | 74,8 → 74,7 (−0,1 %) | 124 → 135 |
| 1950 m | 58,0 → 51,4 (−11,4 %) | 62,0 → 54,5 (−12,1 %) | 84,8 → 76,8 (−9,4 %) | 133 → 149 |
| 2100 m | 51,4 → 49,6 (−3,5 %) | 54,5 → 52,0 (−4,6 %) | 74,0 → 74,7 (+0,9 %) | 118 → 140 |
| 2400 m | 52,0 → 52,9 (+1,7 %) | 60,2 → 58,2 (−3,3 %) | 80,5 → 80,9 (+0,5 %) | 126 → 166 |
| 2700 m | 54,7 → 56,7 (+3,7 %) | 58,4 → 59,8 (+2,4 %) | 82,1 → 83,2 (+1,3 %) | 121 → 144 |

**Testi:** povezani 27/27, `tests/hiva.test.js` 10/10, `perf` pri Hivi zelen (največ 205 klicev, 495 tisoč oglišč). `world` je rdeč samo zaradi odtisa sveta (posodobi ga `golden.yml`).

### Krog 7: deset najšibkejših mest (28. 12. 2026)

Mesta so izbrana s slikami kamere za avtom na vsakih 100 m (suho) in 150 m (dež). Novih virov v tem krogu ni: vse oblike in barve popravkov so **približek**, lega poti, zelenic, parkov, streh in ribnika je iz OSM kot prej.

| Mesto (razdalja od starta) | Kaj je motilo | Popravek |
|---|---|---|
| 1. Grmi (0, 900, 2500, 2800 m) | od blizu videti kot bodičaste rozete | okrogla, neenakomerna kepa pernatih šopov, iz nje nekaj tankih poganjkov |
| 2. Krošnje (900, 1300 m) | temen, žagast spodnji rob | spodnji del vsakega šopa je stisnjen pod krošnjo, zato nima več zob |
| 3. Velike strehe (600, 800, 1650 do 1800 m) | prazna enobarvna ploskev | lise v ilovici, izhod na streho, nekaj kratkih dimnikov (splošna oblika, lega ni iz vira) |
| 4. Nadstreški v parkih (2500, 2800 m) | svetleče bela plošča | prašna valovita pločevina na okviru |
| 5. Temni madeži na odprtih tleh (700, 1350 m) | senca ob vznožju dreves, ki jih skupno redčenje ne posadi | sence brez drevesa ni več |
| 6. Pešpoti (900, 1300, 1700 m) | oster, lomljen in presvetel trak | zaobljeni zavoji, neenakomerna širina, mehak rob, bolj zemeljska barva |
| 7. Zelenice (200, 550, 700 m) | gladka svetlozelena lisa | lisasta, bolj suha trava s šopi |
| 8. Gola tla (1450 do 2350 m) | prazna ravnina | redke skupine kameljega trna in nizke tamariske, vmes gola ilovica |
| 9. Topoli (900, 2200, 2500 m) | razmaknjeni šopi, nagnjen obris | ožji, sklenjen steber |
| 10. Ribnik (600 m) | oster rob med vodo in suhimi tlemi | temen, moker pas brega, ki po približno 2,5 m zbledi |

**Izvedba:** `js/world-hiva.js` in `js/world-realizem15-hiva.js`. Potek, širine, višine, fizika in skupne datoteke so nespremenjeni.

**Čas sličice, `main` (35b6786d4) → zdaj** (merjeno enako kot v krogu 6):

| Suho | NIZKA, ms | SREDNJA, ms | VISOKA, ms | Klici na VISOKI |
|---|---|---|---|---|
| 0 m | 56,9 → 57,0 (+0,2 %) | 63,7 → 64,8 (+1,7 %) | 84,9 → 87,5 (+3,1 %) | 143 → 173 |
| 330 m | 54,1 → 52,7 (−2,6 %) | 59,0 → 61,9 (+4,9 %) | 83,0 → 86,0 (+3,6 %) | 119 → 159 |
| 900 m | 53,8 → 50,5 (−6,1 %) | 62,7 → 62,4 (−0,5 %) | 86,2 → 84,7 (−1,7 %) | 123 → 153 |
| 1240 m | 50,5 → 48,3 (−4,4 %) | 59,2 → 61,8 (+4,4 %) | 80,7 → 84,0 (+4,1 %) | 123 → 138 |
| 1500 m | 52,3 → 50,2 (−4,0 %) | 59,5 → 59,4 (−0,2 %) | 84,7 → 83,6 (−1,3 %) | 134 → 151 |
| 1650 m | 50,4 → 50,7 (+0,6 %) | 56,0 → 61,2 (+9,3 %) | 77,2 → 83,8 (+8,5 %) | 143 → 164 |
| 1950 m | 57,3 → 52,8 (−7,9 %) | 64,1 → 61,5 (−4,1 %) | 89,5 → 85,6 (−4,4 %) | 138 → 165 |
| 2100 m | 49,8 → 48,7 (−2,2 %) | 56,2 → 56,8 (+1,1 %) | 78,7 → 80,3 (+2,0 %) | 115 → 147 |
| 2400 m | 53,9 → 53,5 (−0,7 %) | 60,6 → 61,3 (+1,2 %) | 85,5 → 86,1 (+0,7 %) | 136 → 178 |
| 2500 m | 55,5 → 57,2 (+3,1 %) | 60,2 → 66,0 (+9,6 %) | 85,6 → 91,2 (+6,5 %) | 131 → 177 |
| 2550 m | 53,3 → 52,6 (−1,3 %) | 58,9 → 63,6 (+8,0 %) | 82,9 → 87,9 (+6,0 %) | 130 → 174 |
| 2700 m | 53,1 → 52,1 (−1,9 %) | 59,9 → 57,8 (−3,5 %) | 82,6 → 78,8 (−4,6 %) | 118 → 137 |
| 2800 m | 52,8 → 53,6 (+1,5 %) | 64,2 → 65,7 (+2,3 %) | 82,5 → 84,7 (+2,7 %) | 120 → 154 |
| 2900 m | 54,4 → 58,2 (+7,0 %) | 63,3 → 68,6 (+8,4 %) | 84,8 → 88,8 (+4,7 %) | 128 → 173 |

| Dež | NIZKA, ms | SREDNJA, ms | VISOKA, ms | Klici na VISOKI |
|---|---|---|---|---|
| 0 m | 58,0 → 57,8 (−0,3 %) | 62,4 → 60,7 (−2,7 %) | 86,0 → 84,7 (−1,5 %) | 138 → 169 |
| 330 m | 55,4 → 54,9 (−0,9 %) | 59,7 → 61,2 (+2,5 %) | 82,1 → 86,1 (+4,9 %) | 118 → 160 |
| 900 m | 55,3 → 53,5 (−3,3 %) | 59,6 → 57,5 (−3,5 %) | 81,3 → 79,6 (−2,1 %) | 112 → 137 |
| 1240 m | 54,3 → 51,9 (−4,4 %) | 58,5 → 59,6 (+1,9 %) | 76,1 → 79,9 (+5,0 %) | 125 → 141 |
| 1500 m | 54,9 → 53,6 (−2,4 %) | 61,6 → 60,4 (−1,9 %) | 78,1 → 80,4 (+2,9 %) | 124 → 143 |
| 1650 m | 52,8 → 52,4 (−0,8 %) | 56,1 → 61,2 (+9,1 %) | 72,4 → 79,9 (+10,4 %) | 139 → 165 |
| 1950 m | 58,6 → 54,0 (−7,8 %) | 63,0 → 57,5 (−8,7 %) | 82,9 → 79,1 (−4,6 %) | 133 → 156 |
| 2100 m | 52,7 → 52,0 (−1,3 %) | 55,9 → 56,3 (+0,7 %) | 76,6 → 78,0 (+1,8 %) | 118 → 150 |
| 2400 m | 54,4 → 53,6 (−1,5 %) | 58,6 → 56,8 (−3,1 %) | 81,3 → 80,3 (−1,2 %) | 126 → 163 |
| 2500 m | 57,6 → 59,3 (+3,0 %) | 62,2 → 66,3 (+6,6 %) | 80,7 → 86,3 (+6,9 %) | 132 → 178 |
| 2550 m | 55,3 → 55,6 (+0,5 %) | 59,9 → 63,2 (+5,5 %) | 80,3 → 84,7 (+5,5 %) | 132 → 176 |
| 2700 m | 57,2 → 56,2 (−1,7 %) | 59,4 → 56,8 (−4,4 %) | 80,3 → 76,9 (−4,2 %) | 121 → 140 |
| 2800 m | 57,6 → 59,7 (+3,6 %) | 61,0 → 61,7 (+1,1 %) | 79,5 → 80,4 (+1,1 %) | 120 → 154 |
| 2900 m | 60,1 → 60,5 (+0,7 %) | 62,4 → 66,5 (+6,6 %) | 83,8 → 88,5 (+5,6 %) | 129 → 174 |

Najvišja posamezna vrednost je +10,4 % (VISOKA, 1650 m, dež); ponovitvi tega mesta s 75 krogi sta dali +8,9 % in +7,8 %. Na SREDNJI je najslabše mesto +9,6 % (2500 m, suho), na NIZKI +7,0 % (2900 m, suho). Prejšnja tabela tega kroga je imela samo devet mest; pri 1650, 2500, 2550, 2800 in 2900 m, ki takrat niso bila izmerjena, je bila koda f5f5dde7a čez mejo ~10 % (najslabše 2900 m, +18,2 %, SREDNJA, suho). Zato so bile dodane pocenitve: tla pod zelenicami se ne senčijo več dvakrat, tla več kot 30 m od ceste so iz večjih kosov, oddaljene tamariske imajo manj oglišč in preprostejšo senco, grmov daleč od ceste je malo manj. Nadstrešek pri 2500 m ima spet senco strehe.

Na SREDNJI v suhem je izmerjenih še dvajset mest: 100 m −2,7 %, 200 m +4,0 %, 300 m +4,8 %, 400 m +8,0 %, 500 m +1,2 %, 600 m +2,0 %, 700 m +0,5 %, 800 m +6,6 %, 1000 m −6,1 %, 1100 m +3,1 %, 1300 m +3,7 %, 1400 m −1,7 %, 1600 m +7,6 %, 1700 m +1,0 %, 1800 m +5,6 %, 1900 m −1,1 %, 2000 m −0,5 %, 2200 m −5,5 %, 2300 m −4,2 %, 2600 m +3,3 %.

**Testi pred pocenitvijo spodaj:** povezani 27/27, `tests/hiva.test.js` 10/10, `perf` pri Hivi zelen (največ 205 klicev, 501 tisoč oglišč). `world` je rdeč samo zaradi odtisa sveta (posodobi ga `golden.yml`).

**Pocenitev mest 1650 in 2500 m (28. 12., po združitvi z `main` 88f007878).** Pred njo je bilo v kombinaciji »Normalno« + cenejše sence 1650 m v dežju +12,0 % in 2500 m v suhem +10,6 %. Čas je tu odvisen predvsem od oglišč, ne od klicev. Zato so na SREDNJI in VISOKI drevesa in grmi v manjših kosih (64/84 m namesto 90/120 m), hiše v kosih po 140 m namesto 250 m, zidovi v celicah po ~75 m namesto ~110 m; lise na velikih strehah imajo redkejšo mrežo. Na VISOKI je na obeh mestih oglišč ~440 do 460 tisoč (prej ~510 do 540, `main` ~560 do 600), klicev 142 do 168 (`main` 107 do 130). Lega, oblike in barve so iste; lise na strehah so malenkost mehkejše. Slike pred in po: veja `slike/hiva-2712`, `krog7-hitrost-*`.

**Čas sličice, `main` (88f007878) → zdaj** (480 × 270, kamera za avtom, oddaljenost 1,4, mediana izmeničnih zagonov, riše ena stran naenkrat; 17 krogov na VISOKI, 11 drugje):

| Stopnja, vreme, mesto | Polne sence, ms | »Normalno«, ms | Cenejše sence, ms | »Normalno« + cenejše, ms |
|---|---|---|---|---|
| VISOKA, suho, 1650 m | 64,2 → 66,7 (+3,9 %) | 48,9 → 50,9 (+4,1 %) | 47,6 → 48,2 (+1,3 %) | 39,5 → 39,7 (+0,5 %) |
| VISOKA, suho, 2500 m | 72,9 → 74,8 (+2,6 %) | 55,2 → 56,6 (+2,5 %) | 50,0 → 51,3 (+2,6 %) | 43,9 → 44,5 (+1,4 %)* |
| VISOKA, dež, 1650 m | 66,8 → 68,6 (+2,7 %)* | 48,1 → 48,8 (+1,5 %) | 46,2 → 46,3 (+0,2 %) | 42,3 → 43,7 (+3,3 %)* |
| VISOKA, dež, 2500 m | 73,7 → 69,5 (−5,7 %) | 56,0 → 57,6 (+2,9 %) | 51,2 → 53,1 (+3,7 %) | 45,4 → 47,3 (+4,2 %)* |
| SREDNJA, suho, 1650 m | 65,1 → 66,0 (+1,4 %)* | 49,0 → 49,5 (+1,0 %) | 44,9 → 46,0 (+2,4 %) | 37,0 → 37,8 (+2,2 %) |
| SREDNJA, suho, 2500 m | 72,6 → 72,8 (+0,3 %) | 49,9 → 50,8 (+1,8 %) | 47,6 → 49,0 (+2,9 %) | 37,3 → 39,5 (+5,9 %) |
| SREDNJA, dež, 1650 m | 63,7 → 65,0 (+2,0 %) | 49,6 → 47,7 (−3,8 %) | 46,4 → 47,2 (+1,7 %) | 38,6 → 39,4 (+2,1 %) |
| SREDNJA, dež, 2500 m | 73,3 → 74,7 (+1,9 %) | 56,2 → 58,2 (+3,6 %)* | 50,2 → 50,8 (+1,2 %) | 44,6 → 45,1 (+1,1 %)* |
| NIZKA, suho, 1650 m | 63,1 → 62,6 (−0,8 %) | 47,4 → 47,3 (−0,2 %) | 42,1 → 42,9 (+1,9 %) | 33,1 → 33,6 (+1,5 %) |
| NIZKA, suho, 2500 m | 65,2 → 62,8 (−3,7 %) | 49,3 → 49,2 (−0,2 %) | 46,9 → 49,6 (+5,8 %)* | 38,0 → 38,8 (+2,1 %) |
| NIZKA, dež, 1650 m | 58,6 → 57,4 (−2,0 %) | 46,5 → 46,4 (−0,2 %) | 43,4 → 41,9 (−3,5 %) | 36,4 → 35,8 (−1,6 %) |
| NIZKA, dež, 2500 m | 66,2 → 69,6 (+5,1 %) | 50,5 → 52,6 (+4,2 %) | 44,9 → 44,9 (+0,0 %) | 38,7 → 36,6 (−5,4 %) |

\* Ponovljeno z 41 krogi in vpisana je ponovitev. V prvem krogu so izstopale: VISOKA, dež, 1650 m, polne +14,6 %; SREDNJA, dež, 2500 m, »Normalno« +14,1 % in kombinacija +8,9 %; NIZKA, suho, 2500 m, cenejše +14,1 %; SREDNJA, suho, 1650 m, polne +9,1 %. Šum posamezne meritve z malo krogi je do ~10 odstotnih točk.

Cela proga na 100 m (VISOKA, kombinacija, 7 krogov): v dežju največ +9,2 % (2500 m; z 41 krogi +4,2 %). V suhem so bila nad +10 % tri mesta, z 41 krogi pa: 300 m +13,5 → +4,0 %, 600 m +10,5 → −0,7 %, 2100 m +12,9 → −3,6 %; ponovljena še 200 m +2,2 % in 1600 m +2,1 %. Drugje največ +8,2 % (1300 m).

**Testi po pocenitvi:** povezani 27/27, `tests/hiva.test.js` 10/10, `tests/table.test.js`, `perf` (171 klicev, 438 tisoč oglišč), `cesta`, `ograje`, `znamenitost-asfalt` in `nalozi-podatke` zeleni. `world` je rdeč samo zaradi odtisa sveta (posodobi ga `golden.yml`).

### Senčilo zidov hiš: branje teksture pred pogojem (K1254, 29. 12. 2026)

V senčilu `hvWall` (SREDNJA in VISOKA, `js/world-hiva.js`) je bilo drugo branje teksture strehe znotraj pogoja `hu` (streha ali zid). Pogoj se spreminja znotraj trikotnika (7089 od 58.609 trikotnikov ima med oglišči različno vrednost), zato raven pomanjšane slike tam ni določena. Branje je zdaj pred pogojem, izračun je isti. NIZKA ima svoje senčilo in je nespremenjena.

- **Videz** (600, 1650, 2500 in 2900 m, suho in dež, poletje in zima, WebGL 2 in prisiljen WebGL 1): enako do točke, razen VISOKA pri 2500 m, kjer se razlikuje do 72 od 518.400 barvnih vrednosti, največ za 11 od 255. Napak WebGL in prevajanja senčil ni.
- **Čas sličice** (480 × 270, 15 parov, mediana): SREDNJA −3,6 do +2,3 %, VISOKA −0,6 do +2,4 %, SREDNJA s cenejšimi sencami −15,5 do +3,3 % (−15,5 % je šum). Največ 282 klicev in 485 tisoč oglišč.
- **Ostaja:** prvo branje izbere koordinato s pogojem (`hu ? hvP.xz : hq`), zato je raven na meji med streho in zidom še lahko napačna. Podobno je na NIZKI.
- **Vzmetenje** (`PROGE=hiva:sand`): 31 od 37, enako na osnovi in na veji. Preizkus vožnje ob cesti na Hivi ne najde dovolj dolgega odseka mehkih tal.

### Krog P18, 1. krog: zima, slana siva tla, krošnje ob cesti (1. 1. 2027)

Spremenjena je samo proga Hiva (`js/world-hiva.js`, ena vrstica v `js/world-realizem15-hiva.js`). Potek, širina in oprijem ceste ter fizika so enaki.

| Kaj | V resnici | Prej | Zdaj |
|---|---|---|---|
| Zima, tla | januar v povprečju −5 °C (najnižje −32 °C) [13]; okoli 6 dni s padavinami in 9 mm v januarju, lahko kot sneg [14]; v bližnjem Nukusu sneži okoli 4 dni v januarju [15] | poletna tla in zeleno listje tudi pozimi, sneg samo na grmih | tanek, raztrgan sneg na tleh, ravnih strehah in ob vznožju zidov, vmes vlažna ilovica; med sneženjem pokrije vse |
| Zima, ceste | – | asfalt s prašnim robom | splužena cesta s sivo brozgo ob robu; na stranskih cestah shojen sneg s kolesnicama, pločniki shojeni brez kolesnic |
| Zima, rastline | topol, murva, brest, oljčica, tamariska in kamelji trn so listopadni (splošno znano) | krošnje z listjem | gole veje iz iste oblike krošnje, s svojo senco; spomladi se listje vrne |
| Tla poleti | vrhnja plast večinoma močno slana, humusa povprečno 0,75 % [16]; meljasta ilovica [10] | rumena kot pesek | sivorjav melj z bledimi lisami soli; bankina, prah ob asfaltu, poti in glineni zidovi so usklajeni |
| Krošnje ob cesti | – | oglate krogle z ravnim spodnjim robom | spodnji rob se redči v šope listja; polna oblika do 20 m od ceste na VISOKI, do 9 m na SREDNJI; zelena manj limonasta, oljčica in kamelji trn bolj siva |

**Viri dejstev** (samo številke; prebrani so bili povzetki iskalnika, ne cele strani): [13] invest.gov.uz (pokrajina Horezm); [14] weather2travel.com/uzbekistan/khiva/january; [15] weather-atlas.com (Hiva, Nukus); [16] »Soils and Soil Ecology in Khorezm«, doi.org/10.1007/978-94-007-1963-7_3.

**Približki brez vira:** debelina, trajanje in delež snežne odeje (pokritih ~70 % tal), brozga in kolesnice, odtenek tal in lis soli, odtenki listja, razpored vej.

**Popravek ob pregledu:** sneg na NIZKI je bil breskov (na sliki približno 237, 231, 217), zdaj je nevtralno bel (230, 230, 222).

**Pregled slik** (900, 1650 in 2500 m, kamera za avtom): poletje podnevi na vseh treh stopnjah; na VISOKI še jutro, večer, noč, dež, zima in sneženje; na NIZKI še zima. Napak strani ni. Zjutraj so tla rahlo vijoličasta, enako tudi asfalt (skupna jutranja svetloba). **Stara napaka, ni popravljena:** pri 2500 m na VISOKI desno ob nadstrešku manjka veliko drevo, njegova mehka senca pa je na tleh; enako je na osnovi.

**Slike prej/potem:** veja `slike/hiva-P18-0101`, `<pogoj>-<metri>-prej.jpg` in `-potem.jpg`.

**Manjka:** čas slike, klici in oglišča (meritev teče); golden vrednosti za Hivo se spremenijo in niso osvežene (osveži jih `golden.yml`).
