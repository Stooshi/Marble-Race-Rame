/**
 * Costumes made for the track kit's tracks. Each builds itself out of a few
 * simple shapes in a frame (origin on the ground, +z facing the marbles coming,
 * +y up, turned by q), sized to the footprint of the obstacle it dresses, so
 * what you see is what the marbles hit. Small idle movements only (a head
 * nodding, an ear twitching): returned as moving parts, driven by race time.
 *
 * Builder: (add, mat, group, point, q, size) → moving parts
 *   add(colourKey, geometry, matrix)  merged into one mesh per colour
 *   mat(colourKey)                    a material for a moving part
 *   size                              the footprint: { radius, height } for blocks
 *                                     and pegs; { len, width, height } for parked ones
 */
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Matrix4, Mesh, Quaternion, SphereGeometry, Vector3 } from 'three';
import { local } from './animals';

export const COSTUME_COLORS = {
  pandaW: '#f4f2ec', pandaB: '#1f2024', bamboo: '#5f9e3a', bambooLeaf: '#7cc14b',
  camel: '#c9a06a', camelDark: '#9a7647', camelBlanket: '#b8312f',
  cafeTop: '#f3efe6', cafeMetal: '#2c2f36', cafeChair: '#a7713d',
  reindeer: '#7a5a3f', reindeerPale: '#e9e0d0', antler: '#d8c7a4', reindeerNose: '#3a2b22',
  oreCart: '#7d4a2d', oreRim: '#4a3427', ore: '#4d4f55', oreGold: '#e0b43c', oreWood: '#6e5136', oreRail: '#3a3b40', oreWheel: '#1e1f24',
  sledWood: '#b4783f', sledMetal: '#2c2f36',
  gateRed: '#e23b3b', gateBlue: '#2f6fd0', gatePole: '#f4f4f4',
  goBlack: '#1b1c20', goWhite: '#f1efe8',
  cowWhite: '#f2efe9', cowBrown: '#8a4b2a', cowNose: '#e8b4a0', cowHorn: '#e8dcc0', cowBell: '#d8a93a', cowStrap: '#5a3a24',
  marmot: '#9a7b56', marmotPale: '#d8c3a0', marmotDark: '#3a2e24', burrow: '#6e5a48',
  groomerRed: '#d8312a', groomerTrack: '#26282d', groomerGlass: '#2d3e52', groomerBlade: '#b8bcc2', groomerLight: '#ffd36b',
  elk: '#7b5536', elkDark: '#4a3424', elkPale: '#c9ab84', elkAntler: '#e3d4b4',
  chamois: '#b88a5a', chamoisDark: '#3a2a20', chamoisPale: '#f0e6d4', chamoisHorn: '#202024',
  snowmobile: '#2b62c9', snowmobileSeat: '#202226', snowmobileSki: '#9aa1aa', snowmobileGlass: '#9cc8e8',
  dogGrey: '#8a8d93', dogWhite: '#eef0f2', dogDark: '#3a3c42', dogHarness: '#e2462f',
  muskox: '#4a3426', muskoxPale: '#a08466', muskoxHorn: '#d9ccb4',
  foxWhite: '#f4f5f7', foxDark: '#2a2b30',
  flagOrange: '#f07a1f',
  lampGreen: '#2f4a3a', lampGlass: '#f6e7b0',
  vespaMint: '#9fd8c4', vespaCream: '#f2e6c8', vespaRed: '#d84a3a', vespaSeat: '#3a2a22', vespaChrome: '#c9ccd1', tyre: '#1e1f24',
  easelWood: '#8a6a45', canvasWhite: '#f4f0e6', paintBlue: '#3f6fb5', paintYellow: '#e8b62a', paintRed: '#c84a3a',
  rallyOrange: '#f07a1f', rallyBlack: '#1f2024', rallyPole: '#e8e4da',
  buggyFrame: '#e8b62a', buggyCage: '#2c2f36', buggySeat: '#b8312f',
  carRed: '#c8141c', carGlass: '#2a3440', carChrome: '#c9ccd1',
  falcon: '#8a6a4a', falconPale: '#e8dcc8', falconDark: '#3a2e26', perch: '#6b4a2f', perchCloth: '#2f5d9a', falconBeak: '#e0b43c',
  logBark: '#5a3f2a', logEnd: '#b48a5a', moss: '#5f8a3a',
  caiman: '#4f5a3a', caimanBelly: '#a8a07a', caimanEye: '#e0b43c', caimanMouth: '#c86a6a',
  jaguar: '#d9a24a', jaguarSpot: '#3a2a1e', jaguarPale: '#f0e2c4',
  ballWhite: '#f4f4f2', ballBlack: '#1f2024', ballYellow: '#f2d23a', ballGreen: '#2f9a4a',
  flagYellow: '#f2d23a', flagPole: '#f4f4f2',
  surferSkin: '#c98f6a', surferShorts: '#2fb3a0', board1: '#e23b3b', board2: '#2f6fd0', board3: '#e8b62a', surferHair: '#3a2a1e',
  monkey: '#6b4a2f', monkeyFace: '#d9b08a', branch: '#5a4a38', leafGreen: '#3f8f3a',
  lanternRed: '#d8231f', lanternGold: '#e0b43c', lanternPost: '#3a2a22',
  xqWood: '#e8c890', xqRed: '#c8231f', xqBlack: '#1f2024',
  catWhite: '#f6f3ec', catRed: '#d8231f', catGold: '#e0b43c', catEar: '#f0a8a8',
  pigeonGrey: '#8e939c', pigeonDark: '#4f545c', pigeonNeck: '#5f8a7a', beak: '#3a3a3a',
  // Grand Prix: tyre stacks, traffic cones, the safety car, the TV camera crane, the banner gantry.
  tyreBlack: '#1c1d21', tyreBandRed: '#d8322b', tyreBandWhite: '#f2f2ee',
  coneOrange: '#f26a1b', coneWhite: '#f4f4f2', coneBase: '#202226',
  safetyWhite: '#f2f2ee', safetyStripe: '#f2b81c', safetyBlue: '#2556b8', lightAmber: '#ffb21c', lightGreen: '#3fd16a',
  craneBase: '#2c2f36', craneYellow: '#f2b81c', craneArm: '#30333a', cameraBody: '#1b1c20', cameraLens: '#5f7fa8', operatorShirt: '#2f5d9a', operatorSkin: '#c98f6a',
  simitRed: '#b8231f', simit: '#c98a3a', simitWood: '#6b4a2f', simitShade: '#f2f2ee',
  rickshawGreen: '#2f8a3a', rickshawYellow: '#f2c21c', truckSand: '#c9a872', truckCanvas: '#8a7a52',
  danfoYellow: '#f2c21c', danfoBlack: '#1c1d21', matatuGreen: '#2fb35a', matatuPink: '#e8317a', matatuBlue: '#2a6fd8',
  mushroomStalk: '#efe6d0', mushroomRed: '#d8322b', mushroomGold: '#e8a02a', mushroomSpot: '#fbf6ea', crystal: '#9fe8ff', crystalTip: '#d8f6ff',
  stag: '#8a5a3a', stagPale: '#e8d6b0', antler: '#e8dcc0', snowball: '#f4f8fc', snowballShade: '#dde8f2', iceClear: '#bfe8f8', lanternGlow: '#ffd36b',
  troll: '#dfe8f2', trollFace: '#a8c0d8', ruinStone: '#9a958a', ruinDark: '#7a756a', dragonScale: '#8a2a24', dragonSpine: '#e0b43c', dragonTail: '#a8342a',
  vineGreen: '#3f8f3a', vineDark: '#2f6e2c', branchBrown: '#5a3f2a', battleRed: '#9a1f1a', battleGold: '#d8a93a', battleBlack: '#2a2420',
  bannerPost: '#3a3d44', bannerRed: '#d8322b', bannerBlue: '#2556b8', bannerWhite: '#f2f2ee', bannerGold: '#e8b62a',
  // Coasters: Sognefjord.
  fjordRock: '#6f7378', fjordMoss: '#4f7a3a', netPole: '#7a5a3a', netCord: '#d9cfb8', fjordTroll: '#7d7466', fjordTrollMoss: '#5f7f42', trollNose: '#8f8274',
  barrelWood: '#7a4f2e', barrelHoop: '#3a3634', tombstone: '#9a968c', tombMoss: '#5a6a48', totemWood: '#6a4a8a', totemFace: '#e8b33c', totemEye: '#ff7a1a',
  pineCone: '#8a5a32', pineConeTip: '#5a3a20', grizzly: '#6a4a30', grizzlyDark: '#4a3220', grizzlyMuzzle: '#a8885a', statueStone: '#c8a46a', statueStripe: '#2f5a8a', statueGold: '#d8b84a', buoyRed: '#d8442f', buoyWhite: '#f2efe6', bamboo: '#b8a050', bambooDark: '#8a7a3a', oarWood: '#8a6a48', fisherShirt: '#2f6f8a', conicalHat: '#e8d8a8', skin: '#c8956a', containerRed: '#c8442f', containerBlue: '#2f6fa8', containerRib: '#3a3d44', bollard: '#2a2d32', bollardTop: '#f2c230', gumBark: '#ddd5c4', gumStain: '#9a8c78', gumLeaf: '#7a8a5a', craneRed: '#d8442f', craneDark: '#5a2a22', toadStalk: '#f2ecd8', toadCap: '#d8342a', toadSpot: '#ffffff', blackBear: '#2a2622', blackBearMuzzle: '#8a6a48', tileBlue: '#2f7fc4', tileYellow: '#f2c230', tileGreen: '#4aa35a', tileRed: '#d8442f', tileWhite: '#f2efe6', hippo: '#7a6a78', hippoBelly: '#d89a9a', hippoTooth: '#f2efe6', termite: '#a8653a', termiteDark: '#8a4f2a', jeep: '#5f6a3a', jeepCanvas: '#c8b88a', hay: '#d8b85a', hayDark: '#b8963a', fencePost: '#7a5a3a', cartWood: '#8a6a42', horse: '#6a4a30', horseMane: '#2a1e17', lionStone: '#a8a296', lionDark: '#8a8478', ginkgoTrunk: '#6a5a42', ginkgoLeaf: '#f2c230', guardianStone: '#9a948a', guardianRed: '#a8322a', ferryHull: '#f2efe6', ferryBlue: '#2f5d9a', ferryCabin: '#d8d4c8', bumperBase: '#1e1f26', bumperRed: '#ff3a4a', bumperBlue: '#3a8aff', bumperYellow: '#ffd23f', bumperRing: '#f4f4f0', chrome: '#d0d4da', targetOrange: '#ff8a1a', targetPink: '#ff4fb8', spinnerYellow: '#ffe14a', flipperWhite: '#f6f6f2', flipperRubber: '#d8342a', tombGrey: '#8a8a90', tombGlow: '#c6ff4f', bookWood: '#3a2416', bookRed: '#a8322a', bookGreen: '#2f6a3a', bookBlue: '#2a3f7a', ironDark: '#26262c', candleGold: '#ffcf5a', lightning: '#d8f2ff', shieldBlue: '#2f4a8a', shieldGold: '#ffd23f', catapultWood: '#6a4a2a', curtainRed: '#a8122a', curtainGold: '#e0b43a', spotlight: '#fff2c4', wandBlack: '#141418', saucerSilver: '#b8c4cc', alienGreen: '#7dff6a', rayPink: '#ff4fd8',
  netFloat: '#d8322b',
  // Pinball: Tilt, Replay and Grand Champion.
  shakeGlass: '#e8f4f8', shakePink: '#ff8ac0', cherry: '#d8142a', jukeWood: '#7a3a1a', jukeGlow: '#ffb83a', jukeChrome: '#e8eaee', jukeNeon: '#ff4fa8',
  clockFace: '#f4ecd2', clockBrass: '#c89a3a', clockHand: '#1a1a24', gumRed: '#ff4a4a', gumBlue: '#4a9aff', gumYellow: '#ffd23f', gumGreen: '#5adf6a', doorBlue: '#3a3aa8', doorGold: '#ffcf5a', doorVoid: '#120a30',
  joyBlack: '#141418', joyRed: '#ff2a4a', joyBase: '#2a2a34', coinGold: '#ffc83a', coinEdge: '#c8962a', pusherSilver: '#b8bcc8', pusherGlow: '#3fd8ff',
  caneRed: '#e8242a', caneWhite: '#f6f4ee', gumdropGreen: '#3fcf5a', gumdropPink: '#ff6fae', gumdropYellow: '#ffd23f', sugar: '#fff8f0',
  panSteel: '#c8ccd4', panRim: '#ff5a3a', panDimple: '#8a909a', maracaRed: '#e8342a', maracaYellow: '#ffd23f', maracaHandle: '#7a4a24', rocketRed: '#e8342a', rocketBlue: '#2f6fd8', rocketCap: '#f4f4f0', burstGold: '#fff2b0',
  pixelPink: '#ff3fa8', pixelCyan: '#3fd8ff', pixelViolet: '#8a4aff', pixelYellow: '#ffd23f', glitchBlack: '#0a0a12', glitchGreen: '#7dff6a',
  clawSteel: '#c8ccd8', clawGlass: '#9ad8ff', clawFrame: '#ff3fa8', puckRed: '#ff3a3a', puckTable: '#e8eef8', pearGreen: '#9ae84a', pearLeaf: '#3a9a3a', pedestal: '#3a2a6a',
  ampBlack: '#141418', ampGrille: '#2a2a32', ampTrim: '#c8ccd2', pickPink: '#ff3fa8', pickCyan: '#3fd8ff', micSilver: '#b8bcc4', drumRed: '#c8142a', drumSkin: '#f2efe6', stageBlack: '#0a0a10',
  alienPod: '#4affc8', alienEye: '#0a0a24', laserRed: '#ff2a5a', laserPost: '#2a2a3a', turretGrey: '#6a7488', turretGlow: '#ff4fd8',
  treeGreen: '#3ac84a', treeTrunk: '#a8642a', hammerHead: '#8a8a9a', hammerHandle: '#c8843a', chestWood: '#a8642a', chestGold: '#ffd23f',
  crateWood: '#b8823a', crateDark: '#7a5226', ropeRed: '#e2242a', ropePost: '#d8d8e0', bagRed: '#c8142a', bagChain: '#9a9aa8', carDent: '#2a6ad8', carDentDark: '#1a4a9a', carGlassBroken: '#bfe8ff',
  barrelOrange: '#ff7a1a', barrelWhite: '#f4f4f2', convertible: '#ff3fa8', convertibleSeat: '#f2efe6', boomRed: '#e2242a', boomWhite: '#f4f4f2', boothBlue: '#2a4a8a',
  drumBlue: '#2a5ad8', drumRust: '#8a4a2a', signGreen: '#1a8a4a', signPole: '#8a8a94', canSilver: '#9aa0aa', canLid: '#6a707a',
  // The Canyon Series.
  maniPole: '#6a4a32', flagBlue: '#2f6fc4', flagWhite: '#f4f4f0', flagRed: '#c43a2f', flagGreen: '#2f9a4a', flagYellow: '#f2c230',
  cairnStone: '#b08a68', cairnDark: '#7d5f48', cairnPale: '#d8bf98',
  // Peaks: serac ice (pale blue-white, a deeper blue in its cracks), dark nunatak rock under a snow cap, a giant groundsel's grey trunk and green rosettes.
  seracIce: '#e6f4fb', seracBlue: '#9fd0ea', seracDeep: '#5fa6cf', nunatakRock: '#3f3b38', nunatakDark: '#2b2826', nunatakSnow: '#f4f7fa',
  groundselTrunk: '#8a8a7a', groundselDead: '#b8ae8e', groundselLeaf: '#5f8f3e', groundselLeafDark: '#466f2e', raftRed: '#d8452f', raftTube: '#2a2c33', raftPaddle: '#e8c44a', raftVest: '#f2a330', raftRope: '#e9e4d8',
  // The Block Series: stone and lit cubes, our own block pieces in calm colours.
  cubeStone: '#8e949b', cubeStoneDark: '#6b7179', cubeLamp: '#f4d28e', cubeGrass: '#7fae5f', cubeDirt: '#8a6a4a',
  cubeBasalt: '#3a3436', cubeMagma: '#ff8a3c', gemCyan: '#6fd6dc', blockArm: '#b99a6e',
  pieceTeal: '#4f9f9a', pieceCoral: '#d98a70', pieceSand: '#e2c47e', pieceSlate: '#5d6c8c', pieceLilac: '#9d8bbd',
  // Track and Field: hurdles and steeplechase barriers, white with black bands, on dark steel feet.
  hurdleWhite: '#f4f2ee', hurdleBlack: '#1f2226', hurdleSteel: '#59606a', barrierWood: '#f1eee6', cartBlue: '#2f5d9a',
};

/** A part's head (or other moving piece) as its own little group at local (x, y, z), turned with the body. */
function movingPart(group, point, q, x, y, z, meshes) {
  const part = new Group();
  part.position.copy(point.clone().add(new Vector3(x, y, z).applyQuaternion(q)));
  part.quaternion.copy(q);
  for (const m of meshes) part.add(m);
  group.add(part);
  return part;
}

const mesh = (geometry, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
};

// ── Blocks: sitting or standing in the pack's line ──────────────────────────

/** A giant panda sitting on the track eating bamboo, its head nodding as it chews (China Wall Twister). */
function panda(add, mat, group, point, q) {
  add('pandaW', new IcosahedronGeometry(0.55, 1), local(point, q, 0, 0.55, 0, 1, 1.05, 0.95));              // body, sitting up
  for (const x of [-0.3, 0.3]) add('pandaB', new IcosahedronGeometry(0.25, 1), local(point, q, x, 0.2, 0.38, 1, 0.7, 1.3)); // legs out in front
  for (const x of [-0.42, 0.42]) add('pandaB', new IcosahedronGeometry(0.18, 1), local(point, q, x, 0.78, 0.22, 0.8, 1.4, 0.8)); // arms
  add('pandaB', new IcosahedronGeometry(0.42, 1), local(point, q, 0, 0.82, -0.05, 1.12, 0.35, 1.05));      // the black band across the shoulders
  // Bamboo held up to its mouth.
  add('bamboo', new CylinderGeometry(0.04, 0.045, 1.25, 5), local(point, q, 0.28, 1.0, 0.42).multiply(new Matrix4().makeRotationZ(0.35)));
  for (const k of [0, 1]) add('bambooLeaf', new IcosahedronGeometry(0.12, 0), local(point, q, 0.05 + k * 0.12, 1.55 + k * 0.08, 0.42, 1.4, 0.3, 0.6));
  const head = movingPart(group, point, q, 0, 1.3, 0.1, [
    mesh(new IcosahedronGeometry(0.33, 1), mat('pandaW')),
    ...[-1, 1].map((k) => mesh(new IcosahedronGeometry(0.11, 0), mat('pandaB'), k * 0.23, 0.26, -0.02)), // ears
    ...[-1, 1].map((k) => mesh(new IcosahedronGeometry(0.08, 0), mat('pandaB'), k * 0.12, 0.03, 0.28, 1, 1.35, 0.6)), // eye patches
    mesh(new IcosahedronGeometry(0.05, 0), mat('pandaB'), 0, -0.08, 0.33), // nose
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(1, 0, 0), swing: 0.12, period: 1.2 }];
}

/** A camel kneeling on the track, chewing and slowly turning its head (Dubai Twister). */
function camel(add, mat, group, point, q) {
  add('camel', new IcosahedronGeometry(0.5, 1), local(point, q, 0, 0.5, -0.15, 0.85, 0.8, 1.5));            // body, kneeling low
  add('camel', new IcosahedronGeometry(0.36, 1), local(point, q, 0, 1.0, -0.25, 0.9, 0.95, 1.1));          // hump
  add('camelBlanket', new BoxGeometry(0.98, 0.32, 0.55), local(point, q, 0, 0.78, -0.25));                 // a red blanket over it
  for (const x of [-0.32, 0.32]) {
    for (const z of [0.4, -0.58]) add('camelDark', new BoxGeometry(0.2, 0.18, 0.5), local(point, q, x, 0.09, z)); // folded legs
  }
  add('camel', new CylinderGeometry(0.12, 0.19, 0.9, 6), local(point, q, 0, 0.98, 0.62).multiply(new Matrix4().makeRotationX(0.55))); // neck
  const head = movingPart(group, point, q, 0, 1.4, 0.88, [
    mesh(new BoxGeometry(0.22, 0.24, 0.5), mat('camel'), 0, 0, 0.14),
    mesh(new BoxGeometry(0.18, 0.12, 0.16), mat('camelDark'), 0, -0.08, 0.4), // muzzle
    ...[-1, 1].map((k) => mesh(new ConeGeometry(0.04, 0.14, 4), mat('camelDark'), k * 0.09, 0.17, -0.04)), // ears
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.45, period: 5.1 }];
}

/** Two camels resting on a striped rug, saddle packs between them (Pharaoh's Tomb; a parked piece). Stands still. */
function restingCamels(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.6;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(4, len - 0.4);
  add('camelBlanket', new BoxGeometry(W, 0.12, L), local(centre, q, 0, 0.06, 0));
  for (const dz of [-L / 3, 0, L / 3]) add('camelDark', new BoxGeometry(W + 0.02, 0.13, 0.12), local(centre, q, 0, 0.065, dz)); // the rug's stripes
  const s = Math.min(1.7, (W - 0.1) / 0.85, L / 3.4);
  for (const dz of [-L / 2 + 1.0 * s, L / 2 - 1.0 * s]) {
    const at = (x, y, z, sx = 1, sy = 1, sz = 1) => local(centre, q, x * s, 0.12 + y * s, dz + z * s, sx * s, sy * s, sz * s);
    add('camel', new IcosahedronGeometry(0.5, 1), at(0, 0.5, -0.15, 0.85, 0.8, 1.5));   // body, kneeling low
    add('camel', new IcosahedronGeometry(0.36, 1), at(0, 1.0, -0.25, 0.9, 0.95, 1.1));  // hump
    add('camelBlanket', new BoxGeometry(0.98, 0.32, 0.55), at(0, 0.78, -0.25));         // a red blanket over it
    for (const x of [-0.32, 0.32]) for (const z of [0.4, -0.58]) add('camelDark', new BoxGeometry(0.2, 0.18, 0.5), at(x, 0.09, z)); // folded legs
    add('camel', new CylinderGeometry(0.12, 0.19, 0.9, 6), at(0, 0.98, 0.62).multiply(new Matrix4().makeRotationX(0.55))); // neck
    add('camel', new BoxGeometry(0.22, 0.24, 0.5), at(0, 1.4, 1.02));                   // head
    add('camelDark', new BoxGeometry(0.18, 0.12, 0.16), at(0, 1.32, 1.28));             // muzzle
  }
  // Saddle packs between the two.
  for (const [x, dz] of [[-0.35, -0.35], [0.35, 0.3], [0, 0]]) add('cartWood', new BoxGeometry(0.6, 0.5, 0.6), local(centre, q, x, 0.37, dz));
  return [];
}

