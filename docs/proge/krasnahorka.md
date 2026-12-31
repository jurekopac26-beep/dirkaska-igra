# Krásna Hôrka, Slovaška (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `krasnahorka` (`js/tracks/krasnahorka.js`, svet `js/world-krasnahorka.js` na podatkovnem graditelju `js/world-gore.js`)

Cesta II/549 s severa v dolino pod gradom Krásna Hôrka (Slovaška, Gemer), nato dovozna cesta na grajski hrib: ~3,4 km od starta do cilja, najprej ovinki navzdol (622 m → dolina), na koncu vzpon do gradu, odprta cesta. Proga z znamenitostjo (`docs/proge-po-drzavah.md`, »Kratke proge z znamenitostjo«; odločitev 15. 11. 2026; podaljšana na 3–4 km 22. 11. 2026).

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici).
- **Grad** stoji tik ob cilju na vrhu hriba (485 m): obzidje po obrisu iz OpenStreetMap (pot 112611305), višine iz višinskega modela, krila s strehami, glavni stolp, kapela z apsido, trije okrogli bastioni in vhodni stolp z vrati proti cesti. Narejen je **cel** (strehe, stolpi), samo od zunaj; strehe so od 25. 12. 2026 rdeče-oranžna žgana opeka po obnovi (odločitev uporabnika); brez napisov, kipov, grbov in okrasja. Teren pod gradom je zravnan v teraso (`pads`), obzidje stoji na kamnitem podstavku.
- **Varnost**: nevidne ograje ob cesti ni (glej naslednjo točko), gledalcev malo (`fans: 0.3`).
- **Brez nevidne ograje** (31. 12. 2026, K1696, odločitev uporabnika pri Isuni): ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, enako kot na Isuni in progi Killar). Avto še vedno ustavi, kar je narisano (`rock`, zapiše ga `tools/krasnahorka-ovire.mjs`): jeklena ograja desno na 538–606 m od starta (edina ob cesti v OpenStreetMap, pot 1214398625, 97 m; črta se na koncih odpre navzven), ograji mostu čez potok na 2006–2018 m in zidovi iz gum desno na 293–328, 1761–1783 in 3416–3453 m. Druge ograje ob cesti v OpenStreetMap ni; to ne dokazuje, da je v resnici ni. Oranžna mreža, trak, stožci, table in drevesa avta ne ustavijo. Ob stranskih cestah ni nevidnega roba, drži samo zapora na koncu. Teren ob cesti je do 10 m od roba skoraj raven (izmerjeno v igri: od −1,3 do +1,1 m glede na cesto, samo za ciljem ob gradu +3,3 m), zato avto ne pade in ne obtiči.
- **Podatki**: sredinska črta (zadnjih ~90 m pred ciljem makadam, kot v OSM), stranske ceste, stavbe in parkirišča iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`).
- **Približki**: drevesa, skale in gledalci so razporejeni po rabi tal in naklonu, ne po resničnih legah; stavbe in grad so poenostavljeni (krila in strehe po obrisih, okna v enakih razmikih), table generične, brez imen podjetij.
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js krasnahorka`): nekdanja nevidna pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,4 m od roba): izletna cona je.

## Raziskava in dodelava (O-28-6, O-28-7)

Kraj: grad stoji na golem apnenčastem hribu (vrh ~485 m) nad vasjo Krásnohorské Podhradie v Gemerju. Cesta s severa se spušča čez travnike in pas njiv, vas je 230 m in več od ceste; pokopališče in jami Malá in Veľká pivnica sta ~220 m stran (zunaj 60 m, zato ne v igri). Požar 2012 je zanetil ogorek v suhem rastju na pobočju, strehe so bile obnovljene do oktobra 2015 (igra kaže grad celega).

Dodano v `js/world-krasnahorka.js` (`okolica`), vse po legah iz OSM/Overture:
- **vas**: 103 hiše (ometane stene, opečnate dvokapne strehe; večje nad 150 m² dvonadstropne) 225–370 m od ceste, vidne na pobočju (`tileR2: 400`);
- **odbojna ograja** pri s ≈ 555 (črta iz OSM), **betonski parapet** na mostiču (s ≈ 2010);
- **znaki STOP** (3) ob dovozni cesti h gradu: v OSM so `highway=stop` z `direction=backward`, zato stojijo obrnjeni proti prometu, ki prihaja od gradu, dirka navzgor vidi njihovo sivo hrbtno stran (prej narobe narisani kot avtobusna postajališča; vseh šest postajališč iz OSM je v vasi, več kot 70 m od ceste); **naravoslovna tabla** pri startu (prazna), **planinski kažipot** pod gradom (s ≈ 3165, nadmorska višina 450 m): bele puščice brez napisov, rumena in zelena oznaka poti, ki se tu srečata (OSM poti 8734 in 5719); **hidrant**, **kapelica** ob cesti za ciljem (s ≈ 3480);
- **počivališče v gozdu** pri startu (s ≈ 16): lesena miza s klopema, kurišče s kamnitim obročem, koš;
- **apnenčaste skale** 60–150 m od gradu (goli hrib), ne v gozdu, vasi in vodi;
- **živali in lovske preže** (srna, divji prašič, lisica, zajec), tretji uvodni stavek.

