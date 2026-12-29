# Preizkus cele igre kot igralec, 28. 12. 2026

Osnova `main` 3ff5538, veja `popravek/preizkus-2812`. Brskalnik (Chromium, programski WebGL), telefon ležeče 844×390 in računalnik 1366×768.

**Prehojeno:** prvi zagon in poskusna vožnja, meni, izbira proge in možnosti dirke, garaža, kariera, prvenstvo »Legende« (prva dirka, lestvica), Šola vožnje (lekcija in začetek vožnje skozi šolo), hitra dirka z 12 in 22 avti, noč, dež, nevihta, poškodbe in gorivo, postanek v boksih, prekinitev in nadaljevanje, grafika Retro, Normalno in Visoko med dirko, Klasična in Nova fizika, rezultati, posnetek, foto, lestvica, dosežki, dirka s prijateljem (samo vstopni zaslon), nazaj v meni. V konzoli ni bilo nobene napake. Vožnja skozi šolo do konca ni prevožena.

**Ni ocenjeno:** hitrost in zatikanje. Programsko risanje je prepočasno za oceno, potreben je pravi telefon.

## Popravljeno

| Resnost | Kaj | Kje | Kako ponoviš | Test |
|---|---|---|---|---|
| visoka | Menjava fizike sredi dirke: rekord kroga in duh gresta pod novo fiziko, čeprav dirka teče po stari; v Šoli vožnje enako z medaljo | `js/game.js`, `recKey`, `schoolPhys` | dirka v Klasični, prekinitev, Nastavitve, Nova, do cilja | `tests/browser/fizika-rekord.test.mjs` |
| nizka | Poskusna vožnja (45 s) in lekcije na čas se začnejo z napisom »99 KROGOV« in z napovedjo 99 krogov | `js/game.js`, uvod dirke | prvi zagon, Poskusna vožnja | `tests/browser/prvi.test.mjs` |

## Odprto

Visokih in srednjih ni. Nizke:

1. **Vožnja skozi šolo, telefon:** oznaka kroga (številka) gre ob začetku čez napis »Krogi 0 / 32«.
2. **Lestvica, proge brez skupne lestvice:** pod rekordi je v enem odstavku naštetih vseh nekaj deset prog s kronometrom, konec je odrezan do drsenja ([slika](slike/preizkus-2812/lestvica-besedilo.webp)).
3. **Garaža:** vidna je vrstica »MOCKUP« (Kariera, Brezplačno, Polna igra, Veteran). Garaže ta preizkus ne spreminja.

## Vprašanja (okus)

1. **Rezultati na telefonu:** tabela je visoka okoli dve vrstici, ker nad njo stoji »Najboljši trenutek«, pod njo pa dve vrsti gumbov; drsi in se odpre pri igralcu ([slika](slike/preizkus-2812/rezultati-telefon.webp)). Izbire: (a) ostane; (b) na telefonu »Najboljši trenutek« v eni nizki vrstici. Predlog: b.
2. **Gumb »Na progo«** stoji na sredini zaslona, tik nad avtom, ko avto stoji ([šola](slike/preizkus-2812/na-progo-sola.webp), [dirka](slike/preizkus-2812/na-progo-prvenstvo.webp)). Izbire: (a) ostane; (b) nižje, med tipkami. Predlog: b.
3. **Lestvica prvenstva** se odpre na vrhu, zato igralec na 20. mestu svoje vrstice ne vidi brez drsenja; rezultati dirke se odprejo pri igralcu ([slika](slike/preizkus-2812/lestvica-prvenstva.webp)). Izbire: (a) ostane na vrhu; (b) odpre se pri igralcu. Predlog: b.
