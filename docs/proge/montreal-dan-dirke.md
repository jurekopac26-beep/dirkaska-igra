# Montréal, Kanada: dan dirke

Ukaz 15.55 (#1627), veja `dodelava/montreal-dan-dirke`; prenesena na `claude/montreal-dan-dirke` nad osnovo #1664 (`dodelava/montreal-2`, 10. 12.). Oprema, ki je ob progi na Île Notre-Dame samo na dirkalni dan. Graditelj `mtRaceDay` v `js/world-montreal.js` (lasten, ne iz Pikes Peak #1702; samo zgled). Fizika vožnje nespremenjena; nič ni trdno (samo videz ob ograji in za njo).

## Viri in licence

- **Redarji ob progi**: [Motorsport marshal](https://en.wikipedia.org/wiki/Motorsport_marshal) (Wikipedija, licenca [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)): redarji v oranžnih kombinezonih na postojankah ob progi, vodja postojanke pokliče vozilo za odvoz; zastave in radijska zveza. Zato: postojanke (kabina, zastava), oranžni redarji, vlečna vozila ob izhodih ovinkov.
- **Zaprte ceste na otok**: javna novica CBC, 2025 ([cbc.ca/1.7638694](https://www.cbc.ca/1.7638694)): dostopi na Île Notre-Dame so med dirkalnim koncem tedna zaprti za vozila, ob ograjah so okrasni elementi. Zato: zapore krakov križišč (stožci, plastične pregrade) in prevleke na ograjah ob tribunah.
- **Odvoz avtov**: javna novica GPToday, 2013 ([gptoday.net](https://www.gptoday.net/en/news/f1/193742/marshals-better-trained-after-fatal-incident-in-2013)): po nesreči leta 2013 so spremenili postopke z vozili za odvoz. Zato: vlečna vozila stojijo za ograjo, ne na progi.
- **Lega**: ceste, tribune, mostovi in voda iz OpenStreetMap prek Overture (že v `README.md`, »Zasluge«, Montréal; ODbL 1.0).
- **Brez vira (približek)**: veliki zasloni, mostovi za pešce čez progo, šotori, stranišča, gasilsko in reševalno vozilo so običajna začasna oprema dirkalnega dne; mesta so izbrana po legi tribun in križišč iz OSM, ne po fotografijah. Nikjer imen prireditev, sponzorjev, znamk ali oseb; brez napisov.

Ni uporabljeno: Google Maps, Earth, Street View; strani prireditelja in strani z imeni oseb v naslovu.

## Možnosti

Zastavica `?dd=a|b|c|0` (`mtDdLevel`). Privzeto `MT_DD_DEF = 'b'`, a `MT_DD_ON = false`: na `main` brez »ok« ni ničesar.

| | kaj | število (C) |
|---|---|---|
| **A** · samo redarji | postojanke na ~280 m (kabina, zastava, 2 redarja), ograje za gledalce na 4 odsekih | 14 postojank, 27 redarjev |
| **B** · A + služba (priporočeno) | + vlečna vozila ob izhodih ostrih ovinkov (do 6), odri za kamere, zapore krakov križišč, stranišča ob koncih tribun, 2 šotora | 6 vlečnih, 3 odri, 8 zapor, 20 stranišč |
| **C** · B + prireditev | + most za pešce (1832 m), gasilsko (630 m) in reševalno vozilo (640 m), več šotorov, 3 zasloni nasproti tribun | 8 šotorov, 1 most, 3 zasloni |

Gledalcev ni dodanih (samo redarji ob postojankah), skladno s pravilom »čim manj gledalcev«.

## Zmogljivost

Montréal, vsakih 100 m, kamera za avtom (normal/low), največ:

| dd | klici | najv. klici | tisoč oglišč | najv. tisoč oglišč |
|---|---|---|---|---|
| izklop | 155 | 251 | 493 | 737 |
| A | 155 | 251 | 512 | 779 |
| B | 155 | 251 | 516 | 786 |
| C | 156 | 251 | 516 | 783 |

Vse pod mejo (~300 klicev, ~900 tisoč oglišč); brez napak strani.

## Slike

`docs/slike/montreal-dan-dirke/<A|B|C>-<m>.webp`, ležeče, kamera za avtom: 440 m (postojanka, oder za kamero, stranišča, šotori, vlečno vozilo; pri C še zaslon) in 590 m (postojanka, vlečno vozilo; pri C gasilsko vozilo); `C-1790` most za pešce.

Orodje: `node tools/shot.mjs montreal --m 440,590 --lezece --q dd=<a|b|c>`.

## Odločitev

Kartica `dd-montreal`: izbrana **C (polno)** (#1627, 17.35 in 18.00). `MT_DD_ON = true`, `MT_DD_DEF = 'c'`; `?dd=a|b` za primerjavo, `?dd=0` izklopi. Slika privzetega stanja (kamera za avtom, 440 m): `docs/slike/dd-montreal/C-1.webp`.

## Mostovi (popis #1625)

Po popisu železnic in mostov (Montréal nima železnice v svetu):

- Prosti konci krova (Avenue Pierre-Dupuy, Concorde) imajo betonski opornik; kjer je do 60 m suhega terena (OSM voda, meja višinske mreže), še klančino s travnatim nasipom 1 : 1,5. Vzhodna konca pri (-165; -638) in (-173; -656): opornik in klančina.
- Zahodni razpon Concorde se ne odreže več z radijem 520 m, ampak sega čez reko do brega (OSM voda); na bregu opornik.
- Konec nad progo pri (-488; -642) ostane brez opornika (ne sme stati na asfaltu). Kulisa Jacques-Cartier (1163 m, megla) nespremenjena.
