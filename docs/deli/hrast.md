# HRAST: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/hrast.js`, polje `mounts`; zasnova: `docs/titan-cisterna.md`, »Novi tovornjaki« (13. 11. 2026).

HRAST ima mesta in dele vlačilca ZRCALNEGA VLAKA (34) in tri svoja, skupaj **37 od 38** (26. 12. 2026, veja `avti/velika-vozila-b-2612`; odločitev uporabnika 24. 12., #2098: vsa vozila na ravni KOLIBRIJA). Krilo je malo ožje kot pri njem (`krilo.w` 0,68 namesto 0,72), bič antene 4 stoji malo bolj spredaj (`antena.whip` 0,55 namesto 0,45), da so njegovi konci mimo najširših koncev dimnikov; stekla strešnega okna so ožja (`streha.wr` 0,52), med nogama krila; sprednji vlečni kljuki sta višje (`vlecne_kljuke.f`), nad spojlerjem odbijača. Kopijo in tri dodana mesta preverja `tests/novi-tovornjaki.test.js`; ZRCALNI VLAK ostane, kot je bil.

| Mesto | Polje | Del |
|---|---|---|
| `spojler_spredaj`, `spojler_strani`, `spojler_zadaj` | kot ZRCALNI VLAK | v `js/deli/spojlerji.js` (`MESTA`), prej `aero` |
| `auspuh` | `stacks` | konci pokončnih dimnikov, od 9 naprej ščitniki čez serijske (`shield`); najvišji konec 3,42 m |
| `prtljaznik` | `boxes` | zaboja za orodje za kabino nad rezervoarjema |

Česa ne more imeti:

| Mesto | Zakaj ne | Ustrezen del |
|---|---|---|
| `zaluzije` | zadnja stena kabine je zaprta, okna ni | zaboja za kabino (`prtljaznik`) |
