# Dolgi snop na svetlih stenah: meritve (main f7c88f8ad proti veji popravek/snop-stene-2512, HEAD e1d8c0956)

Veja: 7ecaa2cb8 (prvotni commit) + 35b54ec8e + e1d8c0956 (samo `js/render.js`, skupaj proti 7ecaa2cb8 18 vrstic dodanih, 7 odstranjenih).
Vse slike iz kamere za avtom, programski izris (brez grafične kartice). Razlika = največja razlika po kanalih (0–255).

## A. Cesta, črte, znaki, smerniki (noč, 1280×720, razred vsake točke iz prehoda z oznakami mrež)

Prvotni commit 7ecaa2cb8 proti main (NI enako):

| mesto | asfalt max / povp | smerniki max / povp | znaki max / povp | črte in drugo na cesti max / povp |
|---|---|---|---|---|
| portomoniz 1000 m | 12 / 0,013 | 131 / 45,9 | (ni znaka) | 22 / 1,27 |
| portomoniz 2594 m | 33 / 0,022 | 0 | (ni znaka) | 61 / 0,87 |
| chapman 55 m | – | 142 / 54,6 (svetlost 140 → 80) | 68 / 11,6 | 25 / 1,49 |
| chapman 975 m | 29 / 0,026 (jedro 6) | 148 / 11,7 | 130 / 44,6 (121 → 66) | 85 / 1,96 |
| caracoles 1028 m | 23 / 0,023 (jedro 7) | 96 / 5,48 | 134 / 85,6 (213 → 105) | 45 / 2,02 |
| caracoles 1868 m | 32 / 0,073 (jedro 6) | 2 | (ni v snopu) | 53 / 1,79 |

Končno stanje e1d8c0956 proti main:

| mesto | asfalt max / povp | smerniki max / povp | znaki max / povp | črte in drugo na cesti max / povp | stene, ograje (omejene) max |
|---|---|---|---|---|---|
| portomoniz 1000 m (po 35b54ec8e) | 12 / 0,001 (jedro 0) | 3 / 0,035 | (ni znaka) | 0 | – |
| portomoniz 2594 m (po 35b54ec8e) | 6 / 0,001 | 0 | (ni znaka) | 6 / 0,000 | 138 |
| chapman 55 m | 1 / 0,000 | 3 / 0,103 (140,0 → 140,0) | 11 / 0,259 (jedro 5 / 0,100) | 1 / 0,000 | 43 |
| chapman 975 m | 18 / 0,006 (jedro 2) | 2 / 0,024 | 40 / 1,092 (jedro 9 / 0,427; 121,4 → 120,9) | 85 / 0,150 (10 točk ene majhne mreže, druge do 2) | 99 |
| caracoles 1028 m | 0 | 0 | 14 / 0,748 (jedro 12 / 0,59; 212,6 → 212,2) | 0 | 97 |
| caracoles 1868 m | 0 | 0 | 0 | 0 | 122 |

»Jedro« = točke razreda brez roba. Preostanek pri znakih ni njihova osvetlitev:
- samo mreže znakov vidne, vse drugo skrito (caracoles 1028, chapman 975): main in veja enaki do točke (0 različnih točk);
- z izklopljenim sijem (bloom) je preostanek enak (znaki skupaj max 38, povp 0,683; jedro max 12, povp 0,399), torej ni sij; prihaja iz sosednjih omejenih površin (skala, zid za znakom) pri glajenju robov in pomanjšanju slike. Tudi mreže, ki niso Lambert, se ob robu spremenijo (max 41), čeprav jih popravek ne more doseči.
- chapman 975: 9–10 točk majhne mreže brez slike na cesti (Lamb108) se spremeni do 85; ni črta, ostaja omejena.

