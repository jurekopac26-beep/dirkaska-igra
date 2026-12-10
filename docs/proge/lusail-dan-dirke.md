# Lusail, Katar: dan dirke

UKAZ 15.55 (#1627): elementi dneva dirke za progo `lusail`, za stikalom (na koncu `js/world-lusail-obcestje.js`, ki ga `index.html` že naloži; ovije `LK.extra` za obcestjem). Fizika se ne spreminja; vse je statična kulisa za zaščitno črto, brez trkov, brez novih materialov in klicev risanja.

## Viri (samo javni opisi, OSM, javni višinski modeli)
- Dirkališče Lusail: stalna proga sredi puščave severno od Dohe, odprta 2004, razsvetljava za nočne dirke, paddock za stavbo boksov — Wikipedia, licenca [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Redarji (oranžni kombinezoni, mesta z gasilnimi aparati, rešilno in gasilsko vozilo v pripravljenosti) — javni opisi dela redarjev na dirkah (Wikipedia, CC BY-SA 4.0).
- Vročina v Katarju (poleti nad 40 °C) in hlajenje na prostem (ventilatorji z meglico, voda za pitje, senčniki) — Wikipedia, »Climate of Qatar«, CC BY-SA 4.0.
- Veliki avtomobili (SUV, pickupi) kot vsakdan na cestah Katarja — javni opisi prometa v Katarju.
- Prostih fotografij dneva dirke na tem dirkališču nismo uporabili; videz je sestavljen iz zgornjih opisov. Lega: OSM (ODbL 1.0), že v `js/tracks/lusail.js` in `js/world-lusail.js`.

## Možnosti
- **A (skromno)**: na vsakem redarskem mestu dva redarja v oranžnem, gasilni aparat, bel senčnik, hladilna torba z vodo; vodne ovire (rdeče-bele) in stožci na vhodu in izhodu boksov.
- **B (srednje)**: A + paddock za stavbo boksov (beli in bordo šotori, stoli, skladi gum, agregati, svetli kombiji in pickupi ekip, beli električni vozički), bel zdravniški šotor pred izhodom boksov, bordo in bele zastavice brez napisov, svetli avtomobili v vrstah za glavno tribuno in tribuno DOHA.
- **C (polno, izbrano)**: B + ventilatorji z meglico in hladilniki vode za tribunami, rešilec in gasilsko vozilo pri zdravniškem šotoru, več parkiranih avtomobilov (tudi za tribuno AL DAAYEN).

Brez napisov, znakov, imen in znamk; brez novih gledalcev (redarji, ekipe in zdravniki so osebje); avtomobili samo svetlih barv.

## Obremenitev (`tools/obremenitev.mjs`, 6 vzorcev, največ)
| | klici | oglišča |
|---|---|---|
| brez | 214 | 380,4 tisoč |
| A | 214 | 380,9 tisoč |
| B | 214 | 380,9 tisoč |
| C | 214 | 380,9 tisoč |

Paddock in parkirišča so večinoma za stavbami in tribunami (izven vzorcev); v celoti B doda okoli 36 avtomobilov (~12 tisoč oglišč), C okoli 52 (~17 tisoč). Daleč pod mejo (`tests/golden/perf.json`: ~300 klicev, ~900 tisoč oglišč).

## Vklop
Odločitev `dd-lusail` (Matej, 9. 12.): **C**, vklopljeno (`OK = true`, `RECOMMENDED = 'c'`). `?dd=a|b|c` v naslovu pokaže drugo možnost, `?dd=0` izklopi. Slika privzetega videza: `docs/slike/lusail-dan-dirke/C-1.webp`. Slike: `docs/slike/lusail-dan-dirke/<A|B|C>-<90|330>.webp` (90 m: glavna tribuna, zdravniški šotor in rešilec; 330 m: izhod boksov z vodnimi ovirami).
