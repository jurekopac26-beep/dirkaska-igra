# Tapini, Papua Nova Gvineja (kronometer s cisterno)

[← Vse proge](../../README.md#proge) · proga `tapini` (`js/tracks/tapini.js`, svet `js/world-tapini.js` na podatkovnem graditelju `js/world-gore.js`)

Zemljena cesta v gorah osrednje Papue Nove Gvineje blizu Tapinija (Tapini Highway). Proga 5 prog za cisterno (odločitve uporabnika 8. 11. 2026).

- **Samo cisterna, na čas**: TITAN CISTERNA (tudi če je igralec nima; `vehicle: 'cisterna'`), brez tekmecev in prometa; cilj je pripeljati cisterno do konca. Medalje (odločitev tapini-medalje = 1): čas avtopilota s cisterno × 1,02 (zlato), srebro in bron z razmiki `tools/nova-proga.mjs`; suho 87/91/98 s, dež 88/92/99 s (avtopilot 85,0 s in 86,3 s).
- **Odsek**: 965 m spusta s 606 na 515 m (−9,4 %, vmes pri 290–370 m kratek vzpon za ~4 m), dolgi ovinki (najmanjši polmer ~28 m). **Podaljšana 9. 12. 2026** (odločitev Mateja: proge pod 1:30 na ~1:30): prej 0,49 km (zlato 44 s), zdaj 0,98 km po isti cesti naprej proti severu (mostu Kone), začetek in pogled na štartu nespremenjena.
- **Cesta**: široka 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m), prej 4 m; brez ograje; na desni je teren prvih ~8 m v višini ceste (do ~1,3 m razlike), nato pada v sotesko (narisani teren 30 m od osi pri 66–965 m: 6 do 32 m niže), na levi travnat breg (30 m od osi 0 do 53 m više, mediana 18 m; na zadnjih ~200 m se začne šele ~20 m od ceste); sivo-rjava zemlja (kartica »barva ceste« 2, spodaj), 151 grbin (prvih 77 nespremenjenih, na podaljšku enako goste in visoke).
- **Površje** (razgibana cesta, odločitev uporabnika 9. 11. 2026): glinasta cesta, ki jo je zgradil buldožer. Kolesnice, razlito blato, rjave luže in hlodi, položeni počez čez najhujše blato, so od 25. 12. 2026 **narisani** (`cesta()` v `js/world-tapini.js`) in na vožnjo ne vplivajo; čutijo se samo grbine (`bumps`). Polja `relief` v `js/tracks/tapini.js` ne bere nobena koda; pravi relief ceste je `js/makadam-relief.js` (polje `cross`) in bi spremenil fiziko.
- **Svet** (dodelava, raziskava spodaj; od 25. 12. 2026 glej »Videz«): sklenjen zimzeleni gričevni deževni gozd, kjer ima WorldCover drevesa, z drevesi iz risanih listov (`gozd()`): po karti krošenj ~20 m na začetku, ~21 m levo pri 400–470 m, drugod ~13 m (±30 %), 3 m od roba ceste zaradi kamere, krošnja ne visi čez cesto; drevesaste praproti, mlada rast in gosta podrast do ceste (`podrast()`), strmine zaraščene; v višji kakovosti od ~60 m naprej sklenjena streha krošenj do nasprotnega pobočja (`dalec()`); v cilju le nekaj gledalcev; trava na grebenih; reka Loloipa v soteski na desni, pri 260 m po višinskem modelu ~120 m pod cesto (narisana globlje, ~195 m, ker voda po toku navzdol ne sme naraščati; `riverBeds`), v višji kakovosti vidna tam, kjer je WorldCover ne kaže pod gozdom (`reka()`); papige nad cesto, domači prašiči, podrta drevesa in štori ob cesti.
- **Komentator**: Tapini Highway, dolina reke Loloipa, proti mostu Kone, reka Loloipa (na spodnji polovici bližje, ~130–160 m desno; imena iz OSM); oštevilčenih ovinkov ni, zato brez `turnNos`.
- **Avtopilot**: največ 40 km/h (`aiVmax`), skozi serpentine po širši črti (`wideLine`).
- **Podatki**: sredinska črta iz OpenStreetMap; višine iz Copernicus GLO-30, grbine izmišljene, vsakič enake (uvoznik `tools/proga-uvoz.mjs`: `grbine`, `siri`); raba tal ESA WorldCover.
- **Lega ceste v pobočju** (22. 12. 2026, višine znova 23. 12. 2026): uvoznik je Copernicus GLO-30 bral pol slikovne točke (~15 m) zamaknjeno (popravek orodja: PR #2100); po pravilnem branju je štart 616 m, ne 637 m. Omejeni naklon uvoza (11 %, model pri 490–840 m pada ~23 %) cesto še vedno dvigne povprečno 9,8 m (od −15 m pri ~480 m do +33 m v cilju) nad model, zato je cesta zdaj 10 m niže (`dvig: -10` v `tools/predogled/proge.json`; prej −25, določen na zamaknjenih višinah): povprečna razlika do modela je −0,2 m, levo je breg, desno soteska. Trasa, grbine in medalje nespremenjene, potek višin je nov.
- **Brez padca čez rob** (22. 12. 2026): prejšnji `drops` (66–1060 m) se s terenom ni ujemal, avto je padel skozi vidna tla. Narisani teren pravega prepada ob robu nima nikjer, zato ga ni več v podatkih; padec čez rob ima samo Killar. `tests/browser/world.test.mjs` primerja `drops` vsake nezamrznjene proge z narisanim terenom.
- **Brez ograje, tudi nevidne** (želja uporabnika, 30. 12. 2026; `unfenced: [4, 0.02]` v `js/tracks/tapini.js`, vzorec Killar): avto zapelje s ceste in se zaleti v hrib (`rock`, 845 m na levi, 7,7 do 14 m od sredine ceste; pravilo iz `tools/brez-ograje.js`, a merjeno na **risanem bregu**, ki je do ~3 m nad mrežo terena; orodje samo bere mrežo, zato tu `--check` javi razliko in ga za to progo ne poganjaj z zapisom) ali v deblo (`js/data/ovire.js`, samo trki »Realistična«). Ko je sredina avta več kot 4 m čez rob ceste, ga igra takoj (0,02 s) vrne na cesto. Prej (6 m, 0,3 s) je cisterna pri veliki hitrosti obvisela do 42 m nad sotesko in tičala do 5,7 m v levem bregu; zdaj v 3780 vožnjah s ceste ne prvega ne drugega (31. 12. 2026). Padca ni. Čas in črta avtopilota sta do tisočinke enaka kot prej (medalje in rekordi ostanejo).
- **Približki**: naklon ceste je zglajen in omejen, zato je od modela ponekod še do ~23 m više (v cilju) ali ~25 m niže (pri ~480 m, tam je levi breg strmejši kot v modelu); širina reke Loloipa (12 m) ni v OSM, ocena; skale, grmovje, drevesa in živali so razporejeni po rabi tal in naklonu, ne po resničnih legah. Table generične, brez imen podjetij.

## Relief čez cesto (24. 12. 2026)

Želja uporabnika: vse makadamske ceste nagubane kot Killar. `js/makadam-relief.js`, `def.cross` v `js/tracks/tapini.js` (moč `K: 1.0`, seme 4701, `minR: 30`, `esses: true`, ker je cesta ozka in skoraj vsa v ovinkih); slika `docs/slike/makadam-relief-2412-tapini.webp` (prej/potem, suho, dež, noč). **Vožnja se spremeni prek podatkov proge**, koda fizike je nedotaknjena.

- Na cesti je 24 kolotekov, kotanj, grebenov in prečnih žlebov: od −0,36 do +0,11 m, prečni nagib v srednjih 60 % širine do 15 % (meja kot na Killarju), več kot 5 cm odmika na 52 % dolžine. Širine oblik so kot na Killarju (obe cesti sta široki 9 m). Prečni nagib (do 2,3 %) se vrti okoli sredine ceste; ob ovinkih s polmerom pod 30 m je cesta prečno ravna. Vzdolžne grbine (`def.bumps`) ostanejo.
- Relief se umakne (0 mm) na štartu, cilju in kontrolnih točkah; v ovinkih s polmerom pod 30 m ni prečnih žlebov in kotanj.
- Risanje: ista površina kot pod kolesi, merjeno tudi med oglišči in do roba ceste (odmik največ 1,7 cm); normale ceste sledijo površini, zato relief vidita sonce in žarometi. Na telefonu 139 klicev risanja in 564 tisoč oglišč (na najbolj polnem mestu 159 in 651 tisoč; meja 300 klicev in 900 tisoč oglišč).
- Vožnja (`node tools/makadam-relief.mjs tapini`, 80 avtov, suho in dež): vseh 160 voženj na cilj brez reševanja (prej enako), povprečni čas 38,5 s (prej 38,6 s), največ 0,2 m čez rob (prej 0,3 m), padcev 0.
- Rekordi: nov ključ `recId: 'tapini3'`. Medalje nespremenjene (časi so se spremenili za manj kot pol sekunde).
- **Predpostavka brez vira:** moč reliefa; številk o globini kolotekov viri ne dajejo.

## Raziskava kraja (dodelava, 28. 11. 2026)

- **Lega**: Tapini Highway (OSM: secondary, surface dirt), območje Goilala, provinca Central, južna stran gorovja Owen Stanley; začetek proge -8,4247, 146,9576, vožnja proti severu (Tapini). Cesta je dolga ~118 km od Hiritano Highway pri Arapokini do Tapinija in propada (javni opisi).
- **Višina in relief** (Copernicus GLO-30): cesta na ~515–606 m; desno teren 200 m od ceste na ~410–465 m (najnižje pri d≈390 m) (soteska reke Loloipa, OSM way 1386953679, ~208 m desno pri d≈260 m), levo se dvigne 100–250 m v 300 m.
- **Podnebje**: vlažno tropsko, deževna doba ~november–april (regionalni potopisni vir).
- **Rastje**: pod ~1000 m ni gorski, ampak gričevni/nižinski zimzeleni deževni gozd (ekoregija Southeastern Papuan rain forests; gorski gozd osrednjih gora šele od ~1000 m); WorldCover: drevesa ob večini ceste.
- **Kamnina in tla**: gorovje Owen Stanley je večinoma metamorfna kamnina celinskega izvora z bazaltnimi vulkaniti na vrhu (podatek za celo gorovje, ne za cesto); cesta je glinasta, buldožerska.
- **Gradnja ob cesti in zanimivosti do 60 m**: v OSM ni nič razen ceste (tudi ob podaljšku 9. 12. ne; reka Loloipa najbližje ~126 m) (ni stavb, mostov ali vasi), zato stavb ne dodajam. Bližje: posamezna hiša Awaluta (685 m), reka Alabule (1,4 km), Kone Bridge (~0,9 km za ciljem podaljšane proge), vas Bolubolu (1,8 km), zaselka Lotuava in Fanuma; šola v bližini nosi ime osebe in je izpuščena.
- **Viri**: OpenStreetMap (ODbL), Copernicus DEM GLO-30, ESA WorldCover 2021; Wikipedia: Southeastern Papuan rain forests, Owen Stanley Range, Central Range montane rain forests; oneearth.org (ekoregija); pnghausbung.com (članek o Tapini Highway). Nikoli Google.

- **Izletna cona** (izmerjeno v igri 9. 12. 2026, po podaljšavi: `node tools/izletna-cona.js tapini`): pregrada do 3 m od roba asfalta na 100 % dolžine (levo 100 %, desno 100 %, obe 100 %; povprečno 1,1 m od roba), več kot polovica: **obstoječa izjema izletne cone** (proga je že na `main`, ostane nespremenjena, odločitev O-2-1; ni napaka). Od 30. 12. 2026 nevidne ograje ni (zgoraj »Brez ograje, tudi nevidne«), meritev velja za prejšnje stanje.

## Rob ceste in pobočje (23. 12. 2026, `js/world-tapini.js`, `rob()`)

Tri izbire uporabnika s kartic (stran Odločitve) in popis po 200 m (issue #1627):

- **Barva ceste 2, sivo-rjava**: `road.gravel` je hladen odtenek, ker je tekstura zemlje sama toplo rjava; rob ceste (`road.shoulder`) je zdaj zemlja iste barve, prej siv kot ob asfaltu; prah za avtom je bolj siv. Širina, grbine in oprijem enaki.
- **Pobočje 3, napol zaraščeno** (472–560 m levo, od roba ceste do ~70 m): rjave lise gole zemlje med travo (6410 trikotnikov, položenih 7 cm nad teren, z mehkim robom), med njimi grmi, praproti in mlada drevesa 1,6–3,4 m (308 rastlin). Lega pobočja po Sentinel-2 (NDVI 0,42–0,55 na štirih datumih 2022–2024); oblika lis je izmišljena, vsakič enaka. Vzrok golega pobočja (plaz, vkop, stranska cesta): neznano.
- **Rob gozda 1, gosto podrastje in praproti do ceste**: na obeh straneh od 3,1 do ~13 m od osi praproti (2636, ob cesti nizke, dlje drevesne z debli do 1,6 m) in grmi (1567), gostejši, kjer ima WorldCover drevesa ali grmovje; sredina rastline najmanj 1,1 m od roba ceste, listi segajo do ~0,25 m od roba, nič na cesti, nič med gledalci, zavetji in trakom dneva dirke. Nad cesto ostane odprto (krošnje dreves ostanejo, kjer so bile). Brez trkov. (Razdalje in števila so za prejšnjo, 4 m široko cesto; od 25. 12. 2026 to izbiro izvede `podrast()`, glej »Videz«.)

**Obremenitev** (`PERF_ONLY=tapini node tests/browser/perf.test.mjs`, 844×390, nizka podrobnost): prej 119 klicev risanja na sličico (največ 138) in 435 tisoč oglišč (največ 527 tisoč); potem 119 (največ 138) in 584 tisoč (največ 663 tisoč). Meja 300 klicev in 900 tisoč oglišč drži. Vse novo je v obstoječih kosih pokrajine, zato klicev ni več. Primerjava v `tests/golden/perf.json` je stara (dovoli 609 tisoč) in je do ponovitve goldna rdeča.

**Ocena odsekov** (1–5, po slikah s kamero `chase` pri 60, 250, 430, 500, 545, 700 in 880 m):

| Odsek | Ocena | Razlog, če pod 4 |
| --- | --- | --- |
| 0–200 m | 4 | |
| 200–400 m | 4 | |
| 400–600 m | 3 | levo pri 400–470 m bi po virih moral biti gozd (krošnje ~21 m), v igri je travnat breg, ker skupni graditelj na strmini dreves ne sadi; desni breg pri 400–600 m se z modelom ne ujema |
| 600–800 m | 4 | |
| 800–965 m | 3 | levi breg se začne šele ~20 m od ceste, v modelu je ob cesti; višine dreves niso po odsekih |

**Ostane** (rabi skupno kodo `js/world-gore.js` ali novo izbiro videza, zato samo zapisano): gozd na strmini levo pri 400–470 m (narejeno 23. 12.); višine dreves po odsekih iz karte krošenj (narejeno 25. 12., `gozd()`); breg levo pri 800–965 m in desno pri 400–600 m; barva in gostota svetlo sivih skal (nimajo vira); globina reke; profil v meniju. **Neznano** (v virih ni): širina ceste, jarki in kolesnice, vrste dreves, vkop ob cesti, vzrok golega pobočja.

## Druga faza: gozd na strmini (23. 12. 2026, `js/world-tapini.js`, `strmina()`)

Proga prevožena s kamero `chase` pri 20, 100, 200, …, 900 in 950 m ter primerjana s popisom (issue #1627), OSM in višinami.

- **Narejeno**: skupni graditelj ne sadi dreves, kjer je naklon tal nad 1,2 (50°), zato so strma mesta z gozdom po ESA WorldCover stala kot goli zeleni bregovi (popis: 0–200 m levo, 400–470 m levo, 800–965 m desno; karta krošenj tam kaže sklenjen gozd, pri 400–470 m mediana 21 m). Zdaj tam stojijo ista drevesa (vrste, višine 10–26 m, odmik od ceste z `nearK`, nobena krošnja nad cesto), samo na tleh, ki jih graditelj izpusti, do 60 m od ceste, gostota 0,7 graditeljeve: 509 dreves. Napol zaraščeno pobočje 472–560 m ostane brez njih (kartica »pobočje« 3). Brez trkov, v obstoječih kosih pokrajine. Od 25. 12. 2026 to dela `gozd()`, `strmina()` ni več.
- **Meritev v igri** (levo, 8–60 m od osi, mreža 4 m): pri 400–470 m je 98 % točk gozd po WorldCover, 58 % jih ima naklon nad 1,2 (34 % nad 2,4: vkop, ker je zglajena cesta tam ~25 m pod modelom); pri 0–200 m 42 %, desno pri 800–965 m 43 %.
- **Nespremenjeno**: `js/tracks/tapini.js` (os, širina, rob trka, grbine, medalje), fizika in skupne datoteke; `tests/tapini.test.js` 5 od 5.
- **Obremenitev** (`PERF_ONLY=tapini node tests/browser/perf.test.mjs`): klici risanja 121 (največ 140) prej in potem; oglišča 584 → 731 tisoč na sličico (največ 663 → 826 tisoč). Meja 300 / 900 tisoč drži; primerjava v `tests/golden/perf.json` (609 tisoč) je stara in rdeča do ponovitve goldna.
- **Oglišča na telefonu** (23. 12. 2026, po pregledu na telefonu): izmerjeno na startu in na vsakih 200 m, stoječ avto, 844×390, nizka kakovost. Vzrok: drevesa na strminah in podrast so bili zliti v kose pokrajine, zato so se v celoti risali še enkrat za senco in niso imeli lahke oblike za daleč. Na startu podnevi: osnova 527 tisoč, podrast +136 tisoč, drevesa na strminah +163 tisoč. Zdaj so drevesa na strminah instancirana kot druga drevesa graditelja (daleč lahka oblika, senca iz grobe kopije), podrast je v svojih kosih po 65 m, na nizki kakovosti brez sence in dlje kot 100 m od kamere se ne riše. Start 826 → 598 tisoč podnevi in 812 → 586 tisoč ponoči; največ na progi 847 → 631 tisoč; klici risanja največ 140 → 155. Test obremenitve je spet zelen (največ 598 tisoč, referenca 609 tisoč). Na višjih kakovostih je videz enak; na nizki so sence gozda nekoliko redkejše. Spremenjena je samo `js/world-tapini.js`.
- **Ocena odsekov po tej fazi**: 0–200 m 4, 200–400 m 4, 400–600 m 4 (levo pri 400–470 m gozd stoji; desni breg še ne sledi modelu), 600–800 m 4, 800–965 m 3 (levi breg).

**Vprašanji za uporabnika** (odgovorjeni 23. 12. 2026: senca **A**, ostane; skale **A**, narejeno v tretji fazi; slike zdaj/potem: veja `slike/tapini-faza-2`, `docs/kanali/slike/partyslo/tapini-faza-2-pari.webp`):

1. **Senca gozda na cesti** (20 m in 400–470 m; drevesa na strmini zasenčijo cesto): **A** ostane, kot na cesti skozi gozd (priporočam) · B drevesa na strmini šele od 15 m od ceste, cesta svetlejša.
2. **Svetlo sive skale ob cesti** (nimajo vira; koda je skupna, `js/world-gore.js`, zato ni spremenjeno): **A** temnejše in mahovnate (priporočam) · B ostanejo · C redkejše.

**Ostane v skupni kodi** (samo opisano): breg levo pri 800–965 m in desno pri 400–600 m (`js/world-gore.js`, brežina ob cesti); višine dreves po odsekih (narejeno 25. 12. v `gozd()`, brez skupne kode); globina reke (`js/world-vrsic.js`); višinski profil v meniju (`js/routes.js`, še po starih višinah). Neznano ostane kot zgoraj.

## Tretja faza: temne, mahovnate skale (23. 12. 2026, kartica `tapini-skale` 1)

- **Narejeno**: skale ob cesti so temno sive (štirje odtenki), ploskve, obrnjene navzgor, pokriva mah, na bokih je v zaplatah. Barve kamna in mahu so **ocena** (brez vira). Skale zapore na dan dirke (`js/world-tapini-dan.js`) so ločene in ostanejo.
- **Skupna koda** (`js/world-gore.js`): `rocks` v slogu proge je `true` kot doslej ali `{ cols: [štiri barve kamna], moss: barva mahu }`; `mossOn()` spremeni samo barve že narisanih točk in ne porabi naključnega zaporedja. Stikalo ima samo Tapini.
- **Senca gozda na cesti** ostane (kartica `tapini-senca` 1).
- **Dokaz** (svet v brskalniku, pred in po, zgoščena vrednost vsakega polja, ob kontroli stara koda proti stari): pri Tapini so rob trka (`bl`, `br`) in vsa druga polja proge enaka (26 od 26), položaji in normale enaki (494.712 oglišč; razlika samo pri premičnem predmetu, tudi v kontroli); razlikujejo se samo barve v 14 kosih scene. Na `cusco`, `ghoufi`, `isuna`, `koli`, `krasnahorka`, `longyearbyen`, `mountbuller` in `ujarras` so polja proge enaka, razlike sveta samo pri predmetih, ki se med dirko premikajo. `cusco` niha med dvema stanjema (826.088 in 870.109 oglišč) že s staro kodo.
- **Obremenitev** (`PERF_ONLY=tapini node tests/browser/perf.test.mjs`): 139 klicev (največ 155), 513 tisoč oglišč (največ 598 tisoč).
- **Golden ni pognan**; po združitvi sta potrebna `world` in `perf` za `tapini`. Slike: veja `slike/tapini-faza-3`, `docs/kanali/slike/partyslo/tapini-faza-3-pari.webp`.

## Breg, senčni pasovi in noge dreves (24. 12. 2026)

Povzetek dela z veje `zbirna/788-majhni-10-2512` (commiti `433dcc190`, `8271ccb3b`, `5b13be84e`, `9475ba4c0`, `e62ae2942`). Tam je preračunano za 4 m široko cesto, tu je preneseno in preračunano za 9 m.

- **Breg B** (odločitev uporabnika 24. 12. 2026): breg se začne ob robu ceste in se enakomerno dviga do pravega terena; prej je bila ob cesti ravna polica, za njo skoraj navpičen breg. Višinski model GLO-30 (celica 30 m) vkop zgladi, zato resnične oblike ne pove.
- **Senčni pasovi**: stične sence so strm teren jemale za zid in ob njem risale temen pas z ostrim robom; pasov na naklonu nad 0,9 ni več (`brezPolic()`, tu 155).
- **Noge dreves**: drevesa z oporniki so na nižji strani pobočja visela (1621 od 4006 za več kot 0,3 m, največ 5,0 m); noga gre zdaj do najnižjih tal pod robom korenin (`foot()`).
- **Startno zavetje** stoji desno, 66 m za startom, ker levo ni več ravnih tal; drugo je levo pred ciljem. **Redar** s 434 m je na 426 m (viden šele od 28. 12., glej krog 7).
- **Gledalcev je manj**, tu 54 namesto 67 (na tisti veji levo na startu 6 namesto 108): graditelj na naklon nad 0,55 ne postavlja ljudi.
- **Rastje na strminah** (levo 0–460 m, desno 80–460 m, tla strmejša od 1,2) je zdaj del `podrast()`.
- **Ni preneseno**: `trees.foot` in `vergeCut` v `js/world-gore.js` (na `main` ju ni in ta veja ju ne rabi), spremembe `js/world-vrsic.js` in `js/data/ograje.js`, golden in slike.
- Preverjanje na tisti veji (vseh 26 polj proge enakih, šest poskusnih voženj na štiri decimalke) in njene meritve so v tamkajšnjem `docs/proge/tapini.md`.

## Popis razlik do resničnega kraja (25.–26. 12. 2026, veja `proge/tapini-videz-2512`)

Naročilo 25. 12.: proga naj bo čim bolj podobna resničnemu kraju. Vire sem bral **samo kot izvlečke iskalnika** (strani `pnghausbung.com`, `www.thenational.com.pg`, `repository.usp.ac.fj`, `ecoregions.worldwildlife.org` in `commons.wikimedia.org` iz okolja seje niso dosegljive), zato vir v tabeli pomeni »tako piše v izvlečku«. »Domneva« = vir za Tapini tega ne potrdi.

| Kaj | V resnici | Vir | V igri pred to vejo |
|---|---|---|---|
| Cestišče | 118 km zemljene ceste, odseki neprevozni, odneseni mostovi, blatni in močvirni deli, reke po nalivu narastejo; glina, ki jo je razril buldožer, globoke kolesnice, blatne jame, čez najhujše blato hlodi | NBC, januar 2026 (<https://www.nbc.com.pg/post/31353/goilala-communities-urge-government-action-on-deteriorating-tapini-highway>); kolesnice in hlodi: pnghausbung.com (raziskava 28. 11.) | gladek rjav trak z enako barvo od roba do roba; `relief` v `js/tracks/tapini.js` (kolesnice, hlodi, jame) ne bere nobena koda, zato se ni ne videlo ne čutilo |
| Rob ceste | širina, jarki in barva niso opisani; cesta naj bi rabila še veliko gramoza | izvleček brez jasne strani; ostalo **neznano** | ostra črta med rjavo in zeleno, tanek temen jarek |
| Brežina in usek | strma pobočja, po nalivih zemeljski plazovi; pri Liliope blato in kamenje do kolen (več kot 40 km od Tapinija) | The National (<https://www.thenational.com.pg/?p=4724>, <https://www.thenational.com.pg/?p=4926>); vkop ob cesti **domneva** | enobarvno zelen breg z ostrimi pregibi mreže 5 m |
| Kamnina | metamorfni skrilavci (Kagi): glinasti in peščeni sedimenti | izvlečka <https://gsa.confex.com/gsa/2020AM/webprogram/Paper352188.html>, <https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2021.652352/pdf>; za Tapini **domneva** | temne mahovnate skale (izbira uporabnika, ostane) |
| Gozd | nižje gričevni deževni gozd, nad ~1000 m gorski; na podobni višini (~665 m, West Koiari) gozd z drobnimi krošnjami; karta krošenj ob progi: mediana ~20 m na začetku, naprej 10–16 m | <https://www.oneearth.org/ecoregions/southeastern-papuan-rainforests/>, <https://bioone.org/journals/tropical-conservation-science/volume-8/issue-2/194008291500800202/Forest-structure-plant-diversity-and-local-endemism-in-a-highly/10.1177/194008291500800202.full>; ESA WorldCover 2021, karta krošenj | drevesa iz gladkih zelenih teles brez listov, ena višina za vso progo |
| Vrste ob cesti | *Piper aduncum* do 8 m, v večini provinc do ~2100 m, gost v vlažnih prahah; ob visokogorski cesti še bambus, kazuarina, *Ficus dammaropsis*, slonja trava (druga regija) | <https://research.wur.nl/en/publications/the-invasive-shrub-piper-aduncum-in-papua-new-guinea-a-review/>, <https://www.slideshare.net/IJAEMSJORNAL/ecological-study-along-the-highlands-highway-in-papua-new-guinea>; za Tapini **domneva** | zvezdaste praproti in enobarvni grmi iz nekaj ploskev |
| Travnati grebeni | visoka *Imperata* in *Saccharum spontaneum*, nizka *Themeda*; odprto drži požiganje | <https://ir.kagoshima-u.ac.jp/record/8284/files/AN1013531X_v23_p9-20.pdf> ali <https://ir.kagoshima-u.ac.jp/record/5241/files/AN1013531X_v20_p2-7.pdf> (Morobe), WWF; za Tapini **domneva** | ravna zelena barva brez trave |
| Soteska Loloipe | desno 110–210 m globoka, reka ~126 m od osi pri 260 m, druga stran se dvigne nad cesto (pri 250 m +158 m na 700 m); na 200–500 m gozd, naprej odprto; ob reki večinoma sklenjen gozd, odprta voda na ~12 % njene dolžine | Copernicus GLO-30, OSM, ESA WorldCover | teren se konča pri ~190–290 m z ravnim robom, zadaj prazna megla; reke ni (skupna koda riše vodo samo za jezera) |
| Stavbe | v 60 m od osi jih OSM ne pozna; najbližja (Awaluta) 685 m | OSM | jih ni, tako ostane |
| Podnebje, svetloba, megla | deževno december–marec, suho junij–september, marsikje nad 2500 mm na leto; o megli pri Tapiniju **ni vira** | <https://climateknowledgeportal.worldbank.org/node/3300> | svetloba in nebo sta delo drugih sej |

**Model višin**: pri 420–516 m levo je model že 6,65 m od osi 21–37 m nad cesto. GLO-30 je model površja s krošnjami (tam mediana ~21 m), zato je prava zemlja verjetno nižja (sklep, ne meritev).

## Videz (25.–26. 12. 2026, veja `proge/tapini-videz-2512`)

Samo narisano, v `js/world-tapini.js` in `js/world-tapini-dan.js`. Potek, širina 9 m, fizika, grbine, rob trka, kamere in skupne datoteke so nespremenjeni. Veljajo prejšnje izbire uporabnika: barva ceste 2, pobočje 3, rob gozda 1, skale 1, senca gozda A, breg B.

- **Cesta** (`cesta()`): kolesnice, razlito blato, rjave luže, hlodi počez, nazobčan rob s travo namesto ostre črte. Blato, kolesnice in hlodi so po virih, oblika kolesnic in mesta hlodov so **domneva**.
- **Breg in usek** (`breg()`, `usek()`): lasten pas tal do 16 m od osi na dolinski in do 27 m na gorski strani, z narisanimi listi in praprotjo ali z ilovico s kamni in koreninami. Na približno dveh tretjinah brega nad cesto je ob vznožju viden usek v ilovici, visok 0,8–2,2 m; videz in višina sta **domneva** (vir potrdi samo plazove in glino).
- **Podrast** (`podrast()`): 6956 praproti, 5068 grmov, 107 mladih dreves, vsak list najmanj 0,7 m od roba ceste; na strmini 1578 rastlin v ravnini tal. Oblike posnemajo praprot, *Piper* in travo; vrsti za Tapini nista potrjeni (**domneva**).
- **Gozd** (`gozd()`, `listje()`): 4227 dreves, 390 od tega na strmini, krošnje iz risanih listov (ena slika, narisana v kodi, brez tujih datotek), višine po odsekih iz karte krošenj. Dlje od 130 m od kamere je oblika preprostejša (`lazje()`).
- **Soteska** (`dalec()`, samo višja kakovost): od 62 m od ceste do nasprotnega pobočja streha krošenj po WorldCover in GLO-30, pogled je daljši (`out.fogAt` 3,4). Na NIZKI je soteska kot prej, nad njo je streha podrasti.
- **Loloipa** (`reka()`, samo višja kakovost): voda po osi iz OSM na 49 od 245 točk, kjer je WorldCover ne kaže pod gozdom; padec ~41 m na prvem ~1 km (GLO-30), zato brzice. Širina 12 m, barva vode in kamnita bregova so **domneva**.
- **Stavb ni**: OSM v 60 m od osi razen ceste nima ničesar; najbližja hiša (Awaluta) je 685 m daleč.

**Obremenitev** (na sličico, v oklepaju največ):

| | Izhodišče | Zdaj | Meja |
|---|---|---|---|
| NIZKA, `PERF_ONLY=tapini node tests/browser/perf.test.mjs` | 137 (148) klicev, 560 (596) tisoč oglišč | 137 (147) klicev, 496 (558) tisoč oglišč | 300, 900 tisoč |
| višja kakovost, 1280×720, 6 mest | 194 (215) klicev, 1586 (1910) tisoč oglišč | 190 (262) klicev, 811 (1055) tisoč oglišč | ni testa |
| gradnja proge ob nalaganju, prvič (ponovno), VISOKA | 0,5 (0,4) s | 1,5 (0,6) s | ni testa |
| isto, NIZKA | 0,5 (0,4) s | 0,8 (0,5) s | ni testa |

Prvo nalaganje je daljše, ker se slike krošenj, listja, blata in kamnov narišejo v kodi (brez datotek s slikami); ob ponovnem nalaganju so že narisane. Slika daljnih krošenj se na NIZKI ne riše, ker tam ni daljne strehe gozda.

**Preverjanje** proti izhodišču: vseh 91 polj proge (os, višine, širina, rob trka, grbine) je enakih, vožnja v `tests/tapini.test.js` ima enak izpis (cilj v 33 s, 0 reševanj). `ograje.test.mjs` je zelen. `world.test.mjs` je rdeč samo pri prstnem odtisu sveta, ker je svet namenoma drugačen (274 mrež namesto 361). `memory.test.mjs` (štirje krogi menjave prog): število oblik na grafični kartici po prvem krogu ne raste. V poskusnem spoju z `main` z dne 26. 12. (že z reliefom čez cesto, #2365) ni sporov, sloj ceste gre skupaj z voziščem in nič ne lebdi; vožnja je enaka zapisom na `main` (7 od 7), `perf.test.mjs` in `ograje.test.mjs` sta zelena: 138 (148) klicev, 516 (579) tisoč oglišč, sam `main` 138 (149) in 566 (601). Istega dne so poskusni spoji s skupnimi vejami `grafika/cesta-b-2512`, `rastje-2512`, `svetloba-2512`, `voda-nebo-2512` in `grafika/visinsko-vreme-2612` pregledani na slikah pri 150 in 430 m, vsi se izrišejo brez napak. S `cesta-b` je rob ceste malo bolj siv in kamnit; s `svetloba` v senčnih krošnjah izgine listje, ker `FLOOR` 0,205 vse temnejše točke dvigne na isto svetlost (z 0,1 listje ostane).

**Golden ni posodobljen**; po združitvi sta potrebna `world` in `perf` za `tapini`. **Slike**: veja `slike/tapini-videz-2512`, `docs/kanali/slike/partyslo/tapini-videz-2512-*.webp`.

**Ostane** (skupna koda, samo opisano): plasti megle (`cloudMist` v `js/render.js`) imajo oster rob, kjer sekajo teren in krošnje (start desno); leva stran je v mraku in v senci skoraj črna (430 m); levi breg pri 800–965 m; voda za `riverBeds`; višinski profil v meniju. Polji `relief` (v `js/tracks/tapini.js` in barve v `js/world-tapini.js`) ne bere nič; relief čez cesto (`cross`, #2365) je že na `main`, zato se lahko izbrišeta po združitvi te veje.

## Videz, krog 2: primerjava z resničnim krajem (27. 12. 2026, veja `proge/tapini-videz2-2712`)

Samo narisano, v `js/world-tapini.js`. **Fotografij nisem videl**: `commons.wikimedia.org` je v okolju seje zaprt, z iskalnikom pa proste fotografije ceste Tapini–Woitape nisem našel. Primerjava je zato po besedilih (izvlečki iskalnika) in po slikah iz igre; primerjava s prostimi fotografijami ostane odprta.

| V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|
| po nalivih z istega gozdnatega pobočja drsijo zemlja in drevesa na cesto, ostanejo blato, kamenje in skale | The National (<https://www.thenational.com.pg/?p=4724>, <https://www.thenational.com.pg/?p=4926>), Liliope, več kot 40 km od Tapinija; mesta, število in velikost v igri so **domneva** | breg nad cesto enakomerno zelen | trije sveži plazovi levo (108, 337 in 690 m po startu): jezik gole ilovice do ~24 m od osi, brez rastlin in dreves, na njem kepe, kamni in deblo s koreninami (`plaz()`, `kepe()`), vse za robom trka |
| na posekah v nižinskem papuanskem gozdu rastejo divje banane (*Musa*), pandan, *Macaranga*, *Piper aduncum* | <https://mdpi.com/1999-4907/13/3/434> (indonezijska stran otoka); za Tapini **domneva** | praproti, grmi in trava podobne višine | skupine divjih banan, 7,6–12,5 m od osi: zeleno steblo 1,5–2,8 m, dolgi listi s svetlo žilo, od vetra natrgani (`banana()`) |
| gozd z drobnimi krošnjami na podobni višini (West Koiari) | <https://repository.usp.ac.fj/id/eprint/11439/1/Katovai_et_al._2015b.pdf> | krošnje iz nekaj velikih zvezdastih listov | listi za tretjino krajši, šopov približno dvakrat več |

**Popravka po zadnjem pregledu**: slike listja, ilovice in krošenj se ob odhodu s proge sprostijo (`out.ownTex`), shranjene pa so ločeno po kakovosti. Štirje krogi Tapini–Jezero na NIZKI: na Jezeru ostane 45 slik (prej 49), oblik 127, nič ne raste. Obliki rastlin (bližnja in daljna) se sproščata že od prejšnjega kroga.

**Čas sličice na NIZKI proti `main`** (`main` fbedd94; 844×390, avto stoji, ista naprava s programskim risanjem, mediana 25 sličic, izmenično po dve meritvi). Krog 1 in prva oddaja kroga 2 sta bila za 30–45 % počasnejša od `main`; prejšnja tabela je primerjala samo s krogom 1 in tega ni pokazala.

| Mesto | `main`: klici, tisoč oglišč, ms | Pred popravkom, ms | Zdaj: klici, tisoč oglišč, ms |
|---|---|---|---|
| 60 m | 143, 589, 152–156 | 224–232 | 153, 601, 154 |
| 150 m | 149, 582, 156–158 | 212–217 | 146, 516, 157–159 |
| 430 m | 132, 555, 171–200 | 223 | 135, 497, 142–146 |
| 700 m | 130, 489, 168–171 | 223–248 | 132, 484, 150–157 |

**Vzrok in popravek**: čas gre v računanje pik, ne v oglišča. (1) Tla so se izrisala pred rastlinami in bregom, ki jih nato zakrijejo; zdaj se rastline in breg narišejo prej (`vrstniRed()`), slika je ista, prihranek 55–60 ms, velja za vse kakovosti (VISOKA na 60 in 430 m 342–345 → 268–280 ms, `main` 240–257). (2) Na NIZKI listi in breg berejo senco s petimi vzorci namesto sedemnajstih (`senca5()`), prihranek okoli 20 ms. V suhem se na NIZKI vidno (nad 40 od 255) razlikuje največ 0,03 % pik.

**Vrnjena saditev**: pas rastlin 17,5–27 m od osi v strnjenih zaplatah je bil v prvi oddaji pomotoma izklopljen (klic v komentarju); zdaj spet dela, zato so tudi nekatere banane drugje.

**Slike**: veja `slike/tapini-2712`, `docs/kanali/slike/biketraveler/tapini-2712/` (iste točke prej in zdaj, suho in dež). **Golden ni posodobljen** (`world` in `perf` za `tapini`).

## Videz, krog 3: svetloba, sence, drobni detajli (28. 12. 2026, veja `proge/tapini-videz3-2712`)

Samo narisano, v `js/world-tapini.js` in `js/world-tapini-dan.js`; os, širine, višine in trki so enaki. Novih zunanjih virov ni: sončne pege pod krošnjami, odpadlo listje in slamnata streha so **splošno znani pojavi v tropskem gozdu, za ta odsek domneva**.

| Kaj | Prej (krog 2) | Zdaj |
|---|---|---|
| rob sence krošenj na cesti in bregu | raven, oglat | listnat: mesto, kjer se bere senca, zamakne majhna ponavljajoča se slika šuma (`pege()`, `sonce()`) |
| cesta v senci | enakomerno temna | sončne pege, kot jih prepuščajo krošnje |
| breg in listje v senci | skoraj črna (430 m levo) | svetlejša od neba in osvetljenega listja okoli (`dno`, `list`, `nebo`) |
| rob ceste | čist | odpadlo listje in vejice s svojo senco, narisani v sliko ilovice (brez novih oglišč) |
| zavetje pri 60 m | gladka streha, videti kot škatla | streha iz prekrivajočih se vrst palmovih listov z neravnim robom, vsak šop svojega odtenka |

Okoli avta (2,2–4,2 m) se zamik sence izklopi, zato je senca avta ostra kot prej. Sence debel so ob robu rahlo vijugaste.

**Čas sličice proti `main`** (`main` ace6046; 844×390, avto stoji, kamera za avtom, ista naprava s programskim risanjem, mediana izmeničnih zagonov, riše vedno ena stran):

| Mesto | NIZKA suho, ms | NIZKA dež, ms | VISOKA suho, ms | NIZKA klici, tisoč oglišč |
|---|---|---|---|---|
| 60 m | 191 → 183 (−4 %) | 186 → 185 (−1 %) | 314 → 310 (−1 %) | 147 → 155, 600 → 619 |
| 150 m | 190 → 199 (+5 %) | 178 → 173 (−3 %) | 289 → 280 (−3 %) | 149 → 146, 589 → 525 |
| 430 m | 201 → 169 (−16 %) | 193 → 159 (−18 %) | 294 → 286 (−3 %) | 140 → 141, 591 → 512 |
| 700 m | 190 → 178 (−6 %) | 188 → 175 (−7 %) | 333 → 315 (−5 %) | 131 → 135, 502 → 495 |

VISOKA zdaj listje in breg senči s petimi vzorci (`senca5()`), kot prej samo NIZKA; s tem je pokrit strošek peg.

**Slike**: veja `slike/tapini-2712`, `docs/kanali/slike/biketraveler/tapini-2712/krog3-*`. **Golden ni posodobljen** (`world` in `perf` za `tapini`).

## Videz, krog 4: značaj kraja (28. 12. 2026, veja `proge/tapini-videz4-2712`)

Samo narisano, v `js/world-tapini.js`; os, širine, višine in trki so enaki.

| Kaj | Prej (krog 3) | Zdaj |
|---|---|---|
| potoka čez cesto (~96 m, ~604 m) | ju ni bilo | mokra temna struga z več nitmi vode in belino na stopnjah, kamni, na cesti blato, naplavljen prod in tanke niti vode (`potoki()`) |
| rastje na bregu in pod cesto | praproti, banane, mlada rast | še pandani z opornimi koreninami (`pandani()`) |
| vsek levo ob cesti | gladka ilovica | tanke nagnjene, mahovnate plasti skrilavca (`skrilavec()`) |
| soteska Loloipe | samo gozd | pet krp oblaka na nasprotnem pobočju, samo VISOKA (`oblaki()`) |
| senca v dežju | kot na soncu: pege, listnat rob | brez sončnih peg, na cesti pol svetlejša, prebrana z enim vzorcem (`tpG`) |

**Viri.** Mesti potokov: odtok po višinskem modelu Copernicus GLO-30 (celice 16 m), cesto prečkata grapi pri ~90–110 m (prispevna površina 1,9 ha) in ~600–620 m (5,6 ha). Hitre reke, globoke doline in od vode poškodovana cesta: NBC PNG, januar 2026 (prebran samo izvleček v iskalniku). Pandani z divjimi bananami in makarango: MDPI Forests 13/3/434 (izvleček); članek opisuje opuščene vrtove pri Manokwariju, ne gozda pri Tapiniju, zato je za Tapini to domneva. Skrilavec: metamorfne kamnine Kagi, že navedene zgoraj. **Domneva**: širina in videz potokov, število pandanov, oblaki v soteski (za Tapini vira nisem našel). Snega tu ni.

**Popravek kroga 3.** Neodvisni pregled je krog 3 zavrnil, ker je bila VISOKA v dežju do 7,5 % počasnejša od `main`. V dežju je nebo zaprto in sonce šibko, zato tam zdaj ni peg, senca pa se bere enkrat namesto pet- ali sedemnajstkrat. Sliki listja in blata na cesti imata na VISOKI anizotropijo 2 namesto 4.

**Čas sličice proti `main`** (`main` ace6046; 844×390, avto stoji, kamera za avtom, ista naprava s programskim risanjem, mediana izmeničnih zagonov, riše vedno ena stran):

| Mesto | NIZKA suho, ms | NIZKA dež, ms | VISOKA suho, ms | VISOKA dež, ms | NIZKA klici; tisoč oglišč |
|---|---|---|---|---|---|
| 60 m | 185 → 187 (+1 %) | 185 → 154 (−17 %) | 305 → 299 (−2 %) | 293 → 277 (−5 %) | 147 → 159; 600 → 651 |
| 150 m | 170 → 171 (0 %) | 166 → 142 (−15 %) | 278 → 280 (+1 %) | 276 → 264 (−4 %) | 149 → 150; 589 → 548 |
| 430 m | 199 → 169 (−15 %) | 181 → 132 (−27 %) | 280 → 278 (−1 %) | 263 → 256 (−3 %) | 140 → 143; 591 → 537 |
| 700 m | 189 → 178 (−6 %) | 179 → 144 (−20 %) | 295 → 291 (−1 %) | 283 → 265 (−6 %) | 131 → 135; 502 → 512 |

VISOKA v dežju z obrnjenim vrstnim redom strani: `main` je počasnejši za 6, 8, 1 in 9 %. Ob potokih (NIZKA suho, pred popravkom dežja): 88 m +2 %, 590 m −8 %.

**Slike**: veja `slike/tapini-2712`, `docs/kanali/slike/biketraveler/tapini-2712/krog4-*`. **Golden ni posodobljen** (`world` in `perf` za `tapini`).

## Videz, krog 5: materiali od blizu (28. 12. 2026, veja `proge/tapini-videz5-2712`)

Samo narisano, v `js/world-tapini.js`; os, širine, višine in trki so enaki.

| Kaj | Prej (krog 4) | Zdaj |
|---|---|---|
| glina na cesti (`glina()`) | barvne lise, kolesnice samo temnejše | kolesnice in grude imajo relief, na dnu so mokre, na suhih krpah razpokane plošče (samo VISOKA), med kolesnicami bilke trave |
| skrilavec v vseku (`skr`) | lubje dreves na ploščah | svoja slika: tanke plasti, razpoke, rja in mah |
| lubje (`lub`) | mehke proge | brazde, prečne razpoke, krpe lišaja, mah ob vznožju |
| hlodi čez blato | enobarvni | lubje in žagani konci |
| mlake | svetle, koničaste | temne, s svetlejšim plitvim robom in odsevom neba na eni strani |

Plazova in gola zemlja brega so kot v krogu 4 (videz plazov je odprta odločitev uporabnika). Na SREDNJI listje in breg berejo senčno sliko enkrat (`ena` v `sonce()`), daljna pobočja (`dalec()`) pa svojo sliko enkrat, od zgoraj, namesto trikrat.

**Viri.** Novih virov ni: glina, skrilavec in stanje ceste so iz virov zgoraj. **Domneva**: velikost razpok, količina lišaja in mahu, trava med kolesnicami.

**Nova svetloba (`main` 593f2a6, #2403).** `js/render-svetloba.js` vsako točko, temnejšo od najmanjše svetlosti `FLOOR`, dvigne nanjo; temna mesta med listi so bila vsa pod njo, zato so krošnje, breg in daljno pobočje postali ploske zelene lise. `vzorec()` v `js/world-tapini.js` najmanjšo svetlost upošteva za površino kot celoto (njena barva × povprečna svetlost slike), vzorec na njej pa ostane. Na NIZKI najmanjše svetlosti ni, zato tam ni spremembe.

**Čas sličice proti `main`** (`main` 593f2a6; 844×390, avto stoji, kamera za avtom, ista naprava s programskim risanjem, mediana izmeničnih zagonov, riše vedno ena stran; vse v ms):

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 60 m | 188 → 184 (−2 %) | 217 → 180 (−17 %) | 262 → 236 (−10 %) | 233 → 210 (−10 %) | 383 → 319 (−17 %) | 367 → 286 (−22 %) |
| 88 m | 183 → 180 (−1 %) | 212 → 171 (−19 %) | 284 → 251 (−11 %) | 229 → 205 (−10 %) | 389 → 318 (−18 %) | 361 → 286 (−21 %) |
| 150 m | 169 → 164 (−3 %) | 193 → 162 (−16 %) | 250 → 213 (−15 %) | 216 → 188 (−13 %) | 342 → 291 (−15 %) | 337 → 264 (−22 %) |
| 290 m | 160 → 163 (+2 %) | 191 → 174 (−9 %) | 237 → 232 (−2 %) | 196 → 193 (−2 %) | 320 → 299 (−6 %) | 304 → 269 (−12 %) |
| 300 m | 169 → 161 (−5 %) | 212 → 175 (−17 %) | 240 → 232 (−3 %) | 202 → 194 (−4 %) | 332 → 298 (−10 %) | 313 → 263 (−16 %) |
| 310 m | 170 → 158 (−7 %) | 256 → 178 (−31 %) | 227 → 214 (−6 %) | 197 → 183 (−7 %) | 325 → 291 (−10 %) | 314 → 259 (−17 %) |
| 430 m | 210 → 175 (−17 %) | 241 → 184 (−24 %) | 240 → 213 (−11 %) | 220 → 201 (−9 %) | 373 → 315 (−16 %) | 324 → 273 (−16 %) |
| 485 m | 212 → 188 (−11 %) | 240 → 201 (−17 %) | 247 → 215 (−13 %) | 233 → 209 (−11 %) | 376 → 313 (−17 %) | 335 → 271 (−19 %) |
| 596 m | 211 → 192 (−9 %) | 238 → 188 (−21 %) | 272 → 228 (−16 %) | 234 → 208 (−11 %) | 406 → 324 (−20 %) | 359 → 277 (−23 %) |
| 700 m | 216 → 198 (−9 %) | 191 → 154 (−19 %) | 242 → 216 (−11 %) | 233 → 202 (−13 %) | 413 → 323 (−22 %) | 382 → 297 (−22 %) |
| 850 m | 207 → 203 (−2 %) | 186 → 161 (−13 %) | 232 → 198 (−15 %) | 219 → 189 (−14 %) | 372 → 300 (−19 %) | 372 → 284 (−23 %) |

NIZKA suho, klici in tisoč oglišč: 60 m 147 → 159, 600 → 653; 150 m 149 → 150, 589 → 549; 430 m 144 → 148, 594 → 549; 700 m 131 → 136, 502 → 513. SREDNJA suho z obrnjenim vrstnim redom strani (`main` → zdaj): 280 m 214 → 219 (+2 %), 290 m 216 → 215 (0 %), 300 m 225 → 212 (−6 %).

**Slike**: veja `slike/tapini-2712`, `docs/kanali/slike/biketraveler/tapini-2712/krog5-*`. **Golden ni posodobljen** (`world` in `perf` za `tapini`).

## Videz, krog 6: druga primerjava z resničnostjo (28. 12. 2026, veja `proge/tapini-videz6-2712`)

Samo narisano, v `js/world-tapini.js`; trasa, višine, širine, fizika in trki so isti. **Proste fotografije kraja nisem našel**, primerjava je zato spet po besedilih (izvlečki iskalnika, ne cele strani) in po slikah iz igre.

| V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|
| v nižjem gorskem gozdu Nove Gvineje so pogoste ovijalke in plezajoče praproti | WWF, gozdovi Nove Gvineje (<https://wwf.panda.org/discover/knowledge_hub/where_we_work/new_guinea_forests/area_forests_new_guinea/new_guinea_forests_ecosystems/forests_new_guinea>); katera drevesa in kako visoko: **domneva** | debla gola in gladka kot drogovi | deblo do 42 m od osi (NIZKA 30 m) večinoma ovija listje od tal do petine ali treh petin višine drevesa (`oblec()`) |
| na drevesih rastejo praproti in orhideje (epifiti) | isti vir; vir jih postavlja predvsem v krošnje, na deblu pod krošnjo so **domneva** | jih ni bilo | gnezda praproti na deblu nad ovijalko, do dve na drevo |
| lesene lijane | isti vir; število in mesta **domneva** | jih ni bilo | ukrivljene lijane od krošnje do tal, na manj kot polovici teh dreves, nikoli bliže kot 8,5 m od osi (`lijana()`) |
| gorski potok teče po obrušenem kamenju, voda nima ostrih robov (splošno znano, brez vira za ta potok) | **domneva** | struga iz oglatih svetlih in temnih ploskev, na cesti siv pravokotnik | struga z zveznimi barvami in gladko svetlobo, voda ob robu temnejša, kamni zaobljeni, moker pas na cesti se proti robu izgubi; lega in širina struge sta isti (`potoki()`) |

**Ni narejeno**: plezajoči bambus (vir ga omenja na motenih mestih, za to cesto podatka ni) in večja raznolikost oblik krošenj.

**Čas sličice proti `main`** (`main` 35b6786; ms, 844×390, mediana izmeničnih zagonov, riše vedno samo ena stran naenkrat, kamera za avtom)

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 60 m | 193 → 199 (+3 %) | 190 → 162 (−15 %) | 250 → 234 (−6 %) | 237 → 225 (−5 %) | 382 → 332 (−13 %) | 360 → 353 (−2 %) |
| 88 m | 194 → 204 (+5 %) | 188 → 162 (−14 %) | 245 → 232 (−5 %) | 235 → 223 (−5 %) | 379 → 337 (−11 %) | 354 → 296 (−17 %) |
| 150 m | 176 → 176 (0 %) | 179 → 154 (−14 %) | 225 → 205 (−9 %) | 221 → 201 (−9 %) | 363 → 313 (−14 %) | 330 → 275 (−17 %) |
| 290 m | 167 → 173 (+3 %) | 180 → 157 (−12 %) | 211 → 215 (+2 %) | 195 → 200 (+3 %) | 311 → 306 (−2 %) | 312 → 293 (−6 %) |
| 300 m | 179 → 175 (−2 %) | 199 → 165 (−17 %) | 211 → 210 (0 %) | 200 → 198 (−1 %) | 318 → 298 (−6 %) | 310 → 271 (−12 %) |
| 310 m | 174 → 165 (−5 %) | 195 → 166 (−15 %) | 209 → 201 (−4 %) | 198 → 192 (−3 %) | 318 → 288 (−9 %) | 307 → 263 (−14 %) |
| 430 m | 208 → 176 (−15 %) | 210 → 161 (−23 %) | 240 → 220 (−9 %) | 220 → 208 (−5 %) | 345 → 309 (−10 %) | 327 → 283 (−14 %) |
| 485 m | 203 → 186 (−8 %) | 205 → 162 (−21 %) | 249 → 226 (−9 %) | 230 → 214 (−7 %) | 356 → 308 (−13 %) | 334 → 284 (−15 %) |
| 596 m | 209 → 190 (−9 %) | 218 → 165 (−24 %) | 248 → 231 (−7 %) | 239 → 226 (−6 %) | 375 → 324 (−14 %) | 364 → 299 (−18 %) |
| 700 m | 197 → 197 (0 %) | 188 → 155 (−18 %) | 243 → 223 (−8 %) | 230 → 219 (−5 %) | 381 → 325 (−15 %) | 359 → 294 (−18 %) |
| 850 m | 189 → 190 (0 %) | 181 → 157 (−14 %) | 231 → 211 (−9 %) | 220 → 209 (−5 %) | 364 → 308 (−15 %) | 344 → 276 (−20 %) |

NIZKA suho, klici in tisoč oglišč: 60 m 147 → 159, 600 → 677; 150 m 149 → 150, 589 → 571; 430 m 144 → 149, 594 → 565; 700 m 131 → 136, 502 → 539. SREDNJA suho z obrnjenim vrstnim redom strani (`main` → zdaj): 280 m 209 → 226, 290 m 210 → 220, 300 m 212 → 215 ms. Dodatno okoli 280 m, kjer je razlika največja: 280 m NIZKA suho 162 → 176 (+8 %), SREDNJA suho 210 → 225 (+7 %; štiri ponovitve v obeh vrstnih redih +8 do +10 %), SREDNJA dež 191 → 209 (+10 %), VISOKA suho 309 → 313 (+1 %); 240, 260 in 270 m NIZKA suho +6, +6, +7 %, SREDNJA suho in dež −4 do −11 %, VISOKA suho −10 do −11 %.

**Slike**: veja `slike/tapini-2712`, `docs/kanali/slike/biketraveler/tapini-2712/krog6-*`. **Golden ni posodobljen** (`world` za `tapini`).

## Videz, krog 7: zadnji pregled desetih najšibkejših mest (28. 12. 2026, veja `proge/tapini-videz7-2712`)

Samo narisano, v `js/world-tapini.js` in `js/world-tapini-dan.js`; trasa, višine ceste, širine, fizika in trki so isti. Virov ni novih; oblike in barve spodaj so **domneva**.

| Mesto | Kaj je bilo šibko | Zdaj |
|---|---|---|
| 485 m, levo | iz brega je štrlel tanek zelen »drog« (rob terena skozi izrisani breg) | teren pod bregom je vzorčen osemkrat gosteje in ostane pod njim (`breg()`) |
| 645–933 m, reka | topi, odrezani konci in gola robova | breg na daljni strani je porasel s krošnjami, trak se na koncih zoži (`reka()`) |
| 197 in 229 m, stena | na SREDNJI razmazane krošnje na strmini | slika krošenj se bere s strani, v katero gleda ploskev; še vedno eno branje |
| 389 m, greben | razmazane krošnje na strmini | kot pri steni |
| 485–645 m, tla na strmini | proge v podrasti | podrast upošteva višino; pri 613 m desno spodaj so rahle proge ostale |
| useki, skrilavec | enakomerne črne police | različno debele plasti, vrzeli, zemeljski odtenek, mah |
| 69 m, zavetje | zeleni snopi na strehi, pisana slama | miren ton, zamaknjene vrste |
| 517 in 549 m, glina | enaki svetli kamni povsod | manj kamnov, v pasovih, temnejši, umazani z glino |
| 485, 645, 741 m, debla čez blato | enaka debla v ravni vrsti | različna dolžina, debelina, zamik in vrzeli |
| 389–453 in 837–901 m | enolična tla, skoraj črne luže | več razlike v tonih, luže rjave |

**Ljudje ob cesti (pripomba koordinacije: modri lik pri 430 m).** Na `main` stoji redar v modri majici levo pri 434 m; to je namerno. Od 25. 12. ga ni bilo videti **po pomoti**: ljudje, trakovi in količki so stali na terenu pod izrisanim bregom, zato je bil redar v ovinku skrit za njim, enako tisti pri 360 m, drugim pa so se noge pogrezale v tla. Zdaj stojijo na izrisanih tleh (`World.ext.tapini.tla`), redar v ovinku pa ne sme stati več kot 1 m nad cesto. Stoji pri 426 m ob jarku in je viden od 395 m naprej; redarja pri 170 in 360 m sta spet vidna.

**Ostaja, ker je v skupnih datotekah**: oglati robovi senc na cesti (581, 645, 677 m), odrezani robovi megle, na NIZKI prazna daljna stran doline. Plazovi, potoki, oblaki, banane in pandani čakajo na odločitev uporabnika.

**Čas sličice proti `main`** (`main` 35b6786; ms, 844×390, mediana izmeničnih zagonov, riše vedno samo ena stran naenkrat, kamera za avtom)

| Mesto | NIZKA suho | NIZKA dež | SREDNJA suho | SREDNJA dež | VISOKA suho | VISOKA dež |
|---|---|---|---|---|---|---|
| 60 m | 191 → 195 (+2 %) | 185 → 158 (−15 %) | 275 → 270 (−2 %) | 268 → 260 (−3 %) | 377 → 329 (−13 %) | 412 → 345 (−16 %) |
| 88 m | 182 → 184 (+1 %) | 179 → 152 (−15 %) | 272 → 257 (−6 %) | 268 → 259 (−3 %) | 364 → 325 (−11 %) | 395 → 338 (−14 %) |
| 150 m | 172 → 171 (−1 %) | 166 → 143 (−14 %) | 230 → 213 (−7 %) | 252 → 230 (−9 %) | 336 → 301 (−10 %) | 354 → 298 (−16 %) |
| 240 m | 168 → 177 (+5 %) | 168 → 151 (−10 %) | 226 → 211 (−7 %) | 253 → 228 (−10 %) | 311 → 282 (−9 %) | 322 → 271 (−16 %) |
| 260 m | 163 → 169 (+4 %) | 159 → 143 (−10 %) | 215 → 200 (−7 %) | 242 → 222 (−8 %) | 308 → 273 (−11 %) | 324 → 264 (−19 %) |
| 270 m | 162 → 166 (+2 %) | 154 → 135 (−12 %) | 217 → 209 (−4 %) | 260 → 261 (0 %) | 313 → 282 (−10 %) | 325 → 272 (−16 %) |
| 280 m | 160 → 171 (+7 %) | 155 → 145 (−6 %) | 215 → 228 (+6 %) | 233 → 252 (+8 %) | 312 → 316 (+1 %) | 305 → 289 (−5 %) |
| 290 m | 160 → 168 (+5 %) | 154 → 137 (−11 %) | 214 → 221 (+3 %) | 235 → 249 (+6 %) | 318 → 306 (−4 %) | 306 → 280 (−8 %) |
| 300 m | 169 → 163 (−4 %) | 162 → 136 (−16 %) | 235 → 266 (+13 %) | 261 → 264 (+1 %) | 333 → 303 (−9 %) | 316 → 271 (−14 %) |
| 310 m | 169 → 161 (−5 %) | 163 → 133 (−18 %) | 222 → 222 (0 %) | 246 → 240 (−2 %) | 339 → 299 (−12 %) | 313 → 263 (−16 %) |
| 430 m | 200 → 172 (−14 %) | 189 → 141 (−25 %) | 250 → 229 (−8 %) | 259 → 243 (−6 %) | 364 → 330 (−9 %) | 326 → 282 (−13 %) |
| 485 m | 198 → 182 (−8 %) | 190 → 150 (−21 %) | 252 → 231 (−8 %) | 272 → 260 (−4 %) | 364 → 321 (−12 %) | 329 → 276 (−16 %) |
| 596 m | 206 → 189 (−8 %) | 198 → 155 (−22 %) | 253 → 237 (−6 %) | 284 → 271 (−5 %) | 447 → 363 (−19 %) | 359 → 296 (−18 %) |
| 700 m | 193 → 186 (−4 %) | 186 → 152 (−18 %) | 242 → 225 (−7 %) | 261 → 246 (−6 %) | 427 → 372 (−13 %) | 369 → 297 (−20 %) |
| 850 m | 181 → 184 (+2 %) | 176 → 152 (−14 %) | 237 → 218 (−8 %) | 247 → 243 (−2 %) | 457 → 367 (−20 %) | 362 → 286 (−21 %) |

300 m SREDNJA suho je v prvem krogu pokazal +13 %; dve ponovitvi (12 krogov) sta dali 221 → 226 (+2 %) in 221 → 222 (0 %), torej šum meritve.

Tabela je z različice pred popravkom ljudi ob cesti (9dfcd66). Po popravku (končna koda) ponovljena najtesnejša mesta:

| Mesto | NIZKA suho | SREDNJA suho | SREDNJA dež |
|---|---|---|---|
| 60 m | 205 → 207 (+1 %) | 249 → 236 (−5 %) | 266 → 261 (−2 %) |
| 280 m | 172 → 189 (+10 %) | 207 → 220 (+6 %) | 212 → 238 (+12 %) |
| 290 m | 164 → 168 (+2 %) | 205 → 213 (+4 %) | 204 → 215 (+5 %) |
| 300 m | 170 → 170 (0 %) | 216 → 216 (0 %) | 206 → 204 (−1 %) |
| 430 m | 212 → 182 (−14 %) | 247 → 225 (−9 %) | 229 → 221 (−3 %) |
| 850 m | 203 → 207 (+2 %) | 233 → 217 (−7 %) | 216 → 202 (−6 %) |

Najslabše mesto ostaja 280 m. SREDNJA dež je v ponovitvi pokazala +12 %; daljša meritev (20 krogov, končna koda) je dala 196 → 214 (+9 %), z obrnjenim vrstnim redom strani 194 → 213 (+10 %), torej tik ob meji. NIZKA suho (16 krogov) 161 → 172 (+7 %), obrnjeno 162 → 174 (+7 %).

**Slike**: veja `slike/tapini-2712`, `docs/kanali/slike/biketraveler/tapini-2712/krog7-*`. **Golden ni posodobljen** (`world` za `tapini`).

## Pohitritev brez spremembe videza (28. 12. 2026, K1064, veja `proge/tapini-videz7-2712`)

Samo `js/world-tapini.js`; trasa, fizika in skupne datoteke so iste. **Vzrok**: cenejše sence na tej progi niso dražje od polnih, z njimi le `main` prihrani več: veja je senco še vedno brala petkrat, osnovni strošek listja pa je bil visok (podvojena oglišča, trikotniki zunaj kadra, risanje od zadaj naprej).

- **Listje**: enaka oglišča združena z indeksom (683 → 346 tisoč), trikotniki razvrščeni ob cesti, del kosa zunaj kadra se ne riše (`World.perfMesta.markOne`; tako tudi breg, daljni gozd, glina, debla in reka). Kosi se rišejo od bližnjega k daljnemu. Na 280 m odda 958 tisoč oglišč (`main` 1661), 213 klicev (`main` 216).
- **Senčilnik**: na VISOKI s cenejšimi sencami en pogled v karto senc (ne pri cesti in glini); senca lista in prosojnost pred avtom se računata samo tam, kjer se vidita; relief tal ne velja za listje; povsem prosojna glina se ne riše.

**Slike pred/po** (100, 280, 700 m; suho in dež, dan in mrak; polne in cenejše sence): v suhem se za več kot 8 od 255 stopenj razlikuje do 1,2 % točk pri polnih in do 3,1 % pri cenejših sencah, za več kot 40 nobena. V dežju se razlikujejo skoraj samo kapljice, ki so ob vsakem zagonu drugje. Veja `slike/tapini-2712`, `krog8-*`.

**Čas sličice proti `main`** (844×390, kamera 1,4, stoječ avto, mediana razmerij 16 izmeničnih parov, riše samo ena stran naenkrat; V visoka in N običajna ločljivost, P polne in C cenejše sence)

| Mesto | VISOKA suho VP | VC | VISOKA dež VP | VC |
|---|---|---|---|---|
| 0 m | −15 % | −1 % | | |
| 100 m | −15 % | +4 % | −21 % | +3 % |
| 280 m | −9 % | +11 % | −12 % | **+14 %** |
| 600 m | −18 % | −1 % | | |
| 700 m | −23 % | 0 % | −25 % | +1 % |
| 800 m | −24 % | 0 % | | |

| Mesto | SREDNJA suho VP | NC | SREDNJA dež VP | NC | NIZKA suho VP | NC | NIZKA dež VP | NC |
|---|---|---|---|---|---|---|---|---|
| 100 m | −21 % | +6 % | −13 % | +4 % | +10 % | +11 % | −11 % | −2 % |
| 280 m | −16 % | **+16 %** | −15 % | **+17 %** | 0 % | +4 % | −10 % | −4 % |
| 700 m | −21 % | +1 % | −26 % | +9 % | −8 % | +7 % | −18 % | +1 % |

VISOKA na 280 m, suho, še: NP +5 %, NC **+12 %**. **Nad ciljem (~10 %) ostaja samo 280 m s cenejšimi sencami** (pred tem suho VC +33 %, NC +34 %): tam listje zapolni polovico slike in porabi tretjino časa; manj bi šlo samo z redkejšim listjem, kar bi se videlo. Manjši kosi daljnih dreves in drug vrstni red risanja niso pomagali. Golden ni posodobljen.

## Pohitritev na 280 m (28. 12. 2026, K1077, ista veja)

Samo `js/world-tapini.js`. **Vzrok**: listje, ki na 280 m zapolni polovico slike, je sliko listov bralo na dveh pomanjšavah hkrati in v dveh točkah, kar je vzelo okoli desetino sličice.

- **Slika listja**: ena točka na najbližji pomanjšavi. Tako bi bila nekoliko mehkejša, zato pomanjšave naredimo sami ob nalaganju (~30 ms) in jim barvo izostrimo (`OSTRI` 0,35; na NIZKI 0). Ostrina slike je ista (280 m 8,51 → 8,56; 700 m 8,42 → 8,45).
- **Senčilnik**, brez vpliva na sliko: izpuščen je dvig temnih mest iz `js/render-svetloba.js`, ki ga ta proga nadomesti s svojim; osvetlitev zadnje strani lista podnevi; deljenje z 1 pri karti senc.
- **Popravek**: svet se je v `tests/vzmetenje.test.js` ustavil pri `queueMicrotask` (od K1064); zdaj `Promise`.

**Čas sličice proti `main`** (način meritve kot zgoraj; 280 m pri cenejših sencah in NIZKA 100 m 40 parov, drugje 15–20)

| Mesto | Vreme | VP | VC | NP | NC | SREDNJA NP | SREDNJA NC | NIZKA NC |
|---|---|---|---|---|---|---|---|---|
| **280 m** | suho | −13 % | **+6 %** | −3 % | **+5 %** | | **+1 %** | +6 % |
| **280 m** | dež | −18 % | **+9 %** | −8 % | **+10 %** | | **+6 %** | |
| 100 m | suho | | −7 % | | −7 % | | | +11 % |
| 100 m | dež | | −5 % | | −6 % | | | |
| 300 m | suho | | | | | −15 % | −3 % | |
| 700 m | suho | −24 % | −6 % | −15 % | −9 % | −20 % | −3 % | |
| 700 m | dež | −28 % | +3 % | −21 % | −4 % | | | |

NIZKA na 100 m ostaja tik nad ciljem (prej v isti meritvi +13 %). `tests/vzmetenje.test.js` za Tapini ni merilo: pregrade so tik ob cesti, do tal zunaj nje avto ne pride (0 od 364 mest), zato pade tudi na `main`. Slike: veja `slike/tapini-2712`, mapa `k1077/`. Golden ni posodobljen.

## Videz, krog 8: primerjava s fotografijami in satelitom (1. 1. 2027, veja `proge/tapini-P18-0101`)

Samo narisano, v `js/world-tapini.js`; trasa, višine ceste, širine, fizika in trki so isti (debla in drogovi: 0 razlik na vseh stopnjah podrobnosti). Fotografije te ceste še vedno ni; zgled za videz so proste fotografije podobnih gozdnih cest in gozda drugje v Papui Novi Gvineji in na Novi Gvineji (naslovi in licence: `docs/zasluge/tapini.md`), nobena ni v igri. Barve so izmerjene na Sentinel-2 (2022–2025), velikosti krošenj na karti višin krošenj (Meta in WRI, 2024).

| Mesto | V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|---|
| 20, 60, 337, 604 m, krošnje ob cesti | ploščati dežniki iz veliko manjših šopov, vmes temne vrzeli; premer 3 do 18 m, polovica pod 6 m | fotografije; karta višin krošenj | gladke krogle z enim zvezdastim vzorcem, vse enako velike | krošnje iz poganjkov različnih velikosti, temne v sredini, z zajedami v robu; tri velikosti, pet odtenkov listja |
| vsa mesta, zelena | rdeča proti zeleni 0,51–0,54, modra proti zeleni 0,47–0,50 | Sentinel-2 | 0,24–0,40 in 0,07–0,14, »neonsko« zelena | 0,44–0,60 in 0,21–0,37 |
| 20, 200, 430 m, podrast | praproti, plazeče rastline, širokolistno grmičje in suha stebla v zaplatah | fotografije | enakomerna preproga zvezdic | zaplate štirih vrst rastlin z različnimi toni |
| 250, 517 m, pobočje čez sotesko | drobno, lisasto, sivo olivno; krošnje 3 do 17 m | Sentinel-2; karta višin krošenj | enake celice s temnimi obrobami | krošnje treh velikosti, osvetljene z ene strani |
| 390, 430 m, pod cesto | sklenjen gozd | Sentinel-2; ESA WorldCover | razmazane proge in gola svetla zaplata | sklenjen gozd; na SREDNJI in VISOKI prava drevesa pod zadnjimi 400 m |
| 100, 337 m, cesta v senci | temno sivo rjavo blato, moker sijaj | fotografije | skoraj črna, kot asfalt | rjavo blato; barva na soncu je ista |
| 390–850 m v dežju, pod cesto | moker gozd je enakomerno temen | **domneva** (fotografij v dežju ni) | svetla drevesa pred temnim gozdom | drevesa in gozd za njimi imajo isti ton |
| 390, 850, 930 m, reka | temna voda, pena ob skalah, prod | Copernicus DEM (lega); pena in prod **domneva** | svetel, zmečkan trak | temna voda s penastimi nitmi, prodom in skalami, širina se spreminja; breg zarasel |
| 100, 337 m, pandani, banane, grmi | olivno zeleni, zamolkli | fotografije | rumeno zeleni | mirnejša zelena |

**Obremenitev** (844×390, suho; klici risanja in tisoč oglišč, prej → zdaj): VISOKA 60 m 176/885 → 174/888, 280 m 181/829 → 188/868, 517 m 175/827 → 182/872, 20 m 226/1039 → 225/1038 (že prej nad 900 tisoč); NIZKA 20 m 151/593 → 157/602, 60 m 155/641 → 155/629, 280 m 147/550 → 147/538.

**Ostaja, ker je v skupnih datotekah**: pri 70 m desno spodaj skupni teren za ~0,2 m gleda skozi izrisani breg; plasti megle (`js/render.js`) režejo krošnje in bledijo dno soteske; robovi senc na cesti so oglati (581, 645, 677 m); na NIZKI je bila druga stran soteske prazna (rešeno v krogu 10, v datoteki proge). `js/data/ovire.js` za Tapini ni usklajen z narisanim svetom (tudi brez teh sprememb).

**Slike**: veja `slike/tapini-P18-0101`, mapa `krog1/` (pari z istih mest, seznam v `slike.md`). **Golden ni posodobljen** (`world` za `tapini`).

## Videz, krog 9: podrobnosti (1. 1. 2027, ista veja)

Samo narisano, v `js/world-tapini.js`; trasa, višine, širine, fizika in trki so isti (debla in drogovi: 0 razlik na vseh stopnjah). Viri in zgledi so isti kot v krogu 8. Česar noben vir ne pokaže, je označeno z **domneva**.

| Mesto | V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|---|
| vsa mesta, krošnje | veliko majhnih šopov listja, zgoraj svetlih, spodaj temnih, med njimi se vidi skozi | fotografije | večje kupole z eno raztegnjeno sliko | vsak šop je svoja ploščica, obrnjena proti kameri; notranjost temna, konci poganjkov svetli |
| 60, 100 m, debla | lubje je sivo rjavo, pod krošnjo katere koli barve | fotografije | deblo je prevzelo barvo krošnje (rumeno ali modrikasto) | sivo rjavo z mahom; od krošnje prevzame samo svetlost |
| 96 in 604 m, potoka čez cesto | strm gozdni potok med mahovnatimi balvani; raste tik do vode | lega: višinski model; videz **domneva** | raztegnjen siv trak | slapovi čez stopnje, tolmuni, mahovnati balvani, praproti čez vodo |
| 108, 337, 690 m, plazovi | gola glina v brazdah, skrilavec in kepe ob vznožju, po robovih že raste | lega in velikost **domneva**; kamnina: karta; barva gline: fotografije | gladka oranžna ploskev | drobljiva glina z brazdami, kamni in kepe, nagnjeno deblo s koreninsko grudo, mlado rastje ob robu |
| 390, 850 m, reka | gorska reka, ki pade približno 40 m na kilometer: pragovi iz balvanov, bela voda, temni tolmuni | padec: višinski model; pragovi **domneva** | siv pas s posameznimi belimi črtami, podoben cesti | pragovi na 5 do 17 m, pena se razteza v niti, rjavo zeleni tolmuni, skale; grmovje tik ob vodi, za njim drevesa; skupna tla ne gledajo več skozi vodo (SREDNJA in VISOKA) |
| 20, 60, 430 m, grmi | nizko grmičje iz ločenih šopov | fotografije | križ dveh ploščic | šest ločenih šopov, vsak malo drugače obrnjen; na strmini ležijo po brežini, zato spodnji rob ni več raven |
| 20, 430 m, strmina pod cesto | podrast je enako gosta kot drugod | fotografije | slika podrasti raztegnjena 3,8-krat (polovica mreže), ob koncu brežine luknje | slika razgrnjena po pobočju, raztezek 2,4; tik pod cesto je merilo v obe smeri enako (7 m); luknje zaprte (345 → 75 mest, vsa daleč od ceste) |
| 100–250 m, druga stran soteske | sklenjen gozd; rjavih krošenj skoraj ni | Sentinel-2 | lažna soteska (skupna koda tam izkoplje strugo do 82 m globoko), rjave krošnje | gozd sledi višinskemu modelu; rjavkasta je ena krošnja od sto |
| 200, 250 m, dno soteske | krošnje visoke od 13 do 31 m | karta višin krošenj | skoraj ravna ploskev z razmazano sliko | posamezna drevesa, visoka od 15 do 30 m (SREDNJA in VISOKA) |
| vsa mesta, rob ceste | na eni strani visoka trava, drugod grmičje s suhimi stebli in listjem | fotografije | svetlo zelene lise in enakomeren oranžen pas listja | šopi trave z bilkami na temni podlagi, ponekod jih ni; listje v kupih, zamolklih barv |
| 100, 430 m, plezalke okrog debel | listje z raztrganim robom, tik ob deblu | fotografije | ravni svetlo zeleni trakovi, podobni deskam | trakovi se prekrivajo z raztrganim robom, senčeni so okrog debla, vrhovi niso več svetlejši od okolice |

**Obremenitev** (844×390, suho; klici risanja in tisoč oglišč, konec 1. kroga → zdaj): VISOKA 20 m 225/1038 → 225/1041 (že na izhodišču nad 900 tisoč), 60 m 174/888 → 174/893, 280 m 188/868 → 192/882, 517 m 182/872 → 187/898, 850 m 126/571 → 130/595; NIZKA 20 m 157/602 → 158/595, 60 m 155/629 → 156/623, 280 m 147/538 → 148/530, 604 m 132/497 → 134/491. Na VISOKI pri 60, 280 in 517 m prostora za nove predmete ni več.

**Ostaja, ker je v skupnih datotekah**: plasti megle (`js/render.js`) režejo krošnje in breg reke (850 m); robovi senc na cesti so oglati (581, 645, 677 m); na NIZKI je bila druga stran soteske prazna (rešeno v krogu 10, v datoteki proge); skupna koda izkoplje strugo do 82 m pregloboko (x 288–480, z 0–192), zato jo svet proge zakrije s svojim gozdom; `js/data/ovire.js` za Tapini ni usklajen z narisanim svetom (tudi brez teh sprememb).

**Slike**: veja `slike/tapini-P18-0101`, `k2-…` (šest parov z istih mest, seznam v `slike.md`, vsi na `k2-kartica.jpg`). **Golden ni posodobljen** (`world` za `tapini`).

## Videz, krog 10: NIZKA in podrobnosti ob cesti (1. 1. 2027, ista veja)

Samo narisano, v `js/world-tapini.js`; trasa, višine, širine, fizika in trki so isti (debla in drogovi: 0 razlik na vseh stopnjah). Viri in zgledi so isti kot v krogu 8. Česar noben vir ne pokaže, je označeno z **domneva**.

| Mesto | V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|---|
| 20–930 m na NIZKI, druga stran soteske | sklenjen gozd, na dnu reka | Sentinel-2, OSM | prazna gladka ploskev brez reke | krošnje, reka in daljši pogled kot na višjih stopnjah; slika krošenj je manjša, brez oblačnih cunj in brez dreves na robu gozda, zato drevesa, oddaljena nad 120 m, niso več tako gosta |
| 108, 337, 690 m, plazovi | oglati kamni iz skrilavca in zaobljene kepe gline | kamnina: karta; velikost **domneva** | ploščice brez debeline | telesa s stranicami: kamen ima ravne ploskve, kepa je zaobljena, ob tleh sta temna |
| vsa cesta, listje | po gozdni poti leži sveže odpadlo listje, bledo, rumeno in rjavo, vmes vejice | fotografija (Typical Kokoda Track) | skoraj čista cesta | listje in vejice v kupih ob robu in med kolesnicami, v kolesnicah redko in pohojeno; v isti sliki ceste, brez novih oglišč |
| vsa cesta, luže v kolesnicah | deževnica na glini je motno rjava | barva **domneva** | skoraj črna vretena | motno rjava voda, malo svetlejša od mokrega roba, na eni strani rahel odsev neba |
| 100, 604, 700 m, pandani | ozki zamolkli listi v šopu, pod njimi visijo suhi, sivo rjavi | fotografija (Early morning at Alola) | široki svetlo zeleni trakovi | ožji prepognjeni listi, spodnji visijo suhi in slamnato rjavi; na NIZKI, kjer jih je v šopu manj, so širši in svetlejši; enako oglišč |

**Obremenitev** (844×390, suho; klici risanja in tisoč oglišč, konec 2. kroga → zdaj): VISOKA pri 20 m 226/1052 → 226/1053, 60 m 175/893 → 175/895, 280 m 192/882 → 192/883, 517 m 187/898 → 187/900, 850 m 130/595 → 130/595; NIZKA pri 20 m 158/595 → 178/683, 60 m 156/623 → 155/614, 100 m 141/550 → 139/526, 280 m 148/530 → 152/567, 604 m 134/491 → 134/490; dež na VISOKI 20 m 216/1004 → 217/1016. Preizkus obremenitve (`tests/browser/perf.test.mjs`, NIZKA): 160 klicev, največ 165, 531 tisoč oglišč, največ 604 tisoč (meja 192 klicev in 693 tisoč).

**Ostaja, ker je v skupnih datotekah**: plasti megle (`js/render.js`) režejo krošnje in breg reke (850 m); robovi senc na cesti so oglati (581, 645, 677 m); skupna koda izkoplje strugo do 82 m pregloboko (x 288–480, z 0–192), zato jo svet proge zakrije s svojim gozdom; `js/data/ovire.js` za Tapini ni usklajen z narisanim svetom (tudi brez teh sprememb).

**Slike**: veja `slike/tapini-P18-0101`, `k3-…` (šest parov z istih mest, seznam v `slike.md`, vsi na `k3-kartica.jpg`). **Golden ni posodobljen** (`world` za `tapini`).

## Videz, krog 11: podrastje, debla in banane (1. 1. 2027, ista veja)

Samo narisano, v `js/world-tapini.js`; trasa, višine, širine, fizika in trki so isti (debla in drogovi: 0 razlik na vseh stopnjah). Viri in zgledi so isti kot v krogu 8. Česar noben vir ne pokaže, je označeno z **domneva**. Primerjana mesta: 20, 60, 108, 150, 280, 337, 430, 480, 604, 628, 690 in 850 m.

| Mesto | V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|---|
| vsa cesta, brega do 15 m od roba | goščava iz celih rastlin: visoke trave, praproti in listnati grmi, vsaka vrsta v svojih gručah, med njimi temne vrzeli | fotografiji (Typical Kokoda Track, gozd ob cesti Ok Ma) | razmazan zelen vzorec brez razločnih rastlin, povsod enak | slika podrasti 7 × 14 m s celimi pokončnimi rastlinami po vrstah v gručah, spodaj temna nizka plast; ob cesti je v krpah po 16 m, vsaka iz drugega dela slike |
| 60, 150, 280, 604 m, debla ob cesti | vitka sivkasta okrogla debla, lubje z razpokami in belimi lisami lišajev, noga mahovita | fotografija (gozd ob cesti Ok Ma); obroči listnih brazgotin so **domneva** | ploščate deske s progami | deblo je zaobljeno z osvetlitvijo po pikah, lubje ima razpoke, obroče in lišaje v pravi meri, noga je mahovita, pod krošnjo je deblo temnejše |
| 280, 337 m, krošnje v strmini | veje so v senci listja skoraj temne | fotografija (gozd ob cesti Ok Ma) | veje so gledale iz krošenj kot svetle deske | temne veje, ki jih listje zakrije |
| 280, 604, 628 m, banane | veter raztrga liste v trakove; mladi listi stojijo, stari porumenijo in rjavi visijo ob steblu; steblo je rumeno zeleno z rjavimi ovoji | fotografija (Early morning at Alola) | gladki celi listi enake barve | listi raztrgani v trakove s svetlo srednjo žilo; mladi pokonci, stari rumeni, najstarejši rjavi ob steblu |
| ob deblih, ovijalke | sivkasta stebla, skoraj enake barve kot lubje | barva **domneva** (po lubju dreves na fotografiji gozda ob cesti Ok Ma) | svetlo rumeno rjave vrvi, ki so izstopale iz sence | sive in temnejše |

**Obremenitev** (844×390, suho; klici risanja in tisoč oglišč, konec 3. kroga → zdaj): VISOKA pri 20 m 226/1053 → 226/1053, 60 m 175/895 → 175/895, 280 m 192/883 → 192/883, 337 m 180/775 → 180/776, 517 m 187/900 → 187/900, 850 m 130/595 → 130/595; NIZKA pri 20 m 178/683 → 181/690, 280 m 152/567 → 152/567, 604 m 134/490 → 134/490; dež na VISOKI pri 20 m 217/1016 → 216/1005. Preizkus obremenitve (`tests/browser/perf.test.mjs`, NIZKA): 160 klicev, največ 165, 531 tisoč oglišč, največ 604 tisoč (meja 192 klicev in 693 tisoč).

**Ostaja, ker je v skupnih datotekah**: plasti megle (`js/render.js`) režejo krošnje in breg reke (850 m); robovi senc na cesti so oglati (581, 645, 677 m); skupna koda izkoplje strugo do 82 m pregloboko (x 288–480, z 0–192), zato jo svet proge zakrije s svojim gozdom; `js/data/ovire.js` za Tapini ni usklajen z narisanim svetom (tudi brez teh sprememb).

**Slike**: veja `slike/tapini-P18-0101`, `k4-…` (šest parov z istih mest, seznam v `slike.md`, vsi na `k4-kartica.jpg`). **Golden ni posodobljen** (`world` za `tapini`).

## Videz, krog 12: krošnje, daljna pobočja na NIZKI in podrastje (1. 1. 2027, ista veja)

Samo narisano, v `js/world-tapini.js`; trasa, višine, širine, fizika in trki so isti (debla in drogovi: 0 razlik na vseh stopnjah). Viri in zgledi so isti kot v krogu 8. Česar noben vir ne pokaže, je označeno z **domneva**. Primerjana mesta: 20, 60, 100, 280, 337, 390, 430, 485, 604, 690, 700, 850 in 930 m.

| Mesto | V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|---|
| vsa cesta, krošnje dreves | listje visi v ravnih plasteh, med plastmi se vidi nebo ali veja; zelena je olivna, na soncu svetlejša | fotografije gozda (Typical Kokoda Track, gozd ob cesti Ok Ma) | strnjene modrozelene blazine iz drobnih enakih listov | listi so večji in jih je manj, rob krošnje je raztrgan, med šopi so odprtine, vrh je svetlejši; toni so izmerjeni na fotografijah |
| 280, 430, 700 m, druga stran soteske na NIZKI in SREDNJI | sklenjene krošnje | Sentinel-2 | slika krošenj se je na strmem pobočju razvlekla v navpične proge | slika leži tako, kot jo vidi kamera, zato ostane cela; brez novih oglišč |
| 430, 485, 604 m, pobočja, ki jih kamera vidi s strani, na NIZKI in SREDNJI | krošnja ob krošnji, vrhovi štrlijo iz pobočja | fotografija gozda, Sentinel-2 | gladka ploskev s sliko | tam stojijo posamezne krošnje (po ena ploskev na drevo); drugod ostane slika |
| vsa cesta, podrastje | šopi različnih višin, listi visijo s povešenih stebel, vmes sta trava in praprot; zelena je temna | fotografija (Typical Kokoda Track) | bledo zelene okrogle blazine, vse enake | grmi s povešenimi stebli različnih dolžin, zelišča z lističi, trave in praproti brez bledega odtenka, senca ni več modrikasta |
| tla pod gozdom | – | – | pod gozdom in podrastjem se je risala še skupna ploskev tal, ki je ni bilo videti | ta tla se ne rišejo več; pod robom gozda je redka temna mreža, da se skozi listje nikjer ne vidi nebo |

**Obremenitev** (844×390, suho; klici risanja in tisoč oglišč, konec 4. kroga → zdaj): VISOKA pri 20 m 226/1053 → 213/973, 100 m 156/833 → 147/775, 280 m 192/883 → 184/831, 517 m 187/900 → 182/863, 850 m 130/595 → 129/588; SREDNJA pri 20 m 225/1042 → 213/973, 430 m 176/781 → 172/751; NIZKA pri 20 m 181/690 → 171/606, 100 m 139/526 → 131/469, 280 m 152/567 → 145/515, 430 m 153/534 → 164/514, 700 m 138/500 → 142/479, 930 m 134/369 → 137/367; dež pri 20 m 216/1005 → 203/925, 700 m 165/763 → 161/736. Preizkus obremenitve (`tests/browser/perf.test.mjs`, NIZKA): 162 klicev na sliko, največ 182, 504 tisoč oglišč, največ 553 tisoč (meja testa 196 klicev in 713 tisoč).

**Čas slike na NIZKI** (programsko risanje, primerjava v parih z izhodiščem pred nalogo P18): po 2. delu tega kroga je bila slika pri 280 in 430 m za 12 % počasnejša od izhodišča, po 3. delu je pri 280 m za 2 %, pri 430 m pa za 10 %. Pri 430 m največ vzameta senčnik brega (trije odčitki slike namesto dveh) in blato na cesti; oba sta približno enako draga.

**Ostaja, ker je v skupnih datotekah**: plasti megle (`js/render.js`) režejo krošnje in breg reke (850 m; ostri robovi tudi pri 700 in 930 m); robovi senc na cesti so oglati (581, 645, 677 m); skupna koda izkoplje strugo do 82 m pregloboko (x 288–480, z 0–192), zato jo svet proge zakrije s svojim gozdom; `js/data/ovire.js` za Tapini ni usklajen z narisanim svetom (tudi brez teh sprememb).

**Slike**: veja `slike/tapini-P18-0101`, `k5-…` (šest parov z istih mest, seznam v `slike.md`, vsi na `k5-kartica.jpg`). **Golden ni posodobljen** (`world` za `tapini`).

## Videz, krog 13: stene skrilavca, gola glina plazov in praproti (1. 1. 2027, ista veja)

Samo narisano, v `js/world-tapini.js`; trasa, višine, širine, fizika in trki so isti (debla in drogovi: 0 razlik na vseh stopnjah). Viri in zgledi so isti kot v krogu 8. Česar noben vir ne pokaže, je označeno z **domneva**. Primerjana mesta: 20, 60, 100, 280, 337, 390, 430, 485, 517, 604, 700 in 850 m.

| Mesto | V resnici | Vir | Prej v igri | Zdaj |
|---|---|---|---|---|
| golice skrilavca ob levem bregu | kamnina je skrilava: lomi se v tanke vzporedne plošče, čez njih gredo razpoke, na policah leži preperina | povzetek GSA 352188, članek Frontiers (metamorfne kamnine Kagi) | posamezni temni bloki brez reda | ena razpokana stena iz tankih nagnjenih plasti, ob vznožju drobir; temna, mokra in mahovnata kot prej (odločitev »skale« 1/A) |
| 108, 337, 690 m, plazovi, in vseki | ob plazu z gozdnatega pobočja ostanejo na cesti blato, kamni in skale; zemlja je rdečerjava | The National; barva gline: fotografije | gladka rjava ploskev | glina je razbrazdana od vode, vmes gledajo plasti skrilavca, pod robom gozda in ob kamnih je temna senca; oblika brazd je **domneva** |
| 108, 337, 690 m, kamni in veje na plazovih | skrilavec razpada v ploščate kose | povzetek GSA 352188 | okrogle kepe in štirioglate palice | oglate plošče in grude različnih velikosti, veje so okrogle in se tanjšajo |
| 430 m, grmi na strmi brežini | grmovje sledi pobočju, obris je zaobljen | fotografija (Typical Kokoda Track) | brežina je grme odrezala v ravni črti, na NIZKI so bili videti kot kocke | grmi na strmini ležijo po pobočju in so okrogli |
| vsa cesta, praproti | praprot od zgoraj je lijak ali dežnik: ena stran listov je na soncu, druga v senci; rastline so različno velike in različno zelene | fotografiji (Typical Kokoda Track, gozd ob cesti Ok Ma) | enake ploske zvezde | krošnja je zgibana kot dežnik, velikost in zelena se od rastline do rastline razlikujeta; brez novih oglišč |

**Obremenitev** (844×390, suho; klici risanja in tisoč oglišč, konec 5. kroga → zdaj): VISOKA pri 20 m 213/973 → 212/990, 100 m 147/775 → 147/812, 280 m 184/831 → 184/862, 517 m 182/863 → 182/889, 850 m 129/588 → 129/608; SREDNJA pri 20 m 213/973 → 212/990, 430 m 172/751 → 172/770; NIZKA pri 20 m 171/606 → 171/609, 100 m 131/469 → 131/480, 280 m 145/515 → 145/522, 430 m 164/514 → 164/515, 700 m 142/479 → 142/487, 930 m 137/367 → 137/377; dež pri 20 m 203/925 → 203/953, 700 m 161/736 → 161/763. Preizkus obremenitve (`tests/browser/perf.test.mjs`, NIZKA): 162 klicev na sliko, največ 182, 511 tisoč oglišč, največ 561 tisoč (meja testa 196 klicev in 713 tisoč oglišč).

**Čas slike na NIZKI** (programsko risanje, v parih z izhodiščem pred nalogo P18; prva številka je delo procesorja, druga čas po uri): pri 280 m +8 % in +20 %, pri 430 m +15 % in +11 %; v isti meritvi je 6. krog proti 5. pri 280 m +4 % in +3 %, pri 430 m +7 % in +1 %. Meritev niha za okrog 5 %, pri 280 m po uri bolj. Na telefonu ni merjeno.

**Ostaja, ker je v skupnih datotekah**: plasti megle (`js/render.js`) režejo krošnje in breg reke (850 m; ostri robovi tudi pri 700 in 930 m); robovi senc na cesti so oglati (581, 645, 677 m); skupna koda izkoplje strugo do 82 m pregloboko (x 288–480, z 0–192), zato jo svet proge zakrije s svojim gozdom; `js/data/ovire.js` za Tapini ni usklajen z narisanim svetom (tudi brez teh sprememb).

**Slike**: veja `slike/tapini-P18-0101`, `k6-…` (šest parov z istih mest, seznam v `slike.md`, vsi na `k6-kartica.jpg`). **Golden ni posodobljen** (`world` za `tapini`).

## Dan dirke (9. 12. 2026, `js/world-tapini-dan.js`)

Posnetka dirke ali zapore na cesti Tapini–Woitape nismo našli (Wikimedia Commons ima le stari letalski posnetek letališča). Po virih: tekmovanja v PNG (motocikli, Port Moresby, Lae) progo označijo z barvnim trakom in začnejo ob 8.00 ([The National](https://www.thenational.com.pg/?p=15879), [The National](https://www.thenational.com.pg/?p=3400)); zapore podeželskih cest so posekana debla in velike skale ([RNZ](https://www.radionz.co.nz/international/pacific-news/187413/)); redarji in policija v modrem ([NBC](https://www.nbc.com.pg/post/33367/)); cesta je 118 km makadama, ljudje pomagajo vozilom čez slabe odseke ([PNG Haus Bung](https://pnghausbung.com/tapini-highway-crumbling-away-with-no-government-assistance), [NBC](https://www.nbc.com.pg/post/31353/)). Viri so samo opisi (brez prevzetih slik ali podatkov, zato ne v »Zasluge«).

V igri (možnost A, privzeta): rdeče-bel trak na kolih na startu, cilju in v vsakem drugem ovinku; debla in skale na začetku ceste; dve zavetji iz kolov s slamnato streho (od 24. 12. startno na desni strani); svetel pikap za ciljem; 17 ljudi (večinoma redarji). Vse za črto ograje, brez trkov, v obstoječih kosih (obremenitev 136 → 138 klicev, 605,7 → 613,6 tisoč oglišč). Možnosti B in C: kartica `tapini-dan-dirke` v `docs/vprasanja.md`.
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js tapini`): pregrada do 3 m od roba asfalta na 100 % dolžine (levo 100 %, desno 100 %, obe 100 %; povprečno 1,1 m od roba), več kot polovica: **obstoječa izjema izletne cone** (proga je že na `main`, ostane nespremenjena, odločitev O-2-1; ni napaka).
- **Zvoki okolja** (`js/sfx-okolje.js`, dodelava 9. 12. 2026): prava lega (8,42° J, najnižja točka 515 m, cilj; proge ni v `GEO`, zato je prej veljalo privzetih 45° S) da tropsko podnebje: podnevi škržati, ponoči murni. Lastni ptici kraja pred splošnimi: rajska ptica raggiana (narodna ptica Papue Nove Gvineje, nižinski in spodnji gorski gozd; vrsta glasnih hripavih klicev »vau vau vau«, vsak glasnejši in višji) in golob vompu v krošnjah (na Novi Gvineji nizek grlen dvozvok »huvá-hu«). Vse sintetizirano, brez posnetkov; viri opisov: PNG Birds (pngbirds.myspecies.info), xeno-canto (posnetki iz Varirate, provinca Central, 486 in 850 m), samo opisi.

- **Levi breg 722–732 m** (31. 12. 2026, K1875): na začetku skalnega odseka (`def.rock`) je bila meja vožnje pred vidnim bregom. Vznožje brega zdaj stoji ob meji (`breg()` v `js/world-tapini.js`): nizkih točk 0 (prej 5). Trki enaki.
