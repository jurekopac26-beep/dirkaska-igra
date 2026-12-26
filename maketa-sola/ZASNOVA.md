# Šola vožnje: zasnova vgradnje v igro

Odločitev uporabnika, 20. 12. 2026: koncept iz `maketa-sola/` se vgradi v igro zdaj, v 10–13 sejah
(izjema od »od 15. 12. samo proge in popravki« in »novih prog ne začenjamo«). Ta datoteka je skupna
podlaga za vse seje; vrstice in številke v kodi so izhodišče in jih vsaka seja sama preveri.

Kaj je potrjena slika: `maketa-sola/slike/igranje/t013 … t163.webp` (6 sličic), `maketa-sola/slike/01…17.webp`,
opis v `maketa-sola/README.md`. Vsebina: 163 s, 8 nalog, parkirišče → dirkališče (844 m) → mesto (ulična dirka 500 m).

## Zgradba

- **Način**: nov `js/sola.js` (globalni `Sola`, register `Sola.add(del)`), v `js/game.js` vpet enkrat, ob
  obstoječih kavljih misij in zabave (opts, made, begin, stop, step, over, init). Zažene se z **eno novo
  kartico na zaslonu »Šola vožnje«** (`to-school`, `#school-list`); obstoječe štiri lekcije ostanejo nedotaknjene.
  En `Core.Race` za ves obisk (kot `schoolOpts`: `laps: 99`, `playerGrid: 1`), tekmeci ustvarjeni ob začetku.
- **Svet**: `js/tracks/sola.js`, `open: true`, `theme: 'sola'`, izmišljen. Sredinska črta je cela prevožena pot
  (parkirišče, dovoz, steza 844 m, dirka 500 m, povezava, mestna pot z zavoji v križiščih), **1854 m** (izmerjeno v ogrodju; krog steze leži na s 326–1170, ne podaljšuj).
  Geometrija prek `World.ext.sola`. Ob `made()` način nastavi `track.free`, `track.wall2` (lastna mreža trdnih
  teles), `track.surf2` (asfaltne ploskve), `track.ground2`, `track.bank2`: iste kavlje že uporablja »nova mapa«,
  zato sprememba `js/core.js` ni predvidena. **Fizika vožnje se ne spreminja.**
- **Skrita proga**: `sola` ne sme na seznam prog (meni, kariera, naključna izbira, zbirni testi »vse proge«).
  Ogrodje doda eno zastavico in jo upošteva povsod; `test: true` ni dovoljen (to je oznaka zamrznjene proge).
- **Tekmeci**: isti 3 avti za vse tri dirke; `c.ctl` jih drži parkirane, `c.place` postavi na štart, med štartom
  in ciljem vozi `aiControl` po `T.rl`, nato zavorni krmilnik. Pred križišči način omeji hitrost. Samo svetle barve.
- **Promet in parkirani avti**: premikajoči promet prek obstoječega razreda `Traffic`; parkirani avti kot
  združene statične mreže v celicah 16 m in kapsule v mreži trdnih teles.
- **Stebrički**: 53 predmetov kot običajni predmeti dirke (obstoječe vrste `PROPK`), dodani v `world.props`.
  Števec z **branjem premika** `race.props` glede na začetno lego (brez posega v `stepProps`).
- **Krogi in puščice**: predmeti načina iz zaloge (največ 4 talne puščice, samo naprej; krog ugasne in prižge
  se naslednji, avto se ne ustavlja).
- **HUD in izid**: lasten DOM v `css/sola.css`, prenesen iz `maketa-sola/hud.js`; zemljevid riše način sam.
- **Jezik**: vsak del nosi svojo angleško tabelo in jo prijavi prek `Sola.add`; `js/lang.js` se dotaknemo enkrat.
- **Zmogljivost**: meja ~300 klicev risanja in ~900 tisoč oglišč. Svet na cono največ 170 klicev / 600 tisoč;
  izločanje po celicah; gradi se cona v pogledu in sosednji; največ 4 avti v dirki in promet, pod 12 avtov.
- **Prenos iz makete**: skoraj neposredno graditelji geometrije in podatki `scena.js`, `steza.js`, `mesto.js`,
  `okolje.js`, `detajli.js`, `drobno.js`, `predmeti.js`, oblike iz `stebricki.js`, risanje zemljevida iz `hud.js`.
  Na novo: časovnica (`maketa.js`), pravilo zbijanja (v igri fizika), ročno postavljen promet, megla in ton
  videzov (igra ustreza videzu `b`), temni vlačilec (v igri svetla barva).

