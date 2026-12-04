import { describe, expect, it } from 'vitest';
import { SIDE, createSideDirector, createSidePace, happenings, ordinal } from '../src/three/sideCams';

// Big-screen mode's side views (Moses, 4 Dec 2026): behind the leaders, where something happens, switching every
// 4–6 s, never all at once, never two on the same spot; fewer views when the screen can't keep up.

const ARC = 1000;
/** A frame with marbles at these metres (index order), speeds v, standings by metres. */
function frameAt(t, metres, v = metres.map(() => 10)) {
  const p = metres.map((m) => m / ARC);
  const s = metres.map((m, i) => [m, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  return { t, p, v, s };
}
/** A race: 20 marbles strung out over 300 m behind a leader, each moving at its own pace. */
function race(t) {
  return frameAt(t, Array.from({ length: 20 }, (_, i) => Math.min(990, 400 + (t / 1000) * (12 - i * 0.15) - i * (i % 3 === 0 ? 4 : 15))));
}

describe('side views: what is happening', () => {
  it('leaves out the leaders (the big picture) and marbles already home', () => {
    const f = frameAt(10000, [500, 495, 400, 398, 396, 1000]);
    const h = happenings(f, ARC);
    expect(h.map((x) => x.index).sort()).toEqual([2, 3, 4]);
  });

  it('finds a pack (best seen from its back marble), an overtake and a pile-up', () => {
    const f = frameAt(10000, [600, 400, 398, 396, 394, 300]);
    const pack = happenings(f, ARC);
    expect(pack[0].reason).toBe('pack');
    expect(pack[0].index).toBe(4); // (the back of the pack: the camera behind it sees the others)
    const over = happenings(f, ARC, { place: { 5: 7, 1: 2 } });
    expect(over.find((x) => x.index === 5).reason).toBe('overtake');
    expect(happenings(f, ARC, { v: [10, 10, 12, 12, 12, 10] }).every((x) => x.reason !== 'pileUp')).toBe(true); // (no one slowed)
    const slowed = { ...f, v: [10, 10, 3, 12, 12, 10] };
    const hit = happenings(slowed, ARC, { v: [10, 10, 12, 12, 12, 10] });
    expect(hit[0]).toMatchObject({ index: 2, reason: 'pileUp' });
  });

  it('a drop ahead counts', () => {
    const f = frameAt(10000, [600, 300, 100]);
    const h = happenings(f, ARC, {}, (m) => (m > 290 && m < 330 ? -0.4 : 0));
    expect(h.find((x) => x.index === 1).reason).toBe('drop');
  });

  it('labels with the place', () => {
    expect(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd'].join()).toBe([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal).join());
  });
});

describe('side views: the director', () => {
  const run = (count, ms = 60000) => {
    let seed = 7;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const d = createSideDirector({ rng });
    const log = [];
    for (let t = 0; t <= ms; t += 50) {
      const f = race(t);
      const slots = d.step(f, { arc: ARC, count });
      log.push({ t, f, slots: slots.map((s) => ({ index: s.index, cut: s.cut, label: s.label })) });
    }
    return log;
  };

  it('three views, each on a different marble behind the leaders, never on the same spot', () => {
    const log = run(3);
    for (const { f, slots, t } of log) {
      if (t < 300) continue;
      const on = slots.filter((s) => s.index !== null);
      expect(on.length, `t=${t}`).toBe(3);
      expect(new Set(on.map((s) => s.index)).size).toBe(3);
      const lead = Math.max(...f.p.filter((p) => p < 1)) * ARC;
      for (const s of on) expect(lead - f.p[s.index] * ARC).toBeGreaterThanOrEqual(SIDE.leadZone);
      // (Never the same spot: once settled, at least apart/2, the point at which a view must move.)
      const m = on.map((s) => f.p[s.index] * ARC).sort((a, b) => a - b);
      if (t > 3000) for (let k = 1; k < m.length; k += 1) expect(m[k] - m[k - 1], `t=${t}`).toBeGreaterThanOrEqual(SIDE.apart / 2 - 2);
    }
  });

  it('switches every 4–6 s, one view at a time, never two cuts within the gap', () => {
    const log = run(3);
    const cuts = [];
    log.forEach(({ t, slots }) => slots.forEach((s, k) => { if (s.cut && t > 300) cuts.push({ t, k }); }));
    expect(cuts.length).toBeGreaterThan(15); // (60 s, three views)
    for (let i = 1; i < cuts.length; i += 1) expect(cuts[i].t - cuts[i - 1].t).toBeGreaterThanOrEqual(300); // (a view that must move: 0.3 s after another's cut; one due: SIDE.gap)
    // Each view's holds: none shorter than 4 s unless it had to move (its marble caught the leaders or reached another view).
    const byView = [0, 1, 2].map((k) => cuts.filter((c) => c.k === k).map((c) => c.t));
    for (const ts of byView) {
      const holds = ts.slice(1).map((t, i) => t - ts[i]);
      expect(holds.filter((h) => h >= SIDE.hold[0] - 50 && h <= SIDE.hold[1] + SIDE.gap * 3).length / holds.length).toBeGreaterThan(0.6);
    }
    // Never all three at the same moment.
    for (const { slots, t } of log) if (t > 0) expect(slots.filter((s) => s.cut).length).toBeLessThanOrEqual(1); // (all fill together at GO)
  });

  it('follows the screen: fewer views on request, and labels name the reason and place', () => {
    const log = run(2, 10000);
    expect(log.at(-1).slots.length).toBe(2);
    expect(log.at(-1).slots[0].label).toMatch(/· \d+(st|nd|rd|th)$/);
  });
});

describe('side views: keeping up', () => {
  it('drops a view after 2 s under 45 fps, down to one, and never comes back up', () => {
    const pace = createSidePace();
    let t = 0;
    const run = (fps, ms) => { for (const end = t + ms; t < end; t += 250) pace.step(t, fps); return pace.count; };
    expect(run(60, 1000)).toBe(3);
    expect(run(40, 4500)).toBe(2);
    expect(run(40, 4500)).toBe(1);
    expect(run(40, 5000)).toBe(1);
    expect(run(60, 20000)).toBe(1);
  });

  it('tries a fourth view only on a screen at its full rate, and keeps it only if it still keeps up', () => {
    const good = createSidePace();
    let t = 0;
    for (; t < 10000; t += 250) good.step(t, 60);
    expect(good.count).toBe(4);
    for (; t < 30000; t += 250) good.step(t, 58);
    expect(good.count).toBe(4);

    const tight = createSidePace();
    t = 0;
    for (; t < 10000; t += 250) tight.step(t, 60);
    expect(tight.count).toBe(4);
    for (; t < 14000; t += 250) tight.step(t, 48);
    expect(tight.count).toBe(3);
    for (; t < 40000; t += 250) tight.step(t, 60);
    expect(tight.count).toBe(3); // (tried once)
  });

  it('a 30 Hz screen is not a slow one', () => {
    const pace = createSidePace({ refresh: 30 });
    for (let t = 0; t < 20000; t += 250) pace.step(t, 30);
    expect(pace.count).toBeGreaterThanOrEqual(3); // (never dropped for running at the screen's own rate)
  });
});
