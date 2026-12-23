# Trki M2 »Vidne posledice trkov«: razrez

Izhodišče: mejnik M1 (veja `trki/m1-jedro`, `4fca2e9d`); vir je zbirna veja `trki/realizem` (`0c6b799c`, skupna osnova `b3a5f3dc`). Veja `trki/m2-sledi-steklo`. M2 so vidne posledice trkov: podrobni videz poškodb privzeto (P1), sledi barve (P4), steklo (P5), karoserija (P6) in prah ob betonskem zidu. Zunaj ostanejo M3 (odpadlo kolo K, motor P2, vleka in tresenje krmila, razbitina na cesti F3, simetrična udrtina ob ograji) in M4 (vrata, pokrov, prtljažnik). Razvrstitev lastnosti jedra po mejnikih: `tools/trki/m1-razrez.md`.

## Jedro

`js/core.js`, commit `eb07d515`: 29 vrstic dodanih, 19 odstranjenih; jedro ima 9871 vrstic (M1 9861, zbirna veja 10028). Vse drugo v jedru je kot na M1.

| Lastnost | Mesto | Identifikatorji |
|---|---|---|
| P4 vir barve sledi | pred `carCollide` | `_fxK` (`WeakMap` ob avtu, ne polje avta, zato zapisano stanje dirk ostane enako), `fxSrc(c, o, fx)`, `fxKOf(c, take)`, `fxKFrom(c, o)` |
| P4 zapis vira | pred vsakim dvigom `fxCar`, 11 mest | avto ob avto (`fxSrc(a, b, …); fxSrc(b, a, …)`): `kCollide`, `carKnockFx`, `crashCollide`; stvari brez barve (`fxSrc(c, null, …)`): `_hitVeh`, `_hitVehR`, `_hitVehP`, `_runBike`, `_runBikeR`, `_hitPeds`, `_hitPedR`, `_logs` |
| P4 prikolica | `_tlStep`, obe prikolici | vlačilec prevzame vir prikolice (`fxKFrom(c, R)`), prikoličin se pobriše (`_fxK.delete(R)`); enako `R2` |
| P4 izvoz | zadnja vrstica jedra | `Core.fxSrc`, `Core.fxKOf` (`fxKFrom` in `_fxK` ostaneta notranja) |
| P5 steklo na cesti | `GLASS`, korak avta | `GLASS.mu` 0,2 → 0,05; `c.glassK = 1 - (c.dmgMode === 2 ? GLASS.mu : 0) * k`: oprijem vzame samo pri Poškodbe: Vklop |

Odstopanje od zbirne veje: samo komentar ob `GLASS` (»20 %« → »5 %, with damage Vklop only, P5«), ki je tam ostal star.

## Dokumenti in orodja

Stanje 6. 12. 2026. Dokumenti opisujejo kodo po M2; kar pride z M3 ali M4, ni opisano kot narejeno.

- `docs/realizem/paket-p.md` (55 → 150 vrstic, zbirna veja 177): »Zasnova izvedbe (12. 11. 2026)« je prinesena po delih: pravila, tabela obremenitve (P1, P4, P5, P3, P6), koraki P1, P4, P5, P3.1, P6, »Slike zdaj in potem«, »Odprto za uporabnika«. Izpuščeno za M3: K, P2, P3.2–5, vmesno preverjanje, vrstici tabele K in P2, odgovor o pregrevanju; iz mešanih vrstic je izrezano samo, kar govori o K, P2 in vleki (P1.12 (a) in (b), zadnji stavek P3.1, prizori K, P2 in P3, »Odpadlo kolo« v zadnji vrstici). Dodani sta opomba »Mejnik M2« (kje zgrajena koda odstopa od zasnove) in pripomba pri slikah (ukaz).
- `docs/igra.md`, »Gumbi trkov v Nastavitvah«: vrstica »Podrobnosti poškodb« (`S.dmgDet`) in enkratni preklop `tdgp-defaults-v7`; pri delih: steklo na cesti vzame 5 % oprijema samo pri Poškodbe: Vklop (prej 20 %). Ni prineseno: vrstice »Odpadlo kolo«, »Vleka krmila po trku«, »Pregrevanje motorja«, besedilo o odpadlem kolesu in odločitev O-1-8. Pri delih je dodana alineja »Vrata« zbirne veje (videz vrat ostane v M2, glej »Vrata« spodaj).
- `docs/kazalo.md`: vrstica `docs/trki-realizem.md` (kaj je z M2 v kodi) in nova vrstica `tools/trki/`. `docs/deli.md`: prinesena je vrstica dnevnika o vratih (16. 11. 2026: `vrata.split`, `nalepke.band`); vrstici o strehi po O-1-8 (160 in 339 zbirne veje) nista prineseni, ker `roofOf` v jedru ni spremenjen.
- `docs/trki-realizem.md` je enak zbirni veji (cel je prišel z M1) in ni urejan. Kaj od razdelkov od »Poškodbe P1« naprej je v kodi:

