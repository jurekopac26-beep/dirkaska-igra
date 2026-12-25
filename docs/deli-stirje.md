# Štirje deli na element

Uporabnikova želja (25. 12. 2026): vsak del, ki ga lahko zamenjaš na avtu, ima **samo 4 možnosti**, povsem različne: prva osnovna (serijska, zastonj), druga večja in dražja, tretja še večja in dražja, četrta največja, najboljša in daleč najdražja.

Stanje: možnosti, cene, učinki, meni, kariera in stari nakupi so urejeni za vse elemente. **Oblike so zaenkrat izbrane med dosedanjimi 16**; kjer se še premalo ločijo, je naloga spodaj (»Kaj še ni dovolj različno«).

## Pravila

- Podatki: `js/data/deli.js`, vsak element ena kategorija s štirimi možnostmi; prva je serijska (`n: 0`, cena 0).
- **Številka oblike ostane 1–16** (`car.deli.krilo = 10`): po njej riše `js/deli/*.js` in se shrani kariera. Nova oblika za isto mesto = ista številka, spremeni se samo risanje.
- 4. možnost stane vsaj 2,5-kratnik 3. Najboljša ni močnejša od dosedanje najboljše; fizika vožnje je ista.
- Aero paket: 4. je zaklenjen, dokler ni nameščen 3.
- Stari nakupi (`stari` v `js/data/deli.js`, `GarageShop.four`): stara oblika 1–16 se enkrat preslika v najbližjo od štirih, nikoli v slabšo (izjema: krilo ima lahko do 2 km/h nižjo najvišjo hitrost ob boljšem oprijemu). Test: `tests/deli-stirje.test.js`.
- Izjeme: `barva` ostane pri 16 lakih (vprašanje za uporabnika), startna številka in servis nista dela.

## Element × 4

Cena je osnovna (KOLIBRI), dražji avti jo množijo. Velikost: dolžina × višina × širina v cm na KOLIBRIJU, v oklepaju povprečna prostornina na avtih KOLIBRI, PANTER, JASTREB, TITAN, BLISK, LOS 4×4, ZMAJ in LEV (enote merilne mreže; samo za primerjavo znotraj elementa). »Celo kolo« pomeni, da je izmerjeno kolo z gumo, zato se razlika skoraj ne vidi.

### Spredaj

| Element | 1 (serijski) | 2 | 3 | 4 | Velikost 2 / 3 / 4 |
|---|---|---|---|---|---|
| Aero paket (`aero`) | Serijski | Sprednji spojler (oblika 1) · 350 · oprijem +3 % | Športni (oblika 7) · 2.600 · oprijem +7 % · −2 km/h | Karbonski dirkalni (oblika 16) · 20.000 · oprijem +15 % · −5 km/h · −18 kg | 343×6×137 (427) / 348×14×155 (1607) / 354×50×163 (2608) |
| Hauba (`hauba`) | Serijska | Z režami (oblika 2) · 550 · −4 kg · motor hladnejši | Z zajemalko (oblika 7) · 1.100 · −6 kg · moč +1 % | Motošport (oblika 16) · 4.000 · −13 kg · moč +1 % · hitre zaponke | 22×5×103 (118) / 51×13×50 (510) / 76×13×129 (1767) |
| Maska (`maska`) | Serijska | Mrežasta (oblika 3) · 140 · dirkalna mreža | Kromirana (oblika 6) · 380 · kromirane letve | Suhi karbon s svetlobo (oblika 16) · 2.500 · karbon · svetleč rob | 1×16×58 (165) / 1×16×60 (166) / 1×16×59 (247) |
| Žarometi (`zarometi`) | Halogen | Xenon (oblika 9) · 4.000 · bela luč z dnevno lučjo | LED (oblika 5) · 8.000 · bela, hladna luč | Rally (oblika 6) · 20.000 · rumena relijska luč | 3×16×131 (216) / 3×8×132 (198) / 3×22×117 (220) |
| Žmigavci (`zmigavci`) | Oranžne žarnice | Prozorni (oblika 2) · 1.500 · belo steklo, oranžna luč | LED (oblika 5) · 3.000 · bela LED, oranžna luč | Tekoči (oblika 9) · 7.500 · luč steče navzven | 44×28×147 (35) / 45×27×147 (37) / 47×27×147 (41) |
| Relijske luči (`relijske_luci`) | Brez | Dve okrogli, halogenski (oblika 1) · 320 · na odbijaču | Letev s stranskimi (oblika 12) · 1.400 · na strehi · sveti v ovinek | Tovarniški relijski (oblika 16) · 3.500 · najmočnejša luč | 5×15×87 (174) / 12×12×106 (212) / 6×24×132 (649) |

