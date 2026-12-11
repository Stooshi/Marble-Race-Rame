// The championship's race music (Moses, 29 Nov 2026: "the music selects songs from the entire database onwards").
// Every race tune in the music library (music-inbox/: RACE MUSIC 3–14 and RACE SOUND 1–8, the game's 12 race tunes
// and the RACE SOUND loops not in the game), not only the game's; RACE MUSIC 1 and 2 stay out, as in the game. The intro song (tune-7) and the ceremony song stay as approved
// and are never a race's tune. Races already made keep theirs (champ.json races[].tune); a race without one gets
// the next pick: a tune the series hasn't used yet, the whole library through before any repeats, never the
// previous race's.
//   node video/championship/music.mjs            the library and every race's tune
//   node video/championship/music.mjs pick <n>  race n's tune (its own, or the pick)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const INBOX = path.join(here, '..', '..', '..', 'music-inbox');
const AUDIO = path.join(here, '..', '..', 'public', 'audio');

// The game's race tunes: their game file (tune-N, trimmed and levelled) and exact loop length (record.mjs).
export const GAME_LOOP = { 1: 71.316542, 3: 43.139458, 4: 37.716083, 5: 30.733125, 6: 50.521917, 7: 48.228708, 8: 27.382583, 9: 27.513625, 10: 54.095521, 11: 53.579333, 12: 32.22, 13: 28.548729, 14: 28.138437 };
export const INTRO = 7; // the intro song (approved 28 Nov 2026): never a race's tune
// Taken out of the game by Moses (RACE MUSIC 2 on 28 Oct, RACE MUSIC 1 on 30 Oct 2026) and kept out of the videos too (29 Nov 2026).
export const LEFT_OUT = [1, 2];

const seconds = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim());

/** The whole library: [{ key, name, file, loop }]. key: the game's number (3) for a game tune, else 'music-2' / 'sound-4'. */
export function library() {
  const out = [];
  const seen = new Set();
  const files = fs.readdirSync(INBOX).filter((f) => /^RACE (MUSIC|SOUND) ?\d+/.test(f) && f.endsWith('.mp3'));
  const num = (f) => Number(f.match(/^RACE (?:MUSIC|SOUND) ?(\d+)/)[1]);
  files.sort((a, b) => (a.startsWith('RACE MUSIC') === b.startsWith('RACE MUSIC') ? num(a) - num(b) : a.startsWith('RACE MUSIC') ? -1 : 1));
  for (const f of files) {
    const id = f.match(/-(\d{4,6})(?:-cut)?(?: \(mp3cut\.net\))?\.mp3$/)?.[1] ?? f; // the Pixabay id: RACE SOUND 6 is RACE MUSIC 5's file
    if (seen.has(id)) continue;
    seen.add(id);
    const music = f.startsWith('RACE MUSIC');
    const n = num(f);
    if (music && (n === INTRO || LEFT_OUT.includes(n))) continue;
    const game = music && fs.existsSync(path.join(AUDIO, `tune-${n}.m4a`));
    out.push(game
      ? { key: n, name: `RACE MUSIC ${n}`, file: path.join(AUDIO, `tune-${n}.m4a`), loop: GAME_LOOP[n] }
      : { key: `${music ? 'music' : 'sound'}-${n}`, name: `RACE ${music ? 'MUSIC' : 'SOUND'} ${n}`, file: path.join(INBOX, f), loop: seconds(path.join(INBOX, f)) });
  }
  return out;
}

/** A tune by key (a game number, '3', or 'sound-4'): { file, loop }. */
export function tuneFile(key) {
  const k = /^\d+$/.test(String(key)) ? Number(key) : key;
  if (typeof k === 'number' && GAME_LOOP[k] && fs.existsSync(path.join(AUDIO, `tune-${k}.m4a`))) return { file: path.join(AUDIO, `tune-${k}.m4a`), loop: GAME_LOOP[k] };
  const t = library().find((x) => String(x.key) === String(k));
  if (!t) throw new Error(`No race tune "${key}" in the music library (node video/championship/music.mjs lists it).`);
  return { file: levelled(t.file, String(t.key)), loop: t.loop };
}

/** A library original levelled as the game's tunes are (scripts/convert-audio.sh: -20 LUFS, one steady gain), cached. */
function levelled(file, key) {
  const out = path.join(os.tmpdir(), 'marble-spins-music', `${key}.wav`);
  if (fs.existsSync(out)) return out;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const probe = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', 'loudnorm=I=-20:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; // (loudnorm prints its measures on stderr)
  const m = JSON.parse(probe.slice(probe.lastIndexOf('{'), probe.lastIndexOf('}') + 1));
  const af = `loudnorm=I=-20:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-vn', '-af', af, '-ar', '48000', '-ac', '2', `${out}.tmp.wav`]);
  fs.renameSync(`${out}.tmp.wav`, out);
  return out;
}

/** Every race's tune, in order: its own (races[].tune) or the pick. */
export function raceTunes(champ, lib = library()) {
  const keys = lib.map((t) => String(t.key));
  const used = new Map(keys.map((k) => [k, 0]));
  const out = [];
  for (const r of champ.races) {
    let k = r.tune !== undefined ? String(r.tune) : null;
    if (k === null) {
      const prev = out[out.length - 1];
      const least = Math.min(...keys.filter((x) => x !== prev).map((x) => used.get(x)));
      // (In library order, so the picks are the same every run; the game's tunes first, then the rest.)
      k = keys.find((x) => x !== prev && used.get(x) === least);
    }
    used.set(k, (used.get(k) ?? 0) + 1);
    out.push(k);
  }
  return out.map((k) => (/^\d+$/.test(k) ? Number(k) : k));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const champ = JSON.parse(fs.readFileSync(path.join(here, 'champ.json'), 'utf8'));
  const lib = library();
  const tunes = raceTunes(champ, lib);
  if (process.argv[2] === 'pick') {
    const n = Number(process.argv[3]);
    const i = champ.races.findIndex((r) => r.n === n);
    if (i < 0) throw new Error(`No race ${n} in champ.json`);
    console.log(tunes[i]);
  } else {
    console.log(`The library: ${lib.length} race tunes (the intro song RACE MUSIC ${INTRO} and the ceremony song apart)`);
    for (const t of lib) console.log(`  ${String(t.key).padEnd(9)} ${t.name.padEnd(14)} ${t.loop.toFixed(1)} s`);
    console.log('Races:');
    champ.races.forEach((r, i) => console.log(`  ${r.n}. ${r.name}: ${tunes[i]}${r.tune === undefined ? ' (picked)' : ''}`));
  }
}
