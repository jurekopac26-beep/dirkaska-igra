# Viri podatkov po progah (23. 12. 2026)

Kateri viri poleg OpenStreetMap so v nezamrznjenih progah. Odločitve: `docs/odlocitve.md`, O-23-1 in O-23-2. Zasluge: `docs/zasluge/`.

**Kako je ugotovljeno.** Izvor stavbe v datotekah prog ni zapisan. Tlorisi iz igre so zato primerjani po legi in velikosti s podatki Overture 2026-12-16.0, kjer ima vsaka stavba zapisan vir. Kjer ujemanja ni, izvor ni dokazan.

## Stavbe

| Proga | Vse | OSM | Microsoft | Google | Drugo | Brez ujemanja |
|---|---|---|---|---|---|---|
| canaries | 768 | 535 | 84 | 148 | – | 1 |
| kanaba | 488 | 366 | 8 | 112 | – | 2 |
| killar | 95 | 0 | 45 | 50 | – | 0 |
| caracoles | 139 | 54 | 49 | 35 | – | 1 |
| rastro | 62 | 31 | 7 | 23 | – | 1 |
| chapman | 186 | 174 | 10 | 2 | – | 0 |
| gudauri | 319 | 236 | 82 | – | – | 1 |
| balea | 48 | 27 | 21 | – | – | 0 |
| izoard | 18 | 13 | 5 | – | – | 0 |
| kotor | 8 | 6 | 2 | – | – | 0 |
| sacalobra | 6 | 3 | – | – | 3 IGN España | 0 |
| harju | 625 | 498 | 44 | – | 81 Esri Community Maps | 2 |
| montreal, ob progi | 493 | 454 | 30 | – | – | 9 |
| montreal, srednja daljava | 4980 | 3981 | 983–984 | – | – | 15 |
| montreal, stolpnice | 291 | 291 | – | – | – | 0 |
| tianmen, ob cesti | 12 | 8 | – | – | 4 Zenodo 8174931 | 0 |
| tianmen, mesto | 2600 | ~525–549 | – | – | ~1616–1809 Zenodo 8174931 | ~242–459 |

- **Tianmen, mesto:** tlorisi so poenostavljeni in gosto skupaj, zato je izvor ocenjen v razponu. Strogo po legi in velikosti je Zenodo dokazan pri 682 stavbah.
- **Višine iz Microsoft ML Buildings:** montreal (289 ob progi, 3879 v srednji daljavi, 21 stolpnic), spa (16), sacalobra (1).
- **Samo OSM, preverjeno enako:** katu, ella, llogara, medeu, koror, portomoniz, santoantao, savusavu, tatev, trebevic, vaoala, chamarel, ngorongoro (posamezne stavbe brez ujemanja: medeu 1, koror 2, vaoala 1, chamarel 1).

**Izvora ne moremo v celoti dokazati:**
- spa: 95 od 169 brez ujemanja v današnjih podatkih (74 iz OSM); po zaslugah iz OSM prek Protomaps.
- nring: 31 od 136 brez ujemanja, ena nejasna; po zaslugah iz OSM.
- krasnahorka (5): brez ujemanja; po dokumentaciji iz API OpenStreetMap.
- cusco (31), isuna (79), koli (21) in hiše v bathurst: po dokumentaciji iz API OpenStreetMap, s podatki niso primerjane.

## Drugi viri

- **ESA WorldCover** (raba tal): naveden pri vseh progah, ki ga uporabljajo.
- **Sentinel-2** (barve tal): nring, rbring, bathurst, chapman, montreal, balea, izoard, sacalobra, kotor, gudauri, ngorongoro, medeu, llogara, portomoniz, buriram, hakone, luanda, quezaltepeque, kanaba, canaries, savusavu, koror, vaoala, trebevic, chamarel, pikes, killar; rastro ni dokazano.
- **Višina krošenj Meta/WRI:** navedena v zaslugah prog; 23. 12. dodani chamarel in savusavu (dokaz: `tools/chamarel/chamarel.json`, `tools/savusavu/savusavu.json`).
- **Višina krošenj ETH 2020:** samo koror. **Javni LiDAR (SPW, Valonija):** samo spa. **TUMFTM:** montreal in rbring.

## Licence

| Vir | Licenca | Kje preverjeno | Zahteva več od navedbe |
|---|---|---|---|
| OpenStreetMap | ODbL 1.0 | podatki Overture | **da**: izpeljana zbirka podatkov ostane pod ODbL |
| Google Open Buildings | ODbL 1.0 | podatki Overture; po izvlečku strani vira CC BY 4.0 ali ODbL 1.0 po izbiri | **da**, če velja ODbL |
| Microsoft ML Buildings | ODbL 1.0 v podatkih Overture | uradni README vira danes navaja CDLA Permissive 2.0 | **da**, če velja ODbL |
| Esri Community Maps | CC BY 4.0 | podatki Overture | ne |
| IGN España | CC BY 4.0 | podatki Overture; stran vira ni bila dosegljiva | navedba izpeljanega dela |
| Zenodo 8174931 | CC BY 4.0 | **samo** podatki Overture; stran Zenodo ni bila dosegljiva | odprto, glej spodaj |
| TUMFTM racetrack-database | LGPL-3.0 | datoteka LICENSE vira | **da**: besedilo licence in ista licenca za spremenjene podatke |
| Meta/WRI, višina krošenj | CC BY 4.0 | uradni zapis v registru odprtih podatkov AWS | ne |
| ESA WorldCover | CC BY 4.0 | uradni zapis v registru odprtih podatkov AWS | ne |
| Sentinel-2 | pogoji Copernicus: prost, brezplačen in odprt dostop | uradni zapis v registru odprtih podatkov AWS | navedba »Contains modified Copernicus Sentinel data« |
| ETH, višina krošenj 2020 | CC BY 4.0 | izvleček strani vira v iskalniku; stran ni bila odprta | ne |
| SPW, LiDAR Valonije | CC BY 4.0 | samo zapis v zaslugah; stran ni bila dosegljiva | ne |

**Odprto pri Zenodo 8174931:** po objavah o zbirki so bili tlorisi prepoznani s posnetkov Google Earth. Google Earth je pri nas prepovedan kot vir, stavbe pa po O-23-1 ostanejo. Pred izidom naj licenco in ta pomislek preveri človek.
