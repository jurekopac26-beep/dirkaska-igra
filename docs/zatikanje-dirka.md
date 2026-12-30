# Zatikanje med dirko (29. 12. 2026)

Lastnik: jure.kopac26. Veja `zmogljivost/zatikanje-2912`, nad `zmogljivost/nizka-2812` (splošna hitrost risanja: `docs/hitrost-nizka.md`). Orodje: `node tools/zatikanje-dirka.mjs`, test: `tests/browser/zatikanje-dirka.test.mjs`. Start posebej: `docs/zatikanje-start.md`.

## Na kratko

- **Najdaljša slika v dirki ni krajša.** To je eno veliko čiščenje pomnilnika brskalnika (okoli 100–300 ms), ki pade v dirko enkrat, med 20. in 60. sekundo. Štirje poskusi, da bi ga skrajšali ali prestavili, se niso izplačali (»Poskusi, ki niso ostali«).
- **Število slik nad 50 in nad 100 ms je enako kot prej** (vseh šest prog na NIZKI, dva vrstna reda: 33 → 24 in 43 → 49; nad 100 ms 6 → 6 in 4 → 5).
- **Med dirko se ne prevede noben nov senčilnik** (prej eden ob začetku dežja na štirih od šestih prog).
- **Prenos na grafično kartico v eni sliki je manjši**: največ 0,5 MB namesto 1,2–1,4 MB, tekstur med dirko 18 → 8 (šest prog).
- Zadnji dve točki obremenita pravo grafično kartico, ki je ta meritev ne vidi. Ali telefon zato manj steka, je treba preveriti na telefonu.

## Metoda

- Pixel 7 ležeče (dotik, prilagodljiva kakovost vklopljena, cenejše sence), CPU upočasnjen 4×, kamera `chase`, 12 avtov, prvih 60 s dirke, dež od 25. s, dva močna sunka v bok (12. in 38. s).
- Čas slike je delo glavne niti: programski WebGL ne riše pik. **Prenos na pravo grafično kartico zato ni izmerjen**, izmerjeno je samo, koliko kB gre nanjo v posamezni sliki.
- Prej (`zmogljivost/nizka-2812`) in potem sta tekla hkrati, na sicer prostem računalniku. Med zagoni iste kode niha čas do približno tretjine; razlike v številu slik nad 50 ms so zato v šumu, vzrok najdaljše slike (čiščenje pomnilnika) pa je bil v vseh zagonih enak, le njegov trenutek se premika.
- Vsak par je izmerjen dvakrat, v obrnjenem vrstnem redu (najprej prej, nato potem in obratno), na končni kodi.
- `--profil` pokaže funkcije v dolgih slikah, `--odpad` kdo pušča odpad, `--v8="--trace-gc"` čiščenja, `--koren=<mapa>` meri drugo kodo.

## Meritve

Prej → potem; prvi par in za podpičjem par v obrnjenem vrstnem redu. Čiščenje: najdaljše v dirki, v oklepaju sekunda dirke.

**NIZKA**

