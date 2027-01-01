# Vreme med dirko: dež začne sredi dirke, cesta se zmoči in posuši

Načrt teme (izbira uporabnika 6. 11. 2026: »Vreme se med dirko spremeni. Dež začne padati sredi dirke, cesta se postopoma zmoči in nato suši.«). Seja načrta session_01WbgGzrW5WCDgArWh38Zk3X (partyslo, koordinacija VSE SEJE 2). Ta korak je samo načrt, brez kode v igri. Koda gre na `main` **za** »Dež in sneg« (`docs/dez-sneg.md`, biketraveler) in po odgovorih na tri vprašanja (razdelek Vprašanja).

## Na kratko
- Igra polovico že ima: vreme **Changing** (Menljivo) da en prehod med dirko (suho → dež ali dež → suho). Cesta se zmoči v ~35 s, suši se 4 min, idealna linija 2-krat hitreje (svetel pas suhega asfalta); tekmeci in igralec menjajo gume v boksih, radio in komentator to povesta, po dežju je mavrica. Opis za igralca: `docs/igra.md`, razdelek »Menljivo vreme«.
- Manjka, kar je opisal uporabnik: **cel cikel v eni dirki** (dež začne sredi dirke in tudi poneha, cesta se do cilja posuši), **postopno močenje** (rosenje, dež, naliv; cesta v lisah), **oblaki pred dežjem**, **posnetek dirke z vremenom** (zdaj kaže vreme konca dirke), zvok gum po mokroti ceste, tekmeci na napačnih gumah. Changing je v novem meniju skrit v listu »···«, Random vremena med dirko nikoli ne spremeni.
- Mokrota ceste je že vrednost 0–1 (`Race.wst.water`, na idealni liniji `wst.line`); oprijem iz nje računa `Race._weather` po `TYRE_GRIP` in `WET`, ki ju spremeni »Dež in sneg«. Ta tema oprijema pri dani mokroti ne spreminja, samo kako se mokrota spreminja s časom in kako se vidi in sliši.
- Ocena s priporočenimi izbirami: 17–24 h v dveh pull requestih (jedro s posnetkom, grafika).

## Kaj že obstaja (`main`, 6. 11. 2026)

| Del | Kje | Zdaj |
|---|---|---|
| Nastavitev | `js/game.js` `S.weather`, `weatherOf(d)`; nov meni `js/menu.js` `W_SET`, `optionsRows` | `dry`, `rain`, `random` (dež po `rainP` proge, sicer 0,35), `change`, `storm`; v stolpcu Weather so Dry, Rain, Random, Changing in Storm sta v listu »···« |
| Urnik | `weatherOf`: `opts.weather = { at, dur, to }` → `Race.wst.wx` | en prehod: polovica dirk suho → dež (začne med 1/5 in 1/2 ocenjene dirke, dež pride v 30–60 s, jakost 1), polovica dež → suho (25 s); naključje iz `grand()` (testni način: seme) |
| Kje | `weatherOf`, `isTT`, `opts.remote` | krožne proge in odprte ceste v dirki; kronometer kot Random; kvalifikacije z vremenom štarta; dirka s prijateljem brez spremembe |
| Mokrota | `Race._weather` | cesta gre k jakosti dežja (`dt / 45 · (0,3 + r)`: ~35 s do mokre), suši se 4 min, idealna linija (±2,2 m od `T.rl`) 2 min |
| Oprijem, tekmeci | `_weather`, `_prof` | `c.wet` po gumah in mokroti tam, kjer avto vozi; profil tekmecev po oprijemu na liniji s pravimi gumami, nov izračun pri spremembi nad 0,012 |
| Boksi in gume | `js/core.js` (postanki za gume, `_pitJ`, `_pitRoom`), `tyreFor` (dežne nad 0,3) | tekmeci po prave gume, vsak s svojim pragom, največ trije hkrati; dežne na suhi liniji 2,5-krat hitreje obrabljene; igralcu nasvet in rdeča beseda gum |
| Radio, komentator, napisi | `js/game.js` `wxEvent`, `trd.rain`, `dryHint`; `js/comm.js` | radar minuto prej (`radioRain`, `radioRainStop`), `rainStart`, `rainStop`, `dryLine`; napisa DEŽ in DEŽ JE PONEHAL |
| Videz | `js/render.js` `applyWeather`, `applyRoad`, `dryLine`, `puddles`, `Streaks`, `Splashes`, `rainbow`, `setStorm` | nebo in megla po `race.rain` v korakih 5 %, curki, pljuski, luže (krogi, ne makadam), cesta enakomerno temnejša po `race.water`, odsevi luči, suha sled (krogi), pršec, mokre gume, mavrica; pozimi sneg namesto dežja |
| Zvok | `js/sfx.js` | dež (`rainV`) in gume v vodi (`hiss`) po `race.rain`, ne po mokroti ceste: po dežju gume na mokri cesti ne šumijo |
| Posnetek | `js/game.js` `recStep`, `rrpOf` | samo položaji avtov: posnetek ves čas kaže vreme konca dirke; `.rrp` ima samo `rain` konca |
| Duh, rekordi | `wetRec`, ključ duha | duh so položaji; kronometer v dežju ima svoje rekorde in duha (`-wet`); dirka vremena ne loči |
| Testi | `tests/weather.test.js`, `tests/browser/weather.test.mjs` | dež začne in poneha, suha sled, luže, boksi (Štajerska) |

