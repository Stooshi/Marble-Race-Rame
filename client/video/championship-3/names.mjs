// The third championship (Moses, 18 Dec 2026; built from the second)'s race files (Moses, 11 Dec 2026): a copy of a video race (scripts/video-race.js) with the
// 20 racers' usernames and looks (racers.json; racer k drives gate k), as dev/.tracks/<racePrefix>-<n>-<slug>.json,
// the file the recorder, the cards and the standings read. Looks only: the race itself is untouched.
//   node video/championship-3/names.mjs <n> <race file name, e.g. nevada-drag-strip.video-900001>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, '..', '..', 'dev', '.tracks');
const C = JSON.parse(readFileSync(join(here, 'champ.json'), 'utf8'));
const { racers, looks } = JSON.parse(readFileSync(join(here, 'racers.json'), 'utf8'));
const [nArg, race] = process.argv.slice(2);
const info = C.races.find((r) => r.n === Number(nArg));
if (!info || !race?.startsWith(`${info.slug}.`)) throw new Error(`race ${nArg} is ${info?.slug}: give its race file`);
const r = JSON.parse(readFileSync(join(dir, `${race}.json`), 'utf8'));
// (The recorder dresses and renames the field itself, so the names and looks go in race.league, which it applies last.)
r.league = { names: racers, looks };
const name = `${C.racePrefix}-${info.n}-${info.slug}`;
writeFileSync(join(dir, `${name}.json`), JSON.stringify(r));
const fin = [...r.results].filter((x) => Number.isFinite(x.finishTimeMs)).sort((a, b) => a.finishTimeMs - b.finishTimeMs);
const nameOf = (i) => racers[r.entries[i].lane] ?? r.entries[i].marble?.name;
console.log(`${name}: ${fin.slice(0, 3).map((x) => `${nameOf(x.index)} ${(x.finishTimeMs / 1000).toFixed(3)}`).join(' · ')} (by ${((fin[1].finishTimeMs - fin[0].finishTimeMs) / 1000).toFixed(3)} s)`);
