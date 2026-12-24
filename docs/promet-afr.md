# Promet: Podsaharska Afrika (`traffic: 'afr'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.afr`): Kenya, Uganda, Tanzania, South Africa, Angola, Madagascar, Mauritius, Cape Verde.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet afr` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

Vrstni red: pogostost v prometu regije (Južna Afrika ima največji vozni park regije, zato njena prodaja šteje največ; v Vzhodni
Afriki prevladujejo rabljeni uvoženi karavani in terenci; minibus taksiji so povsod, malo jih je, a vozijo ves dan).

| # | id | IME | vrsta (po obliki) | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | surikata | SURIKATA | mestni hatchback, 5 vrat | 3,97 m | bela, srebrna, rdeča | [1], [2], [6] |
| 2 | nosorog | NOSOROG | dvokabinski poltovornjak | 5,3 m | bela, srebrna | [1], [3] |
| 3 | impala | IMPALA | kompaktni karavan, 5 vrat (rabljen uvožen) | 4,4 m | srebrna, bela, modra | [4], [5] |
| 4 | zirafa | ŽIRAFA | minibus z visoko streho, 14–15 sedežev (taksi) | 5,4 m | bela, belo-modra | [3], [5], [7] |
| 5 | gnu | GNU | enokabinski delovni poltovornjak z odprtim kesonom | 5,0 m | bela | [1], [3], [8] |
| 6 | kudu | KUDU | velik terenec na okvirju, 4x4 | 4,9 m | bela, srebrna, bež | [5] |
| 7 | okapi | OKAPI | kompaktni SUV (crossover) | 4,3 m | srebrna, rdeča | [1], [2] |
| 8 | njala | NJALA | kompaktna limuzina, 4 vrata | 4,4 m | srebrna, bela | [1], [4], [6] |
| 9 | zebra | ZEBRA | dostavni kombi (zaprt) | 4,7 m | bela | [4] |
| 10 | lemur | LEMUR | majhen enoprostorec, 7 sedežev | 4,3 m | srebrna, modra | [4] |
| 11 | galago | GALAGO | mikro hatchback | 3,6 m | rumena, oranžna, svetlo modra | [1], [2] |
| 12 | fosa | FOSA | star škatlast mali avto s 5 vrati (taksi) | 3,7 m | bež, kremna | [9] |
| 13 | bubal | BUBAL | zaobljen dvokabinski poltovornjak | 5,3 m | bela | [1], [3], [10] |
| 14 | dikdik | DIKDIK | majhen hatchback, 5 vrat | 4,0 m | srebrna | [2], [10] |
| 15 | serval | SERVAL | zaobljen mestni hatchback, 5 vrat | 3,85 m | rdeča | [2], [10] |
| 16 | elend | ELEND | širok oglat dvokabinski poltovornjak, kvadratna maska | 5,4 m | modra | [1], [3], [10] |
| 17 | oribi | ORIBI | cenen višji hatchback, 5 vrat | 4,1 m | srednje siva | [2], [10] |
| 18 | bongo | BONGO | dvokabinski poltovornjak, ostri robovi | 5,3 m | bela | [1], [3], [10] |
| 19 | topi | TOPI | limuzina, 4 vrata | 4,6 m | srebrna | [2], [10] |
| 20 | gepard | GEPARD | kompaktni SUV | 4,3 m | bela, rdeča | [2], [10] |
| 21 | ratel | RATEL | mikro hatchback, 5 vrat | 3,8 m | svetlo modra | [2], [10] |
| 22 | slon | SLON | terenec na okvirju, 7 sedežev | 4,8 m | bronasto rjava | [1], [3], [10] |
| 23 | pavian | PAVIAN | kompaktni SUV, ravni boki | 4,5 m | svetlejša siva | [2], [10] |
| 24 | marabu | MARABU | hatchback z zaobljenim zadkom, 5 vrat | 4,0 m | bela | [2], [10] |

Vozila 13–24 (P32, 3. 12.): drugi seznam najpogostejših vozil (potrdil uporabnik), `ord` 183–194; oblike drugačne od 1–12.

