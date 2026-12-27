# Cestna površina: zrno, obraba, mokra cesta (25. in 26. 12. 2026)

Naloga z #2308 (razdelitev grafike): cesta kot v resnici na vseh nezamrznjenih progah, v skupnem pogonu. Prvi krog: veja `grafika/cesta-2512`, gradi na #2323 (`js/makadam-relief.js`). Drugi krog: veja `grafika/cesta-b-2512`, po uporabnikovem odgovoru 25. 12. 2026 (vprašanje 696): »Še močneje: več razpok, zaplat in obrabe ter izrazitejše luže«. V obeh krogih je to samo videz: fizika, oprijem, podlage, relief, širina, potek cest in kamere so enaki kot prej. **Luža je slika: v njej avto pelje enako kot zunaj nje.**

## Zakaj je bila razlika v prvem krogu samo zmerna

Ugotovljeno na slikah prvega kroga (`slike/cesta-2512`: Izoard, Seul, Zandvoort, Rastro, Katu, Caracoles, Krásna Hôrka).

1. **Merilo.** Kamera za avtom gleda na cesto od zgoraj in daleč naprej; tik za avtom je ena točka slike približno 3,5 do 4 cm ceste (moja ocena iz lege kamere), dlje nekajkrat več. Razpoke so bile 5 do 7 cm široke mehke črte z zmerno temnitvijo na že temnem asfaltu. Zmanjšane sličice teksture so jih izpovprečile v sivino, zrno še prej.
2. **Redkost.** Mreža razpok je nastala samo, kjer sta bila hkrati močna dva šuma, prečna razpoka v približno vsaki drugi ploščici 6,4 m. Na Izoardu so bile v kadru le tri ali štiri tanke črte. Novih zaplat in zalitih stikov ni bilo, kolesnici pa sta se izgubili ob širokem temnem pasu olja.
3. **Dež.** Film je cesto le posvetlil v daljavi in celo skril stare zaplate. Luže so bile medle lise brez obrisa in brez mokrega roba. Na progah z izbiro B (`LOOK`) je plast dodala samo suho zrno.
4. **Makadam.** Kolesnici je kazala samo senca reliefa, kamenja in lukenj ni bilo; v dežju je bil samo temnejši, brez vode v kolesnicah.
5. **Beton** na Rastru ima po uporabnikovi izbiri 23. 12. samo drobno zrno; tam se razlika ni smela videti.

## Drugi krog (26. 12.): kaj je novo

**Asfalt** (`js/world-cesta.js`):
- **Pet vrst razpok** iz ene ploščice 25,6 × 6,4 m: mrežaste v kolesnicah, v večjih kosih po vsem pasu, vzdolžne, prečne in zalite s temno maso. Črte so tako široke, da jih kamera za avtom vidi. Ploščica se po cesti obrača in zamika, zato se vzorec ne ponavlja vidno.
- **Zaplate** z ravnimi robovi in temnim zalitim stikom: novejše so temnejše od ceste, starejše svetlejše; na zaplati je asfalt spet cel, skoraj brez razpok.
- **Kolesnici** sta zglajeni in svetlejši, med njima je temnejši oljni pas.
- **Rob** odprtih cest je okrušen v kosih, umazan s peskom barve domače zemlje; na zemeljskih bankinah (Chamarel, El Jem, Isalo, Luanda, Mombasa, Portobelo) je odlomljen globlje. Talne črte ostanejo cele.
- Koliko tega ima proga, pove tabela `STANJE` (spodaj).

**Luže** (`js/render-cesta.js`, `LUZE`): stojijo v kolesnicah, v vdolbinah zaplat in mreže ter ob nižjem robu ceste, tam, kjer bi voda tekla in zastala; na strmini jih je manj. Vdolbina je sestavljena iz štirih prekritih skled, zato obris ni oval in ne sledi pravokotniku popravila; vode je več na obrabljeni cesti in v kotanji potega, na novi cesti in dirkališču malo. Vsaka ima oster obris, temno dno, odsev neba v barvi trenutnega vremena s svetlejšimi in temnejšimi deli oblakov ter temen moker rob; v daljavi se obris omehča, da ne migota. Delujejo tudi na progah z izbiro B: tam je dodana samo luža, film ostane tak, kot je bil izbran 5. 12.

