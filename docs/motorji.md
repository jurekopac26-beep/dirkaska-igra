# Motorji pod haubo: pogodba za sejo enega vozila

## Na kratko
- Ena seja = eno vozilo = **ena datoteka: `js/garaza-motor/<id>.js`**. Nič drugega ne spreminjaj (ne seznama, ne osnove, ne testa, ne `js/garage*.js`, ne tega dokumenta). Napako v osnovi sporoči koordinaciji v eni vrstici.
- Cilj: motor po obliki in pogonu vozila, v celoti v odprtini pod haubo; hauba se nad njim zapre; vsi deli ostanejo klikljivi.
- `null` v datoteki = **samodejni motor**: prava vrsta motorja in vsi deli v odprtini, razporejeni samodejno. Tvoja seja ga zamenja z motorjem, narejenim za to vozilo. Vseh 80 datotek in seznam so že pripravljeni.
- Zahteva uporabnika: motor je **v karoseriji kot v pravem avtu**, ne na polici v zraku. Stene, dno in nosilce nariše osnova sama; nad rob blatnikov in maske del ne more.
- Zgledi: `perun.js` (nizek klinast nos), `hudournik.js` (motor za voznikom), `medved.js` (velik terenski).

## Koraki (cilj: pol ure)
1. `null` zamenjaj s samodejno razporeditvijo in poženi test. Izpiše lego in velikost vsakega dela:
```js
/* IME: motor pod haubo (docs/motorji.md). */
(window.GarazaMotorji = window.GarazaMotorji || {})['<id>'] = (M) => {
  M.samodejno();
};
```
2. Naredi slike in jih **poglej**: `hauba odprta`, `od zgoraj`, `zaprta`, `zaprta, deli vrisani` (kar se tu vidi skozi pločevino, štrli), `od strani` (nobene reže med deli in karoserijo).
3. Prilagodi vozilu: lega in velikost motorja, barva pokrovov, hladilnik po nosu, število turbin in akumulatorjev. Dele premakni z nastavitvami `samodejno({ … })` ali jih postavi posamič (zgledi zgoraj).
4. Test in slike še enkrat, nato commit in push na svojo vejo.

```
node tests/garaza-motor.test.js <id>                   # ~1 s; brez id: vsa vozila, ~20 s
node tools/motor-slike.mjs <id> --mapa <mapa>          # ~20 s; <id>.jpg = levo prej, desno potem
node tools/motor-slike.mjs <id> --mapa <mapa> --samo potem
```
Pred koncem še `npm run test:related`.

## Merila
- Test zelen: noben del ne sega iz karoserije pri zaprti haubi, motor najmanj ×0,6, deli s klikom najmanj ×0,6, dve vzmeti, brez opozoril, do 45 tisoč oglišč.
- Motorni prostor kot v pravem avtu (isti test): nič nad robom blatnikov in maske, stene in dno brez reže, noben del ne lebdi, hladilnik stoji pokonci za masko.
- Motor je največji del v odprtini, leži vzdolžno ali prečno kot v resnici in ne lebdi. Vrsta je `M.vrsta` (iz podatkov igre): **ne menjaj je**.
- Deli s klikom: filter, čip, turbo, akumulator, vzmeti (električni brez filtra in turba). Viden in dosegljiv mora biti vsak; oznak ne preimenuj.
- Dve vozili z isto vrsto motorja naj se razlikujeta (barva pokrovov, sesalni del, razporeditev).
- Brez napisov, logotipov in znamk; nič črnega (najtemnejše so `temna2` in `guma`).

## Ukazi v datoteki
Mere so v metrih v koordinatah vozila: **x naprej, y gor, levo je −z**, tla y = 0.

| Kaj | Ukaz |
|---|---|
| odprtina | `M.x0`, `M.x1` (zadaj, spredaj), `M.hw` (polovica širine), `M.os` (os koles v odprtini ali `null`), `M.spredaj`, `M.x(t)` (t 0 … 1 od `x0` do `x1`), `M.dno(x, z)`, `M.strop(x, z)`, `M.sir(x)`, `M.visina(x, z)` |
| vse naenkrat | `M.samodejno({ motor: {…}, hladilnik: {…}, turbo: {…} ali [{…}, {…}], filter, akumulator, cip, vzmeti, zavora, varovalke, posoda, cevi: false })`; `null` del izpusti, `zavora: {}` jo doda |
| motor | `M.motor(M.vrsta, { x, z, s, raztegni, barva, sesalni, kompresor: true, precno: true })` |
| deli s klikom | `M.turbo(c)`, `M.filter(c)`, `M.akumulator(c)`, `M.cip(c)`, `M.vzmeti({ x, z, s })` (obe hkrati, ±z) |
| stalni deli | `M.hladilnik({ x, sir, vis, nagib, ventilatorja })`, `M.hladilnikZraka(c)`, `M.posoda(c)`, `M.varovalke(c)`, `M.zavora(c)`, `M.opornik(c)` |
| cev, kabel | `M.cev('guma', [[x, y, z], …], polmer)` |
| svoj kos | `M.kos('ime', (r) => { r.kvader('alu', x, y, z, dx, dy, dz); r.valj('temna', x, y, z, polmer, dolzina, 'x'); }, c)` |
| motor iz modela ostane | `M.ohrani()` pred vsem drugim |

