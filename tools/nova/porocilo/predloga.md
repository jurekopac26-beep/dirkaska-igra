# Fizika Test V1 – tehnično poročilo: nova fizika na suhi cesti

Veja `physics-test-v1` (narejena iz `main` {{j.meta.prej[0].commit}}), 14.–15. 12. 2026. **Nič ni združeno v `main` in nič ni v produkciji; vse čaka na vašo odobritev.**

- **Testna stran (igralna):** https://physics-test-v1.dirkaska-test.workers.dev (objavljena 16. 12. s kodo f1b29d3 v račun biketraveler; na starem naslovu https://physics-test-v1.rra-test.workers.dev ostaja stara koda cca8fb3, ker do tistega računa Cloudflare nimam dostopa) – ločen izvor z lastnimi shranjenimi podatki; napredek in nastavitve na glavni strani ostanejo nedotaknjeni.
- **Za primerjavo (izvirna igra):** https://jurekopac26-beep.github.io/dirkaska-igra/
- **Vklop nove fizike:** Nastavitve → »Fizika vožnje« → **Nova** (velja od naslednje dirke; nova namestitev začne v načinu Klasična). Nato po želji »Slog nove fizike« (Običajen / Drseč) in »Pomoč pri driftu« (Nizka / Srednja / Visoka; privzeta je Visoka).

Novi model (`Car._nova1`) vozi samo na suhi poletni cesti. Ko avto prvič naleti na dež, mokro cesto, sneg ali led, do konca dirke vozi po dosedanjem modelu `Car._nova` (vsaka dirka naredi nove avte). Zato so dež, sneg, led in klasična fizika (`Car.stepCS`) do bita enaki kot na `main` (razdelek 3). Edina sprememba kode igre zunaj fizike avta je z vašo odobritvijo narejen lasten profil hitrosti tekmecev z novo fiziko na suhem (`Race._prof`, razdelek 9): vožnja AI je ista, v dežju, snegu, na ledu in s klasično fiziko pa tekmeci vozijo profil dirke kot na `main`.

**Prej** pomeni `main` {{j.meta.prej[0].commit}} (dosedanji model nova, `Car._nova`), **potem** pa commit {{j.meta.potem[0].commit}} na veji (novi model `Car._nova1` in z vašo odobritvijo lasten profil hitrosti tekmecev z novo fiziko na suhem, razdelek 9). **Brez** je commit {{RAW('B-brez').commit}} na veji: novi model, tekmeci pa še na profilu dirke (stanje pred odobreno spremembo); z njim sem ponovil samo dirke s tekmeci (razdelek 9, izvozi v `brez-profila/`). Vse meritve prej in potem sem 15. 12. ponovil. Meritve surovih datotek A (ravna ploskev, krogi, tipke, drsenje, enakost in flota; v nobeni ni dirke s tekmeci) so na {{j.meta.potem[0].commit}} števka za števko enake kot na commitu 3432fd0, na katerem sem jih prvič izmeril 14. 12. (vseh 99 467 števil; razlikuje se samo besedilo, ki opisuje pogoje dirk s tekmeci), meritve prej pa enake kot 14. 12. (101 030 števil). Commiti med 3432fd0 in {{j.meta.potem[0].commit}} vožnje igralca ne spremenijo: 8e0a424, eef51f7, b285196, 9816083, 2db090d in {{j.meta.potem[0].commit}} so orodja, izvozi, poročilo in opis preizkusa, 6239e0a je samo preselil stanje udarca trave v polje `nv1.f` (enaki prstni odtisi stanja vsako sekundo dirke na Jezeru, Spa in Toskani pred njim in po njem), be81757 je popravil oznako ene skupine meritev, 97cba58 pa je naredil odobreni profil tekmecev. Vse izmerjene številke vožnje v tem poročilu so vstavljene neposredno iz `docs/nova-v1/primerjava.json` (ta je izračunan iz surovih datotek merilnega orodja) ali prebrane iz kode igre; številke testov in zmogljivosti so prepisane iz izpisov testov. Merjeno z Node {{j.meta.prej[0].node}}, korak simulacije {{j.meta.prej[0].pogoji.korak}}. **Nobena številka ni ocenjena ali izmišljena; izračuni iz kode so označeni kot izračun, česar nisem mogel izmeriti, pa je naštet v razdelku 4.4.**

### Izvozi (`docs/nova-v1/`)

| datoteka | vsebina | vrstic podatkov |
|---|---|---|
| `meritve.csv` | 50 meritev na ravni ploskvi za šest avtov: prej, potem, razlika, sprememba v %, cilj in ocena (kjer cilj obstaja), opomba | {{CSVN('meritve.csv')}} |
| `krogi.csv` | vsak posamezni krog (stoječi in leteči) vseh voženj sam na progi: obe progi, obe različici, oba voznika; poleg štirih povzetih voženj še vožnja »najboljši čist leteči« (najhitrejša vožnja, čista samo v letečih krogih) | {{CSVN('krogi.csv')}} |
| `krogi-povzetek.csv` | povprečje, najhitrejši, najpočasnejši krog, odklon in razpon 5 letečih krogov, prej in potem, razlika | {{CSVN('krogi-povzetek.csv')}} |
| `dirke.csv` | vsak avto v vsaki dirki s tekmeci (8 različic dirke × 6 avtov × 2 progi × prej/potem × 8 avtov na progi); potem tekmeci na lastnem profilu hitrosti (razdelek 9) | {{CSVN('dirke.csv')}} |
| `dirke-povzetek.csv` | igralec proti AI za vsako dirko, s škodo igralca in številom tekmecev na lastnem profilu | {{CSVN('dirke-povzetek.csv')}} |
| `drsenje.csv` | vsak manever pomoči pri driftu (oba sloga, vse tri stopnje) | {{CSVN('drsenje.csv')}} |
| `drsenje-povzetek.csv` | povzetek po avtu, slogu in stopnji | {{CSVN('drsenje-povzetek.csv')}} |
| `podlage.csv` | asfalt, robnik, trava, pesek: bočni pospešek, delež asfalta, zavorna pot, pospešek | {{CSVN('podlage.csv')}} |
| `flota.csv` | vsi avti, ki jih igralec lahko izbere | {{CSVN('flota.csv')}} |
| `primerjava.json` | vse zgornje tabele v enem dokumentu, z glavami meritev (commit, čas, pogoji) | – |
| `primerjava.md` | iste tabele v obliki za branje | – |
| `brez-profila/dirke.csv` | iste dirke s tekmeci, prej proti **brez** (b285196: novi model, tekmeci še na profilu dirke) | {{CSVN('brez-profila/dirke.csv')}} |
| `brez-profila/dirke-povzetek.csv` | igralec proti AI za vsako dirko, prej proti brez | {{CSVN('brez-profila/dirke-povzetek.csv')}} |
| `brez-profila/primerjava.json`, `brez-profila/primerjava.md` | primerjava prej / brez (samo dirke s tekmeci) v obeh oblikah | – |
| `tekmeci/*.csv` | 22 tabel orodja za tekmece (`v1-tekmeci.js`, razdelek 9): `*-skoda.csv` in `*-dotiki.csv` (`main`, `brez`, `veja`) škoda in dotiki v dirkah s tekmeci; `*-preizkus.csv` in `*-krog.csv` (`main`, `veja`) preverbe preizkusov s tekmeci in krog avtopilota iz `tests/nova.test.js`; `veja-profil.csv` profili hitrosti tekmecev; vsaka tabela s svojim `-povzetek.csv` | {{['brez-dotiki', 'brez-skoda', 'main-dotiki', 'main-krog', 'main-preizkus', 'main-skoda', 'veja-dotiki', 'veja-krog', 'veja-preizkus', 'veja-profil', 'veja-skoda'].reduce((a, n) => a + CSVN('tekmeci/' + n + '.csv') + CSVN('tekmeci/' + n + '-povzetek.csv'), 0)}} |
| `surovo/*.json.gz` | surovi izpisi merilnega orodja (`v1-meritve.js`) in orodja za tekmece (`v1-tekmeci.js`), iz katerih je vse zgoraj izračunano | – |

| surova datoteka | različica | commit | začetek (UTC) | trajanje | deli |
|---|---|---|---|---|---|
| `A-prej.json.gz` | prej | {{RAW('A-prej').commit}} | {{RAW('A-prej').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('A-prej').trajanjeS, 0)}} s | {{RAW('A-prej').deli.join(', ')}} |
| `A-potem.json.gz` | potem | {{RAW('A-potem').commit}} | {{RAW('A-potem').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('A-potem').trajanjeS, 0)}} s | {{RAW('A-potem').deli.join(', ')}} |
| `B-prej.json.gz` | prej | {{RAW('B-prej').commit}} | {{RAW('B-prej').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('B-prej').trajanjeS, 0)}} s | {{RAW('B-prej').deli.join(', ')}} |
| `B-potem.json.gz` | potem | {{RAW('B-potem').commit}} | {{RAW('B-potem').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('B-potem').trajanjeS, 0)}} s | {{RAW('B-potem').deli.join(', ')}} |
| `D-stari.json.gz` | stari model na veji (`--stari`) | {{RAW('D-stari').commit}} | {{RAW('D-stari').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('D-stari').trajanjeS, 0)}} s | {{RAW('D-stari').deli.join(', ')}} |
| `B-brez.json.gz` | brez: novi model, tekmeci na profilu dirke | {{RAW('B-brez').commit}} | {{RAW('B-brez').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('B-brez').trajanjeS, 0)}} s | {{RAW('B-brez').deli.join(', ')}} |
| `tekmeci-main.json.gz` | prej (orodje za tekmece) | {{RAW('tekmeci-main').commit.slice(0, 7)}} | {{RAW('tekmeci-main').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('tekmeci-main').trajanjeS, 0)}} s | {{RAW('tekmeci-main').deli.join(', ')}} |
| `tekmeci-brez.json.gz` | brez (orodje za tekmece) | {{RAW('tekmeci-brez').commit.slice(0, 7)}} | {{RAW('tekmeci-brez').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('tekmeci-brez').trajanjeS, 0)}} s | {{RAW('tekmeci-brez').deli.join(', ')}} |
| `tekmeci-brezVar.json.gz` | potem z urejanjem `brez` v orodju (blok profila tekmecev izklopljen) | {{RAW('tekmeci-brezVar').commit.slice(0, 7)}} | {{RAW('tekmeci-brezVar').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('tekmeci-brezVar').trajanjeS, 0)}} s | {{RAW('tekmeci-brezVar').deli.join(', ')}} |
| `tekmeci-veja.json.gz` | potem (orodje za tekmece; preverbe preizkusov in krog tudi z različicama `brezIgr` in `brez`) | {{RAW('tekmeci-veja').commit.slice(0, 7)}} | {{RAW('tekmeci-veja').datum.slice(0, 19).replace('T', ' ')}} | {{f(RAW('tekmeci-veja').trajanjeS, 0)}} s | {{RAW('tekmeci-veja').deli.join(', ')}} |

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
- **Bočni pospešek** pri 100 km/h: prej {{R('bocni100', 'prej')}} g (oprijem arkadnega modela), potem {{R('bocni100')}} g. Od 18 vrednosti (6 avtov × 60, 100, 160 km/h) jih je {{j.meritve.filter(m => /^bocni\d/.test(m.kljuc) && m.ocena === 'v cilju').length}} v cilju (pas razreda; za FORMULA ORKAN pri 100 in 160 km/h ≥ 1,6 g, ker ima podtlak), {{j.meritve.filter(m => /^bocni\d/.test(m.kljuc) && m.ocena === 'bližje cilju').length}} pa je cilju bližje kot prej: KAZE RS je malo pod pasom ({{rng(['bocni60', 'bocni100', 'bocni160'].map(k => N('kaze', k)), 3)}} g, cilj 1,05–1,20), TIGER GT pri 160 km/h ({{V('tiger', 'bocni160', 'potem', 3)}} g) in FORMULA ORKAN pri 60 km/h ({{V('formula', 'bocni60', 'potem', 3)}} g) pa malo nad njim (oba imata podtlak, pas pa velja za oprijem brez njega; FORMULA ORKAN ima poleg tega `mu` na vrhu razpona svojega razreda).
- **Zaviranje 100–0 km/h:** prej {{R('zavora100', 'prej', 1)}} m (srednji pojemek {{R('zavora100G', 'prej')}} g), potem {{R('zavora100', 'potem', 1)}} m ({{R('zavora100G')}} g) – v objavljenih razponih za razrede (test `nova1`). ABS drži zdrs sprednjih koles na {{R('absZdrs', 'potem', 3)}} (cilj 0,10–0,15: štirje avti v cilju, avta s slick gumami malo pod njim) in utripa s {{R('absHz', 'potem', 1)}} Hz.
- **Ravnotežje:** prej je vsak avto na meji rahlo prekrmaril (gradient podkrmarjenja {{R('podkrmGrad', 'prej')}} °/g) in drsel s karoserijo {{R('bocniKot', 'prej', 1)}}° počez; potem vsi podkrmarijo ({{R('podkrmGrad')}} °/g; največ tovornjak, najmanj formula), bočni kot karoserije na meji je {{R('bocniKot', 'potem', 1)}}°. Zavora 60 % v ovinku pri 100 km/h je prej vrgla rep ven za {{R('zavoraRep', 'prej', 1, ['pico', 'kaze', 'vortex', 'tiger'])}}° (cestni, športna in GT), potem {{R('zavoraRep', 'potem', 2)}}°. Sinus z zadržkom (pravilo za ESC): zasuk 1,75 s po koncu je {{f(Math.max(...SIX.map(v => N(v, 'sinus175', 'prej')).concat(SIX.map(v => N(v, 'sinus175', 'potem')))), 0)}} % vrha pri vseh avtih, prej in potem.
- **Pomoč pri driftu:** prej so bile tri stopnje v slogu Drseč skoraj enake (KAZE RS, poln plin v ovinku pri 70 km/h: rep ven {{DR3('kaze', 'drsec', 'plin70Rep', 'prej')}}° za Nizka / Srednja / Visoka); potem {{DR3('kaze', 'drsec', 'plin70Rep')}}°. V slogu Običajen: prej {{DR3('kaze', 'obicajen', 'plin70Rep', 'prej')}}°, potem {{DR3('kaze', 'obicajen', 'plin70Rep')}}°. Lovljenje zdrsa (20–60°, 70–150 km/h, brez pedala, s plinom ali z zavoro): neujetih prej {{j.drsenjePovzetek.reduce((a, x) => a + (+x.prej.ujetoDelez.split('/')[1]) - (+x.prej.ujetoDelez.split('/')[0]), 0)}} od {{j.drsenjePovzetek.reduce((a, x) => a + (+x.prej.ujetoDelez.split('/')[1]), 0)}}, potem {{j.drsenjePovzetek.reduce((a, x) => a + (+x.potem.ujetoDelez.split('/')[1]) - (+x.potem.ujetoDelez.split('/')[0]), 0)}}; zavrtenj prej {{DRS().filter(r => r.razlicica === 'prej' && r.manever === 'ujetje' && r.zavrtel === '1').length}}, potem {{DRS().filter(r => r.razlicica === 'potem' && r.manever === 'ujetje' && r.zavrtel === '1').length}} (FORMULA ORKAN, Drseč, Nizka, vstop z zavoro). Razdelek 7.
- **Krogi** (sam na progi, avtopilot igre, stoječi krog in 5 letečih): s profilom hitrosti igre je novi model počasnejši za {{KRng('profil igre')}} % in čist v letečih krogih (brez reševanja, zidu, zavrtenja ali izleta z vsemi štirimi kolesi) v {{KC('profil igre')}} od 12 voženj (prej {{KC('profil igre', 'prej')}}); z najboljšim čistim profilom (iskanje po mreži profilov) je počasnejši za {{KRng('najboljši čist profil')}} % in čist v {{KC('najboljši čist profil')}} od 12 (prej {{KC('najboljši čist profil', 'prej')}}). Standardni odklon letečih krogov z najboljšim čistim profilom je {{KN('najboljši čist profil')}} s (prej {{KN('najboljši čist profil', 'prej')}} s): avtopilot je determinističen, razpršenost da šele naključna motnja volana (razdelek 6). Počasnejši krogi so pričakovani, ker je oprijem padel z {{R('bocni100', 'prej', 1)}} g na {{R('bocni100', 'potem', 1)}} g.
- **AI tekmeci (profil hitrosti spremenjen z vašo odobritvijo, razdelek 9):** profil hitrosti dirke (`Race._prof`) je narejen za arkadni oprijem in od novega modela zahteva {{PRR()}}× oprijema, ki ga avto pri 100 km/h ima. Brez spremembe so tekmeci z novim modelom v osmih različicah dirk (po 12 dirk) {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi', 'brez'), 0), 0)}}-krat odstopili, igra jih je {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve', 'brez'), 0), 0)}}-krat reševala, zavrteli so se {{f(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel', 'brez'), 0), 0)}}-krat in zid zadeli {{f(VARS.reduce((s, va) => s + DSum(va, 'aiZid', 'brez'), 0), 0)}}-krat. Zdaj z novo fiziko na suhem vsak tekmec vozi lasten profil, izračunan iz gum in zavor svojega avta (`nv1Prof`); vožnja AI (`aiControl`) je ista, v dežju, snegu, na ledu in s klasično fiziko pa tekmeci vozijo profil dirke kot na `main`. Potem je v osmih različicah {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi'), 0), 0)}} odstopov, {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve'), 0), 0)}} reševanj, {{ZAV(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel'), 0))}} in {{f(VARS.reduce((s, va) => s + DSum(va, 'aiZid'), 0), 0)}} stikov z zidom (prej {{['aiOdstopi', 'aiResitve', 'aiZavrtel', 'aiZid'].map(fld => f(VARS.reduce((s, va) => s + DSum(va, fld, 'prej'), 0), 0)).join(', ')}}); vsi tekmeci pridejo v cilj v {{VARS.filter(va => DSum(va, 'aiKoncalo') === DSum(va, 'tekmecev')).length}} od 8 različic (brez {{VARS.filter(va => DSum(va, 'aiKoncalo', 'brez') === DSum(va, 'tekmecev', 'brez')).length}}); vrstni red težavnosti (lahka počasnejša od srednje, srednja počasnejša od težke) drži pri {{TEZ()}} od 12 kombinacij avta in proge (prej {{TEZ('prej')}}, brez {{TEZ('brez')}}). V osnovni dirki (srednja težavnost, igralec starta zadnji; prej → brez → potem): stikov tekmecev z zidom {{S3('osnova', 'aiZid')}}, dotikov med avti {{S3('osnova', 'aiTrkiAvti')}}, povprečna škoda tekmecev {{['main', 'brez', 'veja'].map(n => f(TS(n).skoda.tekmeci.povprecjePct)).join(' → ')}} % (potem {{f(TS('veja').skoda.tekmeci.pripisPct.igralec)}} odstotne točke od igralca). Igralec z lastnim najboljšim čistim profilom ima povprečni leteči krog hitrejši od povprečja tekmecev v {{DAll('cistIgralec').filter(x => x.razlikaIgralecAiPct < 0).length}} od 12 dirk ({{DRng('cistIgralec')}} %; prej v {{DAll('cistIgralec', 'prej').filter(x => x.razlikaIgralecAiPct < 0).length}}, {{DRng('cistIgralec', 'razlikaIgralecAiPct', 'prej')}} %) in zmaga v {{DAll('cistIgralec').filter(x => x.igralecMesto === 1).length}} od 12 (prej {{DAll('cistIgralec', 'prej').filter(x => x.igralecMesto === 1).length}}; start z zadnjega mesta, 5 krogov). **Igralčeve pomoči (druga odobritev, 15. 12.):** tudi igralčev avtopilot, Samodejno zaviranje in boksni avtopilot z novo fiziko na suhem vozijo lasten profil avta; stikov igralčevega avtopilota z zidom v osnovni dirki (prej → brez → pred lastnim profilom igralca → potem): {{S4('osnova', 'igralecZid')}}. **Odprto (9.5):** leteči start ostaja na profilu dirke (zanj nisem imel odobritve); krog avtopilota na Bathurstu je čist, a za merilo testa prepočasen; stikov nos v rep med tekmeci je na Spa več kot prej. O tem odločate vi.
- **Bočni oprijem po razredih gum (16. 12., odobrena možnost B; razdelek 7.5):** bočni oprijem vseh razredov je dvignjen za isto razmerje (× 1,6 / 1,12; avto `rally` pri 100 km/h 1,12 → 1,63 g, polmer s polnim volanom 71 → 49 m), vzdolžni oprijem, zavorne poti in pospeški so enaki kot prej. Številke iz razdelkov 5 do 9 so izpred te spremembe; nove so v 7.5. Krog avtopilota na Bathurstu je zato hitrejši (razmerje do klasične fizike 1,204 → 1,106); merilo te preverbe v `tests/nova.test.js` je z vašo odobritvijo spremenjeno z 1,2-kratnika ± 4 % na 1,1-kratnik ± 4 %. Po tem `nova` 41/41 in `npm run test:related` 39 od 39.
- **Testi po tretji odobritvi (15. 12. med 20.25 in 21.21, koda igre 9a17689 z lastnim profilom igralca v letečem startu in novo merilo kroga; razdelek 10):** vsi zeleni razen znane gneče na Spa pri zmogljivosti: `nova1` 36/36; varovalo 13/13; golden 546/546; `races` v redu; `nova.test.js` 41/41 (krog na Bathurstu {{f(KI().povzetek.igra.krog2, 1)}} s brez stika z zidom, s klasično fiziko {{f(KI().cs.krog2, 1)}} s; vse druge vrstice izpisa enake kot na f3bee1f); `cisterna` 21/21; `zrcalni` 22/22; `shards` 18/18; `oblika-avta` 12/12; `npm run test:related` 39 od 39 testov v Node; pet brskalniških testov zelenih; zmogljivost s klasično fiziko 88 od 89 (preseže samo gneča na Spa: največ 243 klicev risanja na sliko pri meji 238, enako kot na f3bee1f in na `main`). Stari model proti `main` in zmogljivost z novo fiziko po tej spremembi nista ponovljena (9.6, 10).
- **Testi pred tem (15. 12., koda igre f3bee1f; razdelek 10):** `nova1` 36/36; varovalo 13/13 (klasična fizika, dež, sneg, led); golden 546/546 scenarijev s klasično fiziko enakih; stari model na veji proti `main`: {{j.stari.primerjanihStevil}} primerjanih števil, {{j.stari.razlik}} razlik; `npm run test:related`: zelenih 37 od 38 testov v Node (rdeč samo `nova.test.js`); pet brskalniških testov zelenih; `zrcalni` 22/22. V `nova.test.js` je bilo zelenih 40 od 41 preverb; rdeč je bil krog avtopilota na Bathurstu (2. krog {{f(TKR('veja', 'nova').krog2, 3)}} s, s klasično fiziko {{f(TKR('veja', 'cs').krog2, 3)}} s: {{f(100 * (TKR('veja', 'nova').razmerje - 1), 1)}} % počasneje, dovoljeno 4 %). Krog je z lastnim profilom igralca čist ({{TKR('veja', 'nova').zid}} stikov z zidom; na profilu dirke {{TKR('veja', 'nova', 'brezIgr').zid}}), a počasnejši, zato je bila preverba s prejšnjim merilom rdeča (merilo je zdaj spremenjeno, 9.6); preverba dotikov na Spa je z lastnim profilom igralca zelena ({{TPZ('veja', 'spa', 'nova').dotiki.split(' ')[0]}} pri meji {{TPZ('veja', 'spa', 'nova').meja.split(' ')[0].replace('.', ',')}}; pred tem {{TPZ('veja', 'spa', 'nova', 'brezIgr').dotiki.split(' ')[0]}}) (9.4, 9.5). Brez spremembe profila tekmecev so bile rdeče štiri, na `main` je zelenih vseh 33 (veja ima 8 preverb več, 2.3). Zmogljivost s klasično fiziko 88 od 89: preseže samo gneča na Spa (v večernem zagonu na f3bee1f največ 243 klicev risanja na sliko, meja 238), ki enako pade tudi na `main` (največ 243 ali 258 v vsakem od treh popoldanskih zagonov na veji in treh na `main`), torej ni posledica te veje; z novo fiziko 3 od 5 (Jezero: največ 691 tisoč oglišč, meja 659 tisoč; Spa s 101 avtom: 77,3 avta na korak fizike, meja 72,5; korak novega modela je na avto 1,8- do 1,9-krat dražji od dosedanjega, 10.4).

## 1. Kaj je novo: model `Car._nova1`

### 1.1 Kdaj vozi novi model

`Car.stepNova` (`js/core.js`, vrstica {{LN('stepNova(dt, trk) {')}}) je edino mesto, kjer se izbere model. Korak ostane največ 1/120 s; novi model teče samo, dokler avto ni srečal mokrega ali hladnega:

```js
      const n = dt > 1 / 110 ? Math.ceil(dt * 120 - 1e-6) : 1, N = this.nv1;
      if (!N.lat && !(this.wx.w === 0 && this.wx.k === 1 && this.wx.b === 1 && !trk.inRain && !trk.snowK)) N.lat = 1;
      if (N.lat) for (let i = 0; i < n; i++) this._nova(dt / n, trk);
      else for (let i = 0; i < n; i++) this._nova1(dt / n, trk);
```

`Car.wx` je delež oprijema in zavor, ki ga da vreme (`k`, `b`), in voda pod avtom (`w`). Zapah `nv1.lat` se postavi ob prvem odstopanju od suhega poletja (dež na progi, sneg, mokro, hladno) in ostane do konca dirke; nov avto (vsaka dirka) začne znova. Dosedanji `Car._nova` in `Car.stepCS` nista spremenjena niti za znak (razdelek 2).

### 1.2 Gume po razredih