### Zadaj

| Element | 1 (serijski) | 2 | 3 | 4 | Velikost 2 / 3 / 4 |
|---|---|---|---|---|---|
| Zadnje krilo (`krilo`) | Brez krila | Račji rep (oblika 2) · 250 · oprijem +3 % · −1 kg | GT krilo (oblika 10) · 1.100 · oprijem +13 % · −1 kg · −3 km/h | Prototipno (oblika 16) · 6.000 · oprijem +19 % · −1 kg · −7 km/h | 43×18×113 / 54×30×121 / 92×47×135; vrh nad cesto 1,39 (serijski) / 1,50 / 1,67 / 1,84 m |
| Zadnje luči (`zadnje_luci`) | Žarnice | LED (oblika 5) · 3.000 · svetlejša rdeča luč | LED-trak (oblika 8) · 6.000 · luč čez cel zadek | OLED (oblika 13) · 15.000 · izbereš vzorec luči | 3×34×142 (192) / 3×34×142 (213) / 3×34×142 (233) |
| Auspuh (`auspuh`) | Serijski | Dvojni (oblika 3) · 250 · moč +1,5 % · levo in desno | Cel sistem (oblika 10) · 3.300 · moč +3,5 % · −5 kg | Titanov s karbonskimi konci (oblika 16) · 9.000 · moč +5 % · −10 kg | 32×16×97 (171) / 233×16×97 (315) / 233×17×97 (388) |
| Pokrov prtljažnika (`prtljaznik`) | Serijski | Aluminijast (oblika 5) · 600 · −4 kg | Karbonski s spojlerjem (oblika 10) · 1.600 · −6 kg · oprijem +1 % | Motošport (oblika 16) · 4.500 · −10 kg · oprijem +1 % · hitre zaponke | 1×32×111 (713) / 15×81×112 (831) / 15×82×112 (953) |
| Vlečne kljuke (`vlecne_kljuke`) | Serijska | Vlečni trak (oblika 1) · 40 · rdeč trak · samo videz | Zložljiva kljuka (oblika 9) · 140 · zloži se k odbijaču | Motošport (oblika 16) · 350 · spredaj in zadaj · hiter priklop | 2×12×6 (19) / 1×7×6 (13) / 353×21×24 (69) |
| Lovilci blata (`lovilci_blata`) | Brez | Gumijasti, črni (oblika 1) · 80 · samo videz | Dirkalni, 4 mm (oblika 13) · 140 · za makadam · zdržijo skoke | Tovarniški relijski (oblika 16) · 350 · za makadam · najtrdnejši | 1×23×144 (227) / 230×26×144 (485) / 232×27×145 (779) |

### Streha

| Element | 1 (serijski) | 2 | 3 | 4 | Velikost 2 / 3 / 4 |
|---|---|---|---|---|---|
| Strešno okno (`streha`) | Brez | Nagibno kvadratno (oblika 5) · 450 · zračenje | Dvojno drsno (oblika 11) · 1.500 · dve odprtini | S karbonskim okvirjem (oblika 16) · 3.750 · karbonski okvir | 37×3×37 (241) / 58×4×83 (542) / 135×4×100 (1114) |
| Strešna zajemalka (`stresna_zajemalka`) | Brez | Nalepljena dvojna, v barvi (oblika 2) · 160 · moč +0,5 % · v barvi avta | Karbonska z dvema vhodoma (oblika 11) · 480 · moč +1 % · hladnejša kabina | Oblikovana trojna, karbonska (oblika 16) · 3.000 · moč +1,5 % · karbon | 24×4×39 (182) / 38×6×87 (293) / 103×9×53 (887) |
| Antena (`antena`) | Serijska | Kratka antena (oblika 2) · 10 · samo videz · krajša | Antena (oblika 5) · 75 · plavut · samo videz | Dirkalna za radijsko zvezo (oblika 16) · 250 · radijska zveza z ekipo | 6×14×3 (11) / 17×6×6 (36) / 53×15×6 (15) |
| Žaluzije na zadnjem steklu (`zaluzije`) | Črne | V barvi avta (oblika 3) · 110 · sledi barvi avta | Kromirane (oblika 7) · 290 · kromiran sijaj | Suhi karbon, dirkalne (oblika 16) · 730 · −2 kg · oprijem +1 % | 12×45×109 (288) / 12×45×109 (288) / 12×53×109 (434) |

