# Izoard, Francija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `izoard` (`js/tracks/izoard.js`)

Severna stran ceste čez prelaz Izoard (D902) v Hautes-Alpes, med Briançonnaisom in Queyrasom, njenih zadnjih ~5 km v pravem merilu. Proga se začne v gozdu nad zaselkom Le Laus (1.969 m, 44,8368° S, 6,7222° V), gre skozi osemnajst serpentin (vse zavijejo za ~150–260°) čez gozd macesnov in cemprinov, čez potok Ravin du Col d'Izoard in alpske pašnike do melišč pod vrhom in se konča na prelazu (2.360 m, 44,8197° S, 6,7350° V): 4,92 km in 391 m vzpona. Za ciljem cesta pelje še ~190 m čez prelaz, kjer avti po cilju zapeljejo na svoja mesta. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (kot na Bâlei):

- **Dirka**: 21 tekmecev (v meniju *Opponents* od 0 do največ 95: za ciljem je premalo ceste, `maxRivals`), start v gozdu nad Le Lausom (štartna mreža za črto), en vzpon do prelaza. Pod mestom so prevoženi kilometri in nadmorska višina, po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 3:04, srebrna 3:13, bronasta 3:28, v dežju 3:40 / 3:51 / 4:08; zlato je čas relijskega avta na avtopilotu, kot na Bâlei).
- **Promet**: dvoboj z enim tekmecem po odprti cesti, po kateri poleti vozijo turisti: avtomobili in kombiji, veliko motoristov, kak avtobus, tovornjakov skoraj ni; v obe smeri zelo veliko kolesarjev (na prelaz se jih poleti pelje na stotine).
- **Policija**: beg pred policijo do prelaza (pregon se začne že na štartu, pobegneš čez cilj). Patrulje imajo ob bokih generičen napis POLICE (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Na prelaz v …«.
- **Serpentine**: igra jih šteje od spodaj (Serpentina 1–18; ovinki, ki na pravi cesti zavijejo za manj kot ~150°, niso šteti). Pred vsako stoji opozorilni trikotnik z zavito puščico in številko serpentine, na zunanji strani serpentine francoske table z belimi puščicami na modrem. Pod uro se izpišejo z višino (Serpentina 1 · 1.995 m … Serpentina 18 · 2.348 m), še potoka (Ravin d'Izoard, Ravin du Col d'Izoard) in prelaz na cilju (Col d'Izoard · 2.360 m); komentator ima na tej progi svoje stavke ob startu, ob cilju, ob pobegu in v vsaki serpentini.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (zglajena, najožja serpentina ima polmer ~7 m, kot v resnici), serpentina pri 1010–1190 m iz IGN BD TOPO (zadnji razdelek). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 10 m (prava je široka ~5–6 m), da je prostora za 22 avtov. Višine ceste so do ~3,5 km iz lidarskega modela IGN LiDAR HD, preverjene s črto ceste v IGN BD TOPO (popravek 23. 12. 2026, spodaj), višje iz Copernicus DEM GLO-30, očiščene (monotono navzgor, glajenje): vzpon je na krakih med serpentinami (največ 12 %), serpentine so položnejše (~6 %). Višina na cilju je uradna višina prelaza (2.360 m).

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.izoard`; teren s pomožnimi funkcijami Vršiča in Los Caracoles):

- **Gora poleti**: jasno, suho popoldne, sonce z zahoda-jugozahoda. Spodnji del proge je redek gozd macesnov (svetlozeleni, prozorni stožci z visečimi vejami, deblo se vidi) s cemprini v gručah (temni, zaobljeni), na travnatih tleh. Proti gozdni meji (~2.250 m) so drevesa nižja in redkejša, posamezni macesni in cemprini stojijo še na pašniku. Višje so suhi alpski pašniki z brinom in grmičevjem, bledo sivi in okrasti apnenec in dolomit v pečinah, široka melišča pod prelazom, snega poleti skoraj ni (raba tal iz ESA WorldCover, satelitskih posnetkov Sentinel-2 in karte višin krošenj: grmovje pod 3,5 m). Barve tal so iz satelitskega posnetka Sentinel-2 (9. 7. 2025), s senčenjem terena ob času posnetka odstranjenim.
- **Grmovje**: brin in nizko grmičevje stojita samo do ~120 m od ceste (obremenitev telefona: gozd ima pod drevesi veliko grmov), dlje ostane le barva tal.
- **Potoki**: Ravin d'Izoard in Ravin du Col d'Izoard tečeta pod cesto (potek iz OpenStreetMap).
- **Daljnovod**: manjši daljnovod ob cesti od starta do zavetišča (potek in drogovi iz OpenStreetMap): leseni drogovi s prečko, tremi izolatorji in tremi žicami s povesom; pod njim je pas brez visokih dreves.
- **Prelaz**: kamnit obelisk na stopnicah ~28 m vzhodno od ceste (lega iz OpenStreetMap, brez napisov), do njega asfaltne poti in dvoje stopnic, koče in stojnice ob cesti (obrisi iz OpenStreetMap, brez imen in napisov), na parkiriščih avtomobili in ljudje. Zavetišče ob cesti pod prelazom je generična koča.
- **Oprema ob cesti** (po OpenStreetMap, prebrano 22. 11. 2026; `js/world-izoard-obcestje.js`): na prelazu stojalo za kolesa (kolo se obesi za sedež na jekleno prečko ~1,1 m), pohodniška kažipota in informacijska tabla (lesene, tablice in tabla prazne, brez napisov), lesena klop brez naslona; pod prelazom še ena klop na pobočju, kažipot ob cesti, 9 m visok komunikacijski drog z antenami; v gozdu nad startom dve leseni mizi za piknik. Od 23. 12. 2026 še drugi, manjši kamnit spomenik desno za ciljem, parkirišče za motorje desno ob cilju in polnilnica za kolesa ob zavetišču.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): vrhovi Briançonnaisa in Queyrasa; gozd do ~2.050–2.250 m, nad njim pašniki, pas grmičevja in skale, sneg samo v najvišjih žlebovih.
- **Cesta**: sredinska črta po vsej progi (3 m črta, 10 m presledek, skozi serpentine neprekinjena; izbira uporabnika 30. 12. 2026, zadnji razdelek), prekinjena bela črta kolesarskega pasu do ~3545 m (navzgor na desni, med mostovoma 2365–3527 m na levi) (po OpenStreetMap, glej »Talne črte in poti na prelazu«); bele robne črte, jeklene varnostne ograje, kjer teren pada, in na zunanji strani ovinkov, kamniti podporni zidovi, beli smerni stebrički; omejitev 40 km/h na startu; nobenih imen podjetij ali znakov služb.
- **Zidovi med kraki serpentin**: cesta v igri je širša od prave, zato so si kraki ob serpentinah bližje kot v resnici. Tam stoji pod robom zgornjega kraka kamnit podporni zid do police ob spodnjem kraku, visok največ 4 m (odločitev uporabnika 23. 12. 2026; prej do 20 m); kjer je razlika večja, je pod zidom travnata brežina z grmičevjem (`bkCap: 4, bkTol: 0` v `PL_LOOK.izoard`).
- **Dirka**: start z lučmi pod portalom START, modri portali kontrolnih točk z višino, cilj FINISH s tablo COL D'IZOARD in višino, transparent ROUTE DU COL D'IZOARD · 18 LACETS · HAUTES-ALPES (samo zemljepisna imena), pisane zastavice ob štartni vrsti, redke skupine gledalcev ob startu, cilju, kontrolnih točkah in serpentinah.
- **Fotografije**: fotografij z istih mest seja ni primerjala, zato je videz (macesnov gozd, melišča, ograje, francoske table) narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover) in splošnem poznavanju kraja.
- **Približki**: drevesa, grmovje, rastline, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Koče so generične, stojnice lesene s ponjavo. Drogovi daljnovoda, ki bi stali na cesti v igri (širši od prave), so premaknjeni za ograjo ali izpuščeni. Oprema ob cesti: lega iz OpenStreetMap, oblika in barve splošne (kažipoti in tabla brez napisov); kar je v OpenStreetMap v ožjem pasu ob pravi cesti (stojalo na prelazu, mizi za piknik), je zaradi širše ceste v igri premaknjeno za ograjo (mizi ~14 m dlje od ceste kot v resnici).
- **Pravno**: cesta je znana s kolesarskih dirk; v igri in opisih ni nobene omembe dirk, kolesarjev, zavetišča po imenu ali oseb, ki se jih spominjajo spomeniki ob cesti in na prelazu. Samo zemljepisna imena (Izoard, Col d'Izoard, Le Laus, Ravin d'Izoard, Ravin du Col d'Izoard, Hautes-Alpes, Briançonnais, Queyras). Pri opremi ob cesti brez imen (zavetišče, upravljavec kažipotov, cilji na kažipotih, ime table) in brez fotografij.
- **Obcestje, skupina B (P122, 4. 12. 2026):** ni podatkov v OSM. API `/api/0.6/map` (14 kosov ob krogu) na poteh D 902 nima prehodov, stopov, »daj prednost« ali prometnih znakov; ob cesti so samo oporni zidovi, naselja ni. Robnikov, znakov, smernikov in puščic zato ni.

## Raziskava kraja (dodelava, november 2026)

- **Lega**: Hautes-Alpes, severna stran prelaza Izoard na cesti D902 med Briançonnaisom (dolina Cerveyrette, sever) in Queyrasom (dolina Arvieux, jug); greben Crête de Coste Belle vzhodno nad prelazom, Pic de Rochebrune zahodno (OpenStreetMap).
- **Podnebje**: suho notranjealpsko, eno najbolj sončnih območij Alp; poleti jasna popoldneva, sneg na prelazu od novembra do maja (cesta pozimi zaprta).
- **Višina**: 1.969–2.360 m; gozdna meja ~2.250 m (IGN LiDAR HD, Copernicus DEM, ESA WorldCover).
- **Rastje**: macesen in cemprin do gozdne meje, nad njo suhi pašniki z brinom; na južni strani pod vrhom skoraj golo melišče (WorldCover razred »gola tla«).
- **Kamnina**: apnenec, dolomit in rumenkasta celičasta breča (cargneule); na južni strani pod prelazom (**Casse Déserte**, ~1 km jugovzhodno od vrha) melišča, iz katerih štrlijo stolpiči in igle iz te kamnine (OSM: `natural=scree`, `bare_rock`, `cliff`).
- **Ob cesti**: kamniti podporni zidovi, jeklene ograje, smerni stebrički, zavetišče pod prelazom, obelisk na prelazu.
- **Zvok**: nad gozdno mejo pašniki s svizci (alpski svizec živi na visokih pašnikih Queyrasa in Briançonnaisa); svarilni žvižg je kratek, visok in padajoč.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py izoard --zapisi`, nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js izoard`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 7,7 m od roba): izletna cona je.

## Dodelava do ravni Pikes Peak (november 2026)

- **Melišča pod vrhom** (`js/world-izoard.js`, gradi `tools/proga/izoard-casse.py` iz predloge `tools/proga/izoard-casse.tpl.js`): od ~3,7 km do vrha je ob cesti (9–70 m od nje) posuto kamenje in nekaj večjih blokov iz bledega apnenca in rumenkaste breče; gostota po golosti tal (NDVI iz posnetka Sentinel-2 L2A 9. 7. 2025, celice 8 m, pragovi 0,28 / 0,21 / 0,14). Kamni so v geometriji tal (brez novih klicev risanja), vsak vogal njihovega vznožja na tleh pod njim (višina tal iste funkcije kot teren, zato sedejo tudi na teren IGN z veje `realizem/dem-1`), ne na cesti, ograjah ali parkiriščih; na najnižji grafiki tretjina. Gostota zmanjšana za proračun oglišč (2/3/5 na celico, mali kamni tristrani, bloki petstrani; #1248, 9. 12.).
- **Ob cesti** (`js/world-chase-bt7.js`, `js/world-chase-bt46.js`, samo Izoard): do ~22 m od ograj šopi suhe trave, brin, rebra apnenca in zaplate golih tal; med asfaltom in ograjo zaplate in šopi; 18–60 m od ograj široke nizke zaplate. Redkeje kot prej zaradi proračuna oglišč (`tests/golden/perf.json`, ~900 tisoč): ob ograjah mreža 5,5 m in 3 šopi namesto 3 m in 4, delež 0,6 namesto 0,8 (v gozdu 0,25); bankina vsakih 4,5 m namesto 2,8 m, zaplate 35 % namesto 50 %, šopi 18 % namesto 26 %; zunanji pas vsakih 11 m namesto 6 m, delež 0,45; #1248, 9. 12. Vrste in barve enake.
- **Casse Déserte**: kotanja melišč pod južno stranjo prelaza (teren 31,25 m iz Copernicus DEM, barve iz Sentinel-2, 70 igel breče na OSM `natural=bare_rock`, cesta po južni strani iz OSM) v pogledu v daljavo; s kamere za avtom se vidi le ob pogledu čez vrh.
- **Lasten zvok** (`js/sfx-izoard.js`): nad ~280 m nad startom (~2.250 m, pašniki nad gozdno mejo) svarilni žvižgi svizcev, eden do štirje zapored, z ene strani ceste, v povprečju na ~9 s; samo med dirko, podnevi in ob zori, ne v dežju ali pozimi, ne z varčevanjem baterije; glasnost po nastavitvi Zvoki okolja. Sinteza (brez posnetkov).
- **Prelet proge** (`fly`, kronometer pred lučmi): start, serpentina 1, Ravin du Col d'Izoard, serpentina 12, serpentina 15, cilj; kamera nad gozdom do gozdne meje (`flyTL`: 281 m nad startom, ~2.250 m), nad njo nižje. **Živali**: gamsi na odprtih pobočjih (Queyras, Briançonnais), polovica jas (`gost: 0.5`, proračun oglišč), ob cesti kažipot za pešpot (GR 5 prečka prelaz, OSM). Slike: `docs/slike/izoard/prelet-*.webp`. (Od 29. 12. 2026 se ne predvaja: dirka se začne takoj, podatki `fly` ostanejo v datoteki proge.)
- **Približki brez vira**: lega kamnov v celici in igel v kotanji (naključno), pragovi NDVI, normalizacija barv Sentinel-2, višina ceste po južni strani (+1,5 m nad terenom); frekvenca (2,6–3,1 kHz, padec ~15 %), dolžina (0,12–0,2 s) in pogostost žvižgov so ocena po opisih, ne meritev.
- **Dan dirke** (`js/world-izoard-dan.js`, P991, možnost B; stikalo `DAN_DIRKE`, slike `docs/slike/izoard-dan-dirke/`): cesta zaprta (tabla in stožci pred startom), ob startu in cilju kovinska ograja, za ciljem vodne pregrade; na zunanji strani vsakega okljuka bale slame ob ograji, na kontrolnih točkah in vsakem drugem okljuku mesto reditelja (dva reditelja v oranžnem, gasilni aparat, zastave, trak); nad startom reševalno, gasilsko in vlečno vozilo. Gledalcev ne dodaja. Po javnih pravilih za gorske dirke v Franciji.

## Talne črte in poti na prelazu (december 2026)
Po OpenStreetMap (glavni API, prebrano 21. 12. 2026); metri od starta navzgor.
Metri v tem in naslednjih razdelkih so po stari osi; od serpentine pri 1190 m naprej so zdaj ~27 m manjši (zadnji razdelek).
- **Sredinska črta**: D902 ima `lane_markings=no` do 4836 m, odsek 4836–4906 m je brez oznake, od 4906 m dalje `lane_markings=yes`, `lanes=2`. V igri je zato sredinska črta šele od 4906 m (`noCentre` v `PL_LOOK.izoard`, `js/world-prelaz.js`), prej je bila vso pot. (Od 30. 12. 2026 je spet po vsej progi, zadnji razdelek.)
- **Kolesarski pas**: dobesedno po današnjem OpenStreetMap (odločitev uporabnika 21. 12. 2026): `cycleway:right=lane` do 2392 m, na levi 2392–3554 m, spet na desni do 3572 m (drugi most), više samo bankina. Odsek na levi je tak od 31. 5. 2026; prejšnje različice in oba sosednja odseka imajo desno. Črta T3 5u po francoskih pravilih za talne označbe: 3 m črta, 1,33 m presledek, širina 25 cm ([IISR, 7. del](https://equipementsdelaroute.cerema.fr/IMG/pdf/iisr_7epartie_vc_20250404.pdf)). Širina pasu ni v OpenStreetMap: v igri 1,5 m (približek).
- **Poti do obeliska** (`js/world-izoard-obcestje.js`): asfaltne poti in dvoje stopnic po 8 (brez ograje) na pravih legah; širina 1,5 m je približek. Teren v igri (Copernicus DEM, ~30 m) se ob stopnicah dvigne le za ~0,2 m, zato so stopnice nizke in sledijo tlom.
- **Popravek**: klopi, mizi, kažipoti, tabla, stojalo in drog so bili narisani dvakrat (`js/world-realizem12.js` in `js/world-izoard-obcestje.js`), zdaj enkrat.
- **Ni narisano**: stranske ceste in kolovozi (odločitev 24. 11. 2026, `docs/realizem/paket-e.md`); ograji mostov na 2370–2392 m in 3554–3572 m (oblika in višina nista v OpenStreetMap).

## Višine, zidovi in popis (23. 12. 2026)
Odločitvi uporabnika 23. 12. 2026 (višine, zidovi) in dokazani popravki iz popisa (issue #1627); metri od starta, L/D v smeri vožnje. Tloris osi, širina ceste in meja vožnje so nespremenjeni.
- **Višine ceste**: po IGN LiDAR HD (glajeno) in višinah ceste v BD TOPO. Prej je bila cesta do ~600 m za 4–6 m previsoko, med 1,45 in 2,4 km do 7,3 m prenizko, med 2,4 in 3,2 km 2–5 m prenizko; popravek se izteče pri ~3,5 km, višje je razlika do ~3 m in ostane. Najstrmejših 100 m ima 11,6 %, največji klanec v igri je 12,0 %.
- **13,4 % iz popisa ne drži**: to je šum modela RGE ALTI na cesti; po LiDAR HD ima najstrmejših 100 m 11,7 %.
- **Teren ob cesti** (`dem`, ista mreža 32 m) je na novo iz IGN LiDAR HD; ob cesti se je spremenil v povprečju za 3,1 m.
- **Medalje**: izmerjene znova, avtopilot 184,6 s na suhem in 220,6 s v dežju; zaokroženo enako kot prej, zato se niso spremenile.
- **Zidovi**: tudi oporni zid pri 4260–4330 m (`js/world-realizem12.js`) nima več delov nad 4 m (prej do 17,5 m). BD TOPO ima ob progi en sam oporni zid (4136–4170 m L).
- **Kratki osamljeni kosi zidu** (`wlMin`, ~3600 in 4786–4792 m levo): padec čez 2,6 m na manj kot treh zaporednih vzorcih osi (~6 m) brez zidu ali brežine ob sebi ni več zid, bankina se tam spusti na pobočje kot ob njem. Samo risanje, trki so enaki.
- **Gledalci** ob serpentinah: 243 namesto 366 (na strmih brežinah pod zidovi jih ni).
- **Novo po virih**: spomenik, parkirišče za motorje in polnilnica za kolesa (OpenStreetMap), majhno parkirišče 3230–3237 m D (BD TOPO; v igri ravna travnata ploskev, kot druga počivališča). Velikosti v virih ni: približek.
- **Samo zapisano, brez vira ali nedokazano**: ograji mostov 2370–2392 m in 3554–3572 m (oblika neznana); prepust 145–153 m in kratek most 3657–3665 m (oblika neznana); nazobčan teren ob serpentinah pri ~1000, 4140 in 4735 m (vzrok in popravek: naslednji razdelek); drobni deli nad tlemi pri 1010 m D, 2974 m D in 4406 m L (izvor ni ugotovljen); prava širina vozišča ~5,5 m; pet stavb nad 4876 m brez navedenega vira; še pet klopi in nekaj parkirišč v OpenStreetMap; za prelazom prava cesta pade za ~15 m, v igri je ravna.
- `tools/proga/proga.py izoard --zapisi` bi višine vrnil na stare (Copernicus): po zagonu `IZOARD_H` in `dem` vrni iz gita.

## Bolj podobno resnici: risanje in primerjava z viri (23. 12. 2026)
Vsa proga prevožena s kamero za avtom, posnetek vsakih 100 m, pred popravki in po njih. Spremenjeno je samo risanje; os, širina in višine ceste, ograje in fizika so enake. Popravki veljajo samo za Izoard (`bkTol: 0` v `js/world-prelaz.js`).
- **Brežine pod zidovi med serpentinami** (1110, 4160 m): nekaj trikotnikov skoraj navpične brežine je bilo obrnjenih navznoter, zato so bile v njej luknje in veliki svetli in temni trikotniki. Zdaj gledajo navzven in so gladko osenčeni. Slike pred | po: `docs/slike/izoard/brezina-1110-pred-po.webp`, `brezina-4160-pred-po.webp`.
- **Temni žarki na bankini** v vrhu serpentin (na primer 1800 m): ozki trikotniki so bili osenčeni vsak zase. Slika: `okljuk-1800-pred-po.webp`.
- **Greben za ograjo**: zunanji rob jarka je na ~800 m roba stal nad tlemi, do 2,7 m; zdaj leži na tleh. To je bil nazobčan teren ob serpentinah.
- **Pobočje pri 1060–1112 m ostaja skoraj navpično**: določajo ga os, višine in 10 m široka cesta v igri.

Primerjava z viri (OpenStreetMap, IGN BD TOPO, IGN RGE ALTI):
- **Os**: od D 902 v OpenStreetMap mediana 0,1 m, 95 % točk do 4,3 m, največ 22 m. Več kot 3 m od BD TOPO samo v serpentinah: 400, 480, 1040–1200 (do ~22 m), 1420, 1580–1600, 4120–4140 in 4220 m.
- **Višine ceste**: od BD TOPO mediana 0,2 m, največ −2,3 m (4570 m) in +2,2 m (760 m).
- **Stavbe**: tlorisi se ujemajo na 0,1–4 m, nobena ne manjka. V nobenem viru ni stavb pri 4871, 4883, 4901 in 4923 m ter ene ~400 m od ceste (skupaj pet iz prejšnjega razdelka); majhna pri 4792 m je samo v OpenStreetMap.
- **Električni drogovi**: vseh 29 je do 0,2 m od OpenStreetMap, do 120 m od ceste ne manjka noben.
- **Ograje, robniki, table**: v OpenStreetMap jih ob progi ni, zato položaja ni bilo s čim primerjati. Ustja stranskih cest: velja odločitev 24. 11. 2026, da se ne rišejo.

Ostaja odprto (samo risanje, majhno): tanke temne ploskve na tleh pri 2616–2630 m D; velike rumene in oranžne lise trave (izvor ni preverjen).

**Vprašanja za uporabnika** (odločeno 23. 12. 2026: 1 B, 2 B, 3 A, 4 B; izvedba v naslednjem razdelku):
1. **Najstrmejše brežine** (1060, 1110, 1112 m; `vprasanje-brezina-a-b.webp`, desno poskusna slika): **A** trava kot zdaj, po odločitvi 23. 12. (priporočeno); **B** skala, kjer je brežina strmejša od ~55–60°.
2. **Gozd** pri 2000–2500 in 3000–3500 m (`vprasanje-drevje-3250.webp`, zdaj): BD TOPO ima tam gozd, ESA WorldCover, po katerem je igra, grmičje ali odprt svet. **A** ostane; **B** več dreves po BD TOPO.
3. **Stavbe pri prelazu** brez vira (4871, 4883, 4901, 4923 m; `vprasanje-stavbe-4870.webp`): **A** odstranijo se, ker velja »vse kot v resnici, samo po virih« (priporočeno); **B** ostanejo.
4. **Serpentina 1040–1200 m** je v igri širša kot v resnici (`vprasanje-os-1040-1200.webp`, modro igra, rdeče BD TOPO): **A** ostane (priporočeno: popravek osi spremeni vožnjo, medalje in posnetke); **B** os po BD TOPO v ločenem PR.

## Odločitve uporabnika 23. 12. 2026: skala, gozd, stavbe
Samo risanje, vožnja je enaka (os, širina, višine in ograje so primerjane po številkah).
- **1 B, skala na najstrmejših brežinah** (`bkRockDeg: [55, 60]` v `PL_LOOK.izoard`): pod 55° trava, med 55° in 60° prehod, nad 60° skala. To je ~510 m brežin pod zidovi (najdaljše 482–580 m L, 314–402 m D, 1032–1112 m D, 1202–1244 m L, 4800–4840 m L), najbolj vidnih s spodnjega kraka serpentine. Slike pred | po: `docs/slike/izoard/skala-1365-pred-po.webp`, `skala-4690-pred-po.webp`.
- **2 B, gozd po BD TOPO** (`VEG` v `js/world-izoard-obcestje.js`, sloj `zone_de_vegetation`, mreža 8 m): sklenjen gozd je gozd, odprt gozd ima drevesa na 42 % površine, resava je grmičje (na melišču nič). Gozd, ki ga ima samo ESA WorldCover, ostane. Prej je v igri 6–30 m od ceste manjkalo 22–45 % gozda iz BD TOPO med 0 in 3500 m; nad 3500 m gozda ni v nobenem viru. Slike: `drevje-2200-pred-po.webp`, `drevje-3250-pred-po.webp`.
- **3 A, stavbe brez vira** pri 4871, 4883, 4901 in 4923 m so odstranjene. Slika: `stavbe-4870-pred-po.webp`. Peta stavba brez vira (~400 m od ceste) je odstranjena po odločitvi 27. 12. (690 A).
- **Risanje**: 181 klicev in 436 tisoč oglišč na sličico (prej 180 in 434), največ 252 in 557 tisoč (prej 249 in 550).
- **4 B, serpentina 1040–1200 m** po BD TOPO: naslednji razdelek.

## Serpentina pri 1010–1190 m po BD TOPO (23. 12. 2026, spremeni vožnjo)
Odločitev uporabnika (4 B). Slika pred | po: `docs/slike/izoard/serpentina-1080-pred-po.webp`.
- **Os** sledi sredinski črti ceste v IGN BD TOPO (sloj `troncon_de_route`): odmik največ 3,3 m, mediana 0,6 m (prej do 23,7 m). Popolnoma enaka ne more biti: prava kraka sta le 10,6 m narazen, cesta v igri pa je široka 10 m, zato sta kraka razmaknjena na 17 m. Najmanjši polmer je 7,0 m, širina ceste ostane 10 m.
- **Višine** v serpentini so iz IGN LiDAR HD po novi črti, na obeh koncih zvezno prehajajo v prejšnje. Med krakoma stoji podporni zid.
- **Dolžina** 4919 m (prej 4946 m): vse za serpentino je na ~27 m manjšem metru, na istem kraju kot prej. Premaknjeni so črte, zidovi, imena, prelet in podatki v meniju.
- **Rekordi** začnejo znova (`recId: 'izoard3'`). **Medalje** so izmerjene znova na enak način: avtopilot 182,3 s na suhem in 217,7 s v dežju. Število tekmecev (do 95) in čas trka v testih (`CRASH_AT`) sta enaka.
- **Zemljevid v meniju** je pri serpentini narisan znova. Prelet, posnetek ovinka in široka slika v meniju so še s staro serpentino.
- **Risanje**: 171 klicev in 405 tisoč oglišč na sličico (pred serpentino 181 in 436), največ 216 in 486 tisoč (prej 252 in 557).

## Tretja faza: pregled vse proge s kamero za avtom (24. 12. 2026)
Prenesena 27. 12. z veje `proge/izoard-faza-3-2412` (ni bila na `main`), samo datoteke te proge. Samo risanje: os, višine, širina ceste, trki in vožnja so enaki.
- **Svetli klini zemlje ob koncih zidov** (`bkEnd`; na tej veji ga nastavi `js/world-izoard-obcestje.js`): kjer se brežina konča ob zidu, je do vrha zidu štrlel 3,2–4,2 m visok svetel trikotnik (npr. 1755, 3708, 3771, 4170, 4702 m). Zdaj gre čez samo venec zidu. Slika: `docs/slike/izoard/zid-klin-4150-pred-po.webp`.
- **Višine stavb po BD TOPO** (sloj `batiment`, `hauteur` = tla do žleba) so v podatkih proge (`bld`): velika hiša pri ~3930 m 9,2 m (v viru dve nadstropji), njena sosednja 2,7 m, stavbi na prelazu 4,6 in 3,8 m, koča pri (115, 331) 2,8 m. Stavba pri (992, 1906) ostane brez višine: v viru je 1,6 m, kar se ne ujema z njegovo višino strehe. **Narisane še niso**: igra riše 3,2 m (velika hiša 6,2 m), dokler skupna `js/world-prelaz.js` ne dobi `bldH` z veje faze 3. Tako bi bilo videti: `stavbe-visine-4000-pred-po.webp`, `stavbe-visine-4900-pred-po.webp`.
- **Ni preneseno**: golden.
- **Odprto, ni popravljeno**:
  - majhen klin terena pri ograji ~163–170 m D in visoka strma ploskev 20–30 m od ceste pri 160–180 m;
  - temne strme stene pri 350 in 3850–3900 m, svetlo rumen teren ob zidu pri 2800–2900 m;
  - vzorec na zgornjem robu prečke vrat START in CP2 (skupna koda);
  - zidovi so proti OpenStreetMap zamaknjeni za ~4–5 m (cesta v igri je širša, zato ni dokazana napaka);
  - stavbe nad 200 m od ceste po višini niso primerjane.
- **Parkirišča ob cesti** ostanejo, kot so (odločitev O-23-33, izbira B).
- **Prizidek ob veliki hiši** (~3930 m, lahka gradnja, 4,3 × 11,6 m, 8,7 m) ostane del hiše: BD TOPO ima hišo in prizidek ločena, tloris v igri (27,9 m, iz OSM) pa že zajema oba (koordinacija, 27. 12.; vprašanje uporabniku ni odprto). Slike obeh različic: veja `slike/izoard-2712`, mapa `prizidek`.

## Rob ceste (27. 12. 2026, krog videza 1: obcestje)
Samo risanje (`js/world-izoard-obcestje.js`); vožnja, os, višine, bankina in ograje so enake. Slike pred in potem: veja `slike/izoard-2712`.
- **Prej**: ob asfaltu enakomeren rjav pas z ostrim robom, na bankini ostro izrezane sive, rumene in oranžne lise (skupna datoteka `js/world-chase-bt46.js`; to je izvor lis, ki je bil prej odprto vprašanje) in rumeni stožci trave.
- **Zdaj**: ob asfaltu apnenčast gramoz z nazobčanim robom, na notranji strani ovinkov in na melišču širši. Od ograje proti cesti raste trava, v gozdu zelena, višje suha, na melišču je skoraj ni. Ob vznožju brežin je plitva vlažna mulda. Lise so mehke in v barvi tal, stožci so šopi bilk.
- **Kako**: prosojne ploskve ležijo na narisani bankini, ena mreža na 256 m in ena slika, narisana v kodi. Kavlja skupnih datotek (`chaseBt.mehka`, `chaseBt.snop`) sta nastavljena samo med gradnjo te okolice, skupne datoteke niso spremenjene. Drevesa in skale so na istih mestih.
- **Po virih**: apnenec, melišča, macesnov gozd in suhi pašniki so iz raziskave zgoraj. Širina gramoza, šopi in mulda so približek: OpenStreetMap ob tej cesti nima podatkov o bankini ali jarkih.
- **Risanje, NIZKA** (`perf.test.mjs`): 163 klicev in 506 tisoč oglišč na sličico (prej 161 in 476), največ 191 in 590 tisoč (prej 189 in 560), JS 2,7 ms (enako). Čas sličice (risanje v programskem izrisovalniku, izmenično prej in potem): 189 in 196 ms, razlika je manjša od razpršenosti med zagoni.

## Rob ceste, krog 3 (27. 12. 2026: svetloba, stiki s tlemi, drobne napake)
Samo risanje; vožnja, os, višine in ograje so enake. Slike pred in potem: veja `slike/izoard-2712`, mapa `krog3`. Krog 2 (primerjava s fotografijami) čaka, ker so viri fotografij iz te seje nedosegljivi.
- **Prej**: v ozkih klinih med krakoma serpentin so se videli zmečkani trikotniki tal, brežine in bankine so se končale z ostrim odrezanim robom, gramoz je bil v dežju svetel kot na suhem.
- **Zdaj**: v klinih (na primer 1755, 3708 in 4702 m) čez obe bankini leži ena travnata ploskev; na odprtem pobočju je ni. Brežine in bankine se iztečejo v tla (`LK.bkEnd`, `LK.vergeN`). Ob vznožju ograj in zidov je mehka senca. V dežju gramoz in trava potemnita, za 45 % toliko kot asfalt.
- **Odločitev uporabnika 27. 12. 2026 (690 A), peta stavba brez vira**: majhna lopa (5 × 2,5 m, ~400 m od ceste pri 3741 m; ni je ne v OpenStreetMap ne v BD TOPO) je odstranjena kot prve štiri. Na šestih mestih, kjer cesta gleda proti njej (2290, 2740, 3541, 3681, 3711, 4101 m), je bila slika z njo in brez nje enaka.
- **Približek**: barva travnate ploskve in moč potemnitve v dežju nista izmerjeni, izbrani sta po videzu.
- **Risanje, NIZKA** (`perf.test.mjs`): 163 klicev in 511 tisoč oglišč na sličico (krog 1: 163 in 506), največ 191 in 595 tisoč (191 in 590), JS 2,0–2,5 ms. Čas sličice v programskem izrisovalniku, trije zagoni vsake različice izmenično: povprečje 187 ms prej in 192 ms zdaj, posamezni zagoni 170–199 in 175–219 ms, torej razlika ni dokazana.

## Kamnita pokrajina, krog 4 (27. 12. 2026: suhi pašnik, melišče, sence oblakov)
Samo risanje; vožnja, os, višine in ograje so enake. Slike pred in potem: veja `slike/izoard-2712`, mapa `krog4`.
- **Prej**: tla so bila zelena vse do prelaza, melišče pod vrhom je bilo travnik s posameznimi kamni.
- **Zdaj**: nad ~2180 m zelena preide v suho travo (`LK.gcol`). Kjer satelit vidi gola tla (`SCREE`), je svetlo apnenčasto melišče z rumenkastim cargneulom in sivo skalo, čez njega leži prosojna plast drobirja (mreže `melisce`, slika narisana v kodi), v dežju temnejša. Trava bankin z višino pobledi. Sence popoldanskih oblakov so globlje (`o.out.cloudTh` 0,34).
- **Drobni napaki**: pred temnimi stopnicami med krakoma serpentin (2616–2630 m) stoji visoka trava. Mulda, krajša od 16 m, se ne riše več (ležala je kot rjava deska), daljša se na koncih izteče. Skalne plošče pri 1010 in 2974 m stojijo na tleh in ne lebdijo; oblika je iz skupne kode in ostane.
- **Snega ni**: viri ga omenjajo samo v najvišjih žlebovih, satelitska slika 9. 7. 2025 ga ob cesti ne kaže, kamera za avtom pa na nobenem od ~10 preverjenih mest ne pokaže obzorja. Poskus s snegom na daljnih vrhovih se iz vožnje ni videl, zato je odstranjen.
- **Po virih**: apnenec, cargneule, melišče, suhi pašnik z brinom in gozdna meja so iz raziskave zgoraj, gola tla iz Sentinel-2. **Približek**: barvni odtenki, velikost drobirja, visoka trava in moč senc oblakov.
- **Risanje, NIZKA** (`perf.test.mjs`): 165 klicev in 514 tisoč oglišč na sličico (krog 3: 163 in 511), največ 192 in 597 tisoč (191 in 595). Čas sličice v programskem izrisovalniku, 8 mest, trije zagoni vsake različice izmenično: povprečje 25 ms prej in 24 ms zdaj, razlike ni.

## Materiali od blizu, krog 5 (27. 12. 2026: plastnate skale, rušje, brin, cemprin)
Samo risanje; vožnja, os, višine in ograje so enake. Slike pred in potem: veja `slike/izoard-2712`, mapa `krog5`.
- **Prej**: skale so bile gladki klini in »šotori« brez slike, grmi gladke krogle, cemprin gladek stožec.
- **Zdaj**: skalni bloki in nizki pomoli (mreža `skale`) so iz plasti z razpokami in lišajem (slika narisana v kodi, `rockTex`), ob vznožju drobir, suha trava in temen stik s tlemi. Rušje in brin sta bodičasti blazini, cemprin ima nadstropja vej (`LK.treeGeo`). V dežju skala potemni za 40 % toliko kot asfalt.
- **Pomoli iz skupne kode**: `ribs(o)` v `js/world-izoard-obcestje.js` med izvajanjem dodatkov prestreže njihovih šest ploskev in na istem mestu nariše plastnat pomol; skupne datoteke in zaporedje naključnih števil so enaki.
- **Ostane iz skupne kode** (klini pri 400, 800 in 1800 m: krog 9): svetli kamni v obliki leče (`js/world-prelaz.js`, vrsta 2) in gladke skale ob vznožju vsekov (`rock()`); tu je spremenjena samo barva.
- **Približek**: debelina plasti, barvni odtenki, oblika blazin in moč potemnitve so izbrani po videzu, ne izmerjeni; primerjava s fotografijami (krog 2) še čaka.
- **Risanje, NIZKA** (`perf.test.mjs`): 181 klicev in 537 tisoč oglišč na sličico (krog 4: 165 in 514), največ 208 in 629 tisoč (192 in 597); referenca proge je 213 in 636 tisoč, zaloge je malo. Čas sličice v programskem izrisovalniku, 8 mest, trije zagoni vsake različice izmenično: povprečje 25 ms prej in 24 ms zdaj, razlike ni.

## Tla od blizu, krog 7 (27. 12. 2026: travni šopi, prod, zaplate)
Samo risanje; vožnja, os, višine in ograje so enake. Slike pred in potem: veja `slike/izoard-2712`, mapa `krog7`. Krog 6 (fotografije) čaka na vire.
- **Prej**: deset najšibkejših mest (1620, 1635, 2380, 2760, 3040, 3420, 3560, 4100, 4450, 4600 m) je imelo isto napako: široka bankina do ograje in pašnik sta bila ena gladka barva s pikami. Skupna slika tal ima 8 cm na točko.
- **Zdaj**: suhi in temni travni šopi, apnenčast prod in kamni, zaplate izhojenega proda (višje jih je več, v gozdu manj), vlažna in slamnata mesta. Strme brežine kažejo plasti apnenca namesto temne ploskve. Bankina in teren sta ista tla, brez šiva v vzorcu.
- **Kako** (`js/world-izoard.js`, `turfTex`, `patchTex`, `ground`): dve sliki, narisani v kodi (1 cm na točko na 10 m; mehke zaplate na 31,5 m), v senčilniku obeh materialov tal te proge. Skupni senčilnik in barve oglišč ostanejo, skupne datoteke niso spremenjene. Oddaljena scena je izvzeta; pozimi so trava, vlažna mesta in prod pod snegom (ostane rahlo zrno), strme brežine kažejo apnenec.
- **NIZKA**: slika 512, branja skupne slike so zamenjana, ne dodana (brez reliefa zrnc in brez skupne slike na bankini). Prva različica je sličico podaljšala s 26 na 35 ms, zato je popravljena.
- **Približek**: gostota kamenja, velikost zaplat in odtenki so izbrani po videzu, ne izmerjeni.
- **Risanje, NIZKA** (`perf.test.mjs`): 181 klicev in 537 tisoč oglišč na sličico, največ 208 in 629 tisoč, enako kot krog 5 (brez novih oglišč in klicev). Čas sličice v programskem izrisovalniku, 8 mest, trije zagoni vsake različice izmenično: povprečje 27, 27, 28 ms prej in 26, 28, 26 ms zdaj, razlike ni.
- **Zima in noč**: noč je brez napak (2380 in 4100 m). Pozimi so skozi sneg prosevale blede lise trave (1620, 3420, 4100 m); popravljeno, suho in dež sta do piksla enaka.

## Brežine, macesni in drobir, krog 8 (28. 12. 2026)
Samo risanje; vožnja, os, višine in ograje so enake. Slike pred in potem: veja `slike/izoard-2812`. Posneta je cela proga na vsakih 200 m (suho, dež, noč), popravljenih je deset najšibkejših mest.
- **Prej**: strme brežine ob cesti so bile skoraj črne ploskve (200, 400, 800, 1000, 1200, 1800, 4800 m), macesni neonsko zeleni (1400, 2000–2600 m), drobir temne iveri (4000, 4600 m), rušje in brin svetle zvezde (4600, 4800 m), zgornji pašnik preveč rumen (4400–4800 m).
- **Zdaj**: brežine so zemlja in plastnat apnenec z zaplatami trave. Senčna stran je svetlejša samo ob soncu, v dežju je skala temnejša, pozimi siva. Macesen je mehkejše zelen, drobir so nizki ploščati kamni, rušje in brin segata do tal, pašnik je manj rumen.
- **Kako** (`js/world-izoard.js`): `ground` (strmina, `uIzR` je ista slika skale kot pri blokih, moč sonca iz luči scene), `shard`, `matGeo`, `LK.treeGeo`, `LK.tree`, `DRYG`. Skupne datoteke niso spremenjene.
- **Približek**: odtenki, debelina plasti in dvig svetlobe v senci so izbrani po videzu. Fotografij z odprto licenco v tej seji ni bilo mogoče odpreti, zato primerjava z njimi še čaka; novih virov ni.
- **Ostane iz skupne kode** (klini pri 400, 800 in 1800 m: krog 9): svetli kamni v obliki leče, gladke skale ob vznožju vsekov, vzorec na prečki START in CP2.
- **Risanje, NIZKA** (`perf.test.mjs`): 184 klicev in 542 tisoč oglišč na sličico, največ 207 in 634 tisoč, enako kot pred krogom. Čas sličice v programskem izrisovalniku, 8 mest, trije zagoni vsake različice izmenično: povprečje 31, 30, 29 ms prej in 30, 30, 29 ms zdaj, razlike ni. Na višjih stopnjah ima ves svet proge 1387 tisoč oglišč (prej 1315), ker imajo kamni in listje več ploskev. Na VISOKI (`H0_ONLY=visoka PERF_ONLY=izoard`, 1600×900) je zato na sličico povprečno 269 klicev in 1677 tisoč oglišč, največ 313 in 2134 tisoč (`main`: 268 in 1516, največ 312 in 1912); čas sličice v programskem izrisovalniku je v okviru šuma enak: mediana 709 ms, `main` 703 ms, 6 mest, trije krogi izmenično.

## Klini ob cesti, krog 9 (29. 12. 2026)
Samo videz; vožnja, os, višine ceste in ograje so enake. Slike pred in potem: veja `slike/izoard-k1173-2912`, mapa `k1173/`.
- **Prej**: zid med krakoma serpentine se je pri 400 in 1800 m odrezal v polni višini, temno rezilo nad bledimi zaplatami tal. Pri 800 m je na pobočju nad cesto sam stal 14 m dolg odsek zidu z 21 m visoko brežino (zgornji krak, 1084–1098 m), gladek klin z ostrim robom.
- **Zdaj**: zid se proti konici serpentine zvezno znižuje do tal. Pri 800 m je naravno pobočje.
- **Kako** (`js/world-izoard-obcestje.js`): `LK.wallRound = [0.6, 40]` (zid teče naprej, največ 40 m, dokler so tla vsaj 0,6 m pod cesto) in `LK.bkMore = [[1060, 1110, 99]]` (tam brez odseka med krakoma, zato tudi brez izkopa pobočja za ograjo). `LK.railMore` ohrani prvih 20 m leve ograje pri 1116–1134 m, ki bi sicer zaradi manjšega padca odpadla; ograje so tako enake kot v `js/data/ograje.js`. Skupne datoteke niso spremenjene.
- **Približek**: dolžina in višina iztekov sledita terenu igre, ne posnetkom; novih virov ni. Nekaj kamnov in skal ob poti je na drugih mestih, ker njihova razporeditev sledi tlom.
- **Risanje, NIZKA** (844×390, 400, 800, 1080 in 1800 m, 16 parov na mesto izmenično, programski izrisovalnik): suho −0,6 %, dež −0,2 %, zima −0,7 %, v okviru šuma; največ 2 klica risanja več. VISOKA, suho: −1,1 %, prav tako v okviru šuma.

## Sredinska črta po vsej progi (30. 12. 2026)
Izbira uporabnika (K1560); samo risanje, vožnja, os in ograje so enake. Slike pred in potem: veja `slike/izoard-k1560-3012`.
- **Odstopanje od resničnosti**: D902 ima pod prelazom v OpenStreetMap `lane_markings=no`, črta je tam torej želja uporabnika. Na prelazu je tudi v resnici.
- **Zdaj**: bela črta po osi ceste, 3 m črta in 10 m presledek, neprekinjena 40 m pred vsako serpentino in za njo ter ob startu in cilju; široka 0,20 m (izbira uporabnika 31. 12. 2026, K1669; prej 0,14 m; slike: veja `slike/izoard-crta020-k1669-3112`). Robne črte in črta kolesarskega pasu so nespremenjene.
- **Vir**: vrsta T1 (osna črta s presledkom, precej daljšim od črte) iz francoskih pravil za talne označbe (IISR, 7. del); pregled K1568 je mero potrdil: T1 = 3 m črta, 10 m presledek, osna črta na dvopasovnih cestah zunaj naselij je T1, široka 2u, pri u = 5 cm torej 0,10 m (čl. 113-2; [prečiščeno besedilo](https://equipementsdelaroute.cerema.fr/IMG/pdf/iisr_7epartie_vc_20250404.pdf), prebrano po izvlečkih iskalnika, ne iz samega dokumenta). Širina 0,20 m je izbira uporabnika zaradi vidnosti, dvakrat tolikšna kot predpisana, neprekinjena črta skozi vsako serpentino pa **približek** brez vira.
- **Kako** (`js/world-izoard.js`): `LK.noCentre` izklopi črto skupnega graditelja, ki gre po 2 m korakih osi (črtice so 2 ali 4 m), kosi v `LK.cycle` jo narišejo na točne metre. Ista mreža in material kot robne črte, zato brez novega klica risanja. Skupne datoteke niso spremenjene.
- **Risanje, VISOKA** (1280×720, 22 avtov, 20 mest po vsej progi; prej → zdaj): klici enaki povsod, največ 290 suho, 258 dež, 299 noč. Oglišča v tisočih, povprečje: suho 813 → 814, dež 774 → 775, noč 808 → 809; največ 1258 → 1261, 1104 → 1105, 1279 → 1282. Mejo 900 tisoč je na najbolj polnih mestih proga presegala že prej.

## Brez nevidne ograje (31. 12. 2026, K1726)
Spremeni vožnjo zunaj ceste; os, širina, višine in fizika vožnje so enake. Zgled je Isuna (K1652).
- **Prej**: nevidna meja je tekla ob celi cesti, tudi kjer ni ograje (popis K1692: 2774 m na levi, 2903 m na desni). OpenStreetMap ima ob progi samo tri kratke zidove in ograji dveh mostov, nobene varnostne ograje.
- **Zdaj**: `unfenced: [13, 0.3, 1]`: avto, ki je več kot 13 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje. Na Isuni je 10 m; tu 13 m, ker je najdaljša narisana ograja 11,5 m od roba.
- **Še vedno trdo** (`rock`, zapiše ga `tools/izoard-ovire.mjs`): jeklene ograje, ograje za gledalce, vodne pregrade za ciljem, službena vozila pri startu, hiše in strma tla.
- **Izjema**: levo pred startom (od -96 do -22 m) je prepad do 8 m brez narisane ograje; tam stara nevidna meja ostane, ker avto čez rob pade samo na progi Killar.
- **Odprto**: bale slame, drevesa in drogovi niso trdi. Na kratkih mestih so tla do ~3 m pod cesto, avto pa do vrnitve ostane na njeni višini. Po travi v ovinkih je pot po najkrajši črti lahko do ~330 m krajša (izračun, ne vožnja; prej ~17 m).