| Razdelki `docs/trki-realizem.md` | Mejnik |
|---|---|
| »Poškodbe P1«, »Poškodbe P1.12 in P1.13: testi«, »Poškodbe P4«, »Poškodbe P5«, »Poškodbe P6«, »Dva avta v istem koraku (20. 11.)«, prah ob betonskem zidu (»Krog 20. 11. 2026«, drugi in četrti del), »Meritev obremenitve pri hudem trku« | M2 |
| »Poškodbe P3: kolesa in obese« | M2 samo videz koles; vleka in tresenje krmila M3 |
| »Poškodbe P2: motor«, »Poškodbe K: odpadlo kolo za vse avte«, »Popravka po rdečih testih: udarec ob ograjo in vleka krmila«, »Vleka krmila za vse avte« | M3 |
| »Vrata: po narisanih črtah«, »Vrata v poškodbah: vgrajeno«, »Vrata, pokrov in prtljažnik starejših modelov« | M2 samo videz v izrisu (`oldAjar`, `door2L` / `door2R`); drugo M4 (glej »Vrata« spodaj) |

- Kje M2 odstopa od zapisanega v `docs/trki-realizem.md`: **prah ob betonskem zidu se na zamrznjenih progah (`test: true`, `pending: true`) ne riše** in `barKind` imata tudi Mapileng in Tatev; skritih je deset vrstic »Razbijanje: …«, ne enajst (`xHandle` ostane vidna do M3); dela (a) in (b) testa P1.12 prideta s K; odločitve O-1-8 (»Krog 1. 12. 2026«: privzeti `KNOCK_K`, `roof0` 0) v jedru ni; številke meritev so z zbirne veje in na M2 še niso ponovljene; slik, ki jih dokument imenuje v `docs/trki-slike/`, na veji ni.
- `docs/trki-realizem-podatki.md` (zbirna veja, 1559 vrstic) ni prinesen: razdelki M2 se nanj ne sklicujejo kot na vir; pride z M3.
- Slik ni prinesenih; iz P4.2 v `paket-p.md` je izpuščen stavek, ki kaže na `p-odrgnine-spa.jpg`.

Orodja v `tools/trki/` (z zbirne veje znak za znakom; brskalniška, tečejo prek `tests/browser/lib.mjs`):

- `slike.mjs` s prizori `slike-scenariji.json`: isti trk z dvema kodama ali nastavitvama, sličice iz kamere za avtom, samo prave proge; slike gredo v mapo `--out`, nikoli v repozitorij. Zdaj/potem za M2 (»zdaj« je delovno drevo veje `trki/m1-jedro`): `node tools/trki/slike.mjs <prizor> --a-root <mapa>/zdaj --b-root . --a-cv 6 --b-cv 6 --a-opis zdaj --b-opis potem --b-nast dmgDet=1 --velikost 1280x720 --out <mapa>/slike`. Prizori: P1 `sam120 --deli`, `deli120`, `svez200`; P4 `bok`, `zid30`, `tbone`; P5 `tbone`, `zid90`; P6 `celni`, `zid90`. V `slike-scenariji.json` je edina razlika od zbirne veje opomba, da sta `kolo` in `kolosam` za M3.
- `prah-klici.mjs`: klici risanja v sličicah udarca v zid s prahom in brez njega (cv 6, cv 6 brez `barKind`, cv 5) ob mejah iz `tests/golden/perf.json`: `node tools/trki/prah-klici.mjs --proge spa --detajl low,high --vreme suho,dez`; izpis `test-results/obremenitev/prah-klici.json`.
- `obremenitev-trk.mjs`: obremenitev izrisa ob hudem trku (prizori `zid200`, `start`, `tbone120`, vsak s Podrobnimi in Preprostimi poškodbami; Spa, vse ~5 min): `node tools/trki/obremenitev-trk.mjs`, en prizor `node tools/trki/obremenitev-trk.mjs start --dmgdet 1`; izpis `test-results/obremenitev/trk.json`. Prizor `start` je meritev gneče (O-1-13).
- Pogoj: `tests/browser/lib.mjs` nastavi enkratni preklop `tdgp-defaults-v7` (pride z brskalniškimi testi M2). Brez tega stran ob nalaganju sama vklopi Podrobne in `--dmgdet 0` oziroma `--b-nast dmgDet=0` ne primeta.
- Ni prineseno: `tools/trki/preverjanje/` in druga orodja zbirne veje (med njimi `iskre-vogal.mjs`, ki ga navaja P4.4). `tools/menu-corner.mjs` je enak zbirni veji (pripne še `tdgp-defaults-v6`; `tdgp-defaults-v7` ne pripne niti zbirna veja). Razlika zbirne veje v `tools/obremenitev.mjs` (`pullAll`) je M3.

