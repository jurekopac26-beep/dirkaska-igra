# Maketa menija (angleško)

Samostojna, klikljiva maketa menija igre v angleščini. **Ni povezana z igro**: igra je ne naloži, nič v igri ne spremeni in ni del `main`. Avti, makete prog in posnetki ozadja so zajeti iz prave igre.

> **Posodobitev:** meni je zdaj v igri (`js/menu.js`, `css/menu.css`, opis v korenskem `README.md`, razdelek »Nov meni«; opisi prog so v `docs/proge/<id>.md`). Maketa je ostala taka, kot je bila (zgodovina in primerjava), zato **spremembe menija delaj v igri**, ne tukaj. Orodja v `orodja/` še vedno izrisujejo slike za meni v igri (glej spodaj).

Objavljena je kot zasebna stran: <https://claude.ai/artifact/LGhsPikqgs4To6phR2LB5V>

## Glavni meni

- Gumbi so v temnem okvirju z rdeče-belim robnikom na levi, kot v prvi različici menija.
- Trije veliki gumbi s sliko:
  - **Single race**: slika današnje proge.
  - **Multiplayer**: dva avta.
  - **Career**: pokal, odstotek kariere in vrstica napredka.
- Pod njimi sta manjša gumba **Settings** in **Leaderboard**.
- Čisto spodaj je gumb za nakup **Full Game · €3.99**. Po nakupu ga zamenja oznaka *Full game*.
- V ozadju se vrtijo dva kratka posnetka dirke (Jezero Ring, gorski reli).
- **Single race** in **Career** se odpreta v istem okvirju, na istem mestu: v ozadju se še vedno vidi, kako avti dirkajo. Zgoraj v okvirju je gumb nazaj na glavni meni. Šele ko izbereš način dirke ali način kariere, se odpre zaslon čez cel ekran.

## Single race in današnja dirka

Single race ima dva koraka.

**1. korak: način dirke** (v okvirju glavnega menija). Tapneš enega od treh in odpre se izbira proge čez cel ekran (*Step 2 of 2*). Zadnji izbrani način ima kljukico:

- **Circuit race**: dirka v krogih proti 21 tekmecem (v Nürburgu 99, v prvenstvu 19).
- **Police chase**: policija ti je za petami, pobegniti ji moraš v 3 minutah.
- **Time trial**: sam proti uri in svojemu duhu (*ghost*), za zlati, srebrni ali bronasti čas.

**2. korak: proga.** Proge so razdeljene v tri skupine. Skupine so zavihki nad maketo, pri vsakem piše število prog:

- **Circuits** (privzeto): dirkališča (Jezero Ring, Riviera, La Condamine, Styria, Mie, Ardennes, Eifel).
- **Open roads**: dirke po cestah skozi kraje: Vršič (od Kranjske Gore mimo Jasne do prelaza) in Colorado.
- **Rally**: reli etape: Mountain Rally in Ouninpohja.

