# Canaries, Sveta Lucija: raziskava za dodelavo

[← Proga](canaries.md)

## Viri (samo odprti; brez Google Maps/Earth/Street View)

- **OpenStreetMap** (© OpenStreetMap contributors, ODbL): cesta, obrisi 133 stavb, potoki, obala, plaža zaliva Canaries (`tools/canaries/canaries.json`).
- **Copernicus DEM GLO-30**: teren in višine (vas 0–45 m, greben 177 m, dolina 82 m).
- **ESA WorldCover 2021** (CC BY 4.0): drevesa ob vsej cesti (razred 10), pozidano v vasi.
- **High Resolution Canopy Height Maps** (Meta, WRI, CC BY 4.0): krošnje ob cesti 8–18 m, najvišje med 900 in 1.500 m (zato tam ime »Deževni gozd«).
- **Rastlinske vrste, 4. krog videza** (27. 12. 2026; prebrani izvlečki iskanja, ne cele strani; samo dejstva o vrstah, brez slik):
  - FAO, `fao.org/4/x6689e/X6689E19.htm`: spodnji montanski deževni gozd Svete Lucije, krošnje 30–40 m; gommier (Dacryodes excelsa), Sloanea, Licania ternatensis, gorska palma (palmiste, Euterpe globosa).
  - Wikipedia in One Earth, »Windward Islands moist forests«: Dacryodes, Sloanea, Amanoa; izkrčene površine zaraščata trobentovec (Cecropia schreberiana) in Miconia mirabilis.
  - WWF, ekoregija NT0179: na degradiranih mestih Privetrnih otokov pogosti nasadi palm in drevesnih praproti.
  - `caribbeaninvasives.org` in IUCN GISD: afriški tulipanovec (Spathodea campanulata) je na Sveti Luciji invaziven, ob cestah in na motenih tleh.

Podatkovni viri so že v `README.md` pod »Zasluge«.

## Kaj iz podatkov

- Vas Canaries: 24–39 stavb do 80 m od ceste v prvih 200 m (raba tal: stanovanjsko); plaža na zahodu.
- Potok pod cesto: 2.259 m (v gozdu) in 4.119 m (dolina, 82 m).
- Zaselek na grebenu: ~16 stavb okoli 2.700 m (stanovanjsko); OSM ga imenuje: vozlišče `place=hamlet` »Anse La Verdue« 17 m levo od ceste pri 2.734 m (stanovanjska raba »La Verdure« pri 2.644 m). Zato se ime Anse La Verdue pod uro premakne s 575 m (tam je le nekaj hiš 90 m nad zalivom, »Nad zalivom«) na 2.734 m (5. 12. 2026; odločitev A na kartici `canaries-anse`, 6. 12. 2026).
- Razgledišči (OSM `tourism=viewpoint`): pri ~80 m (6 m levo, v vasi, ob imenu Canaries) in pri ~1.940 m (2 m levo, cesta 166 m, 750 m od obale): ime »Razgledišče«.
- Vir: izvoz OSM `api.openstreetmap.org/api/0.6/map` (okvir −61,072/13,900 do −61,043/13,922), 5. 12. 2026; lokali, trgovine in imena cerkva izpuščeni (pravna varnost). Zaliva Anse des Canaries in Anse la Verdure sta več kot 60 m od ceste.

## Predpostavke (brez vira)

- Videz hiš (lesene, pisane, na stebrih, verande, pločevinaste strehe) je splošen za zahodno obalo otoka, ne po posameznih hišah.
- Pirogi na plaži: splošno za ribiške vasi na otoku; število in lege so izmišljeni.
- Vrste dreves (deževni gozd, kokosove palme ob obali, bananovci in sadno drevje ob hišah) so po splošnem opisu otoka; posamezna drevesa niso po resničnih legah.
- Rastje ob cesti (2. krog, `js/world-canaries.js` `roadside`): drevesna praprot, heliconia in divja banana v gozdu (gostejše nad 70 m), kroton in hibiskus na vrtovih vasi in zaselka. Vrste po splošnem opisu otoka, lege izmišljene (determinističen razpored).
- Podrast v pasu med asfaltom in ograjo (15. 12. 2026): visoka trava (po splošnem opisu otoških obcestij gvinejska trava, Megathyrsus maximus), mečasta praprot in nizko grmovje; vrste splošne, lege določene s psevdonaključnim razporedom (brez vira za posamezne rastline), gostota narašča proti gozdu po OSM `natural=wood`.
- Tla v tem pasu (15. 12. 2026): olivna senca in listje z lisami rdečerjave gline (otoške prsti so pretežno vulkanske gline; barva ob tej cesti ni iz vira, približek), lise psevdonaključne.
- Prepusta: betonska parapeta tam, kjer OSM potok (`def.streams`) prečka cesto (okoli 2.259 m in 4.119 m); videz parapetov je splošen.
- Avtobusni nadstrešnici (vas ~150 m, zaselek ~2.720 m): OSM tu nima postajališč; nadstrešnici sta splošni, ker se otoški minibusi ustavljajo ob cesti.
- Živali in drobnarije (`zivali`): koze, kokoši, čaplje, krava; rezervoar za deževnico, koča s palmovo streho, podrto deblo. Splošno, brez vira za posamezne lege.
- Vas in zaliv (15. 12. 2026): barva peska ni v OSM (ni `surface` ne barve); vzeta je sivo-rjava vulkanska, kot je splošno na zahodni obali otoka. Širine ulic (4,6 / 4,0 / 3,6 / 3,2 m, pot 1,8 m) so po vrsti ceste, ker OSM nima `width`. Pomol: material, višina nad morjem (1,3 m), stebri in stebrički so splošni; obris in dolžina sta iz OSM. Pirogi ob pomolu: število, barve in lege izmišljene.
- Zvok: vas in zaselek (`VAS`), zemljepisna širina 13,91° za murne in škržate (`PLACE`); morje in galebi iz `def.sea`.
- Stranske ceste (21. 12. 2026): potek, vrsta in priključki so iz OSM. Kjer OSM nima `surface`, velja: ulice (`residential`, `unclassified`) asfalt, `service` beton, `track` zemlja, `footway`/`path` utrjena pot. Kjer nima `width`, je širina po vrsti ceste. Barva zemlje je približek (rdečerjava vulkanska glina); stožci zapore so po splošni praksi.
- Videz, krog 4 (27. 12. 2026): vrste po virih zgoraj, delež, velikost in lege posameznih rastlin so približek. Bambus, liane in epifiti nimajo vira, zato jih ni.
- Videz, krog 5 (27. 12. 2026): valovita pločevina z rjo, lesene deske, betonski bloki in polkna so splošno znanje o hišah na otoku, brez vira; delež rje po hišah je izmišljen. Fotografije (krog 2 in 6) so še blokirane.
- Blokirani viri (27. 12. 2026): Wikimedia Commons vrača 429, Openverse 403; `www.fao.org` in `ecoregions.worldwildlife.org` med krogom 7 nista bila dosegljiva. Fotografij zato ni bilo mogoče pregledati (kroga 2 in 6 čakata); omejitev ne obhajamo. Krog 7 nima novih virov: nizko rastje, šopi na bankinah in smer pločevin so približek.
