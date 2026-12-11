// The video recorder's page (development only, never part of the website: client/video/README.md).
// Draws a track and a race through the game's own drawing (TrackScene) and cameras, frame by frame,
// with nothing on screen but the picture and the video's own texts. record.mjs drives it from a
// headless browser and turns the frames into an MP4.
//   /video/recorder.html?track=<slug>&race=<name>   (client/dev/.tracks/<slug>.json and <name>.json:
//   node scripts/video-race.js writes both)
// window.rec:
//   flyover(ms)                 the calm helicopter flyover (FLY_MS long, ?fly=<ms>), the field at the gate
//   race(t, { speed })          the race at t ms after GO (negative: the countdown) through the game's
//                               cameras (follow, TV moments, the finish shot, the winner's push-in);
//                               frames must come in order (jumping back starts the race again)
//   look(t, { from, to, fov })  the race at t from a fixed camera ([x, y, z] each)
//   finishSide(t, opts)         the race at t from beside the finish line (the slow-motion replay)
//   text({ top, opacity })      the video's one line of text (template.json's style and place; null: none)
//   podium(k, rows)             the podium card (k: 0 hidden … 1 shown)
//   broadcast(t, opts)          the broadcast overlay at race time t (the standings tower, the race clock and sectors, name tags)
//   intro(k, { title, sub })    the broadcast's intro card;  results(k, { title, sub, city }) the results board
// The look (colours, font, the text's size and place, the mark's corner) comes from template.json.
import { Box3, Raycaster, Vector3 } from 'three';
import { TrackScene } from '../src/three/TrackScene';
import { frameAtTime } from '../src/utils/splits';
import { COUNTDOWN_MS } from '../src/three/startCamera';
import { flyoverHighlight, flyoverPath } from '../src/three/flyover';
import { HOUSE_LOOKS, dressEntries, lookName } from '../src/shared/marbles';
import { GLOSS, badgeOf } from '../src/shared/marbles/badge';
import { pictureBackground } from '../src/site/marbles/picture';
import { bumpHits, footprintsOf, marbleHits } from './collisions.js';

const params = new URLSearchParams(window.location.search);
const slug = params.get('track');
const FLY_MS = Number(params.get('fly') || 13000);
const track = await (await fetch(`../dev/.tracks/${slug}.json`)).json();
// The template: the brand's colours, font, text style and the mark's corner (template.json).
const T = await (await fetch('./template.json')).json();
{
  const css = document.documentElement.style;
  const tall = window.innerHeight > window.innerWidth;
  for (const k of ['navy', 'yellow', 'orange', 'text']) css.setProperty(`--${k}`, T.colours[k]);
  css.setProperty('--line', T.colours[T.text.colour] ?? T.colours.text); // (the tagline's colour: template text.colour)
  css.setProperty('--font', `'${T.font}'`);
  css.setProperty('--text-size', `${T.text.sizeVmin}vmin`);
  css.setProperty('--text-top', tall ? T.text.topTall : T.text.topWide);
  if (params.get('reel')) document.documentElement.classList.add('reel'); // (the reels' safe zones: recorder.html)
  css.setProperty('--mark-size', `${T.mark.sizeVmin}vmin`);
  css.setProperty('--mark-margin', `${T.mark.marginVmin}vmin`);
  css.setProperty('--mark-opacity', String(T.mark.opacity));
  document.getElementById('mark').setAttribute('class', T.mark.corner);
  document.getElementById('podiumTitle').textContent = T.podium.title;
}
const race = await (await fetch(`../dev/.tracks/${params.get('race')}.json`)).json();
// The field in the standard collection's finished looks (never a seasonal or limited one), named after them.
// (Designs kept out of the videos, template.json houseLooksExclude: Champion Shooter while its trademark check is open; Moses, 3 Nov 2026.)
const VIDEO_LOOKS = HOUSE_LOOKS.filter((slug) => !(T.houseLooksExclude ?? []).some((d) => slug.startsWith(`${d}-`)));
race.entries = dressEntries(race.entries, params.get('race'), VIDEO_LOOKS);
// (The Marble Spotlight: its marble worn by the entry the race file names; whoever wore that look takes the other's. Looks only.)
{
  const sp = race.video?.spotlight;
  if (sp) {
    const was = race.entries[sp.index].marble.look;
    race.entries = race.entries.map((e, i) => (i === sp.index ? { ...e, marble: { ...e.marble, look: sp.look } } : e.marble.look === sp.look ? { ...e, marble: { ...e.marble, look: was } } : e));
  }
}
race.entries = race.entries.map((e) => ({ ...e, marble: { ...e.marble, name: lookName(e.marble.look) ?? e.marble.name } }));
// (The Demo league, video/league: each racer, by gate, keeps one look across every race and is shown by their
// username, race.league = { names: [...], looks: [...] } by gate; looks only, the race unchanged. 25 Nov 2026.)
if (race.league) {
  const L = race.league;
  race.entries = race.entries.map((e) => ({ ...e, marble: { ...e.marble, look: VIDEO_LOOKS.includes(L.looks?.[e.lane]) ? L.looks[e.lane] : e.marble.look, name: L.names?.[e.lane] ?? e.marble.name } }));
}

const canvas = document.getElementById('view');
const scene = new TrackScene(canvas, { interactive: false, lite: false, scenery: true, maxPixelRatio: 1 });
scene.billboardSource = async () => [];
scene.setSize(window.innerWidth, window.innerHeight);
scene.setTrack(track);
scene.render = () => {}; // (this page draws each frame itself, at full size: no frame pacing, no lowered resolution)