Dodelava 8. 12. 2026 (croatiadata, O-28-6, merilo Pikes Peak): **15 imen** po OSM (Odpočívadlo, Výhybňa, Serpentina 1, Zvodidlá, Lúky, Vyhliadka, Štôlňa, Serpentina 2, Serpentina 3, Mostík, Odbočka k hradu, Parkovisko, Rázcestník, Makadam, Hradný vrch), vsako z vrsticami komentatorja, in **prelet proge** (`fly`) kot pri Katu-Jaryku. Ime opuščenega rova pri s ≈ 826 je v OSM osebno ime, zato v igri samo »Štôlňa« (rov); ime kapelice je ime svetnika, zato ga igra ne uporablja.

Kaj o cesti pove OSM: zgornji del II/549 (od starta do doline) je **enopasovna cesta, odprta novembra 2022**, z osmimi izogibališči (s ≈ 226, 571, 731, 937, 1530, 1720, 1829, 2029), za vozila do 6 m in 3,5 t, gladek asfalt, **od 1. 11. do 30. 4. zaprta** in pozimi ne pluženi; spodnji del je dvopasoven, skozi vas omejitev 50 km/h. Igra ima cesto širšo (9,2 m). Odločitev 9. 12. (»krasnahorka-sirina«, možnost 2: en pas z izogibališči) je bila preizkušena 9. 12. in ni uveljavljena: OSM ima `lanes=1` brez `width` (od s ≈ −176 do 2435; dvopasovni del od 2435 naprej), osem izogibališč (`highway=passing_place`) pri s ≈ 225, 570, 730, 935, 1530, 1720, 1829, 2024. V dirki 13 avtov (3–8 semen, logika tekmecev nespremenjena) pri 4 m (polovica 2,0; ožja kot 3,25 m po OSM) tekmec v vsaki dirki zleti s ceste v Serpentini 3 (s ≈ 1776) in stoji 3,5 s, dokler ga ne rešijo redarji. Pri 4,8 m se to zgodi v 2 dirkah od 8, pri 5,6 m v 1 od 8, pri 9,2 m v nobeni. Zato do nove odločitve (#1626) cesta ostane 9,2 m. Gradbišči iz OSM (s ≈ 2580–2830 in 3125–3245) nista narisani, ker njuno stanje danes ni znano.

Popravki realizma 21. 12. 2026 (biketraveler, `keepOut` in `poti` v `js/world-krasnahorka.js`), lege iz OSM:
- **parkirišče P2** za avtobuse (pot 1537278790, s ≈ 2700–2815), stopnice z ograjo do pešpoti;
- **makadamski odcep** pri s ≈ 512 (pot 1214398626), zaporna ograja je pred ustjem odprta. Odcepa pri s ≈ 3139 in 3164 sta bila v igri že prej. Intervencijska pot pri s ≈ 3264 (pot 1537275011) je narisana kot kolovoz: od ceste gre pod kotom 29°, kar je za stranski odcep igre preostro;
- **24 kolovozov, poti in pešpoti** do 70 m od ceste;
- **razgledišči** pri cesti in pod gradom: pas pogleda brez dreves; **opuščeni rov** (kamnit portal v nasipu), **trije geodetski mejniki**.

Predpostavke (OSM jih ne pove): širine poti (kolovoz 2,5 m, steza 0,8 m, pešpot 1,5 m), mere rova, videz mejnikov. Ni narisano: gradbišči s ≈ 2580–2830 in 3125–3245 (OSM ima samo obris; od šestega kroga gola tla, glej spodaj) in izogibališča (odločitev uporabnika, glej spodaj). Poraba v merjenju `tools/perf-gore-slika.mjs`: 132 → 135 klicev, 304 → 309 tisoč oglišč.

**Bližje resničnosti 22. 12. 2026** (partyslo; dopolni zgornje in prevzame združljivi del veje `dodelava/krasnahorka-resnica`, jure.kopac26). Samo videz, vožnja je nespremenjena:
- **rob ceste in makadam** v barvi bledega apnenca grajskega hriba (prej oranžno rjava);
- **brez snežnih kolov**: cesta je od 1. 11. do 30. 4. zaprta in ni plužena (`access:conditional`, `snowplowing=no`);
- **gostejši listnati gozd** s podrastjem, kjer ima ESA WorldCover drevje; krošnje ne segajo med kamero in avto. Gostota je ocena, WorldCover je ne pove;
- **P2** je asfalten in ima natančen obris iz OSM; dodani sta cesta skozenj (pot 1187075389) in **pritlična stavba** ob njem (obris 1547052390; prej dvonadstropna hiša z zeleno streho);
- **dva prometna znaka** brez napisov: prepoved prometa z dopolnilno tablo pri s ≈ 2415 (vozlišče 3105381468) in moder kvadrat pri s ≈ 2455 (356429786);
- **nova cesta h gradu v gradnji** pri s ≈ 3311 (pot 1486339347, 5 m, makadam; preverjeno v OSM 10. 7. 2026: trasa izkopana, brez asfalta) in servisna cesta ob grajskem parkirišču (1537314273).

Predpostavke: asfalt na P2 (kot cesta skozenj; prej gramoz) in na servisni cesti 1537314273 (v OSM nima `surface`), širina cest 4,4 in 3,5 m, višina in videz stavbe. Vozlišči znakov ležita na osi ceste, zato je stran sklep: omejitve veljajo za pot 1214398630, ki se za promet proti startu začne tik pred prvim znakom, torej znak stoji na njegovi desni (naši levi) in nam kaže hrbet; za drugi znak je privzeto enako. Poraba (`tools/obremenitev.mjs`, 6 mest, največ): 138 → 139 klicev, 266 → 450 tisoč oglišč (gozd).

**Po karticah uporabnika 23. 12. 2026** (partyslo; odgovori na #1627: asfalt 3, gozd 1, križišče 2; odcep pri 512 m in vrzel v ograji ostaneta). Samo videz; os, širina ceste, trki in vožnja so nespremenjeni:
- **asfalt** ostane, kot je;
- **gozd gost in visok**: 9730 → 25 924 dreves (2,66-krat), višine 8–19 m (prej 6–13 m), po višinah krošenj iz popisa (srednje 6–16 m, zgornje 18–21 m; vir: Meta in World Resources Institute, Canopy Height Map v2, CC BY 4.0, datum zajema nepreverjen). Gostota in višine so za vso progo enake (`trees` v slogu); po odsekih jih skupni graditelj ne zna;
- **glavna cesta v križišču pri 2540 m** (OSM poti 1537287677, `secondary`, asfalt, 3 pasovi, in 1187075392, 2 pasova): 294 m od križišča na levo, zadnjih 30 m zbledi; tla so od 30 m naprej zravnana počez, drevja na njej ni; znak STOP stoji 1 m za robom njenega asfalta (po pregledu 23. 12. prestavljen: prej je stal ob dirkalni cesti, 1,5 m znotraj pasu glavne). **Črte so predpostavka** (robni, polna med smerema, prekinjena med pasovoma iste smeri in na dvopasovnem delu), prav tako širina pasu 3,5 m in iztek tretjega pasu čez 20 m: OSM pove samo število pasov.
- **po pregledu 23. 12.**: skozi parkirani poltovornjak pri ~2505 m ne raste več grm; vozila na P2 (~2760 m) stojijo pravokotno na daljšo stranico, cela na asfaltu, pešpot za njim je prosta (`pullCar` v slogu; druge proge ga nimajo).

Poraba (`tests/browser/perf.test.mjs`, telefon, največ in povprečje): 138 → 143 klicev (127 → 129), 458 → 609 tisoč oglišč (385 → 505); meja 300 klicev in 900 tisoč oglišč. Takratna referenca proge v `tests/golden/perf.json` (313 tisoč) je bila starejša od gozda iz 22. 12.; na `main` je zdaj osvežena (povprečje 482, največ 572 tisoč oglišč).

| Prej | Potem |
|---|---|
| ![Gozd pri 900 m, prej](../slike/realizem/krasnahorka-kartice-900m-pred.webp) | ![Gozd pri 900 m, potem](../slike/realizem/krasnahorka-kartice-900m-po.webp) |
| ![Križišče, 2520 m, prej](../slike/realizem/krasnahorka-kartice-2520m-pred.webp) | ![Križišče, 2520 m, potem](../slike/realizem/krasnahorka-kartice-2520m-po.webp) |
| ![Križišče, 2545 m, prej](../slike/realizem/krasnahorka-kartice-2545m-pred.webp) | ![Križišče, 2545 m, potem](../slike/realizem/krasnahorka-kartice-2545m-po.webp) |
| ![Znak STOP na pasu glavne ceste, 2520 m, prej](../slike/realizem/krasnahorka-stop-2520m-pred.webp) | ![Znak STOP za robom glavne ceste, 2520 m, potem](../slike/realizem/krasnahorka-kartice-2520m-po.webp) |
| ![Znak STOP, 2480 m, prej](../slike/realizem/krasnahorka-stop-2480m-pred.webp) | ![Znak STOP, 2480 m, potem](../slike/realizem/krasnahorka-stop-2480m-po.webp) |

Ocene odsekov po spremembi (1–5; kamera za avtom, 12 mest): 0–800 m gozd 4; 800–1400 m serpentine 4; 1400–2400 m travniki in gozd 4; 2400–2600 m križišče 4 (prej 2: glavne ceste ni bilo); 2600–3000 m P2 in vas 3 (gradbišči iz OSM nista narisani, samo obris); 3000–3400 m grajski hrib 3 (stavba pri 3150 m je narisana, a ne na resničnem mestu, glej »Tretja faza«; širine odcepov so iz uvoznega bloka, makadam od 3295 m je ocena videza).

Ostane (potrebuje izbiro uporabnika ali skupno kodo, zato ni narejeno): gostota in višina gozda po odsekih (skupni graditelj); črte po državnem predpisu prek `stranske` graditelja (Slovaške ni v skupni tabeli črt); grbina pri 1208 m in širine odcepov (vdolbina pri 3174 m je odpravljena; glej »Tretja faza«); videz makadama od 3295 m; gradbišči; okras, ki ni iz OSM. Neznano: resnične črte, širine pasov in višina posameznih dreves.

**Druga faza (23. 12. 2026)**: proga prevožena v pogledu za avtom vsakih 100 m (0–3380 m) in primerjana z OSM in višinami. Na dirkalni cesti ni lukenj, lebdenja, prekrivanja ali dreves na cesti.

**Popravljeno** (samo `js/world-krasnahorka.js`): na glavni cesti 180–284 m od križišča je trava prekrivala asfalt in črte ([prej](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-2/slike/krasnahorka-faza-2/glavna-prej.png), [potem](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-2/slike/krasnahorka-faza-2/glavna-potem.png)). Vzrok: skupni graditelj riše ploščice terena dlje kot 190 m od dirkalne ceste grobo (celice 10 m), višina tal (`groundH`) pa vrača drobno mrežo (5 m); razlika je do 0,88 m. Asfalt in črte glavne ceste zdaj ležijo na mreži, kot je narisana, in so dvignjeni nad njene grebene. Meritev z žarki od zgoraj (10.295 točk, 40–290 m od križišča): teren nad asfaltom prej na 1.643 točkah, zdaj na nobeni. Krivulja proge, rob trka in fizika so enaki: odtis proge `8260dc75` (1836 točk) in odtisi vožnje vseh 7 scenarijev (`tests/golden.test.js --only=krasnahorka`) se ujemajo s stanjem prej. Poraba: največ 143 klicev in 602 tisoč oglišč.

Vprašanja druge faze (priporočena je možnost a):

1. **Glavna cesta 180–284 m od križišča** ([slika](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-2/slike/krasnahorka-faza-2/glavna-potem.png)): asfalt sledi grobemu terenu, zato rob rahlo valovi. a) ostane, vidi se samo od daleč s križišča; b) seja skupne kode nariše teren ob glavni cesti drobno (`js/world-gore.js`: `groundH` in narisana mreža se pri grobih ploščicah razlikujeta; sprememba prestavi gozd po vsej progi in zahteva nov golden).
2. **Guba v asfaltu odcepa pri 3150 m** ([slika](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-2/slike/krasnahorka-faza-2/odcep-3140.png)): odcep iz uvoznega bloka ima približno 20 m od proge temno zarezo (vdolbina pri 3174 m). a) ponovni uvoz proge s `tools/proga-podatki.py` v ločeni nalogi, hkrati stavba pri 3150 m po obrisu iz OSM (pot 71833360) in širine odcepov; b) ostane.
3. **Grbina pri 1208 m** ([slika](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-2/slike/krasnahorka-faza-2/grbina-1190.png)): višine so iz višinskega modela z ločljivostjo 30 m. a) ostane, ker je iz vira; b) zgladimo ob ponovnem uvozu.
4. **Makadam od 3295 m** ([slika](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-2/slike/krasnahorka-faza-2/makadam-3300.png)): prehod z asfalta na makadam je ocena videza. a) ostane; b) asfalt do cilja.

