# Zimske gume s špicami (naloga P20)

Gume iz garaže, ki imajo edine svoj oprijem na ledu. To je dovoljena izjema od pravila »fizika vožnje se ne spreminja«: velja **samo za te gume**; brez njih je vožnja do bita enaka kot prej (dokaz spodaj).

## Na kratko
- **Katera guma:** možnost 12 elementa `gume` (`js/data/deli.js`), prej »Reli sneg« (že prej opisana »z žeblji«), zdaj **»Reli s špicami«** / »Rally Studded«, 1.400 EUR, mesto v mreži 4 × 4 nespremenjeno (Športne, četrta).
- **Učinek** (`kaj_nudi`): `sneg +75 · led +200 · suho −22 · mokro −12`. Nova beseda `led` (angleško `ice`) je samo pri tej gumi; `DELI.effect` jo prebere v `tyre.ice`, `Core.applyDeli` v `car.dTy.ice`.
- **Množilniki oprijema** (točke × 0,4 %, `DELI_TYRE_K`): led **×1,80**, sneg ×1,30 (kot prej), suh asfalt ×0,912 (kot prej), moker asfalt ×0,952 (novo; prej 1). Zavore sledijo kot pri vseh gumah (0,55 + 0,45 × oprijem): na ledu ×1,36.
- **Kje velja led:** na progi z `ice: true` (Envalira) na ledu samem (`dTy.winter = 2`: špice primejo led); v snegu ob njem in na zasneženih progah (zima) velja oprijem na snegu ×1,30, kjer špice ne pomagajo več kot profil.
- **Tekmeci:** če ima igralec te gume na zasneženi progi ali na ledu, jih dobijo tudi vsi tekmeci (`Race`, kopija igralčevega `dTy`), njihov profil hitrosti pa enak delež (`Race.cold.tk`: ovinki × oprijem, zavore × 0,55 + 0,45 × oprijem). Brez igralčevih špic tekmeci nimajo nobenih gum iz garaže, kot prej.

## Vrednosti in viri
Javne meritve (citirane so samo številke, brez znamk):

| Vir | Kaj pravi |
|---|---|
| Švedski državni inštitut za ceste in promet (VTI), primerjalni preizkus zimskih gum na ledu in snegu | zavorna pot na ledu: nordijske gume brez špic ~30 % daljša, srednjeevropske zimske brez špic ~55 % daljša kot s špicami; na snegu so nordijske brez špic enake tistim s špicami; obrabljene špice izgubijo 20–25 % |
| VTI rapport 354 (1990), oprijem gum s špicami na ledu | na zelo gladkem ledu špice zavorno pot tudi prepolovijo |
| Finski primerjalni preizkus zimskih gum 205/55 R16 (2025) | zaviranje na ledu s ~50 km/h: najboljša s špicami ~32 m, najboljša brez ~46 m (×1,42); na snegu je vseh 14 gum v 3 % |
| Washington State Department of Transportation, WA-RD 551.1, »An Overview of Studded and Studless Tire Traction and Safety« (2002), https://www.wsdot.wa.gov/research/reports/fullreports/551.1.pdf | špice so boljše samo na čistem ledu blizu ledišča; na golem asfaltu in posebej betonu je oprijem slabši, suh in moker |
| Preizkus vpliva špic na isti gumi (trgovski test) | špice podaljšajo zavorno pot na mokrem in suhem za ~5 % |

Kako so prenesene v igro:

| Podlaga | V resnici | V igri |
|---|---|---|
| Led, proti zimski gumi brez špic | ×1,30 do ×1,55 (nordijska, srednjeevropska), na gladkem ledu do ×2 | proti »Snežnim« ×1,47, proti »Zimskim« ×1,56, proti serijski ×1,80 |
| Sneg | enako kot najboljša zimska brez špic | ×1,30, malo nad »Snežnimi« (×1,23): tekmovalni profil, kot prej |
| Moker asfalt | ~5 % slabše | ×0,952 |
| Suh asfalt | slabše (mehka zmes, grob profil, kovina na asfaltu) | ×0,912, kot prej pri tej gumi |

