# Fizika 2: načrt (1. 1. 2027)

Samo načrt, brez kode v igri. Osnova: veja `zbirna/krog18` (c5dcc553). Številke vrstic veljajo za to stanje.
Oznake: **[koda]** prebrano v kodi na navedeni vrstici, **[sklep]** sklepano iz kode, ni izmerjeno, **[ocena]** moja ocena brez meritve.

## Povzetek (preprosto)

1. Danes sta dve fiziki: Klasična (avto drsi po vnaprej določenem zakonu) in Nova (sile gum na dveh oseh).
2. Nova je namenoma naravnana tako, da vozi skoraj enako kot Klasična: enak oprijem (okoli 2,3 g), enaki časi, enaki tekmeci. Zato ni »kot v resnici«.
3. Predlog: tretja izbira »Fizika 2« z lastnim korakom vožnje: štiri kolesa, vsako s svojo obremenitvijo, prava teža na kolesih, vzmetenje, pravi pogon (spredaj, zadaj, štirikolesni) in podlage.
4. Klasična in Nova se ne spremenita niti za bit. To dokažejo obstoječi odtisi in golden; pred prvo kodo dodamo še manjkajoče odtise Nove ob dotiku.
5. Prvi korak je en avto (KAZE RS, zadnji pogon) na eni progi (Zandvoort, Nizozemska), samo kronometer, brez tekmecev in spleta. To preizkusiš ti.
6. Šele po tvojem »ok« sledijo ostali avti, tekmeci, medalje in splet.
7. Največja odločitev: ali ima Fizika 2 pravi oprijem (ovinki približno tretjino počasnejši, časi daljši) ali oprijem igre (hitrosti kot zdaj).
8. Ocena dela: prvi preizkus 10–15 ur sej, celota 44–68 ur sej; tvojega preizkušanja skupaj okoli 5 ur. To je ocena, ne meritev.
9. Pravili »Fizika vožnje se ne spreminja« in »od 15. 12. samo proge in popravki« temu nasprotujeta: potrebna je tvoja izrecna izjema in odločitev, ali pred 1.0 ali po njej.

## 1. Kako je fizika danes izbrana in kje teče

| Kaj | Kje | Opomba |
|---|---|---|
| Nastavitev »Fizika vožnje«: Klasična, Nova | `index.html:234` (`data-set="phys"`, gumba `cs`, `nova`) | [koda] |
| Privzeta vrednost `phys: 'cs'` | `js/game.js:58` | [koda] |
| Vse, kar ni `nova`, postane `cs` | `js/game.js:110`, `physOf` `js/game.js:112` | [koda] tretja vrednost bi se danes tiho spremenila v Klasično |
| Velja od naslednje dirke | `js/game.js:932` | [koda] |
| Avto: `this.phys` je `cs` ali `nova` | `js/core.js:3736` | [koda] |
| Dirka: neznana fizika postane `cs` | `js/core.js:8785` | [koda] |
| Razcep koraka: `stepNova` ali `stepCS` | `js/core.js:4423`; `stepCS` `:3829`, `stepNova` `:4079` | [koda] |
| Stalnice Nove `NVK`, pomoči `NVASSIST`, krivulja gume `nvCurve` | `js/core.js:2878`, `:2967`, `:2974` | [koda] |
| Mesta z vejo `c.phys === 'nova'` zunaj koraka (trki, prikolica, podlaga, tekmeci) | okoli 40 v `js/core.js`, na primer `:3104`, `:5969`, `:6327`, `:6418`, `:8823`, `:9146` | [koda] preštel z iskanjem, ne ročno pregledal vsakega |
| Tekmeci: profil hitrosti iz oprijema avta | `Race._prof`, `js/core.js:9134`, oprijem `:9144`; razpon hitrosti polja po fiziki `:8823`; grebeni `:9146` | [koda] |
| Medalje: `medalTimes(d, phys, …)` in tabela `MED_NOVA` | `js/core.js:52–109`; tabelo piše `tools/medalje-nova.mjs` | [koda] Nova: časi Klasične, daljši za toliko odstotkov, kolikor je krog samovoznika daljši |
| Rekordi: ključ se konča z `@cs` ali `@nova` | `recKey`, `js/game.js:181` | [koda] |
| Lestvica: `PHYS = ['cs', 'nova']` | `js/lestvica.js:26`, ključi `:238` | [koda] |
| Najboljše vožnje: `FIZ = ['cs', 'nova']` | `js/najboljse.js:13`, `:116` | [koda] |
| Splet: gostitelj pošlje `phys` v nastavitvi dirke | `js/game.js:6541`, `:6544` | [koda] |
| Splet: prejemnik sprejme samo `nova`, sicer `cs` | `js/game.js:6584`; dirka z `on.phys` `:3385` | [koda] |
| Splet: tuji avto je postavljen iz poslanih stanj | `js/core.js:6383` (`c.net`) | [koda] vsak računa svoj avto |
| Šola vožnje, kvalifikacije, demo, Pikes legende berejo `physOf()` | `js/game.js:3675`, `:3302`, `:2549`, `:4070`, `:4086` | [koda] |

