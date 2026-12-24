# Notranjost vozil pri odprtih vratih: popis (B657)

Stanje na veji `garaza/vrata-sipe-2412` (#2279), commit `b640221`, 24. 12. 2026. Popis s slikami; koda igre ni spremenjena.

**Izid: 50 vozil. V redu 11, manjše 34, prazna lupina 5.**

Prazne lupine po prednosti: **nosorogmt, slonmt, los4x4, mrozdirka, mamut**. Prvi dve nimata niti tal, zato sta najbolj moteči.

## Kako brati

- **Prazna lupina**: od znotraj ni tal ali pa ni armature z volanom. **Manjše**: kabina je opremljena, vozilo ima svojo napako. **V redu**: samo skupne napake A–C spodaj.
- Obseg: *majhen* = nekaj ploskev na enem mestu; *srednji* = en sklop ali več mest; *velik* = nova notranjost kabine.
- Ozadje slik je vijolično. Nad spodnjim robom oken je to običajno (šip se od znotraj ne vidi), pod njim pomeni luknjo.
- Vrstice kažejo, kje se notranjost riše. Napake so ugotovljene s slik; popravki niso preizkušeni.
- Na ploščah so leva in desna vrata ter zadnja oziroma prtljažna; plošča 7 ima še zadnja stranska vrata (leva stran).

## Skupne napake (`js/render.js`, en popravek za več vozil)

| | Kaj se vidi | Kje |
|---|---|---|
| A | odprt rob med zunanjo pločevino in oblogo pri vratih in pokrovih | robovi se rišejo samo pri odprtih delih karoserije: 1450–1462; obloga: 1417 |
| B | sprednji rob strehe in stebrička brez notranje ploskve | ista koda, 1461 |
| C | med kabino ali prtljažnikom in zadnjim kolesom ni ohišja kolesa | 1501–1524, notranja stran samo pri `A.vol` |
| D | med koncem armature in tečajem vrat ni stene | pregrada samo pri odprtih delih: 1450–1453 |

D je verjetni vzrok večine odprtin ob tečaju v tabeli, zato je smiselno najprej poskusiti skupni popravek in šele nato posamezna vozila. Skupni popravek doda trikotnike vsem vozilom, zato je treba preveriti mejo.

## Prazna lupina (po prednosti)

| Vozilo | Ocena | Kaj manjka | Kje se popravi | Obseg | Plošča |
|---|---|---|---|---|---|
| nosorogmt | prazna lupina | tal od znotraj ni (vidita se okvir in cesta), armatura je gola škatla, volana ni, vrata so gola, en sam sedež | `js/cars/nosorogmt.js`: 95 (`floor: false`), 191–193, 200, 211, 291 | velik | [6](plosca-6.webp) |
| slonmt | prazna lupina | tal od znotraj ni (vidita se okvir in cesta), armatura je gola škatla, volana ni, vrata so gola, en sam sedež | `js/cars/slonmt.js`: 111 (`floor: false`), 200–202, 230, 271 | velik | [6](plosca-6.webp) |
| los4x4 | prazna lupina | samo sedeži na ravnih tleh: ni armature, ni volana, vrata so gola, zadaj reže ob vratih | `js/cars/los4x4.js`: 98, 164–165, 201 | velik | [6](plosca-6.webp) |
| mrozdirka | prazna lupina | armatura je lebdeča greda, volana ni, vrata so gola, luknje pri nogah, široka reža ob zadnji stranici | `js/cars/mrozdirka.js`: 151, 170–172, 208 | velik | [6](plosca-6.webp) |
| mamut | prazna lupina | tla, en sedež in greda armature; volana ni, pred nogami ni stene, vrata so gola, odprta prednja kolesna prostora, drobne reže v tleh | `js/cars/mamut.js`: 163, 198–199, 259 | velik | [6](plosca-6.webp) |

Pri vozilih nosorogmt in slonmt so sama tla majhen popravek: ploskev, kakršno ima mamut (`js/cars/mamut.js:163`).

## Manjše

| Vozilo | Ocena | Kaj manjka | Kje se popravi | Obseg | Plošča |
|---|---|---|---|---|---|
| sovadirka | manjše | gola vrata, armatura brez podrobnosti, ob tečaju se vidi motor, prtljažnik je odprt v kabino | `js/cars/sovadirka.js`: 188–190, 199, 221 | srednji | [6](plosca-6.webp) |
| titan | manjše | gola vrata, ozka reža ob tečaju | `js/cars/titan.js`: 201–230 | srednji | [3](plosca-3.webp) |
| cisterna | manjše | ozka reža ob tečaju, enaka kot pri vozilu titan | `js/cars/cisterna.js`: 153–174, 205 | majhen | [5](plosca-5.webp) |
| kolibri | manjše | luknjica pod sredino armature ob konzoli, skozi njo se vidi ven | `js/cars/kolibri.js`: 307, 351 | majhen | [1](plosca-1.webp) |
| jezek | manjše | luknjica pod sredino armature ob konzoli, skozi njo se vidi ven; pasova pod streho ob zadnjih vratih | `js/cars/jezek.js`: 209–256 | majhen | [1](plosca-1.webp) |
| levs | manjše | luknjica pod sredino armature ob konzoli, skozi njo se vidi ven | `js/cars/levs.js`: 305, 349 | majhen | [4](plosca-4.webp) |
| osa | manjše | luknjica pod sredino armature ob konzoli, skozi njo se vidi ven | `js/cars/osa.js`: 240–251 | majhen | [4](plosca-4.webp) |
| kuna | manjše | luknjica pod sredino armature ob konzoli, skozi njo se vidi ven; boka prtljažnika sta odprta | `js/cars/kuna.js`: 233–242, 239, 280 | majhen | [5](plosca-5.webp) |
| skobec | manjše | luknjica pod sredino armature ob konzoli, skozi njo se vidi ven; ozka reža med tlemi in pragom | `js/cars/skobec.js`: 192, 281–388 | majhen | [7](plosca-7.webp) |
| predsednik | manjše | luknjica pod sredino armature | `js/cars/predsednik.js`: 233–290 | majhen | [7](plosca-7.webp) |
| gad | manjše | obloga vrat je odmaknjena od pločevine, za tečajem se vidi motor, prtljažnik je odprt do osi | `js/cars/gad.js`: 195–256, 243, 413 | srednji | [2](plosca-2.webp) |
| lisica | manjše | mimo obeh koncev armature se vidi motorni prostor | `js/cars/lisica.js`: 203–286 | majhen | [1](plosca-1.webp) |
| levk | manjše | mimo konca armature se vidita kolo in motor; reže ob steni prtljažnika | `js/cars/levk.js`: 84–85, 130, 309–365 | srednji | [4](plosca-4.webp) |
| sokol | manjše | odprtina ob koncu armature pri tečaju vrat | `js/cars/sokol.js`: 292, 299 | majhen | [1](plosca-1.webp) |
| modras | manjše | odprtina ob koncu armature pri tečaju vrat | `js/cars/modras.js`: 230, 238, 273 | majhen | [2](plosca-2.webp) |
| orel | manjše | odprtina ob koncu armature pri tečaju vrat | `js/cars/orel.js`: 206–264 | majhen | [4](plosca-4.webp) |
| vidra | manjše | odprtina ob koncu armature pri tečaju vrat | `js/cars/vidra.js`: 249, 253 | majhen | [5](plosca-5.webp) |
| superkombi | manjše | odprtina ob koncu armature pri tečaju vrat | `js/cars/superkombi.js`: 221, 246 | majhen | [3](plosca-3.webp) |
| skorpijon | manjše | svetla reža ob obeh koncih armature (steklena streha je namerna) | `js/cars/skorpijon.js`: 241, 260 | majhen | [2](plosca-2.webp) |
| tiger | manjše | odprtina ob koncu armature pri tečaju vrat; zelo tanka reža ob pragu | `js/cars/tiger.js`: 295–386 | majhen | [3](plosca-3.webp) |
| jelen | manjše | skozi prtljažnik se vidi v kabino (ni stene za sedeži) | `js/cars/jelen.js`: 104, 133, 214–267 | majhen | [1](plosca-1.webp) |
| hrosc | manjše | pri nogah se vidi pobarvana zunanja pločevina, reža ob tečaju | `js/cars/hrosc.js`: 227–266, 290 | majhen | [3](plosca-3.webp) |
| medved | manjše | široka odprtina ob zadnjem stebričku pri zadnjih vratih | `js/cars/medved.js`: 279, 289 | srednji | [2](plosca-2.webp) |
| vran | manjše | široka odprtina ob zadnjem stebričku pri zadnjih vratih | `js/cars/vran.js`: 232, 237 | srednji | [5](plosca-5.webp) |
| mrmot | manjše | zadnja vrata gola, med sedežema se vidi skozi zadek, ozka reža med tlemi in pragom | `js/cars/mrmot.js`: 234, 259 | srednji | [7](plosca-7.webp) |
| zlatica | manjše | zadnja vrata gola, reža pod armaturo na sovoznikovi strani | `js/cars/zlatica.js`: 365–376, 424 | majhen | [7](plosca-7.webp) |
| zrcalni | manjše | ozka reža med tlemi in pragom (najširša od vseh) | `js/cars/zrcalni.js`: 404–416 | majhen | [5](plosca-5.webp) |
| tornado | manjše | ozka reža med tlemi in pragom | `js/cars/tornado.js`: 234–305 | majhen | [3](plosca-3.webp) |
| gozdar | manjše | ozka reža med tlemi in pragom | `js/cars/gozdar.js`: 237 | majhen | [3](plosca-3.webp) |
| merjasec | manjše | ozka reža med tlemi in pragom | `js/cars/merjasec.js`: 158 | majhen | [4](plosca-4.webp) |
| kamen | manjše | ozka reža med tlemi in pragom | `js/cars/kamen.js`: 301 | majhen | [3](plosca-3.webp) |
| goljat | manjše | ozka reža med tlemi in pragom | `js/cars/goljat.js`: 312–349 | majhen | [4](plosca-4.webp) |
| tur | manjše | odprt rob strehe, vrzel pri nogah | `js/cars/tur.js`: 249–284 | majhen | [5](plosca-5.webp) |
| kondor | manjše | za vrhom armature se vidi motorni prostor, ob vratih prednje kolo | `js/cars/kondor.js`: 146, 198 | majhen | [5](plosca-5.webp) |

## V redu

| Vozilo | Ocena | Kaj manjka | Kje se popravi | Obseg | Plošča |
|---|---|---|---|---|---|
| miska | v redu | samo skupne napake A–C | `js/cars/miska.js`: 218–249 (armatura) | brez | [1](plosca-1.webp) |
| raketa | v redu | samo skupne napake A–C | `js/cars/raketa.js`: 187–376 (armatura) | brez | [1](plosca-1.webp) |
| panter | v redu | samo skupne napake A–C | `js/cars/panter.js`: 270–303 (armatura) | brez | [1](plosca-1.webp) |
| perun | v redu | samo skupne napake A–C | `js/cars/perun.js`: 297–378 (armatura) | brez | [2](plosca-2.webp) |
| jastreb | v redu | samo skupne napake A–C | `js/cars/jastreb.js`: 233–255 (armatura) | brez | [2](plosca-2.webp) |
| lev | v redu | samo skupne napake A–C | `js/cars/lev.js`: 311–444 (armatura) | brez | [2](plosca-2.webp) |
| zmaj | v redu | samo skupne napake A–C | `js/cars/zmaj.js`: 246 (armatura) | brez | [2](plosca-2.webp) |
| kozorog | v redu | samo skupne napake A–C | `js/cars/kozorog.js`: 307 (armatura) | brez | [3](plosca-3.webp) |
| sakal | v redu | samo skupne napake A–C | `js/cars/sakal.js`: 186–201 (armatura) | brez | [4](plosca-4.webp) |
| gams | v redu | samo skupne napake A–C | `js/cars/gams.js`: 205 (armatura) | brez | [4](plosca-4.webp) |
| ris | v redu | samo skupne napake A–C | `js/cars/ris.js`: 218–236 (armatura) | brez | [5](plosca-5.webp) |

## Kaj ni posneto in zakaj

- **Vrata se ne odprejo (karoserija iz enega kosa)**: kaze, rally, formula, lm, muscle, ev, truck.
- **Odprta vozila brez vrat**: blisk, pescenjak, strelica, mravlja, bizon, hudournik, srsen.
- **Umaknjena vozila**: vortex, pico, strega, p206. Garaža ne kaže niti 12 vozil iz prometa.
- **Vrata, ki ostanejo zaprta** pri posnetih vozilih: zadnja stranska pri kozorog, merjasec, tur in mrozdirka (del karoserije), drsna pri superkombi in nosorogmt, vrata zaboja pri kamen (samo narisana). Pri medved, vran in los4x4 se zadnja stranska odprejo skupaj s sprednjimi.
- hrosc, titan, cisterna, kamen in zrcalni zadaj nimajo ničesar za odpreti.