## Teme (ena tema = ena seja = ena veja = en PR)

| Št. | Tema | Datoteke | Odvisna od |
| --- | --- | --- | --- |
| T0 | Odločitev in vrsta | `docs/odlocitve.md`, `docs/vrsta.md` (dnevni PR pravil) | – |
| T1 | Ogrodje | `js/tracks/sola.js`, `js/sola.js`, `js/world-sola.js`, `css/sola.css`, prazne datoteke vseh poznejših tem, `tests/sola.test.js`, `tests/browser/sola.test.mjs`; enkrat `index.html`, `js/game.js`, `js/menu.js`, `js/lang.js`, `tests/run.js`, `docs/kazalo.md` | T0 |
| T2 | Parkirišče | `js/sola/svet-parkirisce.js` | T1 |
| T3 | Dirkališče | `js/sola/svet-steza.js` (nagibi, višine) | T1 |
| T4 | Mesto | `js/sola/svet-mesto.js` (celice, parkirani avti) | T1 |
| T5 | Okolje in detajli | `js/sola/svet-okolje.js` | T2–T4 |
| T6 | Vodenje (krogi, puščice, potek nalog) | `js/sola/vodenje.js` | T1 |
| T7 | Trdna telesa (**trki**) | `js/sola/telesa.js` | T1; zadnji krog po T2–T4 |
| T8 | Stebrički in števec (**trki**) | `js/sola/stebricki.js` | T1, T7 |
| T9 | Naloge na parkirišču | `js/sola/naloge-parkirisce.js` | T6 |
| T10 | Tekmeci na stezi (šprint, dirka 500 m) | `js/sola/tekmeci-steza.js` | T1 (slika iz T3) |
| T11 | Ulična dirka in promet | `js/sola/ulicna.js` | T4, T7 |
| T12 | HUD, zemljevid, izid | `js/sola/hud.js`, `js/sola/izid.js`, `css/sola.css` | T1 |
| T13 | Meni, sličice, zaključek | `assets/tracks/sola.webp`, `sola-rain.webp`, angleščina, `tests/golden/perf.json` prek Združevanja | vse |

- **Ogrodje (T1)** določi skupne vmesnike: `Sola.add`, obliko seznama trdnih teles, seznam con, vmesnik nalog.
  Po T1 ima vsaka tema svoje datoteke, zato se seje ne prekrivajo.
- **Hkrati po T1 na `main`**: T2, T3, T4, T6, T10, T12 in T7 (proti poskusnim telesom). **Čakajo**: T5, T8, T9, T11, T13.
- **Vrstni red združevanja**: T0 → T1 → {T2, T3, T4, T6, T12} → {T7, T9, T10} → {T5, T8} → T11 → T13.
- **Merila**: T1: kartica zažene vožnjo po ravnem svetu, izhod vrne na naslov, Jezero in Toskana delata. T2–T4:
  cona ustreza sličicam, v mejah cone, slike prej/potem. T5: ves svet pod mejo z vsakega začetka naloge. T7: zadetki
  iz več kotov in hitrosti, brez prehoda skozi telo, »avto brez dotika vozi enako«. T8: vsak od 53 predmetov, zadet
  z obeh strani, šteje enkrat. T9: vse naloge izvedljive s tipkovnico. T10: tekmeci štartajo, končajo in ustavijo.
  T11: tekmeci zvozijo vse zavoje v križiščih brez dotika parkiranih avtov. T12: 2–3 možnosti s slikami, en »ok«.

## Tveganja

1. **Prepognjena črta na parkirišču**: avto in predmet se lahko razvrstita v različna vzorca črte in zadetek
   izpade. T8 preizkusi vseh 53; rezerva je lastna preprosta obravnava stožcev na parkirišču.
2. **Ves svet `free` in lastni `wall2`**: prehod skozi telo pri hitrosti, tekmec obtiči. Vsak popravek v
   `js/core.js` je tema Trki in gre posebej.
3. **Zmogljivost**: najtežja sličica makete (234 klicev, 816 tisoč trikotnikov) je brez avtov igre, senc in
   prometa. T2–T4 merijo po conah, preden T5 doda detajle.
