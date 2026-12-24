# Štajerska, Avstrija: raziskava kraja

[← Proga Štajerska](rbring.md) · proga `rbring` · dodelava do ravni Pikes Peak (O-28-6, O-28-7, O-28-17)

Raziskava za dodelavo proge. Samo zemljepisna imena; imena zavojev v OSM (sponzorji in osebe) in imena tribun z znamkami niso prevzeta.

## Lega in višina
- Dirkališče leži na severnem robu kotline Aichfeld (Murtal) na avstrijskem Zgornjem Štajerskem, med Knittelfeldom in Zeltwegom, severno od reke Mure. Ciljna črta: 47,2200° S, 14,7651° V (OSM).
- Višina (DGM Österreich, 10 m): ciljna ravnina 677,5 m, najvišja točka pri 3. zavoju 741 m; višinska razlika krog 64 m, vzpon do 12 %, spust do 9 %.
- Severno od proge se teren dviga v gozdnat hrib (770 m, OSM `natural=peak`, vir višine Laser-Geländemodell Land Steiermark) in naprej proti Seckauskim Turam (Niedere Tauern).

## Podnebje
- Celinsko gorsko podnebje kotline (Köppen Dfb): mrzle zime z inverzijsko meglo in mrazom v kotlini, topla poletja s popoldanskimi nevihtami; padavin okoli 800–900 mm na leto, največ poleti (GeoSphere Austria, klimatske normale postaje Zeltweg).
- Sneg pozimi, dirke so poleti (junij–julij): suho in sončno ali kratka nevihta.

## Kamnina in tla
- Kotlina Aichfeld–Murboden: neogenski sedimenti (peski, gline, lignit premogovne kotline Fohnsdorf) in kvartarne prodne terase Mure; hribi severno so kristalinski (gnajs, blestnik). Tla: rjava tla na produ, ob potokih glejna (Geologische Bundesanstalt, javna geološka karta 1:200 000, opis kotline).
- Ob progi: gramozne zaščitne cone (OSM `natural=shingle`) pri skoraj vseh zavojih, travnate brežine.

## Rastje (OSM, ESA WorldCover)
- Smrekovi gozdovi z bukvijo in mešani gozd na pobočjih nad progo: gozdne zaplate 13–48 m od proge pri ~1,15 km in med 3,3 in 3,65 km kroga (OSM `landuse=forest`, `leaf_type=mixed`).
- Grmovje (`natural=scrub`) na brežinah ob ciljni ravnini, pri 1. zavoju, ob potoku pri ~0,95 km, pri 2,2 km in 3,35–3,65 km.
- Travniki in košenice (`landuse=meadow`) pri ~1,5 in ~2 km, polja v kotlini južno od proge.
- Ob znamenju pri ~2,4 km stoji samostojno listnato drevo (OSM `natural=tree`, `leaf_type=broadleaved`).

## Voda (OSM)
- **Spielbergbach** teče pod progo po prepustih: pri ~0,16 km (84 m), ~0,59 km (64 m) in v predoru pri ~0,93–0,97 km (22 m od sredine).
- **Ribnik** (`natural=water`) pri ~0,96 km, 41 m od proge; drugi pri ~0,53 km je 71 m stran (zunaj 60 m).
- **Schönbergbach** pri ~1,75 km (38 m), prepust pri ~2,49 km (16 m).
- Dva neimenovana potočka pri ~1,08 km (21 m) in ~1,38 km (24 m).

