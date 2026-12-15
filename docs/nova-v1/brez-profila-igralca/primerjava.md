# Fizika Test V1 – primerjava meritev (samodejno iz surovih podatkov)

Ustvarjeno z `node tools/nova/v1-primerjava.js`. Vse številke so izmerjene, nobena ni ocenjena. Prej: `A-prej.json.gz` (commit 38626f2), `B-prej.json.gz` (commit 38626f2). Potem: `A-potem-d1ceff4.json.gz` (commit d1ceff4), `B-potem-d1ceff4.json.gz` (commit d1ceff4).

Pogoji: fizika nova, suho poletje, korak 1/120 s, privzete gume in gorivo, pomoč pri driftu Visoka (privzeta), slog Običajen, kjer ni napisano drugače. Stolpec »ocena« je izpolnjen samo, kjer obstaja cilj (glej `porocilo.md`).

## pico – cestni avto (FF)

| skupina | meritev | enota | prej | potem | razlika | sprememba | cilj | ocena |
|---|---|---|---:|---:|---:|---:|---|---|
| 1 Bočni pospešek | Največji bočni pospešek, 60 km/h | g | 2,335 | 0,993 | -1,342 | -57,5 % | 0,95–1,05 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 100 km/h | g | 2,286 | 0,987 | -1,299 | -56,8 % | 0,95–1,05 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 160 km/h | g | 2,258 | 0,997 | -1,261 | -55,8 % | 0,95–1,05 g (naloga) | v cilju |
| 1 Bočni pospešek | Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h | g | 2,218 | 0,986 | -1,232 | -55,5 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h | m | 23,94 | 36,40 | +12,46 | +52,0 % |  |  |
| 2 Zaviranje | Srednji pojemek 100–0 km/h | g | 1,643 | 1,080 | -0,563 | -34,3 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Srednja | m | 23,94 | 36,40 | +12,46 | +52,0 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Nizka | m | 23,94 | 38,22 | +14,28 | +59,6 % |  |  |
| 2 Zaviranje | Zavorna pot 200–0 km/h | m | 86,15 | 126,71 | +40,56 | +47,1 % |  |  |
| 2 Zaviranje | Pol zavore 100–0 km/h | m | 43,58 | 47,71 | +4,13 | +9,5 % |  |  |
| 2 Zaviranje | Srednji zdrs sprednjih koles med zaviranjem (ABS) | delež | — | 0,127 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju; stari model te številke nima |
| 2 Zaviranje | Utripanje ABS | Hz | — | 8,90 | — | — |  | stari model te številke nima |
| 3 Pospeševanje | Pospešek 0–100 km/h | s | 3,29 | 5,34 | +2,05 | +62,3 % |  |  |
| 3 Pospeševanje | Pospešek 0–200 km/h | s | 9,70 | 13,39 | +3,69 | +38,0 % |  |  |
| 3 Pospeševanje | Najvišja hitrost | km/h | 226,30 | 225,80 | -0,50 | -0,2 % |  |  |
| 4 Podkrmarjenje | Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari) | ° | 0,92 | 2,06 | +1,14 | +123,9 % |  |  |
| 4 Podkrmarjenje | Gradient podkrmarjenja, 100 km/h | °/g | -0,26 | 1,05 | +1,31 | +503,8 % |  |  |
| 4 Podkrmarjenje | Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko) | × | 0,45 | 0,58 | +0,13 | +29,9 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s | × | 0,26 | 0,25 | -0,01 | -3,1 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s | × | 2,99 | 1,33 | -1,67 | -55,6 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): rep ven | ° | 3,94 | 0,61 | -3,33 | -84,5 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje) | × | 1,34 | 1,21 | -0,14 | -10,2 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Zavora 60 % v ovinku (100 km/h): rep ven | ° | 9,95 | 0,00 | -9,95 | -100,0 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku (60 km/h): rep ven | ° | 0,02 | 1,23 | +1,21 | +6050,0 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku, pomoč Nizka: rep ven | ° | 0,05 | 0,71 | +0,66 | +1320,0 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku, pomoč Nizka: rep ven | ° | 5,56 | 0,65 | -4,91 | -88,3 % |  |  |
| 6 Stabilnost | Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha) | % | 0,00 | 0,00 | 0,00 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| 6 Stabilnost | Sinus z zadržkom: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Stopnica volana: prenihaj zasuka | % | 10,70 | 16,10 | +5,40 | +50,5 % |  |  |
| 6 Stabilnost | Stopnica volana: odziv 10–90 % | s | 0,09 | 0,13 | +0,03 | +35,9 % |  |  |
| 6 Stabilnost | Močan sunek (2,5 rad/s), umirjen voznik: umiritev | s | 0,69 | 0,48 | -0,21 | -30,4 % |  |  |
| 6 Stabilnost | Močan sunek, umirjen voznik: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Močan sunek, grob voznik (plin ostane): zavrtel | da/ne | ne | ne | — | — |  | enako |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume) | ° | 7,06 | 7,31 | +0,25 | +3,5 % | 5–8° (naloga) | v cilju |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h | ° | 7,09 | 6,16 | -0,93 | -13,1 % |  | brez cilja: Visoka drži volan malo pod vrhom gume |
| 7 Gume in zdrs | Kot zdrsa zadnjih koles na meji, 100 km/h | ° | 6,16 | 4,10 | -2,06 | -33,4 % |  | brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume |
| 7 Gume in zdrs | Bočni kot karoserije na meji, 100 km/h | ° | 17,93 | 3,08 | -14,85 | -82,8 % |  |  |
| 7 Gume in zdrs | Prehod čez travo (pas): največji skok bočnega pospeška | g | 2,457 | 0,128 | -2,329 | -94,8 % |  |  |
| 7 Gume in zdrs | Zaviranje z enima kolesoma na travi: odmik | m | 0,29 | 0,04 | -0,25 | -86,2 % |  |  |
| 7 Gume in zdrs | Široko na travo in nazaj: največji zdrs ob vrnitvi | ° | 1,41 | 0,69 | -0,72 | -51,1 % |  |  |
| 8 Lovljenje | Ročna zavora 0,8 s v ovinku (80 km/h): rep ven | ° | 2,04 | 7,30 | +5,26 | +257,8 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: umiritev po spustu | s | 0,00 | 0,20 | +0,20 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: menjave strani zdrsa | krat | 0,00 | 0,00 | 0,00 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora in lovljenje s protivolanom: umiritev | s | 0,00 | 0,17 | +0,17 | — |  |  |
| 8 Lovljenje | Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan) | volan | 0,13 | 0,42 | +0,29 | +223,1 % |  |  |
| 8 Lovljenje | Lovljenje: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora v ovinku, pomoč Nizka: rep ven | ° | 2,71 | 8,87 | +6,16 | +227,3 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane, pomoč Nizka: umiritev | s | 0,00 | 0,27 | +0,27 | — |  |  |
| 8 Lovljenje | Lovljenje, pomoč Nizka: zavrtel | da/ne | ne | ne | — | — |  | enako |

## kaze – sportni RWD

| skupina | meritev | enota | prej | potem | razlika | sprememba | cilj | ocena |
|---|---|---|---:|---:|---:|---:|---|---|
| 1 Bočni pospešek | Največji bočni pospešek, 60 km/h | g | 2,179 | 1,043 | -1,136 | -52,1 % | 1,05–1,20 g (naloga) | bližje cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 100 km/h | g | 2,205 | 1,042 | -1,163 | -52,7 % | 1,05–1,20 g (naloga) | bližje cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 160 km/h | g | 2,234 | 1,041 | -1,193 | -53,4 % | 1,05–1,20 g (naloga) | bližje cilju |
| 1 Bočni pospešek | Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h | g | 2,149 | 1,039 | -1,110 | -51,7 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h | m | 23,90 | 35,15 | +11,25 | +47,1 % |  |  |
| 2 Zaviranje | Srednji pojemek 100–0 km/h | g | 1,645 | 1,119 | -0,526 | -32,0 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Srednja | m | 23,90 | 35,15 | +11,25 | +47,1 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Nizka | m | 23,90 | 37,13 | +13,23 | +55,4 % |  |  |
| 2 Zaviranje | Zavorna pot 200–0 km/h | m | 85,72 | 122,93 | +37,21 | +43,4 % |  |  |
| 2 Zaviranje | Pol zavore 100–0 km/h | m | 43,47 | 47,46 | +3,99 | +9,2 % |  |  |
| 2 Zaviranje | Srednji zdrs sprednjih koles med zaviranjem (ABS) | delež | — | 0,111 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju; stari model te številke nima |
| 2 Zaviranje | Utripanje ABS | Hz | — | 16,00 | — | — |  | stari model te številke nima |
| 3 Pospeševanje | Pospešek 0–100 km/h | s | 3,58 | 3,87 | +0,29 | +8,1 % |  |  |
| 3 Pospeševanje | Pospešek 0–200 km/h | s | 10,04 | 11,28 | +1,24 | +12,4 % |  |  |
| 3 Pospeševanje | Najvišja hitrost | km/h | 224,70 | 224,30 | -0,40 | -0,2 % |  |  |
| 4 Podkrmarjenje | Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari) | ° | 0,52 | 1,63 | +1,11 | +213,5 % |  |  |
| 4 Podkrmarjenje | Gradient podkrmarjenja, 100 km/h | °/g | -0,29 | 0,81 | +1,10 | +379,3 % |  |  |
| 4 Podkrmarjenje | Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko) | × | 0,44 | 0,62 | +0,18 | +40,8 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s | × | 0,68 | 0,48 | -0,20 | -29,4 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s | × | 3,08 | 1,37 | -1,71 | -55,6 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): rep ven | ° | 3,44 | 0,40 | -3,04 | -88,4 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje) | × | 1,34 | 1,21 | -0,13 | -9,6 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Zavora 60 % v ovinku (100 km/h): rep ven | ° | 9,42 | 0,03 | -9,39 | -99,7 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku (60 km/h): rep ven | ° | 0,10 | 2,40 | +2,30 | +2300,0 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku, pomoč Nizka: rep ven | ° | 21,01 | 10,60 | -10,41 | -49,5 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku, pomoč Nizka: rep ven | ° | 4,45 | 0,45 | -4,00 | -89,9 % |  |  |
| 6 Stabilnost | Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha) | % | 0,00 | 0,00 | 0,00 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| 6 Stabilnost | Sinus z zadržkom: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Stopnica volana: prenihaj zasuka | % | 11,30 | 12,50 | +1,20 | +10,6 % |  |  |
| 6 Stabilnost | Stopnica volana: odziv 10–90 % | s | 0,10 | 0,13 | +0,03 | +25,0 % |  |  |
| 6 Stabilnost | Močan sunek (2,5 rad/s), umirjen voznik: umiritev | s | 0,73 | 0,49 | -0,24 | -32,9 % |  |  |
| 6 Stabilnost | Močan sunek, umirjen voznik: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Močan sunek, grob voznik (plin ostane): zavrtel | da/ne | ne | ne | — | — |  | enako |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume) | ° | 7,20 | 6,47 | -0,73 | -10,1 % | 5–8° (naloga) | v cilju |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h | ° | 7,00 | 5,35 | -1,65 | -23,6 % |  | brez cilja: Visoka drži volan malo pod vrhom gume |
| 7 Gume in zdrs | Kot zdrsa zadnjih koles na meji, 100 km/h | ° | 6,48 | 3,73 | -2,75 | -42,4 % |  | brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume |
| 7 Gume in zdrs | Bočni kot karoserije na meji, 100 km/h | ° | 17,96 | 2,73 | -15,23 | -84,8 % |  |  |
| 7 Gume in zdrs | Prehod čez travo (pas): največji skok bočnega pospeška | g | 1,475 | 0,268 | -1,207 | -81,8 % |  |  |
| 7 Gume in zdrs | Zaviranje z enima kolesoma na travi: odmik | m | 0,29 | 0,09 | -0,20 | -69,0 % |  |  |
| 7 Gume in zdrs | Široko na travo in nazaj: največji zdrs ob vrnitvi | ° | 1,44 | 0,55 | -0,89 | -61,8 % |  |  |
| 8 Lovljenje | Ročna zavora 0,8 s v ovinku (80 km/h): rep ven | ° | 2,01 | 6,94 | +4,93 | +245,3 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: umiritev po spustu | s | 0,00 | 0,30 | +0,30 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: menjave strani zdrsa | krat | 0,00 | 0,00 | 0,00 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora in lovljenje s protivolanom: umiritev | s | 0,00 | 0,23 | +0,23 | — |  |  |
| 8 Lovljenje | Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan) | volan | 0,13 | 0,44 | +0,31 | +238,5 % |  |  |
| 8 Lovljenje | Lovljenje: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora v ovinku, pomoč Nizka: rep ven | ° | 2,58 | 8,67 | +6,09 | +236,0 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane, pomoč Nizka: umiritev | s | 0,00 | 0,41 | +0,41 | — |  |  |
| 8 Lovljenje | Lovljenje, pomoč Nizka: zavrtel | da/ne | ne | ne | — | — |  | enako |

## vortex – sportni AWD

| skupina | meritev | enota | prej | potem | razlika | sprememba | cilj | ocena |
|---|---|---|---:|---:|---:|---:|---|---|
| 1 Bočni pospešek | Največji bočni pospešek, 60 km/h | g | 2,353 | 1,107 | -1,246 | -53,0 % | 1,05–1,20 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 100 km/h | g | 2,344 | 1,102 | -1,242 | -53,0 % | 1,05–1,20 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 160 km/h | g | 2,356 | 1,096 | -1,260 | -53,5 % | 1,05–1,20 g (naloga) | v cilju |
| 1 Bočni pospešek | Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h | g | 2,293 | 1,099 | -1,194 | -52,1 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h | m | 23,87 | 33,47 | +9,60 | +40,2 % |  |  |
| 2 Zaviranje | Srednji pojemek 100–0 km/h | g | 1,648 | 1,175 | -0,473 | -28,7 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Srednja | m | 23,87 | 33,47 | +9,60 | +40,2 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Nizka | m | 23,87 | 35,65 | +11,78 | +49,4 % |  |  |
| 2 Zaviranje | Zavorna pot 200–0 km/h | m | 85,30 | 116,07 | +30,77 | +36,1 % |  |  |
| 2 Zaviranje | Pol zavore 100–0 km/h | m | 43,36 | 47,36 | +4,00 | +9,2 % |  |  |
| 2 Zaviranje | Srednji zdrs sprednjih koles med zaviranjem (ABS) | delež | — | 0,111 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju; stari model te številke nima |
| 2 Zaviranje | Utripanje ABS | Hz | — | 10,70 | — | — |  | stari model te številke nima |
| 3 Pospeševanje | Pospešek 0–100 km/h | s | 2,88 | 2,29 | -0,59 | -20,5 % |  |  |
| 3 Pospeševanje | Pospešek 0–200 km/h | s | 9,52 | 9,72 | +0,20 | +2,1 % |  |  |
| 3 Pospeševanje | Najvišja hitrost | km/h | 221,50 | 221,40 | -0,10 | 0,0 % |  |  |
| 4 Podkrmarjenje | Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari) | ° | 0,75 | 1,74 | +0,99 | +132,0 % |  |  |
| 4 Podkrmarjenje | Gradient podkrmarjenja, 100 km/h | °/g | -0,26 | 0,77 | +1,03 | +396,2 % |  |  |
| 4 Podkrmarjenje | Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko) | × | 0,35 | 0,39 | +0,04 | +10,8 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s | × | 0,33 | 0,39 | +0,06 | +17,4 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s | × | 3,37 | 1,57 | -1,80 | -53,5 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): rep ven | ° | 3,90 | 0,39 | -3,51 | -90,0 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje) | × | 1,35 | 1,21 | -0,14 | -10,2 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Zavora 60 % v ovinku (100 km/h): rep ven | ° | 10,03 | 0,34 | -9,69 | -96,6 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku (60 km/h): rep ven | ° | 0,09 | 1,75 | +1,66 | +1844,4 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku, pomoč Nizka: rep ven | ° | 0,11 | 6,46 | +6,35 | +5772,7 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku, pomoč Nizka: rep ven | ° | 5,17 | 0,45 | -4,72 | -91,3 % |  |  |
| 6 Stabilnost | Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha) | % | 0,00 | 0,00 | 0,00 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| 6 Stabilnost | Sinus z zadržkom: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Stopnica volana: prenihaj zasuka | % | 9,20 | 11,00 | +1,80 | +19,6 % |  |  |
| 6 Stabilnost | Stopnica volana: odziv 10–90 % | s | 0,10 | 0,13 | +0,03 | +25,0 % |  |  |
| 6 Stabilnost | Močan sunek (2,5 rad/s), umirjen voznik: umiritev | s | 0,72 | 0,47 | -0,25 | -34,7 % |  |  |
| 6 Stabilnost | Močan sunek, umirjen voznik: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Močan sunek, grob voznik (plin ostane): zavrtel | da/ne | ne | ne | — | — |  | enako |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume) | ° | 7,18 | 6,48 | -0,70 | -9,7 % | 5–8° (naloga) | v cilju |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h | ° | 7,04 | 5,35 | -1,69 | -24,0 % |  | brez cilja: Visoka drži volan malo pod vrhom gume |
| 7 Gume in zdrs | Kot zdrsa zadnjih koles na meji, 100 km/h | ° | 6,29 | 3,62 | -2,67 | -42,4 % |  | brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume |
| 7 Gume in zdrs | Bočni kot karoserije na meji, 100 km/h | ° | 18,45 | 2,52 | -15,93 | -86,3 % |  |  |
| 7 Gume in zdrs | Prehod čez travo (pas): največji skok bočnega pospeška | g | 2,770 | 0,363 | -2,407 | -86,9 % |  |  |
| 7 Gume in zdrs | Zaviranje z enima kolesoma na travi: odmik | m | 0,24 | 0,09 | -0,15 | -62,5 % |  |  |
| 7 Gume in zdrs | Široko na travo in nazaj: največji zdrs ob vrnitvi | ° | 1,40 | 0,49 | -0,91 | -65,0 % |  |  |
| 8 Lovljenje | Ročna zavora 0,8 s v ovinku (80 km/h): rep ven | ° | 2,09 | 7,05 | +4,96 | +237,3 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: umiritev po spustu | s | 0,00 | 0,22 | +0,22 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: menjave strani zdrsa | krat | 0,00 | 0,00 | 0,00 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora in lovljenje s protivolanom: umiritev | s | 0,00 | 0,19 | +0,19 | — |  |  |
| 8 Lovljenje | Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan) | volan | 0,13 | 0,44 | +0,31 | +238,5 % |  |  |
| 8 Lovljenje | Lovljenje: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora v ovinku, pomoč Nizka: rep ven | ° | 2,64 | 8,84 | +6,20 | +234,8 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane, pomoč Nizka: umiritev | s | 0,00 | 0,32 | +0,32 | — |  |  |
| 8 Lovljenje | Lovljenje, pomoč Nizka: zavrtel | da/ne | ne | ne | — | — |  | enako |

