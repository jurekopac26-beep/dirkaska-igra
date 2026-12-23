// Ocena v Google Play (I19, odločitev O-1-3): okno za oceno trgovine samo v aplikaciji za Android (ovoj Capacitor, docs/android.md),
// samo po zmagi ali po izboljšanem rekordu (prejšnji rekord je obstajal) in največ enkrat v 30 dneh. Okno se odpre, ko se pokaže zaslon
// z rezultati (ne med vožnjo ali posnetkom najboljšega trenutka). V brskalniku ne naredi ničesar. Ali se okno res pokaže, odloči Google Play
// (lastna omejitev pogostosti); igra ne izve, ali je igralec ocenil.
(function () {
  'use strict';
  const KLJUC = 'rra-ocena', DNI = 30, ZAMIK = 1200;   // (ZAMIK: ms po prikazu rezultatov)
  const C = window.Capacitor;
  const nativna = !!(C && (typeof C.isNativePlatform === 'function' ? C.isNativePlatform() : C.isNative));
  const vticnik = nativna && !!(C.PluginHeaders || []).find(p => p.name === 'InAppReview');
  let caka = false, ura = 0;

  function zadnja() { try { return Number(localStorage.getItem(KLJUC)) || 0; } catch (e) { return 0; } }
  function zapisi(t) { try { localStorage.setItem(KLJUC, String(t)); } catch (e) { } }
  function sme(zdaj) { return zdaj - zadnja() >= DNI * 864e5; }

  function prosi() {
    caka = false;
    const el = document.getElementById('s-results');
    if (!el || !el.classList.contains('show') || !sme(Date.now())) return;
    zapisi(Date.now());
    try { Promise.resolve(C.nativePromise('InAppReview', 'requestReview', {})).catch(() => { }); } catch (e) { }
  }
  function opazuj() {
    const el = document.getElementById('s-results');
    if (!el) return;
    new MutationObserver(() => {
      clearTimeout(ura);
      if (caka && el.classList.contains('show')) ura = setTimeout(prosi, ZAMIK);
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
  }

  // razlog: 'zmaga', 'rekord' ali nič; klic iz js/game.js ob vsakem koncu dirke, tik pred prikazom rezultatov
  function morda(razlog) {
    caka = !!(vticnik && razlog && sme(Date.now()));   // (vsak konec dirke na novo: brez razloga se ne čaka)
    if (!caka) return false;
    const el = document.getElementById('s-results');
    if (el && el.classList.contains('show')) { clearTimeout(ura); ura = setTimeout(prosi, ZAMIK); }
    return true;
  }

  if (vticnik) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', opazuj); else opazuj(); }
  // Povezave za prijatelje (#duh=, #izziv=, #lestvica=) v aplikaciji kažejo na javno spletno igro (aplikacija teče na https://localhost,
  // ki ga prijatelj ne more odpreti); v brskalniku ostane naslov strani kot doslej.
  const JAVNA = 'https://jurekopac26-beep.github.io/dirkaska-igra/';
  function naslov() { return nativna ? JAVNA : location.origin + location.pathname; }
  window.Ocena = { morda, nativna, naslov };
})();
