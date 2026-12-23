# Porto Moniz, Portugalska: dan dirke (raziskava in možnosti)

Naloga: UKAZ 15.55 (#1627). Raziskava in možnosti A, B in C so nastale v PR #1254 (veja `dodelava/portomoniz`). **Uporabnik je izbral C (polno)**, vožnja ostane enaka. Prenos nad tretjo fazo: veja `dodelava/portomoniz-dan-dirke`. Koda: `js/world-portomoniz-dan.js` (lastni graditelj, ovit okoli `PL_LOOK.portomoniz.extra`), samo za to progo, privzeto z možnostjo C. Skupne datoteke so nespremenjene.

## Kaj pravijo viri

- **Na tej cesti (ER101, Porto Moniz–Santa) vsako jesen teče regionalna dirka v hrib.** Teče v klanec, od mesta do Sante, okoli 3,76 km. Ima eno ogledno vožnjo in štiri merjene. Cesta je za dan zaprta, po odlokih regionalne vlade (madeira.gov.pt) v letih 2018, 2023, 2024 in 2025.
- **Pravila.** Pravilnik nacionalne zveze sledi splošnim navodilom mednarodne zveze za varnost vožnje v klanec:
  - redarji na postojankah z zastavicami in gasilnikom;
  - reševalno vozilo in posredovanje na startu;
  - zaščita na nevarnih mestih (gume, bale);
  - zapora ceste ves čas dirke.
- **Policija.** Ceste na Madeiri nadzira samo državna policija. Opis avta: temno modro in belo; v igri je bel avto z modrim pasom.
- **Ob cesti.** Bale in kupi gum so na zunanji strani ovinkov. Rdeče-bel trak je na stebričkih ~1 m, redarji so v oranžnih jopičih. Na startu in cilju so beli šotori z mizo za merjenje časa.
- **Predpostavke brez vira:**
  - rumena barva reševalnega vozila z rdečim pasom;
  - rdeč terenec in tovornjak gasilcev;
  - WC za startom;
  - servisni kombiji in oder za kamero.
- Uporabljena so samo dejstva, brez prevzetega besedila ali slik. Ni imen prireditev, organizatorjev, oseb ali znamk. Brez Google Maps, Earth in Street View; kraj je samo iz OSM in javnega višinskega modela (že v `portomoniz.md` in Zaslugah).
- Prosto licenciranih slik ob progi nismo našli, zato ni novega vira v Zaslugah.

## Kaj je v igri (vse za robom trka, vožnja nespremenjena)

| Možnost | Vsebina |
|---|---|
| **A skromno** | zapori nad startom in za ciljem (policijski avto, pregrade, stožci); redarji z gasilnikom na startu, cilju in na obeh straneh vsakega ovinka; stožci na temenih; reševalno vozilo za startom; gasilski terenec za ciljem |
| **B srednje** | A + kupi gum na zunanji strani ovinkov; trak na startu, razglediščih in pred ciljem; redar na ~350 m; bel šotor in 2 WC za startom; jeklene ograje na zadnjih 20 m |
| **C polno (izbrano, v kodi)** | B + bale pred gumami, 3 servisni kombiji za startom, gasilsko vozilo pri zgornjem razgledišču, oder za kamero nad zadnjimi ovinki |

Novih gledalcev ni; ljudje (redarji, policist, gasilec; v C še snemalec na odru) so v instanciranem občinstvu kot osebje. Druga možnost za primerjavo: `?dd=A|B`, izklop `?dd=0`.

Postavljeno v možnosti C: 142 kupov gum, 63 bal, 303 m traku, 12 ograj, 10 pregrad, 11 stožcev, šotor, 2 WC, oder in 8 vozil (policija, reševalno, gasilski terenec in tovornjak, 3 kombiji; policijski avto je samo za ciljem, nad startom zanj ni prostora). Kjer ob ograji stoji greda, znak ali gledalec, ni ne gum ne bal; stožci stojijo samo tam, kjer je za robom trka prostor.

**Zapori ceste stojita na bankinah, ne čez asfalt.** V #1254 sta bili čez cesto 55 m pred startom in 110 m za ciljem. Tja pa avti pridejo: štartna vrsta sega do 118 m pred start, po cilju avti ustavijo do ~174 m za črto. Zato so pregrade in stožci zdaj za robom trka.

## Meritve (23. 12. 2026)

- **Vožnja**: vseh 41 številskih polj proge v brskalniku (os, širina, višine, rob trka levo in desno …) je pred spremembo in po njej enakih.
- **Razdalja do roba trka**: od 30.783 oglišč nove opreme nobeno ne sega čez rob trka; najbližje je 0,2 m za njim (~4095 m, za ciljem). Vseh 29 ljudi na tleh (redarji, policist, gasilci) stoji vsaj 0,9 m za robom trka.
- **Zmogljivost** (`perf.test.mjs`, šest mest, največ): 273 klicev in 860 tisoč oglišč; prej 272 in 843 tisoč (meja 300 in 900 tisoč).

## Slike

Veja `slike/portomoniz-dan-dirke`, `docs/slike/portomoniz/dan-dirke/{0,694,1640,2895,3985}m.webp`: levo pred, desno po; kamera za avtom. Vidi se: na startu bel šotor desno in dva kombija v ozadju, na prvem ovinku gume in bale za ograjo, pri razgledišču rdeč gasilski tovornjak za parkiriščem, nad ovinkom na 2941 m oder s snemalcem in vrsta bal, pred ciljem jeklene ograje in za ciljem gasilski terenec.
