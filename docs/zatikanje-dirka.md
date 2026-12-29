# Zatikanje med dirko (29. 12. 2026)

Lastnik: jure.kopac26. Veja `zmogljivost/zatikanje-2912`, nad `zmogljivost/nizka-2812` (splošna hitrost risanja: `docs/hitrost-nizka.md`). Orodje: `node tools/zatikanje-dirka.mjs`, test: `tests/browser/zatikanje-dirka.test.mjs`. Start posebej: `docs/zatikanje-start.md`.

## Na kratko

- **Najdaljša slika je krajša v 11 od 12 parov meritev**: NIZKA 147–318 → 113–216 ms, SREDNJA (brez Chapmans) 188–240 → 103–180 ms. Izjema je Chapmans na SREDNJI (64 → 142 ms, spodaj).
- **Med dirko se ne prevede noben nov senčilnik** (prej eden ob začetku dežja na štirih od šestih prog).
- **Število slik nad 50 ms ni manjše** (vseh šest prog skupaj: NIZKA 49 → 47, SREDNJA 33 → 40), nad 100 ms tudi ne (6 → 7 in 5 → 7). Razlike so v šumu meritve.
- **Eno čiščenje pomnilnika na dirko ostane** (63–183 ms namesto 105–288 ms na NIZKI). Zatikanje je krajše, ni pa odpravljeno.

## Metoda

- Pixel 7 ležeče (dotik, prilagodljiva kakovost vklopljena, cenejše sence), CPU upočasnjen 4×, kamera `chase`, 12 avtov, prvih 60 s dirke, dež od 25. s, dva močna sunka v bok (12. in 38. s).
- Čas slike je delo glavne niti: programski WebGL ne riše pik. **Prenos na pravo grafično kartico zato ni izmerjen**, izmerjeno je samo, koliko kB gre nanjo v posamezni sliki.
- Prej (`zmogljivost/nizka-2812`) in potem sta tekla hkrati, na sicer prostem računalniku. Med zagoni iste kode niha čas do približno tretjine; razlike v številu slik nad 50 ms so zato v šumu, vzrok najdaljše slike (čiščenje pomnilnika) pa je bil v vseh zagonih enak, le njegov trenutek se premika.
- Pari so izmerjeni na zapisu `4f2f66269`. Pozneje sta dodana dva popravka, ki dirke ne spreminjata: sproščena geometrija ne gre znova na kartico, začasni bloki pometanja se spustijo takoj (tudi med premorom). Kontrola na končni kodi (NIZKA): Zürich 181 ms, 5 slik nad 50 ms; Lombok 125 ms, 9 slik nad 50 ms; novih senčilnikov ni.
- `--profil` pokaže funkcije v dolgih slikah, `--odpad` kdo pušča odpad, `--v8="--trace-gc"` čiščenja, `--koren=<mapa>` meri drugo kodo.

## Meritve

Vsak stolpec: prej → potem. Čiščenje: najdaljše v dirki, v oklepaju sekunda dirke.

**NIZKA**

| Proga | Najdaljša slika (ms) | Slik > 50 ms | Slik > 100 ms | p99 (ms) | Povprečje (ms) | Novi senčilniki | Čiščenje (ms) |
|---|---|---|---|---|---|---|---|
| pikes | 231 → 146 | 6 → 8 | 1 → 2 | 41,6 → 39,2 | 21,4 → 21,8 | 0 → 0 | 212 (30) → 118 (41) |
| monaco | 215 → 113 | 3 → 2 | 1 → 1 | 35,4 → 37,0 | 20,1 → 20,8 | 1 → 0 | 185 (59) → 90 (39) |
| zurich | 318 → 216 | 7 → 4 | 1 → 1 | 38,1 → 37,9 | 22,2 → 21,7 | 1 → 0 | 288 (33) → 183 (43) |
| chapman | 255 → 125 | 20 → 18 | 1 → 1 | 50,0 → 48,5 | 29,4 → 29,5 | 0 → 0 | 210 (43) → 63 (0,4) |
| spa | 147 → 121 | 6 → 5 | 1 → 1 | 38,4 → 39,8 | 21,2 → 22,6 | 1 → 0 | 105 (27) → 91 (44) |
| lombok | 190 → 136 | 7 → 10 | 1 → 1 | 36,7 → 41,9 | 21,6 → 22,9 | 1 → 0 | 143 (24) → 103 (42) |

**SREDNJA**

| Proga | Najdaljša slika (ms) | Slik > 50 ms | Slik > 100 ms | p99 (ms) | Povprečje (ms) | Novi senčilniki | Čiščenje (ms) |
|---|---|---|---|---|---|---|---|
| pikes | 219 → 103 | 6 → 9 | 1 → 2 | 39,9 → 40,2 | 20,7 → 21,2 | 0 → 0 | 183 (34) → 70 (52) |
| monaco | 201 → 167 | 1 → 1 | 1 → 1 | 27,6 → 28,3 | 16,5 → 16,6 | 1 → 0 | 179 (32) → 144 (31) |
| zurich | 240 → 180 | 5 → 4 | 1 → 1 | 31,4 → 32,5 | 18,2 → 19,0 | 1 → 0 | 213 (30) → 152 (38) |
| chapman | **64 → 142** | 8 → 15 | 0 → 1 | 44,6 → 47,4 | 26,2 → 28,1 | 0 → 0 | 14 (6) → 108 (53) |
| spa | 188 → 131 | 8 → 7 | 1 → 1 | 40,0 → 41,6 | 20,3 → 21,9 | 1 → 0 | 161 (26) → 104 (38) |
| lombok | 189 → 135 | 5 → 4 | 1 → 1 | 30,2 → 31,1 | 17,9 → 19,1 | 1 → 0 | 166 (22) → 102 (35) |

