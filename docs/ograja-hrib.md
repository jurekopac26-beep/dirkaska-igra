# Ograja pred hribom: popis (24. 12. 2026)

Odločitev uporabnika 24. 12.: »Tam kjer je hrib ni treba da je ograja saj avto zapelje v hrib. Tako naredi za vse progr«. Istega dne potrjeno: z ograjo gre tudi nevidni zid (glej »Ali bi se spremenil trk«). Popis je nastal pred izvedbo; stolpci kažejo stanje pred njo.

**Izvedeno:** canaries (5 mest), izoard (1) in hakone (8 od 9): v `js/tracks/<id>.js` sta `def.hillAt` in `def.hills`, piše in preverja ju `tools/ograja-hribi.mjs`. Na hakone 4960–4994 m levo ograja ostane, ker je za njo 2–3 m širok jarek. caracoles, livorno in sipka v tej spremembi niso zajete.

Izmerjenih je vseh 72 nezamrznjenih prog, oba robova, na ~2 m (merilno orodje `tools/ograja-hrib.mjs` je samo v veji `popis/ograja-hrib-2412`: `node tools/ograja-hrib.mjs <proge> --out <mapa>`, nato `--povzetek` ali `--tabela <mapa>`). Meri se narisana ograja in tla v igri, ne resnični teren.

## Povzetek

**Kandidati: 36 mest, 1524 m na 6 progah.**

| Proga | mest | skupaj (m) | lastnik | ograja v viru (`docs/proge/<id>.md`) |
|---|---|---|---|---|
| caracoles | 16 | 654 | biketraveler | splošno: kjer teren pada in zunaj ovinkov (vsa mesta so zunaj ovinka) |
| hakone | 9 | 326 | jure.kopac26 | splošno: kjer teren pada in zunaj ostrejših ovinkov (vsa mesta so zunaj ovinka) |
| canaries | 5 | 224 | jure.kopac26 | ne: samo kjer teren pada |
| livorno | 4 | 232 | partyslo | splošno (ob cesti ograja z dvojnim valom), ne za to mesto |
| izoard | 1 | 46 | jure.kopac26 | splošno: kjer teren pada in zunaj ovinkov (vsa mesta so zunaj ovinka) |
| sipka | 1 | 42 | ni v delitvi | ne: samo kjer teren pada |

Na drugih 66 progah ni kandidata: ograje pred bregom ni ali pa je mesto med dvomljivimi. Lastniki so po delitvi na #1627.

## Predlagano pravilo za »hrib«

Tla za črto ograje, merjeno od ceste ob ograji navzgor:

- vsaj **0,6 m** pri 3 m, vsaj **1,5 m** pri 6 m in vsaj **3 m** nekje med 6 in 12 m za ograjo;
- do 18 m za ograjo nikjer več kot 0,3 m pod cesto (sicer je tam lahko padec);
- odsek je dolg vsaj 24 m; luknje do 8 m se zapolnijo.

Enako pravilo že velja na progi Chapman's Peak (`tools/chapman-hribi.mjs`).

## Ali bi se spremenil trk

