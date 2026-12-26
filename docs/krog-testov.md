# Krog testov na GitHubu

Načrt in odločitve za krajši krog testov (`.github/workflows/tests.yml`, `tests/run.js`). Naročilo koordinacije »VSE SEJE 2« 5. 11. 2026:
krog traja do 3 h, zadnji del brskalniških testov je blizu omejitve 160 min; pospeši ga varno, **brez izklapljanja ali preskakovanja
testov in brez manj preverjanj**. Pull request #321. Opis delovanja za uporabo je v `tests/README.md` (razdelek o GitHubu).

## Kje gre čas (meritve 5. 11. 2026)

Šest uspešnih krogov 1229–1246 (3 na `main`, 3 v pull requestih), časi testov iz povzetkov v dnevnikih poslov:
- **Krog** je trajal 101–189 min. Kritična pot je najdaljši del brskalniških testov: 98–114 min (4 deli, 54–114 min); Fizika, AI in
  dirke 23–43 min, Vozila 21–28 min.
- **Deli niso bili enako dolgi**: `SECS` je bil iz enega teka (4. 11.), čas istega testa pa se med stroji razlikuje do dvakrat (memory
  36–70 min). Hitrost stroja (mediana razmerij čas/mediana čez teste ≥ 20 s v poslu) je bila 0,51–1,34, pri brskalniških poslih 0,65–1,34.
- **Krogi na `main` so čakali** 10–86 min na prejšnjega (`concurrency`, odločitev `ci-main-krog`).
- **Podvojeni krogi**: krog na `main` po združitvi je znova testiral kodo, ki jo je pull request že prestal, krogi po potisku samo
  dokumentov (`docs/vrsta.md`, načrti) pa kodo prejšnjega kroga. Vsak krog je ~7 h stroja (~425 min poslov) in zasede 6 od ~20 poslov,
  ki jih GitHub izvaja hkrati. Krog pull requesta, ki je bil združen med tekom (potisk svežega `main` tik pred združitvijo), je tekel do konca.
- Priprava posla (checkout, Node, `npm ci`, Playwright) traja ~25–30 s, zagon brskalnika in igre malo. Spodnja meja je test memory
  (~61 min na stroju srednje hitrosti): trikrat gre skozi vse proge in primerja 2. krog z zadnjim, zato ga ne delimo.

## Odločitve

1. **Brskalniški testi v 6 delih** (prej 4). `SECS` iz median 6 krogov, vsak čas preračunan na stroj srednje hitrosti; vsak del ~61 min,
   memory sam v svojem delu. Simulacija s hitrostmi strojev iz meritev (20.000 žrebov, +2 min priprave): kritična pot povprečno
   **~76 min (p90 ~83)**, prej ~112 (p90 ~126). Skupni čas strojev ostane enak (+2 dela × ~1 min priprave); 8 težkih poslov namesto 6,
   zato gresta dva cela kroga hkrati še vedno pod ~20 poslov.
2. **Ista koda samo enkrat**: posel Koda izračuna prstni odtis kode (`node tests/run.js --koda`: pot, način in vsebina vsake datoteke
   commita razen `.md`; `KODA_MD` = `.md`, ki ga test bere kot podatke: `docs/gorske-proge.md`). Posel Zapis po krogu, v katerem so uspeli
   vsi težki posli, shrani artefakt `koda-<odtis>` (30 dni). Krog z odtisom, ki ima artefakt iz teka tega repozitorija (ne iz forka), težke
   posle preskoči in požene samo posel Dokumenti (`node tests/run.js --dokumenti`: testi `MD_TESTS`, ki berejo `.md`, ne da bi jih
   imenovali: imena znamk v vseh datotekah, zamrznjene datoteke testnih prog, tudi `docs/proge/<id>.md`, viri prog v »Zaslugah« korenskega `.md`, `viri.test.js`; 25. 11. 2026). »Igra v brskalniku« je v tem
   primeru zelen (preskočeni posli štejejo kot uspešni).
   - Odpade: krog na `main` po združitvi pull requesta, če se je `main` po njegovem zadnjem krogu spremenil samo v `.md`; krog po potisku
     samo dokumentov (pull request ali `main`); krog drobnega pull requesta samo z `docs/vrsta.md`.
   - Ne odpade: vsaka sprememba kode, testov, slik, podatkov ali `KODA_MD`; koda, katere krog ni uspel; ročni zagon (razen z izbiro
     `preskoci`, za preverjanje preskoka).
   - Varovala (`tests/shards.test.js`): odtis v začasnem repozitoriju (`.md` ne spremeni odtisa; koda, `KODA_MD`, pravice, preimenovanje
     in datoteka `c.md.js` ga); vsak `.md`, ki ga test bere po imenu, je v `KODA_MD`; vsak test, ki našteje datoteke repozitorija, je v `MD_TESTS`,
     ki so tudi v naborih, posel Dokumenti pa jih požene.
