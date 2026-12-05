// The start show (Moses, 26 Oct 2026): the track card while everything loads, a flyover of about three
// seconds (tap to skip), the camera at the gate with "Your gate", a big 3-2-1 with its beeps, then GO.
// Looks only: the race is untouched (the view is held back, never played faster to catch up).
import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { FLYOVER_CLEAR_M, FLYOVER_MS, flyoverHighlight, flyoverPath, flyoverTop } from '../src/three/flyover';
import { FlyoverTitle, GateMoment, TrackCard } from '../src/components/StartShow';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// A winding track 1.2 km long, falling 120 m, with a tall landmark beside its middle.
function testTrack() {
  const samples = [];
  const n = 240;
  for (let i = 0; i <= n; i += 1) {
    const p = i / n;
    const pos = new Vector3(Math.sin(p * 9) * 80, 120 - p * 120, p * 1150);
    const ahead = new Vector3(Math.sin((p + 1 / n) * 9) * 80, 120 - (p + 1 / n) * 120, (p + 1 / n) * 1150);
    const tangent = ahead.clone().sub(pos).normalize();
    samples.push({ pos, tangent, side: new Vector3(tangent.z, 0, -tangent.x).normalize() });
  }
  return { samples, segments: n };
}

describe('the flyover', () => {
  const centerline = testTrack();
  const tower = { min: new Vector3(40, 0, 560), max: new Vector3(120, 230, 640) };
  const topAt = (x, z) => {
    let top = 120 - (z / 1150) * 120 + 22; // (the land under the track, with its trees)
    if (x >= tower.min.x && x <= tower.max.x && z >= tower.min.z && z <= tower.max.z) top = Math.max(top, tower.max.y);
    return top;
  };
  const end = { camera: new Vector3(0, 135, -14), target: new Vector3(0, 120, 2) };
  const path = flyoverPath(centerline, topAt, { highlight: { name: 'The middle', from: 0.45, to: 0.55 }, end });
  const poses = [];
  for (let k = 0; k <= (FLYOVER_MS * 30) / 1000; k += 1) { const ms = (k * 1000) / 30; poses.push({ ms, camera: path.poseAt(ms).camera.clone(), target: path.poseAt(ms).target.clone() }); }
  const look = (p) => p.target.clone().sub(p.camera).normalize();

  it('4 s: first the overview from the side, all but still, for at least 1.6 s, looking at the whole track', () => {
    expect(FLYOVER_MS).toBe(4000);
    expect(path.plan.holdMs).toBeGreaterThanOrEqual(1600);
    const first = poses[0];
    const held = path.poseAt(path.plan.holdMs).camera;
    const far = first.camera.distanceTo(first.target);
    expect(far).toBeGreaterThan(500);
    expect(held.distanceTo(first.camera)).toBeLessThan(far * 0.06);
  });
  it('then one slow move in to the highlight; then either the glide to the gate pose or the countdown takes over', () => {
    const inAt = path.poseAt(path.plan.holdMs + path.plan.inMs);
    const h = centerline.samples[120].pos;
    expect(inAt.camera.distanceTo(h)).toBeLessThan(poses[0].camera.distanceTo(h) * 0.8);
    expect(look(inAt).angleTo(h.clone().sub(inAt.camera).normalize())).toBeLessThan(0.35);
    expect(path.highlight.name).toBe('The middle');
    const last = path.poseAt(FLYOVER_MS);
    if (!path.cut) expect(last.camera.distanceTo(end.camera)).toBeLessThan(0.01);
    else expect(last.camera.distanceTo(inAt.camera)).toBeLessThan(1);
  });
  it('slow: the picture never changes fast (the camera moves at most 3.5% of its distance to what it looks at per frame)', () => {
    const fast = poses.slice(1).map((p, i) => [Math.round(p.ms), p.camera.distanceTo(poses[i].camera) / p.camera.distanceTo(p.target)]).filter(([, r]) => r > 0.035);
    expect(fast).toEqual([]);
  });
  it(`never lower than ${FLYOVER_CLEAR_M} m over anything below it (the tall landmark too), but at the gate`, () => {
    for (const { ms, camera } of poses.slice(0, -12)) expect(camera.y - topAt(camera.x, camera.z), `${ms} ms`).toBeGreaterThan(FLYOVER_CLEAR_M - 2);
  });
  it('smooth: starts and ends at rest, no jolts, the view turning smoothly, never rolling', () => {
    const v = poses.slice(1).map((p, i) => p.camera.clone().sub(poses[i].camera));
    const top = Math.max(...v.map((x) => x.length()));
    expect(v[0].length()).toBeLessThan(top * 0.1);
    expect(v[v.length - 1].length()).toBeLessThan(top * 0.15);
    const jolts = v.slice(1).map((x, i) => [Math.round(poses[i + 1].ms), +(x.clone().sub(v[i]).length() / top).toFixed(2)]).filter(([, j]) => j >= 0.2); expect(jolts).toEqual([]);
    const turns = poses.slice(1).map((p, i) => look(p).angleTo(look(poses[i])));
    for (let i = 1; i < turns.length; i += 1) expect(Math.abs(turns[i] - turns[i - 1]), `${poses[i].ms} ms`).toBeLessThan(0.06);
  });
  it('phones: the smallest details left out of the wide view, fading back as it moves in, all back before the gate', () => {
    const t2 = path.plan.holdMs + path.plan.inMs;
    for (let ms = 0; ms <= path.plan.holdMs; ms += 100) expect(path.detailAt(ms), `${ms} ms`).toBe(0);
    expect(path.detailAt(t2)).toBe(1);
    // (A glide: all back before the gate. A cut: the countdown's camera takes over with them all.)
    if (!path.cut) expect(path.detailAt(t2 - 1)).toBeGreaterThan(0.99);
    expect(path.detailAt(FLYOVER_MS)).toBe(1);
    // (Never back out once in: no flicker; and a fade, not a jump.)
    const k = poses.map((p) => path.detailAt(p.ms));
    for (let i = 1; i < k.length; i += 1) expect(k[i], `${poses[i].ms} ms`).toBeGreaterThanOrEqual(k[i - 1]);
    // (They may come back once the camera is in to half its first distance.)
    expect(k.some((x) => x > 0)).toBe(true);
    expect(Math.max(0, ...k.slice(1, -1).map((x, i) => x - k[i]))).toBeLessThan(0.3); // (a fade, never a jump, but at the hand-over)
    // Every frame of the race's own camera has them all, and the computer's flyover too (only phones leave them out).
    const scene = src('src/three/TrackScene.js');
    expect(scene).toContain('this.setFlyoverDetail(this.lite ? this.flyoverDetailAt(path, ms) : 1);');
    expect(scene).toMatch(/updateRace\(frame[^)]*\) \{\n {4}this\.setFlyoverDetail\(1\);/);
    expect(scene).toContain('[this.features?.group, this.billboards?.group, this.gate?.group, this.marbles?.group, ...this.flyFigures.figures]');
  });
  it('a flight that gets in close: the details fade back over about half a second before the hand-over', () => {
    const close = flyoverPath(centerline, topAt, { highlight: { name: 'A spot', from: 0.5, to: 0.505 } });
    const k = [];
    for (let ms = 0; ms < FLYOVER_MS; ms += 1000 / 30) k.push(close.detailAt(ms));
    const fading = k.filter((x) => x > 0.02 && x < 0.98).length;
    expect(fading).toBeGreaterThan(8); // (about 450 ms at 30 frames a second)
    expect(Math.max(...k.slice(1).map((x, i) => x - k[i]))).toBeLessThan(0.15);
  });
  it('on a phone they come back only while the frame stays within 35 draw calls, then fade in, never back out', async () => {
    const { TrackScene } = await import('../src/three/TrackScene');
    const scene = Object.create(TrackScene.prototype);
    let calls = 50;
    scene.flyoverCallsWithDetail = () => calls;
    const fake = { cut: true, durationMs: 4000, detailAt: (ms) => (ms >= 2000 ? 1 : 0) };
    const at = (ms) => scene.flyoverDetailAt(fake, ms);
    expect(at(0)).toBe(0);
    expect(at(2100)).toBe(0); // (allowed by the flight, but 50 calls with them: they stay out)
    calls = 30;
    expect(at(2200)).toBe(0); // (the fade begins here)
    const half = at(2425);
    expect(half).toBeGreaterThan(0.3);
    calls = 50;
    expect(at(2500)).toBeGreaterThan(half); // (never back out once fading in)
    expect(at(2700)).toBe(1);
    expect(at(0)).toBe(0); // (a new flight starts afresh)
    expect(at(4000)).toBe(1); // (the hand-over: the countdown's camera has them all)
  });
  it('leaving out and fading back: the groups hidden, then see-through copies, then the very same materials again', async () => {
    const { Group, Mesh, MeshLambertMaterial, BoxGeometry } = await import('three');
    const { TrackScene } = await import('../src/three/TrackScene');
    const scene = Object.create(TrackScene.prototype);
    const mat = new MeshLambertMaterial();
    const make = () => { const g = new Group(); g.add(new Mesh(new BoxGeometry(), mat)); return g; };
    Object.assign(scene, { features: { group: make() }, billboards: { group: make() }, gate: { group: make() }, marbles: { group: make() } });
    scene.billboards.group.visible = false; // (hidden for its own reasons: stays hidden)
    const mesh = scene.features.group.children[0];
    scene.setFlyoverDetail(0);
    expect(scene.features.group.visible).toBe(false);
    expect(scene.marbles.group.visible).toBe(false);
    scene.setFlyoverDetail(0.5);
    expect(scene.features.group.visible).toBe(true);
    expect(mesh.material).not.toBe(mat);
    expect(mesh.material.transparent).toBe(true);
    expect(mesh.material.opacity).toBeCloseTo(0.5);
    expect(mat.transparent).toBe(false); // (the shared material itself untouched)
    scene.setFlyoverDetail(1);
    expect(mesh.material).toBe(mat);
    expect(scene.features.group.visible).toBe(true);
    expect(scene.billboards.group.visible).toBe(false);
  });
  it('the highlight is the track kit\'s signature section', () => {
    const track = { physics: { kit: { signature: 'The chain bridge slalom', sections: [{ name: 'Along the embankment', from: 0.09, to: 0.16 }, { name: 'The chain bridge slalom', from: 0.2, to: 0.26 }] } } };
    expect(flyoverHighlight(track)).toEqual({ name: 'The chain bridge slalom', from: 0.2, to: 0.26 });
    expect(flyoverHighlight({ physics: {} })).toBe(null);
  });
  it('the height over the drawn scenery: the highest vertex near the spot, anything drawn (a tower too)', async () => {
    const { BoxGeometry, Group, Mesh } = await import('three');
    const g = new Group();
    const tower = new Mesh(new BoxGeometry(20, 160, 20));
    tower.position.set(100, 80, 100);
    g.add(tower);
    const top = flyoverTop({ groups: [g], trackBelow: () => 15 });
    expect(top(100, 100)).toBeCloseTo(160);
    expect(top(400, 400)).toBe(15);
  });
});