## 2. Kako testi danes varujejo Klasično in Novo

- **Golden** (`tests/golden.test.js`, glava `:1–12`): vsaka proga × 5 postavitev, 60 s, stanje vseh avtov zgoščeno vsakih 10 s, primerjano s `tests/golden/proge/<id>.json` (74 datotek). **Teče samo v Klasični**: `PHYSICS = ['cs']`, `tests/lib/sim.js:23`. [koda]
- **Brez dotika** (`tests/brez-dotika.test.js`, glava `:1–12`): sha256 čez položaj, smer in hitrosti vsakega avta po vsakem koraku, 64-bitno; 22 stalnih prizorov na Jezeru in Toskani, v Klasični in Novi, suho in dež, boksi, prikolica; odtisi v `tests/brez-dotika.odtisi.json`. To je bitni dokaz za vožnjo brez dotika. [koda]
- **Širša primerjava z drugo različico kode**: `node tools/trki/brez-dotika.mjs --proti <osnova>` (prave proge, skoki, boksi). [koda, orodja nisem pognal]
- **Vedenje**: `tests/nova.test.js` (335 vrstic), `tests/nova-zavijanje.test.js`, `tests/cs-handling.test.js`, `tests/medalje-nova.test.js`; trki `tests/golden/trki.json`. [koda]
- **Vrzel** [sklep]: Nova z dotikom (trki, ograje, gneča) nima bitnega odtisa po progah, ker golden teče samo v Klasični. Fizika 2 se bo dotaknila prav teh vej (`c.phys === 'nova'`), zato je treba vrzel zapreti **pred** prvo kodo (korak 0).

## 3. Kaj pri Novi še ni kot v resnici

Nova je po zasnovi »Klasična s silami gum«: volan zahteva isto krivino kot v Klasični, motor, menjalnik, zavore, upor, klanci in skoki so skupni bloki Klasične (`js/core.js:2872–2877`). [koda]

