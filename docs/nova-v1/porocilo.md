# Fizika Test V1 – tehnično poročilo: nova fizika na suhi cesti

Veja `physics-test-v1` (narejena iz `main` 38626f2), 14.–15. 12. 2026. **Nič ni združeno v `main` in nič ni v produkciji; vse čaka na vašo odobritev.**

- **Testna stran (igralna):** https://physics-test-v1.rra-test.workers.dev – ločen izvor z lastnimi shranjenimi podatki; napredek in nastavitve na glavni strani ostanejo nedotaknjeni.
- **Za primerjavo (izvirna igra):** https://jurekopac26-beep.github.io/dirkaska-igra/
- **Vklop nove fizike:** Nastavitve → »Fizika vožnje« → **Nova** (velja od naslednje dirke; nova namestitev začne v načinu Klasična). Nato po želji »Slog nove fizike« (Običajen / Drseč) in »Pomoč pri driftu« (Nizka / Srednja / Visoka; privzeta je Visoka).

Novi model (`Car._nova1`) vozi samo na suhi poletni cesti. Ko avto prvič naleti na dež, mokro cesto, sneg ali led, do konca dirke vozi po dosedanjem modelu `Car._nova` (vsaka dirka naredi nove avte). Zato so dež, sneg, led in klasična fizika (`Car.stepCS`) do bita enaki kot na `main` (razdelek 3).

**Prej** pomeni `main` 38626f2 (dosedanji model nova, `Car._nova`), **potem** pa commit 3432fd0 na veji (novi model `Car._nova1`). Kasnejši commiti vožnje ne spremenijo: 8e0a424 in eef51f7 dodata orodje za primerjavo in izvoze, 6239e0a je samo preselil stanje udarca trave v polje `nv1.f` (enaki prstni odtisi stanja vsako sekundo dirke na Jezeru, Spa in Toskani pred njim in po njem), be81757 pa je popravil oznako ene skupine meritev. Vse izmerjene številke vožnje v tem poročilu so vstavljene neposredno iz `docs/nova-v1/primerjava.json` (ta je izračunan iz surovih datotek merilnega orodja) ali prebrane iz kode igre; številke testov in zmogljivosti so prepisane iz izpisov testov. Merjeno z Node v22.23.5, korak simulacije 1/120 s. **Nobena številka ni ocenjena ali izmišljena; izračuni iz kode so označeni kot izračun, česar nisem mogel izmeriti, pa je naštet v razdelku 4.4.**

### Izvozi (`docs/nova-v1/`)

| datoteka | vsebina | vrstic podatkov |
|---|---|---|
| `meritve.csv` | 50 meritev na ravni ploskvi za šest avtov: prej, potem, razlika, sprememba v %, cilj in ocena (kjer cilj obstaja), opomba | 300 |
| `krogi.csv` | vsak posamezni krog (stoječi in leteči) vseh voženj sam na progi: obe progi, obe različici, oba voznika; poleg štirih povzetih voženj še vožnja »najboljši čist leteči« (najhitrejša vožnja, čista samo v letečih krogih) | 2592 |
| `krogi-povzetek.csv` | povprečje, najhitrejši, najpočasnejši krog, odklon in razpon 5 letečih krogov, prej in potem, razlika | 96 |
| `dirke.csv` | vsak avto v vsaki dirki s tekmeci (8 različic dirke × 6 avtov × 2 progi × prej/potem × 8 avtov na progi) | 1536 |
| `dirke-povzetek.csv` | igralec proti AI za vsako dirko | 192 |
| `drsenje.csv` | vsak manever pomoči pri driftu (oba sloga, vse tri stopnje) | 4176 |
| `drsenje-povzetek.csv` | povzetek po avtu, slogu in stopnji | 36 |
| `podlage.csv` | asfalt, robnik, trava, pesek: bočni pospešek, delež asfalta, zavorna pot, pospešek | 48 |
| `flota.csv` | vsi avti, ki jih igralec lahko izbere | 68 |
| `primerjava.json` | vse zgornje tabele v enem dokumentu, z glavami meritev (commit, čas, pogoji) | – |
| `primerjava.md` | iste tabele v obliki za branje | – |
| `surovo/*.json.gz` | surovi izpisi merilnega orodja, iz katerih je vse zgoraj izračunano | – |

| surova datoteka | različica | commit | začetek (UTC) | trajanje | deli |
|---|---|---|---|---|---|
| `A-prej.json.gz` | prej | 38626f2 | 2026-12-14 17:29:53 | 310 s | ravnina, krogi, tipke, drsenje, enakost, flota |
| `A-potem.json.gz` | potem | 3432fd0 | 2026-12-14 17:33:33 | 219 s | ravnina, krogi, tipke, drsenje, enakost, flota |
| `B-prej.json.gz` | prej | 38626f2 | 2026-12-14 17:34:03 | 30 s | ai, aiVec |
| `B-potem.json.gz` | potem | 3432fd0 | 2026-12-14 17:35:37 | 94 s | ai, aiVec |
| `D-stari.json.gz` | stari model na veji (`--stari`) | 3432fd0 | 2026-12-14 17:37:54 | 136 s | ravnina, krogi, enakost |

### Kje je katera od desetih zahtevanih meritev

| zahtevana meritev | razdelek | ključi v `meritve.csv` / izvoz |
|---|---|---|
| 1. največji bočni pospešek (g) | 5.1 | `bocni60`, `bocni100`, `bocni160`, `polnVolan100` |
| 2. zavorna pot 100–0 km/h | 5.2 | `zavora100`, `zavora100G`, `zavora100srednja`, `zavora100nizka`, `zavora200`, `zavoraPol`, `absZdrs`, `absHz` |
| 3. pospešek 0–100 km/h | 5.3 | `pospesek100`, `pospesek200`, `najHitrost` |
| 4. podkrmarjenje | 5.4 | `podkrmGrad`, `ravnotezje`, `zavoraKriv`, `plinKriv`, `drsSpredajNizka` |
| 5. prekrmarjenje | 5.5, 7 | `spustRep`, `zavoraRep`, `plinRep`, `plinRepNizka`, `spustRepNizka`; `drsenje.csv` |
| 6. stabilnost | 5.6, 7 | `sinus175`, `stopnicaPrenihaj`, `stopnicaDvig`, `sunekUmiritev`, `sunekZavrtel`; lovljenje zdrsa v `drsenje.csv` |
| 7. oprijem in zdrs gum | 5.7, 8 | `drsSpredajNizka`, `drsSpredaj`, `drsZadaj`, `bocniKot`, `absZdrs`; `podlage.csv` |
| 8. povprečni čas kroga | 6 | `krogi-povzetek.csv` (povprečje) |
| 9. najhitrejši in najpočasnejši krog | 6 | `krogi-povzetek.csv`, vsi krogi v `krogi.csv` |
| 10. enakomernost krogov | 6 | `krogi-povzetek.csv` (odklon, razpon) |

Ključi meritev na ravni ploskvi so merjeni pri pomoči Visoka (privzeta nastavitev igre in stopnja tekmecev), kjer ni navedeno drugače (ključi z »Nizka« ali »srednja« v imenu).

## 0. Na kratko

- **Model.** Vsako od štirih koles ima svojo obremenitev (prenos teže pri zaviranju, pospeševanju in v ovinku), svoj oprijem, ki raste počasneje od obremenitve, svoje vrtenje (pod zavoro blokira, pod plinom se zavrti; ABS in nadzor zdrsa sta pomoči), elipso trenja in zakasnitev gume (relaksacijska dolžina). Oprijem je po razredih avtov nastavljen na vrednosti s suhe preizkusne ploskve. Podrobno v razdelku 1.
- **Bočni pospešek** pri 100 km/h: prej 1,84–2,80 g (oprijem arkadnega modela), potem 0,78–1,96 g. Od 18 vrednosti (6 avtov × 60, 100, 160 km/h) jih je 13 v cilju (pas razreda; za FORMULA ORKAN pri 100 in 160 km/h ≥ 1,6 g, ker ima podtlak), 5 pa je cilju bližje kot prej: KAZE RS je malo pod pasom (1,041–1,043 g, cilj 1,05–1,20), TIGER GT pri 160 km/h (1,683 g) in FORMULA ORKAN pri 60 km/h (1,823 g) pa malo nad njim (oba imata podtlak, pas pa velja za oprijem brez njega; FORMULA ORKAN ima poleg tega `mu` na vrhu razpona svojega razreda).
- **Zaviranje 100–0 km/h:** prej 18,3–31,6 m (srednji pojemek 1,24–2,14 g), potem 21,6–45,2 m (0,87–1,82 g) – v objavljenih razponih za razrede (test `nova1`). ABS drži zdrs sprednjih koles na 0,084–0,138 (cilj 0,10–0,15: štirje avti v cilju, avta s slick gumami malo pod njim) in utripa s 8,9–16,8 Hz.
- **Ravnotežje:** prej je vsak avto na meji rahlo prekrmaril (gradient podkrmarjenja −0,45 do −0,25 °/g) in drsel s karoserijo 16,2–20,6° počez; potem vsi podkrmarijo (0,23–2,06 °/g; največ tovornjak, najmanj formula), bočni kot karoserije na meji je 0,3–3,1°. Zavora 60 % v ovinku pri 100 km/h je prej vrgla rep ven za 9,4–10,0° (cestni, športna in GT), potem 0,00–0,34°. Sinus z zadržkom (pravilo za ESC): zasuk 1,75 s po koncu je 0 % vrha pri vseh avtih, prej in potem.
- **Pomoč pri driftu:** prej so bile tri stopnje v slogu Drseč skoraj enake (KAZE RS, poln plin v ovinku pri 70 km/h: rep ven 55,5 / 56,2 / 54,8° za Nizka / Srednja / Visoka); potem 32,1 / 21,2 / 13,3°. V slogu Običajen: prej 38,7 / 34,4 / 23,0°, potem 21,8 / 8,7 / 3,9°. Lovljenje zdrsa (20–60°, 70–150 km/h, brez pedala, s plinom ali z zavoro): neujetih prej 195 od 972, potem 106; zavrtenj prej 0, potem 2 (FORMULA ORKAN, Drseč, Nizka, vstop z zavoro). Razdelek 7.
- **Krogi** (sam na progi, avtopilot igre, stoječi krog in 5 letečih): s profilom hitrosti igre je novi model počasnejši za 2,2–71,0 % in čist v letečih krogih (brez reševanja, zidu, zavrtenja ali izleta z vsemi štirimi kolesi) v 2 od 12 voženj (prej 12); z najboljšim čistim profilom (iskanje po mreži profilov) je počasnejši za 8,6–40,7 % in čist v 12 od 12 (prej 12). Standardni odklon letečih krogov z najboljšim čistim profilom je 0,000–0,025 s (prej 0,000–0,009 s): avtopilot je determinističen, razpršenost da šele naključna motnja volana (razdelek 6). Počasnejši krogi so pričakovani, ker je oprijem padel z 1,8–2,8 g na 0,8–2,0 g.
- **AI tekmeci (nespremenjeni):** profil hitrosti AI (`Race._prof`) je narejen za arkadni oprijem in od novega modela zahteva 1,06–1,90× oprijema, ki ga avto pri 100 km/h ima. Posledica v osnovni dirki (srednja težavnost, igralec starta zadnji): stikov AI z zidom (vsota 12 dirk; šteje se vsak nov stik) prej 0, potem 3015; trkov med avti 108 → 727; odstopov AI 0 → 3; vrstni red težavnosti (lahka počasnejša od srednje, srednja počasnejša od težke) drži prej v 12 od 12 dirk, potem v 2. Igralec z lastnim najboljšim čistim profilom ima povprečni leteči krog hitrejši od povprečja AI v vseh 12 dirkah (−34,2 do −0,3 %), zmaga pa v 6 od 12 (start z zadnjega mesta, 5 krogov). Ko je profil vseh avtov (tudi tekmecev) samo za meritev pomnožen z igralčevim najboljšim čistim profilom, je razlika igralec − AI −2,9 do 1,2 %, stikov z zidom 60, odstopov 0. **AI in `Race._prof` nisem spreminjal; sprememba čaka na vašo odobritev** (razdelek 9).
- **Testi:** `nova1` 34/34; varovalo 13/13 (klasična fizika, dež, sneg, led); golden 546/546 scenarijev s klasično fiziko enakih; stari model na veji proti `main`: 17030 primerjanih števil, 0 razlik; pet brskalniških testov zelenih; zmogljivost s klasično fiziko 7/7. Rdeči ostanejo štirje preizkusi AI v `nova.test.js` in eden v `zrcalni.test.js` (vzrok: profil AI, čaka na odobritev), zmogljivost z novo fiziko pa 3 od 5 (Jezero 271 klicev risanja > 244; Spa: v enem koraku fizike se izračuna 78,3 avta, meja 72,5; korak novega modela je ≈ 1,9× dražji). Razdelek 10.

## 1. Kaj je novo: model `Car._nova1`

### 1.1 Kdaj vozi novi model

`Car.stepNova` (`js/core.js`, vrstica 3674) je edino mesto, kjer se izbere model. Korak ostane največ 1/120 s; novi model teče samo, dokler avto ni srečal mokrega ali hladnega:

```js
      const n = dt > 1 / 110 ? Math.ceil(dt * 120 - 1e-6) : 1, N = this.nv1;
      if (!N.lat && !(this.wx.w === 0 && this.wx.k === 1 && this.wx.b === 1 && !trk.inRain && !trk.snowK)) N.lat = 1;
      if (N.lat) for (let i = 0; i < n; i++) this._nova(dt / n, trk);
      else for (let i = 0; i < n; i++) this._nova1(dt / n, trk);
```

`Car.wx` je delež oprijema in zavor, ki ga da vreme (`k`, `b`), in voda pod avtom (`w`). Zapah `nv1.lat` se postavi ob prvem odstopanju od suhega poletja (dež na progi, sneg, mokro, hladno) in ostane do konca dirke; nov avto (vsaka dirka) začne znova. Dosedanji `Car._nova` in `Car.stepCS` nista spremenjena niti za znak (razdelek 2).

### 1.2 Gume po razredih

Vsak avto dobi razred iz podatkov, ki jih igra že ima (kategorija, `loose`, `aero`), brez sprememb v `js/cars/*.js`: tovornjaki so `truck`; kategorija `teren` (ali posebni avto z `loose` nad 1,1) `offroad`; slick gume (`loose` med 0 in 0,9) dajo `formula`, če ima avto podtlak (`aero` ≥ 0,0001), `gt` v kategoriji dirkalni in sicer `semi`; kategorije športni, super in reli so `sport`, klasika `classic`, vse drugo `road`. Oprijem `mu` je znotraj razpona razreda postavljen linearno po tem, kje v razponu razreda leži arkadni oprijem avta (`ARC amax`), in pomnožen z razmerjem med trenutnim in osnovnim arkadnim oprijemom (drugačne gume ali deli).

| razred | cilj bočno (g) | ARC amax (razpon) | oprijem mu (razpon) | vrh kota zdrsa spredaj / zadaj | drsni delež | n | tau (s) | sig (m) | h privzeta (m) | kx |
|---|---|---|---|---|---|---|---|---|---|---|
| cestni (`road`) | 0,95–1,05 | 1,50–1,86 | 1,04–1,14 | 7,5° / 6,5° | 0,78 | 0,12 | 0,10 | 0,45 | 0,52 | 1,07 |
| športni (`sport`) | 1,05–1,20 | 1,72–1,88 | 1,16–1,29 | 6,5° / 5,8° | 0,78 | 0,12 | 0,08 | 0,40 | 0,46 | 1,07 |
| cestni s polslick gumami (`semi`) | 1,20–1,30 | 1,76–1,90 | 1,26–1,42 | 5,8° / 5,2° | 0,76 | 0,13 | 0,07 | 0,36 | 0,44 | 1,08 |
| GT (slick) (`gt`) | 1,30–1,60 | 1,62–1,95 | 1,44–1,74 | 5,2° / 4,8° | 0,74 | 0,13 | 0,06 | 0,32 | 0,40 | 1,10 |
| formula (slick + podtlak) (`formula`) | 1,60–1,80 | 1,90–1,98 | 1,80–1,98 | 4,5° / 4,2° | 0,72 | 0,14 | 0,04 | 0,28 | 0,30 | 1,10 |
| klasika (`classic`) | 0,80–0,95 | 1,48–1,63 | 0,88–1,00 | 8,5° / 7,5° | 0,80 | 0,12 | 0,12 | 0,50 | 0,54 | 1,05 |
| terenski (`offroad`) | 0,70–0,85 | 1,55–1,70 | 0,80–0,92 | 9,0° / 8,0° | 0,82 | 0,10 | 0,14 | 0,55 | 0,70 | 1,05 |
| tovornjak (`truck`) | 0,70–0,85 | 1,00–1,50 | 0,76–0,90 | 8,0° / 7,0° | 0,80 | 0,10 | 0,18 | 0,60 | 0,95 | 1,05 |

- **cilj bočno**: pas, ki ga mora avto razreda doseči na ravni ploskvi (test `nova1`, vrednosti s suhe preizkusne ploskve: cestni 0,95–1,05 g, športni 1,05–1,2, cestni s polslick gumami 1,2–1,3, slick 1,3–1,6, enosedi 1,6–1,8 brez krilc, klasike 0,8–0,95, terenci in tovornjaki 0,7–0,85).
- **mu** je oprijem pri četrtini mirujoče teže na kolo; izmerjeni bočni pospešek pri 100 km/h je pri avtih brez podtlaka 10–12 % pod njim, ker obremenjena zunanja kolesa pridobijo manj, kot notranja izgubijo, ker os z manjšim deležem oprijema doseže mejo prva in ker poln volan zahteva 0,96 meje.
- **vrh kota zdrsa** (cestne gume 5–8°, slick 4–6°): spredaj je višji (popustljivost krmiljenja), zato avto pod mejo rahlo podkrmari.
- **drsni delež**: kolikšen del oprijema obdrži guma, ki drsi daleč čez vrh; **n**: oprijem raste z obremenitvijo na potenco 1 − n (oprijem na enoto teže z obremenitvijo pada, kar je znana lastnost gum); kolo sme z razbremenitvijo pridobiti največ 1,3× oprijema na enoto teže.
- **tau**: časovna konstanta karoserije (2 × dušenje / (2π × lastna frekvenca): cestni avto okoli 2 Hz, dirkalni 3–5 Hz, tovornjak 1 Hz), prenos teže torej ni takojšen.
- **sig**: relaksacijska dolžina (guma doseže novo silo po 0,3–0,6 m poti); pod 8 m/s se guma umiri v času, ne na poti.
- **h privzeta**: višina težišča, kadar je avto v podatkih nima; vsaka višina (tudi iz podatkov) je omejena tako, da avto na meji prej zdrsne, kot dvigne notranji kolesi (z ene strani se prenese največ 85 % obremenitve).
- **kx**: oprijem vzdolž je 5–10 % večji od prečnega.

### 1.3 Obremenitev koles

Obremenitev vsakega kolesa sestavljajo statična porazdelitev po osi, podtlak (kjer ga avto ima) in prenos teže zaradi pospeška vzdolž in počez (sorazmerno z višino težišča, deljeno z medosno razdaljo oziroma s kolotekom), zakasnjen s `tau`. Prečni prenos se razdeli med osi po deležu prečne togosti spredaj (`rs`); razbremenjeno kolo lahko pade na nič. Oprijem zadnje osi proti sprednji (`balR`) je odvisen od pogona:

| pogon | zadaj / spredaj oprijem (balR) | delež prečne togosti spredaj (rs) |
|---|---|---|
| FF | 1,00 | 0,62 |
| FR | 1,04 | 0,57 |
| AWD | 1,04 | 0,58 |
| MR | 1,06 | 0,55 |
| RR | 1,08 | 0,54 |
| tovornjak (razred) | 1,12 | 0,55 |

### 1.4 Kolesa, zavore, ABS in nadzor zdrsa

- **Vrtenje vsakega kolesa** se računa implicitno (stabilno pri 1/120 s tudi za lahko kolo pod močno zavoro ali močnim motorjem): kolo pod zavoro blokira, pod plinom se zavrti; blokirano kolo ostane blokirano, dokler zavora ne popusti. Vrteče mase: 1 % mase avta na vsako kolo in še 5 % prek gnanih koles (motor in prenos), skupaj 9 % mase več, ki jo morajo pospešiti motor ali ustaviti zavore (izračun iz kode; dosedanji model vrtečih mas ni imel, učinek na delni zavori je izmerjen v 5.2).
- **Zavore**: zavorna sila je ista kot v klasični fiziki (KC.brk 0,62 × zavore avta × teža; izračun iz podatkov igre: 1,61 g pri PICO TURBO, KAZE RS in VORTEX 4WD, 1,85 g TIGER GT, 2,10 g FORMULA ORKAN, 1,13 g TITAN) z enakim pregrevanjem. Dosedanji model jo je še pomnožil z 0,55 + 0,45 × oprijem podlage in dal na karoserijo kot celoto; zdaj gre sila na vsako kolo posebej, koliko je pride na cesto, pa odloči guma (blokada ali ABS). Razmerje zavor spredaj je statična obremenitev sprednje osi + prenos teže pri pojemku `mu × kx` + 3 % (sprednji kolesi blokirata prvi, kar je stabilno), omejeno na 55–85 %. Pregrevanje zavor (`_heat`) je nespremenjeno in deluje kot v klasični fiziki.
- **ABS** (po stopnji pomoči, tabela v 1.5): ko zdrs kolesa preseže prag (v vrhovih zdrsa), se tlak spusti, pod drugim pragom se vrne; hitrosti spusta in vrnitve sta končni, zato ABS utripa (izmerjeno 8,9–16,8 Hz). Nizka ima grob ABS, ki kolesu za hip dovoli blokado in konča samo dolgo blokado: zavora s tipk in zaslona je vse ali nič, brez ABS bi bila vsaka zaustavitev s štirimi blokiranimi kolesi.
- **Nadzor zdrsa (TC)**: ko gnano kolo preseže prag zdrsa (v vrhovih zdrsa), nadzor reže moč čez širino praga. Na nižjih stopnjah je prag naravnost (kolesa ravno, brez bočnega zdrsa) tesen (`tc0`), da speljevanje ne izgubi vleke, v ovinku in v zdrsu pa ohlapnejši (`tc`), da lahko voznik s plinom krmili rep. Delež bočnega zdrsa, ki šteje proti pragu (`ty`), odloča, ali se rep da s plinom spraviti ven.
- **Ročna zavora** deluje na zadnji kolesi; igralec je v igri nima (samo avtopilot in AI), zato so meritve z ročno zavoro meritve avtopilota.

### 1.5 Pomoč pri driftu (tri stopnje) in slog Drseč

Visoka (privzeta in stopnja vseh AI tekmecev) samodejno krmili sprednja kolesa proti smeri gibanja (90 % presežnega zdrsa) in jih ne pusti dlje kot 1,15 vrha kota zdrsa. Nižji stopnji imata namesto tega voznikove »roke«: sprednja kolesa sledijo zdrsu ena proti ena (kot volan, ki ga voznik pusti teči skozi roke), čez zdrs, ki ga roke pustijo, dodajo protivolan z ojačanjem, ko pedal hrani zdrs (plin ali zavora), oziroma z večjim, ko ga ne hrani nihče. Mehko ojačanje pusti, da kot zdrsa izbere ravnotežje avta.

| | Nizka | Srednja | Visoka |
|---|---|---|---|
| protikrmiljenje | „roke“: zdrs do 1,7° pusti, nato ojačanje 0,20 (s pedalom) / 0,60 (brez), v 0,9 s | „roke“: zdrs do 1,1° pusti, nato ojačanje 0,45 (s pedalom) / 0,80 (brez), v 0,5 s | samodejno, delež 0,90 |
| sledenje zasuku (yf) | 0,30 | 0,60 | 1,00 |
| poln volan sme vprašati (rr, del meje zadka) | 1,30 | 1,12 | 1,00 |
| sprednja kolesa čez vrh kota (fx, v vrhovih) | 2,60 | 1,50 | 1,15 |
| pomoč stabilnosti: dovoljen zdrs čez ustaljenega | 31,5° | 16,0° | 2,9° |
| pomoč stabilnosti: navor (k / največ kM, rad/s²) | 25 / 2,0 | 45 / 4,0 | 60 / 6,0 |
| nadzor zdrsa koles v ovinku (tc / tcB, v vrhovih zdrsa) | 2,60 / 0,60 | 1,35 / 0,30 | 0,95 / 0,15 |
| nadzor zdrsa koles naravnost (tc0 / tcB0) | 1,20 / 0,30 | 1,05 / 0,20 | kot v ovinku |
| bočni zdrs šteje proti nadzoru (ty) | 0,2 | 0,6 | 1,0 |
| ABS: spust / vrnitev tlaka (v vrhovih zdrsa) | 2,40 / 1,20 | 1,35 / 0,90 | 1,35 / 0,90 |
| ABS: hitrost spusta / vrnitve (1/s), najmanj tlaka | 14 / 7, 0,25 | 25 / 9, 0,15 | 25 / 9, 0,10 |

Slog Drseč (samo igralec; AI vozi vedno Običajen) je nastavitev za drift: zadnji gumi v ustaljenem ovinku držita 0,90 toliko kot sprednji (rep popusti prvi in se ustali pri kotu zdrsa, namesto da bi avto rinil naravnost), poln volan zahteva vse, kar sprednje gume držijo (1,3× meje zadka), zadnji gnani kolesi pa dobita 1,6× več zdrsa, preden nadzor zdrsa reže moč:

| Drseč | Nizka | Srednja | Visoka |
|---|---|---|---|
| zdrs, ki ga „roke“ pustijo | 19° | 11° | 5° |
| ojačanje protikrmiljenja | 0,50 | 0,60 | 0,80 |
| pomoč stabilnosti: dovoljen zdrs čez ustaljenega | 43° | 29° | 17° |
| zdrs vzdolž na prečni zdrs, ki ga nadzor pusti (kd) | 0,85 | 0,60 | 0,42 |

### 1.6 Podlage (asfalt, robnik, trava, pesek)

Vsako kolo ima svojo podlago; oprijem vsakega kolesa sledi novi podlagi na relaksacijski dolžini z natančno eksponentno zakasnitvijo, zato so prehodi gladki (dosedanji model je novo podlago upošteval takoj, v enem koraku). Razmerja podlag so obstoječa (`CSSURF`, nespremenjena):

| podlaga | bočni oprijem (delež asfalta) | vzdolžni oprijem | upor kotaljenja c0 (m/s²) | c1 (1/s) |
|---|---|---|---|---|
| asfalt | 1,00 | 1,00 | 0,00 | 0,000 |
| robnik | 1,00 × 0,93 | 0,95 | 0,10 | 0,004 |
| trava | 0,66 | 0,85 | 1,50 | 0,150 |
| pesek (gramoz) | 0,58 | 0,85 | 1,00 | 0,050 |
| tlakovci (mestne proge) | 0,88 | 0,86 | 0,35 | 0,030 |

Robnik ima še svoj sunek (obstoječe vzmeti robnikov). Slick gume (`loose` pod 1) imajo na travi in pesku bočni oprijem še × (1 − 0,70 × (1 − `loose`)) (TIGER GT 0,804, FORMULA ORKAN 0,790), vzdolžnega pa × `loose`; to je obstoječe pravilo dosedanjega modela. Udarci trave gredo skozi gumo (zakasnjeni na isti dolžini), zahteva volana pa vidi podlago vsake osi povprečeno čez medosno razdaljo. Delež asfalta po tabeli za šest avtov: robnik 0,93, trava 0,52–0,66, pesek 0,46–0,58 (nižja vrednost: avta s slick gumami); izmerjeni deleži so v razdelku 8.

### 1.7 Zračni upor

Upor v igri je narejen za motorje s PWR_MULT 1,75 njihove moči (izračun iz kode: površina upora avtov 2,2–3,9 m², dirkalni tovornjak 22; resnični avti imajo okoli 0,6–1,3 m², tovornjaki 5–6 m²). Ne upora ne moči nisem spremenil. Sila motorja, ki samo uravnoteži presežek upora (73 % upora, največ sila motorja), deluje na karoserijo in ne skozi gume; brez tega bi z elipso trenja na kolo pri hitrosti pojedla bočni oprijem. Največja hitrost ostane v 1 % klasične, pri vožnji brez plina in zaviranju pa velja ves upor igre.

### 1.8 Šest merjenih avtov

