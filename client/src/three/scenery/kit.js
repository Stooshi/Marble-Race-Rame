/**
 * The shared scenery for every kit track, built from its track file
 * (physics.kit): the ground the channel is buried in (./kitGround.js), set
 * dressing for its landscape, people and animals standing beside the track
 * with small idle movements, landmarks, and lifts passing high overhead.
 * A new track needs no scenery code of its own, only what its file names.
 *
 * Moving things (idle movements, lift cabins) follow the race clock, so every
 * viewer and every replay sees the same: update(t) in group.userData.
 */
import { Box3,
  BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshLambertMaterial,
  DoubleSide, MeshBasicMaterial, Quaternion, Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildKitGround, biomeOf } from './kitGround';
import { FIGURE_COLORS, LANDMARKS, PEOPLE, acaciaTree, aspen, cabin, dressingFor, jacaranda, liftTower, palm, rivieraDressing, snowRock, vulture, winterBirch } from './kitProps';
import { buildGrandPrix } from './grandPrix';
import { buildCoaster } from './coaster';
import { buildPinball } from './pinball';
import { buildArcade } from './arcade';
import { condor } from './kitLandmarksCanyon';
import { canyonDressing } from './canyon';
import { RIVER_PALETTES, riverDressing, riverExtras } from './river';
import { buildPeakBackdrop, buildSeaOfClouds, buildSpindrift, peakDressing, pickKind } from './peak';
import { hotAirBalloons } from './kitLandmarksRiver';
import { RIVER_SPAN_KINDS, buildRiverSpans } from './riverSpans';
import { blockDressing } from './blocks';
import { buildBlockEffects } from './kitLandmarksBlock';
import { buildAthletics } from './athletics';
import { tvCameras } from '../tvMoments';
import { SPAN_KINDS, buildCanyonSpans } from './canyonSpans';
import { buildBattlements, buildCentrepieces, buildFunicular, buildHouses, buildLake, buildRaceNetting, tagsNear, turnAngle } from './kitPlaces';
import { hashString, mergeByArea, piece, seededRandom, smoothstep } from './parts';
import { COSTUMES, COSTUME_COLORS } from '../costumes';
import { FEATURE_COLORS } from '../trackFeatures';
import { bakeMovers } from '../movers';
import { boardPose } from '../billboards';
import { trackCorridor } from './clearCheck';

const UP = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const LIFT_HEIGHT = 18;  // metres above the track where a lift crosses it: well above the follow camera
const CABIN_SPEED = 4;   // metres per second along the cable
const DRESSING_AREA = 500; // metres: trees and rocks are merged in squares this size (one draw call each)
// What may be merged into the still scenery (nothing that moves, nothing see-through).
const STILL = new Set(['landmarks', 'lift towers', 'centrepiece', 'netting poles', 'funicular rails', 'houses', 'battlements', 'grandstands', 'canyon spans', 'river bridges']);