Vsak avto dobi razred iz podatkov, ki jih igra že ima (kategorija, `loose`, `aero`), brez sprememb v `js/cars/*.js`: tovornjaki so `truck`; kategorija `teren` (ali posebni avto z `loose` nad 1,1) `offroad`; slick gume (`loose` med 0 in 0,9) dajo `formula`, če ima avto podtlak (`aero` ≥ 0,0001), `gt` v kategoriji dirkalni in sicer `semi`; kategorije športni, super in reli so `sport`, klasika `classic`, vse drugo `road`. Oprijem `mu` je znotraj razpona razreda postavljen linearno po tem, kje v razponu razreda leži arkadni oprijem avta (`ARC amax`), in pomnožen z razmerjem med trenutnim in osnovnim arkadnim oprijemom (drugačne gume ali deli).

{{CLS()}}

- **cilj bočno**: pas, ki ga mora avto razreda doseči na ravni ploskvi (test `nova1`, vrednosti s suhe preizkusne ploskve: cestni 0,95–1,05 g, športni 1,05–1,2, cestni s polslick gumami 1,2–1,3, slick 1,3–1,6, enosedi 1,6–1,8 brez krilc, klasike 0,8–0,95, terenci in tovornjaki 0,7–0,85).
- **mu** je oprijem pri četrtini mirujoče teže na kolo; izmerjeni bočni pospešek pri 100 km/h je pri avtih brez podtlaka {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => (1 - N(v, 'bocni100') / CL(v).mu) * 100), 0)}} % pod njim, ker obremenjena zunanja kolesa pridobijo manj, kot notranja izgubijo, ker os z manjšim deležem oprijema doseže mejo prva in ker poln volan zahteva {{f(NV1.capK)}} meje.
- **vrh kota zdrsa** (cestne gume 5–8°, slick 4–6°): spredaj je višji (popustljivost krmiljenja), zato avto pod mejo rahlo podkrmari.
- **drsni delež**: kolikšen del oprijema obdrži guma, ki drsi daleč čez vrh; **n**: oprijem raste z obremenitvijo na potenco 1 − n (oprijem na enoto teže z obremenitvijo pada, kar je znana lastnost gum); kolo sme z razbremenitvijo pridobiti največ {{f(NV1.lsMax, 1)}}× oprijema na enoto teže.
- **tau**: časovna konstanta karoserije (2 × dušenje / (2π × lastna frekvenca): cestni avto okoli 2 Hz, dirkalni 3–5 Hz, tovornjak 1 Hz), prenos teže torej ni takojšen.
- **sig**: relaksacijska dolžina (guma doseže novo silo po 0,3–0,6 m poti); pod {{f(NV1.vRel, 0)}} m/s se guma umiri v času, ne na poti.
- **h privzeta**: višina težišča, kadar je avto v podatkih nima; vsaka višina (tudi iz podatkov) je omejena tako, da avto na meji prej zdrsne, kot dvigne notranji kolesi (z ene strani se prenese največ {{f(NV1.hRoll * 100, 0)}} % obremenitve).
- **kx**: oprijem vzdolž je 5–10 % večji od prečnega.

### 1.3 Obremenitev koles

Obremenitev vsakega kolesa sestavljajo statična porazdelitev po osi, podtlak (kjer ga avto ima) in prenos teže zaradi pospeška vzdolž in počez (sorazmerno z višino težišča, deljeno z medosno razdaljo oziroma s kolotekom), zakasnjen s `tau`. Prečni prenos se razdeli med osi po deležu prečne togosti spredaj (`rs`); razbremenjeno kolo lahko pade na nič. Oprijem zadnje osi proti sprednji (`balR`) je odvisen od pogona:

{{DRV()}}

### 1.4 Kolesa, zavore, ABS in nadzor zdrsa

- **Vrtenje vsakega kolesa** se računa implicitno (stabilno pri 1/120 s tudi za lahko kolo pod močno zavoro ali močnim motorjem): kolo pod zavoro blokira, pod plinom se zavrti; blokirano kolo ostane blokirano, dokler zavora ne popusti. Vrteče mase: {{f(NV1.mwU * 100, 0)}} % mase avta na vsako kolo in še {{f(NV1.mwD * 100, 0)}} % prek gnanih koles (motor in prenos), skupaj {{f((4 * NV1.mwU + NV1.mwD) * 100, 0)}} % mase več, ki jo morajo pospešiti motor ali ustaviti zavore (izračun iz kode; dosedanji model vrtečih mas ni imel, učinek na delni zavori je izmerjen v 5.2).
- **Zavore**: zavorna sila je ista kot v klasični fiziki (KC.brk 0,62 × zavore avta × teža; izračun iz podatkov igre: 1,61 g pri PICO TURBO, KAZE RS in VORTEX 4WD, 1,85 g TIGER GT, 2,10 g FORMULA ORKAN, 1,13 g TITAN) z enakim pregrevanjem. Dosedanji model jo je še pomnožil z 0,55 + 0,45 × oprijem podlage in dal na karoserijo kot celoto; zdaj gre sila na vsako kolo posebej, koliko je pride na cesto, pa odloči guma (blokada ali ABS). Razmerje zavor spredaj je statična obremenitev sprednje osi + prenos teže pri pojemku `mu × kx` + {{f(NV1.biasF * 100, 0)}} % (sprednji kolesi blokirata prvi, kar je stabilno), omejeno na 55–85 %. Pregrevanje zavor (`_heat`) je nespremenjeno in deluje kot v klasični fiziki.
- **ABS** (po stopnji pomoči, tabela v 1.5): ko zdrs kolesa preseže prag (v vrhovih zdrsa), se tlak spusti, pod drugim pragom se vrne; hitrosti spusta in vrnitve sta končni, zato ABS utripa (izmerjeno {{R('absHz', 'potem', 1)}} Hz). Nizka ima grob ABS, ki kolesu za hip dovoli blokado in konča samo dolgo blokado: zavora s tipk in zaslona je vse ali nič, brez ABS bi bila vsaka zaustavitev s štirimi blokiranimi kolesi.
- **Nadzor zdrsa (TC)**: ko gnano kolo preseže prag zdrsa (v vrhovih zdrsa), nadzor reže moč čez širino praga. Na nižjih stopnjah je prag naravnost (kolesa ravno, brez bočnega zdrsa) tesen (`tc0`), da speljevanje ne izgubi vleke, v ovinku in v zdrsu pa ohlapnejši (`tc`), da lahko voznik s plinom krmili rep. Delež bočnega zdrsa, ki šteje proti pragu (`ty`), odloča, ali se rep da s plinom spraviti ven.
- **Ročna zavora** deluje na zadnji kolesi; igralec je v igri nima (samo avtopilot in AI), zato so meritve z ročno zavoro meritve avtopilota.

### 1.5 Pomoč pri driftu (tri stopnje) in slog Drseč

Visoka (privzeta in stopnja vseh AI tekmecev) samodejno krmili sprednja kolesa proti smeri gibanja ({{f(NV1A[2].cs * 100, 0)}} % presežnega zdrsa) in jih ne pusti dlje kot {{f(NV1A[2].fx)}} vrha kota zdrsa. Nižji stopnji imata namesto tega voznikove »roke«: sprednja kolesa sledijo zdrsu ena proti ena (kot volan, ki ga voznik pusti teči skozi roke), čez zdrs, ki ga roke pustijo, dodajo protivolan z ojačanjem, ko pedal hrani zdrs (plin ali zavora), oziroma z večjim, ko ga ne hrani nihče. Mehko ojačanje pusti, da kot zdrsa izbere ravnotežje avta.

{{ASSIST()}}

Slog Drseč (samo igralec; AI vozi vedno Običajen) je nastavitev za drift: zadnji gumi v ustaljenem ovinku držita {{f(NV1.slide.rho)}} toliko kot sprednji (rep popusti prvi in se ustali pri kotu zdrsa, namesto da bi avto rinil naravnost), poln volan zahteva vse, kar sprednje gume držijo ({{f(NV1.slide.rr, 1)}}× meje zadka), zadnji gnani kolesi pa dobita {{f(NV1.slide.tc, 1)}}× več zdrsa, preden nadzor zdrsa reže moč:

{{SLIDE()}}

### 1.6 Podlage (asfalt, robnik, trava, pesek)

Vsako kolo ima svojo podlago; oprijem vsakega kolesa sledi novi podlagi na relaksacijski dolžini z natančno eksponentno zakasnitvijo, zato so prehodi gladki (dosedanji model je novo podlago upošteval takoj, v enem koraku). Razmerja podlag so obstoječa (`CSSURF`, nespremenjena):

| podlaga | bočni oprijem (delež asfalta) | vzdolžni oprijem | upor kotaljenja c0 (m/s²) | c1 (1/s) |
|---|---|---|---|---|
| asfalt | {{SURF(0, 'lat')}} | {{SURF(0, 'tr')}} | {{SURF(0, 'c0')}} | {{SURF(0, 'c1', 3)}} |
| robnik | {{SURF(1, 'lat')}} × {{f(C.NVK.kerbLat)}} | {{SURF(1, 'tr')}} | {{SURF(1, 'c0')}} | {{SURF(1, 'c1', 3)}} |
| trava | {{SURF(2, 'lat')}} | {{SURF(2, 'tr')}} | {{SURF(2, 'c0')}} | {{SURF(2, 'c1', 3)}} |
| pesek (gramoz) | {{SURF(3, 'lat')}} | {{SURF(3, 'tr')}} | {{SURF(3, 'c0')}} | {{SURF(3, 'c1', 3)}} |
| tlakovci (mestne proge) | {{SURF(4, 'lat')}} | {{SURF(4, 'tr')}} | {{SURF(4, 'c0')}} | {{SURF(4, 'c1', 3)}} |

Robnik ima še svoj sunek (obstoječe vzmeti robnikov). Slick gume (`loose` pod 1) imajo na travi in pesku bočni oprijem še × (1 − {{f(C.NVK.slick)}} × (1 − `loose`)) (TIGER GT {{f(1 - C.NVK.slick * (1 - MOD('tiger').loose), 3)}}, FORMULA ORKAN {{f(1 - C.NVK.slick * (1 - MOD('formula').loose), 3)}}), vzdolžnega pa × `loose`; to je obstoječe pravilo dosedanjega modela. Udarci trave gredo skozi gumo (zakasnjeni na isti dolžini), zahteva volana pa vidi podlago vsake osi povprečeno čez medosno razdaljo. Delež asfalta po tabeli za šest avtov: robnik {{f(COEFn('pico', 1))}}, trava {{COR(2)}}, pesek {{COR(3)}} (nižja vrednost: avta s slick gumami); izmerjeni deleži so v razdelku 8.

### 1.7 Zračni upor

Upor v igri je narejen za motorje s PWR_MULT 1,75 njihove moči (izračun iz kode: površina upora avtov 2,2–3,9 m², dirkalni tovornjak 22; resnični avti imajo okoli 0,6–1,3 m², tovornjaki 5–6 m²). Ne upora ne moči nisem spremenil. Sila motorja, ki samo uravnoteži presežek upora ({{f((1 - NV1.airK) * 100, 0)}} % upora, največ sila motorja), deluje na karoserijo in ne skozi gume; brez tega bi z elipso trenja na kolo pri hitrosti pojedla bočni oprijem. Največja hitrost ostane v 1 % klasične, pri vožnji brez plina in zaviranju pa velja ves upor igre.

### 1.8 Šest merjenih avtov

{{CARS()}}

Kategorije v nalogi: cestni avto = PICO TURBO (FF), športni RWD = KAZE RS, športni AWD = VORTEX 4WD, GT dirkalnik = TIGER GT, formula = FORMULA ORKAN, tovornjak = TITAN. Podtlak (`aero` v definiciji avta) imata TIGER GT in FORMULA ORKAN; TIGER GT ga ima manj od praga za razred formula, zato je GT.

## 2. Spremenjene datoteke in funkcije

### 2.1 Koda igre: samo `js/core.js`

Edina spremenjena datoteka igre je `js/core.js` (+588 −4 vrstic). Avti (`js/cars/*.js`), proge, meni, kariera, izris, vreme, trki, škoda in shranjevanje (`js/game.js`) niso spremenjeni. Sprememba je na šestih mestih (številke vrstic veljajo na veji); šesto, profil hitrosti tekmecev v `Race._prof`, je dodano z vašo odobritvijo (razdelek 9):

| mesto | vrstice | dodanih | odstranjenih | kaj |
|---|---|---|---|---|
| konstante in pomožne funkcije novega modela | 2492–2708 | 217 | – | `NV1`, `NV1A`, `nv1G`, `nv1Tc`, `nv1Class`, `nv1Brk`, `nv1Prof`, delovna polja `_n1w`, `nv1R`, `nv1Wheel` (2.2) |
| konstruktor `Car` | {{LN('this.nv1 = {')}} | 9 | – | stanje novega modela v lastnem predmetu `this.nv1` (polje `f` ima {{f(44, 0)}} mest) |
| `Car.place` | {{LN('if (this.nv1) this.nv1.on = 0;')}} | 1 | 1 | ob postavitvi avta (start, reševanje) se stanje koles naredi znova; ista vrstica, dodan en stavek |
| `Car.stepNova` | {{LN('stepNova(dt, trk) {')}} | 7 | 3 | zapah in izbira med `_nova1` in `_nova` (koda v 1.1); enovrstični komentar je postal trivrstičen, dve vrstici kode sta postali štiri |
| `Car._nova1` | 3936–4271 | 336 | – | korak novega modela (razdelek 1) |
| `Race._prof` | 8309–8326 | 18 | – | z novo fiziko na suhi poletni cesti lasten profil hitrosti za vsakega tekmeca, ki vozi novi model (`nv1Prof`, 9.1); dodano na koncu funkcije, za vrsticami, ki naredijo profil dirke, profile polja in igralčev profil |

Štiri »odstranjene« vrstice so vse zamenjane z razširjenimi; nobena vrstica dosedanjega modela ni izbrisana. `Car._nova` (vrstica {{LN('_nova(dt, trk) {')}}) in `Car.stepCS` (vrstica {{LN('stepCS(dt, trk) {')}}) nista spremenjena. `Car._nova1` ima iz `_nova` dobesedno prevzete bloke za tla pod avtom, oblikovanje volana, menjalnik in motor, zračni upor, klance, nagib ceste, skoke in vzmeti robnikov; lastni so mu obremenitve koles, gume, vrtenje koles, zavore in pomoči. V `Race._prof` so vse vrstice z `main` ostale, kot so bile; novi del se izvede samo, če je fizika `nova` in je cesta suha in poletna, ali če ima kak tekmec iz prejšnjega izračuna lasten profil. S klasično fiziko se torej ne izvede nikoli (razdelek 3).

### 2.2 Nove in spremenjene funkcije

| funkcija | vrstica | naloga |
|---|---|---|
| `NV1` (nova) | {{LN('const NV1 = {')}} | konstante modela: hitrosti, pod katerimi se zdrs računa drugače, padec gume za vrhom, ABS in blokiranje koles, ročna zavora, delež zračnega upora, ki ga nosi karoserija kot celota, številke sloga Drseč; deleža profila tekmecev `aiLat` ({{f(NV1.aiLat, 2)}}) in `aiBrk` ({{f(NV1.aiBrk, 2)}}) (9.1) |
| `NV1A` (nova) | {{LN('const NV1A = [')}} | tri stopnje pomoči (Nizka, Srednja, Visoka): pomoč pri driftu, nadzor zdrsa in ABS (1.4, 1.5) |
| `nv1G(r, tail)` (nova) | {{LN('const nv1G')}} | sila gume pri skupnem zdrsu `r` (v enotah zdrsa ob vrhu) kot delež največje: do vrha sinus, za vrhom eksponentni padec proti `tail` |
| `nv1Tc(NA, k, m)` (nova) | {{LN('const nv1Tc')}} | meja zdrsa pogonskega kolesa za nadzor zdrsa: naravnost nižja, z zavitim volanom ali v drsenju višja; v slogu Drseč zadnja kolesa do {{f(NV1.slide.tc, 1)}}× več |
| `nv1Class(c, P)` (nova) | {{LN('function nv1Class(c, P) {')}} | številke avta za novi model iz razreda (1.2), pogona in obstoječih podatkov avta (oprijem, višina težišča, porazdelitev zavor, podtlak, teža); izračuna se znova, ko se spremeni oprijem ali model (deli v garaži) |
| `nv1Brk(c, C)` (nova) | {{LN('function nv1Brk(c, C) {')}} | največji pojemek avta na suhi cesti (v g) za profil tekmeca: vsaka os zavira s svojim deležem zavorne sile ali z oprijemom gum vzdolž, kar je manj, pod obremenitvijo, ki jo zaviranje prenese naprej (9.1) |
| `nv1Prof(c, lat0, brK)` (nova) | {{LN('function nv1Prof(c, lat0, brK) {')}} | ovinki in zavore za profil hitrosti tekmeca iz številk njegovega avta (`nv1Class`, `nv1Brk`) z deležema `NV1.aiLat` in `NV1.aiBrk`; težavnost dirke (`aiLatA`, `aiBrakeA`) ga spremeni v istem razmerju kot dosedanji profil (9.1) |
| `nv1R(u)` (nova) | {{LN('function nv1R(u) {')}} | ravnotežje kolesa pri hitrosti oboda `u` brez zavore: vztrajnost, sila gume vzdolž, pogon z rezom nadzora zdrsa, vzvratna prestava |
| `nv1Wheel()` (nova) | {{LN('function nv1Wheel() {')}} | hitrost oboda na koncu koraka: ničla ravnotežja z zavoro, najbližja prejšnji hitrosti, rešena implicitno in zato stabilna pri koraku 1/120 s; blokirano kolo ostane blokirano, dokler zavora ne popusti |
| `Car._nova1(dt, trk)` (nova) | {{LN('_nova1(dt, trk) {')}} | korak novega modela |
| konstruktor `Car` (spremenjen) | {{LN('this.nv1 = {')}} | stanje `nv1`: hitrosti obodov, zakasnjeni zdrsi počez, zdrsi vzdolž, obremenitve, delež tlaka pod ABS, zakasnjena pospeška za nagib karoserije, referenca za protivolan, zakasnjeni deleži podlage, udarci trave; v ločenem predmetu, da ima avto iste ključe kot doslej (`oblika-avta.test.js`) |
| `Car.place` (spremenjen) | {{LN('if (this.nv1) this.nv1.on = 0;')}} | `nv1.on = 0` |
| `Car.stepNova` (spremenjen) | {{LN('stepNova(dt, trk) {')}} | zapah `nv1.lat` in izbira modela; podkoraki ostanejo 1/120 s ali krajši |
| `Race._prof` (spremenjen z vašo odobritvijo) | {{LN('const dry = opts.phys')}} | z novo fiziko na suhi poletni cesti dobi vsak tekmec, ki vozi novi model, lasten profil (`c.vprof`; avti z enakimi številkami si ga delijo); ko se cesta zmoči ali ohladi, se ob naslednjem izračunu vrnejo na profil polja ali dirke (seznam `_nv1V`) |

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
| dosedanji model `Car._nova` | nespremenjen | vse meritve še enkrat z vsemi avti, zapetimi na stari model (`--stari`), tudi dirke s tekmeci: {{j.stari.primerjanihStevil}} primerjanih števil, {{j.stari.razlik}} razlik proti `main` (na starem modelu tekmeci lastnega profila ne dobijo) |
| AI (`aiControl`, `CSK.ai*`, profili zaviranja in pomoči tekmecev) | koda nespremenjena | nobena vrstica razlike; AI avti dobijo fiziko dirke (vrstica {{LN('skill: s.skill, assist: CSK.aiAssist, phys: opts.phys')}}), zato v dirki z novo fiziko vozijo novi model, na stopnji Visoka (`CSK.aiAssist`) in v slogu Običajen – kot so na `main` vozili dosedanjega. Koda AI je ista, njihova vožnja pa se je spremenila, ker se je spremenil avto pod njimi, na suhem pa z vašo odobritvijo še profil hitrosti (naslednja vrstica, razdelek 9). Igralčev avto in enak AI avto data na ravni ploskvi enake meritve (največja razlika: bočni pospešek {{f(EQ('potem').g, 3)}} g, zavorna pot {{f(EQ('potem').b, 2)}} m, 0–100 km/h {{f(EQ('potem').a, 2)}} s, najvišja hitrost {{f(EQ('potem').t, 1)}} km/h) |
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

- fizika nova, vreme suho poletno (brez dežja, snega in ledu), korak fizike {{j.meta.prej[0].pogoji.korak}}, gume privzete brez obrabe, gorivo privzeto;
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
- **Najboljši čist profil:** profil, pomnožen s faktorjema za bočni pospešek (`kL`) in pojemek (`kB`), iskan po mreži {{j.meta.prej[0].pogoji.mrezaProfila.kL.length}} × {{j.meta.prej[0].pogoji.mrezaProfila.kB.length}} = {{j.meta.prej[0].pogoji.mrezaProfila.kL.length * j.meta.prej[0].pogoji.mrezaProfila.kB.length}} profilov (`kL` {{f(Math.min(...j.meta.prej[0].pogoji.mrezaProfila.kL), 2)}}–{{f(Math.max(...j.meta.prej[0].pogoji.mrezaProfila.kL), 2)}} po 0,05, `kB` {{f(Math.min(...j.meta.prej[0].pogoji.mrezaProfila.kB), 2)}}–{{f(Math.max(...j.meta.prej[0].pogoji.mrezaProfila.kB), 2)}} po 0,15); izbran je najhitrejši, ki je čist. Čist = prevozil vse kroge brez reševanja, stika z zidom, zavrtenja in izleta z vsemi štirimi kolesi. Profil na robu mreže je označen z `*` (najboljši bi lahko bil zunaj nje).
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

**Pomoč pri driftu** (`drsenje.csv`, `drsenje-povzetek.csv`): ravna ploskev, vse tri stopnje in oba sloga, volan na tipkah (kot ga ima večina igralcev), brez ročne zavore (igra je igralcu ne da). Manevri na tipkah: ustaljen ovinek, poln plin v ovinku (poln volan 2,5 s, nato poln plin 4 s: kot repa ven), spust plina, plin in spust, plin z volanom, držanje drifta (voznik drži rep zunaj 8 s: v pasu 12–35° šteje od 2. do 8. sekunde, največ 6 s), zaviranje v ovinku, zamah, pol volana, speljevanje in slalom, pri 70, 110 in 150 km/h (pol volana in slalom pri dveh hitrostih, speljevanje z mesta); osnove (oprijem, zavore, motor) in prehodi podlag z zveznim volanom; lovljenje zdrsa: 20, 40 ali 60° pri 70, 110 ali 150 km/h, brez pedala, s plinom ali z zavoro – 27 začetkov za vsak avto, slog in stopnjo, skupaj {{DRS().filter(r => r.razlicica === 'potem' && r.manever === 'ujetje').length}} na različico. Ujeto = zdrs pod 3° in hitrost zasuka pod 5°/s 0,3 s, v 8 s in brez zavrtenja čez 90°.

**Ocena** je samo tam, kjer obstaja zapisan cilj. V `meritve.csv` so to bočni pospešek po razredih in kot zdrsa sprednjih koles na meji pri Nizka (pasova iz naloge), zdrs koles pod ABS (10–15 %), sinus z zadržkom (pravilo za ESC: pod 20 % pri 1,75 s) in zavrtenja (brez je bolje). Ocene: »v cilju« {{j.meritve.filter(m => m.ocena === 'v cilju').length}} (bočni pospešek {{j.meritve.filter(m => m.ocena === 'v cilju' && m.kljuc.startsWith('bocni')).length}}, zdrs pod ABS {{j.meritve.filter(m => m.ocena === 'v cilju' && m.kljuc === 'absZdrs').length}}, sinus {{j.meritve.filter(m => m.ocena === 'v cilju' && m.kljuc === 'sinus175').length}}, kot zdrsa {{j.meritve.filter(m => m.ocena === 'v cilju' && m.kljuc === 'drsSpredajNizka').length}}), »bližje cilju« {{j.meritve.filter(m => m.ocena === 'bližje cilju').length}} (vse bočni pospešek), »izven cilja« {{j.meritve.filter(m => m.ocena === 'izven cilja').length}} (zdrs pod ABS pri TIGER GT in FORMULA ORKAN), »enako« {{j.meritve.filter(m => m.ocena === 'enako').length}} (brez zavrtenja prej in potem); {{j.meritve.filter(m => m.ocena === '').length}} od {{j.meritve.length}} vrstic nima cilja in kaže samo spremembo. V `krogi-povzetek.csv` je še ocena enakomernosti (manjši odklon je boljši, razdelek 6). **Sprememba v % ni ocena:** krajša zavorna pot ali hitrejši krog nista »boljša«, prav je, kadar ustrezata avtu.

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

Vse številke v tem razdelku so iz `meritve.csv` (enake so v `primerjava.json`, surove v `surovo/A-prej.json.gz` in `surovo/A-potem.json.gz`). Prej in potem sta izmerjena z istim orodjem, istim avtom, na isti ravni ploskvi in z istimi vhodi (razdelek 4). **Razlika** = potem − prej, **sprememba** je v % od vrednosti prej. Pomoč je Visoka (privzeta), slog Običajen, kjer ni navedeno drugače. Stolpca »cilj« in »ocena« sta samo pri meritvah, za katere je cilj v nalogi ali v objavljenih razponih (razdelek 15). **Sprememba v % sama ni ocena:** prej je bil oprijem arkadni ({{rng(['bocni60', 'bocni100', 'bocni160'].flatMap(k => SIX.map(v => N(v, k, 'prej'))), 2)}} g), zato sta velik padec bočnega pospeška in daljša zavorna pot pričakovana posledica realnega oprijema, ne poslabšanje.

<!--T:povzetek-->

### 5.1 Bočni pospešek (zahtevana meritev 1)