Kaj je v kodi:
- 35b54ec8e (9 dodanih, 7 odstranjenih): `propMatFar` (kopija `propMat` z `FAR_FULL`) za vrste post, dpost, gpost, sign, stop, warn, msign, bsign, nsign, isign, iblock, iboard, zaprta, vboard; `rsGlow` doda `FAR_FULL`; v senčilniku oglišč navzgor obrnjene ploskve (normala y nad 0,75–0,9) ne štejejo v omejeni delež (črte, tla, pločniki, sneg kot na main).
- e1d8c0956 (9 dodanih): `farSigns(world.root)` ob nalaganju odprte ceste označi z `FAR_FULL` mreže s sliko brez barv oglišč, pri katerih je vsaj petina trikotnikov velikosti znaka (0,6–1 m visoko, do 1 m široko).
- Stranski učinki: v mešanih mrežah znak + pasica (ujarras, ghoufi, cusco, koli, krasnahorka, katu, isuna, ouninpohja) so tudi pasice kot na main. Majhni znaki v mrežah pod petino ostanejo omejeni: caracoles (4 od 24 trikotnikov), chapman (4 od 48), krasnahorka (4 od 40), vrsic (64 od 352). Brez mreže znakov: harju, seoul, luanda, mombasa, isalo, portobelo, eljem, tapini, giza.
- Omejevalnik poleg sten in ograj stemni tudi strm teren v snopu (skala, brežina, rastlinje na pobočju: tianmen, kotor, sacalobra, katu, canaries).

## B. Zamrznjene proge (končno stanje, noč in večer, 640×360)

- suzuka (test), dades (pending), kudowa (pending), sogeri (test): enake do točke (0 spremenjenih, max 0).
- vrsic, hafit, ouninpohja so zamrznjene, a v `THAWED` (dolgi snop jim je vklopljen že na main), zato se spremenijo: vrsic noč 3,90 % točk, max 134 (večer 0,71 %, max 19); hafit noč 3,22 %, max 130 (večer 0,22 %, max 31); ouninpohja noč 2,69 %, max 129 (večer 0,46 %, max 58).

## C. Klici risanja in čas sličice (noč, 1280×720, 3 × 120 klicev `Render.frame` po 40 ogrevalnih, mediana v ms)

| proga | drevo | klici GL na sličico | mediane ms | programi senčil |
|---|---|---|---|---|
| portomoniz 3200 m | main (2 zagona) | 200–202 | 275,4 271,5 277,1 / 270,6 271,4 265,3 | – |
| portomoniz 3200 m | veja (2 zagona) | 200–202 | 280,1 282,6 292,2 / 268,5 269,5 276,0 | – |
| portomoniz 3200 m | prvotni commit | 200–202 | 274,3 282,4 285,3 | – |
| chapman 975 m | main (3 zagoni) | 202–204 | 329,3 328,7 327,4 / 330,2 334,2 331,7 / 350,7 342,1 330,0 | 53 |
| chapman 975 m | veja (3 zagoni) | 202–204 | 336,0 336,4 331,3 / 345,5 345,4 369,1 / 343,0 346,2 365,2 | 55 |

Klici risanja enaki (šteti klici GL; `renderer.info.render.calls` po sličici kaže samo zadnji prehod = 1 pri obeh). Dva programa senčil več. Čas: veja 0 do okoli 3 % nad main, razpon med zagoni istega drevesa je enako velik (±3 %); programski izris, sličica 270–350 ms, zato to ni mera za pravo grafično kartico. En zagon veje na chapman (349,6 371,8 346,8) je bil moten z drugim mojim programom in ni v tabeli.

## D. Vse žive proge, noč in večer (640×360; odprte ceste 4 mesta, krožne 3; pregorelo = največji kanal ≥ 250)

72 živih prog: 44 odprtih cest, 28 krožnih (nring, spa, rbring, bathurst, montreal, livorno, silkeborg, kagerod, sosnova, pembrey, kildare, bikernieki, london, zandvoort, tuzla, sepang, lombok, buriram, sakhir, lusail, riohondo, zurich, hakone, hiva, batangas, quezaltepeque, aguascalientes, envalira). Zraven 7 zamrznjenih za B.

