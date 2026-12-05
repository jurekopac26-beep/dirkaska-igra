# Neuporabljena koda in datoteke (5. 12. 2026)

Samo poročilo, nič ni izbrisano. Pregledani `js/`, `tools/`, `tests/`, `assets/`. Zanesljivost: **gotovo** (preverjeno z iskanjem po vseh poteh nalaganja), **verjetno** (nobene vidne uporabe, a možen dinamičen dostop), **dvomljivo** (ročno orodje ali podatek, ki ga bere skripta iz drugega mesta).

## Kako je bilo preverjeno
- `js/`: vsaka od 510 datotek je v `index.html` kot `<script src>`, `data-lazy` ali `data-tema` (`js/nalozi-podatke.js`). **Nobena datoteka v `js/` ni osirotela.** Proge (`js/tracks/<id>.js`, 115) in `world-*.js` (221) se nalagajo po imenu in so vse upoštevane kot uporabljene, tudi zamrznjene (`test: true`, `pending: true`).
- Izvoženi člani: za vsak `return { ... }` v modulih iskano `Modul.ime`, `ime:` v lastni datoteki in nizi `'ime'`.
- `tests/`: primerjava z `tests/run.js` (seznami `node`, `fleet`, `PO_PROGAH`), `package.json` in `.github/workflows/`.
- `tools/`: iskanje imena datoteke v kodi, `package.json` in delovnih tokovih (docs ne štejejo kot uporaba, so le podatek o dokumentiranosti).
- `assets/`: ujemanje s potmi v kodi in s sestavljenimi imeni (glej spodaj).

## A. Testi, ki niso v `tests/run.js` ali delovnih tokovih
| Datoteka | Ocena | Opomba |
|---|---|---|
| `tests/harju.test.js` | verjetno | proga `harju` ima test v kodi, a ni na seznamu `node`; v glavi piše, da test ostane |
| `tests/nring.test.js` | verjetno | enako, proga `nring` |
| `tests/rbring.test.js` | verjetno | enako, proga `rbring` |
| `tests/tapini.test.js` | verjetno | enako, proga `tapini` |
| `tests/spa.test.js` | verjetno | omenjen samo v komentarju v `run.js` (vrstica ~111), ni na seznamu |
| `tests/browser/programi-start.test.mjs` | verjetno | brez uvrstitve |
| `tests/browser/realizem3.test.mjs` | verjetno | brez uvrstitve |

Pri petih progah gre verjetno za pozabljeno uvrstitev, ne za mrtvo kodo; testi se dajo zagnati ročno (`node tests/<ime>.test.js`). Ni jasno, ali so zavestno izpuščeni, zato jih ne gre brisati.

## B. Neuporabljene lokalne funkcije in konstante (verjetno, 16 + 1)
Definirane, a v isti datoteki brez enega samega klica:
- `js/garage3d.js`: `rigTail` (2983), `arcSlab` (3016), `polySlab` (3266), `drwAt` (4000), `bgDone` (7687)
- `js/newmap.js`: `ringMark` (1728), `stationBox` (1730), `homeRoad` (2085), `grassT` (2229), `yArmsAt` (3192)
- `js/world-hotham.js`: `hoAtlas3` (133) — zamrznjena proga (`hotham`), **ne spreminjati**
- `js/world-ljudje.js`: `wayClear` (1150)
- `js/world-troisrivieres.js`: `asphV` (160) — zamrznjena proga (`troisrivieres`), **ne spreminjati**
- `js/world.js`: `lakeFO` (1055), `sNear` (1918)
- `tests/browser/napake-seznami.test.mjs`: `bigState` (135)
- `js/core.js:5123`: konstanta `TF_PED` (komentar »a person«, 75 kg)

Ocena **verjetno**, ne gotovo: pri funkcijah, ki jih vsebuje večja predloga ali ki se kličejo prek nizov, bi bilo treba pogledati še `git log -S`. Funkcije v zamrznjenih progah ne brisati.

## C. Izvoženi člani modulov brez zunanje uporabe (verjetno)
Člani v `return { ... }`, ki jih nobena druga datoteka ne uporablja, in ki jih lastna datoteka uporablja le v izvozu (0 notranjih uporab, brez niza z imenom):
- `Comm.recReady` (`js/comm.js`)
- `Garage3D.shifted`, `Garage3D.bayOn`, `Garage3D.bayCamOn` (`js/garage3d.js`)
- `Napake.barve` (`js/napake.js`)
- `NVBoat.plan0` (`js/nvboat.js`)
- `Render.garageShared` (`js/render.js`)