/** A Paris café table with two chairs, out on the cobbles (Paris Eiffel Tower Run). Stands still. */
function cafeTable(add, mat, group, point, q) {
  add('cafeTop', new CylinderGeometry(0.5, 0.5, 0.06, 16), local(point, q, 0, 0.92, 0));
  add('cafeMetal', new CylinderGeometry(0.045, 0.045, 0.9, 6), local(point, q, 0, 0.46, 0));
  add('cafeMetal', new CylinderGeometry(0.28, 0.3, 0.04, 12), local(point, q, 0, 0.02, 0));
  for (const x of [-0.58, 0.58]) {
    const face = x < 0 ? 1 : -1; // facing the table
    add('cafeChair', new BoxGeometry(0.4, 0.05, 0.4), local(point, q, x, 0.5, 0));
    add('cafeChair', new BoxGeometry(0.05, 0.5, 0.4), local(point, q, x - face * 0.19, 0.76, 0));
    for (const dx of [-0.16, 0.16]) {
      for (const dz of [-0.16, 0.16]) add('cafeMetal', new BoxGeometry(0.03, 0.5, 0.03), local(point, q, x + dx, 0.25, dz));
    }
  }
  return [];
}

/** A reindeer standing in the pack's line, turning its head (Åre Run). */
function reindeer(add, mat, group, point, q) {
  add('reindeer', new BoxGeometry(0.55, 0.55, 1.2), local(point, q, 0, 1.0, -0.05));                       // body, along the track
  add('reindeerPale', new BoxGeometry(0.5, 0.2, 1.0), local(point, q, 0, 0.75, -0.05));                    // pale belly
  add('reindeerPale', new BoxGeometry(0.45, 0.4, 0.2), local(point, q, 0, 1.05, -0.68));                   // pale rump
  for (const [x, z] of [[-0.18, -0.48], [0.18, -0.48], [-0.18, 0.42], [0.18, 0.42]]) add('reindeer', new BoxGeometry(0.12, 0.75, 0.12), local(point, q, x, 0.38, z));
  add('reindeer', new BoxGeometry(0.24, 0.55, 0.28), local(point, q, 0, 1.38, 0.58).multiply(new Matrix4().makeRotationX(0.45))); // neck
  add('reindeerPale', new BoxGeometry(0.26, 0.3, 0.3), local(point, q, 0, 1.25, 0.66));                     // the shaggy white throat
  const antler = (k) => {
    const branch = [];
    branch.push(mesh(new CylinderGeometry(0.03, 0.04, 0.5, 5), mat('antler'), k * 0.16, 0.36, -0.04));
    branch[0].rotation.z = -k * 0.45;
    const tine = mesh(new CylinderGeometry(0.02, 0.03, 0.28, 5), mat('antler'), k * 0.3, 0.56, 0.06);
    tine.rotation.x = 0.7;
    branch.push(tine);
    const top = mesh(new CylinderGeometry(0.02, 0.03, 0.3, 5), mat('antler'), k * 0.36, 0.66, -0.12);
    top.rotation.z = -k * 0.2;
    branch.push(top);
    return branch;
  };
  const head = movingPart(group, point, q, 0, 1.68, 0.78, [
    mesh(new BoxGeometry(0.22, 0.24, 0.48), mat('reindeer'), 0, 0, 0.14),
    mesh(new IcosahedronGeometry(0.06, 0), mat('reindeerNose'), 0, -0.03, 0.4),
    ...[-1, 1].map((k) => mesh(new ConeGeometry(0.05, 0.16, 4), mat('reindeer'), k * 0.14, 0.12, -0.04)), // ears
    ...antler(-1), ...antler(1),
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.35, period: 4.6 }];
}

/** A brown-and-white Swiss cow with a big bell, standing in the pack's line, nodding as she chews (Portes du Soleil Run). */
function cow(add, mat, group, point, q) {
  add('cowWhite', new BoxGeometry(0.62, 0.62, 1.28), local(point, q, 0, 1.0, -0.05));                       // body, along the track
  for (const [w, h, d, x, y, z] of [[0.02, 0.34, 0.5, 0.32, 1.1, -0.3], [0.02, 0.3, 0.45, -0.32, 0.95, 0.2], [0.4, 0.02, 0.5, 0, 1.32, -0.2]]) {
    add('cowBrown', new BoxGeometry(w, h, d), local(point, q, x, y, z));                                    // brown patches
  }
  for (const [x, z] of [[-0.2, -0.5], [0.2, -0.5], [-0.2, 0.42], [0.2, 0.42]]) add('cowWhite', new BoxGeometry(0.14, 0.72, 0.14), local(point, q, x, 0.36, z));
  add('cowNose', new IcosahedronGeometry(0.12, 0), local(point, q, 0, 0.62, -0.2, 1, 0.6, 1.2));           // udder
  add('cowStrap', new BoxGeometry(0.3, 0.08, 0.32), local(point, q, 0, 1.12, 0.66));                       // the bell's strap round her neck
  add('cowBell', new CylinderGeometry(0.1, 0.15, 0.24, 8), local(point, q, 0, 0.98, 0.72));               // the bell
  const head = movingPart(group, point, q, 0, 1.38, 0.72, [
    mesh(new BoxGeometry(0.34, 0.34, 0.4), mat('cowBrown'), 0, 0, 0.1),
    mesh(new BoxGeometry(0.3, 0.2, 0.16), mat('cowNose'), 0, -0.1, 0.34), // muzzle
    ...[-1, 1].map((k) => mesh(new BoxGeometry(0.16, 0.06, 0.1), mat('cowBrown'), k * 0.25, 0.08, 0)), // ears
    ...[-1, 1].map((k) => mesh(new ConeGeometry(0.035, 0.18, 5), mat('cowHorn'), k * 0.12, 0.25, 0)),  // horns
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(1, 0, 0), swing: 0.1, period: 1.4 }];
}

/** A marmot sitting up at its burrow, peeking about (Portes du Soleil Run's forest; a figure beside the track). */
function marmot(add, mat, group, point, q) {
  add('burrow', new CylinderGeometry(0.45, 0.6, 0.18, 9), local(point, q, 0, 0.06, 0));                    // the mound of its burrow
  add('marmotDark', new CylinderGeometry(0.22, 0.22, 0.05, 9), local(point, q, 0.15, 0.16, 0.15));         // the hole
  add('marmot', new IcosahedronGeometry(0.22, 1), local(point, q, 0, 0.42, 0, 1, 1.45, 0.9));              // body, sitting up
  add('marmotPale', new IcosahedronGeometry(0.15, 0), local(point, q, 0, 0.42, 0.1, 1, 1.4, 0.7));        // pale belly
  const head = movingPart(group, point, q, 0, 0.78, 0.02, [
    mesh(new IcosahedronGeometry(0.13, 1), mat('marmot')),
    mesh(new IcosahedronGeometry(0.07, 0), mat('marmotPale'), 0, -0.04, 0.1), // muzzle
    mesh(new IcosahedronGeometry(0.025, 0), mat('marmotDark'), 0, -0.02, 0.16), // nose
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.7, period: 2.3 }];
}

/** A bull elk standing in the pack's line, turning its head (Park City Run). */
function elk(add, mat, group, point, q) {
  add('elk', new BoxGeometry(0.58, 0.6, 1.3), local(point, q, 0, 1.05, -0.05));
  add('elkPale', new BoxGeometry(0.5, 0.45, 0.22), local(point, q, 0, 1.1, -0.72));                       // pale rump
  for (const [x, z] of [[-0.2, -0.52], [0.2, -0.52], [-0.2, 0.45], [0.2, 0.45]]) add('elkDark', new BoxGeometry(0.13, 0.8, 0.13), local(point, q, x, 0.4, z));
  add('elkDark', new BoxGeometry(0.3, 0.6, 0.32), local(point, q, 0, 1.45, 0.6).multiply(new Matrix4().makeRotationX(0.45))); // dark shaggy neck
  const antler = (k) => {
    const beam = mesh(new CylinderGeometry(0.03, 0.045, 0.7, 5), mat('elkAntler'), k * 0.22, 0.42, -0.12);
    beam.rotation.z = -k * 0.55;
    beam.rotation.x = -0.35;
    const tines = [0.25, 0.45].map((y, j) => {
      const t = mesh(new CylinderGeometry(0.018, 0.028, 0.26, 4), mat('elkAntler'), k * (0.3 + j * 0.1), y + 0.18, 0.02 - j * 0.12);
      t.rotation.x = 0.5;
      return t;
    });
    return [beam, ...tines];
  };
  const head = movingPart(group, point, q, 0, 1.8, 0.82, [
    mesh(new BoxGeometry(0.24, 0.26, 0.55), mat('elk'), 0, 0, 0.16),
    mesh(new BoxGeometry(0.2, 0.18, 0.14), mat('elkDark'), 0, -0.05, 0.44),
    ...[-1, 1].map((k) => mesh(new ConeGeometry(0.05, 0.18, 4), mat('elk'), k * 0.15, 0.13, -0.04)),
    ...antler(-1), ...antler(1),
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.3, period: 5.2 }];
}

/** A Pyrenean chamois standing in the pack's line, its head turning (Baqueira-Beret Run). */
function chamois(add, mat, group, point, q) {
  add('chamois', new BoxGeometry(0.42, 0.45, 0.95), local(point, q, 0, 0.88, -0.05));
  add('chamoisDark', new BoxGeometry(0.44, 0.08, 0.95), local(point, q, 0, 1.12, -0.05));                  // the dark stripe along its back
  for (const [x, z] of [[-0.14, -0.38], [0.14, -0.38], [-0.14, 0.32], [0.14, 0.32]]) add('chamoisDark', new BoxGeometry(0.08, 0.68, 0.08), local(point, q, x, 0.34, z));
  add('chamois', new BoxGeometry(0.18, 0.42, 0.2), local(point, q, 0, 1.18, 0.45).multiply(new Matrix4().makeRotationX(0.35))); // neck
  const head = movingPart(group, point, q, 0, 1.42, 0.55, [
    mesh(new BoxGeometry(0.16, 0.18, 0.36), mat('chamoisPale'), 0, 0, 0.1),
    ...[-1, 1].map((k) => mesh(new BoxGeometry(0.03, 0.2, 0.36), mat('chamoisDark'), k * 0.07, 0.01, 0.12)), // the dark face stripes
    ...[-1, 1].map((k) => {
      const horn = mesh(new CylinderGeometry(0.012, 0.025, 0.24, 4), mat('chamoisHorn'), k * 0.05, 0.2, 0.02);
      horn.rotation.x = -0.35; // (hooked back at the tips)
      return horn;
    }),
    ...[-1, 1].map((k) => mesh(new ConeGeometry(0.035, 0.12, 4), mat('chamois'), k * 0.1, 0.12, -0.04)),
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.5, period: 3.1 }];
}

/** A Greenland sled dog lying in the snow, ears up, its head turning (Greenland Expedition's pile-up). */
function sledDog(add, mat, group, point, q, size = {}) {
  const l = size.l ?? 0;
  const k = l < -0.1 ? 0 : l > 0.2 ? 1 : 2; // (a grey, a dark and a pale one in the pile-up)
  const coat = ['dogGrey', 'dogDark', 'dogWhite'][k];
  add(coat, new BoxGeometry(0.42, 0.34, 0.95), local(point, q, 0, 0.24, -0.08));                          // body, lying down
  add('dogWhite', new BoxGeometry(0.36, 0.12, 0.8), local(point, q, 0, 0.1, -0.06));                      // pale belly
  for (const x of [-0.13, 0.13]) add('dogWhite', new BoxGeometry(0.1, 0.1, 0.42), local(point, q, x, 0.06, 0.48)); // front paws out ahead
  add(coat, new IcosahedronGeometry(0.16, 0), local(point, q, 0.1, 0.4, -0.62, 1, 1, 1));                 // curled tail
  add('dogHarness', new BoxGeometry(0.46, 0.06, 0.12), local(point, q, 0, 0.42, 0.18));                   // harness
  const head = movingPart(group, point, q, 0, 0.56, 0.42, [
    mesh(new BoxGeometry(0.26, 0.24, 0.3), mat(coat)),
    mesh(new BoxGeometry(0.16, 0.12, 0.18), mat('dogWhite'), 0, -0.05, 0.2),          // muzzle
    mesh(new IcosahedronGeometry(0.03, 0), mat('dogDark'), 0, -0.01, 0.3),            // nose
    ...[-1, 1].map((k2) => mesh(new ConeGeometry(0.055, 0.15, 4), mat(coat), k2 * 0.08, 0.18, -0.05)), // ears up
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.4, period: 2.6 + k * 0.7 }];
}

/** An Arctic fox sitting on a rock, watching (Greenland Expedition; a figure beside the track). */
function arcticFox(add, mat, group, point, q) {
  add('burrow', new IcosahedronGeometry(0.5, 0), local(point, q, 0, 0.15, 0, 1.2, 0.5, 1));               // its rock
  add('foxWhite', new IcosahedronGeometry(0.2, 1), local(point, q, 0, 0.55, -0.05, 0.9, 1.3, 1.1));       // body, sitting up
  add('foxWhite', new IcosahedronGeometry(0.16, 0), local(point, q, 0.2, 0.36, -0.25, 1.4, 0.6, 1.8));    // bushy tail round its feet
  const head = movingPart(group, point, q, 0, 0.86, 0.04, [
    mesh(new IcosahedronGeometry(0.12, 1), mat('foxWhite')),
    mesh(new ConeGeometry(0.06, 0.16, 5), mat('foxWhite'), 0, -0.03, 0.14).rotateX(Math.PI / 2),
    mesh(new IcosahedronGeometry(0.02, 0), mat('foxDark'), 0, -0.03, 0.23),
    ...[-1, 1].map((k) => mesh(new ConeGeometry(0.045, 0.1, 4), mat('foxWhite'), k * 0.07, 0.12, -0.02)),
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.6, period: 3.4 }];
}

/** Greenland Expedition's musk ox: its shaggy body beyond the rim (its head on its neck is the swiping arm). */
function muskoxBody(add, base, q) {
  add('muskox', new IcosahedronGeometry(1, 1), local(base, q, 0, 1.3, -0.5, 0.95, 0.9, 1.5));              // shaggy body
  add('muskox', new IcosahedronGeometry(0.75, 1), local(base, q, 0, 1.7, 0.2, 1, 0.9, 1));                 // the hump over its shoulders
  add('muskoxPale', new BoxGeometry(1.1, 0.4, 0.9), local(base, q, 0, 1.75, -0.6));                        // pale saddle
  for (const [x, z] of [[-0.45, -1.3], [0.45, -1.3], [-0.45, 0.3], [0.45, 0.3]]) add('muskoxPale', new CylinderGeometry(0.16, 0.18, 0.7, 6), local(base, q, x, 0.35, z));
  add('muskox', new BoxGeometry(1.5, 0.5, 2.2), local(base, q, 0, 0.75, -0.5));                            // the long skirt of hair
  for (const x of [-1, 1]) add('muskoxHorn', new ConeGeometry(0.1, 0.6, 5), local(base, q, x * 0.45, 1.95, 0.85).multiply(new Matrix4().makeRotationZ(-x * 1.9)));
}

// ── Parked along a wall: filling the footprint, `len` metres down the track ─
// Frame: +x out of the channel, +z down the track, centred on the footprint.

/** Old mine ore carts coupled on a short stretch of rails, loaded with ore (Park City Run). */
function oreCart(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  // Run in on a rail spur down the wall, so the carts' inner sides stand where marbles hit them.
  const cartW = 1.7;
  const centre = rimCentre.clone().add(new Vector3(-(width - cartW) / 2, -drop, 0).applyQuaternion(q));
  for (const x of [-0.45, 0.45]) add('oreRail', new BoxGeometry(0.08, 0.1, len + 0.6), local(centre, q, x, 0.05, 0));
  for (let z = -len / 2; z <= len / 2 + 1e-6; z += 1) add('oreWood', new BoxGeometry(1.3, 0.08, 0.22), local(centre, q, 0, 0.02, z));
  const carts = Math.max(1, Math.round(len / 3.4));
  const each = len / carts;
  for (let k = 0; k < carts; k += 1) {
    const z = -len / 2 + each * (k + 0.5);
    const long = each - 0.5;
    add('oreCart', new BoxGeometry(cartW, 0.85, long), local(centre, q, 0, 0.82, z));
    add('oreRim', new BoxGeometry(cartW + 0.1, 0.1, long + 0.1), local(centre, q, 0, 1.26, z));
    for (let j = -1; j <= 1; j += 1) add('ore', new IcosahedronGeometry(0.42, 0), local(centre, q, (j % 2) * 0.25, 1.32, z + j * long * 0.28, 1.2, 0.55, 1.1));
    for (const j of [-1, 1]) add('oreGold', new IcosahedronGeometry(0.08, 0), local(centre, q, j * 0.3, 1.45, z + j * 0.4));
    for (const x of [-0.55, 0.55]) {
      for (const dz of [-0.35, 0.35]) {
        add('oreWheel', new CylinderGeometry(0.26, 0.26, 0.12, 10), local(centre, q, x, 0.3, z + dz * long).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
      }
    }
  }
  return [];
}

/** Swedish kick-sleds parked in a row at the edge, leaning on the rim (Åre Run). */
function kickSled(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  // Standing on the wall where the footprint's inner edge is, so marbles hit what they see.
  const centre = rimCentre.clone().add(new Vector3(-(width - 0.7) / 2, -drop, 0).applyQuaternion(q));
  const sleds = Math.max(1, Math.round(len / 2.2));
  const each = len / sleds;
  for (let k = 0; k < sleds; k += 1) {
    const z = -len / 2 + each * (k + 0.5);
    for (const x of [-0.25, 0.25]) {
      add('sledMetal', new BoxGeometry(0.04, 0.04, 1.8), local(centre, q, x, 0.04, z));                       // runners
      add('sledMetal', new BoxGeometry(0.04, 1.1, 0.04), local(centre, q, x, 0.6, z - 0.6).multiply(new Matrix4().makeRotationX(-0.15))); // uprights
    }
    add('sledMetal', new BoxGeometry(0.6, 0.05, 0.05), local(centre, q, 0, 1.15, z - 0.68));                  // handlebar
    add('sledWood', new BoxGeometry(0.5, 0.05, 0.42), local(centre, q, 0, 0.5, z - 0.3));                     // seat
    add('sledWood', new BoxGeometry(0.5, 0.45, 0.05), local(centre, q, 0, 0.74, z - 0.52));                   // seat back
    for (const x of [-0.22, 0.22]) add('sledMetal', new BoxGeometry(0.03, 0.48, 0.03), local(centre, q, x, 0.26, z - 0.3)); // seat legs
  }
  return [];
}

/** A red piste groomer parked at the edge, blade down, cab windows dark (Portes du Soleil Run). */
function pisteGroomer(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 2.3;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const body = len - 2.2;
  for (const x of [-0.8, 0.8]) {
    add('groomerTrack', new BoxGeometry(0.7, 0.7, body), local(centre, q, x, 0.35, 0));                  // the caterpillar tracks
    for (let z = -body / 2 + 0.3; z <= body / 2 - 0.3; z += 0.6) add('groomerBlade', new BoxGeometry(0.72, 0.06, 0.1), local(centre, q, x, 0.71, z));
  }
  add('groomerRed', new BoxGeometry(W - 0.1, 0.9, body - 0.4), local(centre, q, 0, 1.15, -0.1));        // the body
  add('groomerRed', new BoxGeometry(W - 0.3, 1.2, 2.2), local(centre, q, 0, 2.2, body / 2 - 1.4));      // the cab
  for (const x of [-1, 1]) add('groomerGlass', new BoxGeometry(0.04, 0.7, 1.7), local(centre, q, x * (W - 0.28) / 2, 2.35, body / 2 - 1.4));
  add('groomerGlass', new BoxGeometry(W - 0.4, 0.7, 0.04), local(centre, q, 0, 2.35, body / 2 - 0.28));
  add('groomerLight', new BoxGeometry(1.2, 0.12, 0.12), local(centre, q, 0, 2.86, body / 2 - 0.5));    // lights on the cab roof
  add('groomerBlade', new BoxGeometry(W + 0.2, 0.9, 0.18), local(centre, q, 0, 0.5, len / 2 - 0.3).multiply(new Matrix4().makeRotationX(-0.25))); // the blade
  for (const x of [-0.6, 0.6]) add('groomerTrack', new BoxGeometry(0.12, 0.12, 0.9), local(centre, q, x, 0.8, len / 2 - 0.9));
  add('groomerTrack', new BoxGeometry(W, 0.5, 0.9), local(centre, q, 0, 0.45, -len / 2 + 0.45));        // the tiller behind
  add('groomerBlade', new BoxGeometry(W, 0.05, 0.6), local(centre, q, 0, 0.04, -len / 2 + 0.3));        // the comb
  return [];
}

/** Snowmobiles parked in a row at the edge (Baqueira-Beret Run, Greenland Expedition). */
function snowmobile(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(-(width - 1.2) / 2, -drop, 0).applyQuaternion(q));
  const count = Math.max(1, Math.round(len / 3.2));
  const each = len / count;
  for (let k = 0; k < count; k += 1) {
    const z = -len / 2 + each * (k + 0.5);
    add('snowmobileSeat', new BoxGeometry(0.75, 0.35, 2.2), local(centre, q, 0, 0.25, z - 0.2));            // the track underneath
    add('snowmobile', new BoxGeometry(1.0, 0.5, 1.4), local(centre, q, 0, 0.62, z + 0.55));                 // the hood
    add('snowmobileSeat', new BoxGeometry(0.55, 0.3, 1.2), local(centre, q, 0, 0.75, z - 0.6));              // seat
    add('snowmobileGlass', new BoxGeometry(0.8, 0.4, 0.05), local(centre, q, 0, 1.05, z + 0.25).multiply(new Matrix4().makeRotationX(-0.4))); // windscreen
    add('snowmobileSki', new BoxGeometry(1.0, 0.06, 0.06), local(centre, q, 0, 0.88, z + 0.05));             // handlebar
    for (const x of [-0.45, 0.45]) add('snowmobileSki', new BoxGeometry(0.14, 0.06, 1.2), local(centre, q, x, 0.03, z + 1.0)); // skis
  }
  return [];
}

