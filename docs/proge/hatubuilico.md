# Hatubuilico, Vzhodni Timor (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `hatubuilico` (`js/tracks/hatubuilico.js`)

Strma ozka gorska cesta iz zemlje in kamenja pod Ramelau, najvišjo goro Timorja, v pravem merilu: izsek 7,5 km, od tega 7,15 km dirke (možnost 1 vprašanja p15-hatubuilico, odgovor 29. 11. 2026). Proga se začne na grebenu nad vasjo (~2100 m, ~8,88° J, 125,54° V). Od tam se po serpentinah med evkalipti spusti do brodu na dnu doline (~1875 m, ~3,2 km). Nato pelje skozi vas Hatubuilico, mimo cerkve in pokopališča, in se strmo dvigne do vrat pod Ramelau. Cilj je na ~2230 m.

- **Dirka**: tekmeci po izbiri v meniju (*Opponents*, največ 80), štart na grebenu, en prehod do cilja. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje. Medalje: zlata 4:42, srebrna 4:56, bronasta 5:19; v dežju 5:48 / 6:06 / 6:33. Zlato je čas relijskega avta na avtopilotu.
- **Promet**: dvoboj z enim tekmecem po odprti cesti (motorji, poltovornjaki, vaški kombiji, kak tovornjak), **levi promet** kot v Vzhodnem Timorju.
- **Policija**: beg pred policijo proti Ramelau; patrulje imajo samo generičen napis POLICE.
- **Imena pod uro**: Greben nad vasjo, Serpentine nad dolino, Brod, Hatubuilico, Vzpon proti Ramelau, Pod Ramelau. Samo zemljepisna in opisna imena, brez imen gostišč in drugih ustanov.
- **Oblika in višine**: sredinska črta iz OpenStreetMap (ceste in kolovozi v vrstnem redu vožnje), zglajena. Po meritvah 81 ovinkov in 7 lasnic, najdaljša ravnina 150 m. Cesta je ozka (v igri ~9 m za dirko, v lasnicah širša). Višine iz Copernicus DEM GLO-30, očiščene, naklon največ 12 %.
- **Lasnici, kjer sta kraka tik drug ob drugem** (popravek 23. 12. 2026; dolžina dirke, širine in višine so enake, vožnja se spremeni samo v ostrem zavoju):
  - ~1,44 km od začetka črte (~1,31 km od štarta): ostri zavoj je tudi v OpenStreetMap (stik poti 660012584 in 1206300752). Kraka sta razmaknjena (odločitev uporabnika 23. 12. 2026, `hatubuilico-serpentina`, možnost 2). Vozišče, bankina in nasip se zdaj končajo na polovici med krakoma, višinsko razliko premosti zemeljska brežina med krakoma (prejšnji oporni zid je bil ocena brez vira, v OpenStreetMap ga ni, in je v vrhu ovinka segal na cesto, zato je odstranjen), teren ob spodnjem kraku ostane pod cesto.
  - ~7,4 km, za ciljem: črta gre po pravi cesti (pot 43699619) okoli lasnice, ne več po bližnjici pešpoti, zato se cesta ne prekriva več.
  - Kje in za koliko se vožnja spremeni: črta je premaknjena samo 1296–1362 m po štartu, največ 4,4 m od črte v OpenStreetMap (na 1342 m); najmanjši polmer je 9,2 m (prej 5,9 m), med robovoma krakov je najmanj 5,0 m (prej sta se prekrivala za 2,9 m). Točke so v `HAIRPIN` v `tools/hatubuilico/build.py`.
  - Čas relijskega avta na avtopilotu: 279,6 s (prej 285,0 s), v dežju 344,9 s (prej 351,5 s). Vsa razlika nastane v tem zavoju: prej je avto tam obtičal in ga je igra enkrat postavila nazaj na cesto, zdaj zavoj zvozi. Medalje so zato popravljene.
- **Podlaga**: makadam (`roadSurface: 'makadam'`), svetel zdrobljen apnenec čez rdeče-rjavo zemljo, dve kolesnici; ob cesti prod in trava.
- **Brez padca**: kjer pobočje pade (iz višinskega modela, ~5 % dolžine), je ob cesti pocinkana ograja na stebričkih, drugod nizek nasip iz rdeče zemlje in kamenja; nevidna stena proge drži avte na cesti. Padec čez rob je samo na Killarju.
- **Izletna cona** (`docs/proge-po-drzavah.md`): v OpenStreetMap ni ograje, zidu, hiše ali mostu do ~3 m od roba ceste na več kot polovici dolžine, zato se proga lahko začne; izjeme s prepadom ni bilo treba.

Okolica: lastna gradnja `js/world-hatubuilico.js` (`World.ext.hatubuilico`) s skupnimi pomočniki `World.api` in podatki `js/data/hatubuilico.js`.

- **Gore Ainara v sušni dobi**:
  - redki gozdovi visokih evkaliptov s svetlimi gladkimi debli in tankimi sivozelenimi krošnjami nad suho travo, vmes grmičevje;
  - rdeče-rjava prst v brežinah in kolesnicah;
  - daleč za progo greben Ramelau iz višinskega modela.
- **Znamenitosti sredi proge** (do 60 m od ceste, potrdil uporabnik):
  - prehod čez potok (v igri »Brod«, angleško »Stream Crossing«) in kratek betonski most z nizkima zidcema;
  - vas Hatubuilico: majhne bele in pastelne hiše s pločevinastimi strehami, med njimi okrogle koče s slamnato streho (stavbe iz OSM; vozišče z ograjo je v igri širše od prave ceste, zato je 71 od 255 hiš ob cesti odmaknjenih za ograjo, 22 pa izpuščenih, ker zanje ni prostora);
  - bela cerkev (obris iz OSM);
  - pokopališče s poslikanimi grobovi.
- **Živali**: vodni bivoli, konji, koze, prašiči in kokoši ob vasi.
- **Potok na brodu (25. 12. 2026, odločitev d15-hatubuilico A)**: prej je bila voda na cesti oster moder pravokotnik, potok pa se je končal pred njo. Zdaj teče po črti iz OpenStreetMap v enem kosu čez cesto (~3182 m), z mehkimi, vlažnimi robovi; zemeljski nasip je tam, kjer ga potok seka, odprt, vlaga na cesti sledi vodi. Samo videz: oprijem, višina ceste in trki so enaki. Koda: `STREAMS` v `js/world-hatubuilico.js`. Slike: `docs/slike/hatubuilico-potok-brod.webp`. Po neodvisnem pregledu: višina vode se bere z narisanih ploskev bankine, zato zemlja potoka ob cesti ne reže več (prej klin pri 3213–3217 m, manjši tudi pri ~3140, 3380 in 7140 m); pod mostom (~3740 m) in pod nasipi teče potok kot prej skrit. Slika prej|potem (suho, dež) in noč: `docs/slike/hatubuilico-potok-klin.webp`.

Viri (licence v `README.md`, »Zasluge«): OpenStreetMap (ODbL), Copernicus DEM GLO-30 (© DLR e.V., © Airbus Defence and Space GmbH, ESA), ESA WorldCover 2021 (CC BY 4.0), Meta in WRI High Resolution Canopy Height Maps (CC BY 4.0). Podatki: `tools/proga-podatki.py` s `tools/hatubuilico/config.json`, proga: `tools/hatubuilico/build.py`.