## Predlog (priporočene izbire)

### 1. Urnik: ploha v eni dirki
- `opts.weather` postane seznam točk `[{ at, dur, to }, …]`: jakost dežja gre od trenutne do `to` v `dur` s, točke po vrsti (`Race.wst.wx` → `wst.plan` in indeks `wst.k`). Stari predmet `{ at, dur, to }` je seznam z eno točko, zato stari klici in testi delajo naprej.
- **Ploha** (Changing): dirka se začne suha; med 30 in 55 % ocenjene dirke začne rositi (0,3 v 40–60 s), v 1–2 min se okrepi do jakosti plohe (0,6 dež ali 1 naliv), ploha traja 15–30 % dirke in poneha v 40–90 s; cesta se do cilja suši. Drugi različici ostaneta kot zdaj: dež do cilja in mokro na štartu, ki poneha. Delež: ploha 60 %, dež do cilja 25 %, mokro → suho 15 %.
- Dolžina: ploha, kadar je ocenjena dirka (`est` v `weatherOf`) vsaj ~8 min, krajša dirka dobi en prehod kot zdaj; dolga dirka do dve plohi, vzdržljivostna do tri (čas dneva se spreminja naprej kot zdaj).
- Vse naključje se izžreba ob začetku dirke iz `grand()` (testni način: isto seme, isti urnik) in ostane zapisano v dirki (`race.wst.plan`) za posnetek, `.rrp` in teste. Med dirko vreme ne žreba ničesar.

### 2. Mokrota ceste
- Ostane ena vrednost za vso cesto (`water`) in ena za idealno linijo (`line`). Fizika lis ne pozna (lise so samo videz), zato ostanejo tekmeci, posnetek in dirka s prijateljem preprosti.
- Postopno: cesta se moči počasneje kot zdaj, ~2 min do jakosti plohe pri dežju 0,6 (zdaj 35 s), v nalivu hitreje; ob rosenju ostane vlažna (0,3, še za slicke: `tyreFor` da dežne nad 0,3). Sušenje ostane (4 min, linija 2 min). Vrednosti se preverijo na Spa (čas kroga z avtopilotom suho in v plohi).
- Oprijem pri dani mokroti je iz »Dež in sneg« (`WET` 0,65, zavore po oprijemu); ta tema ga ne spreminja.

