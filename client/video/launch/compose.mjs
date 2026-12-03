// The launch videos (Moses, 2 Dec 2026): a video from a spec, scene by scene, with the brand's captions and end card.
//   node video/launch/compose.mjs <spec.json>
// A spec: { W, H, out, scenes: [...], sound: [...] }.
//   scenes: { video, from, to }      a piece of a rendered race (record.mjs), as rendered: real speed, 30 fps
//           { frames, from, to }     a piece of a frame sequence (f00000.jpg…, 30 fps): the app's own race viewer
//           { png, secs }            a still (an app screen card, the podium), held
//           { pngs: [..], each }     stills in turn, each held `each` s (the room as friends join), no fades between
//           { end, line, bg, secs }  the end card: the logo, a line, the App Store and Google Play badges
//         each with captions: [[text, from, to]] in the scene's own seconds, one at a time, faded in and out.
//   sound:  [{ file, at, from, dur, gain, fadeIn, fadeOut }] placed on the video's clock, mixed, levelled.
// Text stays out of the platforms' bands (vertical: the top 250 px and the bottom 400 px).
// The badges: the official files in video/launch/badges/ (app-store.svg|png, google-play.png|svg), unchanged, at the
// same height, each with its clear space; without them, plain stand-ins marked as such (never for posting).
// Looks only: nothing here touches a race.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '..', '..');
const FONT = path.join(CLIENT, 'node_modules', '@fontsource', 'lilita-one', 'files', 'lilita-one-latin-400-normal.woff2');
const FPS = 30;
const XF = 0.3;
const MARBLE = '<svg viewBox="-120 -120 240 240"><defs><radialGradient id="mk" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="28%" stop-color="#FFD21F"/><stop offset="100%" stop-color="#E8580C"/></radialGradient></defs><path d="M 104 0 A 104 104 0 0 1 52 90" fill="none" stroke="#FF7A1A" stroke-width="14" stroke-linecap="round"/><path d="M -104 0 A 104 104 0 0 1 -52 -90" fill="none" stroke="#FFD21F" stroke-width="14" stroke-linecap="round"/><circle cx="0" cy="0" r="80" fill="url(#mk)"/><path d="M -64 16 C -34 -46 34 -50 62 -16" fill="none" stroke="#FFFFFF" stroke-opacity="0.9" stroke-width="15" stroke-linecap="round"/></svg>';
export const LOGO = (size) => `<div class="logo" style="font-size:${size}px">marblesp<span class="li">ı${MARBLE}</span>ns</div>`;

/** The page every card and caption is drawn on, W×H. */
export function page(W, H, body, extra = '') {
  return `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: 'Lilita One'; src: url('file://${FONT}') format('woff2'); }
:root { --navy: #0E1320; --yellow: #FFD21F; --orange: #FF7A1A; --text: #F2F4F8; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Lilita One', sans-serif; color: var(--text); background: transparent; }
.logo { line-height: 1; letter-spacing: .005em; white-space: nowrap; color: var(--text); }
.li { position: relative; display: inline-block; }
.li svg { position: absolute; left: 50%; top: -0.07em; width: .5em; height: .5em; transform: translateX(-50%); overflow: visible; }
${extra}</style>${body}`;
}
/** The bands to keep clear: vertical videos only (the apps' buttons and captions). */
export const bands = (W, H) => (H > W ? { top: 250, bottom: 400 } : { top: 0, bottom: 0 });

