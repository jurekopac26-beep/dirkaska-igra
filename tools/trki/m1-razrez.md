# Trki M1 »Jedro trkov«: razrez `js/core.js`

Izhodišče: zbirna veja `trki/realizem` (`2cb68294`), osnova `655544e1` (`main`). Jedro M1 ima 9830 vrstic (`main` 9438, veja 9993). Vse, kar je zunaj, se v jedru vede natanko kot na `main`.

## Lastnosti veje v `js/core.js`

| Lastnost | Kam | Identifikatorji |
|---|---|---|
| Različica trkov 6 »Realistična« | V M1 | `KV_IDS[6] = 'real'`, vrstica `real` v `KV`, `KR`, `krOn(c)` (ne velja za `c.ck`; za `c.tl` in `c.inPit` velja prek stikal `KR_TL` in `KR_PIT`); `KV_DEF` ostane `'sim'` |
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
| Razbitina, avto počez na cesti (F3) | zunaj (M3) | `retireBlocked`, trda zavora razbitine; `aiHazard` je odstranjen (23. 12. 2026), velja `AIF` iz #1932 |
| P3 simetrična udrtina ob ograji | zunaj (M3) | `tch`, `u0x`, `u0z`, `u0w` |
| Vrata, pokrov, prtljažnik | zunaj (M4) | v jedru nič svojega |
| Cilj odprte ceste | zunaj (brez mejnika) | `c.parkS` (`708ebe4a`); `finishOrder` po `finishTime` (`1958b215`) |
| Ostalo, nedejavno | / | nič: nobena zunanja lastnost ni ostala v jedru |

## Testi (node)

