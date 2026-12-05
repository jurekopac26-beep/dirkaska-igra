# Fizika vožnje: primerjalna igra in »Nov način vožnje«

Analiza fizike vožnje **primerjalne igre** (podobna rally igra s pogledom od zgoraj, izdana januarja 2026) in
iz nje izpeljano stikalo **Nastavitve → Nov način vožnje** (privzeto izklopljeno). Odločitev: kartica
`fizika-nova-0512`, možnost 1; jakost: kartica `fizika-1559-ok`, možnost 2 (srednja: 0,75 poti od današnjih številk
do prvotnega predloga). Po uporabnikovi prošnji 5. 12. so v stikalu za preizkus v igri **vse tri jakosti**:
**1 Blažji** (0,5 poti), **2 Srednji** (0,75 poti, predlog) in **3 Izrazit** (prvotni predlog). Izklopljeno stikalo
ne spremeni obstoječe fizike niti za bit; vključeno velja samo za igralčev avto v klasični fiziki (`Car.stepCS`),
tekmeci in trki ostanejo nespremenjeni.

## Viri in način

- **Posnetek** igranja primerjalne igre (549 s, 1280×720, 60 sličic/s): sličice 4 na sekundo na odsekih z ovinki,
  grebeni in drsenjem; hitrost je odčitana z merilnika na zaslonu (km/h) na vsake 0,25 s, pospeški so razlike
  odčitkov. Kot karoserije glede na smer gibanja je ocenjen s sličic (±10°).
- **Splošno javno znanje o fiziki rally vožnje**: krog trenja (vzdolžna in bočna sila si delita oprijem), prenos
  teže pri zaviranju (sprednji kolesi dobita oprijem, zadek ga izgubi in se zasuče: zaviranje v ovinek), popuščanje
  plina sredi ovinka (zadek stopi ven), plin poravna avto s štirikolesnim pogonom, na sipki podlagi je največji
  oprijem pri večjem kotu zdrsa kot na asfaltu, zato se tam vozi z zasukanim avtom.
- Posnetek je samo gradivo za meritve in ni v repozitoriju. Brez imen, znamk in podjetij.

Omejitve: pogled od zgoraj skrije čas v zraku in nagibe karoserije; merilnik kaže hitrost na 1 km/h, vzorčenje je
0,25 s, zato so pospeški na ±15 %. Zaviranja in pristanka za grebenom ni mogoče ločiti.

## Meritve s posnetka

| Odsek | Podlaga | Odčitki (km/h, korak 0,25 s) | Izmerjeno |
|---|---|---|---|
| leteči štart | makadam | 34, 44, 57, 66, 74, 84, 93, 102, 108, 117, 125, 133 | pospešek ~9–10 m/s² do 130 km/h |
| hiter ovinek | makadam | 130, 114, 117, 114, 116, 121, 118, 113 | karoserija 15–25° v ovinek, izguba ~15 %, hitro nazaj |
| zaviranje | moker makadam | 107, 91, 81, 76, 71, 63 | ~10 m/s² (~1 g) |
| serpentina | sneg | 61, 56, 48, 42, 32, 26, 27, 29, 30, 35, 40, 44, 48, 50 | zaviranje ~7,8 m/s² (~0,8 g), pospešek ~3,8 m/s², avto ves čas zasukan |
| ovinek | zasnežen asfalt | 61, 52, 42, 44, 50, 56, 60, 63, 68, 76 | kot ~30°, pospešek iz ovinka ~5,5 m/s² |
| serpentina | suh asfalt | 127, 110, 93, 79, 53, 35 | zaviranje ~20 m/s² (~2 g), avto se med zaviranjem zasuče v ovinek |
| serpentina | suh makadam | 73, 57, 46, 34, 32, 32, 36, 37, 35, 36, 38, 45 | ~11 m/s², nato ~1,5 s drsenja pri 32–38 km/h s kotom 45–60° |
| poligon | asfalt | 82, 70, 58, 49, 50, 53 | tesen obrat s sledmi gum; krogi na mestu s kotom ≥45° |
| greben | suh makadam | 135, 139, 141, 131, 106, 104, 108, 114, 119 | po grebenu −25 % hitrosti v 0,5 s, brez odboja in brez zasuka |
| pospeševanje | suh makadam | 82, 88, 95, 100, 105, 110, 117, 122, 128, 133 | ~6,3 m/s² |

## Primerjava po točkah

Naša klasična fizika (`stepCS` v `js/core.js`) je kinematično drsenje: iz krmila nastane želena kotna hitrost poti
`wD`, iz nje kot karoserije `aSS = tv · wD` (`tv` = `CSK.tv0 · (v/27,78)^tvE`, na sipki podlagi daljši za
`tvLoose`), ki mu sledi servo kota (`tIn`, `tOutK`, `rateN`, `rateB`); bočni pospešek omejuje elipsa
(`aL = CSK.aL · amax · g · oprijem podlage`).

