// Launch video 4, "We're live" (Moses, 3 Dec 2026; on the 13 tracks the same day): 15–20 s, vertical 1080×1920 and
// landscape 1920×1080, tracks only from the list (client/video/DAILY-ORDER.md, "The 13 tracks"), each once.
// It opens on the winner flying over the finish line and the game's own ceremony, the WINNER flash and the confetti, in
// the app's own race viewer (a friend room on the local copy on Mekong Market Spins, won by 0.001 s; room/capture.cjs,
// race seconds 49–64, the Leader camera). Then quick cuts at real speed: the gates opening on the pack (Lake Como Villa
// Run, rendered clean: VIDEO_LAUNCH=clean, nothing names a track), then the speed montage's low chase behind the busiest
// group (shot.mjs) through the Expressway loop (Nairobi Marble Grand Prix) and the watermill spin (Kopaonik Spins), and
// the pack side by side down the final stretch (Okavango Park, won by 0.007 s; the race's own camera, rendered clean). Big text, one line at a time; the ceremony song; the end card with
// "Download now" and the official badges.
//   node video/launch/v4.mjs <tall|wide> <finish frames dir> <clips dir> <out.mp4>
// The clips: <clips dir>/{gates,loop,mill,line}-<tall|wide>.mp4; each race from scripts/video-pick.js:
export const CLIPS = [
  { clip: 'gates', slug: 'lake-como-villa-run', seed: 1747334, record: { from: 5.0, to: 7.6 } }, // record.mjs --kind champLive, VIDEO_LAUNCH=clean
  { clip: 'loop', slug: 'nairobi-marble-grand-prix', seed: 9315839, shot: { p: 0.30, dur: 2.6 } }, // shot.mjs
  { clip: 'mill', slug: 'kopaonik-spins', seed: 1303870, shot: { p: 0.72, dur: 2.6 } },
  { clip: 'line', slug: 'okavango-park', seed: 1042543, record: { from: 53.9, to: 56.9 } }, // the final stretch, the pack side by side (the low chase leaves the raised track here)
];
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compose } from './compose.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '..', '..');

export function spec(f, finish, clips, out) {
  const tall = f === 'tall';
  const W = tall ? 1080 : 1920;
  const H = tall ? 1920 : 1080;
  const c = (n) => path.join(clips, `${n}-${f}.mp4`);
  // (Where "It's here." sits: below the game's "You win!" banner, over the confetti.)
  const low = tall ? 760 : Math.round(H * 0.6);
  return {
    W, H, out, capSize: 1.3,
    scenes: [
      { frames: finish, from: 2.6, to: 5.0 }, // the winner flying over the line (crosses at 4.77 s)
      { frames: finish, from: 8.95, to: 11.75 }, // the ceremony: the flash and the confetti (9.27 s)
      { video: c('gates'), from: 0, to: 2.6 },
      { video: c('loop'), from: 0, to: 2.6 },
      { video: c('mill'), from: 0, to: 2.6 },
      { video: c('line'), from: 0, to: 2.6 },
      { end: true, bg: path.join(CLIENT, 'public', 'tracks', 'lake-como-villa-run@2x.webp'), line: 'Download now', secs: 3.4 },
    ],
    captions: [
      ["It's here.", 'scene1+0.55', 'scene2+0.25', low],
      ['Marble Spins is live', 'scene2+0.45', 'scene3+2.25'],
      ['on iPhone and Android', 'scene4+0.2', 'scene5+2.4'],
    ],
    sound: [{ file: path.join(CLIENT, 'public', 'audio', 'ceremony.m4a'), at: 0, fadeIn: 0.05 }],
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [f, finish, clips, out] = process.argv.slice(2);
  console.log(JSON.stringify(await compose(spec(f, finish, clips, out))));
}
