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

## Kaj bi še izboljšal (za prehod s finimi detajli)
- Barva smernikov po državah (Španija, Bosna in Hercegovina, Fidži, Samoa): brez vira ostane videz gradnika prelaza; ob viru dodaj `World.obcestje.SLOG`.
- Seul: korejski znak za prehod za pešce (modra tabla s pešci), če se odločitev »brez znakov« spremeni; modul ima samo evropsko obliko.
- Trebević (naselje Dolovi): robniki, če OSM dobi `sidewalk` ali `kerb` na poteh proge.
- Tianmen: kamnite ograje in table v ovinkih po javnih virih, če jih kdo potrdi.
