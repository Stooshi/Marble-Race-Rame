// The server's code fingerprint, folder by folder (Moses, 30 Nov 2026: a fresh Main ZIP gave another fingerprint than
// Main's). Run it in the folder you deploy from:   node scripts/fingerprint-parts.js
// It prints the fingerprint (as /health shows it, src/version.js), how many .js files src/ has, and a short hash for
// each folder of src/. Compare with the same command on Main: the folder whose hash differs holds the file that
// differs (a file left over from an earlier download, one missing, or one changed). --files lists every file's hash.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { codeFingerprint } = require('../src/version');

const root = path.join(__dirname, '..', 'src');
const list = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? list(path.join(dir, e.name)) : [path.join(dir, e.name)]))
  .filter((f) => f.endsWith('.js'));
const files = list(root).sort();
const text = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
console.log(`fingerprint ${codeFingerprint(root)}, ${files.length} .js files in src/`);
const groups = new Map();
for (const f of files) {
  const rel = path.relative(root, f).split(path.sep).join('/');
  const g = rel.includes('/') ? rel.split('/')[0] : '(top)';
  if (!groups.has(g)) groups.set(g, { n: 0, h: crypto.createHash('sha256') });
  const x = groups.get(g);
  x.n += 1;
  x.h.update(`${rel}\0${text(f)}\0`);
  if (process.argv.includes('--files')) console.log(`  ${crypto.createHash('sha256').update(text(f)).digest('hex').slice(0, 8)}  ${rel}`);
}
for (const [g, { n, h }] of [...groups].sort()) console.log(`${g.padEnd(14)} ${String(n).padStart(4)}  ${h.digest('hex').slice(0, 8)}`);
