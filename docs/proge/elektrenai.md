# Elektrėnai, Litva (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `elektrenai` (`js/tracks/elektrenai.js`, okolica `js/world-elektrenai.js`, podatki `js/data/elektrenai.js`)

**Potrjena** (29. 11. 2026): izsek, seznam znamenitosti in izletno cono je uporabnik potrdil na strani Odločitve (kartica `p15-anyksciai`, možnost 1: Elektrėnai namesto Anykščiajev, ker je tam cesta bolj ovinkasta). Prava proga (proga #12 iz `docs/proge-15.md`).

Makadamske gozdne ceste v gozdu severovzhodno od Elektrėnajev (Litva), v pravem merilu: iz zaselka Mazūranka (54,673° S, 24,583° V) proti severu med bori, brezami in smrekami po ravnem morenskem svetu, skozi dvojni zavoj in tri lasnice, mimo počivališča Bebrynė (~42 % dirke), čez potoka Vuolasta in V-2 ter nazaj proti jugozahodu do križišča v gozdu. Dirka meri 7,7 km; višine 137–158 m; 19 ovinkov, najdaljša ravnina ~390 m; gozd ob ~75 % ceste.

- **Dirka**: tekmeci, leteči start kot na vseh odprtih cestah, ena vožnja do cilja.
- **Kronometer**: štiri kontrolne točke, medalje (zlata 3:51, srebrna 4:03, bronasta 4:21, v dežju 4:45 / 4:59 / 5:22; pozimi in v snegu 7:41 / 8:04 / 8:40; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet** in **policija**: dvoboj po odprti cesti v obe smeri; v rezultatih pobega piše »V gozd v …«.
- **Imena v HUD** (po vrsti): Mazūranka, Dvojni zavoj, Lasnica v borih, Bebrynė, Potok Vuolasta, Severni zavoj, Potok V-2, Zadnja lasnica. Samo kraji, potoki in opisi ovinkov; v angleščini prek `js/lang.js`.
- **Oblika in višine**: sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/elektrenai/config.json`), proga in podatki okolice iz `python3 tools/elektrenai/build.py track world` (ne urejaj `js/tracks/elektrenai.js` in `js/data/elektrenai.js` ročno). Višine: Copernicus DEM GLO-30, od katerega so odštete krošnje (Meta / WRI), zglajene. Prava cesta je ozek makadam; v igri 9 m (dirkalna širina).
- **Podlaga**: makadam (`roadSurface: 'makadam'`), ob cesti prod; fizika vožnje je enaka kot na drugih makadamskih progah.
- **Izletna cona**: v OpenStreetMap ob cesti ni stavb, zidov ali ograj do ~3 m od roba; v igri nizka brežina in nevidna stena proge. Padca čez rob ni.

Okolica (lasten graditelj `World.ext.elektrenai` v `js/world-elektrenai.js`):

- **Cesta**: bled pesek s prašnimi kolesnicami in robovi iz rahlega proda, nizka bankina in brežina jarka; v lasnicah se notranja brežina spusti, da ne seže čez cesto.
- **Gozd do ~60 m**: visoki rdeči bori z oranžnim zgornjim deblom, posamezne smreke in breze, mladi bori v posekah (po rabi tal ESA WorldCover in višini krošenj Meta / WRI); gozdna tla iz iglic, mahu in bledega lišaja. Dlje nižja, preprostejša drevesa in temno zelena krošnja v daljavi.
- **Ob cesti**: gozdne poti z zapornico, potoka v propustih pod cesto, pri Bebrynė ribnik, nadstrešek, mize in tabla počivališča (lega iz OSM; generično, brez imen in napisov); malo gledalcev.
- **Približki**: drevesa so razporejena po rabi tal in višini krošenj, ne po resničnih legah; počivališče je generično; enotna dirkalna širina.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model, višina krošenj) in splošnem poznavanju kraja, brez Google Maps, Google Earth ali Street View.

Viri: © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0); glej `README.md`, »Zasluge«. Test: `node tests/elektrenai.test.js`.
