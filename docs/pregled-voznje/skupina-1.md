# Pregled vožnje, skupina 1

Odločitev O-1-24 (#1161). Proge: aguascalientes, balea, batangas, bathurst, bikernieki, buriram, canaries, caracoles, chamarel, chapman.
Svež `main`, avtopilot in AI (Node, `tests/lib`), suho in mokro, cela dirka.

Odprti PR-ji z datotekami teh prog (ugotovitve samo zapisane, brez popravkov v njihovih datotekah): #1211 aguascalientes, #1258 balea,
#1213 bathurst, #1227 bikernieki, #1239 buriram, #1238 canaries, #1273 caracoles, #1264 chamarel, #1247 chapman.

| proga | ugotovitev | resnost | predlog |
|---|---|---|---|
| vse (10) | 13/13 avtov v cilju, suho in mokro (seme 11, 5); krogi in cilj pravilno šteti; igralec brez reševanja; nihče pod cesto | – | – |
| vse (10) | Štartna mreža na asfaltu (razmik ≥ 7,2 m); »Na progo« vsakih 15 m: na asfaltu, prava smer, višina končna | – | – |
| vse (10) | Predmeti (stebrički, gume, stožci, panoji) nikjer na asfaltu; brez napak v konzoli, brez NaN (brskalnik, 60 s) | – | – |
| vse odprte (5) | Sovoznik in znaki ovinkov: `tests/sovoznik.test.js` zelen | – | – |
| chamarel | AI v esu pri ~1290–1345 m (13 % vzpon, pol širine 3,6 m) zapelje 2,6–3,1 m čez rob; seme 5 suho: AI9 po stiku v gruči v levo ograjo, škoda 0,95, rešen pri 50 s | srednja | Trki #608 (stik v gruči); dodelava #1264 (ožina, črta AI) |
| balea | AI7 po stiku v gruči obstane pri 972 m (d −6,8, škoda 0,36), suho seme 11 | nizka | Trki #608; #1258 |
| batangas | AI7 obstane na štartu (9,6 s, škoda 0,6), mokro seme 5: naletavanje na štartu | nizka | Trki #608 |
| buriram | AI7 4,8 m čez rob pri 4506 m, mokro seme 5 | nizka | dodelava #1239 (črta AI) |
| canaries | AI 2,2 m čez rob pri 312 m (seme 11) in AI5 10,5 m pri 4888 m (seme 5), mokro | nizka | dodelava #1238 (črta AI v dežju) |
| bathurst, buriram, chapman | Posamezna sličica 53–80 ms (sredina 4–6 ms; programski WebGL, prvi prikaz novega dela) | nizka | preveri na telefonu (`tests/golden/perf.json`) |

Ni bilo jasnih napak zunaj fizike in trkov, zato brez popravkov kode. Ni preverjeno: nevidne stene ob vidnih ograjah (samo posredno: noben avto ne obstane brez stika).
Orodja (niso v repozitoriju): Node dirka z 12 AI in avtopilotom, reševanje na 15 m, Playwright za predmete in sličice.