3. **Zaprtje ali združitev pull requesta prekine njegov tekoči krog** (`pull_request` tipa `closed` v isti skupini `concurrency`; posel
   Koda ob `closed` ne teče, zato ne teče nič). Tak krog ni več nikomur potreben: kodo po združitvi preveri krog na `main`.
4. **Samo Chromium headless shell** (`playwright install --with-deps --only-shell chromium`): testi tečejo v njem, celoten Chromium je
   odveč prenos.

## Krog po vrsti spremembe (odločitev uporabnika 9. 11. 2026)

Odločitev (tabla #382, komentar 6737933880, točka 3): pull request, ki spreminja samo proge, dobi kratek krog (cilj ~30 min namesto
~1,5 h), samo dokumente samo teste dokumentov, kodo igre celoten nabor; celoten nabor teče enkrat na noč na `main`. Testov, ki padajo,
ne preskakuj in ne izklapljaj: sprememba samo izbere, kateri nabor teče pri kateri vrsti spremembe. Pull request #577.

- **Razvrstitev** (posel Koda; `node tests/run.js --krog [--base <ref>] [--head <ref>]`, `tests/lib/krog.js`), datoteke od osnove do commita:
  - `dokumenti`: samo `.md` in datoteke v `docs/` (razen `KODA_MD`) → posel Dokumenti.
  - `proge`: vsaka datoteka je lastna datoteka prave proge ali skupna datoteka, v kateri so spremenjeni samo vnosi teh prog → kratek krog.
    Lastne: `js/tracks/<id>.js`, `js/data/<id>.js`, `js/world-<tema>.js` (tema samo pravih prog; z njo gredo proge, katerih svet gradi z
    njo, `World.ext.<tema>`), `tests/<id>[-x].test.js`, `tests/browser/<id>[-x].test.mjs`, `tools/<id>/`, slike in posnetki v `assets/` in
    `maketa-menija/` z id-jem v imenu, nova zastava. Skupne (`SKUPNE`): vrstice skript prog v `index.html` in `garaza.html` (nova proga za
    vsemi drugimi: vrstni red `Core.TRACKS`), novi prevodi v `js/lang.js` (vsak z novim ključem), vnosi prog v `js/routes.js`,
    `js/menu-data.js`, `js/menu.js`, `tools/menu-globe.mjs` (tudi nova država ali zastava), v referencah `tests/golden/*.json`,
    `tools/menu-corners.json` in `maketa-menija/orodja/proge_igra.json`, seznami testov in `SECS` v `tests/run.js`, `CRASH_AT` v
    `tests/lib/sim.js`. Različica proge (`variantOf`, npr. `pikesg`) gre s progo.
  - `vse`: vse ostalo → celotni nabori. Koda igre in skupna koda prog (`js/core.js`, `js/render.js`, `js/world.js`, skupni `js/world-*.js`
    npr. `world-prelaz.js`, `tools/proga/`), testi, orodja, delovni tokovi; datoteka testne proge (zamrznjena), izbrisana proga, nova proga
    pred drugimi, drug vnos v skupni datoteki, dodana ali izbrisana skupna datoteka, napaka pri razvrstitvi.