**Vrata.** Po razrezu M1 so vrata, pokrov in prtljažnik tema M4, videz vrat pa ostane v M2: izris in modeli te veje (`7adac457`, `3b26dace`) so z zbirne veje prinesli vrata po narisanih črtah (`vrata.split`, `nalepke.band`, `door2L` / `door2R`; MEDVED, KOZOROG, RIS) in videz vrat starejših modelov (`oldAjar`). `js/cars/` in `js/deli/` sta enaka zbirni veji, v razliki `js/render.js`, `js/core.js` in `js/game.js` do zbirne veje ni vrstice o vratih. `docs/igra.md` ima zato alinejo »Vrata« zbirne veje (`git show 0c6b799c:docs/igra.md`, vrstica 868; med »Stekla in luči« in »Kolesa«; datum zamenjan z mejnikom M2). Zadnja vrstica dnevnika v `docs/deli.md` (`git show 0c6b799c:docs/deli.md`, vrstica 371) je prinesena.

## Izris

`js/render.js` (+521/−158): barve sledi po viru (`Core.fxKOf`), prah ob betonskem zidu (zamrznjene proge izpuščene), steklo, podrobni videz poškodb (`dmgDet`), vrata po narisanih črtah. `xBreakPane` žreba z lastnim generatorjem izrisa (`rRnd`), ne z `Math.random`. Modeli: `js/cars/kozorog.js`, `medved.js`, `ris.js`, `js/deli/barve.js`, `bok.js` (deli in barve za sledi).

## Meni in igra

`index.html`, `js/game.js`, `css/style.css`: vrstica »Podrobnosti poškodb« (`S.dmgDet`, Preproste / Podrobne), enkratni preklop `tdgp-defaults-v7` (Podrobne, vrstice Razbijanja nazaj na 0), `xPhys` s steklom.

## Ograje Mapileng, Tatev

`js/world-kratke.js` (+2): `barKind` za kratke proge, da prah ob betonu ve za vrsto ograje; geometrija se ne spremeni.

## Testi

Node: `trki`, `poskodbe`, `debris`, `shards`, `deli`, `golden` zeleni lokalno (8. 12., `1114f0df`); `golden.json` ostane kot na M1 (jedro M2 ne spremeni zapisanega stanja dirk). Brskalniški (`poskodbe`, `sled-zapah`, `crash`, `perf` …) tečejo v CI, ko PR ni več osnutek; lokalni `test:related` se v 25 min ni iztekel.

`crash.test`, »streha Goljata« (18. 12.): test strešnega polja je prišel z zbirne veje, kjer je jedro že imelo O-1-8 (`roof0` privzeto 0); na jedru M2 (`roofOf` od 40 %) Goljatova streha po stiku s tlemi pride do 77 % meje (z `roof0` 0 do 89 %, izmerjeno), lahka udarca za njim dodata po ~1,5 mm (2 in 1 na milimeter povprečja). V pasu 70–88 % test zato od lahkega udarca zahteva 1 mm, od močnega in stika 1,5 mm; izris in jedro nespremenjena, na `main` točka ne pada. Ko pride O-1-8 v jedro, velja spet opis zbirne veje.

## Za M3

## Odprti dvomi

Iz pregleda 8. 12. (nič blokirajočega):

