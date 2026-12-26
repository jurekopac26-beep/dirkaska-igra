# Preleti v meniju: kamera 1 in kamera 2 vseh prog

Popis za izbiro proge (»Izberi progo«), po naročilu uporabnika 26. 12. 2026: »naredi da imajo vse proge prelete kamera1 in kamera2 … vsi preleti
kamera2 narejeni na vseh progah iz enake visine«. Drugo so preleti pred dirko (`def.fly`), ti so prestavljeni na 2.0.

- **Kamera 1** je zemljevid od zgoraj, po katerem teče točka (`assets/maps/wide-<id>.webp`, `isle-<id>.webp`, vrstica v `js/routes.js`).
- **Kamera 2** je video iz zraka, ki sledi točki (`assets/maps/fly-<id>.webm` in `.webp`, `fly` v `js/routes.js`).
- Proga brez slike kamere pokaže svojo maketo.
- Obe kameri sta ena vožnja: točka na zemljevidu je ob istem času na istem mestu kot v videu. Kadar je zemljevid že narejen po novi trasi, video pa
  še kaže staro (v popisu »stara«), teče točka po zemljevidu sama, z isto hitrostjo 326 m/s (`flySame` v `js/menu.js`); ob novem videu se uskladita sami.

## Zakaj je bil »krog« nekje manjši in nekje večji

Osem prog je imelo v `maketa-menija/orodja/flyovers.json` svojo višino, razdaljo in hitrost kamere (Ujarrás 85 m, Aguascalientes in El Jem 115 m,
Sosnova 130 m, Monaco 140 m, Suzuka 190 m, Ouninpohja 270 m, Vršič 330 m). Točka je bila v svetu povsod enako široka (90 m), zato je bila na sliki
tem večja, čim bliže je bila kamera. Popravljeno je dvoje: kamera je ena za vse proge (`maketa-menija/orodja/kamera.json`), točka pa se riše tako, da
je na vsaki sliki vsake proge enako velika (`dot`, delež višine slike).

## Kako se preleti izrišejo

En ukaz, ki po prekinitvi nadaljuje, kjer je ostal:

```
node maketa-menija/orodja/preleti.mjs          # kar manjka, ima drugo kamero ali kaže staro progo
node maketa-menija/orodja/preleti.mjs --vse    # nov krog: vse proge znova (po koncu krogov grafike)
node maketa-menija/orodja/preleti.mjs --kaj    # samo pove, kaj bi izrisal in koliko časa
```

Proga je »stara«, kadar se njena dolžina ali potek ceste od tistega v igri kjer koli razlikuje za več kot 30 m (tudi en sam prestavljen ovinek pri
enaki dolžini). Z novim zemljevidom ukaz obnovi še njegovo lego na krogli menija (`top.fit` v `js/intro-data.js`).

Tudi krog `--vse` se po prekinitvi nadaljuje z istim ukazom: nov krog se začne šele, ko je prejšnji končan (zamrznjene proge, ki čakajo na
uporabnikovo dovoljenje, ga ne ustavijo). Kroga obeh kamer se štejeta ločeno: `--vse --samo 1` nariše vse zemljevide, videov ne. Izbrane
proge na novo nariše `<proge> --znova`. Cel krog obeh kamer za vseh 78 prog je pri 263 m približno 190 minut in 107 MB videov.
Prvič (v novem vsebniku) pride zraven še okolica prog iz odprtih podatkov: približno 23 minut (4 proge hkrati, okoli minute na progo). Na disku potrebuje celoten postopek
približno 0,9 GB. Okolico lahko pripraviš vnaprej z `--vse --teren`.

Vsak izris zapiše v `maketa-menija/orodja/posneto.json`: kamero, dolžino proge, število sličic, čas in velikost datoteke. Datoteke zamrznjenih
testnih prog (`tests/golden/testne-proge.json`) gredo v igro samo po izrecni prošnji uporabnika (`--zamrznjene <id>`).

