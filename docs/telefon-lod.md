# Telefon: drevesa in stavbe daleč poenostavljeni (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Obcestje (drevesa, stavbe, skale) daleč od kamere v poenostavljeni obliki (THREE.LOD ali manj oglišč na razdalji). Cilj: manj oglišč v `tests/golden/perf.json`, blizu enak videz. Brez gozda Tianmen (#1323/#1271), brez zamrznjenih prog.

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro. `golden:update` in slike menija na koncu.

## Stanje (3. 12., zvečer)

Samo NIZKA (telefon); VISOKA nespremenjena. Rastline in skale v kosih (`IChunks`, enotna oblika brez teksture) dobijo ob gradnji grobo kopijo oblike (`World.farGeo`). `Render.cullByDistance` kosu, katerega vsi deli so dlje kot 80 m od kamere, za ta okvir zamenja geometrijo; `unviewCull` jo vrne. Brez novih mrež in klicev risanja.

Groba kopija, tri možnosti (slike na zasebni strani, čaka en »ok«):

1. **Kot zdaj** (`main`): brez kopije.
2. **Mreža** (prvi poskus, a16f3ee): oglišča združena na mreži 4×5×4 … 2×3×2, največ 55 % trikotnikov. Največ prihrani, a krošnje dobijo luknje in temne ploskve (Tapini), sneg na smrekah izgine (Koli).
3. **Zlivanje robov** (na veji zdaj): vsak povezan del oblike (krošnja, deblo, skala) posebej izgubi polovico trikotnikov po najmanjši napaki ploskev; del obdrži vsaj 12 ploskev (odprt 5), meje barv (sneg, deblo) in odprti robovi ostanejo, vrh stožca se ne zlije v rob, ploščina se izravna. Kopija velja samo, če ostane največ 75 % trikotnikov. Krošnje ostanejo zaprte in enake barve.

Meritev (`perf.test.mjs`, povprečje tisoč oglišč na okvir; `main` / mreža / zlivanje): Tapini 246 / 204 / 217 (−17 % / −12 %), Canaries 682 / 596 / 617 (−13 / −10), Hafit 426 / 378 / 386 (−11 / −9), Kudowa 416 / 370 / 386 (−11 / −7), Sacalobra 672 / 618 / 633 (−8 / −6), Portomoniz 659 / 609 / 626 (−8 / −5), Koli 632 / 587 / 599 (−7 / −5); mestne in dirkališča 0. Teh sedem in Seul (brez kopij) skupaj 4326 → 3955 (−8,6 %) / 4057 (−6,2 %). Vseh 83 vnosov skupaj 38,0 M → 36,9 M (−2,9 %) / 37,3 M (**−2,0 %**). Klici enaki, nobena proga na novo nad 300 klici ali 900 tisoč oglišči. Tianmen izločen (#1323/#1271).

Slika (isti okvir, delež spremenjenih točk proti `main`): mreža 0,08–1,57 %, zlivanje 0,05–0,71 % (Tapini 1,57 → 0,64, Portomoniz 1,00 → 0,50, Koli 0,86 → 0,71); proga brez kopij se med tekoma sama razlikuje za 0,8–1,0 % (avti, megla), zato so razlike vidne samo na izrezih daljave. `tests/golden/perf.json`: novi samo klici in oglišča, časi (`jsMs`) ostanejo stari, ker je meritev tekla ob drugih testih.

Skupna pridobitev pod 5 %: brez »ok« tema ostane ustavljena, možnost 1 je pošten izid. Odprto: stavbe (niso v `IChunks`) in Batangas, kjer oglišča niso rastline.

## Stavbe in FAR_D (3. 12., meritev brez spremembe kode)

- **Stavbe**: oglišča na okvir po mrežah, ki so vse dlje kot 80 m (11 prog s stavbami: Marrakesh, Kotor, Seoul, Tuzla, Rastro, Montreal, Kanaba, Katu, Harju, Medvode, London). Daljne mreže s teksturo so ploske (teren, voda, tla; #1423), sicer rob ceste. Stavbe brez teksture po 3–5 tisoč na kos, skupaj 1–5 % proge (Seoul največ); poenostavitev bi prihranila približno polovico, torej pod 3 %. Ni narejeno.
- **FAR_D** 80 → 60 / 50 / 40 m: gozdne proge −1 … −4 % / −2 … −6 % / −3 … −8 % (z mrežo: Canaries 596 → 572 / 558 / 551 tisoč, Kudowa 370 → 367 / 352 / 339, Seoul 0); vseh 83 vnosov skupaj ocena pod 0,5 % (8 najbolj gozdnih prog skupaj −147 tisoč pri 50 m). Pod pragom (3 % skupaj, 7 % na progi), groba oblika bliže kameri pa bi bila vidna: ostane 80 m.