- **Osnova**: pull request se primerja z `main` (prvi starš združitvenega commita), potisk na `main` z zadnjim uspešnim krogom na `main`
  (tudi nočnim): tako ne uide koda, katere krog je odpadel (vmesni krogi na `main`) ali padel. Nočni in ročni zagon: vse.
- **Kratek krog** (posla »Kratek krog (Node)« in »Kratek krog (brskalnik k/4)«; `node tests/run.js --kratek <id,id> --files <datoteke>
  node|browser [--shard k/4]`): povezani testi spremenjenih datotek (kot `--related`), testi čez vse proge (`PO_PROGAH`: golden, races,
  serpentine, lestvica, smoke, world, perf, gfx, memory) samo na teh progah (`PROGE`, `tests/lib/sim.js`: neznana ali testna proga je
  napaka, `--update` s `PROGE` tudi) in varovalo testnih prog. Deli po časih s temi progami (`PROGA_SECS`: stalni del in ena proga v s).
  »Igra v brskalniku« je zelen, ko so zeleni vsi deli kroga, ki je tekel. Uspel kratek krog shrani artefakt `kratek-<odtis>`: krog iste
  kode ga upošteva samo, ko je tudi sam vrste `proge` (krog na `main` po združitvi takega pull requesta odpade); `koda-<odtis>` (celoten
  nabor) velja za vsako vrsto.
- **Hitri krog** (O-8-8, 8. 12. 2026; posel »Hitri krog (k/n)«): pull request in potisk na `main` vrste `vse` poženeta samo povezane teste spremenjenih
  datotek (`node tests/run.js --related --quiet --files <datoteke> --shard k/n`), celoten nabor ponoči in ob ročnem zagonu. Od 9. 12. na 4 delih, od 11. 12. na 8 delih (#1738: 4 deli presežejo 30 min;
  matrika, deli po času testov `SECS`, `fail-fast: false`, `timeout-minutes: 60`); od 22. 12. ima pull request 1–8 delov, kot jih rabi, od 23. 12. pull request in potisk
  12 delov, kadar je najdaljši od osmih po `SECS` nad 30 min in pri dvanajstih vsaj 5 min krajši (korak »Deli Hitrega kroga«); del brez testov konča zelen. »Igra v brskalniku« je zelen, ko so
  zeleni vsi deli. Cilj do 30 min (UKAZ 23.40); `golden.yml` teče samo v Združevanju, enkrat na sveženj (vhod `proge` mora našteti vse spremenjene proge, sicer se ustavi: `tools/golden-seznam.js`). Posel Koda (korak »Golden v PR«) opozori
  (`::warning::` in povzetek), če pull request spreminja `tests/golden/`; golden v PR ne gre (`docs/varcevanje.md`, točka 5).
- **Golden po delih** (22. 12. 2026, uporabnik): ena osvežitev se razdeli na do **3** vzporedne dele po progah (`golden-deli.yml`, `tools/golden-deli.js`;
  do 2 progi in kratki seznami manj), združitev preveri vnose in naredi en commit. `trki.json` ni po progah: pri vseh progah (ali s »trki« v vhodu `proge`) ga zapiše natanko en del. Zakaj 3: GitHub nam hkrati izvaja **največ 20 poslov** (izmerjeno iz
  začetkov in koncev 815 poslov 21. in 22. 12. 2026, `gh api repos/…/actions/runs/<id>/jobs`: 20 večkrat doseženih, nikoli več; dneva nista zajeta v
  celoti). Dve osvežitvi × 3 dele = 6 poslov, testom ostane 14 (Hitri krog jih rabi 8 in nekaj kratkih); s 4 deli bi jih 12. Prej 71–172 min (7 zagonov),
  po delih ocena ~25–60 min in čakanje na prost stroj (ocena, še ne izmerjeno).