| vozilo | kategorija igre | pogon | masa (kg) | moč (kW) | razred | oprijem mu | vrh kota spredaj / zadaj | višina težišča (m) | zavore spredaj | prečna togost spredaj | oprijem zadaj / spredaj |
|---|---|---|---|---|---|---|---|---|---|---|---|
| pico | mali | FF | 1040 | 214 | cestni | 1,118 | 7,5° / 6,5° | 0,47 | 84 % | 62 % | 1,00 |
| kaze | sportni | FR | 1240 | 262 | športni | 1,160 | 6,5° / 5,8° | 0,46 | 78 % | 57 % | 1,04 |
| vortex | sportni | AWD | 1400 | 297 | športni | 1,241 | 6,5° / 5,8° | 0,48 | 79 % | 58 % | 1,04 |
| tiger | dirkalni | FR | 1300 | 405 | GT (slick) | 1,695 | 5,2° / 4,8° | 0,40 | 82 % | 57 % | 1,04 |
| formula | dirkalni | MR | 798 | 735 | formula (slick + podtlak) | 1,980 | 4,5° / 4,2° | 0,30 | 70 % | 55 % | 1,06 |
| titan | tovornjaki | FR | 5300 | 820 | tovornjak | 0,878 | 8,0° / 7,0° | 0,95 | 82 % | 55 % | 1,12 |

Kategorije v nalogi: cestni avto = PICO TURBO (FF), športni RWD = KAZE RS, športni AWD = VORTEX 4WD, GT dirkalnik = TIGER GT, formula = FORMULA ORKAN, tovornjak = TITAN. Podtlak (`aero` v definiciji avta) imata TIGER GT in FORMULA ORKAN; TIGER GT ga ima manj od praga za razred formula, zato je GT.

## 2. Spremenjene datoteke in funkcije

### 2.1 Koda igre: samo `js/core.js`

Edina spremenjena datoteka igre je `js/core.js` (+546 −4 vrstic). Avti (`js/cars/*.js`), proge, meni, kariera, izris, vreme, trki, škoda in shranjevanje (`js/game.js`) niso spremenjeni. Sprememba je na petih mestih (številke vrstic veljajo na veji):

| mesto | vrstice | dodanih | odstranjenih | kaj |
|---|---|---|---|---|
| konstante in pomožne funkcije novega modela | 2492–2684 | 193 | – | `NV1`, `NV1A`, `nv1G`, `nv1Tc`, `nv1Class`, delovna polja `_n1w`, `nv1R`, `nv1Wheel` (2.2) |
| konstruktor `Car` | 3349 | 9 | – | stanje novega modela v lastnem predmetu `this.nv1` (polje `f` ima 44 mest) |
| `Car.place` | 3403 | 1 | 1 | ob postavitvi avta (start, reševanje) se stanje koles naredi znova; ista vrstica, dodan en stavek |
| `Car.stepNova` | 3674 | 7 | 3 | zapah in izbira med `_nova1` in `_nova` (koda v 1.1); enovrstični komentar je postal trivrstičen, dve vrstici kode sta postali štiri |
| `Car._nova1` | 3912–4247 | 336 | – | korak novega modela (razdelek 1) |

Štiri »odstranjene« vrstice so vse zamenjane z razširjenimi; nobena vrstica dosedanjega modela ni izbrisana. `Car._nova` (vrstica 3681) in `Car.stepCS` (vrstica 3428) nista spremenjena. `Car._nova1` ima iz `_nova` dobesedno prevzete bloke za tla pod avtom, oblikovanje volana, menjalnik in motor, zračni upor, klance, nagib ceste, skoke in vzmeti robnikov; lastni so mu obremenitve koles, gume, vrtenje koles, zavore in pomoči.

### 2.2 Nove in spremenjene funkcije

| funkcija | vrstica | naloga |
|---|---|---|
| `NV1` (nova) | 2499 | konstante modela: hitrosti, pod katerimi se zdrs računa drugače, padec gume za vrhom, ABS in blokiranje koles, ročna zavora, delež zračnega upora, ki ga nosi karoserija kot celota, številke sloga Drseč |
| `NV1A` (nova) | 2593 | tri stopnje pomoči (Nizka, Srednja, Visoka): pomoč pri driftu, nadzor zdrsa in ABS (1.4, 1.5) |
| `nv1G(r, tail)` (nova) | 2600 | sila gume pri skupnem zdrsu `r` (v enotah zdrsa ob vrhu) kot delež največje: do vrha sinus, za vrhom eksponentni padec proti `tail` |
| `nv1Tc(NA, k, m)` (nova) | 2603 | meja zdrsa pogonskega kolesa za nadzor zdrsa: naravnost nižja, z zavitim volanom ali v drsenju višja; v slogu Drseč zadnja kolesa do 1,6× več |
| `nv1Class(c, P)` (nova) | 2612 | številke avta za novi model iz razreda (1.2), pogona in obstoječih podatkov avta (oprijem, višina težišča, porazdelitev zavor, podtlak, teža); izračuna se znova, ko se spremeni oprijem ali model (deli v garaži) |
| `nv1R(u)` (nova) | 2641 | ravnotežje kolesa pri hitrosti oboda `u` brez zavore: vztrajnost, sila gume vzdolž, pogon z rezom nadzora zdrsa, vzvratna prestava |
| `nv1Wheel()` (nova) | 2647 | hitrost oboda na koncu koraka: ničla ravnotežja z zavoro, najbližja prejšnji hitrosti, rešena implicitno in zato stabilna pri koraku 1/120 s; blokirano kolo ostane blokirano, dokler zavora ne popusti |
| `Car._nova1(dt, trk)` (nova) | 3919 | korak novega modela |
| konstruktor `Car` (spremenjen) | 3349 | stanje `nv1`: hitrosti obodov, zakasnjeni zdrsi počez, zdrsi vzdolž, obremenitve, delež tlaka pod ABS, zakasnjena pospeška za nagib karoserije, referenca za protivolan, zakasnjeni deleži podlage, udarci trave; v ločenem predmetu, da ima avto iste ključe kot doslej (`oblika-avta.test.js`) |
| `Car.place` (spremenjen) | 3403 | `nv1.on = 0` |
| `Car.stepNova` (spremenjen) | 3674 | zapah `nv1.lat` in izbira modela; podkoraki ostanejo 1/120 s ali krajši |

Nespremenjeni (zaščiteni po navodilih): `Car.stepCS`, `Car._nova`, `CSK`, `CSSURF`, `CSP`, `ARC`, `aiControl`, `CSK.ai*`, `Race._prof`, `Race._weather`, `_wet`, `wxSet`, `TYRE_GRIP`, `COLD`, `wallCollide`, `carCollide`, `kCollide`, `kTake`, `KV`, `applyDamage`, `XR`. Nobena vrstica razlike ne pade vanje.

### 2.3 Testi

| datoteka | sprememba | namen |
|---|---|---|
| `tests/nova1.test.js` | nova, +331 | 34 preizkusov novega modela za šest kategorij: bočni oprijem po razredih, zaviranje in ABS po stopnjah, prenos teže, pod- in prekrmarjenje, odziv na volan, sinus z zadržkom, pomoč pri driftu, podlage (deleži oprijema proti obstoječim koeficientom podlag, za 67 avtov brez vlačilcev s polpriklopnikom), prehodi na travo in rob ceste, ponovljivost |
| `tests/nova1-varovalo.test.js`, `tests/golden/nova1-varovalo.json` | nova, +78 in +14 | varovalo (razdelek 3): 12 dirk z določenim zaporedjem ukazov; prstni odtis stanja vseh avtov v vsakem koraku primerja z referenco, posneto s kodo `main` |
| `tests/nova.test.js` | +83 −67 | devet preizkusov s starimi arkadnimi cilji na suhem teče na starem modelu (avto je zapet nanj, kot ga zapne dež ali sneg) z nespremenjenimi mejami; preizkusi, ki veljajo za oba modela (polni volan 2 s, zaviranje v ovinku in naravnost, plin v ovinku po stopnjah, gume), tečejo na obeh; štirje preizkusi AI so nespremenjeni in rdeči (razdelek 10) |
| `tests/cisterna.test.js` | +26 −6 | zaviranje cisterne v ovinku po modelih: klasična fizika in stari model obdržita dosedanje pravilo, novi model ima svoje (razdelek 10) |
| `tests/zrcalni.test.js` | +24 −8 | isto za zrcalni vlak |
| `tests/run.js`, `tests/shards.test.js`, `tests/README.md` | +2 −2, +1 −1, +1 | oba nova testa na seznamu testov `node` in med povezanimi testi za `js/core.js`; opis varovala |

### 2.4 Orodji

- **`tools/nova/v1-meritve.js`** (+648): merilno orodje. Isti program meri kodo `main` (prej, `GAME_ROOT=<kopija main>`) in vejo (potem); deli `ravnina`, `krogi`, `tipke`, `ai`, `drsenje`, `enakost`, `flota`; z `--stari` drži vse avte na starem modelu (dokaz, da ga veja ni spremenila). Kode igre ne spreminja: avte in dirke naredi s funkcijami igre (`Car`, `Race`, `aiControl`).
- **`tools/nova/v1-primerjava.js`** (+263): iz surovih datotek naredi `primerjava.json`, `primerjava.md` in CSV-datoteke. Nič ne meri in nič ne oceni na pamet: vsako število pride iz surovih datotek, ocena je samo tam, kjer obstaja cilj (4.3).

### 2.5 Commiti na veji (ljubljanski čas, vsi z naslovom »Fizika Test V1: …«)

| commit | čas | vsebina |
|---|---|---|
| b0d7864 | 13. 12. 20.12 | varovalo (cs in nova v dežju, snegu, na ledu kot na main) |
| 89ca1c5 | 14. 12. 03.45 | nova fizika na suhi cesti, 1. korak (Car._nova1) |
| 2ca9de9 | 14. 12. 03.45 | merilno orodje (tools/nova/v1-meritve.js) |
| 87aa733 | 14. 12. 10.58 | polni volan ne obrne več sprednjih koles čez vrh oprijema |
| 0523b7b | 14. 12. 13.30 | pomoč pri driftu – tri stopnje se zdaj res razlikujejo |
| 209a7f0 | 14. 12. 16.48 | speljevanje na nižjih stopnjah in v slogu Drseč |
| 549a1c0 | 14. 12. 16.48 | merilno orodje – drsenje, stopnje, slog, leteči krogi |
| e5df957 | 14. 12. 18.20 | gladki prehodi med podlagami (robnik, trava, pesek) |
| 1625099 | 14. 12. 18.20 | test nove fizike (tests/nova1.test.js), vpisan med povezane |
| 58c1411 | 14. 12. 18.20 | nova.test.js – stari suhi cilji na starem modelu |
| 3432fd0 | 14. 12. 18.20 | cisterna in zrcalni vlak – zaviranje v ovinku po modelih |
| 8e0a424 | 14. 12. 18.54 | orodje za primerjavo meritev (prej/potem) |
| eef51f7 | 14. 12. 18.54 | izvozi meritev in surovi podatki |
| 6239e0a | 14. 12. 19.08 | stanje udarca trave v nv1.f, seznam povezanih testov |
| be81757 | 14. 12. 21.47 | oznaka skupine meritev »Prekrmarjenje« |

To poročilo je v naslednjem commitu.

## 3. Zaščiteni sistemi: kaj je ostalo enako in kako je preverjeno

| sistem | stanje | dokaz |
|---|---|---|
| klasična fizika (`Car.stepCS`, `CSK`, `CSSURF`, `CSP`, `ARC`) | nespremenjena | v razliki ni nobene vrstice zunaj petih mest iz 2.1; varovalo: 5 dirk s klasično fiziko (suho Jezero in Toskana, dež, zima, led) do bita enakih kot na `main`; golden: vseh 546 scenarijev enakih; zmogljivost s klasično fiziko 7/7 |
| dež, mokra cesta, sneg, led (`Race._weather`, `_wet`, `wxSet`, mokri del `TYRE_GRIP`, `COLD`) | nespremenjeni | zapah (1.1): avto, ki naleti na dež, mokro, sneg ali mraz, do konca dirke vozi dosedanji `Car._nova`; varovalo: 7 dirk z novo fiziko v dežju, rahlem dežju, zimi, snegu in na ledu do bita enakih kot na `main`; 13. preizkus varovala potrdi, da vsak od teh scenarijev res vozi fiziko nova in nobeden v suhem poletju |
| dosedanji model `Car._nova` | nespremenjen | vse meritve še enkrat z vsemi avti, zapetimi na stari model (`--stari`): 17030 primerjanih števil, 0 razlik proti `main` |
| AI (`aiControl`, `CSK.ai*`, `Race._prof`, profili zaviranja in pomoči tekmecev) | koda in profili nespremenjeni | nobena vrstica razlike; AI avti dobijo fiziko dirke (vrstica 8012), zato v dirki z novo fiziko vozijo novi model, na stopnji Visoka (`CSK.aiAssist`) in v slogu Običajen – kot so na `main` vozili dosedanjega. Koda AI je ista, njihova vožnja pa se je spremenila, ker se je spremenil avto pod njimi (razdelek 9). Igralčev avto in enak AI avto data na ravni ploskvi enake meritve (največja razlika: bočni pospešek 0,000 g, zavorna pot 0,00 m, 0–100 km/h 0,00 s, najvišja hitrost 0,0 km/h) |
| trki in škoda (`wallCollide`, `carCollide`, `kCollide`, `kTake`, `KV`, `applyDamage`, `XR`) | nespremenjeni | nobena vrstica razlike |
| kariera, meni, proge, definicije avtov (`js/cars/*.js`), izris | nespremenjeni | nobena datoteka igre razen `js/core.js`; v njej samo pet mest iz 2.1 |
| rekordi | ločeni po fiziki (`id@cs`, `id@nova`), nič ni izbrisano | suhi rekordi fizike nova, postavljeni z dosedanjim modelom, z novim niso primerljivi (razdelek 11) |
| napredek in nastavitve | nedotaknjeni | testna stran je ločen izvor z lastnimi shranjenimi podatki; shranjevanje na veji ni spremenjeno |

**Klasična fizika, dež, mokra cesta, sneg in led so nespremenjeni** – do bita, preverjeno z varovalom (12 dirk) in z vsemi 546 scenariji golden.

Varovalo (`node tests/nova1-varovalo.test.js`, 13/13): vsaka dirka teče s korakom 1/120 s in določenim zaporedjem ukazov; v vsakem koraku se vzamejo položaj, hitrost, smer in hitrost zasuka vseh avtov (biti, ne zaokroženo), prstni odtis pa se primerja z referenco, posneto s kodo `main` (`GAME_ROOT=<kopija main> node tests/nova1-varovalo.test.js --update`, nikoli s kodo veje).

| dirka | fizika | oprijem | voda | igralec prevozi | prstni odtis |
|---|---|---|---|---|---|
| cs suho, Jezero | cs | 1,000 | 0,00 | 1108 m | 2fb1c23f815f |
| cs suho, Toskana | cs | 1,000 | 0,00 | 1072 m | 988b926a6195 |
| cs dež, Toskana | cs | 0,650 | 1,00 | 824 m | cecca8b8bd9c |
| cs zima, Jezero | cs | 0,700 | 0,00 | 848 m | b420bee5a0a4 |
| cs led, envalira | cs | 0,200 | 0,00 | 245 m | b5946527b290 |
| nova dež, Jezero | nova | 0,650 | 1,00 | 877 m | d5d767599bb2 |
| nova rahel dež, Toskana | nova | 0,860 | 0,40 | 1075 m | 1a558aeaf635 |
| nova dež, Toskana, tovornjak | nova | 0,650 | 1,00 | 481 m | e9decb4fc08c |
| nova zima, Jezero | nova | 0,700 | 0,00 | 1013 m | 985a394e38b8 |
| nova zima in dež, Toskana | nova | 0,528 | 0,70 | 636 m | 054dfc1a50ef |
| nova sneg, makadam gora | nova | 0,450 | 0,00 | 529 m | 5ce1e7945bcb |
| nova led, envalira | nova | 0,200 | 0,00 | 303 m | 21ae1cbf3b31 |

## 4. Kako je merjeno

Vse meritve so avtomatske. Isto merilno orodje (`tools/nova/v1-meritve.js`) z istimi ukazi in istimi semeni naključnih števil teče na kodi `main` (prej) in na veji (potem). Pogoji (zapisani tudi v glavi vsake surove datoteke in v `primerjava.json`):

- fizika nova, vreme suho poletno (brez dežja, snega in ledu), korak fizike 1/120 s, gume privzete brez obrabe, gorivo privzeto;
- škoda: v krogih izklopljena, v dirkah s tekmeci polna;
- pomoč: Nizka, Srednja ali Visoka (Visoka je privzeta nastavitev igre in stopnja tekmecev), slog Običajen (privzet) ali Drseč;
- voznik: na ravni ploskvi skriptni voznik orodja z zveznim volanom (kot palica ali volan), v krogih in dirkah avtopilot igre (`aiControl`), enak za obe različici; »na tipkah« je isti avtopilot, ki volan in pedala upravlja s tipkami (tipka volana se zamenja najhitreje vsakih 8 korakov, pedala sta pritisnjena ali spuščena).

### 4.1 Ravna ploskev (`meritve.csv`)

Ravna neskončna ploskev brez nagiba. Ključi v `meritve.csv` so pri pomoči Visoka, razen ključev z »Nizka« ali »srednja« v imenu.

| preizkus | postopek | kaj se prebere | ključi |
|---|---|---|---|
| počasi do polnega volana | 1 s naravnost pri 60, 100 ali 160 km/h, nato volan enakomerno do polnega zasuka v 11 s in tako do 15 s; hitrost se drži | največji bočni pospešek (najboljše povprečje 0,5 s, dokler je hitrost v 12 %); povprečje zadnjih 4 s s polnim volanom; ob vrhu kota zdrsa spredaj in zadaj, bočni kot karoserije in ravnotežje (\|spredaj\| − \|zadaj\|); gradient podkrmarjenja: naklon premice kota sprednjih koles čez geometrijskega proti bočnemu pospešku med 15 in 60 % vrha (°/g) | `bocni60`, `bocni100`, `bocni160`, `polnVolan100`, `drsSpredaj`, `drsZadaj`, `bocniKot`, `ravnotezje`, `podkrmGrad` |
| zaviranje | polna zavora do 0,3 m/s, volan naravnost; s 100 in 200 km/h, tudi s pol pedala | pot; srednji pojemek v²/(2 · pot)/g; pri novem modelu še zdrs sprednjih koles in utripi ABS na sekundo (začetki padca tlaka na levem sprednjem kolesu) | `zavora100`, `zavora100G`, `zavora100srednja`, `zavora100nizka`, `zavora200`, `zavoraPol`, `absZdrs`, `absHz` |
| pospeševanje | poln plin z mesta, samodejni menjalnik | čas do 100 in do 200 km/h | `pospesek100`, `pospesek200` |
| najvišja hitrost | poln plin, dokler hitrost v 2 s ne zraste za manj kot 0,05 km/h (največ 150 s) | hitrost | `najHitrost` |
| ovinek, nato pedal | 4 s v stalnem ovinku s stalno hitrostjo, nato 2,5 s: spust plina ali zavora 60 % (100 km/h) ali poln plin (60 km/h) | največji dodatni zdrs karoserije z repom ven; sprememba krivine po 1 s (krivina se spreminja tudi samo s hitrostjo, zato šteje primerjava prej–potem); zavrtenje = zdrs nad 90°; bere se nad 30 km/h | `spustRep`, `zavoraRep`, `plinRep`, `spustKriv`, `zavoraKriv`, `plinKriv` in različice `Nizka` |
| ročna zavora v ovinku | 80 km/h v ovinku, ročna zavora 0,8 s, nato 5 s s hitrostjo, ki jo je pustila ročna; volan drži ali pa voznik lovi (volan vzame za 4× dodatni zdrs, ki ga vidi 0,15 s pozno; poln protivolan od zdrsa okoli 20°) | dodatni zdrs z repom ven; umiritev: od spusta ročne do takrat, ko zdrs 0,5 s ostane v 3° od stalnega; menjave strani zdrsa (za več kot 2°); največji protivolan | `rocna*`, `lovljenje*` |
| sunek | pri 100 km/h se avtu v hipu doda hitrost zasuka 2,5 rad/s (kot po udarcu v vogal); voznik lovi s protivolanom (vidi zdrs 0,15 s pozno) in avto vrača v smer ceste: umirjen z ojačanjem 2 in brez plina, grob z ojačanjem 4 in z držano hitrostjo (noga ostane na plinu) | umiritev: dokler zdrs 0,5 s ne ostane pod 2°; zavrtenje | `sunekUmiritev`, `sunekZavrtel`, `sunekGrobZavrtel` |
| sinus z zadržkom | postopek pravila za ESC: 0,7 Hz, 0,5 s zadržka na drugem vrhu, brez plina, 100 km/h | hitrost zasuka 1,75 s po koncu volana v % vrha (meja pravila: pod 20 %) | `sinus175`, `sinusZavrtel` |
| stopnica volana | 0,5 s naravnost, nato volan 0,5 za 3,5 s pri 100 km/h | čas dviga (10–90 %) in prenihaj nad povprečjem zadnjih 0,75 s | `stopnicaDvig`, `stopnicaPrenihaj` |
| zaviranje z dvema kolesoma na travi | polna zavora s 100 km/h, kolesa ene strani na travi | bočni odmik | `deljenaOdmik` |
| pas trave | volan 0,25 pri 80 km/h čez 25 m širok poševni pas trave | največji skok bočnega pospeška | `pasSkok` |
| široko na travo | 100 km/h; asfalt ±5 m, robnik 1 m, za njim trava; voznik zavije ven, dokler niso vsa štiri kolesa 1,5 s na travi, nato nazaj na sredino | največji zdrs po vrnitvi | `sirokoKot` |
| podlage (razdelek 8) | počasi do polnega volana pri 60 km/h, zaviranje s 100 km/h in pospeševanje do 60 km/h na asfaltu, robniku, travi in pesku; pri Srednja in Visoka | bočni pospešek (0,5 s, 2 s, zadnje 4 s s polnim volanom), delež asfalta, zavorna pot, čas | `podlage.csv` |

### 4.2 Krogi (`krogi.csv`, `krogi-povzetek.csv`)

- Sam na progi (Jezero in Toskana), stoječi krog in 5 letečih krogov zapored, stopnja Visoka, slog Običajen, škoda izklopljena, isto seme; voznik je avtopilot igre, ki vozi po profilu hitrosti, kakršnega igra naredi za tekmece.
- **Profil igre (1,00):** profil igre, kot je.
- **Najboljši čist profil:** profil, pomnožen s faktorjema za bočni pospešek (`kL`) in pojemek (`kB`), iskan po mreži 28 × 9 = 252 profilov (`kL` 0,25–1,60 po 0,05, `kB` 0,40–1,60 po 0,15); izbran je najhitrejši, ki je čist. Čist = prevozil vse kroge brez reševanja, stika z zidom, zavrtenja in izleta z vsemi štirimi kolesi. Profil na robu mreže je označen z `*` (najboljši bi lahko bil zunaj nje).
- **Motnja:** isti vožnji še s počasno naključno napako volana do ±0,08 polnega zasuka, s tremi semeni (3 × 5 = 15 letečih krogov).
- Povprečje, najhitrejši in najpočasnejši krog so iz 5 letečih krogov; **enakomernost** je vzorčni standardni odklon (n − 1) 5 letečih krogov, tudi v % povprečja, in razpon.

### 4.3 Dirke s tekmeci, pomoč pri driftu in ocena

**Dirke s tekmeci** (`dirke.csv`, `dirke-povzetek.csv`): 5 krogov, 7 tekmecev, isto seme, škoda polna; igralca vozi avtopilot igre na stopnji Visoka. AI in njegov profil hitrosti sta nespremenjena. Različice:

| različica | kaj |
|---|---|
| `osnova` | težavnost srednja (privzeta), igralec starta zadnji |
| `lahka`, `tezka` | težavnost lahka ali težka, igralec starta zadnji |
| `spredaj` | kot osnova, igralec starta prvi |
| `tipke` | kot osnova, igralčev avtopilot na tipkah |
| `cistIgralec` | igralčev avtopilot vozi po svojem najboljšem čistem profilu (iz 4.2: voznik, ki pozna mejo tega avta), tekmeci in njihov profil kot so |
| `cistIgralecSpredaj` | isto, igralec starta prvi |
| `profilVseh` | profil vseh avtov (tudi AI) pomnožen z igralčevima `kL` in `kB` iz najboljšega čistega profila: kaj bi tekmeci naredili, če bi njihov načrt ustrezal novemu oprijemu; to je samo poskus v merilnem orodju, igra ni spremenjena |

V dirkah s PICO TURBO, KAZE RS in VORTEX 4WD je polje tekmecev mešano (po dva VORTEX 4WD in KAZE RS, dva avta iste kategorije in en PICO TURBO), v dirkah s TIGER GT, FORMULA ORKAN in TITAN pa je 7 tekmecev z istim avtom kot igralec. Šteje se: stiki z zidom (šteje se vsak nov stik), trki med avti, zavrtenja (zdrs nad 60° pri več kot 8 m/s), sekunde z vsemi štirimi kolesi zunaj ceste, reševanja, odstopi, uvrstitev in časi krogov.

**Pomoč pri driftu** (`drsenje.csv`, `drsenje-povzetek.csv`): ravna ploskev, vse tri stopnje in oba sloga, volan na tipkah (kot ga ima večina igralcev), brez ročne zavore (igra je igralcu ne da). Manevri na tipkah: ustaljen ovinek, poln plin v ovinku (poln volan 2,5 s, nato poln plin 4 s: kot repa ven), spust plina, plin in spust, plin z volanom, držanje drifta (voznik drži rep zunaj 8 s: v pasu 12–35° šteje od 2. do 8. sekunde, največ 6 s), zaviranje v ovinku, zamah, pol volana, speljevanje in slalom, pri 70, 110 in 150 km/h (pol volana in slalom pri dveh hitrostih, speljevanje z mesta); osnove (oprijem, zavore, motor) in prehodi podlag z zveznim volanom; lovljenje zdrsa: 20, 40 ali 60° pri 70, 110 ali 150 km/h, brez pedala, s plinom ali z zavoro – 27 začetkov za vsak avto, slog in stopnjo, skupaj 972 na različico. Ujeto = zdrs pod 3° in hitrost zasuka pod 5°/s 0,3 s, v 8 s in brez zavrtenja čez 90°.

**Ocena** je samo tam, kjer obstaja zapisan cilj. V `meritve.csv` so to bočni pospešek po razredih in kot zdrsa sprednjih koles na meji pri Nizka (pasova iz naloge), zdrs koles pod ABS (10–15 %), sinus z zadržkom (pravilo za ESC: pod 20 % pri 1,75 s) in zavrtenja (brez je bolje). Ocene: »v cilju« 28 (bočni pospešek 13, zdrs pod ABS 4, sinus 6, kot zdrsa 5), »bližje cilju« 5 (vse bočni pospešek), »izven cilja« 2 (zdrs pod ABS pri TIGER GT in FORMULA ORKAN), »enako« 36 (brez zavrtenja prej in potem); 229 od 300 vrstic nima cilja in kaže samo spremembo. V `krogi-povzetek.csv` je še ocena enakomernosti (manjši odklon je boljši, razdelek 6). **Sprememba v % ni ocena:** krajša zavorna pot ali hitrejši krog nista »boljša«, prav je, kadar ustrezata avtu.

### 4.4 Omejitve in česa ni bilo mogoče izmeriti

- **Ni človeških krogov in ni ocene občutka** z igralno palico ali volanom: vse vozi avtopilot igre ali skriptni voznik. Postopek za ročni preizkus je v razdelku 12.
- **Avtopilot je determinističen:** enaki pogoji dajo enak krog, zato je odklon brez motnje skoraj 0. Razpršenost je zato izmerjena še z naključno motnjo volana (tri semena).
- **Igralec nima ročne zavore** (igra je igralcu ne da), zato meritve z ročno zavoro (`rocna*`, `lovljenje*`) merijo avto pod ročno zavoro skriptnega voznika; za igralca so samo informativne.
- **AI ni prilagojen novemu oprijemu** (čaka na vašo odobritev), zato ni meritev z AI, ki bi ustrezal novemu modelu; `profilVseh` je le poskus v merilnem orodju.
- **Zmogljivost z novo fiziko:** test zmogljivosti (`tests/golden/perf.json`) igra s privzeto, klasično fiziko. Z novo fiziko sem ga pognal na začasni kopiji, kjer je bila nastavljena fizika nova; ta sprememba ni na veji (razdelek 10).
- **`krogi.csv`** ima še vožnjo »najboljši čist leteči« (najhitrejša vožnja, ki je čista samo v letečih krogih); v tabelah ni povzeta.
- Meritve so meritve modela v igri, ne resničnih avtov; cilji realizma so iz objavljenih razponov in pravil (razdelek 15).