- Nastavitve `c`: `x`, `z` želeno mesto; `y` 0 na dnu … 1 tik pod haubo; `vrti` stopinje; `s` velikost (tudi nad 1); `raztegni: [dolžina, višina, širina]` (motor in stalni deli); `okolica` koliko metrov se sme premakniti; `najmanj`.
- Del se sam spusti na dno, poišče prosto mesto blizu želenega in se po potrebi pomanjša. Nad delom s klikom ne stoji nič.
- Barve: `alu alu2 siva temna temna2 guma jeklo rja modra rumena rdeca bela oranzna zelena`.
- Vrste motorja: `kart2t i2 i3 i4 i5 i6 i8 i8s diesel v6 v8 v8s v8hi v8fp v10 v12 hybrid flat4 flat6 rotary ev`.
- Obrobe delov (P2k: čista črta 1 cm brez sija) nastavlja samo osnova: barve `OBROBA` v `js/garaza-motor/osnova.js`, širina `BAY_OBR` v `js/garage3d.js`; seja vozila jih ne nastavlja.

## Pogoste napake
- **»ni prostora«** ali premajhen motor: prostor je nizek ali ozek. Najprej `raztegni` (npr. `[1, 0.6, 0.8]`: nižji, ožji), šele nato manjši `s`. Predlogi so v seznamu spodaj.
- **Del stoji previsoko na podstavku**: `y` zmanjšaj (0 = na dnu). Mali deli so dobri pri 0,4 … 0,65, v resnici so pod vrhom motorja ali tik ob njem; kabli naj se končajo na delu (višino izpiše test, `vrh`).
- Vrstni red šteje: najprej vzmeti in hladilnik, nato motor, potem mali deli, cevi na koncu.
- V velikem prostoru je motor izgubljen: daj `s` ali `raztegni` nad 1 (`medved.js`).
- **Cev »zunaj odprtine«**: točke premakni proti sredini, mere preveri z `M.sir(x)`.
- Del na sliki »zaprta, deli vrisani« gleda ven, test pa je zelen: napaka osnove, sporoči jo.
- `jastreb`, `kamen`, `zrcalni` imajo tečaj haube na nosu: glej predvsem sliko `od zgoraj`.
- Motor v resnici zadaj, odpre pa se sprednja hauba (`perun`, `orel`, `panter`, `superkombi`, `miska`, `hrosc`): motor je za zdaj v odprtini, ki se odpre. Drugače samo po odločitvi uporabnika.

## Vozila v dveh valovih
Vrstni red v valu je vrstni red dela: prvi je avto, odprt na začetku, nato po tem, koliko je motor doslej štrlel. Odprtina: dolžina × širina × višina v cm. Zadnji stolpec: velikost motorja pri samodejni razporeditvi; kjer je `raztegni`, ga uporabi.

### Prvi val (40)
| Vozilo | Motor | Odprtina | Motor samodejno |
|---|---|---|---|
| `levs` | i4 | spredaj 88 × 132 × 74 | ×1 |
| `superkombi` | v10 | spredaj 96 × 164 × 86 | ×0,8 |
| `kondor` | v12 | spredaj 140 × 180 × 60 | ×1 |
| `merjasec` | v8 | spredaj 130 × 180 × 65 | ×1 |
| `kuna` | i4 | spredaj 98 × 164 × 62 | ×1 |
| `ris` | i4 | spredaj 122 × 176 × 62 | ×1 |
| `osa` | i4 | spredaj 96 × 160 × 63 | ×0,75 |
| `sakal` | i6 | spredaj 128 × 172 × 57 | ×0,95 |
| `vidra` | ev | spredaj 132 × 176 × 56 | ×1 |
| `gams` | i4 | spredaj 126 × 160 × 66 | ×1 |
| `srsen` | i6 | zadaj 140 × 44 × 81 | ×0,7 pri `raztegni: [1, 0.5, 0.6]` |
| `strelica` | v8hi | zadaj 138 × 56 × 50 | ×1 pri `raztegni: [0.7, 0.7, 0.7]` |
| `jastreb` | i6 | spredaj 180 × 120 × 64 | ×1 |
| `orel` | v10 | spredaj 144 × 184 × 65 | ×0,9 |
| `levk` | i4 | spredaj 88 × 132 × 74 | ×1 |
| `jelen` | v12 | spredaj 192 × 164 × 71 | ×1 |
| `zmaj` | i5 | spredaj 138 × 160 × 61 | ×1 pri `raztegni: [0.5, 0.9, 1]` |
| `mrozdirka` | ev | spredaj 116 × 184 × 68 | ×1 |
| `panter` | flat6 | spredaj 126 × 100 × 62 | ×0,7 |
| `lisica` | i4 | spredaj 136 × 140 × 59 | ×1 |
| `hrosc` | flat4 | spredaj 76 × 92 × 39 | ×0,65 |
| `lev` | i4 | spredaj 86 × 132 × 72 | ×1 |
| `blisk` | i8s | spredaj 108 × 56 × 56 | ×0,6 pri `raztegni: [0.85, 0.6, 0.8]` |
| `miska` | i2 | spredaj 76 × 104 × 59 | ×1 |
| `jezek` | ev | spredaj 84 × 164 × 74 | ×1 |
| `zrcalni` | diesel | spredaj 170 × 240 × 89 | ×1 |
| `sokol` | rotary | spredaj 146 × 160 × 59 | ×0,9 |
| `modras` | v10 | spredaj 38 × 156 × 66 | ×0,85 pri `raztegni: [0.5, 0.9, 1]` |
| `slonmt` | v8s | spredaj 136 × 192 × 89 | ×1 |
| `skobec` | i4 | spredaj 108 × 136 × 70 | ×1 |
| `gozdar` | v8 | spredaj 148 × 168 × 55 | ×1 |
| `kolibri` | i3 | spredaj 82 × 132 × 69 | ×1 |
| `tornado` | v8 | spredaj 164 × 176 × 77 | ×1 |
| `nosorogmt` | v8s | spredaj 78 × 192 × 99 | ×0,9 |
| `zlatica` | i4 | spredaj 98 × 152 × 62 | ×1 |
| `tur` | v8 | spredaj 134 × 188 × 77 | ×1 |
| `predsednik` | v8 | spredaj 170 × 176 × 72 | ×1 |
| `raketa` | i4 | spredaj 130 × 148 × 60 | ×1 |
| `sovadirka` | i6 | spredaj 158 × 132 × 62 | ×1 |
| `tiger` | v8fp | spredaj 192 × 156 × 69 | ×1 |

