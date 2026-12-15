# Canaries, Sveta Lucija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `canaries` (`js/tracks/canaries.js`)

Obalna cesta na zahodni obali Svete Lucije od vasi Canaries proti severu (proti Anse La Raye), v pravem merilu. Proga se začne nad zalivom Canaries (44 m), gre po gozdnatem grebenu do 177 m, mimo razgledišča in skozi zaselek Anse La Verdue, se spusti v dolino (82 m) in se po serpentini spet vzpne do cilja na 178 m: 4,98 km, ovinkasta ves čas, z naklonom do 12 %. Vozi se po levi. Kartica proge je ena, na njej pa so štirje načini:

- **Dirka**: tekmeci (v meniju *Opponents* največ 85: za ciljem je ~190 m ceste; `maxRivals`), start nad zalivom, en vzpon do cilja. Po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke, lestvica, duh in medalje (zlata 2:45, srebrna 2:54, bronasta 3:07, v dežju 3:20 / 3:30 / 3:45; pozimi 3:14 / 3:23 / 3:38, v snegu 3:59 / 4:10 / 4:29; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti: avtomobili, kombiji in poltovornjaki, nekaj tovornjakov in motoristov, redki kolesarji.
- **Policija**: beg pred policijo do cilja (generičen napis POLICE, brez imena ali znaka službe), v rezultatih »Do Anse La Raye v …«.
- **Imena pod uro**: Canaries (60 m za startom, vas ob zalivu), Nad zalivom (575 m, hiše na pobočju 90 m nad zalivom), Deževni gozd (950 m), Greben · 177 m (1.780 m), Razgledišče (1.940 m, OSM `tourism=viewpoint` 2 m levo od ceste), Čez potok (2.259 m), Anse La Verdue (2.734 m, OSM `place=hamlet` 17 m levo), Dolina · 82 m (4.040 m) in Serpentina (4.200 m, zavije za ~170°); komentator ima ob vsakem 2–3 svoje stavke.
- **Prelet proge**: pred novim kronometrom kamera preleti progo od starta do cilja (kot na Katu-Jaryku, `def.fly`) z napisi Nad zalivom, Deževni gozd, Razgledišče, Anse La Verdue in Serpentina ter višino; tipka ga preskoči.
- **Oblika in višine**: sredinska črta iz OpenStreetMap (zglajena), višine iz Copernicus DEM GLO-30 (očiščene; ob cesti, kjer model zaradi gozda leži previsoko, so spuščene na model terena: `do_modela` v `tools/proga/proge.json`). OSM nima širine ceste; v igri je cesta široka 9 m.

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js`, lasten svet `js/world-canaries.js`, videz `PL_LOOK.canaries`; raziskava: [canaries-raziskava.md](canaries-raziskava.md)):

- **Deževni gozd**: drevesa 8–22 m z vitkim deblom, vejami in široko krošnjo, posamezna velikanska nad krošnjami (22–28 m); višina po karti višin krošenj (Meta/WRI), najvišji gozd med 900 in 1.500 m.
- **Vas ob zalivu**: hiše iz OSM kot lesene karibske hiše: pisane stene, pločevinaste štirikapne strehe s progami in rjastimi ploščami, betonski stebri na pobočju, veranda proti cesti z ograjo, polkna; večje hiše z zidanim pritličjem; pločevinaste lope. Ob hišah bananovci, palme in sadno drevje. Na plaži zaliva do 7 lesenih pirogov.
- **Palme**: kokosove palme ob obali in pod ~25 m.
- **Morje**: Karibsko morje pod obalo na levi (ravnina morja na 0 m); obzorje je pravi teren ~9 km naokoli (Copernicus DEM).
- **Cesta**: bela prekinjena sredinska črta (3 m / 9 m, v serpentini neprekinjena) in bele robne črte, kot na otoku; prst, ki jo dež spere na cesto, zakrpan in na robovih načet asfalt (`CESTE.canaries` v `js/world-cesta.js`); jeklena ograja nad prepadi, kjer teren pada (padca čez rob ni).
- **Bankina in obcestje** (15. 12. 2026): po OSM cesto skoraj povsod obdajata gozd (`natural=wood`, 3–30 m od ceste) in naselje (`landuse=residential`, 3–9 m), trava (`landuse=grass`) je 3 m od ceste; peščenih ali kamnitih bankin OSM ne kaže (ni `barrier`, `kerb` ali jarkov). Zato je bankina zdaj travnata z rdečo prstjo in listjem namesto svetlega peska in sivih lis: lastna barva bankine (`PL_LOOK.canaries.verge`), satelitski posnetek ob cesti le 25-odstotno (njegove 10-metrske pike so napol asfalt, `satNear`), njegove svetle pike (strehe, beton) potemnjene (`satL`), robnik makadama siv; lise ob cesti (`js/world-chase-bt38.js`) zatemnjene in ne posivele, kamnitih plošč ob cesti malo (`js/world-chase-bt8.js`). Približek: zmes trave, prsti in listja ni izmerjena, je po rabi tal iz OSM.
- **Dirka**: start z lučmi, portali kontrolnih točk z višino, cilj s tablo CANARIES · SAINT LUCIA, transparent CANARIES · ANSE LA VERDUE (samo zemljepisna imena), malo gledalcev ob startu in cilju.
- **Dan dirke** (`js/world-canaries-dan.js`, 9. 12. 2026; možnosti `?dan=a|b|c`, odločitev `canaries-dan-dirke` v `docs/vprasanja.md`): na tej cesti ni bilo prave dirke, zato po regijski praksi (relije na Barbadosu: trak in redarji; smernice FIA: bale slame ali vodne pregrade). Privzeto b (odločitev 9. 12., #1621): samo beli policijski avto, zapora in stožci na obeh koncih; možnost a (`?dan=a`): rdeče-beli trak na kolih v vaseh in ob startu in cilju, 11 redarjev z rumeno zastavo, tri strehe (start, Anse La Verdue, cilj), stožci, bale slame na zunanji strani lasnice; vse za črto ograje, brez napisov. Barve traku in jopičev v regiji niso preverjene (približek).
- **Približki**: drevesa, palme, grmovje in hiše so razporejeni po rabi tal in obrisih iz OSM, ne po resničnih legah; hiše so generične.
- **Pravno**: samo zemljepisna imena (Canaries, Anse La Verdue, Anse La Raye, Sveta Lucija); brez imen gora po osebah, lokalov in trgovin ob cesti.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py canaries --zapisi`, nastavitve v `tools/proga/proge.json`, vmesni podatki v `tools/canaries/`). Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js canaries`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 8 m od roba): izletna cona je.
