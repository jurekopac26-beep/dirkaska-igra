# Boksi na Kildare in Sosnovi: slike za vprašanje (23. 12. 2026)

**A** je stanje nočne zbirke `zbirna/noc-3-2312` (z že pripravljenim spojem iz #1081), **B** je **samo skica**: boksi iz #1081, na hitro postavljeni na zbirko. Veja ni za združitev. Kamera za avtom, 1280×720, isto mesto.

| Proga | A – brez boksov | B – z boksi (skica) |
|---|---|---|
| Kildare, 900 m (uvoz) | ![A](kildare-900m-a.webp) | ![B](kildare-900m-b.webp) |
| Kildare, 1010 m (garaže) | ![A](kildare-1010m-a.webp) | ![B](kildare-1010m-b.webp) |
| Sosnová, 1600 m (uvoz) | ![A](sosnova-1600m-a.webp) | ![B](sosnova-1600m-b.webp) |
| Sosnová, 1660 m (garaže) | ![A](sosnova-1660m-a.webp) | ![B](sosnova-1660m-b.webp) |

## Kaj se spremeni za igralca

- **A:** vedno voziš brez postankov; gume se ne obrabljajo in gorivo se ne porablja, tudi v dolgi in vzdržljivostni dirki.
- **B:** v običajni dirki (Kildare 8 krogov, Sosnová 7) postanek ni potreben, razen če se poškoduješ ali se spremeni vreme; v dolgi dirki pa postanki postanejo del dirke.

Poskusne dirke brez slike (12 tekmecev, suho, ena na vrstico, igralca vozi računalnik in sam ne zavije v bokse):

| Dirka z boksi | Kildare: postanki tekmecev | Sosnová: postanki tekmecev |
|---|---|---|
| običajna (8 / 7 krogov), srednje gume | 0; obraba igralca na cilju 0,20 | 0; obraba 0,33 |
| običajna, mehke gume in gorivo | 0; obraba 0,45, goriva ostane 14 % | 0; obraba 0,72, goriva ostane 16 % |
| dolga (16 / 14 krogov) | vsak 1–2 | vsak 1–2 |
| vzdržljivostna z gorivom (24 / 21 krogov) | vsak 2 | vsak 2 |

## Kaj bi bilo treba narediti

- **A:** nič.
- **B, Kildare:** uvoz v bokse uskladiti z novo ograjo (oženje na 48 m), ker se prekrivata (na 900 m ostane kos ograje sam v travi); potem `tools/kildare/build.py`, testi, golden in opis proge.
- **B, Sosnová:** zid 1,0 m od ceste, garaže 5,6 m nazaj (odmik od OSM, brez vira); uskladiti izvoz s tribuno levo (14–44 m), table 150/100 desno (ena stoji na širokem asfaltu) in vozili na boksarski stezi; potem `tools/sosnova/build.py`, testi, golden in opis proge.

Ni preverjeno: testi, golden, uvoz in izvoz z vožnjo, dež, telefon.
