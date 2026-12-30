# SRŠEN 3: deli iz garaže

Kategorija: Dirkalni. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Dirkalni«.

- SRŠEN 3 (23 → 24): `hauba` po hrbtu snemljivega pokrova motorja za zajemom zraka (del `cover`). Antena iz garaže se je zato preselila s hrbta pokrova na vrh kadi pred kokpitom (kot pri HUDOURNIKU): na istem hrbtu bi se križala s pokrovom (pregled parov, 2 cm). Črt in nalepk nima: avto nima plasti za risanje po lastnih kožah (kot jo ima HUDOURNIK, `skinLayer`); to je ločena naloga.

## Notranjost, motorni prostor in podvozje

**SRŠEN 3** (22. 12. 2026, jure.kopac26, veja `deli/srsen`, po #2068; `js/cars/srsen.js`): notranjost, motorni prostor in podvozje na ravni KOLIBRIJA, po videzu manjših formul (splošno, brez kopije enega vozila, brez napisov in znamk). Zunanja lupina med vožnjo je skoraj enaka (1296 trikotnikov od 1400; dodana zgornja stran difuzorja), notranji blok 1020 od 1400 (`look.budget.inner`).

- Nov del za razbijanje `cover` (pokrov motorja z zajemalko nad glavo, `parts.extra`, cona zadaj, `th` 0,8): ista lupina kot prej, zdaj svoj del; fizika vožnje se ne spremeni.
- Kokpit (nad temnim pokrovom odprtine): volan s ploščo, ročajema, zaslonom, lučkami prestavljanja, gumbi in lopaticama, voznikove podlahti in rokavice na njem, oblazinjen naslon okrog čelade, pasova, stikalna plošča desno, ročica razmerja zavor levo.
- Pod pokrovom: lok z zračno komoro, vrstni šestvaljnik (blok, pokrov ventilov s tuljavami, zbiralnik polnilnega zraka, šest izpušnih cevi v zbiralnik), turbopolnilnik nad zvonom, izpušna cev nad menjalnikom, menjalnik, ohišje diferenciala, zadnja blažilnika z vzmetema, stabilizator.
- Za nosom: sprednji del školjke z nosilci vilic, zavorna valja s posodicama, sprednja blažilnika. V bokih: nagnjena hladilnika s posodama in cevema, bočni cevi za trk, levo hladilnik polnilnega zraka, desno krmilna enota.
- Podvozje (`sub: 'dno'`): referenčna plošča, lesena deska z drsniki, robova poda, štiri rebra difuzorja. Slike: `Render.carShot({ id: 'srsen', cut: ['cover', 'nose', 'podL', 'podR'] })`; garaža pokrova formule ne odpre.

## K106: mesta do ravni KOLIBRIJA (24. 12. 2026, biketraveler)

SRŠEN (24 → 26; KOLIBRI 38). Novi mesti: `crte` (po hrbtu pokrova motorja, po vrhu školjke pred kokpitom in po nosu, mimo štartne številke) in `nalepke` (na bokih nosu, stranskih ohišij in pokrova, mimo številk na ohišjih, ter na vrhu školjke). Plast leži na ploskvah lupine, vsaka v svojem delu (`nose`, `body`, `podL`, `podR`, `cover`), kot pri HUDOURNIKU; serijski avto je enak kot prej. Kolibrijevih mest, ki jih na tem vozilu v resnici ne more biti, ne dodajamo; namesto vsakega je zapisano mesto tega vozila, ki ga garaža ponuja namesto njega. Imena in vrednosti fizike so enaki.

| Kolibrijevo mesto | Zakaj ga tu ne more biti | Mesto tega vozila namesto njega |
|---|---|---|
| `zarometi`, `zmigavci`, `relijske_luci` | dirkalnik brez cestne opreme nima žarometov ne smernikov | `zadnje_luci` (dežna luč) |
| `maska` | nos nima hladilne maske, zrak gre v stranski ohišji | `aero` (krilca na prednjem krilu) |
| `prtljaznik` | za motorjem ni prtljažnika, tam sta menjalnik in difuzor | `hauba` (snemljiv pokrov motorja) |
| `lovilci_blata` | odprta kolesa brez blatnikov, zavesic ni kam pritrditi | `aero` (robovi dna in difuzorja) |
| `streha`, `stresna_zajemalka`, `zaluzije`, `soncni_pas`, `zatemnitev` | odprt kokpit: ni strehe, zadnjega stekla ne šip | `hauba` (zračnik nad glavo voznika je del pokrova), `antena`, `ogledala` |
| `vrata` | školjka nima vrat, voznik vstopa od zgoraj | `nalepke` in `crte` na bokih |

Prej in potem v garaži: ![SRŠEN](../slike/garaza/k106-srsen-pred-po.webp)
