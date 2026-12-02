// (Local copy only: TOKENS=<json of demo account tokens>; the site on :5179, the server on :5000.)
// The friends page and the race's results, as the host sees them (540×960 at 2x, full page), tidied as in flow.cjs.
const { chromium } = require('playwright');
const TOK = require(process.env.TOKENS);
const [, , raceId, host, name, out] = process.argv;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((tk) => { try { localStorage.setItem('marble-race-token', tk); localStorage.setItem('marble-consent', JSON.stringify({ v: 99, statistics: false, marketing: false })); } catch {} }, TOK[host]);
  for (const [n, u] of [['friends', '/play/friends'], ['results', `/results/${raceId}`]]) {
    const p = await ctx.newPage();
    await p.goto('http://localhost:5179' + u, { waitUntil: 'networkidle' }).catch(() => {});
    await p.waitForTimeout(4000);
    const boxes = await p.evaluate((name) => {
      for (const el of document.querySelectorAll('body *')) {
        if (el.children.length) continue;
        const t = el.textContent.trim();
        if (t === name || t.toUpperCase().startsWith(name.toUpperCase()) || t.startsWith(`${name} —`)) el.style.filter = 'blur(8px)';
      }
      document.querySelector('footer')?.remove();
      return [...document.querySelectorAll('h1, h2, h3')].map((h) => { const r = h.getBoundingClientRect(); return [h.textContent.trim().slice(0, 40), Math.round(r.y + scrollY)]; });
    }, name);
    console.log(n, JSON.stringify(boxes));
    await p.screenshot({ path: `${out}/${n}.png`, fullPage: true });
    await p.close();
  }
  await b.close();
})();
