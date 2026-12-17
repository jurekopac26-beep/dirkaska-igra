# Fizika Test V1 – tehnično poročilo: nova fizika na suhi cesti

Veja `physics-test-v1` (narejena iz `main` 38626f2), 14.–15. 12. 2026. **Nič ni združeno v `main` in nič ni v produkciji; vse čaka na vašo odobritev.**

- **Testna stran (igralna):** https://physics-test-v1.dirkaska-test.workers.dev (objavljena 16. 12. s kodo f1b29d3 v račun biketraveler; na starem naslovu https://physics-test-v1.rra-test.workers.dev ostaja stara koda cca8fb3, ker do tistega računa Cloudflare nimam dostopa) – ločen izvor z lastnimi shranjenimi podatki; napredek in nastavitve na glavni strani ostanejo nedotaknjeni.
- **Za primerjavo (izvirna igra):** https://jurekopac26-beep.github.io/dirkaska-igra/
- **Vklop nove fizike:** Nastavitve → »Fizika vožnje« → **Nova** (velja od naslednje dirke; nova namestitev začne v načinu Klasična). Nato po želji »Slog nove fizike« (Običajen / Drseč) in »Pomoč pri driftu« (Nizka / Srednja / Visoka; privzeta je Visoka).

Novi model (`Car._nova1`) vozi samo na suhi poletni cesti. Ko avto prvič naleti na dež, mokro cesto, sneg ali led, do konca dirke vozi po dosedanjem modelu `Car._nova` (vsaka dirka naredi nove avte). Zato so dež, sneg, led in klasična fizika (`Car.stepCS`) do bita enaki kot na `main` (razdelek 3). Edina sprememba kode igre zunaj fizike avta je z vašo odobritvijo narejen lasten profil hitrosti tekmecev z novo fiziko na suhem (`Race._prof`, razdelek 9): vožnja AI je ista, v dežju, snegu, na ledu in s klasično fiziko pa tekmeci vozijo profil dirke kot na `main`.

**Prej** pomeni `main` 38626f2 (dosedanji model nova, `Car._nova`), **potem** pa commit f3bee1f na veji (novi model `Car._nova1` in z vašo odobritvijo lasten profil hitrosti tekmecev z novo fiziko na suhem, razdelek 9). **Brez** je commit b285196 na veji: novi model, tekmeci pa še na profilu dirke (stanje pred odobreno spremembo); z njim sem ponovil samo dirke s tekmeci (razdelek 9, izvozi v `brez-profila/`). Vse meritve prej in potem sem 15. 12. ponovil. Meritve surovih datotek A (ravna ploskev, krogi, tipke, drsenje, enakost in flota; v nobeni ni dirke s tekmeci) so na f3bee1f števka za števko enake kot na commitu 3432fd0, na katerem sem jih prvič izmeril 14. 12. (vseh 99 467 števil; razlikuje se samo besedilo, ki opisuje pogoje dirk s tekmeci), meritve prej pa enake kot 14. 12. (101 030 števil). Commiti med 3432fd0 in f3bee1f vožnje igralca ne spremenijo: 8e0a424, eef51f7, b285196, 9816083, 2db090d in f3bee1f so orodja, izvozi, poročilo in opis preizkusa, 6239e0a je samo preselil stanje udarca trave v polje `nv1.f` (enaki prstni odtisi stanja vsako sekundo dirke na Jezeru, Spa in Toskani pred njim in po njem), be81757 je popravil oznako ene skupine meritev, 97cba58 pa je naredil odobreni profil tekmecev. Vse izmerjene številke vožnje v tem poročilu so vstavljene neposredno iz `docs/nova-v1/primerjava.json` (ta je izračunan iz surovih datotek merilnega orodja) ali prebrane iz kode igre; številke testov in zmogljivosti so prepisane iz izpisov testov. Merjeno z Node v22.23.5, korak simulacije 1/120 s. **Nobena številka ni ocenjena ali izmišljena; izračuni iz kode so označeni kot izračun, česar nisem mogel izmeriti, pa je naštet v razdelku 4.4.**

### Izvozi (`docs/nova-v1/`)

| datoteka | vsebina | vrstic podatkov |
|---|---|---|
| `meritve.csv` | 50 meritev na ravni ploskvi za šest avtov: prej, potem, razlika, sprememba v %, cilj in ocena (kjer cilj obstaja), opomba | 300 |
| `krogi.csv` | vsak posamezni krog (stoječi in leteči) vseh voženj sam na progi: obe progi, obe različici, oba voznika; poleg štirih povzetih voženj še vožnja »najboljši čist leteči« (najhitrejša vožnja, čista samo v letečih krogih) | 2592 |
| `krogi-povzetek.csv` | povprečje, najhitrejši, najpočasnejši krog, odklon in razpon 5 letečih krogov, prej in potem, razlika | 96 |
| `dirke.csv` | vsak avto v vsaki dirki s tekmeci (8 različic dirke × 6 avtov × 2 progi × prej/potem × 8 avtov na progi); potem tekmeci na lastnem profilu hitrosti (razdelek 9) | 1536 |
| `dirke-povzetek.csv` | igralec proti AI za vsako dirko, s škodo igralca in številom tekmecev na lastnem profilu | 192 |
| `drsenje.csv` | vsak manever pomoči pri driftu (oba sloga, vse tri stopnje) | 4176 |
| `drsenje-povzetek.csv` | povzetek po avtu, slogu in stopnji | 36 |
| `podlage.csv` | asfalt, robnik, trava, pesek: bočni pospešek, delež asfalta, zavorna pot, pospešek | 48 |
| `flota.csv` | vsi avti, ki jih igralec lahko izbere | 68 |
| `primerjava.json` | vse zgornje tabele v enem dokumentu, z glavami meritev (commit, čas, pogoji) | – |
| `primerjava.md` | iste tabele v obliki za branje | – |
| `brez-profila/dirke.csv` | iste dirke s tekmeci, prej proti **brez** (b285196: novi model, tekmeci še na profilu dirke) | 1536 |
| `brez-profila/dirke-povzetek.csv` | igralec proti AI za vsako dirko, prej proti brez | 192 |
| `brez-profila/primerjava.json`, `brez-profila/primerjava.md` | primerjava prej / brez (samo dirke s tekmeci) v obeh oblikah | – |
| `tekmeci/*.csv` | 22 tabel orodja za tekmece (`v1-tekmeci.js`, razdelek 9): `*-skoda.csv` in `*-dotiki.csv` (`main`, `brez`, `veja`) škoda in dotiki v dirkah s tekmeci; `*-preizkus.csv` in `*-krog.csv` (`main`, `veja`) preverbe preizkusov s tekmeci in krog avtopilota iz `tests/nova.test.js`; `veja-profil.csv` profili hitrosti tekmecev; vsaka tabela s svojim `-povzetek.csv` | 911 |
| `surovo/*.json.gz` | surovi izpisi merilnega orodja (`v1-meritve.js`) in orodja za tekmece (`v1-tekmeci.js`), iz katerih je vse zgoraj izračunano | – |

| surova datoteka | različica | commit | začetek (UTC) | trajanje | deli |
|---|---|---|---|---|---|
| `A-prej.json.gz` | prej | 38626f2 | 2026-12-15 12:42:22 | 303 s | ravnina, krogi, tipke, drsenje, enakost, flota |
| `A-potem.json.gz` | potem | f3bee1f | 2026-12-15 18:01:13 | 463 s | ravnina, krogi, tipke, drsenje, enakost, flota |
| `B-prej.json.gz` | prej | 38626f2 | 2026-12-15 12:45:18 | 28 s | ai, aiVec |
| `B-potem.json.gz` | potem | f3bee1f | 2026-12-15 18:02:08 | 55 s | ai, aiVec |
| `D-stari.json.gz` | stari model na veji (`--stari`) | f3bee1f | 2026-12-15 18:24:11 | 217 s | ravnina, krogi, enakost, ai, aiVec |
| `B-brez.json.gz` | brez: novi model, tekmeci na profilu dirke | b285196 | 2026-12-15 18:04:09 | 121 s | ai, aiVec |
| `tekmeci-main.json.gz` | prej (orodje za tekmece) | 38626f2 | 2026-12-15 12:52:53 | 42 s | skoda, dotiki, preizkus, krog |
| `tekmeci-brez.json.gz` | brez (orodje za tekmece) | b285196 | 2026-12-15 18:11:27 | 133 s | skoda, dotiki |
| `tekmeci-brezVar.json.gz` | potem z urejanjem `brez` v orodju (blok profila tekmecev izklopljen) | f3bee1f | 2026-12-15 18:13:36 | 129 s | skoda, dotiki |
| `tekmeci-veja.json.gz` | potem (orodje za tekmece; preverbe preizkusov in krog tudi z različicama `brezIgr` in `brez`) | f3bee1f | 2026-12-15 18:09:15 | 91 s | skoda, dotiki, preizkus, krog, profil |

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
- **Krogi** (sam na progi, avtopilot igre, stoječi krog in 5 letečih): s profilom hitrosti igre je novi model počasnejši za 8,5–37,9 % in čist v letečih krogih (brez reševanja, zidu, zavrtenja ali izleta z vsemi štirimi kolesi) v 12 od 12 voženj (prej 12); z najboljšim čistim profilom (iskanje po mreži profilov) je počasnejši za 9,5–40,8 % in čist v 12 od 12 (prej 12). Standardni odklon letečih krogov z najboljšim čistim profilom je 0,000–0,061 s (prej 0,000–0,009 s): avtopilot je determinističen, razpršenost da šele naključna motnja volana (razdelek 6). Počasnejši krogi so pričakovani, ker je oprijem padel z 1,8–2,8 g na 0,8–2,0 g.
- **AI tekmeci (profil hitrosti spremenjen z vašo odobritvijo, razdelek 9):** profil hitrosti dirke (`Race._prof`) je narejen za arkadni oprijem in od novega modela zahteva 1,06–1,90× oprijema, ki ga avto pri 100 km/h ima. Brez spremembe so tekmeci z novim modelom v osmih različicah dirk (po 12 dirk) 33-krat odstopili, igra jih je 653-krat reševala, zavrteli so se 46-krat in zid zadeli 29009-krat. Zdaj z novo fiziko na suhem vsak tekmec vozi lasten profil, izračunan iz gum in zavor svojega avta (`nv1Prof`); vožnja AI (`aiControl`) je ista, v dežju, snegu, na ledu in s klasično fiziko pa tekmeci vozijo profil dirke kot na `main`. Potem je v osmih različicah 0 odstopov, 0 reševanj, 0 zavrtenj in 22 stikov z zidom (prej 0, 0, 0, 0); vsi tekmeci pridejo v cilj v 8 od 8 različic (brez 1); vrstni red težavnosti (lahka počasnejša od srednje, srednja počasnejša od težke) drži pri 12 od 12 kombinacij avta in proge (prej 12, brez 2). V osnovni dirki (srednja težavnost, igralec starta zadnji; prej → brez → potem): stikov tekmecev z zidom 0 → 3015 → 4, dotikov med avti 108 → 727 → 124, povprečna škoda tekmecev 1,22 → 72,45 → 2,93 % (potem 1,23 odstotne točke od igralca). Igralec z lastnim najboljšim čistim profilom ima povprečni leteči krog hitrejši od povprečja tekmecev v 11 od 12 dirk (−9,6 do 0,1 %; prej v 12, −11,3 do −4,2 %) in zmaga v 8 od 12 (prej 12; start z zadnjega mesta, 5 krogov). **Igralčeve pomoči (druga odobritev, 15. 12.):** tudi igralčev avtopilot, Samodejno zaviranje in boksni avtopilot z novo fiziko na suhem vozijo lasten profil avta; stikov igralčevega avtopilota z zidom v osnovni dirki (prej → brez → pred lastnim profilom igralca → potem): 0 → 764 → 579 → 2. **Odprto (9.5):** leteči start ostaja na profilu dirke (zanj nisem imel odobritve); krog avtopilota na Bathurstu je čist, a za merilo testa prepočasen; stikov nos v rep med tekmeci je na Spa več kot prej. O tem odločate vi.
- **Bočni oprijem po razredih gum (16. 12., odobrena možnost B; razdelek 7.5):** bočni oprijem vseh razredov je dvignjen za isto razmerje (× 1,6 / 1,12; avto `rally` pri 100 km/h 1,12 → 1,63 g, polmer s polnim volanom 71 → 49 m), vzdolžni oprijem, zavorne poti in pospeški so enaki kot prej. Številke iz razdelkov 5 do 9 so izpred te spremembe; nove so v 7.5. Krog avtopilota na Bathurstu je zato hitrejši (razmerje do klasične fizike 1,204 → 1,106); merilo te preverbe v `tests/nova.test.js` je z vašo odobritvijo spremenjeno z 1,2-kratnika ± 4 % na 1,1-kratnik ± 4 %. Po tem `nova` 41/41 in `npm run test:related` 39 od 39.
- **Testi po tretji odobritvi (15. 12. med 20.25 in 21.21, koda igre 9a17689 z lastnim profilom igralca v letečem startu in novo merilo kroga; razdelek 10):** vsi zeleni razen znane gneče na Spa pri zmogljivosti: `nova1` 36/36; varovalo 13/13; golden 546/546; `races` v redu; `nova.test.js` 41/41 (krog na Bathurstu 160,4 s brez stika z zidom, s klasično fiziko 133,2 s; vse druge vrstice izpisa enake kot na f3bee1f); `cisterna` 21/21; `zrcalni` 22/22; `shards` 18/18; `oblika-avta` 12/12; `npm run test:related` 39 od 39 testov v Node; pet brskalniških testov zelenih; zmogljivost s klasično fiziko 88 od 89 (preseže samo gneča na Spa: največ 243 klicev risanja na sliko pri meji 238, enako kot na f3bee1f in na `main`). Stari model proti `main` in zmogljivost z novo fiziko po tej spremembi nista ponovljena (9.6, 10).
- **Testi pred tem (15. 12., koda igre f3bee1f; razdelek 10):** `nova1` 36/36; varovalo 13/13 (klasična fizika, dež, sneg, led); golden 546/546 scenarijev s klasično fiziko enakih; stari model na veji proti `main`: 47522 primerjanih števil, 0 razlik; `npm run test:related`: zelenih 37 od 38 testov v Node (rdeč samo `nova.test.js`); pet brskalniških testov zelenih; `zrcalni` 22/22. V `nova.test.js` je bilo zelenih 40 od 41 preverb; rdeč je bil krog avtopilota na Bathurstu (2. krog 160,392 s, s klasično fiziko 133,158 s: 20,4 % počasneje, dovoljeno 4 %). Krog je z lastnim profilom igralca čist (0 stikov z zidom; na profilu dirke 190), a počasnejši, zato je bila preverba s prejšnjim merilom rdeča (merilo je zdaj spremenjeno, 9.6); preverba dotikov na Spa je z lastnim profilom igralca zelena (30 pri meji 39,5; pred tem 48) (9.4, 9.5). Brez spremembe profila tekmecev so bile rdeče štiri, na `main` je zelenih vseh 33 (veja ima 8 preverb več, 2.3). Zmogljivost s klasično fiziko 88 od 89: preseže samo gneča na Spa (v večernem zagonu na f3bee1f največ 243 klicev risanja na sliko, meja 238), ki enako pade tudi na `main` (največ 243 ali 258 v vsakem od treh popoldanskih zagonov na veji in treh na `main`), torej ni posledica te veje; z novo fiziko 3 od 5 (Jezero: največ 691 tisoč oglišč, meja 659 tisoč; Spa s 101 avtom: 77,3 avta na korak fizike, meja 72,5; korak novega modela je na avto 1,8- do 1,9-krat dražji od dosedanjega, 10.4).

## 1. Kaj je novo: model `Car._nova1`

### 1.1 Kdaj vozi novi model

`Car.stepNova` (`js/core.js`, vrstica 3702) je edino mesto, kjer se izbere model. Korak ostane največ 1/120 s; novi model teče samo, dokler avto ni srečal mokrega ali hladnega:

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
| cestni (`road`) | 1,36–1,50 | 1,50–1,86 | 1,04–1,14 | 7,5° / 6,5° | 0,78 | 0,12 | 0,10 | 0,45 | 0,52 | 1,07 |
| športni (`sport`) | 1,50–1,72 | 1,72–1,88 | 1,16–1,29 | 6,5° / 5,8° | 0,78 | 0,12 | 0,08 | 0,40 | 0,46 | 1,07 |
| cestni s polslick gumami (`semi`) | 1,71–1,86 | 1,76–1,90 | 1,26–1,42 | 5,8° / 5,2° | 0,76 | 0,13 | 0,07 | 0,36 | 0,44 | 1,08 |
| GT (slick) (`gt`) | 1,86–2,29 | 1,62–1,95 | 1,44–1,74 | 5,2° / 4,8° | 0,74 | 0,13 | 0,06 | 0,32 | 0,40 | 1,10 |
| formula (slick + podtlak) (`formula`) | 2,29–2,57 | 1,90–1,98 | 1,80–1,98 | 4,5° / 4,2° | 0,72 | 0,14 | 0,04 | 0,28 | 0,30 | 1,10 |
| klasika (`classic`) | 1,14–1,36 | 1,48–1,63 | 0,88–1,00 | 8,5° / 7,5° | 0,80 | 0,12 | 0,12 | 0,50 | 0,54 | 1,05 |
| terenski (`offroad`) | 1,00–1,21 | 1,55–1,70 | 0,80–0,92 | 9,0° / 8,0° | 0,82 | 0,10 | 0,14 | 0,55 | 0,70 | 1,05 |
| tovornjak (`truck`) | 1,00–1,21 | 1,00–1,50 | 0,76–0,90 | 8,0° / 7,0° | 0,80 | 0,10 | 0,18 | 0,60 | 0,95 | 1,05 |

- **cilj bočno**: pas, ki ga mora avto razreda doseči na ravni ploskvi (test `nova1`, vrednosti s suhe preizkusne ploskve: cestni 0,95–1,05 g, športni 1,05–1,2, cestni s polslick gumami 1,2–1,3, slick 1,3–1,6, enosedi 1,6–1,8 brez krilc, klasike 0,8–0,95, terenci in tovornjaki 0,7–0,85).
- **mu** je oprijem pri četrtini mirujoče teže na kolo; izmerjeni bočni pospešek pri 100 km/h je pri avtih brez podtlaka 40–41 % pod njim, ker obremenjena zunanja kolesa pridobijo manj, kot notranja izgubijo, ker os z manjšim deležem oprijema doseže mejo prva in ker poln volan zahteva 0,96 meje.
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
| pico | mali | FF | 1040 | 214 | cestni | 1,643 | 7,5° / 6,5° | 0,47 | 84 % | 62 % | 1,00 |
| kaze | sportni | FR | 1240 | 262 | športni | 1,723 | 6,5° / 5,8° | 0,46 | 78 % | 57 % | 1,04 |
| vortex | sportni | AWD | 1400 | 297 | športni | 1,843 | 6,5° / 5,8° | 0,48 | 79 % | 58 % | 1,04 |
| tiger | dirkalni | FR | 1300 | 405 | GT (slick) | 2,460 | 5,2° / 4,8° | 0,40 | 82 % | 57 % | 1,04 |
| formula | dirkalni | MR | 798 | 735 | formula (slick + podtlak) | 2,881 | 4,5° / 4,2° | 0,30 | 70 % | 55 % | 1,06 |
| titan | tovornjaki | FR | 5300 | 820 | tovornjak | 1,316 | 8,0° / 7,0° | 0,95 | 82 % | 55 % | 1,12 |

Kategorije v nalogi: cestni avto = PICO TURBO (FF), športni RWD = KAZE RS, športni AWD = VORTEX 4WD, GT dirkalnik = TIGER GT, formula = FORMULA ORKAN, tovornjak = TITAN. Podtlak (`aero` v definiciji avta) imata TIGER GT in FORMULA ORKAN; TIGER GT ga ima manj od praga za razred formula, zato je GT.

## 2. Spremenjene datoteke in funkcije

### 2.1 Koda igre: samo `js/core.js`

Edina spremenjena datoteka igre je `js/core.js` (+588 −4 vrstic). Avti (`js/cars/*.js`), proge, meni, kariera, izris, vreme, trki, škoda in shranjevanje (`js/game.js`) niso spremenjeni. Sprememba je na šestih mestih (številke vrstic veljajo na veji); šesto, profil hitrosti tekmecev v `Race._prof`, je dodano z vašo odobritvijo (razdelek 9):

| mesto | vrstice | dodanih | odstranjenih | kaj |
|---|---|---|---|---|
| konstante in pomožne funkcije novega modela | 2492–2708 | 217 | – | `NV1`, `NV1A`, `nv1G`, `nv1Tc`, `nv1Class`, `nv1Brk`, `nv1Prof`, delovna polja `_n1w`, `nv1R`, `nv1Wheel` (2.2) |
| konstruktor `Car` | 3377 | 9 | – | stanje novega modela v lastnem predmetu `this.nv1` (polje `f` ima 44 mest) |
| `Car.place` | 3431 | 1 | 1 | ob postavitvi avta (start, reševanje) se stanje koles naredi znova; ista vrstica, dodan en stavek |
| `Car.stepNova` | 3702 | 7 | 3 | zapah in izbira med `_nova1` in `_nova` (koda v 1.1); enovrstični komentar je postal trivrstičen, dve vrstici kode sta postali štiri |
| `Car._nova1` | 3936–4271 | 336 | – | korak novega modela (razdelek 1) |
| `Race._prof` | 8309–8326 | 18 | – | z novo fiziko na suhi poletni cesti lasten profil hitrosti za vsakega tekmeca, ki vozi novi model (`nv1Prof`, 9.1); dodano na koncu funkcije, za vrsticami, ki naredijo profil dirke, profile polja in igralčev profil |

Štiri »odstranjene« vrstice so vse zamenjane z razširjenimi; nobena vrstica dosedanjega modela ni izbrisana. `Car._nova` (vrstica 3709) in `Car.stepCS` (vrstica 3456) nista spremenjena. `Car._nova1` ima iz `_nova` dobesedno prevzete bloke za tla pod avtom, oblikovanje volana, menjalnik in motor, zračni upor, klance, nagib ceste, skoke in vzmeti robnikov; lastni so mu obremenitve koles, gume, vrtenje koles, zavore in pomoči. V `Race._prof` so vse vrstice z `main` ostale, kot so bile; novi del se izvede samo, če je fizika `nova` in je cesta suha in poletna, ali če ima kak tekmec iz prejšnjega izračuna lasten profil. S klasično fiziko se torej ne izvede nikoli (razdelek 3).

### 2.2 Nove in spremenjene funkcije

| funkcija | vrstica | naloga |
|---|---|---|
| `NV1` (nova) | 2499 | konstante modela: hitrosti, pod katerimi se zdrs računa drugače, padec gume za vrhom, ABS in blokiranje koles, ročna zavora, delež zračnega upora, ki ga nosi karoserija kot celota, številke sloga Drseč; deleža profila tekmecev `aiLat` (0,90) in `aiBrk` (0,74) (9.1) |
| `NV1A` (nova) | 2602 | tri stopnje pomoči (Nizka, Srednja, Visoka): pomoč pri driftu, nadzor zdrsa in ABS (1.4, 1.5) |
| `nv1G(r, tail)` (nova) | 2609 | sila gume pri skupnem zdrsu `r` (v enotah zdrsa ob vrhu) kot delež največje: do vrha sinus, za vrhom eksponentni padec proti `tail` |
| `nv1Tc(NA, k, m)` (nova) | 2612 | meja zdrsa pogonskega kolesa za nadzor zdrsa: naravnost nižja, z zavitim volanom ali v drsenju višja; v slogu Drseč zadnja kolesa do 1,6× več |
| `nv1Class(c, P)` (nova) | 2621 | številke avta za novi model iz razreda (1.2), pogona in obstoječih podatkov avta (oprijem, višina težišča, porazdelitev zavor, podtlak, teža); izračuna se znova, ko se spremeni oprijem ali model (deli v garaži) |
| `nv1Brk(c, C)` (nova) | 2646 | največji pojemek avta na suhi cesti (v g) za profil tekmeca: vsaka os zavira s svojim deležem zavorne sile ali z oprijemom gum vzdolž, kar je manj, pod obremenitvijo, ki jo zaviranje prenese naprej (9.1) |
| `nv1Prof(c, lat0, brK)` (nova) | 2656 | ovinki in zavore za profil hitrosti tekmeca iz številk njegovega avta (`nv1Class`, `nv1Brk`) z deležema `NV1.aiLat` in `NV1.aiBrk`; težavnost dirke (`aiLatA`, `aiBrakeA`) ga spremeni v istem razmerju kot dosedanji profil (9.1) |
| `nv1R(u)` (nova) | 2669 | ravnotežje kolesa pri hitrosti oboda `u` brez zavore: vztrajnost, sila gume vzdolž, pogon z rezom nadzora zdrsa, vzvratna prestava |
| `nv1Wheel()` (nova) | 2675 | hitrost oboda na koncu koraka: ničla ravnotežja z zavoro, najbližja prejšnji hitrosti, rešena implicitno in zato stabilna pri koraku 1/120 s; blokirano kolo ostane blokirano, dokler zavora ne popusti |
| `Car._nova1(dt, trk)` (nova) | 3947 | korak novega modela |
| konstruktor `Car` (spremenjen) | 3377 | stanje `nv1`: hitrosti obodov, zakasnjeni zdrsi počez, zdrsi vzdolž, obremenitve, delež tlaka pod ABS, zakasnjena pospeška za nagib karoserije, referenca za protivolan, zakasnjeni deleži podlage, udarci trave; v ločenem predmetu, da ima avto iste ključe kot doslej (`oblika-avta.test.js`) |
| `Car.place` (spremenjen) | 3431 | `nv1.on = 0` |
| `Car.stepNova` (spremenjen) | 3702 | zapah `nv1.lat` in izbira modela; podkoraki ostanejo 1/120 s ali krajši |
| `Race._prof` (spremenjen z vašo odobritvijo) | 8319 | z novo fiziko na suhi poletni cesti dobi vsak tekmec, ki vozi novi model, lasten profil (`c.vprof`; avti z enakimi številkami si ga delijo); ko se cesta zmoči ali ohladi, se ob naslednjem izračunu vrnejo na profil polja ali dirke (seznam `_nv1V`) |

Nespremenjeni (zaščiteni po navodilih): `Car.stepCS`, `Car._nova`, `CSK`, `CSSURF`, `CSP`, `ARC`, `aiControl`, `CSK.ai*`, `Race._weather`, `_wet`, `wxSet`, `TYRE_GRIP`, `COLD`, `wallCollide`, `carCollide`, `kCollide`, `kTake`, `KV`, `applyDamage`, `XR`. Nobena vrstica razlike ne pade vanje. `Race._prof` je bil na tem seznamu; spremenjen je z vašo odobritvijo, samo za novo fiziko na suhem (9.1). Profil dirke (`this.vprof`), ki ga vozijo igralčev avtopilot, Samodejno zaviranje in boksni avtopilot, ter igralčev profil niso spremenjeni.

### 2.3 Testi

| datoteka | sprememba | namen |
|---|---|---|
| `tests/nova1.test.js` | nova, +360 | 36 preizkusov novega modela za šest kategorij: bočni oprijem po razredih, zaviranje in ABS po stopnjah, prenos teže, pod- in prekrmarjenje, odziv na volan, sinus z zadržkom, pomoč pri driftu, podlage (deleži oprijema proti obstoječim koeficientom podlag, za 67 avtov brez vlačilcev s polpriklopnikom), prehodi na travo in rob ceste, ponovljivost; z odobreno spremembo dva preizkusa profila tekmecev: na suhem ima z novo fiziko vsak od sedmih tekmecev lasten profil, počasnejši od profila iste dirke s klasično fiziko, s klasično fiziko nobeden; ko začne deževati, se vrnejo na profil, ki ga imajo v istem dežju s klasično fiziko, in če se dirka začne v dežju, lastnega profila nima nobeden |
| `tests/nova1-varovalo.test.js`, `tests/golden/nova1-varovalo.json` | nova, +78 in +14 | varovalo (razdelek 3): 12 dirk z določenim zaporedjem ukazov; prstni odtis stanja vseh avtov v vsakem koraku primerja z referenco, posneto s kodo `main` |
| `tests/nova.test.js` | +85 −67 | devet preizkusov s starimi arkadnimi cilji na suhem teče na starem modelu (avto je zapet nanj, kot ga zapne dež ali sneg) z nespremenjenimi mejami; preizkusi, ki veljajo za oba modela (polni volan 2 s, zaviranje v ovinku in naravnost, plin v ovinku po stopnjah, gume), tečejo na obeh, zato ima test na veji 41 preverb, na `main` 33 (osem preverb z `main` teče na obeh modelih); štirje preizkusi s tekmeci in avtopilotom (robniki, dirki na Spa in Bathurstu, krog na Bathurstu) so nespremenjeni, z mejami vred: na veji sta dva zelena in dva rdeča (9.4); komentar v glavi opisuje profil tekmecev in obe rdeči preverbi |
| `tests/cisterna.test.js` | +26 −6 | zaviranje cisterne v ovinku po modelih: klasična fizika in stari model obdržita dosedanje pravilo, novi model ima svoje (razdelek 10) |
| `tests/zrcalni.test.js` | +24 −8 | isto za zrcalni vlak |
| `tests/run.js`, `tests/shards.test.js`, `tests/README.md` | +2 −2, +1 −1, +1 | oba nova testa na seznamu testov `node` in med povezanimi testi za `js/core.js`; opis varovala |

### 2.4 Orodja

