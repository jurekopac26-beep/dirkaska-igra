# Ella, Šrilanka (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `ella` (`js/tracks/ella.js`)

Cesta A23 v gričevju province Uva na jugovzhodu Šrilanke, v pravem merilu: od zaselka Pattiyakumbura v dolini skozi gozd na pobočjih pod goro Ella Rock, čez dva potoka (drugi teče s slapa Kital Ella) in po treh serpentinah do mesta Ella. Proga se začne na 681 m (6,8544° N, 81,0595° E) in se konča v Elli na 992 m (6,8712° N, 81,0494° E): 3,95 km, 322 m vzpona in 12 m spusta, največ ~12 % strmine. Za ciljem je ~260 m ceste (čez križišče s cesto proti Passari) za mesta avtov po dirki. Vozi se **po levi** (`leftHand`: promet se drži leve, tako kot v Šrilanki). Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (kot na Bâlei in Dadèsu):

- **Dirka**: 21 tekmecev (v meniju *Opponents* od 0 do največ 60, `maxRivals`: za ciljem je le ~260 m ceste), leteči start kot na vseh odprtih cestah, ena vožnja do Elle. Pod mestom so prevoženi kilometri in nadmorska višina. Po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 2:11, srebrna 2:17, bronasta 2:28, v dežju 2:24 / 2:31 / 2:42; zlato je čas relijskega avta na avtopilotu, kot na Vršiču).
- **Promet**: dvoboj z enim tekmecem po odprti cesti, promet vozi po levi. Na cesti so avtobusi in motoristi, osebni avtomobili in kombiji, tovornjaki z blagom in čajem, ob cesti redki kolesarji.
- **Policija**: beg pred policijo (pregon se začne že na štartu, pobegneš čez cilj). Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Elle v …«.
- **Ovinki**: igra šteje serpentine od spodaj (Serpentina 1–3). Prva (170°) je tik nad mostom čez potok s slapa Kital Ella, druga je najožja (225°, polmer ~8 m), tretja (187°) je tik pod mestom. Ostra ovinka sta še pod goro Ella Rock (138°) in na vstopu v Ello (132°). V serpentinah so table s črnimi puščicami na rumenem. Pod uro se izpišejo kraji z višino: Pattiyakumbura · 686 m, Ella Rock, Serpentina 1 · 883 m, Serpentina 2 · 928 m, Serpentina 3 · 967 m in Ella · 992 m. Komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (vsakih 5 m, rahlo zglajena), konice serpentin so odprte na polmer najmanj 7 m, kraki ostanejo najmanj 15 m narazen (kot so v resnici). V igri je cesta široka 9 m. Višine so iz višinskega modela Copernicus DEM GLO-30 (brez krošenj gozda). Profil je tisti, ki je modelu najbližji: navzgor največ 12 %, navzdol največ 4 %, v konicah serpentin ~6 % (položneje, kot so zgrajene). Grba modela pod gozdom na 1,1 km je izpuščena.
- **Izletna cona, podrobno** (izmerjeno 2. 12. 2026; merilo v `docs/proge-po-drzavah.md`, »Izletna cona«; kratka vrstica z orodjem `tools/izletna-cona.js` spodaj meri celo progo 4,42 km na ~2 m, zato 22 %): pregrada do 3 m od roba asfalta je na **19,6 %** dolžine dirke (3,95 km), na obeh straneh hkrati 0,9 %; pravilo je izpolnjeno. V igri (meja, ob kateri se avto ustavi, `T.bl`/`T.br` manj polovica širine asfalta, na vsakih 5 m) bliže od 3,0 m ni nikjer: na 19,6 % je meja točno pri 3,0 m (levo 11,4 %, desno 9,1 %, v odsekih po 15–125 m, največ na startu, pod goro Ella Rock in v serpentinah), na 26 % je pod 3,5 m, povprečno 8,2 m levo in 8,1 m desno, največ 10,5 m. Najširši je tretji kilometer (povprečno 9,7 / 9,1 m), ožja prvi (8,2 / 8,1 m), drugi in zadnji (7,4–7,8 m). Po OpenStreetMap (podatki proge iz `tools/proga-podatki.py`, prava cesta z dvema pasovoma ~7 m): do 3 m od roba so 1,0 % dolžine štiri hiše (desno pri ~2,65 km in ~2,85–2,87 km, levo stanovanjski blok pri ~2,94 km) in 1,0 % dva mostova (1522–1546 m in 2892–2909 m), skupaj ~2 %; ograj, zidov in pečin OSM ob cesti nima vrisanih (do 30 oz. 300 m), zato je to spodnja meja. Višine terena: Copernicus DEM GLO-30.

Okolica (gradi jo svoj graditelj `buildElla` v `js/world-ella.js`; teren s pomožnimi funkcijami Vršiča in Los Caracoles, kot na Dadèsu; zidovi med kraki serpentin kot na prelazih, kopija v svoji datoteki, `js/world-prelaz.js` ostane nespremenjen):