Šum: hiva, luanda, portobelo (vsa mesta) in prva nočna slika pri isalo 375, isuna 609, savusavu 500, mombasa 505 se razlikujejo že main proti main (hiva noč max 21, večer max 37; isalo 196; isuna 210). Edina krožna proga z razliko je hiva, razlika je ta šum. eljem 678: slika veje v tabeli je motena (5 % točk, max 16); ponovitev: večer max 2, noč 0,40 % točk, max 33.

- open noc: 44 tracks, 176 pictures: burnt 0.0086% -> 0.0046%, changed px 1.485% (>8: 0.327%), max diff 218, brighter 0.0065%, identical tracks 0
- open vecer: 44 tracks, 176 pictures: burnt 0.0523% -> 0.0515%, changed px 0.324% (>8: 0.011%), max diff 69, brighter 0.0020%, identical tracks 0
- circuit noc: 28 tracks, 84 pictures: burnt 0.0024% -> 0.0024%, changed px 0.092% (>8: 0.000%), max diff 21, brighter 0.0010%, identical tracks 27
- circuit vecer: 28 tracks, 84 pictures: burnt 0.1006% -> 0.1006%, changed px 0.167% (>8: 0.003%), max diff 37, brighter 0.0062%, identical tracks 27
- frozen noc: 7 tracks, 27 pictures: burnt 0.0188% -> 0.0165%, changed px 1.453% (>8: 0.449%), max diff 134, brighter 0.0014%, identical tracks 4
- frozen vecer: 7 tracks, 27 pictures: burnt 0.1379% -> 0.1377%, changed px 0.207% (>8: 0.017%), max diff 58, brighter 0.0005%, identical tracks 4