<!--T:keys bocni60:3,bocni100:3,bocni160:3-->

<!--T:stisnjeno polnVolan100:3-->

- Prej je imel vsak avto pri vseh hitrostih {{rng(['bocni60', 'bocni100', 'bocni160'].flatMap(k => SIX.map(v => N(v, k, 'prej'))), 2)}} g, tudi cestni avto ({{V('pico', 'bocni100', 'prej', 3)}} g pri 100 km/h) in tovornjak ({{V('titan', 'bocni100', 'prej', 3)}} g). Potem je vrstni red razredov tak kot v resnici: tovornjak {{V('titan', 'bocni100', 'potem', 3)}} g, cestni {{V('pico', 'bocni100', 'potem', 3)}} g, športna {{V('kaze', 'bocni100', 'potem', 3)}} in {{V('vortex', 'bocni100', 'potem', 3)}} g, GT {{V('tiger', 'bocni100', 'potem', 3)}} g, formula {{V('formula', 'bocni100', 'potem', 3)}} g (vse pri 100 km/h).
- Avti brez podtlaka imajo potem pri 60, 100 in 160 km/h skoraj enak oprijem (PICO TURBO {{V('pico', 'bocni60', 'potem', 3)}} / {{V('pico', 'bocni100', 'potem', 3)}} / {{V('pico', 'bocni160', 'potem', 3)}} g). Pri TIGER GT ({{V('tiger', 'bocni60', 'potem', 3)}} → {{V('tiger', 'bocni160', 'potem', 3)}} g) in FORMULA ORKAN ({{V('formula', 'bocni60', 'potem', 3)}} → {{V('formula', 'bocni160', 'potem', 3)}} g) oprijem s hitrostjo raste, ker imata v definiciji avta podtlak.
- Ocena: {{j.meritve.filter(m => /^bocni\d/.test(m.kljuc) && m.ocena === 'v cilju').length}} od 18 v cilju, {{j.meritve.filter(m => /^bocni\d/.test(m.kljuc) && m.ocena === 'bližje cilju').length}} bližje cilju. KAZE RS je pri vseh treh hitrostih malo pod pasom športnega avta ({{V('kaze', 'bocni60', 'potem', 3)}}, {{V('kaze', 'bocni100', 'potem', 3)}}, {{V('kaze', 'bocni160', 'potem', 3)}} g; pas {{span(BAND.sport)}} g). TIGER GT pri 160 km/h ({{V('tiger', 'bocni160', 'potem', 3)}} g) in FORMULA ORKAN pri 60 km/h ({{V('formula', 'bocni60', 'potem', 3)}} g) sta malo nad pasom: pas velja za mehanski oprijem, oba pa imata podtlak (FORMULA ORKAN še `mu` na vrhu razpona razreda). Odpravo predlagam v razdelku 14; pasov nisem širil.
- **Poln volan** zadnje 4 s preizkusa: bočni pospešek ostane na {{rng(SIX.map(v => 100 * N(v, 'polnVolan100') / N(v, 'bocni100')), 1)}} % vrha (prej {{rng(SIX.map(v => 100 * N(v, 'polnVolan100', 'prej') / N(v, 'bocni100', 'prej')), 1)}} %). Pomoč Visoka drži sprednji kolesi malo pod vrhom gume (5.7), zato preveč zavrten volan avta ne »odpelje« naravnost.

### 5.2 Zaviranje (zahtevana meritev 2)

<!--T:keys zavora100:2,zavora100G:3,zavora100nizka:2,absZdrs:3,absHz:1-->

<!--T:stisnjeno zavora100srednja:2,zavora200:2,zavoraPol:2-->

- **100–0 km/h:** prej {{R('zavora100', 'prej', 2)}} m, potem {{R('zavora100', 'potem', 2)}} m (srednji pojemek {{R('zavora100G', 'potem', 3)}} g). Vse poti so v razponih testa `nova1` (cestni 33–42 m, športni 31–38 m, GT 24–32 m, formula 17–26 m, tovornjak 40–60 m; viri v razdelku 15). Prej je bil pojemek {{R('zavora100G', 'prej', 3)}} g, kar je več, kot zmorejo cestne gume.
- **Stopnje pomoči:** Srednja in Visoka imata enaka praga ABS-a ter enaki hitrosti spusta in vrnitve tlaka; razlikujeta se le v najmanjšem deležu tlaka (1.5), ki na izmerjeno pot ne vpliva: poti sta enaki ({{R('zavora100srednja', 'potem', 2)}} m). Nizka ima grob ABS, ki kolesu za hip dovoli blokado (razdelek 1.4): pot je daljša za {{rng(SIX.map(v => N(v, 'zavora100nizka') - N(v, 'zavora100')), 2)}} m ({{rng(SIX.map(v => 100 * (N(v, 'zavora100nizka') / N(v, 'zavora100') - 1)), 1)}} %). Prej je bila pot na vseh stopnjah enaka ({{R('zavora100', 'prej', 2)}} m), ker dosedanji model ABS ni imel.
- **ABS** drži srednji zdrs sprednjih koles na {{R('absZdrs', 'potem', 3)}} in utripa z {{R('absHz', 'potem', 1)}} Hz (frekvenca izhaja iz končnih hitrosti spusta in vrnitve tlaka, razdelek 1.4). Štirje avti so v cilju 0,10–0,15. TIGER GT ({{V('tiger', 'absZdrs', 'potem', 3)}}) in FORMULA ORKAN ({{V('formula', 'absZdrs', 'potem', 3)}}) sta malo pod njim. **Verjetni vzrok (ni preverjeno z ločeno meritvijo):** zavorna sila je ista kot v klasični fiziki (KC.brk 0,62 × zavore avta; izračun iz podatkov igre: 1,61 g pri PICO TURBO, KAZE RS in VORTEX 4WD, 1,85 g TIGER GT, 2,10 g FORMULA ORKAN, 1,13 g TITAN). Gume prenesejo vzdolžno `mu × kx` = {{f(CL('pico').mu * CL('pico').kx)}} / {{f(CL('kaze').mu * CL('kaze').kx)}} / {{f(CL('vortex').mu * CL('vortex').kx)}} / {{f(CL('tiger').mu * CL('tiger').kx)}} / {{f(CL('formula').mu * CL('formula').kx)}} / {{f(CL('titan').mu * CL('titan').kx)}} g (isti vrstni red; FORMULA ORKAN brez podtlaka). Pri štirih avtih so zavore močnejše od gum in ABS dela na pragu. Pri dveh avtih s slick gumami pa je zavorna sila komaj enaka oprijemu gum, pri FORMULA ORKAN s podtlakom celo manjša, zato kolesa redko pridejo do praga ABS. Zavorne sile nisem spreminjal (skupna je s klasično fiziko).
- **200–0 km/h:** prej {{R('zavora200', 'prej', 1)}} m, potem {{R('zavora200', 'potem', 1)}} m. Najmanj se je podaljšala pri FORMULA ORKAN ({{PC('formula', 'zavora200')}}), ker ji pri visoki hitrosti podtlak doda oprijem.
- **Pol zavore (pedal 0,5) 100–0 km/h:** pot je pri vseh avtih daljša za {{rng(SIX.map(v => M(v, 'zavoraPol').razlikaPct), 1)}} % (srednji pojemek prej {{rng(SIX.map(v => RAW('A-prej').ravnina[v].zavoraPomoc.visoka.pol.srednjiG), 3)}} g, potem {{rng(SIX.map(v => RAW('A-potem').ravnina[v].zavoraPomoc.visoka.pol.srednjiG), 3)}} g). Pol zavore ne doseže meje gum, zato pot določa zavorna sila. Ta mora zdaj ustaviti še vrteče mase, ki jih je {{f((4 * NV1.mwU + NV1.mwD) * 100, 0)}} % mase avta (razdelek 1.4), zato je podaljšanje skoraj enako pri vseh šestih avtih. To je fizikalno pravilno. Tekmeci zavirajo sorazmerno s presežkom hitrosti, torej pogosto delno (`aiControl`), zato je to eden od možnih prispevkov k poznemu zaviranju AI (razdelek 9; ločeno ni izmerjeno).

### 5.3 Pospeševanje in najvišja hitrost (zahtevana meritev 3)

<!--T:keys pospesek100:2-->

<!--T:stisnjeno pospesek200:2,najHitrost:1-->

**Pospešek 0–100 km/h po stopnjah pomoči (s), iz surovih izpisov** (`ravnina.<avto>.pospesek`)

| vozilo | prej: Nizka / Srednja / Visoka | potem: Nizka / Srednja / Visoka |
|---|---|---|
| PICO TURBO (FF) | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-prej').ravnina.pico.pospesek[l].cas)).join(' / ')}} | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-potem').ravnina.pico.pospesek[l].cas)).join(' / ')}} |
| KAZE RS (RWD) | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-prej').ravnina.kaze.pospesek[l].cas)).join(' / ')}} | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-potem').ravnina.kaze.pospesek[l].cas)).join(' / ')}} |
| VORTEX 4WD (AWD) | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-prej').ravnina.vortex.pospesek[l].cas)).join(' / ')}} | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-potem').ravnina.vortex.pospesek[l].cas)).join(' / ')}} |
| TIGER GT | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-prej').ravnina.tiger.pospesek[l].cas)).join(' / ')}} | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-potem').ravnina.tiger.pospesek[l].cas)).join(' / ')}} |
| FORMULA ORKAN | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-prej').ravnina.formula.pospesek[l].cas)).join(' / ')}} | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-potem').ravnina.formula.pospesek[l].cas)).join(' / ')}} |
| TITAN | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-prej').ravnina.titan.pospesek[l].cas)).join(' / ')}} | {{['nizka', 'srednja', 'visoka'].map(l => f(RAW('A-potem').ravnina.titan.pospesek[l].cas)).join(' / ')}} |

- Prej je bil pospešek na vseh stopnjah enak. Potem je Visoka najhitrejša, ker nadzor zdrsa drži gnani kolesi najbližje vrhu gume. Na Nizka se kolesa bolj zavrtijo in avto je počasnejši.
- **PICO TURBO** je počasnejši ({{PP('pico', 'pospesek100')}} s). Poganjata ga samo sprednji kolesi, ki se pri speljevanju razbremenita (prenos teže nazaj), zato ga omejuje oprijem sprednje osi. Izračun z vso maso na gnanih kolesih (glej spodaj) zanj ne velja. KAZE RS (pogon zadaj, kamor se teža pri speljevanju prenese) je počasnejši le za {{f(M('kaze', 'pospesek100').razlikaPct, 1)}} % ({{PP('kaze', 'pospesek100')}} s).
- **VORTEX 4WD, TIGER GT, FORMULA ORKAN in TITAN** so hitrejši kot prej (čas {{PC('vortex', 'pospesek100')}}, {{PC('tiger', 'pospesek100')}}, {{PC('formula', 'pospesek100')}}, {{PC('titan', 'pospesek100')}}). Moč motorja je v igri pomnožena s PWR_MULT 1,75. To konstanto uporabljajo tudi klasična fizika, dosedanji model in AI, zato je nisem spreminjal. **Izračun** za VORTEX 4WD: z nazivno močjo bi bil 0–100 km/h (omejen z močjo in z oprijemom vseh štirih koles) {{T100('vortex')}} s, s PWR_MULT 1,75 {{T100('vortex', 1.75)}} s; zgornja meja oprijema je {{AT('vortex')}} m/s². Izmerjenih {{V('vortex', 'pospesek100', 'potem')}} s je med obema izračunoma. Kratki časi 0–100 km/h so torej posledica moči igre, ne gum (razdelek 11).
- **Najvišja hitrost** se je spremenila za največ {{f(SIX.map(v => Math.abs(N(v, 'najHitrost') - N(v, 'najHitrost', 'prej'))).reduce((a, b) => Math.max(a, b)), 1)}} km/h (zračni upor in moč sta ista). TITAN 200 km/h ne doseže (najvišja hitrost {{V('titan', 'najHitrost', 'potem', 1)}} km/h), zato zanj 0–200 ni podatka.

### 5.4 Podkrmarjenje (zahtevana meritev 4)

<!--T:keys podkrmGrad:2,ravnotezje:2,zavoraKriv:3-->

<!--T:stisnjeno plinKriv:3,plinKrivNizka:3-->

- **Gradient podkrmarjenja** je izmerjen tako kot v ustaljenem krožnem preizkusu (ISO 4138): kot sprednjih koles nad geometrijskim kotom (medosna razdalja / polmer) proti bočnemu pospešku, premica čez 15–60 % vrha. Prej je bil pri vseh avtih negativen ({{R('podkrmGrad', 'prej', 2)}} °/g): avto je z rastočim bočnim pospeškom rahlo prekrmaril. Potem je pri vseh pozitiven ({{R('podkrmGrad', 'potem', 2)}} °/g), kot pri resničnih avtih. Največ podkrmari tovornjak ({{V('titan', 'podkrmGrad')}} °/g), sledijo cestni ({{V('pico', 'podkrmGrad')}}), športna ({{V('kaze', 'podkrmGrad')}} in {{V('vortex', 'podkrmGrad')}}), GT ({{V('tiger', 'podkrmGrad')}}) in formula ({{V('formula', 'podkrmGrad')}} °/g, skoraj nevtralna).
- **Ravnotežje na meji** (kot zdrsa sprednjih koles − zadnjih): potem {{R('ravnotezje', 'potem', 2)}}°, kar pomeni, da pri vseh avtih prva popusti sprednja os. Prej je bilo {{R('ravnotezje', 'prej', 2)}}° (TITAN je na meji prekrmaril).
- **Zavora 60 % v ovinku pri 100 km/h:** krivina poti po 1 s je prej zrasla {{R('zavoraKriv', 'prej', 2)}}-krat, potem {{R('zavoraKriv', 'potem', 2)}}-krat. Krivina pri zaviranju zraste že zato, ker avto upočasni (pri istem bočnem pospešku je krivina obratno sorazmerna s kvadratom hitrosti). Potem zraste manj, ker sprednji gumi del oprijema porabita za zaviranje (elipsa trenja). Prej se je pri cestnem, obeh športnih in GT avtu ob zaviranju v ovinku zasukal tudi avto sam (rep ven {{R('zavoraRep', 'prej', 1, ['pico', 'kaze', 'vortex', 'tiger'])}}°, 5.5).
- **Poln plin v ovinku pri 60 km/h:** krivina pod 1 pomeni, da gre avto na široko (tudi zato, ker pospeši). Pri Visoka sta prej in potem podobna ({{R('plinKriv', 'prej', 2)}} → {{R('plinKriv', 'potem', 2)}}). Pri Nizka je prej FORMULA ORKAN ovinek zaprla ({{V('formula', 'plinKrivNizka', 'prej', 3)}}), ker ji je rep ušel za {{V('formula', 'plinRepNizka', 'prej', 1)}}°. Potem gre na široko ({{V('formula', 'plinKrivNizka', 'potem', 3)}}), rep je ven {{V('formula', 'plinRepNizka', 'potem', 1)}}°, zavrtel se ni.

### 5.5 Prekrmarjenje (zahtevana meritev 5)

<!--T:keys spustRep:2,zavoraRep:2,plinRep:2,plinRepNizka:2-->

<!--T:stisnjeno spustKriv:3,spustRepNizka:2-->

- **Spust plina v ovinku pri 100 km/h** (na 92 % meje): prej je rep šel ven za {{R('spustRep', 'prej', 2)}}°, potem za {{R('spustRep', 'potem', 2)}}°. Avto se ob spustu zapre v ovinek (krivina ×{{R('spustKriv', 'potem', 2)}}), ker se teža prenese naprej, rep pa skoraj ne zdrsne. Največ ga ima PICO TURBO ({{V('pico', 'spustRep')}}°). Pri Nizka je potem {{R('spustRepNizka', 'potem', 2)}}° (prej {{R('spustRepNizka', 'prej', 2)}}°). Ali je to na sami meji dovolj živahno, pokaže šele ročna vožnja (razdelek 12).
- **Zavora 60 % v ovinku:** prej je rep pri cestnem, obeh športnih in GT avtu šel ven za {{R('zavoraRep', 'prej', 2, ['pico', 'kaze', 'vortex', 'tiger'])}}°, potem pri vseh šestih {{R('zavoraRep', 'potem', 2)}}°. Razmerje zavor je nagnjeno naprej (sprednji kolesi dosežeta mejo prvi), ABS pa preprečuje blokado, zato zaviranje v ovinku ostane stabilno.
- **Poln plin v ovinku pri 60 km/h:** pri Visoka prej {{R('plinRep', 'prej', 2)}}°, potem {{R('plinRep', 'potem', 2)}}°: nadzorovano prekrmarjenje s plinom, največ pri FORMULA ORKAN ({{V('formula', 'plinRep')}}°) in TIGER GT ({{V('tiger', 'plinRep')}}°), ki imata največ moči na maso. Pri Nizka (nadzor zdrsa ohlapen) se razredi zdaj jasno ločijo: sprednji pogon {{V('pico', 'plinRepNizka')}}°, štirikolesni {{V('vortex', 'plinRepNizka')}}°, zadnji pogon {{R('plinRepNizka', 'potem', 2, ['kaze', 'tiger', 'formula', 'titan'])}}°. Prej je pri istih štirih avtih z zadnjim pogonom rep ušel za {{R('plinRepNizka', 'prej', 2, ['kaze', 'tiger', 'formula', 'titan'])}}°, pri PICO TURBO in VORTEX 4WD pa skoraj nič ({{V('pico', 'plinRepNizka', 'prej')}} in {{V('vortex', 'plinRepNizka', 'prej')}}°).

### 5.6 Stabilnost (zahtevana meritev 6)

<!--T:keys sinus175:1,stopnicaPrenihaj:1,sunekUmiritev:2-->

<!--T:stisnjeno stopnicaDvig:3,sinusZavrtel:0,sunekZavrtel:0,sunekGrobZavrtel:0-->

- **Sinus z zadržkom** (postopek za ESC po FMVSS 126 in UN R140: 0,7 Hz, zadržek 0,5 s; merilo: zasuk 1 s po koncu < 35 % vrha, 1,75 s po koncu < 20 %): 0 % pri vseh avtih, prej in potem, brez zavrtenja.
- **Stopnica volana** (ISO 7401): odziv 10–90 % je prej {{R('stopnicaDvig', 'prej', 3)}} s, potem {{R('stopnicaDvig', 'potem', 3)}} s; zakasnitev gume (relaksacijska dolžina) doda nekaj stotink. Prenihaj zasuka je potem {{R('stopnicaPrenihaj', 'potem', 1)}} % (prej {{R('stopnicaPrenihaj', 'prej', 1)}} %). Pri TIGER GT in FORMULA ORKAN se je zmanjšal, pri PICO TURBO ({{PP('pico', 'stopnicaPrenihaj', 1)}} %) in TITAN ({{PP('titan', 'stopnicaPrenihaj', 1)}} %) povečal. To pomeni manj dušen zasuk pri teh dveh avtih; je med znanimi pomanjkljivostmi (razdelek 11).
- **Močan sunek zasuka** (2,5 rad/s pri 100 km/h, kot po udarcu v vogal): umirjen voznik avto umiri v {{R('sunekUmiritev', 'potem', 2)}} s (prej {{R('sunekUmiritev', 'prej', 2)}} s); zasuk zdaj duši bočna sila zadnjih gum. Zavrtel se ni noben avto, niti z grobim voznikom, ki drži hitrost.

### 5.7 Oprijem in zdrs gum (zahtevana meritev 7)

<!--T:keys drsSpredajNizka:2,drsZadaj:2,bocniKot:2-->

<!--T:stisnjeno drsSpredaj:2,pasSkok:3,deljenaOdmik:2,sirokoKot:2-->

- **Kot zdrsa na vrhu gume** (Nizka, kjer volana ne omejuje pomoč): prej so imeli vsi avti skoraj enak kot ({{R('drsSpredajNizka', 'prej', 2)}}°), potem se razredi ločijo: slick gume {{R('drsSpredajNizka', 'potem', 2, ['tiger', 'formula'])}}°, športni {{R('drsSpredajNizka', 'potem', 2, ['kaze', 'vortex'])}}°, cestni in tovornjak {{R('drsSpredajNizka', 'potem', 2, ['pico', 'titan'])}}°. V cilju so vsi avti, za katere naloga cilj da ({{j.meritve.filter(m => m.kljuc === 'drsSpredajNizka' && m.ocena === 'v cilju').length}} od {{j.meritve.filter(m => m.kljuc === 'drsSpredajNizka' && m.cilj).length}}; cestne gume 5–8°, slick 4–6°; za tovornjak cilja ni).
- Pri Visoka drži pomoč sprednji kolesi malo pod vrhom gume ({{R('drsSpredaj', 'potem', 2)}}°). Zadnja os pri avtu, ki podkrmari, na meji avta ni na vrhu gume ({{R('drsZadaj', 'potem', 2)}}°).
- **Bočni kot karoserije na meji:** prej je avto v vsakem hitrem ovinku drsel počez ({{R('bocniKot', 'prej', 1)}}°), potem {{R('bocniKot', 'potem', 2)}}°.
- **Prehodi med podlagami:** največji skok bočnega pospeška ob prehodu čez pas trave je padel s {{R('pasSkok', 'prej', 2)}} g na {{R('pasSkok', 'potem', 3)}} g (oprijem se računa za vsako kolo posebej in se spreminja zvezno). Pri zaviranju s kolesoma ene strani na travi je odmik {{R('deljenaOdmik', 'potem', 2)}} m (prej {{R('deljenaOdmik', 'prej', 2)}} m). Majhen odmik je deloma posledica tega, da trava pri zaviranju zavira skoraj tako kot asfalt (razdelek 8, znana pomanjkljivost). Ob vrnitvi s trave na asfalt je največji zdrs {{R('sirokoKot', 'potem', 2)}}° (prej {{R('sirokoKot', 'prej', 2)}}°), brez sunka.

### 5.8 Ročna zavora in lovljenje zdrsa

<!--T:stisnjeno rocnaRep:2,rocnaUmiritev:2,rocnaNihaji:0,rocnaZavrtel:0-->

<!--T:stisnjeno lovljenjeUmiritev:2,lovljenjeProti:2,lovljenjeZavrtel:0-->

<!--T:stisnjeno rocnaRepNizka:2,rocnaUmiritevNizka:2,lovljenjeZavrtelNizka:0-->

- Igralec ročne zavore v igri nima, zato so to meritve avtopilota (ročna zavora 0,8 s v ovinku pri 80 km/h). Prej je rep šel ven samo za {{R('rocnaRep', 'prej', 2)}}°, kar je pod pragom 3° za umiritev, zato je umiritev prej povsod 0 s. Potem blokirani zadnji kolesi pošljeta rep ven za {{R('rocnaRep', 'potem', 2)}}° (Nizka {{R('rocnaRepNizka', 'potem', 2)}}°). Avto se z volanom v ovinku umiri v {{R('rocnaUmiritev', 'potem', 2, ['pico', 'kaze', 'vortex', 'tiger', 'titan'])}} s, s protivolanom v {{R('lovljenjeUmiritev', 'potem', 2, ['pico', 'kaze', 'vortex', 'tiger', 'titan'])}} s. Zavrtel se ni noben avto.
- **FORMULA ORKAN** kaže umiritev {{V('formula', 'rocnaUmiritev')}} s (Nizka {{V('formula', 'rocnaUmiritevNizka')}} s), eno menjavo strani zdrsa, pri lovljenju pa »—« (ni umirjena v 5 s). Po ročni zavori vozi {{f(RAW('A-potem').ravnina.formula.vOvinku.visoka.rocna.kmhPoRocni, 1)}} km/h, drugi avti {{rng(['pico', 'kaze', 'vortex', 'tiger', 'titan'].map(v => RAW('A-potem').ravnina[v].vOvinku.visoka.rocna.kmhPoRocni), 1)}} km/h (prej {{f(RAW('A-prej').ravnina.formula.vOvinku.visoka.rocna.kmhPoRocni, 1)}} km/h). Pri nižji hitrosti z istim volanom vozi ostrejši ovinek (krivina po 1 s ×{{f(RAW('A-potem').ravnina.formula.vOvinku.visoka.rocna.krivinaPo1s, 2)}}), merilo umiritve pa primerja kot karoserije s tistim pred ročno zavoro pri 80 km/h (razdelek 4.1). **Verjetno je to napaka merila za ta primer, ne nestabilnost.** Preverjeno je le, da se avto ni zavrtel in da po ročni vozi počasneje; ločenega merila za novo ustaljeno stanje nisem naredil (razdelek 11).
- Pri lovljenju voznik zdaj odvzame do {{R('lovljenjeProti', 'potem', 2)}} volana (prej {{R('lovljenjeProti', 'prej', 2)}}; vrednost nad volanom ovinka bi bila protivolan), ker se rep res premakne.

### 5.9 Kaj se je izboljšalo in kaj je treba še spremljati

- **Izboljšano:** oprijem po razredih (namesto {{R('bocni100', 'prej', 1)}} g pri 100 km/h za vse); pozitiven gradient podkrmarjenja pri vseh avtih; stabilno zaviranje v ovinku (rep ven {{R('zavoraRep', 'potem', 2)}}° namesto {{R('zavoraRep', 'prej', 1, ['pico', 'kaze', 'vortex', 'tiger'])}}° pri štirih avtih); ABS s stopnjami pomoči; prekrmarjenje s plinom, ki je odvisno od pogona; zvezni prehodi med podlagami; hitrejša umiritev po sunku; bočni kot karoserije na meji {{R('bocniKot', 'potem', 1)}}° namesto {{R('bocniKot', 'prej', 1)}}°.
- **Spremljati:** KAZE RS malo pod pasom, TIGER GT pri 160 km/h in FORMULA ORKAN pri 60 km/h malo nad njim; zdrs ABS pri slick gumah pod 0,10; prenihaj zasuka 16 % pri PICO TURBO in TITAN; kratki časi 0–100 km/h zaradi PWR_MULT; 9 % daljša pot pri delni zavori (pravilno, a vpliva na AI); merilo umiritve po ročni zavori pri FORMULA ORKAN.