| Proga | Najdaljša slika (ms) | Slik > 50 ms | Slik > 100 ms | p99 (ms) | Povprečje (ms) | Novi senčilniki | Čiščenje (ms) |
|---|---|---|---|---|---|---|---|
| pikes | 248 → 183; 209 → 274 | 2 → 1; 2 → 4 | 1 → 1; 1 → 1 | 28,7 → 28,8; 36,6 → 38,9 | 16,0 → 16,0; 19,9 → 19,8 | 0 → 0; 0 → 0 | 219 (29) → 149 (30); 176 (31) → 237 (38) |
| monaco | 141 → 214; 191 → 202 | 2 → 1; 6 → 10 | 1 → 1; 1 → 1 | 25,9 → 26,8; 40,9 → 38,4 | 14,7 → 16,7; 21,4 → 21,4 | 1 → 0; 1 → 0 | 125 (32) → 184 (32); 164 (30) → 172 (36) |
| zurich | 189 → 171; 265 → 312 | 2 → 2; 4 → 5 | 1 → 1; 1 → 1 | 28,1 → 26,4; 37,4 → 37,9 | 14,4 → 13,9; 21,0 → 21,6 | 1 → 0; 1 → 0 | 157 (40) → 147 (40); 232 (34) → 273 (30) |
| chapman | 184 → 196; 68 → 68 | 6 → 7; 13 → 10 | 1 → 1; 0 → 0 | 38,9 → 39,6; 47,5 → 46,4 | 22,9 → 23,4; 27,3 → 28,6 | 0 → 0; 0 → 0 | 153 (42) → 167 (47); 10 (6) → 11 (6) |
| spa | 185 → 120; 82 → 182 | 6 → 7; 8 → 11 | 1 → 1; 0 → 1 | 31,0 → 29,6; 39,6 → 41,2 | 17,8 → 17,7; 23,7 → 24,6 | 1 → 0; 1 → 0 | 159 (33) → 91 (6); 49 (34) → 147 (46) |
| lombok | 167 → 245; 187 → 203 | 15 → 6; 10 → 9 | 1 → 1; 1 → 1 | 43,1 → 40,4; 41,8 → 42,0 | 23,8 → 22,7; 21,5 → 21,5 | 1 → 0; 1 → 0 | 131 (36) → 214 (28); 157 (28) → 168 (29) |

- Najdaljša slika je v 12 parih trikrat krajša, enkrat enaka in osemkrat daljša (povprečno 176 → 197 ms). Isti kodi se med zagonoma razlikujeta podobno (Pikes, nova koda: 183 in 274 ms), zato iz tega ne sledi, da je nova koda slabša, gotovo pa ni boljša.
- Povprečna slika: 18,3 → 18,4 in 22,5 → 22,9 ms, v mejah šuma (okoli 3 %).
- Spa, drugi par: v starem zagonu veliko čiščenje v izmerjenih 60 s ni padlo v dirko, zato 82 → 182 ms.
- Čas nalaganja in vrh pomnilnika **strani** (kopica) sta enaka kot prej: `js/world.js` je nespremenjen. Pomnilnik **grafične kartice** ni enak, glej spodaj.

**Pomnilnik grafične kartice** je na začetku dirke večji, ker gre geometrija tja prej (in tudi takšna, ki je vožnja pozneje morda ne pokaže). Neodvisni pregled, geometrija v MB, prej → z vnaprejšnjim pošiljanjem:

| Proga | NIZKA po 6 s | NIZKA po 108 s | SREDNJA po 6 s |
|---|---|---|---|
| monaco | 37 → 66 | 64,4 → 76,5 | 31 → 50 |
| zurich | 21 → 31 | – | 19 → 28 |
| pikes | 25 → 31 | – | – |
| spa | 17 → 26 | – | 17 → 28 |

Po pregledu je na NIZKI dodana meja `WARM_LOW`: kar je zunaj pogleda in dlje kot 400 m, se ne pošlje vnaprej. Lastno štetje (samo `bufferData`, zato so številke nižje kot zgoraj; NIZKA, 12 avtov, 30 s po 1/60 s):

| Proga | MB po 6 s: brez pošiljanja / prej / z mejo | MB po 30 s | Največ v sliki (kB) | Slik nad 600 kB |
|---|---|---|---|---|
| monaco | 10,2 / 44,3 / 38,7 | 28,6 / 47,4 / 46,5 | 2366 / 379 / 379 | 7 / 0 / 0 |
| zurich | 9,4 / 16,6 / 16,6 | 25,8 / 31,0 / 31,0 | 1364 / 540 / 540 | 8 / 0 / 0 |
| spa | ni merjeno / 17,8 / 16,9 | ni merjeno / 27,1 / 26,4 | ni merjeno / 543 / 543 | ni merjeno / 0 / 0 |