| proga | vrsta | čas | slik | pregorelo prej % | potem % | spremenjenih px % | >8 % | največja razlika |
|---|---|---|---|---|---|---|---|---|
| aguascalientes | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| aguascalientes | circuit | vecer | 3 | 0.106 | 0.106 | 0.00 | 0.00 | 0 |
| balea | open | noc | 4 | 0.001 | 0.000 | 1.93 | 0.14 | 132 |
| balea | open | vecer | 4 | 0.033 | 0.033 | 0.11 | 0.01 | 15 |
| batangas | circuit | noc | 3 | 0.011 | 0.011 | 0.00 | 0.00 | 0 |
| batangas | circuit | vecer | 3 | 0.102 | 0.102 | 0.00 | 0.00 | 0 |
| bathurst | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| bathurst | circuit | vecer | 3 | 0.090 | 0.090 | 0.00 | 0.00 | 0 |
| bikernieki | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| bikernieki | circuit | vecer | 3 | 0.082 | 0.082 | 0.00 | 0.00 | 0 |
| buriram | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| buriram | circuit | vecer | 3 | 0.064 | 0.064 | 0.00 | 0.00 | 0 |
| canaries | open | noc | 4 | 0.008 | 0.000 | 2.90 | 0.49 | 114 |
| canaries | open | vecer | 4 | 0.050 | 0.050 | 0.08 | 0.01 | 18 |
| caracoles | open | noc | 4 | 0.000 | 0.000 | 0.29 | 0.08 | 77 |
| caracoles | open | vecer | 4 | 0.032 | 0.032 | 0.02 | 0.00 | 9 |
| chamarel | open | noc | 4 | 0.000 | 0.000 | 0.23 | 0.08 | 76 |
| chamarel | open | vecer | 4 | 0.037 | 0.037 | 0.03 | 0.00 | 24 |
| chapman | open | noc | 4 | 0.000 | 0.000 | 0.98 | 0.17 | 122 |
| chapman | open | vecer | 4 | 0.034 | 0.034 | 0.11 | 0.01 | 24 |
| cusco | open | noc | 4 | 0.000 | 0.000 | 0.50 | 0.09 | 92 |
| cusco | open | vecer | 4 | 0.030 | 0.030 | 0.04 | 0.00 | 33 |
| dades | frozen | noc | 4 | 0.001 | 0.001 | 0.00 | 0.00 | 0 |
| dades | frozen | vecer | 4 | 0.030 | 0.030 | 0.00 | 0.00 | 0 |
| eljem | open | noc | 4 | 0.007 | 0.007 | 3.00 | 0.15 | 92 |
| eljem | open | vecer | 4 | 0.119 | 0.119 | 3.04 | 0.01 | 52 |
| ella | open | noc | 4 | 0.000 | 0.000 | 0.34 | 0.08 | 45 |
| ella | open | vecer | 4 | 0.039 | 0.039 | 0.03 | 0.00 | 6 |
| envalira | circuit | noc | 3 | 0.012 | 0.012 | 0.00 | 0.00 | 0 |
| envalira | circuit | vecer | 3 | 0.144 | 0.144 | 0.00 | 0.00 | 0 |
| ghoufi | open | noc | 4 | 0.009 | 0.009 | 0.59 | 0.11 | 67 |
| ghoufi | open | vecer | 4 | 0.030 | 0.030 | 0.02 | 0.00 | 5 |
| giza | open | noc | 4 | 0.004 | 0.004 | 0.95 | 0.31 | 128 |
| giza | open | vecer | 4 | 0.026 | 0.026 | 0.11 | 0.08 | 21 |
| gudauri | open | noc | 4 | 0.000 | 0.000 | 0.54 | 0.09 | 93 |
| gudauri | open | vecer | 4 | 0.028 | 0.028 | 0.05 | 0.00 | 8 |
| hafit | frozen | noc | 4 | 0.008 | 0.004 | 3.22 | 0.37 | 130 |
| hafit | frozen | vecer | 4 | 0.048 | 0.047 | 0.22 | 0.01 | 31 |
| hakone | circuit | noc | 3 | 0.001 | 0.001 | 0.00 | 0.00 | 0 |
| hakone | circuit | vecer | 3 | 0.156 | 0.156 | 0.00 | 0.00 | 0 |
| harju | open | noc | 4 | 0.014 | 0.013 | 3.65 | 0.85 | 148 |
| harju | open | vecer | 4 | 0.290 | 0.290 | 0.18 | 0.00 | 32 |
| hiva | circuit | noc | 3 | 0.002 | 0.002 | 2.57 | 0.00 | 21 |
| hiva | circuit | vecer | 3 | 0.067 | 0.067 | 4.67 | 0.09 | 37 |
| isalo | open | noc | 4 | 0.007 | 0.006 | 1.85 | 0.26 | 218 |
| isalo | open | vecer | 4 | 0.030 | 0.030 | 0.11 | 0.00 | 27 |
| isuna | open | noc | 4 | 0.007 | 0.006 | 0.77 | 0.12 | 210 |
| isuna | open | vecer | 4 | 0.030 | 0.030 | 0.01 | 0.00 | 8 |
| izoard | open | noc | 4 | 0.008 | 0.001 | 1.88 | 0.74 | 151 |
| izoard | open | vecer | 4 | 0.029 | 0.029 | 0.09 | 0.01 | 18 |
| kagerod | circuit | noc | 3 | 0.002 | 0.002 | 0.00 | 0.00 | 0 |
| kagerod | circuit | vecer | 3 | 0.081 | 0.081 | 0.00 | 0.00 | 0 |
| kanaba | open | noc | 4 | 0.024 | 0.024 | 0.23 | 0.07 | 44 |
| kanaba | open | vecer | 4 | 0.030 | 0.030 | 0.02 | 0.00 | 6 |
| katu | open | noc | 4 | 0.000 | 0.000 | 1.93 | 0.35 | 134 |
| katu | open | vecer | 4 | 0.037 | 0.037 | 0.10 | 0.04 | 18 |
| kildare | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| kildare | circuit | vecer | 3 | 0.100 | 0.100 | 0.00 | 0.00 | 0 |
| killar | open | noc | 4 | 0.001 | 0.001 | 0.81 | 0.22 | 158 |
| killar | open | vecer | 4 | 0.033 | 0.033 | 0.11 | 0.01 | 69 |
| koli | open | noc | 4 | 0.008 | 0.008 | 3.48 | 0.84 | 120 |
| koli | open | vecer | 4 | 0.040 | 0.040 | 0.17 | 0.00 | 23 |
| koror | open | noc | 4 | 0.012 | 0.007 | 1.60 | 0.18 | 137 |
| koror | open | vecer | 4 | 0.032 | 0.032 | 0.03 | 0.00 | 26 |
| kotor | open | noc | 4 | 0.043 | 0.010 | 4.58 | 1.49 | 137 |
| kotor | open | vecer | 4 | 0.073 | 0.063 | 0.85 | 0.06 | 36 |
| krasnahorka | open | noc | 4 | 0.017 | 0.000 | 1.45 | 0.10 | 128 |
| krasnahorka | open | vecer | 4 | 0.044 | 0.041 | 0.51 | 0.03 | 23 |
| kudowa | frozen | noc | 4 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| kudowa | frozen | vecer | 4 | 0.033 | 0.033 | 0.00 | 0.00 | 0 |
| livorno | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| livorno | circuit | vecer | 3 | 0.066 | 0.066 | 0.00 | 0.00 | 0 |
| llogara | open | noc | 4 | 0.005 | 0.005 | 0.81 | 0.10 | 92 |
| llogara | open | vecer | 4 | 0.028 | 0.028 | 0.02 | 0.00 | 5 |
| lombok | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| lombok | circuit | vecer | 3 | 0.129 | 0.129 | 0.00 | 0.00 | 0 |
| london | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| london | circuit | vecer | 3 | 0.117 | 0.117 | 0.00 | 0.00 | 0 |
| luanda | open | noc | 4 | 0.001 | 0.001 | 3.30 | 0.43 | 138 |
| luanda | open | vecer | 4 | 0.033 | 0.033 | 1.42 | 0.02 | 47 |
| lusail | circuit | noc | 3 | 0.014 | 0.014 | 0.00 | 0.00 | 0 |
| lusail | circuit | vecer | 3 | 0.097 | 0.097 | 0.00 | 0.00 | 0 |
| mapileng | open | noc | 4 | 0.021 | 0.000 | 2.15 | 0.59 | 126 |
| mapileng | open | vecer | 4 | 0.028 | 0.028 | 0.17 | 0.03 | 26 |
| medeu | open | noc | 4 | 0.020 | 0.020 | 0.34 | 0.12 | 54 |
| medeu | open | vecer | 4 | 0.040 | 0.040 | 0.01 | 0.00 | 2 |
| mombasa | open | noc | 4 | 0.006 | 0.006 | 2.37 | 0.81 | 128 |
| mombasa | open | vecer | 4 | 0.034 | 0.034 | 0.15 | 0.01 | 15 |
| montreal | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| montreal | circuit | vecer | 3 | 0.099 | 0.099 | 0.00 | 0.00 | 0 |
| ngorongoro | open | noc | 4 | 0.000 | 0.000 | 0.20 | 0.01 | 25 |
| ngorongoro | open | vecer | 4 | 0.021 | 0.021 | 0.00 | 0.00 | 2 |
| nring | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| nring | circuit | vecer | 3 | 0.114 | 0.114 | 0.00 | 0.00 | 0 |
| ouninpohja | frozen | noc | 4 | 0.013 | 0.013 | 2.69 | 0.86 | 129 |
| ouninpohja | frozen | vecer | 4 | 0.298 | 0.298 | 0.46 | 0.00 | 58 |
| pembrey | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| pembrey | circuit | vecer | 3 | 0.073 | 0.073 | 0.00 | 0.00 | 0 |
| pikes | open | noc | 4 | 0.001 | 0.001 | 0.21 | 0.04 | 59 |
| pikes | open | vecer | 4 | 0.220 | 0.220 | 0.01 | 0.00 | 12 |
| pikesg | open | noc | 4 | 0.001 | 0.001 | 0.22 | 0.06 | 44 |
| pikesg | open | vecer | 4 | 0.256 | 0.256 | 0.01 | 0.00 | 10 |
| portobelo | open | noc | 4 | 0.001 | 0.001 | 3.41 | 0.29 | 163 |
| portobelo | open | vecer | 4 | 0.058 | 0.058 | 5.20 | 0.02 | 33 |
| portomoniz | open | noc | 4 | 0.013 | 0.000 | 1.70 | 0.24 | 133 |
| portomoniz | open | vecer | 4 | 0.040 | 0.035 | 0.05 | 0.02 | 26 |
| quezaltepeque | circuit | noc | 3 | 0.002 | 0.002 | 0.00 | 0.00 | 0 |
| quezaltepeque | circuit | vecer | 3 | 0.128 | 0.128 | 0.00 | 0.00 | 0 |
| rastro | open | noc | 4 | 0.001 | 0.001 | 0.22 | 0.06 | 55 |
| rastro | open | vecer | 4 | 0.031 | 0.031 | 0.07 | 0.00 | 7 |
| rbring | circuit | noc | 3 | 0.003 | 0.003 | 0.00 | 0.00 | 0 |
| rbring | circuit | vecer | 3 | 0.099 | 0.099 | 0.00 | 0.00 | 0 |
| riohondo | circuit | noc | 3 | 0.008 | 0.008 | 0.00 | 0.00 | 0 |
| riohondo | circuit | vecer | 3 | 0.067 | 0.067 | 0.00 | 0.00 | 0 |
| sacalobra | open | noc | 4 | 0.001 | 0.001 | 2.69 | 0.95 | 145 |
| sacalobra | open | vecer | 4 | 0.033 | 0.033 | 0.10 | 0.01 | 21 |
| sakhir | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| sakhir | circuit | vecer | 3 | 0.041 | 0.041 | 0.00 | 0.00 | 0 |
| santoantao | open | noc | 4 | 0.000 | 0.000 | 1.01 | 0.28 | 61 |
| santoantao | open | vecer | 4 | 0.037 | 0.037 | 0.11 | 0.00 | 17 |
| savusavu | open | noc | 4 | 0.000 | 0.000 | 1.26 | 0.24 | 168 |
| savusavu | open | vecer | 4 | 0.032 | 0.032 | 0.02 | 0.00 | 9 |
| seoul | open | noc | 4 | 0.001 | 0.001 | 1.68 | 0.35 | 112 |
| seoul | open | vecer | 4 | 0.034 | 0.034 | 0.13 | 0.00 | 33 |
| sepang | circuit | noc | 3 | 0.005 | 0.005 | 0.00 | 0.00 | 0 |
| sepang | circuit | vecer | 3 | 0.102 | 0.102 | 0.00 | 0.00 | 0 |
| silkeborg | circuit | noc | 3 | 0.002 | 0.002 | 0.00 | 0.00 | 0 |
| silkeborg | circuit | vecer | 3 | 0.103 | 0.103 | 0.00 | 0.00 | 0 |
| sipka | open | noc | 4 | 0.010 | 0.010 | 0.18 | 0.07 | 66 |
| sipka | open | vecer | 4 | 0.029 | 0.029 | 0.02 | 0.00 | 32 |
| sogeri | frozen | noc | 4 | 0.026 | 0.026 | 0.00 | 0.00 | 0 |
| sogeri | frozen | vecer | 4 | 0.370 | 0.370 | 0.00 | 0.00 | 0 |
| sosnova | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| sosnova | circuit | vecer | 3 | 0.067 | 0.067 | 0.00 | 0.00 | 0 |
| spa | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| spa | circuit | vecer | 3 | 0.141 | 0.141 | 0.00 | 0.00 | 0 |
| suzuka | frozen | noc | 3 | 0.014 | 0.014 | 0.00 | 0.00 | 0 |
| suzuka | frozen | vecer | 3 | 0.092 | 0.092 | 0.00 | 0.00 | 0 |
| tapini | open | noc | 4 | 0.000 | 0.000 | 0.88 | 0.17 | 76 |
| tapini | open | vecer | 4 | 0.053 | 0.053 | 0.06 | 0.00 | 35 |
| tatev | open | noc | 4 | 0.000 | 0.000 | 0.15 | 0.01 | 70 |
| tatev | open | vecer | 4 | 0.027 | 0.027 | 0.00 | 0.00 | 4 |
| tianmen | open | noc | 4 | 0.071 | 0.000 | 6.37 | 2.17 | 157 |
| tianmen | open | vecer | 4 | 0.047 | 0.030 | 0.60 | 0.12 | 38 |
| trebevic | open | noc | 4 | 0.000 | 0.000 | 0.25 | 0.07 | 59 |
| trebevic | open | vecer | 4 | 0.030 | 0.030 | 0.02 | 0.00 | 9 |
| tuzla | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| tuzla | circuit | vecer | 3 | 0.191 | 0.191 | 0.00 | 0.00 | 0 |
| ujarras | open | noc | 4 | 0.000 | 0.000 | 0.80 | 0.19 | 73 |
| ujarras | open | vecer | 4 | 0.036 | 0.036 | 0.06 | 0.00 | 15 |
| vaoala | open | noc | 4 | 0.054 | 0.054 | 0.67 | 0.12 | 115 |
| vaoala | open | vecer | 4 | 0.029 | 0.029 | 0.20 | 0.01 | 17 |
| vrsic | frozen | noc | 4 | 0.068 | 0.057 | 3.90 | 1.80 | 134 |
| vrsic | frozen | vecer | 4 | 0.084 | 0.084 | 0.71 | 0.11 | 19 |
| zandvoort | circuit | noc | 3 | 0.000 | 0.000 | 0.00 | 0.00 | 0 |
| zandvoort | circuit | vecer | 3 | 0.068 | 0.068 | 0.00 | 0.00 | 0 |
| zurich | circuit | noc | 3 | 0.004 | 0.004 | 0.00 | 0.00 | 0 |
| zurich | circuit | vecer | 3 | 0.122 | 0.122 | 0.00 | 0.00 | 0 |