### 3. Videz (kamera za avtom)
- **Oblaki pred dežjem:** oblačnost raste 60–90 s pred dežjem (nebo sivo, sonce šibkejše, sence oblakov izginejo), po dežju se razjasni (mavrica ostane). Isto nebo kot zdaj (`applyTheme` po večjem od dežja in oblačnosti), curki samo po dežju; brez novih klicev risanja.
- **Cesta v lisah** (vprašanje `vreme-videz`): v senčilniku asfalta (`asphaltLook`, ki ima svetovne koordinate `vAsW`) šum iz majhne teksture: mokro je, kjer je šum pod mokroto ceste. Lise se večajo in zlijejo, nato pridejo luže in odsevi kot zdaj; sušenje gre obratno, s suho sledjo kot zdaj. Brez novih klicev risanja; uniform je v senčilniku od gradnje sveta, zato med dirko ni prevajanja. Robniki in tlakovci temnijo enakomerno kot zdaj.
- **Kapljice na zaslonu** (če jih uporabnik izbere): samo pri kakovosti Visoka, v obstoječem post-processingu (kapljica lomi sliko, s hitrostjo odteka navzven), ob nalivu in v pršcu za avtom pred sabo; pri Normalni in Nizki jih ni.
- **Prednalaganje:** dirka z urnikom zgradi suho sled in luže in prevede njune materiale na štartu (`Render.precompile`), da se slika ne zatakne, ko se prvič pokažeta (zdaj se zgradita sredi dirke).
- 23. 11. 2026: uporabnik na #949: kapljice na objektivu **C** (brez, koda odstranjena), lise **B** (~2–4 m), ikona Changing **B** (pol sonca, pol dežja).
- Slike za vprašanja: Spa 1.100 m, kamera za avtom; lise so prototip v senčilniku asfalta, kapljice dodane na sliko (orodje v scratchpadu seje, ne v repozitoriju).

### 4. Zvok
- Dež (`rainV`) po jakosti dežja; gume v vodi (`hiss`), cviljenje in makadam po mokroti ceste pod avtom (linija ali zunaj nje), da gume šumijo, dokler je cesta mokra. Ob nalivu po želji oddaljeno grmenje (zvok nevihte že obstaja).

### 5. Tekmeci in boksi
- Tekmeci že upočasnijo (profil po oprijemu na liniji). Novo: avto na napačnih gumah (slicki v dežju, dežne na suhem) vozi profil, pomnožen s korenom razmerja svojega oprijema in oprijema profila (`√(c.wet / profW)`), zato tekmec na slickih v dežju zavira prej in ne zleti; brez novega izračuna profila.
- Dva prehoda v dirki: tekmeci gredo po dežne in nazaj po slicke. Preveri, da nihče ne menja več kot enkrat na prehod, nihče ne obtiči in vsi pridejo do cilja (`_pitJ`, `_pitRoom` ostanejo); pri rosenju ostanejo na slickih.
- Postopna mokrota pogosteje sproži nov izračun profila (`_prof`): največ enkrat na 2 s, meritev `jsMs`.
- Boksi #284 + #296 in #390 (biketraveler: radio »tekmec gre v bokse«, hladne gume, drobci in zgumirana linija) bodo takrat na `main`: postanki ob plohi uporabijo njihova sporočila in hladne gume; drobce in zgumirano linijo spere voda na cesti, zato ju postopna mokrota spere počasneje in se po plohi nabirata znova (preveri na Spa).

### 6. Radio, komentator, napisi
- Radar za vsako točko urnika (minuto prej; `trd.rain` po točkah), nova stavka za okrepitev in pojemanje dežja (`rainHeavy`, `rainEase` v `js/comm.js`), napisa DEŽ in DEŽ JE PONEHAL kot zdaj, nasvet za slicke po vsaki plohi. Novi slovenski napisi s prevodi v `js/lang.js`.

