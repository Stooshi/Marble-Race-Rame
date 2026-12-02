// Launch video 1 (Moses, 2 Dec 2026): 15–20 s, the fastest, busiest moments of four series, vertical 1080×1920 and
// landscape 1920×1080. The championship's races, rendered clean (VIDEO_LAUNCH=clean: no tower, clock, captions or
// timing board, so nothing names a track), only the seconds used, at real speed:
//   VIDEO_LAUNCH=clean VIDEO_FPS=30 node video/record.mjs <slug> <race> --kind champLive --champ <n> --tune <t>
//     --format tall --reel --from <s> --to <s> --out <dir>/<clip>-tall.mp4      (and --format wide, no --reel: -wide)
// The clips (video seconds of the race's plan; the gates open at 5 s):
export const CLIPS = [
  { clip: 'start', slug: 'phantom-peak', race: 'champ-6-phantom', n: 6, tune: 12, from: 2.5, to: 9.5 }, // Coasters: lined up, the gates, the plunge
  { clip: 'pack', slug: 'niagara-cube-falls', race: 'champ-7-niagara', n: 7, tune: 13, from: 9.5, to: 13 }, // Blocks: the pack close together
  { clip: 'overtake', slug: 'pudong-marble-grand-prix', race: 'champ-1-pudong', n: 1, tune: 11, from: 9.5, to: 12.5 }, // Grand Prix: an overtake for the lead
  { clip: 'finish', slug: 'taroko-marble-gorge', race: 'champ-2-taroko', n: 2, tune: 6, from: 57.4, to: 60.4 }, // Canyons: won by 0.006 s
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
      { video: c('pack'), from: 0, to: 3.5, captions: [['Race your friends', 0.25, 3.3]] },
      { video: c('overtake'), from: 0, to: 2 }, // (its last second goes dark behind a barrier)
      { video: c('finish'), from: 0, to: 3 },
      // (The end card's background: the Niagara pack, blurred; clean footage, so no overlays show through.)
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
