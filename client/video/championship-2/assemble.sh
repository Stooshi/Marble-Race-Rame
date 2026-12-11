#!/bin/bash
# The second championship's episodes and reels (Moses, 11 Dec 2026), each as soon as its race is rendered (queue.sh):
# the episode with its end card (to publish), the same without (for the stitched video), and the vertical reel; then,
# once all ten are made, the full video with its chapters. Cards: cards.mjs, already made in <out>/epNN/cards.
#   video/championship-2/assemble.sh <out dir>
set -u
cd "$(dirname "$0")/../.."
OUT=$1
export CHAMP_DIR=championship-2
PREFIX=$(node -e "console.log(require('./video/championship-2/champ.json').filePrefix)")
mkdir -p "$OUT/episodes"
for n in $(seq 1 10); do
  slug=$(node -e "console.log(require('./video/championship-2/champ.json').races.find((r) => r.n === $n).slug)")
  ep="$OUT/ep$(printf %02d "$n")"
  name="$PREFIX-Ep$(printf %02d "$n")-$slug"
  until [ -f "$ep/race.mp4" ] && [ -f "$OUT/reels/r$n/race.mp4" ]; do sleep 30; done
  if [ ! -f "$OUT/episodes/$name.mp4" ]; then
    nice -n 15 node video/championship-2/episode.mjs "$ep" "$n" --out "$OUT/episodes/$name.mp4" 2>&1 | tail -1
    nice -n 15 node video/championship-2/episode.mjs "$ep" "$n" --no-end --out "$OUT/episodes/$name-noend.mp4" 2>&1 | tail -1
  fi
  if ! ls "$OUT/reels/$PREFIX-Reel$(printf %02d "$n")-"*.mp4 > /dev/null 2>&1; then
    nice -n 15 node video/championship-2/reels.mjs "$OUT/reels" --only "$n" --marbles "$OUT/marbles" 2>&1 | tail -1
  fi
  echo "[assemble] episode $n done $(date +%H:%M)"
done
nice -n 15 node video/championship-2/stitch.mjs "$OUT/episodes" --end "$OUT/ep10/cards/end.png" --out "$OUT/$PREFIX-Full.mp4" 2>&1 | tail -12
echo "[assemble] all done $(date +%H:%M)"
