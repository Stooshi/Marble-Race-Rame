#!/bin/bash
# The third championship's episodes and reels (Moses, 18 Dec 2026; built from the second's), each as soon as its race is rendered (queue.sh):
# the episode with its end card (to publish), the same without (for the stitched video), and the vertical reel; then,
# once all ten are made, the full video with its chapters. Cards: cards.mjs, already made in <out>/epNN/cards.
#   video/championship-christmas/assemble.sh <out dir>
set -u
cd "$(dirname "$0")/../.."
OUT=$1
export CHAMP_DIR=championship-christmas
PREFIX=$(node -e "console.log(require('./video/championship-christmas/champ.json').filePrefix)")
mkdir -p "$OUT/episodes"
for n in $(seq 1 10); do
  slug=$(node -e "console.log(require('./video/championship-christmas/champ.json').races.find((r) => r.n === $n).slug)")
  ep="$OUT/ep$(printf %02d "$n")"
  name="$PREFIX-Ep$(printf %02d "$n")-$slug"
  until [ -f "$ep/race.mp4" ] && [ -f "$OUT/reels/r$n/race.mp4" ]; do sleep 30; done
  if [ ! -f "$OUT/episodes/$name.mp4" ]; then
    nice -n 15 node video/championship-christmas/episode.mjs "$ep" "$n" --out "$OUT/episodes/$name.mp4" 2>&1 | tail -1
    nice -n 15 node video/championship-christmas/episode.mjs "$ep" "$n" --no-end --out "$OUT/episodes/$name-noend.mp4" 2>&1 | tail -1
  fi
  if ! ls "$OUT/reels/$PREFIX-Reel$(printf %02d "$n")-"*.mp4 > /dev/null 2>&1; then
    nice -n 15 node video/championship-christmas/reels.mjs "$OUT/reels" --only "$n" --marbles "$OUT/marbles" 2>&1 | tail -1
  fi
  # The checks for each episode (Moses, 19 Dec 2026): its 4 stills, and the speed check against the game itself: the race
  # played by the game's own replay player at 1x in real time (video/speedcheck), next to the episode's own clock check.
  if [ ! -f "$OUT/checks/ep$(printf %02d "$n")-game.json" ]; then
    mkdir -p "$OUT/stills" "$OUT/checks/game$n"
    node video/championship-christmas/stills.mjs "$OUT/episodes/$name.mp4" "$OUT/stills" "$ep/race.mp4" > "$OUT/checks/ep$(printf %02d "$n")-stills.json" 2>&1
    race=$(node -e "console.log(require('./video/championship-christmas/champ.json').racePrefix)")-$n-$slug
    win=$(node -e "console.log(require('./dev/.tracks/$race.json').results[0].finishTimeMs)")
    timeout 600 node video/speedcheck/run.mjs "$OUT/checks/game$n" "$slug" "$race" > /dev/null 2>&1
    node video/speedcheck/report.mjs "$OUT/checks/game$n" "$win" > "$OUT/checks/ep$(printf %02d "$n")-game.json" 2>&1
  fi
  echo "[assemble] episode $n done $(date +%H:%M)"
done
echo "[assemble] all done $(date +%H:%M)"
