# Killar, Indija: dan dirke

Okrasje ob cesti na dan dirke: `js/world-killar-obcestje.js` (`World.killarObcestje.dan`, razdelek »Dan dirke« na koncu datoteke), en klic iz `js/world-killar.js` (pred izločitvami za gledalce). Nova datoteka ni mogoča, ker je `index.html` do 11. 12. zamrznjen, zato je koda v obstoječi datoteki obcestja. Do odločitve je izklopljeno (`DAN = { on: false, opt: 'B' }`); za slike se izbere z `?dan=A|B|C` (`?dan=0` nič, `?dan=1` privzeta). Vprašanje je na kartici `killar-dan-dirke` v `docs/vprasanja.md`.

## Raziskava (10. 12. 2026)

- **Avtomobilske dirke ali uradne športne zapore na cesti Killar–Pangi javno nismo našli.** Dan dirke je zato postavljen tako, kot bi na takšni gorski cesti verjetno izgledal, po splošnih varnostnih smernicah za reli na zaprtih cestah (FIA, 2026) in po tem, kar je o cesti že v `docs/proge/killar.md`.
  - **Zapore:** na vseh treh cestah, ki se priključijo progi (obcestje iz OSM), trije jekleni pregradni elementi z rdeče-belimi prečkami čez cesto, stožci in policist. Policija v Indiji nosi kaki uniformo, zato so policisti v kaki barvi. V B še bel policijski avto z rdečim pasom in lučjo, v C drugi policist in dva zadržana avtomobila.
  - **Redarji:** v oranžnem, na startu, cilju, ob ostrem ovinku in na postajah ob cesti; v B z gasilnikom.
  - **Reševalno vozilo:** bel kombi z rdečim pasom in lučjo na startu in cilju.
  - **Trak:** rdeče-bel, na jeklenih količkih, samo tam, kjer stojijo ljudje (start, kontrole, ostri ovinek, cilj).
  - **Drugo:** enobarvni nadstreški in mize za merilce. V C ob cilju stranišči in cisterna za vodo, odrček za kamero ob ostrem ovinku in rumen bager na čakanju sredi proge (na tej cesti so zemeljski plazovi pogosti; da tam na dan dirke stoji stroj, je verjetno, ne potrjeno).
  - **Brez:** napisov, znakov, znamk in sponzorjev. Gledalcev ni; samo v C majhna skupina šestih domačinov ob kmetijah, za trakom.
  - Nič ne stoji na strani prepada (preverjeno ±12 m od vsake točke) in nič na mostu. Vse stoji ob cesti, na tleh blizu višine ceste.
- Uporabili smo samo javne opise in OSM. Google Maps, Earth in Street View nismo uporabili.

## Možnosti

| | Kaj | Slike (kamera za avtom; start, kontrola 1770 m, cilj 4395 m) |
|---|---|---|
| A skromno | 3 zapore, redarji na startu, cilju in vsakih 420 m, reševalni vozili | `docs/slike/killar-dan-dirke/A-0.webp`, `A-1770.webp`, `A-4395.webp` |
| **B srednje (priporočeno)** | A, policijski avti na zaporah, trak, gasilniki, redar vsakih 300 m, nadstreški na startu, kontrolah in cilju | `B-0.webp`, `B-1770.webp`, `B-4395.webp` |
| C polno | B, redarji vsakih 220 m po dva, zadržani avtomobili, odrček, bager, stranišči in cisterna na cilju, 6 domačinov ob kmetijah | `C-0.webp`, `C-1770.webp`, `C-4395.webp` |

- **Postavljeno:** A 18 ljudi (14 redarjev, 4 policisti), 9 pregrad, 12 stožcev, 3 vozila; B 26 ljudi, 35 kosov traku, 15 stožcev, 6 vozil, 5 nadstreškov; C 61 ljudi (47 redarjev, 8 policistov, 6 domačinov), 82 kosov traku, 14 vozil, 6 nadstreškov, bager.
- **Obremenitev** (`tools/obremenitev.mjs killar`, najtežji vzorec): brez dneva dirke 183 klicev in 469,2 tisoč oglišč, s C 184 klicev in 475,2 tisoč oglišč. Statično okrasje gre v obstoječe kose okolja (`scen`), ljudje v obstoječo množico: brez novih materialov in skoraj brez novih klicev. Pod mejami v `tests/golden/perf.json`.
- **Postavitev:** vse stoji zunaj vozne površine in nič ne trči. Fizika vožnje ni spremenjena.

## Viri

- Varnostne smernice za reli (zapore, redarji, reševalna vozila, trak): FIA Rally Safety Guidelines 2026, https://www.fia.com/sites/default/files/rally_safety_guidelines_2026_en_web_0.pdf (avtorske pravice, samo dejstvo).
- Policija v Indiji (kaki uniforma): https://en.wikipedia.org/wiki/Law_enforcement_in_India (Wikipedia, CC BY-SA 4.0).
- Ceste, ki se priključijo progi, kmetije, ostri ovinek, start in cilj: iz obstoječih podatkov proge (OpenStreetMap, ODbL 1.0; javni višinski model, glej `docs/proge/killar.md`).
