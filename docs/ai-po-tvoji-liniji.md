# AI po tvoji liniji

Želja uporabnika (4. 11. 2026): »ali lahko posnames mojo voznjo in izmeris moje povprecne linije ter hitrost in naredis da ai etkmovalci vozijo v povprecju tudi tako«. Nato: »začni z orodjem, posnetke pošljem pozneje«.

## Koraki

1. **Orodje** `tools/voznja.mjs` (narejeno v #300, ki gre na `main` skupaj s korakom 2 v #305): iz uporabnikovih posnetkov dirk (`.rrp`) za vsako progo in vreme izmeri povprečno linijo, hitrost in zaviranje. Test `tests/voznja.test.js`.
2. **AI v `js/core.js`** vozi po profilu (`Race._voznja`, `aiDrive`), vsak tekmovalec po svoji težavnosti: poskus na eni progi (Tianmen, veja `ai-linija/korak-2`, vklop `index.html?voznja=1`; razdelek »Korak 2« spodaj).
3. **Slog na vseh pravih progah** (odločitev uporabnika 8. 11. 2026): kjer posnetkov ni, tekmeci vozijo po splošnem pravilu iz posnetkov Tianmna (razdelek »Korak 3« spodaj; v #305).
4. **Test**: AI vozi blizu uporabnikove linije in njegovega časa kroga (`tests/voznja.test.js`: podatki za igro in dirka na njih, razdelek 5; slog, razdelek 7).

## Posnetki in zasebnost

- Uporabnik po dirki shrani posnetek (Nastavitve → Orodje za napake → Nastavitve orodja → Zadnji posnetki → Odpri → gumb ».rrp« pri dirki; zadnjih 10 dokončanih dirk igra hrani sama; vrstica orodja je samo v slovenski igri; ali Nastavitve orodja → Posnetek dirke → Shrani za zadnjo dirko) in datoteke pošlje v sejo; uporabnik je prosil, da mu seja javi, ko orodje dela (4. 11. 2026: javljeno z obvestilom na telefon). Odpre jih `node tools/voznja.mjs <posnetek.rrp> … [--out <profil.json>|<mapa>] [--korak <m>]`; izhod privzeto v `test-results/voznja/` (`profil.json`, `povzetek.txt`).
- **Posnetkov in profilov ne shranjuj v repozitorij** (repozitorij je javen; `CLAUDE.md`, Orodje za napake). V repozitorij gresta samo orodje in test; v koraku 2 pridejo v kodo samo izmerjene povprečne vrednosti po progah.
- Koliko posnetkov: krožne proge najmanj 3 čisti krogi, dobro 5, najbolje 8–10, več kot 10 skoraj nič ne izboljša; odprte ceste: vsaka vožnja je en krog, 3–5 voženj. Uporabniku priporočeno (koordinacija, 4. 11. 2026): na isti progi vedno isti avto z istimi nastavitvami (tisti, s katerim običajno dirka), za vsak razred, v katerem pogosto dirka; krožna proga 2 dirki po 4–5 krogov (pri dirkah s 3 krogi 3 posnetki), odprta cesta 5 posnetkov. Suho in mokro posebej (zima posebej), vsako svoj profil. Najbolj čisti so krogi brez tekmecev ob avtu (kronometer, kvalifikacije, dirka z malo tekmeci); deli ob drugih avtih se izpustijo.
- Posnetki od te različice igre naprej imajo v glavi tudi avto igralca (`pf`: nadgradnje, nastavitev, deli garaže, avto prvenstva, pomoč pri vožnji `as`), gume (`ty`) in spremembo vremena (`wxs`; `js/game.js` `rrpOf`), od 30. 12. 2026 tudi težavnost (`tez`: izbrana, v dirki, `aiLevel`, vrstica tekmecev `race.diff`, teža vozil in ali vozijo po tvoji liniji; `tezOf`, izpiše jo `tools/posnetek.mjs`). Starejši posnetki: tempo za serijski avto (opomba v povzetku), pomoč 2 (privzeta v igri), vreme kot ob koncu dirke.

## Pravila meritve (`RULES` v orodju)

- **Čist krog**: brez vrtenja (nos več kot 75° od smeri ceste pri več kot 5 m/s, 0,15 s), vožnje nazaj (več kot 1 m/s, 0,3 s), zleta s ceste (sredina avta 1 m čez rob asfalta in robnika, 0,25 s), trka (več kot 50 m/s² izgube hitrosti hkrati po tleh in avtove; v steno 100–150, zavore do ~16, avto, ki drsi postrani, ~30), vrnitve na cesto in boksov. Krog s katerim koli od teh je izpuščen; povzetek pove razlog in kje (metri od štarta).
- **Izpuščeni deli kroga**: ob drugem avtu (7 m vzdolž, 5 m počez) ali tik za njim (0–22 m spredaj, 3 m počez) in 1 s prej in pozneje (prehitevanje, obramba, zavetrje); varnostni avto na progi; štart prvega kroga dirke do prvega ovinka (krožne proge, ne kvalifikacije).
- **Vreme**: krog med spremembo vremena je izpuščen (voda na cesti sledi dežju v 40 s, suha je 240 s na enoto dežja manj; `Race._weather`). Šola vožnje, policijski pregon in vožnja s prometom niso meritve.
- **Povprečje** po točkah na vsakih 5 m od štartne črte; vrednosti, ki so od mediane več kot 3,5 raztrosa (MAD, najmanj 0,3 m linije, 1 m/s hitrosti), izpadejo (napaka na enem mestu enega kroga ne vleče povprečja).
- **Ovinek**: najmanjša povprečna hitrost v ±60 m, vsaj 3 m/s pod najvišjo v 500 m pred njim; zaviranje vsakega kroga v ovinek: zadnje zaviranje pred vrhom, nazaj do začetka (premor do 0,4 s je isto zaviranje).
- **Avtopilot za primerjavo**: orodje v jedru odpelje dirko z avtom kroga (isti avto, nadgradnje, nastavitev, deli, pomoč, vreme, gume, zima; sam na progi, `Core.aiControl`, naključna števila kot v testih): dva kroga, za primerjavo leteči drugi (odprta cesta: vožnja do cilja). Zaviranje vsakega kroga se primerja z njegovim v isti ovinek: razdalja, kjer avtopilot začne 20 m ali več pred vrhom, pojemek, kjer oba zavirata vsaj 15 m (`qMin`; kratek dotik zavore na nekaj metrih je šum). Čas kroga proti njegovemu (prvi krog dirke s štartom proti njegovemu prvemu).

## Profil (`profil.json`)

- Glava: `orodje`, `verzija`, `narejeno`, `pravila`, `datoteke`; `proge`: en profil za vsako progo, vreme (`suho`, `mokro`, `·zima`) in razred avtov.
- Profil: `proga`, `ime`, `odprta`, `dolzina`, `vreme`, `razred` (avti tekmecev, ki jih dirka da temu avtu), `v_razredu` (avto je eden od njih), `korak`, `avto` (avto večine krogov); po točkah (`s` metri od štarta): `n` krogov, `d` (odmik od sredine ceste, m, + desno), `d_sd`, `v` (m/s, avto večine krogov), `v_sd`, `vq` (delež tempa avtopilota, vsi krogi), `vq_sd`, `a` (pospešek, m/s²), `zav` (delež krogov, ki tu zavirajo), `rl` (idealna linija igre), `vref` (tempo avtopilota).
- `ovinki`: `s`, `ime` (ime ovinka iz proge), `krogov`, `zavira` (krogov z zaviranjem), `v_vrh`, `vq_vrh`, `zav_s` (kje začne zavirati), `zav_pred` (metrov pred vrhom), `v_zav` (hitrost ob začetku), `pojemek` (m/s²), `zav_pred_q` in `pojemek_q` (delež razdalje in pojemka avtopilota v istem avtu in vremenu, povprečje krogov), `ap_zav_pred`, `ap_v_zav`, `ap_pojemek`, `ap_v_vrh` (avtopilot v avtu večine krogov); `krogi.uporabljeni` (`datoteka`, `krog`, `cas`, `avto`, `delez`, `izpusceno_m`) in `krogi.izpusceni` (`razlog`, `s`, `t`); `avti` (časi krogov po avtih, `avtopilot`: njegov leteči krog v tem avtu, `cas_q`: mediana deleža njegovega časa); `natancnost` (`krogov`, `ocena`: premalo / najmanj / dobro / najbolje, `d_se`, `v_se`, `d_sd`, `v_sd`, `pokritost`); `opombe`.

## Odločitev: prenosljiva hitrost (4. 11. 2026)

- Hitrost je shranjena tudi kot **delež tempa avtopilota** (`vq`): tempo je profil hitrosti, ki ga dirka da temu avtu v tem vremenu (`Race._prof`: meja ovinkov na idealni liniji, zaviranje pred njimi; z istimi nadgradnjami, nastavitvijo, deli, gumami in zimo), krat dodatek nadgradenj kot v `aiDrive` (`(upgGrip (1 + aeroK v²))^¼`). Orodje ga zgradi z dirko v jedru z avtom iz posnetka. V koraku 2 tekmovalec vozi `vq` krat svoj tempo (svoj avto, svoje vreme), zato profil velja za vsak avto.
- Zaviranje kot delež **dejanskega zaviranja avtopilota** v istem avtu in vremenu (orodje ga odpelje samo, pravilo »Avtopilot za primerjavo«): `zav_pred_q` (kje pred vrhom začne) in `pojemek_q` (kako močno); poleg so `zav_pred` in `pojemek` v metrih in m/s². Pojemek iz profila hitrosti (`Race._prof`) ni primerjava, ker avtopilot ne zavira točno po njem (na Bathurstu 0,5–0,9 profila). V koraku 2 tekmovalec začne zavirati `zav_pred_q` krat tam, kjer bi sam, in zavira `pojemek_q` krat močneje. Čas kroga: `cas_q`.
- **Profil po razredu** (4. 11. 2026, po priporočilu koordinacije): tekmovalci vozijo avte iz polja igralčevega avta (`aiModel`, `pm.field`; formula in prototip vsak svoj razred; brez polja štirje cestni avti), zato je profil po progi, vremenu in razredu. V razredu so avti podobni in hitrost se prenese kot `vq`; avto, ki ni med svojimi tekmeci (tovornjak ali reli avto med cestnimi), ima v razredu svoj profil (`v_razredu: false`: njegova hitrost ne velja zanje).
- `a` in `zav` povesta, kje je uporabnik na polnem plinu: na ravninah `vq` ni omejitev (tam odloča motor), tekmovalec tam vozi s polnim plinom.
- Linija je odmik od sredine ceste (`d`); `rl` je zraven, da korak 2 lahko uporabi tudi odmik od idealne linije (`d − rl`).
- Ni zajeto: zmes in obraba gum (`aiDrive`: `c.wet / profW`), spretnost tekmecev (avtopilot igralca je nima).

## Korak 2: poskus na eni progi (4. 11. 2026)

- Uporabnik: »ali lahko danes sprobava samo na eni progi nastimat« (Tianmen, 5 posnetkov) in »v kategoriji lazje vozijo bolj podobno kot jaz v pocasnih voznjah in super teska tako kot jaz v hitrih voznjah. ampak se vedno pa nekje vsi vozijo po liniji mojega povprecja in bremzajo tudi tam kot jaz, prav tako kdaj zavijajo in kdaj dajo gas, tudi ai naj gre kdaj cez travo in to naj ge na tistih delih kjer sem sel jaz«.
- **Podatki**: `js/data/voznja.js` (`VOZNJA_PROFILI`; samo povprečja po točkah na 5 m od štarta: `dd`, `vq`, `pl`, `ql`, `qh`, `tr`, `dt`, ter `k0`, `ks`). Izvozi jih `node tools/voznja.mjs <posnetki> --js js/data/voznja.js [--k0 0.8–1.1] [--ks 0.5–3]` (`gameData`). Zdaj je v datoteki en profil: Tianmen, suho, avto Perun, 5 voženj.
- **Vklop**: `index.html?voznja=1` (ostane vklopljen v brskalniku, `rr_voznja`; `?voznja=0` ga izklopi). Velja samo v dirkah s tekmeci, ne v kronometru, pregonu in dvoboju. Super težka je ne uporablja (razdelek »Super težka«). Brez vklopa je dirka kot doslej (`Race._voznja` ne naredi nič, zlate reference so enake); z vklopom tekmeci na pravih progah brez profila vozijo po slogu (korak 3).
- **Linija** (enaka za vse težavnosti): idealna linija in igralčev odmik od linije avtopilota v istem avtu (`dd`, `c.uRl`). Rezanje ovinkov z volanom je v obeh, zato ni šteto dvakrat. Prehitevanje in obramba ostaneta.
- **Hitrost** (`c.uT`) je igralčev delež tempa po tleh (`vq`) krat lastni profil tekmeca (njegov avto, vreme in zavore).
  - Orodje vzdolžno hitrost posnetka popravi z razmerjem `kg` (0,9–1,3): to je hitrost igralca po tleh proti hitrosti avtopilota po tleh. Popravek je potreben, ker avto, ki drsi, vzdolžno kaže manj.
  - Cilj je postavljen naprej po cesti za toliko, kolikor `aiDrive` bere naprej (`v·0,22 + 3 m`), zato ima tekmec hitrost tam, kjer jo je imel igralec.
  - Kjer je igralec na plinu (`pl`), je cilj `VZ_PL` (2,5 m/s) nad njegovo hitrostjo, ker tam odloča motor. Drugje je cilj `VZ_M` (0,5 m/s) nad njo, ker se `aiDrive` drži malo pod ciljem.
  - Zaviranje: prehod nazaj z najmočnejšim pojemkom profila avta. Tekmec zato zavira pred mestom, kjer je igralec upočasnil; `zav_pred_q` in `pojemek_q` niso potrebni.
  - Meja na liniji je `VZ_CAP` (1,5 profila), ker igralec ovinek zna peljati hitreje od profila. Zunaj linije (pri prehitevanju) velja meja njegove spretnosti.
- **Težavnost** se določi po spretnosti avta (`lamOf`):
  - lahka vozi kot igralčevi počasnejši krogi (`ql`);
  - srednja vozi med njimi in povprečjem;
  - težka vozi od povprečja proti hitrejšim krogom (`qh`);
  - super težka te izbire ne uporablja (30. 12. 2026): njeni tekmeci vozijo po svoji liniji (razdelek »Super težka«), ki je enako hitra ali 4–8 % hitrejša.
  - `ql` in `qh` sta tempo počasnejše in hitrejše polovice krogov proti povprečju, glajen na ±5 m. Pri ±50 m je težkim tekmecem zanašalo zadek.
  - Napaka počasnejšega kroga vzame največ četrtino tempa. Nad povprečjem gre tekmec samo do meje svojega avta (`aiSkCap`).
- **Umeritev**: `k0` je tempo pri srednji vrednosti (lam 0), `ks` raztros proti počasnejšim krogom. Umerjeno s tekmecem samim na progi, brez gumijaste vrvi (`DIFF`): lam −1 vozi kot igralčevi počasnejši krogi, lam 0 kot njihovo povprečje. Za Tianmen `k0` 0,95 in `ks` 1,4.
- **Čez rob** (`tr`, `dt`): samo tam, kjer je čez rob šlo vsaj 40 % krogov (`trMin`; na Tianmnu 2 od 5), in tam toliko kot igralec.
- **Odprta cesta**: štart z mesta do prvega ovinka orodje izpusti, kot pri prvem krogu krožne proge. Igralčevo počasno speljevanje bi sicer tekmece ustavilo na štartni črti; tam vozijo svoj tempo.
- **Rezultat na Tianmnu** (igralec povprečno 3:15,7; počasnejše vožnje okoli 3:21,6, hitrejše okoli 3:10,5):
  - Tekmec sam na progi: lahka ≈ 3:20–3:22, srednja ≈ 3:17–3:20, težka 3:13–3:16.
  - Polje 6 tekmecev z avtopilotom igralca zadaj: vsi so prišli do cilja, nobenega ni bilo treba vrniti na cesto.
  - Povprečja v polju: lahka 3:31,7 (brez profila 3:52,9), srednja 3:26,2 (3:38,5), težka 3:20,4 (3:26,2). Polje je počasnejše od tekmeca samega, ker ga gumijasta vrv drži ob počasnem avtopilotu (3:24,6) in ker je na cesti promet.
- **Omejitev**: težka ne doseže igralčevih najhitrejših voženj. Igralec skozi ovinke drsi hitreje, kot jih AI zna peljati po povprečni liniji.
- **Proge brez uporabnikovih posnetkov**: vprašanje `ai-linija-brez-posnetkov` na strani Odločitve. Možnosti: 1. kot zdaj; 2. po splošnem pravilu iz uporabnikove vožnje (kako zgodaj zavira, koliko reže ovinke). **Odgovor uporabnika (5. 11. 2026, »Drugo«):** »Za ostale proge ti se poslem posnetke«. **Odločitev uporabnika (8. 11. 2026 ~23.00, možnost 2):** »naredi da vse proge ki so zbrane (1 proga na 1 drzavo) vozijo po mojih ai sledeh zaenkrat dokler nimas videoposnetkov mojih vozenj predvidevaj kako bi vozili tukaj iz mojih posnetkov z druge proge kjer moje posnetke ze imas«. Do posnetkov drugih prog tekmeci na vseh pravih progah vozijo po splošnem pravilu iz posnetkov Tianmna (razdelek »Korak 3«); proga s posnetki dobi svoj izmerjeni profil.
- **Stikalo do objave**: **odgovor uporabnika (5. 11. 2026, `ai-linija-privzeto`, »Drugo«):** »Zaenkrat naj imajo vse proge stikalo, kjer je to ze mozno. Kasneje ga bomo izbrisali ko bomo dali igro na google play«. Stikalo `?voznja=1` ostane in velja na vseh progah s profilom (`voznjaOf` vzame vse profile proge, `Race._voznja` tistega za vreme na cesti) in na vseh pravih progah s slogom (korak 3). Izbriše se tik pred objavo na Google Play, skupaj s testnimi progami in sklopom 8 orodja za napake (`docs/orodje-za-napake.md`). Ali bodo tedaj tekmeci po profilu vklopljeni za vse ali ne, uporabnik še ni povedal: seja, ki stikalo briše, ga vpraša.
- **Naprej**: proge s posnetki dobijo svoj izmerjeni profil (namesto sloga), slog se ob novih suhih profilih izpelje znova (`--slog`).

## Korak 3: slog na vseh pravih progah (8. 11. 2026)

- **Odločitev uporabnika** (8. 11. 2026 ~23.00, `ai-linija-brez-posnetkov`, možnost 2; citat v razdelku »Korak 2«, »Proge brez uporabnikovih posnetkov«): dokler posnetkov proge ni, tekmeci vozijo, kot bi po posnetkih Tianmna predvidoma vozil uporabnik.
- **Kje velja**: z vklopom `?voznja=1` na vseh pravih progah (ne `test: true`, ne `pending: true`; tudi prihodnje nove proge), samo na suhem in ne pozimi. Pravilo je v `Race._voznja` (`js/core.js`): `voznjaOf` v `js/game.js` slog vedno doda, `Race._voznja` ga ne uporabi na testni progi, na progi na odločanju (Bathurst in Great Alpine Road do izbire) in v dežju. Izmerjeni profil proge ima prednost: na Tianmnu avti razreda profila (Perun) vozijo po profilu, drugi po slogu.
- **Podatki**: `VOZNJA_SLOG` v `js/data/voznja.js` (profil Tianmna ostane, kot je). Izpelje ga `node tools/voznja.mjs --slog js/data/voznja.js [--previdno 0.3]` iz suhih profilov v datoteki (`slogOf`; `--js` ga zapiše skupaj s profili). Ovinki profila so razdeljeni v razrede po polmeru idealne linije v temenu (meji 12 in 30 m, razred z vsaj 3 ovinki); zdaj sta razreda r 7,3 m (23 ovinkov) in r 17,1 m (7 ovinkov). Vsak razred ima dve tabeli:
  - po fazi zaviranja `fe` (−1 začetek zaviranja … 0 teme): delež tempa `vq`, plin `pl` ter tempo počasnejših in hitrejših krogov `ql`, `qh`;
  - po razdalji od temena `m` (−80 … 80 m): odmik od linije avtopilota `dd` glede na smer ovinka (igralec gre v teme pozneje in širše od idealne linije).
- **Ob dirki** (`Core.voznjaFaze`, `Core.voznjaIzSloga`): igra na profilu hitrosti tekmeca poišče ovinke. Teme je najnižja hitrost na ±60 m, vsaj 3 m/s pod najvišjo na 500 m pred njim; polmer je najtesnejša idealna linija na ±12 m. Iz tabel sestavi profil na mreži 5 m z istimi polji kot izmerjeni (`dd`, `vq`, `pl`, `ql`, `qh` in utež `wv`), iz katerega `Race._voznja` naredi `uRl`, `uT` in `uLim` kot pri izmerjenem profilu.
  - **Hitrost** igralca velja pri zaviranju in v temenu z utežjo `wv` = (1 − `pl`) · w(R); w je 1 pod 30 m in 0 nad 70 m. Na izhodu (do `fe` 0,3 za temenom) utež ugasne. Tam, na ravninah in v hitrih ovinkih tekmec vozi svoj tempo (previdno nazaj na navadni AI).
  - Na **makadamu in kocki** hitrosti iz sloga ni (`wv` 0): Tianmen je asfalt, na Saniju so tekmeci s polno hitrostjo 42-krat zleteli s ceste.
  - **Linija**: `dd` razreda, pomnožen z w(R) in s širino ceste (`(w − 1,7) / 2,8`, največ 1). Ugasne med 60 in 80 m od temena in je glajena na ±10 m.
  - **Odprta cesta**: pred štartno črto (na mreži) in za zadnjo točko profila tekmec vozi nevtralno (svoj tempo, brez odmika).
  - **Obremenitev**: profil se naredi ob začetku dirke in ko se mokra cesta posuši: ~8 ms za progo in ~0,8 ms za tekmeca na računalniku (Livorno in Nürburgring z 99 tekmeci ~85 ms; prej 170–190 ms, rezultat enak bit za bitom).
- **Previdno 0,3**: tekmec vzame samo 0,3 igralčevega presežka tempa nad 1. Umerjeno na Tianmnu (polje Perun, srednja težavnost, 3 semena): slog 205,4 s, izmerjeni profil 205,6 s. S polnim presežkom je bil čas 200,5 s, a tekmeci so na drugih progah zletali (Crystal Palace, Nürburgring, Mount Buller).
- **Brez roba**: po slogu tekmeci ne gredo čez rob ceste. Rob iz Tianmna je drugje povzročal izlete in vrtenja: na Rio do Rastro 27 izletov in 38 vrtenj (brez roba 0 in 0), na Tianmnu po slogu 51 in 11 (brez roba 1 in 0). Polpriklopniki (`c.tl`) ne gredo čez rob nikoli, tudi po profilu ne.
- **Posnetki z 8. 11. 2026** (reli, električni avto) so v drugih razredih avtov kot tekmeci, zato profil Peruna ostane. Obliko sloga potrjujejo: igralec zavira pozno in okoli 2,3-krat močneje od avtopilota, v temenu je 3 % (Perun) oz. 13 % (reli) hitrejši od njega, krog 3:15,7 proti 3:24,6 (`cas_q` 0,949; reli 0,889).
- **Rezultat** (vse prave proge s tekmeci pred #379; 5 tekmecev, 2 semeni; čas kroga po slogu proti lastnemu tempu tekmecev): lahka povprečno 0,954 (0,913–1,003), srednja 0,972 (0,935–1,002), težka 0,981 (0,936–1,015).
  - Brez Livorna je po slogu 12 izletov (lastni AI 9) in 2 vrnitvi na cesto (1).
  - Livorno (ozka cesta, gosto polje): izletov je 73 proti 37, vrnitev 7 proti 6. Izleti so skoraj vsi ob drugem avtu (srednja: 43 od 46, lastni AI 9 od 9), noben hitrejši od profila avta.
  - Tovornjaki (Spa, Rio do Rastro, Bâlea, Medvode) 0,95–0,98 in formula (Spa, Rio do Rastro, Bâlea) 0,94–0,98, brez vrnitev.
  - Polpriklopniki (`c.tl`) vozijo svoj tempo in svojo linijo: na Spa jih je slog v dveh dirkah 5-krat vrnil na cesto (lastni AI enkrat), na Rio do Rastro 35 izletov proti 9. Izmerjeni profil jih zadene samo, če so v razredu profila.
- **Test**: `tests/voznja.test.js`, razdelek 7 (opis v `tests/README.md`).

## Super težka

Od 30. 12. 2026 (nadomesti rešitev iz #605). Do takrat je izbrana super težka v dirki vozila kot težka: `Race` je stopnjo omejil na 0–2 (preverjeno v igri na `main`: izbrana super težka, `race.diff` pa vrstica težke); veljala je samo v begu pred policijo.

- **Uporabnik** (30. 12. 2026): »na dirkaliscih naj bodo ai tekmovalci mnogo hitrejsi, na dirkah v klanec navzgor pa malo boljsi saj v klanec navzgor nimam toliko prednosti ker je manj bremzanja«; »racunaj da bi lahko zmagal za 10sekund ce bi vozil dobro«; »popravi, da bodo na ravninskih dirkah tekmovalci veliko boljši, da se v super težki bom komaj boril za 3. mesto in ne zmagoval že po prvem krogu«.
- **Zakaj je tekmece prehiteval v ovinkih**: idealna linija avtopilota (`T.rl`) je **najkrajša** pot (napeta vrvica ob notranjem robu), zato je vsak ovinek na njej najožji. Višja spretnost tega ne reši: na njej je avto že na meji (`ris` na Suzuki ≈ 128 s, v Zürichu ≈ 169,5 s, ne glede na spretnost).
- **Svoja linija** (`Track.fastLine`, `FASTL`): pot, ki se znotraj istega roba ceste najmanj ukrivlja (široko v ovinek, teme, široko iz njega). Isti avto z istim oprijemom je na njej 5–12 % hitrejši na dirkališčih in 4–20 % na odprtih cestah; fizika in moč avta sta nespremenjeni. Ukrivljenosti linije je prištetih 0,003 1/m (`FASTL.k`): v ostrih ovinkih skoraj nič, v hitrih rezerva, ker je tudi uporabnikova prednost tam najmanjša. Z isto nastavitvijo se ujema na Suzuki, v Zürichu in na Chapman's Peaku. Čez prevoj se linija manj ukrivlja (`FASTL.cr`: teža ovinka po navpični ukrivljenosti ceste pri 30 m/s, najmanj 0,25), ker je v Novi avto tam lažji in hitrost pade že v blagem ovinku (najdeno na Ouninpohji). Umazanijo ob liniji in mokro linijo (oprijem) tudi zanje šteje po `T.rl`, kot za vse druge.
- **Zaviranje** (`DIFF_SUP`): 1,3-kratnik pojemka v profilu hitrosti (`brk`; 12,5 → 16 m/s², zavore avtov zmorejo 16–20), prvi trije še do +0,15 (`vod`; odločitev uporabnika 19. 12. 2026). Napak pod pritiskom je 0,3 toliko (`err`, prvi trije še manj), reakcija na štartu je 0,12–0,30 s (`re`).
- **Spretnost** (`DIFF[3]`): 1,03–1,06, za tabo nihče ne čaka; kdor je več kot 30 m za tabo, pospeši do meje avta kot na težki. To je edini gumb za tempo na dirkališčih: 0,03 manj je na Suzuki 1,3–2 s na krog počasneje.
- **V klanec le malo** (`supShare`, eno pravilo za vse odprte ceste): po povprečnem vzponu od štarta do cilja. Do 1,5 % (ravnina, valovito, navzdol) velja cela linija, od 5 % samo 10 % razlike do nje (in rezerve `FASTL.k`), vmes zvezno. Dirkališča imajo vedno celo. Na izmerjenih klancih niso nikjer počasnejši od težke.
- **Cesta s prepadom ob robu** (`def.drops`: Killarney in Uncompahgre): brez svoje linije in brez poznega zaviranja (`supShare` je 0), kot na težki. Na svoji liniji so v Klasični padali čez rob (`lm` in `bizon` po 44- in 53-krat v šestih dirkah; zdaj nobenkrat).
- **Rob in ograja**: cilj krmiljenja je 1,6 m od ograje (drugi 0,6 m), ker avto na tej liniji v ostrih ovinkih malo reže.
- **Promet na cesti** (`c.vp0`): hitrost svoje linije velja samo, ko je tekmec na njej. Ko ga promet zadrži ali preusmeri, velja običajna hitrost.
- **Kje velja**: hitra dirka, prvenstvo, kvalifikacije, kariera in pokali (izbrana super težka ima prednost pred `aiLevel` pokala), izločanje. V karieri gre čez težavnost dogodka samo izbrana super težka (`Kariera.dogodekDiff`); lahka, srednja in težka pustijo dogodke, kot so. Začet pokal obdrži svojo težavnost, pokal brez odpeljane dirke vzame ali odloži samo super težko. »Ti loviš« in dvoboj na pospešek ostaneta kot na težki (`aiMax: 2`), beg pred policijo ima svojo tabelo (`POL_DIFF`). Lahka, srednja in težka ter igralčev avto so bitno enaki kot prej.
- **Cena**: korak AI +1–2 µs (3–10 %, 8 avtov), okoli 0,15 ms na sekundo vožnje, samo na super težki (na drugih stopnjah brez razlike); ob prvi dirki na progi enkrat 10–60 ms za linijo.

Meritve (30. 12. 2026, po popravkih iz pregleda; 8 avtov, 1 krog, suho, trki »Realistična«; čas v cilju po semaforju, s: 1. / 3. / zadnji; igralčev nadomestek z zadnjega mesta; povprečje: `ris` 12, `muscle` 8 semen):

| Proga, avto igralca, fizika | Težka (prej tudi super težka) | Super težka | Hitreje 1. / 3. |
|---|---|---|---|
| Suzuka, `ris`, Klasična | 130,0 / 132,4 / 137,0 | 123,2 / 126,1 / 130,3 | 5,2 % / 4,8 % |
| Suzuka, `ris`, Nova | 130,8 / 132,8 / 135,0 | 126,1 / 128,2 / 130,6 | 3,6 % / 3,5 % |
| Zürich, `ris`, Klasična | 176,2 / 179,5 / 187,1 | 159,5 / 163,3 / 169,3 | 9,5 % / 9,0 % |
| Zürich, `ris`, Nova | 174,2 / 177,0 / 180,3 | 159,7 / 162,4 / 165,1 | 8,3 % / 8,3 % |
| Suzuka, `muscle`, Klasična | 132,3 / 134,9 / 139,2 | 127,1 / 129,5 / 133,1 | 4,0 % / 4,0 % |
| Suzuka, `muscle`, Nova | 134,4 / 136,4 / 139,4 | 129,4 / 131,4 / 134,3 | 3,7 % / 3,7 % |
| Zürich, `muscle`, Klasična | 178,3 / 183,0 / 188,6 | 162,3 / 166,3 / 171,0 | 9,0 % / 9,1 % |
| Zürich, `muscle`, Nova | 179,0 / 182,8 / 187,5 | 164,5 / 167,3 / 170,6 | 8,1 % / 8,5 % |

Uporabnikova dobra vožnja na Suzuki (krog 125,5 s z avtom iz posnetka, `muscle`, z zadnjega mesta v cilju pri 129,6–130,7 s) je s tem v Klasični okoli 4. mesta (3.–5.), v Novi 2. ali 3.; v Zürichu (10 s hitreje od posnetka, `ris`, 160,9 s) v obeh 2. ali 3. Njegova posnetka (140,7 in 170,9 s) bi bila zadnja ali tik pred zadnjim.

| Drugod (3 semena, 3 krogi 2) | Klasična, hitreje 1. / 3. | Nova, hitreje 1. / 3. |
|---|---|---|
| Dirkališča (`muscle`) | Spa 4,9 / 5,0 %, Zandvoort 3,1 / 3,5 %, Sepang 4,3 / 4,8 %, Sakhir 4,0 / 3,9 %, Silkeborg 8,5 / 8,2 %, Štajerska 4,5 / 4,7 %, Montréal 5,3 / 5,1 %, Monte Carlo 7,8 / 7,0 % | Spa 5,5 / 5,1 %, Zandvoort 2,5 / 2,8 %, Sepang 4,1 / 4,0 %, Sakhir 4,0 / 4,0 %, Silkeborg 7,5 / 7,5 %, Štajerska 4,2 / 4,7 %, Montréal 5,1 / 5,2 %, Monte Carlo 6,9 / 6,5 % |
| Odprte ceste (`muscle`) | Chapman's Peak 5,9 / 5,6 %, Koror 9,2 / 8,7 %, Isuna 9,6 / 9,3 %, Llogara 5,0 / 4,2 %, Tatev 6,1 / 4,9 %, Sa Calobra (navzdol) 7,7 / 9,3 %, Krásna Hôrka (navzdol) 6,8 / 5,1 %; Killarney (prepad, kot težka) 0,1 / 0,7 % | Chapman's Peak 5,1 / 5,0 %, Koror 8,5 / 8,9 %, Isuna 9,0 / 8,9 %, Llogara 5,0 / 4,4 %, Tatev 6,1 / 5,2 %, Sa Calobra (navzdol) 7,9 / 7,6 %, Krásna Hôrka (navzdol) 6,3 / 6,0 %; Killarney (prepad, kot težka) 0,0 / −0,2 % |
| V klanec (`muscle`) | Tianmen 4,4 / 4,2 %, Izoard 4,1 / 3,7 %, Medeu 3,6 / 2,6 %, Trebević 3,7 / 2,7 %, Gudauri 3,3 / 2,7 %, Kotor 3,3 / 2,6 %, Furka 3,1 / 2,0 %, Los Caracoles 2,0 / 2,0 %, Pikes Peak 3,3 / 2,7 %, Hafit 1,4 / 1,1 %, Koli 2,4 / 2,0 %, Ujarrás 2,1 / 1,8 %, Cusco 2,7 / 1,7 %, Vaoala 3,0 / 2,7 %, Šipka 3,4 / 2,4 %, Bâlea 3,1 / 3,1 %, Rio do Rastro 4,2 / 3,3 % | Tianmen 4,3 / 3,8 %, Izoard 4,1 / 3,2 %, Medeu 3,6 / 3,1 %, Trebević 3,6 / 3,5 %, Gudauri 3,3 / 2,2 %, Kotor 4,2 / 3,4 %, Furka 3,0 / 2,3 %, Los Caracoles 2,1 / 2,0 %, Pikes Peak 3,0 / 2,4 %, Hafit 1,3 / 1,0 %, Koli 2,1 / 1,6 %, Ujarrás 2,0 / 1,9 %, Cusco 2,5 / 2,1 %, Vaoala 3,0 / 2,6 %, Šipka 3,3 / 2,9 %, Bâlea 3,1 / 2,9 %, Rio do Rastro 4,8 / 3,2 % |
| Dež (`ris`) | Suzuka 3,8 / 3,3 %, Zürich 10,4 / 9,9 %, Spa 6,0 / 5,8 %, Zandvoort 5,7 / 6,0 %, Silkeborg 8,7 / 8,5 % | Suzuka 3,7 / 3,6 %, Zürich 9,0 / 8,4 %, Spa 5,6 / 5,6 %, Zandvoort 2,6 / 2,4 %, Silkeborg 7,4 / 6,7 % |
| 12 avtov (`ris`) | Suzuka 5,0 / 4,5 %, Zürich 9,8 / 9,4 %, Spa 5,5 / 5,6 %, Silkeborg 7,0 / 6,5 % | Suzuka 3,8 / 3,7 %, Zürich 8,2 / 8,3 %, Spa 4,6 / 4,8 %, Silkeborg 8,1 / 7,1 % |
| 16 avtov (`ris`) | Suzuka 4,8 / 4,7 %, Zürich 9,0 / 8,1 % | Suzuka 3,7 / 3,5 %, Zürich 8,4 / 8,3 % |
| 3 krogi (`ris`) | Suzuka 5,2 / 5,4 %, Zürich 9,8 / 9,6 %, Silkeborg 8,6 / 8,4 % | Suzuka 3,8 / 3,6 %, Zürich 8,6 / 8,1 %, Silkeborg 8,0 / 7,9 % |

- **Poškodbe in izleti** (trki »Realistična«, privzeti v igri; vse meritve zgoraj, 712 dirk, po 1342 tekmecev na težavnost in fiziko; težka → super težka): Klasična 0,015 → 0,017 poškodbe na avto (največ 0,16 → 0,21), dotikov ograje 69 → 58, izletov 90 → 74, vrnitev na cesto 6 → 2; Nova 0,0008 → 0,0010, dotikov ograje 100 → 6, izletov 1 → 0. Padcev in odstopov ni.
- **Sprememba vremena med dirko** (`ris`, 12 avtov, 5 krogov, Spa, Sepang in Silkeborg, 2 semeni, z dežja na suho in nazaj): 4,5–8 % hitrejši v Klasični in 3–7,5 % v Novi; poškodbe na avto 0,013 → 0,007 in 0,001 → 0,002, dotikov ograje 14 → 43 (rahli, največ v Silkeborgu), vrnitev na cesto 1 → 1, brez padcev in odstopov.
- **Vseh 80 avtov**, vsak v svojem polju na Suzuki, v Zürichu, na Kororju in na Chapman's Peaku (1280 dirk): vsi so hitrejši, povprečno 3,5–8,5 % (najmanj `mravlja`, 1–4 %). Poškodbe na avto Klasična 0,011 → 0,008, Nova brez razlike, vrnitev na cesto 26 → 1, brez padcev in odstopov.
- **Omejitve**: razmerje med progami je odvisno od ovinkov (Zürich dvakrat toliko kot Suzuka), v klancu so razlike med progami od 1 do 5 %. V Zürichu s prometom je na 490.–560. m mesto, kjer tekmec pozno preklopi s prehitevanja na sledenje (skupno vsem težavnostim); na super težki je tam nekaj več škode (povprečno 0,045 proti 0,023, merjeno pred popravki iz pregleda).
- **Testi**: `tests/rivals.test.js`, razdelki 3–5 (klanci, Killarney v 4b); kariera `tests/kariera-krog.test.js`, `tests/kariera-pot.test.js`, `tests/kariera-mesta.test.js`; glava posnetka `tests/browser/napake-posnetek.test.mjs`.

## Stanje

- 4. 11. 2026: korak 1 narejen (orodje z avtopilotom za primerjavo, test `tests/voznja.test.js`, glava posnetka v `js/game.js`, preverjanje v `tests/browser/napake-posnetek.test.mjs`); čaka posnetke uporabnika.
- 4. 11. 2026: korak 2 kot poskus na Tianmnu (5 posnetkov; veja `ai-linija/korak-2`, osnutek #305 z oznako »predogled«, predogled `beta/305/?voznja=1`). Uporabnik je poskus preizkusil: »sem stestiral, mnogo bolje bravo!« #300 je zaprt, njegova vsebina gre na `main` v #305 (en krog testov). Vprašanje `ai-linija-privzeto` na strani Odločitve: ali tekmeci po njegovi vožnji veljajo za vse brez stikala.
- 5. 11. 2026: #305 v vrsti za `main` (14. mesto, #316). Odgovora na `ai-linija-brez-posnetkov` in `ai-linija-privzeto` sta zapisana v razdelku Korak 2: posnetki drugih prog pridejo, stikalo ostane do objave na Google Play. Odgovor na `dez-sneg-oprijem` (izbira 3, dež in sneg bolj drsita) je nova tema: `docs/dez-sneg.md` (na `main` v #329).
- 8. 11. 2026: korak 3 v #305 (odločitev uporabnika na `ai-linija-brez-posnetkov`, možnost 2): slog na vseh pravih progah (`VOZNJA_SLOG`, `voznjaIzSloga`), test v razdelku 7; #305 je prvi v vrsti za `main`.
- 9. 11. 2026: #305 na `main` (ob 5.35, 4a24ef5, squash). Ostane: profili drugih prog, ko pridejo posnetki uporabnika (`tools/voznja.mjs --js`), in stikalo `?voznja=1` do objave na Google Play.
- 30. 12. 2026: super težka ima svojo linijo in poznejše zaviranje (razdelek »Super težka«). Prejšnja rešitev iz #605 (višja spretnost in dodatek tempa na isti liniji; 24. 12. 2026, K175 in K188) ni šla na `main` in je s tem nadomeščena.
