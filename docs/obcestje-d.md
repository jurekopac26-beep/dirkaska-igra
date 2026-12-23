# Obcestje, skupina D (P124)

Matejeva odločitev 3. 12. 2026, točka 2 (#382): robniki, smerniki, znaki, prehodi in puščice v ovinkih samo po virih. Skupni modul: `js/world-obcestje.js` (#1125). Pregled 19 prog skupine D (nobena ni zamrznjena); vir: OSM (ODbL), podatki prog v `tools/<id>/<id>.json` (`onRoad`, `ways`).

**Izid: nobena proga skupine D ne dobi novih elementov**, ker jih viri ne potrjujejo ali jih proga že ima.

| Proge | Gradnik | Zakaj nič novega |
|---|---|---|
| rbring, riohondo, sakhir, sepang, silkeborg, sosnova, tuzla, zandvoort, spa | dirkališče | Robniki že iz podatkov proge (`T.curb`), po resnični postavitvi; na krogu dirkališča ni prometnih znakov, smernikov ali puščic. |
| sacalobra, trebevic, savusavu, vaoala | prelaz (`js/world-prelaz.js`) | OSM na poteh proge nima prehodov, stopov ali »give way« (`onRoad` prazen); poti nimajo oznake `sidewalk` ali `kerb`. Smerniki in puščice v lasnicah že iz gradnika prelaza (modul bi jih podvojil). |
| seoul | lasten | Zebre, robnik in semaforji že iz OSM (9 točk `onRoad`); proga po svoji odločitvi nima napisov ali znakov. Korejski znak za prehod ni enak modulovemu (evropskemu). |
| tapini | gore | Makadam; OSM brez znakov, robnikov ali prehodov. |
| ujarras, santoantao, tatev, tianmen | gore / lasten | OSM brez znakov in prehodov na poti proge (`onRoad` prazen ali ga ni); ni vira za robnike. |

## Sveža poizvedba OSM, 8. 12. 2026 (P748)
Šest prog brez `tools/<id>/<id>.json` (rbring, spa, sacalobra, tapini, ujarras, tianmen) preverjenih neposredno v OSM (`api.openstreetmap.org/api/0.6/map`, okvir okoli proge; © OpenStreetMap contributors, ODbL; podatki se ne shranjujejo). Izid se ne spremeni.

| Proga | Kaj je v OSM | Na odseku proge |
|---|---|---|
| rbring, spa | Poti `highway=raceway` brez vozlišč s prehodi, stopi ali znaki; prehodi in stopi samo na javnih cestah okoli dirkališča. | nič |
| sacalobra | Poti proge (Ma-2141) brez `kerb`, `sidewalk=no`; stop je na križišču z Ma-10 (~1,7 km zračne črte južno od štarta), ležeči policaj in prehod v pristanišču (za ciljem). Podporni zidovi do 15 m od ceste so že v `js/world-sacalobra.js`. | nič |
| tapini | Ena pot (`surface=dirt`), brez vozlišč z oznakami in brez ovir. | nič |
| ujarras | Cesta 224 brez znakov, prehodov in robnikov; prečkanji tirov sta ~500 m severno od proge. | nič |
| tianmen | Cesta Y104 brez `kerb` in `sidewalk`; en prehod za pešce ~11,4 km od vrha (spodnji del ceste, proga ima zgornjih ~4,8 km); brez ovir (`barrier`). | nič |

## Kaj bi še izboljšal (za prehod s finimi detajli)
- Barva smernikov po državah (Španija, Bosna in Hercegovina, Fidži, Samoa): brez vira ostane videz gradnika prelaza; ob viru dodaj `World.obcestje.SLOG`.
- Seul: korejski znak za prehod za pešce (modra tabla s pešci), če se odločitev »brez znakov« spremeni; modul ima samo evropsko obliko.
- Trebević (naselje Dolovi): robniki, če OSM dobi `sidewalk` ali `kerb` na poteh proge.
- Tianmen: kamnite ograje in table v ovinkih po javnih virih, če jih kdo potrdi (OSM 8. 12. 2026 jih nima).
