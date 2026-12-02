// Store preview videos: the app's own race footage (capture.cjs), the app's screens (screens.cjs), short captions
// in the brand font, an end card. Real speed: every race piece plays frame for frame as captured (30 fps).
//   node compose.mjs <spec.json>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { W, H, out } = spec;
const FPS = 30;
const XF = 0.3;
const dir = `${out}.work`;
fs.mkdirSync(dir, { recursive: true });
const FONT = '../../../client/node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2';
const SANS = '../../../client/node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff2';
const run = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const V = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-profile:v', 'high', '-level:v', '4.0'];
const land = W > H;
const cap = Math.round((land ? 0.05 : 0.088) * W * (land ? 1 : H / W > 1.8 ? 1 : 0.9));
const MARBLE = '<svg viewBox="-120 -120 240 240"><defs><radialGradient id="mk" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="28%" stop-color="#FFD21F"/><stop offset="100%" stop-color="#E8580C"/></radialGradient></defs><path d="M 104 0 A 104 104 0 0 1 52 90" fill="none" stroke="#FF7A1A" stroke-width="14" stroke-linecap="round"/><path d="M -104 0 A 104 104 0 0 1 -52 -90" fill="none" stroke="#FFD21F" stroke-width="14" stroke-linecap="round"/><circle cx="0" cy="0" r="80" fill="url(#mk)"/><path d="M -64 16 C -34 -46 34 -50 62 -16" fill="none" stroke="#FFFFFF" stroke-opacity="0.9" stroke-width="15" stroke-linecap="round"/></svg>';
const css = `@font-face { font-family: 'Lilita One'; src: url('file://${FONT}') format('woff2'); }
@font-face { font-family: 'Sans'; src: url('file://${SANS}') format('woff2'); }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: transparent; font-family: 'Lilita One', sans-serif; }
.logo { color: #F2F4F8; line-height: 1; white-space: nowrap; } .li { position: relative; display: inline-block; }
.li svg { position: absolute; left: 50%; top: -0.07em; width: .5em; height: .5em; transform: translateX(-50%); overflow: visible; }`;
// (A caption: centred, well inside the frame, on a dark pill so it reads over any part of the track.)
const captionHtml = (text, top) => `<!doctype html><style>${css}
.c { position: absolute; left: 8%; right: 8%; top: ${top ?? (land ? 30 : 31)}%; display: flex; justify-content: center; }
.p { background: rgba(14,19,32,.80); border: ${Math.round(cap * 0.06)}px solid #FFD21F; border-radius: ${Math.round(cap * 0.42)}px; padding: ${Math.round(cap * 0.26)}px ${Math.round(cap * 0.5)}px ${Math.round(cap * 0.3)}px;
  font-size: ${cap}px; line-height: 1.06; color: #FFFFFF; text-align: center; text-wrap: balance; box-shadow: 0 ${Math.round(cap * 0.12)}px ${Math.round(cap * 0.5)}px rgba(0,0,0,.45); }
.p b { color: #FFD21F; font-weight: 400; }</style><div class="c"><div class="p">${text}</div></div>`;
const endHtml = (bg) => `<!doctype html><style>${css}
body { background: radial-gradient(ellipse at 50% 30%, #24305a 0%, #0E1320 65%); }
.bg { position: absolute; inset: 0; background: url('file://${bg}') center/cover; filter: blur(${Math.round(W / 140)}px); transform: scale(1.05); }
.dim { position: absolute; inset: 0; background: linear-gradient(rgba(14,19,32,.70), rgba(14,19,32,.86)); }
.c { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.t { margin-top: ${Math.round(cap * 0.9)}px; font-size: ${Math.round(cap * 1.25)}px; color: #FFD21F; }</style>
<div class="bg"></div><div class="dim"></div><div class="c">${'<div class="logo" style="font-size:' + Math.round(cap * (land ? 2.2 : 1.6)) + 'px">marblesp<span class="li">ı' + MARBLE + '</span>ns</div>'}<div class="t">Race your friends</div></div>`;