**Tretja faza (23. 12. 2026)**: odgovori uporabnika na vprašanja druge faze: 1 b (drobna tla), 2 a (guba, stavba, širine), 3 a in 4 a (grbina in makadam ostaneta).

**Tla ob glavni cesti** (stikalo `fine` v `js/world-gore.js`, privzeto izključeno; vklopi ga samo `js/world-krasnahorka.js`): ploščice terena ob vsej glavni cesti so zdaj drobne (5 m), tudi dlje kot 190 m od proge. Valovanje roba asfalta 180–260 m od križišča prej do 0,80 m na 40 m, zdaj do 0,07 m; dvig nad tlemi največ 0,16 → 0,03 m. Gozd se zato malo premakne po vsej progi.

**Odcep pri 3174 m** ([prej in potem](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3/slike/krasnahorka-faza-3/krasnahorka-3140m-lezece-primerjava.png)): notranji rob 7 m širokega asfalta se je v ostrem lomu (polmer 4,8 m) prepognil sam čez sebe. Ovinka sta zaokrožena s 6,5 in 5,5 m (ocena; OSM ima oster lom), najmanjši polmer je 7,6 m, os se od temena odmakne največ 3,1 m. Popravek je ročen v uvoznem bloku; ponovnega uvoza ni bilo, ker bi orodje na tej veji višine prebralo po starem in izbrisalo ročno dodano cesto pri 512 m.

