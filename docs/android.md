# Android (Google Play) z ovojem Capacitor

Odločitev O-1-3 (Matej, 1. 12. 2026, tabla #382). Ovoj Capacitor zapakira obstoječo spletno igro; igre in fizike vožnje ne spreminja. Odgovori za Play Console: `docs/google-play.md`.

## Kaj je kje
- `capacitor.config.json`: ID `com.realroadsatlas.racing` (po prvem nalaganju v Play nespremenljiv), ime, `webDir: www`.
- `tools/android.mjs`: prekopira igro v `www/` (brez `sw.js`, aplikacija ga ne potrebuje), `npx cap sync android`, nato `assets/maps` in `assets/music` v paket sredstev `android/mediji` (namesti se z aplikacijo; osnovni modul AAB sme imeti največ 200 MB). `www/` in sredstva v `android/mediji/src/main/assets/` niso v gitu.
- `android/`: projekt Android Studio (AGP 8.13, compileSdk/targetSdk 36, minSdk 24). `android/app/build.gradle`: paket `:mediji`, podpis iz `android/keystore.properties` (ni v gitu).
- `js/ocena.js`: okno za oceno v Google Play (I19), samo v aplikaciji, po zmagi ali izboljšanem rekordu, ob zaslonu z rezultati, največ enkrat v 30 dneh (vtičnik `@capacitor-community/in-app-review`). Povezave za prijatelje (`#duh=`, `#izziv=`, `#lestvica=`) iz aplikacije kažejo na spletno igro na Pages. Test: `tests/ocena.test.js`.
- `.github/workflows/android.yml` (»Android«): APK za razhroščevanje (artefakt `android-apk`, 14 dni) in nepodpisan AAB; ob spremembi `android/`, `capacitor.config.json`, `tools/android.mjs` ali ročno (Actions → Android → Run workflow).

## Gradnja
Potrebno: Node 22, JDK 21, Android Studio (ali Android SDK z `ANDROID_HOME`).
```
npm ci
node tools/android.mjs                       # www/, cap sync, paket mediji
cd android && ./gradlew assembleDebug        # app/build/outputs/apk/debug/app-debug.apk (~270 MB, vse v enem)
cd android && ./gradlew bundleRelease        # app/build/outputs/bundle/release/app-release.aab (podpisan, če je keystore.properties)
```
Ali: `npx cap open android` in v Android Studiu Build → Generate Signed App Bundle. Po vsaki spremembi igre spet `node tools/android.mjs`. Različica: `versionCode` (vsako nalaganje +1) in `versionName` v `android/app/build.gradle`.

## Ključ za nalaganje (Matej sam, nikoli v repozitorij)
1. Ustvari ključ zunaj repozitorija:
   `keytool -genkeypair -v -keystore ~/kljuci/rra-upload.jks -alias rra -keyalg RSA -keysize 2048 -validity 10000`
   (geslo si zapiši v upravitelja gesel; ime in podatki v ključu so lahko kratki, npr. ime igre).
2. Ustvari `android/keystore.properties` (v `.gitignore`, kot tudi `*.jks`, `*.keystore`):
   ```
   storeFile=/pot/do/kljuci/rra-upload.jks
   storePassword=...
   keyAlias=rra
   keyPassword=...
   ```
3. `cd android && ./gradlew bundleRelease` → podpisan `app-release.aab`.
4. V Play Console pusti vklopljen Play App Signing (Google hrani ključ za aplikacijo; tvoj je samo za nalaganje). Ključ in gesli shrani še na varno drugo mesto: brez njiju posodobitev ne gre (ponastavitev prek Googlove podpore traja dni).

## Google Play
- Play Console → Ustvari aplikacijo → izpolni po `docs/google-play.md` → Testiranje → Zaprto testiranje → naloži `app-release.aab`.
- Pravilnik o zasebnosti: `…github.io/dirkaska-igra/privacy.html` (na Pages po združitvi v `main`).
- Okno za oceno deluje samo pri aplikaciji, nameščeni iz Google Play (notranje ali zaprto testiranje), ne pri APK z GitHuba. Google ga lahko ne pokaže (lastna omejitev); za preizkus: notranje testiranje in Googlova navodila »Test in-app reviews«.
- Odprte povezave za prijatelje v aplikaciji se odprejo v brskalniku (aplikacija nima povezav v aplikacijo).

## Preizkus na Samsungu (10 korakov)
1. Na GitHubu: Actions → Android → zadnji zeleni zagon na veji `android-capacitor` → Artifacts → `android-apk` (prenese ZIP).
2. Ali ročno: Actions → Android → Run workflow → veja `android-capacitor`; čez ~5 min prenesi `android-apk`.
3. ZIP prenesi na telefon (ali odpri GitHub v brskalniku na telefonu) in ga razširi v Moje datoteke.
4. Tapni `app-debug.apk`; ob vprašanju dovoli »Namesti neznane aplikacije« za Moje datoteke (ali brskalnik).
5. Namesti; Play Protect lahko opozori (neznan razvijalec) → »Vseeno namesti«.
6. Odpri »Real Roads Atlas«: meni, globus, izbira proge, dirka, rezultati; preveri zvok in glasbo.
7. Preveri: obrnjen zaslon (ležeče), gumb Nazaj, igra v ozadju in nazaj, napredek po ponovnem zagonu.
8. Dirka s prijatelji: soba v aplikaciji, prijatelj v brskalniku (ali obratno).
9. Napake napiši v orodje za napake v igri ali na stran Odločitve; okna za oceno tu še ne bo (samo iz Google Play).
10. Odstrani: dolgo pritisni ikono → Odstrani (izbriše tudi napredek v aplikaciji; spletna igra ima svojega).
