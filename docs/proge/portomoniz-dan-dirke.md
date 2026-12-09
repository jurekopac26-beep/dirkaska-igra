# Porto Moniz, Portugalska: dan dirke (raziskava in možnosti)

Naloga: UKAZ 15.55 (#1627), v PR #1254 (veja `dodelava/portomoniz`, delo računa jure.kopac26). Koda: `js/world-portomoniz-dan.js` (lastni graditelj, ovit okoli `PL_LOOK.portomoniz.extra`), privzeto vklopljen z možnostjo B. Kartica: `docs/vprasanja.md`, `dd-portomoniz`.

## Kaj pravijo viri

- **Na tej cesti (ER101, Porto Moniz–Santa) vsako jesen teče regionalna dirka v hrib.** Teče v klanec, od mesta do Sante, okoli 3,76 km. Ima eno ogledno vožnjo in štiri merjene. Cesta je za dan zaprta, po odlokih regionalne vlade (madeira.gov.pt) v letih 2018, 2023, 2024 in 2025.
- **Pravila.** Pravilnik nacionalne zveze (fpak.pt) sledi splošnim navodilom mednarodne zveze za varnost vožnje v klanec (fia.com):
  - redarji na postojankah z zastavicami in gasilnikom;
  - reševalno vozilo in posredovanje na startu;
  - zaščita na nevarnih mestih (gume, bale);
  - zapora ceste ves čas dirke.
- **Policija.** Ceste na Madeiri nadzira samo državna policija (PSP). Opis avta: temno modro in belo; v igri je bel avto z modrim pasom.
- **Ob cesti.** Bale in kupi gum so na zunanji strani ovinkov. Rdeče-bel trak je na stebričkih ~1 m, redarji so v oranžnih jopičih. Na startu in cilju so beli šotori z mizo za merjenje časa.
- **Predpostavke brez vira:**
  - rumena barva reševalnega vozila z rdečim pasom;
  - rdeč terenec in tovornjak gasilcev;
  - WC za startom;
  - oder za kamero (C).
- Uporabljena so samo dejstva, brez prevzetega besedila ali slik. Ni imen prireditev, organizatorjev, oseb ali znamk. Brez Google Maps, Earth in Street View; kraj je samo iz OSM in javnega višinskega modela (že v `portomoniz.md` in Zaslugah).
- Prosto licenciranih slik ob progi nismo našli, zato ni novega vira v Zaslugah.

## Kaj je v igri (vse za ograjo ali na bankini, brez trkov, vožnja nespremenjena)

| Možnost | Vsebina |
|---|---|
| **A skromno** | zapori nad startom in za ciljem (policijski avto, pregrade, stožci); redarji z gasilnikom na startu, cilju in na obeh straneh vsakega ovinka; stožci na temenih; reševalno vozilo za startom; gasilski terenec za ciljem |
| **B srednje (priporočeno, v kodi)** | A + kupi gum na zunanji strani ovinkov; trak na startu, razglediščih in pred ciljem; redar na ~350 m; bel šotor in 2 WC za startom; jeklene ograje na zadnjih 20 m |
| **C polno** | B + bale pred gumami, 3 servisni kombiji za startom, gasilsko vozilo pri zgornjem razgledišču, oder za kamero nad zadnjimi ovinki |

Novih gledalcev ni; ljudje (redarji, policist, gasilec) so v instanciranem občinstvu kot osebje. Vklop: `?dd=A|B|C`, izklop `?dd=0`.

## Obremenitev (`node tools/obremenitev.mjs portomoniz`, klici / oglišča)

| Vzorec | Prej | Potem (B) |
|---|---|---|
| 0 | 272 / 849,1k | 272 / 860,0k |
| 1 | 305 / 883,8k | 308 / 898,6k |
| 2 | 249 / 599,7k | 251 / 606,2k |
| 3 | 227 / 654,4k | 229 / 668,1k |
| 4 | 239 / 668,7k | 239 / 686,5k |
| 5 | 273 / 768,0k | 275 / 783,2k |

Vzorec 1 je bil nad 300 klici že prej. Oglišča ostanejo pod 900k.

## Slike

`docs/slike/portomoniz-dan-dirke/<A|B|C>-15.webp` (start), `<A|B|C>-670.webp` (prvi ovinek), kamera za avtom (`tools/shot.mjs --q dd=…`).