- **`tools/nova/v1-meritve.js`** (+653): merilno orodje. Isti program meri kodo `main` (prej, `GAME_ROOT=<kopija main>`) in vejo (potem); deli `ravnina`, `krogi`, `tipke`, `ai`, `drsenje`, `enakost`, `flota`; z `--stari` drži vse avte na starem modelu (dokaz, da ga veja ni spremenila). Kode igre ne spreminja: avte in dirke naredi s funkcijami igre (`Car`, `Race`, `aiControl`). Za orodje za tekmece ima kavlja pred in po koraku dirke, ki samo gledata (ne žrebata naključnih števil in nič ne ponastavita), in zapiše, koliko tekmecev vozi lasten profil.
- **`tools/nova/v1-primerjava.js`** (+276): iz surovih datotek naredi `primerjava.json`, `primerjava.md` in CSV-datoteke. Nič ne meri in nič ne oceni na pamet: vsako število pride iz surovih datotek, ocena je samo tam, kjer obstaja cilj (4.3). Razdelkov, za katere v surovih datotekah ni podatkov, ne izpiše (izvoz `brez-profila/` ima samo dirke).
- **`tools/nova/v1-tekmeci.js`** (+547): meritve tekmecev na kodi veje ali `main` (`GAME_ROOT`). Deli: `skoda` (škoda vsakega avta po korakih in komu je pripisana: igralcu, drugemu tekmecu, zidu), `dotiki` (vsak dotik tekmeca z drugim avtom: razmik, stran, hitrosti, zaviranje), `preizkus` (dirki iz `tests/nova.test.js` na Spa in Bathurstu na več semenih), `krog` (dva kroga avtopilota samega na Bathurstu, kot v `tests/nova.test.js`: časa krogov, stiki z zidom in čas zunaj ceste), `profil` (profil tekmecev proti meji vsakega modela, 9.1). Dirke so iste kot v delu `ai` orodja `v1-meritve.js`. Različice kode (`brez`: brez lastnega profila tekmecev in igralca; `brezIgr`: brez lastnega profila igralca, torej stanje d1ceff4; drugi deleži) nastanejo samo v kopiji kode v procesu orodja; datoteke igre ostanejo nespremenjene.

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
| b285196 | 15. 12. 06.04 | tehnično poročilo (prva različica tega poročila) |
| 97cba58 | 15. 12. 12.54 | lasten profil hitrosti tekmecev na suhem (Race._prof), z vašo odobritvijo; dva preizkusa v tests/nova1.test.js |
| 9816083 | 15. 12. 12.55 | orodje za meritve tekmecev (tools/nova/v1-tekmeci.js) |
| 2db090d | 15. 12. 12.55 | opis preizkusa dirke v tests/nova.test.js (samo komentar) |
| d1ceff4 | 15. 12. 13.18 | meja oprijema pri 160 km/h samo za avte, ki to hitrost dosežejo (v1-tekmeci) |
| f3bee1f | 15. 12. 18.52 | lasten profil hitrosti igralčevih pomoči na suhem (Race._prof, Race.step), z vašo drugo odobritvijo; različica `brezIgr` v v1-tekmeci |
| cf00675 | 15. 12. 19.27 | ponovljene meritve na f3bee1f; popravka orodja v1-meritve.js za `--stari` |
| 9a17689 | 15. 12. 20.25 | lasten profil igralca tudi v koloni letečega starta (Race._prof, Race.step), z vašo tretjo odobritvijo; orodje v1-leteci.js in meritev obeh različic na kodi f3bee1f |
| 9dcaf50 | 15. 12. 21.21 | merilo kroga avtopilota na Bathurstu v tests/nova.test.js (z vašo tretjo odobritvijo), orodje v1-krog-iskanje.js, meritev letečega starta po spremembi, ponovitev testov, razdelek 9.6 |

Ponovljene meritve (surovi podatki in izvozi, `brez-profila/`, `tekmeci/`), popravek orodja `v1-primerjava.js` (razdelkov brez podatkov ne izpiše; v `primerjava.md` pove, v koliko dirkah so tekmeci vozili lasten profil), dopolnjen komentar v `tests/nova.test.js` in to poročilo so v naslednjih commitih. Koda igre (`js/`) se je po d1ceff4 spremenila samo v commitu f3bee1f (lasten profil igralca, 9.1) in je od takrat enaka; na f3bee1f so tekle vse meritve »potem« in končni testi iz razdelka 10. Meritve na d1ceff4 so ohranjene kot stanje »pred lastnim profilom igralca« (`brez-profila-igralca/`, `surovo/*-d1ceff4.json.gz`).

## 3. Zaščiteni sistemi: kaj je ostalo enako in kako je preverjeno

| sistem | stanje | dokaz |
|---|---|---|
| klasična fizika (`Car.stepCS`, `CSK`, `CSSURF`, `CSP`, `ARC`) | nespremenjena | v razliki ni nobene vrstice zunaj šestih mest iz 2.1; novi del `Race._prof` se s klasično fiziko ne izvede (2.1); varovalo: 5 dirk s klasično fiziko (suho Jezero in Toskana, dež, zima, led) do bita enakih kot na `main`; golden: vseh 546 scenarijev enakih; zmogljivost s klasično fiziko 88 od 89 preverb (edina rdeča, klici risanja v gneči 101 avta na Spa, je v ponovitvah enako rdeča tudi na `main`, 10.4) |
| dež, mokra cesta, sneg, led (`Race._weather`, `_wet`, `wxSet`, mokri del `TYRE_GRIP`, `COLD`) | nespremenjeni | zapah (1.1): avto, ki naleti na dež, mokro, sneg ali mraz, do konca dirke vozi dosedanji `Car._nova`; varovalo: 7 dirk z novo fiziko v dežju, rahlem dežju, zimi, snegu in na ledu do bita enakih kot na `main`; 13. preizkus varovala potrdi, da vsak od teh scenarijev res vozi fiziko nova in nobeden v suhem poletju; na mokri, zasneženi, mrzli ali poledeneli cesti tekmeci lastnega profila nimajo, ko začne deževati, se vrnejo na profil dirke (preizkus v `tests/nova1.test.js`, 2.3) |
| dosedanji model `Car._nova` | nespremenjen | vse meritve še enkrat z vsemi avti, zapetimi na stari model (`--stari`), tudi dirke s tekmeci: 47522 primerjanih števil, 0 razlik proti `main` (na starem modelu tekmeci lastnega profila ne dobijo) |
| AI (`aiControl`, `CSK.ai*`, profili zaviranja in pomoči tekmecev) | koda nespremenjena | nobena vrstica razlike; AI avti dobijo fiziko dirke (vrstica 8040), zato v dirki z novo fiziko vozijo novi model, na stopnji Visoka (`CSK.aiAssist`) in v slogu Običajen – kot so na `main` vozili dosedanjega. Koda AI je ista, njihova vožnja pa se je spremenila, ker se je spremenil avto pod njimi, na suhem pa z vašo odobritvijo še profil hitrosti (naslednja vrstica, razdelek 9). Igralčev avto in enak AI avto data na ravni ploskvi enake meritve (največja razlika: bočni pospešek 0,000 g, zavorna pot 0,00 m, 0–100 km/h 0,00 s, najvišja hitrost 0,0 km/h) |
| profil hitrosti tekmecev (`Race._prof`) | spremenjen z vašo odobritvijo, samo za novo fiziko na suhi poletni cesti | novi del (2.1) se izvede samo z novo fiziko; s klasično fiziko in z novo v dežju, snegu, mrazu in na ledu so dirke do bita enake kot na `main` (varovalo, golden); profil dirke (`this.vprof`), ki ga vozijo igralčev avtopilot, Samodejno zaviranje in boksni avtopilot, in igralčev profil sta nespremenjena (9.1) |
| trki in škoda (`wallCollide`, `carCollide`, `kCollide`, `kTake`, `KV`, `applyDamage`, `XR`) | nespremenjeni | nobena vrstica razlike |
| kariera, meni, proge, definicije avtov (`js/cars/*.js`), izris | nespremenjeni | nobena datoteka igre razen `js/core.js`; v njej samo šest mest iz 2.1 |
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
- **Profil igre (1,00):** profil igre, kot je (z novo fiziko na suhem od 15. 12. lasten profil avta, 9.1).
- **Najboljši čist profil:** profil, pomnožen s faktorjema za bočni pospešek (`kL`) in pojemek (`kB`), iskan po mreži 28 × 9 = 252 profilov (`kL` 0,25–1,60 po 0,05, `kB` 0,40–1,60 po 0,15); izbran je najhitrejši, ki je čist. Čist = prevozil vse kroge brez reševanja, stika z zidom, zavrtenja in izleta z vsemi štirimi kolesi. Profil na robu mreže je označen z `*` (najboljši bi lahko bil zunaj nje).
- **Motnja:** isti vožnji še s počasno naključno napako volana do ±0,08 polnega zasuka, s tremi semeni (3 × 5 = 15 letečih krogov).
- Povprečje, najhitrejši in najpočasnejši krog so iz 5 letečih krogov; **enakomernost** je vzorčni standardni odklon (n − 1) 5 letečih krogov, tudi v % povprečja, in razpon.

### 4.3 Dirke s tekmeci, pomoč pri driftu in ocena

**Dirke s tekmeci** (`dirke.csv`, `dirke-povzetek.csv`): 5 krogov, 7 tekmecev, isto seme, škoda polna; igralca vozi avtopilot igre na stopnji Visoka. Koda AI je nespremenjena. Dirke so izmerjene štirikrat: `prej` s kodo `main`, `brez` s kodo veje v commitu b285196 (novi model, tekmeci in igralec na profilu dirke kot doslej; izvoz `brez-profila/`), pred lastnim profilom igralca s kodo veje v commitu d1ceff4 (tekmeci na lastnem profilu, igralec na profilu dirke; izvoz `brez-profila-igralca/`) in `potem` s kodo veje v commitu f3bee1f (tekmeci in igralčeve pomoči z novo fiziko na suhem na lastnem profilu, z vašima odobritvama, razdelek 9). Različice:

| različica | kaj |
|---|---|
| `osnova` | težavnost srednja (privzeta), igralec starta zadnji |
| `lahka`, `tezka` | težavnost lahka ali težka, igralec starta zadnji |
| `spredaj` | kot osnova, igralec starta prvi |
| `tipke` | kot osnova, igralčev avtopilot na tipkah |
| `cistIgralec` | igralčev avtopilot vozi po svojem najboljšem čistem profilu (iz 4.2: voznik, ki pozna mejo tega avta), tekmeci in njihov profil kot so |
| `cistIgralecSpredaj` | isto, igralec starta prvi |
| `profilVseh` | profil vseh avtov (tudi AI) pomnožen z igralčevima `kL` in `kB` iz najboljšega čistega profila: kaj bi tekmeci naredili, če bi njihov načrt ustrezal novemu oprijemu; to je samo poskus v merilnem orodju, igra ni spremenjena. V meritvi `potem` pomnoži tudi lasten profil tekmecev, zato tam ni primerljiv s `prej` (9.2) |

V dirkah s PICO TURBO, KAZE RS in VORTEX 4WD je polje tekmecev mešano (po dva VORTEX 4WD in KAZE RS, dva avta iste kategorije in en PICO TURBO), v dirkah s TIGER GT, FORMULA ORKAN in TITAN pa je 7 tekmecev z istim avtom kot igralec. Šteje se: stiki z zidom (šteje se vsak nov stik), trki med avti, zavrtenja (zdrs nad 60° pri več kot 8 m/s), sekunde z vsemi štirimi kolesi zunaj ceste, reševanja, odstopi, uvrstitev in časi krogov.

**Pomoč pri driftu** (`drsenje.csv`, `drsenje-povzetek.csv`): ravna ploskev, vse tri stopnje in oba sloga, volan na tipkah (kot ga ima večina igralcev), brez ročne zavore (igra je igralcu ne da). Manevri na tipkah: ustaljen ovinek, poln plin v ovinku (poln volan 2,5 s, nato poln plin 4 s: kot repa ven), spust plina, plin in spust, plin z volanom, držanje drifta (voznik drži rep zunaj 8 s: v pasu 12–35° šteje od 2. do 8. sekunde, največ 6 s), zaviranje v ovinku, zamah, pol volana, speljevanje in slalom, pri 70, 110 in 150 km/h (pol volana in slalom pri dveh hitrostih, speljevanje z mesta); osnove (oprijem, zavore, motor) in prehodi podlag z zveznim volanom; lovljenje zdrsa: 20, 40 ali 60° pri 70, 110 ali 150 km/h, brez pedala, s plinom ali z zavoro – 27 začetkov za vsak avto, slog in stopnjo, skupaj 972 na različico. Ujeto = zdrs pod 3° in hitrost zasuka pod 5°/s 0,3 s, v 8 s in brez zavrtenja čez 90°.

**Ocena** je samo tam, kjer obstaja zapisan cilj. V `meritve.csv` so to bočni pospešek po razredih in kot zdrsa sprednjih koles na meji pri Nizka (pasova iz naloge), zdrs koles pod ABS (10–15 %), sinus z zadržkom (pravilo za ESC: pod 20 % pri 1,75 s) in zavrtenja (brez je bolje). Ocene: »v cilju« 28 (bočni pospešek 13, zdrs pod ABS 4, sinus 6, kot zdrsa 5), »bližje cilju« 5 (vse bočni pospešek), »izven cilja« 2 (zdrs pod ABS pri TIGER GT in FORMULA ORKAN), »enako« 36 (brez zavrtenja prej in potem); 229 od 300 vrstic nima cilja in kaže samo spremembo. V `krogi-povzetek.csv` je še ocena enakomernosti (manjši odklon je boljši, razdelek 6). **Sprememba v % ni ocena:** krajša zavorna pot ali hitrejši krog nista »boljša«, prav je, kadar ustrezata avtu.

### 4.4 Omejitve in česa ni bilo mogoče izmeriti

- **Ni človeških krogov in ni ocene občutka** z igralno palico ali volanom: vse vozi avtopilot igre ali skriptni voznik. Postopek za ročni preizkus je v razdelku 12.
- **Avtopilot je determinističen:** enaki pogoji dajo enak krog, zato je odklon brez motnje skoraj 0. Razpršenost je zato izmerjena še z naključno motnjo volana (tri semena).
- **Igralec nima ročne zavore** (igra je igralcu ne da), zato meritve z ročno zavoro (`rocna*`, `lovljenje*`) merijo avto pod ročno zavoro skriptnega voznika; za igralca so samo informativne.
- **Leteči start (tretja odobritev, 15. 12.):** igralčev avto ima z novo fiziko na suhem lasten profil tudi v koloni letečega starta (9.6). Izmerjen je samo z avtopilotom igre do črte in 30 s po njej; v igri po črti vozi igralec sam, ročne vožnje ni bilo.
- **Neizvedeno po lastnem profilu igralca (15. 12.):** Samodejno zaviranje pri ročni vožnji in boksni avtopilot nista izmerjena posebej (isti profil vozi avtopilot v krogih in dirkah, razdelka 6 in 9); spletna dirka z drugim igralcem ni preizkušena (njegov avto profila ne dobi, kot doslej); leteči start z lastnim profilom igralca je izmerjen samo z avtopilotom (9.6); ročne vožnje na testni strani ni bilo; test zmogljivosti z novo fiziko (začasna kopija testa) na f3bee1f in 9a17689 ni ponovljen (10.4); meritve iz razdelkov 4 do 9 in stari model proti `main` po 9a17689 niso ponovljeni (10).
- **Dirke s tekmeci imajo po eno seme** (`dirke.csv`): razpršenost po semenih je izmerjena samo v preizkusu dirke iz `tests/nova.test.js` (7 semen, 9.4).
- **Zmogljivost z novo fiziko:** test zmogljivosti (`tests/golden/perf.json`) igra s privzeto, klasično fiziko. Z novo fiziko sem ga pognal z začasno kopijo testa, ki v nastavitvah igre izbere fiziko nova; kopija ni na veji (razdelek 10).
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
| pico – cestni avto (FF) | 45,14 → 62,27 (+37,9 %) | 42,73 → 59,95 (+40,3 %) | 44,01 → 60,25 (+36,9 %) | 41,53 → 58,49 (+40,8 %) |
| kaze – športni RWD | 45,14 → 60,23 (+33,4 %) | 42,84 → 57,50 (+34,2 %) | 44,24 → 58,00 (+31,1 %) | 42,08 → 55,39 (+31,6 %) |
| vortex – športni AWD | 44,50 → 56,38 (+26,7 %) | 42,02 → 54,67 (+30,1 %) | 43,40 → 54,00 (+24,4 %) | 40,79 → 52,35 (+28,3 %) |
| tiger – GT dirkalnik | 41,47 → 48,69 (+17,4 %) | 38,64 → 46,34 (+19,9 %) | 41,38 → 47,50 (+14,8 %) | 38,32 → 44,65 (+16,5 %) |
| formula – formula | 39,23 → 43,57 (+11,0 %) | 35,21 → 40,02 (+13,7 %) | 39,78 → 43,18 (+8,5 %) | 36,50 → 39,97 (+9,5 %) |
| titan – tovornjak | 55,36 → 69,57 (+25,7 %) | 51,53 → 66,02 (+28,1 %) | 53,87 → 66,93 (+24,3 %) | 50,23 → 64,06 (+27,5 %) |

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
- Ocena: 13 od 18 v cilju, 5 bližje cilju. KAZE RS je pri vseh treh hitrostih malo pod pasom športnega avta (1,043, 1,042, 1,041 g; pas 1,50–1,72 g). TIGER GT pri 160 km/h (1,683 g) in FORMULA ORKAN pri 60 km/h (1,823 g) sta malo nad pasom: pas velja za mehanski oprijem, oba pa imata podtlak (FORMULA ORKAN še `mu` na vrhu razpona razreda). Odpravo predlagam v razdelku 14; pasov nisem širil.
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
| pico | 45,142 | 62,265 | +17,123 | +37,9 % | 45,142 / 45,142 | 62,250 / 62,275 | 0,000 / 0,011 | da / da | 1/1 / 1/1 |
| kaze | 45,142 | 60,232 | +15,090 | +33,4 % | 45,142 / 45,142 | 60,217 / 60,242 | 0,000 / 0,009 | da / da | 1/1 / 1/1 |
| vortex | 44,500 | 56,385 | +11,885 | +26,7 % | 44,500 / 44,500 | 56,358 / 56,400 | 0,000 / 0,018 | da / da | 1/1 / 1/1 |
| tiger | 41,465 | 48,685 | +7,220 | +17,4 % | 41,458 / 41,467 | 48,675 / 48,692 | 0,004 / 0,007 | da / da | 1/1 / 1/1 |
| formula | 39,233 | 43,567 | +4,334 | +11,0 % | 39,233 / 39,233 | 43,558 / 43,575 | 0,000 / 0,006 | da / da | 1/1 / 1/1 |
| titan | 55,358 | 69,572 | +14,214 | +25,7 % | 55,350 / 55,367 | 69,567 / 69,575 | 0,006 / 0,005 | da / da | 1/1 / 1/1 |

**Toskana – avtopilot, profil igre (1,00)**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 44,005 | 60,248 | +16,243 | +36,9 % | 44,000 / 44,008 | 60,233 / 60,267 | 0,005 / 0,015 | da / da | 1/1 / 1/1 |
| kaze | 44,242 | 57,998 | +13,756 | +31,1 % | 44,242 / 44,242 | 57,992 / 58,008 | 0,000 / 0,007 | da / da | 1/1 / 1/1 |
| vortex | 43,395 | 53,997 | +10,602 | +24,4 % | 43,392 / 43,400 | 53,992 / 54,000 | 0,005 / 0,005 | da / da | 1/1 / 1/1 |
| tiger | 41,385 | 47,502 | +6,117 | +14,8 % | 41,383 / 41,392 | 47,492 / 47,508 | 0,004 / 0,007 | da / da | 1/1 / 1/1 |
| formula | 39,783 | 43,183 | +3,400 | +8,5 % | 39,783 / 39,783 | 43,183 / 43,183 | 0,000 / 0,000 | da / da | 1/1 / 1/1 |
| titan | 53,865 | 66,932 | +13,067 | +24,3 % | 53,858 / 53,875 | 66,917 / 66,942 | 0,007 / 0,011 | da / da | 1/1 / 1/1 |

**Jezero – avtopilot, najboljši čist profil**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 42,727 | 59,948 | +17,221 | +40,3 % | 42,725 / 42,733 | 59,942 / 59,958 | 0,004 / 0,007 | da / da | 1,5/1 / 1,3/0,85 |
| kaze | 42,842 | 57,498 | +14,656 | +34,2 % | 42,842 / 42,842 | 57,483 / 57,508 | 0,000 / 0,009 | da / da | 1,55/1 / 1,35/0,85 |
| vortex | 42,015 | 54,670 | +12,655 | +30,1 % | 42,008 / 42,017 | 54,650 / 54,683 | 0,004 / 0,013 | da / da | 1,55/1 / 1,5/0,7 |
| tiger | 38,640 | 46,343 | +7,703 | +19,9 % | 38,633 / 38,642 | 46,325 / 46,358 | 0,004 / 0,017 | da / da | 1,6/1,15* / 1,45/0,85 |
| formula | 35,208 | 40,017 | +4,809 | +13,7 % | 35,208 / 35,208 | 40,017 / 40,017 | 0,000 / 0,000 | da / da | 1,6/1,6* / 1,55/1 |
| titan | 51,533 | 66,015 | +14,482 | +28,1 % | 51,533 / 51,533 | 66,008 / 66,017 | 0,000 / 0,004 | da / da | 1,6/1,3* / 1,4/0,85 |

**Toskana – avtopilot, najboljši čist profil**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 41,533 | 58,493 | +16,960 | +40,8 % | 41,533 / 41,533 | 58,475 / 58,508 | 0,000 / 0,014 | da / da | 1,35/1,6* / 1,25/1,15 |
| kaze | 42,078 | 55,390 | +13,312 | +31,6 % | 42,075 / 42,083 | 55,292 / 55,433 | 0,005 / 0,058 | da / da | 1,35/1,6* / 1,1/1,45 |
| vortex | 40,787 | 52,350 | +11,563 | +28,3 % | 40,783 / 40,792 | 52,308 / 52,417 | 0,005 / 0,043 | da / da | 1,5/1,6* / 0,95/1,6* |
| tiger | 38,317 | 44,647 | +6,330 | +16,5 % | 38,317 / 38,317 | 44,625 / 44,667 | 0,000 / 0,017 | da / da | 1,6/1,6* / 1,25/1,6* |
| formula | 36,502 | 39,967 | +3,465 | +9,5 % | 36,492 / 36,517 | 39,933 / 40,075 | 0,009 / 0,061 | da / da | 1,55/1,6* / 1,3/1,6* |
| titan | 50,235 | 64,055 | +13,820 | +27,5 % | 50,233 / 50,242 | 64,042 / 64,075 | 0,004 / 0,015 | da / da | 1,6/1,6* / 1,55/0,85 |

**Jezero – avtopilot, najboljši čist + motnja (3 semena, 15 krogov)**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 42,765 | 60,398 | +17,633 | +41,2 % | 42,600 / 43,000 | 59,983 / 60,692 | 0,104 / 0,228 | 3/3 semen / 3/3 semen | — / — |
| kaze | 42,813 | 57,498 | +14,685 | +34,3 % | 42,708 / 42,992 | 57,258 / 57,733 | 0,097 / 0,147 | 3/3 semen / 3/3 semen | — / — |
| vortex | 41,970 | 55,447 | +13,477 | +32,1 % | 41,833 / 42,067 | 54,725 / 56,783 | 0,064 / 0,463 | 3/3 semen / 2/3 semen | — / — |
| tiger | 38,511 | 46,583 | +8,072 | +21,0 % | 38,192 / 38,742 | 46,383 / 46,767 | 0,141 / 0,114 | 3/3 semen / 3/3 semen | — / — |
| formula | 35,191 | 40,302 | +5,111 | +14,5 % | 35,083 / 35,333 | 40,067 / 40,542 | 0,082 / 0,157 | 3/3 semen / 3/3 semen | — / — |
| titan | 51,518 | 66,295 | +14,777 | +28,7 % | 51,333 / 51,692 | 66,092 / 66,600 | 0,112 / 0,146 | 3/3 semen / 3/3 semen | — / — |

**Toskana – avtopilot, najboljši čist + motnja (3 semena, 15 krogov)**

| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |
|---|---:|---:|---:|---:|---|---|---|---|---|
| pico | 41,570 | 58,906 | +17,336 | +41,7 % | 41,500 / 41,742 | 58,708 / 59,300 | 0,061 / 0,190 | 3/3 semen / 0/3 semen | — / — |
| kaze | 42,194 | 55,828 | +13,634 | +32,3 % | 41,967 / 42,783 | 55,325 / 56,558 | 0,195 / 0,382 | 3/3 semen / 0/3 semen | — / — |
| vortex | 41,035 | 53,145 | +12,110 | +29,5 % | 40,667 / 41,667 | 52,608 / 55,100 | 0,289 / 0,645 | 2/3 semen / 0/3 semen | — / — |
| tiger | 38,528 | 45,737 | +7,209 | +18,7 % | 38,083 / 39,508 | 44,500 / 47,933 | 0,464 / 1,258 | 0/3 semen / 0/3 semen | — / — |
| formula | 36,502 | 40,389 | +3,887 | +10,6 % | 36,417 / 36,608 | 39,942 / 41,033 | 0,059 / 0,327 | 3/3 semen / 0/3 semen | — / — |
| titan | 50,030 | 64,580 | +14,550 | +29,1 % | 49,892 / 50,175 | 64,358 / 64,867 | 0,099 / 0,190 | 3/3 semen / 2/3 semen | — / — |

- **Profil igre (1,00):** z novo fiziko na suhem je to od 15. 12. lasten profil avta (9.1), z dosedanjim modelom (prej) profil dirke. Povprečje se je spremenilo za 8,5–37,9 %. Čiste leteče kroge je imelo prej 12 od 12 voženj, potem 12. Pred lastnim profilom igralca, ko je avtopilot z novim modelom vozil profil dirke, je bilo čistih 2 od 12 voženj in sprememba povprečja 2,2–71,0 %: tisti časi so merili vožnjo z nezgodami (stiki z zidom, izleti, reševanja), ki jih je povzročal profil hitrosti, narejen za prejšnji oprijem. Zdaj je avtopilot počasnejši, a čist; razlika do prej meri manjši oprijem novega modela in to, kako previdno lasten profil ta oprijem uporabi (9.1). Pri FORMULI ORKAN je sprememba +11,0 % na Jezeru in +8,5 % na Toskani.
- **Najboljši čist profil:** povprečje se je spremenilo za 9,5–40,8 %; čiste so bile vse vožnje, prej 12 in potem 12 od 12. Ta primerjava meri zmogljivost avta: največji bočni pospešek pri 100 km/h je padel z 1,84–2,80 na 0,78–1,96 g, pojemek pri zaviranju s 100 km/h z 1,24–2,14 na 0,87–1,82 g (5.1, 5.2). Najmanj je izgubila FORMULA ORKAN (+13,7 % na Jezeru, +9,5 % na Toskani), največ PICO TURBO (+40,3 % in +40,8 %). PICO TURBO je počasnejši tudi pri pospeševanju 0–100 km/h (3,29 → 5,34 s), TITAN pa je tam hitrejši (7,28 → 5,13 s) in na krogu izgubi manj (+28,1 % in +27,5 %). To je skladno, ni pa preverjeno z ločeno meritvijo.
- **kL najboljšega čistega profila** (faktor bočnega pospeška profila, 4.2): prej 1,35–1,60, potem 0,95–1,55. Povprečje obeh prog je blizu razmerja med izmerjenim oprijemom pri 100 km/h in načrtom profila (9.2): pri petih avtih je razlika največ 0,95, pri KAZE RS 0,65. Najhitrejša čista vožnja torej uporabi približno tolikšen bočni pospešek, kot ga avto zmore; profil igre zahteva več.
- **Rob mreže:** prej je bil najboljši profil na robu mreže v 9 od 12 voženj. Tam je bil najboljši profil morda zunaj mreže (avto bi zmogel še več), zato je upočasnitev teh voženj spodnja meja. Potem je na robu samo VORTEX 4WD na Toskani (0,95/1,6), TIGER GT na Toskani (1,25/1,6), FORMULA ORKAN na Toskani (1,3/1,6), ki je bila na robu že prej, zato smer napake tam ni znana.

### 6.2 Posamezni leteči krogi

**Jezero: posamezni leteči krogi (s), avtopilot**

| vozilo | vožnja | prej: krogi 1–5 | potem: krogi 1–5 |
|---|---|---|---|
| pico | profil igre | 45,142; 45,142; 45,142; 45,142; 45,142 | 62,275; 62,267; 62,275; 62,250; 62,258 |
| pico | najboljši čist profil | 42,725; 42,733; 42,725; 42,725; 42,725 | 59,942; 59,942; 59,950; 59,950; 59,958 |
| kaze | profil igre | 45,142; 45,142; 45,142; 45,142; 45,142 | 60,217; 60,242; 60,233; 60,233; 60,233 |
| kaze | najboljši čist profil | 42,842; 42,842; 42,842; 42,842; 42,842 | 57,483; 57,508; 57,500; 57,500; 57,500 |
| vortex | profil igre | 44,500; 44,500; 44,500; 44,500; 44,500 | 56,358; 56,400; 56,392; 56,375; 56,400 |
| vortex | najboljši čist profil | 42,008; 42,017; 42,017; 42,017; 42,017 | 54,667; 54,675; 54,683; 54,675; 54,650 |
| tiger | profil igre | 41,467; 41,467; 41,467; 41,467; 41,458 | 48,675; 48,692; 48,683; 48,692; 48,683 |
| tiger | najboljši čist profil | 38,633; 38,642; 38,642; 38,642; 38,642 | 46,358; 46,358; 46,325; 46,325; 46,350 |
| formula | profil igre | 39,233; 39,233; 39,233; 39,233; 39,233 | 43,567; 43,558; 43,567; 43,575; 43,567 |
| formula | najboljši čist profil | 35,208; 35,208; 35,208; 35,208; 35,208 | 40,017; 40,017; 40,017; 40,017; 40,017 |
| titan | profil igre | 55,367; 55,358; 55,358; 55,350; 55,358 | 69,575; 69,567; 69,575; 69,567; 69,575 |
| titan | najboljši čist profil | 51,533; 51,533; 51,533; 51,533; 51,533 | 66,008; 66,017; 66,017; 66,017; 66,017 |

**Toskana: posamezni leteči krogi (s), avtopilot**

| vozilo | vožnja | prej: krogi 1–5 | potem: krogi 1–5 |
|---|---|---|---|
| pico | profil igre | 44,000; 44,008; 44,000; 44,008; 44,008 | 60,250; 60,233; 60,267; 60,233; 60,258 |
| pico | najboljši čist profil | 41,533; 41,533; 41,533; 41,533; 41,533 | 58,483; 58,500; 58,475; 58,508; 58,500 |
| kaze | profil igre | 44,242; 44,242; 44,242; 44,242; 44,242 | 58,000; 57,992; 58,008; 57,992; 58,000 |
| kaze | najboljši čist profil | 42,083; 42,075; 42,075; 42,075; 42,083 | 55,433; 55,433; 55,292; 55,400; 55,392 |
| vortex | profil igre | 43,400; 43,392; 43,392; 43,392; 43,400 | 54,000; 53,992; 53,992; 54,000; 54,000 |
| vortex | najboljši čist profil | 40,783; 40,792; 40,783; 40,792; 40,783 | 52,333; 52,367; 52,325; 52,417; 52,308 |
| tiger | profil igre | 41,383; 41,383; 41,383; 41,392; 41,383 | 47,508; 47,500; 47,500; 47,492; 47,508 |
| tiger | najboljši čist profil | 38,317; 38,317; 38,317; 38,317; 38,317 | 44,658; 44,633; 44,625; 44,650; 44,667 |
| formula | profil igre | 39,783; 39,783; 39,783; 39,783; 39,783 | 43,183; 43,183; 43,183; 43,183; 43,183 |
| formula | najboljši čist profil | 36,517; 36,500; 36,492; 36,500; 36,500 | 39,942; 39,942; 39,933; 40,075; 39,942 |
| titan | profil igre | 53,875; 53,867; 53,858; 53,867; 53,858 | 66,942; 66,942; 66,917; 66,925; 66,933 |
| titan | najboljši čist profil | 50,242; 50,233; 50,233; 50,233; 50,233 | 64,075; 64,042; 64,050; 64,042; 64,067 |

