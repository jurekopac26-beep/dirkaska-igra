# Realizem prog: predlogi, skupina 1 od 6

Naloga: Matej, 4. 12. 2026. Proge: Tianmen, Envalira, Izoard, Mã Pí Lèng, Sosnová, Sa Calobra, Santo Antão, Rio do Rastro, Kotor in Trebević.
To je samo raziskava, koda igre se ne spreminja (»najprej odločitev, nato koda«).

**Preskočeni** (`pending: true`): **dades** in **irishtown**. Ostanejo zamrznjeni.

**Viri.** Uporabljeni so samo odprti viri: OSM prek glavnega API-ja (`api.openstreetmap.org/api/0.6/map`), Wikipedia in Wikimedia Commons.
Overpass je vrnil 403, zato so pasovi po 60 m preverjeni na izrezih iz glavnega API-ja. Neposredno branje Wikipedie ni dovoljeno (ENOTFOUND), zato so viri najdeni s spletnim iskanjem. Google Maps, Earth in Street View niso bili uporabljeni.
Povezave `w…` vodijo na `https://www.openstreetmap.org/way/<id>`.

**Omejitve.**
- Do ~300 klicev risanja in ~900 tisoč oglišč (`tests/golden/perf.json`).
- Samo kamera za avtom (~60 m pogleda).
- Gledalcev čim manj.
- Fizika vožnje se ne spreminja.

**Cena** pomeni:
- **malo**: do pol dneva, obstoječa koda, do +5 klicev risanja;
- **srednje**: 1–2 dni, nova postavitev ali nov model;
- **veliko**: več dni ali nov sistem.

**Ne podvajamo** in se samo sklicujemo na:
- #657 in #1534 (zbirna realizem croatiadata, vključuje Envalira #1491);
- #1052 (S5 hiše na terenu, vključuje Rastro);
- #763 (G rastje in tla, vključuje Tianmen in Rastro);
- #1008 (oznake na cesti po državah);
- #783 (E stranske ceste in črte);
- #1113 (grafika-aaa);
- #798 (kamera skupina 1);
- vrstici v `docs/realizem.md`: Tianmen gozd do ceste, Rastro gozd na 3,9 km.

---

## 1. Tianmen, Kitajska (`tianmen`)

**Zdaj:**
- jeklene ograje in bele-črne betonske kocke v lasnicah;
- betonski podporni zidovi, apnenčaste stene;
- subtropski gozd in bambus;
- most v zanki pri ovinku 90;
- modre table s številko ovinka.

**Resnica** (OSM, cesta Y104 通天大道, tertiary, maxspeed 30):
- 8 kratkih mostov (5–16 m) čez grape: w561637133, w1350844015, w1350844017, w1350844023, w1350844029, w1350844031, w1350844035, w1350844041;
- predor w573082962, 90 m, pri 29.0637, 110.4798;
- 7 propustov in 15 potokov v pasu 60 m;
- 4 stebri žičnice.

Wikipedia: cesta je dolga ~11 km in ima 99 ovinkov. Nad cesto je stekleni »sky walk« na steni (od 2016). Vir: https://en.wikipedia.org/wiki/Tianmen_Mountain

Naš odsek se začne pri ovinku 54. Za vsak most in predor je treba preveriti, ali leži v odseku.

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Kratki mostovi čez grape** (5–16 m) z betonskim parapetom, pod njimi kamnita struga. | OSM w561637133, w1350844015 … w1350844041 | srednje | da: Rastro, Sa Calobra |
| 2 | **Propusti in betonski odvodni kanali** ob notranji strani ovinkov (siva korita, ustje cevi pod cesto). | OSM `culvert` ×7, `stream` ×15 v pasu 60 m | malo | da: vse gorske |
| 3 | **Kratek predor (90 m)**, če leži v našem odseku; sicer samo portal v daljavi. | OSM w573082962 | srednje | ne |
| 4 | **Stebri žičnice** po OSM legi (zdaj je žičnica samo v daljavi). | OSM `aerialway=pylon` ×4 ob cesti; https://en.wikipedia.org/wiki/Tianmen_Mountain | malo | da: Trebević (vrv žičnice) |
| 5 | **Stekleni hodnik na steni** kot tanek svetel trak visoko na steni (samo obris, nobenega imena). | https://en.wikipedia.org/wiki/Tianmen_Mountain; pravna ocena: Kitajska, naravna oblika | malo | ne |

