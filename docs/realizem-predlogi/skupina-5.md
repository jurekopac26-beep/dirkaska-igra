# Realizem prog: predlogi, skupina 5 od 6

Naročilo: Matej, 4. 12. 2026 (»posodobi vse proge čim bolj podobne realizmu«). Ta datoteka je **samo raziskava**: kode igre ne spreminja in fizike vožnje ne predlaga.

**Proge:**
- vaoala, hiva, mombasa, eljem, sepang, lombok, killar, tuzla, montreal, riohondo, lusail, aguascalientes.
- **london je preskočen** (`pending: true`, zamrznjena).

**Viri in omejitve:**
- **OSM:** za vsako progo sem potegnil izrez OSM prek glavnega API-ja (`api.openstreetmap.org/api/0.6/map?bbox=…`). Štel sem oznake znotraj 60 m od črte proge (`tools/<id>/<id>.json`). Overpass je iz te seje vrnil 403.
- **Wikipedija in Commons:** iz te seje nista dosegljiva. Povezave so iz iskalnika (en.wikipedia.org) in so preverjene samo po izvlečku.
- **Nepreverjeno:** kar nima vira, je označeno *ni preverjeno* in pred izvedbo potrebuje lastno raziskavo.
- **Brez Google Maps, Earth in Street View.**

**Stroški:**
- **malo**: do ~2 h, ali do ~5 klicev risanja in malo oglišč (instancing).
- **srednje**: nov sistem ali model, do ~20 klicev.
- **veliko**: nov paket ali več kot 20 klicev ali več kot 50 tisoč oglišč.

Meja je ~300 klicev risanja in ~900 tisoč oglišč (`tests/golden/perf.json`). Kamera je samo »za avtom« (~60 m ob cesti).

**Že odprto, se ne ponavlja:**
- #1534: zbirka realizma; vsebuje Hivo #1441, El Jem #1442 in Tuzlo #1489.
- #1493: Lombok, boksi iz OSM.
- #1490: Vaoala, 529 hiš iz OSM z instancingom.

---