### 7. Posnetek dirke, duh, determinističnost
- **Posnetek:** urnik in vsako sekundo vzorec `[čas, dež, mokrota, linija]` (20 min = 1.200 vzorcev, ~14 KB). Med ogledom risanje bere vreme ob času posnetka (dirka ostane nespremenjena); »Posnetek do sem« po ogledu vrne vreme dirke. `.rrp`: glava dobi `wx` (urnik) in `wxs` (vzorci); stare datoteke brez njiju imajo stalno vreme kot zdaj. `tools/posnetek.mjs --t` izpiše vreme ob času.
- **Duh** so položaji in vremena ne nosi. Kronometer: Changing ostane kot Random, zato rekordi in duhovi (`-wet`) ostanejo veljavni; dirka vremena ne loči (kot zdaj).
- **Determinističnost:** urnik se izžreba enkrat ob začetku, med dirko ni naključja; z istim urnikom fizika da isto dirko (test: isto seme dvakrat, isti časi).

### 8. Kje in kako pogosto
- **Velja (odločitev uporabnika, 16. 12. 2026, tabla #382; potrjena 21. 12.):** ploha samo pri Changing in samo na šestih progah: Hakone, Nordschleife, Livorno, Caracoles, Tatev in Pikes Peak (asfaltna). Vse druge proge obdržijo dosedanje vreme, tudi pri Random (brez spremembe med dirko). Spodnji predlog (vse proge, Random z verjetnostjo `p / 2`) je s tem razveljavljen.
- Proge: vse prave krožne proge (z boksi tudi menjava gum, brez boksov samo oprijem) in odprte ceste v dirki; kronometri kot Random. Testnih prog se tema ne dotika (`CLAUDE.md`); preverjanje na Spa, Bathurstu in Los Caracolesu (Vršič gre v test, #394).
- Pogostost (vprašanje `vreme-pogostost`, priporočena 1): Changing postane četrta ikona v stolpcu Weather (na sliki proge se suha in mokra menjata kot pri Random). Random na progi z verjetnostjo dežja `p` da spremembo med dirko z verjetnostjo `p / 2` (Spa ~1 od 4 dirk, običajna proga ~1 od 6, suhe proge redko), sicer suho ali dež kot zdaj.
- Prvenstvo in kariera po nastavitvi kot zdaj. Dirka s prijateljem ostane brez spremembe (kasneje lahko gostitelj pošlje urnik, `s.rain` → `s.wx`). Pozimi namesto dežja sneži kot zdaj, urnik je enak.

### 9. Obremenitev telefona
- Suha dirka: nič novega (brez novih mrež, uniformi na 0). Dirka z urnikom: obstoječe mreže (curki, pljuski, luže, suha sled, odsevi) in največ en klic risanja za kapljice (samo Visoka).
- Meritev: `perf.test.mjs` dobi Spa v nalivu (nova referenca v `tests/golden/perf.json`) pod mejami ~300 klicev risanja in ~900 tisoč oglišč; suhe reference se ne spremenijo. `jsMs` z več izračuni profila.

### 10. Testi
- `tests/weather.test.js` (Node): urnik s tremi točkami (začne, okrepi, poneha), časi močenja in sušenja, linija prva suha, tekmeci po dežne in nazaj po slicke, vsi do cilja; isto seme dvakrat da iste čase; stari `{ at, dur, to }` kot prej; tekmec na slickih v dežju počasnejši, a na cesti.
- `tests/browser/weather.test.mjs`: ploha na Štajerski ali Spa z avtopilotom (napisi, radar dvakrat, nebo temnejše pred prvimi kapljami `Render.look2Info().overcast`, lise, suha sled); `replay.test.mjs`: vreme v posnetku ob času t in `.rrp` z `wxs`; `menu.test.mjs`: četrta ikona pokonci in ležeče.
- Reference: `sim.json` in `races.json` za dirke brez urnika ostanejo; dirke z urnikom dobijo svoje (`npm run golden:update`, po »Dež in sneg«). Testne proge testi preskočijo.

### 11. Koraki in ocena

| Korak | Kaj | Datoteke | Ure |
|---|---|---|---|
| 1 | Urnik s plohami, jakost, postopno močenje, tekmeci na napačnih gumah, zvok po mokroti, radio in komentator za vsako točko, pogostost in ikona v meniju | `js/core.js` (konstruktor `Race`, `_weather`, `_prof`), `js/game.js` (`weatherOf`, radio, `wxEvent`), `js/sfx.js`, `js/comm.js`, `js/menu.js`, `js/lang.js` | 6–8 |
| 2 | Posnetek in `.rrp` z vremenom, posnetek do sem | `js/game.js`, `js/napake.js`, `tools/posnetek.mjs` | 3–4 |
| 3 | Videz: oblaki pred dežjem, lise, kapljice, prednalaganje | `js/render.js` | 5–8 |
| — | Testi, reference, meritve obremenitve, slike pred in po | `tests/` | 3–4 |

Skupaj 17–24 h; dež samo na delu proge (`vreme-obseg` 2) še 8–10 h; samo ena sprememba z boljšim videzom (`vreme-obseg` 3) 11–16 h. Pull requesta: koraka 1 in 2 (jedro), korak 3 (grafika). Model Opus, napor max; za korak 1 pregled kode z več agenti (`js/core.js`; `CLAUDE.md`, Seje, »Proge in grafika«).

## Odvisnosti in vrstni red
- Za »Dež in sneg« (biketraveler, `docs/dez-sneg.md`), ker spremeni oprijem, zavore in reference vseh prog: vreme gre za njo, da se reference ustvarijo enkrat. Meja: »Dež in sneg« spremeni oprijem pri dani mokroti (`WET`, `TYRE_GRIP`, zavore, profil tekmecev), ta tema urnik in mokroto po času (`_weather`), videz, zvok in posnetek.
- Za #284 + #296 in #390 (boksi, biketraveler), ki spreminjajo postanke, radio, `_weather` (oprijem `c.wet`, drobci, zgumirana linija) in klic risanja v `js/render.js` (`rubberLine` ob `dryLine` in `puddles`).
- #305 (AI po tvoji liniji): profili so izmerjeni na suhem; v dirki z urnikom se na mokri liniji uporabi običajen profil (preveri ob spoju).
- #334 (večerne dirke, `todLights` v `js/render.js`) in #332: majhni spori v `js/render.js`, obdrži oboje.
- Nove proge so vedno zadnje; ta tema gre pred njimi.

## Vprašanja (stran Odločitve 3, https://claude.ai/artifact/1jxNEJ27WiYpCAw3YbRXEV)
Odgovore prebere koordinacija VSE SEJE 2 (`seja_id` vprašanj) in jih zapiše sem; koda se začne po vseh treh.
- `vreme-pogostost`: kdaj se vreme spremeni. 1 · Random včasih in Changing vedno, Changing kot četrta ikona v stolpcu Weather (priporočeno); 2 · samo Changing, kot četrta ikona; 3 · kot zdaj (Changing v listu »···«).
- `vreme-obseg`: kaj prinese tema. 1 · cel cikel (ploha) in jakost dežja, dežuje povsod hkrati (priporočeno); 2 · kot 1 in na dolgih progah dež samo na delu proge; 3 · ena sprememba kot zdaj, boljši videz, zvok in posnetek.
- `vreme-videz` (slike Spa, kamera za avtom): 1 · cesta v lisah in kapljice na zaslonu ob nalivu (priporočeno); 2 · lise brez kapljic; 3 · enakomerno kot zdaj, le počasneje.

## Stanje
- 6. 11. 2026: načrt, tri vprašanja s slikami (`vreme-pogostost`, `vreme-obseg`, `vreme-videz`), osnutek #397 samo z dokumenti; tema v `docs/vrsta.md` (Načrtovano, dogovor v Usklajevanje med računi, točka 6). Koda po »Dež in sneg« in odgovorih.
- 6. 11. 2026, 9.58: odgovora uporabnika: `vreme-obseg` **1** (cel cikel v eni dirki, postopno močenje, dežuje povsod hkrati; 17–24 h), `vreme-videz` **1** (cesta v lisah, ob nalivu kapljice na zaslonu, samo kakovost Visoka). `vreme-pogostost` **1** (10.10: Changing kot četrta ikona v stolpcu Weather, Random včasih). Vsi trije odgovori so tu; koda po »Dež in sneg« (biketraveler) in #284/#296/#390.
- 21. 12. 2026: ploha v #949 omejena na šest prog (`WX_MED` v `js/game.js`; odločitev 16. 12.). Vreme kot seznam točk pomeni dan s ploho (`Race.wst.med`): počasnejše močenje, tekmeci po urniku, oblačnost in lise. Vreme kot ena točka je natanko kot na `main` (isti položaji avtov na Red Bull Ringu, Gromu in Bâlei v 200 s dirke). Random ne da spremembe med dirko. Kronometer (Pikes Peak privzeto) ostane kot Random. #1769 (zaprt, veja `vreme/nad-10km` ostane) je bil na istih progah nekaj drugega: cel dan po urniku z dežjem v treh jakostih, nevihto, točo, snegom in nočjo; uporabnik je 21. 12. izbral ploho iz #949.
- 1. 1. 2027: naključno ploho je zamenjal urnik dneva (potrditev uporabnika 1. 1.; `WX_MED` in `wxPlanOf` odstranjena). Vreme »Changing« (Menljivo) na progi z `def.vremeUrnik` (`js/tracks/<id>.js`; seznam prog `IDS` v `js/vreme-urnik.js`) je cel dan, vsakič enak: štart ob 6.00 z nizkim soncem, dan, kosi urnika (`nevihta`, `toca`, `dez1`–`dez3`, mavrica pri `dez1`, `sneg1`–`sneg3`), od 0,72 dirke se mrači, od 0,90 je noč. Kosi so v deležih dirke (na krožni progi cele dirke, ne kroga). Dež gre samo skozi ta sistem: `VremeUrnik.dez(U)` → `opts.weather` s točkami `{ f, to }` → `Race.wst.plan`; `_wxShare` ure točk vsak korak poravna z deležem igralca, zato gume tekmecev, napoved in radio delajo naprej v sekundah, voda teče po uri `wst.wq` (tudi kratka dirka se zmoči in posuši). Svetlobo, strele, točo, sneg in mavrico kaže `vremeShow` (`js/game.js`), oprijem spremenita samo toča in sneg (`VremeUrnik.grip`). Posnetek zapiše urnik (`wxu`) in delež ob vsaki točki vremena (`wxf`). Brez urnika ostane en prehod kot prej; splet, kvalifikacije in šola urnika nimajo.
- 1. 1. 2027: prehodi urnika so dolgi in mehki (uporabnik 1. 1.: prej so bili prehitri; velja za vse proge). Vsaka sprememba traja 0,06 dirke, najmanj 15 s in največ 60 s, z mehkim začetkom in koncem (smoothstep); priprava na nevihto (temnenje, veter) 0,08 dirke, najmanj 20 s. Širini izračuna jedro iz dolžine dirke in običajnega tempa proge (`Core.wxWide` → `Race.wst.R`; tempo da srebrna medalja proge, `Core.wxPace`, brez medalj 33 m/s na odprti progi in 50 m/s na krožni), zato je urnik v deležih povsod enak, sekunde pa so prave tudi na ozkih počasnih progah (Tapini, Koror, Mã Pí Lèng). Sredina prehoda je na meji kosa; sosednja kosa se prelivata drug v drugega (`VremeUrnik.at`: vsota mehkih stopnic za dež, oblačnost, temo, veter, strele, mavrico, točo in sneg), vrsta vremena ne preskoči. Vrstni red: najprej se stemni (nebo ¾ prehoda pred dežjem), nato prve kaplje, voda na cesti in oprijem sledita dežju kot v dežju brez urnika; po dežju se nebo jasni še pol prehoda. Jutro z nizkim soncem prehaja v dan po deležu (`Render.setTodK(k, true)`), nebesna kupola ob mraku in zori pride iz meglice postopno, jutranja megla v dolinah se redči. V zelo kratki dirki je prehod najmanj 15 s, zato dež v kratkem kosu ne doseže polne jakosti (Tapini: 0,36 pri `dez2`). Test: `tests/vreme-urnik.test.js` (med sosednjima sličicama se noben parameter ne spremeni za več kot 0,004, kratka toča 0,005, tudi v dirki, dolgi 90 s). Relief ob cesti dobi novo svetlobo samo na vsakih 20° poti sonca in na koncu prehoda (`vzSun` v `js/render.js`; peka teksture traja okoli 16 ms). Zjutraj in ob padcu noči gre svetloba na tleh enakomerno od ene vrednosti do druge, ko gre sonce čez vrh neba (`applyTheme`).
- 1. 1. 2027: pripravljeno, izključeno do potrditve uporabnika: `VremeUrnik.VIDEZ` v `js/vreme-urnik.js`. `tla`: sneg iz urnika rahlo pobeli tudi tla in skale ob cesti (`js/world-sneg.js` `DAY`, jakost `js/vreme-ucinki.js` `TLA`; brez novih predmetov v sceni, senčilniki se pripravijo na štartu). Zdaj je bela samo cesta, ker sneg iz urnika riše le plast na cesti. `mrak`: sneg pripelje svoje oblake, zato je mrak okoli njega siv, ne rožnat (`VremeUrnik.at` `cl`, `applyTheme`). Zadeva samo progi s snegom v urniku (Pikes Peak, Caracoles); navaden mrak ostane. Slike: veja `slike/changing-P30-0101`.
- 1. 1. 2027 (zvečer): luže in led. Luže, odsevi in rosa so izključeni na ledu (`def.ice`: Envalira) in na zasneženi cesti. Kolesa zato pozimi tudi ne dvigajo pljuskov tam, kjer senčilnik luže ne nariše (`js/pljusk.js` `drawnAt`).
- 1. 1. 2027 (zvečer): sneg ni več rožnat ali zelen. Odtenek trave pod snegom šteje samo še po svetlosti (`snowTint` v `js/render.js`, klic v `seasonCol`; velja za vsa tla s sliko trave), v Tuzli pa senčilnik tal pozimi ne meša več povprečne barve trave (`uTzZ` v `tzGround`, `js/world-tuzla.js`). Poletje in jesen sta enaka.
- 1. 1. 2027 (zvečer): oblačnost in globina senc oblakov pri vidni razdalji (`js/world-visina.js` `step`) gresta ob menjavi dela dneva postopno (nekaj sekund), ne v eni sličici. Veja `proge/oblaki-visina-0101` to datoteko piše na novo in dela dneva v njej nima več: ob sporu velja njena različica.
- Še hitri preklopi svetlobe po imenu dela dneva, v delu drugih sej (tu samo zapisano): `js/world-pikes.js` barva pasu oblakov (`tod === 'night' ? 0.3 : 1`) in prah, dim ter drobci v zraku (`nt`: noč 0,12, mrak 0,7), `js/world-monaco.js` nočne luči (`mcU.mcNi` po `A.tod`, `mcRn` po `Rn.raining` 0 ali 1).
- 1. 1. 2027 (zvečer): zasnežene krošnje ob cesti na Spa (`js/world-spa.js`, `uLiP`): pozimi senčilnik lubje loči po mestu v sliki listja, sneg na listih pa nima več rožnatega odtenka. Poleti in jeseni je enako.
- 1. 1. 2027 (zvečer), za združevanje: veja `popravki/drobno3-0101` prav tako spreminja luže v `js/render.js` in `waterRoad` ter `at()` v `js/pljusk.js`; prva vrstica `drawnAt` je samo tu. Mavrico (`bowStep`) popravlja veja `popravek/97-chapman-mavrica-0101`, tu ni spremenjena.
- 1. 1. 2027 (zvečer), testi: brez brskalnika 31 od 31 povezanih zelenih. V brskalniku `atmos` in `lise` zelena; `cesta-povrsina` 47 od 48: v Zandvoortu se v dežju ne vidi, ali je plast vode med lužami vklopljena (`K.dirka.uK.w`, 0 točk razlike). Enako pade na `f838b1a2`, pred popravki luž, zato ni iz te naloge. Preostali brskalniški testi še tečejo.