## 2. Envalira, Andora (`envalira`)

**Zdaj:**
- ledeni krog 0,73 km;
- snežni nasipi 2,5 m od roba;
- 9 zasneženih stavb, brez dreves;
- odsevniki, majhna lesena tribuna z 8 gledalci;
- 3 koče redarjev, teptalni stroj;
- daljnovod, nadstreški črpalk.

Perf: 155 klicev risanja, 352 tisoč oglišč.

**Resnica** (OSM okoli 42.5390, 1.7210):
- daljnovodi w174888964, w174888985 in opuščeni w1479410052;
- 2 črpalki;
- resava in travinje.

Igra pokriva skoraj vse. Glej tudi #1491 in #1534.

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Opuščeni daljnovod** (stebri brez vrvi) po OSM legi, poleg delujočega. | OSM w1479410052 (`disused:power`) | malo | ne |
| 2 | **Daljnovoda po OSM poteku** (preveri, da se trasa w174888964 in w174888985 ujema z igro). | OSM w174888964, w174888985 | malo | ne |
| 3 | **Resava** (nizko grmičevje), ki gleda iz snega na pobočjih nad krogom; zdaj je vse belo. | OSM `natural=heath` v pasu 60 m; https://en.wikipedia.org/wiki/Port_d%27Envalira | malo | da: Izoard (pobočja) |

Več od tega ni smiselno: proga je že blizu resnici, dodatni predmeti pa bi samo dvignili porabo.

## 3. Izoard, Francija (`izoard`)

**Zdaj:**
- jeklene ograje in bele smerniki;
- trikotniki s številkami pred 18 lasnicami, modre puščice;
- kamniti podporni zidovi;
- redek macesen in cemprin, melišča;
- koča, obelisk na prelazu.

**Resnica** (OSM, D 902):
- 39 lesenih drogov daljnovoda;
- 2 podporna zidova (w587253382, w587253384);
- 2 betonski kocki (`barrier=block`: w1446703321, w1446703322);
- 3 spominska obeležja, 7 informacijskih tabel;
- mize za piknik, 7 parkirišč.

Wikipedia: na prelazu so **kolesarski kilometrski kamni** vsak kilometer, z nadmorsko višino, razdaljo do vrha in povprečnim naklonom naslednjega kilometra.
Viri:
- https://en.wikipedia.org/wiki/Col_d%27Izoard
- https://commons.wikimedia.org/wiki/Category:Col_d%27Izoard

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Kolesarski km kamni** vsak km: tablica z višino, km do vrha, % naklona. Samo številke, nobenih imen. | Wikipedia Col d'Izoard; Commons kategorija; koda `def.milestone` v `js/world-prelaz.js` (Furka) | malo | da: Furka (koda), Sa Calobra, Kotor |
| 2 | **Snežni koli** ob robu (cesta je pozimi zaprta). Pred kodo potrdi vir s fotografijo s Commons. | koda v `render.js`, `world-vrsic.js`; https://commons.wikimedia.org/wiki/Category:Col_d%27Izoard | malo | da: Envalira, Trebević |
| 3 | **Betonske kocke** na izogibališčih in parkiriščih (bele, nizke) po OSM legi. | OSM w1446703321, w1446703322 | malo | da: Tianmen (kocke že so) |
| 4 | **Mize za piknik in table** ob parkiriščih (samo obris, brez besedila). | OSM `leisure=picnic_table`, `information=board` ×7 | malo | ne |
| 5 | **Leseni drogovi daljnovoda** po OSM legi (39 drogov), če zdaj niso po OSM. | OSM `power=pole` ×39 v pasu 60 m | malo | da: Rastro, Sosnová |