## tiger – GT dirkalnik

| skupina | meritev | enota | prej | potem | razlika | sprememba | cilj | ocena |
|---|---|---|---:|---:|---:|---:|---|---|
| 1 Bočni pospešek | Največji bočni pospešek, 60 km/h | g | 2,415 | 1,539 | -0,876 | -36,3 % | 1,30–1,60 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 100 km/h | g | 2,550 | 1,579 | -0,971 | -38,1 % | 1,30–1,60 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 160 km/h | g | 2,766 | 1,683 | -1,083 | -39,2 % | 1,30–1,60 g (naloga) | bližje cilju; tiger ima podtlak (aero v definiciji avta): oprijem raste s hitrostjo, pas je mehanski |
| 1 Bočni pospešek | Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h | g | 2,487 | 1,577 | -0,910 | -36,6 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h | m | 21,09 | 27,34 | +6,25 | +29,6 % |  |  |
| 2 Zaviranje | Srednji pojemek 100–0 km/h | g | 1,864 | 1,439 | -0,425 | -22,8 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Srednja | m | 21,09 | 27,34 | +6,25 | +29,6 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Nizka | m | 21,09 | 29,87 | +8,78 | +41,6 % |  |  |
| 2 Zaviranje | Zavorna pot 200–0 km/h | m | 76,14 | 90,85 | +14,71 | +19,3 % |  |  |
| 2 Zaviranje | Pol zavore 100–0 km/h | m | 38,43 | 41,89 | +3,46 | +9,0 % |  |  |
| 2 Zaviranje | Srednji zdrs sprednjih koles med zaviranjem (ABS) | delež | — | 0,093 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | izven cilja; stari model te številke nima |
| 2 Zaviranje | Utripanje ABS | Hz | — | 16,80 | — | — |  | stari model te številke nima |
| 3 Pospeševanje | Pospešek 0–100 km/h | s | 2,92 | 2,39 | -0,53 | -18,2 % |  |  |
| 3 Pospeševanje | Pospešek 0–200 km/h | s | 6,47 | 6,29 | -0,18 | -2,8 % |  |  |
| 3 Pospeševanje | Najvišja hitrost | km/h | 256,30 | 256,10 | -0,20 | -0,1 % |  |  |
| 4 Podkrmarjenje | Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari) | ° | 0,56 | 1,23 | +0,67 | +119,6 % |  |  |
| 4 Podkrmarjenje | Gradient podkrmarjenja, 100 km/h | °/g | -0,25 | 0,35 | +0,60 | +240,0 % |  |  |
| 4 Podkrmarjenje | Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko) | × | 0,41 | 0,45 | +0,04 | +10,7 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s | × | 0,90 | 0,39 | -0,51 | -57,1 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s | × | 3,77 | 1,85 | -1,92 | -50,9 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): rep ven | ° | 3,81 | 0,18 | -3,63 | -95,3 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje) | × | 1,35 | 1,20 | -0,15 | -11,0 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Zavora 60 % v ovinku (100 km/h): rep ven | ° | 9,42 | 0,29 | -9,13 | -96,9 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku (60 km/h): rep ven | ° | 0,99 | 3,17 | +2,18 | +220,2 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku, pomoč Nizka: rep ven | ° | 21,22 | 10,21 | -11,01 | -51,9 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku, pomoč Nizka: rep ven | ° | 4,99 | 0,21 | -4,78 | -95,8 % |  |  |
| 6 Stabilnost | Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha) | % | 0,00 | 0,00 | 0,00 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| 6 Stabilnost | Sinus z zadržkom: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Stopnica volana: prenihaj zasuka | % | 6,50 | 3,10 | -3,40 | -52,3 % |  |  |
| 6 Stabilnost | Stopnica volana: odziv 10–90 % | s | 0,10 | 0,12 | +0,02 | +17,0 % |  |  |
| 6 Stabilnost | Močan sunek (2,5 rad/s), umirjen voznik: umiritev | s | 0,68 | 0,35 | -0,33 | -48,5 % |  |  |
| 6 Stabilnost | Močan sunek, umirjen voznik: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Močan sunek, grob voznik (plin ostane): zavrtel | da/ne | ne | ne | — | — |  | enako |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume) | ° | 7,14 | 5,22 | -1,92 | -26,9 % | 4–6° (naloga) | v cilju |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h | ° | 6,97 | 4,32 | -2,65 | -38,0 % |  | brez cilja: Visoka drži volan malo pod vrhom gume |
| 7 Gume in zdrs | Kot zdrsa zadnjih koles na meji, 100 km/h | ° | 6,41 | 3,09 | -3,32 | -51,8 % |  | brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume |
| 7 Gume in zdrs | Bočni kot karoserije na meji, 100 km/h | ° | 19,55 | 1,45 | -18,10 | -92,6 % |  |  |
| 7 Gume in zdrs | Prehod čez travo (pas): največji skok bočnega pospeška | g | 2,711 | 0,485 | -2,226 | -82,1 % |  |  |
| 7 Gume in zdrs | Zaviranje z enima kolesoma na travi: odmik | m | 0,26 | 0,20 | -0,06 | -23,1 % |  |  |
| 7 Gume in zdrs | Široko na travo in nazaj: največji zdrs ob vrnitvi | ° | 1,33 | 0,17 | -1,16 | -87,2 % |  |  |
| 8 Lovljenje | Ročna zavora 0,8 s v ovinku (80 km/h): rep ven | ° | 2,10 | 6,58 | +4,48 | +213,3 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: umiritev po spustu | s | 0,00 | 0,19 | +0,19 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: menjave strani zdrsa | krat | 0,00 | 0,00 | 0,00 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora in lovljenje s protivolanom: umiritev | s | 0,00 | 0,18 | +0,18 | — |  |  |
| 8 Lovljenje | Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan) | volan | 0,14 | 0,46 | +0,32 | +228,6 % |  |  |
| 8 Lovljenje | Lovljenje: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora v ovinku, pomoč Nizka: rep ven | ° | 2,64 | 8,63 | +5,99 | +226,9 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane, pomoč Nizka: umiritev | s | 0,00 | 0,29 | +0,29 | — |  |  |
| 8 Lovljenje | Lovljenje, pomoč Nizka: zavrtel | da/ne | ne | ne | — | — |  | enako |

## formula – formula

| skupina | meritev | enota | prej | potem | razlika | sprememba | cilj | ocena |
|---|---|---|---:|---:|---:|---:|---|---|
| 1 Bočni pospešek | Največji bočni pospešek, 60 km/h | g | 2,369 | 1,823 | -0,546 | -23,0 % | 1,60–1,80 g (naloga) | bližje cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 100 km/h | g | 2,799 | 1,962 | -0,837 | -29,9 % | ≥ 1,6 g (mehanski oprijem 1,6–1,8 g + podtlak pri hitrosti; naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 160 km/h | g | 3,281 | 2,215 | -1,066 | -32,5 % | ≥ 1,6 g (mehanski oprijem 1,6–1,8 g + podtlak pri hitrosti; naloga) | v cilju |
| 1 Bočni pospešek | Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h | g | 2,751 | 1,960 | -0,791 | -28,8 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h | m | 18,34 | 21,63 | +3,29 | +17,9 % |  |  |
| 2 Zaviranje | Srednji pojemek 100–0 km/h | g | 2,144 | 1,819 | -0,325 | -15,2 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Srednja | m | 18,34 | 21,63 | +3,29 | +17,9 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Nizka | m | 18,34 | 23,21 | +4,87 | +26,6 % |  |  |
| 2 Zaviranje | Zavorna pot 200–0 km/h | m | 62,09 | 69,19 | +7,10 | +11,4 % |  |  |
| 2 Zaviranje | Pol zavore 100–0 km/h | m | 32,68 | 35,61 | +2,93 | +9,0 % |  |  |
| 2 Zaviranje | Srednji zdrs sprednjih koles med zaviranjem (ABS) | delež | — | 0,084 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | izven cilja; stari model te številke nima |
| 2 Zaviranje | Utripanje ABS | Hz | — | 13,80 | — | — |  | stari model te številke nima |
| 3 Pospeševanje | Pospešek 0–100 km/h | s | 2,52 | 2,08 | -0,44 | -17,5 % |  |  |
| 3 Pospeševanje | Pospešek 0–200 km/h | s | 4,93 | 4,00 | -0,93 | -18,9 % |  |  |
| 3 Pospeševanje | Najvišja hitrost | km/h | 281,60 | 281,30 | -0,30 | -0,1 % |  |  |
| 4 Podkrmarjenje | Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari) | ° | 0,13 | 0,99 | +0,86 | +661,5 % |  |  |
| 4 Podkrmarjenje | Gradient podkrmarjenja, 100 km/h | °/g | -0,26 | 0,23 | +0,49 | +188,5 % |  |  |
| 4 Podkrmarjenje | Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko) | × | 0,46 | 0,41 | -0,05 | -11,5 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s | × | 1,34 | 0,36 | -0,98 | -73,0 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s | × | 3,96 | 2,29 | -1,67 | -42,2 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): rep ven | ° | 2,37 | 0,01 | -2,36 | -99,6 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje) | × | 1,45 | 1,29 | -0,17 | -11,4 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Zavora 60 % v ovinku (100 km/h): rep ven | ° | 0,00 | 0,06 | +0,06 | — |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku (60 km/h): rep ven | ° | 2,61 | 4,75 | +2,14 | +82,0 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku, pomoč Nizka: rep ven | ° | 24,99 | 11,36 | -13,63 | -54,5 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku, pomoč Nizka: rep ven | ° | 2,36 | 0,02 | -2,34 | -99,2 % |  |  |
| 6 Stabilnost | Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha) | % | 0,00 | 0,00 | 0,00 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| 6 Stabilnost | Sinus z zadržkom: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Stopnica volana: prenihaj zasuka | % | 1,20 | 0,10 | -1,10 | -91,7 % |  |  |
| 6 Stabilnost | Stopnica volana: odziv 10–90 % | s | 0,11 | 0,12 | +0,01 | +8,3 % |  |  |
| 6 Stabilnost | Močan sunek (2,5 rad/s), umirjen voznik: umiritev | s | 0,60 | 0,23 | -0,37 | -61,7 % |  |  |
| 6 Stabilnost | Močan sunek, umirjen voznik: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Močan sunek, grob voznik (plin ostane): zavrtel | da/ne | ne | ne | — | — |  | enako |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume) | ° | 7,11 | 4,47 | -2,64 | -37,1 % | 4–6° (naloga) | v cilju |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h | ° | 6,93 | 3,78 | -3,15 | -45,5 % |  | brez cilja: Visoka drži volan malo pod vrhom gume |
| 7 Gume in zdrs | Kot zdrsa zadnjih koles na meji, 100 km/h | ° | 6,80 | 2,79 | -4,01 | -59,0 % |  | brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume |
| 7 Gume in zdrs | Bočni kot karoserije na meji, 100 km/h | ° | 20,60 | 0,35 | -20,25 | -98,3 % |  |  |
| 7 Gume in zdrs | Prehod čez travo (pas): največji skok bočnega pospeška | g | 3,517 | 0,713 | -2,804 | -79,7 % |  |  |
| 7 Gume in zdrs | Zaviranje z enima kolesoma na travi: odmik | m | 0,30 | 0,07 | -0,23 | -76,7 % |  |  |
| 7 Gume in zdrs | Široko na travo in nazaj: največji zdrs ob vrnitvi | ° | 1,28 | 0,08 | -1,20 | -93,8 % |  |  |
| 8 Lovljenje | Ročna zavora 0,8 s v ovinku (80 km/h): rep ven | ° | 1,16 | 5,13 | +3,97 | +342,2 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: umiritev po spustu | s | 0,00 | 3,17 | +3,17 | — |  | umiritev se meri proti zdrsu pri 80 km/h; formula po ročni vozi 51–55 km/h (glej poročilo) |
| 8 Lovljenje | Ročna zavora, volan ostane: menjave strani zdrsa | krat | 0,00 | 1,00 | +1,00 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora in lovljenje s protivolanom: umiritev | s | 0,00 | — | — | — |  | umiritev se meri proti zdrsu pri 80 km/h; formula po ročni vozi 51–55 km/h (glej poročilo) |
| 8 Lovljenje | Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan) | volan | 0,08 | 0,36 | +0,28 | +350,0 % |  |  |
| 8 Lovljenje | Lovljenje: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora v ovinku, pomoč Nizka: rep ven | ° | 1,29 | 5,85 | +4,56 | +353,5 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane, pomoč Nizka: umiritev | s | 0,00 | 3,12 | +3,12 | — |  | umiritev se meri proti zdrsu pri 80 km/h; formula po ročni vozi 51–55 km/h (glej poročilo) |
| 8 Lovljenje | Lovljenje, pomoč Nizka: zavrtel | da/ne | ne | ne | — | — |  | enako |

## titan – tovornjak