Pregledanih 57 kandidatov za module Comm, Core, Garage3D, Lestvica, Missions, Napake, Net, NVBase, NVBoat, NVEdge, NVHeli, NVMenu, NVPark, NVRide, NVSchool, NVSite, Render, Shramba. Drugi izvozi so uporabljeni tudi samo v lastni datoteki (npr. `Core.BB`, `Core.KT`); to ni mrtva koda, le nepotreben izvoz.
Ocena: **verjetno** (testi in mini-orodja lahko dostopajo prek `window.Modul`, to je bilo iskano; ročni dostop iz konzole ali pozneje dodanih sej ni izključen).

## D. `tools/` brez sklica v kodi (dvomljivo)
Nobena koda ali delovni tok jih ne omenja po imenu; vsi so opisani vsaj v enem dokumentu v `docs/`:
- `tools/crash.mjs` (`docs/promet-avti.md`)
- `tools/deli-odtis.js` (`docs/avti-kolibri.md`, `docs/deli.md`)
- `tools/gneca-korak.js` (`docs/zatikanje-start.md`)
- `tools/izletna-cona.js` (`docs/proge-pregled.md`, `docs/proge/balea.md`)
- `tools/nalaganje-telefon.mjs` (`docs/nalaganje-telefon.md`)
- `tools/zvoki-posnetki.mjs` (`docs/kazalo.md`, `docs/zvoki-okolja.md`)
- `tools/pregled-70-prog.js` (`docs/pregled-70-prog.md`; cilj 1.0 je zdaj posodobitev obstoječih prog, zato morda zastarelo)
- `tools/nova/races-nova.js`, `tools/nova/ts2.js` (`docs/nova-fizika-meritve.md`, `docs/kazalo.md`)

Podatkovne datoteke brez neposrednega sklica: `tools/{canaries,chamarel,hafit,kanaba,koror,kudowa,savusavu,trebevic,vaoala}/<ime>.json`, `tools/obcestje/kagerod.data.json`, `tools/obcestje/osmlib.py`. **Niso mrtve**: berejo jih `tools/obcestje/gen.py` in `tools/obcestje/README.md` prek sestavljene poti. Ocena: uporabljeno.

Vsa preostala orodja (~475 datotek) imajo vsaj en sklic. Orodja so ročna po zasnovi (OSM/DEM pridobivanje), zato **ni ocene »gotovo«** za nobeno.

## E. `assets/`
Vse datoteke imajo uporabo; **nobena ni gotovo osirotela**.
- `assets/maps/` (476): `corner-<id>.webp/.webm` se gradi v `js/menu.js` iz `window.MENU.corners` (76 id), `wide-<id>(-rain).webp` iz `MENU.wideMaps` (42 id), poleg tega `top-`, `fly-`, `heli-<id>.json`. Statično iskanje je označilo 52 datotek (npr. `corner-chamarel`, `wide-spa`), a **ob primerjavi z `MENU.corners` in `MENU.wideMaps` ni nobene brez zapisa**: vse so v seznamih.
- `assets/tracks/` (228): vsak id ima `js/tracks/<id>.js`.
- `assets/geo/` (191): `earth*.webp` v `menu-zemlja.js`, `journey.js`; 24 `l1-*.webp` ustreza 24 imenom v kodi.
- `assets/music/` (18): 17 držav v poljih `music` v kodi in `rotor.mp3` v `menu.js`.
- `assets/cars/img/` (48): `<id>-<n>.webp`, ime se gradi v `menu.js` (`carImg`); ids formula, kaze, pico, rally, strega, vortex so v `core.js`.
- `assets/flags/` (75), `assets/menu/` (6), `assets/landmarks/` (14): uporabljeni (zastave po državi, `menu.js`, `World.znamenitost` za `.glb`).

Opozorilo: ujemanje je po imenu. Ali je vsaka slika res prikazana (npr. `corner-*` za zamrznjeno progo), ni preverjeno; poizvedba po vsebini slik ni bila narejena.

## Povzetek
- Gotovo: ničesar za brisanje (poročilo je opozorilno).
- Verjetno: 7 neuvrščenih testov (A), 16 lokalnih funkcij in 1 konstanta (B), 7 izvozov (C).
- Dvomljivo: 9 ročnih orodij v `tools/` (D).
- Pasti: zamrznjene proge (`hotham`, `troisrivieres`) ne spreminjati; proge in `world-*.js` se nalagajo po imenu; asset imena se gradijo dinamično.
