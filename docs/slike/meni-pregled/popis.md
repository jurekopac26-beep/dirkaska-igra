# Popis slik menija, 24. 12. 2026 (B658)

Ali slike `assets/tracks/<id>.webp` in `<id>-rain.webp` še ustrezajo novemu videzu 17 prog. Samo popis: koda igre in slike menija niso spremenjene.

**Izid:** 5 zastarelih (cusco, pikes, ngorongoro, isuna, bathurst), 10 z manjšo razliko, 2 ustrezata. Ocena velja za suho in mokro sliko, ker so razlike iste.

| Proga | Ocena | Kaj je drugače | Primerjava |
|---|---|---|---|
| cusco | **zastarela** | Proga je podaljšana (#1680, 17. 12.); stara slika kaže samo prvi, kratki del, zato je drugačna cela maketa. Zelenje je bolj sivo. | [slika](cusco.webp) |
| pikes | **zastarela** | Pobočja so bila živo oranžna, zdaj so bež; gozd je temnejši; dodatna zaplata snega. Trasa je ista. | [slika](pikes.webp) |
| ngorongoro | **zastarela** | Tla so bila zelena, zdaj so suha, rjavo-siva; zeleno ostane predvsem ob cesti. V dežju je cesta temna in jasno vidna. | [slika](ngorongoro.webp) |
| isuna | **zastarela** | Ob spodnjem robu ceste je nov gost pas gozda; potok ob cesti je neprekinjen; na začetku je več ceste, izrez makete je širši. | [slika](isuna.webp) |
| bathurst | **zastarela** | Tla so bila rumeno-oranžna, zdaj so naravno zelena; nova dolga stavba boksov, prostor za ekipe, peščene cone pri šikani, hiše. | [slika](bathurst.webp) |
| bikernieki | **manjša razlika** | Na meji z »zastarela«: nove stranske asfaltne poti na travniku, stavbe in večje asfaltne ploščadi desno. Steza, gozd in jezero so isti. | [slika](bikernieki.webp) |
| gudauri | **manjša razlika** | Druge barve in tlorisi stavb (večje stavbe z rdečo streho), kratki odcepi stranskih cest. | [slika](gudauri.webp) |
| tatev | **manjša razlika** | Nove svetle poljske poti, kmetija z dovozom desno zgoraj, majhne jase; kader je zamaknjen za nekaj pik. | [slika](tatev.webp) |
| luanda | **manjša razlika** | Širša cesta, nova zelena površina levo spodaj, ob levem zalivu in stavbah ni več majhnih jezerc, bolj zelena obala. | [slika](luanda.webp) |
| ghoufi | **manjša razlika** | Cesta gre na obeh koncih do roba, nova cesta ob zgornjem robu; ob kanjonu ni več teras, spodaj so pot in palme. | [slika](ghoufi.webp) |
| vaoala | **manjša razlika** | Druge barve in mesta hiš, rumeno-zeleni grmi ob gozdu. | [slika](vaoala.webp) |
| caracoles | **manjša razlika** | Pokrajina je skoraj ista; desno zgoraj je del ceste manj viden. Stara slika ima nazobčan rob, ker je nastala brez podlage orodja. Zelene lise na novi so samo podlaga. | [slika](caracoles.webp) |
| sakhir | **manjša razlika** | Stavbe med boksi in tribuno, več servisnih cest, podrobnosti izletnih con. Steza je ista. | [slika](sakhir.webp) |
| pikesg | **manjša razlika** | Ista sprememba barv kot pri pikes, a manj opazna, ker je bila stara slika že manj oranžna; dodatna zaplata snega. | [slika](pikesg.webp) |
| kanaba | **manjša razlika** | Namesto iglavcem podobnih dreves listnat gozd v svetlejših in mešanih zelenih; rumeno-zeleno polje desno spodaj. | [slika](kanaba.webp) |
| chamarel | **ustreza** | Skoraj enako; nekaj hiš in stavba na robu. | [slika](chamarel.webp) |
| trebevic | **ustreza** | Skoraj enako; drobni dodatki ob cesti in na levem robu. | [slika](trebevic.webp) |

Na primerjavi je levo stara slika, desno nova; zgoraj suho, spodaj dež.

## Kako je posneto

- Osnova: `zbirna/noc-3-2312`, commit `31ac09e5`; `zbirna/faza-3-biketraveler-2312` (`303287313`) je v njej že vsebovana.
- Obstoječe orodje `maketa-menija/orodja/dio2.mjs` in `mkwebp.py`, kader iz `proge_igra.json`, brez sprememb.
- Oceno je dal pregled z očesom, ne samodejna meja.

## Pozor pri ponovnem snemanju

Orodje pod teren položi ravno barvno podlago (`fillCol`, `floor`), ki zapolni luknje in marsikje sili skozi teren. Preverjeno s posnetki z vijolično podlago in brez nje: olivne in zelenkaste lise na novih slikah niso del igre. Pri oceni niso upoštevane. Barvo podlage je treba pred zamenjavo uskladiti s terenom, najbolj pri: ngorongoro, caracoles, isuna, cusco, pikes, pikesg, ghoufi.

Suhe slike staro, novo in novo brez podlage: [prvi del](brez-podlage-a.webp) (caracoles, pikes, pikesg, ngorongoro, isuna, bathurst), [drugi del](brez-podlage-b.webp) (cusco, tatev, ghoufi, bikernieki, kanaba, sakhir).