**Dokaz za dirkalno cesto**: v vseh 1836 točkah so os, širina, višine, rob trka na obeh straneh in odprtine v ograji po obeh spremembah enaki kot prej; drugih šest odcepov je prav tako enakih. Poraba: največ 143 klicev in 602 tisoč oglišč.

**Širine odcepov ostanejo**: nobeden od sedmih nima v OSM ne `width` ne `lanes`, zato velja pravilo za razred ceste (3,5 m × 2 = 7 m), ki ga podatki že imajo.

**Stavba pri 3150 m** (odgovor uporabnika 23. 12. 2026: 1 b; prej in potem: [3050 m](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3/slike/krasnahorka-faza-3/stavba-3050m-pokonci-primerjava.png), [3100 m](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3/slike/krasnahorka-faza-3/stavba-3100m-lezece-primerjava.png), [3130 m](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3/slike/krasnahorka-faza-3/stavba-3130m-lezece-primerjava.png)): **njena lega v igri ni resnična**. Na resničnem mestu (pot 71833360, 156 m²) bi stala skoraj vsa pred robom trka, ker je cesta v igri dvakrat širša od resnične; zato je narisana 13,9 m dlje od ceste, 1,5 m za robom trka (najbližja stena 16,8 m od osi). Tloris (15 × 11,9 m) in smer sta iz OSM. Višina, okna, vrata, streha in barve so ocena, ker jih OSM nima: dve nadstropji, svetel omet, rdeča dvokapnica, brez napisov. Kamniti podstavek sega pod najnižji vogal (tla pod stavbo padejo za 2,1 m). Riše jo `stavba` v `js/world-krasnahorka.js`; umaknilo se je 7 dreves, vse drugo je na istem mestu.

