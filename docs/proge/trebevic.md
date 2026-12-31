# Trebević, Bosna in Hercegovina (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `trebevic` (`js/tracks/trebevic.js`)

Ozka cesta z jugovzhodnega roba Sarajeva na goro Trebević v pravem merilu (4,3 km). Proga se začne pri naselju Dolovi (813 m, ~43,85° S, 18,45° V) in se po severnem pobočju skozi bukov gozd povzpne skozi šest lasnic na strmem delu med ~940 in ~1060 m (najožja ~9 m). Ob cesti so v gozdu ostanki stare betonske bob steze, nato razgledišče Vidikovac nad mestom (~2,6 km, ~1108 m). Na vrhu vzpona so ruševine utrdbe Draguljac (~3,2 km, ~1155 m), sledi kratek spust do cilja na ~1114 m.

- **Dirka**: tekmeci (v meniju *Opponents* največ 35: za ciljem je le ~170 m ozke ceste; `maxRivals`), štart pri Dolovih, en vzpon do cilja. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje. Medalje: zlata 2:29, srebrna 2:37, bronasta 2:48; v dežju 3:01 / 3:10 / 3:25; pozimi 2:55 / 3:04 / 3:18, pozimi v dežju 3:37 / 3:47 / 4:05. Zlato je čas relijskega avta na avtopilotu.
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, avtobus na goro, kak motorist in tovornjak, kolesarji na vzponu), promet po desni.
- **Policija**: beg pred policijo mimo Draguljca; patrulje imajo samo generičen napis POLICIJA.
- **Imena pod uro**: Dolovi, Bukov gozd, Lasnice · 944 m, Stara bob steza, Vidikovac · 1.108 m, Draguljac · 1.154 m, Pitine stijene. Samo zemljepisna in opisna imena, brez imen lokalov, žičnice in oseb.
- **Oblika in višine**: sredinska črta iz OpenStreetMap (prek Overture Maps), zglajena. Cesta je v igri široka 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m), dva pasova. Ob ruševini startne hiše bob steze (desno pri ~2,53 km) stoji ograja bližje cesti kot drugod, da ruševina ostane za njo. Višine iz Copernicus DEM GLO-30, očiščene: do 14 % navzgor v lasnicah in do 14 % navzdol s sedla za Draguljcem.
- **Brez padca in brez nevidne ograje** (31. 12. 2026): avto ustavi samo, kar je narisano (jeklene ograje, betonsko korito bob steze, hiše). Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto. Padec čez rob je samo na Killarju. Podrobnosti: »Brez nevidne ograje« na koncu.
- **Izletna cona**: ovire do ~3 m od asfalta so na manj kot polovici dolžine (pravilo skupine #1090–#1097).

Okolica: skupna okolica prelazov `buildPrelaz` (`js/world-prelaz.js`) z videzom `PL_LOOK.trebevic` in lastnimi deli v `js/world-trebevic.js`.

- **Gorski gozd** poleti (Sentinel-2, 2. 7. 2025):
  - gost temnozelen gozd bukev in iglavcev, jase pri Dolovih in na vrhu;
  - svetel apnenec v usekih in v starem kamnolomu;
  - raba tal iz ESA WorldCover: gozd 81 %, grmičevje 8 %, pozidano 6 %, trava 5 %.
- **Ob cesti**:
  - stara bob steza: betonsko korito ob cesti (spodnji konec ~6 m od asfalta pri ~1,6 km, dvojni ovinek z nagibom in betonskim robom nad koritom ~8 m od ceste pri ~2,1 km, start zgoraj); kosi korita bližje kot 9 m od ceste niso narisani;
  - most bob steze: dvojni ovinek ob šesti lasnici (~2,14 km, ~19 m desno od proge) prečka stransko asfaltno cesto (po OSM: most, plast 1) na betonskem mostu, korito se dvigne na nasipih, nad cesto odprt razpon (višina ~4,2 m je ocena); stranska cesta (2,5 m, po OSM) od ustja na progi pod mostom navzdol; OSM višine mostu nima;
  - razgledišče Vidikovac: ploščad z zidcem iz apnenčastih blokov, jekleno ograjo in dvema klopema na levi strani proti mestu, kjer ima OSM razgledno točko (~2,6 km);
  - pečine Pitine stijene (OSM: natural=cliff) za Draguljcem (~3,5–3,7 km, levo proti mestu, 9–60 m od ceste): sivi apnenčasti skalni pomoli po OSM-jevih črtah, gozd jih ne prekrije;
  - stari kamnolom (stena in razsuti bloki) in ruševine utrdbe Draguljac (zidovi z vrzelmi) po obrisih iz OpenStreetMap;
  - vrv žičnice nad gozdom;
  - hiše iz obrisov 1234 stavb iz OpenStreetMap, s strehami iz rdeče in rjave opeke, generične in brez napisov;
  - stranske ceste iz OpenStreetMap (pet uvozov na desni pri 525, 1492, 2612, 2846 in 3062 m, `stranske` v `js/tracks/trebevic.js`): samo videz, fizika vožnje je enaka; trije cestni stebrički, ki bi stali sredi uvozov, so izpuščeni;
  - obcestje po OpenStreetMap (`js/world-trebevic-obcestje.js`): manjkajoči kosi stare bob steze do ~60 m od ceste (~710 m v 9 kosih, vsi za ograjo), obrisa dveh zapuščenih startnih hišic, parkirišče pri razgledišču, klopi, senčnici, kažipoti, koš in postajališče, melišče na desni pri 2,54–2,62 km, vse brez napisov;
  - serpentine: bankina do vrha zidu v barvi trave in brez temnih trikotnikov; kjer se črta ograje v ovinku zavije vase, ograje, zidu in jarka tam ne rišemo (`vergeSoft`, samo videz; ovira za avte je ista).
- **Prelet** pred vožnjo na čas: Lasnice, Stara bob steza, Vidikovac, Draguljac, Pitine stijene.
- **Števec lasnic** pri vožnji na čas (»OVINEK n/6«): šest lasnic po črti iz OpenStreetMap, oštevilčenih navzgor (pri ~1,0, 1,2, 1,3, 1,4, 1,8 in 2,1 km).
- **Zvok**: veter ob cesti se ravna po pravi nadmorski višini (start 813 m) in po zavetju gozda.
- **Odmev** (9. 12., odločitev uporabnika B): rahel odmev motorja od gozdnatega pobočja kot pri Los Caracolesu, a tišji (0,1 proti 0,16); stene ob asfaltu v virih ni, zato je to približek.
- **Obzorje**: pravi teren ~9 km naokoli (Copernicus DEM) s sarajevsko kotlino in meglico pod goro.
- **Cesta**: bela prekinjena sredinska črta, jeklene ograje. Nobenih imen podjetij ali znakov služb.
- **Živali**: srne in lisice v gozdu.
- **Približki**: drevje, skale in gledalci so razporejeni po rabi tal in legi ob cesti, ne po resničnih legah. Hiše, korito bob steze z mostom, stranske ceste in ruševine so preproste oblike po obrisih. V OpenStreetMap ob tej cesti ni robnikov, prehodov in pločnikov, zato jih ni. Širina ceste v igri je 9 m; OpenStreetMap ima na delih oznako 2,5 m (ozka gozdna cesta), kar bi spremenilo vožnjo.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py trebevic --zapisi`, nastavitve v `tools/proga/proge.json`, pot izbrana s `tools/trebevic/config.json`). Vire glej v `README.md` pod »Zasluge«.

## Popis po 200 m

23. 12. 2026, slike za avtom vsakih 200 m od 0 do 4200 m in v vseh lasnicah, pred popravki in po njih. Ocene: cesta 4, obcestje 4, stavbe 4, rastje 4, teren 4; nižja mesta so med »Ostane«.

- **Popravljeno**: temne pahljače in svetle krpe v bankini (600, 1200, 1400, 1800 m); zanke in osameli kosi ograje v lasnicah; nazobčan spodnji rob zidu in lebdeča ograja (1200, 1400 levo); melišče (2543–2620 desno); kažipota (1054 desno, 1338 levo) in klopi (1060 levo, 1240 in 1300 desno) po OpenStreetMap.
- **Ostane (ocena 3)**: konice v lasnicah (glej »Druga faza«); stavba levo pri 231 m (izpuščene hiše so naloga #2119); oster priključek desno pri 2612 m, ki sledi črti v OpenStreetMap.
- **Vprašanja (ni dokazano)**: 8–10 m širok raven travnat pas do ograje v serpentinah 600–1800 m; rdečkastorjav rob ob asfaltu; zelo podobne temne smreke; razgledne točke pri 3042, 3653 in 3757 m levo (v OpenStreetMap je samo točka, brez ureditve, zato tam ni ničesar narisanega).

## Druga faza

23. 12. 2026, slike za avtom vsakih 100 m od 0 do 4200 m, pred popravki in po njih, primerjane z OpenStreetMap (ceste, stavbe, steza, zidovi, ograje do 60 m od osi) in z višinami Copernicus GLO-30. Črta trka, meje vožnje, os in širina ceste so nespremenjene. Tla, na katera padejo podrti rekviziti, sledijo popravljeni bankini.

- **Ograje in zidovi v lasnicah** (550–700, 1200, 1375, 1780, 2150 m): ograji in zidova obeh krakov se končata v skupnem vogalu; zid ne štrli več čez ograjo. Osameli kosi zidu in trni brežine so bili tu še ostali, odpravljeni so šele v »Popravki po pregledu«. Levo pri 1400–1452 m je ograja spet vidna.
- **Bob steza** (desno pri 1500 in 2500 m): ravna dela sta zvezen žleb po isti črti iz OpenStreetMap, prej nazobčani kvadri; konec ne sega več čez črto ograje v bankino.
- **Melišče** (2543–2620 m desno): rob se zlije s travo.

![Ograje in zidovi, prej in potem](../slike/trebevic-faza-2/ograje-zidovi.webp)
![Vogali lasnic, prej in potem](../slike/trebevic-faza-2/vogali.webp)
![Žleb in melišče, prej in potem](../slike/trebevic-faza-2/zleb-melisce.webp)

- **Dež, noč, pokončni telefon**: pregledano pri 600, 1440 in 2600 m, brez novih napak (pred popravkom žleba).
- **Poraba**: telefon, ležeče, največ 202 klica risanja in 424 tisoč oglišč na sliko.
- **Ostane**: prelomljen konec ograje v vogalu, kjer sta kraka 4 m narazen po višini (2150 m levo; senca na travi tam je senca te ograje); nazobčan rob zidu v vogalu (1775 m desno), ker brežina spodnjega kraka seka zid zgornjega; temna stopnica trave znotraj lasnice pri 1300 m levo (pobočja, #2102). Ruševine po OpenStreetMap desno pri ~1010, 1034, 1428 in 1440 m so v podatkih proge med hišami; izpuščene hiše so naloga #2119.

**Popravki po pregledu** (23. 12. 2026, samo risanje bankin in zidov v lasnicah te proge)

- Osamljen kos zidu pri 594–606 m desno in pri ~1415 m levo: zid do vogala se nariše samo še tam, kjer se res začne pravi zid; drugje je travnata brežina.
- Temen trn brežine pri ~1760 m levo ter temne lise brez predmeta (600 in 1775 m desno): bile so trikotniki trave med vogalom in jarkom za njim, ne sence; niso več narisani.
- Ravna dela žleba bob steze sta zdaj tudi v preverjanju razmika do ograje.

![Popravki po pregledu, prej in potem](../slike/trebevic-faza-2/popravki.webp)

**Nova vprašanja (ni dokazano)** (odgovorjena 23. 12.: 1 = B, 2 = da, 3 = da; glej »Tretja faza«)

1. Levo od ~1454 m naprej ni vidne ograje, meja vožnje (nevidna stena) pa je tam. OpenStreetMap ograje nima, zato ni dodana. Možnosti: **A** ostane brez vidne ograje, kot je zdaj (zvesto viru); **B** narišemo ograjo na črti meje, da se vidno in trk ujemata.

   ![1480 m levo](../slike/trebevic-faza-2/vprasanje-1480.webp)

2. Desno pri ~1432 m ima OpenStreetMap parkirišče ~30 m od ceste, z dovozom, ki se cesti priključi pri 1492 m. Priključek je narisan, parkirišče ne. Ga dodamo?
3. Peš most čez bob stezo desno pri ~1722–1748 m (OpenStreetMap: samo črta, brez oblike in višine, ~7 m od ceste) ni narisan. Ga dodamo kot preprosto brv?

## Tretja faza

Uporabnik je 23. 12. na strani Odločitve izbral (kartice 329–331); narejeno je točno to, v `js/world-trebevic-obcestje.js` (skupne datoteke niso spremenjene). Vsako ima stikalo za teste (`fence`, `lot2`, `brv` v videzu proge).

| Izbira | Narejeno | Vir | Ocenjeno (ni iz vira) |
|---|---|---|---|
| 329 = 2: ograja na črti meje | Jeklena ograja levo na 1454–1754 m (vzorci 806–956, 152 kosov po ~2 m), enaka skupni (enake ploskve, barve, stebrički), na višini narisane bankine; na obeh koncih se priključi skupni ograji. `barKind` tam vrne 0 (jeklena ograja). | Črta meje vožnje iz igre (`T.bl`); OpenStreetMap ograje tam nima. | Ograja sama: stoji zato, da se vidi meja, ne ker bi bila na zemljevidu. |
| 330 = 2: parkirišče | Makadam znotraj obrisa z zemljevida (11 točk, ~75 × 20 m, 31–82 m desno od ceste pri ~1432 m, na koncu dovoza s 1492 m), barva kot prvo parkirišče; brez črt, brez avtov; drevje in grmi na njem odstranjeni. | OpenStreetMap w419650395 (`amenity=parking`, `parking=surface`), prebrano 23. 12. 2026. | Podlaga (zemljevid je nima; po izbiri makadam). Lega na ~1 m. |
| 331 = 2: preprosta brv | Lesena brv, 23,9 m, desno na 1722–1746 m: pod, ograja z dvema letvama, podpore. | OpenStreetMap w1237636898 (`highway=footway`, `bridge=yes`, `layer=1`): samo črta. | **Širina 1,6 m, pod 0,8–1,1 m nad tlemi, ograja 1,05 m, les, podpore.** Lega: na zemljevidu je 7–8 m od sredine ceste, to je znotraj meje vožnje (11,6–13,4 m), zato stoji 2,2 m za mejo, ~5–7 m dlje od ceste kot na zemljevidu. Višinski model pod njo ne kaže jarka. |

**Meritve pred/po** (pred: `afe13156`, po: ta veja):

- Rob trka in naklon ceste: `T.bl`, `T.br`, `T.hy` (in `px`, `pz`, `nx`, `nz`) po vseh 2318 vzorcih enaki (ista zgoščena vrednost pred in po; test `tests/browser/trebevic-obcestje.test.mjs` to primerja s stikalom). Vožnja ni spremenjena.
- Klici risanja: 2132 mrež v svetu pred in po (vse gre v obstoječe kose okolice, nobenega novega klica).
- Oglišča celega sveta: 957.224 → 965.309 (+8.085).
- Vsi deli brvi in parkirišča so vsaj 0,6 m za mejo vožnje.

**Slike** (kamera za avtom): [parkirišče, 1425 m](../slike/trebevic-faza-3/parkirisce-1425.webp), [ograja, 1600 m](../slike/trebevic-faza-3/ograja-1600.webp), [brv, 1725 m](../slike/trebevic-faza-3/brv-1725.webp).

**Golden**: ni osvežen. Po združitvi je potreben golden za `trebevic` (posnetki proge in števila oglišč), samo prek `golden.yml`.

**`barKind` levo na vzorcih 806–956 (preverjeno 23. 12., B580)**: 0 je pravilna, koda ostane. 0 pomeni jekleno ograjo, 1 beton ali kamen, −1 nič; tu je narisana jeklena ograja, enaka skupni (`rail: 'steel'`). `fence()` spremeni samo 151 vzorcev, ki so bili prej −1, vse v 0; desna stran in obstoječe vrednosti so enake. Ustje stranske ceste pri vzorcu 825 je na desni, na levi v tem odseku ustja ni. `barKind` je namenjen samo prahu ob zidu (drobci le pri 1); na tej veji ga igra še ne bere, zato na trk, zvok in iskre ne vpliva. Preverja `tests/browser/trebevic-obcestje.test.mjs`.

**Ni narejeno / odprto**: druge vrzeli brez vidne ograje (levo npr. 0–26 m, 100–270 m, 1842–2076 m; desno 1460–1724 m) niso bile vprašane in niso spremenjene. Ruševina ob parkirišču (w750679232) ni dodana. (31. 12. 2026: nevidne meje v vrzelih ni več, K1725.)

## Popravek po pregledu v igri (23. 12., K64)

- **Živali: 81, vsaj 78 (O-22-6; `Render.world.lifeStats`, VISOKA).** Vzrok padca na 42, izmerjen: #2102 (`vrBlend` v `js/world-vrsic.js`) ima pravi teren že 20 m od ograje (prej 42 m), pobočja ob cesti so bolj strma in meja naklona jas (`js/world-zivali.js`: 0,55 živali, 0,32 predmeti) zavrne več mest. Ista veja s starim `vrBlend`: 78; z novim: 42. Meja naklona ni spremenjena. Samo Trebević ima v `zivali` gostejše poskuse (`gost: 1,92`), manjši delež predmetov (`stvari: 0,22`, da klad in piknik mest ni bistveno več: 24, prej 22) in `tok: 1`; živali zato stojijo na drugih, položnejših mestih. Število je odvisno od semena: ob spremembi terena ali gozda ob cesti ga je treba izmeriti znova.
- **Smreke v koritu bob steze: 0 (prej 10 z deblom do 1,5 m od osi korita).** `LK.tree` v `js/world-trebevic-obcestje.js` izpusti smreko, ki bi imela deblo do polširine korita + 0,6 m od njegove osi (17 dreves; desno pri ~1480, ~1950, ~2470–2500 m in ob drugih kosih korita). Brez svojih žrebov: vsa druga drevesa, grmi in mreže okolice so na istih mestih (primerjava primerkov pred/po: 17 odstranjenih, 0 novih, mreže enake). Grmi ostanejo.
- **Golden**: ni osvežen; po združitvi potreben za `trebevic`, samo prek `golden.yml`.

## Videz čim bolj kot v resnici (25. 12., K299)

Samo datoteke te proge; potek, širine, višine in meja vožnje so enaki (test `tests/browser/trebevic-obcestje.test.mjs`).

| Razlika | Popravek | Vir | Približek |
|---|---|---|---|
| Gozd samo iz ozkih smrek, na jasah ruševje | Mešan gozd bukve, jelke in smreke, na jasah mlade bukve in leska, pod drevjem listje; samo iglavci v parcelah w751161940 in w751161942 | OpenStreetMap w34006479, w751161941 (`leaf_type=mixed`); vrste: Parks Dinarides, PeakVisor | Delež vrst, velikost in oblika krošenj |
| Šest ruševin kot cele hiše s streho | Podrti zidovi brez strehe, okenske odprtine, ruševje kamenja, grmi; tudi startni hišici brez strehe | OpenStreetMap `building=ruins`: w750887236, w750679232, w394926133, w191220710, w191218500, w191218268 | Višina in obris podrtih zidov; deli obrisa čez črto ograje izpuščeni (bankina v igri je širša) |
| Dvojni zavoj bob steze v stopnicah, brez poslikav | Gladek zavoj s previsnim robom in mostom; barvni madeži na betonu, brez črk in znakov | OpenStreetMap; opis: zapuščena, betonska, polna grafitov, zaraščena | Barve in lega madežev, višina sten |
| Rjav pas ob asfaltu | Trava do asfalta | OpenStreetMap `width=2.5`, `asphalt` | Barva bankine |
| Stranska cesta iz lebdečih plošč | Gladek trak po terenu | OpenStreetMap w23303191 | |

Živali: na `main` izmerjenih 71 (pod 78, O-22-6), zdaj 90 (`zivali.gost` 1,92 → 2,2). Stikali za staro sliko: `LOOK.gozd = false`, `LOOK.grafiti = false`.

VISOKA, 1280×720, kamera za avtom:

| m | klici prej → zdaj | tisoč oglišč prej → zdaj |
|---|---|---|
| 0 | 228 → 230 | 1342 → 1064 |
| 200 | 200 → 190 | 1644 → 1114 |
| 400 | 196 → 187 | 1287 → 945 |
| 600 | 163 → 154 | 930 → 748 |
| 800 | 171 → 157 | 1108 → 840 |
| 1000 | 172 → 168 | 1136 → 953 |
| 1150 | 235 → 238 | 1576 → 1343 |
| 1350 | 250 → 247 | 1663 → 1525 |
| 1500 | 185 → 183 | 1557 → 1393 |
| 1600 | 199 → 203 | 1784 → 1541 |
| 1800 | 155 → 154 | 1199 → 1097 |
| 2000 | 192 → 192 | 1649 → 1523 |
| 2130 | 162 → 163 | 1287 → 1187 |
| 2320 | 199 → 203 | 1837 → 1659 |
| 2540 | 186 → 194 | 1674 → 1425 |
| 2580 | 199 → 198 | 1754 → 1416 |
| 2800 | 210 → 212 | 1729 → 1440 |
| 3000 | 184 → 187 | 1531 → 1395 |
| 3200 | 226 → 231 | 1833 → 1677 |
| 3400 | 209 → 213 | 1681 → 1545 |
| 3600 | 228 → 227 | 1784 → 1698 |
| 3800 | 210 → 204 | 1548 → 1373 |
| 4100 | 207 → 200 | 1836 → 1592 |

Odprto licenciranih fotografij ni bilo mogoče odpreti (Wikimedia Commons, Mapillary in Openverse so v okolju zaprti), zato so barve in oblike po opisih, ne po slikah. Golden za `trebevic` je po združitvi treba osvežiti (`golden.yml`).

## Videz, drugi krog (25. 12., K368)

Samo `js/world-trebevic.js` in `js/world-trebevic-obcestje.js`; potek, širine, višine, meja vožnje, gozd in sredinska črta so enaki.

| Razlika od resničnega kraja | Popravek | Vir (OpenStreetMap, prebrano 25. 12. 2026) | Približek |
|---|---|---|---|
| Veliki svetli skalni kupi v gozdu (npr. 200 in 3400 m) | Niso več narisani | Tam ni `bare_rock` ne `cliff`, gozd w34006479 teče naprej | |
| Pečine Pitine stijene kot gladki svetli trakovi | Razpokane v bloke z lastnimi policami, sive kot preperel apnenec; prav tako drobno kamenje in melišče | `natural=cliff`: w1225194509, w480086055, w1225194508, w1225194519, w1225194515, w1225194518, w1225194517, n12878944397 | Višina (1,5–5 m), razpoke, barva |
| Sivo kamnito polje levo pri ~4070 m | Rjava izkopana zemlja s plevelom, okoli trava | w1380338273 `landuse=construction`, `construction=house` | Barva; gradbenih strojev ni, ker jih vir ne pove |
| Startni hišici bob steze (~2310 in ~2534 m desno) iz enakih kvadrov | Podrti betonski zidovi z neravnim vrhom, okni, ruševjem in grmi | w750679229, w750679230 `building=ruins`, `abandoned=yes` | Višina zidov |
| Utrdba Draguljac (~3160 m) iz kvadrov z vrzelmi | Sklenjen podrt kamnit zid z mahom | w305847665 `archaeological_site`, w611264445 `barrier=wall` | Višina 0,5–3,3 m |
| Stari kamnolom (~2890 m) iz navpičnih kvadrov | Odkopana stena, visoka na strani hriba, na spodnji strani odprta | w567044640 `archaeological_site=quarry`; višine Copernicus DEM | Višina stene do ~7 m |
| Parkirišči z ostrim robom | Makadam se na robu zlije s travo | w33883735, w419650395 `parking=surface` | Podlaga (vir je nima) |

**Ostane**: posekan pas w1047816466 (`man_made=clearcut`, ~602 m levo; gozda ta krog ne spreminja); zid w611264722 (~2618 m, 105 m od ceste); melišče w750679228; hiše pri 200–400 m so preproste škatle skupne okolice; sredinska črta na ozkem delu (`?presek`, odloča uporabnik). Odprto licenciranih fotografij v tem okolju ni bilo mogoče odpreti, zato so barve in višine ocenjene.

VISOKA, 1280×720, kamera za avtom (prej: `9a2156c61`):

| m | klici prej → zdaj | tisoč oglišč prej → zdaj |
|---|---|---|
| 0 | 191 → 191 | 1037 → 1033 |
| 200 | 170 → 170 | 1101 → 1100 |
| 400 | 160 → 160 | 924 → 922 |
| 600 | 151 → 151 | 744 → 741 |
| 800 | 154 → 152 | 836 → 826 |
| 1000 | 166 → 166 | 950 → 950 |
| 1150 | 235 → 234 | 1340 → 1334 |
| 1350 | 246 → 246 | 1529 → 1527 |
| 1500 | 181 → 181 | 1422 → 1420 |
| 1600 | 202 → 202 | 1554 → 1552 |
| 1800 | 152 → 152 | 1095 → 1092 |
| 2000 | 190 → 190 | 1518 → 1517 |
| 2130 | 160 → 160 | 1184 → 1184 |
| 2320 | 201 → 201 | 1661 → 1662 |
| 2540 | 192 → 192 | 1422 → 1421 |
| 2580 | 197 → 197 | 1423 → 1422 |
| 2800 | 210 → 207 | 1438 → 1435 |
| 3000 | 186 → 182 | 1395 → 1392 |
| 3200 | 229 → 229 | 1664 → 1662 |
| 3400 | 211 → 211 | 1556 → 1552 |
| 3600 | 225 → 223 | 1692 → 1687 |
| 3800 | 202 → 200 | 1372 → 1368 |
| 4100 | 199 → 199 | 1583 → 1583 |

Tla trka, potek in meja vožnje so enaki kot prej (primerjava polj proge). Drevesa so enaka, razen petih pri ~3335 m, ki so vidna na novo: piknik, ki jih je prej izsekal, stoji drugje (popravek po pregledu K388). Živali: 90 → 88 (vsaj 78, O-22-6): en par srn (pri 3339 m) je pri razporejanju nadomestil piknik (pri 3335 m). Telefon: 139 klicev (meja 158), 364 tisoč oglišč (meja 436).

Golden za `trebevic` je po združitvi treba osvežiti (`golden.yml`).

## Videz, tretji krog (25. 12., K411)

Samo `js/world-trebevic-obcestje.js`; potek, širine, višine, meja vožnje, gozd in sredinska črta so enaki.

| Razlika od resničnega kraja | Popravek | Vir (OpenStreetMap, prebrano 25. 12. 2026) | Približek |
|---|---|---|---|
| Pešpoti ob cesti ni bilo | 1,7 km poti do 60 m od ceste, samo za ograjo: shojena zemlja, makadam, star asfalt ali beton | `highway=path`, `footway` z njihovim `surface` (id-ji v `POTI`) | Širina (vir jo ima samo za w1424470514: 1,25 m); shojena zemlja, kjer `surface` manjka |
| Stopnic ni bilo | Stopnice na legah z zemljevida, npr. pri startu bob steze (~2510–2550 m) | `highway=steps`: w759882890, w956161869, w1380339839; betonske w1558924832, w1558924833, w1558924835 | Število in videz stopnic |
| Mostiča čez bob stezo (~1478 m desno) ni bilo | Betonska plošča s stopnicama na obeh straneh in ograjo | w482303004 (`bridge=yes`, `width=3`), w1443462198, w1443462197 (`steps`, `width=3`) | Višina 1,75 m, ograja, število stopnic |
| Drugo melišče (~1935 m desno, 62 m od ceste) ni bilo narisano | Kamnita tla in kamenje | w750679228 `natural=scree`; prvo melišče ob cesti (2543–2619 m), w750888612, je narisano že od prej | Velikost kamnov |
| Čez makadam parkirišča pri 2800 m je šel trak trave | Podlaga sledi pregibu terena | w33883735 `amenity=parking` | |

**Ostane**: poti w1443462187 in w1443462186 (sta na bob stezi); w1105903015 in w1105903016 (vodita po koritu in čez že narisano brv); poti se končajo ob ograji, ker cestni pas ostane, kot je; zid w611264722 (~106 m od ceste) je predaleč; posekani pas w1047816466 in sredinska črta čakata na uporabnika. Odprto licenciranih fotografij v tem okolju ni bilo mogoče odpreti.

Na poteh ne stoji nobeno drevo, zato gozda ni bilo treba spreminjati. Živali: 88 (vsaj 78, O-22-6). Poti in mostič so med gradnjo v svojih mrežah (`userData.rob`), ki jih iskanje prostora za živali ne upošteva; ko živali in ljudje stojijo, gredo v obstoječe mreže okolice (`fold`): vseh 82 mest živali in stvari ter vseh 46.089 primerkov dreves in rastja je istih kot brez njih (prvo primerja test). Test ima dve ločeni meji: za prejšnje predmete ob cesti (gozd, grafiti in poti izklopljeni) 1 mreža in 45.000 oglišč več kot svet brez njih (izmerjeno 1 in 30.209), za ruševine, grafite, poti in mostič pa še 1 mreža in 20.000 oglišč (izmerjeno 1 in 18.835; K525). Enake točke okolice so shranjene enkrat (z indeksom), zato ima ves svet 944 tisoč oglišč namesto 1017 tisoč.

VISOKA, kamera za avtom, isti prizor brez poti → s potmi (izmerjeno pred K452, ko so bile poti še v svojih mrežah):

| m | klici | tisoč oglišč |
|---|---|---|
| 0 | 231 → 230 | 1061 → 1058 |
| 400 | 189 → 190 | 944 → 943 |
| 1000 | 169 → 172 | 953 → 951 |
| 1350 | 247 → 248 | 1523 → 1528 |
| 1500 | 183 → 184 | 1390 → 1395 |
| 1600 | 204 → 209 | 1537 → 1552 |
| 1800 | 154 → 157 | 1093 → 1104 |
| 2000 | 193 → 195 | 1523 → 1533 |
| 2130 | 161 → 163 | 1184 → 1191 |
| 2320 | 202 → 206 | 1658 → 1673 |
| 2540 | 195 → 199 | 1422 → 1431 |
| 2800 | 209 → 211 | 1436 → 1438 |
| 3200 | 230 → 230 | 1672 → 1672 |
| 3600 | 225 → 230 | 1692 → 1694 |
| 3700 | 213 → 217 | 1446 → 1448 |
| 4100 | 199 → 203 | 1589 → 1596 |

Nad 900 tisoč oglišč je VISOKA že od prej: na startu ima veja, pripravljena za `main`, ~1,1 milijona oglišč, `main` 1,5 milijona (K519, 26. 12.). Golden za `trebevic` je po združitvi treba osvežiti (`golden.yml`).

## Videz, peti krog (26. 12., K650)

`js/world-trebevic.js`, `js/world-trebevic-obcestje.js`; potek, širine, višine, meja vožnje in živali (88, ista mesta) so enaki. Stikali za primerjavo: `LOOK.rob`, `LOOK.poti2`.

| Razlika od resničnega kraja | Popravek | Vir (OpenStreetMap, prebrano 26. 12. 2026) | Približek |
|---|---|---|---|
| Pas med asfaltom in ograjo je bil v gozdu povsod enaka svetlo zelena trata, s svetlo črto ob ograji | Gozdna tla segajo izpod dreves do ograje in se v neenakih jezikih redčijo v travo ob asfaltu; na travnikih in ob hišah ostane trava | Raba tal, ki jo proga že ima (gozd ali travnik) | Barva in širina prehoda |
| Manjkali sta ulica in dovoz na začetku ter šest poti | 311 m za ograjo, do 60 m od ceste | w1038805943 (`highway=residential`), w1088012661 (`service`), w394429969 (`surface=gravel`), w419641998, w460911301, w1443462195, w611057065 (`path`), w1558887760 (`footway`, `surface=asphalt`) | Širine; star asfalt na ulici in makadam na dovozu, kjer `surface` manjka |
| Dve klopi sta imeli naslon | Lesena klop brez naslona | n14181437143, n7555583285 (`backrest=no`) | Mere |

Na novih poteh ni dreves: 17 debel, ki bi stala na njih, je izpuščenih.

**Ostane**: rešetkasti stolp n13349325615 (74 m desno pri 220 m) je bil poskusno narejen in odstranjen, ker ga kamera za avtom na nobenem mestu proge ne zajame (preverjeno vsakih 15 m, ležeče in pokončno); hiše so brez vrat in podzidka (skupni `js/world-stavbe.js`); poti w1443462188, w1497786864, w482303684, nadstrešnici n12903311362 in n5459312019 ter stebri žičnice so predaleč ali za gozdom; posekani pas w1047816466 in sredinska črta čakata na uporabnika. Odprto licenciranih fotografij v tem okolju ni bilo mogoče odpreti.

Oglišča: poznejši predmeti ob cesti 19.404 (meja testa 20.000, prej 18.835).

VISOKA, kamera za avtom, 1280×720, prej → potem:

| m | klici | tisoč oglišč |
|---|---|---|
| 20 | 208 → 208 | 1009 → 1007 |
| 80 | 209 → 208 | 1192 → 1190 |
| 200 | 189 → 189 | 1102 → 1101 |
| 600 | 153 → 153 | 738 → 738 |
| 1000 | 168 → 168 | 960 → 960 |
| 1230 | 181 → 181 | 1074 → 1075 |
| 1350 | 247 → 247 | 1532 → 1534 |
| 1650 | 200 → 200 | 1560 → 1559 |
| 1850 | 223 → 223 | 1846 → 1846 |
| 2130 | 161 → 161 | 1192 → 1192 |
| 2540 | 189 → 189 | 1361 → 1361 |
| 2620 | 196 → 196 | 1347 → 1347 |
| 2800 | 208 → 207 | 1438 → 1430 |
| 3160 | 220 → 220 | 1584 → 1584 |
| 3300 | 210 → 210 | 1602 → 1601 |
| 3600 | 221 → 221 | 1679 → 1679 |
| 4000 | 217 → 217 | 1685 → 1685 |

Golden za `trebevic` je po združitvi treba osvežiti (`golden.yml`).

## Videz, šesti krog (26. 12., K707)

`js/tracks/trebevic.js` (samo barva petih stranskih cest), `js/world-trebevic-obcestje.js`; potek, širine, višine, meja vožnje in živali (88) so enaki.

| Razlika od resničnega kraja | Popravek | Vir (OpenStreetMap, prebrano 26. 12. 2026) | Približek |
|---|---|---|---|
| Vseh pet stranskih cest je bilo enako svetel makadam | 525 m kolovoz z zemljo in travnato sredino; 1492 m asfalt; 2846 m zemlja; 3062 m siv droben makadam; 2612 m umirjen makadam | w460911303 (`highway=track`), w419650396 (`surface=asphalt`), w33883733 (`surface=ground`), w305847666 (`surface=fine_gravel`, `smoothness=bad`), w1090833567 (`service`, brez `surface`) | Odtenki; podlaga pri 525 in 2612 m |
| Zidovi ruševin so bili tanki, gladki in enobarvni | Zid debel 0,5 m, neenak zlomljen vrh, podrti kosi, vlažno vznožje, mah in odpadel omet | Šest obrisov z `building=ruins` in dve startni hiši | Debelina, višine in barve; gradiva v zemljevidu ni |
| Parkirišči sta bili zabrisana bež ploskev z ostrim robom | Zrnat makadam v gradivu tal, z zbitimi in vlažnimi mesti ter travo, ki sega z roba | Obrisa parkirišč, ki ju proga že ima (drugo je w419650395) | Lise in barve |
| Poti so se na prostem končale z ravnim robom | Zadnji metri se zožijo in preidejo v barvo trave; ne ob cesti, drugi poti ali stopnicah | Konci poti v zemljevidu | Dolžina prehoda |

**Ostane**: gozdna tla brez podrtih debel (odprtega vira zanje ni); hiše brez vrat in podzidka (skupni `js/world-stavbe.js`); posekani pas w1047816466 in sredinska črta čakata na uporabnika; oddaljeni predmeti s seznama petega kroga.

Oglišča: poznejši predmeti ob cesti 19.885 (meja testa 20.000, prej 19.404); starejši predmeti s parkiriščema 27.875 (meja 45.000, prej 30.209). Telefon: 140 klicev (največ 159) in 376 tisoč oglišč (največ 440), v mejah `tests/golden/perf.json`; peti krog 139 (158) in 367 (436).

VISOKA, kamera za avtom, 1280×720, prej → potem (obe različici izmerjeni z isto skripto; parkirišči sta v mreži melišča, zato se ta riše z več mest):

| m | klici | tisoč oglišč |
|---|---|---|
| 20 | 207 → 207 | 1005 → 1005 |
| 80 | 207 → 208 | 1193 → 1204 |
| 200 | 189 → 190 | 1116 → 1127 |
| 520 | 155 → 156 | 789 → 800 |
| 600 | 151 → 152 | 741 → 752 |
| 1000 | 166 → 167 | 950 → 963 |
| 1230 | 180 → 181 | 1073 → 1084 |
| 1350 | 246 → 247 | 1533 → 1544 |
| 1480 | 184 → 185 | 1401 → 1410 |
| 1650 | 202 → 203 | 1566 → 1577 |
| 1850 | 225 → 226 | 1858 → 1870 |
| 2130 | 160 → 161 | 1190 → 1201 |
| 2300 | 207 → 208 | 1679 → 1691 |
| 2540 | 192 → 192 | 1430 → 1439 |
| 2620 | 197 → 197 | 1381 → 1388 |
| 2800 | 207 → 208 | 1428 → 1436 |
| 3060 | 222 → 222 | 1680 → 1680 |
| 3160 | 220 → 220 | 1593 → 1593 |
| 3300 | 213 → 213 | 1610 → 1610 |
| 3600 | 225 → 225 | 1690 → 1690 |
| 4000 | 219 → 219 | 1690 → 1690 |
| 4140 | 207 → 207 | 1668 → 1668 |

Golden za `trebevic` je po združitvi treba osvežiti (`golden.yml`).

## Videz, sedmi krog (27. 12., K784)

`js/tracks/trebevic.js` (samo barve in konci stranskih cest), `js/world-trebevic-obcestje.js`; potek, širine, višine, meja vožnje, bela ograja in živali (88) so enaki.

| Mesto | Razlika od resničnega kraja | Popravek | Vir | Približek |
|---|---|---|---|---|
| 1000 m in druge ruševine | Nazobčan pas brez odprtin | Stene s stebri, odprtinami za okna in vrata, stopničasto zlomljen vrh, opeka pod odpadlim ometom, temnejše ruševje | Obrisi `building=ruins` (OpenStreetMap) | Odprtine, višine, opeka in barve; gradiva v zemljevidu ni |
| 2300 m, startni hiši | Temni pravokotniki namesto oken | Iste stene s pravimi odprtinami | Obrisa stavb | Kot zgoraj |
| 1500 in 2000 m, konca bob steze | Gladko odrezan žleb | Stena se zadnjih ~7 m neenakomerno zniža v tla, dno se pogrezne, ob koncu pet odlomljenih kosov; ob stiku z drugim delom ali hišo ostane raven | Konci odsekov v zemljevidu | Dolžina in oblika konca |
| 2500 m, bob steza | Šahovnica zelenih in sivih plošč | En beton z vlažnim, mahovnatim vznožjem, spranim vrhom in dolgimi lisami mahu | – | Lise in barve |
| 525, 2846 in 3062 m, stranske ceste | Odrezan konec ceste, pri 3062 m s temno ploščo | Cesta se izteče v tla, ker se v zemljevidu nadaljuje; pri 1492 m (parkirišče) in 2612 m (konec poti) ostane konec | w460911303, w33883733, w305847666, w419650396, w1090833567, prebrano 27. 12. 2026 | Dolžina prehoda |
| 2612 m | Cesta se je komaj ločila od trave | Svetlejši makadam z bolj zeleno sredino | `highway=service`, brez `surface` | Podlaga in odtenek |
| 100 m, začetek ulice | Siva lisa z ostrim začetkom | Temnejša in daljši prehod v travo | w1038805943 | Dolžina prehoda |

Primerjave z odprtimi fotografijami ni bilo (Wikimedia Commons iz okolja seje ni dosegljiv).

**Ostane**: 1100 m gladka rjava brežina desno, 2800 m lisa parkirišča, 525 m trd stik asfalta in zemlje. V skupnih datotekah: tanke črte v travi ob robu bankine (200, 1000, 2000, 2400, 2500, 2800, 3120, 3500, 3900 m; `js/world-prelaz.js`), oster rob na priključkih (`js/world-cesta.js`), hiše brez vrat in podzidka (`js/world-stavbe.js`). Posekani pas w1047816466 in sredinska črta čakata na uporabnika.

Oglišča: poznejši predmeti ob cesti 19.320 (meja 20.000, prej 19.885), starejši 24.406 (meja 45.000, prej 27.875); novega klica risanja ni.

NIZKA, 844×390, stoječ avto brez tekmecev, mediana 25 slik, različici izmenično na istem računalniku (programski WebGL), prej → potem:

| m | ms | klici | tisoč oglišč |
|---|---|---|---|
| 1000 | 39,3 → 39,8 | 30 → 31 | 126,3 → 131,4 |
| 2000 | 35,9 → 36,2 | 35 → 35 | 134,5 → 134,9 |
| 2300 | 48,0 → 44,8 | 34 → 33 | 152,3 → 147,1 |
| 3062 | 42,8 → 43,4 | 30 → 32 | 140,6 → 141,1 |

VISOKA, 1280×720, po ena slika na mestu, tekmeci ostanejo na štartu (zato teh števil ne primerjaj s tabelo šestega kroga); razlika ±1–2 klica je tudi v zaporednih slikah iste različice:

| m | klici | tisoč oglišč |
|---|---|---|
| 20 | 199 → 200 | 1001 → 1003 |
| 200 | 106 → 108 | 730 → 746 |
| 520 | 90 → 91 | 518 → 520 |
| 1000 | 62 → 63 | 341 → 342 |
| 1480 | 72 → 73 | 451 → 453 |
| 2000 | 49 → 50 | 301 → 308 |
| 2300 | 47 → 47 | 283 → 283 |
| 2540 | 45 → 44 | 297 → 293 |
| 2800 | 46 → 46 | 295 → 295 |
| 3062 | 53 → 54 | 340 → 345 |

Golden za `trebevic` je po združitvi treba osvežiti (`golden.yml`); `browser/world.test.mjs` do takrat pri tej progi pade tudi brez tega kroga.

## Brez nevidne ograje (31. 12. 2026, K1725)

- Uporabnik je pri progi Isuna odločil: nevidne ograje ne sme biti, kjer je v resnici ni; če avto zapelje predaleč s ceste, se vrne na progo. Trebević ima zdaj isto: `unfenced: [10, 0.3, 1]` v `js/tracks/trebevic.js` (ista funkcija, razdalja in čas kot na progah Killar in Isuna). Avto se vrne na cesto v smeri vožnje in brez poškodb. Fizika vožnje je enaka.
- **Vir**: OpenStreetMap (31. 12. 2026) ob tej cesti nima nobene ograje ali zidu (`barrier=guard_rail`, `fence`, `wall`) do 16 m od sredine ceste. Prej je nevidna meja stala na 2554 m levo in 3349 m desno.
- **Kar je narisano, avto še vedno ustavi** (`rock`, zapiše ga `tools/trebevic-ovire.mjs`, `--check` preveri): jeklene ograje, korito bob steze (desno 1980–2010 m in 2035–2045 m) in hiše; jeklene ograje tudi pri 15 m (levo 28–98 m in 272–320 m), ker bi šel avto sicer skoznje, preden se vrne na cesto. V prvi serpentini (levo 990–1032 m) avto, ki zapelje po bregu navzdol, ustavi ograja spodnjega kraka. Brv pri 1722–1746 m stoji za jekleno ograjo, izven dosega. Drevesa, skale in stebrički avta ne ustavijo.
- **Popravek po drugem neodvisnem pregledu (31. 12. 2026, K1778)**: hiše in korito ustavijo avto tudi do 21,5 m od sredine ceste (prej samo do 14,5 m, hiter avto je zapeljal v narisano hišo, preden se je vrnil na cesto); vogali hiš se merijo na pol metra; ograja drži do zadnjega stebrička; v ostrih zavojih drži tudi ograja drugega kraka (vogal, kjer se ograji srečata).
- **Popravek po tretjem neodvisnem pregledu (31. 12. 2026, K1813)**: avto, ki drsi ob hiši, ne pride več v njene prostore (hiši levo pri −50 m in 421 m; prej 3–5 m globoko). Črta hiš je ob vogalih zaobljena za 1,5 m in sega do 26,5 m od sredine ceste (prej 21,5 m). Avto, ki se je zataknil na vogalu dveh ograj (587 m desno), se sprosti (`js/core.js`, `wallCollide`). Merjeno z 20.256 vožnjami po celi progi: v hiši 16 → 0. Fizika vožnje je enaka.
- **Popravek po četrtem neodvisnem pregledu (31. 12. 2026, K1821)**: v nasprotni smeri je hiter avto še prišel 3–5 m v hišo levo pri −50 m (z desnega roba pri 46–57 m): kjer se črta avtu poševno približa, je bil njegov vogal v enem koraku že več kot 1 m za njo. Dokler je sredina avta pred črto, zdaj velja do 3 m (`js/core.js`, `wallCollide`, enako kot pri Chamarelu, K1816). Črta hiš sega do 29,5 m od sredine ceste, zato avto ne pride več niti v hišo levo pri −150 m. Merjeno z 42.304 vožnjami: v hiši 9 → 0. Fizika vožnje je enaka.
- **Avto s prikolico v serpentini (31. 12. 2026, K1865)**: pri 575–620 m se avto s prikolico (`zrcalni`, `cisterna`) lahko zagozdi: prikolica, ki seka ovinek, pride za ograjo in jo ta tam drži. Merjeno: 53 od 2145 ustavitev; navadni avti 0 od 24.524. Zdaj se igralčev avto s prikolico, ki 10 s s pritisnjenim pedalom ostane v krogu 4 m in je z enim delom izven ceste, vrne na cesto brez poškodb (`js/core.js`, `_tlStuck`). Po popravku 0 od 3912, vsi vrnjeni odpeljejo naprej. Velja za proge s tretjo številko v `unfenced`. Fizika vožnje je enaka.
- **Teren**: kjer jeklene ograje ni, je teren do 10 m od roba največ ~2,7 m pod cesto (najnižje desno pri 487–525 m), zato avto ne pade in ne obtiči. Vsi globlji bregovi so za narisano ograjo.
- Jeklena ograja levo na 1454–1754 m ostane, čeprav je bila narisana samo zato, da se je videla nevidna meja; OpenStreetMap je tam nima.