## 5. Rezultati na ravni ploskvi: šest avtov prej in potem

Vse številke v tem razdelku so iz `meritve.csv` (enake so v `primerjava.json`, surove v `surovo/A-prej.json.gz` in `surovo/A-potem.json.gz`). Prej in potem sta izmerjena z istim orodjem, istim avtom, na isti ravni ploskvi in z istimi vhodi (razdelek 4). **Razlika** = potem − prej, **sprememba** je v % od vrednosti prej. Pomoč je Visoka (privzeta), slog Običajen, kjer ni navedeno drugače. Stolpca »cilj« in »ocena« sta samo pri meritvah, za katere je cilj v nalogi ali v objavljenih razponih (razdelek 15). **Sprememba v % sama ni ocena:** prej je bil oprijem arkadni (1,78–3,28 g), zato sta velik padec bočnega pospeška in daljša zavorna pot pričakovana posledica realnega oprijema, ne poslabšanje.

**Vožnja na ravnini (pomoč Visoka, slog Običajen): prej → potem**

| vozilo | bočni pospešek 100 km/h (g) | 100–0 km/h (m) | 0–100 km/h (s) | gradient podkrmarjenja (°/g) | spust plina v ovinku: rep ven (°) | stopnica volana: prenihaj (%) | kot zdrsa spredaj na meji, Nizka (°) |
|---|---|---|---|---|---|---|---|
| pico – cestni avto (FF) | 2,286 → 0,987 | 23,94 → 36,40 | 3,29 → 5,34 | −0,26 → 1,05 | 3,94 → 0,61 | 10,7 → 16,1 | 7,06 → 7,31 |
| kaze – športni RWD | 2,205 → 1,042 | 23,90 → 35,15 | 3,58 → 3,87 | −0,29 → 0,81 | 3,44 → 0,40 | 11,3 → 12,5 | 7,20 → 6,47 |
| vortex – športni AWD | 2,344 → 1,102 | 23,87 → 33,47 | 2,88 → 2,29 | −0,26 → 0,77 | 3,90 → 0,39 | 9,2 → 11,0 | 7,18 → 6,48 |
| tiger – GT dirkalnik | 2,550 → 1,579 | 21,09 → 27,34 | 2,92 → 2,39 | −0,25 → 0,35 | 3,81 → 0,18 | 6,5 → 3,1 | 7,14 → 5,22 |
| formula – formula | 2,799 → 1,962 | 18,34 → 21,63 | 2,52 → 2,08 | −0,26 → 0,23 | 2,37 → 0,01 | 1,2 → 0,1 | 7,11 → 4,47 |
| titan – tovornjak | 1,845 → 0,783 | 31,65 → 45,21 | 7,28 → 5,13 | −0,45 → 2,06 | 1,22 → 0,42 | 9,9 → 16,0 | 7,48 → 7,95 |

**Krogi: povprečje petih zaporednih letečih krogov, avtopilot igre, pomoč Visoka (s): prej → potem**

| vozilo | Jezero, profil igre | Jezero, najboljši čist profil | Toskana, profil igre | Toskana, najboljši čist profil |
|---|---|---|---|---|
| pico – cestni avto (FF) | 45,14 → 76,62 (+69,7 %) | 42,73 → 59,87 (+40,1 %) | 44,01 → 69,67 (+58,3 %) | 41,53 → 58,42 (+40,7 %) |
| kaze – športni RWD | 45,14 → 77,17 (+71,0 %) | 42,84 → 57,55 (+34,3 %) | 44,24 → 65,75 (+48,6 %) | 42,08 → 55,58 (+32,1 %) |
| vortex – športni AWD | 44,50 → 67,09 (+50,8 %) | 42,02 → 54,70 (+30,2 %) | 43,40 → 61,67 (+42,1 %) | 40,79 → 52,31 (+28,2 %) |
| tiger – GT dirkalnik | 41,47 → 52,37 (+26,3 %) | 38,64 → 46,35 (+20,0 %) | 41,38 → 47,83 (+15,6 %) | 38,32 → 45,16 (+17,9 %) |
| formula – formula | 39,23 → 40,10 (+2,2 %) | 35,21 → 40,04 (+13,7 %) | 39,78 → 40,67 (+2,2 %) | 36,50 → 39,64 (+8,6 %) |
| titan – tovornjak | 55,36 → 86,33 (+55,9 %) | 51,53 → 65,98 (+28,0 %) | 53,87 → 75,87 (+40,9 %) | 50,23 → 63,88 (+27,2 %) |

### 5.1 Bočni pospešek (zahtevana meritev 1)

**Največji bočni pospešek, 60 km/h** (g)

| vozilo | prej | potem | razlika | sprememba | cilj | ocena |
|---|---:|---:|---:|---:|---|---|
| pico – cestni avto (FF) | 2,335 | 0,993 | −1,342 | −57,5 % | 0,95–1,05 g (naloga) | v cilju |
| kaze – športni RWD | 2,179 | 1,043 | −1,136 | −52,1 % | 1,05–1,20 g (naloga) | bližje cilju |
| vortex – športni AWD | 2,353 | 1,107 | −1,246 | −53,0 % | 1,05–1,20 g (naloga) | v cilju |
| tiger – GT dirkalnik | 2,415 | 1,539 | −0,876 | −36,3 % | 1,30–1,60 g (naloga) | v cilju |
| formula – formula | 2,369 | 1,823 | −0,546 | −23,0 % | 1,60–1,80 g (naloga) | bližje cilju |
| titan – tovornjak | 1,783 | 0,781 | −1,002 | −56,2 % | 0,70–0,85 g (naloga) | v cilju |

**Največji bočni pospešek, 100 km/h** (g)

| vozilo | prej | potem | razlika | sprememba | cilj | ocena |
|---|---:|---:|---:|---:|---|---|
| pico – cestni avto (FF) | 2,286 | 0,987 | −1,299 | −56,8 % | 0,95–1,05 g (naloga) | v cilju |
| kaze – športni RWD | 2,205 | 1,042 | −1,163 | −52,7 % | 1,05–1,20 g (naloga) | bližje cilju |
| vortex – športni AWD | 2,344 | 1,102 | −1,242 | −53,0 % | 1,05–1,20 g (naloga) | v cilju |
| tiger – GT dirkalnik | 2,550 | 1,579 | −0,971 | −38,1 % | 1,30–1,60 g (naloga) | v cilju |
| formula – formula | 2,799 | 1,962 | −0,837 | −29,9 % | ≥ 1,6 g (mehanski oprijem 1,6–1,8 g + podtlak pri hitrosti; naloga) | v cilju |
| titan – tovornjak | 1,845 | 0,783 | −1,062 | −57,6 % | 0,70–0,85 g (naloga) | v cilju |

**Največji bočni pospešek, 160 km/h** (g)

| vozilo | prej | potem | razlika | sprememba | cilj | ocena |
|---|---:|---:|---:|---:|---|---|
| pico – cestni avto (FF) | 2,258 | 0,997 | −1,261 | −55,8 % | 0,95–1,05 g (naloga) | v cilju |
| kaze – športni RWD | 2,234 | 1,041 | −1,193 | −53,4 % | 1,05–1,20 g (naloga) | bližje cilju |
| vortex – športni AWD | 2,356 | 1,096 | −1,260 | −53,5 % | 1,05–1,20 g (naloga) | v cilju |
| tiger – GT dirkalnik | 2,766 | 1,683 | −1,083 | −39,2 % | 1,30–1,60 g (naloga) | bližje cilju |
| formula – formula | 3,281 | 2,215 | −1,066 | −32,5 % | ≥ 1,6 g (mehanski oprijem 1,6–1,8 g + podtlak pri hitrosti; naloga) | v cilju |
| titan – tovornjak | 1,906 | 0,796 | −1,110 | −58,2 % | 0,70–0,85 g (naloga) | v cilju |

_Opomba: tiger: tiger ima podtlak (aero v definiciji avta): oprijem raste s hitrostjo, pas je mehanski._

| vozilo | Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h (g) |
|---|---|
| pico – cestni avto (FF) | 2,218 → 0,986 (−55,5 %) |
| kaze – športni RWD | 2,149 → 1,039 (−51,7 %) |
| vortex – športni AWD | 2,293 → 1,099 (−52,1 %) |
| tiger – GT dirkalnik | 2,487 → 1,577 (−36,6 %) |
| formula – formula | 2,751 → 1,960 (−28,8 %) |
| titan – tovornjak | 1,809 → 0,780 (−56,9 %) |

- Prej je imel vsak avto pri vseh hitrostih 1,78–3,28 g, tudi cestni avto (2,286 g pri 100 km/h) in tovornjak (1,845 g). Potem je vrstni red razredov tak kot v resnici: tovornjak 0,783 g, cestni 0,987 g, športna 1,042 in 1,102 g, GT 1,579 g, formula 1,962 g (vse pri 100 km/h).
- Avti brez podtlaka imajo potem pri 60, 100 in 160 km/h skoraj enak oprijem (PICO TURBO 0,993 / 0,987 / 0,997 g). Pri TIGER GT (1,539 → 1,683 g) in FORMULA ORKAN (1,823 → 2,215 g) oprijem s hitrostjo raste, ker imata v definiciji avta podtlak.
- Ocena: 13 od 18 v cilju, 5 bližje cilju. KAZE RS je pri vseh treh hitrostih malo pod pasom športnega avta (1,043, 1,042, 1,041 g; pas 1,05–1,20 g). TIGER GT pri 160 km/h (1,683 g) in FORMULA ORKAN pri 60 km/h (1,823 g) sta malo nad pasom: pas velja za mehanski oprijem, oba pa imata podtlak (FORMULA ORKAN še `mu` na vrhu razpona razreda). Odpravo predlagam v razdelku 14; pasov nisem širil.
- **Poln volan** zadnje 4 s preizkusa: bočni pospešek ostane na 99,6–99,9 % vrha (prej 97,0–98,3 %). Pomoč Visoka drži sprednji kolesi malo pod vrhom gume (5.7), zato preveč zavrten volan avta ne »odpelje« naravnost.

### 5.2 Zaviranje (zahtevana meritev 2)

**Zavorna pot 100–0 km/h** (m)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 23,94 | 36,40 | +12,46 | +52,0 % |
| kaze – športni RWD | 23,90 | 35,15 | +11,25 | +47,1 % |
| vortex – športni AWD | 23,87 | 33,47 | +9,60 | +40,2 % |
| tiger – GT dirkalnik | 21,09 | 27,34 | +6,25 | +29,6 % |
| formula – formula | 18,34 | 21,63 | +3,29 | +17,9 % |
| titan – tovornjak | 31,65 | 45,21 | +13,56 | +42,8 % |

**Srednji pojemek 100–0 km/h** (g)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 1,643 | 1,080 | −0,563 | −34,3 % |
| kaze – športni RWD | 1,645 | 1,119 | −0,526 | −32,0 % |
| vortex – športni AWD | 1,648 | 1,175 | −0,473 | −28,7 % |
| tiger – GT dirkalnik | 1,864 | 1,439 | −0,425 | −22,8 % |
| formula – formula | 2,144 | 1,819 | −0,325 | −15,2 % |
| titan – tovornjak | 1,243 | 0,870 | −0,373 | −30,0 % |

**Zavorna pot 100–0 km/h, pomoč Nizka** (m)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 23,94 | 38,22 | +14,28 | +59,6 % |
| kaze – športni RWD | 23,90 | 37,13 | +13,23 | +55,4 % |
| vortex – športni AWD | 23,87 | 35,65 | +11,78 | +49,4 % |
| tiger – GT dirkalnik | 21,09 | 29,87 | +8,78 | +41,6 % |
| formula – formula | 18,34 | 23,21 | +4,87 | +26,6 % |
| titan – tovornjak | 31,65 | 47,41 | +15,76 | +49,8 % |

**Srednji zdrs sprednjih koles med zaviranjem (ABS)** (delež)

| vozilo | prej | potem | razlika | sprememba | cilj | ocena |
|---|---:|---:|---:|---:|---|---|
| pico – cestni avto (FF) | — | 0,127 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju |
| kaze – športni RWD | — | 0,111 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju |
| vortex – športni AWD | — | 0,111 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju |
| tiger – GT dirkalnik | — | 0,093 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | izven cilja |
| formula – formula | — | 0,084 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | izven cilja |
| titan – tovornjak | — | 0,138 | — | — | 0,10–0,15 (naloga: ABS drži zdrs okoli vrha) | v cilju |

_Opomba: stari model te številke nima._

**Utripanje ABS** (Hz)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | — | 8,9 | — | — |
| kaze – športni RWD | — | 16,0 | — | — |
| vortex – športni AWD | — | 10,7 | — | — |
| tiger – GT dirkalnik | — | 16,8 | — | — |
| formula – formula | — | 13,8 | — | — |
| titan – tovornjak | — | 12,3 | — | — |

_Opomba: stari model te številke nima._

| vozilo | Zavorna pot 100–0 km/h, pomoč Srednja (m) | Zavorna pot 200–0 km/h (m) | Pol zavore 100–0 km/h (m) |
|---|---|---|---|
| pico – cestni avto (FF) | 23,94 → 36,40 (+52,0 %) | 86,15 → 126,71 (+47,1 %) | 43,58 → 47,71 (+9,5 %) |
| kaze – športni RWD | 23,90 → 35,15 (+47,1 %) | 85,72 → 122,93 (+43,4 %) | 43,47 → 47,46 (+9,2 %) |
| vortex – športni AWD | 23,87 → 33,47 (+40,2 %) | 85,30 → 116,07 (+36,1 %) | 43,36 → 47,36 (+9,2 %) |
| tiger – GT dirkalnik | 21,09 → 27,34 (+29,6 %) | 76,14 → 90,85 (+19,3 %) | 38,43 → 41,89 (+9,0 %) |
| formula – formula | 18,34 → 21,63 (+17,9 %) | 62,09 → 69,19 (+11,4 %) | 32,68 → 35,61 (+9,0 %) |
| titan – tovornjak | 31,65 → 45,21 (+42,8 %) | 102,79 → 133,67 (+30,0 %) | 55,51 → 60,66 (+9,3 %) |

- **100–0 km/h:** prej 18,34–31,65 m, potem 21,63–45,21 m (srednji pojemek 0,870–1,819 g). Vse poti so v razponih testa `nova1` (cestni 33–42 m, športni 31–38 m, GT 24–32 m, formula 17–26 m, tovornjak 40–60 m; viri v razdelku 15). Prej je bil pojemek 1,243–2,144 g, kar je več, kot zmorejo cestne gume.
- **Stopnje pomoči:** Srednja in Visoka imata enaka praga ABS-a ter enaki hitrosti spusta in vrnitve tlaka; razlikujeta se le v najmanjšem deležu tlaka (1.5), ki na izmerjeno pot ne vpliva: poti sta enaki (21,63–45,21 m). Nizka ima grob ABS, ki kolesu za hip dovoli blokado (razdelek 1.4): pot je daljša za 1,58–2,53 m (4,9–9,3 %). Prej je bila pot na vseh stopnjah enaka (18,34–31,65 m), ker dosedanji model ABS ni imel.
- **ABS** drži srednji zdrs sprednjih koles na 0,084–0,138 in utripa z 8,9–16,8 Hz (frekvenca izhaja iz končnih hitrosti spusta in vrnitve tlaka, razdelek 1.4). Štirje avti so v cilju 0,10–0,15. TIGER GT (0,093) in FORMULA ORKAN (0,084) sta malo pod njim. **Verjetni vzrok (ni preverjeno z ločeno meritvijo):** zavorna sila je ista kot v klasični fiziki (KC.brk 0,62 × zavore avta; izračun iz podatkov igre: 1,61 g pri PICO TURBO, KAZE RS in VORTEX 4WD, 1,85 g TIGER GT, 2,10 g FORMULA ORKAN, 1,13 g TITAN). Gume prenesejo vzdolžno `mu × kx` = 1,20 / 1,24 / 1,33 / 1,86 / 2,18 / 0,92 g (isti vrstni red; FORMULA ORKAN brez podtlaka). Pri štirih avtih so zavore močnejše od gum in ABS dela na pragu. Pri dveh avtih s slick gumami pa je zavorna sila komaj enaka oprijemu gum, pri FORMULA ORKAN s podtlakom celo manjša, zato kolesa redko pridejo do praga ABS. Zavorne sile nisem spreminjal (skupna je s klasično fiziko).
- **200–0 km/h:** prej 62,1–102,8 m, potem 69,2–133,7 m. Najmanj se je podaljšala pri FORMULA ORKAN (+11,4 %), ker ji pri visoki hitrosti podtlak doda oprijem.
- **Pol zavore (pedal 0,5) 100–0 km/h:** pot je pri vseh avtih daljša za 9,0–9,5 % (srednji pojemek prej 0,708–1,203 g, potem 0,648–1,104 g). Pol zavore ne doseže meje gum, zato pot določa zavorna sila. Ta mora zdaj ustaviti še vrteče mase, ki jih je 9 % mase avta (razdelek 1.4), zato je podaljšanje skoraj enako pri vseh šestih avtih. To je fizikalno pravilno. Tekmeci zavirajo sorazmerno s presežkom hitrosti, torej pogosto delno (`aiControl`), zato je to eden od možnih prispevkov k poznemu zaviranju AI (razdelek 9; ločeno ni izmerjeno).

### 5.3 Pospeševanje in najvišja hitrost (zahtevana meritev 3)

**Pospešek 0–100 km/h** (s)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 3,29 | 5,34 | +2,05 | +62,3 % |
| kaze – športni RWD | 3,58 | 3,87 | +0,29 | +8,1 % |
| vortex – športni AWD | 2,88 | 2,29 | −0,59 | −20,5 % |
| tiger – GT dirkalnik | 2,92 | 2,39 | −0,53 | −18,2 % |
| formula – formula | 2,52 | 2,08 | −0,44 | −17,5 % |
| titan – tovornjak | 7,28 | 5,13 | −2,15 | −29,5 % |

| vozilo | Pospešek 0–200 km/h (s) | Najvišja hitrost (km/h) |
|---|---|---|
| pico – cestni avto (FF) | 9,70 → 13,39 (+38,0 %) | 226,3 → 225,8 (−0,2 %) |
| kaze – športni RWD | 10,04 → 11,28 (+12,4 %) | 224,7 → 224,3 (−0,2 %) |
| vortex – športni AWD | 9,52 → 9,72 (+2,1 %) | 221,5 → 221,4 (0,0 %) |
| tiger – GT dirkalnik | 6,47 → 6,29 (−2,8 %) | 256,3 → 256,1 (−0,1 %) |
| formula – formula | 4,93 → 4,00 (−18,9 %) | 281,6 → 281,3 (−0,1 %) |
| titan – tovornjak | — → — | 158,0 → 158,0 (0,0 %) |

**Pospešek 0–100 km/h po stopnjah pomoči (s), iz surovih izpisov** (`ravnina.<avto>.pospesek`)

| vozilo | prej: Nizka / Srednja / Visoka | potem: Nizka / Srednja / Visoka |
|---|---|---|
| PICO TURBO (FF) | 3,29 / 3,29 / 3,29 | 5,60 / 5,44 / 5,34 |
| KAZE RS (RWD) | 3,58 / 3,58 / 3,58 | 4,13 / 3,97 / 3,87 |
| VORTEX 4WD (AWD) | 2,88 / 2,88 / 2,88 | 2,37 / 2,32 / 2,29 |
| TIGER GT | 2,92 / 2,92 / 2,92 | 2,59 / 2,47 / 2,39 |
| FORMULA ORKAN | 2,52 / 2,52 / 2,52 | 2,27 / 2,16 / 2,08 |
| TITAN | 7,28 / 7,28 / 7,28 | 5,44 / 5,25 / 5,13 |

- Prej je bil pospešek na vseh stopnjah enak. Potem je Visoka najhitrejša, ker nadzor zdrsa drži gnani kolesi najbližje vrhu gume. Na Nizka se kolesa bolj zavrtijo in avto je počasnejši.
- **PICO TURBO** je počasnejši (3,29 → 5,34 s). Poganjata ga samo sprednji kolesi, ki se pri speljevanju razbremenita (prenos teže nazaj), zato ga omejuje oprijem sprednje osi. Izračun z vso maso na gnanih kolesih (glej spodaj) zanj ne velja. KAZE RS (pogon zadaj, kamor se teža pri speljevanju prenese) je počasnejši le za 8,1 % (3,58 → 3,87 s).
- **VORTEX 4WD, TIGER GT, FORMULA ORKAN in TITAN** so hitrejši kot prej (čas −20,5 %, −18,2 %, −17,5 %, −29,5 %). Moč motorja je v igri pomnožena s PWR_MULT 1,75. To konstanto uporabljajo tudi klasična fizika, dosedanji model in AI, zato je nisem spreminjal. **Izračun** za VORTEX 4WD: z nazivno močjo bi bil 0–100 km/h (omejen z močjo in z oprijemom vseh štirih koles) 2,44 s, s PWR_MULT 1,75 2,13 s; zgornja meja oprijema je 13,0 m/s². Izmerjenih 2,29 s je med obema izračunoma. Kratki časi 0–100 km/h so torej posledica moči igre, ne gum (razdelek 11).
- **Najvišja hitrost** se je spremenila za največ 0,5 km/h (zračni upor in moč sta ista). TITAN 200 km/h ne doseže (najvišja hitrost 158,0 km/h), zato zanj 0–200 ni podatka.

### 5.4 Podkrmarjenje (zahtevana meritev 4)

**Gradient podkrmarjenja, 100 km/h** (°/g)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | −0,26 | 1,05 | +1,31 | +503,8 % |
| kaze – športni RWD | −0,29 | 0,81 | +1,10 | +379,3 % |
| vortex – športni AWD | −0,26 | 0,77 | +1,03 | +396,2 % |
| tiger – GT dirkalnik | −0,25 | 0,35 | +0,60 | +240,0 % |
| formula – formula | −0,26 | 0,23 | +0,49 | +188,5 % |
| titan – tovornjak | −0,45 | 2,06 | +2,51 | +557,8 % |

**Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari)** (°)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 0,92 | 2,06 | +1,14 | +123,9 % |
| kaze – športni RWD | 0,52 | 1,63 | +1,11 | +213,5 % |
| vortex – športni AWD | 0,75 | 1,74 | +0,99 | +132,0 % |
| tiger – GT dirkalnik | 0,56 | 1,23 | +0,67 | +119,6 % |
| formula – formula | 0,13 | 0,99 | +0,86 | +661,5 % |
| titan – tovornjak | −0,56 | 2,66 | +3,22 | +575,0 % |

**Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s** (×)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 2,994 | 1,329 | −1,665 | −55,6 % |
| kaze – športni RWD | 3,079 | 1,366 | −1,713 | −55,6 % |
| vortex – športni AWD | 3,366 | 1,566 | −1,800 | −53,5 % |
| tiger – GT dirkalnik | 3,769 | 1,852 | −1,917 | −50,9 % |
| formula – formula | 3,958 | 2,289 | −1,669 | −42,2 % |
| titan – tovornjak | 2,283 | 1,329 | −0,954 | −41,8 % |

_Opomba: krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem._

| vozilo | Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko) (×) | Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s (×) |
|---|---|---|
| pico – cestni avto (FF) | 0,445 → 0,578 (+29,9 %) | 0,255 → 0,247 (−3,1 %) |
| kaze – športni RWD | 0,439 → 0,618 (+40,8 %) | 0,677 → 0,478 (−29,4 %) |
| vortex – športni AWD | 0,353 → 0,391 (+10,8 %) | 0,333 → 0,391 (+17,4 %) |
| tiger – GT dirkalnik | 0,410 → 0,454 (+10,7 %) | 0,899 → 0,386 (−57,1 %) |
| formula – formula | 0,462 → 0,409 (−11,5 %) | 1,345 → 0,363 (−73,0 %) |
| titan – tovornjak | 0,662 → 0,698 (+5,4 %) | 0,854 → 0,565 (−33,8 %) |

- **Gradient podkrmarjenja** je izmerjen tako kot v ustaljenem krožnem preizkusu (ISO 4138): kot sprednjih koles nad geometrijskim kotom (medosna razdalja / polmer) proti bočnemu pospešku, premica čez 15–60 % vrha. Prej je bil pri vseh avtih negativen (−0,45 do −0,25 °/g): avto je z rastočim bočnim pospeškom rahlo prekrmaril. Potem je pri vseh pozitiven (0,23–2,06 °/g), kot pri resničnih avtih. Največ podkrmari tovornjak (2,06 °/g), sledijo cestni (1,05), športna (0,81 in 0,77), GT (0,35) in formula (0,23 °/g, skoraj nevtralna).
- **Ravnotežje na meji** (kot zdrsa sprednjih koles − zadnjih): potem 0,99–2,66°, kar pomeni, da pri vseh avtih prva popusti sprednja os. Prej je bilo −0,56 do 0,92° (TITAN je na meji prekrmaril).
- **Zavora 60 % v ovinku pri 100 km/h:** krivina poti po 1 s je prej zrasla 2,28–3,96-krat, potem 1,33–2,29-krat. Krivina pri zaviranju zraste že zato, ker avto upočasni (pri istem bočnem pospešku je krivina obratno sorazmerna s kvadratom hitrosti). Potem zraste manj, ker sprednji gumi del oprijema porabita za zaviranje (elipsa trenja). Prej se je pri cestnem, obeh športnih in GT avtu ob zaviranju v ovinku zasukal tudi avto sam (rep ven 9,4–10,0°, 5.5).
- **Poln plin v ovinku pri 60 km/h:** krivina pod 1 pomeni, da gre avto na široko (tudi zato, ker pospeši). Pri Visoka sta prej in potem podobna (0,35–0,66 → 0,39–0,70). Pri Nizka je prej FORMULA ORKAN ovinek zaprla (1,345), ker ji je rep ušel za 25,0°. Potem gre na široko (0,363), rep je ven 11,4°, zavrtel se ni.

### 5.5 Prekrmarjenje (zahtevana meritev 5)

**Spust plina v ovinku (100 km/h): rep ven** (°)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 3,94 | 0,61 | −3,33 | −84,5 % |
| kaze – športni RWD | 3,44 | 0,40 | −3,04 | −88,4 % |
| vortex – športni AWD | 3,90 | 0,39 | −3,51 | −90,0 % |
| tiger – GT dirkalnik | 3,81 | 0,18 | −3,63 | −95,3 % |
| formula – formula | 2,37 | 0,01 | −2,36 | −99,6 % |
| titan – tovornjak | 1,22 | 0,42 | −0,80 | −65,6 % |

**Zavora 60 % v ovinku (100 km/h): rep ven** (°)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 9,95 | 0,00 | −9,95 | −100,0 % |
| kaze – športni RWD | 9,42 | 0,03 | −9,39 | −99,7 % |
| vortex – športni AWD | 10,03 | 0,34 | −9,69 | −96,6 % |
| tiger – GT dirkalnik | 9,42 | 0,29 | −9,13 | −96,9 % |
| formula – formula | 0,00 | 0,06 | +0,06 | — |
| titan – tovornjak | 1,61 | 0,18 | −1,43 | −88,8 % |

**Poln plin v ovinku (60 km/h): rep ven** (°)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 0,02 | 1,23 | +1,21 | +6050,0 % |
| kaze – športni RWD | 0,10 | 2,40 | +2,30 | +2300,0 % |
| vortex – športni AWD | 0,09 | 1,75 | +1,66 | +1844,4 % |
| tiger – GT dirkalnik | 0,99 | 3,17 | +2,18 | +220,2 % |
| formula – formula | 2,61 | 4,75 | +2,14 | +82,0 % |
| titan – tovornjak | 0,08 | 2,61 | +2,53 | +3162,5 % |