| Področje | Kako je v Novi | Kako je v resnici | Vrzel |
|---|---|---|---|
| **Raven oprijema** | Bočno 2,24–2,37 g (`:2797`, `:2879`), zavore 2,6 g, pogon 1,8 g (`:2623`), moč motorja × 1,75 (`:2976`) [koda] | Cestni avto na suhem asfaltu okoli 0,9–1,1 g bočno [ocena]; predpis za zavore osebnih vozil zahteva vsaj 6,43 m/s² (0,66 g) srednjega pojemka (Pravilnik ZN št. 13-H, preizkus tipa 0) | Hitrosti v ovinkih so okoli 1,5× resničnih [sklep: koren razmerja oprijema] |
| **Prenos teže, vzdolžno** | Samo 35 % resničnega (`hK: 0.35`, `:2885–2886`), z utemeljitvijo, da bi pri 2,3 g sicer dvignilo zadek; delež osi omejen na 25–75 % (`:4224–4225`) [koda] | Prenos = masa × pospešek × višina težišča / medosna razdalja, v celoti | Zaviranje v ovinek in odvzem plina premalo spremenita ravnotežje |
| **Prenos teže, bočno** | Ga ni: dve osi (»kolesarski« model), notranje in zunanje kolo nosita enako (`:2872`); v Klasični je samo člen za obrabo (`:3858`) [koda, sklep] | Zunanji kolesi nosita več; ker oprijem gume z obremenitvijo raste počasneje od obremenitve, os z večjim prenosom izgubi oprijem prej | Ni vpliva stabilizatorjev, širine koloteka, dviga notranjega kolesa |
| **Gume: krivulja** | Četrt sinusa do vrha pri 6,9° spredaj in 8,6° zadaj, nato padec na 85 % (`:2880–2882`, `:2974`); trenjski krog z utežjo 1,1 (`:2887`) [koda] | Vrh bočne sile cestne gume pri nekaj stopinjah, odvisen od obremenitve; vzdolžni zdrs kolesa ima svojo krivuljo; sila se gradi z zamikom (relaksacijska dolžina) [ocena, splošni učbeniki dinamike vozil] | Ni vzdolžnega zdrsa kot stanja (blokada, zdrs pogonskih koles sta pravili, ne vrtenje kolesa), ni občutljivosti na obremenitev, ni zamika |
| **Gume: toplota, obraba** | Hladne samo po menjavi v boksih, −10 % (`:164–167`); obraba in zmesi samo na progah z boksi (`js/game.js:3400`, `js/core.js:2423–2432`) [koda] | Temperatura in obraba delujeta ves čas | Za prvo različico ni nujno; označeno kot poznejši korak |
| **Vrste pogona** | Pogon je delež oprijema osi: FF prednja, AWD povprečje, sicer zadnja (`:4143`); stalni deleži `0,68 / 0,6 / 0,62 / 0,55` (`:4202`); delež prednjih koles pri pogonu `1 / 0,4 / 0` (`:4257`) [koda] | Navor gre skozi diferencial na kolesa; odprt diferencial vrti razbremenjeno kolo, zapora ga omeji; motor zavira pogonsko os | Ni diferencialov, ni vrtenja posameznega kolesa, štirikolesni pogon ima stalno delitev |
| **Vzmetenje** | Karoserija nima svojih stanj. Izjeme: robnik dvigne kolo na vzmeti (`kerbH`, `kerbW`, `:2953`), greben in kotanja spremenita obremenitev, zglajeno v 0,1 s (`gz`, `gzT`, `:2931`, `nvLoad` `:3149`); nagib se samo nariše (`js/render.js:8497`, `:8508`) [koda] | Nagib, poklon in počep na vzmeteh in blažilnikih določajo, kako hitro se teža prenese | Prenos teže je takojšen; ni razlike med mehkim in trdim avtom |
| **Podlage** | Tabela deležev oprijema: trava 0,66, pesek 0,58, makadam 0,8, tlak 0,88 (`:2834–2845`); mokro × 0,65, zima × 0,7, sneg × 0,45, led × 0,2 (`:2409`); peskolovi 0,30–0,50 g upora (`:2937–2941`) [koda] | Na sipki podlagi je vrh sile pri večjem zdrsu in blokirano kolo rine material pred sabo; mokro je odvisno od hitrosti in globine vode [ocena] | Podlaga spremeni samo velikost, ne oblike krivulje; ni akvaplaninga |
| **Značaj vozil** | Avto ima maso, razdalji osi do težišča, višino težišča, pogon, moč (`:2231–2300`) in tri številke vožnje: oprijem, odzivnost, najmanjši polmer (`ARC`, `:2599–2610`); plast po pogonu `CSP` (`:2848`) [koda] | Značaj izhaja iz razporeditve teže, koloteka, gum, vzmetenja, diferenciala, aerodinamike | Razlike so naravnane številke, ne posledica zgradbe avta |
| **Pomoči** | »Sledenje zasuku«: navor do 8 rad/s², ki karoserijo vrti za potjo po zakonu Klasične (`yawAcc`, `:2909–2912`); pomoči `NVASSIST` (`:2967–2971`) [koda] | Vozilo nima zunanjega navora; stabilnostni sistem deluje prek zavor posameznih koles | V Novi del vedenja ni posledica gum |

