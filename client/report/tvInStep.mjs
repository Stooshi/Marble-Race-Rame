// The TV in step with the phones (Moses, 5 Dec 2026: at a family test the TV was 5–10 s behind the phones), and the
// same race tune on every screen. Against a running local stack (the server on :5000, `npx vite` on :5173):
//   NODE_PATH=$(npm root -g) node report/tvInStep.mjs [outDir] [cpuSlowdown]
// A phone (normal speed) and a TV (1080p, software graphics, its CPU slowed `cpuSlowdown` times, default 4) watch a
// friend room's race. Every second both race clocks are read at the same moment, and the TV's ?fps=1 delay line.
// Prints the differences and each screen's race tune (from the sound log); screenshots in outDir.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');

const API = process.env.API ?? 'http://localhost:5000/api';
const SITE = process.env.SITE ?? 'http://localhost:5173';
const OUT = process.argv[2] ?? 'report/out/tv-in-step';
const SLOW = Number(process.argv[3] ?? 4);
const TRACK = process.env.TV_TRACK ?? 'okavango-park';
mkdirSync(OUT, { recursive: true });

const call = async (path, { method = 'GET', body, token } = {}) => {
  const res = await fetch(API + path, { method, headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(json)}`);
  return json;
};
const guest = async () => (await call('/auth/guest', { method: 'POST' })).token;

const host = await guest();
const friend = await guest();
const room = await call('/rooms', { method: 'POST', body: {}, token: host });
const code = room.room.code;
await call(`/rooms/${code}/join`, { method: 'POST', token: friend });
const { tracks } = await call('/tracks');
const track = tracks.find((t) => t.slug === TRACK);
if (track) await call(`/rooms/${code}/track`, { method: 'POST', body: { track_id: track.id }, token: host }).catch(() => {});
console.log('room', code, 'track', track?.slug ?? '(the room\'s own)');

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const tunes = { phone: new Set(), friend: new Set(), tv: new Set() };
const listen = (page, who) => page.on('console', (m) => {
  const t = m.text();
  const hit = /race \w+: GO in .*tune (tune-\d+)/.exec(t);
  if (hit) tunes[who].add(hit[1]);
});
const asPlayer = async (token, who) => {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.addInitScript((t) => { try { localStorage.setItem('marble-race-token', t); localStorage.setItem('ms-consent', JSON.stringify({ v: 1, analytics: false })); } catch { /* */ } }, token);
  listen(p, who);
  await p.goto(`${SITE}/r/${code}`);
  return p;
};
const phone = await asPlayer(host, 'phone');
const other = await asPlayer(friend, 'friend');

const tvContext = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const tv = await tvContext.newPage();
listen(tv, 'tv');
const cdp = await tvContext.newCDPSession(tv);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
await tv.goto(`${SITE}/tv/${code}?fps=1`);
await tv.locator('.tv-wait').waitFor({ timeout: 60000 });
await tv.mouse.click(5, 5); // (the one click for sound)

await call(`/rooms/${code}/start`, { method: 'POST', token: host });
await phone.waitForURL(/\/race\//, { timeout: 30000 });
const raceId = phone.url().split('/race/')[1].split(/[?#]/)[0];
console.log('race', raceId);

const readClock = (p) => p.evaluate(() => {
  const el = document.querySelector('.replay3d__clock, .race-viewer__clock');
  if (!el) return null;
  const [a, b] = (el.firstChild?.textContent ?? el.textContent).trim().split(':');
  return b === undefined ? Number.parseFloat(a) : Number(a) * 60 + Number.parseFloat(b);
}).catch(() => null);
const readDelay = (p) => p.evaluate(() => document.querySelector('[data-testid="tv-delay"]')?.textContent ?? null).catch(() => null);
const readFps = (p) => p.evaluate(() => document.querySelector('.frame-meter')?.textContent ?? null).catch(() => null);

const rows = [];
const started = Date.now();
for (let k = 0; k < 50; k += 1) {
  const [c1, c2, d] = await Promise.all([readClock(phone), readClock(tv), readDelay(tv)]);
  rows.push({ s: Math.round((Date.now() - started) / 1000), phone: c1, tv: c2, diff: c1 !== null && c2 !== null ? +(c1 - c2).toFixed(2) : null, delay: d });
  if (k === 25) {
    await tv.screenshot({ path: `${OUT}/tv-mid-race.jpg`, quality: 85 });
    await phone.screenshot({ path: `${OUT}/phone-mid-race.jpg`, quality: 80 });
    console.log('tv frame meter:', (await readFps(tv))?.replace(/\s+/g, ' '));
  }
  await new Promise((r) => setTimeout(r, 1000));
}
for (const r of rows) console.log(`${String(r.s).padStart(3)} s  phone ${r.phone ?? '–'}  tv ${r.tv ?? '–'}  phone−tv ${r.diff ?? '–'}  | ${r.delay ?? ''}`);
const both = rows.filter((r) => r.diff !== null);
const abs = both.map((r) => Math.abs(r.diff)).sort((a, b) => a - b);
console.log(`TV slowed ${SLOW}x: ${both.length} readings with both clocks; phone−tv median ${abs[Math.floor(abs.length / 2)] ?? '–'} s, worst ${abs.at(-1) ?? '–'} s; first reading with both at ${both[0]?.s ?? '–'} s`);
console.log('tunes:', Object.fromEntries(Object.entries(tunes).map(([k, v]) => [k, [...v]])));
await browser.close();
