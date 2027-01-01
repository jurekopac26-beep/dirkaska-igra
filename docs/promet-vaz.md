# Promet: Vzhodna Azija (`traffic: 'vaz'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.vaz`): Japan, South Korea, China.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet vaz` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

Merilo: delež vrste v prodaji in registracijah 2024 posamezne države, utežen z deležem prog regije (Japonska 3 od 5: Hakone,
Irohazaka, Suzuka; Južna Koreja 1: Seoul; Kitajska 1: Tianmen). Imena modelov in znamk iz virov namenoma niso prepisana.

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | takin | TAKIN | kompaktni SUV (5 vrat, dvig), vse tri države; KR 1. in 3. mesto, CN 47 % trga | 4,6 m × 1,86 | bela, srebrna, sivomodra, biserna | [1], [3], [5] |
| 2 | makak | MAKAK | visok kei avto z drsnimi zadnjimi vrati, JP (kei 35–38 % trga; najbolj prodajan kei) | 3,4 m × 1,48 × 1,79 | bela, bež, svetlo modra, rožnata | [1], [2] |
| 3 | fazan | FAZAN | kompaktna limuzina (3 prostori), CN 37 % (limuzine in kombilimuzine), KR | 4,65 m × 1,8 × 1,45 | bela, srebrna, svetlo siva, rdeča | [3], [4], [5] |
| 4 | serau | SERAU | enoprostorec z drsnimi vrati, JP, KR 2. mesto, CN | 4,7 m × 1,75 × 1,87 | bela, srebrna, biserna | [1], [4], [5] |
| 5 | jak | JAK | lahki tovornjak s kabino nad motorjem (1 t), KR najbolj prodajano gospodarsko, CN | 5,1 m × 1,74 × 1,97 | bela, svetlo modra, svetlo siva, modra | [5], [6] |
| 6 | mandarinka | MANDARINKA | kei kombilimuzina z nižjo streho, JP | 3,4 m × 1,48 × 1,5 | bela, svetlo rumena, metina, sivka | [1], [2] |
| 7 | goral | GORAL | kompaktna kombilimuzina (hibrid), JP | 3,95 m × 1,7 × 1,45 | bela, srebrna, svetlo modra, staro rožnata | [2] |
| 8 | mocerad | MOČERAD | srednja limuzina (4 vrata), KR, CN | 4,95 m × 1,86 × 1,45 | bela, srebrna, svetlo siva, sivomodra, bež | [4], [5] |
| 9 | kiang | KIANG | srednji SUV s tremi vrstami sedežev, KR, CN | 4,8 m × 1,9 × 1,72 | bela, srebrna, bež, sivomodra, olivno siva | [4], [5] |
| 10 | luskavec | LUSKAVEC | majhen crossover, JP, CN | 4,2 m × 1,8 × 1,6 | bela, peščena, svetlo modra, opečnato rožnata, svetlo siva | [2], [4] |
| 11 | tanuki | TANUKI | kei tovornjak z odprtim kesonom, JP | 3,4 m × 1,475 × 1,8 | bela, srebrna, svetlo modra, kremna | [1] |
| 12 | zvizgac | ŽVIŽGAČ | mikro električni avto s 3 vrati, CN | 2,92 m × 1,49 × 1,6 | bela, marelična, mentolna, rožnata, svetlo modra | [3], [4] |
| 13 | orongo | ORONGO | srednji SUV, hibrid, mehke linije, CN | 4,74 m × 1,86 × 1,71 | modra, svetlo modra, sivomodra | [7] |
| 14 | dzeren | DZEREN | električni crossover s položnim zadkom, brez maske, KR | 4,75 m × 1,92 × 1,62 | modra, svetlo modra, jekleno modra | [8] |
| 15 | langur | LANGUR | dolga nizka električna limuzina, CN | 4,72 m × 1,85 × 1,44 | bela, biserno bela | [8] |
| 16 | harza | HARZA | majhen zaobljen električni hatchback, CN | 3,78 m × 1,715 × 1,54 | svetlo mentolna, bledo zelena | [7], [9] |
| 17 | muntzak | MUNTŽAK | kompaktna limuzina s 4 vrati, MY | 4,65 m × 1,815 × 1,445 | bela, srebrno bela, biserno bela | [10], [9] |
| 18 | mosusar | MOŠUSAR | limuzina s 4 vrati, ravne linije, MY | 4,67 m × 1,806 × 1,474 | srebrna, svetlo siva | [10], [9] |
| 19 | kamosika | KAMOŠIKA | mikro električni oglat avto s 3 vrati, CN | 2,92 m × 1,493 × 1,62 | svetlo modra | [7], [9] |
| 20 | siamang | SIAMANG | kompaktni električni SUV, CN | 4,455 m × 1,875 × 1,615 | modrozelena | [7], [8] |