- **Če odstranimo samo risbo ograje: ne.** Mesto in čas trka ostaneta enaka, ker avto ustavi črta ograje v modelu proge, ne risba. Avto bi se torej ustavil ob nevidnem zidu na vznožju brega.
- **Če naj avto res zapelje v hrib: da.** Za to je v igri že mehka meja `def.hills` (Chapman's Peak, Sa Calobra). Avto pelje do toliko dlje, kot kaže stolpec »trk dlje«, in se ustavlja postopno. Ocena, ne meritev: pri 8 m/s proti bregu in 3 m poti traja ustavljanje ~0,75 s.

**Odločeno (uporabnik, 24. 12.):** na vprašanje »Naj z ograjo odstranimo tudi nevidni zid, da avto res zapelje v breg, čeprav to spremeni trk?« je odgovoril »Da«.

Izvedba (canaries, izoard in hakone narejene, druge tri še ne):

- na 36 mestih iz tabele »Kandidati« gresta risba ograje in nevidni zid proč skupaj, v isti spremembi: ena proga = ena sprememba;
- breg se zapiše v `def.hills` iz terena, po vzoru `tools/chapman-hribi.mjs` in `tools/sacalobra-hribi.mjs`; »trk dlje« je ocena, končno mejo da orodje;
- to je delo na trkih, zato ga naredi seja za trke; najprej pogleda odprte veje svoje proge;
- pred `main` slike zdaj in potem ter test trka po vzoru `tests/chapman.test.js`;
- dvomljiva mesta v to odločitev niso zajeta.

## Slike

Veja `slike/ograja-hrib-2412`, mapa `ograja-hrib/`: levo zdaj, desno predlog brez ograje (livorno 11090 m, caracoles 8130 m, hakone 19835 m). Na desnih je v začasni kopiji igre skrita samo risba ograje; pri livornu je ostalo nekaj drobnih belih koščkov ograje.

## Kandidati

| Proga | od–do (m) | stran | ograja | ograja od asfalta (m) | peta brega za ograjo (m) | breg pri 3 / 6 m (m) | naklon (%) | trk dlje (m) | potrjena v viru |
|---|---|---|---|---|---|---|---|---|---|
| canaries | 1500–1524 | desno | odbojna | 11,2 | 2 | 0,7 / 2,7 | 51 | 5 | ne |
| canaries | 1556–1592 | desno | odbojna | 11,6 | 2,5 | 0,7 / 3,3 | 66 | 5 | ne |
| canaries | 3888–3948 | desno | odbojna | 11,6 | 2,5 | 0,5 / 2,5 | 51 | 5 | ne |
| canaries | 4354–4436 | desno | odbojna | 11,5 | 2,5 | 1,1 / 5 | 95 | 4 | ne |
| canaries | 4552–4574 | desno | odbojna | 11,6 | 2 | 0,8 / 2,5 | 52 | 5 | ne |
| caracoles | 1940–1976 | levo | odbojna | 11,2 | 0,5 | 2,3 / 6,7 | 114 | 3 | splošno (zunaj ovinka) |
| caracoles | 2116–2148 | desno | odbojna | 11,5 | 1 | 2,3 / 6,8 | 121 | 3 | splošno (zunaj ovinka) |
| caracoles | 2252–2294 | levo | odbojna | 11,5 | 1,5 | 2,2 / 6,6 | 117 | 3 | splošno (zunaj ovinka) |
| caracoles | 2570–2624 | levo | odbojna | 6,3 | 1 | 2,1 / 5,6 | 98 | 4 | splošno (zunaj ovinka) |
| caracoles | 2710–2750 | desno | odbojna | 8,1 | 1 | 2 / 6,5 | 113 | 3 | splošno (zunaj ovinka) |
| caracoles | 2866–2916 | levo | odbojna | 5,8 | 1,5 | 2 / 6,2 | 112 | 4 | splošno (zunaj ovinka) |
| caracoles | 3052–3090 | desno | odbojna | 10,2 | 1 | 2,5 / 6,9 | 121 | 3 | splošno (zunaj ovinka) |
| caracoles | 3264–3310 | levo | odbojna | 11,3 | 1 | 2,4 / 6,8 | 119 | 3 | splošno (zunaj ovinka) |
| caracoles | 3486–3532 | desno | odbojna | 10,9 | 1 | 2,5 / 6,8 | 117 | 3 | splošno (zunaj ovinka) |
| caracoles | 3722–3762 | levo | odbojna | 11,4 | 1 | 2,5 / 6,8 | 119 | 2,5 | splošno (zunaj ovinka) |
| caracoles | 4208–4254 | levo | odbojna | 11,5 | 1 | 2,2 / 6,8 | 118 | 3 | splošno (zunaj ovinka) |
| caracoles | 5106–5134 | desno | odbojna | 11,4 | 1,5 | 2 / 6,5 | 121 | 4 | splošno (zunaj ovinka) |
| caracoles | 8120–8180 | desno | odbojna | 7,4 | 1 | 1,8 / 5,8 | 104 | 4 | splošno (zunaj ovinka) |
| caracoles | 8248–8282 | levo | odbojna | 11,6 | 2 | 1,5 / 6,6 | 124 | 4 | splošno (zunaj ovinka) |
| caracoles | 8454–8480 | desno | odbojna | 11,5 | 2 | 1,1 / 5,6 | 102 | 4 | splošno (zunaj ovinka) |
| caracoles | 9164–9200 | desno | odbojna | 5,3 | 1,5 | 1,9 / 6,7 | 119 | 4 | splošno (zunaj ovinka) |
| hakone | 4006–4042 | levo | odbojna | 10,5 | 2,5 | 0,7 / 4,2 | 81 | 5 | splošno (zunaj ovinka) |
| hakone | 4960–4994 | levo | odbojna | 10,5 | 2,5 | 1,3 / 9,6 | 178 | 4 | splošno (zunaj ovinka) |
| hakone | 5436–5508 | levo | odbojna | 10,4 | 2 | 1 / 3 | 55 | 5 | splošno (zunaj ovinka) |
| hakone | 18759–18791 | desno | odbojna | 7,4 | 2 | 0,7 / 4,1 | 77 | 5 | splošno (zunaj ovinka) |
| hakone | 18937–18967 | desno | odbojna | 5,3 | 2,5 | 0,7 / 4,4 | 81 | 5 | splošno (zunaj ovinka) |
| hakone | 19047–19075 | levo | odbojna | 10,3 | 2,5 | 0,8 / 2,9 | 55 | 5 | splošno (zunaj ovinka) |
| hakone | 19323–19347 | desno | odbojna | 10,4 | 2 | 0,9 / 3 | 58 | 5 | splošno (zunaj ovinka) |
| hakone | 19451–19481 | levo | odbojna | 6,4 | 1,5 | 1,1 / 7,8 | 142 | 5 | splošno (zunaj ovinka) |
| hakone | 19833–19873 | desno | odbojna | 4,2 | 2 | 0,9 / 4,2 | 76 | 5 | splošno (zunaj ovinka) |
| izoard | 872–918 | desno | odbojna | 10,7 | 2 | 1,4 / 3,9 | 73 | 4 | splošno (zunaj ovinka) |
| livorno | 4680–4720 | desno | odbojna | 3,5 | 0,5 | 3,1 / 5,1 | 69 | 1,5 | splošno |
| livorno | 4800–4842 | levo | odbojna | 3,4 | 1 | 1,5 / 3,4 | 57 | 4 | splošno |
| livorno | 11074–11178 | levo | odbojna | 3,4 | 1 | 1,6 / 3,9 | 66 | 4 | splošno |
| livorno | 11409–11455 | desno | odbojna | 7,7 | 0,5 | 2,1 / 4,2 | 67 | 3 | splošno |
| sipka | 4446–4488 | levo | odbojna | 11,5 | 1,5 | 1,8 / 4,8 | 89 | 4 | ne |

Višine brega so mediane odseka, luknje do 8 m so zapolnjene, zato je posamezna številka lahko malo pod pravilom (canaries 3888–3948 m).

»Splošno (zunaj ovinka)«: opis proge pravi, da ograje stojijo na zunanji strani ovinkov, in mesto po krivini proge tam tudi leži; za to mesto posebej vira ni. Na progah canaries in sipka so ograje opisane samo tam, kjer teren pada, zato tu nimajo podlage. Na zunanji strani ovinka je vseh 32 mest razen štirih na progi livorno.

## Dvomljivo (ni med kandidati)

- **Breg šele dlje** (195 mest, 9611 m, 22 prog): tla so prvih nekaj metrov za ograjo ravna, breg se dvigne šele ~4–8 m za njo. Brez ograje bi se avto z `def.hills` (največ 5 m) ustavil na ravnem. Potrebna je odločitev: ograja ostane, ali pa se meja pomakne do brega.
- **Zid ali nizek parapet** (135 mest, 6669 m, 12 prog): kamen ali beton, večinoma visok 0,6–1,3 m; višji lahko držijo breg. Ostane, dokler vir ne pokaže drugače.
- **Dirkališče** (19 mest, 784 m, 4 prog): varnostne ograje ostanejo.
- Mrež ob strelah boksov in mest, kjer je za bregom prepad, meritev pred bregom ni našla.

| Proga | vzrok | mest | skupaj (m) | od–do (m), stran | lastnik |
|---|---|---|---|---|---|
| balea | breg šele dlje | 9 | 540 | 268–302 D, 512–570 D, 688–778 D, 1096–1128 D, 1184–1332 L, 2238–2268 D, 2314–2386 D, 2460–2504 D, 2896–2928 L | jure.kopac26 |
| balea | zid ali nizek parapet | 1 | 26 | 2068–2094 L | jure.kopac26 |
| canaries | breg šele dlje | 13 | 918 | 738–894 D, 1004–1096 D, 1122–1180 D, 1292–1336 D, 1526–1554 D, 2232–2328 D, 2620–2718 D, 2878–2992 D, 3362–3422 D, 3950–3998 D, 4082–4132 D, 4136–4160 L, 4192–4242 D | jure.kopac26 |
| caracoles | breg šele dlje | 10 | 446 | 1086–1154 L, 1348–1382 D, 2092–2114 D, 2374–2436 D, 3978–4018 D, 4460–4512 D, 4738–4786 L, 5288–5312 L, 7262–7312 L, 8764–8810 L | biketraveler |
| chamarel | breg šele dlje | 9 | 448 | 1162–1224 D, 1266–1318 D, 1384–1440 D, 1534–1592 D, 1662–1706 D, 2386–2426 D, 2514–2544 L, 2604–2658 L, 2834–2886 L | biketraveler |
| chapman | zid ali nizek parapet | 1 | 22 | 3834–3856 D | jure.kopac26 |
| cusco | breg šele dlje | 1 | 28 | 1698–1726 L | biketraveler |
| ghoufi | breg šele dlje | 1 | 22 | 1544–1566 D | biketraveler |
| gudauri | breg šele dlje | 8 | 366 | 838–886 D, 1334–1388 L, 1494–1546 L, 1608–1642 D, 2836–2892 L, 3916–3954 D, 4612–4660 D, 4672–4708 D | biketraveler |
| hakone | breg šele dlje | 52 | 2594 | 478–508 D, 826–872 D, 932–982 L, 1034–1076 D, 1304–1408 L, 1638–1692 L, 1810–1914 L, 2328–2364 L, 2378–2404 L, 2458–2534 L, 2582–2682 L, 2706–2784 L, 3088–3154 L, 3188–3228 L, 3270–3340 L, 3504–3632 L, 4816–4936 L, 5252–5292 L, 5762–5830 L, 6994–7042 D, 7038–7072 L, 7104–7136 L, 8056–8086 L, 8100–8128 L, 9722–9812 D, 11058–11084 D, 11264–11306 D, 11318–11346 D, 11422–11492 D, 11614–11666 D, 11826–11868 D, 12202–12228 D, 13584–13608 D, 16439–16473 L, 16673–16711 L, 17723–17751 L, 18521–18575 L, 18661–18701 L, 18841–18879 L, 19589–19617 D, 19745–19775 L, 20249–20309 L, 20933–20965 L, 21959–22003 L, 22063–22093 D, 22161–22189 D, 23493–23539 D, 24037–24087 D, 24161–24229 D, 24517–24547 D, 24595–24629 D, 26295–26327 D | jure.kopac26 |
| hakone | zid ali nizek parapet | 5 | 178 | 5294–5322 L, 7494–7544 D, 17805–17839 D, 19133–19175 D, 19915–19939 L | jure.kopac26 |
| harju | breg šele dlje | 4 | 178 | 186–256 D, 310–340 D, 456–492 D, 1900–1942 L | ni v delitvi |
| izoard | breg šele dlje | 13 | 448 | 66–94 D, 140–166 D, 284–310 L, 440–482 D, 940–996 L, 1112–1142 D, 1282–1332 D, 3399–3421 L, 3675–3709 L, 4155–4205 D, 4249–4285 D, 4441–4463 L, 4743–4769 D | jure.kopac26 |
| izoard | zid ali nizek parapet | 5 | 184 | 348–398 L, 1438–1464 L, 1724–1754 D, 3863–3895 D, 4061–4107 L | jure.kopac26 |
| kagerod | dirkališče | 1 | 24 | 1804–1828 D | partyslo |
| kanaba | breg šele dlje | 15 | 946 | 112–136 D, 642–724 L, 956–1014 L, 1248–1310 L, 1512–1570 L, 1614–1716 L, 2034–2162 L, 2532–2576 D, 2908–3010 D, 3254–3302 D, 3456–3508 D, 3598–3666 D, 3974–4028 D, 4300–4340 D, 4864–4888 L | biketraveler |
| koli | breg šele dlje | 1 | 36 | 3694–3730 L | partyslo |
| koror | breg šele dlje | 2 | 66 | 2144–2172 L, 2220–2258 L | partyslo |
| kotor | zid ali nizek parapet | 17 | 726 | 592–624 L, 1022–1082 D, 1482–1512 D, 2144–2180 D, 2388–2416 L, 2546–2600 L, 2732–2760 L, 2762–2786 L, 2850–2882 D, 3282–3306 L, 3562–3590 L, 3700–3766 L, 3854–3884 D, 3942–4000 D, 4408–4436 L, 4606–4658 L, 4802–4918 L | partyslo |
| livorno | breg šele dlje | 3 | 194 | 5462–5492 L, 11180–11232 L, 11471–11583 D | partyslo |
| llogara | breg šele dlje | 15 | 624 | 140–166 D, 1810–1902 L, 3772–3806 D, 4214–4272 L, 4366–4404 D, 4682–4730 L, 4864–4902 L, 4952–4992 L, 5717–5763 L, 5843–5891 L, 6203–6243 L, 6409–6435 L, 6777–6805 D, 6847–6881 L, 6895–6923 L | partyslo |
| mapileng | zid ali nizek parapet | 8 | 488 | 20–94 D, 254–304 D, 358–408 L, 724–766 L, 882–914 L, 1292–1378 D, 2068–2120 D, 2732–2834 D | partyslo |
| medeu | breg šele dlje | 5 | 307 | 240–282 L, 1036–1072 D, 1352–1420 D, 2968–2994 D, 4044–4179 D | partyslo |
| ngorongoro | zid ali nizek parapet | 6 | 304 | 656–706 D, 1272–1306 D, 1402–1468 D, 1518–1586 D, 1728–1784 D, 1868–1898 D | biketraveler |
| nring | dirkališče | 1 | 86 | 11780–11866 L | partyslo |
| pikesg | breg šele dlje | 1 | 26 | 5376–5402 L | biketraveler |
| portomoniz | breg šele dlje | 10 | 442 | 72–98 D, 890–914 L, 1226–1260 D, 1514–1584 L, 1756–1816 L, 2356–2394 D, 2546–2582 L, 2902–2930 D, 3104–3200 L, 3652–3682 D | partyslo |
| quezaltepeque | dirkališče | 2 | 70 | 1182–1228 L, 1734–1758 D | jure.kopac26 |
| rastro | zid ali nizek parapet | 21 | 1044 | 88–130 L, 132–174 L, 176–222 L, 406–446 D, 498–564 D, 602–652 L, 742–778 L, 854–936 L, 966–994 L, 1202–1232 D, 1556–1606 D, 1608–1700 D, 1734–1778 L, 1910–1936 L, 1938–1966 L, 2008–2046 D, 2048–2092 D, 2132–2208 L, 2304–2336 D, 2338–2402 D, 2432–2520 L | partyslo |
| rastro | breg šele dlje | 3 | 166 | 2568–2602 D, 2692–2778 D, 2888–2934 D | partyslo |
| sacalobra | zid ali nizek parapet | 29 | 1769 | 184–208 D, 192–216 L, 218–240 L, 254–302 L, 488–710 L, 722–764 L, 826–862 D, 874–900 D, 1040–1092 D, 1276–1412 D, 1666–1758 L, 2004–2034 L, 2074–2124 D, 2208–2282 L, 2404–2448 L, 2482–2546 L, 2562–2682 L, 2974–2998 L, 3038–3074 D, 3104–3126 L, 3194–3254 L, 3312–3418 L, 3432–3480 L, 3592–3644 D, 3706–3770 D, 3854–3886 D, 3898–3990 D, 4524–4582 D, 4618–4687 D | jure.kopac26 |
| santoantao | zid ali nizek parapet | 17 | 822 | 130–176 L, 622–678 L, 788–814 L, 1240–1264 D, 1284–1332 D, 1618–1660 L, 1892–1946 L, 2052–2078 L, 3148–3204 D, 3464–3534 D, 3614–3670 D, 3738–3806 D, 3880–3956 D, 4376–4422 D, 4523–4587 D, 4653–4679 L, 4873–4911 L | partyslo |
| sipka | breg šele dlje | 10 | 492 | 194–254 D, 574–618 D, 790–836 D, 1232–1258 D, 1534–1570 D, 1786–1862 D, 1970–2050 D, 2408–2444 D, 2868–2932 D, 4420–4444 L | ni v delitvi |
| spa | dirkališče | 15 | 604 | 1330–1362 L, 2862–2890 L, 3128–3168 D, 3190–3238 D, 3280–3304 D, 3562–3596 D, 3672–3700 D, 4770–4816 L, 4846–4868 L, 5273–5303 L, 5471–5535 L, 5725–5751 L, 5857–5989 L, 6433–6457 L, 6587–6613 L | jure.kopac26 |
| tatev | zid ali nizek parapet | 11 | 378 | 490–530 D, 2350–2374 L, 2628–2658 L, 3052–3078 D, 3912–3938 L, 4192–4228 L, 5456–5486 L, 5826–5862 D, 6120–6158 L, 6486–6514 D, 6852–6916 D | biketraveler |
| tianmen | zid ali nizek parapet | 14 | 728 | 290–330 L, 372–456 D, 670–694 D, 1052–1152 L, 1622–1678 D, 1694–1720 D, 2188–2212 L, 2330–2382 L, 2422–2460 D, 2462–2504 D, 2836–2904 L, 3552–3624 D, 3726–3758 L, 3828–3898 L | partyslo |
| trebevic | breg šele dlje | 9 | 282 | 736–758 L, 1096–1126 D, 1192–1216 L, 1242–1270 L, 1318–1346 D, 1388–1414 L, 1726–1768 D, 2076–2106 L, 3153–3205 D | biketraveler |
| ujarras | breg šele dlje | 1 | 42 | 148–190 D | partyslo |
