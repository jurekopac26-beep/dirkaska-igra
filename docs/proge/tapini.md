# Tapini, Papua Nova Gvineja (kronometer s cisterno)

[← Vse proge](../../README.md#proge) · proga `tapini` (`js/tracks/tapini.js`, svet `js/world-tapini.js` na podatkovnem graditelju `js/world-gore.js`)

Zemljena cesta v gorah osrednje Papue Nove Gvineje blizu Tapinija (Tapini Highway). Proga 5 prog za cisterno (odločitve uporabnika 8. 11. 2026).

- **Samo cisterna, na čas**: TITAN CISTERNA (tudi če je igralec nima; `vehicle: 'cisterna'`), brez tekmecev in prometa; cilj je pripeljati cisterno do konca. Medalje (odločitev tapini-medalje = 1): čas avtopilota s cisterno × 1,02 (zlato), srebro in bron z razmiki `tools/nova-proga.mjs`; suho 87/91/98 s, dež 88/92/99 s (avtopilot 85,0 s in 86,3 s).
- **Odsek**: 965 m spusta s 606 na 515 m (−9,4 %, vmes pri 290–370 m kratek vzpon za ~4 m), dolgi ovinki (najmanjši polmer ~28 m). **Podaljšana 9. 12. 2026** (odločitev Mateja: proge pod 1:30 na ~1:30): prej 0,49 km (zlato 44 s), zdaj 0,98 km po isti cesti naprej proti severu (mostu Kone), začetek in pogled na štartu nespremenjena.
- **Cesta**: pol širine 2 m; brez ograje; na desni je teren prvih ~8 m v višini ceste (do ~1,3 m razlike), nato pada v sotesko (narisani teren 30 m od osi pri 66–965 m: 6 do 32 m niže), na levi travnat breg (30 m od osi 0 do 53 m više, mediana 18 m; na zadnjih ~200 m se začne šele ~20 m od ceste); sivo-rjava zemlja (kartica »barva ceste« 2, spodaj), 151 grbin (prvih 77 nespremenjenih, na podaljšku enako goste in visoke).
- **Površje** (razgibana cesta, odločitev uporabnika 9. 11. 2026; `relief`): glinasta cesta, ki jo je zgradil buldožer: zelo globoke kolesnice, blatne jame, dolgi valovi levo in desno; čez najhujše blato hlodi, položeni počez (tresejo, moker les drsi).
- **Svet** (dodelava, raziskava spodaj): sklenjen zimzeleni gričevni deževni gozd 10–26 m visok, kjer ima WorldCover drevesa (3 m od roba ceste zaradi kamere), visoka drevesa z dežnikasto krošnjo, ploščatimi koreninami in lianami (krošnja ne visi čez cesto), ob robu drevesne praproti in mlada rast, strmine zaraščene; v cilju le nekaj gledalcev; trava na grebenih; reka Loloipa v soteski na desni, pri 260 m po višinskem modelu ~120 m pod cesto (narisana globlje, ~195 m, ker voda po toku navzdol ne sme naraščati; `riverBeds`); papige nad cesto, domači prašiči, podrta drevesa in štori ob cesti.
- **Komentator**: Tapini Highway, dolina reke Loloipa, proti mostu Kone, reka Loloipa (na spodnji polovici bližje, ~130–160 m desno; imena iz OSM); oštevilčenih ovinkov ni, zato brez `turnNos`.
- **Avtopilot**: največ 40 km/h (`aiVmax`), skozi serpentine po širši črti (`wideLine`).
- **Podatki**: sredinska črta iz OpenStreetMap; višine iz Copernicus GLO-30, grbine izmišljene, vsakič enake (uvoznik `tools/proga-uvoz.mjs`: `grbine`, `siri`); raba tal ESA WorldCover.
- **Lega ceste v pobočju** (22. 12. 2026, višine znova 23. 12. 2026): uvoznik je Copernicus GLO-30 bral pol slikovne točke (~15 m) zamaknjeno (popravek orodja: PR #2100); po pravilnem branju je štart 616 m, ne 637 m. Omejeni naklon uvoza (11 %, model pri 490–840 m pada ~23 %) cesto še vedno dvigne povprečno 9,8 m (od −15 m pri ~480 m do +33 m v cilju) nad model, zato je cesta zdaj 10 m niže (`dvig: -10` v `tools/predogled/proge.json`; prej −25, določen na zamaknjenih višinah): povprečna razlika do modela je −0,2 m, levo je breg, desno soteska. Trasa, grbine in medalje nespremenjene, potek višin je nov.
- **Brez padca čez rob** (22. 12. 2026): prejšnji `drops` (66–1060 m) se s terenom ni ujemal, avto je padel skozi vidna tla. Narisani teren pravega prepada ob robu nima nikjer, zato ga ni več v podatkih; rob drži avto kot drugod (padec čez rob ima samo Killar). `tests/browser/world.test.mjs` primerja `drops` vsake nezamrznjene proge z narisanim terenom.
- **Približki**: naklon ceste je zglajen in omejen, zato je od modela ponekod še do ~23 m više (v cilju) ali ~25 m niže (pri ~480 m, tam je levi breg strmejši kot v modelu); širina reke Loloipa (12 m) ni v OSM, ocena; skale, grmovje, drevesa in živali so razporejeni po rabi tal in naklonu, ne po resničnih legah. Table generične, brez imen podjetij.

## Raziskava kraja (dodelava, 28. 11. 2026)

- **Lega**: Tapini Highway (OSM: secondary, surface dirt), območje Goilala, provinca Central, južna stran gorovja Owen Stanley; začetek proge -8,4247, 146,9576, vožnja proti severu (Tapini). Cesta je dolga ~118 km od Hiritano Highway pri Arapokini do Tapinija in propada (javni opisi).
- **Višina in relief** (Copernicus GLO-30): cesta na ~515–606 m; desno teren 200 m od ceste na ~410–465 m (najnižje pri d≈390 m) (soteska reke Loloipa, OSM way 1386953679, ~208 m desno pri d≈260 m), levo se dvigne 100–250 m v 300 m.
- **Podnebje**: vlažno tropsko, deževna doba ~november–april (regionalni potopisni vir).
- **Rastje**: pod ~1000 m ni gorski, ampak gričevni/nižinski zimzeleni deževni gozd (ekoregija Southeastern Papuan rain forests; gorski gozd osrednjih gora šele od ~1000 m); WorldCover: drevesa ob večini ceste.
- **Kamnina in tla**: gorovje Owen Stanley je večinoma metamorfna kamnina celinskega izvora z bazaltnimi vulkaniti na vrhu (podatek za celo gorovje, ne za cesto); cesta je glinasta, buldožerska.
- **Gradnja ob cesti in zanimivosti do 60 m**: v OSM ni nič razen ceste (tudi ob podaljšku 9. 12. ne; reka Loloipa najbližje ~126 m) (ni stavb, mostov ali vasi), zato stavb ne dodajam. Bližje: posamezna hiša Awaluta (685 m), reka Alabule (1,4 km), Kone Bridge (~0,9 km za ciljem podaljšane proge), vas Bolubolu (1,8 km), zaselka Lotuava in Fanuma; šola v bližini nosi ime osebe in je izpuščena.
- **Viri**: OpenStreetMap (ODbL), Copernicus DEM GLO-30, ESA WorldCover 2021; Wikipedia: Southeastern Papuan rain forests, Owen Stanley Range, Central Range montane rain forests; oneearth.org (ekoregija); pnghausbung.com (članek o Tapini Highway). Nikoli Google.

- **Izletna cona** (izmerjeno v igri 9. 12. 2026, po podaljšavi: `node tools/izletna-cona.js tapini`): pregrada do 3 m od roba asfalta na 100 % dolžine (levo 100 %, desno 100 %, obe 100 %; povprečno 1,1 m od roba), več kot polovica: **obstoječa izjema izletne cone** (proga je že na `main`, ostane nespremenjena, odločitev O-2-1; ni napaka).

## Rob ceste in pobočje (23. 12. 2026, `js/world-tapini.js`, `rob()`)

Tri izbire uporabnika s kartic (stran Odločitve) in popis po 200 m (issue #1627):

- **Barva ceste 2, sivo-rjava**: `road.gravel` je hladen odtenek, ker je tekstura zemlje sama toplo rjava; rob ceste (`road.shoulder`) je zdaj zemlja iste barve, prej siv kot ob asfaltu; prah za avtom je bolj siv. Širina, grbine in oprijem enaki.
- **Pobočje 3, napol zaraščeno** (472–560 m levo, od roba ceste do ~70 m): rjave lise gole zemlje med travo (6410 trikotnikov, položenih 7 cm nad teren, z mehkim robom), med njimi grmi, praproti in mlada drevesa 1,6–3,4 m (308 rastlin). Lega pobočja po Sentinel-2 (NDVI 0,42–0,55 na štirih datumih 2022–2024); oblika lis je izmišljena, vsakič enaka. Vzrok golega pobočja (plaz, vkop, stranska cesta): neznano.
- **Rob gozda 1, gosto podrastje in praproti do ceste**: na obeh straneh od 3,1 do ~13 m od osi praproti (2636, ob cesti nizke, dlje drevesne z debli do 1,6 m) in grmi (1567), gostejši, kjer ima WorldCover drevesa ali grmovje; sredina rastline najmanj 1,1 m od roba ceste, listi segajo do ~0,25 m od roba, nič na cesti, nič med gledalci, zavetji in trakom dneva dirke. Nad cesto ostane odprto (krošnje dreves ostanejo, kjer so bile). Brez trkov.

**Obremenitev** (`PERF_ONLY=tapini node tests/browser/perf.test.mjs`, 844×390, nizka podrobnost): prej 119 klicev risanja na sličico (največ 138) in 435 tisoč oglišč (največ 527 tisoč); potem 119 (največ 138) in 584 tisoč (največ 663 tisoč). Meja 300 klicev in 900 tisoč oglišč drži. Vse novo je v obstoječih kosih pokrajine, zato klicev ni več. Primerjava v `tests/golden/perf.json` je stara (dovoli 609 tisoč) in je do ponovitve goldna rdeča.

**Ocena odsekov** (1–5, po slikah s kamero `chase` pri 60, 250, 430, 500, 545, 700 in 880 m):

| Odsek | Ocena | Razlog, če pod 4 |
| --- | --- | --- |
| 0–200 m | 4 | |
| 200–400 m | 4 | |
| 400–600 m | 3 | levo pri 400–470 m bi po virih moral biti gozd (krošnje ~21 m), v igri je travnat breg, ker skupni graditelj na strmini dreves ne sadi; desni breg pri 400–600 m se z modelom ne ujema |
| 600–800 m | 4 | |
| 800–965 m | 3 | levi breg se začne šele ~20 m od ceste, v modelu je ob cesti; višine dreves niso po odsekih |

**Ostane** (rabi skupno kodo `js/world-gore.js` ali novo izbiro videza, zato samo zapisano): gozd na strmini levo pri 400–470 m; višine dreves po odsekih iz karte krošenj; breg levo pri 800–965 m in desno pri 400–600 m; barva in gostota svetlo sivih skal (nimajo vira); globina reke; profil v meniju. **Neznano** (v virih ni): širina ceste, jarki in kolesnice, vrste dreves, vkop ob cesti, vzrok golega pobočja.

## Druga faza: gozd na strmini (23. 12. 2026, `js/world-tapini.js`, `strmina()`)

Proga prevožena s kamero `chase` pri 20, 100, 200, …, 900 in 950 m ter primerjana s popisom (issue #1627), OSM in višinami.

- **Narejeno**: skupni graditelj ne sadi dreves, kjer je naklon tal nad 1,2 (50°), zato so strma mesta z gozdom po ESA WorldCover stala kot goli zeleni bregovi (popis: 0–200 m levo, 400–470 m levo, 800–965 m desno; karta krošenj tam kaže sklenjen gozd, pri 400–470 m mediana 21 m). Zdaj tam stojijo ista drevesa (vrste, višine 10–26 m, odmik od ceste z `nearK`, nobena krošnja nad cesto), samo na tleh, ki jih graditelj izpusti, do 60 m od ceste, gostota 0,7 graditeljeve: 509 dreves. Napol zaraščeno pobočje 472–560 m ostane brez njih (kartica »pobočje« 3). Brez trkov, v obstoječih kosih pokrajine.
- **Meritev v igri** (levo, 8–60 m od osi, mreža 4 m): pri 400–470 m je 98 % točk gozd po WorldCover, 58 % jih ima naklon nad 1,2 (34 % nad 2,4: vkop, ker je zglajena cesta tam ~25 m pod modelom); pri 0–200 m 42 %, desno pri 800–965 m 43 %.
- **Nespremenjeno**: `js/tracks/tapini.js` (os, širina, rob trka, grbine, medalje), fizika in skupne datoteke; `tests/tapini.test.js` 5 od 5.
- **Obremenitev** (`PERF_ONLY=tapini node tests/browser/perf.test.mjs`): klici risanja 121 (največ 140) prej in potem; oglišča 584 → 731 tisoč na sličico (največ 663 → 826 tisoč). Meja 300 / 900 tisoč drži; primerjava v `tests/golden/perf.json` (609 tisoč) je stara in rdeča do ponovitve goldna.
- **Oglišča na telefonu** (23. 12. 2026, po pregledu na telefonu): izmerjeno na startu in na vsakih 200 m, stoječ avto, 844×390, nizka kakovost. Vzrok: drevesa na strminah in podrast so bili zliti v kose pokrajine, zato so se v celoti risali še enkrat za senco in niso imeli lahke oblike za daleč. Na startu podnevi: osnova 527 tisoč, podrast +136 tisoč, drevesa na strminah +163 tisoč. Zdaj so drevesa na strminah instancirana kot druga drevesa graditelja (daleč lahka oblika, senca iz grobe kopije), podrast je v svojih kosih po 65 m, na nizki kakovosti brez sence in dlje kot 100 m od kamere se ne riše. Start 826 → 598 tisoč podnevi in 812 → 586 tisoč ponoči; največ na progi 847 → 631 tisoč; klici risanja največ 140 → 155. Test obremenitve je spet zelen (največ 598 tisoč, referenca 609 tisoč). Na višjih kakovostih je videz enak; na nizki so sence gozda nekoliko redkejše. Spremenjena je samo `js/world-tapini.js`.
- **Ocena odsekov po tej fazi**: 0–200 m 4, 200–400 m 4, 400–600 m 4 (levo pri 400–470 m gozd stoji; desni breg še ne sledi modelu), 600–800 m 4, 800–965 m 3 (levi breg).

**Vprašanji za uporabnika** (odgovorjeni 23. 12. 2026: senca **A**, ostane; skale **A**, narejeno v tretji fazi; slike zdaj/potem: veja `slike/tapini-faza-2`, `docs/kanali/slike/partyslo/tapini-faza-2-pari.webp`):

1. **Senca gozda na cesti** (20 m in 400–470 m; drevesa na strmini zasenčijo cesto): **A** ostane, kot na cesti skozi gozd (priporočam) · B drevesa na strmini šele od 15 m od ceste, cesta svetlejša.
2. **Svetlo sive skale ob cesti** (nimajo vira; koda je skupna, `js/world-gore.js`, zato ni spremenjeno): **A** temnejše in mahovnate (priporočam) · B ostanejo · C redkejše.

**Ostane v skupni kodi** (samo opisano): breg levo pri 800–965 m in desno pri 400–600 m (`js/world-gore.js`, brežina ob cesti); višine dreves po odsekih (graditelj ima eno območje `h` za vso progo; po karti krošenj mediana ~20 m na začetku, naprej 10–16 m); globina reke (`js/world-vrsic.js`); višinski profil v meniju (`js/routes.js`, še po starih višinah). Neznano ostane kot zgoraj.

## Tretja faza: temne, mahovnate skale (23. 12. 2026, kartica `tapini-skale` 1)

- **Narejeno**: skale ob cesti so temno sive (štirje odtenki), ploskve, obrnjene navzgor, pokriva mah, na bokih je v zaplatah. Barve kamna in mahu so **ocena** (brez vira). Skale zapore na dan dirke (`js/world-tapini-dan.js`) so ločene in ostanejo.
- **Skupna koda** (`js/world-gore.js`): `rocks` v slogu proge je `true` kot doslej ali `{ cols: [štiri barve kamna], moss: barva mahu }`; `mossOn()` spremeni samo barve že narisanih točk in ne porabi naključnega zaporedja. Stikalo ima samo Tapini.
- **Senca gozda na cesti** ostane (kartica `tapini-senca` 1).
- **Dokaz** (svet v brskalniku, pred in po, zgoščena vrednost vsakega polja, ob kontroli stara koda proti stari): pri Tapini so rob trka (`bl`, `br`) in vsa druga polja proge enaka (26 od 26), položaji in normale enaki (494.712 oglišč; razlika samo pri premičnem predmetu, tudi v kontroli); razlikujejo se samo barve v 14 kosih scene. Na `cusco`, `ghoufi`, `isuna`, `koli`, `krasnahorka`, `longyearbyen`, `mountbuller` in `ujarras` so polja proge enaka, razlike sveta samo pri predmetih, ki se med dirko premikajo. `cusco` niha med dvema stanjema (826.088 in 870.109 oglišč) že s staro kodo.
- **Obremenitev** (`PERF_ONLY=tapini node tests/browser/perf.test.mjs`): 139 klicev (največ 155), 513 tisoč oglišč (največ 598 tisoč).
- **Golden ni pognan**; po združitvi sta potrebna `world` in `perf` za `tapini`. Slike: veja `slike/tapini-faza-3`, `docs/kanali/slike/partyslo/tapini-faza-3-pari.webp`.

## Pregled od blizu: temne police in viseča drevesa (24. 12. 2026, veja `proge/tapini-faza-3-2412`)

Vsa proga prevožena s kamero `chase` na 50 m v obe smeri podnevi; pri 0, 350 in 500 m še v dežju in ponoči. V cesti ni predmetov, v konzoli ni napak.

- **Temne police na bregu** (levo pri 0–50 m in ~500 m): stične sence (`aoWorld`) so strm teren in rjave krpe jemale za zidove in ob njih risale temen pas z ostrim robom. Pasovi na naklonu nad 0,9 so izpuščeni (`brezPolic()`): 153 → 123, na strmini 30 → 0.
- **Viseča drevesa**: visoka drevesa z oporniki so na nižji strani pobočja visela nad tlemi (1621 od 4006 za več kot 0,3 m, največ 5,0 m; druga 8 od 2035). Noga gre zdaj do najnižjih tal pod robom korenin (`foot`), viseče ni nobeno.
- **Skupna koda**: `trees.foot` v slogu `js/world-gore.js` ima samo Tapini; brez njega je globina kot prej (0,15 m).
- **Dokaz** (pred in po v brskalniku): vseh 26 polj proge (os, višine, širina, rob trka) enakih, število mrež in oglišč enako. Kontrola `isuna`: polja in svet enaki.
- **Obremenitev** (`PERF_ONLY=tapini`): 138 klicev (največ 159, enako na osnovi, kjer je zaradi reference 157 test prav tako rdeč), 565 → 562 tisoč oglišč (največ 651 → 650 tisoč).
- **Golden ni posodobljen** (`golden.test.js` za `tapini` ima 1 od 7 scenarijev rdeč že na osnovi); po združitvi sta potrebna `world` in `perf`. Slike: veja `slike/tapini-faza-3-2412`, `docs/kanali/slike/partyslo/tapini-faza-3-2412-pari.webp`.

## Strmejši breg ob cesti (24. 12. 2026, ista veja)

Odločitev uporabnika 24. 12. 2026: **B**, breg se začne ~5 m od osi in se enakomerno dviga (prej ravna polica do ~12 m, nato skoraj navpičen breg). Model Copernicus GLO-30 cesto in vkop zgladi (celica 30 m), zato resnične oblike vkopa ne pove.

- **Narejeno** (`breg()` v `js/world-tapini.js`): na strani navzgor se teren od 5 do 20 m od osi enakomerno dvigne do pravega terena; dolinska stran ostane. Dvignjenih je 559 vozlišč mreže. Višina nad cesto levo na 9, 12 in 16 m od osi: pri 0 m prej 0,2, 1,5 in 7,7 m, zdaj 4,1, 8,9 in 16,6 m; pri 490 m prej 1,4, 3,1 in 13,9 m, zdaj 7,5, 15,2 in 28,9 m. Na 25 m je razlika do 0,7 m.
- **Skupna koda**: `vergeCut` v slogu `js/world-gore.js` ima samo Tapini; pod bregom gre zunanji del travnatega pasu pod teren (sicer je nazobčano gledal iz brega). Brez njega je pas kot prej.
- **Vožnja in trk nespremenjena**: vseh 26 polj proge enakih; šest voženj po 10 s z zavijanjem v rob da enake lege in hitrosti na štiri decimalke; teren med robovoma trka ni višji kot prej. Kamera `chase` na 161 mestih: breg avta nikjer ne zakrije, odmik enak kot prej. Kontrola `isuna`: polja in svet enaki.
- **Posledica**: na bregu pri 0–60 m je manj dreves, rastje je bliže cesti, senc na cesti na startu je manj.
- **Obremenitev** (`PERF_ONLY=tapini`): 138 klicev (največ 156, prej 159, test je spet zelen), 556 tisoč oglišč (največ 622 tisoč).
- **Golden ni posodobljen**; po združitvi sta potrebna `world` in `perf` za `tapini`. Slike: veja `slike/tapini-faza-3-2412`, `docs/kanali/slike/partyslo/tapini-breg-b-2412.webp`.

### Rastje na strmem bregu, zavetje in redar (24. 12. 2026, po neodvisnem pregledu)

- **Viseče rastje**: grmi in praprot so stali vodoravno na višini svojega središča, zato so na strmem bregu na nižji strani viseli. Zdaj listi sledijo tlom, na strmini je rastlina manjša (do polovice), kjer tla tudi pod najmanjšo padejo za več kot 0,85 m, je ni (`lay()`, `dy()` v `js/world-tapini.js`). Koliko je stojišče rastline nad najnižjimi tlemi pod njenim dosegom (pred strmejšim bregom → s strmejšim bregom → zdaj):

  | Stran | nad 1 m | največ |
  |---|---|---|
  | levo do 12 m od osi | 9 → 242 → **0** od 1841 | 2,47 → 6,57 → **0,79 m** |
  | levo, vse | 194 → 490 → **0** od 2119 | 8,66 → 6,57 → **0,88 m** |
  | desno do 12 m od osi | 22 → 8 → **0** od 1946 | 3,45 → 1,68 → **0,77 m** |
  | desno, vse | 58 → 55 → **0** od 2039 | 3,76 → 3,16 → **0,78 m** |

  Praprot na steblu in sadike imajo krošnjo više, steblo pa stoji v tleh. Mlado rastje graditelja (`js/world-gore.js`) ni spremenjeno: stojišče v krogu 0,6 m največ 0,97 m nad tlemi. Posledica: na najbolj strmih delih brega na levi (0–60 in 350–500 m) je podrasti manj (do 12 m od osi je ostalo 83 od 109 in 169 od 222 rastlin), višje na steni je ni; dopolnjeno, glej »Goli levi breg«.
- **Gledalci**: levo na startu jih je 6 namesto 108, ker graditelj na naklon nad 0,55 ne postavlja ljudi, breg pa je zdaj bolj strm. Ostane tako.
- **Startno zavetje**: levo zanj ni več ravnih tal, zato stoji desno 66 m za startom, streha 1,6 m za črto ograje. Vsak steber sega 0,15 m pod svoja tla. Zavetji sta spet dve (drugo levo pred ciljem).
- **Redar** s 434 m je na 426 m, 1,0 m za črto ograje: s ceste je z 15–35 m viden cel, s 50 m 16 od 17 točk višine (prej 2 do 6 od 17).
- **Dokaz**: vseh 26 polj proge (os, višine, širina, rob trka) enakih.
- **Obremenitev** (`PERF_ONLY=tapini`): 138 klicev (največ 156), 554 tisoč oglišč (največ 619 tisoč).
- **Golden ni posodobljen**. Slike: veja `slike/tapini-faza-3-2412`, `docs/kanali/slike/partyslo/tapini-rastje-2412.webp`.

### Goli levi breg (24. 12. 2026, veja `popravek/tapini-breg-2412`)

- **Vir**: ESA WorldCover ima levo pri 0–60 m povsod gozd (razred 1), karta višine krošenj tam sklenjen gozd (glej »Druga faza«). Posnetka samega brega ni, zato so vrste in barve iste kot na sosednjem bregu, novih ni.
- **Vzrok**: drevesa so, manjkala pa sta podrast in mlado rastje. Tla so pri 6–18 m od osi povsod strmejša od 1,2; graditelj tam mladega rastja ne sadi, `lay()` pa podrast izpusti, ker bi visela.
- **Narejeno** (`rob()` v `js/world-tapini.js`): praprot, grmi in drevesaste praproti levo od 12 m pred startom do 60 m; naprej glej »Nadaljevanje«. Rastline ležijo v ravnini tal, zato ne visijo; drevesasta praprot stoji navpično s steblom v tleh. Gostota je na m² površine strmine; med 6,4 in 22 m od osi je določena na oko. Senc ne mečejo.
- **Dokaz** (pred in po v brskalniku): os, višine, smer in `recId` enaki, nobena obstoječa mreža ni spremenjena, nova je ena (10 tisoč trikotnikov), najbližje osi ceste 4,18 m.
- **Nadaljevanje (60–460 m)**: isto rastje v isti gostoti še levo pri 60–460 m in desno pri 80–460 m, na tleh, strmejših od 1,2. Vir: WorldCover ima levo pri 60–440 m povsod gozd, pri 440–460 m v 137 od 144 točk; desno večinoma gozd, na odprtih zaplatah rastja ni. Podatka o zemeljskem vseku ali plazu tu nismo našli.
- **Pas ob cesti**: od 74 m naprej novo rastje ne sega bližje kot 6,4 m od osi (izmerjeno najmanj 6,47 m); pri 0–60 m ostane kot prej, 60–74 m je prehod. Zato je ob vznožju ponekod ozek gol pas (npr. pri 430 m).
- **Dokaz nadaljevanja** (proti 9475ba4c): os, višine, smer, start, cilj in `recId` enaki; obstoječe mreže enake, le mreža rastja z 0–60 m je zdaj razdeljena na kose po 65 m. Rastje na 194 mestih (0–480 m, obe smeri) avta kameri ne zakrije.
- **Obremenitev** (`PERF_ONLY=tapini`): 138 klicev (največ 156), 589 tisoč oglišč (največ 667 tisoč). Na NIZKI je rastje v kosih podrasti, zato klicev ne doda.
- **Ni narejeno**: 460–560 m levo je po WorldCover večinoma odprto in ostane napol zaraščeno (pri 460 m je meja vidna); desno pri 660–965 m je strmega 11–35 %, večinoma skrito pod robom ceste.
- **Golden ni posodobljen**; po združitvi sta potrebna `world` in `perf` za `tapini`. Slike: `docs/kanali/slike/partyslo/tapini-goli-breg-pred-po.webp` in `tapini-strmine-pred-po.webp`.

## Dan dirke (9. 12. 2026, `js/world-tapini-dan.js`)

Posnetka dirke ali zapore na cesti Tapini–Woitape nismo našli (Wikimedia Commons ima le stari letalski posnetek letališča). Po virih: tekmovanja v PNG (motocikli, Port Moresby, Lae) progo označijo z barvnim trakom in začnejo ob 8.00 ([The National](https://www.thenational.com.pg/?p=15879), [The National](https://www.thenational.com.pg/?p=3400)); zapore podeželskih cest so posekana debla in velike skale ([RNZ](https://www.radionz.co.nz/international/pacific-news/187413/)); redarji in policija v modrem ([NBC](https://www.nbc.com.pg/post/33367/)); cesta je 118 km makadama, ljudje pomagajo vozilom čez slabe odseke ([PNG Haus Bung](https://pnghausbung.com/tapini-highway-crumbling-away-with-no-government-assistance), [NBC](https://www.nbc.com.pg/post/31353/)). Viri so samo opisi (brez prevzetih slik ali podatkov, zato ne v »Zasluge«).

V igri (možnost A, privzeta): rdeče-bel trak na kolih na startu, cilju in v vsakem drugem ovinku; debla in skale na začetku ceste; dve zavetji iz kolov s slamnato streho (od 24. 12. startno na desni strani); svetel pikap za ciljem; 17 ljudi (večinoma redarji). Vse za črto ograje, brez trkov, v obstoječih kosih (obremenitev 136 → 138 klicev, 605,7 → 613,6 tisoč oglišč). Možnosti B in C: kartica `tapini-dan-dirke` v `docs/vprasanja.md`.
- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js tapini`): pregrada do 3 m od roba asfalta na 100 % dolžine (levo 100 %, desno 100 %, obe 100 %; povprečno 1,1 m od roba), več kot polovica: **obstoječa izjema izletne cone** (proga je že na `main`, ostane nespremenjena, odločitev O-2-1; ni napaka).
- **Zvoki okolja** (`js/sfx-okolje.js`, dodelava 9. 12. 2026): prava lega (8,42° J, najnižja točka 515 m, cilj; proge ni v `GEO`, zato je prej veljalo privzetih 45° S) da tropsko podnebje: podnevi škržati, ponoči murni. Lastni ptici kraja pred splošnimi: rajska ptica raggiana (narodna ptica Papue Nove Gvineje, nižinski in spodnji gorski gozd; vrsta glasnih hripavih klicev »vau vau vau«, vsak glasnejši in višji) in golob vompu v krošnjah (na Novi Gvineji nizek grlen dvozvok »huvá-hu«). Vse sintetizirano, brez posnetkov; viri opisov: PNG Birds (pngbirds.myspecies.info), xeno-canto (posnetki iz Varirate, provinca Central, 486 in 850 m), samo opisi.