Številke pri »Nov način« v točkah so **srednja jakost (2)**. Jakosti 1 in 3 nastaneta po istem pravilu: vrednost =
današnja + k · (prvotni predlog − današnja), k = 0,5 / 0,75 / 1 (tabeli `NNT` in `NNF` v `js/core.js`).

### 1. Oprijem in drsenje (zadek, sprednji del)

- **Primerjalna igra:** zadek stopi ven zgodaj in na vseh podlagah; koti 15–25° v hitrih ovinkih, 30° na
  zasneženem asfaltu, 45–60° v serpentinah na makadamu, drsenje se drži 1–2 s. Sprednji del vedno prime:
  podkrmiljenja (avto, ki rine naravnost) na posnetku ni. Drsenje stane malo hitrosti (hiter ovinek −15 %) in
  avto je takoj spet hiter.
- **Pri nas:** kot je mehko omejen s `CSK.ceil` = 0,66 rad (38°) in trdo s `CSASSIST.hard` (0,8–1,0 rad po
  pomoči); drsenje zavira z `CSK.scrub · a_n · tan(kot)` (0,6); izstop iz drsenja je hiter (`tOutK` 0,8); pogon
  deluje vzdolž karoserije, zato ga v smeri gibanja ostane `cos(kot)`. Kot nad ~40° je mogoč samo po trku.
- **Nov način:** `ceil` 0,8775 rad (50°), trda meja ×1,2625 (`NN.hardK`, največ `NN.hardMax` 1,2 rad: 58–69° po
  pomoči), kot pri istem ovinku ×1,15 (`tv0` 0,5175, `tvLo` 0,4025, `tvHi` 0,69), `scrub` 0,42, `tOutK` 1,0625
  (drsenje traja dlje), `tvLoose` 1,175 (na makadamu in snegu večji kot pri istem ovinku), pogon v smeri gibanja
  `cos(0,7 · kot)` (`NN.drvA`: zasukan avto pospešuje skoraj kot poravnan). Bočna meja `aL` ostane, da je hitrost
  v ovinku primerljiva s tekmeci.

### 2. Prenos teže

- **Primerjalna igra:** zaviranje v ovinek zasuče avto že pred temenom (asfaltna serpentina: bočno pri 79 km/h),
  popuščanje plina sredi ovinka poveča kot, plin iz ovinka avto poravna brez sunka. Nagiba in potapljanja nosu
  pogled od zgoraj ne pokaže.
- **Pri nas:** zavorni zasuk `CSP.bx` (0,09–0,16 rad po modelih) krat pritisk zavore; brez plina se avto v
  ovinku poravna (`CSP.coast` je pri vseh modelih negativen, −0,03 do −0,10 rad); sunek ob popuščanju plina
  (`CSP.liftP`) ima 6 od 11 modelov, in to šele v zelo obremenjenem ovinku (`liftA` 0,5 bočne meje).
- **Nov način:** zavorni zasuk ×1,675 (`NN.bxK`); brez plina zadek v ovinku stopi ven pri vseh avtih (`NN.coast`
  +0,026 rad namesto negativnega `CSP.coast`); sunek ob popuščanju plina za vse avte (`NN.liftAll` 0,075 rad,
  upada s `liftT`) že v lažjem ovinku (`liftA` 0,3875); plin poravna (`NN.thrK` ×1,375 pri modelih, ki jih plin
  poravnava).

### 3. Odziv krmila

- **Primerjalna igra:** avto se zasuče v ovinek v 1–2 sličicah po začetku zavoja (≤0,5 s do polnega kota), tudi
  pri 110–130 km/h; menjava smeri v zaporednih ovinkih je hitra in brez nihanja.
- **Pri nas:** `tIn` 0,15 s, hitrost kota `rateN` 1,6 rad/s (zaviranje `rateB` 2,3), zasuk karoserije do
  `rMax` 2,3 rad/s, krmilo doseže polni odklon v `stOn` 0,36 s (najvišja pomoč).
- **Nov način:** `tIn` 0,12 s, `rateN` 2,05, `rateB` 2,825, `rMax` 2,75 rad/s, `tRev` 0,105 s, krmilo ×0,85
  časa (`stOnK`). Največja kotna hitrost poti (`wMax`, `rMin`) ostane.

### 4. Zaviranje

- **Primerjalna igra:** suh asfalt ~2 g, makadam ~1,1 g, moker makadam ~1 g, sneg ~0,8 g; zaviranje vedno
  spremlja zasuk v ovinek.
