// Launch video 3 (Moses, 2 Dec 2026; on the 13 tracks 3 Dec): one whole race, ~70 s, vertical 1080×1920, on a track
// from the list (client/video/DAILY-ORDER.md, "The 13 tracks"): Bavarian Castle Run, the race picked with
// scripts/video-pick.js (300 seeds: the top three within 0.042 s), rendered with VIDEO_LAUNCH=race (no track named: the
// tower says the series only):
//   VIDEO_LAUNCH=race VIDEO_FPS=30 node video/record.mjs bavarian-castle-run bavarian-castle-run.video-11276804
//     --kind champLive --tune 4 --format tall --reel --out <dir>/race.mp4
// Then: the intro line over the marbles lining up, the race whole at real speed, the photo finish and its replay as in
// the championship episodes, the podium (podium.mjs: the top three as the race shows them), the end card with the logo
// and the store badges.
//   node video/launch/v3.mjs <race.mp4> <race name> <out.mp4>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { compose, page, shoot } from './compose.mjs';
import { podium } from './podium.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '..', '..');
const W = 1080;
const H = 1920;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The podium: the top three, their marbles, times and gaps; no track name, no points. */
export function podiumHtml(marbles, top) {
  const t = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}.${String(Math.round(ms % 1000)).padStart(3, '0')}`;
  const gap = (x) => (x.place === 1 ? t(x.ms) : `+${((x.ms - top[0].ms) / 1000).toFixed(3)} s`);
  const img = (look, size) => `<img class="m" src="file://${path.join(marbles, `${look}.png`)}" style="width:${size}px;height:${size}px">`;
  const col = (x, h) => `<div class="c p${x.place}">${img(x.look, x.place === 1 ? 200 : 156)}<div class="nm">${esc(x.name)}</div><div class="tm">${gap(x)}</div><div class="step" style="height:${h}px"><div class="pl">${x.place}</div></div></div>`;
  return page(W, H, `<div class="hd"><div class="k">RESULTS</div><h1>THE PODIUM</h1></div><div class="pod">${col(top[1], 280)}${col(top[0], 370)}${col(top[2], 210)}</div>`, `
html, body { background: radial-gradient(ellipse at 50% 30%, #24305a 0%, var(--navy) 65%); }
img.m { display: block; filter: drop-shadow(0 6px 10px rgba(0,0,0,.45)); }
.hd { position: absolute; left: 64px; right: 64px; top: 300px; text-align: center; }
.k { font-size: 44px; letter-spacing: .1em; color: var(--orange); } h1 { margin: 8px 0 0; font-weight: 400; font-size: 124px; color: var(--yellow); letter-spacing: .02em; line-height: 1; }
.pod { position: absolute; left: 40px; right: 40px; bottom: 420px; display: grid; grid-template-columns: 1fr 1.12fr 1fr; align-items: end; gap: 14px; }
.c { display: flex; flex-direction: column; align-items: center; min-width: 0; }
.nm { margin-top: 14px; font-size: 46px; line-height: 1.05; max-width: 100%; text-align: center; text-wrap: balance; } .p1 .nm { color: var(--yellow); font-size: 52px; }
.tm { font-size: 36px; color: rgba(242,244,248,.82); margin: 4px 0 16px; font-variant-numeric: tabular-nums; }
.step { width: 100%; border-radius: 14px 14px 0 0; background: linear-gradient(#2c3a6a, #1a2240); border-top: 8px solid var(--orange); display: flex; justify-content: center; padding-top: 16px; box-sizing: border-box; }
.p1 .step { border-top-color: var(--yellow); }
.pl { font-size: 120px; line-height: 1; color: var(--yellow); }`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [raceMp4, raceName, out] = process.argv.slice(2);
  const work = `${out}.cards`;
  fs.mkdirSync(work, { recursive: true });
  const marbles = path.join(work, 'marbles');
  const top = await podium(raceName, marbles);
  const slug = raceName.split('.')[0];
  const browser = await chromium.launch();
  const podiumPng = path.join(work, 'podium.png');
  await shoot(browser, W, H, podiumHtml(marbles, top), podiumPng, { opaque: true });
  await browser.close();
  // (The end card's background: the track's own picture, as the track picker shows it, blurred: no tower in it.)
  const bg = path.join(CLIENT, 'public', 'tracks', `${slug}@2x.webp`);
  const plan = JSON.parse(fs.readFileSync(`${raceMp4}.plan.json`, 'utf8'));
  const from = 2; // (the marbles already lined up: 3 s before the gates open)
  const raceEnd = plan.length;
  const AUDIO = path.join(CLIENT, 'public', 'audio');
  const spec = {
    W, H, out,
    scenes: [
      { video: raceMp4, from, to: raceEnd, captions: [['One race. <b>20 marbles.</b><br>Who wins?', 0.15, 2.8, 760]] },
      { png: podiumPng, secs: 4.2 },
      { end: true, bg, secs: 3.2 },
    ],
    sound: [
      { file: raceMp4, at: 0, from, dur: raceEnd - from, fadeOut: 0.4 },
      { file: path.join(AUDIO, 'ceremony.m4a'), at: 'scene1', shift: -0.3, fadeIn: 0.3, gain: 0.9 },
    ],
  };
  fs.writeFileSync(`${out}.spec.json`, JSON.stringify(spec, null, 1));
  console.log(JSON.stringify(await compose(spec)));
}