### Bok

| Element | 1 (serijski) | 2 | 3 | 4 | Velikost 2 / 3 / 4 |
|---|---|---|---|---|---|
| Platišča (`platisca`) | Serijska | Kromirana, 3 kraki (oblika 5) · 600 · samo videz | Kovana, mreža (oblika 11) · 5.500 · −9 kg | Karbonska, aero (oblika 16) · 16.000 · −15 kg · manj upora | celo kolo, 287×54×149 (6247) / 287×54×149 (6154) / 287×54×153 (6468) |
| Ogledala (`ogledala`) | Serijska | Kromirani pokrovčki (oblika 2) · 300 · samo videz · krom | Ogledala z LED (oblika 8) · 850 · LED smernik in luč | Motošport (oblika 16) · 3.800 · −3 kg · manj upora | 28×17×174 (174) / 28×17×176 (217) / 28×18×182 (161) |
| Vrata (`vrata`) | Serijska | Jeklena, ojačana (oblika 3) · 600 · jeklo · zdrži več | Vrata z mrežo (oblika 14) · 1.900 · −13 kg · mreža namesto stekla | Motošport (oblika 16) · 4.750 · −15 kg · hiter zapah | 113×79×151 (247) / 109×58×151 (309) / 115×102×151 (1619) |
| Zavore (`zavore`) | Serijske | Športne ploščice (oblika 4) · 200 · +8 % zavorne moči | Dirkalni diski (oblika 8) · 1.500 · +16 % zavorne moči | Karbon-karbon (oblika 16) · 9.000 · +28 % zavorne moči · −14 kg | celo kolo, 287×54×146 (6091) / 287×54×146 (6116) / 287×54×146 (6137) |
| Matice (`matice`) | Serijske | Kromirane (oblika 2) · 50 · samo videz | Zlate (oblika 7) · 110 · aluminij · −0,4 kg | Titanove, mavrične (oblika 14) · 400 · −0,8 kg · mavričen sijaj | celo kolo, 287×54×147 (6081) / 287×54×147 (6086) / 287×54×147 (6083) |
| Gume (`gume`) | Potovalne | Premium (oblika 5) · 400 · suho +4 · mokro +4 · sneg +25 · makadam +20 | Športni komplet (oblika 10) · 1.050 · suho +12 · mokro +12 · sneg +57 · makadam +50 | Ekipni komplet (oblika 16) · 2.700 · suho +30 · mokro +24 · sneg +75 · makadam +65 | ni svoje mreže |

### Barve in skriti