| skupina | meritev | enota | prej | potem | razlika | sprememba | cilj | ocena |
|---|---|---|---:|---:|---:|---:|---|---|
| 1 Bočni pospešek | Največji bočni pospešek, 60 km/h | g | 1,783 | 0,781 | -1,002 | -56,2 % | 0,70–0,85 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 100 km/h | g | 1,845 | 0,783 | -1,062 | -57,6 % | 0,70–0,85 g (naloga) | v cilju |
| 1 Bočni pospešek | Največji bočni pospešek, 160 km/h | g | 1,906 | 0,796 | -1,110 | -58,2 % | 0,70–0,85 g (naloga) | v cilju |
| 1 Bočni pospešek | Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h | g | 1,809 | 0,780 | -1,029 | -56,9 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h | m | 31,65 | 45,21 | +13,56 | +42,8 % |  |  |
| 2 Zaviranje | Srednji pojemek 100–0 km/h | g | 1,243 | 0,870 | -0,373 | -30,0 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Srednja | m | 31,65 | 45,21 | +13,56 | +42,8 % |  |  |
| 2 Zaviranje | Zavorna pot 100–0 km/h, pomoč Nizka | m | 31,65 | 47,41 | +15,76 | +49,8 % |  |  |
| 2 Zaviranje | Zavorna pot 200–0 km/h | m | 102,79 | 133,67 | +30,88 | +30,0 % |  |  |
| 2 Zaviranje | Pol zavore 100–0 km/h | m | 55,51 | 60,66 | +5,15 | +9,3 % |  |  |
| 2 Zaviranje | Srednji zdrs sprednjih koles med zaviranjem (ABS) | delež | — | 0,138 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju; stari model te številke nima |
| 2 Zaviranje | Utripanje ABS | Hz | — | 12,30 | — | — |  | stari model te številke nima |
| 3 Pospeševanje | Pospešek 0–100 km/h | s | 7,28 | 5,13 | -2,15 | -29,5 % |  |  |
| 3 Pospeševanje | Pospešek 0–200 km/h | s | — | — | — | — |  |  |
| 3 Pospeševanje | Najvišja hitrost | km/h | 158,00 | 158,00 | 0,00 | 0,0 % |  |  |
| 4 Podkrmarjenje | Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari) | ° | -0,56 | 2,66 | +3,22 | +575,0 % |  |  |
| 4 Podkrmarjenje | Gradient podkrmarjenja, 100 km/h | °/g | -0,45 | 2,06 | +2,51 | +557,8 % |  |  |
| 4 Podkrmarjenje | Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko) | × | 0,66 | 0,70 | +0,04 | +5,4 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s | × | 0,85 | 0,56 | -0,29 | -33,8 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 4 Podkrmarjenje | Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s | × | 2,28 | 1,33 | -0,95 | -41,8 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): rep ven | ° | 1,22 | 0,42 | -0,80 | -65,6 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje) | × | 1,38 | 1,29 | -0,09 | -6,6 % |  | krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem |
| 5 Prekrmarjenje | Zavora 60 % v ovinku (100 km/h): rep ven | ° | 1,61 | 0,18 | -1,43 | -88,8 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku (60 km/h): rep ven | ° | 0,08 | 2,61 | +2,53 | +3162,5 % |  |  |
| 5 Prekrmarjenje | Poln plin v ovinku, pomoč Nizka: rep ven | ° | 25,71 | 11,13 | -14,58 | -56,7 % |  |  |
| 5 Prekrmarjenje | Spust plina v ovinku, pomoč Nizka: rep ven | ° | 0,10 | 0,49 | +0,39 | +390,0 % |  |  |
| 6 Stabilnost | Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha) | % | 0,00 | 0,00 | 0,00 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| 6 Stabilnost | Sinus z zadržkom: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Stopnica volana: prenihaj zasuka | % | 9,90 | 16,00 | +6,10 | +61,6 % |  |  |
| 6 Stabilnost | Stopnica volana: odziv 10–90 % | s | 0,11 | 0,14 | +0,03 | +31,5 % |  |  |
| 6 Stabilnost | Močan sunek (2,5 rad/s), umirjen voznik: umiritev | s | 0,84 | 0,64 | -0,20 | -23,8 % |  |  |
| 6 Stabilnost | Močan sunek, umirjen voznik: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 6 Stabilnost | Močan sunek, grob voznik (plin ostane): zavrtel | da/ne | ne | ne | — | — |  | enako |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume) | ° | 7,48 | 7,95 | +0,47 | +6,3 % |  |  |
| 7 Gume in zdrs | Kot zdrsa sprednjih koles na meji, 100 km/h | ° | 7,17 | 6,59 | -0,58 | -8,1 % |  | brez cilja: Visoka drži volan malo pod vrhom gume |
| 7 Gume in zdrs | Kot zdrsa zadnjih koles na meji, 100 km/h | ° | 7,73 | 3,93 | -3,80 | -49,2 % |  | brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume |
| 7 Gume in zdrs | Bočni kot karoserije na meji, 100 km/h | ° | 16,20 | 2,75 | -13,45 | -83,0 % |  |  |
| 7 Gume in zdrs | Prehod čez travo (pas): največji skok bočnega pospeška | g | 1,492 | 0,166 | -1,326 | -88,9 % |  |  |
| 7 Gume in zdrs | Zaviranje z enima kolesoma na travi: odmik | m | 0,26 | 0,14 | -0,12 | -46,2 % |  |  |
| 7 Gume in zdrs | Široko na travo in nazaj: največji zdrs ob vrnitvi | ° | 1,50 | 0,79 | -0,71 | -47,3 % |  |  |
| 8 Lovljenje | Ročna zavora 0,8 s v ovinku (80 km/h): rep ven | ° | 1,32 | 5,63 | +4,31 | +326,5 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: umiritev po spustu | s | 0,00 | 0,27 | +0,27 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: menjave strani zdrsa | krat | 0,00 | 0,00 | 0,00 | — |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora in lovljenje s protivolanom: umiritev | s | 0,00 | 0,22 | +0,22 | — |  |  |
| 8 Lovljenje | Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan) | volan | 0,09 | 0,36 | +0,27 | +300,0 % |  |  |
| 8 Lovljenje | Lovljenje: zavrtel | da/ne | ne | ne | — | — |  | enako |
| 8 Lovljenje | Ročna zavora v ovinku, pomoč Nizka: rep ven | ° | 1,50 | 9,28 | +7,78 | +518,7 % |  |  |
| 8 Lovljenje | Ročna zavora, volan ostane, pomoč Nizka: umiritev | s | 0,00 | 0,52 | +0,52 | — |  |  |
| 8 Lovljenje | Lovljenje, pomoč Nizka: zavrtel | da/ne | ne | ne | — | — |  | enako |

## Krogi: povzetek (5 letečih krogov za stoječim)

| vozilo | proga | voznik | vožnja | prej povpr. | potem povpr. | razlika | % | prej najhitr./najpočas. | potem najhitr./najpočas. | prej odklon | potem odklon | enakomernost |
|---|---|---|---|---:|---:|---:|---:|---|---|---:|---:|---|
| pico | jezero | avtopilot | profil igre (1,00) | 45,142 | 76,620 | +31,478 | +69,7 % | 45,142 / 45,142 | 76,567 / 76,700 | 0,000 | 0,057 | slabše |
| pico | jezero | avtopilot | najboljši čist profil (1.5/1 → 0.55/0.55) | 42,727 | 59,868 | +17,141 | +40,1 % | 42,725 / 42,733 | 59,850 / 59,892 | 0,004 | 0,015 | slabše |
| pico | jezero | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 45,168 | 76,601 | +31,433 | +69,6 % | 45,142 / 45,208 | 76,083 / 77,625 | 0,022 | 0,487 | slabše |
| pico | jezero | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 42,765 | 60,264 | +17,499 | +40,9 % | 42,600 / 43,000 | 59,942 / 60,642 | 0,104 | 0,199 | slabše |
| pico | toskana | avtopilot | profil igre (1,00) | 44,005 | 69,665 | +25,660 | +58,3 % | 44,000 / 44,008 | 69,233 / 69,983 | 0,005 | 0,373 | slabše |
| pico | toskana | avtopilot | najboljši čist profil (1.35/1.6* → 0.5/0.85) | 41,533 | 58,418 | +16,885 | +40,7 % | 41,533 / 41,533 | 58,408 / 58,433 | 0,000 | 0,009 | slabše |
| pico | toskana | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 44,011 | 70,774 | +26,763 | +60,8 % | 43,992 / 44,033 | 69,008 / 73,408 | 0,012 | 1,265 | slabše |
| pico | toskana | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 41,570 | 58,713 | +17,143 | +41,2 % | 41,500 / 41,742 | 58,425 / 59,050 | 0,061 | 0,153 | slabše |
| kaze | jezero | avtopilot | profil igre (1,00) | 45,142 | 77,172 | +32,030 | +71,0 % | 45,142 / 45,142 | 76,792 / 77,517 | 0,000 | 0,281 | slabše |
| kaze | jezero | avtopilot | najboljši čist profil (1.55/1 → 0.65/0.55) | 42,842 | 57,550 | +14,708 | +34,3 % | 42,842 / 42,842 | 57,550 / 57,550 | 0,000 | 0,000 | enako |
| kaze | jezero | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 45,227 | 77,033 | +31,806 | +70,3 % | 45,083 / 45,375 | 75,800 / 78,700 | 0,075 | 0,796 | slabše |
| kaze | jezero | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 42,813 | 57,573 | +14,760 | +34,5 % | 42,708 / 42,992 | 57,100 / 57,958 | 0,097 | 0,216 | slabše |
| kaze | toskana | avtopilot | profil igre (1,00) | 44,242 | 65,753 | +21,511 | +48,6 % | 44,242 / 44,242 | 65,150 / 66,808 | 0,000 | 0,656 | slabše |
| kaze | toskana | avtopilot | najboljši čist profil (1.35/1.6* → 0.8/0.55) | 42,078 | 55,578 | +13,500 | +32,1 % | 42,075 / 42,083 | 55,567 / 55,592 | 0,005 | 0,013 | slabše |
| kaze | toskana | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 44,232 | 66,132 | +21,900 | +49,5 % | 44,200 / 44,292 | 65,067 / 67,367 | 0,028 | 0,634 | slabše |
| kaze | toskana | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 42,194 | 55,945 | +13,751 | +32,6 % | 41,967 / 42,783 | 55,392 / 56,608 | 0,195 | 0,331 | slabše |
| vortex | jezero | avtopilot | profil igre (1,00) | 44,500 | 67,095 | +22,595 | +50,8 % | 44,500 / 44,500 | 66,675 / 67,658 | 0,000 | 0,366 | slabše |
| vortex | jezero | avtopilot | najboljši čist profil (1.55/1 → 0.7/0.55) | 42,015 | 54,705 | +12,690 | +30,2 % | 42,008 / 42,017 | 54,692 / 54,733 | 0,004 | 0,019 | slabše |
| vortex | jezero | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 44,540 | 66,844 | +22,304 | +50,1 % | 44,500 / 44,650 | 65,908 / 67,683 | 0,037 | 0,565 | slabše |
| vortex | jezero | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 41,970 | 55,428 | +13,458 | +32,1 % | 41,833 / 42,067 | 54,775 / 56,158 | 0,064 | 0,353 | slabše |
| vortex | toskana | avtopilot | profil igre (1,00) | 43,395 | 61,668 | +18,273 | +42,1 % | 43,392 / 43,400 | 61,658 / 61,675 | 0,005 | 0,007 | slabše |
| vortex | toskana | avtopilot | najboljši čist profil (1.5/1.6* → 0.6/1) | 40,787 | 52,307 | +11,520 | +28,2 % | 40,783 / 40,792 | 52,267 / 52,325 | 0,005 | 0,025 | slabše |
| vortex | toskana | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 43,405 | 62,389 | +18,984 | +43,7 % | 43,367 / 43,467 | 62,117 / 63,025 | 0,023 | 0,224 | slabše |
| vortex | toskana | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 41,035 | 54,367 | +13,332 | +32,5 % | 40,667 / 41,667 | 52,650 / 56,333 | 0,289 | 0,932 | slabše |
| tiger | jezero | avtopilot | profil igre (1,00) | 41,465 | 52,372 | +10,907 | +26,3 % | 41,458 / 41,467 | 50,358 / 55,108 | 0,004 | 2,455 | slabše |
| tiger | jezero | avtopilot | najboljši čist profil (1.6/1.15* → 0.9/0.7) | 38,640 | 46,350 | +7,710 | +20,0 % | 38,633 / 38,642 | 46,342 / 46,367 | 0,004 | 0,012 | slabše |
| tiger | jezero | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 41,497 | 56,493 | +14,996 | +36,1 % | 41,442 / 41,583 | 50,925 / 61,458 | 0,032 | 2,541 | slabše |
| tiger | jezero | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 38,511 | 46,627 | +8,116 | +21,1 % | 38,192 / 38,742 | 46,350 / 46,825 | 0,141 | 0,128 | boljše |
| tiger | toskana | avtopilot | profil igre (1,00) | 41,385 | 47,825 | +6,440 | +15,6 % | 41,383 / 41,392 | 47,800 / 47,875 | 0,004 | 0,031 | slabše |
| tiger | toskana | avtopilot | najboljši čist profil (1.6/1.6* → 0.7/1.3) | 38,317 | 45,157 | +6,840 | +17,9 % | 38,317 / 38,317 | 45,142 / 45,192 | 0,000 | 0,021 | slabše |
| tiger | toskana | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 41,387 | 49,054 | +7,667 | +18,5 % | 41,358 / 41,433 | 47,733 / 50,058 | 0,020 | 0,845 | slabše |
| tiger | toskana | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 38,528 | 45,198 | +6,670 | +17,3 % | 38,083 / 39,508 | 45,108 / 45,325 | 0,464 | 0,067 | boljše |
| formula | jezero | avtopilot | profil igre (1,00) | 39,233 | 40,105 | +0,872 | +2,2 % | 39,233 / 39,233 | 40,092 / 40,117 | 0,000 | 0,010 | slabše |
| formula | jezero | avtopilot | najboljši čist profil (1.6/1.6* → 1.1/0.85) | 35,208 | 40,042 | +4,834 | +13,7 % | 35,208 / 35,208 | 40,033 / 40,067 | 0,000 | 0,014 | slabše |
| formula | jezero | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 39,246 | 40,291 | +1,045 | +2,7 % | 39,217 / 39,275 | 40,142 / 40,533 | 0,015 | 0,111 | slabše |
| formula | jezero | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 35,191 | 40,407 | +5,216 | +14,8 % | 35,083 / 35,333 | 40,117 / 40,967 | 0,082 | 0,204 | slabše |
| formula | toskana | avtopilot | profil igre (1,00) | 39,783 | 40,673 | +0,890 | +2,2 % | 39,783 / 39,783 | 40,667 / 40,683 | 0,000 | 0,007 | slabše |
| formula | toskana | avtopilot | najboljši čist profil (1.55/1.6* → 0.85/1.6*) | 36,502 | 39,642 | +3,140 | +8,6 % | 36,492 / 36,517 | 39,633 / 39,650 | 0,009 | 0,006 | boljše |
| formula | toskana | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 39,807 | 40,716 | +0,909 | +2,3 % | 39,775 / 39,858 | 40,600 / 40,875 | 0,025 | 0,076 | slabše |
| formula | toskana | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 36,502 | 39,725 | +3,223 | +8,8 % | 36,417 / 36,608 | 39,617 / 39,958 | 0,059 | 0,091 | slabše |
| titan | jezero | avtopilot | profil igre (1,00) | 55,358 | 86,328 | +30,970 | +55,9 % | 55,350 / 55,367 | 86,125 / 86,550 | 0,006 | 0,152 | slabše |
| titan | jezero | avtopilot | najboljši čist profil (1.6/1.3* → 0.65/0.55) | 51,533 | 65,985 | +14,452 | +28,0 % | 51,533 / 51,533 | 65,983 / 65,992 | 0,000 | 0,004 | slabše |
| titan | jezero | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 55,378 | 86,147 | +30,769 | +55,6 % | 55,358 / 55,417 | 84,983 / 87,167 | 0,019 | 0,648 | slabše |
| titan | jezero | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 51,518 | 66,522 | +15,004 | +29,1 % | 51,333 / 51,692 | 66,200 / 67,000 | 0,112 | 0,245 | slabše |
| titan | toskana | avtopilot | profil igre (1,00) | 53,865 | 75,870 | +22,005 | +40,9 % | 53,858 / 53,875 | 74,992 / 77,750 | 0,007 | 1,231 | slabše |
| titan | toskana | avtopilot | najboljši čist profil (1.6/1.6* → 0.55/1.15) | 50,235 | 63,877 | +13,642 | +27,2 % | 50,233 / 50,242 | 63,842 / 63,892 | 0,004 | 0,021 | slabše |
| titan | toskana | avtopilot | profil igre + motnja (3 semena, 15 krogov) | 53,874 | 75,534 | +21,660 | +40,2 % | 53,817 / 53,908 | 75,067 / 76,183 | 0,024 | 0,329 | slabše |
| titan | toskana | avtopilot | najboljši čist + motnja (3 semena, 15 krogov) | 50,030 | 64,938 | +14,908 | +29,8 % | 49,892 / 50,175 | 64,125 / 68,033 | 0,099 | 1,098 | slabše |
| pico | jezero | avtopilot na tipkah | profil igre (1,00) | 45,872 | 80,172 | +34,300 | +74,8 % | 45,833 / 45,892 | 80,008 / 80,383 | 0,023 | 0,163 | slabše |
| pico | jezero | avtopilot na tipkah | najboljši čist profil (1.6/0.85* → 0.6/0.4*) | 43,168 | 60,595 | +17,427 | +40,4 % | 43,092 / 43,250 | 60,492 / 60,667 | 0,067 | 0,071 | slabše |
| pico | jezero | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 45,886 | 79,847 | +33,961 | +74,0 % | 45,775 / 45,975 | 78,808 / 83,258 | 0,045 | 1,034 | slabše |
| pico | jezero | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 43,242 | 60,667 | +17,425 | +40,3 % | 43,100 / 43,450 | 60,425 / 60,933 | 0,101 | 0,146 | slabše |
| pico | toskana | avtopilot na tipkah | profil igre (1,00) | 45,163 | 72,057 | +26,894 | +59,5 % | 45,083 / 45,250 | 71,825 / 72,358 | 0,061 | 0,223 | slabše |
| pico | toskana | avtopilot na tipkah | najboljši čist profil (1.6/1.6* → 0.5/0.85) | 42,445 | 57,870 | +15,425 | +36,3 % | 42,258 / 42,667 | 57,717 / 58,083 | 0,172 | 0,181 | slabše |
| pico | toskana | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 45,152 | 71,647 | +26,495 | +58,7 % | 45,117 / 45,233 | 71,100 / 72,208 | 0,037 | 0,423 | slabše |
| pico | toskana | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 42,396 | 57,929 | +15,533 | +36,6 % | 42,133 / 42,533 | 57,667 / 58,267 | 0,116 | 0,186 | slabše |
| kaze | jezero | avtopilot na tipkah | profil igre (1,00) | 46,160 | 77,765 | +31,605 | +68,5 % | 46,100 / 46,208 | 72,050 / 80,292 | 0,041 | 3,300 | slabše |
| kaze | jezero | avtopilot na tipkah | najboljši čist profil (1.55/1 → 0.65/0.4*) | 43,447 | 58,363 | +14,916 | +34,3 % | 43,283 / 43,592 | 58,267 / 58,508 | 0,114 | 0,092 | boljše |
| kaze | jezero | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 46,252 | 78,542 | +32,290 | +69,8 % | 46,117 / 46,367 | 72,292 / 80,233 | 0,069 | 1,952 | slabše |
| kaze | jezero | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 43,559 | 58,407 | +14,848 | +34,1 % | 43,300 / 43,917 | 58,233 / 58,725 | 0,157 | 0,131 | boljše |
| kaze | toskana | avtopilot na tipkah | profil igre (1,00) | 45,733 | 67,740 | +22,007 | +48,1 % | 45,642 / 45,808 | 67,158 / 68,267 | 0,077 | 0,430 | slabše |
| kaze | toskana | avtopilot na tipkah | najboljši čist profil (1.55/1.45 → 0.5/0.85) | 43,090 | 56,218 | +13,128 | +30,5 % | 43,000 / 43,158 | 56,158 / 56,308 | 0,060 | 0,059 | boljše |
| kaze | toskana | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 45,703 | 67,904 | +22,201 | +48,6 % | 45,583 / 45,767 | 66,967 / 69,608 | 0,053 | 0,648 | slabše |
| kaze | toskana | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 43,555 | 56,246 | +12,691 | +29,1 % | 43,275 / 43,792 | 56,075 / 56,425 | 0,166 | 0,104 | boljše |
| vortex | jezero | avtopilot na tipkah | profil igre (1,00) | 45,308 | 68,683 | +23,375 | +51,6 % | 45,250 / 45,383 | 68,225 / 69,133 | 0,052 | 0,389 | slabše |
| vortex | jezero | avtopilot na tipkah | najboljši čist profil (1.5/1.15 → 0.6/0.55) | 42,478 | 55,875 | +13,397 | +31,5 % | 42,375 / 42,550 | 55,733 / 55,975 | 0,068 | 0,100 | slabše |
| vortex | jezero | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 45,301 | 68,662 | +23,361 | +51,6 % | 45,175 / 45,408 | 68,092 / 68,933 | 0,066 | 0,291 | slabše |
| vortex | jezero | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 42,571 | 55,819 | +13,248 | +31,1 % | 42,192 / 42,833 | 55,600 / 56,092 | 0,171 | 0,128 | boljše |
| vortex | toskana | avtopilot na tipkah | profil igre (1,00) | 44,270 | 63,723 | +19,453 | +43,9 % | 44,242 / 44,317 | 63,592 / 63,825 | 0,033 | 0,086 | slabše |
| vortex | toskana | avtopilot na tipkah | najboljši čist profil (1.6/1.6* → 0.45/1) | 41,627 | 52,475 | +10,848 | +26,1 % | 41,542 / 41,808 | 52,358 / 52,575 | 0,106 | 0,099 | boljše |
| vortex | toskana | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 44,293 | 63,781 | +19,488 | +44,0 % | 44,192 / 44,375 | 63,658 / 63,958 | 0,051 | 0,076 | slabše |
| vortex | toskana | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 41,794 | 52,513 | +10,719 | +25,6 % | 41,450 / 42,600 | 52,242 / 52,925 | 0,300 | 0,221 | boljše |
| tiger | jezero | avtopilot na tipkah | profil igre (1,00) | 42,577 | 56,422 | +13,845 | +32,5 % | 42,492 / 42,675 | 56,150 / 56,658 | 0,084 | 0,197 | slabše |
| tiger | jezero | avtopilot na tipkah | najboljši čist profil (1.55/1.3 → 0.8/0.7) | 39,323 | 47,128 | +7,805 | +19,8 % | 39,117 / 39,508 | 47,100 / 47,158 | 0,158 | 0,025 | boljše |
| tiger | jezero | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 42,511 | 56,409 | +13,898 | +32,7 % | 42,400 / 42,642 | 56,250 / 56,667 | 0,068 | 0,109 | slabše |
| tiger | jezero | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 39,377 | 47,181 | +7,804 | +19,8 % | 38,992 / 39,850 | 47,075 / 47,350 | 0,246 | 0,081 | boljše |
| tiger | toskana | avtopilot na tipkah | profil igre (1,00) | 42,670 | 49,475 | +6,805 | +15,9 % | 42,533 / 42,750 | 49,308 / 49,733 | 0,084 | 0,165 | slabše |
| tiger | toskana | avtopilot na tipkah | najboljši čist profil (1.6/1.6* → 0.7/1.15) | 39,627 | 45,398 | +5,771 | +14,6 % | 39,367 / 39,758 | 45,317 / 45,542 | 0,160 | 0,088 | boljše |
| tiger | toskana | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 42,670 | 49,718 | +7,048 | +16,5 % | 42,592 / 42,783 | 49,233 / 50,108 | 0,051 | 0,254 | slabše |
| tiger | toskana | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 39,592 | 45,519 | +5,927 | +15,0 % | 39,225 / 39,858 | 45,358 / 45,717 | 0,156 | 0,107 | boljše |
| formula | jezero | avtopilot na tipkah | profil igre (1,00) | 40,907 | 40,885 | -0,022 | -0,1 % | 40,883 / 40,942 | 40,817 / 40,967 | 0,023 | 0,068 | slabše |
| formula | jezero | avtopilot na tipkah | najboljši čist profil (1.6/1.6* → 1.1/0.85) | 36,407 | 40,672 | +4,265 | +11,7 % | 36,258 / 36,500 | 40,542 / 40,850 | 0,104 | 0,113 | slabše |
| formula | jezero | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 40,848 | 40,860 | +0,012 | 0,0 % | 40,767 / 40,933 | 40,667 / 41,083 | 0,049 | 0,102 | slabše |
| formula | jezero | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 36,593 | 40,839 | +4,246 | +11,6 % | 36,417 / 36,833 | 40,567 / 41,108 | 0,130 | 0,126 | boljše |
| formula | toskana | avtopilot na tipkah | profil igre (1,00) | 41,608 | 41,260 | -0,348 | -0,8 % | 41,508 / 41,725 | 41,150 / 41,458 | 0,086 | 0,124 | slabše |
| formula | toskana | avtopilot na tipkah | najboljši čist profil (1.6/1.6* → 0.8/1.6*) | 38,430 | 39,832 | +1,402 | +3,6 % | 38,325 / 38,600 | 39,758 / 39,908 | 0,103 | 0,064 | boljše |
| formula | toskana | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 41,692 | 41,205 | -0,487 | -1,2 % | 41,600 / 41,767 | 40,758 / 41,542 | 0,038 | 0,223 | slabše |
| formula | toskana | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 38,426 | 39,839 | +1,413 | +3,7 % | 38,300 / 38,592 | 39,775 / 39,950 | 0,092 | 0,051 | boljše |
| titan | jezero | avtopilot na tipkah | profil igre (1,00) | 58,512 | 89,195 | +30,683 | +52,4 % | 58,475 / 58,575 | 88,133 / 90,075 | 0,040 | 0,734 | slabše |
| titan | jezero | avtopilot na tipkah | najboljši čist profil (1.6/1.45* → 0.6/0.55) | 54,568 | 66,923 | +12,355 | +22,6 % | 54,392 / 54,800 | 66,825 / 67,075 | 0,187 | 0,105 | boljše |
| titan | jezero | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 58,546 | 89,001 | +30,455 | +52,0 % | 58,433 / 58,675 | 85,825 / 91,333 | 0,062 | 1,414 | slabše |
| titan | jezero | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 54,688 | 67,045 | +12,357 | +22,6 % | 54,433 / 54,958 | 66,742 / 67,233 | 0,158 | 0,147 | boljše |
| titan | toskana | avtopilot na tipkah | profil igre (1,00) | 57,118 | 77,110 | +19,992 | +35,0 % | 57,025 / 57,192 | 76,500 / 77,833 | 0,062 | 0,558 | slabše |
| titan | toskana | avtopilot na tipkah | najboljši čist profil (1.6/1.6* → 0.55/1) | 53,288 | 64,585 | +11,297 | +21,2 % | 53,092 / 53,375 | 64,367 / 64,883 | 0,114 | 0,252 | slabše |
| titan | toskana | avtopilot na tipkah | profil igre + motnja (3 semena, 15 krogov) | 57,178 | 77,163 | +19,985 | +35,0 % | 57,092 / 57,350 | 76,267 / 77,917 | 0,067 | 0,514 | slabše |
| titan | toskana | avtopilot na tipkah | najboljši čist + motnja (3 semena, 15 krogov) | 53,354 | 64,601 | +11,247 | +21,1 % | 53,217 / 53,517 | 63,833 / 65,042 | 0,090 | 0,358 | slabše |