Osnovni led igre (`COLD.ice` = 0,2 suhega asfalta) je po `docs/dez-sneg.md` že zgornji del pasu 11–23 % (zimske gume na urejenem ledu); s špicami je 0,36 suhega asfalta.

## Meritve v igri (`tests/gume-spice.test.js`)
RALLY na ravnini s podlago proge, avto, kot ga obleče dirka: bočni pospešek pri polnem zasuku pri 120 km/h in upočasnitev samih zavor pri 60 km/h (g).

| Podlaga | serijske | Zimske | Snežne | s špicami | s špicami proti serijskim |
|---|---|---|---|---|---|
| Led (Envalira): bočno | 0,481 | 0,553 | 0,589 | 0,863 | ×1,79 |
| Led: zavore | 0,322 | 0,344 | 0,355 | 0,438 | ×1,36 |
| Zima (Spa): bočno | 1,672 | 1,924 | 2,050 | 2,169 | ×1,30 |
| Suho (Spa): bočno | 2,382 | 2,288 | 2,231 | 2,174 | ×0,913 |
| Dež (Spa): bočno | 1,553 | 1,553 | 1,553 | 1,479 | ×0,952 |

Dirka na avtopilotu (7 tekmecev, KOLIBRI): Envalira 2 kroga brez špic 128,6 s (tekmeci 133,1 s), s špicami 99,3 s (tekmeci 100,9 s); brez reševanja, razmerje igralec proti tekmecem ostane (v 6 %).

## Brez teh gum nič drugače
- `car.dTy.ice` obstaja samo pri gumi 12; `deliTyre` bere `T.ice` samo pri `winter === 2`, ki ga dobi samo avto s tem poljem na progi z ledom. Vse druge gume imajo `dTy` z istimi petimi polji kot prej.
- `Race.cold.tk` nastane samo, ko ima igralec te gume na zimski progi ali ledu; brez njega je profil tekmecev nespremenjen.
- Referenčne vožnje (golden) se ne spremenijo: vozijo brez delov. Spremeni se samo vožnja z gumo 12: na ledu (novo ×1,80 namesto ×1,30) in na mokrem asfaltu (×0,952 namesto 1) ter tekmeci ob igralcu s to gumo pozimi.

