# Pikes Peak (makadam), ZDA (kronometer, dirka)

[← Vse proge](../../README.md#proge) · proga `pikesg` (`js/tracks/pikesg.js`); različica proge [Pikes Peak](pikes.md) (`pikes`)

Zgodovinski vzpon na Pikes Peak po makadamu, kot pred letom 2011, ko je bil večji del ceste na vrh neasfaltiran. Cesta je ista kot na asfaltni različici: postavitev, višine od 2862 m do vrha na 4301 m, kraji, ovinki, kontrolne točke CP1–CP4 in okolica (svet `js/world-pikes.js`). Drugačna je podlaga: rožnato siv granitni gramoz s kolesnicami in valovi, brez robnikov, z manj oprijema; za avtom se dvigata prah in kamenje. Svoje ima tudi rastje ob cesti (prašni pas, `js/world-pikesg.js`), vreme, komentatorja in živali.

- **V meniju** proga nima svoje kartice: izbereš jo na kartici Pikes Peak z možnostjo *Road · Gravel*. Takrat ploščica *Single race* na naslovnici pokaže maketo makadama (`assets/tracks/pikesg.webp`, v dežju `pikesg-rain.webp`); kartica proge kaže zemljevid od zgoraj, skupen obema različicama.
- **Načini** so isti kot na asfaltu (kronometer in dirka z 21 tekmeci), rekordi, duhovi in lestvice razredov pa so ločeni (svoj `id`).
- Zemljevid od zgoraj, prelet in uvod so skupni z asfaltno različico.

## Kraj (raziskava)

- **Lega.** Pikes Peak je najvzhodnejši štiritisočak Skalnega gorovja, v pogorju Front Range v Koloradu, ~16 km zahodno od Colorado Springsa, v narodnem gozdu Pike. Cesta na vrh se začne v dolini Ute Pass; dirkalna proga teče od 11. km ceste (2862 m) do vrha (4301 m): 19,99 km in 156 ovinkov.
- **Kamnina.** Vsa gora je iz pikesovskega granita (predkambrij, ~1,1 milijarde let): debelozrnat, rožnat do oranžen zaradi kalijevega glinenca. Na zraku razpada v grus, drobljiv granitni pesek in gramoz. **Iz tega je bil makadam**: rožnato siv, ostrorob, ob suhem vremenu prašen, po dežju blaten in razbrazdan. Nad gozdno mejo stojijo stolpi in balvani iz istega granita (Devil's Playground, Boulder Park).
- **Podnebje in vreme.** Polsuho celinsko gorsko podnebje. Poleti so jutra jasna, popoldne pa skoraj vsak dan nastanejo nevihte s strelami in točo (od tod ime Devil's Playground: strele skačejo med skalami). Na vrhu je povprečna letna temperatura pod lediščem in sneg lahko pade v katerem koli mesecu; piha močan zahodni veter. Dirka je bila konec junija ali v začetku julija, zjutraj.
- **Rastje po višini.** Pasovi gredo po višini in po legi pobočja (suha južna in zahodna pobočja so toplejša od senčnih severnih):
  - **Gorski gozd (pod ~2900–3000 m).** Niže na gori ga sestavlja rumeni bor (ponderosa): visoka ravna debla z oranžno rjavim, v plošče razpokanim lubjem, spodaj brez vej, zgoraj redka krošnja dolgih rumeno zelenih iglic v šopih. Na višini starta (2862 m) je na zgornji meji in raste samo še posamič na suhih južnih in zahodnih pobočjih. Na senčnih pobočjih je duglazija, v vlažnih kotanjah skupine trepetlike.
  - **Subalpski gozd (~3000–3500 m).** Engelmannova smreka, upogljivi bor na suhih skalnatih grebenih in, ob gozdni meji, stari ščetinasti bori: nizki, nagnjeni, z napol golimi, od vetra zvitimi debli.
  - **Gozdna meja (~3500–3600 m).** Drevesa rastejo kot nizko, od vetra skrivljeno grmičje (krummholz).
  - **Alpska tundra (nad gozdno mejo).** Šaši in trave, blazinaste rastline (brezstebelna lepnica), lišaji na granitu, veliko golega grusa.
  - **Ob cesti** še navadni brin, medvednica (gostolistnica) in petoprstnik.
- **Rastje v igri.** Vzpon je v igri skrajšan (~440 m namesto 1439 m), zato so pasovi stisnjeni in gozdna meja je na ~45 % vzpona. Skupni gozd obeh različic (`js/world-pikes.js`) ima duglazijo in trepetliko spodaj, Engelmannovo smreko in upogljivi bor više, ščetinaste bore in krummholz ob gozdni meji ter nekaj ščetinastih borov nad njo. Rumeni bor imata obe različici (`js/world-pikesg.js`; na asfaltni od odločitve 6. 12., brez prašnega rastja in vršajev makadama): ~25 dreves od ~180 m do ~700 m za startom, samo na suhih južnih in zahodnih pobočjih in do ~2950 m (preračunano na vzpon v igri).
- **Makadam in prah.** Cesto so do leta 2011 ravnali z grederji; ob robu je ostajal nasip rahlega gramoza (»windrow«), vozišče je imelo kolesnice in valove (»washboard«). Prah se je nabiral na rastju ob cesti, nalivi pa so gramoz odnašali v jarke, potoke in zbiralnike pod cesto. Zaradi erozije so cesto od leta 1998 do 2011 postopoma asfaltirali; dirka leta 2012 je bila prva povsem po asfaltu.
- **Gradnja ob cesti.** Ob makadamski cesti je bilo manj ograj kot danes; ob njej so jarki, prepusti pod cesto, snežni količki nad gozdno mejo, odstavna mesta in razgledišča. Glavne točke: zbiralnik Crystal, piknik prostor Halfway, Glen Cove, lasnice »W«, Devil's Playground, Bottomless Pit, Boulder Park in vrh. Vse to že postavlja svet `js/world-pikes.js`.
- **Živali.** Jelenjad (wapiti), mulasti jeleni, debelorogi ovni nad gozdno mejo, svizci in žvižgači na balvanih, kojot.

## Kaj ima makadamska proga svoje

- **Podlaga**: svoj material vozišča (`js/world-pikes.js`, `roadSurface: 'makadam'`): granitni gramoz s kolesnicami, nasipom ob robu in valovi; obcestje (`js/world-chase-bt52.js`, `js/world-chase-bt82.js`).
- **Rastje ob cesti** (`js/world-pikesg.js`, samo za `pikesg`): prašni pas, ki ga je makadam pustil na rastju. Pod gozdno mejo nizek brin, medvednica in petoprstnik, posuti z rožnato sivim prahom (bolj ob cesti, manj stran od nje); nad gozdno mejo blazinaste rastline in šopi trav tundre med grusom; pod cesto, kjer pobočje pada, vršaji odplavljenega gramoza (erozija). V najnižjem pasu, za startnim prostorom, posamični rumeni bori na suhih pobočjih (zgoraj, »Rastje v igri«).
- **Vreme**: verjetnost dežja 0,45 (popoldanske nevihte; na asfaltu 0,35, privzeto), prag oblakov skupen s temo.
- **Komentator**: svoje vrstice za uvod in štart dirke ter ob zanimivostih (prah, gramoz, kolesnice, nevihte).
- **Živali in predmeti**: tudi kojot; ob cesti štori in kup hlodov od gradnje.

## Realizem: barve tal (paket G, 9. 12. 2026)

- **Raziskava.** Severno in vzhodno pobočje (38,835–38,935° S, 104,955–105,11° Z), Sentinel-2 L2A 13. 8. in 2. 9. 2025 (ploščica 13SDD, brez oblakov), ESA WorldCover 2021 in Copernicus DEM po višinskih pasovih. Gozd pokriva 93–98 % pasu 2800–3400 m, 3400–3600 m ~77 %; 3600–4100 m je ~71 % alpskih trav, 15–17 % golih tal, 7–10 % mahov in lišajev; nad 4100 m 77 % golega granita.
- **Barve** (srednje, odboj R/G/B): tla med drevesi 0,336/0,315/0,273 (sivo rjava, ne zelena), alpska trava 0,372/0,336/0,29, goli granit 0,457/0,388/0,332.
- **V igri** (`js/world-pikes.js`, `PKS2`): tla obdržijo svojo svetlost, odtenek pa vzamejo iz teh barv (65–75 %); pod gozdno mejo sivo rjava namesto zelene, v tundri sivo rjava namesto rdečkaste, proti vrhu granit. Sneg, prašni rob in senčenje ostanejo. Od odločitve 9. 12. enako tudi asfaltna `pikes` (`docs/proge/pikes.md`). Gostota gozda nespremenjena (proračun risanja).
- **Slike** (kamera za avtom, 300–5900 m): `docs/slike/realizem/pikesg-pred.webp`, `pikesg-po.webp`.

## Dan dirke (makadam, 10. 12. 2026)

- **Raziskava.** V letih makadama (pred 2011) so gledalci stali samo na določenih mestih ob cesti (pri startu, na piknik prostoru na polovici, pri smučišču, na 9. milji, ob vrhu), tam so tudi kampirali; na gramozu je nevarnost leteč kamen, zato redarji gledalce držijo za ograjo iz pregrad. Viri (samo dejstva): stran organizatorja dirke s pogostimi vprašanji (mesta za gledalce in kampiranje), mestni turistični vodnik (asfaltiranje 2002–2011, gramoz), članek lokalnega časopisa 29. 6. 2014 (pravila za gledalce). Brez slik in zemljevidov iz virov.
- **V igri** (`js/world-pikesg.js`, `World.ext.pikesgDan`, kliče ga `pkHistoric` v `js/world-pikes.js`, samo `pikesg`): prenosna stranišča v vrsti, enobarvni šotori, stožci ob robu, redarji v svetlečih jopičih in lesene pregrade (A-noge, deske oranžno-bele). Pri startu za gnečo gledalcev (start in boksi so že polni), pri cilju in na petih mestih za gledalce (1000, 1959, 2620, 3990, 5310 m). Besednjak kot asfaltni dan dirke (#1702, `js/world-pikes-dan.js`), a preprosteje, kot v letih makadama: brez jeklenih ograj, zastavic in modrih oblazinjenih pregrad. Nič ne trči, vse je v obstoječih kosih sveta.
- **Možnosti** (`?pikesgDan=a|b|c|0`, privzeto C): A samo start in cilj (5 stranišč, 2 šotora, 9 stožcev, 5 redarjev); B še mesta za gledalce (18, 7, 18, 10); C kot B in 12 pregrad; 0 brez.
- **Obremenitev** (`tools/obremenitev.mjs pikesg`): klici risanja enaki kot prej (največ 210), oglišč +1,3 tisoč (največ 645 tisoč).
- **Slike možnosti** (66, 950, 3940 in 5250 m): `docs/slike/pikesg-dan-dirke-a.webp`, `-b.webp`, `-c.webp`; vprašanje `pikesg-dan-dirke` v `docs/vprasanja.md`.
- **Slike** (kamera za avtom, ležeče, pred in po): `docs/slike/pikesg-dan-dirke-50m-pred-po.webp` (start: šotor, stranišče, pregrada), `docs/slike/pikesg-dan-dirke-3962m-pred-po.webp` (mesto za gledalce: šotor in stranišča).

## Vir

- **Pot in višine**: postavitev in višine (`points`, `elev` v `js/tracks/pikes.js`) sta ročno narisani, pomanjšana različica (~6,2 km, ~440 m vzpona) resnične ceste; ne uporabljata podatkov OpenStreetMap ne višinskega modela. Resnične številke (19,99 km, 156 ovinkov, start na 2862 m, vrh na 4301 m) so splošno znana zemljepisna dejstva.
- **Kraj** (kamnina, rastje, podnebje, makadam in asfaltiranje): javna dela zveznih ustanov ZDA (geološki zavod USGS, gozdna služba USDA Forest Service), v javni lasti (*public domain*); vpisano v `README.md`, »Zasluge«.