## 4. Predlog: »Fizika 2«

**Načelo**: lasten korak `Car.stepF2`, lastne stalnice `F2K`, lastna tabela podlag in lastni podatki avtov. Nič skupnega se ne spreminja: skupne bloke Klasične (motor, menjalnik, upor) Fizika 2 samo kliče ali ima svojo kopijo.

**Model** (vse [ocena] zasnove, številke se določijo v koraku 1):
1. **Štiri kolesa**, vsako s svojo navpično silo: mirovanje + vzdolžni prenos (v celoti) + bočni prenos (razdeljen po togosti nagiba spredaj in zadaj) + aerodinamika + greben in kotanja.
2. **Guma**: ena krivulja za kombiniran zdrs (bočni kot in vzdolžni zdrs skupaj), vrh odvisen od obremenitve, sila se gradi z zamikom. Hitrost vrtenja vsakega kolesa je stanje.
3. **Pogon**: navor motorja skozi menjalnik na os, diferencial (odprt ali z zaporo), pri štirikolesnem delitev spredaj in zadaj; zaviranje z motorjem; razmerje zavor; ročna zavora blokira zadnji kolesi.
4. **Vzmetenje**: karoserija s tremi stanji (dvig, nagib, poklon) na vzmeteh, blažilnikih in stabilizatorjih. Risanje že bere `c.nvY`, `c.nvR`, `c.nvP` (`js/render.js:8497`, `:8508`), zato grafike ni treba spreminjati. [sklep]
5. **Podlage**: lastna tabela z vrhom, zdrsom pri vrhu in uporom za vsako podlago; sipke podlage z rinjenjem pri blokadi; mokro odvisno od hitrosti.
6. **Značaj vozil**: nova polja na avto (kolotek, delitev togosti nagiba, diferencial, razmerje zavor, vzmeti) v **ločeni** tabeli, da `MODELS` ostane nedotaknjen.
7. **Pomoči**: tri ravni ostanejo, vendar delujejo kot v resnici (omejitev navora, zaviranje posameznih koles), brez zunanjega navora.
8. **Korak računanja**: Nova že deli dolg korak na največ 1/120 s (`js/core.js:4077–4078`). Vrtenje koles je hitrejši pojav, zato Fizika 2 verjetno potrebuje 1/240 s ali delno implicitno rešitev. [ocena; poraba časa se izmeri z `tools/nova/bench.js`]

**Ločenost od Klasične in Nove**:
- Nova vrednost `phys: 'f2'`. Obstoječi pogoji `=== 'nova'` in `!== 'nova'` ostanejo črkovno enaki; `f2` dobi svoje veje ob njih. Pri trkih Fizika 2 uporabi poti Nove (prosti zasuk, odboj), to je okoli 40 mest, vsako z dodanim `|| f2` pogojem, ki je za `cs` in `nova` vedno neresničen.
- Mesta, ki danes `f2` tiho spremenijo v `cs` (`js/game.js:110`, `:6584`, `js/core.js:3736`, `:8785`), dobijo tretjo vrednost; privzeta ostane `cs` (`js/game.js:58`).
- Rekordi, lestvica in najboljše vožnje dobijo `@f2` (`js/game.js:181`, `js/lestvica.js:26`, `js/najboljse.js:13`); obstoječi ključi `@cs` in `@nova` se ne dotaknejo.
- Fizika vožnje v meniju: tretji gumb v isti vrstici (`index.html:234`). Po pravilu o meniju: 2–3 možnosti s slikami, en »ok«.

**Dokaz, da sta Klasična in Nova ostali bitno enaki** (v vsakem PR Fizike 2):
1. `node tests/brez-dotika.test.js`: vseh 22 odtisov enakih, brez `--update`.
2. `node tests/golden.test.js`: vseh 74 prog v Klasični enakih (ponoči na `main`, po pravilih golden ne gre v PR s kodo).
3. Novi odtisi Nove z dotikom iz koraka 0: enaki.
4. `node tools/trki/brez-dotika.mjs --proti <main>` na pravih progah.
5. Pregled razlike: v `stepCS`, `stepNova`, `NVK`, `CSK`, `ARC`, `CSSURF`, `MODELS`, `MED_NOVA` nobene spremenjene vrstice (preveri se z `git diff` po območjih vrstic).

