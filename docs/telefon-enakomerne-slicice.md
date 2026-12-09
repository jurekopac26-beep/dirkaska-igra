# Telefon: enakomerne sličice (brez nihanja in pregrevanja)

O-3-3 (Matej): »Proge brez zatikanja na telefonu«. O-3-14: partyslo vodi optimizacijo igre.

## Načrt

1. Izmeri na telefonskem profilu (Playwright, CPU upočasnitev; `tools/zatikanje-start.mjs`, števec `?fps`): povprečje, najpočasnejša sličica in nihanje časa sličice na Jezeru in Toskani, pri 60 Hz in pri simuliranih 120 Hz.
2. Na zaslonih nad 60 Hz (90, 120 Hz) riši največ 60 sličic na sekundo (preskoči `requestAnimationFrame`, ki pride prezgodaj). Manj dela na sličico pomeni manj gretja, telefon pa manj zniža takt. Fizika ima stalen korak (`STEP = 1 / 120` v `js/game.js`), zato ostane enaka.
3. Enakomernih 30 sličic na šibkem telefonu (namesto 40–55 z nihanjem) samo izmeri in predlagaj v predaji kot vprašanje z 2–3 možnostmi. Brez nove možnosti v meniju, dokler Matej ne odloči.
4. Uskladi se s samodejno kakovostjo (#1397, `adaptive()` v `js/game.js`): ta meri čas sličice in ne sme omejitve brati kot počasnost.
5. Če je pridobitev majhna, ustavi in to zapiši v predajo. Meritev zdaj in potem gre v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev. Ne posega v: zvok (#1415), delce (#1417), HUD (#1416), LOD (#1420), start dirke (#1422).

## Izvedba (3. 12. 2026)

- `js/game.js`, `frame()`: igra iz razmikov povratnih klicev oceni osvežitev zaslona (25. percentil 30 razmikov). Nad 100 Hz riše vsak k-ti klic, k = zaokroženo 60 / Hz (120 Hz: vsak drugi = 60 sl./s, 144 Hz: 72, 240 Hz: vsak četrti). 90 Hz ostane, kot je (vsak drugi bi bil 45). Fizika teče naprej s korakom 1/120 s, samo po dva koraka na sličico namesto enega.
- `adaptive()`: če je bila sličica zadržana (klic pred njo preskočen), dobi čas, kot bi ga imela brez omejitve (en razmik zaslona), zato omejitve ne bere kot počasnost. Telefon, ki 120 Hz itak ne dohaja (igra izmeri ~60 Hz ali manj), omejitve sploh nima.
- Samodejni testi (`tdgp-noadapt`) omejitve nimajo: njihova lastna ura podeli vsako sličico (npr. `tests/browser/padec.test.mjs` s koraki 8,3 ms bi sicer veljal za 120 Hz in izgubil sličice). Orodje spodaj jo vklopi s `tdgp-hzcap`.
- `tools/zatikanje-start.mjs --zanka --hz=60,120`: navidezni zaslon (povratni klici na mreži 60 ali 120 Hz), naprava `hitri` (telefon brez upočasnitve), meri sl./s, razmik med narisanimi sličicami (povprečje, največji, nihanje = std. odklon), delo JS v % časa in stanje avtov po 1200 korakih od zelene.

## Meritve (22 avtov, 8 s po zeleni)

| naprava, proga, zaslon | zdaj: sl./s, nihanje, delo JS | potem |
|---|---|---|
| hitri, Jezero, 60 Hz | 59,9, 0,8 ms, 23,6 % | 60, 0 ms, 22,8 % |
| hitri, Jezero, 120 Hz | 117,9, 1,3 ms, 41,5 % | 60, 0 ms, 22,8 % |
| hitri, Toskana, 60 Hz | 60, 0 ms, 29,9 % | 60, 0 ms, 28,9 % |
| hitri, Toskana, 120 Hz | 118,3, 1,0 ms, 47,8 % | 59,9, 0,4 ms, 31,7 % |
| telefon (CPU 4×), Jezero, 60 Hz | 32,4, 9,3 ms, 71,3 % | 30,9, 10,6 ms, 72,6 % |
| telefon (CPU 4×), Jezero, 120 Hz | 33,0, 11,0 ms, 85,9 % | 37,2, 9,2 ms, 84,6 % (igra izmeri 60 Hz, omejitve ni) |
| telefon (CPU 4×), Toskana, 60 Hz | 25,5, 12,7 ms, 76,0 % | 28,9, 9,9 ms, 71,5 % |
| telefon (CPU 4×), Toskana, 120 Hz | 29,8, 12,9 ms, 87,4 % | 32,0, 9,4 ms, 86,7 % (igra izmeri 40 Hz, omejitve ni) |

Hiter telefon s 120 Hz: pol manj dela JS na sekundo (Jezero 41,5 → 22,8 %, Toskana 47,8 → 31,7 %), slika enakomerna. Šibek telefon: razlike so v šumu meritev (omejitev se ne vklopi); ostane ~25–37 sl./s z nihanjem 9–13 ms in posameznimi sličicami 67–117 ms. Zato vprašanje o enakomernih 30 sl./s (predaja v PR #1427).

Opomba (zunaj teme): pri 60 Hz `adaptive()` kakovosti ne vrne nikoli, ker povprečje pod 15,5 ms pri 16,7 ms razmiku ni mogoče.

## Ista dirka (fizika s korakom 1/120 s nespremenjena)

`--seme=777`, Jezero, 22 avtov, hitri telefon, stanje avtov po 1200 korakih od zelene:
- zdaj 60 Hz = potem 60 Hz = potem 120 Hz (dvakrat) = `8cdcb4b5`. Pri 60 Hz je igra ista kot prej; pri 120 Hz zdaj da isto dirko kot 60 Hz.
- zdaj 120 Hz: `160c40`, `eb1784bb` (dvakrat drugače): ob 1 koraku na sličico vsaka daljša sličica zamakne razporeditev korakov, potek dirke (vožnja in odzivi tekmecev na sličico) pa je od nje odvisen. Z omejitvijo sta vedno 2 koraka na sličico, zato je ponovljiva.
- Ena izjema: tek s sličico 25 ms (3 koraki) je dal `70e88683` – isto kot zdaj pri 60 Hz ob zatiku.

## Enakomernih 30 na šibkem telefonu (odločitev A, 8. 12. 2026; izvedba 9. 12.)

Matej (kartica `telefon-1427-30fps-0712`): A — samodejno stalnih 30 sl./s, ko telefon ne doseže ~45; brez možnosti v meniju, ne samo ob varčevanju z baterijo.
- `js/game.js`, `adaptive()`: samo na telefonu ali tablici (grob kazalec), ko so cenejši vzvodi porabljeni (vsi učinki dol, najnižja ločljivost) in so 3 okna po 2 s (6 s) med 22,2 in 35 ms (29–45 sl./s), se vklopi `perf.cap30`: `frame()` riše največ 30 sl./s (kot varčevanje z baterijo). Brez obvestila. Pod ~29 sl./s gre najprej po starem (sence).
- Med omejitvijo okno ~33 ms ni počasnost: kakovost ne gre ne dol ne gor. Samo če telefon ne drži niti 30 (okno nad 36 ms), gre `adaptive()` dol kot prej.
- Preizkus nazaj: ob premoru ali startu dirke po 15 oknih (30 s) z omejitvijo se izklopi za 2 okni; če je še pod ~45 sl./s, se vrne in čakanje se podvoji (do 120 oken). Samodejni testi (`tdgp-noadapt`) je ne vklopijo; orodje jo vklopi z `--cap30` (`tdgp-cap30`).
- Meritev 9. 12. (`node tools/zatikanje-start.mjs --zanka --naprava=telefon --proge=jezero,toskana --avti=22 --sek=8 --seme=777 --hz=60,120`, brez in z `--cap30`); sl./s, povp. razmik, nihanje:

  | | brez 60 Hz | `--cap30` 60 Hz | brez 120 Hz | `--cap30` 120 Hz |
  |---|---|---|---|---|
  | Jezero | 26,6 · 37,7 ms · 10,7 | 25,1 · 39,8 ms · 10,0 | 29,9 · 33,5 ms · 9,6 | 26,3 · 38,1 ms · 8,0 |
  | Toskana | 23,9 · 41,8 ms · 10,8 | 25,6 · 39,0 ms · 9,2 | 27,8 · 36,0 ms · 10,3 | 24,4 · 41,0 ms · 10,4 |

  Emulirani telefon porabi ~30 ms JS na sličico (75–89 % časa), torej ne drži niti 30: omejitev tu ne pomaga (nihanje −0,6 do −1,6 ms, sl./s ±3, v šumu) in se v igri samodejno sploh ne bi vklopila (okna nad 35 ms). Namenjena je telefonu s 30–45 sl./s, ki ga emulacija ne posnema: **potrebna je meritev na pravem telefonu** (Matej). Opomba: stanje `811c9dc5` (prazna zgoščena vrednost) pri več tekih kaže, da orodje ob tej obremenitvi ne zajame stanja po 1200 korakih (tudi brez `--cap30`); za ponovljivost ta meritev ne velja.