Višina kamere je merjena od zglajene ceste. Kjer bi bil hrib v njeni poti, se kamera dvigne nadenj in nato spusti nazaj. Pri 263 m se to zgodi na desetih od 78 prog, na delu poti in za
največ toliko metrov: Porto Moniz 73, Katu-Jaryk 94, Sa Calobra 96, Hakone 67, Killar 134, Tatev 61, Mapileng 25, Ella 18, Santo Antão 33, Bâlea 36. Drugod je višina povsod enaka.
Nižja skupna kamera ima takih prog več, ker je hrib prej v njeni poti: pri 200 m jih je 14 (Porto Moniz 105, Katu-Jaryk 112, Sa Calobra 114, Hakone 68, Killar 66, Tatev 76, Mapileng 40, Ella 32,
Santo Antão 66, Bâlea 41, Kanaba 21, Tapini 19, Caracoles 13, Canaries 9), pri 150 m pa 20 (še Isuna 29, Kudowa 13, Llogara 6, Tianmen 119, Ngorongoro 3, Dadès 18). Tudi zato je najbolj enaka 263 m.

Novi preleti ne bodo do pike enaki sedanjim: svetovi prog so se od zadnjega izrisa spremenili (gozdovi, hiše, reke). Primerjava ene sličice vseh 78 prog s sedanjimi videi (26. 12. 2026)
je pokazala sedem napak orodja, ki so popravljene: megla, namenjena kameri za avtom (Tapini, Ella, Ujarrás, Chamarel, Killar, Spa), oblaki v ploščah (Pikes), zima namesto poletja
(Kågeröd, Silkeborg), okolica, ki ni stala na tleh (Tianmen), bele luknje v tleh (Santo Antão), redek pas gozda med svetom igre in okolico (Kågeröd) in poletno zelena okolica zasneženega Kolija.

## Kaj še čaka

Na uporabnikov odgovor čakata kartici 709 (skupna višina kamere 2) in 710 (šest zamrznjenih testnih prog). Do takrat celih videov ne izrisujemo.
Po ena sličica nove kamere 2 (263 m, sredina proge) za vseh 78 prog je na veji `slike/preleti-enaki-2612`, mapa `vse-proge/`; 26. 12. so bile pregledane vse.

1. **Višina.** Izbrano vpiši v `maketa-menija/orodja/kamera.json` (`up`/`back`/`ahead`: A 263/411/206, B 200/313/157, C 150/234/117; hitrost ostane 326,
   ker je ista kot v `js/menu.js`) in poženi ukaz brez dodatkov. Pri 263 m nariše 14 videov (manjkajo, imajo svojo kamero ali kažejo staro progo), pri nižji
   višini vse. Videi, ki ostanejo stari, imajo točko do približno 10 pik večjo ali manjšo, dokler se ne izrišejo znova.
2. **Zamrznjene testne proge.** `tests/testne-proge.test.js` zavrne nove datoteke za `sogeri` in `rio` ter zamenjane videe za `monaco`, `suzuka`, `ouninpohja`
   in `vrsic`. Šele po izrecnem »da« uporabnika: v `js/menu-data.js` dodaj `wideMaps` (`sogeri` 300, `rio` 240) in `routeMaps` (`sogeri` »Laloki Gorge«, »Sogeri
   Plateau«, `alt` 293 in 410; `rio` `base` 5), poženi ukaz z `--zamrznjene <id,id>`, nato varovalo z `--dovoli` za vsako dovoljeno progo.
3. **Po izrisu.** Izprazni sezname `WAITS` v `tests/preleti-menija.test.js` (`dot` = število videov s staro točko), poženi `preleti.mjs --popis`, `node tools/menu-lens.js`, `node tools/stamp.js
   --check` in povezane teste.
4. **Po koncu krogov grafike** (okoli 4. 1. 2027): `node maketa-menija/orodja/preleti.mjs --vse`, za dovoljene zamrznjene proge še `--zamrznjene <id,id>`.
   Potem imajo vsi videi isto kamero in enako veliko točko, vsi seznami `WAITS` so prazni in `dot` je 0.

Najdeno ob strani in ni spremenjeno: v `js/geo.js` je Krásna Hôrka 8,2 km stran od prave lege (48.652166, 20.511742; v datoteki proge 48.670543,
20.619917); `alt` v `routeMaps` se ne ujema z igro pri progah `krasnahorka` (450/283, v igri 622/469), `killar` (2454/2466, v igri 2402/2412) in `tapini`
(637/537, v igri 606/515), zato meni pri njih kaže napačni višini starta in cilja.

