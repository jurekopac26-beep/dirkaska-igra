# Ujarrás, Kostarika (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `ujarras` (`js/tracks/ujarras.js`, svet `js/world-ujarras.js` na podatkovnem graditelju `js/world-gore.js`)

Cesta nad dolino Orosi v osrednji Kostariki, v pravem merilu: **po cesti 224 v OpenStreetMap: od vznožja klanca iz doline Ujarrás skozi tropski gozd v tekočih ovinkih navkreber, na polovici (~1,86 km od starta) tik mimo razgledišča nad dolino, čez desno lasnico pod vrhom do cilja na zgornjem koncu**: 3,49 km in ~290 m vzpona (~1026–1314 m), okoli 1:30 vožnje. Do 2. 12. 2026 je bila dirka le 0,71 km te poti (okoli razgledišča), do 9. 12. 2026 2,49 km (cela pot ceste 224 nad razglediščem, start ~1145 m); 9. 12. 2026 je start 1 km niže po isti cesti, kot jo nadaljuje OpenStreetMap (odločitev uporabnika: proga na okoli 1:30; podatki znova iz OSM in Copernicus DEM, `tools/proga-uvoz.mjs`). Proga 20 sklopa kratkih prog (`docs/gorske-proge.md`), odločitev uporabnika 15. 11. 2026 (kratka proga z znamenitostjo, ki jo prevoziš med dirko). Kartica proge je ena, s stikalom **Dirka / Kronometer / Promet / Policija**, kot na Vršiču:

- **Dirka**: tekmeci, start spodaj, en vzpon do cilja, mimo razgledišča na polovici.
- **Kronometer**: sam proti uri, štiri kontrolne točke, medalje zlata 1:31, srebrna 1:35, bronasta 1:43 (v dežju 1:49 / 1:55 / 2:03).
- **Promet** in **Policija**: kot na Vršiču, po desni; pobegneš čez cilj (»Do cilja«).

Okolica:

- **Razgledišče** (`js/world-ujarras.js`, na legi razgledišča iz OpenStreetMap, ~53 % dolžine dirke): terasa iz opečnatih ploščic na podpornem zidu ob zunanji strani ovinka, nadstrešek s štirikapno streho iz korcev in dvema mizama s klopmi, klopi z razgledom, daljnogled na kovance, majhen bel kiosk, korita z bugenvilijami, dve cvetoči drevesi, dve palmi in skale. Od 26. 12. 2026 je okoli njega še **park** po obrisu iz OpenStreetMap (w705644685, `leisure=park`, levo 1791–2074 m od starta), urejen po fotografijah z odprto licenco (viri 11–13): bela **vhodna stavba** z ravno streho in temno modrim pasom, na pasu samo zemljepisno ime `MIRADOR UJARRAS`, štiri stopnice, prehod, tanek drog, vrtni zid, korito z rdečim ingverjem in hortenzijami ter tlakovana pot do ceste; **druga bela stavba** z enako streho; **bela ograja** nad dolino (kvadratni stebrički s kapo, tri deske), tudi na terasi; **pokošena** svetlejša trata do roba ceste. Dvanajst izmerjenih majhnih tlorisov je odprtih nadstreškov s streho iz rebraste pločevine, mizo in klopema, prej so bili zidane hišice (da so to počivališča, sklepamo po velikosti, legi in piktogramu na fotografiji). Vhodna stavba stoji ~10 m dlje od ceste, kot je izmerjena, ker bi bila sicer na meji ograje igre. Tabel ustanov, logotipov in oseb ni; drevesa gozda razgledišču puščajo prostor (`clear` graditelja gorskih cest).
- **Obcestje** (`js/world-ujarras-obcestje.js`, po OpenStreetMap, 22. 11. 2026): obe stranski cesti se nadaljujeta do pravih koncev, kjer sta prej zbledeli v tla – cesta nad progo po pobočju (~500 m) in cesta v dolino (~205 m); križišče 1584 m od starta (od 2. 12. 2026 stranski cesti igre; 9. 12. 2026 premaknjeno na novo izhodišče) se nadaljuje z ulicama proti jugu (224 m) in severu (165 m); južno od ceste ulica (455 m) in na njej makadam (80 m). Širina po razredu kot pri stranskih cestah (residential brez oznake širine: 6 m), asfalt; makadam (surface=unpaved) 6 m. Kjer poti prečkajo bankino, mehki rob leži na njej. Vožnja, fizika in hribi se ne spremenijo (brez novih `def.sideRoads`). Slike: `docs/slike/ujarras/`.
- **Hiše** (`bld` v `js/tracks/ujarras.js`, 23. 12. 2026): 79 hiš do ~140 m od ceste (51 in 28 dodanih po odločitvi uporabnika, 23. 12. 2026) na pravih legah in tlorisih iz Microsoft ML Buildings (ODbL, prek Overture Maps, izdaja 2026-12-16.0; OSM jih tu nima). Dve ali tri nadstropja so odločitev uporabnika: 16 večjih (tloris 100–300 m²) ima tri, druge dve; hiše pod 42 m² iz dodanih 28 imajo eno, kot na izbrani sliki. Približki: katera hiša ima tri nadstropja, barva ometa in strehe. Videz od 26. 12. 2026: nizka dvokapna ali štirikapna streha iz rebraste pločevine z napuščem (pločevino ima 97,3 % hiš v državi, vir 7 spodaj), okna, vrata, veranda, betonski podstavek po bregu navzdol in vrt; naklon, okna, veranda in vrt so domneva. Izpuščene so tri stavbe na cesti ali tik ob njej, ena, ki se prekriva z že narisano, in ena na razgledišču, kjer sta kiosk in nadstrešek že narisana. Dodanih je še **154 stavb iz Google Open Buildings** (do 120 m od ceste, odločitev uporabnika, 23. 12. 2026; prek Overture Maps, ista izdaja, tam pod ODbL), z istim pravilom višin (tloris pod 42 m² eno nadstropje, 100–300 m² tri, drugače dve). Od 180 kandidatov jih 26 ni narisanih: 11 se jih prekriva z Microsoftovo ali drugo Googlovo stavbo, 7 jih stoji na cesti ali stranski cesti, 6 je ožjih od 2,5 m, ena je na razgledišču, ena (22,5 × 16 m, ~20 m od osi, ~60 m pred startom) pa bi štartni prostor dneva dirke (šotora, vozila, redarji) prestavila na drugo stran ceste, kot je na slikah, po katerih je uporabnik izbiral (`ujarras-dan-dirke`). 50 od 154 ima v viru zaupanje pod 0,75, zato kakšna morda ni prava stavba. Deset od vseh 233 stoji znotraj obrisa pokopališča Birrisito in ni narisanih kot hiše (24. 12. 2026, glej spodaj).
- **Križišče s cesto 10 ob cilju** (`js/world-ujarras-obcestje.js`, 23. 12. 2026): drugi krak ceste 10 (okoli 200 m, širok kot proga) in povezovalni krak po OpenStreetMap. Krak je samo narisan: pregrada ceste teče čezenj kot prej, zato na njej stojijo rdeče-bele zapore; os, cilj in vožnja so enaki.
- **Bolj podobno resnici, druga faza** (23. 12. 2026; vsa proga prevožena s kamero za avtom, posnetek na ~100 m, primerjava z OpenStreetMap, Copernicus GLO-30 in ESA WorldCover):
  - **Popravljeno**: ustja sedmih stranskih cest so zaokrožena brez raztrganih robov (`mouths: 'round'`), breg in zaplate zemlje ne segajo več na njihov asfalt; dodani manjkajoči cesti iz OpenStreetMap, Calle El Rincón (2810 m, levo, prvih 245 m) in cesta 416 (73 m za startno črto, levo, prvih 190 m), obe samo narisani in zaprti z zaporami; strmina desno 200–500 m je gozd (WorldCover: 94–100 % drevja), prej gola siva skala (`ground.woodSteep`, `trees.steep`).
  - **Se ujema**: stranske ceste so 0–0,5 m od OpenStreetMap; lebdečih predmetov in predmetov na cesti ni.
  - **Vprašanja za uporabnika**:
    1. **Odločeno: B, narejeno** (23. 12. 2026). **Dodatne hiše** (28, večinoma pod 42 m², Microsoft ML Buildings, ODbL): **A** brez, **B** z njimi. Slika (levo A, desno B; pri 1795, 1965 in 2365 m): [`docs/slike/ujarras/vprasanje-hise.webp`](../slike/ujarras/vprasanje-hise.webp).
    2. **Odločeno: B, narejeno** (23. 12. 2026). **Google Open Buildings** (odprta zbirka tlorisov prek Overture Maps, ODbL; uporabnik jo je izrecno dovolil, Google Maps, Earth in Street View ostanejo prepovedani; od 180 kandidatov do 120 m od ceste jih je v podatkih 154, seznam izpuščenih je zgoraj pri »Hiše«): **A** ne uporabimo, **B** dovolimo.
    3. **Odločeno: B, narejeno** (23. 12. 2026; **spremeni vožnjo**). **Višina ceste med 200 in 2000 m od starta** (bila je 8–25 m nižja, kot jo ima Copernicus): **A** pustimo, **B** popravimo po modelu. Cesta je zdaj višja za 3,7 m pri 200 m, 7,7 m pri 300 m, 15,6 m pri 500 m, 23,4 m pri 700 m, 13,6 m pri 1000 m, 16,4 m pri 1500 m, 21,9 m pri 1800 m in 9,5 m pri 2000 m; pri 40–90 m in 2080–2130 m se mehko vrne na prejšnjo, drugje je enaka (start 1026 m, cilj 1314 m, dolžina 3472 m). Največji naklon je 15 % (okoli 490 m od starta), prej 11 %: z mejo 12 % dvig 8–25 m ni izvedljiv, zato ima samo ta proga v preizkusu mejo 15 % (`grade` v `tests/lib/gore.js`, `naklon` v `tools/predogled/proge.json`). Križišča pri 1002, 1584 in 1674 m se cesti zdaj prilegajo na 0,1 m (prej ~1 m). Medalje: ponovni izračun da enake. Osebni rekordi se začnejo znova (`recId: 'ujarras3'`). Del razlike so lahko krošnje, ki jih model višin šteje zraven.
    4. **Še zastarelo** (že od podaljšanja 2. 12. 2026): zemljevid in prelet v meniju (`ROUTES.ujarras` v `js/routes.js`, `assets/maps/*-ujarras*`, višini v `js/menu-data.js`) kažeta staro cesto 0,7 km; potreben je nov komplet iz `maketa-menija/orodja/routes.py`.