**Makadam** (`PROD` v `js/world-cesta.js`): zbiti in svetlejši kolesnici, raztreseno kamenje med njima in ob robu, udarne jame, v dežju rjava kalna voda v jamah in odsev neba v kolesnicah. Pod steptanim snegom je plast izklopljena.

**Beton** na Rastru ostane enakomerno siv, brez razpok, stikov in sledi (izbira 23. 12.); v dežju potemni in se svetlika, voda pa stoji ob nižjem robu in v plitvih vdolbinah, kjer so se plošče posedle (domneva); cesta je strma, zato so luže majhne.

**Nizke podrobnosti** (telefon): pol manjši ploščici in manj branj teksture, isti vzorec.

### Koliko obrabe ima katera proga (`STANJE`)

| Stanje | Kakšna cesta | Proge |
|---|---|---|
| 0 | beton brez obrabe (izbira 23. 12.); krog na ledu | Rastro; Envalira |
| 0,15–0,35 | stalna dirkališča in nove ceste | Lusail, Buriram, Sakhir, Red Bull Ring, Aguascalientes, Sepang, Zandvoort, Tianmen, Kagerod, Río Hondo, Silkeborg |
| 0,45–0,7 | starejša dirkališča, vzdrževane ceste | Spa, Livorno, Pembrey, Seul, Bathurst, Biķernieki, Hakone, Chapman, Giza, Pikes, Sosnova, Montreal |
| 0,8–1 | stare gorske in podeželske ceste | Nürburgring, Izoard, Sa Calobra, Kotor, Kanaba, Ella, Cusco, Šipka in druge |
| 1,05–1,2 | najbolj razbite | Balea, Llogara, Gudauri, Koror, Luanda, Tatev, Chamarel, Savusavu, Trebević, Vaoala |

**Domneva:** stanje je določeno po vrsti in starosti ceste iz tabele v `docs/cesta-razpoke-barva.md`, ki je splošno znanje, ne popis poškodb. Za nobeno progo nimamo odprtega vira o stanju površine.

### Viri za vrste poškodb

- Ameriška zvezna uprava za ceste (FHWA), »Distress Identification Manual for the LTPP Program«, FHWA-HRT-13-092, 2014: <https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/ltpp/13092/>. Od tam so vrste: mrežaste razpoke od ponavljajoče se vožnje (v kolesnicah), bločne razpoke v približno pravokotnih kosih od 0,1 m² naprej, okrušen rob samo na cestah brez utrjene bankine, udarna jama kot skledasta vdolbina.
- Vojska ZDA, TM 5-626 »Unsurfaced Road Maintenance Management«, 1995: <https://www.wbdg.org/FFC/ARMYCOE/COETM/tm_5_626.pdf>. Od tam sedem vrst poškodb makadama, med njimi jame, kolesnice in raztreseno kamenje.
- Obe strani sta bili dostopni samo prek izvlečkov iskalnika; mreža seje ju ne dovoli. Slik iz njiju ni. **Domneva** so vse mere v kodi (širina razpok, velikost jam, globina, pogostost): nastavljene so po pogledu s kamere za avtom.

## Prehod ceste v tla (`js/world-prehod.js`, 26. 12.)

Naročilo: »Prehod med asfaltom in travo naj bo bolj naraven. Preveri, kaj lahko narediš na vseh progah.« Prej je bil rob mreže: ravna črta, trak enake širine in ene barve. Zdaj cesta prehaja v tla v plasteh z nepravilno širino:

1. **okrušen rob asfalta** z ostanki zemlje in prahu,
2. **prah in prod**, gostejši tik ob cesti,
3. **redka trava z golo zemljo**, ki jo jeziki trave ponekod prekrijejo do asfalta in čezenj,
4. **polna trava**.