- **Odmrznitev prek `golden.yml`** (22. 12. 2026, uporabnik: »Vpis prek golden.yml«, Zürich): vhoda `odmrzni` (en id) in `razlog` (odločitev z datumom),
  samo skupaj in samo na izrecno prošnjo uporabnika za to progo (razlog jo mora imenovati, veja jo mora spreminjati, sicer se zagon ustavi), dodata v isti commit vpis v `tests/golden/testne-proge.json`; združitev se ustavi, če se
  spremeni katera druga zamrznjena proga. Brez njiju datoteka ostane enaka.
- **Samo en avto** (22. 12. 2026, uporabnik: pull request enega avta ali ene proge preveri samo ta avto ali to progo): če so spremenjene samo lastne
  datoteke avtov (`js/cars/<id>.js`, z njim njegove slike v `assets/cars/` in testi z njegovim imenom) in dokumenti, Hitri krog požene iste povezane teste, `deli` in `fleet` pa samo s temi avti
  (`AVTI=<id,id>`, `tests/lib/avti.js`; nastavi ga `tests/run.js --related`, tudi lokalno; neznan avto je napaka). `fleet` preveri še vozila, v katerih
  polju avto dirka; `browser/garage` do `garage-5` samo servis, dele in dvigalko teh avtov (celoten potek dela samo za avto, na katerem ta del preverja garažo: `V_GARAZI`); ob spremembi skupne kode garaže teče garaža cela. Vse avte preveri noč. Promet, cisterna, dodatki `<id>-x.js` in skupna koda (tudi `js/garage3d.js`): vsi avti. Ena proga: kratek
  krog (zgoraj). Slika ali video v `docs/` (23. 12. 2026) testov ne izbere več po besedah v svojem imenu (`…-meni-…png` je prej pognala teste menija).
- **Čas kratkega kroga** (meritve 9. 11. 2026 z eno progo, Bâlea, preračunano na stroj srednje hitrosti; `PROGA_SECS`, delež na progo
  iz `SECS` s 43 pravimi progami): z eno progo smoke 526 s (z vsemi progami 1684 s), memory 548 s (3661), perf 111 s (2034), gfx 71 s
  (950), world 39 s (970). Brskalniški testi nove proge (datoteka proge, `index.html`, prevodi, reference, poti) so v 3 delih po ~16–17
  min, štirih prog (zbirna veja) po ~20 min, samo datoteke in opisa proge po ~12–13 min; Node (povezani testi in testi čez vse proge, za novo progo 18 testov) teče vzporedno v svojem poslu, ~5–6 min. S pripravo posla
  (~2 min) kratek krog traja **~20 min** (na počasnem stroju ~25–30 min), prej ~1,5 h; stroji ~1 h namesto ~8 h na krog.
- **Nočni krog** (`schedule` 1.13 UTC: 2.13 pozimi, 3.13 poleti): celoten nabor na `main`; odpade, če je ista koda že prestala celoten nabor
  (`koda-<odtis>`). Svoja skupina `concurrency` (ne čaka na kroge po združitvah). Težki posli zunaj pull requestov ob padcu shranijo imena
  padlih testov (`TEST_PADLI`, artefakti `padli-*`, 7 dni); posel **Vzrok** (nočni ali ročni krog na `main`, ki je padel) v povzetek
  zapiše združitve od zadnjega zelenega nočnega kroga, kaj je spremenila vsaka in katera je spremenila, kar padli testi preverjajo
  (`node tests/run.js --vzrok --od <sha> --padli <datoteka>`, povezava kot pri `--related`).
- **Varovala**: `tests/krog.test.js` (razvrstitev na 17 primerih v začasnem repozitoriju, `PROGE`, `--krog` za delovni tok),
  `tests/shards.test.js` (deli obeh matrik, vsak test s `trackIds` v `PO_PROGAH`, sestava kratkega kroga, njegovi deli do 30 min).
