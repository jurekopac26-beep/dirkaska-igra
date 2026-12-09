# Ella, Šrilanka: raziskava za dodelavo

Dodelava po odločitvah O-28-6, O-28-7, O-28-17 in O-28-37 (PR #1162), na raven Pikes Peaka. Vrstica v `docs/dodelava-prog.md`: »Manjkata čajni nasadi kot glavni pas rastja.«

## Kraj
- Cesta A23 skozi sotesko Ella Gap (okrožje Badulla, provinca Uva): od vasi Pattiyakumbura (~681 m) navzgor do Elle (~992 m), 3,95 km, tri serpentine (2,7, 3,2 in 3,6 km od štarta) ([OSM](https://www.openstreetmap.org/copyright), Copernicus GLO-30).
- Podnebje: vlažni tropski gorski pas. Monsun s severovzhoda prinese dež od oktobra do januarja, zato so pogoste megle in nalivi ob popoldnevih (javni podnebni opisi).
- Kamnina: predkambrijski metamorfni kompleks Highland, predvsem gnajs in čarnokit. Prst je rdeča lateritna glina. Na vseh vsekih ob cesti so siva skala in rdeča zemlja (javni geološki opisi).

## Rastje po virih (OSM, ESA WorldCover 2021)
Ploščine iz OSM v pasu do 600 m od ceste:

| Pas | ha |
|---|---|
| Gozd (`natural=wood`, `landuse=forest`, rezervat Meegollegama in svetišče narave Raawana Ella) | 349 + 22 |
| Vaške zelenice in trava | 49 + 20 |
| Polja (`landuse=farmland`) | 35,6 |
| Gola skala (`natural=bare_rock`) | 33 |
| **Čajni vrtovi** (`crop=tea`) | **8,2** (do 100 m: **0**) |

- **Ugotovitev**: neposredno ob cesti na tem odseku ni čajnih vrtov. Glavni pas rastja ob progi je gozd na strmih pobočjih soteske. Čaj je na blažjih pobočjih nad Ello in na daljnem pogledu proti vzhodu (OSM: 12,5 ha v celotnem 10 × 10 km okvirju). Po pravilu »vse kot v resnici« čaja ne postavljam k cesti, kjer ga ni. Okrepim ga tam, kjer ga kažeta OSM in WorldCover: na daljnem svetu in v vrstah grmov na teh poligonih. Neskladje z vrstico v analizi je zapisano v PR.

## Zanimivosti do 60 m (samo zemljepisna ali splošna imena)
- Pattiyakumbura (vas ob štartu), potok pod prvim mostom (~1,33 km), stojnica ob cesti (~1,67 km), potok Kital Ella pod drugim mostom (~2,70 km), razgledišče (~0,40 km), stranska cesta pri tretji serpentini (~3,60 km), svetišče (~3,90 km), potok pred ciljem (~3,93 km), Ella (cilj).
- Hoteli, kavarne, banke in trgovine imajo imena podjetij, zato jih **ne uporabljam**.

## Stanje meril Pikes Peaka (8. 12. 2026, PR #1631)
| # | Merilo | Ella |
|---|---|---|
| 1 | Svet in teren | Svoj graditelj `js/world-ella.js` (~880 vrstic), teren Copernicus GLO-30 (20 m), daljni svet ~10 km, 16 potokov. |
| 2 | Obcestje | Odtočni jarki, podporni zidovi, črno-beli parapeti, poti, stopnice, brv in zebra iz OSM (#1167). Most čez potok (~1,32 km, OSM) ima ograji ob robu asfalta (`narrow`), kot ozki mostovi na A23, ne pregrade 15 m od osi (prevzeto z #1323, odločitev 8. 12. »Ella B′«). |
| 3 | Zanimivosti | 12 krajev s komentarjem; **nov prelet proge** (`fly`): razgledišče, gozd Meegollegama, Ella Rock, polja, serpentine. |
| 4 | Rastje | Gozd, trava, polja, vrtovi in čajni vrtovi po WorldCover in OSM. Gozdne meje na 681–992 m ni (spodnji gorski pas). |
| 5 | Gradnja | 556 obrisov stavb iz OSM, generičnih. |
| 6 | Svetloba | Svoj `look` (vlažno jutro, sonce z VJV, meglica). |
| 7 | Vreme | Dež (`rainP`, slika dežja), **nov `cloudTh` 0,22** (popoldanski kumulusi monsuna). Snega v Elli ni. |
| 8 | Zvok | **Nov kraj v `js/sfx-okolje.js`** (6,85° s. š., 681 m): tropsko podnebje namesto privzetih 45° s. š.; ptice, potoki in škržati po svetu. |
| 9 | Komentator | `comm` za vse štiri načine, vrstice ob vseh krajih. |
| 10 | Dejstva | `realKm` 3,95, `alt` 681–992, `zivali`. Številk ovinkov (`turnNos`) cesta A23 nima; igra šteje serpentine 1–3. |
| 11 | Meni | `ella.webp`, `ella-rain.webp` (nespremenjeni). |
| 12 | Opis in viri | `docs/proge/ella.md`, ta datoteka, `README.md` »Zasluge« (OSM, Copernicus, WorldCover, krošnje). |

## Viri
- © OpenStreetMap contributors, ODbL 1.0 (OSM API 0.6, ploščice `map`, prenos 28. 11. 2026).
- Copernicus DEM GLO-30, © DLR/ESA, licenca Copernicus.
- ESA WorldCover 2021, CC BY 4.0.
