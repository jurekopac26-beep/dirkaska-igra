# K1629: enaka višina kamere v preletih menija

Slike: zgoraj prej (posnetek z `main`), spodaj zdaj (posnetek z veje `meni/preleti15-k1595-3012`), pri istih metrih od starta.
Prej 140, 115, 115 in 130 m nad cesto, zdaj povsod 263 m. Spremenjene so tudi barve in okolica, ker so novi posnetki iz novejše različice prog.

- `prej-zdaj-monaco.jpg`, `prej-zdaj-aguascalientes.jpg`, `prej-zdaj-eljem.jpg`, `prej-zdaj-sosnova.jpg`

Skupna kamera (`CAMERA` v `maketa-menija/orodja/flyover.mjs`): 263 m nad cesto, 411 m za piko, pogled 206 m pred njo.

Monaco pri 263 m (90 točk po vsej progi): kamera je vsaj 88 m nad najvišjo stavbo pod njo in vsaj 191 m nad terenom, zato krajevni dvig ni potreben.
V 18 od 90 točk stavba, streha ali predor zakrije cesto (najdaljši odsek od 1540 do 1990 m).

Na `main` imajo svojo kamero še Monaco (140 m), Aguascalientes in El Jem (115 m), Sosnova (130 m) in Ujarras (85 m).

## Višine po progah (veja `meni/preleti15-k1595-3012` @ 07c2a5b7)

Mediana višine nad cesto, izmerjena iz položajev starta, cilja in krajev v posnetku.

| Proga | Dolžina | Višina | Vir | Opomba |
|---|---|---|---|---|
| aguascalientes | 4.1 s | 263 m | skupna `CAMERA` |  |
| balea | 15.2 s | 263 m | skupna `CAMERA` |  |
| batangas | 11.0 s | 263 m | skupna `CAMERA` |  |
| bathurst | 19.0 s | 263 m | skupna `CAMERA` |  |
| bikernieki | 11.2 s | 263 m | skupna `CAMERA` |  |
| buriram | 13.9 s | 263 m | skupna `CAMERA` |  |
| canaries | 15.3 s | 263 m | skupna `CAMERA` |  |
| caracoles | 33.1 s | 263 m | skupna `CAMERA`, prve 4 s od bližje (`start`) | krajevni dvig nad strmim terenom, najvišje 330 m |
| chamarel | 15.4 s | 263 m | skupna `CAMERA` |  |
| chapman | 14.3 s | 263 m | skupna `CAMERA` |  |
| cusco | 15.0 s | 263 m | skupna `CAMERA` |  |
| eljem | 13.9 s | 263 m | skupna `CAMERA` |  |
| ella | 12.1 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 283 m |
| envalira | 15.0 s | 263 m | skupna `CAMERA` |  |
| ghoufi | 15.0 s | 263 m | skupna `CAMERA` |  |
| gudauri | 14.7 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 288 m |
| hakone | 81.8 s | 261 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 329 m; posnetek ni povsem poravnan z današnjo cesto, meritev manj zanesljiva |
| hiva | 15.0 s | 263 m | skupna `CAMERA` |  |
| isalo | 15.0 s | 263 m | skupna `CAMERA` |  |
| isuna | 12.5 s | 263 m | skupna `CAMERA` |  |
| izoard | 15.2 s | 260 m | skupna `CAMERA` | posnetek ni povsem poravnan z današnjo cesto, meritev manj zanesljiva |
| kagerod | 15.0 s | 263 m | skupna `CAMERA` |  |
| kanaba | 15.3 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 277 m |
| katu | 14.3 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 358 m |
| kildare | 15.0 s | 263 m | skupna `CAMERA` |  |
| killar | 13.5 s | 262 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 391 m; posnetek ni povsem poravnan z današnjo cesto, meritev manj zanesljiva |
| koli | 12.1 s | 263 m | skupna `CAMERA` |  |
| koror | 11.7 s | 263 m | skupna `CAMERA` |  |
| kotor | 15.3 s | 263 m | skupna `CAMERA` |  |
| krasnahorka | 10.4 s | 262 m | skupna `CAMERA` |  |
| livorno | 58.5 s | 263 m | skupna `CAMERA` |  |
| llogara | 23.1 s | 263 m | skupna `CAMERA` |  |
| lombok | 13.2 s | 263 m | skupna `CAMERA` |  |
| london | 20.2 s | 263 m | skupna `CAMERA` |  |
| luanda | 13.3 s | 263 m | skupna `CAMERA` |  |
| lusail | 16.6 s | 263 m | skupna `CAMERA` |  |
| mapileng | 15.0 s | 263 m | skupna `CAMERA` |  |
| medeu | 15.3 s | 264 m | skupna `CAMERA` |  |
| mombasa | 10.3 s | 263 m | skupna `CAMERA` |  |
| monaco | 10.2 s | 263 m | skupna `CAMERA` |  |
| montreal | 13.4 s | 263 m | skupna `CAMERA` |  |
| ngorongoro | 15.0 s | 263 m | skupna `CAMERA` |  |
| nring | 63.5 s | 263 m | skupna `CAMERA` |  |
| pembrey | 15.0 s | 263 m | skupna `CAMERA` |  |
| pikes | 18.8 s | 281 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 325 m; posnetek ni povsem poravnan z današnjo cesto, meritev manj zanesljiva |
| pikesg | 18.8 s | 263 m | skupna `CAMERA` |  |
| portobelo | 11.9 s | 263 m | skupna `CAMERA` |  |
| portomoniz | 12.3 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 339 m |
| quezaltepeque | 15.0 s | 263 m | skupna `CAMERA` |  |
| rastro | 12.9 s | 263 m | skupna `CAMERA` |  |
| rbring | 13.2 s | 263 m | skupna `CAMERA` |  |
| riohondo | 14.7 s | 263 m | skupna `CAMERA` |  |
| sacalobra | 15.1 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 348 m |
| sakhir | 16.5 s | 263 m | skupna `CAMERA` |  |
| santoantao | 15.2 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 289 m; posnetek ni povsem poravnan z današnjo cesto, meritev manj zanesljiva |
| savusavu | 15.0 s | 263 m | skupna `CAMERA` |  |
| seoul | 9.2 s | 263 m | skupna `CAMERA` |  |
| sepang | 17.0 s | 263 m | skupna `CAMERA` |  |
| silkeborg | 6.9 s | 263 m | skupna `CAMERA` |  |
| sipka | 14.9 s | 263 m | skupna `CAMERA` |  |
| sola | brez preleta | | | |
| sosnova | 5.2 s | 263 m | skupna `CAMERA` |  |
| spa | 21.5 s | 263 m | skupna `CAMERA` |  |
| tapini | 15.0 s | 263 m | skupna `CAMERA` |  |
| tatev | 22.0 s | 264 m | skupna `CAMERA` | krajevni dvig nad strmim terenom, najvišje 324 m |
| tianmen | 13.0 s | 263 m | skupna `CAMERA` |  |
| trebevic | 13.2 s | 263 m | skupna `CAMERA` |  |
| tuzla | 16.4 s | 264 m | skupna `CAMERA` |  |
| ujarras | 15.0 s | 263 m | skupna `CAMERA` |  |
| vaoala | 15.0 s | 263 m | skupna `CAMERA` |  |
| zandvoort | 13.0 s | 263 m | skupna `CAMERA` |  |
| zurich | 21.6 s | 263 m | skupna `CAMERA` |  |