Ime ŽERJAV je zasedeno (tovornjak v garaži, PR #1173), zato je limuzina FAZAN (zlati fazan, Kitajska; `ord` 143, predloga TAKIN,
znižana). Ime PANDA je tudi ime modela avtomobila; vozilo 4 je SERAU (japonski serau, gorska kozja antilopa; Matej 9. 12., `promet-zbirna-regije-0812`), narejen 9. 12. (`js/promet/serau.js`, `ord` 153): predloga MAKAK, podaljšana na 4,7 m, streha 0,08 m višje, medosje 3,06 m, kolesa r 0,31 m, loki na novih oseh; 1322 trikotnikov zunaj, 1328 znotraj.

Vozila 5–7 (`ord` 144–146): JAK (Tibet, Himalaja), predloga NOSAN, keson na okvirju nad zadnjimi kolesi (brez zadnjega loka);
MANDARINKA (mandarinka, raca Vzhodne Azije), predloga MAKAK z nižjo streho; GORAL (gorska kozja antilopa Vzhodne Azije), predloga ALPAKA.
Vsako do 1400 trikotnikov zunaj in znotraj (Normalni); preizkus `PROMET_VAZ_ID=<id> node tests/promet-vaz.test.mjs`. Matej 5. 12.: vsako pod 1400 (največ 1398); takin, makak, fazan poenostavljeni (manj stranic krogov, lok blatnika v 6 kot karoserija), obris in barve isti.

Vozila 8–12 (`ord` 147–151): MOČERAD (veliki kitajski močerad), predloga KARIBU, široka maska in svetlobni pas zadaj; KIANG (divji
osel Tibeta), predloga WAPITI, visoka pokončna maska; LUSKAVEC (kitajski luskavec), predloga OPOSUM; TANUKI (rakunasti pes, Japonska),
predloga NOSAN prek lupine JAKA, krajša in ožja (keson nad zadnjimi kolesi, kvadratni žarometi, reža namesto maske); ŽVIŽGAČ
(azijski divji pes), predloga LENIVEC, krajša in višja, zaprt nos, brez izpuha. Vsako do 1400 trikotnikov zunaj in znotraj (Normalni).

Vozila 13–20 (naročilo 3. 12., `ord` 260–267; drugačna oblika in razmerja od 1–12): ORONGO (tibetanska antilopa), predloga KOALA,
višja zaobljena streha, brez strešnih nosilcev; DZEREN (mongolska gazela), predloga KLJUNAŠ, streha položno do zadka, brez maske in
izpuha; LANGUR (opica Himalaje), predloga TJULENJ brez zimske opreme, brez izpuha; HARZA (rumenogrla kuna), predloga AGUTI, električna,
gladek zaprt nos, brez meglenk in izpuha; MUNTŽAK (muntžak, jelenček), predloga ARA, nizka limuzina; DŽEJRAN (gazela
srednje Azije), predloga VOLK, ravne linije; KAMOŠIKA (japonska gamsovka), predloga ŠČUREK, električna,
višja ravna streha z ostrejšimi robovi (drugačna od ŽVIŽGAČA); SIAMANG (gibon), predloga KARAKAL, električni, gladek nos, brez meglenk
in izpuha. Vsako do 1400 trikotnikov zunaj in znotraj (Normalni).

Viri (dostop 3. 12. 2026):
[1] trade.gov, Japan – Automotive (2024: 4,42 mio. novih vozil, kei 1,56 mio.); inovev.com, analiza 10. 5. 2025 (kei 38 %).
[2] javni zbirni pregled prodaje po modelih, Japonska, celo leto 2024; nippon.com, novica 12. 1. 2025.
[3] marklines.com, Automotive sales in China by month 2024 (CAAM: SUV 14,72 mio., limuzine in kombilimuzine 11,52 mio., MPV 1,05 mio.).
[4] carnewschina.com, 2024 best-selling sedan, SUV and MPV ranking in China (20. 1. 2025).
[5] javni zbirni pregled prodaje po modelih, Južna Koreja, celo leto 2024; focus2move.com, Korea best-selling cars 2024.
[6] just-auto.com, South Korea report (domača prodaja); statista.com, South Korea leading compact cars.
[7] carnewschina.com, podatkovna zbirka vozil (mere: dolžina, širina, višina, medosna razdalja); auto-data.net, tehnični podatki.
[8] proizvajalčev priročnik za lastnike (2017–2024), poglavje o merah in masah; carexpert.com.au, tehnični podatki.
[9] Wikipedia, članek o vozilu (mere).
[10] paultan.org in wapcar.my, tehnični podatki (dolžina, širina, višina, medosna razdalja).
