# Promet po regijah (`PROMET_SETS` v `js/core.js`)

O-3-14 (Matej): partyslo vodi promet, več in bolj raznolikih vozil, brez znamk, brez črnih barv. Postopek kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna kot KOLIBRI). Ta veja je skupna osnova: vsaka regija ima svojo
vrstico v `PROMET_SETS` in svojo oznako v `index.html`, zato se veje regij med seboj ne prekrivajo.

## Pravila za veje regij (`promet/regija-<kljuc>`, PR v to vejo)

- Spreminjaj samo `js/promet/<id>.js`, vrstice `<script>` takoj pod oznako svoje regije v `index.html` in `docs/promet-<kljuc>.md`.
- Vrstice `PROMET_SETS` ne spreminjaj, razen da dodaš državo nove proge v svojo regijo; skupnih testov ne spreminjaj.
- Imena: živali tiste regije, slovensko, velike črke; preveri, da ime ni že med avti (`js/cars/`) ali v drugih vejah `promet/*`.
- Datoteka vozila do ~35 KB (nalaganje na telefonu). Brez znamk, brez kolesarjev in motoristov (29. 11., #1314).

## Regije

| ključ | regija | države |
|---|---|---|
| `sam` | Severna Amerika | USA, Canada |
| `kar` | Srednja Amerika in Karibi | Mexico, Panama, Costa Rica, El Salvador, Jamaica, Saint Lucia |
| `zev` | Zahodna Evropa | England, Wales, Scotland, Ireland, France, Belgium, Netherlands, Germany, Austria, Switzerland, Monaco, Andorra |
| `jev` | Južna Evropa | Italy, Spain, Portugal, Slovenia |
| `sev` | Severna Evropa | Denmark, Finland, Sweden, Norway |
| `vev` | Srednja in Vzhodna Evropa | Czechia, Slovakia, Poland, Romania, Montenegro, Bosnia and Herzegovina, Albania |
| `kav` | Baltik, Rusija, Kavkaz in Srednja Azija | Latvia, Russia, Georgia, Armenia, Kazakhstan, Uzbekistan |
| `bv` | Bližnji vzhod in Severna Afrika | United Arab Emirates, Qatar, Bahrain, Turkey, Morocco, Algeria, Tunisia |
| `afr` | Podsaharska Afrika | Kenya, Uganda, Tanzania, South Africa, Angola, Madagascar, Mauritius, Cape Verde |
| `vaz` | Vzhodna Azija | Japan, South Korea, China |
| `jaz` | Južna in Jugovzhodna Azija | India, Sri Lanka, Bhutan, Vietnam, Thailand, Malaysia, Indonesia, Philippines |
| `oce` | Oceanija | Australia, Papua New Guinea, Fiji, Samoa, Palau |
