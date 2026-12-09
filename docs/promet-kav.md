# Promet: Baltik, Rusija, Kavkaz in Srednja Azija (`traffic: 'kav'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.kav`): Latvia, Russia, Georgia, Armenia, Kazakhstan, Uzbekistan.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet kav` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vrste vozil v prometu (po pogostosti, viri spodaj)

Statistike voznih parkov po obliki karoserije teh držav niso objavljene; vrstni red je iz števila vozil v voznem parku (Rusija),
prodaje in proizvodnje (Rusija, Kazahstan, Uzbekistan, Latvija) in uvoza (Gruzija). Samo oblika in mere razreda, brez znamk in modelov.

| # | vrsta (oblika) | mere razreda | kje pogosta | vir |
|---|---|---|---|---|
| 1 | kompaktna limuzina s 4 vrati, sprednji pogon | 4,3–4,4 m | vse države; največ novih in v voznem parku | [1], [2], [4], [5] |
| 2 | kompaktni SUV (crossover), 5 vrat | 4,3–4,5 m | Rusija (več kot 70 % prodaje 2025), Kazahstan, Uzbekistan, Latvija | [3], [5], [6], [8] |
| 3 | škatlasta limuzina iz 70. in 80. let, zadnji pogon | 4,1 m | Rusija (največ v voznem parku, prva med rabljenimi 2025), Kavkaz, Srednja Azija | [1], [7] |
| 4 | majhen terenec s 3 vrati, stalni štirikolesni pogon | 3,7 m | Rusija (okoli 1 milijon v voznem parku), Kazahstan | [1], [2] |
| 5 | mikrokombi (enoprostorec na mikro šasiji) | 3,5 m | Uzbekistan (druga po prodaji 2025) | [6] |
| 6 | hibridni liftback srednjega razreda | 4,5 m | Gruzija (prvi po uvozu), Armenija; taksiji | [9] |
| 7 | srednja limuzina | 4,9 m | Gruzija (drugi po uvozu), Kazahstan | [9] |
| 8 | mini poltovornjak na mikro šasiji | 3,4 m | Uzbekistan | [6] |
| 9 | velik SUV s tremi vrstami sedežev | 4,7 m | Latvija (prvi po prodaji 2024) | [8] |
| 10 | mikro hatchback s 5 vrati | 3,6 m | Uzbekistan, Kazahstan | [6], [5] |
| 11 | klinast hatchback s 5 vrati iz 80. in 90. let, sprednji pogon | 4,0 m | Rusija (okoli 0,9 mio. v voznem parku), Kavkaz, Srednja Azija | [10] |
| 12 | kompaktni hatchback s 5 vrati | 4,3–4,4 m | Rusija (okoli 0,75 mio. v voznem parku), Latvija, Kazahstan | [10] |

Viri (naslov strani in spletno mesto; modeli in znamke iz virov niso prepisani): [1] vozni park Rusije 2025 (najpogostejša škatlasta limuzina 1,2 mio., kompaktna limuzina 1,1 mio., terenec 1 mio.): zr.ru ; [2] statistika registracij, prodaja novih vozil v Rusiji 2025: finance.mail.ru ; [3] delež SUV v Rusiji 2025: www1.ru ; [4] limuzine in hatchbacki v Rusiji 2025: www1.ru ; [5] Kazahstan, najbolj prodajani 2025: en.tengrinews.kz ; [6] Uzbekistan, prodaja in proizvodnja 2025: kun.uz, stat.uz ; [7] rabljeni v Rusiji 2025: www1.ru ; [8] Latvija 2024, prodaja po modelih: bestsellingcarsblog.com ; [9] Gruzija, uvoz po modelih: bm.ge ; [10] vozni park Rusije 1. 7. 2025 (statistika registracij): autonews.ru .

## Vozila

| # | id | IME | vrsta | dolžina | barva |
|---|---|---|---|---|---|
| 1 | kulan | KULAN | kompaktna limuzina, 4 vrata | 4,4 m | srebrna, bela, bež |
| 2 | manul | MANUL | kompaktni SUV | 4,4 m | bela, srebrna, rdeča |
| 3 | bobak | BOBAK | škatlasta limuzina 70. in 80. let | 4,15 m | bež, svetlo modra, rumena |
| 4 | argali | ARGALI | majhen terenec s 3 vrati | 3,74 m | svetlo zelena, bela, bež |
| 5 | sajga | SAJGA | mikrokombi (enoprostorec na mikro šasiji), drsna vrata | 3,5 m | bela, svetlo modra, srebrna, bež |
| 6 | maral | MARAL | hibridni liftback s 5 vrati (taksi) | 4,5 m | bela, srebrna, svetlo modra, biserno bež |
| 7 | irbis | IRBIS | srednja limuzina, 4 vrata | 4,9 m | bela, srebrna, šampanjec, svetlo modrosiva |
| 8 | korsak | KORSAK | mini poltovornjak na mikro šasiji (kabina iz SAJGE), odprt keson s stranicami | 3,5 m | bela, svetlo modra, srebrna, svetlo bež |
| 9 | sobolj | SOBOLJ | velik SUV s tremi vrstami sedežev (5+2), 5 vrat, strešni nosilci (kit MANUL raztegnjen) | 4,7 m | biserno bela, srebrna, svetlo modrosiva, peščena |
| 10 | tekunica | TEKUNICA | mikro hatchback s 5 vrati: ovalni žarometi, kromirana »nasmejana« maska, visoke zadnje luči z okroglim odsevnikom, črna letev ob boku (kit PAPIGA) | 3,6 m | bela, srebrna, svetlo rumena, svetlo mentolna |
| 11 | vihuhol | VIHUHOL | klinast hatchback s 5 vrati (80. in 90. leta): pravokotni žarometi, črni plastični odbijači, jeklena platišča s pokrovi | 4,0 m | kremno bela, bež, svetlo modra, srebrna |
| 12 | dzejran | DŽEJRAN | kompaktni hatchback s 5 vrati, platišča s 5 kraki, pokončne zadnje luči | 4,35 m | srebrna, bela, svetlo modrosiva, rdeča |

Vseh 12 vozil iz tabele razredov je narejenih, vsa imajo `budget` največ 1400 trikotnikov zunaj in znotraj na Normal (kot veja AFR).
MANUL, BOBAK in ARGALI so za to (3. 12.) izgubili senčno črto pasu in notranji disk meglenk; MANUL in ARGALI imata manj delov obrob lokov.
