# Pregled vožnje, skupina 2

Odločitev O-1-24 (#1161). Proge: cusco, eljem, ella, envalira, furka, ghoufi, gudauri, hakone, harju, hiva.
Svež `main` (1. 12. 2026), avtopilot (igralec) in AI v Node (`tests/lib`), suho in mokro, 3 in 12 tekmecev, cela dirka; zima za cusco, eljem, ghoufi, harju.
Merjeno: obtičanje in »Na progo«, izhod s ceste (več kot 1,5 m čez rob), avto pod cesto, stik z ogrado (po 25 m), NaN, predmeti na cesti ob štartu, štartna mreža (rob, višina), krogi in cilj, sovoznikove opombe (urejenost, v razponu štart–cilj).

| proga | ugotovitev | resnost | predlog |
|---|---|---|---|
| cusco | Brez napak (suho, mokro, zima). 3 opombe sovoznika na 0,9 km. | — | — |
| eljem | Brez napak (suho, mokro, zima). | — | — |
| ella | Z 12 tekmeci se AI z zadnjih mest mreže na štartu (s≈130) zaleti v soseda, zdrsne 0,8 m s ceste (s≈140, d 5,3, w 4,5) in obstane s plinom; po 3,5 s ga samodejno vrne »Na progo«. Ni predmeta ali ograde, obtiči na mehki podlagi. Suho in mokro. | nizka | Dodelava #1249: razširiti bankino ali mrežo pri s 120–150; preveriti AI izogib na štartu (trki). |
| ella | Mokro, 12 tekmecev: avtopilot igralca na s≈2875 prepozno zavira, gre 8,4 m s ceste (d −12,9) in ga vrne »Na progo«. Suho brez težav. | nizka | Dodelava #1249: preveriti ovinek s≈2880 v dežju (hitrostni profil AI). |
| envalira | Brez napak. Dež na ledeni progi nima učinka (časi enaki suhim, pričakovano). Z 12 tekmeci krogi 56–60 s zaradi gneče, brez reševanj. | — | — |
| furka | Brez napak (s popravljenim merjenjem ograde). | — | — |
| ghoufi | Brez napak (suho, mokro, zima). 3 opombe sovoznika. | — | — |
| gudauri | Brez napak. | — | — |
| hakone | Brez napak. Krog 26,7 km ≈ 13 min (mokro ≈ 15,5 min); avtopilot vedno zmaga. | informacija | Pri dodelavi #1255 preveriti težavnost AI na dolgem krogu. |
| harju | Brez napak (časovna vožnja, suho, mokro, zima). | — | — |
| hiva | Brez napak, 3 krogi šteti pravilno, krogi enakomerni. | — | — |
| krožne (envalira, hakone, hiva) | Končni čas je 2–11 s daljši od vsote krogov: prvi krog teče od prečkanja črte, končni čas od zelene luči (vožnja z mreže do črte). Igralec z 13. mesta izgubi največ. | informacija | Odločitev: ali naj 1. krog šteje od zelene luči (kot v resnici). |

Štartna mreža: vseh 10 prog s 4 in 13 avti v redu (rob ≥ 0,69 m, višina enaka cesti). Predmetov na cesti ni. Avto pod cesto, NaN, neštet krog ali cilj: nič.
Sovoznik: opombe urejene in vse med štartom in ciljem (odprte ceste); na krožnih se ne bere.
Ni preverjeno: zatikanje slike, štoparica in nevidne stene v brskalniku (samo Node).

Popravkov v tej veji ni: najdbe so vožnja AI ali proge z odprtimi PR.

Odprti PR, ki se dotikajo prog skupine: dodelave #1259 gudauri, #1255 hakone, #1252 furka, #1249 ella, #1232 cusco, #1215 eljem, #1209 hiva, #1197 ghoufi; #1098 zamrznitev Harju; #1179 vrsta (Envalira); #1171 grafika chase (Hakone); #1079 realizem (Hakone, Hiva); #1018 stranske ceste (Gudauri); #1016 odcepi (Cusco, Hiva).
