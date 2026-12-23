# Pikes Peak: drobne stvari ob cesti po OpenStreetMap

Datoteka `js/world-pikes-osm.js` (`World.ext.pikesOsm`, klic na koncu `pkJunctions` v `js/world-pikes.js`); velja za `pikes` in `pikesg`. Vir: © OpenStreetMap contributors, ODbL 1.0 (vse do 60 m od ceste), višine iz javnega modela, ki ga proga že uporablja.

Proga je pomanjšana (~6 km od 20), zato je mesto podano v metrih od starta (`d`) in preneseno sorazmerno med kraji, ki jih imata obe cesti (Halfway, Glen Cove, Devil's Playground, Boulder Park). Na `pikes` je stran ceste takšna kot v OSM (popravljeno 23. 12. 2026); kjer `pikesg` še odstopa, je to zapisano v tabeli. Velikosti so prave.

## Dodano

| Predmet | d (m) | Stran |
|---|---|---|
| Stranišči Halfway Picnic Grounds (razmik 1,5 m od paviljona) | 1029, 1036 | desno |
| Tabla z zemljevidom Halfway | 1028 | desno |
| Obcestno parkirišče | `pikes` 1548, `pikesg` 1533 | desno |
| Razgledišče nad potokom | 1573 | levo |
| Obcestno parkirišče | 2061 | levo |
| Stranišče in pitnik Glen Cove | 2686 | levo |
| Makadamski servisni cesti z zapornico (na serpentinah W) | 2990 desno; druga `pikes` 3100, `pikesg` 3174 | druga `pikes` levo (kot v OSM), `pikesg` desno |
| Odcep Forest Road 334C, makadam z zapornico (samo `pikes`) | 360 | levo |
| Stranišče Devil's Playground | `pikes` 4056, `pikesg` 4053 | `pikes` desno (kot v OSM), `pikesg` levo |
| Tabla Boulder Park | 5388 | desno |
| Daljnovod v gozdu (4 drogovi) | 1296–1422 | levo |
| Peš poti, `pikes` (skupaj 372 m): Crystal Trail 47–100, pot ob grebenu 4056–4545 in 5049–5157, kratka kosa pri 5367 in 5995; vmes je pot v OSM 85–240 m od ceste | po poteku | levo |
| Peš poti, `pikesg` (~1,1 km) | po poteku | desno (v OSM levo) |

Spremenjeno: uvoza in parkirišči Halfway ter Devil's Playground sta makadamska (prej asfalt); med parkiranimi avti ni več črnega.

## Izpuščeno namenoma

- Ribnika pri d 4970 in 5416: teren je tam prestrm za vodno gladino.
- Potok Glen Cove Creek (d 1458–2100): teren proge nima struge.
- Obcestno parkirišče Boulder Park (d 5350, desno): na pravi strani ni ravnega prostora.
- Servisne ceste pri d 274, 2048 in 2119: tam so že drugi odcepi. Na `pikes` ima cesta pri 580 le še ustje brez imena; imena »330« v OSM ob cesti ni.
- Samo `pikes`: odstranjeni odcep 334 pri 1602, prečkanje »Elk Park Trail« pri 2232 in izhodišče »Elk Park« pri 3642, ker jih OSM ob cesti nima.
- Razgledišče pri d 4443: je že Bottomless Pit.
- Parkirišče Devil's Playground: na `pikes` je od 23. 12. desno kot v OSM (odločitev 21. 12., možnost B); na `pikesg` je še levo.

## Meje

Brez lastnega klica risanja (vse gre v kose scenerije), lasten naključni niz. Zaradi dveh novih servisnih cest se nekaj skal in grmov ob cesti razporedi drugače kot prej. Nove stavbe stojijo za ograjo, zunaj vozne površine, zato nimajo trkov. Fizika, trasa, robniki in peščene cone (`curbAt`, `gravelAt`) so nespremenjeni.

Referenca sveta (`tests/golden`) se za `pikes` in `pikesg` spremeni; osveži jo `golden.yml`.

![Pred in po: Halfway (1008 m) in Devil's Playground (4028 m)](../slike/dodelava/pikes-osm-pred-po.webp)

Popravki 23. 12. 2026 (levo pred, desno po): odcep 334C (330 m), brez izhodišča Elk Park (3620 m), Devil's Playground desno (4000 m), pot ob grebenu levo (4330 m).

![Pred in po: 330, 3620, 4000 in 4330 m](../slike/dodelava/pikes-odgovori-pred-po.webp)
