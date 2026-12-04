# Realizem prog: predlogi, skupina 4 od 6

Naloga: Matej 4. 12. 2026 (»posodobi vse proge čim bolj podobne realizmu«). Samo raziskava in predlogi, **koda igre se ne spreminja**; Matej izbere, koda gre v posebne seje.

**Proge skupine:** krasnahorka, quezaltepeque, cusco, savusavu, batangas, koli, ghoufi, chapman, medeu, marrakesh, livorno, zandvoort.

**Preskočena (zamrznjena, `pending: true`):** Marakeš (`marrakesh`).

**Ne podvajam:**
- #657 (Realizem E): Livorno ima že 118 stranskih cest, 146 svetilk, 47 avtobusnih postaj, dvovalovno jekleno ograjo in 451 oranžnih stebričkov. Tu jih ne predlagam znova.
- #1495 (Ghoufi, višinski profil po Copernicus DEM, zaprt) in zbirka #1534: tu ne predlagam profila, samo obcestje.
- #1492 (Savusavu, stavbe po obrisih OSM): stavb ne predlagam znova.
- `docs/realizem.md`: Livorno 3,5 (manjkajo robniki, pinije, makija), Chapman 4,0 (višinski model 30 m zgladi pečine).
- Skupina 3 (`raziskava/realizem-proge-3`): skupni predlog »A. Znaki po državi« in »D. Odvodnjavanje«. Tu ju samo dopolnim z državami te skupine.

**Viri:**
- Wikipedia, Commons, Overpass in wiki OSM iz te seje niso bili dosegljivi (omrežje: `ENOTFOUND` ali 403).
- Glavni vir je **API OSM** (`api.openstreetmap.org/api/0.6/map`, okvirji iz `tools/<id>/config.json`). Oznake sem štel v pasu **60 m** od glavne ceste proge. Izbira ceste je približna: pri Livornu in Cuscu je zajela tudi sosednje ceste, številke so zato zgornja meja.
- Povezave vodijo na zemljevid OSM na mestu proge in na strani oznak v wikiju OSM. Pri Chapmanu je dodan tudi upravljavec ceste (spletno iskanje).
- Kjer piše **»preveri«**, oznaka v OSM obstaja, videza pa ni bilo mogoče potrditi na fotografiji. Pred kodo to potrdi seja s Commons.

**Cena:** malo = do ~1 seje, nekaj klicev risanja (instanciranje); srednje = 1–2 seji, nov graditelj ali model; veliko = več sej ali opazen del proračuna (`tests/golden/perf.json`: ~300 klicev, ~900 tisoč oglišč). Vse velja za kamero za avtom in pas ~60 m. Nobeden od predlogov ne spreminja fizike vožnje. Ovire ostanejo trdne (padec čez rob samo Killarney).

**Pravno:** samo zemljepisna imena. Znamenitosti po `docs/realizem.md`, »Pravna ocena po državah«: Finska prosto; Italija in Južna Afrika generično; Slovaška in Peru samo obris. Druge države niso v tabeli, zato generično. Imen ovinkov po osebah (Zandvoort) ne uporabljam.

---

## 1. Krásna Hôrka, Slovaška

**Zdaj v igri:** II/549 v dolino in dovoz do gradu (3,4 km, zadnjih 90 m makadam). Nevidna ograja, travnata pobočja z listavci, grad na cilju kot obris, generični znaki.