/** Vespa scooters parked in a row at the edge, in Paris pastels (Paris Eiffel Tower Run). */
function vespa(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(-(width - 0.8) / 2, -drop, 0).applyQuaternion(q));
  const count = Math.max(1, Math.round(len / 2.1));
  const each = len / count;
  const paint = ['vespaMint', 'vespaCream', 'vespaRed'];
  for (let k = 0; k < count; k += 1) {
    const z = -len / 2 + each * (k + 0.5);
    const c = paint[k % 3];
    for (const dz of [-0.6, 0.6]) add('tyre', new CylinderGeometry(0.22, 0.22, 0.12, 12), local(centre, q, 0, 0.22, z + dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add(c, new BoxGeometry(0.5, 0.45, 0.7), local(centre, q, 0, 0.55, z - 0.35));                   // the rounded rear body
    add(c, new BoxGeometry(0.42, 0.12, 0.6), local(centre, q, 0, 0.3, z + 0.15));                   // the footboard
    add(c, new BoxGeometry(0.42, 0.75, 0.12), local(centre, q, 0, 0.7, z + 0.5).multiply(new Matrix4().makeRotationX(-0.15))); // the leg shield
    add('vespaSeat', new BoxGeometry(0.3, 0.1, 0.55), local(centre, q, 0, 0.82, z - 0.3));
    add('vespaChrome', new BoxGeometry(0.6, 0.05, 0.05), local(centre, q, 0, 1.12, z + 0.55));        // handlebars
    add('vespaChrome', new CylinderGeometry(0.07, 0.07, 0.04, 8), local(centre, q, 0, 1.0, z + 0.62).multiply(new Matrix4().makeRotationX(Math.PI / 2))); // headlamp
  }
  return [];
}

/** A dune buggy parked at the edge: a yellow tube frame, a roll cage, fat tyres (Dubai Twister). */
function duneBuggy(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.9;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const count = Math.max(1, Math.round(len / 4));
  const each = len / count;
  for (let k = 0; k < count; k += 1) {
    const z = -len / 2 + each * (k + 0.5);
    const L = each - 0.6;
    for (const x of [-0.8, 0.8]) for (const dz of [-L / 2 + 0.5, L / 2 - 0.5]) add('tyre', new CylinderGeometry(0.42, 0.42, 0.35, 12), local(centre, q, x, 0.42, z + dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add('buggyFrame', new BoxGeometry(1.3, 0.35, L - 0.4), local(centre, q, 0, 0.65, z));
    add('buggySeat', new BoxGeometry(0.9, 0.5, 0.7), local(centre, q, 0, 1.05, z - 0.2));
    for (const x of [-0.6, 0.6]) {
      add('buggyCage', new BoxGeometry(0.08, 1.2, 0.08), local(centre, q, x, 1.4, z + 0.4));
      add('buggyCage', new BoxGeometry(0.08, 1.2, 0.08), local(centre, q, x, 1.4, z - 0.8));
      add('buggyCage', new BoxGeometry(0.08, 0.08, 1.3), local(centre, q, x, 2.0, z - 0.2));
    }
    add('buggyCage', new BoxGeometry(1.25, 0.08, 0.08), local(centre, q, 0, 2.0, z + 0.4));
  }
  return [];
}

/** A low red sports car parked at the edge (Dubai Twister). */
function sportsCar(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.95;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.min(len, 4.6);
  for (let n = 0; n < Math.max(1, Math.floor(len / 4.6)); n += 1) {
    const z = -len / 2 + L / 2 + n * L;
    for (const x of [-0.85, 0.85]) for (const dz of [-1.4, 1.4]) add('tyre', new CylinderGeometry(0.34, 0.34, 0.25, 12), local(centre, q, x, 0.34, z + dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add('carRed', new BoxGeometry(1.9, 0.55, L - 0.2), local(centre, q, 0, 0.6, z));
    add('carRed', new BoxGeometry(1.6, 0.4, L * 0.38), local(centre, q, 0, 1.05, z - 0.2).multiply(new Matrix4().makeRotationX(0.05)));
    add('carGlass', new BoxGeometry(1.5, 0.32, L * 0.36), local(centre, q, 0, 1.08, z - 0.2));
    add('carChrome', new BoxGeometry(1.7, 0.08, 0.08), local(centre, q, 0, 0.75, z + L / 2 - 0.12));
    add('carRed', new BoxGeometry(1.7, 0.08, 0.35), local(centre, q, 0, 1.05, z - L / 2 + 0.3));   // the rear wing
  }
  return [];
}

// ── Slalom gates and pegs: thin poles and small round pieces ────────────────

/** A slalom pole with its little flag, red on the left of the middle, blue on the right (ski tracks). */
function slalomGate(add, mat, group, point, q, { height, l }) {
  const colour = l >= 0 ? 'gateRed' : 'gateBlue';
  add('gatePole', new CylinderGeometry(0.04, 0.05, height, 6), local(point, q, 0, height / 2, 0));
  for (let k = 0; k < 3; k += 1) add(colour, new CylinderGeometry(0.055, 0.055, height * 0.12, 6), local(point, q, 0, height * (0.2 + 0.3 * k), 0));
  // The flag hangs off the pole towards its own side of the channel.
  const side = l >= 0 ? 1 : -1;
  add(colour, new BoxGeometry(0.55, 0.42, 0.03), local(point, q, side * 0.3, height - 0.28, 0));
  return [];
}

/** An expedition's route-marker flag: a bamboo pole with a small orange flag, marking the way down the ice (Greenland Expedition). */
function routeFlag(add, mat, group, point, q, { height, l }) {
  add('bamboo', new CylinderGeometry(0.035, 0.045, height + 0.4, 5), local(point, q, 0, (height + 0.4) / 2, 0));
  const side = l >= 0 ? 1 : -1;
  add('flagOrange', new BoxGeometry(0.5, 0.34, 0.03), local(point, q, side * 0.27, height + 0.15, 0));
  return [];
}

/** A desert rally marker: a pole with an orange-and-black flag, marking the way down the dunes (Dubai Twister's slalom poles). */
function rallyFlag(add, mat, group, point, q, { height, l }) {
  add('rallyPole', new CylinderGeometry(0.035, 0.045, height + 0.5, 5), local(point, q, 0, (height + 0.5) / 2, 0));
  const side = l >= 0 ? 1 : -1;
  add('rallyOrange', new BoxGeometry(0.5, 0.17, 0.03), local(point, q, side * 0.27, height + 0.32, 0));
  add('rallyBlack', new BoxGeometry(0.5, 0.17, 0.03), local(point, q, side * 0.27, height + 0.15, 0));
  return [];
}

/** Dubai Twister's falcon on its perch beyond the rim (its wing, spread on the swipe's timetable, is the arm). */
function falconBody(add, base, q) {
  add('perch', new CylinderGeometry(0.1, 0.12, 1.6, 6), local(base, q, 0, 0.8, 0));
  add('perch', new CylinderGeometry(0.5, 0.6, 0.12, 8), local(base, q, 0, 0.06, 0));
  add('perchCloth', new CylinderGeometry(0.28, 0.28, 0.12, 8), local(base, q, 0, 1.62, 0));
  add('falcon', new IcosahedronGeometry(0.32, 1), local(base, q, 0, 1.98, 0, 0.85, 1.25, 0.9));      // body, upright
  add('falconPale', new IcosahedronGeometry(0.22, 0), local(base, q, 0, 1.92, 0.12, 0.8, 1.2, 0.6)); // the pale speckled breast
  add('falconDark', new IcosahedronGeometry(0.17, 1), local(base, q, 0, 2.43, 0.04));              // head
  add('falconBeak', new ConeGeometry(0.05, 0.12, 4), local(base, q, 0, 2.39, 0.22).multiply(new Matrix4().makeRotationX(Math.PI / 2 + 0.4)));
  add('falconDark', new BoxGeometry(0.22, 0.04, 0.5), local(base, q, 0, 1.7, -0.3).multiply(new Matrix4().makeRotationX(0.6))); // tail
}

/** A floating log, mossy, bobbing gently on the river (Amazon Water Run's blocks). The whole log is the moving part. */
function floatingLog(add, mat, group, point, q) {
  add('canvasWhite', new CylinderGeometry(0.85, 0.85, 0.02, 14, 1, true), local(point, q, 0, 0.05, 0)); // a ring of foam round it
  const log = movingPart(group, point, q, 0, 0.42, 0, [
    mesh(new CylinderGeometry(0.4, 0.45, 1.3, 9), mat('logBark')).rotateZ(Math.PI / 2),
    ...[-1, 1].map((k) => mesh(new CylinderGeometry(0.36, 0.36, 0.04, 9), mat('logEnd'), k * 0.66, 0, 0).rotateZ(Math.PI / 2)),
    mesh(new IcosahedronGeometry(0.25, 0), mat('moss'), 0.2, 0.3, 0.05, 1.6, 0.4, 1),
    mesh(new CylinderGeometry(0.06, 0.08, 0.5, 5), mat('logBark'), -0.2, 0.45, 0.1).rotateZ(0.6),
  ]);
  return [{ part: log, base: q.clone(), axis: new Vector3(1, 0, 0), swing: 0.12, period: 2.2 }];
}

/** A caiman lying curled on the high line, its jaws slowly opening (Amazon Water Run). */
function caiman(add, mat, group, point, q) {
  // Its body curled round in a U, so all of it lies within the block's footprint.
  for (let k = 0; k < 7; k += 1) {
    const a = -1.2 + k * 0.42;
    const r = 0.5;
    const w = 0.42 - Math.abs(k - 2) * 0.04;
    add('caiman', new BoxGeometry(w, 0.28, 0.32), local(point, q, Math.sin(a) * r, 0.16, Math.cos(a) * r - 0.1).multiply(new Matrix4().makeRotationY(a)));
    add('caimanBelly', new BoxGeometry(w * 0.9, 0.06, 0.3), local(point, q, Math.sin(a) * r, 0.03, Math.cos(a) * r - 0.1).multiply(new Matrix4().makeRotationY(a)));
  }
  add('caiman', new ConeGeometry(0.12, 0.6, 5), local(point, q, -0.55, 0.12, -0.45).multiply(new Matrix4().makeRotationZ(Math.PI / 2))); // tail tip
  for (const x of [-0.3, 0.3]) add('caiman', new BoxGeometry(0.1, 0.14, 0.25), local(point, q, x + 0.2, 0.07, 0.3));
  const jaw = movingPart(group, point, q, 0.45, 0.2, -0.1, [
    mesh(new BoxGeometry(0.26, 0.1, 0.5), mat('caiman'), 0, 0.04, 0.25),
    mesh(new BoxGeometry(0.22, 0.03, 0.45), mat('caimanMouth'), 0, -0.02, 0.24),
    ...[-1, 1].map((k) => mesh(new IcosahedronGeometry(0.04, 0), mat('caimanEye'), k * 0.08, 0.12, 0.05)),
  ]);
  add('caiman', new BoxGeometry(0.24, 0.08, 0.5), local(point, q, 0.45, 0.12, 0.15)); // the lower jaw
  return [{ part: jaw, base: q.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.15)), axis: new Vector3(1, 0, 0), swing: 0.25, period: 5.5 }];
}

/** A jaguar resting on the bank, sitting up like a sphinx, its head turning (Amazon Water Run; a figure). */
function jaguar(add, mat, group, point, q) {
  add('jaguar', new BoxGeometry(0.5, 0.42, 1.0), local(point, q, 0, 0.3, -0.1));
  add('jaguarPale', new BoxGeometry(0.4, 0.1, 0.9), local(point, q, 0, 0.1, -0.1));
  for (const [x, z] of [[-0.12, 0.2], [0.18, -0.35], [-0.15, -0.45], [0.12, 0.05]]) add('jaguarSpot', new BoxGeometry(0.12, 0.02, 0.12), local(point, q, x, 0.52, z));
  for (const x of [-0.14, 0.14]) add('jaguar', new BoxGeometry(0.12, 0.1, 0.45), local(point, q, x, 0.06, 0.55));   // front paws
  add('jaguar', new CylinderGeometry(0.05, 0.07, 0.8, 5), local(point, q, 0.25, 0.08, -0.55).multiply(new Matrix4().makeRotationX(Math.PI / 2 - 0.2)));
  const head = movingPart(group, point, q, 0, 0.62, 0.42, [
    mesh(new BoxGeometry(0.32, 0.26, 0.3), mat('jaguar')),
    mesh(new BoxGeometry(0.18, 0.12, 0.12), mat('jaguarPale'), 0, -0.06, 0.18),
    ...[-1, 1].map((k) => mesh(new ConeGeometry(0.05, 0.1, 4), mat('jaguar'), k * 0.11, 0.16, -0.04)),
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.45, period: 4.4 }];
}

/** A river marker stake: a bamboo pole with a strip of red cloth, as river pilots mark the channel (Amazon Water Run's slalom poles). */
function riverStake(add, mat, group, point, q, { height, l }) {
  add('bamboo', new CylinderGeometry(0.04, 0.05, height + 0.3, 5), local(point, q, 0, (height + 0.3) / 2, 0));
  for (let k = 0; k < 3; k += 1) add('logBark', new CylinderGeometry(0.055, 0.055, 0.04, 5), local(point, q, 0, 0.4 + k * 0.45, 0));
  const side = l >= 0 ? 1 : -1;
  add('gateRed', new BoxGeometry(0.4, 0.12, 0.02), local(point, q, side * 0.22, height + 0.12, 0).multiply(new Matrix4().makeRotationZ(-side * 0.3)));
  return [];
}

/** A football on the track, rocking gently in place (Rio Jungle Rumble's blocks): white with dark patches. */
function football(add, mat, group, point, q, size = {}) {
  const r = Math.min(0.7, (size.radius ?? 0.75) - 0.05);
  const dark = Math.round(((size.l ?? 0) + 1) * 5) % 2 ? 'ballBlack' : 'ballGreen';
  add('ballBlack', new CylinderGeometry(r * 0.6, r * 0.6, 0.02, 12, 1, true), local(point, q, 0, 0.02, 0)); // the dent it sits in
  const ball = movingPart(group, point, q, 0, r, 0, [
    mesh(new IcosahedronGeometry(r, 1), mat('ballWhite')),
    ...[[0, 1, 0], [0.9, 0.3, 0.3], [-0.6, 0.2, 0.8], [0.2, -0.4, -0.9], [-0.8, -0.3, -0.5], [0.5, 0.5, -0.7]].map(([x, y, z]) => {
      const n = new Vector3(x, y, z).normalize();
      return mesh(new IcosahedronGeometry(r * 0.32, 0), mat(dark), n.x * r * 0.86, n.y * r * 0.86, n.z * r * 0.86, 1, 1, 1);
    }),
  ]);
  return [{ part: ball, base: q.clone(), axis: new Vector3(1, 0, 0), swing: 0.15, period: 1.8 }];
}

/** A football corner flag: a white pole with a yellow flag (Rio Jungle Rumble's slalom poles). */
function cornerFlag(add, mat, group, point, q, { height, l }) {
  add('flagPole', new CylinderGeometry(0.035, 0.045, height + 0.3, 6), local(point, q, 0, (height + 0.3) / 2, 0));
  const side = l >= 0 ? 1 : -1;
  add('flagYellow', new BoxGeometry(0.45, 0.32, 0.02), local(point, q, side * 0.24, height + 0.1, 0));
  return [];
}

/** A surfer standing at the edge, a surfboard stood up beside them (Rio Jungle Rumble's curtain). */
function surfer(add, mat, group, point, q) {
  const k = Math.round((point.x * 3.1 + point.z * 1.7) * 10) % 3;
  for (const x of [-0.12, 0.12]) add('surferSkin', new BoxGeometry(0.16, 0.8, 0.18), local(point, q, x, 0.4, 0));
  add('surferShorts', new BoxGeometry(0.4, 0.3, 0.24), local(point, q, 0, 0.82, 0));
  add('surferSkin', new BoxGeometry(0.44, 0.55, 0.24), local(point, q, 0, 1.25, 0));
  add('surferSkin', new SphereGeometry(0.15, 8, 6), local(point, q, 0, 1.68, 0));
  add('surferHair', new SphereGeometry(0.16, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), local(point, q, 0, 1.7, 0));
  add(['board1', 'board2', 'board3'][(k + 3) % 3], new BoxGeometry(0.5, 2.0, 0.07), local(point, q, 0.42, 1.0, 0.05).multiply(new Matrix4().makeRotationZ(0.08)));
  return [];
}

/** A monkey on a low branch, scratching its head and looking round (Rio Jungle Rumble; a figure beside the track). */
function monkey(add, mat, group, point, q) {
  add('branch', new CylinderGeometry(0.08, 0.1, 1.6, 6), local(point, q, 0, 0.9, 0).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  add('branch', new CylinderGeometry(0.1, 0.12, 0.9, 6), local(point, q, -0.6, 0.45, 0));
  add('leafGreen', new IcosahedronGeometry(0.5, 0), local(point, q, -0.6, 1.3, -0.1, 1.2, 0.8, 1));
  add('monkey', new IcosahedronGeometry(0.2, 1), local(point, q, 0.15, 1.18, 0, 0.9, 1.2, 0.8));          // body, sitting on the branch
  add('monkey', new CylinderGeometry(0.03, 0.04, 0.7, 5), local(point, q, 0.3, 0.75, -0.1).multiply(new Matrix4().makeRotationZ(0.3))); // its tail hanging down
  const head = movingPart(group, point, q, 0.15, 1.5, 0.02, [
    mesh(new IcosahedronGeometry(0.14, 1), mat('monkey')),
    mesh(new IcosahedronGeometry(0.09, 0), mat('monkeyFace'), 0, -0.02, 0.09, 1, 0.9, 0.6),
    ...[-1, 1].map((k) => mesh(new IcosahedronGeometry(0.05, 0), mat('monkeyFace'), k * 0.14, 0.02, 0)),
    mesh(new BoxGeometry(0.06, 0.28, 0.06), mat('monkey'), 0.16, 0.08, 0.02).rotateZ(-0.8), // the scratching arm
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(0, 1, 0), swing: 0.6, period: 2.8 }];
}

/** A red paper lantern on a slim post (China Wall Twister's slalom poles). */
function lanternPole(add, mat, group, point, q, { height }) {
  add('lanternPost', new CylinderGeometry(0.04, 0.06, height + 0.6, 6), local(point, q, 0, (height + 0.6) / 2, 0));
  add('lanternRed', new SphereGeometry(0.22, 10, 8), local(point, q, 0, height + 0.85, 0, 1, 1.25, 1));
  add('lanternGold', new CylinderGeometry(0.1, 0.1, 0.06, 8), local(point, q, 0, height + 1.15, 0));
  add('lanternGold', new BoxGeometry(0.04, 0.3, 0.04), local(point, q, 0, height + 0.45, 0));
  return [];
}

/** A Xiangqi piece lying on the board: a round wooden disc ringed in red or black (no characters). */
function xiangqiPiece(add, mat, group, point, q, { radius, at, l = 0 }) {
  const red = l ? l > 0 : Math.round(at * 991) % 2 === 1; // (a pair across the channel: one of each side's)
  add('xqWood', new CylinderGeometry(radius, radius, radius * 0.5, 16), local(point, q, 0, radius * 0.25, 0));
  add(red ? 'xqRed' : 'xqBlack', new CylinderGeometry(radius * 0.72, radius * 0.72, radius * 0.52, 16, 1, true), local(point, q, 0, radius * 0.25, 0));
  add(red ? 'xqRed' : 'xqBlack', new CylinderGeometry(radius * 0.3, radius * 0.3, radius * 0.53, 8), local(point, q, 0, radius * 0.25, 0));
  return [];
}

/** China Wall Twister's fortune cat, sitting just beyond the rim (its raised paw, waving into the high line, is the arm). */
function fortuneCatBody(add, base, q) {
  add('catWhite', new IcosahedronGeometry(0.9, 1), local(base, q, 0, 1.0, 0, 1, 1.15, 0.9));          // body, sitting up
  add('catWhite', new IcosahedronGeometry(0.75, 1), local(base, q, 0, 2.3, 0.05));                     // the big round head
  for (const x of [-0.45, 0.45]) {
    add('catWhite', new ConeGeometry(0.25, 0.45, 4), local(base, q, x, 3.0, 0));
    add('catEar', new ConeGeometry(0.14, 0.3, 4), local(base, q, x, 2.98, 0.08));
  }
  add('catRed', new CylinderGeometry(0.62, 0.62, 0.12, 14), local(base, q, 0, 1.75, 0));               // the red collar
  add('catGold', new IcosahedronGeometry(0.2, 0), local(base, q, 0, 1.6, 0.6));                        // its bell
  add('catGold', new BoxGeometry(0.7, 0.45, 0.12), local(base, q, -0.4, 1.0, 0.75));                   // the gold coin it holds
  for (const x of [-0.25, 0.25]) add('xqBlack', new IcosahedronGeometry(0.07, 0), local(base, q, x, 2.4, 0.7));
}

/** A Paris street lamp: a dark green iron post and its lantern (Paris Eiffel Tower Run's slalom poles). */
function streetLamp(add, mat, group, point, q, { height }) {
  const h = height + 1.6;
  add('lampGreen', new CylinderGeometry(0.06, 0.13, h, 8), local(point, q, 0, h / 2, 0));
  add('lampGreen', new CylinderGeometry(0.14, 0.14, 0.25, 8), local(point, q, 0, 0.12, 0));
  add('lampGlass', new CylinderGeometry(0.2, 0.12, 0.45, 6), local(point, q, 0, h + 0.2, 0));
  add('lampGreen', new ConeGeometry(0.26, 0.25, 6), local(point, q, 0, h + 0.55, 0));
  return [];
}

/** A street artist's easel with a half-painted canvas, standing on the high line (Paris; a curtain). */
function easel(add, mat, group, point, q) {
  for (const x of [-0.28, 0.28]) add('easelWood', new BoxGeometry(0.05, 1.7, 0.05), local(point, q, x, 0.82, 0.1).multiply(new Matrix4().makeRotationZ(-x * 0.25)));
  add('easelWood', new BoxGeometry(0.05, 1.7, 0.05), local(point, q, 0, 0.8, -0.3).multiply(new Matrix4().makeRotationX(-0.35)));
  add('easelWood', new BoxGeometry(0.7, 0.05, 0.08), local(point, q, 0, 0.85, 0.12));
  add('canvasWhite', new BoxGeometry(0.8, 0.65, 0.04), local(point, q, 0, 1.22, 0.14));
  add('paintBlue', new BoxGeometry(0.7, 0.2, 0.01), local(point, q, 0, 1.38, 0.165));
  add('paintYellow', new IcosahedronGeometry(0.1, 0), local(point, q, 0.18, 1.2, 0.165, 1, 1, 0.1));
  add('paintRed', new BoxGeometry(0.3, 0.12, 0.01), local(point, q, -0.15, 1.05, 0.165));
  return [];
}

/** A pigeon pecking at the ground, its head bobbing (Paris; a figure beside the track). */
function pigeon(add, mat, group, point, q) {
  add('pigeonGrey', new IcosahedronGeometry(0.13, 1), local(point, q, 0, 0.14, 0, 0.85, 0.8, 1.3));
  add('pigeonDark', new BoxGeometry(0.1, 0.03, 0.16), local(point, q, 0, 0.15, -0.2));                   // tail
  for (const x of [-0.04, 0.04]) add('beak', new BoxGeometry(0.015, 0.06, 0.015), local(point, q, x, 0.03, 0.02));
  const head = movingPart(group, point, q, 0, 0.24, 0.1, [
    mesh(new IcosahedronGeometry(0.06, 0), mat('pigeonNeck'), 0, 0, 0.04),
    mesh(new ConeGeometry(0.015, 0.05, 4), mat('beak'), 0, -0.01, 0.11).rotateX(Math.PI / 2),
  ]);
  return [{ part: head, base: q.clone(), axis: new Vector3(1, 0, 0), swing: 0.5, period: 0.7 }];
}

/** A round Go stone lying on the board, black or white (China Wall Twister's board-game run). */
function goStone(add, mat, group, point, q, { radius, at, l = 0 }) {
  const white = l ? l > 0 : Math.round(at * 997) % 2 === 1; // (a pair across the channel: one black, one white)
  add(white ? 'goWhite' : 'goBlack', new IcosahedronGeometry(radius, 2), local(point, q, 0, radius * 0.42, 0, 1, 0.42, 1));
  return [];
}

// ── Grand Prix ──────────────────────────────────────────────────────────────

/** A stack of three racing tyres, a red or white band painted round the middle one (Grand Prix blocks). */
function tyreStack(add, mat, group, point, q, { radius, at }) {
  const r = radius * 0.95;
  const band = Math.round(at * 977) % 2 ? 'tyreBandRed' : 'tyreBandWhite';
  for (let k = 0; k < 3; k += 1) {
    add('tyreBlack', new CylinderGeometry(r, r, 0.36, 12), local(point, q, 0, 0.2 + k * 0.38, 0));
    add(k === 1 ? band : 'tyreBlack', new CylinderGeometry(r * 1.01, r * 1.01, 0.1, 12, 1, true), local(point, q, 0, 0.2 + k * 0.38, 0));
  }
  add('coneBase', new CylinderGeometry(r * 0.55, r * 0.55, 0.02, 10), local(point, q, 0, 0.39 + 2 * 0.38, 0)); // the hole down the middle
  return [];
}

/** An orange traffic cone with a white reflective band, on a square black base (a Grand Prix chicane's slalom poles). */
function trafficCone(add, mat, group, point, q, { height }) {
  const h = Math.max(0.9, height * 0.7);
  // (Slim: no wider than the slalom pole's footprint, so what you see is what the marbles glance off.)
  add('coneBase', new BoxGeometry(0.26, 0.06, 0.26), local(point, q, 0, 0.03, 0));
  add('coneOrange', new ConeGeometry(0.16, h, 10), local(point, q, 0, 0.06 + h / 2, 0));
  add('coneWhite', new CylinderGeometry(0.085, 0.11, h * 0.16, 10, 1, true), local(point, q, 0, 0.06 + h * 0.48, 0));
  return [];
}

/** A safety car with no maker's badge: white, a chequer of yellow and blue down its flanks, a light bar on the roof (parked). */
function safetyCar(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.95;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.min(len, 4.7);
  for (let n = 0; n < Math.max(1, Math.floor(len / 4.7)); n += 1) {
    const z = -len / 2 + L / 2 + n * L;
    for (const x of [-0.85, 0.85]) for (const dz of [-1.45, 1.45]) add('tyreBlack', new CylinderGeometry(0.34, 0.34, 0.25, 12), local(centre, q, x, 0.34, z + dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add('safetyWhite', new BoxGeometry(1.9, 0.55, L - 0.2), local(centre, q, 0, 0.6, z));
    add('safetyWhite', new BoxGeometry(1.6, 0.42, L * 0.42), local(centre, q, 0, 1.08, z - 0.15));
    add('carGlass', new BoxGeometry(1.52, 0.34, L * 0.4), local(centre, q, 0, 1.1, z - 0.15));
    for (const x of [-0.96, 0.96]) {
      for (let k = 0; k < 6; k += 1) add(k % 2 ? 'safetyBlue' : 'safetyStripe', new BoxGeometry(0.02, 0.22, (L - 0.6) / 6), local(centre, q, x, 0.62, z - (L - 0.6) / 2 + ((k + 0.5) * (L - 0.6)) / 6));
    }
    add('carChrome', new BoxGeometry(1.2, 0.1, 0.25), local(centre, q, 0, 1.34, z - 0.15));
    add('lightAmber', new BoxGeometry(0.45, 0.14, 0.22), local(centre, q, -0.32, 1.42, z - 0.15));
    add('lightGreen', new BoxGeometry(0.45, 0.14, 0.22), local(centre, q, 0.32, 1.42, z - 0.15));
  }
  return [];
}

/** A simit seller's cart: a red cart with a glass case of sesame rings on top, two big wheels, a sunshade (Istanbul; parked). */
function simitCart(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.6;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(2.4, len - 0.4);
  add('simitRed', new BoxGeometry(W, 0.9, L), local(centre, q, 0, 0.95, 0));
  add('carGlass', new BoxGeometry(W - 0.2, 0.6, L - 0.3), local(centre, q, 0, 1.7, 0));
  add('simitRed', new BoxGeometry(W, 0.08, L), local(centre, q, 0, 2.04, 0));
  for (let k = 0; k < 4; k += 1) add('simit', new CylinderGeometry(0.28, 0.28, 0.1, 10), local(centre, q, (k % 2 ? -0.35 : 0.35), 2.14, -L / 4 + Math.floor(k / 2) * (L / 2)));
  for (const x of [-W / 2 - 0.05, W / 2 + 0.05]) add('tyreBlack', new CylinderGeometry(0.5, 0.5, 0.1, 12), local(centre, q, x, 0.5, 0).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  add('simitWood', new CylinderGeometry(0.04, 0.04, 1.6, 5), local(centre, q, 0, 2.8, L / 2 - 0.3));
  add('simitShade', new ConeGeometry(1.3, 0.5, 8), local(centre, q, 0, 3.7, L / 2 - 0.3));
  return [];
}

/** A yellow danfo minibus with black bands, parked at the edge (Lagos; parked). */
function danfoBus(add, mat, group, rimCentre, q, { len, width, drop = 0 }, body = 'danfoYellow', bands = ['danfoBlack', 'danfoBlack']) {
  const W = 2;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(4, len - 0.2);
  for (const x of [-0.9, 0.9]) for (const dz of [-L / 2 + 0.9, L / 2 - 0.9]) add('tyreBlack', new CylinderGeometry(0.4, 0.4, 0.3, 12), local(centre, q, x, 0.4, dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  add(body, new BoxGeometry(W, 1.9, L), local(centre, q, 0, 1.45, 0));
  add('carGlass', new BoxGeometry(W + 0.02, 0.7, L - 1.2), local(centre, q, 0, 1.95, -0.2));
  for (const [k, y] of [0.85, 1.45].entries()) add(bands[k], new BoxGeometry(W + 0.04, 0.16, L + 0.02), local(centre, q, 0, y, 0));
  add(body, new BoxGeometry(W - 0.2, 0.3, L - 0.6), local(centre, q, 0, 2.55, 0));
  return [];
}

/** An auto-rickshaw: a three-wheeled yellow-and-green cab with a black canopy (Delhi; parked). */
function autoRickshaw(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.4;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(2.6, len - 0.4);
  for (let n = 0; n < Math.max(1, Math.floor(len / 2.8)); n += 1) {
    const z = -len / 2 + L / Math.max(1, Math.floor(len / 2.8)) * (n + 0.5);
    const l = Math.min(2.6, L);
    add('rickshawGreen', new BoxGeometry(W, 0.7, l), local(centre, q, 0, 0.75, z));
    add('rickshawYellow', new BoxGeometry(W - 0.1, 0.9, l * 0.55), local(centre, q, 0, 1.5, z - l * 0.15));
    add('danfoBlack', new BoxGeometry(W + 0.1, 0.12, l * 0.75), local(centre, q, 0, 2.05, z - l * 0.05));
    add('tyreBlack', new CylinderGeometry(0.3, 0.3, 0.2, 10), local(centre, q, 0, 0.3, z + l / 2 - 0.3).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    for (const x of [-0.6, 0.6]) add('tyreBlack', new CylinderGeometry(0.3, 0.3, 0.2, 10), local(centre, q, x, 0.3, z - l / 2 + 0.4).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  }
  return [];
}

/** A desert support truck with no maker's name: sand-coloured, a cab and a covered load, big tyres (Sahara; parked). */
function supportTruck(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 2.3;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(5, len - 0.2);
  for (const x of [-1, 1]) for (const dz of [-L / 2 + 1, -L / 2 + 2.2, L / 2 - 1]) add('tyreBlack', new CylinderGeometry(0.55, 0.55, 0.4, 12), local(centre, q, x, 0.55, dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  add('truckSand', new BoxGeometry(W, 0.6, L), local(centre, q, 0, 1.1, 0));
  add('truckSand', new BoxGeometry(W, 1.6, 2), local(centre, q, 0, 2.1, L / 2 - 1));
  add('carGlass', new BoxGeometry(W - 0.2, 0.6, 0.1), local(centre, q, 0, 2.4, L / 2 + 0.01));
  add('truckCanvas', new BoxGeometry(W, 1.8, L - 2.4), local(centre, q, 0, 2.3, -1.1));
  add('rallyOrange', new BoxGeometry(W + 0.02, 0.2, L - 2.4), local(centre, q, 0, 1.5, -1.1));
  return [];
}

// ── Our fantasy worlds (Elderglade, Frostmere, Wyrmwood Hollow) ─────────────

/** A giant toadstool: a pale stalk and a broad red cap spotted white, well above the marbles (Elderglade; a block). */
function mushroom(add, mat, group, point, q, { radius, at }) {
  const r = radius * 0.5;
  const red = Math.round(at * 991) % 2 ? 'mushroomRed' : 'mushroomGold';
  add('mushroomStalk', new CylinderGeometry(r * 0.8, r, 1.3, 9), local(point, q, 0, 0.65, 0));
  add(red, new SphereGeometry(radius * 1.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), local(point, q, 0, 1.25, 0, 1, 0.55, 1));
  for (let k = 0; k < 5; k += 1) {
    const a = (k / 5) * Math.PI * 2;
    add('mushroomSpot', new IcosahedronGeometry(0.13, 0), local(point, q, Math.cos(a) * radius * 0.7, 1.55, Math.sin(a) * radius * 0.7));
  }
  return [];
}

/** A glowing crystal post: a six-sided pale crystal with a sharp tip (Elderglade's slalom poles). */
function crystalPost(add, mat, group, point, q, { height }) {
  add('crystal', new CylinderGeometry(0.1, 0.15, height, 6), local(point, q, 0, height / 2, 0));
  add('crystalTip', new ConeGeometry(0.1, 0.45, 6), local(point, q, 0, height + 0.22, 0));
  return [];
}

/** A friendly forest stag beyond the rim (its neck and head, lowering the antlers into the high line, are the arm). */
function stagBody(add, base, q) {
  add('stag', new BoxGeometry(1.1, 1.2, 2.4), local(base, q, 0, 1.6, -0.4));
  for (const x of [-0.35, 0.35]) for (const z of [-1.3, 0.5]) add('stag', new BoxGeometry(0.2, 1.1, 0.2), local(base, q, x, 0.55, z));
  add('stagPale', new BoxGeometry(0.9, 0.5, 0.6), local(base, q, 0, 1.3, -1.6));
  for (const x of [-1, 1]) {
    add('antler', new BoxGeometry(0.1, 1.2, 0.1), local(base, q, x * 0.35, 3.2, 0.9).multiply(new Matrix4().makeRotationZ(-x * 0.5)));
    add('antler', new BoxGeometry(0.08, 0.6, 0.08), local(base, q, x * 0.6, 3.4, 0.7).multiply(new Matrix4().makeRotationZ(-x * 1.1)));
  }
}

/** A snowball as big as a boulder (Frostmere; a block). */
function giantSnowball(add, mat, group, point, q, { radius }) {
  add('snowball', new IcosahedronGeometry(radius * 0.98, 1), local(point, q, 0, radius * 0.95, 0));
  add('snowballShade', new IcosahedronGeometry(radius * 0.5, 0), local(point, q, radius * 0.3, radius * 1.5, radius * 0.2));
  return [];
}

/** An ice lantern on a post of clear ice, its flame glowing inside (Frostmere's slalom poles). */
function iceLantern(add, mat, group, point, q, { height }) {
  add('iceClear', new CylinderGeometry(0.08, 0.13, height, 6), local(point, q, 0, height / 2, 0));
  add('iceClear', new CylinderGeometry(0.2, 0.16, 0.45, 6), local(point, q, 0, height + 0.22, 0));
  add('lanternGlow', new IcosahedronGeometry(0.11, 0), local(point, q, 0, height + 0.22, 0));
  return [];
}

/** A big friendly snow troll beyond the rim, shaggy and white-blue (its arm, swinging into the high line, is the arm). */
function snowTrollBody(add, base, q) {
  add('troll', new IcosahedronGeometry(1.4, 1), local(base, q, 0, 1.6, 0, 1, 1.25, 0.9));
  add('troll', new IcosahedronGeometry(0.85, 1), local(base, q, 0, 3.6, 0.15));
  add('trollFace', new IcosahedronGeometry(0.45, 0), local(base, q, 0, 3.5, 0.75, 1, 0.8, 0.6));
  for (const x of [-0.3, 0.3]) add('xqBlack', new IcosahedronGeometry(0.1, 0), local(base, q, x, 3.75, 0.85));
  for (const x of [-0.6, 0.6]) add('troll', new BoxGeometry(0.6, 1.2, 0.6), local(base, q, x, 0.5, 0));
}

/** A mossy boulder off the fjord cliffs (Sognefjord; a block). */
function mossyBoulder(add, mat, group, point, q, { radius, at }) {
  const turn = (Math.round(at * 991) % 7) * 0.4;
  add('fjordRock', new IcosahedronGeometry(radius * 1.05, 0), local(point, q, 0, radius * 0.9, 0, 1, 0.85, 1).multiply(new Matrix4().makeRotationY(turn)));
  add('fjordMoss', new IcosahedronGeometry(radius * 0.75, 0), local(point, q, 0.1, radius * 1.45, 0, 1, 0.35, 1));
  return [];
}

/** A fishing-net pole: a wooden post with a net hung from it and a red float (Sognefjord's slalom poles). */
function netPole(add, mat, group, point, q, { height }) {
  add('netPole', new CylinderGeometry(0.09, 0.13, height, 6), local(point, q, 0, height / 2, 0));
  // (The net and its float hang above the marbles, so the pole alone is in their way.)
  add('netCord', new BoxGeometry(0.03, 0.5, 0.22), local(point, q, 0, height * 0.86, 0.14));
  add('netFloat', new IcosahedronGeometry(0.09, 0), local(point, q, 0, height * 0.76, 0.12));
  return [];
}

/** A big stone troll beside the track, moss on his shoulders (Sognefjord's hairpin; his arm swings in). */
function fjordTrollBody(add, base, q) {
  add('fjordTroll', new IcosahedronGeometry(1.4, 1), local(base, q, 0, 1.6, 0, 1, 1.25, 0.9));
  add('fjordTroll', new IcosahedronGeometry(0.85, 1), local(base, q, 0, 3.6, 0.15));
  add('fjordTrollMoss', new IcosahedronGeometry(0.9, 0), local(base, q, 0, 2.7, -0.1, 1.4, 0.35, 1));
  add('trollNose', new IcosahedronGeometry(0.32, 0), local(base, q, 0, 3.45, 0.95, 1, 0.9, 1.4));
  for (const x of [-0.3, 0.3]) add('xqBlack', new IcosahedronGeometry(0.1, 0), local(base, q, x, 3.8, 0.85));
  for (const x of [-0.6, 0.6]) add('fjordTroll', new BoxGeometry(0.6, 1.2, 0.6), local(base, q, x, 0.5, 0));
}

/** A tumbling barrel, on its side (Phantom Peak; a block). */
function barrel(add, mat, group, point, q, { radius, at }) {
  const r = radius * 0.7;
  const roll = (Math.round(at * 991) % 6) * 0.5;
  const lie = new Matrix4().makeRotationZ(Math.PI / 2).premultiply(new Matrix4().makeRotationY(roll));
  add('barrelWood', new CylinderGeometry(r, r, r * 2.2, 10), local(point, q, 0, r, 0).multiply(lie));
  for (const y of [-0.7, 0, 0.7]) add('barrelHoop', new CylinderGeometry(r * 1.04, r * 1.04, 0.12, 10), local(point, q, 0, r, 0).multiply(lie).multiply(new Matrix4().makeTranslation(0, y * r, 0)));
  return [];
}

/** A leaning tombstone, mossy at its foot (Phantom Peak's slalom poles). */
function tombstone(add, mat, group, point, q, { height, at }) {
  const h = height * 0.85;
  const tilt = ((Math.round(at * 997) % 5) - 2) * 0.025;
  add('tombstone', new BoxGeometry(0.26, h, 0.12), local(point, q, 0, h / 2, 0).multiply(new Matrix4().makeRotationZ(tilt)));
  add('tombstone', new CylinderGeometry(0.13, 0.13, 0.12, 8, 1, false, 0, Math.PI), local(point, q, 0, h, 0).multiply(new Matrix4().makeRotationX(Math.PI / 2)).multiply(new Matrix4().makeRotationZ(tilt)));
  add('tombMoss', new BoxGeometry(0.26, 0.1, 0.16), local(point, q, 0, 0.06, 0));
  return [];
}

/** A carved park totem, its painted face grinning, one arm swinging (Phantom Peak; a swipe). */
function parkTotemBody(add, base, q) {
  add('totemWood', new CylinderGeometry(0.9, 1.1, 5.2, 8), local(base, q, 0, 2.6, 0));
  for (const y of [1.4, 3.6]) {
    add('totemFace', new BoxGeometry(1.5, 1.2, 0.3), local(base, q, 0, y, 0.95));
    for (const x of [-0.35, 0.35]) add('totemEye', new IcosahedronGeometry(0.18, 0), local(base, q, x, y + 0.25, 1.12));
  }
  add('totemFace', new ConeGeometry(1.3, 1.2, 6), local(base, q, 0, 5.8, 0));
}

/** A pine cone the size of a boulder, its scales in rings (Collserola Run; a block). */
function pineCone(add, mat, group, point, q, { radius, at }) {
  const r = radius * 0.75;
  const tilt = (Math.round(at * 983) % 4) * 0.4;
  const lie = new Matrix4().makeRotationZ(Math.PI / 2 - 0.25).premultiply(new Matrix4().makeRotationY(tilt));
  for (let k = 0; k < 5; k += 1) {
    const rr = r * (1 - Math.abs(k - 1.6) * 0.2);
    add(k % 2 ? 'pineCone' : 'pineConeTip', new ConeGeometry(rr, r * 0.7, 9), local(point, q, 0, r * 0.95, 0).multiply(lie).multiply(new Matrix4().makeTranslation(0, (k - 2) * r * 0.42, 0)));
  }
  return [];
}

/** A twisting Gaudí rooftop chimney in trencadís tiles; its swinging arm is a mosaic spiral (Collserola Run; a swipe). */
function gaudiChimneyBody(add, base, q) {
  const tiles = ['tileBlue', 'tileYellow', 'tileGreen', 'tileRed', 'tileWhite'];
  for (let k = 0; k < 6; k += 1) {
    add(tiles[k % tiles.length], new CylinderGeometry(0.75 - k * 0.04, 0.85 - k * 0.04, 0.9, 6), local(base, q, 0, 0.45 + k * 0.9, 0).multiply(new Matrix4().makeRotationY(k * 0.5)));
  }
  add('tileWhite', new IcosahedronGeometry(0.75, 0), local(base, q, 0, 6, 0));
  add('tileRed', new ConeGeometry(0.4, 0.9, 6), local(base, q, 0, 6.9, 0));
}

/** A grizzly bear reared up on its hind legs, one great paw swiping (Whistler Spins; a swipe). */
function grizzlyBody(add, base, q) {
  add('grizzly', new IcosahedronGeometry(1.3, 1), local(base, q, 0, 1.7, 0, 1, 1.3, 0.85));
  add('grizzly', new IcosahedronGeometry(0.75, 1), local(base, q, 0, 3.5, 0.2));
  add('grizzlyMuzzle', new IcosahedronGeometry(0.34, 0), local(base, q, 0, 3.35, 0.85, 1, 0.8, 1.2));
  for (const x of [-0.45, 0.45]) add('grizzlyDark', new IcosahedronGeometry(0.22, 0), local(base, q, x, 4.1, 0.15));
  for (const x of [-0.6, 0.6]) add('grizzlyDark', new BoxGeometry(0.6, 1, 0.7), local(base, q, x, 0.5, 0));
}

/** A pharaoh's statue on its plinth, striped headdress, one great stone arm swinging (Pyramid Run; a swipe). */
function pharaohStatueBody(add, base, q) {
  add('statueStone', new BoxGeometry(1.8, 0.8, 1.8), local(base, q, 0, 0.4, 0));
  add('statueStone', new BoxGeometry(1.3, 2.6, 0.9), local(base, q, 0, 2.1, 0));
  add('statueStone', new BoxGeometry(0.8, 0.9, 0.8), local(base, q, 0, 3.85, 0.05));
  add('statueStripe', new BoxGeometry(1.3, 1, 0.5), local(base, q, 0, 3.8, -0.3));
  add('statueGold', new BoxGeometry(1.32, 0.2, 0.52), local(base, q, 0, 3.5, -0.3));
}

/** A floating buoy, red and white, bobbing on the line (Ha Long Bay Spins; a block). */
function buoy(add, mat, group, point, q, { radius }) {
  const r = radius * 0.7;
  add('buoyRed', new SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), local(point, q, 0, r * 0.55, 0));
  add('buoyWhite', new CylinderGeometry(r, r * 0.8, r * 0.55, 10), local(point, q, 0, r * 0.28, 0));
  add('buoyRed', new CylinderGeometry(0.08, 0.08, r * 1.2, 5), local(point, q, 0, r * 1.5, 0));
  return [];
}

/** A bamboo mooring pole stuck in the water, a ring of rope round it (Ha Long Bay Spins' poles). */
function mooringPole(add, mat, group, point, q, { height }) {
  const h = height;
  add('bamboo', new CylinderGeometry(0.1, 0.12, h, 6), local(point, q, 0, h / 2, 0));
  for (const y of [0.3, 0.6]) add('bambooDark', new CylinderGeometry(0.13, 0.13, 0.06, 6), local(point, q, 0, h * y, 0));
  return [];
}

/** A river red gum's trunk standing in the flood (Murray Red Gum Run's poles): pale and mottled, stained dark at its foot, a leafy stub on top. */
function redGum(add, mat, group, point, q, { height }) {
  const h = height + 0.6;
  add('gumBark', new CylinderGeometry(0.11, 0.16, h, 7), local(point, q, 0, h / 2, 0));
  add('gumStain', new CylinderGeometry(0.165, 0.17, 0.5, 7), local(point, q, 0, 0.25, 0));
  add('gumLeaf', new IcosahedronGeometry(0.32, 0), local(point, q, 0, h + 0.15, 0));
  return [];
}

/** A fisherman in a conical hat on a basket boat, his long oar sweeping (Ha Long Bay Spins; a swipe). */
function fishermanBody(add, base, q) {
  add('oarWood', new SphereGeometry(1.5, 10, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), local(base, q, 0, 0.9, 0));
  add('fisherShirt', new CylinderGeometry(0.45, 0.55, 1.6, 7), local(base, q, 0, 1.8, 0));
  add('skin', new IcosahedronGeometry(0.36, 1), local(base, q, 0, 2.9, 0));
  add('conicalHat', new ConeGeometry(0.85, 0.5, 10), local(base, q, 0, 3.3, 0));
}

/** A tumbling shipping container, on its side (Hong Kong Crossing; a block). */
function shippingContainer(add, mat, group, point, q, { radius, at }) {
  const r = radius;
  const yaw = (Math.round(at * 977) % 5) * 0.35;
  const c = Math.round(at * 997) % 2 ? 'containerRed' : 'containerBlue';
  add(c, new BoxGeometry(r * 1.0, r * 0.95, r * 1.9), local(point, q, 0, r * 0.48, 0).multiply(new Matrix4().makeRotationY(yaw)));
  for (const z of [-0.6, 0, 0.6]) add('containerRib', new BoxGeometry(r * 1.04, r * 0.99, 0.06), local(point, q, 0, r * 0.48, 0).multiply(new Matrix4().makeRotationY(yaw)).multiply(new Matrix4().makeTranslation(0, 0, z * r)));
  return [];
}

/** A harbour bollard, black with a yellow cap (Hong Kong Crossing's poles). */
function bollard(add, mat, group, point, q, { height }) {
  const h = height * 0.6;
  add('bollard', new CylinderGeometry(0.14, 0.17, h, 8), local(point, q, 0, h / 2, 0));
  add('bollardTop', new CylinderGeometry(0.17, 0.14, 0.12, 8), local(point, q, 0, h + 0.06, 0));
  return [];
}

/** A container crane's leg and cab, its long arm swinging across (Hong Kong Crossing; a swipe). */
function containerCraneBody(add, base, q) {
  for (const x of [-0.7, 0.7]) add('craneRed', new BoxGeometry(0.35, 4.4, 0.35), local(base, q, x, 2.2, 0));
  add('craneRed', new BoxGeometry(1.8, 0.4, 0.5), local(base, q, 0, 4.4, 0));
  add('craneDark', new BoxGeometry(1, 0.9, 0.9), local(base, q, 0, 3.6, 0.5));
}

/** A tall toadstool on a slender stalk (Redwood Forest Run's slalom poles). */
function toadstool(add, mat, group, point, q, { height }) {
  const h = height * 0.85;
  add('toadStalk', new CylinderGeometry(0.1, 0.14, h, 7), local(point, q, 0, h / 2, 0));
  add('toadCap', new SphereGeometry(0.42, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), local(point, q, 0, h, 0));
  for (let k = 0; k < 4; k += 1) add('toadSpot', new IcosahedronGeometry(0.06, 0), local(point, q, Math.cos(k * 1.6) * 0.25, h + 0.22, Math.sin(k * 1.6) * 0.25));
  return [];
}

/** A black bear reared up, one paw swiping (Redwood Forest Run; a swipe). */
function blackBearBody(add, base, q) {
  add('blackBear', new IcosahedronGeometry(1.15, 1), local(base, q, 0, 1.6, 0, 1, 1.25, 0.85));
  add('blackBear', new IcosahedronGeometry(0.65, 1), local(base, q, 0, 3.2, 0.2));
  add('blackBearMuzzle', new IcosahedronGeometry(0.28, 0), local(base, q, 0, 3.05, 0.75, 1, 0.8, 1.2));
  for (const x of [-0.4, 0.4]) add('blackBear', new IcosahedronGeometry(0.2, 0), local(base, q, x, 3.75, 0.15));
  for (const x of [-0.55, 0.55]) add('blackBear', new BoxGeometry(0.55, 1, 0.65), local(base, q, x, 0.5, 0));
}

/** A fallen stone block, mossy, from the ruined walls (Wyrmwood Hollow; a block). */
function stoneBlock(add, mat, group, point, q, { radius, at }) {
  const tilt = (Math.round(at * 997) % 5) * 0.08;
  add('ruinStone', new BoxGeometry(radius * 1.35, 1.0, radius * 1.35), local(point, q, 0, 0.5, 0).multiply(new Matrix4().makeRotationY(tilt)));
  add('moss', new BoxGeometry(radius * 1.0, 0.12, radius * 0.9), local(point, q, 0.1, 1.04, 0.05).multiply(new Matrix4().makeRotationY(tilt)));
  return [];
}

/** A broken pillar: a short fluted column snapped off at a slant (Wyrmwood Hollow's slalom poles). */
function brokenPillar(add, mat, group, point, q, { height }) {
  const h = height * 0.9;
  add('ruinStone', new CylinderGeometry(0.17, 0.19, h, 8), local(point, q, 0, h / 2, 0));
  add('ruinStone', new CylinderGeometry(0.19, 0.19, 0.18, 8), local(point, q, 0, 0.09, 0));
  add('ruinDark', new CylinderGeometry(0.12, 0.17, 0.4, 8), local(point, q, 0.03, h + 0.1, 0).multiply(new Matrix4().makeRotationZ(0.4)));
  return [];
}

/** The sleeping dragon's tail tip beyond the rim, scaled and spined (its tail, sweeping slowly into the high line, is the arm). */
function dragonTailBody(add, base, q) {
  add('dragonScale', new IcosahedronGeometry(1.5, 1), local(base, q, 0, 0.9, -0.6, 1.2, 0.7, 1.4));
  for (let k = 0; k < 4; k += 1) add('dragonSpine', new ConeGeometry(0.25, 0.7, 4), local(base, q, 0, 1.8 - k * 0.12, -1.6 + k * 0.6));
}

/** A TV camera crane on its dolly beyond the rim, an operator at the controls (its boom, swinging in, is the arm; the camera at its tip). */
function cameraCraneBody(add, base, q) {
  add('craneBase', new BoxGeometry(1.6, 0.4, 1.6), local(base, q, 0, 0.3, 0));
  for (const x of [-0.65, 0.65]) for (const z of [-0.65, 0.65]) add('tyreBlack', new CylinderGeometry(0.16, 0.16, 0.12, 8), local(base, q, x, 0.16, z).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  add('craneYellow', new CylinderGeometry(0.16, 0.2, 2.4, 8), local(base, q, 0, 1.7, 0));
  add('craneBase', new BoxGeometry(0.5, 0.5, 0.5), local(base, q, 0, 2.95, 0));
  add('craneBase', new BoxGeometry(0.6, 0.6, 0.6), local(base, q, 0, 2.95, -1.4)); // the counterweight
  add('craneArm', new BoxGeometry(0.12, 0.12, 1.5), local(base, q, 0, 2.95, -0.7));
  add('operatorShirt', new BoxGeometry(0.45, 0.65, 0.3), local(base, q, 0.75, 1.0, -0.6));
  add('operatorSkin', new IcosahedronGeometry(0.15, 0), local(base, q, 0.75, 1.48, -0.6));
  add('tyreBlack', new BoxGeometry(0.5, 0.5, 0.3), local(base, q, 0.75, 0.42, -0.6));
}

/**
 * The kit's costumes by name: where each is placed (`places`: the kind of
 * obstacle it dresses) and how it is built.
 */
// ── Okavango Park ────────────────────────────────────────────────────────────

/** A hippo half out of the water beside the high line, jaws wide; its head lunges in (Okavango Park; a swipe). */
function hippoBody(add, base, q) {
  add('hippo', new IcosahedronGeometry(1.6, 1), local(base, q, 0, 1.2, -0.8, 1.15, 0.85, 1.6));
  for (const x of [-0.7, 0.7]) add('hippo', new CylinderGeometry(0.4, 0.45, 1.2, 7), local(base, q, x, 0.5, 0.2));
  for (const x of [-0.5, 0.5]) add('hippoBelly', new IcosahedronGeometry(0.22, 0), local(base, q, x, 2.4, 0.9)); // ears
}

/** A termite mound: a tall lumpy cone of red earth (Okavango Park; a block). */
function termiteMound(add, mat, group, point, q, { radius, at }) {
  const turn = (Math.round(at * 997) % 5) * 0.6;
  add('termite', new ConeGeometry(radius * 1.05, radius * 3.2, 7), local(point, q, 0, radius * 1.6, 0).multiply(new Matrix4().makeRotationY(turn)));
  add('termiteDark', new IcosahedronGeometry(radius * 0.55, 0), local(point, q, radius * 0.35, radius * 1.1, 0.2));
  add('termite', new ConeGeometry(radius * 0.4, radius * 1.6, 6), local(point, q, -radius * 0.45, radius * 2.2, 0));
  return [];
}

/** A safari vehicle with no maker's name: olive, open-topped with a canvas roof on bars, a spare wheel on the back (Okavango Park; parked). */
function safariJeep(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.9;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(4, len - 0.4);
  for (const x of [-0.85, 0.85]) for (const dz of [-L / 2 + 0.8, L / 2 - 0.8]) add('tyreBlack', new CylinderGeometry(0.45, 0.45, 0.35, 12), local(centre, q, x, 0.45, dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  add('jeep', new BoxGeometry(W, 0.9, L), local(centre, q, 0, 1.05, 0));
  add('carGlass', new BoxGeometry(W - 0.2, 0.5, 0.08), local(centre, q, 0, 1.75, L / 2 - 1.1));
  for (const x of [-0.85, 0.85]) for (const dz of [-L / 2 + 0.3, L / 2 - 1.2]) add('danfoBlack', new BoxGeometry(0.08, 1.1, 0.08), local(centre, q, x, 2.05, dz));
  add('jeepCanvas', new BoxGeometry(W + 0.1, 0.1, L - 1.3), local(centre, q, 0, 2.6, -0.45));
  add('tyreBlack', new CylinderGeometry(0.42, 0.42, 0.3, 12), local(centre, q, 0, 1.3, -L / 2 - 0.15).multiply(new Matrix4().makeRotationX(Math.PI / 2)));
  return [];
}

// ── Kopaonik Spins ───────────────────────────────────────────────────────────

/** A round hay bale on its side, twine round it (Kopaonik Spins; a block). */
function hayBale(add, mat, group, point, q, { radius, at }) {
  const turn = (Math.round(at * 983) % 5) * 0.5;
  add('hay', new CylinderGeometry(radius, radius, radius * 1.3, 12), local(point, q, 0, radius, 0).multiply(new Matrix4().makeRotationY(turn)).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  for (const x of [-0.3, 0.3]) add('hayDark', new CylinderGeometry(radius * 1.01, radius * 1.01, 0.08, 12), local(point, q, 0, radius, 0).multiply(new Matrix4().makeRotationY(turn)).multiply(new Matrix4().makeTranslation(x * radius, 0, 0)).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  return [];
}

/** A split-rail fence post, a short rail stub on top (Kopaonik Spins; a slalom). */
function fencePost(add, mat, group, point, q, { height, l }) {
  add('fencePost', new BoxGeometry(0.14, height + 0.3, 0.14), local(point, q, 0, (height + 0.3) / 2, 0));
  const side = l >= 0 ? 1 : -1;
  add('fencePost', new BoxGeometry(0.6, 0.1, 0.1), local(point, q, side * 0.3, height * 0.8, 0));
  return [];
}

/** A wooden horse cart with its horse, parked at the edge (Kopaonik Spins; parked). */
function horseCart(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.6;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(4.5, len - 0.4);
  const cartL = L * 0.55;
  const z0 = -L / 2 + cartL / 2;
  add('cartWood', new BoxGeometry(W, 0.5, cartL), local(centre, q, 0, 1.0, z0));
  for (const x of [-1, 1]) add('cartWood', new BoxGeometry(0.08, 0.5, cartL), local(centre, q, x * (W / 2), 1.45, z0));
  for (const x of [-0.85, 0.85]) add('tyreBlack', new CylinderGeometry(0.6, 0.6, 0.1, 10), local(centre, q, x, 0.6, z0).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  add('hay', new BoxGeometry(W - 0.3, 0.5, cartL - 0.5), local(centre, q, 0, 1.5, z0));
  const hz = L / 2 - 1.1;
  add('horse', new BoxGeometry(0.7, 0.8, 1.9), local(centre, q, 0, 1.55, hz));
  for (const [x, dz] of [[-0.25, -0.7], [0.25, -0.7], [-0.25, 0.7], [0.25, 0.7]]) add('horse', new BoxGeometry(0.15, 1.15, 0.15), local(centre, q, x, 0.6, hz + dz));
  add('horse', new BoxGeometry(0.4, 0.9, 0.5), local(centre, q, 0, 2.2, hz + 1.0).multiply(new Matrix4().makeRotationX(-0.5)));
  add('horseMane', new BoxGeometry(0.1, 0.6, 0.6), local(centre, q, 0, 2.35, hz + 0.8).multiply(new Matrix4().makeRotationX(-0.5)));
  return [];
}

// ── Nanjing ──────────────────────────────────────────────────────────────────

/** A fallen stone guardian lion on its side (Nanjing; a block). */
function stoneLion(add, mat, group, point, q, { radius, at }) {
  const turn = (Math.round(at * 971) % 5) * 0.7;
  const base = local(point, q, 0, 0, 0).multiply(new Matrix4().makeRotationY(turn));
  const part = (geo, colour, x, y, z, sx = 1, sy = 1, sz = 1) => add(colour, geo, base.clone().multiply(new Matrix4().compose(new Vector3(x, y, z), new Quaternion(), new Vector3(sx, sy, sz))));
  part(new BoxGeometry(radius * 1.6, radius * 1.1, radius * 1.1), 'lionStone', 0, radius * 0.55, 0);
  part(new IcosahedronGeometry(radius * 0.75, 0), 'lionDark', radius * 0.95, radius * 0.9, 0); // the curly mane
  part(new IcosahedronGeometry(radius * 0.45, 0), 'lionStone', radius * 1.45, radius * 0.8, 0);
  return [];
}

/** A ginkgo tree: a slim trunk, its golden autumn crown high above the marbles (Nanjing; a slalom). */
function ginkgoTree(add, mat, group, point, q, { height }) {
  add('ginkgoTrunk', new CylinderGeometry(0.1, 0.14, height + 2.6, 6), local(point, q, 0, (height + 2.6) / 2, 0));
  add('ginkgoLeaf', new IcosahedronGeometry(1.1, 0), local(point, q, 0, height + 3.2, 0, 1, 1.3, 1));
  return [];
}

/** A temple guardian statue in stone armour beyond the rim, a red sash; its arm swings in (Nanjing; a swipe). */
function guardianBody(add, base, q) {
  add('guardianStone', new BoxGeometry(1.6, 1, 1.4), local(base, q, 0, 0.5, 0)); // plinth
  add('guardianStone', new BoxGeometry(1.2, 2.4, 0.9), local(base, q, 0, 2.2, 0));
  add('guardianRed', new BoxGeometry(1.25, 0.3, 0.95), local(base, q, 0, 2.3, 0));
  add('guardianStone', new IcosahedronGeometry(0.5, 0), local(base, q, 0, 3.8, 0));
  add('guardianRed', new ConeGeometry(0.45, 0.6, 6), local(base, q, 0, 4.4, 0));
}

/** A small river ferry tied up at the edge: a white hull with a blue band, a cabin (Nanjing; parked). */
function riverFerry(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 2.2;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(5, len - 0.4);
  add('ferryHull', new BoxGeometry(W, 1, L), local(centre, q, 0, 0.6, 0));
  add('ferryBlue', new BoxGeometry(W + 0.02, 0.25, L + 0.02), local(centre, q, 0, 0.75, 0));
  add('ferryHull', new ConeGeometry(W / 2, 1.6, 4), local(centre, q, 0, 0.6, L / 2 + 0.6).multiply(new Matrix4().makeRotationX(Math.PI / 2)).multiply(new Matrix4().makeRotationY(Math.PI / 4)));
  add('ferryCabin', new BoxGeometry(W - 0.5, 1.3, L * 0.45), local(centre, q, 0, 1.75, -L * 0.1));
  add('carGlass', new BoxGeometry(W - 0.45, 0.4, L * 0.46), local(centre, q, 0, 1.95, -L * 0.1));
  add('ferryBlue', new BoxGeometry(W - 0.3, 0.15, L * 0.5), local(centre, q, 0, 2.5, -L * 0.1));
  return [];
}

// ── The pinball kit: a table's standard pieces, and Multiball Manor's ─────────

/** A pop bumper: a dark base, a lit coloured cap and a white ring round it (pinball; a block). */
function popBumper(add, mat, group, point, q, { radius, at }) {
  const cap = ['bumperRed', 'bumperBlue', 'bumperYellow'][Math.round(at * 997) % 3];
  add('bumperBase', new CylinderGeometry(radius * 1.05, radius * 1.15, radius * 0.6, 14), local(point, q, 0, radius * 0.3, 0));
  add('bumperRing', new CylinderGeometry(radius * 1.12, radius * 1.12, radius * 0.18, 14), local(point, q, 0, radius * 0.7, 0));
  add(cap, new CylinderGeometry(radius * 0.95, radius, radius * 0.7, 14), local(point, q, 0, radius * 1.1, 0));
  add('bumperRing', new CylinderGeometry(radius * 0.55, radius * 0.95, radius * 0.25, 14), local(point, q, 0, radius * 1.55, 0));
  return [];
}

/** A rubber-ringed post (pinball; a slalom pole or a peg). */
function bumperPost(add, mat, group, point, q, { height }) {
  add('chrome', new CylinderGeometry(0.08, 0.1, height + 0.3, 8), local(point, q, 0, (height + 0.3) / 2, 0));
  add('flipperRubber', new CylinderGeometry(0.18, 0.18, 0.14, 10), local(point, q, 0, height * 0.35, 0));
  add('bumperYellow', new CylinderGeometry(0.16, 0.16, 0.2, 10), local(point, q, 0, height + 0.3, 0));
  return [];
}

/** A bank of three drop targets, bright faces up, in a chrome frame (pinball; a block). */
function dropTargets(add, mat, group, point, q, { radius, at }) {
  const face = Math.round(at * 991) % 2 ? 'targetOrange' : 'targetPink';
  add('chrome', new BoxGeometry(radius * 2.2, radius * 0.3, radius * 0.6), local(point, q, 0, radius * 0.15, 0));
  for (const x of [-0.7, 0, 0.7]) add(face, new BoxGeometry(radius * 0.6, radius * 1.4, radius * 0.25), local(point, q, x * radius, radius * 0.9, 0));
  return [];
}

/** A row of standup targets along the edge (pinball; parked). */
function standupTargets(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  add('bumperBase', new BoxGeometry(W, 0.4, len), local(centre, q, 0, 0.2, 0)); // the rail they stand on
  const n = Math.max(2, Math.floor(len / 1.6));
  for (let k = 0; k < n; k += 1) {
    const z = -len / 2 + (len / n) * (k + 0.5);
    add('chrome', new BoxGeometry(0.12, 1.4, 0.12), local(centre, q, -W / 2 + 0.3, 0.9, z));
    add(k % 2 ? 'targetOrange' : 'bumperYellow', new BoxGeometry(0.18, 0.9, 0.9), local(centre, q, -W / 2 + 0.09, 1.4, z)); // faces to the track
  }
  return [];
}

/** A flipper-bat swipe: a short chrome post beyond the rim; the bat is its arm (pinball; a swipe). */
function flipperPostBody(add, base, q) {
  add('chrome', new CylinderGeometry(0.5, 0.6, 2.2, 10), local(base, q, 0, 1.1, 0));
  add('bumperBase', new CylinderGeometry(1.2, 1.2, 0.3, 12), local(base, q, 0, 0.15, 0));
}

/** A tombstone pop bumper: a grey headstone with a glowing ring round its foot (Multiball Manor; a block). */
function tombBumper(add, mat, group, point, q, { radius, at }) {
  const lean = ((Math.round(at * 977) % 3) - 1) * 0.06;
  add('tombGlow', new CylinderGeometry(radius * 1.15, radius * 1.15, radius * 0.18, 14), local(point, q, 0, radius * 0.1, 0));
  add('tombGrey', new BoxGeometry(radius * 1.4, radius * 1.6, radius * 0.5), local(point, q, 0, radius * 0.95, 0).multiply(new Matrix4().makeRotationZ(lean)));
  add('tombGrey', new CylinderGeometry(radius * 0.7, radius * 0.7, radius * 0.5, 12, 1, false, 0, Math.PI), local(point, q, 0, radius * 1.75, 0).multiply(new Matrix4().makeRotationX(Math.PI / 2)).multiply(new Matrix4().makeRotationY(Math.PI / 2)));
  return [];
}

/** A sliding bookcase: tall dark wood, rows of coloured books (Multiball Manor; a block). */
function bookcase(add, mat, group, point, q, { radius, at }) {
  const turn = (Math.round(at * 983) % 3 - 1) * 0.3;
  const base = local(point, q, 0, 0, 0).multiply(new Matrix4().makeRotationY(turn));
  const part = (geo, colour, x, y, z) => add(colour, geo, base.clone().multiply(new Matrix4().makeTranslation(x, y, z)));
  part(new BoxGeometry(radius * 1.8, radius * 2.6, radius * 0.7), 'bookWood', 0, radius * 1.3, 0);
  [0.5, 1.2, 1.9].forEach((y, k) => part(new BoxGeometry(radius * 1.5, radius * 0.45, 0.05), ['bookRed', 'bookGreen', 'bookBlue'][k], 0, radius * y, radius * 0.36));
  return [];
}

/** An iron post beyond the rim from which the chandelier swings (Multiball Manor; a swipe). */
function chandelierBody(add, base, q) {
  add('ironDark', new CylinderGeometry(0.22, 0.3, 6, 8), local(base, q, 0, 3, 0));
  add('ironDark', new BoxGeometry(0.3, 0.3, 2.2), local(base, q, 0, 5.9, 0.9));
}

// ── Wizard Mode ──────────────────────────────────────────────────────────────

/** A shield pop bumper: a round blue-and-gold shield on a lit base (Wizard Mode; a block). */
function shieldBumper(add, mat, group, point, q, { radius }) {
  add('bumperBase', new CylinderGeometry(radius * 1.1, radius * 1.15, radius * 0.5, 14), local(point, q, 0, radius * 0.25, 0));
  add('shieldBlue', new CylinderGeometry(radius * 0.95, radius * 0.95, radius * 0.9, 14), local(point, q, 0, radius * 0.95, 0));
  add('shieldGold', new CylinderGeometry(radius * 1.0, radius * 1.0, radius * 0.16, 14), local(point, q, 0, radius * 1.45, 0));
  add('shieldGold', new BoxGeometry(radius * 0.3, radius * 0.2, radius * 1.6), local(point, q, 0, radius * 1.5, 0));
  return [];
}

/** A wooden catapult parked at the edge, its arm cocked (Wizard Mode; parked). */
function catapult(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 2.2;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.max(4, len - 0.4);
  add('catapultWood', new BoxGeometry(W, 0.5, L), local(centre, q, 0, 0.8, 0));
  for (const x of [-0.9, 0.9]) for (const z of [-L / 2 + 0.6, L / 2 - 0.6]) add('tyreBlack', new CylinderGeometry(0.55, 0.55, 0.25, 10), local(centre, q, x, 0.55, z).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  for (const x of [-0.7, 0.7]) add('catapultWood', new BoxGeometry(0.25, 2.2, 0.25), local(centre, q, x, 2, 0));
  add('catapultWood', new BoxGeometry(0.3, 0.3, L * 0.8), local(centre, q, 0, 2.3, -L * 0.1).multiply(new Matrix4().makeRotationX(0.5)));
  add('lionStone', new IcosahedronGeometry(0.45, 0), local(centre, q, 0, 3.2, -L * 0.42));
  return [];
}

// ── Flipper Spins ────────────────────────────────────────────────────────────

/** A spotlight pop bumper: a black can on a lit ring, its lens glowing (Flipper Spins; a block). */
function spotlightBumper(add, mat, group, point, q, { radius }) {
  add('bumperRing', new CylinderGeometry(radius * 1.12, radius * 1.12, radius * 0.18, 14), local(point, q, 0, radius * 0.1, 0));
  add('wandBlack', new CylinderGeometry(radius * 0.8, radius * 0.95, radius * 1.4, 14), local(point, q, 0, radius * 0.9, 0));
  add('spotlight', new CylinderGeometry(radius * 0.78, radius * 0.78, radius * 0.12, 14), local(point, q, 0, radius * 1.65, 0));
  return [];
}

/** A magician's stand beyond the rim; the wand is its arm (Flipper Spins; a swipe). */
function magicianStandBody(add, base, q) {
  add('wandBlack', new CylinderGeometry(0.5, 0.8, 2.6, 10), local(base, q, 0, 1.3, 0));
  add('curtainRed', new BoxGeometry(1.4, 0.3, 1.4), local(base, q, 0, 2.7, 0));
}

// ── Slingshot Spins ──────────────────────────────────────────────────────────

/** A little saucer pop bumper: a silver disc on a lit base, a green dome (Slingshot Spins; a block). */
function saucerBumper(add, mat, group, point, q, { radius }) {
  add('bumperBase', new CylinderGeometry(radius * 0.8, radius * 0.9, radius * 0.8, 12), local(point, q, 0, radius * 0.4, 0));
  add('saucerSilver', new CylinderGeometry(radius * 1.2, radius * 0.7, radius * 0.45, 14), local(point, q, 0, radius * 1.0, 0));
  add('alienGreen', new SphereGeometry(radius * 0.55, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), local(point, q, 0, radius * 1.2, 0));
  return [];
}

/** A row of saucer standup targets along the edge (Slingshot Spins; parked). */
function saucerTargets(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  add('bumperBase', new BoxGeometry(W, 0.4, len), local(centre, q, 0, 0.2, 0));
  const n = Math.max(2, Math.floor(len / 1.8));
  for (let k = 0; k < n; k += 1) {
    const z = -len / 2 + (len / n) * (k + 0.5);
    add('chrome', new BoxGeometry(0.12, 1.2, 0.12), local(centre, q, -W / 2 + 0.3, 0.8, z));
    add('saucerSilver', new CylinderGeometry(0.7, 0.5, 0.25, 10), local(centre, q, -W / 2 + 0.3, 1.5, z).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
  }
  return [];
}

/** A little alien on a post beyond the rim; its stretchy arm is the swipe (Slingshot Spins; a swipe). */
function alienBody(add, base, q) {
  add('chrome', new CylinderGeometry(0.3, 0.4, 1.6, 8), local(base, q, 0, 0.8, 0));
  add('alienGreen', new IcosahedronGeometry(0.8, 1), local(base, q, 0, 2.2, 0));
  for (const x of [-0.3, 0.3]) add('wandBlack', new IcosahedronGeometry(0.15, 0), local(base, q, x, 2.4, 0.65));
}

// ── Tilt ─────────────────────────────────────────────────────────────────────

/** A milkshake-glass pop bumper: a fluted glass of pink shake, whipped cream and a cherry, on a chrome base (Tilt; a block). */
function milkshakeBumper(add, mat, group, point, q, { radius }) {
  add('chrome', new CylinderGeometry(radius * 1.1, radius * 1.2, radius * 0.25, 14), local(point, q, 0, radius * 0.12, 0));
  add('shakeGlass', new CylinderGeometry(radius * 0.95, radius * 0.6, radius * 1.3, 12), local(point, q, 0, radius * 0.9, 0));
  add('shakePink', new CylinderGeometry(radius * 0.9, radius * 0.65, radius * 1.0, 12), local(point, q, 0, radius * 0.95, 0));
  add('bumperRing', new IcosahedronGeometry(radius * 0.7, 1), local(point, q, 0, radius * 1.65, 0));
  add('cherry', new IcosahedronGeometry(radius * 0.22, 1), local(point, q, 0, radius * 2.25, 0));
  add('jukeNeon', new CylinderGeometry(radius * 0.06, radius * 0.06, radius * 1.6, 6), local(point, q, radius * 0.35, radius * 2.0, 0).multiply(new Matrix4().makeRotationZ(-0.35)));
  return [];
}

/** A row of jukeboxes along the edge: rounded wooden cabinets, glowing amber arches and chrome grilles, facing the track (Tilt; parked). */
function jukeboxes(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  add('bumperBase', new BoxGeometry(W, 0.3, len), local(centre, q, 0, 0.15, 0));
  const n = Math.max(2, Math.floor(len / 2.2));
  for (let k = 0; k < n; k += 1) {
    const z = -len / 2 + (len / n) * (k + 0.5);
    add('jukeWood', new BoxGeometry(W * 0.8, 2.2, 1.6), local(centre, q, 0, 1.4, z));
    add('jukeGlow', new CylinderGeometry(0.8, 0.8, W * 0.82, 12, 1, false, 0, Math.PI), local(centre, q, 0, 2.5, z).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add('jukeChrome', new BoxGeometry(0.08, 0.9, 1.1), local(centre, q, -W * 0.41, 1.0, z));
    add('jukeNeon', new BoxGeometry(0.08, 0.15, 1.5), local(centre, q, -W * 0.41, 1.8, z));
  }
  return [];
}

// ── Replay ───────────────────────────────────────────────────────────────────

/** A clock-face pop bumper: a brass-rimmed dial on a short post, its hands at different times (Replay; a block). */
function clockBumper(add, mat, group, point, q, { radius, at }) {
  const t = (Math.round(at * 983) % 12) / 12;
  add('bumperBase', new CylinderGeometry(radius * 1.05, radius * 1.15, radius * 0.6, 14), local(point, q, 0, radius * 0.3, 0));
  add('clockBrass', new CylinderGeometry(radius * 1.1, radius * 1.1, radius * 0.25, 16), local(point, q, 0, radius * 0.75, 0));
  add('clockFace', new CylinderGeometry(radius, radius, radius * 0.6, 16), local(point, q, 0, radius * 1.1, 0));
  for (const [len, a] of [[0.85, t * Math.PI * 2], [0.55, t * Math.PI * 24]]) {
    add('clockHand', new BoxGeometry(radius * 0.08, radius * 0.06, radius * len), local(point, q, Math.sin(a) * radius * len * 0.5, radius * 1.42, Math.cos(a) * radius * len * 0.5).multiply(new Matrix4().makeRotationY(a)));
  }
  return [];
}

/** A row of gumball standup targets: glass globes of coloured balls on red stands, facing the track (Replay; parked). */
function gumballTargets(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  add('bumperBase', new BoxGeometry(W, 0.35, len), local(centre, q, 0, 0.17, 0));
  const n = Math.max(2, Math.floor(len / 2));
  const gums = ['gumRed', 'gumBlue', 'gumYellow', 'gumGreen'];
  for (let k = 0; k < n; k += 1) {
    const z = -len / 2 + (len / n) * (k + 0.5);
    add('gumRed', new CylinderGeometry(0.35, 0.5, 1.2, 8), local(centre, q, -W / 2 + 0.5, 0.9, z));
    add('shakeGlass', new IcosahedronGeometry(0.7, 1), local(centre, q, -W / 2 + 0.5, 2.1, z));
    for (let g = 0; g < 4; g += 1) add(gums[(g + k) % 4], new IcosahedronGeometry(0.2, 0), local(centre, q, -W / 2 + 0.5 + ((g % 2) - 0.5) * 0.4, 1.85 + Math.floor(g / 2) * 0.3, z + ((g + 1) % 2 - 0.5) * 0.3));
  }
  return [];
}

/** The clock pendulum's mount beyond the rim: a brass post and a little clock head (Replay; a swipe, its arm the pendulum rod and bob). */
function pendulumBody(add, base, q) {
  add('clockBrass', new CylinderGeometry(0.4, 0.6, 3.2, 10), local(base, q, 0, 1.6, 0));
  add('clockFace', new CylinderGeometry(1, 1, 0.3, 14), local(base, q, 0, 3.4, 0).multiply(new Matrix4().makeRotationX(Math.PI / 2)));
}

// ── Grand Champion ───────────────────────────────────────────────────────────

/** A guitar-pick pop bumper: a big rounded triangle, pink or cyan, on a black base (Grand Champion; a block). */
function pickBumper(add, mat, group, point, q, { radius, at }) {
  const colour = Math.round(at * 997) % 2 ? 'pickPink' : 'pickCyan';
  add('ampBlack', new CylinderGeometry(radius * 1.05, radius * 1.15, radius * 0.5, 14), local(point, q, 0, radius * 0.25, 0));
  add(colour, new CylinderGeometry(radius * 1.05, radius * 1.05, radius * 0.9, 3), local(point, q, 0, radius * 0.95, 0).multiply(new Matrix4().makeRotationY(Math.PI)));
  add('ampTrim', new CylinderGeometry(radius * 0.4, radius * 0.4, radius * 0.95, 10), local(point, q, 0, radius * 0.97, 0));
  return [];
}

/** A slim drum on a stand for a peg: a red shell, a white skin and chrome rims (Grand Champion; a slalom pole or a peg). */
function drumPeg(add, mat, group, point, q, { height }) {
  const r = 0.18;
  const h = Math.max(0.6, height);
  add('drumRed', new CylinderGeometry(r, r, h * 0.8, 12), local(point, q, 0, h * 0.4, 0));
  add('drumSkin', new CylinderGeometry(r * 0.98, r * 0.98, 0.06, 12), local(point, q, 0, h * 0.82, 0));
  add('ampTrim', new CylinderGeometry(r * 1.04, r * 1.04, 0.08, 12), local(point, q, 0, h * 0.8, 0));
  add('ampTrim', new CylinderGeometry(r * 1.04, r * 1.04, 0.08, 12), local(point, q, 0, 0.04, 0));
  return [];
}

/** The microphone boom's stand beyond the rim: a black tripod post and a little amp at its foot (Grand Champion; a swipe, its arm the boom). */
function micStandBody(add, base, q) {
  add('ampBlack', new BoxGeometry(1.6, 1.2, 1.2), local(base, q, 0, 0.6, 0));
  add('ampGrille', new BoxGeometry(1.3, 0.9, 0.1), local(base, q, 0, 0.65, 0.62));
  add('micSilver', new CylinderGeometry(0.1, 0.12, 2.6, 8), local(base, q, 0, 2.4, 0));
}

// ── Arcade worlds ────────────────────────────────────────────────────────────

/** A stack of giant gold coins, a little crooked (arcade; a block). */
function coinStack(add, mat, group, point, q, { radius, at }) {
  const n = 5;
  const h = (radius * 1.8) / n;
  for (let k = 0; k < n; k += 1) {
    const dx = (((Math.round(at * 997) + k * 7) % 5) - 2) * radius * 0.03;
    add(k % 2 ? 'coinGold' : 'coinEdge', new CylinderGeometry(radius * 0.95, radius * 0.95, h * 0.9, 16), local(point, q, dx, h * (k + 0.5), 0));
  }
  return [];
}

/** A token-pusher shelf: a chrome tray heaped with coins, a glowing edge (arcade; a block). */
function tokenPusher(add, mat, group, point, q, { radius }) {
  add('pusherSilver', new BoxGeometry(radius * 1.5, radius * 0.8, radius * 1.1), local(point, q, 0, radius * 0.4, 0));
  add('pusherGlow', new BoxGeometry(radius * 1.54, radius * 0.12, radius * 1.14), local(point, q, 0, radius * 0.82, 0));
  for (let k = 0; k < 6; k += 1) add('coinGold', new CylinderGeometry(radius * 0.22, radius * 0.22, radius * 0.1, 10), local(point, q, (k % 3 - 1) * radius * 0.45, radius * (0.95 + Math.floor(k / 3) * 0.1), (Math.floor(k / 3) - 0.5) * radius * 0.45));
  return [];
}

/** A pixel wall: a column of chunky cubes in alternating neon colours (arcade; a slalom pole or a peg). */
function pixelWall(add, mat, group, point, q, { height }) {
  const s = 0.26;
  const n = Math.max(3, Math.round((height + 0.4) / s));
  for (let k = 0; k < n; k += 1) add(k % 2 ? 'pixelPink' : 'pixelViolet', new BoxGeometry(s, s, s), local(point, q, 0, s * (k + 0.5), 0));
  return [];
}

/** A glitch block: a cube broken into offset squares of black, magenta, cyan and green (Kill Screen; a block). */
function glitchBlock(add, mat, group, point, q, { radius, at }) {
  const colours = ['glitchBlack', 'pixelPink', 'pixelCyan', 'glitchGreen'];
  const s = radius * 0.7;
  let k = Math.round(at * 991);
  for (const [x, y, z] of [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 1.5, 0], [0.5, 1.5, 0.3], [0, 2.4, -0.2]]) {
    k += 1;
    add(colours[k % 4], new BoxGeometry(s, s, s), local(point, q, x * s + ((k % 3) - 1) * 0.08, y * s, z * s));
  }
  return [];
}

/** A row of air-hockey pucks on a little white table along the edge (Joystick Spins; parked). */
function airHockey(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  add('puckTable', new BoxGeometry(W, 0.6, len), local(centre, q, 0, 0.3, 0));
  add('pusherGlow', new BoxGeometry(W + 0.05, 0.1, len + 0.05), local(centre, q, 0, 0.62, 0));
  const n = Math.max(2, Math.floor(len / 1.6));
  for (let k = 0; k < n; k += 1) add('puckRed', new CylinderGeometry(0.5, 0.5, 0.25, 12), local(centre, q, -W / 2 + 0.6, 0.8, -len / 2 + (len / n) * (k + 0.5)));
  return [];
}

/** A bonus prize on a pedestal along the edge: a giant pixel pear of our own (Kill Screen; parked). */
function bonusPrize(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  add('pedestal', new BoxGeometry(W, 0.8, len), local(centre, q, 0, 0.4, 0));
  const s = 0.45;
  const pear = [[0, 0], [-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [0, 2], [0, 3]];
  for (const [x, y] of pear) add('pearGreen', new BoxGeometry(s, s, s), local(centre, q, -W / 2 + 0.6 + x * s * 0.6, 1.0 + y * s, x * s));
  add('pearLeaf', new BoxGeometry(s, s * 0.5, s), local(centre, q, -W / 2 + 0.6, 1.0 + 4 * s, s * 0.5));
  return [];
}

/** A giant joystick's base beyond the rim: a black box with a red ball-top stick standing beside it (arcade; a swipe, its arm the stick). */
function joystickBody(add, base, q) {
  add('joyBase', new BoxGeometry(2.4, 1.2, 2.4), local(base, q, 0, 0.6, 0));
  add('joyBlack', new CylinderGeometry(0.9, 1.1, 0.4, 12), local(base, q, 0, 1.4, 0));
}

/** The claw machine beyond the rim: a glass cabinet on a pink frame; its claw on a steel arm is the swipe (Joystick Spins). */
function clawBody(add, base, q) {
  add('clawFrame', new BoxGeometry(2.6, 1.6, 2.6), local(base, q, 0, 0.8, 0));
  add('clawGlass', new BoxGeometry(2.4, 2.4, 2.4), local(base, q, 0, 2.8, 0));
  add('clawFrame', new BoxGeometry(2.7, 0.4, 2.7), local(base, q, 0, 4.2, 0));
}

// ── Bullet Hell ──────────────────────────────────────────────────────────────

/** An alien pod of our own: a squat teal block, two black eye cubes and a pair of stubby antennae (Bullet Hell; a block). */
function alienBlock(add, mat, group, point, q, { radius, at }) {
  const s = radius * 0.62;
  add('alienPod', new BoxGeometry(s * 2.6, s * 1.4, s * 2), local(point, q, 0, s * 0.7, 0));
  add('alienPod', new BoxGeometry(s * 1.8, s * 0.8, s * 1.6), local(point, q, 0, s * 1.8, 0));
  for (const x of [-0.5, 0.5]) {
    add('alienEye', new BoxGeometry(s * 0.45, s * 0.45, s * 0.2), local(point, q, x * s, s * 1.8, s * 0.82));
    add('turretGlow', new BoxGeometry(s * 0.2, s * 0.7, s * 0.2), local(point, q, x * s * 1.2, s * 2.55, 0));
  }
  if (Math.round(at * 997) % 2) add('alienEye', new BoxGeometry(s * 1.4, s * 0.2, s * 0.2), local(point, q, 0, s * 0.9, s * 1.02));
  return [];
}

/** A laser pylon: a dark post with a glowing red core and a lit cap (Bullet Hell; a slalom pole or a peg). */
function laserPylon(add, mat, group, point, q, { height }) {
  const h = height + 0.8;
  add('laserPost', new BoxGeometry(0.26, h, 0.26), local(point, q, 0, h / 2, 0));
  add('laserRed', new BoxGeometry(0.1, h * 0.8, 0.3), local(point, q, 0, h * 0.5, 0));
  add('turretGlow', new BoxGeometry(0.4, 0.2, 0.4), local(point, q, 0, h + 0.1, 0));
  return [];
}

/** The laser turret beyond the rim: a grey dome on a block base; its long cannon is the swipe (Bullet Hell). */
function turretBody(add, base, q) {
  add('turretGrey', new BoxGeometry(2.6, 1.4, 2.6), local(base, q, 0, 0.7, 0));
  add('turretGrey', new CylinderGeometry(1.1, 1.3, 1.2, 8), local(base, q, 0, 2.0, 0));
  add('turretGlow', new BoxGeometry(2.7, 0.2, 2.7), local(base, q, 0, 1.45, 0));
}

// ── Aturi Arcade ─────────────────────────────────────────────────────────────

/** A pixel tree: a brown block trunk and a stack of green cubes, an 8-bit tree of our own (Aturi Arcade; a slalom pole or a peg). */
function pixelTree(add, mat, group, point, q, { height }) {
  const s = 0.28;
  const n = Math.max(2, Math.round(height / s));
  for (let k = 0; k < n; k += 1) add('treeTrunk', new BoxGeometry(s, s, s), local(point, q, 0, s * (k + 0.5), 0));
  add('treeGreen', new BoxGeometry(s * 2, s, s), local(point, q, 0, s * (n + 0.5), 0));
  add('treeGreen', new BoxGeometry(s, s * 2, s), local(point, q, 0, s * (n + 1), 0));
  return [];
}

/** The giant pixel hammer's stand beyond the rim: a stack of brown blocks; the hammer on its long handle is the swipe (Aturi Arcade). */
function hammerBody(add, base, q) {
  add('chestWood', new BoxGeometry(2.4, 2.4, 2.4), local(base, q, 0, 1.2, 0));
  add('treeTrunk', new BoxGeometry(1.4, 1.4, 1.4), local(base, q, 0, 3.1, 0));
}

/** A row of treasure chests along the edge: blocky wooden chests with gold bands, lids up on a heap of coins (Aturi Arcade; parked). */
function treasureChests(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  const n = Math.max(2, Math.floor(len / 2.2));
  for (let k = 0; k < n; k += 1) {
    const z = -len / 2 + (len / n) * (k + 0.5);
    add('chestWood', new BoxGeometry(W * 0.8, 1.0, 1.6), local(centre, q, 0, 0.5, z));
    add('chestGold', new BoxGeometry(W * 0.82, 0.18, 0.2), local(centre, q, 0, 0.6, z));
    add('chestWood', new BoxGeometry(W * 0.8, 0.9, 0.2), local(centre, q, 0, 1.4, z - 0.75));
    add('coinGold', new BoxGeometry(W * 0.6, 0.25, 1.2), local(centre, q, 0, 1.1, z));
  }
  return [];
}

// ── Final Round Spin ─────────────────────────────────────────────────────────

/** A wooden crate: planks round the edges, a cross brace on the front (Final Round Spin; a block). */
function woodenCrate(add, mat, group, point, q, { radius }) {
  const s = radius * 1.5;
  add('crateWood', new BoxGeometry(s, s, s), local(point, q, 0, s / 2, 0));
  for (const y of [0.06, 0.94]) add('crateDark', new BoxGeometry(s * 1.02, s * 0.1, s * 1.02), local(point, q, 0, s * y, 0));
  add('crateDark', new BoxGeometry(s * 0.12, s * 1.2, s * 0.04), local(point, q, 0, s / 2, s * 0.51).multiply(new Matrix4().makeRotationZ(Math.PI / 4)));
  return [];
}

/** A ring-rope post: a white post with red rope pads (Final Round Spin; a slalom pole or a peg). */
function ropePost(add, mat, group, point, q, { height }) {
  const h = height + 0.6;
  add('ropePost', new CylinderGeometry(0.14, 0.16, h, 8), local(point, q, 0, h / 2, 0));
  for (const y of [0.35, 0.65, 0.95]) add('ropeRed', new CylinderGeometry(0.18, 0.18, 0.18, 8), local(point, q, 0, h * y, 0));
  return [];
}

/** The punching bag's gantry beyond the rim: a steel frame post; the chain and the red bag are the swipe (Final Round Spin). */
function bagBody(add, base, q) {
  add('ampBlack', new BoxGeometry(1.8, 0.6, 1.8), local(base, q, 0, 0.3, 0));
  add('bagChain', new BoxGeometry(0.4, 4.2, 0.4), local(base, q, 0, 2.4, 0));
}

/** The bonus-stage car: a dented blue saloon of no make, a cracked windscreen and a bent bumper (Final Round Spin; parked). */
function bonusCar(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.95;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.min(len, 4.6);
  for (let n = 0; n < Math.max(1, Math.floor(len / 4.6)); n += 1) {
    const z = -len / 2 + L / 2 + n * L;
    for (const x of [-0.85, 0.85]) for (const dz of [-1.4, 1.4]) add('tyre', new CylinderGeometry(0.34, 0.34, 0.25, 12), local(centre, q, x, 0.34, z + dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add('carDent', new BoxGeometry(1.9, 0.6, L - 0.2), local(centre, q, 0, 0.62, z));
    add('carDent', new BoxGeometry(1.7, 0.55, L * 0.45), local(centre, q, 0, 1.15, z - 0.1).multiply(new Matrix4().makeRotationZ(0.08)));
    add('carGlassBroken', new BoxGeometry(1.5, 0.45, 0.06), local(centre, q, 0, 1.2, z + L * 0.22).multiply(new Matrix4().makeRotationX(-0.4)));
    add('carDentDark', new BoxGeometry(0.8, 0.5, 0.6), local(centre, q, 0.6, 0.75, z + L / 2 - 0.3).multiply(new Matrix4().makeRotationY(0.4)));   // the dent
    add('carChrome', new BoxGeometry(1.8, 0.12, 0.12), local(centre, q, 0, 0.45, z - L / 2 + 0.05).multiply(new Matrix4().makeRotationZ(0.15)));   // the bent bumper
  }
  return [];
}

// ── Checkpoint Rush ──────────────────────────────────────────────────────────

/** A roadside barrel: an orange drum with white reflective bands (Checkpoint Rush; a block). */
function roadBarrel(add, mat, group, point, q, { radius }) {
  const h = radius * 2;
  add('barrelOrange', new CylinderGeometry(radius * 0.85, radius * 0.95, h, 14), local(point, q, 0, h / 2, 0));
  for (const y of [0.35, 0.7]) add('barrelWhite', new CylinderGeometry(radius * 0.9, radius * 0.9, h * 0.1, 14), local(point, q, 0, h * y, 0));
  add('coneBase', new CylinderGeometry(radius * 1.05, radius * 1.05, h * 0.06, 14), local(point, q, 0, h * 0.03, 0));
  return [];
}

/** The toll booth beyond the rim: a little blue booth with a lit window; the striped boom is the swipe (Checkpoint Rush). */
function boothBody(add, base, q) {
  add('boothBlue', new BoxGeometry(2.2, 2.8, 2.2), local(base, q, 0, 1.4, 0));
  add('carGlass', new BoxGeometry(1.6, 1.0, 0.1), local(base, q, 0, 1.9, 1.12));
  add('boomWhite', new BoxGeometry(2.6, 0.3, 2.6), local(base, q, 0, 2.95, 0));
}

/** A parked pixel convertible: a pink open-top car of no make, white seats, chunky tail fins (Checkpoint Rush; parked). */
function pixelConvertible(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 1.95;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const L = Math.min(len, 4.6);
  for (let n = 0; n < Math.max(1, Math.floor(len / 4.6)); n += 1) {
    const z = -len / 2 + L / 2 + n * L;
    for (const x of [-0.85, 0.85]) for (const dz of [-1.4, 1.4]) add('tyre', new CylinderGeometry(0.34, 0.34, 0.25, 12), local(centre, q, x, 0.34, z + dz).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add('convertible', new BoxGeometry(1.9, 0.6, L - 0.2), local(centre, q, 0, 0.62, z));
    for (const dz of [-0.3, 0.7]) add('convertibleSeat', new BoxGeometry(1.5, 0.5, 0.3), local(centre, q, 0, 1.1, z - dz));
    add('carGlass', new BoxGeometry(1.6, 0.4, 0.06), local(centre, q, 0, 1.15, z + 0.9).multiply(new Matrix4().makeRotationX(-0.3)));
    for (const x of [-0.85, 0.85]) add('convertible', new BoxGeometry(0.15, 0.45, 0.9), local(centre, q, x, 1.05, z - L / 2 + 0.5));   // the tail fins
  }
  return [];
}

// ── Arcade Spins ─────────────────────────────────────────────────────────────

/** An oil drum: a blue steel drum with two rings and a rust stain (Arcade Spins; a block). */
function oilDrum(add, mat, group, point, q, { radius, at }) {
  const h = radius * 2;
  add(Math.round(at * 997) % 3 ? 'drumBlue' : 'drumRust', new CylinderGeometry(radius * 0.85, radius * 0.85, h, 14), local(point, q, 0, h / 2, 0));
  for (const y of [0.33, 0.66]) add('signPole', new CylinderGeometry(radius * 0.88, radius * 0.88, h * 0.05, 14), local(point, q, 0, h * y, 0));
  add('canLid', new CylinderGeometry(radius * 0.8, radius * 0.8, h * 0.04, 14), local(point, q, 0, h, 0));
  return [];
}

/** The street sign's lamp post beyond the rim: a grey post on a base; the green sign on its arm is the swipe (Arcade Spins). */
function streetSignBody(add, base, q) {
  add('signPole', new BoxGeometry(1.4, 0.6, 1.4), local(base, q, 0, 0.3, 0));
  add('signPole', new CylinderGeometry(0.22, 0.3, 4.2, 8), local(base, q, 0, 2.6, 0));
}

/** A row of trash cans along the edge: dented silver cans with their lids, a bag or two beside them (Arcade Spins; parked). */
function trashCans(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const centre = rimCentre.clone().add(new Vector3(0, -drop, 0).applyQuaternion(q));
  const W = Math.max(1, width - 0.2);
  const n = Math.max(2, Math.floor(len / 1.6));
  for (let k = 0; k < n; k += 1) {
    const z = -len / 2 + (len / n) * (k + 0.5);
    add('canSilver', new CylinderGeometry(0.55, 0.48, 1.3, 10), local(centre, q, -W / 2 + 0.7, 0.65, z));
    add('canLid', new CylinderGeometry(0.6, 0.6, 0.1, 10), local(centre, q, -W / 2 + 0.7, 1.35, z));
    if (k % 2) add('glitchBlack', new IcosahedronGeometry(0.4, 0), local(centre, q, -W / 2 + 1.4, 0.35, z + 0.4));
  }
  return [];
}

/** A cairn: flat stones stacked into a little tower, as hikers mark a trail (the Canyon Series' slalom poles and pegs). */
/**
 * A small snowman on a peg (Åre Run, 16 Nov 2026): two snowballs no wider than the peg where marbles touch it, a
 * head above them, a carrot nose and coal eyes facing the marbles coming, a hat and a scarf. Looks only: the peg's
 * physics is a slalom pole's (src/trackKit peg()).
 */
function pegSnowman(add, mat, group, point, q, { radius = 0.4 }) {
  const r = Math.max(radius, 0.3);
  add('snow', new IcosahedronGeometry(r, 1), local(point, q, 0, r * 0.9, 0));
  add('snow', new IcosahedronGeometry(r * 0.78, 1), local(point, q, 0, r * 2.3, 0));
  const headY = r * 3.35;
  add('snow', new IcosahedronGeometry(r * 0.56, 1), local(point, q, 0, headY, 0));
  add('carrot', new ConeGeometry(0.06, 0.32, 7).rotateX(Math.PI / 2), local(point, q, 0, headY, r * 0.56 + 0.14));
  for (const x of [-0.1, 0.1]) add('coal', new SphereGeometry(0.045, 7, 5), local(point, q, x, headY + 0.1, r * 0.5));
  for (const y of [1.95, 2.3, 2.65]) add('coal', new SphereGeometry(0.05, 7, 5), local(point, q, 0, r * y, r * 0.76));
  add('scarf', new CylinderGeometry(r * 0.5, r * 0.56, 0.14, 12), local(point, q, 0, headY - r * 0.5, 0));
  add('hat', new CylinderGeometry(r * 0.56, r * 0.56, 0.05, 14), local(point, q, 0, headY + r * 0.5, 0));
  add('hat', new CylinderGeometry(r * 0.34, r * 0.34, 0.36, 12), local(point, q, 0, headY + r * 0.5 + 0.18, 0));
  return [];
}

/**
 * A cowbell post on a peg (Portes du Soleil Run, 16 Nov 2026): a wooden post no wider than the peg, a big brass
 * cowbell on its strap facing the marbles coming, and a little shingle cap on top. Looks only (a peg's physics).
 */
function cowbellPost(add, mat, group, point, q, { radius = 0.4 }) {
  const r = Math.max(radius, 0.2);
  add('cowStrap', new CylinderGeometry(r * 0.42, r * 0.5, 1.5, 8), local(point, q, 0, 0.75, 0));
  add('cowStrap', new BoxGeometry(r * 1.6, 0.12, r * 1.6), local(point, q, 0, 1.55, 0));
  add('cowWhite', new BoxGeometry(r * 1.2, 0.08, r * 1.2), local(point, q, 0, 1.64, 0));
  add('cowStrap', new BoxGeometry(r * 0.7, 0.06, 0.05), local(point, q, 0, 1.0, r * 0.47));
  add('cowBell', new CylinderGeometry(0.08, r * 0.4, r * 0.6, 9), local(point, q, 0, 0.82, r * 0.6));
  return [];
}

function cairn(add, mat, group, point, q, { height, radius = 0.15 }) {
  // (No wider than its footprint where marbles can touch it; the top stones, above them, a little broader.)
  const h = Math.max(1, height + 0.2);
  const stones = 5;
  for (let k = 0; k < stones; k += 1) {
    const t = k / (stones - 1);
    const y = (h * (k + 0.5)) / stones;
    const w = y - h / stones / 2 < 0.9 ? radius * 0.92 : Math.max(radius, 0.24) * (1 - 0.3 * t);
    add(['cairnStone', 'cairnDark', 'cairnPale'][k % 3], new IcosahedronGeometry(w, 0), local(point, q, 0, y, 0, 1, (h / stones) / (w * 1.6), 1).multiply(new Matrix4().makeRotationY(k * 1.1)));
  }
  return [];
}

/** A serac: a block of glacier ice, faceted, leaning a little, blue in its cracks (the Peaks' slalom poles and pegs). */
function serac(add, mat, group, point, q, { height, radius = 0.15, at = 0 }) {
  // (No wider than its footprint where marbles can touch it; above them a broader, leaning cap of ice.)
  // (The broad top starts at 1.3 m, clear above the marbles; below it a slim column no wider than the footprint.)
  const base = 1.3;
  const h = Math.max(base + 0.8, height + 0.9);
  const lean = ((Math.round(at * 991) % 5) - 2) * 0.05;
  const top = Math.max(radius, 0.32);
  add('seracBlue', new CylinderGeometry(radius * 0.9, radius * 0.95, base, 5), local(point, q, 0, base / 2, 0));
  add('seracIce', new IcosahedronGeometry(top, 0), local(point, q, 0, base + top * 0.9 + (h - base - top * 1.8) * 0.5, 0, 1, Math.max(1, (h - base) / (top * 2)), 0.9).multiply(new Matrix4().makeRotationZ(lean)));
  add('seracDeep', new BoxGeometry(0.04, (h - base) * 0.6, top * 0.9), local(point, q, top * 0.55, base + (h - base) * 0.5, 0));
  return [];
}

/** A nunatak: a dark rock spire standing out of the ice, a cap of snow on top (the Peaks' slalom poles and pegs). */
function nunatakPost(add, mat, group, point, q, { height, radius = 0.15 }) {
  const h = Math.max(1.4, height + 0.9);
  add('nunatakRock', new CylinderGeometry(radius * 0.6, radius * 0.95, h * 0.75, 5), local(point, q, 0, h * 0.375, 0));
  add('nunatakDark', new ConeGeometry(Math.max(radius, 0.2) * 0.8, h * 0.4, 5), local(point, q, 0, h * 0.75 + h * 0.2, 0));
  add('nunatakSnow', new ConeGeometry(Math.max(radius, 0.2) * 0.5, h * 0.18, 5), local(point, q, 0, h * 0.75 + h * 0.31, 0));
  return [];
}

/** A giant groundsel of the high moorland: a thick grey trunk in its skirt of dead leaves, rosettes of green leaves on top (the Peaks' slalom poles and pegs). */
function groundsel(add, mat, group, point, q, { height, radius = 0.15 }) {
  const h = Math.max(1.6, height + 1.2);
  add('groundselDead', new CylinderGeometry(radius * 0.95, radius * 0.95, h * 0.55, 7), local(point, q, 0, h * 0.275, 0));
  add('groundselTrunk', new CylinderGeometry(radius * 0.55, radius * 0.7, h * 0.35, 6), local(point, q, 0, h * 0.55 + h * 0.175, 0));
  add('groundselLeaf', new IcosahedronGeometry(0.42, 0), local(point, q, 0, h * 0.92, 0, 1, 0.55, 1));
  add('groundselLeafDark', new IcosahedronGeometry(0.3, 0), local(point, q, 0.25, h * 0.86, 0.1, 1, 0.5, 1));
  return [];
}

/** A prayer-flag pole: a tall thin pole wrapped in a column of flags in the five colours (the Himalayan canyons' slalom poles and pegs). */
function maniPost(add, mat, group, point, q, { height }) {
  const h = height + 1.2;
  add('maniPole', new CylinderGeometry(0.06, 0.08, h, 5), local(point, q, 0, h / 2, 0));
  ['flagBlue', 'flagWhite', 'flagRed', 'flagGreen', 'flagYellow'].forEach((c, k) => add(c, new BoxGeometry(0.04, 0.28, 0.42), local(point, q, 0, h - 0.25 - k * 0.3, 0.23)));
  return [];
}

/** River rafts pulled up along a wall: red inflatable rafts with paddles and life vests (the Canyon Series' parked pieces). */
function riverRaft(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const W = 2.0;
  const centre = rimCentre.clone().add(new Vector3(-(width - W) / 2, -drop, 0).applyQuaternion(q));
  const rafts = Math.max(1, Math.round(len / 4.2));
  const each = len / rafts;
  for (let k = 0; k < rafts; k += 1) {
    const z = -len / 2 + each * (k + 0.5);
    const L = each - 0.5;
    // The tubes: a ring of fat tubes round the floor, rounded at the bow and stern.
    for (const x of [-1, 1]) add('raftRed', new CylinderGeometry(0.38, 0.38, L - 0.7, 8), local(centre, q, x * (W / 2 - 0.38), 0.45, z).multiply(new Matrix4().makeRotationX(Math.PI / 2)));
    for (const e of [-1, 1]) add('raftRed', new CylinderGeometry(0.38, 0.38, W - 0.3, 8), local(centre, q, 0, 0.45, z + e * (L / 2 - 0.4)).multiply(new Matrix4().makeRotationZ(Math.PI / 2)));
    add('raftTube', new BoxGeometry(W - 0.7, 0.12, L - 0.8), local(centre, q, 0, 0.12, z));
    for (const t of [-0.25, 0.25]) add('raftTube', new BoxGeometry(W - 0.6, 0.3, 0.3), local(centre, q, 0, 0.5, z + t * L));
    add('raftRope', new BoxGeometry(W + 0.05, 0.05, 0.05), local(centre, q, 0, 0.86, z));
    add('raftPaddle', new BoxGeometry(0.08, 0.08, 2.1), local(centre, q, 0.3, 0.75, z + 0.2).multiply(new Matrix4().makeRotationY(0.4)));
    add('raftPaddle', new BoxGeometry(0.28, 0.04, 0.5), local(centre, q, 0.68, 0.75, z + 1.15));
    add('raftVest', new BoxGeometry(0.5, 0.18, 0.6), local(centre, q, -0.35, 0.3, z - 0.5));
  }
  return [];
}


// ── The Block Series ─────────────────────────────────────────────────────────

/** A pillar of stone cubes, two tones, a warm lit cube on top (the Block Series; a slalom pole or a peg). */
function cubePillar(add, mat, group, point, q, { height }, { tones = ['cubeStone', 'cubeStoneDark'], cap = 'cubeLamp' } = {}) {
  const s = 0.26; // (no wider than a pole's footprint)
  const n = Math.max(2, Math.round(height / s));
  for (let k = 0; k < n; k += 1) add(tones[k % 2], new BoxGeometry(s, s, s), local(point, q, 0, s * (k + 0.5), 0));
  add(cap, new BoxGeometry(s * 0.9, s * 0.9, s * 0.9), local(point, q, 0, s * (n + 0.45), 0));
  return [];
}

/** A cube of our own block pieces as big as a boulder: four cubes and one set on top (the Block Series; a block). */
function voxelCube(add, mat, group, point, q, { radius, at }) {
  const s = radius * 0.72;
  const tones = ['pieceTeal', 'pieceSand', 'pieceCoral', 'pieceSlate', 'pieceLilac'];
  let k = Math.round(at * 997);
  for (const [x, y, z] of [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0, 1.5, 0]]) {
    k += 1;
    add(tones[k % tones.length], new BoxGeometry(s * 0.97, s * 0.97, s * 0.97), local(point, q, x * s, y * s, z * s));
  }
  return [];
}

/** A tower of big cubes beyond the rim; its long arm of blocks, swinging in, is the swipe (the Block Series). */
function blockCraneBody(add, base, q) {
  add('cubeStoneDark', new BoxGeometry(2.2, 2.2, 2.2), local(base, q, 0, 1.1, 0));
  add('cubeStone', new BoxGeometry(1.6, 1.6, 1.6), local(base, q, 0, 3.0, 0));
  add('cubeLamp', new BoxGeometry(0.6, 0.6, 0.6), local(base, q, 0, 4.1, 0));
}

/**
 * A row of our own block pieces lying along the edge (the Block Series; parked): pieces of five and
 * six cubes, stepped (never the classic four-cube pieces), in calm colours.
 */
function blockPieces(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  // Our shapes, as cells (along, up, across): a long step, a wide step and a hooked bar.
  const SHAPES = [
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [3, 1, 0], [0, 0, 1]],
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [1, 1, 1]],
    [[0, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1], [2, 1, 1], [2, 1, 0]],
  ];
  const tones = ['pieceTeal', 'pieceSand', 'pieceCoral', 'pieceSlate', 'pieceLilac'];
  const GAP = 0.25;
  // As many pieces as fill the length with cubes about a metre each, then sized to fill it exactly.
  const longOf = (shape) => Math.max(...shape.map(([a]) => a)) + 1;
  const pick = [];
  let cells = 0;
  while (cells + GAP * pick.length < len - 0.5 || !pick.length) {
    const shape = SHAPES[pick.length % SHAPES.length];
    pick.push(shape);
    cells += longOf(shape);
  }
  const c = Math.min(1.4, (len - GAP * (pick.length - 1)) / cells);
  const centre = rimCentre.clone().add(new Vector3(-(width - 2 * c) / 2, -drop, 0).applyQuaternion(q));
  let z = -len / 2;
  pick.forEach((shape, n) => {
    for (const [a, up, across] of shape) add(tones[(n * 2) % tones.length], new BoxGeometry(c * 0.96, c * 0.96, c * 0.96), local(centre, q, (across - 0.5) * c, c * (up + 0.5), z + c * (a + 0.5)));
    z += longOf(shape) * c + GAP;
  });
  return [];
}


// ── Track and Field (looks only; each the size of the obstacle it stands for) ─────────────

/**
 * A hurdle (Track and Field; a peg or a slalom gate): two steel uprights at the edges of the
 * obstacle's footprint, a white top bar with black bands across them: exactly as wide as the
 * footprint, so marbles glancing off the obstacle hit the hurdle.
 */
function hurdle(add, mat, group, point, q, { radius = 0.4 }) {
  const half = Math.max(0.12, radius);
  const top = 0.78;
  for (const x of [-half + 0.03, half - 0.03]) {
    add('hurdleSteel', new BoxGeometry(0.05, top, 0.05), local(point, q, x, top / 2, 0));
    add('hurdleSteel', new BoxGeometry(0.05, 0.05, 0.1), local(point, q, x, 0.03, 0));
  }
  const bands = 5;
  for (let k = 0; k < bands; k += 1) {
    const w = (2 * half) / bands;
    add(k % 2 ? 'hurdleBlack' : 'hurdleWhite', new BoxGeometry(w, 0.2, 0.05), local(point, q, -half + w * (k + 0.5), top - 0.1, 0));
  }
  return [];
}

/** A steeplechase barrier (Track and Field; a block): a heavy square beam on two solid trestles, white with black bands. */
function steepleBarrier(add, mat, group, point, q, { radius = 0.75 }) {
  const half = radius + 0.1;
  const top = 0.95;
  for (const x of [-half + 0.12, half - 0.12]) {
    add('hurdleWhite', new BoxGeometry(0.2, top - 0.16, 0.5), local(point, q, x, (top - 0.16) / 2, 0));
    add('hurdleSteel', new BoxGeometry(0.24, 0.08, 0.6), local(point, q, x, 0.04, 0));
  }
  const bands = 5;
  for (let k = 0; k < bands; k += 1) {
    const w = (2 * half) / bands;
    add(k % 2 ? 'hurdleBlack' : 'barrierWood', new BoxGeometry(w, 0.18, 0.18), local(point, q, -half + w * (k + 0.5), top - 0.09, 0));
  }
  // (A solid board under the beam: the barrier blocks the line, as its obstacle does.)
  add('barrierWood', new BoxGeometry(2 * half - 0.4, 0.42, 0.08), local(point, q, 0, 0.42, 0));
  return [];
}

/** A steeplechase barrier on a big peg (Track and Field): the same beam and trestles, exactly as wide as the peg. */
function steeplePeg(add, mat, group, point, q, { radius = 0.6 }) {
  const half = Math.max(0.15, radius);
  const top = 0.95;
  for (const x of [-half + 0.08, half - 0.08]) {
    add('hurdleWhite', new BoxGeometry(0.14, top - 0.16, 0.16), local(point, q, x, (top - 0.16) / 2, 0));
    add('hurdleSteel', new BoxGeometry(0.16, 0.08, 0.2), local(point, q, x, 0.04, 0));
  }
  const bands = 5;
  for (let k = 0; k < bands; k += 1) {
    const w = (2 * half) / bands;
    add(k % 2 ? 'hurdleBlack' : 'barrierWood', new BoxGeometry(w, 0.18, 0.16), local(point, q, -half + w * (k + 0.5), top - 0.09, 0));
  }
  add('barrierWood', new BoxGeometry(Math.max(0.05, 2 * half - 0.3), 0.42, 0.06), local(point, q, 0, 0.42, 0));
  return [];
}

/** A cart of stacked hurdles parked along the wall (Track and Field; parked): a blue cart, hurdles leaning in a row. */
function hurdleCart(add, mat, group, rimCentre, q, { len, width, drop = 0 }) {
  const base = rimCentre.clone().add(new Vector3(-(width - 1.6) / 2, -drop, 0).applyQuaternion(q));
  add('cartBlue', new BoxGeometry(1.4, 0.35, len * 0.96), local(base, q, 0, 0.3, 0));
  for (const z of [-len / 2 + 0.4, len / 2 - 0.4]) for (const x of [-0.55, 0.55]) add('hurdleBlack', new BoxGeometry(0.12, 0.24, 0.24), local(base, q, x, 0.12, z));
  const n = Math.max(3, Math.round(len / 0.45));
  for (let k = 0; k < n; k += 1) {
    const z = -len / 2 + 0.3 + ((len - 0.6) * k) / Math.max(1, n - 1);
    add(k % 2 ? 'hurdleBlack' : 'hurdleWhite', new BoxGeometry(1.3, 0.16, 0.05), local(base, q, 0, 1.15, z));
    add('hurdleSteel', new BoxGeometry(0.05, 0.7, 0.05), local(base, q, -0.6, 0.8, z));
    add('hurdleSteel', new BoxGeometry(0.05, 0.7, 0.05), local(base, q, 0.6, 0.8, z));
  }
  return [];
}

// ── Winter Wonders ───────────────────────────────────────────────────────────

/** A candy cane standing as a post: red and white bands up the pole, the hook on top (Winter Wonders; a slalom pole or peg). */
function candyCane(add, mat, group, point, q, { height }) {
  const bands = 6;
  const step = (height + 0.3) / bands;
  for (let k = 0; k < bands; k += 1) add(k % 2 ? 'caneWhite' : 'caneRed', new CylinderGeometry(0.11, 0.11, step, 8), local(point, q, 0, step * (k + 0.5), 0));
  add('caneRed', new CylinderGeometry(0.1, 0.1, 0.3, 8), local(point, q, 0.1, height + 0.42, 0).multiply(new Matrix4().makeRotationZ(-1.1)));
  add('caneWhite', new CylinderGeometry(0.1, 0.1, 0.22, 8), local(point, q, 0.2, height + 0.3, 0));
  return [];
}

/** A big gumdrop, sugar-frosted, as a pop bumper (Winter Wonders; a block). */
function gumdrop(add, mat, group, point, q, { radius, at }) {
  const colour = ['gumdropGreen', 'gumdropPink', 'gumdropYellow'][Math.round(at * 997) % 3];
  add(colour, new SphereGeometry(radius * 0.95, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), local(point, q, 0, 0, 0, 1, 1.15, 1));
  add(colour, new CylinderGeometry(radius * 0.95, radius * 0.95, radius * 0.25, 12), local(point, q, 0, radius * 0.0, 0));
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    add('sugar', new IcosahedronGeometry(radius * 0.08, 0), local(point, q, Math.cos(a) * radius * 0.55, radius * 0.85, Math.sin(a) * radius * 0.55));
  }
  return [];
}

// ── The Holiday Season pinball tables ───────────────────────────────────────

/** A steel-pan drum as a pop bumper: a chrome skirt, the polished pan and its hammered note dimples (Trinidad Parang Run; a block). */
function steelPanBumper(add, mat, group, point, q, { radius }) {
  add('chrome', new CylinderGeometry(radius * 1.05, radius * 1.15, radius * 1.1, 14), local(point, q, 0, radius * 0.55, 0));
  add('panRim', new CylinderGeometry(radius * 1.12, radius * 1.12, radius * 0.12, 14), local(point, q, 0, radius * 1.12, 0));
  add('panSteel', new CylinderGeometry(radius * 1.0, radius * 0.9, radius * 0.1, 14), local(point, q, 0, radius * 1.16, 0));
  for (let k = 0; k < 5; k += 1) {
    const a = (k / 5) * Math.PI * 2;
    add('panDimple', new CylinderGeometry(radius * 0.22, radius * 0.22, radius * 0.04, 8), local(point, q, Math.cos(a) * radius * 0.55, radius * 1.22, Math.sin(a) * radius * 0.55));
  }
  return [];
}

/** A maraca standing on its handle as a post (Trinidad Parang Run; a slalom pole or peg). */
function maracaPost(add, mat, group, point, q, { height, at = 0.5 }) {
  const head = Math.round(at * 997) % 2 ? 'maracaRed' : 'maracaYellow';
  add('maracaHandle', new CylinderGeometry(0.06, 0.09, height * 0.6, 7), local(point, q, 0, height * 0.3, 0));
  add(head, new IcosahedronGeometry(0.19, 1), local(point, q, 0, height * 0.6 + 0.22, 0, 1, 1.5, 1));
  return [];
}

/** A bundle of firework rockets as a pop bumper, a gold star burst on top (Rio New Year Burst; a block). */
function fireworkBumper(add, mat, group, point, q, { radius }) {
  add('bumperBase', new CylinderGeometry(radius * 1.1, radius * 1.2, radius * 0.25, 12), local(point, q, 0, radius * 0.12, 0));
  for (let k = 0; k < 5; k += 1) {
    const a = (k / 5) * Math.PI * 2;
    const x = Math.cos(a) * radius * 0.5;
    const z = Math.sin(a) * radius * 0.5;
    add(k % 2 ? 'rocketBlue' : 'rocketRed', new CylinderGeometry(radius * 0.26, radius * 0.26, radius * 1.4, 8), local(point, q, x, radius * 0.95, z));
    add('rocketCap', new ConeGeometry(radius * 0.28, radius * 0.4, 8), local(point, q, x, radius * 1.85, z));
  }
  add('burstGold', new IcosahedronGeometry(radius * 0.45, 0), local(point, q, 0, radius * 2.2, 0));
  return [];
}

export const KIT_COSTUMES = {
  'candy-cane': { places: 'slalom', build: candyCane },
  gumdrop: { places: 'block', build: gumdrop },
  'steel-pan-bumper': { places: 'block', build: steelPanBumper },
  'maraca-post': { places: 'slalom', build: maracaPost },
  'firework-bumper': { places: 'block', build: fireworkBumper },
  panda: { places: 'block', build: panda },
  camel: { places: 'block', build: camel },
  'resting-camels': { places: 'parked', build: restingCamels },
  'cafe-table': { places: 'block', upright: true, build: cafeTable },
  reindeer: { places: 'block', upright: true, build: reindeer },
  cow: { places: 'block', upright: true, build: cow },
  marmot: { places: 'block', upright: true, build: marmot },
  elk: { places: 'block', upright: true, build: elk },
  chamois: { places: 'block', upright: true, build: chamois },
  'sled-dog': { places: 'block', build: sledDog },
  'arctic-fox': { places: 'block', upright: true, build: arcticFox },
  'musk-ox': {
    places: 'swipe',
    body: muskoxBody,
    standOff: 2.2, // metres out beyond the rim
    sink: -0.3,
    // Its neck and head, from the shoulder to the head, swung in on the swipe's timetable (horns on top).
    arm: { colour: 'muskox', shoulder: [0, 1.6, 0.9], radii: [0.22, 0.32], segments: 7, tip: 0.36, tipDetail: 1, end: 0.16, endDetail: 0, lift: 0.4, outLift: 0.4, nose: 0.2 },
  },
  'ore-cart': { places: 'parked', build: oreCart },
  'piste-groomer': { places: 'parked', build: pisteGroomer },
  snowmobile: { places: 'parked', build: snowmobile },
  'kick-sled': { places: 'parked', build: kickSled },
  'slalom-gate': { places: 'slalom', build: slalomGate },
  'go-stone': { places: 'slalom', build: goStone },
  'route-flag': { places: 'slalom', build: routeFlag },
  'street-lamp': { places: 'slalom', build: streetLamp },
  'rally-flag': { places: 'slalom', build: rallyFlag },
  log: { places: 'block', build: floatingLog },
  football: { places: 'block', upright: true, build: football },
  'corner-flag': { places: 'slalom', build: cornerFlag },
  'lantern-pole': { places: 'slalom', build: lanternPole },
  'xiangqi-piece': { places: 'slalom', build: xiangqiPiece },
  'fortune-cat': {
    places: 'swipe',
    body: fortuneCatBody,
    standOff: 1.6, // metres out beyond the rim
    sink: -0.2,
    // The raised paw, from the shoulder out to the paw, beckoning into the high line on the swipe's timetable.
    arm: { colour: 'catWhite', shoulder: [0.55, 1.6, 0.3], radii: [0.14, 0.22], segments: 7, tip: 0.24, tipDetail: 1, end: 0.1, endDetail: 0, lift: 0.4, outLift: 0.6, nose: 0.12 },
  },
  surfer: { places: 'curtain', build: surfer },
  monkey: { places: 'block', upright: true, build: monkey },
  'river-stake': { places: 'slalom', build: riverStake },
  caiman: { places: 'block', build: caiman },
  jaguar: { places: 'block', upright: true, build: jaguar },
  'dune-buggy': { places: 'parked', build: duneBuggy },
  'sports-car': { places: 'parked', build: sportsCar },
  falcon: {
    places: 'swipe',
    body: falconBody,
    standOff: 1.2, // metres out beyond the rim
    sink: 0,
    // The wing, from the shoulder out to its tip, spread into the high line on the swipe's timetable.
    arm: { colour: 'falcon', shoulder: [0, 2.05, 0.2], radii: [0.06, 0.2], segments: 5, tip: 0.18, tipDetail: 0, end: 0.08, endDetail: 0, lift: 0.5, outLift: 0.6, nose: 0.1 },
  },
  easel: { places: 'curtain', build: easel },
  pigeon: { places: 'block', upright: true, build: pigeon },
  vespa: { places: 'parked', build: vespa },
  'tyre-stack': { places: 'block', upright: true, build: tyreStack },
  'traffic-cone': { places: 'slalom', build: trafficCone },
  'safety-car': { places: 'parked', build: safetyCar },
  'simit-cart': { places: 'parked', build: simitCart },
  'danfo-bus': { places: 'parked', build: danfoBus },
  'auto-rickshaw': { places: 'parked', build: autoRickshaw },
  'support-truck': { places: 'parked', build: supportTruck },
  // Nairobi's matatu: the same minibus, brightly painted (green, its stripes pink and blue).
  matatu: { places: 'parked', build: (add, mat, group, c, q, size) => danfoBus(add, mat, group, c, q, size, 'matatuGreen', ['matatuPink', 'matatuBlue']) },
  'camera-crane': {
    places: 'swipe',
    body: cameraCraneBody,
    standOff: 1.6, // metres out beyond the rim
    sink: -0.2,
    // The boom, from the head of the column out to the camera, swung in over the high line on the swipe's timetable.
    arm: { colour: 'craneArm', shoulder: [0, 2.95, 0.2], radii: [0.09, 0.12], segments: 6, tip: 0.3, tipDetail: 0, tipBox: [0.42, 0.36, 0.6], tipColour: 'cameraBody', end: 0.12, endDetail: 0, endColour: 'cameraLens', lift: 0.7, outLift: 1.2, nose: 0.2 },
  },
  // A gantry over the channel with banners hanging into the high line (a curtain): drawn whole by the curtain's placement.
  'banner-gantry': { places: 'curtain', gantry: true, banners: ['bannerRed', 'bannerWhite', 'bannerBlue'], post: 'bannerPost', build: () => [] },
  // The fantasy worlds' versions of it: vines hanging from a fallen branch, battle banners from a timber beam.
  vines: { places: 'curtain', gantry: true, banners: ['vineGreen', 'vineDark', 'vineGreen'], post: 'branchBrown', bannerWidth: 0.35, build: () => [] },
  'battle-banners': { places: 'curtain', gantry: true, banners: ['battleRed', 'battleBlack', 'battleRed'], post: 'branchBrown', build: () => [] },
  mushroom: { places: 'block', upright: true, build: mushroom },
  'crystal-post': { places: 'slalom', build: crystalPost },
  stag: {
    places: 'swipe',
    body: stagBody,
    standOff: 1.8,
    sink: -0.2,
    // The neck and head, lowering the antlers into the high line on the swipe's timetable.
    arm: { colour: 'stag', shoulder: [0, 2.2, 0.8], radii: [0.22, 0.32], segments: 7, tip: 0.38, tipDetail: 1, end: 0.2, endDetail: 0, endColour: 'antler', lift: 0.5, outLift: 0.6, nose: 0.2 },
  },
  'giant-snowball': { places: 'block', build: giantSnowball },
  // Sognefjord (coasters).
  'mossy-boulder': { places: 'block', build: mossyBoulder },
  'net-pole': { places: 'slalom', build: netPole },
  'drying-nets': { places: 'curtain', gantry: true, banners: ['netCord', 'netCord', 'netCord'], post: 'netPole', bannerWidth: 0.3, build: () => [] },
  'fjord-troll': {
    places: 'swipe',
    body: fjordTrollBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'fjordTroll', shoulder: [0.9, 2.6, 0.3], radii: [0.3, 0.42], segments: 7, tip: 0.5, tipDetail: 1, end: 0.25, endDetail: 0, endColour: 'fjordTrollMoss', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'ice-lantern': { places: 'slalom', build: iceLantern },
  'snow-troll': {
    places: 'swipe',
    body: snowTrollBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'troll', shoulder: [0.9, 2.6, 0.3], radii: [0.3, 0.42], segments: 7, tip: 0.5, tipDetail: 1, end: 0.25, endDetail: 0, lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'stone-block': { places: 'block', build: stoneBlock },
  barrel: { places: 'block', build: barrel },
  'pine-cone': { places: 'block', build: pineCone },
  buoy: { places: 'block', build: buoy },
  'shipping-container': { places: 'block', build: shippingContainer },
  bollard: { places: 'slalom', build: bollard },
  toadstool: { places: 'slalom', build: toadstool },
  'container-crane': {
    places: 'swipe',
    body: containerCraneBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'craneRed', shoulder: [0, 4.2, 0.3], radii: [0.22, 0.32], segments: 7, tip: 0.5, tipDetail: 1, end: 0.3, endDetail: 0, endColour: 'craneDark', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'black-bear': {
    places: 'swipe',
    body: blackBearBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'blackBear', shoulder: [0.85, 2.5, 0.3], radii: [0.28, 0.4], segments: 7, tip: 0.5, tipDetail: 1, end: 0.25, endDetail: 0, endColour: 'blackBearMuzzle', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'mooring-pole': { places: 'slalom', build: mooringPole },
  'red-gum': { places: 'slalom', build: redGum },
  fisherman: {
    places: 'swipe',
    body: fishermanBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'oarWood', shoulder: [0.6, 2.2, 0.2], radii: [0.12, 0.2], segments: 7, tip: 0.5, tipDetail: 1, end: 0.35, endDetail: 0, endColour: 'oarWood', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'pharaoh-statue': {
    places: 'swipe',
    body: pharaohStatueBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'statueStone', shoulder: [0.75, 3.0, 0.2], radii: [0.26, 0.38], segments: 7, tip: 0.5, tipDetail: 1, end: 0.25, endDetail: 0, endColour: 'statueGold', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  grizzly: {
    places: 'swipe',
    body: grizzlyBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'grizzly', shoulder: [0.9, 2.7, 0.3], radii: [0.3, 0.42], segments: 7, tip: 0.5, tipDetail: 1, end: 0.25, endDetail: 0, endColour: 'grizzlyDark', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'gaudi-chimney': {
    places: 'swipe',
    body: gaudiChimneyBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'tileBlue', shoulder: [0.8, 4.4, 0.3], radii: [0.26, 0.38], segments: 7, tip: 0.5, tipDetail: 1, end: 0.25, endDetail: 0, endColour: 'tileYellow', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  tombstone: { places: 'slalom', build: tombstone },
  'park-totem': {
    places: 'swipe',
    body: parkTotemBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'totemWood', shoulder: [0.9, 3.0, 0.3], radii: [0.28, 0.4], segments: 7, tip: 0.5, tipDetail: 1, end: 0.25, endDetail: 0, endColour: 'totemFace', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'broken-pillar': { places: 'slalom', build: brokenPillar },
  hippo: {
    places: 'swipe',
    body: hippoBody,
    standOff: 2.6,
    sink: -0.6,
    arm: { colour: 'hippo', shoulder: [0, 1.6, 0.6], radii: [0.5, 0.7], segments: 6, tip: 0.75, tipDetail: 1, tipColour: 'hippoBelly', end: 0.35, endDetail: 0, endColour: 'hippoTooth', lift: 0.35, outLift: 0.45, nose: 0.3 },
  },
  'termite-mound': { places: 'block', build: termiteMound },
  'safari-jeep': { places: 'parked', build: safariJeep },
  'hay-bale': { places: 'block', build: hayBale },
  'fence-post': { places: 'slalom', build: fencePost },
  'horse-cart': { places: 'parked', build: horseCart },
  'stone-lion': { places: 'block', build: stoneLion },
  'pop-bumper': { places: 'block', build: popBumper },
  'bumper-post': { places: 'slalom', build: bumperPost },
  'drop-targets': { places: 'block', build: dropTargets },
  'standup-targets': { places: 'parked', build: standupTargets },
  spinner: { places: 'curtain', gantry: true, banners: ['chrome', 'spinnerYellow', 'chrome'], post: 'chrome', bannerWidth: 0.35, build: () => [] },
  'flipper-bat': {
    places: 'swipe',
    body: flipperPostBody,
    standOff: 1.6,
    sink: -0.2,
    arm: { colour: 'flipperWhite', shoulder: [0, 1.2, 0.3], radii: [0.35, 0.55], segments: 5, tip: 0.4, tipDetail: 1, tipColour: 'flipperRubber', end: 0.3, endDetail: 0, endColour: 'flipperRubber', lift: 0.25, outLift: 0.3, nose: 0.2 },
  },
  'tomb-bumper': { places: 'block', build: tombBumper },
  bookcase: { places: 'block', build: bookcase },
  chandelier: {
    places: 'swipe',
    body: chandelierBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'ironDark', shoulder: [0, 5.8, 1.9], radii: [0.06, 0.08], segments: 6, tip: 0.9, tipDetail: 1, tipColour: 'candleGold', end: 0.2, endDetail: 0, endColour: 'candleGold', lift: 1.2, outLift: 1.6, nose: 0.2 },
  },
  'shield-bumper': { places: 'block', build: shieldBumper },
  'spotlight-bumper': { places: 'block', build: spotlightBumper },
  'saucer-bumper': { places: 'block', build: saucerBumper },
  'saucer-targets': { places: 'parked', build: saucerTargets },
  'ray-gun': { places: 'curtain', gantry: true, banners: ['rayPink', 'alienGreen', 'rayPink'], post: 'saucerSilver', bannerWidth: 0.3, build: () => [] },
  alien: {
    places: 'swipe',
    body: alienBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'alienGreen', shoulder: [0.5, 2.0, 0.2], radii: [0.12, 0.18], segments: 7, tip: 0.3, tipDetail: 1, end: 0.15, endDetail: 0, lift: 0.4, outLift: 0.5, nose: 0.2 },
  },
  'stage-curtain': { places: 'curtain', gantry: true, banners: ['curtainRed', 'curtainRed', 'curtainGold'], post: 'curtainGold', bannerWidth: 0.4, build: () => [] },
  'magic-wand': {
    places: 'swipe',
    body: magicianStandBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'wandBlack', shoulder: [0, 2.8, 0.3], radii: [0.08, 0.1], segments: 6, tip: 0.3, tipDetail: 1, tipColour: 'bumperRing', end: 0.12, endDetail: 0, endColour: 'bumperRing', lift: 0.5, outLift: 0.8, nose: 0.2 },
  },
  catapult: { places: 'parked', build: catapult },
  'milkshake-bumper': { places: 'block', build: milkshakeBumper },
  jukebox: { places: 'parked', build: jukeboxes },
  'clock-bumper': { places: 'block', build: clockBumper },
  'gumball-targets': { places: 'parked', build: gumballTargets },
  pendulum: {
    places: 'swipe',
    body: pendulumBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'clockBrass', shoulder: [0, 3.2, 0.3], radii: [0.1, 0.12], segments: 6, tip: 0.6, tipDetail: 1, tipColour: 'clockBrass', end: 0.2, endDetail: 0, endColour: 'clockBrass', lift: 0.5, outLift: 0.8, nose: 0.2 },
  },
  'floating-door': { places: 'curtain', gantry: true, banners: ['doorBlue', 'doorVoid', 'doorBlue'], post: 'doorGold', bannerWidth: 0.4, build: () => [] },
  'pick-bumper': { places: 'block', build: pickBumper },
  'coin-stack': { places: 'block', build: coinStack },
  'token-pusher': { places: 'block', build: tokenPusher },
  'pixel-wall': { places: 'slalom', build: pixelWall },
  'glitch-block': { places: 'block', build: glitchBlock },
  'air-hockey': { places: 'parked', build: airHockey },
  'bonus-prize': { places: 'parked', build: bonusPrize },
  joystick: {
    places: 'swipe',
    body: joystickBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'joyBlack', shoulder: [0, 1.6, 0.3], radii: [0.18, 0.22], segments: 5, tip: 0.6, tipDetail: 1, tipColour: 'joyRed', end: 0.3, endDetail: 0, endColour: 'joyRed', lift: 0.4, outLift: 0.6, nose: 0.2 },
  },
  'claw-arm': {
    places: 'swipe',
    body: clawBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'clawSteel', shoulder: [0, 4.2, 0.3], radii: [0.1, 0.12], segments: 6, tip: 0.45, tipDetail: 0, tipColour: 'clawSteel', end: 0.2, endDetail: 0, endColour: 'clawFrame', lift: 0.5, outLift: 0.9, nose: 0.2 },
  },
  'drum-peg': { places: 'slalom', build: drumPeg },
  'alien-block': { places: 'block', build: alienBlock },
  'laser-pylon': { places: 'slalom', build: laserPylon },
  'laser-curtain': { places: 'curtain', gantry: true, banners: ['laserRed', 'turretGlow', 'laserRed'], post: 'laserPost', bannerWidth: 0.2, build: () => [] },
  'turret-cannon': {
    places: 'swipe',
    body: turretBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'turretGrey', shoulder: [0, 2.2, 0.3], radii: [0.2, 0.26], segments: 6, tip: 0.4, tipDetail: 0, tipColour: 'laserRed', end: 0.2, endDetail: 0, endColour: 'turretGlow', lift: 0.4, outLift: 0.6, nose: 0.2 },
  },
  'pixel-tree': { places: 'slalom', build: pixelTree },
  'pixel-hammer': {
    places: 'swipe',
    body: hammerBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'hammerHandle', shoulder: [0, 3.4, 0.3], radii: [0.12, 0.14], segments: 6, tip: 0.7, tipDetail: 0, tipColour: 'hammerHead', end: 0.2, endDetail: 0, endColour: 'hammerHandle', lift: 0.5, outLift: 0.8, nose: 0.2 },
  },
  'treasure-chests': { places: 'parked', build: treasureChests },
  'wooden-crate': { places: 'block', build: woodenCrate },
  'rope-post': { places: 'slalom', build: ropePost },
  'punching-bag': {
    places: 'swipe',
    body: bagBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'bagChain', shoulder: [0, 4.4, 0.3], radii: [0.06, 0.08], segments: 6, tip: 0.75, tipDetail: 1, tipColour: 'bagRed', end: 0.2, endDetail: 0, endColour: 'bagChain', lift: 0.5, outLift: 0.9, nose: 0.2 },
  },
  'bonus-car': { places: 'parked', build: bonusCar },
  'road-barrel': { places: 'block', build: roadBarrel },
  'toll-boom': {
    places: 'swipe',
    body: boothBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'boomWhite', shoulder: [0, 2.0, 0.3], radii: [0.12, 0.12], segments: 8, tip: 0.25, tipDetail: 0, tipColour: 'boomRed', end: 0.2, endDetail: 0, endColour: 'boomRed', lift: 0.4, outLift: 0.6, nose: 0.2 },
  },
  'pixel-convertible': { places: 'parked', build: pixelConvertible },
  'oil-drum': { places: 'block', build: oilDrum },
  'street-sign': {
    places: 'swipe',
    body: streetSignBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'signPole', shoulder: [0, 4.4, 0.3], radii: [0.1, 0.12], segments: 6, tip: 0.6, tipDetail: 0, tipColour: 'signGreen', end: 0.2, endDetail: 0, endColour: 'signGreen', lift: 0.5, outLift: 0.8, nose: 0.2 },
  },
  'trash-cans': { places: 'parked', build: trashCans },
  'mic-boom': {
    places: 'swipe',
    body: micStandBody,
    standOff: 1.8,
    sink: -0.2,
    arm: { colour: 'micSilver', shoulder: [0, 3.6, 0.3], radii: [0.08, 0.1], segments: 6, tip: 0.35, tipDetail: 1, tipColour: 'ampGrille', end: 0.12, endDetail: 0, endColour: 'ampBlack', lift: 0.5, outLift: 0.8, nose: 0.2 },
  },
  'lightning-rod': { places: 'curtain', gantry: true, banners: ['lightning', 'ironDark', 'lightning'], post: 'ironDark', bannerWidth: 0.3, build: () => [] },
  ginkgo: { places: 'slalom', build: ginkgoTree },
  'temple-guardian': {
    places: 'swipe',
    body: guardianBody,
    standOff: 2.2,
    sink: -0.3,
    arm: { colour: 'guardianStone', shoulder: [0.8, 3.0, 0.2], radii: [0.24, 0.34], segments: 7, tip: 0.42, tipDetail: 1, end: 0.2, endDetail: 0, endColour: 'guardianRed', lift: 0.4, outLift: 0.5, nose: 0.25 },
  },
  'river-ferry': { places: 'parked', build: riverFerry },
  cairn: { places: 'slalom', build: cairn },
  'cowbell-post': { places: 'slalom', build: cowbellPost },
  snowman: { places: 'slalom', build: pegSnowman }, // (a peg's snowman; the big block snowman is its own obstacle type, drawn in ../trackFeatures.js)
  // Peaks.
  serac: { places: 'slalom', build: serac },
  nunatak: { places: 'slalom', build: nunatakPost },
  groundsel: { places: 'slalom', build: groundsel },
  'mani-post': { places: 'slalom', build: maniPost },
  'river-raft': { places: 'parked', build: riverRaft },
  'dragon-tail': {
    places: 'swipe',
    body: dragonTailBody,
    standOff: 1.6,
    sink: -0.3,
    arm: { colour: 'dragonTail', shoulder: [0, 1, 0.8], radii: [0.2, 0.45], segments: 8, tip: 0.4, tipDetail: 0, tipColour: 'dragonSpine', end: 0.2, endDetail: 0, lift: 0.4, outLift: 0.4, nose: 0.25 },
  },
  // Track and Field.
  hurdle: { places: 'slalom', build: hurdle },
  'steeple-barrier': { places: 'block', upright: true, build: steepleBarrier },
  'steeple-peg': { places: 'slalom', build: steeplePeg },
  'hurdle-cart': { places: 'parked', build: hurdleCart },
  // The Block Series.
  'cube-pillar': { places: 'slalom', build: cubePillar },
  'gem-pillar': { places: 'slalom', build: (add, mat, group, point, q, size) => cubePillar(add, mat, group, point, q, size, { tones: ['cubeStoneDark', 'cubeBasalt'], cap: 'gemCyan' }) },
  'magma-pillar': { places: 'slalom', build: (add, mat, group, point, q, size) => cubePillar(add, mat, group, point, q, size, { tones: ['cubeBasalt', 'cubeStoneDark'], cap: 'cubeMagma' }) },
  'voxel-cube': { places: 'block', build: voxelCube },
  'block-pieces': { places: 'parked', build: blockPieces },
  'block-crane': {
    places: 'swipe',
    body: blockCraneBody,
    standOff: 1.9,
    sink: -0.2,
    arm: { colour: 'blockArm', shoulder: [0, 3.4, 0.3], radii: [0.16, 0.18], segments: 6, tip: 0.55, tipDetail: 0, tipColour: 'pieceCoral', end: 0.2, endDetail: 0, endColour: 'blockArm', lift: 0.5, outLift: 0.8, nose: 0.2 },
  },
};
