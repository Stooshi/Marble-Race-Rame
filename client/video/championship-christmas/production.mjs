// The full production of the third championship (Moses, 18 Dec 2026; built from the second) (Moses, 11 Dec 2026), one 1920×1080 video at 60 fps, after all 10
// episodes are made, from the same parts (never the finished episodes, so nothing is in it twice):
//   the opening: the title, the 20 competitors, how points work, under the intro song (tune-7), once;
//   for each race: its title card ("RACE 3 OF 10", the track, series and place), the race (race.mp4: the game's race at
//     1.0×, its own race tune, the beeps and the crowd as recorded), the podium (the ceremony song, the crowd), the
//     standings after that race;
//   after race 10: the champion's ceremony, then the end card with the logo and the official store badges.
// Each part is encoded with the same settings and the parts joined without encoding again; a chapter at the opening
// and at each race's title card, in the file and as YouTube chapter lines (<out>.chapters.txt).
//   node video/championship-christmas/production.mjs <out dir with ep01..ep10> --out <file.mp4>
// Looks only: nothing here touches a race.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOUNDS } from '../assets.mjs';
import { measure } from './measure.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const AUDIO = path.join(here, '..', '..', 'public', 'audio');
const C = JSON.parse(fs.readFileSync(path.join(here, 'champ.json'), 'utf8'));
const args = process.argv.slice(2);
const out = path.resolve(args[args.indexOf('--out') + 1]);
const root = path.resolve(args[0]);
const FPS = 60; // (60 fps like the game: at 30 the marbles jumped twice as far per frame and looked sped up; Moses, 18 Dec 2026)
const XF = 0.5;
fs.mkdirSync(path.dirname(out), { recursive: true });
const tmp = fs.mkdtempSync(path.join(path.dirname(out), '.prod-'));
const run = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const V = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-profile:v', 'high'];
const A = ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2'];
const song = (name) => path.join(AUDIO, `${name}.m4a`);
let id = 0;
const still = (png, secs) => { const f = path.join(tmp, `s${id += 1}.mp4`); run(['-framerate', String(FPS), '-i', png, '-vf', `scale=1920:1080,format=yuv420p,setsar=1,loop=-1:1,trim=duration=${secs}`, '-an', ...V, f]); return f; };
const clip = (file) => { const f = path.join(tmp, `c${id += 1}.mp4`); run(['-i', file, '-vf', `scale=1920:1080,fps=${FPS},format=yuv420p,setsar=1`, '-an', ...V, f]); return f; };

/**
 * One part: its scenes joined with crossfades, and its sound: `sounds` are [{ file, from (s), len (s), loop, gain,
 * norm (LUFS or null: as recorded), fadeIn, fadeOut }] placed in the part's time.
 */
function part(name, scenes, soundsOf) {
  const lens = scenes.map(dur);
  const startOf = (k) => lens.slice(0, k).reduce((x, d) => x + d - XF, 0);
  const total = startOf(scenes.length - 1) + lens[lens.length - 1];
  const vf = [];
  let prev = '[0:v]';
  for (let k = 1; k < scenes.length; k += 1) { vf.push(`${prev}[${k}:v]xfade=transition=fade:duration=${XF}:offset=${startOf(k).toFixed(3)}[v${k}]`); prev = `[v${k}]`; }
  const pic = path.join(tmp, `${name}-pic.mp4`);
  if (scenes.length === 1) run(['-i', scenes[0], '-c', 'copy', pic]);
  else run([...scenes.flatMap((f) => ['-i', f]), '-filter_complex', vf.join(';'), '-map', prev, ...V, pic]);
  const sounds = soundsOf(startOf, lens, total);
  const af = sounds.map((s, k) => {
    let f = `[${k}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${s.len.toFixed(3)},asetpts=PTS-STARTPTS`;
    if (s.norm) f += `,loudnorm=I=${s.norm}:TP=${s.norm < -20 ? -6 : -1.5}:LRA=11,aresample=48000`;
    if (s.gain && s.gain !== 1) f += `,volume=${s.gain}`;
    if (s.fadeIn) f += `,afade=t=in:d=${s.fadeIn}`;
    if (s.fadeOut) f += `,afade=t=out:st=${Math.max(0, s.len - s.fadeOut).toFixed(3)}:d=${s.fadeOut}`;
    return `${f},adelay=${Math.round(s.from * 1000)}:all=1[a${k}]`;
  });
  const wav = path.join(tmp, `${name}.wav`);
  run([...sounds.flatMap((s) => [...(s.loop ? ['-stream_loop', '-1'] : []), '-i', s.file]), '-filter_complex',
    `${af.join(';')};${sounds.map((_, k) => `[a${k}]`).join('')}amix=inputs=${sounds.length}:normalize=0:duration=longest,atrim=0:${total.toFixed(3)},apad=whole_dur=${total.toFixed(3)}[a]`,
    '-map', '[a]', '-ar', '48000', '-c:a', 'pcm_s16le', wav]);
  const f = path.join(tmp, `${name}.mp4`);
  run(['-i', pic, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...A, '-shortest', f]);
  return { file: f, seconds: dur(f), startOf, lens };
}