Zürich se ne spremeni, ker tam kamera ne vidi tako daleč. Nižja meja prihrani malo več, a da več srednjih prenosov (Monaco, 250 m: 36,7 MB, slik nad 300 kB 2 → 6). Meja tudi za to, kar je v pogledu, vrne zatikanje (Monaco, 250 m: 2279 kB v eni sliki, 6 slik nad 600 kB), zato je ni. Začetni skok torej v večjem delu ostane; to je cena za slike brez velikih prenosov.

**SREDNJA** ni izmerjena na končni kodi. En par na različici, ki je imela še izpust seznamov po gradnji: slik nad 50 ms 26 → 23, nad 100 ms 5 → 5 (šest prog), novi senčilniki 1 → 0 na štirih progah, povprečje enako.

## Vzroki in popravki

| Vzrok | Izmerjeno | Popravek |
|---|---|---|
| **Veliko čiščenje pomnilnika** pade v dirko (20.–60. s) | 91–273 ms; na Pikes nastane med gradnjo sveta skupaj 6,3 GB začasnih predmetov, na Zürichu 4,4 GB | ni popravka, glej »Poskusi, ki niso ostali« |
| **Senčilniki med dirko** | na štirih od šestih prog en nov ob začetku dežja (luže); še strela in mavrica | `Render.precompile` jih prevede med nalaganjem; kakovost, ki jo je izbral prilagodljivi izris, se upošteva že takrat (`adaptBreak`). Med dirko nov ni nobeden (test). |
| **Geometrija gre na kartico šele ob prvem pogledu** (tribuna, gozd) | do 1,2–1,4 MB v eni sliki | `js/render.js` `warmStep`: najbližje še neposlane pošlje vnaprej, do 200 kB na sliko. Na NIZKI zunaj pogleda samo do 400 m. Največ v eni sliki prvih 30 s: Zürich 1364 → 519 kB, Pikes 1188 → 473 kB, Spa 1301 → 543 kB; slik nad 600 kB 8, 10 in 6 → 0. Vse naenkrat med nalaganjem ne gre (Pikes 136 MB). |
| **Vsako sliko poln prenos delcev in luči** | cel medpomnilnik tudi za en delec | samo živi in ravno ugasli (`Particles`, `Glows`). |
| **Mini zemljevid, sporočila** | ves zemljevid na vsak izris; merjenje širine besedila | izriše se samo vidni del; velikost pisave se izmeri enkrat. |
| **Ločljivost gor in dol** | ni potrjeno: pade na 0,80 v prvih 1–7 s in tam ostane | brez spremembe |

## Poskusi, ki niso ostali

| Poskus | Izid | Zakaj ne |
|---|---|---|
| **Pometanje na štartu**: brskalnik se z začasnimi bloki prisili v čiščenje pred dirko | najdaljša slika 147–318 → 113–216 ms | povprečna slika okoli 4 % daljša, slik nad 50 ms ni manj, do 2,5 GB naslovov (na šibkem telefonu tveganje, da se stran sesuje) |
| **Seznami trikotnikov v tipiziranih blokih** (zapis `31e44c658`) | odpad po nalaganju: Zürich 466 → 249 MB, Lombok 147 → 67 MB; vrh kopice Zürich 645 → 345 MB | najdaljša slika krajša na Lomboku (219 → 75, 210 → 141 ms), daljša na Zürichu (228 → 308, 138 → 265) in Pikes (181 → 196, 215 → 295); nalaganje ni krajše (Zürich 5772 → 6610 ms, Lombok 4071 → 4306 ms) |
| **Izpust seznamov po gradnji** (odstranjen v `4a9df507a`) | 230–320 MB manj živega pomnilnika | veliko čiščenje daljše v 3 od 4 parov: Zürich 203 → 287, 209 → 136 ms; Pikes 195 → 233, 162 → 266 ms; nalaganje in vrh pomnilnika strani enaka |
| **Izpust seznamov sproti med gradnjo** | enak pomnilnik kot zgoraj | čiščenje ni krajše: Zürich 201 → 262, 206 → 200 ms; Pikes 178 → 173, 193 → 272 ms |