- Rešeno 8. 12.: `DEF.dmgDet` je 1 (kot v zasnovi P1.1), zato so »Podrobne« privzete tudi brez delujočega `localStorage`; preklop v7 ostane (vrstice Razbijanja nazaj na 0). `tests/browser/lib.mjs` pripne `dmgDet: 0` (obstoječi testi ostanejo pri starem videzu, zasnova P1.13), `perf.test.mjs` meri z `dmgDet: 1`; testi s svežim profilom (`settings` `null`) tečejo s »Podrobne«.
- Rešeno 21. 12.: `xPhys` ima `glass: 1` tudi pri »Samo videz« in tako ostane (steklo na cesti je videz, posnetek `vnos.js` hrani cel `XR`). Polja `glassN`, `glassReq`, `glassK` se zapišejo, vožnja je enaka: `GLASS.mu` velja samo pri Vklop (`dmgMode` 2). Dokaz v `tests/debris.test.js` (»Samo videz, a field over the glass«): dirka 8 avtov, 25 s, zaplata položena in prevožena, stanje vseh avtov bit za bitom enako kot s steklom izklopljenim (razen treh polj `glass*`); enkratni preizkus iste dirke z Vklop pade, test torej spremembo oprijema zazna.
- Rešeno 21. 12.: `setCrash` med popravilom v boksih. Izmerjeno: starih udrtin v polni globini preklop ni izrisal, je pa avtu v popravilu pustil samo 8 od njegovih udrtin in popravilo začel znova (avto je bil po preklopu videti bolj popravljen kot pred njim); pri več tekmecih v boksih hkrati sta bila drugi in tretji (v tistem trenutku še ena mreža) takoj cela. Popravek v `js/render.js`: `setCrash` pogleda avta z `rep` ne gradi znova (mehaniki nadaljujejo, kjer so bili; konec postanka avto tako ali tako zgradi na novo v novem načinu, `repairN`). Samo izris. Test: `tests/browser/repair.test.mjs`, »Nastavitve mid-repair« (štirje avti v boksih, preklop podrobnosti, 5 točk).

## Blokira: »Podrobne« čez mejo risanja (8. 12.)

`node tests/browser/perf.test.mjs` z `dmgDet: 1` (telefon 844x390, NIZKA) je rdeč. Čez trdo mejo 300 klicev: silkeborg 322 (referenca 290), batangas 314 (295), sacalobra 307 in 903 tisoč oglišč (292, 894), kildare 304 (263), portomoniz 304 (295). Pod 300, a čez referenco: zandvoort 271 (234), buriram 272 (242), sakhir 249 (208), hakone 238 (209), mombasa 262 (221). Igralci imajo »Podrobne« že od preklopa v7; prej se ni videlo, ker so testi merili »Preproste«. Osvežitev referenc tega ne reši (trda meja).

Domneve iz branja `js/render.js` (podagent, še nepreverjene z meritvijo):

1. `glass` pri modelih `XT_MIN`: vsak rahel dotik (`xtMin`, tudi pod 0,04) sproži `xtFlush` → `xtInit` (mreža razbitega stekla, +1 klic) in `kit.ver++`; ker se `dk` ne spremeni, `farStep` avtu trajno ugasne daljno mrežo (6–8 klicev namesto 1). Najverjetnejši vzrok.
2. `body` pri avtih brez kompleta: `xNeed` razdruži karoserijo že pri `c.dmg > 0` (7–8 klicev postane 15–19).
3. `body` pri kompletih: `kitLoosen` in `xTabHit` z `K.ver++` prav tako ugasneta daljno mrežo.
4. `paint`, `dust`, `drag`: brez dodatnih klicev na avto.

Predlog popravka: ob kozmetičnem `ver++` povečaj tudi `dk`, da `farStep` daljno mrežo zgradi znova (`farRebuild`); `xtInit` in `unmerge` šele pri udrtini ≥ 0,04. Najprej potrdi vzrok: `PERF_ONLY=sakhir,silkeborg` z `dmgDet` 0 in 1.

### Meritev in popravek (8. 12., P744)

Vzrok potrjen z meritvijo (`PERF_DET=0|1 PERF_ONLY=… node tests/browser/perf.test.mjs`): silkeborg »Preproste« 290, »Podrobne« 322. Velja domneva 2; domnevi 1 in 3 na merjenih progah ne (nobenega avta s kompletom, daljne mreže delajo).

- `XUN` (`updateCars`, `xLz`): drobna odrgnina tekmeca (udrtina pod 0,04, škoda pod 0,05) avta ne razdruži več; udrtine počakajo v `v.dRe` do prvega pravega udarca, odrgnina v barvi je takoj. Silkeborg 291, kildare 264, portomoniz 296, buriram 271, sakhir 217, hakone 225.
- `XLT_S`, `XLT_D` (`xLight`): udarjen tekmec, ki se mu 0,05 s nič ne zgodi in je vsaj 6 m od kamere, se riše »lahko« (ena mreža, ista slika) tudi brez gneče in med tremi najbližjimi v gneči (`dbg.xLtS`: test 10 v `poskodbe` meri pravilo gneče samo zase, nova točka »left alone«). Batangas 297, sacalobra 293, zandvoort 257, mombasa 225.

