# Pikes Peak, ZDA (kronometer, dirka)

[← Vse proge](../../README.md#proge) · proga `pikes` (`js/tracks/pikes.js`); različica na makadamu `pikesg`

Kronometer: vzpon od starta (2862 m) do vrha (4301 m) proti uri, brez nasprotnikov. Na poti so kontrolne točke CP1–CP4 z vmesnimi časi. Po cilju se osebni rekord in lestvica najboljših 10 časov shranita v brskalnik na tej napravi. Pred vožnjo lahko avto nadgradiš (motor, gume, zavore, aerodinamika); nadgradnje veljajo na vseh progah. Proga je sorazmerno skrajšana na ~6,2 km (prava je 19,99 km), višine na zaslonu so prave. Table pred ovinki na zaslonu so enake kot na drugih progah. Nad cesto ni dronov ne TV helikopterja, po zraku ne pada listje.

- **Kronometer** je prvi način proge: rekordi, duhovi, lestvice razredov, medalje, legenda in komentatorjevi stavki vzpona so isti kot prej (shranjeni pod istim ključem). Od 23. 12. 2026 se rekordi štejejo na novo (`recId: 'pikes2'`), ker je cesta dobila višinski profil po javnem modelu višin.
- **Dirka**: 21 tekmecev (v meniju *Opponents* od 0 do največ 28: za ciljem na vrhu je le ~85 m ceste; `maxRivals`), en vzpon do vrha (izbira v *Circuit race* pod *Open roads*; asfalt ali makadam). Dirka se začne z letečim startom (kolona, glej »Leteči start«); pod štartno črto je le ~40 m ceste, zato se tvoj avto do črte pripelje počasneje. Brez letečega starta (spletna dirka) 22 avtov stoji v vrstah po štiri, 6,6 m narazen (`Race._gridWide`). Za ciljem je do konca ceste le ~100 m, zato so mesta, kamor po cilju zapelje vsak avto, bližje skupaj (od 38 m za črto, izmenično levo in desno, za vseh 22 avtov do konca ceste; pri 22 avtih v dveh vrstah na vsaki strani, zunanja ob asfaltu, zmagovalec na najbolj oddaljenem mestu, da nihče ne pelje mimo parkiranih avtov). Rekordi dirke so ločeni od kronometra (`pikes-race@cs`), komentator ima za dirko svoje stavke. Kvalifikacij ni (odprta cesta), v dirki s prijateljem Pikes Peaka ni.
- **Vir poti in višin**: postavitev (`points`) je ročno narisana, pomanjšana različica (~6,2 km) resnične ceste. Višine (`PIKES_H`, ~440 m vzpona) so iz višinskega modela Copernicus DEM GLO-30 vzdolž črte ceste iz OpenStreetMap (prek Overture Maps): vsak meter proge ima naklon resnične ceste na istem deležu poti (blag začetek pri Crystal Reservoir, strma sredina, spust na grebenu za Devil's Playground, strm konec), postopek in viri v [pikes-profil.md](pikes-profil.md). Resnične številke (19,99 km, 156 ovinkov, start na 2862 m, vrh na 4301 m) so splošno znana zemljepisna dejstva.
- **Rastje**: skupni gozd po višinskih pasovih (`js/world-pikes.js`); v najnižjem pasu, ~180–700 m za startom, posamični rumeni bori (ponderosa) na suhih južnih in zahodnih pobočjih, isti kot na makadamski različici (`js/world-pikesg.js`, odločitev 6. 12.; raziskava in viri v `docs/proge/pikesg.md`, »Kraj«).
- **Barve tal** (realizem, paket G, odločitev 9. 12. 2026): tla v odtenkih Sentinel-2 po pasovih ESA WorldCover in Copernicus DEM, ista kot na makadamski različici (`PKS2` v `js/world-pikes.js`): pod gozdno mejo sivo rjava namesto zelene, v tundri sivo rjava namesto rdečkaste, proti vrhu granit; na asfaltu je od 1. 1. 2027 čez to junijska zelena (»Bolj zelena tla«); raziskava v `docs/proge/pikesg.md`, »Realizem: barve tal«; slike `docs/slike/realizem/pikes-pred.webp`, `pikes-po.webp`.
- **Ime ovinka pod vrhom**: zadnji ovinek pred ciljem se imenuje »Ovinek pod vrhom« (angl. *Summit Bend*); prej ime iz tekmovanja. OSM (3. 12. 2026) ovinku imena ne daje; vse lasnice zadnjega kilometra ceste so 240–370 m od vrha *Pikes Peak* (OSM `node/358945053`), zato opisno ime po njem (Matejeva odločitev 3. 12., P118).

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js pikes`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 6,7 m od roba): izletna cona je.
- **Izletna cona** (izmerjeno 2. 12. 2026, ponovno `node tools/izletna-cona.js pikes`: 0 %, povprečno 6,7 m; merilo v `docs/proge-po-drzavah.md`, »Izletna cona«): pregrade do 3 m od roba asfalta ni nikjer, **0 %** dolžine dirke (6,1 km), na obeh straneh tudi 0 %; pravilo je izpolnjeno. V igri (meja, ob kateri se avto ustavi, `T.bl`/`T.br` manj polovica širine asfalta, cesta 14 m, na vsakih 5 m) je pas ob asfaltu najmanj 3,5 m, povprečno 6,3 m levo in 7,1 m desno. Na 84 % dolžine je na ožji strani 3,5–4 m, na 16 % je širši, do ~11,5 m; po kilometrih ima na obeh straneh nad 4 m 27 % prvega in 21 % drugega kilometra, najmanj lasnice „W“ in greben (3–5 km: 5–8 %). Ker sta pot in višine ročno narisani (ne iz OpenStreetMap), je meritev v igri glavna. Prava cesta (Pikes Peak Highway v OpenStreetMap, asfalt, 19,99 km od starta pri Crystal Creek Reservoir do vrha; širina ~7 m, ker OpenStreetMap nima podatka): nobena stavba, zid ali ograja ni do 3 m od roba; najbližja je stavba pri Glen Cove (~19 m), na vrhu stavbe ob parkirišču (~32 m in več). Jeklenih ograj in pečin OpenStreetMap ob tej cesti nima vrisanih, zato je to spodnja meja; jeklena ograja ob resnični gorski cesti po merilu proge ne izloči. Edini most na cesti je pod startom, predorov ni.

## Popis po odsekih 200 m in ocene (23. 12. 2026)

Popis levo in desno do 60 m po OSM, Copernicus DEM GLO-30, ESA WorldCover in karti višin krošenj: komentar 7974746780 na #1627. Dirka v igri meri 6117,6 m, v resnici 19.990 m (1 m igre ≈ 3,27 m ceste). **Preslikava**: predmeti po skupnih krajih (Halfway, Glen Cove, Devil's Playground, Boulder Park), popis, teren in gozd po deležu poti; zato je predmet v igri lahko do ~280 m drugje kot v popisu. Enotna preslikava še ni potrjena.

Ocene 1–5 je dala seja sama po popisu in slikah s kamero za avtom na 31 mestih (neodvisnega pregleda še ni). »Cesta« so asfalt, črte in ustja, ne os in širina. Kjer sta dve številki, je prva pred popravki 23. 12. Stavbe stojijo samo pri Halfway, Glen Cove, Devil's Playground in na vrhu ter so štete med predmete.

| m igre | cesta | predmeti | rastje in tla | teren | zakaj ne vsaj 4 |
|---|---|---|---|---|---|
| 0–200 | 4 | 2 → 3 | 4 | 2 | teren obrnjen na eni strani; Catamount Road in tri parkirišča desno ne gredo: prostor zaseda dirkaška oprema |
| 200–400 | 4 | 3 | 4 | 3 | teren za 32 m previsok ali prenizek pri 60 m; zbiralnik in odcep Crystal Creek: odločitev 2 |
| 400–600 | 4 | 2 → 3 | 4 | 2 | teren obrnjen na obeh straneh; dva odcepa levo, v OSM je tik ob cesti samo 334C |
| 600–800 | 4 | 4 | 4 | 2 | teren obrnjen na eni strani |
| 800–1000 | 4 | 4 | 4 | 2 | teren obrnjen na eni strani |
| 1000–1200 | 4 | 4 | 4 | 2 | teren obrnjen na eni strani |
| 1200–1400 | 4 | 4 | 4 | 3 | teren za 31/29 m previsok ali prenizek pri 60 m |
| 1400–1600 | 4 | 4 | 4 | 2 | teren obrnjen na obeh straneh |
| 1600–1800 | 4 | 3 → 4 | 3 | 3 | teren za 17 m previsok ali prenizek pri 60 m; gozd se konča prezgodaj |
| 1800–2000 | 4 | 4 | 3 | 2 | teren obrnjen na obeh straneh; gozd se konča prezgodaj; žičnica odstranjena 23. 12. (v OSM je ni), jasa in tabla 24. 12. (gozd po OSM) |
| 2000–2200 | 4 | 4 | 4 | 4 | – |
| 2200–2400 | 4 | 3 → 4 | 4 | 2 | teren obrnjen na obeh straneh |
| 2400–2600 | 4 | 4 | 4 | 2 | teren obrnjen na eni strani |
| 2600–2800 | 4 | 4 | 3 | 2 | teren obrnjen na obeh straneh; gozd se konča prezgodaj |
| 2800–3000 | 4 | 3 | 2 | 3 | teren za 26 m previsok ali prenizek pri 60 m; gozd se konča prezgodaj; veliko parkirišče Glen Cove je v OSM desno; desno je ograja in pade 4–14 m |
| 3000–3200 | 4 | 3 → 4 | 2 | 4 | gozd se konča prezgodaj |
| 3200–3400 | 4 | 3 | 3 | 2 | teren obrnjen na obeh straneh; gozd se konča prezgodaj; melišča kot ploskve manjkajo |
| 3400–3600 | 4 | 3 | 4 | 2 | teren obrnjen na eni strani; potok Cove Creek: v OSM ga ni, neznano |
| 3600–3800 | 4 | 3 → 4 | 4 | 2 | teren obrnjen na obeh straneh |
| 3800–4000 | 4 | 4 | 4 | 3 | teren za 32 m previsok ali prenizek pri 60 m |
| 4000–4200 | 4 | 2 → 4 | 4 | 2 | teren obrnjen na eni strani |
| 4200–4400 | 4 | 2 → 4 | 4 | 2 | teren obrnjen na eni strani |
| 4400–4600 | 4 | 3 → 4 | 4 | 2 | teren obrnjen na eni strani |
| 4600–4800 | 4 | 3 → 4 | 4 | 4 | – |
| 4800–5000 | 4 | 3 → 4 | 4 | 3 | teren za 19/16 m previsok ali prenizek pri 60 m |
| 5000–5200 | 4 | 3 → 4 | 4 | 3 | teren za 22/28 m previsok ali prenizek pri 60 m; ribnika ni, teren je prestrm |
| 5200–5400 | 4 | 3 → 4 | 4 | 3 | teren za 18 m previsok ali prenizek pri 60 m; parkirišča Boulder Park ni, ni ravnine |
| 5400–5600 | 4 | 3 → 4 | 4 | 4 | – |
| 5600–5800 | 4 | 3 → 4 | 4 | 2 | teren obrnjen na obeh straneh |
| 5800–6000 | 4 | 4 | 4 | 2 | teren obrnjen na eni strani |
| 6000–6118 | 4 | 4 | 4 | 2 | teren obrnjen na eni strani; center za obiskovalce je od 24. 12. desno kot v OSM |

Česar v tej veji nismo popravljali:

- **Teren ob cesti** čaka odločitev uporabnika (d12-pikes-teren).
- **Gozd od ~2600 do ~3300** je delo odprtega #1581.
- **Melišča** (po krajih d ~2791, 2951, 3072, 3217 in 3423): preizkušene ploskve na slikah niso bile videti kot melišče, zato jih v kodi ni.
- **Vprašanja**: zbiralnik pri 205, enotna preslikava; potok pri 3564 v OSM ni zapisan, zato je njegov izvor neznan; odločeno A, 24. 12.: potok, prepust in tabla ostanejo (žičnica pri 1959 je odstranjena, glej spodaj).

Popravki in slike: [pikes-osm.md](pikes-osm.md).

## Tretja faza (23. 12. 2026, veja `dodelava/pikes-faza-3`)

Izvedene so izbire uporabnika s strani Odločitve (kartice 318–320); velja za `pikes` in `pikesg` (skupni svet `js/world-pikes.js`).

- **318, Glen Cove, desno parkirišče: še ni dodano.** Izbrano je bilo »dodamo, ko je teren urejen«. Teren ob cesti še ni urejen (#2102 je odprt osnutek in `js/world-pikes.js` ne spreminja; desno pri 2600–2700 m teren pade 4–14 m), zato parkirišče čaka nanj.
- **319, žičnica pri 1959 m: odstranjena** (postaji, stebri, vrv, sedeži, stojalo in hišica); heliport pri Glen Cove ostane nespremenjen. Jasa žičnice ostane (isti izključitveni krogi v istem vrstnem redu in istih 38 naključnih števil), zato gozd, skale in vse drugo ob progi stoji, kjer je stalo. Obledela tabla ob serpentini ostane. Komentator stebrov in trase žičnice ne omenja več (`js/tracks/pikes.js`, `js/tracks/pikesg.js`).
- **320, rob snega: mehkejši in nepravilen.** Prehod je trikrat širši (pas šuma ±0,12 namesto ±0,04) in rob premikata dva dodatna šuma (9 m in 60 m). Razporeda snega konec junija ni v nobenem viru, zato je oblika roba **ocena**. Količina snega, izmerjena kot vsota deleža snega v 9209 točkah 8–60 m ob cesti nad mejo snega: 2905 prej, 2938 zdaj (+1,1 %); točk v prehodnem pasu 1569 prej, 2757 zdaj.
- **Rob trka in naklon ceste se nista spremenila** (spremenjeni so samo okrasni predmeti in barva tal), zato meritev pred/po ni. Risanje: žičnica je odpadla, novega ni nič, torej manj klicev in oglišč kot prej.
- **Golden**: potrebna sta `pikes` in `pikesg` (samo `golden.yml`, v tej veji ni osvežen).
- **Odprto vprašanje** (ni odločeno): ali ostaneta obledela tabla ob serpentini in jasa nekdanje žičnice.

Slike s kamero za avtom, prej in potem:

| | prej | potem |
|---|---|---|
| 1940 m, žičnica | ![prej](../slike/pikes-faza-3/zicnica-1940m-pred.webp) | ![potem](../slike/pikes-faza-3/zicnica-1940m-po.webp) |
| 5200 m, sneg | ![prej](../slike/pikes-faza-3/sneg-5200m-pred.webp) | ![potem](../slike/pikes-faza-3/sneg-5200m-po.webp) |
| 5900 m, sneg | ![prej](../slike/pikes-faza-3/sneg-5900m-pred.webp) | ![potem](../slike/pikes-faza-3/sneg-5900m-po.webp) |

## Demo posodobitev (24. 12. 2026, veja `proge/pikes-demo-2412`)

Proga je ena od štirih za brezplačno različico, zato je bila vsa prevožena še enkrat s kamero za avtom: posnetek na 50 m (123 mest) podnevi, na 100 m v dežju, ponoči in na telefonu, pogled nazaj na 150 m in prelet proge (18 sličic). Cesta, črte, bankine, ograje, zidovi, zbiralnik, heliport, vrh in dan dirke so brez lukenj, lebdenja in predmetov na cesti. Fizika vožnje, os, višina in širina ceste ter lega roba trka so nespremenjeni; snov ograje na robu je na nekaj mestih druga, glej »Ograje in teren«.

Popravljeno (`js/world-pikes.js`):

- **Snežni zameti ob cesti nad 3900 m** (`pkSnow`): bili so sivi (hrbet 0,86/0,90/0,99, umazana stran 0,60) in so se s kamero za avtom brali kot betonski nosilci na tleh. Zdaj so beli z modrikasto senco (hrbet 0,93/0,95/1,01, stran ob cesti 0,86) in zadnji prerez se izteče v tla, namesto da se konča z ravnim čelom. Število kosov, mesta, klici risanja in oglišča so enaki (isti tok naključnih števil). Vir za videz: plužni zameti ob gorski cesti konec junija so star, uležan sneg, svetlejši od granitnega grušča; natančne barve ni v nobenem viru, zato je odtenek **ocena**.
- **Reševalni vozili** (ob progi na obeh različicah in pri Glen Cove na asfaltu): rdeči križ na strehi je zamenjan z dvema rdečima progama. Rdeči križ je zaščiten znak.
- **Transparenta navijačev**: »PIKES 2026« je zdaj »PIKES PEAK«, »KING OF THE HILL« je »TO THE TOP!« (brez namiga na prireditev in njen naziv).

Meritev risanja, kamera za avtom, 123 mest na 50 m, suho: prej največ 154 klicev in 498 tisoč oglišč (oboje pri 3200 m), povprečno 109 in 320 tisoč; potem enako. Dež največ 142 in 458 tisoč, noč 156 in 487 tisoč, telefon 124 in 401 tisoč, pogled nazaj 157 in 539 tisoč, prelet 133 in 514 tisoč.

| | prej | potem |
|---|---|---|
| 5200 m, zameti | ![prej](../slike/pikes-demo-2412/zameti-5200m-pred.webp) | ![potem](../slike/pikes-demo-2412/zameti-5200m-po.webp) |
| 5500 m, zameti | ![prej](../slike/pikes-demo-2412/zameti-5500m-pred.webp) | ![potem](../slike/pikes-demo-2412/zameti-5500m-po.webp) |

### Teren ob cesti po javnem višinskem modelu

Odločitev (tabla #2098, 24. 12.): teren ob cesti po javnem višinskem modelu, cesta in vožnja ostaneta enaki. Velja za asfalt in makadam (`js/world-pikes.js` je skupen).

- **Vir**: os ceste iz OSM (© OpenStreetMap contributors, ODbL), višine Copernicus DEM GLO-30. `tools/pikes/teren.py` vzame zadnjih 19.990 m ceste pod vrhom, na 205 postajah prebere višino tal 20, 40, 70, 110, 180 in 300 m levo in desno od osi ter zapiše razliko do ceste (tabela `PKDEM`). Vzdolž proge se prenese po deležu poti, kot višinski profil; prečne razdalje so v resničnih metrih.
- **V igri**: `pkPrep` iz tabele naredi mrežo `P.ts` (koliko so tla ob cesti nad ali pod trendom ceste), `pkFar` jo prišteje trendu `P.th`. Stari ročni člen (vzhodno pobočje pada, zahodno raste) je odstranjen. Znotraj pregrad in na prvem metru za njimi `pkFar` ne sodeluje, zato so os, višina, širina, bankine in trki nespremenjeni.
- **Meritev** (`tools/pikes/teren-igra.mjs`, srednja višina tal 30 in 60 m od osi na vsakih 200 m, primerjava z modelom): napačno obrnjenih strani (v resnici pobočje navzgor, v igri navzdol ali obratno) prej 22 od 62, potem 6 od 62; srednja razlika pri 60 m prej 19,6 m, potem 8,1 m. Na 50 m: prej 99 od 246, potem 35 od 246. Makadam: enako, 6 od 62 in 8,1 m.
- **Kar ostane**: vseh 6 preostalih obrnjenih strani (2600 L, 3200 D, 3400 L, 5200 D, 5600 L in D) leži ob sosednjem kraku lastne ceste igre. Lasnice so v igri drugje kot v resnici (dirka je 3,27-krat krajša), zato tam višino tal določa cesta igre in resničnega prereza ni mogoče upoštevati brez spremembe osi.
- **Posledice**: potok Cove Creek (3568 m) teče po novi vpadnici; šotori, vozila in zastavice ob progi so prerazporejeni, ker je njihova postavitev odvisna od tal. Klici risanja in oglišča (telefon, `tests/browser/perf.test.mjs`): asfalt povprečno 134 / največ 170 klicev in 384 / 483 tisoč oglišč (prej 133 / 168 in 372 / 462), makadam 131 / 144 in 457 / 524 tisoč (prej 130 / 141 in 437 / 515); meja 300 klicev in 900 tisoč oglišč. Golden slike in `perf.json` za obe progi se spremenijo; posodobi jih Združevanje.

| Mesto | Prej | Potem |
|---|---|---|
| 600 m, gozd | ![prej](../slike/pikes-demo-2412/teren-pikes-600m-pred.webp) | ![potem](../slike/pikes-demo-2412/teren-pikes-600m-po.webp) |
| 3590 m, Cove Creek | ![prej](../slike/pikes-demo-2412/teren-pikes-3590m-pred.webp) | ![potem](../slike/pikes-demo-2412/teren-pikes-3590m-po.webp) |
| 3900 m, nad gozdno mejo | ![prej](../slike/pikes-demo-2412/teren-pikes-3900m-pred.webp) | ![potem](../slike/pikes-demo-2412/teren-pikes-3900m-po.webp) |
| 5900 m, pod vrhom | ![prej](../slike/pikes-demo-2412/teren-pikes-5900m-pred.webp) | ![potem](../slike/pikes-demo-2412/teren-pikes-5900m-po.webp) |
| makadam, 1700 m | ![prej](../slike/pikes-demo-2412/teren-pikesg-1700m-pred.webp) | ![potem](../slike/pikes-demo-2412/teren-pikesg-1700m-po.webp) |

Kar resničnemu kraju še manjka in v tej veji ni spremenjeno:

- **Desno parkirišče pri Glen Cove** (kartica 318): izvedeno na asfaltu, glej »Cela proga proti virom«.
- **Center za obiskovalce na vrhu**: na asfaltu prestavljen na desno, glej »Vrh po OSM«; na makadamu ostane levo.
- **Melišča**: izvedena na asfaltu kot tla iz lomljene skale, glej »Cela proga proti virom«.
- **Gozdna meja po meritvah** je v odprtem #1581, ki ga v osnovi te veje ni.
- **Golden**: zaradi barve zametov in napisov je potreben `pikes` in `pikesg` (svet je skupen); samo `golden.yml`.

Dodano 24. 12. po prvem pregledu:

- **Napisi na makadamu** (`pikesg`): table s kraticami radijske postaje in izmišljenih lokalov so zamenjane s splošnimi (»HOT COFFEE«, »TV«, »LIVE«, »SATELLITE«, »RESULTS · CLASS A«).
- **Slika v meniju** (`assets/tracks/pikes.webp`, `pikes-rain.webp`) je narejena na novo iz sedanje igre (sivkast granit, tundra, zaplate snega). Po združitvi #1581 jo je treba ponoviti zaradi gozdne meje.
- **Redkejša množica** med Glen Cove in The W's (2700–3450 m), odločitev uporabnika 24. 12. (možnost B: redkeje, gledalci v skupinah; samo asfalt, makadam ostane, kot je): vsak drugi tabor brez šotora, zastave in avta, približno polovica gledalcev v pasu izostane, osebje ostane. Parametra `?pkredko=1` ni več. Štetje v igri (teren po višinskem modelu): v pasu 127 gledalcev (pred odločitvijo in pred terenom 186), vseh na asfaltu 642 po 1. krogu (prej 685), na makadamu 428 (prej 438); po 2. krogu (skupine ob cilju, jasa pri 1959 m) na asfaltu 663, na makadamu 428. Teren po modelu je sam odprl več prostora nad cesto na grebenu (3700–4450 m, desno) in ob lasnici pri 4842 m; tam je gostota vrst zmanjšana (0,3 → 0,1 in 0,6 → 0,42), da gledalcev ni več kot prej. Kjer vrsta gledalcev izostane, se lahko pojavi skala ali izgine kos njihove ograje. Golden seznam gledalcev posodobi Združevanje prek `golden.yml`.

| | A, sedanje | B, redkeje |
|---|---|---|
| 3050 m | ![A](../slike/pikes-demo-2412/mnozica-3050m-a-sedanje.webp) | ![B](../slike/pikes-demo-2412/mnozica-3050m-b-redkeje.webp) |
| 3200 m | ![A](../slike/pikes-demo-2412/mnozica-3200m-a-sedanje.webp) | ![B](../slike/pikes-demo-2412/mnozica-3200m-b-redkeje.webp) |

### Neodvisni ogled, točke 1–5 (24. 12. 2026)

Samo videz, samo asfaltna proga (stikalo `PK_REDKO` v `js/world-pikes.js`); makadamska proga podnevi enaka (razlika slik pri 2700 in 3300 m: 0 %).

| Točka | Prej → potem | Slika |
|---|---|---|
| 1. Skoraj črna pobočja v senci (3250–3300 m levo, 2550 m desno, 2850 m) | Senčna stran pobočij dobi ob močnem soncu dopolnilno svetlobo neba (jakost 2,0, topel odtenek); dež in noč nespremenjena. Slika v meniju je narejena na novo. | `docs/slike/pikes-demo-2412/ogled-1-pobocje-3300m-prej-potem.webp` |
| 2. Reševalno vozilo na rjavem kvadru (3050 m) | Vozila iščejo ravno mesto v ±60, 90, 150, 220 m (razlika višin do 0,25 m). Nova mesta: 664, 1948, 2936, 4406, 5360 m od starta; razlika višin 0,12–0,23 m (prej do 0,97 m). | `ogled-2-vozilo-3050m-prej-2936m-potem.webp` |
| 3. Megla 2700–3000 m čez asfalt | Megle ni do 9 m od osi, polna šele pri 30 m; prosojnost 0,36/0,44 → 0,20/0,24; barva svetlejša; ponoči ×0,3. | `ogled-3-megla-2700m-prej-potem.webp` |
| 4. Podvojena tabla z imenom ceste na startu | Tabla na strehi vhodne postaje s stebričkoma je odstranjena, ostane napis na čelu nadstreška. | `ogled-4-start-prej-potem.webp` |
| 5. Svetli poševni trakovi (3250–4950 m) | Prašni delci: velikost 4–8 → 2,2–4,2, prosojnost 0,3 → 0,13; ponoči svetlost ×0,12, ob mraku ×0,7. | v slikah točk 1 in 3 |

Ni spremenjeno: »črn madež« desno pri 3050 m so sence skal čez cesto; »vrste bež kock čez cesto« za startom v pogledu kamere za avtom nismo našli. Nočna zatemnitev prašnih delcev je samo na asfaltni progi; makadamska je enaka podnevi in ponoči (razlika slik 0 %). Meritev na telefonu (844×390): `pikes` 134 klicev risanja (največ 170), 389 tisoč oglišč (največ 486 tisoč); `pikesg` 131 (143), 458 tisoč (524 tisoč); meje iz `tests/golden/perf.json` so izpolnjene. Golden posnetke je treba obnoviti prek `golden.yml`.

### Noč: malo več lunine svetlobe (odločitev uporabnika 24. 12., `pikes-noc` B)

Samo asfaltna proga `pikes`, za stikalom proge v `js/render.js` (nastavitev noči): svetloba neba 0,55 → 0,8, luna 0,2 → 0,4, odsev tal `0x06080b` → `0x0e1420`. Drevesa in tla pod gozdno mejo so ponoči vidna, tundra nad njo se loči od asfalta. Meritev razlike slik ponoči: `pikes` 300 m 12,6 %, 1500 m 14,6 %, 3000 m 2,5 %, 3300 m 37,8 %; `pikesg` 300, 3000, 3300, 4200 m 0 %; Spa 1500 m 0 %; `pikes` podnevi 0 %. Slike prej/potem (kamera za avtom): `docs/slike/pikes-demo-2412/noc-B-izvedeno-300m-prej-potem.webp`, `…-1500m-…`, `…-3000m-…`.

Vprašanji za uporabnika, obe odločeni: potok pri 3564 m (odločeno A, 24. 12.: potok, prepust in tabla ostanejo); **noč 0–3900 m** (odločeno B in izvedeno, glej zgoraj; prvotno vprašanje:) (drevesa in tla so skoraj nevidna): A = zdaj, B = malo več lunine svetlobe (v prototipu: svetloba neba 0,55 → 0,8, luna 0,2 → 0,4, odsev tal svetlejši), slike `docs/slike/pikes-demo-2412/noc-300m-A.webp` / `-B.webp`, `noc-1500m-…`, `noc-3000m-…` (kamera za avtom).

### Cela proga proti virom (24. 12. 2026)

Samo videz in samo asfaltna proga (`pikes`, stikalo `PK_REDKO`); makadam, Chapman in Vršič so po slikah enaki osnovi 13a5634c4 (0 %). Mere so metri po startu; `shot.mjs --m` jim prišteje 40. Proga je 3,27-krat krajša od resnične ceste, zato so mesta iz OSM prenesena po deležu poti in so lahko zamaknjena.

Od najbolj do najmanj vidne razlike:

| # | Razlika | Vir | Stanje |
|---|---|---|---|
| 1 | Ravne enobarvne ploskve zemlje, trave in grušča na tleh | opazovanje v igri | odstranjene; iste odtenke ima zdaj material tal |
| 2 | Nad gozdno mejo gola prst namesto lomljene skale (od 3256 m do vrha) | OSM, pot 418797484, `natural=scree` | tla iz lomljenih kamnov v dveh velikostih po poligonu iz OSM, ob cesti pas prsti |
| 3 | Sneg na soncu ožgan v čisto belo (4300–6100 m) | opazovanje v igri; obseg snega konec junija je **ocena** | sneg na soncu ima spet obliko in sence; dež in noč ohranita prejšnjo belino |
| 4 | Zameti ob cesti kot betonski nosilci, gladke zaplate za skalami | **ocena**, vira za obliko ni | nižji in svetlejši zameti, nazobčan rob zaplat; v 2. krogu tanki ostanki snega, ki se na koncih stopijo v tla |
| 5 | Glen Cove brez desnega parkirišča | OSM, asfaltno parkirišče 2799–2849 m, 9 m od ceste | zgrajeno 2828–2872 m, dva uvoza, črte, parkirani avti |
| 6 | Center za obiskovalce na vrhu stoji levo, v OSM 57 m desno | OSM | prestavljen na asfaltu skupaj s postajo, progo železnice in parkiriščem, glej »Vrh po OSM«; v 2. krogu kamnite stene in okna z okvirji |
| 7 | Rjav oglat stožec pri 3500 m desno | v virih ga ni | odstranjen |
| 8 | Potok s prepustom in tablo pri 3564 m | v OSM ga ni (Glen Cove Creek teče levo med 1692 in 2381 m) | odločeno A, 24. 12.: potok, prepust in tabla ostanejo |
| 9 | Obledela tabla in jasa žičnice pri 1959 m | v OSM ju ni | odstranjeni v 2. krogu, tam je gozd (B) |
| 10 | Miljniki 8, 9, 12 in 13 na napačnih mestih | OSM, `highway=milestone` | 581, 1094, 2531 in 2892 m; 10 in 11 enakomerno vmes, 14–19 kot prej |
| 11 | Veliko zastav, šotorov in avtodomov med 3000 in 3400 m | dan dirke, ni v OSM | ni spremenjeno |

Kamera za avtom, levo prej (b2b4d7b06), desno potem:

| Mesto | Suho |
|---|---|
| 2855 m, Glen Cove | ![suho](../slike/pikes-demo-2412/realizem-2855m-prej-potem.webp) |
| 3400 m, začetek melišča | ![suho](../slike/pikes-demo-2412/realizem-3400m-prej-potem.webp) |
| 3800 m, melišče | ![suho](../slike/pikes-demo-2412/realizem-3800m-prej-potem.webp) |
| 4500 m, melišče in sneg | ![suho](../slike/pikes-demo-2412/realizem-4500m-prej-potem.webp) |
| 5200 m, sneg | ![suho](../slike/pikes-demo-2412/realizem-5200m-prej-potem.webp) |
| 5500 m, lasnica | ![suho](../slike/pikes-demo-2412/realizem-5500m-prej-potem.webp) |
| 5900 m, pod vrhom | ![suho](../slike/pikes-demo-2412/realizem-5900m-prej-potem.webp) |
| 6060 m, vrh | ![suho](../slike/pikes-demo-2412/realizem-6060m-prej-potem.webp) |

| Mesto | Dež | Noč |
|---|---|---|
| 2855 m | ![dež](../slike/pikes-demo-2412/realizem-2855m-dez-prej-potem.webp) | ![noč](../slike/pikes-demo-2412/realizem-2855m-noc-prej-potem.webp) |
| 3500 m | ![dež](../slike/pikes-demo-2412/realizem-3500m-dez-prej-potem.webp) | ![noč](../slike/pikes-demo-2412/realizem-3500m-noc-prej-potem.webp) |
| 5900 m | ![dež](../slike/pikes-demo-2412/realizem-5900m-dez-prej-potem.webp) | ![noč](../slike/pikes-demo-2412/realizem-5900m-noc-prej-potem.webp) |

**Vprašanji** (potok: čaka uporabnika, v igri je A; jasa: v 2. krogu izvedena B):

1. Potok pri 3564 m, ki ga v OSM ni. A: potok, prepust in tabla ostanejo. B: suho melišče. **Odločeno A (uporabnik, 24. 12.).**
2. Tabla in jasa žičnice pri 1959 m, ki ju v OSM ni. A: ostaneta. B: gozd. Razlika je majhna, tabla se s kamero za avtom na teh mestih ne vidi. Predlog: B.

| | A, sedanje | B |
|---|---|---|
| potok 3565 m | ![A](../slike/pikes-demo-2412/potok-3565m-A.webp) | ![B](../slike/pikes-demo-2412/potok-3565m-B.webp) |
| potok 3585 m | ![A](../slike/pikes-demo-2412/potok-3585m-A.webp) | ![B](../slike/pikes-demo-2412/potok-3585m-B.webp) |
| jasa 1920 m | ![A](../slike/pikes-demo-2412/jasa-1920m-A.webp) | ![B](../slike/pikes-demo-2412/jasa-1920m-B.webp) |
| jasa 1950 m | ![A](../slike/pikes-demo-2412/jasa-1950m-A.webp) | ![B](../slike/pikes-demo-2412/jasa-1950m-B.webp) |

Meritev (telefon, `perf.test.mjs`): 128 klicev risanja (največ 165) in 374 tisoč oglišč (največ 473 tisoč), prej 134 (170) in 389 (486).

Ni preverjeno: fotografije z licenco (Wikimedia Commons je zavrnil poizvedbe, HTTP 429), zato barve in oblika skal, snega in zametov niso primerjane s sliko kraja; igranje na pravem telefonu. Golden za `pikes` je treba obnoviti prek `golden.yml`.

#### Pripombe pregleda: oblak, jutranji sneg, slika v meniju (24. 12. 2026)
Samo videz in samo `pikes`; `pikesg`, `chapman` in `vrsic` so na slikah enaki osnovi 13a5634c4 (0 % spremenjenih pikslov). Na slikah je levo stanje 973f7d467, desno potem.
- **Oblak čez cesto (4010–4520 m)** je bil ponoči in v dežju enako bel kot podnevi. Zdaj dobi svetlobo trenutka (ista barva kot snežinke), v dežju je še 22 % temnejši. Podnevi je praktično nespremenjen. Slike: `docs/slike/pikes-demo-2412/oblak-4200m-dez-prej-potem.webp`, `oblak-4200m-noc-prej-potem.webp`.
- **Sneg pri 4950 m zjutraj** je bil povsem bel; zdaj ima teksturo in sence. Slika: `sneg-4950m-jutro-prej-potem.webp`.
- **Slika v meniju**: temna lisa z ostrim robom je bila ta oblak, ki ga maketa nariše kot temno ploskev. V maketi je izpuščen (`hide` v `maketa-menija/orodja/proge.json`), sliki `pikes.webp` in `pikes-rain.webp` sta izrisani znova. Slika: `meni-prej-potem.webp`.

### Ograje in teren (24. 12. 2026)

Teren po višinskem modelu je ob cesti ponekod višji kot prej. Pravilo, ki riše ograjo nad prepadom, je zato ponekod ograjo opustilo, črta trka pa je ostala. Ograje so spet narisane povsod, kjer so bile, na asfaltu in na makadamu (418 vzorcev po 2 m na 21 mestih, večinoma desno). Izjema sta uvoza na novo parkirišče Glen Cove.

`js/data/ograje.js` pove, iz česa je rob na posameznem mestu, in se ustvari iz narisane scene (`tools/trki/barkind.mjs`). Razlike do stanja pred tem terenom; mere so metri po osi od začetka podatkov proge (vzorec na 2 m):

| Kaj | Kje | Zakaj |
|---|---|---|
| nič → jeklena ograja, 210 vzorcev, obe cesti | levo 478–508, 1024–1042, 1205–1235, 3794–3905, 5894–6065; desno 3529–3564, 3959–3973 | po višinskem modelu je tam ob cesti prepad, zato pravilo ograjo doda; ista ograja je tudi narisana |
| jeklena ograja → nič, 8 vzorcev, samo asfalt | desno 2881–2887, 2913–2919 | uvoza na parkirišče Glen Cove (OSM) |

Slika (prej, potem): [ograja desno pri 5900 m](../slike/pikes-demo-2412/ograja-5900m-prej-potem.webp).

Lega roba trka je povsod ista. Spremeni se samo snov, ki jo ob trku upoštevata odziv in zvok.

**Podrtljivi količki**: na obeh cestah jih je 33 manj (vseh podrtljivih predmetov je 332, prej 365; na `main` pred prenovo 350). Splošno pravilo jih ne postavi tja, kjer stoji ograja, ta pa je na teh mestih spet narisana. Drugi predmeti so ostali na istem mestu.

### Ograje v teren (24. 12. 2026)

Odločitev uporabnika za vse proge: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v hrib.« Zato na 31 odsekih (4526 m: levo 1930 m, desno 2596 m; asfalt in makadam enako) ni več ne ograje ne nevidne stene. V 1. krogu je bilo odsekov 25 (1662 m), samo tam, kjer je stala ograja; v 2. krogu je proč še nevidna stena tam, kjer ograje ni bilo. Merilo: teren do 31 m za ograjo nikjer ne pade za več kot 1 m in je pri 31 m več kot 1,5 m višji. Kjer je za ograjo prepad ali strmina, ograja ostane; isto merilo velja za zunanje strani ostrih ovinkov.

Mere so metri od starta (vzorci od začetka podatkov proge so za 40 m večji):

| Stran | Odstranjene ograje, asfalt | Še na makadamu |
|---|---|---|
| levo | 1524–1536, 1994–2006, 2634–2646, 2716–2728, 4296–4302, 4542–4554, 4658–4670, 4976–5030, 5310–5322, 5390–5402, 5768–5780, 6032–6072 | 1494–1536, 1962–2006, 2634–2674, 2692–2728, 4542–4670, 5310–5324, 5356–5402, 5728–5780 |
| desno | 104–142, 286–308, 338–394, 526–538, 602–614, 880–896, 1134–1150, 1328–1374, 1770–1774, 2160–2182, 2228–2480, 2960–2972, 3710–3734, 5110–5208, 5878–5978 | 526–614, 2950–2972, 5876–5978 |

- **Kako**: `def.hillAt` v `js/tracks/pikes.js` našteje odseke, `node tools/pikes-hribi.mjs` iz narisanega terena obeh cest zapiše `def.hills` (`--check`, `--stats`). Skupna koda trkov, črta trka, os in višine so nespremenjene. Avto zapelje do 0,4–4,0 m čez nekdanjo črto ograje in se mehko ustavi; meja je tam, kjer se začne strmina ali stoji kaj trdnega.
- **Umaknjeno z brežin**: penaste stene, lovilne mreže, vreče z balastom, plastične pregrade in stožci; drogovi za sneg, smreke in gledalci so malo dlje od ceste.
- **Preverjeno**: `tests/pikes.test.js` zapelje v vsako brežino na dveh mestih (10, 20, 30 m/s; 10°, 30°, 60°; 1116 voženj): nobenega udarca ali škode, nikjer pod terenom, nikjer obtičal. `tests/browser/world.test.mjs` primerja `def.hills` s terenom in pregleda, da na brežini ni ograje.
- **Nevidna stena proč** (metri od starta; konci odsekov so mehki, zato je prvih in zadnjih 8 m meja še pri črti): levo 1494–1724, 1962–2016, 2044–2110, 2370–2490, 2598–2676, 2692–2738, 2828–2882, 3250–3410, 3880–3918, 4044–4136, 4294–4834, 4976–5086, 5300–5336, 5354–5448, 5480–5542, 5728–5786, 6032–6110; desno 32–162, 268–312, 334–748, 878–1040, 1132–1228, 1326–1508, 1512–1548, 1768–1924, 2158–2680, 2932–3166, 3710–3860, 5108–5354, 5600–5732, 5874–5978.
- **Stena je ostala, čeprav se teren dviga** (približno 0,7 km): levo 2016–2044, 2110–2154, 2548–2598, 2738–2828, 2882–2922, 3918–3954, 4136–4192, 5204–5300, 5448–5480, 6110–6148; desno od −30 do 32, 250–268, 1924–1958, 3960–4036. Tam tik za črto stojijo table, stebri, gledalci ali skale ali pa je takoj za njo jarek, zato bi se avto ustavil že na črti. Ob prepadu stena ostane povsod.
- **Mehko ustavljanje skoraj na črti**: levo 2692–2720 in 4484–4508 manj kot 0,3 m čez črto, desno 3046–3068 največ 0,35 m; brez udarca.

Slika (prej, potem): [desno pri 520 m, levo pri 4560 m](../slike/pikes-demo-2412/ograje-v-teren-prej-potem.webp).

### Brez nevidne ograje (31. 12. 2026, veja `proge/pikes-ograja-K1713-3112`)

Odločitev uporabnika (pri Isuni): nevidne ograje ne sme biti tam, kjer je v resnici ni; avto, ki zapelje predaleč s ceste, se vrne na progo. Velja za asfalt in makadam. Ta razdelek nadomešča povedi »Ob prepadu stena ostane povsod« in »Stena je ostala, čeprav se teren dviga« zgoraj.

- **Viri**: v OSM ob vsej cesti (60 m levo in desno) ni nobenega `barrier=guard_rail`, `fence` ali `wall`, samo štirje `retaining_wall` ob pregradi in vstopu. Manjkajoč vpis ne dokazuje, da ograje v resnici ni, zato vse narisane ograje ostanejo in so trde.
- **Odprto** (prej nevidna stena brez ograje, zunaj brežin iz `def.hills`): asfalt 3,12 km levo in 1,72 km desno, skupaj 4,84 km; makadam 2,84 in 1,33 km, skupaj 4,17 km.
- **Trdo ostane** samo narisano (`def.rock`, zapiše ga `node tools/pikes-ovire.mjs`, `--check` preveri): jeklene ograje, penaste stene in lovilne mreže pred gledalci. Asfalt 1575 m levo in 2392,5 m desno, makadam 1527,5 in 2387,5 m.
- **Vozila in stavbe** (popravek po neodvisnem pregledu): vsa narisana vozila, stranišča, koče, zaprti šotori in hiše do 17,5 m od roba ceste so trdi z vseh strani (`def.pillars`, okrogli stebrički po tlorisu; isto orodje jih prebere iz narisanega sveta, ničesar ne doda). Asfalt 101 (751 stebričkov), makadam 158 (1188). V 3240 zapeljevanjih s ceste je avto prej peljal skoznje 13-krat (asfalt) in 64-krat (makadam), zdaj nikoli. Mize, nadstreški, table, zasloni in bale niso trdi.
- **Vračanje** (`def.unfenced: [11.5, 0.3, 1, 0.6]`): sredina avta več kot 11,5 m od roba asfalta (zunanji rob najširših odstavnih mest) 0,3 s pomeni vrnitev na cesto na istem mestu, v smeri vožnje, brez škode. Na brežinah še naprej velja mehka meja. Znotraj serpentine se avto vrne takoj, ko bi mu bil drugi krak čez 0,6 m bližji: brez tega bi preskočil do 90 m naprej in 9 m više.
- **Teren za robom**: pri 11 m od osi je najnižji 0,4 m pod cesto. Dlje od 15 m pade za več kot 3 m samo na 54 m ceste, najbolj desno 164–266 m ob zbiralniku (do 5,9 m). Avto zunaj ceste ostane na višini ceste, zato tam za hip lebdi, levo 2883–2929 m in desno 1925–1969 m pa za hip zaide v brežino. Padcev čez rob ni. Tako ostane tudi ob zbiralniku desno od 182,5 do 250 m: avto se vrne šele 11,5 m od roba (odločitev uporabnika 31. 12. 2026 zvečer).
- **Predmeti ob cesti**: table, količki, skale in gledalci za robom avta ne ustavijo, razen podrtljivih predmetov, ki se podrejo kot prej.
- **Preverjeno**: `tests/pikes.test.js` zapelje s ceste na vsakih 40 m, levo in desno, pri treh hitrostih in kotih (912 voženj na vsaki cesti).

### Vrh po OSM (24. 12. 2026)

Samo asfalt (`pikes`); makadam ima vrh v prejšnji postavitvi. Mere so metri od ciljne črte naprej in levo ali desno od smeri ceste na cilju.

- **Center za obiskovalce** (pot 449246543) stoji desno, sredina 82 m za ciljem, pročelje 24 m od osi. Model meri okoli 51 × 18 m s teraso, v OSM je obris okoli 76 × 49 m: večji bi segal čez rob ploščadi.
- **Postaja zobate železnice in tira** (pot 1013894005): na robu vrha 158 m za ciljem, 20 m levo. Proga gre po tirih iz OSM za centrom in po vzhodnem pobočju navzdol.
- **Parkirišče** (pot 1449906435) je levo, 34–58 m za ciljem, dve vrsti avtov. V OSM je zanka večja (8–132 m).
- **Časomerilni stolp** je levo; vira za njegovo lego ni.
- **Napis nad cesto pri 6060 m** je bil »GLEN COVE«, zdaj je »SUMMIT«. Glen Cove je pri okoli 2850 m.

Slike (prej, potem): [6112 m](../slike/pikes-demo-2412/vrh-osm-6112m-prej-potem.webp), [v slabem vremenu](../slike/pikes-demo-2412/vrh-osm-6112m-dez-prej-potem.webp), [ponoči](../slike/pikes-demo-2412/vrh-osm-6112m-noc-prej-potem.webp), [vrh od zgoraj](../slike/pikes-demo-2412/vrh-osm-zrak-prej-potem.webp).

## Drugi krog videza (24. 12. 2026, veja `proge/pikes-demo-2-2412`)

Os, višina in širina ceste, fizika vožnje, narisane ograje in vsi podrtljivi predmeti so enaki kot po 1. krogu (primerjan seznam vseh 332). Pri trkih je novo samo, da ob hribih ni več nevidne stene (»Ograje v teren« zgoraj). Popravki videza veljajo za asfalt (`pikes`), hribi in tabla na vrhu za obe cesti.

- **Gozd pri 1959 m**: jase in table v OSM ni, zato je tam gozd.
- **Drevesa** do 15 m od ceste imajo veje in krošnje iz šopov, dlje so preprostejša. Tla v gozdu: iglice, suha trava, zelene in svetle lise.
- **Sneg**: nasipi in zameti (4950–5900 m) so v snovi tal, z mehkim, raztrganim robom; nad okoli 335 m višine v igri leži star sneg tudi na nekaterih skalah.
- **Skale** blizu ceste so lomljene, s ploskvami različnih tonov. Od okoli 5370 m do vrha nekatere stojijo drugje kot prej, ker se umaknejo gledalcem.
- **Rob asfalta** prehaja v tla brez ostrega rjavega traku. Luž in ledu, ki so bili videti kot nalepke (4820–5500 m), ni več.
- **Pešpot** pri 4200 in 4500 m je iz snovi tal, z mehkim robom in drobnim kamenjem.
- **Gledalci na vrhu** stojijo v manjših skupinah ob zadnjih okoli 100 m. Po tem krogu jih je bilo 663 (po 1. krogu 642), na makadamu 428; sedanje število je v tretjem krogu spodaj.
- **Tabla »PIKES PEAK SUMMIT« za ciljem** (obe cesti): plošča je obrnjena stran od sonca, zato črk ni bilo mogoče brati; zdaj je svetlejša in črke so večje. Na makadamu sta stranišči stali pred njo, zdaj stojita za njo. Slika (prej, potem; zgoraj makadam, spodaj asfalt): [vrh](../slike/pikes-demo-2-2412/tabla-vrh-prej-potem.webp).
- **Noč**: na stavbi na vrhu sveti samo steklo, stolp ima okna z okvirji.
- **Stranski cesti** pri 310 m in levo za ciljem: gladek rob parkirišča, siv asfalt kot na glavni cesti (prej moder), avti stojijo na asfaltu, na ustju ne raste trava. Na nagnjenem parkirišču za ciljem avta ni več. Slika (prej, potem): [za ciljem](../slike/pikes-demo-2-2412/stranska-cesta-za-ciljem-prej-potem.webp).

**Vir**: lega jase, pešpoti in vrha je iz OSM. Barve, oblika snega, skal in dreves ter razporeditev gledalcev so ocena, ne meritev: odprtih fotografij ni bilo mogoče pregledati (strežnik jih ni dal).

**Znano, ni popravljeno**: zaplate megle pri 4200 m (odpravljeno v tretjem krogu). Potok pri 3564 m: odločeno A, 24. 12.: potok, prepust in tabla ostanejo.

**Meritve** (`tests/browser/perf.test.mjs`): največ 164 klicev risanja in 519 tisoč oglišč na sličico na asfaltu, 144 in 522 tisoč na makadamu (meja testa 528 tisoč). Chapman in Vršič (1000, 2500 m) sta na slikah enaka stanju pred 1. krogom. `pikesg` se razlikuje pri 2700 m (3,25 % slike: ograje pod hribom ni več, grmi in skale so malo premaknjeni) in pri 5900 m (1,13 %). Prstna odtisa `pikes` in `pikesg` v `world.test.mjs` sta do novega goldna rdeča.

Slike (prej = 1. krog pri 5b883a01e, potem): suho [150 m](../slike/pikes-demo-2-2412/150m-prej-potem.webp), [900 m](../slike/pikes-demo-2-2412/900m-prej-potem.webp), [2000 m](../slike/pikes-demo-2-2412/2000m-prej-potem.webp), [2550 m](../slike/pikes-demo-2-2412/2550m-prej-potem.webp), [4200 m](../slike/pikes-demo-2-2412/4200m-prej-potem.webp), [4500 m](../slike/pikes-demo-2-2412/4500m-prej-potem.webp), [5250 m](../slike/pikes-demo-2-2412/5250m-prej-potem.webp), [5700 m](../slike/pikes-demo-2-2412/5700m-prej-potem.webp), [5980 m](../slike/pikes-demo-2-2412/5980m-prej-potem.webp), [6050 m](../slike/pikes-demo-2-2412/6050m-prej-potem.webp), [6112 m](../slike/pikes-demo-2-2412/6112m-prej-potem.webp); dež [900 m](../slike/pikes-demo-2-2412/900m-dez-prej-potem.webp), [2550 m](../slike/pikes-demo-2-2412/2550m-dez-prej-potem.webp), [5250 m](../slike/pikes-demo-2-2412/5250m-dez-prej-potem.webp), [6050 m](../slike/pikes-demo-2-2412/6050m-dez-prej-potem.webp); noč [900 m](../slike/pikes-demo-2-2412/900m-noc-prej-potem.webp), [5250 m](../slike/pikes-demo-2-2412/5250m-noc-prej-potem.webp), [6112 m](../slike/pikes-demo-2-2412/6112m-noc-prej-potem.webp).

## Tretji krog videza (24. 12. 2026, veja `proge/pikes-demo-3-2412`)

Samo videz in samo asfalt (`pikes`); makadam (`pikesg`) ostane, kot je. Os, širina, višine, oprijem in rob trka so enaki. Cela proga je pregledana od zadaj na 100 m v suhem, izbrana mesta tudi v dežju in ponoči.

- **Gledalci** stojijo v skupinah po nekaj ljudi s praznim prostorom vmes, ne več v strnjenih vrstah. Gledalcev ob cesti je zdaj 269 na asfaltu in 428 na makadamu (izmerjeno v igri 25. 12. 2026, `crowdN`, kot ju izpiše `world.test.mjs`); po 2. krogu jih je bilo na asfaltu 663. Tabori, redarji in osebje ostanejo. Razporeditev je ocena, ne meritev.
- **Makadamske stranske ceste in odstavališča** (300–360, 540, 1040–1060, 1520–1560, 1980–2040, 2940–2960, 3100–3120, 3980–4020 m; lega iz OSM) imajo zrnat pesek in mehak rob. Prej so bile gladke ploskve z ostrim robom.
- **Ribnik** pri 240 m: obala je zdaj v tleh namesto gladke ploskve z ostrim robom, bele lise na vodi so le še blagi odsevi.
- **Oblak** med 4140 in 4440 m ne leži več čez cesto.
- **Fotoaparati** ob cesti brez človeka so odstranjeni.
- **Tabla vrha** (2. krog, `becab9b15`) je preverjena v suhem, dežju in ponoči: napis je berljiv, sprememb ni.
- **Stranska cesta pri 350 m**: kamen na posnetku stoji 1,2 m zunaj roba makadama, zato ostane.

**Odločeno**: viseče skale ob cesti so vsajene v breg (27. 12.; »Viseče skale«, spodaj). Potok pri 3564 m: odločeno A, 24. 12.: potok, prepust in tabla ostanejo.

**Vir**: lega cest, odstavališč in ribnika © OpenStreetMap contributors (ODbL 1.0), zasluge so v `README.md`. Barve so ocena.

**Ostane**: ~0,7 km stene ob terenu, ki se dviga (iz 2. kroga); popravek bi premaknil rob trka, zato tu ni narejen.

**Znano iz pregleda 2. kroga** (komentar 8034629979 na #2308), tu ni popravljeno:
- Nalet v brežino (28,4 g v 0,1 s) igra ne pokaže kot trk: brez škode, zvoka in tresljaja. To določa skupna koda (`js/core.js`, `softStop`; `js/game.js`), ki je za eno progo ne spreminjamo.
- `tests/lib/ograja-hrib.js` konča vožnjo, ko avto zapelje na drugo stran, zato naleta na nasprotno brežino ne vidi.
- Desna tabla vrha je podnevi v senci: berljiva, a temnejša.

**Meritev** (`browser/perf.test.mjs`, telefon): povprečno 128 klicev risanja in 397 tisoč oglišč, največ 161 in 518 tisoč (meja 300 in 900 tisoč).

Slike (prej = 2. krog pri 72fe4f0fa, potem) so na veji `slike/pikes-demo-3-2412`.

## Peti krog videza (25. 12. 2026, veja `proge/pikes-demo-5-2512`)

Samo videz, obe cesti (`pikes`, `pikesg`). Os, širina, višine, ograje, rob trka in seznam podrtljivih predmetov so do bita enaki stanju pred krogom (`516ba750`); mehka meja v hribu je bila premaknjena pozneje (naslednje poglavje). Cestna površina in relief makadama ostaneta, potok pri 3564 m tudi. Gledalcev ni nič več.

- **Drevesa in grmi**: smreke, bori, trepetlike in grmi so iz izrezanih vej in listja, ki prepuščajo svetlobo; prej so bili iz gladkih stožcev in kep. V podrasti so suha trava, mladice, nizke blazine in podrta debla.
- **Skale in useki**: zaobljen, razpokan granit s kristali, lišajem in temnejšim vznožjem namesto gladkih oglatih kep. Na strmih mestih gleda iz tal matična skala. Na nekaterih skalah nad okoli 335 m višine v igri leži star sneg.
- **Gozdna meja**: gozd se konča postopno, na okoli 50 m vzpona, z nizkim pritlikavim smrekovjem in vrbo; prej je bila to črta.
- **Tundra in grušč**: šopi šaša, blazinice in drobir v gručah, proti vrhu vse redkejši. Kamni v tleh so treh velikosti in ležijo v pesku, ne več kot tlakovci.
- **Zameti** imajo raztrgan rob in raven vrh v snovi tal, brez ostrih belih klinov.
- **Asfalt** (`pikes`): neenakomerno siv, s temnejšim pasom po sredi voznega pasu, preperelimi krpami in peskom ob robu.
- **Jezero, oblak in prah**: jezero je temno modrozeleno s plitvinami ob bregu; na asfaltni cesti se svetloba neba na vodi, oblaka in prahu ravna po uri in vremenu (prej svetlo tudi ponoči).
- **Stik s tlemi**: pod skalami, drevesi in grmi je mehka senca.

**Vir**: lega cest, melišča (OSM way 418797484) in jezera © OpenStreetMap contributors (ODbL 1.0), višine Copernicus DEM GLO-30; zasluge so v `README.md`. Barve, oblika skal in rastja so ocena, ne meritev.

**Meritev** (`browser/perf.test.mjs`, telefon): asfalt povprečno 159 klicev risanja in 585 tisoč oglišč, največ 196 in 788 tisoč; makadam 160 in 643 tisoč, največ 181 in 825 tisoč (meja 300 in 900 tisoč). Test je rdeč do novega goldna, ker je v `tests/golden/perf.json` še staro stanje; isto velja za prstna odtisa v `world.test.mjs`.

**Pobočja, kamor zapelje avto**: nove skale, šopi in debla so tam nižji od 0,42 m, parkirani avti ne stojijo v njih. Zato del parkiranih avtov ob cesti stoji drugje kot prej (samo videz, trki so enaki).

**`def.hills`**: nove oblike ob cesti so spremenile izračun mehke meje v hribu, zato je bil ta pregled v `world.test.mjs` po krogu rdeč. Urejeno je v naslednjem poglavju. Tu prej zapisana razlika 1,06 m je enaka največjemu premiku nazaj, proti cesti; naprej, v hrib, je premik ponekod večji.

**Ostane**: na zasneženem vrhu je nasip ponekod še gladek; svetlobni prehod med soncem in senco oblaka je na snegu precej močan.

Slike (levo prej, desno potem): asfalt podnevi [600 m](../slike/pikes-demo-5/asfalt-600-dan.webp), [1500 m](../slike/pikes-demo-5/asfalt-1500-dan.webp), [2300 m](../slike/pikes-demo-5/asfalt-2300-dan.webp), [2900 m](../slike/pikes-demo-5/asfalt-2900-dan.webp), [3500 m](../slike/pikes-demo-5/asfalt-3500-dan.webp), [3900 m](../slike/pikes-demo-5/asfalt-3900-dan.webp), [4700 m](../slike/pikes-demo-5/asfalt-4700-dan.webp), [5300 m](../slike/pikes-demo-5/asfalt-5300-dan.webp); asfalt dež [900 m](../slike/pikes-demo-5/asfalt-900-dez.webp), [2900 m](../slike/pikes-demo-5/asfalt-2900-dez.webp), [5800 m](../slike/pikes-demo-5/asfalt-5800-dez.webp); asfalt noč [900 m](../slike/pikes-demo-5/asfalt-900-noc.webp), [3500 m](../slike/pikes-demo-5/asfalt-3500-noc.webp); makadam podnevi [900 m](../slike/pikes-demo-5/makadam-900-dan.webp), [1900 m](../slike/pikes-demo-5/makadam-1900-dan.webp), [4700 m](../slike/pikes-demo-5/makadam-4700-dan.webp), [5800 m](../slike/pikes-demo-5/makadam-5800-dan.webp).

## Meja v hribu po novih oblikah (25. 12. 2026, veja `proge/pikes-demo-6-2512`)

`node tools/pikes-hribi.mjs` je mejo, do kod avto zapelje v hrib ob cesti, znova izračunal iz sveta petega kroga. Spremenjena je ena vrstica (`def.hills` v `js/tracks/pikes.js`, velja za obe cesti). Odseki (31, skupaj 4526 m), višina tal pod kolesi, os, širina, ograje in črta trka so ostali enaki.

| Stran | Naprej, globlje v hrib | Nazaj, proti cesti |
|---|---|---|
| levo | 2618–2626 m (+0,25), 3290–3306 (+0,37), 4306–4412 (+1,10), 4520–4556 (+0,83), 4576–4608 (+0,51), 4708–4782 (**+1,19**), 5024–5048 (+0,82), 5760–5772 (+0,38) | 1576–1602 m (−0,54), 1632–1644 (−0,35), 2064–2094 (−0,67), 2432–2462 (**−1,06**) |
| desno | 696–728 m (**+1,55**), 1202–1204 (+0,22), 1816–1856 (+1,48), 5928–5972 (+1,37) | 1186–1188 m (−0,22), 1866–1872 (−0,28), 2502–2508 (−0,25), 3078–3086 (−0,26) |

V oklepaju je največji premik na odseku v metrih; drugod je do 0,2 m. Avto zdaj zapelje največ 3,97 m čez črto (prej 4,14 m).

- **Zakaj**: meja se ustavi 0,55 m pred vsem, kar je višje od 0,45 m. Desno pri 712 m je prej 2,84 m za črto stalo nekaj visokega 0,5 m, zdaj tam ni ničesar; levo pri 2448 m zdaj na makadamu 3,52 m za črto stoji nekaj visokega 0,7 m.
- **Potrjeno** (uporabnik, stran Odločitve, 693, 25. 12. 2026): naloga navaja premik do 1,06 m. Naprej je večji na petih mestih (desno 712, 1830 in 5944 m, levo 4384 in 4750 m), največ 1,55 m; [slika prej in zdaj](../slike/pikes-demo-6/meja-v-hribu.webp). Premik je v svojem commitu (`81de0eb7a`); brez njega je pregled `def.hills` v `world.test.mjs` spet rdeč.
- **Vožnja v brežine** (`tests/pikes.test.js`, 1116 voženj, 10, 20 in 30 m/s, 10°, 30° in 60°): nobenega udarca ali škode, nikjer pod terenom, nikjer obtičal.
- **Videz po spoju `main`**: na vseh 17 potrjenih mestih enak (razlikuje se 0,04–0,15 % slikovnih točk, ob zadnjih lučeh avta in ponoči na koncu snopa žarometov).
- **Meritev** (nastavitev telefona): asfalt povprečno 159 klicev risanja in 585 tisoč oglišč (največ 196 in 788 tisoč), makadam 160 in 644 tisoč (največ 181 in 826 tisoč).

## Sedmi krog videza: najšibkejša mesta (27. 12. 2026, veja `proge/pikes-demo-7-2712`)

Zadnji pregled obeh cest iz kamere za avtom, podnevi in v dežju. Spremenjena sta samo `js/world-pikes.js` in `js/world-pikes-osm.js`; trasa, višine, širina, ograje in meje v hribu (`def.hills`) so ostale enake, enako Chapman's Peak, ki uporablja iste gradnike.

| Mesto | Prej | Zdaj |
|---|---|---|
| osamelci na 4100 m, skale svizcev, breg jezera, možic | oglate, ravno senčene skale | granit z razpokami, obrušenimi robovi, lišajem in senco ob tleh |
| skale ob brežini, v katero avto zapelje | oglate | enaka oblika do zadnjega oglišča (`plStara`: na njej je izmerjena meja), granit in obrušeni robovi |
| vrbovje ob potoku, šopi in blazinice ob cesti | gladke zelene krogle | šopi iz listnih kart, ob brežini nizki |
| gozdna tla (900 m) | temna, z rumenimi oglatimi kamenčki | svetlejša, z listjem in iglicami |
| melišče ob makadamu (3700 m) | gladka zelenkasta tla | grušč s kamni, kot na asfaltni cesti |
| sneg (5200–5300 m) | enakomerno zrnat, beli trikotniki na skali | mehka struktura zastrug, krpe samo tam, kjer je prostora najmanj 13 m |
| spoji v živi skali | ostre temne črte | mehkejši |
| pešpot ob makadamu | svoja ploskev nad tlemi | v snovi tal, kot na asfaltni cesti |

**Meritve** (NIZKA, 844 × 390, isti stroj, prej → zdaj): asfaltna cesta 159 → 151 klicev, 585 → 628 tisoč oglišč (največ 839); makadam 160 → 143 klicev, 644 → 673 tisoč oglišč (največ 881, meja 900). Čas slike v programskem izrisu na 900, 3700, 4100 in 5300 m je v mejah meritve enak. Vzorce za gozdna tla, melišče in sneg senčilnik bere samo tam, kjer ta tla ležijo.

**Ostaja**: podolgovata svetla brežina pri 5900 m na makadamu, zelenkast sneg na desni brežini pri 5800 m, svetla pasova ob robu makadama (snov ceste). Viseče skale so odločene (spodaj). Potok pri 3564 m ni več vprašanje: odločeno A, 24. 12.: potok, prepust in tabla ostanejo.

### Viseče skale (odločeno, 27. 12.)

Na strmih bregovih ob cesti so skale na spodnji strani visele nad tlemi, najbolj očitno pri **5640 m** na desnem zasneženem bregu. Odločitev uporabnika 27. 12. (vprašanje 709, možnost A): **skale v bregu**.

- Skale, ki ne določajo roba trka (336 na `pikes`, 325 na `pikesg`), so spuščene v breg; zložene skale sedejo globlje.
- Skale, ki rob trka določajo (26 in 29), ostanejo na svojem mestu in so v barvi kamna podaljšane do tal.
- Ob vznožju drugih leži ozko in enakomerno podnožje iz snega ali melišča.

Skale, ki do 30 m od ceste visijo več kot 1 m (pregledanih 2499 na `pikes` in 2338 na `pikesg`):

| | prej | vmesni poskus | zdaj |
|---|---|---|---|
| `pikes` | 35 | 9 | 0 |
| `pikesg` | 42 | 11 | 0 |

Največ, kar še visi, je 0,9 m. Rob trka in `def.hills` sta nespremenjena (`tools/pikes-hribi.mjs --check` zelen). Slike na veji `slike/pikes-2712`, mapa `skale/`: `skale-5640-A.jpg` (prej) in `skale-5640-C.jpg` (zdaj), enako za 5655 m in `skale-pikesg-5640`.

## Nov krog videza: deset najšibkejših mest (28. 12. 2026, veja `proge/pikes-videz9-2812`)

Obe cesti posneti iz kamere za avtom, suho, v dežju in ponoči: prej na vsakih 200 m, po popravkih v suhem na vsakih 200 m, v dežju in ponoči na vsakih 600 m (asfalt v dežju samo od 3100 m). Spremenjen je samo `js/world-pikes.js` (barve in senčilniki); trasa, višine, trki, `def.hills`, oblaki in potok pri 3564 m so enaki. **Videz čaka na potrditev uporabnika.**

| Mesto | Prej | Zdaj |
|---|---|---|
| makadam, vsa proga | bela, prežgana pasova ob robu vozišča | enakomeren rožnato siv granitni drobir |
| makadam, vsa proga | ravne prečne črte (valovit vzorec) | rahla, neenakomerna valovitost, kolesnice vidne |
| makadam, greben ob robu | dvojna črta, vijoličen odtenek | zunanje vznožje se zlije s tlemi |
| 5625–5645 m, sneg | razmazane temne lise ob skalah | šibke sence; na asfaltu pri 5630 m ostane bleda proga |
| sneg za skalami | koničasti beli klini | jih ni, kjer so tla že zasnežena |
| 4700, 4900, 5500, 5900 m, robovi snežišč | gladki, koničasti ali zabrisani | nazobčani, kot pri taljenju |
| 3100 m desno, vrh useka | neonsko rumeno-zelen | peščen |
| 3100 m desno, gola skala | ploska, siva | topel rožnato oranžen granit z razpokami in preperelimi lisami |
| 1500 m levo, 2500 m desno, gola pobočja | siva | toplejša; razlika je majhna |
| 2500 m, bori | krošnje skoraj črne | temno zelene |

**Meritve** (NIZKA, 844 × 390, isti stroj, prej → zdaj): asfalt 152 → 152 klicev (največ 192), 644 → 642 tisoč oglišč (največ 841); makadam 143 → 143 klicev (največ 168), 678 → 679 tisoč oglišč (največ 897, meja 900). Čas slike v programskem izrisu na 1500, 3100, 4700 in 5630 m: razlike do 3 %, na asfaltu pri 4700 m 8 % hitreje, vse v mejah šuma. Prva meritev na asfaltu pri 3100 m je pokazala 37 % več, ponovljena (54 slik) pa 1,6 % manj.

**Referenca sveta** (`tests/browser/world.test.mjs`): odtis se namerno spremeni na obeh cestah (barve tal, sence skal, makadam); predmeti in tla za vožnjo so enaki. Na `pikes` se odtis ni ujemal že na osnovi 3ff5538. Golden osveži Združevanje po paketu.

**Ostaja**:

- Rjave poševne lise na bankini (5300–5630 m) ob nizkem soncu: riše jih skupni relief tal ob cesti (`js/vzmetenje.js`), zato jih datoteke proge ne morejo popraviti. Možna rešitev je šibkejši narisani relief ob nizkem soncu.
- Okrogle temne krošnje desno pri 1500 m, vijolični pasovi na bankini levo pri 3100 m, svetel mnogokotnik desno od velike skale pri 5630 m (pregib mreže tal).
- Kraj je primerjan z dejstvi iz virov, ne s fotografijami: zbirki fotografij z odprto licenco v tej seji nista bili dosegljivi. Odtenki granita in drobirja so ocena.

## Deseti krog videza: deset najšibkejših mest (30. 12. 2026, veja `proge/pikes-videz10-k1325-3012`)

Obe cesti posneti iz kamere za avtom, prej v suhem na vsakih 200 m, v dežju in ponoči na vsakih 400 m; po popravkih v suhem popravljena mesta, v dežju makadam pri 900, 2500, 3700 in 5300 m, ponoči asfalt pri 2500, 3700 in 5300 m. Spremenjen je samo `js/world-pikes.js` (barve, senčilniki in prosojnost vode); os, širina, višine, ograje in trki so enaki. **Videz čaka na potrditev uporabnika.**

| Mesto | Prej | Zdaj |
|---|---|---|
| 3560–3620 m desno, potok | enakomerno svetlo moder trak | ozka temna, prozorna voda nad mokrimi kamni, malo bele na padcih |
| skale nad gozdno mejo | gladke, vijolične, enako obarvane kape | rožnato siv granit, bele kape z nazobčanim robom ali gola skala |
| počivališča ob cesti | temno siva ploskev | svetel granitni drobir z neravnim robom |
| 200 m, breg zbiralnika na makadamu | gladek olivno rjav pas | travnat breg z neravnim prehodom, kot na asfaltu |
| odcepi na makadamu | oster rob | rob iz drobirja kot na asfaltu |
| 2600 m desno, gola skala v gozdu | gladka, vijolična | peščena in siva, z razpokami, mahom in travo na policah |
| spodnji rob snega (okoli 5000 m) | strnjene, gladke lise | nekoliko manjše in bolj nazobčane; razlika je majhna |
| makadam v dežju | temen moker film po vsem vozišču | šibkejši film, širši curki v kolesnicah |
| gozdna tla | močno oranžna | sivo rjav granitni drobir in iglice |
| makadam, rob vozišča | raven rob enake širine | neenakomeren, svetlejši drobir |

**Meritve** (NIZKA, 844 × 390, isti stroj, prej → zdaj): asfalt 152 → 152 klicev (največ 201 → 201), 644 → 643 tisoč oglišč (največ 837 → 837); makadam 144 → 143 klicev (največ 168 → 168), 684 → 683 tisoč oglišč (največ 897 → 897, meja 900). Časa slike na telefonu nismo merili.

**Referenca sveta** (`tests/browser/world.test.mjs`): odtis videza se namerno spremeni na obeh cestah; podatki proge v igri (os, širina, višine, ograje, trki) so v primerjavi z `main` enaki. Golden osveži Združevanje po paketu.

**Ostaja**:

- Rjave poševne lise na bankini (5300–5630 m): skupni relief `js/vzmetenje.js`, izven datotek proge.
- Okrogle temne krošnje pri 1500 m, vijolični pasovi na bankini levo pri 3100 m, svetel mnogokotnik desno od velike skale pri 5630 m, svetel breg na makadamu pri 5900 m, ponavljajoč se vzorec valov na zbiralniku pri 200 m.
- Potoka pri 3564 m v OSM ni (odločitev 24. 12.: ostane); odtenki vode, granita in drobirja so ocena, ne meritev s fotografij.

## Enajsti krog videza: barve tal, brežin in ceste (30. 12. 2026, veja `proge/pikes-videz11-k1362-3012`)

Izhodišče je deseti krog. Obe cesti sta posneti iz kamere za avtom na 12 mestih (300–5950 m), asfalt tudi v dežju; po popravkih asfalt pri 2100, 3100, 3700 in 5300 m ter makadam pri 2100, 3700 in 5300 m, izbrana mesta tudi v dežju in na NIZKI. Spremenjeni so samo senčilniki v `js/world-pikes.js`; os, širina, višine, ograje, trki, oglišča in klici so enaki. **Videz čaka na potrditev uporabnika.**

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| bankina nad gozdno mejo (3700–5950 m), obe cesti | rjasto oranžen trak ob vozišču | rožnato siv granitni drobir, malo temnejši od pobočja | OSM: melišče na obeh straneh od okoli 3260 m do vrha; WorldCover: nad 4100 m 77 % golih tal |
| vkopana brežina pri 3100 m | rumena, z mrežo temnih razpok | siv in rožnat drobir, šibkejši relief | OSM (melišče), barva po Sentinel-2 |
| skale in brežine nad gozdno mejo (5300 m) | v senci vijolične | rožnato peščene; sneg ostane bel, sence na njem rahlo modre | Pikes Peak je rožnat granit; barva po Sentinel-2 |
| trava ob cesti v gozdu (2100 m), tudi v dežju | živo zelena | olivna, suha | barva gozdnega pasu po Sentinel-2 |
| makadam nad gozdno mejo | rahlo vijoličast, ob rjastem traku | malo svetlejši in toplejši; rob se loči po temnejši bankini | isti granitni drobir kot pobočje |

**Meritve** (NIZKA, 844 × 390, isti stroj, izhodišče in zdaj enako): asfalt 152 klicev (največ 201), 644 tisoč oglišč (največ 837); makadam 144 klicev (največ 168), 684 tisoč oglišč (največ 897, meja 900). Časa slike na telefonu nismo merili.

**Neodvisen pregled** (30. 12. 2026, veja `pregled/pikes-k1376-3012`): štiri mesta (1700–5700 m) na obeh cestah, suho in dež, VISOKA in NIZKA. Bankina nad gozdno mejo je bila na NIZKI in v dežju skoraj oglena; zdaj je svetlejša in malo bolj rožnata, rob makadama se še loči. V gneči s 16 avti (844 × 390, osem trenutkov prvih 80 s) asfalt največ 171 klicev in 849 tisoč oglišč na NIZKI, 184 in 827 na VISOKI; makadam 167 in 866 na NIZKI, 188 in 815 na VISOKI.

**Referenca sveta** (`tests/browser/world.test.mjs`): odtis videza se namerno spremeni na obeh cestah; test je zato rdeč, a je bil rdeč že na izhodišču (deseti krog čaka na golden), števila mrež, oglišč in predmetov so enaka. Golden osveži Združevanje po paketu.

**Ostaja**:

- Odtenki so ocena po satelitskih posnetkih (10 m na piko), ne po fotografijah s ceste: prostih fotografij v tem krogu nismo mogli odpreti.
- Brežina desno pri 5300 m je na NIZKI v senci še vedno rahlo vijolična.
- Lisast asfalt in poševne lise na bankini: skupna tekstura in relief (`js/vzmetenje.js`), izven datotek proge.
- Pri 300 m so gozdna tla še vedno toplo rjava; sprememba je tam majhna.
- Iz desetega kroga: okrogle temne krošnje pri 1500 m, svetel mnogokotnik desno od velike skale pri 5630 m, svetel breg na makadamu pri 5900 m, ponavljajoč se vzorec valov na zbiralniku pri 200 m.

## Dvanajsti krog videza: manj oglišč v gneči, skalna polja, bori ob gozdni meji (30. 12. 2026, veja `proge/pikes-videz12-k1396-3012`)

Izhodišče je enajsti krog po neodvisnem pregledu. Spremenjena je samo `js/world-pikes.js`; os, širina, višine, ograje, trki in vožnja so enaki. **Videz čaka na potrditev uporabnika.**

**Manj risanja, ista slika**: trikotniki velikih mrež sveta so urejeni vzdolž ceste, zato `js/perf-mesta.js` nariše samo odsek v vidnem polju. Slika je bila na primerjanih mestih enaka (0 % razlike). Na NIZKI imajo oddaljene skale bolj grobo obliko.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| pobočja nad okoli 3150 m proge, obe cesti | gola tla z redkimi okroglimi skalami | polja oglatih granitnih blokov v skupinah, za ograjami | OSM, pot 418797484 (`natural=scree`) |
| bori ob gozdni meji (2700–3100 m) | ločene krogle na golih steblih | ena strnjena, nepravilna krošnja; nekaj nizkega, od vetra sključenega rastja več | splošno znana oblika bora *Pinus aristata*; brez fotografij, ocena |
| okrogle temne krošnje pri 1500 m | ena temna krogla | svetlejša krošnja iz treh delov | ocena |
| brežine pri 5300 m | beli krogi snega ob skalah na strmini | na strmini (nagib nad 0,4) snega v zavetrju skal ni | ocena |

**Meritve v gneči** (22 avtov, 844 × 390, najtežji del 50–112 s, vsaki 2 s, isti stroj; največ, prej → zdaj):

| Cesta, raven | Klici | Tisoč oglišč |
|---|---|---|
| makadam, NIZKA | 203 → 211 | 1002 → 863 |
| makadam, VISOKA | 227 → 227 | 902 → 785 |
| asfalt, NIZKA | 219 → 212 | 964 → 828 |
| asfalt, VISOKA | 255 → 224 | 930 → 789 |

Časa slike na telefonu nismo merili.

**Referenca sveta** (`tests/browser/world.test.mjs`): odtis videza se namerno spremeni na obeh cestah; rdeč je bil že na izhodišču. Golden osveži Združevanje po paketu.

**Ostaja**:

- Bloki so samo videz (za ograjo), trka nimajo.
- Svetel mnogokotnik z ostrim robom desno pri 5630 m (pregib mreže tal), svetel breg na makadamu pri 5900 m, vzorec valov na zbiralniku pri 200 m, rahlo vijolična brežina pri 5300 m na NIZKI.
- Poševne lise na bankini (5300–5630 m): skupni relief `js/vzmetenje.js`, izven datotek proge.
- Prostih fotografij v tem krogu nismo mogli odpreti.

## Trinajsti krog videza: smreke, makadam, snežišča, trava in granit (30. 12. 2026, veja `proge/pikes-videz13-k1438-3012`)

Izhodišče je dvanajsti krog po neodvisnem pregledu. Spremenjena je samo `js/world-pikes.js`; os, širina, višine, ograje, trki in vožnja so enaki. **Videz čaka na potrditev uporabnika.**

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| zgornji gozd, obe cesti | široke zelene smreke, med njimi okrogli temni bori | Engelmannova smreka (*Picea engelmannii*) ožja in modrozelena; v zgornjem pasu je je več, upogljivih borov manj (samo dlje kot 14 m od ceste) | splošno znana oblika in višinski pas vrste; delež je ocena |
| makadam, vsa proga | lososovo oranžen, ob robu izrazita svetla črta | bolj peščen, še vedno rožnat grus; črta ob robu je blažja | granit Pikes Peak (USGS); odtenek je ocena |
| snežišča nad 330 m višine v igri | velike okrogle bele ploskve | podolgovati zameti, tri- do štirikrat daljši kot široki; količina snega je po zasnovi enaka (isti šum, ni merjeno) | ocena |
| šopi trave nad gozdno mejo | veliki, rumeni, podobni listju | okoli 40 % ožji in 30 % nižji, bliže barvi tal | ocena |
| granitni bloki in razbitine | rjavi, s temnimi stranicami | svetlejši, rožnato sivi | granit Pikes Peak (USGS); odtenek je ocena |

Ograje so ostale enake: OpenStreetMap na vrhnjem delu (38,835–38,86° S, 105,06–105,035° Z) ob cesti nima vrisanih zaščitnih ograj (`barrier=guard_rail`).

**Meritve v gneči** (22 avtov, 844 × 390, najtežji del 50–112 s, vsaki 2 s, isti stroj; največ, prej → zdaj; meja 300 klicev in 900 tisoč oglišč):

| Cesta, raven | Klici | Tisoč oglišč |
|---|---|---|
| asfalt, NIZKA | 186 → 185 | 769 → 769 |
| asfalt, VISOKA | 208 → 208 | 759 → 764 |
| makadam, NIZKA | 191 → 191 | 786 → 781 |
| makadam, VISOKA | 191 → 191 | 767 → 776 |

Številke niso neposredno primerljive s tabelo dvanajstega kroga (drug potek dirke); primerjaj samo prej in zdaj. Časa slike na telefonu nismo merili.

**Neodvisen pregled** (30. 12. 2026, veja `pregled/pikes-k1452-3012`): osem mest (600–5900 m) v suhem na VISOKI in štiri mesta v dežju in na NIZKI, obe cesti, pred krogom in po njem: nič črnega, nič ne manjka. Meritev v gneči na končni kodi (22 avtov, drug potek dirke kot zgoraj; največ, prej → zdaj): asfalt NIZKA 192 → 191 klicev in 782 → 777 tisoč oglišč, VISOKA 210 → 208 in 754 → 753; makadam NIZKA 187 → 187 in 731 → 726, VISOKA 204 → 204 in 721 → 718. Enajsti krog je med pregledom prišel na `main` (#2472); spor z njim je rešen z vsebino te veje, ki ga že vsebuje. Odtis sveta obeh prog je na `main` zdaj zelen, zato po združitvi potrebuje osvežen golden.

**Hribi za črto ograje** (`def.hills`, mehka meja vožnje) so ostali enaki. Orodje `tools/pikes-hribi.mjs` listje prepozna po tem, da je zelena močnejša od modre, zato mora barva smreke ostati pod to mejo, drevesa ob cesti pa na istih mestih.

**Referenca sveta** (`tests/browser/world.test.mjs`): odtis videza obeh cest se namerno spremeni; rdeč je bil že na izhodišču. Golden osveži Združevanje po paketu.

**Ostaja**:

- Prostih fotografij tudi v tem krogu nismo mogli odpreti (omrežje jih zavrne), zato so odtenki ocena.
- Snežišča so na drugih mestih kot prej, ker so drugače usmerjena.
- Iz dvanajstega kroga: bloki brez trka, svetel mnogokotnik pri 5630 m, vzorec valov na zbiralniku pri 200 m, poševne lise na bankini (skupni relief, izven datotek proge).

## Štirinajsti krog videza: trije pasovi vzpona in več snega pri vrhu (30. 12. 2026, veja `proge/pikes-videz14-k1463-3012`)

Izhodišče je trinajsti krog po neodvisnem pregledu; ta je bil na slikah komaj viden. Spremenjena je samo `js/world-pikes.js` (barva tal in sneg); os, širina, višine, drevesa, ograje, trki in vožnja so enaki. **Videz čaka na potrditev uporabnika.**

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| gozdna tla (600–2700 m), obe cesti | sivo zelena, povsod enaka | rjast iglični opad z zelenimi blazinami mahu in vednozelenega gornika | splošno znana podrast montanskega gozda; odtenek in delež sta ocena |
| nad gozdno mejo (okoli 3300 m) | siv grušč s posameznimi šopi | sklenjena zlato zelena alpska trata, ki jo prekinja kamenje; proti 320 m višine v igri se redči | splošno znan pas alpske tundre; meja in odtenek sta ocena |
| vrhnji del (4500 m in više) | siv, rahlo vijoličast | rožnat granit in grus | granit Pikes Peak (USGS); odtenek je ocena |
| sneg nad 330 m višine v igri | posamezna snežišča | snežišča proti vrhu širša, nad 350 m še prekinjeni zameti 1–11 m od roba ceste; podnevi za odtenek toplejša | ocena |

**Meritve v gneči** (22 avtov, 844 × 390, 50–112 s, vsaki 2 s, isti stroj; največ, prej → zdaj; meja 300 klicev in 900 tisoč oglišč):

| Cesta, raven | Klici | Tisoč oglišč |
|---|---|---|
| asfalt, NIZKA | 183 → 183 | 732 → 732 |
| asfalt, VISOKA | 190 → 190 | 724 → 724 |
| makadam, NIZKA | 171 → 171 | 757 → 757 |
| makadam, VISOKA | 187 → 187 | 751 → 751 |

Številke niso neposredno primerljive s prejšnjimi tabelami (drug potek dirke). Časa slike na telefonu nismo merili; senčilnik tal ima nekaj računov več, nobenega novega branja teksture.

Ves svet ima okoli 23 tisoč oglišč manj (asfalt 3453 → 3430 tisoč, makadam 3432 → 3409): šopi trave, drobno kamenje in tanke krpe snega se na snežišču po obstoječem pravilu ne rišejo, snežišč pa je več. Drevesa in ograje so enaki.

**Ostaja:** snežišča so v senci še modrikasta; zameti ob cesti so samo barva tal, brez svoje višine.

**Neodvisen pregled (30. 12. 2026, veja `pregled/pikes-k1471-3012`):** rjasta tla so bila preveč oranžna, blazine in trata pa preveč travniško zelene za suha tla na granitnem grusu. Iglični opad je zdaj svetlo rjav, blazine olivne, trata slamnato zelena; pasovi, granit in sneg so enaki. Vednozeleni gornik je naveden kot pogosta podrast borovih in duglazijevih gozdov ob vznožju (Colorado Parks and Wildlife, Mueller State Park), tla na granitu Pikes Peak pa so prodnata, groba peščena ilovica (USDA Forest Service). Barvnih vrednosti viri ne navajajo, zato so odtenki še vedno ocena.

## Petnajsti krog videza: talne črte vidne v vsakem vremenu, travne stopnje nad gozdom (30. 12. 2026, veja `proge/pikes-videz15-k1493-3012`)

Izhodišče je pregledani štirinajsti krog. Spremenjena je samo `js/world-pikes.js`: obraba barve na črtah in senčilnika asfalta in tal. Os, širina, višine, drevesa, ograje, trki in vožnja so enaki; nobene nove mreže. **Videz čaka na potrditev uporabnika.**

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| talne črte, asfaltna cesta (naloga »vse ceste naj imajo črte«) | dvojna rumena sredinska in beli robni po vsej cesti, a obrabljeni do 80 odstotkov, pri vrhu zasuti z gruščem, v dežju robnih skoraj ni bilo videti | iste črte, obrabljene največ do 45 odstotkov; grušč jih komaj še prekriva; mokra cesta potemni, barva na njej ne | naloga uporabnika; dvojna rumena in beli robni kot do zdaj; stopnja obrabe je ocena |
| pobočja nad gozdno mejo (okoli 3500–4200 m), obe cesti | enakomerna trata s kamenjem | nizke stopnje po plastnicah: gost travnat rob, nad njim gola rožnata polica | s travo utrjene terase (*turf-banked terraces*) v alpskem pasu gorovja Front Range opisuje Benedict (1970, Niwot Ridge); da so tudi tu, kako goste so in kako gole so police, je ocena |

Makadamska cesta ostane brez črt.

**Meritve v gneči** (22 avtov, 844 × 390, 50–112 s, vsaki 2 s, isti stroj; največ, prej → zdaj; meja 300 klicev in 900 tisoč oglišč):

| Cesta, raven | Klici | Tisoč oglišč |
|---|---|---|
| asfalt, NIZKA | 215 → 215 | 797 → 797 |
| asfalt, VISOKA | 246 → 246 | 793 → 793 |
| makadam, NIZKA | 183 → 183 | 730 → 730 |
| makadam, VISOKA | 200 → 200 | 717 → 717 |

Številke niso neposredno primerljive s prejšnjimi tabelami (drug potek dirke). Časa slike na telefonu nismo merili; senčilnik tal ima nekaj računov več, nobenega novega branja teksture.

**Ostaja:** snežišča so v senci še modrikasta; zameti ob cesti so samo barva tal, brez svoje višine; pri 3300 m se terase še ne začnejo.

## Šestnajsti krog videza: tundra po satelitski karti, ožji robni črti, manj snega (30. 12. 2026, veja `proge/pikes-videz16-k1518-3012`)

Naloga K1518, izhodišče krog 15. Os, širina, trki, ograje in vožnja so enaki. Videz čaka na potrditev uporabnika.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| travne stopnje nad gozdno mejo, obe cesti | terase po plastnicah (krog 15, vir za Niwot Ridge) | teras ni več; tundra v krpah s temnejšimi okroglimi pegami višjega rastja | vira za terase na tej gori nismo našli; pege (*freckles*) tundre na Pikes Peaku obravnava delo Colorado Collega (znano samo iz povzetka v iskalniku, celotnega besedila nismo mogli odpreti); velikost in barva peg sta ocena |
| koliko je tundre po višini | največ tik nad gozdom, proti vrhu vse manj | okoli polovice pri gozdni meji, malo pri 3700–3800 m, največ pri 3900–4080 m, na vrhu nič | ESA WorldCover ob resnični cesti (delež trave, lastna meritev), višine iz javnega modela |
| barva tundre in drobirja | zlato zelena trata, lososov drobir | rjavkasto zelena, sivo rožnat drobir | Sentinel-2, barvna razmerja ob cesti (lastna meritev) |
| beli robni črti, asfalt | 0,22 m | 0,15 m; dvojna rumena 2 × 0,15 m ostane | OSM: `lanes=2`, `lane_markings=yes`, brez `divider`, barv ne pove; barve in širina 0,10–0,15 m po zveznem standardu ZDA (MUTCD) |
| sneg nad 4000 m, obe cesti | strnjena polja, 25 odstotkov tal 8–60 m od ceste | krpe v kotanjah, 12 odstotkov; manj zametov ob cesti, toplejši odtenek | Sentinel-2: pri 4400–5600 m v igri svetlih okoli 3–8 odstotkov površine (lastna meritev enega posnetka) |

Makadamska cesta ostane brez črt.

**Meritve v gneči** (22 avtov, 844 × 390, 50–112 s, vsaki 2 s, isti stroj; največ, prej → zdaj; meja 300 klicev in 900 tisoč oglišč):

| Cesta, raven | Klici | Tisoč oglišč |
|---|---|---|
| asfalt, NIZKA | 182 → 182 | 733 → 733 |
| asfalt, VISOKA | 197 → 197 | 707 → 706 |
| makadam, NIZKA | 178 → 178 | 721 → 721 |
| makadam, VISOKA | 192 → 192 | 720 → 720 |

Številke niso neposredno primerljive s prejšnjimi tabelami (drug potek dirke). Časa slike na telefonu nismo merili.

**Ostaja:** snega je še vedno več kot na satelitskem posnetku, pri 5900 m je levo ob cesti še večja ploskev; fotografije ceste s prosto licenco nismo mogli odpreti, zato obraba in razpored črt nista preverjena na sliki.

**Neodvisen pregled (K1527, 30. 12. 2026): DA.** Koda ni spremenjena, popravljen je samo podatek o snegu.

- Fizika: 22 avtov prevozi 50–112 s v krogih 15 in 16 povsem enako (obe cesti, NIZKA in VISOKA).
- Gneča po meritvi pregleda (strožja postavitev, prej → zdaj): asfalt NIZKA 226 → 226 klicev in 777 → 778 tisoč oglišč, VISOKA 244 → 244 in 793 → 793; makadam NIZKA 209 → 209 in 734 → 738, VISOKA 223 → 223 in 743 → 743.
- Ožja robna črta (asfalt, 900 in 5600 m, premik 0,37 m na sliko): v daljavi svetlost niha nekoliko bolj (900 m, NIZKA 0,18 → 0,26, VISOKA 0,21 → 0,28), črta se na slikah ne trga.
- Sneg v igri, asfalt, 8–60 m od ceste: 12 odstotkov velja za vse nad približno 3910 m; **samo nad 4000 m ga je 17 odstotkov (prej 47)**, nad 4200 m 20.
- Sneg v resnici, Sentinel-2, 10–60 m od ceste nad 4000 m: konec junija navadno 0–3 odstotke (2018, 2019, 2020, 2024, 2026), v snežnih letih 20–75 (2023, 2025), sredi julija 0. Slikovna točka meri 10–20 m, zato manjše zaplate niso zajete. Za navadno leto je snega v igri torej preveč, za snežno ne; koliko ga naj bo, odloči uporabnik.

## Sedemnajsti krog videza: junijsko listje, trava, skala in grušč (30. 12. 2026, veja `proge/pikes-videz17-k1537-3012`)

Naloga K1537, izhodišče krog 16. Os, širina, trki, ograje in vožnja so enaki. Videz čaka na potrditev uporabnika.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| trepetlike pod gozdno mejo, obe cesti | zlato rumene kot jeseni | svetlo zelene; proga je postavljena v konec junija, listje porumeni šele jeseni | letni čas proge; odtenek je ocena |
| krošnje borov in bližnjih trepetlik | gladke krogle | neenakomerne, z režami, enako število ploskev | ocena |
| travni šopi, vsa proga | svetleče rumeni ali skoraj črni trikraki listi | tanke bilke v pahljači, slamnato olivne, brez bleščanja; mere šopov kot prej, da `def.hills` ostane enak | barva tal in rastja po Sentinel-2 kot do zdaj; oblika je ocena |
| gola skala in balvani | mreža celic kot tlak | dolge, skoraj vzporedne razpoke v treh smereh, vmes sklenjena skala | granit s tremi družinami razpok (navadna razpokanost granita); razmiki in smeri so ocena |
| grušč na pobočjih in ob bankini | kamni v tlakovani mreži, preveliki | drobnejši in podolgovati, veliki redki; razpored tundre je enak kot v krogu 16 | ocena |
| sneg nad 4000 m, obe cesti (ločen commit `53afe43a`) | 15,6 % tal | 4,1 % tal: krpe v kotanjah in ob vznožju sten | odločitev uporabnika 30. 12. (stran Odločitve, 3–5 %), sporočila jo je koordinacija |

Makadamska cesta ostane brez črt; asfaltna ima iste črte kot v krogu 16.

**Kako je merjen sneg:** delež točk mreže tal 8–60 m od ceste, kjer sneg pokriva več kot polovico barve (izračun po istih enačbah kot v igri, asfaltna cesta). 4000–4200 m: 12,0 → 4,1 %; nad 4200 m: 19,0 → 4,0 %. Pregled kroga 16 je z drugačnim štetjem dobil 17 % nad 4000 m. Sneg na skalah in odrinjeni sneg tik ob cesti v delež nista všteta. Sneg se vrne s preklicem samo tega commita.

**Meritve v gneči** (22 avtov, 844 × 390, vsa proga, vsaki 2 s, isti stroj; največ, prej → zdaj; meja 300 klicev in 900 tisoč oglišč, s snegom vred):

| | Asfalt: klici | Asfalt: tisoč oglišč | Makadam: klici | Makadam: tisoč oglišč |
|---|---|---|---|---|
| VISOKA, suho | 238 → 238 | 771 → 771 | 241 → 241 | 841 → 841 |
| VISOKA, dež | 237 → 237 | 752 → 752 | 247 → 247 | 773 → 786 |
| VISOKA, noč | 262 → 262 | 750 → 764 | 243 → 243 | 768 → 768 |
| NIZKA, suho | 216 → 216 | 802 → 802 | 206 → 206 | 838 → 838 |

Pot igralčevega avta je v vseh vzorcih prej in zdaj enaka.

**Ostaja:** pri 900 m so nizki poganjki ob cesti še zelo svetlo zeleni; bori vrste *Pinus flexilis* imajo še gladko krošnjo; ograje, bankina, noč in dež so bili pregledani na slikah in niso spremenjeni. Časa slike na telefonu nismo merili.

## Osemnajsti krog videza: rjavkasto zelena podrast, odprte krošnje in kolesnice (30. 12. 2026, veja `proge/pikes-videz18-k1582-3012`)

Naloga K1582, izhodišče krog 17. Os, širina, trki, ograje in vožnja so enaki. Videz čaka na potrditev uporabnika.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| blazine, grmi, poganjki in trepetlike ob obeh cestah | živo svetlo zeleni | zamolklo olivno zeleni; v podrasti borov *Pinus flexilis* rasteta gornik in navadni brin | USGS/NatureServe, združba bora *Pinus flexilis* z gornikom (podrast *Arctostaphylos uva-ursi* in *Juniperus communis*, Kolorado); da raste prav ob tej cesti, vir ne potrjuje; odtenki so ocena |
| krošnje borov *Pinus flexilis* | tri gladke krogle | odprte, neenakomerne, z režami; enako število ploskev | Forest Service, FEIS: »irregular or multi-stem growth form«; gostota je ocena |
| makadam: kolesnice in pasovi med njimi | kolesnice temnejše, komaj vidne | kolesnice svetlejše in zbite, vmes in ob robu temnejši nasuti drobir | priročniki za makadamske ceste (EPA, FHWA): promet drobir odriva med kolesnice in k bankini; odtenki so ocena |

Makadamska cesta ostane brez črt; asfaltna ima iste črte kot v krogu 17. Model dreves se spremeni samo pri krošnjah borov *Pinus flexilis* blizu ceste.

**Meritve v gneči** (22 avtov, 844 × 390, vsa proga, vsaki 2 s, isti stroj; prej → zdaj; meja 300 klicev in 900 tisoč oglišč; največ klicev je povsod v startni postavitvi, preden avti speljejo):

| | Asfalt: klici | Asfalt: tisoč oglišč | Makadam: klici | Makadam: tisoč oglišč |
|---|---|---|---|---|
| VISOKA, suho | 278 → 278 | 741 → 741 | 275 → 275 | 744 → 744 |
| VISOKA, dež | 276 → 276 | 752 → 752 | 275 → 275 | 759 → 759 |
| VISOKA, noč | **305 → 305** | 723 → 723 | **304 → 304** | 745 → 745 |
| NIZKA, suho | 250 → 250 | 767 → 767 | 247 → 247 | 746 → 746 |

Pot igralčevega avta je v vseh vzorcih prej in zdaj enaka.

**Ostalo po krogu (rešeno v pregledu K1612, spodaj):** ponoči na VISOKI startna postavitev za 4–5 klicev presega mejo 300, enako že v krogu 17 (tam mirujoča postavitev ni bila izmerjena). Ko avti speljejo, pade na približno 140; razliko naredijo avti (skupna koda). Poskus z večjimi kosi tekstur, skal in senc je prihranil le 1–3 klice in dvignil oglišča do 919 tisoč, zato ni vključen. Zeleni odtenki ob cesti so se spremenili blago. Časa slike na telefonu nismo merili.

**Neodvisen pregled (K1612, 31. 12. 2026, veja `pregled/pikes-k1612-3012`): DA, z enim popravkom (manj klicev).** Nočni presežek je tudi na `main` (306 klicev na asfaltu; 215 od tega avti s sencami). Znižala ga je proga sama: table, sence na tleh in rastje so v koščkih, zamaknjenih za pol koščka, ker startna vrsta stoji ravno na stiku štirih; mreže, lege in barve so iste.

| Največ klicev (vse na startu), 22 avtov | Asfalt: `main` → zdaj | Makadam: `main` → zdaj |
|---|---|---|
| VISOKA, suho | 278 → 271 | 275 → 269 |
| VISOKA, dež | 276 → 269 | 275 → 270 |
| VISOKA, noč | 306 → **298** | 304 → **298** |
| NIZKA, suho | 250 → 247 | 247 → 245 |

Po vsej progi (suho, VISOKA in NIZKA, 260 s) največ 740 tisoč oglišč. Pot vseh 22 avtov je v prvih 60 s enaka kot na `main`. Slike kroga s popravkom in brez njega so enake (8 mest, 0 % razlike), utripanja ni (premik kamere po 1 cm). Številke `main` → zdaj vsebujejo tudi kroge 16–18. `world.test.mjs` je na veji rdeč samo pri referenci sveta (na `main` zelen): po združitvi jo posodobi `golden.yml`.

Oblika krošenj: nepravilna, pogosto večdebelna krošnja je potrjena še pri kanadskem gozdnem uradu (»crown irregular«) in v popisu vrst Britanske Kolumbije (»wide and irregular«); gostota ostaja ocena.

## Devetnajsti krog videza: tla, rastje po višini, asfalt in skalno polje pod vrhom (P18, 1. krog; 1. 1. 2027, veja `proge/pikes-P18-0101`)

Izhodišče `zbirna/krog16`. Novejšega dela na drugih vejah proge ni. Poteka, širine in fizike ta krog ne spreminja; ob zbiralniku ostane 11 m.

**Viri.** Barve tal in gozda: Sentinel-2 po razredih ESA WorldCover ob resnični cesti (`tools/pikes/cover.json`), razmerja med barvnimi kanali, pomnožena z izmerjeno jutranjo svetlobo v igri. Opisi (povzetki iskanja, izvirnih strani iz te seje ni bilo mogoče odpreti): polje zaobljenih granitnih skal pod vrhom, rožnat granit, ki razpada v grob pesek, zadnji del ceste asfaltiran do oktobra 2011. Prostih fotografij tudi ta krog ni bilo mogoče odpreti, zato so oblike in velikosti skal, trav in grmov ocena. Barve v igri so merjene v končni sliki (pas ob cesti), ne v kodi.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| tla v gozdu (500–2600 m) | rumeno zelena z mehkimi zaplatami | rjavkasto siva; iglice in gol pesek v raztrganih zaplatah | barva Sentinel-2 (1,10 / 0,98 / 0,84) |
| vkopane brežine (2600–3100 m) | vzorec raztegnjen po strmini | vzorec vzet s strani, brez raztega | – |
| bori *Pinus aristata* ob gozdni meji (2600–3100 m) | gladke zaobljene krošnje | neenaki gosti šopi iglic okrog koncev vej in debla, med njimi vrzeli | oblika ocena |
| smreke ob cesti | veje kot gladki veliki listi | stranske vejice s kratkimi iglicami, med njimi vrzeli | oblika ocena |
| trava ob cesti | šopi kot veliki zeleni listi | neenaki nizki šopi iz tankih bilk, tudi v senci svetlejši od tal (ne sivi kot kamni) | barva po Sentinel-2, oblika ocena |
| nizki grmi pod gozdno mejo | temni, kot prepognjeni listi, spodaj odrezani s tlemi | okrogle sivozelene kopice iz drobnih šopov | oblika ocena |
| asfalt (samo `pikes`) | izrazite svetle in temne lise, debele razpoke | bledejše lise, tanjše razpoke | razmeroma nov asfalt (2011) |
| zadnjih 1100 m pod vrhom | oglate skale na skoraj belih tleh (svetlost ob cesti pri 5900 m 192–196) | zaobljene granitne skale vseh velikosti, med njimi grob pesek (165–171) | cilj 165–170: svetlost Sentinel-2 in svetloba v igri; opis skalnega polja |
| šopi nad gozdno mejo (4100–5300 m) | temno zeleni, nekateri na snegu | rumenkasto olivni in svetlejši (isti šop pri 5300 m: svetlost 66 → 103); na snegu jih ni, razen v pasu, kjer lahko zapelje avto | barva Sentinel-2 (1,11 / 0,97 / 0,85) |

Modri kanal tal ob cesti (povprečje kanalov = 1), prej → zdaj: 500 m 0,55 → 0,61; 2600 m (desno) 0,70 → 0,79; 3100 m 0,74 → 0,80; 4500 m 0,73 → 0,78; 5300 m 0,80 → 0,83. V gozdu je pri topli jutranji svetlobi pravi cilj okoli 0,65.

**Kaj je kje.** Vse je v `js/world-pikes.js`: tla (`pkGround16`), asfalt (`pkRoad11`), rastje (`plTex`, `plTuft`, `plMat`, ključ `pkListje5`; drobno rastje `pkVeg`, ključ `pkVegL4`), skalno polje (`pkBlokTex`, `plBloki`). Odtenki rastja so v senčniku in ne v barvah točk, ker `tools/pikes-hribi.mjs` po barvi točk loči liste od ovir; `def.hills` je zato ostal enak. Makadamska različica `pikesg` dobi ista tla, oblike rastja in skale; asfalta in rumenkastega odtenka šopov nad gozdno mejo ne (svetlejši šopi so tudi tam).

**Meje risanja** (telefon, `perf.test.mjs`): klicev 134, največ 176 (enako kot v golden); oglišč 433 → 455 tisoč, največ 519 → 531 tisoč. Golden vrednosti `kverts` in `maxKverts` za `pikes` ter odtis sveta v `world.test.mjs` bo treba osvežiti.

**Ostane za 2. krog** (podrobnosti): zaključene razpoke na vkopanih brežinah, obrežje in gladina zbiralnika, listje trepetlik, enakomerno raztreseni kamenčki v visokogorski travi in ostri robovi snežnih zaplat.

## Dvajseti krog videza: podrobnosti (P18, 2. krog; 1. 1. 2027, ista veja)

Izhodišče je stanje po 1. krogu (`a460fce4`). Potek, širina, fizika, `def.hills` in 11 m ob zbiralniku ostanejo enaki.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| zbiralnik (200 m): obrežje | raven siv pas z ostrimi trikotniki, skale enake velikosti, trstje in šop rumenih stožcev | gladka brežina: ob vodi moker temen pesek, nad njim svetel grušč, ki preide v tla; ob vodi drobni in večji granitni kamni; trstja ni | pas nad gladino (nihanje vode v vodnem zbiralniku) je ocena |
| zbiralnik: gladina | enaka modra ploskev z redkimi črtami | valovanje v več smereh s sunki vetra; ob bregu se vidi dno, globlje temnejša; pod majhnim kotom odseva nebo | ocena |
| vkopane brežine (1500–2600 m) | sklenjene temne razpoke, kot razpokano blato, ponekod kot narisan obris | droben rjavkast grušč in pesek; razpokana skala samo tam, kjer je brežina zares strma | granit Pikes Peaka razpada v grob gramoz (USFS) |
| debla (smreka, bor, trepetlika) | ob tleh oglata svetlorjava škatla, lubje rumenkasto | deblo gre v tla brez škatle, lubje sivorjavo | ocena |
| stari bori *Pinus aristata* ob gozdni meji | gladko, enakomerno deblo | neravno deblo z golim sivim lesom in pasovi lubja | ocena |
| brin v podrasti | nekaj velikih zelenih listov iz ene točke | nizek razprostrt grm iz igličastih poganjkov, v sredini najvišji; na strmih brežinah ga ni | FEIS: nizek polegel grm z igličastimi listi, do 1,5 m visok in 2–4 m širok |
| preproge vednozelenega gornika | velike svetle krpe | temnejše, iz drobnejših listov | ocena |

Obris jezera, pregrada, napis, potok in ribiča so na istih mestih. Kjer trikotniki tal (mreža 5 m) segajo nad brežino, se ta dvigne za višino gube (`zg` v `js/world-pikes.js`), zato skoznjo ne gledajo več rjavi robovi. Obrežje dobi tudi makadamska različica `pikesg`.

**Zakaj so bile škatle ob deblih.** Skupna senca ob stiku (`aoWorld` v `js/world.js`) se riše samo ob telesih, katerih spodnji rob je od −0,45 do +0,25 m od tal. Debla se zdaj začnejo 1 m pod tlemi, zato je ob njih ni; skupna koda ostane enaka.

**Kaj je kje.** `js/world-pikes.js`: strma plast tal (`skV`, `skP` v senčniku tal, ključ `pkGround17`; isti vrstici sta tudi v zamenjavah za NIZKO), debla `plDeb`, brin `plBrin`. Ovire in `def.hills` so enake: vse novo stoji več kot 6,5 m za odbojno ograjo ali ohrani stare vogale.

**Viri.** Brin: research.fs.usda.gov/feis/species-reviews/juncom. Granit in tla: www.fs.usda.gov/wildflowers/regions/Rocky_Mountain/PikesPeak (povzetka iskanja, strani nista bili odprti).

**Meje risanja** (telefon, `perf.test.mjs`): klicev 134, največ 176; oglišč 454 tisoč, največ 530 tisoč (`pikesg`: 126, največ 154; 486 tisoč, največ 608 tisoč). Golden vrednosti, ki jih bo treba osvežiti, so iste kot po 1. krogu: `kverts`, `maxKverts` in odtis sveta za `pikes` (za `pikesg` odtis sveta).

**Ostane za 3. krog:** krošnje in debla trepetlik, rumenkasto zeleni kamenčki in svetle blazine v visokogorski trati, gladki beli vrhovi skal pod vrhom, vrbe ob cesti nad gozdno mejo.

## Enaindvajseti krog videza: visokogorska trata, sneg, trepetlike (P18, 3. krog; 1. 1. 2027, ista veja)

Izhodišče je stanje po 2. krogu (`6ae7fabe`). Potek, širina, fizika, ovire, `def.hills`, predmeti ob progi in barva tal (po Sentinelu-2) ostanejo enaki.

| Mesto | Prej | Zdaj | Vir |
|---|---|---|---|
| trata nad gozdno mejo (3700–5300 m) | po vsej površini enako gosti rumenkasto zeleni kamenčki, kot teraco | sklenjena suha trata ostrice z drobnim šumom; vmes obrabljene krpe z drobnim granitnim peskom, večji kamni redki | USGS: suha trata ostrice na položnih pobočjih; na izpostavljenem rastje pokrije le 15–50 % tal, drugo je gramoz |
| skalno polje | ploščati kamni že v trati | samo pod vrhom (začne se pri približno 5350 m proge) | višina kot v 1. krogu |
| snežne zaplate | gladka bela ploskev z ostrim robom | umazan, stanjšan rob, plitve kotanje in prah; bok proti soncu toplejši od boka v senci | ocena |
| skale ob cesti | nad približno 4600 m bela kapa na 6 od 10 skal, del skal z oglatimi ploskvami, temne črte razpok | kapa na približno četrtini skal; zaobljen granit povsod, kjer skala ne stoji v merjeni brežini; razpoke mehkejše | NPS in Blockfield: zaobljeni granitni balvani |
| vrbe in blazine nad gozdno mejo | nekaj svetlih rebrastih listov | nizke blazine iz drobnih listov | ocena |
| cvetje | cel vrh rastline v barvi cveta, kot vijolična ptica | posamezni drobni cvetovi na sivo zeleni rastlini | ocena |
| trepetlike (100–1500 m) | krošnja iz velikih oglatih krp, ob tleh temno deblo | krošnja iz skupin drobnih okroglih listov s presledki; deblo svetlo do tal | FEIS in Silvics: gladko zelenkasto belo do sivo lubje, skoraj okrogli listi 3–8 cm |

**Kaj je kje.** `js/world-pikes.js`: trata in sneg v senčniku tal (`pkTa`, `pkTg`, `pkQ`, ključ `pkGround18`), slike listov (celici 3 in 6 v `plTex`, ključa `pkListje6` in za `pikesg` `pkListje4`), cvetje (`vPlP`, ključ `pkVegL5`), kape `plKapa`, skale `rock` in `ico`. Nad gozdno mejo senčnik tal prebere eno sliko več (drobni pesek), tudi na NIZKI. Spremembe veljajo tudi za makadamsko različico `pikesg`; sliko drobnih listov dobijo vrbe iz `plMat` samo na asfaltni.

**Viri.** Trepetlika: research.fs.usda.gov/feis/species-reviews/poptre, research.fs.usda.gov/silvics/quaking-aspen. Trata: www1.usgs.gov/csas/nvcs/unitDetails/857556 (povzetki iskanja, strani niso bile odprte; podatka samo za Pikes Peak ni bilo).

**Meje risanja** (telefon, `perf.test.mjs`): klicev 135, največ 176; oglišč 456 tisoč, največ 530 tisoč (`pikesg`: 126, največ 154; 486 tisoč, največ 608 tisoč). Golden vrednosti, ki jih bo treba osvežiti, so iste kot po 1. krogu: `kverts`, `maxKverts` in odtis sveta za `pikes` (za `pikesg` odtis sveta).

**Ostane za 4. krog:** mlade smreke z velikimi svetlimi vejami pri 2600 m, okrogle temne krošnje borov na gozdni meji, svetel in raven sneg pri 5300 m, šopi trave v vrstah v zavoju pri 2900 m.

## Bolj zelena tla (P18, popravek 2. kroga; 1. 1. 2027, ista veja)

Uporabnik: 1. krog »preveč rjavo, malo bolj zeleno«, 2. krog »potrjeno, a tla prej še bolj zelena«. Spremenjena so samo tla in nizko rastje asfaltne proge.

**Zakaj so bila rjava.** Barva tal je bila izmerjena na posnetkih Sentinel-2 s 13. 8. in 2. 9. 2025 (`PKS2`), ko je trava že suha. Dirka je konec junija, na začetku rasti. Satelitska barva ostane podlaga za pesek, grušč in skalo, trava čez njo pa je junijska; njen odtenek je ocena.

Barva tal levo ob cesti na sliki (rdeča/zelena/modra, deljeno s svetlostjo; zelena nad 1 pomeni zelena tla):

| Mesto | Prej | Zdaj |
|---|---|---|
| 500 m, gozd | 1,26/0,94/0,62 | 1,09/1,05/0,51 |
| 1500 m, gozd | 1,17/0,97/0,69 | 1,04/1,06/0,59 |
| 2600 m, gozdna meja | 1,11/1,00/0,71 | 0,99/1,08/0,64 |
| 3100 m, prve trate | 1,10/0,98/0,80 | 1,03/1,04/0,71 |
| 3700 m, tundra | 1,11/0,97/0,89 | 1,04/1,02/0,79 |
| 4500 m, tundra | 1,12/0,98/0,78 | 1,07/1,02/0,71 |
| 5300 m, tundra pod skalnim poljem | 1,11/0,98/0,83 | 1,05/1,02/0,77 |

- V gozdu je trava hladnejše zelena, v tundri bolj rumenkasta. Vmes ostanejo krpe peska in kamenčkov; strme brežine so zelene samo na robovih.
- Proti skalnemu polju pod vrhom (od okoli 5000 m) zelena pojema; vrh ostane rožnat granit, sneg in asfalt sta enaka.
- Šopi trave, grmi, blazine in polje drobnih rastlin dobijo enak zelen odtenek.
- Trava ima svojo sliko: bilke v šopih, gledane od zgoraj (`pkTrava`, četrti kanal slike kamenčkov `pkRub`, brez dodatnega branja slik). V prvi poskusni različici je ton jemala s slike kamenčkov in je bila videti kot zeleni prodniki. Kamni, ki štrlijo iz trave, ostanejo rožnat granit.
- Ob taleči se snežni krpi ostanejo tla rjava, na zelo svetlih usekih na soncu je trava nekoliko temnejša.

**Kaj je kje.** `js/world-pikes.js`: zadnja plast senčnika tal (`pkZel`, ključ `pkGround19`), odtenki rastja v `plMat` (`pkListje7`) in v polju drobnih rastlin (`pkVegL7`). Jakost je ena številka, `PK_ZEL`: 0 je stanje prej, 1 zdaj, 1,3 še gostejša trava. Barve oglišč so nespremenjene, zato ostanejo `def.hills` in ovire enaki. Na makadamski progi je jakost 0.

**Meje risanja** (telefon, `perf.test.mjs`): klicev 135, največ 176; oglišč 456 tisoč, največ 530 tisoč, v mejah natančnosti meritve enako kot po 2. krogu (`pikesg`: 126, največ 154; 486 tisoč, največ 608 tisoč). Golden vrednosti, ki jih bo treba osvežiti, so iste kot po 1. krogu.

## Podrast in drevesa v gozdu (P18, 4. krog; 1. 1. 2027, ista veja)

Primerjava na 16 mestih po celi progi: tla, cesta in skale nad 4000 m ustrezajo, največje razlike so bile v gozdu in na njegovem zgornjem robu (skoraj polovica proge).

| Kaj | Prej | Zdaj, kot v resnici |
|---|---|---|
| borovci ob drevesni meji (*Pinus flexilis*) | krogle na palicah | neenakomerna krošnja od tal, več vrhov, veje z iglicami |
| debla borovcev ob cesti | raven tanek stožec | razširjena pri tleh, neenaka, sivo rjava |
| smreke in borovci v senci | skoraj črni | temno zeleni: svetloba neba gre skozi krošnjo, konci vej so svetlejši; v dežju in ponoči, ko ni sonca, je dodatek skoraj nič, da se krošnje ne zlijejo s travo |
| vednozeleni gornik (*Arctostaphylos uva-ursi*) | veliki črni listi, raztreseni po tleh | nizka preproga drobnih usnjatih listov |
| navadni brin (*Juniperus communis*) | sivi »lokvanji« | nizek razprostrt grm drobne teksture |

Poskus z novimi šopi trave in grmi je bil od daleč slabši (temne krpe v obliki lista), zato ostanejo kot v 3. krogu.

**Kaj je kje.** `js/world-pikes.js`: celica 7 slike rastlin v `plTex()` (kos borove krošnje; visoki bori ostanejo pri celici 2), `plBor` (borovec), `plDeb` ob borovcu (deblo), `plCon` (`sv`: svetlost smrek), `plMat()` (odtenek iglic in svetloba neba v krošnji, samo `pikes`), `plMatFlat` in `plBrin` (celica 5,75: trava od zgoraj). Vse velja samo za `pikes` (`PK_REDKO`), makadamska različica je nespremenjena.

**Meje risanja.** Brez novih klicev risanja: na telefonu `pikes` 135 klicev (največ 176), 454 tisoč oglišč (največ 530), `pikesg` nespremenjeno 126 (154) in 486 tisoč (608); senčilnik rastlin na progi `pikes` je `pkListje10`. Bregovi za fiziko (`def.hills`) so enaki (1298 vzorcev, 0 razlik). Spremeni se samo prstni odtis sveta v golden posnetkih.

Viri: FEIS in Silvics (Forest Service, ZDA) za *Pinus flexilis*, *Arctostaphylos uva-ursi* in *Juniperus communis*, NPS (Bryce Canyon) za krošnjo bora; samo besedilo, brez fotografij.

## Nad gozdno mejo (P18, 5. krog; 1. 1. 2027, ista veja)

Primerjava na 12 mestih po celi progi, tudi v dežju, ponoči in na šibki napravi: po popravkih v gozdu so največje razlike ostale med gozdno mejo in 5300 m proge (ruša brez kamnov, prečiste skale, okrogle nizke smreke).

| Kaj | Prej | Zdaj, kot v resnici |
|---|---|---|
| ruša nad gozdno mejo | gladka zelena ploskev | v rušo vdelani kamni v skupinah, več na melišču, manj v gosti travi |
| granitne skale | čist, enakomeren kamen | tanke sivo zelene skorje lišajev in posamezne okraste lise zemljevidnega lišaja (*Rhizocarpon geographicum*), vedno več od gozdne meje navzgor (umirjeno po potrditvi, spodaj) |
| nizke smreke ob gozdni meji (krummholz), dlje od ceste | okrogli grmi | nizke goste žive meje, na vetrni strani nižje, nekatere z enostranskim vrhom |
| posušena debla | rjav stožec s tremi palicami | srebrno siv les z odlomljenim vrhom in kratkimi golimi vejami |
| rob snega na strmem bregu | raven | nazobčan, kot na položnem |

Nizke smreke tik ob cesti (do 30 m) ostanejo kot v 4. krogu: nova oblika je bila od blizu videti kot ostri listi.

**Kaj je kje.** `js/world-pikes.js`: senčilnik tal (`pkKa`, `pkKc`, `pkKw`: kamni v ruši iz slike `pkBlokTex`; `pkSm`: rob snega), `plSkMat()` (`skHi`, `skLi`: lišaji), `pkPine` (nizke smreke pri `far` ≥ 1, posušena debla s `plDeb`). Vse velja samo za `pikes` (`pkZel`, `PK_REDKO`), makadamska različica je enaka na točko natančno.

**Meje risanja.** Brez novih klicev risanja: na telefonu `pikes` 134 klicev (največ 176), 456 tisoč oglišč (največ 530), `pikesg` nespremenjeno 126 (154) in 486 tisoč (608); senčilnika sta `pkGround20` (obe cesti) in `pkSkala3` (samo `pikes`). Na šibki napravi kamni nimajo sence in lišaj ne bere dodatne slike. Bregovi za fiziko (`def.hills`) so enaki (1298 vzorcev, 0 razlik). Spremeni se samo prstni odtis sveta v golden posnetkih.

Viri (samo besedilo, povzetki iz iskalnika, brez fotografij): NPS (Rocky Mountain), Colorado State University in Colorado College za gozdno mejo in krummholz, Journal of Glaciology in BLM za lišaje na granitu.

## Predaja po 5. krogu (P18; 1. 1. 2027 ob 14.10)

**Narejeno:** pet krogov grafike in bolj zelena tla, koda `5946ec08` in popravek ob zbiralniku, čaka na potrditev uporabnika. Zeleni testi: stamp, pikes, pikesg, pikes-ovire, pikes-hribi, tla-nizka, ograje, gfx, perf.

**Popravljeno po predaji: prod ob zbiralniku** (150–250 m, desno). Od popravka »bolj zelena tla« do 5. kroga (`b5a2b31e`, `60c23952`, `940ce21c`, `5946ec08`) je bil limetno zelen: gole krpe (`pkKrpa`, `PK.gola`) imajo v senčilniku pokritost 0/0 kot odprta tla, zato jih je plast zelenja pobarvala. Zdaj ima obrežje jezera pokritost pod 0 (zadnji parameter `prod` v `pkKrpa`, samo `pikes`), senčilnik tal pa tam zelenja ne nariše (`pkZm`); rob proti travi je neraven. Drugje se ne spremeni nič: pri 100 in 300 m ter na makadamski različici je slika enaka. Ključ senčilnika je `pkGround21` (obe cesti).

**Popravljeno po potrditvi: lišaji na skalah** (naloga 110; veja `popravek/110-pikes-lisaji-0101`). Najbolj pri 3000 m so temno sive skorje in rumeno zelene lise dajale velikim skalam maskirni vzorec. Zdaj so skorje sivo zelene in tanke, lise okraste, oboje manjše in redkejše: skorje pokrivajo okoli 16 % vrha skale (prej 35 %), lise 5 % (prej 9 %), barvni razpon je dva- do trikrat manjši. Na šibkih napravah (NIZKA) pokrivajo skorje prav tako okoli 16 % vrha (prej 36 %), okrastih lis tam ni, kot jih ni bilo prej; slika kamna se še vedno bere samo enkrat. Spremenjena je samo ena vrstica senčilnika skal (`plSkMat()`, `skLi`), samo na progi `pikes`; kamen, trava, tla, oblike in makadamska različica so enaki. Ključ senčilnika je `pkSkala3`. Prstni odtis sveta je na obeh cestah enak kot pred popravkom, zato se golden zaradi njega ne spremeni. Popravek tudi ne doda klicev risanja in oglišč. Test `perf` je za `pikes` na NIZKI pred njim dal 135 klicev in 457 tisoč oglišč, po njem 134 in 456 tisoč, a razlika je iz okvira senc: ta obdrži prejšnjo velikost (`KEEP` v `js/render-senca.js`) in je med zagoni visok 80 ali 96 m, pri obeh različicah. Pri isti kodi sama velikost okvira premakne povprečje za en klic in 3 tisoč oglišč. Testi `stamp`, `pikes`, `pikesg`, `perf`, `pikes-ovire`, `tla-nizka`, `gfx`, `ograje` in `sled-zemlje` so v redu; `world` je rdeč samo zaradi golden, ki je zastarel iz prejšnjih krogov.

**Načrtovano, ni začeto:**
- snežne krpe 4400–6100 m: ravni odrezani robovi in peščene lise ob njih (sneg je utež na 5-metrski mreži); rob naj da zglajeno polje s šumom, ob njem ozek temen moker pas,
- skalno polje pod vrhom 5350–6117 m: zdaj je kot tlak iz ploščatih kamnov; bloki naj bodo do 1–2 m, gostejši, s temnejšimi režami, granit rožnato siv (`pkBlokTex`),
- stari bori 2300–2900 m (`bristle`): tanjše in bolj sivo rjavo deblo, 2–3 vidne veje, krošnja od četrtine višine; samo več kot 8,5 m od ceste, ker se bregovi za fiziko merijo z narisanih oglišč.

**Testi, ki niso tekli:** `gfx2`–`gfx6`, spomin s `pikes`, čas nalaganja. Golden `world` bo rdeč (pričakovana sprememba videza).
