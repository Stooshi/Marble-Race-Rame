// One speed-clip shot (Moses, 3 Dec 2026): the speed montage's shot (plans.mjs speedShot) with its options as JSON, so
// a shot can be the backward-facing one: `front: { along, up, fov }` puts the camera on the track `along` metres ahead of
// the leading group, `up` above it, looking back as the pack races at the lens (3–5 s); else the chase from behind.
//   node video/speed-clips/shot.mjs <slug> <race> <tall|wide> <out.mp4> '<json>'
//   json: { dur, lead (ms before the picked moment; negative: after), chase, front, p, at (race ms) }
import { record } from '../record.mjs';

const [slug, race, format, out, json] = process.argv.slice(2);
const o = JSON.parse(json ?? '{}');
const r = await record({ slug, race, kind: 'speedShot', format, tune: 7, out,
  text: { line: null, end: null, dur: o.dur ?? 3, lead: o.lead ?? null, chase: o.chase ?? null, front: o.front ?? null, speed: 1, start: false, startAt: null, p: o.p ?? null, at: o.at ?? null, follow: null } });
console.log(JSON.stringify({ out, length: r?.plan?.length ?? null, section: r?.plan?.marks?.section ?? null, from: r?.plan?.marks?.from ?? null }));