Meja nikjer ni črta: premikajo jo trije šumi (približno 6 m, 1,3 m in 0,3 m). Barve plasti se izračunajo iz tal ob cesti na istem mestu (barva oglišč in slika tal), zato ni traku druge barve. Pozimi in jeseni se preberejo znova, da je rob zasnežen ali rjav kot tla. V dežju je bankina temnejša in mokra.

**Brez novih mrež, klicev risanja in oglišč:** mreže tal in bankine dobijo majhen podatek ob ogliščih (razdalja od roba asfalta, širina golega pasu), njihovi materiali pa nekaj vrstic senčilnika. Izjema je najnižja stopnja podrobnosti, kjer igra mirujoče mreže združuje: mreže z robom se združijo posebej (0 do 3 klice več).

| Cesta | Širina golega pasu | Kako |
|---|---|---|
| odprta ali krog po javnih cestah (Hakone, Hiva Oa), zelena pokrajina | približno 0,5 m | trava pride skoraj do asfalta |
| enako, suha pokrajina | do 1 m | širok prašen pas, malo trave |
| mesto ali vas (Seul, Livorno, Luanda, Mombasa, Kotor, Portobelo, Tuzla) | 0,2 do 0,6 m | ozko, prah ob robu |
| dirkališče | 0,1 m | ozek, urejen šiv; ob robnikih in njihovih koncih nič |
| makadam na dirkališču (Kildare, Harju, Krásna Hôrka) | 0,6 m | rob proda in trave |
| makadamska gorska cesta (Katu, Killar, Tapini, Pikes prod) | do 1 m | nasut prod se razredči v zemljo; kolesnice in kamenje ostanejo |
| lasten tlak z robnim pasom (Santo Antão, Ngorongoro) | do 1 m | zemlja in trava prekrijeta svetli robni pas, kamni ponekod gledajo iz nje |

Čisto ostane: mostovi, galerije, mesta z robnikom, zidom ali lastnim robom (`cestaRob`, `cestaCelo`), ustja stranskih cest (`World.cesta.cisto`), zamrznjene proge, London in Koli. Zürich je do pročelij tlakovan, zato prehoda nima. Vozišče samo ni nikoli tla: ne beton na progi Rastro ne nasuti odsek na Hiva Oa, ki je narisan z istim materialom kot tla okrog njega.

**Stopnje za izbiro:** `?prehod=0` brez, `?prehod=1` zmerno, `?prehod=2` močno (privzeto; `PRIVZETO` v `js/world-prehod.js`).

**Stikalo v datoteki proge** (ena vrstica, če skupna koda roba ne zadene dobro): `prehod: 0` izklopi, `prehod: 0.8` da širino golega pasu v metrih, `prehodCesta: true` je za cesto, ki ima vozišče in robni pas v eni mreži.

**Rastje na tleh:** plast preskoči prosojne, dvostranske in izrezane snovi (listje) ter snovi, ki barv oglišč ne uporabljajo. Snov, ki je kljub temu ne sme pobarvati, dobi `material.userData.prehod = true`. Barve oglišč smejo imeti tri ali štiri številke.

Širine in barvne razlike so **domneva** (splošno znanje o cestah brez utrjene bankine), ne meritev. Širina ceste, meja oprijema, podlage in fizika so enaki kot prej. Bilke in kamenje ob cesti (`js/world-rob.js`, privzeto izklopljeno, `?rob=a|b|c`) ter sledi in valovitost tal zunaj ceste so ločene naloge; ta plast jih ne podvaja.

## Prvi krog (25. 12.): kaj je novo