## 6. Krogi: Jezero in Toskana (zahtevane meritve 8, 9 in 10)

Postopek je opisan v razdelku 4.2. Vsi časi so v sekundah. Povzetki so v `krogi-povzetek.csv` ({{CSVN('krogi-povzetek.csv')}} vrstic), vsak posamezni krog pa v `krogi.csv` ({{CSVN('krogi.csv')}} vrstic, skupaj s stoječimi krogi in krogi z motnjo). Števci nezgod v `krogi.csv` (reševanja, stiki z zidom – šteje se vsak nov stik –, zavrtenja, izleti z vsemi štirimi kolesi) veljajo za celo vožnjo in so ponovljeni v vsaki vrstici kroga. Stolpec »čisto« v tabelah pomeni, da v letečih krogih ni bilo nobene nove nezgode (polje `cistLeteci`). Profil je zapisan kot `kL/kB` (profil igre je `1/1`), zvezdica pomeni rob mreže (4.2). Progi sta enaki kot na `main`; zamrznjeni sta in sta bili samo voženi.

### 6.1 Povprečje, najhitrejši in najpočasnejši krog (avtopilot)

<!--T:krogi-->

- **Profil igre (1,00):** z novo fiziko na suhem je to od 15. 12. lasten profil avta (9.1), z dosedanjim modelom (prej) profil dirke. Povprečje se je spremenilo za {{KRng('profil igre')}} %. Čiste leteče kroge je imelo prej {{KC('profil igre', 'prej')}} od 12 voženj, potem {{KC('profil igre')}}. Pred lastnim profilom igralca, ko je avtopilot z novim modelom vozil profil dirke, je bilo čistih {{(q => q.length === 12 ? '' : need(null, 'krogi brezIgr'))(JI().krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba.startsWith('profil igre') && !/motnja/.test(k.vozba))) + JI().krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba.startsWith('profil igre') && !/motnja/.test(k.vozba)).filter(k => k.potem.cistLeteci).length}} od 12 voženj in sprememba povprečja {{rng(JI().krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba.startsWith('profil igre') && !/motnja/.test(k.vozba)).map(k => k.razlikaPovprecjePct), 1)}} %: tisti časi so merili vožnjo z nezgodami (stiki z zidom, izleti, reševanja), ki jih je povzročal profil hitrosti, narejen za prejšnji oprijem. Zdaj je avtopilot počasnejši, a čist; razlika do prej meri manjši oprijem novega modela in to, kako previdno lasten profil ta oprijem uporabi (9.1). Pri FORMULI ORKAN je sprememba {{KP('formula', 'jezero', 'profil igre')}} na Jezeru in {{KP('formula', 'toskana', 'profil igre')}} na Toskani.
- **Najboljši čist profil:** povprečje se je spremenilo za {{KRng('najboljši čist profil')}} %; čiste so bile vse vožnje, prej {{KC('najboljši čist profil', 'prej')}} in potem {{KC('najboljši čist profil')}} od 12. Ta primerjava meri zmogljivost avta: največji bočni pospešek pri 100 km/h je padel z {{R('bocni100', 'prej')}} na {{R('bocni100')}} g, pojemek pri zaviranju s 100 km/h z {{R('zavora100G', 'prej')}} na {{R('zavora100G')}} g (5.1, 5.2). Najmanj je izgubila FORMULA ORKAN ({{KP('formula', 'jezero', 'najboljši čist profil')}} na Jezeru, {{KP('formula', 'toskana', 'najboljši čist profil')}} na Toskani), največ PICO TURBO ({{KP('pico', 'jezero', 'najboljši čist profil')}} in {{KP('pico', 'toskana', 'najboljši čist profil')}}). PICO TURBO je počasnejši tudi pri pospeševanju 0–100 km/h ({{V('pico', 'pospesek100', 'prej')}} → {{V('pico', 'pospesek100')}} s), TITAN pa je tam hitrejši ({{V('titan', 'pospesek100', 'prej')}} → {{V('titan', 'pospesek100')}} s) in na krogu izgubi manj ({{KP('titan', 'jezero', 'najboljši čist profil')}} in {{KP('titan', 'toskana', 'najboljši čist profil')}}). To je skladno, ni pa preverjeno z ločeno meritvijo.
- **kL najboljšega čistega profila** (faktor bočnega pospeška profila, 4.2): prej {{rng(j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba === 'najboljši čist profil').map(k => +k.prej.profil.split('/')[0]), 2)}}, potem {{rng(j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba === 'najboljši čist profil').map(k => +k.potem.profil.split('/')[0]), 2)}}. Povprečje obeh prog je blizu razmerja med izmerjenim oprijemom pri 100 km/h in načrtom profila (9.2): pri petih avtih je razlika največ {{f(Math.max(...['pico', 'vortex', 'tiger', 'formula', 'titan'].map(v => KLd(v))), 2)}}, pri KAZE RS {{f(KLd('kaze'), 2)}}. Najhitrejša čista vožnja torej uporabi približno tolikšen bočni pospešek, kot ga avto zmore; profil igre zahteva več.
- **Rob mreže:** prej je bil najboljši profil na robu mreže v {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba === 'najboljši čist profil' && k.robMreze.prej).length}} od 12 voženj. Tam je bil najboljši profil morda zunaj mreže (avto bi zmogel še več), zato je upočasnitev teh voženj spodnja meja. Potem je na robu samo {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba === 'najboljši čist profil' && k.robMreze.potem).map(k => MOD(k.vozilo).name + ' na ' + (k.proga === 'jezero' ? 'Jezeru' : 'Toskani') + ' (' + k.potem.profil.replace(/\./g, ',') + ')').join(', ')}}, ki je bila na robu že prej, zato smer napake tam ni znana.

### 6.2 Posamezni leteči krogi

<!--T:posamezni-->

Stoječi krogi in krogi z motnjo so v `krogi.csv`. Vsi časi so večkratniki koraka simulacije 1/120 s (za več kot 0,07 koraka odstopa {{j.krogi.filter(k => Math.abs(k.cas * 120 - Math.round(k.cas * 120)) > 0.07).length}} od {{j.krogi.length}} krogov).

Pri profilu igre se je odklon letečih krogov povečal z {{KN('profil igre', 'prej')}} na {{KN('profil igre')}} s. Primer je TIGER GT na Jezeru: leteči krogi {{KR('tiger', 'jezero', 'profil igre').potem.leteci.map(x => f(x, 3)).join('; ')}} s, v vožnji {{j.krogi.find(k => k.razlicica === 'potem' && k.voznik === 'avtopilot' && k.vozba === 'profil igre (1,00)' && k.vozilo === 'tiger' && k.proga === 'jezero' && k.krog === 0).zid}} stikov z zidom in {{j.krogi.find(k => k.razlicica === 'potem' && k.voznik === 'avtopilot' && k.vozba === 'profil igre (1,00)' && k.vozilo === 'tiger' && k.proga === 'jezero' && k.krog === 0).izvenS4}} izletov z vsemi štirimi kolesi. Avto je sam na progi in avtopilot je determinističen, zato razlika med krogi pomeni drugačno vožnjo v teh krogih (drugačen stik ali izlet). Izvoz nezgod po krogih ne loči. Pri najboljšem čistem profilu je odklon prej {{KN('najboljši čist profil', 'prej')}} s in potem {{KN('najboljši čist profil')}} s, kar ustreza nekaj korakom simulacije (1/120 s = 0,0083 s).

### 6.3 Enakomernost (zahtevana meritev 10)

Enakomernost je vzorčni standardni odklon letečih krogov (n − 1): 5 krogov brez motnje, 15 krogov z motnjo (tri semena po 5 krogov). Izvoz ima tudi odklon v % povprečja in razpon (najpočasnejši − najhitrejši). Ocena »boljše« ali »slabše« pomeni, da se je odklon spremenil za več kot 0,0005 s.

**Ocene enakomernosti (število voženj, 6 avtov × 2 progi)**

{{['| vožnja | voznik | slabše | enako | boljše |', '|---|---|---:|---:|---:|'].concat([].concat(...[...new Set(j.krogiPovzetek.map(k => k.vozba))].map(vz => ['avtopilot', 'avtopilot na tipkah'].map(dr => '| ' + vz + ' | ' + dr + ' | ' + ['slabše', 'enako', 'boljše'].map(o => j.krogiPovzetek.filter(k => k.vozba === vz && k.voznik === dr && k.ocenaEnakomernosti === o).length).join(' | ') + ' |')))).join('\n')}}

**Odklon najboljšega čistega profila (s), prej → potem**

{{['| vozilo | proga | avtopilot | avtopilot + motnja | tipke | tipke + motnja |', '|---|---|---|---|---|---|'].concat([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => '| ' + v + ' | ' + (p === 'jezero' ? 'Jezero' : 'Toskana') + ' | ' + [['najboljši čist profil', 'avtopilot'], ['najboljši čist + motnja', 'avtopilot'], ['najboljši čist profil', 'avtopilot na tipkah'], ['najboljši čist + motnja', 'avtopilot na tipkah']].map(q => K(v, p, q[0], 'odklon', 3, 'prej', q[1]) + ' → ' + K(v, p, q[0], 'odklon', 3, 'potem', q[1])).join(' | ') + ' |')))).join('\n')}}

- **Brez motnje** je avtopilot determinističen, zato je odklon najboljšega čistega profila majhen prej in potem. Na tipkah je večji (prej {{KN('najboljši čist profil', 'prej', 'odklon', 3, 'avtopilot na tipkah')}} s, potem {{KN('najboljši čist profil', 'potem', 'odklon', 3, 'avtopilot na tipkah')}} s), ker volan na tipkah preskakuje med položaji in se vožnja od kroga do kroga nekoliko razlikuje.
- **Profil igre:** odklon potem {{KN('profil igre')}} s z avtopilotom in {{KN('profil igre', 'potem', 'odklon', 3, 'avtopilot na tipkah')}} s na tipkah (največ KAZE RS na Jezeru). To izhaja iz nezgod (6.1) in ni merilo avta.
- **Z motnjo, avtopilot:** enakomernost najboljšega čistega profila je slabša v {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba.startsWith('najboljši čist + motnja') && k.ocenaEnakomernosti === 'slabše').length}} od 12 voženj, najbolj pri TITANU na Toskani ({{K('titan', 'toskana', 'najboljši čist + motnja', 'odklon', 3, 'prej')}} → {{K('titan', 'toskana', 'najboljši čist + motnja', 'odklon', 3, 'potem')}} s) in VORTEX 4WD na Toskani ({{K('vortex', 'toskana', 'najboljši čist + motnja', 'odklon', 3, 'prej')}} → {{K('vortex', 'toskana', 'najboljši čist + motnja', 'odklon', 3, 'potem')}} s); boljša je samo pri {{(L => [...new Set(L.map(k => k.vozilo))].map(v => MOD(v).name + ' (' + L.filter(k => k.vozilo === v).map(k => k.proga === 'jezero' ? 'Jezero' : 'Toskana').join(' in ') + ')').join(', '))(j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba.startsWith('najboljši čist + motnja') && k.ocenaEnakomernosti === 'boljše'))}}.
- **Z motnjo, tipke:** enakomernost je boljša v {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot na tipkah' && k.vozba.startsWith('najboljši čist + motnja') && k.ocenaEnakomernosti === 'boljše').length}} od 12 voženj, slabša pri {{(L => [...new Set(L.map(k => k.vozilo))].map(v => MOD(v).name + ' (' + L.filter(k => k.vozilo === v).map(k => k.proga === 'jezero' ? 'Jezero' : 'Toskana').join(' in ') + ')').join(', '))(j.krogiPovzetek.filter(k => k.voznik === 'avtopilot na tipkah' && k.vozba.startsWith('najboljši čist + motnja') && k.ocenaEnakomernosti === 'slabše'))}}.
- **Možni razlagi (nobena ni preverjena, izvoz ju ne loči):** (1) prej je bil najboljši profil v {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.vozba === 'najboljši čist profil' && k.robMreze.prej).length}} od 12 voženj na robu mreže, zato je imel avto rezervo oprijema in je napako volana lažje pogoltnil; potem vozi bliže meji oprijema, zato ista napaka bolj spremeni krog. (2) Na tipkah se volan premika v korakih, pomoč Visoka pa omeji zasuk sprednjih koles blizu vrha kota zdrsa (1.5), zato majhna napaka volana manj spremeni smer. Preizkus je predlagan v razdelku 14.

### 6.4 Tipke (avtopilot na tipkah)

Ista vožnja kot v 6.1, le da avtopilot volan in pedala upravlja s tipkami (4.1).

<!--T:tipke-->

- **Sprememba povprečja:** profil igre {{KRng('profil igre', 'razlikaPovprecjePct', 1, 'avtopilot na tipkah')}} %, najboljši čist profil {{KRng('najboljši čist profil', 'razlikaPovprecjePct', 1, 'avtopilot na tipkah')}} %.
- **Čisti leteči krogi:** s profilom igre prej {{KC('profil igre', 'prej', 'avtopilot na tipkah')}} od 12, potem {{KC('profil igre', 'potem', 'avtopilot na tipkah')}} ({{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot na tipkah' && k.vozba === 'profil igre (1,00)' && k.potem.cistLeteci).map(k => MOD(k.vozilo).name + ', ' + (k.proga === 'jezero' ? 'Jezero' : 'Toskana') + ', ' + KP(k.vozilo, k.proga, 'profil igre', 'avtopilot na tipkah')).join('; ')}}); z najboljšim čistim profilom prej {{KC('najboljši čist profil', 'prej', 'avtopilot na tipkah')}} in potem {{KC('najboljši čist profil', 'potem', 'avtopilot na tipkah')}} od 12.
- **Rob mreže:** prej {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot na tipkah' && k.vozba === 'najboljši čist profil' && k.robMreze.prej).length}} od 12, potem {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot na tipkah' && k.vozba === 'najboljši čist profil' && k.robMreze.potem).length}}: {{j.krogiPovzetek.filter(k => k.voznik === 'avtopilot na tipkah' && k.vozba === 'najboljši čist profil' && k.robMreze.potem).map(k => MOD(k.vozilo).name + ' na ' + (k.proga === 'jezero' ? 'Jezeru' : 'Toskani') + ' (' + k.potem.profil.replace(/\./g, ',') + ')').join(', ')}}. PICO TURBO in KAZE RS na Jezeru sta na spodnjem robu `kB` (najmanjši zavorni profil v mreži), zato je upočasnitev tam lahko prevelika. FORMULA ORKAN na Toskani je na zgornjem robu `kB` prej in potem, zato smer napake ni znana.

## 7. Pomoč pri driftu: tri stopnje in dva sloga

Zahteva: vsaka stopnja naj ima jasno drugačen občutek, drift naj bo naraven in obvladljiv, pomoč naj ne preprečuje naravnega prekrmarjenja, stopnje naj ostanejo ločene pri vseh kategorijah. Spremenjena je samo pomoč nove fizike (razdelek 1.5); tekmeci vozijo vedno s pomočjo Visoka in slogom Običajen. Merjeno je na ravni ploskvi z volanom na tipkah, brez ročne zavore (4.3).

- **rep najv.:** največji kot repa (kot zdrsa karoserije) pri polnem plinu v ovinku: začetek pri 70 km/h, poln volan 2,5 s, nato poln plin 4 s;
- **drži:** povprečni kot repa v zadnjih 2 s istega manevra;
- **s v pasu:** držanje 8 s pri 70 km/h (voznik nad 22° spusti volan, nad 30° zavije v nasprotno smer in odvzame plin); šteje se čas od 2. do 8. sekunde, ko je kot repa med 12° in 35° (največ 6 s).

{{['| vozilo | Običajen, prej: rep najv. (N / S / V, °) | Običajen, potem | Drseč, prej | Drseč, potem | držanje 70 km/h, s v pasu: Običajen, potem (N / S / V) | Drseč, potem |', '|---|---|---|---|---|---|---|'].concat(SIX.map(v => '| ' + v + ' | ' + DR3(v, 'obicajen', 'plin70Rep', 'prej') + ' | ' + DR3(v, 'obicajen', 'plin70Rep') + ' | ' + DR3(v, 'drsec', 'plin70Rep', 'prej') + ' | ' + DR3(v, 'drsec', 'plin70Rep') + ' | ' + DR3(v, 'obicajen', 'drzanje70Pas', 'potem', 2) + ' | ' + DR3(v, 'drsec', 'drzanje70Pas', 'potem', 2) + ' |')).join('\n')}}

### 7.1 Prej

- V slogu Drseč je bil rep pri vseh stopnjah podoben: Nizka {{DRR('drsec', 'nizka', 'plin70Rep', 'prej')}}°, Srednja {{DRR('drsec', 'srednja', 'plin70Rep', 'prej')}}°, Visoka {{DRR('drsec', 'visoka', 'plin70Rep', 'prej')}}°. Razponi se prekrivajo, zato se stopnje niso ločile. Tudi pri držanju je bil povprečni kot pri vseh avtih in stopnjah {{rng(SIX.flatMap(v => ['nizka', 'srednja', 'visoka'].map(st => DRr(v, 'drsec', st).prej.drzanje70Povp)), 1)}}°.
- V slogu Običajen sta PICO TURBO (sprednji pogon) in VORTEX 4WD (pogon na vsa štiri kolesa) imela pri vseh stopnjah skoraj enak kot ({{DR3('pico', 'obicajen', 'plin70Rep', 'prej')}}° in {{DR3('vortex', 'obicajen', 'plin70Rep', 'prej')}}°). Pri avtih s pogonom zadaj je bila Visoka nižja ({{DRR('obicajen', 'visoka', 'plin70Rep', 'prej', 1, ['kaze', 'tiger', 'formula', 'titan'])}}°), Nizka ({{DRR('obicajen', 'nizka', 'plin70Rep', 'prej', 1, ['kaze', 'tiger', 'formula', 'titan'])}}°) in Srednja ({{DRR('obicajen', 'srednja', 'plin70Rep', 'prej', 1, ['kaze', 'tiger', 'formula', 'titan'])}}°) pa sta se delno prekrivali.

### 7.2 Potem

- **Ločene stopnje:** rep najv. pri petih avtih (vsi razen PICO TURBO) je v slogu Običajen pri Nizka {{DRR('obicajen', 'nizka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°, pri Srednja {{DRR('obicajen', 'srednja', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}° in pri Visoka {{DRR('obicajen', 'visoka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°. V slogu Drseč je pri Nizka {{DRR('drsec', 'nizka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°, pri Srednja {{DRR('drsec', 'srednja', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}° in pri Visoka {{DRR('drsec', 'visoka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°. Razponi se ne prekrivajo, zato je vsaka stopnja ločena pri vseh petih avtih, tudi pri VORTEX 4WD in tovornjaku TITAN.
- **Nadzor:** v slogu Drseč kot po vrhu ostane; največja razlika med največjim kotom in kotom v zadnjih 2 s je pri petih avtih {{f(Math.max(...[].concat(...['kaze', 'vortex', 'tiger', 'formula', 'titan'].map(v => ['nizka', 'srednja', 'visoka'].map(st => DRr(v, 'drsec', st).potem.plin70Rep - DRr(v, 'drsec', st).potem.plin70Drzi)))), 1)}}°. Pri plinu in držanju ni bilo zavrtenja ne prej ne potem (kombinacij z zavrtenjem: {{j.drsenjePovzetek.filter(x => ['prej', 'potem'].some(w => x[w].plin70Zavrtel || x[w].drzanje70Zavrtel || x[w].drzanje110Zavrtel)).length}}).
- **Visoka omeji, ne prepreči:** tudi pri Visoka ostane nekaj zdrsa repa (Običajen {{DRR('obicajen', 'visoka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°), v slogu Drseč pa {{DRR('drsec', 'visoka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°. Pri Nizka avti s pogonom zadaj driftajo že v slogu Običajen (rep najv. {{DRR('obicajen', 'nizka', 'plin70Rep', 'potem', 1, ['kaze', 'tiger', 'formula', 'titan'])}}°, pri držanju {{DRR('obicajen', 'nizka', 'drzanje70Pas', 'potem', 2, ['kaze', 'tiger', 'formula', 'titan'])}} s v pasu).
- **Držanje, Drseč, pogon zadaj** (KAZE RS, TIGER GT, FORMULA ORKAN, TITAN): pri Nizka je povprečni kot {{DZR('drsec', 'nizka', 'repPovp', 'potem', 1, ['kaze', 'tiger', 'formula', 'titan'])}}° z odklonom {{DZR('drsec', 'nizka', 'repOdklon', 'potem', 1, ['kaze', 'tiger', 'formula', 'titan'])}}°, pri Srednja {{DZR('drsec', 'srednja', 'repPovp', 'potem', 1, ['kaze', 'tiger', 'formula', 'titan'])}}° z odklonom {{DZR('drsec', 'srednja', 'repOdklon', 'potem', 1, ['kaze', 'tiger', 'formula'])}}° (TITAN {{DZ('titan', 'drsec', 'srednja', 'repOdklon')}}°). Povprečni kot je pri obeh stopnjah podoben, pri Nizka pa bolj niha. Pri Visoka je kot pri petih avtih {{DZR('drsec', 'visoka', 'repPovp', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°; FORMULA ORKAN ({{DZ('formula', 'drsec', 'visoka', 'repPovp')}}°) in VORTEX 4WD ({{DZ('vortex', 'drsec', 'visoka', 'repPovp')}}°) sta tik pod spodnjo mejo pasu 12°, zato imata 0 s v pasu, čeprav kot drži mirno (odklon {{DZ('formula', 'drsec', 'visoka', 'repOdklon')}}° in {{DZ('vortex', 'drsec', 'visoka', 'repOdklon')}}°).
- **Držanje, Običajen:** pri Srednja in Visoka je kot pri vseh šestih avtih {{rng(SIX.flatMap(v => ['srednja', 'visoka'].map(st => DZn(v, 'obicajen', st, 'repPovp'))), 1)}}° (pod pasom), pri Nizka imajo avti s pogonom zadaj {{DZR('obicajen', 'nizka', 'repPovp', 'potem', 1, ['kaze', 'tiger', 'formula', 'titan'])}}°.
- **PICO TURBO (sprednji pogon):** v slogu Drseč je največji kot {{DR3('pico', 'drsec', 'plin70Rep')}}°, kot v zadnjih 2 s pa {{DR3('pico', 'drsec', 'plin70Drzi')}}°: rep po vrhu ne ostane zunaj, v pasu je 0 s pri vseh stopnjah. V slogu Običajen so koti {{DR3('pico', 'obicajen', 'plin70Rep')}}° in stopnje niso ločene. To je pričakovano: pri sprednjem pogonu poln plin v ovinku vodi v podkrmarjenje, ne v drift. Zato test nova1 (poln volan na tipkah pri 110 km/h v slogu Drseč) pri avtih s sprednjim pogonom in pri terencu zahteva samo, da je Nizka vsaj 8° nad Srednjo (razdelek 10).
- **VORTEX 4WD:** v slogu Drseč je v pasu {{DR3('vortex', 'drsec', 'drzanje70Pas', 'potem', 2)}} s. Pri Nizka kot niha (povprečje {{DZ('vortex', 'drsec', 'nizka', 'repPovp')}}°, odklon {{DZ('vortex', 'drsec', 'nizka', 'repOdklon')}}°), pri Srednja drži {{DZ('vortex', 'drsec', 'srednja', 'repPovp')}}° (odklon {{DZ('vortex', 'drsec', 'srednja', 'repOdklon')}}°), pri Visoka {{DZ('vortex', 'drsec', 'visoka', 'repPovp')}}°.
- **Lovljenje zdrsa** (obvladljivost): od {{DRS().filter(r => r.razlicica === 'potem' && r.manever === 'ujetje').length}} začetkov (6 avtov × 2 sloga × 3 stopnje × 27: tri hitrosti, trije vhodi, trije koti) jih avtopilot ni ujel prej {{UJ('prej')}}, potem {{UJ()}} (Nizka {{UJ('prej', 'nizka')}} → {{UJ('potem', 'nizka')}}, Srednja {{UJ('prej', 'srednja')}} → {{UJ('potem', 'srednja')}}, Visoka {{UJ('prej', 'visoka')}} → {{UJ('potem', 'visoka')}}). Delež ujetih se je izboljšal pri {{j.drsenjePovzetek.filter(x => +x.potem.ujetoDelez.split('/')[0] > +x.prej.ujetoDelez.split('/')[0]).length}} od 36 kombinacij avta, sloga in stopnje, ostal enak pri {{j.drsenjePovzetek.filter(x => +x.potem.ujetoDelez.split('/')[0] === +x.prej.ujetoDelez.split('/')[0]).length}} in se poslabšal pri {{j.drsenjePovzetek.filter(x => +x.potem.ujetoDelez.split('/')[0] < +x.prej.ujetoDelez.split('/')[0]).length}} (TITAN, Drseč, Nizka: {{DRr('titan', 'drsec', 'nizka').prej.ujetoDelez}} → {{DRr('titan', 'drsec', 'nizka').potem.ujetoDelez}}). Med lovljenjem se je avto potem zavrtel {{DRS().filter(r => r.razlicica === 'potem' && r.manever === 'ujetje' && r.zavrtel === '1').length}}-krat ({{DRS().filter(r => r.razlicica === 'potem' && r.manever === 'ujetje' && r.zavrtel === '1').map(r => MOD(r.vozilo).name + ', ' + (r.slog === 'drsec' ? 'Drseč' : 'Običajen') + ', ' + r.stopnja[0].toUpperCase() + r.stopnja.slice(1) + ', vhod »' + r.vhod + '«, kot ' + r.kot + '°, ' + r.kmh + ' km/h, največji kot ' + f(+r.najvec, 1) + '°').join('; ')}}), prej {{DRS().filter(r => r.razlicica === 'prej' && r.manever === 'ujetje' && r.zavrtel === '1').length}}-krat.
- **Ocena po štirih zahtevah:**
  1. *Jasno drugačen občutek stopenj:* da pri petih avtih v obeh slogih (razponi se ne prekrivajo). Pri PICO TURBO je v slogu Drseč jasno ločena samo Nizka ({{DR3('pico', 'drsec', 'plin70Rep')}}°), v slogu Običajen stopnje niso ločene.
  2. *Naraven in obvladljiv drift:* v slogu Drseč kot po vrhu ostane, zavrtenj pri plinu in držanju ni, neujetih začetkov je manj ({{UJ('prej')}} → {{UJ()}}). Občutek je treba potrditi z ročno vožnjo (razdelek 12).
  3. *Pomoč ne preprečuje naravnega prekrmarjenja:* Nizka pusti drift avtov s pogonom zadaj že v slogu Običajen, Srednja ga omeji, Visoka v slogu Običajen pusti samo {{DRR('obicajen', 'visoka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}° (namenjena je stabilnosti in je stopnja tekmecev), v slogu Drseč pa {{DRR('drsec', 'visoka', 'plin70Rep', 'potem', 1, ['kaze', 'vortex', 'tiger', 'formula', 'titan'])}}°. Kdor želi prekrmarjenje, izbere nižjo stopnjo ali slog Drseč.
  4. *Ločene stopnje po kategorijah:* da pri športnem avtu s pogonom zadaj, športnem avtu s pogonom na vsa štiri kolesa, GT, formuli in tovornjaku; izjema je PICO TURBO v slogu Običajen.
- Pospeševanje 0–100 km/h po stopnjah je v 5.3, omejitve v razdelku 11.

### 7.3 Vse vrednosti

<!--P:Pomoč pri driftu: povzetek po stopnjah (na tipkah, ravna ploskev)-->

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

Oprijem se računa za vsako kolo posebej po podlagi pod njim; ob prehodu sledi novi podlagi zvezno, na relaksacijski dolžini gume (1.6). Razmerja podlag so obstoječa in nespremenjena (`CSSURF`): bočni oprijem robnika je {{SURF(1, 'lat')}} × {{f(C.NVK.kerbLat)}}, trave {{SURF(2, 'lat')}} in peska {{SURF(3, 'lat')}} asfaltnega, vzdolžni pa {{SURF(1, 'tr')}}, {{SURF(2, 'tr')}} in {{SURF(3, 'tr')}}. Avta s slick gumami (TIGER GT, FORMULA ORKAN) imata na travi in pesku še manj oprijema (pravilo v 1.6), zato je delež asfalta po tabeli pri šestih avtih: robnik {{f(COEFn('pico', 1))}}, trava {{COR(2)}}, pesek {{COR(3)}}.

Meritev (4.1): ravna ploskev iz ene podlage, avto je ves čas na njej; pomoč Srednja in Visoka; počasi do polnega volana pri 60 km/h, zaviranje s 100 km/h do ustavitve in speljevanje do 60 km/h. Tabela kaže največji bočni pospešek, zadržan 0,5 s, in njegov delež asfalta pri isti pomoči; v besedilu sta še pospešek, zadržan 2 s, in povprečje zadnjih 4 s s polnim volanom (ustaljeno stanje).

<!--P:Podlage (pomoč Srednja in Visoka): največji bočni pospešek 60 km/h in delež asfalta, 100–0 km/h-->

- **Bočni oprijem:** trava in pesek imata manj oprijema od asfalta, robnik skoraj enako kot asfalt (razmerje je ohranjeno). Ustaljeno, s polnim volanom (Srednja), je delež asfalta potem: robnik {{SHR('robnik', 'polnVolanG4s')}}, trava {{SHR('trava', 'polnVolanG4s')}}, pesek {{SHR('pesek', 'polnVolanG4s')}}; od deleža po tabeli odstopa za največ {{f(Math.max(...SIX.flatMap(v => [[1, 'robnik'], [2, 'trava'], [3, 'pesek']].map(q => Math.abs(SHn(v, q[1], 'polnVolanG4s') - COEFn(v, q[0]))))), 3)}}. Zadržano 2 s: trava {{SHR('trava')}} (prej {{SHR('trava', 'najG2s', 'prej')}}), pesek {{SHR('pesek')}} (prej {{SHR('pesek', 'najG2s', 'prej')}}). Kratki vrhovi (0,5 s, tabela) so na travi in pesku nekoliko višji od ustaljenega stanja (TITAN na travi {{SH('titan', 'trava', 'najG', 'potem', 3)}}, ustaljeno {{SH('titan', 'trava', 'polnVolanG4s', 'potem', 3)}}); vzrok ni bil ločeno raziskan, merodajno je ustaljeno stanje. Pri Visoka so deleži podobni kot pri Srednja (trava {{POR('visoka', 'trava', 'potemBocniDelez')}} proti {{POR('srednja', 'trava', 'potemBocniDelez')}}).
- **Prehodi med podlagami** so zvezni, brez sunka (meritve v 5.7).
- **Zaviranje s 100 km/h (Srednja, z ABS):** pri avtih s slick gumami je razmerje poti trava/asfalt {{rng(['tiger', 'formula'].map(v => POr(v, 'srednja', 'trava').potemZavora100M / POr(v, 'srednja', 'asfalt').potemZavora100M), 2)}} (prej {{rng(['tiger', 'formula'].map(v => POr(v, 'srednja', 'trava').prejZavora100M / POr(v, 'srednja', 'asfalt').prejZavora100M), 2)}}), pesek/asfalt {{rng(['tiger', 'formula'].map(v => POr(v, 'srednja', 'pesek').potemZavora100M / POr(v, 'srednja', 'asfalt').potemZavora100M), 2)}} (prej {{rng(['tiger', 'formula'].map(v => POr(v, 'srednja', 'pesek').prejZavora100M / POr(v, 'srednja', 'asfalt').prejZavora100M), 2)}}). Pri drugih štirih avtih je pot skoraj enaka kot na asfaltu: trava/asfalt {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => POr(v, 'srednja', 'trava').potemZavora100M / POr(v, 'srednja', 'asfalt').potemZavora100M), 2)}} (prej {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => POr(v, 'srednja', 'trava').prejZavora100M / POr(v, 'srednja', 'asfalt').prejZavora100M), 2)}}), pesek/asfalt {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => POr(v, 'srednja', 'pesek').potemZavora100M / POr(v, 'srednja', 'asfalt').potemZavora100M), 2)}} (prej {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => POr(v, 'srednja', 'pesek').prejZavora100M / POr(v, 'srednja', 'asfalt').prejZavora100M), 2)}}). To ni realno; pomanjkljivost je obstajala že prej (11).
- **Verjeten vzrok** (izračun iz konstant; deleža obeh vplivov nista bila ločeno izmerjena): vzdolžni oprijem trave je {{SURF(2, 'tr')}} asfaltnega, kar bi pojemek zmanjšalo za {{f((1 - C.CSSURF[2].tr) * 100, 0)}} % (pri teh štirih avtih za {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => (1 - C.CSSURF[2].tr) * Math.pow(100 / 3.6, 2) / (2 * POr(v, 'srednja', 'asfalt').potemZavora100M) / G), 2)}} g od srednjega pojemka na asfaltu). Upor trave pojemek poveča: obstoječi upor kotaljenja trave (`c0`, `c1`, 1.6), pomnožen s faktorjem trave {{f(C.NVK.grassD)}} in z razmerjem novega in dosedanjega oprijema (`kD` {{rng(SIX.map(v => CL(v).kD), 3)}}; upor je bil umerjen na oprijem dosedanjega modela), je pri 100 km/h {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => (C.CSSURF[2].c0 + C.CSSURF[2].c1 * 100 / 3.6) * C.NVK.grassD * CL(v).kD / G), 2)}} g (prej {{f((C.CSSURF[2].c0 + C.CSSURF[2].c1 * 100 / 3.6) * C.NVK.grassD / G, 2)}} g), pri nižji hitrosti manj. Tako upor izgubo oprijema večinoma izravna. Pri slick gumah je vzdolžni oprijem na travi manjši še za faktor `loose`, zato je pot daljša.
- **Speljevanje do 60 km/h (Srednja):** razmerje časov trava/asfalt je {{rng(SIX.map(v => POr(v, 'srednja', 'trava').potemPospesek60S / POr(v, 'srednja', 'asfalt').potemPospesek60S), 2)}} (prej {{rng(SIX.map(v => POr(v, 'srednja', 'trava').prejPospesek60S / POr(v, 'srednja', 'asfalt').prejPospesek60S), 2)}}), pesek/asfalt {{rng(SIX.map(v => POr(v, 'srednja', 'pesek').potemPospesek60S / POr(v, 'srednja', 'asfalt').potemPospesek60S), 2)}} (prej {{rng(SIX.map(v => POr(v, 'srednja', 'pesek').prejPospesek60S / POr(v, 'srednja', 'asfalt').prejPospesek60S), 2)}}); pri speljevanju se manjši vzdolžni oprijem in upor trave seštejeta.
- **Kaj bi bilo treba popraviti:** v resnici ima suha trava precej manjši oprijem kot suh asfalt in pot zaviranja na njej je daljša; za točno razmerje je potreben vir. Popravek (manjši vzdolžni oprijem trave ali manjši upor trave pri zaviranju) bi spremenil obstoječa razmerja podlag, ki jih je bilo treba ohraniti, zato je predlagan v razdelku 14 in čaka odobritev.

