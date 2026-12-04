# Realizem prog: predlogi, skupina 6 od 6

Naloga: Matej, 4. 12. (»posodobi vse proge čim bolj podobne realizmu«). Samo raziskava, koda igre ni spremenjena.
Proge: sakhir, koror, nring, spa, bikernieki, buriram, rbring, bathurst, isuna, luanda, longyearbyen, isalo.

## Metoda in viri
- **OSM**: Overpass je bil iz okolja blokiran (403), zato so števila tagov iz `api.openstreetmap.org/api/0.6/map` (okno ~1–3 km okoli proge, ne strogo pas 60 m). Števila so torej zgornja meja; kaj je res ob cesti, je treba pred kodo preveriti na zemljevidu.
- **Wikipedia/Commons** iz okolja nista bili dosegljivi (DNS). Dejstva so iz iskalnih izvlečkov, povezave so kanonične strani.
- Nikoli Google Maps, Earth ali Street View. Brez imen oseb, znamk, prireditev; templji in samostani samo kot splošen tip stavbe.
- Cena: **malo** = obstoječa koda ali preprosta geometrija, < 5 klicev risanja; **srednje** = nov instanciran predmet ali pas, 5–15 klicev; **veliko** = nov sistem ali > 15 klicev. Meja 300 klicev, 900 tisoč oglišč (`tests/golden/perf.json`).
- Fizika vožnje: nič predlogov (samo videz in trki ob ograjah, ki že obstajajo).

## Preskočene in opombe
- **longyearbyen**: `test: true`, preskočena.
- **bathurst**: brez zastavice, a v `docs/realizem.md` »na odločanju«; predlogi so tu samo za primer odločitve »da«.
- **Ne podvajam** (odprti PR z realizmom): #1534 (zbirka: Biķernieki #1438, Koror #1494, Bathurst vidik 6 #1511), #1493 Lombok, #1492 Savusavu, #1490 Vaoala, #1401 Katu-Jaryk. Pri Biķerniekih in Kororju so spodaj samo stvari, ki jih #1534 ne pokriva (preveri ob združevanju).

Obstoječa skupna koda (`js/world.js`): `guardRail`, `chevron`, `retaining`, `culvert`, `delineator`, daljnovodi; kilometrski kamni v `world-prelaz.js` in `world-realizem11/12.js`; molilne zastavice v `world-killar.js`; betonske ločilne ovire v `world-detroit/montreal/toronto`.

---