## Pari slik (1280×720, `tools/shot.mjs --pred origin/main --lezece --velika`)

| slika | velikost | pregorelo prej % | potem % | spremenjenih % | >8 % | max |
|---|---|---|---|---|---|---|
| dez-tianmen/tianmen-2740m | 1280x720 | 0.000 | 0.000 | 2.42 | 0.95 | 127 |
| dez/portomoniz-3200m | 1280x720 | 0.079 | 0.000 | 6.01 | 4.16 | 194 |
| noc-cara/caracoles-1028m | 1280x720 | 0.014 | 0.014 | 0.38 | 0.12 | 97 |
| noc-chap/chapman-55m | 1280x720 | 0.000 | 0.000 | 0.33 | 0.03 | 44 |
| noc-chap/chapman-975m | 1280x720 | 0.000 | 0.000 | 1.26 | 0.08 | 99 |
| noc-harju/harju-2172m | 1280x720 | 0.071 | 0.071 | 4.86 | 2.53 | 146 |
| noc-kotor/kotor-4396m | 1280x720 | 0.136 | 0.002 | 7.09 | 2.94 | 138 |
| noc-kras/krasnahorka-509m | 1280x720 | 0.090 | 0.000 | 3.03 | 1.27 | 132 |
| noc-saca/sacalobra-738m | 1280x720 | 0.010 | 0.000 | 7.14 | 3.75 | 147 |
| noc/portomoniz-2570m | 1280x720 | 0.184 | 0.000 | 6.94 | 3.68 | 158 |
| noc/portomoniz-3200m | 1280x720 | 0.452 | 0.003 | 6.19 | 4.20 | 193 |
| noc/tianmen-2740m | 1280x720 | 0.120 | 0.000 | 3.09 | 1.31 | 122 |
| noc/tianmen-632m | 1280x720 | 0.157 | 0.000 | 2.47 | 1.28 | 154 |
| vecer-tianmen/tianmen-2740m | 1280x720 | 0.114 | 0.039 | 0.78 | 0.15 | 33 |
| vecer/portomoniz-3200m | 1280x720 | 1.330 | 1.315 | 3.80 | 2.15 | 39 |