## 5. Izbira avta in proge za prvi preizkus

**Avto: KAZE RS** (`kaze`, `js/core.js:2232–2233`): zadnji pogon, 1240 kg, težišče 1,20 m za prednjo osjo in 1,30 m pred zadnjo, višina težišča 0,46 m, 262 kW. [koda]
- Zadnji pogon najbolj pokaže razliko: zdrs zadka na plinu, odvzem plina v ovinku, zaviranje v ovinek. Štirikolesni pogon bi napake ravnotežja skril. [ocena]
- Je merilni avto obstoječih testov Nove (`tests/nova.test.js:4`) in merilo za pogrezanje v pesek (`js/core.js:2937`), zato so primerjave s Klasično in Novo že na voljo.
- Srednja masa in skoraj enakomerna razporeditev teže (52 % spredaj, izračun iz razdalj osi): brez posebnosti, ki bi jih morali najprej razložiti.

**Proga: Zandvoort, Nizozemska** (`js/tracks/zandvoort.js:32`): dirkališče, ni zamrznjena. [koda]
- Ima vse, kar Fizika 2 loči: nagnjena ovinka 32 % (`:43`), robnike (`:69`), peskolove (`:68`), pokošeno travo (`:67`), bokse (`:63`). Poleg nje ima polja robnikov in peskolovov samo še Montreal. [koda]
- Širina 11 m in izletne cone: napaka pri preizkusu ne konča v ograji.
- Ali je na `main` v enakem stanju kot na tej veji, nisem preveril.
- Meritve potekajo še na ravni testni ploskvi (`tests/lib/handling.js`), ki ni proga in se ne spreminja.

## 6. Koraki

| Korak | Vsebina | Izid | Seje [ocena] | Ti [ocena] |
|---|---|---|---|---|
| **0** | Odtisi Nove z dotikom (golden v Novi za nekaj prog ali razširjen `brez-dotika`), brez kode fizike | Vrzel iz razdelka 2 zaprta | 2–3 h | — |
| **1** | `stepF2` za KAZE RS na Zandvoortu: kronometer, suho, brez tekmecev, spleta, medalj; tretji gumb skrit za preizkusno stikalo | Predogled za tvoj preizkus, tabela meritev iz razdelka 7 | 8–12 h | 1 h |
| **2** | Popravki po tvojem preizkusu (do dva kroga) | Tvoj »ok« za vožnjo | 3–6 h | 1 h |
| **3** | Dež, zima, makadam, trava, pesek, robniki, skoki, prikolica | Ena proga vsake vrste podlage | 6–9 h | 0,5 h |
| **4** | Ostali avti po razredih (podatki o zgradbi, brez znamk), tovornjak in formula posebej | Vsi avti znotraj ovojnice razreda (`tests/fleet.test.js`) | 8–12 h | 1 h |
| **5** | Tekmeci: profil hitrosti po oprijemu Fizike 2, gneča, prehitevanje | Dirka z 12 avti, meritve iz `docs/gneca-meritve.md` | 8–12 h | 0,5 h |
| **6** | Medalje (`MED_F2` po vzoru `tools/medalje-nova.mjs`), rekordi, lestvica, najboljše vožnje, šola | Časi za vse proge z medaljami | 3–5 h | — |
| **7** | Splet: dogovor o fiziki, stare različice, trki med igralci | Dirka dveh naprav | 4–6 h | 0,5 h |
| **8** | Gumb v nastavitvah viden vsem, prevodi, `docs/igra.md` | Na `main` | 2–3 h | 0,5 h |

Skupaj **44–68 ur sej** in **5 ur tvojega preizkušanja** [ocena]. Po pravilih: ena naloga = ena seja do ene ure, majhni PR, slike zdaj in potem pred `main`.

