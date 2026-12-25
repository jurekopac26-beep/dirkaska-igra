# Garaža: podrobni modeli in poškodbe iz dirke

Skupna pogodba sej P52–P58 (dogovor: #1162). Spremembe pogodbe samo po dogovoru tam.

## Na kratko
- Podrobni modeli so **samo v garaži** (`garaza.html`, `js/garage3d.js`). Dirka, `js/cars/*.js` in proračun dirke (`tests/golden/perf.json`) ostanejo nespremenjeni; `js/render.js` le zapiše stanje avta na cilju (`stanjeOf`) in ga v garaži ponovi (`garageState`).
- Avto v garaži je **enako razbit in umazan kot na cilju** (spodaj, »Enako stanje«).
- Avto dobi datoteko `js/garaza-detajl/<id>.js` in **vrstico v `js/garaza-detajl/seznam.js`** (po abecedi). Brez vrstice se datoteka ne naloži in avto ostane kot doslej.
- Osnova (`js/garaza-detajl/osnova.js`) datoteko naloži šele, ko avto pride v garažo, model doda na obstoječi avto in na njem pokaže škodo.
- Vzorec za prepis: `js/garaza-detajl/kolibri.js`.

## Datoteka avta
```js
window.GarazaDetajl = window.GarazaDetajl || {};
GarazaDetajl['<id>'] = function (THREE, ctx) { … return THREE.Object3D; };
```
- `ctx = { car, skoda, stanje, kakovost }`: `car` definicija avta, `skoda` surov posnetek škode ali `null`, `stanje` isto v obliki za branje (spodaj, »Kako avto doda prikaz škode«), `kakovost` `'visoka'` ali `'nizka'`.
- Vrnjeni objekt je v koordinatah avta: **x naprej, y gor, levo je −z**, tla y = 0. Mere beri iz `ctx.car` (definicija, kot jo pozna jedro: `a`, `b` osi od težišča, `rw` polmer kolesa, `wid` širina, `len` dolžina), ne ugibaj.
- Vsebina: notranjost (sedeži, volan, armatura), motor ali prtljažnik, zavorni diski in čeljusti, platišča, luči, izpuh, reže med ploščami. **Brez logotipov, napisov in znamk.** Vse po virih (`docs/realizem.md`).
- Barve: nobene črne ali zelo temne; gume in notranjost temno sive.
- Cilj na avto (#1162, komentar 7387739068): privzeta raven `visoka` do ~120 dodatnih klicev risanja in ~400 tisoč oglišč, `nizka` do ~60 in ~150 tisoč. Kose z istim materialom združi: `GarazaOsnova.gradnik(THREE)`.
- Obvezno: zaobljeni paneli, pravi profili platišč, prezračeni diski, notranjost s pasovi in stikali, motorni prostor, rešetke, luči z odsevniki in lečami, tesnila, brisalci, ogledala, izpuh, vzmetenje.

## Oznake delov
- `mesh.userData.cona`: `'spredaj' | 'zadaj' | 'levo' | 'desno' | 'streha'` – del se udre s to cono.
- `mesh.userData.del` (neobvezno): del izgine, če je v `skoda.lost`.
  - plošče: `odbijac-spredaj`, `odbijac-zadaj`, `pokrov-motorja`, `pokrov-prtljaznika`, `blatnik-levo|desno`, `bok-levo|desno`, `vrata-levo|desno`, `ogledalo-levo|desno`, `spojler`
  - kolesa: `kolo-0` … `kolo-3` (spredaj levo, spredaj desno, zadaj levo, zadaj desno); ti deli se pripnejo ob kolo in se ne udirajo
  - steklo: `steklo-spredaj|zadaj|levo|desno`; luči: `luc-spredaj-levo|desno`, `luc-zadaj-levo|desno`
- Kar je **pod** ploščo (motor pod pokrovom, sedeži za vrati), naj nima `del` te plošče: vidi se prav takrat, ko plošča manjka.

## Posnetek škode
`{ dmg: 0..1, cona: { spredaj, zadaj, levo, desno, streha } 0..1, lost: [imena delov], kolesa: [4× true, če je kolo odtrgano], praske: 0..1 }`

- Shrani ga `js/game.js` ob koncu karierne dirke za avto, ki ga je vozil igralec: `career.skoda[<id>]` v obstoječi shrambi kariere. Nepopravljena škoda se sešteva (največja vrednost cone, unija delov).
- V garaži ga bere `js/garage.js` (`spec.skoda`); servis »Karoserija« ali gumb »Popravi« ga izbriše.
- Zrcalo samo za videz (24. 12.): `localStorage['tdgp-skoda'] = { <id>: zapis }`. Igra ga zapiše po vsaki končani dirki (cilj, odstop ali KONEC IGRE; enkrat na dirko; ne v spletu, izzivu in šoli) za vsak avto, tudi nekupljen ali najet; za lasten avto kariere je kopija `career.skoda[<id>]`. Garaža iz njega nariše nekupljene avte (način igre) in vse avte poskusnih profilov; »Popravi« in »Pranje« sta tam brezplačna. Na lastništvo, denar, kariero in vožnjo ne vpliva. Shrani se tudi najrahlejši udarec ali praska.
- Meni kot garaža (24. 12.): povsod, kjer meni nariše igralčev avto (dvorišče novega menija `js/menu-car.js`, slika `carPic` → `Render.carShot`, zaslon avtov `Render.setShowCar`), je to avto iz garaže: barva, številka, deli (`deliOf`), črte (`stripeOf`) in zapis zadnje dirke (`skodaKaze`), narisan z `Render.garageQuiet` (kot `garageState`, brez delcev). Ključ avta na dvorišču in predpomnilnika slik vsebuje vse to, zato se po vrnitvi iz garaže avto zgradi znova. Izjeme: pripravljene slike šestih avtov (`HAS_CAR_IMG`) in sličice na zemljevidu (`js/newmap.js`) kažejo samo barvo.
- Ista garaža povsod (24. 12.): poskusni profili garaže (Začetnik, Polna igra, Veteran) shranijo avte samo v `apex-garage`, ne v kariero. Meni in dirka jih zato bereta od tam (`js/game.js` `maketaLoad`, `vidCar`): barva, številka, deli in črte avta, ki ga ima profil v lasti; drugače velja kariera. Na dirki so deli takega profila **samo videz** (`playerVidez` v `js/core.js`): učinke dajejo samo deli prave garaže, v kariero se nič ne zapiše. Zunaj kariere avto začne dirko z udrtinami in umazanijo iz `tdgp-skoda` (`skodaVozi`), brez vpliva na vožnjo in poškodbe.
- Barva poskusnega (nekupljenega) avta (25. 12., odločitev A na `meni-poskusni-avto`): v garaži izbrana barva velja v meniju, dirki, spletu (`colOf`) in misijah z avtom igre (`misOpts`), tudi v karieri. Oznaka `izb` v `career.garage.cars[<id>]` pove, da jo je izbral igralec, zato se shrani tudi tovarniška barva. Avto brez izbire ostane v barvi igre (`S.color`); deli, črte in številka nekupljenega avta se ne prenesejo.

### Enako stanje kot na cilju (odločitev 4. 12.)
Avto v garaži je enako razbit in umazan kot na cilju dirke. Posnetek ima zato še blok `dirka` (`Render.stanjeOf` ob koncu dirke):
`{ k, blato, scr, udarci: [{ lx, lz, amt, top?, old?, sc? }] (do 96, po vrsti), red?: [[koliko udarcev prej, del, biti]], lost, luc, okna, wl, roof, dmg, dz, cd, char? }` (`red`: kdaj med udarci se je del razmajal ali se je streha vdala, `#streha`; brez njega vse po zadnjem udarcu; krilni deli avtov z aerodinamiko samo po njem, ker imajo v dirki svoje cone; `char`: saje razbitine ali požara, `[x, y, z, širjenje]`).
- Garaža (`Render.garageState`) na avtu ponovi iste udarce (`applyDent`), iste izgubljene dele, kolesa, steklo in luči; umazanija, blato in praske so iste vrednosti kot na cilju. Prikaz je tedaj vedno poln (način `dirka`), ne glede na `?skoda`.
- Nepopravljeno: udarci prejšnje dirke ostanejo in se dodajo novi; popravilo v boksu jih izbriše. Umazanija je vedno tista z zadnjega cilja.
- **Popravi** / »Karoserija« pusti umazanijo (`GarazaOsnova.popravljeno`), **Pranje** pusti škodo (`GarazaOsnova.oprano`); oboje izbriše posnetek.
- Dirka se ne spremeni: `js/render.js` udarce samo zapiše (`udLog`). Približek: pri novem načinu razbijanja (`xOn`) garaža udrtine ponovi s starim `applyDent` (isti kraji in moč, oblika malo drugačna).
- Prikaz je splošen (`GarazaOsnova.uporabi`): udrtine po conah na osnovnem in podrobnem modelu, skriti izgubljeni deli in kolesa, praske, razpoke stekla. Datoteki avta za škodo ni treba narediti nič razen oznak.

## Kako avto doda prikaz škode

![Dirka s trkom in isti avto v garaži](slike/garaza-detajl/trk-dirka-garaza.webp)
Skupni del (PR #1868) prenese stanje s cilja dirke v garažo za **vsak** avto, tudi brez kariere; ostane do »Popravi«, servisa ali pranja (brez ponastavitve ob ponovnem odprtju garaže). Osnovni model se ponovi sam. Datoteka avta doda samo svoje:
1. **Oznake** (dovolj za večino): `userData.cona` na vsakem kosu (udre se s cono), `userData.del` na kosih, ki z delom odpadejo (»Oznake delov«). Osnova jih udre in skrije sama.
2. **Stanje za branje**: `ctx.stanje` ali `GarazaOsnova.stanje(ctx.skoda)`:
   `{ cel, dmg, cona: { spredaj, zadaj, levo, desno, streha }, deli: [imena], manjka(ime), kolesa: [4× bool], praske, umazanija, blato, saje, streha, udarci: [{ lx, lz, amt, streha }] }` (vse 0..1; `lx` naprej, `lz` desno od sredine avta, v metrih; kopija, ne spreminjaj posnetka).
3. **Lasten prikaz** (neobvezno, npr. počena armatura, viseč izpuh): na vrnjeni objekt daj `userData.skoda = function (stanje) { … }`. Osnova jo pokliče po nalaganju in ob vsaki spremembi (Popravi, pranje, servis; takrat `stanje.cel === true`), zato mora znati prikaz tudi vrniti v celo stanje.
```js
const G = B.konec();
G.userData.skoda = (st) => { razpoka.visible = st.cona.spredaj > 0.5; izpuh.rotation.z = st.manjka('odbijac-zadaj') ? 0.2 : 0; };
return G;
```
- Samo prikaz: datoteka avta ne piše v shrambo, ne spreminja `ctx.skoda` in ne kliče `Render.garageState`. Fizika vožnje in model trkov ostaneta.
- Preverjeno z dirko s trkom (`tests/browser/garaza-skoda-brez.test.mjs`): karoserija garaže se od tiste na cilju razlikuje za manj kot 2 cm, luči, stekla, deli, kolesa, praske, umazanija in saje so enaki.
- Dva zapisa škode, nikoli oba hkrati: natančno stanje `skoda.dirka` ima prednost; `wreck` (#1766, prenos v naslednjo dirko) garaža nariše samo na sličicah in pri starejši shrambi brez `dirka`. »Popravi«, servis karoserije in barvanje počistijo oba. Najrahlejši dotik (jakost pod 0,0005) se zapiše kot 0,001: v dirki naredi udrtino 3,5 cm, zaokrožen na 0 pa je v garaži manjkal.
- Vsi avti (22. 12., brskalnik): pri vseh 59 avtih iz garaže so udrtine, luči, stekla, odpadli deli, praske in umazanija vidni. Popravljeno: udrtine so šle v skupno karoserijo modela, zato je bil udrt tudi nov avto istega modela (`garageState` ima zdaj svojo kopijo). Pri devetih avtih stare gradnje (KAZE, VORTEX, STREGA, RALLY, FORMULA, LM, EV, MUSCLE, TRUCK) kolo ne odpade: tudi v dirki ne (`v.kit`). 12 prometnih modelov (`p…`) v garaži ni. Tudi starejši zapis `wreck` se nariše pri vseh 59. Slika (levo cel, desno po dirki): `docs/slike/garaza-detajl/vsi-avti-skoda.webp`.

## Gradnik
```js
const B = GarazaOsnova.gradnik(THREE);
const jeklo = B.mat('jeklo', 0x8a8f96, { sijaj: 60 });
B.kvader(jeklo, 'spredaj', null, x, y, z, sx, sy, sz);
B.valj(jeklo, null, 'kolo-0', x, y, z, polmer, debelina);   // os prečno; 'x' vzdolžno, 'y' pokonci
return B.konec();   // ena mreža na (material, cona, del)
```

## Preizkus
`node tests/browser/garaza-detajl.test.mjs` (tudi: vsak id v seznamu ima datoteko in obratno; meje klicev in oglišč). Ogled škode brez dirke: `garaza.html?skoda=a|b|c` izbere način prikaza.

## Prikaz škode: izbrana možnost C (Matej 9. 12.)

Slika zdaj in potem: `docs/slike/garaza-detajl/moznosti-skode.webp`. Način: `GarazaOsnova.nacin` ali `?skoda=a|b|c`.

- **A** `udrtine`: samo udrtine in praske po conah.
- **B** `deli`: A + skriti izgubljeni deli in odtrgana kolesa; skozi odprtine se vidi podrobni model.
- **C** `steklo` (izbrano, privzeto): B + razpoke na steklih (»udrtine, manjkajoči deli in razpoke stekla«).

Znano: steklo osnovnega modela je ena mreža, zato se izgubljeno steklo v B ne skrije (v C dobi razpoke). Gumb »Popravi« pokliče obstoječi servis karoserije (cena po stanju karoserije).


## Vrata in šipe (24. 12. 2026)
V garaži se s klikom odprejo in spet zaprejo vsa vrata in vse šipe, ki se odprejo tudi v resnici. Koda: `js/garage-odpiranje.js` (popis, šipe zunaj vrat, navidezna vrata, izrez) in majhni kavlji v `js/garage3d.js` (`OPEN_KEY`, `partAt`, `hinged`, `winOf`, `winSet`, `winTap`, `odpMesh`, `odpHit`). Samo garaža: dirka datoteke ne naloži, modeli (`js/cars/`) in `js/render.js` so nespremenjeni; dokler je vse zaprto, ni novih klicev risanja, in nič se ne računa v vsaki sličici. Preizkus: `node tests/garage-odpiranje.test.js` (z `--tabela` izpiše spodnjo tabelo).

- **Vrata**: klik na vrata jih zavrti okoli tečaja na sprednjem robu (prtljažna in zadnja na zgornjem); zadaj se vidi notranja stran dela. Zadnja stranska vrata s svojim razponom (`door2L`, `door2R`: predsednik, skobec, medved, kozorog) se zdaj odprejo; pri zlatici in mrmotu so cel kos lupine (navidezna vrata, podatki `VOZ` v `js/garage-odpiranje.js`); z aero kompletom s pragovi (2, 3, 5, 6, 7) prag seka rob vrat, zato jih garaža izreže kot spodaj. Vrata, ki jih trgovina za to vozilo nima (prtljažna pri kozorogu, medvedu, mrožu, turu, vranu), se ob dotiku vseeno odprejo, brez menija in brez napisa »tega dela nima«.
- **Izrez samo v garaži** (»(izrez)« in »(drsna)« v tabeli): kjer so zadnja stranska vrata na modelu samo šiv na lupini (merjasec, tur, mrozdirka, prometna vozila) ali pa so sprednja in zadnja en del (vran, los4x4), garaža ob prvem odprtju enkrat razreže trikotnike, ki jih seka rob vrat (tudi lok kolesa). Dokler so rezana vrata odprta ali njihova šipa spuščena, se kosi rišejo v eni dodatni mreži (`odpMesh`, največ 2 klica risanja s senco); ko je vse zaprto, je mreža odstranjena in lupina natanko takšna kot prej. Drsna vrata (superkombi, nosorogmt, pdruzinski) gredo 11 cm ven in nazaj vzdolž vozila. Model vozila, dirka in golden se ne spremenijo.
- **Šipe**: klik na šipo. Stranske v vratih (`DL`, `DR`, `D2L`, `D2R`) se spustijo v vrata; trikotne in zadnje bočne (`TL`, `TR`, `SL`, `SR`) se odklopijo (tečaj spredaj, zadnji rob ~6 cm navzven); zadnja šipa v prtljažnih vratih (`R`, stolpec »Z vrati«) se odpre z vrati, tudi pri bočno obešenih zadnjih vratih (medved, vran, los4x4 in prometni pterenec): steklo je vdelano v vrata (vran zaprt in odprt: `docs/slike/vrata-sipe-2-2412/vran-zadnja-vrata.webp`). Imena so enaka kot v popisu šip za trke (`sipe`).
- **Ostane zaprto, kot v resnici**: vetrobransko steklo (`W`), vlepljeno zadnje steklo (`R` v stolpcu »Šipe zaprte«, `R2`), steklena streha, ozki trakovi (`T`) in bok vetrobrana pri odprtih avtih (`bok`).
- **Škoda in deli**: razbita šipa se ne premika, odtrgana vrata se ne odprejo; zamenjana vrata, zatemnitev, barva in nalepke se premikajo z delom.
- **Razlogi v tabeli**: `[stara]` karoserija iz enega kosa brez delov (nič se ne odpre); `[odprt]` odprto vozilo brez stranskih vrat; `[ne]` vrata zaboja so samo narisana. »bočne (ni)«: vozilo nima bočnih šip.
- Vozila iz prometa garaža ne kaže (popis je tu zaradi preizkusa).
- **Lastovka** (avtobus, 12 m): vstop spredaj desno ima dve stekleni krili (»sprednje krilo«, »zadnje krilo«); vsako se odpre s svojim dotikom, tečaj je na zunanjem robu odprtine, steklo gre s krilom. Stranske šipe se odklopijo na zgornjem robu, voznikova se spusti, vetrobransko in zadnje steklo sta vlepljeni. Trije prtljažni prostori na vsakem boku in pokrov motorja zadaj se dvignejo na zgornjem robu, vsak s svojim dotikom, drugi dotik jih zapre; za njimi so kovčki in motor. Vse je izrezano samo v garaži (`plosce` v `VOZ`), v merilu, v katerem garaža avtobus kaže (`Render.garageK`). Za voznikom je notranjost modela.
- **Gasilec**: sedem rolet nadgradnje (tri na vsaki strani, ena zadaj) se ob dotiku dvigne vsaka posebej, z drugim dotikom se spusti; za njimi so police z opremo. Spodnje omare (dve na vsaki strani) se odprejo na spodnjem robu do vodoravne stopnice. Slike prej in potem (vse odprto) za obe vozili: `docs/slike/vrata-lastovka-gasilec-2412/`.

### Stare karoserije brez kita (24. 12. 2026)
Karoserije iz enega kosa (`[stara]` v spodnji tabeli, ki je izpis preizkusa in ostane tak) se v garaži zdaj odprejo z izrezom. Koda: `js/garage-odpiranje-stare.js` (`GarStare`: okvirji vrat, izrez, notranjost, motorni prostor) in kavlji v `js/garage3d.js` (`stareVd`, `stareLid`, `partAt`, `partGuess`, `winOf`, `odpHit`, `LID_OLD.formula`). Izrez se zgradi ob prvem odprtju; zaprto stanje je bitno enako (preizkus primerja položaje in normale), dirka datoteke ne naloži, `js/cars/` in `js/render.js` sta nespremenjena. Ker je za vrati lupina prazna, garaža ob odprtju doda preprosto notranjost (tla, sedeža, armatura, volan, obloga) in pod pokrovom motor (pri električnem korito).

| Vozilo | Vrata | Pokrov | Šipe |
|---|---|---|---|
| kaze, rally, muscle | leva in desna (izrez, notranjost) | pokrov motorja spredaj (izrez, motor) | šipi vrat se spustita |
| ev, truck | leva in desna (izrez, notranjost) | sprednji pokrov, zgrajen posebej (`loftBonnet`, brez izreza) | šipi vrat se spustita |
| lm | boka kupole (izrez, približek) | pokrov motorja zadaj (kot prej) | šipi vrat se spustita |
| formula | nima vrat | obloga motorja se dvigne | nima stranskih šip |
| vortex, pico, strega, p206 | v garaži se rišejo s kitom: vrata delujejo že prej | pokrov deluje že prej | po zgornji tabeli |
| kamen | vrata zaboja ostanejo `[ne]` (zadnja stena je del razpona lupine) | – | – |

Klici risanja z vsem odprtim (kader avta): +6 pri kaze, rally in muscle, okoli +36 pri ev in +59 pri truck (večino doda zgrajeni motorni prostor), +9 pri formuli, +29 pri lm (večino doda že prej dvignjeni pokrov z motorjem). V dirki izgubljen pokrov se ne odpre (tako kot `loftBonnet`), vrata teh vozil se v dirki ne odtrgajo; pri umazanem ali poškodovanem avtu se plošča iz dirke odpre skupaj s pokrovom. Preizkusa: `tests/garage-odpiranje-stare.test.js`, `tests/browser/garage-odpiranje-stare.test.mjs`.

![kaze](slike/vrata-stare-2412/kaze.webp) ![rally](slike/vrata-stare-2412/rally.webp) ![muscle](slike/vrata-stare-2412/muscle.webp) ![ev](slike/vrata-stare-2412/ev.webp) ![truck](slike/vrata-stare-2412/truck.webp) ![lm](slike/vrata-stare-2412/lm.webp) ![formula](slike/vrata-stare-2412/formula.webp)

| Vozilo | Vrata se odprejo | Vrata zaprta [razlog] | Šipe: spust | Šipe: odklop | Z vrati | Šipe zaprte |
|---|---|---|---|---|---|---|
| kaze | – | vsa [stara] | – | – | – | – |
| vortex (upokojen) | – | vsa [stara] | – | – | – | – |
| pico (upokojen) | – | vsa [stara] | – | – | – | – |
| strega (upokojen) | – | vsa [stara] | – | – | – | – |
| rally | – | vsa [stara] | – | – | – | – |
| p206 (upokojen) | – | vsa [stara] | – | – | – | – |
| formula | – | vsa [stara] | – | – | – | – |
| lm | – | vsa [stara] | – | – | – | – |
| muscle | – | vsa [stara] | – | – | – | – |
| ev | – | vsa [stara] | – | – | – | – |
| truck | – | vsa [stara] | – | – | – | – |
| miska | leva, desna, prtljažna | – | DL DR | SL SR | – | W R |
| kolibri | leva, desna, prtljažna | – | DL DR | SL SR | R | W |
| raketa | leva, desna, prtljažna | – | DL DR | SL SR | R | W T |
| jezek | leva, desna, prtljažna | – | DL DR | SL SR | R | W R2 streha |
| sokol | leva, desna, prtljažna | – | DL DR | SL SR | R | W streha |
| panter | leva, desna, prtljažna | – | DL DR | SL SR | – | W R |
| jelen | leva, desna, prtljažna | – | DL DR | SL SR | R | W T |
| lisica | leva, desna, prtljažna | – | – | – | – | W bočne (ni) |
| perun | leva, desna, prtljažna | – | DL DR | – | – | W R streha |
| skorpijon | leva, desna, prtljažna | – | DL DR | TL SL TR SR | – | R streha |
| modras | leva, desna, prtljažna | – | DL DR | SL SR | R | W R2 streha |
| jastreb | leva, desna, prtljažna | – | DL DR | SL SR | R | W |
| gad | leva, desna, prtljažna | – | – | – | – | W bočne (ni) |
| blisk | – | stranska [odprt] | – | – | – | W bok |
| lev | leva, desna, prtljažna | – | DL DR | SL SR | R | W |
| zmaj | leva, desna, prtljažna | – | DL DR | SL SR | – | W R |
| pescenjak | – | stranska [odprt] | – | – | – | W bočne (ni) |
| medved | leva, desna, zadnja leva (novo), zadnja desna (novo), zadnja | – | DL DR D2L D2R | SL SR | R | W |
| hrosc | leva, desna | – | DL DR | TL SL TR SR | – | W R streha |
| gozdar | leva, desna, zadnja | – | DL DR | – | – | W R |
| kozorog | leva, desna, zadnja leva (novo), zadnja desna (novo), prtljažna | – | DL DR D2L D2R | – | – | W R streha |
| tiger | leva, desna, prtljažna | – | DL DR | SL SR | – | W R |
| tornado | leva, desna, prtljažna | – | DL DR | SL SR | – | W R |
| strelica | – | stranska [odprt] | – | – | – | W bok |
| mravlja | – | stranska [odprt] | – | – | – | bočne (ni) |
| bizon | – | stranska [odprt] | – | – | – | W bok |
| titan | leva, desna | – | DL DR | – | – | W R |
| kamen | leva, desna | vrata zaboja [ne] | DL DR | – | – | W |
| superkombi | leva, desna, zadnja leva (drsna), zadnja desna (drsna), prtljažna | – | DL DR D2L D2R | TL TR | R | W |
| predsednik | leva, desna, zadnja leva (novo), zadnja desna (novo), prtljažna | – | DL DR D2L D2R | SL SR | – | W R |
| goljat | leva, desna, zadnja | – | – | – | – | W R bočne (ni) |
| levs | leva, desna, prtljažna | – | DL DR | SL SR | R | W |
| levk | leva, desna, prtljažna | – | – | – | – | W bočne (ni) |
| osa | leva, desna, prtljažna | – | DL DR | TL SL TR SR | R | W |
| sakal | leva, desna, prtljažna | – | DL DR | SL SR | – | W R streha |
| gams | leva, desna, prtljažna | – | DL DR | SL SR | R | W T |
| orel | leva, desna, prtljažna | – | DL DR | SL SR | – | W R streha |
| merjasec | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | – | – | W R T |
| kuna | leva, desna, prtljažna | – | DL DR | TL SL TR SR | R | W |
| ris | leva, desna, prtljažna | – | DL DR | SL SR | – | W R T |
| vidra | leva, desna, prtljažna | – | DL DR | SL SR | – | W R streha |
| tur | leva, desna, zadnja leva (izrez), zadnja desna (izrez), zadnja | – | DL DR D2L D2R | – | – | W R T |
| vran | leva, desna, zadnja leva (izrez), zadnja desna (izrez), zadnja | – | DL DR D2L D2R | SL SR | R | W R2 |
| cisterna | leva, desna | – | DL DR | – | – | W R |
| zrcalni | leva, desna | – | DL DR | – | – | W |
| kondor | leva, desna, prtljažna | – | DL DR | SL SR | – | W R streha T |
| avtovoz | leva, desna | – | DL DR | – | – | W R |
| vetrnica | leva, desna | – | DL DR | – | – | W R |
| hrast | leva, desna | – | DL DR | – | – | W |
| lastovka | sprednje krilo desno (izrez), zadnje krilo desno (izrez), prtljažni prostor 1 leva, prtljažni prostor 2 leva, prtljažni prostor 3 leva, prtljažni prostor 1 desna, prtljažni prostor 2 desna, prtljažni prostor 3 desna, pokrov motorja | – | VL | S1L S2L S3L S4L S5L S6L S7L S1R S2R S3R S4R S5R S6R S7R | vratna krila | W R |
| gasilec | leva, desna, roleta 1 leva, roleta 2 leva, roleta 3 leva, roleta 1 desna, roleta 2 desna, roleta 3 desna, spodnja omara 1 leva, spodnja omara 2 leva, spodnja omara 1 desna, spodnja omara 2 desna, roleta zadnja | – | DL DR | – | – | W |
| zlatica | leva, desna, zadnja leva (novo), zadnja desna (novo), prtljažna | – | DL DR D2L D2R | SL SR | R | W |
| mrmot | leva, desna, zadnja leva (novo), zadnja desna (novo), prtljažna | – | DL DR D2L D2R | SL SR | – | W R |
| skobec | leva, desna, zadnja leva (novo), zadnja desna (novo), prtljažna | – | DL DR D2L D2R | – | – | W R |
| mrozdirka | leva, desna, zadnja leva (izrez), zadnja desna (izrez), zadnja | – | DL DR D2L D2R | TL TR | – | W R |
| sovadirka | leva, desna, prtljažna | – | – | – | – | W bok |
| hudournik | – | stranska [odprt] | – | – | – | bočne (ni) |
| srsen | – | stranska [odprt] | – | – | – | bočne (ni) |
| los4x4 | leva, desna, zadnja leva (izrez), zadnja desna (izrez), zadnja | – | DL DR D2L D2R | SL SR | R | W R2 |
| mamut | leva, desna, zadnja | – | DL DR | SL SR | R | W |
| nosorogmt | leva, desna, zadnja leva (drsna), zadnja desna (drsna), zadnja | – | DL DR | – | R | W R2 |
| slonmt | leva, desna, zadnja | – | DL DR | – | – | W R |
| pmestni (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pobli (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pkompaktnix (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pdruzinski (promet) | leva, desna, zadnja leva (drsna), zadnja desna (drsna), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pkompaktni (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pmalix (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | SL SR | R | W T |
| postri (promet) | leva, desna, prtljažna | – | DL DR | SL SR | R | W |
| pkupex (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pterenec (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pokrogli (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W |
| pelektricni (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | R | W R2 streha |
| plimuzina (promet) | leva, desna, zadnja leva (izrez), zadnja desna (izrez), prtljažna | – | DL DR D2L D2R | TL SL TR SR | – | W R |

## Notranjost samo za garažo (24. 12. 2026)
Pet vozil ima za vrati prazno lupino: **nosorogmt, slonmt, los4x4, mrozdirka, mamut**. Ob prvem odprtju vrat jim garaža zgradi notranjost kot **eno dodatno mrežo na vozilo** (`GarOdp.NOTR` in `GarOdp.notr` v `js/garage-odpiranje.js`, kavelj `notrMesh` v `js/garage3d.js`, klican iz `hinged` tako kot `odpMesh`). Dirka, `js/cars/` in `js/render.js` so nespremenjeni.

- **Kaj dobi vozilo**: tla s predpražniki, armatura z dvema urama in stikali (los4x4 celo armaturo, mrozdirka zaslon in sredinsko konzolo), volan na drogu, stranske opore sedežev (dirkalni sedež z oporo za čelado pri vozilih z voznikom na sredini, zadnja klop pri los4x4 in mrozdirka), obloga vsakih vrat (vložek, naslon za roko, žep, ročaj).
- **Obloga vrat** pripada svojim vratom in se vrti ali drsi z njimi (ista preslikava kot vrata); ostalo miruje.
- **Cena**: 494 do 838 trikotnikov in en klic risanja več, samo dokler so odprta katera vrata ali zadnja vrata (prtljažnik); mreža ne meče sence in ni klikljiva. Ko so vsa vrata zaprta, mreže ni in zaprto stanje je enako kot prej.
- **Omare gasilca** (`GarOdp.NOTR.gasilec`): police, zvite cevi, zaboji, orodje in zadaj priključki črpalke, v spodnjih omarah zaboji in orodje; 1726 trikotnikov (meja 1750) v isti eni dodatni mreži, samo dokler je odprta katera roleta ali omara.
- **Prtljaga in motor lastovke** (`GarOdp.NOTR.lastovka`): kovčki v šestih prtljažnih prostorih, motor za zadnjim pokrovom in notranje strani pokrovov; 728 trikotnikov, isto pravilo.
- **Pasovi in črte na boku**: kar je v isti ravnini kot izrezana lupina, gre ob odprtju v isti mesh (`plosceCut`), zato se rdeče-bele črtice na pasu gasilca ob odprtih roletah ne pokažejo več.
- **Oblika** je verjetna za vrsto vozila (pošastni tovornjak, terenec, dirkalnik), brez znamk in napisov; barve so temno sive, nobena ni črna.
- Podatki so mere v koordinatah modela (tla, armatura, volan, sedeži, notranja stran vrat); če se model spremeni, se popravijo v `NOTR`. Preizkus: `tests/garage-odpiranje.test.js`, `tests/browser/garage-odpiranje.test.mjs` (točka 4). Slike prej in potem: `docs/slike/notranjost-pet-2412/`.