## 9. AI tekmeci: profil hitrosti na suhem (odobrena sprememba)

Na vašo odobritev sem spremenil samo profil hitrosti tekmecev (`Race._prof`, `js/core.js`, vrstica {{LN('const dry = opts.phys')}}) in samo v dirkah z novo fiziko na suhi poletni cesti. Nespremenjeni ostanejo: vožnja tekmecev (`aiControl`: krmiljenje, sledenje, prehitevanje, robniki), konstante `CSK.ai*`, spretnost in gumica, zavorni profili in profili pomoči, profil dirke (`this.vprof`), igralčev profil z nadgrajenimi zavorami, boks, zastave in policija ter klasična fizika, dež, sneg in led (varovalo in golden v 10.1). Tekmeci vozijo z isto fiziko kot igralec, s pomočjo Visoka in v slogu Običajen. Igralčev avto in tekmec istega modela sta enaka: na ravni ploskvi je največja razlika bočnega pospeška (60, 100 in 160 km/h) {{f(EQ().g, 3)}} g, zavorne poti 100–0 {{f(EQ().b, 2)}} m, časa 0–100 {{f(EQ().a, 2)}} s in najvišje hitrosti {{f(EQ().t, 1)}} km/h (prej {{f(EQ('prej').g, 3)}} g, {{f(EQ('prej').b, 2)}} m, {{f(EQ('prej').a, 2)}} s in {{f(EQ('prej').t, 1)}} km/h). Razlike med igralcem in tekmeci torej ne izvirajo iz avtov.

Z vašo drugo odobritvijo (15. 12.) ima z novo fiziko na suhem lasten profil (`nv1Prof`, enako kot tekmeci) tudi igralčev avto: vozijo ga igralčev avtopilot, Samodejno zaviranje in boksni avtopilot. V letečem startu je igralec do vaše tretje odobritve (15. 12.) ostal na profilu dirke, dokler kolona ni bila čez črto; zdaj ima lasten profil že v koloni (9.6). Profil dirke (`this.vprof`) sam je nespremenjen; iz njega igra še naprej računa izgubo časa v boksu (`pitLoss`) in čas kroga pred prvim krogom (`_lapT`).

Dirke so izmerjene v štirih stanjih, z istim orodjem in pri enakih pogojih (ista semena, 7 tekmecev, 5 krogov):

- **prej**: `main` (38626f2), dosedanji model nove fizike, tekmeci na dosedanjem profilu;
- **brez**: veja pred spremembo profila (b285196), novi model, tekmeci še na dosedanjem profilu;
- **pred lastnim profilom igralca** (v orodjih `brezIgr`): veja v commitu d1ceff4, novi model, tekmeci na profilu lastnega avta, igralčeve pomoči na profilu dirke; izvoz je v mapi `brez-profila-igralca/`, surovi podatki v `surovo/*-d1ceff4.json.gz`. Profil čistega igralca (različice `cistIgralec*` in `profilVseh`) je orodje v teh meritvah določilo iz krogov, izmerjenih na d1ceff4, v ponovljenih meritvah `brez` in `potem` pa iz krogov na f3bee1f (`--krogiIz`, razdelek 13); pri teh različicah se zato to stanje z drugimi ne primerja pri istem profilu čistega igralca. Iz istega razloga se številke `brez` v teh različicah razlikujejo od prejšnje različice poročila (prejšnja meritev je ohranjena v `surovo/B-brez-d1ceff4.json.gz`); različice z avtopilotom igre so v obeh meritvah `brez` enake;
- **potem**: veja (f3bee1f), novi model, tekmeci in igralčeve pomoči na profilu lastnega avta.

Števci so opisani v 4.3: stik z zidom se šteje ob vsakem novem stiku, zavrtenje je zdrs nad 60° pri več kot 8 m/s, »s zunaj« so sekunde z vsemi štirimi kolesi zunaj ceste. Vsote so po vseh tekmecih 12 dirk (šest avtov, dve progi), če ni navedeno drugače. Surovi podatki so v `surovo/B-prej.json.gz`, `surovo/B-brez.json.gz` in `surovo/B-potem.json.gz`; primerjava prej / brez je v mapi `brez-profila/` (`primerjava.md`, `dirke.csv`, `dirke-povzetek.csv`).

### 9.1 Sprememba: profil iz oprijema avta

Igra naredi profil hitrosti (`track.speedProfile`) iz dveh števil: bočnega pospeška v ovinkih in pojemka pri zaviranju. Dosedanji profil je narejen za oprijem arkadnega modela: v dirki s poljem ima vsak model ovinke `CSK.aiLatA` ({{f(C.CSK.aiLatA, 1)}} m/s²) × `amax` avta iz `ARC` / 1,8 in zavore `CSK.aiBrakeA` ({{f(C.CSK.aiBrakeA, 1)}} m/s²) × `brakeK` avta; v dirki brez polja vozijo vsi tekmeci splošni profil ({{f(C.CSK.aiLatA, 1)}} in {{f(C.CSK.aiBrakeA, 1)}} m/s²). Novi model ima pri 100 km/h {{R('bocni100')}} g bočno (dosedanji {{R('bocni100', 'prej')}} g), zato je dosedanji profil od njega zahteval več, kot avto zmore.

Novi profil (`nv1Prof`, vrstica {{LN('function nv1Prof(')}}) vzame števila iz avta samega:

- **ovinki** = `CSK.aiLatA` × `NV1.aiLat` ({{f(NV1.aiLat, 2)}}) × oprijem gume `mu` razreda avta / (1,8 × `NVK.aL`, {{f(C.NVK.aL, 2)}}), v istem merilu kot dosedanji profil;
- **zavore** = `NV1.aiBrk` ({{f(NV1.aiBrk, 2)}}) × pojemek, ki ga osi avta zdržijo pri polni zavori (`nv1Brk`, vrstica {{LN('function nv1Brk(')}}: prenos teže naprej, razdelitev zavor in njihova moč, oprijem gume pod obremenitvijo);
- omejitev hitrosti zasuka (`CSK.aiWmax` × `CSP` avta) in krila (`aero`) ostanejo kot v profilu polja.

Pogoj (vrstica {{LN('const dry = opts.phys')}}): fizika `nova`, brez dežja, snega, mraza in mokre ceste. Profil dobi vsak tekmec, ki vozi novi model in ni srečal vode ali mraza; avto, ki ju je srečal, vozi do konca dirke dosedanji model in profil polja ali dirke. Ko igra profil izračuna znova (na primer ob dežju), se tekmeci vrnejo na profil polja ali dirke. Profil dirke (`this.vprof`) in igralčev profil ostaneta, kot sta bila; ob teži vozil (`TEZA`) in na stopnjah težavnosti novi profil dobi isti delež kot dosedanji (`opts.aiLatA`, `opts.aiBrakeA`).

`NV1.aiLat` in `NV1.aiBrk` sta izbrana tako, da novi profil od novega modela zahteva enak delež meje, kot ga je dosedanji profil zahteval od dosedanjega modela. Merjeno na vseh {{TK('veja').povzetek.profil.modelov}} modelih, ki jih vozijo tekmeci (orodje `v1-tekmeci`, del `profil`): delež je bočni pospešek profila deljen z največjim bočnim pospeškom, ki ga avto doseže na ravni ploskvi pri tej hitrosti (počasno večanje zasuka volana, pomoč AI, spretnost 1), pri zaviranju pa pojemek profila deljen s srednjim pojemkom zaustavitve 100–0 km/h. Celica: povprečje (najmanjši – največji model).

| profil, model | modelov | ovinki 60 km/h | ovinki 100 km/h | ovinki 160 km/h | zaviranje 100–0 |
|---|---:|---|---|---|---|
| prej: profil polja, dosedanji model (modeli v poljih) | {{PF('stariPolje', 'polje', 'b100').n}} | {{PFL('stariPolje', 'polje', 'b60')}} | {{PFL('stariPolje', 'polje', 'b100')}} | {{PFL('stariPolje', 'polje', 'b160')}} | {{PFL('stariPolje', 'polje', 'z100')}} |
| brez: profil polja, novi model (modeli v poljih) | {{PF('stariPoljeNaNovem', 'polje', 'b100').n}} | {{PFL('stariPoljeNaNovem', 'polje', 'b60')}} | {{PFL('stariPoljeNaNovem', 'polje', 'b100')}} | {{PFL('stariPoljeNaNovem', 'polje', 'b160')}} | {{PFL('stariPoljeNaNovem', 'polje', 'z100')}} |
| potem: novi profil, novi model (vsi modeli) | {{PF('novi', 'vsi', 'b100').n}} | {{PFL('novi', 'vsi', 'b60')}} | {{PFL('novi', 'vsi', 'b100')}} | {{PFL('novi', 'vsi', 'b160')}} | {{PFL('novi', 'vsi', 'z100')}} |
| splošni profil (dirke brez polja), dosedanji model | {{PF('stariSplosni', 'brezPolja', 'b100').n}} | {{PFL('stariSplosni', 'brezPolja', 'b60')}} | {{PFL('stariSplosni', 'brezPolja', 'b100')}} | {{PFL('stariSplosni', 'brezPolja', 'b160')}} | {{PFL('stariSplosni', 'brezPolja', 'z100')}} |
| splošni profil, novi model | {{PF('stariSplosniNaNovem', 'brezPolja', 'b100').n}} | {{PFL('stariSplosniNaNovem', 'brezPolja', 'b60')}} | {{PFL('stariSplosniNaNovem', 'brezPolja', 'b100')}} | {{PFL('stariSplosniNaNovem', 'brezPolja', 'b160')}} | {{PFL('stariSplosniNaNovem', 'brezPolja', 'z100')}} |

Pri 160 km/h so upoštevani samo avti, ki to hitrost dosežejo ({{PF('novi', 'vsi', 'b160').n}} od {{PF('novi', 'vsi', 'b100').n}} pri novem modelu); standardni odklon deleža pri 100 km/h je pri novem profilu {{f(100 * PF('novi', 'vsi', 'b100').cv, 1)}} % povprečja (dosedanji profil na dosedanjem modelu {{f(100 * PF('stariPolje', 'polje', 'b100').cv, 1)}} %).

Tekmeci v izmerjenih dirkah (modeli iz vrstic tekmecev v `primerjava.json`, »dirke«): v dirkah brez polja (pico, kaze, vortex) igra tekmecem da štiri modele in so prej vsi vozili splošni profil dirke, v dirki tiger in titan vozi sedem avtov istega modela profil polja, v dirki formula pa profil formule. Osnova profila je bočni pospešek brez kril (formula jih ima in njen profil z rastočo hitrostjo raste); meja je največji bočni pospešek modela na ravni ploskvi pri 100 km/h.

{{TEK()}}

Brez spremembe (»brez«) je dosedanji profil od novega modela v ovinkih pri 100 km/h zahteval {{f(PF('stariPoljeNaNovem', 'polje', 'b100').min)}}- do {{f(PF('stariPoljeNaNovem', 'polje', 'b100').max)}}-kratnik meje pri modelih iz polj ({{PF('stariPoljeNaNovem', 'polje', 'b100').n}} modelov) in {{f(PF('stariSplosniNaNovem', 'brezPolja', 'b100').min)}}- do {{f(PF('stariSplosniNaNovem', 'brezPolja', 'b100').max)}}-kratnik pri štirih modelih dirk brez polja, pri zaviranju s 100 km/h pa do {{f(Math.max(PF('stariPoljeNaNovem', 'polje', 'z100').max, PF('stariSplosniNaNovem', 'brezPolja', 'z100').max))}}-kratnik zaustavitve. Tekmeci so zato ovinke začenjali prehitro; posledice so v 9.2. Z novim profilom je delež meje približno tak kot prej (tabeli zgoraj).

### 9.2 Dirke s tekmeci: prej, brez, potem

Iste dirke kot v 4.3: šest avtov na Jezeru in v Toskani, 7 tekmecev, 5 krogov, osem različic, 12 dirk na različico in stanje. V različicah `osnova`, `lahka`, `tezka`, `spredaj` in `tipke` igralčev avto vozi avtopilot igre (pomoč Visoka) po profilu dirke (`this.vprof`), ki ga sprememba ne spremeni; v `cistIgralec` in `cistIgralecSpredaj` vozi po svojem najboljšem čistem profilu iz iskanja krogov (4.2), zato sta ti dve različici boljše merilo za tekmece. Razlika igralec/AI je razlika med povprečjem igralčevih letečih krogov in povprečjem tekmecev (negativna: igralec hitrejši); celice »prej → brez → potem«.

{{V3T()}}

Različica `osnova` po avtih (povprečje letečih krogov igralca / tekmecev v sekundah, mesto igralca, tekmeci v cilju od 7):

{{D3T('osnova')}}

Različica `cistIgralec`:

{{D3T('cistIgralec')}}

**Tekmeci spet vozijo čisto.** V različici `osnova` je bilo stikov tekmecev z zidom {{S3('osnova', 'aiZid')}} in sekund z vsemi štirimi kolesi zunaj ceste {{S3('osnova', 'aiIzven4s', 1)}} (prej → brez → potem). V vseh osmih različicah skupaj je bilo brez spremembe {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi', 'brez'), 0), 0)}} odstopov, {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve', 'brez'), 0), 0)}} reševanj in {{f(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel', 'brez'), 0), 0)}} zavrtenj; potem {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi'), 0), 0)}} odstopov, {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve'), 0), 0)}} reševanj in {{ZAV(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel'), 0))}}. Vsi tekmeci pridejo v cilj v {{VARS.filter(va => DSum(va, 'aiKoncalo') === DSum(va, 'tekmecev')).length}} od 8 različic (brez {{VARS.filter(va => DSum(va, 'aiKoncalo', 'brez') === DSum(va, 'tekmecev', 'brez')).length}}). Stikov z zidom je potem največ {{f(Math.max(...VARS.map(va => DSum(va, 'aiZid'))), 0)}} v eni različici (12 dirk; brez največ {{f(Math.max(...VARS.map(va => DSum(va, 'aiZid', 'brez'))), 0)}}); prej, z dosedanjim modelom, jih ni bilo ({{f(VARS.reduce((s, va) => s + DSum(va, 'aiZid', 'prej'), 0), 0)}}). Težavnost spet deluje: tekmeci so na stopnji lahka počasnejši kot na srednji in na srednji počasnejši kot na težki pri {{TEZ()}} od 12 kombinacij avta in proge (prej {{TEZ('prej')}}, brez {{TEZ('brez')}}). Spretnost tekmecev je v vseh treh stanjih enaka: {{(['lahka', 'osnova', 'tezka'].every(va => W3.every(w => SKR(va, w) === SKR(va))) ? '' : need(null, 'spretnost')) + SKR('lahka')}} (lahka), {{SKR('osnova')}} (srednja) in {{SKR('tezka')}} (težka). Gumica (najmanjša–največja v dirkah) je odziv na razmike v dirki in ostaja v istem razponu: lahka {{W3.map(w => GUM('lahka', w)).join(' → ')}}, srednja {{W3.map(w => GUM('osnova', w)).join(' → ')}}, težka {{W3.map(w => GUM('tezka', w)).join(' → ')}}.

