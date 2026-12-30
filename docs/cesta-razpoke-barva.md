# Cesta: razpoke in barva asfalta po progah (P946, 9. 12. 2026)

Samo analiza, brez kode. Posodobitev kode pozneje v dodelavi vsake proge. Zamrznjene proge (`test: true`, `pending: true`) niso zajete (69 prog).

**Kako je zdaj v kodi.** Barva: vse proge delijo isto teksturo asfalta (`tex.asphalt`, povprečni ton 0,40/0,41/0,43) z barvo oglišč gradbenika (`js/world-<id>.js`); razlike so le v barvi prahu ob robu (`prah`) in v obrabi (`js/world-cesta.js`, `PROGE`: razpoke ne obstajajo kot posebna vrednost, so zakrpe/odseki `kOdsek`, madeži `kLise`, obrabljene črte `barva`, zlomljen rob `rob`, `kRobV`). `roadWear` (`js/world.js`, `ROAD_WEAR`; privzeto 0,3 dirkališče, 0,8 odprta cesta) žene razpoke in zakrpe v mreži. Lastni `roadWear` imajo: Caracoles 0,8, Chamarel 1,15, Harju 1, Koror 1,1, Nürburg 1, Savusavu 1,15, Trebević 1,2, Vaoala 1,2. `PROGE` ima vnos za 17 prog (spodaj »vnos«); ostale imajo privzet videz (siv asfalt, brez prahu po državi).

**Viri.** OSM (`surface`, `smoothness`; ODbL) in javni opisi cest. **Opozorilo:** za ta dokument OSM ni bil poizvedovan sproti (brez omrežne poizvedbe); stolpec »Viri« je splošno znanje o tipu ceste in je pred spremembo kode treba potrditi z `surface`/`smoothness` iz OSM za vodilni odsek (`tools/proga-podatki.py`). Nikoli Google Maps/Earth/Street View.

Oznake: **D** dirkališče, **C** odprta cesta. Oznaka D/C v tabeli je tista iz kode (`open: true` v definiciji proge = C, sicer D); kjer ima proga D v kodi, a po viru ni dirkališče (Batangas, Envalira, Hiva, Lombok, Quezaltepeque, Tuzla, Kildare), je to označeno in je odločitev o `open` zunaj tega dokumenta. Predlog: podatek za `PROGE` (prah = barva tal države, kOdsek/kRobV = zakrpe/rob, roadWear = razpoke).

