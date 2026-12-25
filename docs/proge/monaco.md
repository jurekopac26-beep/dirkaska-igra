# Monte Carlo, Monako (dirka; testna proga)

[← Vse proge](../../README.md#proge) · proga `monaco` (`js/tracks/monaco.js`, `test: true`)

Ulični krog po Monaku: od ovinka Sainte Dévote po Avenue d'Ostende navzgor na trg Place du Casino, po Avenue des Spélugues navzdol do velike lasnice, mimo Portierja v predor pod pobočjem, na obalo, čez Nouvelle Chicane, po Quai des États-Unis ob pristanišču Port Hercule, mimo bazena (Piscine) in čez ovinek ob pristanišču nazaj na ciljno ravnino. Krog meri 3312 m, cesta je široka 11,6 m, dirka ima 2 kroga. Proga je **zamrznjena** (`test: true`); 24. 12. 2026 je bila po izrecnem naročilu posodobljena okolica, nato še os in višine ceste (vprašanje 1, odločeno B).

- **Os in višine**: os je relacija dirkališča iz OpenStreetMap (148194), višine so iz javnega modela IGN RGE ALTI (mediana treh točk čez cesto na vsakih 5 m, v predoru ravna črta med ustjema, nato glajenje). Vrednosti izračuna `tools/monaco/os_igra.py`. Cesta teče od 1,1 do 43,0 m nad morjem, najstrmejši klanec je +10,2 %, spust −8,8 %. Zaradi nove osi so nove še medalje, `recId`, `monaco2`, lega predora, znakov, tabel pred zaviranjem in imen krajev.
- **Kaj se ni spremenilo**: širina ceste, število krogov in fizika vožnje.
- **Mesto ob progi** (`js/world-monaco.js`, podatki `js/data/monaco.js`, orodje `tools/monaco/`): po podatkih OpenStreetMap so postavljeni obala in pristanišče z vodo, 32 pomolov in 699 čolnov na privezih, 1045 stavb po pravih obrisih (višina iz števila nadstropij ali oznake višine pri 402 stavbah, pri 643 ocenjena iz vrste in velikosti), 456 ulic, 105 stopnic, 48 zidov, 20 bazenov, parki in 1265 dreves (278 kartiranih posamezno, 76 iz satelitske pokrovnosti tal ESA WorldCover na mestih, kjer jih OpenStreetMap nima, druga posejana v kartirane parke in vrtove), 20 kartiranih svetilk. Relief pobočij nad mestom in obzorje sta iz Copernicus DEM GLO-30.
- **Upogib na os igre**: preslikava `tools/monaco/warp.py` ostaja v orodju, a je po novi osi skoraj ničelna, ker sta os igre in os iz OpenStreetMap isti; razdalje stran od proge so prave. Stavbe, ki bi segle v pas ceste (11), v drugo stavbo (14) ali v vodo (1), so izpuščene, 23 jih je malo odmaknjenih.
- **Predor**: pobočje nad cevjo teče po javnem višinskem modelu, z barvo po rabi tal; stene imajo svetilna telesa in sij. Ko je avto v predoru, strop in pobočje povsem zbledita (kamera za avtom).
- **Tla ob cesti**: asfalt sega do pločnika ob ograji, pločnik ima robnik. Pločniki, trgi, asfaltne ploščadi, zelenice in vodnjaki so po obrisih iz OpenStreetMap (67 ploskev; dve sta gradbišči z golo zemljo).
- **Boksi**: stavba in pas boksov sta po obrisu iz OpenStreetMap; **višina je približna** (7,4 m), ocena so tudi odprtine in širina pasu (5 m). V resnici stavba stoji samo ob dirki; ostane, ker je dan dirke A privzet (odločeno 24. 12. 2026).
- **Noč in dež**: okna stavb in svetilke ponoči svetijo; v dežju veljajo skupne nastavitve igre.
- **Imena krajev** (samo zemljepisna ali opisna): Sainte Dévote, Avenue d'Ostende, Dolgi levi, Place du Casino, Avenue des Spélugues, Velika lasnica, Portier, Predor, Nouvelle Chicane, Quai des États-Unis, Piscine, Ovinek ob pristanišču, Zadnji ovinek. Imena hotelov, lokalov in oseb so iz proge odstranjena.
- **Sponzorske table** starega sveta se v novem ne rišejo.
- **Prehodi za pešce in nadstreški**: 22 prehodov je na mestih iz OpenStreetMap; stavbe z oznako `building=roof` so narisane kot nadstreški na stebrih (višina 4,5 m je ocena).
- **Dan dirke** (`js/world-monaco-dan.js`, `?monacodan=A|B|C|0`, privzeto A): ulice, ki se po OpenStreetMap stikajo s progo, so zaprte. **A**: 32 zapor, 133 pregrad, 64 stožcev, 4 nadstreški, 2 kombija, 32 redarjev, brez gledalcev. **B**: A in še 6 nadstreškov, 7 tribun in 75 gledalcev. **C**: samo 32 zapor in 15 redarjev. **0**: nič. Da se za dirko postavijo tribune, boksi in ograje, je po članku »Circuit de Monaco« (Wikipedia); leg tribun in števila redarjev vir ne navaja, zato so lege ocena (vprašanje 5).
- **Meni**: slika proge (suho, dež), prelet in zemljevid od zgoraj so posneti iz novega sveta (`maketa-menija/orodja`: `dio2.mjs`, `flyover.mjs`, `routes.py`, `wide_map.py`). Okolica na zemljevidu je naslikana po rabi tal in višinah kot pri drugih progah; mesto iz igre je nanjo položeno v pasu 420 m ob progi. Slika, prelet, zemljevid, obris, število ovinkov in višine v meniju kažejo **pravo os**; višina štarta 3,7 m je iz RGE ALTI (odmik višin 0). Različici sta suha in deževna, nočne orodja ne delajo. Posnetek iz helikopterja (`heli-monaco.*`) je posnet znova po pravi osi (`heli.mjs`, suho, podnevi).

## Meritve (24. 12. 2026)

- **Os igre proti OpenStreetMap** (`tools/monaco/os_osm.py`): mediana odmika 0,2 m, 90. percentil 0,3 m, največ 3,5 m (prej 26, 149 in 239 m).
- **Vožnja** (simulacija, 2 kroga, 13 avtov): 36 dirk na novi osi (suho in mokro, tri semena, šest avtov igralca) in po zadnjem glajenju višin še 4; v vseh je vseh 13 avtov v cilju, brez reševanj. Serijski relijski avto na samodejni vožnji potrebuje 191,5 s suho in 225,8 s mokro; zlata medalja je ta čas z enim odstotkom rezerve (193 in 228 s).
- **Zmogljivost** (visoka kakovost, kamera za avtom, stanje pred izpuščanjem predmetov za meglo, glej spodaj): brez tekmecev največ 184 klicev risanja in 812 tisoč oglišč suho (18 mest), 189 in 824 tisoč v dežju, 191 in 809 tisoč ponoči (po 8 mest). S **polno dirko** (13 avtov pred kamero, 12 mest): suho 271 in 843 tisoč, dež 275, dež ponoči **293** in 844 tisoč (1180 m; prej 304 in 888 tisoč). Meji sta 300 in 900 tisoč. Sence ob vznožju, obraba asfalta in sledi gum se za koncem megle ne rišejo več (`out.fogDecals`, `js/world.js` `finish`): tam so povsem v barvi megle, zato razlike ni. Preverjeno po točkah slike: 12 mest, suho in dež, podnevi in ponoči, 48 parov slik brez ene različne točke. Pri nizki podrobnosti (844 × 390, vožnja s kamero za avtom) največ 177 klicev in 636 tisoč oglišč; `perf.test.mjs` Monaka kot testne proge ne meri in zanj nima reference, to je lastna meritev z istimi pogoji.
- **Vseh 22 avtov tik pred kamero** (najslabši primer, 12 mest): pri visoki podrobnosti je bilo suho največ 345 klicev, dež 346, dež ponoči 374. Vzrok niso bili samo avti: nova proga je v isti gneči risala do 36 klicev več kot stara. Zdaj: suho **316**, dež **291**, dež ponoči **318** (neodvisen pregled je izmeril do 328); pred dodano peno ob obrežju 312, 289 in 316 ter največ 694 tisoč oglišč (po dodani peni oglišč nismo znova izpisali, pas ima okoli 26 tisoč indeksov). Kar ostane nad mejo, so avti s senco: na 1180 m sami okoli 229 klicev. Pri nizki podrobnosti (5 mest, pred spremembo) 235, 237 in 256.
- **Predmeti za meglo** (`world.fogOut`, `js/world.js` `fogMeshes`, `js/render.js` `cullByDistance`): mirujoči predmeti sveta, ki so v celoti za koncem megle (164 m v dežju, 231 m suho), se ne rišejo, ker so tam povsem v barvi megle. Velja samo za Monako. Polna dirka s 13 avti pred kamero: suho 271 → **242** klicev, dež 275 → **232**, dež ponoči 293 → **250**; oglišč 844 → 642 tisoč. Preverjeno po točkah slike, z izpuščanjem in brez, brez tekmecev: suh dan, suh mrak in deževna noč po 12 mest pri visoki, suh dan 6 mest pri nizki podrobnosti; nobene različne točke. Dežja podnevi tako nismo primerjali.
- **Pena ob obrežju** (`World.monaco.shore`, `js/world-monaco.js`): ozek pas pene ob vznožju obalnega zidu, po obali iz OpenStreetMap, samo do 260 m od ceste in brez robov izreza podatkov; 4 ploščice, 2 do 4 klici več. Izza avta se vidi predvsem na nasprotnem pomolu pri ~2040 m; bližnjo obalo zakriva pomol. Ponoči ne žari.
- **Čolni in jahte** (25. 12. 2026; `js/world-monaco.js`, `boats`): prej zaboj s trikotnim premcem in kabino, zdaj pet vrst po dolžini: do 7,5 m odprt čoln s konzolo ali gumenjak (124), 7,5–11 m motorni čoln s poševnim vetrobranom (169), čoln s kabino (93) ali jadrnica (94), nad 11 m jadrnica (74) ali jahta z dvema palubama in radarskim lokom (145). Tri stopnje po razdalji do proge: do 55 m podrobni (82 čolnov), do 120 m brez drobne opreme, ki je s ceste ni videti (214), dlje poenostavljeni (403); pri nizki podrobnosti srednje stopnje ni. Lege, dolžine in smeri so ostale; vsi so v istih zlitih mrežah kot prej. Poraba (največ, prej → zdaj, kamera za avtom): pri visoki podrobnosti na 34 mestih kroga podnevi 238 → 238 klicev risanja in 668 → 776 tisoč oglišč, ponoči 267 → 267 in 674 → 777 tisoč; pri nizki podrobnosti (844 × 390) 173 → 173 in 571 → 632 tisoč; vseh 22 avtov tik pred kamero (10 mest) suho 306 → 306 in 784 → **886** tisoč (1900 m), dež ponoči 329 → 329 in 690 → 829 tisoč. S podrobnimi čolni do 120 m bi bilo v najhujši gneči 982 tisoč, čez mejo 900 tisoč, zato tri stopnje. Od posodobitve videza istega dne (spodaj) sta meji 34 in 66 m namesto 55 in 120 m, obris prvih dveh stopenj se konča pri 80 m (nad 11 m dolžine pri 130 m); števila čolnov po stopnjah in poraba v tem odstavku so še za stari meji. Nočne luči na čolnih nad 11 m so na istih mestih kot prej, višina se ravna po obliki čolna.
- **Izhod iz predora**: streha je bila pri 1886–1890 m spet narisana in je zakrila avto. Zdaj ostane skrita do 26 m za ustjem (1900 m); odmev se neha ob ustju kot prej. Preverjeno s slikami od 1868 do 1910 m, suho, podnevi (`docs/slike/monaco/predor-izhod.webp`, levo prej, desno zdaj).
- **Pregled risanja**: cel krog po ~100 m v suhem, 14 mest v dežju in ponoči, 10 mest v nasprotni smeri. Cesta je sklenjena, stavb na njej ni.
- **Tempo dveh avtov** (`tests/fleet.test.js`, del 9): PANTER 6 je na novi osi v krogu 2,52 % hitrejši od KAZE RS (na stari 2,05 %), SOKOL R 0,57 %. Splošna meja testa ostane 2,5 %; samo za Monako je 2,55 % (odločeno 24. 12. 2026), razlog in izmerjena vrednost sta zapisana v testu. Avta nista spremenjena.
- **Sila klanca** (`gradeForce`) ostane izklopljena. Izmerjeno samo lokalno, drugi leteči krog, brez nje / z njo: KOLIBRI suho 116,48 / 116,93 s, mokro 125,62 / 125,86 s; KAZE RS suho 97,93 / 97,95 s, mokro 115,91 / 115,81 s. Slika istega klanca: `docs/slike/monaco/klanec-sila-ab.webp`.

![Stara os proge (do 24. 12. 2026) in os po OpenStreetMap](../slike/monaco/os-igra-osm.webp)

## Posodobitev videza (25. 12. 2026)

Samo `js/world-monaco.js`. Os, širina, višine, oprijem, ograje in rob trka so do bita enaki (zgostitev vseh številskih polj proge pred in po je ista, suho in v dežju). Novih gledalcev ni.

- **Pročelja**: na stenah, ki gledajo na progo, prava globina: strešni venec, pas nad pritličjem, balkoni z ograjami, markize brez napisov. Okna so zamaknjena v zid, s polkni ali drsnimi vrati, pritličje ima izložbe in vrata, omet madeže. Stene, ki jih s proge ni mogoče videti, se ne rišejo.
- **Strehe**: ravne imajo rob, plošče, prod in zaplate, velike tudi prezračevalne naprave in izhod; štirikapne so iz korcev s posameznimi toni.
- **Rastje**: krošnje iz listnatih krp z mehkim senčenjem, palme z ukrivljenimi listi in senco po obliki listov, na strminah grmovje in suha trava.
- **Tla in zidovi**: plošče različnih tonov, madeži, razpoke, na zidovih lise in curki; mehka senca ob vznožju stavb in pod krošnjami. Robniki so zbledeli, z gumo po temenu.
- **Voda**: morje z dvojnimi drobnimi valovi, brez belih lis; bazen s ploščicami in svetlobno mrežo.
- **Dež in noč**: luže z odsevom neba, topli krogi svetlobe pod svetilkami.

**Viri**: tlorisi stavb, lege dreves, pomolov in ulic so še vedno iz OpenStreetMap, rastje in višine kot prej (»Viri«). **Ocena brez vira**: razpored balkonov, markiz, izložb in strešnih naprav, barve ometa, madeži, luže, vrsta grmovja. Vse teksture so narisane v kodi.

**Meritve** (kamera za avtom, 844 × 390, 10 mest kroga, največ; meji 300 klicev in 900 tisoč oglišč):

| Primer | Klici prej | Klici zdaj | Oglišča prej | Oglišča zdaj |
|---|---|---|---|---|
| 13 avtov pred kamero, suho, visoka | 296 | **301** | 858 tisoč | **902 tisoč** |
| 13 avtov, dež ponoči, visoka | 317 | **319** | 726 tisoč | 828 tisoč |
| 13 avtov, suho, nizka | 211 | 225 | 722 tisoč | 792 tisoč |
| 22 avtov, suho, visoka | 334 | **337** | 911 tisoč | **954 tisoč** |
| 22 avtov, dež ponoči, visoka | 358 | **364** | 781 tisoč | 883 tisoč |
| Vožnja, nizka, povprečje (največ) | 163 (186) | 175 (195) | 546 (608) tisoč | 654 (712) tisoč |
| Vožnja, visoka, povprečje (največ) | 215 (252) | 219 (248) | 624 (720) tisoč | 745 (851) tisoč |

Odebeljeno je nad mejo: suho s 13 avti za 1 klic (400 m) in 2 tisoč oglišč (1180 m); v dežju ponoči in pri 22 avtih tik pred kamero je bila meja presežena že prej, zdaj je še nekoliko bolj. Hitrost na pravem telefonu ni izmerjena. Svet je v treh svežih nalaganjih enak (378 mrež, 4 715 909 oglišč, ista zgostitev).

**Ostane**: prazni ploščadi desno pri 0–150 in 2500 m, ponoči pri 2200 m morje brez vidnih valov, krošnje precej enakomerno okrogle.

V vsakem paru levo prej, desno zdaj; pari so po vrsticah, dva v vsaki.

![Dan: 0, 200, 400, 550, 700, 950 m](../slike/monaco-demo-6/dan-1.webp)

![Dan: 1300, 1450, 1800, 2100, 2300, 3000 m](../slike/monaco-demo-6/dan-2.webp)

![Dež: 150, 850, 1150, 2100, 2600, 3000 m](../slike/monaco-demo-6/dez.webp)

![Noč: 150, 550, 850, 1450, 2200, 2600 m](../slike/monaco-demo-6/noc.webp)

## Vprašanja

1. **Os proge.** Odločeno 24. 12. 2026: **B**, os in višine po OpenStreetMap in višinskem modelu (narejeno).
2. **Ime »Place du Casino«.** Je uradno ime trga v OpenStreetMap, vsebuje pa ime ustanove. **A** (zdaj): ostane. **B**: opisno ime »Trg na vrhu«.
3. **Oprema ob nabrežju.** Desno od proge med šikano in zadnjim ovinkom je v resnici širok bulvar brez stavb tik ob progi, OpenStreetMap pa tam skoraj nima dreves, klopi in svetilk. **A** (zdaj): samo to, kar je kartirano. **B**: drevoredi in oprema nabrežja po oceni.

4. **Palme in svetilke tik ob ograji** niso iz OpenStreetMap (skupni del sveta). **A** (zdaj): ostanejo. **B**: samo kartirane (20 svetilk, 278 dreves); za ogled `?mcp=1`.

![Palme in svetilke ob ograji, dan: A, B](../slike/monaco/ab-pomol.webp)

![Palme in svetilke ob ograji, noč: A, B](../slike/monaco/ab-pomol-noc.webp)

5. **Dan dirke.** Odločeno 24. 12. 2026: **A**. **A**: zapore, pregrade, redarji, brez gledalcev. **B**: še tribune s 75 gledalci na ocenjenih legah. **C**: samo zapore in 15 redarjev. **Brez**.

![Dan dirke: A, B, C](../slike/monaco/dan-dirke-abc.webp)

6. **Slika, prelet in zemljevid v meniju.** **A** (zdaj): iz novega sveta. **B**: stare (trije ločeni commiti, vsak se lahko razveljavi posebej).

![Slika v meniju: stara, nova, dež](../slike/monaco/meni-slika.webp)

![Prelet v meniju: 11 sličic novega, zadnja je stari](../slike/monaco/meni-prelet.webp)

![Zemljevid v meniju: star, nov](../slike/monaco/meni-zemljevid.webp)

Zgornje tri slike so še s stare osi. Po pravi osi: zemljevid (suho, dež), slika proge (stara, nova suha, nova deževna) in 12 sličic preleta:

![Meni po pravi osi](../slike/monaco/meni-nova-os.webp)

Pristanišče na zemljevidu je zdaj morje: obala okolice je vzeta iz igre (OSM), ne iz 10-metrske pokrovnosti tal (ESA WorldCover), ki je čolne in pomole štela za pozidano (`SEA_GAME` v `maketa-menija/orodja/wide_map.py`).

Ko se odstrani `test: true`: `node tools/menu-lens.js` (oblika in ovinki proge za hitri seznam; dokler je zamrznjena, ju tabela ne sme imeti).

Obe smeri na šestih mestih (levo v smeri vožnje, desno obratno):

![Suho](../slike/monaco/smeri-suho.webp)
![Dež](../slike/monaco/smeri-dez.webp)
![Noč](../slike/monaco/smeri-noc.webp)

7. **Posnetek iz helikopterja** (`assets/maps/heli-monaco.*`). Narejeno 24. 12. 2026: posnet znova po pravi osi in iz novega sveta; v drugem posnetku istega dne je odpravljena bleda ploskev z ravnim robom levo in ob morju (igrina daljna pokrajina sega do 560 m od ceste, naprej je pokrajina orodja). 12 sličic:

![Helikopter po pravi osi](../slike/monaco/meni-helikopter.webp)

8. **Prelet pred startom** (tema 2.0) za Monako ni narejen. **A**: počaka na 2.0. **B**: naredi se zdaj.
9. **Stara vrstica o Monaku v zamrznjenem delu `README.md`** opisuje stari svet. **A**: ostane do odmrznitve. **B**: prepiše se zdaj.

10. **Stavba boksov.** V resnici stoji samo nekaj tednov na leto. Odločeno 24. 12. 2026: ostane; njena višina je približna.

## Razlike proti resničnemu kraju

Cela proga je pregledana po ~100 m iz kamere za avtom, od najbolj vidne razlike. Vir resničnega stanja je OpenStreetMap (oznaka v oklepaju), pri višinah IGN RGE ALTI in Copernicus DEM. Fotografij z licenco ni bilo mogoče pregledati (strežnik jih je zavrnil), zato razlike v videzu pročelij in opreme niso preverjene s slikami.

**Popravljeno 24. 12. 2026:**

1. Rumenozelen pas trave ob cesti po vsem krogu → asfalt, robnik in pločnik (`footway=sidewalk`, 177 odsekov).
2. Pobočje nad predorom kot raven pokrov z meglico čez cesto (1510–1870 m) → pobočje po višinah, ki v predoru povsem zbledi (cesta: pot 4230891).
3. Kamnit tlak na pristaniški ploščadi (50–150, 2300–2450, 2720–3250 m desno) → asfalt (pot 941748453, `surface=asphalt`, 12.603 m²).
4. Stavbe in pasu boksov ni bilo → po obrisu (poti 1029383901, 850261588, 1388331347).
5. Trg na vrhu (~850 m) brez tlaka in vodnjaka → tlak, vodnjak, zelenica (relaciji 11144655 in 19444084, pot 572935479).
6. Raztegnjene kamnite plošče na strmih ploskvah (1950 m) → zložen kamen.
7. Trikotniki morja v obali (2530, 2620 m) in bledi trakovi čez rob pomola (2050 m) → sklenjena obala.
8. Teren skozi cesto (1220–1270 m) in podvojen robnik otoka v lasnici → odpravljeno.
9. Ulice, ki so se končale v praznem → odstranjene.

10. Gradbišči ob ~370 in ~3290 m (`landuse=construction`, 523 in 364 m²) kot siva ploščad → gola zemlja in gramoz.
11. Gola pobočja, kjer OpenStreetMap nima rabe tal → zelenje in 76 dreves, kjer jih kaže ESA WorldCover 2021 (10 m).
12. Oporni zidovi in strmine z velikimi enakimi ploščami (1950, 2150 m) → droben zložen kamen.
13. Kartirana parkirišča brez črt (1900–2100, 2500–2700 m levo) → 223 črt parkirnih mest; obris je kartiran, razdelitev na mesta je po običajni meri.
14. Nazobčan rob tlaka in temni trikotniki ob obali → rob obale po višinskem modelu, tlak nad mrežo tal. Temni trikotniki ob vhodu v predor (~1530 m) in velika temna ploskev pri 1655 m so odpravljeni 24. 12. 2026. Rob tlaka pri približno 1720 m je gladek, stranska cesta levo pri 1960–2040 m je cela (tlak obale je ne prekrije). Ob robu obale pri približno 1660–1700 m ostane bled temnejši pas z nekaj majhnimi zobci. Levo prej, desno zdaj; 1530 m in 1655 m, vsakič suho, dež, dež ponoči:

![Tla ob predoru, prej in zdaj](../slike/monaco/predor-tla.webp)

15. Osamljeni kosi pločnika brez povezave (650 m levo in še 6) → izpuščeni.

![Pred in po: 330, 650, 1530, 1900 m](../slike/monaco/podrobnosti-suho.webp)

Isto stanje v dežju podnevi (zgoraj) in v suhem ponoči (spodaj) na 330, 1530, 1900 in 1180 m:

![Dež in noč](../slike/monaco/podrobnosti-dez-noc.webp)

**Še odprto** (in zakaj):

1. Velike prazne ploščadi (od 25. 12. 2026 imajo plošče, madeže in razpoke, opreme pa ne): 0–150 in 2750–3250 m desno, 2950 m levo, 1450 m desno. V podatkih za opremo ni vira (vprašanje 3).
2. Rdeče-beli robniki so ob skoraj vseh ovinkih; v resnici naj bi bili krajši. Točnih leg v podatkih ni.
3. Pročelja ob progi imajo od 25. 12. 2026 balkone, vence in markize; arkad ni, ker zanje ni podatkov.
4. Pobočji na 250 in 2250 m desno (od 25. 12. 2026 po naklonu suha trava in nizko grmovje, ocena): ESA WorldCover tam ne kaže rastja, drugega vira ni.
5. Palme in svetilke ob ograji niso kartirane (vprašanje 4).
6. Ograja je povsod enaka mreža; vira za druge vrste ni.
7. Višine 643 od 1045 stavb in oblike streh so ocena; podatka o višini ni.
8. Križišča, robniki in črte na stranskih ulicah niso izrisani posebej; vira za črte ni.

## Približki in nepreverjeno

- Lege posameznih čolnov so razporejene po kartiranih pomolih in privezih, niso posamezno kartirane; njihove vrste, barve in oprema so izbrane po dolžini, brez vira. Višine 643 stavb so ocena.
- Svetilke in palme tik ob ograji so iz skupnega dela sveta (kot prej), niso iz OpenStreetMap.
- Pločniki so široki 2 m, ker širine v podatkih ni; umaknjeni so 13 m od morja in ob predoru.
- Ulice so dvignjeni trakovi na terenu; križišča in konci niso izrisani posebej.
- Stari svet ostane v `js/world.js` kot rezerva, kadar podatki `js/data/monaco.js` niso naloženi (testi brez brskalnika).
- Razdelitev parkirišč na mesta je po običajni meri, ne kartirana. Drevesa iz ESA WorldCover stojijo na celicah 10 m, ne na izmerjenih legah.
- Kapljice dežja se vidijo tudi v predoru, ker pokrov tam zbledi.
- Referenca varovalke zamrznjenih prog (`tests/golden/testne-proge.json`) je osvežena samo za Monako, z orodjem in zapisanim razlogom (posodobitev je uporabnik izrecno odobril 24. 12. 2026).

## Posnetki na novi osi (prej / potem)

»Prej« je nova os s prejšnjo okolico, »potem« je popravljena okolica.

![Suho, nova os](../slike/monaco/nova-os-suho.webp)

![Dež, nova os](../slike/monaco/nova-os-dez.webp)

![Noč, nova os](../slike/monaco/nova-os-noc.webp)

## Starejši posnetki (prej / potem, še na stari osi)

![Suho](../slike/monaco/pred-po-suho.webp)

![Dež](../slike/monaco/pred-po-dez.webp)

![Noč](../slike/monaco/pred-po-noc.webp)

## Viri

- Mesto, obala, pristanišče, stavbe, ulice, drevesa, svetilke: © OpenStreetMap contributors, ODbL 1.0.
- Višine ceste: IGN, RGE ALTI, Licence Ouverte / Etalab 2.0.
- Relief: Copernicus DEM GLO-30.
- Dan dirke (samo dejstva): Wikipedia, »Circuit de Monaco«, CC BY-SA 4.0.
- Rastje, kjer ga OpenStreetMap nima, in okolica na menijskem zemljevidu: ESA WorldCover 2021 (CC BY 4.0), Terrain Tiles (javna domena).
- Zapis z licencami: `README.md`, »Zasluge« (`docs/zasluge/monaco.md`).
