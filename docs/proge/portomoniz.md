# Porto Moniz, Portugalska (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `portomoniz` (`js/tracks/portomoniz.js`)

Zadnji del regionalne ceste ER101 na severozahodnem rtu Madeire, od vasi Santa po strmem severnem pobočju nad Atlantikom do mesteca Porto Moniz ob morju, v pravem merilu. Proga se začne nad vasjo (465 m, 32,8587° S, 17,1784° Z), gre skozi osem serpentin (vse zavijejo za več kot 150°) med terasami in se konča v mestu pri krožišču z vodnjakom (29 m, 32,8657° S, 17,1674° Z): 3,99 km in 436 m spusta. Za ciljem pelje cesta še ~190 m po mestu. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (kot na Bâlei):

- **Dirka**: 21 tekmecev (v meniju *Opponents* do največ 95; `maxRivals`), start nad vasjo Santa (štartna mreža za črto), en spust do morja. Kvalifikacij ni (odprta cesta), v karieri je nagrada kot za dirko na 4 km.
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 2:09, srebrna 2:15, bronasta 2:25, v dežju 2:33 / 2:40 / 2:52; izmerjeno 25. 12. 2026; zlato je čas relijskega avta na avtopilotu, kot na Vršiču).
- **Spust** (`def.descent`, kot Sa Calobra): na startu kronometra »SPUST V DOLINO!«, komentator ima stavke za spust (`introDescTT` … `descEnd`), tekmeci in avtopilot pred serpentinami zavirajo prej (`speedProfile`), kolesarji navzdol vozijo v smeri ceste. Medalje so zato znova izmerjene (prej 2:07 / 2:14 / 2:24). Fizika igralčevega avta se ne spremeni.
- **Prelet proge** (`def.fly`, pred kronometrom iz menija, kot na Katu-Jaryku): START, Serpentina 1, Razgledišče, Serpentina 5, Serpentina 7, Ribeira do Porto Moniz, CILJ; mesta so iz `names[]` in `curves`, novih virov ni.
- **Promet**: dvoboj z enim tekmecem po odprti cesti, glavni cesti otoka do mesta poleti: najeti avtomobili turistov, kombiji domačinov, avtobusi in turistični avtobusi do kopališč, nekaj motoristov in tovornjakov; ob cesti kolesarji.
- **Policija**: beg pred policijo do morja (pregon se začne že na štartu, pobegneš čez cilj). Patrulje imajo ob bokih generičen napis POLÍCIA (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do morja v …«.
- **Serpentine**: na pravi cesti niso oštevilčene; igra jih šteje od zgoraj (Serpentina 1–8). Pod uro se izpišejo z višino (Serpentina 1 · 390 m … Serpentina 8 · 128 m), še razgledišči (290 m in 180 m), kapelica (288 m), gozdova pred 1. in za 8. serpentino (Gozd · 400 m, Gozd · 114 m; OSM `natural=wood`, 4–6 m od ceste), potok pod cesto ob vstopu v mesto (Ribeira do Porto Moniz · 82 m; OSM `waterway=stream`, prepust) in mesto na cilju (Porto Moniz · 29 m), skupaj 15; komentator ima na tej progi svoje stavke ob startu, ob serpentinah, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena, najožja serpentina ima polmer ~9 m, kraka serpentin sta narazen vsaj 17 m). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 9,5 m (prava je ožja), da je prostora za 22 avtov. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, glajenje, naklon omejen na 14 % samo tam, kjer je model strmejši): spust je na krakih med serpentinami (do ~14 %), serpentine so položnejše.

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.portomoniz`, lastne znamenitosti in rastje v `js/world-portomoniz.js`, oprema ob cesti v `js/world-portomoniz-obcestje.js`, obala v `js/world-portomoniz-obala.js`):

- **Severna obala Madeire poleti**: jasno popoldne, sonce z jugozahoda, nad morjem rahla meglica. Strmo pobočje je v terasah: suhi kamniti zidovi teras po plastnicah, med njimi pašniki in grmišča (raba tal iz ESA WorldCover, satelitskih posnetkov Sentinel-2 in karte višin krošenj; polovica grmišč je v igri trava pašnikov). **Nizek gozd** (23. 12. 2026): na pobočju med serpentinami, ~1730–3400 m po startu, je po OpenStreetMap gozd (`natural=wood`, w134208099, © OpenStreetMap contributors, ODbL 1.0), zato tam namesto grmišč in vinogradov rastejo nizka drevesa (lovor in drevesna resa, 3–5 m, ob cesti gosto, dlje redkeje), od zidov teras pa ostane petina. Višji gozd so sestoji evkaliptov in lovorja (namesto smrek skupne okolice), ob robu ceste modri agapanti, v mestu palme. Barve tal so iz satelitskega posnetka Sentinel-2 (15. 8. 2025).
- **Vinogradi**: na spodnjem delu pobočja majhne parcele v vetrobranih iz suhe rese (rjave ograje iz protja), trte v vrstah na nizkih latnikih.
- **Hiše**: bele hiše z oranžnimi opečnimi strehami po obrisih stavb iz OpenStreetMap (namesto koč skupne okolice), z okni; brez imen in napisov.
- **Morje**: Atlantik kot ena vodna ploskev na višini morja (morsko dno višinskega modela je pod njo poglobljeno), pljuskanje valov ob črni lavi obale, otoček s svetilnikom (bel stolp, galerija, svetilka pod rdečo kapo) pred rtom, galebi nad obalo; v pogledu v daljavo ocean v temno modri.
- **Ob cesti**: razgledišče nad mestom in razgledišče nad obalo (tlakovana terasa ob cesti, nizek bel parapet z bazaltnim robom, klopi; kamnite plošče po odločitvi uporabnika 21. 12. 2026, samo videz), kapelica ob cesti, na cilju krožišče z vodnjakom in kipom (samo oblika, brez podobe resnične osebe). Po OSM (21. 12. 2026): 27 posameznih dreves in 3 palme na svojih mestih (prejšnjih 8 izmišljenih palm ni več), napeljava s tremi žicami čez serpentine med lesenim in jeklenim drogom (zgornji visok 15 m, da so žice nad asfaltom vsaj 6 m; višina je naša, na karti je ni), gredi in zid ob cilju, pipa s pitno vodo; 102 ulični svetilki ob vsej cesti (odločitev uporabnika 21. 12. 2026; cesta je na karti osvetljena, posameznih svetilk ni: razmik 30 m je pravilo, ne podatek; kjer so tla ob cesti več kot 2,5 m pod njo, pod opornim zidom ali v kotanji serpentine, svetilke ni).
- **Oprema ob cesti** (po OpenStreetMap): v mestu trije prehodi za pešce (zebre) na ER101, tretji na izteku za ciljno črto; pločniki, kjer jih ima karta (tudi desno ob razgledišču nad mestom, ~1623–1734 m, oznaka `sidewalk:right=yes` na w204554573; nizek robnik ob asfaltu, za njim asfalt, ob cilju desno beton); štirje sivi koši za smeti pri razgledišču nad mestom in zelen pokrit koš ob trgu; cvetlična greda krožišča v vasi Santa (nizke rastline z modrimi in belimi cvetovi); tretje razgledišče na pobočju (majhna terasa, nizek bel parapet z bazaltnim robom proti morju, klop). Za možnost b (stikalo `SQUARE_B`, izbira uporabnika v PR #962) so pripravljeni še tlak trga ob cesti, prostor iz neobdelanega kamna pod njim in stopnice po pobočju. Samo grafika: vožnja, fizika, višine in promet (pešci ostanejo na cesti kot prej) se ne spremenijo.
- **Obala** (po OpenStreetMap in Copernicus DEM): teren je odrezan na obalno črto OSM (onstran nje morje, na kopnem pas do ~22 m v steno; do 36 m od asfalta nič); bazaltne pečine s pasovi rdečkastega tufa, mokrim pasom ob vodi in skalami ob vznožju; naravni bazeni v obrisu kopališča (voda v kotanjah lave, betonske poti in beli zidovi po OSM, temne skale med njimi); lavine ploščadi (`natural=bare_rock`) in prodnata zaliva (`natural=shingle`) ob morju; otočki ostanejo, kot jih ima teren; hiše ob obali obdržijo svoja tla. Lava je hrapava in razlomljena (plošče na različnih višinah, mokra ob vodi, redke rjaste lise žlindre), ob njenem robu razsute kocke lave; ob pečinah, lavi, kopališču in otočkih pas pene, ki se proti morju zlije v modrino (samo ob obrisih z vodo zunaj), okoli skal v vodi pena; zidovi bazenov imajo ob vodi temen moker pas. Vse je ena mreža obale (en klic risanja).
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m) z morjem: pobočja z gozdom, planota nad njimi, bazaltne stene.
- **Cesta**: bela prekinjena sredinska črta (4 m črte, 10 m presledka, v serpentinah neprekinjena), bele robne črte, jeklene varnostne ograje, kjer teren pada, rdeče-bele table s puščicami na zunanji strani serpentin, opozorilni trikotniki; nobenih imen podjetij ali znakov služb.
- **Stranske ceste** (paket Realizem E, samo videz; OpenStreetMap, ODbL; `def.stranske`, `World.cesta.stranske` v `js/world-prelaz.js`): sedem cest se priključi glavni (pri ~693, ~2599, ~3375, ~3517, ~3568, ~3606 in ~3732 m): štiri ulice s stop črto, glavna cesta pri ~693 m s trikotniki, ozka tlakovana ulica in dovoz do parkirišča brez črt. Tri ulice v kraju (pri ~268, ~665 in ~3128 m levo) tečejo poševno ob cesti znotraj široke bankine in prečkajo črto ograje šele za 22 m, zato jih izvoz izpusti (`PROGE`, `izpusti`). Črte so po vzoru `CRTE.Italija`, ker portugalskih pravil (Regulamento de Sinalização do Trânsito) iz okolja ni bilo mogoče prebrati (`docs/realizem/paket-e.md`, »569d«). Na ustju ni ograje, zidu in bele robne črte, čez odprtino stoji vrsta oranžnih stebričkov. Avtobusni postajališči iz OSM (pri ~3628 m levo in ~4057 m desno) stojita za ograjo z nadstreškom in prazno tablo. Nevidna ograja ostane, nihče po njih ne vozi.
- **Dirka**: start z lučmi pod portalom START, modri portali kontrolnih točk z višino, cilj FINISH s tablo PORTO MONIZ / MADEIRA, transparenta SANTA · PORTO MONIZ in 465 M → 29 M · 8 CURVAS (samo zemljepisna imena), redki gledalci ob startu, cilju in kontrolnih točkah.
- **Zvoki ob cesti** (`js/sfx-okolje.js`, lege iz OSM): zvonovi župnijske cerkve pri 3,56 km (levo, 69 m od ceste), zaselek Pedra Mole (2,48–2,62 km) in mesto do cilja (3,28–4,0 km); lega za podnebje 32,86° in start na 465 m. Morje se sliši zadnjih ~250 m, veter na odprtem pobočju zgoraj (`node tools/zvoki-pasovi.mjs portomoniz`). Brez vira ostajata lasten veter in delež dežja (`rainP`, `cloudTh`).
- **Živali**: koze, krave, kokoši in osel majhnih kmetij na terasah.
- **Fotografije**: videz (bele hiše z oranžnimi strehami, terase s suhimi zidovi, nizek gozd med serpentinami, vinogradi v vetrobranih, črna lava obale) je narejen po podatkih (OpenStreetMap, Sentinel-2) in splošnem poznavanju kraja, brez primerjave s fotografijami z istih mest.
- **Približki**: drevesa, rastline, zidovi teras, vinogradi in živali so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Obris nizkega gozda je s karte, vrsta, višina in lega posameznih dreves v njem so približek (karta jih nima). Majhna transformatorska hišica desno na ~1811 m (w1583398648) je izpuščena: stala bi v prostoru ceste, za njegovim robom pa ~13 m od prave lege. Hiše so generične (bele stene, opečna streha), razgledišči, kapelica in svetilnik prav tako. Oprema ob cesti: mere zeber so kot na drugih prehodih v igri (karta jih nima), četrti prehod 1,4 m od ciljne črte je izpuščen (pod črto); pločniki so poravnani z robom ceste v igri in široki 1,6 m (karta širine nima); koši, ki bi stali v prostoru ceste, so pomaknjeni za njegov rob; greda krožišča je samo zunaj prostora ceste (skozi ostalo gre cesta igre); terasa, parapet in klop tretjega razgledišča so generični, vrsta cvetlic tudi.
- **Pravno**: samo zemljepisna imena (Porto Moniz, Santa, Madeira); nobenih imen hotelov, restavracij, kavarn ali trgovin, kip v krožišču je samo oblika; oprema ob cesti je brez napisov, znakov in imen.

## Popis po odsekih 200 m (23. 12. 2026)

Levo in desno v smeri vožnje, do 60 m od osi. Viri: OpenStreetMap (ODbL 1.0), ESA WorldCover, Sentinel-2, Copernicus DEM. »–« pomeni, da karta tam nima ničesar. Po vsej dolžini: asfalt, dva pasova, osvetljeno; omejitev 70 km/h do ~2600 m (ob razgledišču 1622–1734 m 50), nato 50, v ~3128–3518 m 40; sredinska in robni črti, ograje, stebrički in svetilke kot prej. Hiše iz karte stojijo na svojem mestu, razen hišice na ~1811 m in hiš preblizu roba trka: od 49 med startom in ciljem jih od tretje faze 20 stoji 2,5–10 m od prave lege, 29 jih igra še izpusti (štetje po odsekih v »Tretja faza«).

| m | levo po virih | desno po virih | v igri | razlika |
|---|---|---|---|---|
| 0–200 | – | – | rob in črte ceste, teren in trava po rabi tal, podzemni kabel ni viden | brez razlike |
| 200–400 | gozd ob ~236–350 m, 10 m od ceste | – | gozd 1. serpentine na svojem mestu | vrste in lege dreves so približek |
| 400–600 | – | – | terase, trava, grmičevje | brez razlike |
| 600–800 | 1 hiša (~790 m) | cesta ER101 iz vasi (~728 m), krožišče vasi Santa (679–717 m) | priključek ceste, greda krožišča | robnikov krožišča ni: skozi njegov del gre cesta igre; hiša stoji 7,5 m od prave lege |
| 800–1000 | 1 hiša, gozd ob ~930–982 m (19 m) | 1 hiša | leva hiša, gozd | desna hiša (~930 m) je izpuščena: preblizu roba trka |
| 1000–1200 | 3 hiše | – | vse tri hiše | brez razlike |
| 1200–1400 | – | tlakovana pešpot do ceste, ~1280–1330 m | pešpot (novo) | širina 1,6 m je naša |
| 1400–1600 | 3 hiše | – | nobene hiše | dve od treh hiš (~1470–1520 m) sta izpuščeni: preblizu roba trka; tretja (~1520 m) stoji 10 m od prave lege |
| 1600–1800 | gozd od ~1756 m | pločnik, parkirišče ob cesti 1628–1728 m z dovozom, 4 koši, razgledišče 1684 m, kapelica 1722 m, pot, gozd od ~1718 m | vse našteto; parkirišče, dovoz in pot so novi | črt parkirnih mest karta nima, v igri jih ni |
| 1800–2000 | bazen ob ~1832 m (55 m), nizek gozd | transformatorska hišica ~1811 m, lesen drog 1846 m | bazen (nov), drog, gozd | hišica izpuščena: stala bi v prostoru ceste |
| 2000–2200 | 2 hiši, makadamska pot ~2114 m (39 m), nizek gozd | – | hiši, pot (nova), gozd | brez razlike |
| 2200–2400 | nizek gozd, žice čez cesto 2304–2328 m | nizek gozd | gozd, žice | višina žic je naša |
| 2400–2600 | 10 hiš, jeklen drog 2592 m, razgledišče 2598 m, stanovanjska ulica od ~2592 m | nizek gozd, žice | hiše, drog, razgledišče, ulica (nova) | 1 hiša (~2586 m levo) je izpuščena, druga (~2588 m) stoji 7,5 m od prave lege |
| 2600–2800 | 1 hiša, parkirišče za 3 avte ~2694 m, razgledišče 2696 m | nizek gozd | hiša, razgledišče, parkirišče (novo) | obris parkirišča je naš (karta ima točko) |
| 2800–3000 | nizek gozd | nizek gozd | gozd | brez razlike |
| 3000–3200 | 1 hiša, stanovanjska ulica 3128–3186 m, dve ozki ulici | nizek gozd | hiša, ulice (nove) | brez razlike |
| 3200–3400 | 19 hiš, ozka ulica 3208–3370 m (5 m od ceste), dovoz, pot s stopnicami, pločnik 3338–3370 m, tlakovani ulici, tlakovana pešpot | 4 hiše, gozd do ~3396 m | hiše, ulice, dovoz, pločnik in poti (novo) | stopnice so narisane kot pot; izpuščene so 4 hiše, 2 sta odmaknjeni |
| 3400–3600 | 9 hiš, občinska stavba 3578 m, pločnik od 3562 m, trg 3590–3604 m, tlakovan prostor, vzdolžno parkiranje 3588 m, zebra 3572 m | 7 hiš, potok v prepustu 3522–3594 m, ulica 3518–3552 m, parkirišče 3568–3634 m z dovozom | vse razen tlaka trga; parkirišče in ulice so novi | trg, tlakovan prostor in stopnice so izklopljeni po odločitvi uporabnika 23. 11. 2026 (`SQUARE_B`); izpuščena je velika stavba ~3586 m levo, 3 hiše so odmaknjene |
| 3600–3800 | 7 hiš, polnilnica 3602 m, postajališče s klopjo in košem 3628 m, pločniki 3608–3764 m, zebra 3646 m, ulice | 32 hiš, pločnik 3602–3646 m, betonske pešpoti, vzdolžno parkiranje 3696 m, ulica 3702–3732 m | hiše, postajališče, pločniki, zebra; polnilnica, pešpoti in ulice so nove | pas za parkiranje ni ločen od ceste (širina ceste ostane); izpuščenih je 12 hiš, 4 so odmaknjene |
| 3800–3990 | hiše, pločnik 3824–3999 m, palme, gredi, zid | hiše | pločnik (nov), palme, gredi, zid, krožišče | zebra 1,4 m od cilja je izpuščena (pod ciljno črto); izpuščenih je 8 hiš, 8 je odmaknjenih |

**Ocene** (1–5, po dveh krogih pogleda s kamero za avtom):

| | prej | zdaj | kaj manjka do 5 |
|---|---|---|---|
| Cesta | 4 | 4 | varovalna ograja teče tudi čez ustja ulic (del trkov, ne spreminjamo), širina ostane 9,5 m (vožnja), črt parkirnih mest in širine pločnikov ni v virih |
| Predmeti | 3 | 4 | posamezne svetilke in ograje niso na karti; robnikov krožišča Santa ni |
| Stavbe | 2 | 4 | karta ima obris, redko višino; pročelja, barve in balkoni so tipični za otok, ne posneti |
| Rastje in tla | 3 | 4 | vrste in lege dreves v gozdu niso na karti |

**Novi približki**: hiše do 70 m od ceste imajo kamnite okvire oken, stekla, polkna, vrata s stopnico, venec, dimnik in ponekod balkon (razpored je naključen, ne resničen); širine ulic so po vrsti ceste (2,6–5 m), poti 1–1,6 m; ob cesti ležijo ulice in parkirišča v ravnini bankine. Okrogel in pravokoten bazen imata mere obrisa s karte. Kjer je cesta igre širša od prave, se ulica ali pot konča ob njenem robu; ostanki, krajši od 4 m, niso narisani. Spodnje parkirišče ima na bližnjem robu nizke stopnje, ker sledi terenu.

Slike pred in po: `docs/slike/portomoniz/podrobno-{1650,2590,3590}m-{pred,po}.webp`.

**Popravek parkirišč (23. 12. 2026)**: spodnji rob parkirišča v mestu (~3628 m) je visel do 1,7 m nad tlemi, rob ob razgledišču (~1670 m) do 1,1 m; zdaj ga do tal zapira nizek kamnit zid (videz zidu je približek, na karti ga ni). Rjave lise v asfaltu pri ~1640 m niso bile teren, ampak makadamska pot s karte v isti višini; poti se zdaj končajo ob robu parkirišča. Slike: `docs/slike/portomoniz/parkirisce-{1640,3615}m-{pred,po}.webp`.

## Druga faza (23. 12. 2026): pregled po 100 m

Cela proga prevožena v pogledu za avtom (42 slik, 0–4100 m) in primerjana z OpenStreetMap (izvoz 23. 12. 2026) in višinami. Koda se ni spremenila: rob trka, krivulja proge in fizika so zato enaki.

- **Ujema se**: obrisi stavb v `def.bld` z obrisi na karti (do 60 m od osi: igra 168, karta 170–182, odvisno od roba pasu; število »100« v prejšnjem popisu je bilo napačno); vseh 27 dreves in 3 palme z vozlišči `natural=tree` (odmik do 1,5 m); zebre, pločniki, koši, razgledišča, kapelica, postajališči po metrih. Sumljiva mesta na slikah (1200, 1500, 1900, 2000 m) so zidovi teras, balvani in sence, ne napake.
- **Razlika, hiše ob cesti** (popravljeno po neodvisnem pregledu; prešteto v igri): skupni graditelj (`js/world-prelaz.js`) izpusti hišo, če je njeno središče ali vogal manj kot 1,2 m za **robom trka**. Ta je tu 8,1–16,3 m od osi, rob asfalta pa 4,75 m. Zato manjka **57 hiš, 49 med startom in ciljem** (ena stoji tik za ciljno črto; pregled jo šteje zraven, zato 50). Samo 8 od 57 bi stalo na asfaltu igre, druge so v pasu med asfaltom in robom trka.

Hiše do 60 m od osi (po središčih, vse / izpuščene; kjer se število razlikuje od popisa zgoraj, velja to štetje):

| m | levo | desno |
|---|---|---|
| 600–800 | 1 / 1 | 1 / 0 |
| 800–1000 | 1 / 0 | 1 / 1 |
| 1400–1600 | 3 / 3 | – |
| 2400–2600 | 10 / 2 | – |
| 3200–3400 | 18 / 4 | 4 / 2 |
| 3400–3600 | 7 / 2 | 5 / 2 |
| 3600–3800 | 13 / 4 | 36 / 12 |
| 3800–4000 | 5 / 2 | 21 / 15 |

Sedem od 57 hiš je zunaj preglednice: štiri so pred startom (100–182 m pred črto), tri za 4000 m (4037, 4039 in 4103 m). V drugih odsekih med startom in ciljem ne manjka nobena. Zadnji odsek sega 9 m čez cilj in šteje tudi hišo za črto. Najbolj se pozna desno: na 3616–3692 m manjka vseh 8 hiš ulične vrste, na 3776–3914 m pa 16 hiš.

**Vprašanje 1: hiše ob cesti** – odločeno: možnost 3, narejeno v tretji fazi (slike zdaj/možnost 1 na veji `slike/portomoniz-faza-2`: `docs/slike/portomoniz/faza-2/umik-{3355,3640,3680,3830}m.webp`)

| | 1: umik do 10 m | 2: kot zdaj | 3: umik samo brez prekrivanj |
|---|---|---|---|
| vrne se od 57 hiš | 35 | 0 | 24 |
| med startom in ciljem od 49 | 30 | 0 | 20 |
| 3616–3692 m desno od 8 | 2 | 0 | 0 |
| 3776–3914 m desno od 16 | 11 | 0 | 9 |
| pari hiš, ki segajo druga v drugo (nad 0,2 m, do 70 m od osi) | 10 | 2 | 2 |

- 1: hiša se od ceste odmakne po 2,5 m, največ 10 m (stikalo videza `hotels`, ki ga uporabljata Gudauri in Medeu). Prekrivanja ne preverja: 8 od 35 vrnjenih hiš sega v drugo hišo, 3 dodatne pa na ulico, pot ali parkirišče. Ulična vrsta 3616–3692 m se ne vrne (2 od 8), velika stavba ~3586 m levo tudi ne.
- 2: hiše ostanejo izpuščene, lege drugih so točne.
- **3 (priporočeno)**: enak umik, vendar se vrne samo hiša, ki ne sega v drugo hišo, ulico, pot, pločnik, parkirišče ali znamenitost. Podobno že dela Llogara (`housesBack` v `js/world-llogara.js`). Potrebna je manjša koda samo za to progo, ne ena vrstica.

Prvotno priporočilo (umik za vse) ne velja več: doda 8 prekrivanj, ulične vrste pa ne vrne. Pri možnosti 3 trava desno na 3616–3692 m ostane; tam je 6 od 8 hiš tudi po umiku 10 m preblizu roba trka, drugi dve pa segata na ulico, parkirišče ali v sosednjo hišo. Vrnjene hiše so 2,5–10 m od prave lege in vsaj 5 m od asfalta. Pred izvedbo možnosti 1 ali 3 je treba preveriti še število klicev risanja.

## Tretja faza (23. 12. 2026): hiše ob cesti

Uporabnik je izbral možnost 3 (`hise-zamik`): hiše, ki jih skupni graditelj izpusti, se odmaknejo do 10 m, vrne pa se samo hiša, ki nikamor ne sega. Koda: `BACK` in `housesBack` v `js/world-portomoniz.js`, klic v `js/world-portomoniz-obcestje.js`; samo za to progo, skupne datoteke so nespremenjene.

- **Pravilo**: umik po 2,5 m pravokotno na cesto, največ štirje koraki. Hiša se vrne, če je vsa vsaj 5 m od asfalta in ne sega v drugo hišo, ulico, pot, pločnik, parkirišče ali znamenitost. Obris, višina in smer ostanejo iz karte, lega je zato 2,5–10 m od prave.
- **Vrne se 24 od 57 hiš**, med startom in ciljem 20 od 49; desno na 3776–3914 m 9 od 16, na 3616–3692 m nobena od 8 (tam ostane trava). Vrnjene hiše se ne prekrivajo z nobeno hišo.
- **Rob trka se ni spremenil**: vseh 27 številskih nizov proge (rob levo in desno, os, višine) je pred spremembo in po njej enakih.
- **Stranska sprememba**: okoli vrnjenih hiš ni rastlin, zato se je nekaj bližnjih rastlin, kamnov in vinogradov premaknilo (na primer ~3755 in ~3830 m levo). Hiša na 3356 m desno ima na strmini visok podstavek.
- **Zmogljivost** (šest mest po progi, največ): 272 klicev in 843 tisoč oglišč; prej 273 in 848 tisoč. Mest v vasi (3640–3830 m) meritev ne zajame posebej.
- Slike pred/po: veja `slike/portomoniz-faza-3`, `docs/slike/portomoniz/faza-3/odmik-{3355,3640,3755,3830}m.webp`.

Hiše, ki še manjkajo (iste skupine kot v preglednici druge faze, prej / zdaj):

| m | levo | desno |
|---|---|---|
| 600–800 | 1 / 0 | – |
| 800–1000 | – | 1 / 1 |
| 1400–1600 | 3 / 2 | – |
| 2400–2600 | 2 / 1 | – |
| 3200–3400 | 4 / 3 | 2 / 1 |
| 3400–3600 | 2 / 1 | 2 / 0 |
| 3600–3800 | 4 / 2 | 12 / 10 |
| 3800–4000 | 2 / 1 | 15 / 8 |

Od sedmih zunaj preglednice se vrnejo štiri (dve pred startom, dve za 4000 m).

## Dan dirke (23. 12. 2026)

Uporabnik je izbral možnost C (polno). Ob progi so zdaj redarji, gume in bale na zunanji strani ovinkov, trak, šotor, servisni kombiji, reševalno in gasilski vozili, oder za kamero in ograje pred ciljem. Vse stoji za robom trka, vožnja je enaka, novih gledalcev ni. Največ 273 klicev in 860 tisoč oglišč. Koda `js/world-portomoniz-dan.js`, izklop za primerjavo `?dd=0`; viri, seznam opreme in meritve: `docs/proge/portomoniz-dan-dirke.md`.

## Videz, drugi krog (26. 12. 2026): drevesa, brežine in rob ceste

Uporabnik je 25. 12. po slikah prvega kroga odgovoril: »Še bolj podrobno: drevesa, brežine in rob ceste naj bodo bolj podobni resničnim.« Zato krošnje na tej progi niso več »mehke krogle« (`docs/realizem.md`, 5. 11. 2026; velja novejša odločitev). Spremeni se samo videz: potek in širina ceste, rob trka, fizika, podlage in kamere so enaki. Koda je v `js/world-portomoniz.js`, rob ob pločnikih v `js/world-portomoniz-obcestje.js`.

- **Drevesa**: evkalipti s svetlim deblom, lubjem v dolgih trakovih in redkimi šopi visečih suličastih listov; lovori z gosto krošnjo iz vej z listi; v nizkem gozdu lovor, faja in drevesna resa s pokončnimi iglastimi vejicami, krošnja ob krošnji. Veje in listi so v eni naši narisani teksturi (brez fotografij). Krošnje segajo čez črto ograje največ 3,4 m (lovor pri 390 m, približno 6 m nad cesto; na `main` na istem mestu 3,7 m), nad asfalt nobena; trkov nimajo.
- **Grmi**: trije ali štirje zraščeni kopi različnih višin, širin in odtenkov namesto ene gladke krogle, vmes nizke blazine; dlje na odprtem pobočju posamezni šopi in grmi (razen na nizkih podrobnostih).
- **Brežine**: na naklonu nad približno 40° se pokaže zemlja, nato bazaltni tokovi s tanko plastjo rumenkastega tufa, na njih mah, trava, praproti, viseče rastje in rozete eonija. Senčne brežine dobijo svetlobo, ki se odbije od osončenih tal pred njimi, zato niso več črne; v dežju je ni.
- **Rob ceste**: asfalt preide v travo prek peska, prsti in jezikov trave; bela robna črta je mestoma obrabljena, rob asfalta neenakomeren (samo risba, do ~0,3 m). Ob pločnikih in v ustjih stranskih cest tega pasu ni.
- **Zidovi**: neenaki bazaltni kamni z vmesnimi zagozdami, mahom in sledmi vode, svetlejši in temnejši odseki, z vrha ponekod visijo rastline.
- **Trava**: šopi, svetli na sončni strani in temni za njo, suhe in sočne zaplate; med asfaltom in ograjo nizki šopi trave v odtenku tal pod njimi (navadno 0,28 m, največ 0,36 m visoki; razen na nizkih podrobnostih), višje rastline šele za ograjo. Posamezne bilke približno 6 % teh šopov se nagnejo do 0,35 m čez rob asfalta, vrhovi šopov za ograjo do približno 0,8 m čez njeno črto.
- **Nizke podrobnosti (telefon)**: krošnje imajo manj listnih ploskev, grmi skupnega graditelja obdržijo svojo obliko in dobijo odtenek in velikost okoliških, drevesna resa ne meče sence, rob ceste ima na ravnih odsekih manj točk.
- **Daljava**: na srednjih in visokih podrobnostih imajo evkalipti in lovori od 130 m naprej in nizki gozd od 110 m naprej preprostejšo obliko, z njo rišejo tudi sence; majhnih rastlin od 190 m naprej ni.

**Zmogljivost** (`PERF_ONLY=portomoniz node tests/browser/perf.test.mjs`, šest mest, povprečno / največ): `main` 202 / 234 klicev in 702 / 885 tisoč oglišč (referenca v `tests/golden/perf.json`), prvi krog 202 / 232 in 624 / 755, zdaj 218 / 255 in 743 / 891 (meja 300 in 900). Na visokih podrobnostih (največ): `main` 356 klicev in 2365 tisoč oglišč, prvi krog 345 in 2784, zdaj 373 in 2543.

**Viri** (samo dejstva, prebrana v povzetkih iskalnika 26. 12. 2026): resavje z drevesno reso, 3–12 m (Evropski rdeči seznam habitatov, G2.7); *Morella faya*, *Laurus novocanariensis*, *Eucalyptus globulus*, *Aeonium glandulosum* (Wikipedija; eonij raste na skalah severne Madeire do 700 m, macaronesian.org, floraveg.eu); evkalipt pokriva 10.168 od 19.210 ha nasadov na Madeiri (3. gozdni popis, november 2025); bazaltni tokovi s tankimi vmesnimi plastmi tufa (geodiversidade.madeira.gov.pt).

**Domneve** (vira ni): praproti ob cesti, katere rastline rastejo na skalah, zidovih in odprtih pobočjih, velikost in odtenki grmov; višina, fuge in velikost kamnov zidov; peščen in obrabljen rob ceste, trava čez robno črto; suhe in sočne zaplate trave; natančen odtenek tufa.

## Videz, tretji krog (27. 12. 2026): svetloba, sence in drobni detajli

Spremeni se samo videz (`js/world-portomoniz.js`, svetloba v `js/tracks/portomoniz.js`); potek, višine, širine, fizika in referenčni posnetki so enaki.

- **Svetloba**: poletno popoldne z močnejšim, rahlo toplim soncem in svetlejšim nebom; odsev tal je manj zelen. Na srednjih in visokih podrobnostih se megla začne 1,3-krat dlje: vidijo se spodnja cesta, zidovi in hiše v dolini. Na nizkih je razdalja nespremenjena (z daljšim pogledom 267 klicev in 931 tisoč oglišč, nad mejo).
- **Pobočja**: trava svetlejša in manj nasičena; modrozelene lise ob cesti so odpravljene, sočne zaplate imajo mehkejši rob.
- **Bazalt, zidovi in kamni** v senci niso več skoraj črni; rastline na njih so svetlejše.
- **Rob ceste**: gosteje raztreseni suhi listi in vejice (260 namesto 90 na ploščico teksture), vsak s svojo senco.
- **Nizke podrobnosti**: drugi krog je bil tam 2,2–3-krat počasnejši od `main`. Tla, brežine in zidovi zdaj berejo manj tekstur, krošnje nimajo mehkega roba, lovori imajo manj in večje liste, nizki gozd je nekoliko redkejši.

**Čas slike na nizkih podrobnostih** (stoječ avto, programski izris, mediana dveh ponovitev, `main` → zdaj, šum ±10–15 %): 300 m 366 → 440 ms, 1900 m 427 → 503, 2620 m 459 → 503, 2900 m 368 → 386; povprečno +13 %. Drugi krog, v ločeni meritvi proti `main`: 2,2–3-krat.

**Popravek hitrosti na vseh treh stopnjah** (28. 12. 2026, po dveh neodvisnih pregledih; drugi je nizke podrobnosti meril s pravimi sencami telefona, `shadowLite: true`: +21 do +27 % na 300 in 900 m, srednje in visoke 2,4- do 3,7-krat `main`). Kaj je pocenilo sliko:

- sence krošenj so polne ploskve namesto izreza po sliki listov (prej 10–16 ms na nizkih, okoli 100 ms na visokih podrobnostih); obris ostane razčlenjen;
- tla, brežine, zidovi in karte rastlin berejo na vseh stopnjah enako malo slik kot prej samo na nizkih; naklon in sonce se računata v ogliščih, senčna karta se bere petkrat (na krošnjah enkrat), prazni deli kart se zavržejo takoj;
- rastline imajo daljne oblike: grmi od 16 m, agapanti od 20, nizki gozd od 22 ali 32, drevesa od 38 m; šopi trav se rišejo do 50 m od kamere, rastje je razdeljeno na kose po 80 m;
- manj nizkega rastja (0,8 / 0,7 / 0,58 gostote na nizkih / srednjih / visokih), nizki gozd ima na srednjih in visokih še 0,74-krat toliko dreves in sega do 112 m od ceste.

Skupne sence z `main` 35b6786 (`js/render-senca.js`: mehki rob s 16 vzorci, luknje v listih, senca nizkega lovorja) so sliko te proge na srednjih in visokih podražile do +46 %. Proga jih zdaj riše ceneje, videz ostane:

- šest vzorcev pove, ali je točka v celoti na soncu ali v senci; celoten mehki filter teče samo na robu sence, na kartah rastlin en vzorec;
- karte rastlin mečejo senco prek preprostih kopij: en ozek poln lik na list namesto izreza po sliki; senca lovorja in krošenj zato nima drobnih lukenj, obris pa ostane razčlenjen.

Mediana izmeničnih zagonov proti `main` 88f0078 (28. 12. 2026), razlika časa slike v odstotkih; programski izris, 844 × 390, kamera za avtom 1,4, brez tekmecev, 4–5 izmenjav (900 m »Visoko« s cenejšimi sencami v dežju 13). »Cenejše« so cenejše sence (`shadowLite`), ki jih ima telefon vedno.

| m po štartu | srednje, Visoko polne | srednje, Normalno | srednje, Visoko cenejše | srednje, Normalno cenejše | nizke, Normalno | nizke, Normalno cenejše |
|---|---|---|---|---|---|---|
| 300 | −17 | −14 | −2 | +1 | −20 | −6 |
| 900 | −4 | −2 | +6 | +6 | −7 | +4 |
| 1900 | −7 | −6 | −2 | −1 | −19 | −11 |
| 2620 | −10 | −8 | 0 | +3 | −17 | −7 |
| 2900 | −13 | −10 | −2 | −7 | −11 | −3 |
| 3900 | −17 | −14 | −7 | −5 | −11 | −4 |

V dežju: srednje Visoko polne −17 do −6, Normalno −15 do −4, Normalno cenejše −6 do +8, Visoko cenejše −8 do +8; nizke Normalno (2620, 2900 in 3900 m) −16 do −10, Normalno cenejše −13 do +7. Redkejši nizki gozd se najbolj vidi na 3100 m.

Visoke podrobnosti (1280 × 720, suho, Normalno): cenejše sence −4 do +5, na 900 m +11; polne sence na 300, 900 in 1900 m −13 / 0 / −7 (tik pred zadnjim redčenjem nizkega gozda). Srednje s cenejšimi sencami pri 1280 × 720 na 900 m: +12.

Pregled cele proge na 100 m (srednje, Normalno, cenejše sence): −16 do +9, razen 900 m (+11 v tem kratkem pregledu) in 3100 m (+15, potrjeno s sedmimi izmenjavami; okvir je tam med najcenejšimi na progi). Šum posameznega zagona je do ±15 %.

**Zmogljivost na telefonu** (`perf.test.mjs`, povprečno / največ): 218 / 255 klicev, 728 / 873 tisoč oglišč (drugi krog 743 / 891; meja 300 in 900).

**Viri**: novih ni. Fotografij z odprto licenco iz tega okolja ni bilo mogoče odpreti, zato so odtenki trave, bazalta in moč svetlobe domneva; primerjava s fotografijami ostane za naslednji krog.

### Zimski popravek (28. 12. 2026)

Pregled tretjega kroga je pozimi našel presvetel sneg na NIZKI in oranžne grme. Vzrok: slike in senčila tretjega kroga so narejeni za poletno
travo, skupni program tal pa si je zapomnil poletni ključ in pozimi risal poletno različico. Zdaj tla, bankina in zidovi pozimi dobijo skupno
snežno sliko in senčilo (sneg na travi te proge malo zatemnjen), listje in grmi izgubijo tople odtenke, rob asfalta je zasnežen. Poletje je
nespremenjeno po pikslih (NIZKA in VISOKA, 0, 1000 in 2500 m); po menjavi poletje, zima, poletje v isti igri je videz spet enak.

Popolnoma bele točke pozimi na NIZKI (suho, spodnji del slike; `main` / prej / zdaj): start 2,4 / 56,6 / 3,8 %, 1000 m 0 / 21 / 2,2 %,
2500 m 2,8 / 19,4 / 4,7 %; na VISOKI povsod 0. Oranžnih točk je toliko kot na `main`.

## Videz, sedmi krog (29. 12. 2026): deset najšibkejših mest

Popravljeno je samo v datotekah te proge; trasa, višine, vožnja, trki in skupni izris so nespremenjeni.

1. **Svetli grmi na temni steni** (500, 1900, 2500, 3300 m, NIZKA): drevesna resa je bila skoraj rumena; zdaj je sivozelena, rdeči delež odtenkov zelenih rastlin je omejen.
2. **Nazobčana senca** (1200, 1700 m, SREDNJA in VISOKA): krošnje evkaliptov, ki mečejo senco, nimajo več pravilnih konic, obris je nepravilen.
3. **Rumenozelene rastline na snegu** (vsa proga, VISOKA): sneg leži na listih, ki ujamejo svetlobo, med njimi se vidijo temni listi.
4. **Presvetla debla evkaliptov** (200, 1200, 1700 m, dež in suho): lubje je sivorjavo namesto skoraj belo.
5. **Strme brežine pozimi** (500, 1200, 1700, 2500 m): namesto enotne temno zelene ploskve je vidna skala s snegom po policah.
6. **Oporni zidovi pozimi** (2300, 2700 m): namesto temne mreže enakih kvadrov isti kamni kot poleti, malo snega na policah.
7. **Rožnat rob ob asfaltu pozimi** (1200, 2300, 3500 m): pas ob cesti je siv.
8. **Parkirišče ob razgledišču** (1628–1728 m, VISOKA): velike meglene lise so izginile, asfalt ima drobno zrno.
9. **Krošnje enakega odtenka**: posamezna drevesa se bolj razlikujejo po svetlosti.
10. **Hitrost**: SREDNJA je izmerjena, glej spodaj.

**Hitrost** (čas slike ob osnovi, mediana parov, 500, 1200, 1700, 2300 in 3300 m): NIZKA suho +3,5 %, dež +3,8 %, zima +6,4 %; SREDNJA suho −2,1 %;
VISOKA suho +6,6 % (ponovljeno s 120 pari +1,4 %), zima +3,3 %. Najslabše mesto v ponovitvi s 40 pari: NIZKA pozimi 1700 m +9,6 %.
Na telefonu (`perf.test.mjs`): povprečno / največ 217 / 267 klicev, 529 / 685 tisoč oglišč.

**Ostane**: na NIZKI je senca krošenj pri 1200 m še nekoliko oglata.

**Približki**: odtenki lubja, rese in snega so domneva; fotografij z odprto licenco v tem krogu nismo odprli. Novih virov ni.

## Raziskava kraja (dodelava, PR »Dodelava proge: Porto Moniz, Portugalska«)

- **Lega**: severozahodni rt Madeire (32,86° S, 17,17° Z), mestece na nizki lavini ploščadi ob Atlantiku, nad njim strmo severno pobočje do planote Paul da Serra (~1400 m).
- **Oblak čez cesto umaknjen** (1. 1. 2027): vrh proge je na ~465 m, dokumentirani pas oblakov na Madeiri pa se začne pri ~800 m (`docs/realizem.md`, »Oblaki in sneg v višinah«).
- **Podnebje**: blago subtropsko oceansko; severovzhodni pasat, oblaki na pobočju, poleti suho in toplo ob morju, valovi s severozahoda (privzetek: splošno poznavanje, brez meritev).
- **Kamnina**: bazaltni lavini tokovi s plastmi rdečkastega tufa in žlindre; na obeh straneh mesta visoke morske pečine, mesto in kopališče na nizki temni lavi (OSM `natural=bare_rock`, `natural=coastline`).
- **Rastje**: terase s pašniki, zunaj gozda še nekaj vinogradov v vetrobranih iz rese, med serpentinami nizek gozd lovorja in rese (OpenStreetMap), više lovorov gozd in evkalipti (ESA WorldCover).
- **Naravni bazeni**: kopališče med črno lavo na severni obali mesta (OSM `amenity=public_bath`, betonske poti in zidovi znotraj obrisa; posameznih bazenov karta nima), vzhodno od njega lavine ploščadi do otočka s svetilnikom, prodnati zalivi na obeh straneh.
- **Pečine**: OSM nima `natural=cliff`; stene so iz obalne črte OSM in naklona Copernicus DEM (kjer pobočje ob obali v 40 m zraste za več kot ~25 m).

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py portomoniz --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js portomoniz`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 7 m od roba): izletna cona je.
- **Brez nevidne ograje** (31. 12. 2026, K1731, odločitev uporabnika pri Isuni): ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, enako kot Isuna in Killar). Ustavi ga samo, kar je narisano: jeklene ograje (levo ~1,9 km, desno ~1,6 km), zidovi hiš in teras ter strma tla (`rock`, zapiše ga `tools/portomoniz-ovire.mjs`). Brez ograje je levo ~2,1 km in desno ~2,4 km; tla tam do 10 m od roba niso več kot 1,9 m pod cesto (izmerjeno v igri), padca čez rob ni. Hiše in zidovi držijo avto do 17 m od roba (popravek K1749: prej je v 0,3 s do vrnitve zapeljal v hiše 11 do 16 m od roba). Črta ob hiši sega še 2,5 m čez njene vogale (popravek K1776: vogal hiše pri 3942 m desno je bil med dvema točkama črte in je segal v avto); šteje samo narisana hiša (stena vsaj 3 m²), ker igra ne nariše vseh hiš iz podatkov (pri 920 m desno je ni). OSM ob tej cesti nima vpisane nobene ograje ali zidu (`barrier=guard_rail`, `fence`, `wall`; preverjeno do 22 m od osi), zato so ograje na mestih, kjer jih igra riše že doslej: kjer teren pade.
- **Vidne napake** (31. 12. 2026, K1873): v ustju stranske ceste pri 3500 m desno je stala zelena plošča na rob: bankina je za črto pregrade ostala na višini glavne ceste, tla pa so do 0,8 m nižje. Zdaj je tam na tleh (`mouthOut` v videzu, `js/world-prelaz.js`; samo ta proga). Pri 1700 m je rob parkirišča ob pločniku v barvi asfalta (prej svetla nazobčana črta), stranske poti imajo v ovinkih rob brez zareze. Konica zidu terase pri 1200 m desno ostaja: zid je v dosegu avta, zato popravek premakne tudi `rock`.