## Videz: kovinske špice v profilu
- `js/deli/barve.js`, videz gume 12: `stud: true` (poleg grobega profila `knob` in modrega pasu). `js/render.js`, `kitWheelGeo`: v vsakem dvignjenem bloku profila dvanajst majhnih kovinskih špic (svetle tristrane konice, široke 12 mm, 10 mm nad blokom), skupaj 96 na kolo; dvojna kolesa devet na blok; oddaljeno kolo štiri ploščate na blok.
- **Po virih** (samo številke, brez znamk): gume za ledeni reli svetovnega prvenstva imajo 384 špic s konico iz volframa, dolgih 20 mm, od tega ~6,5 mm (do 7 mm) nad gumo (članek izdelovalca gum o švedskem reliju; članek relijske revije o gumah s špicami); tehnični pravilnik prvenstva dovoli največ 20 špic na 10 cm obsega in dolžino 20 mm. Cestne gume: največ 50 špic na meter obsega, konica ~1,2–1,5 mm nad gumo (finska agencija Traficom, https://traficom.fi/en/other-road-transport-companies/vehicle-manufacturers/frequently-asked-questions-about-type-approval-tyre-stud-combinations; norveška vlada, https://www.regjeringen.no/en/aktuelt/flerepigger/id2524626/). V igri je guma tekmovalna; po izbiri uporabnika so špice za polovico večje od pravih (12 mm široke, 10 mm visoke namesto ~8 in 6,5 mm), da se vidijo; vseh 384 špic bi kolo stalo ~1150 trikotnikov, zato jih je 96 (četrtina), samo v blokih profila (v žlebovih jih tudi v resnici ni).
- **Razpored:** špice niso v ravnih vrstah. Blok je razdeljen na 4 × 3 polja, v vsakem je ena špica, od sredine polja zamaknjena za svoj (vedno enak, izračunan) odmik po obodu in po širini; tako vsaka teče po svoji sledi, kot na pravih gumah. Sprednje in zadnje kolo imata različen vzorec.
- **Teža:** kolo s špicami ima 564 trikotnikov (brez delov 372, ista guma brez špic 276), oddaljeno 138, z Visokimi detajli 564; meje delov 600 / 160 / 850 (`tests/deli-barve.test.js`) ostanejo, število klicev risanja je enako (špice so del mreže kolesa), zato se na NIZKI grafiki nič ne pozna: 4 × 192 trikotnikov več pri enem avtu. Dirkalno platišče s sredinsko matico (SUPERKOMBI) je najtežje, zato ima enajst špic na blok (88 na kolo, 578 trikotnikov; z dvanajstimi bi jih bilo 602). Brez gume 12 je geometrija koles nespremenjena.
- **Kje se vidijo:** od blizu (foto način, ogled avta). Z dirkalne kamere za avtom so kolesa pod karoserijo, zato sta sliki z nje pred in po enaki (na ledu do bita, na snegu se razlikuje 19 pik). Slike: veja `slike/gume-spice-P20-0101` (`slike.md`). Garaža ima svoje risanje koles (`js/garage3d.js`): glej »Odprto«.
- **Tekmeci:** oprijem špic dobijo, videza ne (tekmeci nimajo videza delov iz garaže; z dirkalne kamere se špice ne vidijo).

## Medalje, spletne dirke, rekordi
- **Medalje** so samo v vožnji na čas. Envalira (edina proga z ledom) je samo krožna dirka: nima medalj in ne vožnje na čas. Na zasneženih progah je oprijem te gume enak kot prej pri »Reli sneg« (×1,30), zato so zimske medalje z njo dosegljive enako kot prej. V dežju je ta guma zdaj 5 % slabša (prej enaka serijski), kar je namen naloge. Časi medalj se ne spremenijo.
- **Prvenstvo:** vozi brez delov iz garaže (kot prej), torej brez špic.
- **Spletne dirke:** vsak igralec vozi svoj avto na svoji napravi s svojimi deli (velja za vse dele, ne samo gume); oddaljeni avti dobijo samo videz. Kopija špic za tekmece velja samo za računalniške tekmece, ne za oddaljene igralce. Na ledu ima torej igralec s špicami prednost pred igralcem brez njih, kot jo ima pri vsakem drugem kupljenem delu.
- **Rekordi in posnetki:** rekord shrani tudi dele (`pf.deli`), posnetek se predvaja z istimi gumami. Krogi s špicami na Envaliri so ~23 % hitrejši, zato bodo novi osebni rekordi tam s to gumo.
- **Svetovna lestvica** (`js/lestvica.js`, tema druge seje, ni spremenjena): spodnja meja časa računa led z ovinki do 0,6 g; RALLY s špicami doseže na ledu 0,86 g. Najhitrejši avto s špicami ima na Envaliri najboljši krog 38,7 s, meja je 31,1 s (×1,24), torej meja še drži in poštenega časa ne zavrne (`tests/gume-spice.test.js` to preverja). Lestvica delov ne loči (velja za vse dele).

## Odprto
- **Garaža** (videz špic v garaži, `js/garage.js`, `js/garage3d.js`): čaka na vejo P2h. Nakup že deluje (mesto 12 v mreži 4 × 4, ime in učinek iz `js/data/deli.js`).
- **Svetovna lestvica:** priporočilo lastniku teme: led v meji naj računa s špicami (`ICE` 0,2 → 0,36), da meja ostane stroga tudi načeloma; zdaj je dovolj zaloge (×1,24).
- **Tekmeci, druga možnost:** tekmeci bi lahko imeli špice na ledu in snegu vedno (tudi ko jih igralec nima); to bi spremenilo zimske referenčne vožnje in vožnjo brez teh gum, zato ni izbrano.
