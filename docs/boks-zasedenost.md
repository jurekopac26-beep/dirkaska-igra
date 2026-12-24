# Zasedenost skupnega boksa

24. 12.; koda `_boxWait` in `pitStep` v `js/core.js`, test `tests/boks-zasedenost.test.js`.

## Napaka
Tekmeci imajo 12 boksov (`Track.crewBoxes`, 10 m narazen; igralčev je njegov). Tekmec dobi boks po mestu na startu (`_aiBox`, `j % 12`), zato si ga pri **več kot 12 tekmecih** delita dva ali trije. Avti v boksih so duhovi (`pitG`), zato trka ni: drugi zapelje v prvega in oba sta v popravilu na istem mestu.

Odločitev za postanek (`pitWant`) v `js/core.js`; zasedenost je preverjalo samo prvih troje:

| Vrstica | Razlog | Preveri boks |
|---|---|---|
| 9017 | odtrgano kolo | da, `_pitRoom` |
| 9026 | napačne gume | da, `_pitRoom` |
| 9031 | obrabljene gume | da, `_pitRoom` |
| 9035 | menjava ob dežju ali sušenju, `_tyresDue` | ne |
| 9045 | poškodba | ne, samo manj kot 3 v boksih |
| 9049 | prerezana ali počena guma | ne |
| 9055 | gorivo | ne |
| 8424 | strategija (`_stratStep`) | ne |

Varnostni avto (9259, 9316) boksa nima. Igralec (`js/game.js` 4019, 4020, 4028, 5227) ima svoj boks, tekmeci ga ne dobijo.

## Dokaz
Stalno seme, 4 krogi (dva iz istega boksa stoječa ali v popravilu, bližje od dolžine avta); pari in skupni čas:

| Proga, dirka, tekmeci | Prej | S popravkom |
|---|---|---|
| Rbring, gorivo, 21 | 4 (22,4 s; najdaljši 17,2 s, 0,1 m) | 0 |
| Spa, strategija, 21 | 1 (2,3 s) | 0 |
| Montreal, strategija, 21 | 3 (4,4 s) | 0 |
| Sepang, oboje, 21 | 3 (3,7 s) | 0 |
| Spa, gorivo, 30 | 14 (115 s) | 0 |
| Montreal, oboje, 32 | 1 (5,7 s) | 0 |
| Silkeborg, strategija, 40 | 17 (132 s) | 0 |

Za poškodbo, vreme in počeno gumo je dokaz samo branje kode; popravek velja za vse razloge, ker je pri vožnji v boks in ne pri odločitvi.

## Možnosti
- **A, čaka za boksom (izvedeno, priporočeno).** Drugi ustavi za dolžino avta zadaj in zapelje v boks, ko prvi odpelje. Tako je tudi v resnici, ko moštvo kliče oba avta. Izgubi čas prvega postanka.
- **B, zapelje naprej in pride krog pozneje.** Pri praznem gorivu ali počeni gumi ne pride do cilja, v zadnjih krogih pa postanek odpade. Ne priporočam.
- **C, prost sosednji boks.** Nihče ne čaka, a avto dela tuje moštvo; pri 30 in več tekmecih prostega boksa pogosto ni in je A vseeno potreben.

## Posledice
- Do 12 tekmecev je vse enako (`_gridN <= 13` takoj vrne 0). Fizika vožnje in odločitve o postanku so nespremenjene.
- Pri 21 tekmecih in privzetem semenu brez goriva in strategije ni bilo čakanja na nobeni od 19 prog. Z gorivom in strategijo se dirka spremeni na vseh 19: Aguascalientes, Batangas, Bathurst, Bikernieki, Buriram, Kagerod, Lombok, Lusail, Montreal, Pembrey, Quezaltepeque, Rbring, Riohondo, Sakhir, Sepang, Silkeborg, Spa, Tuzla, Zandvoort.
- V zgornjih dirkah pridejo vsi na cilj, število postankov je enako; čas zmagovalca se spremeni za −4 do +4 s, zadnjega za −1 do +29 s.
- Golden (samo primerjava): 553 od 560 enakih, `races.test.js` 395 od 400; vseh 12 razlik je Zürich. Koda brez popravka da na Zürichu iste izvlečke, torej razlika ni od tod.

## Kaj ostane
- Prvi po končanem delu počasi odpelje; takrat je lahko čakajoči za sekundo ali dve do ~0,6 m v avtu iz **sosednjega** boksa (Montreal do 2,6 m, skupaj 3,9 s).
- Trije avti za isti boks (nad 24 tekmeci): tretji čaka v sosednjem boksu in se lahko prekrije z avtom tam (Silkeborg 40: prej 1 par, 7 s; zdaj 4 pari, 27 s; v istem boksu po isti natančnejši meri, s celima avtoma, prej 20 parov in 153 s, zdaj 0). Rešitev bi bila vrsta na voznem pasu ali možnost C kot dopolnilo.
