# Pregled vožnje, skupina 2

Odločitev O-1-24 (#1161). Proge: cusco, eljem, ella, envalira, furka, ghoufi, gudauri, hakone, harju, hiva.
Svež `main` (1. 12. 2026), avtopilot (igralec) in AI v Node (`tests/lib`), suho in mokro, 3 in 12 tekmecev, cela dirka; zima za cusco, eljem, ghoufi, harju.
Merjeno: obtičanje in »Na progo«, izhod s ceste (več kot 1,5 m čez rob), avto pod cesto, stik z ogrado (po 25 m), NaN, predmeti na cesti ob štartu, štartna mreža (rob, višina), krogi in cilj, sovoznikove opombe (urejenost, v razponu štart–cilj).

| proga | ugotovitev | resnost | predlog | PR popravka |
|---|---|---|---|---|
| cusco | Brez napak (suho, mokro, zima). 3 opombe sovoznika na 0,9 km. | — | — | — |
| eljem | Brez napak (suho, mokro, zima). | — | — | — |
| ella | Z 12 tekmeci se AI z zadnjih mest mreže na štartu (s≈130) zaleti v soseda, nato s polnim zasukom zavije desno in z nosom zadene ograjo (7,5 m od sredine, s≈140); obstane s plinom, po 3,5 s ga samodejno vrne »Na progo«. Suho in mokro. Preizkus: z ograjo 3 m ali 6 m dlje obtiči enako, le dlje od ceste. | nizka | Odziv AI na stik (trki), ne proga. | ni popravljivo brez trkov |
| ella | Mokro, 12 tekmecev: avtopilot igralca na s≈2875 vštric s tekmecem in po stiku z njim ne zmore ovinka, gre 8,4 m s ceste (d −12,9) in ga vrne »Na progo«. Brez tekmecev v dežju (6 semen) nobenega izleta. | nizka | Boj vštric in stik (trki), ne proga ali hitrostni profil. | ni popravljivo brez trkov |
| envalira | Brez napak. Dež na ledeni progi nima učinka (časi enaki suhim, pričakovano). Z 12 tekmeci krogi 56–60 s zaradi gneče, brez reševanj. | — | — | — |
| furka | Brez napak (s popravljenim merjenjem ograde). | — | — | — |
| ghoufi | Brez napak (suho, mokro, zima). 3 opombe sovoznika. | — | — | — |
| gudauri | Brez napak. | — | — | — |
| hakone | Brez napak. Krog 26,7 km ≈ 13 min (mokro ≈ 15,5 min); avtopilot zmaga za 4–13 s (0,5–1,7 %), podobno kot na Hivi. | informacija | Ni napaka. | — (ni napaka) |
| harju | Brez napak (časovna vožnja, suho, mokro, zima). | — | — | — |
| hiva | Brez napak, 3 krogi šteti pravilno, krogi enakomerni. | — | — | — |
| krožne (envalira, hakone, hiva) | Končni čas je 2–11 s daljši od vsote krogov: prvi krog teče od prečkanja črte, končni čas od zelene luči (vožnja z mreže do črte). Igralec z 13. mesta izgubi največ. | informacija | **Odločeno 2. 12.: ostane, kot je** (Matej, #1161, komentar 7341290797: »#1331: 1. krog ostane, kot je.«). | — (odločitev: brez kode; vprašanje `cas-1-kroga-krozne` na strani Odločitve odgovorjeno, možnost 2) |

Štartna mreža: vseh 10 prog s 4 in 13 avti v redu (rob ≥ 0,69 m, višina enaka cesti). Predmetov na cesti ni. Avto pod cesto, NaN, neštet krog ali cilj: nič.
Sovoznik: opombe urejene in vse med štartom in ciljem (odprte ceste); na krožnih se ne bere.
Štoparica v brskalniku (2. 12., Chromium brez grafične kartice, avtopilot 90 s na vsaki od 10 prog): prikazani čas se ujema s časom dirke (krožne: od začetka kroga, odprte: od štarta) na največ 0,03 s, nikoli ne teče nazaj, brez napak JS; Cusco, Eljem in Ghoufi do cilja, končni čas pravilen.
Ni preverjeno: zatikanje slike in nevidne stene (zahteva pravo napravo z grafično kartico in pogled; v Node je trk z ograjo merjen, nevidnih ovir ni bilo).

Svež `main` 3. 12. (7642d2a): od zadnje osvežitve nobena od 10 prog ni spremenjena, v `js/` so samo štiri nove datoteke za videz in zmogljivost (`world-dez.js`, `world-sneg.js`, `world-realizem1.js`, `perf-mesta.js`); ugotovitve veljajo, meritve niso ponovljene.

Popravki (O-1-29, ena proga na PR): nobenega PR. Obe najdbi na Elli izvirata iz stika med avtoma (trki, samo Fable); Hakone ni napaka; čas 1. kroga ostane, kot je (odločitev 2. 12.).

Odprti PR, ki se dotikajo prog skupine: dodelave #1259 gudauri, #1255 hakone, #1252 furka, #1249 ella, #1232 cusco, #1215 eljem, #1209 hiva, #1197 ghoufi; #1098 zamrznitev Harju; #1179 vrsta (Envalira); #1171 grafika chase (Hakone); #1079 realizem (Hakone, Hiva); #1018 stranske ceste (Gudauri); #1016 odcepi (Cusco, Hiva).