- **Preverjeno na vejah** (9. 11. 2026): `nove-proge/seoul` in `nove-proge/ella` → proge; `nove-proge/llogara` → vse (`js/world-prelaz.js`,
  `tools/proga/`); `nove-proge/tuzla` → vse (`js/core.js`, `js/game.js` …); zadnjih 25 združitev na `main`: vrsta in pravila → dokumenti,
  ostale → vse.

## Meja telefona na pull requestu z grafiko (O-2-14, 2. 12. 2026)

- Ločen delovni tok `.github/workflows/meja-telefona.yml` (ne v `tests.yml`): na vsakem pull requestu, ki spremeni `js/**`, `assets/**`,
  `index.html` ali sam test z mejo (filter `paths`; osnutek ne), požene `tests/browser/perf.test.mjs` s `PERF_TEZKE=2`: samo pravi progi z
  največ oglišči v `tests/golden/perf.json` (najbolj obremenjeno mesto in povprečje; zdaj Sa Calobra in Batangas), ~1 min testa, ~3 min posla.
- Meja ostane ista (300 klicev risanja, 900 tisoč oglišč in referenca proge; `perf.json` se ne spreminja). Presežena: posel je rdeč z
  napako v slovenščini (proga, klici, oglišča, meja) in preglednico v povzetku posla. Vse proge meri še naprej celoten nabor in nočni robot.
- Drugi korak istega posla (14. 12., odločitev uporabnika): `tests/browser/atlas-telefon.test.mjs`, zemljevid Atlas na telefonu (844 × 390,
  zaslon 2×): ≤ 25 klicev, ≤ 250 tisoč oglišč, sličica ne počasnejša od najtežje dirke na istem stroju (30 sličic/s); ~1 min.

## Ocena prihranka

- Krog pull requesta ali `main` s spremenjeno kodo: ~110 → ~76 min (najdaljši del ~65–85 min, odvisno od stroja).
- Krog iste kode (dokumenti, `docs/vrsta.md`, združitev brez sprememb kode na `main` vmes): ~2 h → ~5 min, prihranek ~7 h stroja.
- Združen pull request s tekočim krogom: prihranek do ~7 h stroja; manj poslov pred krogom na `main`, zato krajše čakanje v vrsti.
- Krog po vrsti spremembe (9. 11. 2026): pull request samo prog ~1,5 h → ~20 min (stroji ~8 h → ~1 h), samo dokumenti ~5 min tudi,
  ko ista koda še ni bila preverjena; celoten nabor še enkrat na noč na `main` (odpade, če se koda od zadnjega celotnega nabora ni spremenila).

## Osvežitev `SECS`

Ko se kak dolg test zelo podaljša (smoke, memory, perf, gfx in world z vsako progo) ali je kritična pot nad ~90 min:
1. Iz zadnjih uspešnih krogov (vsaj 3, mešano `main` in pull requesti) vzemi povzetke posla »Igra v brskalniku (k/10)« (vrstice
   `OK  browser/<test> (<s> s)` za `=== summary`).
2. Za vsak posel izračunaj hitrost: mediana razmerij čas/`SECS` čez teste ≥ 20 s. Čas vsakega testa deli s hitrostjo njegovega posla.
   Od 12. 12. 2026 spet po en brskalniški test naenkrat (`TEST_BROWSER_JOBS` 1; z dvema hkrati, #1392, so v krogu 48867331708 padli
   telefon pod mejo sličic ter denar, lang in menu-2 na `page.goto`), test node teče poleg (`TEST_JOBS` 2).
3. V `SECS` vpiši mediano po krogih (zaokroženo na sekundo), padajoče. `node tests/shards.test.js` preveri, da so deli enako dolgi
   (najdaljši največ 15 % nad povprečjem), `node tests/run.js browser --shard 1/10 --list` izpiše dolžine delov.