const countdown = race.start ? Math.max(COUNTDOWN_MS, race.start.countdownMs ?? 0) : 0;
const winnerIndex = race.results.reduce((a, r, i) => (r.finishTimeMs < race.results[a].finishTimeMs ? i : a), 0);
const winner = race.results[winnerIndex];
const frameAt = (t) => {
  const f = frameAtTime(race.frames, race.tickMs, t);
  return t < 0 && f ? { ...f, t } : f;
};
let clock = null;
let panState = null;
function beginRace() {
  scene.setRace(race.entries, [], race.results, race.start ? { ...race.start, countdownMs: countdown, frame: race.frames[0] } : null);
  scene.setCameraMode('follow');
  scene.setCelebration({ index: winner.index ?? winnerIndex, ms: winner.finishTimeMs });
  clock = -countdown - 1000 / 60;
}
function draw(t) {
  scene.effects?.update(t / 1000, scene.camera.position);
  scene.holiday?.tick(t / 1000, scene.camera.position);
  scene.renderer.render(scene.scene, scene.camera);
}
/**
 * The race on to `t`, a step of `step` race ms at a time (the cameras easing 1/60 s a step), the game's
 * camera following `follow` ('leader' or an entry index: a marble in the pack). A new marble to follow
 * is a cut: the camera starts afresh behind it rather than sweeping across.
 */
let following = 'leader';
function advanceTo(t, step = 1000 / 60, follow = 'leader') {
  if (clock === null || t < clock - 1) beginRace();
  if (clock < -countdown) clock = -countdown;
  if (follow !== following) { following = follow; scene.main.ready = false; }
  // (Far behind: catch up in bigger steps, the cameras settled by the last few.)
  while (t - clock > 400) { clock += 50; scene.updateRace(frameAt(clock), follow, 0.05); }
  while (clock < t - 0.5) { clock = Math.min(t, clock + step); scene.updateRace(frameAt(clock), follow, 1 / 60); }
  clock = t;
}
let groupState = null;
const savedAims = {};
const BASE_FOV = scene.camera.fov;
let custom = false; // (a shot of this page's own camera: the game's camera starts afresh after it, at its own lens)
function place({ from, to, fov }) {
  scene.tvLens = undefined;
  custom = true;
  scene.camera.fov = BASE_FOV;
  scene.camera.position.set(...from);
  scene.camera.near = 0.3;
  scene.camera.far = scene.sky.scale.x * 1.2;
  if (fov) scene.camera.fov = fov;
  scene.camera.lookAt(...to);
  scene.camera.updateProjectionMatrix();
  scene.camera.updateMatrixWorld();
}
/** A spot on the track (share of the way down): its centre, sideways and forward directions. */
/** Whether object o sits inside group g. */
function isInside(o, g) { for (let x = o; x; x = x.parent) if (x === g) return true; return false; }
function spot(p) {
  const { samples, segments } = scene.centerline;
  const f = Math.min(1, Math.max(0, p)) * segments;
  const i = Math.min(segments - 1, Math.floor(f));
  const a = samples[i];
  const b = samples[i + 1];
  return { pos: new Vector3().lerpVectors(a.pos, b.pos, f - i), side: new Vector3(a.side.x, 0, a.side.z).normalize(), ahead: new Vector3(a.tangent.x, 0, a.tangent.z).normalize() };
}

// The long flyover: the game's own flight (flyover.js), given FLY_MS instead of the game's 4 s.
let flight = null;
function longFlight() {
  if (flight) return flight;
  scene.flyoverFor(); // (works out where the flight can go: the heights over the scenery)
  flight = flyoverPath(scene.centerline, scene.flyoverTopAt.topAt, {
    highlight: flyoverHighlight(scene.track), end: scene.countdownStart(), aspect: scene.camera.aspect, fov: scene.camera.fov, durationMs: FLY_MS,
  });
  return flight;
}

// ── The texts and the podium (HTML over the picture) ──────────────────────
const $ = (id) => document.getElementById(id);
const fmt = (ms) => `${(ms / 1000).toFixed(2)} s`;


