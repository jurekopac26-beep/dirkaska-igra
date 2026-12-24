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

### Enako stanje kot na cilju (odločitev 4. 12.)
Avto v garaži je enako razbit in umazan kot na cilju dirke. Posnetek ima zato še blok `dirka` (`Render.stanjeOf` ob koncu dirke):
`{ k, blato, scr, udarci: [{ lx, lz, amt, top?, old?, sc? }] (do 96, po vrsti), lost, luc, okna, wl, roof, dmg, dz, cd, char? }` (`char`: saje razbitine ali požara, `[x, y, z, širjenje]`).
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

