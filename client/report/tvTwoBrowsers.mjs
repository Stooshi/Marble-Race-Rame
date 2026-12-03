// Big-screen mode, two browsers (Moses, 3 Dec 2026): a phone in a friend room and a /tv/CODE screen watching it.
// Against a running local stack (the server on :5000, `npx vite` on :5173):
//   node report/tvTwoBrowsers.mjs [outDir]
// Checks: the room's "Show on TV" gives the /tv/CODE link; the TV opens with no login and shows the waiting room
// (players, the next race); the race plays full screen on the TV with no buttons, with the phone's race clock; the
// race keeps its 20 marbles; the podium; then the TV goes back to the waiting room by itself. Screenshots in outDir.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)('playwright'); // (the pre-installed one: NODE_PATH)

const API = process.env.API ?? 'http://localhost:5000/api';
const SITE = process.env.SITE ?? 'http://localhost:5173';
const OUT = process.argv[2] ?? 'report/out/tv';
const TRACK = process.env.TV_TRACK ?? 'okavango-park';
mkdirSync(OUT, { recursive: true });

const call = async (path, { method = 'GET', body, token } = {}) => {
  const res = await fetch(API + path, { method, headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(json)}`);
  return json;
};
const guest = async (name) => {
  const { token } = await call('/auth/guest', { method: 'POST' });
  // (Names are unique: a second run gets a number on the end.)
  for (const n of [name, `${name}${Date.now() % 1000}`]) {
    try { await call('/users/me', { method: 'PATCH', body: { display_name: n }, token }); break; } catch { /* taken */ }
  }
  return token;
};

// The room: a host (the phone) and five friends.
const host = await guest('GigglyGecko');
const room = await call('/rooms', { method: 'POST', body: {}, token: host });
const code = room.room.code;
for (const n of ['RollingRita', 'MarbleMo', 'SpinDoctor', 'TinyTornado', 'QuartzQueen']) await call(`/rooms/${code}/join`, { method: 'POST', token: await guest(n) });
const { tracks } = await call('/tracks');
const track = tracks.find((t) => t.slug === TRACK);
// (A pass or pack track can't be picked by a guest: then the room's own track.)
if (track) await call(`/rooms/${code}/track`, { method: 'POST', body: { track_id: track.id }, token: host }).catch((e) => console.log('track kept:', e.message));
console.log('room', code);

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const errors = [];
try {
  // The phone: in the room, "Show on TV".
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await phone.addInitScript((t) => { try { localStorage.setItem('marble-race-token', t); localStorage.setItem('ms-consent', JSON.stringify({ v: 1, analytics: false })); } catch { /* */ } }, host);
  await phone.goto(`${SITE}/r/${code}`);
  await phone.getByRole('button', { name: 'Show on TV' }).click();
  const link = await phone.locator('#tv-share .ms-field-like').textContent();
  assert.match(link, new RegExp(`/tv/${code}$`));
  await phone.locator('#tv-share img').waitFor();
  await phone.locator('#tv-share').scrollIntoViewIfNeeded();
  await phone.screenshot({ path: `${OUT}/0-phone-show-on-tv.jpg`, quality: 88 });

  // The TV: a separate browser (no login), 1080p.
  const tvContext = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const tv = await tvContext.newPage();
  tv.on('pageerror', (e) => errors.push(`tv: ${e.message}`));
  await tv.goto(`${SITE}/tv/${code}`);
  await tv.locator('.tv-wait__player').nth(5).waitFor({ timeout: 30000 });
  assert.equal(await tv.locator('.tv-wait__player').count(), 6);
  assert.match(await tv.locator('meta[name="robots"]').getAttribute('content'), /noindex/, 'hidden from search engines');
  assert.equal(await tv.locator('button, a[href], input, select').count(), 0, 'no buttons or menus on the TV');
  await tv.mouse.click(5, 5); // (the one click for sound)
  // A second screen, a 4K TV, watching the same room (the limit is 5 by default).
  const k4race = await browser.newPage({ viewport: { width: 3840, height: 2160 }, deviceScaleFactor: 1 });
  await k4race.goto(`${SITE}/tv/${code}`);
  await k4race.locator('.tv-wait__player').nth(5).waitFor({ timeout: 30000 });
  await call(`/rooms/${code}/start-in`, { method: 'POST', body: { seconds: 30 }, token: host });
  await tv.locator('.tv-wait__when strong').waitFor({ timeout: 15000 });
  await tv.waitForTimeout(2500);
  await tv.screenshot({ path: `${OUT}/1-tv-waiting-room.jpg`, quality: 90 });

  // The race: the host starts it now; the phone goes to the race, the TV shows it full screen.
  await call(`/rooms/${code}/start`, { method: 'POST', token: host });
  await phone.waitForURL(/\/race\//, { timeout: 30000 });
  const raceId = phone.url().split('/race/')[1].split(/[?#]/)[0];
  await tv.locator('.tv-race canvas').waitFor({ timeout: 30000 });
  const race = await call(`/races/${raceId}`);
  assert.equal((race.entries ?? race.race?.entries).length, 20, 'the race has its 20 marbles (the TV took no place)');
  assert.equal(await tv.locator('.tv-race .segmented--camera:visible, .tv-race .race-skip:visible').count(), 0, 'no camera buttons or skip on the TV');
  await tv.locator('.replay3d__standings').first().waitFor({ timeout: 60000 });
  await tv.waitForTimeout(12000);
  await tv.screenshot({ path: `${OUT}/2-tv-mid-race.jpg`, quality: 90 });
  await phone.evaluate(() => window.scrollTo(0, 0));
  await phone.screenshot({ path: `${OUT}/2-phone-mid-race.jpg`, quality: 85 });
  // In step: the TV's race clock and the phone's (its 3D view, or the 2D map without WebGL), read at the same moment.
  const readClock = (p) => p.evaluate(() => {
    const el = document.querySelector('.replay3d__clock, .race-viewer__clock');
    return el ? Number.parseFloat(el.firstChild?.textContent ?? el.textContent) : null;
  });
  const clocks = await Promise.all([readClock(tv), readClock(phone)]);
  console.log('race clocks (tv, phone):', clocks);
  assert.ok(clocks.every((c) => Number.isFinite(c)), 'both show the race clock');
  assert.ok(Math.abs(clocks[0] - clocks[1]) < 1.5, `in step (tv ${clocks[0]}, phone ${clocks[1]})`);
  // 4K mid-race: the overlays at the same size as on 1080p.
  await k4race.screenshot({ path: `${OUT}/2-tv-4k-mid-race.jpg`, quality: 80 });
  await k4race.close();

  // The podium, then back to the waiting room for the next race.
  await tv.locator('.tv-podium').waitFor({ timeout: 120000 });
  await tv.waitForTimeout(1500);
  assert.equal(await tv.locator('.tv-podium__col').count(), 3);
  await tv.screenshot({ path: `${OUT}/3-tv-podium.jpg`, quality: 90 });
  await tv.locator('.tv-wait').waitFor({ timeout: 60000 });
  assert.equal(await tv.locator('.tv-wait__player').count(), 6, 'the same six players wait for the next race');
  await tv.screenshot({ path: `${OUT}/4-tv-next-race.jpg`, quality: 90 });

  // 4K: the same page at 3840 × 2160 (the waiting room; sized from the screen, not stretched).
  const k4 = await browser.newPage({ viewport: { width: 3840, height: 2160 }, deviceScaleFactor: 1 });
  await k4.goto(`${SITE}/tv/${code}`);
  await k4.locator('.tv-wait__player').nth(5).waitFor({ timeout: 30000 });
  await k4.waitForTimeout(1500);
  await k4.screenshot({ path: `${OUT}/5-tv-4k-waiting-room.jpg`, quality: 85 });
  console.log('ok', { code, raceId, errors });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
