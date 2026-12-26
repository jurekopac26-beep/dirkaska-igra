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

**Luže** (`js/render-cesta.js`, `LUZE`): stojijo v kolesnicah, v vdolbinah zaplat in mreže ter ob nižjem robu ceste, tam, kjer bi voda tekla in zastala; na strmini jih je manj. Vsaka ima oster obris, temno dno, odsev neba v barvi trenutnega vremena s svetlejšimi in temnejšimi deli oblakov ter temen moker rob; v daljavi se obris omehča, da ne migota. Delujejo tudi na progah z izbiro B: tam je dodana samo luža, film ostane tak, kot je bil izbran 5. 12.

**Makadam** (`PROD` v `js/world-cesta.js`): zbiti in svetlejši kolesnici, raztreseno kamenje med njima in ob robu, udarne jame, v dežju rjava kalna voda v jamah in odsev neba v kolesnicah. Pod steptanim snegom je plast izklopljena.

**Beton** na Rastru ostane enakomerno siv, brez stikov in sledi (izbira 23. 12.), v dežju pa dobi plitve luže.

**Nizke podrobnosti** (telefon): pol manjši ploščici in manj branj teksture, isti vzorec.

### Koliko obrabe ima katera proga (`STANJE`)

| Stanje | Kakšna cesta | Proge |
|---|---|---|
| 0 | nova plast ali beton | Rastro, Envalira |
| 0,15–0,35 | stalna dirkališča in nove ceste | Lusail, Buriram, Sakhir, Red Bull Ring, Aguascalientes, Sepang, Zandvoort, Tianmen, Kagerod, Río Hondo, Silkeborg |
| 0,45–0,7 | starejša dirkališča, vzdrževane ceste | Spa, Livorno, Pembrey, Seul, Bathurst, Biķernieki, Hakone, Chapman, Giza, Pikes, Sosnova, Montreal |
| 0,8–1 | stare gorske in podeželske ceste | Nürburgring, Izoard, Sa Calobra, Kotor, Kanaba, Ella, Cusco, Šipka in druge |
| 1,05–1,2 | najbolj razbite | Balea, Llogara, Gudauri, Koror, Luanda, Tatev, Chamarel, Savusavu, Trebević, Vaoala |

**Domneva:** stanje je določeno po vrsti in starosti ceste iz tabele v `docs/cesta-razpoke-barva.md`, ki je splošno znanje, ne popis poškodb. Za nobeno progo nimamo odprtega vira o stanju površine.

### Viri za vrste poškodb

- Ameriška zvezna uprava za ceste (FHWA), »Distress Identification Manual for the LTPP Program«, FHWA-HRT-13-092, 2014: <https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/ltpp/13092/>. Od tam so vrste: mrežaste razpoke od ponavljajoče se vožnje (v kolesnicah), bločne razpoke v približno pravokotnih kosih od 0,1 m² naprej, okrušen rob samo na cestah brez utrjene bankine, udarna jama kot skledasta vdolbina.
- Vojska ZDA, TM 5-626 »Unsurfaced Road Maintenance Management«, 1995: <https://www.wbdg.org/FFC/ARMYCOE/COETM/tm_5_626.pdf>. Od tam sedem vrst poškodb makadama, med njimi jame, kolesnice in raztreseno kamenje.
- Obe strani sta bili dostopni samo prek izvlečkov iskalnika; mreža seje ju ne dovoli. Slik iz njiju ni. **Domneva** so vse mere v kodi (širina razpok, velikost jam, globina, pogostost): nastavljene so po pogledu s kamere za avtom.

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

## Meritve

Čas sličice pri 844×390 za avtom, prej (konica #2323, `72afa32c2`) in potem. Meri ga programski izris brez grafične kartice, zato je uporabna samo razlika, ne število. Nizke podrobnosti (telefon) so merjene na končni kodi, prej in potem takoj zapored. Visoke so še iz časa pred popravkom rezanja odsekov: dež takoj zapored, suho v dveh ločenih krogih. Starejša serija je pri nizkih na istih mestih dala od +2 do +13 %, posamezna številka torej niha do 9 odstotnih točk.

| Mesto | Klici, oglišča (nizke podrobnosti) | Suho, nizke | Suho, visoke | Dež, visoke |
|---|---|---|---|---|
| Izoard 1900 m | 113, 366 tisoč | 120,5 → 130,9 ms (+9 %) | 165,9 → 186,8 ms (+13 %) | 161,0 → 176,3 ms (+10 %) |
| Seul 1500 m | 103, 627 tisoč | 138,7 → 148,1 ms (+7 %) | 178,5 → 196,6 ms (+10 %) | brez izmenične meritve |
| Zandvoort 1700 m | 86, 197 tisoč | 106,8 → 111,9 ms (+5 %) | 126,7 → 143,0 ms (+13 %) | 125,9 → 134,6 ms (+7 %) |
| Katu-Jaryk 400 m | 152, 700 tisoč | 201,3 → 206,5 ms (+3 %) | 239,2 → 262,7 ms (+10 %) | brez izmenične meritve |
| Rio do Rastro 800 m | 149, 598 tisoč | 144,6 → 158,1 ms (+9 %) | 204,5 → 211,8 ms (+4 %) | brez izmenične meritve |

Klici in oglišča so na teh mestih enaki kot prej, pri nizkih in pri visokih podrobnostih. Čas skripta na sličico se ne spremeni (0,2 do 0,8 ms). Na telefonu z grafično kartico še ni merjeno.

Proračun za telefon (`tests/browser/perf.test.mjs`: nizke podrobnosti, sence, šest mest na krog) drži na vseh 28 izmerjenih progah, prej in potem. V povprečju je največ en klic in 3 tisoč oglišč več; na `caracoles`, `balea` in `rbring` je oglišč 12 do 14 tisoč manj, ker je spet narisan samo vidni odsek. Najvišji vrednosti sta enaki kot prej: 271 klicev (`kanaba`) in 885 tisoč oglišč (`portomoniz`).

## Kaj je ocena

Moči zrna, razpok, luž in odseva ter stanje posamezne proge so nastavljeni po pogledu s kamere za avtom in po vrsti ceste, ne po meritvah iz virov (glej »Domneva« zgoraj). Luža od blizu odseva malo več neba kot prava (najmanj 8 do 13 odstotkov namesto 3 do 6), da jo voznik z višine kamere sploh prepozna. Slik od drugod ni; vsi vzorci so narejeni v kodi z istim semenom, zato je cesta vsakič enaka.

## Preverjanje

`tests/browser/cesta-povrsina.test.mjs` (Izoard, Zandvoort, Katu, Rastro in zamrznjene Jezero, Toskana, Sogeri, London) in `tests/browser/cesta.test.mjs`. Prstni odtisi svetov vseh 72 živih prog se ujemajo z goldnom (pet makadamskih, `katu`, `kildare`, `krasnahorka`, `pikesg` in `tapini`, s svežim goldnom iz #2323), zato ta plast novega goldna ne potrebuje.
