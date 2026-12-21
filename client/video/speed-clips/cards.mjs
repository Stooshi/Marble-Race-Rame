// The speed clips' intro and end card (Moses, 3 Dec 2026): black, the Marble Spins logo, the two official store badges.
//   intro: about 1 s, the logo drops in with a bounce while its marble spins, the badges come up under it.
//   end:   the logo, "Download now", "On the App Store and Google Play", the badges larger than in the intro.
// The badges are the official files (video/launch/badges/), unchanged, at the same height, each with its company's clear
// space (at least a quarter of the badge's height on every side). Text stays out of the top 250 px and bottom 400 px.
//   node video/speed-clips/cards.mjs <outDir> [--fast]   → intro-f00000.png … and end.png, 1080×1920 (--fast: the 0.5 s intro)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { LOGO, page } from '../launch/compose.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const BADGES = path.join(here, '..', 'launch', 'badges');
export const W = 1080;
export const H = 1920;
export const FPS = 60; // (60 fps like the game, never 30 again: Moses, 18 and 21 Dec 2026)
export const INTRO_FRAMES = 60;
export const FAST_FRAMES = 30; // (videos 12–16, Moses 5 Dec 2026: a 0.5 s intro)

const badgesHtml = (h) => `<div class="badges" style="gap:${Math.round(h * 0.5)}px;padding:${Math.round(h * 0.25)}px">
  <img src="file://${path.join(BADGES, 'app-store.svg')}" style="height:${h}px">
  <img src="file://${path.join(BADGES, 'google-play.svg')}" style="height:${h}px"></div>`;

const css = `html, body { background: #000; }
.safe { position: absolute; left: 48px; right: 48px; top: 250px; bottom: 400px; display: flex; align-items: center; justify-content: center; }
.col { display: flex; flex-direction: column; align-items: center; text-align: center; }
.badges { display: flex; align-items: center; justify-content: center; }
.badges img { display: block; }
.l1 { margin-top: 70px; font-size: 104px; line-height: 1; color: var(--yellow); }
.l2 { margin-top: 26px; font-size: 54px; line-height: 1.1; color: var(--text); }`;

export const introHtml = () => page(W, H, `<div class="safe"><div class="col">
  <div id="logo">${LOGO(176)}</div><div id="b" style="margin-top:54px">${badgesHtml(92)}</div></div></div>
<script>
const ease = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const clamp = (x) => Math.max(0, Math.min(1, x));
window.at = (t) => {
  const d = clamp(t / 0.42);
  const logo = document.getElementById('logo');
  logo.style.transform = 'translateY(' + ((1 - back(d)) * -520).toFixed(1) + 'px)';
  logo.style.opacity = clamp(t / 0.12);
  document.querySelector('.li svg').style.transform = 'translateX(-50%) rotate(' + (-720 * (1 - ease(clamp(t / 0.62)))).toFixed(1) + 'deg)';
  const b = clamp((t - 0.3) / 0.28);
  const el = document.getElementById('b');
  el.style.opacity = ease(b);
  el.style.transform = 'translateY(' + ((1 - ease(b)) * 60).toFixed(1) + 'px)';
};
window.at(0);
</script>`, css);

// The fast intro (videos 12–16, Moses 5 Dec 2026): about 0.5 s. A flash of black, then the logo and both badges drop in
// fast (the logo drops in 0.2 s, the badges pop up from below 0.1 s behind it), held to the first beat.
export const fastIntroHtml = () => page(W, H, `<div class="safe"><div class="col">
  <div id="logo">${LOGO(176)}</div><div id="b" style="margin-top:54px">${badgesHtml(92)}</div></div></div>
<script>
const ease = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const clamp = (x) => Math.max(0, Math.min(1, x));
window.at = (t) => {
  const d = clamp((t - 0.06) / 0.2);
  const logo = document.getElementById('logo');
  logo.style.transform = 'translateY(' + ((1 - back(d)) * -420).toFixed(1) + 'px)';
  logo.style.opacity = t < 0.06 ? 0 : 1;
  document.querySelector('.li svg').style.transform = 'translateX(-50%) rotate(' + (-360 * (1 - ease(clamp((t - 0.06) / 0.3)))).toFixed(1) + 'deg)';
  const b = clamp((t - 0.14) / 0.18);
  const el = document.getElementById('b');
  el.style.opacity = t < 0.14 ? 0 : 1;
  el.style.transform = 'translateY(' + ((1 - back(b)) * 200).toFixed(1) + 'px)'; // (up from below, never across the logo)
};
window.at(0);
</script>`, css);

export const endHtml = () => page(W, H, `<div class="safe"><div class="col">${LOGO(190)}
  <div class="l1">Download now</div><div class="l2">On the App Store and Google Play</div>
  <div style="margin-top:46px">${badgesHtml(132)}</div></div></div>`, css);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2];
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage({ viewport: { width: W, height: H } });
    const load = async (html, name) => {
      fs.writeFileSync(path.join(out, name), html);
      await p.goto(`file://${path.join(out, name)}`);
      await p.evaluate(() => document.fonts.ready);
      await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; })))));
    };
    const fast = process.argv.includes('--fast');
    await load(fast ? fastIntroHtml() : introHtml(), 'intro.html');
    for (let f = 0; f < (fast ? FAST_FRAMES : INTRO_FRAMES); f += 1) {
      await p.evaluate((t) => window.at(t), f / FPS);
      await p.screenshot({ path: path.join(out, `intro-f${String(f).padStart(5, '0')}.png`) });
    }
    await load(endHtml(), 'end.html');
    await p.screenshot({ path: path.join(out, 'end.png') });
    // (The badges' sizes, for the check: the same height, inside the frame with their clear space.)
    console.log(JSON.stringify(await p.evaluate(() => [...document.images].map((i) => i.getBoundingClientRect()).map((r) => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]))));
  } finally { await browser.close(); }
}