\* najboljši profil leži na robu iskalne mreže (bočno 0,25 ali 1,6; zavore 0,4 ali 1,6): iskanje ni obkrožilo najboljšega profila, zato je čas zgornja meja najboljšega čistega časa (zunaj mreže je lahko še hitrejši).

## Krogi: posamezni časi (s), profil igre in najboljši čist profil

| različica | vozilo | proga | voznik | vožnja | stoječi | 1 | 2 | 3 | 4 | 5 | čist |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| prej | pico | jezero | avtopilot | profil igre | 47,100 | 45,142 | 45,142 | 45,142 | 45,142 | 45,142 | da |
| prej | pico | jezero | avtopilot | najboljši čist 1.5/1 | 44,717 | 42,725 | 42,733 | 42,725 | 42,725 | 42,725 | da |
| prej | pico | toskana | avtopilot | profil igre | 45,492 | 44,000 | 44,008 | 44,000 | 44,008 | 44,008 | da |
| prej | pico | toskana | avtopilot | najboljši čist 1.35/1.6 | 43,158 | 41,533 | 41,533 | 41,533 | 41,533 | 41,533 | da |
| prej | kaze | jezero | avtopilot | profil igre | 47,242 | 45,142 | 45,142 | 45,142 | 45,142 | 45,142 | da |
| prej | kaze | jezero | avtopilot | najboljši čist 1.55/1 | 44,983 | 42,842 | 42,842 | 42,842 | 42,842 | 42,842 | da |
| prej | kaze | toskana | avtopilot | profil igre | 45,867 | 44,242 | 44,242 | 44,242 | 44,242 | 44,242 | da |
| prej | kaze | toskana | avtopilot | najboljši čist 1.35/1.6 | 43,858 | 42,083 | 42,075 | 42,075 | 42,075 | 42,083 | da |
| prej | vortex | jezero | avtopilot | profil igre | 46,267 | 44,500 | 44,500 | 44,500 | 44,500 | 44,500 | da |
| prej | vortex | jezero | avtopilot | najboljši čist 1.55/1 | 43,833 | 42,008 | 42,017 | 42,017 | 42,017 | 42,017 | da |
| prej | vortex | toskana | avtopilot | profil igre | 44,733 | 43,400 | 43,392 | 43,392 | 43,392 | 43,400 | da |
| prej | vortex | toskana | avtopilot | najboljši čist 1.5/1.6 | 42,250 | 40,783 | 40,792 | 40,783 | 40,792 | 40,783 | da |
| prej | tiger | jezero | avtopilot | profil igre | 43,300 | 41,467 | 41,467 | 41,467 | 41,467 | 41,458 | da |
| prej | tiger | jezero | avtopilot | najboljši čist 1.6/1.15 | 40,567 | 38,633 | 38,642 | 38,642 | 38,642 | 38,642 | da |
| prej | tiger | toskana | avtopilot | profil igre | 42,800 | 41,383 | 41,383 | 41,383 | 41,392 | 41,383 | da |
| prej | tiger | toskana | avtopilot | najboljši čist 1.6/1.6 | 39,858 | 38,317 | 38,317 | 38,317 | 38,317 | 38,317 | da |
| prej | formula | jezero | avtopilot | profil igre | 41,025 | 39,233 | 39,233 | 39,233 | 39,233 | 39,233 | da |
| prej | formula | jezero | avtopilot | najboljši čist 1.6/1.6 | 37,133 | 35,208 | 35,208 | 35,208 | 35,208 | 35,208 | da |
| prej | formula | toskana | avtopilot | profil igre | 41,117 | 39,783 | 39,783 | 39,783 | 39,783 | 39,783 | da |
| prej | formula | toskana | avtopilot | najboljši čist 1.55/1.6 | 38,017 | 36,517 | 36,500 | 36,492 | 36,500 | 36,500 | da |
| prej | titan | jezero | avtopilot | profil igre | 58,625 | 55,367 | 55,358 | 55,358 | 55,350 | 55,358 | da |
| prej | titan | jezero | avtopilot | najboljši čist 1.6/1.3 | 54,933 | 51,533 | 51,533 | 51,533 | 51,533 | 51,533 | da |
| prej | titan | toskana | avtopilot | profil igre | 56,467 | 53,875 | 53,867 | 53,858 | 53,867 | 53,858 | da |
| prej | titan | toskana | avtopilot | najboljši čist 1.6/1.6 | 52,967 | 50,242 | 50,233 | 50,233 | 50,233 | 50,233 | da |
| prej | pico | jezero | avtopilot na tipkah | profil igre | 48,100 | 45,892 | 45,875 | 45,833 | 45,875 | 45,883 | da |
| prej | pico | jezero | avtopilot na tipkah | najboljši čist 1.6/0.85 | 45,442 | 43,150 | 43,250 | 43,092 | 43,125 | 43,225 | da |
| prej | pico | toskana | avtopilot na tipkah | profil igre | 46,858 | 45,175 | 45,175 | 45,250 | 45,083 | 45,133 | da |
| prej | pico | toskana | avtopilot na tipkah | najboljši čist 1.6/1.6 | 44,442 | 42,258 | 42,575 | 42,317 | 42,408 | 42,667 | da |
| prej | kaze | jezero | avtopilot na tipkah | profil igre | 48,742 | 46,142 | 46,100 | 46,167 | 46,208 | 46,183 | da |
| prej | kaze | jezero | avtopilot na tipkah | najboljši čist 1.55/1 | 45,958 | 43,500 | 43,283 | 43,408 | 43,592 | 43,450 | da |
| prej | kaze | toskana | avtopilot na tipkah | profil igre | 47,700 | 45,783 | 45,658 | 45,642 | 45,775 | 45,808 | da |
| prej | kaze | toskana | avtopilot na tipkah | najboljši čist 1.55/1.45 | 45,267 | 43,067 | 43,100 | 43,158 | 43,000 | 43,125 | da |
| prej | vortex | jezero | avtopilot na tipkah | profil igre | 47,308 | 45,250 | 45,300 | 45,383 | 45,275 | 45,333 | da |
| prej | vortex | jezero | avtopilot na tipkah | najboljši čist 1.5/1.15 | 44,633 | 42,483 | 42,375 | 42,525 | 42,458 | 42,550 | da |
| prej | vortex | toskana | avtopilot na tipkah | profil igre | 45,817 | 44,317 | 44,250 | 44,242 | 44,250 | 44,292 | da |
| prej | vortex | toskana | avtopilot na tipkah | najboljši čist 1.6/1.6 | 43,533 | 41,617 | 41,808 | 41,542 | 41,600 | 41,567 | da |
| prej | tiger | jezero | avtopilot na tipkah | profil igre | 44,767 | 42,675 | 42,650 | 42,492 | 42,500 | 42,567 | da |
| prej | tiger | jezero | avtopilot na tipkah | najboljši čist 1.55/1.3 | 41,708 | 39,508 | 39,208 | 39,408 | 39,375 | 39,117 | da |
| prej | tiger | toskana | avtopilot na tipkah | profil igre | 44,375 | 42,708 | 42,708 | 42,650 | 42,533 | 42,750 | da |
| prej | tiger | toskana | avtopilot na tipkah | najboljši čist 1.6/1.6 | 41,508 | 39,692 | 39,367 | 39,583 | 39,733 | 39,758 | da |
| prej | formula | jezero | avtopilot na tipkah | profil igre | 43,117 | 40,942 | 40,883 | 40,917 | 40,900 | 40,892 | da |
| prej | formula | jezero | avtopilot na tipkah | najboljši čist 1.6/1.6 | 38,892 | 36,258 | 36,500 | 36,342 | 36,492 | 36,442 | da |
| prej | formula | toskana | avtopilot na tipkah | profil igre | 43,275 | 41,600 | 41,658 | 41,508 | 41,725 | 41,550 | da |
| prej | formula | toskana | avtopilot na tipkah | najboljši čist 1.6/1.6 | 40,317 | 38,383 | 38,408 | 38,600 | 38,325 | 38,433 | da |
| prej | titan | jezero | avtopilot na tipkah | profil igre | 62,375 | 58,492 | 58,575 | 58,475 | 58,492 | 58,525 | da |
| prej | titan | jezero | avtopilot na tipkah | najboljši čist 1.6/1.45 | 58,758 | 54,800 | 54,400 | 54,725 | 54,392 | 54,525 | da |
| prej | titan | toskana | avtopilot na tipkah | profil igre | 60,242 | 57,025 | 57,150 | 57,125 | 57,100 | 57,192 | da |
| prej | titan | toskana | avtopilot na tipkah | najboljši čist 1.6/1.6 | 56,575 | 53,092 | 53,300 | 53,375 | 53,358 | 53,317 | da |
| potem | pico | jezero | avtopilot | profil igre | 79,208 | 76,583 | 76,700 | 76,567 | 76,658 | 76,592 | ne |
| potem | pico | jezero | avtopilot | najboljši čist 0.55/0.55 | 62,950 | 59,850 | 59,867 | 59,867 | 59,892 | 59,867 | da |
| potem | pico | toskana | avtopilot | profil igre | 72,358 | 69,233 | 69,833 | 69,983 | 69,983 | 69,292 | ne |
| potem | pico | toskana | avtopilot | najboljši čist 0.5/0.85 | 60,833 | 58,417 | 58,417 | 58,433 | 58,408 | 58,417 | da |
| potem | kaze | jezero | avtopilot | profil igre | 78,167 | 77,517 | 77,008 | 77,325 | 76,792 | 77,217 | ne |
| potem | kaze | jezero | avtopilot | najboljši čist 0.65/0.55 | 60,025 | 57,550 | 57,550 | 57,550 | 57,550 | 57,550 | da |
| potem | kaze | toskana | avtopilot | profil igre | 66,267 | 65,283 | 65,650 | 65,150 | 65,875 | 66,808 | ne |
| potem | kaze | toskana | avtopilot | najboljši čist 0.8/0.55 | 57,117 | 55,592 | 55,567 | 55,567 | 55,575 | 55,592 | da |
| potem | vortex | jezero | avtopilot | profil igre | 68,050 | 66,675 | 66,967 | 66,975 | 67,200 | 67,658 | ne |
| potem | vortex | jezero | avtopilot | najboljši čist 0.7/0.55 | 56,450 | 54,692 | 54,692 | 54,717 | 54,733 | 54,692 | da |
| potem | vortex | toskana | avtopilot | profil igre | 62,583 | 61,675 | 61,675 | 61,658 | 61,667 | 61,667 | ne |
| potem | vortex | toskana | avtopilot | najboljši čist 0.6/1 | 53,467 | 52,325 | 52,300 | 52,325 | 52,317 | 52,267 | da |
| potem | tiger | jezero | avtopilot | profil igre | 51,842 | 50,358 | 50,558 | 50,833 | 55,108 | 55,000 | ne |
| potem | tiger | jezero | avtopilot | najboljši čist 0.9/0.7 | 48,225 | 46,342 | 46,342 | 46,367 | 46,358 | 46,342 | da |
| potem | tiger | toskana | avtopilot | profil igre | 48,967 | 47,833 | 47,800 | 47,817 | 47,875 | 47,800 | ne |
| potem | tiger | toskana | avtopilot | najboljši čist 0.7/1.3 | 46,500 | 45,158 | 45,150 | 45,142 | 45,192 | 45,142 | da |
| potem | formula | jezero | avtopilot | profil igre | 41,942 | 40,092 | 40,117 | 40,100 | 40,108 | 40,108 | da |
| potem | formula | jezero | avtopilot | najboljši čist 1.1/0.85 | 41,833 | 40,067 | 40,033 | 40,033 | 40,033 | 40,042 | da |
| potem | formula | toskana | avtopilot | profil igre | 41,917 | 40,683 | 40,667 | 40,675 | 40,675 | 40,667 | da |
| potem | formula | toskana | avtopilot | najboljši čist 0.85/1.6 | 40,967 | 39,650 | 39,642 | 39,642 | 39,642 | 39,633 | da |
| potem | titan | jezero | avtopilot | profil igre | 87,625 | 86,125 | 86,317 | 86,550 | 86,292 | 86,358 | ne |
| potem | titan | jezero | avtopilot | najboljši čist 0.65/0.55 | 68,708 | 65,983 | 65,992 | 65,983 | 65,983 | 65,983 | da |
| potem | titan | toskana | avtopilot | profil igre | 78,975 | 75,000 | 77,750 | 74,992 | 76,508 | 75,100 | ne |
| potem | titan | toskana | avtopilot | najboljši čist 0.55/1.15 | 65,933 | 63,875 | 63,892 | 63,842 | 63,892 | 63,883 | da |
| potem | pico | jezero | avtopilot na tipkah | profil igre | 82,067 | 80,142 | 80,033 | 80,292 | 80,008 | 80,383 | ne |
| potem | pico | jezero | avtopilot na tipkah | najboljši čist 0.6/0.4 | 63,808 | 60,583 | 60,492 | 60,575 | 60,658 | 60,667 | da |
| potem | pico | toskana | avtopilot na tipkah | profil igre | 73,917 | 72,000 | 71,892 | 72,358 | 71,825 | 72,208 | ne |
| potem | pico | toskana | avtopilot na tipkah | najboljši čist 0.5/0.85 | 60,433 | 58,050 | 58,083 | 57,742 | 57,758 | 57,717 | da |
| potem | kaze | jezero | avtopilot na tipkah | profil igre | 81,667 | 72,050 | 80,292 | 78,817 | 78,083 | 79,583 | ne |
| potem | kaze | jezero | avtopilot na tipkah | najboljši čist 0.65/0.4 | 60,450 | 58,508 | 58,358 | 58,308 | 58,267 | 58,375 | da |
| potem | kaze | toskana | avtopilot na tipkah | profil igre | 70,025 | 67,533 | 68,267 | 67,158 | 68,025 | 67,717 | ne |
| potem | kaze | toskana | avtopilot na tipkah | najboljši čist 0.5/0.85 | 57,958 | 56,308 | 56,217 | 56,158 | 56,175 | 56,233 | da |
| potem | vortex | jezero | avtopilot na tipkah | profil igre | 68,567 | 68,333 | 68,917 | 69,133 | 68,225 | 68,808 | ne |
| potem | vortex | jezero | avtopilot na tipkah | najboljši čist 0.6/0.55 | 57,600 | 55,833 | 55,867 | 55,733 | 55,975 | 55,967 | da |
| potem | vortex | toskana | avtopilot na tipkah | profil igre | 64,283 | 63,825 | 63,750 | 63,750 | 63,700 | 63,592 | ne |
| potem | vortex | toskana | avtopilot na tipkah | najboljši čist 0.45/1 | 53,583 | 52,483 | 52,575 | 52,358 | 52,567 | 52,392 | da |
| potem | tiger | jezero | avtopilot na tipkah | profil igre | 62,842 | 56,150 | 56,442 | 56,542 | 56,317 | 56,658 | ne |
| potem | tiger | jezero | avtopilot na tipkah | najboljši čist 0.8/0.7 | 49,058 | 47,125 | 47,158 | 47,108 | 47,150 | 47,100 | da |
| potem | tiger | toskana | avtopilot na tipkah | profil igre | 50,367 | 49,308 | 49,533 | 49,392 | 49,733 | 49,408 | ne |
| potem | tiger | toskana | avtopilot na tipkah | najboljši čist 0.7/1.15 | 46,750 | 45,317 | 45,542 | 45,383 | 45,408 | 45,342 | da |
| potem | formula | jezero | avtopilot na tipkah | profil igre | 42,650 | 40,892 | 40,933 | 40,817 | 40,967 | 40,817 | da |
| potem | formula | jezero | avtopilot na tipkah | najboljši čist 1.1/0.85 | 42,467 | 40,625 | 40,658 | 40,542 | 40,850 | 40,683 | da |
| potem | formula | toskana | avtopilot na tipkah | profil igre | 42,400 | 41,258 | 41,158 | 41,275 | 41,458 | 41,150 | ne |
| potem | formula | toskana | avtopilot na tipkah | najboljši čist 0.8/1.6 | 41,075 | 39,908 | 39,758 | 39,775 | 39,842 | 39,875 | da |
| potem | titan | jezero | avtopilot na tipkah | profil igre | 91,450 | 89,117 | 88,133 | 89,000 | 90,075 | 89,650 | ne |
| potem | titan | jezero | avtopilot na tipkah | najboljši čist 0.6/0.55 | 69,842 | 66,825 | 66,967 | 66,825 | 67,075 | 66,925 | da |
| potem | titan | toskana | avtopilot na tipkah | profil igre | 78,933 | 76,617 | 77,167 | 76,500 | 77,833 | 77,433 | ne |
| potem | titan | toskana | avtopilot na tipkah | najboljši čist 0.55/1 | 66,567 | 64,833 | 64,883 | 64,392 | 64,367 | 64,450 | da |

