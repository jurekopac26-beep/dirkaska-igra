# Mombasa, Kenija: dan dirke (raziskava in možnosti)

UKAZ 15.55 (#1627), veja `dodelava/mombasa-dan-dirke`, graditelj `js/world-mombasa-dan.js` (samo ta proga, kliče ga `js/world-mombasa.js`). Vzor: Pikes Peak (#1702).

## Kaj pravijo viri

- **Posnetki dirke na tej cesti**: javnih posnetkov ali slik dirke oziroma dneva zapore na tej cesti nismo našli; avtomobilski šport na obali poteka na zgrajeni progi zunaj mesta. Zato okolica po tem, kako so v Keniji videti zapore mestnih cest.
- **Zapore v Mombasi**: odsek Moi Avenue (med dvema krožiščema) je bil ob nedeljah zaprt od 6.00 do 10.00 zaradi popravila mostu; obvoz po stranskih ulicah, promet usmerja policija ([Citizen Digital](https://citizen.digital/article/mombasa-section-of-moi-avenue-to-be-closed-on-sunday-for-bridge-repairs-n379024), [People Daily](https://peopledaily.digital/news/kenya-railways-announces-temporary-closure-of-moi-avenue-in-mombasa), [Capital FM](https://www.capitalfm.co.ke/news/2026/03/kenya-railways-announces-temporary-closure-of-moi-avenue-in-mombasa-for-bridge-repairs/)).
- **Zapore za tek v Nairobiju**: policija vnaprej objavi zaprte ceste in obvoze; ob progi so policisti in reditelji, vozniki sledijo njihovim navodilom ([Citizen Digital](https://citizen.digital/article/nairobi-marathon-2026-southern-bypass-to-close-motorists-warned-of-diversions-n392562), [The Star](https://www.the-star.co.ke/news/2025-10-25-police-roads-to-be-closed-sunday-for-nairobi-marathon), [Standard](https://standardmedia.co.ke/amp/national/article/2001547094/kenha-announces-southern-bypass-closure-for-nairobi-marathon)).
- **Prometna policija**: bela srajca, temnomodre hlače, bela kapa, odsevni jopič ([Standard](https://standardmedia.co.ke/business/amp/national/article/2001523033/blatant-defiance-uniform-scandal-that-is-eroding-police-discipline)); nova uniforma iz avgusta 2026 je za splošno službo svetlomodra ([AllAfrica](https://allafrica.com/stories/202608280203.html)), za prometno ostaja bela srajca z odsevnim jopičem.
- **Predpostavke** (brez posebnega vira): policijski avto bel z modrim pasom (brez napisov in grbov), rdeče-bele vodne ovire, oranžni stožci, rdeče-bel trak, beli šotori, prenosna stranišča, oder za kamero. Gledalcev ne dodajamo (ostanejo obstoječi).

Licence: viri so novinarski članki (avtorsko varovani); uporabljena so le dejstva, brez besedil in slik. Postavitev po OSM iste proge (ODbL 1.0, `README.md`, »Zasluge«). Brez Google Maps, Earth, Street View.

## Kaj je v igri

| | A skromno | B srednje (priporočeno) | C polno |
|---|---|---|---|
| Konca ceste | vodne ovire, stožci, policijski avto, policist | enako | + drugi policijski avto |
| Krožišče | 2 policista | + trak | enako |
| Stranske ulice | policist pri prvi in zadnji | + zapore vseh (vodne ovire), policist pri vsaki drugi | + stožci pred zaporami |
| Reditelji (odsevni jopič, gasilni aparat) | start, cilj, trdnjava | + vsakih 300 m | + vsakih 150 m |
| Za startom | reševalno vozilo | + 2 šotora, 2 stranišči | + 4 šotori |
| Drugo | — | — | trak pod trdnjavo, oder za kamero, šotor v cilju, servisna vozila |
| Osebe / predmeti | 10 / 51 | 33 / 227 | 44 / 312 |

Meritve (`tests/browser/perf.test.mjs`, kamera za avtom; brez dneva dirke 138 klicev, 362 tisoč oglišč, največ 220 in 418 tisoč):

| | klici (največ) | oglišča (največ) |
|---|---|---|
| A | 138 (220) | 363k (418k) |
| B | 139 (221) | 369k (422k) |
| C | 139 (221) | 373k (424k) |

Vse v meji (`tests/golden/perf.json`: ~300 klicev, ~900 tisoč oglišč). Predmeti so v obstoječih kosih (brez novih klicev risanja). Fizika vožnje enaka.

## Zastavica

Odločitev 9. 12. (#1627): **C (polno)**. V `js/world-mombasa-dan.js` je `ON = true`, `RECOMMENDED = 'C'`; `?dd=0` izklopi, `?dd=A` ali `?dd=B` pokaže drugi možnosti. Slika izbrane možnosti: `docs/slike/mombasa-dan-dirke/C-1.webp`.

## Slike

Kamera za avtom, start (m 25) in krožišče s stranskimi ulicami (m 250):

| | m 25 | m 250 |
|---|---|---|
| A | ![A-25](../slike/mombasa-dan-dirke/A-25.webp) | ![A-250](../slike/mombasa-dan-dirke/A-250.webp) |
| B | ![B-25](../slike/mombasa-dan-dirke/B-25.webp) | ![B-250](../slike/mombasa-dan-dirke/B-250.webp) |
| C | ![C-25](../slike/mombasa-dan-dirke/C-25.webp) | ![C-250](../slike/mombasa-dan-dirke/C-250.webp) |

Izbrana C, privzeto vklopljena (kamera za avtom, start): ![C-1](../slike/mombasa-dan-dirke/C-1.webp)