- **Bolj podobno resnici, tretja faza** (24. 12. 2026; vsa proga prevožena s kamero za avtom, posnetek na 50 m naprej in nazaj, 138 posnetkov podnevi, po 9 v dežju in ponoči; stavbe primerjane z obrisi iz OpenStreetMap, breg s Copernicus GLO-30):
  - **Popravljeno** (`js/world-ujarras-zeleznica.js`): deset izmerjenih stavb (devet iz Google Open Buildings in ena iz Microsoft ML Buildings) ima sredino znotraj obrisa pokopališča Birrisito (OpenStreetMap w572403515). Narisane so bile kot dvo- in trinadstropne hiše z grobovi skoznje. Zdaj so nizke bele grobnice z ravno ploščo (visoke 2,5 m) na istih legah in tlorisih; grobovi se jim izognejo. Zid pokopališča se ustavi ob dveh stavbah, skozi kateri je prej tekel, grob pri 2850 m pa ne sega več skozi zid. Ovire za trk so iste. Barve sten in streh nekaterih drugih hiš so se zamenjale (naključni vrstni red graditelja), oblike in lege ne. Slike prej in potem so na veji `zbirna/faza-3-jure-d-2512` (`docs/slike/ujarras/`).
  - **Se ujema**: ob tirih ni stavb, v dežju in ponoči ni lukenj ali lebdečih predmetov.
  - **Odločitvi uporabnika** (24. 12. 2026):
    1. `ujarras-grobnice`: **A**, nizke grobnice na pokopališču ostanejo (vir ima samo tloris, oblika je približek).
    2. `ujarras-breg`: **B, narejeno**. **Strm breg desno 150–550 m od starta** je zdaj enakomeren in položnejši (`breg` v `js/tracks/ujarras.js`, `vrBreg` v skupni `js/world-vrsic.js`; brez zastavice se druge proge ne spremenijo). **Skupna funkcija je zaenkrat samo na veji `zbirna/faza-3-jure-d-2512`**; dokler ne pride na `main`, zastavica sama ne naredi nič. Cesta je tu 13–25 m nižja od modela višin (del razlike so lahko krošnje), zato je bila ob njej 14–20 m široka polica in za njo stena. Najstrmejši del (na 4–5 m, merjeno na 10 m ceste) je imel med 160 in 490 m 64–79°, zdaj ima 52–64°; Copernicus ima tam do 48°. Breg se začne 7 m za pregrado (~14 m od osi) in doseže model višin ~45 m od osi; začetek in dolžina brega sta **ocena**. Med 495 in 530 m je greben med krakoma ceste preozek (manj kot 13 m), zato tam ostane skoraj prejšnja oblika (do 58°); na prvih in zadnjih 25 m breg mehko preide v prejšnjega. Tla znotraj pregrad, ograje, os, višina in širina ceste so enake kot prej, simulirana dirka in dvoboj se končata z istimi številkami; drevesa, skale, živali in sence so se zamaknili po vsej progi, ne samo na bregu (naključni vrstni red graditelja). Narisana tla se od prejšnjih razlikujejo že ~3 m za ograjo (spremenjena so oglišča mreže od 7 m naprej, trikotniki med njimi pa segajo bližje). Slike so na veji `zbirna/faza-3-jure-d-2512` (`docs/slike/ujarras/`).
