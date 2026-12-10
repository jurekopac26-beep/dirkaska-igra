# Bâlea, Romunija: dan dirke (raziskava in možnosti)

Naloga: UKAZ 15.55 (#1627). Koda: konec `js/world-balea.js` (lastni graditelj dneva dirke, ovit okoli `PL_LOOK.balea.extra`), za zastavico. Kartica: `docs/vprasanja.md`, `dd-balea`.

## Kaj pravijo viri

- **Dirke na tem odseku ni.** Državno prvenstvo v vožnji v klanec poteka drugod (npr. Transalpina, Rânca); javnih posnetkov ali slik dirke na cesti DN7C med Bâlea Cascadă in Bâlea Lac nismo našli.
- **Zapore DN7C pa so.**
  - Športna prireditev: zapora od km 62+100 do km 116+808, 7.00–18.00 (informat.ro, observatornews.ro, romania-insider.com).
  - Kolesarski dan: zapora 10.00–17.30 ob predoru pri Bâlea Lac (g4media.ro, capital.ro, stirileprotv.ro).
  - Poskus hitrostnega rekorda: zapora Bâlea Cascadă (km 116+808) – Bâlea Lac (km 129+500) do 14.00 (alba24.ro, adevarul.ro, romania-insider.com).
  - Zimska zapora približno od novembra do junija ali julija (romania-insider.com).
- **Pravila romunske zveze za vožnjo v klanec** (fras.ro: športni pravilnik CNVC 2024, pravilnik za vožnjo v klanec 2026, sestanek voznikov RO/EN):
  - redarji z zastavicami na mestih ob progi (modra, zastavica za spolzko cesto);
  - reševalno vozilo in vozilo za posredovanje na startu;
  - v zaprtem parku za ciljem 30 km/h.
- **Iz splošne prakse vožnje v klanec, za Bâleo brez vira** (označeno kot predpostavka):
  - slamnate bale na zunanji strani ovinkov in kupi gum na izhodih;
  - rdeče-bel trak ob robu.
- Uporabljena so samo dejstva; imen prireditev, organizatorjev, oseb in znamk ni. Brez Google Maps, Earth in Street View; kraj samo iz OSM (že v `balea.md`).

## Kaj je v igri (vse za črto ograje, brez trkov, vožnja nespremenjena)

| Možnost | Vsebina |
|---|---|
| **A skromno** | zapora pod startom (patrulja, rdeče-bele pregrade, stožci); redarji z gasilnikom na startu, cilju in ob vsakem ovinku; reševalno vozilo za startom; rdeč terenec gorske reševalne službe pri cilju |
| **B srednje** (priporočeno) | A + redar na ~350 m; bale ob zunanji strani ovinkov (±18 m); rdeče-bel trak ob ovinkih, startu in cilju; 3 nadstreški in 2 WC na parkirišču ob jezeru |
| **C polno** | B + kupi gum na izhodih ovinkov; 3 nadstreški in 3 servisna kombija pod startom; jeklene ograje na startu in cilju; oder za kamero pri predzadnjem ovinku; 5 nadstreškov in 4 WC ob jezeru |

- Novih gledalcev ni (samo osebje: redarji, policist, reševalec, snemalec).
- Barve brez napisov in znakov; avti svetli.
- Merjenje (pogled za avtom, nizki detajli, vsakih 80 m od starta do cilja):

| | brez | A | B | C |
|---|---|---|---|---|
| klici risanja, največ | 195 | 195 | 195 | 195 |
| oglišča, največ | 426k | 427k | 441k | 454k |

Vse je v proračunu (300 klicev, 900k oglišč).

## Zastavica

- Odločitev 9. 12. (17.35): **C**. `ON = true`, `RECOMMENDED = 'C'` v `js/world-balea.js` (dan dirke, na koncu datoteke).
- V naslovu za primerjavo: `?dd=A`, `?dd=B`, `?dd=C`; `?dd=0` pomeni brez dneva dirke.

## Slike

V `docs/slike/balea-dan-dirke/`, `<A|B|C>-1140.webp` (drugi ovinek, s ≈ 1161 m po startu) in `<A|B|C>-3570.webp` (cilj, parkirišče ob jezeru). Izbrana C s kamero za avtom: `C-1.webp` (cilj, privzeto brez naslova).
