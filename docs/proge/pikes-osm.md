# Pikes Peak: drobne stvari ob cesti po OpenStreetMap

Datoteka `js/world-pikes-osm.js` (`World.ext.pikesOsm`, klic na koncu `pkJunctions` v `js/world-pikes.js`); velja za `pikes` in `pikesg`. Vir: © OpenStreetMap contributors, ODbL 1.0 (vse do 60 m od ceste), višine iz javnega modela, ki ga proga že uporablja.

Proga je pomanjšana (~6 km od 20), zato je mesto podano v metrih od starta (`d`) in preneseno sorazmerno med kraji, ki jih imata obe cesti (Halfway, Glen Cove, Devil's Playground, Boulder Park). Stran ceste je takšna kot v OSM, velikosti so prave.

## Dodano

| Predmet | d (m) | Stran |
|---|---|---|
| Stranišči Halfway Picnic Grounds (razmik 1,5 m od paviljona) | 1029, 1036 | desno |
| Tabla z zemljevidom Halfway | 1028 | desno |
| Obcestno parkirišče | 1533 | desno |
| Razgledišče nad potokom | 1573 | levo |
| Obcestno parkirišče | 2061 | levo |
| Stranišče in pitnik Glen Cove | 2686 | levo |
| Makadamski servisni cesti z zapornico (na serpentinah W) | 2990, 3174 | desno |
| Stranišče Devil's Playground | 4053 | levo |
| Tabla Boulder Park | 5388 | desno |
| Daljnovod v gozdu (4 drogovi) in peš poti (Crystal Trail, pot ob grebenu; skupaj ~1,1 km) | po poteku | po OSM |

Spremenjeno: uvoza in parkirišči Halfway ter Devil's Playground sta makadamska (prej asfalt); med parkiranimi avti ni več črnega.

## Izpuščeno namenoma

- Ribnika pri d 4970 in 5416: teren je tam prestrm za vodno gladino.
- Potok Glen Cove Creek (d 1458–2100): teren proge nima struge.
- Obcestno parkirišče Boulder Park (d 5350, desno): na pravi strani ni ravnega prostora.
- Servisne ceste pri d 274, 460, 2048 in 2119: na teh mestih so že Forest Road 330 in 334 ter Ski Area Road.
- Razgledišče pri d 4443: je že Bottomless Pit.
- Parkirišče Devil's Playground je v OSM desno, v igri za zdaj levo. **Naloga za pozneje** (odločitev 21. 12., možnost B): premik na desno, ko bodo drugi PR za Pikes na `main`.

## Meje

Brez lastnega klica risanja (vse gre v kose scenerije), lasten naključni niz. Zaradi dveh novih servisnih cest se nekaj skal in grmov ob cesti razporedi drugače kot prej. Nove stavbe stojijo za ograjo, zunaj vozne površine, zato nimajo trkov. Fizika, trasa, robniki in peščene cone (`curbAt`, `gravelAt`) so nespremenjeni.

Referenca sveta (`tests/golden`) se za `pikes` in `pikesg` spremeni; osveži jo `golden.yml`.

![Pred in po: Halfway (1008 m) in Devil's Playground (4028 m)](../slike/dodelava/pikes-osm-pred-po.webp)