Stoječi krogi in krogi z motnjo so v `krogi.csv`. Vsi časi so večkratniki koraka simulacije 1/120 s (za več kot 0,07 koraka odstopa 0 od 2592 krogov).

Pri profilu igre se je odklon letečih krogov povečal z 0,000–0,007 na 0,000–0,018 s. Primer je TIGER GT na Jezeru: leteči krogi 48,675; 48,692; 48,683; 48,692; 48,683 s, v vožnji 0 stikov z zidom in 0 izletov z vsemi štirimi kolesi. Avto je sam na progi in avtopilot je determinističen, zato razlika med krogi pomeni drugačno vožnjo v teh krogih (drugačen stik ali izlet). Izvoz nezgod po krogih ne loči. Pri najboljšem čistem profilu je odklon prej 0,000–0,009 s in potem 0,000–0,061 s, kar ustreza nekaj korakom simulacije (1/120 s = 0,0083 s).

### 6.3 Enakomernost (zahtevana meritev 10)

Enakomernost je vzorčni standardni odklon letečih krogov (n − 1): 5 krogov brez motnje, 15 krogov z motnjo (tri semena po 5 krogov). Izvoz ima tudi odklon v % povprečja in razpon (najpočasnejši − najhitrejši). Ocena »boljše« ali »slabše« pomeni, da se je odklon spremenil za več kot 0,0005 s.

**Ocene enakomernosti (število voženj, 6 avtov × 2 progi)**

| vožnja | voznik | slabše | enako | boljše |
|---|---|---:|---:|---:|
| profil igre (1,00) | avtopilot | 9 | 2 | 1 |
| profil igre (1,00) | avtopilot na tipkah | 5 | 0 | 7 |
| najboljši čist profil | avtopilot | 11 | 1 | 0 |
| najboljši čist profil | avtopilot na tipkah | 6 | 0 | 6 |
| profil igre + motnja (3 semena, 15 krogov) | avtopilot | 5 | 1 | 6 |
| profil igre + motnja (3 semena, 15 krogov) | avtopilot na tipkah | 7 | 1 | 4 |
| najboljši čist + motnja (3 semena, 15 krogov) | avtopilot | 11 | 0 | 1 |
| najboljši čist + motnja (3 semena, 15 krogov) | avtopilot na tipkah | 7 | 0 | 5 |

**Odklon najboljšega čistega profila (s), prej → potem**

| vozilo | proga | avtopilot | avtopilot + motnja | tipke | tipke + motnja |
|---|---|---|---|---|---|
| pico | Jezero | 0,004 → 0,007 | 0,104 → 0,228 | 0,067 → 0,101 | 0,101 → 0,166 |
| kaze | Jezero | 0,000 → 0,009 | 0,097 → 0,147 | 0,114 → 0,144 | 0,157 → 0,164 |
| vortex | Jezero | 0,004 → 0,013 | 0,064 → 0,463 | 0,068 → 0,207 | 0,171 → 0,191 |
| tiger | Jezero | 0,004 → 0,017 | 0,141 → 0,114 | 0,158 → 0,113 | 0,246 → 0,111 |
| formula | Jezero | 0,000 → 0,000 | 0,082 → 0,157 | 0,104 → 0,054 | 0,130 → 0,110 |
| titan | Jezero | 0,000 → 0,004 | 0,112 → 0,146 | 0,187 → 0,072 | 0,158 → 0,078 |
| pico | Toskana | 0,000 → 0,014 | 0,061 → 0,190 | 0,172 → 0,178 | 0,116 → 0,761 |
| kaze | Toskana | 0,005 → 0,058 | 0,195 → 0,382 | 0,060 → 0,114 | 0,166 → 0,225 |
| vortex | Toskana | 0,005 → 0,043 | 0,289 → 0,645 | 0,106 → 0,154 | 0,300 → 0,163 |
| tiger | Toskana | 0,000 → 0,017 | 0,464 → 1,258 | 0,160 → 0,103 | 0,156 → 1,078 |
| formula | Toskana | 0,009 → 0,061 | 0,059 → 0,327 | 0,103 → 0,043 | 0,092 → 0,058 |
| titan | Toskana | 0,004 → 0,015 | 0,099 → 0,190 | 0,114 → 0,022 | 0,090 → 0,162 |

- **Brez motnje** je avtopilot determinističen, zato je odklon najboljšega čistega profila majhen prej in potem. Na tipkah je večji (prej 0,060–0,187 s, potem 0,022–0,207 s), ker volan na tipkah preskakuje med položaji in se vožnja od kroga do kroga nekoliko razlikuje.
- **Profil igre:** odklon potem 0,000–0,018 s z avtopilotom in 0,007–0,077 s na tipkah (največ KAZE RS na Jezeru). To izhaja iz nezgod (6.1) in ni merilo avta.
- **Z motnjo, avtopilot:** enakomernost najboljšega čistega profila je slabša v 11 od 12 voženj, najbolj pri TITANU na Toskani (0,099 → 0,190 s) in VORTEX 4WD na Toskani (0,289 → 0,645 s); boljša je samo pri TIGER GT (Jezero).
- **Z motnjo, tipke:** enakomernost je boljša v 5 od 12 voženj, slabša pri PICO TURBO (Jezero in Toskana), KAZE RS (Jezero in Toskana), VORTEX 4WD (Jezero), TIGER GT (Toskana), TITAN (Toskana).
- **Možni razlagi (nobena ni preverjena, izvoz ju ne loči):** (1) prej je bil najboljši profil v 9 od 12 voženj na robu mreže, zato je imel avto rezervo oprijema in je napako volana lažje pogoltnil; potem vozi bliže meji oprijema, zato ista napaka bolj spremeni krog. (2) Na tipkah se volan premika v korakih, pomoč Visoka pa omeji zasuk sprednjih koles blizu vrha kota zdrsa (1.5), zato majhna napaka volana manj spremeni smer. Preizkus je predlagan v razdelku 14.

### 6.4 Tipke (avtopilot na tipkah)

Ista vožnja kot v 6.1, le da avtopilot volan in pedala upravlja s tipkami (4.1).

| vozilo | proga | vožnja | prej: povprečje (s) | potem: povprečje (s) | sprememba | prej / potem: odklon (s) | prej / potem: čisto |
|---|---|---|---:|---:|---:|---|---|
| pico | Jezero | profil igre | 45,872 | 62,143 | +35,5 % | 0,023 / 0,070 | da / da |
| pico | Jezero | najboljši čist profil | 43,168 | 60,600 | +40,4 % | 0,067 / 0,101 | da / da |
| kaze | Jezero | profil igre | 46,160 | 60,128 | +30,3 % | 0,041 / 0,077 | da / da |
| kaze | Jezero | najboljši čist profil | 43,447 | 58,188 | +33,9 % | 0,114 / 0,144 | da / da |
| vortex | Jezero | profil igre | 45,308 | 56,588 | +24,9 % | 0,052 / 0,055 | da / da |
| vortex | Jezero | najboljši čist profil | 42,478 | 55,820 | +31,4 % | 0,068 / 0,207 | da / da |
| tiger | Jezero | profil igre | 42,577 | 48,760 | +14,5 % | 0,084 / 0,031 | da / da |
| tiger | Jezero | najboljši čist profil | 39,323 | 47,148 | +19,9 % | 0,158 / 0,113 | da / da |
| formula | Jezero | profil igre | 40,907 | 43,743 | +6,9 % | 0,023 / 0,007 | da / da |
| formula | Jezero | najboljši čist profil | 36,407 | 40,670 | +11,7 % | 0,104 / 0,054 | da / da |
| titan | Jezero | profil igre | 58,512 | 69,853 | +19,4 % | 0,040 / 0,042 | da / da |
| titan | Jezero | najboljši čist profil | 54,568 | 66,983 | +22,8 % | 0,187 / 0,072 | da / da |
| pico | Toskana | profil igre | 45,163 | 59,878 | +32,6 % | 0,061 / 0,054 | da / da |
| pico | Toskana | najboljši čist profil | 42,445 | 58,178 | +37,1 % | 0,172 / 0,178 | da / da |
| kaze | Toskana | profil igre | 45,733 | 57,317 | +25,3 % | 0,077 / 0,036 | da / da |
| kaze | Toskana | najboljši čist profil | 43,090 | 55,140 | +28,0 % | 0,060 / 0,114 | da / da |
| vortex | Toskana | profil igre | 44,270 | 53,788 | +21,5 % | 0,033 / 0,034 | da / da |
| vortex | Toskana | najboljši čist profil | 41,627 | 52,212 | +25,4 % | 0,106 / 0,154 | da / da |
| tiger | Toskana | profil igre | 42,670 | 47,350 | +11,0 % | 0,084 / 0,040 | da / da |
| tiger | Toskana | najboljši čist profil | 39,627 | 45,087 | +13,8 % | 0,160 / 0,103 | da / da |
| formula | Toskana | profil igre | 41,608 | 43,332 | +4,1 % | 0,086 / 0,023 | da / da |
| formula | Toskana | najboljši čist profil | 38,430 | 40,223 | +4,7 % | 0,103 / 0,043 | da / da |
| titan | Toskana | profil igre | 57,118 | 66,390 | +16,2 % | 0,062 / 0,040 | da / da |
| titan | Toskana | najboljši čist profil | 53,288 | 63,873 | +19,9 % | 0,114 / 0,022 | da / da |

- **Sprememba povprečja:** profil igre 4,1–35,5 %, najboljši čist profil 4,7–40,4 %.
- **Čisti leteči krogi:** s profilom igre prej 12 od 12, potem 12 (PICO TURBO, Jezero, +35,5 %; PICO TURBO, Toskana, +32,6 %; KAZE RS, Jezero, +30,3 %; KAZE RS, Toskana, +25,3 %; VORTEX 4WD, Jezero, +24,9 %; VORTEX 4WD, Toskana, +21,5 %; TIGER GT, Jezero, +14,5 %; TIGER GT, Toskana, +11,0 %; FORMULA ORKAN, Jezero, +6,9 %; FORMULA ORKAN, Toskana, +4,1 %; TITAN, Jezero, +19,4 %; TITAN, Toskana, +16,2 %); z najboljšim čistim profilom prej 12 in potem 12 od 12.
- **Rob mreže:** prej 8 od 12, potem 1: FORMULA ORKAN na Toskani (1,2/1,6). PICO TURBO in KAZE RS na Jezeru sta na spodnjem robu `kB` (najmanjši zavorni profil v mreži), zato je upočasnitev tam lahko prevelika. FORMULA ORKAN na Toskani je na zgornjem robu `kB` prej in potem, zato smer napake ni znana.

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

### 7.4 Zavijanje in nadzorovan drift (16. 12.)

Uporabnik je po vožnji na Hakone (suho, avto `rally`, dva posnetka, ki nista v repozitoriju) sporočil, da avto premalo zavija in premalo drsi. Posnetka kažeta, da je avto vozil na meji oprijema gum (Visoka pomoč: bočni pospešek p90 1,09 g, največji zdrs karoserije 10,4°; nad 0,95 g je drsela bolj sprednja os, p50 5,2° proti 4,2° zadaj). Več oprijema zato ni rešitev. Vzrok je v ravnotežju osi: zadnje gume so imele pri vseh pogonih rezervo prečnega oprijema pred sprednjimi (`NV1.drv` `balR`), spust plina pa prenese naprej le okoli 4 % obremenitve, zato zadnja os ni popustila in avto se je ob spustu plina, zavori v ovinek ali plinu premalo zasukal.

**Sprememba (samo nova fizika na suhem, `js/core.js`):** vsak pogon in tovornjak dobi drugo, lastno ravnotežje `balS` (delež zadnjih gum brez stabilizacijske pomoči): FF 1,00 → 0,97, FR 1,04 → 1,00, AWD 1,04 → 0,97, MR 1,06 → 1,03, RR 1,08 → 1,05, tovornjak 1,12 → 1,08. Velja za Srednjo in Nizko pomoč (`NV1A` `bal`); Visoka pomoč, ki jo uporabljajo tudi vsi avti AI, drži avto na prejšnjem `balR` in je nespremenjena. Ravnotežje velja prečno; vzdolžno ga zadnje gume dobijo šele z zasukom volana ali bočnim drsenjem kolesa (isti mehanizem kot v slogu Drseč), zato sta pospešek in zavorna pot v ravni črti enaka kot prej. Ni skupnega množilnika: vsak pogon ima svojo vrednost, razredi gum in avti ohranijo svoj oprijem.

Rep ven v stopinjah, slog Običajen, 110 km/h, ravna ploskev, Visoka/Srednja/Nizka, prej → potem (`tools/nova/v1-meritve.js --del ravnina,drsenje,flota`; surovo `surovo/Z-prej.json.gz` in `surovo/Z-potem.json.gz`):

| Avto | Pogon | Spust plina | Plin v ovinku | Zavora v ovinek | Največji bočni (g) |
|---|---|---|---|---|---|
| `pico` | FF | 4,2/4,3/5,2 → 4,2/4,8/10,9 | 3,8/3,4/3,2 → 3,8/3,6/3,4 | 3,8/3,5/3,0 → 3,8/3,7/3,4 | 0,987/0,997/1,008 → 0,987/0,996/1,008 |
| `kaze` | FR | 3,5/3,6/4,1 → 3,5/4,1/9,2 | 4,5/8,8/21,4 → 4,5/9,5/22,8 | 3,7/8,5/21,0 → 3,7/9,2/22,2 | 1,042/1,061/1,079 → 1,042/1,061/1,080 |
| `vortex` | AWD | 3,3/3,4/3,9 → 3,3/4,4/10,3 | 3,7/4,1/7,3 → 3,7/6,3/12,5 | 3,4/6,7/13,4 → 3,4/7,9/15,8 | 1,102/1,121/1,137 → 1,102/1,121/1,137 |
| `rally` | AWD | 3,4/3,5/4,0 → 3,4/4,5/10,4 | 4,2/5,3/10,1 → 4,2/7,9/13,9 | 4,0/6,4/11,0 → 4,0/7,9/11,7 | 1,102/1,121/1,137 → 1,102/1,120/1,137 |
| `tiger` | FR | 2,0/2,1/2,4 → 2,0/2,4/2,9 | 2,9/7,1/18,4 → 2,9/7,8/19,6 | 1,8/6,5/18,3 → 1,8/7,1/19,5 | 1,579/1,604/1,621 → 1,579/1,604/1,624 |
| `formula` | MR | 0,7/0,8/0,8 → 0,7/0,9/1,0 | 2,6/6,5/17,4 → 2,6/6,9/18,1 | 0,0/3,8/18,4 → 0,0/5,4/19,5 | 1,962/1,991/1,996 → 1,962/1,991/1,998 |
| `titan` | FR, tovornjak | 3,5/3,6/4,0 → 3,5/4,0/4,5 | 4,9/9,0/22,0 → 4,9/9,6/23,1 | 5,2/8,7/21,6 → 5,2/9,3/22,5 | 0,783/0,797/0,812 → 0,783/0,798/0,816 |

- Podkrmarjenje na meji (razlika drsnih kotov spredaj minus zadaj, Srednja/Nizka): `rally` 2,03/2,69° → 1,59/2,19°, `kaze` 1,87/2,50° → 1,59/2,11°, `pico` 2,39/3,07° → 2,19/2,78°, `formula` 1,16/1,59° → 1,01/1,43°. Vsi avti ostanejo rahlo podkrmarjeni (vrednost nad 0), nobeden se v teh manevrih ni zavrtel.
- Razlike med vozili ostanejo: avta s pogonom na vsa kolesa se ob spustu plina zasukata najbolj in na plinu zmerno, zadnji pogon drsi predvsem na plinu, sprednji samo ob spustu plina, dirkalna avta z velikim oprijemom in tovornjak se ob spustu plina zasukajo malo (2,9°, 1,0° in 4,5° na Nizki).
- Flota (68 avtov, pomoč Srednja): zavorna pot s 100 km/h in pospešek do 100 km/h enaka kot prej pri vseh; največji bočni pospešek pri 100 km/h se spremeni za največ 0,015 g.
- Zavrnjeni poskusi (vsi izmerjeni): zahteva volana po trenutni obremenitvi osi (krivina po spustu plina ×1,216 → ×1,226, drsenje na plinu v slogu Drseč 11,9 → 9,0°); isto ravnotežje za vse stopnje, torej tudi za AI (`surovo/Z-vse-stopnje.json.gz`: `tests/nova1.test.js` 34/36, razlika med Srednjo in Visoko pri plinu v ovinku premajhna in podlage `gozdar` 0,131 > 0,12; `tests/nova.test.js` 40/41, dirka z 30 dotiki ob pragu 29); polovica novega ravnotežja za igralca na Visoki (`surovo/Z-visoka-pol.json.gz`: samo +0,3 do +0,4° zasuka in podlage `gozdar` 0,125 > 0,12). Prva izvedba za Srednjo in Nizko je zmanjšala tudi vzdolžni oprijem v ravni črti (pospešek do 100 km/h pri zadnjem pogonu povprečno +0,20 s); to sem odpravil pred potrditvijo.
- Omejitev: igralec z Visoko pomočjo razlike ne občuti; za več zasuka in drsenja izbere Srednjo ali Nizko pomoč ali slog Drseč. Vožnje človeka po spremembi še ni; posnetka sta nastala pred njo.
- Testi po spremembi (16. 12., nič z `--update`): `nova1` 36/36, varovalo 13/13, golden 546/546, `races` v redu, `nova` 41/41 (dirki z enakim številom dotikov kot pred spremembo: 30 in 20), `cisterna` 21/21, `zrcalni` 22/22, `shards` 18/18, `oblika-avta` 12/12, `stamp --check` v redu, `npm run test:related` 39 od 39; brskalniški `nova` 30/30, `cisterna` 16/16, `zrcalni` 17/17, `repro` 6/6, `padec` 34/34; zmogljivost 88/89 (rdeča `gneca-spa`, 243 > 238 klicev risanja, enako kot pred spremembo in na `main`).
- Ni ponovljeno: dirke s tekmeci (`tools/nova/v1-tekmeci.js`), ker Visoka pomoč, ki jo vozijo avti AI, ostane na isti poti kode (golden enak, dotiki v dirkah `tests/nova.test.js` enaki); ročna vožnja po spremembi.

### 7.5 Bočni oprijem po razredih gum (16. 12., odobrena možnost B)

Uporabnik je po vožnji na vrhu Pikes (suho, avto `rally`, Nizka pomoč, posnetek 26,8 s, ni v repozitoriju) sporočil, da avto še vedno premalo zavija in naj zavija toliko kot s klasično fiziko. Posnetek: bočni pospešek p50 0,85 g, p90 1,11 g, trije izleti s ceste (vstopi v ovinek 137, 94 in 121 km/h skoraj brez zaviranja). Avto je torej vozil na meji oprijema gum. Klasična fizika da istemu avtu pri polnem volanu 2,29 / 2,38 / 2,39 g pri 60 / 100 / 130 km/h, nova 1,12 g. Uporabnik je odobril dvig oprijema po razredih `NV1.cls` (možnost B) s ciljem okoli 1,6 g za `rally` in sorazmerno za druge razrede.

**Cilji:** izmerjena vrednost razreda × 1,6 / 1,12 = × 1,429 (isto razmerje za vse razrede, da vrstni red in razlike ostanejo). Flota 68 avtov, pomoč Srednja, polni volan pri 100 km/h, najmanj / povprečje / največ (`surovo/L-prej.json.gz`, `surovo/L-potem.json.gz`; klasična fizika `surovo/L-klasicna-flota.json.gz`):

| Razred gum | Avtov | Prej (g) | Cilj (g) | Potem (g) | Klasična fizika, povprečje (g) | `lat` |
|---|---|---|---|---|---|---|
| road | 24 | 0,926 / 0,968 / 1,073 | 1,383 | 1,346 / 1,387 / 1,488 | 2,127 | 1,47 |
| sport | 17 | 1,051 / 1,109 / 1,166 | 1,584 | 1,513 / 1,587 / 1,685 | 2,293 | 1,485 |
| semi | 2 | 1,240 / 1,271 / 1,302 | 1,816 | 1,779 / 1,820 / 1,861 | 2,433 | 1,495 |
| gt | 6 | 1,275 / 1,478 / 1,604 | 2,111 | 1,839 / 2,113 / 2,291 | 2,389 | 1,452 |
| formula | 3 | 1,774 / 1,876 / 1,991 | 2,680 | 2,495 / 2,655 / 2,818 | 2,700 | 1,455 |
| classic | 4 | 0,784 / 0,863 / 0,919 | 1,233 | 1,139 / 1,236 / 1,311 | 2,017 | 1,49 |
| offroad | 8 | 0,723 / 0,772 / 0,846 | 1,103 | 1,049 / 1,106 / 1,208 | 2,036 | 1,515 |
| truck | 4 | 0,675 / 0,740 / 0,798 | 1,057 | 0,949 / 1,062 / 1,194 | 1,495 | 1,50 |

Razred formula je 0,9 % pod ciljem (2,655 proti 2,680 g): faktor sem znižal z 1,47 na 1,455, da ostane avto `formula` v pasu preverbe pri 90 km/h (2,509 g; pas 2,29–2,57).

**Izvedba (samo nova fizika na suhem, `js/core.js`):** vsak razred v `NV1.cls` dobi faktor `lat`; bočni oprijem gume je `mu × lat`, vzdolžni ostane `mu × kx`. V `nv1Class` vzdolžne veličine (razdelitev zavor, upor podlag, višina težišča za prenos teže naprej in nazaj) še naprej računam iz prvotnega `mu`; prečno ima model svojo omejeno višino `hY`, da se notranja kolesa pri večjem bočnem pospešku ne razbremenijo do nič. Zavornega sistema, logike AI, klasične fizike, dežja, snega in ledu nisem spreminjal. Sprememba velja za vse avte, tudi AI, ker profil tekmecev (`nv1Prof`) bere bočni oprijem razreda.

**Zavrnjena izvedba (izmerjena):** dvig celotnega `mu` (bočno in vzdolžno, × 1,43 do 1,48). Zavorna pot s 100 km/h se skrajša za 7 do 10 m, `rally` pospeši do 100 km/h v 1,71 s (klasična fizika 2,87 s), gume postanejo močnejše od zavor (`CSK.brk × brakeG`, zaščiten zavorni sistem), zato ABS pri `tiger`, `formula` in `vortex` ne naredi nobenega koraka; `tests/nova1.test.js` 18/36. Brez posega v zavorni sistem ta pot ni izvedljiva.

**Zavijanje, polni volan na ravni ploskvi, Srednja pomoč** (bočni pospešek in polmer; `surovo/L-polni-volan-klasicna-nova-prej.txt` in `surovo/L-polni-volan-klasicna-nova.txt`):

| Avto | km/h | Klasična fizika | Nova prej | Nova potem | Potem po spustu plina |
|---|---|---|---|---|---|
| `rally` | 60 | 2,29 g, 12 m | 1,12 g, 26 m | 1,63 g, 18 m | 1,70 g |
| `rally` | 100 | 2,38 g, 33 m | 1,12 g, 71 m | 1,63 g, 49 m | 1,70 g |
| `rally` | 130 | 2,39 g, 56 m | 1,12 g, 121 m | 1,63 g, 84 m | 1,69 g |
| `pico` | 100 | 2,33 g, 34 m | 1,01 g, 80 m | 1,46 g, 55 m | 1,49 g |
| `kaze` | 100 | 2,25 g, 35 m | 1,06 g, 76 m | 1,54 g, 52 m | 1,58 g |
| `tiger` | 100 | 2,61 g, 30 m | 1,60 g, 50 m | 2,28 g, 35 m | 2,34 g |
| `formula` | 100 | 2,86 g, 27 m | 1,97 g, 40 m | 2,79 g, 28 m | 2,83 g |
| `titan` | 100 | 1,87 g, 25 m (hitrost v ovinku pade na 77 km/h) | 0,80 g, 101 m | 1,18 g, 67 m | 1,24 g |

Polmer ovinka pri isti hitrosti je za 30 do 34 % manjši kot prej. `rally` ostane pri 100 km/h za 32 % pod klasično fiziko (1,63 proti 2,38 g), dirkalna avta sta ji blizu (`tiger` 87 %, `formula` 98 %). Pri 60 km/h razreda gt in formula omeji največja hitrost vrtenja iz klasične fizike (1,335 rad/s), ne guma.

**Največji bočni pospešek po vozilih in stopnjah pomoči (Visoka/Srednja/Nizka, g) ter zasuk karoserije** (slog Običajen, 110 km/h; rep ven v stopinjah, prej → potem; sedem vozil, `surovo/Z-potem.json.gz` (stanje pred to spremembo, koda 21d0e81) in `surovo/L7-potem.json.gz`):

| Avto | Največji bočni | Spust plina | Plin v ovinku | Zavora v ovinek |
|---|---|---|---|---|
| `pico` | 0,987/0,996/1,008 → 1,440/1,394/1,394 | 4,2/4,8/10,9 → 3,6/4,1/9,2 | 3,8/3,6/3,4 → 3,2/3,1/2,8 | 3,8/3,7/3,4 → 3,7/4,0/3,1 |
| `kaze` | 1,042/1,061/1,080 → 1,507/1,529/1,554 | 3,5/4,1/9,2 → 3,0/3,5/6,0 | 4,5/9,5/22,8 → 3,8/8,8/21,9 | 3,7/9,2/22,2 → 2,8/8,3/21,6 |
| `vortex` | 1,102/1,121/1,137 → 1,602/1,618/1,633 | 3,3/4,4/10,3 → 2,8/3,7/9,3 | 3,7/6,3/12,5 → 2,9/4,8/13,8 | 3,4/7,9/15,8 → 3,1/7,0/16,0 |
| `rally` | 1,102/1,120/1,137 → 1,597/1,613/1,628 | 3,4/4,5/10,4 → 2,9/3,8/9,4 | 4,2/7,9/13,9 → 3,4/6,7/15,0 | 4,0/7,9/11,7 → 3,2/7,1/10,8 |
| `tiger` | 1,579/1,604/1,624 → 2,260/2,291/2,306 | 2,0/2,4/2,9 → 1,3/1,7/2,2 | 2,9/7,8/19,6 → 2,2/7,1/18,9 | 1,8/7,1/19,5 → 1,1/5,7/19,3 |
| `formula` | 1,962/1,991/1,998 → 2,781/2,818/2,815 | 0,7/0,9/1,0 → 0,0/0,0/0,0 | 2,6/6,9/18,1 → 2,2/6,2/18,4 | 0,0/5,4/19,5 → 0,0/3,7/14,0 |
| `titan` | 0,783/0,798/0,816 → 1,171/1,194/1,230 | 3,5/4,0/4,5 → 2,9/3,5/5,4 | 4,9/9,6/23,1 → 4,1/8,5/21,4 | 5,2/9,3/22,5 → 4,3/8,1/21,1 |

- Zasuk karoserije v stopinjah je pri večini manevrov za 0,5 do 1,5° manjši kot prej (ista hitrost je dlje od meje gume), drsenje na plinu pri zadnjem pogonu in razlike med stopnjami pomoči ostanejo. Nobeno vozilo se v nobenem manevru ni zavrtelo. Sunek 2,5 rad/s pri 100 km/h se umiri hitreje (`rally` Nizka: največji zdrs 16,4 → 10,8°).
- Slabše kot prej: `formula` se ob spustu plina ne zasuka več (1,0 → 0,0° na Nizki), `kaze` ob spustu plina manj (9,2 → 6,0°). Na Nizki pomoči pri ustaljenem ovinku zdrsneta `kaze` (4,1 → 10,0°) in `titan` (4,8 → 18,7°) bolj kot prej, brez zavrtitve.
- Vrstni red razredov je enak kot prej; razmerja med vozili: `pico` × 1,400, `kaze` × 1,441, `vortex` × 1,443, `rally` × 1,440, `tiger` × 1,428, `formula` × 1,415, `titan` × 1,496.

**Zaviranje in pospeševanje:** v ravni črti brez spremembe. Pri vseh 68 avtih flote sta zavorna pot s 100 km/h in pospešek do 100 km/h enaka kot prej (največja razlika 0,00 m in 0,00 s); povprečja po razredih: zavorna pot 36,2 / 33,5 / 30,0 / 27,0 / 23,9 / 39,9 / 43,6 / 46,6 m, pospešek 5,97 / 3,09 / 2,52 / 3,17 / 2,22 / 4,64 / 4,10 / 9,32 s (road, sport, semi, gt, formula, classic, offroad, truck). Razmerje med pojemkom in bočnim oprijemom je zato nižje (0,66 do 0,75 namesto 0,9 do 1,25): avto zdaj v ovinku prenese več, kot zmore zavreti. Za enak dvig vzdolžnega oprijema bi bilo treba spremeniti zaščiten zavorni sistem.

**Krogi avtopilota** (profil igre, Visoka pomoč, 5 letečih krogov, najhitrejši; vsi čisti prej in potem):

| Avto | Jezero prej → potem (s) | Toskana prej → potem (s) |
|---|---|---|
| `pico` | 62,25 → 55,14 (−11,4 %) | 60,23 → 54,37 (−9,7 %) |
| `kaze` | 60,22 → 52,98 (−12,0 %) | 57,99 → 51,91 (−10,5 %) |
| `vortex` | 56,36 → 50,28 (−10,8 %) | 53,99 → 48,75 (−9,7 %) |
| `tiger` | 48,68 → 43,64 (−10,3 %) | 47,49 → 43,14 (−9,2 %) |
| `formula` | 43,56 → 38,78 (−11,0 %) | 43,18 → 39,59 (−8,3 %) |
| `titan` | 69,57 → 61,71 (−11,3 %) | 66,92 → 60,02 (−10,3 %) |