## 4. Mã Pí Lèng, Vietnam (`mapileng`)

**Zdaj:**
- nizki betonski parapeti, rdeče-bele kocke v lasnicah;
- podporni zidovi, bele smerniki, table s puščicami;
- kraška travnata pobočja z apnencem;
- koruza med skalami in suhi zidovi;
- obelisk, muzej, kavarna, razgledna terasa.

**Resnica** (OSM, QL4C, trunk, okoli 23.2523, 105.3889): v pasu 60 m je malo podatkov:
- 2 razgledišči, spomenik, muzej, svetišče, kavarna;
- akumulacija na reki globoko spodaj, veliko dlje od 60 m.

Igra jih že ima. Vir: https://en.wikipedia.org/wiki/M%C3%A3_P%C3%AD_L%C3%A8ng_Pass

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Svetišče** (majhen oltarček ob cesti) po OSM legi, če ga zdaj ni. | OSM `amenity=place_of_worship` / `historic=wayside_shrine` ob QL4C | malo | da: Kotor (kapele) |
| 2 | **Reka v soteski** samo kot oddaljen pas zelene vode (v daljavi, ne v pasu 60 m). | Wikipedia Mã Pí Lèng (soteska Nho Quế) | malo | ne |

Proga je dobro pokrita. Ostalo naj se preveri s fotografijami s Commons, preden se doda.

## 5. Sosnová, Češka (`sosnova`)

**Zdaj:**
- rdeče-beli robniki, gramozni izleti;
- ograje vsaj 3,5 m od steze;
- depo, startna konstrukcija, ena tribuna, TV stolpi, češke zastave;
- dva potoka, daljnovodi, bor in breza, hiše z rdečo streho.

**Resnica** (OSM, os iz `tools/sosnova/sosnova.json`, s = razdalja ob progi):
- **protihrupna stena** w909569871: 188 m, pri s≈660 m, 17 m od steze;
- **obodna ograja** w1532982736: 1310 m, 15 m od steze;
- podporni zidovi (npr. w759353585) pri s≈610 m;
- most ceste I/9 (w69584160) pri s≈710 m, 77 m od steze;
- potok v cevi w295726234.

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Protihrupna stena** (siva, ~3 m visoka, 188 m) na OSM legi. | OSM w909569871 | malo | ne |
| 2 | **Obodna ograja** po OSM poteku (zdaj je ograja na splošni razdalji). | OSM w1532982736 | malo | da: Sa Calobra, Kotor (postavitev zidov po OSM) |
| 3 | **Podporni zidovi** pri s≈610 m. | OSM w759353585 | malo | da |
| 4 | **Most ceste I/9** v ozadju (siv betonski nadvoz, brez prometa). | OSM w69584160 | srednje | ne |
| 5 | **Ustje cevi potoka** (betonsko ustje v nasipu). | OSM w295726234 | malo | da: propusti |

## 6. Sa Calobra, Španija (`sacalobra`)

**Zdaj:**
- nizki kamniti zidovi, bele smerniki;
- trikotniki pred vozlom in 12 lasnicami, modre table;
- sredinska črta 3,5/9, polna v lasnicah;
- kamnit most vozla, podporni zidovi;
- siv apnenec, rdeča prst, makija, alepski bor, črnika.

