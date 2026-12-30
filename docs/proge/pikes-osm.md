# Pikes Peak: drobne stvari ob cesti po OpenStreetMap

Datoteka `js/world-pikes-osm.js` (`World.ext.pikesOsm`, klic na koncu `pkJunctions` v `js/world-pikes.js`); velja za `pikes` in `pikesg`. Vir: © OpenStreetMap contributors, ODbL 1.0 (vse do 60 m od ceste), višine iz javnega modela, ki ga proga že uporablja.

Proga je pomanjšana (~6 km od 20), zato je mesto podano v metrih od starta (`d`) in preneseno sorazmerno med kraji, ki jih imata obe cesti (Halfway, Glen Cove, Devil's Playground, Boulder Park). Na obeh progah je stran ceste takšna kot v OSM (`pikes` in `pikesg` popravljeni 23. 12. 2026). Velikosti so prave.

## Dodano

| Predmet | d (m) | Stran |
|---|---|---|
| Stranišči Halfway Picnic Grounds (razmik 1,5 m od paviljona) | 1029, 1036 | desno |
| Tabla z zemljevidom Halfway | 1028 | desno |
| Obcestno parkirišče | 1548 | desno |
| Razgledišče nad potokom | 1573 | levo |
| Obcestno parkirišče | 2061 | levo |
| Stranišče in pitnik Glen Cove | 2686 | levo |
| Makadamski servisni cesti z zapornico (na serpentinah W) | 2990; 3140 | prva desno, druga levo |
| Odcep Forest Road 334C, makadam z zapornico | 360 | levo |
| Stranišče Devil's Playground | 4056 | desno |
| Tabla Boulder Park | 5388 | desno |
| Daljnovod v gozdu (4 drogovi) | 1296–1422 | levo |
| Peš poti (skupaj 372 m): Crystal Trail 47–100, pot ob grebenu 4056–4545 in 5049–5157, kratka kosa pri 5367 in 5995; vmes je pot v OSM 85–240 m od ceste | po poteku | levo |

Spremenjeno: uvoza in parkirišči Halfway ter Devil's Playground sta makadamska (prej asfalt); med parkiranimi avti ni več črnega.

## Izpuščeno namenoma

- Ribnika pri d 4970 in 5416: teren je tam prestrm za vodno gladino.
- Potok Glen Cove Creek (d 1458–2100): teren proge nima struge.
- Obcestno parkirišče Boulder Park (d 5350, desno): na pravi strani ni ravnega prostora.
- Servisne ceste pri d 274, 2048 in 2119: tam so že drugi odcepi. Cesta pri 580 ima le še ustje brez imena; imena »330« v OSM ob cesti ni.
- Odstranjeni odcep 334 pri 1602, prečkanje »Elk Park Trail« pri 2232 in izhodišče »Elk Park« pri 3642, ker jih OSM ob cesti nima.
- Razgledišče pri d 4443: je že Bottomless Pit.
- Parkirišče Devil's Playground je od 23. 12. na obeh progah desno kot v OSM (odločitev 21. 12., možnost B).

## Meje

Brez lastnega klica risanja (vse gre v kose scenerije), lasten naključni niz. Zaradi dveh novih servisnih cest se nekaj skal in grmov ob cesti razporedi drugače kot prej. Nove stavbe stojijo za ograjo, zunaj vozne površine, zato nimajo trkov. Fizika, trasa, robniki in peščene cone (`curbAt`, `gravelAt`) so nespremenjeni.

Referenca sveta (`tests/golden`) se za `pikes` in `pikesg` spremeni; osveži jo `golden.yml`.

![Pred in po: Halfway (1008 m) in Devil's Playground (4028 m)](../slike/dodelava/pikes-osm-pred-po.webp)

Popravki 23. 12. 2026 (levo pred, desno po): odcep 334C (330 m), brez izhodišča Elk Park (3620 m), Devil's Playground desno (4000 m), pot ob grebenu levo (4330 m).

![Pred in po: 330, 3620, 4000 in 4330 m](../slike/dodelava/pikes-odgovori-pred-po.webp)

## Druga stopnja, 23. 12. 2026

Pregled obeh prog s kamero za avtom na vsakih 100 m (po 62 slik), primerjano z OSM po deležu poti in strani ceste.

- **`pikesg`**: ista resnična cesta, a je imela še stare strani. Zdaj velja isti seznam kot na `pikes`: Devil's Playground s parkiriščem in straniščem desno, pešpot in Crystal Trail levo, druga servisna cesta levo, dodan odcep 334C, odstranjeni odcepi pri 1602, 2232 in 3642, ki jih v OSM ni. Med parkiranimi avti ni več skoraj črnega.
- **`pikes`**: ob cesti ni nove dokazane napake; koda daje isto sliko kot prej (3100 in 4000 m brez razlike).
- Obremenitev (telefon, `perf.test.mjs`): `pikes` 137 klicev in 338 tisoč oglišč, `pikesg` 154 in 511 tisoč.
- Teren ni primerjan z višinskim modelom (dela #2102), gozd 2600–3300 m je v #1581.
- **Ograja pri 3140 m levo** (`pikes` in `pikesg`): prečkala je ustje nove servisne ceste, zdaj je v ustju prekinjena (oznaka `open` v `PK_JN_OSM`). Enako je zdaj prekinjena pri 2990 m desno: tam so v ustju izpuščeni še penasti bloki in lovilna mreža (`pkMouths` v `js/world-pikes.js`), drugje stojijo nespremenjeni. Ograja, bloki in mreža so samo videz; trk računa `T.bl`/`T.br`, ki se nista spremenila, zato je vožnja enaka.

![Ustje pri 2990 m desno, pred in po: zgoraj pikes, spodaj pikesg](../slike/dodelava/pikes-ustje-2990-pred-po.webp)

![pikesg pred in po: 340, 3100, 3600, 4000 in 4300 m](../slike/dodelava/pikesg-faza2-pred-po.webp)

**Vprašanja (stanje ob drugi fazi; na 1, 2 in 4 je uporabnik odgovoril 23. 12., izvedba: [pikes.md](pikes.md), »Tretja faza«).** Prejšnja odprta vprašanja (zbiralnik pri 205 m, enotno kartiranje, center na vrhu, obdobje okolice, rumeni bori) ostajajo.

Dopolnilo 24. 12.: točke 1, 3 in 4 so na asfaltu (`pikes`) izvedene, za žičnico in potok iz točke 2 sta pripravljeni sliki A in B: [pikes.md](pikes.md), »Cela proga proti virom«.

1. **Glen Cove (2600–2700 m)**: v OSM sta parkirišči na obeh straneh ceste, v igri samo levo; desno teren pade 4–14 m. Ga dodamo, ko bo teren urejen (#2102)? Predlog: da.
2. **Heliport pri 2600 m, žičnica pri 1959 m, potok pri 3564 m**: v pregledanih podatkih OSM jih ob progi ni (heliporta v OSM sta ob isti cesti ~1,25 km pred startom). Predlog: odstraniti žičnico, heliport pustiti kot del dneva dirke. Potok: odločeno A (uporabnik, 24. 12.), potok, prepust in tabla ostanejo.
3. **Melišča 2800–3530 m**: OSM jih ima od 28 m od ceste naprej, v igri je tam prst s posameznimi skalami. Predlog: dodati po urejenem terenu.
4. **Rob snega (5200, 5900 m)**: sneg se konča v skoraj ravni črti. Vira za razpored snega konec junija ni; mehkejši, nepravilen rob? Predlog: da.

![pikes 2600, 2700, 3000, 3200, 5200 in 5900 m](../slike/dodelava/pikes-faza2-vprasanja.webp)