- **Pri nas:** `CSK.brk · brakeG · (0,55 + 0,45 · oprijem zavor podlage) · vreme`: na ploskvi 1,68 g na asfaltu;
  makadam ima 92 % zavorne sile, kotalni upor sipke podlage pa doda ~0,2 g, zato je tam enako (1,7 g). Moker in
  zimski cestišče zmanjša `vreme` (`docs/dez-sneg.md`).
- **Nov način:** `brk` 0,695: asfalt 1,87 g, blizu izmerjenih ~2 g. **Ni preneseno:** primerjalna igra na suhem makadamu
  zavira s ~55 % asfaltne sile, pri nas s ~100 %. To bi dosegla strmejša odvisnost od podlage (`oprijem zavor`
  na potenco ~3,5 namesto `0,55 + 0,45 · …`), a tekmeci zavirajo po klasičnih številkah in bi igralec na makadamu
  moral zavirati skoraj dvakrat prej kot oni; zato ostane kot zdaj.

### 5. Skoki in pristanki

- **Primerjalna igra:** greben pri 140 km/h: −25 % hitrosti v 0,5 s, avto ostane poravnan, brez odboja in brez
  vrtenja; pristanek ne vrže avta s proge. Časa v zraku ni mogoče izmeriti.
- **Pri nas:** v zraku, ko `v² · ukrivljenost < −JUMP_G · 0,85`; pristanek odvzame do 13 % hitrosti (krat
  trdota pristanka), trd pristanek (`landV` 11 m/s) avto zamaje; zasuk v zraku upada z `airYawT` 0,25 s.
- **Nov način:** brez spremembe. Dokazi s posnetka so prešibki (zaviranje in pristanek se prekrivata), naše
  vrednosti so v izmerjenem razponu.

### 6. Podlage (asfalt, makadam, sneg)

- **Primerjalna igra:** podlaga spreminja predvsem velikost in trajanje drsenja ter zavore in pospešek, manj pa
  hitrost v ovinku: asfalt kratek, oster zasuk; makadam dolgo, široko drsenje; sneg počasno, zelo dolgo drsenje s
  stalnim vlekom (pospešek ~3,8 m/s² proti ~6,3 na makadamu).
- **Pri nas:** `CSSURF` (asfalt 1,0, makadam 0,8 bočno / 0,82 vlek, pesek 0,58, trava 0,66), sneg prek
  `trk.snowK` in `Car.wx`; kot drsenja na sipki podlagi raste s `tvLoose` 0,8.
- **Nov način:** tabele podlag ostanejo (hitrost in vlek kot zdaj), razliko naredi `tvLoose` 1,175 in višja meja
  kota: makadam in sneg dobita izrazito večji in daljši kot, asfalt ostane oster.

### 7. Občutek hitrosti

- **Primerjalna igra:** občutek daje predvsem slika: kamera se pri hitrosti odmakne, prah in sledi gum, hitro
  spreminjanje merilnika (30→130 km/h v ~3 s). To je grafika, ne fizika.
- **Pri nas:** samo kamera za avtom (pravilo), zato se kamera ne spreminja. Motor in največja hitrost ostaneta,
  da so časi primerljivi s tekmeci.
- **Nov način:** občutek hitrosti pride iz večjega kota karoserije in manjše izgube hitrosti med drsenjem
  (`scrub`, `NN.drvA`); motorja, največje hitrosti in vleka po podlagah ne spreminja (izmerjeni pospeški
  primerjalne igre, makadam ~6,3 in sneg ~3,8 m/s², so v razponu naših avtov).

## Izmerjeno pri nas: zdaj proti nov način

Ploskev (`tests/lib/handling.js`), model rally, najvišja pomoč; krogi z avtopilotom (`Core.aiControl`), en krog.