Imena: BIVOL je že na `promet/regija-jaz`, GAZELA in ORIKS na `promet/regija-bv`, zato KUDU in NJALA. Imena 9–12 (ZEBRA, LEMUR, GALAGO, FOSA)
so preverjena 3. 12.: niso med avti (`js/cars/`) in ne v drugih vejah `promet/*`. `ord`: 5–8 dobijo 135–138, ZEBRA 139; 140–148 in
171–178 imajo druge regije, zato LEMUR 149, GALAGO 150, FOSA 151 (preverjeno čez vse veje `promet/*` 3. 12.).

Trikotniki (O-3-14, 3. 12.): največ 1400 na vozilo v Normalnem (zunaj/znotraj). Stanje (Normalni; Visoki):

| vozilo | Normalni | Visoki | stanje |
|---|---|---|---|
| GNU | 1386/1042 | 1538/1398 | narejeno |
| KUDU | 1368/1042 | 1514/1398 | narejeno |
| IMPALA | 1398/1382 (prej 1782/1496) | 1550/1622 | spuščena; Visoki znotraj ima voznika z rokami (~240) |
| SURIKATA | 1394/1394 (prej 1726/1488) | 1534/1750 | spuščena: pasovi oken in boka ravni, manj segmentov |
| NOSOROG | 1392/1214 (prej 1702/1214) | 1638/1570 | spuščen: pasovi oken in boka ravni, manj segmentov; drobni deli samo v Visokih |
| ŽIRAFA | 1278/1306 (prej 1502/1306) | 1354/1662 | spuščena: okna, črte in stik vrat ravni (po odsekih) |
| OKAPI | 1398/1370 | 1546/1610 | narejeno (iz IMPALE: višji pas in streha, kolesa 0,345 m, črne obloge; notranjost dvignjena 0,08 m) |
| NJALA | 1246/1356 | – | narejena (limuzina iz IMPALE: zadnje steklo, prtljažnik, brez strešnih letev, brisalca in spojlerja) |
| ZEBRA | 1344/1074 | – | narejena (dostavni kombi iz ŽIRAFE: 4,7 m, medosje 2,55 m, streha 1,98 m, brez stranskih oken zadaj, pregrada in tovor) |
| LEMUR | 1256/1390 | – | narejen (enoprostorec iz OKAPIJA: streha 1,72 m, krajši pokrov motorja, brez črnih oblog in strešnih letev, tri vrste sedežev) |
| GALAGO | 1356/1394 | – | narejen (mikro hatchback iz IMPALE: 3,6 m, medosje 2,35 m, streha 1,52 m, kolesa 0,285 m s štirimi kraki, brez strešnih letev) |
| FOSA | 1332/1400 | – | narejena (star škatlast mali avto iz IMPALE: 3,7 m, medosje 2,35 m, nizka ravna streha 1,40 m z ostrimi robovi, navpične stranice, svetli odbijači, brez strešnih letev) |
| BUBAL | 1400/1214 | 1600/1570 | narejen (iz NOSOROGA: nižji zaobljen nos, streha cr 0,075, ovalni žarometi, črne obrobe blatnikov, stopnici, brez loka nad kesonom; 5,3 m, medosje 3,08 m) |
| DIKDIK | 1350/1362 | 1498/1602 | narejen (iz GALAGA, fizika SURIKATE: 3,97 m, medosje 2,47 m, nižja streha 1,47 m, višji pas, nagnjena zadnja vrata, nižji nos) |
| SERVAL | 1398/1400 | 1546/1640 | narejen (iz GALAGA, fizika SURIKATE z dolžino 3,85 m: streha v loku 1,50 m, zaobljeni robovi cr 0,1–0,12, kratek okrogel nos) |
| ELEND | 1394/1214 | 1554/1570 | narejen (iz BUBALA: oglat pokončen nos 1,17 m, ravna visoka streha 1,82 m, kvadratna maska, pravokotni žarometi, oglate obrobe blatnikov) |
| ORIBI | 1358/1362 | 1506/1602 | narejen (iz DIKDIKA, fizika SURIKATE z dolžino 4,1 m: ravna visoka streha 1,56 m, pokončna zadnja vrata, kratek visok nos) |
| BONGO | 1392/1214 | 1552/1570 | narejen (iz ELENDA: ostri robovi cr 0,004–0,012, nižji naprej nagnjen nos, ozki poševni žarometi, nizka široka maska, visok keson) |
| TOPI | 1282/1380 | 1424/1620 | narejen (iz NJALE, dolžina 4,6 m: daljši nos in prtljažnik, višji zadek, strmejše zadnje steklo, nižja streha 1,43 m) |
| GEPARD | 1400/1374 | 1548/1614 | narejen (iz OKAPIJA: streha pada proti zadku, pas se dviga, bolj nagnjena zadnja vrata, nižji nos) |
| RATEL | 1372/1394 | 1524/1634 | narejen (iz GALAGA, dolžina 3,8 m: nižja zaobljena streha 1,49 m, cr 0,08, dolgo nagnjeno vetrobransko steklo, nagnjena zadnja vrata) |
| SLON | 1398/1064 | 1544/1420 | narejen (iz KUDUJA, dolžina 4,8 m: streha pada proti zadku, nagnjena zadnja vrata, nižji zaobljen nos) |
| PAVIAN | 1390/1362 | 1538/1602 | narejen (iz OKAPIJA, dolžina 4,5 m: ravni pokončni boki, ravna visoka streha 1,66 m, pokončna zadnja vrata, visok raven nos) |
| MARABU | 1392/1390 | 1540/1630 | narejen (iz SERVALA, dolžina 4,0 m: zaobljen zadek, streha pada v loku, nizek pas, kratek nos) |

