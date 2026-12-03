# Pregled vožnje, skupina 6

Odločitev O-1-24 (#1161). Proge: rbring, riohondo, sacalobra, sakhir, santoantao, savusavu, seoul, sepang, silkeborg, sosnova.
Svež `main`, avtopilot in AI (Node, `tests/lib`), suho in mokro, cela dirka s tekmeci.

Odprti PR-ji z datotekami teh prog (ugotovitve samo zapisane, brez popravkov v njihovih datotekah): #1228 rbring, #1216 riohondo,
#1251 sacalobra, #1244 santoantao, #1256 savusavu, #1219 seoul, #1229 sosnova.

| proga | ugotovitev | resnost | predlog | PR popravka |
|---|---|---|---|---|
| seoul | Šikana s ≈ 2404–2442 m (levi R31, desni R19, levi R48): na izhodu avtopilot zapelje ~3,3 m (suho) in ~2 m (mokro) čez rob asfalta (merjeno proti dejanski širini `wAt`); brez reševanja. Vzrok: skok sredinske črte ~3 m na stiku OSM-jevih poti. | nizka | Zgladiti črto na stiku (O-1-29). | #1337 |
| santoantao | Suho, 12 tekmecev: po stiku z AI na s ≈ 1000 m (levi R32) avto igralca odrine ven, ~13 m levo obstane ob oviri; avtopilot ne vozi vzvratno, igralec potrebuje »Na progo«. | nizka–srednja | Trki (samo Fable); zapisano za #1244 (ovira na zunanji strani ovinka). | ni popravljivo brez fizike/trkov |
| sacalobra | Suho, 12 tekmecev: AI obtiči na s ≈ 253 m po stiku v gneči po startu; reševanje AI ga po ~3,5 s vrne na cesto. | nizka | Trki; samo zapisano (#1251). | ni popravljivo brez fizike/trkov |
| riohondo | Mokro, 12 tekmecev: AI 4,5 m čez rob na s ≈ 925 m po stiku; se vrne sam. | nizka | Trki; samo zapisano (#1216). | ni popravljivo brez fizike/trkov |
| rbring, sakhir, sepang, silkeborg, sosnova, savusavu | Brez napak: vsi avti končajo, krogi in cilj pravilni, brez padcev skozi teren in nevidnih zidov; poškodbe samo od drobnih stikov (< 0,15). | — | — | — |
| vse | Predmeti na cesti: 0 od 555 premičnih predmetov na asfaltu (+0,3 m). Boks (rbring, riohondo, sakhir, sepang, silkeborg, suho in mokro): vsi zapeljejo noter in ven, nihče ne obtiči. Sovoznik in table ovinkov (`sovoznik`, `hudsigns`), golden, races, serpentine, shards, lestvica: zeleno. | — | — | — |

Popravkov ni: ni jasne napake zunaj fizike vožnje in trkov. Preverjeno 1. 12. 2026 (svež `main`): avtopilot igralca in AI, 3 in 12 tekmecev, suho in mokro, cele dirke.

3. 12. 2026: spojen svež `main` (7642d2a); datoteke teh desetih prog so od pregleda nespremenjene, ugotovitve veljajo. `test:related` 1/1.