**Na čem ocena temelji**: na obsegu Nove v kodi (korak okoli 345 vrstic, stalnice okoli 110, okoli 40 vej, testi okoli 660 vrstic) in na tem, da je Fizika 2 po stanjih približno trikrat večja (4 kolesa, vrtenje koles, 3 stanja karoserije). Koliko ur je v resnici vzela Nova, nisem mogel izmeriti (zgodovina na tej veji je plitva). Negotovost ocenjujem na ±50 %; največ tveganja je v koraku 5.

## 7. Kako se izmeri, da je boljša

Vse na ravni ploskvi (`tests/lib/handling.js`) in na Zandvoortu, isti avto, tri fizike v isti tabeli. Cilji so [ocena], razen kjer je vir.

| Meritev | Klasična, Nova danes | Cilj Fizike 2 |
|---|---|---|
| Ustaljen krog, največji bočni pospešek | 2,24–2,37 g [koda] | Po odločitvi O1: okoli 1,0–1,1 g ali oprijem igre |
| Zaviranje 100–0 km/h | 2,6 g, okoli 15 m [sklep: v²/2a] | Pri pravem oprijemu okoli 36–40 m (1,0–1,1 g) [ocena]; najmanj po Pravilniku ZN št. 13-H |
| Delež teže na prednji osi pri polnem zaviranju | omejen, 35 % prenosa [koda] | masa × pojemek × 0,46 m / 2,50 m, v celoti: pri 1 g +18 odstotnih točk [izračun] |
| Razlika obremenitve zunanje in notranje strani v ovinku | 0 [koda] | večja od 0, raste z bočnim pospeškom |
| Podkrmarjenje: kot volana proti bočnemu pospešku | ravno do vrha [sklep] | raste pred mejo; različno za pogon spredaj, zadaj in štirikolesni |
| Plin v ovinku, zadnji pogon, brez pomoči | zadek gre ven po pravilu `yp` [koda] | zadek gre ven zaradi zdrsa koles; z zaporo drugače kot z odprtim diferencialom |
| Odvzem plina v ovinku | majhen učinek [sklep] | nos zavije noter (prenos teže naprej) |
| Čas gradnje zasuka ob sunku volana | naravnan po Klasični [koda] | odvisen od vzmetenja; mehkejši avto počasneje |
| Blokada koles na suhem in na pesku | pravilo [koda] | na suhem daljša pot kot tik pred blokado, na pesku krajša [ocena] |
| Čas računanja, 100 avtov | `tools/nova/bench.js` | največ 1,5× Nove [ocena]; sicer daljni avti v poenostavljenem koraku |
| Bitna enakost Klasične in Nove | odtisi | enaki v vsakem PR |

Zadnja in odločilna meritev je tvoj preizkus: tri vožnje istega kroga (Klasična, Nova, Fizika 2) in kratek vprašalnik s kliki (zaviranje, vstop, izhod, robnik, trava).

## 8. Posledice