**22. 11. 2026** (pregled nestabilnih testov): poslov je bilo 97–119 min, memory in memory2 2950–3200 s, del 1–2 blizu meje posla. `SECS` je
zdaj iz enega celotnega kroga na `main` z 68 pravimi progami (run 44994892896, vseh 169 testov, brez preračuna): vsak del ~105 min, memory in
memory2 vsak v svojem delu le s kratkimi testi, smoke in smoke2 v različnih delih (smoke je 18. 11. na `main` dosegel mejo pred delitvijo).
Nestabilna `m45` in `cars-ui`: fiksni zamiki zamenjani s čakanjem na stanje (zaslon igre, postavitev tri sličice enaka, napis na zaslonu).

**23. 11. 2026** (#1021, še na `SECS` 5. 11.): del 3/6 s perf (3785 s) in menu (nad 30 min, ustavljen) presegel 160 min, stroj ~1,3-krat
počasnejši. perf 2900 s, menu 1400 s (preračunano na srednji stroj); šest delov bi bilo ~107 min, na počasnem stroju čez mejo, zato
**8 delov** po ~80 min (na stroju 1,5-krat počasnejšem ~120 min), memory, memory2, perf in crash vsak v svojem delu. Noben test ni
izpuščen, meje testov so zaradi višjih `SECS` višje (perf ~97 min, menu ~47 min).

**23. 11. 2026** (#1031, preobremenjeni stroji): v osmih delih (run 45153277100) 64–109 min, v šestih na #953 (run 45165119735)
94–115 min. `SECS` je zdaj mediana treh krogov (22. 11. `main`, obe meritvi 23. 11., preračunano na srednji stroj; memory 3365 s,
perf 2629 s, memory2 2577 s): **10 delov** po ~61 min (na stroju 1,5-krat počasnejšem ~90 min), memory, memory2 in perf vsak v svojem
delu. 11 delov bi bilo ~56 min (memory sam je meja), 8 delov ~76 min.

**22. 11. 2026** (pregled nestabilnih testov): poslov je bilo 97–119 min, memory in memory2 2950–3200 s, del 1–2 blizu meje posla. `SECS` je
zdaj iz enega celotnega kroga na `main` z 68 pravimi progami (run 44994892896, vseh 169 testov, brez preračuna): vsak del ~105 min, memory in
memory2 vsak v svojem delu le s kratkimi testi, smoke in smoke2 v različnih delih (smoke je 18. 11. na `main` dosegel mejo pred delitvijo).
Nestabilna `m45` in `cars-ui`: fiksni zamiki zamenjani s čakanjem na stanje (zaslon igre, postavitev tri sličice enaka, napis na zaslonu).

## Zavrnjeno ali možnost za pozneje

- **11 delov**: ~56 min, en stroj več na krog; več kot 11 ni boljše (memory ~56 min je meja). Odloči koordinacija.
- **Več testov hkrati v enem poslu**: en test porabi ~3,2 od 4 jeder (programski WebGL, SwiftShader); hitreje ne bi bilo, nestabilnost bi rasla.
- **Delitev testa memory**: z 68 progami je bil memory nad 2 h, zato je od 18. 11. 2026 v dveh delih (`memory2.test.mjs`, vsaka druga proga; vsak del primerja 2. krog z zadnjim čez svojo polovico, trki in razbijanja v prvem). Od 22. 12. 2026 je prva polovica razdeljena še na tri dele (`memory4.test.mjs`, `memory5.test.mjs`): vsaka spremenjena vrstica v `memory.test.mjs` je v »Hitrem krogu« pognala ~56 min dolg test, posel pa ima mejo 45 min (#1790); zdaj po ~23–29 min, vse proge ostanejo preverjene (v dveh delih je imel `memory4` tri petine prog, ~40 min, in 23. 12. ni prišel pod mejo 38 min; cela polovica je na `main` ponoči trajala 47 in 85 min, odvisno od stroja). Enako world (`world2`) in gfx (od 23. 12. 2026 v šestih delih, `gfx` do `gfx6`, vsaka šesta proga, da noben del hitrega kroga ne traja nad ~10 min; garaža iz istega razloga v petih, `garage` do `garage-5`, vozni park v treh, `fleet` do `fleet-3`, vsako tretje vozilo, `tests/lib/fleet-deli.js`), od 19. 11. 2026 še smoke (`smoke2`: vsaka druga proga, demo, dež in vožnje do cilja v drugem delu; z vsemi progami čez 60 min), od 26. 12. 2026 v šestih delih (`smoke` do `smoke6`, `tests/lib/smoke-deli.js`: vsak do ~20 min tudi na počasnem stroju, 60 s na progo; polovica prog je v hitrem krogu dosegla mejo 38 min).
- **Predpomnilnik Playwrighta**: ~5 s na posel, ne odtehta zapletov.
- **Preskok po imenih spremenjenih datotek** (samo `.md` proti prejšnjemu commitu): odtis primerja vso kodo z že preverjeno, zato zajame tudi
  združitev na `main` in ne zgreši kode, ki je prišla iz drugega pull requesta. Razvrstitev po vrsti spremembe (9. 11. 2026) zato na `main` primerja
  z zadnjim uspešnim krogom, ne s prejšnjim commitom.
- **Zaščite pull requesta** (9. 12. 2026, Matej; pravilo od 22. 12. 2026, potrdil uporabnik): posel `Zaščite` v `tests.yml` (`tools/ci-zascite.js`, test `tests/ci-zascite.test.js`; na osnutku ne teče) preveri, kar s squashem pride na `main`, ne vsakega starega commita veje.
  - **Imena modelov**: napaka samo v naslovu in opisu PR; v sporočilih commitov opozorilo. Naslov, popravljen po zagonu, preveri šele nov zagon (potisk ali osnutek in spet »Ready for review«), ne »Re-run«.
  - **`tests/golden/**`**: glava proti `main` po ključih (`perf.json`, `proge/<id>.json`, `testne-proge.json`; druge datoteke cele). Spremenjena vrednost mora biti zadnja, ki jo je na veji zapisal commit `golden.yml` (avtor github-actions[bot], zadeva »golden: osvežitev (Actions)«; O-1-32), ali z `main`. Ročna vrednost pade tudi v spojitvenem commitu (prej se ti niso šteli); ročna, ki jo je poznejša osvežitev prepisala ali jo je veja vrnila, ne. Dovoljena sta izbris ključev proge, ki jo PR izbriše (`js/tracks/<id>.js`), in preselitev iz stare oblike v `proge/<id>.json` z enakimi vrednostmi (#1848). Edina izjema (uporabnik 23. 12. 2026): zapis dovoljenja in odtis `tests/troisrivieres.test.js` iz #1932, natanko ta vrednost (`IZJEMA` v skripti). Spojitev, ki obdrži starejšo vrednost z `main`, je samo opozorilo.
  - **Česa ne ustavi** (enako kot prej): kdor lahko potiska, lahko ponaredi avtorja in zadevo commita ali v svojem PR spremeni skripto. Varuje pred pomotami, ne pred namerno prevaro; spremembo `tools/ci-zascite.js` ali posla v `tests.yml` zato pregleda človek ali koordinacija.
  - `posnetki.yml` teče samo na PR z oznako `posnetki` (in ročno na veji, primerja z `main`).
- **Sporočilo squasha** (predlog, 22. 12. 2026): vedno **naslov PR in prazno besedilo**. Repozitorij privzeto v besedilo squasha zapiše sporočila vseh commitov, pri PR z enim commitom pa vzame za naslov naslov commita, zato bi stara imena modelov prišla na `main`. Združevanje naj pošlje oboje samo: `gh api -X PUT repos/<lastnik>/<repo>/pulls/<n>/merge -f merge_method=squash -f commit_title="<naslov PR> (#<n>)" -f commit_message=""`. Trajna rešitev, ki velja tudi za `auto_merge` in gumb na strani: nastavitev repozitorija »Default commit message« za squash na »Pull request title« (odloči uporabnik; ni spremenjeno).
