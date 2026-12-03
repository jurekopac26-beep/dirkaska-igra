# Promet: Severna Amerika (`traffic: 'sam'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.sam`): USA, Canada.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet sam` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Viri (prodaja in registracije)

- [Cox Automotive, napoved prodaje dec. 2025](https://www.coxautoinc.com/insights/cox-automotive-forecast-dec-2025-u-s-auto-sales-forecast/)
  (ZDA, 16,3 mio. vozil v 2025; deleži razredov: srednji SUV 16,8 %, kompaktni SUV 16,2 %; mesečne količine kompaktnih in srednjih limuzin).
- [Kelley Blue Book, 13. 1. 2026](https://mediaroom.kbb.com/2026-01-13-Kelley-Blue-Book-Report-As-America-Spends-a-Record-15-Billion-on-Full-Size-Pickup-Trucks-in-December,-New-Vehicle-Prices-Hit-New-High)
  (veliki poltovornjaki: več kot 233 tisoč v decembru, največ v petih letih).
- [Canadian Auto Dealer, »SUVs still own 2025« (podatki DesRosiers)](https://canadianautodealer.ca/2026/01/suvs-still-own-2025/)
  (Kanada: kompaktni SUV več kot 553 tisoč, veliki poltovornjaki 314 tisoč; rast majhnih kombijev in srednjih poltovornjakov).
- [Statistics Canada, prodaja novih vozil, dec. 2025](https://www.statcan.gc.ca/o1/en/app/9018-new-motor-vehicle-sales-december-2025)
  (»trucks« 88,0 % prodaje 2025: SUV, poltovornjaki, enoprostorci, kombiji; osebnih avtov 234 tisoč).
- Barve (ZDA, novi avti 2025, raziskava spletnega prodajnega portala Edmunds): bela 26 %, siva 19 %, srebrna 14 %, modra 9 %, nato
  rdeča; črna je izločena po pravilu (brez črnih in zelo temnih). Barva v igri je izbrana enakomerno iz palete vozila, zato ima
  vsaka paleta belo, srebrno ali sivo in modro, siva namesto bež ali opečnate pri KOJOTU, OPOSUMU in VILOROGU (seja P27).
- V prometu (vozni park) je več starejših limuzin, kot kaže prodaja: zato limuzini na 4. in 5. mestu.

## Seznam (po pogostosti v prometu, po obliki; brez znamk in modelov)

| # | vrsta | dolžina | vir (razred) |
|---|---|---|---|
| 1 | velik poltovornjak, dvojna kabina, 4 vrata, visok pokrov motorja | 5,9 m | KBB, DesRosiers (veliki poltovornjaki) |
| 2 | kompaktni crossover SUV, 5 vrat | 4,6 m | Cox, DesRosiers (kompaktni SUV, prvi razred v obeh državah) |
| 3 | srednji SUV s tremi vrstami sedežev | 5,0 m | Cox (srednji SUV) |
| 4 | kompaktna limuzina, 4 vrata | 4,65 m | Cox (kompaktne limuzine) |
| 5 | srednja limuzina, 4 vrata | 4,9 m | Cox (srednje limuzine) |
| 6 | majhen crossover, 5 vrat | 4,35 m | Cox (majhni SUV) |
| 7 | srednji poltovornjak, dvojna kabina | 5,4 m | DesRosiers (majhni poltovornjaki) |
| 8 | velik SUV na okvirju, tri vrste | 5,4–5,7 m | Cox (veliki SUV) |
| 9 | enoprostorec z drsnimi vrati | 5,15 m | StatCan (»trucks«: enoprostorci) |
| 10 | velik dostavni kombi z visoko streho | 6,0 m | DesRosiers (kombiji), StatCan |
| 11 | srednji crossover z dvema vrstama sedežev | 4,85 m | Cox (srednji SUV) |
| 12 | velik poltovornjak z enojno kabino (delovni) | 5,6 m | KBB (veliki poltovornjaki, flota) |

## Vozila

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | kojot | KOJOT | velik dvokabinski poltovornjak (vzor gvanako, višji nos, velika maska, V8) | 5,9 m | bela, srebrna, rdeča, modra, siva | Seznam 1 (KBB, DesRosiers); zunanji oklep 1394 / 1400 (P27: prej 1646) |
| 2 | rakun | RAKUN | kompaktni crossover SUV (vzor ocelot, 4,6 m, višja streha, velika maska s kromom, svetlobni pas zadaj) | 4,6 m | srebrna, bela, modra, siva, temno rdeča | Seznam 2 (Cox, DesRosiers); zunanji oklep 1390 / 1400 trikotnikov |
| 3 | wapiti | WAPITI | srednji SUV s tremi vrstami sedežev (vzor rakun, 5,0 m, višja oglata streha, široka kromirana letev spredaj, visoke kotne luči zadaj) | 5,0 m | bela, srebrna, siva, modra, bež | Seznam 3 (Cox) |
| 4 | skunk | SKUNK | kompaktna limuzina, 4 vrata (vzor rakun, nizka streha, ločen prtljažnik z robom spojlerja, široke zadnje luči s kromom) | 4,65 m | srebrna, bela, siva, modra, rdeča | Seznam 4 (Cox) |
| 5 | karibu | KARIBU | srednja limuzina, 4 vrata (lupina skunk, daljša in širša) | 4,9 m | bela, srebrna, siva, sivo modra, bež | Seznam 5 (Cox) |
| 6 | oposum | OPOSUM | majhen crossover, 5 vrat (lupina rakun, krajša in 7 cm nižja streha) | 4,35 m | gorčična, bela, srebrna, modra, siva | Seznam 6 (Cox) |
| 7 | baribal | BARIBAL | srednji dvokabinski poltovornjak (lupina kojot, 5,4 m, nižja streha, nagnjen pokrov motorja, ozki podolgovati žarometi ob širokem okvirju maske, i6) | 5,4 m | bela, srebrna, siva, opečnato rdeča, modra, peščena | Seznam 7 (DesRosiers); zunanji oklep 1396 / 1400 |
| 8 | grizli | GRIZLI | velik SUV na okvirju, tri vrste (lupina wapiti, 5,4 m, širši, pogon FR, V8, menjalnik in lok kojota; streha 1,78 m namesto 1,94 m, dvig ostane) | 5,4 m | bela, srebrna, siva, modra, rdeča | Seznam 8 (Cox); zunanji oklep 1382 / 1400 |
| 9 | pizmovka | PIŽMOVKA | enoprostorec (lupina wapiti, 5,15 m, 1,99 m širok; drsna vrata in nižji nos ostaneta) | 5,15 m | bela, srebrna, sivo modra, temno rdeča, bež | Seznam 9 (StatCan); zunanji oklep 1380 / 1400 |
| 10 | aligator | ALIGATOR | velik dostavni kombi z visoko streho (nova oblika, 6,0 m, 2,03 m širok, 2,75 m visok; dolg nagnjen pokrov motorja, posevno čelo strehe, zaprt tovorni del, drsna vrata desno, dvoje zadnjih vrat z oknoma, V6) | 6,0 m | bela, bela voznega parka, srebrna, svetlo siva, svetlo modra, rdeča | Seznam 10 (DesRosiers kombiji, StatCan); zunanji oklep 1359 / 1400 |
| 11 | klopotaca | KLOPOTAČA | srednji crossover, dve vrsti (lupina rakun, 4,85 m, 1,95 m širok, turbo i4) | 4,85 m | srebrna, bela, sivo zelena, modra, rdeča | Seznam 11 (Cox); zunanji oklep 1388 / 1400 |
| 12 | vilorog | VILOROG | delovni poltovornjak z enojno kabino (lupina kojot, 5,6 m, 2,03 m širok, klop, dolg tovorni del, visok raven pokrov motorja, velika maska s prečko, jeklena platišča, V8) | 5,6 m | bela, bela voznega parka, srebrna, modra, rdeča, siva | Seznam 12 (KBB, flota); zunanji oklep 1344 / 1400 |
