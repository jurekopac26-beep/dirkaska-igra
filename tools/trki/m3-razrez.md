# Trki M3 »Okvare«: razrez

Izhodišče: zbirna veja `trki/realizem` (`2cb68294`), osnova `655544e1` (`main`); veja `trki/m3-okvare` izhaja iz `trki/m1-jedro` (#1391). M3 prinese vleko in tresenje krmila po trku, pregrevanje motorja (P2), pravilo koles za vse modele (K), razbitino počez na cesti (F3) in simetrično udrtino ob ograji (P3). Videz teh okvar (dim motorja, zvito kolo, izris udrtine) ostane stopnji M2.

## Jedro

`js/core.js` proti `trki/m1-jedro` (`5544689`): 208 vrstic dodanih, 42 odstranjenih (stanje 8. 12. 2026). Obseg po `tools/trki/m1-razrez.md` (vrstice »zunaj (M3)«):

| Lastnost | Identifikatorji | Kako |
|---|---|---|
| Vleka in tresenje krmila po trku | `TX.pull`, `dmgSteer` (2611), `_aiS`, `XR.net`, `c.xd`, `c.noPull` | `dmgSteer` se prišteje krmilu v obeh fizikah (3310, 3555); vrne 0, če `c.dmgMode !== 2`, v spletni dirki (`XR.net`), pri enako zmečkanih sprednjih vogalih (`cd[0] === cd[1]`) in za krmilo, ki ga ne drži človek, pri `TX.pull === 0` ali `c.noPull`. Velja v vseh različicah trkov. |
| P2 motor (pregrevanje) | `ENG` (3836), `engStep` (3837), `engK`, `c.eng` | `engStep` teče iz koraka dirke (9688) samo za avto s pravilom koles (`wreck.rule`); `c.eng` nastane šele ob preluknjanem hladilniku, `engK` zmanjša moč (3343, 3588) samo, kadar `c.eng` obstaja; ugasel motor konča dirko v `_wreckStep` (`rule.why = 'engine'`). |
| K · odpadlo kolo za vse modele | `partOf` (4055), `wheelEntry` (4050), `OLD_WH` | starejši model brez delov dobi vnosa sprednjih koles (`OLD_WH`), zato pravilo koles velja za vseh 68 modelov; odtrgano kolo = konec dirke. |
| F3 razbitina, avto počez na cesti | `HZ` (5203), `aiHazard` (5204), `_hzGo`, `c.aiHz`, `retireBlocked` (7345), trda zavora razbitine (7336) | samo Realistična: samodejni voznik avto počez ali razbitino pred sabo obvozi ali pred njo zavre; `c.aiHz` se nastavi in briše v `aiControl` (5302), `rescue` avto, ki stoji tik za oviro, postavi na stran, kjer vodi pot mimo nje (`hz.off`). |
| P3 simetrična udrtina ob ograji | `tch`, `u0x`, `u0z`, `u0w` | v dotiku z ograjo (blok P3 okoli 4600). |

Nepoškodovana vožnja: vsak od teh kosov se pred prvim dotikom vrne brez računa (`dmgSteer` 0, `engStep` in `engK` brez `c.eng`, `aiHazard` brez ovire). Dokaz je `tests/neposkodovan.test.js`: 15 prizorov brez dotika (sam na cesti in v polju 6 do 12 avtov do sekunde pred prvim dotikom; Poškodbe Vklop s pravilom koles, Samo videz, Izklop; Realistična in Simulacija; suho in dež), odtisi `tests/odtisi/neposkodovan-m1.json` so izračunani iz jedra `trki/m1-jedro` (`--odtisi <mapa>`), ne iz M3; 34/34. Sneg, postanek v boksih in prikolica v odtisih niso zajeti.

Stanje, ki se ponastavi: `repairCar` (`c.xd = null`, `c.eng = null`), `_mend`, nov `Race` (konstruktor `Car`). Ključi `aiHz`, `eng`, `noPull`, `xd` so od 8. 12. v seznamu konstruktorja (`tests/oblika-avta.test.js` 12/12; odtisov ne spremenijo, ker `stateLine` bere samo navadne vrednosti).

Popravki 8. 12. 2026 (pregled razlike):

- `rescue`: zastarel `c.aiHz` (avto, ki ga je vmes vozil človek ali je bil postavljen daleč stran) se zavrže, če ovira ni med 15 m za mestom reševanja in 60 m pred njim; prej je reševanje avto lahko postavilo na stran ceste po stari oviri.
- `_progressOpen` (dobesedno z zbirne veje, `1958b215`): avta, ki prečkata cilj odprte ceste v istem koraku, se uvrstita po času prečkanja; mesto za ciljem po `finishOrder`, ne po `c.finishPos`.
- `aiControl`, mesto za ciljem (dobesedno z zbirne veje, `708ebe4a`): avto, ki se pri svojem mestu ni mogel ustaviti, pelje do prvega prostega mesta in ne obstane v avtu, ki tam že stoji. Velja samo za avte za ciljno črto.

Testi Node proti M1: novi `neposkodovan`, `poskodbe`, `vleka-privzeta`; spremenjeni `baldy`, `cilj-odprte-ceste`, `fleet`, `knock`, `kolibri-tyres`, `lod`, `montreal`, `pits`, `police`, `redflag`, `shards`, `trki`, `wheels`, `tests/lib/sim.js`, `tests/run.js`. `cilj-odprte-ceste`, `redflag` in `baldy` so v celoti z zbirne veje (`2cb68294`). V `tests/lib/sim.js` so časi in smer trka (`CRASH_AT`, `CRASH_STEER`) za `envalira/formula`, `ella/lm`, `furka/lm`, `krasnahorka/rally` z zbirne veje: prizori spet dosežejo prag škode (0,4 do 1; 2 do 6 odpadlih delov).

Stanje testov Node 8. 12. 2026 (posamezno, po popravkih): `neposkodovan` 34/34, `poskodbe` 9/9, `vleka-privzeta` 43/43, `oblika-avta` 12/12, `shards` 16/16, `cilj-odprte-ceste` 7/7, `redflag` 21/21, `baldy` 23, `longyearbyen` 16, `fleet` 344, `flags` 12/12, `pits` 21, `wheels` 27/27, `knock` 13, `net-core` 23, `rivals-n` 7. Celoten krog Node pred popravki: 218 od 227.

Čakajo osvežitev referenc v Actions (`golden.yml`; lokalno se ne osvežuje):

| Test | Referenca | Izid | Zakaj |
|---|---|---|---|
| `golden.test.js` | `tests/golden/sim.json` | 423 od 539 prizorov spremenjenih | prizori z dotikom: poškodbe zdaj vplivajo na vožnjo (vleka, motor, kolo); do prvega dotika enaki |
| `odpadli-deli.test.js` | `tests/golden/sim.json` (`spa/race/cs`) | 47/49 | isti vzrok |
| `races.test.js` | `tests/golden/races.json` | 355 dirk | isti vzrok; pragova `trebevic/cs/car` (vrtenja 4, ref. 0; dotiki ograje 18, ref. 3) in `chamarel/cs/lm` (vrtenja 5, ref. 0) |
| `trki.test.js` | `tests/golden/trki.json` | 1 od 74 preverb (80 prizorov v vseh šestih različicah) | vseh 80 novih odtisov je enakih referenci zbirne veje (`2cb68294`) |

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
- Stanje 8. 12. 2026 (po koncu dela na jedru, glava `395beb42`): posamezno pognani `tests/browser/wheels.test.mjs` 26/26, `tests/browser/nova.test.mjs` 42/42, `tests/browser/crash.test.mjs` 183/183, `tests/browser/memory.test.mjs` v redu (848 s). `npm run test:related` (124 testov) je bil na deljenem stroju prekinjen po 20 min (končani 4, brez padca) in ni ponovljen. Ni pognano: `perf`, `menu`, `fleet`, `cars-ui`, `repair`, `tester`, `lang` (brskalniški); zlata `tests/golden/perf.json` ni preverjena.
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
8. Rešeno 8. 12. 2026: `c.noPull` (in `aiHz`, `eng`, `xd`) so v seznamu ključev konstruktorja `Car`.
9. Rešeno 9. 12. 2026 (odločitev uporabnika `trki-m3-motor-0812b`, izbira 2): ugasel motor v pasu boksov. Avto se lahko prikotali do svojega boksa in je popravljen; če v pasu obstane pred boksom (pod 0,5 m/s), se dirka konča (`why: 'engine'`) 5 s po tem, ko obstane (`ENG.pit`, `_wreckStep` v `js/core.js`). Prej pravilo v pasu sploh ni teklo: dirka se je končala samo tam, kjer je avto po klancu zdrsnil nazaj iz pasu (Spa 46 s po tem, ko je obstal, Bathurst 17 s), na ravnem pasu (Montreal, Sepang, Sakhir, Lusail, Tuzla, Zandvoort, Štajerska) nikoli. Po popravku povsod 5,0 s po tem, ko obstane (merjeno na Spa, Štajerska, Montreal, Bathurst, Lusail, Pembrey, Tuzla, Kågeröd, Biķernieki). Na uvozu pred črto zidu boksov velja pravilo proge (takoj, ko obstane). Test: `tests/wheels.test.js`, točka 14.
10. Izmerjeno 8. 12. 2026 (`node tools/trki/m3-vleka-dirke.js <kos> <kosov>`: 216 suhih dirk Simulacije, vsaka z vleko za vse avte in s `pull: 0`): vleka vrtenj in dotikov ograje ne poveča (dogodki vrtenja 7 z vleko, 13 brez; pri več kot 12 m/s 3 in 6; dotiki ograje 202 in 204; reševanja 3 in 5; vsota časov zmagovalcev 34 573 s in 34 576 s; vsi avti v cilju). `trebevic/cs/car` in `chamarel/cs/lm` sta vsak en dogodek pri 3 do 8 m/s, ki ga števec testa šteje štirikrat (avto 9, avto 6 in igralčev): drugačen potek dirke, ne sistematična težava. Pregled pragov 8. 12. (isti dirki s `pull: 0`): vrtenja 0 in 0, dotiki ograje 3 (Trebević, z vleko 18, prag 13) in 12 (Chamarel, z vleko 16, prag 19), zmagovalca enaka (156,42 s in 157,83 s). Na Trebeviću je 5 ločenih dotikov igralčevega avta na samodejnem vozniku: po zgodnjem dotiku (škoda 0,30 namesto 0,15) pri 27 s zdrsne v šikano z bočnim kotom 0,65, ne upočasni (19 m/s, cilj 16,5) in zadene ograjo (škoda 0,65); nadaljnji štirje dotiki so posledica manjšega oprijema po pravilih M1. Vleka je tam 0,012 hoda krmila pri zasičenem krmilu, torej ne vzrok; napake v kodi M3 ni, rdeča sta samo proti referencam. Predlog: vleke ne omiliti, `races.json` osvežiti v Actions; čaka potrditev.
11. Popravka cilja odprte ceste (`1958b215`, `708ebe4a`) sta z zbirne veje prenesena v M3, ker ju testa `cilj-odprte-ceste` in `longyearbyen` z okvarami potrebujeta; nista okvari. Rešeno 9. 12. 2026 (odločitev uporabnika `trki-m3-cilj-0812b`, izbira 2): ostaneta v M3, brez dodatnega dela.
12. Izmerjeno 8. 12. 2026 (`node tools/trki/m3-razbitina-dirke.js <kos> <kosov>`, enako z `GAME_ROOT=<M1>`: 64 prog × 2 semeni, Realistična, 16 avtov; pri 20 s je vodilni avto uničen, obrnjen počez in pripet; merjenih 30 s, 1950 avtov za razbitino). M1 → M3: dotiki z razbitino 7501 → 5383; poškodovani avti 1805 → 926; vsota škode 1372,0 → 188,8; uničeni 1045 → 39; mimo razbitine 1626 → 1899; reševanja igralca 185 → 85; dirke z dotikom nad 15 m/s 95 → 72; dirke, kjer več kot 2 avta ne prideta mimo, 57 → 8 (ozke ceste: envalira/11, envalira/12, chamarel/12, kotor/11, trebevic/11, santoantao/12, ella/12, cusco/12). Nobena dirka ni na tej veji slabša za več kot 0,3 škode. Razbitina v igri sproži še varnostni avto, zato brskalniška slika zdaj/potem ni primerljiva; slike okvar dela `tools/trki/m3-slike.mjs`.
13. Odprto 9. 12. 2026 (rdeč `tests/testne-proge.test.js`): `395beb42` je v `tests/baldy.test.js` (zamrznjena proga) zamenjal semena policijskega bega 11–13 s 14–16. Sprememba datoteke zamrznjene proge je dovoljena samo na izrecno prošnjo uporabnika (`--dovoli baldy`). Brez nje (datoteka kot na `main`) je rdeč `tests/baldy.test.js`: s semeni 11–13 avtopilot na M3 ne pobegne nikoli (M1 in `main`: 2 od 3). Izmerjeno na 24 semenih (1–24, potek kot v testu): pobegi M1 14, M3 9, M3 s `pull: 0` 8, M3 s `setCrash({ net: 1 })` (P3 deljeni udarec in vleka izklopljena) 14, do zadnjega semena enako kot M1. Razlika je torej posledica trkov P3 (policijski avto ob dotiku enako poškoduje igralčev avto), ne fizike vožnje. Odločitev uporabnika: (a) `--dovoli baldy` za zamenjavo semen, (b) semena nazaj in test `baldy` pri policiji prilagoditi drugače, (c) P3 v načinu Policija izklopiti. Do odločitve veja ni zelena.

## Stanje testov 9. 12. 2026 (glava po združitvi `main` `fabb2e1`)

- Ozki krog `node tests/run.js --kratek pembrey,spa --files js/core.js,tests/wheels.test.js node` (39 testov, 247 s): 32 zelenih; `lestvica` 50/50 in `serpentine` 3/3 zelena (ponovljena posamezno s `PROGE=pembrey,spa`, ker sta bili v prvem klicu pomotoma navedeni testni progi). Posamezno: `wheels` 29/29 (z novo točko 14), `neposkodovan` 34/34, `pits` 21/21, `poskodbe`, `vleka-privzeta`, `oblika-avta` zeleni; `node tools/stamp.js --check` v redu.
- Rdeči samo proti referencam, ki čakajo `golden.yml`: `golden` (Pembrey in Spa 12 od 14 prizorov), `races` (9 dirk), `trki` 1 od 74, `odpadli-deli` 47/49.
- Rdeč zares: `testne-proge` (dvom 13).
