// After the garage closes, the game drops taps till 0.4 s after the next screen's first picture (js/game.js garTap: the second tap of a double
// tap). A test's own click on that screen waits here first: a real tap in the page's corner, again till the game lets one through (seen by the
// game's own state, not by a clock). The page takes none of these taps: they are stopped at the window, right after the game's own guard.
export async function tapsAgain(page, timeout = 15000) {
  await page.evaluate(() => {
    const types = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'], p = window.__tapProbe = { through: false };
    const eat = (e) => { if (!e.isTrusted) return; if (e.type === 'click') p.through = true; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
    p.off = () => types.forEach(t => window.removeEventListener(t, eat, true));
    types.forEach(t => window.addEventListener(t, eat, true));
  });
  try {
    for (const end = Date.now() + timeout; ;) {
      await page.mouse.click(1, 1);
      if (await page.evaluate(() => new Promise(r => requestAnimationFrame(() => r(window.__tapProbe.through))))) return;
      if (Date.now() > end) throw new Error(`the game takes no taps ${timeout / 1000} s after the garage closed (js/game.js garTap)`);
    }
  } finally { await page.evaluate(() => { window.__tapProbe.off(); delete window.__tapProbe; }); }
}
