// Launch video 4, "We're live" (Moses, 3 Dec 2026): 15–20 s, vertical 1080×1920 and landscape 1920×1080.
// It opens on a marble flying over the finish line and the game's own ceremony: the "You win!" flash and confetti, in
// the app's own race viewer (a friend room on the local copy, Track and Field, won by 0.033 s, from the winner's seat;
// room/capture.cjs, race seconds 51–66). Then quick cuts at real speed of championship races rendered clean
// (VIDEO_LAUNCH=clean: nothing names a track): the gates opening on the pack and the chute full of marbles dropping
// toward the falls (Rivers, race 4), the chute dropping with the pack still together and the line, won by 0.012 s
// (Blocks, race 7). Big text, one line at a time; the ceremony song; the end card with "Download now" and the
// official badges.
//   node video/launch/v4.mjs <tall|wide> <finish frames dir> <clips dir> <out.mp4>
// The clips: <clips dir>/{gates,chute,falls,line}-<tall|wide>.mp4, rendered as in v1.mjs:
export const CLIPS = [
  { clip: 'gates', slug: 'iguazu-devils-throat', race: 'champ-4-iguazu', n: 4, tune: 4, from: 5.0, to: 7.6 },
  { clip: 'chute', slug: 'niagara-cube-falls', race: 'champ-7-niagara', n: 7, tune: 13, from: 24.2, to: 26.8 },
  { clip: 'falls', slug: 'iguazu-devils-throat', race: 'champ-4-iguazu', n: 4, tune: 4, from: 35.2, to: 37.8 },
  { clip: 'line', slug: 'niagara-cube-falls', race: 'champ-7-niagara', n: 7, tune: 13, from: 56.4, to: 59.4 },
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
      { frames: finish, from: 3.8, to: 6.2 }, // the winner flying over the line (crosses at 5.63 s)
      { frames: finish, from: 7.7, to: 10.5 }, // the ceremony: the flash and the confetti (8.1 s)
      { video: c('gates'), from: 0, to: 2.6 },
      { video: c('chute'), from: 0, to: 2.6 },
      { video: c('falls'), from: 0, to: 2.6 },
      { video: c('line'), from: 0, to: 3.0 },
      { end: true, bg: path.join(CLIENT, 'public', 'tracks', 'niagara-cube-falls@2x.webp'), line: 'Download now', secs: 3.4 },
    ],
    captions: [
      ["It's here.", 'scene1+0.55', 'scene2+0.25', low],
      ['Marble Spins is live', 'scene2+0.45', 'scene3+2.25'],
      ['on iPhone and Android', 'scene4+0.2', 'scene5+2.6'],
    ],
    sound: [{ file: path.join(CLIENT, 'public', 'audio', 'ceremony.m4a'), at: 0, fadeIn: 0.05 }],
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [f, finish, clips, out] = process.argv.slice(2);
  console.log(JSON.stringify(await compose(spec(f, finish, clips, out))));
}