| Meritev | Zdaj | 1 Blažji | 2 Srednji | 3 Izrazit |
|---|---|---|---|---|
| serpentina s 100 km/h, asfalt: največji kot | 34° | 40° | 44° | 47° |
| serpentina, asfalt: kot nad 30° traja | 0,6 s | 2,2 s | 2,3 s | 2,3 s |
| serpentina, asfalt: 180° v / hitrost na izhodu | 2,72 s / 60 km/h | 2,66 s / 60 km/h | 2,63 s / 60 km/h | 2,61 s / 61 km/h |
| serpentina s 100 km/h, makadam: največji kot | 35° | 42° | 46° | 50° |
| serpentina, makadam: 180° v / hitrost na izhodu | 2,87 s / 43 km/h | 2,82 s / 42 km/h | 2,81 s / 41 km/h | 2,81 s / 41 km/h |
| polni odklon pri 110 km/h, asfalt / makadam: kot (ista pot) | 20° / 18° | 22° / 21° | 23° / 22° | 24° / 24° |
| zaviranje 120→60 km/h, asfalt | 1,68 g | 1,80 g | 1,87 g | 1,92 g |
| popuščanje plina v ovinku pri 90 km/h | kot se ne poveča | zadek +2° | zadek +4° | zadek +6° |
| krog Koli, privzeti letni čas: čas, največji kot | 52,7 s, 33° | 52,6 s, 37° | 52,6 s, 39° | 52,6 s, 41° |
| krog Koli, letni čas Zima: čas, največji kot, škoda | 61,2 s, 33°, 0 | 61,1 s, 38°, 0 | 62,1 s, 54°, 0 | 63,9 s, 55°, 18 % |
| krog Harju (makadam): čas, čas s kotom nad 25°, škoda | 90,0 s, 5 s, 0 | 90,2 s, 9 s, 1 % | 90,5 s, 11 s, 1 % | 91,0 s, 13 s, 24 % |
| krog Spa (asfalt): čas, največji kot | 154,4 s, 29° | 154,4 s, 32° | 154,5 s, 34° | 154,3 s, 35° |

Drugi modeli v asfaltni serpentini (največji kot zdaj → jakost 1 / 2 / 3): kaze 33° → 40° / 44° / 47°, pico
34° → 42° / 45° / 49°, formula 19° → 23° / 25° / 27°, truck 34° → 41° / 45° / 48°; čas skozi 180° enak ali malo
krajši. Avto se v nobeni meritvi ne zavrti.

Avtopilot novemu načinu ni prilagojen, zato krogi kažejo rezervo. Z letnim časom Zima (manjši oprijem,
`race.cold.gk` 0,7) avto na Koliju z jakostjo 1 ne zapusti cestišča, z jakostjo 2 gre enkrat za 1,1 s do 1,1 m čez
rob, brez škode, z jakostjo 3 avtopilot trikrat zapusti cesto (škoda 18 %). Na Harjuju je škoda z jakostma 1 in 2
1 % (zdaj 0), z jakostjo 3 pa 24 %. Zato ostaja predlog srednja jakost; vse tri so v stikalu, da jih uporabnik
preizkusi v igri.

## Kako deluje stikalo

- `S.novNacin` (0–3, privzeto 0: Izklop, 1 Blažji, 2 Srednji, 3 Izrazit; druga vrednost v shranjenih nastavitvah
  pomeni Izklop) → možnost dirke `novNacin` → samo igralčev avto dobi `Car.nn` (jakost 1–3; brez novega načina
  ključ ostane prazen kot pri vseh drugih avtih); fizika dirke je takrat klasična (`cs`), tekmeci vozijo kot
  doslej. V dirkah s prijatelji je izklopljeno.
- `stepCS`: `K = nn ? NNK[nn] : CSK`; `NNK[1..3]` so kopije `CSK` s parametri iz zgornjih točk (tabela `NNT`),
  množitelji po modelu in pomoči so v `NN[1..3]` (tabela `NNF`). Pot z izklopljenim stikalom uporablja iste
  predmete in iste izraze kot prej.
- Trki, stene, profil hitrosti proge in AI berejo `CSK` kot doslej.
- Rekordi, duhovi in šola vožnje se z vključenim stikalom hranijo pod ločenimi ključi, za vsako jakost svojim
  (`@nn1`, `@nn2`, `@nn3`), da se časi ne mešajo ne s klasično fiziko ne med jakostmi.
- Lestvice na spletu časov novega načina ne sprejmejo (ključev `@nn1`–`@nn3` ni v njihovi tabeli); medalje se
  merijo s klasičnimi časi.
- Testi: `tests/nov-nacin.test.js` (izklopljeno: dirka z možnostjo `novNacin: false` ali `0` je korak za korakom
  enaka dirki brez nje, `CSK` se ne spremeni, neveljavne vrednosti ne vklopijo ničesar; vsaka jakost: samo
  igralčev avto, večji in daljši kot, enak čas skozi ovinek, močnejše zavore, vsaka jakost drsi dlje in zavira
  močneje od prejšnje, številke jakosti 1 in 2 so po pravilu izpeljane iz jakosti 3; krog Koli v ±4 % klasičnega
  brez škode; z letnim časom Zima jakosti 1 in 2 brez škode, jakost 3 kot zapis s širšo mejo: do +12 % časa,
  škoda do 40 %; vrstica s štirimi gumbi v Nastavitvah in angleški prevod). Da je klasična fizika enaka kot pred
  stikalom, potrjujejo nespremenjene reference `tests/golden.test.js`.