## Sakhir, Bahrajn (`sakhir`)
**Zdaj:** betonski zidovi, tribune, puščava s peskom, 126 drogov luči.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=15/26.032/50.511)):** 495 drogov razsvetljave (`highway=street_lamp`/`man_made=mast`) 10–45 m, ki so značilni za nočno dirkališče; za ograjami je pesek, utrjen s pršenjem (svetlejši, gladek pas), ob zidovih ograja proti odpadkom; zrak je pogosto meglen od prahu. [Wikipedia](https://en.wikipedia.org/wiki/Bahrain_International_Circuit)
1. **Gosta vrsta visokih reflektorskih drogov** z modulom luči na vrhu, instancirano (1 klic). Zakaj: najbolj prepoznaven pogled. Cena: malo–srednje. Skupno: Buriram, Štajerska (manj).
2. **Pas utrjenega peska** svetlejše barve 5–15 m za ograjo, nato rahlo valovite sipine. Cena: malo (tekstura tal). Samo Sakhir.
3. **Lovilna ograja (debris fence)** na betonskih zidovih, prozoren mrežni pas 3–4 m. Cena: malo. Skupno: Bathurst, Buriram, Biķernieki, Štajerska.
4. **Prašna meglica** na obzorju (gostejša megla, rumenkasta). Cena: malo (nastavitev `look`). Samo Sakhir.
5. **Rdeče-bele robnike** z razširjenim asfaltnim izletom namesto trave. Cena: malo. Skupno: vsa dirkališča.

## Koror, Palau (`koror`)
**Zdaj:** tropsko rastje, morje, hiše; brez ograj ob cesti.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=14/7.34/134.48)):** ozka obalna cesta, piri in privezi, nizke hiše s štirikapno streho (8 v OSM), plitvi greben in turkizna laguna; varnostna ograja samo na nasipih in mostu. [Wikipedia](https://en.wikipedia.org/wiki/Koror)
1. **Jeklena varnostna ograja + smerniki** na nasipih ob morju (obstoječi `guardRail`, `delineator`). Cena: malo. Skupno: Luanda, Isalo, Isuna.
2. **Leseni piri in privezi** z nekaj čolni. Cena: srednje. Skupno: Luanda.
3. **Štirikapne strehe** pri hišah ob cesti. Cena: malo. Samo Koror.
4. **Kilometrski kamni / beli robni stebrički.** Cena: malo. Skupno (glej spodaj).
Preveri, kaj že dela #1494 (v #1534).

## Nürburg, Nemčija (`nring`)
**Zdaj:** gozd, ograje, nekaj tribun.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=13/50.346/6.966)):** 73 linij jeklenih ograj (dvojna ali trojna, `barrier=guard_rail`), 42 mostov, 22 podvozov, 41 servisnih in reševalnih vhodov (vrata v ograji), 174 nadstreškov (`building=roof`) za gledalce, zeleni nasipi. [Wikipedia](https://de.wikipedia.org/wiki/N%C3%BCrburgring)
1. **Dvojna oz. trojna jeklena ograja** namesto enojne na hitrih delih. Cena: malo (`guardRail` × višina). Samo Nürburg.
2. **Mostovi in podvozi čez progo** na mestih iz OSM (beton, kamnite opore). Cena: srednje. Skupno: Spa.
3. **Servisna vrata v ograji** z oznako številke. Cena: malo. Skupno: Spa, Bathurst.
4. **Leseni nadstreški** na travnatih nasipih (brez ljudi). Cena: malo. Samo Nürburg.
5. **Travnati nasipi** med ograjo in gozdom. Cena: malo (teren). Skupno: Spa.

## Spa, Belgija (`spa`)
**Zdaj:** ardenski gozd, ograje, tribune.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=14/50.437/5.971)):** 19 gramoznih površin (`surface=gravel`/`shingle`), 24 nasipov, 5 opornih zidov, prepusti, 5 belgijskih prometnih znakov (`BE:F99a`, del proge je javna cesta), siv kamen in temni smrekovi gozdovi. [Wikipedia](https://en.wikipedia.org/wiki/Circuit_de_Spa-Francorchamps)
1. **Gramozni izleti** v ovinkih (siv drobljenec). Cena: malo. Skupno: Štajerska, Buriram.
2. **Kamniti oporni zidovi in prepusti** v klancih (`retaining`, `culvert`). Cena: malo. Skupno: Nürburg.
3. **Belgijski znaki** (pravokotni modri in trikotni z rdečim robom) na delu javne ceste. Cena: malo. Samo Spa.
4. **Smrekov gozd** (temnejši, gostejši) na pobočjih. Cena: srednje. Skupno: Nürburg.

## Biķernieki, Latvija (`bikernieki`)
**Zdaj:** borov gozd, ograje.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=15/56.966/24.234)):** borov gozd na pesku, 42 drogov elektrovoda v okolici, betonski zidovi in pnevmatike. [Wikipedia](https://en.wikipedia.org/wiki/Bi%C4%B7ernieki_Complex_Sports_Base)
1. **Lesena daljnovodna droga** ob robu gozda. Cena: malo (obstoječi daljnovodi). Skupno.
2. **Svetel peščen podrast** med bori (namesto trave). Cena: malo. Samo Biķernieki.
3. **Lovilna ograja** na betonu. Cena: malo. Skupno.
Preveri, kaj že dela #1438 (v #1534).

## Buriram, Tajska (`buriram`)
**Zdaj:** ravnina, palme, bivoli, čapljice, vodni zbiralnik.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=15/14.958/103.084)):** OSM je redek; 11 vodnih bazenov, 4 mokrišča, 13 tribun, okoli riževa polja. [Wikipedia (provinca)](https://en.wikipedia.org/wiki/Buriram_province)
1. **Vodni bazeni in mokrišča** ob progi (ravna voda, trstičje). Cena: malo. Samo Buriram.
2. **Riževa polja** na obzorju (zeleni pravokotniki z nasipi). Cena: srednje. Skupno: Lombok (#1493, ne podvajaj).
3. **Reflektorski drogovi** (nočne dirke). Cena: malo. Skupno: Sakhir.
4. **Lovilna ograja.** Cena: malo. Skupno.

## Štajerska, Avstrija (`rbring`)
**Zdaj:** alpski travniki, gozd, tribune.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=14/47.220/14.765)):** 268 drogov in stebrov elektrovodov v okolici, 25 zidov iz pnevmatik, 20 potokov, gramozni izleti, travnato pobočje. [Wikipedia (kraj)](https://en.wikipedia.org/wiki/Spielberg,_Styria)
1. **Daljnovod v dolini** (jekleni stebri). Cena: malo–srednje. Skupno.
2. **Zidovi iz pnevmatik** v ovinkih. Cena: malo. Skupno: Biķernieki.
3. **Gramozni izleti.** Cena: malo. Skupno: Spa.
4. **Potoki s prepusti** pod servisno cesto. Cena: malo (`culvert`). Samo Štajerska.

## Bathurst, Avstralija (`bathurst`, na odločanju)
**Zdaj:** evkalipti, kenguruji, kakaduji, cisterne za vodo, vetrnice.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=14/-33.448/149.555)):** javna cesta (dvosmerna, 60 km/h zunaj dirk), 850 m betona z lovilno ograjo na startni ravnini in v delu »The Chase«, 125 lesenih drogov elektrovoda, 11 vodnih cistern, 1175 kampirnih mest na pobočju, vinogradi pod goro. [Wikipedia](https://en.wikipedia.org/wiki/Mount_Panorama_Circuit)
1. **Lovilna ograja na betonu** startne ravnine in »The Chase«. Cena: malo. Skupno.
2. **Leseni drogovi elektrovoda** ob cesti. Cena: malo. Skupno.
3. **Prometni znaki javne ceste** (rumeni romboidni, okrogla omejitev 60). Cena: malo. Samo Bathurst.
4. **Prazna kampirna mesta** na travnatem pobočju (ognjišča, nizke ograje, brez šotorov). Cena: malo–srednje. Samo Bathurst.
5. **Vinogradi v vrstah** v dolini. Cena: srednje. Skupno (vinogradniške proge).

## Isuna, Butan (`isuna`)
**Zdaj:** reka, pobočja, gozd, vasi; brez ograj in brez daljnovoda.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=15/27.3318/89.5186)):** 81 stebrov visokonapetostnega daljnovoda vzdolž doline, železni verižni most čez reko, obešen z molilnimi zastavicami, belo pobeljeni čorteni (stupe) ob cesti, rumeni betonski robniki, ozka cesta z varnostno ograjo nad reko. [Wikipedia: molilne zastavice](https://en.wikipedia.org/wiki/Prayer_flag), [čorten](https://en.wikipedia.org/wiki/Chorten)
1. **Daljnovod v dolini** (81 stebrov, poteka ob cesti). Cena: malo–srednje. Skupno.
2. **Molilne zastavice** na mostu in vrvi čez reko (koda iz `world-killar.js`). Cena: malo. Skupno: druge himalajske proge.
3. **Beli čorteni** (1–3 ob cesti, splošen tip, brez imena). Cena: malo. Samo Butan in Himalaja.
4. **Ograja + smerniki** nad reko. Cena: malo. Skupno.
5. **Kilometrski kamni** (beli, rumena glava). Cena: malo. Skupno.

## Luanda, Angola (`luanda`)
**Zdaj:** mesto, palme, koče, čaplje.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=14/-8.81/13.23)):** obalna avenija s palmovim drevoredom in dvema zelenima ločilnima pasovoma, 224 semaforjev in 568 prehodov v oknu, 80 pomolov, 7 valobranov, ponekod tlakovci. [Wikipedia](https://en.wikipedia.org/wiki/Luanda)
1. **Dva zelena ločilna pasova s palmovim drevoredom.** Cena: srednje. Samo Luanda.
2. **Semaforji in zebre** (brez ljudi). Cena: malo. Skupno: mestne proge.
3. **Pomoli in kamniti valobran** v zalivu. Cena: malo–srednje. Skupno: Koror.
4. **Betonske ločilne ovire** (koda iz mestnih prog). Cena: malo. Skupno.

## Isalo, Madagaskar (`isalo`)
**Zdaj:** savana, skale, čaplje; brez ob cestnih predmetov.
**V resnici (OSM, [karta](https://www.openstreetmap.org/#map=13/-22.55/45.40)):** državna cesta RN7 (pri Ranohiri okoli km 697), kilometrski kamni z rdečo-belo glavo, travniki s požganimi lisami (požari na savani), zebuji, golo peščenjakovo skalovje in pečine (3 + 2 v OSM). [Wikipedia: RN7](https://en.wikipedia.org/wiki/Route_nationale_7_(Madagascar)), [Isalo](https://en.wikipedia.org/wiki/Isalo_National_Park)
1. **Kilometrski kamni RN7** vsakih 1 km (in manjši vsakih 100 m). Cena: malo. Skupno.
2. **Požgane lise** na savani (temna tla, ostanki stebel). Cena: malo (tekstura). Skupno: druge savanske proge.
3. **Zebuji** (čreda ob cesti). Cena: srednje (nova žival). Samo Madagaskar.
4. **Golo peščenjakovo skalovje** (rdečerjavo, plastovito). Cena: srednje. Samo Isalo.

---

## Predlogi za več prog (prvi kandidati)
| Predlog | Proge | Cena | Koda |
|---|---|---|---|
| Daljnovodi iz OSM (jekleni ali leseni) | Isuna, Bathurst, Biķernieki, Štajerska | malo–srednje | obstoja v `world.js` |
| Kilometrski kamni in beli robni stebrički | Isalo, Isuna, Koror | malo | `world-prelaz.js`, `world-realizem11/12.js` |
| Lovilna ograja na betonu | Bathurst, Sakhir, Buriram, Biķernieki, Štajerska | malo | nova, 1 instanciran pas |
| Varnostna ograja + smerniki + puščice | Koror, Luanda, Isuna, Isalo | malo | `guardRail`, `delineator`, `chevron` |
| Gramozni izleti, zidovi iz pnevmatik | Spa, Štajerska, Nürburg | malo | deloma |
| Reflektorski drogovi | Sakhir, Buriram | malo–srednje | nova instanca |

## Top 5 skupine 6
1. **Sakhir: gosta vrsta reflektorskih drogov** (495 v OSM, igra 126). Najbolj prepoznaven pogled.
2. **Isuna: daljnovod + molilne zastavice na verižnem mostu + čorteni**. Danes je dolina prazna.
3. **Lovilna ograja na betonu** (Bathurst, Sakhir, Buriram, Biķernieki, Štajerska). En predmet za 5 prog.
4. **Nürburg: dvojna jeklena ograja, mostovi in servisna vrata.**
5. **Kilometrski kamni in robni stebrički** (Isalo RN7, Isuna, Koror). Koda obstaja.
