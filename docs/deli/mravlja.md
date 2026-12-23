# MRAVLJA: deli iz garaže

Kategorija: Dirkalni. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Dirkalni«.

| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |
|---|---|---|---|
| MRAVLJA | ni (kart nima luči) | ni (kart) | ni |

- MRAVLJA (kart): kolesa, zavore, matice, barva, luč pod avtom, gume, čeljusti, dim gum (`dim_gum.w`: široke zadnje gume).
  - Motor v podrobnostih (22. 12. 2026): kart nima haube, zato motor lupine ne spremeni (števili trikotnikov s kokpitom in podvozjem: naslednja alineja), podrobnosti vodno hlajenega dvotaktnega enovaljnika (svečka in tuljava, jezičkasti ventil, prirobnica in vzmeti izpuha, zaganjalnik z akumulatorjem, črpalka goriva s cevmi, hladilni krog s črpalko na osi, veriga) pa so v notranjem bloku `body`, ki se nariše, ko kak del visi ali odpade. Skritih mest iz garaže nima, nič ni zasedeno.
  - Podvozje za pogled od spodaj (22. 12. 2026, veja `podvozje/mravlja`): kart nima talne plošče, vzmeti, stabilizatorjev in diferenciala, zato je spodaj to, kar ima kart: spodnja stran talne plošče na ušesih z vijaki, najlonska drsnika pod nosilcema okvirja, krmilni vzvod z veznima drogovoma do premnikov, zavorni drog do glavnega valja ob sedežu in vod do zadnje čeljusti, nosilca in opori sedeža, ohišji ležajev zadnje osi s pestoma diska in zobnika, zibka izpušne komore z vzmetema in obesa dušilca na gumi. Vse je v notranjem bloku `body` (skupaj z motorjem 900, na Visokih 1308 trikotnikov; lasten proračun `look.budget` 1150, `look.budgetHi` 1750: višja meja notranjega bloka, odločitev uporabnika 22. 12. 2026). Po spoju s kokpitom (`notranjost/mravlja`, #1947) so vezna drogova, opore sedeža, zavorni drog z glavnim valjem, vrvica plina, pokrov in cev rezervoarja samo v kokpitu (zunanja lupina 1676, Visoki 1860; proračun 1750), notranji blok jih ne riše še enkrat. `tools/deli-odtis.js --check` zato javi DIFF samo zaradi notranjega bloka (šteje tudi notranje trikotnike); garaža za pogled od spodaj nariše celo geometrijo (`U.N`), kot pri odprtem pokrovu.
- **MRAVLJA: 10 mest v garaži** (`js/cars/mravlja.js`, polje `mounts`). Krilo (merilo 0,58) stoji na zadnjem odbijaču in odpade z njim; auspuh ima lonec prečno za sedežem, sredinski izpuhi so desno od sredine, ob koncu serijske ekspanzijske komore. Delov karoserije, luči, stekel, vzmetenja in skritih delov gokart nima.
