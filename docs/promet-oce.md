# Promet: Oceanija (`traffic: 'oce'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.oce`): Australia, Papua New Guinea, Fiji, Samoa, Palau.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet oce` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | kenguru | KENGURU | dvojna kabina, keson, 4×4 (lestvičasta šasija), zaščitni lok spredaj | 5,37 m | bela, srebrna, peščena | [1] [2] [4] |
| 2 | koala | KOALA | srednji SUV (samonosna karoserija) | 4,60 m | bela, srebrna, sivo modra, rdeča, peščena | [1] [2] |
| 3 | vombat | VOMBAT | velik terenski SUV na šasiji, 7 sedežev, škatlast | 4,90 m | bela, peščena, srebrna, svetlo bronasta | [1] [4] |
| 4 | dingo | DINGO | kompaktni hatchback, 5 vrat | 4,37 m | rdeča, bela, svetlo modra | [3] [5] |
| 5 | valabi | VALABI | majhen SUV / crossover | 4,35 m | bela, srebrna, svetlo modra, oranžna, peščena | [1] |
| 6 | emu | EMU | kombi / minibus (taksi, PMV), visoka streha | 5,30 m | bela, srebrna, svetlo modra, kremna | [4] [5] [6] |
| 7 | kljunas | KLJUNAŠ | električni srednji crossover, gladek nos | 4,75 m | bela, srebrna, svetlo modra, rdeča, svetlo siva | [1] |
| 8 | kazuar | KAZUAR | težak škatlast terenec, dolga zadnja kabina s klopmi (»troop carrier«) | 5,20 m | bela, peščena, svetlo siva, svetlo modro siva | [4] |
| 9 | kakadu | KAKADU | srednja hibridna limuzina (pogosto taksi) | 4,90 m | bela, srebrna, svetlo siva, svetlo modra, bež | [5] |
| 10 | kukabura | KUKABURA | majhen karavan, 5 vrat (rabljen uvoz) | 4,40 m | srebrna, bela, svetlo modra, bež, svetlo zelena | [5] [6] |
| 11 | kuskus | KUSKUS | enoprostorec (MPV), 7 sedežev | 4,60 m | bela, srebrna, svetlo modra, bež, svetlo bronasta | [5] |
| 12 | dugong | DUGONG | majhen avtobus (~22 sedežev), kratek nos, dvojna zadnja kolesa | 6,30 m | bela, kremna, svetlo modra, rumena, srebrna | [4] [7] |

Viri (pregledano 3. 12. 2026):
1. Avstralija, prodaja novih vozil 2025 (VFACTS): carsales.com.au, »VFACTS 2025: Toyota tops record year …«; FCAI, »Australia's new
   vehicle market remains resilient« (SUV ~60 %, lahka gospodarska ~21 %, osebni avtomobili 157 484, −22,6 %).
2. AAP, »Hybrids, SUVs and utes race away with 2025 car sales«.
3. ABS Motor Vehicle Census in BITRE Road Vehicles Australia (vozni park ~20 mio., velik delež manjših osebnih avtov in hatchbackov).
4. Papua Nova Gvineja: težki terenci s kabino ali dolgo zadnjo kabino ~30 % prodaje (2014: 30,1 %, 2017: 28,3 %), dvojna kabina 4×4,
   avtobus ~25 sedežev, minibusi PMV (bestsellingcarsblog.com, poročila PNG 2015 in 2018).
5. Fidži: rabljeni uvoz iz Japonske, najpogostejši kombi, limuzina in karavan srednjega razreda, MPV, hibridi, taksiji limuzine
   (Fiji Bureau of Statistics prek Pacific Data Hub; Fiji Sun 2021; fijivillage).
6. Samoa, LTA registracije 2000–2013 (osebni, pick-up, tovorni, kombi, avtobus, taksi) in Palau, uvoz pretežno iz Japonske
   (Pacific Data Hub; OEC).
7. Pacific Data Hub, registracije po kategorijah (avtobusi v Samoi in Fidžiju).

Kolesarjev in motoristov ni (pravilo regij). Vrste 1–12 so narejene (PR #1414; EMU iz predloge `kazuar.js`, ord 178; KAKADU iz IBIS, `promet/regija-bv`, ord 179; KUKABURA iz AKSOLOTL, `promet/regija-kar`, ord 180; KUSKUS iz BIVOL, `promet/regija-jaz`, ord 181; DUGONG iz EMU, ord 182). DUGONG je krajša izvedba (6,30 m namesto 7,00 m), ker `core.js` (physBad) vozil, daljših od 6,4 m, ne sprejme; zato ~22 sedežev. Vsa imena so 3. 12. preverjena prosta na vseh vejah `promet/*` (VARAN je zaseden na `promet/regija-jaz`). Vsako vozilo ima največ 1400 trikotnikov zunanje lupine.
