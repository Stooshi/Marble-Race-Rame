// Three speed clips (Moses, 3 Dec 2026): 10–20 s, vertical 1080×1920, 60 fps (30 until 5 Dec), H.264 + AAC.
//   1. intro (about 1.2 s): black, the logo drops in spinning, both official store badges under it (cards.mjs);
//   2. speed footage: packs of marbles dropping, bumping and crashing, real game footage at 1.0x, hard cuts on the
//      music's beats, 1.5–3 s each, each shot on a different track of the 13 (client/video/DAILY-ORDER.md); big text,
//      one line at a time; no finish line, results or podium;
//   3. end card (2.5 s): black, the logo, "Download now", "On the App Store and Google Play", the badges larger.
// The shots: video/launch/shot.mjs on races picked by scripts/collision-pick.js --hard --race-ms 2000 (the biggest
// pile-ups), 3 s from 1 s before the moment, the collision camera a little higher (SHOT_CHASE); the races and sections
// are listed in marketing/speed-clips/README.md. Never a track's name on screen. Looks only.
//   node video/speed-clips/make.mjs <1|2|3> <clipsDir> <cardsDir> <out.mp4>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { captionHtml, shoot, dur } from '../launch/compose.mjs';
import { montageLine } from '../plans.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '..', '..');
const W = 1080;
const H = 1920;
const FPS = 60; // (60 fps like the game, never 30 again: Moses, 18 and 21 Dec 2026)
export const SHOT_CHASE = { back: 7, up: 3, ahead: 4, fov: 64 };

// Each video: the tune (the game's race music) and where in it the music starts, its first beat (the cuts follow the
// tune's own beats, beats.json), the shots (clip, where in the 3 s clip it starts, how many beats it lasts) and the lines over them
// ([text, first shot, last shot], shots counted from 0).
export const VIDEOS = JSON.parse(fs.readFileSync(path.join(here, 'videos.json'), 'utf8'));

// A long line (videos 7–11: "Every race is a fight for first") goes on two rows at the full size rather than one row
// shrunk to fit (a video's `twoRows`: true for lines over 18 characters, or the number): split at the space nearest its middle. Still one line on screen at a time.
export function twoRows(text, max = 18) {
  if (text.length <= max || !text.includes(' ')) return text;
  const mid = text.length / 2;
  let at = -1;
  for (let i = 0; i < text.length; i += 1) if (text[i] === ' ' && (at < 0 || Math.abs(i - mid) < Math.abs(at - mid))) at = i;
  return `${text.slice(0, at)}<br>${text.slice(at + 1)}`;
}

const run = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const V = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-profile:v', 'high', '-level:v', '4.2'];
const round = (x) => Math.round(x * FPS) / FPS; // (cuts on whole frames)

