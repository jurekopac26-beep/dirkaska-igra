# Krásna Hôrka, Slovaška (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `krasnahorka` (`js/tracks/krasnahorka.js`, svet `js/world-krasnahorka.js` na podatkovnem graditelju `js/world-gore.js`)

Cesta II/549 s severa v dolino pod gradom Krásna Hôrka (Slovaška, Gemer), nato dovozna cesta na grajski hrib: ~3,4 km od starta do cilja, najprej ovinki navzdol (624 m → dolina), na koncu vzpon do gradu, odprta cesta. Proga z znamenitostjo (`docs/proge-po-drzavah.md`, »Kratke proge z znamenitostjo«; odločitev 15. 11. 2026; podaljšana na 3–4 km 22. 11. 2026).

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

Kaj o cesti pove OSM: zgornji del II/549 (od starta do doline) je **enopasovna cesta, odprta novembra 2022**, z osmimi izogibališči (s ≈ 226, 571, 731, 937, 1530, 1720, 1829, 2029), za vozila do 6 m in 3,5 t, gladek asfalt, **od 1. 11. do 30. 4. zaprta** in pozimi ne pluženi; spodnji del je dvopasoven, skozi vas omejitev 50 km/h. Širina v igri (10. 12., P26) je po OSM: od starta do s ≈ 2435 en pas (`lanes=1` brez `width`; po dogovoru projekta en pas = 3,25 m, `LANE_W` v `tools/cesta/izvoz.py`), torej **3,25 m**; pri osmih izogibališčih (`highway=passing_place`, s ≈ 225, 570, 730, 935, 1530, 1720, 1829, 2024) **6,5 m** na 20 m s prehodoma po 10 m (velikost izogibališča OSM ne pove, vzeta sta dva pasova); od s ≈ 2435 naprej dva pasova, **6,5 m**; makadamski odsek (s ≈ 3342–3520) v starem razmerju 5,8 m. Izjema brez vira: startni prostor za črto (s < 0) ostane 9,2 m in se do s = 60 zoži na 3,25 m, ker starta mreža v `js/core.js` vedno dve koloni, dva avta (2 × 1,9 m) pa na 3,25 m ne gresta (`tests/grid.test.js`). Razširitev v ovinkih ni narisana, ker zanjo ni vira. Fizika vožnje je nespremenjena; promet se na ozki cesti umakne na bankino (`pullOff: 1.0`, kot Medvode). Prejšnji poskus (9. 12., 4 m) in čakanje na #1626 s tem nadomeščena. Posledice (13 avtov, semena 3–14): vsi pridejo v cilj, dirka ~117 s namesto ~104 s; v 8 dirkah od 12 nekdo zleti s ceste (skupaj 13 reševanj, največ za prvim izogibališčem pri s ≈ 290 ter v Serpentinah 2 in 3, s ≈ 1286 in 1772–1782) in ga rešijo redarji; dvoboj skozi promet 242 s (prej 117 s), najdaljše stanje 19,5 s. Medalje znova izračunane (avtopilot 96,5 s). Pozor: `widths` so vpisane ročno v blok uvoza v `js/tracks/krasnahorka.js`; ob ponovnem uvozu (`tools/proga-uvoz.mjs`) jih je treba prenesti. Gradbišči iz OSM (s ≈ 2580–2830 in 3125–3245) nista narisani, ker njuno stanje danes ni znano.

Pregled grafike (O-28-6, točka 5): **sonce z jugovzhoda** (`sunOff`, kot v resnici na 48,6° S; prej s severozahoda, zato je bil grad s ceste v senci in siv), **kamnit okvir vrat** vhodnega stolpa, višji parapet ob vratih, **skale golega hriba** od 9 m od ceste (do 90), da se goli apnenčasti hrib vidi s kamere za avtom. Poraba: 116 klicev, 205 tisoč oglišč.

Tla ob cesti od 2,5 do 55 m ureja PR #1150 (chase), tu niso podvojena. Fizika vožnje nespremenjena.

Viri: © OpenStreetMap contributors (ODbL 1.0), prek Overture Maps in neposredno (API OSM 0.6, 8. 12. 2026); Copernicus DEM GLO-30; ESA WorldCover 2021 (CC BY 4.0); javni opisi (stran državnega muzeja, časopisni članki, spletni popis znamenitosti) samo za dejstva o kraju in požaru. Wikipedija, Overpass in Nominatim iz seje niso bili dosegljivi.