**Dokaz ob stavbi**: v vseh 1836 točkah so os, širina, višine, rob trka na obeh straneh in odprtine v ograji enaki kot prej. Poraba na telefonski stopnji je enaka: največ 123 klicev in 644 tisoč oglišč na merjenih mestih po vsej progi.

**Širine odcepov** (odgovor 2 a): ostanejo 7 m.

**Pregled celotne proge** (24. 12. 2026; kamera za avtom, posnetek na 50 m v obe smeri, izbrana mesta ponoči in v dežju; primerjava z OSM). V vozišču ni lukenj, nad tlemi ne lebdi noben predmet. Popravljeno, samo risanje v `js/world-krasnahorka.js`:

- **Ustja servisnih cest** (pot 1187075389 pri [2680 m](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3-2412/slike/krasnahorka-faza-3-2412/ustje-2690m.png) in [2850 m](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3-2412/slike/krasnahorka-faza-3-2412/ustje-2870m.png)): asfalt se je končal pred robom ceste, vmes je bila trava; zdaj seže do asfalta dirkalne ceste oziroma odcepa. Enako pri poti 1537314273.
- **Asfalt ob progi v dežju** ([2550 m](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3-2412/slike/krasnahorka-faza-3-2412/dez-2550m.png)): glavna cesta, parkirišče P2 in servisne ceste so ostali svetli kot suhi; zdaj potemnijo kot dirkalna cesta.
- **Servisna cesta za odcepom pri 3150 m** ([slika](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3-2412/slike/krasnahorka-faza-3-2412/odcep-3150m-konec.png)): pot 1537314273 je na delih visela do 3 m nad tlemi, ker je brežina dirkalne ceste veljala tudi 40 m stran; zdaj leži na narisanih tleh. Konec odcepa je z njo povezan po poti 4209126 (prej se je končal v travi); odcep sam je nespremenjen.

Dokaz: os, širina, višine, rob trka, podrti predmeti (172) in poizvedbe po mreži so enaki kot prej (1836 točk). Poraba na telefonski stopnji: največ 131 klicev in 575 tisoč oglišč na merjenih mestih.