**Dirke s tekmeci** (`tools/nova/v1-meritve.js --del ai,aiVec`, 96 dirk, 7 tekmecev, 5 krogov; `surovo/LB-prej.json.gz`, `surovo/LB-potem.json.gz`):

| | Prej | Potem |
|---|---|---|
| Tekmeci na cilju | 672 od 672 | 672 od 672 |
| Stiki tekmecev z zidom | 22 | 2 |
| Dotiki med avti | 1090 | 917 |
| Tekmeci z vsemi kolesi zunaj | 44 | 2 |
| Povprečna škoda tekmecev (%) | 3,37 | 1,99 |
| Največja škoda tekmeca (%) | 100 | 33 |
| Povprečno mesto igralca (avtopilot) | 3,35 | 3,19 |
| Krog igralca proti povprečju tekmecev (%) | −2,59 | −3,14 |
| Stiki igralca z zidom / dotiki | 24 / 248 | 10 / 215 |

Preizkusi s tekmeci (`tools/nova/v1-tekmeci.js`, semena 0–6; `surovo/L-tekmeci-prej.json.gz`, `surovo/L-tekmeci-potem.json.gz`, CSV `tekmeci/L-prej-*` in `tekmeci/L-potem-*`):

| | Prej | Potem | Klasična fizika |
|---|---|---|---|
| Dotiki na dirko, Spa (povprečje 7 semen) | 32,4 | 13,4 | 16,0 |
| Dotiki na dirko, Bathurst | 16,3 | 10,3 | 10,9 |
| Dirke v meji dotikov, Spa / Bathurst | 5 od 7 / 7 od 7 | 7 od 7 / 7 od 7 | |
| Zdrsi | 0 | 0 | 0 |
| Krog avtopilota na Bathurstu, lasten profil (s) | 161,76 | 148,73 | 134,83 |
| Razmerje do klasične fizike | 1,205 | 1,106 | |
| Škoda tekmecev v 96 dirkah (vsota deležev) | 22,80 | 13,40 | |

Tekmeci in igralčev avtopilot so hitrejši za podoben delež, zato razmerje moči v dirki ostane (mesto igralca po težavnostih se pri avtopilotu spremeni za največ 2,5 mesta, v povprečju za 0,16). Dotikov, stikov z zidom in škode je manj kot prej.

**Prilagojene preverbe v `tests/nova1.test.js`** (uporabnik je dovolil prilagoditev pragov, vezanih na oprijem; nobena preverba ni izbrisana ali preskočena):

| Preverba | Staro | Novo | Razlog |
|---|---|---|---|
| Pasovi oprijema po razredih (g) | road 0,95–1,05; sport 1,05–1,2; semi 1,2–1,3; gt 1,3–1,6; formula 1,6–1,8; classic 0,8–0,95; offroad 0,7–0,85; truck 0,7–0,85 | road 1,36–1,5; sport 1,5–1,72; semi 1,71–1,86; gt 1,86–2,29; formula 2,29–2,57; classic 1,14–1,36; offroad 1,0–1,21; truck 1,0–1,21 | stari pasovi × 1,429 (odobreni cilj) |
| Hitrost merjenja oprijema in podlag za razreda gt in formula | 60 km/h | 90 km/h | pri 60 km/h ovinek omeji največja hitrost vrtenja iz klasične fizike, ne guma |
| Pojemek proti bočnemu oprijemu | 0,9–1,25 × | 0,63–0,88 × | isti pas, deljen z 1,429: bočni oprijem je dvignjen, vzdolžni ne |
| Obremenitev koles v ustaljenem ovinku | višina težišča `h` | prečna višina `hY` | preverba računa pričakovani prenos z višino, ki jo model uporablja prečno |
| Nihaj nazaj po izravnavi volana | pod 6 °/s | pod 8,6 °/s | 6 × 1,429; izmerjeno `pico` pri 120 km/h 4,6 → 6,9 °/s |

Izmerjene vrednosti preverb oprijema (prej pri 60 km/h → potem): `pico` 0,999 → 1,449 g, `kaze` 1,056 → 1,528, `vortex` 1,120 → 1,627, `tiger` 1,523 → 2,179 (90 km/h), `formula` 1,756 → 2,509 (90 km/h), `titan` 0,790 → 1,194.

**Testi po spremembi (16. 12., nič z `--update`, nič preskočeno):** `nova1` 36/36 (s prilagojenimi pragovi iz tabele zgoraj); varovalo 13/13; golden 546/546 enak; `races` v redu (390 dirk s klasično fiziko, enak izid); `cisterna` 21/21; `zrcalni` 22/22; `shards` 18/18; `oblika-avta` 12/12; `stamp --check` v redu; preverba dokumentov v redu; brskalniški `nova` 30/30, `cisterna` 16/16, `zrcalni` 17/17, `repro` 6/6, `padec` 34/34; zmogljivost (klasična fizika) 88/89, rdeča samo znana gneča na Spa (243 klicev risanja pri meji 238; enako na `main`, razdelek 11, točka 3).

**Merilo kroga na Bathurstu (`tests/nova.test.js`, spremenjeno 16. 12. z vašo odobritvijo).** Staro merilo: krog avtopilota čist in v 4 % od 1,2-kratnika klasičnega (iz 9.6, določeno za prejšnji oprijem). Novo merilo: čist in v 4 % od 1,1-kratnika klasičnega. Razlog: z dvignjenim bočnim oprijemom je krog hitrejši, 147,3 s brez stika z zidom proti 133,2 s s klasično fiziko, razmerje 1,106 (prej 160,4 s, razmerje 1,204); s starim merilom je bila preverba rdeča (`nova` 40/41, `npm run test:related` 38 od 39), čeprav je krog čist. Spremenjena je samo ta preverba in njen komentar. Izid z novim merilom (16. 12., nič z `--update`): `nova` 41/41 (krog 147,3 s, 0 stikov z zidom, klasična 133,2 s; 1,106 / 1,1 = 1,005), `npm run test:related` 39 od 39. Novo merilo je vezano na en avto in eno progo; ob vsaki nadaljnji spremembi oprijema ga je treba znova izmeriti.

**Kako ponoviti:** ukazi so v razdelku 13 (»Bočni oprijem po razredih«).

- Omejitve: bočni pospeški so nad izmerjenimi vrednostmi resničnih gum (cestna guma okoli 1,0 g, tukaj 1,39 g); to je odobren odmik od realizma v prid vodljivosti. Vožnje človeka po spremembi še ni. Rekorda `id@cs` in `id@nova` ostaneta; časi z novo fiziko pred to spremembo so okoli 10 % počasnejši od novih, zato stari rekordi `id@nova` niso več primerljivi (nisem jih brisal).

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

## 9. AI tekmeci: profil hitrosti na suhem (odobrena sprememba)

Na vašo odobritev sem spremenil samo profil hitrosti tekmecev (`Race._prof`, `js/core.js`, vrstica 8319) in samo v dirkah z novo fiziko na suhi poletni cesti. Nespremenjeni ostanejo: vožnja tekmecev (`aiControl`: krmiljenje, sledenje, prehitevanje, robniki), konstante `CSK.ai*`, spretnost in gumica, zavorni profili in profili pomoči, profil dirke (`this.vprof`), igralčev profil z nadgrajenimi zavorami, boks, zastave in policija ter klasična fizika, dež, sneg in led (varovalo in golden v 10.1). Tekmeci vozijo z isto fiziko kot igralec, s pomočjo Visoka in v slogu Običajen. Igralčev avto in tekmec istega modela sta enaka: na ravni ploskvi je največja razlika bočnega pospeška (60, 100 in 160 km/h) 0,000 g, zavorne poti 100–0 0,00 m, časa 0–100 0,00 s in najvišje hitrosti 0,0 km/h (prej 0,000 g, 0,00 m, 0,00 s in 0,0 km/h). Razlike med igralcem in tekmeci torej ne izvirajo iz avtov.

Z vašo drugo odobritvijo (15. 12.) ima z novo fiziko na suhem lasten profil (`nv1Prof`, enako kot tekmeci) tudi igralčev avto: vozijo ga igralčev avtopilot, Samodejno zaviranje in boksni avtopilot. V letečem startu je igralec do vaše tretje odobritve (15. 12.) ostal na profilu dirke, dokler kolona ni bila čez črto; zdaj ima lasten profil že v koloni (9.6). Profil dirke (`this.vprof`) sam je nespremenjen; iz njega igra še naprej računa izgubo časa v boksu (`pitLoss`) in čas kroga pred prvim krogom (`_lapT`).

Dirke so izmerjene v štirih stanjih, z istim orodjem in pri enakih pogojih (ista semena, 7 tekmecev, 5 krogov):

- **prej**: `main` (38626f2), dosedanji model nove fizike, tekmeci na dosedanjem profilu;
- **brez**: veja pred spremembo profila (b285196), novi model, tekmeci še na dosedanjem profilu;
- **pred lastnim profilom igralca** (v orodjih `brezIgr`): veja v commitu d1ceff4, novi model, tekmeci na profilu lastnega avta, igralčeve pomoči na profilu dirke; izvoz je v mapi `brez-profila-igralca/`, surovi podatki v `surovo/*-d1ceff4.json.gz`. Profil čistega igralca (različice `cistIgralec*` in `profilVseh`) je orodje v teh meritvah določilo iz krogov, izmerjenih na d1ceff4, v ponovljenih meritvah `brez` in `potem` pa iz krogov na f3bee1f (`--krogiIz`, razdelek 13); pri teh različicah se zato to stanje z drugimi ne primerja pri istem profilu čistega igralca. Iz istega razloga se številke `brez` v teh različicah razlikujejo od prejšnje različice poročila (prejšnja meritev je ohranjena v `surovo/B-brez-d1ceff4.json.gz`); različice z avtopilotom igre so v obeh meritvah `brez` enake;
- **potem**: veja (f3bee1f), novi model, tekmeci in igralčeve pomoči na profilu lastnega avta.

Števci so opisani v 4.3: stik z zidom se šteje ob vsakem novem stiku, zavrtenje je zdrs nad 60° pri več kot 8 m/s, »s zunaj« so sekunde z vsemi štirimi kolesi zunaj ceste. Vsote so po vseh tekmecih 12 dirk (šest avtov, dve progi), če ni navedeno drugače. Surovi podatki so v `surovo/B-prej.json.gz`, `surovo/B-brez.json.gz` in `surovo/B-potem.json.gz`; primerjava prej / brez je v mapi `brez-profila/` (`primerjava.md`, `dirke.csv`, `dirke-povzetek.csv`).

### 9.1 Sprememba: profil iz oprijema avta

Igra naredi profil hitrosti (`track.speedProfile`) iz dveh števil: bočnega pospeška v ovinkih in pojemka pri zaviranju. Dosedanji profil je narejen za oprijem arkadnega modela: v dirki s poljem ima vsak model ovinke `CSK.aiLatA` (18,5 m/s²) × `amax` avta iz `ARC` / 1,8 in zavore `CSK.aiBrakeA` (12,5 m/s²) × `brakeK` avta; v dirki brez polja vozijo vsi tekmeci splošni profil (18,5 in 12,5 m/s²). Novi model ima pri 100 km/h 0,78–1,96 g bočno (dosedanji 1,84–2,80 g), zato je dosedanji profil od njega zahteval več, kot avto zmore.

Novi profil (`nv1Prof`, vrstica 2656) vzame števila iz avta samega:

- **ovinki** = `CSK.aiLatA` × `NV1.aiLat` (0,90) × oprijem gume `mu` razreda avta / (1,8 × `NVK.aL`, 1,30), v istem merilu kot dosedanji profil;
- **zavore** = `NV1.aiBrk` (0,74) × pojemek, ki ga osi avta zdržijo pri polni zavori (`nv1Brk`, vrstica 2646: prenos teže naprej, razdelitev zavor in njihova moč, oprijem gume pod obremenitvijo);
- omejitev hitrosti zasuka (`CSK.aiWmax` × `CSP` avta) in krila (`aero`) ostanejo kot v profilu polja.

Pogoj (vrstica 8319): fizika `nova`, brez dežja, snega, mraza in mokre ceste. Profil dobi vsak tekmec, ki vozi novi model in ni srečal vode ali mraza; avto, ki ju je srečal, vozi do konca dirke dosedanji model in profil polja ali dirke. Ko igra profil izračuna znova (na primer ob dežju), se tekmeci vrnejo na profil polja ali dirke. Profil dirke (`this.vprof`) in igralčev profil ostaneta, kot sta bila; ob teži vozil (`TEZA`) in na stopnjah težavnosti novi profil dobi isti delež kot dosedanji (`opts.aiLatA`, `opts.aiBrakeA`).

`NV1.aiLat` in `NV1.aiBrk` sta izbrana tako, da novi profil od novega modela zahteva enak delež meje, kot ga je dosedanji profil zahteval od dosedanjega modela. Merjeno na vseh 68 modelih, ki jih vozijo tekmeci (orodje `v1-tekmeci`, del `profil`): delež je bočni pospešek profila deljen z največjim bočnim pospeškom, ki ga avto doseže na ravni ploskvi pri tej hitrosti (počasno večanje zasuka volana, pomoč AI, spretnost 1), pri zaviranju pa pojemek profila deljen s srednjim pojemkom zaustavitve 100–0 km/h. Celica: povprečje (najmanjši – največji model).

| profil, model | modelov | ovinki 60 km/h | ovinki 100 km/h | ovinki 160 km/h | zaviranje 100–0 |
|---|---:|---|---|---|---|
| prej: profil polja, dosedanji model (modeli v poljih) | 58 | 0,821 (0,795 kuna – 1,014 zrcalni) | 0,820 (0,802 goljat – 0,956 zrcalni) | 0,810 (0,781 goljat – 0,828 kozorog) | 0,779 (0,686 goljat – 1,066 cisterna) |
| brez: profil polja, novi model (modeli v poljih) | 58 | 1,739 (1,074 formula – 2,290 hrosc) | 1,748 (1,171 formula – 2,290 hrosc) | 1,751 (1,196 formula – 2,297 hrosc) | 1,119 (0,823 mravlja – 1,343 hrosc) |
| potem: novi profil, novi model (vsi modeli) | 68 | 0,811 (0,786 ev – 0,871 cisterna) | 0,813 (0,782 goljat – 0,893 cisterna) | 0,811 (0,778 goljat – 0,838 strelica) | 0,782 (0,656 goljat – 0,863 tiger) |
| splošni profil (dirke brez polja), dosedanji model | 4 | 0,831 (0,801 vortex – 0,866 kaze) | 0,831 (0,804 vortex – 0,855 kaze) | 0,827 (0,800 vortex – 0,844 kaze) | 0,775 (0,773 vortex – 0,776 strega) |
| splošni profil, novi model | 4 | 1,790 (1,704 vortex – 1,899 pico) | 1,796 (1,711 vortex – 1,911 pico) | 1,795 (1,721 vortex – 1,891 pico) | 1,122 (1,083 strega – 1,180 pico) |

Pri 160 km/h so upoštevani samo avti, ki to hitrost dosežejo (58 od 68 pri novem modelu); standardni odklon deleža pri 100 km/h je pri novem profilu 1,8 % povprečja (dosedanji profil na dosedanjem modelu 2,5 %).

Tekmeci v izmerjenih dirkah (modeli iz vrstic tekmecev v `primerjava.json`, »dirke«): v dirkah brez polja (pico, kaze, vortex) igra tekmecem da štiri modele in so prej vsi vozili splošni profil dirke, v dirki tiger in titan vozi sedem avtov istega modela profil polja, v dirki formula pa profil formule. Osnova profila je bočni pospešek brez kril (formula jih ima in njen profil z rastočo hitrostjo raste); meja je največji bočni pospešek modela na ravni ploskvi pri 100 km/h.

| tekmec | v dirkah z (na dirko) | dosedanji profil | ovinki, osnova profila (g): prej → potem | meja pri 100 km/h (g): dosedanji / novi model | delež meje pri 100 km/h: prej / brez / potem | zavore, profil (g): prej → potem | delež zaustavitve 100–0: prej / brez / potem |
|---|---|---|---|---|---|---|---|
| vortex | pico, kaze, vortex (2) | splošni | 1,89 → 0,90 | 2,34 / 1,10 | 0,80 / 1,71 / 0,82 | 1,27 → 0,95 | 0,77 / 1,08 / 0,81 |
| kaze | pico, kaze, vortex (2) | splošni | 1,89 → 0,84 | 2,21 / 1,04 | 0,86 / 1,81 / 0,81 | 1,27 → 0,91 | 0,77 / 1,14 / 0,81 |
| strega | pico, kaze, vortex (2) | splošni | 1,89 → 0,86 | 2,25 / 1,08 | 0,84 / 1,75 / 0,80 | 1,27 → 0,94 | 0,78 / 1,08 / 0,80 |
| pico | pico, kaze, vortex (1) | splošni | 1,89 → 0,81 | 2,29 / 0,99 | 0,82 / 1,91 / 0,82 | 1,27 → 0,86 | 0,78 / 1,18 / 0,80 |
| tiger | tiger (7) | polje | 1,99 → 1,23 | 2,55 / 1,58 | 0,82 / 1,33 / 0,82 | 1,47 → 1,24 | 0,79 / 1,02 / 0,86 |
| formula | formula (7) | en model | 2,07 → 1,44 | 2,80 / 1,96 | 0,82 / 1,17 / 0,81 | 1,66 → 1,48 | 0,77 / 0,91 / 0,81 |
| titan | titan (7) | polje | 1,49 → 0,64 | 1,84 / 0,78 | 0,81 / 1,90 / 0,81 | 0,89 → 0,66 | 0,72 / 1,03 / 0,76 |

Brez spremembe (»brez«) je dosedanji profil od novega modela v ovinkih pri 100 km/h zahteval 1,17- do 2,29-kratnik meje pri modelih iz polj (58 modelov) in 1,71- do 1,91-kratnik pri štirih modelih dirk brez polja, pri zaviranju s 100 km/h pa do 1,34-kratnik zaustavitve. Tekmeci so zato ovinke začenjali prehitro; posledice so v 9.2. Z novim profilom je delež meje približno tak kot prej (tabeli zgoraj).

### 9.2 Dirke s tekmeci: prej, brez, potem

Iste dirke kot v 4.3: šest avtov na Jezeru in v Toskani, 7 tekmecev, 5 krogov, osem različic, 12 dirk na različico in stanje. V različicah `osnova`, `lahka`, `tezka`, `spredaj` in `tipke` igralčev avto vozi avtopilot igre (pomoč Visoka) po profilu dirke (`this.vprof`), ki ga sprememba ne spremeni; v `cistIgralec` in `cistIgralecSpredaj` vozi po svojem najboljšem čistem profilu iz iskanja krogov (4.2), zato sta ti dve različici boljše merilo za tekmece. Razlika igralec/AI je razlika med povprečjem igralčevih letečih krogov in povprečjem tekmecev (negativna: igralec hitrejši); celice »prej → brez → potem«.

| različica | razlika igralec/AI (%): prej; brez; potem | stiki z zidom | trki med avti | s zunaj | zavrtenja | odstopi | reševanja | tekmeci v cilju (od) |
|---|---|---|---|---|---|---|---|---|
| osnova | −1,9 do −0,2; −1,0 do 17,3; −5,3 do 2,9 | 0 → 3015 → 4 | 108 → 727 → 124 | 0 → 10904 → 14 | 0 → 4 → 0 | 0 → 3 → 0 | 0 → 71 → 0 | 84 → 81 → 84 (84) |
| lahka | −9,8 do −7,6; −7,3 do 34,7; −13,9 do −1,1 | 0 → 136 → 0 | 53 → 198 → 91 | 0 → 407 → 0 | 0 → 1 → 0 | 0 → 0 → 0 | 0 → 0 → 0 | 84 → 84 → 84 (84) |
| tezka | 0,2–2,5; −24,4 do 7,2; −2,0 do 7,8 | 0 → 5930 → 10 | 41 → 1527 → 163 | 0 → 22195 → 49 | 0 → 9 → 0 | 0 → 8 → 0 | 0 → 216 → 0 | 84 → 76 → 84 (84) |
| spredaj | −2,3 do −0,8; −8,8 do 14,9; −6,5 do 1,1 | 0 → 3530 → 0 | 52 → 749 → 137 | 0 → 13147 → 1 | 0 → 12 → 0 | 0 → 4 → 0 | 0 → 64 → 0 | 84 → 80 → 84 (84) |
| tipke | −1,2 do 1,4; −3,9 do 46,3; −5,2 do 3,4 | 0 → 3104 → 0 | 77 → 860 → 111 | 0 → 9197 → 2 | 0 → 4 → 0 | 0 → 1 → 0 | 0 → 30 → 0 | 84 → 83 → 84 (84) |
| cistIgralec | −11,3 do −4,2; −12,9 do 52,8; −9,6 do 0,1 | 0 → 3538 → 0 | 73 → 767 → 195 | 0 → 11109 → 2 | 0 → 2 → 0 | 0 → 2 → 0 | 0 → 43 → 0 | 84 → 82 → 84 (84) |
| cistIgralecSpredaj | −11,2 do −5,2; −12,6 do 51,1; −9,9 do −0,7 | 0 → 3302 → 0 | 32 → 943 → 92 | 0 → 9497 → 9 | 0 → 3 → 0 | 0 → 1 → 0 | 0 → 31 → 0 | 84 → 83 → 84 (84) |
| profilVseh | −1,3 do 0,7; −8,4 do 19,0; −6,0 do 4,5 | 0 → 6454 → 8 | 122 → 1427 → 177 | 1 → 32684 → 33 | 0 → 11 → 0 | 0 → 14 → 0 | 0 → 198 → 0 | 84 → 70 → 84 (84) |

Različica `osnova` po avtih (povprečje letečih krogov igralca / tekmecev v sekundah, mesto igralca, tekmeci v cilju od 7):

| vozilo | proga | igralec / AI (s): prej | brez | potem | razlika igralec/AI: prej → brez → potem | mesto igralca | tekmeci v cilju |
|---|---|---|---|---|---|---|---|
| pico | Jezero | 46,31 / 46,44 | 76,98 / 70,71 | 64,51 / 62,67 | −0,3 % → +8,9 % → +2,9 % | 4 → 8 → 8 | 7/7 → 7/7 → 7/7 |
| kaze | Jezero | 46,04 / 46,34 | 77,69 / 70,64 | 61,75 / 61,63 | −0,6 % → +10,0 % → +0,2 % | 4 → 8 → 6 | 7/7 → 7/7 → 7/7 |
| vortex | Jezero | 45,59 / 46,23 | 73,74 / 74,16 | 57,60 / 60,25 | −1,4 % → −0,6 % → −4,4 % | 2 → 3 → 2 | 7/7 → 7/7 → 7/7 |
| tiger | Jezero | 42,56 / 43,09 | 50,67 / 47,49 | 49,85 / 50,24 | −1,2 % → +6,7 % → −0,8 % | 3 → 8 → 3 | 7/7 → 7/7 → 7/7 |
| formula | Jezero | 40,17 / 40,49 | 40,88 / 41,10 | 44,80 / 45,09 | −0,8 % → −0,5 % → −0,6 % | 3 → 4 → 3 | 7/7 → 7/7 → 7/7 |
| titan | Jezero | 56,97 / 57,32 | 109,94 / 105,55 | 70,86 / 71,31 | −0,6 % → +4,2 % → −0,6 % | 4 → 4 → 3 | 7/7 → 4/7 → 7/7 |
| pico | Toskana | 45,55 / 45,62 | 70,62 / 60,19 | 60,56 / 60,15 | −0,2 % → +17,3 % → +0,7 % | 5 → 8 → 6 | 7/7 → 7/7 → 7/7 |
| kaze | Toskana | 45,25 / 45,61 | 64,07 / 60,75 | 59,23 / 59,53 | −0,8 % → +5,5 % → −0,5 % | 4 → 7 → 5 | 7/7 → 7/7 → 7/7 |
| vortex | Toskana | 44,47 / 45,35 | 61,76 / 62,41 | 55,01 / 58,08 | −1,9 % → −1,0 % → −5,3 % | 2 → 6 → 2 | 7/7 → 7/7 → 7/7 |
| tiger | Toskana | 42,32 / 42,80 | 49,27 / 47,98 | 49,34 / 49,82 | −1,1 % → +2,7 % → −1,0 % | 3 → 8 → 4 | 7/7 → 7/7 → 7/7 |
| formula | Toskana | 40,84 / 41,33 | 41,64 / 41,99 | 44,92 / 45,18 | −1,2 % → −0,8 % → −0,6 % | 3 → 4 → 4 | 7/7 → 7/7 → 7/7 |
| titan | Toskana | 56,17 / 56,26 | 79,99 / 69,99 | 69,61 / 70,07 | −0,2 % → +14,3 % → −0,7 % | 5 → 8 → 4 | 7/7 → 7/7 → 7/7 |

Različica `cistIgralec`:

| vozilo | proga | igralec / AI (s): prej | brez | potem | razlika igralec/AI: prej → brez → potem | mesto igralca | tekmeci v cilju |
|---|---|---|---|---|---|---|---|
| pico | Jezero | 42,87 / 45,37 | 76,30 / 70,38 | 61,74 / 61,78 | −5,5 % → +8,4 % → −0,1 % | 1 → 7 → 6 | 7/7 → 7/7 → 7/7 |
| kaze | Jezero | 43,46 / 45,61 | 74,88 / 72,46 | 59,89 / 61,24 | −4,7 % → +3,3 % → −2,2 % | 1 → 6 → 3 | 7/7 → 7/7 → 7/7 |
| vortex | Jezero | 42,30 / 45,38 | 64,96 / 74,54 | 55,85 / 59,89 | −6,8 % → −12,9 % → −6,7 % | 1 → 1 → 1 | 7/7 → 7/7 → 7/7 |
| tiger | Jezero | 38,86 / 42,05 | 71,84 / 47,03 | 46,57 / 49,34 | −7,6 % → +52,8 % → −5,6 % | 1 → 8 → 1 | 7/7 → 7/7 → 7/7 |
| formula | Jezero | 35,26 / 39,76 | 47,12 / 42,07 | 40,05 / 44,17 | −11,3 % → +12,0 % → −9,3 % | 1 → 8 → 1 | 7/7 → 7/7 → 7/7 |
| titan | Jezero | 51,72 / 56,05 | 92,69 / 94,89 | 66,68 / 70,62 | −7,7 % → −2,3 % → −5,6 % | 1 → 3 → 1 | 7/7 → 5/7 → 7/7 |
| pico | Toskana | 41,87 / 44,53 | 70,08 / 60,69 | 59,56 / 59,51 | −6,0 % → +15,5 % → +0,1 % | 1 → 8 → 5 | 7/7 → 7/7 → 7/7 |
| kaze | Toskana | 42,83 / 44,71 | 65,23 / 61,39 | 57,66 / 58,86 | −4,2 % → +6,3 % → −2,0 % | 1 → 7 → 2 | 7/7 → 7/7 → 7/7 |
| vortex | Toskana | 40,98 / 44,41 | 63,73 / 61,90 | 52,99 / 57,91 | −7,7 % → +3,0 % → −8,5 % | 1 → 6 → 1 | 7/7 → 7/7 → 7/7 |
| tiger | Toskana | 38,49 / 42,04 | 67,34 / 46,82 | 47,82 / 49,32 | −8,4 % → +43,8 % → −3,0 % | 1 → 8 → 1 | 7/7 → 7/7 → 7/7 |
| formula | Toskana | 36,50 / 40,29 | 43,75 / 42,55 | 40,04 / 44,29 | −9,4 % → +2,8 % → −9,6 % | 1 → 8 → 1 | 7/7 → 7/7 → 7/7 |
| titan | Toskana | 50,34 / 54,71 | 83,65 / 70,22 | 64,96 / 68,68 | −8,0 % → +19,1 % → −5,4 % | 1 → 8 → 1 | 7/7 → 7/7 → 7/7 |

**Tekmeci spet vozijo čisto.** V različici `osnova` je bilo stikov tekmecev z zidom 0 → 3015 → 4 in sekund z vsemi štirimi kolesi zunaj ceste 0,0 → 10904,4 → 13,8 (prej → brez → potem). V vseh osmih različicah skupaj je bilo brez spremembe 33 odstopov, 653 reševanj in 46 zavrtenj; potem 0 odstopov, 0 reševanj in 0 zavrtenj. Vsi tekmeci pridejo v cilj v 8 od 8 različic (brez 1). Stikov z zidom je potem največ 10 v eni različici (12 dirk; brez največ 6454); prej, z dosedanjim modelom, jih ni bilo (0). Težavnost spet deluje: tekmeci so na stopnji lahka počasnejši kot na srednji in na srednji počasnejši kot na težki pri 12 od 12 kombinacij avta in proge (prej 12, brez 2). Spretnost tekmecev je v vseh treh stanjih enaka: 0,81–0,86 (lahka), 0,91–0,97 (srednja) in 1,06–1,12 (težka). Gumica (najmanjša–največja v dirkah) je odziv na razmike v dirki in ostaja v istem razponu: lahka 0,96–1,05 → 0,94–1,05 → 0,94–1,05, srednja 0,96–1,05 → 0,96–1,05 → 0,96–1,05, težka 0,99–1,06 → 0,99–1,06 → 0,99–1,06.

**Hitrost tekmecev.** Od prej do potem so tekmeci v `osnova` počasnejši za 9,3–34,9 %, ker ima novi model manjši oprijem (9.1); čisti igralec (`cistIgralec`) pa za 9,7–44,0 %. Od brez do potem se progi razlikujeta. Na Jezeru so tekmeci v dirkah PICO TURBO, KAZE RS, VORTEX 4WD in TITAN hitrejši za 11,4–32,4 %: brez spremembe so tam imeli 456, 456, 585 in 375 stikov z zidom (v tem vrstnem redu), v dirki TITAN so v cilj prišli samo 4 od 7 tekmecev. V Toskani je razlika časa tekmecev v istih dirkah −6,9 do 0,1 % (pozitivno: počasneje): brez spremembe so tekmeci tudi tam zadevali zid (251, 322, 343 in 175 stikov) in zapuščali cesto, a so bili v povprečju približno enako hitri kot zdaj, ko vozijo čisto. TIGER GT: tekmeci so zdaj počasnejši za 5,8 % na Jezeru in 3,8 % v Toskani; brez spremembe so vozili pri 1,33-kratniku meje v ovinkih (100 km/h) in niso bili čisti (13 in 39 stikov z zidom, 54,7 in 69,4 s zunaj), zdaj 0 in 0 stikov (0,0 in 0,0 s zunaj).

