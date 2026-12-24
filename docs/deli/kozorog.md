# KOZOROG TC: deli iz garaže

Kategorija: Dirkalni. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Dirkalni«.

| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |
|---|---|---|---|
| KOZOROG | `headL` / `headR` (pravokotni luči v črnem pasu), `tailL` / `tailR` (z okvirjem in rebri stekla), `wiperFront` | namesto krila, v delu `wing` | v črnem pasu namesto luči (`shape`: obris pasu) |

- KOZOROGOVA luč za dež je na desni polovici mreže zadnjih luči: ugasne z desno zadnjo lučjo (prej s pokrovom prtljažnika).
- KOZOROG, motorni prostor na ravni KOLIBRIJA (22. 12. 2026): prečni štirivaljnik s turbom, železen blok s karterjem, glava z rdečim pokrovom ventilov, pokrov krmilja na desnem koncu, menjalnik z zvonom na levem in polosi do koles; štiri cevi izpuha s čela glave v turbino in cev pod avto, sesalni zbiralnik za glavo s polnilno cevjo od hladilnika polnilnega zraka nad hladilnikom, hladilnik s posodama, ventilatorjem in cevema, ob požarni steni posode za hladilno tekočino, zavore in oljne hlape, škatla varovalk s snopom kablov, vzdolžna nosilca. Serijski deli stojijo na mestih skritih delov in se umaknejo delu iz garaže: `filter_zraka` (škatla filtra na menjalniku s cevjo do kompresorja), `turbo` (kompresor, turbina, cev do hladilnika polnilnega zraka), `akumulator`; desna polovica pokrova ventilov ostane prosta za `cip`. Notranji blok 1380 → 1752 trikotnikov, Visoki 1730 → 2425 (`K.hi`: tuljave s snopom, pokrov olja, cev goriva, kolesi krmilja, merilna palica, pokrova posod, posoda sklopke, zavorna cev, posodi hladilnika polnilnega zraka, lopatice ventilatorja, nosilec motorja, pola akumulatorja); meja `budget.inner` 1800, `budgetHi.inner` 2450. Sedež ognja `body.engine` [1,45, 0,7] (prej iz `K.engine`). Zunanjost trikotnik za trikotnikom enaka (1366, Visoki 1596); `tests/deli-pregled.test.js kozorog` 15/15. Obrez na meji notranjega bloka (22. 12. 2026, #2014, tabla #382: meje obrežemo, ne dvigujemo): `budget.inner` 1400, `budgetHi.inner` 1750; kabina, motorni prostor in dno skupaj 1386, Visoki 1734 (samo voznik več). V motornem prostoru ostanejo velike oblike (blok s karterjem, glava, pokrov ventilov, menjalnik, polosi, cevi izpuha, turbo, zbiralnik, polnilne cevi, hladilnika, posodi, nosilca, opori blažilnikov s prečko); drobni deli in `K.hi` podrobnosti so odstranjeni, cevi so tristrane. Dno: ploske oblike in tristrane cevi.

## Mesta delov na raven KOLIBRIJA (K115, 24. 12. 2026)

KOLIBRI ima 38 mest (`def.mounts`). Imena in vrednosti fizike so nespremenjena; serijski avto je enak (odtis `tools/deli-odtis.js`).

- Mest: 35 → 38 od 38.
- Dodano: `streha` (plošča v strehi za strešnimi lučmi, pred plavutjo), `stresna_zajemalka` (na sprednjem robu strehe, skrajšana do plavuti), `prtljaznik` (pokrov zadka pod krilom).
- Nič ni izpuščeno.

- Zadnje luči iz garaže (24. 12. 2026, K190): steklo je 4 mm pred črno obrobo luči (prej v isti ravnini, se je prebijalo); `mounts.zadnje_luci.x` premaknjen za 4 mm nazaj, serijski videz enak.