## Dirke s tekmeci (7 tekmecev, 5 krogov; vožnja AI nespremenjena)

Profil hitrosti tekmecev: prej – lasten profil (iz gum in zavor lastnega avta) v 0 od 96 dirk, potem – lasten profil (iz gum in zavor lastnega avta) v 96 od 96 dirk; v drugih dirkah profil dosedanjega oprijema.

Leteči krogi so krogi 2–5. Težave AI so vsote vseh sedmih tekmecev: končalo/tekmecev, odstopi (uničen avto), dotiki zidu, trki z avti, zavrteli, sekunde s štirimi kolesi zunaj ceste; nato škoda tekmecev (povprečje na tekmeca / največja, v %). Škoda igralca je v zadnjem stolpcu.

| vozilo | proga | varianta | prej: igralec / AI leteči | prej: igralec − AI | potem: igralec / AI leteči | potem: igralec − AI | prej / potem: mesto | prej AI: končalo, odstopi, zid, trki, zavrteli, izven 4 (s); škoda | potem AI: končalo, odstopi, zid, trki, zavrteli, izven 4 (s); škoda | prej / potem: škoda igralca (%) |
|---|---|---|---|---:|---|---:|---|---|---|---|
| pico | jezero | osnova | 46,31 / 46,44 | -0,13 s (-0,3 %) | 76,88 / 63,11 | +13,77 s (+21,8 %) | 4 / 8 | 7/7, 0, 0,0, 22,0, 0, 0,0; 4,7 / 32 % | 7/7, 0, 0,0, 6,0, 0, 2,3; 4,7 / 17 % | 31 / 100 |
| pico | jezero | lahka | 45,17 / 48,91 | -3,74 s (-7,6 %) | 77,01 / 69,94 | +7,07 s (+10,1 %) | 1 / 8 | 7/7, 0, 0,0, 5,0, 0, 0,0; 1,4 / 4 % | 7/7, 0, 0,0, 8,0, 0, 5,0; 4,6 / 16 % | 2 / 100 |
| pico | jezero | tezka | 45,29 / 44,50 | +0,79 s (+1,8 %) | 76,59 / 59,61 | +16,98 s (+28,5 %) | 8 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 2,0, 26,0, 0, 21,1; 23,0 / 100 % | 0 / 100 |
| pico | jezero | spredaj | 45,14 / 45,51 | -0,37 s (-0,8 %) | 76,48 / 62,87 | +13,61 s (+21,6 %) | 1 / 8 | 7/7, 0, 0,0, 4,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 0,0, 16,0, 0, 3,9; 26,1 / 90 % | 0 / 100 |
| pico | jezero | tipke | 47,62 / 47,31 | +0,31 s (+0,7 %) | 80,65 / 63,15 | +17,50 s (+27,7 %) | 7 / 8 | 7/7, 0, 0,0, 12,0, 0, 0,0; 1,6 / 9 % | 7/7, 0, 0,0, 7,0, 0, 0,0; 5,7 / 19 % | 9 / 100 |
| pico | jezero | cistIgralec | 42,87 / 45,37 | -2,50 s (-5,5 %) | 61,84 / 61,93 | -0,09 s (-0,1 %) | 1 / 6 | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,6 / 7 % | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,6 / 2 % | 9 / 39 |
| pico | jezero | cistIgralecSpredaj | 42,73 / 45,26 | -2,53 s (-5,6 %) | 59,89 / 60,58 | -0,69 s (-1,1 %) | 1 / 3 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 2,0, 5,0, 0, 7,4; 3,0 / 16 % | 0 / 12 |
| pico | jezero | profilVseh | 43,31 / 43,50 | -0,19 s (-0,4 %) | 60,95 / 74,33 | -13,38 s (-18,0 %) | 5 / 1 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 15,0, 0, 0,0; 2,9 / 8 % | 0 / 20 |
| pico | toskana | osnova | 45,55 / 45,62 | -0,07 s (-0,2 %) | 70,12 / 61,24 | +8,88 s (+14,5 %) | 5 / 8 | 7/7, 0, 0,0, 5,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 9,0, 0, 1,1; 7,9 / 24 % | 0 / 100 |
| pico | toskana | lahka | 44,01 / 48,14 | -4,13 s (-8,6 %) | 69,29 / 66,89 | +2,40 s (+3,6 %) | 1 / 6 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,1 / 1 % | 7/7, 0, 0,0, 30,0, 0, 1,3; 17,7 / 47 % | 1 / 100 |
| pico | toskana | tezka | 44,47 / 43,57 | +0,90 s (+2,1 %) | 68,80 / 56,20 | +12,60 s (+22,4 %) | 8 / 8 | 7/7, 0, 0,0, 1,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 4,0, 12,0, 0, 2,5; 9,1 / 46 % | 0 / 100 |
| pico | toskana | spredaj | 44,00 / 44,59 | -0,59 s (-1,3 %) | 70,24 / 61,16 | +9,08 s (+14,8 %) | 1 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 5,0, 0, 0,0; 2,4 / 14 % | 0 / 100 |
| pico | toskana | tipke | 46,26 / 46,20 | +0,06 s (+0,1 %) | 70,31 / 61,02 | +9,29 s (+15,2 %) | 6 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 22,0, 0, 0,0; 21,4 / 59 % | 0 / 100 |
| pico | toskana | cistIgralec | 41,87 / 44,53 | -2,66 s (-6,0 %) | 60,23 / 59,76 | +0,47 s (+0,8 %) | 1 / 6 | 7/7, 0, 0,0, 5,0, 0, 0,0; 2,7 / 9 % | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,4 / 5 % | 19 / 0 |
| pico | toskana | cistIgralecSpredaj | 41,53 / 44,34 | -2,81 s (-6,3 %) | 58,70 / 59,01 | -0,31 s (-0,5 %) | 1 / 2 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 6,0, 0, 0,7; 0,6 / 2 % | 0 / 0 |
| pico | toskana | profilVseh | 42,45 / 42,43 | +0,02 s (0,0 %) | 58,84 / 70,17 | -11,33 s (-16,1 %) | 4 / 1 | 7/7, 0, 0,0, 9,0, 0, 0,0; 0,3 / 1 % | 7/7, 0, 0,0, 10,0, 0, 0,0; 3,9 / 8 % | 2 / 15 |
| kaze | jezero | osnova | 46,04 / 46,34 | -0,30 s (-0,6 %) | 75,54 / 63,19 | +12,35 s (+19,5 %) | 4 / 8 | 7/7, 0, 0,0, 9,0, 0, 0,0; 2,1 / 14 % | 7/7, 0, 2,0, 16,0, 0, 11,6; 14,3 / 69 % | 13 / 100 |
| kaze | jezero | lahka | 45,13 / 48,93 | -3,80 s (-7,8 %) | 75,82 / 69,82 | +6,00 s (+8,6 %) | 1 / 8 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 4,0, 27,0, 0, 20,6; 33,6 / 100 % | 0 / 100 |
| kaze | jezero | tezka | 45,14 / 44,46 | +0,68 s (+1,5 %) | 77,41 / 59,43 | +17,98 s (+30,3 %) | 7 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 4,0, 21,0, 0, 8,7; 28,1 / 98 % | 0 / 100 |
| kaze | jezero | spredaj | 45,14 / 45,60 | -0,46 s (-1,0 %) | 78,53 / 63,00 | +15,53 s (+24,7 %) | 1 / 8 | 7/7, 0, 0,0, 4,0, 0, 0,0; 2,0 / 5 % | 7/7, 0, 0,0, 8,0, 0, 0,0; 7,7 / 34 % | 0 / 100 |
| kaze | jezero | tipke | 47,43 / 47,31 | +0,12 s (+0,3 %) | 77,95 / 63,09 | +14,86 s (+23,6 %) | 7 / 8 | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,9 / 13 % | 7/7, 0, 0,0, 12,0, 0, 0,7; 8,4 / 34 % | 13 / 100 |
| kaze | jezero | cistIgralec | 43,46 / 45,61 | -2,15 s (-4,7 %) | 57,71 / 60,03 | -2,32 s (-3,9 %) | 1 / 2 | 7/7, 0, 0,0, 8,0, 0, 0,0; 2,6 / 13 % | 7/7, 0, 0,0, 7,0, 0, 0,0; 2,1 / 9 % | 16 / 6 |
| kaze | jezero | cistIgralecSpredaj | 42,84 / 45,23 | -2,39 s (-5,3 %) | 57,63 / 59,57 | -1,94 s (-3,3 %) | 1 / 2 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 0,0, 4,0, 0, 0,0; 0,6 / 2 % | 0 / 0 |
| kaze | jezero | profilVseh | 44,00 / 43,70 | +0,30 s (+0,7 %) | 57,90 / 70,79 | -12,89 s (-18,2 %) | 8 / 1 | 7/7, 0, 0,0, 11,0, 0, 0,0; 2,1 / 15 % | 7/7, 0, 0,0, 13,0, 0, 0,0; 2,6 / 9 % | 15 / 4 |
| kaze | toskana | osnova | 45,25 / 45,61 | -0,36 s (-0,8 %) | 64,87 / 60,96 | +3,91 s (+6,4 %) | 4 / 8 | 7/7, 0, 0,0, 1,0, 0, 0,0; 0,1 / 1 % | 7/7, 0, 3,0, 24,0, 0, 4,6; 21,7 / 90 % | 1 / 100 |
| kaze | toskana | lahka | 44,24 / 48,20 | -3,96 s (-8,2 %) | 64,08 / 64,71 | -0,63 s (-1,0 %) | 1 / 2 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 1,0, 41,0, 0, 1,4; 23,4 / 75 % | 0 / 100 |
| kaze | toskana | tezka | 44,56 / 43,51 | +1,05 s (+2,4 %) | 63,65 / 56,09 | +7,56 s (+13,5 %) | 8 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 14,0, 0, 0,0; 5,4 / 20 % | 0 / 100 |
| kaze | toskana | spredaj | 44,24 / 44,80 | -0,56 s (-1,2 %) | 63,08 / 60,71 | +2,37 s (+3,9 %) | 1 / 6 | 7/7, 0, 0,0, 8,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 2,0, 33,0, 0, 3,7; 22,7 / 74 % | 0 / 100 |
| kaze | toskana | tipke | 47,26 / 46,62 | +0,64 s (+1,4 %) | 64,76 / 60,84 | +3,92 s (+6,4 %) | 8 / 8 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,6 / 4 % | 7/7, 0, 0,0, 33,0, 0, 0,0; 23,7 / 58 % | 4 / 100 |
| kaze | toskana | cistIgralec | 42,83 / 44,71 | -1,88 s (-4,2 %) | 57,97 / 58,82 | -0,85 s (-1,4 %) | 1 / 3 | 7/7, 0, 0,0, 8,0, 0, 0,0; 3,9 / 10 % | 7/7, 0, 0,0, 10,0, 0, 0,0; 2,6 / 8 % | 26 / 4 |
| kaze | toskana | cistIgralecSpredaj | 42,08 / 44,38 | -2,30 s (-5,2 %) | 55,57 / 57,65 | -2,08 s (-3,6 %) | 1 / 1 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 4,0, 0, 0,0; 1,1 / 3 % | 0 / 0 |
| kaze | toskana | profilVseh | 42,64 / 42,41 | +0,23 s (+0,5 %) | 55,56 / 65,49 | -9,93 s (-15,2 %) | 6 / 1 | 7/7, 0, 0,0, 10,0, 0, 0,0; 1,1 / 8 % | 7/7, 0, 0,0, 8,0, 0, 0,0; 3,1 / 5 % | 8 / 12 |
| vortex | jezero | osnova | 45,59 / 46,23 | -0,64 s (-1,4 %) | 68,20 / 62,81 | +5,39 s (+8,6 %) | 2 / 8 | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,4 / 8 % | 7/7, 0, 0,0, 21,0, 0, 4,7; 24,9 / 100 % | 8 / 100 |
| vortex | jezero | lahka | 44,51 / 48,87 | -4,36 s (-8,9 %) | 66,90 / 67,19 | -0,29 s (-0,4 %) | 1 / 6 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,1 / 1 % | 7/7, 0, 0,0, 23,0, 0, 4,0; 25,9 / 59 % | 1 / 100 |
| vortex | jezero | tezka | 44,56 / 44,46 | +0,10 s (+0,2 %) | 67,64 / 58,88 | +8,76 s (+14,9 %) | 6 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 4,0, 16,0, 0, 13,4; 10,7 / 37 % | 0 / 100 |
| vortex | jezero | spredaj | 44,50 / 45,25 | -0,75 s (-1,7 %) | 67,89 / 62,69 | +5,20 s (+8,3 %) | 1 / 8 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 2,0, 15,0, 0, 7,3; 19,4 / 74 % | 0 / 100 |
| vortex | jezero | tipke | 46,19 / 46,73 | -0,54 s (-1,2 %) | 69,05 / 63,42 | +5,63 s (+8,9 %) | 4 / 8 | 7/7, 0, 0,0, 9,0, 0, 0,0; 1,7 / 10 % | 7/7, 0, 3,0, 14,0, 0, 23,2; 19,3 / 86 % | 10 / 100 |
| vortex | jezero | cistIgralec | 42,30 / 45,38 | -3,08 s (-6,8 %) | 56,66 / 60,09 | -3,43 s (-5,7 %) | 1 / 1 | 7/7, 0, 0,0, 7,0, 0, 0,0; 3,6 / 11 % | 7/7, 0, 0,0, 7,0, 0, 0,0; 1,4 / 4 % | 18 / 100 |
| vortex | jezero | cistIgralecSpredaj | 42,01 / 45,21 | -3,20 s (-7,1 %) | 54,69 / 59,57 | -4,88 s (-8,2 %) | 1 / 1 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 0,0, 2,0, 0, 0,0; 1,4 / 5 % | 0 / 0 |
| vortex | jezero | profilVseh | 43,02 / 43,17 | -0,15 s (-0,3 %) | 55,18 / 69,66 | -14,48 s (-20,8 %) | 3 / 1 | 7/7, 0, 0,0, 13,0, 0, 0,0; 1,9 / 6 % | 7/7, 0, 0,0, 14,0, 0, 0,0; 2,6 / 9 % | 5 / 31 |
| vortex | toskana | osnova | 44,47 / 45,35 | -0,88 s (-1,9 %) | 60,03 / 59,64 | +0,39 s (+0,7 %) | 2 / 4 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,9 / 6 % | 7/7, 0, 1,0, 28,0, 0, 2,8; 25,7 / 59 % | 6 / 100 |
| vortex | toskana | lahka | 43,39 / 48,11 | -4,72 s (-9,8 %) | 82,10 / 66,54 | +15,56 s (+23,4 %) | 1 / 8 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 2,0, 17,0, 1, 0,3; 22,4 / 47 % | 0 / 100 |
| vortex | toskana | tezka | 44,49 / 43,68 | +0,81 s (+1,9 %) | 60,81 / 56,41 | +4,40 s (+7,8 %) | 7 / 7 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 15,0, 1, 2,8; 9,6 / 25 % | 0 / 100 |
| vortex | toskana | spredaj | 43,39 / 44,41 | -1,02 s (-2,3 %) | 61,71 / 60,05 | +1,66 s (+2,8 %) | 1 / 6 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 1,0, 40,0, 0, 2,6; 28,4 / 100 % | 0 / 100 |
| vortex | toskana | tipke | 45,62 / 45,68 | -0,06 s (-0,1 %) | 64,81 / 60,88 | +3,93 s (+6,5 %) | 5 / 8 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,1 / 1 % | 7/7, 0, 8,0, 44,0, 0, 13,8; 35,1 / 100 % | 1 / 100 |
| vortex | toskana | cistIgralec | 40,98 / 44,41 | -3,43 s (-7,7 %) | 53,00 / 57,73 | -4,73 s (-8,2 %) | 1 / 1 | 7/7, 0, 0,0, 5,0, 0, 0,0; 2,9 / 12 % | 7/7, 0, 0,0, 19,0, 0, 0,0; 4,3 / 12 % | 17 / 49 |
| vortex | toskana | cistIgralecSpredaj | 40,79 / 44,34 | -3,55 s (-8,0 %) | 52,32 / 57,86 | -5,54 s (-9,6 %) | 1 / 1 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 12,0, 0, 0,0; 1,7 / 3 % | 0 / 0 |
| vortex | toskana | profilVseh | 42,08 / 42,47 | -0,39 s (-0,9 %) | 52,50 / 65,59 | -13,09 s (-20,0 %) | 3 / 1 | 7/7, 0, 0,0, 13,0, 0, 0,0; 9,6 / 39 % | 7/7, 0, 0,0, 8,0, 0, 0,0; 5,1 / 20 % | 34 / 26 |
| tiger | jezero | osnova | 42,56 / 43,09 | -0,53 s (-1,2 %) | 49,93 / 50,56 | -0,63 s (-1,2 %) | 3 / 2 | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,4 / 3 % | 7/7, 0, 0,0, 12,0, 0, 6,1; 8,0 / 35 % | 6 / 100 |
| tiger | jezero | lahka | 41,53 / 45,51 | -3,98 s (-8,7 %) | 49,96 / 53,62 | -3,66 s (-6,8 %) | 1 / 1 | 7/7, 0, 0,0, 10,0, 0, 0,0; 3,3 / 7 % | 7/7, 0, 0,0, 10,0, 0, 0,0; 7,4 / 19 % | 10 / 34 |
| tiger | jezero | tezka | 41,85 / 40,89 | +0,96 s (+2,3 %) | 52,99 / 48,04 | +4,95 s (+10,3 %) | 8 / 8 | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,7 / 6 % | 7/7, 0, 0,0, 12,0, 0, 0,0; 4,7 / 14 % | 0 / 70 |
| tiger | jezero | spredaj | 41,47 / 42,14 | -0,67 s (-1,6 %) | 53,44 / 51,02 | +2,42 s (+4,7 %) | 1 / 8 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,9 / 3 % | 7/7, 0, 0,0, 15,0, 0, 0,0; 11,4 / 31 % | 0 / 100 |
| tiger | jezero | tipke | 43,62 / 43,68 | -0,06 s (-0,1 %) | 68,68 / 52,47 | +16,21 s (+30,9 %) | 6 / 8 | 7/7, 0, 0,0, 10,0, 0, 0,0; 1,3 / 4 % | 7/7, 0, 0,0, 9,0, 0, 8,4; 3,4 / 13 % | 5 / 100 |
| tiger | jezero | cistIgralec | 38,86 / 42,05 | -3,19 s (-7,6 %) | 46,36 / 49,27 | -2,91 s (-5,9 %) | 1 / 1 | 7/7, 0, 0,0, 8,0, 0, 0,0; 3,9 / 10 % | 7/7, 0, 0,0, 11,0, 0, 0,5; 4,0 / 14 % | 22 / 3 |
| tiger | jezero | cistIgralecSpredaj | 38,64 / 41,91 | -3,27 s (-7,8 %) | 46,34 / 49,39 | -3,05 s (-6,2 %) | 1 / 1 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 4,0, 0, 0,0; 0,0 / 0 % | 0 / 0 |
| tiger | jezero | profilVseh | 38,70 / 39,21 | -0,51 s (-1,3 %) | 46,37 / 52,50 | -6,13 s (-11,7 %) | 3 / 1 | 7/7, 0, 0,0, 11,0, 0, 0,0; 1,4 / 5 % | 7/7, 0, 0,0, 11,0, 0, 0,0; 2,9 / 10 % | 0 / 2 |
| tiger | toskana | osnova | 42,32 / 42,80 | -0,48 s (-1,1 %) | 51,99 / 49,59 | +2,40 s (+4,8 %) | 3 / 8 | 7/7, 0, 0,0, 10,0, 0, 0,0; 1,0 / 3 % | 7/7, 0, 0,0, 37,0, 0, 0,0; 8,0 / 21 % | 1 / 100 |
| tiger | toskana | lahka | 41,40 / 45,58 | -4,18 s (-9,2 %) | 48,38 / 52,71 | -4,33 s (-8,2 %) | 1 / 1 | 7/7, 0, 0,0, 8,0, 0, 0,0; 0,4 / 3 % | 7/7, 0, 0,0, 13,0, 0, 0,0; 3,1 / 16 % | 3 / 100 |
| tiger | toskana | tezka | 41,80 / 40,92 | +0,88 s (+2,2 %) | 55,02 / 46,90 | +8,12 s (+17,3 %) | 8 / 8 | 7/7, 0, 0,0, 14,0, 0, 0,0; 1,0 / 3 % | 7/7, 0, 0,0, 18,0, 0, 0,0; 6,3 / 23 % | 0 / 100 |
| tiger | toskana | spredaj | 41,39 / 42,10 | -0,71 s (-1,7 %) | 51,28 / 48,95 | +2,33 s (+4,8 %) | 1 / 8 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,3 / 1 % | 7/7, 0, 0,0, 9,0, 0, 0,0; 0,0 / 0 % | 0 / 100 |
| tiger | toskana | tipke | 43,84 / 43,81 | +0,03 s (+0,1 %) | 58,57 / 50,98 | +7,59 s (+14,9 %) | 6 / 8 | 7/7, 0, 0,0, 11,0, 0, 0,0; 0,9 / 4 % | 7/7, 0, 0,0, 23,0, 0, 0,0; 8,6 / 25 % | 4 / 100 |
| tiger | toskana | cistIgralec | 38,49 / 42,04 | -3,55 s (-8,4 %) | 45,35 / 48,53 | -3,18 s (-6,6 %) | 1 / 1 | 7/7, 0, 0,0, 6,0, 0, 0,0; 4,1 / 9 % | 7/7, 0, 0,0, 18,0, 0, 0,0; 4,0 / 14 % | 25 / 16 |
| tiger | toskana | cistIgralecSpredaj | 38,32 / 41,97 | -3,65 s (-8,7 %) | 45,16 / 48,39 | -3,23 s (-6,7 %) | 1 / 1 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 0 / 0 |
| tiger | toskana | profilVseh | 39,14 / 39,36 | -0,22 s (-0,6 %) | 45,66 / 51,55 | -5,89 s (-11,4 %) | 4 / 1 | 7/7, 0, 0,0, 8,0, 0, 0,6; 0,9 / 3 % | 7/7, 0, 0,0, 25,0, 0, 0,0; 7,4 / 16 % | 6 / 36 |
| formula | jezero | osnova | 40,17 / 40,49 | -0,32 s (-0,8 %) | 40,16 / 44,13 | -3,97 s (-9,0 %) | 3 / 1 | 7/7, 0, 0,0, 15,0, 0, 0,0; 1,7 / 4 % | 7/7, 0, 0,0, 6,0, 0, 0,0; 2,1 / 8 % | 3 / 15 |
| formula | jezero | lahka | 39,25 / 43,01 | -3,76 s (-8,7 %) | 40,16 / 48,14 | -7,98 s (-16,6 %) | 1 / 1 | 7/7, 0, 0,0, 5,0, 0, 0,0; 4,9 / 19 % | 7/7, 0, 0,0, 3,0, 0, 0,0; 5,0 / 14 % | 11 / 34 |
| formula | jezero | tezka | 39,51 / 38,55 | +0,96 s (+2,5 %) | 40,25 / 42,75 | -2,50 s (-5,8 %) | 8 / 1 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 2,0, 0, 0,0; 1,4 / 8 % | 0 / 10 |
| formula | jezero | spredaj | 39,23 / 39,84 | -0,61 s (-1,5 %) | 40,33 / 44,42 | -4,09 s (-9,2 %) | 1 / 1 | 7/7, 0, 0,0, 10,0, 0, 0,0; 2,0 / 6 % | 7/7, 0, 0,0, 16,0, 0, 0,0; 21,0 / 80 % | 0 / 76 |
| formula | jezero | tipke | 41,83 / 41,65 | +0,18 s (+0,4 %) | 40,91 / 44,13 | -3,22 s (-7,3 %) | 7 / 1 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,9 / 6 % | 7/7, 0, 0,0, 4,0, 0, 0,0; 2,7 / 9 % | 6 / 17 |
| formula | jezero | cistIgralec | 35,26 / 39,76 | -4,50 s (-11,3 %) | 40,08 / 44,17 | -4,09 s (-9,3 %) | 1 / 1 | 7/7, 0, 0,0, 6,0, 0, 0,0; 8,9 / 29 % | 7/7, 0, 0,0, 6,0, 0, 0,0; 3,9 / 13 % | 23 / 14 |
| formula | jezero | cistIgralecSpredaj | 35,21 / 39,67 | -4,46 s (-11,2 %) | 41,95 / 44,26 | -2,31 s (-5,2 %) | 1 / 1 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 7,0, 0, 0,0; 8,1 / 24 % | 0 / 100 |
| formula | jezero | profilVseh | 35,70 / 35,92 | -0,22 s (-0,6 %) | 40,09 / 43,78 | -3,69 s (-8,4 %) | 4 / 1 | 7/7, 0, 0,0, 15,0, 0, 0,0; 3,6 / 9 % | 7/7, 0, 0,0, 3,0, 0, 0,0; 2,4 / 9 % | 3 / 17 |
| formula | toskana | osnova | 40,84 / 41,33 | -0,49 s (-1,2 %) | 40,69 / 44,22 | -3,53 s (-8,0 %) | 3 / 1 | 7/7, 0, 0,0, 5,0, 0, 0,0; 0,1 / 1 % | 7/7, 0, 0,0, 13,0, 0, 0,0; 7,4 / 24 % | 1 / 10 |
| formula | toskana | lahka | 39,78 / 43,69 | -3,91 s (-8,9 %) | 40,68 / 48,14 | -7,46 s (-15,5 %) | 1 / 1 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,9 / 6 % | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,4 / 6 % | 6 / 9 |
| formula | toskana | tezka | 40,21 / 39,25 | +0,96 s (+2,4 %) | 41,75 / 42,70 | -0,95 s (-2,2 %) | 8 / 1 | 7/7, 0, 0,0, 11,0, 0, 0,0; 0,4 / 2 % | 7/7, 0, 0,0, 24,0, 0, 0,0; 2,3 / 7 % | 1 / 5 |
| formula | toskana | spredaj | 39,78 / 40,46 | -0,68 s (-1,7 %) | 40,67 / 44,01 | -3,34 s (-7,6 %) | 1 / 1 | 7/7, 0, 0,0, 10,0, 0, 0,0; 2,0 / 4 % | 7/7, 0, 0,0, 16,0, 0, 0,0; 2,7 / 9 % | 0 / 0 |
| formula | toskana | tipke | 42,94 / 42,47 | +0,47 s (+1,1 %) | 41,56 / 44,43 | -2,87 s (-6,5 %) | 8 / 1 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,1 / 1 % | 7/7, 0, 0,0, 15,0, 0, 0,0; 2,3 / 9 % | 1 / 10 |
| formula | toskana | cistIgralec | 36,50 / 40,29 | -3,79 s (-9,4 %) | 39,73 / 43,93 | -4,20 s (-9,6 %) | 1 / 1 | 7/7, 0, 0,0, 4,0, 0, 0,0; 2,1 / 15 % | 7/7, 0, 0,0, 3,0, 0, 0,0; 2,4 / 13 % | 15 / 16 |
| formula | toskana | cistIgralecSpredaj | 36,50 / 40,29 | -3,79 s (-9,4 %) | 39,64 / 44,02 | -4,38 s (-10,0 %) | 1 / 1 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,3 / 1 % | 7/7, 0, 0,0, 17,0, 0, 0,0; 2,3 / 8 % | 0 / 0 |
| formula | toskana | profilVseh | 37,57 / 37,89 | -0,32 s (-0,8 %) | 39,63 / 43,41 | -3,78 s (-8,7 %) | 4 / 1 | 7/7, 0, 0,0, 22,0, 0, 0,0; 11,4 / 30 % | 7/7, 0, 0,0, 24,0, 0, 0,0; 4,9 / 12 % | 29 / 6 |
| titan | jezero | osnova | 56,97 / 57,32 | -0,35 s (-0,6 %) | 86,73 / 74,24 | +12,49 s (+16,8 %) | 4 / 8 | 7/7, 0, 0,0, 9,0, 0, 0,0; 0,7 / 3 % | 7/7, 0, 0,0, 12,0, 0, 0,8; 5,3 / 16 % | 5 / 100 |
| titan | jezero | lahka | 55,45 / 60,31 | -4,86 s (-8,1 %) | 87,10 / 81,66 | +5,44 s (+6,7 %) | 1 / 8 | 7/7, 0, 0,0, 7,0, 0, 0,0; 0,3 / 1 % | 7/7, 0, 0,0, 37,0, 0, 3,8; 23,0 / 46 % | 2 / 100 |
| titan | jezero | tezka | 55,47 / 54,83 | +0,64 s (+1,2 %) | 88,16 / 68,93 | +19,23 s (+27,9 %) | 6 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 25,0, 0, 0,6; 7,0 / 20 % | 0 / 100 |
| titan | jezero | spredaj | 55,36 / 56,21 | -0,85 s (-1,5 %) | 90,98 / 74,51 | +16,47 s (+22,1 %) | 1 / 8 | 7/7, 0, 0,0, 4,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 19,0, 0, 7,3; 8,3 / 41 % | 0 / 100 |
| titan | jezero | tipke | 59,13 / 58,52 | +0,61 s (+1,0 %) | 93,39 / 74,50 | +18,89 s (+25,4 %) | 8 / 8 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 21,0, 0, 2,5; 6,9 / 15 % | 0 / 100 |
| titan | jezero | cistIgralec | 51,72 / 56,05 | -4,33 s (-7,7 %) | 66,33 / 70,39 | -4,06 s (-5,8 %) | 1 / 1 | 7/7, 0, 0,0, 5,0, 0, 0,0; 0,9 / 3 % | 7/7, 0, 0,0, 10,0, 0, 2,0; 3,1 / 11 % | 6 / 0 |
| titan | jezero | cistIgralecSpredaj | 51,53 / 55,92 | -4,39 s (-7,9 %) | 65,98 / 70,58 | -4,60 s (-6,5 %) | 1 / 1 | 7/7, 0, 0,0, 0,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 18,0, 0, 0,0; 3,0 / 8 % | 0 / 0 |
| titan | jezero | profilVseh | 52,91 / 52,94 | -0,03 s (-0,1 %) | 66,85 / 83,87 | -17,02 s (-20,3 %) | 6 / 1 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,3 / 1 % | 7/7, 0, 0,0, 4,0, 0, 0,0; 1,1 / 3 % | 0 / 8 |
| titan | toskana | osnova | 56,17 / 56,26 | -0,09 s (-0,2 %) | 77,73 / 71,83 | +5,90 s (+8,2 %) | 5 / 8 | 7/7, 0, 0,0, 10,0, 0, 0,0; 0,4 / 3 % | 7/7, 0, 5,0, 29,0, 0, 7,9; 10,3 / 46 % | 3 / 100 |
| titan | toskana | lahka | 54,34 / 59,03 | -4,69 s (-7,9 %) | 78,32 / 76,45 | +1,87 s (+2,4 %) | 1 / 7 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 21,0, 0, 0,0; 7,1 / 16 % | 0 / 100 |
| titan | toskana | tezka | 54,38 / 53,51 | +0,87 s (+1,6 %) | 78,73 / 66,39 | +12,34 s (+18,6 %) | 7 / 8 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 14,0, 0, 0,0; 2,9 / 9 % | 0 / 100 |
| titan | toskana | spredaj | 53,87 / 54,62 | -0,75 s (-1,4 %) | 77,25 / 71,69 | +5,56 s (+7,8 %) | 1 / 8 | 7/7, 0, 0,0, 2,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 35,0, 0, 0,0; 7,6 / 11 % | 0 / 100 |
| titan | toskana | tipke | 57,95 / 57,33 | +0,62 s (+1,1 %) | 77,34 / 71,84 | +5,50 s (+7,7 %) | 8 / 8 | 7/7, 0, 0,0, 9,0, 0, 0,0; 0,6 / 2 % | 7/7, 0, 2,0, 36,0, 0, 3,1; 10,7 / 28 % | 0 / 100 |
| titan | toskana | cistIgralec | 50,34 / 54,71 | -4,37 s (-8,0 %) | 63,98 / 68,29 | -4,31 s (-6,3 %) | 1 / 1 | 7/7, 0, 0,0, 3,0, 0, 0,0; 0,0 / 0 % | 7/7, 0, 0,0, 8,0, 0, 0,0; 1,6 / 4 % | 0 / 3 |
| titan | toskana | cistIgralecSpredaj | 50,24 / 54,49 | -4,25 s (-7,8 %) | 63,87 / 67,96 | -4,09 s (-6,0 %) | 1 / 1 | 7/7, 0, 0,0, 6,0, 0, 0,0; 0,3 / 1 % | 7/7, 0, 0,0, 8,0, 0, 0,7; 0,9 / 3 % | 0 / 0 |
| titan | toskana | profilVseh | 51,17 / 51,45 | -0,28 s (-0,5 %) | 63,98 / 77,39 | -13,41 s (-17,3 %) | 4 / 1 | 7/7, 0, 0,0, 7,0, 0, 0,0; 0,6 / 3 % | 7/7, 0, 0,0, 22,0, 0, 0,0; 4,6 / 10 % | 3 / 15 |

