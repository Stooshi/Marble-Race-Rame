import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LIVE_DRIFT, liveOffset } from '../src/hooks/useRaceStream';
import { clockSample } from '../src/site/tv/TvPage';

// The TV page in step with the phones (Moses, 5 Dec 2026: on a family test the TV was far behind the phones). The TV
// joined the race only once its 3D view was ready, held back as far as it was late (up to 12 s), and caught up at
// 0.35 s a second; and its clock followed the frames as they reached it, so a busy TV drifted later still.

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

describe('the TV page stays in step with the phones', () => {
  it('its clock follows the frames that came soonest, so a busy screen handling frames late does not drift behind', () => {
    // Frames every 50 ms of race time; the screen gets to them 30 ms after they were sent, then (busy) 900 ms late.
    let off = null;
    let at = null;
    for (let k = 0; k < 40; k += 1) {
      const t = k * 50;
      const now = 10000 + t + (k < 10 ? 30 : 900);
      off = liveOffset(off, t, now, at);
      at = now;
    }
    // Still about where the race really is (the soonest frames' 30 ms), not 900 ms behind; settling back only slowly.
    expect(-10000 - off).toBeLessThan(30 + 2);
    expect(LIVE_DRIFT).toBeLessThanOrEqual(1); // (ms a second)
    // (A first frame sets it; an earlier one moves it forward at once.)
    expect(liveOffset(null, 500, 1000, null)).toBe(-500);
    expect(liveOffset(-500, 1000, 1200, 1000)).toBe(-200);
  });

  it('never held back: the TV joins the race where it is, its stream is live', () => {
    const stream = src('src/hooks/useRaceStream.js');
    expect(stream).toContain('const base = liveRef.current ? 0 : Math.max(0, Math.min(holdCap(stay), ms || 0));');
    const viewer = src('src/components/LiveRaceViewer3D.jsx');
    expect(viewer).toContain('const lag = flying || broadcast ? 0 : holdFor(go, COUNTDOWN_MS);');
    expect(viewer).toContain('const lag = broadcast ? 0 : holdFor(go, countdownMs);');
    expect(viewer).toContain('sceneRef.current?.setBroadcast?.(broadcast)');
    expect(src('src/site/tv/TvPage.jsx')).toContain("useRaceStream(raceId, { live: true, skew })");
  });

  it('a slow TV draws less rather than lag: lower resolution, then no scenery under 30 frames a second', () => {
    const scene = src('src/three/TrackScene.js');
    expect(scene).toContain('const BROADCAST_SCENERY_OFF_MS = 1000 / 30;');
    expect(scene).toContain('if ((this.lite || this.broadcast) && this.sceneryOn && this.pace >= off');
    expect(scene).toContain('if (on) this.minPixelRatio = Math.min(this.minPixelRatio ?? 1, PHONE_MIN_PIXEL_RATIO);');
  });

  it('the server\'s clock from the quickest room fetch (a TV\'s own clock can be seconds off)', () => {
    let best = null;
    // The TV's clock 3 s slow: the server says 13,000 when the TV's clock says 10,000 in the middle of the round trip.
    best = clockSample(best, new Date(13100).toISOString(), 10000, 10200); // (200 ms round trip)
    expect(best).toEqual({ skew: 3000, rtt: 200 });
    best = clockSample(best, new Date(23020).toISOString(), 20000, 20040); // (40 ms: kept, more accurate)
    expect(best).toEqual({ skew: 3000, rtt: 40 });
    expect(clockSample(best, new Date(40000).toISOString(), 30000, 31000)).toBe(best); // (slower: ignored)
    expect(clockSample(best, 'not a time', 1, 2)).toBe(best);
  });

  it('?fps=1 shows how far the TV is behind the race', () => {
    const page = src('src/site/tv/TvPage.jsx');
    expect(page).toContain('{FPS_PARAM && meta && <LiveDelay info={stream.liveInfo} />}');
    expect(page).toContain('Behind the race: {s(v.behind)}');
  });
});