- **Bolj podobno resnici, četrta faza** (26. 12. 2026): nova podlaga, rastje, hiše, dolina in park; popis razlik z viri je v razdelku »Četrta faza« spodaj.
- **Pogled v dolino** (`js/world-ujarras.js`, `far`/`farDem` v `js/tracks/ujarras.js`, 28. 11. 2026): za koridorjem ceste (dlje od ~470 m) se do ~7,5 km vidi dolina Orosi – teren iz Copernicus GLO-30 (mreža 150 m), barve po rabi tal ESA WorldCover, **akumulacijsko jezero** v dolini (gladina 987,8 m, obseg po OpenStreetMap), **kavni nasadi** ob jezeru (sadovnjaki iz OpenStreetMap, eden označen s kavo) in **ruševine cerkve Ujarrás** (obris iz OpenStreetMap, ~1,1 km od razgledišča in ~520 m od ceste; zidovi 5–6 m in pročelje ~13 m z zvonico so približek po fotografiji s Commons, OSM višine nima; od 5. 12. 2026 tudi **pravi model v bližnjem svetu** – zidovi z okni, oporniki, pročelje z vrati in zvonico, trata, prod pot (po poteh iz OSM) in senčna drevesa –; celice terena okoli njih so vrnjene v daljni pogled in brez meglice roba, 5. 12. 2026). Med vožnjo se ne vidijo, ker kamera za avtom gleda navzdol; tudi na šestih slikah preleta pred kronometrom (1., 3., 5., 7., 9. in 11. sekunda) grebenov, jezera in ruševin ni (preverjeno 26. 12. 2026). Foto način in TV kamere ponovitve niso bili preverjeni. Od 26. 12. 2026 je med koridorjem in daljnim pogledom še **bližnja dolina**, glej »Četrta faza« spodaj.
- **Imena** (`names`, `fly`): napovedovalec ob razgledišču na polovici (1855 m od starta; Mirador de Ujarrás, zemljepisno ime iz OpenStreetMap) omeni dolino, jezero in ruševine; preletna kamera se ustavi tam. Dodelava 7. 12. 2026 (po OpenStreetMap, do 60 m od ceste): **železniški prehod** stare, opuščene proge proti Atlantiku (2842 m; preletna kamera se ustavi) in **pokopališče Birrisito** tik nad njim (2865 m, 10 m od ceste), oba z vrsticami napovedovalca (9. 12. 2026 premaknjeno na novo izhodišče, +995 m kot razgledišče). Druga imena ob cesti so imena ulic ali lokalov in jih igra ne uporablja. Ponovno preverjeno 8. 12. 2026 (OSM, do 60 m): drugih zemljepisnih zanimivosti ni; ob razgledišču napovedovalec jezero imenuje po OSM (jezero Cachí, Embalse de Cachí). Kavnih nasadov ob cesti OSM še vedno nima (ne rabe tal ne sadovnjakov do 400 m), zato ostanejo samo v daljnem pogledu ob jezeru.
- **Živali in oblaki** (`zivali`, `cloudTh`, 7. 12. 2026): belonosi nosati medved gorskega gozda Kostarike, govedo in konji na pašnikih ob cesti (raba tal ESA WorldCover: trava in pašniki), podrto drevo, smerokaz; senca oblakov 0,22 (nizki težki oblaki deževne dobe, malo temnejši kot privzeto).
- **Železniški prehod in pokopališče** (`js/world-ujarras-zeleznica.js`, po OpenStreetMap, 21. 12. 2026): stara opuščena proga (širina tirov 1067 mm) prečka cesto – zarjaveli tirnici na zaraščeni gredi, v asfaltu poravnani z voziščem, na vsaki strani Andrejev križ brez napisa; ob njej **pokopališče Birrisito** z nizkim belim zidom na obrisu iz OSM, vrati, belimi grobovi brez imen in desetimi nizkimi grobnicami na legah izmerjenih stavb (24. 12. 2026); ulico Calle El Rincón tik pred prehodom riše `js/world-ujarras-obcestje.js` (245 m, od 23. 12. 2026 samo tam). Samo videz: fizika, ograje in stranske ceste igre so enake. Izbira `ujarras-prehod-7-12` (`docs/vprasanja.md`): privzeto oboje, `?prehod=2` samo prehod, `?prehod=3` brez obojega. Približki: zid, vrata, razpored grobov in znaka niso v OSM. Star omet z vlago pri tleh, podstavki in plošče brez napisov so domneva (26. 12. 2026).
- **Gozd** (`js/world-ujarras-obcestje.js`, videz od 26. 12. 2026): drevesa stojijo, kjer jih ima ESA WorldCover: listavci z okroglo krošnjo (8–15 m), višji z ravno krošnjo (14–21 m), guarumo (8–13 m), drevesne praproti (2–5 m) in na odprtem oranžno cvetoča senčna drevesa (7–11 m); pod njimi praproti, širokolistno grmovje in odpadlo listje, na odprtih pobočjih goščava in visoka trava, ob cesti nizka trava; papige. Vrste so značilne za vlažni gorski pas, za posamezno mesto ob cesti vira ni (domneva).
- **Rastje po višini** (dodelava 9. 12. 2026): vsa cesta (1026–1314 m) je v istem pasu vlažnega gorskega gozda in pašnikov; gozdna meja je v Kostariki šele nad ~3000 m (páramo Talamanke), zato proga nima pasov ne gozdne meje.
- **Vreme in letni časi** (dodelava 9. 12. 2026, `out.noSnow` v `js/world-ujarras.js`, kot Chapman's Peak): na 9,8° N in 1026–1314 m sneg ne pade (zmrzal in sneg ima Kostarika le na najvišjih vrhovih, Chirripó nad ~3000 m). Zima igre (december–februar) je tu suha doba, zato je svet zelen kot poleti, dež ostane dež. Fizika zime (hladen asfalt, zimske medalje) ostane.
- **Zvoki okolja** (`js/sfx-okolje.js`, dodelava 9. 12. 2026): prava lega (9,83° N, najnižja točka 1026 m po OSM in Copernicus) da tropsko podnebje: podnevi škržati (tišje zaradi višine), ponoči murni, veter po višini. Lastni ptici kraja pred splošnimi: yigüirro (sivorjavi drozg, kostariška narodna ptica, počasno petje kratkih flavtastih fraz) in hripavo vreščanje jate papig nad gozdom; ob pašnikih kravji zvonci. Vse sintetizirano, brez posnetkov.
- **Cesta**: 9 m (do 25. 12. 2026 6,6 m), rumena črta na sredini (`road.line: 'yellow'`) in beli črti ob robu (`whiteEdges` v `js/world-ujarras.js`; odločitev uporabnika, 23. 12. 2026). Krpe zemlje ob robu so manjše in bolj blede (odločitev uporabnika, 23. 12. 2026); od 26. 12. 2026 so mehke lise v sami podlagi, ne več posebne ploskve (`paler` je odstranjen). **Padca čez rob ni**: kjer teren pada in na zunanji strani ostrejših ovinkov stoji odbojna ograja (`rails` graditelja gorskih cest).
- **Ljudje**: gledalcev je čim manj (redke mirne skupine), redarji in snemalci ob startu in cilju.
- **Dan dirke** (`js/world-ujarras-dan.js`, raziskava 9. 12. 2026; viri v `README.md`, »Zasluge«). Na cesti 224 avtomobilske dirke ni bilo in v Kostariki nismo našli gorske dirke po zaprti asfaltni cesti, zato je dan dirke sestavljen iz tega, kar viri povedo: (1) **zapore**: javno cesto za dirko dovoli ministrstvo za promet, zapre jo prometna policija; državni reli napove zaporo približno uro pred prvim avtom, gledalci smejo stati samo na nekaj določenih mestih; leta 2023 je čez Paraíso, Ujarrás, Cachí in Orosi z nadzorovanimi zaporami peljala kolesarska etapa. Naprave so po srednjeameriškem priročniku enotnih prometnih naprav (SIECA): oranžni stožci z belima pasovoma, zapornice iz desk z oranžno-belimi poševnimi črtami, oranžni sodi z belima pasovoma. Prometnik nosi svetlo modro srajco in temno modre hlače (uredba o uniformi). (2) **Redarji**: po Dodatku H športnega pravilnika FIA (gorske dirke) mora vsaka postaja videti prejšnjo in naslednjo, zato ena ob vsakem ovinku in približno vsakih 200 m (19 postaj, redarji v oranžnem). (3) **Reševanje**: belo reševalno vozilo z oranžnim pasom in posadka v rdečem, rdeče gasilsko vozilo ob startu, drugo reševalno vozilo za ciljem. (4) **Gledalci**: nič novih skupin, samo nekaj ljudi pri razgledišču (Mirador de Ujarrás); zeleni trak okoli dovoljenih mest in rdeče-beli na prepovedani zunanji strani ovinkov sta po varnostnih smernicah FIA za reli. V igri je vseh **8 stranskih cest** zaprtih (zapornica na vsaki bankini ob vrsti stožcev, prometnik). Vse stoji za pregradno črto, nič ne trči, brez napisov, znakov in znamk, vozila v svetlih barvah; brez novih materialov (meritev: največ +2 klica risanja). Iz virov se ni dalo določiti: barve vozil prometne policije, natančnih pasov na reševalnem vozilu, barve ograj in nadstreškov; spletnih strani s fotografijami (Wikimedia Commons, fia.com) seja ni mogla odpreti, zato je videz po opisih. Možnosti A/B/C s slikami: `docs/vprasanja.md` (`ujarras-dan-dirke`), `docs/slike/ujarras-dan-dirke/`; privzeta je **C** (polna oprema; odločitev uporabnika, 23. 12. 2026, prej B): jeklene ograje ob startu in cilju, gume na zunanji strani ostrih ovinkov, senčniki in gasilni aparati na postajah, prva pomoč in vlečni poltovornjak pri razgledišču, dve prenosni kabini ob startu; ta oprema je običajna na takih dirkah, za Ujarrás zanjo ni vira. **Vozilo ob zaporah** (odločitev uporabnika, zapisana 24. 12. 2026, `ujarras-vozilo` B): bel poltovornjak ob štirih zaporah stranskih cest (pri 40, 1572, 1666 in 2506 m) ima na strehi modro luč, brez oznak in napisov. Luč ne utripa in ne osvetljuje okolice; vira za videz vozil prometne policije nismo našli. Samo videz: lege, trki in vožnja so enaki.
- **Podatki**: sredinska črta, stranske ceste, razgledišče, park, parkirišča, reka Páez in dve makadamski cesti v dolini iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`). Viri so v `README.md`, »Zasluge«.
- **Približki**: drevesa, skale, živali in gledalci so razporejeni po rabi tal in naklonu, ne po resničnih legah; terasa razgledišča je poenostavljena in generična (vhodna stavba, bela ograja in trata so po fotografijah), kavni nasadi samo v daljnem pogledu (ob cesti 224 jih ni ne v WorldCover ne v OSM, preverjeno 5. 12. 2026; OSM ima ob cesti le dve točki, kavarno 23 m in zanimivost 41 m od nje, površine nasada pa ne), približki četrte faze so v razpredelnici spodaj, table generične (START, FINISH, HILL CLIMB), brez imen podjetij in prireditev.

- **Brez nevidne ograje** (31. 12. 2026, K1699, odločitev uporabnika kot pri Isuni): ob robu ceste ni več nevidne pregrade (prej 3368 m levo in 3488 m desno). Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, kot Killar in Isuna). OSM ob cesti nima vpisane nobene ograje ali zidu. Avto zato ustavi samo tisto, kar je narisano (`rock`, zapiše ga `tools/ujarras-ovire.mjs`): jeklene odbojne ograje, kovinske ograje ob startu in cilju, razgledišče z vhodno stavbo, zidom in koritom, hiše in breg na desni 220–510 m in 565–605 m po startu. Trakovi na količkih, redarji, gledalci, table, drevesa in grmi avta ne ustavijo. Tla do 14 m od sredine ceste so največ 1,1 m pod cesto (merjeno v igri vsakih 5 m), zato padca čez rob ni. Fizika vožnje je enaka. K1877 (31. 12. 2026): avto ustavi tudi zid pokopališča levo pri ~2832–2892 m, kjer je narisan (16–17 m od sredine ceste).
- **Izletna cona** (izmerjeno v igri 9. 12. 2026: `node tools/izletna-cona.js ujarras`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,8 m od roba): izletna cona je.

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: cesta je široka 9 m, prej 6,6 m; sredinska črta je enaka, ograje ob razširjenih odsekih so ostale na svojem mestu, kjer je bilo prostora.

## Četrta faza: bolj podobno resničnemu kraju (26. 12. 2026)

Naročilo uporabnika, 25. 12. 2026: veliko boljša grafika in realizem. Potek, širina ceste, fizika, ograje in kamere so enaki kot prej. Spremenjene so samo datoteke te proge.

### Razlike

»Vir« pomeni, da to potrjuje vir s številko iz seznama spodaj. »Domneva« pomeni, da za ta kraj vira nimamo in je narisano po tem, kar je značilno za pas ali državo.

| Kaj | V resnici | V igri prej | Zdaj | Zanesljivost |
|---|---|---|---|---|
| Asfalt in rob | dvopasovna asfaltna cesta 224, omejitev 60 km/h | raven rob z enakim rjavim pasom po vsej dolžini | trava in zemlja se neenakomerno zajedata v rob asfalta do bele črte | cesta: vir 1; oblika roba: domneva |
| Bankina | nismo našli vira za širino, jarke, betonske mulde ali plazove | gladka sivozelena ploskev z bledimi krpami | trava različnih višin, mehke lise gole zemlje, višja trava ob ograji | domneva |
| Barva tal | trava: zelena/rdeča 1,02–1,07 in modra/rdeča 0,87; krošnje 1,03–1,14 in 0,89–0,91 (srednja vrednost s satelita, 6–64 m od ceste) | sivozelena, enotna po vsej dolžini | trava, gola zemlja in gozdna tla različnih tonov; satelitski odtenek iz skupne kode (`js/world-realizem5.js`) je bil že prej, modra je znižana za 16 % | ton: vir 2; znižanje modre in vzorec: domneva |
| Brežine in useki | desno 200–500 m od starta 94–100 % dreves | temna gladka ploskev s kroglastimi grmi | gozdna tla z odpadlim listjem in nizko zeleno podrastjo, praproti in širokolistno grmovje; prerasle so tudi najbolj strme gozdne brežine; temne mahovnate skale | gozd: vir 3; rastline, njihova gostota in skale: domneva |
| Gozd | vlažni gorski (premontanski) gozd, ~1950 mm dežja na leto, 72–94 drevesnih vrst na hektar | ena oblika drevesa iz nekaj ravnih ploskev | pet oblik dreves z listnatimi krošnjami, vsako malo drugačno | pas in raznolikost: viri 4–6; katera vrsta stoji kje: domneva |
| Odprta pobočja | trava in grmičevje 14–60 m od ceste | prazna trata | goščava in visoka trava, samo kjer ju ima raba tal; na pašnikih od 29. 12. 2026 krave, konji, popašena trava in grmi v skupinah | raba tal: vir 3; rastline in vzorec: domneva |
| Strehe hiš | 97,3 % hiš v državi ima pločevinasto streho | strme temne strehe, videz mestnih hiš | nizke strehe iz rebraste pločevine z napuščem; male lope s stenami iz desk ali pločevine | material: vir 7; naklon, barve in stene lop: domneva |
| Stene, vrtovi | vrste sten v državi (vir 19, 20), katera hiša ima katero: ni vira; nadstropja so odločitev uporabnika (23. 12. 2026) | enake stene z vrstami oken | omet v poljih, vrata, veranda, betonski podstavek, trata, banane in bugenvilije; od 29. 12. 2026 shojena zemlja ob hiši, venec, odtočne cevi in sledi dežja | domneva |
| Park ob razgledišču | pokošena svetlo zelena trata (zelena/rdeča 1,16–1,20), počivališča z mizami, 62 % brez dreves | pobočje kot drugod, zidane hišice | pokošena trata do roba ceste (na sliki igre na 2050 m v suhem 1,19; pred 29. 12. 2026 na istem mestu 1,23) in 12 odprtih nadstreškov na izmerjenih tlorisih | park: viri 1, 3 in 9; trata: vir 13; da je pokošen tudi pas do ceste in kateri tlorisi so počivališča: sklep |
| Vhodna stavba razgledišča | bela stavba z grobim ometom, ravna streha s temno modrim pasom in imenom kraja, stopnice, tanek drog, vrtni zid s sivim robom, korito z rdečim ingverjem in hortenzijami; zadaj druga bela stavba z enako streho | ni je bilo: skupna koda izpusti stavbe tik za ograjo | obe stavbi na izmerjenih tlorisih (prva 10,1 × 6,6 m), prva ~10 m dlje od ceste kot v resnici | oblika: vir 12; tlorisa: Overture Maps (glej »Hiše«); višine, vrata in okna druge stavbe, potek tlakovane poti: domneva |
| Bela ograja nad dolino | kvadratni stebrički s kapo, tri deske, rahlo cikcakasta; za njo rdeče cvetje in papaje | bela balustrada samo na terasi | enaka ograja ob robu parka in na terasi | oblika: viri 11 in 13; dolžina: domneva |
| Rob nad dolino, levo 370–432 m od starta | dolga bujna trava, temni stari štori z bromelijami, palma pod robom | raven siv travnat pas z redkimi stožčastimi grmički | pas šopov dolge trave, 5 štorov in 3 palme tik za mejo ceste | vir 14; lege in število: domneva |
| Dolina | pobočje se začne spuščati 45–90 m od ceste; v dolini rastejo gozd, pašniki in čajota (do 500 ha) | tla so se končala ~290–340 m od ceste, za njimi prazno | tla, gozd, pašniki, hiše, reka Páez, dve makadamski cesti in latniki čajote; meglica se začne dlje (`fogAt` 3; na ovinku pri 840–1130 m 1,1) | višine, raba tal, reka in cesti: viri 1, 3 in 8; katere parcele nosijo čajoto, širina reke in brzice, hiše v dolini: domneva |
| Makadam pri 42 m desno | stanovanjska ulica brez asfalta (`surface=unpaved`) | enobarvna rjava ploskev | zemlja s kolesnicama in travo na sredini | podlaga: vir 1; kolesnici in barva: domneva |
| Pokopališče | obris; oblike grobov vir nima | svetle gladke škatle | star omet, podstavki, plošče brez napisov, od 29. 12. 2026 del grobov v bledih barvah in rože ob križih; oblike, število in lege so enaki (izbira uporabnika `ujarras-grobnice` A) | obris: vir 1; videz: domneva |

**Ne rišemo, ker za to cesto ni vira**: betonske mulde, žive meje (v Kostariki so pogoste, vir 10, ob cesti 224 pa jih noben vir ne potrdi), žične ograje, električni drogovi, nasadi kave ob cesti, plazovi. Bela ograja stoji samo ob parku razgledišča (vir 13). **Luč in sušna meglica** nista spremenjeni (druga seja).

**Kaj se med vožnjo vidi**: kamera za avtom gleda strmo navzdol, zato se dolina odpre samo na nekaj mestih: levo 310–520 m, desno 670–800 m in 920–940 m, levo 1670–1700 m in 1880–1950 m od starta (izračunano samo po terenu, drevesa lahko pogled zakrijejo). Reka in makadamski cesti so narisane, a jih z avta skrijejo drevesa in hiše; tudi na šestih slikah preleta jih ni videti.

**Ravna črta v meglici**: na 680, 1230, 1700, 1850 in 1900 m je na drevesih vidna ravna črta, kjer jih seka plast meglice iz skupne kode (`cloudMist` v `js/render.js`); enaka je bila že prej in se z datotekami proge ne da odpraviti.

### Viri

Iz člankov in statistik so vzeta samo dejstva, brez slik in besedil. Viri 4–10 so bili prebrani v povzetkih iskalnika, ne v celoti. Fotografije 11–14 (Wikimedia Commons) so bile samo za primerjavo oblik in barv; v igri jih ni.

1. [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL): cesta 224 w67196925 in w247205698, cesta 10 w698803165, park w705644685, razgledna točka n8584241119, reka Páez w226424408.
2. Copernicus Sentinel-2, letni kompozit iz ESA WorldCover 2021: srednje vrednosti 14 000 pik 6–64 m od ceste (zapisane v `js/world-realizem5.js`).
3. ESA WorldCover 2021, raba tal na 10 m; višine Copernicus GLO-30.
4. Gozd ob kampusu v Paraísu, vlažni premontanski pas in padavine: <https://dialnet.unirioja.es/descarga/articulo/7689765.pdf>.
5. Popisa dreves na hektar: <https://revistas.uned.ac.cr/index.php/cuadernos/article/download/4412/6466/20570>, <https://revistas.tec.ac.cr/index.php/kuru/article/download/1372/1268/4457>.
6. Drevesa Osrednje doline: <https://tropicalstudies.org/rbt/attachments/volumes/vol31-2/23_Flores_Arboles.pdf>.
7. Material streh, raziskava gospodinjstev MICS 2011 (5411 primerov, cela država): <https://microdata.worldbank.org/catalog/3398/variable/F7/V1289?name=HC4>.
8. Čajota v dolini Ujarrás: <https://tec.ac.cr/hoyeneltec/print/539>, <https://www.infoagro.go.cr/wp-content/uploads/2026/02/CHAYOTE_CentralOriental_2026.pdf>; spremembe krajine: <https://revistas.ucr.ac.cr/index.php/rdialogos/article/view/6177>.
9. Park ob razgledišču, zelene površine in počivališča: <https://www.minube.com/tips/actualidad/paraiso-en-costa-rica-un-viaje-lleno-de-lugares-que-visitar>.
10. Žive meje v Kostariki: <https://link.springer.com/doi/10.1007/s10457-005-5831-5>.
11. »224, Provincia de Cartago, Costa Rica - panoramio (1).jpg«, CC BY 3.0, naloženo 26. 11. 2013 (visoka trava s semeni, papaja, strm gozd, polja z vrstami dreves): <https://commons.wikimedia.org/wiki/File:224,_Provincia_de_Cartago,_Costa_Rica_-_panoramio_(1).jpg>.
12. »224, Provincia de Cartago, Costa Rica - panoramio (2).jpg«, CC BY 3.0, naloženo 26. 11. 2013 (vhodna stavba): <https://commons.wikimedia.org/wiki/File:224,_Provincia_de_Cartago,_Costa_Rica_-_panoramio_(2).jpg>.
13. »224, Provincia de Cartago, Costa Rica - panoramio.jpg«, CC BY 3.0, naloženo 26. 11. 2013 (pokošena trata in bela ograja): <https://commons.wikimedia.org/wiki/File:224,_Provincia_de_Cartago,_Costa_Rica_-_panoramio.jpg>.
14. »Lago de la Represa de Cachí, Cartago, Costa Rica - panoramio.jpg«, CC BY-SA 3.0, 29. 12. 2010 (rob nad dolino, po koordinatah ~400 m od starta, levo): <https://commons.wikimedia.org/wiki/File:Lago_de_la_Represa_de_Cach%C3%AD,_Cartago,_Costa_Rica_-_panoramio.jpg>.

## Peti krog: svetloba, sence, drobne podrobnosti in hitrejša NIZKA (27. 12. 2026)

Spremenjeni sta samo `js/world-ujarras-obcestje.js` in vrstica `look` v `js/tracks/ujarras.js`; pot, višine, širine, fizika in golden so enaki.

- **Svetloba**: sonce malo toplejše in močnejše (1,28 → 1,5) ter nižje, nebo v sencah bolj modro, tla svetlejša, meglica manj siva. Sence dreves segajo dlje na cesto, senčni gozd ni več skoraj črn. Vrednosti so izbrane po videzu, ne izmerjene na kraju.
- **Gozdna tla**: lise sonca skozi krošnje (v dežju in ponoči jih ni).
- **Odpadlo listje** ob robu asfalta, samo pod drevesi, ki segajo do ceste; pod cvetočimi drevesi oranžni cvetni listi. Največ ga je ob robu, na voznem pasu skoraj nič.
- **Rože v bankini** v zaplatah po eno barvo: rumena (*Sphagneticola trilobata*, vir 15) in roza (*Impatiens walleriana*, vir 16). Da te vrste rastejo prav ob cesti 224, noben vir ne potrdi.
- **NIZKA je hitrejša**: tla berejo dve sličici namesto petih, listi se ne razkrajajo na robu, bližnje krošnje imajo dve ploskvi na šop namesto treh, na drevesa se senca ne bere; oddaljena dolina je ne bere na nobeni stopnji.

Čas sličice na NIZKA (844 × 390, programsko risanje, avto stoji, mediana, izmenično merjeno na istem računalniku; odstotek je razlika do `main`):

| Mesto | `main` | prejšnji krog | ta krog | klici / tisoč oglišč (`main` → ta krog) |
|---|---|---|---|---|
| 300 m | 229 ms | +31 % | 231 ms (+1 %) | 106/448 → 129/423 |
| 1500 m | 203 ms | +23 % | 200 ms (−1 %) | 113/437 → 123/366 |
| 1850 m | 263 ms | +25 % | 248 ms (−6 %) | 123/471 → 137/497 |
| 2300 m | 214 ms | +20 % | 210 ms (−2 %) | 119/407 → 126/375 |
| 2850 m | 229 ms | +28 % | 249 ms (+9 %) | 127/441 → 125/438 |

Prejšnji krog je bil merjen v ločenem nizu, z enakim postopkom in svojo primerjavo z `main`.

**Ostane v skupni kodi**: ravna črta v meglici (`cloudMist` v `js/render.js`), najbolj vidna na 1850 m.

Dodatna vira (prebrana v povzetkih iskalnika, ne v celoti):

15. *Sphagneticola trilobata*, v Kostariki precej pogosta, rumeni cvetovi: <https://www.mobot.org/MOBOT/research/Edge/jul13/jul13lea.shtml>, <https://tramil.net/en/plant/sphagneticola-trilobata>.
16. *Impatiens walleriana* (»china«), v Kostariki pogosto podivjana: <https://floracostaricensis.myspecies.info/magnoliopsida/impatiens-walleriana>; barva v igri je domneva.

**Popravek 28. 12. 2026**: bele rože so odstranjene, ker zanje ni vira.

## Šesti krog: značaj kraja (28. 12. 2026)

Spremenjen je samo `js/world-ujarras-obcestje.js`; pot, višine, širine, fizika in golden so enaki.

- **Gunera** (*Gunnera insignis*, »sombrilla de pobre«, vir 17): 830 rastlin v skupinah na gozdnatih brežinah, okrogli krpati listi, široki približno 1 do 2,5 m, na rdečkastih pecljih. Višina proge (1026 do 1314 m) je v razponu, ki ga za vrsto navajajo viri. **Domneva**: da raste prav ob cesti 224, kje natanko in kako gosto.
- **Bromelije na drevesih** (vir 18): na 553 večjih drevesih po več skupaj, na deblu in vejah; približno tretjina rdečkastih. Raziskava, po kateri so razporejene, je iz okolice Monteverdeja na podobni višini, ne iz Ujarrása. **Domneva**: delež dreves, število, velikost in barva.
- Oblakov ali megle na določeni višini ni dodanih, ker vira za Ujarrás ni. (Od 1. 1. 2027 po naročilu uporabnika leži pas oblaka čez cesto med 2540 in 2860 m proge, na 1262–1283 m višine, `js/world-visina.js`; lega je izbrana za videz, ne izmerjena; snega ni.)
- Na NIZKA ima gunera štiri ravne liste brez pecljev, bromelije pa so tri na drevo.
- **Gozdna tla na strmini, NIZKA**: strme ploskve berejo sliko tal s strani (kot na višjih stopnjah), zato pri 300 m ni več dolgih rjavih prog.

Čas sličice na NIZKA (844 × 390, programsko risanje, avto stoji, mediana, izmenično merjeno na istem računalniku, `main` 28. 12.):

| Mesto | `main` | ta krog | klici / tisoč oglišč (`main` → ta krog) |
|---|---|---|---|
| 300 m | 212 ms | 218 ms (+3 %) | 106/448 → 130/433 |
| 1100 m | 197 ms | 213 ms (+8 %) | 122/417 → 129/403 |
| 2850 m | 213 ms | 231 ms (+8 %) | 127/441 → 125/442 |

**Manjka v skupni kodi**: položnejši breg desno 150 do 550 m (`breg` v `js/tracks/ujarras.js`) še ne deluje, ker funkcije `vrBreg` (`js/world-vrsic.js`) ni na `main`.

Dodatna vira (prebrana v izvlečkih iskalnika, ne v celoti; besedila in slike niso prevzeti):

17. *Gunnera insignis* v Kostariki: vlažna območja na 1000 do 2400 m, <https://revistas.ucr.ac.cr/index.php/rbt/article/view/24513>; primerki iz provinc Cartago in San José, <https://plantidtools.fieldmuseum.org/en/rrc/catalogue/3111034>; rastlina ob cesti 9, <https://umedia.lib.umn.edu/item/p16022coll361:27001>; listi do približno 3 m (revija), <https://howlermag.com/?p=62822>.
18. Bromelije na drevesih v vlažnem gozdu na 950 do 1200 m (okolica Monteverdeja), tudi na gozdnem robu in drevesih na pašnikih: <https://pure.uva.nl/ws/files/1057533/68269_Cascante_Marin_et_al_Journal_of_Tropical_Ecology_2009.pdf>; gosto na nekaj večjih drevesih, na deblih in vejah: <https://kerwa.ucr.ac.cr/items/a09597d1-29e2-4944-af84-91858be90c5c>.

## Sedmi krog: materiali od blizu (28. 12. 2026)

Spremenjeni so `js/world-ujarras.js`, `js/world-ujarras-zeleznica.js` in (samo za hitrost) `js/world-ujarras-obcestje.js`; pot, višine, širine, fizika in golden so enaki.

- **Stene hiš ob progi** imajo sliko materiala: omet s sledovi vode, montažne plošče med stebrički (vir 20), deske, spodaj zidaki; lope deske ali pločevino. Vrste sten so v popisu gospodinjstev (vir 19). **Domneva**: katera hiša ima katero steno, deleži, mere in obledelost.
- **Razgledišče, vhod in kiosk**: glinena streha, ploščice na tleh, kamnit podporni zid, omet. **Domneva**: videz in mere.
- **Pokopališče**: grobovi, zidovi in visoka lopa imajo obledel, od vode progast omet. **Domneva**.
- Vse je ena sama v igri narisana slika (512 × 1024), brez tujih slik.
- **Hitrost**: rastje se riše od bližnjega k daljnemu in tla za njim; na NIZKI se senca na tleh bere petkrat namesto sedemnajstkrat; listje in tla manj ostrijo sliko pod kotom.

Čas sličice (844 × 390, programsko risanje brez grafične kartice, avto stoji, brez tekmecev, kamera za avtom, mediana 9 izmeničnih zagonov, `main` 35b6786, 28. 12.; mesta so metri od štarta, ta je 190 m za začetkom osi, torej je 890 m tu 1080 m po osi):

| Mesto (od štarta) | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 300 m | 140 → 140 ms (0 %) | 136 → 137 ms (+1 %) | 165 → 151 ms (−9 %) | 170 → 158 ms (−7 %) | 224 → 216 ms (−3 %) | 230 → 218 ms (−5 %) |
| 870 m | 141 → 142 ms (+1 %) | 137 → 139 ms (+1 %) | 164 → 162 ms (−2 %) | 164 → 158 ms (−4 %) | 226 → 222 ms (−2 %) | 218 → 211 ms (−4 %) |
| 890 m | 142 → 145 ms (+2 %) | 138 → 132 ms (−4 %) | 166 → 165 ms (−1 %) | 166 → 174 ms (+4 %) | 226 → 225 ms (0 %) | 218 → 207 ms (−5 %) |
| 910 m | 140 → 149 ms (+7 %) | 136 → 136 ms (0 %) | 168 → 166 ms (−1 %) | 162 → 153 ms (−6 %) | 228 → 221 ms (−3 %) | 221 → 212 ms (−4 %) |
| 940 m | 148 → 145 ms (−2 %) | 138 → 136 ms (−2 %) | 172 → 161 ms (−7 %) | 163 → 154 ms (−6 %) | 232 → 211 ms (−9 %) | 224 → 205 ms (−8 %) |
| 1060 m | 134 → 124 ms (−7 %) | 134 → 120 ms (−10 %) | 152 → 132 ms (−13 %) | 157 → 139 ms (−11 %) | 211 → 178 ms (−16 %) | 211 → 179 ms (−15 %) |
| 1100 m | 129 → 128 ms (−1 %) | 126 → 126 ms (0 %) | 143 → 140 ms (−2 %) | 147 → 146 ms (−1 %) | 198 → 197 ms (−1 %) | 198 → 198 ms (0 %) |
| 1130 m | 121 → 127 ms (+5 %) | 118 → 126 ms (+7 %) | 137 → 138 ms (+1 %) | 139 → 142 ms (+2 %) | 189 → 190 ms (+1 %) | 189 → 193 ms (+2 %) |
| 1500 m | 120 → 113 ms (−6 %) | 114 → 109 ms (−4 %) | 135 → 121 ms (−11 %) | 142 → 127 ms (−10 %) | 178 → 163 ms (−9 %) | 178 → 165 ms (−7 %) |
| 1850 m | 156 → 144 ms (−8 %) | 152 → 143 ms (−6 %) | 178 → 156 ms (−12 %) | 176 → 155 ms (−12 %) | 234 → 206 ms (−12 %) | 226 → 205 ms (−10 %) |
| 2300 m | 124 → 117 ms (−6 %) | 124 → 118 ms (−5 %) | 127 → 124 ms (−3 %) | 136 → 126 ms (−7 %) | 190 → 175 ms (−8 %) | 192 → 173 ms (−10 %) |
| 2850 m | 134 → 140 ms (+5 %) | 132 → 136 ms (+3 %) | 145 → 147 ms (+2 %) | 157 → 153 ms (−3 %) | 199 → 202 ms (+1 %) | 198 → 202 ms (+2 %) |

Klici risanja in oglišča (suho):

| Mesto (od štarta) | NIZKA klici | NIZKA oglišča | SREDNJA klici | SREDNJA oglišča | VISOKA klici | VISOKA oglišča |
|---|---|---|---|---|---|---|
| 300 m | 107 → 130 | 459k → 440k | 126 → 146 | 694k → 509k | 140 → 148 | 826k → 596k |
| 870 m | 141 → 156 | 584k → 565k | 174 → 178 | 879k → 638k | 188 → 184 | 1145k → 710k |
| 890 m | 135 → 148 | 568k → 550k | 166 → 173 | 858k → 623k | 180 → 179 | 1105k → 695k |
| 910 m | 130 → 151 | 550k → 545k | 161 → 173 | 830k → 628k | 176 → 178 | 1102k → 697k |
| 940 m | 134 → 146 | 562k → 520k | 153 → 169 | 808k → 605k | 165 → 167 | 1015k → 658k |
| 1060 m | 122 → 120 | 460k → 392k | 132 → 130 | 604k → 409k | 143 → 135 | 773k → 459k |
| 1100 m | 127 → 130 | 430k → 397k | 140 → 144 | 535k → 431k | 156 → 145 | 766k → 502k |
| 1130 m | 128 → 125 | 431k → 376k | 143 → 140 | 542k → 409k | 152 → 139 | 693k → 471k |
| 1500 m | 120 → 127 | 485k → 382k | 127 → 140 | 590k → 388k | 146 → 142 | 716k → 411k |
| 1850 m | 129 → 148 | 489k → 542k | 145 → 171 | 573k → 583k | 172 → 173 | 775k → 612k |
| 2300 m | 123 → 127 | 426k → 409k | 138 → 145 | 547k → 453k | 150 → 147 | 701k → 459k |
| 2850 m | 129 → 130 | 456k → 449k | 133 → 137 | 523k → 479k | 153 → 144 | 754k → 524k |

**Na nobenem mestu ni več kot 7 % počasneje od `main`.** Prihranek:

- **Megla**: vidna razdalja je na tej progi trikratna (pogled v dolino), na ovinku proti dolini (okoli 840–1130 m) pa 1,1-kratna, s prehodom na 130 m. Kamera tam gleda navzdol na cesto, zato se daljna cesta, gozd in strehe v sliki skoraj niso videli, risali pa so se.
- **Krošnje** ne sprejemajo senc (mečejo jih še vedno): na sliki skoraj brez razlike, prej okoli 15 % časa sličice na 1100–1130 m.
- **Podrast** je gostejša samo prve metre ob cesti, dlje redkejša; na SREDNJI je kot na NIZKI, na NIZKI je rob ceste še malo redkejši. Podrast ne meče senc.
- **Tla** berejo na SREDNJI in NIZKI dve sliki namesto petih; na VISOKI senco petkrat namesto sedemnajstkrat.
- **Drevesa** stojijo na istih mestih; krošnje so podrobne do 16 m od ceste, senco na VISOKI mečejo do 10 m od roba.

Dodatna vira (prebrana v izvlečkih iskalnika, ne v celoti; besedila in slike niso prevzeti):

19. Material zunanjih sten v državni anketi gospodinjstev (INEC, ENAHO): opeka ali zidak, zócalo, les, montažne plošče, pločevina; brez deležev za Ujarrás: <https://catalog.ihsn.org/catalog/7036/variable/F2/V571?name=V3>.
20. Montažni stebrički z vodoravnimi betonskimi ploščami, pogosti pri socialnih stanovanjih v Kostariki: <https://revistas.ucr.ac.cr/index.php/rmateriales/article/view/2105>.

## Osmi krog: druga primerjava z resničnostjo (28. 12. 2026)

Spremenjen je samo `js/world-ujarras-obcestje.js`; pot, višine, širine, fizika in golden so enaki. Primerjano je z OSM, ESA WorldCover (drevesni pokrov) in Sentinel-2 (barva od zgoraj). Overpass (OSM) in Wikimedia Commons iz delovnega okolja nista bila dosegljiva, zato novih podatkov od tam ni.

| Kaj | V virih | Prej | Zdaj |
|---|---|---|---|
| Gozdni rob | vlažen gozd z več plastmi (vira 4 in 11); WorldCover kaže drevesni pokrov tik ob cesti | za podrastjo se je videlo golo pobočje med debli | mlada drevesa in visoka podrast zapirajo rob |
| Barva krošenj | Sentinel-2: zelena/rdeča 1,03–1,14, modra/rdeča 0,89–0,91 | v sliki igre 1,41 in 0,56 | 1,35 in 0,75 |
| Tla pod drevesi | – | živo rumene lise sonca | bledejše, mehkejše lise |

Barva je povprečje devetih istih izrezov krošenj na 760, 1200, 2100 in 2650 m od štarta. Delež tal, ki jih v celicah z drevesnim pokrovom zakrije rastje (VISOKA):

| Od roba | Prej | Zdaj |
|---|---|---|
| okoli 5 m | 40 % | 74 % |
| okoli 10 m | 63 % | 82 % |
| 20 m | 67 % | 72 % |
| 30 m | 66 % | 66 % |

**Domneva**: gostota, višina in vrste mladih dreves ter to, da je rob sklenjen. WorldCover šteje za drevesni pokrov že celico z vsaj 10 % krošenj, zato sklenjenosti sam ne dokazuje. Barva je samo delno približana satelitski, ker so v satelitskem slikovnem elementu tudi sence in vrzeli, list od blizu pa je bolj zelen.

Skladi treh gum ob ograji ostajajo (odločitev uporabnika, 23. 12.).

VISOKA je bila pri »Grafika: Normalno« in s cenejšimi sencami (telefon) na 300, 890, 1100 in 1130 m 10–16 % počasnejša od `main`. Zato se je na njej spremenilo troje (spodaj; NIZKA in SREDNJA sta v tem krogu ostali enaki, pozneje pa sta se spremenili tudi onidve: listje na NIZKI bere senco enkrat in brez mehkega filtra, na SREDNJI enkrat z njim, sence dreves in visoko travo opisuje deveti krog):

- listje bere senco res enkrat; prej je mehki filter iz `js/render-senca.js` ostal in jo bral še 16-krat;
- tla berejo tri slike namesto štirih, podrast ob cesti pa se od strani ne razkraja več;
- polnejše oblike podrasti segajo 1,8 m od roba (prej 3 m), mlada drevesa imajo štiri kartice v obroču (prej pet), podrast in nizko rastje se rišeta do 78 % prejšnje razdalje.

Čas sličice v ms, `main` 35b6786 → veja, merjen kot v sedmem krogu (28. 12.):

| Mesto (od štarta) | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 300 m | 148 → 140 (−5 %) | 162 → 159 (−2 %) | 165 → 156 (−6 %) | 177 → 164 (−8 %) | 226 → 178 (−21 %) | 228 → 176 (−23 %) |
| 870 m | 144 → 153 (+6 %) | 152 → 156 (+3 %) | 168 → 164 (−2 %) | 169 → 166 (−2 %) | 227 → 186 (−18 %) | 218 → 172 (−21 %) |
| 890 m | 141 → 146 (+4 %) | 164 → 165 (+1 %) | 171 → 171 (0 %) | 164 → 159 (−3 %) | 229 → 189 (−18 %) | 218 → 172 (−21 %) |
| 910 m | 140 → 150 (+7 %) | 146 → 148 (+2 %) | 174 → 177 (+2 %) | 185 → 178 (−3 %) | 235 → 190 (−19 %) | 220 → 175 (−20 %) |
| 940 m | 149 → 146 (−2 %) | 155 → 151 (−3 %) | 186 → 171 (−8 %) | 181 → 165 (−9 %) | 242 → 186 (−23 %) | 226 → 175 (−23 %) |
| 1060 m | 137 → 129 (−6 %) | 166 → 151 (−9 %) | 162 → 152 (−6 %) | 167 → 154 (−8 %) | 213 → 157 (−26 %) | 211 → 155 (−26 %) |
| 1100 m | 132 → 132 (0 %) | 135 → 136 (+1 %) | 148 → 151 (+2 %) | 177 → 171 (−3 %) | 198 → 166 (−16 %) | 200 → 162 (−19 %) |
| 1130 m | 127 → 131 (+3 %) | 133 → 139 (+4 %) | 147 → 150 (+3 %) | 154 → 163 (+6 %) | 195 → 168 (−14 %) | 189 → 164 (−13 %) |
| 1500 m | 124 → 118 (−5 %) | 141 → 121 (−14 %) | 137 → 127 (−7 %) | 162 → 139 (−14 %) | 186 → 144 (−23 %) | 180 → 140 (−22 %) |
| 1850 m | 160 → 149 (−7 %) | 170 → 157 (−8 %) | 181 → 160 (−11 %) | 184 → 167 (−9 %) | 237 → 191 (−20 %) | 229 → 186 (−19 %) |
| 2300 m | 130 → 126 (−3 %) | 134 → 131 (−2 %) | 141 → 128 (−10 %) | 149 → 130 (−13 %) | 198 → 156 (−21 %) | 189 → 153 (−19 %) |
| 2850 m | 139 → 147 (+6 %) | 144 → 149 (+3 %) | 150 → 157 (+5 %) | 151 → 156 (+4 %) | 205 → 176 (−14 %) | 201 → 178 (−12 %) |

VISOKA z drugimi nastavitvami:

| Mesto (od štarta) | »Normalno« suho | »Normalno« dež | cenejše sence suho | cenejše sence dež | »Normalno« in cenejše sence suho | »Normalno« in cenejše sence dež |
|---|---|---|---|---|---|---|
| 300 m | 168 → 148 (−12 %) | 165 → 147 (−11 %) | 161 → 159 (−2 %) | 151 → 154 (+2 %) | 136 → 134 (−2 %) | 135 → 137 (+1 %) |
| 870 m | 176 → 156 (−11 %) | 169 → 145 (−14 %) | 156 → 159 (+2 %) | 155 → 150 (−4 %) | 141 → 140 (0 %) | 138 → 133 (−3 %) |
| 890 m | 173 → 159 (−8 %) | 172 → 151 (−12 %) | 158 → 158 (0 %) | 152 → 150 (−1 %) | 138 → 141 (+2 %) | 134 → 134 (−1 %) |
| 910 m | 176 → 159 (−10 %) | 171 → 150 (−12 %) | 159 → 162 (+2 %) | 153 → 150 (−2 %) | 140 → 144 (+2 %) | 134 → 133 (−1 %) |
| 940 m | 179 → 152 (−15 %) | 173 → 149 (−14 %) | 162 → 155 (−4 %) | 154 → 152 (−2 %) | 143 → 139 (−2 %) | 137 → 134 (−2 %) |
| 1060 m | 166 → 140 (−15 %) | 160 → 131 (−19 %) | 143 → 136 (−5 %) | 142 → 133 (−7 %) | 125 → 116 (−7 %) | 127 → 120 (−6 %) |
| 1100 m | 156 → 135 (−14 %) | 152 → 132 (−13 %) | 135 → 140 (+3 %) | 135 → 141 (+4 %) | 118 → 121 (+2 %) | 122 → 124 (+1 %) |
| 1130 m | 147 → 136 (−7 %) | 144 → 136 (−6 %) | 131 → 138 (+6 %) | 130 → 138 (+7 %) | 112 → 120 (+7 %) | 116 → 126 (+8 %) |
| 1500 m | 148 → 121 (−18 %) | 140 → 117 (−16 %) | 130 → 121 (−7 %) | 131 → 121 (−8 %) | 110 → 102 (−8 %) | 117 → 107 (−9 %) |
| 1850 m | 190 → 172 (−10 %) | 180 → 160 (−11 %) | 166 → 153 (−8 %) | 164 → 153 (−7 %) | 147 → 135 (−8 %) | 148 → 145 (−2 %) |
| 2300 m | 148 → 129 (−13 %) | 145 → 124 (−14 %) | 138 → 126 (−8 %) | 137 → 125 (−9 %) | 116 → 107 (−8 %) | 127 → 114 (−10 %) |
| 2850 m | 179 → 158 (−12 %) | 163 → 151 (−8 %) | 148 → 142 (−4 %) | 147 → 140 (−4 %) | 127 → 127 (0 %) | 133 → 132 (0 %) |

Klici risanja in oglišča (suho):

| Mesto (od štarta) | NIZKA klici | NIZKA oglišča | SREDNJA klici | SREDNJA oglišča | VISOKA klici | VISOKA oglišča |
|---|---|---|---|---|---|---|
| 300 m | 107 → 130 | 459k → 442k | 126 → 146 | 694k → 521k | 140 → 147 | 826k → 590k |
| 870 m | 141 → 156 | 584k → 565k | 174 → 178 | 879k → 647k | 188 → 182 | 1145k → 702k |
| 890 m | 135 → 148 | 568k → 551k | 166 → 173 | 858k → 634k | 180 → 176 | 1105k → 661k |
| 910 m | 130 → 151 | 550k → 546k | 161 → 173 | 830k → 639k | 176 → 174 | 1102k → 672k |
| 940 m | 134 → 146 | 562k → 521k | 153 → 169 | 808k → 615k | 165 → 166 | 1015k → 647k |
| 1060 m | 122 → 120 | 460k → 393k | 132 → 130 | 604k → 416k | 143 → 134 | 773k → 452k |
| 1100 m | 127 → 130 | 430k → 398k | 140 → 144 | 535k → 442k | 156 → 141 | 766k → 458k |
| 1130 m | 128 → 125 | 431k → 377k | 143 → 140 | 542k → 417k | 152 → 137 | 693k → 458k |
| 1500 m | 120 → 127 | 485k → 382k | 127 → 140 | 590k → 391k | 146 → 142 | 716k → 409k |
| 1850 m | 129 → 148 | 489k → 542k | 145 → 171 | 573k → 584k | 172 → 172 | 775k → 609k |
| 2300 m | 123 → 127 | 426k → 409k | 138 → 145 | 547k → 454k | 150 → 147 | 701k → 456k |
| 2850 m | 129 → 130 | 456k → 449k | 133 → 137 | 523k → 484k | 153 → 142 | 754k → 506k |

**Na mestih in pri nastavitvah iz teh tabel ni bilo več kot 9 % počasneje od `main`.** Mesta 400 m od štarta ta krog ni meril; tam je bila razlika večja, odpravlja in meri jo deveti krog. Podrast in nizko rastje pod mladimi drevesi, ki ju ne bi bilo videti, nista narisana.

## Deveti krog: hitrost med 200 in 1100 m (28. 12. 2026)

Pregled petega kroga je pokazal, da je veja na 210 m od štarta 19–22 % in med 310 in 1010 m 9–15 % počasnejša od `main`. Prvo je bilo po osmem krogu že odpravljeno. Ostali so 410 m (NIZKA +21 %, VISOKA +11 %) in na NIZKI 1110 m (+13 %). Vzroka sta bila dva:

- **sence dreves ob cesti na NIZKI** (10–13 ms na sličico): senco je metala vsaka druga kartica krošnje, tudi globoko v gozdu, in listje je senco bralo z mehkim filtrom. Zdaj velja isto kot na višjih ravneh: senco mečejo drevesa do 10 m od ceste in listje jo prebere enkrat. Senco meče vsaka šesta kartica (na SREDNJI in VISOKI vsaka osma, prej šesta), zato so sence krošenj na cesti nekoliko redkejše;
- **visoka trava na robu prepada** (178–244 m od štarta, 260 šopov): bila je polovica vseh trikotnikov rastja v kadru. Šop ima zdaj sedem listov iz dveh delov (NIZKA šest) namesto enajstih iz treh, listi so nekoliko širši.

Preizkušeno in opuščeno, ker ni prineslo nič: risanje rastja za avtom brez izreza, vrstni red dreves od ceste navzven, manj kartic v krošnjah druge vrste.

Čas sličice v ms, `main` 88f0078 → veja, kamera za avtom 1,4, 640 × 360, programsko risanje, mediana 15 parov. V oklepaju je mediana razlik v parih. Meja je +10 %.

410 m od štarta (najslabše mesto):

| Raven in nastavitev | Suho | Dež |
|---|---|---|
| VISOKA »Visoko« | 171,8 → 138,6 (−19 %) | 170,0 → 139,0 (−20 %) |
| VISOKA »Normalno« | 123,8 → 110,3 (−10 %) | 125,4 → 113,1 (−11 %) |
| VISOKA »Visoko« in cenejše sence | 114,9 → 121,4 (+7 %) | 115,4 → 124,8 (+8 %) |
| VISOKA »Normalno« in cenejše sence | 100,8 → 106,1 (+6 %) | 104,8 → 111,7 (+8 %) |
| SREDNJA »Normalno« | 123,5 → 123,7 (+2 %) | 121,8 → 119,9 (−1 %) |
| SREDNJA »Normalno« in cenejše sence | 97,5 → 98,2 (+3 %) | 95,3 → 98,0 (+3 %) |
| NIZKA »Normalno« | 96,8 → 90,3 (−7 %) | 97,8 → 92,6 (−7 %) |
| NIZKA »Normalno« in cenejše sence | 80,8 → 80,6 (−1 %) | 80,2 → 81,0 (+1 %) |

Pregled proge s 4 pari (razlika v parih; cenejše sence, kjer je razlika do `main` največja). Zvezdica: ponovljeno s 15 pari, ker je bila točka v pregledu blizu meje ali nad njo.

| Od štarta | VISOKA »Normalno« suho / dež | VISOKA »Visoko« suho / dež | SREDNJA suho / dež | NIZKA suho / dež |
|---|---|---|---|---|
| 210 m | −8 / −6 % | −6 / −2 % | −24 / −10 % | −6 / −17 % |
| 310 m | −3 / −1 % | −7 / −3 % | −11 / −4 % | −11 / −19 % |
| 510 m | −1 / −5 % | −2 / 0 % | +5 / +5 % | −1 / −3 % |
| 610 m | 0 / −4 % | −9 / −8 % | +3 / −1 % | −3 / −3 % |
| 710 m | −4 / −20 % | −4 / −7* % | −5 / −7 % | −10 / −7 % |
| 810 m | −10 / −7 % | ni merjeno | −12 / −9 % | −12 / −10 % |
| 910 m | +1 / +6 % | −3 / 0* % | −3 / −7 % | 0 / −12 % |
| 1010 m | −8 / −12 % | −14 / +6 % | −6 / −17 % | −8 / −8 % |
| 1110 m | −4 / +2 % | +7 / +6* % | −1* / +7 % | 0 / +6 % |
| 2010 m | −3 / −12 % | −7* / −19 % | −18 / −19 % | −10 / −10 % |
| 2110 m | −4 / +4 % | +2 / −1 % | −1 / +5 % | 0 / −6 % |
| 3010 m | +5* / +1 % | +1* / −1* % | +2 / −5 % | −7 / 0 % |
| 3210 m | −8 / −5 % | ni merjeno | −4 / −6 % | −10 / −12 % |

Pred ponovitvijo so kazale največ: 1110 m VISOKA »Visoko« dež +16 %, 710 m isto +17 %, 3010 m VISOKA »Normalno« suho +16 %. Točka s 4 pari ima torej raztros okoli ±10 % ali več.

Na 410 m je klicev risanja 129 (`main` 119) in 400 tisoč oglišč (`main` 654 tisoč); največ klicev po progi je 267 na 3010 m, kot pred tem krogom.

## Deseti krog: deset najšibkejših mest (29. 12. 2026)

Mesta so izbrana na slikah iz kamere za avtom, NIZKA in VISOKA. Trasa, višine in fizika vožnje so enake, spremenjene so samo datoteke te proge.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| 1. Pašnik na 2300 m | nobene živali | devet krav levo od ceste, dve se premikata | pašnik: raba tal, vir 3; krave: domneva |
| 2. Tla globlje v gozdu | gola rjava tla, najbolj na NIZKA | podrast in listje, gola zemlja samo v zaplatah | gozd: vir 3; tla: domneva |
| 3. Pašnika na 1400 in 3000–3200 m | prazna | šest krav na 1412 m, trije konji na 3055 m | kot 1 |
| 4. Grmi na pašnikih | enakomerno posejane okrogle pike | grmi v skupinah, vmes popašena trava s šopi | domneva |
| 5. Robovi stranskih cest (1050, 1660, 2240 m) | raven rob asfalta | trava neenakomerno sega čez rob | domneva |
| 6. Okolica hiš | trava do stene | shojena zemlja ob hiši | domneva |
| 7. Stene višjih hiš | gladke | venec med nadstropji, sledi dežja (ne na NIZKA), odtočne cevi, temnejši podstavek; število nadstropij je enako | domneva |
| 8. Pokopališče | vsi grobovi enaki | del grobov v bledih barvah, rože ob križih, shojena tla vmes; oblike, število in lege so enaki | domneva |
| 9. Senčniki gledalcev | enobarvna plošča | osem polj v dveh barvah, rob, zložljiv stol in hladilna torba, brez napisov | domneva |
| 10. Trata parka (2050 m) | preveč živo zelena, zelena/rdeča 1,23 | 1,19 v suhem, 1,21 v dežju (vir 13: 1,16–1,20) | vir 13 |

Ostra črta v meglici na 1850 m (`cloudMist`) je zapisana, a ni spremenjena.

### Meritve

Čas slike, osnova `94e161b7f` proti veji, 844×390, 15 izmeničnih parov na točko, kamera za avtom (zoom 1,4), mediana razmerij v parih. Točke so 410, 1050, 1110, 1660, 2300, 2800 in 3010 m; »NIZKA suho« ima še 250, 700, 1400, 2050 in 2400 m, »Visoko« je brez 410 in 1110 m. Programski WebGL, zato samo za primerjavo.

| Nastavitev | Povprečje | Najslabša točka |
|---|---|---|
| NIZKA »Normalno«, suho | +0,4 % | +2,3 % (410 m) |
| NIZKA »Normalno«, dež | +1,0 % | +3,1 % (410 m) |
| NIZKA »Normalno« in cenejše sence, suho | +0,5 % | +1,9 % (2300 m) |
| SREDNJA »Normalno«, suho | +0,7 % | +2,1 % (1660 m) |
| VISOKA »Normalno«, suho | +1,5 % | +2,7 % (2300 m) |
| VISOKA »Normalno«, dež | +1,3 % | +6,3 % (1110 m) |
| VISOKA »Visoko«, suho | −0,4 % | +1,8 % (2300 m) |

Na teh točkah je največ 173 klicev risanja in 577 tisoč oglišč (osnova 172 in 569 tisoč, obe na 1660 m); največje povečanje je 7 klicev in 16 tisoč oglišč na 2300 m.
