// One episode of the third championship (Moses, 18 Dec 2026; built from the second) (Moses, 11 Dec 2026; the first's format, 28 Nov 2026), 1920×1080 at 60 fps:
//   episode 1 only: the opening (the title, the 20 competitors, how points work; 20–30 s);
//   the interlude: the track intro over the flyover (fly.mp4, from record.mjs --kind champFly), then (from race 2)
//     the marbles to watch; the marbles lining up at the gates open the race video;
//   the race (race.mp4, from record.mjs --kind championship);
//   the ceremony (the podium, points awarded), the standings, "Next race: <track>".
// The cards come from cards.mjs. Each still becomes a held scene; the scenes are joined with short crossfades in one
// pass, then the sound is laid under: the intro song, the race's own sound, the ceremony song.
//   the end card (end.png: the logo, the line and the store badges), unless --no-end (the copy the full video is
//     stitched from, which gets one end card at its very end);
//   the crowd only under the ceremonies (the podium; in the finale the champion), faded in and out with the card.
//   node video/championship-christmas/episode.mjs <episode dir> <n> --out <file.mp4> [--no-end]
// Looks only: nothing here touches a race.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure } from './measure.mjs';
import { SOUNDS } from '../assets.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const AUDIO = path.join(here, '..', '..', 'public', 'audio');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args.splice(i, 2)[1]; };
const out = path.resolve(opt('--out'));
const noEnd = args.includes('--no-end');
if (noEnd) args.splice(args.indexOf('--no-end'), 1);
// The intro song: the same in every episode (Moses approved it, 28 Nov 2026): the game's RACE MUSIC 7.
const INTRO_SONG = 'tune-7';
const [dir, nArg] = args;
const n = Number(nArg);
const XF = 0.5; // crossfades, s
const FPS = 60; // (60 fps like the game: at 30 the marbles jumped twice as far per frame and looked sped up; Moses, 18 Dec 2026)
const tmp = fs.mkdtempSync(path.join(path.dirname(out), '.ep-'));
const run = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const V = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
const A = ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2'];

/** A still as a scene, held (a push-in would crop the logo and the card edges); picture only, the sound is laid after. */
function still(png, secs) {
  const f = path.join(tmp, `${path.basename(png, '.png')}.mp4`);
  run(['-framerate', String(FPS), '-i', png, '-vf', `scale=1920:1080,format=yuv420p,setsar=1,loop=-1:1,trim=duration=${secs}`, '-an', ...V, f]);
  return f;
}
/** A recorded part, brought to the episode's frame rate; picture only. */
function clip(file) {
  const f = path.join(tmp, path.basename(file));
  run(['-i', file, '-vf', `scale=1920:1080,fps=${FPS},format=yuv420p,setsar=1`, '-an', ...V, f]);
  return f;
}

const C = path.join(dir, 'cards');
const scenes = [];
const part = {}; // (where each part starts: scene index)
// Episode 1's opening (the title, the 20 racers, points): 20–25 s at most (Moses, 28 Nov 2026).
const OPENING = [['title', 5], ['competitors', 11], ['points', 8]];
const OPENING_MAX = 25;
if (n === 1) {
  const secs = OPENING.reduce((s, [, d]) => s + d, 0) - XF * (OPENING.length - 1);
  if (secs > OPENING_MAX) throw new Error(`opening ${secs} s is over ${OPENING_MAX} s`);
  for (const [card, d] of OPENING) scenes.push(still(path.join(C, `${card}.png`), d));
}
scenes.push(clip(path.join(dir, 'fly.mp4')));
if (fs.existsSync(path.join(C, 'watch.png'))) scenes.push(still(path.join(C, 'watch.png'), 6.5));
part.race = scenes.length;
scenes.push(clip(path.join(dir, 'race.mp4')));
part.ceremony = scenes.length;
scenes.push(still(path.join(C, 'ceremony.png'), 7.5));
scenes.push(still(path.join(C, 'standings.png'), 9));
if (fs.existsSync(path.join(C, 'next.png'))) scenes.push(still(path.join(C, 'next.png'), 5));
// (The finale: the championship winner's ceremony after the final standings.)
part.champion = fs.existsSync(path.join(C, 'champion.png')) ? scenes.length : null;
if (part.champion !== null) scenes.push(still(path.join(C, 'champion.png'), 9));
if (!noEnd) scenes.push(still(path.join(C, 'end.png'), 4.5));

