# Pregled vožnje, skupina 1

Odločitev O-1-24 (#1161). Proge: aguascalientes, balea, batangas, bathurst, bikernieki, buriram, canaries, caracoles, chamarel, chapman.
Svež `main`, avtopilot in AI (Node, `tests/lib`), suho in mokro, cela dirka.

Odprti PR-ji z datotekami teh prog (ugotovitve samo zapisane, brez popravkov v njihovih datotekah): #1211 aguascalientes, #1258 balea,
#1213 bathurst, #1227 bikernieki, #1239 buriram, #1238 canaries, #1273 caracoles, #1264 chamarel, #1247 chapman.

| proga | ugotovitev | resnost | predlog | PR popravka |
|---|---|---|---|---|
| vse (10) | 13/13 avtov v cilju, suho in mokro (seme 11, 5); krogi in cilj pravilno šteti; igralec brez reševanja; nihče pod cesto | – | – | – |
| vse (10) | Štartna mreža na asfaltu (razmik ≥ 7,2 m); »Na progo« vsakih 15 m: na asfaltu, prava smer, višina končna | – | – | – |
| vse (10) | Predmeti (stebrički, gume, stožci, panoji) nikjer na asfaltu; brez napak v konzoli, brez NaN (brskalnik, 60 s) | – | – | – |
| vse odprte (5) | Sovoznik in znaki ovinkov: `tests/sovoznik.test.js` zelen | – | – | – |
| chamarel | AI v esu pri ~1290–1345 m (13 % vzpon, pol širine 3,6 m) zapelje 2,6–3,1 m čez rob (seme 11: AI11 suho in avtopilot mokro brez stika, ob drugem avtu zunaj črte); seme 5 suho: AI9 po stiku v gruči v levo ograjo, škoda 0,95, rešen pri 50 s | srednja | Trki #608 (stik v gruči); dodelava #1264 (ožina, črta AI) | stik: ni popravljivo brez fizike/trkov; brez stika: popravljeno v #1330 (vodenje AI) |
| balea | AI7 po stiku v gruči obstane pri 972 m (d −6,8, škoda 0,36), suho seme 11 | nizka | Trki #608; #1258 | ni popravljivo brez fizike/trkov |
| batangas | AI7 obstane na štartu (9,6 s, škoda 0,6), mokro seme 5: naletavanje na štartu | nizka | Trki #608 | ni popravljivo brez fizike/trkov |
| buriram | AI7 4,8 m čez rob pri 4506 m, mokro seme 5, po stiku na štartu (4,3 s) | nizka | dodelava #1239 (črta AI) | ni popravljivo brez fizike/trkov |
| canaries | AI 2,2 m čez rob pri 312 m (seme 11, po stiku) in AI5 10,5 m pri 4888 m (seme 5, brez stika: med prehitevanjem 6 m zunaj črte, v ovinku R 22 m s hitrostjo črte), mokro | nizka | dodelava #1238 (črta AI v dežju) | brez stika: popravljeno v #1330 (vodenje AI) |
| bathurst, buriram, chapman | Posamezna sličica 53–80 ms (sredina 4–6 ms; programski WebGL, ponovitev: posamezne, vsakič drugje, chapman brez) | nizka | preveri na telefonu (`tests/golden/perf.json`) | ni potrjeno (šum programskega WebGL) |

Ni bilo jasnih napak zunaj fizike in trkov, zato brez popravkov kode.
O-1-29 (ponovni pregled vzrokov, `stik` = drug avto < 3,5 m ali škoda v zadnjih 2 s): vsi izleti po stiku sodijo k #608. Trije izleti brez stika imajo isti vzrok: AI ali avtopilot je zunaj svoje črte (prehitevanje ali dež) in v ozkem ovinku ohrani hitrost črte. Popravek bi spremenil vožnjo AI na vseh progah (zlati testi), zato predlog za odločitev ali #608: ob odmiku od črte v ostrem ovinku nižja ciljna hitrost. Ni preverjeno: nevidne stene ob vidnih ograjah (samo posredno: noben avto ne obstane brez stika).
Orodja (niso v repozitoriju): Node dirka z 12 AI in avtopilotom, reševanje na 15 m, Playwright za predmete in sličice.
Popravek #1330 (odločitev Mateja 2. 12.: vodenje tekmecev, fizika vožnje ostane), samo `aiControl` v `js/core.js`: v ostrem ovinku se odmik od črte (prehitevanje) spreminja počasneje (na 30 %), prav tako ko je zahtevani zavoj čez polni zasuk volana; ko je zavoj čez polni zasuk, AI odvzame plin in nato rahlo zavira (do 0,4) namesto plina skozi zdrs.
Merjeno (12 AI in avtopilot, 2 kroga, seme 11 in 5, suho in mokro): izleti brez stika 26 → 9 na 20 progah (skupina 1 in monaco, jezero, kotor, furka, hakone, lusail, montreal, pikes, koli, izoard), 7 → 1 na 8 drugih; izleti s stikom 13 → 7; reševanj 0; čas zmagovalca povprečno −0,02 % (največ +2,2 %). Ostane: monaco lasnica ~2437 m (2–6 m), buriram AI7 po stiku na štartu.
Testne dirke s trkom (`CRASH_AT` v `tests/lib/sim.js`): 38 jih je pred trkom vozilo počasneje in ni izgubilo panela; čas trka premaknjen za 0,5–4 s.
Kotor (perf): 3. 12. je `browser/perf.test.mjs` padel na 4. vzorcu (983 tisoč oglišč, meja 900; vzrok okolica na tem mestu, ne avti: zaradi vodenja tekmecev igralec vzorči nekaj metrov drugje). Rešeno s spojem `perf/kotor` (#1506, rezanje po vidnem polju v `js/perf-mesta.js`, zdaj v zbirki #1552): 870 tisoč na tej veji (meritev 5. 12. v komentarju PR); 4. 12. `test:related` 36/36, golden osvežen v Actions (5. 12.). Fizika vožnje nespremenjena.
Canaries (perf, 9. 12.): `browser/perf.test.mjs` pade, največ 908 tisoč oglišč (meja 900; golden iz Actions 5. 12. enako, na `main` 842). Isti vzrok kot pri Kotorju (vodenje tekmecev premakne vzorčno mesto). Ni popravljeno tu: Canaries ureja #1646 (jure.kopac26); predlog: `BY.canaries = mark` v `js/perf-mesta.js` ali redčenje v #1646.
Canaries (perf, 10. 12.): po spoju `main` (92b58ff) `PERF_ONLY=canaries` v meji: klici 210 (največ 227), oglišča 632 tisoč (največ 813 tisoč). Brez sprememb kode; #1646 za to vejo ni več pogoj. Golden (`tests/golden/*.json`) je po spoju različica `main`: osveži ga Združevanje (`golden.yml`).