**Resnica** (OSM, Ma-2141):
- 59 podpornih zidov in 20 zidov;
- 18 skalnih sten (`natural=cliff`) v pasu 60 m;
- `lit=no`, maxspeed 90;
- spodnji krak vozla gre pod mostom (w667742888, `layer=-1`);
- 3 mostovi, 3 razgledišča;
- v Sa Calobri je kamniti akvadukt »Els Arcs« (w170646264, w1035062559), ~100 m od konca ceste.

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Skalne stene tik ob cesti** (navpične sive plošče, 5–20 m) po 18 OSM legah; zdaj so pobočja bolj položna. | OSM `natural=cliff` ×18 ob Ma-2141 | srednje | da: Santo Antão, Trebević |
| 2 | **Razgledišča in izogibališča** (3 po OSM) s kamnitim zidom. | OSM `tourism=viewpoint` ×3 | malo | da: Kotor, Rastro |
| 3 | **Podporni zidovi po OSM legah** (59), ne samo na splošnih mestih. | OSM `barrier=retaining_wall` ×59 | srednje | da: Sosnová, Kotor |
| 4 | **Kamniti akvadukt** v daljavi pri cilju, če je viden iz zadnjega ovinka. | OSM w170646264 | malo | ne |
| 5 | **Brez cestnih luči** (preveri, da jih igra ne riše). | OSM `lit=no` | malo | ne |

## 7. Santo Antão, Zelenortski otoki (`santoantao`)

**Zdaj:**
- temne bazaltne kocke s svetlim robom, brez črt;
- nizki bazaltni zidovi, v lasnicah pobeljeni v blokih, podporni zidovi;
- beli smerniki z rdečo glavo;
- greben Delgadim z 2 razglediščema;
- agave, cipresa, evkaliptus, akacija, terase;
- hiše z ravno streho, koze in osli, megla pasatov.

**Resnica** (OSM, EN1-SA-01, `surface=sett`, okoli 17.1474, −25.0841):
- 20 zidov;
- 13 skalnih sten, npr. w429063598 in w601930402 tik ob začetku;
- 11 golih skal, npr. w637235894 in w637236521;
- 10 dreves, avtobusne postaje.

Vir: https://en.wikipedia.org/wiki/Santo_Ant%C3%A3o,_Cape_Verde

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Gole bazaltne skale in stene** po OSM legah (temno rjavo-sive, ne zelene). | OSM w429063598, w601930402, w637235894, w637236521 | srednje | da: Sa Calobra, Trebević |
| 2 | **Avtobusne postaje** kot preprost betonski nadstrešek (brez napisov). | OSM `highway=bus_stop` ob EN1-SA-01 | malo | da: Kotor |
| 3 | **Posamezna drevesa po OSM** (10 točk `natural=tree`). | OSM `natural=tree` ×10 | malo | ne |

## 8. Rio do Rastro, Brazilija (`rastro`)

**Zdaj:**
- betonski podporni zid z ograjo;
- table CURVA s številkami, rumene puščice;
- bazalt in rožnat peščenjak;
- deževni gozd, palme, drevesne praproti, bambus;
- slap pri ovinku 13, planota z araukarijami;
- razgledna ploščad, luči, megla.

**Resnica** (OSM, SC-390):
- cesta je osvetljena: `lit=yes` na serpentinah, w727758955, 5099 m;
- 7 cestnih luči;
- **18 izogibališč** (`passing_place`);
- 13 propustov in 32 potokov v pasu 60 m;
- 4 skalne stene, 1 kilometrski kamen, slap, 2 razgledišči, 2 spominski obeležji.

Commons piše, da se dve srednji ali veliki vozili ponekod ne moreta srečati, zato se v ovinkih izmenjujeta.
Viri:
- https://en.wikipedia.org/wiki/Serra_do_Rio_do_Rastro
- https://commons.wikimedia.org/wiki/Category:Serra_do_Rio_do_Rastro

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Izogibališča v ovinkih** (razširjen asfalt, 18 po OSM). Samo oblika ceste, ne fizika. | OSM `passing_place` ×18; Commons kategorija | srednje | da: Kotor, Trebević |
| 2 | **Propusti in kamnite struge** pod cesto (13), kjer potoki prečkajo serpentine. | OSM `culvert` ×13, `stream` ×32 | malo | da: Tianmen, Sosnová |
| 3 | **Kilometrski kamen** na OSM legi (oblika po fotografiji s Commons). | OSM `highway=milestone` ×1 | malo | da: Izoard, Furka |
| 4 | **Skalne stene** ob cesti (4) iz bazalta. | OSM `natural=cliff` ×4 | malo | da |
| 5 | **Gostota luči po OSM** (luči že so, preveri razmik na 5,1 km osvetljenega dela). | OSM w727758955 `lit=yes`, `street_lamp` ×7 | malo | ne |

