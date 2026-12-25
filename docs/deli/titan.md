# TITAN: deli iz garaže

Kategorija: Tovornjaki (`kamen`, veja `deli/avti-tovornjaki`). Skupni dogovor: [`docs/deli.md`](../deli.md).

TITAN je imel mesta za dele od prvega sklopa (luči v odbijaču, brez razbijanja); razbijanje in vsa mesta je dobil 8. 11. 2026 v #322 (spodaj).

| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |
|---|---|---|---|
| TITAN | `headL` / `headR` (po dve pravokotni luči na stran v odbijaču, `on: 'bumperF'`: gredo z njim), `tailL` / `tailR` (luč v črni plošči na nosilcu luči na koncu okvirja), `wiperFront` (oba brisalca) | na zadnjem robu strešnega deflektorja, v delu `deflector`, `s` 2, `top` (od sklopa 1) | en sklop na stran čez dve serijski luči v odbijaču |
- **Pokrov motorja (K48, 23. 12. 2026):** TITAN ga nima, zato je brez `hauba` (tudi brez `crte` in `nalepke` na pokrovu): motor je pod tlemi kabine, do njega se pride z nagibom cele kabine naprej; spredaj je samo servisna loputa maske (olje, hladilna tekočina), ki ni pokrov motorja.
- **Nagib kabine in kupljeni deli (B712, 24. 12. 2026, po pregledu):** vsak kupljen del gre pri nagibu v celoti s kabino ali v celoti ostane na okvirju (`look.cabTilt.parts`, `js/garage3d.js` `cabTilt`). S kabino: `krilo`, `zaluzije`, `stresna_zajemalka`, `relijske_luci` 5–16 (nosilec pred masko, letev v maski, strešna letev, okvir na maski) in vse, kar je na kabini (ogledala, maska, senčnik, antena, strešni deli). Na okvirju: `turbo`, `cip`, `filter_zraka`, `akumulator`, `relijske_luci` 1–4 (v odbijaču) in vse pod kabino. Del, ki ni naštet, gre tja, kjer ga je več. Test `tests/browser/garaza-titan-kabina.test.mjs` preveri vseh 16 možnosti vseh mest. Enako se nagne kabina pri vozilih CISTERNA, AVTOVOZ in VETRNICA (odločitev uporabnika 24. 12.; vsako svoj `look.cabTilt`). Pot iz garaže se ne meri z nagnjeno kabino. Slike pred in potem: `docs/slike/titan-kabina-b/`.