- **Gričevje Uve**: svetlo, vlažno jutro, sonce z vzhod-jugovzhoda, rahla modrozelena meglica nad dolinami. Travnata pobočja s posameznimi drevesi, temna tla gorskega gozda v grapah, majhna polja, vrtovi z arekovimi in kitulovimi palmami ter bananovci ob hišah, svetlozeleni čajni vrtovi v vrstah. Rdeča laterna zemlja ob robu ceste, v usekih in na dvoriščih, sivi gnajs na golih stenah. Raba tal je iz ESA WorldCover 2021 in OpenStreetMap (čajni vrtovi, polja, gozd, zelenice), barve so po rabi tal in naklonu.
- **Potoki**: 16 potokov iz OpenStreetMap v svojih grapah; kjer padajo strmo, se belo penijo (kot slap Kital Ella). Pod cesto tečejo skozi prepuste z betonskimi čeli, pod dvema mostovoma z ograjo. Na mostu pri ~1,3 km stoji ograja tik ob robu asfalta, kot na ozkih mostovih ceste A23. Ob bregovih je grmičevje.
- **Cesta**: bela robna in sredinska črta, ob robu odtočni jarek in pas rdeče zemlje. Kjer teren pada, so podporni zidovi iz kamna, na prepadih in okoli ovinkov pa nizki črno-beli parapeti.
- **Hiše**: obrisi 556 stavb iz OpenStreetMap do 300 m od ceste: ometane hiše v pastelnih barvah pod štirikapnimi strehami iz sivih valovitih plošč, opeke ali pločevine (deleži po popisu 2024), spredaj veranda. V resnici so med njimi gostišča, hoteli in trgovine, v igri so generične, brez imen in napisov. Ob cesti so avtobusne postaje z nadstreški (7, OpenStreetMap), stojnice, razgledišče z ljudmi in parkirišča, na cilju parkirane trikolesne rikše.
- **Obzorje**: onstran pasu ob cesti je pravi teren ~10 km naokoli (Copernicus DEM, mreža 250 m): gozdnati griči, skalne stene in nižina daleč spodaj.
- **Dirka**: start z lučmi pod portalom START, portali kontrolnih točk z višino, cilj FINISH s tablo ELLA in višino, transparent ELLA · UVA · A23 · 3 HAIRPINS (samo zemljepisna imena in splošne besede), table krajev (Ella, Wellawaya, Bandarawela, Passara, Ella Rock), VIEWPOINT, DANGEROUS BENDS, SLOW. Gledalcev je malo (redarji in redke mirne skupine ob startu, cilju, kontrolnih točkah in v dveh serpentinah, nekaj ljudi na razgledišču).
- **Živali**: makaki, vodni bivoli in čaplje ob cesti, majhna obcestna svetišča (`zivali`).
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model) in splošnem poznavanju kraja, brez Google Maps, Google Earth ali Street View. Od 26. 12. 2026 je primerjan s fotografijami z odprto licenco z Wikimedia Commons (samo za primerjavo barv in oblik; nobena ni v igri).
- **Dodelava** (`docs/proge/ella-dodelava.md`): čajni vrtovi v vrstah grmov po plastnicah samo na poligonih OSM (`crop=tea`, 250–650 m od ceste pri prvi serpentini), ob cesti jih ni. Nove zanimivosti s komentarjem: razgledišče, gozd Meegollegama, most čez potok, stojnica ob cesti, polja v soteski, svetišče ob cesti.
- **Prelet in zvok** (dodelava, PR #1631): pred dirko prelet proge z napisi pri razgledišču, gozdu Meegollegama, gori Ella Rock, poljih v soteski in serpentinah pod Ello. Zvoki okolja poznajo kraj (6,85° N, 681 m), zato zvenijo tropsko. Senca oblakov je malo temnejša (popoldanski kumulusi monsuna).
- **Dan dirke** (`js/world-ella-dan.js`, jure.kopac26, PR #1631): cesta je za vzpon zaprta. Na ustju stranske ceste stoji rumeno pobarvana železna zapora s policistom v kaki uniformi. Ob cesti so redarji z zastavicami, na startu in cilju šotor, bel reševalni kombi, pik-ap in tuk-tuki za startom ter stožci. Vse to stoji za črto ograje in ni ovira za trke. Po virih (Wikipedia, »2024 Fox Hill Supercross race crash«; Daily FT o vzponih v Nuwara Eliyi; Wikipedia, »Sri Lanka Police«) imajo dirke redarje z rumenimi zastavami, varnostne ograje pred gledalci in prazen pas do ceste. Gumijastih sten in vreč s peskom ni (kritiki so jih pogrešali). Možnost `?ellaDan=a|b|c|0` (privzeto b, Matejeva odločitev 9. 12.: kupi gum na zunanji strani serpentin in trak na kolih pred gledalci; a, ograje, je najbližje virom), slike v `docs/slike/ella-dan-dirke/`, odločitev `ella-dan-dirke`.
- **Po OpenStreetMap, 21. 12. 2026** (jure.kopac26, veja `dodelava/ella-resnica`): stranske ceste so zdaj tri (3239 m desno, široka 4,8 m; 3576 m levo, 4,5 m; 3742 m levo, 7,6 m, narisanih 38 m), samo za videz, z zapornimi stebrički na ustju. Na njihovem asfaltu ni več šopov trave in zaplat zemlje. Dodana so svetišče ob cesti in tri druge točke na pravih legah. Polja imajo rdečkasto zemljo in posevke v vrstah.
- **Popravek po popisu, 23. 12. 2026** (jure.kopac26, `proge/ella-riohondo-popis-2312`): 286 celic polja in 203 celice trate (po 16 m) niso več gozd, ker OSM tam riše polje oziroma travo, krošnje pa so pod 2 m. Postaje so bile v `stops` po metrih izvorne črte, zdaj so po metrih proge v igri: 2652,6 L, 2681,5 L, 4099,1 D, 4115,1 D, 4145,1 D, 4147,1 D, 4211,0 L (največ 1,4 m od neodvisne projekcije). Os, višine in širina so enake.
- **Napake v risanju, 23. 12. 2026** (jure.kopac26, `proge/ella-realizem-2312`, slika `docs/slike/dodelava/ella-realizem-pred-po.webp`): tla hiše so bila v višini najnižjega vogala, zato je breg pri strmih parcelah prebil streho. Zdaj ima taka hiša višji podzidek, pri podzidku nad 3,6 m pa je razdeljena v dve do štiri terase s svojimi tlemi in streho (241 od 470 hiš spremenjenih, 80 v terasah, 54 spremenjenih do 75 m od ceste). Tlorisi (OSM) in trki so enaki; višina tal in terase so **ocena**, OSM jih nima (vprašanje `ella-hise-strmina`). Stopnice pri 3894–3900 m D ne segajo več do 0,65 m na asfalt. Robni stebrički v kotanjah (najbolj 3940 m D, 0,51 m) ne lebdijo več.
- **Hiše na strmini, odločitev B, 23. 12. 2026** (jure.kopac26, `dodelava/ella-odgovori-2312`, vprašanje `ella-hise-strmina`): 10 hiš, ki so imele podstavek nad 5 m, stoji na betonskih stebrih s ploščo in temelji (slika `docs/slike/dodelava/ella-stebri-pred-po.webp`, posneta s prosto kamero; po neodvisnem pregledu 23. 12. se te hiše vidijo tudi s kamere za avtom: najbolje na 3630–3690 m desno, hiša pri 3678 m, 22 m od osi, manj na 3210, 3530, 3850–3910 in 3970–3990 m). Druge hiše na strmini imajo zidan podstavek do tal po vsem obodu, do 75 m od ceste narisan kamen za kamnom (slika `docs/slike/dodelava/ella-podstavki-pred-po.webp`, 3240 in 3880 m). Tlorisi, višine tal, trki in vožnja so enaki. Videz stebrov in zidu je **ocena**, OSM ga nima.
- **Nizki deli hiš na strmini, odločitev B, 23. 12. 2026** (jure.kopac26, `popravek/sosnova-ella-videz-2312`, vprašanje `ella-nizki-stebri`, slika `docs/slike/dodelava/ella-nizki-stebri-pred-po.webp`): pri desetih hišah na stebrih stojijo deli s tlemi do 5 m nad najnižjo točko na zidanem podstavku, deli nad 5 m ostanejo na stebrih. Zid je dobilo 6 delov štirih hiš (metri osi): 2208 m D, 2346 m D (dva dela), 2778 m L (dva dela) in 3858 m L. Hiša pri 2778 m ima dele tik pod in tik nad mejo (4,8 do 5,1 m), zato se pri njej zid in stebri menjujejo. S kamere za avtom se sprememba dobro vidi pri 3858 m (km 3,62–3,65 od starta). Tlorisi, višine tal, trki in vožnja so enaki. Videz je **ocena**, vira ni.
- **Krošnje nad cesto, 23. 12. 2026** (jure.kopac26, `popravek/sosnova-ella-videz-2312`, slika `docs/slike/dodelava/ella-krosnja-pred-po.webp`): krošnja listavca pri km 3,37 od starta (km 3,57 od začetka osi) levo je segala 1,3 m čez rob asfalta in zakrila robno črto in ovinek. Meritev krošnja–rob je našla 8 krošenj nad asfaltom in 2 manj kot 0,3 m od roba; teh 10 dreves svet zdaj izpusti, vse drugo rastje je na istih mestih.
- **Tretja faza, 24. 12. 2026** (jure.kopac26, `proge/ella-faza-3-2412`, slika `docs/slike/ella-faza-3/pred-po.webp`: 3205, 3600, 750 in 3900 m): popravljene so štiri napake v risanju, vse samo za videz. (1) Zid med serpentinama se na koncu ne razlije več v rjav klin (3205 in 3600 m). (2) Pri zidovih, nižjih od ~11 m, se breg od konca zidu dviga postopno, na dolžini do petih postaj (3600 in 3630 m D; tla ob cesti do 2,2 m nižja). Pri višjih zidovih je ostalo po starem, ker bi se tam breg in drevesa na njem pogreznili do 23 m. (3) Bel beton odtočnega jarka ni več razmazan čez travo ob koncih jarka (750, 1050, 3500 in 3600 m). (4) Zaplate zemlje in šopi trave ne ležijo več na stopnicah, stezah in krovu mostu (3900 m D, 2688 m L). Os, višine, širina ceste, trki in vožnja so enaki. Primerjava z OSM (24. 12.) do 110 m od osi ni pokazala manjkajoče stavbe. Odprto vprašanje: ostri ali mehki robovi zaplat zemlje (slika `docs/slike/ella-faza-3/krpe-a-b.webp`).
- **Mehki robovi zaplat** (odločitev uporabnika 24. 12., vprašanje ella-krpe: **B**; `js/world-chase-bt57.js`, `js/world-chase-bt85.js`, `js/world-chase-bt29.js`, `js/world-chase-bt12.js`, samo videz): zaplate lateritne zemlje se proti robu zabrišejo v travo, brez ostrega mnogokotnega roba (`BT.fadeSoil`, vsaka zaplata brez srednjega obroča, torej toliko trikotnikov kot prej; mreže po 256 m). Mesta in velikosti enaki. Kamera za avtom na 2650 m (suho, dež, noč). Meritev: 176 klicev risanja (največ 215), 495 tisoč oglišč (največ 656 tisoč; pred spremembo 681 tisoč).
- **Kamnit podzidek hiš na strmini ostane** (odločitev uporabnika 24. 12., vprašanje ella-podzidek: **A**): podzidek in terase hiš na strmih parcelah ostanejo, kot so; koda se ne spremeni.
- **Zamik terena, 24. 12. 2026** (jure.kopac26, `popravek/ella-teren-zamik-2412`, slike `docs/slike/ella/teren-*-pred-po.webp`, metri v imenih od starta): teren (`dem`) je bil zamaknjen 10 m proti zahodu in 10 m proti severu, ker `tools/ella/build.py` izhodišču mreže ni prištel polovice celice (višine modela veljajo za sredine celic). Izhodišče je zdaj −2024,45 / −2626,29. Odklon terena od višinskega modela do 40 m ob cesti: standardni odklon prej 4,37 m, zdaj 0,19 m. Hiše sledijo terenu po istem pravilu B, zato se številke v prejšnjih alinejah spremenijo: na stebrih je 18 hiš (prej 10; nove pri 3022 L, 3234 L, 3444 D, 3548 D, 3800 L, 3964 L, 3982 L in 4212 L, metri osi), v terasah 78 (prej 84), z višjim podstavkom 238 (prej 244); pri hišah 2208 D, 2346 D, 2778 L in 3858 L se deli na zidu in stebrih na novo razporedijo. Rastje je zaradi drugačnega naklona ponekod na drugih mestih. Os, višina in širina ceste, ograje, trki in vožnja so enaki (simulacija prej in potem brez razlik, tudi ko avto podre stebričke). Vidni nizki parapeti sledijo terenu (skupaj 3474 m kot prej, od tega 36 m na drugih mestih; meja vožnje je ista); vseh 81 podrljivih stebričkov zato `js/world-ella.js` drži na dosedanjih mestih (vzorca 1125 D in 1875 L). Tla, na katerih podrti stebrički obležijo, se znotraj ograje razlikujejo za največ 0,17 m.
- **Videz po odprtih virih, 25. 12. 2026** (partyslo, `proge/ella-videz-2512`, samo `js/world-ella.js`, samo videz): vkopane brežine ob cesti, oglate skale, nižja drevesa ob cesti, pernate palme in praproti, trava iz bilk, strehe po popisu, kamni v podpornih zidovih. Popis razlik z viri je spodaj (»Razlike do resničnega kraja«).
- **Drugi krog videza, 26. 12. 2026** (partyslo, `proge/ella-videz2-2512`, samo `js/world-ella.js`, samo videz): po fotografijah z odprto licenco. Krošnje iz vej z listi namesto krogel, olivna trava in temna gozdna tla, pas zemlje in zelišča ob asfaltu, podrast do pasu pod drevesi, bolj zaraščene brežine, skale v poševnih vzporednih ploščah, zrno na daljnih pobočjih. Popis z viri je spodaj (»Drugi krog«).
- **Ustja, ki jih namenoma ni**: 2668 m L (17 m pred mostom, takoj ob hiši) ter za ciljem 4039 m L, 4104 m D in 4133 m L (prostor za ustavljanje avtov in gledalce).
- **Pozor pri `tools/ella/build.py`**: poln zapis bi izbrisal ročno dodane `stranske` in štiri točke `poi`; 23. 12. sta bili zato preneseni samo vrstici `lc` in `stops`.
- **Kaj ni po viru**: OSM pri poljih nima vrste posevka, zato je posevek splošen. Raba tal je po ESA WorldCover; kjer OSM riše polje ali travnik in so krošnje (Meta in WRI) nižje od 2 m, velja OSM (popravek 23. 12.), kjer so krošnje višje, ostane gozd. Prava cesta je široka ~6,5 m, v igri 9 m (fizika se ne spreminja). Ocene brez vira: višina brežin (izračunana iz padca pobočja), kamen v podpornih zidovih, črno-beli parapeti, velikost in število oken in vrat, sivina valovitih plošč, oblika in velikost palm, banan in praproti, vrsta kamnine prav ob tej cesti. Od 26. 12. 2026 še: pas obrabljene zemlje in zelišča ob asfaltu (po podobnosti s fotografijo ob železnici pri Elli; fotografije roba te ceste z odprto licenco nismo našli), smer in nagib skalnih plasti, gostota podrasti.
- **Približki**: drevesa, palme, grmičevje, čajni grmi in kamni so razporejeni po rabi tal, bližini potokov in naklonu, ne po resničnih legah. Hiše so generične.
- **Pravno**: samo zemljepisna imena (Ella, Ella Rock, Kital Ella, Pattiyakumbura, Wellawaya, Bandarawela, Passara, Uva, A23). Gostišča, hoteli, kavarne in trgovine so brez imen.

Podatke proge pripravita orodji `tools/proga-podatki.py` (nastavitve v `tools/ella/config.json`) in `tools/ella/build.py` (`python3 -I tools/ella/build.py`: podatkovni blok in višine `ELLA_H` v `js/tracks/ella.js`). Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js ella`): pregrada do 3 m od roba asfalta na 22 % dolžine (levo 11 %, desno 12 %, obe 1 %; povprečno 7,9 m od roba), manj kot polovica: izletna cona je.

## Razlike do resničnega kraja (25. 12. 2026)

Viri z novicami, popisom in raziskavami so bili prebrani samo kot povzetki iskanja, vzeta so le dejstva in številke (brez besedila in slik). Fotografij z odprto licenco 25. 12. še ni bilo mogoče odpreti; primerjava z njimi je v drugem krogu spodaj.

| Kaj | V resnici in vir | V igri prej | Zdaj |
|---|---|---|---|
| Useki in brežine | Cesta se z ~1000 m hitro spusti skozi sotesko ([Wikivoyage](https://en.wikivoyage.org/wiki/Ella)); na pobočjih ob njej so zemeljski plazovi ([2023](https://adaderana.lk/news/95272/ella-wellawaya-road-blocked-due-to-earth-slip), [2025](https://english.newsfirst.lk/2025/3/14/ella-wellawaya-road-blocked-motorists-advised-to-detour)) in deset nevarnih mest ([2025](https://www.dailymirror.lk/breaking-news/RDA-detects-ten-hazard-zones-on-EllaWellawaya-road/108-318735)) | raven travnat pas, nato mehko pobočje | 3,1 km brežin, večinoma okoli 3 m visokih (največ 4,4 m): rdeča zemlja, preperel gnajs, temna plast korenin, rob trave; vse za pregrado |
| Skale | OSM ima do 300 m od ceste štiri skale (`natural=stone`, `rock`, `bare_rock`); kamnine višavja so po splošnih opisih gnajsi, kvarciti in čarnokiti (npr. [J-STAGE](https://www.jstage.jst.go.jp/article/jmps/111/3/111_151227/_article)); za useke pri Elli vira ni | gladki svetli kamni | 575 oglatih sivorjavih blokov in stopničastih izdankov s plastmi, pri tleh rdečkasti od zemlje; noga vsakega sega povsod v tla (test `ella`: nič zraka pod skalo) |
| Višina dreves | Izmerjene krošnje (Meta in WRI, CC BY 4.0), povprečje: do 10 m od osi 5,1 m, 10–20 m 6,7 m, 20–80 m 7,9 m, 80–150 m 9,1 m | 11–26 m tik ob cesti, krošnja iz ene ali dveh velikih krogel | ob cesti 0,55 prejšnje višine, polna šele 100 m stran; krošnja iz več manjših mehkih krogel z listnatim vzorcem |
| Palme, banane | Kokosova palma je najštevilčnejše drevo v državi ([FAO](https://www.fao.org/4/ac629e/AC629E04.htm)); okrožje Badulla ima 50.764 ha vrtov ob hišah z 242 drevesi na hektar ([FAO](https://www.fao.org/4/ac629e/AC629E07.htm)) | listi kot gladki trakovi | pernati povešeni listi v treh vencih, banane s širokimi natrganimi listi; mesta in število enaka |
| Trava, praprot | Suha patana v kotlini Uve na 500–1000 m: visoke trave *Cymbopogon nardus* in *Themeda tremula* ([CBD, Šrilanka](https://lk.chm-cbd.net/fr/node/665)) | zeleni stožčki | šopi iz bilk (10.168) in pernate praproti (5582) na istih mestih; tla s travnimi šopi in raztrganim robom zemlje |
| Strehe | Popis 2024, vsa država: 53,2 % valovitih azbestcementnih plošč, 33,7 % opeke ([Sunday Times](https://www.sundaytimes.lk/251109/news/uptick-in-living-conditions-as-houses-and-housing-units-on-the-rise-census-reveals-620511.html)); okrožje Badulla 8,4 % pločevine ([Daily Mirror](https://www.dailymirror.lk/breaking-news/Over-100-000-houses-built-with-mud-rocks-and-thatched-with-Palmyra-leaves-cadjan-or-straw/108-324056)) | enobarvna opeka ali pločevina | 56 % sivih valovitih plošč, 35 % opeke, 9 % pločevine, z vzorcem in slemenjakom |
| Stene in okna | Zidaki in cementni bloki (popis 2024, isti vir); OSM gradiva in nadstropij skoraj nima (3 stavbe) | prazne stene, okna kot ploskve | okna z okvirji na vseh stenah, vrata s stopnicami na strani ceste |
| Podporni zidovi | V osrednjem višavju so običajni zidani, betonski in gabionski zidovi ([Univerza Moratuwa](https://dl.lib.uom.lk/handle/123/24312)); za A23 vira ni | enobarvna ploskev | kamni s fugami |
| Ograje | OSM na odseku nima nobene (`barrier`), drugega odprtega vira ni | nizki črno-beli parapeti | brez spremembe |
| Cesta, voda, svetloba | A23, dva pasova, asfalt, 60 km/h, 14 potokov (OSM); severovzhodni monsun oktober–januar | že v igri | brez spremembe (skupne datoteke) |

**Obremenitev** (telefonski pogled 844×390, nizka podrobnost s sencami, avto stoji na vsakih 50 m, podnevi in ponoči): največ 239 klicev risanja in 869 tisoč oglišč pri 3650 m (prej 243 in 837 tisoč), povprečje 152 klicev in 502 tisoč oglišč (prej 167 in 532 tisoč). Na nizki podrobnosti mečejo senco poenostavljene kopije (`eSence`, ena krošnja na rastlino). **Živali**: 19 kot prej. Potek, širina, višine, ograje in tla pod kamero so enaki kot prej.

### Drugi krog (26. 12. 2026)

Uporabnik je ob slikah prvega kroga izbral še en krog z večjo razliko. Primerjava s fotografijami z Wikimedia Commons, samo za barve in oblike; nobena ni v igri, avtorji so navedeni na straneh datotek: F1 [Through the Ella Gap](https://commons.wikimedia.org/wiki/File:Through_the_Ella_Gap_%2823343700606%29.jpg) (CC BY 2.0); F2 [Ella Gap (Valley)](https://commons.wikimedia.org/wiki/File:Ella_Gap_%28Valley%29,_Sri_Lanka.jpg) (CC BY 4.0); F3 [razgled z Little Adam's Peak, img25](https://commons.wikimedia.org/wiki/File:SL_Ella_asv2020-01_img25_View_from_Little_Adams_Peak.jpg) (FAL); F4 [razgled z Little Adam's Peak, img22](https://commons.wikimedia.org/wiki/File:SL_Ella_asv2020-01_img22_View_from_Little_Adams_Peak.jpg) (FAL); F5 [View to Ella from Little Adam's Peak](https://commons.wikimedia.org/wiki/File:View_to_Ella_from_Little_Adam%27s_Peak_203-04-24-1.jpg) (CC BY-SA 4.0); F6 [Trees in ella](https://commons.wikimedia.org/wiki/File:Trees_in_ella.jpg) (CC BY-SA 4.0); F7 [Ella Rock Inside Forest](https://commons.wikimedia.org/wiki/File:Ella_Rock_Inside_Forest.jpg) (CC BY-SA 4.0); F8 [Rawana Ella from Road](https://commons.wikimedia.org/wiki/File:Rawana_Ella_from_Road.jpg) (CC BY-SA 4.0); F9 [Above Ravana Ella](https://commons.wikimedia.org/wiki/File:Above_Ravana_Ella.jpg) (CC BY-SA 4.0); F10 [LK-ravana-falls-01](https://commons.wikimedia.org/wiki/File:LK-ravana-falls-01.jpg) (CC BY-SA 3.0); F11 [Way to ella](https://commons.wikimedia.org/wiki/File:Way_to_ella.jpg) (CC BY-SA 4.0). F3, F4 in F5 so posneti približno 0,9 km od ceste v igri. F8, F9 in F10 kažejo slap Rawana Ella ob isti cesti, 1,4 km zračne razdalje od starta (OSM); slapa zato v igri ni, slike so vir samo za skale in krošnje. F11 je ob železnici pri Elli, ne ob tej cesti.

| Kaj | Na fotografijah | V prvem krogu | Zdaj |
|---|---|---|---|
| Krošnje | veje z drobnim listjem in temnimi vrzelmi; evkalipti visoki in vitki, krošnja zračna in šele v zgornji tretjini (F6, F7, F8, F9) | mehke krogle z listnatim vzorcem | debele veje in vejni šopi z drobnim listjem, vmes vrzeli, v notranjosti senčeno; mesta dreves enaka, eno manj (33.257, prej 33.258: 1792 m od starta bi nova krošnja segla čez rob asfalta, zato je po popravku »Krošnje nad cesto« od 23. 12. to drevo izpuščeno) |
| Barve tal | trava na pobočjih soteske je rumenkasto olivna (na soncu povprečno RGB 125, 143, 86), gozd temen s trdo mejo, vmes rjave zaplate zemlje (F1, F2, F3, F5) | živo zelena trava (108, 131, 63 in 117, 150, 74) | olivna trava (129, 146, 85 in 122, 146, 73), temna gozdna tla, manjše zaplate zemlje |
| Rob ceste (**ocena**) | neenakomeren pas obrabljene zemlje, nato nizka zelišča, nato grmičevje (F11, po podobnosti) | trava do asfalta | neenakomeren pas zemlje, nizka trava in 17.058 zelišč; pas do ograje ostane prevozen |
| Podrast | med drevesi sklenjena, neenakomerna podrast do pasu; na odprti travi temni okrogli grmi (F1, F3, F4, F7) | šopi trave in praproti, vmes gola tla | poleg njih 6950 rastlin do pasu za parapeti in pod drevesi, 1739 čez rob brežin, 957 temnih grmov na odprti travi |
| Brežine | strma pobočja so zaraščena, gola zemlja je v zaplatah in svetlo rjava (F1, F3) | gola rdečerjava zemlja | bledejša zemlja, približno dve tretjini zaraščeni; strma gozdna pobočja niso več rjava |
| Skale | nagnjene razpokane plošče v vrstah iste smeri, vmes trava in grmi (F2, F8, F9, F10) | 575 oglatih blokov | 508 skupin nagnjenih vzporednih plošč, noben rob ni več kot 1,1 m nad pobočjem |
| Daljna pobočja | grmičasta, s temnimi pikami grmov (F1, F3, F5) | gladke ploskve | zrno grmovja na daljnih pobočjih in v dolini |

Novi so samo širokolistni podrast in zelišča, stožčastih šopov ni. Lastne teksture (tla, krpe, vejni šopi) so v `ctx.out.ownTex`; podrast in zelišča so mreže `ella-podrast` (`userData.rob`). Drevesa in podrast ob skupni zamenjavi rastja (`grafika/rastje-2512`) obdržijo svojo obliko, ker ima njihovo gradivo teksturo; palme in banane bi zamenjala.

**Obremenitev** (isti način kot zgoraj, 79 mest, @ `71217aa81`): največ 255 klicev risanja in 855 tisoč oglišč pri 3650 m (prvi krog 241 in 869 tisoč, `main` 216 in 865 tisoč), povprečje podnevi 159 klicev in 470 tisoč oglišč (prvi krog 152 in 500 tisoč). **Živali**: 20 (prvi krog 19): pri 3076 m je zdaj levo makak namesto obcestnega svetišča desno, ker je brežina tam nižja (vrh 233,1 namesto 235,5 m) in je mesto prosto; jasa je zato levo (pet rastlin manj) namesto desno (štiri več). Vse druge živali in svetišča so na istih mestih. Potek, širina, višine, ograje, tla med ograjama in tla za podrte količke so enaki kot v prvem krogu (145.678 in 154.700 primerjanih vrednosti, 0 razlik).

**Še odprto po drugem krogu** (odpravljeno v tretjem): klinast konec zidu pri 3205 m, kratek samostojen kos zidu levo pri 750 m in neravni konci zidov v serpentini pri 3606 m (vse že prej); preveč enakomerne temne lise na daljnih pobočjih (desno zgoraj pri 403 in 1500 m); skalne plošče desno pri 2350 m so malo podobne zloženim deskam.

### Tretji krog (27. 12. 2026): zidovi, parapeti, drobni detajli

Odpravljene so točke »Še odprto« iz drugega kroga. Novih virov ni (Commons je bil v tem krogu zaprt), zato so vsi detajli spodaj **ocena**; barve ostajajo v območju fotografij F1–F11.

| Kaj | V drugem krogu | Zdaj |
|---|---|---|
| Konci podpornih zidov (3205, 3606 m) | ob koncu zidu je do 2 m visok greben zemlje s temnim trikotnim čelom | kamniti zid teče naprej pod parapetom, dokler je teren ob njem več kot 1,1 m nižji (prej 2,6 m) |
| Konci parapetov (750, 3606 m) | odrezani, odprti, v prazno | v zadnjih dveh metrih se spustijo in so zaprti |
| Parapeti | povsod enaka siva stran | bloki različnih odtenkov, umazanija ob tleh, temne sledi vode in mah na hrbtu |
| Zidovi | enakomeren vzorec kamnov | navpične sledi vode in zaplate mahu |
| Rob asfalta in bankina | enakomeren rob | odseki rdečega prahu na robu; bankina menja prod, odpadlo listje in vlažno zemljo |
| Daljna pobočja (403, 1500 m) | enakomerne temne pike | neenakomerne skupine grmov dveh velikosti |
| Skalne plošče (2350 m) | vzporedne, kot zložene deske | širše, različno zasukane in nagnjene |

**Hitrost na NIZKI** (popravek 28. 12. 2026). Tabela, ki je bila tu prej, je bila napačna: obe različici sta bili med meritvijo odprti hkrati in sta si jemali čas, zato upočasnitev ni bila vidna. Zdaj teče vsakič samo ena igra, izmenično (844×390, stoječ avto, programsko risanje, mediana 3 zagonov):

| Mesto | `main` | Krog 3 pred popravkom | Krog 3 zdaj | Zdaj glede na `main` |
|---|---|---|---|---|
| 60 m | 157,3 ms | 303,4 ms | 171,2 ms | +9 % |
| 750 m | 74,7 ms | 129,7 ms | 63,5 ms | −15 % |
| 1310 m | 41,4 ms | 89,2 ms | 37,4 ms | −10 % |
| 2350 m | 30,7 ms | 74,2 ms | 25,9 ms | −16 % |
| 2690 m | 31,4 ms | 81,5 ms | 27,3 ms | −13 % |
| 3205 m | 38,4 ms | 88,4 ms | 30,0 ms | −22 % |
| 3606 m | 38,8 ms | 88,8 ms | 35,4 ms | −9 % |

»Pred popravkom« je iz ločenega niza meritev istega dne na istem stroju (`main` je bil takrat pri 60 m 160,9 ms).

Kaj je bilo v tem popravku drugače na NIZKI (višji stopnji sta bili pocenjeni v četrtem krogu): daljna pobočja in tla berejo vzorce enkrat ali dvakrat na točko namesto večkrat, vzorci so brez ostrenja po naklonu, rastje pod 3 m ne meče sence, mirne mreže so združene v kvadratih 450 m namesto 200 m. Tla so zato od blizu mehkejša. Na vseh stopnjah se daljna pobočja rišejo za bližnjim svetom, zakrita se ne računajo; na slikah višje stopnje (60, 2690, 3420 m) ni opazne razlike. Potek, širina, višine in ograje (`br`, `bl`) so nespremenjeni.

### Četrti krog (28. 12. 2026): značaj kraja (oblaki, potoka)

Snega na tej višini (progo obdajajo grebeni do približno 1300 m, 6,85° severno) ni, zato je značaj kraja oblak v soteski in voda. Commons je bil zaprt, novih fotografij ni.

| Kaj | V tretjem krogu | Zdaj | Podlaga |
|---|---|---|---|
| Oblak v soteski pod cesto | tanka enakomerna meglica | mehke plasti oblaka, vmes se vidijo pobočja | vodniki: dopoldne se v sotesko Ella Gap nabere oblak ([Ella Gap](https://lakpura.com/pages/ella-gap)); severovzhodni monsun oktober–januar ([Ella](https://en.wikipedia.org/wiki/Ella,_Sri_Lanka)); količina in višina (krpe 590–900 m, grebeni 1020–1330 m) sta **ocena** |
| Daljna pobočja | drobne pike | skupine grmov in krošenj | **ocena** po F1, F2 |
| Potoka pri mostovih (1328, 2692 m) | gladek temen trak | bela, razpenjena voda neenakomerne širine | bela pena slapa Kital Ella (F1, F2); širina in količina pene sta **ocena** |
| Struga | brez skal | zaobljene gnajsove skale ob vodi (2449) | velikost in število sta **ocena** |

**Hitrost po stopnjah proti `main` (35b6786d)**, vsi krogi skupaj, 28. 12. 2026. Milisekunde na sliko (844×390, stoječ avto, kamera za avtom, programsko risanje, obe različici odprti hkrati in merjeni izmenično). Prikazani sta mediani, odstotek je mediana razmerij po parih; 8 parov, na VISOKI pri 750 m 15. Ničelna napaka merila (ista različica štirikrat) je do 1 %. (2350 m, VISOKA, dež: ponovljeno s 15 pari, ker je hitrost stroja med prvo meritvijo nihala; druga ponovitev −2 %.) Grafika: Normalno, `main` → zdaj:

| Mesto | VISOKA suho | VISOKA dež | SREDNJA suho | SREDNJA dež | NIZKA suho | NIZKA dež |
|---|---|---|---|---|---|---|
| 60 m | 178,0 → 159,6 (−10 %) | 180,4 → 164,3 (−9 %) | 177,0 → 159,5 (−12 %) | 166,2 → 155,2 (−6 %) | 137,6 → 123,4 (−9 %) | 135,8 → 119,5 (−12 %) |
| 750 m | 191,8 → 154,2 (−20 %) | 150,0 → 135,5 (−10 %) | 176,0 → 150,4 (−16 %) | 141,4 → 122,4 (−12 %) | 139,8 → 117,5 (−16 %) | 115,2 → 100,7 (−13 %) |
| 1310 m | 165,8 → 149,3 (−10 %) | 172,9 → 160,1 (−4 %) | 165,4 → 147,6 (−11 %) | 157,0 → 152,5 (−1 %) | 147,1 → 119,5 (−19 %) | 137,4 → 115,0 (−15 %) |
| 2350 m | 202,5 → 180,3 (−11 %) | 189,5 → 189,5 (+1 %) | 245,5 → 170,2 (−20 %) | 182,2 → 178,4 (+1 %) | 177,7 → 139,3 (−19 %) | 149,4 → 132,9 (−10 %) |
| 2690 m | 173,1 → 143,4 (−17 %) | 174,5 → 146,9 (−16 %) | 180,9 → 151,7 (−14 %) | 207,4 → 155,2 (−14 %) | 138,7 → 118,1 (−15 %) | 138,2 → 114,6 (−16 %) |
| 3205 m | 207,4 → 179,6 (−13 %) | 190,5 → 167,7 (−12 %) | 198,0 → 174,6 (−12 %) | 230,8 → 171,6 (−9 %) | 162,8 → 126,4 (−22 %) | 145,6 → 120,2 (−17 %) |
| 3606 m | 170,7 → 132,8 (−23 %) | 193,6 → 135,3 (−24 %) | 168,8 → 126,5 (−24 %) | 177,9 → 126,7 (−25 %) | 137,5 → 106,8 (−22 %) | 139,1 → 102,5 (−25 %) |

Druge nastavitve (»Visoko« = Grafika: Visoko s polnimi sencami; cenejše sence, kot na telefonu, pri Grafiki: Normalno, 8 ali 9 parov):

| Mesto | VISOKA, Visoko, suho | VISOKA, Visoko, dež | VISOKA, cenejše sence, dež | SREDNJA, cenejše sence, dež | NIZKA, cenejše sence, dež |
|---|---|---|---|---|---|
| 60 m | 259,7 → 226,4 (−11 %) | 234,3 → 207,3 (−11 %) | 142,5 → 125,5 (−12 %) | 132,4 → 118,9 (−10 %) | 112,9 → 102,0 (−9 %) |
| 750 m | 252,7 → 237,6 (−10 %) | 209,1 → 197,6 (−5 %) | 123,3 → 108,1 (−13 %) | 126,1 → 102,1 (−16 %) | 101,0 → 88,3 (−12 %) |
| 1310 m | 214,7 → 208,7 (−8 %) | 202,6 → 186,1 (−6 %) | 134,6 → 121,2 (−8 %) | 131,4 → 119,2 (−9 %) | 119,7 → 102,0 (−15 %) |
| 2350 m | 284,6 → 257,9 (−10 %) | 262,0 → 260,9 (0 %) | 167,3 → 148,0 (−11 %) | 163,1 → 139,5 (−12 %) | 126,4 → 115,4 (−9 %) |
| 2690 m | 248,7 → 211,0 (−16 %) | 247,6 → 206,3 (−18 %) | 137,1 → 134,7 (−9 %) | 137,8 → 117,8 (−16 %) | 118,1 → 98,0 (−18 %) |
| 3205 m | 304,0 → 266,6 (−13 %) | 276,3 → 259,9 (−5 %) | 150,3 → 149,6 (−10 %) | 143,1 → 128,5 (−12 %) | 122,9 → 104,8 (−15 %) |
| 3606 m | 257,4 → 204,4 (−21 %) | 273,5 → 203,8 (−22 %) | 148,2 → 139,5 (−6 %) | 136,2 → 102,8 (−24 %) | 121,2 → 88,4 (−26 %) |

Vrstni red risanja (`renderOrder`): najprej cesta, nato zidovi, brežine in rob ceste, potem vse drugo. Bližnje ploskve zakrijejo velik del tal, rastja in hiš, zakrito pa ne stane ne svetlobe ne senc. Pred tem je bila Ella pri 750 m na VISOKI v dežju z Grafiko: Visoko 9 % počasnejša od `main` (pregled je nameril 11 %). Slika je enaka: na 42 primerjanih slikah odstopajo (za več kot 2 od 255) največ 4 pike na sliko.

Vsako drevo je na VISOKI in SREDNJI metalo dve senci: grobo krošnjo in še listnato iz `js/render-senca.js`. Zdaj meče samo grobo (`userData.th = 0`), palme pa svojo brez branja vzorca (`userData.open`). Na NIZKI krošnje dreves ne sprejemajo senc.

Kaj je poceni na VISOKI in SREDNJI: daljna pobočja in tla berejo vzorce enkrat ali dvakrat na točko (prej večkrat, po plasteh in kamnih), brez ostrenja po naklonu; podrast je redkejša in ima manj listov; svojo senco mečeta samo dve vrsti palm (`tk` 8 in 9), druga drevesa mečejo senco grobe krošnje, rastje pod 3 m nobene. Tla so zato od blizu mehkejša.

Klici risanja / tisoč oglišč (vsi prehodi), `main` → zdaj:

| Mesto | VISOKA suho | VISOKA dež | SREDNJA suho | SREDNJA dež | NIZKA suho | NIZKA dež |
|---|---|---|---|---|---|---|
| 60 m | 275/771 → 271/593 | 263/735 → 262/566 | 223/616 → 237/503 | 216/584 → 231/478 | 171/479 → 179/484 | 176/468 → 184/474 |
| 750 m | 241/759 → 239/588 | 219/695 → 218/539 | 190/615 → 195/460 | 173/553 → 177/407 | 130/410 → 141/415 | 126/380 → 135/386 |
| 1310 m | 215/597 → 223/514 | 202/573 → 209/483 | 173/493 → 186/425 | 162/475 → 174/410 | 124/441 → 138/420 | 121/408 → 136/404 |
| 2350 m | 263/992 → 277/850 | 262/980 → 276/838 | 215/812 → 217/645 | 214/800 → 216/633 | 181/634 → 176/592 | 180/622 → 175/580 |
| 2690 m | 175/644 → 163/459 | 177/646 → 165/461 | 139/543 → 133/382 | 141/546 → 135/384 | 130/407 → 114/380 | 132/409 → 116/382 |
| 3205 m | 266/1048 → 275/719 | 241/949 → 247/638 | 204/819 → 237/599 | 176/739 → 206/529 | 169/669 → 165/534 | 162/593 → 154/470 |
| 3606 m | 187/739 → 189/514 | 187/732 → 189/507 | 141/571 → 149/409 | 141/564 → 149/402 | 142/552 → 129/448 | 142/545 → 129/441 |

Potek, širina, višine in ograje so nespremenjeni.

**Brez nizkih brežin** (28. 12. 2026). Pri 2000 m levo je bila čez odprto travo vidna temna nazobčana črta: čelo le 0,3 do 2 m visoke zaraščene brežine. Brežina, ki v okolici 8 m nikjer ni visoka vsaj 2,6 m, se zdaj ne postavi (meja je **ocena** po slikah). Brežin je 2,7 km namesto 3,1 km. Rastje, skale in svetišča ob odstranjenih delih so ponekod drugače postavljeni, živali je 18 namesto 20 (dve čaplji manj). Potek, širina, višine in ograje so nespremenjeni.

Hitrost proti `main` (7e7b1196a), VISOKA, 844×390, stoječ avto, programsko risanje, naenkrat riše ena igra, mediana 17 izmeničnih parov:

| Grafika | 2000 m suho | 2000 m dež | 3000 m suho | 3000 m dež |
|---|---|---|---|---|
| Visoko | −15,9 % | −15,2 % | −4,5 % | −1,8 % |
| Normalno | −17,6 % | −13,1 % | +0,2 % | +1,9 % |
| Visoko, cenejše sence | −18,7 % | −19,3 % | −4,0 % | −1,1 % |
| Normalno, cenejše sence | −19,4 % | −21,7 % | +4,0 % | +1,8 % |

Vzmetenje (28. 12. 2026): šopi trave in praproti (`eBlades`) imajo oznako `noVz`, da jih vzmetenje ne šteje za tla; prej so kolesa plezala nanje. `PROGE=ella:grass node tests/vzmetenje.test.js`: kolo glede na tla −2,7 … 1,3 cm (prej −10,8 … 10,5 cm).

Tla in megla (28. 12. 2026, K1130, po uporabnikovi izbiri 768 A): vzorec tal v `eGndMat` ima manjši razpon svetlosti (**ocena**), zato tla od blizu niso več zrnata; barve so ostale. Megla v dolini (`eFarMat`) ima večji vzorec (2600 m namesto 900 m) in mehek rob, zato ni več progasta; krošnje na daljnih hribih imajo manj kontrasta (vse **ocena**). Število branj tekstur je enako.

Hitrost po popravku K1130 proti `main` (28. 12. 2026; 17 parov na polje, mesta 100, 2000, 2350 in 3000 m, najboljše do najslabše; `main` proti `main` pokaže do +1,6 %):

| Nastavitev | suho | dež |
|---|---|---|
| VISOKA, Visoko | −11,1 … −6,0 % | −7,0 … +0,5 % |
| VISOKA, Normalno, cenejše sence | −15,5 … −4,8 % | −9,7 … −0,3 % |
| SREDNJA, Normalno | −14,6 … −4,6 % | −6,4 … +2,1 % |
| NIZKA, Normalno | −18,1 … −11,1 % | −15,3 … −4,2 % |

**Krog 7, deset najšibkejših mest** (29. 12. 2026, K1183; pregledano s slikami v suhem, dežju in pozimi na NIZKI in VISOKI; barve in svetlosti so **ocena** po slikah igre, zemljevid in višine so nespremenjeni):

1. **Megla ob cesti** (60, 2000, 2350, 2692 m, dež): ravne ploskve megle so se sekale s tlemi in na bankini risale temne kline. Do 60 m od ceste se ploskev dvigne nad tla (največ 2 m), kjer tla še vedno gledajo skoznjo, pa zbledi. Izračun teče enkrat na meglo, ne vsako sliko.
2. **Sence dreves** (60, 1100, 2692, 3606 m): grobi oblik krošnje za senco je bil kvader in senca kvadrat; zdaj je nepravilna krošnja (20 oglišč namesto 6).
3. **Krošnje** (400 m): manjši razpon barv listov in svetlejša hrbtna stran, brez črnih lis.
4. **Vkopi** (2000, 2350 m levo): nizek konec brežine dobi svetlobo pobočja in ni več temna črta. Višine in potek vkopov so ostali.
5. **Mostna plošča** ob cesti (2692 m) je prekrita z naplavljeno prstjo, ne več siva.
6. **Gola prst** ima mehkejši rob in manj oranžno barvo.
7. **Stojnica** (400, 1650 m): streha čez celo stojnico, podstavek, polkni in stebri namesto gole škatle.
8. **Dež pri 1310 m**: temni klini megle na cestišču in temna lisa na desnem pobočju so izginili (isti popravek kot 1).
9. **Daljna pobočja** (400, 3205 m): zrnatost gozda namesto dolgih potegov; razlika je majhna.
10. **Betonski odcep** (3205 m) je siv, prej je bil skoraj bel.

**Popravek po neodvisnem pregledu** (K1215): ploščice megle dobijo na skupnem robu isti dvig in isto prosojnost (prej je bila tam v dežju temna črta čez cesto: 400, 3205 m). Na NIZKI ima senca krošnje 9 oglišč in 14 ploskev namesto 20 in 36: test `perf` za progo je bil čez mejo (721 tisoč oglišč, meja 716), zdaj 652 (pred krogom 7: 633). Dvignjena normala nizke brežine ostane pod 0,8: pozimi so bile sicer ob vznožju (3606 m) pravokotne zelene krpe, ker skupna zimska obarvava oglišča nad 0,8 šteje za zasnežena tla. Vrednosti za NIZKO v tabeli in meritvah spodaj so izpred tega popravka.

Vsa drevesa, trava in kamni stojijo na istih mestih kot prej (primerjava vseh 67.552 na VISOKI in 44.151 na NIZKI: 0 razlik).

Meritve (18 parov na nastavitev, isti stroj, osnova proti veji; mediana razmerja časa slike): NIZKA suho +3,1 %, NIZKA dež s cenejšimi sencami +2,9 %, NIZKA zima s cenejšimi sencami +4,8 %, VISOKA suho +2,9 %, VISOKA dež +2,7 %.

Klici risanja / tisoč oglišč na sliko (suho); klicev je povsod enako, oglišča dodajo okroglejše sence dreves in stojnica:

| Mesto | NIZKA, cenejše sence: prej | potem | VISOKA: prej | potem |
|---|---|---|---|---|
| 60 m | 149 / 456 | 149 / 506 | 230 / 556 | 230 / 604 |
| 400 m | 149 / 521 | 149 / 575 | 242 / 641 | 242 / 697 |
| 1100 m | 156 / 499 | 156 / 515 | 227 / 585 | 227 / 601 |
| 2000 m | 127 / 429 | 127 / 490 | 210 / 597 | 210 / 665 |
| 2692 m | 110 / 366 | 110 / 427 | 157 / 439 | 157 / 514 |
| 3205 m | 151 / 487 | 151 / 560 | 223 / 576 | 223 / 662 |

### Brez nevidne ograje (31. 12. 2026, K1729, odločitev uporabnika)

- Ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, kot Isuna). Prosto je približno 2,9 km leve in 0,6 km desne strani.
- Vir: OSM na odseku nima nobene ograje (`barrier`), drugega odprtega vira ni; parapeti so ocena (tabela zgoraj) in ostanejo.
- Avto še vedno ustavi, kar je narisano (`rock`, zapiše ga `tools/ella-ovire.mjs`): parapeti (3,2 km desno, 0,3 km levo), oba mostova po vsej dolžini, strme brežine in vseki (več kot 1 m nad cesto ali več kot 0,5 m in strmo) ter zidovi hiš.
- Padca ni: na progah s tretjim številom v `unfenced` mostova ne sprožita padca čez rob (`Track.fallAt`), avto igra vrne.
- Oporni zidovi med serpentinami (levo 3255–3352 in 3377–3424 m, desno 3630–3712 m, na koncih še do 5 m za parapetom; tla za robom so 2–30 m nižje): popravek po neodvisnem pregledu (K1752, K1797; konca zidov K1806, K1820). Avto, ki s kolesom pride čez vrh zidu, se po 0,3 s vrne na cesto (`ledge`, črto zapiše `tools/ella-ovire.mjs`), prej šele 10 m od roba asfalta; kdor je tam ustavil, je obvisel v zraku. Parapeta nismo dodali, ker ga v virih ni. Bankina pred zidom ostane prevozna.
- Brez spremembe: na travnatih pobočjih so tla ponekod do 2 m nižje od ceste, avto pa vozi v višini ceste.

### P18, 1. krog (1. 1. 2027): rob ceste, vkopi in voda

Primerjava slik igre (kamera za avtom, VISOKA in NIZKA) na 14 mestih: 60, 403, 750, 1100, 1310, 1500, 1668, 2000, 2350, 2692, 3205, 3420, 3606 in 3880 m. Popravljenih je pet največjih razlik; potek, širina in višina ceste, lega in višina vkopov, trki, hiše in predmeti ob progi so enaki.

Fotografije z Wikimedia Commons so samo zgled za videz, nobena ni v igri, avtorji so na straneh datotek: F12 [cesta A23 pri slapu Ravana](https://commons.wikimedia.org/wiki/File:Rawana_Ella_Falls_-_On_the_way_to_Yala_%2822742684523%29.jpg) (CC BY 2.0); F13 [Madolsima](https://commons.wikimedia.org/wiki/File:Madolsima_srilanka_01.jpg), F14 [cesta pri Nuwara Eliyi](https://commons.wikimedia.org/wiki/File:Nuwararliya_road.jpg), F15 [cesta Riverston](https://commons.wikimedia.org/wiki/File:Riverston_road.jpg), F16 [cesta pri Ohiyi, megla](https://commons.wikimedia.org/wiki/File:Misty_scenery_at_Ohiya-NuwaraEliya_road.jpg), F17 [cesta pri Ohiyi](https://commons.wikimedia.org/wiki/File:Ohiya_to_NuwaraEliya_road.jpg) (vse CC BY-SA 4.0); F18 [potok v Elli](https://commons.wikimedia.org/wiki/File:SL_Ella_asv2020-01_img17_Stream.jpg) (FAL). Ob tej cesti so F12 in prejšnje F8, F9, F10; F13–F17 kažejo druge ceste istega gričevja, zato je vse, kar je po njih, **ocena**.

| Kaj | Prej | Zdaj | Podlaga |
|---|---|---|---|
| Vkopi (1500, 2350, 3420 m) | gladka oranžno rjava ploskev, kot stopljena | nagnjene, lomljene plošče gnajsa s špranjami in sledmi vode, sive do rdečerjave; čez rob visijo rastline, ob vznožju visoka trava in praproti | siv razpokan kamen ob A23 (F12); skoraj navpičen vkop z grmi čez rob in visoko travo ob vznožju (F13, F14), **ocena** |
| Rob asfalta in bankina (vsa proga) | raven rjav pas in posamezne majhne rastline na olivnem madežu | zaplate sveže trave, zelišč, napol suhe trave in praproti, stran od ceste višje (6092 šopov na VISOKI, 4256 na SREDNJI, 3133 na NIZKI); ob asfaltu raztrgan pas suhega listja in peska, v naselju redek, na mostovih in priključkih ga ni | 0,5–1 m širok pas listja ob obeh robovih in sklenjeno rastje za njim (F15, F16, F17), nazobčan rob asfalta (F13), **ocena** |
| Potoka pod mostovoma (1327, 2694 m) | raven belomoder trak do belega zidu | struga s kamni in olivno rjavo vodo, pena samo na strmem, ob vodi visoka trava in praproti | potok v Elli (F18) |
| Skalne plošče (1100, 1310, 1668, 3420 m) | ravne sive ploskve, kot deske ali zid | obrabljen rob, sivi toni gnajsa, mah v razpokah, isti vzorec na bokih; zidna tekstura je samo na pravih zidovih | F8, F9, F10, F12 |
| Konci zidov, parapetov in mostov (750, 1310, 2692, 3606, 3880 m) | bledi trikotni klini, ravni šivi, rjav pravokotnik pred mostom | zid se zapre do tal, krona se konča pri zidu, bankina je en sam trak trave do parapeta, zemlja na mostu se izteče | napaka izdelave, ne podatek o kraju |

Kamera za avtom vidi tla šele od približno 32 m naprej, zato šopi na NIZKI segajo do 90 m in so redkejši, namesto gosti in blizu. Rastje in listje sta po ena mreža za vso progo (`ella-rob`, `ella-list`), ki se med vožnjo dopolnjuje na 5 oziroma 8 m.

Na NIZKI in SREDNJI je šop nizek dežnik (5 oglišč, 4 trikotniki) z rastlinami, narisanimi od zgoraj, ker so pokončne ploskve od tam videti kot izrezane pahljače. VISOKA ima pokončne šope iz dveh prekrižanih ploskev (tudi 4 trikotniki); na SREDNJI so bili pokončni predragi (sličica 22 % počasnejša kot pred krogom). Prva različica za VISOKO (tri ploskve, 3,6 šopa na m²) je bila 28 % počasnejša kot stanje pred krogom, zato so šopi zdaj redkejši (1,7 na m²), petino širši in v daljavi jih je manj; videz je skoraj enak. Na koncu dosega se šop na vseh stopnjah zniža in pogrezne v tla, zato ne izgine naenkrat. Šopi in listje se rišejo samo v vidnem polju kamere: zložijo se znova na 5 oziroma 8 m poti, 10° obrata ali ob spremembi kota leče. Na NIZKI je zato na 36 mestih v povprečju 795 šopov namesto 1301, slika pa se razlikuje v največ 3 od 329.160 pik.

**Hitrost** (programsko risanje, vrstni red prej, zdaj, zdaj, prej; povprečje na sličico): NIZKA suho 108,0 → 109,0 ms, dež 108,1 → 108,8 ms; SREDNJA suho 192,4 → 195,2 ms, dež 192,3 → 193,8 ms. Na teh dveh stopnjah so razlike manjše od razlike med ponovitvama (do 8 in 16 ms). VISOKA je okoli 10 % počasnejša: suho 176,3 → 193,9 ms, dež 173,4 → 190,9 ms; od tega stanejo šopi 13 ms, 206 klicev in 583 tisoč oglišč na sličico (prej 208 in 560 tisoč). Programsko risanje je počasno predvsem pri trikotnikih; pravi telefon ni izmerjen. `perf.test.mjs`: 164 klicev na sličico (največ 232, meja 235), 472 tisoč oglišč (največ 650, meja 705). Eno zlaganje rastja traja okoli 0,07 ms (največ 0,8 ms, približno vsako deseto sličico, brez prenosa na grafični procesor), gradnja rastja ob nalaganju do 0,8 s.

**Zlati posnetki.** Fizika: vseh 7 primerov enakih. Videz se namerno spremeni v `tests/golden/proge/ella.json` (`world.ella`): mreže 3261 → 3198, oglišča 1.699.520 → 1.764.284, primerki 67.551 → 59.743; 81 predmetov ob progi in 86 gledalcev ostane. `perf.json` ostane.

**Živali.** Skupna koda (`occGrid` v `js/world-zivali.js`) po 24 ogliščih vsake mreže presodi, ali je prostor zaseden, zato se ob vsaki spremembi mrež nekaj živali prestavi. VISOKA 18 v 9 skupinah → 17 v 8 (čaplji pri 518 in 652 m nista več tam, nov je makak pri 3824 m); NIZKA 13 v 7 → 12 v 6 (bivol s 402 na 2408 m, brez čaplje pri 1500 m in obcestne kapelice pri 1520 m, ki jo postavlja ista koda).

**Slike** prej in potem z istih mest (14 parov na VISOKI, 3 na NIZKI): veja `slike/ella-P18-0101`, opis v `slike.md`. Videz mora potrditi uporabnik.

**Popravek barve rastja (naloga 96, 1. 1. 2027).** Šopi napol suhe trave ob cesti so bili rjavo oranžni, najbolj pri 1100 m. Zdaj ima vsak tak šop svojo barvo od blede slame do zelene, nobeden ne gre v oranžno; enako ob potokih pod mostovoma. Odtenek spremenjenih pik pri 1100 m: srednji 63 → 68°, najbolj oranžna desetina 53 → 59°. Pregledano tudi na NIZKI (750 in 1100 m; srednji odtenek pri 1100 m 57 → 72°) in ob potokih (1310 in 2692 m): na teh mestih ni več oranžnih šopov. Lega, velikost in število šopov, barve drugih šopov, pas listja in krpe gole zemlje ostanejo. `perf.test.mjs` kot v 1. krogu: 164 klicev in 472 tisoč oglišč na sličico. Zlati posnetek ni osvežen: poleg sprememb 1. kroga se v `world.ella` spremeni samo skupina `ella-rob` (in z njo skupni odtis `world`), število mrež, oglišč in primerkov je enako. Slike prej in potem (750 in 1100 m, pri 1100 m tudi na NIZKI): veja `slike/96-ella-rastje-0101`.

**Še odprto** (za 2. krog):
- 2000 m: vrste posevka so majhni šopi na goli zemlji;
- 3205 m: pravilen vzorec kamnov na opornem zidu;
- 2350 m: gladko rjavo pobočje;
- 1668 m: desno od ceste ob visokem ozkem drevesu stoji gol temen stožec (deblo brez krošnje), že pred krogom;
- 60 m: velika gladka zaplata zemlje ostane zaradi odločitve `ella-krpe` B.

### P18, 2. krog (1. 1. 2027)

**Narejeno v kodi** (`js/world-ella.js`); vključen je tudi popravek barve suhega rastja (`popravek/96-ella-rastje-0101`, glej zgoraj).
- **Strma gozdna pobočja** (`51f50c1db`; 200, 1800, 2350 m): bolj zelena tla in podrast po pobočju (fotografiji F1 in F3). Primerki rastlin prej → potem: NIZKA 36.416 → 37.507 (+1091, samo v že obstoječih kosih), SREDNJA 47.916 → 56.302 (+8386), VISOKA 58.906 → 70.459 (+11.553). Številke v sporočilu tega commita so napačne, veljajo te.
- **Oporni zidovi ceste** (`d7618eb8c`; 3050, 3205, 3300, 3606 m): neenaki kamni v malti namesto pravilnih vrst, sledovi vode in mah. Vrsta zidu po magistrski nalogi [Univerze Moratuwa](https://dl.lib.uom.lk/items/dd6d8d6d-8df8-44d1-970f-bef5b39613b2) (neurejeni lomljenec v malti je na Šrilanki najpogostejši oporni zid do 3 m), prebrano samo v izvlečku iskalnika, ker stran iz seje ni dosegljiva; toni, mah, velikost kamnov in zidovi nad 3 m so **ocena**. Podzidki in terase hiš so nespremenjeni (`ella-podzidek` A).
- **Vznožje zidov med krakoma ovinka** (`ba6b88a45`; 3606 m): brez svetle reže v zidu, sive krpe, zelenih klinov in rjavih pravokotnikov.
- Mreže in trikotniki 2. kroga: NIZKA 2497 → 2497 in 2.010.217 → 2.023.119, SREDNJA 2779 → 2785 in 2.580.934 → 2.681.376, VISOKA 3197 → 3205 in 3.013.274 → 3.151.720. Golden `world.ella` se zato spet spremeni (ni osvežen).
- **Njive** (`a2636336`; 1668, 2000 m in drugod): vsak šop je zdaj nizka greda temne zemlje z rozetami listov (tri na VISOKI in SREDNJI, dve na NIZKI) v istih kosih, z istim številom primerkov in brez novega klica risanja. Oblika in toni so **ocena**.
- **Deblo brez krošnje** (1668 m desno): bilo je deblo daljnega listavca, ki se je končalo v konici pod krošnjo; zdaj sega v krošnjo. Število oglišč je enako.

**Testi 2. kroga** (samo Ella): v Nodu `ella`, `razdelitev`, `stamp`, `testne-proge`, `fleet`, `ograje`, `odhod-od-ograje` in `vzmetenje` zeleni; v brskalniku `perf` (164 klicev na sličico, največ 233; 476 tisoč oglišč, največ 652 tisoč) in `ograje` zelena, `world` rdeč samo pri zlatem posnetku `world.ella` (namerna sprememba videza, ni osvežen).

**Manjka** (v teku): `gfx` do `gfx6`, `world2` do `world4`, `perf-2`, `ograje-2`, `ograje-3`, čas sličice na SREDNJI in VISOKI, dež in noč na novih zidovih, slike prej/potem.

