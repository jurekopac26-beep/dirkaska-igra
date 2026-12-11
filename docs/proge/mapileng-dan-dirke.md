# Mã Pí Lèng, Vietnam: dan dirke

Okrasje ob cesti QL4C na dan dirke: `js/world-mapileng-dan.js` (`World.ext.mapilengDan`), klic iz `js/world-mapileng.js` (`KR.mapileng.dan`, za gledalci). Vse je postavljeno po razdalji od starta, od serpentin (`def.curves`), od spomenika in razgledišč (`T.names`) ter od cilja, zato se prilagodi tudi daljši progi. Odločeno 11. 12.: C, vklopljeno (`MD_ON = true`, `MD_DEF = 'C'`). Za slike se izbere z `?dan=A|B|C`. Vprašanje je na kartici `dd-mapileng` v `docs/vprasanja.md`.

## Raziskava (9. 12. 2026)

- **Avtomobilske ali motociklistične dirke na prelazu Mã Pí Lèng javno nismo našli.** Čez prelaz tečejo cestni teki: leta 2017 iz Đồng Văna v Mèo Vạc (okoli 500 tekačev), leta 2022 (okoli 2.300 tekačev) in leta 2026. Kako so pri tekih zaprli cesto, kje so stali gledalci in ali so domačini parkirali motorje ob cesti, viri ne opisujejo.
- Zato je dan dirke narejen tako, kot ceste za tekmovanja v Vietnamu zapirajo javno opisani veliki teki. Cesto zaprejo za ves promet in motorje odstranijo z roba ceste. Tam so stotine policistov in prostovoljcev ter zdravniške točke ob progi. Policija lahko cesto zapre tudi z napeto vrvjo.
  - **Prometna policija (CSGT):** avto in motorji so beli, avto ima ob straneh modre odsevne črte. Policisti so v rumenih uniformah. Napisov na vozilih ni (pravilo igre).
  - **Zapora:** na obeh koncih plastične ovire z vodo (oranžne in bele) in stožci, za njimi policijski avto. **Vrsta in barva ovir in stožcev nista potrjeni.**
  - **Ob progi:** rdeče-bel trak na tankih količkih, ob trakovih redarji v jopičih (oranžnih in rumenih) z gasilnikom. **Barvi traku in jopičev nista potrjeni.**
  - **Reševalno vozilo (nujna pomoč 115):** belo s pasom in lučmi. **Barve nismo potrdili.** Stoji na startu, pri spomeniku in na cilju.
  - **Drugo:** nekaj enobarvnih nadstreškov za merilce in ekipe. V C še motorji domačinov v vrstah ob cesti (nobeden črn).
  - **Brez:** napisov, znakov in sponzorjev. Gledalcev čim manj, samo v različici C in samo v majhnih skupinah pri spomeniku in razglediščih.
- **Odprto (pregled #1717):** barve ovir, stožcev, traku, jopičev in reševalnega vozila viri ne potrjujejo; po virih sta potrjeni samo barvi policijskih vozil in uniform. Do vira ostanejo, kot so; ko se vir najde, se popravi samo barva.
- Uporabili smo samo javne opise, preko izvlečkov iskalnika, ker strani iz seje niso bile dosegljive. Google Maps, Earth in Street View nismo uporabili.

## Možnosti

| | Kaj | Slike |
|---|---|---|
| A skromno | zapore na obeh koncih, redarske točke na lihih serpentinah in pri spomeniku, reševalna vozila na startu in cilju | `docs/slike/mapileng-dan-dirke/A-0.webp`, `A-960.webp` |
| B srednje (priporočeno) | A, trak, redar na vsaki serpentini, nadstreški na startu in cilju, policijski motorji, reševalno vozilo pri spomeniku | `B-0.webp`, `B-960.webp` |
| C polno | B, več nadstreškov, stranišča, motorji domačinov v vrstah, majhne skupine gledalcev pri spomeniku in razglediščih | `C-0.webp`, `C-960.webp` |

- **Obremenitev:** pri C največ 175 klicev risanja in 308,2 tisoč oglišč (`node tools/obremenitev.mjs mapileng`; `main` 174 in 292,3 tisoč), pod mejami v `tests/golden/perf.json`. Vse je v obstoječih kosih, zato ni nobenega novega materiala.
- **Postavitev:** vse stoji za črto ograje in nič ne trči. Fizika vožnje ni spremenjena.

## Viri

- Teki čez prelaz: https://hanoitimes.vn/ha-giang-international-marathon-race-unreels-in-april-5775.html, https://vietnamnews.vn/sports/422384/ha-giang-international-marathon-in-april.html, https://en.vietnamplus.vn/2300-runners-join-running-on-happiness-route-international-marathon-post239776.vnp, https://vietnamnews.vn/sports/1778502/ha-giang-ultra-trail-and-marathon-running-in-nature-s-beauty.html (avtorske pravice, samo dejstva).
- Cesta QL4C: https://en.wikipedia.org/wiki/National_Highway_4C (Wikipedia, CC BY-SA 4.0).
- Vozila in uniforme prometne policije (okrožnica 65/2020/TT-BCA, čl. 11): https://lawnet.vn/thong-tin-phap-luat/en/tu-van-luat/regulations-on-uniforms-and-vehicles-of-the-traffic-police-in-vietnam-126429.html, https://luatduonggia.vn/phap-luat/dong-phuc-canh-sat-viet-nam-y-nghia-mau-sac-va-quy-chuan/ (avtorske pravice, samo dejstva).
- Zapore cest za teke: https://plo.vn/nhieu-tuyen-duong-o-trung-tam-tphcm-cam-phuong-tien-luu-thong-nguoi-dan-chu-y-post885116.html, https://e.vnexpress.net/news/news/vietnam-s-quy-nhon-to-deploy-300-cops-to-safeguard-weekend-marathon-3933958.html, https://vnexpress.net/duong-chay-vm-da-nang-2025-4906439.html, https://news.laodong.vn/giao-thong/csgt-cang-day-chan-duong-vao-cao-toc-phap-van-cau-gie-1464072.ldo (avtorske pravice, samo dejstva).
- Nujna pomoč 115: https://www.vietnamtourism.com/en/vietnam-emergency-number-115-how-to-call-an-ambulance (avtorske pravice, samo dejstvo).
- Lega serpentin, spomenika, razgledišč, starta in cilja: iz obstoječih podatkov proge (OpenStreetMap, ODbL 1.0; javni višinski model, glej `docs/proge/mapileng.md`).
