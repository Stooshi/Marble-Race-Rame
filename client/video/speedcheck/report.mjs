// Prints the game-speed check's result: race seconds per real second (1.000 is real speed) and how many real seconds after
// GO the winner's time comes up.   node video/speedcheck/report.mjs <out dir> <winner ms>
import fs from 'node:fs';
import path from 'node:path';
const [dir, winMs] = [process.argv[2], Number(process.argv[3])];
const s = JSON.parse(fs.readFileSync(path.join(dir, 'samples.json'), 'utf8'));
const ms = (c) => { const m = c?.match(/^(?:(\d+):)?(\d+\.\d+)$/); return m ? (Number(m[1] ?? 0) * 60 + Number(m[2])) * 1000 : null; };
const pts = s.map((x) => ({ w: x.wall, c: ms(x.clock) })).filter((x) => x.c !== null && x.c > 0);
const n = pts.length; const mw = pts.reduce((a, p) => a + p.w, 0) / n; const mc = pts.reduce((a, p) => a + p.c, 0) / n;
const speed = pts.reduce((a, p) => a + (p.w - mw) * (p.c - mc), 0) / pts.reduce((a, p) => a + (p.w - mw) ** 2, 0);
const go = pts[0].w - pts[0].c;
const near = pts.reduce((b, p) => (Math.abs(p.c - winMs) < Math.abs(b.c - winMs) ? p : b));
console.log(JSON.stringify({ samples: n, speed: Number(speed.toFixed(4)), winnerAfterGoS: Number(((near.w - go) / 1000).toFixed(2)) }));