// The picture, joined in one pass: each crossfade overlaps the scenes by XF.
const lens = scenes.map(dur);
const startOf = (k) => lens.slice(0, k).reduce((x, d) => x + d - XF, 0);
const total = startOf(scenes.length - 1) + lens[lens.length - 1];
const vf = [];
let vPrev = '[0:v]';
for (let k = 1; k < scenes.length; k += 1) {
  vf.push(`${vPrev}[${k}:v]xfade=transition=fade:duration=${XF}:offset=${startOf(k).toFixed(3)}[v${k}]`);
  vPrev = `[v${k}]`;
}
const pic = path.join(tmp, 'picture.mp4');
run([...scenes.flatMap((f) => ['-i', f]), '-filter_complex', vf.join(';'), '-map', vPrev, ...V, pic]);
// The sound (Moses, 28 Nov 2026): the intro song (the same in every episode: INTRO_SONG) from the start to the race,
// the race's own sound (its race tune, the beeps, the crowd), the game's ceremony song under the podium, the standings
// and the next race. Songs levelled to -17 LUFS, the race's mix as recorded.
const raceAt = startOf(part.race);
const cerAt = startOf(part.ceremony);
const song = (name) => path.join(AUDIO, `${name}.m4a`);
const audio = path.join(tmp, 'sound.wav');
// (The crowd under the ceremonies only: the podium card, and the champion's in the finale; faded in and out with the card.)
const cheers = [[cerAt, lens[part.ceremony]], ...(part.champion !== null ? [[startOf(part.champion), lens[part.champion]]] : [])];
const crowdF = cheers.map(([at, d], k) => `[${3 + k}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${d.toFixed(3)},asetpts=PTS-STARTPTS,loudnorm=I=-26:TP=-6:LRA=11,aresample=48000,afade=t=in:d=0.7,afade=t=out:st=${(d - 1.1).toFixed(3)}:d=1.1,adelay=${Math.round(at * 1000)}:all=1[k${k}]`).join(';');
run(['-stream_loop', '-1', '-i', song(INTRO_SONG), '-i', path.join(dir, 'race.mp4'), '-i', song('ceremony'), ...cheers.flatMap(() => ['-stream_loop', '-1', '-i', SOUNDS.crowd.file]), '-filter_complex',
  `[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${(raceAt + XF).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st=${(raceAt - 0.6).toFixed(3)}:d=${(0.6 + XF).toFixed(2)},loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000[i];` +
  `[1:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=${(lens[part.race] - XF).toFixed(3)}:d=${XF},adelay=${Math.round(raceAt * 1000)}:all=1[r];` +
  `[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${(total - cerAt).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${XF},afade=t=out:st=${(total - cerAt - 1.8).toFixed(3)}:d=1.8,loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000,adelay=${Math.round(cerAt * 1000)}:all=1[c];` +
  `${crowdF};[i][r][c]${cheers.map((_, k) => `[k${k}]`).join('')}amix=inputs=${3 + cheers.length}:normalize=0:duration=longest,atrim=0:${total.toFixed(3)}[a]`,
  '-map', '[a]', '-ar', '48000', '-c:a', 'pcm_s16le', audio]);
const tmpOut = `${out}.part.mp4`;
run(['-i', pic, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...A, '-movflags', '+faststart', '-shortest', tmpOut]);
// The speed check (Moses, 29 Nov 2026): the race must play at real speed in the finished file. Measured from the file
// itself (measure.mjs: the race clock read off the frames against the video's own timestamps, gates open to the
// winner crossing); more than 1% off and the episode is not built.
const speed = measure(tmpOut);
if (!(speed.offBy <= 0.01)) {
  fs.rmSync(tmpOut, { force: true });
  throw new Error(`the race plays ${speed.videoSeconds} s of video for ${speed.raceSeconds} s of race clock (${(speed.offBy * 100).toFixed(1)}% off, more than 1%): episode not built`);
}
fs.renameSync(tmpOut, out);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${out}: ${dur(out).toFixed(1)} s; the race: gates open ${speed.gatesAt} s, winner crosses ${speed.winnerAt} s, ${speed.videoSeconds} s of video for ${speed.raceSeconds} s of race clock (${(speed.offBy * 100).toFixed(2)}% off) (${scenes.length} scenes: ${lens.map((x) => x.toFixed(1)).join(' + ')}; the race from ${raceAt.toFixed(1)} s)`);