- **Zrno** (`js/render-cesta.js`): asfalt, beton, tlak in makadam dobijo kamenčke, počasne lise in relief, ki lovi sonce. Ena ploščica 256 × 256 točk v dveh merah (5,2 m in 22,9 m), brez slik z interneta; v daljavi se zgladi, da ne migota.
- **Mokra cesta**: film vode temni cesto, v daljavi pa odseva nebo. Luže stojijo v kolesnicah in vdolbinah, dež dela v njih kroge.
- **Privzeta obraba** (`js/world-cesta.js`): prej jo je dobilo le nekaj prog iz tabele `PROGE`, zdaj vse žive proge s skupnim asfaltom. Odprte ceste dobijo zglajeni kolesnici, oljni pas, zaplate, obrabljene črte in okrušen rob ob bankini, dirkališča prah ob robu in obrabljene črte.
- **Razpoke**: mrežaste v kolesnicah, prečne in vzdolžne, z zalitimi stiki; na odprtih cestah močnejše (0,6), na dirkališčih komaj vidne (0,22).
- **Sledi gum** niso več enakomerno črne: prekinjene so po zrnu asfalta.
- **Makadam in tlak** (cele proge in odseki) dobita svoje zrno, makadam je manj oranžen; beton na Rastru se v dežju zmoči enako kot asfalt.
- **Pozimi**, ko dež pada kot sneg, na cesti ni krogov kapljic, makadam pod steptanim snegom pa je tak kot prej (brez kamenčkov in luž); ko se letni čas zamenja, se vrneta.

## Kdo dela mokro cesto

Izbira B s 5. 12. 2026 (`docs/mokra-cesta.md`: zmeren odsev neba, luže, krogi kapljic) ostane, kjer je že bila: na progah iz tabele `LOOK` v `js/world-dez.js`. Tam nova plast doda suho zrno in, od drugega kroga, luže. Film vode iz `js/render-cesta.js` dela le na progah brez tega videza, približno enako močno. Dva filma na isti cesti se ne seštejeta; to preverja test. Luže drugega kroga (`LUZE`) dobi vsaka cesta, ki ji `js/world-cesta.js` pove, kje voda stoji (`ceVoda`); kjer tega ni (na primer Harju, Zürich, Ngorongoro), ostane videz iz prvega kroga.

## Kje se nastavi

| Kaj | Kje |
|---|---|
| moč zrna, lis, sonca in filma po vrsti ceste | `K` v `js/render-cesta.js` (`cesta`, `dirka`, `beton`, `tlak`, `prod`) |
| odsev neba, krogi, mokrota, kje stoji voda | `U.W` v isti datoteki |
| obraba posamezne proge | vrstica v `PROGE` v `js/world-cesta.js`; `null` pomeni cesto, kot jo je zgradil graditelj proge |
| koliko je cesta obrabljena (razpoke, zaplate, kolesnici, rob) | `STANJE` v `js/world-cesta.js`; proga brez vrstice vzame svoj `roadWear`, sicer 0,8 (odprta cesta) ali 0,35 (dirkališče) |
| makadam: pogostost jam, svetlost, moč kolesnic | `PROD` v isti datoteki |
| luže: obris, odsev neba, mokri rob | `LUZE` v `js/render-cesta.js` |
| razpoke prvega kroga (zamrznjene in potrjene vrstice) | `kRaz` v osnovnih vrsticah `DIRKA` in `CESTA` ali v vrstici proge |
| stanje ceste iz podatkov proge | `roadWear` (0 = brez razpok in zaplat), `wearBare` |

V odprti igri se moči menjajo sproti: `Render.ext.cesta.K.cesta.uK.value.set(zrno, lise, sonce, film)`.

## Česa plast ne spreminja

- Zamrznjenih prog (`test`, `pending`), Londona in Kolija. Zadnja dva nimata oznake, sta pa v pravilih zapisana kot zamrznjena.
- Betona na Rastru (izbira 23. 12. 2026: enakomerno siv, brez stikov in sledi): dobi samo drobno zrno in mokri videz (`STANJE` 0).
- Poti, pasov in barv v vrsticah `PROGE`, potrjenih na slikah 10. 11. 2026: ostanejo, `STANJE` jih samo okrepi ali oslabi.
- Prog z lastnim senčilnikom ulice (Zürich) in tlaka na Ngorongoru.

