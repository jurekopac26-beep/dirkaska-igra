# Batangas, Filipini: dan dirke

UKAZ 15.55 (#1627): elementi dneva dirke za progo `batangas`, za stikalom (`js/world-batangas-obcestje.js`, drugi del datoteke: `index.html` do 11. 12. ni bil na voljo; vrstni red kavljev je enak kot pri lastni datoteki takoj za njo). Fizika se ne spreminja; vse je statična kulisa za zaščitno črto, brez trkov, brez novih materialov in klicev risanja.

## Viri (samo javni opisi, OSM, javni višinski modeli)
- Dirkališče pri Rosariu (Batangas): stalna proga, zgrajena 1996 — Wikipedia, licenca [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Opis klubskega dneva dirke (časopisno poročilo 2002): boksi in paddock za stavbo boksov, parkirišče, stojnice s hrano in prodajalci, sedeži pod šotori.
- Spletna stran dirkališča (javni opis): redarska mesta in zaščitne ograje.
- Novice 2026: dirkalni vikendi odprti za javnost, vstop prost (malo gledalcev).
- Tricikli in plastični stoli (monobloc) kot vsakdan v Filipinih: Wikipedia, CC BY-SA 4.0.
- Prostih fotografij dneva dirke na tem dirkališču ni; opis je sestavljen iz zgornjih virov. Lega: OSM (ODbL 1.0), že v `js/tracks/batangas.js`.

## Možnosti
- **A (skromno)**: na vsakem redarskem mestu dva redarja v oranžnem, gasilni aparat, senčnik; stožci in vodne ovire (oranžno-bele) na vhodu in izhodu boksov.
- **B (srednje, priporočeno)**: A + paddock za boksi (enobarvni šotori, beli plastični stoli, skladi gum, agregati, kombiji in pickupi ekip, zastavice brez napisov), bel zdravniški šotor, motorji in tricikli za tribunama Rosario in Lipa.
- **C (polno)**: B + več motorjev in triciklov, vozički prodajalcev pod senčniki za tribunami, rešilec in gasilsko vozilo ob izhodu boksov, modri sodi vode pri redarjih.

Brez napisov, znakov, imen in znamk; brez novih gledalcev (prodajalci in ekipe so osebje).

## Obremenitev (`tools/obremenitev.mjs`, 6 vzorcev, največ)
Prvo merjenje 9. 12. (veja `dodelava/batangas-dan-dirke`, starejša osnova):

| | klici | oglišča |
|---|---|---|
| brez | 294 | 869,3 tisoč |
| A | 294 | 874,4 tisoč |
| B | 294 | 884,0 tisoč |
| C | 293 | 899,1 tisoč (tesno) |

Na osnovi `dodelava/batangas` (#1609, obzorje do 50 km) 10. 12.:

| | klici | oglišča |
|---|---|---|
| brez | 293 | 865,3 tisoč |
| C | 293 | 896,9 tisoč (tesno, meja 900 tisoč) |

## Vklop
Odločitev 9. 12. (#1627, kartica `dd-batangas`): **C**, vklopljeno (`ON = true`, `CHOICE = 'C'`). `?dan=A|B` v naslovu pokaže lažjo možnost, `?dan=0` izklopi. Slika s kamero za avtom: `docs/slike/batangas-dan-dirke/C-1.webp`. Slike: `docs/slike/batangas-dan-dirke/<A|B|C>-<250|870>.webp`.
