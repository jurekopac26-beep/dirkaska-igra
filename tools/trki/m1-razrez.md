# Trki M1 »Jedro trkov«: razrez `js/core.js`

Izhodišče: zbirna veja `trki/realizem` (`2cb68294`), osnova `655544e1` (`main`). Jedro M1 ima 9830 vrstic (`main` 9438, veja 9993). Vse, kar je zunaj, se v jedru vede natanko kot na `main`.

## Lastnosti veje v `js/core.js`

| Lastnost | Kam | Identifikatorji |
|---|---|---|
| Različica trkov 6 »Realistična« | V M1 | `KV_IDS[6] = 'real'`, vrstica `real` v `KV`, `KR`, `krOn(c)` (ne velja za `c.ck`, `c.tl`, `c.inPit`); `KV_DEF` ostane `'sim'` |
| Avto ob avto | V M1 | `kCollide` (varovalo energije), `kTake(…, kMin)`, `kTakeR`, `kGripR`, `kTurnR`, `kSlideR`, `_kg` |
| Ograje in zidovi (odboj togega telesa) | V M1 | `wallR`, `wallRoom`, `wallCollide` (`touch`, vrstni red vogalov `mir`) |
| Predmeti ob cesti po masi (stožec, guma, bala) | V M1 | `propPush`, `propFeel`, `propCarHit`, `breakProp` (`_bks`) |
| Promet in pešci po masah | V M1 | `_hitVehR`, `_rbV`, `_runBikeR`, `_hitPedR`, `TF_HEAVY`, `TF_FAST`, `TF_PED`, `TX.tf` |
| Odpadli deli na cesti (v vseh različicah, ne za `KR`) | V M1 | `DEB`, `_dFar`, `_dPen`, `stepDebris`, `debrisHit`, `d.by`, `d.byT`, `d.roll`, `d.wh`, `TX.deb` |
| P4 sledi barve | zunaj (M2) | `fxSrc`, `_fxK`, `fxKOf`, `fxKFrom` |
| P5 steklo | zunaj (M2) | `GLASS.mu` in pogoj `dmgMode === 2` pri `glassK` (ostane kot na `main`) |
| Prah ob zidu, P1, P6 | zunaj (M2) | v jedru nič; `world.barKind` bere samo `js/render.js` |
| Vleka in tresenje krmila po trku | zunaj (M3) | `TX.pull`, `dmgSteer`, `_aiS`, `XR.net`, `c.xd`, `noPull` |
| P2 motor (pregrevanje) | zunaj (M3) | `ENG`, `engStep`, `engK`, `c.eng` |
| K · Odpadlo kolo, goreča guma | zunaj (M3) | `partOf`, `wheelEntry`, `OLD_WH`; pogoji `dmgMode` v `ktGrip`, `aeroK`, `wheelRule` |
| Razbitina, avto počez na cesti (F3) | zunaj (M3) | `aiHazard`, `HZ`, `_hzGo`, `c.aiHz`, `retireBlocked`, trda zavora razbitine |
| P3 simetrična udrtina ob ograji | zunaj (M3) | `tch`, `u0x`, `u0z`, `u0w` |
| Vrata, pokrov, prtljažnik | zunaj (M4) | v jedru nič svojega |
| Cilj odprte ceste | zunaj (brez mejnika) | `c.parkS` (`708ebe4a`); `finishOrder` po `finishTime` (`1958b215`) |
| Ostalo, nedejavno | / | nič: nobena zunanja lastnost ni ostala v jedru |

## Testi (node)

- `tests/trki.test.js`: različica veje, 63 preverjanj (42 za Realistično). Izrezano: spletna dirka prek `testOf` (`js/game.js`), »Nastavitve« (`js/game.js`, `index.html`), `fxK` / `fxSrc` (M2), `aiHazard` (M3).
- `tests/golden/trki.json`: nova referenca (150 vnosov), zapisana z `node tests/trki.test.js --update` na jedru M1 (vejina se z M1 ne ujema).
- `tests/odpadli-deli.test.js`: cel z veje (49 preverjanj). `tests/aipits.test.js`, `tests/redflag.test.js`: cela z veje.
- `tests/debris.test.js`: z veje samo blok F4; preverjanja stekla (P5) ostanejo kot na `main`.
- `tests/run.js` (seznam in povezava `js/core.js` → `debris`, `odpadli-deli`), `tests/shards.test.js` (pričakovani seznam), `tests/README.md` (vrstici `trki` in `odpadli-deli`, odstavek o `golden/trki.json`).
- Na novo zapisani z dokumentiranima ukazoma, nič na roko: `tests/golden/sim.json` (`node tests/golden.test.js --update`) in `tests/golden/races.json` (`node tests/races.test.js --update`).
- Ni prineseno: `poskodbe`, `vleka-privzeta` (M3); vejine spremembe v `knock`, `kit`, `wheels`, `fleet`, `pits`, `police`, `lod`, `montreal`, `kolibri-tyres`, `cilj-odprte-ceste`, `lib/sim.js` (vse M2–M4 ali cilj odprte ceste); `hotham`, `baldy` (zamrznjeni progi); `tests/browser/`.
- Nedotaknjeno: `tests/golden/perf.json`, `world.json`, `testne-proge.json`.

## API jedra za naslednjo stopnjo (`js/game.js`, `js/render.js`)