4. **Koledar**: do 23. 12. so 4 dnevi; CI in okna združevanja omejujejo število hkratnih sej.
5. **Nova proga v zbirnih testih**: zastavica skrite proge mora veljati povsod (meni, kariera, naključna izbira, golden).

## Odprto (odloča uporabnik)

- Odprtih PR je 158 (meja 100; račun partyslo nad 15): izjema za PR šole, najprej čiščenje ali ena zbirna veja.
- Model za prenos sveta (T2–T5) in trenutna poraba računa.

## Stanje ogrodja (T1, veja `sola/ogrodje`, 7f39704)

- T1 je narejen brez T0 (odločitev uporabnika 20. 12.; zapis v `docs/odlocitve.md` pride z dnevnim PR pravil). Teme T2–T13 se vejijo iz `sola/ogrodje`.
- Vmesniki in kljuke so v glavi `js/sola.js`: `Sola.add(del)` z `opts`, `made`, `begin`, `step`, `over`, `stop`, `wall`, `surf`, `bodies`, `tasks`, `en`, ter za svet `del.world(root, tex, api, ctx) → { props?, frame?(cam) }`, `del.replaces`, `del.props`, `del.ground(x, z)`, `del.bank(x, z, out)`; meritev `Sola.info() → { calls, verts }`.
- Skrita proga `sola` (`hidden: true`) ni v `TRACK_DEFS`; `Sola.go` jo doda samo za vožnjo. Igralec vozi sam (Input), brez avtopilota.
- Mesto: zavoji J0 L, J1 D, J2 L, J3 L, J4 L. Cone: `SOLA_DEF.zones` (`parkirisce`, `steza`, `mesto`), `Sola.zone(s)`.
- Vsaka tema spreminja samo svojo datoteko v `js/sola/`; `js/core.js` in fizika vožnje se ne spreminjata.

## Zbirna veja (20. 12.)

`koncept/sola-voznje` je zbirna veja šole: vanjo so združene `sola/ogrodje`, `sola/vodenje`, `sola/parkirisce`, `sola/hud`, `sola/mesto` (27de004; `sola-mesto.test` 15/15, v coni mesta izmerjeno 99 klicev, 214 tisoč oglišč). Nove teme (T5, T8, T11, T13) se začnejo s te veje. Spora sta vedno ista (`docs/vrsta.md`, `tests/run.js`); razreši ju unija vrstic oziroma imen testov.

Stanje testov v združenem drevesu: `sola.test` 37/37, `sola-vodenje.test` 34/34, `sola-parkirisce.test` 16/16, brskalniški `sola` 10/10, `school` 12/12. Rdeči preverbi, ki ju posamezni veji nimata:

- `browser/sola-vodenje`: samodejna vožnja testa s pravim parkiriščem doseže 4 kroge (zahteva 5), zgreši pri s 73, 303, 343, 1186.
- `browser/sola-hud`: test vpiše lažno stanje naloge 2/8, pravo vodenje ga prepiše z 1/8 (HUD sam pravo stanje bere pravilno).

Slike iz igre (združeno drevo): `maketa-sola/slike/igra/hud-a.jpg`, `hud-b.jpg`, `hud-c.jpg` (`?solahud=a|b|c`).

Podatki mesta za naslednje teme: T5 drevesa na t = 10,3 m, s = 11 + 14i; T11 promet po pasovih ±1,65 in ±4,95 m; `del.bodies` mesta ima 333 teles, parkirišča 324. Slika mesta iz igre: `maketa-sola/slike/igra/mesto.jpg`.

- **HUD usklajen z vodenjem** (`sola/hud` ff3872a, združeno 20. 12.): bere `n`/`ico`, `krog/krogov`, `razdalja`; oznaka nad prižganim krogom (romb s številko, »NN m«) na 2D platnu `#sola-mark`. Brskalniški `sola-hud` 15/15 in `sola` 10/10 v zbirnem drevesu; `sola-vodenje` še 6/7 (samodejna vožnja 4 krogi, zgrešeni pri s 74, 305, 342, 1186). Za zaključek (T13): merilnik hitrosti in ura igre prekrivata vrh kartice naloge.