async function png(browser, html, file) {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  fs.writeFileSync(`${file}.html`, html);
  await p.goto(`file://${file}.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file, omitBackground: true });
  await p.close();
}

(async () => {
  const browser = await chromium.launch();
  const scenes = [];
  for (const [k, s] of spec.scenes.entries()) {
    const f = path.join(dir, `s${k}.mp4`);
    if (s.frames) {
      // (A piece of the race: frames from..to, as captured, scaled to the frame exactly.)
      const a = Math.round(s.from * FPS);
      const n = Math.round((s.to - s.from) * FPS);
      run(['-framerate', String(FPS), '-start_number', String(a), '-i', path.join(s.frames, 'f%05d.jpg'), '-frames:v', String(n), '-vf', `scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p`, '-an', ...V, f]);
    } else if (s.still) {
      run(['-framerate', String(FPS), '-i', s.still, '-vf', `scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p,loop=-1:1,trim=duration=${s.secs}`, '-an', ...V, f]);
    } else if (s.end) {
      const p = path.join(dir, 'end.png');
      await png(browser, endHtml(s.bg), p);
      run(['-framerate', String(FPS), '-i', p, '-vf', `scale=${W}:${H},setsar=1,format=yuv420p,loop=-1:1,trim=duration=${s.secs}`, '-an', ...V, f]);
    }
    // Captions on this scene: [text, from, to] in the scene's own seconds, faded in and out.
    if (s.captions?.length) {
      const ins = [];
      const fl = [];
      let last = '[0:v]';
      for (const [j, [text, a, b, top]] of s.captions.entries()) {
        const p = path.join(dir, `cap-${k}-${j}.png`);
        await png(browser, captionHtml(text, top), p);
        ins.push('-loop', '1', '-framerate', String(FPS), '-t', String(dur(f)), '-i', p);
        fl.push(`[${j + 1}:v]format=rgba,fade=t=in:st=${a}:d=0.25:alpha=1,fade=t=out:st=${b - 0.25}:d=0.25:alpha=1[c${j}]`, `${last}[c${j}]overlay=0:0:enable='between(t,${a},${b})'[v${j}]`);
        last = `[v${j}]`;
      }
      const g = path.join(dir, `s${k}c.mp4`);
      run(['-i', f, ...ins, '-filter_complex', fl.join(';'), '-map', last, ...V, g]);
      fs.renameSync(g, f);
    }
    scenes.push(f);
  }
  await browser.close();
  // One pass of short crossfades.
  const lens = scenes.map(dur);
  const startOf = (k) => lens.slice(0, k).reduce((x, d) => x + d - XF, 0);
  const total = startOf(scenes.length - 1) + lens[lens.length - 1];
  const fl = [];
  let prev = '[0:v]';
  for (let k = 1; k < scenes.length; k += 1) { fl.push(`${prev}[${k}:v]xfade=transition=fade:duration=${XF}:offset=${startOf(k).toFixed(3)}[x${k}]`); prev = `[x${k}]`; }
  const pic = path.join(dir, 'pic.mp4');
  run([...scenes.flatMap((x) => ['-i', x]), '-filter_complex', fl.length ? fl.join(';') : 'null', '-map', fl.length ? prev : '0:v', ...V, pic]);
  // The race music under it all (from its start, so the beat runs straight through the cuts), faded at the end.
  const part = `${out}.part.mp4`;
  run(['-i', pic, '-stream_loop', '-1', '-i', spec.music, '-filter_complex',
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${total.toFixed(3)},afade=t=in:d=0.3,afade=t=out:st=${(total - 1.6).toFixed(3)}:d=1.6,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-shortest', part]);
  fs.renameSync(part, out);
  console.log(JSON.stringify({ out, seconds: +dur(out).toFixed(2), bytes: fs.statSync(out).size, starts: scenes.map((_, k) => +startOf(k).toFixed(2)) }));
})().catch((e) => { console.error(e); process.exit(1); });
