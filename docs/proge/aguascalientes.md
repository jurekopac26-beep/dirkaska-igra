# Aguascalientes, Mehika

[← Vse proge](../../README.md#proge) · proga `aguascalientes` (`js/tracks/aguascalientes.js`)

Oval na visoki planoti južno od mesta Aguascalientes v osrednji Mehiki, v pravem merilu: krog v igri meri 1.339 m (OpenStreetMap: ~1,34 km po sredini ceste; uradna dolžina 1,41 km je merjena po zunanji črti), pet krogov, vožnja v nasprotni smeri urinega kazalca. Štirje levi zavoji v dveh polkrogih (najožji Četrti levi, polmer ~62 m), ravnina zadaj in lomljena ciljna ravnina (Lomljena ravnina) mimo glavne tribune. Proga leži ~1860 m nad morjem in je skoraj ravna (manj kot 3 m višinske razlike, največ 1,5 %).

- **Oblika proge:** sredinska črta iz OpenStreetMap (pot w184905703), višine iz Copernicus DEM GLO-30, raba tal iz ESA WorldCover; podatke pripravi `tools/aguascalientes/build.py`.
- **Okolica:** suha trava planote (zlata z olivnimi krpami, ob jarkih bolj zelena), rastlinje planote po virih (`AG_WOODS` v `js/world-aguascalientes.js`): na travišču posamični huizači (*Vachellia schaffneri*, *V. farnesiana*, ploščat temnozelen dežnik) in mezquiti (*Prosopis laevigata*, kriva debla, široka olivna krošnja), v grmišču huizače, nopali (*Opuntia*, verige sivozelenih ploščkov) in kak mezquite, ob hišah mezquiti; gosteje kot pravijo viri (na travišču ~2,7×, v grmišču in ob hišah več), po izbiri uporabnika 23. 11. (b); viri: CONABIO, IMAE in UAA, *La biodiversidad en Aguascalientes: estudio de estado* (2008), in *Situación actual de la vegetación del estado de Aguascalientes, México*, *Botanical Sciences* 94 (3), 2016; polja in domačije iz nepečene opeke pod opečnimi strehami; na obzorju nizki griči in gorovja okoli doline (10 obročev do 11,5 km, iz višinskega modela).
- **Dirka:** skupni graditelj dirkališč (`js/world-rbring.js`, kot Štajerska in Bathurst) z lastnimi deli v `js/world-aguascalientes.js`: zavita glavna tribuna z ložami na vrhu in mala tribuna na zunanji strani ciljne ravnine ter dva stolpa (eden z mostom čez progo pri cilju, drugi v notranjosti); modeli so iz Blenderja (`tools/aguascalientes/blender/modeli.py`, po fotografijah, ker OSM tribun in stolpov nima; mere so približek). Štartni portal z lučmi, zastavice Mehike (navpični pasovi zelena, bela, rdeča, brez grba), napisi samo z imeni krajev (AGUASCALIENTES, CALVILLO, MÉXICO), brez reklam.
- **Boksi na levi** (kot na pravi progi, na notranji strani ciljne ravnine): odprti boksi brez garaž, mehaniki čakajo pred ograjo; steza od izhoda Četrtega levega do pred Prvi levi. V notranjosti še ovinkasta cesta (zanke iz OSM, temnejši asfalt) in mali predor pod zadnjo ravnino (servisna cesta, OSM w184905700) z betonskima portaloma.
- **Ograje kot na fotografijah:** zunaj 1,1 m visok betonski zid tik ob asfaltu, bel z zelenimi in rdečimi odseki, na njem rjava lovilna mreža; znotraj nizek zid (zelen spodaj, bel zgoraj) za svetlim pasom; tribune so blizu. Izjemo od pravila izletne cone je odobril uporabnik (`docs/odlocitve.md`); padca s proge ni.
- **Približki:** nagib zavojev (pravi oval ima nagnjene zavoje) v igri ni prikazan, proga je ravna; servisne ceste in notranja proga sta samo videz (krog je cel oval); lega in oblika tribun in stolpov sta približek po fotografijah. Ime dirkališča in letališča v igri ni (samo zemljepisna imena). Letal nad štartno mrežo ni (na tako kratkem ovalu bi uvod presegel obremenitev); pred štartom so običajni leti kamere.
Zanimivosti ob progi (9, vse z imenom na zaslonu in vrsticami komentatorja):

- **Izhod iz boksov** (175 m po cilju): konec boksne steze na notranji strani pred Prvim levim.
- **Prvi levi** in **Drugi levi** (330 m, 450 m): prvi polkrog.
- **Zadnja ravnina** (640 m) in **Predor pod progo** (720 m; ime se zaradi 70 m vnaprej pokaže ~20 m pred predorom pri 670 m): servisna cesta (OSM w184905700) gre v malem predoru pod zadnjo ravnino; betonska portala sta ~35–40 m vsak na svoji strani.
- **Tretji levi** in **Četrti levi** (900 m, 1.000 m): drugi polkrog, ob Tretjem levem stolp v notranjosti.
- **Vhod v bokse** (1.105 m): boksna steza se odcepi na levo.
- **Lomljena ravnina** (1.240 m): lom ciljne ravnine pred glavno tribuno in stolpom z mostom čez progo.

- **Test:** `tests/aguascalientes.test.js`.