**FORMULA ORKAN: sprememba je tekmece upočasnila, čeprav so bili čisti že brez nje.** Brez spremembe so tekmeci formule vozili svoj dosedanji profil na novem modelu pri 1,17-kratniku meje v ovinkih (100 km/h) in 0,91-kratniku zaustavitve, pa so bili kljub temu čisti (0 in 0 stikov z zidom, 0,0 in 0,0 s zunaj) in skoraj tako hitri kot čisti igralec (ta je bil hitrejši za −12,0 % na Jezeru in −2,8 % v Toskani in je končal kot 8. in 8.). Z novim profilom (delež 0,81 v ovinkih in 0,81 pri zaustavitvi) so počasnejši za 9,7 % na Jezeru in 7,6 % v Toskani, čisti igralec pa je od njih hitrejši za 9,3 % in 9,6 %, približno toliko kot prej na `main` (11,3 % in 9,4 %). Zakaj so bili tekmeci formule pri deležu nad 1 čisti, ni izmerjeno; prav tako ni izmerjeno, ali bi bil za avte s krili pravi višji delež. Novi profil da vsem avtom približno enak delež meje; izjeme za avte s krili nisem dodal, ker zanjo nimam meritve (9.5).

**`osnova`: igralčev avtopilot.** Pred lastnim profilom igralca je avtopilot v `osnova` vozil profil dirke (`this.vprof`), ki ni prilagojen novemu modelu, in zadeval zid. Stikov igralca z zidom v 12 dirkah je 0 → 764 → 579 → 2 (prej → brez → pred lastnim profilom igralca → potem), največ v eni dirki potem 2 (pred lastnim profilom igralca 119). Hitrejši od povprečja tekmecev je avtopilot potem v 9 od 12 dirk (prej 12, brez 4, pred lastnim profilom igralca 3) in zmaga 0-krat (prej 0-krat, pred lastnim profilom igralca 2-krat). Stikov tekmecev z zidom v `osnova` je 0 → 3015 → 11 → 4, trkov tekmecev z avti 108 → 727 → 213 → 124.

**`cistIgralec`: igralec, ki vozi čisto.** Potem je čisti igralec hitrejši od povprečja tekmecev v 11 od 12 dirk (izjema PICO TURBO v Toskani, +0,1 %), od najhitrejšega tekmeca v 8 in zmaga v 8. Prej je bil hitrejši od povprečja v 12, od najhitrejšega v 12 in zmagal v 12 od 12 dirk, brez spremembe v 2, 1 in 1. S prvega mesta na startu (`cistIgralecSpredaj`) zmaga v 9 od 12 (prej 12, brez 1). Stikov čistega igralca z zidom je 0 → 1066 → 11.

V mešanih dirkah (PICO TURBO, KAZE RS, VORTEX 4WD) so prej vsi tekmeci vozili isti splošni profil, zdaj vsak profil svojega avta, zato so tekmeci z boljšim avtom hitrejši od tistih s slabšim. Zmagovalci v `cistIgralec` (dirke PICO TURBO, KAZE RS, VORTEX 4WD v tem vrstnem redu): Jezero tekmec VORTEX 4WD, tekmec VORTEX 4WD, igralec; Toskana tekmec VORTEX 4WD, tekmec VORTEX 4WD, igralec (prej povsod igralec). VORTEX 4WD ima med štirimi modeli teh dirk največjo mejo pri 100 km/h (1,10 g; KAZE RS 1,04, `strega` 1,08, PICO TURBO 0,99 g) in zato najhitrejši profil (ovinki 0,90 g; 0,84, 0,86 in 0,81 g). Proti tekmecem z istim avtom je čisti igralec potem hitrejši v 12 od 12 dirk, za 2,0–9,6 % (prej 4,5–11,3 %, brez −52,8 do 6,2 %; povprečje letečih krogov tekmecev istega modela, v dirkah TIGER GT, FORMULA ORKAN in TITAN vseh sedmih).

**Prednost čistega igralca je manjša kot prej**, čeprav vozijo tekmeci približno enak delež meje kot prej (pri 100 km/h prej 0,80–0,86, potem 0,80–0,82; 9.1). Vzrok ni izmerjen. Igralčev čisti profil je iskanje krogov (4.2) poiskalo za vsak model znova: na dosedanjem modelu je bil bočni množitelj `kL` 1,35–1,60, na novem 0,95–1,55 splošnega profila. Domneva, ki je nisem preveril: novi model vožnjo čez mejo kaznuje bolj kot dosedanji, zato je najhitrejši čist profil bliže meji in s tem bliže profilu tekmecev. Ali bi nižji `NV1.aiLat` (tekmeci počasnejši v ovinkih) vrnil dosedanje razmerje, ni izmerjeno (9.5).

**`profilVseh` potem ni primerljiv s prej.** V tej različici merilno orodje z igralčevima `kL` in `kB` pomnoži profil vseh avtov; potem to pomanjša tudi lasten profil tekmecev, ki je že prilagojen avtu. Razlika časa tekmecev proti `osnova` je zato −9,7 do −3,2 % (pozitivno: počasneje). V tabelah je samo zaradi popolnosti.

### 9.3 Škoda in dotiki

Škodo in dotike sem izmeril z orodjem `tools/nova/v1-tekmeci.js` (dela `skoda` in `dotiki`). Orodje požene iste dirke kot meritev v 9.2 (`tools/nova/v1-meritve.js`: iste različice, nastavitve in semena), med dirko pa stanje avtov samo bere: ne žreba naključnih števil in ničesar ne ponastavi. Da so dirke res iste, sem preveril: vse vrednosti, ki jih meritev zapiše za dirko (nastavitve ter izidi igralca, tekmecev in vsakega avta), so v dirkah orodja enake kot v meritvi 9.2 v 96 od 96 dirk potem, v 96 od 96 brez in v 96 od 96 prej. Orodje pri vsaki dirki preveri še, da je dogodkov dotika (spodaj) toliko, kolikor trkov med avti našteje meritev, da je končna škoda vsakega avta enaka začetni in vsem spremembam med dirko, da je enaka škodi, ki jo zapiše meritev (na 0,01), in da se ujemajo avti (modeli in igralec); vse to drži v 96 od 96 dirk potem, v 96 od 96 brez in v 96 od 96 prej.

Stanje brez sem izmeril dvakrat: na commitu b285196 (`tekmeci-brez`) in na tej veji z orodjem, ki v kopiji kode igre, ki jo naloži sam, izklopi lasten profil tekmecev (`--varianta brez`, `tekmeci-brezVar`). Dirke druge meritve so enake dirkam meritve brez v 9.2 v 96 od 96; razlike med brez in potem torej izvirajo samo iz lastnega profila tekmecev. Surovi podatki so v `surovo/tekmeci-main.json.gz` (prej), `surovo/tekmeci-brez.json.gz` in `surovo/tekmeci-brezVar.json.gz` (brez) ter `surovo/tekmeci-veja.json.gz` (potem), tabele po dirkah v mapi `tekmeci/`.

Opredelitve (kot v orodju). Škoda avta je število od 0 do 1 (v tabelah v odstotkih). Če ima poškodovani avto v koraku stik z drugim avtom, orodje prirast škode pripiše najbližjemu drugemu avtu s stikom v istem koraku (igralcu ali tekmecu); sicer zidu, če ima avto stik z zidom, sicer »drugo«. Igra v vsakem koraku zapiše največji sunek stika z drugim avtom (`hitCar`). Dogodek dotika je trenutek, ko sunek pri tekmecu preseže 3, v prejšnjem koraku pa ni bil nad 3; drugi avto je najbližji avto s sunkom nad 3. Stik dveh tekmecev je tako dogodek pri obeh, stik tekmeca z igralcem en dogodek. V tabelah stikov sta dogodka istega stika združena (isti čas, zamenjana avta; pri združevanju sem preveril, da se ujemajo bočni in vzdolžni razmik, zavori in razlika hitrosti). Bočni razmik je razlika oddaljenosti obeh avtov od sredine ceste: pod 1,4 m je stik vzdolžen, sicer ob strani. Pri vzdolžnem stiku je zadnji avto tisti, ki je po prevoženi razdalji dirke za drugim. Vrstni red štejem samo, kadar se razlika prevoženih razdalj ujema z vzdolžnim delom ravne razdalje med središčema avtov (na 3 m); sicer je »vrstni red ni jasen«, ker razlika prevoženih razdalj takrat ne pove, kateri avto je zadaj: tako je pri stiku z avtom, ki je krog zadaj, ali kadar se prevožena razdalja avta ne ujema več z njegovim mestom na progi (igra jo v koraku 1/120 s spremeni za največ 3 m). Zaviral: vhod zavore nad 0,05. Razlika hitrosti: razlika velikosti hitrosti obeh avtov (km/h). 1. krog: od starta do konca prvega kroga. Tabele dotikov v mapi `tekmeci/` (`*-dotiki*.csv`) štejejo dogodke, ne stikov; njihov stolpec `odZadaj` šteje vrstni red brez preverbe ujemanja razdalj.

| osnova (12 dirk) | prej | brez | potem |
|---|---|---|---|
| tekmeci: škoda, povprečje na tekmeca (%) | 1,22 | 72,45 | 2,93 |
| tekmeci: od tega od igralca / drugih tekmecev / zidu (%) | 0,95 / 0,27 / 0,00 | 3,57 / 15,33 / 53,54 | 1,23 / 1,28 / 0,41 |
| tekmeci: največ na enem tekmecu (%); nad 10 % | 32; 2 od 84 | 100; 67 od 84 | 53; 6 od 84 |
| igralec: škoda, povprečje na dirko (%) | 6,48 | 83,73 | 9,18 |
| igralec: od tega od tekmecev / zidu (%) | 6,48 / 0,00 | 20,66 / 63,08 | 8,51 / 0,67 |
| dotiki: dogodki pri tekmecih (stik dveh tekmecev je dogodek pri obeh); v 1. krogu | 108; 65 | 727; 289 | 124; 77 |

| cistIgralec (12 dirk) | prej | brez | potem |
|---|---|---|---|
| tekmeci: škoda, povprečje na tekmeca (%) | 3,05 | 72,10 | 4,96 |
| tekmeci: od tega od igralca / drugih tekmecev / zidu (%) | 2,26 / 0,79 / 0,00 | 4,09 / 13,44 / 54,57 | 2,52 / 2,45 / 0,00 |
| tekmeci: največ na enem tekmecu (%); nad 10 % | 29; 6 od 84 | 100; 68 od 84 | 32; 15 od 84 |
| igralec: škoda, povprečje na dirko (%) | 16,24 | 100,00 | 22,20 |
| igralec: od tega od tekmecev / zidu (%) | 16,24 / 0,00 | 15,79 / 84,21 | 15,83 / 6,37 |
| dotiki: dogodki pri tekmecih (stik dveh tekmecev je dogodek pri obeh); v 1. krogu | 73; 55 | 767; 330 | 195; 112 |

**Škoda tekmecev.** Brez spremembe so bili tekmeci v `osnova` v povprečju poškodovani 72,45 %, od tega 53,54 odstotne točke od zidu. Potem je škoda 2,93 % (prej 1,22 %), od tega 1,23 točke od igralca, 1,28 od drugih tekmecev in 0,41 od zidu. Pred lastnim profilom igralca je bila škoda tekmecev v `osnova` 11,69 %, od tega 8,93 točke od igralca na profilu dirke (9.2). Največ škode je v treh dirkah na Jezeru: KAZE RS (9,1 % v povprečju, en tekmec 53 %; igralec 8 trkov s tekmeci in 0 stikov z zidom), VORTEX 4WD (5,9 % v povprečju, en tekmec 23 %; igralec 4 trkov s tekmeci in 2 stikov z zidom) in TITAN (5,6 % v povprečju, en tekmec 25 %; igralec 6 trkov s tekmeci in 0 stikov z zidom); po dirkah 0,4–9,1 % (prej 0,0–4,7 %). Ko igralec vozi čisto (`cistIgralec`), je škoda tekmecev potem 4,96 % (prej 3,05 %, brez 72,10 %), od igralca 2,52 točke, po dirkah 0,6–10,7 %.

**Polna škoda.** Število tekmecev s polno škodo (100 %) ob koncu dirke je bilo brez spremembe 52 v `osnova` in 51 v `cistIgralec` (od 84 v vsaki različici). Odstopov je bilo 3 v `osnova` in 2 v `cistIgralec`, vsi v dirkah TITAN na Jezeru; vsi tekmeci, ki so odstopili, so imeli polno škodo, vsi drugi so prišli v cilj. Polna škoda sama dirke torej ne konča: v dirki VORTEX 4WD na Jezeru (`osnova`, brez spremembe) so imeli polno škodo vsi tekmeci in vsi so prišli v cilj. Zakaj so odstopili samo nekateri, nisem raziskal. Potem je število tekmecev s polno škodo 0 v `osnova` in 0 v `cistIgralec` (prej 0 in 0); v cilj pridejo vsi (84 od 84 v `osnova` in 84 od 84 v `cistIgralec`).

**Dotiki.** Dogodkov dotika je bilo v `osnova` 108 → 727 → 124 (prej → brez → potem), v `cistIgralec` 73 → 767 → 195; to so isti »trki med avti« kot v 9.2 in noben dogodek ni brez drugega avta. Tabeli štejeta stike (dogodka istega stika dveh tekmecev sta en stik):

| osnova: stiki v 12 dirkah | prej | brez | potem |
|---|---|---|---|
| stiki med tekmeci (od tega zabeleženi samo pri enem od obeh) | 20 (0) | 313 (14) | 43 (0) |
| od tega v 1. krogu | 19 | 120 | 25 |
| vzdolžno / ob strani / vrstni red ni jasen | 11 / 9 / 0 | 44 / 241 / 28 | 22 / 21 / 0 |
| vzdolžno: zadnji je zaviral / sprednji je zaviral | 9 / 9 | 31 / 10 | 22 / 15 |
| razlika hitrosti, mediana / 90. centil (km/h) | 1,9 / 2,9 | 6,5 / 30,1 | 2,4 / 18,0 |
| stiki tekmecev z igralcem (od tega v 1. krogu) | 68 (27) | 115 (52) | 38 (27) |
| tekmec v igralca od zadaj / igralec v tekmeca od zadaj / ob strani / vrstni red ni jasen | 0 / 46 / 22 / 0 | 2 / 15 / 84 / 14 | 2 / 18 / 18 / 0 |
| od zadaj: zadnji je zaviral (tekmec; igralec) | 0; 36 | 2; 11 | 1; 15 |
| razlika hitrosti, mediana / 90. centil (km/h) | 1,8 / 5,6 | 4,8 / 25,3 | 2,2 / 6,3 |

| cistIgralec: stiki v 12 dirkah | prej | brez | potem |
|---|---|---|---|
| stiki med tekmeci (od tega zabeleženi samo pri enem od obeh) | 11 (1) | 322 (3) | 67 (4) |
| od tega v 1. krogu | 10 | 144 | 40 |
| vzdolžno / ob strani / vrstni red ni jasen | 7 / 4 / 0 | 42 / 257 / 23 | 41 / 26 / 0 |
| vzdolžno: zadnji je zaviral / sprednji je zaviral | 6 / 5 | 32 / 7 | 41 / 34 |
| razlika hitrosti, mediana / 90. centil (km/h) | 2,2 / 8,5 | 5,2 / 22,0 | 3,9 / 18,0 |
| stiki tekmecev z igralcem (od tega v 1. krogu) | 52 (36) | 126 (45) | 65 (36) |
| tekmec v igralca od zadaj / igralec v tekmeca od zadaj / ob strani / vrstni red ni jasen | 0 / 24 / 27 / 1 | 7 / 33 / 79 / 7 | 0 / 30 / 32 / 3 |
| od zadaj: zadnji je zaviral (tekmec; igralec) | 0; 23 | 4; 9 | 0; 29 |
| razlika hitrosti, mediana / 90. centil (km/h) | 3,1 / 9,3 | 4,9 / 32,1 | 2,4 / 13,5 |

**Stiki med tekmeci.** Potem je bilo stikov med tekmeci 43 v `osnova` in 67 v `cistIgralec` (brez 313 in 322, prej 20 in 11), od tega v 1. krogu 25 in 40 (prej 19 in 10). Pri vseh 22 in 41 vzdolžnih stikih z jasnim vrstnim redom je zaviral zadnji avto (prej pri 9 od 11 in 6 od 7), pri 15 in 34 tudi sprednji. Domneva, ki je nisem preveril: razdalja, na kateri tekmec sledi drugemu (`aiFol`, `NVK.aiFolM`, `RB_FOL`), ni prilagojena daljši zavorni poti novega modela (9.1), zato zadnji tekmec zavira prepozno. Stike nos v rep kaže tudi preizkus s tekmeci na Spa (9.4).

**Razlika hitrosti.** 90. centil razlike hitrosti pri stikih med tekmeci je potem 18,0 km/h v obeh različicah (brez 30,1 in 22,0, prej 2,9 in 8,5). To je razlika pri drugem od dveh stikov VORTEX 4WD in KAZE RS v Toskani, 2,8 s po startu; pri prvem, 2,7 s po startu, je bila razlika 25,5 km/h. V obeh stikih je VORTEX 4WD od zadaj zadel KAZE RS. Oba stika sta enaka v vseh treh dirkah mešanega polja v Toskani (igralec PICO TURBO, KAZE RS ali VORTEX 4WD), v obeh različicah in tudi brez spremembe profila, prej pa ju ni bilo: ne izvirata iz lastnega profila tekmecev, ampak se pojavita z novim modelom.

**Igralec.** V `osnova` je imel igralec potem 38 stikov s tekmeci (prej 68, brez 115), od tega 27 v 1. krogu in 18 ob strani. Od zadaj je igralec zadel tekmeca 18-krat (pri tem je zaviral 15-krat), tekmec igralca 2-krat (zaviral 1-krat); pri 0 stikih vrstni red ni jasen. Škoda igralčevega avta v `osnova` je potem 9,18 % na dirko (prej 6,48 %, brez 83,73 %), od tega 0,67 točke od zidu; pred lastnim profilom igralca, ko je avtopilot vozil profil dirke, je bila 85,43 %, od tega 57,77 točke od zidu (9.2). Ko igralec vozi čisto (`cistIgralec`), je stikov z igralcem potem 65 (prej 52, brez 126). Tudi v preizkusu na Spa (9.4) igralec (avtopilot) pogosteje zadene tekmeca od zadaj kot tekmec njega.

### 9.4 Preizkusi s tekmeci v `tests/nova.test.js`

Tri preverbe testa `tests/nova.test.js` vozijo novo fiziko v dirki s tekmeci ali v krogu z igralčevim avtopilotom. Vse so na suhem, zato v njih velja sprememba iz 9.1. Igralčev avto je povsod `rally`, vozi ga avtopilot igre s pomočjo Visoka.

- **Dirki na Spa in na Bathurstu** (`pack()`, preverbi »race spa« in »race bathurst«): 12 tekmecev, igralec na 12. od 13 mest na startu, 150 s dirke, enkrat s klasično in enkrat z novo fiziko, z enakimi semeni. Preverbe: nobena vrednost ni NaN; ob koncu se vsi avti premikajo (nad 5 m/s); dotikov med avti je z novo fiziko največ 1,5-krat toliko kot s klasično, več 20; zdrsov nad 40° (kot zdrsa nad 0,7 rad pri hitrosti nad 8 m/s) je največ 6; tekmeci imajo z novo fiziko kolo na robniku vsaj 6 % časa, s klasično manj kot 3 %. Dotike in zdrse test šteje pri vsakem avtu, tudi pri igralcu. Dotik je, ko sunek stika z drugim avtom (`hitCar`) preseže 3, zato je stik dveh avtov navadno dva dotika.
- **Krog na Bathurstu** (`lap()`): igralec sam, brez tekmecev, 2 kroga; do 15. 12. je moral biti čas 2. kroga z novo fiziko v 4 % od klasične (to merilo velja za vse izpise in številke tega razdelka); od 15. 12. mora biti krog brez stika z zidom in v 4 % od 1,2-kratnika klasičnega (9.6), od 16. 12. (bočni oprijem po razredih, 7.5) v 4 % od 1,1-kratnika.
- **Robniki** (preverba z `aiKerb`): dirka na Spa z 12 tekmeci, igralec zadnji, z značaji voznikov in zavetrjem (`chars`, `slip`), 150 s; šteje se delež časa po prvih 8 s, ko imajo tekmeci kolo na robniku. Klasična fizika: privzeto manj kot 3 %, z `aiKerb` 1,2 vsaj 6 %; nova: privzeto vsaj 6 %, z `aiKerb` 0 manj kot 3 %.

**Izid.** Na veji je bila s prejšnjim merilom kroga (commit f3bee1f, ukaz `node tests/nova.test.js`) rdeča 1 od 41 preverb; z novim merilom (9.6) je zelenih vseh 41 (pred lastnim profilom igralca, commit d1ceff4, sta bili rdeči 2: dotiki na Spa z 48 dotiki in krog na Bathurstu s 154,4 s). Vrstice preverb s tekmeci in zadnja vrstica izpisa:

```text
OK   Preizkus: the rivals over the kerbs (aiKerb): the classic physics 6 % of the time or more with 1.2, under 3 % by default; the new physics under 3 % with 0, 6 % or more by default — classic 0.6 % -> 14.3 %, new 15.3 % -> 0.1 %
OK   race spa: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 30 knocks, 0 slides, 13/13 moving; cs 13 knocks, 0 slides
OK   race spa: the rivals over the kerbs (a wheel on one 6 % of the time or more; cs under 3 %) — nova 14.2 %, cs 0.5 %
OK   race bathurst: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 20 knocks, 0 slides, 13/13 moving; cs 6 knocks, 0 slides
OK   race bathurst: the rivals over the kerbs (a wheel on one 6 % of the time or more; cs under 3 %) — nova 12.9 %, cs 0.8 %
FAIL race bathurst: the autopilot's flying lap alone within 4 % of cs's — nova 160.4 s, cs 133.2 s
FAIL: 1 of 41 checks
```

Pred spremembo profila tekmecev (commit b285196) so bile rdeče 4 od 41. Med b285196 in d1ceff4 se koda igre (`js/`) razlikuje samo po spremembi `Race._prof` (commit 97cba58), med d1ceff4 in f3bee1f samo po lastnem profilu igralca v `Race._prof` in `Race.step`, `tests/nova.test.js` pa samo v komentarju:

```text
FAIL Preizkus: the rivals over the kerbs (aiKerb): the classic physics 6 % of the time or more with 1.2, under 3 % by default; the new physics under 3 % with 0, 6 % or more by default — classic 0.6 % -> 14.3 %, new 8.0 % -> 5.0 %
FAIL race spa: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 94 knocks, 4 slides, 12/13 moving; cs 13 knocks, 0 slides
OK   race spa: the rivals over the kerbs (a wheel on one 6 % of the time or more; cs under 3 %) — nova 7.3 %, cs 0.5 %
FAIL race bathurst: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 92 knocks, 4 slides, 13/13 moving; cs 6 knocks, 0 slides
OK   race bathurst: the rivals over the kerbs (a wheel on one 6 % of the time or more; cs under 3 %) — nova 10.3 %, cs 0.8 %
FAIL race bathurst: the autopilot's flying lap alone within 4 % of cs's — nova 154.4 s, cs 133.2 s
FAIL: 4 of 41 checks
```

Na main (38626f2, dosedanji model; test ima tam 33 preverb) je test zelen:

```text
OK   Preizkus: the rivals over the kerbs (aiKerb): the classic physics 6 % of the time or more with 1.2, under 3 % by default; the new physics under 3 % with 0, 6 % or more by default — classic 0.6 % -> 14.3 %, new 13.0 % -> 0.9 %
OK   race spa: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 10 knocks, 0 slides, 13/13 moving; cs 13 knocks, 0 slides
OK   race spa: the rivals over the kerbs (a wheel on one 6 % of the time or more; cs under 3 %) — nova 12.8 %, cs 0.5 %
OK   race bathurst: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6 — nova 4 knocks, 0 slides, 13/13 moving; cs 6 knocks, 0 slides
OK   race bathurst: the rivals over the kerbs (a wheel on one 6 % of the time or more; cs under 3 %) — nova 9.6 %, cs 0.8 %
OK   race bathurst: the autopilot's flying lap alone within 4 % of cs's — nova 132.6 s, cs 133.2 s
OK: all 33 checks
```

**Dotiki z več semeni.** Orodje `tools/nova/v1-tekmeci.js` ponovi `pack()` iz testa s sedmimi semeni: seme 0 je dirka testa, semena 1–6 so drug žreb (seme dirke 9 + s in druga naključna števila). Dotike, zdrse in robnike šteje enako kot test in se v semenu 0 ujema z vsemi tremi izpisi zgoraj (dotiki, zdrsi, premikanje in robniki v dirkah ter čas kroga; preverbe z `aiKerb` orodje ne ponavlja). Meja je 1,5-kratnik dotikov s klasično fiziko istega semena, več 20; »v meji« šteje semena, ki ji ustrežejo. Robnik je povprečje sedmih semen (test izpiše samo seme 0), zdrsi so največje število v enem semenu. Stanja: prej je main; brez je veja z izklopljenim lastnim profilom tekmecev in igralca, ki se v semenu 0 ujema s testom na b285196; »pred lastnim profilom igralca« je veja z izklopljenim lastnim profilom igralca, ki se v semenu 0 ujema s testom na d1ceff4; potem je veja (f3bee1f); v stanju potem ima lasten profil (iz `nv1Prof`, kot tekmeci) tudi igralčev avtopilot. Klasična fizika je na veji in na main enaka.

| proga | stanje | dotiki, seme 0 (test) | meja, seme 0 | dotiki, semena 1–6 | povprečje 0–6 | v meji | robnik tekmecev (%) | zdrsi nad 40° (največ) | vsi se premikajo | tekmeci na lastnem profilu |
|---|---|---:|---:|---|---:|---|---:|---:|---|---|
| Spa | prej (main), nova fizika | 10 | 39,5 | 23 10 0 18 2 9 | 10,3 | 7/7 | 12,4 | 0 | da | 0 |
| Spa | brez (veja, lasten profil izklopljen), nova | 94 | 39,5 | 108 82 99 110 97 105 | 99,3 | 0/7 | 7,0 | 4 | ne | 0 |
| Spa | veja pred lastnim profilom igralca (različica brezIgr), nova | 48 | 39,5 | 28 42 82 72 39 30 | 48,7 | 2/7 | 14,2 | 1 | da | 12 |
| Spa | potem (veja), nova | 30 | 39,5 | 34 24 40 47 30 22 | 32,4 | 5/7 | 14,2 | 0 | da | 13 |
| Spa | veja, klasična | 13 | — | 22 12 28 16 6 15 | 16,0 | — | 0,6 | 0 | da | 0 |
| Spa | main, klasična | 13 | — | 22 12 28 16 6 15 | 16,0 | — | 0,6 | 0 | da | 0 |
| Bathurst | prej (main), nova fizika | 4 | 29 | 6 2 12 10 6 10 | 7,1 | 7/7 | 10,9 | 0 | da | 0 |
| Bathurst | brez (veja, lasten profil izklopljen), nova | 92 | 29 | 59 104 44 74 144 59 | 82,3 | 0/7 | 10,8 | 4 | da | 0 |
| Bathurst | veja pred lastnim profilom igralca (različica brezIgr), nova | 24 | 29 | 21 36 18 20 30 16 | 23,6 | 6/7 | 14,4 | 0 | da | 12 |
| Bathurst | potem (veja), nova | 20 | 29 | 26 14 8 16 18 12 | 16,3 | 7/7 | 13,8 | 0 | da | 13 |
| Bathurst | veja, klasična | 6 | — | 14 18 12 6 6 14 | 10,9 | — | 0,9 | 0 | da | 0 |
| Bathurst | main, klasična | 6 | — | 14 18 12 6 6 14 | 10,9 | — | 0,9 | 0 | da | 0 |

**Stiki.** Dotiki iz preglednice, združeni v stike (povprečje na seme): dotiki v istem koraku, pri katerih imajo avti isto točko stika, so en stik. Točka stika je pri avtu nos, če je več kot 0,3 dolžine avta pred njegovim središčem, rep, če je toliko za njim, sicer bok. »Nos v rep« je nos enega avta v repu drugega; pri stikih z igralcem je ločeno, kdo je koga zadel od zadaj. »Brez drugega avta« so dotiki, pri katerih orodje ni našlo drugega avta z isto točko stika.

| proga | stanje | dotiki | stiki | med tekmeci: nos v rep; drugo | z igralcem: igralec v rep tekmeca; tekmec v rep igralca; drugo | brez drugega avta |
|---|---|---:|---:|---|---|---:|
| Spa | prej (main), nova fizika | 10,3 | 6,0 | 3,4: 2,4; 1,0 | 1,4: 0,7; 0,1; 0,6 | 1,1 |
| Spa | brez (veja, lasten profil izklopljen), nova | 99,3 | 50,4 | 38,7: 14,0; 24,7 | 11,1: 3,3; 1,1; 6,7 | 0,6 |
| Spa | veja pred lastnim profilom igralca (različica brezIgr), nova | 48,7 | 25,9 | 13,9: 7,6; 6,3 | 10,4: 4,7; 0,6; 5,1 | 1,6 |
| Spa | potem (veja), nova | 32,4 | 16,9 | 9,9: 5,9; 4,0 | 6,3: 3,1; 0,1; 3,0 | 0,7 |
| Spa | veja, klasična | 16,0 | 8,6 | 5,0: 2,6; 2,4 | 2,9: 2,3; 0,3; 0,3 | 0,7 |
| Spa | main, klasična | 16,0 | 8,6 | 5,0: 2,6; 2,4 | 2,9: 2,3; 0,3; 0,3 | 0,7 |
| Bathurst | prej (main), nova fizika | 7,1 | 3,6 | 2,0: 1,7; 0,3 | 1,6: 1,3; 0,0; 0,3 | 0,0 |
| Bathurst | brez (veja, lasten profil izklopljen), nova | 82,3 | 42,1 | 30,9: 11,3; 19,6 | 10,0: 2,4; 0,7; 6,9 | 1,3 |
| Bathurst | veja pred lastnim profilom igralca (različica brezIgr), nova | 23,6 | 12,0 | 6,1: 3,1; 3,0 | 5,6: 3,4; 0,0; 2,1 | 0,3 |
| Bathurst | potem (veja), nova | 16,3 | 8,1 | 5,3: 3,0; 2,3 | 2,9: 1,9; 0,0; 1,0 | 0,0 |
| Bathurst | veja, klasična | 10,9 | 5,4 | 4,1: 3,0; 1,1 | 1,3: 0,6; 0,0; 0,7 | 0,0 |
| Bathurst | main, klasična | 10,9 | 5,4 | 4,1: 3,0; 1,1 | 1,3: 0,6; 0,0; 0,7 | 0,0 |

