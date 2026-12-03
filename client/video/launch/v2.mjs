// Launch video 2, "Race your friends" (Moses, 2 Dec 2026): one real friend-room race, 20–30 s, vertical 1080×1920.
// The room was made on the local copy with demo accounts: the host's own screens as the room fills (the room code,
// its link, its QR code and the track's name blurred: no codes, no track named), the race in the app's own viewer
// (its overlays moved out of the apps' bands), the results' podium, the end card.
//   node video/launch/v2.mjs <room dir> <race frames dir> <out.mp4> <gates frame> <finish frame>
// <room dir>: s0..s3.png (the room as each friend joins), friends.png (Race with friends), results.png; all full-page
// screenshots at 540×960 CSS px, 2x. <race frames dir>: f00000.jpg… at 30 fps, 1080×1920.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { compose, page, shoot } from './compose.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '..', '..');
const W = 1080;
const H = 1920;

/** A card: a piece of a real app screen (x, y, w, h in the screenshot's px), on the brand background, in the safe area. */
export function cardHtml(src, [x, y, w, h], { maxW = 960, maxH = 900, top = 520, bottom = 1480 } = {}) {
  const k = Math.min(maxW / w, maxH / h);
  const cw = Math.round(w * k);
  const ch = Math.round(h * k);
  const cy = Math.round(top + (bottom - top - ch) / 2);
  return page(W, H, `<div class="card" style="left:${Math.round((W - cw) / 2)}px;top:${cy}px;width:${cw}px;height:${ch}px"><img src="file://${src}" style="left:${-x * k}px;top:${-y * k}px;width:${1080 * k}px"></div>`, `
html, body { background: radial-gradient(120% 70% at 50% 0%, #2c3766 0%, #1f2747 38%, #0e1320 100%); }
.card { position: absolute; overflow: hidden; border-radius: 30px; box-shadow: 0 0 0 3px rgba(255,255,255,.14), 0 24px 70px rgba(0,0,0,.55); background: #0e1320; }
.card img { position: absolute; display: block; }`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [room, frames, out, gates, finish] = process.argv.slice(2);
  const work = `${out}.cards`;
  fs.mkdirSync(work, { recursive: true });
  const R = (f) => path.join(room, f);
  // (The crops, in the screenshots' px: the room card from its first player to below the start button; the invite card;
  // the friends page's "Race with friends" card; the results' podium.)
  const ROOM = [16, 250, 1048, 820];
  const cards = {
    friends: [R('friends.png'), [16, 410, 1048, 552]],
    room0: [R('s0.png'), ROOM],
    invite: [R('s0.png'), [16, 1500, 640, 905]],
    room1: [R('s1.png'), ROOM],
    room2: [R('s2.png'), ROOM],
    room3: [R('s3.png'), ROOM],
    podium: [R('results.png'), [0, 390, 1080, 590]],
  };
  const browser = await chromium.launch();
  const png = {};
  for (const [k, [src, box]] of Object.entries(cards)) {
    png[k] = path.join(work, `${k}.png`);
    await shoot(browser, W, H, cardHtml(src, box), png[k], { opaque: true });
  }
  await browser.close();
  const g = Number(gates) / 30; // (the gates open, s into the frames)
  const f = Number(finish) / 30; // (the winner crosses the line)
  const AUDIO = path.join(CLIENT, 'public', 'audio');
  const spec = {
    W, H, out,
    scenes: [
      { pngs: [png.friends, png.room0], each: [1.5, 1.4], captions: [['Make a room', 0.2, 2.8]] },
      { pngs: [png.invite, png.room1, png.room2, png.room3], each: [1.5, 0.9, 0.9, 1.3], captions: [['Invite your friends', 0.2, 4.5]] },
      { frames, from: g - 1.6, to: g + 3.6, captions: [['Race for the win', 0.2, 3.2, 720]] },
      { frames, from: f - 4.6, to: f + 1.6 },
      { png: png.podium, secs: 3 },
      { end: true, bg: path.join(CLIENT, 'public', 'tracks', `${JSON.parse(fs.readFileSync(R('room.json'), 'utf8')).slug}@2x.webp`), line: 'Create your own championship', secs: 3.4 },
    ],
    sound: [{ file: path.join(AUDIO, 'tune-9.m4a'), at: 0, fadeIn: 0.05 }],
  };
  fs.writeFileSync(`${out}.spec.json`, JSON.stringify(spec, null, 1));
  console.log(JSON.stringify(await compose(spec)));
}
