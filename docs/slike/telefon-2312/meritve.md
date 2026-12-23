# Opažanja s telefona 23. 12. (Sepang, Spa, Lusail)

Samo meritev in slike, koda igre ni spremenjena. `main` = e93551b, slike `tools/shot.mjs --lezece --velika`, kamera za avtom; `-pr` = ista točka na veji odprtega PR (Sepang #2195, Spa #2230, Lusail #2205). Razdalje: m po progi, m od osi.

## Sepang, ~3200 m levo: servisna cesta se konča odrezano

| Kaj | `main` | veja #2195 |
|---|---|---|
| točke ceste pod drugo ploskvijo (3000–3320 m, 8–44 m levo, mreža 1 × 4 m) | 21 od 159, do 0,13 m | 2 od 159, do 0,03 m |
| isto pri 3216–3224 m | do 0,11 m (rob trave ob ograji) | 0 |
| top konec ceste ~18 m levo od osi | da | da |

- Pravokoten konec: `js/world-sepang.js:98` (`nn.dd < 1 + HW`) izpusti vrste bližje kot 3,5 m od ograje. Pot v OSM teče ob ograji naprej (do 3304 m, 40,6 m levo).
- Prekritje s travo: `js/world-sepang.js:100`, višina `nrGround + 0.08` samo v dveh točkah na širino.
- 3044–3068 m levo: sivo servisno cesto za ~24 m zamenja svetla stranska (`js/world-sepang.js:99`, podatek `js/tracks/sepang.js:81`). Barva oglišč 0,88/0,88/0,90 proti 1,48/1,40/1,25, zato raven rez in skok tona. Na #2195 enako.

## Spa, ~730–824 m levo: mreža »brez stebrov«

- Stebri so: 35 od 35, razmik do 3 m, visoki 2,3 m. Ograja je dolga 98,2 m, 28,5–32,7 m od osi.
- Debeli so 0,07 m, od kamere pri 750 m oddaljeni 58–151 m: na sliki visoki 720 px so široki 0,4–1,0 px. Sivi so (0,55/0,56/0,60) pred čisto belo mrežo.
- Kraj: stebri `js/world.js:4386`, mreža `js/world.js:4385`; velja za vse proge z `yard` vrste 2. Na zadnji točki ograje stebra ni. Na sliki #2230 je mreža enaka.

## Lusail, ~4809 m desno: ograja se odpre v prazno

- Desna ograja se konča pri 4809 m, do 4926 m (118 m) ni narisane nobene, od 4927 m je zid boksov. To je uvoz v bokse, odprtina je namerna, konec ograje pa je brez zaključka.
- Kraj: `js/world-rbring.js:645` (`kindAt` vrne −1), odprtina `js/world.js:1266` (`pitOpenD`); velja za vse proge tega graditelja z boksi.
- Meja vožnje (`T.br`) je v odprtini 12,7 m do ~4870 m in 8,2 m od 4900 m. Ali avto tam zadene nevidno mejo, ni preizkušeno.
- Na sliki #2205 enako. Ni znano, ali je opažanje s telefona merilo na to.