- `tests/trki.test.js`: različica veje, 63 preverjanj (42 za Realistično). Izrezano: spletna dirka prek `testOf` (`js/game.js`), »Nastavitve« (`js/game.js`, `index.html`), `fxK` / `fxSrc` (M2), `aiHazard` (M3, odstranjen 23. 12. 2026).
- `tests/golden/trki.json`: nova referenca (150 vnosov), zapisana z `node tests/trki.test.js --update` na jedru M1 (vejina se z M1 ne ujema).
- `tests/odpadli-deli.test.js`: cel z veje (49 preverjanj). `tests/aipits.test.js`: cel z veje. `tests/redflag.test.js`: z veje samo premik nesreče s 60 na 75 s; števec prehitevanj pod rdečo zastavo ostane kot na `main` (5. 12. 2026, spodaj).
- `tests/debris.test.js`: z veje samo blok F4; preverjanja stekla (P5) ostanejo kot na `main`.
- `tests/run.js` (seznam in povezava `js/core.js` → `debris`, `odpadli-deli`), `tests/shards.test.js` (pričakovani seznam), `tests/README.md` (vrstici `trki` in `odpadli-deli`, odstavek o `golden/trki.json`).
- Na novo zapisani z dokumentiranima ukazoma, nič na roko: `tests/golden/sim.json` (`node tests/golden.test.js --update`) in `tests/golden/races.json` (`node tests/races.test.js --update`).
- Ni prineseno: `poskodbe`, `vleka-privzeta` (M3); vejine spremembe v `knock`, `kit`, `wheels`, `fleet`, `pits`, `police`, `lod`, `montreal`, `kolibri-tyres`, `cilj-odprte-ceste`, `lib/sim.js` (vse M2–M4 ali cilj odprte ceste); `baldy` (zamrznjena proga). Iz `hotham` (zamrznjena proga) samo seme pregona 11 → 29 (dovoljenje 5. 12. 2026, spodaj). Iz `tests/browser/` s stopnjo Nastavitve (`4ce07abe`) `lib.mjs` (testi vozijo s `crV 0`, »Kot zdaj«) in `nova.test.mjs`.
- `tests/golden/perf.json` in `world.json`: M1 ju ni spreminjal; 7. 12. 2026 ju je na tej veji osvežil `golden.yml` v Actions (zagon 47680455664, commit `8cad2460`). `world.json`: samo katu (#1401 na `main`). `perf.json` je izmerjen na novo v celoti: časi `jsMs` pri 82 vnosih (odvisni od stroja) in števci risanja pri desetih (katu, tianmen, rastro, livorno, hakone, isalo, vaoala, trebevic, irishtown, `gneca-spa`), vsi spremenjeni pod mejo 300 klicev in 900 tisoč oglišč. Pri Livornu je razlika iz M1 in ni šum stroja (isti stroj: `main` 153 klicev (največ 174), 396 tisoč oglišč (512); M1 146 (167), 375 tisoč (492)); pri Trebeviću se meritev M1 ujema z novo referenco (155 (198), 377 tisoč (458); prej 161 (190), 364 tisoč (433)), `main` tam ni bil izmerjen. Vzrok ni razčlenjen. Gneča `spa101`: števci enaki, razmerje časa `x` 3,96 → 4,97, meja 5,54 → 6,96. `tests/golden/testne-proge.json` spremeni samo `--dovoli hotham` (zgoščena vrednost `tests/hotham.test.js` in vnos v `dovoljenja`).
- Spoj `main` 9. 12. 2026 (`e038c493`: #1659 hitri krog CI, #1600 popravek rdečega `main`): spor v `tests/golden/perf.json` je razrešen tako, da je datoteka vzeta z `main` (odločitev Matej, #1625, 9. 12. ob 3.42), zato meritve M1 iz prejšnje alineje (`8cad2460`, `5544689c`) v njej ni več; `world.json` je bil na obeh straneh enak. Na novo jo zapiše samo `golden.yml` v Actions po pushu, nikoli na roko. Do takrat `tests/browser/perf.test.mjs` primerja M1 z referenco `main` (dopustno odstopanje največjih števcev: 10 % in 5 klicev oziroma 20 tisoč oglišč); izid na tej glavi lokalno ni preverjen.
- Drugi spoj `main` 9. 12. 2026 (`86b32b0f`: #1545 pravila 4. 12.): brez spora; prinesel je samo `CLAUDE.md`, dokumente (`docs/`), `tests/predaja.test.js` in `tools/predaja.mjs`. V `js/` in `tests/golden/` ni spremembe, `perf.json` ostane referenca `main`. Koda M1 je od preverjanja pred `main` (5. 12., `f29ede5`) nespremenjena: po njem samo osvežitve referenc v Actions, spoji `main` in ta dokument, zato preverjanje ni ponovljeno. Zelen hitri krog na glavi čaka delitev hitrega kroga (#1695) in `golden.yml`.
- Tretji spoj `main` 9. 12. 2026 (`cc4cd2d`: #1541 `tests/run.js`, #1615 komentator po progah) in odločitev uporabnika `d9-golden-rocni` A (#1627, komentar 7553582369, 9. 12. ob 15.00): `tests/golden/sim.json` in `tests/golden/races.json`, ki sta bila na tej veji zapisana lokalno (`ccdd6e7`, `c0da2d3`; alineja »Na novo zapisani …« zgoraj), sta povrnjena na stanje `main`. Reference M1 zanju pred `main` zapiše samo `golden.yml` v Actions; do takrat sta `tests/golden.test.js` in `tests/races.test.js` na tej veji pričakovano rdeča (M1 spremeni prizore s trkom). Nespremenjeni ostaneta `tests/golden/trki.json` (nova datoteka M1, ki je na `main` ni in je `npm run golden:update` ne piše; vprašanje A/B v KONEC na #1627) in `tests/golden/testne-proge.json` (odtisi zamrznjenih prog z dovoljenjem uporabnika za seme Hotham 5. 12., ni referenca vožnje).
- Meritev gneče 7. 12. 2026 (Spa, 101 avto, čas JavaScripta na sličico; isti stroj, po dve meritvi; števci risanja povsod enaki: 229 klicev (največ 285), 501 tisoč oglišč (627), 68,1 avta na korak fizike): `main` 2,62 in 2,64 ms; M1, kot vozijo brskalniški testi (»Kot zdaj«, odpadli deli vklopljeni), 2,77 in 3,02 ms; M1 »Kot zdaj« brez odpadlih delov 2,95 in 3,10 ms; M1 »Realistično« z odpadlimi deli 2,36 in 2,70 ms (zadnji dve z enkratno nastavitvijo v začasni kopiji testa; jedro jo prevzame: `Core.TX.cv` 6, `Core.TX.deb` 0). »Kot zdaj« je na M1 v vseh štirih meritvah 5–18 % nad `main`, »Realistično« okoli `main`; pri dveh meritvah na različico in raztrosu do ~14 % znotraj iste različice to ni zanesljiva razlika. Razmerje `x` niha predvsem s časom samega avta (0,44–0,79 ms). Test obremenitve vozi »Kot zdaj« (`lib.mjs`, `crV 0`): privzetih trkov »Realistično« ne meri. To ostaja odprto za #1319 (pregled 8. 12. 2026, 3. ugotovitev): za privzetek »Realistično« je samo zgornja enkratna meritev.

## API jedra za naslednjo stopnjo (`js/game.js`, `js/render.js`)

- `Core.setTest({ cv, deb, tf })`: `cv` 6 = Realistična (igra pošlje `cv: +S.crV + 1`, `crV` 5); `deb` 0 = odpadli deli Izklop (`null` = Vklop, igra: `+S.debris ? null : 0`); `tf` `null` po masah, 1 tovornjak izbit od 120 km/h, 2 stari dotik (igra: `+S.crTf || null`). V spletni dirki `testOf` vrne `{}`; `pull` pride z M3.
- Jedro izvaža na novo samo `Core.DEB`; `Core.TX`, `Core.KV`, `Core.KV_IDS`, `Core.setTest` so že na `main`.
- `js/game.js`, `index.html`, `js/lang.js`: šesta možnost »Realistična« pri `crV`, vrstici `debris` in `crTf` (zatemnjena, če ni Realistična), enkratni preklop `tdgp-defaults-v6` brez `wheelOver` in `pullAll`.
- `js/render.js`: za M1 nič novega. Odpadle dele riše iz polj, ki jih že bere (`d.x`, `d.y`, `d.z`, `d.rx`, `d.yaw`, `d.rz`, `d.dead`, `d.rest`, `d.ground`, `d.part`, `d.car`); novih `d.by`, `d.byT`, `d.roll`, `d.wh` ne potrebuje.
- V jedru M1 ni: `Core.fxKOf`, `Core.fxSrc`, `Core.partOf`, `XR.net`, `TX.pull`, `c.eng`, `c.xd`. Vejin `js/render.js` kliče `Core.fxKOf` (M2).
- Z naslednjo stopnjo se vrnejo izrezani bloki `trki.test.js`, ki berejo `js/game.js` in `index.html`, ter povezava `js/game.js` → `trki.test.js` v `tests/run.js`.

## Stanje 4. 12. 2026 (po spoju `main` `ae956a9f`)

- Stopnje M1 so narejene vse tri: jedro in Node testi (`ccdd6e72`, `c0da2d36`), Nastavitve in pavza (`4ce07abe`), dokumenti (`ce081e87`); `barKind` po progah (`61612f3f`).
- Spoj `main` (#862, stranske ceste): `world.barKind` na ustju stranske ceste vrne −1, ker je ograja tam odprta (`World.cesta.stranske`, `rez` bit 1; ovoj v 16 graditeljih prog), v Livornu 0 za jekleno odbojno ograjo, ki je na `main` zamenjala zid (`kindAt`). Preverjanje: `node tools/trki/barkind.mjs` (vse prave proge v brskalniku).
- `barKind` ima 71 od 77 pravih prog (vrednosti −1 do 4, nobene napačne). Nima ga 6 prog: Mapileng in Tatev iz `js/world-kratke.js` ter štiri zamrznjene (`pending: true`: Medvode, Marrakesh, London, Dades), ki se ne spreminjajo; enako na zbirni veji. Izris prahu ob zidu (M2) to dopušča (`world.barKind &&`); za Mapileng in Tatev naj ga doda M2, ki ga prvi bere.
- `js/core.js` po spoju je `main` + spremembe M1 (primerjava razlik brez odstopanj). Testi `slip` (7/7) in `medvode` (44/44) so na spojenem drevesu zeleni.
- Za M3: enkratni preklop `tdgp-defaults-v6` je porabljen z M1 (privzeto Realistično), `wheelOver` potrebuje svojega; `tools/menu-corner.mjs` žetona `tdgp-defaults-v6` nima.

## Stanje 5. 12. 2026 (po spoju `main` `3422e6fa`)

- Spoj `main` `3422e6fa` brez force-pusha (`3547afb8`); seme pregona Hotham 11 → 29 z `--dovoli hotham` (`c2630541`): `tests/hotham.test.js` 25/25, varovalo testnih prog 3/3, `stamp --check` v redu, `npm run test:related` 92 od 92 (en krog, na `c2630541`, pred popravkoma spodaj; po njiju samo ciljno: varovalo 3/3, `redflag` 21/21, `barkind` za Jezero, Toskano, Spa).
- Preverjanje pred `main` (5 pregledov, enkrat): v jedru brez napake, ki bi jo prinesel M1. Jedro `main` in jedro M1 dasta pri različicah 1–5 enak izid, dokler ne odpade prvi del (9000 prizorov avto ob avto, 576 ob ograji, 0 razlik); pri Realistični energija v naključnih prizorih (60 000 na način) nikoli ne zraste. Popravljeno dvoje:
  - **Zamrznjene proge in `barKind`:** vrstica v splošnem graditelju `js/world.js` (gradi samo testne proge Gora, Gozd, Grom, Jezero, Monaco, Riviera, Toskana; po `docs/odlocitve.md` zamrznjen, varovalo ga ne vidi) je odstranjena: `js/world.js` je enak `main`. Skupni graditelji, ki gradijo tudi prave proge, oznako dajo tudi zamrznjenim: `js/world-rbring.js` (`rio`, `cpalace`), `js/world-prelaz.js` (`haivan`, `sogeri`, `irishtown`, `hafit`, `kudowa`), `js/world-gore.js` (`longyearbyen`, `mountbuller`). V M1 oznake nič ne bere, zato se nobena proga ne spremeni. **Za M2:** preden `js/render.js` bere `world.barKind` (prah ob zidu), mora zamrznjene proge (`test`, `pending`) izpustiti ali dobiti Matejevo dovoljenje; zbirna veja `trki/realizem` ima isto vrstico v `js/world.js`.
  - **`tests/redflag.test.js`:** vejin ohlapnejši števec prehitevanj pod rdečo zastavo ni bil potreben; vrnjen je strožji z `main` (21/21). Premik nesreče s 60 na 75 s ostane, izmerjeno z jedrom M1: pri 75–90 s razbitini obstaneta 7 do 77 m narazen in vsa preverjanja držijo; pri 50 in 60 s rdeča zastava pride (76 in 95 m), a kolona ni cela (pri 60 s ob razbitinah stojita še dva poškodovana avta, 9 namesto vsaj 10 avtov v koloni; pri 50 s zadnji avto 13,7 m za sprednjim, meja 12 m); pri 70 s se ena razbitina kotali naprej (po 15 s 147 m narazen) in pride samo varnostni avto. Števili v `docs/trki-realizem.md` (»5 od 9«) sta z zbirne veje; z jedrom M1 je izmerjenih teh sedem trenutkov (50, 60, 70, 75, 80, 85, 90 s): rdeča zastava v 15 s v šestih.
- **Privzeto:** po M1 ima igra pri vseh igralcih »Trki: Realistično« in »Odpadli deli: Vklop« (enkratni preklop `tdgp-defaults-v6`); starejše različice so v Preizkusu, spletna dirka ostane »Kot zdaj« (`docs/realizem.md`, odločitev 10. 11. 2026).
- **Podedovano z `main`, ne iz M1** (enako ali slabše pri različici 1 na `main`): v paru, kjer je en avto zunaj pravila (`ck`, `tl`, `inPit`; tudi ko se `inPit` zamenja med dotikom), lahko energija zraste; med ograjama, ki sta bliže od diagonale vozila (Medvode, 5,15 m, tovornjak), lahko vogal obstane do 0,6 m v ograji.
- **Vrzeli `tests/trki.test.js` za poznejše mejnike:** vrstni red argumentov para, poševni, globoki in sovpadajoči stiki, obe ograji hkrati, prehod kroga ob ograji, koti pod 5°, hitrosti nad 200 km/h, ista dirka Realistične dvakrat zapored (določenost).

## Odprti dvomi

1. Rešeno 5. 12. 2026. `tests/hotham.test.js` (zamrznjena proga) z jedrom M1 in semenom pregona 11 pade v 1 od 25 preverjanj (samo celoten krog, ne `test:related`; seme 11 ujet po 163 s), s semenom 29 vseh 25. Dovoljenje: Matejev odgovor `trki-m1-1391-ok` na strani Odločitve partyslo, 5. 12. 2026 ob 1.47 (»Ok: M1 v pregled in na main; dovolim seme Hotham 11 → 29«), zapisano z `--dovoli hotham`; proga in igra sta nespremenjeni. (Dovoljenje `trki-hotham-seme`, 13. 11. 2026, je bilo dano za zbirno vejo.)
2. Odpadli deli niso vezani na `cv`, zato premaknejo reference vseh različic: `sim.json` 331 od 539 prizorov (vseh 308 trčnih, 8 dirk, 15 demo), `races.json` 86 od 385 dirk (po spoju `main` `ae956a9f`; pred njim 87), vse dirke končane. Dve dirki sta zunaj tolerance stare reference: `mombasa/cs` reševanja 0 → 2, `trebevic/cs/formula` vrtenja 2 → 5. Brez odpadlih delov je M1 enak `main` (539/539, `hotham` zelen, `trki` cv 1–5 enaki). Ali odpadli deli ostanejo v M1 ali gredo v svoj PR? Odgovor 5. 12. 2026 (`trki-m1-1391-ok`, možnost 1): odpadli deli ostanejo v M1.
3. Popravka cilja odprte ceste (`708ebe4a`, `1958b215`) nista v nobenem mejniku in sta izpuščena. Kam sodita?
4. Zavora razbitine F3 (`retireBlocked`) je ostala v M3, čeprav dopolnjuje to, da razbitine lastni deli ne zavirajo več (M1).
5. P3 simetrična udrtina ob ograji je ostala v M3, `GLASS.mu` (oprijem na steklu) v M2: potrditev razvrstitve.
6. Rešeno s stopnjo dokumentov (`ce081e87`): `docs/trki-realizem.md` je na veji cel z zbirne veje.