Vse proge imajo zemljevid v dveh različicah (glej [Zemljevidi prog](#zemljevidi-prog)).

Pokažejo se proge izbranega načina:

- Pri Circuit race ni Colorada in Ouninpohje, ker sta samo za časovni preizkus.
- Zgoraj na maketi piše način dirke, podatki o progi pa so prilagojeni načinu:
  - pri Police chase: število policijskih avtov in čas za pobeg,
  - pri Time trial: zlati čas,
  - pri Circuit race na cesti: vzpon od starta do cilja namesto števila ovinkov (npr. *Climb +801 m*).
- Z gumbom nazaj se vrneš na izbiro načina v okvirju glavnega menija.

**Današnja dirka** (*Today's race*) je na prvem mestu v svoji skupini pri svojem načinu: pri Circuit race, ali pri Time trial, kadar je proga dneva gorska dirka ali reli etapa.

- Vsak dan je druga. Progo, avto in vreme izbere datum. Maketa proge pokaže vreme dneva.
  - Vsi vozijo isti avto.
- Pri današnji dirki piše:
  - najboljši čas dneva na svetu in kdo ga ima (*Best today*),
  - koliko igralcev jo je danes že odpeljalo (*Players*),
  - tvoje mesto (*Your place*).
- Brezplačni račun jo lahko odpelje enkrat na dan. Potem je namesto *Race!* gumb *Unlimited · €3.99*. S polno igro jo lahko ponavljaš.
- Po dirki rezultat pokaže mesto v dirki in mesto na današnji svetovni lestvici, npr. *450th of 8,995 · top 5 %*. Isto mesto piše tudi:
  - pri progi,
  - na glavnem meniju,
  - v *Leaderboard → Today*.
- Druge proge: spodaj sta, kot pri današnji dirki, okvirčka s sliko za **avto** in **vreme**, le da ju tu lahko klikneš.
  - Klik na avto odpre izbiro avta (3D). Z gumbom *Select* se vrneš k progi z izbranim avtom in barvo.
  - Klik na vreme odpre izbiro vremena (Dry, Rain, Random) in števila krogov.
  - Izbrano vreme se takoj vidi na zemljevidu proge (v obeh različicah):
    - *Rain*: pada dež, pokrajina je bolj siva in mokra (na zemljevidu od zgoraj mokra slika, na preletu temnejši posnetek),
    - *Dry*: suho, brez dežja,
    - *Random*: suho in mokro se izmenjujeta; ob začetku dirke se naključno izbere eno od obeh.
  - Gumb spodaj je *Race!* (na zaklenjenih progah v brezplačni različici *Unlock · €3.99*).

## Zemljevidi prog

Vse proge (dirkališča, ceste in reli etape) imajo dve različici zemljevida. Preklopiš ju s stikalom **MAP 1 2** na vrhu zemljevida. Izbrana različica ostane izbrana tudi pri drugih progah in ob naslednjem obisku (shrani se v brskalnik).

1. **Flyover**: posnetek preleta proge, kot v posnetku etape kolesarske dirke.
   - Kamera mirno leti za svetlečo piko, ki gre z enakomerno hitrostjo od starta do cilja. Pika je vedno na sredini slike, za njo se riše pot.
   - **Prelet kot zanka** (odločitev uporabnika 10. 11. 2026; Spa, Nürburg, Pikes Peak in Štajerska; `loop` v podatkih preleta): pika ima polno hitrost že na prvi sličici in jo drži do zadnje, kamera je ves čas ista (brez mirovanja, pospeševanja in dviga nad cilj). Na krožni progi posnetek na cilju brez šiva preide v nov krog: zadnji sličici sledi prva, kot bi kamera letela naprej; pot se riše samo 1,5 km za piko (zadnja polovica se zoži v nič), zato je ob koncu kroga enaka kot na začetku. Na odprti cesti (Pikes Peak) posnetek s cilja skoči na start, oboje v polni hitrosti in z isto kamero. Starejši preleti (testne proge in tisti, ki še niso posneti znova) na startu pospešijo in pred ciljem upočasnijo.
   - Okoli traku sveta igre (igra gradi pokrajino samo ob cesti) je resnična pokrajina kot pri letu s helikopterjem: prave višine, naslikana po resnični rabi tal (ESA WorldCover) in posajena z drevesi, grmi in hišami igre, kjer jih ima resnična raba tal (gozd, grmičevje, travnik, naselje), zato ni golih pobočij. Vršič je jesenski s prvim snegom, kot na zemljevidu od zgoraj.
   - Kamera je na vseh progah v meniju ena sama (uporabnik, 26. 12. 2026): višina nad piko, razdalja za njo, pogled naprej, hitrost, zorni kot in velikost pike so v `orodja/kamera.json` (prej povprečje kamer prvih sedmih preletov: 263 m in 411 m), zato so pokrajina in pika na vseh preletih enako velike. Nobena vrstica v `flyovers.json` je ne nastavi sama. Kaj ima katera proga danes: `docs/preleti-menija.md`. Izjem ni: tudi začetek od bliže pri Los Caracolesu (`start`) je odpadel, ker so cesta, pika in proga v kadru od prve sličice. Tudi hitrost pike je na vseh pravih progah enaka: 326 m/s (povprečje prvih preletov), zato prelet daljše proge traja dlje (Štajerska ~17 s, Los Caracoles ~40 s, Nürburg ~75 s).
   - Barva poti pove strmino: zelena na ravnem (in navzdol), nato rumena, oranžna in rdeča, bolj ko cesta gre navzgor (temno rdeča od 12 %). Na cestah z znano višino starta in cilja je strmina taka kot na pravi cesti.
   - Spodaj desno piše kraj, v katerem je pika, in njegova nadmorska višina. Ko pika pride v nov kraj, se ime zamenja (na Vršiču: *Start*, *Lake Jasna*, *Erika Bridge*, serpentine *Hairpin 1–24* z višino ali imenom, *Mihov dom*, *Russian Chapel*, *Koča na Gozdu*, *Ajdovska deklica*, *Erjavčeva koča*, *Vršič · 1,611 m*; na dirkališčih imena ovinkov, glej [Pravne opombe](#pravne-opombe)).
   - Ob poti se pokažejo tudi imena krajev, start in cilj.
   - Posnetek ima 30 sličic na sekundo. Pri starejših preletih se kamera na koncu dvigne nad cilj, nato se posnetek s kratkim prehodom začne znova; prelet kot zanka na krožni progi teče naprej brez prehoda, nad štartno črto ostane eno ime (*Start · finish*).
2. **Map**: zemljevid od zgoraj čez ves okvir, do robov.
   - Pot se nariše od starta do cilja, start in cilj imata zastavici (na reli etapah in dirkališčih še oznaki vmesnih časov S1 in S2).
   - Pika teče po poti tako kot na preletu (ob istem času na istem mestu): obe različici sta ena vožnja z dveh kamer. Preklop 1 ↔ 2 se nadaljuje, kjer je pika bila, ne na startu (nova slika pride z mehkim prehodom, ko je pripravljena); proga brez preleta ima piko z enako hitrostjo kot preleti (`RUN` v `js/menu.js`).
   - Čez progo ni nobenega pasu, da se pot vidi v celoti.

**Okolica zemljevida od zgoraj (Map).** Igra ima pokrajino samo ob progi (»otok« podrobnega sveta), na zemljevidu pa jo obdaja izmišljena gladka podlaga (`skirt` v `orodja/routemap_page.js`). Zato je okolica zemljevida naslikana iz pravih podatkov in otok leži čez njo z mehkim robom:

1. `node routemap.mjs isle.json` (z `GAME=` na kopijo igre) izriše otoke brez podlage (`skirt: false`): `raw/maps/isle-<id>.png` in `-rain.png` s prosojnim robom. Vršič se izrisuje v jesenski barvi (`SEASONS` v `routemap_page.js`), kot ga kaže meni.
2. `python3 wide_map.py vrsic,pikes,… --write` (npr. vse proge iz `isle.json`) naslika pokrajino v okvirju zemljevida: višine so iz AWS Terrain Tiles, raba tal iz ESA WorldCover (kot pri globusu, `geo_lib.py`, `geo_paint.py`), senčena s soncem iste teme kot v igri (`SUN` v skripti, kot `THEMES` v `routemap_page.js`; vržene sence šibkeje, `SHADOW_K`). Pot pikslov zemljevida do Zemlje dajeta `fit` v `js/intro-data.js` in `js/geo.js`; skrajšana kopija prave ceste (Pikes Peak) je raztegnjena do prave ciljne točke. Barve okolice se ujemajo z otokom po vrstah rabe tal (gozd, trava, skale …), blizu otoka še lokalno; sneg ostane bel. Dežne različice dobijo isti barvni premik kot otok v dežju. Otok izgubi izmišljeni obroč gladkih celic ob robu (`RING_M`), rob je mehek (`FEATHER`); velike luknje (notranjost Nordschleife) ostanejo, pri Monacu se vodna ravnina igre izpusti.
3. Izhod: `assets/maps/wide-<id>.webp`, `wide-<id>-rain.webp` (pokrajina, zemljevid in rob okoli njega; polovica pikslov zemljevida) in `isle-<id>.webp`, `isle-<id>-rain.webp` (otok z alfa kanalom, velikost zemljevida). Velikost roba je v `js/menu-data.js` (`wideMaps`, v pikslih zemljevida: 300 za 824 × 620, 240 za 1100 × 830; enako kot `EXT` v skripti).
4. `python3 wide_detail.py <ids>|all --write` (samo meni, igra ostane, kot je; uporabnik 4. 11. 2026: »tam, kjer ni narejena grafika na sliki, dopolni«, in samo proge, ki te slike že imajo) doda naslikani pokrajini podrobnosti otoka (narejene v merilu zemljevida): krošnje, travo, grmičevje, njive in skale. Vsaka zaplata (16–40 px, kolikor dopušča širina otoka) je vzeta tam, kjer je otokova zemlja zamegljena podobna naslikani (barva brez svetlobe pobočja, oblika svetlobe), in sicer ena od desetih najbolj podobnih, ki so med seboj vsaj pol zaplate narazen in niso tam, od koder sta vzeti sosednji (sicer bi se isti vzorec ponavljal v mreži). Vir niso: cesta z robniki, ograjami in ljudmi (60 m na vsako stran), okolica štarta in cilja (boksi), kar ni zemlja (ljudje, avtomobili, asfalt) in kar so zgradili ljudje (ravne sive strehe, beton, parkirišča ter dolgi ravni robovi in črte: zidovi, ograje, sence stavb; rob strehe bi bil v pokrajini črna črta). Zaplate se prelivajo, ne da bi tekstura izgubila kontrast; voda (od turkizne do modre, kot finska jezera) in sneg ostaneta gladka, mesta in skale dobijo manj, dež dobi iste zaplate iz otoka v dežju. Naslikana pokrajina je prej izostrena (drobne podrobnosti, robovi gozdov, travnikov in polj pa strmejši brez svetlega ali temnega roba; mesta in skale ne, ker bi njihova siva pegavost postala maskirni vzorec); kjer je otok večinoma mesto in je za vir primerna manj kot petina njegove zemlje (`MIN_LAND`: Detroit, Toronto, Newcastle, Harju; sicer bi poti v parkih in ograje vrtov dale črte), je samo izostrena; skalna otoka Mauna Kea in Caracoles (`ROCK`: skala je siva kot asfalt, zato je primerne zemlje malo) dobita zaplate kot drugi. Tudi otok sam ima ob robu pas gladkih tal (tla brez dreves, ki jih igra nariše do roba ploščice; do 300 m od roba, `RIM`, na Štajerskem okoli četrtine otoka): ta dobijo podrobnosti na enak način, a iz delov otoka zunaj roba (najbolj podobna so sicer prav gladka tla roba, ki ne dajo ničesar), cesta in kar ni zemlja pa ne; ostali otok in prosojnost ostaneta, kot sta. Če je zunaj roba manj kot 300 zaplat (`MIN_RIM`; sicer bi se iste ponavljale) ali je rob manj kot 2 % otoka, otok ostane, kot je. Izhod: `wide-<id>.webp` in `-rain.webp` v 0,8 merila zemljevida (`SCALE`; pol pikslov je bilo na telefonu zamegljeno, polno merilo pa ima dvakrat večje datoteke za malo več vidnega, meni pa naloži obe, deževno za prehod vremena), kakovost 72, okoli 100–350 KB; `isle-<id>.webp` in `-rain.webp` v merilu zemljevida, kakovost 82 kot v koraku 2. Orodje teče na izhodu koraka 2 (pol pikslov); že dopolnjeno pokrajino in otok pusti. Testne proge izpusti. `--debug <mapa>` shrani sliko pred in po (pokrajina z otokom v merilu zemljevida).

Podatki (`raw/geo/`) se prenesejo ob prvem zagonu in niso v gitu. Zemljevidi in posnetki so zajeti iz sveta igre. Igra ima pokrajino samo ob progi, zato je pokrajina dlje od proge na zemljevidih dodana (hribi in gore iz višin ob progi). Vršič je vzet iz veje `ccr-461bd7ea-r4na44`, kjer se ta cesta gradi. Višine so na cestah prave (start in cilj), na reli etapah in dirkališčih približne (višina starta v `data.js`, ostalo iz sveta igre).

## Pred dirko: pot po Zemlji in let s helikopterjem

Ko klikneš *Race!* (ali *Start mission*, *Run …* v karieri), se pred dirko predvaja uvod: najprej **pot po Zemlji** (3D globus) od prejšnje dirke do te, nato brez reza **let s helikopterjem** nad vso progo. Pod vsem igra glasba države, v kateri je proga.

### Zaslon

Uvod se odpre na mestu zaslona proge, zato prehod skoraj ni viden:

- **Zgoraj** (kjer je bil naslov *Single race*): zastava države, ime proge in država (npr. *VRŠIČ, SLOVENIA*), gumb za glasbo (zvočnik) in *Skip*.
- **Slika** je na istem mestu in iste velikosti kot zemljevid na zaslonu proge.
- **Spodaj** je ista kartica kot pri progi (z rdeče-belim robnikom), v njej:
  - kaj voziš: način, avto in vreme (npr. *TIME TRIAL · BURJA R7 · DRY*, pri dirki v krogih še število krogov),
  - podatki o progi: dolžina (pri dirkališčih dolžina kroga), start, cilj in vzpon (na cestah) oziroma najvišja točka in višinska razlika (drugod), največja strmina, ovinki, podlaga, rekord,
  - **oris proge** (kot na zemljevidu, z zastavicama starta in cilja),
  - **višinski profil** z višinami na desni in kilometri spodaj.
  - Na orisu in na profilu se premika pika s helikopterjem, prevoženi del je zlat. Kraji, označeni na posnetku, so na obeh pike, ki se pozlatijo, ko jih helikopter doseže.
  - Na majhnem zaslonu ni orisa, profil je večji.
- Zgoraj desno na sliki je vrh dirke: na cestah *SUMMIT 1,611 m* (na Vršiču še ime prelaza *Vršič*), drugod najvišja točka (*HIGHEST POINT 138 m*). Ime vrha je samo tam, kjer je zemljepisno ime prelaza; dodaš ga v `orodja/intro_data.py` (`SUMMIT`).

### Pot po Zemlji (3D globus)

1. **Prva slika je zemljevid prejšnje dirke**, natanko tak, kot ga kaže meni (rumena pot, zastavici starta in cilja; pri Coloradu *Crystal Reservoir* in *Summit*). Zgoraj desno je vrh prejšnje dirke (*SUMMIT 4,301 m*).
2. Pod zemljevidom je globus, ki se z njim ujema na piksel natančno (pot, zastavici in pokrajina so na istem mestu), zato se zemljevid neopazno spremeni v 3D pokrajino.
3. Kamera se **oddalji** (se ne približa): pot in zastavici izgineta, ostane oznaka **LAST RACE** z imenom prejšnje dirke. Oznaka stoji na pokrajini in se ne premika. Obris in ime države prejšnje dirke (npr. *USA*) se pokažeta na začetku. Ko je kamera daleč, napis vrha izgine.
4. Kamera leti prek Zemlje (sever je zgoraj). Med potjo ni imen držav in krajev, ni meja in ni loka.
5. Ko se spušča k novi progi, se pokažejo oznaka **NEXT RACE** z imenom nove dirke, pod njo ime države (npr. *SLOVENIA*) in obris države, nato vrh nove dirke zgoraj desno. Pokrajina je v 3D, osenčena (sonce s severozahoda). Ime ob robu slike ne obvisi odrezano: izgine takoj.
6. Zadnja slika globusa je prva slika leta s helikopterjem. Video prevzame skozi tanek oblak, brez reza.

- Prva dirka (prejšnje še ni): pot se začne v vesolju.
- Ista proga kot prejšnjič (tudi *Race again*): globusa ni, samo let s helikopterjem.
- Stanje *Veteran* ima za prejšnjo dirko Colorado, da se vidi pot Colorado → Vršič. V stanjih *Free* in *Full game* je prva dirka iz vesolja, vsaka naslednja pa se začne tam, kjer si nazadnje dirkal.
- Brez WebGL ali z nastavitvijo telefona za manj gibanja (*reduce motion*) globusa ni.
- Pot traja 4–9 sekund: zemljevid prejšnje dirke stoji dobro sekundo, let čez Zemljo 3–7 sekund (dlje, ko je pot daljša), prehod v video še dobro sekundo.

Kje so proge na Zemlji:

- Prave proge so postavljene na pravo mesto tako, da se višine ceste v igri ujemajo s pravimi višinami: Vršič, Styria, Mie, Ardennes, Eifel. La Condamine je postavljena po pristanišču in znanih točkah, ker so v mestu višine stavb.
- Colorado in Ouninpohja sta v igri krajša od prave ceste. Start je na pravem startu, cesta je obrnjena proti pravemu cilju.
- Jezero Ring, Riviera in Mountain Rally so izmišljene. Postavljene so na kraje, ki se ujemajo z njihovo pokrajino: Jezero Ring na ravnino pri Lescah (na suho: proga ima svoje jezerce, okoli ni pravega jezera), Riviera na ravno obalo pri Piranu (morje na isti strani kot v igri), Mountain Rally na Pokljuko. Spremeniš jih v `orodja/geo_places.py` (primerno mesto za obalo in za suho ravnino poišče `orodja/geo_fit.py`).

### Let s helikopterjem

- En sam neprekinjen kader: helikopter v 30 sekundah preleti vso progo od starta do cilja (pri dirkališčih en krog), višje kot prejšnji posnetki iz drona. Začne se s spustom z globusa, ko se zravna (po 4,5 s), leti nad progo.
- Na tleh je **senca helikopterja** (z vrtečim se rotorjem).
- **Kraji ob progi so označeni v 3D** z imeni, ki stojijo na svojem mestu v pokrajini (na Vršiču: Kranjska Gora, Lake Jasna, Mihov dom, Russian Chapel, Koča na Gozdu, Ajdovska deklica, Erjavčeva koča, Vršič Pass). Ko sta dve imeni blizu, ima eno daljši drog, da se ne prekrivata. Seznam krajev za vse proge je v `orodja/landmarks.json`.
- Igra ima pokrajino samo ob progi. Kar je dlje, je dorisano: prave višine in pokrovnost tal (gozd, travniki, polja, kraji, skale, voda) z drevesi in hišami iz igre, pri obalnih progah morje do obzorja.
- Na robu sveta igre se dorisana pokrajina zlije z njim: v pasu približno 250 m prevzame barve tal igre, z nepravilnim robom, zato ni vidnih ravnih robov (`heli.json`: `feather`, metri; La Condamine 100 m). Leta za Colorado in La Condamine sta še iz prejšnjega izrisa, brez tega prehoda; nova narišeš z `REDO=1 node heli.mjs pikes,monaco` (v `orodja/`), nato `python3 intro_data.py` in `python3 intro_assets.py`.
- V dežju pada dež čez let s helikopterjem (na globusu ne).
- Po letu se prižge pet rdečih luči, ugasnejo in *GO!* – dirka se začne. Zadnji akord glasbe izzveni v luči.

### Glasba in zvok

- Vsaka država ima svojo **izvirno elektronsko skladbo** (Slovenija, ZDA, Finska, Japonska, Monako, Avstrija, Belgija, Nemčija, Kanada, Avstralija). Skladbe so narejene za igro: vsak zvok je izračunan v programu (sintetizator v Pythonu), brez posnetih vzorcev in brez tuje glasbe.
- Vrhunec skladbe pride v trenutku, ko se helikopter zravna nad progo; glasba je ves čas usklajena s posnetkom.
- Pod letom se sliši **rotor helikopterja** (zvok je prav tako izračunan).
- Gumb z zvočnikom zgoraj glasbo izklopi ali vklopi, izbira se shrani. *Settings → Sound* izklopi ves zvok.

### Nastavitve

- *Settings → Race intro*: **Full** (globus in helikopter), **Short** (samo helikopter), **Off** (takoj luči).
- *Settings → Music*: *On* / *Off* (isto kot zvočnik v uvodu).

### Za igro

V igri lahko uvod pokrije nalaganje dirke: med uvodom se dirka nalaga, ko je naložena, se gumb *Skip* spremeni v *Start*. (V maketi se dirka ne nalaga.)

## Namesto dirke: izbira mesta

Dirka se v maketi ne vozi. Po startnih lučeh se odpre *Where did you finish?*. Tam izbereš rezultat:

- 1.–13. mesto (pri reliju v karieri 1.–6. na etapi),
- pri časovnih preizkusih zlati, srebrni ali bronasti čas oziroma brez medalje,
- pri Police chase: *Escaped* s tremi, dvema ali eno zvezdico (hitreje ko pobegneš, več zvezdic) ali *Busted* (policija te je ujela); pri misijah, kjer loviš ti: *Caught* ali *Got away*,
- v Multiplayerju 1. ali 2. mesto.

Nato se odpre zaslon z rezultatom (nagrada v CR, točke in mesto v World Cupu, čas etape in skupni vrstni red relija, naslednja misija ali odprta proga, odstotek kariere prej → potem). *Continue* gre nazaj tja, od koder si dirko začel, *Race again* / *Try again* jo ponovi. Tako preizkusiš, kako se meni nadaljuje po zmagi ali po slabši uvrstitvi.

## Kariera: štirje načini

*Career* v glavnem meniju pokaže štiri načine (v okvirju glavnega menija, z odstotkom celotne kariere). Vsak ima svoj zaslon in svoj napredek:

1. **World Cup**: krogi dirkališč, točke se seštevajo (25, 18, 15, 12, 10, 8, 6, 4, 2, 1).
   - *Round 1*: 4 dirkališča, *Round 2*: 6 dirkališč, *Final*: vseh 8 (finale je moj predlog).
   - Prvi trije v seštevku kroga gredo v naslednji krog (in dobijo nagrado kroga), sicer se krog začne znova.
   - Zaslon pokaže kroge, dirke tega kroga z dobljenimi točkami in vrstni red.
2. **Police chase**: 8 misij po vrsti; opravljena misija odpre naslednjo. Pobegni policiji, mafiji, vojski, na koncu vsem hkrati, ali pa v policijskem avtu ujemi roparja, tihotapce in tatu avtomobila. Vsaka misija ima kratko zgodbo; zvezdice za hitrost.
3. **Time trial**: vzemi si čas – na vsaki progi zlati, srebrni ali bronasti čas; bron odpre naslednjo progo.
4. **Rally & hill climb** (moj predlog za četrti način, sporočilo se je prekinilo): štiri etape po vrsti (Mountain Rally, Ouninpohja, Colorado, Vršič), časi etap se seštevajo proti petim drugim posadkam.

Brezplačna različica odpre začetek vsakega načina na brezplačnih progah (prve tri misije, prve tri proge časovnega preizkusa, prvi dve dirki World Cupa, prva etapa relija); naprej je gumb *Unlock · €3.99*.

## Drugi zasloni

- **Choose car** (odpre se s klikom na avto pri progi):
  - avto v pravem 3D (three.js r128, ista različica kot v igri),
  - obrneš ga s prstom,
  - zavihki Stats / Upgrades / Paint, vseh 8 barv igre,
  - *Select* izbere avto in barvo za dirko.
- **Multiplayer**:
  - ustvari sobo in pošlji kodo prijatelju,
  - vstopi s kodo,
  - hitra dirka z nekom, ki ravno čaka.
- **Leaderboard**: današnja svetovna lestvica in rekordi vsake proge.
- **Settings**: zvok, glasba, uvod pred dirko (*Race intro*: Full, Short, Off), upravljanje, kamera, težavnost, grafika, jezik; spodaj *Credits* (viri podatkov za globus in pokrajino z licencami ter glasba).

## Stanja za preizkus

Zgoraj je vrstica **MOCKUP** s tremi stanji:

- *Free*: brezplačna različica,
- *Full game*: kupljena igra,
- *Veteran*: igralec po nekaj tednih.

Kako deluje:

- *Free* in *Full game* začneta pri 0 %.
- Napredek (denar, kariera, rekordi, izbrani avto, današnja dirka) se shrani v brskalnik, za vsako stanje posebej.
- Gumb ↻ v vrstici ali *Settings → Reset progress* postavi trenutno stanje nazaj na začetek.
- Nakup v stanju *Free* (*Full Game* → *Buy*) preklopi na polno igro in obdrži napredek.
- Z × skriješ vrstico, z gumbom M jo prikažeš nazaj.

## Kaj urejati

| Datoteka | Kaj je v njej |
|---|---|
| `data.js` | **vsa besedila, cene, avti, proge, skupine prog (`groups` in pri vsaki progi `group`), imena na zemljevidih prog, kraji ob poti in višine (`routeMaps`), imena dveh različic zemljevida (`mapVersions`), besedila uvoda pred dirko (`intro`: *Skip*, napis vrha, imena podatkov o progi), nastavitve (`settings`, med njimi *Music* in *Race intro*), načini dirke (`modes`, `chase`), kariera (`career`: krogi World Cupa in točke, misije pregonov, proge časovnega preizkusa, etape relija), nagrade po mestih, današnja dirka (proge, avti, vreme, število brezplačnih voženj) in začetna stanja (`states`, pri vsakem tudi `lastTrack`: prejšnja dirka, od koder se začne pot po Zemlji)** – tu spreminjaš vsebino |
| `style.css` | videz (barve so na vrhu kot spremenljivke `--…`) |
| `app.js` | zasloni, premikanje med njimi, uvod pred dirko (glava z zastavo, kartica s podatki, oris proge in profil, oznake krajev nad letom, glasba), izbira mesta in izračun rezultata; zastave držav so narisane tu (`FLAGS`) |
| `journey.js` | pot po Zemlji pred dirko (3D globus, three.js): prva slika kot zemljevid prejšnje dirke, pot kamere, oznake LAST RACE in NEXT RACE, obrisa držav, senčena pokrajina, predaja letu s helikopterjem |
| `intro-data.js` | za vsako progo država (zastava, glasba), ime vrha, kje je zemljevid proge na Zemlji in kraji, označeni nad letom s helikopterjem (ustvarjeno z `orodja/intro_data.py` iz `orodja/landmarks.json`, ne urejaj ročno) |
| `geo.js` | kje so proge na Zemlji, okolica prog, obrisi in imena držav (ustvarjeno z `orodja/geo_build.py`, ne urejaj ročno) |
| `car3d.js` | 3D prikaz avta |
| `assets/` | 3D modeli avtov (`cars/*.json`), slike vsakega avta v vseh 8 barvah (`cars/img/<avto>-<barva>.webp`), slike gumbov glavnega menija in načinov dirke (`menu/`), makete prog, suhe in mokre (`tracks/<proga>.webp`, `tracks/<proga>-rain.webp`), posnetki ozadja (`video/`), zemljevidi prog (`maps/`: `top-<proga>` od zgoraj, suh in moker `-rain`, `fly-<proga>.webm` posnetek preleta, `heli-<proga>.webm` let s helikopterjem za uvod pred dirko, `.webp` njuni prvi sliki in `heli-<proga>.json` kamera helikopterja v vsaki sliki in kraji), glasba za uvod (`music/<država>.mp3`, `music/rotor.mp3`), slike za globus (`geo/`: Zemlja `earth.webp`, regije `l1-<regija>`, okolica prog 80 km `l2-<proga>` in 14 km `l3-<proga>`, vsaka z višinami `-h.png`) |
| `outlines.js` | obrisi prog za majhne zemljevide (ustvarjeno, ne urejaj ročno) |
| `routes.js` | poti prog na zemljevidih, višine, kraji, kje so start, cilj in kraji v vsaki sliki preleta (ustvarjeno z `orodja/routes.py`, ne urejaj ročno) |

Vsi časi, imena na lestvicah, število igralcev, denar (CR) in odstotki so primeri.

## Ogled na računalniku

Stran bere datoteke z `fetch`, zato jo odpri prek lokalnega strežnika (ne z dvoklikom):

```
cd maketa-menija
python3 -m http.server 8000
```

in odpri <http://localhost:8000>. Potrebuje internet za three.js in pisavo Roboto.

Za ponovno objavo kot Artifact:

- objavi vsebino `index.html` brez vrstic `<!doctype>`, `<html>`, `<head>` in `<body>` (te doda objava sama),
- ostale datoteke objavi kot dodatne datoteke z enakimi potmi.

## Orodja za ponovni zajem (`orodja/`)

Skripte, s katerimi so bili zajeti avti, proge in posnetki. Potrebujejo kopijo igre v `maketa-menija/game_main/`:

```
mkdir -p maketa-menija/game_main
git archive origin/main | tar -x -C maketa-menija/game_main
cd maketa-menija/orodja
node cars3d.mjs                                  # avti -> ../assets/cars/*.json
node carimgs.mjs && python3 menuimg.py           # avti v vseh barvah, slike gumbov in načinov (policijski avto: policebar.js) -> ../assets/cars/img/, ../assets/menu/
node bgvideo.mjs '[["jezero",7],["gora",7]]' 1.25 14   # posnetki -> ../assets/video/
node dio2.mjs proge.json                         # makete prog, suhe in v dežju -> raw/tracks/w_*.png (proge.json: [[id, ime, nastavitve], …])
python3 mkwebp.py                                # raw/tracks -> ../assets/tracks/<proga>.webp in <proga>-rain.webp
node dio2.mjs proge_igra.json                    # makete prog, ki so v igri od vključitve menija (tudi `pikesg`, makadam) (isti izris za vse: soil 38, rot 0.45, el 44, fitW 1.06, fitH 0.9) -> raw/tracks/ (proge z lenimi podatki okolice, js/data/<tema>.js: orodje jih pred posnetkom naloži z NaloziPodatke.nalozi)
python3 mkwebp.py ../../assets/tracks bathurst beartooth …   # samo naštete proge, v mapo igre (assets/tracks/ v korenu repozitorija; nova proga: dodaj vrstico v proge_igra.json)
node gen_tracks2.js raw/tracks.js                # obrisi prog (nato v outlines.js)
node check.mjs                                   # vsi zasloni v vseh stanjih -> shots/
node flow.mjs                                    # odigra današnjo dirko, vse tri načine, izbiro avta in vremena, uvod pred dirko, vse štiri načine kariere in multiplayer -> shots/
```

Maketa sveta, ki ima teren le ob cesti (koridor): kar ostane odprto, pokrije podlaga v barvi `fillCol` (v vrstici `proge_igra.json`); daljni pogled, ki brez kamere stoji na svojem mestu v tančici, skrije `hide` z imeni njegovih mrež (Hakone: `["hkFar", "hkFuji"]`, podlaga v barvi gozda).

Polje `pre` v vrstici `proge_igra.json` je skripta iz kopije igre, ki jo orodje naloži, preden zgradi svet: za to, kar riše samo maketa (Zürich: `tools/zurich/zurich-maketa.js`, obrisi hiš iz OSM dlje od 140 m od proge, znotraj kroga; naredi jo `tools/zurich/maketa.py`, igra je ne naloži).

Zemljevidi prog potrebujejo igro z Vršičem v `maketa-menija/game_vrsic/` in ffmpeg z VP9 (paket `imageio-ffmpeg`):

```
mkdir -p maketa-menija/game_vrsic
git archive origin/ccr-461bd7ea-r4na44 | tar -x -C maketa-menija/game_vrsic
pip install imageio-ffmpeg
cd maketa-menija/orodja
node routemap.mjs maps.json                      # zemljevidi od zgoraj, suhi in v dežju -> raw/maps/ (maps.json: [[proga, "top", ime, nastavitve], …])
node flyover.mjs flyovers.json                   # posnetki preleta -> raw/maps/fly-<proga>.webm (samo nekatere: node flyover.mjs flyovers.json vrsic,gora)
                                                 # sličice riše več brskalnikov hkrati (PARALLEL=4), ustavljen zagon nadaljuje; kakovost CRF=44
python3 routes.py                                # raw/maps -> ../assets/maps/ in ../routes.js
```

V `flyovers.json` so za vsako progo prava višina starta in cilja (`alt`, za strmino poti), največja velikost posnetka (`kbps`: prave proge 450 kbit/s, to je ~56 KB na sekundo preleta) in kraji ob poti (ime in metri od starta). Hitrost pike (`speed`, m/s), kamera (`up` višina nad piko, `back` razdalja za njo, `ahead` kam gleda pred njo, `fov` zorni kot), velikost pike (`dot`, polmer sija kot delež višine slike: enaka na vsaki sličici, ne glede na razdaljo), megla (`fogD`: kot za kamero tako daleč od cilja, od 1,35 do 5,5 `fogD`) in posajena okolica (`plantR`) so za vse proge enaki: `kamera.json` (isto hitrost ima `RUN` v `js/menu.js`); vrstica jih **ne sme** nastaviti sama (`preleti.mjs` jo zavrne); `loop` (privzeto `true`) je prelet kot zanka: enakomerna hitrost in ista kamera od prve do zadnje sličice, krožna proga načrtovana krožno čez štart (smer kamere, glajenje in višina kamere nad tlemi se nadaljujejo čez štartno črto, krog traja celo število sličic), `trail` (m, privzeto 1500) dolžina poti za piko; `"loop": false` nariše prelet po starem (`ease` 0,12 pospeševanje in upočasnjevanje, `end` 2,4 s dvig nad cilj); `season` je letni čas sveta (Vršič: `autumn`), `start` (sekunde, s `startK` delež odmika, privzeto 0,75) pa začetek od bliže: kamera je prvih `start` sekund bliže piki (razdalja, višina in pogled naprej pomnoženi z istim deležem, zato pika ostane na svojem mestu v sliki) in se mehko odmakne na običajno mesto (samo za poskuse; proge v meniju ga ne uporabljajo, ukaz `preleti.mjs` ga zavrne). Prelet nariše igra sama (`drone_page.js` `flyInit`, `flyFrame` v strani igre, kot let s helikopterjem): svet proge, okoli njega resnična pokrajina iz `raw/geo/<proga>-far.json` in `-far-lc.png` (`geo_far.py`, `geo_lc.py`, glej spodaj), posajena po `heli.json` (`plantO`); brez njiju ostanejo izmišljeni griči okoli traku. Sličica na hitro: `PREVIEW=1 AT=150,450 node flyover.mjs flyovers.json medvode` -> `prev/fly_medvode_<sličica>.jpg`. Samo preleti znova (zemljevid, kraji in višine ostanejo): `node flyover.mjs flyovers.json <ids>`, nato `python3 routes.py raw/site <ids> --fly` (v `raw/site/` kopija `js/routes.js`; nove `raw/site/assets/maps/fly-<id>.webm|webp` in `raw/site/routes.js` kopiraj v igro). Sličice ostanejo v `raw/maps/fly-<proga>/` (JPEG in podatki vsake): ponovni zagon jih ne riše znova, samo sestavi posnetek (druga velikost brez novega izrisa); za nov izris mapo izbriši. Posnetek je VP9 v dveh prehodih (`-crf 44 -b:v <kbps>k`, `-cpu-used 1 -lag-in-frames 25 -auto-alt-ref 6 -arnr-maxframes 7 -arnr-strength 5`); sestavi ga iz sličic, ne iz končanega posnetka (prekodiran je pri isti velikosti slabši: Medvode SSIM 0,735 namesto 0,748). Pikes Peak: `plantO.borrowKinds` v `heli.json` so vrste dreves v svetu Nürburga, imenovane po številu oglišč drevesa, in se spremenijo, ko se ta svet spremeni (`EXPORT=1 node heli.mjs nring` izpiše sedanje v `raw/geo/kinds-nring.json`): 10. 11. 2026 sta to iglavca 26 in 12 (prejšnjih 66 in 120 igra nima več). Vrste, ki je ni več, orodje ne posadi in to izpiše (`console: plantLand: borrowed kind …`): takrat zamenjaj številke.

Pot po Zemlji (globus) in prava pokrajina okoli prog pri letu s helikopterjem potrebujeta Python s paketi za zemljevide:

```
pip install numpy scipy pillow rasterio shapely pyshp
cd maketa-menija/orodja
python3 geo_data.py                              # odprti podatki: Natural Earth in NASA Blue Marble -> raw/geo/
node geo_tracks.mjs                              # sredinske črte prog iz igre -> raw/geo/<proga>-track.json
python3 geo_match.py                             # kje je vsaka prava proga: ujemanje višin ceste s pravimi -> raw/geo/match.json
python3 geo_monaco.py                            # La Condamine (Monako): po pristanišču in znanih točkah
python3 geo_fit.py jezero riviera                # izmišljeni progi: Riviera na ravno obalo, Jezero Ring na suho ravnino
python3 geo_places.py                            # vse proge na Zemlji (prave, skrajšane, izmišljene) -> raw/geo/places.json
python3 geo_build.py ..                          # Zemlja, regije, okolica prog, obrisi in imena držav -> ../assets/geo/ in ../geo.js
python3 geo_far.py                               # pokrajina okoli sveta igre za let s helikopterjem -> raw/geo/<proga>-far.json in .webp
```

Višine (Terrain Tiles, javno na AWS Open Data) in pokrovnost tal (ESA WorldCover) skripte berejo z interneta po potrebi in jih shranijo v `raw/geo/`. Barve pokrajine in letni čas (jesen in prvi sneg na Vršiču) so v `geo_paint.py`.

Let s helikopterjem nariše igra sama (`drone_page.js` v strani igre, v navideznem času, sličico za sličico):

```
cd maketa-menija/orodja
EXPORT=1 node heli.mjs nring                     # enkrat: drevesa z Eifla za proge, ki svojih nimajo -> raw/geo/kinds-nring.json
PREVIEW=1 AT=0,9,20,29 node heli.mjs vrsic       # hiter pregled nekaj trenutkov leta -> prev/heli_vrsic_<s>.jpg
node heli.mjs                                    # vse proge z letom (ali node heli.mjs vrsic,spa) -> raw/heli/<proga>/f_*.jpg, raw/maps/heli-<proga>.webm
                                                 # ena proga traja 30–60 minut, ustavljen zagon nadaljuje; vse: ./render_all.sh
python3 intro_data.py                            # kraji nad letom, vrhovi, države -> ../intro-data.js in ../assets/maps/heli-<proga>.json
python3 intro_assets.py                          # leti in glasba -> ../assets/maps/heli-<proga>.webm in .webp, ../assets/music/*.mp3
node ixclock.mjs veteran,vrsic,trial             # uvod v meniju po korakih ure (globus natančno) -> shots_ixc/ (W, H: zaslon; LAST: prejšnja proga)
node jrec.mjs veteran,vrsic,trial 46             # posnetek zaslona uvoda z glasbo, sličica za sličico -> rec/vrsic.mp4
```

V `drones.json` je za vsako progo način (`traffic`: dirka v prometu na Vršiču, `demo`: igrini dirkači) in dodatni promet (`extra`). V `heli.json` so nastavitve leta za posamezno progo (`default` velja za vse): drevesa in hiše okoli sveta igre (`plantO`), morje do obzorja (`sea`; pod hišami sveta igre, ki stojijo nad njegovim morjem, je kopno, razen s `seaHouses: false`, kjer so nad vodo samo ladje, mostovi in obale: Montréal), barve na robu (`edgeTint`, `feather`: širina pasu, v katerem dorisana pokrajina prevzame barve tal igre), `ownFar: false` izpusti igrino lastno grobo daljno pokrajino (plošča, veliko širša od proge; na njenem mestu je resnična pokrajina orodja: Livorno, kjer so bile med njo in bližnjimi tlemi luknje do morja). `seaReal: true` je za svet, kjer ravna vodna ploskev leži pod vsem mestom (London): voda je samo tam, kjer je v resnici, drugje je nad njo pokrajina orodja. Tla velikih mest v daljavi so bolj siva in manj rožnata (`CITY` v `geo_paint.py`: London, Zürich). Hiš in dreves orodje ne sadi pod gladino morja (tla obalnega sveta tečejo naprej pod morsko ploskvijo). Kraji, označeni nad letom, so v `landmarks.json` (ime, podnapis in mesto: metri od starta, koordinate ali sredina ovinka).

Glasbo izračuna sintetizator v Pythonu (brez posnetih zvokov):

```
pip install numpy scipy numba imageio-ffmpeg
cd maketa-menija/orodja
python3 glasba/slovenia.py                       # skladba za Slovenijo -> glasba/out/slovenia.wav (vsaka država ima svojo skripto)
python3 glasba/rotor.py                          # rotor helikopterja -> glasba/out/rotor.wav
python3 glasba/spectro.py glasba/out/slovenia.wav glasba/out/slovenia.png   # spektrogram za pregled
python3 intro_assets.py                          # -> ../assets/music/*.mp3
```

Vse skladbe imajo enako zgradbo (`glasba/synth.py`): uvod pod globusom, vrhunec pri 20,0 s (ko se helikopter zravna), pristanek pri 48,2 s (konec leta, luči) in 2,5 s odzvena.

Uporabljajo Playwright s Chromiumom (kot testi igre). Mape `game_main/`, `game_vrsic/` in `orodja/raw/` niso v repozitoriju.

## Preleti v meniju: en ukaz

Kamera 1 v meniju je zemljevid od zgoraj s točko, ki teče (`top-`, `wide-`, `isle-`, `js/routes.js`), kamera 2 posnetek preleta (`fly-<id>.webm|webp`). (V opisu makete zgoraj sta oštevilčeni obratno: 1 = Flyover, 2 = Map.) Obe za vse proge na izbiri proge naredi `orodja/preleti.mjs`, ki dela neposredno z igro v tem repozitoriju:

```
cd maketa-menija/orodja
node preleti.mjs --kaj          # samo našteje, kaj manjka ali odstopa in koliko bo trajalo
node preleti.mjs                # nariše in da v igro, kar manjka, ima drugo kamero ali kaže staro progo
node preleti.mjs --vse          # nov krog: vse proge znova (npr. po novi grafiki)
node preleti.mjs ujarras,monaco # samo te; --samo 1 ali --samo 2: samo ena kamera; --znova: tudi, če so v redu
node preleti.mjs --popis        # samo tabela v docs/preleti-menija.md
node preleti.mjs --teren ujarras # samo okolica (višine in raba tal), brez risanja
node preleti.mjs --vse --teren  # okolica vseh prog, kroga ne začne
```

Zemljevid ali video je star, ko se dolžina proge ali potek ceste od igre razlikuje za več kot 30 m. Z zemljevidom se obnovi njegova lega na krogli (`python3 intro_data.py <igra> <ids> --top`: samo `top.fit` v `js/intro-data.js`). Manjkajoče pakete za Python (`numpy`, `scipy`, `pillow`, `rasterio`) si namesti sam; potrebuje še `ffmpeg` in Playwright s Chromiumom. S spleta bere višine (`s3.amazonaws.com`), rabo tal (`esa-worldcover.s3.eu-central-1.amazonaws.com`), obale (`naturalearth.s3.amazonaws.com`) in pakete s PyPI; če jih okolje ne dovoli, ustavi pri okolici. `--hkrati N`: koliko prog dela hkrati (privzeto 2).

Meglica oblačnega gozda (`cloudMist` v `js/render.js`: tapini, ella, ujarras, chamarel) se v preletu ne riše: narejena je za kamero tik za avtom, od zgoraj se njene tri plasti seštejejo v siva tla. Enako morje oblakov in dimka pri Pikes Peaku (`pkCloudSea`, `pkHaze` v `js/world-pikes.js`): igra ju položi samo v kvadrat okoli 400 m tja, kamor gleda kamera za avtom, zato so se od zgoraj videle bele plošče z ravnimi robovi. Enako višinska meglica (`js/render-megla.js`, `def.megla`: Killar, Spa): umerjena je za oko za avtom, z višine preleta pa je je za kilometre in vsa dežela posivi, zato jo prelet izpusti, kakor jo igra sama izpusti pozimi. (Za primerjavo vse troje pusti `"mist": true` v nastavitvah posnetka.)

Letni čas: proge severa (`defSeason: 'winter'`: Kågeröd, Silkeborg, Koli) igra odpre pozimi, slike, zemljevidi in preleti menija pa so poletni, ker jih meni pozimi sam pobeli (`docs/dez-sneg.md`). Zato `flyover.mjs` vklopi stikalo igre `tdgp-nosever`. Koli je zasnežen tudi tako, ker je tak njegov svet, zato mu `geo_far.py` (`WHITE`) pobeli tudi pokrajino okoli sveta, jezera so zaledenela; Vršič ima svojo jesen (`season` v `flyovers.json`).

Tla in gozd, kot ju vidi šele pogled od zgoraj: (1) Okolica se pod svetom igre izreže samo tam, kjer igra v resnici nariše tla (vzorec na 4 m, `worldCover`); kjer jih nima (pod hišo, pod prosojno senčno ploskvijo, v razpoki med ploskvami), se vidi okolica, prej pa je skozi luknjo sijalo svetlo ozadje (Santo Antão; koliko hektarov takih lukenj ima svet, pove `holes` v dnevniku). (2) Igra dlje od ceste riše drevesa redkeje (iz avta se to ne vidi), zato je bil pred gozdom okolice bled pas. `plantLand` prešteje drevesa igre v 40-metrskih pasovih; kjer jih je pod 60 % gostote okolice, bližji pas pa je poln, manjkajoča posadi zraven njih (`thin` in `filled` v dnevniku). Jase, hiše in poti ostanejo proste.

Igra nekaj stvari (oblaki v bližini, luči, kaj je predaleč) izbere po kameri **prejšnje** sličice. Zato `flyover.mjs` vsako sličico, ki ne sledi prejšnji (prva v delu videa, prva po prekinitvi, vsaka pri `PREVIEW`), najprej nariše enkrat v prazno; brez tega se je del videa začel z utripom napačnih stvari.

Drevesa, grmi in hiše, ki jih prelet doda okolici, stojijo na tleh, kot so narisana (`drawn` v `drone_page.js`), ne na računski višini igre (`groundH`): ta daleč od ceste ponekod ne velja (Tianmen: gozd je lebdel 400–600 m nad dolino). Navaden kvader v svetu igre (hiša, zid) ni vrsta drevesa. V dnevniku (`raw/log/`, vrstica »part 0 ready«) pove `low`, koliko stvari je zato drugje, `lowBy` za največ koliko metrov, `boxes` število izpuščenih kvadrov, `raised` in `raisedBy` pa, na koliko sličicah in za največ koliko metrov se je kamera dvignila, ker bi bil sicer hrib v njeni poti.

Prekinjen ukaz se požene znova in nadaljuje, kjer je ostal (narejene sličice, zemljevidi in teren ostanejo v `raw/`). `raw/` ni v gitu, zato med dolgim krogom sproti shranjuj (npr. na 10 prog: commit vsega spremenjenega in push na svojo vejo): tudi v novem okolju `--vse` nadaljuje pri progah, ki jih v `posneto.json` še ni v tem krogu. Podatki: `kamera.json` (ena kamera za vse), `flyovers.json` (kraji, velikost posnetka), `maps.json` in `isle.json` (izreza zemljevida), `lege.json` (kje na Zemlji leži proga; izmerjeno iz višin in risbe v datoteki proge), `posneto.json` (s čim je kaj posneto, čas in velikost na progo; `prej` je stanje pred 26. 12. 2026). Zamrznjenih testnih prog (`tests/testne-proge.test.js`) ukaz ne da v igro brez `--zamrznjene <ids>` (samo po izrecni prošnji uporabnika). Posebnosti naslikanega kopna so v `wide_map.py`: `COLOUR` (barva razreda tal po satelitski sliki, kjer je trava v resnici rjava: Dadès), `WATER_RGB` in `QUAY` (London, Zürich: reka in jezero v igri segata čez rob otoka), `WATER_OUT`.

## Dokončanje prave proge (zemljevid, prelet, uvod)

Prava proga je dokončana, ko ima vse, kar imajo Vršič, Pikes Peak, Ouninpohja, Štajerska, Suzuka, Spa in Nürburg: pot v `js/routes.js`, podatke uvoda v `js/intro-data.js` in `js/geo.js`, `wideMaps` in `routeMaps` v `js/menu-data.js`, datoteke `assets/maps/{top,wide,isle}-<id>[-rain].webp`, `fly-<id>.webm|webp`, `heli-<id>.webm|webp|json`, pokrajino `assets/geo/l2-<id>*`, `l3-<id>*` (in `l1-<regija>`), glasbo države v `assets/music/` in opis v `docs/proge/<id>.md`. Orodja delajo z igro v `maketa-menija/game_main/` (`git archive HEAD | tar -x -C maketa-menija/game_main`) in z vmesno mapo `orodja/raw/site/` (vanjo se kopirajo `js/routes.js`, `js/intro-data.js`; orodja pišejo vanjo, nato se izhod prenese v igro). Z naštetimi progami (`<ids>`, npr. `medvode,baldy`) orodja na novo naredijo samo te, druge ostanejo, kot so.

**Vse iz korakov 1, 2, 5, 6, 7 in 8 za meni naredi en ukaz**, `node preleti.mjs <ids>` (spodaj, »Preleti v meniju: en ukaz«); posamezni koraki so opisani za popravke in za uvod.

1. `node geo_tracks.mjs <ids>`: sredinske črte iz igre (brez brskalnika, 1 s).
2. Lega na Zemlji: gorske ceste po višinah (`GUESS` v `geo_match.py`: približni štart in polmer iskanja, nato `python3 geo_match.py <ids>`), ravne proge in mesta po cestah iz OpenStreetMap (Overture, `GUESS` v `geo_roads.py`, `python3 geo_roads.py <ids>`). Preveri z `python3 geo_roads.py <ids> --check` (povprečni odmik od cest; dober je do ~2 m). Del proge, ki ga v Overture ni (npr. steza skozi park), se iz ocene izpusti s `SKIP` v `geo_roads.py`. Vzporedni zagoni pišejo isti `raw/geo/match.json`: zaganjaj zaporedno.
3. `CFG` (kraj štarta in cilja, država, regija `l1`) in po potrebi nova regija v `L1` v `geo_places.py`, nato `python3 geo_places.py`. Za stare proge je `raw/geo/match.json` mogoče napolniti iz `js/geo.js` (polja `lat0`, `lon0`, `rot`, `offset`).
4. `python3 geo_build.py raw/site l1,tracks,vectors <ids>` (z listo prog nariše samo regije, ki jih še ni; `raw/geo/geo.json` napolni iz `js/geo.js`), nato kopiraj `raw/site/geo.js` v `js/geo.js` in nove `raw/site/assets/geo/*` v `assets/geo/`.
5. `python3 geo_far.py <ids>`: pokrajina okoli sveta igre za let s helikopterjem, nato `python3 geo_lc.py <ids>`: pokrovnost tal nad njo (`raw/geo/<id>-far-lc.png`), po kateri `heli.mjs` okolico posadi z drevesi, grmi in hišami igre (brez nje ostane gola tekstura). Suho poletje (trava slamnata, ne zelena): `SEASON` v `geo_paint.py` (`'dry'`).
6. Vrstice v `maps.json` in `isle.json` (ceste 824 × 620, dirkališča 1100 × 830 s `pad: 1.0`), `GAME=../game_main node routemap.mjs maps.json <ids>` in `... isle.json <ids>` (kulise, ki so veliko širše od proge, npr. oddaljeni hribi ali morje do obzorja, se izpustijo). Mesto ob morju, katerega tla se nadaljujejo pod morjem kot dno (Newcastle): morje ostane (`KEEP_SEA` v `routemap_page.js`), `wide_map.py` ga odstrani (`WATER_OUT`), da se vidi naslikano morje; zemljevid od zgoraj brez izmišljenega kopna (`skirt: false`). Svet igre, ki pokrije cel izsek (Chapman): otok je le pas ob cesti (`STRIP_M` v `wide_map.py`). Jezero ali reka, ki je del zemljevida (Toronto, Montréal), ostane z `keepWide` v vrstici (`true` ali imena ravnin, npr. `["mtWater"]`; enako v `flyovers.json`), v `wide_map.py` pa proga dobi `WATER_OUT` (zunaj otoka naslikana voda) in tanek rob `RING_PX` (ozki otoki med vodo).
7. `python3 routes.py raw/site <ids>` in `python3 intro_data.py raw/site <ids>`, kopiraj `raw/site/routes.js`, `raw/site/intro-data.js` v `js/` in `raw/site/assets/maps/top-<id>*` v `assets/maps/`; `wideMaps` (300 za 824, 240 za 1100) in `routeMaps` (ceste: `start`, `finish`, `alt` [štart, cilj]; dirkališča: `base`, višina štarta) v `js/menu-data.js`; `python3 wide_map.py <ids> --write` in `python3 wide_detail.py <ids> --write`. Proga, ki je uvod še nima na globusu (brez vnosa v `js/geo.js`; Bâlea, Bathurst, Livorno): korak 4 izpusti, `wide_map.py` vzame prileganje zemljevida iz `geo_lib.top_fit` in lego sveta iz `raw/geo/places.json` (korak 3). Proga brez leta s helikopterjem mora biti v `NO_FLIGHT` v `intro_data.py` (`flight: false` v `js/intro-data.js`): proga s potjo v `js/routes.js` in brez tega vnosa bi v meniju iskala posnetek `heli-<id>`, ki ga ni. `intro_data.py <site> <ids>` druge vnose pusti, kot so (tudi prog, ki jih tukaj ni v `raw/geo/places.json`).
8. Prelet (po koraku 5: resnična okolica `geo_far.py` in `geo_lc.py`): vrstica v `flyovers.json` (hitrost, kamera in megla so skupni, `kamera.json`; `places` z angleškimi imeni iz `R.places` v `routes.js`; `kbps`), `GAME=../game_main node flyover.mjs flyovers.json <ids>`, nato `python3 routes.py raw/site <ids> --fly` (v `routes.js` doda samo prelet, prenese `fly-<id>.webm|webp`). Ob morju `heli.json` (`sea`, po potrebi `seaHouses`, `ownFar`; velja tudi za prelet); najprej sličice (`PREVIEW=1 AT=…`), ker napake v dorisani okolici (kopno v vodi, luknje ob robu sveta) pokaže šele pogled od zgoraj.
9. Let s helikopterjem: kraji v `landmarks.json` (samo zemljepisna imena), vrstica v `drones.json` (`{"mode": "demo", "warm": 2, "kbps": …, "shots": []}`), po potrebi `heli.json` (`sea: true` ob morju), `EXPORT=1 node heli.mjs nring` enkrat, nato `GAME=../game_main node heli.mjs <ids>`, `python3 intro_data.py raw/site <ids>` in `python3 intro_assets.py raw/site` (kopiraj `heli-<id>.*` in glasbo v igro).
10. Glasba nove države: `glasba/<država>.py` po vzoru drugih (`glasba/synth.py`), `MUSIC` v `intro_data.py`.
11. `node tools/stamp.js --check`, testi (`npm run test:related`, `node tests/browser/menu.test.mjs`, `menu-2.test.mjs`, `menu-3.test.mjs`).

## Viri podatkov

- Zemlja: NASA Blue Marble (javna domena).
- Pokrovnost tal (gozd, travniki, polja, kraji, skale, voda): ESA WorldCover 10 m 2021, © ESA WorldCover project, vsebuje spremenjene podatke Copernicus Sentinel (2021), licenca CC BY 4.0.
- Višine: Terrain Tiles (Mapzen), narejene iz SRTM in 3DEP (NASA, USGS), GMTED2010 in ETOPO1 (javna domena), EU-DEM (Copernicus, financira EU) in DGM Österreich (© offene Daten Österreichs, CC BY 4.0).
- Obrisi in imena držav: Natural Earth (javna domena).
- Navedba virov je na globusu spodaj levo (*NASA · © ESA WorldCover 2021, Copernicus · EU-DEM, USGS · Natural Earth*) in v celoti v *Settings → Credits*, kot zahtevata licenci CC BY.
- Glasba in zvok rotorja: izvirno, izračunano s programom v `orodja/glasba/` (brez vzorcev, brez tuje glasbe).

## Pravne opombe

Igra bo naprodaj, zato maketa ne uporablja ničesar, kar bi bilo lahko pravno sporno:

- Ni podatkov ali slik iz Google Maps / Google Earth. Vse slike Zemlje in pokrajine so iz zgoraj navedenih odprtih virov ali iz igre same.
- Ni imen blagovnih znamk in oseb. Proge imajo splošna imena (*Mie*, *Ardennes*, *Eifel*, *La Condamine*, *Styria*, *Colorado*). Imena krajev nad letom s helikopterjem so samo zemljepisna ali opisna.
- Igra sama ima pri nekaterih dirkališčih imena ovinkov, ki so blagovne znamke ali imena oseb. Maketa jih kaže z opisnimi imeni (spremenjeno v `orodja/routes.py`, `NEUTRAL`):
  - Mie: *Dunlop* → *Uphill Left*, *Casio Triangle* → *Last Chicane*,
  - La Condamine: *Fairmont Hairpin* → *Grand Hairpin*, *La Rascasse* → *Harbour Corner*, *Mirabeau* → *Downhill Right*, *Massenet* → *Long Left*,
  - Ardennes: *Speaker's Corner* → *Short Left*,
  - Eifel: ovinek, imenovan po osebi → *Fast Esses*,
  - Colorado: *Hansen's Corner* → *Reservoir Bend*,
  - Ouninpohja: *Amazon* → *Fast Crest*, ovinek, imenovan po osebi → *Farm Bend*.
  
  V igri so ta imena zamenjana z enakimi opisnimi imeni (Mie, Ardennes, Eifel, Colorado; *Speaker's Corner* in *Hansen's Corner* 8. 11. 2026, #526, tam tudi imena dirkališč na tablah Nürburga in Spa ter ime prireditve na Pikes Peaku). Ostala so samo na Monte Carlu (testna proga) in na Ouninpohji (gre v test po odločitvi uporabnika 8. 11. 2026), ki ju pred objavo izbrišemo.
- Besedila so napisana na novo (nič ni prepisano).
- Zastave držav so narisane preprosto; slovenska ima poenostavljen grb (zastava kot simbol države je dovoljena, grb je stiliziran).
- Glasba je izvirna (glej zgoraj).
