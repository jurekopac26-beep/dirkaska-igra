# Ekstremno vreme, skupina 4: vzhodna Afrika

Raziskava za odločitev V3 (#1343): kjer snega v resnici ni, zime v meniju ni, namesto nje ima država svoje ekstremno vreme. Brez kode. Stanje 2. 12. 2026.

**Ocena, ali sneži** (iz stolpca »Sneg v resnici« v `docs/dez-sneg.md`, veja `dez-sneg/popis-2-12`): za vse tri proge je ocena »ne«, viri jo **potrjujejo**.

| Proga | Višina proge | Sneg v resnici | Predlog za meni namesto zime |
|---|---|---|---|
| Ngorongoro, Tanzanija | ~1.800–2.170 m (rob kraterja ~2.280 m) | **ne** (potrjeno) | megla na robu kraterja ali naliv dolgega deževja |
| Mombasa, Kenija | ob morju, ~0–20 m | **ne** (potrjeno) | naliv dolgega deževja ali močan južni veter (kusi) |
| Kanaba, Uganda | ~2.000–2.310 m | **ne** (potrjeno) | nevihta s točo in plazovi ali jutranja megla |

Številke brez vira so označene kot **ocena** in jih je treba pred kodo preveriti.

## Ngorongoro, Tanzanija

**Sneg: ne.** Proga je 3° južno od ekvatorja na 1.800–2.170 m, rob kraterja ~2.280 m, dno kraterja ~1.800 m (W2). Na tej višini v tropih sneg ne pada. V regiji sneži samo na najvišjih vrhovih nad ~5.000 m, daleč od proge. Ponoči v suhi dobi je na robu blizu ledišča (W2 opisuje zmerno podnebje visokogorja). **Slana** je mogoča, a je viri z licenco ne potrjujejo.

1. **Jutranja megla in oblaki na robu kraterja**
   - Letni čas: vse leto, najpogosteje v suhi dobi junij–september in zjutraj.
   - Pogostost: pogosto, zjutraj skoraj vsak dan. To je **ocena**: vir opisuje, da oblaki zjutraj pogosto povsem pokrijejo stene kraterja in se prelivajo čez rob (W3).
   - Veter: šibek do zmeren. W2 omenja močne vzhodne vetrove v okrožju.
   - Padavine: rosenje iz megle, brez pravega dežja.
   - Vidljivost: zelo slaba na robu, pod ~100 m (**ocena**), niže proti dnu se zjasni. Megla teče čez rob kot slap.
   - Videz: siva bela plast, ki se preliva čez rob; drevesa gozda na robu izginjajo v sivini; spodaj v kraterju sonce. Pri spustu (proga je spust) avto iz megle zapelje na svetlo.
   - Oprijem: rahlo zmanjšan, ker so tlakovci (`surface=sett`) vlažni. Glavna težava je vidljivost, ne oprijem.
2. **Naliv dolgega deževja**
   - Letni čas: dolgo deževje marec–maj, kratko deževje november–december. Junij–september je suho (pod ~20 mm na mesec).
   - Pogostost: več nalivov na teden v marcu–maju (**ocena**). Dež pada predvsem v kratkih, močnih plohah, ne kot dolgotrajno rosenje.
   - Količina: v okrožju 800–1.000 mm na leto (W2), na rob kraterja pade več (**ocena**).
   - Veter: sunki ob plohi.
   - Vidljivost: med plohe kratko pod ~200 m (**ocena**).
   - Vpliv na ceste: upravljavec zavarovanega območja ob obilnem dežju zapira poti zaradi poplavljenih odsekov (T1).
   - Videz: temni oblaki nad robom, curki vode in rdeče-rjavo blato na robovih ceste, luže v kolesnicah.
   - Oprijem: močno zmanjšan na mokrih tlakovcih in blatu ob robu. Primerno za spust, kjer se zavira.

## Mombasa, Kenija

**Sneg: ne.** Mesto je na obali Indijskega oceana na ~4° južno, s tropskim podnebjem z mokro in suho dobo (Köppen As) (W1). Ni nobenega zapisa o snegu ali toči v mestu.

1. **Naliv dolgega deževja**
   - Letni čas: dolgo deževje od sredine aprila do konca maja, krajše deževje oktober–november. Na obali je vrh maja, ne aprila kot v notranjosti (K1).
   - Pogostost: v maju dežuje večino dni (**ocena**).
   - Količina: po normalah 1991–2020 (letališče) je maj najbolj moker mesec s ~235 mm, april ~154 mm, letno ~1.073 mm; februar ~14 mm (W1). Dnevne količine občasno presežejo 200 mm.
   - Vpliv na ceste: nacionalna meteorološka služba opozarja na hudourniške poplave, tudi na krajih, kjer ne dežuje močno; ceste v mestu so poplavljene, promet je oviran (K1).
   - Veter: sunki ob nevihtah.
   - Vidljivost: med nalivom slaba, ~100–300 m (**ocena**).
   - Videz: voda stoji ob robnikih in v krožišču, curki z obzidja trdnjave, temno morje v kanalu, svetleč asfalt.
   - Oprijem: najslabši od vseh treh prog, ker je asfalt v mestu gladek in pri stoječi vodi pride do **vodnih blazin** (aquaplaning). To je v igri že delno pokrito z dežjem. Nov je samo nivo »poplava«.
2. **Močan južni veter (kusi)**
   - Letni čas: jugovzhodni monsun (kusi) piha od maja do začetka oktobra, severovzhodni (kaskazi) od novembra do marca (W1, W4). Najmočnejši je maja–avgusta.
   - Pogostost: več dni zapored, večkrat na sezono. Nacionalna služba izda opozorilo za močan južni veter in visoke valove (K2).
   - Veter: sunki **nad 35 vozlov (~65 km/h)**, valovi ~2 m (K2). Ob opozorilih so javne plaže zaprte.
   - Padavine: večinoma brez, občasne kratke plohe.
   - Vidljivost: dobra do zmerna, z meglico morske soli nad obalno cesto.
   - Videz: palme upognjene in plapolajoče, bela pena in pršec ob obalni cesti in kanalu, prah in listje po cesti, hitri nizki oblaki.
   - Oprijem: suh asfalt ima normalen oprijem. Bočni sunki potiskajo avto na odprtih odsekih ob obali, pesek in pršec na cesti pa oprijem zmanjšata. **Opomba**: bočni veter bi bil sprememba fizike vožnje; po CLAUDE.md je dovoljena samo v okviru izjeme »Dež in sneg«, zato za kodo potrebuje odločitev.

## Kanaba, Uganda

**Sneg: ne.** Prelaz Kanaba je na ~2.300 m, ~1° južno od ekvatorja, med Kabalejem in Kisorom. Kabale (~2.000 m) ima zmerno gorsko podnebje (Köppen Cfb). Najnižja izmerjena temperatura je 2,0 °C (normale 1961–1990) (W5). Sneg tam ne pada. Na tej širini sneži samo na vrhovih Rwenzorija nad ~4.500 m, ki so daleč od proge.

1. **Nevihta s točo, nalivi in plazovi**
   - Letni čas: deževni dobi marec–maj in september–november. Najbolj mokri so marec, april in oktober, najbolj suha junij–julij (W5).
   - Pogostost: ~115 deževnih dni na leto, ~1.016 mm letno (W5).
   - Toča: profil nevarnosti za okrožje Kabale (vladni urad za ukrepanje ob nesrečah) našteva **točo** in nalive med podnebnimi nevarnostmi, **plazove** pa med geomorfnimi (U2). Pogostosti toče vir ne navaja, zato je to **ocena**: nekajkrat na leto, v deževni dobi.
   - Vpliv na cesto: Kigezi je zaradi strmih pobočij in obilnega dežja nagnjen k plazovom. Nacionalna meteorološka služba jih napoveduje za gorata območja (U1). Oktobra 2025 so plazovi po nalivu zaprli dele ceste Kabale–Kisoro, torej prav ceste proge (U3).
   - Veter: sunki ob nevihti, poleg tega so tu pogoste strele (U1).
   - Vidljivost: v toči in nalivu pod ~100 m (**ocena**).
   - Videz: bela zrna toče na rdeči prsti in na terasah, kalna voda po jarkih, blato in kamenje plazu, ki deloma prekrije pas, temni oblaki nad Virungami.
   - Oprijem: toča na asfaltu deluje kot kroglice, oprijem je zelo nizek, dokler se ne stali. Blato na odsekih s plazom ima nizek oprijem, mokri asfalt srednjega.
2. **Jutranja megla**
   - Letni čas: vse leto, najpogosteje v deževnih dobah in zjutraj.
   - Pogostost: Kabale je znan po hladnem, pogosto meglenem podnebju, z meglo zjutraj (W5).
   - Veter: brez ali šibek.
   - Padavine: rosenje iz megle.
   - Vidljivost: v dolinah in na prelazu pod ~100 m (**ocena**), med terasami se megla dviga v pasovih.
   - Videz: jezera in terase pod prelazom skrite v belem morju megle, vrhovi gozda Echuya molijo iz nje.
   - Oprijem: rahlo zmanjšan zaradi vlažnega asfalta. Glavni izziv je vidljivost.

## Povzetek za odločitev

- Vse tri ocene »ne« so potrjene. Za nobeno od teh prog **zima in sneg ne bi bila resnična**.
- Ngorongoro in Kanaba imata podobno vreme (gorska megla, nalivi), zato bi bilo dobro, da se razlikujeta: Ngorongoro **megla čez rob kraterja**, Kanaba **toča in plaz**. Mombasa je edina obalna, zato **južni veter in poplava**.
- Bočni veter (Mombasa) spreminja fiziko vožnje, zato je pred kodo potrebna odločitev. Ostalo je predvsem videz in oprijem, kar spada pod obstoječo izjemo »Dež in sneg«.
- Odprto: viri z licenco ne navajajo števila dni z meglo, toče na leto ali vidljivosti. Te številke so ocene, zato je za grafiko dovolj kakovostni opis.

## Viri

Wikipedia je pod licenco CC BY-SA 4.0. Dokumenti vladnih služb so javni, licenca pa ni navedena, zato iz njih vzamemo samo dejstva in številke, brez prepisovanja besedila. Strani `en.wikipedia.org` in ugandskega vladnega urada iz te seje niso bile neposredno dosegljive, zato so podatki vzeti iz izvlečkov iskalnika. Pred kodo jih je treba preveriti na strani.

- **W1**, Mombasa, podnebje in tabela 1991–2020 (letališče): https://en.wikipedia.org/wiki/Mombasa (CC BY-SA 4.0)
- **W2**, območje Ngorongoro (višine, padavine v okrožju, vetrovi): https://en.wikipedia.org/wiki/Ngorongoro_Conservation_Area in https://en.wikipedia.org/wiki/Ngorongoro_District,_Arusha (CC BY-SA 4.0)
- **W3**, opis fotografije, jutranji oblaki čez rob kraterja: https://en.wikipedia.org/wiki/File:Ngorongoro-Crater-Morning-Scene.JPG (licenca na strani datoteke)
- **W4**, monsun kusi in kaskazi: https://en.wikipedia.org/wiki/Comoros, https://en.wikipedia.org/wiki/Geography_of_Kenya (CC BY-SA 4.0)
- **W5**, Kabale, podnebje (normale 1961–1990, megla): https://en.wikipedia.org/wiki/Kabale (CC BY-SA 4.0)
- **K1**, kenijska meteorološka služba, sezonska napoved marec–maj za okrožje Mombasa: https://meteo.go.ke/sites/default/files/2025-02/Mombasa%20County%20March%2C%20April%2C%20May%202025%20Seasonal%20Weather%20Forecast.pdf (javni dokument, licenca ni navedena)
- **K2**, kenijska meteorološka služba, opozorilo za močan južni veter: https://meteo.go.ke/weather-warnings/strong-southerly-winds-2/ (javni dokument, licenca ni navedena)
- **U1**, ugandska vlada in nacionalna meteorološka služba, izjava ob sezonski napovedi marec–maj 2026: https://mediacentre.go.ug/uploads/Press%20Statement%20MAM%202026.docx (javni dokument, licenca ni navedena)
- **U2**, profil nevarnosti okrožja Kabale (2016): https://www.necoc.opm.go.ug/HzWestern2/Kabale%20District%20HRV%20Profile.pdf (javni dokument, licenca ni navedena)
- **U3**, ministrstvo za promet, opozorilo o plazovih na cestah Kigezija, oktober 2025 (povzetek): https://allafrica.com/stories/202510070249.html (samo dejstvo, besedilo ni prevzeto)
- **T1**, zapiranje poti ob obilnem dežju na območju Ngorongoro (upravljavec zavarovanega območja, povzetek): https://www.thecitizen.co.tz/tanzania/news/national/traders-count-their-losses-as-rains-ravage-roads-markets-4606316 (samo dejstvo, besedilo ni prevzeto)
