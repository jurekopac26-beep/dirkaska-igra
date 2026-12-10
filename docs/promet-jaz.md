# Promet: Južna in Jugovzhodna Azija (`traffic: 'jaz'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.jaz`): India, Sri Lanka, Bhutan, Vietnam, Thailand, Malaysia, Indonesia, Philippines.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet jaz` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | mungo | MUNGO | kompaktni hatchback, 5 vrat | 3,8 m | rdeča, srebrna, bela | Indija SIAM 2024/25: osebni avti ~1,5 mio (hatchback največ); Indonezija LCGC 204.061 (2024) |
| 2 | bivol | BIVOL | nizek MPV, 7 sedežev | 4,4 m | srebrna, bela, bež | Indonezija Gaikindo 2024: MPV + LMPV 54 % prodaje, najbolj prodajano vozilo; Filipini, Indija (UV) |
| 3 | banteng | BANTENG | poltovornjak s podaljšano kabino | 5,3 m | bela, srebrna | Tajska FTI 2024: poltovornjaki največji segment (137.456 jan.–okt.); Filipini CAMPI: gospodarska 74 %; Malezija |
| 4 | varan | VARAN | majhen SUV pod 4 m | 3,99 m | modra, oranžna, bela | Indija SIAM 2024/25: UV 2,80 mio (65 % osebnih), največ pod 4 m; Malezija MAA |
| 5 | gavial | GAVIAL | majhna limuzina, 4 vrata | 4,4 m | bela, srebrna, bež, svetlo modra | Indija SIAM 2024/25 (limuzine v osebnih), Malezija MAA 2024, Tajska FTI 2024, Vietnam (prodaja) |
| 6 | makak | MAKAK | triciklični avtorikša, odprta kabina s streho | 2,62 m × 1,3 | rumeno-zelena, rumena, smetanova, svetlo modra | Indija SIAM: 741.420 triciklov (2024/25); Šrilanka DMT: 1,19 mio v voznem parku; tri kolesa samo videz, fizika 4 kolesa (odločitev 9. 12. 12.38) |
| 7 | nosan | NOSAN | mini tovornjak s kabino nad osjo in ravnim kesonom | 3,8 m | bela, rumena, svetlo modra, srebrna | Indija SIAM: gospodarska 956.671 (največ lahka); Indonezija, Filipini |
| 8 | lori | LORI | škatlast mikro kombi z drsnimi vrati | 4,0 m | bela, srebrna, svetlo modra, bež | Indija SIAM 2024/25 (segment kombijev v osebnih); Indonezija Gaikindo 2024 (lahka gospodarska, mestni kombiji javnega prevoza); Šrilanka DMT (vozni park) |
| 9 | gaur | GAUR | SUV s 7 sedeži na šasiji poltovornjaka | 4,8 m | bela, srebrna, peščena, sivo modra | Tajska FTI 2024 (PPV, SUV na šasiji poltovornjaka); Filipini CAMPI 2024 (SUV); Indonezija Gaikindo 2024 (SUV s 7 sedeži); Malezija MAA 2024 (SUV) |
| 10 | gibon | GIBON | jeepney (podaljšan avto z vzdolžnima klopema zadaj) | 6,0 m | krem, rumena, modra, rdeča, srebrna | Filipini: javni prevoz (Wikipedia, Jeepney); CAMPI 2024 (gospodarska vozila 74 %) |
| 11 | binturong | BINTURONG | kombi z visoko streho (kratek pokrov, drsna vrata, dvojna zadnja vrata) | 5,3 m | bela, srebrna, svetlo modra, bež, sivo zelena | Filipini, Tajska, Vietnam: prevoz potnikov (kombiji za 12–15 potnikov); CAMPI 2024 |
| 12 | duhec | DUHEC | mikro hatchback s petimi vrati (visoka streha, kratek pokrov, trivaljnik) | 3,5 m | bela, srebrna, rdeča, rumena, svetlo modra | Indija, Šrilanka (vozni park): najcenejši mestni avtomobili pod 3,6 m |
| 13 | nilgaj | NILGAJ | limuzina s 4 vrati | 4,58 m × 1,748 × 1,467 (medosje 2,589) | bela, srebrno bela, biserno bela | [a], [b] |
| 14 | anoa | ANOA | poltovornjak z dvojno kabino, visoka pokončna kvadratna maska | 5,325 m × 1,855 × 1,815 (medosje 3,085) | bela, kremno bela, biserno bela | [a], [c] |
| 15 | cital | ČITAL | majhen hatchback s 5 vrati | 4,14 m × 1,73 × 1,5 (medosje 2,55) | bela, srebrno bela, biserno bela | [a], [b] |
| 16 | tupaja | TUPAJA | majhna limuzina s 4 vrati (pod 4 m) | 3,995 m × 1,735 × 1,525 (medosje 2,45) | srebrna, svetlo srebrna | [d] |