## Pomoč pri driftu: povzetek po stopnjah (na tipkah, ravna ploskev)

| vozilo | slog | stopnja | plin 70: rep najv. / drži (prej → potem) | držanje 70: s v pasu 12–35° od 6 s (prej → potem) | držanje 110 | ujetje (prej → potem) | 0–100 s |
|---|---|---|---|---|---|---|---|
| pico | obicajen | nizka | 22,1 / 20,0 → 2,4 / 1,3 | 6,00 → 0,00 | 6,00 → 0,00 | 20/27 → 25/27 | 3,29 → 5,60 |
| pico | obicajen | srednja | 21,6 / 19,2 → 2,5 / 2,2 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 3,29 → 5,44 |
| pico | obicajen | visoka | 21,8 / 19,7 → 3,3 / 3,2 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 25/27 | 3,29 → 5,34 |
| pico | drsec | nizka | 54,6 / 52,6 → 26,4 / 1,6 | 6,00 → 0,00 | 6,00 → 0,00 | 19/27 → 21/27 | 3,29 → 5,60 |
| pico | drsec | srednja | 54,6 / 53,2 → 11,2 / 2,6 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 3,29 → 5,44 |
| pico | drsec | visoka | 54,8 / 54,3 → 7,6 / 6,7 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 3,29 → 5,34 |
| kaze | obicajen | nizka | 38,7 / 30,0 → 21,8 / 21,6 | 6,00 → 6,00 | 6,00 → 6,00 | 20/27 → 25/27 | 3,58 → 4,13 |
| kaze | obicajen | srednja | 34,4 / 29,1 → 8,7 / 8,6 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 25/27 | 3,58 → 3,97 |
| kaze | obicajen | visoka | 23,0 / 17,3 → 3,9 / 3,8 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 26/27 | 3,58 → 3,87 |
| kaze | drsec | nizka | 55,5 / -0,2 → 32,1 / 32,1 | 6,00 → 6,00 | 6,00 → 6,00 | 17/27 → 19/27 | 3,58 → 4,13 |
| kaze | drsec | srednja | 56,2 / 54,4 → 21,2 / 21,2 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 24/27 | 3,58 → 3,97 |
| kaze | drsec | visoka | 54,8 / 54,4 → 13,3 / 13,2 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 24/27 | 3,58 → 3,87 |
| vortex | obicajen | nizka | 21,9 / 21,6 → 13,3 / 7,5 | 6,00 → 0,00 | 6,00 → 0,00 | 20/27 → 25/27 | 2,88 → 2,37 |
| vortex | obicajen | srednja | 22,1 / 18,8 → 6,8 / 2,5 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 2,88 → 2,32 |
| vortex | obicajen | visoka | 22,4 / 18,0 → 3,4 / 2,7 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 26/27 | 2,88 → 2,29 |
| vortex | drsec | nizka | 54,8 / 54,5 → 27,6 / 24,6 | 6,00 → 1,88 | 6,00 → 1,24 | 19/27 → 21/27 | 2,88 → 2,37 |
| vortex | drsec | srednja | 54,8 / 49,8 → 18,0 / 17,8 | 6,00 → 6,00 | 6,00 → 5,37 | 23/27 → 24/27 | 2,88 → 2,32 |
| vortex | drsec | visoka | 54,6 / 46,3 → 11,8 / 11,8 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 2,88 → 2,29 |
| tiger | obicajen | nizka | 39,5 / 35,0 → 18,9 / 18,7 | 5,91 → 6,00 | 6,00 → 6,00 | 20/27 → 23/27 | 2,92 → 2,59 |
| tiger | obicajen | srednja | 36,9 / 25,1 → 7,0 / 6,9 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 24/27 | 2,92 → 2,47 |
| tiger | obicajen | visoka | 24,4 / 17,3 → 2,9 / 2,6 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 26/27 | 2,92 → 2,39 |
| tiger | drsec | nizka | 56,1 / -0,4 → 29,9 / 29,9 | 6,00 → 6,00 | 6,00 → 6,00 | 17/27 → 20/27 | 2,92 → 2,59 |
| tiger | drsec | srednja | 56,2 / 54,1 → 19,8 / 19,8 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 24/27 | 2,92 → 2,47 |
| tiger | drsec | visoka | 54,5 / 53,7 → 12,2 / 12,2 | 6,00 → 5,76 | 6,00 → 5,78 | 23/27 → 24/27 | 2,92 → 2,39 |
| formula | obicajen | nizka | 46,3 / 20,0 → 18,3 / 18,1 | 5,67 → 6,00 | 6,00 → 6,00 | 18/27 → 23/27 | 2,52 → 2,27 |
| formula | obicajen | srednja | 38,6 / 27,0 → 6,2 / 6,0 | 6,00 → 0,00 | 6,00 → 0,00 | 20/27 → 24/27 | 2,52 → 2,16 |
| formula | obicajen | visoka | 24,2 / 21,2 → 2,2 / 1,8 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 26/27 | 2,52 → 2,08 |
| formula | drsec | nizka | 60,5 / 6,9 → 29,8 / 29,7 | 6,00 → 6,00 | 6,00 → 6,00 | 11/27 → 21/27 | 2,52 → 2,27 |
| formula | drsec | srednja | 56,5 / 19,9 → 19,9 / 19,8 | 6,00 → 6,00 | 6,00 → 6,00 | 22/27 → 23/27 | 2,52 → 2,16 |
| formula | drsec | visoka | 54,5 / 54,4 → 12,4 / 12,3 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 24/27 | 2,52 → 2,08 |
| titan | obicajen | nizka | 38,2 / 22,9 → 22,2 / 22,1 | 6,00 → 5,42 | 6,00 → 6,00 | 22/27 → 26/27 | 7,28 → 5,44 |
| titan | obicajen | srednja | 32,2 / 21,1 → 8,8 / 8,7 | 6,00 → 0,00 | 6,00 → 0,00 | 25/27 → 27/27 | 7,28 → 5,25 |
| titan | obicajen | visoka | 18,5 / 17,4 → 4,1 / 4,0 | 6,00 → 0,00 | 6,00 → 0,00 | 25/27 → 27/27 | 7,28 → 5,13 |
| titan | drsec | nizka | 44,6 / -2,3 → 33,9 / 33,9 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 22/27 | 7,28 → 5,44 |
| titan | drsec | srednja | 56,0 / 45,1 → 22,6 / 22,6 | 6,00 → 4,92 | 6,00 → 6,00 | 25/27 → 26/27 | 7,28 → 5,25 |
| titan | drsec | visoka | 50,8 / 47,8 → 14,2 / 14,2 | 6,00 → 6,00 | 6,00 → 6,00 | 26/27 → 26/27 | 7,28 → 5,13 |

