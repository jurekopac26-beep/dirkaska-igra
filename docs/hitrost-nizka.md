# Hitrost na šibkih napravah: NIZKA (28. 12. 2026)

Čas slike vseh 72 nezamrznjenih prog, skupni vzroki in popravki. Lastnik: jure.kopac26, veja `zmogljivost/nizka-2812`.

## Na kratko

- Klici risanja in oglišča na najpočasnejših progah niso vzrok (100–233 klicev, do ~775 tisoč oglišč): 70–80 % časa slike je računanje pik, največ tal.
- Trije popravki v skupni kodi, samo NIZKA na živih progah in v Monaku: na 18 najpočasnejših progah je slika **20–41 % hitrejša**.
- SREDNJA in VISOKA: ista slika z novim in s starim načinom, 0 različnih pik (spa, pikesg, katu, hakone; suho, na spa in katu tudi dež).

## Kako merimo

`node tools/cas-slike.mjs --proge=spa,furka --det=low,med`: ena stran naenkrat, 844×390, 4 mesta na progo, suho in dež, čas v ms s čakanjem na izrisano sliko (`readPixels`). Grafična kartica je programska (SwiftShader), zato so številke za **primerjavo**, ne za telefon: pike so tu dražje kot na pravi kartici. Hitrost stroja čez dan niha za ~10 %; prej in potem merimo zaporedoma.

## Lestvica: 15 najpočasnejših pred popravki (povprečje štirih mest, ms)

| # | Proga | NIZKA suho | NIZKA dež | najpočasnejše mesto | SREDNJA suho | SREDNJA dež | klici | tisoč oglišč |
|---|---|---|---|---|---|---|---|---|
| 1 | pikesg | 307 | 301 | 381 | 301 | 300 | 136 | 625 |
| 2 | pikes | 307 | 299 | 359 | 281 | 277 | 135 | 538 |
| 3 | mapileng | 300 | 276 | 320 | 358 | 322 | 138 | 516 |
| 4 | lombok | 244 | 248 | 287 | 259 | 261 | 179 | 441 |
| 5 | tatev | 235 | 240 | 304 | 266 | 263 | 146 | 471 |
| 6 | batangas | 237 | 237 | 268 | 272 | 273 | 208 | 654 |
| 7 | canaries | 230 | 229 | 260 | 259 | 253 | 207 | 665 |
| 8 | sacalobra | 242 | 199 | 284 | 264 | 222 | 202 | 716 |
| 9 | rastro | 204 | 205 | 280 | 232 | 229 | 191 | 726 |
| 10 | spa | 212 | 188 | 263 | 175 | 173 | 154 | 356 |
| 11 | isuna | 195 | 198 | 219 | 233 | 230 | 100 | 263 |
| 12 | katu | 216 | 175 | 226 | 216 | 175 | 145 | 641 |
| 13 | cusco | 193 | 198 | 234 | 213 | 203 | 129 | 518 |
| 14 | montreal | 201 | 188 | 229 | 166 | 166 | 182 | 495 |
| 15 | chamarel | 185 | 204 | 237 | 288 | 296 | 151 | 635 |

Na SREDNJI so najpočasnejše: mapileng 340, pikesg 300, chamarel 292, pikes 279, koror 273.

## Skupni vzroki in popravki

| Vzrok | Popravek | Kje |
|---|---|---|
| Sence: vsaka pika tal bere senčno karto 16× | NIZKA 4 branja: rob sence širok eno polje karte (6–14 cm) namesto 2,4 | `js/render-senca.js` (`getShadowLow`) |
| Vrstni red: tla so se izračunala, nato so jih pokrili cesta in predmeti | NIZKA: predmeti, nato cesta, nato tla, vsaka skupina od blizu proti daleč; slika je enaka | `js/render-red.js` |
| Teksture tal: ostro branje pod kotom (do 8 branj na vsako branje v senčilniku) | NIZKA: tla in polne stvari eno, asfalt dve; mreže ograj, vse izrezano in slike z napisi (izletne cone, table) kot prej | `js/render-ostrina.js` |
| Trava: šum šopov se je računal tudi tam, kjer ga ni več videti (nad 160 m) | vse kakovosti: samo do 160 m; slika je enaka | `js/world.js` (`grassLook`) |

