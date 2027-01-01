# Seznam nalog partyslo, 1. 1. 2027

Ena naloga = ena seja; naslov seje se začne z »partyslo <naloga>«. Vpisano pred zagonom. Račun dovoli hkrati 30 sej (29 in koordinacija); popravki imajo prednost pred grafiko.

## Popravki, osnova motorjev, pregled
| Naloga | Veja | Datoteke |
|---|---|---|
| P19, na main (#2488) | `popravek/rrp-zastavice-P19-0101` | js/napake.js, tools/posnetek.mjs |
| pregled nedokončanih sej | `koordinacija/nedokoncane-0101` | samo docs; nato po ugotovitvah |
| M0, predano c72d2b1bf | `garaza/motorji-osnova-M0-0101` | js/garaza-detajl/ (osnova, seznam, motorji), del motorja v js/garage3d.js |
| P1 | `popravek/garaza-razbit-P1-0101` | js/game.js (dirkaOf, skodaKonec), js/render.js (garageState), js/garaza-detajl/osnova.js, js/garage3d.js (carSteps) |
| P2, nato P2b, P2g, P2h, P9 | `garaza/gumbi-P2-0101` | js/garage.js, css/, cene in seznami delov, odpeljevanje v js/garage3d.js |
| P3, P3b | `kariera/zemljevid-P3-0101` | zemljevid kariere (js/kariera-atlas*.js, js/kariera-mesta*.js), css/ |
| P22, P13 | `trki/voznja-s-ceste-P22-0101` | js/core.js (unfenced, fallAt, hillSoft, ledge), js/game.js (odštevanje), js/lang.js |
| P23 | `popravek/luci-stekla-P23-0101` | js/render.js (breakWindow, crackDecal, luči), js/core.js (lightOut, PANE, panesOf) |
| P24 | `promet/pasovi-P24-0101` | js/core.js (Traffic), js/render.js (vozila prometa), js/game.js, js/promet* |
| P2l, P2m, P2n, P2o, P2f, P2i, P2c | `garaza/kliki-P2c-0101` | js/garage-klik.js, oznake in stekla v js/garage3d.js |
| P2d | `garaza/zaslon-P2d-0101` | zaslon v ozadju v js/garage3d.js (najprej samo predlogi) |
| P2k, na main (#2488) | `garaza/obrobe-P2k-0101` | obrobe delov motorja v js/garage3d.js (najprej samo predlogi) |
| P2j | `garaza/spojlerji-P2j-0101` | spojlerji v js/garage-klik.js, js/garage3d.js, podatki delov, shranjevanje |
| P3c, P3d, P3e, P3f, P3g, P3h | `kariera/vsebina-P3c-0101` | podatki kariere, kartice, js/menu.js (kariera), css/menu.css |
| P11 | `trki/predmeti-P11-0101` | skupna tabela predmetov, trki s predmeti v js/core.js, predmeti v svetovih prog |
| P12 | `trki/parkirani-P12-0101` | parkirani avti: js/core.js, js/render.js, svetovi prog (samo parkirani avti) |
| P15 | `ai/tekmeci-razred-P15-0101` | js/core.js (aiModel, field), js/game.js okoli 3315 |
| P16 | `ljudje/gledalci-P16-0101` | gledalci v js/render.js in svetovih |

## Čaka na prosto mesto
| Naloga | Datoteke |
|---|---|
| P17 | sprejeto, gre s krogom 16: `trki/prikolica-P17-0101` cff544134 |
| P20 | teče: `fizika/gume-spice-P20-0101`; garaža šele za P2h |
| P21 | teče: `popravek/varnostni-avto-P21-0101` |
| P25 | bboards |
| P6 gneča | js/render.js |
| P7 | Titan s cisterno, poškodbe |
| P8 zima na NIZKI | js/world-prehod.js |
| P10 | tests/browser/ |
| P2e | 80 vozil po M0, dva vala po 40 |

## Grafika prog (P18), datoteke samo svoje proge
| Proga | Veja | Popravki iste proge | Stanje |
|---|---|---|---|
| chapman | `proge/chapman-P18-0101` | P14 | teče |
| monaco | `proge/monaco-P18-0101` | P26 | teče |
| pikes | `proge/pikes-P18-0101` |  | teče |
| pikesg | `proge/pikesg-P18-0101` |  | teče |
| zurich | `proge/zurich-P18-0101` | P26 | teče |
| koror | `proge/koror-P18-0101` | P14 | teče |
| tapini | `proge/tapini-P18-0101` |  | teče |
| spa | `proge/spa-P18-0101` |  | teče |
| mapileng | `proge/mapileng-P18-0101` | P14, P26 | teče |
| aguascalientes | `proge/aguascalientes-P18-0101` |  | teče |
| balea | `proge/balea-P18-0101` |  | teče |
| batangas | `proge/batangas-P18-0101` |  | teče v seji Bâlea (preizkus treh prog) |
| bathurst | `proge/bathurst-P18-0101` |  | teče v seji Bâlea (preizkus treh prog) |
| bikernieki | `proge/bikernieki-P18-0101` |  | teče od 07.15 |
| buriram | `proge/buriram-P18-0101` |  | ustvarjena, čaka prosto mesto |
| canaries | `proge/canaries-P18-0101` | P14 | ustvarjena, čaka prosto mesto |
| caracoles | `proge/caracoles-P18-0101` | P14 | ustvarjena, čaka prosto mesto |
| chamarel | `proge/chamarel-P18-0101` |  | ustvarjena, čaka prosto mesto |
| cusco | `proge/cusco-P18-0101` |  | ustvarjena, čaka prosto mesto |
| dades | `proge/dades-P18-0101` | P4 (veja proge/dades-crte-K1854-3112) | ustvarjena, čaka prosto mesto |
| eljem | `proge/eljem-P18-0101` |  | ustvarjena, čaka prosto mesto |
| ella | `proge/ella-P18-0101` |  | ustvarjena, čaka prosto mesto |
| envalira | `proge/envalira-P18-0101` |  | ustvarjena, čaka prosto mesto |
| ghoufi | `proge/ghoufi-P18-0101` |  | ustvarjena, čaka prosto mesto |
| gudauri | `proge/gudauri-P18-0101` | P6 (samo Gudauri) | ustvarjena, čaka prosto mesto |
| hafit | `proge/hafit-P18-0101` |  | ustvarjena, čaka prosto mesto |
| hakone | `proge/hakone-P18-0101` |  | ustvarjena, čaka prosto mesto |
| hiva | `proge/hiva-P18-0101` |  | ustvarjena, čaka prosto mesto |
| isalo | `proge/isalo-P18-0101` |  | ustvarjena, čaka prosto mesto |
| isuna | `proge/isuna-P18-0101` | P14 | še ni ustvarjena |
| izoard | `proge/izoard-P18-0101` |  | še ni ustvarjena |
| kagerod | `proge/kagerod-P18-0101` |  | še ni ustvarjena |
| kanaba | `proge/kanaba-P18-0101` | P5 | še ni ustvarjena |
| katu | `proge/katu-P18-0101` |  | še ni ustvarjena |
| kildare | `proge/kildare-P18-0101` |  | še ni ustvarjena |
| killar | `proge/killar-P18-0101` | P27 | še ni ustvarjena |
| koli | `proge/koli-P18-0101` |  | še ni ustvarjena |
| kotor | `proge/kotor-P18-0101` | P5 | še ni ustvarjena |
| krasnahorka | `proge/krasnahorka-P18-0101` | P5 | še ni ustvarjena |
| kudowa | `proge/kudowa-P18-0101` |  | še ni ustvarjena |
| livorno | `proge/livorno-P18-0101` |  | še ni ustvarjena |
| llogara | `proge/llogara-P18-0101` | P14 | še ni ustvarjena |
| lombok | `proge/lombok-P18-0101` |  | še ni ustvarjena |
| london | `proge/london-P18-0101` |  | še ni ustvarjena |
| luanda | `proge/luanda-P18-0101` |  | še ni ustvarjena |
| lusail | `proge/lusail-P18-0101` |  | še ni ustvarjena |
| medeu | `proge/medeu-P18-0101` |  | še ni ustvarjena |
| mombasa | `proge/mombasa-P18-0101` |  | še ni ustvarjena |
| montreal | `proge/montreal-P18-0101` |  | še ni ustvarjena |
| ngorongoro | `proge/ngorongoro-P18-0101` | P14 | še ni ustvarjena |
| nring | `proge/nring-P18-0101` |  | še ni ustvarjena |
| ouninpohja | `proge/ouninpohja-P18-0101` |  | še ni ustvarjena |
| pembrey | `proge/pembrey-P18-0101` |  | še ni ustvarjena |
| portobelo | `proge/portobelo-P18-0101` |  | še ni ustvarjena |
| portomoniz | `proge/portomoniz-P18-0101` | P5 | še ni ustvarjena |
| quezaltepeque | `proge/quezaltepeque-P18-0101` |  | še ni ustvarjena |
| rastro | `proge/rastro-P18-0101` |  | še ni ustvarjena |
| rbring | `proge/rbring-P18-0101` |  | še ni ustvarjena |
| rio | `proge/rio-P18-0101` | P4 (veja proge/rio-crte-K1853-3112) | še ni ustvarjena |
| riohondo | `proge/riohondo-P18-0101` |  | še ni ustvarjena |
| sacalobra | `proge/sacalobra-P18-0101` |  | še ni ustvarjena |
| sakhir | `proge/sakhir-P18-0101` |  | še ni ustvarjena |
| santoantao | `proge/santoantao-P18-0101` |  | še ni ustvarjena |
| savusavu | `proge/savusavu-P18-0101` |  | še ni ustvarjena |
| seoul | `proge/seoul-P18-0101` |  | še ni ustvarjena |
| sepang | `proge/sepang-P18-0101` | P8 (samo Sepang) | še ni ustvarjena |
| silkeborg | `proge/silkeborg-P18-0101` |  | še ni ustvarjena |
| sipka | `proge/sipka-P18-0101` |  | še ni ustvarjena |
| sogeri | `proge/sogeri-P18-0101` |  | še ni ustvarjena |
| sosnova | `proge/sosnova-P18-0101` |  | še ni ustvarjena |
| suzuka | `proge/suzuka-P18-0101` | P4 (veja proge/suzuka-crte-K1852-3112) | še ni ustvarjena |
| tatev | `proge/tatev-P18-0101` |  | še ni ustvarjena |
| tianmen | `proge/tianmen-P18-0101` |  | še ni ustvarjena |
| trebevic | `proge/trebevic-P18-0101` |  | še ni ustvarjena |
| tuzla | `proge/tuzla-P18-0101` |  | še ni ustvarjena |
| ujarras | `proge/ujarras-P18-0101` |  | še ni ustvarjena |
| vaoala | `proge/vaoala-P18-0101` |  | še ni ustvarjena |
| vrsic | `proge/vrsic-P18-0101` | P4 (veja proge/vrsic-crte-K1856-3112) | še ni ustvarjena |
| zandvoort | `proge/zandvoort-P18-0101` |  | še ni ustvarjena |

## Starejše delo, ki ga seja naloge pregleda in prenese, kar je uporabno

Vir: `nedokoncane.md` na veji `koordinacija/nedokoncane-0101`.

| naloga | veja in commit |
|---|---|
| P7 | PR #1365 `test/tapini` (nastavitve cisterne) |
| P10 | PR #1275 `zamrznjene-ven` 832fca5 |
| portomoniz | `popravek/portomoniz-p307-2412` 50bb7e94f, `proge/portomoniz-faza-3-2412` c10ce4d |
| ella | `proge/ella-videz2-2512` |
| santoantao | `proge/santoantao-videz2-2512` |
| ghoufi | `proge/ghoufi-videz-2512` (preveri, kaj je novejše) |
| envalira | `proge/envalira-videz-2512` |
| llogara | `proge/llogara-faza-3-2412` |
| rastro | `dodelava/rastro-faza-3` |
| nring | `popravek/zivali-gorske-2312` |
| zandvoort | `claude/zandvoort-sencilniki-11-12` |

## Dodatno v vrsti za popravki (P10), nihče ne dela

1. N1: redčenje gozda v izletni coni, `claude/izletna-gozd-11-12` 8647d26c1 (chamarel, tianmen, kanaba, rastro, katu)
2. N2: obroči OSM v orodju, PR #2114 `popravek/raba-tal-krogi` (2 commita)
3. N3: telefon, polne sence in zapomnjena nižja raven, PR #1877 `telefon/sence-svet` (najprej primerjaj z #2063 in main)
4. N4: optimizacije 16 prog, PR #2063 `zbirna/svezenj-p2-skupna-koda` (prenos po delih)


## Dodano ob 3.55 (usmeritve na tabli)

| naloga | veja | vsebina |
|---|---|---|
| P3i | `kariera/vsebina-P3c-0101` | dela seja P3c do P3h: brezplačna 1. stopnja s 7 dogodki, števec zvezdic šteje vse |
| P28 | `sola/trki-P28-0101` | avtošola, `js/sola/`; čaka na mesto, uskladi s P12 |
| P29 | `meni/temne-ceste-P29-0101` | peti gumb samo za temne ceste, `js/menu.js`; čaka na mesto |
| kotor | veja proge | od 20 m pred ciljem levo in za ciljem nizek zidec na isti črti namesto nevidne meje |
| chamarel | veja proge | gledalci pri CP4 za ograjo |
| portomoniz | veja proge | majhni predmeti se zbijejo in razbijejo po tabeli P11, jeklene ograje ostanejo trdne |
| monaco | veja proge | 1265 m: ograja 8,8 m, cesta po OSM (možnost C) |

Tianmen, črno-beli bloki: že narejeno v krog16 (K1877). Starejše delo (#1191, #1585): danes ne.
| #685 | `avti/velika-vozila-685-0101` | pet velikih vozil 15 % ceneje (odločitev 4.51), sličice vozil s celimi strehami; zagnano 4.43 |
| Montréal | `proge/montreal-robniki-0101` | robniki in asfalt ob 8. in 9. ovinku (js/tracks/montreal.js), odločitev uporabnika; zagnano 05.07 |
| Table mešano | `proge/table-mesano-0101` | odločitev uporabnika 1. 1. (nadomešča 717 B): CP rumeno platno na vrveh (ostane), štart siv portal z lučmi, cilj rdeč napihljiv lok, dirkališča mrežni most; popravi docs/odlocitve.md; zagnano 05.10 |

Vrstni red ob prostem mestu: P25, P28, P29, P6, P7, P8, P10, N1 do N4, nato proge in motorji.

Končano: P19 (6cd5624f3), P2k (c6f47e3bf).

M0, dodatna zahteva uporabnika: motor in deli v karoseriji pod pokrovom pri vseh vozilih, brez lebdeče police; slike SUPERKOMBI, PERUN, MEDVED in avto z motorjem zadaj pred začetkom P2e pokazati uporabniku.

Za P28: `tests/sola-telesa-svet.test.js`, strel pri 100 m/s v parkiran avto v mestu (520.57, 182.90) gre 0,488 m v telo (meja okoli 0,41 m), tudi na krog16; meje ne dvigni, popravi trk.

Za P2e: pogodba `docs/motorji.md` na veji M0 (seje izhajajo iz nje, dokler M0 ni v krog16); zajemalka zraka pri slonmt, goljat in muscle ob odprti haubi lebdi.

Odgovori 05.21: P15 pribitek tekmecev pri vseh težavnostih; Zürich prosta pot čez tire (P22 pravilo, trki P24); Chapman 1. krog potrjen. P22 @ c105a6b63: testi zeleni, čaka pregled vode.

Spori 05.27: #685 z vsemi vejami garaže (P1, P2, P2c, P2d, P2j), P2c x P2j, P2c x P1, P21 x P12, P11 x P12 (index.html), P15 x P24 (game.js), P20/P23/P11/#685 v tests/shards.test.js. Ob vsaki predaji povej naslednji seji, katero vejo naj združi.

05.40: P21 oddan 0ea7ad46c (preverjam); P20 oddan c35727ca6 (združuje M0, garaža po P2h); Tapini in razbite luči potrjeni, predaja po testih; Aguascalientes 1. krog e73706265, čaka izbiro tal; P24 trki s tramvaji delujejo zunaj roba (7ab3e7471). P25 in P29 zagnana 05.41 v eni seji. Ob prostem mestu: P28, P6, P7, P8, P10, N1 do N4.

05.43: P3c do P3i predano 645700487 (ZA NALAGANJE), seja arhivirana; P28 zagnan. Naprej P6, P7, P8, P10, N1 do N4. Neizmerjeno iz P3c: ali je začetni avto dovolj hiter za medalje na TT.

05.49: P20 predano e018a7c15 (ZA NALAGANJE), seja arhivirana; garažni del špic (nakup, prikaz v js/garage3d.js) naredi seja P2 po P2h. P6 in P8 zagnana v eni seji. Naprej P10, P7, N1 do N4.

05.51: P21 testi zeleni; P2+P2b+P2g predano 0b203ee2c (ZA NALAGANJE). Zdaj #685, P2c in P2j združijo P2; P2 dela P2h, nato špice v garaži, nato P9. Mã Pí Lèng P14 in P26 končana (ec74ab184), 1. krog teče.

05.52: P2d predano 76d116b30, seja arhivirana; P7 in P10 zagnana v eni seji. Naprej N1 do N4, nato proge (bikernieki, buriram, canaries, caracoles, chamarel ...), nato motorji P2e.

06.05: P22 s P13 predano ffad63ae9, seja arhivirana; N1 in N2 zagnana v eni seji. P11 skupna koda + Pikes + Chapman narejeni (284788b04), nadaljuje druge proge. Čakajo uporabnika: Montréal, Spa (2e13e8313), Bâlea, Pikes makadam, promet P24. Naprej N3, N4, nato proge, nato motorji.

06.12: seja Spa arhivirana (vse naloženo, čaka potrditev videza; ob popravku jo obnovi). N3 in N4 zagnana v eni seji. Popravki so s tem vsi razdeljeni; naprej proge bikernieki, buriram, canaries ..., nato motorji P2e.

06.16: potrjeni Montréal, Spa (ZA NALAGANJE 2e13e8313), Bâlea, pikesg, promet P24. Naročilo uporabnika: več krogov grafike na brezplačnih progah (8 in pikesg), glej navodila. P23 predan 6a55e81ff, še združi P20 in P21.

06.19: naročilo uporabnika »oblaki v višini« (stari oblak na Pikesu, pas na delu vsake višinske proge), veja proge/oblaki-visina-0101, seja balea; batangas in bathurst nazaj v vrsto. Spa čaka prosto mesto za 2. krog.

06.20: Chapman 1. krog predan 580952a08 (ZA NALAGANJE), 2. krog teče. P22 umaknjen iz ZA NALAGANJE: breg levo ob startu Chapmana ustavi avto; seja obnovljena in popravlja. N3/N4 začasno ustavljena zaradi mesta za P22 in Spa.

06.30: predaja koordinacije novi seji, glej predaja.md. Montréal b8e6db0c9 in Koror 1. krog c76f1d18e v ZA NALAGANJE; seja Montréal arhivirana. Koror 2. krog: manj okrogle krošnje.

06.33: P25 predan 51db8d428 (ZA NALAGANJE); P11 naj združi P25 (js/core.js, js/render.js).

07.30: krog 16 na `main`, krog 17 = f453a7ece8; v krog 18 prevzeto: Montréal b8e6db0c97, Koror c76f1d18e4, P1 9ef3db2343. P30 dela (`vreme/changing-P30-0101`), dopolnilo o mehkih prehodih (0,06 dirke, 15 do 60 s) poslano. P31: urniki potrjeni, seje prog jih vpišejo, ko P30 naloži skupno kodo. P23 videz potrjen, seja združuje krog 17. P2/P9 2073f303dc čaka videz (kartici 36, 44). Pikes asfalt 1. krog a460fce4b1 čaka videz (45). Bikernieki teče, buriram se še ni zagnal (meja sej). Odprte kartice 32 do 42, 44, 45; naslednja 46.