## 9. Kotor, Črna gora (`kotor`)

**Zdaj:**
- nizki kamniti zidovi, bele smerniki;
- trikotniki pred 13 lasnicami brez številk, rdeče-beli ševroni;
- sredinska črta 3/6, polna v lasnicah;
- kamniti podporni zidovi do ~4 m, kraško grmičevje;
- 2 razgledišči, nekaj hiš, zaliv v daljavi.

**Resnica** (OSM, R-1):
- 14 delov R-1 ima `width=3` (npr. w36444625, 5321 m; w41526160; w358634739);
- 8 mostov;
- **11 razgledišč** (igra jih ima 2);
- 2 grobnici;
- kapela w358629796 (28 m), cerkve w1206121476 in w1206121478;
- 5 avtobusnih postaj.

Wikipedia: 25 lasnic, ki so **oštevilčene**; cesta je večinoma široka ~5 m, zgrajena 1878–1884, naklon do 8 %.
Viri:
- https://en.wikipedia.org/wiki/R-1_regional_road_(Montenegro)
- https://es.wikipedia.org/wiki/Monte_Lov%C4%87en

Gradnja okoli Škaljarov je del obalne M-1, zato števila hiš ne gre šteti.

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Oštevilčene lasnice**: tabla s številko serpentine (zdaj trikotnik brez številke). | Wikipedia (es) Monte Lovćen; koda tabel s številkami že obstaja na Rastru, Tianmenu in Izoardu | malo | da: Rastro, Tianmen, Izoard |
| 2 | **Ožja cesta in manj sredinske črte**: OSM ima ponekod `width=3`. Preden se odloči, preveri na fotografijah s Commons, ali črta sploh je. | OSM w36444625, w41526160, w358634739; https://en.wikipedia.org/wiki/R-1_regional_road_(Montenegro) | srednje | da: #1008, #783 (črte) |
| 3 | **Več razgledišč in izogibališč** (OSM jih ima 11; dodaj vsaj tista v pasu 60 m). | OSM `tourism=viewpoint` ×11 | malo | da: Rastro, Sa Calobra |
| 4 | **Kamnita kapela** ob cesti (obris, brez imena). | OSM w358629796; pravna ocena: Črna gora | malo | da: Mã Pí Lèng (svetišče) |
| 5 | **Kratki kamniti mostovi** (8 po OSM) čez grape. | OSM `bridge=yes` ×8 na R-1 | srednje | da: Tianmen |

## 10. Trebević, Bosna in Hercegovina (`trebevic`)

**Zdaj:**
- ozka cesta ~6 m z belo sredinsko črto;
- bukov gozd, 6 lasnic, jeklene ograje;
- ostanki bob steze pri ~1,6 in ~2,1 km;
- brv čez cesto;
- razgledišče Vidikovac pri ~2,9 km, kamnolom, ruševina Draguljac pri ~3,2 km;
- vrv žičnice, hiše po OSM, srne in lisice.

**Resnica** (OSM, os iz `tools/trebevic/trebevic.json`):
- **bob steza** (beton, širina 3) leži pri **s≈1,89–2,46 km**, 15–76 m od ceste;
- ruševine startnih hišic pri s≈2236 in 2461 m;
- del »Double S« pri s≈2061 m, 19 m od ceste;
- brv w1105903015;
- **vojne ruševine** (`building=ruins`): w191220710 pri s≈990 m (16 m), pri s≈1015 m in w394926133 pri s≈1386 m (10 m);
- **skalne stene** w480086055 pri s≈3577–3752 m, 13–77 m od ceste;
- zid w611264445 pri s≈3081 m.

