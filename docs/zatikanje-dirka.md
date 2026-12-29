# Zatikanje med dirko (29. 12. 2026)

Lastnik: jure.kopac26. Veja `zmogljivost/zatikanje-2912`, nad `zmogljivost/nizka-2812` (splošna hitrost risanja: `docs/hitrost-nizka.md`). Orodje: `node tools/zatikanje-dirka.mjs`, test: `tests/browser/zatikanje-dirka.test.mjs`. Start posebej: `docs/zatikanje-start.md`.

## Na kratko

_Končne meritve tečejo._

## Metoda

- Pixel 7 ležeče (dotik, prilagodljiva kakovost vklopljena, cenejše sence), CPU upočasnjen 4×, kamera `chase`, 12 avtov, prvih 60 s dirke, dež od 25. s, dva močna sunka v bok (12. in 38. s).
- Čas slike je delo glavne niti: programski WebGL ne riše pik. **Prenos na pravo grafično kartico zato ni izmerjen**, izmerjeno je samo, koliko kB gre nanjo v posamezni sliki.
- Prej (`zmogljivost/nizka-2812`) in potem sta tekla hkrati, na sicer prostem računalniku. Med zagoni iste kode niha čas do približno tretjine; razlike v številu slik nad 50 ms so zato v šumu, najdaljša slika in vzrok zanjo pa sta ponovljiva.
- `--profil` pokaže funkcije v dolgih slikah, `--odpad` kdo pušča odpad, `--v8="--trace-gc"` čiščenja, `--koren=<mapa>` meri drugo kodo.

## Meritve

_Končne meritve tečejo._

## Vzroki in popravki

| Vzrok | Izmerjeno | Popravek |
|---|---|---|
| **Veliko čiščenje pomnilnika** po nalaganju proge pade v dirko (27.–41. s) | 127–277 ms, 230–600 MB odpada od gradnje sveta | `js/game.js` `sweepGo`: čiščenje se sproži na štartu, pod štartnim zaslonom, z začasnimi praznimi bloki po 64 MB (na telefonu do 40, ker je meja kopice po veliki progi do ~1,7 GB); ustavi se, ko brskalnik počisti. `js/world.js` `freeChunks`: seznami trikotnikov se po gradnji spustijo (Zürich 387 → 56 MB živih na štartu). |
| **Senčilniki med dirko** | luže ob prvem dežju, strela, mavrica, senca po preklopu | `Render.precompile` jih prevede med nalaganjem; kakovost, ki jo je izbral prilagodljivi izris, se upošteva že takrat (`adaptBreak`). Med dirko nov ni nobeden (test). |
| **Geometrija gre na kartico šele ob prvem pogledu** (tribuna, gozd) | do 1,2–1,4 MB v eni sliki | `js/render.js` `warmStep`: najbližje še neposlane pošlje vnaprej, do 200 kB na sliko. Največ v sliki 1364 → 519 kB (Zürich), slik nad 600 kB 10 → 0. Vse naenkrat med nalaganjem ne gre (Pikes 136 MB). |
| **Vsako sliko poln prenos delcev in luči** | cel medpomnilnik tudi za en delec | samo živi in ravno ugasli (`Particles`, `Glows`). |
| **Mini zemljevid, sporočila** | ves zemljevid na vsak izris; merjenje širine besedila | izriše se samo vidni del; velikost pisave se izmeri enkrat. |
| **Ločljivost gor in dol** | ni potrjeno: pade na 0,80 v prvih 1–7 s in tam ostane | brez spremembe |

## Kaj ostane

_Končne meritve tečejo._

- V `js/trki/*` vzroka za dolge slike ni; mapa ni spremenjena.
- Največ splošnega dela na sliko imajo matrike three.js, `worldMats`, `placeNote` (Pikes 1,4 ms) in `hudCol` (Spa 1,6 ms). To je splošna hitrost, ne zatikanje.
- Safari in Firefox velikosti kopice ne povesta, zato pometanja na štartu tam ni.
- Na pravem telefonu ni preverjeno.

## Preverjeno

_Končne meritve tečejo._
