// Launch video 1 (Moses, 2 Dec 2026; re-cut 3 Dec on the 13 tracks): 15–20 s, the fastest, busiest moments of four
// tracks from the list (client/video/DAILY-ORDER.md, "The 13 tracks"), vertical 1080×1920 and landscape 1920×1080.
// Each race picked with scripts/video-pick.js (packs through the curves, a close finish, the track's signature section).
// The start is rendered clean (VIDEO_LAUNCH=clean: no tower, clock, captions or timing board, so nothing names a track):
//   VIDEO_LAUNCH=clean VIDEO_FPS=30 node video/record.mjs <slug> <race> --kind champLive --tune 7
//     --format tall --reel --from <s> --to <s> --out <dir>/start-tall.mp4      (and --format wide, no --reel: -wide)
// the others with the speed montage's chase behind the busiest group (shot.mjs <slug> <race> <p> <dur> <format> <out>
// [lead] [chase]), all at real speed:
export const CLIPS = [
  { clip: 'start', slug: 'everest-icefall-run', seed: 1779010, record: { from: 2.5, to: 9.5 } }, // lined up, the gates, the pack down the icefall
  { clip: 'pack', slug: 'irrawaddy-balloon-dawn', seed: 1406817, shot: { p: 0.17, dur: 3 } }, // the pack among the balloons (the signature)
  { clip: 'drop', slug: 'stockholm-marble-grand-prix', seed: 9329652, shot: { p: 0.28, dur: 3, chase: { up: 6, back: 11, ahead: 10, fov: 60 } } }, // the Slussen drop (the signature), from higher so the camera never dips into the drop
  { clip: 'finish', slug: 'frostmere-marble-grand-prix', seed: 9263353, shot: { p: 0.96, dur: 3 } }, // into the line, won by 0.002 s
];
// Then: node video/launch/v1.mjs <clips dir> <out dir>
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compose } from './compose.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const AUDIO = path.resolve(here, '..', '..', 'public', 'audio');

export function spec(clips, outDir, f) {
  const tall = f === 'tall';
  const c = (n) => path.join(clips, `${n}-${f}.mp4`);
  return {
    W: tall ? 1080 : 1920, H: tall ? 1920 : 1080,
    out: path.join(outDir, tall ? 'launch-vertical-1080x1920.mp4' : 'launch-landscape-1920x1080.mp4'),
    scenes: [
      { video: c('start'), from: 0, to: 7, captions: [['Live marble races', 0.3, 3.3], ['<b>20 marbles.</b> Real physics.', 3.6, 6.8]] },
      { video: c('pack'), from: 0, to: 3, captions: [['Race your friends', 0.25, 2.8]] },
      { video: c('drop'), from: 0, to: 3 },
      { video: c('finish'), from: 0, to: 3 },
      // (The end card's background: the Irrawaddy pack, blurred; clean footage, so no overlays show through.)
      { end: true, bg: path.join(outDir, `bg-v1-${f}.jpg`), line: 'Now on iPhone and Android', secs: 3.2 },
    ],
    sound: [{ file: path.join(AUDIO, 'tune-7.m4a'), at: 0, fadeIn: 0.05 }], // (the intro song)
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [clips, outDir] = process.argv.slice(2);
  const { execFileSync } = await import('node:child_process');
  for (const f of ['tall', 'wide']) {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '1.5', '-i', path.join(clips, `pack-${f}.mp4`), '-frames:v', '1', path.join(outDir, `bg-v1-${f}.jpg`)]);
    console.log(JSON.stringify(await compose(spec(clips, outDir, f))));
  }
}
