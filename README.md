# Vprašanja za uporabnika: Ujarrás, Spa, Izoard, Ella (23. 12. 2026)

Slike in besedila za stran Odločitve. Osnova: `origin/zbirna/noc-3-2312` (PR #2263), commit `daa59955a`. Kamera za avtom, 1280 × 720; kjer ni tako, piše. Spremembe za slike so bile samo lokalne, na tej veji ni kode.

Obremenitev: `node tools/obremenitev.mjs <proga> --n 1`, šest točk, največ (klici / tisoč oglišč). **Nobena možnost ne poveča klicev risanja**; vse so pod mejo ~300 klicev in ~900 tisoč oglišč.

## 1. Ujarrás: vozilo prometne policije ob zapori

Ob štirih zaporah stranskih cest stoji bel poltovornjak brez oznak. Viri povedo, da ceste zapira prometna policija, barv njenih vozil pa nismo našli. Kakšno vozilo naj stoji tam?

- **A (priporočeno)** · Ostane bel poltovornjak brez oznak, kot je zdaj. `ujarras-vozilo-a.webp` (174 / 552,5)
- **B** · Isti poltovornjak dobi modro luč na strehi. `ujarras-vozilo-b.webp` (174 / 552,6)
- **C** · Vozila ni, ostanejo stožci, sodi in prometnik. `ujarras-vozilo-c.webp` (174 / 550,7)

Zakaj A: zapora je razumljiva, oznak pa si ne izmislimo. Mesto na sliki: 1553 m, levo.

## 2. Spa: velika zaslona ob progi

Ob prvem ovinku (La Source) in ob klancu Raidillon stojita velika zaslona za gledalce. Za njuno lego nimamo vira. Ali naj ostaneta?

- **A** · Zaslona ostaneta, kjer sta zdaj. `spa-zasloni-a.webp`, `spa-zasloni-raidillon-a.webp` (215 / 550,9)
- **B (priporočeno)** · Oba odstranimo; zaslon z dirko v živo ob glavni tribuni ostane. `spa-zasloni-b.webp`, `spa-zasloni-raidillon-b.webp` (214 / 550,7)

Zakaj B: pravilo je »vse kot v resnici, samo po virih«. Zaslon ob glavni tribuni je bil potrjen posebej (3. 11. 2026). Mesti na slikah: 250 m (zaslon desno) in 1115 m. Tretji zaslon, ob spustu, je zapisan v kodi, a se ne nariše, ker zanj ni prostora; pri B gre ven tudi ta zapis.

## 3. Izoard: peta stavba brez vira

Na pobočju, skoraj 400 m od ceste, stoji majhna lopa (5,4 × 2,5 m), ki je ni v nobenem viru. Štiri druge stavbe brez vira smo po tvoji odločitvi že odstranili. Ali odstranimo še to?

- **A** · Lopa ostane. `izoard-peta-stavba-a-od-blizu.webp`
- **B (priporočeno)** · Lopo odstranimo. `izoard-peta-stavba-b-od-blizu.webp`

Zakaj B: enako kot pri prejšnjih štirih. **Med vožnjo se ne spremeni nič:** s kamero za avtom lope ni videti nikjer na progi, sliki A in B sta enaki, zato je ena sama: `izoard-peta-stavba-a-in-b-z-avta.webp` (3717 m). Sliki »od blizu« sta s prosto kamero, samo da se vidi, za kaj gre. Preverjeno v francoski zbirki stavb BD TOPO (IGN): najbližja stavba je več kot 530 m stran. Obremenitev B ni merjena posebej; odpade 52 oglišč.

## 4. Ella: hiše z nizkim pragom na stebrih

Deset hiš na strmini stoji na betonskih stebrih, ker je pod njimi več kot 5 m praznine (tvoja odločitev). Na nižji strani hiše so stebri zato ponekod visoki samo od dobrega 1 m do 5 m. Ali naj ti nizki deli dobijo zidan podstavek?

- **A** · Ostanejo stebri povsod, kot je zdaj. `ella-nizki-stebri-a.webp` (230 / 622,6)
- **B (priporočeno)** · Deli do 5 m dobijo zidan podstavek, višji ostanejo na stebrih. `ella-nizki-stebri-b.webp` (230 / 622,6)

Zakaj B: druge hiše na strmini že imajo podstavek, zato je videz enoten. Videz stebrov in zidu je pri obeh ocena, vira zanj ni. Mesto na sliki: 3630 m, hiša zgoraj levo z oranžno streho.

## Že odgovorjeno (ni vprašanje)

- **El Jem, manj dreves:** odločeno 23. 12. 2026, oljke in palme ostanejo, drevesa redkejša. Zapis: `docs/vprasanja.md` (»eljem-realizem«), `docs/proge/eljem.md` (»Odgovori 23. 12.«).
- **Zandvoort, oprijem trave in peska:** odločeno 23. 12. 2026, »Oprijem kot je videti«: `docs/proge/zandvoort.md`. Istega dne še »oprijem-klasicna« A: območja oprijema veljajo samo v načinu »Nova«, »Klasična« ostane enaka; zapis na #2098, izvedeno v commitu `8a23ebc3`. V `docs/` tega drugega odgovora še ni, O-23-8 v `docs/odlocitve.md` pa še piše »čaka na potrditev«.
