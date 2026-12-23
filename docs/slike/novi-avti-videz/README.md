# Osnovni videz petih novih avtov: zdaj in potem

»Zdaj« je `main` (b252077), »potem« veja `zbirna/deli-novi-avti-2312` (0194e474c). Ista kamera in barva, brez dodatkov iz garaže. Številke vrstic veljajo za vejo.

- **HUDOURNIK 26** (`hudournik.webp`): konici zgornjih treh loput sprednjega krila sta pomaknjeni naprej in stranska plošča je zadaj krajša, ker je guma prej prebadala lopute že z ravnimi kolesi (`js/cars/hudournik.js:112`, `178`–`181`).
- **SRŠEN 3** (`srsen.webp`): enak popravek zgornjih dveh loput in stranske plošče (`js/cars/srsen.js:68`, `132`–`134`).
- **MAMUT** (`mamut.webp`): odbijač je spodaj ožji s poševnima koncema, sprednji izrez kolesa je večji, okvir in vzmeti so bliže sredini, da zasukana guma ne sega vanje (`js/cars/mamut.js:92`, `138`, `155`, `166`, `177`, `183`).
- **NOSOROG MT** (`nosorogmt.webp`): enako kot MAMUT (`js/cars/nosorogmt.js:89`, `134`, `153`, `160`, `170`, `176`).
- **SLON MT** (`slonmt.webp`): enako kot MAMUT (`js/cars/slonmt.js:104`, `150`, `162`, `169`, `179`, `185`).

## Ali se vidi

- V garaži in od blizu: da, pri vseh petih. Pri formulah najbolj krilo, pri tovornjakih poševna konca odbijača; večji izrez in prestavljena prema sta manj opazna.
- V dirki (preverjen samo HUDOURNIK, kamera za avtom): komaj; loči se šele v povečanem izrezu.

Največja globina, do katere guma sega v druge dele avta (merjeno na mreži pri polnem zasuku v obe smeri):

| Avto | zdaj | potem |
|---|---|---|
| HUDOURNIK 26 | 13 cm | 5 cm |
| SRŠEN 3 | 12 cm | 5 cm |
| MAMUT, NOSOROG MT, SLON MT | 32 cm | 5 cm |

Preostalih 5 cm je enakih pri vseh petih in tudi pri ravnih kolesih; vzrok ni raziskan.

## Vožnja in trki

- **Vožnja je enaka**: podatki `phys` so pri vseh petih enaki na `main` in na veji.
- **MAMUT, NOSOROG MT, SLON MT**: sprememba je samo videz (in mesta za dodatke iz garaže).
- **HUDOURNIK 26 in SRŠEN 3 nista samo videz**: pokrov motorja je na veji nov del, ki lahko v trku odpade (`js/cars/hudournik.js:70`, `js/cars/srsen.js:26`). To ni povezano s krilom.
- HUDOURNIK ima na veji tudi izrisano notranjost odprtega kokpita (`js/cars/hudournik.js:184`); vidi se na slikah iz dirke.
