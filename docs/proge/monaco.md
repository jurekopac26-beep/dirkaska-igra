# Monte Carlo, Monako (dirka)

[← Vse proge](../../README.md#proge) · proga `monaco` (`js/tracks/monaco.js`)

Ulični krog po Monaku: od ovinka Sainte Dévote po Avenue d'Ostende navzgor na trg Place du Casino, po Avenue des Spélugues navzdol do velike lasnice, mimo Portierja v predor pod pobočjem, na obalo, čez Nouvelle Chicane, po Quai des États-Unis ob pristanišču Port Hercule, mimo bazena (Piscine) in čez ovinek ob pristanišču nazaj na ciljno ravnino. Krog meri 3312 m, cesta je široka 11,6 m, dirka ima 2 kroga. Od 29. 10. do 28. 12. 2026 je bila proga zamrznjena (`test: true`); 24. 12. 2026 je bila po izrecnem naročilu posodobljena okolica, nato še os in višine ceste (vprašanje 1, odločeno B). Od 28. 12. 2026 je običajna proga (odločitev uporabnika: »Monaco gre v igro«).

- **Os in višine**: os je relacija dirkališča iz OpenStreetMap (148194), višine so iz javnega modela IGN RGE ALTI (mediana treh točk čez cesto na vsakih 5 m, v predoru ravna črta med ustjema, nato glajenje). Vrednosti izračuna `tools/monaco/os_igra.py`. Cesta teče od 1,1 do 43,0 m nad morjem, najstrmejši klanec je +10,2 %, spust −8,8 %. Zaradi nove osi so nove še medalje, `recId`, `monaco2`, lega predora, znakov, tabel pred zaviranjem in imen krajev.
- **Kaj se ni spremenilo**: širina ceste, število krogov in fizika vožnje.
- **Mesto ob progi** (`js/world-monaco.js`, podatki `js/data/monaco.js`, orodje `tools/monaco/`): po podatkih OpenStreetMap so postavljeni obala in pristanišče z vodo, 32 pomolov in 699 čolnov na privezih, 1045 stavb po pravih obrisih (višina iz števila nadstropij ali oznake višine pri 402 stavbah, pri 643 ocenjena iz vrste in velikosti), 456 ulic, 105 stopnic, 48 zidov, 20 bazenov, parki in 1265 dreves (278 kartiranih posamezno, 76 iz satelitske pokrovnosti tal ESA WorldCover na mestih, kjer jih OpenStreetMap nima, druga posejana v kartirane parke in vrtove), 20 kartiranih svetilk. Relief pobočij nad mestom in obzorje sta iz Copernicus DEM GLO-30.
- **Upogib na os igre**: preslikava `tools/monaco/warp.py` ostaja v orodju, a je po novi osi skoraj ničelna, ker sta os igre in os iz OpenStreetMap isti; razdalje stran od proge so prave. Stavbe, ki bi segle v pas ceste (11), v drugo stavbo (14) ali v vodo (1), so izpuščene, 23 jih je malo odmaknjenih. Od 26. 12. 2026 je šest izpuščenih narisanih, odrezanih 1,5 m za ograjo (»Posodobitev videza, različica 7«).
- **Predor**: pobočje nad cevjo teče po javnem višinskem modelu, z barvo po rabi tal; stene imajo svetilna telesa in sij, od 26. 12. 2026 tudi obloge v ploščah, dilatacije, kabelsko polico, vrata zasilnih izhodov, omarice in prezračevalne rešetke (razpored in videz ocena, brez napisov). Ko je avto v predoru, strop in pobočje povsem zbledita (kamera za avtom).
- **Tla ob cesti**: asfalt sega do pločnika ob ograji, pločnik ima robnik. Pločniki, trgi, asfaltne ploščadi, zelenice in vodnjaki so po obrisih iz OpenStreetMap (67 ploskev; dve sta gradbišči z golo zemljo).
- **Boksi**: stavba in pas boksov sta po obrisu iz OpenStreetMap; **višina je približna** (7,4 m), ocena so tudi odprtine in širina pasu (5 m). V resnici stavba stoji samo ob dirki; ostane, ker je dan dirke A privzet (odločeno 24. 12. 2026).
- **Noč in dež**: okna stavb in svetilke ponoči svetijo; v dežju veljajo skupne nastavitve igre.
- **Imena krajev** (samo zemljepisna ali opisna): Sainte Dévote, Avenue d'Ostende, Dolgi levi, Place du Casino, Avenue des Spélugues, Velika lasnica, Portier, Predor, Nouvelle Chicane, Quai des États-Unis, Piscine, Ovinek ob pristanišču, Zadnji ovinek. Imena hotelov, lokalov in oseb so iz proge odstranjena.
- **Sponzorske table** starega sveta se v novem ne rišejo.
- **Prehodi za pešce in nadstreški**: 22 prehodov je na mestih iz OpenStreetMap; stavbe z oznako `building=roof` so narisane kot nadstreški na stebrih (višina 4,5 m je ocena).
- **Dan dirke** (`js/world-monaco-dan.js`, `?monacodan=A|B|C|0`, privzeto A): ulice, ki se po OpenStreetMap stikajo s progo, so zaprte. **A**: 32 zapor, 133 pregrad, 64 stožcev, 4 nadstreški, 2 kombija, 32 redarjev, brez gledalcev. **B**: A in še 6 nadstreškov, 7 tribun in 75 gledalcev. **C**: samo 32 zapor in 15 redarjev. **0**: nič. Da se za dirko postavijo tribune, boksi in ograje, je po članku »Circuit de Monaco« (Wikipedia); leg tribun in števila redarjev vir ne navaja, zato so lege ocena (vprašanje 5).
- **Meni**: slika proge (suho, dež), prelet in zemljevid od zgoraj so posneti iz novega sveta (`maketa-menija/orodja`: `dio2.mjs`, `flyover.mjs`, `routes.py`, `wide_map.py`). Okolica na zemljevidu je naslikana po rabi tal in višinah kot pri drugih progah; mesto iz igre je nanjo položeno v pasu 420 m ob progi. Slika, prelet, zemljevid, obris, število ovinkov in višine v meniju kažejo **pravo os**; višina štarta 3,7 m je iz RGE ALTI (odmik višin 0). Različici sta suha in deževna, nočne orodja ne delajo. Posnetek iz helikopterja (`heli-monaco.*`) je posnet znova po pravi osi (`heli.mjs`, suho, podnevi).

## Meritve (24. 12. 2026)

- **Os igre proti OpenStreetMap** (`tools/monaco/os_osm.py`): mediana odmika 0,2 m, 90. percentil 0,3 m, največ 3,5 m (prej 26, 149 in 239 m).
- **Vožnja** (simulacija, 2 kroga, 13 avtov): 36 dirk na novi osi (suho in mokro, tri semena, šest avtov igralca) in po zadnjem glajenju višin še 4; v vseh je vseh 13 avtov v cilju, brez reševanj. Serijski relijski avto na samodejni vožnji potrebuje 191,5 s suho in 225,8 s mokro; zlata medalja je ta čas z enim odstotkom rezerve (193 in 228 s).
- **Zmogljivost** (visoka kakovost, kamera za avtom, stanje pred izpuščanjem predmetov za meglo, glej spodaj): brez tekmecev največ 184 klicev risanja in 812 tisoč oglišč suho (18 mest), 189 in 824 tisoč v dežju, 191 in 809 tisoč ponoči (po 8 mest). S **polno dirko** (13 avtov pred kamero, 12 mest): suho 271 in 843 tisoč, dež 275, dež ponoči **293** in 844 tisoč (1180 m; prej 304 in 888 tisoč). Meji sta 300 in 900 tisoč. Sence ob vznožju, obraba asfalta in sledi gum se za koncem megle ne rišejo več (`out.fogDecals`, `js/world.js` `finish`): tam so povsem v barvi megle, zato razlike ni. Preverjeno po točkah slike: 12 mest, suho in dež, podnevi in ponoči, 48 parov slik brez ene različne točke. Pri nizki podrobnosti (844 × 390, vožnja s kamero za avtom) največ 177 klicev in 636 tisoč oglišč; `perf.test.mjs` Monaka kot testne proge ne meri in zanj nima reference, to je lastna meritev z istimi pogoji.
- **Vseh 22 avtov tik pred kamero** (najslabši primer, 12 mest): pri visoki podrobnosti je bilo suho največ 345 klicev, dež 346, dež ponoči 374. Vzrok niso bili samo avti: nova proga je v isti gneči risala do 36 klicev več kot stara. Zdaj: suho **316**, dež **291**, dež ponoči **318** (neodvisen pregled je izmeril do 328); pred dodano peno ob obrežju 312, 289 in 316 ter največ 694 tisoč oglišč (po dodani peni oglišč nismo znova izpisali, pas ima okoli 26 tisoč indeksov). Kar ostane nad mejo, so avti s senco: na 1180 m sami okoli 229 klicev. Pri nizki podrobnosti (5 mest, pred spremembo) 235, 237 in 256.
- **Predmeti za meglo** (`world.fogOut`, `js/world.js` `fogMeshes`, `js/render.js` `cullByDistance`): mirujoči predmeti sveta, ki so v celoti za koncem megle (164 m v dežju, 231 m suho), se ne rišejo, ker so tam povsem v barvi megle. Velja samo za Monako. Polna dirka s 13 avti pred kamero: suho 271 → **242** klicev, dež 275 → **232**, dež ponoči 293 → **250**; oglišč 844 → 642 tisoč. Preverjeno po točkah slike, z izpuščanjem in brez, brez tekmecev: suh dan, suh mrak in deževna noč po 12 mest pri visoki, suh dan 6 mest pri nizki podrobnosti; nobene različne točke. Dežja podnevi tako nismo primerjali.
- **Pena ob obrežju** (`World.monaco.shore`, `js/world-monaco.js`): ozek pas pene ob vznožju obalnega zidu, po obali iz OpenStreetMap, samo do 260 m od ceste in brez robov izreza podatkov; 4 ploščice, 2 do 4 klici več. Izza avta se vidi predvsem na nasprotnem pomolu pri ~2040 m; bližnjo obalo zakriva pomol. Ponoči ne žari.
- **Čolni in jahte** (stanje 25. 12.; novejše v razdelku »Krog 8«) (25. 12. 2026; `js/world-monaco.js`, `boats`): prej zaboj s trikotnim premcem in kabino, zdaj pet vrst po dolžini: do 7,5 m odprt čoln s konzolo ali gumenjak (124), 7,5–11 m motorni čoln s poševnim vetrobranom (169), čoln s kabino (93) ali jadrnica (94), nad 11 m jadrnica (74) ali jahta z dvema palubama in radarskim lokom (145). Tri stopnje po razdalji do proge: do 55 m podrobni (82 čolnov), do 120 m brez drobne opreme, ki je s ceste ni videti (214), dlje poenostavljeni (403); pri nizki podrobnosti srednje stopnje ni. Lege, dolžine in smeri so ostale; vsi so v istih zlitih mrežah kot prej. Poraba (največ, prej → zdaj, kamera za avtom): pri visoki podrobnosti na 34 mestih kroga podnevi 238 → 238 klicev risanja in 668 → 776 tisoč oglišč, ponoči 267 → 267 in 674 → 777 tisoč; pri nizki podrobnosti (844 × 390) 173 → 173 in 571 → 632 tisoč; vseh 22 avtov tik pred kamero (10 mest) suho 306 → 306 in 784 → **886** tisoč (1900 m), dež ponoči 329 → 329 in 690 → 829 tisoč. S podrobnimi čolni do 120 m bi bilo v najhujši gneči 982 tisoč, čez mejo 900 tisoč, zato tri stopnje. Od posodobitve videza istega dne (spodaj) sta meji 34 in 66 m namesto 55 in 120 m, obris prvih dveh stopenj se konča pri 80 m (nad 11 m dolžine pri 130 m); števila čolnov po stopnjah in poraba v tem odstavku so še za stari meji. Nočne luči na čolnih nad 11 m so na istih mestih kot prej, višina se ravna po obliki čolna.
- **Izhod iz predora**: streha je bila pri 1886–1890 m spet narisana in je zakrila avto. Zdaj ostane skrita do 26 m za ustjem (1900 m); odmev se neha ob ustju kot prej. Preverjeno s slikami od 1868 do 1910 m, suho, podnevi (`docs/slike/monaco/predor-izhod.webp`, levo prej, desno zdaj).
- **Pregled risanja**: cel krog po ~100 m v suhem, 14 mest v dežju in ponoči, 10 mest v nasprotni smeri. Cesta je sklenjena, stavb na njej ni.
- **Tempo dveh avtov** (`tests/fleet.test.js`, del 9): PANTER 6 je na novi osi v krogu 2,52 % hitrejši od KAZE RS (na stari 2,05 %), SOKOL R 0,57 %. Splošna meja testa ostane 2,5 %; samo za Monako je 2,55 % (odločeno 24. 12. 2026), razlog in izmerjena vrednost sta zapisana v testu. Avta nista spremenjena.
- **Sila klanca** (`gradeForce`) ostane izklopljena. Izmerjeno samo lokalno, drugi leteči krog, brez nje / z njo: KOLIBRI suho 116,48 / 116,93 s, mokro 125,62 / 125,86 s; KAZE RS suho 97,93 / 97,95 s, mokro 115,91 / 115,81 s. Slika istega klanca: `docs/slike/monaco/klanec-sila-ab.webp`.

![Stara os proge (do 24. 12. 2026) in os po OpenStreetMap](../slike/monaco/os-igra-osm.webp)

## Posodobitev videza (25. 12. 2026)

Samo `js/world-monaco.js`. Os, širina, višine, oprijem, ograje in rob trka so do bita enaki (zgostitev vseh številskih polj proge pred in po je ista, suho in v dežju). Novih gledalcev ni.

- **Pročelja**: na stenah, ki gledajo na progo, prava globina: strešni venec, pas nad pritličjem, balkoni z ograjami, markize brez napisov. Okna so zamaknjena v zid, s polkni ali drsnimi vrati, pritličje ima izložbe in vrata, omet madeže. Stene, ki jih s proge ni mogoče videti, se ne rišejo.
- **Strehe**: ravne imajo rob, plošče, prod in zaplate, velike tudi prezračevalne naprave in izhod; štirikapne so iz korcev s posameznimi toni.
- **Rastje**: krošnje iz listnatih krp z mehkim senčenjem, palme z ukrivljenimi listi in senco po obliki listov, na strminah grmovje in suha trava.
- **Tla in zidovi**: plošče različnih tonov, madeži, razpoke, na zidovih lise in curki; mehka senca ob vznožju stavb in pod krošnjami. Robniki so zbledeli, z gumo po temenu.
- **Voda**: morje z dvojnimi drobnimi valovi, brez belih lis; bazen s ploščicami in svetlobno mrežo.
- **Dež in noč**: luže z odsevom neba, topli krogi svetlobe pod svetilkami.

**Viri**: tlorisi stavb, lege dreves, pomolov in ulic so še vedno iz OpenStreetMap, rastje in višine kot prej (»Viri«). **Ocena brez vira**: razpored balkonov, markiz, izložb in strešnih naprav, barve ometa, madeži, luže, vrsta grmovja. Vse teksture so narisane v kodi.

**Meritve** (kamera za avtom, 844 × 390, 10 mest kroga, največ; meji 300 klicev in 900 tisoč oglišč):

| Primer | Klici prej | Klici zdaj | Oglišča prej | Oglišča zdaj |
|---|---|---|---|---|
| 13 avtov pred kamero, suho, visoka | 296 | **301** | 858 tisoč | **902 tisoč** |
| 13 avtov, dež ponoči, visoka | 317 | **319** | 726 tisoč | 828 tisoč |
| 13 avtov, suho, nizka | 211 | 225 | 722 tisoč | 792 tisoč |
| 22 avtov, suho, visoka | 334 | **337** | 911 tisoč | **954 tisoč** |
| 22 avtov, dež ponoči, visoka | 358 | **364** | 781 tisoč | 883 tisoč |
| Vožnja, nizka, povprečje (največ) | 163 (186) | 175 (195) | 546 (608) tisoč | 654 (712) tisoč |
| Vožnja, visoka, povprečje (največ) | 215 (252) | 219 (248) | 624 (720) tisoč | 745 (851) tisoč |

Odebeljeno je nad mejo: suho s 13 avti za 1 klic (400 m) in 2 tisoč oglišč (1180 m); v dežju ponoči in pri 22 avtih tik pred kamero je bila meja presežena že prej, zdaj je še nekoliko bolj. Hitrost na pravem telefonu ni izmerjena. Svet je v treh svežih nalaganjih enak (378 mrež, 4 715 909 oglišč, ista zgostitev).

**Ostane**: prazni ploščadi desno pri 0–150 in 2500 m, ponoči pri 2200 m morje brez vidnih valov, krošnje precej enakomerno okrogle (vse troje rešeno v različici 7, spodaj).

V vsakem paru levo prej, desno zdaj; pari so po vrsticah, dva v vsaki.

![Dan: 0, 200, 400, 550, 700, 950 m](../slike/monaco-demo-6/dan-1.webp)

![Dan: 1300, 1450, 1800, 2100, 2300, 3000 m](../slike/monaco-demo-6/dan-2.webp)

![Dež: 150, 850, 1150, 2100, 2600, 3000 m](../slike/monaco-demo-6/dez.webp)

![Noč: 150, 550, 850, 1450, 2200, 2600 m](../slike/monaco-demo-6/noc.webp)

## Posodobitev videza, različica 7 (26. 12. 2026)

Uporabnik je 25. 12. 2026 ob slikah različice 6 naročil: »Naredi se bolj detalno«. Spremenjen je samo `js/world-monaco.js`. Os, širina, višine, oprijem, lega ograj, rob trka in premični predmeti so do bita enaki kot v različici 6 (zgostitev 51 številskih polj proge in `T.query` na 3864 točkah). Novih gledalcev ni. Podrobnosti so narejene s teksturami namesto z oglišči, z globino oken v senčilniku in z združevanjem mrež po vidnosti, zato je oglišč v sliki v povprečju manj kot prej.

»Ocena« pomeni, da za to ni vira; napisov, logotipov in imen ni nikjer.

| Kaj | Različica 6 | Različica 7 | Vir |
|---|---|---|---|
| Pročelja | okna po istem vzorcu, pritličja večinoma prazna | štiri vrste nadstropij (visoka okna s polkni, balkonska vrata z venci, lože, široka okna z roletami) in osem vrst pritličij; polkna, zavese, cvetje in klimatske naprave se menjajo od okna do okna; okna so vdrta v zid, vrste sledijo klancu, vmes so balkoni in odtočne cevi | tlorisi in višine OpenStreetMap; vrsta (po višini stavbe) in razpored ocena |
| Stavba boksov in velike stavbe | lisaste stene, črne odprtine | boksi z vrati in okni nad njimi, velike novejše stavbe s steklenimi pasovi in navpičnimi rebri, stena proti startni ravnini s stiki plošč, vrati in cevmi | tloris in smer OpenStreetMap; višina, okna in vrata približek |
| Izpuščene stavbe | 26 stavb ni bilo | šest jih je narisanih, odrezanih 1,5 m za ograjo: tri desno na 2190–2350 m, levo na 200–225 in 700–730 m, desno v zadnjem ostrem ovinku na 3030–3090 m | OpenStreetMap: poti 447008627, 447008628, 447008629, 161775595, 112681614, relacija 11546879; višine brez oznake ocena |
| Strehe | plošče in prod, malo naprav | izhodi, klimatske naprave s cevmi, svetlobniki, sončne plošče; nad predorom strešni vrt s potmi, klopmi in bazenom | vrt, poti in bazen OpenStreetMap; naprave, gredice in grmi ocena |
| Ograja ob progi | ena groba mreža | trije jekleni pasovi s stiki in vijaki, nad njimi 3 m mreže z jeklenicami in stebri na 4 m | 21 km pasov in 20 000 m² mreže ([F1](https://www.formula1.com/en/latest/features/2014/5/Monte-Carlos-miracle---making-Monaco-race-ready.html)), kar je na dveh straneh proge približno tri vrste; tri vrste in zaščitna mreža v enem ovinku ([FIA 2017](https://www.fia.com/sites/default/files/formula_one_monaco_grand_prix_2017_document_-_doc_2.pdf)); višine in videz ocena |
| Cesta | enakomeren asfalt | posebej položena pasova, stiki, zaplate, zaprti jarki, jaški, rešetke ob robu, zalite razpoke | ocena |
| Tla in nabrežje | velike plošče, odrezani trakovi ulic | drobnejši tlak v zamiku s trakovi kock, ulice se končajo ob pločniku, strme brežine so zložen kamen | nabrežje iz tlakovanih plošč (`surface=paving_stones`) OpenStreetMap; vzorec ocena |
| Predor | gole stene s svetilkami | obloge v ploščah, dilatacije, kabelska polica, vrata zasilnih izhodov, omarice, prezračevalne rešetke | ocena |
| Rastje | okrogle krošnje, ena vrsta palme | krošnje iz grmad listja z vidnimi vejami, bori, dve vrsti palm v skupinah, 99 grmov na strmih tratah, gredice | lega dreves kot prej; vrsta, oblika, grmi in gredice ocena |
| Svetilke | ena vrsta | upognjen drog proti cesti, na sprehajališčih kandelaber s tremi kroglami | `lamp_mount=bent_mast` OpenStreetMap; kandelaber ocena |
| Oprema ob progi | prazne ploščadi | prehodi za pešce, vrtovi kavarn, stojala za motorje in kolesa, zbiralniki odpadkov, vrata; v pasovih po 44 m žive meje s klopmi, avtomobili, šotori, dostava; na robu obale priveznice, lestve, priključne omarice, obroči in vrvi | lega prehodov, vrtov, stojal, zbiralnikov, vrat in parkirnih mest OpenStreetMap; videz, pasovi in rob obale ocena (vprašanje 3) |
| Noč | temno, morje skoraj črno | svetloba svetilk na stenah, drevju in tleh, svetloba iz pritličij, odsevi luči v morju, prižgana približno polovica oken | ocena |
| Dež | mokra tla ob cesti, luže tudi na strmini | tudi cesta odseva nebo in svetilke, pročelja potemnijo, na strmih ploskvah ni več luž | ocena |

**Stavbe, ki ostanejo izpuščene**: pot 161733281 (8 nadstropij v ostrem ovinku na 1440–1540 m, skrila bi cesto pred kamero za avtom), 161885377 (muzej, brez višine, tloris sega v pobočje), 432751363, 778744700 in 1470365896 (na cesti ali čeznjo). Stavbe 160004394, 507048725 in 508221117 so narisane od 1. 1. 2027 (Grafika P18, 2. krog).

**Meritve po `tests/browser/perf.test.mjs`**: povprečje (največ) na sliko. Zamrznjene proge test izpusti, zato je merila njegova kopija zunaj repozitorija, obe različici enako.

| Primer | Klici 6 | Klici 7 | Oglišča 6 (tisoč) | Oglišča 7 (tisoč) |
|---|---|---|---|---|
| Vožen krog, nizka | 169 (192) | 164 (192) | 641 (691) | 551 (708) |
| Gneča s 13 avti, nizka | 177 (187) | 176 (186) | 694 (745) | 578 (661) |
| Gneča s 13 avti, visoka | 216 (231) | **221 (228)** | 804 (880) | **701 (772)** |
| Gneča z 22 avti, nizka | 210 (225) | 203 (231) | 756 (832) | 617 (761) |
| Gneča z 22 avti, visoka | 261 (294) | 267 (317) | 874 (924) | 752 (892) |

**13 avtov pred kamero na 10 mestih kroga** (kamera za avtom, 844 × 390, visoka; klici / tisoč oglišč):

| Mesto | Suho podnevi 6 | Suho podnevi 7 | Dež ponoči 6 | Dež ponoči 7 |
|---|---|---|---|---|
| 0 m | 243 / 881 | 250 / 801 | 258 / 833 | 252 / 654 |
| 400 m | 211 / 727 | 211 / 564 | 218 / 657 | 219 / 522 |
| 800 m | 239 / 837 | 244 / 741 | 256 / 815 | 252 / 688 |
| 1180 m | 233 / 657 | 219 / 622 | 248 / 688 | 234 / 652 |
| 1450 m | 232 / 669 | 210 / 615 | 252 / 680 | 231 / 638 |
| 1850 m | 230 / 781 | 233 / 601 | 245 / 770 | 240 / 568 |
| 2100 m | 220 / 806 | 237 / 667 | 234 / 742 | 250 / 604 |
| 2500 m | 224 / 713 | 201 / 532 | 243 / 727 | 227 / 566 |
| 2900 m | 226 / 600 | 214 / 526 | 252 / 636 | 233 / 538 |
| 3150 m | 255 / 804 | 233 / 654 | 272 / 803 | 236 / 569 |
| Povprečje | 231 / 748 | 225 / 632 | 248 / 735 | 237 / 600 |

Po **celem krogu** (56 mest, vsakih 60 m, 13 avtov pred kamero, visoka) je povprečje suho podnevi 230 → 232 klicev in 753 → 644 tisoč oglišč, v dežju ponoči 245 → 242 in 731 → 612. Različica 7 na nobenem izmerjenem mestu ni nad mejama (300 klicev, 900 tisoč oglišč): največ je 283 klicev (740 m, dež ponoči) in 840 tisoč oglišč (730 m, suho); okrog tega vrha (600–840 m) je merjeno vsakih 10 m. V različici 6 je bilo največ 272 klicev (3150 m, dež ponoči) in 912 tisoč oglišč (660 m, suho).

Z 22 avti pri visoki kakovosti največ klicev preseže 300 (317, prej 294). Števila 301 klicev in 902 tisoč oglišč iz različice 6 ta način ne ponovi (približno 46 klicev manj, vzrok ni znan), zato sta obe različici zgoraj izmerjeni enako.

**Cena**: svet se gradi dlje (v tem vsebniku 1,0 → 1,6–1,9 s), na sliko pa je pri 13 avtih približno 0,2 ms več dela v JavaScriptu, ker je mrež več in vsako sliko pregleda razdaljo do vsake (`cullByDistance`, skupna koda). Pravi telefon ni preverjen.

**Preverjeno**: senčilniki, neštevilske vrednosti in napake WebGL na 56 mestih kroga (suho, dež ponoči, nizka kakovost) brez napak; WebGL 1 (starejši telefoni) na 28 mestih, suho in dež ponoči, prav tako brez napak; pročelja tam potrebujejo razširitev `EXT_shader_texture_lod`, brez nje bi bile med okni vidne tanke črtkane črte. Sledi gum so na cesti vidne enako kot v različici 6 (150, 700, 1200, 2300 in 2900 m, podnevi in ponoči). `gfx` in `ograje` v kopiji za Monako OK; `npm run test:related` 38 od 39 OK. Pade samo varovalka zamrznjenih prog (`testne-proge.test.js`), pričakovano: videz je namenoma drugačen, referenco osveži šele združitev na `main` po uporabnikovem »ok«.

**Menjava vremena, ure in letnega časa v isti strani** (550, 950 in 2300 m): napak WebGL in sporočil strani ni, po vrnitvi na suh poletni dan je slika enaka kot na začetku (razlika so samo oblaki in valovi). Pri tem najdena napaka je popravljena: skupna koda letnih časov je sliko s podrobnostmi (listje, balkoni, ograja) po povprečni barvi štela za travo, zato je bila jeklena ograja jeseni oranžna, pozimi pa so palme in balkoni izgubili obris (slednje tudi v različici 6). Ostane: zelen parkiran kombi je jeseni lisast, ker skupna koda (`js/render.js`, `seasonCol`) zelena oglišča barva kot listje.

**Ostane**: vrste zabojev (od kroga 8 pestrejše) in dostavnih vozil na nabrežju so si precej podobne; oprema na ploščadih je ocena (vprašanje 3).

V vsaki vrstici levo različica 6, desno 7.

![Dan: 0, 200, 400 m](../slike/monaco-demo-7/dan-1.webp)

![Dan: 550, 700, 950 m](../slike/monaco-demo-7/dan-2.webp)

![Dan: 1300, 1450, 2100 m](../slike/monaco-demo-7/dan-3.webp)

![Dan: 2300, 2490, 3000 m](../slike/monaco-demo-7/dan-4.webp)

![Predor: podnevi 1850, ponoči 1900, v dežju 1980 m](../slike/monaco-demo-7/predor.webp)

![Dež: 850, 2100, 2600 m](../slike/monaco-demo-7/dez.webp)

![Noč: 150, 550, 850 m](../slike/monaco-demo-7/noc-1.webp)

![Noč: 1450, 2200, 2600 m](../slike/monaco-demo-7/noc-2.webp)

Zbirni plošči: `../slike/monaco-demo-7/plosca-1-dan.webp` in `../slike/monaco-demo-7/plosca-2-dez-noc.webp`.

## Krog 8 (27. 12. 2026): čolni, jahte in obala

Uporabnik želi bolj podrobne čolne. Spremenjen je samo `js/world-monaco.js`; os, širina, višine, oprijem, ograje in premični predmeti so isti. Novih gledalcev ni.

| Kaj | Različica 7 | Krog 8 | Vir |
|---|---|---|---|
| Čolni in jahte do 22 m | pet vrst po dolžini, malo opreme | bolj zaobljen premec, črta ob vodni črti, krov iz desk, ograjice, okna v okvirjih, lopute, sidro, boki in obroči, senčniki, mize, radarske kupole, krmne zastave v barvah držav brez grbov | dolžine in razporeditev kot prej (pomoli in privezi OpenStreetMap); vrsta, barve in oprema ocena |
| Velike jahte, 22–32 m | jih ni bilo | največ 12, s krmo privezanih ob dolgih ravnih robovih nabrežja; ponoči svetijo | rob nabrežja OpenStreetMap; število, lega in oblika **ocena** (vprašanje 11) |
| Zaloga na nabrežju | povsod enak 6-metrski zaboj | velik zaboj v petih barvah, majhen zaboj z zaboji ob njem, odprt nadstrešek, zložene pregrade | ocena |
| Šotori | enobarvni | z obrobo v štirih barvah | ocena |

Podrobni čolni so do 48 m od proge (pri nizki podrobnosti do 34 m), srednji do 84 m, dlje poenostavljeni.

**Poraba, ista naprava, različica 7 → krog 8** (kamera za avtom, največ na sliko):

| Primer | Klici | Oglišča (tisoč) |
|---|---|---|
| Nizka, 1900–2700 m vsakih 50 m | 134 → 134 | 558 → 567 (na 2300 m 532 → 562) |
| Visoka, 1900–2700 m vsakih 50 m | 159 → 160 | 689 → 730 (na 2300 m 623 → 705) |
| Nizka, 13 avtov, mesta iz `perf.test.mjs` | 196 → 196 | 691 → 698 |
| Visoka, 13 avtov, ista mesta | 247 → 245 | 813 → 819 |

Čas sličice pri nizki (programsko risanje, mediana na 850, 2140, 2200, 2260, 2320 in 2400 m): 187, 412, 479, 466, 521, 367 ms → 182, 380, 479, 434, 430, 400 ms, torej v mejah raztrosa meritve enako. Pravi telefon ni preverjen.

**Ni narejeno**: primerjave s fotografijami z odprto licenco v tem krogu ni, ker je Wikimedia Commons zavrnil poizvedbe (preveč zahtev). **Ostane**: podobni si šotori; na 2400 in 2480 m je razlika majhna. Pobočje na 2260 m in vrvi: krog 9.

## Krog 9 (27. 12. 2026): pobočje in vrvi

Majhen popravek, samo barve v `js/world-monaco.js`, brez novih oglišč in klicev:

- **Pobočje desno na 2260 m**: gradbišče (OpenStreetMap) je na strmini dobilo gole ravne plošče z asfaltnimi zaplatami. Zdaj je na strmini zemlja s suho travo (ocena), brez zaplat in razpok. Ravno gradbišče ostane gramoz.
- **Ploščad desno na 2400 m**: na neravnem asfaltu ni več ukrivljenih temnih zaplat. Ploščad je še vedno precej prazna.
- **Zvite vrvi na nabrežju**: temnejše, v dežju niso več svetli krogi.

Hitrost pri nizki, različica 7 → krog 9, ista naprava, programsko risanje: povprečje šestih mest iz kroga 8 v dveh meritvah 398 in 402 → 390 in 409 ms, torej v mejah raztrosa enako; največ 134 klicev in 567 tisoč oglišč.

Slike (dan in dež; `main` proti novemu in različica 7 proti novemu): veja `slike/monaco-2712`.

## Videz 9 (28. 12. 2026): ploščad ob progi

Samo `js/world-monaco.js`; trasa, višine in skupne datoteke so enake. Osnova so OpenStreetMap (tlak, obala, parkirna mesta) in ta dokument. **Kaj stoji na ploščadi, je ocena**: primerjave s fotografijami ni bilo (Wikimedia Commons je zavrnil poizvedbe, Openverse iz tega okolja ni dosegljiv).

Najšibkejša mesta iz kamere za avtom in popravek:

| Mesto | Prej | Zdaj |
|---|---|---|
| 0 m, 3000 m desno | enaki beli šotori, razmetana oprema | tri vrste šotorov v vrstah, vsak pas ima svojo barvo zavese |
| 1200 m levo | ograje in korita vsaksebi | ograje v skupinah, manj korit |
| 1400 m desno | osem enakih šotorov | progaste tende spredaj, dolgi šotori zadaj |
| 1400 m levo, 2000 m | raztreseni avti, zeleni in rumeni | vrste parkirnih mest, na asfaltu z belimi črtami |
| 2200 m, 2400 m levo | gola ploščad ob morju | palme v tlaku z rešetko, klopi proti vodi |
| 2400 m desno | žive meje na asfaltu | parkirna vrsta; bližnji del je še precej prazen |
| 2800 m | oprema brez reda | šotori in oprema vzporedno s progo |
| vsa proga, jesen in zima | zelen kombi lisast | barve avtov so zunaj odtenkov, ki jih letni časi berejo kot rastje |

Avti, ki so od pregrade oddaljeni več kot 9 m, so poenostavljeni; drogovi šotorov so ena ploskev.

**Meritve** (`tests/browser/perf.test.mjs --h0`, povprečje, v oklepaju največ; dirka se od zagona do zagona malo razlikuje):

| | prej | potem |
|---|---|---|
| NIZKA, klici na sličico | 173 (206) | 173 (206) |
| NIZKA, tisoč oglišč | 582 (748) | 591 (759) |
| VISOKA, klici na sličico | 226 (260) | 227 (262) |
| VISOKA, tisoč oglišč | 707 (871) | 710 (898) |

Čas JS na sličico (NIZKA, trije izmenični poskusi): prej 2,35–2,63 ms, potem 2,38–2,55 ms, torej enako v mejah šuma. Časa grafičnega čipa na pravem telefonu nismo merili. VISOKA je tik pod mejo 900 tisoč oglišč, zato na ploščadi ni prostora za nove predmete.

**Testi**: povezani testi v Node 7 od 7 zeleni; v brskalniku 13 od 14. Rdeč je `tests/browser/world.test.mjs`: posnetek sveta se zaradi novega videza razlikuje (trkalni predmeti in tla so enaki), osveži se v `golden` ob združitvi. `tests/vzmetenje.test.js` (`PROGE=monaco:asfalt`) ima 6 rdečih od 37, enako kot prej: za robnikom je povsod trd tlak in pregrada na 0,4 m, zato mehke podlage, ki jo test pričakuje, na tej progi ni. Popravek sodi v skupni test.

**Ostane**: rdeče-beli robniki skoraj v vseh ovinkih; 2400 m desno; povsod enaka ograja; morje ponoči na 2200 m. Popravljeno (K1864): pri 1640–1700 m tla ne gledajo več skozi rob obale (temni zobci, zareza).

## Običajna proga (28. 12. 2026)

Uporabnik je 28. 12. 2026 odločil: »Monaco gre v igro«. Oznaka `test: true` je odstranjena. Oblika proge, `recId` in enačbe vožnje so enaki; golden prevoženih dirk na drugih progah je nespremenjen.

Kar je s tem drugače:

- **Table za zaviranje**: 12 tabel (150, 100 in 50 m) pred štirimi zavojnimi conami, znotraj ograje (`BB.loose` v `js/core.js`).
- **Asfalt**: svetlejši in bolj obrabljen, z gumo na liniji; v dežju svetlejši in bolj meglen v daljavi.
- **Morje**: živa voda z valovi, svetlejša in bolj turkizna; ponoči temnejša, z manj odsevi luči.
- **Parkirana vozila**: nekatera so svetlejših barv.
- **Igra**: Monaco šteje v Veliko prvenstvo, kariero, lestvico in najboljše vožnje; ima čase medalj Nova. Boksnega pasu ni.
- **Meni**: nov kratek posnetek ovinka (Velika lasnica, 1408 m), `assets/maps/corner-monaco.webm`.

Izris (visoka kakovost, suho, 22 avtov): 166 klicev (največ 193) in 569 tisoč oglišč (največ 725 tisoč); prej 165 (192) in 569 (724) tisoč.

Prej, potem in razlika, suho (1935, 2795 in 2035 m):

![Običajna proga, suho](../slike/monaco/prava-suho.webp)

Noč in dež (1985 m):

![Običajna proga, noč in dež](../slike/monaco/prava-noc-dez.webp)

## Popravki P26 (1. 1. 2027)

Popravki po pregledu uporabnika; spremenjen je samo izris (`js/world-monaco.js`). Potek, širina, ograja trkov in fizika so enaki.

- **Stranske ceste** (646, 928, 2958 m in drugod): vse ulice ob progi so primerjane z OpenStreetMap. Ne končajo se več sredi ničesar, ampak tečejo do ograje proge ali do sosednje ulice; konci se ujemajo po višini. Kjer je višinski model prenizek (30 m, ne pozna opornih zidov), stoji cesta na kamnitem zidu. Tlakovane ulice in poti v parkih niso več asfaltne s črtami. Dodani sta manjkajoči povezavi: na rampo ob predzadnjem ovinku (pot 8056043) in med predorom in šikano (1912–2003 m desno, pot 92627418; v resnici prehod pod stavbo, glej 3. predlog spodaj). Ulica ob pristanišču (pot 766768153, 2740–2844 m levo) se na obeh koncih zlije s progo.
- **2888–3059 m**: parkirišča, motorjev in parkirnih črt ni več. V OpenStreetMap je tam trg za pešce (območje 941748453), parkirišči sta samo pod zemljo.
- **2062 m (šikana)**: ograja se v ostrih notranjih vogalih ne prepogne več v kljuko, rob pločnika teče po isti čisti črti. Pred ograjo sta na obeh straneh šikane (2071–2121 m) dve vrsti zloženih varnostnih gum: rdeče-bela spredaj, temna zadaj.
- **1265 m (Velika lasnica)**: cesta se je z OpenStreetMap ujemala do 0,8 m, zunanja ograja pa je bila 14,2 m od sredine ceste. Popravljeno po odločitvi uporabnika, glej naslednji razdelek.

Izris suho, 22 avtov, najbolj obremenjeno mesto: NIZKA (`perf.test.mjs`) 223 klicev in 688 tisoč oglišč (prej 227 in 671), VISOKA (`--h0`) 324 klicev in 803 tisoč oglišč (prej 317 in 791).

## Velika lasnica po OpenStreetMap in zima brez snega (1. 1. 2027)

Odločitvi uporabnika z dne 1. 1. 2027: pri 1265 m možnost C (ograja na 8,8 m in cesta natančno po OpenStreetMap), zima brez snega.

- **Cesta** teče v lasnici natančno po OpenStreetMap: premik osi je v lasnici največ 0,84 m, drugod do 0,27 m. Širina ceste in enačbe vožnje so enake. Proga je dolga 3313,6 m (prej 3311,6), višine ceste se razlikujejo za največ 1,7 cm, ustji predora za največ 0,12 m.
- **Zunanja ograja** je med 1196 in 1322 m 8,8 m od sredine ceste (prej do 14,2 m) in se na obeh straneh zvezno priključi (`walls` v `js/tracks/monaco.js`). Z njo se premakne tudi trk.
- **Časi**: nov ključ `monaco3`; časi in duh stare ceste ostanejo shranjeni pod `monaco2`. Medalje ostanejo enake (suho 193, 203, 218 s, dež 228, 239, 258 s): serijski relijski avto na samodejnih komandah odpelje dva kroga v 191,63 s (prej 191,19), v dežju v 225,77 s (prej 225,52).
- **Meni**: dolžina, oblika in mere proge v `js/menu-data.js` so na novo izračunane (`node tools/menu-lens.js`); spremenijo se samo vnosi Monaca.
- **Zima**: namesto snega dežuje, tla in rastje ostanejo zeleni (`noSnow` v `js/world-monaco.js`, kot pri progah `chapman`, `koror` in `lombok`). Letni čas ostane v meniju, oprijem pozimi je enak kot prej. `noWinter`, ki zimo skrije v meniju, ni uporabljen, ker bi igralcem nepovratno izbrisal shranjene zimske čase in duhove.

Pri osveževanju golden posnetkov se spremenijo: `tests/golden/proge/monaco.json` (vožnje), `tests/golden/testne-proge.json`, `tests/golden/perf.json` in slika sveta (`tests/browser/world.test.mjs`).

## Grafika P18, 1. krog (1. 1. 2027)

Proga je primerjana z OpenStreetMap, 30-metrskim višinskim modelom in ESA WorldCover. Fotografij z dovoljeno licenco ni bilo mogoče pregledati, zato je videz pobočij ocena. Spremenjen je samo izris (`js/world-monaco.js`).

| Mesto (m) | Razlika prej | Zdaj |
|---|---|---|
| 285–420 desno | brežina med zgornjo in spodnjo cesto iz skoraj pokončnih tlakovanih plošč, ob ograji vrzel v tleh | skala z rastjem, tla segajo do ograje |
| 1040–1500 desno | na strmih pobočjih raztegnjene proge, poševen zidak, bele črte in robniki | skalne lise z rastjem |
| 1512–1874 (predor) | skozi zbledeli pokrov se je videla dnevna obala | okolica cevi je med vožnjo skozenj temna, ob ustjih se mehko konča |
| 1880–1960 desno | strmina s tlakom, belimi črtami parkirišč in zidkom | skalna stena z rastjem v razpokah (v 2. krogu oporni zid) |
| 2190–2370 desno | plošče, zid in siv ostanek ulice na brežini | enotna skalna brežina z rastjem (v 2. krogu nabrežna cesta) |
| 2440 | košček zidu sredi parkirišča (ostanek opornega zidu OSM 856532999) | odstranjen |
| 2742–2842 levo | ulica ob pristanišču (OSM 766768153) je delno tonila v tlak obale | leži na tlaku, na obeh koncih se zlije s progo |
| vsa proga | tlak, asfalt in pločnik tudi na strminah | na brežini nad 42 stopinj jih ni |

- Na strmih brežinah ob progi raste okoli 140 nizkih grmov; lega je ocena po naklonu. Drevesa in njihove vrste so že po OpenStreetMap, zato niso spremenjena.
- Palme, svetilke in grmi stojijo na narisani brežini. Deset palm ob ograji, ki so stale na robu stranskih ulic, stoji na tlakovanem pasu ob ograji.
- Temna okolica predora je prerez za kamero nad cesto; vožnje, luči in kapljic ne spremeni.
- Med 2010 in 2900 m pred ograjo ni več ozkega peščenega pasu: tlak obale gre tik za ograjo pod asfalt.

Izris suho, 22 avtov, najbolj obremenjeno mesto: NIZKA (`perf.test.mjs`) 222 klicev in 677 tisoč oglišč (prej 227 in 671), VISOKA (`--h0`) 322 klicev in 791 tisoč oglišč (prej 317 in 791).

Pri osveževanju golden posnetkov se spremeni slika sveta (`tests/browser/world.test.mjs`).

## Grafika P18, 2. krog (1. 1. 2027)

Primerjava z OpenStreetMap je pokazala tri kraje, kjer je igra ob progi kazala gol breg, v resnici pa tam stojijo zid, ulica in stavbe. Spremenjen je samo izris (`js/world-monaco.js`); potek, širina in fizika ceste so isti.

| Mesto (m) | Razlika prej | Zdaj | Vir v OpenStreetMap |
|---|---|---|---|
| 1514–1876 (predor, noč) | pod nekaj lučmi svetla lisa, vmes temno vozišče | vozišče in steni so enakomerno osvetljeni po vsej dolžini, breg nad predorom ostane temen | cesta skozi predor (višina luči je ocena) |
| 1840–1925 desno | zelena in skalna brežina tik za izhodom iz predora | oporni zid, za njim ulica s svojim predorom, nad njim dovoz in parkirišče | zid 1393909357, ulica 92627427, predor 157719653, dovoz 156772047, parkirišče 879995945 |
| 1926–2002 desno | odprta ulica brez stavbe | stavba čez ulico s prehodom in stebri, na strehi tlakovana terasa | stavba 160004394, prehod 92627418, terasa 78149828 |
| 2182–2395 desno | skalna brežina do zgornje ceste | dvopasovna nabrežna cesta v višini obale, ob njej pločnik, oporni zid z obokano steno, nad njim stavbi pod zgornjo cesto | cesta 699218006 in 25082741, pokrit pločnik 161881744, stavbi 507048725 in 508221117 |

**Ocena brez vira:**

- Višina nabrežne ceste (2,4 m nad morjem, kot obala) in ulice za predorom (6,2 do 7,3 m). OpenStreetMap višin ne navaja, višinski model s celicami 30 m kaže tam enakomerno pobočje.
- Oporni zid ob nabrežni cesti: OpenStreetMap ima tam samo mejo gradbišča (1000930353). Zid teče po njej; oboki (devet, polmer 1,8 m) in višina so ocena.
- Višina stavb: 160004394 sega s teraso do 28,6 m, strehi stavb 507048725 in 508221117 sta v višini zgornje ceste. Okna, stebri in rebra pročelja so izmišljeni.
- Stavba 176722820 ob izhodu iz predora je znižana na 25,6 m, ker je v OpenStreetMap označena pod nivojem terena (`layer=-1`).

Palme, svetilke in grmi ne stojijo več v novih zidovih in stavbah; drugod po progi so na istih mestih kot prej.

Izris suho, 22 avtov, najbolj obremenjeno mesto: NIZKA (`perf.test.mjs`) 218 klicev in 684 tisoč oglišč, VISOKA (`--h0`) 300 klicev in 815 tisoč oglišč (1. krog: 222 in 677, 322 in 791). Na VISOKI se svet zdaj deli na malo večje kose (`KLIC`), zato je klicev manj in oglišč nekaj več.

Portier (1394–1430 m), ki je po 1. krogu ostal odprt, je narejen v 3. krogu.

Pri osveževanju golden posnetkov se spremeni slika sveta (`tests/browser/world.test.mjs`).

## Grafika P18, 3. krog (1. 1. 2027)

Primerjava z OpenStreetMap je pokazala tri kraje, kjer je igra kazala travnat ali skalnat klanec, v resnici pa tam stojijo mostna ploščad, stavbe, oporni zidovi in ulice. Spremenjen je samo izris (`js/world-monaco.js`); potek, širina in fizika ceste so isti.

| Mesto (m) | Razlika prej | Zdaj | Vir v OpenStreetMap |
|---|---|---|---|
| 1289–1470 (Portier) | raven tlak, šotori in travnat breg, brez mostu in brez stavbe med krakoma proge | viadukt in ploščad na obeh straneh proge, klančina z dvema portaloma, stavba med krakoma, krožišče na višini proge | viadukt 92627405, ploščad 1470365896, klančina 176334446, stavba 161733281 |
| 2840–2990 levo in naprej | travnat klanec od obale do ulice pod Skalo | dolga stavba ob morju, ulica na opornem zidu z oboki, pod njo raven tlak | stavba 161885377, cesta 169297863 in 712182870 |
| 2970–3010 levo | koničasti kamniti klini, ulice 4 do 13 m previsoko | ulice se spustijo do višine proge, kot si sledijo v križišču | ceste 166558481, 4227230, 503813541, 8056043, 176774211, 176774263, 423632259, 4227242 |
| 2985 levo | ulica izgine v kamniti steni | ustje predora v opornem zidu, z betonskim okvirjem in temno cevjo | predor 80378485 |

**Ocena brez vira:**

- Portier: višina ploščadi (14,8 m), zidovi in streha. V resnici je ploščad tudi nad progo; v igri je nad vozno površino odprto, ker kamera za avtom gleda od zgoraj in bi streha zakrila avto. Stavba 161733281 (27 m) je odrezana 10,4 m od osi proge.
- Nabrežje: višina stavbe (streha 14 m nad morjem) in ulice, oboki in delitev zidu. Zahodni del stavbe leži v igri v izteku proge, zato je tam oporni zid z oboki; vogal ob ograji je posnet.
- Križišče: nagibi ulic (OpenStreetMap višin ne navaja, višinski model s celicami 30 m je tam zaradi bližnje Skale previsok) ter velikost in okvir ustja predora.

Šotori, nadstreški in štiri palme, ki so stali na mestu ploščadi, klančine in stavbe pri Portierju, so odstranjeni. Pročelja drugih stavb in palme drugod so enaki kot prej.

Izris suho, 22 avtov, najbolj obremenjeno mesto: NIZKA (`perf.test.mjs`) 217 klicev in 682 tisoč oglišč, VISOKA (`--h0`) 302 klica in 845 tisoč oglišč (2. krog: 218 in 684, 300 in 815).

Pri osveževanju golden posnetkov se spremeni slika sveta (`tests/browser/world.test.mjs`).

## Vprašanja

1. **Os proge.** Odločeno 24. 12. 2026: **B**, os in višine po OpenStreetMap in višinskem modelu (narejeno).
2. **Ime »Place du Casino«.** Je uradno ime trga v OpenStreetMap, vsebuje pa ime ustanove. **A** (zdaj): ostane. **B**: opisno ime »Trg na vrhu«.
3. **Oprema ob nabrežju.** Desno od proge med šikano in zadnjim ovinkom je v resnici širok bulvar brez stavb tik ob progi, OpenStreetMap pa tam skoraj nima dreves, klopi in svetilk. **A** (zdaj): samo to, kar je kartirano. **B**: drevoredi in oprema nabrežja po oceni. V različici 7 (26. 12. 2026) je na ploščadih in nabrežju oprema po oceni (B brez novih drevoredov), ker je uporabnik naročil več podrobnosti; odločitev ostane odprta.

4. **Palme in svetilke tik ob ograji** niso iz OpenStreetMap (skupni del sveta). **A** (zdaj): ostanejo. **B**: samo kartirane (20 svetilk, 278 dreves); za ogled `?mcp=1`.

![Palme in svetilke ob ograji, dan: A, B](../slike/monaco/ab-pomol.webp)

![Palme in svetilke ob ograji, noč: A, B](../slike/monaco/ab-pomol-noc.webp)

5. **Dan dirke.** Odločeno 24. 12. 2026: **A**. **A**: zapore, pregrade, redarji, brez gledalcev. **B**: še tribune s 75 gledalci na ocenjenih legah. **C**: samo zapore in 15 redarjev. **Brez**.

![Dan dirke: A, B, C](../slike/monaco/dan-dirke-abc.webp)

6. **Slika, prelet in zemljevid v meniju.** **A** (zdaj): iz novega sveta. **B**: stare (trije ločeni commiti, vsak se lahko razveljavi posebej).

![Slika v meniju: stara, nova, dež](../slike/monaco/meni-slika.webp)

![Prelet v meniju: 11 sličic novega, zadnja je stari](../slike/monaco/meni-prelet.webp)

![Zemljevid v meniju: star, nov](../slike/monaco/meni-zemljevid.webp)

Zgornje tri slike so še s stare osi. Po pravi osi: zemljevid (suho, dež), slika proge (stara, nova suha, nova deževna) in 12 sličic preleta:

![Meni po pravi osi](../slike/monaco/meni-nova-os.webp)

Pristanišče na zemljevidu je zdaj morje: obala okolice je vzeta iz igre (OSM), ne iz 10-metrske pokrovnosti tal (ESA WorldCover), ki je čolne in pomole štela za pozidano (`SEA_GAME` v `maketa-menija/orodja/wide_map.py`).

Hitri seznam (`node tools/menu-lens.js`): preverjeno 28. 12. 2026, ko je bila oznaka `test: true` odstranjena; tabela ni potrebovala sprememb.

Obe smeri na šestih mestih (levo v smeri vožnje, desno obratno):

![Suho](../slike/monaco/smeri-suho.webp)
![Dež](../slike/monaco/smeri-dez.webp)
![Noč](../slike/monaco/smeri-noc.webp)

7. **Posnetek iz helikopterja** (`assets/maps/heli-monaco.*`). Narejeno 24. 12. 2026: posnet znova po pravi osi in iz novega sveta; v drugem posnetku istega dne je odpravljena bleda ploskev z ravnim robom levo in ob morju (igrina daljna pokrajina sega do 560 m od ceste, naprej je pokrajina orodja). 12 sličic:

![Helikopter po pravi osi](../slike/monaco/meni-helikopter.webp)

8. **Prelet pred startom** (tema 2.0) za Monako ni narejen. **A**: počaka na 2.0. **B**: naredi se zdaj.
9. **Stara vrstica o Monaku v zamrznjenem delu `README.md`** opisuje stari svet. **A**: ostane do odmrznitve. **B**: prepiše se zdaj. Rešeno 28. 12. 2026: Monaco je običajna proga, vrstica je prepisana.

10. **Stavba boksov.** V resnici stoji samo nekaj tednov na leto. Odločeno 24. 12. 2026: ostane; njena višina je približna.

11. **Velike jahte ob nabrežju** (krog 8). Do 12 jaht dolžine 22–32 m; v podatkih jih ni, število in lega sta ocena. **A** (zdaj na veji): ostanejo. **B**: samo čolni po kartiranih privezih, voda ob nabrežju ostane prazna kot v različici 7.

## Razlike proti resničnemu kraju

Cela proga je pregledana po ~100 m iz kamere za avtom, od najbolj vidne razlike. Vir resničnega stanja je OpenStreetMap (oznaka v oklepaju), pri višinah IGN RGE ALTI in Copernicus DEM. Fotografij z licenco ni bilo mogoče pregledati (strežnik jih je zavrnil), zato razlike v videzu pročelij in opreme niso preverjene s slikami.

**Popravljeno 24. 12. 2026:**

1. Rumenozelen pas trave ob cesti po vsem krogu → asfalt, robnik in pločnik (`footway=sidewalk`, 177 odsekov).
2. Pobočje nad predorom kot raven pokrov z meglico čez cesto (1510–1870 m) → pobočje po višinah, ki v predoru povsem zbledi (cesta: pot 4230891).
3. Kamnit tlak na pristaniški ploščadi (50–150, 2300–2450, 2720–3250 m desno) → asfalt (pot 941748453, `surface=asphalt`, 12.603 m²).
4. Stavbe in pasu boksov ni bilo → po obrisu (poti 1029383901, 850261588, 1388331347).
5. Trg na vrhu (~850 m) brez tlaka in vodnjaka → tlak, vodnjak, zelenica (relaciji 11144655 in 19444084, pot 572935479).
6. Raztegnjene kamnite plošče na strmih ploskvah (1950 m) → zložen kamen.
7. Trikotniki morja v obali (2530, 2620 m) in bledi trakovi čez rob pomola (2050 m) → sklenjena obala.
8. Teren skozi cesto (1220–1270 m) in podvojen robnik otoka v lasnici → odpravljeno.
9. Ulice, ki so se končale v praznem → odstranjene.

10. Gradbišči ob ~370 in ~3290 m (`landuse=construction`, 523 in 364 m²) kot siva ploščad → gola zemlja in gramoz.
11. Gola pobočja, kjer OpenStreetMap nima rabe tal → zelenje in 76 dreves, kjer jih kaže ESA WorldCover 2021 (10 m).
12. Oporni zidovi in strmine z velikimi enakimi ploščami (1950, 2150 m) → droben zložen kamen.
13. Kartirana parkirišča brez črt (1900–2100, 2500–2700 m levo) → 223 črt parkirnih mest; obris je kartiran, razdelitev na mesta je po običajni meri.
14. Nazobčan rob tlaka in temni trikotniki ob obali → rob obale po višinskem modelu, tlak nad mrežo tal. Temni trikotniki ob vhodu v predor (~1530 m) in velika temna ploskev pri 1655 m so odpravljeni 24. 12. 2026. Rob tlaka pri približno 1720 m je gladek, stranska cesta levo pri 1960–2040 m je cela (tlak obale je ne prekrije). Ob robu obale pri približno 1660–1700 m ostane bled temnejši pas z nekaj majhnimi zobci. Levo prej, desno zdaj; 1530 m in 1655 m, vsakič suho, dež, dež ponoči:

![Tla ob predoru, prej in zdaj](../slike/monaco/predor-tla.webp)

15. Osamljeni kosi pločnika brez povezave (650 m levo in še 6) → izpuščeni.

![Pred in po: 330, 650, 1530, 1900 m](../slike/monaco/podrobnosti-suho.webp)

Isto stanje v dežju podnevi (zgoraj) in v suhem ponoči (spodaj) na 330, 1530, 1900 in 1180 m:

![Dež in noč](../slike/monaco/podrobnosti-dez-noc.webp)

**Še odprto** (in zakaj):

1. Velike ploščadi (0–150 in 2750–3250 m desno, 2950 m levo, 1450 m desno) imajo od 26. 12. 2026 opremo, a po oceni: v podatkih zanjo ni vira (vprašanje 3).
2. Rdeče-beli robniki so ob skoraj vseh ovinkih; v resnici naj bi bili krajši. Točnih leg v podatkih ni.
3. Pročelja imajo od 26. 12. 2026 štiri vrste oken in osem vrst pritličij, izbranih po višini stavbe (ocena); obokani steni sta ob nabrežni cesti (2182–2395 m desno) in pod Skalo (2840–2990 m levo), obe sta prav tako ocena.
4. Pobočje na 250 m desno ima suho travo in grmovje po oceni (ESA WorldCover tam ne kaže rastja, drugega vira ni); na 2190–2350 m desno so od 26. 12. 2026 stavbe iz OpenStreetMap.
5. Palme in svetilke ob ograji niso kartirane (vprašanje 4).
6. Ograja je povsod enaka (od 26. 12. 2026 tri vrste jeklenih pasov in mreža nad njimi); kje so v resnici druge vrste, ni vira.
7. Višine 643 od 1045 stavb in oblike streh so ocena; podatka o višini ni.
8. Križišča, robniki in črte na stranskih ulicah niso izrisani posebej; vira za črte ni.

## Približki in nepreverjeno

- Lege posameznih čolnov so razporejene po kartiranih pomolih in privezih, niso posamezno kartirane; njihove vrste, barve in oprema so izbrane po dolžini, brez vira. Velike jahte (krog 8) so v celoti ocena. Višine 643 stavb so ocena.
- Svetilke in palme tik ob ograji so iz skupnega dela sveta (kot prej), niso iz OpenStreetMap.
- Pločniki so široki 2 m, ker širine v podatkih ni; umaknjeni so 13 m od morja in ob predoru.
- Ulice so dvignjeni trakovi na terenu; križišča in konci niso izrisani posebej.
- Stari svet ostane v `js/world.js` kot rezerva, kadar podatki `js/data/monaco.js` niso naloženi (testi brez brskalnika).
- Razdelitev parkirišč na mesta je po običajni meri, ne kartirana. Drevesa iz ESA WorldCover stojijo na celicah 10 m, ne na izmerjenih legah.
- Kapljice dežja se vidijo tudi v predoru, ker pokrov tam zbledi.
- Nabrežna cesta (poti 699218006 in 25082741, 2182–2395 m desno) je izrisana v višini obale, ki je ocena: višinski model ima tam pobočje. Nekaj kratkih koncev ulic za stavbami in na pečini manjka.
- Portier (1289–1470 m): ploščad in viadukt sta nad progo odprta, ker bi streha kameri za avtom zakrila avto. Križišče pod Skalo (2970–3010 m levo): nagibi ulic so ocena, ker je višinski model tam zaradi bližnje Skale previsok.
- Različica 7 (26. 12. 2026), ocena brez vira: vrste oken in pritličij, razpored naprav na strehah, zaplate, jaški in razpoke v cesti, obloge in vrata v predoru, vrsta palm in oblika krošenj, grmi in gredice, pasovi opreme na ploščadih, zasedenost parkirnih mest (~70 %), oprema na robu obale, prižgana okna in odsevi; višine dorisanih stavb brez oznake v OpenStreetMap.
- Referenca varovalke zamrznjenih prog (`tests/golden/testne-proge.json`) je osvežena samo za Monako, z orodjem in zapisanim razlogom (posodobitev je uporabnik izrecno odobril 24. 12. 2026).

## Posnetki na novi osi (prej / potem)

»Prej« je nova os s prejšnjo okolico, »potem« je popravljena okolica.

![Suho, nova os](../slike/monaco/nova-os-suho.webp)

![Dež, nova os](../slike/monaco/nova-os-dez.webp)

![Noč, nova os](../slike/monaco/nova-os-noc.webp)

## Starejši posnetki (prej / potem, še na stari osi)

![Suho](../slike/monaco/pred-po-suho.webp)

![Dež](../slike/monaco/pred-po-dez.webp)

![Noč](../slike/monaco/pred-po-noc.webp)

## Viri

- Mesto, obala, pristanišče, stavbe, ulice, drevesa, svetilke: © OpenStreetMap contributors, ODbL 1.0.
- Višine ceste: IGN, RGE ALTI, Licence Ouverte / Etalab 2.0.
- Relief: Copernicus DEM GLO-30.
- Dan dirke (samo dejstva): Wikipedia, »Circuit de Monaco«, CC BY-SA 4.0.
- Rastje, kjer ga OpenStreetMap nima, in okolica na menijskem zemljevidu: ESA WorldCover 2021 (CC BY 4.0), Terrain Tiles (javna domena).
- Ograja ob progi (samo dejstva): [Formula 1](https://www.formula1.com/en/latest/features/2014/5/Monte-Carlos-miracle---making-Monaco-race-ready.html) (dolžina pasov, površina mreže), [FIA 2017](https://www.fia.com/sites/default/files/formula_one_monaco_grand_prix_2017_document_-_doc_2.pdf) (tri vrste pasov in zaščitna mreža v enem ovinku).
- Zapis z licencami: `README.md`, »Zasluge« (`docs/zasluge/monaco.md`).
