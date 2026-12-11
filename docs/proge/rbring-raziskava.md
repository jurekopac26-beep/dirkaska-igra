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
| — | — | 2466–3037 | 46–104 m | OSM »Tribüne Mitte«, v igri je ni (gledalci na travi `ga` so na desni) |
| T9 | 3598–3702 | 3714–3773 | 52–89 m | OSM »Tribüne Ost« |
| T10 | 3812–3928 | 3780–3876 | 31–69 m | |
| stavba boksov (`pitBuilding`) | −235–65 | −162–141 | 19–47 m (desno) | OSM `name=Box`; premik vpliva na `pitRow` in krilo (−60) |

Vir: © OpenStreetMap contributors (ODbL), poti 312030921, 312030917, 118364945, 604402038, 1228485529, 565072384, 1077517159, 1077423719, 1077423720, 118364939.

## Viri in licence
- © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (API 0.6, izsek 14,745–14,785 V, 47,207–47,232 S, november 2026).
- © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich (geoland.at), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Podnebje: GeoSphere Austria, klimatske normale (javni podatki); geologija: Geologische Bundesanstalt, javni opis.
