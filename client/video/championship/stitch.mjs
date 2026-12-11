// The whole Marble Spins Championship in one 16:9 video (Moses, 29 Nov 2026): the 10 episodes end to end. The opening
// (title, the 20 racers, points) is only in episode 1, so it plays once at the start; each episode ends on its
// "Next race" card and the next opens on that track's intro, with no title cards in between. The episodes are built
// with the same settings (episode.mjs), so they are joined without encoding again; chapters go in the file and in a
// list of YouTube chapter timestamps (one per race, the first at 0:00).
//   node video/championship/stitch.mjs <episodes dir> --out <file.mp4>
// Reads <episodes dir>/Marble-Spins-Championship-Ep01-*.mp4 … Ep10-*.mp4 (all 10 needed); writes <file.mp4> and
// <file>.chapters.txt.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const C = JSON.parse(fs.readFileSync(path.join(here, 'champ.json'), 'utf8'));
const args = process.argv.slice(2);
const out = path.resolve(args[args.indexOf('--out') + 1]);
const dir = path.resolve(args[0]);
const files = C.races.map((r) => {
  const f = fs.readdirSync(dir).find((x) => x.startsWith(`Marble-Spins-Championship-Ep${String(r.n).padStart(2, '0')}-`) && x.endsWith('.mp4'));
  if (!f) throw new Error(`episode ${r.n} is missing in ${dir}`);
  return path.join(dir, f);
});
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const stamp = (s) => { const t = Math.floor(s); const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); const x = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
let at = 0;
const chapters = C.races.map((r, k) => { const c = { at, title: `Race ${r.n} · ${r.name} (${r.series})${r.n === (C.finale ?? 10) ? ' · the finale' : ''}` }; at += dur(files[k]); return c; });
const total = at;
fs.mkdirSync(path.dirname(out), { recursive: true });
const list = `${out}.list.txt`;
fs.writeFileSync(list, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
const meta = `${out}.meta.txt`;
fs.writeFileSync(meta, `;FFMETADATA1\ntitle=Marble Spins Championship\n${chapters.map((c, k) => `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(c.at * 1000)}\nEND=${Math.round((chapters[k + 1]?.at ?? total) * 1000)}\ntitle=${c.title}\n`).join('')}`);
const part = `${out}.part.mp4`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', meta, '-map', '0', '-map_metadata', '1', '-map_chapters', '1', '-c', 'copy', '-movflags', '+faststart', part], { stdio: 'inherit' });
fs.renameSync(part, out);
fs.rmSync(list);
fs.rmSync(meta);
const text = chapters.map((c) => `${stamp(c.at)} ${c.title}`).join('\n');
fs.writeFileSync(out.replace(/\.mp4$/, '') + '.chapters.txt', `${text}\n`);
console.log(`${out}: ${stamp(dur(out))}\n${text}`);
