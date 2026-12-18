// The game-speed check (Moses, 12 and 18 Dec 2026): plays a race file through the game's own replay player
// (RaceReplayViewer at 1x) in a real-time browser and samples its race clock against performance.now() 10 times a
// second, so a video can be compared with the game itself, not only with its own clock. Writes <out>/samples.json and a
// real-time WebM. report.mjs prints the race seconds per real second and when the winner's time comes up.
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import path from 'node:path'; import fs from 'node:fs';
const client = path.resolve(import.meta.dirname, '..', '..');
const server = await createServer({ root: client, logLevel: 'error', server: { port: 0, fs: { allow: [path.resolve(client, '..', '..'), fs.realpathSync(path.join(client, 'node_modules'))] } } });
await server.listen(); const port = server.config.server.port ?? server.httpServer.address().port;
// Usage: node video/speedcheck/run.mjs <out dir> <track slug> <race file name>   (both in client/dev/.tracks/)
const [out, trackSlug, raceName] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, recordVideo: { dir: out, size: { width: 960, height: 540 } } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(`http://localhost:${port}/video/speedcheck/index.html?track=${trackSlug}&race=${raceName}`);
// Sample the game's own race clock against real time (performance.now), 10 times a second, until the winner's moment.
const samples = await page.evaluate(() => new Promise((done) => {
  const s = []; const t0 = performance.now();
  const id = setInterval(() => {
    const el = document.querySelector('.replay3d__clock');
    s.push({ wall: performance.now() - t0, clock: el ? el.textContent : null });
    if (performance.now() - t0 > 150000) { clearInterval(id); done(s); }
    const seen = s.some((x) => x.clock && x.clock !== '0.00');
    if (seen && !el) { clearInterval(id); done(s); }
  }, 100);
}));
fs.writeFileSync(path.join(out, 'samples.json'), JSON.stringify(samples));
await ctx.close(); await browser.close(); await server.close();
console.log('samples', samples.length);
