# Stavrovouni, Ciper (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `stavrovouni` (`js/tracks/stavrovouni.js`)

Cesta na Stavrovouni, osamljen suh hrib na vzhodnem robu gričevja pod Troodosom med Nikozijo in Larnako, v pravem merilu (4,5 km). Proga se začne ob vznožju hriba (325 m, ~34,90° S, 33,42° V), gre po golih pobočjih z grmičevjem in redkimi borovci, v zadnjem kilometru skozi štiri serpentine do samostana na vrhu; cilj je pod samostanom na ~639 m. Skoraj ves čas navzgor.

- **Dirka**: 21 tekmecev, štart ob vznožju, en vzpon do vrha. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje (zlata 2:22, srebrna 2:29, bronasta 2:41, v dežju 2:52 / 3:00 / 3:14; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, avtobusi, motoristi, ob cesti kolesarji); na Cipru se vozi po **levi** (`leftHand`).
- **Policija**: beg pred policijo do vrha; patrulje imajo samo generičen napis POLICE.
- **Imena pod uro**: Golo pobočje · 451 m, Serpentina 1 · 574 m, Serpentina 2 · 590 m, Serpentina 3 · 608 m, Serpentina 4 · 623 m, Pod samostanom · 636 m (samo zemljepisna in opisna imena; brez imena samostana in svetnikov, brez trgovin).
- **Oblika in višine**: sredinska črta iz OpenStreetMap (zglajena, najtesnejši ovinki odprti na polmer ~9 m), cesta v igri široka 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m), po en pas v vsako smer. Višine iz Copernicus DEM GLO-30, očiščene: do ~14 % navzgor, navzdol največ ~1 %, +314 m.
- **Prelet pred kronometrom** (dodelava 9. 12. 2026): kamera preleti progo od starta čez golo pobočje in štiri serpentine zadnjega kilometra do cilja pod samostanom (`def.fly`).
- **Zvoki okolice** (dodelava 9. 12. 2026): podnebje po pravi legi (34,9° S, vznožje 325 m; prej privzetih 45° in 300 m, zato brez škržatov), zato škržati in čriček v suhem grmičevju, ovce in veter na vrhu; zvon samostanske cerkve na vrhu (OSM, pot 83117602, zvonik na dvorišču). Ob podružnici ob vznožju zvona ni (ni vira).
- **Vreme** (dodelava 9. 12. 2026): suh otok, zato pri naključnem vremenu dež redko (`rainP` 0,12 namesto privzetih 0,35; Larnaka na ravnini ~38–47 dni na leto z vsaj 1 mm, skoraj vsi pozimi) in šibkejše sence oblakov (`cloudTh` 0,12 namesto 0,2; ~3.350 ur sonca na leto, poleti skoraj jasno). Vir: povprečja ciprske meteorološke službe.
- **Brez padca**: padec čez rob je samo na Killarju (odločitev uporabnika 13. 11. 2026); v serpentinah jeklena ograja.

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.stavrovouni` in lastnimi deli v `js/world-stavrovouni.js`):

- **Suh otok**: slamnata suha trava, sivo zeleno grmičevje, bel apnenec in kreda, alepski borovci (`forest: 'med'`); raba tal iz ESA WorldCover in Sentinel-2: grmičevje 62 %, trava 28 %, gozd 6 %, melišča 5 %, pozidano pod 1 %.
- **Pasovi rastja** (dodelava 8. 12. 2026): borovci samo tam, kjer OSM riše gozd (`landuse=forest`, nasad borovcev ob vznožju severno od starta, ~120 m od ceste; `natural=wood` zahodno), drugje le redki osamljeni borovci ob vznožju, na srednjih pobočjih še redkejši, na vrhu nobenega. Grmičevje po višini nad startom: do ~90 m višje grmovje (mastika, rožičevec), do ~230 m nizke blazine (frigana: timijan, trnasta krvomočnica), nad tem gol apnenec z redkimi blazinami v razpokah. Kje kaj raste, še vedno pove WorldCover; pas izbere le vrsto in velikost.
- **Nizek zid ob progi**: ni dodan, ker ga ne kaže noben vir, ki ga smemo uporabiti (OSM ob cesti nima `barrier=wall`, `retaining_wall` ali `guard_rail`); ob cesti ostane skupna jeklena ograja. Potreben vir ali odločitev.
- **Samostan na vrhu**: obrisi stavb iz OpenStreetMap do 260 m od cilja, narisani generično: bele kamnite stene na podstavku, nizke opečnate dvokapne strehe, temna okna ob cesti. Glavna stavba (OSM, kraj čaščenja) po svojem obrisu kot dva bloka z visokimi belimi zunanjimi zidovi in dvema obokanima vratoma na mestih vrat iz OSM; kupola in majhen zvonik na cerkvi (OSM `building=church`); okoli dvorišča cerkve ograja po črti iz OSM (`barrier=fence`): nizek kamnit podstavek z jekleno ograjo, odprta ob cesti (odločitev uporabnika: možnost a in zid kot v resnici; OSM nima zidu `barrier=wall`, zato po ograji in obrisih). Brez napisov, simbolov in imen.
- **Ob vznožju**: kamnite hiše vasi po obrisih iz OSM (skupni graditelj).
- **Obzorje**: pravi teren ~9 km naokoli (Copernicus DEM): gričevje, ravnina z meglico.
- **Približki**: grmičevje, borovci, skale in gledalci so razporejeni po rabi tal in legi ob cesti, ne po resničnih legah; stavbe so preproste oblike po obrisih.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py stavrovouni --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
