# Ekstremno vreme po državah: pregled raziskave

Zbir devetih skupin (`1-…md` do `9-…md` v tej mapi) za odločitev V3 (#1343): kjer snega v resnici ni, zime v meniju ni; namesto nje ima država svoje ekstremno vreme. Samo raziskava, brez kode. Stanje 3. 12. 2026; prag za zimo in Sa Calobra odločena 4. 12. (spodaj).

- **Obseg**: vseh 36 prog z oceno »ne« (27) ali »redko« (9) iz popisa 2. 12. (`docs/dez-sneg.md`, #1343). Nobena ne manjka.
- **Izid**: ocena iz popisa se potrdi pri vseh 36. Edini popravek besedila: Aguascalientes »izjemoma (12. 12. 1997)«, za igro ostane »ne«.
- **Kaj sledi**: zastavico `noWinter` in ime v `extreme` (mehanizem v #1376, `docs/tropi-brez-zime.md`) dobi **30 prog** (27 »ne« in Pembrey, Livorno, Sa Calobra); 29. 12. 2026 jo ima vseh 30: 21 s potrjeno številko, 9 po uporabnikovi odločitvi brez nje (`docs/tropi-brez-zime.md`). Videz ekstremnega vremena: 2–3 možnosti s slikami in »ok«, nato koda.
- **Fizika**: vsi predlogi so videz in obstoječi dežni ali zimski oprijem. Bočni veter, pesek na asfaltu in luže z novim oprijemom bi bili sprememba fizike vožnje: samo z odločitvijo (izjema »Dež in sneg«).

## Odločitev 4. 12. 2026 (Matej)

- **(A) Sa Calobra brez zime**; njeno ekstremno vreme je **»gota freda«** (jesenski naliv, DANA).
- **(B) Prag za zimo** (možnost B spodaj): zima ostane samo tam, kjer viri potrjujejo **sneg na sami cesti**. Od 9 prog »redko« jo obdrži 6, 3 jo izgubijo.
- Skupaj: **zima ven na 30 progah** (27 »ne« + Pembrey, Livorno, Sa Calobra), **zima ostane na 6**. Podatki prog (zima da/ne): popis v `docs/dez-sneg.md` (#1343).

| Proga | Zima | Vir za sneg na progi (podrobno v skupini) |
|---|---|---|
| Kildare, Irska | ostane | Met Éireann, Casement 1991–2020: 3,4 dni snežne odeje na leto (CC BY 4.0); skupina 9 |
| Bathurst, Avstralija | ostane | sneg obležal v mestu julija 2015 in avgusta 2020, julij 1900 več kot 60 cm (viri [17]–[19]); skupina 7 |
| Rio do Rastro, Brazilija | ostane | prometna policija cesto SC-390 zapira zaradi snega in ledu (zadnjič 2025; novice, samo dejstva); skupina 8 |
| Cusco, Peru | ostane | sneg v mestu in vseh 13 provincah 7.–8. 5. 2023 (Andina, SENAMHI); skupina 8 |
| Ghoufi, Alžirija | ostane | sneg in pozeba v Aurèsu pozimi običajna, v kanjonu redek in kratek (Britannica, Wikipedija CC BY-SA 4.0, ENTV); skupina 3 |
| Mã Pí Lèng, Vietnam | ostane | sneg na planoti Đồng Văn 15. 12. 2013 in januarja 2014 (vietnamska tiskovna agencija, samo dejstva); skupina 1 |
| Sa Calobra, Španija | **ven** (odločitev A) | AEMET: Palma 0,1 dni snega na mesec v jan. in feb.; odeja na cesti manj kot 1 dan na leto; skupina 9 |
| Pembrey, Wales | **ven** | Met Office: obala JZ Walesa med najmanj snežnimi v VB, ocena 0–2 dni odeje (OGL v3.0); skupina 9 |
| Livorno, Italija | **ven** | Pisa San Giusto 0,25 cm snega na leto (2001–2012), obala manj kot 1 dan sneženja (LaMMA, Regione Toscana: licenca »preveri«); skupina 9 |

Številke z oznako »preveri« v skupinah ostanejo za potrditev pred kodo (spodaj, »Pred kodo«); odločitev nanje ne čaka, ker je narejena po vrsti vira (sneg na cesti da ali ne), ne po številki.

## 27 prog z oceno »ne«: zima ven

| Proga | Skupina | Ekstremno vreme (prvi predlog) | Drugi predlog |
|---|---|---|---|
| Sepang, Malezija | 1 | sumatrski nalet (ime potrjeno 2. 12.) | medmonsunska popoldanska nevihta |
| Buriram, Tajska | 1 | poletna nevihta s točo | tropska depresija v monsunu |
| Lombok, Indonezija | 2 | monsunski naliv | suhi vzhodni monsunski veter |
| Batangas, Filipini | 2 | tajfun | okrepljeni jugozahodni monsun |
| Ella, Šrilanka | 2 | severovzhodni monsun z meglo | suhi fenski veter z gora |
| Sakhir, Bahrajn | 3 | šamal s prašno meglico | redka zimska nevihta |
| Lusail, Katar | 3 | peščeni vihar ob šamalu | jesenski naliv |
| El Jem, Tunizija | 3 | jugo iz Sahare (vroč, prašen) | jesenski naliv z nevihto |
| Ngorongoro, Tanzanija | 4 | megla čez rob kraterja | naliv dolgega deževja |
| Mombasa, Kenija | 4 | naliv dolgega deževja | južni veter kusi |
| Kanaba, Uganda | 4 | nevihta s točo in plazovi | jutranja megla |
| Chapman's Peak, Južna Afrika | 5 | zimski viharni hladni front | poletni jugovzhodnik |
| Luanda, Angola | 5 | tropski naliv s poplavo ulic | cacimbo (megla, pršenje) |
| Isalo, Madagaskar | 5 | poletna nevihta z rdečim blatom | ostanek ciklona |
| Chamarel, Mavricij | 5 | tropski ciklon | hudourniški naliv |
| Ujarrás, Kostarika | 6 | karibski temporal | toča z nevihto |
| Portobelo, Panama | 6 | tropski naliv s poplavo | – |
| Quezaltepeque, Salvador | 6 | temporal (večdnevni dež) | tropska nevihta |
| Aguascalientes, Mehika | 6 | poletna nevihta s točo | suha prašna vetrovnica |
| Canaries, Sveta Lucija | 6 | orkan ali tropska nevihta | saharski prah (meglica) |
| Tapini, Papua Nova Gvineja | 7 | monsunski naliv z meglo | plaz in blato |
| Savusavu, Fidži | 7 | tropski ciklon | – |
| Koror, Palau | 7 | tropska ploha | tajfun (redek) |
| Vaoala, Samoa | 7 | tropski ciklon | deževna doba s plohami |
| Santo Antão, Zelenortski otoki | 8 | suha meglica s saharskim prahom | tropski naliv in hudourniki |
| Porto Moniz, Portugalska | 8 | atlantski vihar z valovi | naliv s podori kamenja |
| Termas de Río Hondo, Argentina | 8 | prašni vihar | poletna nevihta s točo |

Chapman's Peak je že zdaj brez snega (`noSnow`: zima zelena in deževna); odprto je samo, ali vihar to zimo nadomesti ali pride poleg nje.

## 9 prog z oceno »redko«: odločeno 4. 12. (prag B)

Številko o snežni odeji ima samo Kildare. Pri drugih osmih viri dajo le opis (dogodki, zapore cest), zato strog prag v dnevih brez dodatnega pravila ne odloči. Stolpec »Predlog skupine« je iz datotek skupin; skupine niso uporabile istega merila.

| Proga | Skupina | Višina proge | Sneg po virih | Predlog skupine | Ekstremno vreme |
|---|---|---|---|---|---|
| Kildare, Irska | 9 | ~90 m | 3,4 dni snežne odeje na leto (1991–2020) | zima ostane | atlantski vihar; megla s poledico |
| Bathurst, Avstralija | 7 | ~670–860 m | ne vsako leto (2015, 2020); slana pogosta | zima ostane (mraz, slana) | huda nevihta s točo |
| Rio do Rastro, Brazilija | 8 | 1.097–1.421 m | ne vsako leto; zapore ceste zaradi snega in ledu, večinoma na planoti | zima ostane | nenadna gosta megla; poledica |
| Cusco, Peru | 8 | 3.531–3.592 m | v mestu nenavaden (maj 2023) | zima ostane | nevihta s točo |
| Ghoufi, Alžirija | 3 | ~720–800 m | lahek sneg v mrzlih valovih, jan.–mar. | zima ostane izbirna | jesenska nevihta s hudournikom; puščavski veter s prahom |
| Mã Pí Lèng, Vietnam | 1 | ~1.184–1.256 m | nekajkrat v desetletju (2013, 2014); ivje in slana vsako zimo | zima = mrzli val (ivje, megla), ne splošni sneg | spomladanska toča |
| Sa Calobra, Španija | 9 | 679–337 m | manj kot 1 dan odeje na leto; ob sneženju na 500–800 m cesto zgoraj zaprejo | zima ven; odprto: sneg samo na vrhu | jesenski naliv »gota freda« |
| Pembrey, Wales | 9 | ~5 m | ni številke; ocena 0–2 dni odeje na leto | zima ven | atlantski vihar |
| Livorno, Italija | 9 | ob morju | manj kot 1 dan sneženja na leto | zima ven | libeccio z viharnim morjem; jesenski naliv |

Opomba k Sa Calobri: proga v igri teče od 679 m do 337 m (`js/tracks/sacalobra.js`, `alt`), ne do morja; podatek »ob morju ~0« iz skupine 9 velja za obalo pod ciljem. Zgornja polovica proge je v pasu, kjer cesto ob sneženju zapirajo.

## Odprto za stran Odločitve

Vprašanji 1 in 2 sta odločeni 4. 12. (B in A, zgoraj »Odločitev 4. 12.«); možnosti ostanejo zapisane za sled.

1. **Prag za zimo** pri 9 progah »redko« — **odločeno: B** (možnosti; priporočena B):
   - A. Strogo: zima ostane samo z virom za vsaj ~2 dni snežne odeje na leto. Ostane Kildare; drugih 8 zima ven.
   - B. Po virih za sam kraj proge: zima ostane, kjer viri potrjujejo sneg na progi (Kildare, Bathurst, Rio do Rastro, Cusco, Ghoufi, Mã Pí Lèng); ven Pembrey, Livorno in Sa Calobra (ta po vprašanju 2). Ujema se s predlogi skupin.
   - C. Brez praga: vseh 9 obdrži zimo; ekstremno vreme samo za 27 prog »ne«.
2. **Sa Calobra** — **odločeno: A** (možnosti; priporočena A):
   - A. Zima ven, ekstremno vreme »gota freda«.
   - B. Zima ostane kot redka različica: sneg samo na zgornjem delu (nad ~500 m), spodaj mokro. Nova grafika, slike pred »ok«.
   - C. Zima ostane s splošnim snegom kot zdaj (ni po virih).
3. **Mã Pí Lèng**: zima kot mrzli val (ivje, slana, megla, tanek sneg na travi in skalah) namesto splošnega snega?
4. **Chapman's Peak**: zimski vihar nadomesti sedanjo deževno zimo ali pride poleg nje?
5. **Proge, kjer zima ostane**: ali dobijo ekstremno vreme kot dodatno možnost?
6. **Zimski rekordi in medalje** na progah, ki zimo izgubijo (iz #1376): kaj z njimi.
7. **Fizika**: bočni veter (Mombasa, Chapman's Peak, Chamarel, Pembrey), pesek na asfaltu (Sakhir, Lusail) in luže z novim oprijemom (Luanda, Isalo). Predlog raziskave: samo videz.

## Pred kodo

- **»Preveri«**: omrežje sej raziskave (tudi seje 3. 12.) ne dovoli strani meteoroloških služb in Wikipedije; številke so iz izvlečkov iskalnika. Seja z dostopom potrdi označene številke na izvirni strani, preden gredo v igro ali v `README.md`, »Zasluge«. Izid 29. 12. 2026: Wikipedija je dosegljiva, strani meteoroloških služb ne; potrjene številke in 9 nepotrjenih prog so v `docs/tropi-brez-zime.md`.
- **Licence**: jasne so pri Met Éireann (CC BY 4.0), Met Office (OGL v3.0), Svetovni banki (CC BY), NASA (javna last) in Wikipediji (CC BY-SA 4.0). Pri AEMET, Regione Toscana, LaMMA in vladnih straneh Srednje Amerike jih je treba preveriti. Iz novic so vzeta samo dejstva.
- **Imena**: samo imena vremenskih pojavov in zemljepisna imena; brez imen viharjev po osebah.
