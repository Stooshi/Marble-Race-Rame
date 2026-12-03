// (Local copy only: TOKENS=<json of demo account tokens>; the site on :5179, the server on :5000.)
// Launch video 2 footage: the app's own race viewer (the race replayed exactly as it ran, as the app shows it), filled to
// the frame, stepped frame by frame on a fake clock so it plays at real speed whatever the machine's speed.
//   node capture.cjs <raceId> <out dir> <cssW> <cssH> <seconds> [from]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [, , raceId, out, w, h, secs, from = '0'] = process.argv;
const FPS = 30;
(async () => {
  fs.mkdirSync(out, { recursive: true });
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, isMobile: +w < +h, hasTouch: +w < +h });
  const viewer = require(process.env.TOKENS)[process.env.VIEWER];
  await ctx.addInitScript((t) => { try { localStorage.setItem('marble-race-token', t); localStorage.setItem('marble-consent', JSON.stringify({ v: 99, statistics: false, marketing: false })); } catch {} }, viewer);
  const p = await ctx.newPage();
  // (The clock is stopped before the page loads; it moves only when stepped, so the race is caught from its
  // countdown, whatever the time the page takes to load.)
  await p.clock.install({ time: new Date('2026-12-02T08:00:00Z') });
  await p.clock.pauseAt(new Date('2026-12-02T08:00:00.010Z'));
  await p.goto(`http://localhost:5179/preview/3d/race/${raceId}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await p.addStyleTag({ content: `body * { visibility: hidden !important; } .preview3d__stage, .preview3d__stage * { visibility: visible !important; }
    .preview3d__stage { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; aspect-ratio: auto !important; border-radius: 0 !important; margin: 0 !important; z-index: 99999 !important; }
    footer, [class*="consent"], [class*="cookie"] { display: none !important; }
    /* (The launch videos, vertical: everything the viewer draws on top kept out of the apps' bands, 125 px CSS at the top, 200 at the bottom.) */
    @media (orientation: portrait) {
    .replay3d__standings { top: 135px !important; left: 14px !important; }
    .replay3d__clock { top: 135px !important; right: 14px !important; }
    .replay3d__nowplaying { top: 180px !important; right: 14px !important; }
    .replay3d__speed { bottom: 212px !important; right: 14px !important; }
    .cornerview { bottom: 212px !important; left: 14px !important; }
    .replay3d__tvstanding { bottom: 280px !important; }
    .finish__medals, .finish__banner { top: 135px !important; }
    .finish__ticker { bottom: 212px !important; }
    }` });
  for (let k = 0; k < 900; k += 1) {
    if (await p.$('.replay3d__clock, .replay3d__countdownwrap')) break;
    await p.clock.runFor(100);
    await new Promise((r) => setTimeout(r, 100));
  }
  // (The camera: CAM=TV|Track|Leader…, the app's own camera buttons.)
  if (process.env.CAM) await p.evaluate((c) => { for (const b of document.querySelectorAll('.segmented--camera button')) if (b.textContent.trim().endsWith(c)) b.click(); }, process.env.CAM);
  if (process.env.STILLS) {
    let at = 0;
    for (const t of process.env.STILLS.split(',').map(Number)) { await p.clock.runFor(Math.round((t - at) * 1000)); at = t; await p.screenshot({ path: path.join(out, `s${t}.jpg`), type: 'jpeg', quality: 85 }); }
    await b.close();
    return;
  }
  console.log('ready, race time', await p.evaluate(() => document.querySelector('.replay3d__clock')?.textContent));
  // (From the start: the replay's own Restart if it has one; otherwise the time it is at.)
  const skip = Math.round(Number(from) * FPS);
  const n = Math.round(Number(secs) * FPS);
  for (let k = 0; k < skip + n; k += 1) {
    // (CAMS="0:My mar,1350:Leader": the app's camera button to press at a frame.)
    for (const c of (process.env.CAMS || '').split(',').filter(Boolean)) { const [f, name] = c.split(':'); if (Number(f) === k) await p.evaluate((x) => { for (const b of document.querySelectorAll('.segmented--camera button')) if (b.textContent.trim().endsWith(x)) b.click(); }, name); }
    await p.clock.runFor(k % 3 === 2 ? 34 : 33);
    if (k >= skip) await p.screenshot({ path: path.join(out, `f${String(k - skip).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 });
  }
  console.log('frames', n);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
