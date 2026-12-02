# Pregled vožnje, skupina 4

Odločitev O-1-24 (#1161). Proge: kotor, krasnahorka, livorno, llogara, lombok, luanda, lusail, mapileng, medeu, mombasa.
Svež `main` (1. 12. 2026), avtopilot in AI v Node (`tests/lib`): cela dirka, suho in mokro, z 12 in s 3 tekmeci; sled posameznih avtov.
Preverjeno: zatikanje, padec pod teren, NaN, nevidne stene (zadetki sten po odsekih), AI izven ceste, reševanje (»Na progo«),
štetje krogov in cilj, štart in mreža, opombe sovoznika; testi prog s `PROGE` (vsi zeleni: proge, grid, hudsigns, corner, junctions, cilj-odprte-ceste).
Ni preverjeno v brskalniku: zatikanje sličic, prikaz kronometra (ostane za skupni krog).

Odprti PR-ji z datotekami teh prog (tam samo zapis, brez popravkov): #1240 kotor, #1235 krasnahorka, #1220 livorno,
#1253 llogara, #1100 lombok, #1196 luanda, #1225 lusail, #1236 mapileng, #1203 medeu, #1233 mombasa.
Veji `dodelava/mombasa` in `dodelava/livorno` dasta enake rezultate kot `main` (spodnjega ne popravita).

| proga | ugotovitev | resnost | predlog | PR popravka |
|---|---|---|---|---|
| mombasa | AI in avtopilot zapeljejo 7–11 m z asfalta na istih mestih: s≈417 (sklop levo/pravokotno desno 360–400), s≈1104 (lom R 5,9 m pri 1098), s≈1436–1485 (R 8,1 m, ~100° v 10 m). Vzrok: lomi črte OSM na križiščih. | srednja | V #1233 zgladiti črto ali razširiti cesto na teh križiščih. | #1339 (zaobljena križišča, O-1-29) |
| mombasa | Po širokem zavoju AI obtiči ob steni 6–11 m od ceste (suho AI11 s 2645, mokro AI8 s 2053), igra ga reši po 3,5 s. | nizka | Isto kot zgoraj (posledica lomov); AI ne vzvozi, glej livorno. | ni popravljivo brez fizike/trkov (#608; izleti z lomov odpravljeni v #1339) |
| livorno | Po stiku z drugim AI in vrtenju AI obtiči čelno ob steni (suho AI8 s 5157 in 8548, AI17 s 3324, AI20 s 6882; mokro AI15 s 520): plin 0,8, volan 0, brez vzvratne; reševanje po 3,5 s. Dirka se konča, izgubi čas. | nizka | Ne popravljam (AI po trku, vpliva na vse zlate dirke): za temo Trki, morda vzvratna vožnja AI pred reševanjem. | ni popravljivo brez fizike/trkov (#608) |
| llogara | Avtopilot igralca (samo suho) zapelje 10,5 m z asfalta pri s≈520. AI tekmeci ne. | nizka | Brez ukrepa; podobno na referenčni izoard (s 422). | ni popravljivo brez fizike/trkov (lasnica R≈10 m je prava, rob se ne prepogne) |
| luanda | Samo 3 opombe sovoznika na 3,8 km (druge proge 4–49). | nizka | Preveriti v #1196, ali so ovinki res tako blagi. | ni napaka: že surova črta OSM ima samo 2 ostrejša sklopa (1,66 in 1,88 km) |
| kotor | 12 serpentin R 7–9 m (resnične); AI jih vozi brez težav, ni zatikanja. | — | Brez napak. | — |
| krasnahorka | Brez napak. | — | — | — |
| lombok | Brez napak. | — | — | — |
| lusail | Brez napak. | — | — | — |
| mapileng | En ovinek R 7,5 m (s 654) brez težav; igralec z mreže 12 konča 10./8. (kratka 1,46 km). | — | Brez napak. | — |
| medeu | Brez napak. | — | — | — |

Vse proge: vsi avti pridejo v cilj (suho, mokro, 3 in 12 tekmecev), krogi pravilni, brez NaN, brez vožnje pod terenom.
Popravki po O-1-29 (#1161): stolpec »PR popravka«; ena proga na PR, veja `popravek-voznje/<proga>`.
