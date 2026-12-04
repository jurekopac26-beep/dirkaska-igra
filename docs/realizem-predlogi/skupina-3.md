# Realizem prog: predlogi, skupina 3 od 6

Naloga: Matej 4. 12. 2026 (»posodobi vse proge čim bolj podobne realizmu«). Samo raziskava in predlogi, **koda igre se ne spreminja**; Matej izbere, koda gre v posebne seje.

**Proge skupine:** gudauri, kagerod, caracoles, ngorongoro, tatev, furka, katu, cpalace, kudowa, seoul, medvode, ujarras.

**Preskočene (zamrznjene, `pending: true`):** Crystal Palace (`cpalace`), Kudowa (`kudowa`), Medvode (`medvode`).

**Ne podvajam:**
- #1401 (Katu-Jaryk, gostota macesnov po virih): rastja na Katu-Jaryku tu ne predlagam.
- #657 (Realizem E, stranske ceste in črte): ta dokument jih ne predlaga znova.
- `docs/realizem.md`, skupina 4: Katu-Jaryk (»macesni enako gosti«) in Los Caracoles (»hotel in koče so škatle«). Tu sta navedena samo ta dva podatka.

**Opomba o virih:** iz te seje Wikipedia, Commons in Overpass niso bili neposredno dosegljivi (omrežje), delalo je samo spletno iskanje. Povezave so iz iskanja ali na strani z oznakami OSM. Kjer piše **»preveri«**, vir trditve ne potrdi v celoti. Te podatke mora seja s kodo pred delom potrditi v OSM (Overpass) ali na fotografijah s Commons. Lokalni podatki v `tools/<id>/*.json` so že predelani, oznak OSM (`barrier`, `kerb`) v njih ni.

**Cena:** malo = do ~1 seje, nekaj klicev risanja (instanciranje); srednje = 1–2 seji, nov graditelj ali model; veliko = več sej ali opazen del proračuna (`tests/golden/perf.json`: ~300 klicev, ~900 tisoč oglišč). Vse velja za kamero za avtom in pas ~60 m. Nobeden od predlogov ne spreminja fizike vožnje.

---

## 1. Gudauri, Gruzija

**Zdaj v igri:**
- Pozno poletje. Ob cesti:
  - bela prekinjena sredinska črta, bele robne črte;
  - jeklene ograje, kjer teren pada;
  - beli smerni stebrički;
  - opozorilni trikotniki pred serpentinami.
- 319 stavb iz OSM, hoteli z barvnimi pločevinastimi strehami.
- Sedežnice in daljnovod; betonska galerija za ciljem.