describe('the show on screen', () => {
  it('the track card: picture, name and series while loading', () => {
    const html = renderToString(<TrackCard track={{ slug: 'danube-night-run', name: 'Danube Night Run', difficulty: 'hard' }} />);
    expect(html).toContain('Danube Night Run');
    expect(html).toContain('Rivers');
    expect(html).toContain('Loading…');
  });
  it('the flyover: the name, the series and "Tap to skip" (the whole picture skips)', () => {
    const html = renderToString(<FlyoverTitle track={{ slug: 'danube-night-run', name: 'Danube Night Run' }} onSkip={() => {}} />);
    expect(html).toContain('aria-label="Skip the flyover"');
    expect(html).toContain('Tap to skip');
  });
  it('at the gate: "Your gate" big (nothing for a viewer without a marble)', () => {
    expect(renderToString(<GateMoment gate={7} />)).toContain('7');
    expect(renderToString(<GateMoment gate={null} />)).toBe('');
  });
  it('the timing: flyover 3.5 s, then the 5 s countdown: "Your gate" for 2 s, a big 3-2-1, GO for 1 s; never caught up', () => {
    const viewer = src('src/components/LiveRaceViewer3D.jsx');
    expect(viewer).toContain('const FLYOVER_SHOW_MS = 4000;');
    // (Its switch: on with the helicopter overview, 26 Oct 2026.)
    expect(viewer).toContain('export const FLYOVER_ON = true;');
    expect(viewer).toContain('const flight = still || !FLYOVER_ON ? 0 : FLYOVER_SHOW_MS;');
    expect(viewer).toContain('const COUNT_FROM_MS = 3000;');
    expect(viewer).toContain('const GO_SHOWN_MS = 1000;');
    expect(viewer).toContain('holdBack?.(lag, go, { stay: true });');
    // (Standings only from GO; the camera buttons and the corner view only once the race is on.)
    expect(viewer).toContain("hidden={broadcast || phase !== 'race'}"); // (Big-screen mode: no camera buttons on a TV)
    expect(viewer).toContain("visible={inset !== null && phase === 'race'}");
    expect(src('src/hooks/useRaceStream.js')).toContain('decayFrom: stay ? Infinity');
  });
  it('rooms and Quick race: the flyover over the extra countdown, by the race clock (in sync), no hold, a local skip', () => {
    const viewer = src('src/components/LiveRaceViewer3D.jsx');
    expect(viewer).toContain('const roomShow = !intro && countdownMs > COUNTDOWN_MS;');
    expect(viewer).toContain('const ms = f.t + countdownMs;');
    // (The TV page, broadcast, since 5 Dec 2026: never held back.)
    expect(viewer).toContain('const lag = flying || broadcast ? 0 : holdFor(go, COUNTDOWN_MS);');
    expect(viewer).toContain("if (fly.room) { setPhase('race'); return; }");
    expect(src('src/pages/Race.jsx')).toContain('countdownMs={meta?.countdownMs ?? race?.countdown_ms ?? 5000}');
  });
  it('the room page builds the scene during the wait; the race page takes it over; Start now alone in Quick race', () => {
    const room = src('src/site/pages/RoomPage.jsx');
    expect(room).toContain('preloadScene({');
    expect(room).toContain("quick && open && waiting && me?.inRace && view.players.length === 1");
    expect(room).toContain('api.roomStartNow(code)');
    expect(src('src/hooks/useTrackScene.js')).toContain('takeScene(adoptFor)');
  });
});

describe('the scene pool', () => {
  it('hands over only the scene built for that race, once', async () => {
    const { takeScene, pooledRace } = await import('../src/three/scenePool');
    expect(pooledRace()).toBe(null);
    expect(takeScene('r1')).toBe(null);
  });
});