// ── The broadcast overlay (plans.mjs broadcast; template.json broadcast) ──
const B = T.broadcast ?? {};
const lookOf = (i) => race.entries[i]?.marble?.look;
const chipCss = (i) => `${GLOSS}, ${pictureBackground(badgeOf(lookOf(i)), lookOf(i))}`;
const nameOf = (i) => race.entries[i]?.marble?.name ?? `#${i + 1}`;
const finishOf = Object.fromEntries(race.results.map((r) => [r.index, r.finishTimeMs]));
const winMs = winner.finishTimeMs;
// When the race (its first marble) first reached each share of the track: the gap of a marble is how long ago
// the front of the race was where it is now (the broadcast's gap to the leader).
const BINS = 4000;
const firstAt = new Float64Array(BINS + 1).fill(Infinity);
{
  // (Between two frames, the front of the race is taken to move evenly: gaps to the millisecond, not the frame.)
  let reached = -1;
  let prevT = 0;
  let prevP = 0;
  race.frames.forEach((f, k) => {
    const t = f.t ?? k * race.tickMs;
    const pNow = Math.max(...f.p);
    const top = Math.min(BINS, Math.floor(pNow * BINS));
    for (let b = reached + 1; b <= top; b += 1) firstAt[b] = pNow > prevP ? prevT + ((b / BINS - prevP) / (pNow - prevP)) * (t - prevT) : t;
    if (top > reached) reached = top;
    prevT = t;
    prevP = Math.max(prevP, pNow);
  });
}
const SECTOR_AT = [1 / 3, 2 / 3, 1].map((q) => (q >= 1 ? winMs : firstAt[Math.floor(q * BINS)]));
const clockText = (ms) => { const m = Math.max(0, ms); return `${Math.floor(m / 60000)}:${String(Math.floor((m % 60000) / 1000)).padStart(2, '0')}.${String(Math.floor(m % 1000)).padStart(3, '0')}`; };
const secText = (ms) => (ms / 1000).toFixed(3);
const orderAt = (t) => {
  const f = frameAt(Math.max(0, t));
  if (!f) return [];
  // (Finished marbles by their finish; the rest by how far down the track.)
  return race.entries.map((_, i) => i).sort((a, b) => {
    const fa = finishOf[a] !== undefined && finishOf[a] <= t ? finishOf[a] : null;
    const fb = finishOf[b] !== undefined && finishOf[b] <= t ? finishOf[b] : null;
    if (fa !== null || fb !== null) return (fa ?? Infinity) - (fb ?? Infinity);
    return (f.p[b] ?? 0) - (f.p[a] ?? 0) || a - b;
  });
};
const gapOf = (i, t) => {
  if (finishOf[i] !== undefined && finishOf[i] <= t) return finishOf[i] - winMs;
  const f = frameAt(t);
  const x = Math.min(1, f.p[i] ?? 0) * BINS;
  const b = Math.min(BINS - 1, Math.floor(x));
  const at = firstAt[b] + (firstAt[b + 1] - firstAt[b]) * (x - b);
  return Math.max(0, t - at);
};
let towerKey = '';
let sectorKey = '';
const broadcastApi = {
  broadcast(t, { opacity = 1, label = null, tags = true, captionOn = false } = {}) {
    $('bc').style.opacity = String(opacity);
    if (!opacity) return;
    $('tGp').textContent = B.towerTitle ?? 'GRAND PRIX';
    $('tCity').textContent = B.city ?? '';
    const ord = orderAt(t);
    const before = orderAt(t - 1500);
    const rows = ord.slice(0, B.towerRows ?? 10).map((i, k) => {
      const was = before.indexOf(i);
      const arrow = t <= 1500 || was === k ? '' : was > k ? 'up' : 'down';
      let gap;
      if (t <= 0) gap = `Gate ${(race.entries[i].lane ?? i) + 1}`;
      else if (k === 0) gap = finishOf[i] !== undefined && finishOf[i] <= t ? secText(finishOf[i]) : B.leader ?? 'Leader';
      else gap = `+${secText(gapOf(i, t))}`;
      return `<div class="trow p${k + 1}"><span class="pos">${k + 1}</span><span class="chip" style="background:${chipCss(i)}"></span><span class="nm">${nameOf(i)}</span><span class="gap${k === 0 ? ' lead' : ''}">${gap}</span><span class="arrow ${arrow}">${arrow === 'up' ? '▲' : arrow === 'down' ? '▼' : ''}</span></div>`;
    }).join('');
    if (rows !== towerKey) { towerKey = rows; $('trows').innerHTML = rows; }
    // The race clock (from GO; it stops when the winner crosses the line) and the three sectors (the front of the race's times).
    const shown = Math.min(Math.max(0, t), winMs);
    $('clock').textContent = clockText(shown);
    $('clockLbl').textContent = t >= winMs ? (B.finished ?? 'Finished').toUpperCase() : 'RACE TIME';
    const names = B.sectors ?? ['S1', 'S2', 'S3'];
    const cells = SECTOR_AT.map((end, k) => {
      const start = k ? SECTOR_AT[k - 1] : 0;
      const state = t >= end ? 'done' : t >= start && t > 0 ? 'now' : '';
      const v = state === 'done' ? secText(end - start) : state === 'now' ? secText(t - start) : '—';
      return `<div class="sector ${state}"><div class="k">${names[k]}</div>${v}</div>`;
    }).join('');
    if (cells !== sectorKey) { sectorKey = cells; $('sectors').innerHTML = cells; }
    const rt = $('replayTag');
    rt.style.display = label ? 'block' : 'none';
    rt.textContent = label ?? '';
    // Name tags over the marbles near the camera (in front of it and on screen, the nearest few).
    const near = [];
    if (tags && t > -500) {
      const cam = scene.camera;
      const W = window.innerWidth;
      const H = window.innerHeight;
      for (let i = 0; i < race.entries.length; i += 1) {
        if (finishOf[i] !== undefined && finishOf[i] < t - 1500) continue;
        const pos = scene.marbles?.positionOf?.(i);
        if (!pos) continue;
        const d = pos.distanceTo(cam.position);
        if (d > (B.tagNearMetres ?? 24) || d < 1.5) continue;
        const q = pos.clone().add(new Vector3(0, 0.62, 0)).project(cam); // (the marble's top: the tag stands just above it)
        if (q.z > 1 || Math.abs(q.x) > 0.92 || q.y > 0.9 || q.y < -0.92) continue;
        const x = (q.x * 0.5 + 0.5) * W;
        const y = (0.5 - q.y * 0.5) * H;
        if (x < W * 0.27 && y < H * 0.42) continue; // (under the tower)
        if (x > W * 0.62 && y < H * 0.2) continue; // (under the clock and the mark)
        if (captionOn && x < W * 0.66 && y > H * 0.74) continue; // (under the caption)
        if (H > W && (y > H * 0.78 || x > W * 0.84 || y < H * 0.3)) continue; // (a phone: clear of the apps' buttons and of the tower)
        near.push({ i, d, x, y });
      }
      near.sort((a, b) => a.d - b.d);
    }
    const place = new Map(ord.map((i, k) => [i, k + 1]));
    // (No two tags over each other: a nearer marble's tag wins the place.)
    const placed = [];
    const vmin = Math.min(window.innerWidth, window.innerHeight) / 100;
    const shownTags = [];
    for (const n of near) {
      if (shownTags.length >= (B.tagMax ?? 6)) break;
      n.y -= 1.6 * vmin;
      const w = (nameOf(n.i).length * 0.95 + 5.5) * vmin;
      const box = [n.x - w / 2, n.y - 3 * vmin, n.x + w / 2, n.y];
      if (placed.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) continue;
      placed.push(box);
      shownTags.push(n);
    }
    $('tags').innerHTML = shownTags.map((n) => `<div class="tag" style="left:${n.x.toFixed(0)}px;top:${n.y.toFixed(0)}px"><span class="chip" style="width:1.8vmin;height:1.8vmin;background:${chipCss(n.i)}"></span><b>${place.get(n.i)}</b>${nameOf(n.i)}</div>`).join('');
  },
  /**
   * The championship's timing board (Moses, 28 Nov 2026): the top 5 at a timing point, each marble's race time
   * there and its gap to the leader (rows from plans.mjs champLive: { i, ms, gap }), big for a phone.
   */
  timing(k = 0, { title = '', sub = '', rows = [] } = {}) {
    const el = $('timing');
    el.style.opacity = String(k);
    el.style.transform = `translateX(-50%) translateY(${(1 - k) * 24}px)`;
    if (k <= 0) return;
    const key = JSON.stringify([title, rows]);
    if (el.dataset.key === key) return;
    el.dataset.key = key;
    $('timT').textContent = title.toUpperCase();
    $('timS').textContent = sub;
    $('timR').innerHTML = rows.map((r, n) => `<div class="tr${n === 0 ? ' w' : ''}"><span class="ps">${n + 1}</span><span class="ch" style="background:${chipCss(r.i)}"></span><span>${nameOf(r.i)}</span><span class="tm">${clockText(r.ms).replace(/^0:/, '')}</span><span class="gp">${n === 0 ? (B.leader ?? 'Leader') : `+${(r.gap / 1000).toFixed(r.gap < 100 ? 2 : 1)} s`}</span></div>`).join('');
  },
  /** The hook's big line (a number in it in yellow). */
  hook(k, text = '') {
    const el = $('hook');
    el.style.opacity = String(k);
    if (k > 0) el.innerHTML = text.replace(/^([\d.]+ seconds)/, '<em>$1</em>');
  },
  /** Rings and names on marbles (the hook's three contenders), in screen order left to right. */
  markers(k, members = []) {
    const el = $('markers');
    el.style.opacity = String(k);
    if (!k || !members.length) { el.innerHTML = ''; return; }
    const cam = scene.camera;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const right = new Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const labels = [];
    el.innerHTML = members.map((i) => {
      const pos = scene.marbles?.positionOf?.(i);
      if (!pos) return '';
      const c = pos.clone().project(cam);
      const e = pos.clone().addScaledVector(right, 0.55).project(cam);
      if (c.z > 1) return '';
      const x = (c.x * 0.5 + 0.5) * W;
      const y = (0.5 - c.y * 0.5) * H;
      const r = Math.max(18, Math.abs((e.x - c.x) * 0.5 * W)) * 1.35;
      // (Labels that would touch another are lifted above it.)
      let ly = y - r - 10;
      const w = nameOf(i).length * 0.018 * Math.min(W, H) + 30;
      while (labels.some((o) => Math.abs(o.x - x) < (o.w + w) / 2 && Math.abs(o.y - ly) < 0.045 * Math.min(W, H))) ly -= 0.05 * Math.min(W, H);
      labels.push({ x, y: ly, w });
      return `<div class="mk" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${(2 * r).toFixed(0)}px;height:${(2 * r).toFixed(0)}px"></div><div class="mkl" style="left:${x.toFixed(0)}px;top:${ly.toFixed(0)}px">${nameOf(i)}</div>`;
    }).join('');
  },
  /** raceTall: the vertical short's results board, the first `rows` finishers (place, marble and gate, gap). */
  resultsTall(k = 0, { title = 'Results', rows = 4, gate = 'Gate' } = {}) {
    const el = $('resT');
    el.style.opacity = String(k);
    if (k <= 0 || el.dataset.done) return;
    el.dataset.done = '1';
    const fin = [...race.results].filter((r) => Number.isFinite(r.finishTimeMs)).sort((a, b) => a.finishTimeMs - b.finishTimeMs).slice(0, rows);
    $('resTt').textContent = title.toUpperCase();
    $('resTr').innerHTML = fin.map((r, k2) => `<div class="tr4${k2 === 0 ? ' w' : ''}"><span class="ps">${k2 + 1}</span><span class="ch" style="background:${chipCss(r.index)}"></span><span class="nm">${nameOf(r.index)}<small>${gate} ${(race.entries[r.index].lane ?? r.index) + 1}</small></span><span class="gp">${k2 === 0 ? clockText(r.finishTimeMs).replace(/^0:/, '') : `+${secText(r.finishTimeMs - fin[0].finishTimeMs)}`}</span></div>`).join('');
  },
  /** The small line (one at a time, under the big lines): template.json abTall.lines. */
  line(k = 0, text = '') {
    const el = $('line');
    el.style.opacity = String(k);
    if (k > 0 && el.textContent !== text) el.textContent = text;
  },
  /** The big end card over the frame (abTall): "Play free" and the address, large, in our yellow; then the follow line under it (4 Nov 2026). */
  endBig(k = 0, l1 = '', l2 = '', l3 = '') {
    const el = $('endBig');
    el.style.opacity = String(k);
    el.style.transform = `scale(${0.94 + 0.06 * k})`;
    if (k > 0) { $('endBig1').textContent = l1; $('endBig2').textContent = l2; $('endBig3').textContent = l3; }
  },
  /** The end card's calm: the frame darkened (0–1 black), under the big lines. */
  dim(k = 0) { $('dimFx').style.opacity = String(k); },
  rewind(on) {
    $('rewindFx').style.display = on ? 'block' : 'none';
    $('view').style.filter = on ? 'saturate(0.55) contrast(1.15) blur(0.6px)' : '';
  },
  caption(k, text = '', { big = false } = {}) {
    const el = $('cap');
    el.style.opacity = String(k);
    el.style.transform = `translateY(${(1 - k) * 18}px)`;
    if (k > 0 && el.textContent !== text) el.textContent = text;
    el.classList.toggle('big', big);
  },
  intro(k, { title = '', sub = '' } = {}) {
    const el = $('intro');
    el.style.opacity = String(k);
    el.style.transform = `translateX(${(1 - k) * -40}px)`;
    if (k > 0) {
      $('introT').innerHTML = title.replace(/·\s*(.*)$/, '· <em>$1</em>');
      $('introS').textContent = sub;
    }
  },
  results(k, { title = 'Results', sub = '', winnerLabel = 'Winner', columns = ['Pos', 'Marble', 'Gate', 'Time', 'Gap'] } = {}) {
    const el = $('results');
    el.style.opacity = String(k);
    if (k <= 0 || el.dataset.done) return;
    el.dataset.done = '1';
    const fin = [...race.results].filter((r) => Number.isFinite(r.finishTimeMs)).sort((a, b) => a.finishTimeMs - b.finishTimeMs);
    const w = fin[0];
    $('wLab').textContent = winnerLabel.toUpperCase();
    $('wBall').style.background = chipCss(w.index);
    $('wWho').textContent = nameOf(w.index);
    $('wTm').textContent = clockText(w.finishTimeMs);
    $('rTitle').textContent = title.toUpperCase();
    $('rSub').textContent = sub;
    const hd = `<div class="rrow hd"><span class="c">${columns[0]}</span><span></span><span>${columns[1]}</span><span class="c">${columns[2]}</span><span class="r">${columns[3]}</span><span class="r">${columns[4]}</span></div>`;
    $('rrows').innerHTML = hd + fin.map((r, k2) => `<div class="rrow${k2 === 0 ? ' w' : ''}"><span class="c pl">${k2 + 1}</span><span class="chip" style="background:${chipCss(r.index)}"></span><span>${nameOf(r.index)}</span><span class="c">${(race.entries[r.index].lane ?? r.index) + 1}</span><span class="r">${clockText(r.finishTimeMs)}</span><span class="r">${k2 === 0 ? '—' : `+${secText(r.finishTimeMs - w.finishTimeMs)}`}</span></div>`).join('');
  },
};