- `Core.setTest({ cv, deb, tf })`: `cv` 6 = Realistična (igra pošlje `cv: +S.crV + 1`, `crV` 5); `deb` 0 = odpadli deli Izklop (`null` = Vklop, igra: `+S.debris ? null : 0`); `tf` `null` po masah, 1 tovornjak izbit od 120 km/h, 2 stari dotik (igra: `+S.crTf || null`). V spletni dirki `testOf` vrne `{}`; `pull` pride z M3.
- Jedro izvaža na novo samo `Core.DEB`; `Core.TX`, `Core.KV`, `Core.KV_IDS`, `Core.setTest` so že na `main`.
- `js/game.js`, `index.html`, `js/lang.js`: šesta možnost »Realistična« pri `crV`, vrstici `debris` in `crTf` (zatemnjena, če ni Realistična), enkratni preklop `tdgp-defaults-v6` brez `wheelOver` in `pullAll`.
- `js/render.js`: za M1 nič novega. Odpadle dele riše iz polj, ki jih že bere (`d.x`, `d.y`, `d.z`, `d.rx`, `d.yaw`, `d.rz`, `d.dead`, `d.rest`, `d.ground`, `d.part`, `d.car`); novih `d.by`, `d.byT`, `d.roll`, `d.wh` ne potrebuje.
- V jedru M1 ni: `Core.fxKOf`, `Core.fxSrc`, `Core.partOf`, `Core.aiHazard`, `XR.net`, `TX.pull`, `c.eng`, `c.xd`. Vejin `js/render.js` kliče `Core.fxKOf` (M2).
- Z naslednjo stopnjo se vrnejo izrezani bloki `trki.test.js`, ki berejo `js/game.js` in `index.html`, ter povezava `js/game.js` → `trki.test.js` v `tests/run.js`.

## Stanje 4. 12. 2026 (po spoju `main` `ae956a9f`)

- Stopnje M1 so narejene vse tri: jedro in Node testi (`ccdd6e72`, `c0da2d36`), Nastavitve in pavza (`4ce07abe`), dokumenti (`ce081e87`); `barKind` po progah (`61612f3f`).
- Spoj `main` (#862, stranske ceste): `world.barKind` na ustju stranske ceste vrne −1, ker je ograja tam odprta (`World.cesta.stranske`, `rez` bit 1; ovoj v 16 graditeljih prog), v Livornu 0 za jekleno odbojno ograjo, ki je na `main` zamenjala zid (`kindAt`). Preverjanje: `node tools/trki/barkind.mjs` (vse prave proge v brskalniku).
- `barKind` ima 71 od 77 pravih prog (vrednosti −1 do 4, nobene napačne). Nima ga 6 prog: Mapileng in Tatev iz `js/world-kratke.js` ter štiri zamrznjene (`pending: true`: Medvode, Marrakesh, London, Dades), ki se ne spreminjajo; enako na zbirni veji. Izris prahu ob zidu (M2) to dopušča (`world.barKind &&`); za Mapileng in Tatev naj ga doda M2, ki ga prvi bere.
- `js/core.js` po spoju je `main` + spremembe M1 (primerjava razlik brez odstopanj). Testi `slip` (7/7) in `medvode` (44/44) so na spojenem drevesu zeleni.
- Za M3: enkratni preklop `tdgp-defaults-v6` je porabljen z M1 (privzeto Realistično), `wheelOver` potrebuje svojega; `tools/menu-corner.mjs` žetona `tdgp-defaults-v6` nima.

## Odprti dvomi

1. `tests/hotham.test.js` (zamrznjena proga) z jedrom M1 in semenom pregona 11 pade v 1 od 25 preverjanj (samo celoten krog, ne `test:related`); enako po spoju `main` `ae956a9f` (4. 12. 2026: seme 11 ujet po 163 s, s semenom 29 vseh 25). Z vejinim semenom 29 je zelen; dovoljenje `trki-hotham-seme` (13. 11. 2026) je bilo dano za zbirno vejo. Za M1 je potreben nov izrecni »da« za `--dovoli`.
2. Odpadli deli niso vezani na `cv`, zato premaknejo reference vseh različic: `sim.json` 331 od 539 prizorov (vseh 308 trčnih, 8 dirk, 15 demo), `races.json` 86 od 385 dirk (po spoju `main` `ae956a9f`; pred njim 87), vse dirke končane. Dve dirki sta zunaj tolerance stare reference: `mombasa/cs` reševanja 0 → 2, `trebevic/cs/formula` vrtenja 2 → 5. Brez odpadlih delov je M1 enak `main` (539/539, `hotham` zelen, `trki` cv 1–5 enaki). Ali odpadli deli ostanejo v M1 ali gredo v svoj PR?
3. Popravka cilja odprte ceste (`708ebe4a`, `1958b215`) nista v nobenem mejniku in sta izpuščena. Kam sodita?
4. Zavora razbitine F3 (`retireBlocked`) je ostala v M3, čeprav dopolnjuje to, da razbitine lastni deli ne zavirajo več (M1).
5. P3 simetrična udrtina ob ograji je ostala v M3, `GLASS.mu` (oprijem na steklu) v M2: potrditev razvrstitve.
6. Rešeno s stopnjo dokumentov (`ce081e87`): `docs/trki-realizem.md` je na veji cel z zbirne veje.
