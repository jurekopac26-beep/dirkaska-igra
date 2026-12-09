# Izoard, Francija: dan dirke

Okrasje ob zaprti cesti D902 na dan dirke: `js/world-izoard-dan.js`. Ovije kljuki `pre` in `extra` skupnega sveta prelazov (`js/world-prelaz.js`, `PL_LOOK.izoard`) in se naloži za `js/world-izoard-obcestje.js`. Matej je 9. 12. 2026 izbral **C** (kartica `dd-izoard` v `docs/vprasanja.md`): `DD_OK = true`, `DD_PRIVZETO = 'C'`; slika s kamero za avtom `docs/slike/izoard-dan-dirke/C-1.webp`. Za primerjavo se z `?dd=A|B|C` (ali `0`) izbere druga.

## Raziskava (9. 12. 2026)

- **Avtomobilske dirke na Izoardu javno nismo našli**: ne posnetkov ne poročil. Cesta je pozimi zaprta (Brunissard–Arvieux na severu, Le Laus na jugu, po odloku za RD 902). Poleti so nekateri dnevi rezervirani samo za kolesarje. Zato je dan dirke opisan, kot ga v Franciji predpisujejo za gorske dirke na zaprti cesti:
  - **Gledalci:** zeleno pletivo označuje, kje smejo stati (v igri na notranji strani serpentin). Rdeč trak (*rubalise*) označuje prepovedano območje, tudi zunanjo stran ovinkov.
  - **Bale:** okrogle bale slame so ob ograji na zunanji strani serpentin.
  - **Redarji:** redar v rdečem jopiču, pomočnik v rumenem. Na vsakem mestu sta rumena zastava na drogu in gasilnik, tabla je brez napisov.
  - **Zapore:** pod startom in nad prelazom. Pregrada K2 in stožci K5a so rdeče-beli, tabla zapore je rumena in brez črk.
  - **Vozila:** reševalno je belo z rdečim pasom, gasilsko rdeče. Pod belimi nadstreški stojijo na startu in na prelazu.
  - **Brez:** napisov, znakov, imen, prireditev in sponzorjev. Ljudi je malo: samo redarji, v C še nekaj ob avtodomih.
- **Viri:** samo javna besedila in podatki proge. Google Maps, Earth in Street View nismo uporabili. Licenc fotografij na Wikimedia Commons nismo mogli preveriti, zato nobena ni uporabljena.

## Možnosti

| | Kaj | Slike |
|---|---|---|
| A skromno | trak na zunanji strani vseh serpentin, bale na vsaki tretji, 8 redarskih mest, zapore | `docs/slike/izoard-dan-dirke/A-920.webp`, `A-4860.webp` |
| B srednje (priporočeno) | A, bale na vseh serpentinah (97), zeleno pletivo, 17 mest z redarjem in pomočnikom, nadstreški, reševalno in gasilsko vozilo na startu in na prelazu | `B-920.webp`, `B-4860.webp` |
| C polno | B, 8 avtodomov na postajališčih pod prelazom, nekaj ljudi ob njih, še ena zapora | `C-920.webp`, `C-4860.webp` |

- **Obremenitev:** C ima največ 234 klicev risanja in 554 tisoč oglišč (brez okrasja 232 in 543 tisoč), torej je pod mejami v `tests/golden/perf.json` in pod 300 klici oziroma 900 tisoč oglišč.
- **Postavitev:** vse je narisano v kosih okolice, brez novih materialov. Vse stoji za ograjo in nič ne trči. Fizika vožnje ni spremenjena.

## Viri

Vsi uradni viri so javna besedila, citirana kratko; avtorske pravice imajo izdajatelji.

- **Gorske dirke na zaprti cesti** (pletivo, trak, bale, redarji):
  - prefektura Eure: https://www.eure.gouv.fr/contenu/telechargement/51628/380130/file/Fiche%20technique%20-%20Mont%C3%A9e%20et%20course%20de%20c%C3%B4te.pdf
  - prefektura Gard: https://www.gard.gouv.fr/index.php/contenu/telechargement/39392/270983/file/CT%20COURSE%20COTE%20et%20MONTEE%20HISTORIQUE.pdf
- **Smernice FIA**, © FIA, samo opis:
  - gorske dirke: https://www.fia.com/sites/default/files/hill_climb_safety_guidelines_2025_fr.pdf
  - zaprte ceste: https://www.fia.com/sites/default/files/2023_safety_rally_private_tests_fr_a5.pdf
- **Pravila zveze FFSA**:
  - varnost: https://backoffice.ffsa.org/documents/67694b6289781_RTS-Rallyes-20-12-2024.pdf
  - zastave: https://backoffice.ffsa.org/documents/678998208b9fa_89-Drapeaux-FFSA-2025.pdf
- **Listina o varnosti gledalcev** (Monako, 2026; barve trakov in pletiva): https://acm.mc/wp-content/uploads/2025/05/RAMC-2026-Charte-Securite-Spectateurs.pdf
- **Začasna prometna signalizacija** (K2, K5a, rumene table AK in KC1):
  - navodilo IISR, 8. del (Cerema): https://equipementsdelaroute.cerema.fr/IMG/pdf/iisr_8epartie_vc_20250904_partie_modif_par_arrete_avril2025etsept2025_relu_dsr.pdf
  - priročnik departmaja Drôme: https://www.ladrome.fr/wp-content/uploads/2026/03/manuel-du-chef-de-chantier-edition-fevrier-26.pdf
- **Barve reševalnih vozil**: https://questions.assemblee-nationale.fr/dyn/16/questions/QANR5L16QE4785.pdf
- **Zapore RD 902 in dnevi samo za kolesarje**:
  - odlok departmaja: https://www.hautes-alpes.fr/app/uploads/2025/05/DAV000840.pdf
  - https://www.envie-de-queyras.com/agenda/fermeture-hivernale-col-izoard-2026/ (samo dejstvo)
  - https://www.hautesvallees.com/fete-et-manifestation/cols-reserves-col-izoard-arvieux/ (samo dejstvo)
- **Prelaz**: https://en.wikipedia.org/wiki/Col_d%27Izoard (Wikipedia, CC BY-SA 4.0).
- **Lega serpentin, starta in prelaza**: iz obstoječih podatkov proge (OpenStreetMap, ODbL 1.0; višine glej `docs/proge/izoard.md`).
