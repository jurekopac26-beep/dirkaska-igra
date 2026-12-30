/* Kasnejše nalaganje podatkov prog (docs/nalaganje-telefon.md): podatki okolice prog z lastno datoteko podatkov (js/data/<tema>.js:
   stavbe, teren, raba tal iz OSM in višinskih modelov) se ne naložijo ob zagonu igre, ampak šele, ko se proga izbere (ensureTrack v
   js/game.js) ali je prva ob zagonu. V index.html so kot <link rel="x-lazy-script" data-tema="<tema>" href="js/data/<tema>.js">
   (tools/stamp.js jim da žig kot drugim povezavam). Graditelj sveta proge jih bere šele v World.ext[tema], zato je svet enak.
   NaloziPodatke.nalozeno(def | id): podatki proge so že tu (ali jih ne potrebuje); NaloziPodatke.nalozi(def | id): Promise, ko so. */
const NaloziPodatke = (() => {
  const prom = new Map(), done = new Set();
  const defOf = (x) => typeof x === 'string' ? ((typeof Core !== 'undefined' && Core.TRACKS.find(d => d.id === x)) || null) : x;
  const tagOf = (x) => { const d = defOf(x), th = d && d.theme; return th ? document.querySelector('link[rel="x-lazy-script"][data-tema="' + th + '"]') : null; };
  function nalozeno(x) { const t = tagOf(x); return !t || done.has(t.getAttribute('href')); }
  function nalozi(x) {
    const t = tagOf(x); if (!t) return Promise.resolve();
    const href = t.getAttribute('href'); if (prom.has(href)) return prom.get(href);
    const p = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = href;
      sc.onload = () => { done.add(href); ok(); };
      sc.onerror = () => { prom.delete(href); sc.remove(); no(new Error(href)); };   // (ob napaki znova ob naslednji izbiri)
      document.head.appendChild(sc); });
    prom.set(href, p); return p;
  }
  const teme = () => [...document.querySelectorAll('link[rel="x-lazy-script"][data-tema]')].map(t => t.dataset.tema);
  return { nalozeno, nalozi, teme };
})();