**Stebriček pri 2680 m** (odločitev uporabnika 24. 12. 2026; [prej in potem](https://github.com/jurekopac26-beep/dirkaska-igra/blob/slike/krasnahorka-faza-3-2412/slike/krasnahorka-faza-3-2412/stebricek-prej-potem.png)): smerni stebriček, ki se ob trku podre, je stal v ustju servisne ceste; zdaj je 1,9 m naprej ob cesti, 0,6 m od roba ustja, enako daleč od osi (5,7 m). Mesto trka z njim se je premaknilo, drugih 171 predmetov ob progi, os, širina, višine in rob trka so enaki. Časi `CRASH_AT` in `recId` se ne spremenijo: `CRASH_AT` (`rally` 6,5 s) velja za vožnjo brez predmetov ob progi, `recId` proga nima in ga zaradi enega stebrička ne potrebuje (dirkalna cesta je enaka).

Golden (tu ni osvežen): odtisi vožnje vseh 7 scenarijev so po tretji fazi enaki kot pred njo, od shranjenih pa se razlikujejo že zaradi popravljenih višin (spodaj). Novi odtisi za `krasnahorka` in referenca porabe v `tests/golden/perf.json` so na `main` z #2309.

**Relief na makadamu pred gradom (24. 12. 2026)**: želja uporabnika, vse makadamske ceste nagubane kot Killar (`js/makadam-relief.js`, `def.cross` v `js/tracks/krasnahorka.js`, moč `K: 1.3`, seme 4604, `minR: 30`, `afterFinish: true`; slika `docs/slike/makadam-relief-2412-krasnahorka.webp`). Relief je samo na makadamu (`def.surf`, zadnjih 64 m pred ciljem in cesta za njim, skupaj 166 m): ena kotanja (pri 3352 m) in trije koloteki za ciljem (pri 3425, 3434 in 3442 m), od −0,25 do +0,06 m, največji nagib površine 10,1 %; prečni nagib se suka okoli sredine ceste (do 2,2 %) in je ob ovinkih, ostrejših od 30 m, raven; več kot 5 cm odmika na 42 % makadama; na cilju in na asfaltu ravno (asfalt do 6 mm ob stiku). Narisana cesta se od površine pod kolesi razlikuje največ 1,5 cm; na telefonu 113 klicev risanja in 482 tisoč oglišč (na najbolj polnem mestu 124 in 572 tisoč; meja 300 klicev in 900 tisoč oglišč). Vseh 80 avtov na suhem in v dežju (`node tools/makadam-relief.mjs krasnahorka`): 160 od 160 na cilj, povprečni čas 109,1 s (prej 109,1 s), najdlje čez rob 10,4 m (prej 10,4 m), voženj z več kot 2 m čez rob 12 (prej 12), padcev 0. Časi so enaki, zato ostaneta ključ rekordov in medalje. **Predpostavka brez vira:** moč reliefa.

**Višine po popravljenem uvozu** (23. 12. 2026; orodje iz PR #2100): višinski model je bil prej prebran približno 15 m vstran. Črta ceste je ista, spremenijo se samo višine: start 623,8 → 622,0 m, cesta povprečno za 1,8 m, največ −6,5 m pri s ≈ 1476 m; največji naklon ostane 11,0 %. Z njimi so na novo izračunane višine stranskih cest (tudi ročno dodane pri 512 m), ploščadi pod gradom in stolpov. Vozila, šotori in stranišča dneva dirke se zdaj izognejo gledalcem (`folk` v `js/world-krasnahorka-dan.js`): po novih višinah bi gasilsko vozilo pri startu stalo med njimi, reševalno na cilju je že prej. **Odprtina v ograji pri 512 m desno** (508–514 m) je ustje makadamskega odcepa, ne napaka.

| Višine, prej | Višine, potem |
|---|---|
| ![Start, prej](../slike/realizem/krasnahorka-visine-0m-pred.webp) | ![Start, potem](../slike/realizem/krasnahorka-visine-0m-po.webp) |
| ![512 m, prej](../slike/realizem/krasnahorka-visine-512m-pred.webp) | ![512 m, potem](../slike/realizem/krasnahorka-visine-512m-po.webp) |
| ![1474 m, prej](../slike/realizem/krasnahorka-visine-1474m-pred.webp) | ![1474 m, potem](../slike/realizem/krasnahorka-visine-1474m-po.webp) |

**Teren pod gradom** (21. 12. 2026): `js/world-gore.js` ni bral `pads` iz sloga proge, zato je bil grad do 18 m globoko v hribu (višinski model ima v sebi tudi stavbo). Zdaj stoji na treh ravnih ploščadih, vozišče je nespremenjeno; test `tests/browser/krasnahorka.test.mjs`. S kamero za avtom se do cilja razlika skoraj ne vidi (največ 1,5 % slike, pri s 3318), zato je slika iz proste kamere: `docs/slike/realizem/krasnahorka-grad-teren.webp`.

**Izogibališča po OSM**: samo točke `highway=passing_place` z oznako `direction`; **dolžine in širine OSM nima** (tudi cesta je brez `width`, ima `lanes=1`). Poti v OSM so narisane proti smeri dirke; stran je sklep iz `direction` in vožnje po desni.

| s (m) | OSM točka | `direction` | stran v smeri dirke |
|---|---|---|---|
| 226 | 9848742238 | forward | leva |
| 571 | 9848742251 | backward | desna |
| 731 | 10863454030 | backward | desna |
| 938 | 10863454066 | backward | desna |
| 1528 | 10863454065 | backward | desna |
| 1718 | 11251644448 | backward | desna |
| 1829 | 9848742297 | forward | leva |
| 2028 | 29776759 | forward | leva |

**Odločitev uporabnika 21. 12. 2026: brez izogibališč** (možnost 1; cesta v igri je z 9,2 m že širša od enopasovne z izogibališčem). Zavrnjeni možnosti s predpostavljenimi merami (15 m in 2,5 m čez rob; 25 m in 3 m čez rob) sta samo še na sliki `docs/slike/realizem/krasnahorka-izogibalisca.webp`, v kodi ju ni.

| Prej | Potem |
|---|---|
| ![Odcep pri 512 m, prej](../slike/realizem/krasnahorka-490m-pred.webp) | ![Odcep pri 512 m, potem](../slike/realizem/krasnahorka-490m-po.webp) |
| ![Opuščeni rov, prej](../slike/realizem/krasnahorka-805m-pred.webp) | ![Opuščeni rov, potem](../slike/realizem/krasnahorka-805m-po.webp) |
| ![Makadamski odcep, prej](../slike/realizem/krasnahorka-1200m-pred.webp) | ![Makadamski odcep, potem](../slike/realizem/krasnahorka-1200m-po.webp) |
| ![Znak in gozd, prej](../slike/realizem/krasnahorka-2390m-pred.webp) | ![Znak in gozd, potem](../slike/realizem/krasnahorka-2390m-po.webp) |
| ![P2, prej](../slike/realizem/krasnahorka-2700m-pred.webp) | ![P2, potem](../slike/realizem/krasnahorka-2700m-po.webp) |
| ![P2 in stopnice, prej](../slike/realizem/krasnahorka-2815m-pred.webp) | ![P2 in stopnice, potem](../slike/realizem/krasnahorka-2815m-po.webp) |
| ![Kolovoz in poti, prej](../slike/realizem/krasnahorka-3235m-pred.webp) | ![Kolovoz in poti, potem](../slike/realizem/krasnahorka-3235m-po.webp) |
| ![Cesta v gradnji, prej](../slike/realizem/krasnahorka-3300m-pred.webp) | ![Cesta v gradnji, potem](../slike/realizem/krasnahorka-3300m-po.webp) |

Pregled grafike (O-28-6, točka 5): **sonce z jugovzhoda** (`sunOff`, kot v resnici na 48,6° S; prej s severozahoda, zato je bil grad s ceste v senci in siv), **kamnit okvir vrat** vhodnega stolpa, višji parapet ob vratih, **skale golega hriba** od 9 m od ceste (do 90), da se goli apnenčasti hrib vidi s kamere za avtom. Poraba: 116 klicev, 205 tisoč oglišč.

Fizika vožnje nespremenjena.

Viri: © OpenStreetMap contributors (ODbL 1.0), prek Overture Maps in neposredno (API OSM 0.6, 8. 12. 2026); Copernicus DEM GLO-30; ESA WorldCover 2021 (CC BY 4.0); javni opisi (stran državnega muzeja, časopisni članki, spletni popis znamenitosti) samo za dejstva o kraju in požaru. Wikipedija, Overpass in Nominatim iz seje niso bili dosegljivi.

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: odseki, ki so bili ožji od 9 m, so zdaj široki 9 m; sredinska črta je enaka, ograje ob razširjenih odsekih so ostale na svojem mestu, kjer je bilo prostora.

**Videz (25. 12. 2026, K286)**: samo `js/world-krasnahorka.js`; potek, širine in fizika nespremenjeni.
- **Asfaltne stranske ceste** (dovozi, stara cesta, glavna cesta v križišču, P2) imajo teksturo in barvo asfalta kot proga; prej so bile iz iste peščene teksture kot kolovozi. Kolovozi in poti ostanejo makadam. Vir: oznake `highway` in `surface` v OSM.
- **Tla**: gozdna tla rjavkasta od listja, trava na golem hribu bolj suha in manj živo zelena. Vir: listnat gozd (`leaf_type=broadleaved`) in travišče (`natural=grassland`) v OSM; sami odtenki so ocena, ker odprto licenciranih fotografij iz seje ni bilo mogoče doseči.
- **Apnenec na grajskem hribu**: zaobljene skale namesto kvadrov in nizi skal po plastnici ob zadnjih 330 m, od 14 m od roba ceste, nikjer v gozdu, na poti, vozilu ali človeku. Vir: goli apnenčasti hrib (javni opisi, samo dejstva). Lega posameznih skal je izmišljena.
- Preizkušeno in opuščeno: bor med listavci (60 do 90 klicev risanja več, OSM pa vodi gozd kot listnat).

**Videz, drugi krog (25. 12. 2026, K345)**: samo `js/world-krasnahorka.js` (`podrast`); potek, širine, ograje, predmeti dirkaškega dne in fizika nespremenjeni.
- **Gozdni rob**: med črto ograje in debli so bila gola peščena tla; zdaj so tam zaplate starega hrastovega in gabrovega listja ter mahu, praprot, posamezni štori in podrta debla z mahom, samo kjer je gozd (tudi do 9 m naprej), od 2,1 m za ograjo do ~13 m, nikjer na poti, vozilu ali človeku. Vir: gozd iz ESA WorldCover, `leaf_type=broadleaved` in zavarovani hrasti v OSM; lege, gostota in odtenki so ocena.
- Listje in praprot sta v svojih mrežah po 172 m brez senc: največ 5 klicev risanja in ~60 tisoč oglišč več na prizor.

**Videz, tretji krog (25. 12. 2026, K413)**: samo `js/world-krasnahorka.js` (`poti`); potek, širine, višine, predmeti, rastje in fizika nespremenjeni.
- **Poti in kolovozi segajo do asfalta**: prej jih je odrezal rob bankine, zato je ob zadnjih 500 m manjkal del pešpoti, konci pa so bili ravno odrezani pravokotniki. V OSM pešpot 1537276183 in 1537276182 teče tik ob cesti, 1537314272 prav tako, 589056749, 1177540602 in 589056750 se cesti pridružijo; zdaj so tako tudi narisane. Pot, ki se res konča, se izteče v travo.
- **Rob in sredina poti**: rob je mehak in rahlo neraven; kolovozi z `tracktype=grade5` ali brez oznake imajo dve kolesnici in travo na sredini, `grade3` (371790336, 1537275011) so utrjeni po vsej širini. Vir: `tracktype` in `surface=ground`/`unpaved` v OSM; širine in odtenki so ocena, ker jih OSM nima.
- **Stavba pri 3150 m**: poti 1302914616 in 1306890335 ne tečeta več skoznjo (stavba stoji po odločitvi uporabnika dlje od ceste kot v resnici).
- Poraba: en klic risanja manj, ~1700 oglišč več na celi progi. Vir vseh poti: © OpenStreetMap contributors (ODbL 1.0), API OSM 0.6, 25. 12. 2026.

**Videz, četrti krog (26. 12. 2026, K486)**: po izbiri uporabnika na strani Odločitve; `js/world-krasnahorka.js` in stavek komentatorja v `js/tracks/krasnahorka.js`; potek, širine in fizika nespremenjeni.
- **Bele črte na cesti** (krasnahorka-crte-2512 = B): robni črti in sredinska, prekinjena (4 m črta, 8 m presledka), skozi ostrejše ovinke dvojna polna. So na vsem asfaltu dirke, tudi na cesti h gradu, ne na makadamu od 3330 m; prekinjene so v ustjih stranskih cest. OSM črt nima, zato je to izbira uporabnika, ne podatek iz vira.
- **Strehe gradu** (krasnahorka-strehe-2512 = B): nova žgana opeka, rdeče-oranžna, namesto temnih streh kot pred požarom 2012; obnova je omenjena zgoraj, odtenek je ocena. Kapelica pod gradom ostane s temno streho, konica stolpa je kovinska.
- Gozdni rob ostane (krasnahorka-rob = A).

**Peti krog (26. 12. 2026**, biketraveler; samo videz bankine in tal ob njej, potek, širina in fizika so nespremenjeni):
- **bankina po rabi tal** (prej enoten peščen ton od asfalta do gozda): pod drevjem odpadlo listje ob asfaltu in ob robu gozda, vmes in ob travnikih trava v lisah;
- **nizki šopi trave** (0,24–0,44 m), redkejši tik ob asfaltu; ni jih na poteh, v priključkih, ob startu, cilju in kontrolnih točkah;
- **posamezno apnenčasto kamenje** ob makadamu na koncu proge (od ~3330 m).

Vir lege ceste, poti in rabe tal (`landuse=forest`, travniki): © prispevalci OpenStreetMap (ODbL); razporeditev barv in šopov upošteva tudi ESA WorldCover. **Odtenki bankine, listja, trave in kamenja ter lege posameznih šopov in kamnov so ocena, nepreverjena po fotografijah** (OSM jih nima).

Poraba (`tests/browser/perf.test.mjs`): največ 126 klicev (meja proge 138) in 655 tisoč oglišč (meja proge 658 tisoč; pred petim krogom največ 639 tisoč), povprečno 118 klicev in 577 tisoč oglišč. Meja ni dvignjena, rezerve je samo ~3 tisoč oglišč: naslednji krog mora najprej kaj odvzeti.

**Šesti krog (26. 12. 2026**, biketraveler, K696; samo videz v `js/world-krasnahorka.js`, potek, širine in fizika so nespremenjeni). Popis razlik z viri, od najbolj vidne, prve štiri so popravljene:
1. **gradbišči** (OSM 1187075390 in 1187075391, `landuse=construction`): prej poraščeni s travo, drevjem in podrastjem; zdaj gola shojena zemlja znotraj obrisa, brez dreves in podrasti, brez strojev in ograj, ker jih OSM nima. **Videz tal je ocena in čaka uporabnikov »ok«**;
2. **makadam na koncu** (OSM 159219553, `surface=unpaved`): prej enakomeren, z ravnim stikom z asfaltom; zdaj dve kolesnici, svetlejše nevezano kamenje na sredini in ob robovih, na asfaltu do 7 m raztresenega peska. Podlaga za vožnjo se menja na istem mestu (3330 m); razpored obrabe je ocena;
3. **apnenec na grajskem hribu**: prej svetli balvani na travi; zdaj nižje in daljše police, ki gledajo iz pobočja, okoli njih kamnita tla. Lege ostajajo izmišljene;
4. **pešpoti brez asfalta**: prej ostri koti v točkah OSM; zdaj zaobljeni na ~6 m, konci poti so na istem mestu.

Ostane (skupna koda, zapisano na #2308): krošnje dreves iz malo ploskev, enoten odtenek gozda, svetla sled ob bankini.

Vira: © prispevalci OpenStreetMap (ODbL), višine iz obstoječega modela proge. Poraba (`tests/browser/perf.test.mjs`): največ 126 klicev in 655 tisoč oglišč (enako kot prej, meji 138 in 658 tisoč), povprečno 119 klicev (prej 118) in 574 tisoč oglišč (prej 577 tisoč).

**Sedmi krog (27. 12. 2026**, biketraveler, K774; samo videz v `js/world-krasnahorka.js`, potek, višine, širine in fizika so nespremenjeni). Pregled najšibkejših mest iz kamere za avtom; popravljeno:
1. **črte ob cesti**: ostre ploskve 0,4 m globokega jarka so vzdolž vse ceste risale svetlo in temno črto; normale bankine so zdaj zglajene proti naklonu pobočja, jarek je plitva travnata kotanja;
2. **peščeni pas ob asfaltu** (0,6 m): prej enakomeren, zdaj na zunanjem robu ponekod zaraščen;
3. **rjavi pas listja** ob asfaltu: prej neprekinjen, zdaj v zaplatah;
4. **šopi trave** na bankini: širši in višji (do 0,56 m), isto število;
5. **krošnje**: prej en odtenek, zdaj štirje v skupinah;
6. **grmi**: prej bledi krogli na pecljih, zdaj sedijo na tleh, spodaj temnejši;
7. **apnenec** pri gradu: sivejši, nova skupina polic se začne vsaj 7 m od prejšnjih (prej raztresene plošče in obroč balvanov ob cilju);
8. **servisna cesta** skozi P2 (OSM 1187075389): ovinki brez lomov v točkah OSM;
9. **pešpot čez gradbišče** pri 3240 m (OSM 1537276182): svetlejša od gole zemlje. Pešpoti 1302914616 in 1306890335 se spet stikata v skupni točki (prej 0,45 m narazen);
10. **gradbišči**: temnejše, vlažnejše zaplate v goli zemlji; obrisa in vsebina ostaneta.

Vir: © prispevalci OpenStreetMap (ODbL; lege poti, raba tal). **Vsi odtenki, oblike grmov in razpored zaplat ter polic so ocena, nepreverjena po fotografijah**: odprto licencirane fotografije iz seje niso bile dosegljive. V šestem krogu je bil dodan tudi en divji prašič (2862 m; živali skupaj 20 namesto 19), kar takrat ni bilo zapisano.

Poraba (`tests/browser/perf.test.mjs`, prej → zdaj): največ 126 → 127 klicev in 655 → 660 tisoč oglišč, povprečno 119 → 120 in 574 → 570 tisoč. NIZKA, čas sličice pri stoječem avtu (mediana 25 sličic, dva zagona, isti stroj, programsko risanje brez grafične kartice): 520 m 142 → 139 ms, 1200 m 151 → 144 ms, 2780 m 121 → 116 ms, 3240 m 95 → 88 ms.