- **Naloge na parkirišču** (`sola/naloge-parkirisce` ea9388e, združeno 20. 12., 4f88135): naloge 1–5, krogi pri s 52/82/192/286/326, 100 točk na nalogo (krog 50, čas 30, stebrički 20 − 5 za zbitega). `sola-naloge-parkirisce.test` 23/23 v zbirnem drevesu. Bere `ctx.state.stebricki = { zbiti, vseh }` (piše T8); piše `ctx.state['naloge-parkirisce'].naloge`. Brskalniški `sola-vodenje` 6/7: autopilot testa vozi dirkalno linijo 4,0–4,7 m mimo krogov (polmer 3,3 m) – popravek testa naročen pri T6.

- **Trdna telesa** (`sola/telesa` 0a5ef8f, združeno 20. 12., 9a75047): `js/sola/telesa.js` zbere `del.bodies` vseh delov v mrežo (celice 16 m) in odgovarja na `track.wall2`; `js/core.js` nespremenjen. Vmesnik (glava datoteke): `SolaTelesa.at(x,z,r)`, `near`, `list`, `add`, `remove`, `rim`, pomočniki `post/box/car/fence`. Ob prevzemu izprazni `Sola.bodies()`; telesa se berejo s `SolaTelesa.list()`. `add()` pod avtom pusti tisti avto skozi, dokler ni prost. `sola-telesa.test` 41/41 v zbirnem drevesu; brskalniški `sola` 10/10, `sola-hud` 15/15, `school` 12/12. Omejitve: AI teles ne pozna (ob telesu obstane do `Race.rescue`, 3,5 s); sunek prime v vogalu avta. Odprto: zadnji krog proti pravim telesom parkirišča (324) in mesta (333) – seja T7b.
- **Dirkališče, tekmeci, popravek vodenja** (združeno 20. 12.: `sola/vodenje` f8e73ef, `sola/telesa` 809dbf2, `sola/steza` 856a5d5, `sola/tekmeci-steza` d96cf74): `js/sola/svet-steza.js` zamenja začasno stezo (robniki, izletne cone, ograje, gume, 3 portali z lučmi, tribuna, 5 boksov, karusel z nagibom 18°; 282 teles; cona največ 68 klicev / 210 tisoč oglišč); `js/sola/tekmeci-steza.js` doda 3 tekmece (rumen, zelen, oranžen), mrežo z igralcem zadaj, luči 3-2-1, točke 3/2/1/0. Brskalniški test vodenja vozi s svojim voznikom (prej je avtopilot zgrešil kroge za 4 m). Testi obeh tem so dodani v `tests/run.js`. **Še uskladiti:** HUD bere `ctx.state.dirka`, tekmeci pišejo `ctx.state['tekmeci-steza']`; vodenje mora dirko sprožiti (`tasks[i].start(ctx)`) ob mreži; ograje parkirišča še brez `SolaTelesa.fence`.
- **Uskladitev dirk, telesa, okolje, stebrički** (združeno 20. 12.: `sola/tekmeci-steza` b1da713, `sola/vodenje` f3e6cf5, `sola/telesa-2` 551b367, `sola/okolje` 2f95456, `sola/stebricki` c88279c; glava 197545a): šprint in dirka 500 m sta nalogi 6 in 7 v vodenju in pišeta `ctx.state.dirka` (HUD ju kaže) – prejšnji »Še uskladiti« o HUD-u in sprožitvi dirke je s tem rešen; krog naslednje naloge zasveti takoj. `js/sola/svet-okolje.js`: 6022 dreves, 1782 grmov, ribnik, lope, kozolci, ograje, bale, hribi v dveh obročih (6236 teles). `js/sola/stebricki.js`: 53 predmetov (41 stebričkov, 9 sodov, 3 bloki), padejo ob dotiku, avta ne ustavijo, števec `ctx.state.stebricki`. Izmerjeno na združeni veji (1280×720, `Sola.info()`): parkirišče 82–96 klicev / 205–251 tisoč oglišč, steza 56–109 / 150–320 tisoč, mesto 101–133 / 196–310 tisoč (proračun 170 / 600 tisoč). Testi združene veje: vsi sola node testi zeleni razen `sola-telesa-svet` (6 od 20: pisan za 657 teles, svet jih ima zdaj 7175, večina okolja zunaj dosega avta) – popravlja seja T7b; brskalniški `sola`, `sola-hud`, `sola-vodenje`, `sola-steza`, `school` zeleni. **Odprto:** streha vogalne stavbe pri J4 zakrije kamero (seja T4b, `sola/mesto-2`); plošča dirke v HUD-u ima naslov »Dirka po mestu« tudi na stezi in lahko pokaže mesto, večje od števila avtov (T13); 75 uličnih dreves ima deblo 1,06 m od robnika; igralec, zagozden med dve telesi, nima rešitve (T13); ograje parkirišča še brez `SolaTelesa.fence`; ulična dirka (T11) še v delu.
- **Ulična dirka, streha pred kamero** (združeno 20. 12.: `sola/ulicna` d2bc227 in 1e0b909, `sola/mesto-2` e5fd9b3; glava dc6f8ed): naloga 8 »Ulična dirka« (STOP, levo v J0, desni pas, štart, dirka do s 1800; 3 tekmeci, 3 vozila prometa) je v zaporedju vodenja, krogi so seznam na vozni črti (vedno prižgan cilj), `ctx.state.dirka.mesto ≤ vseh`; šest vogalnih hiš na notranji strani zavojev J0–J4 ima 2 nadstropji (vrh ≤ 11,7 m), roke semaforjev 3,3 m. Na združeni veji: node `sola-ulicna` 20/20, `sola-vodenje` 36/36, `sola-tekmeci-steza` 41/41, `sola-mesto` 17/17, `sola-telesa` 41/41; brskalniški `sola` 10/10, `sola-hud` 15/15, `sola-vodenje` 7/7, `sola-steza` 6/6; `stamp --check` v redu. **Rdeče:** `sola-telesa-svet` (popravlja T7b). **Odprto:** T13 (`sola/zakljucek`: sličica, angleščina, README, HUD naslov plošče in prekrivanje); rešitev zagozdenega igralca; prevzem tekmecev T10 → T11 v node ni testiran; tekmeci v mestu 3 (maketa 4), brez prehitevanja prometa.
- **Zaključek, telesa 2, stebrički** (20. 12., 3.30): združeni `sola/zakljucek` 1332fcb (ime dirke v HUD, kartica s sličico, README s tabelo meritev), `sola/telesa-2` 6fefaf5 (dva popravka trkov med dvema telesoma, telesa več kot 5 m zunaj karte niso v mreži: 1367 od 7175) in `sola/stebricki` 3eb7792 (stebriček s trave na asfalt, preverba površine za vseh 53). Test teles proti svetu izklopi tekmece in promet ulične dirke (sicer `opts` vsili 3 tekmece). Na združeni veji zeleno: node 12 testov šole (telesa-svet 21/21), brskalnik `sola` 10, `sola-vodenje` 7, `sola-hud` 22, `sola-steza` 6, `school` 12, `stamp --check`. Odprto: predmeti na stezi bliže kot 1,1 m vozni črti tekmecev (T8), angleški drobiž in naslov po sprintu (T13), rešitev zagozdenega igralca (T7b), `tests/golden/perf.json` (Združevanje), pot PR in izgled HUD (uporabnik).
- **Vse teme združene** (20. 12., 4.55): še `sola/stebricki` 6c77fbd (vseh 20 predmetov na stezi vsaj 1,5 m od vozne črte tekmecev), `sola/zakljucek` 40731ef (angleški napisi, naslov po cilju dirke, 6 slik prave igre v `slike/igra/`) in `sola/telesa-2` 3ff1b07 (rešitev zagozdenega igralca: prestavi ga na prosto mesto na poti, v testu 10 od 10 v ≤ 2,01 s; `ctx.state.telesa = { reseni, t }`, HUD besedila še nima). Na združeni veji zeleno: node 12 testov šole (telesa 52, telesa-svet 22), brskalnik `sola` 10, `sola-vodenje` 7, `sola-hud` 22, `sola-steza` 6, `school` 12, `stamp --check`. Rešitev ne zajame: zagozden samo z nosom (vzvratna deluje), avto, ki ga držijo drugi dirkalni avti. Odprto: trije predmeti v mestu bliže kot 1,5 m črti tekmecev (s 1262,5, 1334,5, 1610,5), opis `Sola.zone(s)` v `js/sola.js` (funkcija je `zone(s, T)`), `tests/golden/perf.json` (Združevanje), pot PR in izgled HUD (uporabnik).
