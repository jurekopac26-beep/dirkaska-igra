# TIGER GT: deli iz garaže

Kategorija: Dirkalni. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Dirkalni«.

| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |
|---|---|---|---|
| TIGER | `headL` / `headR` (ozki luči v kotih odbijača, `on: 'bumperF'`, z lečo, potegnjeno nazaj čez nos), `tailL` / `tailR` (polovici svetlobnega pasu), `wiperFront` | namesto krila na labodjih vratovih, v delu `wing` | v obliki ozke luči (`shape`), v njenem črnem okvirju; leča čez nos v barvi luči iz garaže |

- TIGER, motorni prostor (22. 12. 2026, raven KOLIBRIJA, svoj motor): V8 z dvema rdečima pokrovoma glav, zbiralnika izpuha, hladilnik, varnostni rezervoar goriva; škatla filtra je v delu `filter_zraka`, akumulator v `akumulator`. Podrobnosti samo na Visoki (`K.hi`): izpušne cevi, tuljave, jermen, rezervoar olja, posodici zavor, ventilatorja, posode za tekočine. Lupina nespremenjena (1388); notranji blok skupaj s podvozjem v naslednji vrstici.
- TIGER, podvozje (22. 12. 2026, za pogled od spodaj v garaži): ravno dno od nosu do grla difuzorja, ščitnik motorja, menjalnik in kardan v tunelu, diferencial, polgredi, ročici, izpuh z loncema v vdolbinah dna. Visoki doda letev, stabilizatorja, obešala, ščita in drsnike. Podobmočje `dno` dela `body` je v **notranjem bloku** (odločitev 22. 12.: `K.part('body', …, { sub: 'dno', noCrush: true, inner: true })`), zunanja lupina je enaka kot brez dna (1388 od 1400). Da gre dno v mejo, sta notranjost in motorni prostor poenostavljena (števci, stikala, volan, pedala, tirnice sedeža; na Visoki tudi drobnarije motorja). Kabina je nato dobila nove podrobnosti (prestavni ročici, črtice števcev, zračni reži, radijska škatla, gumb zavor, objemka gasilnika, rameni pasovi do pregrade), prostor zanje so dale nikoli vidne ploskve: notranji blok 1391 od 1400 (Visoki 1749 od 1750). Od spodaj se vidi šele, ko garaža riše notranji blok (#1966).

## Mesta delov na raven KOLIBRIJA (K115, 24. 12. 2026)

KOLIBRI ima 38 mest (`def.mounts`). Imena in vrednosti fizike so nespremenjena; serijski avto je enak (odtis `tools/deli-odtis.js`).

- Mest: 34 → 38 od 38.
- Dodano: `streha` (ozka plošča v strehi med lokoma kletke, 0,36 m), `stresna_zajemalka` (na sprednjem robu strehe), `prtljaznik` (krov pod krilom je pokrov; s krilom iz garaže brez svojega spojlerja, `wing: true`), `zamasek` (čep goriva na desnem boku za vrati; K153, 24. 12. 2026: bok se tam v tlorisu oži z 1,000 m pri x −1,15 na 0,910 m pri −0,62, zato zamašek leži v ravnini boka, `tilt: −0,17`, pri x −1,02, y 0,75; vseh 16 možnosti 1,5 mm nad pločevino, prej zadaj do 7 mm pod njo in spredaj 10 mm stran).
- Nič ni izpuščeno.