- Chapmans na SREDNJI je slabši: v zagonu stare kode veliko čiščenje v izmerjenih 60 s ni padlo v dirko, v novi je.
- **Povprečna slika je v 11 od 12 parov daljša, za 0,1 do 1,9 ms (povprečno okoli 4 %).** Kontrolni par stare kode s staro niha za okoli 3 %. Lombok: isti kodi z in brez pometanja se razlikujeta za 1,6 in 1,8 ms (najdaljša slika 67–83 namesto 261–285 ms v prvih 35 s); Spa, kjer brskalnik na štartu počisti sam, razlike nima. Cena je torej pometanje: po velikem čiščenju teče vsa koda nekaj odstotkov počasneje, tudi nespremenjena fizika. Zakaj, ni dokazano (domneva: brskalnik ob njem zavrže del prevedene kode).

## Vzroki in popravki

| Vzrok | Izmerjeno | Popravek |
|---|---|---|
| **Veliko čiščenje pomnilnika** po nalaganju proge pade v dirko (22.–59. s) | 105–288 ms, 230–600 MB odpada od gradnje sveta | `js/game.js` `sweepGo`: čiščenje se sproži na štartu (v uvodu in ob lučeh, pri letečem štartu v prvi pol sekunde, ko avto vozi sam), z začasnimi praznimi bloki po 64 MB (na telefonu do 40, ker je meja kopice po veliki progi do ~1,7 GB); ustavi se, ko brskalnik počisti. `js/world.js` `freeChunks`: seznami trikotnikov se po gradnji spustijo (Zürich 387 → 56 MB živih na štartu). |
| **Senčilniki med dirko** | na štirih od šestih prog en nov ob začetku dežja (luže); še strela in mavrica | `Render.precompile` jih prevede med nalaganjem; kakovost, ki jo je izbral prilagodljivi izris, se upošteva že takrat (`adaptBreak`). Med dirko nov ni nobeden (test). |
| **Geometrija gre na kartico šele ob prvem pogledu** (tribuna, gozd) | do 1,2–1,4 MB v eni sliki | `js/render.js` `warmStep`: najbližje še neposlane pošlje vnaprej, do 200 kB na sliko. Največ v eni sliki prvih 30 s: Zürich 1364 → 519 kB, Pikes 1188 → 473 kB, Spa 1301 → 543 kB; slik nad 600 kB 8, 10 in 6 → 0. Vse naenkrat med nalaganjem ne gre (Pikes 136 MB). |
| **Vsako sliko poln prenos delcev in luči** | cel medpomnilnik tudi za en delec | samo živi in ravno ugasli (`Particles`, `Glows`). |
| **Mini zemljevid, sporočila** | ves zemljevid na vsak izris; merjenje širine besedila | izriše se samo vidni del; velikost pisave se izmeri enkrat. |
| **Ločljivost gor in dol** | ni potrjeno: pade na 0,80 v prvih 1–7 s in tam ostane | brez spremembe |

## Kaj ostane

- **Eno čiščenje na dirko, 63–183 ms** (NIZKA). Brskalnik ga sproži sam približno 100 s po zadnjem čiščenju, stran ga ne more prestaviti. Krajše je, ker je živih predmetov in odpada manj.
- **Pri letečem štartu (Pikes, Chapmans) je čiščenje s štarta vidno**: ena ali dve sliki do 125 ms v prvi pol sekunde, ko avto še vozi sam. Na krožnih progah pade v uvod in luči, pred dirko.
- **Izbira:** krajše zatikanje za ceno nekaj odstotkov daljše povprečne slike. Če bi na telefonu štela bolj hitrost, se pometanje izklopi z eno vrstico (`sweepGo()` ob štartu dirke v `js/game.js`).
- Slike med 50 in 100 ms ostanejo; nimajo enega samega vzroka (izris, fizika in delo brskalnika skupaj).
- V `js/trki/*` vzroka za dolge slike ni; mapa ni spremenjena.
- Največ splošnega dela na sliko imajo matrike three.js, `worldMats`, `placeNote` (Pikes 1,4 ms) in `hudCol` (Spa 1,6 ms). To je splošna hitrost, ne zatikanje.
- Safari in Firefox velikosti kopice ne povesta, zato pometanja na štartu tam ni.
- Na pravem telefonu ni preverjeno.

## Preverjeno

- Povezani testi (`npm run test:related`): 92 od 92.
- `tests/browser/zatikanje-dirka.test.mjs` (12 od 12, proge Pikes in Zürich): na NIZKA s cenejšimi sencami so vsi senčilniki prevedeni pred dirko, med dirko (dež, trk, strela, mavrica) ni novega, geometrija gre na kartico vnaprej. Na stari kodi isti test pade na treh preverbah.
- Brskalniški testi `weather`, `sledi`, `flystart`, `start`: vsi zeleni.
- `memory` (dolg test): 8 od 8; geometrij po krogih 550, 579 in 545, pomnilnik 464 MB v vseh treh. Prva različica te veje je tu padla: geometrija sproščene proge je šla znova na kartico (1300 → 3247 geometrij po treh krogih); popravljeno.
- `telefon`: 16 od 16 na novi in na stari kodi, ko teče sam. Sličice na sekundo: Jezero 13,9 (prej 11,6), Toskana 8,0 (prej 9,9); razlika je v mejah merskega šuma, zato iz nje ne sklepamo. Enkrat je padel (2,9 sličice), ko je računalnik hkrati poganjal več testov.
- Vožnja je bitno enaka kot prej (enak zapis vožnje iz istega semena). Slike prej in potem (Pikes, Zürich, Spa ob 4., 8. in 20. sekundi) so enake; razlikuje se le trenutek vetra, vode in kapljic.