**Dotiki na Spa (z lastnim profilom igralca zeleno).** Z dirko testa je dotikov potem 30 pri meji 39,5; brez spremembe jih je 94, prej 10. V povprečju sedmih semen je sprememba dotike na Spa zmanjšala z 99,3 na 32,4 (prej 10,3, klasična 16,0), v meji je 5 od 7 semen (brez 0 od 7, prej 7 od 7). Na Bathurstu se je število zmanjšalo z 82,3 na 16,3, v meji je 7 od 7 semen z dirko testa vred (brez 0 od 7, prej 7 od 7). Zdrsov je na Spa z dirko testa 0 (brez 4), premikajo se vsi avti (brez 12 od 13). Pred lastnim profilom igralca (različica `brezIgr`) je bilo z dirko testa na Spa 48 dotikov, v meji 2 od 7 semen na Spa in 6 od 7 na Bathurstu.

Na Spa je potem 16,9 stikov na seme (brez 50,4, prej 6,0, klasična 8,6): 9,9 med tekmeci, od tega 5,9 nos v rep, in 6,3 z igralcem, od tega 3,1-krat igralec v rep tekmeca in 0,1-krat tekmec v rep igralca. Nos enega avta v repu drugega je 54 % stikov (na Bathurstu 60 %). Igralčev avtopilot zdaj vozi lasten profil svojega avta (`nv1Prof`, kot tekmeci); v orodju je preverjeno v vseh dirkah, da ima lasten profil 13 od 13 avtov (v različici `brezIgr` 12 tekmecev, igralec ne). Pred tem je vozil profil dirke (`this.vprof`): dirka testa nima enotnega polja (`field`) in ni dirka enega modela (`oneMake`), zato je to splošni profil, narejen za oprijem arkadnega modela (9.1; bočni pospešek 18,5 m/s², pojemek 12,5 m/s²). Ta profil od novega modela avta `rally` pri 100 km/h zahteva 1,71-kratnik bočne meje (od dosedanjega modela 0,81), pri zaviranju 1,09-kratnik srednjega pojemka zaustavitve 100–0 km/h (od dosedanjega modela 0,77).

Z igralcem na profilu dirke (različica `brezIgr`) je bilo z dirko testa na Spa 48 dotikov pri meji 39,5, z lastnim profilom jih je 30; stikov z igralcem je bilo na Spa 10,4 na seme, zdaj 6,3. Stikov nos v rep med tekmeci pa je na Spa še vedno 5,9 na seme (pred lastnim profilom igralca 7,6), s klasično fiziko 2,6 in prej 2,4; na Bathurstu 3,0 (pred lastnim profilom igralca 3,1), s klasično 3,0 in prej 1,7. Domneva (ni merjena): sledenje avtu spredaj (`aiFol`, `NVK.aiFolM`, `RB_FOL`) ni prilagojeno daljši zavorni poti novega modela. V dirkah iz 9.3 je pri vzdolžnih stikih med tekmeci z jasnim vrstnim redom zaviral zadnji avto; preizkus zaviranja ne beleži.

**Krog avtopilota na Bathurstu (s prejšnjim merilom rdeče; z novim zeleno, 9.6).** Igralec vozi sam, zato lasten profil tekmecev na ta krog ne vpliva (stanji brez in pred lastnim profilom igralca sta enaki); lasten profil igralca ga spremeni. Stiki z zidom so šteti v obeh krogih, čas zunaj ceste (središče avta zunaj roba ceste) v 2. krogu.

| stanje | 1. krog (s) | 2. krog (s) | stiki z zidom | s zunaj (2. krog) | lasten profil | nova / klasična | v 4 % |
|---|---:|---:|---:|---:|---|---:|---|
| prej (main), nova fizika | 134,317 | 132,625 | 0 | 0,0 | ne | 0,996 | da |
| brez (veja, lasten profil izklopljen), nova | 154,525 | 154,417 | 190 | 0,0 | ne | 1,160 | ne |
| veja pred lastnim profilom igralca (različica brezIgr), nova | 154,525 | 154,417 | 190 | 0,0 | ne | 1,160 | ne |
| potem (veja), nova | 161,758 | 160,392 | 0 | 0,0 | da | 1,204 | ne |
| veja, klasična | 134,833 | 133,158 | 0 | 0,0 | ne | — | — |
| main, klasična | 134,833 | 133,158 | 0 | 0,0 | ne | — | — |

Z dosedanjim modelom (prej) je 2. krog 132,625 s, z 0 stiki z zidom, v 4 % od klasične (0,996). Z novim modelom se je avto na splošnem profilu dirke (pred lastnim profilom igralca) v dveh krogih 190-krat dotaknil zidu, krog je bil 1,160-kratnik klasičnega. Na lastnem profilu (potem) je krog čist, z 0 stiki z zidom, a 1,204-kratnik klasičnega. Lasten profil od novega modela pri 100 km/h zahteva 0,82 bočne meje, približno toliko kot splošni profil od dosedanjega modela (0,81), meja novega modela pa je nižja: bočno pri 100 km/h 1,10 g proti 2,34 g dosedanjega, pri zaustavitvi 100–0 km/h 1,16 g proti 1,65 g. Preverba je bila rdeča že pred obema spremembama. Domneva (ni merjena): tudi najhitrejši čisti krog z oprijemom novega modela ne bi bil v 4 % od klasične fizike; najhitrejšega čistega kroga na Bathurstu nisem iskal. Merilo se lahko spremeni samo z odobritvijo (9.5).

**Robniki (zeleno).** Preverba robnikov je bila pred spremembo rdeča: z novo fiziko so bili tekmeci na robnikih 8,0 % časa privzeto in 5,0 % z `aiKerb` 0, merilo pa je pod 3 %. Na veji je 15,3 % in 0,1 % (pred lastnim profilom igralca 13,2 % in 0,1 %), na main 13,0 % in 0,9 %; s klasično fiziko je povsod 0,6 % in 14,3 %. V dirkah testa so bili tekmeci z novo fiziko na robnikih na Spa 7,3 % časa brez spremembe, 14,2 % potem (pred lastnim profilom igralca 15,1 %) in 12,8 % prej, na Bathurstu 10,3 %, 12,9 % (13,4 %) in 9,6 % (številke iz izpisov zgoraj). Domneva (ni merjena): z dosedanjim profilom so tekmeci v ovinke zapeljali prehitro, zato jih je zanašalo čez robnike in s ceste ne glede na `aiKerb` (9.2: brez spremembe veliko časa zunaj ceste); na lastnem profilu robnike uporabljajo tako, kot jim veli `aiKerb`.

**Povzetek.** Od preverb s tekmeci so bile pred spremembo profila tekmecev rdeče štiri (robniki, dotiki na Spa, dotiki na Bathurstu, krog na Bathurstu), po njej dve (dotiki na Spa in krog na Bathurstu); obe sta bili povezani z igralčevim avtopilotom na profilu dirke. Z lastnim profilom igralca je preverba dotikov na Spa zelena (v meji 5 od 7 semen), krog na Bathurstu pa je čist, a 20 % počasnejši od klasičnega, zato je bila ta preverba s prejšnjim merilom rdeča. K dotikom na Spa prispevajo tudi stiki nos v rep med tekmeci. Merilo kroga je 15. 12. z vašo odobritvijo spremenjeno (9.6).

### 9.5 Ocena in predlogi

**Ocena.** Odobrena sprememba je dosegla namen: tekmeci z novo fiziko na suhem spet vozijo čisto. V osmih različicah dirk je bilo potem 0 odstopov, 0 reševanj in 0 zavrtenj (brez spremembe 33, 653 in 46), vsi tekmeci pridejo v cilj v 8 od 8 različic (brez 1), težavnost deluje pri 12 od 12 kombinacij avta in proge (brez 2; 9.2). Preverbi robnikov in dotikov na Bathurstu v `tests/nova.test.js`, ki sta bili brez spremembe rdeči, sta zdaj zeleni, z lastnim profilom igralca tudi preverba dotikov na Spa (9.4). Druga odobrena sprememba (lasten profil igralčevih pomoči) je odpravila stike igralčevega avtopilota z zidom v `osnova`: 0 → 764 → 579 → 2 (prej → brez → pred lastnim profilom igralca → potem; 9.2). Klasična fizika, dež, mokra cesta, sneg in led so ostali nespremenjeni (razdelka 3 in 10).

Odprti ostajajo trije pojavi:

- **Ocene ekipe ostajajo na profilu dirke** (`this.vprof`), narejenem za oprijem arkadnega modela: iz njega igra računa izgubo časa v boksu pri načrtu postanka in čas kroga za napoved vremena pred prvim krogom. Leteči start od 15. 12. vozi lasten profil igralca (9.6).
- **Prednost čistega igralca je manjša kot prej:** zmaga v 8 od 12 dirk (prej 12); vzrok ni izmerjen (9.2).
- **Stikov nos v rep med tekmeci** je na Spa več kot s klasično fiziko in prej: 5,9 na seme (pred lastnim profilom igralca 7,6), s klasično fiziko 2,6 in prej 2,4; na Bathurstu 3,0 (pred lastnim profilom igralca 3,1), s klasično 3,0 in prej 1,7 (9.4).

**Predlogi.** Prvi predlog (lasten profil igralčevih pomoči) je z vašo odobritvijo 15. 12. narejen (commit f3bee1f); drugih nisem naredil. Vsak predlog, ki spremeni igro (AI, profile ali merilo testa), potrebuje vašo odobritev; meritve z orodjem `tools/nova/v1-tekmeci.js` igre ne spremenijo (različice kode veljajo samo v procesu orodja).

1. **Profil igralčevih pomoči (narejeno).** `Race._prof` z novo fiziko na suhem izračuna lasten profil (`nv1Prof`) tudi za igralčev avto; preskoči samo avto drugega igralca v spletni dirki (`c.net`). Lasten profil uporabljajo avtopilot (pomoč pri vožnji, vožnja po cilju in ob rdeči zastavi), boksni avtopilot in Samodejno zaviranje (`Core.autoBrake`). V letečem startu igralec vozi profil dirke do črte (`_flyColumn`); različica `igr` v orodju mu da lasten profil tudi tam, a je nisem izmeril in je brez vaše odobritve ne uvajam. Profil dirke (`this.vprof`) je nespremenjen, zato so nespremenjeni izguba časa v boksu (`pitLoss`), čas kroga pred prvim krogom (`_lapT`), profil policijskih motoristov (`_motoProf`) in vožnja tekmecev iz sloga (`voznjaIzSloga`). Da igra in orodje dasta enak izid, sem preveril: prejšnja različica `igr` orodja na commitu 32839ff in igra na f3bee1f dasta v preizkusu in krogu (Spa in Bathurst, seme 0) enake vrstice. Spletne dirke, Samodejnega zaviranja posebej in letečega starta nisem preizkusil (12).
2. **Merilo kroga na Bathurstu (narejeno 15. 12., 9.6).** Najhitrejši čisti krog avtopilota z novim modelom je izmerjen (1,147-kratnik klasičnega), zato meja 4 % od klasičnega kroga z novim modelom ni dosegljiva z nobenim čistim profilom; merilo je z vašo odobritvijo spremenjeno.
3. **Sledenje avtu spredaj.** Najprej meritev: orodju bi dodal možnost za vrednosti sledenja (`aiFol`, `NVK.aiFolM`, `RB_FOL`) in v preizkusu beleženje zaviranja pred stikom, nato izmeril stike nos v rep na Spa in Bathurstu. Spremembo AI bi predlagal šele po meritvi.
4. **Avti s krili (FORMULA ORKAN).** Tekmeci formule so z novim profilom počasnejši kot brez njega, čeprav so bili čisti že pri deležu meje nad 1 (9.2). Predlagam meritev dirk formule z višjim `NV1.aiLat` (orodje: `--vozila formula --varianta lat=x`, nekaj vrednosti x) in šele po njej odločitev o deležu za avte s krili.
5. **Prednost čistega igralca.** Nižji `NV1.aiLat` bi tekmece v ovinkih upočasnil. Predlagam meritev vseh šestih avtov in vseh različic z nekaj nižjimi vrednostmi (`--varianta lat=x`); kolikšna naj bo prednost čistega igralca na posamezni težavnosti, odločite vi.
6. **Orodje in odprta vprašanja.** Orodje bi lahko vzdolžni razmik pri stiku računalo iz mesta na progi namesto iz prevožene razdalje; tako bi bilo stikov z nejasnim vrstnim redom manj (9.3). Zakaj pri nekaterih tekmecih polna škoda pomeni odstop, pri drugih pa ne (9.3), nisem raziskal.

### 9.6 Leteči start in merilo kroga na Bathurstu (tretja odobritev, 15. 12.)

**Leteči start.** Do 15. 12. je igralčev avto v koloni letečega starta vozil profil dirke in lastnega dobil šele čez črto. Zdaj ga ima že v koloni (`Race._prof`; iz njega `_flyColumn` izračuna, kje in kako hitro avto začne, in po njem ga avtopilot pripelje do črte). Pred spremembo sem z novim orodjem `tools/nova/v1-leteci.js` na kodi f3bee1f izmeril obe različici: 72 voženj na različico (6 avtov, proge jezero, toskana, spa, bathurst, semena 0, 1, 2), 12 tekmecev, igralec zadnji v koloni 3 s pod črto, avtopilot igre do črte in še 30 s po njej. Surovi podatki: `surovo/leteci-prej-f3bee1f.json.gz`. Po spremembi je igra enaka različici »lasten« (`surovo/leteci-potem.json.gz`, vseh 72 voženj brez razlike v nobenem številu; preverjeno s primerjavo vrstic).

| merilo (vsota ali povprečje vseh voženj) | profil dirke do črte (prej) | lasten profil v koloni (zdaj) |
|---|---|---|
| dotiki igralca v koloni | 0 | 0 |
| dotiki tekmecev v koloni | 0 | 0 |
| hitrost igralca na črti, povprečje (km/h) | 158,3 | 151,7 |
| vožnje, v katerih je igralec črto prevozil več kot 0,05 s po izteku 3 s | 21 (največ 3,24 s) | 0 (največ 3,02 s) |
| največja hitrost igralca nad lastnim profilom v 10 s po črti (km/h) | 16,6 | 16,2 |
| dotiki igralca v 30 s po črti | 29 | 17 |
| dotiki tekmecev v 30 s po črti | 104 | 93 |
| stiki igralca z zidom v 30 s po črti | 2 | 2 |
| stiki tekmecev z zidom v 30 s po črti | 12 | 10 |
| reševanja, zavrtenja in odstopi igralca | 0 | 0 |
| pot igralca v 30 s po črti, povprečje (m) | 1053 | 1053 |

Kolona je v obeh različicah brez dotikov. Z lastnim profilom avto začne bliže črti (povprečno 118 m pod njo namesto 123 m) in počasneje (121 namesto 127 km/h), črto prevozi ob izteku odštevanja in ima v 30 s po njej manj dotikov; prevožena pot v teh 30 s je skoraj enaka. Omejitve: po črti v igri vozi igralec sam, tu pa je vozil avtopilot; ročne vožnje ni bilo. Leteči start v igri nastopi na odprtih cestah, na progah z oznako letečega starta in pri polju, večjem od običajnega; na Jezeru in Toskani sem ga v meritvi vklopil z nastavitvijo dirke (`flying`), s 13 avti. Dirke, preizkusi in krogi iz razdelkov 5 do 9 letečega starta ne uporabljajo, zato jih sprememba ne zadeva in jih nisem ponovil; izpis `tests/nova.test.js` (dotiki, robniki, krog) je po spremembi enak kot na f3bee1f (10.1).

**Merilo kroga na Bathurstu.** Preverba v `tests/nova.test.js` je zahtevala, da je 2. krog avtopilota z novo fiziko v 4 % od kroga s klasično fiziko. Z orodjem `tools/nova/v1-krog-iskanje.js` sem izmeril isti krog (isti avto, semena in dirka kot v testu) na mreži 44 profilov (meja v ovinku 1,0 do 1,6, meja zaviranja 1,0 do 1,6; `surovo/krog-bathurst-iskanje.json.gz`): čistih (brez zidu v obeh krogih, brez časa zunaj ceste v 2. krogu) je 21, najhitrejši čisti krog je 152,8 s, to je 1,147-kratnik klasičnega (133,2 s); profil igre da 160,4 s (1,204-kratnik), čisto. Meja 4 % od klasičnega kroga torej z novim modelom ni dosegljiva z nobenim čistim profilom, ker je oprijem novega modela nižji. Z vašo odobritvijo sem merilo spremenil: krog mora biti čist (brez stika z zidom, tega prej preverba ni štela) in v 4 % od 1,2-kratnika klasičnega kroga. Število 1,2 je moja izbira po izmerjenem razmerju profila igre; širina 4 % je ostala. Novo merilo ste potrdili 16. 12.

### 9.7 ABS pri Nizki pomoči: bočno popuščanje (odobritev 17. 12.)

**Vzrok.** Pri Nizki pomoči avto med polnim zaviranjem s polnim volanom skoraj ni zavijal. Grobi ABS Nizke (`absR` 2,4, `absMin` 0,25) je sprednje kolo pustil daleč čez vršni zdrs, ne glede na to, ali kolo drsi tudi bočno; pri Srednji pomoči od 16. 12. (commit a569f39) kolo, ki drsi tudi bočno, popusti prej. V začasnem poskusu (17. 12.) sprememba hitrosti ABS (`absDn`, `absUp`) in vzdolžnega oprijema (`fx`) zavijanja ni izboljšala; izboljšalo ga je samo bočno popuščanje.

**Sprememba.** V `js/core.js` ima Nizka v `NV1A` zdaj svoje bočno popuščanje: `absY` 2,6 (spredaj), `absYr` 1,4 (zadaj), `absYm` 0,85 (najmanjši prag); Srednja ostaja `absY` 1,4, `absYr` 1,4, `absYm` 1,0. Koda ABS v `Car._nova1` je ista (spremenjen je samo komentar), prav tako Srednja, Visoka, vzdolžni oprijem, klasična fizika in AI. Naravnost je bočni zdrs 0 in so pragovi taki kot prej.

**Meritve.** Ravna ploskev (manever KL na klancu −10 %), 9 avtov (`rally`, `lev`, `pico`, `kaze`, `skorpijon`, `tiger`, `formula`, `titan`, `muscle`), 80, 130 in 160 km/h, 5 ponovitev z začetkom, zamaknjenim za korak 1/120 s, okno 12 s; pomoč podana kot indeks in preverjena. Bočni pospešek je povprečje 0,1 s okoli 0,5 in 1 s po začetku zaviranja, »povprečje« od 0,25 do 1,5 s; pot je razdalja do ustavitve (razmerje povprečij 5 ponovitev za vsak avto in hitrost, nato povprečje); zavrtenje je kot zdrsa karoserije nad 90°. Prej je commit f20e81d, potem ta commit; surovi podatki `surovo/abs-nizka-pred.json.gz` in `surovo/abs-nizka-po.json.gz` (6480 in 6480 voženj). Manevri: ZV polna zavora in poln volan; D30, D50, D70 zavora 30, 50, 70 % in poln volan; ZnV zavora, volan po 0,5 s; VnZ volan, zavora po 0,5 s; KL kot ZV na klancu.

| manever (Nizka) | bočni g pri 0,5 s | pri 1 s | povprečje | smer po 1 s (°) | pot (povprečje; najmanj, največ) | zavrtenja |
|---|---|---|---|---|---|---|
| ZV | 0,92 → 1,28 | 0,93 → 1,28 | 0,92 → 1,24 | 18,4 → 23,9 | +7,1 % (+2,4 rally 130; +14,1 formula 160) | 0 → 0 |
| D30 | 1,64 → 1,67 | 1,45 → 1,45 | 1,48 → 1,50 | 26,8 → 27,0 | +3,4 % (−0,6 formula 130; +6,2 skorpijon 80) | 0 → 0 |
| D50 | 1,44 → 1,56 | 1,25 → 1,42 | 1,28 → 1,41 | 24,8 → 26,7 | +5,6 % (+1,6 titan 160; +14,3 kaze 80) | 0 → 0 |
| D70 | 1,07 → 1,38 | 1,02 → 1,39 | 1,00 → 1,33 | 19,5 → 25,7 | +7,4 % (+0,4 tiger 160; +15,9 titan 130) | 0 → 0 |
| ZnV | 0,05 → 0,05 | 0,96 → 1,26 | 0,62 → 0,83 | 9,1 → 12,3 | +5,4 % (+1,7 rally 130; +8,4 muscle 80) | 0 → 0 |
| VnZ | 1,80 → 1,80 | 0,83 → 1,38 | 1,10 → 1,44 | 20,5 → 24,6 | +9,1 % (+3,0 rally 160; +14,2 skorpijon 130) | 0 → 0 |
| KL | 0,92 → 1,27 | 0,93 → 1,30 | 0,92 → 1,25 | 17,8 → 23,1 | +4,7 % (−1,0 titan 160; +13,2 formula 160) | 0 → 0 |

Pri 130 km/h (ZV, bočni g pri 1 s): rally 0,91 → 1,42, lev 0,79 → 1,42, pico 0,69 → 0,93, kaze 0,65 → 1,00, skorpijon 0,85 → 1,54, tiger 1,27 → 1,80, formula 1,60 → 2,07, titan 0,61 → 0,92, muscle 0,61 → 0,79. Največji kot zdrsa karoserije pri ZV je v povprečju 10,4° → 17,4°. Zavrtenj ni v nobeni vožnji (0 prej, 0 potem). Daljša pot je posledica: kolo z bočnim zdrsom manj zavira, da lahko zavija; največ pri titan 130 pri D70 (+15,9 %).

**Kontrole.** Vožnje, ki se jih sprememba ne sme dotakniti, so prej in potem enake v vseh izmerjenih vrednostih in v zgoščeni vrednosti (SHA-1) položaja, smeri in hitrosti avta po vsakem koraku: naravnost pri Nizki 135/135, Srednja 1080/1080, Visoka 1080/1080, klasična fizika (vse tri stopnje) 3240/3240. Pri Nizki z volanom so se spremenile vse vožnje (945/945).

**Krogi avtopilota (Nizka).** Z orodjem `tools/nova/v1-meritve.js --del krogi --stopnje 0 --proge bathurst,spa,pikes` (sam na progi, stoječi in 5 letečih krogov, profil igre in iskanje najhitrejšega čistega profila; 8 avtov brez `muscle`) sem izmeril prej (f20e81d, meritev iz začasnega poskusa 17. 12. na isti kodi) in potem (ta commit; surovo `surovo/krogi-abs-nizka-pred.json.gz`, `surovo/krogi-abs-nizka-po.json.gz`). Na Bathurstu in Spa se povprečni leteči krog s profilom igre spremeni za −0,46 do 0,00 s; stikov z zidom je 165 → 145 (po avtih: kaze bathurst 1 → 0, skorpijon bathurst 62 → 51, lev spa 12 → 6, pico spa 12 → 0, skorpijon spa 40 → 46, formula spa 2 → 6), reševanj 0 → 0, zavrtenj 0 → 0. Najhitrejši čisti krog je hitrejši v 14 od 16 primerov. Pikes je odprta proga: orodje pričakuje 6 krogov in zapiše, da avto ni končal; vzpon (prvi krog s profilom igre) je brez napak pri 8 od 8 avtov (prej 8), čas vzpona se spremeni za −0,19 do 0,00 s.

**Testi po uvedbi** (17. 12., v repozitoriju): `npm run test:related` 39/39, `tests/nova1-varovalo.test.js` 13/13, `tests/nova1.test.js` 36/36, `tests/nova.test.js` 41/41, `tests/golden.test.js` 546/546, `tests/stamp.test.js` 19/19; pragovi in pričakovane vrednosti nespremenjeni, nobenega `--update`.

**Ni preverjeno.** Vožnja v igri s tipkami in igralnim ploščkom (v meritvah je volan v vsakem koraku postavljen neposredno na poln zasuk, brez rampe tipk), dež, sneg in led (nova fizika tam ne teče; varovala so zelena), dirke s tekmeci pri Nizki (tekmeci vozijo Visoko), drugi avti flote in proge razen Bathurst, Spa in Pikes. Pot je daljša (povprečno +7,1 % pri ZV, največ +15,9 % pri titan 130 km/h pri D70); ali je to v igri moteče, odloči ročni preizkus.

## 10. Testi

**Zadnji zagon (po tretji odobritvi).** Po spremembi letečega starta (9a17689) in merila kroga na Bathurstu (9.6) sem 15. 12. vse teste ponovil: `nova1`, varovalo, golden, `races`, `nova`, `cisterna`, `zrcalni`, `shards`, `oblika-avta` in `stamp` posamič med 20.25 in 20.42; pet brskalniških testov med 20.42 in 20.51; `npm run test:related` enkrat, med 20.51 in 20.56; zmogljivost s klasično fiziko med 20.56 in 21.21. Izidi so v stolpcu »rezultat« spodnje tabele; od zagona na f3bee1f se razlikujeta samo `nova` (41/41, prej 40/41: novo merilo kroga; vse druge vrstice izpisa so enake, tudi števila dotikov, deleži robnikov in čas kroga) in število povezanih testov (39, prej 38: povezan je še `bathurst`). Med zagonom (ob 20.31, med testom `races`) sem v komentarju v `js/core.js` popravil datum odobritve; koda se ni spremenila, `npm run test:related` (z `golden`, `nova1`, varovalom in `nova`) pa je tekel po tem popravku. Po tej spremembi nisem ponovil: starega modela proti `main` (meritev `D-stari`), zmogljivosti z novo fiziko, zagonov na b285196 in `main` ter meritev iz razdelkov 4 do 9; sprememba kode deluje samo v dirki z letečim startom in novo fiziko na suhem, ki je ti zagoni ne vsebujejo, a to je sklep iz kode in ne meritev.

**Zagon pred tem.** Testi so tekli 15. 12. 2026 zvečer (ljubljanski čas) na kodi igre f3bee1f (lasten profil igralca), na kateri so tekle tudi meritve »potem«: `nova1`, varovalo, golden, `races`, `nova`, `cisterna`, `zrcalni`, `shards`, `oblika-avta` in `stamp` posamič med 19.13 in 19.33; pet brskalniških testov med 19.33 in 19.44; `npm run test:related` (`node tests/run.js --related --quiet`) enkrat, med 19.44 in 19.50 (CLAUDE.md predpisuje povezane teste brez ponavljanja); zmogljivost po 19.50 (10.4). Stari model na veji proti `main` sem primerjal s ponovljeno meritvijo `D-stari` (razdelek 3). Pred tem so isti testi tekli popoldne na commitu d1ceff4 (pred lastnim profilom igralca); izidi so bili enaki, razen `nova` (39/41, zdaj 40/41) in povezanih testov (36 od 37, zdaj 37 od 38). Zaporedje popoldanskih zagonov: `nova1`, varovalo, golden, `races`, `nova` in `stamp` med 13.18 in 13.33; meritve (razdelki 4–9) med 13.33 in 13.52; `npm run test:related` (`node tests/run.js --related --quiet`) enkrat, med 13.52 in 13.56 (CLAUDE.md predpisuje povezane teste brez ponavljanja); pet brskalniških testov med 13.59 in 14.08; zmogljivost med 14.08 in 14.34; ponovitve gneče (na veji in na `main`) in `zrcalni` posamič med 14.37 in 14.40, ob 14.40 še `nova` na commitu b285196 (veja brez profila tekmecev); diagnostika Jezera ob 14.53; gneča na Spa v Node ob 15.01 in 17.07; `nova` na `main` ob 15.57; cena koraka do 17.05; `shards`, `oblika-avta` in `cisterna` posamič ob 17.08 (povezani testi izpišejo samo, da je test v redu, posamičen zagon pa tudi število preverb); ob 17.25 še `zrcalni` na commitu b285196 (10.3). Zagoni na b285196 in `main`, diagnostika Jezera, gneča na Spa v Node in cena koraka po spremembi f3bee1f niso ponovljeni (spremenil se je samo profil igralčevega avta z novo fiziko na suhem). Ti zagoni nadomeščajo zagone 14. 12. na commitih eef51f7, 6239e0a in be81757; kjer se izid razlikuje, je prejšnji naveden v tabeli. Noben test ni preskočen ali onemogočen, nobena obstoječa referenca ni posodobljena z `--update` (nova referenca varovala je posneta s kodo `main`, razdelek 3) in nobena meja v preizkusih klasične fizike, dežja, snega in ledu ni spremenjena.

### 10.1 Pregled

