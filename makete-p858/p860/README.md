# P860 – OPEN ROADS v stilu vzorca (samo makete)

Vzorec: `makete/vzor/open-roads-stil.png` (veja `ccr-2d51d8d5-iuoxo3`). Izhodišče: P859 `../p859/meni-v5/`.
Posnetki so prava igra (veja `kariera/zemljevid-po-nacrtu`, 19f8288, nespremenjena) z vbrizganim `orodja/maketa.js`; kode igre ni.

| Različica | Pokončno 390×845 | Ležeče 844×390 |
|---|---|---|
| A | `open-roads-a-pokoncno.png`, `-2` (pomaknjeno) | `open-roads-a-lezece.png`, `-2` |
| B | `open-roads-b-pokoncno.png`, `-2` | `open-roads-b-lezece.png`, `-2` |
| C | `open-roads-c-pokoncno.png`, `-2` | `open-roads-c-lezece.png`, `-2` |

- **A – vse velike kartice** (najbližje vzorcu): vsak dogodek svoja ilustrirana kartica; pokal 4 avti, dirka 3, dvoboj 2, kronometer 1. Pokončno 1 stolpec, ležeče 2.
- **B – pokali veliki, posamezni dogodki ploščice**: pokal čez celo širino, dirke/kronometri/dvoboji v manjših ploščicah (2 v vrsti pokončno, 3 ležeče); več dogodkov na zaslon.
- **C – »NEXT« + stopnje**: zgoraj ena velika kartica naslednjega dogodka, pod njo razdelki »STAGE n« (zvezdice ali ključavnica) z nizkimi vrsticami (sličica + besedilo); najmanj pomikanja.

Skupno: zelena svetleča obroba in črta pod glavo, šahovnica, zastave z zaobljenimi vogali, značka cesta + km + zastavica, ikona vrste v svojem okvirčku, ime z zeleno črto, zvezdice, rumen gumb; zaklenjeno sivo s ključavnico.

Pravila: avti so obstoječi modeli igre (`Render.carShot`, izrezi v `avti/`), brez emblemov/znamk (modeli z okrasom ali napisom na maski niso uporabljeni), barve svetle; ozadja narisana (SVG), brez napisov, reklam in oseb; zastave in imena iz igre, države posameznih prog preverjene v `js/tracks/` (Koli Finska, El Jem Tunizija, Mombasa Kenija, Bâlea Romunija, Sa Calobra Španija, Giza Egipt, Pikes Peak ZDA, Los Caracoles Čile, Koror Palau, Rio do Rastro Brazilija, Luanda Angola, Gudauri Gruzija, Kotor Črna gora, Tatev Armenija).

Znano: številke na vratih dveh reli modelov so del modela igre; v C ležeče je ozadje velike kartice rahlo raztegnjeno.
