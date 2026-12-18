// The third championship (Moses, 18 Dec 2026; built from the second)'s reels (Moses, 11 Dec 2026: every episode also vertical, full race, as the first's reels
// of 1 Dec 2026, which were four): ten vertical videos, 1080×1920 at 60 fps, H.264 and AAC, for
// Instagram Reels, TikTok and YouTube Shorts. Each one race of the championship, whole and at real speed:
//   the intro (2.5 s): the Marble Spins logo, "CREATE YOUR OWN CHAMPIONSHIP", "Race your friends"; the intro song
//     (tune-7), shortened; on screen from the first frame (the hook within the first second);
//   the race, rendered in portrait (record.mjs --kind champLive --format tall --reel: the camera in a tall frame,
//     the tower, the clock and the boards clear of the apps' bands), to the 10th marble home, the photo finish
//     replayed in slow motion; its own race tune;
//   the ending as in the episodes: the podium (the results, the points), the standings;
//   the outro (3.5 s): the logo, "Race your friends. Crown a champion.", "Play at marblespins.com"; and a second
//     version with the App Store and Google Play badges, for when the apps are out (reel-0N-stores.mp4).
// Nothing in the top 250 px or the bottom 400 px of any frame (the apps' own buttons and captions). No "demo", no
// prices, codes or free coins, nothing saying a marble races faster; the racers are made-up usernames.
//   node video/championship/reels.mjs <reels dir>      (race videos: <dir>/r<n>/race.mp4, the marbles: --marbles <dir>)
// The badges: the official artwork when it is in video/championship/badges/ (app-store.svg|png, google-play.svg|png;
// Apple and Google ask for their own badge files, unchanged), otherwise plain stand-ins in the same shape.
// Looks only: nothing here touches a race.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { measure, REEL_CLOCK } from './measure.mjs';
import { raceFiles, standings } from './cards.mjs';
import { SOUNDS } from '../assets.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '..', '..');
const AUDIO = path.join(CLIENT, 'public', 'audio');
const C = JSON.parse(fs.readFileSync(path.join(here, 'champ.json'), 'utf8'));
const { racers, looks } = JSON.parse(fs.readFileSync(path.join(here, 'racers.json'), 'utf8'));
const POINTS = C.points;
export const REELS = C.races.map((r) => ({ reel: r.n, n: r.n })); // (every episode, Moses 11 Dec 2026)
const W = 1080;
const H = 1920;
const TOP = 250; // (the apps' bands, px: nothing of ours in them)
const BOTTOM = 400;
const FPS = 60; // (60 fps like the game: at 30 the marbles jumped twice as far per frame and looked sped up; Moses, 18 Dec 2026)
const INTRO_S = 2.5;
const OUTRO_S = 3.5;
const CEREMONY_S = 5.5;
const STANDINGS_S = 6;
const XF = 0.4;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FONT = path.join(CLIENT, 'node_modules', '@fontsource', 'lilita-one', 'files', 'lilita-one-latin-400-normal.woff2');
const MARBLE_SVG = '<svg viewBox="-120 -120 240 240"><defs><radialGradient id="mk" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="28%" stop-color="#FFD21F"/><stop offset="100%" stop-color="#E8580C"/></radialGradient></defs><path d="M 104 0 A 104 104 0 0 1 52 90" fill="none" stroke="#FF7A1A" stroke-width="14" stroke-linecap="round"/><path d="M -104 0 A 104 104 0 0 1 -52 -90" fill="none" stroke="#FFD21F" stroke-width="14" stroke-linecap="round"/><circle cx="0" cy="0" r="80" fill="url(#mk)"/><path d="M -64 16 C -34 -46 34 -50 62 -16" fill="none" stroke="#FFFFFF" stroke-opacity="0.9" stroke-width="15" stroke-linecap="round"/></svg>';
/** The wordmark as on the website (src/site/Logo.jsx): "marblespins", the dot of the i the logo marble. */
const LOGO = (size) => `<div class="logo" style="font-size:${size}px">marblesp<span class="li">ı${MARBLE_SVG}</span>ns</div>`;
const page = (body, extra = '', bg = '') => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: 'Lilita One'; src: url('file://${FONT}') format('woff2'); }
:root { --navy: #0E1320; --yellow: #FFD21F; --orange: #FF7A1A; --text: #F2F4F8; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Lilita One', sans-serif; color: var(--text);
  background: radial-gradient(ellipse at 50% 30%, #24305a 0%, var(--navy) 65%); }
.bg { position: absolute; inset: 0; background: ${bg ? `url('file://${bg}') center/cover` : 'none'}; filter: blur(6px) saturate(1.1); transform: scale(1.04); }
.dim { position: absolute; inset: 0; background: linear-gradient(rgba(14,19,32,.72), rgba(14,19,32,.86)); }
.safe { position: absolute; left: 64px; right: 64px; top: ${TOP + 20}px; bottom: ${BOTTOM + 20}px; }
.logo { line-height: 1; letter-spacing: .005em; white-space: nowrap; color: var(--text); }
.li { position: relative; display: inline-block; }
.li svg { position: absolute; left: 50%; top: -0.07em; width: .5em; height: .5em; transform: translateX(-50%); overflow: visible; }
img.m { display: block; filter: drop-shadow(0 6px 10px rgba(0,0,0,.45)); }
${extra}</style>${bg ? '<div class="bg"></div><div class="dim"></div>' : ''}${body}`;
const marble = (dir, lane, size) => `<img class="m" src="file://${path.join(dir, `${looks[lane]}.png`)}" style="width:${size}px;height:${size}px">`;

/** The intro: the hook, on screen from the first frame, over the race's own track (blurred). */
export function introHtml(bg) {
  return page(`<div class="safe col">${LOGO(104)}<div class="big">CREATE YOUR OWN CHAMPIONSHIP</div><div class="small">Race your friends</div></div>`, `
.col { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 0; }
.big { margin-top: 70px; font-size: 138px; line-height: .98; color: var(--yellow); letter-spacing: .01em; text-shadow: 0 6px 0 rgba(0,0,0,.25); text-wrap: balance; }
.small { margin-top: 54px; font-size: 70px; color: var(--text); }`, bg);
}
/** The outro; with the store badges or without. */
export function outroHtml(bg, stores) {
  return page(`<div class="safe col">${LOGO(112)}<div class="l1">Race your friends.<br>Crown a champion.</div><div class="l2">Play at <span>marblespins.com</span></div>${stores ? `<div class="badges">${badge('app-store')}${badge('google-play')}</div>` : ''}</div>`, `
.col { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.l1 { margin-top: 74px; font-size: 92px; line-height: 1.08; color: var(--text); }
.l2 { margin-top: 56px; font-size: 64px; color: var(--orange); } .l2 span { color: var(--yellow); }
.badges { margin-top: 70px; display: flex; gap: 34px; justify-content: center; }
.badges img { height: 110px; display: block; }
.bd { height: 110px; box-sizing: border-box; padding: 0 30px; border-radius: 22px; background: #000; border: 3px solid #A6A6A6; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; font-family: Helvetica, Arial, sans-serif; color: #fff; }
.bd .a { font-size: 24px; letter-spacing: .02em; } .bd .b { font-size: 46px; font-weight: 600; line-height: 1.02; letter-spacing: -.01em; }`, bg);
}
function badge(which) {
  for (const ext of ['svg', 'png']) {
    const f = path.join(CLIENT, 'public', 'badges', `${which}.${ext}`); // (the website's official files, unchanged)
    if (fs.existsSync(f)) return `<img src="file://${f}">`;
  }
  return which === 'app-store' ? '<div class="bd"><div class="a">Download on the</div><div class="b">App Store</div></div>' : '<div class="bd"><div class="a">GET IT ON</div><div class="b">Google Play</div></div>';
}
/** The results: the top 3 on the podium, their times and points, as in the episodes (cards.mjs), stood up. */
export function ceremonyTall(dir, n, race, info) {
  const top = race.results.slice(0, 3).map((x, k) => ({ lane: race.entries[x.index].lane, ms: x.finishTimeMs, place: k + 1 }));
  const t = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}.${String(Math.round(ms % 1000)).padStart(3, '0')}`;
  const gap = (x) => (x.place === 1 ? t(x.ms) : `+${((x.ms - top[0].ms) / 1000).toFixed(3)} s`);
  const col = (x, h) => `<div class="c p${x.place}">${marble(dir, x.lane, x.place === 1 ? 190 : 150)}<div class="nm">${esc(racers[x.lane])}</div><div class="tm">${gap(x)}</div><div class="step" style="height:${h}px"><div class="pl">${x.place}</div><div class="pts">+${POINTS[x.place - 1]} PTS</div></div></div>`;
  return page(`<div class="hd"><div class="k">RACE ${n} · ${esc(info.name.toUpperCase())}</div><h1>THE PODIUM</h1></div><div class="pod">${col(top[1], 300)}${col(top[0], 400)}${col(top[2], 230)}</div>`, `
.hd { position: absolute; left: 64px; right: 64px; top: ${TOP + 40}px; text-align: center; }
.k { font-size: 40px; letter-spacing: .08em; color: var(--orange); } h1 { margin: 10px 0 0; font-weight: 400; font-size: 120px; color: var(--yellow); letter-spacing: .02em; line-height: 1; }
.pod { position: absolute; left: 40px; right: 40px; bottom: ${BOTTOM}px; display: grid; grid-template-columns: 1fr 1.12fr 1fr; align-items: end; gap: 14px; }
.c { display: flex; flex-direction: column; align-items: center; min-width: 0; }
.nm { margin-top: 14px; font-size: 44px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .p1 .nm { color: var(--yellow); font-size: 52px; }
.tm { font-size: 34px; color: rgba(242,244,248,.82); margin: 4px 0 16px; font-variant-numeric: tabular-nums; }
.step { width: 100%; border-radius: 14px 14px 0 0; background: linear-gradient(#2c3a6a, #1a2240); border-top: 8px solid var(--orange); display: flex; flex-direction: column; align-items: center; padding-top: 14px; }
.p1 .step { border-top-color: var(--yellow); }
.pl { font-size: 110px; line-height: 1; color: var(--yellow); } .pts { font-size: 38px; color: var(--orange); margin-top: 6px; }`);
}
/** The standings after race n, all 20 in one column (the episodes have two). */
export function standingsTall(dir, n, races) {
  const rows = standings(races);
  const row = (r) => {
    const move = r.prev == null ? '' : r.prev > r.pos ? `<span class="up">▲${r.prev - r.pos}</span>` : r.prev < r.pos ? `<span class="dn">▼${r.pos - r.prev}</span>` : '<span class="eq">–</span>';
    return `<div class="row${r.pos <= 3 ? ' top' : ''}"><span class="p">${r.pos}</span>${marble(dir, r.lane, 40)}<span class="n">${esc(r.name)}</span><span class="m">${move}</span><span class="pts">${r.pts}</span></div>`;
  };
  return page(`<div class="hd"><div class="k">${esc(C.title)}</div><h1>STANDINGS</h1><div class="sub">after race ${n} of 10 · points</div></div><div class="list">${rows.map(row).join('')}</div>`, `
.hd { position: absolute; left: 64px; right: 64px; top: ${TOP + 24}px; text-align: center; }
.k { font-size: 34px; letter-spacing: .1em; color: var(--orange); } h1 { margin: 4px 0 0; font-weight: 400; font-size: 96px; line-height: 1; color: var(--yellow); }
.sub { font-size: 32px; color: var(--orange); margin-top: 6px; letter-spacing: .04em; }
.list { position: absolute; left: 70px; right: 70px; top: ${TOP + 230}px; bottom: ${BOTTOM + 20}px; display: flex; flex-direction: column; border-top: 4px solid var(--yellow); }
.row { flex: 1; display: grid; grid-template-columns: 60px 54px 1fr 80px 80px; align-items: center; font-size: 36px; font-variant-numeric: tabular-nums; border-bottom: 2px solid rgba(242,244,248,.1); }
.row .p { color: var(--orange); } .row.top .p, .row.top .n { color: var(--yellow); }
.row .pts { text-align: right; } .row .m { text-align: center; font-size: 24px; }
.up { color: #57E389; } .dn { color: #FF6B6B; } .eq { color: rgba(242,244,248,.45); }`);
}

async function shoot(browser, html, file) {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  fs.writeFileSync(`${file}.html`, html);
  await p.goto(`file://${file}.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; })))));
  await p.screenshot({ path: file });
  await p.close();
}

const run = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const V = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-profile:v', 'high'];
const A = ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2'];
const still = (png, secs, out) => { run(['-framerate', String(FPS), '-i', png, '-vf', `scale=${W}:${H},format=yuv420p,setsar=1,loop=-1:1,trim=duration=${secs}`, '-an', ...V, out]); return out; };

/** One reel: its cards, then the picture (one pass of crossfades), the sound, the speed check. */
export async function makeReel(root, { reel, n }, marblesDir, browser) {
  const dir = path.join(root, `r${n}`);
  const race = path.join(dir, 'race.mp4');
  const info = C.races.find((r) => r.n === n);
  const races = raceFiles(n);
  const cards = path.join(dir, 'cards');
  fs.mkdirSync(cards, { recursive: true });
  // (The intro's and outro's background: the track's own picture (the track picker's), blurred and darkened.)
  const bg = path.join(CLIENT, 'public', 'tracks', `${info.slug}@2x.webp`);
  await shoot(browser, introHtml(bg), path.join(cards, 'intro.png'));
  await shoot(browser, ceremonyTall(marblesDir, n, races[n - 1], info), path.join(cards, 'ceremony.png'));
  await shoot(browser, standingsTall(marblesDir, n, races), path.join(cards, 'standings.png'));
  await shoot(browser, outroHtml(bg, false), path.join(cards, 'outro.png'));
  await shoot(browser, outroHtml(bg, true), path.join(cards, 'outro-stores.png'));
  const tmp = fs.mkdtempSync(path.join(dir, '.reel-'));
  const raceV = path.join(tmp, 'race.mp4');
  run(['-i', race, '-vf', `scale=${W}:${H},fps=${FPS},format=yuv420p,setsar=1`, '-an', ...V, raceV]);
  const outs = [];
  // (Only the version with the store badges on its end card: Moses, 11 Dec 2026.)
  for (const stores of [true]) {
    const scenes = [
      still(path.join(cards, 'intro.png'), INTRO_S, path.join(tmp, 'intro.mp4')),
      raceV,
      still(path.join(cards, 'ceremony.png'), CEREMONY_S, path.join(tmp, 'ceremony.mp4')),
      still(path.join(cards, 'standings.png'), STANDINGS_S, path.join(tmp, 'standings.mp4')),
      still(path.join(cards, stores ? 'outro-stores.png' : 'outro.png'), OUTRO_S, path.join(tmp, stores ? 'outro-stores.mp4' : 'outro.mp4')),
    ];
    const lens = scenes.map(dur);
    const startOf = (k) => lens.slice(0, k).reduce((x, d) => x + d - XF, 0);
    const total = startOf(scenes.length - 1) + lens[lens.length - 1];
    const vf = [];
    let prev = '[0:v]';
    for (let k = 1; k < scenes.length; k += 1) { vf.push(`${prev}[${k}:v]xfade=transition=fade:duration=${XF}:offset=${startOf(k).toFixed(3)}[v${k}]`); prev = `[v${k}]`; }
    const pic = path.join(tmp, `pic-${stores}.mp4`);
    run([...scenes.flatMap((f) => ['-i', f]), '-filter_complex', vf.join(';'), '-map', prev, ...V, pic]);
    // The sound: the intro song (tune-7) cut to the intro, the race's own sound as recorded, the ceremony song under
    // the podium, the standings and the outro, fading out at the end.
    const raceAt = startOf(1);
    const cerAt = startOf(2);
    const audio = path.join(tmp, `sound-${stores}.wav`);
    // (The crowd under the podium card only, faded in and out with it.)
    const cerLen = lens[2];
    run(['-i', path.join(AUDIO, 'tune-7.m4a'), '-i', race, '-stream_loop', '-1', '-i', path.join(AUDIO, 'ceremony.m4a'), '-stream_loop', '-1', '-i', SOUNDS.crowd.file, '-filter_complex',
      `[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${(raceAt + XF).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${(raceAt - 0.3).toFixed(3)}:d=${(0.3 + XF).toFixed(2)},volume=0.85[i];` +
      `[1:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=${(lens[1] - XF).toFixed(3)}:d=${XF},adelay=${Math.round(raceAt * 1000)}:all=1[r];` +
      `[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${(total - cerAt).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${XF},afade=t=out:st=${(total - cerAt - 1.5).toFixed(3)}:d=1.5,loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000,adelay=${Math.round(cerAt * 1000)}:all=1[c];` +
      `[3:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${cerLen.toFixed(3)},asetpts=PTS-STARTPTS,loudnorm=I=-26:TP=-6:LRA=11,aresample=48000,afade=t=in:d=0.7,afade=t=out:st=${(cerLen - 1.1).toFixed(3)}:d=1.1,adelay=${Math.round(cerAt * 1000)}:all=1[k];` +
      `[i][r][c][k]amix=inputs=4:normalize=0:duration=longest,atrim=0:${total.toFixed(3)}[a]`,
      '-map', '[a]', '-ar', '48000', '-c:a', 'pcm_s16le', audio]);
    const out = path.join(root, `${C.filePrefix ?? 'reel'}-Reel${String(reel).padStart(2, '0')}-${info.slug}.mp4`);
    const part = `${out}.part.mp4`;
    run(['-i', pic, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...A, '-movflags', '+faststart', '-shortest', part]);
    // The speed check, as for the episodes: the race clock read off the frames against the file's own time.
    const sp = measure(part, { crop: REEL_CLOCK });
    if (!(sp.offBy <= 0.01)) { fs.rmSync(part, { force: true }); throw new Error(`${out}: the race plays ${(sp.offBy * 100).toFixed(1)}% off real speed`); }
    fs.renameSync(part, out);
    outs.push({ out, seconds: dur(out), raceAt, cerAt, total, speed: sp });
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return outs;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const m = args.indexOf('--marbles');
  const marblesDir = path.resolve(m >= 0 ? args.splice(m, 2)[1] : path.join(args[0], 'marbles'));
  const only = args.indexOf('--only') >= 0 ? Number(args.splice(args.indexOf('--only'), 2)[1]) : null;
  const root = path.resolve(args[0]);
  const browser = await chromium.launch();
  try {
    for (const r of REELS.filter((x) => only === null || x.reel === only)) {
      for (const o of await makeReel(root, r, marblesDir, browser)) {
        console.log(`${path.basename(o.out)}: ${o.seconds.toFixed(1)} s (race from ${o.raceAt.toFixed(1)} s, podium from ${o.cerAt.toFixed(1)} s); race clock vs video ${(o.speed.offBy * 100).toFixed(2)}% off, gates open ${o.speed.gatesAt} s, winner ${o.speed.winnerAt} s`);
      }
    }
  } finally { await browser.close(); }
}
