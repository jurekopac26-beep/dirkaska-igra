# Hakone, Japonska: dan dirke

Oprema ob zaprti cesti na dan dirke, samo za Hakone, v lastnem graditelju `js/world-hakone-dan.js` (klic iz `js/world-hakone.js`, pred gledalci, da jim množica in drevesa ne stopijo v napoto). Zastavica `HD_ON` je na `main` izklopljena. Privzeta je možnost A, ki začne veljati po »ok« na kartici `dd-hakone` (`docs/vprasanja.md`). Za ogled v brskalniku: `?dan=A`, `?dan=B`, `?dan=C`; `?dan=0` izklopi. Fizika vožnje ostane enaka; vse je statično v kosih pokrajine, za črto ograje, brez trkov in brez napisov. Postavljeno po razdalji vzdolž proge (imenovani kraji, `T.corners`, ustja stranskih cest), zato sledi spremembam proge iz drugih PR (#1171).

## Raziskava (9. 12. 2026)

- **Cesta.** Krog po cestah 1 in 732 je javna cesta; v virih na njem ni avtomobilske dirke. Na cesti 1 vsako leto teče štafetni tek, za katerega policija zapre cesto: ob progi ni parkiranja, promet stoji, bele policijske motorke vozijo pred tekači, gledalci stojijo na pločniku in sledijo policiji. Zato je dan dirke izmišljen, oprema pa sledi japonski praksi zapor in pravilom relijev na Japonskem.
- **Japonske zapore cest** (javne smernice policij prefektur Saitama, Tokio in Sapporo za zapore in dela na cesti): rdeči stožci z belim odsevnim pasom, med njimi rdeče-bele prečke, zložljive pregrade (A-okvir) z rdeče-belimi deskami, blažilni sodi; vodiči prometa v odsevnih jopičih stojijo za pregrado.
- **Varnost gledalcev na relijih na Japonskem** (javni letaki relija na Japonskem in smernice FIA za varnost gledalcev):
  - na mestu za gledalce bodi 30 minut pred zaporo ceste (letaki: uro prej), sledi redarjem;
  - prepovedano prečkanje ceste, prepovedana območja na zunanji strani ovinkov;
  - prepovedane velike ponjave, šotori in trak za rezervacijo prostora; dovoljeni so majhni stoli za eno osebo;
  - označena stranišča na mestih za gledalce;
  - parkiraj in se pelji: parkirišča stran od proge in avtobus do mest za gledalce.
- **Odločba sodnikov relija (2024–25):** točka, zavarovana samo s trakom in redarji, ni bila dovolj, potrebna je fizična pregrada. Zato ima vsaka stranska cesta stožce s prečkami in pregrado, ne samo traku.
- **Vozila po krajevnem videzu.** Rešilec je bel kombi z visoko streho, rdečim pasom in rdečo svetlobno letvijo, brez znakov. Gasilsko vozilo je rdeče z belo lestvijo. Policijska motorka je bela z rdečo lučjo. Avtobus je svetel, brez napisov. Parkirani avti samo v svetlih barvah.
- **Kje.**
  - Vsaka stranska cesta (43 od 58, kjer je prostor) je zaprta nekaj metrov za ustjem; vodič za vsako drugo, policijska motorka pri vsaki peti.
  - Rešilci: start v Yumotu, Miyanoshita, Vrh, Moto-Hakone, Hatajuku. Gasilsko vozilo na startu.
  - Redar v oranžnem jopiču z gasilnim aparatom pred ostrimi serpentinami, približno vsakih 1,5 km.
  - Mesta za gledalce (A, C) tam, kjer graditelj že postavi nekaj skupin: Ōhiradai, Vrh, Sedem ovinkov, Sanmaibashi.
- **Brez** imen prireditev, sponzorjev, logotipov, znamk, podjetij in oseb. Gledalcev čim manj: v A in B nobenega novega (samo osebje), v C nekaj ljudi na štirih majhnih mestih.

## Možnosti

| Možnost | Kaj je ob cesti | Ljudje (osebje + gledalci) | Predmeti | Klici risanja (najv.) | Tisoč oglišč (najv.) |
|---|---|---|---|---|---|
| brez | – | – | – | 205 | 336 |
| **A (priporočeno)** | zapore stranskih cest, rešilci, gasilci, redarji; trak na kolih, stranišče in stoli na 4 mestih za gledalce | 35 + 0 | 84 | 205 | 336 |
| B samo služba | zapore stranskih cest, rešilci, gasilci, redarji | 35 + 0 | 71 | 205 | 336 |
| C polno | kot A, še 4 majhna mesta s trakom in nekaj gledalci (Kowakidani, Ashinoyu, Moto-Hakone, Hatajuku), parkirišče s svetlimi avti in avtobusom pri Vrhu | 35 + 14 | 107 | 205 | 342 |

Merjeno s `tools/obremenitev.mjs` (6 vzorcev, kot `perf.test.mjs`), meja 300 klicev in 900 tisoč oglišč. Slike s kamero za avtom: `docs/slike/hakone-dan-dirke/<možnost>-13420.webp` (za Vrhom: rešilec, v C parkirišče) in `<možnost>-26250.webp` (Sanmaibashi: zapora stranske ceste, v A in C trak in stranišče).
