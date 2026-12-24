# LASTOVKA: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/lastovka.js`, polje `mounts`; zasnova: `docs/titan-cisterna.md`, »Novi tovornjaki« (13. 11. 2026).

LASTOVKA je imela do 24. 12. 2026 10 svojih mest (`krilo` na zadnjem robu strehe, `zarometi`, `platisca`, `maska`, `zadnje_luci`, `zavore`, `matice`, `barva`, `luc_pod_avtom`, `gume`); luči so svoji deli v črni plošči (`headL` / `headR`, `tailL` / `tailR`), prtljaga na strehi je en del (`luggage`).

## Na raven KOLIBRIJA (24. 12. 2026, K105)

Mest: **10 → 29 od 38**; pregled `node tests/deli-pregled.test.js lastovka` 15/15. Skriti deli imajo oporo: `vzmeti` in `amortizerji` stojijo na podstavkih na tleh nad osmi (`perch`), `stabilizatorji` v objemkah na tleh, `akumulator` na tleh, `turbo` ob boku motorja, `filter_zraka` na polici z nosilcem od motorja (`arm`); `relijske_luci` 5–8 so na nosu, njihove noge na odbijaču; steklo zadnjih luči je 4 mm pred črno ploščo (prej v isti ravnini, 24. 12. 2026).

Popravek po pregledu (24. 12. 2026): `nalepke` so dvignjene nad beli zamah (`lift: 0.0045`) in na strehi stojijo ob štartni številki; `crte` na strehi dobijo podlago v barvi laka (`base`), da so vidne na vseh lakih; plavuti `antena` stojijo levo ob številki (`side: true`).

Dodano (19): `zmigavci`, `relijske_luci`, `vlecne_kljuke`, `lovilci_blata`, `auspuh` (pod zadnjim odbijačem), `streha` in `antena` (na zadku strehe, za prtljažnikom), `crte`, `nalepke`, `zamasek` (desni bok), `celjusti`, v motornem prostoru zadaj `filter_zraka`, `akumulator`, `turbo`, `cip`, pod avtobusom `vzmeti`, `amortizerji`, `stabilizatorji`, `dim_gum`.

Česa na avtobusu v resnici ni in kaj ima namesto tega:

| Mesto | Zakaj ne | Avtobusov del |
|---|---|---|
| `aero` | raven čelni in zadnji zid, odbijača sta ravni gredi | odbijača (`bumperF`, `bumperR`) |
| `hauba` | motor je zadaj pod sedeži, spredaj ni pokrova | motorni prostor zadaj |
| `prtljaznik` | zadaj ni pokrova prtljažnika | prtljaga na strehi (`luggage`) |
| `stresna_zajemalka` | streho zasedata klimatska naprava in prtljažnik | klimatska naprava na strehi |
| `zaluzije` | zadnje okno je del naslikanega pasu stekel | — |
| `ogledala` | serijski ogledali visita na rokah s strehe, avtomobilska nimajo kam | ogledali na rokah (`mirrorL`, `mirrorR`) |
| `vrata` | ena dvokrilna vrata na desni, brez dela vrat | vrata v desnem boku |
| `soncni_pas`, `zatemnitev` | stekla so naslikan pas, pravega stekla ni (šipe: ločena naloga) | prikaz proge nad vetrobranom |

Pregled meri žarke skritih delov pri vozilih, daljših od tovornjaka (medosje nad 5 m), po vsej dolžini (14 m namesto 4 m): prednja stena je lupina pred motornim prostorom.
