# Cestna površina: zrno, obraba, mokra cesta (25. 12. 2026)

Naloga z #2308 (razdelitev grafike): cesta kot v resnici na vseh nezamrznjenih progah, v skupnem pogonu. Veja `grafika/cesta-2512`, gradi na #2323 (`js/makadam-relief.js`). Fizika, oprijem, širina in potek cest so enaki kot prej.

## Kaj je novo

- **Zrno** (`js/render-cesta.js`): asfalt, beton, tlak in makadam dobijo kamenčke, počasne lise in relief, ki lovi sonce. Ena ploščica 256 × 256 točk v dveh merah (5,2 m in 22,9 m), brez slik z interneta; v daljavi se zgladi, da ne migota.
- **Mokra cesta**: film vode temni cesto, v daljavi pa odseva nebo. Luže stojijo v kolesnicah in vdolbinah, dež dela v njih kroge.
- **Privzeta obraba** (`js/world-cesta.js`): prej jo je dobilo le nekaj prog iz tabele `PROGE`, zdaj vse žive proge s skupnim asfaltom. Odprte ceste dobijo zglajeni kolesnici, oljni pas, zaplate, obrabljene črte in okrušen rob ob bankini, dirkališča prah ob robu in obrabljene črte.
- **Razpoke**: mrežaste v kolesnicah, prečne in vzdolžne, z zalitimi stiki; na odprtih cestah močnejše (0,6), na dirkališčih komaj vidne (0,22).
- **Sledi gum** niso več enakomerno črne: prekinjene so po zrnu asfalta.
- **Makadam in tlak** (cele proge in odseki) dobita svoje zrno, makadam je manj oranžen; beton na Rastru se v dežju zmoči enako kot asfalt.
- **Pozimi**, ko dež pada kot sneg, na cesti ni krogov kapljic, makadam pod steptanim snegom pa je tak kot prej (brez kamenčkov in luž); ko se letni čas zamenja, se vrneta.

## Kdo dela mokro cesto

Izbira B s 5. 12. 2026 (`docs/mokra-cesta.md`: zmeren odsev neba, luže, krogi kapljic) ostane, kjer je že bila: na progah iz tabele `LOOK` v `js/world-dez.js`. Tam nova plast doda samo suho zrno. Film vode iz `js/render-cesta.js` dela le na progah brez tega videza, približno enako močno. Dva filma na isti cesti se ne seštejeta; to preverja test.

## Kje se nastavi

| Kaj | Kje |
|---|---|
| moč zrna, lis, sonca in filma po vrsti ceste | `K` v `js/render-cesta.js` (`cesta`, `dirka`, `beton`, `tlak`, `prod`) |
| odsev neba, krogi, mokrota, kje stoji voda | `U.W` v isti datoteki |
| obraba posamezne proge | vrstica v `PROGE` v `js/world-cesta.js`; `null` pomeni cesto, kot jo je zgradil graditelj proge |
| razpoke | `kRaz` v osnovnih vrsticah `DIRKA` in `CESTA` ali v vrstici proge |
| stanje ceste iz podatkov proge | `roadWear` (0 = brez razpok in zaplat), `wearBare` |

V odprti igri se moči menjajo sproti: `Render.ext.cesta.K.cesta.uK.value.set(zrno, lise, sonce, film)`.

## Česa plast ne spreminja

- Zamrznjenih prog (`test`, `pending`), Londona in Kolija. Zadnja dva nimata oznake, sta pa v pravilih zapisana kot zamrznjena.
- Betona na Rastru (izbira 23. 12. 2026: enakomerno siv, brez stikov in sledi): dobi samo drobno zrno in mokri videz.
- Poti v vrsticah `PROGE`, potrjenih na slikah 10. 11. 2026: novi so samo razpoke in stik.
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

Moči zrna, razpok in odseva so nastavljene po pogledu s kamere za avtom, ne po meritvah iz virov. Novih virov in slik ni; vsi vzorci so narejeni v kodi z istim semenom (25127, 25128), zato je cesta vsakič enaka.

## Preverjanje

`tests/browser/cesta-povrsina.test.mjs` (Izoard, Zandvoort, Katu, Rastro in zamrznjene Jezero, Toskana, Sogeri, London) in `tests/browser/cesta.test.mjs`. Prstni odtisi svetov vseh 72 živih prog se ujemajo z goldnom (pet makadamskih, `katu`, `kildare`, `krasnahorka`, `pikesg` in `tapini`, s svežim goldnom iz #2323), zato ta plast novega goldna ne potrebuje.