**Poln plin v ovinku, pomoč Nizka: rep ven** (°)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 0,05 | 0,71 | +0,66 | +1320,0 % |
| kaze – športni RWD | 21,01 | 10,60 | −10,41 | −49,5 % |
| vortex – športni AWD | 0,11 | 6,46 | +6,35 | +5772,7 % |
| tiger – GT dirkalnik | 21,22 | 10,21 | −11,01 | −51,9 % |
| formula – formula | 24,99 | 11,36 | −13,63 | −54,5 % |
| titan – tovornjak | 25,71 | 11,13 | −14,58 | −56,7 % |

| vozilo | Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje) (×) | Spust plina v ovinku, pomoč Nizka: rep ven (°) |
|---|---|---|
| pico – cestni avto (FF) | 1,345 → 1,208 (−10,2 %) | 5,56 → 0,65 (−88,3 %) |
| kaze – športni RWD | 1,336 → 1,208 (−9,6 %) | 4,45 → 0,45 (−89,9 %) |
| vortex – športni AWD | 1,351 → 1,213 (−10,2 %) | 5,17 → 0,45 (−91,3 %) |
| tiger – GT dirkalnik | 1,352 → 1,203 (−11,0 %) | 4,99 → 0,21 (−95,8 %) |
| formula – formula | 1,453 → 1,287 (−11,4 %) | 2,36 → 0,02 (−99,2 %) |
| titan – tovornjak | 1,377 → 1,286 (−6,6 %) | 0,10 → 0,49 (+390,0 %) |

- **Spust plina v ovinku pri 100 km/h** (na 92 % meje): prej je rep šel ven za 1,22–3,94°, potem za 0,01–0,61°. Avto se ob spustu zapre v ovinek (krivina ×1,20–1,29), ker se teža prenese naprej, rep pa skoraj ne zdrsne. Največ ga ima PICO TURBO (0,61°). Pri Nizka je potem 0,02–0,65° (prej 0,10–5,56°). Ali je to na sami meji dovolj živahno, pokaže šele ročna vožnja (razdelek 12).
- **Zavora 60 % v ovinku:** prej je rep pri cestnem, obeh športnih in GT avtu šel ven za 9,42–10,03°, potem pri vseh šestih 0,00–0,34°. Razmerje zavor je nagnjeno naprej (sprednji kolesi dosežeta mejo prvi), ABS pa preprečuje blokado, zato zaviranje v ovinku ostane stabilno.
- **Poln plin v ovinku pri 60 km/h:** pri Visoka prej 0,02–2,61°, potem 1,23–4,75°: nadzorovano prekrmarjenje s plinom, največ pri FORMULA ORKAN (4,75°) in TIGER GT (3,17°), ki imata največ moči na maso. Pri Nizka (nadzor zdrsa ohlapen) se razredi zdaj jasno ločijo: sprednji pogon 0,71°, štirikolesni 6,46°, zadnji pogon 10,21–11,36°. Prej je pri istih štirih avtih z zadnjim pogonom rep ušel za 21,01–25,71°, pri PICO TURBO in VORTEX 4WD pa skoraj nič (0,05 in 0,11°).

### 5.6 Stabilnost (zahtevana meritev 6)

**Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha)** (%)

| vozilo | prej | potem | razlika | sprememba | cilj | ocena |
|---|---:|---:|---:|---:|---|---|
| pico – cestni avto (FF) | 0,0 | 0,0 | 0,0 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| kaze – športni RWD | 0,0 | 0,0 | 0,0 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| vortex – športni AWD | 0,0 | 0,0 | 0,0 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| tiger – GT dirkalnik | 0,0 | 0,0 | 0,0 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| formula – formula | 0,0 | 0,0 | 0,0 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |
| titan – tovornjak | 0,0 | 0,0 | 0,0 | — | < 20 % (pravilo za ESC, sinus z zadržkom) | v cilju |

**Stopnica volana: prenihaj zasuka** (%)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 10,7 | 16,1 | +5,4 | +50,5 % |
| kaze – športni RWD | 11,3 | 12,5 | +1,2 | +10,6 % |
| vortex – športni AWD | 9,2 | 11,0 | +1,8 | +19,6 % |
| tiger – GT dirkalnik | 6,5 | 3,1 | −3,4 | −52,3 % |
| formula – formula | 1,2 | 0,1 | −1,1 | −91,7 % |
| titan – tovornjak | 9,9 | 16,0 | +6,1 | +61,6 % |

**Močan sunek (2,5 rad/s), umirjen voznik: umiritev** (s)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 0,69 | 0,48 | −0,21 | −30,4 % |
| kaze – športni RWD | 0,73 | 0,49 | −0,24 | −32,9 % |
| vortex – športni AWD | 0,72 | 0,47 | −0,25 | −34,7 % |
| tiger – GT dirkalnik | 0,68 | 0,35 | −0,33 | −48,5 % |
| formula – formula | 0,60 | 0,23 | −0,37 | −61,7 % |
| titan – tovornjak | 0,84 | 0,64 | −0,20 | −23,8 % |

| vozilo | Stopnica volana: odziv 10–90 % (s) | Sinus z zadržkom: zavrtel (da/ne) | Močan sunek, umirjen voznik: zavrtel (da/ne) | Močan sunek, grob voznik (plin ostane): zavrtel (da/ne) |
|---|---|---|---|---|
| pico – cestni avto (FF) | 0,092 → 0,125 (+35,9 %) | ne → ne | ne → ne | ne → ne |
| kaze – športni RWD | 0,100 → 0,125 (+25,0 %) | ne → ne | ne → ne | ne → ne |
| vortex – športni AWD | 0,100 → 0,125 (+25,0 %) | ne → ne | ne → ne | ne → ne |
| tiger – GT dirkalnik | 0,100 → 0,117 (+17,0 %) | ne → ne | ne → ne | ne → ne |
| formula – formula | 0,108 → 0,117 (+8,3 %) | ne → ne | ne → ne | ne → ne |
| titan – tovornjak | 0,108 → 0,142 (+31,5 %) | ne → ne | ne → ne | ne → ne |

- **Sinus z zadržkom** (postopek za ESC po FMVSS 126 in UN R140: 0,7 Hz, zadržek 0,5 s; merilo: zasuk 1 s po koncu < 35 % vrha, 1,75 s po koncu < 20 %): 0 % pri vseh avtih, prej in potem, brez zavrtenja.
- **Stopnica volana** (ISO 7401): odziv 10–90 % je prej 0,092–0,108 s, potem 0,117–0,142 s; zakasnitev gume (relaksacijska dolžina) doda nekaj stotink. Prenihaj zasuka je potem 0,1–16,1 % (prej 1,2–11,3 %). Pri TIGER GT in FORMULA ORKAN se je zmanjšal, pri PICO TURBO (10,7 → 16,1 %) in TITAN (9,9 → 16,0 %) povečal. To pomeni manj dušen zasuk pri teh dveh avtih; je med znanimi pomanjkljivostmi (razdelek 11).
- **Močan sunek zasuka** (2,5 rad/s pri 100 km/h, kot po udarcu v vogal): umirjen voznik avto umiri v 0,23–0,64 s (prej 0,60–0,84 s); zasuk zdaj duši bočna sila zadnjih gum. Zavrtel se ni noben avto, niti z grobim voznikom, ki drži hitrost.

### 5.7 Oprijem in zdrs gum (zahtevana meritev 7)

**Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume)** (°)

| vozilo | prej | potem | razlika | sprememba | cilj | ocena |
|---|---:|---:|---:|---:|---|---|
| pico – cestni avto (FF) | 7,06 | 7,31 | +0,25 | +3,5 % | 5–8° (naloga) | v cilju |
| kaze – športni RWD | 7,20 | 6,47 | −0,73 | −10,1 % | 5–8° (naloga) | v cilju |
| vortex – športni AWD | 7,18 | 6,48 | −0,70 | −9,7 % | 5–8° (naloga) | v cilju |
| tiger – GT dirkalnik | 7,14 | 5,22 | −1,92 | −26,9 % | 4–6° (naloga) | v cilju |
| formula – formula | 7,11 | 4,47 | −2,64 | −37,1 % | 4–6° (naloga) | v cilju |
| titan – tovornjak | 7,48 | 7,95 | +0,47 | +6,3 % | — | — |

**Kot zdrsa zadnjih koles na meji, 100 km/h** (°)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 6,16 | 4,10 | −2,06 | −33,4 % |
| kaze – športni RWD | 6,48 | 3,73 | −2,75 | −42,4 % |
| vortex – športni AWD | 6,29 | 3,62 | −2,67 | −42,4 % |
| tiger – GT dirkalnik | 6,41 | 3,09 | −3,32 | −51,8 % |
| formula – formula | 6,80 | 2,79 | −4,01 | −59,0 % |
| titan – tovornjak | 7,73 | 3,93 | −3,80 | −49,2 % |

_Opomba: brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume._

**Bočni kot karoserije na meji, 100 km/h** (°)

| vozilo | prej | potem | razlika | sprememba |
|---|---:|---:|---:|---:|
| pico – cestni avto (FF) | 17,93 | 3,08 | −14,85 | −82,8 % |
| kaze – športni RWD | 17,96 | 2,73 | −15,23 | −84,8 % |
| vortex – športni AWD | 18,45 | 2,52 | −15,93 | −86,3 % |
| tiger – GT dirkalnik | 19,55 | 1,45 | −18,10 | −92,6 % |
| formula – formula | 20,60 | 0,35 | −20,25 | −98,3 % |
| titan – tovornjak | 16,20 | 2,75 | −13,45 | −83,0 % |

| vozilo | Kot zdrsa sprednjih koles na meji, 100 km/h (°) | Prehod čez travo (pas): največji skok bočnega pospeška (g) | Zaviranje z enima kolesoma na travi: odmik (m) | Široko na travo in nazaj: največji zdrs ob vrnitvi (°) |
|---|---|---|---|---|
| pico – cestni avto (FF) | 7,09 → 6,16 (−13,1 %) | 2,457 → 0,128 (−94,8 %) | 0,29 → 0,04 (−86,2 %) | 1,41 → 0,69 (−51,1 %) |
| kaze – športni RWD | 7,00 → 5,35 (−23,6 %) | 1,475 → 0,268 (−81,8 %) | 0,29 → 0,09 (−69,0 %) | 1,44 → 0,55 (−61,8 %) |
| vortex – športni AWD | 7,04 → 5,35 (−24,0 %) | 2,770 → 0,363 (−86,9 %) | 0,24 → 0,09 (−62,5 %) | 1,40 → 0,49 (−65,0 %) |
| tiger – GT dirkalnik | 6,97 → 4,32 (−38,0 %) | 2,711 → 0,485 (−82,1 %) | 0,26 → 0,20 (−23,1 %) | 1,33 → 0,17 (−87,2 %) |
| formula – formula | 6,93 → 3,78 (−45,5 %) | 3,517 → 0,713 (−79,7 %) | 0,30 → 0,07 (−76,7 %) | 1,28 → 0,08 (−93,8 %) |
| titan – tovornjak | 7,17 → 6,59 (−8,1 %) | 1,492 → 0,166 (−88,9 %) | 0,26 → 0,14 (−46,2 %) | 1,50 → 0,79 (−47,3 %) |

- **Kot zdrsa na vrhu gume** (Nizka, kjer volana ne omejuje pomoč): prej so imeli vsi avti skoraj enak kot (7,06–7,48°), potem se razredi ločijo: slick gume 4,47–5,22°, športni 6,47–6,48°, cestni in tovornjak 7,31–7,95°. V cilju so vsi avti, za katere naloga cilj da (5 od 5; cestne gume 5–8°, slick 4–6°; za tovornjak cilja ni).
- Pri Visoka drži pomoč sprednji kolesi malo pod vrhom gume (3,78–6,59°). Zadnja os pri avtu, ki podkrmari, na meji avta ni na vrhu gume (2,79–4,10°).
- **Bočni kot karoserije na meji:** prej je avto v vsakem hitrem ovinku drsel počez (16,2–20,6°), potem 0,35–3,08°.
- **Prehodi med podlagami:** največji skok bočnega pospeška ob prehodu čez pas trave je padel s 1,48–3,52 g na 0,128–0,713 g (oprijem se računa za vsako kolo posebej in se spreminja zvezno). Pri zaviranju s kolesoma ene strani na travi je odmik 0,04–0,20 m (prej 0,24–0,30 m). Majhen odmik je deloma posledica tega, da trava pri zaviranju zavira skoraj tako kot asfalt (razdelek 8, znana pomanjkljivost). Ob vrnitvi s trave na asfalt je največji zdrs 0,08–0,79° (prej 1,28–1,50°), brez sunka.

### 5.8 Ročna zavora in lovljenje zdrsa

| vozilo | Ročna zavora 0,8 s v ovinku (80 km/h): rep ven (°) | Ročna zavora, volan ostane: umiritev po spustu (s) | Ročna zavora, volan ostane: menjave strani zdrsa (krat) | Ročna zavora, volan ostane: zavrtel (da/ne) |
|---|---|---|---|---|
| pico – cestni avto (FF) | 2,04 → 7,30 (+257,8 %) | 0,00 → 0,20 | 0 → 0 | ne → ne |
| kaze – športni RWD | 2,01 → 6,94 (+245,3 %) | 0,00 → 0,30 | 0 → 0 | ne → ne |
| vortex – športni AWD | 2,09 → 7,05 (+237,3 %) | 0,00 → 0,22 | 0 → 0 | ne → ne |
| tiger – GT dirkalnik | 2,10 → 6,58 (+213,3 %) | 0,00 → 0,19 | 0 → 0 | ne → ne |
| formula – formula | 1,16 → 5,13 (+342,2 %) | 0,00 → 3,17 | 0 → 1 | ne → ne |
| titan – tovornjak | 1,32 → 5,63 (+326,5 %) | 0,00 → 0,27 | 0 → 0 | ne → ne |

| vozilo | Ročna zavora in lovljenje s protivolanom: umiritev (s) | Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan) (volan) | Lovljenje: zavrtel (da/ne) |
|---|---|---|---|
| pico – cestni avto (FF) | 0,00 → 0,17 | 0,13 → 0,42 (+223,1 %) | ne → ne |
| kaze – športni RWD | 0,00 → 0,23 | 0,13 → 0,44 (+238,5 %) | ne → ne |
| vortex – športni AWD | 0,00 → 0,19 | 0,13 → 0,44 (+238,5 %) | ne → ne |
| tiger – GT dirkalnik | 0,00 → 0,18 | 0,14 → 0,46 (+228,6 %) | ne → ne |
| formula – formula | 0,00 → — | 0,08 → 0,36 (+350,0 %) | ne → ne |
| titan – tovornjak | 0,00 → 0,22 | 0,09 → 0,36 (+300,0 %) | ne → ne |

| vozilo | Ročna zavora v ovinku, pomoč Nizka: rep ven (°) | Ročna zavora, volan ostane, pomoč Nizka: umiritev (s) | Lovljenje, pomoč Nizka: zavrtel (da/ne) |
|---|---|---|---|
| pico – cestni avto (FF) | 2,71 → 8,87 (+227,3 %) | 0,00 → 0,27 | ne → ne |
| kaze – športni RWD | 2,58 → 8,67 (+236,0 %) | 0,00 → 0,41 | ne → ne |
| vortex – športni AWD | 2,64 → 8,84 (+234,8 %) | 0,00 → 0,32 | ne → ne |
| tiger – GT dirkalnik | 2,64 → 8,63 (+226,9 %) | 0,00 → 0,29 | ne → ne |
| formula – formula | 1,29 → 5,85 (+353,5 %) | 0,00 → 3,12 | ne → ne |
| titan – tovornjak | 1,50 → 9,28 (+518,7 %) | 0,00 → 0,52 | ne → ne |

- Igralec ročne zavore v igri nima, zato so to meritve avtopilota (ročna zavora 0,8 s v ovinku pri 80 km/h). Prej je rep šel ven samo za 1,16–2,10°, kar je pod pragom 3° za umiritev, zato je umiritev prej povsod 0 s. Potem blokirani zadnji kolesi pošljeta rep ven za 5,13–7,30° (Nizka 5,85–9,28°). Avto se z volanom v ovinku umiri v 0,19–0,30 s, s protivolanom v 0,17–0,23 s. Zavrtel se ni noben avto.
- **FORMULA ORKAN** kaže umiritev 3,17 s (Nizka 3,12 s), eno menjavo strani zdrsa, pri lovljenju pa »—« (ni umirjena v 5 s). Po ročni zavori vozi 54,8 km/h, drugi avti 59,7–66,4 km/h (prej 62,9 km/h). Pri nižji hitrosti z istim volanom vozi ostrejši ovinek (krivina po 1 s ×2,89), merilo umiritve pa primerja kot karoserije s tistim pred ročno zavoro pri 80 km/h (razdelek 4.1). **Verjetno je to napaka merila za ta primer, ne nestabilnost.** Preverjeno je le, da se avto ni zavrtel in da po ročni vozi počasneje; ločenega merila za novo ustaljeno stanje nisem naredil (razdelek 11).
- Pri lovljenju voznik zdaj odvzame do 0,36–0,46 volana (prej 0,08–0,14; vrednost nad volanom ovinka bi bila protivolan), ker se rep res premakne.

### 5.9 Kaj se je izboljšalo in kaj je treba še spremljati

- **Izboljšano:** oprijem po razredih (namesto 1,8–2,8 g pri 100 km/h za vse); pozitiven gradient podkrmarjenja pri vseh avtih; stabilno zaviranje v ovinku (rep ven 0,00–0,34° namesto 9,4–10,0° pri štirih avtih); ABS s stopnjami pomoči; prekrmarjenje s plinom, ki je odvisno od pogona; zvezni prehodi med podlagami; hitrejša umiritev po sunku; bočni kot karoserije na meji 0,3–3,1° namesto 16,2–20,6°.
- **Spremljati:** KAZE RS malo pod pasom, TIGER GT pri 160 km/h in FORMULA ORKAN pri 60 km/h malo nad njim; zdrs ABS pri slick gumah pod 0,10; prenihaj zasuka 16 % pri PICO TURBO in TITAN; kratki časi 0–100 km/h zaradi PWR_MULT; 9 % daljša pot pri delni zavori (pravilno, a vpliva na AI); merilo umiritve po ročni zavori pri FORMULA ORKAN.

## 6. Krogi: Jezero in Toskana (zahtevane meritve 8, 9 in 10)

Postopek je opisan v razdelku 4.2. Vsi časi so v sekundah. Povzetki so v `krogi-povzetek.csv` (96 vrstic), vsak posamezni krog pa v `krogi.csv` (2592 vrstic, skupaj s stoječimi krogi in krogi z motnjo). Števci nezgod v `krogi.csv` (reševanja, stiki z zidom – šteje se vsak nov stik –, zavrtenja, izleti z vsemi štirimi kolesi) veljajo za celo vožnjo in so ponovljeni v vsaki vrstici kroga. Stolpec »čisto« v tabelah pomeni, da v letečih krogih ni bilo nobene nove nezgode (polje `cistLeteci`). Profil je zapisan kot `kL/kB` (profil igre je `1/1`), zvezdica pomeni rob mreže (4.2). Progi sta enaki kot na `main`; zamrznjeni sta in sta bili samo voženi.

### 6.1 Povprečje, najhitrejši in najpočasnejši krog (avtopilot)

**Jezero – avtopilot, profil igre (1,00)**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 45,142 | 76,620 | +31,478 | +69,7 % | 45,142 / 45,142 | 76,567 / 76,700 | 0,000 / 0,057 | da / ne | 1/1 / 1/1 |
| kaze | 45,142 | 77,172 | +32,030 | +71,0 % | 45,142 / 45,142 | 76,792 / 77,517 | 0,000 / 0,281 | da / ne | 1/1 / 1/1 |
| vortex | 44,500 | 67,095 | +22,595 | +50,8 % | 44,500 / 44,500 | 66,675 / 67,658 | 0,000 / 0,366 | da / ne | 1/1 / 1/1 |
| tiger | 41,465 | 52,372 | +10,907 | +26,3 % | 41,458 / 41,467 | 50,358 / 55,108 | 0,004 / 2,455 | da / ne | 1/1 / 1/1 |
| formula | 39,233 | 40,105 | +0,872 | +2,2 % | 39,233 / 39,233 | 40,092 / 40,117 | 0,000 / 0,010 | da / da | 1/1 / 1/1 |
| titan | 55,358 | 86,328 | +30,970 | +55,9 % | 55,350 / 55,367 | 86,125 / 86,550 | 0,006 / 0,152 | da / ne | 1/1 / 1/1 |

**Toskana – avtopilot, profil igre (1,00)**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 44,005 | 69,665 | +25,660 | +58,3 % | 44,000 / 44,008 | 69,233 / 69,983 | 0,005 / 0,373 | da / ne | 1/1 / 1/1 |
| kaze | 44,242 | 65,753 | +21,511 | +48,6 % | 44,242 / 44,242 | 65,150 / 66,808 | 0,000 / 0,656 | da / ne | 1/1 / 1/1 |
| vortex | 43,395 | 61,668 | +18,273 | +42,1 % | 43,392 / 43,400 | 61,658 / 61,675 | 0,005 / 0,007 | da / ne | 1/1 / 1/1 |
| tiger | 41,385 | 47,825 | +6,440 | +15,6 % | 41,383 / 41,392 | 47,800 / 47,875 | 0,004 / 0,031 | da / ne | 1/1 / 1/1 |
| formula | 39,783 | 40,673 | +0,890 | +2,2 % | 39,783 / 39,783 | 40,667 / 40,683 | 0,000 / 0,007 | da / da | 1/1 / 1/1 |
| titan | 53,865 | 75,870 | +22,005 | +40,9 % | 53,858 / 53,875 | 74,992 / 77,750 | 0,007 / 1,231 | da / ne | 1/1 / 1/1 |

**Jezero – avtopilot, najboljši čist profil**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 42,727 | 59,868 | +17,141 | +40,1 % | 42,725 / 42,733 | 59,850 / 59,892 | 0,004 / 0,015 | da / da | 1,5/1 / 0,55/0,55 |
| kaze | 42,842 | 57,550 | +14,708 | +34,3 % | 42,842 / 42,842 | 57,550 / 57,550 | 0,000 / 0,000 | da / da | 1,55/1 / 0,65/0,55 |
| vortex | 42,015 | 54,705 | +12,690 | +30,2 % | 42,008 / 42,017 | 54,692 / 54,733 | 0,004 / 0,019 | da / da | 1,55/1 / 0,7/0,55 |
| tiger | 38,640 | 46,350 | +7,710 | +20,0 % | 38,633 / 38,642 | 46,342 / 46,367 | 0,004 / 0,012 | da / da | 1,6/1,15* / 0,9/0,7 |
| formula | 35,208 | 40,042 | +4,834 | +13,7 % | 35,208 / 35,208 | 40,033 / 40,067 | 0,000 / 0,014 | da / da | 1,6/1,6* / 1,1/0,85 |
| titan | 51,533 | 65,985 | +14,452 | +28,0 % | 51,533 / 51,533 | 65,983 / 65,992 | 0,000 / 0,004 | da / da | 1,6/1,3* / 0,65/0,55 |

**Toskana – avtopilot, najboljši čist profil**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 41,533 | 58,418 | +16,885 | +40,7 % | 41,533 / 41,533 | 58,408 / 58,433 | 0,000 / 0,009 | da / da | 1,35/1,6* / 0,5/0,85 |
| kaze | 42,078 | 55,578 | +13,500 | +32,1 % | 42,075 / 42,083 | 55,567 / 55,592 | 0,005 / 0,013 | da / da | 1,35/1,6* / 0,8/0,55 |
| vortex | 40,787 | 52,307 | +11,520 | +28,2 % | 40,783 / 40,792 | 52,267 / 52,325 | 0,005 / 0,025 | da / da | 1,5/1,6* / 0,6/1 |
| tiger | 38,317 | 45,157 | +6,840 | +17,9 % | 38,317 / 38,317 | 45,142 / 45,192 | 0,000 / 0,021 | da / da | 1,6/1,6* / 0,7/1,3 |
| formula | 36,502 | 39,642 | +3,140 | +8,6 % | 36,492 / 36,517 | 39,633 / 39,650 | 0,009 / 0,006 | da / da | 1,55/1,6* / 0,85/1,6* |
| titan | 50,235 | 63,877 | +13,642 | +27,2 % | 50,233 / 50,242 | 63,842 / 63,892 | 0,004 / 0,021 | da / da | 1,6/1,6* / 0,55/1,15 |

**Jezero – avtopilot, najboljši čist + motnja (3 semena, 15 krogov)**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 42,765 | 60,264 | +17,499 | +40,9 % | 42,600 / 43,000 | 59,942 / 60,642 | 0,104 / 0,199 | 3/3 semen / 3/3 semen | — / — |
| kaze | 42,813 | 57,573 | +14,760 | +34,5 % | 42,708 / 42,992 | 57,100 / 57,958 | 0,097 / 0,216 | 3/3 semen / 3/3 semen | — / — |
| vortex | 41,970 | 55,428 | +13,458 | +32,1 % | 41,833 / 42,067 | 54,775 / 56,158 | 0,064 / 0,353 | 3/3 semen / 2/3 semen | — / — |
| tiger | 38,511 | 46,627 | +8,116 | +21,1 % | 38,192 / 38,742 | 46,350 / 46,825 | 0,141 / 0,128 | 3/3 semen / 3/3 semen | — / — |
| formula | 35,191 | 40,407 | +5,216 | +14,8 % | 35,083 / 35,333 | 40,117 / 40,967 | 0,082 / 0,204 | 3/3 semen / 3/3 semen | — / — |
| titan | 51,518 | 66,522 | +15,004 | +29,1 % | 51,333 / 51,692 | 66,200 / 67,000 | 0,112 / 0,245 | 3/3 semen / 3/3 semen | — / — |

**Toskana – avtopilot, najboljši čist + motnja (3 semena, 15 krogov)**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 41,570 | 58,713 | +17,143 | +41,2 % | 41,500 / 41,742 | 58,425 / 59,050 | 0,061 / 0,153 | 3/3 semen / 3/3 semen | — / — |
| kaze | 42,194 | 55,945 | +13,751 | +32,6 % | 41,967 / 42,783 | 55,392 / 56,608 | 0,195 / 0,331 | 3/3 semen / 0/3 semen | — / — |
| vortex | 41,035 | 54,367 | +13,332 | +32,5 % | 40,667 / 41,667 | 52,650 / 56,333 | 0,289 / 0,932 | 2/3 semen / 0/3 semen | — / — |
| tiger | 38,528 | 45,198 | +6,670 | +17,3 % | 38,083 / 39,508 | 45,108 / 45,325 | 0,464 / 0,067 | 0/3 semen / 3/3 semen | — / — |
| formula | 36,502 | 39,725 | +3,223 | +8,8 % | 36,417 / 36,608 | 39,617 / 39,958 | 0,059 / 0,091 | 3/3 semen / 3/3 semen | — / — |
| titan | 50,030 | 64,938 | +14,908 | +29,8 % | 49,892 / 50,175 | 64,125 / 68,033 | 0,099 / 1,098 | 3/3 semen / 0/3 semen | — / — |

- **Profil igre (1,00):** povprečje se je spremenilo za 2,2–71,0 %. Čiste leteče kroge je imelo prej 12 od 12 voženj, potem 2 (FORMULA ORKAN, Jezero; FORMULA ORKAN, Toskana). V ostalih vožnjah je bilo potem 10–160 stikov z zidom in 10–60 izletov z vsemi štirimi kolesi na vožnjo. Reševanje je bilo potrebno samo pri VORTEX 4WD (Toskana, 6-krat), zavrtenj je bilo 0. Ti časi torej merijo vožnjo z nezgodami, ki jih povzroča profil hitrosti, narejen za prejšnji oprijem (9.2), in niso merilo avta. Pri FORMULI ORKAN, pri kateri profil zahteva najmanj presežka oprijema, je sprememba +2,2 % na Jezeru in +2,2 % na Toskani.
- **Najboljši čist profil:** povprečje se je spremenilo za 8,6–40,7 %; čiste so bile vse vožnje, prej 12 in potem 12 od 12. Ta primerjava meri zmogljivost avta: največji bočni pospešek pri 100 km/h je padel z 1,84–2,80 na 0,78–1,96 g, pojemek pri zaviranju s 100 km/h z 1,24–2,14 na 0,87–1,82 g (5.1, 5.2). Najmanj je izgubila FORMULA ORKAN (+13,7 % na Jezeru, +8,6 % na Toskani), največ PICO TURBO (+40,1 % in +40,7 %). PICO TURBO je počasnejši tudi pri pospeševanju 0–100 km/h (3,29 → 5,34 s), TITAN pa je tam hitrejši (7,28 → 5,13 s) in na krogu izgubi manj (+28,0 % in +27,2 %). To je skladno, ni pa preverjeno z ločeno meritvijo.
- **kL najboljšega čistega profila** (faktor bočnega pospeška profila, 4.2): prej 1,35–1,60, potem 0,50–1,10. Povprečje obeh prog je blizu razmerja med izmerjenim oprijemom pri 100 km/h in načrtom profila (9.2): pri petih avtih je razlika največ 0,07, pri KAZE RS 0,15. Najhitrejša čista vožnja torej uporabi približno tolikšen bočni pospešek, kot ga avto zmore; profil igre zahteva več.
- **Rob mreže:** prej je bil najboljši profil na robu mreže v 9 od 12 voženj. Tam je bil najboljši profil morda zunaj mreže (avto bi zmogel še več), zato je upočasnitev teh voženj spodnja meja. Potem je na robu samo FORMULA ORKAN na Toskani (0,85/1,6), ki je bila na robu že prej, zato smer napake tam ni znana.