| test | kaj preverja | rezultat | opomba |
|---|---|---|---|
| `npm run test:related` (9a17689) | testi, povezani z datotekami, ki se razlikujejo od `main` | **39 testov v Node: 39 v redu** (eden od njih je bil zelen že prej na isti kodi in ga orodje ni ponovilo) | Na f3bee1f (45 testov, povezanih s 95 datotekami): 38 testov v Node, 37 v redu, rdeč samo `nova` (40/41); sedem brskalniških testov ta ukaz tukaj samo našteje (tečejo na GitHubu); pet sem jih pognal posebej (spodaj), `profil` in `smoke` ne; najdaljša sta `golden` (297 s) in `fleet` (156 s). Popoldne na d1ceff4: 36 od 37 (rdeč samo `nova`, 39/41). 14. 12. na eef51f7: 33 od 37 (rdeči še `shards`, `oblika-avta` in `zrcalni`) |
| `shards` | seznam povezanih testov za vsako spremenjeno datoteko | **18/18** | 14. 12. na eef51f7 17/18: pričakovani seznam za `js/core.js` ni imel obeh novih testov, ki ju `tests/run.js` že ima; popravljeno v 6239e0a |
| `oblika-avta` | vsak avto ima od konstruktorja do konca dirke iste ključe v istem vrstnem redu, zato si vsi avti delijo en skriti razred v pogonu JavaScript (ključ, dodan med dirko, je korak avta v gneči podražil približno dvakrat) | **12/12** | 14. 12. na eef51f7 11/12: novi model je stanje udarca trave za vsako kolo med dirko dodal kot novo lastnost; v 6239e0a je na mestih 40–43 polja `nv1.f`. Prstni odtisi dirk z novo fiziko na Jezeru, Spa in Toskani so pred popravkom in po njem enaki |
| `nova1` (nov) | 36 preizkusov novega modela (2.3), med njimi dva za lasten profil tekmecev (9.1): na suhem vsak tekmec vozi profil svojega avta, počasnejši od profila v klasični dirki; v dežju se vrne na profil klasične dirke v istem dežju | **36/36** | vrednosti v 10.2 in razdelkih 5–9 |
| `nova1-varovalo` (nov) | 12 dirk: klasična fizika (suho Jezero, suho Toskana, dež Toskana, zima Jezero, led na progi `envalira`) in nova fizika v vremenu, ki avte zapne na stari model (dež Jezero, rahel dež Toskana, dež Toskana s tovornjakom, zima Jezero, zima z dežjem Toskana, sneg na makadamu proge `gora`, led `envalira`); 13. preizkus: vsak scenarij nove fizike res vozi novo fiziko in noben ni suho poletje | **13/13** | prstni odtis stanja vseh avtov v vsakem koraku je enak referenci, posneti s kodo `main` (razdelek 3) |
| `golden` | 546 scenarijev s klasično fiziko; prstni odtis stanja avtov in odpadlih delov vsakih 10 s proti `tests/golden/sim.json` | **546/546** | 275 s samostojno, 297 s med povezanimi testi; brez `--update` |
| `races` | 390 celih dirk s tekmeci s klasično fiziko (78 prog, na vsaki suho, dež, avto `formula`, avto `lm` in eden od novejših avtov): vsi avti v cilju, izid (vrstni red, časi in končno stanje avtov) enak `tests/golden/races.json` | **390/390** | 805 s; ni med povezanimi testi, pognal sem ga zaradi spremembe `Race._prof` |
| stari model na veji proti `main` | merilno orodje z `--stari` (vsi avti zapeti na stari model) | **47522 števil, 0 razlik** | razdelek 3 |
| `nova` (obstoječi) | 41 preizkusov | **41/41** | devet starih suhih preizkusov je zelenih na starem modelu z nespremenjenimi mejami; zeleni so tudi vsi preizkusi s tekmeci in krog avtopilota na Bathurstu, ta z merilom, spremenjenim 15. 12. z vašo odobritvijo (čist krog in v 4 % od 1,2-kratnika klasičnega; 9.6, 10.2, 10.3) in 16. 12. po dvigu bočnega oprijema (v 4 % od 1,1-kratnika; 7.5: s starim merilom 40/41, z novim 41/41). S prejšnjim merilom kroga (4 % od klasičnega) na f3bee1f 40/41, na d1ceff4 (pred lastnim profilom igralca) 39/41, na b285196 (pred spremembo profila) 37/41, na `main` 33/33 |
| `cisterna` | TITAN CISTERNA | **21/21** | zaviranje v ovinku po modelih (spodaj) |
| `zrcalni` | ZRCALNI VLAK | **22/22** | pred spremembo profila tekmecev 21/22 (14. 12. na eef51f7 in 15. 12. na b285196: pregib enega AI vlaka na progi `bathurst` z novo fiziko 55°); na veji 24° (10.3) |
| brskalniški testi (9a17689; enako na f3bee1f) | `nova` (izbira »Fizika vožnje« v nastavitvah, nova fizika v igri), `padec` (padec čez rob v grapo na Killarneyju, vrnitev na cesto v največ 1,5 s), `repro` (ponovljive dirke s semenom), `cisterna` in `zrcalni` (kamera drži cel sklop oziroma cel vlak) | **30/30, 34/34, 6/6, 16/16, 17/17** | enako kot popoldne na d1ceff4 |
| zmogljivost, klasična fizika (`tests/browser/perf.test.mjs`) | 89 preizkusov proti `tests/golden/perf.json`: klici risanja in oglišča na šestih mestih vsake proge na zaslonu velikosti telefona, gneča (tri proge s 101 oziroma 61 avtom), Spa s 101 avtom od starta, napake strani | **88/89** | enako v zagonih na f3bee1f in 9a17689; rdeča samo gneča na Spa (243 klicev > 238); enako rdeča je na `main` (10.4) |
| zmogljivost, nova fizika (začasna kopija testa) | isto, samo Jezero in Spa s 101 avtom | **3/5** | dve preseganji (10.4); na `main` 5/5 |
| `stamp` | lokalne povezave v `index.html` in `garaza.html` (`node tools/stamp.js --check`) | **918 povezav v redu** | – |

**Ponovljivost izvozov:** vseh 11 izvozov (devet CSV, `primerjava.json`, `primerjava.md`) in štiri datoteke v `docs/nova-v1/brez-profila/` sem 15. 12. ponovno izračunal iz surovih datotek v `docs/nova-v1/surovo/` (ukaza v 13); vsi so bajt za bajtom enaki shranjenim. Tabel v `docs/nova-v1/tekmeci/` orodje `v1-tekmeci` iz surovih datotek ne izračuna, zato sem vse štiri zagone orodja (na veji, na b285196, na veji z različico `brez` in na `main`) 15. 12. med 17.15 in 17.20 ponovil: vse izmerjene vrednosti so enake. Razlikujejo se samo čas zagona in trajanje računanja (polja `datum`, `datumLj` in `trajanjeS`), zato je 19 od 22 tabel bajt za bajtom enakih, v treh (`main-preizkus.csv`, `veja-krog.csv`, `veja-preizkus.csv`) pa se razlikuje samo stolpec `trajanjeS`.

**Cisterna in zrcalni vlak** (3432fd0): preizkus trdega zaviranja v ovinku je ločen po modelih. Klasična fizika in stari model obdržita dosedanje pravilo: prvi pregib se pri zaviranju zapre za več kot 0,05 rad (zrcalni vlak: klasična 14 → 38°, stari model 9 → 14°). Novi model zavira vlečno vozilo po oseh z ABS-om izbrane stopnje pomoči, zato se sklop ne zloži v škarje: pri Nizka pregib ostane ali malo zraste, pri Srednja zraste za več kot 0,02 rad, noben pregib ne zraste za več kot 15° in noben ne doseže omejila (zrcalni vlak: Nizka 3,3 → 3,5°, Srednja 3,2 → 5,5°; cisterna 3 → 5°). Utemeljitev: pri težkih tovornih vozilih in priklopnikih je ABS obvezen (UN R13), njegov namen pa je prav to, da kolesa pri zaviranju ne blokirajo in se sklop ne zloži.

### 10.2 Trinajst prvotnih neuspehov

Ob začetku kontrole kakovosti je bilo v `tests/nova.test.js` rdečih 13 preizkusov: devet s starimi cilji suhe vožnje in štirje s tekmeci. Vsak je preverjen posebej. Noben ni izbrisan; spremenjeno je samo merilo kroga avtopilota na Bathurstu, z vašo odobritvijo 15. 12. (9.6). Devet starih preizkusov z nespremenjenimi mejami zdaj preverja stari model (ta še vedno vozi v dežju, snegu in na ledu), za novi model pa ima `tests/nova1.test.js` nove cilje iz standardov in objavljenih razponov (15). Trije preizkusi s tekmeci (robniki, dotiki na Spa in na Bathurstu) in njihove meje so nespremenjeni. Po odobreni prilagoditvi profila tekmecev (9) sta robniki (10) in dotiki na Bathurstu (12) zeleni, po lastnem profilu igralca tudi dotiki na Spa (11); krog avtopilota na Bathurstu (13) je bil s prejšnjim merilom rdeč in je z novim zelen (9.4, 9.6, 10.3).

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
| 10 | tekmeci na robnikih (`aiKerb`): klasična fizika z 1,2 vsaj 6 % časa, privzeto pod 3 %; nova fizika z 0 pod 3 %, privzeto vsaj 6 % | prava težava: profil hitrosti tekmecev (prilagojen, 9) | nespremenjeno | **zeleno**: klasična 0,6 % → 14,3 %; nova privzeto 15,3 %, z `aiKerb` 0 0,1 % (pred lastnim profilom igralca 13,2 % in 0,1 %; pred spremembo profila 8,0 % in 5,0 %, rdeče) |
| 11 | dirka na progi `spa`: nič NaN, vsi avti se premikajo, dotiki med avti največ 1,5-krat klasična + 20, zdrsi nad 40° največ 6 | prava težava: profil hitrosti tekmecev (prilagojen, 9); in profil igralčevega avtopilota (prilagojen, 9.1); ostaja razpršenost po semenih (9.4) | nespremenjeno | **zeleno**: 30 dotikov (meja 39,5), 0 zdrsov, premika se 13 od 13 avtov; klasična 13 dotikov, 0 zdrsov (pred lastnim profilom igralca 48 dotikov in 1 zdrs, rdeče; pred spremembo profila 94 dotikov, 4 zdrsi, 12 od 13) |
| 12 | isto na progi `bathurst` | prava težava: profil hitrosti tekmecev (prilagojen, 9) | nespremenjeno | **zeleno**: 20 dotikov (meja 29), 0 zdrsov, premika se 13 od 13; klasična 6 dotikov, 0 zdrsov (pred lastnim profilom igralca 24 dotikov; pred spremembo profila 92 dotikov, 4 zdrsi) |
| 13 | leteči krog avtopilota na progi `bathurst` največ 4 % počasnejši od klasične | deloma zastarel: z realnim oprijemom je krog počasnejši že zaradi manjšega oprijema (najboljši čist krog na Jezeru in v Toskani je daljši za 9,5–40,8 %, 6.1); avtopilot z vašo odobritvijo vozi lasten profil avta, s katerim je krog čist, a počasnejši (9.4) | merilo spremenjeno 15. 12. z vašo odobritvijo: čist krog in v 4 % od 1,2-kratnika klasičnega (9.6) | **zeleno z novim merilom** (s prejšnjim rdeče): nova 160,392 s, 0 stikov z zidom, klasična 133,158 s (+20,4 %; test izpiše zaokroženo 160,4 in 133,2 s); pred lastnim profilom igralca 154,417 s, 190 stikov z zidom (+16,0 %) |

### 10.3 Preizkusi s tekmeci in zrcalni vlak

Na veji je v `tests/nova.test.js` po spremembi merila kroga (9.6) zelenih vseh 41 preverb. S prejšnjim merilom je bila na commitu f3bee1f rdeča ena (dobesedno iz izpisa; pred lastnim profilom igralca sta bili rdeči dve, tudi dotiki na Spa z 48 dotiki):

```text
FAIL race bathurst: the autopilot's flying lap alone within 4 % of cs's — nova 160.4 s, cs 133.2 s
```

Ista vrstica z novim merilom (9a17689):

```text
OK   race bathurst: the autopilot's flying lap alone clean (no wall) and within 4 % of 1.2x cs's — nova 160.4 s, 0 walls, cs 133.2 s
```

Izpisi pred spremembo profila tekmecev (b285196: rdeče 4 od 41) in na `main` ter ponovitve s sedmimi semeni so v 9.4. Na kratko:

- **Dotiki na Spa (zdaj zeleno):** v dirki testa 30 dotikov pri meji 39,5 (pred lastnim profilom igralca 48, pred spremembo profila tekmecev 94, na `main` 10, s klasično fiziko 13). S sedmimi semeni je v meji 5 od 7 semen (pred lastnim profilom igralca 2 od 7, pred spremembo profila tekmecev 0 od 7). Stiki nos v rep med tekmeci ostajajo (5,9 na seme; 9.4).
- **Krog avtopilota na Bathurstu (s prejšnjim merilom rdeče, z novim zeleno):** igralec vozi sam. Na splošnem profilu dirke (pred lastnim profilom igralca) se je avto v dveh krogih 190-krat dotaknil zidu; 2. krog je bil 154,417 s (16,0 % počasneje od klasične fizike, 133,158 s). Na lastnem profilu (potem) je krog čist, a 160,392 s (20,4 % počasneje). Z nobenim od obeh profilov krog ni v 4 % od klasične fizike; najhitrejši čisti krog, ki sem ga pozneje našel na mreži profilov, je 1,147-kratnik klasičnega (9.6).

Preverbe in njihove meje so nespremenjene. Preverba dotikov na Spa je z lastnim profilom igralca zelena; za krog na Bathurstu je potrebna odločitev o merilu, kar je zunaj odobrene spremembe (predlogi v 9.5 in 14).

**Zrcalni vlak** (`tests/zrcalni.test.js`; na vsaki od treh prog štirje vlaki, igralec na avtopilotu in trije tekmeci, 120 s, enkrat s klasično in enkrat z novo fiziko) je na veji (f3bee1f) zelen, 22 od 22 preverb. Pred spremembo profila tekmecev je bil rdeč, 14. 12. na eef51f7 in 15. 12. na b285196, obakrat 21 od 22 (izpis na b285196):

```text
FAIL bathurst nova: joint 2 well within its stop (under 50 deg of 57): the second tank never swings out — 55 deg
```

Največji pregib drugega sklepa (največji v štirih vlakih; meja testa je pod 50°, omejilo je pri 57°) in pot najpočasnejšega vlaka v 120 s:

| proga | klasična (veja in b285196) | nova, b285196 (brez spremembe) | nova, d1ceff4 (pred lastnim profilom igralca) | nova, veja (f3bee1f) |
|---|---|---|---|---|
| `bathurst` | 28°; 2868 m | 55°; 2651 m | 25°; 2503 m | 24°; 2527 m |
| `vrsic` | 21°; 2994 m | 17°; 2989 m | 16°; 2658 m | 18°; 2593 m |
| `caracoles` | 39°; 2351 m | 31°; 2175 m | 37°; 2112 m | 39°; 2117 m |

Med b285196 in d1ceff4 se koda igre razlikuje samo po spremembi `Race._prof` (97cba58), zato je pregib na progi `bathurst` zmanjšala ta sprememba. Med d1ceff4 in f3bee1f se koda igre razlikuje samo po lastnem profilu igralca (igralčev vlak vozi avtopilot). Na `caracoles` je pregib z novo fiziko zrasel z 31° na 39°, kar je pod mejo in enako kot s klasično fiziko (39°); vzroka nisem raziskal. Reševanj ni bilo v nobenem zagonu; stikov je bilo z novo fiziko na veji 4, 0 in 2 (`bathurst`, `vrsic`, `caracoles`), na d1ceff4 4, 2 in 0, na b285196 4, 0 in 2 (meja 40). Preverbe in meje so nespremenjene.

### 10.4 Zmogljivost

Test zmogljivosti (`tests/browser/perf.test.mjs`) vedno teče s klasično fiziko. Na končni kodi igre f3bee1f sem ga pognal enkrat (15. 12. zvečer): v redu je 88 od 89 preverb, rdeča je samo gneča na Spa (največ 243 klicev risanja, meja 238). Vse druge meritve veje v tem razdelku (podrobno štetje spodaj, trije zagoni gneče in obe meritvi z novo fiziko) so tekle popoldne na commitu d1ceff4, meritve `main` na commitu 38626f2; z novo fiziko testa na f3bee1f nisem ponovil, zato številke za novo fiziko veljajo za kodo pred lastnim profilom igralca (sprememba f3bee1f premakne igralčev avtopilot z novo fiziko, ne pa koraka fizike). Na d1ceff4 je bilo v redu 88 od 89 preverb: od 84 meritev (proge, tri gneče in Spa s 101 avtom) jih ima 78 enake klice risanja in oglišča kot `tests/golden/perf.json`, pet se jih razlikuje za največ 1 klic risanja in 1 tisoč oglišč (navzgor in navzdol), rdeča je samo gneča na Spa, ki je enako rdeča na `main` (spodaj). Za novo fiziko sem uporabil začasno kopijo testa z `S.phys = 'nova'` (samo v delovni mapi), na Jezeru in na Spa s 101 avtom, enkrat na veji in enkrat na `main`. Meje so iz testa: največ klicev risanja in oglišč (med šestimi vzorci proge oziroma med sekundami gneče) sme biti 1,1-krat referenca + 5 (oziroma + 20 tisoč); za Spa s 101 avtom so meje zapisane v `tests/golden/perf.json`. Čas JS na sliko test samo izpiše (odvisen je od stroja). Proračun iz CLAUDE.md (do ~300 klicev, ~900 tisoč oglišč) velja za netestne proge; Jezero je testna proga in služi kot referenca.

| merilo (povprečje na sliko, v oklepaju največ) | meja | veja, klasična | `main`, nova | veja, nova |
|---|---|---|---|---|
| Jezero: klici risanja | največ 244 | 174 (217) | 182 (227) | 176 (195) |
| Jezero: oglišča | največ 659 tisoč | 448 tisoč (581 tisoč) | 471 tisoč (610 tisoč) | 466 tisoč (**691 tisoč**) |
| Jezero: JS na sliko | – | 0,62 ms | 0,71 ms | 0,87 ms |
| Spa, 101 avto: klici risanja | največ 320 | 230 (286) | 236 (290) | 233 (278) |
| Spa: oglišča | največ 708 tisoč | 503 tisoč (625 tisoč) | 514 tisoč (634 tisoč) | 506 tisoč (610 tisoč) |
| Spa: avtov na korak fizike | največ 72,5 | 68,1 | 68,8 | **77,3** |
| Spa: JS na sliko (razmerje do samega avta, meja 8,36) | – | 2,7 ms (5,18-krat 0,52 ms) | 2,6 ms (5,23-krat 0,5 ms) | 2,2 ms (5,78-krat 0,38 ms) |
| rezultat | – | 88/89 (vse proge) | 5/5 | 3/5 |

**Gneča na Spa (klasična fizika).** Preverba `gneca-spa` (101 avto, meja 238 klicev risanja, referenca 204 (212)) je bila rdeča v vseh šestih zagonih, v treh na veji in v treh na `main`. Zagon da enega od dveh izidov, 220 (258) ali 212 (243) klicev risanja, in oba sta se pojavila na obeh (veja: 258, 258, 243; `main`: 243, 258, 243). Gneči `gneca-nring` (101 avto) in `gneca-killar` (61 avtov) sta bili v vseh šestih zagonih enaki in v mejah. Klasična fizika na veji ni spremenjena (golden 546 od 546, razdelek 3), koda upodabljanja tudi ne, zato to preseganje ni posledica veje; reference nisem posodobil. Zakaj sta izida dva, nisem raziskal (14).

**Jezero, največ oglišč.** Test vzame šest vzorcev ob istih časih dirke; kje na krogu je takrat igralec (avtopilot) in kaj je v kadru, je odvisno od poteka dirke. Diagnostični zagoni (veja dvakrat, z enakim izidom, `main` enkrat; vzorec z največ oglišči):

| | veja, nova (šesti vzorec) | `main`, nova (peti vzorec) |
|---|---|---|
| igralec: mesto na krogu, hitrost | 897 m prvega kroga, 46 km/h | 934 m prvega kroga, 97 km/h |
| tekmeci v 60 m / 120 m | 8 / 20 | 15 / 21 |
| tekmeci v vidnem polju / narisani s polno podrobnostjo | 16 / 5 | 19 / 10 |
| klici risanja / oglišča | 195 / 691 tisoč | 227 / 610 tisoč |
| oglišča glavnega prehoda: igralec / tekmeci / ostalo | 5 / 31 / 559 tisoč | 5 / 47 / 456 tisoč |
| oglišča senčnega prehoda: igralec / tekmeci / ostalo | 3 / 28 / 65 tisoč | 3 / 34 / 67 tisoč |
| največji deli ostalega | en objekt `Mesh` 263 tisoč; pet skupin gledalcev 242 tisoč (74 + 58 + 47 + 39 + 24) | en objekt `Mesh` 243 tisoč; tri skupine gledalcev 160 tisoč (74 + 47 + 39) |
| delci / iskre | 319 / 48 | 73 / 0 |
| tekmeci nad mejo škode / deli, ki so jih izgubili | 0 / 0 | 0 / 0 |

Preseganja ne povzročajo avti: tekmeci imajo na veji v obeh prehodih skupaj 59 tisoč oglišč (na `main` 81 tisoč), vse ostalo pa 624 tisoč (na `main` 523 tisoč). Oba najtežja vzorca sta na istem delu proge, okoli 900 m prvega kroga, kjer so v kadru skupine gledalcev. Avtopilot igralca je z novim modelom počasnejši (10.3) in je na veji ob vseh petih vzorcih po startu za mestom na `main` (34, 307, 547, 748 in 897 m proti 66, 378, 692, 934 in 1171 m). Na ta del proge zato pride šele ob šestem vzorcu, 37 m pred mestom petega vzorca na `main`, in tam je v kadru pet skupin gledalcev namesto treh. Koda upodabljanja ni spremenjena. Največ oglišč (691 tisoč) je pod proračunom telefona iz CLAUDE.md (900 tisoč) in nad referenco Jezera (659 tisoč). Pred spremembo profila tekmecev (14. 12., koda igre enaka kot v b285196) je bilo na Jezeru preseženo največ klicev risanja (271 > 244), ker je bil igralec sredi gruče poškodovanih tekmecev (5 nad mejo škode, skupaj 18 izgubljenih delov); zdaj je tekmecev nad mejo škode 0 in klicev risanja največ 195.

**Spa, avtov na korak fizike.** Plan podrobnosti (`Race._lodPlan`) da polno hitrost korakov avtom blizu igralca, avtom v stiku ali blizu drugega avta in izjemam (v zraku, reševanje, razbit avto, boksi); drugi avti dobijo redke korake. Ločena meritev v Node (Spa, 101 avto, igralec 50. na avtopilotu, stoječi start, prvih 34 s po startu = 4080 korakov) šteje drugače kot brskalniški test, zato so številke nižje kot v testu in je treba primerjati stolpce med seboj:

| Spa, 101 avto, prvih 34 s po startu | `main`, nova | veja, klasična | pred spremembo profila (b285196), nova | veja, nova | veja, stari model (`--stari`) |
|---|---|---|---|---|---|
| tekmeci z lastnim profilom | 0 | 0 | 0 | 100 | 0 |
| avtov na korak fizike (povprečje) | 44,7 | 43,6 | 52,9 | 50,2 | 44,7 |
| s polno hitrostjo korakov (blizu igralca / v stiku ali blizu drugega / izjeme) | 25,8 (13,9 / 10,0 / 0,9) | 24,4 (13,3 / 9,1 / 0,9) | 36,7 (16,9 / 17,9 / 0,9) | 33,1 (15,0 / 16,2 / 0,9) | 25,8 (13,9 / 10,0 / 0,9) |
| z redkimi koraki | 18,9 | 19,3 | 16,2 | 17,1 | 18,9 |
| tekmeci s škodo vsaj 0,45 ob koncu | 0 | 0 | 6 | 1 | 0 |
| povprečna hitrost tekmecev ob koncu | 159 km/h | 148 km/h | 137 km/h | 125 km/h | 159 km/h |

Lasten profil tekmecev je zmanjšal število avtov na korak (52,9 → 50,2) in poškodovanih tekmecev (6 → 1), ni pa ga vrnil na raven `main` (44,7): tekmeci z novo fiziko in lastnim profilom so na Spa počasnejši (ob koncu povprečno 125 km/h proti 159 km/h na `main`) in več jih je v stiku ali blizu drugega avta (16,2 proti 10,0), zato več avtov dobi polno hitrost korakov. Stari model na veji da iste številke kot `main`.

**Cena koraka** (Node; Jezero, KAZE RS in 7 tekmecev, 30 s dirke, dva ogrevalna in pet merjenih zagonov; mikrosekunde, najmanjša vrednost dveh ponovitev):

| µs | `main`, klasična | veja, klasična | `main`, nova | veja, nova | veja, stari model |
|---|---|---|---|---|---|
| korak dirke | 15,4 | 15,4 | 16,3 | 23,5 | 16,9 |
| fizika na avto | 0,79 | 0,78 | 0,93 | 1,70 | 0,92 |
| sam avto brez tekmecev, fizika | 0,77 | 0,78 | 0,90 | 1,69 | 0,92 |

Ponovitvi se razlikujeta za največ 6 %. Novi model je na avto v obeh ponovitvah 1,8- do 1,9-krat dražji od starega (1,69–1,75 µs proti 0,92–0,93 µs): vsako kolo ima svoje sile gume, obremenitev, zdrs in ABS. Korak dirke z osmimi avti je zato približno 7 µs daljši (23,5 proti 16,3 µs na `main`). Klasična fizika je na veji enako hitra kot na `main`.

**Sklep.** S klasično fiziko se veja od referenc razlikuje kvečjemu za 1 klic risanja ali 1 tisoč oglišč; edina rdeča preverba (gneča na Spa) je enako rdeča na `main`. Z novo fiziko sta dve preseganji: največ oglišč na Jezeru (691 tisoč > 659 tisoč; povprečje 466 tisoč je pod mejo, največ pa pod proračunom telefona 900 tisoč iz CLAUDE.md) in avtov na korak fizike na Spa s 101 avtom (77,3 > 72,5; razmerje časa JS do samega avta 5,78 je pod mejo 8,36). Prvo povzroča mesto igralca ob vzorcu (pet skupin gledalcev v kadru), drugo več tekmecev v stiku ali blizu drugega avta, ki jim plan podrobnosti da polno hitrost korakov. Sprememba profila tekmecev je odpravila preseganje klicev risanja na Jezeru (14. 12.: 271 > 244; zdaj največ 195) in zmanjšala število avtov na korak (v brskalniku 78,3 → 77,3, v Node 52,9 → 50,2), ne pa na raven `main`. Korak novega modela je 1,8- do 1,9-krat dražji od starega. Meje testa niso spremenjene in reference niso posodobljene; predlogi so v 14.

## 11. Znane napake in omejitve

1. **Tekmeci in igralčeve pomoči z novo fiziko na suhem (najpomembnejše).** Profil hitrosti tekmecev in igralčevih pomoči je z vašima odobritvama izračunan iz oprijema in zavor novega modela (9): v osmih različicah dirk je 0 odstopov, 0 reševanj in 0 zavrtenj (brez spremembe 33, 653 in 46), število stikov igralčevega avtopilota z zidom v 12 dirkah je 2 (pred lastnim profilom 579), preizkus zrcalnega vlaka je zelen (10.3), preverba dotikov na Spa v `tests/nova.test.js` je zelena. Ostajajo pojavi iz 9.5 in 9.6: leteči start od 15. 12. vozi lasten profil igralca (izmerjeno samo z avtopilotom); krog avtopilota na Bathurstu je (20,5 % počasnejši od klasičnega pri meji 4 %), ker lasten profil avta vozi počasneje, a brez stika z zidom, zato je merilo preverbe z vašo odobritvijo spremenjeno; čisti igralec zmaga v 8 od 12 dirk (prej 12).
2. **Zmogljivost z novo fiziko:** v testu zmogljivosti sta dve preseganji, največ oglišč na Jezeru (691 tisoč pri meji 659 tisoč, zaradi mesta igralca ob vzorcu) in avtov na korak fizike na Spa s 101 avtom (77,3 pri meji 72,5); korak novega modela je na avto 1,8- do 1,9-krat dražji od starega (10.4).
3. **Gneča na Spa v testu zmogljivosti** (klasična fizika) je rdeča na veji in na `main` (243 ali 258 klicev risanja pri meji 238; zagon da enega od dveh izidov). Ni posledica veje; reference nisem posodobil in vzroka za dva izida nisem raziskal (10.4).
4. **Zaviranje na travi** je pri avtih s cestnimi gumami skoraj tako dobro kot na asfaltu (TITAN ima na travi celo nekoliko krajšo pot); pri starem modelu je bila pot na travi še krajša (8). Zato je majhen tudi bočni odmik pri polnem zaviranju s kolesoma ene strani na travi (5.7). Za točno razmerje ni vira, zato je merilo trave v testu ohlapno (10.2, št. 8). Popravek bi spremenil obstoječa razmerja podlag in čaka odobritev.
5. **Pasovi oprijema:** KAZE RS je malo pod pasom športnih avtov, TIGER GT pri 160 km/h in FORMULA ORKAN pri 60 km/h pa malo nad pasom (5.1, 5.9).
6. **ABS in odziv:** zdrs ABS-a pri slick gumah je pod 0,10 (5.9); prenihaj hitrosti zasuka se je pri PICO TURBO (10,7 → 16,1 %) in TITAN (9,9 → 16,0 %) povečal, zasuk je pri teh dveh manj dušen (5.6); delno zaviranje ima 9 % daljšo pot, kar je fizikalno pravilno (zavore ustavljajo še vrteče se mase), a tekmeci zavirajo pogosto delno, zato vpliva nanje (5.2).
7. **Pospešek 0–100 km/h:** VORTEX 4WD, TIGER GT, FORMULA ORKAN in TITAN pospešijo hitreje kot prej (čas −17,5 % do −29,5 %). Kratki časi so posledica moči igre (moč motorja je pomnožena s PWR_MULT 1,75, ki jo uporabljajo tudi klasična fizika, stari model in tekmeci), ne gum (5.3).
8. **Ročna zavora:** merilo umiritve po ročni zavori pri FORMULA ORKAN ni dovolj zanesljivo (5.8). Igralec ročne zavore v igri nima.
9. **Pomoč pri driftu** (7): pri FF avtih in tovornjakih sta Srednja in Visoka v slogu Drseč blizu skupaj (PICO TURBO, `truck`); FORMULA ORKAN se v slogu Drseč pri Nizka dvakrat zavrti pri lovljenju zdrsa; VORTEX 4WD pri Nizka niha; pri Visoka sta FORMULA ORKAN in VORTEX 4WD tik pod 12°; Nizka in Srednja imata ponekod podoben povprečni kot (Nizka bolj niha). Občutek mora potrditi ročna vožnja.
10. **Priklopniki:** z novim modelom se sklop pod ABS-om pri zaviranju v ovinku ne zloži; pri Nizka (manj ABS-a) bi bilo treba z ročno vožnjo preveriti, ali je to dovolj živo (10.1).
11. **Rekordi:** rekordi so ločeni po fiziki (`id@cs`, `id@nova`). Rekordi nove fizike, postavljeni s starim modelom, z novim niso primerljivi; niso izbrisani. Testna stran ima lastne shranjene podatke.
12. **Dokumentacija:** razdelek »Fizika vožnje« v `docs/igra.md` opisuje stari model; ob morebitni združitvi ga je treba posodobiti (ni spremenjen, ker je zunaj obsega).
13. **Enakomernost krogov:** z naključno motnjo volana je pri avtopilotu slabša v 10 od 12 voženj (najbolj TITAN v Toskani, 0,099 → 1,098 s), na tipkah pa boljša v 9 od 12. Pri profilu igre je odklon velik (do 2,455 s z avtopilotom in do 3,300 s na tipkah) zaradi nezgod, ne zaradi avta (6.3).
14. **Števec stikov z zidom** v orodju šteje vsak nov stik: dolg drsljaj ob zidu je en stik, več kratkih dotikov je več stikov (6, 9).
15. **Avtomatsko testiranje ne nadomesti občutka:** meritve so iz simulacije z avtopilotom in s skriptnimi manevri; kako se avto čuti pod prsti (zvezni prehodi, lovljenje zdrsa, zaviranje na meji), mora potrditi ročni preizkus (12).
16. **Bočni oprijem po razredih (7.5):** bočni pospeški so nad izmerjenimi vrednostmi resničnih gum (odobren odmik v prid vodljivosti), vzdolžni oprijem je ostal, zato avto v ovinku drži več, kot zmore zavreti ali pospešiti (pas preverbe: pojemek med 0,63 in 0,88 bočnega oprijema). Z Nizko pomočjo se v ustaljenem ovinku `kaze` in `titan` zasukata bolj kot prej (4,1 → 10,0° in 4,8 → 18,7°). Merilo kroga na Bathurstu v `tests/nova.test.js` je zato spremenjeno (1,2-kratnik → 1,1-kratnik klasičnega, ± 4 %). Meritve iz razdelkov 5 do 9 po tej spremembi niso ponovljene v celoti (ponovljeno je v 7.5 navedeno).

