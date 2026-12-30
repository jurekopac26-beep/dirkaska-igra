# TORNADO V8: deli iz garaže

Kategorija: Dirkalni. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Dirkalni«.

| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |
|---|---|---|---|
| TORNADO | `headL` / `headR` (nalepki luči s črno obrobo, `on: 'bumperF'`; smernika ostaneta na nosu), `tailL` / `tailR` (polovici črne plošče z lučjo) | namesto rezila spojlerja, v delu `wing` | v obliki nalepke (`shape`), v črni obrobi |

- TORNADO, motorni prostor na ravni KOLIBRIJA (22. 12. 2026): V8 z uplinjačem spredaj v cevnem okvirju, blok s suhim karterjem, glavi z rdečima pokrovoma ventilov, štiri cevi izpuha na stran v zbiralnik, razdelilnik s kabli svečk, sesalni kolektor, menjalnik, hladilnik s cevmi, posode za olje, vodo in zavore, v repu rezervoar goriva s polnilom. Serijski deli stojijo na mestih skritih delov in se umaknejo delu iz garaže: `filter_zraka` (okrogli filter s kanalom od stekla), `turbo` (jermenski pogon z ventilatorjem), `akumulator` (na rezervoarju v repu). Na Visokih (`K.hi`) še rebra pokrovov, zgornje cevi okvirja, pasova rezervoarja, dodatne cevi in kabli. Riše se šele, ko odpade kak del; zunanjost je enaka trikotnik za trikotnikom (1252).
- TORNADO, podvozje za pogled od spodaj (22. 12. 2026): podobmočje `dno` **notranjega bloka** (`noCrush`; odločitev uporabnika 22. 12. ob 14.20: zunanja lupina in vse meje ostanejo, kot so bile). Normalni 4 trikotniki: ravna tla med kolesi in dno repa, prostor motorja spredaj odprt; Visoki 54: še plošča nosu, tunel s kardanom, živa zadnja prema z diferencialom, ploščat izpuh z dušilcema do konic v desnem pragu. Notranjost, motor in dno so skupaj obrezani na mejo KOLIBRIJA (odločitev uporabnika 22. 12. ob 16.08; `look.budget` 1400, `budgetHi` 1750): 1800 → 1400 trikotnikov, Visoki 2250 → 1734. Odpadle so ploskve, ki jih nihče ne vidi (lokalna `bx` in `slab` narišeta samo naštete stranice), stranice na okroglih delih in črtice malih merilnikov; vsi deli in njihova mesta so ostali. Vidi se samo v pogledu od spodaj (#1966 nariše notranji blok). Serijskih vzmeti, blažilnikov in stabilizatorjev ni: njihova mesta so za dele iz garaže.

## Mesta delov na raven KOLIBRIJA (K115, 24. 12. 2026)

KOLIBRI ima 38 mest (`def.mounts`). Imena in vrednosti fizike so nespremenjena; serijski avto je enak (odtis `tools/deli-odtis.js`).

- Mest: 34 → 37 od 38.
- Dodano: `streha` (ozka plošča med strešnima letvama, pred zavihkoma), `stresna_zajemalka` (na sprednjem robu strehe, do zavihkov), `prtljaznik` (krov zadka; s krilom iz garaže brez spojlerja).
- Ne more biti: `auspuh` zadaj. Serijski izpuh izstopa iz desnega praga pred zadnjim kolesom, zadek je zaprt z difuzorjem in odbijačem; koncev cevi zadaj ni kam postaviti. Predlog namesto njega (čaka na odločitev): bočni konci izpuha v pragu (16 možnosti na istem mestu).
- Zadnje luči iz garaže (24. 12. 2026, B717): steklo je 4 mm pred črno ploščo repa (prej 4 do 5 mm za njo); `mounts.zadnje_luci.x` premaknjen za 9 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