**Hitrost tekmecev.** Od prej do potem so tekmeci v `osnova` počasnejši za {{rng([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => DCH(v, p, 'osnova', 'aiLetece', 'prej', 'potem')))), 1)}} %, ker ima novi model manjši oprijem (9.1); čisti igralec (`cistIgralec`) pa za {{rng([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => DCH(v, p, 'cistIgralec', 'igralecLetece', 'prej', 'potem')))), 1)}} %. Od brez do potem se progi razlikujeta. Na Jezeru so tekmeci v dirkah PICO TURBO, KAZE RS, VORTEX 4WD in TITAN hitrejši za {{rng(['pico', 'kaze', 'vortex', 'titan'].map(v => -DCH(v, 'jezero', 'osnova')), 1)}} %: brez spremembe so tam imeli {{(a => a.slice(0, -1).join(', ') + ' in ' + a[a.length - 1])(['pico', 'kaze', 'vortex', 'titan'].map(v => D(v, 'jezero', 'osnova', 'aiZid', 'brez', 0)))}} stikov z zidom (v tem vrstnem redu), v dirki TITAN so v cilj prišli samo {{D('titan', 'jezero', 'osnova', 'aiKoncalo', 'brez', 0)}} od 7 tekmecev. V Toskani je razlika časa tekmecev v istih dirkah {{DCHR('toskana', ['pico', 'kaze', 'vortex', 'titan'])}} % (pozitivno: počasneje): brez spremembe so tekmeci tudi tam zadevali zid ({{(a => a.slice(0, -1).join(', ') + ' in ' + a[a.length - 1])(['pico', 'kaze', 'vortex', 'titan'].map(v => D(v, 'toskana', 'osnova', 'aiZid', 'brez', 0)))}} stikov) in zapuščali cesto, a so bili v povprečju približno enako hitri kot zdaj, ko vozijo čisto. TIGER GT: tekmeci so zdaj počasnejši za {{f(DCH('tiger', 'jezero', 'osnova'), 1)}} % na Jezeru in {{f(DCH('tiger', 'toskana', 'osnova'), 1)}} % v Toskani; brez spremembe so vozili pri {{f(PV('tiger').delez.stariPoljeNaNovem.b100)}}-kratniku meje v ovinkih (100 km/h) in niso bili čisti ({{D('tiger', 'jezero', 'osnova', 'aiZid', 'brez', 0)}} in {{D('tiger', 'toskana', 'osnova', 'aiZid', 'brez', 0)}} stikov z zidom, {{D('tiger', 'jezero', 'osnova', 'aiIzven4s', 'brez', 1)}} in {{D('tiger', 'toskana', 'osnova', 'aiIzven4s', 'brez', 1)}} s zunaj), zdaj {{D('tiger', 'jezero', 'osnova', 'aiZid', 'potem', 0)}} in {{D('tiger', 'toskana', 'osnova', 'aiZid', 'potem', 0)}} stikov ({{D('tiger', 'jezero', 'osnova', 'aiIzven4s', 'potem', 1)}} in {{D('tiger', 'toskana', 'osnova', 'aiIzven4s', 'potem', 1)}} s zunaj).

**FORMULA ORKAN: sprememba je tekmece upočasnila, čeprav so bili čisti že brez nje.** Brez spremembe so tekmeci formule vozili svoj dosedanji profil na novem modelu pri {{f(PV('formula').delez.stariPoljeNaNovem.b100)}}-kratniku meje v ovinkih (100 km/h) in {{f(PV('formula').delez.stariPoljeNaNovem.z100)}}-kratniku zaustavitve, pa so bili kljub temu čisti ({{D('formula', 'jezero', 'osnova', 'aiZid', 'brez', 0)}} in {{D('formula', 'toskana', 'osnova', 'aiZid', 'brez', 0)}} stikov z zidom, {{D('formula', 'jezero', 'osnova', 'aiIzven4s', 'brez', 1)}} in {{D('formula', 'toskana', 'osnova', 'aiIzven4s', 'brez', 1)}} s zunaj) in skoraj tako hitri kot čisti igralec (ta je bil hitrejši za {{f(-DI('formula', 'jezero', 'cistIgralec', 'brez').razlikaIgralecAiPct, 1)}} % na Jezeru in {{f(-DI('formula', 'toskana', 'cistIgralec', 'brez').razlikaIgralecAiPct, 1)}} % v Toskani in je končal kot {{D('formula', 'jezero', 'cistIgralec', 'igralecMesto', 'brez', 0)}}. in {{D('formula', 'toskana', 'cistIgralec', 'igralecMesto', 'brez', 0)}}.). Z novim profilom (delež {{f(PV('formula').delez.novi.b100)}} v ovinkih in {{f(PV('formula').delez.novi.z100)}} pri zaustavitvi) so počasnejši za {{f(DCH('formula', 'jezero', 'osnova'), 1)}} % na Jezeru in {{f(DCH('formula', 'toskana', 'osnova'), 1)}} % v Toskani, čisti igralec pa je od njih hitrejši za {{f(-DI('formula', 'jezero', 'cistIgralec').razlikaIgralecAiPct, 1)}} % in {{f(-DI('formula', 'toskana', 'cistIgralec').razlikaIgralecAiPct, 1)}} %, približno toliko kot prej na `main` ({{f(-DI('formula', 'jezero', 'cistIgralec', 'prej').razlikaIgralecAiPct, 1)}} % in {{f(-DI('formula', 'toskana', 'cistIgralec', 'prej').razlikaIgralecAiPct, 1)}} %). Zakaj so bili tekmeci formule pri deležu nad 1 čisti, ni izmerjeno; prav tako ni izmerjeno, ali bi bil za avte s krili pravi višji delež. Novi profil da vsem avtom približno enak delež meje; izjeme za avte s krili nisem dodal, ker zanjo nimam meritve (9.5).

**`osnova`: igralčev avtopilot.** Pred lastnim profilom igralca je avtopilot v `osnova` vozil profil dirke (`this.vprof`), ki ni prilagojen novemu modelu, in zadeval zid. Stikov igralca z zidom v 12 dirkah je {{S4('osnova', 'igralecZid')}} (prej → brez → pred lastnim profilom igralca → potem), največ v eni dirki potem {{f(Math.max(...DAll('osnova').map(x => x.igralecZid)), 0)}} (pred lastnim profilom igralca {{f(Math.max(...DAll('osnova', 'brezIgr').map(x => x.igralecZid)), 0)}}). Hitrejši od povprečja tekmecev je avtopilot potem v {{DAll('osnova').filter(x => x.razlikaIgralecAiPct < 0).length}} od 12 dirk (prej {{DAll('osnova', 'prej').filter(x => x.razlikaIgralecAiPct < 0).length}}, brez {{DAll('osnova', 'brez').filter(x => x.razlikaIgralecAiPct < 0).length}}, pred lastnim profilom igralca {{DAll('osnova', 'brezIgr').filter(x => x.razlikaIgralecAiPct < 0).length}}) in zmaga {{DAll('osnova').filter(x => x.igralecMesto === 1).length}}-krat (prej {{DAll('osnova', 'prej').filter(x => x.igralecMesto === 1).length}}-krat, pred lastnim profilom igralca {{DAll('osnova', 'brezIgr').filter(x => x.igralecMesto === 1).length}}-krat). Stikov tekmecev z zidom v `osnova` je {{S4('osnova', 'aiZid')}}, trkov tekmecev z avti {{S4('osnova', 'aiTrkiAvti')}}.

**`cistIgralec`: igralec, ki vozi čisto.** Potem je čisti igralec hitrejši od povprečja tekmecev v {{DAll('cistIgralec').filter(x => x.razlikaIgralecAiPct < 0).length}} od 12 dirk (izjema {{((z => z.length === 1 && z[0].vozilo === 'pico' && z[0].proga === 'toskana')(DAll('cistIgralec').filter(x => x.razlikaIgralecAiPct >= 0)) ? '' : need(null, 'izjema cist')) + 'PICO TURBO v Toskani, ' + DP('pico', 'toskana', 'cistIgralec')}}), od najhitrejšega tekmeca v {{DAll('cistIgralec').filter(x => x.razlikaIgralecNajhitrejsiAi < 0).length}} in zmaga v {{DAll('cistIgralec').filter(x => x.igralecMesto === 1).length}}. Prej je bil hitrejši od povprečja v {{DAll('cistIgralec', 'prej').filter(x => x.razlikaIgralecAiPct < 0).length}}, od najhitrejšega v {{DAll('cistIgralec', 'prej').filter(x => x.razlikaIgralecNajhitrejsiAi < 0).length}} in zmagal v {{DAll('cistIgralec', 'prej').filter(x => x.igralecMesto === 1).length}} od 12 dirk, brez spremembe v {{DAll('cistIgralec', 'brez').filter(x => x.razlikaIgralecAiPct < 0).length}}, {{DAll('cistIgralec', 'brez').filter(x => x.razlikaIgralecNajhitrejsiAi < 0).length}} in {{DAll('cistIgralec', 'brez').filter(x => x.igralecMesto === 1).length}}. S prvega mesta na startu (`cistIgralecSpredaj`) zmaga v {{DAll('cistIgralecSpredaj').filter(x => x.igralecMesto === 1).length}} od 12 (prej {{DAll('cistIgralecSpredaj', 'prej').filter(x => x.igralecMesto === 1).length}}, brez {{DAll('cistIgralecSpredaj', 'brez').filter(x => x.igralecMesto === 1).length}}). Stikov čistega igralca z zidom je {{S3('cistIgralec', 'igralecZid')}}.

V mešanih dirkah (PICO TURBO, KAZE RS, VORTEX 4WD) so prej vsi tekmeci vozili isti splošni profil, zdaj vsak profil svojega avta, zato so tekmeci z boljšim avtom hitrejši od tistih s slabšim. Zmagovalci v `cistIgralec` (dirke PICO TURBO, KAZE RS, VORTEX 4WD v tem vrstnem redu): Jezero {{['pico', 'kaze', 'vortex'].map(v => { const z = ZMAG(v, 'jezero'); return z === 'igralec' ? 'igralec' : 'tekmec ' + need(({ pico: 'PICO TURBO', kaze: 'KAZE RS', vortex: 'VORTEX 4WD', strega: '`strega`' })[z], 'ime ' + z); }).join(', ')}}; Toskana {{['pico', 'kaze', 'vortex'].map(v => { const z = ZMAG(v, 'toskana'); return z === 'igralec' ? 'igralec' : 'tekmec ' + need(({ pico: 'PICO TURBO', kaze: 'KAZE RS', vortex: 'VORTEX 4WD', strega: '`strega`' })[z], 'ime ' + z); }).join(', ')}} ({{(['jezero', 'toskana'].every(p => ['pico', 'kaze', 'vortex'].every(v => ZMAG(v, p, 'cistIgralec', 'prej') === 'igralec')) ? '' : need(null, 'prej povsod igralec')) + 'prej povsod igralec'}}). VORTEX 4WD ima med štirimi modeli teh dirk največjo mejo pri 100 km/h ({{f(PV('vortex').novModel.b100)}} g; KAZE RS {{f(PV('kaze').novModel.b100)}}, `strega` {{f(PV('strega').novModel.b100)}}, PICO TURBO {{f(PV('pico').novModel.b100)}} g) in zato najhitrejši profil (ovinki {{f(PV('vortex').profili.novi.lat / G)}} g; {{f(PV('kaze').profili.novi.lat / G)}}, {{f(PV('strega').profili.novi.lat / G)}} in {{f(PV('pico').profili.novi.lat / G)}} g). Proti tekmecem z istim avtom je čisti igralec potem hitrejši v {{[].concat(...['jezero', 'toskana'].map(p => SIX.map(v => ISTI(v, p)))).filter(x => x < 0).length}} od 12 dirk, za {{rng([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => -ISTI(v, p)))), 1)}} % (prej {{rng([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => -ISTI(v, p, 'cistIgralec', 'prej')))), 1)}} %, brez {{rng([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => -ISTI(v, p, 'cistIgralec', 'brez')))), 1)}} %; povprečje letečih krogov tekmecev istega modela, v dirkah TIGER GT, FORMULA ORKAN in TITAN vseh sedmih).

**Prednost čistega igralca je manjša kot prej**, čeprav vozijo tekmeci približno enak delež meje kot prej (pri 100 km/h prej {{rng(['vortex', 'kaze', 'strega', 'pico'].map(m => PV(m).delez.stariSplosni.b100).concat(['tiger', 'formula', 'titan'].map(m => PV(m).delez.stariPolje.b100)), 2)}}, potem {{rng(['vortex', 'kaze', 'strega', 'pico', 'tiger', 'formula', 'titan'].map(m => PV(m).delez.novi.b100), 2)}}; 9.1). Vzrok ni izmerjen. Igralčev čisti profil je iskanje krogov (4.2) poiskalo za vsak model znova: na dosedanjem modelu je bil bočni množitelj `kL` {{rng(DAll('cistIgralec', 'prej').map(x => x.profilIgralca.kL), 2)}}, na novem {{rng(DAll('cistIgralec').map(x => x.profilIgralca.kL), 2)}} splošnega profila. Domneva, ki je nisem preveril: novi model vožnjo čez mejo kaznuje bolj kot dosedanji, zato je najhitrejši čist profil bliže meji in s tem bliže profilu tekmecev. Ali bi nižji `NV1.aiLat` (tekmeci počasnejši v ovinkih) vrnil dosedanje razmerje, ni izmerjeno (9.5).

**`profilVseh` potem ni primerljiv s prej.** V tej različici merilno orodje z igralčevima `kL` in `kB` pomnoži profil vseh avtov; potem to pomanjša tudi lasten profil tekmecev, ki je že prilagojen avtu. Razlika časa tekmecev proti `osnova` je zato {{rng([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => (DI(v, p, 'profilVseh').aiLetece - DI(v, p, 'osnova').aiLetece) / DI(v, p, 'osnova').aiLetece * 100))), 1)}} % (pozitivno: počasneje). V tabelah je samo zaradi popolnosti.

### 9.3 Škoda in dotiki

Škodo in dotike sem izmeril z orodjem `tools/nova/v1-tekmeci.js` (dela `skoda` in `dotiki`). Orodje požene iste dirke kot meritev v 9.2 (`tools/nova/v1-meritve.js`: iste različice, nastavitve in semena), med dirko pa stanje avtov samo bere: ne žreba naključnih števil in ničesar ne ponastavi. Da so dirke res iste, sem preveril: vse vrednosti, ki jih meritev zapiše za dirko (nastavitve ter izidi igralca, tekmecev in vsakega avta), so v dirkah orodja enake kot v meritvi 9.2 v {{RQ('veja', 'B-potem').same}} od {{RQ('veja', 'B-potem').n}} dirk potem, v {{RQ('brez', 'B-brez').same}} od {{RQ('brez', 'B-brez').n}} brez in v {{RQ('main', 'B-prej').same}} od {{([['veja', 'B-potem'], ['brez', 'B-brez'], ['main', 'B-prej'], ['brezVar', 'B-brez']].every(([n, b]) => (q => q.n === 96 && q.same === q.n && q.miss === 0 && q.diff === 0)(RQ(n, b))) ? '' : need(null, 'RQ')) + RQ('main', 'B-prej').n}} prej. Orodje pri vsaki dirki preveri še, da je dogodkov dotika (spodaj) toliko, kolikor trkov med avti našteje meritev, da je končna škoda vsakega avta enaka začetni in vsem spremembam med dirko, da je enaka škodi, ki jo zapiše meritev (na 0,01), in da se ujemajo avti (modeli in igralec); vse to drži v {{TK('veja').povzetek.preverbe.vRedu}} od {{TK('veja').povzetek.preverbe.dirk}} dirk potem, v {{TK('brez').povzetek.preverbe.vRedu}} od {{TK('brez').povzetek.preverbe.dirk}} brez in v {{TK('main').povzetek.preverbe.vRedu}} od {{(['veja', 'brez', 'main', 'brezVar'].every(n => (p => p.dirk === 96 && p.vRedu === 96)(TK(n).povzetek.preverbe)) ? '' : need(null, 'preverbe')) + TK('main').povzetek.preverbe.dirk}} prej.

Stanje brez sem izmeril dvakrat: na commitu b285196 (`tekmeci-brez`) in na tej veji z orodjem, ki v kopiji kode igre, ki jo naloži sam, izklopi lasten profil tekmecev (`--varianta brez`, `tekmeci-brezVar`). Dirke druge meritve so enake dirkam meritve brez v 9.2 v {{RQ('brezVar', 'B-brez').same}} od {{RQ('brezVar', 'B-brez').n}}; razlike med brez in potem torej izvirajo samo iz lastnega profila tekmecev. Surovi podatki so v `surovo/tekmeci-main.json.gz` (prej), `surovo/tekmeci-brez.json.gz` in `surovo/tekmeci-brezVar.json.gz` (brez) ter `surovo/tekmeci-veja.json.gz` (potem), tabele po dirkah v mapi `tekmeci/`.

Opredelitve (kot v orodju). Škoda avta je število od 0 do 1 (v tabelah v odstotkih). Če ima poškodovani avto v koraku stik z drugim avtom, orodje prirast škode pripiše najbližjemu drugemu avtu s stikom v istem koraku (igralcu ali tekmecu); sicer zidu, če ima avto stik z zidom, sicer »drugo«. Igra v vsakem koraku zapiše največji sunek stika z drugim avtom (`hitCar`). Dogodek dotika je trenutek, ko sunek pri tekmecu preseže 3, v prejšnjem koraku pa ni bil nad 3; drugi avto je najbližji avto s sunkom nad 3. Stik dveh tekmecev je tako dogodek pri obeh, stik tekmeca z igralcem en dogodek. V tabelah stikov sta dogodka istega stika združena (isti čas, zamenjana avta; pri združevanju sem preveril, da se ujemajo bočni in vzdolžni razmik, zavori in razlika hitrosti). Bočni razmik je razlika oddaljenosti obeh avtov od sredine ceste: pod 1,4 m je stik vzdolžen, sicer ob strani. Pri vzdolžnem stiku je zadnji avto tisti, ki je po prevoženi razdalji dirke za drugim. Vrstni red štejem samo, kadar se razlika prevoženih razdalj ujema z vzdolžnim delom ravne razdalje med središčema avtov (na 3 m); sicer je »vrstni red ni jasen«, ker razlika prevoženih razdalj takrat ne pove, kateri avto je zadaj: tako je pri stiku z avtom, ki je krog zadaj, ali kadar se prevožena razdalja avta ne ujema več z njegovim mestom na progi (igra jo v koraku 1/120 s spremeni za največ 3 m). Zaviral: vhod zavore nad 0,05. Razlika hitrosti: razlika velikosti hitrosti obeh avtov (km/h). 1. krog: od starta do konca prvega kroga. Tabele dotikov v mapi `tekmeci/` (`*-dotiki*.csv`) štejejo dogodke, ne stikov; njihov stolpec `odZadaj` šteje vrstni red brez preverbe ujemanja razdalj.

{{SK3('osnova')}}

{{SK3('cistIgralec')}}

**Škoda tekmecev.** Brez spremembe so bili tekmeci v `osnova` v povprečju poškodovani {{f(TS('brez').skoda.tekmeci.povprecjePct)}} %, od tega {{f(TS('brez').skoda.tekmeci.pripisPct.zid)}} odstotne točke od zidu. Potem je škoda {{f(TS('veja').skoda.tekmeci.povprecjePct)}} % (prej {{f(TS('main').skoda.tekmeci.povprecjePct)}} %), od tega {{f(TS('veja').skoda.tekmeci.pripisPct.igralec)}} točke od igralca, {{f(TS('veja').skoda.tekmeci.pripisPct.AI)}} od drugih tekmecev in {{f(TS('veja').skoda.tekmeci.pripisPct.zid)}} od zidu. Pred lastnim profilom igralca je bila škoda tekmecev v `osnova` {{f(TS('brezIgr').skoda.tekmeci.povprecjePct)}} %, od tega {{f(TS('brezIgr').skoda.tekmeci.pripisPct.igralec)}} točke od igralca na profilu dirke (9.2). Največ škode je v treh dirkah na Jezeru: KAZE RS ({{(z => z.map(x => x.vozilo + '/' + x.proga).join() === 'kaze/jezero,vortex/jezero,titan/jezero' ? '' : need(null, 'najvec skode osnova'))(DAll('osnova').slice().sort((a, b) => b.aiSkodaPovp - a.aiSkodaPovp).slice(0, 3)) + D('kaze', 'jezero', 'osnova', 'aiSkodaPovp', 'potem', 1)}} % v povprečju, en tekmec {{D('kaze', 'jezero', 'osnova', 'aiSkodaMax', 'potem', 0)}} %; igralec {{D('kaze', 'jezero', 'osnova', 'igralecTrki', 'potem', 0)}} trkov s tekmeci in {{D('kaze', 'jezero', 'osnova', 'igralecZid', 'potem', 0)}} stikov z zidom), VORTEX 4WD ({{D('vortex', 'jezero', 'osnova', 'aiSkodaPovp', 'potem', 1)}} % v povprečju, en tekmec {{D('vortex', 'jezero', 'osnova', 'aiSkodaMax', 'potem', 0)}} %; igralec {{D('vortex', 'jezero', 'osnova', 'igralecTrki', 'potem', 0)}} trkov s tekmeci in {{D('vortex', 'jezero', 'osnova', 'igralecZid', 'potem', 0)}} stikov z zidom) in TITAN ({{D('titan', 'jezero', 'osnova', 'aiSkodaPovp', 'potem', 1)}} % v povprečju, en tekmec {{D('titan', 'jezero', 'osnova', 'aiSkodaMax', 'potem', 0)}} %; igralec {{D('titan', 'jezero', 'osnova', 'igralecTrki', 'potem', 0)}} trkov s tekmeci in {{D('titan', 'jezero', 'osnova', 'igralecZid', 'potem', 0)}} stikov z zidom); po dirkah {{rng(DAll('osnova').map(x => x.aiSkodaPovp), 1)}} % (prej {{rng(DAll('osnova', 'prej').map(x => x.aiSkodaPovp), 1)}} %). Ko igralec vozi čisto (`cistIgralec`), je škoda tekmecev potem {{f(TS('veja', 'cistIgralec').skoda.tekmeci.povprecjePct)}} % (prej {{f(TS('main', 'cistIgralec').skoda.tekmeci.povprecjePct)}} %, brez {{f(TS('brez', 'cistIgralec').skoda.tekmeci.povprecjePct)}} %), od igralca {{f(TS('veja', 'cistIgralec').skoda.tekmeci.pripisPct.igralec)}} točke, po dirkah {{rng(DAll('cistIgralec').map(x => x.aiSkodaPovp), 1)}} %.


**Polna škoda.** Število tekmecev s polno škodo (100 %) ob koncu dirke je bilo brez spremembe {{SKF('brez')}} v `osnova` in {{SKF('brez', 'cistIgralec')}} v `cistIgralec` (od {{(DSum('cistIgralec', 'tekmecev', 'brez') === DSum('osnova', 'tekmecev', 'brez') ? '' : need(null, 'tekmecev brez')) + f(DSum('osnova', 'tekmecev', 'brez'), 0)}} v vsaki različici). Odstopov je bilo {{f(DSum('osnova', 'aiOdstopi', 'brez'), 0)}} v `osnova` in {{(['osnova', 'cistIgralec'].every(va => DSum(va, 'tekmecev', 'brez') - DSum(va, 'aiKoncalo', 'brez') === DSum(va, 'aiOdstopi', 'brez') && TK('brez').vrstice.dirke.filter(x => x.razlicica === va).every(x => (x.vozilo === 'titan' && x.proga === 'jezero') || x.R.ai.odstopi === 0) && TK('brez').vrstice.dirke.filter(x => x.razlicica === va).every(x => x.skoda.poAvtu.every((c, i) => c.igralec || x.R.avti[i].koncal || (x.R.avti[i].odstop && c.konec >= 1 - 1e-9)))) ? '' : need(null, 'polna skoda brez')) + f(DSum('cistIgralec', 'aiOdstopi', 'brez'), 0)}} v `cistIgralec`, vsi v dirkah TITAN na Jezeru; vsi tekmeci, ki so odstopili, so imeli polno škodo, vsi drugi so prišli v cilj. Polna škoda sama dirke torej ne konča: v dirki VORTEX 4WD na Jezeru (`osnova`, brez spremembe) so imeli polno škodo vsi tekmeci in vsi so prišli v cilj{{(((x) => x.skoda.poAvtu.filter(c => !c.igralec && c.konec >= 1 - 1e-9).length === 7 && x.R.ai.koncalo === 7 && x.R.tekmecev === 7)(need(TK('brez').vrstice.dirke.find(x => x.vozilo === 'vortex' && x.proga === 'jezero' && x.razlicica === 'osnova'), 'vortex jezero brez')) ? '' : need(null, 'vortex polna skoda')) + '.'}} Zakaj so odstopili samo nekateri, nisem raziskal. Potem je število tekmecev s polno škodo {{SKF('veja')}} v `osnova` in {{SKF('veja', 'cistIgralec')}} v `cistIgralec` (prej {{SKF('main')}} in {{SKF('main', 'cistIgralec')}}); v cilj pridejo vsi ({{(['osnova', 'cistIgralec'].every(va => DSum(va, 'aiKoncalo') === DSum(va, 'tekmecev')) ? '' : need(null, 'vsi v cilju')) + f(DSum('osnova', 'aiKoncalo'), 0)}} od {{f(DSum('osnova', 'tekmecev'), 0)}} v `osnova` in {{f(DSum('cistIgralec', 'aiKoncalo'), 0)}} od {{f(DSum('cistIgralec', 'tekmecev'), 0)}} v `cistIgralec`).

**Dotiki.** Dogodkov dotika je bilo v `osnova` {{[['main', 'osnova'], ['brez', 'osnova'], ['veja', 'osnova']].map(([n, va]) => f(TS(n, va).dotiki.n, 0)).join(' → ')}} (prej → brez → potem), v `cistIgralec` {{([['main', 'prej'], ['brez', 'brez'], ['veja', 'potem']].every(([n, w]) => ['osnova', 'cistIgralec'].every(va => TS(n, va).dotiki.n === DSum(va, 'aiTrkiAvti', w))) && ['main', 'brez', 'veja'].every(n => ['osnova', 'cistIgralec'].every(va => DOT(n, va).brezPartnerja === 0)) ? '' : need(null, 'dotiki 9.2')) + [['main', 'cistIgralec'], ['brez', 'cistIgralec'], ['veja', 'cistIgralec']].map(([n, va]) => f(TS(n, va).dotiki.n, 0)).join(' → ')}}; to so isti »trki med avti« kot v 9.2 in noben dogodek ni brez drugega avta. Tabeli štejeta stike (dogodka istega stika dveh tekmecev sta en stik):

{{DOTT('osnova')}}

{{DOTT('cistIgralec')}}