- TITAN: spojler na zadnjem robu strešnega deflektorja (želja uporabnika; del `deflector`, `s` 2, `top`); en sklop luči na stran čez štiri serijske luči na odbijaču.
- TITAN (8. 11. 2026, jure.kopac26, v #322 s cisterno): 28 od 38 mest, 15/15, serijski enak do trikotnika (lupina 1766, notranji blok 662; od 22. 12. z motorjem, podvozjem in notranjostjo 1391, Visoki 1744, meji `look.budget` 1400 in `look.budgetHi` 1750 kot KOLIBRI). Brez `aero` (jekleni odbijač), `hauba` (kabina je nad motorjem), `streha`, `stresna_zajemalka` in `antena` (deflektor pokriva streho kabine od vetrobranskega stekla do zadnje stene), `zaluzije` (ni zadnjega stekla), `auspuh` (serijska dimnika za kabino), `prtljaznik` ter `crte` in `nalepke` (brez pokrova motorja nimajo mesta). Skriti deli ležijo na motorju pod kabino (edini zaprti prostor): vrstni šestvaljni turbodizel z menjalnikom, kolektorjema, turbom, hladilnikom polnilnega zraka, ventilatorjem in posodama; serijski akumulator in boben filtra sta na svojih mestih (`K.deli`), ohišje termostata na čelu glave je opora mestu turba, cev za gorivo nad sesalnimi cevmi dno mestu filtra. Ostalo: vzmeti in amortizerji ob nosilcih okvirja nad osmi, zadnja lovilca blata na cevi zadnjega odbijača (zadnji blatnik se konča nad gumo). Cisterna (njen vlačilec je TITAN) ima iste dele in mesta (`tests/cisterna.test.js` preverja enakost) in TITANOV motor, na njem pa svoje (22. 12., `rig(K)` v `js/cars/cisterna.js`): odgon na levi strani menjalnika s črpalko za praznjenje cisterne, loputo motorne zavore v izpušni cevi, sušilnik zraka in zračno posodo zavor prikolice ob levem nosilcu; vse pod vrhom motorja in za mesti skritih delov (notranji blok s kabino in dnom obrezan na mejo: 1347 od 1400, Visoki 1704 od 1750; TITANOV del je tudi na Visokih v podrobnosti Normalnih (1133), drobnarije kabine so samo na Visokih); kabina zrcalnega vlaka je svoj model in ohrani mesta iz sklopa 1. Vozilo misije ostane serijsko.
  - Podvozje za pogled od spodaj (22. 12. 2026, veja `podvozje/titan`, zbirni PR #2004 z motorjem iz #1980): tovornjak s pogonom zadaj. Spodaj so talna plošča kabine z oblogami kolesnih ohišij, ščitnik pod koritom motorja, toga prednja prema z ležišči vzmeti, vodili in veznim drogom, vzdolžna vodila in V opora zadnje preme, pokrov diferenciala, zračni zavorni valji ter izpuh: cev od turba med nosilcema do lonca pod desnim zračnim rezervoarjem in prečna cev do obeh dimnikov. Na Visokih (`look.hi`) še bakreni zavorni vodi, krmilni mehanizem z drogom, premniki, obešala vodil in zavihani robovi ščitnika. Korito, okrov, zvonec sklopke in menjalnik so od motorja (en sam, viden od zgoraj in od spodaj; dno jih ne podvaja). Vse je ločen obseg `dno` dela `body` v notranjem bloku (`inner`, `noCrush`; odločitev uporabnika 22. 12.: dno ne gre v zunanjo lupino). Zunanja lupina je enaka kot prej (1766, Normalni in Visoki; splošna meja 2400). Mesta garaže (vzmeti, blažilniki, stabilizatorji) so prosta, 15/15.
  - Notranjost kabine (22. 12. 2026, ista veja; slike `docs/slike/notranjost-titan/`): sedeža na podstavkih do tal, nagnjena armatura z dvema merilnikoma in sredinskim zaslonom, tanek obroč volana s prečkama in drogom; na Visokih še prestavna ročica, stopalke in pokrov predala.
  - CISTERNA riše isti vlačilec (`K.lookOf('titan')`), a ima svojo mejo (1400, Visoki 1750) ter svojo kabino, motor in podvozje (#1891, #2012, #2035; [`cisterna.md`](cisterna.md)): videz TITANA drugemu vozilu (`K.def.id !== 'titan'`) da navadno kabino (sedeža, armatura, volan) in motor brez obsega `dno`; lupina 1836 enaka, TITANOV del notranjega bloka 662 → 1133. Bloka TITANA sta skoraj polna (1391 od 1400, 1744 od 1750).

## Raven KOLIBRIJA (K104, 24. 12. 2026, veja `garaza/deli-titan-cisterna-avtovoz-vetrnica-2412`)

Odločitev uporabnika (#2098, točka A): mesta do ravni KOLIBRIJA (38), po resnici; česar na vozilu ne more biti, je zapisano z razlogom in s predlogom dela tega vozila. **28 → 31 od 38**, pregled 15/15, serijski enak do trikotnika (1766 / 1391, Visoki 1744). Slike: [`pred`](../slike/deli-tovornjaki/k104-pred.webp), [`po`](../slike/deli-tovornjaki/k104-po.webp).

Nova mesta (veljajo tudi za CISTERNO, TITAN AVTOVOZ in KRILO VETRNICE):

- `antena`: na ravnem vrhu strešnega deflektorja, v delu `deflector` (gre z njim). Palice desno ob barvni črti, plavuti in ploščice na sredini za startno številko. Novo neobvezno polje `antena.top`.
- `zaluzije`: čez zadnje okno kabine med dimnikoma (pokončno steklo; zaščitna rešetka za voznikom). Prejšnji zapis »ni zadnjega stekla« je bil napačen: okno je v videzu (`K.rect` na x 0,655).
- `nalepke`: na vratih med kljuko in startno številko nad pasom podobe; možnosti za pokrov motorja na spodnjem polju vrat pod pasom (`hood.side`). Strehe za nalepke ni (pod deflektorjem).

Česa na vlačilcu ne more biti (7 mest) in kaj bi bil ustrezen del:

| Mesto | Zakaj ne | Ustrezen del vlačilca (predlog, potrebuje nov gradnik: vprašanje uporabniku na #2098) |
|---|---|---|
| `aero` | komplet s pragovi in difuzorjem je za osebni avto; vlačilec ima jekleni odbijač, zadaj odprt okvir s sedlom | spojler pod odbijačem in bočne obloge med osema |
| `hauba` | kabina je nad motorjem, pokrova motorja ni | servisna loputa v čelu kabine nad masko (pogled v motor je že: skriti deli pod kabino) |
| `streha` | streho kabine od vetrobranskega stekla do zadnje stene pokriva deflektor | strešna loputa kabine ali drugačen deflektor (nižji, višji, s stranicama) |
| `stresna_zajemalka` | isto: zajemalka bi bila v deflektorju | dvignjen zajem zraka za kabino (cev ob zadnji steni) |
| `auspuh` | gradnik riše vodoravne cevi na repu; vlačilec ima pokončna dimnika za kabino, na repu je okvir | konci in ščitniki dimnikov (ravni, poševni, zavihani, kromirani) |
| `prtljaznik` | prtljažnika ni: za kabino sta okvir in sedlo | bočni zaboji za orodje na okvirju ali plošča sedla |
| `crte` | črte tečejo po vrhu glavnega lofta: na TITANU je to streha kabine pod deflektorjem, 12 od 16 možnosti se ne bi videlo | črte po vrhu deflektorja (ob startni številki) |

`tests/novi-tovornjaki.test.js`: GASILEC je moral imeti natanko toliko mest kot TITAN; zdaj vsaj 28 (vozili gresta naprej vsako zase, GASILEC ureja druga seja).

## Popravek po pregledu in 7 nadomestnih delov (K144, 24. 12. 2026, veja `garaza/deli-titan-cisterna-avtovoz-vetrnica-b-2412`)

Zgornjih 7 mest je zdaj **v igri** z delom vlačilca (odločitev uporabnika: vsa vozila na ravni KOLIBRIJA): **38 od 38** na TITANU, CISTERNI, TITAN AVTOVOZU in KRILU VETRNICE. Vsak gradnik se vklopi samo z novim poljem mesta, zato ostala vozila ostanejo enaka.

| Mesto | Polje | Del vlačilca | Datoteka |
|---|---|---|---|
| `aero` | `truck` | spojler in cepilnik pod odbijačem, krilca na vogalih, letve in plošče na bočnih oblogah (`skirtL`, `skirtR`) | `js/deli/spredaj.js` |
| `hauba` | `hatch` | servisna loputa v čelu kabine: plošči nad masko in pod njo (del `grille`) | `js/deli/spredaj.js` |
| `streha` | `deck` | strešna okna v ravnem vrhu deflektorja (fiksna, nagibna, drsna, panoramska); startna številka se s strešnim oknom skrije kot pri avtih | `js/deli/streha.js` |
| `stresna_zajemalka` | `snorkel` | dvignjen zajem zraka: cev ob zadnji steni kabine z glavo tik pod robom strehe (ob krilcu nižje) | `js/deli/streha.js` |
| `auspuh` | `stacks` | konci dimnikov (ravni, poševni, z loputo, zvon, zavihani, dvojni, megafon), od 9 naprej ščitniki, 13–16 titan | `js/deli/zadaj.js` |
| `prtljaznik` | `boxes` | bočna zaboja za orodje na okvirju za kabino (jeklo, aluminij, karbon, dirkalna z gasilnikom in posodama), zunaj dosega vogalov prikolice v ovinku | `js/deli/zadaj.js` |
| `crte` | `deck` | črte po vrhu deflektorja, izrezane okoli startne številke; bočne črte na vratih | `js/deli/barve.js` |

Popravki po pregledu: `nalepke.hood.z` [1,24, 1,40] (možnosti 5, 6, 8, 11, 14, 16 niso več odrezane spodaj); nalepki 13 in 14 imata plasti na ločenih dvigih (ne migotata); `tests/novi-tovornjaki.test.js` spet primerja imena mest GASILCA s TITANOVIMI z izrecnim seznamom izjem. Imena možnosti v garaži so skupna (avtomobilska).

## Osvežitev na kodo iz #685 (B742, 24. 12. 2026, veja `garaza/titan-kabina-motor-c-2412`)

- Vsebina je nespremenjena: nagib kabine, motor pod njo, žaluzije, krilo in strešna zajemalka z nagnjeno kabino, na TITANU, CISTERNI, TITAN AVTOVOZU in KRILU VETRNICE.
- **`laneAhead` in ostalo čakanje na voznem pasu je izpuščeno.** Od K148 avto ob menjavi ne odpelje in ne pripelje; menjava najprej zapre vse odprto (`show` → `openShut`), zato nagnjena kabina ne more v odhod ali prihod.
- Karbonska servisna loputa (`hauba.hatch`, možnosti 9–12, 15, 16) ima temno sivo tkanje kot vse karbonske haube (odločitev 454 A; `tests/deli-hauba-karbon.test.js`), prej skoraj črno.
- **Servis, pranje in »Popravi« z nagnjeno kabino**: kabina se najprej spusti, šele nato steče delo. Prej je bila po servisu narisana zaprta, stanje pa je bilo še odprto; po pranju poškodovane kabine so se ob zapiranju vrnile stare udrtine (`js/garage3d.js` `tiltShut`, `js/garage.js` `doService` in `popravi`; drugih avtov se ne dotakne).
- **Test nagiba** (»the tap tips the cab«) je na obremenjenem stroju padel, ker je točko dotika poiskal, ko je bila kamera še na poti nazaj; do dotika je bila tam že ploščad dvigala. Kamera se zdaj najprej ustavi, iskanje in dotik sta v istem koraku. Nov razdelek 6 preveri poškodovano kabino, pranje in »Popravi«.
- Slike pred (#685) in potem: `docs/slike/titan-kabina-c/` (TITAN in CISTERNA, zaprta in nagnjena).

## Hiter drugi klik na kabino (B858, 25. 12. 2026, veja `garaza/titan-hiter-klik-2512`, odločitev `d14-kabina` A)

- Prvi klik dvigne kabino, kamera gre proti motorju. Med 0,2 in 0,4 s je bila na istem mestu zaslona polica: hiter drugi klik je odprl njen meni. Pozneje je bila tam spet kabina in jo je drugi klik zaprl.
- Do konca dviga (1,1 s) klik ali dotik do 40 px od prvega ne naredi nič (`js/garage.js` `onTap`, `tipAt`). Klik drugam dela takoj, na istem mestu pa takoj po koncu dviga. Velja za vozila z `look.cabTilt` (TITAN, CISTERNA, TITAN AVTOVOZ, KRILO VETRNICE); pri drugih avtih je vse kot prej.
- Test: `tests/browser/garaza-titan-klik.test.mjs` (miška in dotik). Slike po hitrem drugem dotiku: `docs/slike/titan-hiter-klik/` (pred, potem).

## Deli v meniju in okno vrat (K375, 25. 12. 2026, veja `garaza/titan-2512`)

- **Slika v meniju:** `js/menu-car.js` riše avto z deli iz garaže (`Render.garageCar(…, spec.stripe, spec.deli)`) in ga zgradi na novo, ko se deli spremenijo; ista sprememba kot pri KAZE RS. TITANOVI deli so v telesu (`K.deli`), dodatna plast (`oldMountFit`) ni potrebna. Meni v tej osnovi delov še ne pošilja (`car3d` v `js/menu.js`); to prinese meni kot garaža (#2354).
- **Okno vrat:** `vrata.win` je zdaj steklo vrat v črnem okvirju (prej `null`), zato se na TITANU, CISTERNI, TITAN AVTOVOZU in KRILU VETRNICE narišejo mreža (13, 14, 16) in lahko steklo z drsno loputo (11) ali zračnikom (15). Prej je bila možnost 14 (vrata z mrežo) enaka serijski.
- **Pregled slik:** vseh 30 elementov z vidno obliko po 16 možnosti: vse narisano in na svojem mestu. Serijski sliki sta po pričakovanju enaki `barva` 3 in `gume` 3.
- Test: `tests/browser/garaza-titan-meni.test.mjs`.
