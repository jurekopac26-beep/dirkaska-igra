# Promet: Bližnji vzhod in Severna Afrika (`traffic: 'bv'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.bv`): United Arab Emirates, Qatar, Bahrain, Turkey, Morocco, Algeria, Tunisia.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet bv` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | gazela | GAZELA | kompaktna limuzina, 4 vrata, ločen prtljažnik | 4,5 m | bela, srebrna | ODMD 2024 (TR: limuzine 25,4 % novih, več v starem parku), AIVAM 2024 (MA), Focus2move 2024 (DZ), Berylls 2025 (AE) |
| 2 | karakal | KARAKAL | kompaktni SUV | 4,45 m | bela, svetlo siva | ODMD 2024 (TR: SUV 56,8 % novih), Berylls 2025 (AE, QA, BH) |
| 3 | fenek | FENEK | mali hatchback, 5 vrat | 4,05 m | rdeča, bela | automobile.tn 2024 (TN: najbolj prodajan), AIVAM 2024 (MA), Focus2move 2024 (DZ) |
| 4 | dromedar | DROMEDAR | visok kombi (lahki dostavnik), drsna vrata | 4,4 m | bela | TÜİK 2024 (TR: lahka tovorna vozila ~16 % parka), ODMD 2024 (258 tisoč lahkih gospodarskih), AIVAM 2024 |
| 5 | ibis | IBIS | srednja limuzina, 4 vrata (taksi) | 4,9 m | bela, krem, srebrna | Berylls 2025 (AE, QA, BH: limuzine z SUV 85 % registracij) |
| 6 | oriks | ORIKS | velik terenski SUV na okvirju | 4,95 m | bela, peščena, srebrna | Khaleej Times 2024 (AE: veliki SUV in poltovornjaki prevladujejo) |
| 7 | agama | AGAMA | enokabinski poltovornjak, dolg keson | 5,3 m | bela, krem, srebrna | automobile.tn 2024 (TN), Khaleej Times 2024 (AE) |
| 8 | magot | MAGOT | mikro hatchback (pogosto taksi) | 3,6 m | rumena, svetlo modra, bela | automobile.tn 2024 (TN: drugi najbolj prodajan) |
| 9 | hijena | HIJENA | kombibus z visoko streho (dolmuš, prevoz delavcev) | 5,4 m | bela, rumena, krem, svetlo modra | TÜİK 2024 (TR: minibusi ~1,6 % parka) |
| 10 | adaks | ADAKS | velik furgon z visoko streho, zaprte stranice | 5,9 m | bela, srebrna, svetlo modra, peščena | TÜİK 2024, ODMD 2024 |
| 11 | flamingo | FLAMINGO | lahki tovornjak s kabino nad motorjem in ravnim kesonom z aluminijastimi stranicami | 5,5 m | bela, kremasta, svetlo modra, svetlo siva | TÜİK 2024 (TR: tovornjaki ~3 %), Khaleej Times 2024 |
| 12 | arui | ARUI | dvokabinski poltovornjak, visoka hauba, črne obloge blatnikov | 5,3 m | bela, srebrna, svetlo siva, peščena | Khaleej Times 2024 (AE), automobile.tn 2024 (TN) |

Vrstni red: ocena pogostosti v prometu (novi in stari park skupaj; Turčija ima največ vozil v regiji, zato šteje največ). Vozila 1–8 so v
`js/promet/`; VARAN in GEKON sta preimenovana v AGAMA in MAKAK; MAKAK je nato (3. 12.) MAGOT (berberska opica, MA, DZ), ker je `makak` zaseden na
`promet/regija-vaz`. MUFLON (zaseden na `promet/regija-jev`) je bil DROPLJA, ta je zasedena na #1408, zato je 12 ARUI (grivasti ovn, MA, DZ, TN). Imena 9–12 preverjena
3. 12. (niso v `js/cars/` ne na vejah `origin/promet/*`). Barve: bela je v vseh sedmih državah najpogostejša.

Viri: ODMD, letno poročilo o prodaji 2024 (Turčija: 980 tisoč osebnih, 258 tisoč lahkih gospodarskih; SUV 56,8 %, limuzine 25,4 %);
TÜİK, motorna vozila 2024 (Turčija, park po vrstah); AIVAM, prodaja 2024 (Maroko: 176.401 novih, 19.262 lahkih gospodarskih);
automobile.tn, 20 najbolj prodajanih 2024 (Tunizija: 57.137 novih, mali in mikro hatchback na vrhu, enokabinski poltovornjak);
Focus2move, Alžirija 2024 (+77,5 %, mali avti in limuzine iz domače montaže); Berylls by AlixPartners, Middle East Mobility 2025
(ZAE: SUV in osebni 85 % registracij); Khaleej Times 2024 (ZAE: veliki SUV in poltovornjaki). Opis po obliki, brez znamk in modelov.

Trikotniki (3. 12.): vseh 12 ima `budget` največ 1400 zunaj in znotraj na Normal (kot veja AFR). Za to so ORIKS, AGAMA, GAZELA, KARAKAL,
FENEK in DROMEDAR izgubili drobce: aero letvi, notranje diske žarometov in meglenk, gumbe radia, notranje obroče prezračevanja; FENEK
in DROMEDAR nimata strešnih letev na Normal (ostanejo na High), FENEK eno senčno črto pasu. Oblika, dolžina in barve so enake.