**Stiki med tekmeci.** Potem je bilo stikov med tekmeci {{DOT('veja', 'osnova').stiki}} v `osnova` in {{DOT('veja', 'cistIgralec').stiki}} v `cistIgralec` (brez {{DOT('brez', 'osnova').stiki}} in {{DOT('brez', 'cistIgralec').stiki}}, prej {{DOT('main', 'osnova').stiki}} in {{DOT('main', 'cistIgralec').stiki}}), od tega v 1. krogu {{DOT('veja', 'osnova').k1}} in {{DOT('veja', 'cistIgralec').k1}} (prej {{DOT('main', 'osnova').k1}} in {{DOT('main', 'cistIgralec').k1}}). Pri vseh {{DOT('veja', 'osnova').vzd}} in {{(['osnova', 'cistIgralec'].every(va => DOT('veja', va).zadZav === DOT('veja', va).vzd) ? '' : need(null, 'zadnji zaviral')) + DOT('veja', 'cistIgralec').vzd}} vzdolžnih stikih z jasnim vrstnim redom je zaviral zadnji avto (prej pri {{DOT('main', 'osnova').zadZav}} od {{DOT('main', 'osnova').vzd}} in {{DOT('main', 'cistIgralec').zadZav}} od {{DOT('main', 'cistIgralec').vzd}}), pri {{DOT('veja', 'osnova').sprZav}} in {{DOT('veja', 'cistIgralec').sprZav}} tudi sprednji. Domneva, ki je nisem preveril: razdalja, na kateri tekmec sledi drugemu (`aiFol`, `NVK.aiFolM`, `RB_FOL`), ni prilagojena daljši zavorni poti novega modela (9.1), zato zadnji tekmec zavira prepozno. Stike nos v rep kaže tudi preizkus s tekmeci na Spa (9.4).

**Razlika hitrosti.** 90. centil razlike hitrosti pri stikih med tekmeci je potem {{(['osnova', 'cistIgralec'].every(va => Math.abs(DOT('veja', va).p90 - ST0().dv2) < 1e-9) ? '' : need(null, 'p90 = ST0')) + f(ST0().dv2, 1)}} km/h v obeh različicah (brez {{f(DOT('brez', 'osnova').p90, 1)}} in {{f(DOT('brez', 'cistIgralec').p90, 1)}}, prej {{f(DOT('main', 'osnova').p90, 1)}} in {{f(DOT('main', 'cistIgralec').p90, 1)}}). To je razlika pri drugem od dveh stikov VORTEX 4WD in KAZE RS v Toskani, {{f(ST0().t2, 1)}} s po startu; pri prvem, {{f(ST0().t1, 1)}} s po startu, je bila razlika {{f(ST0().dv1, 1)}} km/h. V obeh stikih je VORTEX 4WD od zadaj zadel KAZE RS{{(TK('veja').vrstice.dirke.filter(x => x.proga === 'toskana' && ['osnova', 'cistIgralec'].includes(x.razlicica) && ['pico', 'kaze', 'vortex'].includes(x.vozilo)).every(x => x.dotiki.dogodki.filter(e => e.t < 3).length === 4 && x.dotiki.dogodki.filter(e => e.t < 3).every(e => (e.me === 'vortex' && e.o === 'kaze' && e.gap > 0) || (e.me === 'kaze' && e.o === 'vortex' && e.gap < 0))) ? '' : need(null, 'vortex zadaj')) + '.'}} Oba stika sta enaka v vseh treh dirkah mešanega polja v Toskani (igralec PICO TURBO, KAZE RS ali VORTEX 4WD), v obeh različicah in tudi brez spremembe profila, prej pa ju ni bilo: ne izvirata iz lastnega profila tekmecev, ampak se pojavita z novim modelom.

**Igralec.** V `osnova` je imel igralec potem {{DOT('veja', 'osnova').pl.n}} stikov s tekmeci (prej {{DOT('main', 'osnova').pl.n}}, brez {{DOT('brez', 'osnova').pl.n}}), od tega {{DOT('veja', 'osnova').pl.k1}} v 1. krogu in {{DOT('veja', 'osnova').pl.strani}} ob strani. Od zadaj je igralec zadel tekmeca {{DOT('veja', 'osnova').pl.igrVTek}}-krat (pri tem je zaviral {{DOT('veja', 'osnova').pl.igrZav}}-krat), tekmec igralca {{DOT('veja', 'osnova').pl.tekVIgr}}-krat (zaviral {{DOT('veja', 'osnova').pl.tekZav}}-krat); pri {{DOT('veja', 'osnova').pl.nej}} stikih vrstni red ni jasen. Škoda igralčevega avta v `osnova` je potem {{f(TS('veja').skoda.igralec.povprecjePct)}} % na dirko (prej {{f(TS('main').skoda.igralec.povprecjePct)}} %, brez {{f(TS('brez').skoda.igralec.povprecjePct)}} %), od tega {{f(TS('veja').skoda.igralec.pripisPct.zid)}} točke od zidu; pred lastnim profilom igralca, ko je avtopilot vozil profil dirke, je bila {{f(TS('brezIgr').skoda.igralec.povprecjePct)}} %, od tega {{f(TS('brezIgr').skoda.igralec.pripisPct.zid)}} točke od zidu (9.2). Ko igralec vozi čisto (`cistIgralec`), je stikov z igralcem potem {{DOT('veja', 'cistIgralec').pl.n}} (prej {{DOT('main', 'cistIgralec').pl.n}}, brez {{DOT('brez', 'cistIgralec').pl.n}}). Tudi v preizkusu na Spa (9.4) igralec (avtopilot) pogosteje zadene tekmeca od zadaj kot tekmec njega.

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

**Dotiki z več semeni.** Orodje `tools/nova/v1-tekmeci.js` ponovi `pack()` iz testa s sedmimi semeni: seme 0 je dirka testa, semena 1–6 so drug žreb (seme dirke 9 + s in druga naključna števila). Dotike, zdrse in robnike šteje enako kot test in se v semenu 0 {{([['veja', 'spa', 'nova', '-', 30, 0, 13, '14.2'], ['veja', 'spa', 'nova', 'brezIgr', 48, 1, 13, '15.1'], ['veja', 'bathurst', 'nova', 'brezIgr', 24, 0, 13, '13.4'], ['veja', 'spa', 'cs', '-', 13, 0, 13, '0.5'], ['veja', 'bathurst', 'nova', '-', 20, 0, 13, '12.9'], ['veja', 'bathurst', 'cs', '-', 6, 0, 13, '0.8'], ['veja', 'spa', 'nova', 'brez', 94, 4, 12, '7.3'], ['veja', 'bathurst', 'nova', 'brez', 92, 4, 13, '10.3'], ['main', 'spa', 'nova', '-', 10, 0, 13, '12.8'], ['main', 'bathurst', 'nova', '-', 4, 0, 13, '9.6'], ['main', 'spa', 'cs', '-', 13, 0, 13, '0.5'], ['main', 'bathurst', 'cs', '-', 6, 0, 13, '0.8']].every(([n, p, fz, va, d, z, m, r]) => (x => !!x && x.dotiki === d && x.zdrsi === z && x.premika === m && x.n === 13 && x.nan === false && (100 * x.robnik).toFixed(1) === r)(TK(n).vrstice.preizkus.find(x => x.proga === p && x.fizika === fz && x.varianta === va && x.seme === 0))) && [['veja', 'nova', '-', '160.4'], ['veja', 'nova', 'brezIgr', '154.4'], ['veja', 'nova', 'brez', '154.4'], ['veja', 'cs', '-', '133.2'], ['main', 'nova', '-', '132.6'], ['main', 'cs', '-', '133.2']].every(([n, fz, va, t]) => TKR(n, fz, va).krog2.toFixed(1) === t) ? '' : need(null, 'seme 0 = izpis testa')) + 'ujema'}} z vsemi tremi izpisi zgoraj (dotiki, zdrsi, premikanje in robniki v dirkah ter čas kroga; preverbe z `aiKerb` orodje ne ponavlja). Meja je 1,5-kratnik dotikov s klasično fiziko istega semena, več 20; »v meji« šteje semena, ki ji ustrežejo. Robnik je povprečje sedmih semen (test izpiše samo seme 0), zdrsi so največje število v enem semenu. Stanja: prej je main; brez je veja z izklopljenim lastnim profilom tekmecev in igralca, ki se v semenu 0 ujema s testom na b285196; »pred lastnim profilom igralca« je veja z izklopljenim lastnim profilom igralca, ki se v semenu 0 ujema s testom na d1ceff4; potem je veja (f3bee1f); v stanju potem ima lasten profil (iz `nv1Prof`, kot tekmeci) tudi igralčev avtopilot. Klasična fizika je na veji in na main {{(['spa', 'bathurst'].every(p => ['dotiki', 'zdrsi', 'robnikPct', 'povp'].every(k => TPZ('veja', p, 'cs')[k] === TPZ('main', p, 'cs')[k])) ? '' : need(null, 'cs veja = main')) + 'enaka'}}.

{{PZT()}}

**Stiki.** Dotiki iz preglednice, združeni v stike (povprečje na seme): dotiki v istem koraku, pri katerih imajo avti isto točko stika, so en stik. Točka stika je pri avtu nos, če je več kot 0,3 dolžine avta pred njegovim središčem, rep, če je toliko za njim, sicer bok. »Nos v rep« je nos enega avta v repu drugega; pri stikih z igralcem je ločeno, kdo je koga zadel od zadaj. »Brez drugega avta« so dotiki, pri katerih orodje ni našlo drugega avta z isto točko stika.

{{PZST()}}

**Dotiki na Spa (z lastnim profilom igralca zeleno).** Z dirko testa je dotikov potem {{TPZ('veja', 'spa', 'nova').dotiki.split(' ')[0]}} pri meji {{TPZ('veja', 'spa', 'nova').meja.split(' ')[0].replace('.', ',')}}; brez spremembe jih je {{TPZ('veja', 'spa', 'nova', 'brez').dotiki.split(' ')[0]}}, prej {{TPZ('main', 'spa', 'nova').dotiki.split(' ')[0]}}. V povprečju sedmih semen je sprememba dotike na Spa zmanjšala z {{f(TPZ('veja', 'spa', 'nova', 'brez').povp, 1)}} na {{f(TPZ('veja', 'spa', 'nova').povp, 1)}} (prej {{f(TPZ('main', 'spa', 'nova').povp, 1)}}, klasična {{f(TPZ('veja', 'spa', 'cs').povp, 1)}}), v meji je {{TPZ('veja', 'spa', 'nova').vMeji.replace('/', ' od ')}} semen (brez {{TPZ('veja', 'spa', 'nova', 'brez').vMeji.replace('/', ' od ')}}, prej {{TPZ('main', 'spa', 'nova').vMeji.replace('/', ' od ')}}). Na Bathurstu se je število zmanjšalo z {{f(TPZ('veja', 'bathurst', 'nova', 'brez').povp, 1)}} na {{f(TPZ('veja', 'bathurst', 'nova').povp, 1)}}, v meji je {{TPZ('veja', 'bathurst', 'nova').vMeji.replace('/', ' od ')}} semen z dirko testa vred (brez {{TPZ('veja', 'bathurst', 'nova', 'brez').vMeji.replace('/', ' od ')}}, prej {{TPZ('main', 'bathurst', 'nova').vMeji.replace('/', ' od ')}}). Zdrsov je na Spa z dirko testa {{TPZ('veja', 'spa', 'nova').zdrsi.split(' ')[0]}} (brez {{TPZ('veja', 'spa', 'nova', 'brez').zdrsi.split(' ')[0]}}), premikajo se vsi avti (brez {{TK('veja').vrstice.preizkus.find(x => x.proga === 'spa' && x.fizika === 'nova' && x.varianta === 'brez' && x.seme === 0).premika}} od 13). Pred lastnim profilom igralca (različica `brezIgr`) je bilo z dirko testa na Spa {{TPZ('veja', 'spa', 'nova', 'brezIgr').dotiki.split(' ')[0]}} dotikov, v meji {{TPZ('veja', 'spa', 'nova', 'brezIgr').vMeji.replace('/', ' od ')}} semen na Spa in {{TPZ('veja', 'bathurst', 'nova', 'brezIgr').vMeji.replace('/', ' od ')}} na Bathurstu.

Na Spa je potem {{f(PZS('veja', 'spa', 'nova').contacts, 1)}} stikov na seme (brez {{f(PZS('veja', 'spa', 'nova', 'brez').contacts, 1)}}, prej {{f(PZS('main', 'spa', 'nova').contacts, 1)}}, klasična {{f(PZS('veja', 'spa', 'cs').contacts, 1)}}): {{f(PZS('veja', 'spa', 'nova').aiai, 1)}} med tekmeci, od tega {{f(PZS('veja', 'spa', 'nova').rearEnd, 1)}} nos v rep, in {{f(PZS('veja', 'spa', 'nova').ply, 1)}} z igralcem, od tega {{f(PZS('veja', 'spa', 'nova').plRear, 1)}}-krat igralec v rep tekmeca in {{f(PZS('veja', 'spa', 'nova').aiIntoPl, 1)}}-krat tekmec v rep igralca. Nos enega avta v repu drugega je {{(x => f(100 * (x.rearEnd + x.plRear + x.aiIntoPl) / x.contacts, 0))(PZS('veja', 'spa', 'nova'))}} % stikov (na Bathurstu {{(x => f(100 * (x.rearEnd + x.plRear + x.aiIntoPl) / x.contacts, 0))(PZS('veja', 'bathurst', 'nova'))}} %). Igralčev avtopilot zdaj vozi lasten profil svojega avta (`nv1Prof`, kot tekmeci); v orodju je preverjeno v vseh dirkah, da ima lasten profil {{(TK('veja').vrstice.preizkus.filter(x => x.fizika === 'nova' && x.varianta === '-').every(x => x.lastniProfili === 13 && x.lastenIgralec === true && x.igralecModel === 'rally') && TK('veja').vrstice.preizkus.filter(x => x.fizika === 'nova' && x.varianta === 'brezIgr').every(x => x.lastniProfili === 12 && x.lastenIgralec === false) ? '' : need(null, 'igralec z lastnim profilom')) + '13'}} od 13 avtov (v različici `brezIgr` 12 tekmecev, igralec ne). Pred tem je vozil profil dirke (`this.vprof`): dirka testa nima enotnega polja (`field`) in ni dirka enega modela (`oneMake`), zato je to splošni profil, narejen za oprijem arkadnega modela (9.1; bočni pospešek {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').profili.stariSplosni.lat, 1)}} m/s², pojemek {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').profili.stariSplosni.br, 1)}} m/s²). Ta profil od novega modela avta `rally` pri 100 km/h zahteva {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').delez.stariSplosniNaNovem.b100, 2)}}-kratnik bočne meje (od dosedanjega modela {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').delez.stariSplosni.b100, 2)}}), pri zaviranju {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').delez.stariSplosniNaNovem.z100, 2)}}-kratnik srednjega pojemka zaustavitve 100–0 km/h (od dosedanjega modela {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').delez.stariSplosni.z100, 2)}}).

Z igralcem na profilu dirke (različica `brezIgr`) je bilo z dirko testa na Spa {{TPZ('veja', 'spa', 'nova', 'brezIgr').dotiki.split(' ')[0]}} dotikov pri meji {{TPZ('veja', 'spa', 'nova', 'brezIgr').meja.split(' ')[0].replace('.', ',')}}, z lastnim profilom jih je {{TPZ('veja', 'spa', 'nova', '-').dotiki.split(' ')[0]}}; stikov z igralcem je bilo na Spa {{f(PZS('veja', 'spa', 'nova', 'brezIgr').ply, 1)}} na seme, zdaj {{f(PZS('veja', 'spa', 'nova').ply, 1)}}. Stikov nos v rep med tekmeci pa je na Spa še vedno {{f(PZS('veja', 'spa', 'nova').rearEnd, 1)}} na seme (pred lastnim profilom igralca {{f(PZS('veja', 'spa', 'nova', 'brezIgr').rearEnd, 1)}}), s klasično fiziko {{f(PZS('veja', 'spa', 'cs').rearEnd, 1)}} in prej {{f(PZS('main', 'spa', 'nova').rearEnd, 1)}}; na Bathurstu {{f(PZS('veja', 'bathurst', 'nova').rearEnd, 1)}} (pred lastnim profilom igralca {{f(PZS('veja', 'bathurst', 'nova', 'brezIgr').rearEnd, 1)}}), s klasično {{f(PZS('veja', 'bathurst', 'cs').rearEnd, 1)}} in prej {{f(PZS('main', 'bathurst', 'nova').rearEnd, 1)}}. Domneva (ni merjena): sledenje avtu spredaj (`aiFol`, `NVK.aiFolM`, `RB_FOL`) ni prilagojeno daljši zavorni poti novega modela. V dirkah iz 9.3 je pri vzdolžnih stikih med tekmeci z jasnim vrstnim redom zaviral zadnji avto; preizkus zaviranja ne beleži.

**Krog avtopilota na Bathurstu (s prejšnjim merilom rdeče; z novim zeleno, 9.6).** Igralec vozi sam, zato lasten profil tekmecev na ta krog ne vpliva (stanji brez in pred lastnim profilom igralca sta enaki); lasten profil igralca ga spremeni. Stiki z zidom so šteti v obeh krogih, čas zunaj ceste (središče avta zunaj roba ceste) v 2. krogu.

{{KRT()}}

Z dosedanjim modelom (prej) je 2. krog {{f(TKR('main', 'nova').krog2, 3)}} s, z {{TKR('main', 'nova').zid}} stiki z zidom, v 4 % od klasične ({{f(TKR('main', 'nova').razmerje, 3)}}). Z novim modelom se je avto na splošnem profilu dirke (pred lastnim profilom igralca) v dveh krogih {{TKR('veja', 'nova', 'brezIgr').zid}}-krat dotaknil zidu, krog je bil {{f(TKR('veja', 'nova', 'brezIgr').razmerje, 3)}}-kratnik klasičnega. Na lastnem profilu (potem) je krog čist, z {{TKR('veja', 'nova').zid}} stiki z zidom, a {{f(TKR('veja', 'nova').razmerje, 3)}}-kratnik klasičnega. Lasten profil od novega modela pri 100 km/h zahteva {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').delez.novi.b100, 2)}} bočne meje, približno toliko kot splošni profil od dosedanjega modela ({{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').delez.stariSplosni.b100, 2)}}), meja novega modela pa je nižja: bočno pri 100 km/h {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').novModel.b100, 2)}} g proti {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').starModel.b100, 2)}} g dosedanjega, pri zaustavitvi 100–0 km/h {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').novModel.z100, 2)}} g proti {{f(TK('veja').vrstice.profil.find(x => x.id === 'rally').starModel.z100, 2)}} g. Preverba je bila rdeča že pred obema spremembama. Domneva (ni merjena): tudi najhitrejši čisti krog z oprijemom novega modela ne bi bil v 4 % od klasične fizike; najhitrejšega čistega kroga na Bathurstu nisem iskal. Merilo se lahko spremeni samo z odobritvijo (9.5).

**Robniki (zeleno).** Preverba robnikov je bila pred spremembo rdeča: z novo fiziko so bili tekmeci na robnikih 8,0 % časa privzeto in 5,0 % z `aiKerb` 0, merilo pa je pod 3 %. Na veji je 15,3 % in 0,1 % (pred lastnim profilom igralca 13,2 % in 0,1 %), na main 13,0 % in 0,9 %; s klasično fiziko je povsod 0,6 % in 14,3 %. V dirkah testa so bili tekmeci z novo fiziko na robnikih na Spa 7,3 % časa brez spremembe, 14,2 % potem (pred lastnim profilom igralca 15,1 %) in 12,8 % prej, na Bathurstu 10,3 %, 12,9 % (13,4 %) in 9,6 % (številke iz izpisov zgoraj). Domneva (ni merjena): z dosedanjim profilom so tekmeci v ovinke zapeljali prehitro, zato jih je zanašalo čez robnike in s ceste ne glede na `aiKerb` (9.2: brez spremembe veliko časa zunaj ceste); na lastnem profilu robnike uporabljajo tako, kot jim veli `aiKerb`.

**Povzetek.** Od preverb s tekmeci so bile pred spremembo profila tekmecev rdeče štiri (robniki, dotiki na Spa, dotiki na Bathurstu, krog na Bathurstu), po njej dve (dotiki na Spa in krog na Bathurstu); obe sta bili povezani z igralčevim avtopilotom na profilu dirke. Z lastnim profilom igralca je preverba dotikov na Spa zelena (v meji {{TPZ('veja', 'spa', 'nova').vMeji.replace('/', ' od ')}} semen), krog na Bathurstu pa je čist, a {{f(100 * (TKR('veja', 'nova').razmerje - 1), 0)}} % počasnejši od klasičnega, zato je bila ta preverba s prejšnjim merilom rdeča. K dotikom na Spa prispevajo tudi stiki nos v rep med tekmeci. Merilo kroga je 15. 12. z vašo odobritvijo spremenjeno (9.6).

### 9.5 Ocena in predlogi

**Ocena.** Odobrena sprememba je dosegla namen: tekmeci z novo fiziko na suhem spet vozijo čisto. V osmih različicah dirk je bilo potem {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi'), 0), 0)}} odstopov, {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve'), 0), 0)}} reševanj in {{ZAV(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel'), 0))}} (brez spremembe {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi', 'brez'), 0), 0)}}, {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve', 'brez'), 0), 0)}} in {{f(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel', 'brez'), 0), 0)}}), vsi tekmeci pridejo v cilj v {{VARS.filter(va => DSum(va, 'aiKoncalo') === DSum(va, 'tekmecev')).length}} od 8 različic (brez {{VARS.filter(va => DSum(va, 'aiKoncalo', 'brez') === DSum(va, 'tekmecev', 'brez')).length}}), težavnost deluje pri {{TEZ()}} od 12 kombinacij avta in proge (brez {{TEZ('brez')}}; 9.2). Preverbi robnikov in dotikov na Bathurstu v `tests/nova.test.js`, ki sta bili brez spremembe rdeči, sta zdaj zeleni, z lastnim profilom igralca tudi preverba dotikov na Spa (9.4). Druga odobrena sprememba (lasten profil igralčevih pomoči) je odpravila stike igralčevega avtopilota z zidom v `osnova`: {{S4('osnova', 'igralecZid')}} (prej → brez → pred lastnim profilom igralca → potem; 9.2). Klasična fizika, dež, mokra cesta, sneg in led so ostali nespremenjeni (razdelka 3 in 10).

Odprti ostajajo trije pojavi:

- **Ocene ekipe ostajajo na profilu dirke** (`this.vprof`), narejenem za oprijem arkadnega modela: iz njega igra računa izgubo časa v boksu pri načrtu postanka in čas kroga za napoved vremena pred prvim krogom. Leteči start od 15. 12. vozi lasten profil igralca (9.6).
- **Prednost čistega igralca je manjša kot prej:** zmaga v {{DAll('cistIgralec').filter(x => x.igralecMesto === 1).length}} od 12 dirk (prej {{DAll('cistIgralec', 'prej').filter(x => x.igralecMesto === 1).length}}); vzrok ni izmerjen (9.2).
- **Stikov nos v rep med tekmeci** je na Spa več kot s klasično fiziko in prej: {{f(PZS('veja', 'spa', 'nova').rearEnd, 1)}} na seme (pred lastnim profilom igralca {{f(PZS('veja', 'spa', 'nova', 'brezIgr').rearEnd, 1)}}), s klasično fiziko {{f(PZS('veja', 'spa', 'cs').rearEnd, 1)}} in prej {{f(PZS('main', 'spa', 'nova').rearEnd, 1)}}; na Bathurstu {{f(PZS('veja', 'bathurst', 'nova').rearEnd, 1)}} (pred lastnim profilom igralca {{f(PZS('veja', 'bathurst', 'nova', 'brezIgr').rearEnd, 1)}}), s klasično {{f(PZS('veja', 'bathurst', 'cs').rearEnd, 1)}} in prej {{f(PZS('main', 'bathurst', 'nova').rearEnd, 1)}} (9.4).

**Predlogi.** Prvi predlog (lasten profil igralčevih pomoči) je z vašo odobritvijo 15. 12. narejen (commit f3bee1f); drugih nisem naredil. Vsak predlog, ki spremeni igro (AI, profile ali merilo testa), potrebuje vašo odobritev; meritve z orodjem `tools/nova/v1-tekmeci.js` igre ne spremenijo (različice kode veljajo samo v procesu orodja).