Pregledano in puščeno: lak avtov in platišča (v gneči na Spa ~9 od 95 ms), megla (~3 ms), voda in prosojne plasti (med najdražjimi snovmi jih ni).

## Prej in potem, NIZKA (ms, merjeno zaporedoma)

| Proga | prej suho / dež | potem suho / dež | najpočasnejše mesto prej → potem | manj |
|---|---|---|---|---|
| pikesg | 309 / 308 | 228 / 226 | 412 → 306 | 26 % |
| pikes | 285 / 283 | 221 / 218 | 348 → 270 | 23 % |
| mapileng | 298 / 275 | 211 / 196 | 320 → 225 | 29 % |
| lombok | 233 / 237 | 142 / 137 | 275 → 159 | 41 % |
| tatev | 218 / 216 | 137 / 130 | 245 → 163 | 39 % |
| batangas | 231 / 234 | 176 / 178 | 267 → 208 | 24 % |
| canaries | 218 / 214 | 145 / 144 | 226 → 157 | 33 % |
| sacalobra | 208 / 181 | 154 / 131 | 226 → 176 | 27 % |
| rastro | 186 / 184 | 128 / 128 | 200 → 138 | 31 % |
| spa | 161 / 166 | 113 / 108 | 208 → 144 | 33 % |
| isuna | 195 / 196 | 148 / 150 | 216 → 176 | 24 % |
| katu | 192 / 161 | 152 / 129 | 203 → 165 | 20 % |
| cusco | 186 / 178 | 136 / 133 | 207 → 150 | 26 % |
| montreal | 152 / 155 | 99 / 99 | 173 → 111 | 36 % |
| chamarel | 176 / 178 | 126 / 125 | 196 → 135 | 29 % |
| tapini | 185 / 181 | 124 / 121 | 198 → 129 | 33 % |
| quezaltepeque | 174 / 174 | 109 / 106 | 187 → 121 | 38 % |
| kotor | 171 / 167 | 113 / 112 | 199 → 121 | 34 % |

Še vedno počasne: **pikesg, pikes, mapileng** (nad 200 ms; njihova lastna tla so pohitrena posebej, spodaj), nato batangas, sacalobra, isuna.

## Pikes, pikesg in mapileng: lastna tla (29. 12. 2026)

Veja `zmogljivost/pikes-mapileng-2912`, nad to in nad videzom 9. Spremenjena je samo NIZKA na teh treh progah.

Stara in nova koda izmenično na istem mestu (NIZKA, suho, 4 mesta, ms; spa v isti seriji 93):

| Proga | prej | potem | hitreje | klici | tisoč oglišč |
|---|---|---|---|---|---|
| pikes | 223 | 167 | 25 % | 135 | 538 |
| pikesg | 234 | 169 | 28 % | 136 | 623 |
| mapileng | 212 | 130 | 39 % | 140 | 529 |

- **Cilj »tako hitro kot spa« ni dosežen**: mapileng je 1,4-krat, pikes in pikesg 1,8-krat počasnejši od spe. Tla na Pikesu ostanejo najdražja (~75 ms); tudi z navadnim materialom tal je bil Pikes na ~108 ms, ko je bila spa na ~88, zato bi bila za cilj potrebna vidna sprememba videza.
- Klici, oglišča in prosojne plasti niso vzrok: najdražja prosojna plast (guma na cesti) stane ~5 ms, druge pod 4 ms.
- `node tools/cas-slike.mjs` (suho / dež, vsaka proga ob svojem času, stroj niha do 20 %): pikes 163 / 152, pikesg 161 / 168, mapileng 145 / 134, spa 91 / 96.

Kaj je cenejše na NIZKI:

- **Tla Pikesa** (`js/world-pikes.js`, `pkNizkaT`, `pkNizkaL`): drobni relief samo do 28–45 m, relief plošč do 70–100 m, drugi pogled na strmino samo, kjer ima težo, senca samo na osončenih pikah.
- **Skale** (`pkNizkaS`): stranica brez teže se ne bere, relief samo blizu. **Makadam** (`pkNizkaG`): relief do 45 m. **Listje** (`plSTex`): senca iz pol manjše slike z enim branjem.
- **Mapileng** (`js/world-mapileng.js`, `krPob`): odeja se bere samo, kjer leži, in z ene strani namesto dveh.
- Teksture tal eno branje na piko; plošče na Pikesu do 4 (z enim so se kamni zlili s tlemi).

