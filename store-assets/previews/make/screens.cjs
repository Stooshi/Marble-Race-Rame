// The app screens for video 2 (local copy, demo accounts): the friend room, creating a league, the race's results.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const API = 'http://localhost:5000';
const SITE = 'http://localhost:5179';
const [, , out, raceId] = process.argv;
const TOK = JSON.parse(fs.readFileSync(path.join(__dirname, 'tokens.json'), 'utf8'));
const host = JSON.parse(fs.readFileSync('./tokens.json', 'utf8')).RacerMika;
const post = async (p, body, tok) => { const r = await fetch(API + p, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${tok}` }, body: JSON.stringify(body ?? {}) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${p}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`); return j; };
async function tidy(page) {
  await page.evaluate(() => {
    document.querySelector('footer')?.remove();
    for (const el of document.querySelectorAll('[class*="consent"], [class*="cookie"], [class*="price"]')) el.remove();
    for (const el of document.querySelectorAll('body *')) {
      if (el.children.length) continue;
      const t = el.textContent.trim();
      if (/^(?=.*\d)[A-Z0-9]{6}$/.test(t)) el.remove(); // (a room code)
      else if (/^in \d+ (day|h)/i.test(t)) el.remove();
    }
    for (const el of document.querySelectorAll('input')) { if (/\/r\//.test(el.value)) el.value = 'marblespins.com'; if (el.placeholder) el.placeholder = el.placeholder.replace(/ \d+ /, ' '); }
    for (const el of document.querySelectorAll('body *')) if (el.children.length === 0 && /\/r\/[A-Z0-9]{6}/.test(el.textContent)) el.textContent = 'marblespins.com';
    for (const el of document.querySelectorAll('svg, canvas, img')) if (/qr/i.test((el.getAttribute('class') || '') + (el.getAttribute('alt') || '') + (el.parentElement?.getAttribute('class') || ''))) el.style.visibility = 'hidden';
    // (Pro Leagues' "coming" line: not in the app yet.)
    for (const el of document.querySelectorAll('p')) if (/Pro Leagues|Major League/.test(el.textContent)) el.remove();
    for (const el of document.querySelectorAll('a, button')) if (/beta/i.test(el.textContent)) el.remove();
  });
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const tracks = await (await fetch(`${API}/api/tracks`)).json();
  const tid = (tracks.tracks ?? tracks).find((t) => t.slug === 'tokyo-photo-finish').id;
  const room = await post('/api/rooms', { track_id: tid }, host);
  const ST = JSON.parse(fs.readFileSync('./tokens.json', 'utf8'));
  for (const n of ['PixelPanda', 'TurboToast', 'QuartzQueen']) if (ST[n]) await post(`/api/rooms/${room.room.code}/join`, {}, ST[n]).catch((e) => console.error(e.message));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [k, w, h] of [['iphone', 443, 960], ['ipad', 600, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript((t) => { try { localStorage.setItem('marble-race-token', t); localStorage.setItem('marble-consent', JSON.stringify({ v: 99, statistics: false, marketing: false })); } catch {} }, host);
    for (const [name, url] of [['room', `/r/${room.room.code}`], ['league', '/leagues/new'], ['results', `/results/${raceId}`]]) {
      const p = await ctx.newPage();
      await p.goto(SITE + url, { waitUntil: 'networkidle' }).catch(() => {});
      await p.waitForTimeout(4000);
      await tidy(p);
      await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(out, `${name}-${k}.png`) });
      await p.close();
    }
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