## Gradnja ob cesti (OSM)
- Podvoza pod progo pri ~0,24 km (ob 1. zavoju) in ~3,24 km. Zaselek Kattigar (stanovanjske hiše) 77 m od proge pri ~0,22 km; vas Flatschach (~180 prebivalcev) in zaselek Schönberg sta dlje.
- Štajerske kmetije: zidano pritličje, lesen nadstropni del ali skedenj, strma dvokapnica (opis gradnje Zgornje Štajerske; hiše ureja PR #1052).
- Grad Spielberg (zgodovinski, zaseben) in kapelice v Flatschachu in Schönbergu so dlje od 60 m.

## Zanimivosti do 60 m (d = metri od ciljne črte)
| d | razdalja | kaj | vir |
|---|---|---|---|
| ~160 | (84 m, robno) | prepust Spielbergbacha pod ciljno ravnino | OSM |
| ~240 | 0–20 m | podvoz pod progo pri 1. zavoju | OSM |
| ~940–970 | 22 m | Spielbergbach v predoru pod progo | OSM |
| ~964 | 41 m | ribnik ob potoku | OSM |
| ~1084 | 21 m | potoček | OSM |
| ~1154 | 48 m | rob smrekovega gozda | OSM |
| ~1383 | 24 m | potoček | OSM |
| ~1753 | 38 m | Schönbergbach | OSM |
| ~2407 | 34 m | znamenje (katoliško, `historic=wayside_shrine`) pod listnatim drevesom | OSM vozlišče 7705622037 |
| ~2487 | 16 m | prepust Schönbergbacha | OSM |
| ~3241 | 0–20 m | podvoz pod progo | OSM |
| ~3321–3656 | 13–30 m | gozd in grmovje na pobočju | OSM |

## Tribune in boksi: obrisi v OSM (narejeno 9. 12., odločitev 2.35)
Izmerjeno 9. 12. 2026 iz OSM (`building=grandstand`, stavba boksov), projicirano na sredinsko črto proge (d = metri od ciljne črte, vse levo od smeri vožnje razen boksov). Imena tribun z znamkami niso prevzeta. Igra riše tribune ob ograji (`stands` v `js/tracks/rbring.js`), zato je pri daljnih tribunah upoštevan samo obseg ob progi. Premik je potrdil Matej 9. 12. ob 2.35 (slike prej in potem: artefakt »Štajerska tribune prej/potem«, https://claude.ai/artifact/MptttwR7tQWsJnD9WYQ5sH). V igri: START · ZIEL −243–165 (konec pred helikopterjem), STEIERMARK 272–333, BERG 413–845 (13 delov), T3 1278–1337, NORD 2077–2102, T9 3714–3773, T10 3780–3876, stavba boksov −162–141; vrsta boksov ekip (`pitRow` −160 do −40) in krilo (−60) ostaneta. Tribune »Mitte« ne dodamo (nova tribuna). Izris: 216 klicev, 376 tisoč oglišč (prej 217, 382 tisoč).

| v igri | zdaj (od–do) | OSM (od–do) | oddaljenost od sredine | opomba |
|---|---|---|---|---|
| START · ZIEL | −268–140 | −243–174 | 17–54 m | konec pri 174 m bi segel do prečkanja helikopterja (170 m, `world-rbring.js`) |
| STEIERMARK | 236–344 | 272–333 | 18–63 m | |
| BERG | 372–880 | 413–845 | 22–79 m | v OSM dva dela (413–646, 654–845) |
| T3 | 1196–1330 | 1278–1337 | 76–132 m | OSM »Tribüne 13« |
| NORD | 1984–2104 | 2077–2102 | 113–150 m | daleč za izletno cono 4. zavoja |
| — (brez imena) | od 23. 12. po obrisu | 2466–3037 | 46–104 m | OSM »Tribüne Mitte«; v igri od 23. 12. (sprednji rob 56–70 m, vrste do 24) |
| T9 | 3598–3702 | 3714–3773 | 52–89 m | OSM »Tribüne Ost« |
| T10 | 3812–3928 | 3780–3876 | 31–69 m | |
| stavba boksov (`pitBuilding`) | −235–65 | −162–141 | 19–47 m (desno) | OSM `name=Box`; premik vpliva na `pitRow` in krilo (−60) |

**23. 12. 2026 (tribune možnost 1)**: vse tribune stojijo po teh obrisih (sprednji rob kot lomljena črta v `stands`, deseto polje); stolpec »zdaj« velja samo še za območja sten in obcestja.

Vir: © OpenStreetMap contributors (ODbL), poti 312030921, 312030917, 118364945, 604402038, 1228485529, 565072384, 1077517159, 1077423719, 1077423720, 118364939.

## Okolica za ogradami (OSM, 21. 12.)
Izsek 14,745–14,7725 V, 47,2115–47,2300 S; podatke pripravi `tools/rbring/obcestje.py`, riše jih `js/world-rbring-obcestje.js`. Rišemo do ~70 m od proge in samo zunaj ograd igre; predorov, boksov in paddocka se ne dotakne.
- **Rišemo**: `highway=service` (ceste okoli dirkališča, `service=emergency_access` za redarje), `track`, `path`, `footway` in javne ceste; `natural=shingle` (prod), `natural=scrub` (grmovje), `barrier=wall`, `tyres` in `fence` (samo 5 m ali več za ogrado igre), `amenity=parking`.
- **Ocenjeno** (v OSM ni mer): servisne ceste 3,8 m, redarske 3,2 m, makadam 2,5 m, javne 5,5 m, pešpoti 1,6 m; zid 1 m, ograja 1,8 m, grmi 0,8–1,8 m. Kjer že leži stranska cesta proge (`stranske`), obcestna pot iz OSM ni položena še enkrat (prej temnejša plošča čez njo).
- **Trasa**: črta v igri se ujema z OSM; oznake `width` za progo v OSM ni, zato širina ostane 13 m.
- **Ograde v igri pred 21. 12. proti zidovom v OSM** (od sredine; v igri večinoma 10,7–11,5 m, na izletnih pasovih 22–27,5 m). Blizu tudi v resnici: start 9–10 m, desno 1400–2100 7,5–11 m, desno 3240–3600 7–10 m. V resnici precej dlje: levo 720–960 (17–50 m), desno 420–1240 (15–58 m), levo 1200–1340 (16–27 m), levo 1380–2040 (12–17 m), levo 2160–2900 (30–55 m), desno 2580–3120 (32–59 m), levo 3120–3300 (37–53 m), levo 3660–3960 (23–60 m), desno 3720–3860 (20–56 m). **Odločitev uporabnika 21. 12.: B, ograde in izletne cone na črte iz OSM** (stran Odločitve, `rbring_ograde_2112`; možnosti A »ostanejo« in C »prod tudi znotraj ograd« nista izbrani).
- **Premik ograd** (`RBR_WIDE` v `js/tracks/rbring.js`, izračuna ga `tools/rbring/ograde.mjs`; na vsakih 20 m najbližji `barrier=wall` ali `tyres`, vmes gladko). Navzven in navznoter, kjer je bila cona v igri večja od prave (npr. levo 280–360, 1220–1260, 2020–2080, 2980–3080 in 3580–3660, desno 2500–2560).
- **Namerna odstopanja**: največ 34 m od sredine (v OSM ponekod do 60 m; dlje sega že pobočje, breme za telefon); najmanj 9,5 m (v OSM ponekod 7–9 m); kjer je teren ob ogradi več kot 2 m nad ali pod cesto, je ograda bližje (npr. levo 340–420, 760–860 in 1280–1340); na notranji strani ovinkov največ 0,6 polmera, da avto ne gre čez ogrado (3. in 10. zavoj); boksi nespremenjeni; razlike pod 1,5 m ostanejo. Redarska pot levo pri 3360 m ni več med stranskimi cestami proge (odločitev uporabnika 21. 12. 2026, `rbring_ustje3360_2112`, možnost A): ograda ostane točno na črti iz OSM, brez odprtine in količkov, ker gre pot v resnici ~50 m znotraj zidu iz gum in šele nato skozi vrzel; pot je narisana samo zunaj ograde, stranskih cest z ustjem je osem. Prod iz OSM, ki je zdaj znotraj ograd, ni narisan (možnost C).
- **Preizkus**: `tests/rbring.test.js` zapelje 524 avtov v ograde po vsej progi (15–75 m/s, 15–80°), noben ne gre čeznje; `golden` in `races` za rbring sta enaka referencam.
- **Gledalci**: cone na travi `ga` ležijo večinoma na produ in cestah iz OSM, zato jih tam ni več (v preizkusu 36, prej 149); šotori, stojnice in stranišča se izognejo produ in cestam od 12 m za ogrado naprej.

## Viri in licence
- © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (API 0.6, izsek 14,745–14,785 V, 47,207–47,232 S, november 2026).
- © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich (geoland.at), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Podnebje: GeoSphere Austria, klimatske normale (javni podatki); geologija: Geologische Bundesanstalt, javni opis.
