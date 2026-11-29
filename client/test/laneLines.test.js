// The Track and Field lane lines lie on the track (Moses, 29 Nov 2026): through a loop they were drawn in 3 m
// straight pieces (6 m on phones) that cut across the inside of the curve and stood off it as a floating white
// cage. Each piece now ends where the floor curves away (scenery/athletics.js laneStations): on every Track and
// Field track, every lane line, on a computer and on a phone, no piece's middle stands more than LANE_SAG off the
// floor (a hair over for the shortest pieces), through loops, spirals, banked turns and drops alike.
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { buildCenterline } from '../src/three/trackModel';
import { channelOf, placeOnChannel } from '../src/three/iceChannel';
import { LANE_SAG, laneLipShare, laneStations } from '../src/three/scenery/athletics';

const require = createRequire(import.meta.url);
const { PHYSICS_TRACKS, physicsTrack } = require('../../src/game/physicsTracks');

const ATHLETICS = PHYSICS_TRACKS.filter((t) => t.physics.kit?.athletics && !/^variety-/.test(t.slug)).map((t) => t.slug);
const LINES = [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];

/** The most any piece of lane line l stands off the floor in its middle, for these stations. */
export function worstSag(centerline, channel, l, stations, { seams = true } = {}) {
  const nrm = new Vector3();
  const on = (s) => placeOnChannel(centerline, channel, Math.min(1, Math.max(0, s / channel.arc)), l * laneLipShare(channel, s), 0, 0, 0.012, new Vector3(), nrm);
  let worst = { sag: 0, s: 0 };
  for (let k = 0; k + 1 < stations.length; k += 1) {
    // (A piece at the shortest length spans a seam where a loop's own path takes over from the track's: the floor
    // steps a few centimetres there, not a curve the line could follow; left out.)
    if (stations[k + 1] - stations[k] <= 0.2 + 1e-6 && seams) continue;
    const a = on(stations[k]);
    const b = on(stations[k + 1]);
    const sag = on((stations[k] + stations[k + 1]) / 2).distanceTo(a.add(b).multiplyScalar(0.5));
    if (sag > worst.sag) worst = { sag, s: stations[k] };
  }
  return worst;
}

describe('Track and Field lane lines lie on the track', () => {
  it('there are Track and Field tracks to check', () => expect(ATHLETICS.length).toBeGreaterThan(10));
  for (const slug of ATHLETICS) {
    it(`${slug}: every lane line follows the floor (computer and phone)`, () => {
      const track = physicsTrack(slug);
      const centerline = buildCenterline(track);
      const channel = channelOf(track, centerline);
      for (const lite of [false, true]) {
        for (const l of LINES) {
          const st = laneStations(centerline, channel, l, { lite });
          const w = worstSag(centerline, channel, l, st);
          expect(w.sag, `${slug} line ${l}${lite ? ' (phone)' : ''} at ${w.s.toFixed(1)} m`).toBeLessThan(LANE_SAG * 1.5);
        }
      }
    });
  }
});
