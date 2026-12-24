# GASILEC: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/gasilec.js`, polje `mounts`; zasnova: `docs/titan-cisterna.md`, »Novi tovornjaki« (13. 11. 2026).

GASILEC (14. 11. 2026) je imel do 24. 12. 2026 28 svojih mest po TITANOVIH (kabina 0,2 m bolj spredaj): `krilo` na zadnjem robu strehe nadgradnje, `zadnje_luci` v črnih ploščah na zadnji steni, `zamasek` na desnem pragu med osema; lestev (`ladder`) in svetlobni most (`lightbar`) sta dela za razbijanje.

## Na raven KOLIBRIJA (24. 12. 2026, K105)

Mest: **28 → 29 od 38** (dodana `antena`: radijska antena na strehi kabine ob lestvi, za svetlobnim mostom); pregled `node tests/deli-pregled.test.js gasilec` 14/15 (zadnji luči ne visita več: mesto `zadnje_luci` je 20 mm za črno ploščo kot pri TITANU; ostane stara napaka, ki jo je prej zakrival izpis prvih treh: `stabilizatorji` 1 in 3–16 okoli 62 mm od tal).

Česa na gasilskem vozilu v resnici ni in kaj ima namesto tega:

| Mesto | Zakaj ne | Gasilčev del |
|---|---|---|
| `aero` | jeklen odbijač, zadaj stopnica | odbijača (`bumperF`, `bumperR`) |
| `hauba` | kabina nad motorjem, pokrova ni | maska (`grille`) |
| `auspuh` | izpuh ni na zadku (zadaj stopnica in navijak) | — |
| `prtljaznik`, `zaluzije` | zadaj stena nadgradnje, ni pokrova ne okna | omare z roletami v nadgradnji |
| `streha`, `stresna_zajemalka` | streha kabine pod svetlobnim mostom in glavo lestve, streha nadgradnje pohodna pod lestvijo | svetlobni most (`lightbar`), lestev (`ladder`) |
| `crte`, `nalepke` | ni havbe, strehi sta pod lestvijo | beli pas po boku, številka na pohodni strehi |