### 6.2 Posamezni leteči krogi

**Jezero: posamezni leteči krogi (s), avtopilot**

| vozilo | vožnja | prej: krogi 1–5 | potem: krogi 1–5 |
|---|---|---|---|
| pico | profil igre | 45,142; 45,142; 45,142; 45,142; 45,142 | 76,583; 76,700; 76,567; 76,658; 76,592 |
| pico | najboljši čist profil | 42,725; 42,733; 42,725; 42,725; 42,725 | 59,850; 59,867; 59,867; 59,892; 59,867 |
| kaze | profil igre | 45,142; 45,142; 45,142; 45,142; 45,142 | 77,517; 77,008; 77,325; 76,792; 77,217 |
| kaze | najboljši čist profil | 42,842; 42,842; 42,842; 42,842; 42,842 | 57,550; 57,550; 57,550; 57,550; 57,550 |
| vortex | profil igre | 44,500; 44,500; 44,500; 44,500; 44,500 | 66,675; 66,967; 66,975; 67,200; 67,658 |
| vortex | najboljši čist profil | 42,008; 42,017; 42,017; 42,017; 42,017 | 54,692; 54,692; 54,717; 54,733; 54,692 |
| tiger | profil igre | 41,467; 41,467; 41,467; 41,467; 41,458 | 50,358; 50,558; 50,833; 55,108; 55,000 |
| tiger | najboljši čist profil | 38,633; 38,642; 38,642; 38,642; 38,642 | 46,342; 46,342; 46,367; 46,358; 46,342 |
| formula | profil igre | 39,233; 39,233; 39,233; 39,233; 39,233 | 40,092; 40,117; 40,100; 40,108; 40,108 |
| formula | najboljši čist profil | 35,208; 35,208; 35,208; 35,208; 35,208 | 40,067; 40,033; 40,033; 40,033; 40,042 |
| titan | profil igre | 55,367; 55,358; 55,358; 55,350; 55,358 | 86,125; 86,317; 86,550; 86,292; 86,358 |
| titan | najboljši čist profil | 51,533; 51,533; 51,533; 51,533; 51,533 | 65,983; 65,992; 65,983; 65,983; 65,983 |

**Toskana: posamezni leteči krogi (s), avtopilot**

| vozilo | vožnja | prej: krogi 1–5 | potem: krogi 1–5 |
|---|---|---|---|
| pico | profil igre | 44,000; 44,008; 44,000; 44,008; 44,008 | 69,233; 69,833; 69,983; 69,983; 69,292 |
| pico | najboljši čist profil | 41,533; 41,533; 41,533; 41,533; 41,533 | 58,417; 58,417; 58,433; 58,408; 58,417 |
| kaze | profil igre | 44,242; 44,242; 44,242; 44,242; 44,242 | 65,283; 65,650; 65,150; 65,875; 66,808 |
| kaze | najboljši čist profil | 42,083; 42,075; 42,075; 42,075; 42,083 | 55,592; 55,567; 55,567; 55,575; 55,592 |
| vortex | profil igre | 43,400; 43,392; 43,392; 43,392; 43,400 | 61,675; 61,675; 61,658; 61,667; 61,667 |
| vortex | najboljši čist profil | 40,783; 40,792; 40,783; 40,792; 40,783 | 52,325; 52,300; 52,325; 52,317; 52,267 |
| tiger | profil igre | 41,383; 41,383; 41,383; 41,392; 41,383 | 47,833; 47,800; 47,817; 47,875; 47,800 |
| tiger | najboljši čist profil | 38,317; 38,317; 38,317; 38,317; 38,317 | 45,158; 45,150; 45,142; 45,192; 45,142 |
| formula | profil igre | 39,783; 39,783; 39,783; 39,783; 39,783 | 40,683; 40,667; 40,675; 40,675; 40,667 |
| formula | najboljši čist profil | 36,517; 36,500; 36,492; 36,500; 36,500 | 39,650; 39,642; 39,642; 39,642; 39,633 |
| titan | profil igre | 53,875; 53,867; 53,858; 53,867; 53,858 | 75,000; 77,750; 74,992; 76,508; 75,100 |
| titan | najboljši čist profil | 50,242; 50,233; 50,233; 50,233; 50,233 | 63,875; 63,892; 63,842; 63,892; 63,883 |

Stoječi krogi in krogi z motnjo so v `krogi.csv`. Vsi časi so večkratniki koraka simulacije 1/120 s (za več kot 0,07 koraka odstopa 0 od 2592 krogov).

Pri profilu igre se je odklon letečih krogov povečal z 0,000–0,007 na 0,007–2,455 s. Primer je TIGER GT na Jezeru: leteči krogi 50,358; 50,558; 50,833; 55,108; 55,000 s, v vožnji 10 stikov z zidom in 20 izletov z vsemi štirimi kolesi. Avto je sam na progi in avtopilot je determinističen, zato razlika med krogi pomeni drugačno vožnjo v teh krogih (drugačen stik ali izlet). Izvoz nezgod po krogih ne loči. Pri najboljšem čistem profilu je odklon prej 0,000–0,009 s in potem 0,000–0,025 s, kar ustreza nekaj korakom simulacije (1/120 s = 0,0083 s).

### 6.3 Enakomernost (zahtevana meritev 10)

Enakomernost je vzorčni standardni odklon letečih krogov (n − 1): 5 krogov brez motnje, 15 krogov z motnjo (tri semena po 5 krogov). Izvoz ima tudi odklon v % povprečja in razpon (najpočasnejši − najhitrejši). Ocena »boljše« ali »slabše« pomeni, da se je odklon spremenil za več kot 0,0005 s.

**Ocene enakomernosti (število voženj, 6 avtov × 2 progi)**

| vožnja | voznik | slabše | enako | boljše |
|---|---|---:|---:|---:|
| profil igre (1,00) | avtopilot | 12 | 0 | 0 |
| profil igre (1,00) | avtopilot na tipkah | 12 | 0 | 0 |
| najboljši čist profil | avtopilot | 10 | 1 | 1 |
| najboljši čist profil | avtopilot na tipkah | 5 | 0 | 7 |
| profil igre + motnja (3 semena, 15 krogov) | avtopilot | 12 | 0 | 0 |
| profil igre + motnja (3 semena, 15 krogov) | avtopilot na tipkah | 12 | 0 | 0 |
| najboljši čist + motnja (3 semena, 15 krogov) | avtopilot | 10 | 0 | 2 |
| najboljši čist + motnja (3 semena, 15 krogov) | avtopilot na tipkah | 3 | 0 | 9 |

**Odklon najboljšega čistega profila (s), prej → potem**

| vozilo | proga | avtopilot | avtopilot + motnja | tipke | tipke + motnja |
|---|---|---|---|---|---|
| pico | Jezero | 0,004 → 0,015 | 0,104 → 0,199 | 0,067 → 0,071 | 0,101 → 0,146 |
| kaze | Jezero | 0,000 → 0,000 | 0,097 → 0,216 | 0,114 → 0,092 | 0,157 → 0,131 |
| vortex | Jezero | 0,004 → 0,019 | 0,064 → 0,353 | 0,068 → 0,100 | 0,171 → 0,128 |
| tiger | Jezero | 0,004 → 0,012 | 0,141 → 0,128 | 0,158 → 0,025 | 0,246 → 0,081 |
| formula | Jezero | 0,000 → 0,014 | 0,082 → 0,204 | 0,104 → 0,113 | 0,130 → 0,126 |
| titan | Jezero | 0,000 → 0,004 | 0,112 → 0,245 | 0,187 → 0,105 | 0,158 → 0,147 |
| pico | Toskana | 0,000 → 0,009 | 0,061 → 0,153 | 0,172 → 0,181 | 0,116 → 0,186 |
| kaze | Toskana | 0,005 → 0,013 | 0,195 → 0,331 | 0,060 → 0,059 | 0,166 → 0,104 |
| vortex | Toskana | 0,005 → 0,025 | 0,289 → 0,932 | 0,106 → 0,099 | 0,300 → 0,221 |
| tiger | Toskana | 0,000 → 0,021 | 0,464 → 0,067 | 0,160 → 0,088 | 0,156 → 0,107 |
| formula | Toskana | 0,009 → 0,006 | 0,059 → 0,091 | 0,103 → 0,064 | 0,092 → 0,051 |
| titan | Toskana | 0,004 → 0,021 | 0,099 → 1,098 | 0,114 → 0,252 | 0,090 → 0,358 |

- **Brez motnje** je avtopilot determinističen, zato je odklon najboljšega čistega profila majhen prej in potem. Na tipkah je večji (prej 0,060–0,187 s, potem 0,025–0,252 s), ker volan na tipkah preskakuje med položaji in se vožnja od kroga do kroga nekoliko razlikuje.
- **Profil igre:** odklon potem 0,007–2,455 s z avtopilotom in 0,068–3,300 s na tipkah (največ KAZE RS na Jezeru). To izhaja iz nezgod (6.1) in ni merilo avta.
- **Z motnjo, avtopilot:** enakomernost najboljšega čistega profila je slabša v 10 od 12 voženj, najbolj pri TITANU na Toskani (0,099 → 1,098 s) in VORTEX 4WD na Toskani (0,289 → 0,932 s); boljša je samo pri TIGER GT (Jezero in Toskana).
- **Z motnjo, tipke:** enakomernost je boljša v 9 od 12 voženj, slabša pri PICO TURBO (Jezero in Toskana), TITAN (Toskana).
- **Možni razlagi (nobena ni preverjena, izvoz ju ne loči):** (1) prej je bil najboljši profil v 9 od 12 voženj na robu mreže, zato je imel avto rezervo oprijema in je napako volana lažje pogoltnil; potem vozi bliže meji oprijema, zato ista napaka bolj spremeni krog. (2) Na tipkah se volan premika v korakih, pomoč Visoka pa omeji zasuk sprednjih koles blizu vrha kota zdrsa (1.5), zato majhna napaka volana manj spremeni smer. Preizkus je predlagan v razdelku 14.

### 6.4 Tipke (avtopilot na tipkah)

Ista vožnja kot v 6.1, le da avtopilot volan in pedala upravlja s tipkami (4.1).

| vozilo | proga | vožnja | prej: povprečje (s) | potem: povprečje (s) | sprememba | prej / potem: odklon (s) | prej / potem: čisto |
|---|---|---|---:|---:|---:|---|---|
| pico | Jezero | profil igre | 45,872 | 80,172 | +74,8 % | 0,023 / 0,163 | da / ne |
| pico | Jezero | najboljši čist profil | 43,168 | 60,595 | +40,4 % | 0,067 / 0,071 | da / da |
| kaze | Jezero | profil igre | 46,160 | 77,765 | +68,5 % | 0,041 / 3,300 | da / ne |
| kaze | Jezero | najboljši čist profil | 43,447 | 58,363 | +34,3 % | 0,114 / 0,092 | da / da |
| vortex | Jezero | profil igre | 45,308 | 68,683 | +51,6 % | 0,052 / 0,389 | da / ne |
| vortex | Jezero | najboljši čist profil | 42,478 | 55,875 | +31,5 % | 0,068 / 0,100 | da / da |
| tiger | Jezero | profil igre | 42,577 | 56,422 | +32,5 % | 0,084 / 0,197 | da / ne |
| tiger | Jezero | najboljši čist profil | 39,323 | 47,128 | +19,8 % | 0,158 / 0,025 | da / da |
| formula | Jezero | profil igre | 40,907 | 40,885 | −0,1 % | 0,023 / 0,068 | da / da |
| formula | Jezero | najboljši čist profil | 36,407 | 40,672 | +11,7 % | 0,104 / 0,113 | da / da |
| titan | Jezero | profil igre | 58,512 | 89,195 | +52,4 % | 0,040 / 0,734 | da / ne |
| titan | Jezero | najboljši čist profil | 54,568 | 66,923 | +22,6 % | 0,187 / 0,105 | da / da |
| pico | Toskana | profil igre | 45,163 | 72,057 | +59,5 % | 0,061 / 0,223 | da / ne |
| pico | Toskana | najboljši čist profil | 42,445 | 57,870 | +36,3 % | 0,172 / 0,181 | da / da |
| kaze | Toskana | profil igre | 45,733 | 67,740 | +48,1 % | 0,077 / 0,430 | da / ne |
| kaze | Toskana | najboljši čist profil | 43,090 | 56,218 | +30,5 % | 0,060 / 0,059 | da / da |
| vortex | Toskana | profil igre | 44,270 | 63,723 | +43,9 % | 0,033 / 0,086 | da / ne |
| vortex | Toskana | najboljši čist profil | 41,627 | 52,475 | +26,1 % | 0,106 / 0,099 | da / da |
| tiger | Toskana | profil igre | 42,670 | 49,475 | +15,9 % | 0,084 / 0,165 | da / ne |
| tiger | Toskana | najboljši čist profil | 39,627 | 45,398 | +14,6 % | 0,160 / 0,088 | da / da |
| formula | Toskana | profil igre | 41,608 | 41,260 | −0,8 % | 0,086 / 0,124 | da / ne |
| formula | Toskana | najboljši čist profil | 38,430 | 39,832 | +3,6 % | 0,103 / 0,064 | da / da |
| titan | Toskana | profil igre | 57,118 | 77,110 | +35,0 % | 0,062 / 0,558 | da / ne |
| titan | Toskana | najboljši čist profil | 53,288 | 64,585 | +21,2 % | 0,114 / 0,252 | da / da |

- **Sprememba povprečja:** profil igre −0,8 do 74,8 %, najboljši čist profil 3,6–40,4 %.
- **Čisti leteči krogi:** s profilom igre prej 12 od 12, potem 1 (FORMULA ORKAN, Jezero, −0,1 %); z najboljšim čistim profilom prej 12 in potem 12 od 12.
- **Rob mreže:** prej 8 od 12, potem 3: PICO TURBO na Jezeru (0,6/0,4), KAZE RS na Jezeru (0,65/0,4), FORMULA ORKAN na Toskani (0,8/1,6). PICO TURBO in KAZE RS na Jezeru sta na spodnjem robu `kB` (najmanjši zavorni profil v mreži), zato je upočasnitev tam lahko prevelika. FORMULA ORKAN na Toskani je na zgornjem robu `kB` prej in potem, zato smer napake ni znana.

## 7. Pomoč pri driftu: tri stopnje in dva sloga

Zahteva: vsaka stopnja naj ima jasno drugačen občutek, drift naj bo naraven in obvladljiv, pomoč naj ne preprečuje naravnega prekrmarjenja, stopnje naj ostanejo ločene pri vseh kategorijah. Spremenjena je samo pomoč nove fizike (razdelek 1.5); tekmeci vozijo vedno s pomočjo Visoka in slogom Običajen. Merjeno je na ravni ploskvi z volanom na tipkah, brez ročne zavore (4.3).

- **rep najv.:** največji kot repa (kot zdrsa karoserije) pri polnem plinu v ovinku: začetek pri 70 km/h, poln volan 2,5 s, nato poln plin 4 s;
- **drži:** povprečni kot repa v zadnjih 2 s istega manevra;
- **s v pasu:** držanje 8 s pri 70 km/h (voznik nad 22° spusti volan, nad 30° zavije v nasprotno smer in odvzame plin); šteje se čas od 2. do 8. sekunde, ko je kot repa med 12° in 35° (največ 6 s).

| vozilo | Običajen, prej: rep najv. (N / S / V, °) | Običajen, potem | Drseč, prej | Drseč, potem | držanje 70 km/h, s v pasu: Običajen, potem (N / S / V) | Drseč, potem |
|---|---|---|---|---|---|---|
| pico | 22,1 / 21,6 / 21,8 | 2,4 / 2,5 / 3,3 | 54,6 / 54,6 / 54,8 | 26,4 / 11,2 / 7,6 | 0,00 / 0,00 / 0,00 | 0,00 / 0,00 / 0,00 |
| kaze | 38,7 / 34,4 / 23,0 | 21,8 / 8,7 / 3,9 | 55,5 / 56,2 / 54,8 | 32,1 / 21,2 / 13,3 | 6,00 / 0,00 / 0,00 | 6,00 / 6,00 / 6,00 |
| vortex | 21,9 / 22,1 / 22,4 | 13,3 / 6,8 / 3,4 | 54,8 / 54,8 / 54,6 | 27,6 / 18,0 / 11,8 | 0,00 / 0,00 / 0,00 | 1,88 / 6,00 / 0,00 |
| tiger | 39,5 / 36,9 / 24,4 | 18,9 / 7,0 / 2,9 | 56,1 / 56,2 / 54,5 | 29,9 / 19,8 / 12,2 | 6,00 / 0,00 / 0,00 | 6,00 / 6,00 / 5,76 |
| formula | 46,3 / 38,6 / 24,2 | 18,3 / 6,2 / 2,2 | 60,5 / 56,5 / 54,5 | 29,8 / 19,9 / 12,4 | 6,00 / 0,00 / 0,00 | 6,00 / 6,00 / 0,00 |
| titan | 38,2 / 32,2 / 18,5 | 22,2 / 8,8 / 4,1 | 44,6 / 56,0 / 50,8 | 33,9 / 22,6 / 14,2 | 5,42 / 0,00 / 0,00 | 6,00 / 4,92 / 6,00 |

### 7.1 Prej

- V slogu Drseč je bil rep pri vseh stopnjah podoben: Nizka 44,6–60,5°, Srednja 54,6–56,5°, Visoka 50,8–54,8°. Razponi se prekrivajo, zato se stopnje niso ločile. Tudi pri držanju je bil povprečni kot pri vseh avtih in stopnjah 21,0–22,5°.
- V slogu Običajen sta PICO TURBO (sprednji pogon) in VORTEX 4WD (pogon na vsa štiri kolesa) imela pri vseh stopnjah skoraj enak kot (22,1 / 21,6 / 21,8° in 21,9 / 22,1 / 22,4°). Pri avtih s pogonom zadaj je bila Visoka nižja (18,5–24,4°), Nizka (38,2–46,3°) in Srednja (32,2–38,6°) pa sta se delno prekrivali.

### 7.2 Potem

- **Ločene stopnje:** rep najv. pri petih avtih (vsi razen PICO TURBO) je v slogu Običajen pri Nizka 13,3–22,2°, pri Srednja 6,2–8,8° in pri Visoka 2,2–4,1°. V slogu Drseč je pri Nizka 27,6–33,9°, pri Srednja 18,0–22,6° in pri Visoka 11,8–14,2°. Razponi se ne prekrivajo, zato je vsaka stopnja ločena pri vseh petih avtih, tudi pri VORTEX 4WD in tovornjaku TITAN.
- **Nadzor:** v slogu Drseč kot po vrhu ostane; največja razlika med največjim kotom in kotom v zadnjih 2 s je pri petih avtih 3,0°. Pri plinu in držanju ni bilo zavrtenja ne prej ne potem (kombinacij z zavrtenjem: 0).
- **Visoka omeji, ne prepreči:** tudi pri Visoka ostane nekaj zdrsa repa (Običajen 2,2–4,1°), v slogu Drseč pa 11,8–14,2°. Pri Nizka avti s pogonom zadaj driftajo že v slogu Običajen (rep najv. 18,3–22,2°, pri držanju 5,42–6,00 s v pasu).
- **Držanje, Drseč, pogon zadaj** (KAZE RS, TIGER GT, FORMULA ORKAN, TITAN): pri Nizka je povprečni kot 20,2–21,1° z odklonom 1,7–3,9°, pri Srednja 17,1–21,2° z odklonom 0,0–0,1° (TITAN 4,1°). Povprečni kot je pri obeh stopnjah podoben, pri Nizka pa bolj niha. Pri Visoka je kot pri petih avtih 11,8–14,3°; FORMULA ORKAN (11,8°) in VORTEX 4WD (11,9°) sta tik pod spodnjo mejo pasu 12°, zato imata 0 s v pasu, čeprav kot drži mirno (odklon 0,1° in 0,1°).
- **Držanje, Običajen:** pri Srednja in Visoka je kot pri vseh šestih avtih 2,4–8,8° (pod pasom), pri Nizka imajo avti s pogonom zadaj 17,8–21,6°.
- **PICO TURBO (sprednji pogon):** v slogu Drseč je največji kot 26,4 / 11,2 / 7,6°, kot v zadnjih 2 s pa 1,6 / 2,6 / 6,7°: rep po vrhu ne ostane zunaj, v pasu je 0 s pri vseh stopnjah. V slogu Običajen so koti 2,4 / 2,5 / 3,3° in stopnje niso ločene. To je pričakovano: pri sprednjem pogonu poln plin v ovinku vodi v podkrmarjenje, ne v drift. Zato test nova1 (poln volan na tipkah pri 110 km/h v slogu Drseč) pri avtih s sprednjim pogonom in pri terencu zahteva samo, da je Nizka vsaj 8° nad Srednjo (razdelek 10).
- **VORTEX 4WD:** v slogu Drseč je v pasu 1,88 / 6,00 / 0,00 s. Pri Nizka kot niha (povprečje 9,2°, odklon 6,5°), pri Srednja drži 18,0° (odklon 0,1°), pri Visoka 11,9°.
- **Lovljenje zdrsa** (obvladljivost): od 972 začetkov (6 avtov × 2 sloga × 3 stopnje × 27: tri hitrosti, trije vhodi, trije koti) jih avtopilot ni ujel prej 195, potem 106 (Nizka 98 → 53, Srednja 50 → 31, Visoka 47 → 22). Delež ujetih se je izboljšal pri 34 od 36 kombinacij avta, sloga in stopnje, ostal enak pri 1 in se poslabšal pri 1 (TITAN, Drseč, Nizka: 23/27 → 22/27). Med lovljenjem se je avto potem zavrtel 2-krat (FORMULA ORKAN, Drseč, Nizka, vhod »zavora«, kot 40°, 110 km/h, največji kot 104,0°; FORMULA ORKAN, Drseč, Nizka, vhod »zavora«, kot 40°, 150 km/h, največji kot 134,4°), prej 0-krat.
- **Ocena po štirih zahtevah:**
  1. *Jasno drugačen občutek stopenj:* da pri petih avtih v obeh slogih (razponi se ne prekrivajo). Pri PICO TURBO je v slogu Drseč jasno ločena samo Nizka (26,4 / 11,2 / 7,6°), v slogu Običajen stopnje niso ločene.
  2. *Naraven in obvladljiv drift:* v slogu Drseč kot po vrhu ostane, zavrtenj pri plinu in držanju ni, neujetih začetkov je manj (195 → 106). Občutek je treba potrditi z ročno vožnjo (razdelek 12).
  3. *Pomoč ne preprečuje naravnega prekrmarjenja:* Nizka pusti drift avtov s pogonom zadaj že v slogu Običajen, Srednja ga omeji, Visoka v slogu Običajen pusti samo 2,2–4,1° (namenjena je stabilnosti in je stopnja tekmecev), v slogu Drseč pa 11,8–14,2°. Kdor želi prekrmarjenje, izbere nižjo stopnjo ali slog Drseč.
  4. *Ločene stopnje po kategorijah:* da pri športnem avtu s pogonom zadaj, športnem avtu s pogonom na vsa štiri kolesa, GT, formuli in tovornjaku; izjema je PICO TURBO v slogu Običajen.
- Pospeševanje 0–100 km/h po stopnjah je v 5.3, omejitve v razdelku 11.

### 7.3 Vse vrednosti

| vozilo | slog | stopnja | plin 70: rep najv. / drži (prej → potem) | držanje 70: s v pasu 12–35° od 6 s (prej → potem) | držanje 110 | ujetje (prej → potem) | 0–100 s |
|---|---|---|---|---|---|---|---|
| pico | obicajen | nizka | 22,1 / 20,0 → 2,4 / 1,3 | 6,00 → 0,00 | 6,00 → 0,00 | 20/27 → 25/27 | 3,29 → 5,60 |
| pico | obicajen | srednja | 21,6 / 19,2 → 2,5 / 2,2 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 3,29 → 5,44 |
| pico | obicajen | visoka | 21,8 / 19,7 → 3,3 / 3,2 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 25/27 | 3,29 → 5,34 |
| pico | drsec | nizka | 54,6 / 52,6 → 26,4 / 1,6 | 6,00 → 0,00 | 6,00 → 0,00 | 19/27 → 21/27 | 3,29 → 5,60 |
| pico | drsec | srednja | 54,6 / 53,2 → 11,2 / 2,6 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 3,29 → 5,44 |
| pico | drsec | visoka | 54,8 / 54,3 → 7,6 / 6,7 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 3,29 → 5,34 |
| kaze | obicajen | nizka | 38,7 / 30,0 → 21,8 / 21,6 | 6,00 → 6,00 | 6,00 → 6,00 | 20/27 → 25/27 | 3,58 → 4,13 |
| kaze | obicajen | srednja | 34,4 / 29,1 → 8,7 / 8,6 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 25/27 | 3,58 → 3,97 |
| kaze | obicajen | visoka | 23,0 / 17,3 → 3,9 / 3,8 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 26/27 | 3,58 → 3,87 |
| kaze | drsec | nizka | 55,5 / -0,2 → 32,1 / 32,1 | 6,00 → 6,00 | 6,00 → 6,00 | 17/27 → 19/27 | 3,58 → 4,13 |
| kaze | drsec | srednja | 56,2 / 54,4 → 21,2 / 21,2 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 24/27 | 3,58 → 3,97 |
| kaze | drsec | visoka | 54,8 / 54,4 → 13,3 / 13,2 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 24/27 | 3,58 → 3,87 |
| vortex | obicajen | nizka | 21,9 / 21,6 → 13,3 / 7,5 | 6,00 → 0,00 | 6,00 → 0,00 | 20/27 → 25/27 | 2,88 → 2,37 |
| vortex | obicajen | srednja | 22,1 / 18,8 → 6,8 / 2,5 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 2,88 → 2,32 |
| vortex | obicajen | visoka | 22,4 / 18,0 → 3,4 / 2,7 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 26/27 | 2,88 → 2,29 |
| vortex | drsec | nizka | 54,8 / 54,5 → 27,6 / 24,6 | 6,00 → 1,88 | 6,00 → 1,24 | 19/27 → 21/27 | 2,88 → 2,37 |
| vortex | drsec | srednja | 54,8 / 49,8 → 18,0 / 17,8 | 6,00 → 6,00 | 6,00 → 5,37 | 23/27 → 24/27 | 2,88 → 2,32 |
| vortex | drsec | visoka | 54,6 / 46,3 → 11,8 / 11,8 | 6,00 → 0,00 | 6,00 → 0,00 | 23/27 → 24/27 | 2,88 → 2,29 |
| tiger | obicajen | nizka | 39,5 / 35,0 → 18,9 / 18,7 | 5,91 → 6,00 | 6,00 → 6,00 | 20/27 → 23/27 | 2,92 → 2,59 |
| tiger | obicajen | srednja | 36,9 / 25,1 → 7,0 / 6,9 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 24/27 | 2,92 → 2,47 |
| tiger | obicajen | visoka | 24,4 / 17,3 → 2,9 / 2,6 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 26/27 | 2,92 → 2,39 |
| tiger | drsec | nizka | 56,1 / -0,4 → 29,9 / 29,9 | 6,00 → 6,00 | 6,00 → 6,00 | 17/27 → 20/27 | 2,92 → 2,59 |
| tiger | drsec | srednja | 56,2 / 54,1 → 19,8 / 19,8 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 24/27 | 2,92 → 2,47 |
| tiger | drsec | visoka | 54,5 / 53,7 → 12,2 / 12,2 | 6,00 → 5,76 | 6,00 → 5,78 | 23/27 → 24/27 | 2,92 → 2,39 |
| formula | obicajen | nizka | 46,3 / 20,0 → 18,3 / 18,1 | 5,67 → 6,00 | 6,00 → 6,00 | 18/27 → 23/27 | 2,52 → 2,27 |
| formula | obicajen | srednja | 38,6 / 27,0 → 6,2 / 6,0 | 6,00 → 0,00 | 6,00 → 0,00 | 20/27 → 24/27 | 2,52 → 2,16 |
| formula | obicajen | visoka | 24,2 / 21,2 → 2,2 / 1,8 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 26/27 | 2,52 → 2,08 |
| formula | drsec | nizka | 60,5 / 6,9 → 29,8 / 29,7 | 6,00 → 6,00 | 6,00 → 6,00 | 11/27 → 21/27 | 2,52 → 2,27 |
| formula | drsec | srednja | 56,5 / 19,9 → 19,9 / 19,8 | 6,00 → 6,00 | 6,00 → 6,00 | 22/27 → 23/27 | 2,52 → 2,16 |
| formula | drsec | visoka | 54,5 / 54,4 → 12,4 / 12,3 | 6,00 → 0,00 | 6,00 → 0,00 | 22/27 → 24/27 | 2,52 → 2,08 |
| titan | obicajen | nizka | 38,2 / 22,9 → 22,2 / 22,1 | 6,00 → 5,42 | 6,00 → 6,00 | 22/27 → 26/27 | 7,28 → 5,44 |
| titan | obicajen | srednja | 32,2 / 21,1 → 8,8 / 8,7 | 6,00 → 0,00 | 6,00 → 0,00 | 25/27 → 27/27 | 7,28 → 5,25 |
| titan | obicajen | visoka | 18,5 / 17,4 → 4,1 / 4,0 | 6,00 → 0,00 | 6,00 → 0,00 | 25/27 → 27/27 | 7,28 → 5,13 |
| titan | drsec | nizka | 44,6 / -2,3 → 33,9 / 33,9 | 6,00 → 6,00 | 6,00 → 6,00 | 23/27 → 22/27 | 7,28 → 5,44 |
| titan | drsec | srednja | 56,0 / 45,1 → 22,6 / 22,6 | 6,00 → 4,92 | 6,00 → 6,00 | 25/27 → 26/27 | 7,28 → 5,25 |
| titan | drsec | visoka | 50,8 / 47,8 → 14,2 / 14,2 | 6,00 → 6,00 | 6,00 → 6,00 | 26/27 → 26/27 | 7,28 → 5,13 |

