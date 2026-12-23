# LEV S: deli iz garaže

Kategorija: Mali avti. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Mali avti«.

| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |
|---|---|---|---|
| LEV S | `headL` / `headR` (mandelj s projektorjema), `tailL` / `tailR`, `spoiler` in `wiperRear` (`on: 'trunk'`), `wiperFront` | v delu `spoiler` (namesto serijskega spojlerja) | glej `docs/deli.md`, »Mali avti« |

- Avti na raven KOLIBRIJA (6. 11. 2026, Seja 1, `docs/avti-kolibri.md`): **LEV S** ima vseh 38 mest (pregled delov 15/15, serijski avto trikotnik za trikotnikom enak). Prostor motorja je brez obloge in loki so pod oblogo kolesa odprti: `akumulator` stoji v nosu pred lokom (`back`: zadnji rob na tleh, ki padajo naprej), `filter_zraka`, `turbo` in `cip` ob motorju, `stabilizatorji.floor` 0,245, `vzmeti.top` 0,74 (zgornji navoj tudi pri možnosti 12, ki avto dvigne, ob steni). `auspuh` z `drum` in `valve: true` (serijska cev daleč zunaj), `hauba.bulge` 0,58 (kratek pokrov motorja), `antena.whip` −0,35 (pred spojlerjem), smerniki v temnem pasu odbijača, lovilci blata s ščitnikom praga. Motorni prostor (22. 12. 2026): prečni štirivaljnik z dvema odmičnima gredema pred osjo v notranjem bloku (blok, glava, pokrova, sesalni kolektor zadaj, izpušni spredaj, menjalnik, hladilnik s cevema, zavorni servo, posode); serijski akumulator in filter stojita na svojih mestih (`K.deli`), serijski izpušni kolektor na mestu `turbo`, mesto `cip` je prosto.
- Havba (K83, 23. 12. 2026): LEV S je mesto `hauba` že imel (`mounts.hauba`, serijski pokrov v `K.deli('hauba')`), novega mesta ni. Pri dvignjenem pokrovu sta rob kratkega pokrova in filter zraka zakrivala akumulator ob tečaju; v pogledu motorja zdaj stoji v nosu pred lokom, kot v avtu (`mounts.akumulator`), filter pa ob motorju za njim (`BAY_LEVS` v `js/garage3d.js`, samo ta avto). Serijski videz, fizika in cene enaki. Slike: `docs/slike/havbe-levs-merjasec/`.