/** A caption: one line, centred, on a dark pill with the yellow border, its top at `top` px. */
export function captionHtml(W, H, text, top, big = 1) {
  const land = W > H;
  const size = Math.round((land ? 84 : 92) * big);
  const y = top ?? (land ? Math.round(H * 0.12) : bands(W, H).top + 80);
  // (A long line shrinks until the pill sits at least 64 px inside each edge.)
  const fit = `<script>window.fit=()=>{const p=document.querySelector('.p');let s=${size};while(p.getBoundingClientRect().width>${W - 128}&&s>40){s-=2;p.style.fontSize=s+'px';}};</script>`;
  return page(W, H, `<div class="c"><div class="p">${text}</div></div>${fit}`, `
.c { position: absolute; left: 48px; right: 48px; top: ${y}px; display: flex; justify-content: center; }
.p { background: rgba(14,19,32,.82); border: ${Math.round(size * 0.07)}px solid var(--yellow); border-radius: ${Math.round(size * 0.4)}px; padding: ${Math.round(size * 0.2)}px ${Math.round(size * 0.48)}px ${Math.round(size * 0.26)}px;
  font-size: ${size}px; line-height: 1.04; color: #fff; text-align: center; white-space: nowrap; box-shadow: 0 ${Math.round(size * 0.12)}px ${Math.round(size * 0.5)}px rgba(0,0,0,.45); }
.p b { color: var(--yellow); font-weight: 400; }`);
}

