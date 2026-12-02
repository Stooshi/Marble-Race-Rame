// (Local copy only: TOKENS=<json of demo account tokens>; the site on :5179, the server on :5000.)
// One friend room per track given, on the local copy (demo accounts): the host's room page photographed as each
// friend joins (lobby/<race id>/s0..s3.png, 540×960 at 2x), then the race; prints the top-3 gaps.
const { chromium } = require('playwright');
const fs = require('fs');
const API = 'http://localhost:5000', SITE = 'http://localhost:5179';
const TOK = require(process.env.TOKENS);
const G = process.env.G || '11';
const post = async (p, body, tok) => { const r = await fetch(API + p, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${tok}` }, body: JSON.stringify(body ?? {}) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${p}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`); return j; };

// (Before each photo: no room code, link or QR code, no track name, no coin balance; nothing else changed.)
const tidy = (p, code, name) => p.evaluate(([code, name]) => {
  for (const el of document.querySelectorAll('body *')) {
    if (el.children.length) continue;
    const t = el.textContent.trim();
    if (t === code || t === name || t.includes(`/r/${code}`)) el.style.filter = 'blur(7px)';
  }
  for (const el of document.querySelectorAll('input')) if (el.value.includes(code)) el.style.filter = 'blur(6px)';
  for (const el of document.querySelectorAll('select')) el.style.filter = 'blur(6px)';
  for (const el of document.querySelectorAll('svg, canvas, img')) { const r = el.getBoundingClientRect(); if (r.width > 100 && Math.abs(r.width - r.height) < 4) el.style.filter = 'blur(9px)'; }
  document.querySelector('footer')?.remove();
  // (Where the room card and the invite card are, for the video's crops.)
  const box = (re) => { const h = [...document.querySelectorAll('h1, h2, h3')].find((x) => re.test(x.textContent)); let c = h; while (c && c.parentElement && c.getBoundingClientRect().width < 400) c = c.parentElement; const r = (c ?? h)?.getBoundingClientRect(); return r ? { x: r.x, y: r.y + scrollY, w: r.width, h: r.height } : null; };
  return { room: box(/your room/i), invite: box(/invite friends/i) };
}, [code, name]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const list = (await (await fetch(`${API}/api/tracks`)).json()).tracks;
  const host = TOK[`RaceHost${G}`];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((tk) => { try { localStorage.setItem('marble-race-token', tk); localStorage.setItem('marble-consent', JSON.stringify({ v: 99, statistics: false, marketing: false })); } catch {} }, host);
  for (const slug of process.argv.slice(2)) {
    try {
      const t = list.find((x) => x.slug === slug);
      const room = await post('/api/rooms', { track_id: t.id }, host);
      const shots = [];
      const p = await ctx.newPage();
      await p.goto(`${SITE}/r/${room.room.code}`, { waitUntil: 'networkidle' }).catch(() => {});
      await p.waitForTimeout(2500);
      const boxes = [];
      boxes.push(await tidy(p, room.room.code, t.name));
      shots.push(await p.screenshot({ fullPage: true }));
      for (const x of ['a', 'b', 'c']) {
        await post(`/api/rooms/${room.room.code}/join`, {}, TOK[`RaceMate${G}${x}`]);
        await p.waitForTimeout(3500);
        boxes.push(await tidy(p, room.room.code, t.name));
        shots.push(await p.screenshot({ fullPage: true }));
      }
      await p.close();
      const s = await post(`/api/rooms/${room.room.code}/start`, {}, host);
      const dir = `lobby/${s.race.id}`;
      fs.mkdirSync(dir, { recursive: true });
      shots.forEach((png, k) => fs.writeFileSync(`${dir}/s${k}.png`, png));
      fs.writeFileSync(`${dir}/room.json`, JSON.stringify({ slug, name: t.name, series: t.series, boxes }));
      let res;
      for (let k = 0; k < 150; k += 1) { const r = await fetch(`${API}/api/races/${s.race.id}/results`); if (r.ok) { res = await r.json(); break; } await sleep(1000); }
      if (!res) { console.log(slug, s.race.id, 'no results'); continue; }
      const R = res.results;
      console.log(slug, t.series, s.race.id, (R[0].finish_time_ms / 1000).toFixed(2), '+' + (R[1].gap_to_winner_ms / 1000).toFixed(3), '+' + (R[2].gap_to_winner_ms / 1000).toFixed(3), R.filter((r) => !r.is_bot).map((r) => `${r.username}:${r.position}`).join(' '));
    } catch (e) { console.log(slug, 'error', e.message); if (/closed|429/.test(e.message)) break; }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