| Element | 1 (serijski) | 2 | 3 | 4 | Velikost 2 / 3 / 4 |
|---|---|---|---|---|---|
| Luč pod avtom (`luc_pod_avtom`) | Brez | Enobarvna (oblika 1) · 2.000 · hladen sij | Barvna RGB (oblika 5) · 4.000 · vse barve | Tekoča mavrica (oblika 11) · 10.000 · barve tečejo okoli avta | ni svoje mreže |
| Nalepke (`nalepke`) | Brez nalepk | Zvezda (oblika 5) · 90 · peterokraka, na haubi | Šahovnica (oblika 7) · 280 · pas čez haubo | Dirkalna podoba (oblika 13) · 800 · vzorec čez cel avto | 26×4×118 (78) / 16×3×122 (124) / 303×84×149 (1472) |
| Zavorne čeljusti (`celjusti`) | Sive čeljusti | Rdeče (oblika 1) · 35 · samo videz | Zlate (oblika 3) · 300 · samo videz | Polirane (oblika 16) · 1.200 · zrcalni sijaj | 246×8×142 (132) / 246×8×142 (132) / 246×8×142 (132) |
| Filter zraka (`filter_zraka`) | Serijski | Športni vložek (oblika 1) · 80 · moč +2 % | S toplotnim ščitom (oblika 8) · 350 · moč +5 % | Dirkalni karbonski (oblika 16) · 2.200 · moč +8 % | 24×8×20 (203) / 50×20×35 (313) / 52×18×36 (427) |
| Čip (`cip`) | Serijski | Vtični modul (oblika 1) · 250 · moč +5 % | Dvojni modul (oblika 3) · 720 · moč +10 % | Tovarniška dirkalna (oblika 16) · 5.000 · moč +16 % | 24×5×14 (27) / 24×5×20 (42) / 46×10×17 (83) |
| Turbo (`turbo`) | Brez / serijski | Športni turbo (oblika 1) · 2.000 · moč +10 % | Komplet z dvojnim vhodom (oblika 12) · 4.800 · moč +20 % · hitrejši odziv | Dvojni, motošport (oblika 16) · 12.000 · moč +25 % | 23×23×27 (94) / 24×23×28 (127) / 24×23×39 (182) |
| Lahek akumulator (`akumulator`) | Serijski | AGM, dirkalni (oblika 4) · 250 · −5 kg | Dirkalni litijev (oblika 9) · 800 · −9 kg | Ekipni (oblika 16) · 2.000 · −14 kg | 18×17×13 (168) / 14×14×10 (112) / 10×10×7 (60) |
| Vzmeti (`vzmeti`) | Serijske | Znižane, 3 cm (oblika 4) · 220 · nižje za 3 cm · oprijem +1 % | Progresivne, 4 cm (oblika 11) · 560 · nižje za 4 cm · oprijem +2 % | Motošport (oblika 16) · 1.400 · nižje za 5 cm · oprijem +3 % | 244×31×114 (563) / 244×32×114 (579) / 244×31×114 (563) |
| Amortizerji (`amortizerji`) | Serijski | Amortizerji (oblika 5) · 900 · oprijem +2 % | Z rezervoarjem (oblika 10) · 2.900 · oprijem +4 % | Motošport (oblika 16) · 9.000 · oprijem +6 % · −4 kg | 239×39×107 (135) / 242×39×108 (242) / 242×39×108 (242) |
| Stabilizatorji (`stabilizatorji`) | Serijski | Zadnji, nastavljivi (oblika 4) · 230 · oprijem v ovinku +1 % | Nastavljivi (oblika 9) · 800 · oprijem v ovinku +2,5 % | Motošport (oblika 16) · 2.000 · oprijem v ovinku +4 % | 15×13×92 (59) / 234×13×93 (152) / 234×13×93 (190) |
| Zamašek rezervoarja (`zamasek`) | Serijski | Kromirana loputa (oblika 4) · 40 · krom | Eloksiran rdeč (oblika 7) · 95 · kovinski sijaj | Sistem za hitro tankanje (oblika 16) · 900 · najhitrejše tankanje | 12×12×0 (26) / 11×11×1 (22) / 15×15×1 (35) |
| Dim gum (`dim_gum`) | Bel | Moder (oblika 5) · 260 · hladen oblak | Rdeč (oblika 6) · 350 · kot ogenj | Mavrični (oblika 14) · 1.000 · barve se menjajo | 49×49×110 (344) / 49×49×110 (344) / 49×49×110 (344) |
| Zatemnitev stekel (`zatemnitev`) | Serijsko steklo | Temna folija (oblika 2) · 35 · prepusti 20 % svetlobe | Srebrna zrcalna (oblika 7) · 75 · srebrn odsev | Kameleon (oblika 12) · 250 · barvni odsev | ni svoje mreže |
| Senčni pas (`soncni_pas`) | Brez | Črn (oblika 1) · 25 · dirkalna klasika | Mavrični prehod (oblika 8) · 50 · mavrica · zbledi | Vrhunski po meri (oblika 16) · 150 · tvoj vzorec · ponoči se sveti | 14×14×127 (196) / 14×14×127 (107) / 14×14×127 (228) |
| Dirkalne črte (`crte`) | Bele | Ozki črti (oblika 1) · 150 · izbereš barvo | Kovinska folija (oblika 7) · 600 · kovinski sijaj | Tovarniške, vrhunske (oblika 16) · 8.000 · ročno delo · kot ogledalo | 339×98×148 (352) / 337×27×148 (390) / 339×98×148 (1087) |

## Kaj še ni dovolj različno (naloge za seje z oblikami)

Merilo: 2 < 3 < 4 na prvi pogled in v obrisu, na vsakem avtu; do 300 trikotnikov nad serijskim, brez novih klicev risanja v dirki. Plošča vseh štirih: `node tools/deli-plosca.mjs <element> --stirje --car kolibri,panter,titan --out docs/slike/stirje-deli`.

