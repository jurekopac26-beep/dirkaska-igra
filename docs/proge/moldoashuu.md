# Moldo-Ašuu, Kirgizistan (dirka, kronometer, promet)

[← Vse proge](../../README.md#proge) · proga `moldoashuu` (`js/tracks/moldoashuu.js`, svet `js/world-moldoashuu.js`)

Makadamska cesta čez prelaz Moldo-Ašuu v gorovju Moldo-Too (osrednji Tjan Šan, oblast Narin) proti jezeru Song-Kol, v pravem merilu: zgornjih 8,0 km južnih serpentin, najbolj izpostavljeni del ceste. Štart je na odprtem pobočju na 2.759 m (~41,66° S, 75,02° V), cilj na prelazu na 3.234 m. Cesta je ena in pol pasu makadama na polici, vsekani v strmo travnato pobočje; dreves ob njej ni, nekaj smrek je le v zaplatah na severnih pobočjih.

- **Dirka**: do 40 tekmecev (`maxRivals`: za ciljem je le ~190 m ozke ceste), štart na pobočju in en vzpon do prelaza; kvalifikacij ni.
- **Kronometer**: štiri kontrolne točke, medalje zlata 4:06, srebrna 4:19, bronasta 4:38 (dež 5:10 / 5:25 / 5:50, pozimi in v snegu 6:31 / 6:50 / 7:21: makadam je pozimi že zasnežen, zato sneženje ne doda, `docs/dez-sneg.md`); zlato je čas relijskega avta na avtopilotu × 1,01.
- **Promet**: dvoboj po odprti cesti (terenci in avtomobili, kombiji in stari tovornjaki pastirjev, nekaj motoristov, skoraj brez avtobusov).
- **Imena pod uro** (samo zemljepisna in opisna): Serpentina 1 · 2.784 m, Serpentina 2 · 2.840 m, Serpentina 3 · 2.898 m, Razgledišče · 3.007 m, Razgledišče · 3.035 m, Oster zavoj · 3.037 m, Serpentina 4 · 3.166 m, Prelaz Moldo-Ašuu · 3.234 m. Jurtni tabori in njihova imena so izpuščeni.
- **Oblika in višine**: sredinska črta iz OpenStreetMap (prek Overture Maps), zglajena, lasnice odprte na polmer ~10,5 m; cesta v igri široka 8 m. Višine iz Copernicus DEM GLO-30, očiščene: ves čas navzgor, ~475 m vzpona, največ ~12,5 %.
- **Prepad in ograja**: pobočje na strani doline je strmo, izletna cona je ozka na več kot pol dolžine. Uporabnik je potrdil izjemo kot pri drugih progah s prepadom: jeklena ograja na strani prepada, padca čez rob ni (samo Killar).
- **Svet**: skupni svet prelazov (`js/world-prelaz.js`, makadam brez črt: `PL_LOOK.makadam`) z lastnim videzom. Zlato-olivna trava pašnikov v začetku septembra, sivi skrilavec in rjasta melišča, sneg samo na daljnih vrhovih nad ~3.850 m. Ob cesti so ovce, konji in jaki pastirjev ter dve razgledišči iz OSM (gramozni postajališči s skalami na robu, ob drugem kamnita možica). Na prelazu stoji možica. Gledalcev je pol manj kot na drugih prelazih (`crowd: 0.5`).
- **Prelet pred dirko** (`fly`): štart, Serpentine 1–3, Razgledišče, Oster zavoj, Serpentina 4, cilj (mesta iz imen pod uro).
- **Zvoki okolja** (`js/sfx-okolje.js`, `PLACE`): 41,66° S in 2.759 m (štart iz OSM, najnižja točka po Copernicus GLO-30); prej je proga veljala za 300 m in 45° S. Veter ob cesti ves čas, močnejši proti prelazu (v testu `tests/browser/okolje.test.mjs` 0,58 spodaj, 0,97 zgoraj), ovce pastirjev.
- **Raziskava**: samo odprti viri (OSM, Copernicus DEM, ESA WorldCover, Sentinel-2 L2A 4. 9. 2025, krošnje Meta/WRI). Izsek, znamenitosti in izjemo je uporabnik potrdil na strani Odločitve (`p15-moldoashuu`, možnost 1).
- **Viri in licence**: README, »Zasluge«.