Brez dvokolesnikov (Indija 19,6 mio na leto, večina prometa v Vietnamu in Indoneziji): pravila prometa jih izključujejo.

Viri: SIAM letna prodaja 2024/25 (outlookbusiness.com); JETRO o trgu Indonezije 2024 (jetro.go.jp/biz/areareports/2025/a5957b13d4abad41.html);
Gaikindo, LCGC 2024 (otodriver.com); Tajska FTI 2024 (bangkokpost.com/business/motoring/2931522, data.thaiauto.or.th Facts & Figures 2024);
Filipini CAMPI 2024 (gmanetwork.com/news/money/motoring/932813); Malezija MAA 2024 (paultan.org, 21. 1. 2025); Šrilanka DMT, vozni park
8,53 mio (dailymirror.lk, ft.lk, statistics.gov.lk/abstract2024/CHAP7/7.2.pdf).

Vozila 13–16 (naročilo 3. 12., `ord` 268–271; drugačna oblika in razmerja od 1–12): NILGAJ (indijska antilopa), predloga DELFIN, brez
strešne table taksija; ANOA (pritlikavi bivol Sulavezija), predloga ARUI, višja pokončna maska, brez meglenk; ČITAL (pegasti jelen
Indije), predloga FENEK; TUPAJA (drevesna rovka JV Azije), predloga KULAN, kratek zadek limuzine pod 4 m. Vsako do 1400 trikotnikov
zunaj in znotraj (Normalni); preizkus `PROMET_JAZ_ID=<id> node tests/promet-jaz.test.mjs`.

Viri za 13–16 (dostop 3. 12. 2026, samo mere): [a] paultan.org in wapcar.my, tehnični podatki; [b] carwale.com, tehnični podatki;
[c] autofun.co.th, tehnični podatki; [d] spinny.com, cars24.com in autocarindia.com, tehnični podatki.

## Stanje

- MUNGO, BIVOL, BANTENG, VARAN, GAVIAL, NOSAN, LORI, GAUR, GIBON, BINTURONG, DUHEC: narejeni (`js/promet/`, test `tests/promet-jaz.test.mjs` na Isuni), na veji `promet/regija-jaz`, PR #1413.
- #10–12 narejeni (GIBON, BINTURONG, DUHEC). #13–16 narejeni (NILGAJ, ANOA, ČITAL, TUPAJA; naročilo 3. 12.). #6 narejen: MAKAK (avtorikša, makak), po odločitvi 9. 12. 12.38
  (kartica promet-avtoriksa, odgovor 2): tri kolesa samo videz (`wheels.tri` v `js/render.js` nariše eno sprednje kolo), fizika in trki
  ostanejo na telesu s 4 kolesi kot pri drugih prometnih vozilih (`core.js`, trki in `_dent` nespremenjeni). Trk prometnih vozil pred
  `main` pregleda seja Trki (odločitev 12.42).
