# Pregled vožnje, skupina 3

Odločitev O-1-24 (#1161). Proge: isalo, isuna, izoard, kagerod, kanaba, katu, kildare, killar, koli, koror.
Svež `main` (1. 12.), avtopilot in AI v Node (`tests/lib`): suho, mokro, zima, sneg; dirka z igralcem in 3 tekmeci ter testi prog (cela dirka s 13 avti, dvoboj v prometu, medalje, kronometer).

**Povzetek:** vse dirke se končajo. Ni bilo reševanja »Na progo«, obtičanja, padca skozi teren, predmetov na vozišču ali napak pri štetju krogov in cilju (kagerod in kildare 2 kroga). Mreža (13 avtov) je za črto in na cesti, razmik ≥ 7,2 m. Testi prog so zeleni (11–27 preverjanj). Popravkov kode ni. Po O-1-29 sem ugotovitve preveril (stolpec »PR popravka«): nobena ni napaka v igri, ki bi se dala popraviti brez fizike, trkov ali skupne vožnje AI, zato PR popravka ni. Za 7 od 10 prog je odprt PR dodelave (#1218, #1248, #1221, #1226, #1223, #1250, #1260), zato so tu samo zapisane.

| proga | ugotovitev | resnost | predlog | PR popravka |
|---|---|---|---|---|
| kanaba | Avtopilot igralca v snegu zapelje s ceste (760 m in 1669–1728 m). Pri 48 km/h zadene ograjo pri 1727 m (škoda 0,12). V mokrem zapelje s ceste pri 750 m. | nizka | Preveri hitrost avtopilota na mokrem in v snegu. Fizika ostane nespremenjena. | ni napaka v igri: brez tekmecev avtopilot pelje čisto (4 avti × 2 semena, mokro in sneg). V igri igralca na odprti cesti med dirko ne vozi (samo po cilju, leteči start, rdeča zastava, boks). Popravek bi segel v skupno vožnjo AI. |
| kanaba | En tekmec (AI) na suhem pri 2397 m za 0,6 s zapelje 1,6 m s ceste, brez škode. | nizka | Opazuj, zdaj ni treba ukrepati. | ni napaka: S-ovinek (R 27/23 m), ob cesti 16 m prostora; popravek samo v skupni vožnji AI. |
| kanaba | Avto na mreži stoji 0,24 m nad cesto. Na drugih progah je razlika do 0,13 m. | nizka | Ob dodelavi preveri višino starta. | ni napaka: merjeno do sredine ceste brez prečnega nagiba; do `yAt` je razlika 5 mm. |
| koli | Avtopilot igralca na mokrem zapelje s ceste pri 1599 m in 1646 m. Ograjo zadene pri 78–85 km/h, cesta je široka 3,6 m (škoda 0,18). | nizka | Kot pri kanabi: hitrost avtopilota na mokrem. | ni napaka v igri (kot kanaba; brez tekmecev čisto). |
| killar | Na mokrem se igralec in AI dotakneta pri 1571–1578 m in 1791–1795 m. | nizka | To spada med trke (#608), samo zapisano. | ni popravljivo brez trkov (#608) |
| killar | Avtomobili vozijo 0,3–0,5 m nad `yAt`. Razlog sta razgibanost in kolesnice (namenoma), zato to ni napaka. | – | – | – |
| katu, killar | Zima in sneg dasta enake čase. Na makadamu je to namenoma (`rk=0`). | – | – | – |
| isalo | Sovoznik na 2,5 km ne prebere nobenega ovinka (0 opomb). Najmanjši polmer je 98 m in ni grbin, zato to ni napaka. | – | Ob dodelavi (#1218) po želji dodaj opombo za znamenitost. | – |
| kagerod, kildare | Mreža leži »za« ciljno črto, ker se `s` na krožni progi ovije prek 0. Start je pravilen. | – | – | – |
| vse | Zatikanja sličic v brskalniku nisem meril. Meritve so v `tests/golden/perf.json` in v temi perf. | – | Po potrebi ločen pregled v brskalniku. | – |
