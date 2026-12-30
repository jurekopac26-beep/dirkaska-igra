# Ghoufi, Alžirija: dan dirke

Okrasje ob cesti na dan dirke: `js/world-ghoufi-dan.js` (`World.ext.ghoufiDan`). Je lastni graditelj proge, ki ga kliče samo `js/world-ghoufi.js` (konec `extra`). Privzeto je vklopljeno s polno možnostjo C (`GD_ON = true`, `GD_DEF = 'C'`), ki jo je uporabnik izbral 23. 12. 2026 (prej B, najbližja virom). Za slike se izbere z `?dan=A|B|C`, z `?dan=0` je izklopljeno. Vprašanje je na kartici `dd-ghoufi` v `docs/vprasanja.md` (UKAZ 15.55, 9. 12. 2026).

## Raziskava (9. 12. 2026)

- **Dirke ali športne zapore na tej cesti (RN 31 in turistična cesta ob kanjonu) javno nismo našli.** Ne gorske dirke, ne relija. Etape kolesarske dirke po Alžiriji gredo skozi Batno (npr. Batna–Biskra 2025), po zapisih pa ne skozi Arris ali Ghoufi.
- Edine najdene zapore cest na območju Batne so zimske (sneg). Zapirala jih je žandarmerija, ki skrbi za državne ceste zunaj mest. Opreme te zapore viri ne opisujejo.
- Zato je dan dirke narejen tako, kot bi na taki cesti verjetno izgledal, po splošnih varnostnih smernicah za ceste, zaprte za tekmovanje.
  - **Zapora:** na obeh koncih (cesta je na obeh koncih končana: za startom RN 31, za ciljem po OSM enosmerni priključki spet na RN 31) stoji patruljno vozilo žandarmerije s sivimi oz. rdeče-belimi betonskimi bloki.
  - **Ob progi:** rdeče-bel trak na tankih količkih. Redarji v oranžnih in rumenih jopičih z gasilnikom.
  - **Reševalno vozilo civilne zaščite:** belo z rdečim pasom. Stoji na startu, pred razgledno točko (Balcon), v zadnjem počivališču (~1950 m) in na cilju.
  - **Drugo:** nekaj enobarvnih nadstreškov za merilce.
  - **Brez:** napisov, znakov, sponzorjev in imen. Gledalcev čim manj: graditelj dirke ima svoje na startu, cilju in v ovinkih, ta datoteka jih doda samo v C (majhna skupina pred razgledno točko).
- **Predpostavka:** barve vozil (žandarmerija svetla z zelenim pasom, reševalno vozilo belo z rdečim) niso potrjene iz vira z licenco. Popravi se jih v konstantah `GEND`, `GEND2` in `PCIV`.
- Uporabljeni so samo javni opisi, OpenStreetMap in Copernicus DEM. Google Maps, Earth in Street View nismo uporabili.

## Možnosti

| | Kaj | Slike |
|---|---|---|
| A skromno | zapore na koncih, redarske točke, reševalna vozila | `docs/slike/ghoufi-dan-dirke/A-60.webp`, `A-615.webp` |
| B srednje (priporočeno, privzeto) | A, trak, redar v vsakem ovinku, nadstreški na startu in cilju, reševalno vozilo v zadnjem počivališču | `B-60.webp`, `B-615.webp` |
| C polno | B, več nadstreškov, stranišča, vozila ekip, majhna skupina gledalcev pred razgledno točko | `C-60.webp`, `C-615.webp` |

- **Obremenitev** (`node tools/obremenitev.mjs ghoufi`, najtežji vzorec, B): na progi 2,80 km (14. 12.) 178 klicev in 579,3 tisoč oglišč. To je pod mejami v `tests/golden/perf.json`. Graditelj ne doda novega materiala, vse gre v obstoječe kose okolice.
- **Postavitev:** vse stoji za črto ograje (`crAt` br/bl), zunaj vasi, bivališč, razgledne točke, stranskih cest in gledalcev (`excluded`). Ničesar ni na strmini nad kanjonom. Nič ne trči. Fizika vožnje ni spremenjena.

## Viri

- Arris in RN 31 (Batna–Biskra skozi Ghoufi): https://en.wikipedia.org/wiki/Arris,_Batna (Wikipedia, CC BY-SA 4.0, samo dejstva).
- Civilna zaščita v Alžiriji: https://en.wikipedia.org/wiki/Algerian_Civil_Defence (Wikipedia, CC BY-SA 4.0, samo dejstva).
- Zimske zapore cest na območju Batne (žandarmerija): https://news.radioalgerie.dz/fr/node/77953 (avtorske pravice, samo dejstvo).
- Etape kolesarske dirke po Alžiriji skozi Batno: https://news.radioalgerie.dz/fr/node/22997 (avtorske pravice, samo dejstvo).
- Videz kanjona (za primerjavo, ne za okrasje): lastna izdelava iz višin Copernicus DEM GLO-30 in leg OpenStreetMap (ODbL 1.0), ista vira kot proga (glej `docs/proge/ghoufi.md`); brez tujih fotografij, zato brez imena avtorja.
- Lega starta, razgledne točke, počivališč in cilja: iz obstoječih podatkov proge (OpenStreetMap, ODbL 1.0; Copernicus DEM, glej `docs/proge/ghoufi.md`).