1. **Profil igralčevih pomoči (narejeno).** `Race._prof` z novo fiziko na suhem izračuna lasten profil (`nv1Prof`) tudi za igralčev avto; preskoči samo avto drugega igralca v spletni dirki (`c.net`). Lasten profil uporabljajo avtopilot (pomoč pri vožnji, vožnja po cilju in ob rdeči zastavi), boksni avtopilot in Samodejno zaviranje (`Core.autoBrake`). V letečem startu igralec vozi profil dirke do črte (`_flyColumn`); različica `igr` v orodju mu da lasten profil tudi tam, a je nisem izmeril in je brez vaše odobritve ne uvajam. Profil dirke (`this.vprof`) je nespremenjen, zato so nespremenjeni izguba časa v boksu (`pitLoss`), čas kroga pred prvim krogom (`_lapT`), profil policijskih motoristov (`_motoProf`) in vožnja tekmecev iz sloga (`voznjaIzSloga`). Da igra in orodje dasta enak izid, sem preveril: prejšnja različica `igr` orodja na commitu 32839ff in igra na f3bee1f dasta v preizkusu in krogu (Spa in Bathurst, seme 0) enake vrstice. Spletne dirke, Samodejnega zaviranja posebej in letečega starta nisem preizkusil (12).
2. **Merilo kroga na Bathurstu (narejeno 15. 12., 9.6).** Najhitrejši čisti krog avtopilota z novim modelom je izmerjen ({{f(KI().povzetek.najhitrejsiCist.razmerje, 3)}}-kratnik klasičnega), zato meja 4 % od klasičnega kroga z novim modelom ni dosegljiva z nobenim čistim profilom; merilo je z vašo odobritvijo spremenjeno.
3. **Sledenje avtu spredaj.** Najprej meritev: orodju bi dodal možnost za vrednosti sledenja (`aiFol`, `NVK.aiFolM`, `RB_FOL`) in v preizkusu beleženje zaviranja pred stikom, nato izmeril stike nos v rep na Spa in Bathurstu. Spremembo AI bi predlagal šele po meritvi.
4. **Avti s krili (FORMULA ORKAN).** Tekmeci formule so z novim profilom počasnejši kot brez njega, čeprav so bili čisti že pri deležu meje nad 1 (9.2). Predlagam meritev dirk formule z višjim `NV1.aiLat` (orodje: `--vozila formula --varianta lat=x`, nekaj vrednosti x) in šele po njej odločitev o deležu za avte s krili.
5. **Prednost čistega igralca.** Nižji `NV1.aiLat` bi tekmece v ovinkih upočasnil. Predlagam meritev vseh šestih avtov in vseh različic z nekaj nižjimi vrednostmi (`--varianta lat=x`); kolikšna naj bo prednost čistega igralca na posamezni težavnosti, odločite vi.
6. **Orodje in odprta vprašanja.** Orodje bi lahko vzdolžni razmik pri stiku računalo iz mesta na progi namesto iz prevožene razdalje; tako bi bilo stikov z nejasnim vrstnim redom manj (9.3). Zakaj pri nekaterih tekmecih polna škoda pomeni odstop, pri drugih pa ne (9.3), nisem raziskal.

### 9.6 Leteči start in merilo kroga na Bathurstu (tretja odobritev, 15. 12.)

**Leteči start.** Do 15. 12. je igralčev avto v koloni letečega starta vozil profil dirke in lastnega dobil šele čez črto. Zdaj ga ima že v koloni (`Race._prof`; iz njega `_flyColumn` izračuna, kje in kako hitro avto začne, in po njem ga avtopilot pripelje do črte). Pred spremembo sem z novim orodjem `tools/nova/v1-leteci.js` na kodi f3bee1f izmeril obe različici: {{f(LET('leteci-prej-f3bee1f', 'dirka').voženj, 0)}} voženj na različico ({{RAW('leteci-prej-f3bee1f').glava.vozila.length}} avtov, proge {{RAW('leteci-prej-f3bee1f').glava.proge.join(', ')}}, semena {{RAW('leteci-prej-f3bee1f').glava.semena.join(', ')}}), 12 tekmecev, igralec zadnji v koloni 3 s pod črto, avtopilot igre do črte in še 30 s po njej. Surovi podatki: `surovo/leteci-prej-f3bee1f.json.gz`. Po spremembi je igra enaka različici »lasten« (`surovo/leteci-potem.json.gz`, vseh {{f(LET('leteci-potem', '-').voženj, 0)}} voženj brez razlike v nobenem številu; preverjeno s primerjavo vrstic).

| merilo (vsota ali povprečje vseh voženj) | profil dirke do črte (prej) | lasten profil v koloni (zdaj) |
|---|---|---|
| dotiki igralca v koloni | {{f(LET('leteci-prej-f3bee1f', 'dirka').kolona.dotikiIgralec, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').kolona.dotikiIgralec, 0)}} |
| dotiki tekmecev v koloni | {{f(LET('leteci-prej-f3bee1f', 'dirka').kolona.dotikiTekmeci, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').kolona.dotikiTekmeci, 0)}} |
| hitrost igralca na črti, povprečje (km/h) | {{f(LET('leteci-prej-f3bee1f', 'dirka').crta.povpKmh, 1)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').crta.povpKmh, 1)}} |
| vožnje, v katerih je igralec črto prevozil več kot 0,05 s po izteku 3 s | {{f(LETR('leteci-prej-f3bee1f', 'dirka').filter(x => x.crta.t > 3.05).length, 0)}} (največ {{f(Math.max(...LETR('leteci-prej-f3bee1f', 'dirka').map(x => x.crta.t)), 2)}} s) | {{f(LETR('leteci-prej-f3bee1f', 'lasten').filter(x => x.crta.t > 3.05).length, 0)}} (največ {{f(Math.max(...LETR('leteci-prej-f3bee1f', 'lasten').map(x => x.crta.t)), 2)}} s) |
| največja hitrost igralca nad lastnim profilom v 10 s po črti (km/h) | {{f(LET('leteci-prej-f3bee1f', 'dirka').poCrti.najNadLastnim10sKmh, 1)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').poCrti.najNadLastnim10sKmh, 1)}} |
| dotiki igralca v 30 s po črti | {{f(LET('leteci-prej-f3bee1f', 'dirka').poCrti.dotikiIgralec, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').poCrti.dotikiIgralec, 0)}} |
| dotiki tekmecev v 30 s po črti | {{f(LET('leteci-prej-f3bee1f', 'dirka').poCrti.dotikiTekmeci, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').poCrti.dotikiTekmeci, 0)}} |
| stiki igralca z zidom v 30 s po črti | {{f(LET('leteci-prej-f3bee1f', 'dirka').poCrti.zidIgralec, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').poCrti.zidIgralec, 0)}} |
| stiki tekmecev z zidom v 30 s po črti | {{f(LET('leteci-prej-f3bee1f', 'dirka').poCrti.zidTekmeci, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').poCrti.zidTekmeci, 0)}} |
| reševanja, zavrtenja in odstopi igralca | {{f(LET('leteci-prej-f3bee1f', 'dirka').poCrti.resitve + LET('leteci-prej-f3bee1f', 'dirka').poCrti.zavrtelIgralec + LET('leteci-prej-f3bee1f', 'dirka').poCrti.odstopIgralec, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').poCrti.resitve + LET('leteci-prej-f3bee1f', 'lasten').poCrti.zavrtelIgralec + LET('leteci-prej-f3bee1f', 'lasten').poCrti.odstopIgralec, 0)}} |
| pot igralca v 30 s po črti, povprečje (m) | {{f(LET('leteci-prej-f3bee1f', 'dirka').poCrti.potMPovp, 0)}} | {{f(LET('leteci-prej-f3bee1f', 'lasten').poCrti.potMPovp, 0)}} |

Kolona je v obeh različicah brez dotikov. Z lastnim profilom avto začne bliže črti (povprečno {{f(LETR('leteci-prej-f3bee1f', 'lasten').reduce((a, x) => a + x.start.podCrtoM, 0) / LETR('leteci-prej-f3bee1f', 'lasten').length, 0)}} m pod njo namesto {{f(LETR('leteci-prej-f3bee1f', 'dirka').reduce((a, x) => a + x.start.podCrtoM, 0) / LETR('leteci-prej-f3bee1f', 'dirka').length, 0)}} m) in počasneje ({{f(LETR('leteci-prej-f3bee1f', 'lasten').reduce((a, x) => a + x.start.kmh, 0) / LETR('leteci-prej-f3bee1f', 'lasten').length, 0)}} namesto {{f(LETR('leteci-prej-f3bee1f', 'dirka').reduce((a, x) => a + x.start.kmh, 0) / LETR('leteci-prej-f3bee1f', 'dirka').length, 0)}} km/h), črto prevozi ob izteku odštevanja in ima v 30 s po njej manj dotikov; prevožena pot v teh 30 s je skoraj enaka. Omejitve: po črti v igri vozi igralec sam, tu pa je vozil avtopilot; ročne vožnje ni bilo. Leteči start v igri nastopi na odprtih cestah, na progah z oznako letečega starta in pri polju, večjem od običajnega; na Jezeru in Toskani sem ga v meritvi vklopil z nastavitvijo dirke (`flying`), s 13 avti. Dirke, preizkusi in krogi iz razdelkov 5 do 9 letečega starta ne uporabljajo, zato jih sprememba ne zadeva in jih nisem ponovil; izpis `tests/nova.test.js` (dotiki, robniki, krog) je po spremembi enak kot na f3bee1f (10.1).

**Merilo kroga na Bathurstu.** Preverba v `tests/nova.test.js` je zahtevala, da je 2. krog avtopilota z novo fiziko v 4 % od kroga s klasično fiziko. Z orodjem `tools/nova/v1-krog-iskanje.js` sem izmeril isti krog (isti avto, semena in dirka kot v testu) na mreži {{f(KI().povzetek.poskusov, 0)}} profilov (meja v ovinku 1,0 do 1,6, meja zaviranja 1,0 do 1,6; `surovo/krog-bathurst-iskanje.json.gz`): čistih (brez zidu v obeh krogih, brez časa zunaj ceste v 2. krogu) je {{f(KI().povzetek.cistih, 0)}}, najhitrejši čisti krog je {{f(KI().povzetek.najhitrejsiCist.krog2, 1)}} s, to je {{f(KI().povzetek.najhitrejsiCist.razmerje, 3)}}-kratnik klasičnega ({{f(KI().cs.krog2, 1)}} s); profil igre da {{f(KI().povzetek.igra.krog2, 1)}} s ({{f(KI().povzetek.igra.razmerje, 3)}}-kratnik), čisto. Meja 4 % od klasičnega kroga torej z novim modelom ni dosegljiva z nobenim čistim profilom, ker je oprijem novega modela nižji. Z vašo odobritvijo sem merilo spremenil: krog mora biti čist (brez stika z zidom, tega prej preverba ni štela) in v 4 % od 1,2-kratnika klasičnega kroga. Število 1,2 je moja izbira po izmerjenem razmerju profila igre; širina 4 % je ostala. Novo merilo ste potrdili 16. 12.

### 9.7 ABS pri Nizki pomoči: bočno popuščanje (odobritev 17. 12.)

**Vzrok.** Pri Nizki pomoči avto med polnim zaviranjem s polnim volanom skoraj ni zavijal. Grobi ABS Nizke (`absR` {{f(NV1A[0].absR, 1)}}, `absMin` {{f(NV1A[0].absMin)}}) je sprednje kolo pustil daleč čez vršni zdrs, ne glede na to, ali kolo drsi tudi bočno; pri Srednji pomoči od 16. 12. (commit a569f39) kolo, ki drsi tudi bočno, popusti prej. V začasnem poskusu (17. 12.) sprememba hitrosti ABS (`absDn`, `absUp`) in vzdolžnega oprijema (`fx`) zavijanja ni izboljšala; izboljšalo ga je samo bočno popuščanje.

**Sprememba.** V `js/core.js` ima Nizka v `NV1A` zdaj svoje bočno popuščanje: `absY` {{f(NV1A[0].absY, 1)}} (spredaj), `absYr` {{f(NV1A[0].absYr, 1)}} (zadaj), `absYm` {{f(NV1A[0].absYm)}} (najmanjši prag); Srednja ostaja `absY` {{f(NV1A[1].absY, 1)}}, `absYr` {{f(NV1A[1].absYr, 1)}}, `absYm` {{f(NV1A[1].absYm, 1)}}. Koda ABS v `Car._nova1` je ista (spremenjen je samo komentar), prav tako Srednja, Visoka, vzdolžni oprijem, klasična fizika in AI. Naravnost je bočni zdrs 0 in so pragovi taki kot prej.

**Meritve.** Ravna ploskev (manever KL na klancu −10 %), {{f(new Set(AB('po', 'ZV').map(o => o.id)).size, 0)}} avtov (`rally`, `lev`, `pico`, `kaze`, `skorpijon`, `tiger`, `formula`, `titan`, `muscle`), 80, 130 in 160 km/h, 5 ponovitev z začetkom, zamaknjenim za korak 1/120 s, okno 12 s; pomoč podana kot indeks in preverjena. Bočni pospešek je povprečje 0,1 s okoli 0,5 in 1 s po začetku zaviranja, »povprečje« od 0,25 do 1,5 s; pot je razdalja do ustavitve (razmerje povprečij 5 ponovitev za vsak avto in hitrost, nato povprečje); zavrtenje je kot zdrsa karoserije nad 90°. Prej je commit f20e81d, potem ta commit; surovi podatki `surovo/abs-nizka-pred.json.gz` in `surovo/abs-nizka-po.json.gz` ({{f(ABN('pred'), 0)}} in {{f(ABN('po'), 0)}} voženj). Manevri: ZV polna zavora in poln volan; D30, D50, D70 zavora 30, 50, 70 % in poln volan; ZnV zavora, volan po 0,5 s; VnZ volan, zavora po 0,5 s; KL kot ZV na klancu.

| manever (Nizka) | bočni g pri 0,5 s | pri 1 s | povprečje | smer po 1 s (°) | pot (povprečje; najmanj, največ) | zavrtenja |
|---|---|---|---|---|---|---|
{{['ZV', 'D30', 'D50', 'D70', 'ZnV', 'VnZ', 'KL'].map(m => { const p = ABP(m); return '| ' + m + ' | ' + f(ABM('pred', m, 'g05')) + ' → ' + f(ABM('po', m, 'g05')) + ' | ' + f(ABM('pred', m, 'g1')) + ' → ' + f(ABM('po', m, 'g1')) + ' | ' + f(ABM('pred', m, 'gAvg')) + ' → ' + f(ABM('po', m, 'gAvg')) + ' | ' + f(ABM('pred', m, 'hd1'), 1) + ' → ' + f(ABM('po', m, 'hd1'), 1) + ' | ' + sg(p.povp, 1) + ' % (' + sg(p.mn.v, 1) + ' ' + p.mn.id + ' ' + p.mn.kmh + '; ' + sg(p.mx.v, 1) + ' ' + p.mx.id + ' ' + p.mx.kmh + ') | ' + f(AB('pred', m).filter(o => o.spin).length, 0) + ' → ' + f(AB('po', m).filter(o => o.spin).length, 0) + ' |'; }).join('\n')}}

Pri 130 km/h (ZV, bočni g pri 1 s): {{['rally', 'lev', 'pico', 'kaze', 'skorpijon', 'tiger', 'formula', 'titan', 'muscle'].map(v => v + ' ' + f(ABM('pred', 'ZV', 'g1', v, 130)) + ' → ' + f(ABM('po', 'ZV', 'g1', v, 130))).join(', ')}}. Največji kot zdrsa karoserije pri ZV je v povprečju {{f(ABM('pred', 'ZV', 'bMax'), 1)}}° → {{f(ABM('po', 'ZV', 'bMax'), 1)}}°. Zavrtenj ni v nobeni vožnji ({{f(ABS0('pred'), 0)}} prej, {{f(ABS0('po'), 0)}} potem). Daljša pot je posledica: kolo z bočnim zdrsom manj zavira, da lahko zavija; največ pri {{(p => p.mx.id + ' ' + p.mx.kmh)(ABP('D70'))}} pri D70 ({{sg(ABP('D70').mx.v, 1)}} %).

**Kontrole.** Vožnje, ki se jih sprememba ne sme dotakniti, so prej in potem enake v vseh izmerjenih vrednostih in v zgoščeni vrednosti (SHA-1) položaja, smeri in hitrosti avta po vsakem koraku: naravnost pri Nizki {{(k => k.same + '/' + k.n)(ABK(o => o.phys === 'nova' && o.assist === 0 && o.man === 'Z'))}}, Srednja {{(k => k.same + '/' + k.n)(ABK(o => o.phys === 'nova' && o.assist === 1))}}, Visoka {{(k => k.same + '/' + k.n)(ABK(o => o.phys === 'nova' && o.assist === 2))}}, klasična fizika (vse tri stopnje) {{(k => k.same + '/' + k.n)(ABK(o => o.phys === 'cs'))}}. Pri Nizki z volanom so se spremenile vse vožnje ({{(k => (k.n - k.same) + '/' + k.n)(ABK(o => o.phys === 'nova' && o.assist === 0 && o.man !== 'Z'))}}).

**Krogi avtopilota (Nizka).** Z orodjem `tools/nova/v1-meritve.js --del krogi --stopnje 0 --proge bathurst,spa,pikes` (sam na progi, stoječi in 5 letečih krogov, profil igre in iskanje najhitrejšega čistega profila; {{f(KAV('spa').length, 0)}} avtov brez `muscle`) sem izmeril prej (f20e81d, meritev iz začasnega poskusa 17. 12. na isti kodi) in potem (ta commit; surovo `surovo/krogi-abs-nizka-pred.json.gz`, `surovo/krogi-abs-nizka-po.json.gz`). Na Bathurstu in Spa se povprečni leteči krog s profilom igre spremeni za {{rng(KAD('bathurst', 'povprecje').concat(KAD('spa', 'povprecje')), 2)}} s; stikov z zidom je {{f(KAS('pred', ['bathurst', 'spa'], 'zid'), 0)}} → {{f(KAS('po', ['bathurst', 'spa'], 'zid'), 0)}} (po avtih: {{[].concat(...['bathurst', 'spa'].map(p => KAV(p).filter(v => KAB('pred', v, p).profilIgre.zid !== KAB('po', v, p).profilIgre.zid).map(v => v + ' ' + p + ' ' + KAB('pred', v, p).profilIgre.zid + ' → ' + KAB('po', v, p).profilIgre.zid))).join(', ')}}), reševanj {{f(KAS('pred', ['bathurst', 'spa'], 'resitve'), 0)}} → {{f(KAS('po', ['bathurst', 'spa'], 'resitve'), 0)}}, zavrtenj {{f(KAS('pred', ['bathurst', 'spa'], 'zavrtel'), 0)}} → {{f(KAS('po', ['bathurst', 'spa'], 'zavrtel'), 0)}}. Najhitrejši čisti krog je hitrejši v {{f([].concat(...['bathurst', 'spa'].map(p => KAV(p).filter(v => KAB('po', v, p).najboljsiCist.povprecje < KAB('pred', v, p).najboljsiCist.povprecje))).length, 0)}} od {{f(KAV('bathurst').length + KAV('spa').length, 0)}} primerov. Pikes je odprta proga: orodje pričakuje 6 krogov in zapiše, da avto ni končal; vzpon (prvi krog s profilom igre) je brez napak pri {{f(KAV('pikes').filter(v => (n => n.resitve + n.zid + n.zavrtel + n.izvenS4 === 0)(KAB('po', v, 'pikes').profilIgre.stojeciNapake)).length, 0)}} od {{f(KAV('pikes').length, 0)}} avtov (prej {{f(KAV('pikes').filter(v => (n => n.resitve + n.zid + n.zavrtel + n.izvenS4 === 0)(KAB('pred', v, 'pikes').profilIgre.stojeciNapake)).length, 0)}}), čas vzpona se spremeni za {{rng(KAD('pikes', 'stojeci'), 2)}} s.

**Testi po uvedbi** (17. 12., v repozitoriju): `npm run test:related` 39/39, `tests/nova1-varovalo.test.js` 13/13, `tests/nova1.test.js` 36/36, `tests/nova.test.js` 41/41, `tests/golden.test.js` 546/546, `tests/stamp.test.js` 19/19; pragovi in pričakovane vrednosti nespremenjeni, nobenega `--update`.

**Ni preverjeno.** Vožnja v igri s tipkami in igralnim ploščkom (v meritvah je volan v vsakem koraku postavljen neposredno na poln zasuk, brez rampe tipk), dež, sneg in led (nova fizika tam ne teče; varovala so zelena), dirke s tekmeci pri Nizki (tekmeci vozijo Visoko), drugi avti flote in proge razen Bathurst, Spa in Pikes. Pot je daljša (povprečno {{sg(ABP('ZV').povp, 1)}} % pri ZV, največ {{sg(ABP('D70').mx.v, 1)}} % pri {{ABP('D70').mx.id}} {{ABP('D70').mx.kmh}} km/h pri D70); ali je to v igri moteče, odloči ročni preizkus.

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
| stari model na veji proti `main` | merilno orodje z `--stari` (vsi avti zapeti na stari model) | **{{j.stari.primerjanihStevil}} števil, {{j.stari.razlik}} razlik** | razdelek 3 |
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
| 13 | leteči krog avtopilota na progi `bathurst` največ 4 % počasnejši od klasične | deloma zastarel: z realnim oprijemom je krog počasnejši že zaradi manjšega oprijema (najboljši čist krog na Jezeru in v Toskani je daljši za {{KRng('najboljši čist profil')}} %, 6.1); avtopilot z vašo odobritvijo vozi lasten profil avta, s katerim je krog čist, a počasnejši (9.4) | merilo spremenjeno 15. 12. z vašo odobritvijo: čist krog in v 4 % od 1,2-kratnika klasičnega (9.6) | **zeleno z novim merilom** (s prejšnjim rdeče): nova {{f(TKR('veja', 'nova').krog2, 3)}} s, {{TKR('veja', 'nova').zid}} stikov z zidom, klasična {{f(TKR('veja', 'cs').krog2, 3)}} s (+{{f(100 * (TKR('veja', 'nova').razmerje - 1), 1)}} %; test izpiše zaokroženo 160,4 in 133,2 s); pred lastnim profilom igralca {{f(TKR('veja', 'nova', 'brezIgr').krog2, 3)}} s, {{TKR('veja', 'nova', 'brezIgr').zid}} stikov z zidom (+{{f(100 * (TKR('veja', 'nova', 'brezIgr').razmerje - 1), 1)}} %) |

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

- **Dotiki na Spa (zdaj zeleno):** v dirki testa {{TPZ('veja', 'spa', 'nova').dotiki.split(' ')[0]}} dotikov pri meji {{TPZ('veja', 'spa', 'nova').meja.split(' ')[0].replace('.', ',')}} (pred lastnim profilom igralca {{TPZ('veja', 'spa', 'nova', 'brezIgr').dotiki.split(' ')[0]}}, pred spremembo profila tekmecev {{TPZ('veja', 'spa', 'nova', 'brez').dotiki.split(' ')[0]}}, na `main` {{TPZ('main', 'spa', 'nova').dotiki.split(' ')[0]}}, s klasično fiziko {{TPZ('veja', 'spa', 'nova').csDotiki.split(' ')[0]}}). S sedmimi semeni je v meji {{TPZ('veja', 'spa', 'nova').vMeji.replace('/', ' od ')}} semen (pred lastnim profilom igralca {{TPZ('veja', 'spa', 'nova', 'brezIgr').vMeji.replace('/', ' od ')}}, pred spremembo profila tekmecev {{TPZ('veja', 'spa', 'nova', 'brez').vMeji.replace('/', ' od ')}}). Stiki nos v rep med tekmeci ostajajo ({{f(PZS('veja', 'spa', 'nova').rearEnd, 1)}} na seme; 9.4).
- **Krog avtopilota na Bathurstu (s prejšnjim merilom rdeče, z novim zeleno):** igralec vozi sam. Na splošnem profilu dirke (pred lastnim profilom igralca) se je avto v dveh krogih {{TKR('veja', 'nova', 'brezIgr').zid}}-krat dotaknil zidu; 2. krog je bil {{f(TKR('veja', 'nova', 'brezIgr').krog2, 3)}} s ({{f(100 * (TKR('veja', 'nova', 'brezIgr').razmerje - 1), 1)}} % počasneje od klasične fizike, {{f(TKR('veja', 'cs').krog2, 3)}} s). Na lastnem profilu (potem) je krog čist, a {{f(TKR('veja', 'nova').krog2, 3)}} s ({{f(100 * (TKR('veja', 'nova').razmerje - 1), 1)}} % počasneje). Z nobenim od obeh profilov krog ni v 4 % od klasične fizike; najhitrejši čisti krog, ki sem ga pozneje našel na mreži profilov, je {{f(KI().povzetek.najhitrejsiCist.razmerje, 3)}}-kratnik klasičnega (9.6).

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

1. **Tekmeci in igralčeve pomoči z novo fiziko na suhem (najpomembnejše).** Profil hitrosti tekmecev in igralčevih pomoči je z vašima odobritvama izračunan iz oprijema in zavor novega modela (9): v osmih različicah dirk je {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi'), 0), 0)}} odstopov, {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve'), 0), 0)}} reševanj in {{ZAV(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel'), 0))}} (brez spremembe {{f(VARS.reduce((s, va) => s + DSum(va, 'aiOdstopi', 'brez'), 0), 0)}}, {{f(VARS.reduce((s, va) => s + DSum(va, 'aiResitve', 'brez'), 0), 0)}} in {{f(VARS.reduce((s, va) => s + DSum(va, 'aiZavrtel', 'brez'), 0), 0)}}), število stikov igralčevega avtopilota z zidom v 12 dirkah je {{f(DSum('osnova', 'igralecZid'), 0)}} (pred lastnim profilom {{f(DSum('osnova', 'igralecZid', 'brezIgr'), 0)}}), preizkus zrcalnega vlaka je zelen (10.3), preverba dotikov na Spa v `tests/nova.test.js` je zelena. Ostajajo pojavi iz 9.5 in 9.6: leteči start od 15. 12. vozi lasten profil igralca (izmerjeno samo z avtopilotom); krog avtopilota na Bathurstu je ({{f(100 * (TKR('veja', 'nova').krog2 / TKR('veja', 'cs').krog2 - 1), 1)}} % počasnejši od klasičnega pri meji 4 %), ker lasten profil avta vozi počasneje, a brez stika z zidom, zato je merilo preverbe z vašo odobritvijo spremenjeno; čisti igralec zmaga v {{DAll('cistIgralec').filter(x => x.igralecMesto === 1).length}} od 12 dirk (prej {{DAll('cistIgralec', 'prej').filter(x => x.igralecMesto === 1).length}}).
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

<!--T:dirke-->

Stolpec »zid« šteje stike z zidom (vsak nov stik se šteje enkrat).

### Flota (vsi avti, ki jih igralec lahko izbere; pomoč Srednja)

<!--P:Flota-->

### Stari model na veji proti `main`

<!--P:Stari model na veji-->