Harju dobi zrno in film vode, obrabe pa ne: njegova cesta ima drugo mero teksture in je v isti mreži s stranskimi ulicami.

## Popravljeno mimogrede

- Suhi lesk asfalta (`asphaltLook` v `js/render.js`) je računal z lego kamere, ki je three r128 temu materialu ne nastavi. Nova plast lego kamere vzame iz pogleda, zato lesk zdaj leži proti soncu.
- **Dolge ceste se spet rišejo samo na vidnem odseku.** `js/perf-mesta.js` izpusti odseke zunaj pogleda le, če senčilnik postavi točke enako kot three.js. Obraba je svojo vrstico vstavila pred `project_vertex`, zato so se ceste z obrabo (prej 20 prog iz `PROGE`, z novo plastjo skoraj vse) risale cele. Vrstica je zdaj za `project_vertex`; slika je enaka. Kdor senčilniku ceste kaj doda, naj to stori za `project_vertex`, sicer test pade.

## Napaka »reading 'G'« iz prvega kroga: pojasnjena

Ponovljena je na šestih progah (`ella`, `killar`, `caracoles`, `chapman`, `tuzla`, `isuna`), enako na `main` in v obeh krogih, torej ne pride od ceste. Nastane, kadar **skripta** med dirko sama kliče `Render.buildWorldSteps` za drugo progo: prvi korak gradnje (`buildG` v `js/world.js`) že sprosti mrežo tal stare proge, stari svet pa se riše naprej do zadnjega koraka. Kamera takrat vpraša za višino tal stare proge (`caGround`, `unGround`, `chGround`, `nrGround`, `vrGround`) in podatka ni več. Pri osmih korakih gradnje je to 7 premorov, vsakič po dve sličici, zato vedno 14 napak.

V igri se to ne zgodi: med nalaganjem se sličica ne riše (`if (ldBusy)` v `js/game.js`). Zato v kodi ceste ni popravka; kdor bo gradnjo klical iz svoje skripte, naj risanje ta čas ustavi.

## Meritve

Čas sličice pri 844×390 za avtom: `main`, prvi krog (`c3ac40746`) in končna koda na istem mestu. Vsako mesto ima 13 izmeničnih krogov (v vsakem krogu vse tri različice, vrstni red se menja). V tabeli je, za koliko je sličica daljša kot na `main` (mediana razmerij iz istega kroga): prvi krog → **zdaj**. Meri programski izris brez grafične kartice, zato velja razmerje, ne čas v milisekundah; na telefonu ni merjeno. Posamezna številka med ponovitvami niha za približno 2 odstotni točki.

| Mesto | Klici, oglišča (nizke; visoke) | Nizke, suho | Visoke, suho | Visoke, dež |
|---|---|---|---|---|
| Seul 1500 m (mesto) | 103, 627 tisoč; 145, 1245 tisoč | +7,5 % → **+5,3 %** | +5,2 % → **+5,2 %** | +7,1 % → **+5,3 %** |
| Izoard 1900 m (stara gorska cesta) | 113, 366 tisoč; 167, 1011 tisoč | +8,2 % → **+8,4 %** | +1,7 % → **+9,4 %** | +8,1 % → **+9,7 %** |
| Katu-Jaryk 400 m (makadam) | 152, 700 tisoč; 210, 1023 tisoč | +4,4 % → **−1,7 %** | +3,2 % → **+1,8 %** | +2,0 % → **+2,2 %** |
| Zandvoort 1700 m (dirkališče) | 86, 197 tisoč; 117, 292 tisoč | +8,3 % → **+8,6 %** | +8,3 % → **+6,5 %** | +9,4 % → **+10,2 %** |
| Kildare 700 m (makadamski odsek) | 106, 439 tisoč; 113, 458 tisoč | +12,3 % → **+4,9 %** | +10,4 % → **+8,7 %** | +10,1 % → **+9,0 %** |
| Rio do Rastro 800 m (beton) | 141, 579 tisoč; 201, 1081 tisoč | +2,3 % → **+2,9 %** | +2,7 % → **+2,9 %** | +4,1 % → **+6,6 %** |
| Los Caracoles 10300 m (gorska, suho podnebje) | 116, 252 tisoč; 144, 277 tisoč | +5,3 % → **+2,3 %** | +5,3 % → **+7,2 %** | – |
| Kanaba 1000 m (največ klicev) | 162, 601 tisoč; 251, 3211 tisoč | +5,4 % → **+2,1 %** | +2,7 % → **+2,0 %** | – |
| Porto Moniz 1000 m (največ oglišč) | –; 317, 2343 tisoč | – | +5,1 % → **+6,1 %** | – |
| Santo Antão 1205 m (tlak) | –; 179, 837 tisoč | – | +3,0 % → **+6,8 %** | – |
| **Povprečje** |  | +6,7 % → **+4,1 %** | +4,8 % → **+5,7 %** | +6,8 % → **+7,2 %** |

