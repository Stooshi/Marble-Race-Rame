// The speed check on the stitched full video and any smaller copy (Moses, 19 Dec 2026): each race is cut out of the file
// by its chapter and its race clock read against video time (measure.mjs), next to the same race played by the game's
// own replay player (<out>/checks/epNN-game.json, from assemble.sh). Prints one line per race and writes <file>.speed.json.
//   node video/championship-christmas/fullcheck.mjs <full.mp4> <championship out dir>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { measure } from './measure.mjs';

const [file, out] = process.argv.slice(2);
const probe = (args) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-of', 'json', ...args, file], { encoding: 'utf8' }));
const v = probe(['-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate,avg_frame_rate,width,height', '-show_entries', 'format=duration']);
const chapters = probe(['-show_chapters']).chapters;
const tmp = fs.mkdtempSync(path.join(out, 'work', 'fullcheck-'));
const rows = [];
for (const ch of chapters) {
  const m = ch.tags.title.match(/^Race (\d+)/);
  if (!m) continue;
  const n = Number(m[1]); const nn = String(n).padStart(2, '0');
  const raceLen = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(out, `ep${nn}`, 'race.mp4')], { encoding: 'utf8' }));
  const from = Number(ch.start_time) + 2; const seg = path.join(tmp, `race${nn}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(from), '-t', String(raceLen + 4), '-i', file, '-an', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '14', seg]);
  const r = measure(seg, { every: 3 });
  const game = JSON.parse(fs.readFileSync(path.join(out, 'checks', `ep${nn}-game.json`), 'utf8'));
  rows.push({ n, video: { speed: Number(r.speed.toFixed(4)), raceSeconds: r.raceSeconds, videoSeconds: Number(r.videoSeconds.toFixed(3)) }, game: { speed: game.speed } });
  console.log(`race ${n}: video ${r.videoSeconds.toFixed(3)} s for ${r.raceSeconds.toFixed(3)} s of race clock (${(Math.abs(r.speed - 1) * 100).toFixed(2)}% off); the game ${game.speed.toFixed(4)}x`);
  fs.rmSync(seg);
}
fs.rmSync(tmp, { recursive: true, force: true });
const s = v.streams[0];
const res = { file: path.basename(file), fps: s.avg_frame_rate, size: `${s.width}x${s.height}`, seconds: Number(v.format.duration), races: rows };
fs.writeFileSync(`${file}.speed.json`, JSON.stringify(res, null, 2));
console.log(`${res.file}: ${res.size}, ${res.fps} fps, ${res.seconds.toFixed(1)} s; worst race ${Math.max(...rows.map((r) => Math.abs(r.video.speed - 1) * 100)).toFixed(2)}% off`);