## 8. Podlage

Oprijem se računa za vsako kolo posebej po podlagi pod njim; ob prehodu sledi novi podlagi zvezno, na relaksacijski dolžini gume (1.6). Razmerja podlag so obstoječa in nespremenjena (`CSSURF`): bočni oprijem robnika je 1,00 × 0,93, trave 0,66 in peska 0,58 asfaltnega, vzdolžni pa 0,95, 0,85 in 0,85. Avta s slick gumami (TIGER GT, FORMULA ORKAN) imata na travi in pesku še manj oprijema (pravilo v 1.6), zato je delež asfalta po tabeli pri šestih avtih: robnik 0,93, trava 0,52–0,66, pesek 0,46–0,58.

Meritev (4.1): ravna ploskev iz ene podlage, avto je ves čas na njej; pomoč Srednja in Visoka; počasi do polnega volana pri 60 km/h, zaviranje s 100 km/h do ustavitve in speljevanje do 60 km/h. Tabela kaže največji bočni pospešek, zadržan 0,5 s, in njegov delež asfalta pri isti pomoči; v besedilu sta še pospešek, zadržan 2 s, in povprečje zadnjih 4 s s polnim volanom (ustaljeno stanje).

| vozilo | pomoč | podlaga | prej g (delež) | potem g (delež) | prej 100–0 m | potem 100–0 m |
|---|---|---|---|---|---:|---:|
| pico | srednja | asfalt | 2,327 (1,00) | 1,004 (1,00) | 23,94 | 36,40 |
| pico | srednja | robnik | 2,160 (0,93) | 0,940 (0,94) | 24,17 | 37,93 |
| pico | srednja | trava | 1,348 (0,58) | 0,717 (0,71) | 23,55 | 37,06 |
| pico | srednja | pesek | 1,298 (0,56) | 0,606 (0,60) | 25,18 | 37,16 |
| pico | visoka | asfalt | 2,335 (1,00) | 0,993 (1,00) | 23,94 | 36,40 |
| pico | visoka | robnik | 2,165 (0,93) | 0,928 (0,94) | 24,17 | 37,84 |
| pico | visoka | trava | 1,436 (0,61) | 0,735 (0,74) | 23,75 | 36,91 |
| pico | visoka | pesek | 1,335 (0,57) | 0,595 (0,60) | 25,40 | 37,21 |
| kaze | srednja | asfalt | 2,177 (1,00) | 1,057 (1,00) | 23,90 | 35,15 |
| kaze | srednja | robnik | 2,028 (0,93) | 0,988 (0,94) | 24,14 | 35,85 |
| kaze | srednja | trava | 1,433 (0,66) | 0,775 (0,73) | 23,52 | 35,07 |
| kaze | srednja | pesek | 1,267 (0,58) | 0,637 (0,60) | 24,98 | 36,03 |
| kaze | visoka | asfalt | 2,179 (1,00) | 1,043 (1,00) | 23,90 | 35,15 |
| kaze | visoka | robnik | 2,030 (0,93) | 0,974 (0,93) | 24,14 | 35,85 |
| kaze | visoka | trava | 1,536 (0,70) | 0,746 (0,71) | 23,73 | 35,01 |
| kaze | visoka | pesek | 1,297 (0,59) | 0,624 (0,60) | 25,19 | 35,43 |
| vortex | srednja | asfalt | 2,358 (1,00) | 1,122 (1,00) | 23,87 | 33,47 |
| vortex | srednja | robnik | 2,181 (0,93) | 1,051 (0,94) | 24,10 | 34,69 |
| vortex | srednja | trava | 1,612 (0,68) | 0,812 (0,72) | 23,00 | 33,54 |
| vortex | srednja | pesek | 1,373 (0,58) | 0,682 (0,61) | 24,46 | 33,70 |
| vortex | visoka | asfalt | 2,353 (1,00) | 1,107 (1,00) | 23,87 | 33,47 |
| vortex | visoka | robnik | 2,187 (0,93) | 1,036 (0,94) | 24,10 | 34,66 |
| vortex | visoka | trava | 1,394 (0,59) | 0,778 (0,70) | 23,20 | 33,68 |
| vortex | visoka | pesek | 1,374 (0,58) | 0,667 (0,60) | 24,66 | 33,97 |
| tiger | srednja | asfalt | 2,451 (1,00) | 1,552 (1,00) | 21,09 | 27,34 |
| tiger | srednja | robnik | 2,274 (0,93) | 1,453 (0,94) | 21,33 | 28,73 |
| tiger | srednja | trava | 1,299 (0,53) | 0,898 (0,58) | 24,62 | 34,40 |
| tiger | srednja | pesek | 1,145 (0,47) | 0,757 (0,49) | 26,01 | 35,13 |
| tiger | visoka | asfalt | 2,415 (1,00) | 1,539 (1,00) | 21,09 | 27,34 |
| tiger | visoka | robnik | 2,283 (0,94) | 1,437 (0,93) | 21,33 | 28,73 |
| tiger | visoka | trava | 1,385 (0,57) | 0,850 (0,55) | 24,83 | 34,38 |
| tiger | visoka | pesek | 1,175 (0,49) | 0,741 (0,48) | 26,25 | 35,41 |
| formula | srednja | asfalt | 2,447 (1,00) | 1,823 (1,00) | 18,34 | 21,63 |
| formula | srednja | robnik | 2,377 (0,97) | 1,715 (0,94) | 18,56 | 22,70 |
| formula | srednja | trava | 1,326 (0,54) | 1,001 (0,55) | 22,34 | 26,49 |
| formula | srednja | pesek | 1,187 (0,48) | 0,890 (0,49) | 23,38 | 26,60 |
| formula | visoka | asfalt | 2,369 (1,00) | 1,823 (1,00) | 18,34 | 21,63 |
| formula | visoka | robnik | 2,334 (0,98) | 1,727 (0,95) | 18,56 | 22,70 |
| formula | visoka | trava | 1,373 (0,58) | 1,030 (0,56) | 22,54 | 26,53 |
| formula | visoka | pesek | 1,213 (0,51) | 0,871 (0,48) | 23,54 | 26,60 |
| titan | srednja | asfalt | 1,780 (1,00) | 0,791 (1,00) | 31,65 | 45,21 |
| titan | srednja | robnik | 1,661 (0,93) | 0,740 (0,94) | 31,82 | 45,80 |
| titan | srednja | trava | 1,050 (0,59) | 0,599 (0,76) | 28,30 | 43,88 |
| titan | srednja | pesek | 1,041 (0,58) | 0,480 (0,61) | 29,26 | 45,26 |
| titan | visoka | asfalt | 1,783 (1,00) | 0,781 (1,00) | 31,65 | 45,21 |
| titan | visoka | robnik | 1,664 (0,93) | 0,730 (0,94) | 31,82 | 45,94 |
| titan | visoka | trava | 0,997 (0,56) | 0,602 (0,77) | 28,34 | 44,28 |
| titan | visoka | pesek | 1,061 (0,59) | 0,470 (0,60) | 29,47 | 45,12 |

- **Bočni oprijem:** trava in pesek imata manj oprijema od asfalta, robnik skoraj enako kot asfalt (razmerje je ohranjeno). Ustaljeno, s polnim volanom (Srednja), je delež asfalta potem: robnik 0,94–0,96, trava 0,48–0,67, pesek 0,49–0,61; od deleža po tabeli odstopa za največ 0,043. Zadržano 2 s: trava 0,51–0,71 (prej 0,47–0,61), pesek 0,49–0,61 (prej 0,44–0,57). Kratki vrhovi (0,5 s, tabela) so na travi in pesku nekoliko višji od ustaljenega stanja (TITAN na travi 0,757, ustaljeno 0,670); vzrok ni bil ločeno raziskan, merodajno je ustaljeno stanje. Pri Visoka so deleži podobni kot pri Srednja (trava 0,55–0,77 proti 0,55–0,76).
- **Prehodi med podlagami** so zvezni, brez sunka (meritve v 5.7).
- **Zaviranje s 100 km/h (Srednja, z ABS):** pri avtih s slick gumami je razmerje poti trava/asfalt 1,22–1,26 (prej 1,17–1,22), pesek/asfalt 1,23–1,28 (prej 1,23–1,27). Pri drugih štirih avtih je pot skoraj enaka kot na asfaltu: trava/asfalt 0,97–1,02 (prej 0,89–0,98), pesek/asfalt 1,00–1,03 (prej 0,92–1,05). To ni realno; pomanjkljivost je obstajala že prej (11).
- **Verjeten vzrok** (izračun iz konstant; deleža obeh vplivov nista bila ločeno izmerjena): vzdolžni oprijem trave je 0,85 asfaltnega, kar bi pojemek zmanjšalo za 15 % (pri teh štirih avtih za 0,13–0,18 g od srednjega pojemka na asfaltu). Upor trave pojemek poveča: obstoječi upor kotaljenja trave (`c0`, `c1`, 1.6), pomnožen s faktorjem trave 0,55 in z razmerjem novega in dosedanjega oprijema (`kD` 0,475–0,769; upor je bil umerjen na oprijem dosedanjega modela), je pri 100 km/h 0,15–0,17 g (prej 0,32 g), pri nižji hitrosti manj. Tako upor izgubo oprijema večinoma izravna. Pri slick gumah je vzdolžni oprijem na travi manjši še za faktor `loose`, zato je pot daljša.
- **Speljevanje do 60 km/h (Srednja):** razmerje časov trava/asfalt je 1,29–2,38 (prej 1,41–2,22), pesek/asfalt 1,26–2,24 (prej 1,39–2,28); pri speljevanju se manjši vzdolžni oprijem in upor trave seštejeta.
- **Kaj bi bilo treba popraviti:** v resnici ima suha trava precej manjši oprijem kot suh asfalt in pot zaviranja na njej je daljša; za točno razmerje je potreben vir. Popravek (manjši vzdolžni oprijem trave ali manjši upor trave pri zaviranju) bi spremenil obstoječa razmerja podlag, ki jih je bilo treba ohraniti, zato je predlagan v razdelku 14 in čaka odobritev.

## 9. AI tekmeci (nespremenjeni)

Vožnja tekmecev (`aiControl`), njihov profil hitrosti (`Race._prof`), zavorni pojemek in pomoč (`CSK.ai*`) so nespremenjeni. Tekmeci vozijo z isto fiziko kot igralec (v meritvah »potem« z novo), s pomočjo Visoka in v slogu Običajen. Igralčev avto in tekmec istega modela sta enaka: na ravni ploskvi je največja razlika bočnega pospeška (60, 100 in 160 km/h) 0,000 g, zavorne poti 100–0 0,00 m, časa 0–100 0,00 s in najvišje hitrosti 0,0 km/h (prej 0,000 g, 0,00 m, 0,00 s in 0,0 km/h). Razlike med igralcem in tekmeci torej ne izvirajo iz avtov.

**Načrt profila** je bočni pospešek, za katerega igra naredi profil hitrosti tekmecev: `CSK.aiLatA` × `amax` avta iz `ARC` / 1,8, v g. Hitrost tekmeca na profilu igra pomnoži z njegovo spretnostjo in sprotno »gumico« (faktor glede na zaostanek ali prednost), skupaj omejeno navzgor. Števci so opisani v 4.3: stik z zidom se šteje ob vsakem novem stiku, zavrtenje je zdrs nad 60° pri več kot 8 m/s, »s zunaj« so sekunde z vsemi štirimi kolesi zunaj ceste. Vsote so po vseh tekmecih 12 dirk (šest avtov, dve progi), če ni navedeno drugače.

### 9.1 Časi krogov: igralec proti tekmecem

Razlika je (igralec − AI) / AI; negativna pomeni, da je igralec hitrejši. Igralec je povprečje njegovih letečih krogov (od 2. kroga naprej), AI povprečje letečih krogov vseh tekmecev, ki so jih prevozili. Mesto je igralčeva uvrstitev v cilju.

| vozilo | proga | osnova, prej: igralec / AI (s) | osnova, potem: igralec / AI (s) | osnova: razlika prej → potem | osnova: mesto prej → potem | čist igralec, potem: razlika, mesto | profil vseh, potem: razlika, mesto |
|---|---|---|---|---|---|---|---|
| pico | Jezero | 46,31 / 46,44 | 76,98 / 70,71 | −0,3 % → +8,9 % | 4. → 8. | −19,1 %, 1. | +0,5 %, 6. |
| kaze | Jezero | 46,04 / 46,34 | 77,69 / 70,64 | −0,6 % → +10,0 % | 4. → 8. | −22,4 %, 1. | −0,4 %, 6. |
| vortex | Jezero | 45,59 / 46,23 | 73,74 / 74,16 | −1,4 % → −0,6 % | 2. → 3. | −24,9 %, 1. | +1,2 %, 4. |
| tiger | Jezero | 42,56 / 43,09 | 50,67 / 47,49 | −1,2 % → +6,7 % | 3. → 8. | −1,4 %, 4. | +0,1 %, 4. |
| formula | Jezero | 40,17 / 40,49 | 40,88 / 41,10 | −0,8 % → −0,5 % | 3. → 4. | −0,7 %, 4. | −0,5 %, 4. |
| titan | Jezero | 56,97 / 57,32 | 109,94 / 105,55 | −0,6 % → +4,2 % | 4. → 4. | −34,2 %, 1. | −0,6 %, 4. |
| pico | Toskana | 45,55 / 45,62 | 70,62 / 60,19 | −0,2 % → +17,3 % | 5. → 8. | −5,5 %, 5. | +0,8 %, 6. |
| kaze | Toskana | 45,25 / 45,61 | 64,07 / 60,75 | −0,8 % → +5,5 % | 4. → 7. | −8,5 %, 1. | +0,4 %, 7. |
| vortex | Toskana | 44,47 / 45,35 | 61,76 / 62,41 | −1,9 % → −1,0 % | 2. → 6. | −16,1 %, 1. | −2,9 %, 4. |
| tiger | Toskana | 42,32 / 42,80 | 49,27 / 47,98 | −1,1 % → +2,7 % | 3. → 8. | −6,2 %, 2. | −0,4 %, 4. |
| formula | Toskana | 40,84 / 41,33 | 41,64 / 41,99 | −1,2 % → −0,8 % | 3. → 4. | −0,3 %, 4. | −0,3 %, 4. |
| titan | Toskana | 56,17 / 56,26 | 79,99 / 69,99 | −0,2 % → +14,3 % | 5. → 8. | −4,7 %, 2. | −0,8 %, 4. |

- **Osnovna dirka** (igralčev avtopilot po profilu igre, kakršnega imajo tekmeci): prej je bila razlika −1,9 do −0,2 % (igralec hitrejši v 12 od 12 dirk), potem −1,0 do 17,3 % (igralec hitrejši v 4 od 12). Igralec starta zadnji in v 5 krogih ni zmagal ne prej ne potem (0 in 0 od 12): prej je bil na 2. do 5. mestu, potem na 3. do 8. mestu.
- **Čist igralec** (igralčev avtopilot po najboljšem čistem profilu, kot voznik, ki pozna mejo avta): potem je hitrejši od povprečja tekmecev v 12 od 12 dirk (−34,2 do −0,3 %) in od najhitrejšega tekmeca (njegovo povprečje letečih krogov) v 9 od 12. Zmaga v 6 dirkah (prej 12), v drugih je na 2. do 5. mestu. Pri TIGER GT in FORMULA ORKAN se igralčevo povprečje od povprečja najhitrejšega tekmeca razlikuje samo za 0,01–0,20 s na krog, kar s starta na zadnjem mestu v 5 krogih ne zadošča; najhitrejši tekmec je hitrejši od igralca v dirkah pico (Toskana), formula (Toskana), titan (Toskana). Ko starta prvi, zmaga v 10 od 12 (prej 12).
- **Profil vseh** (tudi tekmeci po igralčevem najboljšem čistem profilu): razlika −2,9 do 1,2 %, igralec zmaga v 0 od 12. Zmage tu ni pričakovati: vsi avti vozijo po profilu, pomnoženem z istima `kL` in `kB`, igralec pa starta zadnji; v cilju je na 4. do 7. mestu.

### 9.2 Vzrok: načrt profila proti oprijemu avta

| vozilo | načrt profila (g) | oprijem potem, 100 km/h (g) | načrt / oprijem | kL najboljšega čistega profila: Jezero / Toskana | AI, osnova: stiki z zidom, prej → potem | trki med avti, prej → potem | s zunaj, potem | odstopi / reševanja / zavrtenja, potem |
|---|---:|---:|---:|---|---|---|---:|---|
| pico | 1,86 | 0,99 | 1,89 | 0,55 / 0,50 | 0 → 707 | 27 → 117 | 1672,4 | 0 / 0 / 0 |
| kaze | 1,80 | 1,04 | 1,73 | 0,65 / 0,80 | 0 → 778 | 10 → 146 | 1775,6 | 0 / 0 / 0 |
| vortex | 1,91 | 1,10 | 1,73 | 0,70 / 0,60 | 0 → 928 | 14 → 161 | 2003,1 | 0 / 4 / 3 |
| tiger | 1,99 | 1,58 | 1,26 | 0,90 / 0,70 | 0 → 52 | 18 → 71 | 124,1 | 0 / 0 / 0 |
| formula | 2,07 | 1,96 | 1,06 | 1,10 / 0,85 | 0 → 0 | 20 → 14 | 0,0 | 0 / 0 / 0 |
| titan | 1,49 | 0,78 | 1,90 | 0,65 / 0,55 | 0 → 550 | 19 → 218 | 5329,2 | 3 / 67 / 1 |

Števci so vsote dveh dirk (Jezero in Toskana) za vsak avto.

- Profil tekmecev je narejen za oprijem dosedanjega modela. Z novo fiziko je načrt 1,06–1,90-krat večji od oprijema, ki ga avto ima: najbližje je pri FORMULI ORKAN (1,06), nato TIGER GT (1,26), pri drugih štirih 1,73–1,90. Tekmeci zato v ovinke zapeljejo prehitro: zadevajo zid, zapeljejo s ceste in se zaletavajo drug v drugega.
- Najboljši čist profil igralčevega avtopilota (4.2) je profil igre, pomnožen s `kL` 0,53–0,98 (povprečje Jezera in Toskane). Od razmerja oprijem / načrt se razlikuje za 0,00–0,15: avtopilot vozi čisto takrat, ko je profil prilagojen izmerjenemu oprijemu.
- V dirki s TITAN na Jezeru je cilj doseglo samo 4 od 7 tekmecev (3 odstopi zaradi škode).

### 9.3 Različice dirk in težavnost

| različica | razlika igralec/AI prej (%) | razlika igralec/AI potem (%) | stiki z zidom, prej → potem | trki med avti, prej → potem | odstopi, prej → potem | reševanja, prej → potem | tekmeci v cilju, prej → potem |
|---|---|---|---|---|---|---|---|
| osnova | −1,9 do −0,2 | −1,0 do 17,3 | 0 → 3015 | 108 → 727 | 0 → 3 | 0 → 71 | 84 → 81 (od 84) |
| lahka | −9,8 do −7,6 | −7,3 do 34,7 | 0 → 136 | 53 → 198 | 0 → 0 | 0 → 0 | 84 → 84 (od 84) |
| tezka | 0,2–2,5 | −24,4 do 7,2 | 0 → 5930 | 41 → 1527 | 0 → 8 | 0 → 216 | 84 → 76 (od 84) |
| spredaj | −2,3 do −0,8 | −8,8 do 14,9 | 0 → 3530 | 52 → 749 | 0 → 4 | 0 → 64 | 84 → 80 (od 84) |
| tipke | −1,2 do 1,4 | −3,9 do 46,3 | 0 → 3104 | 77 → 860 | 0 → 1 | 0 → 30 | 84 → 83 (od 84) |
| cistIgralec | −11,3 do −4,2 | −34,2 do −0,3 | 0 → 3976 | 73 → 702 | 0 → 4 | 0 → 71 | 84 → 80 (od 84) |
| cistIgralecSpredaj | −11,2 do −5,2 | −30,3 do −0,4 | 0 → 4812 | 32 → 931 | 0 → 5 | 0 → 73 | 84 → 79 (od 84) |
| profilVseh | −1,3 do 0,7 | −2,9 do 1,2 | 0 → 60 | 122 → 180 | 0 → 0 | 0 → 0 | 84 → 84 (od 84) |

- **Težavnost:** tekmeci so bili prej na lahki težavnosti počasnejši kot na srednji in na srednji počasnejši kot na težki v 12 od 12 dirk, potem samo v 2. Primer, PICO TURBO na Jezeru, povprečje letečih krogov tekmecev lahka / srednja / težka: prej 48,91 / 46,44 / 44,50 s, potem 57,17 / 70,71 / 75,68 s.
- Težavnost spremeni spretnost tekmecev (lahka 0,81–0,86, srednja 0,91–0,97, težka 1,06–1,12; prej enako: 0,81–0,86, 0,91–0,97, 1,06–1,12). Gumica je bila v dirkah na lahki težavnosti 0,96–1,05 prej in 0,94–1,05 potem, na srednji 0,96–1,05 in 0,96–1,05, na težki 0,99–1,06 in 0,99–1,06; obrnjenega vrstnega reda torej ne povzroča gumica. Ker je profil že na srednji težavnosti prehiter za oprijem, ga večja spretnost na težki naredi še hitrejšega: na težki je največ stikov z zidom, trkov in odstopov, zato so tekmeci tam počasnejši.

### 9.4 Odgovor in predlog

- **Ali so tekmeci z novo fiziko prehitri?** Po zmogljivosti avtov ne: avti so enaki (razlika 0). Igralčev avtopilot po profilu igre je prej in potem približno tako hiter kot tekmeci (9.1), igralec, ki pozna mejo avta, pa je hitrejši od povprečja tekmecev v 12 od 12 dirk in od najhitrejšega tekmeca v 9 od 12. Tekmeci so prepočasni zato, ker vozijo prehitro za oprijem: vzrok je njihovo vedenje, točneje profil hitrosti, ki je bil narejen za večji oprijem dosedanjega modela, ne avti in ne oprijem sam. Z novim oprijemom so najbližje primerni pri FORMULI ORKAN.
- **Poskus brez spremembe igre** (različica `profilVseh`, samo v merilnem orodju z obstoječima možnostma dirke `aiLatA` in `aiBrakeA`; v igri ni nastavitve za to): če je profil vseh avtov prilagojen izmerjenemu oprijemu, je razlika igralec/AI −2,9 do 1,2 %, tekmeci imajo 60 stikov z zidom (največ 22 v eni dirki) in 180 trkov, odstopov 0, cilj doseže 84 od 84 tekmecev.
- **Predlog (potrebna je odobritev):** za novo fiziko na suhem narediti profil hitrosti tekmecev iz izmerjenega oprijema po razredih (`kL`, `kB`), nato ponovno zagnati štiri teste AI in zrcalni test (10) ter ponoviti meritve. Brez odobritve ni spremenjeno nič; AI, `Race._prof` in nastavitve tekmecev so nespremenjeni.

## 10. Testi

Testi so tekli 14. in 15. 12. 2026 (ljubljanski čas). `npm run test:related` (`node tests/run.js --related --quiet`) je tekel enkrat, 14. 12. ob 18.58, na commitu eef51f7 (koda vožnje enaka kot v 3432fd0, na katerem so tekle meritve). CLAUDE.md predpisuje povezane teste brez ponavljanja, zato so po popravku 6239e0a ob 19.06 ponovno tekli samo testi, ki jih popravek zadeva, in testi novega modela. Pet brskalniških testov je teklo 14. 12. med 23.08 in 23.14, golden 15. 12. ob 5.20, oboje na be81757 (zadnji commit veje pred tem poročilom). Noben test ni preskočen ali onemogočen, nobena obstoječa referenca ni posodobljena z `--update` (nova referenca varovala je posneta s kodo `main`, razdelek 3) in nobena meja v preizkusih klasične fizike, dežja, snega in ledu ni spremenjena.

### 10.1 Pregled

| test | kaj preverja | rezultat | opomba |
|---|---|---|---|
| `npm run test:related` (eef51f7) | 42 testov, povezanih s 27 spremenjenimi datotekami (11 datotek kode in testov, 16 izvozov) | 37 testov v Node: 33 v redu, 4 rdeči (`shards` 17/18, `oblika-avta` 11/12, `nova` 37/41, `zrcalni` 21/22) | pet brskalniških testov je teklo posebej (spodaj); najdaljša sta `golden` (180 s) in `fleet` (83 s) |
| `shards` | seznam povezanih testov za vsako spremenjeno datoteko | 17/18 → **18/18** | pričakovani seznam za `js/core.js` ni imel obeh novih testov, ki ju `tests/run.js` že ima; popravljeno v 6239e0a |
| `oblika-avta` | vsak avto ima od konstruktorja do konca dirke iste ključe v istem vrstnem redu, zato si vsi avti delijo en skriti razred v pogonu JavaScript (ključ, dodan med dirko, je korak avta v gneči podražil približno dvakrat) | 11/12 → **12/12** | novi model je stanje udarca trave za vsako kolo med dirko dodal kot novo lastnost; v 6239e0a je na mestih 40–43 polja `nv1.f`. Prstni odtisi dirk z novo fiziko na Jezeru, Spa in Toskani so pred popravkom in po njem enaki |
| `nova1` (nov) | 34 preizkusov novega modela (2.3) | **34/34** | vrednosti v 10.2 in razdelkih 5–8 |
| `nova1-varovalo` (nov) | 12 dirk: klasična fizika (suho Jezero, suho Toskana, dež Toskana, zima Jezero, led na progi `envalira`) in nova fizika v vremenu, ki avte zapne na stari model (dež Jezero, rahel dež Toskana, dež Toskana s tovornjakom, zima Jezero, zima z dežjem Toskana, sneg na makadamu proge `gora`, led `envalira`); 13. preizkus: vsak scenarij nove fizike res vozi novo fiziko in noben ni suho poletje | **13/13** | prstni odtis stanja vseh avtov v vsakem koraku je enak referenci, posneti s kodo `main` (razdelek 3) |
| `golden` | 546 scenarijev s klasično fiziko; prstni odtis stanja avtov in odpadlih delov vsakih 10 s proti `tests/golden/sim.json` | **546/546** | 6239e0a: 147 s; be81757: 123 s; brez `--update` |
| stari model na veji proti `main` | merilno orodje z `--stari` (vsi avti zapeti na stari model) | **17030 števil, 0 razlik** | razdelek 3 |
| `nova` (obstoječi) | 41 preizkusov | **37/41** | devet starih suhih preizkusov je zelenih na starem modelu z nespremenjenimi mejami; štirje preizkusi s tekmeci so rdeči (10.2, 10.3) |
| `cisterna` | TITAN CISTERNA | **21/21** | zaviranje v ovinku po modelih (spodaj) |
| `zrcalni` | ZRCALNI VLAK | **21/22** | rdeč en preizkus: pregib pri enem AI vlaku na progi `bathurst` z novo fiziko (10.3) |
| brskalniški testi (be81757) | `nova` (izbira »Fizika vožnje« v nastavitvah, nova fizika v igri), `padec` (padec čez rob v grapo na Killarneyju, vrnitev na cesto v največ 1,5 s), `repro` (ponovljive dirke s semenom), `cisterna` in `zrcalni` (kamera drži cel sklop oziroma cel vlak) | **30/30, 34/34, 6/6, 16/16, 17/17** | 194, 24, 115, 109 in 107 s |
| zmogljivost, klasična fizika (`tests/browser/perf.test.mjs`) | klici risanja, oglišča, JS na sliko in gneča proti `tests/golden/perf.json` | **7/7** | enako referencam (10.4) |
| zmogljivost, nova fizika (začasna kopija testa) | isto, samo Jezero in Spa s 101 avtom | **3/5** | dve preseganji (10.4) |

