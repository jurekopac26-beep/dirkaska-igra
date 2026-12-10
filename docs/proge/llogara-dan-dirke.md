# Llogara, Albanija: dan dirke (raziskava in možnosti)

Naloga: UKAZ 15.55 (#1627). Koda: `js/world-realizem15-llogara.js`, spodnji del (do 11. 12. brez nove vrstice v `index.html`; lastni graditelj, ovit okoli `PL_LOOK.llogara.extra`), za zastavico. Kartica: `docs/vprasanja.md`, `dd-llogara`.

## Kaj pravijo viri

- **Avtomobilske dirke na prelazu Llogara ni.** Javnih posnetkov ali slik dirke na stari cesti SH8 nismo našli. Vožnja v klanec v Albaniji poteka drugod, na primer pri Krujë.
- **Zapora ceste pa je bila.**
  - Kolesarska etapa 2025 je šla čez Llogaro: vzpon 2. kategorije, 10,7 km s 7,4 % (giroditalia.it).
  - Policijski načrt je zaprl cesto Vlorë–Himarë 11. 5. 2025, 12.30–17.30 (shqiptarja.com).
- **Pravila za vožnjo v klanec v Albaniji.** Krujë sledi splošnim navodilom mednarodne zveze za vožnjo v klanec (pravilnik dirke 2024 na cez-motorsport.com, splošna navodila za 2026 na fia.com):
  - redarje da nacionalna avtomobilska zveza;
  - glavni zdravnik, reševalno vozilo in posredovanje na startu;
  - zaščita na nevarnih mestih (gume, bale);
  - zapora ceste ves čas dirke.
- **Policija.** Novi policijski terenci so beli z modrim pasom (kryeministria.al, vladna stran). Za nujno pomoč je javna služba (mia.gov.al).
- **Cesta.** Na večini izpostavljenih ovinkov so zaščitne ograje (himara.net).
- **Predpostavke brez vira:**
  - rdeči terenec reševalcev;
  - barve reševalnega vozila in gasilskega tovornjaka;
  - rdeče-bel trak;
  - nadstreški in WC na parkirišču pri vrhu.
- Uporabljena so samo dejstva, brez prevzetega besedila ali slik. Ni imen prireditev, organizatorjev, oseb ali znamk. Brez Google Maps, Earth in Street View; kraj je samo iz OSM (že v `llogara.md`).
- Strani zaradi omrežja nismo brali v celoti; dejstva so iz povzetkov iskanja.

## Kaj je v igri (vse za ograjo ali na bankini, brez trkov, vožnja nespremenjena)

| Možnost | Vsebina |
|---|---|
| **A skromno** | zapori pod startom in za ciljem (policijski terenec, policist, pregrade, stožci); redarji z gasilnikom na startu, cilju in na obeh straneh vsakega ovinka; stožci na temenih; reševalno vozilo za startom; rdeč reševalni terenec na parkirišču pri vrhu |
| **B srednje** (priporočeno) | A + gume na zunanji strani ovinkov; redar na ~350 m; senčniki na odprtem južnem pobočju; trak na startu, prelazu in cilju; 2 nadstreška in 2 WC na parkirišču pri vrhu |
| **C polno** | B + bale pred odprtimi ovinki; jeklene ograje na startu in cilju; 3 servisna vozila za startom; gasilski tovornjak na prelazu; oder za kamero ob zadnjem ovinku; 4 nadstreški in 3 WC |

- Novih gledalcev ni, samo osebje: redarji, policist, reševalec, snemalec.
- Barve so brez napisov in znakov; avti so svetli.
- Merjenje: pogled za avtom, nizki detajli, vsakih 80 m od starta do cilja (51 mest).

| | brez | A | B | C |
|---|---|---|---|---|
| klici risanja, povprečje / največ | 80 / 168 | 80 / 168 | 80 / 168 | 80 / 168 |
| oglišča, povprečje / največ | 304k / 503k | 304k / 505k | 318k / 527k | 318k / 538k |

Vse je v proračunu (300 klicev, 900k oglišč).

## Zastavica

- Odločitev 9. 12. (#1627, 18.00): **C**. V `js/world-realizem15-llogara.js` (spodnji del) je `ON = true`, `RECOMMENDED = 'C'`.
- V naslovu za primerjavo še `?dd=A`, `?dd=B` ali `?dd=C`; `?dd=0` izklop.
- `js/world-prelaz.js` poda graditelju še `CR`, `excl`, `sStart`, `sFin`, `padF` in ostale (že na `main`).
- Prelaz ni več na stalnih 1.720 m: graditelj ga poišče po imenu »Qafa e Llogarasë« v `T.def.names`, zato tudi na 7,5-km progi (#1539, prelaz pri 5.255 m) gasilci, trak in »odprto južno pobočje« ostanejo na pravem mestu.

## Slike

V `docs/slike/llogara-dan-dirke/`:
- `<A|B|C>-410.webp`: ovinek v gozdu, s ≈ 410 m;
- `<A|B|C>-3250.webp`: ovinek nad morjem, s ≈ 3250 m;
- `C-1.webp`: izbrana C brez naslova (vklopljena), s ≈ 3250 m.
