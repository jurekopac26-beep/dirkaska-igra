# Medeu, Kazahstan: dan dirke

Oprema ob zaprti cesti na dan dirke, samo za Medeu, v lastnem graditelju `js/world-medeu-dan.js` (en klic iz `js/world-medeu.js`, po znamenitostih). Zastavica `DAN_ON` je na `main` izklopljena. Privzeta je možnost A, ki začne veljati po »ok« na kartici `dd-medeu` (`docs/vprasanja.md`). Za ogled v brskalniku: `?dan=A`, `?dan=B`, `?dan=C`; `?dan=0` izklopi. Fizika vožnje ostane enaka; vse je statično v kosih pokrajine graditelja (brez novega materiala), za črto ograje, brez trkov in brez napisov. Postavljeno po razdalji vzdolž proge (start, cilj, imenovani kraji iz `js/tracks/medeu.js`, `T.corners`), zato sledi spremembam proge.

## Raziskava (9. 12. 2026)

- **Cesta.** Cesta od drsališča do jezu in naprej po soteski je javna; v virih na njej ni bilo avtomobilske dirke. Dan dirke je zato izmišljen, oprema pa sledi temu, kako mesto zapira cesto ob prireditvah.
- **Zapore v Almatyju** (novice 24.kz, kolesa.kz, bizmedia.kz, kazpravda.kz): cesto proti Medeu ob prireditvah zapre mestna prometna policija; pod zaporo stojijo pregrade čez vozni pas in policijsko vozilo.
- **Vozila po krajevnem videzu.**
  - Rešilci so od 2018 limonino rumeni (odredba iz leta 2017, informburo.kz; lada.kz), z belim pasom in modro svetlobno letvijo.
  - Policijska vozila so bela ali svetla, brez enotne poslikave (informburo.kz, kolesa.kz); tu belo z modrim pasom.
  - Gasilsko vozilo je rdeče z belim pasom (vir samo ruski, autonews.ru).
  - Vlečno vozilo je oranžno.
  - Parkirani avti samo v svetlih barvah.
- **Varnost** (splošna pravila za dirke na zaprtih cestah):
  - kvadratne bale slame na zunanji strani obeh serpentin (v najostrejši dve v višino), zložene gume na izhodu;
  - redarji v oranžnem jopiču z rumeno zastavico in rdečim gasilnim aparatom: pred vsako serpentino in približno vsakih 450 m;
  - rdeče-bel trak na lesenih kolih na startu, na cilju in pred mesti za gledalce.
- **Kje.**
  - Zapora pod drsališčem na prvih metrih ceste: plastične pregrade, polnjene z vodo, in policijski avto.
  - Start: časomerilna hišica z mizo, šotori in služba takoj za črto, kjer jih start pokaže (rešilec; v A in C še gasilci).
  - Cilj v soteski: šotor in redar; v A in C še vlečno vozilo in drugi rešilec za črto.
  - Mesta za gledalce: v A in C pri razglediščih pod jezom; v C še na kroni jezu (stran od prepada) in za drugo serpentino, s tremi parkiranimi avti.
- **Brez** imen prireditev, sponzorjev, logotipov, znamk, podjetij in oseb. Gledalcev čim manj.

## Možnosti

| Možnost | Kaj je ob cesti | Gledalci | Klici risanja (najv.) | Tisoč oglišč (najv.) |
|---|---|---|---|---|
| brez | – | – | 203 | 532 |
| **A (priporočeno)** | zapora, start s hišico, 3 šotori, rešilec in gasilci, bale in gume v serpentinah, redarji, trak; na cilju vlečno vozilo in rešilec | 4 (razgledišče) | 203 | ~536 |
| B najmanj | zapora, trak na startu in cilju, bale, redarji, 1 šotor, 1 rešilec | 0 | 203 | ~534 |
| C polno | kot A, še ljudje na kroni jezu in za drugo serpentino, 3 parkirani avti | do 18 | 203 | 540 |

Merjeno s `tools/obremenitev.mjs` (6 vzorcev, kot `perf.test.mjs`) brez opreme in s C (A in B sta vmes), meja 300 klicev in 900 tisoč oglišč. Slike s kamero za avtom (ležeče, 640 × 360): `docs/slike/medeu-dan-dirke/<možnost>-<m>.webp`. Pri 20 m so start, šotori in služba; pri 820 m in 2440 m serpentini z balami in redarji; pri 2120 m razgledišče (v B prazno); pri 2660 m krona jezu (samo C); pri 4960 m cilj.