export function buildKitScenery(centerline, track, theme, { lite = false } = {}) {
  const kit = track.physics.kit;
  const biome = biomeOf(kit);
  const rand = seededRandom(hashString(`kit:${track.slug}`));
  const ground = buildKitGround(centerline, track, { lite });
  const { field, groundAt, rows } = ground;
  const { samples, segments } = centerline;
  const channel = ground.hug.channel;
  // The track's corridor: nothing placed here may reach into it (clearCheck.js checks the result).
  const corridor = trackCorridor(centerline, channel);
  const group = new Group();
  group.name = 'scenery:kit';
  group.add(ground.group);
  const solids = []; // { x, z, r } kept clear of trees
  // The billboards' spots (billboards.js stands them there): no tree or figure in front of one.
  const boardFeet = (kit.billboards ?? []).map((b) => boardPose(centerline, channel, b).foot);
  for (const f of boardFeet) solids.push({ x: f.x, z: f.z, r: 6 });
  // TV moments' trackside cameras: nothing planted where one stands (its view stays clear).
  for (const c of tvCameras(centerline, channel, kit)) solids.push({ x: c.pos.x, z: c.pos.z, r: 5 });
  // A coaster: its rails, supports, lift hill and station (./coaster.js), clear of trees.
  const coaster = kit.coaster ? buildCoaster(centerline, channel, kit, {
    lite, groundAt, flight: ground.flight, boards: (kit.billboards ?? []).map((b) => ({ ...boardPose(centerline, channel, b), mount: b.mount })),
  }) : null;
  if (coaster) {
    group.add(coaster.group);
    solids.push(...coaster.feet);
  }
  // A pinball table: the backglass and display, inserts, the apron's flippers and drain, the cabinet (./pinball.js).
  const pinball = kit.pinball ? buildPinball(centerline, channel, kit, { lite, groundAt, bounds: ground.bounds, pen: track.physics.runout, corridor }) : null;
  if (pinball) {
    group.add(pinball.group);
    solids.push(...pinball.feet);
  }

  // An arcade world: the giant cabinet at the start, the high-score table past the finish, pixel bursts (./arcade.js).
  const arcade = kit.arcade ? buildArcade(centerline, channel, kit, { lite, groundAt, pen: track.physics.runout, countdownMs: track.physics.gate?.countdownMs ?? 3000 }) : null;
  if (arcade) {
    group.add(arcade.group);
    solids.push(...arcade.feet);
  }

  const frame = (p) => {
    const i = Math.min(segments, Math.max(0, Math.round(p * segments)));
    const s = samples[i];
    return { i, s, side: new Vector3(s.side.x, 0, s.side.z).normalize(), along: new Vector3(s.tangent.x, 0, s.tangent.z).normalize() };
  };
  const faceTrack = (sideDir) => new Quaternion().setFromUnitVectors(Z, sideDir.clone().negate());

  // ── Landmarks ──────────────────────────────────────────────────────────
  const landmarkParts = [];
  const landmarkBoxes = []; // (each landmark's name and box, for the checks)
  const cameraKeepOut = []; // boxes the follow camera keeps clear of (TrackScene.keepInSight)
  const turning = []; // landmarks' moving parts (a windmill's sails): { mesh, base, axis, speed }
  const glowParts = []; // landmarks' parts that give their own light (lamps, gems, magma): drawn unlit
  const hazeParts = []; // landmarks' see-through parts (shafts of light, a rainbow, spray): drawn unlit and faint
  const placed = []; // where each landmark stands: { name, foot, q, scale, p } (a Block Series landmark's effect follows it)
  // A landmark's part (build, glow, haze): on a phone its `lite` version where it has one (null: none on phones).
  const part = (lm, k) => (lite && lm.lite && k in lm.lite ? lm.lite[k] : lm[k]);
  const placeLandmark = (name, at, yaw, footY = null, away = null, p = null) => {
    const lm = LANDMARKS[name];
    if (!lm) return;
    const q = new Quaternion().setFromAxisAngle(UP, yaw);
    const make = (spot) => {
      // (Out over a coaster's water it floats on the surface: a ship, a jetty.)
      const land = groundAt(spot.x, spot.z) - 0.3;
      const f = new Vector3(spot.x, footY ?? (ground.waterY !== null && ground.waterY !== undefined ? Math.max(land, ground.waterY - 0.6) : land), spot.z);
      const geo = part(lm, 'build')(); // (`lite`: a lighter version for phones, where a landmark has one)
      geo.applyMatrix4(new Matrix4().compose(f, q, new Vector3(1, 1, 1)));
      return { geo, f };
    };
    // Never in the track: a landmark beside it that would reach into any stretch (the track winding
    // back past it) steps further out, a few metres at a time. Gateways straddle it on purpose.
    let { geo: g, f: foot } = make(at);
    if (away) {
      for (let k = 1; k <= 30 && corridor.hits(g); k += 1) {
        g.dispose();
        at = at.clone().addScaledVector(away, 4);
        ({ geo: g, f: foot } = make(at));
      }
    }
    landmarkParts.push(g);
    if (part(lm, 'glow')) {
      const glow = part(lm, 'glow')();
      glow.applyMatrix4(new Matrix4().compose(foot, q, new Vector3(1, 1, 1)));
      glowParts.push(glow);
    }
    if (part(lm, 'haze')) {
      const haze = part(lm, 'haze')();
      haze.applyMatrix4(new Matrix4().compose(foot, q, new Vector3(1, 1, 1)));
      hazeParts.push(haze);
    }
    placed.push({ name, foot: foot.clone(), q: q.clone(), scale: 1, p });
    g.computeBoundingBox();
    landmarkBoxes.push({ name: `${footY !== null ? 'gateway' : 'landmark'}:${name}`, box: g.boundingBox.clone() });
    solids.push({ x: at.x, z: at.z, r: lm.radius + 4 });
    if (lm.moving) {
      const mesh = new Mesh(lm.moving.build(), new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
      mesh.name = `${name}: moving`;
      mesh.position.copy(new Vector3(...lm.moving.pivot).applyQuaternion(q).add(foot));
      group.add(mesh);
      turning.push({ mesh, base: q, axis: new Vector3(...lm.moving.axis), moving: lm.moving });
    }
  };
  const yawTo = (dir) => Math.atan2(dir.x, dir.z);

  if (kit.start?.landmark) {
    const { s, along, side } = frame(0);
    // (A coaster's stands beyond the foot of its lift hill, a little to one side: in the climb's shot.)
    const at = coaster
      ? coaster.liftHill.foot.clone().addScaledVector(coaster.liftHill.back, 30).addScaledVector(side, -8)
      : pinball || arcade
        ? s.pos.clone().addScaledVector(along, -26).addScaledVector(side, 38) // (beside the backglass or the cabinet, not in front of it)
        : s.pos.clone().addScaledVector(along, -30);
    placeLandmark(kit.start.landmark, at, yawTo(along), null, coaster ? side.clone().negate() : pinball || arcade ? side.clone() : along.clone().negate());
    if (landmarkBoxes.length) cameraKeepOut.push(landmarkBoxes[landmarkBoxes.length - 1].box); // (the starting shots fly past it)
  }
  if (kit.finish?.landmark) {
    const { s, along, side } = frame(1);
    const at = s.pos.clone().addScaledVector(along, 70).addScaledVector(side, 6);
    placeLandmark(kit.finish.landmark, at, yawTo(along.clone().negate()), null, along.clone(), 1);
    if (landmarkBoxes.length) cameraKeepOut.push(landmarkBoxes[landmarkBoxes.length - 1].box);
  }
  for (const sec of kit.sections) {
    for (const lm of sec.landmarks ?? []) {
      const p = sec.from + (lm.at ?? 0.5) * (sec.to - sec.from);
      const { s, side, i, along } = frame(p);
      if (lm.over) {
        // Straddling the track (a gateway the field races through): on the rims' level, its opening along the track.
        placeLandmark(lm.name, s.pos.clone(), yawTo(along), Math.min(rows[i]?.[1]?.inner.y ?? s.pos.y, rows[i]?.[-1]?.inner.y ?? s.pos.y) - 0.3, null, p);
        continue;
      }
      const sign = lm.side === 'right' ? -1 : 1;
      // A canyon's: up on its rim (`rim`: `distance` metres back from the edge), or out on its river (`river`).
      const cy = ground.canyon;
      if (cy && (lm.rim || (lm.river && cy.riverSign))) {
        const k = lm.river ? cy.riverSign : sign;
        const d = lm.rim ? cy.rimOut(i, k) + (lm.distance ?? 3) : cy.river.centre;
        const at = s.pos.clone().addScaledVector(side, k * d);
        placeLandmark(lm.name, at, yawTo(side.clone().multiplyScalar(-k)), lm.river ? cy.waterAt(i) - 0.15 : null, lm.rim ? side.clone().multiplyScalar(k) : null, p);
        continue;
      }
      // A Rivers track's: out on its river (`river: true`: a boat), `distance` metres from its middle
      // towards the track (default: in the middle), lying along the river.
      const rv = ground.river;
      if (rv && lm.river && rv.halfAt(i) > 4) {
        const c = rv.centreAt(i);
        const o = rv.offsetAt(i);
        const towards = o >= 0 ? -1 : 1; // (from the river's middle towards the track, across its side vector)
        const sv = rv.sideVec(i);
        const d = Math.min(lm.distance ?? 0, rv.halfAt(i) - 4);
        const at = new Vector3(c.x + sv.x * towards * d, 0, c.z + sv.z * towards * d);
        placeLandmark(lm.name, at, yawTo(along), rv.waterAt(i) - 0.15, null, p);
        continue;
      }
      const edge = rows[i]?.[sign]?.out ?? s.pos;
      const at = edge.clone().addScaledVector(side, sign * (lm.distance ?? 22));
      placeLandmark(lm.name, at, yawTo(side.clone().multiplyScalar(-sign)), null, side.clone().multiplyScalar(sign), p);
    }
  }
  if (landmarkParts.length) {
    const m = new Mesh(mergeGeometries(landmarkParts), new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    m.name = 'landmarks';
    group.add(m);
  }


  // ── People and animals beside the track (small idle movements) ─────────
  const figureParts = {};
  const idlers = [];
  const mats = {};
  const colourOf = (key) => FIGURE_COLORS[key] ?? COSTUME_COLORS[key] ?? FEATURE_COLORS[key] ?? '#ff00ff';
  const mat = (key) => (mats[key] ??= new MeshLambertMaterial({ color: colourOf(key), flatShading: true }));
  const add = (key, geometry, matrix) => {
    geometry.applyMatrix4(matrix);
    (figureParts[key] ??= []).push(geometry.index ? geometry.toNonIndexed() : geometry);
  };
  const figureGroup = new Group();
  figureGroup.name = 'figures';
  // (Where the spectator figures stand, for the videos' crowd sound: video/recorder.js cheer(). Looks only.)
  const spectators = [];
  for (const sec of kit.sections) {
    const names = sec.figures ?? [];
    names.forEach((name, k) => {
      const build = PEOPLE[name] ?? (COSTUMES[name]?.places === 'block' ? COSTUMES[name].build : null);
      if (!build) return;
      const p = sec.from + ((k + 1) / (names.length + 1)) * (sec.to - sec.from);
      const { i, side } = frame(p);
      const sign = (k % 2 ? -1 : 1) * (kit.mirrored ? -1 : 1); // (a mirrored track: on the other side)
      const row = ground.over[i] || ground.onBridge[i] ? null : rows[i]?.[sign];
      if (!row) return; // (on a bridge or a viaduct: nowhere to stand)
      if (boardFeet.some((f) => Math.hypot(f.x - row.inner.x, f.z - row.inner.z) < 7)) return; // (a billboard stands there)
      // On the bank, a couple of metres back from the rim, facing the track.
      const reach = Math.min(1, 2.5 / Math.max(0.1, row.inner.distanceTo(row.mid)));
      const at = row.inner.clone().lerp(row.mid, reach);
      if (name === 'spectator') spectators.push(at.clone().setY(at.y + 1.2));
      for (const idle of build(add, mat, figureGroup, at, faceTrack(side.clone().multiplyScalar(sign)), { radius: 0.75, height: 1.2 })) {
        idlers.push({ ...idle, phase: idlers.length * 1.3 });
      }
      solids.push({ x: at.x, z: at.z, r: 2 });
    });
  }
  // Two draw calls for all of them: the still parts merged in their colours, and the moving
  // parts (heads turning, arms waving) merged too, their corners moved on the race clock.
  const movers = bakeMovers(idlers, figureGroup, 'figures:moving');
  if (movers) movers.mesh.removeFromParent();
  const still = [];
  for (const [key, list] of Object.entries(figureParts)) {
    for (const g of list) still.push(piece(g, colourOf(key)));
  }
  // Anything a builder added straight to the group (not through add()) joins the still parts.
  figureGroup.traverse((o) => {
    if (o.isMesh) still.push(piece(o.geometry.clone(), o.material.color ?? '#ff00ff', o.matrixWorld));
  });
  figureGroup.clear();
  if (movers) figureGroup.add(movers.mesh);
  const figureMat = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
  if (still.length) {
    const m = new Mesh(mergeGeometries(still.map((g) => { if (!g.getAttribute('normal')) g.computeVertexNormals(); return g; })), figureMat);
    m.name = 'figures:still';
    figureGroup.add(m);
  }
  group.add(figureGroup);

  // ── Lifts passing high overhead: gondolas, cable cars, chairlifts ──────
  const lifts = [];
  const liftParts = [];
  const cablePos = [];
  const birds = [];
  const drifters = []; // (Rivers) hot-air balloons drifting slowly over a section, as one mesh
  for (const sec of kit.sections) {
    for (const kind of sec.overhead ?? []) {
      if (kind === 'vulture') {
        // A bearded vulture circling high over the section's middle, wings spread, gliding.
        const { s } = frame((sec.from + sec.to) / 2);
        const mesh = new Mesh(vulture(), new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
        mesh.name = 'vulture';
        group.add(mesh);
        birds.push({ mesh, centre: s.pos.clone().add(new Vector3(0, LIFT_HEIGHT + 22, 0)), radius: 38 });
        continue;
      }
      if (kind === 'hot-air-balloons') {
        // Hot-air balloons drifting over the plain well ahead of the section's end, low on the sky in a
        // tall frame as the field comes through the section (150 m on, low over the plain: the lowest basket about 6 m over the track's level there).
        const { s, along } = frame(sec.to);
        const mesh = new Mesh(hotAirBalloons(lite), new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
        mesh.name = 'hot-air balloons';
        mesh.position.copy(s.pos).addScaledVector(new Vector3(along.x, 0, along.z).normalize(), 150);
        group.add(mesh);
        drifters.push({ mesh, centre: mesh.position.clone() });
        continue;
      }
      if (kind === 'condor') {
        // Two condors circling over the section's middle, above a canyon's rim, a half-turn apart.
        const { s, i } = frame((sec.from + sec.to) / 2);
        const high = Math.max(s.pos.y + LIFT_HEIGHT + 22, ground.canyon ? ground.canyon.rimAt(i) + 14 : -Infinity);
        for (let k = 0; k < 2; k += 1) {
          const mesh = new Mesh(condor(), new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
          mesh.name = 'condor';
          group.add(mesh);
          birds.push({ mesh, centre: new Vector3(s.pos.x, high + k * 6, s.pos.z), radius: 46 - k * 12, phase: k * Math.PI });
        }
        continue;
      }
      if (SPAN_KINDS.includes(kind) || RIVER_SPAN_KINDS.includes(kind)) continue; // (spanning a canyon from rim to rim: below)
      const { s, along, side } = frame((sec.from + sec.to) / 2);
      // Crossing the track at an angle, high above it, from a tower well out on each side
      // (turned to another angle when a tower would stand on or beside another stretch of track).
      const angles = [0.5, -0.5, 0.2, -0.2, 0.8, -0.8];
      const towersClear = (d) => [-1, 1].every((k) => field.clearance(s.pos.x + d.x * k * 170, s.pos.z + d.z * k * 170) >= 25);
      let dir = null;
      for (const a of angles) {
        const d = along.clone().multiplyScalar(a).addScaledVector(side, 0.87).normalize();
        if (towersClear(d)) { dir = d; break; }
      }
      dir ??= along.clone().multiplyScalar(0.5).addScaledVector(side, 0.87).normalize();
      const crossY = s.pos.y + 3 + LIFT_HEIGHT;
      const ends = [-1, 1].map((k) => {
        const foot = s.pos.clone().addScaledVector(dir, k * 170);
        foot.y = groundAt(foot.x, foot.z);
        return foot;
      });
      // Towers tall enough that the cable stays at least LIFT_HEIGHT above the track where it crosses.
      const towerTop = ends.map((e) => Math.max(e.y + 18, crossY));
      for (const [k, e] of ends.entries()) {
        const g = liftTower();
        g.applyMatrix4(new Matrix4().compose(e, new Quaternion().setFromAxisAngle(UP, yawTo(dir) + Math.PI / 2), new Vector3(1, (towerTop[k] - e.y) / 18, 1)));
        liftParts.push(g);
      }
      const a = ends[0].clone().setY(towerTop[0]);
      const b = ends[1].clone().setY(towerTop[1]);
      const offsets = [-1.6, 1.6].map((o) => new Vector3(-dir.z, 0, dir.x).multiplyScalar(o));
      // The cables, sagging between the towers as the cabins do.
      for (const o of offsets) {
        const STEPS = 16;
        const at = (k) => a.clone().lerp(b, k).add(o).add(new Vector3(0, -Math.sin(Math.PI * k) * 6, 0));
        for (let n = 0; n < STEPS; n += 1) {
          const p0 = at(n / STEPS);
          const p1 = at((n + 1) / STEPS);
          cablePos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
        }
      }
      const count = lite ? 4 : 8;
      const mesh = new InstancedMesh(cabin(kind), new MeshLambertMaterial({ vertexColors: true, flatShading: true }), count);
      mesh.name = `lift:${kind}`;
      mesh.frustumCulled = false;
      group.add(mesh);
      lifts.push({ mesh, a, b, offsets, count, length: a.distanceTo(b), yaw: yawTo(dir) });
    }
  }
  if (liftParts.length) {
    const m = new Mesh(mergeGeometries(liftParts), new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    m.name = 'lift towers';
    group.add(m);
  }
  if (cablePos.length) {
    const cg = new BufferGeometry();
    cg.setAttribute('position', new Float32BufferAttribute(cablePos, 3));
    const cables = new LineSegments(cg, new LineBasicMaterial({ color: '#30333a' }));
    cables.name = 'cables';
    group.add(cables);
  }

  // ── What spans a canyon from rim to rim: prayer flags, an arch bridge, a railway trestle, a footbridge ──
  if (kit.sections.some((x) => (x.overhead ?? []).some((k) => SPAN_KINDS.includes(k)))) {
    const spans = buildCanyonSpans(centerline, kit, { canyon: ground.canyon, groundAt, corridor, lite });
    group.add(spans.group);
    solids.push(...spans.spots);
  }

  // ── The bridges a Rivers track runs under: a chain bridge along a section, a steel arch, a cable-stayed span ──
  if (kit.sections.some((x) => (x.overhead ?? []).some((k) => RIVER_SPAN_KINDS.includes(k)))) {
    const spans = buildRiverSpans(centerline, channel, kit, { river: ground.river, groundAt, corridor, lite });
    group.add(spans.group);
    solids.push(...spans.spots);
    glowParts.push(...spans.glow);
  }

  // ── Places a section's scenery names: netting, houses, a funicular, a lake, a splitter's hut ──
  const centrepieces = buildCentrepieces(centerline, channel, kit, { lite, groundAt, corridor });
  group.add(centrepieces.group);
  solids.push(...centrepieces.spots);
  placed.push(...centrepieces.placed);
  glowParts.push(...centrepieces.glow);
  // Every landmark's and centrepiece's lit parts in one mesh (one draw call).
  if (glowParts.length) {
    const m = new Mesh(mergeGeometries(glowParts), new MeshBasicMaterial({ vertexColors: true }));
    m.name = 'landmarks: glow';
    group.add(m);
  }
  // Every landmark's see-through parts in one faint mesh (light, never in the way: no depth written).
  if (hazeParts.length) {
    const m = new Mesh(mergeGeometries(hazeParts), new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: DoubleSide }));
    m.name = 'landmarks: haze';
    m.renderOrder = 2;
    group.add(m);
  }
  // A Block Series world's quiet effects on its landmarks: rows clearing with a flash, blocks settling (./kitLandmarksBlock.js).
  const blockFx = kit.block ? buildBlockEffects(placed, { lite }) : null;
  if (blockFx) group.add(blockFx.group);
  group.add(buildRaceNetting(centerline, channel, kit, rows));
  group.add(buildBattlements(centerline, kit, rows, { lite }));
  const lake = buildLake(ground.lake, { lite });
  if (lake) {
    group.add(lake.mesh);
    if (lake.tail) group.add(lake.tail);
    solids.push({ x: ground.lake.x, z: ground.lake.z, r: ground.lake.radius * 1.25 });
  }
  const funicular = buildFunicular(centerline, kit, { groundAt, clearance: field.clearance, lite });
  if (funicular) {
    group.add(funicular.group);
    for (const p of funicular.line) solids.push({ x: p.x, z: p.z, r: 4 }); // (no trees on the rails)
  }
  group.add(buildHouses(centerline, kit, { lite, arc: channel.arc, groundAt, clearance: field.clearance, solids, rand, corridor, dressable: ground.river ? (x, z) => ground.river.dressable(x, z) : null }));
  // A Grand Prix: grandstands and crowds, barriers on the bends, the finish building, fireworks.
  const grandPrix = buildGrandPrix(centerline, channel, kit, { lite, ground, solids, boardFeet, slug: track.slug });
  if (grandPrix) {
    group.add(grandPrix.group);
    solids.push(...grandPrix.spots);
  }
  // Track and Field: the stadium, the lane lines, the starter, the scoreboard clock, the photo-finish camera (./athletics.js).
  const athletics = kit.athletics ? buildAthletics(centerline, channel, kit, { lite, groundAt, corridor }) : null;
  if (athletics) {
    group.add(athletics.group);
    solids.push(...athletics.spots);
  }

  // ── Set dressing for the landscape (instanced, drawn in tiles) ─────────
  // The landscape's own, plus what a section's scenery asks for (snow-rimed rocks, birches);
  // a bare stretch (a wind-swept summit) keeps only a few rocks.
  // (A mountain: what stands on it by zone: seracs and snow-rimed rocks on the ice, groundsels on the moorland, ./peak.js.)
  const peakDress = ground.peak ? peakDressing(kit.peak.palette) : null;
  const baseKinds = ground.canyon ? canyonDressing(kit.canyon.palette) : ground.river ? riverDressing(kit.river.palette) : peakDress ? peakDress.kinds : kit.block ? blockDressing(kit.block.world) : kit.sea && biome === 'meadow' ? rivieraDressing() : dressingFor(biome); // (the Riviera's hills by the sea; a city by its river keeps the city's trees)
  const kinds = [...baseKinds, [(l) => snowRock(l), 0], [(l) => winterBirch(l), 0], [(l) => aspen(l), 0], [() => palm(true), 0], [() => jacaranda(), 0], [() => acaciaTree(), 0], [(l) => riverExtras().cypress(l), 0], [(l) => riverExtras().reeds(l), 0]];
  const ROCK = baseKinds.length;
  const BIRCH = baseKinds.length + 1;
  const ASPEN = baseKinds.length + 2;
  const PALM = baseKinds.length + 3;
  const JACARANDA = baseKinds.length + 4;
  const ACACIA = baseKinds.length + 5;
  const CYPRESS = baseKinds.length + 6;
  const REEDS = baseKinds.length + 7;
  const tagsAt = tagsNear(centerline, kit);
  const xs = samples.map((s) => s.pos.x);
  const zs = samples.map((s) => s.pos.z);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const spacing = lite ? 12 : 7;
  const arcadeBoard = biome === 'circuit-board' || biome === 'blacklight-carpet';
  const maxItems = lite && kit.season ? 180 : kit.canyon || ground.river || ground.peak ? (lite ? 160 : 450) : kit.block ? (lite ? 220 : 650) : kit.athletics ? (lite ? 160 : 450) : lite ? (biome === 'meadow' ? 150 : kit.grandPrix && kit.sea ? 30 : kit.grandPrix || arcadeBoard ? 220 : 300) : kit.grandPrix && kit.sea ? 450 : 900; // (fewer of the meadow's broadleaf trees on a phone, and fewer beside a Grand Prix's grandstands or on an arcade board, where the compact layouts show most of the world at once; on the season's tracks on a phone, which also carry the holiday layer; fewer still on a Grand Prix by the water, Pudong, where its towers and the river fill the view, on computers too)
  const spots = [];
  for (let x = minX - 260; x <= maxX + 260; x += spacing) {
    for (let z = minZ - 260; z <= maxZ + 260; z += spacing) spots.push([x + (rand() - 0.5) * spacing * 0.9, z + (rand() - 0.5) * spacing * 0.9, rand(), rand()]);
  }
  spots.sort((p, q) => p[2] - q[2]);
  const items = kinds.map(() => []);
  let total = 0;
  for (const [x, z, roll, pick] of spots) {
    if (total >= maxItems) break;
    const c = field.clearance(x, z);
    if (c < 9 || c > 250) continue; // (beyond the banks, not out where the land falls away)
    if (roll > 0.8 - 0.55 * smoothstep(30, 240, c)) continue; // denser near the track
    if (solids.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < o.r * o.r)) continue;
    if (ground.canyon && !ground.canyon.dressable(x, z)) continue; // (a canyon: nothing on its walls or in its river)
    if (ground.river && !ground.river.dressable(x, z)) continue; // (a river: nothing in the water)
    if (ground.peak && !ground.peak.dressable(x, z)) continue; // (a mountain: nothing in a crevasse)
    if (ground.sea && groundAt(x, z) < ground.sea.y + 1) continue; // (a track by the sea: nothing in the water)
    const tags = tagsAt(x, z);
    let acc = 0;
    let k = peakDress ? pickKind(peakDress.byZone, ground.peak.zoneAt(x, z), pick) : baseKinds.findIndex(([, share]) => (acc += share) >= pick);
    if (tags.includes('bare')) {
      if (pick > 0.12) continue;
      k = ROCK;
    } else if (tags.includes('pasture')) {
      if (pick > 0.2) continue; // (open alpine pasture: a few trees here and there)
    } else if (tags.includes('rocks')) k = pick < 0.7 ? ROCK : k;
    else if (tags.includes('birches')) k = pick < 0.7 ? BIRCH : k;
    else if (tags.includes('aspens')) k = pick < 0.75 ? ASPEN : k;
    else if (tags.includes('palms') || tags.includes('river-palms')) k = pick < 0.7 ? PALM : k; // (a beach, a river's banks: palm trees)
    else if (tags.includes('cypress')) k = pick < 0.7 ? CYPRESS : k; // (a bayou: bald cypresses)
    else if (tags.includes('reeds')) k = pick < 0.6 ? REEDS : k; // (a river's banks: reed beds)
    else if (tags.includes('jacarandas')) k = pick < 0.75 ? JACARANDA : k; // (Nairobi's city park in bloom)
    else if (tags.includes('savannah')) {
      if (pick > 0.25) continue; // (open grassland: a few acacias here and there)
      k = ACACIA;
    }
    else if (tags.includes('plane-trees')) k = 0; // (the landscape's own broadleaf trees, in rows of them)
    items[Math.max(0, k)].push({ x, y: groundAt(x, z), z, yaw: rand() * Math.PI * 2, scale: 0.75 + rand() * 0.6, tint: 0.85 + rand() * 0.25 });
    total += 1;
  }
  // A rainforest river (a palette's `undergrowth`, Amazon): low bushes thick on the ground right up to the
  // track's banks, cheap on a phone (a few triangles each), so no bare ground shows beside the track.
  const under = ground.river ? RIVER_PALETTES[kit.river.palette]?.undergrowth : null;
  if (under) {
    const want = lite ? 140 : 380;
    const near = [];
    for (let x = minX - 120; x <= maxX + 120 && near.length < want * 4; x += lite ? 6 : 4) {
      for (let z = minZ - 120; z <= maxZ + 120; z += lite ? 6 : 4) near.push([x + (rand() - 0.5) * 4, z + (rand() - 0.5) * 4, rand()]);
    }
    near.sort((p, q) => p[2] - q[2]);
    let n = 0;
    const bushIndex = RIVER_PALETTES[kit.river.palette].dressing.findIndex(([kind]) => kind === 'bush');
    for (const [x, z] of near) {
      if (n >= want || bushIndex < 0) break;
      const c = field.clearance(x, z);
      if (c < 6 || c > 45) continue; // (from just beyond the banks out to 45 m)
      if (solids.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < o.r * o.r)) continue;
      if (!ground.river.dressable(x, z)) continue;
      items[bushIndex].push({ x, y: groundAt(x, z), z, yaw: rand() * Math.PI * 2, scale: 0.9 + rand() * 0.9, tint: 0.85 + rand() * 0.25 });
      n += 1;
    }
  }
  // Every kind merged together by neighbourhood (each tree tinted a little): a few draw calls in all.
  const m4 = new Matrix4();
  const q = new Quaternion();
  const dressing = [];
  kinds.forEach(([make], k) => {
    if (!items[k].length) return;
    const model = make(lite);
    const colours = model.getAttribute('color').array;
    for (const h of items[k]) {
      const g = model.clone();
      g.applyMatrix4(m4.compose(new Vector3(h.x, h.y - 0.25, h.z), q.setFromAxisAngle(UP, h.yaw), new Vector3(h.scale, h.scale, h.scale)));
      const c = g.getAttribute('color');
      for (let n = 0; n < c.count * 3; n += 1) c.array[n] = colours[n] * h.tint;
      dressing.push(g);
    }
    model.dispose();
  });
  const dressMat = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const dressGroup = new Group();
  dressGroup.name = 'dressing';
  for (const geometry of mergeByArea(dressing, lite ? DRESSING_AREA * 4 : DRESSING_AREA)) dressGroup.add(new Mesh(geometry, dressMat));
  group.add(dressGroup);

  // ── A mountain's far backdrop (its summit and neighbours, never touched), its sea of clouds, its spindrift ──
  let spindrift = null;
  if (ground.peak) {
    const backdrop = buildPeakBackdrop(centerline, kit, { lite, floorY: ground.floorY });
    group.add(backdrop.mesh);
    if (backdrop.plume) group.add(backdrop.plume);
    const cloudy = (kit.finish?.scenery ?? []).includes('sea-of-clouds') || (kit.sections ?? []).some((s) => (s.scenery ?? []).includes('sea-of-clouds'));
    if (cloudy) group.add(buildSeaOfClouds(centerline, { y: Math.min(...samples.map((s) => s.pos.y)) - 30, lite }));
    spindrift = buildSpindrift(centerline, channel, kit, { lite });
    if (spindrift) group.add(spindrift.points);
  }

  // ── Moving things, on the race clock ───────────────────────────────────
  const cabinQ = new Quaternion();
  const update = (t, ctx) => {
    const sec = t / 1000;
    movers?.update(t);
    grandPrix?.update(t, ctx); // (crowds standing as marbles pass; fireworks once the winner is home)
    pinball?.update(t);
    arcade?.update(t, ctx); // (the screen's countdown; the winner's initials and pixel bursts)
    blockFx?.update(t, ctx); // (block rows clearing, blocks settling, the GG lit once the winner is home)
    athletics?.update(t, ctx); // (the starter's gun at GO, the scoreboard clock, the photo-finish flash, a golden finish)
    centrepieces.update(t);
    funicular?.update(t);
    lake?.update(t);
    spindrift?.update(t);
    for (const m of turning) m.mesh.quaternion.copy(m.base).multiply(cabinQ.setFromAxisAngle(m.axis, turnAngle(m.moving, sec)));
    for (const d of drifters) {
      // (A slow drift on the race clock, back and forth over a few tens of metres.)
      d.mesh.position.set(d.centre.x + Math.sin(sec * 0.03) * 24, d.centre.y + Math.sin(sec * 0.05) * 3, d.centre.z + Math.cos(sec * 0.025) * 16);
    }
    for (const b of birds) {
      const a = sec * 0.16 + (b.phase ?? 0); // once round every 40 s
      b.mesh.position.set(b.centre.x + Math.cos(a) * b.radius, b.centre.y + Math.sin(a * 2) * 2, b.centre.z + Math.sin(a) * b.radius);
      b.mesh.rotation.set(0, -a, 0.25); // banking into the circle
    }
    for (const lift of lifts) {
      // Half the cabins out on one cable, half back on the other, evenly spaced, looping round.
      cabinQ.setFromAxisAngle(UP, lift.yaw);
      for (let n = 0; n < lift.count; n += 1) {
        const back = n % 2;
        const u = (((sec * CABIN_SPEED) / lift.length + n / lift.count) % 1 + 1) % 1;
        const k = back ? 1 - u : u;
        const at = lift.a.clone().lerp(lift.b, k).add(lift.offsets[back]);
        at.y -= Math.sin(Math.PI * k) * 6; // the cable sags between the towers
        lift.mesh.setMatrixAt(n, m4.compose(at, cabinQ, new Vector3(1, 1, 1)));
      }
      lift.mesh.instanceMatrix.needsUpdate = true;
    }
  };
  update(0);
  // The still things in plain colours (landmarks, lift towers, a splitter's hut, net poles, funicular
  // rails, houses) merged together by neighbourhood: a few draw calls instead of one each.
  const stillScenery = [];
  group.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh && STILL.has(o.name) && o.material.isMeshLambertMaterial && o.material.vertexColors) stillScenery.push(o);
  });
  if (stillScenery.length > 1) {
    const pieces = stillScenery.map((o) => {
      o.updateWorldMatrix(true, false);
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
      if (!g.getAttribute('normal')) g.computeVertexNormals();
      return g.index ? g.toNonIndexed() : g;
    });
    // (Which piece is where, for the checks: the merged meshes no longer know.)
    group.userData.stillParts = stillScenery.filter((o) => o.name !== 'landmarks').map((o) => ({ name: o.name, box: new Box3().setFromObject(o) }));
    for (const o of stillScenery) o.removeFromParent();
    const mat = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
    // (A canyon or a Block Series world on a phone: bigger squares, fewer draw calls; their walls and lit parts cost more of the budget.)
    for (const geometry of mergeByArea(pieces, (kit.canyon || kit.block || kit.athletics || kit.river || kit.season) && lite ? 900 : 400)) group.add(Object.assign(new Mesh(geometry, mat), { name: 'scenery: still' }));
  }

  group.userData = { ...group.userData, cameraKeepOut: [...cameraKeepOut, ...centrepieces.keepOut, ...(kit.peak && coaster?.stationPosts ? coaster.stationPosts : [])], stillParts: [...landmarkBoxes, ...(group.userData.stillParts ?? [])], update, crowds: grandPrix?.crowds ?? athletics?.crowds ?? [], spectators, cheerEvery: athletics ? 2 : 1, field, groundAt, biome, ground, floorY: ground.floorY, ...(coaster && { liftHill: coaster.liftHill, station: coaster.station }) };
  return group;
}