Viri (statistike registracij in prodaje; samo vrste vozil, brez znamk in modelov v igri):

- [1] NAAMSA, letna prodaja 2025 (Južna Afrika): 596.818 novih vozil, osebni 422.292 (70,8 %), lahka gospodarska (poltovornjaki in
  minibusi) 143.637 (24,1 %); najbolj prodajano vozilo leta je dvokabinski/enokabinski poltovornjak. (poročila TimesLIVE, Engineering
  News, Lightstone, jan. 2026)
- [2] Mesečni seznami najbolj prodajanih osebnih vozil v Južni Afriki 2025 (Cars.co.za, NAAMSA): na vrhu majhni hatchbacki in
  kompaktni crossoverji.
- [3] Cars.co.za, »SA's best- and worst-selling bakkies of 2025« (NAAMSA): poltovornjaki prvih treh razredov, dvokabinski vodijo.
- [4] KNBS Economic Survey 2025 (Kenija, nove registracije 2024): karavani in terenci (»station wagons«) 64.204 od 93.646, limuzine
  −15,9 %, dostavni kombiji in poltovornjaki 5.879, avtobusi in minibusi (matatu) −53,5 %. (Business Daily, The Star)
- [5] Uvoz rabljenih vozil iz Japonske v Tanzanijo, Kenijo, Ugando (OEC 2023, poročila 2024): karavani, terenci, minibusi.
- [6] Statistics Mauritius, »Road Transport and Road Traffic Accident Statistics« jan.–jun. 2024: 692.798 vozil, 55,4 % osebni,
  dvokabinski poltovornjaki in vozila dvojne rabe.
- [7] Študije prevoza v Luandi (ISCTE, 2002; poročila 2025): modro-beli minibus taksiji (»candongueiros«) prepeljejo večino potnikov.
- [8] Javni prevoz na Zelenortskih otokih (»aluguer«): poltovornjaki s klopmi in minibusi (pregledni članki).
- [9] Antananarivo: stari škatlasti mali avti kot taksiji (pregledni članki o mestnem prevozu; podrobnejši vir poišče seja vozila).
- [10] Mere razredov (dolžina, medosje, širina, višina) iz javnih tehničnih podatkov najbolj prodajanih vozil teh razredov v Južni
  Afriki (specifikacije na Cars.co.za, 2025); v igri samo razred in mere, brez znamk in modelov.

Opombe za oblike: vsaka oblika svoja (enak razred in razmerja, brez značilnih potez resničnih vozil). Minibus taksi brez napisov in
logotipov; barvni pas samo kot pas.