| Proga | Zdaj v kodi | Kaj kažejo viri (OSM/javni opisi) | Predlog |
|---|---|---|---|
| Aguascalientes (D) | privzeto D, brez vnosa | moderna steza, gladek asfalt, svetel | vnos D: prah rjavkast suh, roadWear 0,3 |
| Bâlea | vnos, barva 0,7, kRobV 0,85 | planinska cesta, zakrpe po zimi, `smoothness` intermediate | ostane; dodaj razpoke v ledeno poškodovanih zavojih (roadWear 1) |
| Batangas | privzeto; v kodi zaprta proga (D, roadWear 0,3) | tropska cesta, beton/asfalt, zakrpe | vnos: prah rjav, roadWear 1, kOdsek 0,08 |
| Bathurst (D) | vnos D, ochre prah | javna cesta, grob vlit asfalt, svetlo sive agregatne barve | grobo zrnat svetlejši asfalt, roadWear 0,6 |
| Biķernieki (D) | privzeto | betonski/asfaltni krog, starejši | vnos: bledo siv, roadWear 0,6, razpoke na stikih |
| Buriram (D) | privzeto | nova steza, temen gladek asfalt | vnos: temnejši ton, roadWear 0,2 |
| Canaries | vnos, rdeča zemlja | ozke obalne ceste, zakrpe | ostane; roadWear 1 |
| Los Caracoles | vnos, roadWear 0,8 | pot čez prelaz, suho, prah | ostane; dodaj izbledele črte (barva 0,8) |
| Chamarel | roadWear 1,15, brez vnosa | strma betonska/asfaltna cesta, zakrpe | vnos: rdeča-rjava prst (Chamarel), kOdsek 0,08 |
| Chapman | vnos, peščenjak | atlantska obalna cesta, gladek asfalt | ostane; roadWear 0,6 |
| Cusco | privzeto C | gorska mestna cesta, zakrpe, kamni | vnos: svetlejši prah, roadWear 1 |
| El Jem | privzeto C | tunizijska mestna cesta, izbledel asfalt | vnos: peščen prah, barva 0,75 |
| Ella | privzeto C | ozka cesta čez čajne plantaže, veliko zakrpe | vnos: rdeča prst, roadWear 1, kRobV 0,8 |
| Envalira | privzeto (led); v kodi zaprta proga (D, roadWear 0,3) | visokogorska, zimski led, soljenje | brez razpok pod ledom; svetlejši asfalt ob robu |
| Furka | privzeto C | alpska cesta, dobro vzdrževana, razpoke od zmrzali | vnos: siv granit prah, roadWear 0,9 |
| Ghoufi | privzeto C | sahelska cesta, peščen prah, izbledel | vnos: oker prah, barva 0,8 |
| Gudauri | privzeto C | kavkaška cesta, zakrpe, pogosto razpoke | vnos: roadWear 1,1, kOdsek 0,09 |
| Hakone | privzeto | japonska cesta, gladek, dobro vzdrževan | ostane; roadWear 0,6 |
| Harju | roadWear 1, `surf` odseki | asfalt, makadam, tlak (`surf`) | ostane; razpoke samo na asfaltu |
| Hiva | privzeto; v kodi zaprta proga (D, roadWear 0,3) | uzbeška mestna cesta, peščen prah | vnos: peščen prah, barva 0,75 |
| Isalo | privzeto C | RN7, rdeča prst | vnos: rdeča prst, kOdsek 0,08 |
| Isuna | privzeto C | butanska cesta, zakrpe, monsun | vnos: roadWear 1, rdeče-rjav prah |
| Izoard | privzeto C | francoska planinska cesta, razpoke od zmrzali, `smoothness` good | vnos: siv prah, roadWear 0,9 |
| Kågeröd | privzeto | švedska cesta, gladek, siv | ostane |
| Kanaba | vnos, rdeča prst | cesta po terasah, tovornjaki | ostane |
| Katu-Jaryk | privzeto C | altajska cesta, grob asfalt, prah | vnos: siv-rjav prah, roadWear 1 |
| Kildare | `surf` odseki; v kodi zaprta proga (D, roadWear 0,3) | irska cesta, zakrpe, bledi robovi | vnos: roadWear 0,9 |
| Killar | privzeto C | himalajska cesta, zakrpe, plazovi | vnos: roadWear 1,1, kRobV 0,85 |
| Koli | `surf` odseki | finska cesta, gladek asfalt, gramoz ob robu | ostane |
| Koror | vnos, roadWear 1,1 | obalna cesta, sol, zakrpe | ostane |
| Kotor | privzeto C | serpentinasta cesta, izbrušen kamen, zakrpe | vnos: svetel apnenčast prah, roadWear 1 |
| Krásna Hôrka | `surf` odseki | slovaška vaška cesta, zakrpe | vnos: roadWear 0,9 |
| Livorno | vnos, bankina | toskanska cesta, gladek, suho | ostane |
| Llogara | privzeto C | albanska cesta, zakrpe, razpoke | vnos: roadWear 1,1, kRobV 0,85 |
| Lombok | privzeto; v kodi zaprta proga (D, roadWear 0,3) | tropska cesta, zakrpe | vnos: roadWear 1, rjav prah |
| Luanda | privzeto C | obalna cesta, rdeča prst, luknje | vnos: roadWear 1,1, rdeč prah |
| Lusail (D) | privzeto | nova steza, temen asfalt | vnos: temnejši ton, roadWear 0,2 |
| Mã Pí Lèng | OSM `smoothness=good` | gorska cesta, malo zakrp in razpok | vnos: roadWear 0,7, kOdsek 0,04 (krog 15) |
| Medeu | privzeto C | kazaška gorska cesta, razpoke | vnos: roadWear 0,95 |
| Mombasa | privzeto C | obalna cesta, rdeča prst | vnos: rdeč prah, roadWear 1 |
| Montréal (D) | vnos D | park, zimske razpoke in zakrpe | ostane; roadWear 0,8 |
| Ngorongoro | `surf` odseki | makadam in asfalt, rdeča prst | ostane |
| Nürburg (D) | vnos, roadWear 1 | staro, močno zakrpano | ostane |
| Pembrey (D) | privzeto | velški krog, bled asfalt | vnos: bledo siv, roadWear 0,5 |
| Pikes Peak | vnos, lastna obrabljena mreža | granitni grus, zakrpe, izbledele črte | ostane |
| Pikes Peak (gravel) | makadam, brez asfalta | makadam | ni asfalta; barva po grusu, ne po tej tabeli |
| Portobelo | privzeto C | panamska obalna cesta, zakrpe | vnos: roadWear 1, rjav prah |
| Porto Moniz | privzeto C | madeirska cesta, črn bazaltni asfalt | vnos: temnejši asfalt, roadWear 0,8 |
| Quezaltepeque | privzeto; v kodi zaprta proga (D, roadWear 0,3) | vulkanska prst, razpoke | vnos: temen vulkanski prah, roadWear 1 |
| Rio do Rastro | vnos, rdeča prst | serpentine, dobro vzdrževano | ostane |
| Štajerska (D) | vnos D | moderna steza, gladek asfalt | ostane |
| Río Hondo (D) | privzeto | argentinska steza, vroče, suho | vnos: bled asfalt, roadWear 0,4 |
| Sa Calobra | privzeto C | mallorška cesta, vzdrževana, gladek | vnos: apnenčast prah, roadWear 0,8 |
| Sakhir (D) | privzeto | puščava, nov asfalt, pesek | vnos: pesek prah, roadWear 0,3 |
| Santo Antão | privzeto C | tlakovana cesta (kamen) in asfalt | pazi: lahko `surf` paving; predlog roadWear 1 |
| Savusavu | vnos, roadWear 1,15 | otok, zakrpe | ostane |
| Seul | privzeto | mestna cesta, gladek asfalt | ostane |
| Sepang (D) | privzeto | tropska steza, temen asfalt | vnos: temen, roadWear 0,3 |
| Silkeborg | privzeto | danska cesta, gladek | ostane |
| Sosnová | privzeto | češka cesta, razpoke, zakrpe | vnos: roadWear 0,9 |
| Spa (D) | vnos D | javna cesta, zakrpe | ostane |
| Tapini | `surf` odseki | PNG, zakrpe in makadam | ostane |
| Tatev | privzeto C | armenska gorska cesta, razpoke, zakrpe | vnos: roadWear 1,1 |
| Tianmen | vnos, dobro vzdrževana | gladka | ostane |
| Trebević | roadWear 1,2 | razrita cesta, brez vnosa | vnos: kOdsek 0,08, svetel apnenčast prah |
| Tuzla | privzeto; v kodi zaprta proga (D, roadWear 0,3) | turška cesta, zakrpe | vnos: roadWear 0,9 |
| Ujarrás | privzeto C | kostariška cesta, vlažno, zakrpe | vnos: roadWear 1, rjav prah |
| Vaoala | vnos, roadWear 1,2 | strma zakrpana cesta | ostane |
| Zandvoort | privzeto | dune, pesek na stezi | vnos: pesek prah, roadWear 0,3 |

**Povzetek.** 17 prog ima vnos v `PROGE`, 52 privzet videz; v kodi razpok kot posebnega parametra ni (so del `roadWear` in `kOdsek`). Največja vrzel: odprte ceste brez vnosa (Ella, Gudauri, Isalo, Killar, Llogara, Luanda, Tatev, Trebević in drugi; Batangas in Quezaltepeque sta v kodi zaprti, D) imajo siv privzet ton namesto barve prsti. Naslednji korak: pri dodelavi vsake proge preveri OSM `surface`/`smoothness`, nato vnos v `PROGE` in morebitni `roadWear` v `js/tracks/<id>.js`.