**Tekmeci.** Profil hitrosti tekmecev je izpeljan iz oprijema avta (`js/core.js:9144`). Nova zato namenoma drži iste hitrosti v ovinkih kot Klasična (`:2879`: »the AI's speed profile holds«). [koda] Če ima Fizika 2 drugačen oprijem, potrebuje svoj profil in svoje naravnane razmike, prehitevanje in zaviralne točke. Tekmeci morajo voziti isto fiziko kot igralec (danes velja fizika dirke za vse, `js/core.js:8785`). To je največji del dela (korak 5). Do takrat Fizika 2 samo v kronometru.

**Medalje.** Mehanizem že obstaja: časi Klasične, podaljšani za odstotek razlike kroga samovoznika (`js/core.js:52–56`, `:105–109`). Za Fiziko 2 enaka tabela `MED_F2`. Pri pravem oprijemu bodo odstotki veliki (desetine odstotkov namesto 1–5 %) [sklep], zato je treba preveriti, ali je zlata še dosegljiva za človeka, ne samo za samovoznika. Medalje, osvojene v Klasični in Novi, ostanejo. Kariera: odločitev O5.

**Rekordi, lestvica, duhovi.** Ločeni ključi `@f2`; nič se ne meša. Shramba ima že danes omejen prostor (duh na progo, vreme in fiziko, `js/shramba.js:6–9`): tretja fizika poveča število duhov za do polovico. [sklep]

**Igra na spletu.** Fiziko določi gostitelj (`js/game.js:6541`). Stara različica igre bi `f2` tiho vozila kot Klasično (`js/game.js:6584`), torej bi v isti dirki vozili različni fiziki. Zato: gostitelj ponudi Fiziko 2 samo, če jo vsi v sobi podpirajo, sicer Klasična. Vsak računa svoj avto, tuji so postavljeni iz stanj (`js/core.js:6383`), zato sinhronizacija koraka ni potrebna; trki med igralci gredo po poteh Nove. [sklep, nepreverjeno na dveh napravah]

**Zmogljivost.** Štiri kolesa in manjši korak pomenijo več računanja na avto. V gneči (12 avtov in več) velja meja ločljivosti ×0,8. Meritev v koraku 1, odločitev o poenostavitvi za daljne avte v koraku 5.

**Pravila.** `CLAUDE.md`: »Fizika vožnje se ne spreminja« (izjemi »Dež in sneg«, #605) in »od 15. 12. samo proge in popravki« (O-28-3); cilj 1.0 do 1. 1. 2027, kandidat 15. 1., izid 1. 2. 2027. Fizika 2 Klasične in Nove ne spremeni, je pa nova večja tema zunaj okvira 1.0. Potrebna je izrecna izjema (O2). Pred začetkom kode: vrstica v `docs/vrsta.md`.

## 9. Česa nisem preveril

- Nobene meritve nisem pognal (danes brez dolgih testov): vse številke vedenja so iz stalnic in komentarjev v kodi.
- Nisem pregledal vsake od okoli 40 vej `phys === 'nova'`; seznam je iz iskanja.
- Stanja `main` (krog 16) nisem primerjal s to vejo (krog 18).
- Številke iz stvarnosti z oznako [ocena] nimajo navedenega vira; pred korakom 1 jih je treba podpreti z javnimi viri in vpisati v `README.md`, »Zasluge«, če imajo licenco.

## 10. Odločitve zate

| # | Vprašanje | Možnosti | Priporočilo |
|---|---|---|---|
| **O1** | Raven oprijema Fizike 2 | **A** pravi oprijem (okoli 1 g, ovinki okoli tretjino počasnejši, časi daljši) · **B** oprijem igre (2,3 g, hitrosti kot zdaj, resnično samo vedenje) · **C** oboje v preizkusu koraka 1, izbereš po vožnji | **C** |
| **O2** | Kdaj | **A** po izidu 1.0 (1. 2. 2027) · **B** korak 0 in 1 zdaj kot izjema, ostalo po 1.0 · **C** vse zdaj | **B** |
| **O3** | Avto in proga preizkusa | **A** KAZE RS, Zandvoort · **B** KAZE RS, gorska cesta · **C** štirikolesni BURJA R7, Zandvoort | **A** |
| **O4** | Pomoči pri vožnji v preizkusu | **A** tri ravni kot zdaj · **B** samo brez pomoči in polna · **C** brez pomoči | **A** |
| **O5** | Fizika 2 v karieri | **A** dovoljena, isti pokali in zvezdice · **B** samo prosta vožnja in kronometer do nadaljnjega · **C** svoja lestvica kariere | **B** |
| **O6** | Splet | **A** Fizika 2 samo, če jo podpirajo vsi v sobi, sicer Klasična · **B** na spletu nikoli · **C** svoje sobe | **A** |
| **O7** | Toplota in obraba gum povsod | **A** ne v prvi različici · **B** da, od koraka 3 | **A** |
| **O8** | Ime v nastavitvah | **A** »Fizika 2« · **B** »Resnična« · **C** »Simulacija« | **A** |
| **O9** | Ko je Fizika 2 končana | **A** tri izbire ostanejo · **B** Nova se skrije (ostane v kodi) · **C** odločitev pozneje | **C** |