**Prava cesta (OSM, pas 60 m):**
- II/549 ima `lanes=1` na 4,8 km in **11 izogibališč** (`highway=passing_place`). Je ozka enopasovnica, ne dvopasovnica.
- `maxspeed=90`, en kratek most (5 m), en odsek jeklene ograje (96 m), jarek ob cesti.
- Gozd: graden (`Quercus petraea`).
- Stavbe: lesene, s piramidnimi strehami.
- Znaki v OSM: `SK:B1`, `SK:E12`, tabla začetka naselja (`city_limit`).
- Obcestni križ, spominsko znamenje, izvir, razgledišče, klop za piknik.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Ozka enopasovnica z izogibališči**: širina asfalta po `lanes=1`, 11 razširitev na pravih mestih, brez sredinske črte. Zdaj je cesta preširoka. | [OSM, Krásnohorské Podhradie](https://www.openstreetmap.org/?mlat=48.6705&mlon=20.6199#map=15/48.6705/20.6199); [wiki OSM, passing_place](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dpassing_place) | srednje (oblika ceste, `--dovoli` ni potreben, golden se spremeni) | da: Chapman (postajališča), Medeu |
| 2 | **Slovaški znaki** po oznakah `SK:*`: trikotnik z rdečim robom, tabla naselja (bela z rdečim robom), modre table IP. | [wiki OSM, Key:traffic_sign](https://wiki.openstreetmap.org/wiki/Key:traffic_sign); OSM (zgoraj, `SK:B1`, `SK:E12`) | malo | da: skupni modul znakov (A) |
| 3 | **Obcestni križ in kamnito znamenje** na pravih legah (`historic=wayside_cross`, `memorial`). Generično, brez napisov. | [wiki OSM, wayside_cross](https://wiki.openstreetmap.org/wiki/Tag:historic%3Dwayside_cross) | malo | da: Livorno (kapelice), skupni graditelj (D) |
| 4 | **Gozd gradna** namesto mešanih listavcev: svetlejša, redkejša krošnja, rjavo listje v podrasti. | OSM `species=Quercus petraea` ob cesti ([wiki, Key:species](https://wiki.openstreetmap.org/wiki/Key:species)) | malo | ne |
| 5 | **Lesene hiše s piramidnimi strehami** ob vhodu v vas (zdaj generične). | OSM `building:material=wood`, `roof:shape=pyramidal` ([wiki, roof:shape](https://wiki.openstreetmap.org/wiki/Key:roof:shape)) | malo | da: Koli (lesene hiše) |

## 2. Quezaltepeque (El Jabalí), Salvador

**Zdaj v igri:** asfaltni izletni pasovi s pobarvanimi imeni krajev, pokošena trava, ograje več kot 3 m od roba na 93 % kroga. Rdeče-beli robniki, table za zaviranje, boksi, tri tribune. Zeleni hribi, temna lava, krave in čaplje.

**Prava proga (OSM, pas 60 m):**
- 3,2 km dirkališča. Ograje (`barrier=fence`) 2,5 km, zidovi (`barrier=wall`) 1,6 km.
- 3 tribune (`leisure=bleachers`), 12 miz za piknik, 3 razgledišča.
- Stolp 6–15 m. Barvi stavb v OSM: svetlo siva (#e1dfdf) in temno modra (#16106a).

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Zidovi okoli dirkališča** (1,6 km, betonski bloki ali ometan zid) namesto dela mrežnih ograj. Lega po OSM. | [OSM, El Jabalí](https://www.openstreetmap.org/?mlat=13.809&mlon=-89.332#map=16/13.809/-89.332); [wiki, barrier=wall](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dwall) | malo | da: Batangas, Cusco (zidovi, D) |
| 2 | **Barve stavb po OSM** (svetlo siva, temno modra) za boksne stavbe in stolp. | OSM `building:colour` (zgoraj) | malo | da: Medeu (barve streh) |
| 3 | **Mize za piknik in razgledišča** za ograjo (12 + 3): gledalci ob dirki ostanejo redki, mize so brez ljudi. | OSM `leisure=picnic_table`, `tourism=viewpoint` (zgoraj) | malo | da: skupno pohištvo (F) |
| 4 | **Stolp ob progi** (6–15 m, preveri namen: sodniški ali razgledni) na pravi legi. | OSM `man_made=tower`, `height` (zgoraj) | malo | ne |

## 3. Cusco (Sacsayhuamán), Peru

**Zdaj v igri:** tri cikcakaste stene Sacsayhuamána (30–70 m od ceste). Evkalipti, trava, žive meje, preproste hiše. Rumena sredinska črta, brez robnikov, ograja 3,4 m od asfalta, 7,6 m širine.

**Prava cesta (OSM, pas 60 m):**
- Del ceste ima 4 pasove (3,2 km v izboru), `maxspeed=45`, pločnik. Osvetljena na 606 m.
- `cutting=right` 294 m (usek).
- 19 kamnitih zidov (1,6 km), 12 živih mej (1,2 km), **opornih zidov 696 m**, odvodni kanal 638 m.
- Tlakovci (`sett`, `unhewn_cobblestone`) na stranskih ulicah, stopnice.
- Avtobusna postaja, veliko prenočišč.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Oporni zidovi iz neobdelanega kamna in usek** na strani pobočja (`cutting=right`, `retaining_wall`). Zdaj je pobočje mehko. | [OSM, Sacsayhuamán](https://www.openstreetmap.org/?mlat=-13.508&mlon=-71.982#map=16/-13.508/-71.982); [wiki, retaining_wall](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dretaining_wall); [wiki, cutting](https://wiki.openstreetmap.org/wiki/Key:cutting) | srednje | da: Medeu, Livorno, Chapman (D) |
| 2 | **Kamniti zidovi in žive meje** ob parcelah na pravih legah (1,6 km + 1,2 km). | OSM `barrier=wall`, `barrier=hedge` (zgoraj) | malo | da: Livorno (D) |
| 3 | **Odprt betonski kanal** ob cesti (638 m) in prečni žlebovi. | OSM `waterway=drain` ([wiki](https://wiki.openstreetmap.org/wiki/Tag:waterway%3Ddrain)) | malo | da: Chapman, skupni predlog D skupine 3 |
| 4 | **Tlakovane stranske ulice** (tlakovci, stopnice) pri priključkih v mesto. | OSM `surface=sett`, `unhewn_cobblestone` ([wiki, surface](https://wiki.openstreetmap.org/wiki/Key:surface)) | malo | ne |
| 5 | **Ulične svetilke na osvetljenem delu** (606 m). | OSM `lit=yes` ([wiki, Key:lit](https://wiki.openstreetmap.org/wiki/Key:lit)) | malo | da: Koli, Medeu, Livorno (B) |

## 4. Savusavu (Hibiscus Highway), Fidži

**Zdaj v igri:** jeklene ograje, kjer teren pada, bela prekinjena sredinska črta, rdečkasto rjav prah ob robu. Tropski gozd, kokosove palme, 173 hiš s pločevino, levi promet, 10 m.

**Prava cesta (OSM, pas 60 m):**
- 223 stavb, veliko makadamskih priključkov.
- Avtobusna postaja, črpalka, gasilska postaja, sodišče.
- V OSM ni nobene ograje.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Manj jeklenih ograj**: OSM jih na tej cesti nima. Ograja samo na res strmih odsekih (preveri na fotografijah); drugje travnat rob in jarek. Nevidna ovira ostane. | [OSM, Savusavu](https://www.openstreetmap.org/?mlat=-16.79&mlon=179.339#map=15/-16.79/179.339); [wiki, guard_rail](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dguard_rail) | malo | da: Krásna Hôrka (B) |
| 2 | **Makadamski priključki** rdeče prsti do hiš (zdaj se hiše ne povezujejo s cesto). | OSM `surface=unpaved` (zgoraj) | malo | da: Batangas |
| 3 | **Avtobusna postaja**: odprta nadstrešnica na pravi legi, brez napisov. | OSM `highway=bus_stop` | malo | da: Koli, Medeu, Cusco (F) |
| 4 | **Javne stavbe v kolonialnem slogu** (gasilci, sodišče): lesene, dvignjene, z verando. Generično. | OSM `amenity=fire_station`, `courthouse` (preveri slog) | malo | ne |

## 5. Batangas, Filipini

**Zdaj v igri:** asfaltni izletni pasovi, robniki, pet tribun. Sladkorni trs, rdeča prst, palme, zarjavele strehe, vodni bivoli. 136 hiš in sadovnjak.

**Prava proga (OSM, pas 60 m):** podatkov je malo: 27 stavb in športni center. Ograj, robnikov in tribun OSM ne kaže.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Preveri število tribun** (pet) na fotografiji; OSM nima nobene. Če jih je manj, zmanjša tudi klice risanja. | [OSM, Batangas](https://www.openstreetmap.org/?mlat=13.821&mlon=121.277#map=16/13.821/121.277) | malo | ne |
| 2 | **Betonski zidovi in mreže** okoli dirkališča namesto lesenih ograj (preveri). | [wiki, barrier](https://wiki.openstreetmap.org/wiki/Key:barrier) (preveri) | malo | da: Quezaltepeque (D) |
| 3 | **Makadamski dovozi** rdeče prsti do hiš in polj. | OSM, stranske ceste (zgoraj) | malo | da: Savusavu |

Opomba: za Batangas bo za kaj več potrebna seja z dostopom do Commons.

## 6. Koli, Finska

**Zdaj v igri:** utrjen sneg, nasipi ob robu, jeklene ograje 3,4 m od asfalta, oranžni snežni koli. Smreke in bori. Vas Ylä-Koli (21 stavb), vlečnice, smučarji. Cesta brez črt.

**Prava cesta (OSM, pas 60 m):**
- Ylä-Kolintie je **osvetljena na 2,45 km od 3,5 km** (`lit=yes`). V zimski temi je to glavni videz ceste.
- `maxspeed` 40 in 60, `shoulder=no`.
- **Vzporedna kolesarska in pešpot** (10 odsekov, 3 km). 7 avtobusnih postaj, 5 prehodov.
- Drogovi nizke napetosti 8,6 km.
- Gola skala 1,2 km in kvarcitne stene (`natural=cliff`). Barje.
- Cerkev, hoteli, trgovina.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Ulične svetilke ob cesti** (lesen ali kovinski drog, ~40 m razmika) na 2,45 km in **zimska tema** z lučmi (samo nastavitev `look`). Zdaj je cesta neosvetljena. | [OSM, Koli](https://www.openstreetmap.org/?mlat=63.098&mlon=29.796#map=15/63.098/29.796); [wiki, Key:lit](https://wiki.openstreetmap.org/wiki/Key:lit) | srednje (luči ponoči) / malo (samo drogovi) | da: Medeu, Cusco, Livorno (B) |
| 2 | **Vzporedna kolesarska pot** (ločena s snežnim nasipom, splužena) na pravi strani. | OSM `highway=cycleway` (zgoraj); [wiki](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dcycleway) | malo | ne |
| 3 | **Leseni drogovi nizke napetosti** z žicami vzdolž ceste (8,6 km v okvirju). | OSM `power=minor_line`, `pole` ([wiki](https://wiki.openstreetmap.org/wiki/Tag:power%3Dminor_line)) | malo | da: Krásna Hôrka, Livorno (E) |
| 4 | **Kvarcitne skale** (svetlo siva do bela) na pobočju nad cesto, pod snegom. | OSM `natural=bare_rock`, `cliff` | malo | ne |
| 5 | **Avtobusne postaje in prehodi** (7 + 5), finski znaki (modri pravokotnik za prehod). Znamenitosti na Finskem so proste. | OSM `highway=bus_stop`, `crossing`; `docs/realizem.md` (Finska §25a) | malo | da: F, A |

## 7. Ghoufi, Alžirija

**Zdaj v igri:** jeklene ograje na strani kanjona, okrasta prst, redko grmovje. Kamnite hiše pod cesto (ruševine in ravne strehe). Palme 45 m nižje. Kamnito razgledišče z nizkim zidom in klopmi.

**Prava cesta (OSM, pas 60 m):** RN 31 ima v OSM zelo malo podatkov (dva potoka). Obcestja iz OSM ni mogoče potrditi.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Nizek kamnit parapet namesto dela jeklene ograje** na odsekih ob kanjonu (preveri na fotografijah). Na takih cestah v Aurèsu je pogost. | [OSM, Ghoufi](https://www.openstreetmap.org/?mlat=35.0544&mlon=6.1653#map=15/35.0544/6.1653) (preveri) | malo | da: Chapman (nizki zidovi, B) |
| 2 | **Alžirski znaki** (trikotnik z rdečim robom, napisi brez črk). | [wiki, traffic_sign](https://wiki.openstreetmap.org/wiki/Key:traffic_sign) (preveri) | malo | da: A |

Opomba: Ghoufi potrebuje sejo s Commons. Višinski profil je že v #1495.

## 8. Chapman's Peak, Južna Afrika

**Zdaj v igri:** nizki zidovi iz peščenjaka na morski strani, lovilne mreže, opozorila na skale. Usek v granit in peščenjak, balvani, fynbos. Cestninska postaja z nadstreškom, brv čez grapo, 14 postajališč z nizkimi zidovi, pavijani. Rumene robne črte, bela dvojna sredinska, betonski jarek.

**Prava cesta (OSM in upravljavec, pas 60 m):**
- **Polpredor** (`tunnel=avalanche_protector`, 223 m v OSM): skala je previsna in sidrana, ena stran je odprta proti morju. Upravljavec navaja 155 m polpredora in **40 m konzolnega betonskega nadstreška** nad obema pasovoma na ostrem ovinku.
- Lovilne mreže: 1,6 km, visoke 4–6 m, iz prepletenih jeklenih obročev.
- `maxspeed` 40 in 20, cesta neosvetljena.
- 29 postajališč, 27 miz za piknik, 22 košev, 5 razgledišč.
- 8 nadzornih kamer, 4 prometna ogledala, 4 cestninske kabine, zapornice, stranišča.
- Jeklena ograja samo 49 m, gola skala.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Polpredor in betonski nadstrešek**: skalni strop nad cesto, odprt proti morju, na pravi legi. Najbolj prepoznaven del ceste, v igri ga ni. Kamera za avtom ga vidi od blizu, senca čez cesto. | [upravljavec ceste, inženirstvo](https://www.chapmanspeakdrive.co.za/the-drive/engineering.htm); [Canadian Consulting Engineer](https://canadianconsultingengineer.com/features/chapman-s-peak-drive); [wiki, avalanche_protector](https://wiki.openstreetmap.org/wiki/Tag:tunnel%3Davalanche_protector) | srednje (en model, ~3 klici) | da: galerije na Gudauriju in Caracolesu (skupina 3) |
| 2 | **Lovilne mreže po pravem**: 4–6 m visoke, iz obročev, na stebrih v pobočju, 1,6 km. Preveri, ali so zdajšnje mreže dovolj visoke in dolge. | [upravljavec ceste](https://www.chapmanspeakdrive.co.za/the-drive/engineering.htm); [Vlada Zahodnega Kapa, zapora zaradi skal](https://www.westerncape.gov.za/gc-news/70/5500) | malo | da: D |
| 3 | **Prometna ogledala na slepih ovinkih** (4) in nadzorne kamere na drogovih (8). Generično. | [OSM, Chapman's Peak](https://www.openstreetmap.org/?mlat=-34.08&mlon=18.36#map=14/-34.08/18.36); [wiki, traffic_mirror](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dtraffic_mirror) | malo | da: Medeu (kamere) |
| 4 | **Več postajališč s pohištvom**: 29 namesto 14, mize za piknik in koši na pravih legah. | OSM `amenity=parking`, `picnic_table`, `waste_basket` (zgoraj) | malo | da: F |
| 5 | **Pečine po višjem modelu** (`docs/realizem.md`: 30 m model zgladi pečine). Samo vizualno: skale v useku strmejše, cesta in fizika nespremenjeni. | `docs/realizem.md`, vrstica Chapman 4,0; OSM `natural=bare_rock` | srednje | ne |

## 9. Medeu, Kazahstan

**Zdaj v igri:** jeklene ograje, rdeče-bele table s puščicami, opozorilni trikotniki. Drsališče na startu, jez, paviljoni, kabinska žičnica. Smreke in divja jablana. Klopi, koši, kažipoti, brvi, mize, skladovnice drv. Nadstrešnice avtobusnih postaj. 10 m.

**Prava cesta (OSM, pas 60 m, 12,4 km):**
- **Osvetljena po vsej dolžini** (`lit=yes`).
- **5 pasov za zasilno ustavljanje** (`highway=escape`, skupaj 492 m) na spustu.
- 12 avtobusnih postaj, 32 klopi, 21 zapornic.
- Jeklene ograje 544 m, oporni zidovi 394 m. Pečine 1,7 km, melišča.
- Most 224 m. Leseni podesti 1,6 km. Dve nadzorni kameri.
- Barve streh: rjava (#86563c) in siva (#616161).

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Pasovi za zasilno ustavljanje** ob spustu (5, gramoz, rdeče-bel začetek). Nov element ceste, značilen za gorsko cesto s tovornim prometom. Vožnja po njem je samo videz, fizika ostane (gramoz kot obstoječa podlaga). | [OSM, Medeu](https://www.openstreetmap.org/?mlat=43.15&mlon=77.06#map=14/43.15/77.06); [wiki, highway=escape](https://wiki.openstreetmap.org/wiki/Tag:highway%3Descape) | srednje | ne |
| 2 | **Ulične svetilke po vsej dolžini**. | OSM `lit=yes` ([wiki](https://wiki.openstreetmap.org/wiki/Key:lit)) | malo | da: Koli, Cusco, Livorno (B) |
| 3 | **Oporni zidovi** (394 m) in melišča pod pečinami ob cesti. | OSM `barrier=retaining_wall`, `natural=scree`, `cliff` | malo | da: Cusco, Chapman (D) |
| 4 | **Leseni podesti** ob reki in pri jezu (1,6 km). | OSM `surface=wood` ([wiki, surface](https://wiki.openstreetmap.org/wiki/Key:surface)) | malo | ne |
| 5 | **Barve streh po OSM** (rjava, siva). Zdaj so generične. | OSM `roof:colour` | malo | da: Quezaltepeque |

## 10. Livorno, Italija

**Zdaj v igri:** barve stavb, cipresa, pinija, makija; svetilke, avtobusne postaje, dvovalovna ograja in stebrički že v #657. `docs/realizem.md`: manjkajo robniki, pinije, makija (3,5).

**Prava cesta (OSM, pas 60 m; izbor je zajel tudi del obvoznice SS1, zato predore izpuščam):**
- 1341 stavb: 886 s strešniki, 225 dvokapnih, 99 štirikapnih.
- **97 kamnitih zidov** (4,9 km), 101 živa meja.
- **15 kapelic** (`historic=wayside_shrine`), 15 grobnic in spomenikov.
- 10 cipres, 119 posameznih dreves. Sadovnjaki, resava, gola skala 5 km.
- 11 betonskih ovir (`jersey_barrier`), jeklene ograje 696 m, robniki.
- Železnica ob obali 25 km, daljnovodni stebri.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Kamniti zidovi ob parcelah** (4,9 km): suhi zid ali ometan zid z opeko na vrhu. Na obalni cesti so ves čas v kadru. | [OSM, Livorno, obalna cesta](https://www.openstreetmap.org/?mlat=43.48&mlon=10.33#map=13/43.48/10.33); [wiki, barrier=wall](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dwall) | malo | da: Cusco, Quezaltepeque (D) |
| 2 | **Strehe s strešniki**: dvokapne in štirikapne po `roof:shape` (886 stavb s strešniki). | OSM `roof:material=roof_tiles`, `roof:shape` | malo | da: Krásna Hôrka (oblike streh) |
| 3 | **Kapelice ob cesti** (15, generične, brez podob in napisov). | [wiki, wayside_shrine](https://wiki.openstreetmap.org/wiki/Tag:historic%3Dwayside_shrine) | malo | da: Krásna Hôrka (D) |
| 4 | **Robniki in betonske ovire** na mestnih odsekih (preveri lege; robniki so v `docs/realizem.md`). | OSM `barrier=kerb`, `jersey_barrier` ([wiki](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Djersey_barrier)) | malo | ne |
| 5 | **Železnica ob obali**: tir s stebri vozne mreže, kjer je do 60 m od ceste. | OSM `railway=rail` ([wiki](https://wiki.openstreetmap.org/wiki/Tag:railway%3Drail)) | srednje | ne |

## 11. Zandvoort, Nizozemska

**Zdaj v igri:** rdeče-beli robniki, nagib ~18°, prodnati izletni pasovi, trava. Ograje večinoma več kot 3 m od roba. Boksi, štiri tribune, TV stolpi, zastave. Sipine, rakitovec, 12 ribnikov, bori, breze.

**Prava proga (OSM, pas 60 m, krog 2,78 km, širina 10 m):**
- 46 lovilnih ograj (8,4 km).
- **Stene iz gum** (`material=tyres`, 3,2 km), jeklene ograje 3,2 km, betonski zid 456 m.
- **28 betonskih poševnih robnikov** (1,4 km).
- Prodnati pasovi (`surface=shingle`/`gravel`) 2,75 km.
- Tribuna, stolp 31 m, most čez progo. Igrišče za golf in naravni rezervat ob progi.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Stene iz gum pred jeklenimi ograjami** v zavojih (3,2 km, pravi odseki). Trk ostane enak kot pri obstoječi ograji. | [OSM, Zandvoort](https://www.openstreetmap.org/?mlat=52.388&mlon=4.545#map=15/52.388/4.545); [wiki, barrier](https://wiki.openstreetmap.org/wiki/Key:barrier) | malo (instanciran valj) | da: Quezaltepeque, Batangas, Kågeröd |
| 2 | **Visoke lovilne ograje** (mreža na stebrih) za izletnimi pasovi, 8,4 km. | OSM `barrier=fence` (zgoraj) | malo | da: dirkališča |
| 3 | **Betonski poševni robniki** na 28 mestih (siva betonska rebra, ne samo pobarvan pas). | OSM `barrier=kerb`, `kerb=sloped` ([wiki, kerb](https://wiki.openstreetmap.org/wiki/Key:kerb)) | malo | da: dirkališča |
| 4 | **Most čez progo** in stolp 31 m (generično, brez napisov). | OSM `bridge`, `man_made=tower` | srednje | ne |
| 5 | **Igrišče za golf** ob delu proge: pokošena trava, peščene jame. Zdaj so tam sipine. | OSM `leisure=golf_course` | malo | ne |

## 12. Marakeš, Maroko

Preskočeno: `pending: true`.

---

## Predlogi za več prog (prvi kandidati)

| Predlog | Proge v tej skupini | Cena | Opomba |
|---|---|---|---|
| **A. Znaki po državi** (skupni modul iz skupine 3) | Krásna Hôrka (`SK:*` v OSM), Koli, Ghoufi, Cusco, Savusavu, Medeu | srednje enkrat, nato malo | Slovaška ima oznake `SK:*` že v OSM, zato je primerna za prvi preizkus. |
| **B. Ulične svetilke po `lit=yes`** (en graditelj, drog po državi, razmik iz OSM) | Koli (2,45 km), Medeu (12,4 km), Cusco (0,6 km), Livorno (že v #657) | malo do srednje | #657 ima svetilke za Livorno; graditelj iz #657 razširi na druge proge namesto novega. Luči ponoči samo z nastavitvijo `look`. |
| **C. Ovire po OSM** (`guard_rail` samo kjer je; drugje nizek zid, gume, trava) | Savusavu, Krásna Hôrka, Ghoufi, Zandvoort | malo | Nadaljuje »B« iz skupine 3. Nevidna ovira ostane, menja se samo videz. |
| **D. Zidovi, oporni zidovi, usek, kanal** (en graditelj trakov ob cesti iz `barrier=wall`, `retaining_wall`, `cutting`, `waterway=drain`) | Cusco, Livorno, Medeu, Chapman, Quezaltepeque, Krásna Hôrka | srednje enkrat | V tej skupini najpogostejši manjkajoči element (6 prog). Trakovi so instancirani, malo klicev. |
| **E. Drogovi in žice nizke napetosti** | Koli, Krásna Hôrka, Livorno | malo | Instancirani drogovi, žice kot ena črta. |
| **F. Obcestno pohištvo iz OSM** (mize, koši, klopi, avtobusne postaje, zapornice) | Chapman, Medeu, Koli, Quezaltepeque, Savusavu, Cusco | malo | Medeu ga že ima; isti modeli, lege iz OSM. |

## Top 5 te skupine

1. **Chapman: polpredor in betonski nadstrešek** (predlog 8.1). Najbolj prepoznaven del ceste, v igri ga ni; vir upravljavca in OSM se ujemata.
2. **D. Zidovi, oporni zidovi, usek in kanal** na 6 progah. En graditelj, največ učinka v pasu 60 m.
3. **B. Ulične svetilke po `lit=yes`** (Koli, Medeu, Cusco). Graditelj iz #657 obstaja, Koli dobi zimsko osvetljeno cesto.
4. **Krásna Hôrka: ozka enopasovnica z 11 izogibališči** (predlog 1.1). Značaj ceste se v igri zdaj ne ujema z OSM.
5. **Zandvoort: stene iz gum, lovilne ograje in betonski robniki** (11.1–11.3). Vse v OSM, poceni, uporabno za vsa dirkališča.

Pred kodo: lege potrditi v OSM (Overpass) in videz na fotografijah s Commons. V tej seji ni bilo dosegljivo nobeno od obojega. Za Batangas in Ghoufi je OSM preredek, zato potrebujeta sejo s Commons.