### Drugi val (40)
Za delo je še 11 vozil:

| Vozilo | Motor | Odprtina | Motor samodejno |
|---|---|---|---|
| `kozorog` | i4 | spredaj 132 × 152 × 57 | ×0,9 |
| `mrmot` | flat4 | spredaj 102 × 148 × 67 | ×1 |
| `skorpijon` | hybrid | spredaj 122 × 164 × 63 | ×0,75 |
| `gad` | v8 | spredaj 158 × 132 × 63 | ×0,95 |
| `vran` | v8 | spredaj 142 × 172 × 58 | ×1 |
| `los4x4` | v8 | spredaj 144 × 172 × 59 | ×1 |
| `mamut` | v8s | spredaj 144 × 192 × 139 | ×1 |
| `bizon` | v8fp | zadaj 120 × 188 × 59 | ×1 pri `raztegni: [0.5, 0.9, 1]` |
| `goljat` | v8s | spredaj 146 × 192 × 90 | ×1 |
| `pescenjak` | v8 | zadaj 214 × 100 × 63 | ×1 pri `raztegni: [1, 0.5, 0.6]` |
| `kamen` | diesel | spredaj 170 × 240 × 55 | ×1 pri `raztegni: [0.85, 0.6, 0.8]` |

Ostalih 29 seje ne potrebuje:
- narejeni vzorci (3): `perun`, `hudournik`, `medved`;
- brez izmerljive odprtine, datoteka ostane `null` in motor je kot doslej (10): `kaze`, `muscle`, `rally`, `ev`, `truck`, `lm`, `formula` imajo starejšo karoserijo iz enega kosa (pokrov in motor pod njim riše `js/garage-odpiranje-stare.js`; nov motor zahteva spremembo karoserije), `mravlja`, `titan`, `cisterna` so brez haube;
- igralec jih v garaži ne more odpreti, datoteka ostane `null` (16): promet `pmestni`, `pobli`, `pkompaktnix`, `pdruzinski`, `pkompaktni`, `pmalix`, `postri`, `pkupex`, `pterenec`, `pokrogli`, `pelektricni`, `plimuzina`; opuščeni `vortex`, `pico`, `strega`, `p206`.

## Kako deluje
- `js/garaza-motor/osnova.js` izmeri odprtino iz dejanske karoserije: mreža po 2 cm, v vsaki celici dno in strop (spodnja stran zaprte haube, a nikoli nad robom blatnikov in maske; pri haubi čez boke, npr. `hudournik`, samo hauba). Po robu odprtine nariše stene, kjer karoserija nima dna, pa dno. Naloži datoteko vozila, ko to pride v garažo, in skrije stari motor modela. `js/garage3d.js` dele samo doda na vozilo; kliki tečejo po istih oznakah kot prej (`js/garage-klik.js`).
- `GarazaMotor.vklop = false` v konzoli pokaže stanje prej.
- Test `tests/garaza-motor.test.js` preveri vsa vozila: vsako oglišče vsakega dela je pod haubo in znotraj odprtine, pod robom karoserije in na opori; merila prostora so v `tests/lib/garaza-motor.js` (`prostor`).