Krajši čas od prvega kroga prinesejo: teksture te plasti brez anizotropnega filtra, na cesti eno branje šuma in eno branje profila manj, pri nizkih podrobnostih samo najbližja stopnja zmanjšane teksture (na `main` in v prvem krogu se mešata dve), v senčilniku pa brez `exp` in `sin`.

Klici in oglišča so pri visokih podrobnostih na vseh teh mestih enaki kot na `main`. Pri nizkih so enaki ali za malenkost manjši (Rastro 2 klica in 12 tisoč oglišč manj, Los Caracoles in Kanaba nekaj oglišč manj), le Kanaba ima en klic več. Čas skripta na sličico se ne spremeni (0,2 do 0,8 ms). Na telefonu z grafično kartico še ni merjeno.

Proračun za telefon (`tests/browser/perf.test.mjs`: nizke podrobnosti, sence, šest mest na krog) drži na vseh 28 izmerjenih progah, prej in potem. V povprečju je največ en klic in 3 tisoč oglišč več; na `caracoles`, `balea` in `rbring` je oglišč 12 do 14 tisoč manj, ker je spet narisan samo vidni odsek. Najvišji vrednosti sta enaki kot prej: 271 klicev (`kanaba`) in 885 tisoč oglišč (`portomoniz`).

## Kaj je ocena

Moči zrna, razpok, luž in odseva ter stanje posamezne proge so nastavljeni po pogledu s kamere za avtom in po vrsti ceste, ne po meritvah iz virov (glej »Domneva« zgoraj). Luža na asfaltu od blizu odseva več neba kot prava (ob bregu 2, v globini 15 odstotkov namesto 3 do 6), da jo voznik z višine kamere sploh prepozna. Slik od drugod ni; vsi vzorci so narejeni v kodi z istim semenom, zato je cesta vsakič enaka.

## Preverjanje

`tests/browser/cesta-povrsina.test.mjs` (43 preverjanj) in `tests/browser/cesta.test.mjs`. Prvi meri na živih progah (Izoard, Llogara, Zandvoort, Katu, Rastro, Hiva Oa, Santo Antão, Buriram) in na zamrznjenih (Jezero, Toskana, Sogeri, London):

- vsaka plast (zrno, razpoke, zaplate, luže, kolesnice in luknje na makadamu, prehod v tla) je na sliki res vidna, ko je vklopljena, in izgine, ko je izklopljena; ista sličica je dvakrat enaka;
- luže stojijo samo v dežju; pozimi na steptanem snegu jih ni, poleti se vrnejo;
- mrež in oglišč je enako kot brez plasti; na najnižji stopnji, kjer igra mreže združuje, so zaradi roba največ tri mreže več;
- mostovi, galerije in robniki so brez prahu in trave, nasuti odsek na Hiva Oa in beton na progi Rastro nista tla;
- na zamrznjenih progah ni ničesar od tega;
- vsi senčilniki se prevedejo, napak na strani ni.

Prstni odtisi svetov vseh 72 živih prog se ujemajo z goldnom, ki je na `main` od #2365, zato ta plast novega goldna ne potrebuje.