**Ponovljivost izvozov:** vseh 11 izvozov (devet CSV, `primerjava.json`, `primerjava.md`) je bilo 15. 12. ponovno izračunanih iz surovih datotek v `docs/nova-v1/surovo/` (ukaz v 13); vsi so bajt za bajtom enaki shranjenim.

**Cisterna in zrcalni vlak** (3432fd0): preizkus trdega zaviranja v ovinku je ločen po modelih. Klasična fizika in stari model obdržita dosedanje pravilo: prvi pregib se pri zaviranju zapre za več kot 0,05 rad (zrcalni vlak: klasična 14 → 38°, stari model 9 → 14°). Novi model zavira vlečno vozilo po oseh z ABS-om izbrane stopnje pomoči, zato se sklop ne zloži v škarje: pri Nizka pregib ostane ali malo zraste, pri Srednja zraste za več kot 0,02 rad, noben pregib ne zraste za več kot 15° in noben ne doseže omejila (zrcalni vlak: Nizka 3,3 → 3,5°, Srednja 3,2 → 5,5°; cisterna 3 → 5°). Utemeljitev: pri težkih tovornih vozilih in priklopnikih je ABS obvezen (UN R13), njegov namen pa je prav to, da kolesa pri zaviranju ne blokirajo in se sklop ne zloži.

### 10.2 Trinajst prvotnih neuspehov

Ob začetku kontrole kakovosti je bilo v `tests/nova.test.js` rdečih 13 preizkusov: devet s starimi cilji suhe vožnje in štirje s tekmeci. Vsak je preverjen posebej. Noben ni izbrisan in nobena meja ni zrahljana: devet starih preizkusov z nespremenjenimi mejami zdaj preverja stari model (ta še vedno vozi v dežju, snegu in na ledu), za novi model pa ima `tests/nova1.test.js` nove cilje iz standardov in objavljenih razponov (15). Štirje preizkusi s tekmeci so nespremenjeni in ostajajo rdeči, ker kažejo pravo težavo.

| # | dosedanji preizkus (meja) | ocena | kaj preverja zdaj | izmerjeno |
|---|---|---|---|---|
| 1 | poln volan pri 60 km/h: 1,9–2,4 g | zastarel za novi model: arkadni oprijem, približno dvakrat večji od resničnega | stari model z isto mejo; novi model: največji bočni pospešek pri polnem volanu pri 60 km/h (najboljša od treh stopenj pomoči, brez podtlaka) v pasu razreda (cestni 0,95–1,05 g, športni 1,05–1,2 g, GT 1,3–1,6 g, formula 1,6–1,8 g, tovornjak 0,7–0,85 g), vsa flota največ 0,05 g od pasu | stari model 2,32 g; novi model na istem preizkusu 1,11 g; zdaj 1,000 / 1,056 / 1,121 / 1,523 / 1,756 / 0,789 g (PICO TURBO / KAZE RS / VORTEX 4WD / TIGER GT / FORMULA ORKAN / TITAN). Meritev v 5.1 je pri pomoči Visoka in s podtlakom, zato da malo drugačne vrednosti (KAZE RS 1,043 g, FORMULA ORKAN 1,823 g) |
| 2 | isto pri 100 km/h | isto kot 1 | stari model z isto mejo; novi kot 1 | stari model 2,29 g; novi model na istem preizkusu 1,10 g; bočni pospešek pri 100 km/h je v 5.1 |
| 3 | »isti motor in zavore kot klasična« (0–100 in 100–0 v 2 %) | zastarel za novi model: zavore so odvisne od obremenitve koles in ABS-a, speljevanje omejuje oprijem | stari model z isto mejo; novi: najvišja hitrost kot klasična ±1 %, speljevanje največ 1,06-krat oprijem, 100–0 v razponu razreda, pojemek 0,9–1,25-krat bočni oprijem | stari model 2,87 s in 23,9 m (klasična 2,87 s in 23,9 m); novi 100–0 21,9–45,0 m, pojemek 0,94–1,11-krat, najvišja hitrost npr. PICO TURBO 225,9 km/h (klasična 226,3) |
| 4 | tipke, poln volan: Visoka 15–32°, Nizka pri 110 km/h pod 35° | zastarel: resničen avto pri polnem volanu na tipkah ne drsi 15–32° | stari model z isto mejo; novi: brez zavrtenja, zdrs pod 8°, vsaj 0,9-krat bočni pospešek z zveznim volanom | stari model 20,6–25,5° (Nizka največ 22,6°); novi 0,8–3,9° |
| 5 | ustaljen ovinek: kot zdrsa avta 0,2–0,4 s × hitrost zasuka | zastarel: resničen avto ima v ustaljenem ovinku majhen kot zdrsa | stari model z isto mejo; novi: pod 3° in 0–0,2 s × hitrost zasuka | stari model 0,31–0,38 s; novi 0,64–1,34° in 0,034–0,097 s |
| 6 | zdrs v fazi z zavojem (po 0,3 s vsaj polovica ustaljenega zdrsa) | zastarel: meri arkadni zdrs | stari model z isto mejo; novi: stopnica volana na tipkah po načinu ISO 7401, dvig 0,15–0,5 s, prenihaj največ 1,6-krat, brez prenihaja čez ravno, podnihaj pod 6 °/s | stari model 7,4 od 10,7°; novi dvig 0,300–0,317 s, prenihaj 1,02–1,39-krat |
| 7 | slog Drseč, poln volan pri 60 km/h: 35–60°, brez zavrtenja | zastarel: stopnje pomoči so zdaj namenoma različne | stari model z isto mejo; novi: pri 110 km/h Nizka > Srednja + 5° > Visoka + 5° (FF in `truck`: Nizka > Srednja + 8°), vse pod 45°; slog Običajen s plinom v ovinku Nizka > Srednja + 4° > Visoka + 4° | stari model 55,0 / 51,0 / 54,9° (KAZE RS / FORMULA ORKAN / `truck`); novi npr. KAZE RS 32,0 / 20,4 / 12,1° (vse vrednosti v 7) |
| 8 | dve kolesi na travi pri 100 km/h: dodaten pojemek 0,08–0,18 g, nemir zasuka nad 1,5 °/s (rms) | delno zastarel: upor trave je skaliran z razmerjem novega in dosedanjega oprijema (`kD`) kot drugi oprijemi, zato je razmerje upora in oprijema enako kot prej; za točno spodnjo mejo ni vira | stari model z isto mejo; novi: vsaj 0,02 g več kot na asfaltu, nemir nad 0,5 °/s, brez zavrtenja | stari model +0,14 g in 2,6 °/s; novi +0,06 do +0,09 g in 0,6–1,6 °/s. Merilo za novi model je ohlapnejše; povezana prava težava je zaviranje na travi (8, 11) |
| 9 | slick gume na makadamu pri 70 km/h: 0,95–1,15-krat klasična | zastarel: pravo merilo je delež asfalta po obstoječih koeficientih podlag | stari model z isto mejo; novi: robnik vsaj 0,9-krat asfalt, trava in pesek pod 0,75-krat, vsaka podlaga največ 0,08 od deleža po koeficientih (vsa flota: 0,12) | stari model 1,65 g (klasična 1,52) in 1,57 g (klasična 1,39); novi največje odstopanje v floti 0,113 (`gozdar`), stari model bi imel 0,201 (`gad`) |
| 10 | tekmeci na robnikih (`aiKerb`): klasična fizika z 1,2 vsaj 6 % časa, privzeto pod 3 %; nova fizika z 0 pod 3 %, privzeto vsaj 6 % | prava težava: profil hitrosti tekmecev | nespremenjeno | rdeče: klasična 0,6 % → 14,3 % (v redu); nova privzeto 8,0 % (v redu), z `aiKerb` 0 še 5,0 % (mora biti pod 3 %) |
| 11 | dirka na progi `spa`: nič NaN, vsi avti se premikajo, trki med avti največ 1,5-krat klasična + 20, zdrsi nad 40° največ 6 | prava težava: profil hitrosti tekmecev | nespremenjeno | rdeče: 94 trkov (meja 39,5), 4 zdrsi, premika se 12 od 13 avtov; klasična 13 trkov, 0 zdrsov |
| 12 | isto na progi `bathurst` | prava težava: profil hitrosti tekmecev | nespremenjeno | rdeče: 92 trkov (meja 29), 4 zdrsi, premika se 13 od 13; klasična 6 trkov, 0 zdrsov |
| 13 | leteči krog avtopilota na progi `bathurst` največ 4 % počasnejši od klasične | deloma zastarel: z realnim oprijemom je krog počasnejši že zaradi manjšega oprijema (najboljši čist krog na Jezeru in v Toskani je daljši za 8,6–40,7 %, 6.1); avtopilot igre vozi po istem profilu kot tekmeci, zato je del razlike profil | nespremenjeno: novo merilo je odvisno od odločitve o profilu tekmecev | rdeče: nova 154,4 s, klasična 133,2 s (+15,9 %) |

### 10.3 Preizkusi s tekmeci in zrcalni vlak

Rdeči preizkusi s tekmeci (dobesedno iz izpisa) in rdeči preizkus zrcalnega vlaka:

```text
FAIL Preizkus: the rivals over the kerbs (aiKerb): the classic physics 6 % of the time or more with 1.2, under 3 % by default; the new physics under 3 % with 0, 6 % or more by default — classic 0.6 % -> 14.3 %, new 8.0 % -> 5.0 %
FAIL race spa: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 94 knocks, 4 slides, 12/13 moving; cs 13 knocks, 0 slides
FAIL race bathurst: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 92 knocks, 4 slides, 13/13 moving; cs 6 knocks, 0 slides
FAIL race bathurst: the autopilot's flying lap alone within 4 % of cs's — nova 154.4 s, cs 133.2 s
FAIL bathurst nova: joint 2 well within its stop (under 50 deg of 57): the second tank never swings out — 55 deg
```

Vseh pet ima isti vzrok kot težava v razdelku 9: tekmeci vozijo po profilu hitrosti, narejenem za arkadni oprijem (načrt profila je 1,06–1,90-krat izmerjeni oprijem, 9.2). V ovinke zapeljejo prehitro, gredo na široko (tudi čez robnike, ko je raba robnikov izklopljena), se zaletavajo med seboj in v zid, avto, ki ostane stati po nezgodi, pa podre preizkus »vsi avti se premikajo«. Na progi `bathurst` v istem testu zrcalnega vlaka (štirje vlaki: igralec na avtopilotu in trije tekmeci, 120 s) en AI vlak v prvem krogu (19,6 s) pregne drugi sklep do 55°; drugi vlaki ostanejo pri 19–23°, s klasično fiziko je največ 28°. Druge proge v istem testu so v redu (klasična `bathurst` 28°, nova `vrsic` 17°, nova `caracoles` 31°).

Dokaza, da je vzrok profil in ne avto:

- **Poskus `profilVseh`** v merilnem orodju (profil vseh avtov prilagojen izmerjenemu oprijemu z obstoječima možnostma dirke; igra ni spremenjena): stiki z zidom 3015 → 60, trki med avti 727 → 180, odstopov 0 (9.3, 9.4).
- **Začasna sonda zrcalnega vlaka** (samo v delovni mapi, ne v repozitoriju): s profilom tekmecev, pomanjšanim s faktorjem 0,85, 0,65 ali 0,55 (`aiLatA` in `aiBrakeA` dirke), je največji pregib 25°.

Štirih preizkusov s tekmeci z blažjim profilom nisem ponovil, ker bi to zahtevalo spremembo profila tekmecev, ki je brez vaše odobritve ne smem narediti. Testi niso spremenjeni, preskočeni ali onemogočeni; po prilagoditvi profila jih je treba zagnati znova (14).

### 10.4 Zmogljivost

Vse meritve veje v tem razdelku so tekle na kodi igre commita 6239e0a (`js/core.js` je enak kot v be81757). Test zmogljivosti (`tests/browser/perf.test.mjs`) vedno teče s klasično fiziko; ta je na veji enaka referencam (7/7). Za novo fiziko sem uporabil začasno kopijo testa z `S.phys = 'nova'` (samo v delovni mapi), na Jezeru in na Spa s 101 avtom, enkrat na veji in enkrat na `main`. Meje so iz testa: klici risanja in oglišča 1,1-krat referenca + 5 (oziroma + 20 tisoč), gneča iz `tests/golden/perf.json`. Proračun iz CLAUDE.md (do ~300 klicev, ~900 tisoč oglišč) velja za netestne proge; Jezero je testna proga in služi kot referenca.

| merilo (povprečje na sliko, v oklepaju največ) | meja | veja, klasična | `main`, nova | veja, nova |
|---|---|---|---|---|
| Jezero: klici risanja | največ 244 | 174 (217) | 182 (227) | 194 (**271**) |
| Jezero: oglišča | največ 659 tisoč | 448 tisoč (581 tisoč) | 471 tisoč (610 tisoč) | 409 tisoč (523 tisoč) |
| Jezero: JS na sliko | – | 0,68 ms | 0,73 ms | 1,51 ms |
| Spa, 101 avto: klici risanja | največ 320 | 230 (286) | 236 (290) | 242 (305) |
| Spa: oglišča | največ 708 tisoč | 503 tisoč (625 tisoč) | 514 tisoč (634 tisoč) | 508 tisoč (623 tisoč) |
| Spa: avtov na korak fizike | največ 72,5 | 68,1 | 68,8 | **78,3** |
| Spa: JS na sliko (razmerje do samega avta, meja 8,36) | – | 2,64 ms | 2,91 ms (4,99-krat 0,58 ms) | 3,94 ms (6,82-krat 0,58 ms) |
| rezultat | – | 7/7 (vse proge) | 5/5 | 3/5 |

**Jezero, največ klicev risanja.** Diagnostični zagoni (isti vzorec v prvem krogu, pri katerem ima veja z novo fiziko največ klicev):

| | veja, nova | `main`, nova | veja, klasična |
|---|---|---|---|
| igralec: mesto na krogu, hitrost | ~308 m, 90 km/h | ~378 m, 161 km/h | ~392 m, 164 km/h |
| tekmeci v 60 m / 120 m | 16 / 20 | 12 / 20 | 14 / 21 |
| tekmeci v vidnem polju / narisani s polno podrobnostjo | 20 / 14 | 16 / 9 | 15 / 8 |
| klici risanja (od tega tekmeci) | 271 (141) | 181 (77) | 171 (70) |
| delci / iskre | 653 / 547 | 274 / 39 | 260 / 52 |

Z novo fiziko je igralec v tem trenutku počasen sredi gruče tekmecev po nezgodah v prvih ovinkih: poškodovan avto se riše z 10 klici namesto 7, nad mejo škode je 5 tekmecev (4 narisani), odpadlih delov je 18, iskre in delci pa so večkratnik. Koda upodabljanja ni spremenjena; razliko povzročajo nezgode tekmecev, te pa profil hitrosti (9.2). Povprečje (194) je pod mejo; JS na sliko se med diagnostičnimi zagoni spreminja (1,38–2,19 ms).

**Spa, avtov na korak fizike.** Plan podrobnosti (`Race._lodPlan`) da polno hitrost korakov avtom blizu igralca, avtom v stiku ali blizu drugega avta in izjemam (v zraku, reševanje, razbit avto, boksi); drugi avti dobijo redke korake. Ločena meritev v Node (Spa, 101 avto, igralec 50., stoječi start, prvih 34 s = 4080 korakov; krajši odsek kot v brskalniškem testu, zato so številke nižje, primerjati je treba stolpce):

| povprečje na korak | `main`, nova | veja, klasična | veja, nova | veja, stari model (`--stari`) |
|---|---|---|---|---|
| avtov na korak fizike | 44,7 | 43,6 | 52,9 | 44,7 |
| s polno hitrostjo korakov (blizu igralca / v stiku ali blizu drugega / izjeme) | 25,8 (13,9 / 10,0 / 0,9) | 24,4 (13,3 / 9,1 / 0,9) | 36,7 (16,9 / 17,9 / 0,9) | 25,8 (13,9 / 10,0 / 0,9) |
| z redkimi koraki | 18,9 | 19,3 | 16,2 | 18,9 |
| tekmeci s škodo vsaj 0,45 na koncu | 0 | 0 | 6 | 0 |
| povprečna hitrost tekmecev | 159 km/h | 148 km/h | 137 km/h | 159 km/h |

Z novo fiziko je avtov v stiku ali blizu drugega avta skoraj dvakrat več (17,9 proti 10,0), ker tekmeci po nezgodah vozijo počasneje in bolj nagneteno; zato dobi več avtov polno hitrost korakov. Stari model na veji da iste številke kot `main`.

**Cena koraka** (Node; KAZE RS in 7 tekmecev, mikrosekunde; najmanjša vrednost dveh ponovitev):

| µs | `main`, klasična | veja, klasična | `main`, nova | veja, nova | veja, stari model |
|---|---|---|---|---|---|
| korak dirke | 16,8 | 16,5 | 17,1 | 25,9 | 17,0 |
| fizika na avto | 0,84 | 0,85 | 0,94 | 1,79 | 0,93 |
| sam avto brez tekmecev, fizika | 0,77 | 0,80 | 0,98 | 1,81 | 0,87 |

Posamezni zagoni močno nihajo (npr. veja s klasično fiziko 26,1 µs v prvi in 16,5 µs v drugi ponovitvi), zato so številke samo okvirne. Novi model je na avto v obeh ponovitvah približno 1,9-krat dražji od starega (1,79–1,83 µs proti 0,93–0,95 µs): vsako kolo ima svoje sile gume, obremenitev, zdrs in ABS.

**Sklep.** Klasična fizika je na veji enaka referencam. Z novo fiziko sta dve preseganji: največ klicev risanja na Jezeru (271 > 244; povprečje 194 je pod mejo in tudi največ je pod proračunom 300 iz CLAUDE.md) in avtov na korak fizike na Spa (78,3 > 72,5; razmerje JS do samega avta 6,82 je pod mejo 8,36). Prvo povzročajo nezgode tekmecev, drugo nezgode in nagnetenost tekmecev skupaj z dražjim korakom novega modela. Meje testa niso spremenjene in reference niso posodobljene. Meritev je treba ponoviti po prilagoditvi profila tekmecev (potrebna je odobritev) in po optimizaciji koraka (14).

## 11. Znane napake in omejitve

1. **Tekmeci na suhem z novo fiziko (najpomembnejše).** Profil hitrosti (`Race._prof`) je narejen za arkadni oprijem, zato tekmeci vozijo prehitro za oprijem: več stikov z zidom, trkov, reševanj in odstopov, obrnjen vrstni red težavnosti, štirje rdeči preizkusi s tekmeci in rdeč preizkus zrcalnega vlaka (9, 10.3). Ni spremenjeno, ker je potrebna vaša odobritev.
2. **Zmogljivost z novo fiziko:** dve preseganji v testu zmogljivosti; korak novega modela je na avto približno 1,9-krat dražji (10.4).
3. **Zaviranje na travi** je pri avtih s cestnimi gumami skoraj tako dobro kot na asfaltu (TITAN ima na travi celo nekoliko krajšo pot); pri starem modelu je bila pot na travi še krajša (8). Zato je majhen tudi bočni odmik pri polnem zaviranju s kolesoma ene strani na travi (5.7). Za točno razmerje ni vira, zato je merilo trave v testu ohlapno (10.2, št. 8). Popravek bi spremenil obstoječa razmerja podlag in čaka odobritev.
4. **Pasovi oprijema:** KAZE RS je malo pod pasom športnih avtov, TIGER GT pri 160 km/h in FORMULA ORKAN pri 60 km/h pa malo nad pasom (5.1, 5.9).
5. **ABS in odziv:** zdrs ABS-a pri slick gumah je pod 0,10 (5.9); prenihaj hitrosti zasuka se je pri PICO TURBO (10,7 → 16,1 %) in TITAN (9,9 → 16,0 %) povečal, zasuk je pri teh dveh manj dušen (5.6); delno zaviranje ima 9 % daljšo pot, kar je fizikalno pravilno (zavore ustavljajo še vrteče se mase), a tekmeci zavirajo pogosto delno, zato vpliva nanje (5.2).
6. **Pospešek 0–100 km/h:** VORTEX 4WD, TIGER GT, FORMULA ORKAN in TITAN pospešijo hitreje kot prej (čas −17,5 % do −29,5 %). Kratki časi so posledica moči igre (moč motorja je pomnožena s PWR_MULT 1,75, ki jo uporabljajo tudi klasična fizika, stari model in tekmeci), ne gum (5.3).
7. **Ročna zavora:** merilo umiritve po ročni zavori pri FORMULA ORKAN ni dovolj zanesljivo (5.8). Igralec ročne zavore v igri nima.
8. **Pomoč pri driftu** (7): pri FF avtih in tovornjakih sta Srednja in Visoka v slogu Drseč blizu skupaj (PICO TURBO, `truck`); FORMULA ORKAN se v slogu Drseč pri Nizka dvakrat zavrti pri lovljenju zdrsa; VORTEX 4WD pri Nizka niha; pri Visoka sta FORMULA ORKAN in VORTEX 4WD tik pod 12°; Nizka in Srednja imata ponekod podoben povprečni kot (Nizka bolj niha). Občutek mora potrditi ročna vožnja.
9. **Priklopniki:** z novim modelom se sklop pod ABS-om pri zaviranju v ovinku ne zloži; pri Nizka (manj ABS-a) bi bilo treba z ročno vožnjo preveriti, ali je to dovolj živo (10.1).
10. **Rekordi:** rekordi so ločeni po fiziki (`id@cs`, `id@nova`). Rekordi nove fizike, postavljeni s starim modelom, z novim niso primerljivi; niso izbrisani. Testna stran ima lastne shranjene podatke.
11. **Dokumentacija:** razdelek »Fizika vožnje« v `docs/igra.md` opisuje stari model; ob morebitni združitvi ga je treba posodobiti (ni spremenjen, ker je zunaj obsega).
12. **Enakomernost krogov:** z naključno motnjo volana je pri avtopilotu slabša v 10 od 12 voženj (najbolj TITAN v Toskani, 0,099 → 1,098 s), na tipkah pa boljša v 9 od 12. Pri profilu igre je odklon velik (do 2,455 s z avtopilotom in do 3,300 s na tipkah) zaradi nezgod, ne zaradi avta (6.3).
13. **Števec stikov z zidom** v orodju šteje vsak nov stik: dolg drsljaj ob zidu je en stik, več kratkih dotikov je več stikov (6, 9).
14. **Avtomatsko testiranje ne nadomesti občutka:** meritve so iz simulacije z avtopilotom in s skriptnimi manevri; kako se avto čuti pod prsti (zvezni prehodi, lovljenje zdrsa, zaviranje na meji), mora potrditi ročni preizkus (12).

## 12. Ročni preizkus (navodila za primerjavo)

Testna stran: https://physics-test-v1.rra-test.workers.dev (ločen izvor z lastnimi shranjenimi podatki: napredek in nastavitve na glavni strani ostanejo nedotaknjeni). Za primerjavo: https://jurekopac26-beep.github.io/dirkaska-igra/ ali ista testna stran s fiziko Klasična.

1. **Nastavitve:** »Fizika vožnje« → Nova (velja od naslednje dirke). »Slog nove fizike« Običajen, »Pomoč pri driftu« Visoka (privzeto). Upravljanje naj bo pri vseh vožnjah enako (tipke ali krmilnik).
2. **Proga:** na naslovnem zaslonu gumb NEUPORABNO odpre testne proge; izberite Jezero, pozneje Toskano. Suho poletno vreme (v dežju, snegu ali na ledu vozi stari model).
3. **Avti:** po vrsti PICO TURBO, KAZE RS, VORTEX 4WD, TIGER GT, FORMULA ORKAN in TITAN.
4. **Krogi:** vsaj 5 zaporednih letečih krogov z vsakim avtom na vsaki progi; zapišite vsak čas kroga, nato povprečje ter najhitrejši in najpočasnejši krog. Rezultate primerjajte z avtopilotom v 6.1 in 6.2 samo okvirno (avtopilot ni človek).
5. **Na kaj biti pozoren:**
   - oprijem v hitrih in počasnih ovinkih: na meji naj najprej popusti prednja os (podkrmarjenje, 5.4); pri avtih s pogonom zadaj in pri nižji pomoči naj plin v ovinku rep zmerno zasuče (7);
   - zaviranje s 100 km/h in v ovinek: z ABS-om (Visoka, Srednja) naj avto ostane voden; pri Nizka naj kolesa za trenutek blokirajo in avto podaljša pot;
   - pomoč pri driftu: isti ovinek pri Nizka, Srednja in Visoka, v slogu Običajen in Drseč; stopnje naj se jasno razlikujejo, Nizka naj dovoli največ zdrsa, Visoka naj ga ujame;
   - podlage: robnik skoraj kot asfalt, trava in pesek opazno manj oprijema, prehodi brez sunka; zaviranje na travi (znana težava 3);
   - tekmeci v dirki: ali zapeljejo s ceste, se zaletavajo ali obstanejo (znana težava 1).
6. **Primerjava s Klasično:** iste vožnje s fiziko Klasična (velja od naslednje dirke); pričakovano so z novo fiziko krogi daljši, ker je oprijem bližje resničnemu (5.1, 6.1).
7. **Rekordi** se shranijo ločeno po fiziki; rekordov ne brišite, ker so podlaga za primerjavo.

## 13. Kako ponoviti meritve in teste

Vsi ukazi tečejo v korenu repozitorija na veji `physics-test-v1`. Meritve »prej« tečejo z istim orodjem na kopiji `main` (spremenljivka `GAME_ROOT`). Orodje mora za `--krogiIz` dobiti nestisnjeno datoteko.

```text
git worktree add ../main-38626f2 38626f2
GAME_ROOT=../main-38626f2 node tools/nova/v1-meritve.js A-prej.json --oznaka prej --del ravnina,krogi,tipke,drsenje,enakost,flota --vzporedno 4
node tools/nova/v1-meritve.js A-potem.json --oznaka potem --del ravnina,krogi,tipke,drsenje,enakost,flota --vzporedno 4
GAME_ROOT=../main-38626f2 node tools/nova/v1-meritve.js B-prej.json --oznaka prej --del ai,aiVec --krogiIz A-prej.json
node tools/nova/v1-meritve.js B-potem.json --oznaka potem --del ai,aiVec --krogiIz A-potem.json
node tools/nova/v1-meritve.js D-stari.json --oznaka stari --stari --del ravnina,krogi,enakost
node tools/nova/v1-primerjava.js --prej A-prej.json,B-prej.json --potem A-potem.json,B-potem.json --stari D-stari.json --izhod docs/nova-v1
```

