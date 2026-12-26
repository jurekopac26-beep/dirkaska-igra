# ŠAKAL: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/sakal.js`, polje `mounts`.

**ŠAKAL** (22. 12. 2026): 35 od 38 mest. Brez `streha` in `stresna_zajemalka` (na strehi je številka, cevi kletke tik pod njo) ter `prtljaznik` (pokrov za steklom 0,37 m, na njem nosilca krila). Deli iz garaže nadomestijo serijsko krilo, izpuh, luči, masko in zračnik na havbi; pri izpuhu iz garaže je spredaj pod dnom dodaten lonec, da število trikotnikov notranjega bloka ostane enako.

- **ŠAKAL D: motorni prostor na ravni KOLIBRIJA** (22. 12. 2026, `masina/sakal`): namesto nadomestnega kvadra vzdolžni vrstni šestvaljnik s turbino v notranjem bloku (`inner: true`): korito, blok, glava, pokrov odmičnih gredi, sesalni zbiralnik na levi, izpušni kolektor, velika turbina in izpušna cev na desni, hladilnik polnilnega zraka pred vodnim hladilnikom z ventilatorjem, akumulator, stožčasti filter; na Visokih (`look.hi`) še dva ločena pokrova odmičnih gredi, sprednji pokrov z jermenico, zvon menjalnika, stolpa blažilnikov, prečni nosilec, izravnalna posoda in cevi hladilnika. Turbina, filter in akumulator so v `K.deli` (`turbo`, `filter_zraka`, `akumulator`); avto mest za skrite dele v garaži še nima, zato se rišejo serijski. Zunanjost trikotnik za trikotnikom enaka (1240). Obrezano 22. 12.: kabina in motorni prostor skupaj 1168 trikotnikov (Visoki 1404; prej 2014 / 2825), da so z dnom iz `podvozje/sakal` (1356 / 1714) v skupni meji notranjega bloka 1400 / 1750; mesto dima `look.body.engine` ostane [1,35, 0,82].
- **ŠAKAL D: podvozje za pogled od spodaj** (22. 12. 2026, `podvozje/sakal`): v notranjem bloku (`inner: true`) lakirano dno ob tunelu, kanal nad zadnjo premo, dno prtljažnika, pladenj pod nosom; menjalnik s prečko, kardan, diferencial s polgredmi in pomožnim okvirjem, sprednja prečka z rokami in volanskim drogom, izpuh od turbine po desni strani tunela skozi lonec v cev v odbijaču (z gumijastima obešaloma), aluminijast rezervoar pod prtljažnikom, zavorne cevi; na Visokih pomožni okvir z rokami, rdeče vzmeti, volanski drogovi, obešala, toplotni ščit, zavorne cevi. Avto nima nosilcev `auspuh`, `vzmeti`, `stabilizatorji`, zato so ti deli vedno njegovi. Po odločitvi s table (#382, 22. 12. 14.20) meje ne dvigujemo: kabina, motor in podvozje skupaj obrezani na standardno mejo notranjega bloka, 1356 od 1400 (Visoki 1714 od 1750), `budget.inner` 1400 / 1750; zunanjost enaka trikotnik za trikotnikom (1240).

## Mesta delov na raven KOLIBRIJA (K115, 24. 12. 2026)

KOLIBRI ima 38 mest (`def.mounts`). Imena in vrednosti fizike so nespremenjena; serijski avto je enak (odtis `tools/deli-odtis.js`).

- Mest: 35 → 38 od 38.
- Dodano: `streha` (ozka plošča v strehi), `stresna_zajemalka` (na sprednjem robu strehe), `prtljaznik` (krov za steklom je pokrov; s krilom iz garaže brez spojlerja).
- Nič ni izpuščeno.