Preverjeno: slike prej in potem na 4 mestih na progo, suho in dež, brez vidne razlike; senčilniki na SREDNJI in VISOKI enaki kot prej. Test `tests/browser/tla-nizka.test.mjs`. **Ni preverjeno na pravem telefonu.**

## Mapileng, drugi krog (31. 12. 2026)

Veja `proge/mapileng-hitrost-k1638-3012`, spremenjen samo `krPob` v `js/world-mapileng.js` in samo NIZKA. Stara in nova koda zaporedoma (`tools/cas-slike.mjs --proge=mapileng --det=low --n=3 --profil`, po tri meritve, ms na sliko, programsko risanje):

| | prej | potem |
|---|---|---|
| suho | 152, 152, 159 | 122, 133, 128 |
| dež | 142, 143, 151 | 119, 126, 125 |
| tla / terase / daljni pogled (suho, povprečje) | 54 / 43 / 29 | 44 / 38 / 19 |
| klici, tisoč oglišč | 137, 488 | 137, 488 |

Najdražja so branja tekstur odeje na piko, ne računanje in ne geometrija: z vsemi branji zamenjanimi s konstanto je bila slika ~29 ms hitrejša, brez posameznega branja pa v mejah šuma. Zato na NIZKI:

- najširše zaplate (130–1900 m) se berejo v ogliščih mreže namesto na vsaki piki (telefon, ki v ogliščih ne bere tekstur, jih bere kot prej);
- listje in kamen eno skupno branje, samo do 50–75 m; drobni pesek tal do 70–110 m, dlje njegovo povprečje;
- kar je v megli (nad 90 %), se drobno ne bere; škarpe teras dve branji namesto treh, goli strmi bregovi eno namesto dveh.

Senčilniki na SREDNJI in VISOKI so enaki kot prej. Videz na NIZKI: robovi zaplat so malo drugačni, daljna pobočja bolj gladka. **Ni preverjeno na pravem telefonu.**

**Preneseno na krog 16** (veja `proge/mapileng-hitrost16-k1649-3112`; »prej« je krog 16, isti način merjenja):

| | prej | potem |
|---|---|---|
| suho | 143,5, 141,6, 139,6 | 116,6, 116,0, 120,6 |
| dež | 133,4, 130,9, 129,6 | 107,1, 108,9, 110,9 |
| klici, tisoč oglišč | 131, 432 | 131, 432 |

Dodano za krog 13–16: vzorca apnenca z vrha in s strani se bereta samo tam, kjer se vidita, drobni samo blizu; goli strmi bregovi in plasti imajo skupno branje. Široke plasti daljnega apnenca se še berejo na vsaki piki: v ogliščih so bile videti kot gladke valovite črte. Vsi prevedeni senčilniki na SREDNJI (113) in VISOKI (117) so enaki kot v krogu 16. Na NIZKI so zaplate rdeče zemlje in grmičja na terasah mehkejše in ponekod manjše.

## Potrebe za druge seje (datotek nismo spreminjali)

- `js/world-mapileng.js` (dodatek tal, ~332–390): 6 dodatnih branj na piko tudi tam, kjer je njihova teža 0 (do 14 m od kamere). Preskok s pogojem slike ne spremeni.
- `js/world-pikes.js`, `pkGroundMat` (431–480; tla 21 prog): do 6 branj na piko (dve strmini, relief, sneg). Na NIZKI na Koliju (112 ms) brez reliefa 103, brez drugega branja 104 ms.
- `js/world-pikes.js`, `pkListje`: izrezano listje v prehodu senc; na NIZKI zadošča preprostejša senca.
- Lastna tla tatev, lombok, batangas, isuna, lusail, tuzla, sakhir: isti vzorec (več branj in plasti na piko).
- Skupno rastje: izrezano listje je med petimi najdražjimi snovmi (`ouCut`), brez popravka tu.

## Zatikanje: prvih 20 sekund dirke

Vzroki dolgih slik so odpravljeni posebej: `docs/zatikanje-dirka.md` (29. 12.).

`node tools/telefon-zatikanje.mjs --sek=20` (Pixel 7, CPU ×4, čas brez grafične kartice), nova koda:

