// How fast the race plays in a finished championship episode (Moses, 29 Nov 2026), measured from the MP4 itself:
// the race clock on screen (top right) read by OCR every few frames against the video's own timestamps. A straight
// line through the readings gives the speed (race seconds per video second: 1.000 is real speed), the moment the
// gates open (the clock at 0) and the moment the winner crosses (the clock stops at the winner's time).
//   node video/championship/measure.mjs <episode.mp4> [--every 3] [--json]
// Prints { gatesAt, winnerAt, videoSeconds, raceSeconds, speed, offBy } (offBy: the share video time differs from the
// race clock). episode.mjs refuses an episode that is off by more than 1%.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// (crop: where the clock's digits are; the reels' tall frame has them lower, below the apps' top band: REEL_CLOCK.)
export const REEL_CLOCK = '260:64:680:310';
export function measure(file, { every = 3, crop = '240:64:1555:48' } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clock-'));
  try {
    // (The clock's digits, top right of the 1920×1080 frame; white on dark, made black on white and doubled for OCR.)
    execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf',
      `select='not(mod(n\\,${every}))',crop=${crop},format=gray,lut=y='if(gt(val\,150)\,0\,255)',scale=480:-1`, '-vsync', '0', '-frame_pts', '1', path.join(dir, '%d.png')]);
    const fps = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim().split('/').reduce((a, b) => a / b));
    const names = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort((x, y) => parseInt(x, 10) - parseInt(y, 10));
    // (In batches; tesseract can crash on a blank picture, so a batch that fails is read one picture at a time.)
    const ocr = (files) => {
      const list = path.join(dir, 'list.txt');
      fs.writeFileSync(list, files.map((f) => path.join(dir, f)).join('\n'));
      return execFileSync('tesseract', [list, 'stdout', '--psm', '7', '-c', 'tessedit_char_whitelist=0123456789:.'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).split('\f').slice(0, files.length);
    };
    const lines = [];
    for (let k = 0; k < names.length; k += 60) {
      const batch = names.slice(k, k + 60);
      try { lines.push(...ocr(batch)); } catch { for (const f of batch) { try { lines.push(ocr([f])[0] ?? ''); } catch { lines.push(''); } } }
    }
    const reads = [];
    names.forEach((f, k) => {
      const m = /(\d):(\d\d)\.(\d\d\d)/.exec(lines[k] ?? '');
      if (m) reads.push({ v: Number(path.basename(f, '.png')) / fps, c: Number(m[1]) * 60 + Number(m[2]) + Number(m[3]) / 1000 });
    });
    // The running clock: readings that rise with the video (the countdown shows 0:00.000, the finish a frozen time).
    // (A race is far under 5 minutes: a reading over that is the OCR reading something else, such as the reels' intro
    // over a city at night, 1 Dec 2026.)
    // (The winner's time: the clock's most common top reading, where it stops; the slow-motion replay after it and
    // anything else after the clock first stops is left out.)
    const counts = {};
    for (const r of reads) counts[r.c.toFixed(3)] = (counts[r.c.toFixed(3)] ?? 0) + 1;
    const max = Number(Object.entries(counts).filter(([c, n]) => n >= 3 && Number(c) > 5 && Number(c) < 300).sort((a, b) => Number(b[0]) - Number(a[0]))[0][0]);
    const stopAt = reads.find((r) => Math.abs(r.c - max) < 0.0005)?.v ?? Infinity;
    const running = reads.filter((r) => r.v < stopAt && r.c > 0.2 && r.c < max - 0.05);
    const n = running.length;
    const mv = running.reduce((s, r) => s + r.v, 0) / n;
    const mc = running.reduce((s, r) => s + r.c, 0) / n;
    const speed = running.reduce((s, r) => s + (r.v - mv) * (r.c - mc), 0) / running.reduce((s, r) => s + (r.v - mv) ** 2, 0);
    // (Readings off the line by more than 0.1 s: OCR slips, left out.)
    const good = running.filter((r) => Math.abs(mc + speed * (r.v - mv) - r.c) < 0.1);
    const g = good.length;
    const gv = good.reduce((s, r) => s + r.v, 0) / g;
    const gc = good.reduce((s, r) => s + r.c, 0) / g;
    const a = good.reduce((s, r) => s + (r.v - gv) * (r.c - gc), 0) / good.reduce((s, r) => s + (r.v - gv) ** 2, 0);
    const gatesAt = gv - gc / a;
    const winnerAt = gv + (max - gc) / a;
    return { readings: reads.length, used: g, gatesAt: +gatesAt.toFixed(3), winnerAt: +winnerAt.toFixed(3), videoSeconds: +(winnerAt - gatesAt).toFixed(3), raceSeconds: max, speed: +a.toFixed(4), offBy: +Math.abs(winnerAt - gatesAt - max) / max };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const every = args.includes('--every') ? Number(args[args.indexOf('--every') + 1]) : 3;
  const r = measure(args[0], { every });
  console.log(args.includes('--json') ? JSON.stringify(r) : `${path.basename(args[0])}: gates open ${r.gatesAt} s, winner crosses ${r.winnerAt} s → ${r.videoSeconds} s of video for ${r.raceSeconds} s of race clock (speed ${r.speed}×, off by ${(r.offBy * 100).toFixed(2)}%; ${r.used} of ${r.readings} readings)`);
}