## Podlage (pomoč Srednja in Visoka): največji bočni pospešek 60 km/h in delež asfalta, 100–0 km/h

| vozilo | pomoč | podlaga | prej g (delež) | potem g (delež) | prej 100–0 m | potem 100–0 m |
|---|---|---|---|---|---:|---:|
| pico | srednja | asfalt | 2,327 (1,00) | 1,004 (1,00) | 23,94 | 36,40 |
| pico | srednja | robnik | 2,160 (0,93) | 0,940 (0,94) | 24,17 | 37,93 |
| pico | srednja | trava | 1,348 (0,58) | 0,717 (0,71) | 23,55 | 37,06 |
| pico | srednja | pesek | 1,298 (0,56) | 0,606 (0,60) | 25,18 | 37,16 |
| pico | visoka | asfalt | 2,335 (1,00) | 0,993 (1,00) | 23,94 | 36,40 |
| pico | visoka | robnik | 2,165 (0,93) | 0,928 (0,94) | 24,17 | 37,84 |
| pico | visoka | trava | 1,436 (0,61) | 0,735 (0,74) | 23,75 | 36,91 |
| pico | visoka | pesek | 1,335 (0,57) | 0,595 (0,60) | 25,40 | 37,21 |
| kaze | srednja | asfalt | 2,177 (1,00) | 1,057 (1,00) | 23,90 | 35,15 |
| kaze | srednja | robnik | 2,028 (0,93) | 0,988 (0,94) | 24,14 | 35,85 |
| kaze | srednja | trava | 1,433 (0,66) | 0,775 (0,73) | 23,52 | 35,07 |
| kaze | srednja | pesek | 1,267 (0,58) | 0,637 (0,60) | 24,98 | 36,03 |
| kaze | visoka | asfalt | 2,179 (1,00) | 1,043 (1,00) | 23,90 | 35,15 |
| kaze | visoka | robnik | 2,030 (0,93) | 0,974 (0,93) | 24,14 | 35,85 |
| kaze | visoka | trava | 1,536 (0,70) | 0,746 (0,71) | 23,73 | 35,01 |
| kaze | visoka | pesek | 1,297 (0,59) | 0,624 (0,60) | 25,19 | 35,43 |
| vortex | srednja | asfalt | 2,358 (1,00) | 1,122 (1,00) | 23,87 | 33,47 |
| vortex | srednja | robnik | 2,181 (0,93) | 1,051 (0,94) | 24,10 | 34,69 |
| vortex | srednja | trava | 1,612 (0,68) | 0,812 (0,72) | 23,00 | 33,54 |
| vortex | srednja | pesek | 1,373 (0,58) | 0,682 (0,61) | 24,46 | 33,70 |
| vortex | visoka | asfalt | 2,353 (1,00) | 1,107 (1,00) | 23,87 | 33,47 |
| vortex | visoka | robnik | 2,187 (0,93) | 1,036 (0,94) | 24,10 | 34,66 |
| vortex | visoka | trava | 1,394 (0,59) | 0,778 (0,70) | 23,20 | 33,68 |
| vortex | visoka | pesek | 1,374 (0,58) | 0,667 (0,60) | 24,66 | 33,97 |
| tiger | srednja | asfalt | 2,451 (1,00) | 1,552 (1,00) | 21,09 | 27,34 |
| tiger | srednja | robnik | 2,274 (0,93) | 1,453 (0,94) | 21,33 | 28,73 |
| tiger | srednja | trava | 1,299 (0,53) | 0,898 (0,58) | 24,62 | 34,40 |
| tiger | srednja | pesek | 1,145 (0,47) | 0,757 (0,49) | 26,01 | 35,13 |
| tiger | visoka | asfalt | 2,415 (1,00) | 1,539 (1,00) | 21,09 | 27,34 |
| tiger | visoka | robnik | 2,283 (0,94) | 1,437 (0,93) | 21,33 | 28,73 |
| tiger | visoka | trava | 1,385 (0,57) | 0,850 (0,55) | 24,83 | 34,38 |
| tiger | visoka | pesek | 1,175 (0,49) | 0,741 (0,48) | 26,25 | 35,41 |
| formula | srednja | asfalt | 2,447 (1,00) | 1,823 (1,00) | 18,34 | 21,63 |
| formula | srednja | robnik | 2,377 (0,97) | 1,715 (0,94) | 18,56 | 22,70 |
| formula | srednja | trava | 1,326 (0,54) | 1,001 (0,55) | 22,34 | 26,49 |
| formula | srednja | pesek | 1,187 (0,48) | 0,890 (0,49) | 23,38 | 26,60 |
| formula | visoka | asfalt | 2,369 (1,00) | 1,823 (1,00) | 18,34 | 21,63 |
| formula | visoka | robnik | 2,334 (0,98) | 1,727 (0,95) | 18,56 | 22,70 |
| formula | visoka | trava | 1,373 (0,58) | 1,030 (0,56) | 22,54 | 26,53 |
| formula | visoka | pesek | 1,213 (0,51) | 0,871 (0,48) | 23,54 | 26,60 |
| titan | srednja | asfalt | 1,780 (1,00) | 0,791 (1,00) | 31,65 | 45,21 |
| titan | srednja | robnik | 1,661 (0,93) | 0,740 (0,94) | 31,82 | 45,80 |
| titan | srednja | trava | 1,050 (0,59) | 0,599 (0,76) | 28,30 | 43,88 |
| titan | srednja | pesek | 1,041 (0,58) | 0,480 (0,61) | 29,26 | 45,26 |
| titan | visoka | asfalt | 1,783 (1,00) | 0,781 (1,00) | 31,65 | 45,21 |
| titan | visoka | robnik | 1,664 (0,93) | 0,730 (0,94) | 31,82 | 45,94 |
| titan | visoka | trava | 0,997 (0,56) | 0,602 (0,77) | 28,34 | 44,28 |
| titan | visoka | pesek | 1,061 (0,59) | 0,470 (0,60) | 29,47 | 45,12 |

