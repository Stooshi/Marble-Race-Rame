// Four stills of a finished episode for the report (Moses, 11 Dec 2026): the track intro, mid-race, the finish
// line as the winner crosses, the podium; JPEGs at 1920×1080. Times from the episode's speed check (measure.mjs) and
// its scenes as episode.mjs built them.
//   node video/championship-christmas/stills.mjs <episode.mp4> <out dir> <its race.mp4>  (the podium: after the race video ends)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { measure } from './measure.mjs';

const [file, outDir, raceFile] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
const sp = measure(file);
const gates = sp.gatesAt;
const win = sp.winnerAt;
const base = path.basename(file, '.mp4');
const shots = [
  ['1-track-intro', Math.max(1, gates - 11)],
  ['2-mid-race', gates + (win - gates) * 0.55],
  ['3-finish', win - 0.8], // (the leaders side by side, just before the line)
  // (The podium card: the race video's own length after its GO, less the crossfade, then 2 s in.)
  ['4-podium', (() => {
    const plan = JSON.parse(fs.readFileSync(`${raceFile}.plan.json`, 'utf8'));
    const raceLen = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raceFile], { encoding: 'utf8' }));
    return gates - plan.marks.goAt + raceLen - 0.5 + 2;
  })()],
].map(([k, t]) => [k, Math.min(dur - 0.5, t)]);
for (const [k, t] of shots) execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', t.toFixed(2), '-i', file, '-frames:v', '1', '-q:v', '3', path.join(outDir, `${base}-${k}.jpg`)]);
console.log(JSON.stringify({ file: path.basename(file), seconds: +dur.toFixed(1), gatesAt: gates, winnerAt: win, stills: shots.map(([k, t]) => `${k} @ ${t.toFixed(1)} s`) }));