**Spredaj** (`js/deli/spredaj.js`, žarometi v `js/deli.js`)
- `aero`: 2 (sprednji rob) se komaj vidi, 3 (rob in pragovi) je šibek; dober je samo 4. TITAN nima mesta (vse štiri enake).
- `hauba`: 2 (reže) je manjša od serijske, 3 (zajemalka) je na KOLIBRIJU videti kot serijska, ki zajemalko že ima. TITAN nima mesta.
- `zarometi`: štiri vrste luči, a isti obris; LED (3) je tanjši od Xenona (2). Na PANTERJU vse zapolnijo isto odprtino.
- `maska`: enaka velikost, loči jih le vzorec; 4 ima svetleč rob.
- `zmigavci`: skoraj enaka velikost (samo steklo in luč).

**Zadaj** (`js/deli/zadaj.js`, krilo v `js/deli.js`)
- `krilo`: raste na vseh 66 avtih, serijsko (ali brez) < 2 < 3 < 4: vrh vsakič vsaj 4 cm višje, 3 in 4 tudi širši od prejšnjega (test v `tests/deli-stirje.test.js`). Mere izhajajo iz serijskega krila avta (tabela `SER` v `js/deli.js`); kjer je serijsko visoko ali širše od pokrova (PANTER, LEV, BIZON, OREL ...), ima račji rep še list na dveh stranicah. GOZDARJEVO serijsko krilo nad kesonom in GAMSOVO sta masivni: 2 je višja in širša, a po prostornini manjša.
- `auspuh`: 2, 3 in 4 so si preveč podobni (4 je 3 v črnem), najbolj na PANTERJU. TITAN nima mesta.
- `zadnje_luci`: isti obris, loči jih samo vzorec luči.
- `vlecne_kljuke`: 3 je manjša od 2.

**Streha** (`js/deli/streha.js`)
- `zaluzije`: 2 in 3 imata isto obliko, ločita se samo po barvi; 4 komaj večja.
- `antena`: 3 (plavut) ima več prostornine kot 4 (visoka palica).
- `streha`, `stresna_zajemalka`: dovolj različni.

**Bok** (`js/deli/bok.js`, platišča v `js/deli.js`)
- `platisca`: štirje različni vzorci, ista velikost; 3 in 4 naj bosta vidno večji (tanjša guma, širši rob).
- `ogledala`: 4 ima manjšo prostornino od 3.
- `zavore`, `matice`: razlika je znotraj platišča in se iz dirke ne vidi; potrebna sta večji disk in čeljust.
- `vrata`: dovolj različna. `gume`: nimajo svoje oblike (samo profil in napis).

**Barve** (`js/deli/barve.js`)
- `celjusti`, `dim_gum`: samo barva, ista oblika. Večja čeljust in gostejši dim po stopnjah.
- `luc_pod_avtom`, `zatemnitev`: brez oblike, štiri vrste (v redu).
- `zamasek`: 3 je manjši od 2. `nalepke`, `crte`: dovolj različne.

**Skriti** (`js/deli/skriti.js`; vidni samo v garaži)
- `vzmeti`: 2, 3 in 4 skoraj enake. `amortizerji`: 3 in 4 imata isto velikost.
- `akumulator`: s ceno se manjša (lažji); vprašanje je, ali naj bo dražji vseeno večji.
- `turbo`: majhna razlika v velikosti, 4 je dvojni. `filter_zraka`, `cip`, `stabilizatorji`: dovolj različni.

**Avti brez vseh mest** (mesto manjka, zato so vse štiri možnosti enake serijski): TITAN (`auspuh`, `hauba`, `aero`), BLISK in več drugih. Garaža takega dela praviloma ne ponudi (`M.def.mounts`); mesta doda seja avta.

## Koda neuporabljenih oblik

Oblike, ki jih trgovina ne prodaja več, so še v `js/deli/*.js` (vsaka seja z oblikami naj izbriše tiste svojega elementa). Zaenkrat jih rišejo še makete delov na regalu in v predalih garaže (`js/garage3d.js`, stare številke; tap odpre najbližjo od štirih) in preverjajo testi delov.

## Slike

Trije avti (KOLIBRI, PANTER, TITAN), vse štiri možnosti drug ob drugem: [krilo](slike/stirje-deli/stirje-krilo.webp), [žarometi](slike/stirje-deli/stirje-zarometi.webp), [auspuh](slike/stirje-deli/stirje-auspuh.webp), [platišča](slike/stirje-deli/stirje-platisca.webp), [hauba](slike/stirje-deli/stirje-hauba.webp), [aero](slike/stirje-deli/stirje-aero.webp).
