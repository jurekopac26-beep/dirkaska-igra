# Cestna površina: zrno, obraba, mokra cesta (25. 12. 2026)

Naloga z #2308 (razdelitev grafike): cesta kot v resnici na vseh nezamrznjenih progah, v skupnem pogonu. Veja `grafika/cesta-2512`, gradi na #2323 (`js/makadam-relief.js`). Fizika, oprijem, širina in potek cest so enaki kot prej.

## Kaj je novo

- **Zrno** (`js/render-cesta.js`): asfalt, beton, tlak in makadam dobijo kamenčke, počasne lise in relief, ki lovi sonce. Ena ploščica 256 × 256 točk v dveh merah (5,2 m in 22,9 m), brez slik z interneta; v daljavi se zgladi, da ne migota.
- **Mokra cesta**: film vode temni cesto, v daljavi pa odseva nebo. Luže stojijo v kolesnicah in vdolbinah, dež dela v njih kroge.
- **Privzeta obraba** (`js/world-cesta.js`): prej jo je dobilo le nekaj prog iz tabele `PROGE`, zdaj vse žive proge s skupnim asfaltom. Odprte ceste dobijo zglajeni kolesnici, oljni pas, zaplate, obrabljene črte in okrušen rob ob bankini, dirkališča prah ob robu in obrabljene črte.
- **Razpoke**: mrežaste v kolesnicah, prečne in vzdolžne, z zalitimi stiki; na odprtih cestah močnejše (0,6), na dirkališčih komaj vidne (0,22).
- **Sledi gum** niso več enakomerno črne: prekinjene so po zrnu asfalta.
- **Makadam in tlak** (cele proge in odseki) dobita svoje zrno, makadam je manj oranžen; beton na Rastru se v dežju zmoči enako kot asfalt.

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

Suhi lesk asfalta (`asphaltLook` v `js/render.js`) je računal z lego kamere, ki je three r128 temu materialu ne nastavi. Nova plast lego kamere vzame iz pogleda, zato lesk zdaj leži proti soncu.

## Meritve

MERITVE

## Kaj je ocena

Moči zrna, razpok in odseva so nastavljene po pogledu s kamere za avtom, ne po meritvah iz virov. Novih virov in slik ni; vsi vzorci so narejeni v kodi z istim semenom (25127, 25128), zato je cesta vsakič enaka.

## Preverjanje

`tests/browser/cesta-povrsina.test.mjs` (Izoard, Zandvoort, Katu, Rastro in zamrznjene Jezero, Toskana, Sogeri, London) in `tests/browser/cesta.test.mjs`. Prstni odtisi svetov vseh 72 živih prog se ujemajo z goldnom (pet makadamskih, `katu`, `kildare`, `krasnahorka`, `pikesg` in `tapini`, s svežim goldnom iz #2323), zato ta plast novega goldna ne potrebuje.