export async function make(n, clips, cards, out) {
  const v = VIDEOS[n];
  const dir = `${out}.work`;
  fs.mkdirSync(dir, { recursive: true });
  const { start } = v.music; // (start: where in the tune the music begins)
  // The tune's own beats (librosa's beat tracker on the tune's file, beats.json), so every cut lands on a beat even
  // where the tempo drifts a little. The first beat after the intro falls exactly on the cut into the first shot.
  const grid = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'))[v.music.tune];
  const first = grid.findIndex((b) => Math.abs(b - v.music.firstBeat) < 0.02);
  if (first < 0) throw new Error(`firstBeat ${v.music.firstBeat} is not a beat of ${v.music.tune}`);
  const beatAt = (k) => grid[first + k] - start; // (the k-th beat after the first, on the video's clock)
  const introLen = round(beatAt(0));
  const segs = [];
  const intro = path.join(dir, 'intro.mp4');
  // (The intro's 30 animated frames, then its last frame held to the beat.)
  const frames = fs.readdirSync(cards).filter((f) => /^intro-f\d{5}\.png$/.test(f)).length;
  run(['-framerate', String(FPS), '-i', path.join(cards, 'intro-f%05d.png'), '-vf', `tpad=stop_mode=clone:stop_duration=${Math.max(0, introLen - frames / FPS).toFixed(3)},trim=duration=${introLen},format=yuv420p`, '-an', ...V, intro]);
  segs.push({ f: intro, len: introLen });
  let t = introLen;
  const shotStarts = [];
  let beats = 0;
  for (const [k, s] of v.shots.entries()) {
    // (Each cut on a beat: the shot's end is the beat `beats` after the first one, rounded to a frame.)
    beats += s.beats;
    const end = round(beatAt(beats));
    const len = round(end - t);
    // (Cuts are 1.5–3 s; the backward-facing shot (`back`, videos 4–6, Moses 3 Dec 2026) runs 3–5 s.)
    // (Videos 12–16, `quick`: every cut 1.5–3 s, the backward shots too; Moses 5 Dec 2026.)
    const [lo, hi] = s.back && !v.quick ? [3, 5] : [1.5, 3];
    if (len < lo - 1e-6 || len > hi + 1e-6) throw new Error(`shot ${k} lasts ${len.toFixed(2)} s: ${s.back ? 'the backward shot runs 3–5 s' : 'cuts are 1.5–3 s'}`);
    const f = path.join(dir, `shot${k}.mp4`);
    const src = path.join(clips, `${s.clip}.mp4`);
    if (s.from + len > dur(src) + 1e-3) throw new Error(`shot ${k}: ${s.clip} is ${dur(src)} s, not enough from ${s.from}`);
    run(['-ss', String(s.from), '-i', src, '-t', len.toFixed(3), '-vf', `fps=${FPS},scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p`, '-an', ...V, f]);
    segs.push({ f, len });
    shotStarts.push(t);
    t = end;
  }
  const speedEnd = t;
  const endLen = round(v.endSeconds ?? 2.5);
  const endF = path.join(dir, 'end.mp4');
  run(['-framerate', String(FPS), '-i', path.join(cards, 'end.png'), '-vf', `format=yuv420p,loop=-1:1,trim=duration=${endLen}`, '-an', ...V, endF]);
  segs.push({ f: endF, len: endLen });
  const total = t + endLen;
  // The picture: the pieces joined with hard cuts (same size, rate and encoder: no re-encode).
  const list = path.join(dir, 'list.txt');
  fs.writeFileSync(list, segs.map((x) => `file '${x.f}'`).join('\n') + '\n');
  const pic = path.join(dir, 'pic.mp4');
  run(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', pic]);
  // The lines: big, one at a time, each from a cut to a cut, faded in and out over 0.15 s.
  const browser = await chromium.launch();
  const ins = [];
  const fl = [];
  let last = '[0:v]';
  const lineTimes = [];
  try {
    for (const [j, [text, a0, b0]] of v.lines.entries()) {
      montageLine(text); // (no money words, nothing about buying making a marble faster)
      const a = shotStarts[a0] + (j === 0 ? 0.1 : 0.05);
      const b = (b0 + 1 < shotStarts.length ? shotStarts[b0 + 1] : speedEnd) - 0.05;
      lineTimes.push([text, +a.toFixed(2), +b.toFixed(2)]);
      const p = path.join(dir, `line${j}.png`);
      await shoot(browser, W, H, captionHtml(W, H, v.twoRows ? twoRows(text, v.twoRows === true ? 18 : v.twoRows) : text, v.lineTop ?? 330, 1.5), p);
      ins.push('-loop', '1', '-framerate', String(FPS), '-t', total.toFixed(3), '-i', p);
      fl.push(`[${j + 1}:v]format=rgba,fade=t=in:st=${a.toFixed(3)}:d=0.15:alpha=1,fade=t=out:st=${(b - 0.15).toFixed(3)}:d=0.15:alpha=1[c${j}]`, `${last}[c${j}]overlay=0:0:enable='between(t,${a.toFixed(3)},${b.toFixed(3)})'[v${j}]`);
      last = `[v${j}]`;
    }
  } finally { await browser.close(); }
  const picc = path.join(dir, 'picc.mp4');
  run(['-i', pic, ...ins, '-filter_complex', fl.join(';'), '-map', last, ...V, picc]);
  // The sound: the tune from `start`, levelled, a short fade in and out at the very end.
  const tune = path.join(CLIENT, 'public', 'audio', `${v.music.tune}.m4a`);
  const part = `${out}.part.mp4`;
  run(['-i', picc, '-stream_loop', '-1', '-i', tune, '-filter_complex',
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=${start.toFixed(3)}:${(start + total).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=${(total - 0.9).toFixed(3)}:d=0.9,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-shortest', part]);
  fs.renameSync(part, out);
  return { out, seconds: +dur(out).toFixed(2), intro: introLen, shots: v.shots.map((s, k) => ({ clip: s.clip, at: +shotStarts[k].toFixed(2), len: +segs[k + 1].len.toFixed(2) })), endAt: +speedEnd.toFixed(2), lines: lineTimes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [n, clips, cards, out] = process.argv.slice(2);
  console.log(JSON.stringify(await make(n, clips, cards, out), null, 1));
}
