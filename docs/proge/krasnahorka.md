# Krásna Hôrka, Slovaška (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `krasnahorka` (`js/tracks/krasnahorka.js`, svet `js/world-krasnahorka.js` na podatkovnem graditelju `js/world-gore.js`)

Cesta II/549 s severa v dolino pod gradom Krásna Hôrka (Slovaška, Gemer), nato dovozna cesta na grajski hrib: ~3,4 km od starta do cilja, najprej ovinki navzdol (622 m → dolina), na koncu vzpon do gradu, odprta cesta. Proga z znamenitostjo (`docs/proge-po-drzavah.md`, »Kratke proge z znamenitostjo«; odločitev 15. 11. 2026; podaljšana na 3–4 km 22. 11. 2026).

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici).
- **Grad** stoji tik ob cilju na vrhu hriba (485 m): obzidje po obrisu iz OpenStreetMap (pot 112611305), višine iz višinskega modela, krila s strehami, glavni stolp, kapela z apsido, trije okrogli bastioni in vhodni stolp z vrati proti cesti. Narejen je **cel, kot pred požarom 2012** (strehe, stolpi), samo od zunaj; brez napisov, kipov, grbov in okrasja. Teren pod gradom je zravnan v teraso (`pads`), obzidje stoji na kamnitem podstavku.
- **Varnost**: nevidna ograja ob cesti (vidnih ni), gledalcev malo (`fans: 0.3`).
- **Podatki**: sredinska črta (zadnjih ~90 m pred ciljem makadam, kot v OSM), stranske ceste, stavbe in parkirišča iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`).
- **Približki**: drevesa, skale in gledalci so razporejeni po rabi tal in naklonu, ne po resničnih legah; stavbe in grad so poenostavljeni (krila in strehe po obrisih, okna v enakih razmikih), table generične, brez imen podjetij.
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js krasnahorka`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,4 m od roba): izletna cona je.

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

Predpostavke (OSM jih ne pove): širine poti (kolovoz 2,5 m, steza 0,8 m, pešpot 1,5 m), mere rova, videz mejnikov. Ni narisano: gradbišči s ≈ 2580–2830 in 3125–3245 (OSM ima samo obris) in izogibališča (odločitev uporabnika, glej spodaj). Poraba v merjenju `tools/perf-gore-slika.mjs`: 132 → 135 klicev, 304 → 309 tisoč oglišč.

**Bližje resničnosti 22. 12. 2026** (partyslo; dopolni zgornje in prevzame združljivi del veje `dodelava/krasnahorka-resnica`, jure.kopac26). Samo videz, vožnja je nespremenjena:
- **rob ceste in makadam** v barvi bledega apnenca grajskega hriba (prej oranžno rjava);
- **brez snežnih kolov**: cesta je od 1. 11. do 30. 4. zaprta in ni plužena (`access:conditional`, `snowplowing=no`);
- **gostejši listnati gozd** s podrastjem, kjer ima ESA WorldCover drevje; krošnje ne segajo med kamero in avto. Gostota je ocena, WorldCover je ne pove;
- **P2** je asfalten in ima natančen obris iz OSM; dodani sta cesta skozenj (pot 1187075389) in **pritlična stavba** ob njem (obris 1547052390; prej dvonadstropna hiša z zeleno streho);
- **dva prometna znaka** brez napisov: prepoved prometa z dopolnilno tablo pri s ≈ 2415 (vozlišče 3105381468) in moder kvadrat pri s ≈ 2455 (356429786);
- **nova cesta h gradu v gradnji** pri s ≈ 3311 (pot 1486339347, 5 m, makadam; preverjeno v OSM 10. 7. 2026: trasa izkopana, brez asfalta) in servisna cesta ob grajskem parkirišču (1537314273).

Predpostavke: asfalt na P2 (kot cesta skozenj; prej gramoz) in na servisni cesti 1537314273 (v OSM nima `surface`), širina cest 4,4 in 3,5 m, višina in videz stavbe. Vozlišči znakov ležita na osi ceste, zato je stran sklep: omejitve veljajo za pot 1214398630, ki se za promet proti startu začne tik pred prvim znakom, torej znak stoji na njegovi desni (naši levi) in nam kaže hrbet; za drugi znak je privzeto enako. Poraba (`tools/obremenitev.mjs`, 6 mest, največ): 138 → 139 klicev, 266 → 450 tisoč oglišč (gozd).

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

Tla ob cesti od 2,5 do 55 m ureja PR #1150 (chase), tu niso podvojena. Fizika vožnje nespremenjena.

Viri: © OpenStreetMap contributors (ODbL 1.0), prek Overture Maps in neposredno (API OSM 0.6, 8. 12. 2026); Copernicus DEM GLO-30; ESA WorldCover 2021 (CC BY 4.0); javni opisi (stran državnega muzeja, časopisni članki, spletni popis znamenitosti) samo za dejstva o kraju in požaru. Wikipedija, Overpass in Nominatim iz seje niso bili dosegljivi.