## Popis

»Nastavitev« je višina/razdalja nazaj/pogled naprej v metrih. »Višina« in »Razdalja« (do točke) sta pri starih posnetkih izmerjeni iz velikosti točke
na sliki (mediana okoli 48 sličic), pri novih sta enaki nastavitvi. »Točka« je polmer sija v slikovnih pikah pri višini slike 432.

<!-- popis:začetek -->
Prog v meniju: **78**. Kamero 1 jih ima **76**, kamero 2 **70**. Za izris (manjka, svoja kamera, stara proga ali nov krog): **20**. S točko po starem (velikost odvisna od razdalje): 70.

| Proga | `id` | Dolžina | Kamera 1 | Kamera 2 | Nastavitev | Višina | Razdalja | Hitrost | Točka | Prej (26. 12. 2026) | Opomba |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Aguascalientes, Mehika | `aguascalientes` | 1,3 km | da | da | 115/175/90 | 117 m | 211 m | 130 m/s | 138 px | 115/175/90, 130 m/s, 138 px | video ima svojo kamero |
| Bâlea, Romunija | `balea` | 3,5 km | da | da | 263/411/206 | 244 m | 447 m | 326 m/s | 65 px | 263/411/206, 326 m/s, 65 px |  |
| Batangas, Filipini | `batangas` | 3,6 km | da | da | 263/411/206 | 262 m | 480 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Bathurst, Avstralija | `bathurst` | 6,2 km | da | da | 263/411/206 | 262 m | 480 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Biķernieki, Latvija | `bikernieki` | 3,7 km | da | da | 263/411/206 | 241 m | 440 m | 326 m/s | 66 px | 263/411/206, 326 m/s, 66 px |  |
| Buriram, Tajska | `buriram` | 4,5 km | da | da | 263/411/206 | 276 m | 505 m | 326 m/s | 58 px | 263/411/206, 326 m/s, 58 px |  |
| Canaries, Sveta Lucija | `canaries` | 5,0 km | da | da | 263/411/206 | 258 m | 472 m | 326 m/s | 62 px | 263/411/206, 326 m/s, 62 px |  |
| Los Caracoles, Čile | `caracoles` | 10,8 km | da | da | 263/411/206 | 289 m | 528 m | 326 m/s | 55 px | 263/411/206, 326 m/s, 55 px | video ima svojo kamero |
| Chamarel, Mavricij | `chamarel` | 5,0 km | da | da | 263/411/206 | 254 m | 465 m | 326 m/s | 63 px | 263/411/206, 326 m/s, 63 px |  |
| Chapman's Peak, Južna Afrika | `chapman` | 4,7 km | da | da | 263/411/206 | 262 m | 480 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Cusco, Peru | `cusco` | 2,9 km | da | da | 263/411/206 | 260 m | 476 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Dadès, Maroko | `dades` | 3,2 km | da | **ne** |  |  |  |  |  | brez obeh kamer | zamrznjena (`pending`); nima videa |
| El Jem, Tunizija | `eljem` | 4,5 km | da | stara (1,5 km) | 115/175/90 | 134 m | 241 m | 130 m/s | 121 px | 115/175/90, 130 m/s, 121 px, 1,5 km | video ima svojo kamero |
| Ella, Šrilanka | `ella` | 4,0 km | da | da | 263/411/206 | 269 m | 492 m | 326 m/s | 59 px | 263/411/206, 326 m/s, 59 px |  |
| Envalira, Andora | `envalira` | 0,7 km | da | da | 263/411/206 | 263 m | 481 m | 326 m/s | 60 px | 263/411/206, 326 m/s, 60 px | kamera je skupna: iste sličice, narisane z njo, imajo enako merilo (1,00); rumeni sij se na snegu izgubi, zato ga je samodejna meritev sprva odrezala pri 32 px |
| Ghoufi, Alžirija | `ghoufi` | 2,8 km | da | da | 263/411/206 | 286 m | 523 m | 326 m/s | 56 px | 263/411/206, 326 m/s, 56 px | daljša proga z obema kamerama čaka na veji `popravek/ghoufi-zemljevid` |
| Gudauri, Gruzija | `gudauri` | 4,8 km | da | da | 263/411/206 | 284 m | 519 m | 326 m/s | 56 px | 263/411/206, 326 m/s, 56 px |  |
| Džebel Hafit, Združeni arabski emirati | `hafit` | 4,8 km | da | **ne** |  |  |  |  |  | brez obeh kamer | zamrznjena (`pending`); nima videa |
| Hakone, Japonska | `hakone` | 26,7 km | da | da | 263/411/206 | 242 m | 444 m | 326 m/s | 66 px | 263/411/206, 326 m/s, 66 px |  |
| Hiva, Uzbekistan | `hiva` | 3,0 km | da | da | 263/411/206 | 281 m | 514 m | 326 m/s | 57 px | 263/411/206, 326 m/s, 57 px |  |
| Isalo, Madagaskar | `isalo` | 2,5 km | da | da | 263/411/206 | 308 m | 564 m | 326 m/s | 52 px | 263/411/206, 326 m/s, 52 px | daljša proga (4,8 km) z obema kamerama čaka na veji `popravek/isalo-meni` |
| Isuna, Butan | `isuna` | 4,1 km | da | da | 263/411/206 | 286 m | 523 m | 326 m/s | 56 px | 263/411/206, 326 m/s, 56 px |  |
| Izoard, Francija | `izoard` | 4,9 km | da | da | 263/411/206 | 269 m | 492 m | 326 m/s | 59 px | 263/411/206, 326 m/s, 59 px |  |
| Kågeröd, Švedska | `kagerod` | 2,1 km | da | da | 263/411/206 | 262 m | 480 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Kanaba, Uganda | `kanaba` | 5,0 km | da | da | 263/411/206 | 256 m | 469 m | 326 m/s | 62 px | 263/411/206, 326 m/s, 62 px |  |
| Katu-Jaryk, Rusija | `katu` | 4,7 km | da | da | 263/411/206 | 269 m | 492 m | 326 m/s | 59 px | 263/411/206, 326 m/s, 59 px |  |
| Kildare, Irska | `kildare` | 1,1 km | da | da | 263/411/206 | 279 m | 510 m | 326 m/s | 57 px | 263/411/206, 326 m/s, 57 px |  |
| Killar, Indija | `killar` | 4,4 km | da | stara (4,4 km) | 263/411/206 | 258 m | 472 m | 326 m/s | 62 px | 263/411/206, 326 m/s, 62 px, 4,4 km | video kaže staro progo (4,4 km) |
| Koli, Finska | `koli` | 3,9 km | da | da | 263/411/206 | 248 m | 454 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px |  |
| Koror, Palau | `koror` | 3,8 km | da | da | 263/411/206 | 239 m | 437 m | 326 m/s | 67 px | 263/411/206, 326 m/s, 67 px |  |
| Kotor, Črna gora | `kotor` | 5,0 km | da | da | 263/411/206 | 267 m | 488 m | 326 m/s | 60 px | 263/411/206, 326 m/s, 60 px |  |
| Krásna Hôrka, Slovaška | `krasnahorka` | 3,4 km | da | da | 263/411/206 | 260 m | 476 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Kudowa-Zdrój, Poljska | `kudowa` | 7,5 km | da | **ne** |  |  |  |  |  | brez obeh kamer | zamrznjena (`pending`); nima videa |
| Livorno, Italija | `livorno` | 19,1 km | da | da | 263/411/206 | 230 m | 421 m | 326 m/s | 69 px | 263/411/206, 326 m/s, 69 px |  |
| Llogara, Albanija | `llogara` | 7,5 km | da | da | 263/411/206 | 244 m | 447 m | 326 m/s | 65 px | 263/411/206, 326 m/s, 65 px |  |
| Lombok, Indonezija | `lombok` | 4,3 km | da | da | 263/411/206 | 297 m | 543 m | 326 m/s | 54 px | 263/411/206, 326 m/s, 54 px |  |
| London, Anglija | `london` | 6,6 km | da | **ne** |  |  |  |  |  | brez obeh kamer | nima videa |
| Luanda, Angola | `luanda` | 4,3 km | da | da | 263/411/206 | 269 m | 492 m | 326 m/s | 59 px | 263/411/206, 326 m/s, 59 px |  |
| Lusail, Katar | `lusail` | 5,4 km | da | da | 263/411/206 | 289 m | 528 m | 326 m/s | 55 px | 263/411/206, 326 m/s, 55 px |  |
| Mã Pí Lèng, Vietnam | `mapileng` | 3,0 km | da | stara (1,0 km) | 263/411/206 | 260 m | 476 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px, 1,0 km | video kaže staro progo (1,0 km) |
| Medeu, Kazahstan | `medeu` | 5,0 km | da | da | 263/411/206 | 250 m | 457 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px |  |
| Mombasa, Kenija | `mombasa` | 3,4 km | da | da | 263/411/206 | 248 m | 454 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px |  |
| Monte Carlo, Monako | `monaco` | 3,3 km | da | da | 140/220/110 | 199 m | 365 m | 165 m/s | 80 px | 140/220/110, 165 m/s, 80 px | zamrznjena (`test`); video ima svojo kamero |
| Montréal, Kanada | `montreal` | 4,4 km | da | da | 263/411/206 | 248 m | 454 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px |  |
| Ngorongoro, Tanzanija | `ngorongoro` | 3,0 km | da | da | 263/411/206 | 239 m | 437 m | 326 m/s | 67 px | 263/411/206, 326 m/s, 67 px |  |
| Nürburg, Nemčija | `nring` | 20,7 km | da | da | 263/411/206 | 248 m | 454 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px |  |
| Ouninpohja, Finska | `ouninpohja` | 9,7 km | da | da | 270/420/210 | 257 m | 469 m | 380 m/s | 62 px | 270/420/210, 380 m/s, 62 px | zamrznjena (`test`); video ima svojo kamero |
| Pembrey, Wales | `pembrey` | 2,3 km | da | da | 263/411/206 | 274 m | 501 m | 326 m/s | 58 px | 263/411/206, 326 m/s, 58 px |  |
| Pikes Peak, ZDA | `pikes` | 6,1 km | da | da | 263/411/206 | 281 m | 514 m | 326 m/s | 57 px | 263/411/206, 326 m/s, 57 px |  |
| Portobelo, Panama | `portobelo` | 3,9 km | da | da | 263/411/206 | 244 m | 447 m | 326 m/s | 65 px | 263/411/206, 326 m/s, 65 px |  |
| Porto Moniz, Portugalska | `portomoniz` | 4,0 km | da | da | 263/411/206 | 274 m | 501 m | 326 m/s | 58 px | 263/411/206, 326 m/s, 58 px |  |
| Quezaltepeque, Salvador | `quezaltepeque` | 3,2 km | da | da | 263/411/206 | 276 m | 505 m | 326 m/s | 58 px | 263/411/206, 326 m/s, 58 px |  |
| Rio do Rastro, Brazilija | `rastro` | 4,2 km | da | da | 263/411/206 | 258 m | 472 m | 326 m/s | 62 px | 263/411/206, 326 m/s, 62 px |  |
| Štajerska, Avstrija | `rbring` | 4,3 km | da | da | 263/411/206 | 262 m | 480 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Rio de Janeiro, Brazilija | `rio` | 4,9 km | **ne** | **ne** |  |  |  |  |  | brez obeh kamer | zamrznjena (`test`); nima videa |
| Termas de Río Hondo, Argentina | `riohondo` | 4,8 km | da | da | 263/411/206 | 289 m | 528 m | 326 m/s | 55 px | 263/411/206, 326 m/s, 55 px |  |
| Sa Calobra, Španija | `sacalobra` | 4,9 km | da | da | 263/411/206 | 233 m | 427 m | 326 m/s | 68 px | 263/411/206, 326 m/s, 68 px |  |
| Sakhir, Bahrajn | `sakhir` | 5,4 km | da | da | 263/411/206 | 294 m | 538 m | 326 m/s | 54 px | 263/411/206, 326 m/s, 54 px |  |
| Santo Antão, Zelenortski otoki | `santoantao` | 5,0 km | da | da | 263/411/206 | 267 m | 488 m | 326 m/s | 60 px | 263/411/206, 326 m/s, 60 px |  |
| Savusavu, Fidži | `savusavu` | 3,3 km | da | stara (2,5 km) | 263/411/206 | 250 m | 457 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px, 2,5 km | video kaže staro progo (2,5 km) |
| Seul, Južna Koreja | `seoul` | 3,0 km | da | da | 263/411/206 | 258 m | 472 m | 326 m/s | 62 px | 263/411/206, 326 m/s, 62 px |  |
| Sepang, Malezija | `sepang` | 5,5 km | da | da | 263/411/206 | 284 m | 519 m | 326 m/s | 56 px | 263/411/206, 326 m/s, 56 px |  |
| Silkeborg, Danska | `silkeborg` | 2,3 km | da | da | 263/411/206 | 267 m | 488 m | 326 m/s | 60 px | 263/411/206, 326 m/s, 60 px |  |
| Šipka, Bolgarija | `sipka` | 4,8 km | da | **ne** |  |  |  |  |  | brez obeh kamer | nima videa |
| Sogeri, Papua Nova Gvineja | `sogeri` | 2,0 km | **ne** | **ne** |  |  |  |  |  | brez obeh kamer | zamrznjena (`test`); nima videa |
| Sosnová, Češka | `sosnova` | 1,7 km | da | da | 130/200/100 | 124 m | 225 m | 150 m/s | 129 px | 130/200/100, 150 m/s, 129 px | video ima svojo kamero |
| Spa, Belgija | `spa` | 7,0 km | da | da | 263/411/206 | 248 m | 454 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px |  |
| Suzuka, Japonska | `suzuka` | 5,8 km | da | da | 190/300/150 | 216 m | 398 m | 230 m/s | 73 px | 190/300/150, 230 m/s, 73 px | zamrznjena (`test`); video ima svojo kamero |
| Tapini, Papua Nova Gvineja | `tapini` | 1,0 km | da | da | 263/411/206 | 260 m | 476 m | 326 m/s | 61 px | 263/411/206, 326 m/s, 61 px |  |
| Tatev, Armenija | `tatev` | 7,2 km | da | da | 263/411/206 | 297 m | 543 m | 326 m/s | 54 px | 263/411/206, 326 m/s, 54 px |  |
| Tianmen, Kitajska | `tianmen` | 4,2 km | da | da | 263/411/206 | 269 m | 492 m | 326 m/s | 59 px | 263/411/206, 326 m/s, 59 px |  |
| Trebević, Bosna in Hercegovina | `trebevic` | 4,3 km | da | da | 263/411/206 | 250 m | 457 m | 326 m/s | 64 px | 263/411/206, 326 m/s, 64 px |  |
| Tuzla, Turčija | `tuzla` | 5,3 km | da | da | 263/411/206 | 318 m | 581 m | 326 m/s | 50 px | 263/411/206, 326 m/s, 50 px |  |
| Ujarrás, Kostarika | `ujarras` | 3,5 km | da | stara (0,7 km) | 85/130/66 | 81 m | 146 m | 80 m/s | 199 px | 85/130/66, 80 m/s, 199 px, 0,7 km | video ima svojo kamero |
| Vaoala, Samoa | `vaoala` | 1,9 km | da | da | 263/411/206 | 252 m | 461 m | 326 m/s | 63 px | 263/411/206, 326 m/s, 63 px | daljša proga (3,3 km) z obema kamerama čaka na veji `popravek/vaoala-zemljevid-zvok` |
| Vršič, Slovenija | `vrsic` | 12,3 km | da | da | 330/520/260 | 339 m | 625 m | 400 m/s | 47 px | 330/520/260, 400 m/s, 47 px | zamrznjena (`test`); video ima svojo kamero |
| Zandvoort, Nizozemska | `zandvoort` | 4,3 km | da | da | 263/411/206 | 279 m | 510 m | 326 m/s | 57 px | 263/411/206, 326 m/s, 57 px |  |
| Zürich, Švica | `zurich` | 7,0 km | da | **ne** |  |  |  |  |  | brez obeh kamer | nima videa |
<!-- popis:konec -->