/*
 * The crowd in shot (Moses, 11 Dec 2026, the second championship: cheering only when people are cheering on screen).
 * Where the scenery has people watching: the Grand Prix and Track and Field stands (scenery.userData.crowds), the
 * spectator figures on the banks (userData.spectators) and the stands and crowds among the still scenery and the
 * landmarks (userData.stillParts, by name). cheer() → how big the nearest crowd in the picture is (its radius over the
 * half-height of the view, 0 when none is in it): in front of the camera, inside the frame, within CHEER.far metres
 * and not hidden behind scenery. Looks only: it reads the scene, never the race.
 */
const CHEER = { far: 150, crowdR: 6, figureR: 1.3, partMaxR: 8, cell: 6 };
const CROWD_NAME = /grandstand|spectator|crowd|bleacher|timber-stand|audience/i;
let cheerSpots = null;
let cheerSolid = null;
const cheerRay = new Raycaster();
function crowdSpots() {
  const ud = scene.scenery?.userData ?? {};
  const out = [];
  for (const c of ud.spectators ?? []) out.push({ c: c.clone(), r: CHEER.figureR, what: 'figure' });
  const size = new Vector3();
  const boxSpots = (box, what) => {
    // (A long stand: spots every 2 radii along its longest side, so each stretch counts where it is.)
    box.getSize(size);
    const long = Math.max(size.x, size.z);
    const k = Math.max(1, Math.ceil(long / (CHEER.partMaxR * 2)));
    const r = Math.min(CHEER.partMaxR, Math.max(2, Math.hypot(size.x, size.y, size.z) / 2 / k));
    for (let i = 0; i < k; i += 1) {
      const c = new Vector3((box.min.x + box.max.x) / 2, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2);
      const f = (i + 0.5) / k - 0.5;
      if (size.x >= size.z) c.x += f * size.x; else c.z += f * size.z;
      out.push({ c, r, what });
    }
  };
  // (A crowd mesh, often every spectator of the track merged into one: its own corners, gathered into CHEER.cell
  // metre cells, each a spot where people really are; never its whole box, which spans the empty ground between.)
  let meshes = 0;
  const p = new Vector3();
  scene.scenery?.traverse?.((o) => {
    if (!o.isMesh || !CROWD_NAME.test(o.name ?? '') || !o.geometry?.attributes?.position) return;
    meshes += 1;
    o.updateMatrixWorld();
    const pos = o.geometry.attributes.position;
    const cells = new Map();
    const step = Math.max(1, Math.floor(pos.count / 40000));
    for (let i = 0; i < pos.count; i += step) {
      p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      const key = `${Math.floor(p.x / CHEER.cell)},${Math.floor(p.y / CHEER.cell)},${Math.floor(p.z / CHEER.cell)}`;
      const c = cells.get(key) ?? { s: new Vector3(), n: 0 };
      c.s.add(p); c.n += 1;
      cells.set(key, c);
    }
    for (const c of cells.values()) if (c.n >= 6) out.push({ c: c.s.divideScalar(c.n), r: CHEER.cell / 2, what: `mesh:${o.name}` });
  });
  // (The stands' centres only where the scenery has no crowd mesh to go by: a centre can peep over a ridge that hides
  // every person on the stand.)
  if (!meshes) for (const c of ud.crowds ?? []) out.push({ c: c.clone(), r: CHEER.crowdR, what: 'crowd' });
  for (const part of ud.stillParts ?? []) {
    if (!(CROWD_NAME.test(part.name) || /landmark:.*(crowd|stand)/.test(part.name)) || /gingerbread/.test(part.name)) continue; // (gingerbread stands: market stalls)
    if (meshes && /grandstand/.test(part.name)) continue; // (the people on them are the crowd mesh's spots)
    boxSpots(part.box, part.name);
  }
  return out;
}
function cheer() {
  cheerSpots ??= crowdSpots();
  window.rec.cheerLast = null;
  if (!cheerSpots.length) return 0;
  if (!cheerSolid) {
    cheerSolid = [];
    const skip = scene.marbles?.group;
    scene.scene.traverse((o) => { if (o.isMesh && !o.isSprite && o.visible !== false && o.geometry && !(skip && isInside(o, skip))) cheerSolid.push(o); });
  }
  const cam = scene.camera;
  cam.updateMatrixWorld();
  const half = Math.tan(((cam.fov ?? 50) * Math.PI) / 360);
  const v = new Vector3();
  const seen = [];
  for (const s of cheerSpots) {
    const dist = cam.position.distanceTo(s.c);
    if (dist > CHEER.far + s.r) continue;
    v.copy(s.c).project(cam);
    if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue;
    seen.push({ s, dist, k: s.r / Math.max(1, dist) / half });
  }
  seen.sort((a, b) => b.k - a.k);
  for (const x of seen.slice(0, 6)) {
    // (Hidden behind scenery: something solid between the camera and the crowd, well short of it.)
    const dir = x.s.c.clone().sub(cam.position).normalize();
    cheerRay.set(cam.position, dir);
    cheerRay.far = Math.max(0.5, x.dist - x.s.r - 1);
    // (And the land: a ridge or a dune shaped where the ray can't hit it; the scenery's ground height every 3 m.)
    const groundAt = scene.scenery?.userData?.groundAt;
    if (groundAt) {
      let under = false;
      const q = new Vector3();
      for (let d = 4; d < x.dist - x.s.r; d += 3) {
        q.copy(cam.position).addScaledVector(dir, d);
        const g = groundAt(q.x, q.z);
        if (Number.isFinite(g) && g > q.y + 0.3) { under = true; break; }
      }
      if (under) continue;
    }
    if (cheerRay.intersectObjects(cheerSolid, false).length === 0) { window.rec.cheerLast = { what: x.s.what, r: x.s.r, dist: Math.round(x.dist), k: +x.k.toFixed(3), c: x.s.c.toArray().map(Math.round) }; return x.k; }
  }
  return 0;
}