Ti poskusi so merili dirko z 12 avti na NIZKI (prej = ista koda brez poskusa). Trajanje čiščenja torej ni odvisno samo od količine odpada ali živih predmetov, ki jih naredi gradnja sveta.

Kdo dela odpad med gradnjo (vzorčenje kopice, NIZKA): Pikes `plQ` 450 MB, `drape` 400, `visina` 360, ravnine okoli proge 332, `pkGround` 249, `GB.tri` 237; Zürich rastoči seznami 771 MB, generatorji 317, `GB.tri` 279, `GB.triN` 215. Večinoma so to kratkoživi predmeti, ki jih brskalnik počisti že med nalaganjem.

## Kaj ostane

- **Eno čiščenje na dirko.** Brskalnik ga sproži sam približno 100 s po zadnjem, stran ga ne more prestaviti.
- **Prvo odprtje menija prog** ustavi stran za okoli 7,6 s (računalnik brez upočasnitve): zgradi `Core.Track` za vse proge, okoli 5,4 GB začasnih predmetov (`_buildRacingLine` 2,3 GB, `limitNear` 1,2 GB). To je v `js/core.js` (fizika), zato ni spremenjeno; lastna naloga.
- Slike med 50 in 100 ms nimajo enega samega vzroka (izris, fizika in delo brskalnika skupaj).
- V `js/trki/*` vzroka za dolge slike ni; mapa ni spremenjena.
- Največ splošnega dela na sliko imajo matrike three.js, `worldMats`, `placeNote` (Pikes 1,4 ms) in `hudCol` (Spa 1,6 ms). To je splošna hitrost, ne zatikanje.
- Na pravem telefonu ni preverjeno.

## Preverjeno

- Povezani testi (`npm run test:related`) pred združitvijo z main (`4a9df507a`): 92 od 92.
- Po združitvi z main (`f1c209888`): `zatikanje-dirka` 12 od 12, `start` 20 od 20, `memory` 8 od 8, `memory3` 11 od 11, `memory4` in `memory5` po 5 od 5, `red` 9 od 9; `stamp`, `shards`, `ci-zascite` in `start.test.js` zeleni.
- `memory2` pade (4 od 5): ena tekstura več na krog. **Enako pade na čistem main** (173 → 175): bela tekstura 1×1 v `js/world-bikernieki.js:95` se po dirki ne sprosti. Tu ni popravljeno, ker ni del te veje.
- `tests/browser/zatikanje-dirka.test.mjs` (12 od 12, Pikes in Zürich): na NIZKA s cenejšimi sencami so vsi senčilniki prevedeni pred dirko, med dirko (dež, nevihta, mavrica, trki) ni novega, geometrija gre na kartico vnaprej, priprava ne vzame ničesar iz naključja igre.
- Pred združitvijo še `flystart`, `weather` in `sledi` po 11 od 11, `telefon` 16 od 16.
- Vožnja iz istega semena (Zürich, NIZKA): suha dirka je po 0,7, 4 in 10 s enaka kot na osnovi. Priprava geometrije je prej vzela 160 števil iz `Math.random` in test s semenom je vozil drugo dirko; zdaj jih vzame 0 (`ownRnd`, preverjanje v testu).
- Dirka z dežjem se od osnove rahlo loči (po 10 s 90,27 namesto 90,32 m): osnova je sredi dirke za luže vzela 16 števil iz naključja igre, zdaj jih ne. Fizika je ista, drugo je samo zaporedje naključnih števil.
- Slike prej in potem (Pikes, Zürich, Spa ob 4., 8. in 20. sekundi) so enake; razlikuje se le trenutek vetra, vode in kapljic.