Ostane: sacalobra 903 tisoč oglišč (meja 900, »Preproste« 894). Razlika je igralčev avto: gostejša karoserija za udrtine (`xDensity` 0,13: 13,7 tisoč oglišč namesto 4,6). To je videz poškodb igralca, zato odločitev (slike): gostota 0,16 na NIZKI (okoli 4 tisoč manj) ali 3 tisoč oglišč manj na progi.

Ostane tudi `gneca-spa` (101 avto): 243 do 258 klicev proti meji 236 (referenca s »Preprostimi«, pod trdo mejo 300); izid se med zagoni spreminja, ker se spremeni potek dirke. Celoten perf po `XUN` in `XLT_S` 0,1: 85 od 88 zelenih (sacalobra oglišča, mombasa 252, gneca-spa 243); po `XLT_S` 0,05 merjeno samo pet prog in gneča.

### Poln lokalni zagon (21. 12., `main` `a713525`)

`world` 120/120, `world2` 129/129, `crash` 216/216, `repair` 30/30. `perf` 85 od 89: sacalobra (864 tisoč oglišč), mombasa (170 klicev), silkeborg (294) in batangas (287) so zdaj pod mejami; rdeče so štiri točke proti referenci proge, vse daleč pod trdo mejo 300 klicev in 900 tisoč oglišč:

| proga | izmerjeno (največ) | meja iz reference | na `main` |
| --- | --- | --- | --- |
| livorno | 194 klicev, 485 tisoč | 191 klicev | 169, 482 tisoč |
| trebevic | 221 klicev, 494 tisoč | 474 tisoč | 199, 413 tisoč |
| giza | 112 klicev, 250 tisoč | 105 klicev, 247 tisoč | 91, 206 tisoč |
| gneca-spa | 259 klicev | 238 klicev | (znano od 8. 12.) |

Vzrok ni dražji izris, ampak drug potek dirke: steklo na cesti pri Vklop vzame oprijem (namen M2), zato so avti na šestih merilnih mestih drugje in v drugi gneči kot takrat, ko so bile reference posnete. Dokaz (Trebević, ista meritev po mestih): veja brez stekla in s »Preprostimi« da natanko številke z `main` (139/324, 145/316, 199/381, 161/413, 144/338, 146/380); s steklom 138/329 … 221/494. »Podrobne« same dodajo okoli 10 tisoč oglišč (gostejša karoserija igralca) in v testu še premaknejo potek dirke, ker izris jemlje iz istega semenskega `Math.random` kot jedro (samo v testu; v igri seme ni pripeto).

Popravek v kodi ni potreben; reference teh štirih vrstic v `tests/golden/perf.json` so posnete s starim potekom in jih osveži `golden.yml` na tej veji (samo Združevanje). Do takrat je `perf` na PR rdeč.

### Spoj z jedrom trkov #1932 (23. 12., `main` `92e4932ed`)

- **Steklo po odločitvi uporabnika 14. 12.** (kot #1932 na `main`): ko jedro razbije stran (`c.winOut`), počijo vse njene šipe naenkrat in zgornja polovica izpade; z močjo udarca ali poškodbo več. Lahek udarec ne poči nobene. Različica P5 »šipa poči za stopnjo ob vsakem trku« je odstranjena (stikalo `xGlass`, `XGL`, `XC.glass`), z njo meritve zgoraj, ki jo omenjajo. Steklo na cesti in oprijem na njem ostaneta.
- **Ena sled barve**: na boku avta, ki ima praske (`scrS`), riše samo `xtScuff` / `xtScrape`; `hitMark` ostane za nos, rep, vogale, udarce s strehe in avte brez `scrS`. Praske so tanke in z mehkimi robovi, samo na dotaknjenem delu boka (`uScrX`, `xtReach`); pas se z drgnjenjem širi.
- **MEDVED**: ločene šipe vrat so z novimi žarometi presegle mejo notranjega bloka (1413 od 1400, Visoki 1764 od 1750). Ročice pedalov pod armaturo so izpuščene (−18 trikotnikov): 1395 in 1746.
- `giza` je medtem izbrisana (#1756).
