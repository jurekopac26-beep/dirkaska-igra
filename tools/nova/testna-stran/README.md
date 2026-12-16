# Testna stran Fizika Test V1

Ločena igralna kopija veje `physics-test-v1` (Cloudflare Worker `physics-test-v1`): https://physics-test-v1.dirkaska-test.workers.dev (od 16. 12., račun biketraveler, poddomena `dirkaska-test`; prejšnja objava na https://physics-test-v1.rra-test.workers.dev je v drugem računu in ostaja s staro kodo cca8fb3), nova fizika z `/nova`. Ni produkcija in ni `main`.

## Kako deluje
- `worker.js` streže `index.html` in `garaza.html` iz gradnje (žigosani s `tools/stamp.js`), vse drugo bere z `raw.githubusercontent.com` pri commitu iz `info.json`. Zato mora biti commit pushan, preden ga objavim.
- `/nova` v shranjenih nastavitvah (`tdgp-settings`) vklopi `phys = 'nova'` in odpre igro; `/razlicica.json` vrne vejo in commit; vsak odgovor ima glavo `X-Test-Build: physics-test-v1 <commit>` in `X-Robots-Tag: noindex, nofollow`.
- Worker nima shrambe ne povezav. Drugih Workerjev in baz na računu Cloudflare (npr. `stevec`, D1 `rra-test`) to orodje ne spreminja in jih tudi ne smem.

## Objava
1. Okolje seje potrebuje žeton Cloudflare kot omrežno skrivnost za `api.cloudflare.com` (glava `Authorization`) in dovoljen gostitelj `physics-test-v1.dirkaska-test.workers.dev` (za preverjanje). Brez žetona strani ne objavim in to povem uporabniku.
2. ID računa: `curl -s https://api.cloudflare.com/client/v4/accounts` (žeton doda proxy); poddomena računa mora biti `dirkaska-test` (po odločitvi uporabnika 16. 12.; prej `rra-test`) (`GET /accounts/<id>/workers/subdomain`). ID nastavim v `CLOUDFLARE_ACCOUNT_ID`, v repozitorij ga ne pišem.
3. Push veje, nato `tools/nova/testna-stran/objavi.sh --objavi` (brez `--objavi` samo gradnja). Izpis wranglerja gre skozi filter, ki skrije e-poštne naslove.
4. Preverim: `curl -sI <naslov>/ | grep -i x-test-build` in `<naslov>/razlicica.json` kažeta novi commit (prvi odgovor po objavi je lahko še stari).

## Preverjanje v brskalniku
- `node tools/nova/testna-stran/smoke.js <naslov> <mapa>/smoke.json`: `/nova` na Jezeru in Toskani (pico, suho, 3 tekmeci, seme 7) in začetna stran; posnetki `smoke-*.png` gredo k `smoke.json`. `rivalOwnProf` = `111` pomeni, da vsi trije tekmeci vozijo lasten profil (`Race._prof`).
- `node tools/nova/testna-stran/sw-check.js <naslov> <mapa>/site`: service worker ob prvem obisku shrani vse povezane datoteke (`missing 0`, `errors []`).
- Oba uporabljata nameščeni Playwright okolja; prvi obisk po objavi je počasnejši (hladen rob).