Izvoze iz shranjenih surovih datotek (brez novega merjenja) naredi zadnji ukaz s potmi do `docs/nova-v1/surovo/*.json.gz` (orodje bere stisnjene datoteke); za `--krogiIz` datoteko najprej razširite (`gunzip -k`). Surove datoteke hranijo commit, datum, različico Node in pogoje meritve.

Testi:

```text
npm run test:related
node tests/nova1.test.js
node tests/nova1-varovalo.test.js
node tests/nova.test.js
node tests/cisterna.test.js
node tests/zrcalni.test.js
node tests/golden.test.js
node tests/browser/perf.test.mjs
node tests/browser/nova.test.mjs
```

Reference (`tests/golden/*.json`) se s kodo veje nikoli ne posodabljajo z `--update`: razlika pomeni spremembo vedenja, ki jo je treba pojasniti. Referenca varovala se posname samo s kodo `main` (3).

## 14. Priporočila za naslednjo fazo

1. **Profil tekmecev za novo fiziko na suhem** (potrebna je vaša odobritev): hitrostni profil tekmecev (`Race._prof`) za novo fiziko izpeljati iz izmerjenega oprijema po razredih (`kL`, `kB`, kot v poskusu `profilVseh`), nato zagnati štiri preizkuse s tekmeci in zrcalni test, ponoviti meritve dirk in na podlagi teh določiti novo merilo kroga avtopilota (10.2, št. 13). Klasična fizika, dež, sneg in led naj ostanejo nespremenjeni.
2. **Zaviranje na travi** (odobritev in vir): manjši vzdolžni oprijem ali manjši upor trave pri zaviranju za novi model, s pazljivostjo do obstoječih razmerij podlag (8).
3. **Fino nastavljanje gum:** KAZE RS v pas, TIGER GT in FORMULA ORKAN s podtlakom v pas pri vseh hitrostih; zdrs ABS-a pri slick gumah; prenihaj zasuka pri PICO TURBO in TITAN; zaviranje priklopnikov pri Nizka (5, 10.1).
4. **Cena koraka in zmogljivost:** optimizirati `Car._nova1` (manj ponovljenih izračunov na kolo) in ponoviti test zmogljivosti z novo fiziko po prilagoditvi profila tekmecev (10.4).
5. **Pomoč pri driftu:** bolj ločiti Srednja in Visoka pri FF in tovornjakih v slogu Drseč, umiriti FORMULA ORKAN in VORTEX 4WD pri Nizka, Visoka pri FORMULA ORKAN in VORTEX 4WD malo nad 12° (7).
6. **Ročna potrditev občutka** po postopku v 12, z zapisom časov in opažanj za vsak avto.
7. **Rekordi** nove fizike: odločitev, ali stare rekorde nove fizike označiti kot neprimerljive (odobritev; nič se ne briše).
8. **Ob morebitni združitvi** posodobiti razdelek »Fizika vožnje« v `docs/igra.md` in opis v meniju.

## 15. Viri in utemeljitve

- **Ustaljen krožni preizkus** (ISO 4138): gradient podkrmarjenja in ravnotežje na meji (5.4).
- **Odziv na volan** (ISO 7401, stopnica volana): čas dviga, prenihaj (5.5, 10.2).
- **Sinus z zadržkom** (FMVSS 126, UN R140; preizkus elektronskega nadzora stabilnosti): razmerja hitrosti zasuka po koncu manevra (5.6).
- **ABS pri težkih vozilih in priklopnikih** (UN R13, splošno): zaviranje sklopa brez zlaganja (10.1).
- **Objavljeni tipični razponi** iz literature o dinamiki vozil in pnevmatikah: bočni pospešek po razredih avtov, zavorna pot 100–0 km/h po razredih, vrhovi zdrsa gum (cestne 5–8°, slick 4–6°), vzdolžni zdrs ABS-a okoli 10–15 %, relaksacijska dolžina 0,3–0,5 m; empirični modeli pnevmatik za obliko krivulje sile (1.2).
- **Kjer vira ni** (upor in zaviranje na travi, merilo trave v testu, meje pomoči pri driftu), je to v poročilu izrecno navedeno; meje pomoči pri driftu so izbrane tako, da so stopnje jasno ločene, in jih mora potrditi ročna vožnja.

## Priloga

### Dirke s tekmeci (vse različice)

| vozilo | proga | varianta | prej: igralec / AI | prej: igralec − AI | potem: igralec / AI | potem: igralec − AI | prej / potem: mesto | potem AI: končalo, odstopi, zid, izven 4 (s) |
|---|---|---|---|---:|---|---:|---|---|
| pico | jezero | osnova | 46,31 / 46,44 | −0,13 s (−0,3 %) | 76,98 / 70,71 | +6,27 s (+8,9 %) | 4 / 8 | 7/7, 0, 456, 1161 |
| pico | toskana | osnova | 45,55 / 45,62 | −0,07 s (−0,2 %) | 70,62 / 60,19 | +10,43 s (+17,3 %) | 5 / 8 | 7/7, 0, 251, 511 |
| kaze | jezero | osnova | 46,04 / 46,34 | −0,30 s (−0,6 %) | 77,69 / 70,64 | +7,05 s (+10,0 %) | 4 / 8 | 7/7, 0, 456, 1182 |
| kaze | toskana | osnova | 45,25 / 45,61 | −0,36 s (−0,8 %) | 64,07 / 60,75 | +3,32 s (+5,5 %) | 4 / 7 | 7/7, 0, 322, 594 |
| vortex | jezero | osnova | 45,59 / 46,23 | −0,64 s (−1,4 %) | 73,74 / 74,16 | −0,42 s (−0,6 %) | 2 / 3 | 7/7, 0, 585, 1373 |
| vortex | toskana | osnova | 44,47 / 45,35 | −0,88 s (−1,9 %) | 61,76 / 62,41 | −0,65 s (−1,0 %) | 2 / 6 | 7/7, 0, 343, 630 |
| tiger | jezero | osnova | 42,56 / 43,09 | −0,53 s (−1,2 %) | 50,67 / 47,49 | +3,18 s (+6,7 %) | 3 / 8 | 7/7, 0, 13, 55 |
| tiger | toskana | osnova | 42,32 / 42,80 | −0,48 s (−1,1 %) | 49,27 / 47,98 | +1,29 s (+2,7 %) | 3 / 8 | 7/7, 0, 39, 69 |
| formula | jezero | osnova | 40,17 / 40,49 | −0,32 s (−0,8 %) | 40,88 / 41,10 | −0,22 s (−0,5 %) | 3 / 4 | 7/7, 0, 0, 0 |
| formula | toskana | osnova | 40,84 / 41,33 | −0,49 s (−1,2 %) | 41,64 / 41,99 | −0,35 s (−0,8 %) | 3 / 4 | 7/7, 0, 0, 0 |
| titan | jezero | osnova | 56,97 / 57,32 | −0,35 s (−0,6 %) | 109,94 / 105,55 | +4,39 s (+4,2 %) | 4 / 4 | 4/7, 3, 375, 4934 |
| titan | toskana | osnova | 56,17 / 56,26 | −0,09 s (−0,2 %) | 79,99 / 69,99 | +10,00 s (+14,3 %) | 5 / 8 | 7/7, 0, 175, 395 |
| pico | jezero | cistIgralec | 42,87 / 45,37 | −2,50 s (−5,5 %) | 59,95 / 74,08 | −14,13 s (−19,1 %) | 1 / 1 | 7/7, 0, 625, 1425 |
| pico | toskana | cistIgralec | 41,87 / 44,53 | −2,66 s (−6,0 %) | 58,67 / 62,06 | −3,39 s (−5,5 %) | 1 / 5 | 7/7, 0, 342, 611 |
| kaze | jezero | cistIgralec | 43,46 / 45,61 | −2,15 s (−4,7 %) | 57,59 / 74,24 | −16,65 s (−22,4 %) | 1 / 1 | 7/7, 0, 632, 1475 |
| kaze | toskana | cistIgralec | 42,83 / 44,71 | −1,88 s (−4,2 %) | 58,02 / 63,40 | −5,38 s (−8,5 %) | 1 / 1 | 7/7, 0, 444, 737 |
| vortex | jezero | cistIgralec | 42,30 / 45,38 | −3,08 s (−6,8 %) | 55,61 / 74,02 | −18,41 s (−24,9 %) | 1 / 1 | 7/7, 0, 625, 1430 |
| vortex | toskana | cistIgralec | 40,98 / 44,41 | −3,43 s (−7,7 %) | 53,14 / 63,30 | −10,16 s (−16,1 %) | 1 / 1 | 7/7, 0, 487, 735 |
| tiger | jezero | cistIgralec | 38,86 / 42,05 | −3,19 s (−7,6 %) | 47,08 / 47,76 | −0,68 s (−1,4 %) | 1 / 4 | 7/7, 0, 9, 33 |
| tiger | toskana | cistIgralec | 38,49 / 42,04 | −3,55 s (−8,4 %) | 45,92 / 48,94 | −3,02 s (−6,2 %) | 1 / 2 | 7/7, 0, 47, 94 |
| formula | jezero | cistIgralec | 35,26 / 39,76 | −4,50 s (−11,3 %) | 40,71 / 40,98 | −0,27 s (−0,7 %) | 1 / 4 | 7/7, 0, 0, 0 |
| formula | toskana | cistIgralec | 36,50 / 40,29 | −3,79 s (−9,4 %) | 41,89 / 42,02 | −0,13 s (−0,3 %) | 1 / 4 | 7/7, 0, 0, 0 |
| titan | jezero | cistIgralec | 51,72 / 56,05 | −4,33 s (−7,7 %) | 66,48 / 101,09 | −34,61 s (−34,2 %) | 1 / 1 | 3/7, 4, 486, 6388 |
| titan | toskana | cistIgralec | 50,34 / 54,71 | −4,37 s (−8,0 %) | 69,60 / 73,02 | −3,42 s (−4,7 %) | 1 / 2 | 7/7, 0, 279, 546 |
| pico | jezero | profilVseh | 43,31 / 43,50 | −0,19 s (−0,4 %) | 60,80 / 60,52 | +0,28 s (+0,5 %) | 5 / 6 | 7/7, 0, 2, 8 |
| pico | toskana | profilVseh | 42,45 / 42,43 | +0,02 s (0,0 %) | 58,42 / 57,96 | +0,46 s (+0,8 %) | 4 / 6 | 7/7, 0, 0, 0 |
| kaze | jezero | profilVseh | 44,00 / 43,70 | +0,30 s (+0,7 %) | 58,74 / 58,99 | −0,25 s (−0,4 %) | 8 / 6 | 7/7, 0, 0, 1 |
| kaze | toskana | profilVseh | 42,64 / 42,41 | +0,23 s (+0,5 %) | 56,77 / 56,55 | +0,22 s (+0,4 %) | 6 / 7 | 7/7, 0, 22, 30 |
| vortex | jezero | profilVseh | 43,02 / 43,17 | −0,15 s (−0,3 %) | 59,34 / 58,64 | +0,70 s (+1,2 %) | 3 / 4 | 7/7, 0, 11, 44 |
| vortex | toskana | profilVseh | 42,08 / 42,47 | −0,39 s (−0,9 %) | 54,08 / 55,70 | −1,62 s (−2,9 %) | 3 / 4 | 7/7, 0, 10, 46 |
| tiger | jezero | profilVseh | 38,70 / 39,21 | −0,51 s (−1,3 %) | 47,40 / 47,37 | +0,03 s (+0,1 %) | 3 / 4 | 7/7, 0, 5, 16 |
| tiger | toskana | profilVseh | 39,14 / 39,36 | −0,22 s (−0,6 %) | 46,02 / 46,21 | −0,19 s (−0,4 %) | 4 / 4 | 7/7, 0, 0, 0 |
| formula | jezero | profilVseh | 35,70 / 35,92 | −0,22 s (−0,6 %) | 40,77 / 40,96 | −0,19 s (−0,5 %) | 4 / 4 | 7/7, 0, 3, 6 |
| formula | toskana | profilVseh | 37,57 / 37,89 | −0,32 s (−0,8 %) | 40,55 / 40,67 | −0,12 s (−0,3 %) | 4 / 4 | 7/7, 0, 0, 0 |
| titan | jezero | profilVseh | 52,91 / 52,94 | −0,03 s (−0,1 %) | 67,65 / 68,07 | −0,42 s (−0,6 %) | 6 / 4 | 7/7, 0, 7, 20 |
| titan | toskana | profilVseh | 51,17 / 51,45 | −0,28 s (−0,5 %) | 64,67 / 65,16 | −0,49 s (−0,8 %) | 4 / 4 | 7/7, 0, 0, 2 |
| pico | jezero | lahka | 45,17 / 48,91 | −3,74 s (−7,6 %) | 76,99 / 57,17 | +19,82 s (+34,7 %) | 1 / 8 | 7/7, 0, 10, 33 |
| pico | toskana | lahka | 44,01 / 48,14 | −4,13 s (−8,6 %) | 68,99 / 56,29 | +12,70 s (+22,6 %) | 1 / 8 | 7/7, 0, 0, 0 |
| kaze | jezero | lahka | 45,13 / 48,93 | −3,80 s (−7,8 %) | 77,46 / 57,98 | +19,48 s (+33,6 %) | 1 / 8 | 7/7, 0, 14, 49 |
| kaze | toskana | lahka | 44,24 / 48,20 | −3,96 s (−8,2 %) | 64,27 / 56,03 | +8,24 s (+14,7 %) | 1 / 8 | 7/7, 0, 1, 2 |
| vortex | jezero | lahka | 44,51 / 48,87 | −4,36 s (−8,9 %) | 67,56 / 60,39 | +7,17 s (+11,9 %) | 1 / 7 | 7/7, 0, 91, 263 |
| vortex | toskana | lahka | 43,39 / 48,11 | −4,72 s (−9,8 %) | 61,84 / 56,08 | +5,76 s (+10,3 %) | 1 / 8 | 7/7, 0, 8, 14 |
| tiger | jezero | lahka | 41,53 / 45,51 | −3,98 s (−8,7 %) | 51,41 / 50,05 | +1,36 s (+2,7 %) | 1 / 8 | 7/7, 0, 0, 0 |
| tiger | toskana | lahka | 41,40 / 45,58 | −4,18 s (−9,2 %) | 54,07 / 49,02 | +5,05 s (+10,3 %) | 1 / 8 | 7/7, 0, 2, 2 |
| formula | jezero | lahka | 39,25 / 43,01 | −3,76 s (−8,7 %) | 40,16 / 43,00 | −2,84 s (−6,6 %) | 1 / 1 | 7/7, 0, 0, 0 |
| formula | toskana | lahka | 39,78 / 43,69 | −3,91 s (−8,9 %) | 40,75 / 43,96 | −3,21 s (−7,3 %) | 1 / 1 | 7/7, 0, 0, 0 |
| titan | jezero | lahka | 55,45 / 60,31 | −4,86 s (−8,1 %) | 87,00 / 66,93 | +20,07 s (+30,0 %) | 1 / 8 | 7/7, 0, 8, 42 |
| titan | toskana | lahka | 54,34 / 59,03 | −4,69 s (−7,9 %) | 79,48 / 65,32 | +14,16 s (+21,7 %) | 1 / 8 | 7/7, 0, 2, 2 |
| pico | jezero | tezka | 45,29 / 44,50 | +0,79 s (+1,8 %) | 81,16 / 75,68 | +5,48 s (+7,2 %) | 8 / 8 | 7/7, 0, 647, 1527 |
| pico | toskana | tezka | 44,47 / 43,57 | +0,90 s (+2,1 %) | 70,79 / 67,50 | +3,29 s (+4,9 %) | 8 / 7 | 7/7, 0, 664, 1021 |
| kaze | jezero | tezka | 45,14 / 44,46 | +0,68 s (+1,5 %) | 79,93 / 74,89 | +5,04 s (+6,7 %) | 7 / 8 | 7/7, 0, 639, 1520 |
| kaze | toskana | tezka | 44,56 / 43,51 | +1,05 s (+2,4 %) | 67,24 / 66,97 | +0,27 s (+0,4 %) | 8 / 6 | 7/7, 0, 666, 1037 |
| vortex | jezero | tezka | 44,56 / 44,46 | +0,10 s (+0,2 %) | 69,59 / 74,91 | −5,32 s (−7,1 %) | 6 / 3 | 7/7, 0, 633, 1453 |
| vortex | toskana | tezka | 44,49 / 43,68 | +0,81 s (+1,9 %) | 62,66 / 67,65 | −4,99 s (−7,4 %) | 7 / 1 | 7/7, 0, 634, 1001 |
| tiger | jezero | tezka | 41,85 / 40,89 | +0,96 s (+2,3 %) | 52,83 / 69,89 | −17,06 s (−24,4 %) | 8 / 1 | 5/7, 2, 359, 3437 |
| tiger | toskana | tezka | 41,80 / 40,92 | +0,88 s (+2,2 %) | 51,27 / 53,92 | −2,65 s (−4,9 %) | 8 / 2 | 7/7, 0, 163, 358 |
| formula | jezero | tezka | 39,51 / 38,55 | +0,96 s (+2,5 %) | 41,12 / 40,57 | +0,55 s (+1,4 %) | 8 / 8 | 7/7, 0, 1, 3 |
| formula | toskana | tezka | 40,21 / 39,25 | +0,96 s (+2,4 %) | 41,76 / 41,93 | −0,17 s (−0,4 %) | 8 / 5 | 7/7, 0, 16, 45 |
| titan | jezero | tezka | 55,47 / 54,83 | +0,64 s (+1,2 %) | 87,71 / 114,31 | −26,60 s (−23,3 %) | 6 / 1 | 5/7, 2, 945, 5179 |
| titan | toskana | tezka | 54,38 / 53,51 | +0,87 s (+1,6 %) | 86,50 / 82,41 | +4,09 s (+5,0 %) | 7 / 4 | 3/7, 4, 563, 5615 |

Stolpec »zid« šteje stike z zidom (vsak nov stik se šteje enkrat).

### Flota (vsi avti, ki jih igralec lahko izbere; pomoč Srednja)

| avto | vrsta | pogon | bočni 60 prej → potem (g) | bočni 100 prej → potem (g) | 100–0 prej → potem (m) | 0–100 prej → potem (s) |
|---|---|---|---|---|---|---|
| kaze | sportni | FR | 2,177 → 1,057 | 2,205 → 1,061 | 23,90 → 35,15 | 3,58 → 3,97 |
| vortex | sportni | AWD | 2,358 → 1,122 | 2,343 → 1,121 | 23,87 → 33,47 | 2,88 → 2,32 |
| pico | mali | FF | 2,327 → 1,004 | 2,277 → 0,997 | 23,94 → 36,40 | 3,29 → 5,44 |
| strega | super | MR | 2,221 → 1,092 | 2,249 → 1,095 | 23,97 → 33,45 | 3,57 → 3,37 |
| rally | reli | AWD | 2,349 → 1,122 | 2,341 → 1,121 | 23,87 → 33,78 | 2,87 → 2,25 |
| formula | dirkalni | MR | 2,447 → 1,823 | 2,797 → 1,991 | 18,34 → 21,63 | 2,52 → 2,16 |
| lm | dirkalni | MR | 2,458 → 1,748 | 2,700 → 1,863 | 19,88 → 24,23 | 2,67 → 2,12 |
| muscle | klasika | FR | 2,062 → 0,911 | 2,089 → 0,918 | 23,92 → 38,77 | 3,58 → 4,71 |
| ev | elektricni | AWD | 2,400 → 1,067 | 2,397 → 1,068 | 24,01 → 33,28 | 2,50 → 2,58 |
| truck | teren | AWD | 2,037 → 0,754 | 2,037 → 0,757 | 23,56 → 44,12 | 2,93 → 3,40 |
| miska | mali | RR | 2,058 → 0,947 | 2,074 → 0,947 | 23,85 → 36,27 | 5,37 → 5,73 |
| kolibri | mali | FF | 2,158 → 0,982 | 2,103 → 0,991 | 23,90 → 35,91 | 5,33 → 7,22 |
| raketa | mali | FF | 2,351 → 0,986 | 2,293 → 0,991 | 23,94 → 35,65 | 3,28 → 5,98 |
| jezek | elektricni | FF | 2,271 → 0,972 | 2,213 → 0,973 | 24,06 → 35,22 | 3,50 → 6,23 |
| sokol | sportni | FR | 2,215 → 1,075 | 2,237 → 1,078 | 24,06 → 35,23 | 3,56 → 3,72 |
| panter | sportni | RR | 2,223 → 1,082 | 2,245 → 1,084 | 24,01 → 33,62 | 3,02 → 3,17 |
| jelen | sportni | FR | 2,244 → 1,104 | 2,274 → 1,110 | 23,01 → 33,38 | 3,57 → 3,54 |
| lisica | sportni | FR | 2,179 → 1,048 | 2,199 → 1,050 | 23,97 → 35,08 | 3,85 → 3,93 |
| perun | super | MR | 2,274 → 1,121 | 2,298 → 1,125 | 22,95 → 33,06 | 3,23 → 3,40 |
| skorpijon | super | AWD | 2,453 → 1,285 | 2,483 → 1,303 | 21,22 → 29,47 | 2,25 → 1,92 |
| modras | super | AWD | 2,381 → 1,149 | 2,363 → 1,146 | 22,05 → 31,51 | 2,38 → 2,18 |
| jastreb | klasika | FR | 2,023 → 0,873 | 2,048 → 0,879 | 26,30 → 39,01 | 3,61 → 4,30 |
| gad | klasika | FR | 2,003 → 0,865 | 2,028 → 0,870 | 26,09 → 39,56 | 3,81 → 4,53 |
| blisk | klasika | FR | 1,877 → 0,778 | 1,903 → 0,783 | 28,71 → 42,06 | 4,18 → 5,01 |
| lev | reli | AWD | 2,349 → 1,125 | 2,340 → 1,124 | 22,85 → 32,85 | 2,63 → 2,28 |
| zmaj | reli | AWD | 2,319 → 1,104 | 2,311 → 1,102 | 22,82 → 32,84 | 2,61 → 2,24 |
| pescenjak | teren | MR | 1,956 → 0,735 | 1,996 → 0,744 | 27,22 → 45,22 | 4,07 → 5,65 |
| medved | teren | AWD | 2,008 → 0,736 | 2,017 → 0,739 | 27,18 → 44,72 | 3,46 → 3,52 |
| hrosc | teren | RR | 1,962 → 0,719 | 1,987 → 0,722 | 26,09 → 46,11 | 3,65 → 4,89 |
| gozdar | teren | FR | 1,966 → 0,740 | 2,007 → 0,748 | 25,99 → 45,44 | 4,05 → 5,60 |
| kozorog | dirkalni | FF | 2,467 → 1,483 | 2,441 → 1,493 | 21,98 → 26,34 | 2,95 → 4,05 |
| tiger | dirkalni | FR | 2,451 → 1,552 | 2,550 → 1,604 | 21,09 → 27,34 | 2,92 → 2,47 |
| tornado | dirkalni | FR | 2,266 → 1,453 | 2,345 → 1,480 | 22,75 → 28,36 | 3,23 → 2,63 |
| strelica | dirkalni | MR | 2,052 → 1,277 | 2,078 → 1,275 | 22,57 → 29,99 | 3,29 → 2,66 |
| mravlja | dirkalni | RR | 2,488 → 1,525 | 2,512 → 1,494 | 20,81 → 23,10 | 3,37 → 4,93 |
| bizon | dirkalni | MR | 2,472 → 1,700 | 2,603 → 1,774 | 20,92 → 25,93 | 2,68 → 2,37 |
| titan | tovornjaki | FR | 1,780 → 0,791 | 1,839 → 0,797 | 31,65 → 45,21 | 7,28 → 5,25 |
| kamen | tovornjaki | AWD | 1,790 → 0,792 | 1,828 → 0,793 | 35,51 → 43,59 | 6,53 → 4,09 |
| superkombi | posebni | MR | 2,290 → 1,209 | 2,384 → 1,240 | 22,75 → 30,54 | 3,22 → 3,12 |
| predsednik | posebni | FR | 1,851 → 0,957 | 1,928 → 0,969 | 30,79 → 37,68 | 5,38 → 4,94 |
| goljat | posebni | AWD | 1,869 → 0,748 | 1,893 → 0,758 | 30,26 → 41,72 | 4,58 → 3,56 |
| levs | mali | FF | 2,353 → 0,986 | 2,294 → 0,979 | 23,94 → 35,81 | 3,28 → 5,93 |
| levk | mali | FF | 2,299 → 0,978 | 2,242 → 0,970 | 23,90 → 35,51 | 3,31 → 5,98 |
| osa | mali | AWD | 2,350 → 1,021 | 2,340 → 1,021 | 23,01 → 35,64 | 3,08 → 2,47 |
| sakal | sportni | FR | 2,226 → 1,091 | 2,256 → 1,096 | 22,10 → 33,28 | 3,27 → 3,85 |
| gams | reli | AWD | 2,376 → 1,146 | 2,366 → 1,145 | 22,88 → 32,85 | 2,41 → 2,22 |
| orel | dirkalni | MR | 2,309 → 1,478 | 2,409 → 1,526 | 20,04 → 26,69 | 2,91 → 2,27 |
| merjasec | sportni | FR | 2,217 → 1,095 | 2,255 → 1,101 | 22,85 → 33,53 | 3,25 → 3,97 |
| kuna | mali | FF | 2,359 → 1,009 | 2,308 → 1,002 | 23,92 → 36,20 | 3,28 → 5,27 |
| ris | sportni | AWD | 2,322 → 1,124 | 2,317 → 1,123 | 22,82 → 32,99 | 2,88 → 2,23 |
| vidra | elektricni | AWD | 2,372 → 1,037 | 2,369 → 1,036 | 24,01 → 34,46 | 2,87 → 2,64 |
| tur | teren | AWD | 2,103 → 0,820 | 2,154 → 0,827 | 27,09 → 41,11 | 3,47 → 3,15 |
| vran | posebni | AWD | 2,187 → 0,835 | 2,198 → 0,839 | 24,58 → 40,10 | 2,93 → 3,05 |
| cisterna | tovornjaki | FR | 1,138 → 0,667 | 1,196 → 0,669 | 46,99 → 48,83 | 15,48 → 14,95 |
| zrcalni | tovornjaki | AWD | 1,040 → 0,688 | 1,119 → 0,689 | 44,36 → 48,66 | 14,02 → 12,99 |
| kondor | super | FR | 2,352 → 1,163 | 2,380 → 1,166 | 24,04 → 33,61 | 3,38 → 3,81 |
| pmestni | mali | FF | 2,055 → 0,934 | 2,012 → 0,928 | 24,06 → 36,66 | 6,45 → 8,04 |
| pobli | mali | FF | 2,057 → 0,944 | 2,014 → 0,937 | 24,06 → 36,71 | 5,75 → 7,36 |
| pkompaktnix | mali | FF | 2,059 → 0,952 | 2,016 → 0,945 | 24,06 → 36,69 | 4,65 → 6,41 |
| pdruzinski | mali | FF | 2,063 → 0,958 | 2,020 → 0,950 | 24,06 → 36,56 | 5,45 → 6,98 |
| pkompaktni | mali | FF | 2,061 → 0,953 | 2,019 → 0,946 | 24,06 → 36,86 | 5,35 → 6,88 |
| pmalix | mali | FF | 2,059 → 0,947 | 2,015 → 0,940 | 24,06 → 36,63 | 5,41 → 7,04 |
| postri | mali | FF | 2,059 → 0,951 | 2,016 → 0,945 | 24,06 → 37,06 | 3,67 → 6,03 |
| pkupex | mali | FF | 2,059 → 0,949 | 2,017 → 0,942 | 24,06 → 36,76 | 4,94 → 6,62 |
| pterenec | mali | FF | 2,059 → 0,952 | 2,016 → 0,945 | 24,06 → 36,76 | 5,98 → 7,50 |
| pokrogli | mali | FF | 2,056 → 0,938 | 2,012 → 0,932 | 24,06 → 36,98 | 5,43 → 7,13 |
| pelektricni | mali | FF | 2,063 → 0,962 | 2,021 → 0,954 | 24,06 → 36,62 | 4,63 → 6,33 |
| plimuzina | mali | FF | 2,063 → 0,957 | 2,021 → 0,950 | 24,06 → 36,68 | 4,93 → 6,53 |

### Stari model na veji proti `main`

Primerjanih števil: 17030, razlik: 0 – stari model na veji da iste številke kot `main`.
