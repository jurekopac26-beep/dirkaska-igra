# Garaža: podrobni modeli in poškodbe iz dirke

Skupna pogodba sej P52–P58 (dogovor: #1162). Spremembe pogodbe samo po dogovoru tam.

## Na kratko
- Podrobni modeli so **samo v garaži** (`garaza.html`, `js/garage3d.js`). Dirka, `js/cars/*.js`, `js/render.js` in proračun dirke (`tests/golden/perf.json`) ostanejo nespremenjeni.
- Avto dobi datoteko `js/garaza-detajl/<id>.js` in **vrstico v `js/garaza-detajl/seznam.js`** (po abecedi). Brez vrstice se datoteka ne naloži in avto ostane kot doslej.
- Osnova (`js/garaza-detajl/osnova.js`) datoteko naloži šele, ko avto pride v garažo, model doda na obstoječi avto in na njem pokaže škodo.
- Vzorec za prepis: `js/garaza-detajl/kolibri.js`.

## Datoteka avta
```js
window.GarazaDetajl = window.GarazaDetajl || {};
GarazaDetajl['<id>'] = function (THREE, ctx) { … return THREE.Object3D; };
```
- `ctx = { car, skoda, kakovost }`: `car` definicija avta, `skoda` posnetek škode ali `null`, `kakovost` `'visoka'` ali `'nizka'`.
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
- **Notranjost** (motorni prostor, hladilniki, akumulator, podvozje): med `B.notr(true)` in `B.notr(false)`. Riše se le, ko je plošča odprta ali kak del oz. kolo manjka; zaprt avto ima manj klicev risanja (odločitev 4. 12., #1530). Kabina ni notranjost: vidi se skozi stekla.

## Posnetek škode
`{ dmg: 0..1, cona: { spredaj, zadaj, levo, desno, streha } 0..1, lost: [imena delov], kolesa: [4× true, če je kolo odtrgano], praske: 0..1 }`

- Shrani ga `js/game.js` ob koncu karierne dirke za avto, ki ga je vozil igralec: `career.skoda[<id>]` v obstoječi shrambi kariere. Nepopravljena škoda se sešteva (največja vrednost cone, unija delov).
- V garaži ga bere `js/garage.js` (`spec.skoda`); servis »Karoserija« ali gumb »Popravi« ga izbriše.
- Prikaz je splošen (`GarazaOsnova.uporabi`): udrtine po conah na osnovnem in podrobnem modelu, skriti izgubljeni deli in kolesa, praske, razpoke stekla. Datoteki avta za škodo ni treba narediti nič razen oznak.

## Gradnik
```js
const B = GarazaOsnova.gradnik(THREE);
const jeklo = B.mat('jeklo', 0x8a8f96, { sijaj: 60 });
B.kvader(jeklo, 'spredaj', null, x, y, z, sx, sy, sz);
B.valj(jeklo, null, 'kolo-0', x, y, z, polmer, debelina);   // os prečno; 'x' vzdolžno, 'y' pokonci
return B.konec();   // ena mreža na (material, del): cona ostane po ogliščih; deli 'kolo-N' so ena mreža 'kola' na material
```

## Preizkus
`node tests/browser/garaza-detajl.test.mjs` (tudi: vsak id v seznamu ima datoteko in obratno; meje klicev in oglišč). Ogled škode brez dirke: `garaza.html?skoda=a|b|c` izbere način prikaza.

## Možnosti prikaza škode (čaka Matejev »ok«)

Slika zdaj in potem: `docs/slike/garaza-detajl/moznosti-skode.webp`. Način: `GarazaOsnova.nacin` ali `?skoda=a|b|c`.

- **A** `udrtine`: samo udrtine in praske po conah.
- **B** `deli` (zdaj privzeto): A + skriti izgubljeni deli in odtrgana kolesa; skozi odprtine se vidi podrobni model.
- **C** `steklo`: B + razpoke na steklih.

Znano: steklo osnovnega modela je ena mreža, zato se izgubljeno steklo v B ne skrije (v C dobi razpoke). Gumb »Popravi« pokliče obstoječi servis karoserije (cena po stanju karoserije).