## vaoala (Vaoala, Samoa)
**Zdaj:**
- Jeklene ograje tam, kjer teren pada; bela prekinjena sredinska črta; rdečkast prah.
- Gost deževni gozd s palmami; ~530 hiš iz OSM s strehami iz valovite pločevine (#1490); 12 potokov.

**Resnična cesta:**
- **Vasi:** fale stoji s pročeljem proti vaški cesti, pred glavno fale je malae (odprta trata). Grobovi so na družinski zemlji, pogosto tik pred hišo ([Architecture of Samoa](https://en.wikipedia.org/wiki/Architecture_of_Samoa), [Satala Cemetery](https://en.wikipedia.org/wiki/Satala_Cemetery)).
- **OSM v izrezu:** 2 cevovoda, 3 prepusti, 7 živih mej in 5 cerkva ([OSM izrez](https://www.openstreetmap.org/#map=16/-13.8789/-171.7665)).
- **Opomba:** začetek črte je 66 m od OSM ceste, zato je pretvorba koordinat morda zamaknjena. Pred delom preveri.

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Družinski grobovi** (beli betonski ali pobeljeni nagrobniki) na trati med cesto in hišo, 1–3 na skupino hiš | Samoanska navada: pokop na družinski zemlji pred hišo ([Architecture of Samoa](https://en.wikipedia.org/wiki/Architecture_of_Samoa)) | malo (instancing) | ne |
| 2 | **Odprte fale** (okrogla streha na stebrih, brez sten) ob nekaterih hišah in **malae** (pokošena trata) pred njimi | Isti vir; zdaj so vse hiše zaprte škatle s pločevino | srednje | ne |
| 3 | **Bele vaške cerkve** na mestih cerkva iz OSM (5 v izrezu) | OSM `amenity=place_of_worship` ([izrez](https://www.openstreetmap.org/#map=16/-13.8789/-171.7665)) | malo | da (Savusavu, Tonga) |
| 4 | **Prepusti in betonski jarki** ob cesti na mestih iz OSM (`culvert` 3×) | OSM izrez; zdaj potoki tečejo pod cesto brez vidnega prepusta | malo | da (Lombok) |
| 5 | **Žive meje** (hibiskus, kroton) ob dvoriščih namesto ograj | OSM `barrier=hedge` 7× v izrezu | malo | ne |

## hiva (Hiva, Uzbekistan)
**Zdaj:**
- Mestne ulice, široke 8,8–10,4 m, z betonskimi ločilnimi ograjami namesto robnikov.
- Obzidje Ičan Kale iz blata s stolpi; hiše iz blata z ravnimi strehami.
- Topoli in bresti; rumena puhličasta (lesna) zemlja; štorklje.

**Resnična cesta:**
- **V 60 m (OSM):** 21 stolpov obzidja, 5 odsekov `city_wall`, 3 pokopališča, 1 podporni zid, 1 vodni stolp, 1 grobnica.
- **Širši izrez:** 15 mostov (kanali) in 21 prehodov za pešce ([OSM izrez](https://www.openstreetmap.org/#map=16/41.3777/60.3563)).
- **Ni potrjeno** (iskanje ni dalo vira): nadzemne plinske cevi ob ulicah in pobeljena debla.

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Mostički čez namakalne kanale** (aryk) in odprti kanali ob ulici, na mestih iz OSM (15 mostov v izrezu) | OSM `bridge=yes` + `waterway=canal/ditch` ([izrez](https://www.openstreetmap.org/#map=16/41.3777/60.3563)) | srednje | ne |
| 2 | **Pokopališča** s kupolastimi grobnicami iz opeke ob cesti (3 v 60 m) | OSM `landuse=cemetery`, `historic=tomb` | malo | ne |
| 3 | **Prehodi za pešce** (zebre) na 21 mestih iz OSM | OSM `highway=crossing` | malo | da (vse mestne) |
| 4 | **Vodni stolp** na mestu iz OSM kot orientacijska točka | OSM `man_made=water_tower` (1 v 60 m) | malo | ne |
| 5 | Nadzemne plinske cevi in pobeljena debla: *ni preverjeno*, samo če se najde vir | iskanje brez zadetka ([vir za plinsko omrežje, brez barve cevi](https://cabar.asia/en/uzbekistan-unavailable-gas)) | malo | ne |

Prekrivanje: #1441 v #1534 že ureja Hivo, zato ga pred delom preberi.

## mombasa (Mombasa, Kenija)
**Zdaj:**
- Mestne ulice in obalna cesta z levo vožnjo; ločilne ograje namesto robnikov.
- Svetle stavbe z ravnimi strehami; palme na rdeči zemlji; trdnjava (model); kanal Likoni.

**Resnična cesta:**
- **OSM v izrezu:** 17 drogov elektrovoda, 2 podporna zidova, 4 cestne svetilke in 4 palme ([OSM izrez](https://www.openstreetmap.org/#map=16/-4.0618/39.668)).
- **Baobabi:** vira za drevored baobabov ni, zato ga ne trdim ([Mombasa Island](https://en.wikipedia.org/wiki/Mombasa_Island)).

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Robniki in pločniki** namesto betonskih ločilnih ograj v mestu | OSM ulice imajo pločnike; ločilne ograje so izmišljene | srednje | da (Hiva, El Jem) |
| 2 | **Lesni drogovi elektrovoda** z žicami ob ulicah (17 v izrezu) | OSM `power=pole` | malo | da |
| 3 | **Podporni zidovi** iz koralnega kamna ob obali na 2 mestih iz OSM | OSM `barrier=retaining_wall` | malo | ne |
| 4 | **Cestne svetilke** na mestih iz OSM | OSM `highway=street_lamp` 4× | malo | da |
| 5 | Baobabi ob cesti: *ni preverjeno* | [Adansonia](https://en.wikipedia.org/wiki/Adansonia) govori o vrsti, ne o tej cesti | malo | ne |

## eljem (El Jem, Tunizija)
**Zdaj:**
- Ulice, široke 9,6–12 m, z betonskimi ločilnimi ograjami.
- Bele in peščene hiše z ravnimi strehami in atiko; oljke in palme.
- Model amfiteatra ~23 m od ceste; 24 stranskih ulic.

**Resnična cesta:**
- **V 60 m (OSM):** 12 vrtnih zidov in 1 jarek.
- **Širši izrez:** železnica in postaja ([OSM izrez](https://www.openstreetmap.org/#map=16/35.2901/10.7009)).

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Vrtni zidovi** (ometani, beli, ~2 m) na 12 mestih iz OSM | OSM `barrier=wall` v 60 m | malo | da (Hiva) |
| 2 | **Robniki in pločniki** namesto ločilnih ograj | kot Mombasa; ločilne ograje so izmišljene | srednje | da |
| 3 | **Železniška proga** v ozadju, kjer jo OSM kaže blizu poti | OSM `railway=rail` | srednje | ne |
| 4 | **Oljčni nasadi v vrstah** na robu mesta (redne vrste, ne naključno) | OSM `landuse=orchard` v izrezu (*št. ni preverjena*) | malo | da (Tuzla) |
| 5 | **Jarek** ob cesti na mestu iz OSM | OSM `waterway=ditch` | malo | ne |

Prekrivanje: #1442 v #1534.

## sepang (Sepang, Malezija)
**Zdaj:**
- Rdeče-beli robniki, gramozne pasti, pokošena trava; 7 tribun.
- Deževna drevesa in palme; makaki in bivoli.

**Resnična cesta:**
- **V 60 m (OSM):** **26 ograj iz gum** (`material=tyres`), **10 površin `natural=shingle`** (gramozne pasti), 12 ograj, 65 dreves in 27 zidov.
- **Okolica:** v izrezu so oljne palme (*Elaeis*) in 15 daljnovodnih stebrov ([OSM izrez](https://www.openstreetmap.org/#map=16/2.7608/101.7384)).

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Ograje iz gum** pred zidovi na 26 mestih iz OSM | OSM `material=tyres` v 60 m | srednje | da (vsa dirkališča) |
| 2 | **Gramozne pasti točno po OSM** (`natural=shingle`, 10 poligonov) namesto splošnih | OSM izrez | srednje | da |
| 3 | **Nasadi oljnih palm** v rednih vrstah za ograjo | OSM `genus=Elaeis` | malo | da (Lombok) |
| 4 | **Tropska nevihta** (kratek močan naliv), če vreme to že podpira | [Sepang International Circuit](https://en.wikipedia.org/wiki/Sepang_International_Circuit) (*vreme ni preverjeno v izvlečku*) | malo | ne |
| 5 | **Daljnovodni stebri** v ozadju, kjer so v 60 m | OSM `power=tower` | malo | da (Lombok, Rio Hondo) |

## lombok (Lombok, Indonezija)
**Zdaj:**
- Rdeče-beli robniki; široke asfaltne iztekline z napisanimi imeni.
- Suha trava na rdeči zemlji; kokosove palme; 10 tribun.

**Resnična cesta:**
- **Iztekline in pesek:** dirkališče ima široke iztekline. Ob testih 2022 so se dirkači pritoževali nad ostrim peskom zunaj steze, kar pomeni, da so ob delu steze gramozne površine ([Mandalika International Street Circuit](https://en.wikipedia.org/wiki/Mandalika_International_Street_Circuit)).
- **V 60 m (OSM):** 6 potokov in **2 prepusta**.
- **Širši izrez:** 37 daljnovodnih stebrov ([OSM izrez](https://www.openstreetmap.org/#map=16/-8.8958/116.3032)).

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Mešane iztekline**: asfalt plus gramoz, kjer ga vir kaže; zdaj je povsod asfalt | [Mandalika…](https://en.wikipedia.org/wiki/Mandalika_International_Street_Circuit), [Run-off area](https://en.wikipedia.org/wiki/Run-off_area) | srednje | da |
| 2 | **Odstrani izmišljena imena izdelkov** na oglasnih tablah ob ravnini (ugotovitev v #1493) | CLAUDE.md, »Pravna varnost« | malo | da (Montreal) |
| 3 | **Prepusti in potoki** pod stezo na 2 mestih iz OSM | OSM `tunnel=culvert` | malo | da (Vaoala) |
| 4 | **Daljnovod** v ozadju | OSM `power=tower` 37× | malo | da |
| 5 | Hribi v ozadju so izven dosega kamere, zato brez predloga | — | — | — |

## killar (Killar, Indija)
**Zdaj:**
- Enopasovna gramozna polica z lomljivo leseno ograjo na levi in padcem v Čenab; most brez ograje.
- Zaščitna mreža proti kamenju; bele oznake, količki z oranžno glavo, rumene puščice, splošni znaki.
- V vasi kamnite in pobeljene hiše.

**Resnična cesta:**
- **OSM:** v izrezu skoraj nič (cesta, reka).
- **Kilometrski kamni:** v Indiji so za državne ceste zeleni ([Road signs in India](https://en.wikipedia.org/wiki/Road_signs_in_India), [Roads in Kerala](https://en.wikipedia.org/wiki/Roads_in_Kerala)). Barvi za nacionalne ceste (rumena) in vaške ceste (oranžna) **nista potrjeni**.

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Kilometrski kamni** (bel kamen z barvno glavo, napis kraj + km) vsakih ~1 km | [Road signs in India](https://en.wikipedia.org/wiki/Road_signs_in_India); barvo glave izberi po vrsti ceste (zelena samo, če je državna; drugo *ni potrjeno*) | malo | ne |
| 2 | **Skalni previsi** nad cesto na delih, kjer je polica vklesana v steno | opis ceste v `docs/proge/killar.md`; *slikovni vir ni preverjen* | srednje | ne |
| 3 | **Znaki indijske oblike** namesto splošnih (opozorilni trikotniki z rdečim robom) | [Road signs in India](https://en.wikipedia.org/wiki/Road_signs_in_India) | malo | da (države z lastnimi znaki) |
| 4 | **Pobeljeni kamni** na robu police namesto dela količkov | *ni preverjeno*, potrebuje vir | malo | ne |
| 5 | — | — | — | — |

## tuzla (Tuzla, Turčija)
**Zdaj:**
- Rdeče-beli robniki; asfaltne iztekline z imeni.
- Suhi zlati griči; pinije in kalabrijski bori; makija.

**Resnična cesta:** OSM v 60 m je skoraj prazen ([OSM izrez](https://www.openstreetmap.org/#map=16/40.9522/29.4064)). Vir za vrsto izteklin ni najden.

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Preveri vrsto izteklin** (gramoz ali asfalt) po zavojih in jo uskladi | [Istanbul Park](https://en.wikipedia.org/wiki/Istanbul_Park) (*izvleček ni preverjen*), [Run-off area](https://en.wikipedia.org/wiki/Run-off_area) | srednje | da |
| 2 | **Ograje iz gum** pred zidovi v zavojih | kot Sepang; *v OSM ni vrisano* | srednje | da |
| 3 | Brez dodatnih predlogov, ker ni vira | — | — | — |

Prekrivanje: #1489 v #1534.

## montreal (Montreal, Kanada)
**Zdaj:**
- Betonski zidovi z lovilnimi mrežami; stene iz gum; 8 križišč z opremo.
- Parkovne stavbe; javorji, topoli in vrbe; veslaški kanal.
- **Dokumenti pravijo, da so na zidovih »izmišljeni sponzorji«.**

**Resnična cesta (OSM v izrezu):** 26 `barrier=jersey_barrier`, 124 drogov, 110 znakov stop, 57 robnikov, 29 svetilk in 682 dreves.

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Odstrani izmišljene sponzorje** z zidov (enobarvni zidovi ali samo zemljepisna imena) | CLAUDE.md, »Pravna varnost« (brez sponzorjev) | malo | da (Lombok) |
| 2 | **Betonske ločilne ograje** (jersey) na 26 mestih iz OSM | OSM `barrier=jersey_barrier` | malo | ne |
| 3 | **Znaki stop** ob križiščih (osmerokotnik) | OSM `highway=stop` 110× | malo | da |
| 4 | **Cestne svetilke** na mestih iz OSM | OSM `highway=street_lamp` 29× | malo | da |
| 5 | **Lesni drogovi** v parku | OSM `power=pole` | malo | da |

## riohondo (Termas de Río Hondo, Argentina)
**Zdaj:**
- Rdeče-beli robniki; asfaltne iztekline z imeni (»brez peska«).
- Gozd monte z algarrobi in kebrači.

**Resnična cesta:**
- **Gramozne pasti obstajajo:** dirka WTCC 2013 je bila prekinjena, ker je avto obtičal v gramozu ([Autódromo Termas de Río Hondo](https://en.wikipedia.org/wiki/Aut%C3%B3dromo_Termas_de_R%C3%ADo_Hondo), [2013 FIA WTCC Race of Argentina](https://en.wikipedia.org/wiki/2013_FIA_WTCC_Race_of_Argentina)).
- **OSM:** v 60 m skoraj prazen; v širšem izrezu je daljnovod (284 stebrov, [OSM izrez](https://www.openstreetmap.org/#map=16/-27.512/-64.9162)).

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Gramozne pasti v zavojih** namesto »brez peska«; zdaj je to v nasprotju z virom | [2013 FIA WTCC Race of Argentina](https://en.wikipedia.org/wiki/2013_FIA_WTCC_Race_of_Argentina) | srednje | da |
| 2 | **Daljnovod** v ozadju, če je v vidnem polju | OSM `power=tower` | malo | da |
| 3 | Brez dodatnih predlogov, ker ni vira | — | — | — |

## lusail (Lusail, Katar)
**Zdaj:**
- Rdeče-beli robniki z zelenimi pasovi; asfaltne iztekline; zelene trate.
- Siva prodnata puščava; datljeve palme; zidovi in bloki iz OSM.

**Resnična cesta:**
- **Ob stezi:** **umetna trava**, ki ustavlja pesek, in **stalna razsvetljava** za nočne dirke ([Lusail International Circuit](https://en.wikipedia.org/wiki/Lusail_International_Circuit)). Uporabljajo se ograje TecPro ([Tecpro barrier](https://en.wikipedia.org/wiki/Tecpro_barrier)).
- **V 60 m (OSM):** 37 površin `natural=sand`, 373 dreves, 2 drevoreda, 35 zidov, 6 `barrier=block`.
- **Širši izrez:** 99 drevoredov ([OSM izrez](https://www.openstreetmap.org/#map=16/25.489/51.4497)).

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Stebri reflektorjev** okoli steze plus **nočna dirka** (svetla steza, temna puščava) | [Lusail International Circuit](https://en.wikipedia.org/wiki/Lusail_International_Circuit) | veliko (luči, nočni način) | ne |
| 2 | **Umetna trava** v izteklinah namesto naravnih zelenih trat (bolj enakomerna barva, brez peska) | isti vir | malo | ne |
| 3 | **Peščene površine** po OSM (37 v 60 m) za umetno travo | OSM `natural=sand` | malo | ne |
| 4 | **Ograje TecPro** (modri in rdeči bloki) pred zidovi v zavojih | [Tecpro barrier](https://en.wikipedia.org/wiki/Tecpro_barrier) | srednje | da (vsa dirkališča) |
| 5 | **Drevoredi palm** v vrstah po OSM `tree_row` | OSM izrez | malo | ne |

## aguascalientes (Aguascalientes, Mehika)
**Zdaj:** ovalna steza; betonski zid 1,1 m (bel z zelenimi in rdečimi odseki) z rjavo lovilno mrežo; ravna, brez nagiba.

**Resnična cesta:** OSM v 60 m je prazen ([OSM izrez](https://www.openstreetmap.org/#map=16/21.7218/-102.3286)). Nagib zavojev bi spremenil vožnjo, zato je **izven dosega** (fizike ne predlagamo).

| # | Predlog | Zakaj, vir | Strošek | Skupno |
|---|---|---|---|---|
| 1 | **Ograja SAFER** (jeklo in pena pred betonom) v zavojih, *ni preverjeno za to stezo* | splošni opis ovalov, potreben vir | srednje | ne |
| 2 | Brez dodatnih predlogov, ker ni vira | — | — | — |

## london (London, Združeno kraljestvo)
**Preskočeno:** `pending: true`.

---

## Predlogi za več prog
- **Iztekline po resnici** (gramoz ali asfalt po zavojih, iz OSM `natural=shingle` ali vira): Sepang, Lombok, Tuzla, Rio Hondo, Lusail. Danes graditelj dirkališč daje skoraj povsod asfalt. Strošek **srednje** (en sistem za vse).
- **Odstranitev izmišljenih napisov izdelkov in sponzorjev**: Montreal, Lombok (pravna varnost). Strošek **malo**.
- **Zaščite v zavojih** (gume, TecPro) iz OSM `material=tyres` ali po viru: Sepang, Tuzla, Lusail. Strošek **srednje**.
- **Robniki in pločniki namesto izmišljenih betonskih ločilnih ograj**: Hiva, Mombasa, El Jem. Strošek **srednje**.
- **Drogovi, svetilke, daljnovodi in prehodi iz OSM** (instancing): Mombasa, Montreal, Hiva, Lombok, Sepang, Rio Hondo. Strošek **malo**.
- **Prepusti in jarki iz OSM**: Vaoala, Lombok, El Jem. Strošek **malo**.

## Top 5 za skupino
1. **Odstrani izmišljene sponzorje** (Montreal, Lombok). Gre za pravno varnost; strošek malo.
2. **Iztekline po resnici** (gramoz, kjer ga OSM ali vir kaže). Rio Hondo je danes celo v nasprotju z virom; strošek srednje, skupno za 5 prog.
3. **Robniki in pločniki namesto ločilnih ograj** v mestih (Hiva, Mombasa, El Jem). Spremeni videz vsake ulice; strošek srednje.
4. **Lusail: reflektorji in nočna dirka.** To je najbolj prepoznavna lastnost proge; strošek veliko.
5. **Ograje iz gum iz OSM** (Sepang 26 mest) in enaka zaščita v zavojih drugje; strošek srednje.
