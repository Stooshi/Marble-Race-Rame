// One launch-video shot: the speed montage's low, close chase behind the busiest group (plans.mjs speedShot), from where
// the group reaches `p` on the track, `dur` seconds at real speed, no text (the launch video adds its own).
//   node video/launch/shot.mjs <slug> <race> <p> <dur> <tall|wide> <out.mp4> [lead ms] [chase JSON]
// (chase: this shot's camera over the template's low chase, e.g. '{"up":5,"back":10}' where the low one would dip into
// the ground on a drop.)
import { record } from '../record.mjs';

const [slug, race, p, dur, format, out, lead, chase] = process.argv.slice(2);
const r = await record({ slug, race, kind: 'speedShot', format, tune: 7, out,
  text: { line: null, end: null, dur: Number(dur), lead: lead === undefined || lead === '' ? null : Number(lead), chase: chase ? JSON.parse(chase) : null, speed: 1, start: false, startAt: null, p: Number(p), follow: null } });
console.log(JSON.stringify({ out, length: r?.plan?.length ?? null, section: r?.plan?.marks?.section ?? null }));
