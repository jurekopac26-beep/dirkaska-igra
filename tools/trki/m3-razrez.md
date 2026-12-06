# Trki M3 »Okvare«: razrez

Izhodišče: zbirna veja `trki/realizem` (`2cb68294`), osnova `655544e1` (`main`); veja `trki/m3-okvare` izhaja iz `trki/m1-jedro` (#1391). M3 prinese vleko in tresenje krmila po trku, pregrevanje motorja (P2), pravilo koles za vse modele (K), razbitino počez na cesti (F3) in simetrično udrtino ob ograji (P3). Videz teh okvar (dim motorja, zvito kolo, izris udrtine) ostane stopnji M2.

## Jedro (dopolni glavna seja)

Razrez `js/core.js` in testov Node dopolni glavna seja iz poročila o jedru. Obseg po `tools/trki/m1-razrez.md` (vrstice »zunaj (M3)«):

| Lastnost | Identifikatorji |
|---|---|
| Vleka in tresenje krmila po trku | `TX.pull`, `dmgSteer`, `_aiS`, `XR.net`, `c.xd`, `c.noPull` |
| P2 motor (pregrevanje) | `ENG`, `engStep`, `engK`, `c.eng` |
| K · odpadlo kolo, goreča guma | `partOf`, `wheelEntry`, `OLD_WH`; pogoji `dmgMode` v `ktGrip`, `aeroK`, `wheelRule` |
| F3 razbitina, avto počez na cesti | `aiHazard`, `HZ`, `_hzGo`, `c.aiHz`, `retireBlocked`, trda zavora razbitine |
| P3 simetrična udrtina ob ograji | `tch`, `u0x`, `u0z`, `u0w` |

## Vmesnik po datotekah

- `js/game.js` (26 vrstic dodanih, 11 odstranjenih): `DEF` (`wheelOver: 1`, `pullAll: 1`; `xHandle` ni več) in normalizacija obeh; `xPhys(net)` (v spletni dirki `{ net: 1 }`, sicer brez `handle`); `testOf` (`pull: +S.pullAll ? null : 0`); seznam `num`; obvestilo »Odpadlo kolo: izbira velja od naslednje dirke.«; `demoMake` (`c.noPull = 1`: dirka za meniji brez vleke); `newRace` (`wheelRule` samo z `+S.wheelOver`); `engHUD(P)` in njegov klic v zanki HUD; `gameOver` (besedilo za motor pri `wreck.rule.why === 'engine'`, `Tester.konec('odstop', …)`); komentar `fitSegs`.
- **Enkratni preklop `tdgp-defaults-v8`** (takoj za v6): enkrat nastavi `S.wheelOver = 1`. Žeton v6 je porabil M1 (`crV`, `debris`), v7 ima na zbirni veji »Podrobnosti poškodb« (`dmgDet`, M2) in ostane prost zanjo. Žeton v8 sejeta tudi `tests/browser/lib.mjs` in `tools/menu-corner.mjs` (ta zdaj še v6), da test s `wheelOver: 0` izbiro obdrži.
- `index.html`: vrstici »Odpadlo kolo« (`wheelOver`: Konec dirke / Dirka teče naprej) in »Vleka krmila po trku« (`pullAll`: Vsi avti / Samo moj avto) med `debris` in `crTf`; vrstice Preizkusa »Razbijanje: poškodbe vplivajo na vožnjo« (`xHandle`) ni več.
- `js/lang.js`: prevodi obeh vrstic in obvestila, »MOTOR JE UGASNIL«, besedili o preluknjanem hladilniku, konec igre za motor; prevodov vrstice `xHandle` ni več.
- `tools/obremenitev.mjs`, `tests/browser/perf.test.mjs`: `pullAll: 0`, da merita isti prizor kot referenca `tests/golden/perf.json` (ni osvežena).
- `docs/igra.md`: vrstici v tabeli »Gumbi trkov v Nastavitvah«, alineje o vleki, odpadlem kolesu in pregrevanju, dopolnila pri »Gume vsaka zase« in »Razpadanje vozil«.
- Brez sprememb: `css/style.css` (dolgi izbiri vrstice Odpadlo kolo prelomi obstoječi `fitSegs`), `js/comm.js` (`engineHot` že obstaja), `README.md`, `docs/trki-realizem.md` (tabele stanja po stopnjah nima; na veji je od M1, dvom 7), `docs/realizem/paket-p.md`.

**Za igralca:** vleka zmečkanega sprednjega vogala je bila v M1 za stikalom Preizkusa (`xHandle`, privzeto Izklop); od M3 velja pri Poškodbe Vklop sama, privzeto za vse avte (tudi tekmece, policijo in samodejnega voznika), z izbiro Samo moj avto samo za krmilo, ki ga drži človek. Pri Samo videz (privzeto) in Izklop, v dirki s prijateljem in v dirki za meniji vleke ni. Odpadlo kolo ostane privzeto Konec dirke; motor, ki se pregreje, dirko konča enako (»MOTOR SE PREGREVA«, »MOTOR JE UGASNIL«, KONEC IGRE).

## Posegi v `js/render.js`

En poseg, K.3 (starejšemu modelu brez delov odpade sprednje kolo): 26 vrstic dodanih, 3 zamenjane, vse dobesedno z zbirne veje. Brez njega jedro kolo odtrga in dirko konča, izris pa kolo še riše in kos na cesti je neviden. Golo pesto je en klic risanja več na odpadlo kolo (skupna geometrija `oldHubGeo`).

| Funkcija | Vrstice | Kaj |
|---|---|---|
| `sharedCarRes` | 4909 | v množico skupnih geometrij še `oldHubCache` |
| `updateParts` | 7404–7406 | bere `c.wreck.wl` in `c.wreck.fix`: `oldWheelOff`, po popravilu `kitRefit` |
| `oldWheelOff`, `oldHubCache`, `oldHubGeo` (novo) | 7664–7679 | skrije kolo, na njegovo mesto golo pesto, drobci |
| `syncPiece` | 7801–7804 | kos `wheelFL` / `wheelFR` avta brez delov: mreža kolesa |
| `emitFx` | 9965, 9967 | iskre golega pesta med vožnjo tudi za avto brez delov (del K.3 po zasnovi zbirne veje; igra teče tudi brez tega kosa, pesto potem ne iskri) |

Ni preneseno, čeprav bere stanje M3 (vse M2, razen kjer piše drugače): `wheelBend` / `v.bend` / `wheelPose` in `kitSag` z `bd` (zvito kolo P3), `xEngF` / `v.xEF` (dim motorja P2), izris udrtine P3 (`c.cd`, `c.net`), `hubG` (P4.4), `xLampCrack`, `poseFit`, `Core.fxKOf`; `oldAjar` (M4, v `updateParts` tik pred blokom K.3).

## Brskalniški testi

- Preneseni deli M3: `nova` (vrstici, shranjene vrednosti, obvestilo, novi in obstoječi igralec z v8), `wheels` (starejši model: sprednje kolo, KONEC IGRE), `crash` (`XR` z `net`), `cars-ui`, `memory`, `repair`, `fleet` (`wheelOver: 0`, kjer test vozi naprej brez kolesa), `tester`, `lang`, `perf`, `lib`.
- Ni preneseno: `poskodbe.test.mjs` (nov na zbirni veji, v celoti videz M2), `sled-zapah`, `gfx`, `kit`, `kolibri` (M2 ali M4); v `fleet` preverba zvitega kolesa (`refitOk`, M2) in vrata (M4); v `crash` P5, P6 in vrata.
- Stanje 6. 12. 2026 (vmesnik, pred koncem dela na jedru): vse spremenjene datoteke prestanejo `node --check`; `node tools/stamp.js --check` v redu (588 povezav); `tests/lang.test.js` 21/21, `tests/imena.test.js` 8/8, `tests/viri.test.js` 8/8, `tests/ocena.test.js` 25/25. Spremenjeni brskalniški testi: ni pognano, čaka jedro. `tests/browser/menu.test.mjs`: ni pognano (vrstic Nastavitev ne bere, samo odpre zaslon; okoli 23 min).
- Enkratni ogled v brskalniku (46 s, brez napak strani; ni test): vrstici v slovenščini in angleščini, `pullAll` → `Core.TX.pull`, preklop v8, dirka Jezero s pravilom koles za vseh 68 modelov, novi meni odpre Nastavitve.

## API in stanje za naslednji stopnji (M2, M4)

- Nastavitve: `S.wheelOver` (1 Konec dirke, 0 Dirka teče naprej; od naslednje dirke prek `wheelRule` v `newRace`), `S.pullAll` (1 Vsi avti, 0 Samo moj avto; takoj prek `testOf` → `Core.setTest({ pull })`, `null` = vsi). V spletni dirki `Core.setCrash({ net: 1 })` in `testOf` vrne `{}`.
- M2 pri `xPhys` doda samo `glass: 1` (zdaj `glass: +S.xGlass`) in v `tests/browser/crash.test.mjs` pričakuje `"glass":1`; žeton v7 (`dmgDet`) doda v `js/game.js` med v6 in v8, v `tests/browser/lib.mjs` in `tools/menu-corner.mjs`.
- HUD: `c.eng.ev` (`'hot'`, `'dead'`) prebere in izprazni `engHUD`; konec dirke zaradi motorja je `wreck.rule.over` z `why: 'engine'`.
- Izris: `c.wreck.wl` (bit na kolo; starejši model samo sprednji dve), `c.wreck.fix` → `v.wheelFix`, `v.wheelOff[k]`, `v.hubs[k]`. M2 naj na ta polja obesi zvito kolo in dim motorja, M4 `oldAjar`; blok K.3 v `updateParts` ostane pred njimi.
- Naslov vrstice »Odpadlo kolo« že omenja zvita kolesa pri Samo videz; izris pride z M2 (`docs/igra.md` to pove izrecno).

## Odprti dvomi

1. Poseg v `js/render.js` (K.3, šest mest) presega cilj »nič posegov«. Kos `emitFx` za delovanje ni nujen; M2 tik ob njem doda `Core.fxKOf` in `hubG`, zato je tam mogoč sosednji spor. Ali kos `emitFx` ostane v M3?
2. Žeton v8 kaj spremeni samo profilu s shranjenim `wheelOver: 0` (mogoče le iz predogleda zbirne veje; pred M3 vrstice ni bilo), drugim samo zapiše žeton. Uvoz profila (`js/game.js`, žetoni v2–v4) ga ne seje.
3. `Tester.konec('odstop', …)` ob KONEC IGRE (`0e94897a`) je prenesen s kolesom in motorjem; potrditev.
4. Pregrevanje motorja velja samo za igralčev avto s pravilom koles (jedro: `W.rule`); z »Odpadlo kolo: Dirka teče naprej« ga ni. Ali je to namen?
5. Številke v komentarju `tests/browser/perf.test.mjs` (910 in 885 tisoč oglišč, 902 in 860 tisoč) so meritve zbirne veje, na tej veji niso ponovljene.
6. `docs/realizem/paket-p.md` zbirne veje ima »Zasnovo izvedbe« (123 vrstic več) z razdelkom »K · Odpadlo kolo« (točke 1–7); komentarji M3 se nanje sklicujejo (K.3, K.5), ta veja ga nima. Kdaj se prenese?
7. O-1-8 (`85fd8b02`, `4928d000`, `2b592e50`) in O-1-21 (`c877794b`, `32b5dd88`) nista prenesena; kam sodita? `docs/trki-realizem.md` (na veji od M1) ju že opisuje (»Krog 1. 12. 2026«, »Krog 2. 12. 2026«, vrstica »Škoda ob trku« s `KNOCK_K`), v `js/` pa `KNOCK_K` ni.
8. `c.noPull` dobijo avti dirke za meniji po konstruktorju (`demoMake` v `js/game.js`); v seznamu ključev konstruktorja `Car` ga ni (enako na zbirni veji). Pravilo `tests/oblika-avta.test.js` pravi, da ključ sodi v seznam. Ali se doda v jedru?