const ep = (n) => path.join(root, `ep${String(n).padStart(2, '0')}`);
const cards = (n) => path.join(ep(n), 'cards');
const parts = [];
const chapters = [];
// The opening, under the intro song (the only time it plays).
const opening = part('opening', [still(path.join(cards(1), 'title.png'), 5), still(path.join(cards(1), 'competitors.png'), 11), still(path.join(cards(1), 'points.png'), 8)],
  (_, __, total) => [{ file: song(C.introSong ?? 'tune-7'), from: 0, len: total, loop: true, norm: -17, fadeIn: 0.4, fadeOut: 1.6 }]);
parts.push(opening);
chapters.push({ title: 'Opening: the title, the 20 competitors, how points work' });
for (const r of C.races) {
  const finale = r.n === (C.finale ?? 10);
  const race = path.join(ep(r.n), 'race.mp4');
  const scenes = [still(path.join(cards(r.n), 'racecard.png'), 3.5), clip(race), still(path.join(cards(r.n), 'ceremony.png'), 7.5), still(path.join(cards(r.n), 'standings.png'), finale ? 9 : 8)];
  if (finale) scenes.push(still(path.join(cards(r.n), 'champion.png'), 9), still(path.join(cards(r.n), 'end.png'), 6));
  parts.push(part(`race${r.n}`, scenes, (startOf, lens, total) => {
    const cer = startOf(2);
    const s = [
      { file: SOUNDS.whoosh.file, from: 0.2, len: 2.2, gain: SOUNDS.whoosh.gain ?? 1, fadeOut: 0.5 },
      { file: race, from: startOf(1), len: lens[1], fadeOut: XF },
      { file: song('ceremony'), from: cer, len: total - cer, loop: true, norm: -17, fadeIn: XF, fadeOut: finale ? 2.5 : 1.2 },
      { file: SOUNDS.crowd.file, from: cer, len: lens[2], loop: true, norm: -26, fadeIn: 0.7, fadeOut: 1.1 },
    ];
    if (finale) s.push({ file: SOUNDS.crowd.file, from: startOf(4), len: lens[4], loop: true, norm: -26, fadeIn: 0.7, fadeOut: 1.1 });
    return s;
  }));
  chapters.push({ title: `Race ${r.n} · ${r.name} (${r.series})${finale ? ' · the finale and the champion' : ''}` });
}
// Joined without encoding again; the chapters in the file and as YouTube lines.
let at = 0;
parts.forEach((p, k) => { chapters[k].at = at; at += p.seconds; });
const total = at;
const stamp = (s) => { const t = Math.floor(s); const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); const x = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const list = path.join(tmp, 'list.txt');
fs.writeFileSync(list, parts.map((p) => `file '${p.file}'`).join('\n'));
const meta = path.join(tmp, 'meta.txt');
const titleCase = C.title.replace(/\w\S*/g, (w) => w[0] + w.slice(1).toLowerCase());
fs.writeFileSync(meta, `;FFMETADATA1\ntitle=${titleCase}\n${chapters.map((c, k) => `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(c.at * 1000)}\nEND=${Math.round((chapters[k + 1]?.at ?? total) * 1000)}\ntitle=${c.title}\n`).join('')}`);
const partOut = `${out}.part.mp4`;
run(['-f', 'concat', '-safe', '0', '-i', list, '-i', meta, '-map', '0', '-map_metadata', '1', '-map_chapters', '1', '-c', 'copy', '-movflags', '+faststart', partOut]);
fs.renameSync(partOut, out);
const text = chapters.map((c) => `${stamp(c.at)} ${c.title}`).join('\n');
fs.writeFileSync(`${out.replace(/\.mp4$/, '')}.chapters.txt`, `${text}\n`);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${out}: ${stamp(dur(out))} (${dur(out).toFixed(1)} s)\n${text}`);
void measure;