window.rec = {
  cheer,
  ready: (async () => { beginRace(); await scene.whenReady?.(); await new Promise((r) => setTimeout(r, 600)); await document.fonts.ready; return true; })(),
  info() {
    const fin = race.results.map((r) => r.finishTimeMs).filter(Number.isFinite).sort((a, b) => a - b);
    const tv = (scene.tvCams ?? []).map((c) => ({ p: c.p, s: c.s, pos: c.pos.toArray() }));
    return {
      name: track.name, countdownMs: countdown, durationMs: race.durationMs, winnerMs: fin[0], margin: fin[1] - fin[0], flyMs: FLY_MS, tv,
      arc: scene.channel?.arc ?? scene.centerline.samples.reduce((a, x, i, all) => a + (i ? x.pos.distanceTo(all[i - 1].pos) : 0), 0),
      podium: [...race.results].sort((a, b) => a.finishTimeMs - b.finishTimeMs).slice(0, 3).map((r) => {
        const e = race.entries[r.index];
        return { name: e.marble.name, look: e.marble.look, ms: r.finishTimeMs, index: r.index, gate: (e.lane ?? r.index) + 1 };
      }),
      // The front-facing shots' places (the championship, Moses, 29 Nov 2026): where the track drops or turns hardest,
      // each with the side of the track a camera beside it (12 m past the spot, 6 m out, 6 m up, looking back up the
      // track) sees the most of the 40 m coming down to it from (`clear`: the share of sight lines not blocked by
      // scenery, billboards or the land), best first.
      spots: (() => {
        const arc = scene.channel?.arc ?? 1000;
        const all = [];
        for (let q = 0.1; q <= 0.93; q += 0.005) {
          const d = 12 / arc;
          const a = spot(q - d).pos; const b = spot(q).pos; const c = spot(q + d).pos;
          const u = new Vector3(b.x - a.x, 0, b.z - a.z); const v = new Vector3(c.x - b.x, 0, c.z - b.z);
          const turn = u.length() > 0.01 && v.length() > 0.01 ? u.angleTo(v) : 0;
          const drop = (a.y - c.y) / Math.max(1, a.distanceTo(c));
          all.push({ p: q, score: Math.max(0, drop) * 6 + turn * 0.5, drop, turn });
        }
        all.sort((x, y) => y.score - x.score);
        const ray = new Raycaster();
        ray.camera = scene.camera;
        const solid = [];
        const skip = scene.marbles?.group;
        scene.scene.traverse((o) => { if (o.isMesh && !o.isSprite && o.visible !== false && o.geometry && !(skip && isInside(o, skip))) solid.push(o); });
        const sees = (from, to) => {
          const dir = to.clone().sub(from);
          const dist = dir.length();
          ray.set(from, dir.normalize());
          ray.far = dist - 1.5;
          return ray.intersectObjects(solid, false).length === 0;
        };
        const out = [];
        for (const x of all.slice(0, 40)) {
          let best = null;
          for (const side of [1, -1]) {
            const s0 = spot(x.p + 12 / arc);
            const from = s0.pos.clone().addScaledVector(s0.side, 6 * side).add(new Vector3(0, 6, 0));
            const ground = scene.scenery?.userData?.groundAt?.(from.x, from.z);
            if (Number.isFinite(ground) && from.y < ground + 2) from.y = ground + 2;
            let ok = 0; let n = 0;
            for (let m = 6; m <= 46; m += 5) { n += 1; if (sees(from, spot(x.p + (12 - m) / arc).pos.add(new Vector3(0, 0.5, 0)))) ok += 1; }
            if (!best || ok / n > best.clear) best = { side, clear: ok / n };
          }
          out.push({ ...x, ...best });
        }
        return out;
      })(),
      // When the leader first reaches share p of the track (ms after GO): for placing cuts.
      leaderAt: Object.fromEntries([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 1].map((p) => {
        const f = race.frames.find((fr) => Math.max(...fr.p) >= p);
        return [p, f ? (f.t ?? race.frames.indexOf(f) * race.tickMs) : race.durationMs];
      })),
    };
  },
  flyover(ms) {
    if (clock === null || clock > -countdown) { beginRace(); advanceTo(-countdown); }
    const path = longFlight();
    const { camera, target } = path.poseAt(Math.min(ms, FLY_MS));
    scene.camera.position.copy(camera);
    scene.camera.lookAt(target);
    scene.camera.updateMatrixWorld();
    scene.main.ready = false;
    scene.features?.update(-countdown);
    scene.structures?.update(-countdown);
    draw(-countdown);
  },
  race(t, { step, follow = 'leader' } = {}) {
    if (custom) { custom = false; scene.tvLens = undefined; scene.camera.fov = BASE_FOV; scene.camera.updateProjectionMatrix(); scene.main.ready = false; }
    advanceTo(t, step, follow);
    draw(t);
  },
  /**
   * The race at t from a camera riding behind and above a group of marbles (`members`: entry
   * indexes; the pack, or the whole field leaving the gate), looking on down the track at them:
   * the broadcast's wide chase. Eased, so it glides; `shot` (any key) snaps it when a new shot starts.
   */
  group(t, { members, shot, back = 11, up = 6.5, ahead = 6, side = 0, fov = 46, step }) {
    advanceTo(t, step, 'leader');
    const pts = members.map((i) => scene.marbles.positionOf(i)).filter(Boolean);
    if (!pts.length) { draw(t); return; }
    const c = pts.reduce((a, q) => a.add(q), new Vector3()).multiplyScalar(1 / pts.length);
    const f = frameAt(t);
    const p = members.reduce((a, i) => a + Math.min(1, f.p[i] ?? 0), 0) / members.length;
    const s = spot(p);
    // (back < 0: in front of the group, looking back at it; side: metres to the side, e.g. alongside the leaders)
    const cam = c.clone().addScaledVector(s.ahead, -back).addScaledVector(s.side, side).add(new Vector3(0, up, 0));
    const ground = scene.scenery?.userData?.groundAt?.(cam.x, cam.z);
    if (Number.isFinite(ground) && cam.y < ground + 3) cam.y = ground + 3;
    const aim = c.clone().addScaledVector(s.ahead, ahead);
    // (A jump in time, e.g. a still for checking: placed afresh rather than eased from the last picture.)
    if (!groupState || groupState.shot !== shot || Math.abs(t - (groupState.t ?? t)) > 400) groupState = { shot, cam: cam.clone(), aim: aim.clone() };
    else { groupState.cam.lerp(cam, 0.08); groupState.aim.lerp(aim, 0.12); }
    groupState.t = t;
    place({ from: groupState.cam.toArray(), to: groupState.aim.toArray(), fov });
    draw(t);
  },
  look(t, eye) {
    advanceTo(t);
    place(eye);
    draw(t);
  },
  /**
   * The race at t from a camera standing still at `from`, turning to keep a marble in the picture
   * (follow: 'leader', 'second' or an entry index; the turn eased so the picture never jerks):
   * a broadcast's trackside pan.
   */
  pan(t, { from, follow = 'leader', members = null, fov = 32, ease = 0.18, lead = 0.6, saveAim = null, useAim = null }) {
    advanceTo(t);
    const f = frameAt(t);
    const index = typeof follow === 'number' ? follow : (f.s ?? [])[follow === 'second' ? 1 : 0] ?? 0;
    // (members: aimed at the middle of a group instead, e.g. the whole field leaving the gate.)
    const pts = members ? members.map((i) => scene.marbles.positionOf(i)).filter(Boolean) : [];
    const at = pts.length ? pts.reduce((a, q) => a.add(q), new Vector3()).multiplyScalar(1 / pts.length) : scene.marbles.positionOf(index);
    const key = JSON.stringify(from);
    // (Aimed a little ahead of the marble, so it runs into the picture.)
    const aim = at ? at.clone().add(new Vector3(0, lead * 0.4, 0)) : null;
    // (A jump in time, e.g. a still for checking: aimed afresh rather than eased from the last picture.)
    if (!panState || panState.key !== key || !aim || Math.abs(t - (panState.t ?? t)) > 400) panState = { key, aim: aim ?? new Vector3(...from) };
    else panState.aim.lerp(aim, ease);
    panState.t = t;
    // (saveAim: the aim of this shot's first picture kept by name; useAim: a later shot aimed there, not turning:
    // the vertical cut ends on its first picture's view, so it loops.)
    if (saveAim && !savedAims[saveAim]) savedAims[saveAim] = panState.aim.clone();
    const to = useAim && savedAims[useAim] ? savedAims[useAim] : panState.aim;
    place({ from, to: to.toArray(), fov });
    draw(t);
  },
  /** Where a fixed camera beside share p of the track stands: `back` metres up the track, `beside` to the side, `up` above, looking `ahead` on. */
  eye({ p, back = 0, beside = 8, up = 2, ahead = 0, lookUp = 0.4, fov = 30 }) {
    const s = spot(p);
    const from = s.pos.clone().addScaledVector(s.ahead, -back).addScaledVector(s.side, beside).add(new Vector3(0, up, 0));
    const ground = scene.scenery?.userData?.groundAt?.(from.x, from.z);
    if (Number.isFinite(ground) && from.y < ground + 2) from.y = ground + 2; // (never under the land)
    const to = spot(p + ahead / (scene.channel?.arc ?? 1000)).pos.add(new Vector3(0, lookUp, 0));
    return { from: from.toArray(), to: to.toArray(), fov };
  },
  /**
   * The hits from race time `from` to `to` (ms) around a group (`members`): marbles hitting each other and
   * hitting obstacles, for every marble within `near` metres of the group (the collision montage's clicks,
   * ./collisions.js) → [{ t, kind: 'hit' | 'bump', i, j?, k, type? }] by time.
   */
  hits({ from, to, members, near = 12 }) {
    const sp = scene.raceSpan?.();
    const arc = sp?.arc ?? scene.channel?.arc ?? 1000;
    const room = sp?.room ?? 2;
    const f = frameAt((from + to) / 2);
    const mid = members.reduce((a, i) => a + (f.p[i] ?? 0), 0) / members.length;
    const own = f.p.map((q, i) => i).filter((i) => f.p[i] < 1 && Math.abs(f.p[i] - mid) * arc <= near);
    const at = scene.features?.solidsAt ? footprintsOf(scene.features.solidsAt) : null;
    return [...marbleHits(race, { arc, room, own, from, to }), ...bumpHits(race, { at, arc, room, own, from, to })].sort((a, b) => a.t - b.t);
  },
  ...broadcastApi,
  /** The broadcast's settings from record.mjs (the city, the tower's title). */
  setBroadcast(o) { Object.assign(B, o); },
  text({ top = null, opacity = 1 } = {}) {
    $('top').textContent = top ?? '';
    $('texts').style.opacity = String(opacity);
  },
  podium(k, rows = []) {
    const el = $('podium');
    el.style.opacity = String(Math.min(1, k * 1.4));
    el.style.transform = `translateY(${(1 - k) * 40}px)`;
    if (el.dataset.key !== JSON.stringify(rows)) {
      el.dataset.key = JSON.stringify(rows);
      el.querySelector('.rows').innerHTML = rows.map((r, i) => `
        <div class="row r${i + 1}"><span class="place">${T.podium.places[i]}</span>
        <span class="ball" style="background:${GLOSS}, ${pictureBackground(badgeOf(r.look), r.look)}"></span>
        <span class="who">${r.name}</span><span class="time">${i === 0 ? fmt(r.ms) : `+${((r.ms - rows[0].ms) / 1000).toFixed(2)} s`}</span></div>`).join('');
    }
  },
};
