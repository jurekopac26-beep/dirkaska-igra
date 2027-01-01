# Santo Antão, Zelenortski otoki: dan dirke

Okrasje ob tlakovani cesti EN1-SA-01 na dan dirke: `js/world-santoantao-dan.js` (`World.ext.santoantaoDan`), en klic iz `js/world-santoantao.js` (za gledalci, pred rastlinami in skalami). Matej je 9. 12. izbral **C** (#1626), zato je vklopljeno (`SD_ON = true`, privzeta C). Za slike se izbere z `?dan=A|B|C` (`?dan=0` nič). Vprašanje je na kartici `dd-santoantao` v `docs/vprasanja.md`. Združi se po #1637 (svetloba po kraju).

## Raziskava (9. 12. 2026)

- **Avtomobilske dirke ali uradne športne zapore na tej cesti (Porto Novo–Ribeira Grande) javno nismo našli.** Na otoku cesto uporabljajo kolesarske dirke, na Zelenortskih otokih pa so tudi manjše avtomobilske dirke, a o tej cesti ni opisa. Zato je dan dirke opisan, kot bi na takšni cesti verjetno izgledal: po javnih opisih zapor cest za tekmovanja v Portugalski (navodila policije gledalcem ob kolesarski dirki) in po opisih opreme na otokih.
  - **Zapora:** na obeh koncih patruljno vozilo nacionalne policije, belo z modrim pasom (barve iz `def.police` proge), z modro lučjo. Ob njem sivi betonski bloki.
  - **Ob progi:** rdeče-bel trak na tankih količkih tam, kjer stojijo ljudje (start, cilj, sedlo Delgadim, serpentini 2 in 5, kjer gledalce postavi že graditelj proge). Ob trakovih redarji v oranžnih jopičih z gasilnikom.
  - **Reševalno vozilo:** belo kombi vozilo z rdečim pasom, kot ga imajo gasilci v Portugalski (za otok ni potrjeno). Stoji na startu, na vrhu grebena in na cilju.
  - **Drugo:** nekaj enobarvnih nadstreškov za merilce in ekipe. V C za zaporama parkirani beli kombiji »aluguer« (skupni prevoz na otoku) in poltovornjaki gledalcev.
  - **Brez:** napisov, znakov in sponzorjev. Gledalcev čim manj: v C samo majhni skupini ob serpentinah 3 in 6.
  - Nič ne stoji na ostrem grebenu Delgadim: vsak predmet mora stati na tleh blizu višine ceste.
- Uporabili smo samo javne opise. Google Maps, Earth in Street View nismo uporabili. Strani virov iz seje niso bile dosegljive, zato so dejstva vzeta iz izvlečkov iskanja.

## Možnosti

| | Kaj | Slike (kamera za avtom; start, vrh grebena, serpentina 2) |
|---|---|---|
| A skromno | zapori, redar na vsaki drugi serpentini, reševalna vozila | `docs/slike/santoantao-dan-dirke/A-0.webp`, `A-760.webp`, `A-1205.webp` |
| B srednje (priporočeno) | A, trak, redar na vsaki serpentini in na sedlu, nadstreški na startu in cilju | `B-0.webp`, `B-760.webp`, `B-1205.webp` |
| **C polno (izbrano 9. 12.)** | B, več nadstreškov, kombiji in poltovornjaki za zaporama, majhni skupini gledalcev ob 2 serpentinah | `C-0.webp`, `C-760.webp`, `C-1205.webp` |

- **Postavljeno:** A 10 ljudi in 15 predmetov, B 14 in 17, C 21 in 26.
- **Obremenitev** (`tools/obremenitev.mjs`, najtežji vzorec): brez dneva dirke 205 klicev in 531,3 tisoč oglišč, s C 203 klicev in 532,4 tisoč oglišč. Statično okrasje gre v obstoječe kose graditelja: brez novih materialov in brez novih klicev. Pod mejami v `tests/golden/perf.json`.
- **Postavitev:** vse stoji za črto ograje in nič ne trči. Fizika vožnje ni spremenjena.

## Viri

- Policija na Zelenortskih otokih: https://en.wikipedia.org/wiki/Law_enforcement_in_Cape_Verde (Wikipedia, CC BY-SA 4.0).
- Skupni prevoz »aluguer« (beli kombiji): https://en.wikipedia.org/wiki/Aluguer (Wikipedia, CC BY-SA 4.0).
- Navodila policije gledalcem ob kolesarski dirki v Portugalski (zapora, trak, redarji): https://24noticias.sapo.pt/desporto/artigos/ciclismo-estas-sao-as-indicacoes-da-gnr-para-quem-vai-ver-o-grande-premio-beiras-e-serra-da-estrela (avtorske pravice, samo dejstvo).
- Reševalno vozilo gasilcev v Portugalski: https://www.barlavento.pt/camara-de-lagoa-oferece-nova-ambulancia-aos-bombeiros/ (avtorske pravice, samo dejstvo).
- Kolesarske dirke na cestah otoka: https://www.asemana.cv/en/desporto/2468-ciclismo-santo-antao-sul-acidente-compromete-presenca-do-campeao-de-btt-nas-proximas-competicoes-associacao (avtorske pravice, samo dejstvo).
- Lega serpentin, sedla, vrha grebena, starta in cilja: iz obstoječih podatkov proge (OpenStreetMap, ODbL 1.0; javni višinski model, glej `docs/proge/santoantao.md`).