## 12. Ročni preizkus (navodila za primerjavo)

Testna stran: https://physics-test-v1.dirkaska-test.workers.dev (ločen izvor z lastnimi shranjenimi podatki: napredek in nastavitve na glavni strani ostanejo nedotaknjeni). Za primerjavo: https://jurekopac26-beep.github.io/dirkaska-igra/ ali ista testna stran s fiziko Klasična.

1. **Nastavitve:** »Fizika vožnje« → Nova (velja od naslednje dirke). »Slog nove fizike« Običajen, »Pomoč pri driftu« Visoka (privzeto). Upravljanje naj bo pri vseh vožnjah enako (tipke ali krmilnik).
2. **Proga:** na naslovnem zaslonu gumb NEUPORABNO odpre testne proge; izberite Jezero, pozneje Toskano. Suho poletno vreme (v dežju, snegu ali na ledu vozi stari model).
3. **Avti:** po vrsti PICO TURBO, KAZE RS, VORTEX 4WD, TIGER GT, FORMULA ORKAN in TITAN.
4. **Krogi:** vsaj 5 zaporednih letečih krogov z vsakim avtom na vsaki progi; zapišite vsak čas kroga, nato povprečje ter najhitrejši in najpočasnejši krog. Rezultate primerjajte z avtopilotom v 6.1 in 6.2 samo okvirno (avtopilot ni človek).
5. **Na kaj biti pozoren:**
   - oprijem v hitrih in počasnih ovinkih: na meji naj najprej popusti prednja os (podkrmarjenje, 5.4); pri avtih s pogonom zadaj in pri nižji pomoči naj plin v ovinku rep zmerno zasuče (7);
   - zaviranje s 100 km/h in v ovinek: z ABS-om (Visoka, Srednja) naj avto ostane voden; pri Nizka naj kolesa za trenutek blokirajo in avto podaljša pot;
   - pomoč pri driftu: isti ovinek pri Nizka, Srednja in Visoka, v slogu Običajen in Drseč; stopnje naj se jasno razlikujejo, Nizka naj dovoli največ zdrsa, Visoka naj ga ujame;
   - podlage: robnik skoraj kot asfalt, trava in pesek opazno manj oprijema, prehodi brez sunka; zaviranje na travi (znana težava 4);
   - tekmeci v dirki: z novo fiziko na suhem vozijo lasten profil (9); ali vozijo čisto, kako vozijo v gneči in kako blizu sledijo avtu spredaj; avtopilot, Samodejno zaviranje in boksni avtopilot zdaj vozijo lasten profil avta (ali zavirajo pravočasno in ostanejo na cesti); v letečem startu avto od 15. 12. že v koloni vozi lasten profil (9.6): ali kolono ujame brez dotika in kako se pelje čez črto.
6. **Primerjava s Klasično:** iste vožnje s fiziko Klasična (velja od naslednje dirke); pričakovano so z novo fiziko krogi daljši, ker je oprijem bližje resničnemu (5.1, 6.1).
7. **Rekordi** se shranijo ločeno po fiziki; rekordov ne brišite, ker so podlaga za primerjavo.

## 13. Kako ponoviti meritve in teste

Vsi ukazi tečejo v korenu repozitorija na veji `physics-test-v1` (meritve iz razdelkov 4 do 9 na kodi igre f3bee1f, orodja cf00675; leteči start in iskanje kroga iz 9.6 na 9a17689). Meritve »prej« tečejo z istim orodjem na kopiji `main` (commit 38626f2), meritve »brez« (nova fizika brez profila tekmecev iz 9) na kopiji commita b285196, meritve »pred lastnim profilom igralca« pa so tekle na commitu d1ceff4 (shranjene v `surovo/*-d1ceff4.json.gz`; v `v1-tekmeci.js` isto stanje da različica `brezIgr`); kopijo izbere spremenljivka `GAME_ROOT`. Orodje `v1-meritve.js` mora za `--krogiIz` dobiti nestisnjeno datoteko, `v1-tekmeci.js` in `v1-primerjava.js` bereta tudi stisnjene. Z `--vzporedno 4` orodji delo razdelita na štiri hkratne procese (`v1-meritve.js` po avtih) in dele združita v istem vrstnem redu. Spodnji ukazi so tisti, s katerimi so nastale datoteke v `docs/nova-v1/`; razlikujejo se le poti do datotek: za `--krogiIz` sem podal prej shranjeni datoteki A iz `docs/nova-v1/surovo/`, ki se s ponovljenima meritvama A ujemata v vseh izmerjenih vrednostih (razlikuje se samo opis pogojev), izvoze pa sem naredil iz shranjenih surovih datotek.

Meritve igralca in dirk (5–9):

```text
git worktree add ../main-38626f2 38626f2
git worktree add ../brez-b285196 b285196
node tools/nova/v1-meritve.js A-potem.json --oznaka potem --del ravnina,krogi,tipke,drsenje,enakost,flota --vzporedno 4
GAME_ROOT=../main-38626f2 node tools/nova/v1-meritve.js A-prej.json --oznaka prej --del ravnina,krogi,tipke,drsenje,enakost,flota --vzporedno 4
node tools/nova/v1-meritve.js B-potem.json --oznaka potem --del ai,aiVec --krogiIz A-potem.json --vzporedno 4
GAME_ROOT=../brez-b285196 node tools/nova/v1-meritve.js B-brez.json --oznaka brez --del ai,aiVec --krogiIz A-potem.json --vzporedno 4
GAME_ROOT=../main-38626f2 node tools/nova/v1-meritve.js B-prej.json --oznaka prej --del ai,aiVec --krogiIz A-prej.json --vzporedno 4
node tools/nova/v1-meritve.js D-stari.json --oznaka stari --stari --del ravnina,krogi,enakost,ai,aiVec --krogiIz A-prej.json --vzporedno 4
node tools/nova/v1-primerjava.js --prej A-prej.json,B-prej.json --potem A-potem.json,B-potem.json --stari D-stari.json --izhod docs/nova-v1
node tools/nova/v1-primerjava.js --prej B-prej.json --potem B-brez.json --izhod docs/nova-v1/brez-profila
```

Preizkusi s tekmeci (9.3, 9.4; datoteke CSV v `docs/nova-v1/tekmeci/`):

```text
node tools/nova/v1-tekmeci.js skoda,dotiki,preizkus,krog,profil --razlicice vse --krogiIz A-potem.json --semena 0-6 --variante -,brezIgr,brez --vzporedno 4 --json tekmeci-veja.json.gz --csv docs/nova-v1/tekmeci/veja
node tools/nova/v1-tekmeci.js skoda,dotiki --varianta brezIgr --razlicice vse --krogiIz A-potem.json --vzporedno 4 --json tekmeci-brezIgr.json.gz --csv docs/nova-v1/tekmeci/brezIgr
GAME_ROOT=../brez-b285196 node tools/nova/v1-tekmeci.js skoda,dotiki --razlicice vse --krogiIz A-potem.json --vzporedno 4 --json tekmeci-brez.json.gz --csv docs/nova-v1/tekmeci/brez
node tools/nova/v1-tekmeci.js skoda,dotiki --varianta brez --razlicice vse --krogiIz A-potem.json --vzporedno 4 --json tekmeci-brezVar.json.gz
GAME_ROOT=../main-38626f2 node tools/nova/v1-tekmeci.js skoda,dotiki,preizkus,krog --razlicice vse --krogiIz A-prej.json --semena 0-6 --vzporedno 4 --json tekmeci-main.json.gz --csv docs/nova-v1/tekmeci/main
```

Bočni oprijem po razredih (7.5; izhodišče je koda 21d0e81, surove datoteke `docs/nova-v1/surovo/L-*`, `L7-potem.json.gz` in `Z-potem.json.gz`):

```text
git worktree add ../prej-21d0e81 21d0e81
node tools/nova/v1-meritve.js L-potem.json --oznaka potem --del ravnina,krogi,tipke,drsenje,enakost,flota --vzporedno 4
GAME_ROOT=../prej-21d0e81 node tools/nova/v1-meritve.js L-prej.json --oznaka prej --del ravnina,krogi,tipke,drsenje,enakost,flota --vzporedno 4
node tools/nova/v1-meritve.js LB-potem.json --oznaka potem --del ai,aiVec --krogiIz L-potem.json --vzporedno 4
GAME_ROOT=../prej-21d0e81 node tools/nova/v1-meritve.js LB-prej.json --oznaka prej --del ai,aiVec --krogiIz L-prej.json --vzporedno 4
node tools/nova/v1-meritve.js L7-potem.json --oznaka potem --del ravnina,drsenje,flota --vozila pico,kaze,vortex,rally,tiger,formula,titan --stopnje 2,1,0 --slogi 0,1
node tools/nova/v1-meritve.js L-klasicna-flota.json --oznaka prej --del flota --stari
node tools/nova/v1-razredi.js L-prej.json L-potem.json
node tools/nova/v1-polni-volan.js rally,pico,kaze,tiger,formula,titan > L-polni-volan-klasicna-nova.txt
GAME_ROOT=../prej-21d0e81 node tools/nova/v1-polni-volan.js rally,pico,kaze,tiger,formula,titan > L-polni-volan-klasicna-nova-prej.txt
node tools/nova/v1-tekmeci.js skoda,dotiki,preizkus,krog,profil --razlicice vse --krogiIz L-potem.json --semena 0-6 --variante -,brezIgr,brez --vzporedno 4 --json L-tekmeci-potem.json.gz --csv docs/nova-v1/tekmeci/L-potem
GAME_ROOT=../prej-21d0e81 node tools/nova/v1-tekmeci.js skoda,dotiki,preizkus,krog,profil --razlicice vse --krogiIz L-prej.json --semena 0-6 --variante -,brezIgr,brez --vzporedno 4 --json L-tekmeci-prej.json.gz --csv docs/nova-v1/tekmeci/L-prej
```

Leteči start in iskanje kroga na Bathurstu (9.6); različica `dirka` teče samo na kodi f3bee1f (na novejši orodje javi, da zadržanja profila v kodi ni več):

```text
node tools/nova/v1-leteci.js --variante dirka,lasten --json leteci-prej-f3bee1f.json.gz
node tools/nova/v1-leteci.js --json leteci-potem.json.gz
node tools/nova/v1-krog-iskanje.js --json krog-bathurst-iskanje.json
```

Izvoze iz shranjenih surovih datotek (brez novega merjenja) naredita oba ukaza `v1-primerjava.js`, če jima namesto novih datotek podate datoteke iz `docs/nova-v1/surovo/` (npr. `docs/nova-v1/surovo/A-prej.json.gz`); preizkusom s tekmeci lahko za `--krogiIz` podate kar `docs/nova-v1/surovo/A-potem.json.gz` ali `A-prej.json.gz`, orodju `v1-meritve.js` pa datoteko najprej razširite (`gunzip -k`). Surove datoteke hranijo commit, datum, različico Node in pogoje meritve.

Testi (10.1–10.3):

```text
npm run test:related
node tests/nova1.test.js
node tests/nova1-varovalo.test.js
node tests/golden.test.js
node tests/races.test.js
node tests/nova.test.js
node tests/cisterna.test.js
node tests/zrcalni.test.js
node tests/shards.test.js
node tests/oblika-avta.test.js
node tools/stamp.js --check
node tests/browser/nova.test.mjs
node tests/browser/cisterna.test.mjs
node tests/browser/zrcalni.test.mjs
node tests/browser/repro.test.mjs
node tests/browser/padec.test.mjs
(cd ../main-38626f2 && node tests/nova.test.js)
(cd ../brez-b285196 && node tests/nova.test.js)
(cd ../brez-b285196 && node tests/zrcalni.test.js)
```

Zmogljivost (10.4):

```text
node tests/browser/perf.test.mjs
GAME_ROOT=../main-38626f2 PERF_ONLY=gneca node tests/browser/perf.test.mjs
```

Zmogljivost z novo fiziko sem meril z začasno kopijo `tests/browser/perf.test.mjs` zunaj repozitorija, v kateri nastavitve testa (`SHAKE`) dobijo še `phys: 'nova'`, zapis referenc pa je izklopljen; tekla je s `PERF_ONLY=jezero,spa101`, za `main` še z `GAME_ROOT=../main-38626f2`. Diagnostični zagoni Jezera so tekli na kopiji z dodanimi izpisi po vzorcih. Meritvi v Node iz 10.4 (avti na korak na Spa, cena koraka) sem naredil z začasnima skriptama zunaj repozitorija; pogoji so opisani v 10.4. Teh kopij in skript ter dnevnikov testov ni v repozitoriju; številke v 10 so prepisane iz dnevnikov.

Reference (`tests/golden/*.json`) se s kodo veje nikoli ne posodabljajo z `--update`: razlika pomeni spremembo vedenja, ki jo je treba pojasniti. Referenca varovala se posname samo s kodo `main` (3). Kopiji na koncu odstranite z `git worktree remove ../main-38626f2` in `git worktree remove ../brez-b285196`.

## 14. Priporočila za naslednjo fazo

Ničesar od tega nisem naredil. Vsak predlog, ki spremeni igro (AI, profile, fiziko ali merila testov), potrebuje vašo odobritev.

1. **Igralčeve pomoči z novo fiziko na suhem** (najpomembnejše): lasten profil igralčevega avta iz gum in zavor novega modela (`nv1Prof`, kot pri tekmecih), ki bi ga uporabljali avtopilot, boksni avtopilot, Samodejno zaviranje in leteči start; v orodju je to različica `igr` (9.5, predlog 1). Pred odločitvijo bi preizkusil še Samodejno zaviranje in spletno dirko, po spremembi pa ponovno izmeril dirke (9.2, 9.3), preizkuse s tekmeci (9.4) in kroge avtopilota v 6. razdelku.
2. **Merilo dotikov na Spa v `tests/nova.test.js`:** o njem odločiti, ko bosta izmerjena predlog 1 in sledenje avtu spredaj (10.3). Merilo kroga na Bathurstu je spremenjeno 15. 12. (9.6); številko 1,2 velja ponovno preveriti, če se spremeni profil avta (`nv1Prof`).
3. **Tekmeci:** meritve sledenja avtu spredaj (stiki nos v rep na Spa), deleža meje za avte s krili (FORMULA ORKAN) in prednosti čistega igralca (nižji `NV1.aiLat`), dopolnitev orodja pri vzdolžnem razmiku ob stiku; spremembe AI šele po meritvah (9.5, predlogi 3–6).
4. **Zmogljivost:** optimizirati korak novega modela (`Car._nova1`, na avto 1,8- do 1,9-krat dražji od dosedanjega) in nato ponoviti test zmogljivosti z novo fiziko; cilj sta preverbi, ki sta zdaj čez mejo (oglišča na Jezeru, avti na korak fizike na Spa s 101 avtom; 10.4). Gnečo na Spa, ki je v testu zmogljivosti rdeča tudi na `main` in da dva izida, naj pregleda seja, ki skrbi za `main`, ker ni posledica te veje (10.4).
5. **Zaviranje na travi** (odobritev in vir): manjši vzdolžni oprijem ali manjši upor trave pri zaviranju za novi model, s pazljivostjo do obstoječih razmerij podlag (8).
6. **Fino nastavljanje gum:** KAZE RS v pas, TIGER GT in FORMULA ORKAN s podtlakom v pas pri vseh hitrostih; zdrs ABS-a pri slick gumah; prenihaj zasuka pri PICO TURBO in TITAN; zaviranje priklopnikov pri Nizka (5, 10.1).
7. **Enakomernost krogov z motnjo:** preizkus, ki loči razlagi iz 6.3: vožnje z motnjo ponoviti z mrežo iskanja profila, razširjeno tako, da najboljši čisti profil prej ni na njenem robu, na tipkah pa še s pomočjo Srednja.
8. **Pomoč pri driftu:** bolj ločiti Srednja in Visoka pri FF in tovornjakih v slogu Drseč, umiriti FORMULA ORKAN in VORTEX 4WD pri Nizka, Visoka pri FORMULA ORKAN in VORTEX 4WD malo nad 12° (7).
9. **Ročna potrditev občutka** po postopku v 12, z zapisom časov in opažanj za vsak avto.
10. **Rekordi** nove fizike: odločitev, ali stare rekorde nove fizike označiti kot neprimerljive (odobritev; nič se ne briše).
11. **Ob morebitni združitvi** posodobiti razdelek »Fizika vožnje« v `docs/igra.md` in opis v meniju.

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
| pico | jezero | osnova | 46,31 / 46,44 | −0,13 s (−0,3 %) | 64,51 / 62,67 | +1,84 s (+2,9 %) | 4 / 8 | 7/7, 0, 0, 0 |
| pico | toskana | osnova | 45,55 / 45,62 | −0,07 s (−0,2 %) | 60,56 / 60,15 | +0,41 s (+0,7 %) | 5 / 6 | 7/7, 0, 0, 0 |
| kaze | jezero | osnova | 46,04 / 46,34 | −0,30 s (−0,6 %) | 61,75 / 61,63 | +0,12 s (+0,2 %) | 4 / 6 | 7/7, 0, 3, 10 |
| kaze | toskana | osnova | 45,25 / 45,61 | −0,36 s (−0,8 %) | 59,23 / 59,53 | −0,30 s (−0,5 %) | 4 / 5 | 7/7, 0, 0, 0 |
| vortex | jezero | osnova | 45,59 / 46,23 | −0,64 s (−1,4 %) | 57,60 / 60,25 | −2,65 s (−4,4 %) | 2 / 2 | 7/7, 0, 0, 0 |
| vortex | toskana | osnova | 44,47 / 45,35 | −0,88 s (−1,9 %) | 55,01 / 58,08 | −3,07 s (−5,3 %) | 2 / 2 | 7/7, 0, 0, 0 |
| tiger | jezero | osnova | 42,56 / 43,09 | −0,53 s (−1,2 %) | 49,85 / 50,24 | −0,39 s (−0,8 %) | 3 / 3 | 7/7, 0, 0, 0 |
| tiger | toskana | osnova | 42,32 / 42,80 | −0,48 s (−1,1 %) | 49,34 / 49,82 | −0,48 s (−1,0 %) | 3 / 4 | 7/7, 0, 0, 0 |
| formula | jezero | osnova | 40,17 / 40,49 | −0,32 s (−0,8 %) | 44,80 / 45,09 | −0,29 s (−0,6 %) | 3 / 3 | 7/7, 0, 0, 0 |
| formula | toskana | osnova | 40,84 / 41,33 | −0,49 s (−1,2 %) | 44,92 / 45,18 | −0,26 s (−0,6 %) | 3 / 4 | 7/7, 0, 0, 0 |
| titan | jezero | osnova | 56,97 / 57,32 | −0,35 s (−0,6 %) | 70,86 / 71,31 | −0,45 s (−0,6 %) | 4 / 3 | 7/7, 0, 1, 4 |
| titan | toskana | osnova | 56,17 / 56,26 | −0,09 s (−0,2 %) | 69,61 / 70,07 | −0,46 s (−0,7 %) | 5 / 4 | 7/7, 0, 0, 0 |
| pico | jezero | cistIgralec | 42,87 / 45,37 | −2,50 s (−5,5 %) | 61,74 / 61,78 | −0,04 s (−0,1 %) | 1 / 6 | 7/7, 0, 0, 0 |
| pico | toskana | cistIgralec | 41,87 / 44,53 | −2,66 s (−6,0 %) | 59,56 / 59,51 | +0,05 s (+0,1 %) | 1 / 5 | 7/7, 0, 0, 0 |
| kaze | jezero | cistIgralec | 43,46 / 45,61 | −2,15 s (−4,7 %) | 59,89 / 61,24 | −1,35 s (−2,2 %) | 1 / 3 | 7/7, 0, 0, 0 |
| kaze | toskana | cistIgralec | 42,83 / 44,71 | −1,88 s (−4,2 %) | 57,66 / 58,86 | −1,20 s (−2,0 %) | 1 / 2 | 7/7, 0, 0, 0 |
| vortex | jezero | cistIgralec | 42,30 / 45,38 | −3,08 s (−6,8 %) | 55,85 / 59,89 | −4,04 s (−6,7 %) | 1 / 1 | 7/7, 0, 0, 1 |
| vortex | toskana | cistIgralec | 40,98 / 44,41 | −3,43 s (−7,7 %) | 52,99 / 57,91 | −4,92 s (−8,5 %) | 1 / 1 | 7/7, 0, 0, 0 |
| tiger | jezero | cistIgralec | 38,86 / 42,05 | −3,19 s (−7,6 %) | 46,57 / 49,34 | −2,77 s (−5,6 %) | 1 / 1 | 7/7, 0, 0, 0 |
| tiger | toskana | cistIgralec | 38,49 / 42,04 | −3,55 s (−8,4 %) | 47,82 / 49,32 | −1,50 s (−3,0 %) | 1 / 1 | 7/7, 0, 0, 0 |
| formula | jezero | cistIgralec | 35,26 / 39,76 | −4,50 s (−11,3 %) | 40,05 / 44,17 | −4,12 s (−9,3 %) | 1 / 1 | 7/7, 0, 0, 0 |
| formula | toskana | cistIgralec | 36,50 / 40,29 | −3,79 s (−9,4 %) | 40,04 / 44,29 | −4,25 s (−9,6 %) | 1 / 1 | 7/7, 0, 0, 0 |
| titan | jezero | cistIgralec | 51,72 / 56,05 | −4,33 s (−7,7 %) | 66,68 / 70,62 | −3,94 s (−5,6 %) | 1 / 1 | 7/7, 0, 0, 0 |
| titan | toskana | cistIgralec | 50,34 / 54,71 | −4,37 s (−8,0 %) | 64,96 / 68,68 | −3,72 s (−5,4 %) | 1 / 1 | 7/7, 0, 0, 0 |
| pico | jezero | profilVseh | 43,31 / 43,50 | −0,19 s (−0,4 %) | 60,91 / 59,45 | +1,46 s (+2,5 %) | 5 / 8 | 7/7, 0, 0, 0 |
| pico | toskana | profilVseh | 42,45 / 42,43 | +0,02 s (0,0 %) | 59,65 / 57,10 | +2,55 s (+4,5 %) | 4 / 8 | 7/7, 0, 0, 0 |
| kaze | jezero | profilVseh | 44,00 / 43,70 | +0,30 s (+0,7 %) | 58,79 / 58,37 | +0,42 s (+0,7 %) | 8 / 6 | 7/7, 0, 0, 0 |
| kaze | toskana | profilVseh | 42,64 / 42,41 | +0,23 s (+0,5 %) | 56,29 / 56,09 | +0,20 s (+0,4 %) | 6 / 6 | 7/7, 0, 0, 2 |
| vortex | jezero | profilVseh | 43,02 / 43,17 | −0,15 s (−0,3 %) | 55,00 / 57,85 | −2,85 s (−4,9 %) | 3 / 2 | 7/7, 0, 6, 18 |
| vortex | toskana | profilVseh | 42,08 / 42,47 | −0,39 s (−0,9 %) | 52,84 / 56,20 | −3,36 s (−6,0 %) | 3 / 2 | 7/7, 0, 0, 0 |
| tiger | jezero | profilVseh | 38,70 / 39,21 | −0,51 s (−1,3 %) | 47,25 / 47,29 | −0,04 s (−0,1 %) | 3 / 4 | 7/7, 0, 0, 6 |
| tiger | toskana | profilVseh | 39,14 / 39,36 | −0,22 s (−0,6 %) | 47,07 / 46,33 | +0,74 s (+1,6 %) | 4 / 7 | 7/7, 0, 2, 7 |
| formula | jezero | profilVseh | 35,70 / 35,92 | −0,22 s (−0,6 %) | 40,87 / 41,14 | −0,27 s (−0,7 %) | 4 / 5 | 7/7, 0, 0, 0 |
| formula | toskana | profilVseh | 37,57 / 37,89 | −0,32 s (−0,8 %) | 40,56 / 40,82 | −0,26 s (−0,6 %) | 4 / 3 | 7/7, 0, 0, 0 |
| titan | jezero | profilVseh | 52,91 / 52,94 | −0,03 s (−0,1 %) | 68,02 / 68,18 | −0,16 s (−0,2 %) | 6 / 4 | 7/7, 0, 0, 0 |
| titan | toskana | profilVseh | 51,17 / 51,45 | −0,28 s (−0,5 %) | 66,30 / 66,45 | −0,15 s (−0,2 %) | 4 / 4 | 7/7, 0, 0, 0 |
| pico | jezero | lahka | 45,17 / 48,91 | −3,74 s (−7,6 %) | 63,40 / 65,65 | −2,25 s (−3,4 %) | 1 / 2 | 7/7, 0, 0, 0 |
| pico | toskana | lahka | 44,01 / 48,14 | −4,13 s (−8,6 %) | 63,64 / 64,35 | −0,71 s (−1,1 %) | 1 / 4 | 7/7, 0, 0, 0 |
| kaze | jezero | lahka | 45,13 / 48,93 | −3,80 s (−7,8 %) | 60,46 / 64,68 | −4,22 s (−6,5 %) | 1 / 1 | 7/7, 0, 0, 0 |
| kaze | toskana | lahka | 44,24 / 48,20 | −3,96 s (−8,2 %) | 59,21 / 63,08 | −3,87 s (−6,1 %) | 1 / 1 | 7/7, 0, 0, 0 |
| vortex | jezero | lahka | 44,51 / 48,87 | −4,36 s (−8,9 %) | 56,50 / 64,79 | −8,29 s (−12,8 %) | 1 / 1 | 7/7, 0, 0, 0 |
| vortex | toskana | lahka | 43,39 / 48,11 | −4,72 s (−9,8 %) | 53,99 / 62,69 | −8,70 s (−13,9 %) | 1 / 1 | 7/7, 0, 0, 0 |
| tiger | jezero | lahka | 41,53 / 45,51 | −3,98 s (−8,7 %) | 48,74 / 53,66 | −4,92 s (−9,2 %) | 1 / 1 | 7/7, 0, 0, 0 |
| tiger | toskana | lahka | 41,40 / 45,58 | −4,18 s (−9,2 %) | 47,55 / 52,71 | −5,16 s (−9,8 %) | 1 / 1 | 7/7, 0, 0, 0 |
| formula | jezero | lahka | 39,25 / 43,01 | −3,76 s (−8,7 %) | 43,60 / 48,17 | −4,57 s (−9,5 %) | 1 / 1 | 7/7, 0, 0, 0 |
| formula | toskana | lahka | 39,78 / 43,69 | −3,91 s (−8,9 %) | 43,19 / 48,36 | −5,17 s (−10,7 %) | 1 / 1 | 7/7, 0, 0, 0 |
| titan | jezero | lahka | 55,45 / 60,31 | −4,86 s (−8,1 %) | 69,59 / 76,13 | −6,54 s (−8,6 %) | 1 / 1 | 7/7, 0, 0, 0 |
| titan | toskana | lahka | 54,34 / 59,03 | −4,69 s (−7,9 %) | 66,93 / 74,04 | −7,11 s (−9,6 %) | 1 / 1 | 7/7, 0, 0, 0 |
| pico | jezero | tezka | 45,29 / 44,50 | +0,79 s (+1,8 %) | 62,34 / 58,99 | +3,35 s (+5,7 %) | 8 / 8 | 7/7, 0, 0, 0 |
| pico | toskana | tezka | 44,47 / 43,57 | +0,90 s (+2,1 %) | 60,45 / 56,09 | +4,36 s (+7,8 %) | 8 / 8 | 7/7, 0, 0, 0 |
| kaze | jezero | tezka | 45,14 / 44,46 | +0,68 s (+1,5 %) | 60,58 / 59,81 | +0,77 s (+1,3 %) | 7 / 6 | 7/7, 0, 4, 9 |
| kaze | toskana | tezka | 44,56 / 43,51 | +1,05 s (+2,4 %) | 58,00 / 56,08 | +1,92 s (+3,4 %) | 8 / 7 | 7/7, 0, 0, 0 |
| vortex | jezero | tezka | 44,56 / 44,46 | +0,10 s (+0,2 %) | 58,39 / 59,41 | −1,02 s (−1,7 %) | 6 / 4 | 7/7, 0, 6, 34 |
| vortex | toskana | tezka | 44,49 / 43,68 | +0,81 s (+1,9 %) | 54,94 / 56,07 | −1,13 s (−2,0 %) | 7 / 4 | 7/7, 0, 0, 0 |
| tiger | jezero | tezka | 41,85 / 40,89 | +0,96 s (+2,3 %) | 48,73 / 48,16 | +0,57 s (+1,2 %) | 8 / 6 | 7/7, 0, 0, 0 |
| tiger | toskana | tezka | 41,80 / 40,92 | +0,88 s (+2,2 %) | 48,11 / 46,96 | +1,15 s (+2,4 %) | 8 / 8 | 7/7, 0, 0, 0 |
| formula | jezero | tezka | 39,51 / 38,55 | +0,96 s (+2,5 %) | 43,82 / 42,67 | +1,15 s (+2,7 %) | 8 / 8 | 7/7, 0, 0, 0 |
| formula | toskana | tezka | 40,21 / 39,25 | +0,96 s (+2,4 %) | 43,59 / 42,56 | +1,03 s (+2,4 %) | 8 / 8 | 7/7, 0, 0, 0 |
| titan | jezero | tezka | 55,47 / 54,83 | +0,64 s (+1,2 %) | 69,68 / 68,98 | +0,70 s (+1,0 %) | 6 / 7 | 7/7, 0, 0, 6 |
| titan | toskana | tezka | 54,38 / 53,51 | +0,87 s (+1,6 %) | 67,01 / 66,72 | +0,29 s (+0,4 %) | 7 / 5 | 7/7, 0, 0, 0 |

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

Primerjani deli: ravnina, enakost, krogi, ai. Primerjanih števil: 47522, razlik: 0 – stari model na veji da iste številke kot `main`.