function badgeFile(which) {
  for (const ext of ['svg', 'png']) {
    const f = path.join(here, 'badges', `${which}.${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}
export const officialBadges = () => Boolean(badgeFile('app-store') && badgeFile('google-play'));

/** The end card: the race (blurred) behind, the logo, a line, the two store badges. */
export function endHtml(W, H, { bg, line, badges = true }) {
  const land = W > H;
  const b = bands(W, H);
  const bh = land ? 104 : 124; // (the badges' height: the same for both, as both companies ask)
  const one = (which) => {
    const f = badgeFile(which);
    if (f) {
      // (Google's PNG carries its own clear space inside the file: its visible badge is 0.668 of the file's height.
      // Sized so the two visible badges stand the same height; neither file is changed.)
      const h = which === 'google-play' && f.endsWith('.png') ? Math.round(bh / 0.668) : bh;
      const m = which === 'google-play' && f.endsWith('.png') ? Math.round((bh - h) / 2) : 0;
      return `<img class="bg-${which}" src="file://${f}" style="height:${h}px;margin:${m}px 0">`;
    }
    return which === 'app-store'
      ? `<div class="bd"><div class="a">Download on the</div><div class="b">App Store</div></div>`
      : `<div class="bd"><div class="a">GET IT ON</div><div class="b">Google Play</div></div>`;
  };
  return page(W, H, `<div class="bgi"></div><div class="dim"></div><div class="safe"><div class="col">${LOGO(land ? 150 : 168)}${line ? `<div class="l1">${line}</div>` : ''}${badges ? `<div class="badges">${one('app-store')}${one('google-play')}</div>` : ''}${badges && !officialBadges() ? '<div class="stand">stand-in badges: not for posting</div>' : ''}</div></div>`, `
html, body { background: radial-gradient(ellipse at 50% 30%, #24305a 0%, var(--navy) 65%); }
.bgi { position: absolute; inset: 0; background: ${bg ? `url('file://${bg}') center/cover` : 'none'}; filter: blur(${Math.round(W / 140)}px) saturate(1.1); transform: scale(1.05); }
.dim { position: absolute; inset: 0; background: linear-gradient(rgba(14,19,32,.72), rgba(14,19,32,.88)); }
.safe { position: absolute; left: 64px; right: 64px; top: ${b.top + 20}px; bottom: ${b.bottom + 20}px; display: flex; align-items: center; justify-content: center; }
.col { display: flex; flex-direction: column; align-items: center; text-align: center; }
.l1 { margin-top: ${land ? 44 : 64}px; font-size: ${land ? 76 : 84}px; line-height: 1.08; color: var(--yellow); text-wrap: balance; }
.badges { margin-top: ${land ? 56 : 80}px; display: flex; gap: ${Math.round(bh * 0.5)}px; align-items: center; justify-content: center; }
.badges img { display: block; }
.bd { height: ${bh}px; box-sizing: border-box; padding: 0 ${Math.round(bh * 0.26)}px; border-radius: ${Math.round(bh * 0.2)}px; background: #000; border: 3px solid #A6A6A6; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; font-family: Helvetica, Arial, sans-serif; color: #fff; }
.bd .a { font-size: ${Math.round(bh * 0.21)}px; letter-spacing: .02em; } .bd .b { font-size: ${Math.round(bh * 0.41)}px; font-weight: 600; line-height: 1.02; letter-spacing: -.01em; }
.stand { margin-top: 18px; font: 600 22px Helvetica, Arial, sans-serif; color: #FF6B6B; }`);
}

export async function shoot(browser, W, H, html, file, { opaque = false } = {}) {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  fs.writeFileSync(`${file}.html`, html);
  await p.goto(`file://${file}.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.fit?.());
  await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; })))));
  await p.screenshot({ path: file, omitBackground: !opaque });
  await p.close();
}

const run = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
export const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const V = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-profile:v', 'high', '-level:v', '4.0'];

export async function compose(spec) {
  const { W, H, out } = spec;
  const dir = `${out}.work`;
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const scenes = [];
  const scale = `scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p`;
  try {
    for (const [k, s] of spec.scenes.entries()) {
      const f = path.join(dir, `s${k}.mp4`);
      if (s.video) {
        run(['-ss', String(s.from ?? 0), '-i', s.video, ...(s.to !== undefined ? ['-t', String(s.to - (s.from ?? 0))] : []), '-vf', `fps=${FPS},${scale}`, '-an', ...V, f]);
      } else if (s.frames) {
        const a = Math.round(s.from * FPS);
        run(['-framerate', String(FPS), '-start_number', String(a), '-i', path.join(s.frames, 'f%05d.jpg'), '-frames:v', String(Math.round((s.to - s.from) * FPS)), '-vf', scale, '-an', ...V, f]);
      } else if (s.png) {
        run(['-framerate', String(FPS), '-i', s.png, '-vf', `${scale},loop=-1:1,trim=duration=${s.secs}`, '-an', ...V, f]);
      } else if (s.pngs) {
        const list = path.join(dir, `s${k}.txt`);
        fs.writeFileSync(list, s.pngs.map((p, i) => `file '${p}'\nduration ${Array.isArray(s.each) ? s.each[i] : s.each}`).join('\n') + `\nfile '${s.pngs[s.pngs.length - 1]}'\n`);
        run(['-f', 'concat', '-safe', '0', '-i', list, '-vf', `${scale},fps=${FPS}`, '-an', ...V, f]);
      } else if (s.end) {
        const p = path.join(dir, `end-${k}.png`);
        await shoot(browser, W, H, endHtml(W, H, s), p, { opaque: true });
        run(['-framerate', String(FPS), '-i', p, '-vf', `${scale},loop=-1:1,trim=duration=${s.secs}`, '-an', ...V, f]);
      }
      if (s.captions?.length) {
        const ins = [];
        const fl = [];
        let last = '[0:v]';
        for (const [j, [text, a, b, top]] of s.captions.entries()) {
          const p = path.join(dir, `cap-${k}-${j}.png`);
          await shoot(browser, W, H, captionHtml(W, H, text, top, spec.capSize), p);
          ins.push('-loop', '1', '-framerate', String(FPS), '-t', String(dur(f)), '-i', p);
          fl.push(`[${j + 1}:v]format=rgba,fade=t=in:st=${a}:d=0.2:alpha=1,fade=t=out:st=${b - 0.2}:d=0.2:alpha=1[c${j}]`, `${last}[c${j}]overlay=0:0:enable='between(t,${a},${b})'[v${j}]`);
          last = `[v${j}]`;
        }
        const g = path.join(dir, `s${k}c.mp4`);
        run(['-i', f, ...ins, '-filter_complex', fl.join(';'), '-map', last, ...V, g]);
        fs.renameSync(g, f);
      }
      scenes.push({ f, cut: s.cut });
    }
  } finally { await browser.close(); }
  // The picture: short crossfades between scenes (a hard cut where a scene asks for one), in one pass.
  const lens = scenes.map((x) => dur(x.f));
  const gap = (k) => (scenes[k].cut ? 0 : XF);
  const startOf = (k) => { let t = 0; for (let i = 1; i <= k; i += 1) t += lens[i - 1] - gap(i); return t; };
  const total = startOf(scenes.length - 1) + lens[lens.length - 1];
  const fl = [];
  let prev = '[0:v]';
  for (let k = 1; k < scenes.length; k += 1) {
    fl.push(scenes[k].cut ? `${prev}[${k}:v]concat=n=2:v=1:a=0[x${k}]` : `${prev}[${k}:v]xfade=transition=fade:duration=${XF}:offset=${startOf(k).toFixed(3)}[x${k}]`);
    prev = `[x${k}]`;
  }
  const pic = path.join(dir, 'pic.mp4');
  run([...scenes.flatMap((x) => ['-i', x.f]), '-filter_complex', fl.length ? fl.join(';') : 'null', '-map', fl.length ? prev : '0:v', ...V, pic]);
  // Captions on the whole video's clock ([text, from, to, top]; a time can be 'sceneN' or 'sceneN+1.2'), so a line can
  // run on across a cut.
  if (spec.captions?.length) {
    const t = (x) => { const m = String(x).match(/^scene(\d+)([+-][\d.]+)?$/); return m ? startOf(Number(m[1])) + Number(m[2] ?? 0) : Number(x); };
    const b2 = await chromium.launch();
    const ins = [];
    const cl = [];
    let last = '[0:v]';
    try {
      for (const [j, [text, a0, b0, top]] of spec.captions.entries()) {
        const a = t(a0);
        const b = t(b0);
        const p = path.join(dir, `gcap-${j}.png`);
        await shoot(b2, W, H, captionHtml(W, H, text, top, spec.capSize), p);
        ins.push('-loop', '1', '-framerate', String(FPS), '-t', total.toFixed(3), '-i', p);
        cl.push(`[${j + 1}:v]format=rgba,fade=t=in:st=${a.toFixed(3)}:d=0.2:alpha=1,fade=t=out:st=${(b - 0.2).toFixed(3)}:d=0.2:alpha=1[g${j}]`, `${last}[g${j}]overlay=0:0:enable='between(t,${a.toFixed(3)},${b.toFixed(3)})'[w${j}]`);
        last = `[w${j}]`;
      }
    } finally { await b2.close(); }
    const g = path.join(dir, 'picc.mp4');
    run(['-i', pic, ...ins, '-filter_complex', cl.join(';'), '-map', last, ...V, g]);
    fs.renameSync(g, pic);
  }
  // The sound: each piece on the video's clock, mixed, levelled once, faded out at the very end.
  const starts = scenes.map((_, k) => startOf(k));
  const at = (x) => (typeof x === 'string' && x.startsWith('scene') ? starts[Number(x.slice(5))] : Number(x));
  const ins = [];
  const parts = [];
  spec.sound.forEach((s, i) => {
    const a = at(s.at ?? 0) + (s.shift ?? 0);
    const d = s.dur ?? (s.until !== undefined ? at(s.until) - a : total - a);
    ins.push(...(s.loop ? ['-stream_loop', '-1'] : []), '-i', s.file);
    parts.push(`[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=${s.from ?? 0}:${((s.from ?? 0) + d).toFixed(3)},asetpts=PTS-STARTPTS,volume=${s.gain ?? 1}` +
      `${s.fadeIn ? `,afade=t=in:d=${s.fadeIn}` : ''}${s.fadeOut ? `,afade=t=out:st=${(d - s.fadeOut).toFixed(3)}:d=${s.fadeOut}` : ''},adelay=${Math.round(a * 1000)}:all=1[a${i}]`);
  });
  const mix = `${parts.join(';')};${spec.sound.map((_, i) => `[a${i}]`).join('')}amix=inputs=${spec.sound.length}:normalize=0:duration=longest,atrim=0:${total.toFixed(3)},afade=t=out:st=${(total - 1.2).toFixed(3)}:d=1.2,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]`;
  const part = `${out}.part.mp4`;
  run(['-i', pic, ...ins, '-filter_complex', mix, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-shortest', part]);
  fs.renameSync(part, out);
  return { out, seconds: +dur(out).toFixed(2), bytes: fs.statSync(out).size, starts: starts.map((x) => +x.toFixed(2)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  console.log(JSON.stringify(await compose(spec)));
}