## Flota (vsi avti, ki jih igralec lahko izbere; pomoč Srednja)

| avto | vrsta | pogon | bočni 60 prej → potem (g) | bočni 100 prej → potem (g) | 100–0 prej → potem (m) | 0–100 prej → potem (s) |
|---|---|---|---|---|---|---|
| kaze | sportni | FR | 2,177 → 1,057 | 2,205 → 1,061 | 23,90 → 35,15 | 3,58 → 3,97 |
| vortex | sportni | AWD | 2,358 → 1,122 | 2,343 → 1,121 | 23,87 → 33,47 | 2,88 → 2,32 |
| pico | mali | FF | 2,327 → 1,004 | 2,277 → 0,997 | 23,94 → 36,40 | 3,29 → 5,44 |
| strega | super | MR | 2,221 → 1,092 | 2,249 → 1,095 | 23,97 → 33,45 | 3,57 → 3,37 |
| rally | reli | AWD | 2,349 → 1,122 | 2,341 → 1,121 | 23,87 → 33,78 | 2,87 → 2,25 |
| formula | dirkalni | MR | 2,447 → 1,823 | 2,797 → 1,991 | 18,34 → 21,63 | 2,52 → 2,16 |
| lm | dirkalni | MR | 2,458 → 1,748 | 2,700 → 1,863 | 19,88 → 24,23 | 2,67 → 2,12 |
| muscle | klasika | FR | 2,062 → 0,911 | 2,089 → 0,918 | 23,92 → 38,77 | 3,58 → 4,71 |
| ev | elektricni | AWD | 2,400 → 1,067 | 2,397 → 1,068 | 24,01 → 33,28 | 2,50 → 2,58 |
| truck | teren | AWD | 2,037 → 0,754 | 2,037 → 0,757 | 23,56 → 44,12 | 2,93 → 3,40 |
| miska | mali | RR | 2,058 → 0,947 | 2,074 → 0,947 | 23,85 → 36,27 | 5,37 → 5,73 |
| kolibri | mali | FF | 2,158 → 0,982 | 2,103 → 0,991 | 23,90 → 35,91 | 5,33 → 7,22 |
| raketa | mali | FF | 2,351 → 0,986 | 2,293 → 0,991 | 23,94 → 35,65 | 3,28 → 5,98 |
| jezek | elektricni | FF | 2,271 → 0,972 | 2,213 → 0,973 | 24,06 → 35,22 | 3,50 → 6,23 |
| sokol | sportni | FR | 2,215 → 1,075 | 2,237 → 1,078 | 24,06 → 35,23 | 3,56 → 3,72 |
| panter | sportni | RR | 2,223 → 1,082 | 2,245 → 1,084 | 24,01 → 33,62 | 3,02 → 3,17 |
| jelen | sportni | FR | 2,244 → 1,104 | 2,274 → 1,110 | 23,01 → 33,38 | 3,57 → 3,54 |
| lisica | sportni | FR | 2,179 → 1,048 | 2,199 → 1,050 | 23,97 → 35,08 | 3,85 → 3,93 |
| perun | super | MR | 2,274 → 1,121 | 2,298 → 1,125 | 22,95 → 33,06 | 3,23 → 3,40 |
| skorpijon | super | AWD | 2,453 → 1,285 | 2,483 → 1,303 | 21,22 → 29,47 | 2,25 → 1,92 |
| modras | super | AWD | 2,381 → 1,149 | 2,363 → 1,146 | 22,05 → 31,51 | 2,38 → 2,18 |
| jastreb | klasika | FR | 2,023 → 0,873 | 2,048 → 0,879 | 26,30 → 39,01 | 3,61 → 4,30 |
| gad | klasika | FR | 2,003 → 0,865 | 2,028 → 0,870 | 26,09 → 39,56 | 3,81 → 4,53 |
| blisk | klasika | FR | 1,877 → 0,778 | 1,903 → 0,783 | 28,71 → 42,06 | 4,18 → 5,01 |
| lev | reli | AWD | 2,349 → 1,125 | 2,340 → 1,124 | 22,85 → 32,85 | 2,63 → 2,28 |
| zmaj | reli | AWD | 2,319 → 1,104 | 2,311 → 1,102 | 22,82 → 32,84 | 2,61 → 2,24 |
| pescenjak | teren | MR | 1,956 → 0,735 | 1,996 → 0,744 | 27,22 → 45,22 | 4,07 → 5,65 |
| medved | teren | AWD | 2,008 → 0,736 | 2,017 → 0,739 | 27,18 → 44,72 | 3,46 → 3,52 |
| hrosc | teren | RR | 1,962 → 0,719 | 1,987 → 0,722 | 26,09 → 46,11 | 3,65 → 4,89 |
| gozdar | teren | FR | 1,966 → 0,740 | 2,007 → 0,748 | 25,99 → 45,44 | 4,05 → 5,60 |
| kozorog | dirkalni | FF | 2,467 → 1,483 | 2,441 → 1,493 | 21,98 → 26,34 | 2,95 → 4,05 |
| tiger | dirkalni | FR | 2,451 → 1,552 | 2,550 → 1,604 | 21,09 → 27,34 | 2,92 → 2,47 |
| tornado | dirkalni | FR | 2,266 → 1,453 | 2,345 → 1,480 | 22,75 → 28,36 | 3,23 → 2,63 |
| strelica | dirkalni | MR | 2,052 → 1,277 | 2,078 → 1,275 | 22,57 → 29,99 | 3,29 → 2,66 |
| mravlja | dirkalni | RR | 2,488 → 1,525 | 2,512 → 1,494 | 20,81 → 23,10 | 3,37 → 4,93 |
| bizon | dirkalni | MR | 2,472 → 1,700 | 2,603 → 1,774 | 20,92 → 25,93 | 2,68 → 2,37 |
| titan | tovornjaki | FR | 1,780 → 0,791 | 1,839 → 0,797 | 31,65 → 45,21 | 7,28 → 5,25 |
| kamen | tovornjaki | AWD | 1,790 → 0,792 | 1,828 → 0,793 | 35,51 → 43,59 | 6,53 → 4,09 |
| superkombi | posebni | MR | 2,290 → 1,209 | 2,384 → 1,240 | 22,75 → 30,54 | 3,22 → 3,12 |
| predsednik | posebni | FR | 1,851 → 0,957 | 1,928 → 0,969 | 30,79 → 37,68 | 5,38 → 4,94 |
| goljat | posebni | AWD | 1,869 → 0,748 | 1,893 → 0,758 | 30,26 → 41,72 | 4,58 → 3,56 |
| levs | mali | FF | 2,353 → 0,986 | 2,294 → 0,979 | 23,94 → 35,81 | 3,28 → 5,93 |
| levk | mali | FF | 2,299 → 0,978 | 2,242 → 0,970 | 23,90 → 35,51 | 3,31 → 5,98 |
| osa | mali | AWD | 2,350 → 1,021 | 2,340 → 1,021 | 23,01 → 35,64 | 3,08 → 2,47 |
| sakal | sportni | FR | 2,226 → 1,091 | 2,256 → 1,096 | 22,10 → 33,28 | 3,27 → 3,85 |
| gams | reli | AWD | 2,376 → 1,146 | 2,366 → 1,145 | 22,88 → 32,85 | 2,41 → 2,22 |
| orel | dirkalni | MR | 2,309 → 1,478 | 2,409 → 1,526 | 20,04 → 26,69 | 2,91 → 2,27 |
| merjasec | sportni | FR | 2,217 → 1,095 | 2,255 → 1,101 | 22,85 → 33,53 | 3,25 → 3,97 |
| kuna | mali | FF | 2,359 → 1,009 | 2,308 → 1,002 | 23,92 → 36,20 | 3,28 → 5,27 |
| ris | sportni | AWD | 2,322 → 1,124 | 2,317 → 1,123 | 22,82 → 32,99 | 2,88 → 2,23 |
| vidra | elektricni | AWD | 2,372 → 1,037 | 2,369 → 1,036 | 24,01 → 34,46 | 2,87 → 2,64 |
| tur | teren | AWD | 2,103 → 0,820 | 2,154 → 0,827 | 27,09 → 41,11 | 3,47 → 3,15 |
| vran | posebni | AWD | 2,187 → 0,835 | 2,198 → 0,839 | 24,58 → 40,10 | 2,93 → 3,05 |
| cisterna | tovornjaki | FR | 1,138 → 0,667 | 1,196 → 0,669 | 46,99 → 48,83 | 15,48 → 14,95 |
| zrcalni | tovornjaki | AWD | 1,040 → 0,688 | 1,119 → 0,689 | 44,36 → 48,66 | 14,02 → 12,99 |
| kondor | super | FR | 2,352 → 1,163 | 2,380 → 1,166 | 24,04 → 33,61 | 3,38 → 3,81 |
| pmestni | mali | FF | 2,055 → 0,934 | 2,012 → 0,928 | 24,06 → 36,66 | 6,45 → 8,04 |
| pobli | mali | FF | 2,057 → 0,944 | 2,014 → 0,937 | 24,06 → 36,71 | 5,75 → 7,36 |
| pkompaktnix | mali | FF | 2,059 → 0,952 | 2,016 → 0,945 | 24,06 → 36,69 | 4,65 → 6,41 |
| pdruzinski | mali | FF | 2,063 → 0,958 | 2,020 → 0,950 | 24,06 → 36,56 | 5,45 → 6,98 |
| pkompaktni | mali | FF | 2,061 → 0,953 | 2,019 → 0,946 | 24,06 → 36,86 | 5,35 → 6,88 |
| pmalix | mali | FF | 2,059 → 0,947 | 2,015 → 0,940 | 24,06 → 36,63 | 5,41 → 7,04 |
| postri | mali | FF | 2,059 → 0,951 | 2,016 → 0,945 | 24,06 → 37,06 | 3,67 → 6,03 |
| pkupex | mali | FF | 2,059 → 0,949 | 2,017 → 0,942 | 24,06 → 36,76 | 4,94 → 6,62 |
| pterenec | mali | FF | 2,059 → 0,952 | 2,016 → 0,945 | 24,06 → 36,76 | 5,98 → 7,50 |
| pokrogli | mali | FF | 2,056 → 0,938 | 2,012 → 0,932 | 24,06 → 36,98 | 5,43 → 7,13 |
| pelektricni | mali | FF | 2,063 → 0,962 | 2,021 → 0,954 | 24,06 → 36,62 | 4,63 → 6,33 |
| plimuzina | mali | FF | 2,063 → 0,957 | 2,021 → 0,950 | 24,06 → 36,68 | 4,93 → 6,53 |

## Stari model na veji (`--stari`) proti `main`

Primerjani deli: ravnina, enakost, krogi, ai. Primerjanih števil: 47522, razlik: 0 – stari model na veji da iste številke kot `main`.