| Proga | najdaljša slika (ms) | 95. percentil | slik nad 50 ms | vzrok najdaljše |
|---|---|---|---|---|
| lombok | 252 | 64 | 21 % | čiščenje pomnilnika (149) |
| batangas | 200 | 57 | 12 % | čiščenje pomnilnika (122) |
| katu | 195 | 39 | 0,3 % | čiščenje pomnilnika (134) |
| pikesg | 134 | 32 | 0,1 % | čiščenje pomnilnika (79) |
| spa | 122 | 61 | 14 % | risanje |
| mapileng | 100 | 44 | 2 % | čiščenje pomnilnika (66) |
| sacalobra | 84 | 62 | 17 % | risanje |
| canaries | 79 | 57 | 14 % | risanje |
| tatev | 61 | 46 | 2 % | risanje |
| rastro | 56 | 43 | 1 % | risanje |

- Novih senčilnikov med vožnjo ni na nobeni od desetih prog, nova tekstura samo ena (tatev): ogrevanje pred štartom deluje.
- Najdaljše slike so veliko čiščenje pomnilnika brskalnika po gradnji sveta (znano: `docs/telefon-zatikanje.md`, #1425), ne risanje.
- Popravki procesorja ne obremenijo: isti dan zaporedoma prej → potem 95. percentil lombok 50 → 45, spa 57 → 46 ms, najdaljša slika 232 → 203 in 207 → 78 ms (pri Spi naključje: enkrat s čiščenjem, enkrat brez). Med vožnjami iste proge delež nad 50 ms močno niha (lombok 3–21 %), zato je tabela okvirna.

## Preverjanje

- Pari slik prej in potem na NIZKI (pikesg, spa, mapileng, lombok v dežju): videz enak, razlika samo nekoliko ostrejši rob senc (ograja na Spi, sence avtov). Na SREDNJI in VISOKI ista slika do pike (spa, pikesg, katu, hakone).
- Povezani testi: 34 od 34 brez brskalnika, 52 od 55 brskalniških. Trije padejo z enakim sporočilom tudi na osnovi brez teh sprememb: `world` (mapileng), `atmos` (bathurst, sneg na travnikih), `cesta-povrsina` (Santo Antao, rob).
- Slike z napisi so dobile nazaj ostro branje po teh meritvah; ponovno izmerjeno: lombok 145 / 146, spa 102 / 102 ms, torej brez vidne razlike v času. Po tem so ponovljeni samo testi, povezani s to spremembo (4 od 4, med njimi `red`).
- **Ostrina tal, popravek 29. 12.** CI je v `red.test.mjs` našel različni sliki na Hakoneju (12.325 točk) in Spi (236). Vzrok ni vrstni red risanja: `js/render-ostrina.js` je pregledal teksture samo vsakih 90 sličic, zato je slika, ki je prišla na kartico pozneje, dobila zmanjšano branje z zamudo in tla so enkrat vidno preskočila. Zdaj jo nastavi že v naslednji sličici. Test je sliki obeh vrstnih redov naredil v ločenih klicih in vmesni preskok pripisal vrstnemu redu; zdaj ju naredi v istem trenutku, s kontrolo (isti red dvakrat: 0 točk), prag je isti.
- **Vrstni red na vseh progah, 29. 12.** 73 nezamrznjenih prog (`sola` nima kartice v igri), suho, 2–3 mesta na progo, dva programska izrisovalnika (SwiftShader in Mesa llvmpipe): med vrstnima redoma največ 9 od 192.000 točk (prag testa 19), klici in trikotniki enaki. Pregledano na Batangasu: posamične točke na stiku ceste in tal z enako globino; nobenega predmeta ni treba izvzeti. Na startu Tuzle in Zandvoorta se slika spreminja tudi pri istem redu, ker ugaša plamen iz izpuhov. Čas po popravku: spa 100, lombok 141 ms, kot prej. Prave grafične kartice nismo preverili.
- **Mehkejši robovi senc, 29. 12., ni prevzeto.** Rob sence na NIZKI je s 4 branji nekoliko bolj stopničast (na računalniku s polnimi sencami; preproste sence telefona tega filtra ne uporabljajo). Poskus z 9 branji (rob širok dve polji karte): spa 91 → 101, lombok 118 → 130, hakone 66 → 75 ms, torej 10–13 % počasneje; s prejšnjimi 16 branji 117, 149 in 90 ms. Na posnetkih se 4 in 9 branj komaj ločita, zato ostanejo 4.
