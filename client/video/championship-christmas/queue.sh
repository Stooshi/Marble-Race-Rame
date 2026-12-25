#!/bin/bash
# The second championship's renders, one after another (Moses, 11 Dec 2026): for each race n in order, once its race
# file dev/.tracks/<racePrefix>-<n>-<slug>.json exists, the track intro (fly.mp4), the race in landscape (race.mp4) and the
# race standing up for its reel (reels/r<n>/race.mp4). A part already rendered is skipped, so the queue can be run
# again after a stop.
#   video/championship-christmas/queue.sh <out dir> [first n] [last n]
set -u
cd "$(dirname "$0")/../.."
OUT=$1
FIRST=${2:-1}
LAST=${3:-10}
export VIDEO_FPS=60 CHAMP_DIR=championship-christmas
for n in $(seq "$FIRST" "$LAST"); do
  slug=$(node -e "console.log(require('./video/championship-christmas/champ.json').races.find((r) => r.n === $n).slug)")
  tune=$(node -e "console.log(require('./video/championship-christmas/champ.json').races.find((r) => r.n === $n).tune)")
  race="$(node -e "console.log(require('./video/championship-christmas/champ.json').racePrefix)")-$n-$slug"
  until [ -f "dev/.tracks/$race.json" ]; do sleep 30; done
  ep="$OUT/ep$(printf %02d "$n")"
  mkdir -p "$ep" "$OUT/reels/r$n"
  if [ ! -f "$ep/fly.mp4" ]; then
    echo "[queue] race $n $slug: the track intro"
    node video/record.mjs "$slug" "$race" --kind champFly --champ "$n" --tune 7 --out "$ep/fly.mp4" > "$ep/fly.log" 2>&1 || { echo "[queue] race $n: fly failed"; tail -5 "$ep/fly.log"; }
  fi
  if [ ! -f "$ep/race.mp4" ]; then
    echo "[queue] race $n $slug: the race, landscape (tune $tune)"
    node video/record.mjs "$slug" "$race" --kind champLive --champ "$n" --tune "$tune" --out "$ep/race.mp4" > "$ep/race.log" 2>&1 || { echo "[queue] race $n: race failed"; tail -5 "$ep/race.log"; }
    grep "crowd:" "$ep/race.log"
  fi
  if [ ! -f "$OUT/reels/r$n/race.mp4" ]; then
    echo "[queue] race $n $slug: the race, vertical"
    node video/record.mjs "$slug" "$race" --kind champLive --champ "$n" --tune "$tune" --format tall --reel --out "$OUT/reels/r$n/race.mp4" > "$OUT/reels/r$n/race.log" 2>&1 || { echo "[queue] race $n: tall failed"; tail -5 "$OUT/reels/r$n/race.log"; }
    grep "crowd:" "$OUT/reels/r$n/race.log"
  fi
  echo "[queue] race $n done $(date +%H:%M)"
done
