# Notranjosti pri odprtih vratih, sveženj 2, popravek (K191)

Popravek veje `grafika/notranjost-2-2412` po pregledu B683: stene pri levk, tiger in superkombi so sekale zunanjost. Koda: veja `grafika/notranjost-2-b-2412`.

Vsaka slika ima tri vrste: `main` (9373beff, pred K177), `K177` (bcdbcebe, zavrnjeno), `popravek`. Ozadje je namenoma vijolično; posnetki so narejeni z orodjem zunaj igre.

| Vozilo | Zunaj (vrata zaprta) | Znotraj (vrata odprta; levk tudi pokrov zadaj) |
|---|---|---|
| levk | `levk-zunaj.webp` | `levk-znotraj.webp` |
| tiger | `tiger-zunaj.webp` | `tiger-znotraj.webp` |
| superkombi | `superkombi-zunaj.webp` | `superkombi-znotraj.webp` |

Primerjava zunanjosti z `main` (96 pogledov na vozilo: višine 4°, 20°, 45°, 70°, vsakih 15° naokrog, 960×540, prag razlike 8/255):

| Vozilo | K177 | Popravek |
|---|---|---|
| levk | razlike do 238 px na pogled | 2 pogleda, 4 in 2 px (samo 70° od zgoraj) |
| tiger | do 56 px | 7 pogledov, 3–17 px (samo 45° in 70° od zgoraj) |
| superkombi | do 74 px | 1 pogled, 1 px |

Kaj ostane: skozi lasne stike pločevine (reže ob vratih, pokrovih) se od zgoraj še vidi nekaj posameznih temnejših pik; stena, ki zapira luknjo, je za stikom in je ni mogoče skriti v celoti, ne da bi luknjo spet odprli. Stene so zato 40 mm znotraj plašča: pri tiger ob plašču ostane ozek pas, skozi katerega se pri odprtih vratih še vidi v motorni prostor.
