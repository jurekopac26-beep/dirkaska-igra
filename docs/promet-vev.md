# Promet: Srednja in Vzhodna Evropa (`traffic: 'vev'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.vev`): Czechia, Slovakia, Poland, Romania, Montenegro, Bosnia and Herzegovina, Albania.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet vev` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

Vrstni red: ocena deleža v prometu vseh sedmih držav skupaj (vozni park je star 15–17 let, zato šteje tudi uvoz rabljenih, ne samo
prodaja novih). Opis samo po obliki; prave mere razreda, lastna oblika (brez znamk, mask, linij in imen modelov).

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | storklja | ŠTORKLJA | kompaktni karavan (5 vrat, dolga streha do zadka) | 4,65 m | srebrna, siva, modra | [1] [2] [4] [5] |
| 2 | jazbec | JAZBEC | kompaktni hatchback s 5 vrati | 4,25 m | modra, srebrna, rdeča | [4] [5] [7] [8] |
| 3 | svizec | SVIZEC | mali hatchback s 5 vrati | 4,05 m | rdeča, bela, rumena | [1] [3] [6] |
| 4 | zuber | ZUBER | kompaktni SUV | 4,4 m | bela, siva, bež | [1] [2] [3] [6] |
| 5 | volk | VOLK | limuzina srednjega razreda (4 vrata, starejša, uvožena rabljena) | 4,65 m | srebrna, modra, siva, opečnato rdeča, bež | [5] [8] |
| 6 | damjak | DAMJAK | velika limuzina starejše izvedbe (dizel) | 4,85 m | srebrna, siva, modrosiva, sivozelena, bela | [7] [9] |
| 7 | lasica | LASICA | cenovna limuzina malega razreda (4 vrata) | 4,35 m | bela, srebrna, bež, modra, rdeča | [6] |
| 8 | hrcek | HRČEK | mali crossover | 4,2 m | oranžna, bela, srebrna, rumena, modra | [1] [3] |
| 9 | droplja | DROPLJA | dostavni kombi z visoko streho | 5,4 m | bela, srebrna, svetlo siva, svetlo modra | [10] [3] |
| 10 | detel | DETEL | mali dostavnik (osebna izvedba s 5 sedeži in zaprta) | 4,4 m | bela, svetlo siva, rdeča, svetlo modra | [10] [3] |
| 11 | suslik | SUSLIK | mestni mini avto s 5 vrati | 3,6 m | bela, rdeča, svetlo modra, rumena | [5] [8] |
| 12 | tetrev | TETREV | majhen škatlast terenec | 3,8 m | bela, svetlo zelena, bež, svetlo modra | [6] [9] |

Preverjeno 3. 12. (P29): seznam ostaja (podatki 2025, viri spodaj). Vseh 12 vozil je v Normalnem (zunaj/znotraj) do 1400 trikotnikov (največ 1400/1394, najmanj 1202/1392); dolžine, barve in vrste se ujemajo s seznamom, popravkov ni bilo treba.

Preverjeno 5. 12.: ZUBER in SUSLIK sta imela zunaj natanko 1400; zadnja plošča podvozja (pod zadnjim odbijačem) je združena s sosednjo, zdaj 1398. Vseh 12 je pod 1400 (zunaj 1202–1398, znotraj 1286–1396).

Viri (dostop 3. 12. 2026):
[1] Češka, prodaja novih 2025 (kompaktni karavan in mali crossover na vrhu): https://bestsellingcarsblog.com/2026/01/czechia-full-year-2025-skoda-octavia-and-kamiq-dominate-strong-market-7-4/ ·
[2] Češka, sestava voznega parka (6,72 mio osebnih, 16,5 leta): https://autosap.cz/wp-content/uploads/2021/05/vehicle-fleet-composition-1.pdf ·
[3] Slovaška, registracije 2025 (osebna, N1): https://zapsr.sk/wp-content/uploads/2026/03/TS-ZAP-SR-registracie-aut-12_2025-en-GB.pdf ·
[4] Slovaška, junij 2025 (kompaktni karavan, SUV, crossover): https://bestsellingcarsblog.com/2025/07/slovakia-june-2025-skoda-places-six-models-in-top-7/ ·
[5] Poljska, rabljeni 2025 (kompaktni hatchback in karavan, limuzine srednjega razreda): https://www.carfax.eu/press/new-data-and-expert-commentary-summarizing-the-2025-polish-used-car-market ·
[6] Romunija, najpogostejše vrste na cesti (cenovna limuzina, hatchback, SUV): https://www.romania-insider.com/news/common-car-brands-romania ·
[7] Albanija, značilnosti cestnih vozil 2024 (starejše limuzine in kompakti, 72,9 % dizel): https://instat.gov.al/media/vcqfdmgg/publication-characteristics-of-road-vehicles-2024.pdf ·
[8] Poljska, prve registracije rabljenih 2025 (55 % starejših od 10 let): https://www.pzpm.org.pl/en/News/Used-Passenger-Car-Import-to-Poland-12-2025 ·
[9] Bosna in Hercegovina, cestna vozila 2025: https://bhas.gov.ba/data/Publikacije/Saopstenja/2026/TRA_06_2025_Y1_1_EN.pdf ; Črna gora in Albanija,
starost parka (Eurostat): https://ec.europa.eu/eurostat/statistics-explained/SEPDF/cache/25886.pdf ·
[10] Poljska, gospodarska vozila do 3,5 t 2025: https://www.pzpm.org.pl/en/Automotive-market/FIRST-REGISTRATIONS-PZPM-CEP/Commercial-Vehicles-incl.-Buses/Year-20252
