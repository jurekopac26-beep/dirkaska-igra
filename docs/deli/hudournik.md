# HUDOURNIK 26: deli iz garaže

Kategorija: Dirkalni. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Dirkalni«.

- HUDOURNIK 26 (20 → 24): `hauba` po hrbtu snemljivega pokrova motorja za zračnikom (del `cover`); `aero` (na robu prednjega krila, ob robovih dna, ob difuzorju; zadnji kosi niso širši od difuzorja); `zadnje_luci` (par na mestu dežne luči, na nosilcu pod robom difuzorja; serijska dežna luč je zdaj serijski del tega mesta, enaka kot prej); `vlecne_kljuke` (na konici nosu in na koncu repa). Izpuh ostane skrit pod pokrovom (cev ni na vidiku), bočnega zamaška ni (polnjenje skozi priključek pod pokrovom).

## Notranjost, motorni prostor in podvozje

HUDOURNIK 26 (22. 12. 2026, jure.kopac26, veja `deli/hudournik`, po #1302): notranjost na ravni KOLIBRIJA. Po odločitvi uporabnika 23. 12. (B): **odprt kokpit** (sedež, pasovi, volan, armatura vedno vidni, v lupini) in **snemljiv pokrov motorja** (del `cover`, tečaj na repu; v trku odpade, v garaži se odpre kot hauba). Lupina 1574 trikotnikov (prej 1380), meja 1575 samo za ta avto (`budget.outer`; na Visoki jo preverja `tests/deli.test.js`; deli iz garaže povrh kot pri vseh avtih; `tests/browser/fleet.test.mjs`); notranji blok 856 (Visoki 908), meja `budget.inner` 1400 (Visoki 1750). Motor je svoj blok `K.part('body', …, { inner, bay: true })` (`js/render.js`): garaža po njem ve, da avto pod `cover` odpre motorni prostor; drugi avti nespremenjeni.

- Kokpit: obloga školjke, pregradi, sedež z naslonom za glavo, šesttočkovni pasovi, volan z zaslonom, gumbi, vrtljivimi stikali in prestavnima ročicama, drog volana, lok armature, stikalna plošča, pedala, gasilna jeklenka; noge in čevlji voznika (`sub: 'driver'`).
- Pod pokrovom motorja: hranilnik energije, zračni kanal, blok V6 s pokrovi tuljav, izpušni kolektorji, zbiralnik, turbopolnilnik z izpušno cevjo, menjalnik; na Visoki še cevi goriva. V obeh stranskih ohišjih: položen hladilnik z rebri in rezervoarjema, ekspanzijska posoda, cevi, dve bočni zaščitni cevi, krmilna škatla, oranžen kabel. Sprednja pregrada: posodici, glavna valja, vzvoda, rumen blažilnik, stabilizator (Visoki: zavorni cevi).
- Podvozje (`sub: 'dno'`): drsni bloki, tunela, rebra, obrabni letvi, vstopne pregrade, letve difuzorja in zaprt vrh difuzorja.
- Kje se vidi: brez stranskega ohišja hladilnik in cevi, brez nosu sprednja pregrada, od spodaj podvozje. Kokpit je viden vedno, motor pod odprtim ali odpadlim pokrovom `cover` (tudi `Render.carShot`, `cut: ['cover']`). Pogled od spodaj v garaži (#1966): avto rabi `OPEN_UND` ali `look.ownBottom`.

## K106: mesta do ravni KOLIBRIJA (24. 12. 2026, biketraveler)

HUDOURNIK 26 (24 → 24; KOLIBRI 38). Novih mest ni: vsa, ki jih enosedežni dirkalnik z odprtimi kolesi lahko ima, so že vgrajena. Kolibrijevih mest, ki jih na tem vozilu v resnici ne more biti, ne dodajamo; namesto vsakega je zapisano mesto tega vozila, ki ga garaža ponuja namesto njega. Imena in vrednosti fizike so enaki.

| Kolibrijevo mesto | Zakaj ga tu ne more biti | Mesto tega vozila namesto njega |
|---|---|---|
| `zarometi`, `zmigavci`, `relijske_luci` | dirkalnik brez cestne opreme nima žarometov ne smernikov | `zadnje_luci` (dežna luč) |
| `maska` | nos nima hladilne maske, zrak gre v stranski ohišji | `aero` (krilca na prednjem krilu) |
| `auspuh` | izpušna cev se konča v repu pokrova motorja in je od zunaj ni videti | `turbo` in `hauba` (pogled na motor z izpuhom) |
| `zamasek` | gorivo se toči skozi priključek pod pokrovom motorja, na boku ni pokrovčka | `hauba` |
| `prtljaznik` | za motorjem ni prtljažnika, tam sta menjalnik in difuzor | `hauba` (snemljiv pokrov motorja) |
| `lovilci_blata` | odprta kolesa brez blatnikov, zavesic ni kam pritrditi | `aero` (robovi dna in difuzorja) |
| `streha`, `stresna_zajemalka`, `zaluzije`, `soncni_pas`, `zatemnitev` | odprt kokpit: ni strehe, zadnjega stekla ne šip | `hauba` (zračnik nad glavo voznika je del pokrova), `antena`, `ogledala` |
| `vrata` | školjka nima vrat, voznik vstopa od zgoraj | `nalepke` in `crte` na bokih |