**Prava cesta (viri):**
- Glavna tranzitna cesta (S3) do meje, z veliko tovornjaki.
- Prelaz Džvari je zaprt povprečno 44 dni na leto (2012–2016).
- Galerije iz sovjetskega časa so ozke: tovornjaka se v njih ne srečata.
- Pozimi teče promet skozi galerije, cesta je ob slabem vremenu zaprta po več dni.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Zimska različica proge**: sneg ob cesti, snežni koli, plužni nasipi, zaprta pobočja smučišča. Gudauri je predvsem zimski kraj, igra pa kaže samo pozno poletje. Sneg že obstaja v sklopu »Dež in sneg«. | [ADB, dokumenti projekta 51257](https://www.adb.org/sites/default/files/project-documents/51257/51257-001-51257-002-dpta-en.pdf) (zapore prelaza); [1tv.ge, promet skozi galerije Gudauri–Kobi](https://1tv.ge/en/news/traffic-to-move-through-avalanche-protection-tunnels-at-gudauri-kobi-section/) | srednje | da: Caracoles, Furka (sneg na prelazih) |
| 2 | **Vrsta parkiranih tovornjakov** na izogibališčih in ob robu pred galerijo. Tovornjaki čakajo na mejo ali prelaz, pogost prizor na tej cesti. Samo statični modeli prometa, brez napisov. | [Wikipedia, S3 highway (Georgia)](https://en.wikipedia.org/wiki/S3_highway_(Georgia)); ADB (zgoraj) | malo | da: Caracoles (tovornjaki na Ruti 60) |
| 3 | **Galerija po pravem**: ozka (~1 pas na tovornjak), ob vhodu semafor ali znak za izmenični promet, temna betonska notranjost s sledovi vlage. Zdaj je galerija generična. | [dangerousroads, Jvari Pass](https://www.dangerousroads.org/asia/georgia/2000-jvari-pass.html) (preveri v OSM `tunnel=avalanche_protector`, [wiki](https://wiki.openstreetmap.org/wiki/Key:tunnel)) | malo | da: Caracoles (galeriji) |
| 4 | **Gruzijski znaki**: trikotnik z rdečim robom na beli podlagi (dunajska konvencija), modri kažipoti, kilometrski stebrički. Preveri, ali so zdajšnji trikotniki po gruzijskem pravilniku. | [Wikipedia, Road signs in Georgia (country)](https://en.wikipedia.org/wiki/Road_signs_in_Georgia_(country)) | malo | da: skupni modul znakov (glej spodaj) |
| 5 | **Mreže proti skalam in betonski jarek** na strani pobočja v useku nad serpentinami (preveri). | [OSM wiki, Key:barrier](https://wiki.openstreetmap.org/wiki/Key:barrier) (preveri `barrier=retaining_wall` in `man_made` ob cesti) | malo | da: Furka, Caracoles, Tatev |

## 2. Kågeröd, Švedska

**Zdaj v igri:**
- Dirkališče v bukovem gozdu, 11 m asfalta.
- Rdeče-beli robniki, prodnati izletni pasovi, ograje večinoma več kot 3 m od roba.
- Zid boksov, reka Vege å s prepusti, gozdna ograja z žicami, 25 gozdnih poti.

**Prava proga (viri):**
- Dirkališče v gozdu ob reki, del severne Evrope z zmerno vlažnim podnebjem.
- Na takih dirkališčih stojijo pred ograjami ponekod kupi gum, ob progi so redarske postaje, za zavojnicami lovilne mreže (preveri v OSM `barrier=tyres`, `barrier=fence`).

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Ograje po OSM**: dvojna jeklena ograja, pred njo kupi gum na zunanji strani hitrih ovinkov in lasnice. Lege iz OSM `barrier=guard_rail` in `barrier=tyres`, zdaj jih je samo 5 odsekov (`walls`). | [OSM wiki, Tag:barrier=guard_rail](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dguard_rail); [OSM wiki, Tag:highway=raceway](https://wiki.openstreetmap.org/wiki/Tag:highway%3Draceway) | malo | da: vsa dirkališča (Silkeborg, Pembrey, Kildare) |
| 2 | **Redarske postaje**: majhne hišice ali betonske niše z zastavo, vsakih ~200–300 m na notranji strani. Najbolj dirkališki element, ki ga gozd zdaj nima. | [OSM wiki, Tag:highway=raceway](https://wiki.openstreetmap.org/wiki/Tag:highway%3Draceway) (preveri lege v OSM) | malo | da: vsa dirkališča |
| 3 | **Jesenski bukov gozd** kot sezona (rjavo-zlate krošnje, listje na travi). Bukev je v Skåniji glavno drevo in jeseni najbolj prepoznavna. | [Wikipedia, Fagus sylvatica](https://en.wikipedia.org/wiki/Fagus_sylvatica) (razširjenost); raba tal ESA WorldCover, že v igri | malo | da: Nürburg, Spa (listnati gozd) |
| 4 | **Vlažen značaj**: oblačno nebo, mokri robovi, mah na betonu prepustov in na zidu boksov. Zdaj je videz poletno suh. | [SMHI, podnebje Švedske](https://www.smhi.se/en/climate) (preveri) | malo | ne |
| 5 | **Lovilne mreže** za gramoznimi pasovi pri lasnici na vrhu in pred gledališčem ob ciljni ravnini (OSM `barrier=fence` ob progi). | [OSM wiki, Tag:barrier=fence](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dfence) | malo | da: dirkališča |

## 3. Los Caracoles, Čile

**Zdaj v igri:**
- Andsko poletje: gola melišča, dvojna rumena sredinska črta, bele robne črte.
- Jeklene ograje, oranžni snežni količki pri Portillu.
- Dve betonski galeriji, most čez Juncalillo, stara železnica z galerijami.
- Hotel in koče (po `docs/realizem.md` preproste škatle).

**Prava cesta (viri):**
- Ruta 60 CH je glavna cesta med Čilom in Argentino (tranzit tovornjakov).
- 29 oštevilčenih ovinkov; nekateri viri štejejo 26 serpentin v dveh blokih.
- Pozimi so obvezne verige.
- Načrt prenove: širši polmeri ovinkov in nov asfalt.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Table s številko ovinka** (»Curva N«) ob vsakem od 29 ovinkov. Številke so znak te ceste, v igri so samo v HUD-u. Brez napisov razen številke. (Preveri obliko table na fotografijah s Commons.) | [AARoads wiki, Chile Route 60](https://wiki.aaroads.com/wiki/Chile_Route_60); [chile.travel](https://chile.travel/en/?p=78814) | malo | ne |
| 2 | **Tovornjaki in vlačilci**: v prometu in parkirani v izogibališčih pod Portillom. Ruta 60 je glavna tovorna cesta čez Ande. | [AARoads wiki, Chile Route 60](https://wiki.aaroads.com/wiki/Chile_Route_60) | malo | da: Gudauri |
| 3 | **Čilski znaki**: rumen romb za opozorila (ovinki, padajoče skale), rumeno-črne puščice (chevron) na zunanji strani ovinkov, kilometrski stebrički. Zdaj ni jasno, kateri znaki so v igri. | [Wikipedia, Road signs in Chile](https://en.wikipedia.org/wiki/Road_signs_in_Chile) | malo | da: Ujarrás (rumen romb), skupni modul |
| 4 | **Zimska različica**: sneg na pobočjih, odrinjen sneg ob robu, verige na tekmecih samo kot videz. Portillo je smučišče, zato je sneg glavni značaj kraja. | [cooperativa.cl, verige pozimi](https://cooperativa.cl/noticias/pais/mejoramiento-a-ruta-que-une-chile-y-argentina-contempla-nuevo-complejo/2014-01-05/120834.html) | srednje | da: Gudauri, Furka |
| 5 | **Hotel in koče po meri** (že v `docs/realizem.md`, paket S; pravna ocena: hotel brez imena, poenostavljen). Tu samo navedeno. | `docs/realizem.md` | srednje | ne |

## 4. Ngorongoro, Tanzanija

**Zdaj v igri:**
- Sušna doba: enosmerna cesta iz kamnitih kock z robniki, suhozid pod cesto.
- Zapornica, hišice čuvajev, razgledišče z vozili safarija.
- Akacije, kandelabrski mlečki, rdeča prst; živali kraterja.

**Prava cesta (viri):**
- Na robu kraterja je gost vlažen gorski gozd, ki se ostro loči od kratke trave na dnu.
- Na dnu sta gozd Lerai z rumenimi akacijami (*Acacia xanthophloea*) in močvirje Gorigor.
- Jezero Magadi napajajo izviri Seneto.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Gost vlažen gozd na robu** ob zaletu in startu: višja temna drevesa, lišaji, podrast. Rob je zdaj »okrogla temna drevesa«, vir poudarja ostro mejo med gozdom roba in travo sten. | [NCAA geopark, North Route](https://geopark.ncaa.go.tz/north-route/); [NCAA, Tourism Activities](https://www.ncaa.go.tz/tourism-activities/) | malo | ne |
| 2 | **Megla ali nizki oblaki na robu** zjutraj (vreme ali `look`). Rob na ~2.200 m je vlažen, dno suho in prašno. | [NCAA geopark, North Route](https://geopark.ncaa.go.tz/north-route/) (vlažni gozdovi roba); [Wikipedia, Ngorongoro Conservation Area](https://en.wikipedia.org/wiki/Ngorongoro_Conservation_Area) | malo | da: Ujarrás (megla) |
| 3 | **Rumene akacije in močvirje** na dnu (gozd Lerai, Gorigor) kot obzorje za ciljem. Zdaj so na dnu splošne dežnikaste akacije. | [NCAA geopark, Caldera Route](https://geopark.ncaa.go.tz/caldera-route/); [Wikipedia, List of Ngorongoro Crater plants](https://en.wikipedia.org/wiki/List_of_Ngorongoro_Crater_plants) | malo | ne |
| 4 | **Prečni odvodni žlebovi** (kamniti ali betonski) čez tlakovano cesto na strmini, ob robu odprti jarki. Na strmih tlakovanih cestah v parkih so pogosti (preveri v OSM `highway=...` + `man_made`, fotografije Commons). | [OSM wiki, Key:surface (sett)](https://wiki.openstreetmap.org/wiki/Key:surface) (preveri) | malo | da: Tatev, Ujarrás (jarki) |
| 5 | **Tanzanijski znaki** pri zapornici: rdeč trikotnik (SADC), omejitev hitrosti. Brez napisov parkovne uprave. | [Wikipedia, Road signs in Tanzania](https://en.wikipedia.org/wiki/Road_signs_in_Tanzania) | malo | da: skupni modul znakov |

## 5. Tatev, Armenija

**Zdaj v igri:**
- H-46 v soteski Vorotana: suha poletna trava, listavci na policah.
- Nizki kamniti parapeti (rdeče-beli okoli serpentin), podporni zidovi.
- Generično svetišče, kavarna, redke hiše.
- Skalni most in topli izvir imata samo ime v HUD-u, svojega modela nimata.

**Prava cesta (viri):**
- Hudičev most je naravni lok iz lehnjaka (travertina) nad Vorotanom, dolg ~30 m, na ~1.000 m.
- Samostan stoji na robu globoke soteske.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Naravni most iz lehnjaka**: model loka in lehnjakovih teras toplega izvira (rjavo-rumene sige, mlake). Naravna tvorba ni delo, pravno je prosta; to je najbolj prepoznavna točka proge. | [Commons, Category:Satani bridge](https://commons.wikimedia.org/wiki/Category:Satani_bridge); [Wikipedia, Vorotan (river)](https://en.wikipedia.org/wiki/Vorotan_(river)); [OSM wiki, Tag:natural=arch](https://wiki.openstreetmap.org/wiki/Tag:natural%3Darch) | srednje | ne |
| 2 | **Žičnica čez sotesko**: vrvi in en steber, generično, če je v OSM `aerialway` v pasu ~60 m pri startu. Graditelj vrvi že obstaja (`js/world-prelaz.js`, Gudauri). | [OSM wiki, Key:aerialway](https://wiki.openstreetmap.org/wiki/Key:aerialway); [Wikipedia, Tatev Monastery](https://en.wikipedia.org/wiki/Tatev_Monastery) (preveri lego) | malo | da: Gudauri (isti graditelj) |
| 3 | **Bazalt in tuf v stenah soteske**: temno sive stebraste stene in svetlejši sloji. Zdaj so stene splošne skale; Sjunik je vulkanski. (Preveri na fotografijah s Commons, Category:Vorotan.) | [Commons, Category:Vorotan](https://commons.wikimedia.org/wiki/Category:Vorotan) | malo | ne |
| 4 | **Armenski znaki in kilometrski stebrički** (dunajska konvencija, rdeč trikotnik). | [Wikipedia, Road signs in Armenia](https://en.wikipedia.org/wiki/Road_signs_in_Armenia) | malo | da: skupni modul |
| 5 | **Mreže proti skalam in sipari do asfalta** v useku pod serpentinami, nekaj kamnov na robu ceste. | [Wikipedia, Vorotan (river)](https://en.wikipedia.org/wiki/Vorotan_(river)) (soteska); preveri v OSM `natural=cliff`, `natural=scree` (`tools/tatev/tatev.json` ima 9 pečin) | malo | da: Gudauri, Furka, Caracoles |

## 6. Furka, Švica

**Zdaj v igri:**
- Poletje: jeklene varnostne ograje, kamniti podporni zidovi.
- Beli smerni stebrički, granitni miljnik, razgledišče.
- Zaprt hotel v serpentini, koče, kažipot, postajališča, ledenik na obzorju.

**Prava cesta (viri):**
- Hotel stoji sredi serpentine (ujema se z igro).
- Eden od virov piše, da cesta ponekod nima bankine ne ograj in da padajo kamni; drugi jo opisuje kot široko in dobro.
- Ograje so torej samo ponekod.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Granitni odbojni kamni in nizki zidki** namesto dela jeklenih ograj, kjer v OSM ni `barrier=guard_rail`. Stare švicarske prelazne ceste imajo kamne v vrsti. Padca čez rob še vedno ni (kamni so trdni kot ograja). | [anywhereweroam, Furka](https://anywhereweroam.com/furka-pass/) (brez ograj ponekod); [OSM wiki, Tag:barrier=guard_rail](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dguard_rail) (preveri lege) | srednje | da: Katu (ločilo brez parapeta), Gudauri |
| 2 | **Snežni koli** ob robu (švicarski: preveri barvo po ASTRA ali na fotografijah Commons). Na vseh visokih prelazih so poleti stalno postavljeni. | [myswitzerland, Furka](https://www.myswitzerland.com/en/furka-pass.html) (zapora pozimi); [ASTRA](https://www.astra.admin.ch/) (preveri) | malo | da: Gudauri, Caracoles (že ima), Bâlea |
| 3 | **Padajoče kamenje**: posamezni kamni na asfaltu pod pečinami, opozorilni znaki. | [anywhereweroam, Furka](https://anywhereweroam.com/furka-pass/) | malo | da: Tatev, Caracoles |
| 4 | **Švicarski znaki**: rdeč trikotnik, rumene table postajališč (že), modri kažipoti. Preveri, da so trikotniki pred serpentinami po švicarskem pravilniku (SSV). | [Wikipedia, Road signs in Switzerland and Liechtenstein](https://en.wikipedia.org/wiki/Road_signs_in_Switzerland_and_Liechtenstein) | malo | da: skupni modul |
| 5 | **Hotel v pravi velikosti** (49 × 11 m namesto 36 × 8 m), z zamaknjenim krakom serpentine. Ena od zgradb, po katerih je kraj znan. | [Wikipedia, Belvédère Hotel, Furka Pass](https://en.wikipedia.org/wiki/Belv%C3%A9d%C3%A8re_Hotel,_Furka_Pass); `docs/proge/furka.md` | srednje | ne |

## 7. Katu-Jaryk, Rusija

**Zdaj v igri:**
- Makadam iz rjavega skrilavca s prahom.
- Nizek betonski parapet, belo-črn, kjer teren pada in okoli lasnic; drugod beli smerniki.
- Ruski znaki, kioski in razgledišča na vrhu.
- Macesni in cedre (gostota je tema #1401).

**Prava cesta (viri):**
- Cesta je v celoti nesplošena, kamnita in nestabilna, z naklonom do 19 %.
- Ograj večinoma ni.
- Leta 2001 so cesto razširili, da se v ovinkih srečata dva avta.
- Od 2011 gradijo novo, varnejšo cesto ob stari.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Manj betonskega parapeta**: namesto neprekinjenega parapeta nasip iz zemlje in kamenja ali vrsta skal ob robu. Viri pravijo, da zaščitnih ograj ni; padca čez rob še vedno ni (`CLAUDE.md`). | [dangerousroads, Katu-Yaryk](https://dangerousroads.org/eastern-europe/russia/5118-katu-yaryk-pass.html); [russiatrek](https://russiatrek.org/blog/?p=40191) | malo | da: Furka (kamni namesto ograj) |
| 2 | **Nova cesta v gradnji ob stari**: viden nasip, usek in gradbeni stroji (generični, mirujoči) na legi iz OSM (`highway=construction`). | [dangerousroads, Katu-Yaryk](https://dangerousroads.org/eastern-europe/russia/5118-katu-yaryk-pass.html) (gradnja od 2011); [OSM wiki, Tag:highway=construction](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dconstruction) | srednje | ne |
| 3 | **Grobo kamenje na cesti** in usadi pod useki (prod in skale po robu kolesnic). Samo videz in delci, oprijem ostane. | [dangerousroads, Katu-Yaryk](https://dangerousroads.org/eastern-europe/russia/5118-katu-yaryk-pass.html) (nestabilna kamnita podlaga) | malo | da: Tatev, Furka |
| 4 | **Slapovi in kamniti stebri** doline Čulišmana na obzorju (če so v OSM `waterway=waterfall`, `natural=rock` v vidnem polju) | [OSM wiki, Tag:waterway=waterfall](https://wiki.openstreetmap.org/wiki/Tag:waterway%3Dwaterfall) (preveri lege) | malo | ne |
| 5 | **Jesen kot sezona**: zlati macesni (že omenjeno v opisu); usklajeno s temo #1401, tu samo navedeno. | #1401 | — | ne |

## 8. Seul, Južna Koreja

**Zdaj v igri:**
- Mestna proga čez Namsan: betonski bloki ulične dirke z mrežami.
- Bele robne in prekinjene črte, prehodi za pešce.
- Borov in hrastov gozd, češnje ob cesti, mestno obzidje, generičen stolp in paviljon, 407 stavb.

**Prava cesta (viri):**
- Podatki OSM v repozitoriju: krožna cesta je `service`, ulica »Namsan park« z omejitvijo 20 km/h.
- Park ima pravo obzidje (5 odsekov `city_wall`).

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Granitni robniki in pločnik** ob parkovni cesti (tlakovan pločnik s talnimi ploščicami za slepe pri prehodih). Mestne ulice v Koreji imajo visoke granitne robnike. (Preveri `kerb=*` v OSM.) | [OSM wiki, Key:kerb](https://wiki.openstreetmap.org/wiki/Key:kerb); [OSM wiki, Key:tactile_paving](https://wiki.openstreetmap.org/wiki/Key:tactile_paving) | malo | da: vse mestne proge |
| 2 | **Ginko ob mestni ulici** (zadnji del proge). Je najpogostejše drevo ob ulicah v Seulu, jeseni živo rumen. Zdaj so ob cesti samo češnje. | [data.seoul.go.kr, drevesa ob ulicah](https://data.seoul.go.kr/) (preveri nabor); [Wikipedia, Ginkgo biloba](https://en.wikipedia.org/wiki/Ginkgo_biloba) | malo | ne |
| 3 | **Korejski znaki**: opozorilni trikotnik z rdečim robom in rumeno podlago, modri obvezni znaki, omejitev 20 km/h na parkovni cesti. | [Wikipedia, Road signs in South Korea](https://en.wikipedia.org/wiki/Road_signs_in_South_Korea); `tools/seoul/seoul.json` (`maxspeed` 20) | malo | da: skupni modul |
| 4 | **Ograje za pešce** ob pločniku na mestni ulici (nizke kovinske ograje med pločnikom in voziščem; preveri `barrier=fence` ob cesti v OSM) | [OSM wiki, Tag:barrier=fence](https://wiki.openstreetmap.org/wiki/Tag:barrier%3Dfence) | malo | da: mestne proge |
| 5 | **Smog ali izmaglica nad mestom** v pogledu z razgledišča (`look`, oddaljene stolpnice svetlejše). | [Wikipedia, Air pollution in South Korea](https://en.wikipedia.org/wiki/Air_pollution_in_South_Korea) | malo | ne |

## 9. Ujarrás, Kostarika

**Zdaj v igri:**
- Ozka cesta (6,6 m) z rumenimi črtami, odbojne ograje, kjer teren pada.
- Tropski gozd po rabi tal; generično razgledišče s teraso in balustrado.

**Prava cesta (viri):**
- Razgledišče je ~2 km od središča Paraísa, s pogledom na dolino Ujarrás in jezero Cachí.
- Dolina Orosi je med najbolj deževnimi v državi (več kot 6.500 mm na leto) in med najbolj biotsko raznovrstnimi.
- V dolini so nasadi kave in cvetja.

**Predlogi:**

| # | Kaj | Zakaj (vir) | Cena | Skupno |
|---|---|---|---|---|
| 1 | **Nasadi kave s senčnimi drevesi** na pobočjih ob cesti (nizki grmi v vrstah, redka visoka drevesa nad njimi, bananovci). Zdaj je vse gozd; dolina je kmetijska. | [Wikipedia, Orosi, Cartago](https://en.wikipedia.org/wiki/Orosi,_Cartago); [es.wikipedia, Cantón de Paraíso](https://es.wikipedia.org/wiki/Cant%C3%B3n_de_Para%C3%ADso) | srednje | ne |
| 2 | **Dež in megla kot privzeto vreme** (višji `rainP`, nizki oblaki nad dolino, mokra zelena tla). Ena najbolj deževnih dolin v državi. | [es.wikipedia, Orosi](https://es.wikipedia.org/wiki/Orosi) | malo | da: Ngorongoro (megla na robu) |
| 3 | **Odprti betonski jarki** ob cesti (cunetas) in mostički čez njih pri dovozih. Ob tolikšnem dežju so stalni del ceste (preveri na fotografijah). | [Commons, Mirador Valle de Orosi](https://commons.wikimedia.org/wiki/File:Mirador_Valle_de_Orosi,_Cartago,_Costa_Rica_-_panoramio.jpg) (preveri) | malo | da: Ngorongoro, Tatev |
| 4 | **Kostariški znaki**: rumen romb za ovinke (srednjeameriški pravilnik). | [Wikipedia, Road signs in Costa Rica](https://en.wikipedia.org/wiki/Road_signs_in_Costa_Rica) (preveri) | malo | da: Caracoles (rumen romb), skupni modul |
| 5 | **Jezero Cachí in dolina** na obzorju: voda, polja in vas pod razglediščem (pravi teren, jezero iz OSM). Zdaj je razgled generičen. | [Wikipedia, Ujarrás](https://en.wikipedia.org/wiki/Ujarr%C3%A1s); [Commons, Valle de Orosi](https://commons.wikimedia.org/wiki/File:Valle_de_Orosi,_Cartago,_Costa_Rica_-_panoramio.jpg) | srednje | ne |

---

## Predlogi za več prog (prvi kandidati)

| Predlog | Proge v tej skupini | Cena | Opomba |
|---|---|---|---|
| **A. Znaki po državi** (en modul, tabela držav: oblika, barva podlage in roba, kilometrski stebrički) | Gudauri, Caracoles, Ngorongoro, Tatev, Furka, Seul, Ujarrás (7 od 9) | srednje enkrat, nato malo na progo | Rumen romb: Čile, Kostarika. Trikotnik z rdečim robom: Gruzija, Armenija, Švica, Tanzanija. Rumen trikotnik: Koreja. Brez napisov razen številk. |
| **B. Robne ovire po OSM in po značaju ceste** (`barrier=guard_rail` ostane jeklo; kjer ga ni: granitni kamni, nizek zid, nasip ali skale) | Furka, Katu, Gudauri, Kågeröd | srednje | Padca čez rob ni nikjer: ovira ostane trdna, menja se samo videz. |
| **C. Zimska ali snežna različica gorskih prelazov** (sneg, snežni koli, plužni nasipi) | Gudauri, Caracoles, Furka | srednje | Gradi na sklopu »Dež in sneg« (`docs/dez-sneg.md`), fizike ne spreminja. |
| **D. Odvodnjavanje in pobočje ob cesti** (betonski jarki, prečni žlebovi, mreže proti skalam, posamezni kamni) | Gudauri, Tatev, Furka, Caracoles, Ngorongoro, Ujarrás, Katu | malo | Instanciran pas ob cesti; skoraj brez klicev risanja. |
| **E. Parkirani in tranzitni tovornjaki** | Gudauri, Caracoles | malo | Modeli prometa že obstajajo. |
| **F. Megla in vlaga po kraju** (`look`, privzeto vreme) | Ngorongoro, Ujarrás, Kågeröd | malo | Samo nastavitve. |

## Top 5 te skupine

1. **A. Znaki po državi**: ena koda izboljša 7 od 9 prog (in vse druge skupine). Znaki najhitreje povedo, v kateri državi si.
2. **D. Odvodnjavanje in pobočje ob cesti**: poceni, na 7 progah, ves čas v pasu ~60 m pred kamero.
3. **B. Robne ovire po značaju ceste**: Furka (granitni kamni) in Katu-Jaryk (brez betonskega parapeta). Viri tu najbolj odstopajo od igre.
4. **Tatev: naravni most iz lehnjaka in terase toplega izvira**: najbolj prepoznavna točka proge, zdaj brez modela; pravno prosta (naravna tvorba).
5. **C. Zimska različica Gudaurija in Los Caracolesa**: oba sta smučarska kraja, v igri samo poletje; sneg že obstaja.

Pred kodo: lege in oznake (ograje, `kerb`, `aerialway`, `natural=arch`, `highway=construction`) potrditi v OSM prek Overpassa. V tej seji Overpass ni bil dosegljiv.