Bob steza je danes poslikana z grafiti in zaraščena (fotografija oktober 2024); obnova poteka od 2014.
Viri:
- https://en.wikipedia.org/wiki/Sarajevo_Olympic_Bobsleigh_and_Luge_Track
- https://commons.wikimedia.org/wiki/Category:Graffiti_in_Sarajevo
- https://de.wikipedia.org/wiki/Datei:Sarajevo_Trebevic_Ruine_mit_Graffiti.JPG

| # | Predlog | Zakaj (vir) | Cena | Skupen? |
|---|---|---|---|---|
| 1 | **Bob steza po OSM legi** (1,89–2,46 km namesto 1,6 in 2,1 km) z **barvnimi lisami grafitov** (samo barvne ploskve: brez črk, imen ali znakov). | OSM bob steza, w1105903015; Wikipedia, Commons | srednje | ne |
| 2 | **Vojne ruševine brez streh** (zidovi z luknjami, brez oken) na 3 OSM legah. | OSM w191220710, w394926133 (`building=ruins`) | srednje | da: `js/world-stavbe.js` (skupni graditelj) |
| 3 | **Skalne stene pri Draguljcu** (s≈3,6–3,75 km). | OSM w480086055 | malo | da: Sa Calobra, Santo Antão |
| 4 | **Zaraščenost bob steze** (mah, grmičevje v koritu) skupaj s točko 1. | Commons (fotografija 2024) | malo | ne |
| 5 | **Zid pri s≈3081 m** po OSM. | OSM w611264445 | malo | da: postavitev zidov po OSM |

---

## Predlogi, skupni več progam

| Predlog | Proge | Cena | Opomba |
|---|---|---|---|
| **Postavitev zidov, ograj, sten in skal po OSM legah** (`retaining_wall`, `wall`, `fence`, `natural=cliff`, `bare_rock`) | Sa Calobra, Sosnová, Kotor, Santo Antão, Trebević, Rastro | srednje | Eno orodje v `tools/proga-podatki.py`, ki izvozi lege v pasu 60 m; risanje z obstoječimi modeli. |
| **Propusti, odvodni kanali, kratki mostovi čez grape** | Tianmen, Rastro, Kotor, Sosnová | srednje | En skupni model propusta in parapeta; lege iz OSM `culvert` in `bridge`. |
| **Table s številko lasnice** | Kotor (nova); Rastro, Tianmen, Izoard (že imajo) | malo | Obstoječa koda, samo oblika table po državi. |
| **Kilometrski in kolesarski kamni** | Izoard, Rastro, Kotor | malo | `def.milestone` iz `js/world-prelaz.js`. |
| **Razgledišča in izogibališča po OSM** | Kotor, Rastro, Sa Calobra | malo–srednje | Samo oblika ceste in zid; ne spreminja fizike. |
| **Snežni koli** | Izoard (preveri vir), Envalira, Trebević | malo | Koda v `render.js`, `world-vrsic.js`. |
| **Ruševine po OSM `building=ruins`** | Trebević | srednje | `js/world-stavbe.js`, način brez strehe. |

## Top 5 skupine

1. **Kotor: oštevilčene lasnice** (malo, obstoječa koda; vir: Wikipedia es). Največ realizma za najmanj dela.
2. **Trebević: bob steza po OSM legi z barvnimi lisami grafitov in vojne ruševine brez streh** (srednje). Značaj proge; zdaj je steza na napačni razdalji.
3. **Skupno orodje: zidovi, stene in skale po OSM legah** (srednje). Velja za 6 prog, najbolj za Sa Calobro (59 zidov, 18 sten).
4. **Izoard: kolesarski km kamni** (malo, koda Furke; vir: Wikipedia Col d'Izoard).
5. **Propusti in kratki mostovi čez grape** (srednje). Tianmen ima 8 mostov, Rastro 13 propustov, Kotor 8 mostov.

Vse predloge je treba pred kodo potrditi na strani Odločitve. Grafični predlogi pred `main` potrebujejo slike prej in potem.
