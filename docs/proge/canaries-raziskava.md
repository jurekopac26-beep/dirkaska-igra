# Canaries, Sveta Lucija: raziskava za dodelavo

[← Proga](canaries.md)

## Viri (samo odprti; brez Google Maps/Earth/Street View)

- **OpenStreetMap** (© OpenStreetMap contributors, ODbL): cesta, obrisi 133 stavb, potoki, obala, plaža zaliva Canaries (`tools/canaries/canaries.json`); gozd in travniki (`tools/canaries/raba.json`: 39 gozdov, 52 travnatih površin), stranišče, stanovanjska raba.
- **Copernicus DEM GLO-30**: teren in višine (vas 0–45 m, greben 177 m, dolina 82 m).
- **ESA WorldCover 2021** (CC BY 4.0): drevesa ob vsej cesti (razred 10), pozidano v vasi.
- **High Resolution Canopy Height Maps** (Meta, WRI, CC BY 4.0): krošnje ob cesti 8–18 m, najvišje med 900 in 1.500 m (zato tam ime »Deževni gozd«).

Vsi viri so že v `README.md` pod »Zasluge«.

## Kaj iz podatkov

- Vas Canaries: 24–39 stavb do 80 m od ceste v prvih 200 m (raba tal: stanovanjsko); plaža na zahodu.
- Potok pod cesto: 2.259 m (v gozdu) in 4.119 m (dolina, 82 m).
- Zaselek na grebenu: ~16 stavb okoli 2.700 m (stanovanjsko); OSM ga imenuje: vozlišče `place=hamlet` »Anse La Verdue« 17 m levo od ceste pri 2.734 m (stanovanjska raba »La Verdure« pri 2.644 m). Zato se ime Anse La Verdue pod uro premakne s 575 m (tam je le nekaj hiš 90 m nad zalivom, »Nad zalivom«) na 2.734 m (5. 12. 2026; odločitev A na kartici `canaries-anse`, 6. 12. 2026).
- Raba tal (21. 12. 2026): čez ESA WorldCover in karto krošenj so narisani gozdovi in travniki iz OSM (`tools/proga/osm_raba.py`; pozidano, voda in pas 6 m od osi ostanejo): grmovja je manj (3.734 → 534 celic po 16 m), gozda več (15.887 → 18.935). Na travi ob cesti ni praproti, helikonij in divjih banan.
- Meje vasi (OSM `landuse=residential`, metri od starta): levo −160–255, 489–621, 2.635–2.811; desno −160–233, 495–655, 2.647–2.833. Prej je koda meje štela od začetka ceste in ne od starta (zamik 156 m).
- Stranišče (OSM `amenity=toilets`, vozlišče 6837308077): 583 m, levo, 22 m od ceste. Kabina stoji na točki iz OSM. Velike stavbe, ob kateri je (pot 400260623), igra ne riše, ker njen vogal sega v razširjeni pas ceste.
- Avtobusna postajališča: OSM ima eno (9559240549), 193 m od ceste, pred startom; ob progi nobenega. Izmišljeni nadstrešnici (~150 m in ~2.720 m) sta odstranjeni.
- Razgledišči (OSM `tourism=viewpoint`): pri ~80 m (6 m levo, v vasi, ob imenu Canaries) in pri ~1.940 m (2 m levo, cesta 166 m, 750 m od obale): ime »Razgledišče«.
- Vir: izvoz OSM `api.openstreetmap.org/api/0.6/map` (okvir −61,072/13,900 do −61,043/13,922), 5. 12. 2026; lokali, trgovine in imena cerkva izpuščeni (pravna varnost). Zaliva Anse des Canaries in Anse la Verdure sta več kot 60 m od ceste.

## Predpostavke (brez vira)

- Videz hiš (lesene, pisane, na stebrih, verande, pločevinaste strehe) je splošen za zahodno obalo otoka, ne po posameznih hišah.
- Pirogi na plaži: splošno za ribiške vasi na otoku; število in lege so izmišljeni.
- Vrste dreves (deževni gozd, kokosove palme ob obali, bananovci in sadno drevje ob hišah) so po splošnem opisu otoka; posamezna drevesa niso po resničnih legah.
- Rastje ob cesti (2. krog, `js/world-canaries.js` `roadside`): drevesna praprot, heliconia in divja banana v gozdu (gostejše nad 70 m), kroton in hibiskus na vrtovih vasi in zaselka. Vrste po splošnem opisu otoka, lege izmišljene (determinističen razpored).
- Prepusta: betonska parapeta tam, kjer OSM potok (`def.streams`) prečka cesto (okoli 2.259 m in 4.119 m); videz parapetov je splošen.
- Stranišče: velikost (2,5 × 2 m), svetle stene in enokapna pločevinasta streha; OSM ima samo točko brez mer in videza.
- Živali in drobnarije (`zivali`): koze, kokoši, čaplje, krava; rezervoar za deževnico, koča s palmovo streho, podrto deblo. Splošno, brez vira za posamezne lege.
- Zvok: vas in zaselek (`VAS`), zemljepisna širina 13,91° za murne in škržate (`PLACE`); morje in galebi iz `def.sea`.
